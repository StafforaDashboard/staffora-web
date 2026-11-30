/* Changelog: kommt vom Bot (/api/public/changelog, Quelle NEUES.md). Ohne Verbindung: klarer Hinweis, nichts erfunden. */
(function () {
  var api = String(window.STAFFORA_API || '').replace(/\/$/, '');
  var list = document.getElementById('clList'), jump = document.getElementById('clJump'), more = document.getElementById('clMore');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  // Nur **fett** und `code` – alles andere bleibt Text
  var md = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>'); };
  var STEP = 8, shown = STEP, data = null;
  function render() {
    var vs = data.versions || [];
    if (!vs.length) { list.innerHTML = '<p class="cl-empty">Noch keine Einträge.</p>'; return; }
    jump.innerHTML = vs.slice(0, 14).map(function (v, i) { return '<a href="#v' + esc(v.version) + '"' + (i === 0 ? ' class="now"' : '') + '>' + esc(v.version) + '</a>'; }).join('');
    list.innerHTML = vs.slice(0, shown).map(function (v, i) {
      return '<article class="cl-v" id="v' + esc(v.version) + '"><div><h2>' + esc(v.version) + '</h2>' + (i === 0 && v.version === data.current ? '<span class="tag">Aktuell</span>' : '') + '</div><div>' +
        (v.title ? '<p class="cl-title">' + md(v.title) + '</p>' : '') +
        (v.sections || []).map(function (s) { return '<section class="cl-sec">' + (s.heading ? '<h3>' + md(s.heading) + '</h3>' : '') + '<ul>' + s.items.map(function (it) { return '<li>' + md(it) + '</li>'; }).join('') + '</ul></section>'; }).join('') +
        '</div></article>';
    }).join('');
    more.hidden = vs.length <= shown;
    if (location.hash && shown === STEP) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
  more.onclick = function () { shown += STEP; render(); };
  if (!api) { list.innerHTML = '<p class="cl-empty">Der Changelog ist gerade nicht erreichbar.</p>'; return; }
  fetch(api + '/api/public/changelog', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d) throw new Error();
    data = d;
    // Einträge, die nur per Hash verlinkt sind, sollen auch weiter unten sichtbar sein
    var h = (location.hash || '').replace('#v', '');
    var idx = (d.versions || []).findIndex(function (v) { return v.version === h; });
    if (idx >= STEP) shown = idx + 1;
    render();
  }).catch(function () { list.innerHTML = '<p class="cl-empty">Der Changelog ist gerade nicht erreichbar. Versuch es gleich noch einmal.</p>'; });
})();
