/* A zip reader, vendored — §28.6.
 *
 * An EPUB is a zip of XHTML, so reading one needs a zip reader and nothing
 * else. §20 forbids npm utility packages, and `JSZip` would be ~90 KB to do
 * what the platform already does: `DecompressionStream('deflate-raw')` is the
 * decompressor, and the rest is reading a handful of little-endian integers.
 *
 * **Only what an EPUB actually contains.** Store (method 0) and deflate
 * (method 8) are the only methods the EPUB specification permits, so anything
 * else fails by name rather than returning plausible rubbish. Zip64, likewise:
 * no EPUB reaches 4 GB or 65,535 files, and a file that claims to is a file
 * this reader has misunderstood — saying so is the honest answer (§1.5).
 *
 * **The device floor is stated once, here.** `DecompressionStream` is Chrome
 * 80 (February 2020). minSdk 24 means a device could in principle carry an
 * older WebView, but Android System WebView updates through Play independently
 * of the OS and Chrome supported Android 7 to version 119, so in practice the
 * floor binds on nothing. Where it does, `open()` throws `zip-unsupported` and
 * the caller says the device cannot open this format — never a parse error,
 * which would blame the book for the browser (§1.5).
 *
 * Nothing here touches the network, the filesystem or any app state: bytes in,
 * bytes out.
 */

const Unzip = (function() {
  const SIG_EOCD   = 0x06054b50;
  const SIG_CEN    = 0x02014b50;
  const SIG_LOCAL  = 0x04034b50;
  const SIG_EOCD64 = 0x06064b50;

  const METHOD_STORE   = 0;
  const METHOD_DEFLATE = 8;

  /* The end-of-central-directory record is the last thing in the file, but it
     carries a variable-length comment, so it has to be found by scanning
     backwards. The comment is at most 65,535 bytes and the record is 22. */
  const EOCD_MIN = 22;
  const EOCD_MAX_SCAN = 65535 + EOCD_MIN;

  function _err(type, detail) {
    const e = new Error(detail || type);
    e.type = type;
    return e;
  }

  function _supported() {
    return typeof DecompressionStream === 'function';
  }

  function _findEocd(view, size) {
    const from = Math.max(0, size - EOCD_MAX_SCAN);
    for (let i = size - EOCD_MIN; i >= from; i--) {
      if (view.getUint32(i, true) === SIG_EOCD) return i;
    }
    return -1;
  }

  /* Zip entry names are UTF-8 when bit 11 of the general-purpose flags is set,
     and otherwise CP437 in theory. Every EPUB writer sets the flag or uses
     ASCII names, and decoding ASCII as UTF-8 is the same bytes, so one decoder
     covers both; a genuinely CP437 non-ASCII name would come back mangled and
     simply not match the path the OPF asked for, which fails as a missing file
     rather than as silent nonsense. */
  const _utf8 = new TextDecoder('utf-8');

  function _readName(bytes, at, len) {
    return _utf8.decode(bytes.subarray(at, at + len));
  }

  async function _inflateRaw(bytes) {
    const stream = new Response(bytes).body.pipeThrough(
      new DecompressionStream('deflate-raw')
    );
    const buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  }

  /**
   * Read a zip's central directory.
   *
   * Synchronous and cheap: it reads the index, never the entries. The bytes of
   * a file are only touched by `file()`, so opening a 30 MB EPUB to ask for its
   * OPF costs one scan of the last 64 KB.
   */
  function open(arrayBuffer) {
    if (!_supported()) throw _err('zip-unsupported');

    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const size = bytes.length;
    if (size < EOCD_MIN) throw _err('zip-invalid', 'too small to be a zip');

    const eocd = _findEocd(view, size);
    if (eocd === -1) throw _err('zip-invalid', 'no end-of-central-directory record');

    const count = view.getUint16(eocd + 10, true);
    const cenSize = view.getUint32(eocd + 12, true);
    const cenOff = view.getUint32(eocd + 16, true);

    /* Any of these at its sentinel means the real value lives in a Zip64
       record. Rather than read half of it and be wrong, say so. */
    if (count === 0xffff || cenSize === 0xffffffff || cenOff === 0xffffffff
        || (eocd >= 20 && view.getUint32(eocd - 20, true) === SIG_EOCD64)) {
      throw _err('zip-zip64');
    }
    if (cenOff + cenSize > size) throw _err('zip-invalid', 'central directory outside the file');

    const entries = Object.create(null);
    const order = [];
    let p = cenOff;

    for (let i = 0; i < count; i++) {
      if (p + 46 > size || view.getUint32(p, true) !== SIG_CEN) {
        throw _err('zip-invalid', 'central directory entry ' + i + ' is malformed');
      }
      const flags    = view.getUint16(p + 8, true);
      const method   = view.getUint16(p + 10, true);
      const compSize = view.getUint32(p + 20, true);
      const fullSize = view.getUint32(p + 24, true);
      const nameLen  = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commLen  = view.getUint16(p + 32, true);
      const localOff = view.getUint32(p + 42, true);
      const name     = _readName(bytes, p + 46, nameLen);

      entries[name] = {
        name: name,
        method: method,
        /* Bit 0 of the general-purpose flags is the zip's own encryption. An
           EPUB never sets it legitimately, so the caller reads it as DRM. */
        encrypted: (flags & 1) === 1,
        compSize: compSize,
        size: fullSize,
        localOff: localOff
      };
      order.push(name);
      p += 46 + nameLen + extraLen + commLen;
    }

    /**
     * The bytes of one entry, inflated if it is deflated.
     *
     * The local header has to be read as well as the central one: its name and
     * extra fields are independently sized, so the data cannot be located from
     * the central directory alone. This is the common mistake in hand-written
     * zip readers — the extra field routinely differs between the two headers.
     */
    async function file(name) {
      const entry = entries[name];
      if (!entry) return null;
      if (entry.encrypted) throw _err('zip-encrypted', name);

      const at = entry.localOff;
      if (at + 30 > size || view.getUint32(at, true) !== SIG_LOCAL) {
        throw _err('zip-invalid', 'local header for ' + name + ' is malformed');
      }
      const nameLen = view.getUint16(at + 26, true);
      const extraLen = view.getUint16(at + 28, true);
      const start = at + 30 + nameLen + extraLen;
      const end = start + entry.compSize;
      if (end > size) throw _err('zip-invalid', name + ' runs past the end of the file');

      const raw = bytes.subarray(start, end);
      if (entry.method === METHOD_STORE) return raw;
      if (entry.method !== METHOD_DEFLATE) throw _err('zip-method', String(entry.method));

      try {
        return await _inflateRaw(raw);
      } catch (e) {
        throw _err('zip-invalid', 'could not inflate ' + name);
      }
    }

    async function text(name) {
      const bytesOut = await file(name);
      if (!bytesOut) return null;
      /* An XML declaration may name another encoding, but EPUB requires UTF-8
         or UTF-16 and UTF-16 is vanishingly rare; the BOM below catches it. */
      if (bytesOut.length >= 2 && bytesOut[0] === 0xff && bytesOut[1] === 0xfe) {
        return new TextDecoder('utf-16le').decode(bytesOut);
      }
      if (bytesOut.length >= 2 && bytesOut[0] === 0xfe && bytesOut[1] === 0xff) {
        return new TextDecoder('utf-16be').decode(bytesOut);
      }
      return _utf8.decode(bytesOut);
    }

    return {
      names: function() { return order.slice(); },
      has: function(name) { return !!entries[name]; },
      entry: function(name) { return entries[name] || null; },
      file: file,
      text: text
    };
  }

  return { open: open, supported: _supported };
})();
