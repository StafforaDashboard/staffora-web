/* Staffora Status-Seite: alles kommt live vom Bot (/api/public/status und /api/public/status/history).
 * Grün = ohne Störung, Gelb = eingeschränkt, Rot = Ausfall, Grau = keine Daten. Es wird nichts erfunden. */
(function () {
  'use strict';
  var api = String(window.STAFFORA_API || '').replace(/\/$/, '');
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NAMES = { up: 'Online', degraded: 'Eingeschränkt', down: 'Offline', maintenance: 'Wartung', unknown: 'Nicht geprüft' };
  var LEVELS = { ok: 'Ohne Störung', partial: 'Eingeschränkt', major: 'Ausfall', none: 'Keine Daten' };
  var EVL = { ok: 'up', warn: 'degraded', down: 'down', maintenance: 'maintenance', info: 'unknown' };
  var pct = function (n) { return n == null ? '–' : String(n).replace('.', ',') + ' %'; };
  var num = function (n) { return Number(n || 0).toLocaleString('de-DE'); };
  var narrow = window.matchMedia('(max-width: 640px)');
  var at = null, timer = null;

  function ago(t) {
    var s = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (s < 60) return 'vor ' + s + ' s';
    if (s < 3600) return 'vor ' + Math.round(s / 60) + ' min';
    if (s < 86400) return 'vor ' + Math.round(s / 3600) + ' Std.';
    return 'vor ' + Math.round(s / 86400) + (Math.round(s / 86400) === 1 ? ' Tag' : ' Tagen');
  }
  function fmtDay(d) { var p = d.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function fmtUp(sec) { sec = Number(sec) || 0; var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60); return d ? d + ' T ' + h + ' Std.' : h ? h + ' Std. ' + m + ' Min.' : m + ' Min.'; }
  function tickAgo() { if (at) $('stAgo').textContent = 'Zuletzt geprüft ' + ago(at) + ' · aktualisiert sich automatisch'; }

  function render(st, hi) {
    if (!st || !st.overall) {
      $('stHero').dataset.o = '';
      $('stDot').dataset.s = '';
      $('stTitle').textContent = 'Status gerade nicht abrufbar';
      $('stAgo').textContent = 'Der Bot antwortet nicht. Das kann ein Ausfall sein – wir versuchen es gleich erneut.';
      at = null;
      return;
    }
    $('stHero').dataset.o = st.overall;
    $('stDot').dataset.s = st.overall;
    $('stTitle').textContent = st.overallText || '';
    at = st.at || Date.now(); tickAgo();

    $('stMsgs').innerHTML = (st.messages || []).map(function (m) {
      return '<article class="st-msg" data-t="' + esc(m.type) + '"><b>' + esc(m.label) + ': ' + esc(m.title) + '</b>' + (m.text ? '<p>' + esc(m.text) + '</p>' : '') + '<small>' + esc(ago(m.at)) + '</small></article>';
    }).join('');

    var days = narrow.matches ? 30 : 90;
    $('stComps').innerHTML = ['bot', 'website', 'database'].map(function (k) {
      var c = (st.components || {})[k] || { name: k, status: 'unknown' };
      var h = hi && hi.components && hi.components[k];
      var list = h ? h.days.slice(-days) : [];
      var extra = [];
      if (c.ms != null) extra.push(c.ms + ' ms');
      return '<div class="st-comp"><div class="st-comp-head"><b><i class="dot" data-s="' + esc(c.status) + '"></i>' + esc(c.name) + '</b><span data-s="' + esc(c.status) + '">' + esc(NAMES[c.status] || c.status) + (extra.length ? ' · ' + esc(extra.join(', ')) : '') + '</span></div>' +
        '<div class="ubars" role="img" aria-label="' + esc(c.name + ': Verfügbarkeit der letzten ' + days + ' Tage, ' + pct(h && h.uptime)) + '">' +
        list.map(function (d) { return '<i data-l="' + esc(d.level) + '" data-tip="' + esc(fmtDay(d.d) + ' – ' + (d.pct != null ? pct(d.pct) + ' verfügbar' : 'keine Daten') + (d.level !== 'none' ? ' – ' + LEVELS[d.level] : '')) + '"></i>'; }).join('') + '</div>' +
        '<div class="st-axis"><span>vor ' + days + ' Tagen</span><b>' + pct(h && h.uptime) + ' verfügbar (90 Tage)</b><span>Heute</span></div></div>';
    }).join('');

    var s = st.stats || {};
    $('stStats').innerHTML = [['Server', num(s.guilds)], ['Nutzer', num(s.users)], ['Ping', s.ping != null ? s.ping + ' ms' : '–'], ['Laufzeit', fmtUp(s.uptimeSec)]]
      .map(function (x) { return '<div><b>' + esc(x[1]) + '</b><small>' + x[0] + '</small></div>'; }).join('');

    var ev = (hi && hi.events) || [];
    $('stEvents').innerHTML = ev.length ? ev.map(function (e) {
      return '<li><i class="dot" data-s="' + esc(EVL[e.level] || 'unknown') + '"></i><div><b>' + esc(e.title) + '</b>' + (e.text ? '<p>' + esc(e.text) + '</p>' : '') + '</div><time datetime="' + new Date(e.at).toISOString() + '" title="' + esc(new Date(e.at).toLocaleString('de-DE')) + '">' + esc(ago(e.at)) + '</time></li>';
    }).join('') : '<li class="st-empty">Keine Ereignisse in letzter Zeit.</li>';
  }

  function get(path) {
    return fetch(api + path, { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  var last = [null, null];
  function load() {
    if (!api) { render(null, null); return; }
    Promise.all([get('/api/public/status'), get('/api/public/status/history')]).then(function (r) { last = r; render(r[0], r[1]); });
  }

  // Tooltip für die Balken
  var tip = $('tip');
  document.addEventListener('pointerover', function (e) {
    var t = e.target.closest && e.target.closest('[data-tip]');
    if (!t) { tip.hidden = true; return; }
    var r = t.getBoundingClientRect();
    tip.textContent = t.getAttribute('data-tip');
    tip.style.left = Math.min(window.innerWidth - 120, Math.max(120, r.left + r.width / 2)) + 'px';
    tip.style.top = r.top - 6 + 'px';
    tip.hidden = false;
  });
  window.addEventListener('scroll', function () { tip.hidden = true; }, { passive: true });
  if (narrow.addEventListener) narrow.addEventListener('change', function () { render(last[0], last[1]); });

  load();
  timer = setInterval(function () { if (!document.hidden) load(); }, 30000);
  setInterval(tickAgo, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
})();
