/* Handles URLs shared to FlowRead from the Android share sheet.
   Two paths:
   - Cold start: URL stored in Preferences by MainActivity.onCreate, read here on boot.
   - Hot start (app already open): window event fired by MainActivity.onNewIntent. */

function initShareHandler() {
  _checkPendingShare();
  _checkPendingBookOpen();

  window.addEventListener('flowreadShareIntent', async function() {
    await _checkPendingShare();
  });

  window.addEventListener('flowreadPdfOpen', async function() {
    await _checkPendingBookOpen();
  });
}

/* "Open with" and the share sheet, for both free formats (§28.6). MainActivity
   copies whatever arrived into the cache and names it; the format is decided
   here by the file's name, through the same `openLocalBook` dispatcher the
   in-app picker uses — one place that decides what a file is. */
async function _checkPendingBookOpen() {
  const Preferences = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences;
  /* Use FlowReadDeviceSyncPlugin.readFile — it reads an absolute path and
     returns base64. Same plugin already used for device sync file reading. */
  const DeviceSync = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FlowReadDeviceSync;
  if (!Preferences || !DeviceSync) return;
  try {
    /* The legacy key is read once as well: a build that stored a pending PDF
       open and was updated before the app next launched would otherwise drop
       the file silently (§1.5), which is a small case with an ugly symptom. */
    let result = await Preferences.get({ key: 'fr_pending_book_open' });
    if (result && result.value) {
      await Preferences.remove({ key: 'fr_pending_book_open' });
    } else {
      result = await Preferences.get({ key: 'fr_pending_pdf_open' });
      if (!result || !result.value) return;
      await Preferences.remove({ key: 'fr_pending_pdf_open' });
    }
    const { path, name } = JSON.parse(result.value);
    if (!path) return;

    const fileResult = await DeviceSync.readFile({ path });
    if (!fileResult || !fileResult.data) return;

    /* Decode base64 → ArrayBuffer */
    const binary = atob(fileResult.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

    const fileName = name || 'document.pdf';

    /* The importers report a refusal through showUploadError, which draws into
       a container that lives inside the upload view — so a book handed to
       FlowRead from another app would fail where nobody could see it (§1.5),
       and "this file is protected" is the entire feature for a DRM or
       fixed-layout EPUB. Arriving on the import screen first also matches what
       the user picking a file themselves would see. On success the importer
       moves on to the reader, so this costs nothing. */
    if (typeof renderUpload === 'function' && typeof switchView === 'function') {
      renderUpload();
      switchView('view-upload');
    }

    if (fileName.toLowerCase().endsWith('.epub')) {
      /* The EPUB importer takes a File, as the picker hands it one. Building
         one here keeps a single import path rather than a second one that
         exists only for intents. */
      await handleEpubSelect(new File([bytes.buffer], fileName, { type: 'application/epub+zip' }));
    } else {
      await handlePdfFromIntent(bytes.buffer, fileName);
    }
  } catch (err) {
    console.error('Open-with handler failed:', err);
    if (typeof showToast === 'function') showToast(t('toast.open_with_failed'));
  }
}

async function _checkPendingShare() {
  const Preferences = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences;
  if (!Preferences) return;
  try {
    const result = await Preferences.get({ key: 'fr_pending_share' });
    if (!result || !result.value) return;
    const url = result.value;
    await Preferences.remove({ key: 'fr_pending_share' });
    await _handleShareUrl(url);
  } catch (_) {}
}

/* Browsers sometimes share "Page Title\nhttps://..." — extract the URL portion. */
function _extractUrl(text) {
  if (!text) return '';
  const trimmed = text.trim();
  if (/^https?:\/\//i.test(trimmed)) return _sanitizeSharedUrl(trimmed);
  const match = trimmed.match(/https?:\/\/[^\s]+/i);
  return match ? _sanitizeSharedUrl(match[0]) : trimmed;
}

function _sanitizeSharedUrl(url) {
  return String(url || '').trim().replace(/[)\],:;"'!?]+$/g, '');
}

async function _handleShareUrl(rawText) {
  const rawUrl = _extractUrl(rawText);

  const pro = await hasProAccess();
  if (!pro) {
    showProPaywall('share');
    return;
  }

  /* They have found the route, so stop teaching it (§23). Marked here rather
     than in the tip's own `go`, which only focuses the in-app card — same rule
     the dictionary and bridge tips follow: the feature retires its own tip. */
  if (typeof TipsFeature !== 'undefined') TipsFeature.markDone('url');

  let parsedUrl;
  try {
    parsedUrl = validateArticleUrl(rawUrl);
  } catch (_) {
    _showShareError('Shared link is not a valid article URL.');
    return;
  }

  if (navigator.onLine === false) {
    showToast('No internet connection — article not saved.');
    return;
  }

  showLoading('Saving article…');

  try {
    const article = await fetchReadableArticle(parsedUrl);
    const fileId = generateFileId('url', article.sourceUrl, article.wordCount);
    savePosition(fileId, 0);

    saveFileToLibrary({
      id: fileId,
      kind: 'url',
      name: article.title,
      wordCount: article.wordCount,
      pageCount: 1,
      sourceUrl: article.sourceUrl,
      lastOpened: Date.now(),
    });

    await saveFileData(fileId, {
      id: fileId,
      name: article.title,
      words: article.words,
      pageWordIndex: [0],
      rawLines: article.rawLines,
      metadata: {
        sourceType: 'url',
        title: article.title,
        sourceUrl: article.sourceUrl,
        wordCount: article.wordCount,
        pageCount: 1,
        hasTextLayer: true,
      },
      pdfDoc: null,
    });

    hideLoading();
    AppState.currentFile = {
      id: fileId,
      name: article.title,
      words: article.words,
      pageWordIndex: [0],
      rawLines: article.rawLines,
      metadata: {
        sourceType: 'url',
        title: article.title,
        sourceUrl: article.sourceUrl,
        wordCount: article.wordCount,
        pageCount: 1,
        hasTextLayer: true,
      },
      pdfDoc: null,
    };
    AppState.currentIndex = 0;

    const defaultMode = (AppState.settings && AppState.settings.defaultMode) || 'page';
    AppState.currentEngine = defaultMode;
    AppState.lastReaderEngine = defaultMode;
    localStorage.setItem('fr_last_engine', defaultMode);

    renderReader({ startIndex: 0, silentResume: true });
    switchView('view-reader');
  } catch (err) {
    hideLoading();
    console.error('Share handler fetch failed:', err);
    const failure = typeof normalizeUrlImportError === 'function'
      ? normalizeUrlImportError(err)
      : { message: 'Could not fetch article — try opening it in the app.' };
    _showShareError(failure.message);
  }
}

function _showShareError(message) {
  if (typeof showErrorModal === 'function') {
    showErrorModal('Shared URL import failed', message);
    return;
  }

  showToast(message, 5000);
}
