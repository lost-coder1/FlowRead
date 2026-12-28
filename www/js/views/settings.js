const FlowReadContent = {
  limitations: [
    {
      title: 'Scanned PDFs',
      body: 'Free version reads only digital text (PDFs where you can highlight words in any normal viewer). Image-based scans require OCR Vision upgrade.',
    },
    {
      title: 'DRM-protected files',
      body: 'Kindle (.azw), Adobe Digital Editions, and other DRM-locked files cannot be read. Clear error message shown on import attempt. We do not provide DRM removal advice.',
    },
    {
      title: 'Multi-column documents',
      body: 'Two-column academic papers (IEEE, ACM format) may have reading-order issues. Recommend Focus Bold mode for these.',
    },
    {
      title: 'Tables and images',
      body: 'Not read word-by-word. Shown as [Object — Tap to View] placeholders in the speed reading stream when detected. Some uncommon table designs, especially wide horizontal layouts, may not be detected correctly. Tap to view the original in Normal View.',
    },
    {
      title: 'Math equations',
      body: 'Skipped or shown as [Equation — Tap to View] placeholders.',
    },
    {
      title: 'Handwriting',
      body: 'App is designed for printed text. Cursive or handwritten notes will not parse accurately, even with OCR.',
    },
    {
      title: 'OCR accuracy (Image / Scan)',
      body: 'On-device OCR works best on flat, well-lit printed text photographed straight-on. Accuracy drops significantly with low light, skewed angles, small font sizes, or decorative fonts. Take a clear photo in good lighting for best results.',
    },
    {
      title: 'Password-protected PDFs',
      body: 'Detected at import. Clear error message: "This PDF is password-protected. Please remove the password and re-import."',
    },
    {
      title: 'RTL languages',
      body: 'Currently optimised for left-to-right languages only. Arabic, Hebrew, Urdu support planned for v2.',
    },
    {
      title: 'Offline dictionary coverage',
      body: 'The offline dictionary contains ~150k common words. Specialised medical, legal, or technical terms may not be found. System dictionary fallback is available on iOS and Android.',
    },
    {
      title: 'URL reader (Pro)',
      body: 'Requires internet for the initial article fetch. Parsing happens locally on device. Article content is never transmitted to any server we control. Even with internet, some sites cannot be imported because of paywalls, login walls, bot protection, blocked fetching, or unsupported page structure.',
    },
  ],
};

const FlowReadThemes = [
  { key: 'oled-black',    label: 'OLED Black',    labelKey: 'theme.oled_black',    proOnly: false },
  { key: 'sepia',         label: 'Sepia',          labelKey: 'theme.sepia',          proOnly: true  },
  { key: 'high-contrast', label: 'High Contrast',  labelKey: 'theme.high_contrast',  proOnly: true  },
];

const FlowReadTypographyPresets = [
  { key: 'roboto',       label: 'Roboto',        labelKey: 'font.roboto',       proOnly: false },
  { key: 'inter',        label: 'Inter',          labelKey: 'font.inter',        proOnly: true  },
  { key: 'source-sans',  label: 'Sans Serif',     labelKey: 'font.source_sans',  proOnly: true  },
  { key: 'open-sans',    label: 'Open Sans',      labelKey: 'font.open_sans',    proOnly: true  },
  { key: 'lato',         label: 'Lato',           labelKey: 'font.lato',         proOnly: true  },
];

function getDefaultSettings() {
  return {
    defaultWpm: 260,
    defaultChunkSize: 3,
    /* Page mode is the default read since 2026-11-16: it is the one engine that
       asks nothing of a new user, and it opens instantly now (§5.1). Only new
       installs see this — an existing user has defaultMode already written into
       fr_settings, and fr_last_engine overrides it regardless, so nobody's
       engine changes under them. */
    defaultMode: 'page',
    fontScale: 1,
    fontPreset: 'roboto',
    theme: 'oled-black',
    orpDefault: true,
    contextDefault: false,
    calmModeDefault: false,
    reminderEnabled: true,
    reminderTime: '21:00',
    streakNudgeEnabled: true,
    offlineNotifEnabled: true,
    wordTapAction: 'none',
    wordTapLongpress: true,
  };
}

function getSettings() {
  return Object.assign({}, getDefaultSettings(), loadSettings());
}

function updateSetting(key, value) {
  AppState.settings[key] = value;
  saveSettings(AppState.settings);
}

/* §23 rule 1 says a locked control must do something when tapped, and what it
   does is name the price. Where there is nothing to buy (§28.5) it can do
   neither, so the chip is left out rather than shown with a padlock that leads
   nowhere -- the same call the import grid makes for the Pro formats. On device
   Platform.has('iap') is true and every chip is offered exactly as before. */
function _offerableTheme(entry) {
  return Platform.has('iap') || isThemeUnlocked(entry.key, AppState.isPro);
}

function _offerableFont(entry) {
  return Platform.has('iap') || isTypographyPresetUnlocked(entry.key, AppState.isPro);
}

function isThemeUnlocked(themeKey, hasPro) {
  const theme = FlowReadThemes.find(function(item) {
    return item.key === themeKey;
  }) || FlowReadThemes[0];
  return !theme.proOnly || hasPro === true;
}

function getEffectiveTheme(themeKey, hasPro) {
  if (isThemeUnlocked(themeKey, hasPro)) return themeKey;
  return 'oled-black';
}

function isTypographyPresetUnlocked(fontKey, hasPro) {
  const preset = FlowReadTypographyPresets.find(function(item) {
    return item.key === fontKey;
  }) || FlowReadTypographyPresets[0];
  return !preset.proOnly || hasPro === true;
}

function getEffectiveFontPreset(fontKey, hasPro) {
  if (isTypographyPresetUnlocked(fontKey, hasPro)) return fontKey;
  return 'roboto';
}

function applyTheme(themeKey) {
  const theme = getEffectiveTheme(themeKey, AppState.isPro);
  document.body.setAttribute('data-theme', theme);
  return theme;
}

function applyTypography(fontKey) {
  const preset = getEffectiveFontPreset(fontKey, AppState.isPro);
  document.body.setAttribute('data-font', preset);
  return preset;
}

function syncThemeChips() {
  const activeTheme = getEffectiveTheme(AppState.settings.theme, AppState.isPro);
  qsa('[data-theme-value]').forEach(function(button) {
    const themeKey = button.dataset.themeValue;
    const locked = !isThemeUnlocked(themeKey, AppState.isPro);
    const isActive = themeKey === activeTheme;

    button.classList.toggle('active', isActive);
    button.classList.toggle('locked', locked);
    /* Deliberately NOT disabled. A locked chip used to be `disabled`, so
       tapping the thing you want did nothing at all — a silent failure (§1.5),
       and the best-timed paywall in the app thrown away: the user has just
       pointed at exactly what they would be buying. It stays marked with the
       lock and still refuses to apply; the tap opens the paywall instead. */
    button.disabled = false;
    button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    button.removeAttribute('aria-disabled');
    const themeItem = FlowReadThemes.find(function(item) { return item.key === themeKey; });
    button.textContent = t(themeItem.labelKey) + (locked ? ' 🔒' : '');
  });
}

function syncTypographyChips() {
  const activePreset = getEffectiveFontPreset(AppState.settings.fontPreset, AppState.isPro);
  qsa('[data-font-value]').forEach(function(button) {
    const fontKey = button.dataset.fontValue;
    const locked = !isTypographyPresetUnlocked(fontKey, AppState.isPro);
    const isActive = fontKey === activePreset;

    button.classList.toggle('active', isActive);
    button.classList.toggle('locked', locked);
    /* See syncThemeChips: locked is not disabled. */
    button.disabled = false;
    button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    button.removeAttribute('aria-disabled');
    const fontItem = FlowReadTypographyPresets.find(function(item) { return item.key === fontKey; });
    button.textContent = t(fontItem.labelKey) + (locked ? ' 🔒' : '');
  });
}


/* Reminder status copy. `reschedule()` records why it could not arm the
 * reminder; the note is where the user finds out, rather than nothing firing. */
async function syncVersionLabel() {
  const el = qs('#settings-version');
  if (!el) return;
  let label = '';
  try {
    const app = Platform.app();
    if (app && typeof app.getInfo === 'function') {
      const info = await app.getInfo();
      if (info && info.version) {
        label = info.version + (info.build ? ' (' + info.build + ')' : '');
      }
    }
  } catch (_) {}
  el.textContent = t('settings.about.version', {version: label || '—'});
}

/* ─── Inline disclosure (Claude.md §1.5) ──────────────────────────────────
 * §1.5 asks for honest limitations, not for every explanation to be open at
 * once. Each option keeps one short line on screen; the full text — the same
 * string that used to sit there permanently, so no translation is lost — moves
 * behind a ⓘ.
 *
 * Not a modal, deliberately: §21 allows only one at a time and Settings already
 * has real ones (the app picker, the paywall) that this must not compete with.
 */
function infoHint(id, shortText, longText) {
  return '<p class="settings-hint">' + escapeHtml(shortText) + ' ' +
      '<button class="settings-info-btn" data-info="' + id + '" aria-expanded="false" ' +
        'aria-controls="info-' + id + '" aria-label="' + escapeHtml(t('settings.info.more')) +
        '">i</button></p>' +
    '<p class="settings-info-body hidden" id="info-' + id + '">' +
      escapeHtml(longText) + '</p>';
}

/* Delegated on the view rather than per button, because three of these surfaces
   re-render their own markup (permissions, the reminder note, the mode note) and
   a handler bound to a replaced node is a dead control. A re-render simply
   yields a fresh collapsed ⓘ, which is the right starting state anyway. */
let _infoBound = false;
function bindInfoDisclosures() {
  if (_infoBound) return;
  const view = qs('#view-settings');
  if (!view) return;
  _infoBound = true;
  view.addEventListener('click', function(e) {
    const btn = e.target.closest && e.target.closest('.settings-info-btn');
    if (!btn || !view.contains(btn)) return;
    /* Both needed: a hint can sit inside a <label>, where a bare click would
       toggle the very setting the user is trying to read about. */
    e.preventDefault();
    e.stopPropagation();
    const body = qs('#info-' + btn.getAttribute('data-info'));
    if (!body) return;
    const open = !body.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

function reminderNoteText() {
  const status = (typeof NotificationsFeature !== 'undefined'
    && typeof NotificationsFeature.lastStatus === 'function')
    ? NotificationsFeature.lastStatus() : null;

  /* A denial or a failure is not a detail to fold away — it is the one case the
     user has to act on, so it stays fully visible (§1.5). Only the healthy
     note, which is explanation rather than news, goes behind the ⓘ. */
  if (status === 'permission_denied') return '<p class="settings-copy">' +
      escapeHtml(t('settings.reminder.note_denied')) + '</p>';
  if (status === 'schedule_failed')    return '<p class="settings-copy">' +
      escapeHtml(t('settings.reminder.note_failed')) + '</p>';
  return infoHint('reminder', t('settings.reminder.note_short'), t('settings.reminder.note'));
}

function syncReminderNote(enabled) {
  const note = qs('#settings-reminder-note');
  if (!note) return;
  note.style.display = enabled ? '' : 'none';
  /* reminderNoteText() now returns markup, not a bare string. */
  note.innerHTML = reminderNoteText();
}

function renderSettings() {
  closeActiveModal();
  const view = qs('#view-settings');
  if (!view) return;

  AppState.settings = getSettings();
  const activeTheme = getEffectiveTheme(AppState.settings.theme, AppState.isPro);
  const activeFont = getEffectiveFontPreset(AppState.settings.fontPreset, AppState.isPro);
  applyTheme(AppState.settings.theme);
  applyTypography(AppState.settings.fontPreset);

  view.innerHTML = `
    <div class="settings-screen">
      <div class="settings-header">
        <button class="btn btn-ghost btn-settings-back" id="btn-settings-back">←</button>
        <div>
          <p class="settings-kicker">${t('settings.kicker')}</p>
          <h1 class="settings-title">${t('settings.title')}</h1>
        </div>
      </div>

      <!-- UNLOCK — the only deliberate purchase path in the app.
           Every other paywall is reactive: it fires when the user bumps into a
           locked feature. So someone who has read four books and simply wants
           to pay had nowhere to go — Settings offered Restore purchases, which
           to a non-purchaser reads like a dead end. That also sat badly with
           §1.3, which requires the lifetime option stay "prominently offered
           and genuinely purchasable": it cannot be, if the only way to see it
           is by accident.
           One button and nothing else (owner, 2026-11-20). It had a heading, a
           line of benefits and a price note, all of which the paywall modal
           itself already says one tap later — so they were length on a screen
           that is already long, and §1.6's case against repetition applies to
           saying a thing twice as much as to saying it often.
           Shown only to a user who has not paid, on a screen they navigated to
           themselves — not a banner, not on home, nothing that follows them
           around (§1.3, §1.6). -->
      ${(!AppState.isPro && Platform.has('iap')) ? `
      <button class="btn btn-primary settings-unlock-btn" id="btn-settings-unlock" type="button">${t('settings.unlock.btn')}</button>
      ` : ''}

      <!-- APPEARANCE -->
      <section class="settings-section">
        <h2>${t('settings.section.appearance')}</h2>

        <div class="settings-row">
          <span class="settings-row-label">${t('settings.field.language')}</span>
          <select id="settings-language" class="settings-select">
            <option value="en" ${FlowReadI18n.currentLang() === 'en' ? 'selected' : ''}>${t('settings.language.en')}</option>
            <option value="hi" ${FlowReadI18n.currentLang() === 'hi' ? 'selected' : ''}>${t('settings.language.hi')}</option>
          </select>
        </div>

        <div class="settings-row">
          <span class="settings-row-label">${t('settings.field.font_scale')}</span>
          <strong id="settings-font-scale-value" class="settings-row-value">${Math.round(AppState.settings.fontScale * 100)}%</strong>
        </div>
        <input type="range" class="settings-slider" id="settings-font-scale" min="0.85" max="1.5" step="0.05" value="${AppState.settings.fontScale}" />

        <span class="settings-chip-label">${t('settings.field.font')}</span>
        <div class="settings-font-list">
          ${FlowReadTypographyPresets.filter(_offerableFont).map(function(font) {
            const locked = !isTypographyPresetUnlocked(font.key, AppState.isPro);
            const active = font.key === activeFont;
            return `<button class="settings-font-chip${active ? ' active' : ''}${locked ? ' locked' : ''}" type="button" data-font-value="${font.key}" aria-pressed="${active ? 'true' : 'false'}">${t(font.labelKey)}${locked ? ' 🔒' : ''}</button>`;
          }).join('')}
        </div>

        <span class="settings-chip-label">${t('settings.field.theme')}</span>
        <div class="settings-theme-list">
          ${FlowReadThemes.filter(_offerableTheme).map(function(theme) {
            const locked = !isThemeUnlocked(theme.key, AppState.isPro);
            const active = theme.key === activeTheme;
            return `<button class="settings-theme-chip${active ? ' active' : ''}${locked ? ' locked' : ''}" type="button" data-theme-value="${theme.key}" aria-pressed="${active ? 'true' : 'false'}">${t(theme.labelKey)}${locked ? ' 🔒' : ''}</button>`;
          }).join('')}
        </div>
      </section>

      <!-- READING -->
      <section class="settings-section">
        <h2>${t('settings.section.reading')}</h2>

        <div class="settings-row">
          <span class="settings-row-label">${t('settings.field.default_wpm')}</span>
          <strong id="settings-wpm-value" class="settings-row-value">${formatWPM(AppState.settings.defaultWpm)}</strong>
        </div>
        <input type="range" class="settings-slider" id="settings-wpm" min="120" max="800" step="10" value="${AppState.settings.defaultWpm}" />

        <div class="settings-row">
          <span class="settings-row-label">${t('settings.field.default_mode')}</span>
          <select id="settings-default-mode" class="settings-select">
            <option value="page" ${AppState.settings.defaultMode === 'page' ? 'selected' : ''}>${t('settings.mode.page')}</option>
            <option value="rsvp" ${AppState.settings.defaultMode === 'rsvp' ? 'selected' : ''}>${t('settings.mode.rsvp')}</option>
            <option value="chunk" ${AppState.settings.defaultMode === 'chunk' ? 'selected' : ''}>${t('settings.mode.chunk')}</option>
            <option value="focus" ${AppState.settings.defaultMode === 'focus' ? 'selected' : ''}>${t('settings.mode.focus')}</option>
            <option value="scroll" ${AppState.settings.defaultMode === 'scroll' ? 'selected' : ''}>${t('settings.mode.scroll')}</option>
          </select>
        </div>

        <div class="settings-row">
          <span class="settings-row-label">${t('settings.field.chunk_size')}</span>
          <select id="settings-chunk-size" class="settings-select">
            ${[2, 3, 4, 5, 7].map(function(size) {
              return `<option value="${size}" ${AppState.settings.defaultChunkSize === size ? 'selected' : ''}>${t('settings.chunk_size.option', {n: size})}</option>`;
            }).join('')}
          </select>
        </div>

        <div class="settings-divider"></div>

        <label class="settings-toggle">
          <span>${t('settings.toggle.orp')}</span>
          <input type="checkbox" id="settings-orp" ${AppState.settings.orpDefault ? 'checked' : ''} />
        </label>
        <label class="settings-toggle">
          <span>${t('settings.toggle.context')}</span>
          <input type="checkbox" id="settings-context" ${AppState.settings.contextDefault ? 'checked' : ''} />
        </label>
        <label class="settings-toggle">
          <span>${t('settings.toggle.calm')}</span>
          <input type="checkbox" id="settings-calm" ${AppState.settings.calmModeDefault ? 'checked' : ''} />
        </label>

        <div class="settings-divider"></div>

        <label class="settings-toggle">
          <span>${t('settings.toggle.word_tap_longpress')}</span>
          <input type="checkbox" id="settings-word-tap-longpress" ${AppState.settings.wordTapLongpress ? 'checked' : ''} />
        </label>
        <div class="settings-row${AppState.settings.wordTapLongpress ? ' hidden' : ''}" id="settings-word-tap-action-row">
          <span class="settings-row-label">${t('settings.field.word_tap_action')}</span>
          <select id="settings-word-tap-action" class="settings-select">
            <option value="none" ${AppState.settings.wordTapAction === 'none' ? 'selected' : ''}>${t('settings.word_tap.none')}</option>
            <option value="dictionary" ${AppState.settings.wordTapAction === 'dictionary' ? 'selected' : ''}>${t('settings.word_tap.dictionary')}</option>
            <option value="lookup_online" ${AppState.settings.wordTapAction === 'lookup_online' ? 'selected' : ''}>${t('settings.word_tap.lookup_online')}</option>
          </select>
        </div>
      </section>

      <!-- READING NUDGE -->
      <section class="settings-section" id="settings-nudge-section" hidden>
        <h2>${t('settings.section.nudge')}</h2>
        ${infoHint('nudge-intro', t('settings.nudge.intro_short'), t('settings.nudge.intro'))}
        <label class="settings-toggle">
          <span>${t('settings.nudge.toggle')}</span>
          <input type="checkbox" id="settings-nudge-enabled" />
        </label>
        <div id="settings-nudge-detail">
          <div class="settings-row">
            <span class="settings-row-label">${t('settings.nudge.apps_label')}</span>
            <button class="btn btn-ghost settings-inline-btn settings-inline-btn--cta" id="btn-settings-nudge-apps">${t('settings.nudge.apps_choose')}</button>
          </div>
          <div class="nudge-chosen" id="settings-nudge-apps-summary"></div>
          <div id="settings-nudge-permissions"></div>
          <p class="settings-copy">${t('settings.nudge.mode_label')}</p>
          <label class="settings-toggle">
            <span>${t('settings.nudge.mode_every_open')}</span>
            <input type="checkbox" id="settings-nudge-mode-every-open" />
          </label>
          <label class="settings-toggle">
            <span>${t('settings.nudge.mode_threshold')}</span>
            <input type="checkbox" id="settings-nudge-mode-threshold" />
          </label>
          <p class="settings-copy text-muted" id="settings-nudge-mode-note"></p>
          <div id="settings-nudge-threshold-row">
            <div class="settings-row">
              <span class="settings-row-label">${t('settings.nudge.threshold_label')}</span>
              <strong class="settings-row-value" id="settings-nudge-minutes-value"></strong>
            </div>
            <input type="range" min="5" max="60" step="5" id="settings-nudge-minutes" class="settings-slider" />
          </div>
          <div class="settings-row">
            <span class="settings-row-label">${t('settings.nudge.cap_label')}</span>
            <strong class="settings-row-value" id="settings-nudge-cap-value"></strong>
          </div>
          <input type="range" min="1" max="10" step="1" id="settings-nudge-cap" class="settings-slider" />
          ${infoHint('nudge-cap', t('settings.nudge.cap_note_short'), t('settings.nudge.cap_note'))}
          <div class="settings-row">
            <span class="settings-row-label">${t('settings.nudge.status_label')}</span>
            <button class="btn btn-ghost settings-inline-btn" id="btn-settings-nudge-reset">${t('settings.nudge.reset')}</button>
          </div>
          <p class="settings-copy text-muted" id="settings-nudge-status"></p>
          <div class="settings-row">
            <span class="settings-row-label">${t('settings.nudge.pages_label')}</span>
            <strong class="settings-row-value" id="settings-nudge-pages-value"></strong>
          </div>
          <input type="range" min="1" max="10" step="1" id="settings-nudge-pages" class="settings-slider" />
          ${infoHint('nudge-escape', t('settings.nudge.escape_note_short'), t('settings.nudge.escape_note'))}
        </div>
      </section>

      <!-- NOTIFICATIONS
           Every control in here is backed by features/notifications.js and
           LocalNotifications, neither of which exists on the web (§28.5). The
           toggles would set their stored flags and nothing would ever fire,
           which is §1.5's silent failure rather than a missing feature. -->
      ${Platform.has('notifications') ? `
      <section class="settings-section">
        <h2>${t('settings.section.notifications')}</h2>
        <label class="settings-toggle">
          <span>${t('settings.toggle.reminder')}</span>
          <input type="checkbox" id="settings-reminder-enabled" ${AppState.settings.reminderEnabled ? 'checked' : ''} />
        </label>
        <div class="settings-row${AppState.settings.reminderEnabled ? '' : ' hidden'}" id="settings-reminder-time-row">
          <span class="settings-row-label">${t('settings.reminder.time_label')}</span>
          <input type="time" id="settings-reminder-time" class="settings-time-input" value="${escapeHtml(AppState.settings.reminderTime || '21:00')}" />
        </div>
        <label class="settings-toggle${AppState.settings.reminderEnabled ? '' : ' hidden'}" id="settings-streak-nudge-row">
          <span>${t('settings.toggle.streak_nudge')}</span>
          <input type="checkbox" id="settings-streak-nudge-enabled" ${AppState.settings.streakNudgeEnabled !== false ? 'checked' : ''} />
        </label>
        <div id="settings-reminder-note" style="${AppState.settings.reminderEnabled ? '' : 'display:none'}">
          ${reminderNoteText()}
        </div>
        <label class="settings-toggle">
          <span>${t('settings.toggle.offline_notif')}</span>
          <input type="checkbox" id="settings-offline-notif-enabled" ${AppState.settings.offlineNotifEnabled !== false ? 'checked' : ''} />
        </label>
        ${infoHint('offline-notif', t('settings.offline_notif.note_short'), t('settings.offline_notif.note'))}
      </section>` : ''}

      <!-- DEBUG — debug builds only, and structurally impossible elsewhere.
           Capacitor.DEBUG comes from the app's FLAG_DEBUGGABLE and is
           injected before this page loads, so this section does not exist in a
           release build and Play would refuse a debuggable upload anyway
           (§25). It only ever *withholds* entitlements: see
           purchase.js's debugForcedFree(). -->
      ${(typeof isDebugBuild === 'function' && isDebugBuild()) ? `
      <section class="settings-section settings-debug">
        <h2>${t('settings.section.debug')}</h2>
        <label class="settings-toggle">
          <span>${t('settings.debug.force_free')}</span>
          <input type="checkbox" id="settings-debug-force-free" ${
            (typeof debugForcedFree === 'function' && debugForcedFree()) ? 'checked' : ''} />
        </label>
        <p class="settings-copy text-muted">${t('settings.debug.force_free.note')}</p>
        <button class="btn btn-ghost settings-restore-btn" id="btn-debug-reset-shares">${t('settings.debug.reset_shares')}</button>
        <p class="settings-copy text-muted">${t('settings.debug.reset_shares.note')}</p>
      </section>
      ` : ''}

      <!-- LIBRARY -->
      <section class="settings-section">
        <h2>${t('settings.section.library')}</h2>
        <p class="settings-copy">${t('settings.library.local_only')}</p>
        ${Platform.has('iap') ? `
        <button class="btn btn-ghost settings-restore-btn" id="btn-settings-restore">${t('settings.btn.restore')}</button>` : ''}
        ${AppState.isSubscriber ? `
        <button class="btn btn-ghost settings-restore-btn" id="btn-settings-manage-sub">${t('settings.btn.manage_sub')}</button>
        <p class="settings-copy text-muted">${t('settings.manage_sub.note')}</p>` : ''}
      </section>

      <!-- WHAT THIS PLATFORM CANNOT DO
           §28.5 is explicit: "the nudge is the pivot and the web cannot do it,
           so /read states that plainly instead of hiding the feature the app is
           actually about." Hiding it would leave a reader thinking they had
           seen FlowRead. The nudge section above is already hidden here
           because its files are not in this build, so without this block the
           product's whole point would simply be missing. Renders only where the
           capability is absent, so the app never sees it (§1.5). -->
      ${!Platform.has('nudge') ? `
      <section class="settings-section">
        <h2>${t('settings.web.nudge.title')}</h2>
        <p class="settings-copy">${t('settings.web.nudge.body')}</p>
        <a class="btn btn-ghost settings-restore-btn" id="btn-web-get-app"
           href="https://play.google.com/store/apps/details?id=com.flowread.app"
           target="_blank" rel="noopener">${t('settings.web.nudge.cta')}</a>
      </section>` : ''}

      <!-- ABOUT & HELP -->
      <section class="settings-section">
        <h2>${t('settings.section.about_help')}</h2>
        <p class="settings-copy" id="settings-version">${t('settings.about.version', {version: '…'})}</p>
        <p class="settings-copy">${t('settings.about.privacy')}</p>
        <p class="settings-copy">${t('settings.about.url_note')}</p>
        <label class="settings-toggle">
          <span>${t('settings.analytics.toggle')}</span>
          <input type="checkbox" id="settings-analytics-enabled" ${
            (typeof AnalyticsPing !== 'undefined' && AnalyticsPing.optedOut()) ? '' : 'checked'} />
        </label>
        <p class="settings-copy text-muted">${t('settings.analytics.note')}</p>

        <div class="settings-accordion">
          <button class="settings-accordion-header" id="btn-limitations-toggle" aria-expanded="false">
            <span>${t('settings.section.limitations')}</span>
            <span class="settings-accordion-chevron">›</span>
          </button>
          <div class="settings-accordion-body hidden" id="settings-limitations-body">
            ${FlowReadContent.limitations.map(function(item, i) {
              const titleKey = 'limitations.' + (i + 1) + '.title';
              const bodyKey = 'limitations.' + (i + 1) + '.body';
              const bodyText = t(bodyKey);
              return `
                <div class="settings-limitation-item">
                  <button class="settings-limitation-header" data-lim="${i}" aria-expanded="false">
                    <span>${escapeHtml(t(titleKey))}</span>
                    <span class="settings-accordion-chevron">›</span>
                  </button>
                  <p class="settings-limitation-body hidden">${escapeHtml(bodyText === bodyKey ? item.body : bodyText)}</p>
                </div>`;
            }).join('')}
          </div>
        </div>
      </section>

    </div>
  `;

  syncThemeChips();
  syncTypographyChips();

  switchView('view-settings');
  bindSettings();
  bindInfoDisclosures();
  syncVersionLabel();
}

function bindSettings() {
  qs('#btn-settings-back').addEventListener('click', function() {
    renderUpload();
    switchView('view-upload');
  });

  const wpm = qs('#settings-wpm');
  const wpmValue = qs('#settings-wpm-value');
  wpm.addEventListener('input', function() {
    const value = parseInt(this.value, 10);
    wpmValue.textContent = formatWPM(value);
    updateSetting('defaultWpm', value);
    saveWPM(value);
    AppState.wpm = value;
  });

  const fontScale = qs('#settings-font-scale');
  const fontScaleValue = qs('#settings-font-scale-value');
  fontScale.addEventListener('input', function() {
    const value = parseFloat(this.value);
    fontScaleValue.textContent = Math.round(value * 100) + '%';
    updateSetting('fontScale', value);
  });

  qsa('[data-font-value]').forEach(function(button) {
    button.addEventListener('click', function() {
      const fontPreset = this.dataset.fontValue;
      /* The setting is not written — the chip shows what it would take to have
         it, and the user is left on the font they actually have. */
      if (!isTypographyPresetUnlocked(fontPreset, AppState.isPro)) {
        if (typeof showProPaywall === 'function') showProPaywall('font');
        return;
      }
      updateSetting('fontPreset', fontPreset);
      applyTypography(fontPreset);
      syncTypographyChips();
    });
  });

  qs('#settings-chunk-size').addEventListener('change', function() {
    updateSetting('defaultChunkSize', parseInt(this.value, 10));
  });

  qs('#settings-default-mode').addEventListener('change', function() {
    updateSetting('defaultMode', this.value);
  });

  qs('#settings-orp').addEventListener('change', function() {
    updateSetting('orpDefault', this.checked);
  });

  qs('#settings-context').addEventListener('change', function() {
    updateSetting('contextDefault', this.checked);
  });

  qs('#settings-calm').addEventListener('change', function() {
    updateSetting('calmModeDefault', this.checked);
  });

  qsa('[data-theme-value]').forEach(function(button) {
    button.addEventListener('click', function() {
      const theme = this.dataset.themeValue;
      /* See the font chips above. */
      if (!isThemeUnlocked(theme, AppState.isPro)) {
        if (typeof showProPaywall === 'function') showProPaywall('theme');
        return;
      }
      updateSetting('theme', theme);
      applyTheme(theme);
      syncThemeChips();
    });
  });

  /* A finished book offers its share prompt once ever, and first-run seeding
     marks everything already finished as history (§15) — correct in production
     and impossible to re-check on a device, which is what this is for. */
  const debugResetShares = qs('#btn-debug-reset-shares');
  if (debugResetShares) {
    debugResetShares.addEventListener('click', function() {
      const done = (typeof ShareStats !== 'undefined') && ShareStats.resetCelebrations();
      showToast(t(done ? 'settings.debug.toast_shares_reset' : 'error_card.default_msg'));
    });
  }

  const debugFree = qs('#settings-debug-force-free');
  if (debugFree) {
    debugFree.addEventListener('change', async function() {
      setDebugForcedFree(this.checked);
      /* Re-derive the gate and redraw this screen: the Unlock section (§24)
         appears or disappears with it, the appearance chips re-lock, and the
         home surface behind this one has to agree. renderSettings() reads
         AppState.isPro synchronously, so the refresh has to finish first. */
      await hasProAccess();
      if (typeof hasOcrAccess === 'function') await hasOcrAccess();
      renderSettings();
      if (typeof showToast === 'function') {
        showToast(t(this.checked ? 'settings.debug.toast_on' : 'settings.debug.toast_off'));
      }
    });
  }

  const unlockBtn = qs('#btn-settings-unlock');
  if (unlockBtn) {
    unlockBtn.addEventListener('click', function() {
      if (typeof showProPaywall === 'function') showProPaywall('settings');
    });
  }

  const restoreBtn = qs('#btn-settings-restore');
  if (restoreBtn) {
    restoreBtn.addEventListener('click', function() {
      if (typeof restorePurchases === 'function') restorePurchases();
    });
  }

  /* §1.3: cancellation must be genuinely one tap. Shown only to subscribers —
     Play's subscription screen is meaningless to anyone else — and it goes
     straight to this product's entry rather than the Play Store's front door. */
  const manageSubBtn = qs('#btn-settings-manage-sub');
  if (manageSubBtn) {
    manageSubBtn.addEventListener('click', function() {
      if (typeof openSubscriptionManagement === 'function') openSubscriptionManagement();
    });
  }

  _bindNudgeSettings();

  const reminderToggle = qs('#settings-reminder-enabled');
  if (reminderToggle) {
    reminderToggle.addEventListener('change', async function() {
      let enabled = this.checked;

      if (enabled && typeof NotificationsFeature !== 'undefined') {
        /* Without the notification permission nothing can ever fire. Turning the
         * switch back off is the honest state — leaving it on silently promised
         * reminders that never arrived (§1.5). */
        const granted = await NotificationsFeature.requestPermission();
        if (!granted) {
          enabled = false;
          this.checked = false;
          showToast(t('notif.toast.permission_denied'));
        }
      }

      updateSetting('reminderEnabled', enabled);
      localStorage.setItem('fr_reminder_enabled', enabled);
      const timeRow = qs('#settings-reminder-time-row');
      const nudgeRow = qs('#settings-streak-nudge-row');
      if (timeRow) timeRow.classList.toggle('hidden', !enabled);
      if (nudgeRow) nudgeRow.classList.toggle('hidden', !enabled);

      if (typeof NotificationsFeature !== 'undefined') {
        if (enabled) await NotificationsFeature.reschedule();
        else await NotificationsFeature.cancelAll();
      }
      syncReminderNote(enabled);
    });
  }

  const reminderTime = qs('#settings-reminder-time');
  if (reminderTime) {
    reminderTime.addEventListener('change', function() {
      const value = /^\d{2}:\d{2}$/.test(this.value) ? this.value : '21:00';
      updateSetting('reminderTime', value);
      localStorage.setItem('fr_reminder_time', value);
      if (typeof NotificationsFeature !== 'undefined') {
        NotificationsFeature.reschedule().then(function() { syncReminderNote(true); });
      }
    });
  }

  const streakNudgeToggle = qs('#settings-streak-nudge-enabled');
  if (streakNudgeToggle) {
    streakNudgeToggle.addEventListener('change', function() {
      const enabled = this.checked;
      updateSetting('streakNudgeEnabled', enabled);
      localStorage.setItem('fr_notif_streak_nudge', enabled);
      if (typeof NotificationsFeature !== 'undefined') {
        NotificationsFeature.reschedule().then(function() { syncReminderNote(true); });
      }
    });
  }

  const offlineNotifToggle = qs('#settings-offline-notif-enabled');
  if (offlineNotifToggle) {
    offlineNotifToggle.addEventListener('change', async function() {
      let enabled = this.checked;
      if (enabled && typeof NotificationsFeature !== 'undefined') {
        const granted = await NotificationsFeature.requestPermission();
        if (!granted) {
          enabled = false;
          this.checked = false;
          showToast(t('notif.toast.permission_denied'));
        }
      }
      updateSetting('offlineNotifEnabled', enabled);
      localStorage.setItem('fr_notif_offline', enabled);
      if (!enabled && typeof NotificationsFeature !== 'undefined') {
        NotificationsFeature.cancelOffline();
      }
    });
  }

  /* Written inverted: the storage key is the opt-OUT, so absent means on, while
     the control reads as "share" so the checked state matches the user's intent
     rather than the flag's polarity. Not routed through updateSetting() — this
     is consent, not a preference, and AnalyticsPing reads localStorage directly
     so it cannot be out of step with AppState. */
  const analyticsToggle = qs('#settings-analytics-enabled');
  if (analyticsToggle) {
    analyticsToggle.addEventListener('change', function() {
      localStorage.setItem('fr_analytics_opt_out', this.checked ? 'false' : 'true');
    });
  }

  const langSelect = qs('#settings-language');
  if (langSelect) {
    langSelect.addEventListener('change', async function() {
      const lang = this.value;
      localStorage.setItem('fr_app_language', lang);
      await FlowReadI18n.loadLanguage(lang);
      renderSettings();
    });
  }

  /* Word tap settings */
  const wordTapLongpress = qs('#settings-word-tap-longpress');
  const wordTapActionRow = qs('#settings-word-tap-action-row');
  if (wordTapLongpress) {
    wordTapLongpress.addEventListener('change', function() {
      const enabled = this.checked;
      updateSetting('wordTapLongpress', enabled);
      localStorage.setItem('fr_word_tap_longpress', enabled);
      if (wordTapActionRow) wordTapActionRow.classList.toggle('hidden', enabled);
    });
  }
  const wordTapAction = qs('#settings-word-tap-action');
  if (wordTapAction) {
    wordTapAction.addEventListener('change', function() {
      updateSetting('wordTapAction', this.value);
      localStorage.setItem('fr_word_tap_action', this.value);
    });
  }

  /* Limitations top-level accordion */
  const limToggle = qs('#btn-limitations-toggle');
  const limBody = qs('#settings-limitations-body');
  if (limToggle && limBody) {
    limToggle.addEventListener('click', function() {
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      limBody.classList.toggle('hidden', expanded);
    });
  }

  /* Individual limitation items */
  qsa('[data-lim]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      const body = this.nextElementSibling;
      if (body) body.classList.toggle('hidden', expanded);
    });
  });
}


/* ─── Reading nudge (Claude.md §9) ───────────────────────────────────────
 * The whole section hides itself when the native plugin is absent (browser,
 * iOS) rather than offering controls that cannot do anything.
 */
let _nudgeResumeBound = false;

function _bindNudgeSettings() {
  const section = qs('#settings-nudge-section');
  if (!section) return;
  if (typeof NudgeFeature === 'undefined' || !NudgeFeature.isAvailable()) return;
  section.hidden = false;

  /* All three grants happen on a system settings screen, so the only moment we
     can observe the result is when the user comes back to us. Bound once for the
     app's lifetime — renderSettings() runs on every visit to this view. */
  const _resumeApp = Platform.app();
  if (!_nudgeResumeBound && _resumeApp) {
    _nudgeResumeBound = true;
    _resumeApp.addListener('appStateChange', function(state) {
      if (!state || !state.isActive) return;
      if (AppState.currentView !== 'view-settings') return;
      syncNudgePermissions();
      syncNudgeStatus();
    });
  }

  const toggle = qs('#settings-nudge-enabled');
  const detail = qs('#settings-nudge-detail');

  /* Treated as on until the user says otherwise — but only once they have been
     through the disclosure. fr_nudge_enabled is absent on a fresh install and
     isEnabled() reads absent as on, which used to render this whole section
     expanded, permission rows and all, before the user had been told anything. */
  function isSetUp() {
    return NudgeFeature.isEnabled() && NudgeFeature.hasSeenDisclosure();
  }

  function syncDetailVisibility() {
    if (detail) detail.classList.toggle('hidden', !isSetUp());
  }

  /* THE choke point for anything that can send the user to a system settings
     page (§8.4, §9).
     
     The disclosure used to guard only the master toggle, which was enough when
     that was the only way in. It is not: the permission rows have their own
     Grant buttons and the trigger toggles ask for permissions too, and on a
     fresh install both were reachable immediately. A user tapping Grant would
     have been sent to a system settings page having been told nothing.
     §8.4's swap removed Play's accessibility disclosure requirement but not
     this one — the grant it guards is now the one the whole feature rests on.
     
     Every route to a grant goes through here. Do not call
     promptMissingPermissions or any open*Settings from a new control without it. */
  function withDisclosure(next) {
    if (NudgeFeature.hasSeenDisclosure()) { next(); return; }
    NudgeFeature.showDisclosure(function() {
      /* Accepting the disclosure IS the opt-in; nothing else would have been. */
      NudgeFeature.setEnabled(true);
      const el = qs('#settings-nudge-enabled');
      if (el) el.checked = true;
      syncDetailVisibility();
      syncNudgePermissions();
      next();
    });
  }

  if (toggle) {
    toggle.checked = isSetUp();
    toggle.addEventListener('change', function() {
      const on = this.checked;
      /* Play policy wants the disclosure before the grant, and §10.1 wants the
         "why" before the ask. Revert the switch if they back out of it. */
      if (on && !NudgeFeature.hasSeenDisclosure()) {
        this.checked = false;
        withDisclosure(function() {
          /* Both grants are asked for here now: since §8.4 usage access is the
             detection input rather than an upgrade to one trigger, so deferring
             it to the trigger toggle would leave the feature switched on and
             unable to work. */
          NudgeFeature.promptMissingPermissions();
        });
        return;
      }
      NudgeFeature.setEnabled(on);
      syncDetailVisibility();
      syncNudgePermissions();
      /* Switching off is a reason to stop the watch, not only to stop nudging
         (§8.4 rule 3) — the native side decides, this just asks it to look. */
      NudgeFeature.syncService().then(syncNudgePermissions);
      if (on) NudgeFeature.promptMissingPermissions();
    });
  }
  syncDetailVisibility();

  const appsBtn = qs('#btn-settings-nudge-apps');
  if (appsBtn) {
    appsBtn.addEventListener('click', function() {
      NudgeAppsFeature.openPicker(function() {
        syncNudgeApps();
        syncNudgePermissions();
      });
    });
  }

  /* Two independent triggers, not a choice between them — either, both or
     neither. Both on gives both moments: §9.3a makes them orthogonal, so the
     open is nudged and a long sitting is nudged again. The note below used to
     tell the user the threshold was redundant here, which was true of the
     original design and wrong after the threshold learned to fire mid-session —
     it told them one of their own choices did nothing when it did (§1.5). */
  const everyOpenToggle = qs('#settings-nudge-mode-every-open');
  const thresholdToggle = qs('#settings-nudge-mode-threshold');
  const thresholdRow = qs('#settings-nudge-threshold-row');

  function syncModeVisibility() {
    const threshold = NudgeFeature.hasTrigger(NudgeFeature.MODE_THRESHOLD);
    const everyOpen = NudgeFeature.hasTrigger(NudgeFeature.MODE_EVERY_OPEN);
    if (thresholdRow) thresholdRow.classList.toggle('hidden', !threshold);
    const note = qs('#settings-nudge-mode-note');
    if (note) {
      note.textContent = (!threshold && !everyOpen)
        ? t('settings.nudge.mode_none')
        : (threshold && everyOpen ? t('settings.nudge.mode_both') : '');
    }
  }

  [[everyOpenToggle, NudgeFeature.MODE_EVERY_OPEN],
   [thresholdToggle, NudgeFeature.MODE_THRESHOLD]].forEach(function(pair) {
    const el = pair[0];
    if (!el) return;
    el.checked = NudgeFeature.hasTrigger(pair[1]);
    el.addEventListener('change', async function() {
      /* Awaited for the same reason the sliders are: syncNudgeStatus() reads the
         trigger list back out of the native prefs. */
      await NudgeFeature.setTrigger(pair[1], this.checked);
      syncModeVisibility();
      syncNudgeStatus();
      /* Both triggers need the same two grants since §8.4 — there is no
         longer a trigger-specific permission to ask for at the moment the
         trigger is chosen. Still asked here, because a user who skipped the
         grants when switching the feature on is choosing a trigger that cannot
         fire, and saying so at that moment is cheaper than a status line. */
      if (this.checked) {
        withDisclosure(function() {
          NudgeFeature.promptMissingPermissions();
        });
      }
    });
  });
  syncModeVisibility();

  const resetBtn = qs('#btn-settings-nudge-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', async function() {
      const targets = NudgeAppsFeature.getTargets();
      for (var i = 0; i < targets.length; i++) await NudgeFeature.resetState(targets[i]);
      showToast(t('settings.nudge.reset_done'));
      syncNudgeStatus();
    });
  }

  const cap = qs('#settings-nudge-cap');
  if (cap) {
    cap.value = NudgeFeature.settings().dailyCap;
    const paintCap = function() {
      const el = qs('#settings-nudge-cap-value');
      if (el) el.textContent = t('settings.nudge.cap_value', { n: cap.value });
    };
    paintCap();
    cap.addEventListener('input', paintCap);
    /* The status line right below quotes the cap ("Instagram · 1/3 nudges"), and
       it is served from the native prefs this write populates — so the refresh
       has to wait for the write, not merely follow it. Without the await it
       re-read the old value and the line stayed stale until the screen was left
       and re-entered, which is exactly how this was reported. */
    cap.addEventListener('change', async function() {
      await NudgeFeature.setSetting(NudgeFeature.KEY_DAILY_CAP, parseInt(this.value, 10));
      syncNudgeStatus();
    });
  }

  const minutes = qs('#settings-nudge-minutes');
  if (minutes) {
    minutes.value = NudgeFeature.settings().minMinutes;
    const paint = function() {
      const el = qs('#settings-nudge-minutes-value');
      if (el) el.textContent = t('settings.nudge.threshold_value', { n: minutes.value });
    };
    paint();
    minutes.addEventListener('input', paint);
    /* Same reason as the cap below: the status line quotes this as the target
       in "6/15 min". */
    minutes.addEventListener('change', async function() {
      await NudgeFeature.setSetting(NudgeFeature.KEY_MIN_MINUTES, parseInt(this.value, 10));
      syncNudgeStatus();
    });
  }

  const pages = qs('#settings-nudge-pages');
  if (pages) {
    pages.value = NudgeFeature.settings().unlockPages;
    const paint = function() {
      const el = qs('#settings-nudge-pages-value');
      if (el) el.textContent = tn('settings.nudge.pages_value', parseInt(pages.value, 10));
    };
    paint();
    pages.addEventListener('input', paint);
    pages.addEventListener('change', function() {
      NudgeFeature.setSetting(NudgeFeature.KEY_UNLOCK_PAGES, parseInt(this.value, 10));
    });
  }

  syncNudgeApps();
  syncNudgePermissions();
  syncNudgeStatus();
}

/* What the gate currently thinks, in plain language. Without this, a user who
 * has skipped a few nudges gets silence for the rest of the day and no way to
 * find out why — §1.5 forbids exactly that.
 */
async function syncNudgeStatus() {
  const el = qs('#settings-nudge-status');
  if (!el || typeof NudgeFeature === 'undefined' || typeof NudgeAppsFeature === 'undefined') return;
  const targets = NudgeAppsFeature.getTargets();
  if (!targets.length) { el.textContent = ''; return; }

  const pkg = targets[0];
  const st = await NudgeFeature.statusFor(pkg);
  if (!st) { el.textContent = ''; return; }

  const name = NudgeAppsFeature.labelFor(pkg);

  /* Two registers of the same state. `short` is one scannable line of counters,
     which is what a glance at Settings is actually for; `long` keeps the full
     sentences — the strings that used to be the whole status — behind the ⓘ.
     Three lines of prose to say "0 of 2" was the complaint. */
  const short = [t('settings.nudge.status_compact', {
    app: name, n: st.nudges, cap: st.dailyCap,
  })];
  const long = [t('settings.nudge.status_today', {
    app: name, n: st.nudges, cap: st.dailyCap, skipped: st.dismissals,
  })];

  /* The threshold counts the current sitting, not the day. That number can sit
     far below what the phone's own screen-time screen reports, which reads as a
     bug unless both are named and labelled (§1.5) — so the day's total stays,
     but as context inside the ⓘ rather than a third line on screen. */
  if (NudgeFeature.hasTrigger(NudgeFeature.MODE_THRESHOLD)) {
    long.push(t('settings.nudge.status_minutes', { n: st.minutes, target: st.minMinutes }));
    short.push(t('settings.nudge.status_compact_mins', {
      n: st.minutes, target: st.minMinutes,
    }));
    /* rawMinutes is -1 only when usage access is missing, and since §8.4 that
       state has no nudge feature to report on — Settings shows the missing
       grant instead, above. The old "opens are counted too" branch went with
       the fallback trigger it described. */
    if (st.rawMinutes >= 0) {
      long.push(t('settings.nudge.status_today_total', { n: st.rawMinutes }));
    }
  }

  /* An exceptional state is news, not explanation, so it earns a place on the
     visible line — abbreviated there, in full behind the ⓘ. The back-off does
     not apply in every-open mode, so saying it does would be a lie the user can
     check against their own screen. */
  if (!st.everyOpen && st.dismissals >= st.backoffAt) {
    short.push(t('settings.nudge.status_backed_off_short'));
    long.push(t('settings.nudge.status_backed_off'));
  }
  else if (st.nudges >= st.dailyCap) {
    short.push(t('settings.nudge.status_cap_short'));
    long.push(t('settings.nudge.status_cap_reached'));
  }
  else if (st.suppressedSeconds > 0) {
    const mins = Math.max(1, Math.round(st.suppressedSeconds / 60));
    short.push(t('settings.nudge.status_paused_short', { n: mins }));
    long.push(t('settings.nudge.status_paused', { n: mins }));
  }

  el.innerHTML = infoHint('nudge-status', short.join(' \u00b7 '), long.join(' '));
}

/* The chosen apps as chips — icon, name, and a remove button on each.
 * Removing used to mean reopening the picker and finding the app again to
 * untick it; a list the user can see should be a list they can edit in place.
 * `fetched` stops the icon top-up below from re-rendering more than once. */
function syncNudgeApps(fetched) {
  const el = qs('#settings-nudge-apps-summary');
  if (!el || typeof NudgeAppsFeature === 'undefined') return;
  const targets = NudgeAppsFeature.getTargets();
  if (!targets.length) {
    el.innerHTML = '<p class="nudge-chosen-empty">' + escapeHtml(t('settings.nudge.apps_none')) + '</p>';
    return;
  }

  el.innerHTML = '<ul class="nudge-chip-list">' + targets.map(function(pkg) {
    const label = NudgeAppsFeature.labelFor(pkg);
    const art = NudgeAppsFeature.iconFor(pkg);
    const icon = art
      ? '<img class="nudge-chip-icon" src="' + escapeHtml(art) + '" alt="">'
      : '<span class="nudge-chip-icon nudge-app-icon-fallback">' +
          escapeHtml((label || '?').charAt(0).toUpperCase()) + '</span>';
    return '<li class="nudge-chip">' + icon +
      '<span class="nudge-chip-label">' + escapeHtml(label) + '</span>' +
      '<button type="button" class="nudge-chip-remove" data-pkg="' + escapeHtml(pkg) + '" ' +
        'aria-label="' + escapeHtml(t('settings.nudge.apps_remove', { app: label })) + '">' +
        '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">' +
          '<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
        '</svg>' +
      '</button>' +
    '</li>';
  }).join('') + '</ul>';

  qsa('.nudge-chip-remove', el).forEach(function(btn) {
    btn.addEventListener('click', async function() {
      const pkg = btn.getAttribute('data-pkg');
      btn.disabled = true;
      /* setTargets mirrors to native, which stops the service when the last
         app goes (§8.4 rule 3) — nothing else to tell it here. */
      await NudgeAppsFeature.setTargets(NudgeAppsFeature.getTargets().filter(function(p) { return p !== pkg; }));
      syncNudgeApps(true);
      syncNudgePermissions();
      syncNudgeStatus();
    });
  });

  /* An app chosen on an older build may have no cached icon; fetch once and
     repaint rather than leave the initial standing in for good. */
  if (!fetched && targets.some(function(p) { return !NudgeAppsFeature.iconFor(p); })) {
    NudgeAppsFeature.ensureIcons(targets).then(function() { syncNudgeApps(true); });
  }
}

/* Renders one row per permission with its live state. Each says plainly what is
 * lost while it is missing — §1.5 forbids a control that silently does nothing.
 */
async function syncNudgePermissions() {
  const host = qs('#settings-nudge-permissions');
  if (!host || typeof NudgeFeature === 'undefined') return;

  const state = await NudgeFeature.permissionState();
  /* Both are required since §8.4's swap. Usage access leads because it is the
     detection input the whole feature now rests on, where it used to be an
     optional upgrade sitting last. There is no longer an optional row here at
     all, which is why nothing passes `required: false`. */
  const rows = [
    {
      id: 'usage',
      granted: state.usageAccess,
      label: t('settings.nudge.perm_usage'),
      note: t('settings.nudge.perm_usage_note'),
      short: t('settings.nudge.perm_usage_short'),
      open: NudgeFeature.openUsageAccessSettings,
    },
    {
      id: 'overlay',
      granted: state.overlay,
      label: t('settings.nudge.perm_overlay'),
      note: t('settings.nudge.perm_overlay_note'),
      short: t('settings.nudge.perm_overlay_short'),
      open: NudgeFeature.openOverlaySettings,
    },
  ];

  let html = rows.map(function(r) {
    const status = r.granted
      ? '<span class="nudge-perm-ok">' + t('settings.nudge.perm_on') + '</span>'
      : '<button class="btn btn-primary settings-inline-btn" data-perm="' + r.id + '">' +
          t('settings.nudge.perm_grant') + '</button>';
    return '<div class="settings-row nudge-perm-row">' +
        '<span class="settings-row-label">' + r.label + '</span>' + status +
      '</div>' +
      infoHint('perm-' + r.id, r.short, r.note);
  }).join('');

  /* The watch's own row, and it is not a permission (§8.4).
     A granted permission does not mean a running service: the OEM battery
     managers stop one and leave the other alone, which is exactly the state
     that would otherwise look fully configured while no nudge can ever arrive.
     Shown only once the grants are in, or it reads as a third thing to fix on a
     screen where the real answer is the two above it. */
  if (state.usageAccess && state.overlay && state.serviceWanted) {
    html += '<div class="settings-row nudge-perm-row">' +
        '<span class="settings-row-label">' + t('settings.nudge.watch_label') + '</span>' +
        (state.serviceRunning
          ? '<span class="nudge-perm-ok">' + t('settings.nudge.watch_on') + '</span>'
          : '<button class="btn btn-primary settings-inline-btn" data-watch="restart">' +
              t('settings.nudge.watch_restart') + '</button>') +
      '</div>';
    if (!state.serviceRunning) {
      html += infoHint('watch-off', t('settings.nudge.watch_off_short'),
                       t('settings.nudge.watch_off_note'));
    }
  }

  host.innerHTML = html;

  qsa('[data-perm]', host).forEach(function(btn) {
    btn.addEventListener('click', async function() {
      const row = rows.filter(function(r) { return r.id === btn.getAttribute('data-perm'); })[0];
      if (!row) return;
      const opened = await row.open();
      if (!opened) showToast(t('settings.nudge.perm_no_screen'));
    });
  });

  const restart = qs('[data-watch]', host);
  if (restart) {
    restart.addEventListener('click', async function() {
      /* A phone that refuses the start must not be answered with a cheerful
         "done" — the user would walk away believing it is fixed (§1.5). */
      const ok = await NudgeFeature.restartWatch();
      if (!ok) showToast(t('settings.nudge.watch_restart_failed'));
      syncNudgePermissions();
    });
  }
}
