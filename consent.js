/* Staffora – Datenschutz- und Cookie-Hinweis (alle Seiten).
 * Ehrlich nach dem, was die Seiten wirklich tun:
 *  - Notwendig (immer an): Anmeldung (Sitzungs-Token im lokalen Speicher, kurzes Anmelde-Cookie), Sprache, Ansicht.
 *  - Discord-Bilder (Einwilligung): Profilbilder und Server-Icons werden von cdn.discordapp.com geladen; dabei erhält Discord
 *    deine IP-Adresse. Ohne Einwilligung zeigen die Seiten Anfangsbuchstaben statt Bildern.
 *  - Keine Analyse-, Statistik- oder Werbe-Cookies.
 * Wenn sich die Datenschutzerklärung ändert, erscheint einmal der Hinweis „aktualisiert (Stand …)“.
 * API: StafforaConsent.allows('external') · .img(url) · .open() · .onChange(fn)
 */
(function () {
  'use strict';
  var POLICY = '2026-11-29';               // Stand der Datenschutzerklärung – bei Änderungen erhöhen
  var KEY = 'staffora_consent';
  var listeners = [];

  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : null; } catch (_) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {} }
  var state = read();

  function lang() {
    try { if (window.StafforaI18n && window.StafforaI18n.lang) return window.StafforaI18n.lang === 'en' ? 'en' : 'de'; } catch (_) {}
    try { if (localStorage.getItem('staffora.lang') === 'en') return 'en'; } catch (_) {}
    return 'de';
  }
  var T = {
    de: {
      title: 'Datenschutz & Cookies',
      text: 'Staffora nutzt nur technisch notwendige Speicher (Anmeldung, Sprache, Ansicht) und keine Analyse- oder Werbe-Cookies. Mit deiner Einwilligung laden wir Profilbilder und Server-Icons direkt von Discord – dabei erhält Discord deine IP-Adresse. Widerruf jederzeit in den Cookie-Einstellungen. Mehr in der ',
      policy: 'Datenschutzerklärung',
      reject: 'Alle ablehnen', accept: 'Alle akzeptieren', settings: 'Cookie-Einstellungen',
      updated: 'Wir haben unsere Datenschutzerklärung aktualisiert (Stand: {d}).', changes: 'Änderungen ansehen', close: 'Schließen',
      mTitle: 'Cookie-Einstellungen', mText: 'Wähle, was diese Seite speichern und laden darf. Du kannst das jederzeit über „Cookie-Einstellungen“ unten auf jeder Seite ändern.',
      nec: 'Notwendig', necText: 'Anmeldung (Sitzungs-Token im lokalen Speicher, Anmelde-Cookie für 10 Minuten), Sprache, eingeklappte Bereiche und diese Auswahl. Ohne sie funktionieren Anmeldung und Dashboard nicht.', always: 'Immer aktiv',
      ext: 'Bilder von Discord', extText: 'Profilbilder und Server-Icons werden von cdn.discordapp.com geladen. Discord erhält dabei deine IP-Adresse und Browser-Angaben (Verarbeitung auch außerhalb der EU möglich). Ohne Einwilligung siehst du Anfangsbuchstaben.',
      stats: 'Statistik & Werbung', statsText: 'Nutzt Staffora nicht.', none: 'Nicht genutzt',
      save: 'Auswahl speichern', saved: 'Gespeichert'
    },
    en: {
      title: 'Privacy & cookies',
      text: 'Staffora only uses technically necessary storage (sign-in, language, view) and no analytics or advertising cookies. With your consent we load avatars and server icons directly from Discord – Discord receives your IP address. You can withdraw at any time in the cookie settings. More in the ',
      policy: 'privacy policy',
      reject: 'Reject all', accept: 'Accept all', settings: 'Cookie settings',
      updated: 'We have updated our privacy policy (as of {d}).', changes: 'See changes', close: 'Close',
      mTitle: 'Cookie settings', mText: 'Choose what this site may store and load. You can change this at any time via “Cookie settings” at the bottom of every page.',
      nec: 'Necessary', necText: 'Sign-in (session token in local storage, sign-in cookie for 10 minutes), language, collapsed sections and this choice. Sign-in and dashboard do not work without them.', always: 'Always on',
      ext: 'Images from Discord', extText: 'Avatars and server icons are loaded from cdn.discordapp.com. Discord receives your IP address and browser details (processing outside the EU possible). Without consent you see initials.',
      stats: 'Analytics & advertising', statsText: 'Not used by Staffora.', none: 'Not used',
      save: 'Save choice', saved: 'Saved'
    }
  };
  function t(k) { return T[lang()][k]; }
  function dateText() {
    var p = POLICY.split('-');
    try { return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(lang() === 'en' ? 'en-GB' : 'de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (_) { return POLICY; }
  }

  var api = {
    policy: POLICY,
    decided: function () { return !!state; },
    allows: function (cat) { if (cat === 'necessary') return true; return !!(state && state[cat] === true); },
    /** Discord-Bild-Adresse nur mit Einwilligung, sonst '' (Aufrufer zeigen dann Anfangsbuchstaben) */
    img: function (u) { var s = String(u || ''); return /^https:\/\/(cdn|media)\.discordapp\.(com|net)\//.test(s) && !api.allows('external') ? '' : s; },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    open: function () { openModal(); }
  };
  window.StafforaConsent = api;

  function decide(external) {
    var before = api.allows('external');
    state = { v: 1, external: !!external, policy: POLICY, at: Date.now() };
    write(state);
    hideBanner();
    if (before !== !!external) {
      listeners.forEach(function (fn) { try { fn(state); } catch (_) {} });
      // Bilder neu zeichnen: am einfachsten die Seite neu laden (nur wenn sich etwas ändert)
      if (!listeners.length) setTimeout(function () { location.reload(); }, 50);
    }
  }

  /* ——— Oberfläche ——— */
  var CSS = '' +
    '.sc-root{--sc-bg:#141416;--sc-bg2:#1c1c1f;--sc-line:rgba(255,255,255,.09);--sc-text:#f4f4f5;--sc-muted:#a1a1aa;--sc-accent:#7c6cff;position:fixed;z-index:2147483000;left:16px;bottom:16px;width:min(400px,calc(100vw - 32px));font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--sc-text)}' +
    '.sc-card{background:var(--sc-bg);border:1px solid var(--sc-line);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.55);padding:18px}' +
    '.sc-card+.sc-card{margin-top:10px}' +
    '.sc-row{display:flex;gap:12px;align-items:flex-start}' +
    '.sc-row svg{flex:none;margin-top:1px}' +
    '.sc-h{margin:0 0 6px;font-weight:650;font-size:15.5px}' +
    '.sc-p{margin:0;color:var(--sc-muted);font-size:13.5px}' +
    '.sc-p a,.sc-link{color:var(--sc-text);text-decoration:underline;text-underline-offset:3px}' +
    '.sc-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}' +
    '.sc-btn{appearance:none;border:1px solid var(--sc-line);background:var(--sc-bg2);color:var(--sc-text);border-radius:10px;padding:10px 12px;font:600 13.5px/1.2 inherit;cursor:pointer}' +
    '.sc-btn:hover{background:#26262a}' +
    '.sc-btn.sc-wide{grid-column:1/-1}' +
    '.sc-btn.sc-primary{background:var(--sc-accent);border-color:var(--sc-accent);color:#fff}' +
    '.sc-btn.sc-primary:hover{filter:brightness(1.08)}' +
    '.sc-x{appearance:none;border:0;background:none;color:var(--sc-muted);cursor:pointer;width:30px;height:30px;border-radius:8px;flex:none;margin:-6px -6px 0 auto;font-size:20px;line-height:1}' +
    '.sc-x:hover{color:var(--sc-text);background:var(--sc-bg2)}' +
    '.sc-btn:focus-visible,.sc-x:focus-visible,.sc-link:focus-visible,.sc-sw:focus-visible{outline:2px solid var(--sc-accent);outline-offset:2px}' +
    '.sc-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px}' +
    '.sc-modal{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--sc-bg);border:1px solid var(--sc-line);border-radius:16px;padding:20px;color:var(--sc-text);font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--sc-bg:#141416;--sc-bg2:#1c1c1f;--sc-line:rgba(255,255,255,.09);--sc-text:#f4f4f5;--sc-muted:#a1a1aa;--sc-accent:#7c6cff}' +
    '.sc-cat{display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-top:1px solid var(--sc-line)}' +
    '.sc-cat div{flex:1;min-width:0}' +
    '.sc-cat b{display:block;font-size:14px;margin-bottom:2px}' +
    '.sc-tag{flex:none;font-size:12px;color:var(--sc-muted);padding-top:2px}' +
    '.sc-sw{appearance:none;flex:none;width:42px;height:24px;border-radius:99px;border:1px solid var(--sc-line);background:#3f3f46;position:relative;cursor:pointer;padding:0}' +
    '.sc-sw i{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#e4e4e7;transition:transform .18s}' +
    '.sc-sw[aria-checked="true"]{background:var(--sc-accent);border-color:var(--sc-accent)}' +
    '.sc-sw[aria-checked="true"] i{transform:translateX(18px);background:#fff}' +
    '@media (prefers-reduced-motion:reduce){.sc-sw i{transition:none}}' +
    '@media print{.sc-root{display:none}}';
  var ICON_SHIELD = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v6c0 4.4 3 7.7 7 9 4-1.3 7-4.6 7-9V6l-7-3z"/><path d="m9 12 2 2 4-4"/></svg>';
  var ICON_COOKIE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3.5 3.5 3 3 0 0 0 3.5 3.5 3 3 0 0 0 2.5 2.5z"/><path d="M8.5 9.5h.01M15.5 15.5h.01M10 15h.01M12 12h.01"/></svg>';

  var root = null;
  function ensureStyle() {
    if (!document.getElementById('sc-style')) {
      var st = document.createElement('style'); st.id = 'sc-style'; st.textContent = CSS; document.head.appendChild(st);
    }
  }
  function ensureRoot() {
    ensureStyle();
    if (!root) { root = document.createElement('div'); root.className = 'sc-root'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', t('title')); document.body.appendChild(root); }
    return root;
  }
  function hideBanner() { if (root) { root.remove(); root = null; } }
  function policyUrl(hash) { return '/datenschutz.html' + (hash || ''); }

  function showBanner() {
    var r = ensureRoot();
    r.innerHTML = '<div class="sc-card"><div class="sc-row">' + ICON_COOKIE + '<div><p class="sc-h">' + t('title') + '</p><p class="sc-p">' + t('text') + '<a href="' + policyUrl() + '">' + t('policy') + '</a>.</p></div></div>' +
      '<div class="sc-btns"><button type="button" class="sc-btn" data-sc="reject">' + t('reject') + '</button><button type="button" class="sc-btn sc-primary" data-sc="accept">' + t('accept') + '</button>' +
      '<button type="button" class="sc-btn sc-wide" data-sc="settings">' + t('settings') + '</button></div></div>';
    wire(r);
  }
  function showUpdated() {
    var r = ensureRoot();
    r.innerHTML = '<div class="sc-card"><div class="sc-row">' + ICON_SHIELD + '<div><p class="sc-p" style="color:var(--sc-text)">' + t('updated').replace('{d}', dateText()) + '</p><p class="sc-p" style="margin-top:6px"><a class="sc-link" href="' + policyUrl('#aenderungen') + '" data-sc="seen">' + t('changes') + '</a></p></div>' +
      '<button type="button" class="sc-x" data-sc="seen" aria-label="' + t('close') + '">×</button></div></div>';
    wire(r);
  }
  function wire(el) {
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-sc]');
      if (!b) return;
      var a = b.getAttribute('data-sc');
      if (a === 'reject') decide(false);
      else if (a === 'accept') decide(true);
      else if (a === 'settings') openModal();
      else if (a === 'seen') { state = Object.assign({}, state || {}, { policy: POLICY }); write(state); hideBanner(); }
    });
  }

  var lastFocus = null;
  function openModal() {
    ensureStyle();
    var ext = api.allows('external');
    var ov = document.createElement('div');
    ov.className = 'sc-ov';
    ov.innerHTML = '<div class="sc-modal" role="dialog" aria-modal="true" aria-labelledby="sc-mt">' +
      '<div class="sc-row"><div><p class="sc-h" id="sc-mt">' + t('mTitle') + '</p><p class="sc-p">' + t('mText') + '</p></div><button type="button" class="sc-x" data-m="close" aria-label="' + t('close') + '">×</button></div>' +
      '<div style="margin-top:12px">' +
        '<div class="sc-cat"><div><b>' + t('nec') + '</b><p class="sc-p">' + t('necText') + '</p></div><span class="sc-tag">' + t('always') + '</span></div>' +
        '<div class="sc-cat"><div><b id="sc-ext">' + t('ext') + '</b><p class="sc-p">' + t('extText') + '</p></div><button type="button" class="sc-sw" role="switch" aria-labelledby="sc-ext" aria-checked="' + ext + '" data-m="ext"><i></i></button></div>' +
        '<div class="sc-cat"><div><b>' + t('stats') + '</b><p class="sc-p">' + t('statsText') + '</p></div><span class="sc-tag">' + t('none') + '</span></div>' +
      '</div>' +
      '<div class="sc-btns"><button type="button" class="sc-btn" data-m="reject">' + t('reject') + '</button><button type="button" class="sc-btn" data-m="save">' + t('save') + '</button>' +
      '<button type="button" class="sc-btn sc-primary sc-wide" data-m="accept">' + t('accept') + '</button></div>' +
      '<p class="sc-p" style="margin-top:12px"><a class="sc-link" href="' + policyUrl() + '">' + t('policy') + '</a></p></div>';
    lastFocus = document.activeElement;
    document.body.appendChild(ov);
    var close = function () { ov.remove(); document.removeEventListener('keydown', onKey); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (_) {} };
    var onKey = function (ev) {
      if (ev.key === 'Escape') { close(); return; }
      if (ev.key === 'Tab') {
        var f = ov.querySelectorAll('button, a[href]'); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', function (ev) {
      if (ev.target === ov) { close(); return; }
      var b = ev.target.closest('[data-m]'); if (!b) return;
      var a = b.getAttribute('data-m');
      if (a === 'close') close();
      else if (a === 'ext') b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      else if (a === 'reject') { close(); decide(false); }
      else if (a === 'accept') { close(); decide(true); }
      else if (a === 'save') { var on = ov.querySelector('[data-m="ext"]').getAttribute('aria-checked') === 'true'; close(); decide(on); }
    });
    var sw = ov.querySelector('[data-m="ext"]'); if (sw) sw.focus();
  }

  /* „Cookie-Einstellungen“-Links auf den Seiten: <a href="#cookies" data-consent-open> */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-consent-open]');
    if (a) { ev.preventDefault(); openModal(); }
  });

  function start() {
    if (!state) showBanner();
    else if (state.policy !== POLICY) showUpdated();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
