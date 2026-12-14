import zipfile, os, sys, struct
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

CONTAINER = '''<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>'''

def write(name, files, compress=zipfile.ZIP_DEFLATED):
    path = os.path.join(OUT, name)
    with zipfile.ZipFile(path, 'w') as z:
        # the mimetype entry is stored, uncompressed, first — exercises method 0
        z.writestr('mimetype', 'application/epub+zip', compress_type=zipfile.ZIP_STORED)
        for n, c in files.items():
            z.writestr(n, c, compress_type=compress)
    return path

def chapter(title, body, heading='h1'):
    return '''<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title><style>p{}</style></head>
<body><section id="sec"><%s>%s</%s>%s</section><script>var x=1</script></body></html>''' % (
        heading, title, heading, body)

P = lambda *ps: ''.join('<p>%s</p>' % p for p in ps)
LOREM = ' '.join(['word%d' % i for i in range(120)])

# ---------- 1. EPUB 3: nav, headings, cover, nested toc ----------
opf3 = '''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
 <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>The Declared Book</dc:title><dc:creator>A. Author</dc:creator><dc:language>en</dc:language>
 </metadata>
 <manifest>
  <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
  <item id="cov" href="images/cover.png" media-type="image/png" properties="cover-image"/>
  <item id="c1" href="c1.xhtml" media-type="application/xhtml+xml"/>
  <item id="c2" href="c2.xhtml" media-type="application/xhtml+xml"/>
 </manifest>
 <spine><itemref idref="nav"/><itemref idref="c1"/><itemref idref="c2"/></spine>
</package>'''
nav3 = '''<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body>
<nav epub:type="toc"><ol>
 <li><a href="c1.xhtml">One: The Beginning</a>
   <ol><li><a href="c1.xhtml#mid">A sub-section</a></li></ol></li>
 <li><a href="c2.xhtml">Two: The End</a></li>
</ol></nav></body></html>'''
# a 1x1 png
PNG = bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da6364f8cf000001030100184ddd3d0000000049454e44ae426082')
write('declared.epub', {
  'META-INF/container.xml': CONTAINER,
  'OEBPS/content.opf': opf3,
  'OEBPS/nav.xhtml': nav3,
  'OEBPS/images/cover.png': PNG,
  'OEBPS/c1.xhtml': chapter('One: The Beginning',
      P(LOREM, 'A line with a<br/>break in it.') + '<div id="mid"><h2>A sub-section</h2>' + P(LOREM) + '</div>'),
  'OEBPS/c2.xhtml': chapter('Two: The End', P(LOREM, LOREM)),
})

# ---------- 2. EPUB 2: NCX, meta cover, relative paths with ../ ----------
opf2 = '''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="id">
 <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>An Older Book</dc:title><dc:language>en</dc:language>
  <meta name="cover" content="cov"/>
 </metadata>
 <manifest>
  <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
  <item id="cov" href="../img/c.png" media-type="image/png"/>
  <item id="c1" href="ch1.html" media-type="application/xhtml+xml"/>
  <item id="c2" href="ch2.html" media-type="application/xhtml+xml"/>
  <item id="ad" href="ad.html" media-type="application/xhtml+xml"/>
 </manifest>
 <spine toc="ncx">
   <itemref idref="c1"/><itemref idref="c2"/><itemref idref="ad" linear="no"/>
 </spine>
</package>'''
ncx = '''<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><navMap>
 <navPoint id="n1" playOrder="1"><navLabel><text>Chapter the First</text></navLabel><content src="ch1.html"/>
   <navPoint id="n1a" playOrder="2"><navLabel><text>Inner bit</text></navLabel><content src="ch1.html#inner"/></navPoint>
 </navPoint>
 <navPoint id="n2" playOrder="3"><navLabel><text>Chapter the Second</text></navLabel><content src="ch2.html"/></navPoint>
</navMap></ncx>'''
write('older.epub', {
  'META-INF/container.xml': CONTAINER,
  'OEBPS/content.opf': opf2,
  'img/c.png': PNG,
  'OEBPS/toc.ncx': ncx,
  'OEBPS/ch1.html': chapter('Chapter the First', P(LOREM) + '<p id="inner">' + LOREM + '</p>'),
  'OEBPS/ch2.html': chapter('Chapter the Second', P(LOREM)),
  'OEBPS/ad.html': chapter('BUY MORE BOOKS', P('advertisement advertisement advertisement')),
})

# ---------- 3. DRM: a content document is encrypted ----------
enc_drm = '''<?xml version="1.0"?><encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<EncryptedData xmlns="http://www.w3.org/2001/04/xmlenc#">
 <CipherData><CipherReference URI="OEBPS/c1.xhtml"/></CipherData></EncryptedData></encryption>'''
write('drm.epub', {
  'META-INF/container.xml': CONTAINER, 'META-INF/encryption.xml': enc_drm,
  'OEBPS/content.opf': opf3, 'OEBPS/nav.xhtml': nav3,
  'OEBPS/c1.xhtml': chapter('One', P(LOREM)), 'OEBPS/c2.xhtml': chapter('Two', P(LOREM)),
  'OEBPS/images/cover.png': PNG,
})

# ---------- 4. font obfuscation only — must open ----------
enc_font = '''<?xml version="1.0"?><encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<EncryptedData xmlns="http://www.w3.org/2001/04/xmlenc#">
 <EncryptionMethod Algorithm="http://www.idpf.org/2008/embedding"/>
 <CipherData><CipherReference URI="OEBPS/fonts/Garamond.otf"/></CipherData></EncryptedData></encryption>'''
write('obfuscated-font.epub', {
  'META-INF/container.xml': CONTAINER, 'META-INF/encryption.xml': enc_font,
  'OEBPS/content.opf': opf3, 'OEBPS/nav.xhtml': nav3,
  'OEBPS/fonts/Garamond.otf': b'\x00' * 64,
  'OEBPS/c1.xhtml': chapter('One: The Beginning', P(LOREM)),
  'OEBPS/c2.xhtml': chapter('Two: The End', P(LOREM)),
  'OEBPS/images/cover.png': PNG,
})

# ---------- 5. fixed layout ----------
opf_fixed = opf3.replace('<dc:language>en</dc:language>',
  '<dc:language>en</dc:language><meta property="rendition:layout">pre-paginated</meta>')
write('fixed.epub', {
  'META-INF/container.xml': CONTAINER, 'OEBPS/content.opf': opf_fixed, 'OEBPS/nav.xhtml': nav3,
  'OEBPS/c1.xhtml': chapter('One', P(LOREM)), 'OEBPS/c2.xhtml': chapter('Two', P(LOREM)),
  'OEBPS/images/cover.png': PNG,
})

# ---------- 6. no nav at all: heading fallback ----------
opf_bare = '''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
 <metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>No Index</dc:title></metadata>
 <manifest>
  <item id="c1" href="c1.xhtml" media-type="application/xhtml+xml"/>
  <item id="c2" href="c2.xhtml" media-type="application/xhtml+xml"/>
 </manifest>
 <spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>'''
write('no-nav.epub', {
  'META-INF/container.xml': CONTAINER, 'OEBPS/content.opf': opf_bare,
  'OEBPS/c1.xhtml': chapter('Heading One', P(LOREM)),
  'OEBPS/c2.xhtml': chapter('Heading Two', P(LOREM)),
})

# ---------- 7. nav pointing at documents with no heading element ----------
nav_plain = nav3.replace('#mid', '')
write('nav-no-headings.epub', {
  'META-INF/container.xml': CONTAINER, 'OEBPS/content.opf': opf3, 'OEBPS/nav.xhtml': nav_plain,
  'OEBPS/images/cover.png': PNG,
  'OEBPS/c1.xhtml': '<html><body>' + P('Plain opening paragraph with no heading at all. ' + LOREM) + '</body></html>',
  'OEBPS/c2.xhtml': '<html><body>' + P('Another plain one. ' + LOREM) + '</body></html>',
})

# ---------- 8. not a zip / empty ----------
open(os.path.join(OUT, 'notazip.epub'), 'wb').write(b'this is not a zip file at all' * 10)
write('empty.epub', {'META-INF/container.xml': CONTAINER, 'OEBPS/content.opf': opf_bare,
                     'OEBPS/c1.xhtml': '<html><body><p>Three words only</p></body></html>',
                     'OEBPS/c2.xhtml': '<html><body></body></html>'})
print('\n'.join(sorted(os.listdir(OUT))))

# ---------- 9. Devanagari, with a Hindi nav ----------
HINDI = 'यह एक लंबा वाक्य है। ' * 40
opf_hi = '''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
 <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>जाति का विनाश</dc:title><dc:creator>बी. आर. आंबेडकर</dc:creator><dc:language>hi</dc:language>
 </metadata>
 <manifest>
  <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
  <item id="c1" href="c1.xhtml" media-type="application/xhtml+xml"/>
  <item id="c2" href="c2.xhtml" media-type="application/xhtml+xml"/>
 </manifest>
 <spine><itemref idref="nav"/><itemref idref="c1"/><itemref idref="c2"/></spine></package>'''
nav_hi = '''<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body>
<nav epub:type="toc"><ol>
 <li><a href="c1.xhtml">अध्याय १</a></li><li><a href="c2.xhtml">अध्याय २</a></li>
</ol></nav></body></html>'''
write('hindi.epub', {
  'META-INF/container.xml': CONTAINER, 'OEBPS/content.opf': opf_hi, 'OEBPS/nav.xhtml': nav_hi,
  'OEBPS/c1.xhtml': chapter('अध्याय १', P(HINDI), 'h1'),
  'OEBPS/c2.xhtml': chapter('अध्याय २', P(HINDI), 'h1'),
})

# ---------- 10. deeply nested sections, XHTML self-closing anchors ----------
nested_doc = '''<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>x</title></head>
<body epub:type="bodymatter"><section id="part-1" epub:type="part"><h1>Part the First</h1>
 <section id="ch-1" epub:type="chapter"><a id="anchor-1"/><h2>Chapter the First</h2>
  %s</section>
 <section id="ch-2" epub:type="chapter"><a id="anchor-2"/><h2>Chapter the Second</h2>
  %s</section></section></body></html>''' % (P(LOREM, LOREM, LOREM), P(LOREM, LOREM))
opf_nested = opf_bare.replace('<dc:title>No Index</dc:title>', '<dc:title>Nested</dc:title>')
nav_nested = '''<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body>
<nav epub:type="toc"><ol><li><a href="c1.xhtml#ch-1">Chapter the First</a></li>
<li><a href="c1.xhtml#ch-2">Chapter the Second</a></li></ol></nav></body></html>'''
write('nested.epub', {
  'META-INF/container.xml': CONTAINER,
  'OEBPS/content.opf': opf_nested.replace('<item id="c1"', '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="c1"'),
  'OEBPS/nav.xhtml': nav_nested,
  'OEBPS/c1.xhtml': nested_doc,
  'OEBPS/c2.xhtml': chapter('Loose End', P(LOREM)),
})
print('hindi.epub\nnested.epub')
