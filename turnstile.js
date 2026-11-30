/* Cloudflare Turnstile: unsichtbare Mensch-Prüfung vor Bestellungen und Logins.
 * StafforaHuman.token(siteKey, action) → Promise<string>. Ohne Schlüssel: '' (Server prüft dann nicht).
 * Das Widget erscheint nur, wenn Cloudflare eine Bestätigung braucht (appearance: interaction-only). */
(function () {
  var loading = null;
  function load() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = function () { window.turnstile ? resolve(window.turnstile) : reject(new Error('Sicherheitsprüfung nicht geladen')); };
      s.onerror = function () { loading = null; reject(new Error('Sicherheitsprüfung konnte nicht geladen werden. Prüfe Werbeblocker oder Verbindung.')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function host() {
    var h = document.getElementById('stfHuman');
    if (!h) {
      h = document.createElement('div');
      h.id = 'stfHuman';
      h.setAttribute('role', 'dialog');
      h.setAttribute('aria-label', 'Sicherheitsprüfung');
      h.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 32px)';
      document.body.appendChild(h);
    }
    h.innerHTML = '';
    return h;
  }
  function token(siteKey, action) {
    if (!siteKey) return Promise.resolve('');
    return load().then(function (ts) {
      return new Promise(function (resolve, reject) {
        var el = host(), id = null, done = false;
        var finish = function (fn, v) { if (done) return; done = true; try { if (id != null) ts.remove(id); } catch (_) {} el.innerHTML = ''; fn(v); };
        var timer = setTimeout(function () { finish(reject, new Error('Sicherheitsprüfung abgelaufen. Bitte erneut versuchen.')); }, 120000);
        id = ts.render(el, {
          sitekey: siteKey,
          action: action || undefined,
          execution: 'execute',
          appearance: 'interaction-only',
          callback: function (t) { clearTimeout(timer); finish(resolve, t); },
          'error-callback': function () { clearTimeout(timer); finish(reject, new Error('Sicherheitsprüfung fehlgeschlagen. Bitte lade die Seite neu.')); return true; },
          'expired-callback': function () { clearTimeout(timer); finish(reject, new Error('Sicherheitsprüfung abgelaufen. Bitte erneut versuchen.')); }
        });
        ts.execute(el);
      });
    });
  }
  var cfg = null;
  /** Öffentlichen Schlüssel von der API holen (einmal pro Seite) */
  function siteKey(apiBase) {
    if (cfg) return cfg;
    cfg = fetch((apiBase || window.STAFFORA_API || '') + '/api/public/security', { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { return (d && d.turnstileSiteKey) || ''; })
      .catch(function () { return ''; });
    return cfg;
  }
  window.StafforaHuman = { token: token, siteKey: siteKey };
})();
