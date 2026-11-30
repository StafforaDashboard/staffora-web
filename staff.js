/* Staffora Staff-Bereich – Oberfläche. Nutzt ausschließlich die vorhandenen Staff-Portal-Routen (window.StafforaAPI). */
(function () {
  'use strict';
  var S = window.StafforaAPI;
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TABS = { overview: 'Übersicht', requests: 'Zugriffsanfragen', servers: 'Server', blacklist: 'Blacklist', premium: 'Premium', pay: 'Zahlungen', system: 'Status & Verkauf', errors: 'Fehlerprotokoll' };
  var state = { me: null, tab: 'overview', locked: {}, overview: null, guilds: null, blacklist: null, requests: null, errors: null };

  function $(id) { return document.getElementById(id); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function num(n) { return (Number(n) || 0).toLocaleString('de-DE'); }
  function fmtDate(ts) {
    if (!ts) return '–';
    try { return new Date(ts).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return '–'; }
  }
  function timeAgo(ts) {
    if (!ts) return '';
    var s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'gerade eben';
    var m = Math.round(s / 60); if (m < 60) return 'vor ' + m + ' Min.';
    var h = Math.round(m / 60); if (h < 24) return 'vor ' + h + ' Std.';
    var d = Math.round(h / 24); return d === 1 ? 'gestern' : 'vor ' + d + ' Tagen';
  }
  var COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';

  /* ——— kleine Helfer: Hinweis, Dialog, Kopieren ——— */
  var toastTimer = 0;
  function toast(msg, bad) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg || '';
    t.classList.toggle('bad', !!bad);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, bad ? 4200 : 2400);
  }
  function copyText(text) {
    var done = function () { toast('Kopiert'); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(String(text)).then(done, function () { toast('Kopieren nicht möglich', true); }); return; }
    try { var ta = document.createElement('textarea'); ta.value = String(text); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); } catch (e) { toast('Kopieren nicht möglich', true); }
  }
  /** Bestätigungs- oder Infodialog. Gibt true zurück, wenn bestätigt wurde. */
  function ask(o) {
    return new Promise(function (resolve) {
      var d = $('dlg');
      if (!d || typeof d.showModal !== 'function') { resolve(o.body ? true : window.confirm((o.title || '') + '\n' + (o.text || ''))); return; }
      $('dlgTitle').textContent = o.title || '';
      $('dlgText').textContent = o.text || '';
      $('dlgBody').innerHTML = o.body || '';
      var ok = $('dlgOk');
      ok.textContent = o.ok || 'Bestätigen';
      ok.className = 'btn ' + (o.danger ? 'btn-danger' : 'btn-primary');
      $('dlgCancel').hidden = !!o.hideCancel;
      qa('[data-copy]', d).forEach(function (b) { b.onclick = function (e) { e.preventDefault(); copyText(b.getAttribute('data-copy')); }; });
      d.returnValue = '';
      d.onclose = function () { resolve(d.returnValue === 'ok'); };
      d.showModal();
      ok.focus();
    });
  }
  function busy(btn, on) { if (!btn) return; btn.classList.toggle('is-busy', !!on); btn.disabled = !!on; }

  /* ——— Avatar ——— */
  function avatarUrl(uid, hash, size) {
    var u = avatarUrlRaw(uid, hash, size);
    return window.StafforaConsent ? window.StafforaConsent.img(u) : u; // Discord-Bilder nur mit Einwilligung
  }
  function avatarUrlRaw(uid, hash, size) {
    if (!hash) return '';
    var h = String(hash);
    if (h.indexOf('http') === 0) return /^https:\/\/cdn\.discordapp\.com\//.test(h) ? h : '';
    if (!uid) return '';
    return 'https://cdn.discordapp.com/avatars/' + encodeURIComponent(uid) + '/' + encodeURIComponent(h) + '.png?size=' + (size || 64);
  }
  function avatarHtml(name, uid, hash, cls) {
    var url = avatarUrl(uid, hash, 128);
    var letter = esc(String(name || '?').replace(/^@/, '').charAt(0).toUpperCase() || '?');
    return url
      ? '<span class="avatar ' + (cls || '') + '" style="background-image:url(\'' + esc(url) + '\')" role="img" aria-label="' + esc(name || '') + '"></span>'
      : '<span class="avatar ' + (cls || '') + '" aria-hidden="true">' + letter + '</span>';
  }
  function idLine(id) {
    return id ? '<span class="mono">' + esc(id) + '</span><button type="button" class="copy" data-copy="' + esc(id) + '" aria-label="ID kopieren">' + COPY_ICON + '</button>' : '<span>–</span>';
  }
  function wireCopy(root) { qa('[data-copy]', root).forEach(function (b) { b.onclick = function () { copyText(b.getAttribute('data-copy')); }; }); }

  /* ——— Gate und Sitzung ——— */
  function showGate(msg, opts) {
    opts = opts || {};
    $('staffApp').hidden = true; $('staffGate').hidden = false;
    var e = $('staffErr'); e.textContent = msg || ''; e.classList.toggle('bad', !!opts.bad);
    $('gateDash').hidden = !opts.dashboard;
    $('staffDiscordLogin').textContent = opts.switchAccount ? 'Mit anderem Konto anmelden' : 'Mit Discord anmelden';
    $('staffDiscordLogin').dataset.switch = opts.switchAccount ? '1' : '';
  }
  function expire() { try { S.logout(); } catch (e) {} showGate('Die Sitzung ist abgelaufen. Bitte melde dich neu an.', { bad: true }); }

  /* ——— Navigation ——— */
  function closeDrawer() { document.body.classList.remove('nav-open'); $('scrim').hidden = true; var b = $('menuBtn'); if (b) b.setAttribute('aria-expanded', 'false'); }
  function openDrawer() { document.body.classList.add('nav-open'); $('scrim').hidden = false; var b = $('menuBtn'); if (b) b.setAttribute('aria-expanded', 'true'); }
  function show(tab) {
    if (!TABS[tab]) tab = 'overview';
    state.tab = tab;
    qa('[data-pane]').forEach(function (p) {
      var on = p.getAttribute('data-pane') === tab;
      p.hidden = !on;
      if (on) { p.classList.remove('pane-in'); void p.offsetWidth; p.classList.add('pane-in'); }
    });
    qa('.nav-link').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    $('crumbPage').textContent = TABS[tab];
    document.title = 'Staffora – ' + TABS[tab];
    closeDrawer();
    try { history.replaceState(null, '', '#' + tab); } catch (e) {}
    window.scrollTo(0, 0);
  }
  /** Nur wenn die API für einen Bereich „keine Berechtigung“ meldet, wird er gesperrt – es gibt keine eigene Rechte-Logik im Browser. */
  function lock(tab) {
    state.locked[tab] = true;
    var nav = document.querySelector('.nav-link[data-tab="' + tab + '"]');
    if (nav) { nav.classList.add('is-locked'); nav.setAttribute('aria-disabled', 'true'); nav.title = 'Kein Zugriff'; }
    var pane = document.querySelector('[data-pane="' + tab + '"]');
    if (pane) {
      var head = pane.querySelector('.page-head');
      pane.innerHTML = (head ? head.outerHTML : '') + '<div class="empty"><b>Kein Zugriff</b><span>Für diesen Bereich fehlt dir die Berechtigung.</span></div>';
      var act = pane.querySelector('.page-actions'); if (act) act.remove();
    }
  }
  function failBox(box, tab, e, retry) {
    if (e && e.status === 401) { expire(); return; }
    if (e && e.status === 403) { lock(tab); return; }
    box.innerHTML = '<div class="note-err"><span>' + esc((e && e.message) || 'Das hat nicht geklappt.') + '</span><button type="button" class="btn btn-sm" data-retry>Erneut versuchen</button></div>';
    var b = box.querySelector('[data-retry]'); if (b) b.onclick = retry;
  }
  function skeleton(box, rows) {
    var h = ''; for (var i = 0; i < (rows || 3); i++) h += '<div class="card" style="margin-bottom:8px"><span class="sk" style="width:' + (40 + (i * 17) % 40) + '%"></span><span class="sk" style="width:' + (65 - (i * 11) % 30) + '%;margin-top:10px"></span></div>';
    box.innerHTML = h;
  }
  function empty(title, text) { return '<div class="empty"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></div>'; }

  /* ——— Übersicht ——— */
  function paintUser() {
    var me = state.me || {};
    var name = me.username || me.id || 'Staff';
    $('staffUser').innerHTML = avatarHtml(name, me.id, me.avatar, 'avatar-sm') + '<div style="min-width:0"><b>' + esc(name) + '</b><small>' + esc(me.role || 'Staff') + '</small></div>';
    $('profile').innerHTML =
      avatarHtml(name, me.id, me.avatar, 'avatar-lg') +
      '<div class="profile-main"><h2>' + esc(name) + '</h2>' +
      '<div class="profile-id"><span>Discord-ID</span> ' + idLine(me.id) + '</div>' +
      '<div class="profile-chips"><span class="chip accent">Rang: ' + esc(me.role || 'Administrator') + '</span><span class="chip ok">Zugang freigegeben</span></div></div>';
    wireCopy($('profile'));
  }
  function countTo(el, to) {
    if (REDUCED || !el) { if (el) el.textContent = num(to); return; }
    var t0 = performance.now(), dur = 650;
    (function step(now) { var p = Math.min(1, (now - t0) / dur); el.textContent = num(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  function paintOverview() {
    var o = state.overview || {};
    var tiles = [['Server', o.servers], ['Mitglieder gesamt', o.members], ['Premium-Nutzer', o.premiumUsers], ['Gesperrte Server', o.blacklisted], ['Offene Anfragen', o.pendingAccess], ['Fehler im Protokoll', o.errorCount]];
    $('stats').innerHTML = tiles.map(function (t) { return '<div class="card stat"><small>' + esc(t[0]) + '</small><b data-n="' + (Number(t[1]) || 0) + '">0</b></div>'; }).join('');
    qa('#stats [data-n]').forEach(function (el) { countTo(el, +el.getAttribute('data-n')); });
    var top = (o.topServers || []).slice(0, 5);
    $('ovTop').innerHTML = top.length ? '<div class="list">' + top.map(function (g) {
      return '<div class="list-row">' + avatarHtml(g.name, null, null, 'avatar-sm') + '<div class="grow"><b>' + esc(g.name || g.id) + '</b><small>' + num(g.members) + ' Mitglieder</small></div></div>';
    }).join('') + '</div>' : empty('Noch keine Server', 'Sobald der Bot auf einem Server ist, erscheint er hier.');
    paintPendingPreview();
  }
  function pendingList() { return ((state.requests || []).filter(function (r) { return r.status === 'pending'; })); }
  function paintPendingPreview() {
    var box = $('ovPending'); if (!box) return;
    if (state.requestsFailed) { box.innerHTML = empty('Nicht geladen', 'Die Anfragen konnten nicht geladen werden.'); return; }
    if (state.requests == null) { skeleton(box, 2); return; }
    var p = pendingList().slice(0, 3);
    box.innerHTML = p.length ? '<div class="list">' + p.map(function (r) {
      return '<div class="list-row">' + avatarHtml(r.requesterTag || r.requesterId, r.requesterId, null, 'avatar-sm') + '<div class="grow"><b>' + esc(r.requesterTag || 'Unbekannt') + '</b><small>' + esc(r.guildName || r.guildId) + ' · ' + esc(timeAgo(r.at)) + '</small></div></div>';
    }).join('') + '</div><p style="margin:12px 0 0"><button type="button" class="link-btn" data-go="requests">Alle Anfragen ansehen</button></p>' : empty('Alles erledigt', 'Es warten keine Anfragen auf eine Entscheidung.');
    var g = box.querySelector('[data-go]'); if (g) g.onclick = function () { show('requests'); };
  }
  function loadOverview() {
    return S.staffOverview().then(function (o) { state.overview = o || {}; paintOverview(); }).catch(function (e) {
      if (e && e.status === 401) { expire(); return; }
      $('stats').innerHTML = '<div class="note-err" style="grid-column:1/-1"><span>' + esc((e && e.message) || 'Die Zahlen konnten nicht geladen werden.') + '</span><button type="button" class="btn btn-sm" id="ovRetry">Erneut versuchen</button></div>';
      $('ovTop').innerHTML = empty('Keine Daten', 'Die Serverliste konnte nicht geladen werden.');
      var r = $('ovRetry'); if (r) r.onclick = loadOverview;
    });
  }

  /* ——— Zugriffsanfragen ——— */
  function statusChip(s) {
    return s === 'pending' ? '<span class="chip warn">Offen</span>' : s === 'approved' ? '<span class="chip ok">Freigegeben</span>' : '<span class="chip bad">Abgelehnt</span>';
  }
  function reqCard(r) {
    var name = r.requesterTag || 'Unbekannt';
    var done = r.status !== 'pending';
    var rows = '<dt>Server</dt><dd>' + esc(r.guildName || 'Unbekannter Server') + '<br><span class="mono" style="color:var(--faint)">' + esc(r.guildId) + '</span></dd>' +
      '<dt>Angefragt</dt><dd>' + esc(fmtDate(r.at)) + ' <span style="color:var(--faint)">(' + esc(timeAgo(r.at)) + ')</span></dd>' +
      (r.reason ? '<dt>Grund</dt><dd>' + esc(r.reason) + '</dd>' : '') +
      (done && r.resolvedAt ? '<dt>Entschieden</dt><dd>' + esc(fmtDate(r.resolvedAt)) + (r.resolvedBy ? ' <span style="color:var(--faint)">von <span class="mono">' + esc(r.resolvedBy) + '</span></span>' : '') + '</dd>' : '');
    return '<article class="card req' + (r.status === 'approved' ? ' is-done' : r.status === 'denied' ? ' is-denied' : '') + '" data-req="' + esc(r.id) + '">' +
      '<div class="req-head">' + avatarHtml(name, r.requesterId, null) + '<div class="grow"><b>' + esc(name) + '</b><small>' + idLine(r.requesterId) + '</small></div>' + statusChip(r.status) + '</div>' +
      '<dl class="kv">' + rows + '</dl>' +
      (done ? '' : '<div class="req-actions"><button type="button" class="btn btn-primary btn-sm" data-act="approved">Freigeben</button><button type="button" class="btn btn-danger btn-sm" data-act="denied">Ablehnen</button></div>') +
      '</article>';
  }
  function paintRequests() {
    var box = $('reqBox'), list = (state.requests || []).slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    var open = list.filter(function (r) { return r.status === 'pending'; }), done = list.filter(function (r) { return r.status !== 'pending'; });
    var np = $('navPending'); if (np) { np.hidden = !open.length; np.textContent = String(open.length); }
    if (!list.length) { box.innerHTML = empty('Keine Anfragen', 'Sobald jemand Zugriff auf einen Server anfragt, erscheint die Anfrage hier.'); return; }
    box.innerHTML =
      '<h2 class="sec-title" style="margin-top:0">Offen <span class="chip">' + open.length + '</span></h2>' +
      (open.length ? '<div class="req-grid">' + open.map(reqCard).join('') + '</div>' : empty('Alles erledigt', 'Es warten keine Anfragen auf eine Entscheidung.')) +
      (done.length ? '<h2 class="sec-title">Verlauf <span class="chip">' + done.length + '</span></h2><div class="req-grid">' + done.map(reqCard).join('') + '</div>' : '');
    wireCopy(box);
    qa('[data-act]', box).forEach(function (b) {
      b.onclick = function () {
        var card = b.closest('[data-req]'), id = card.getAttribute('data-req'), status = b.getAttribute('data-act');
        var r = (state.requests || []).filter(function (x) { return String(x.id) === String(id); })[0] || {};
        var who = r.requesterTag || r.requesterId || 'diese Anfrage';
        ask(status === 'approved'
          ? { title: 'Anfrage freigeben?', text: 'Die Anfrage von ' + who + ' für ' + (r.guildName || r.guildId) + ' wird als freigegeben markiert.', ok: 'Freigeben' }
          : { title: 'Anfrage ablehnen?', text: 'Die Anfrage von ' + who + ' für ' + (r.guildName || r.guildId) + ' wird als abgelehnt markiert.', ok: 'Ablehnen', danger: true }
        ).then(function (yes) {
          if (!yes) return;
          busy(b, true);
          S.staffAccessResolve(id, status).then(function () {
            toast(status === 'approved' ? 'Anfrage freigegeben' : 'Anfrage abgelehnt');
            return loadRequests().then(loadOverview);
          }).catch(function (e) {
            busy(b, false);
            if (e && e.status === 401) { expire(); return; }
            toast((e && e.message) || 'Das hat nicht geklappt.', true);
          });
        });
      };
    });
  }
  function loadRequests() {
    var box = $('reqBox'); if (state.requests == null) skeleton(box, 3);
    return S.staffAccessRequests().then(function (j) {
      state.requestsFailed = false;
      state.requests = (j && Array.isArray(j.requests)) ? j.requests : [];
      paintRequests(); paintPendingPreview();
    }).catch(function (e) { if (state.requests == null) state.requestsFailed = true; failBox(box, 'requests', e, loadRequests); paintPendingPreview(); });
  }

  /* ——— Server ——— */
  function paintGuilds() {
    var box = $('guildBox'), q = ($('guildSearch').value || '').trim().toLowerCase();
    var list = (state.guilds || []).filter(function (g) { return !q || String(g.name || '').toLowerCase().indexOf(q) >= 0 || String(g.id).indexOf(q) >= 0; });
    if (!state.guilds || !state.guilds.length) { box.innerHTML = empty('Keine Server', 'Der Bot ist auf keinem Server.'); return; }
    if (!list.length) { box.innerHTML = empty('Nichts gefunden', 'Zu „' + $('guildSearch').value.trim() + '“ gibt es keinen Server.'); return; }
    box.innerHTML = '<div class="rows">' + list.map(function (g) {
      return '<div class="card row-card">' + avatarHtml(g.name, null, null) +
        '<div class="grow"><b>' + esc(g.name || g.id) + '</b><small><span>' + idLine(g.id) + '</span><span>' + num(g.members) + ' Mitglieder</span>' + (g.blacklisted ? '<span class="chip bad">Gesperrt</span>' : '') + '</small></div>' +
        '<div class="row-actions"><button type="button" class="btn btn-sm" data-inv="' + esc(g.id) + '">Einladungslink</button></div></div>';
    }).join('') + '</div>';
    wireCopy(box);
    qa('[data-inv]', box).forEach(function (b) {
      b.onclick = function () {
        busy(b, true);
        S.staffInvite(b.getAttribute('data-inv')).then(function (r) {
          busy(b, false);
          var url = r && (r.url || r.invite);
          if (!url) { toast('Es wurde kein Link erstellt.', true); return; }
          ask({ title: 'Einladungslink', text: 'Der Link gilt 1 Stunde und nur für eine Person.', body: '<div class="searchbar" style="margin:0"><input class="input mono" readonly value="' + esc(url) + '" aria-label="Einladungslink" onfocus="this.select()"><button type="button" class="btn" data-copy="' + esc(url) + '">Kopieren</button></div>', ok: 'Schließen', hideCancel: true });
        }).catch(function (e) { busy(b, false); if (e && e.status === 401) { expire(); return; } toast((e && e.message) || 'Das hat nicht geklappt.', true); });
      };
    });
  }
  function loadGuilds() {
    var box = $('guildBox'); if (state.guilds == null) skeleton(box, 3);
    return S.staffGuilds().then(function (j) {
      var list = (j && (j.guilds || j)) || [];
      state.guilds = Array.isArray(list) ? list.map(function (g) { return { id: g.id || g.guildId, name: g.name, members: g.members, blacklisted: !!g.blacklisted }; }) : [];
      paintGuilds();
    }).catch(function (e) { failBox(box, 'servers', e, loadGuilds); });
  }

  /* ——— Blacklist ——— */
  function paintBlacklist() {
    var list = state.blacklist || [], box = $('blList');
    $('blCount').textContent = String(list.length);
    if (!list.length) { box.innerHTML = empty('Keine gesperrten Server', 'Die Blacklist ist leer.'); return; }
    box.innerHTML = '<div class="rows">' + list.map(function (e) {
      var id = (e && (e.guildId || e.id)) || e;
      var reason = (e && e.reason) || '';
      var at = e && (e.at || e.addedAt);
      return '<div class="card row-card"><div class="grow"><b class="mono">' + esc(id) + '</b><small>' + (reason ? '<span>' + esc(reason) + '</span>' : '<span>Kein Grund angegeben</span>') + (at ? '<span>' + esc(fmtDate(at)) + '</span>' : '') + '</small></div>' +
        '<div class="row-actions"><button type="button" class="btn btn-sm" data-rm="' + esc(id) + '">Entsperren</button></div></div>';
    }).join('') + '</div>';
    qa('[data-rm]', box).forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-rm');
        ask({ title: 'Server entsperren?', text: 'Der Server ' + id + ' wird von der Blacklist genommen. Der Bot kann danach wieder eingeladen werden.', ok: 'Entsperren' }).then(function (yes) {
          if (!yes) return;
          busy(b, true);
          S.staffBlacklistRemove(id).then(function () { toast('Server entsperrt'); return Promise.all([loadBlacklist(), loadGuilds(), loadOverview()]); })
            .catch(function (e) { busy(b, false); if (e && e.status === 401) { expire(); return; } toast((e && e.message) || 'Das hat nicht geklappt.', true); });
        });
      };
    });
  }
  function loadBlacklist() {
    var box = $('blList'); if (state.blacklist == null) skeleton(box, 2);
    return S.staffBlacklist().then(function (j) {
      var list = (j && (j.entries || j.blacklist || j)) || [];
      state.blacklist = Array.isArray(list) ? list : [];
      paintBlacklist();
    }).catch(function (e) { failBox(box, 'blacklist', e, loadBlacklist); });
  }
  function validId(v) { return /^\d{5,20}$/.test(String(v || '').trim()); }
  function fieldErr(inputId, errId, msg) {
    var i = $(inputId), e = $(errId);
    if (e) e.textContent = msg || '';
    if (i) { if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }
  }

  /* ——— Premium ——— */
  /** Zeigt genau das, was der Server zurückgibt (Status, Ablauf, Vergabe) – ohne eigene Annahmen. */
  function paintPremResult(r) {
    var out = $('premOut');
    if (r == null || typeof r !== 'object') { out.innerHTML = ''; return; }
    var u = (r.premium && typeof r.premium === 'object') ? r.premium : (r.premium === true ? r : null);
    if (!u) { out.innerHTML = '<div class="result-head"><span class="chip">Kein Premium</span><span>Für diesen Nutzer ist kein Premium aktiv.</span></div>'; return; }
    var active = !!u.active;
    var chip = active ? '<span class="chip ok">Premium aktiv</span>' : (u.status === 'revoked' ? '<span class="chip bad">Entzogen</span>' : '<span class="chip">Nicht aktiv</span>');
    var rows = [];
    if (u.discordUserId) rows.push(['Nutzer-ID', '<span class="mono">' + esc(u.discordUserId) + '</span>']);
    rows.push(['Laufzeit', u.permanent || !u.expiresAt ? 'Dauerhaft' : (active ? 'Bis ' + esc(fmtDate(u.expiresAt)) + (u.remaining && u.remaining !== 'none' ? ' <span style="color:var(--faint)">(noch ' + esc(u.remaining) + ')</span>' : '') : 'Abgelaufen am ' + esc(fmtDate(u.expiresAt)))]);
    if (u.grantedAt) rows.push(['Vergeben am', esc(fmtDate(u.grantedAt))]);
    if (u.grantedBy) rows.push(['Vergeben von', '<span class="mono">' + esc(u.grantedBy) + '</span>']);
    if (u.revokedAt) rows.push(['Entzogen am', esc(fmtDate(u.revokedAt))]);
    if (u.reason) rows.push(['Grund', esc(u.reason)]);
    out.innerHTML = '<div class="result-head">' + chip + '</div><dl class="kv" style="grid-template-columns:130px minmax(0,1fr)">' + rows.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>';
  }
  function premUser() {
    var v = ($('premUser').value || '').trim();
    if (!validId(v)) { fieldErr('premUser', 'premUserErr', 'Bitte eine gültige Discord-ID eingeben (nur Ziffern).'); $('premUser').focus(); return null; }
    fieldErr('premUser', 'premUserErr', ''); return v;
  }
  function premFail(e) { if (e && e.status === 401) { expire(); return; } toast((e && e.message) || 'Das hat nicht geklappt.', true); }

  /* ——— Fehlerprotokoll ——— */
  function paintErrors() {
    var box = $('errList'), list = state.errors || [];
    if (!list.length) { box.innerHTML = empty('Keine Fehler', 'Im Protokoll steht gerade nichts.'); return; }
    box.innerHTML = '<div class="rows">' + list.slice(0, 60).map(function (e) {
      var lvl = String(e.level || 'error').toLowerCase();
      return '<article class="card err-item"><div class="meta"><span class="chip ' + (lvl === 'warn' || lvl === 'warning' ? 'warn' : 'bad') + '">' + (lvl === 'warn' || lvl === 'warning' ? 'Warnung' : 'Fehler') + '</span><span>' + esc(fmtDate(e.at)) + '</span>' + (e.source ? '<span>' + esc(e.source) + '</span>' : '') + (e.guildId ? '<span class="mono">' + esc(e.guildId) + '</span>' : '') + '</div>' +
        '<p>' + esc(e.message || '') + '</p>' + (e.stack ? '<details><summary>Technische Details</summary><pre>' + esc(e.stack) + '</pre></details>' : '') + '</article>';
    }).join('') + '</div>';
  }
  /* ——— Zahlungen (Staffora Pay) ——— */
  var PAYST = { paid: ['ok', 'Bezahlt'], pending: ['warn', 'Offen'], refunded: ['bad', 'Erstattet'], failed: ['bad', 'Fehlgeschlagen'], expired: ['', 'Verfallen'] };
  var PAYPV = { stripe: 'Stripe', paypal: 'PayPal', bank: 'Überweisung' };
  function loadPay() {
    if (!S.staffPayOverview) return Promise.resolve();
    return S.staffPayOverview().then(function (d) {
      var l = d.ledger || {};
      $('payLedger').innerHTML = '<h3>Zahlungsbuch</h3><p class="sub">' + (l.ok ? '<span class="chip ok">Unverändert</span> ' + (l.entries || 0) + ' Einträge, Hash-Kette geprüft' : '<span class="chip bad">Manipulation erkannt</span> ab Eintrag ' + esc(l.brokenAt)) +
        ' · ' + (d.totals ? d.totals.paidCount + ' bezahlt, ' + (d.totals.paidCents / 100).toFixed(2).replace('.', ',') + ' € gesamt' : '') + '</p>';
      var pend = (d.orders || []).filter(function (o) { return o.status === 'pending' && o.provider === 'bank'; }).length;
      var nb = $('navPay'); if (nb) { nb.hidden = !pend; nb.textContent = pend; }
      var list = d.orders || [];
      $('payList').innerHTML = list.length ? '<div class="rows">' + list.map(function (o) {
        var st = PAYST[o.status] || ['', o.status];
        return '<article class="card"><div class="meta"><span class="chip ' + st[0] + '">' + st[1] + '</span><span>' + esc(fmtDate(o.createdAt)) + '</span><span>' + esc(PAYPV[o.provider] || o.provider) + '</span>' + (o.invoice ? '<span class="mono">' + esc(o.invoice) + '</span>' : '') + '</div>' +
          '<p><b>' + esc(o.productName) + '</b> · ' + esc(o.amount) + ' · Server <span class="mono">' + esc(o.guildId) + '</span> · von <span class="mono">' + esc(o.userId) + '</span>' + (o.reference ? ' · Zweck <span class="mono">' + esc(o.reference) + '</span>' : '') + '</p>' +
          (o.status === 'paid' ? '<div class="form-actions"><button type="button" class="btn btn-danger btn-sm" data-refund="' + esc(o.id) + '">Als erstattet markieren</button></div>' : '') + '</article>';
      }).join('') + '</div>' : empty('Keine Bestellungen', 'Sobald jemand kauft, steht es hier.');
      qa('[data-refund]').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-refund');
          ask({ title: 'Als erstattet markieren?', text: 'Der Plan des Servers wird entzogen. Das Geld zahlst du beim Anbieter zurück.', ok: 'Erstattet', danger: true }).then(function (yes) {
            if (!yes) return; busy(b, true);
            S.staffPayRefund(id, 'Staff').then(function () { toast('Als erstattet markiert'); return loadPay(); }).catch(function (e) { busy(b, false); premFail(e); });
          });
        };
      });
    }).catch(function (e) { if (e && e.status === 401) { lock('pay'); return; } $('payList').innerHTML = empty('Nicht verfügbar', (e && e.message) || 'Das Bezahlsystem ist nicht eingerichtet.'); });
  }

  /* ——— Status & Verkauf (nur Owner und Devs – entscheidet der Server) ——— */
  var SYS_LABEL = { up: ['ok', 'Online'], degraded: ['warn', 'Eingeschränkt'], down: ['bad', 'Offline'], maintenance: ['accent', 'Wartung'], unknown: ['', 'Nicht geprüft'] };
  var SYS_OVERALL = { ok: ['ok', 'Alle Systeme laufen'], partial: ['warn', 'Teilweise eingeschränkt'], major: ['bad', 'Störung'], maintenance: ['accent', 'Wartungsarbeiten'] };
  var SYS_TYPES = { info: ['', 'Info'], maintenance: ['accent', 'Wartung'], incident: ['bad', 'Störung'], resolved: ['ok', 'Behoben'] };
  var SYS_COMP = { bot: 'Bot', website: 'Website', database: 'Datenbank' };
  var sysBound = false;
  function fmtUp(sec) { sec = Number(sec) || 0; var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60); return d ? d + ' T ' + h + ' Std.' : h ? h + ' Std. ' + m + ' Min.' : m + ' Min.'; }
  function paintSystem(v) {
    state.system = v;
    var st = v.status || {};
    var o = SYS_OVERALL[st.overall] || ['', 'Noch nicht geprüft'];
    $('sysOverall').innerHTML = '<span class="chip ' + o[0] + '">' + esc(o[1]) + '</span>' + (st.at ? ' geprüft ' + esc(fmtDate(st.at)) : '');
    var comps = st.components || {};
    $('sysComps').innerHTML = Object.keys(SYS_COMP).map(function (k) {
      var c = comps[k] || { status: 'unknown' }; var l = SYS_LABEL[c.status] || ['', c.status];
      var bits = [];
      if (c.ms != null) bits.push(c.ms + ' ms');
      if (c.uptime24 != null) bits.push(String(c.uptime24).replace('.', ',') + ' % in 24 h');
      if (c.note) bits.push(c.note);
      return '<div class="sys-comp"><b>' + SYS_COMP[k] + '<span class="chip ' + l[0] + '">' + esc(l[1]) + '</span></b><small>' + esc(bits.join(', ') || '–') + '</small></div>';
    }).join('');
    var s = st.stats || {};
    $('sysStats').innerHTML = [['Server', num(s.guilds)], ['Nutzer', num(s.users)], ['Ping', s.ping != null ? s.ping + ' ms' : '–'], ['Laufzeit', fmtUp(s.uptimeSec)], ['Version', s.version || '–'], ['Arbeitsspeicher', s.memoryMb ? s.memoryMb + ' MB' : '–']]
      .map(function (x) { return '<div class="card stat"><small>' + x[0] + '</small><b>' + esc(x[1]) + '</b></div>'; }).join('');
    var set = v.settings || {};
    $('sysSales').checked = !!set.salesOpen;
    $('sysBar').checked = set.statusBar !== false;
    var w = v.webhook || {}, p = v.panel || {};
    $('sysHookInfo').innerHTML = w.set
      ? '<span class="chip ok">Eingetragen</span> ' + esc(w.name || 'Webhook') + (w.channelId ? ' in Kanal <span class="mono">' + esc(w.channelId) + '</span>' : '') + (p.lastSentAt ? ', zuletzt gesendet ' + esc(fmtDate(p.lastSentAt)) : '') + (p.lastError ? ' <span class="chip bad">' + esc(p.lastError) + '</span>' : '')
      : '<span class="chip warn">Kein Webhook</span> In Discord: Kanal-Einstellungen → Integrationen → Webhooks → Neuer Webhook → Adresse kopieren.';
    $('sysPanelOn').checked = !!p.enabled;
    var hk = v.hooks || {};
    $('sysHooks').innerHTML = '<span class="chip ' + (hk.changelog ? 'ok">Changelog-Webhook eingetragen' : 'warn">Kein Changelog-Webhook') + '</span> <span class="chip ' + (hk.copyright ? 'ok">Copyright-Webhook eingetragen' : 'warn">Kein Copyright-Webhook') + '</span>';
    var iv = v.invite || {}, iw = iv.webhook || {};
    $('sysInvInfo').innerHTML = iw.set
      ? '<span class="chip ok">Eingetragen</span> ' + esc(iw.name || 'Webhook') + (iw.channelId ? ' in Kanal <span class="mono">' + esc(iw.channelId) + '</span>' : '') + (iv.lastSentAt ? ', zuletzt gesendet ' + esc(fmtDate(iv.lastSentAt)) : '') + (iv.lastError ? ' <span class="chip bad">' + esc(iv.lastError) + '</span>' : '') + (iv.ready ? '' : ' <span class="chip warn">Bot-ID fehlt (DISCORD_CLIENT_ID)</span>')
      : '<span class="chip warn">Kein Webhook</span> In Discord: Kanal-Einstellungen → Integrationen → Webhooks → Neuer Webhook → Adresse kopieren.';
    $('sysInterval').value = String(p.intervalMin || 5);
    $('sysSite').value = v.siteUrlCustom || '';
    $('sysSite').placeholder = v.siteUrl || 'https://staffora.info';
    var msgs = v.messages || [];
    var active = msgs.filter(function (m) { return !m.resolvedAt; }).length;
    var nb = $('navSystem'); if (nb) { nb.hidden = !active; nb.textContent = active; }
    $('sysMsgs').innerHTML = msgs.length ? '<div class="rows">' + msgs.map(function (m) {
      var t = SYS_TYPES[m.resolvedAt ? 'resolved' : m.type] || ['', m.type];
      return '<article class="card"><div class="meta"><span class="chip ' + t[0] + '">' + t[1] + '</span><span>' + esc(fmtDate(m.createdAt)) + '</span>' +
        (m.components && m.components.length ? '<span>' + esc(m.components.map(function (c) { return SYS_COMP[c] || c; }).join(', ')) + '</span>' : '') + (m.by ? '<span>von ' + esc(m.by) + '</span>' : '') + '</div>' +
        '<p><b>' + esc(m.title) + '</b>' + (m.text ? '<br>' + esc(m.text) : '') + '</p><div class="form-actions">' +
        (m.resolvedAt ? '<button type="button" class="btn btn-sm" data-msg-open="' + esc(m.id) + '">Wieder öffnen</button>' : '<button type="button" class="btn btn-sm btn-primary" data-msg-resolve="' + esc(m.id) + '">Als behoben markieren</button>') +
        '<button type="button" class="btn btn-sm btn-danger" data-msg-del="' + esc(m.id) + '">Löschen</button></div></article>';
    }).join('') + '</div>' : empty('Keine Meldungen', 'Alles ruhig. Bei Wartung oder Störung hier eine Meldung veröffentlichen.');
    qa('[data-msg-resolve]').forEach(function (b) { b.onclick = function () { busy(b, true); S.staffSystemMessageUpdate(b.getAttribute('data-msg-resolve'), { resolved: true }).then(function () { toast('Als behoben markiert'); return loadSystem(); }).catch(sysFail(b)); }; });
    qa('[data-msg-open]').forEach(function (b) { b.onclick = function () { busy(b, true); S.staffSystemMessageUpdate(b.getAttribute('data-msg-open'), { resolved: false }).then(function () { toast('Wieder geöffnet'); return loadSystem(); }).catch(sysFail(b)); }; });
    qa('[data-msg-del]').forEach(function (b) {
      b.onclick = function () {
        ask({ title: 'Meldung löschen?', text: 'Sie verschwindet aus dem Panel und von der Homepage.', ok: 'Löschen', danger: true }).then(function (yes) {
          if (!yes) return; busy(b, true);
          S.staffSystemMessageDelete(b.getAttribute('data-msg-del')).then(function () { toast('Gelöscht'); return loadSystem(); }).catch(sysFail(b));
        });
      };
    });
  }
  function sysFail(btn) { return function (e) { busy(btn, false); toast((e && e.message) || 'Fehlgeschlagen', true); }; }
  function sysSettings(body, okMsg, input) {
    return S.staffSystemSettings(body).then(function (r) { toast(okMsg); paintSystem(r.view); }).catch(function (e) { toast((e && e.message) || 'Fehlgeschlagen', true); if (input) loadSystem(); });
  }
  function bindSystem() {
    if (sysBound) return; sysBound = true;
    $('sysCheck').onclick = function () { var b = this; busy(b, true); S.staffSystemCheck().then(function (v) { busy(b, false); paintSystem(v); toast('Geprüft'); }).catch(sysFail(b)); };
    $('sysSales').onchange = function () {
      var on = this.checked, el = this;
      if (!on) return sysSettings({ salesOpen: false }, 'Käufe deaktiviert – überall „Bald verfügbar“', el);
      ask({ title: 'Käufe freischalten?', text: 'Ab sofort kann auf Website und Dashboard gekauft werden. Prüfe vorher, dass Preise und Zahlungswege eingerichtet sind.', ok: 'Freischalten' }).then(function (yes) {
        if (!yes) { el.checked = false; return; }
        sysSettings({ salesOpen: true }, 'Käufe sind jetzt aktiv', el);
      });
    };
    $('sysBar').onchange = function () { sysSettings({ statusBar: this.checked }, this.checked ? 'Statusleiste an' : 'Statusleiste aus', this); };
    $('sysPanelOn').onchange = function () { sysSettings({ panelEnabled: this.checked }, this.checked ? 'Automatisches Panel an' : 'Automatisches Panel aus', this); };
    $('sysInterval').onchange = function () { sysSettings({ intervalMin: Number(this.value) }, 'Intervall gespeichert', this); };
    $('sysSiteSave').onclick = function () { sysSettings({ siteUrl: $('sysSite').value.trim() }, 'Website-Adresse gespeichert', $('sysSite')); };
    $('sysHookSave').onclick = function () {
      var b = this, url = $('sysHook').value.trim();
      if (!url) { toast('Webhook-Adresse eintragen', true); return; }
      busy(b, true);
      S.staffSystemWebhook(url).then(function (r) { busy(b, false); $('sysHook').value = ''; toast('Webhook gespeichert'); paintSystem(r.view); }).catch(sysFail(b));
    };
    $('sysHookDel').onclick = function () {
      var b = this;
      ask({ title: 'Webhook entfernen?', text: 'Das Panel in Discord wird nicht mehr aktualisiert. Die Nachricht bleibt stehen.', ok: 'Entfernen', danger: true }).then(function (yes) {
        if (!yes) return; busy(b, true);
        S.staffSystemWebhook('').then(function (r) { busy(b, false); toast('Webhook entfernt'); paintSystem(r.view); }).catch(sysFail(b));
      });
    };
    $('sysPanelSend').onclick = function () {
      var b = this; busy(b, true); $('sysPanelOut').textContent = '';
      S.staffSystemPanelSend().then(function (r) { busy(b, false); toast(r.mode === 'embed' ? 'Panel gesendet (einfache Darstellung)' : 'Panel gesendet'); paintSystem(r.view); })
        .catch(function (e) { busy(b, false); $('sysPanelOut').textContent = (e && e.message) || 'Fehlgeschlagen'; toast((e && e.message) || 'Fehlgeschlagen', true); });
    };
    $('sysInvSave').onclick = function () {
      var b = this, url = $('sysInvHook').value.trim();
      if (!url) { toast('Webhook-Adresse eintragen', true); return; }
      busy(b, true);
      S.staffSystemInviteWebhook(url).then(function (r) { busy(b, false); $('sysInvHook').value = ''; toast('Webhook gespeichert'); paintSystem(r.view); }).catch(sysFail(b));
    };
    $('sysInvDel').onclick = function () {
      var b = this;
      ask({ title: 'Einlade-Webhook entfernen?', text: 'Das Panel kann nicht mehr gesendet werden. Die Nachricht in Discord bleibt stehen.', ok: 'Entfernen', danger: true }).then(function (yes) {
        if (!yes) return; busy(b, true);
        S.staffSystemInviteWebhook('').then(function (r) { busy(b, false); toast('Webhook entfernt'); paintSystem(r.view); }).catch(sysFail(b));
      });
    };
    $('sysInvSend').onclick = function () {
      var b = this; busy(b, true); $('sysInvOut').textContent = '';
      S.staffSystemInviteSend().then(function (r) { busy(b, false); toast(r.mode === 'embed' ? 'Panel gesendet (einfache Darstellung)' : 'Panel gesendet'); paintSystem(r.view); })
        .catch(function (e) { busy(b, false); $('sysInvOut').textContent = (e && e.message) || 'Fehlgeschlagen'; toast((e && e.message) || 'Fehlgeschlagen', true); });
    };
    $('sysLogSend').onclick = function () {
      var b = this; busy(b, true);
      S.staffSystemChangelog($('sysLogVer').value.trim()).then(function (r) { busy(b, false); toast('Changelog ' + r.version + ' gesendet'); }).catch(sysFail(b));
    };
    $('sysCopySend').onclick = function () {
      var b = this;
      ask({ title: 'Copyright senden?', text: 'Der Copyright-Hinweis wird in den Copyright-Kanal gesendet.', ok: 'Senden' }).then(function (yes) {
        if (!yes) return; busy(b, true);
        S.staffSystemCopyright().then(function () { busy(b, false); toast('Copyright gesendet'); }).catch(sysFail(b));
      });
    };
    $('sysMsgAdd').onclick = function () {
      var b = this, title = $('sysMsgTitle').value.trim();
      if (!title) { toast('Titel fehlt', true); $('sysMsgTitle').focus(); return; }
      var comps = qa('.sys-checks input:checked').map(function (x) { return x.value; });
      busy(b, true);
      S.staffSystemMessageAdd({ type: $('sysMsgType').value, title: title, text: $('sysMsgText').value.trim(), components: comps }).then(function () {
        busy(b, false); $('sysMsgTitle').value = ''; $('sysMsgText').value = ''; qa('.sys-checks input').forEach(function (x) { x.checked = false; });
        toast('Meldung veröffentlicht'); return loadSystem();
      }).catch(sysFail(b));
    };
  }
  function loadSystem() {
    if (!S.staffSystem) return Promise.resolve();
    return S.staffSystem().then(function (v) {
      var nav = $('navSystemBtn'); if (nav) nav.hidden = false;
      bindSystem(); paintSystem(v);
      if (state.tab !== 'system' && (location.hash || '') === '#system') show('system');
    }).catch(function () {
      var nav = $('navSystemBtn'); if (nav) nav.hidden = true;
      if (state.tab === 'system') show('overview');
    });
  }

  function loadErrors() {
    var box = $('errList'); if (state.errors == null) skeleton(box, 3);
    return S.staffErrors().then(function (j) {
      var list = (j && (j.errors || j)) || [];
      state.errors = Array.isArray(list) ? list : [];
      paintErrors();
    }).catch(function (e) { failBox(box, 'errors', e, loadErrors); });
  }

  /* ——— Start ——— */
  function enter(me) {
    state.me = me || {};
    $('staffGate').hidden = true; $('staffApp').hidden = false;
    paintUser();
    skeleton($('stats'), 1); $('stats').innerHTML = '';
    var tab = (location.hash || '').replace('#', '');
    show(TABS[tab] ? tab : 'overview');
    loadOverview(); loadRequests(); loadGuilds(); loadBlacklist(); loadErrors(); loadPay(); loadSystem();
  }

  function bind() {
    qa('.nav-link').forEach(function (b) { b.onclick = function () { if (b.classList.contains('is-locked')) { toast('Für diesen Bereich fehlt dir die Berechtigung.', true); return; } show(b.getAttribute('data-tab')); }; });
    $('menuBtn').onclick = function () { document.body.classList.contains('nav-open') ? closeDrawer() : openDrawer(); };
    $('scrim').onclick = closeDrawer;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
    $('staffDiscordLogin').onclick = function () {
      if (this.dataset.switch) { try { S.logout(); } catch (e) {} }
      S.login(location.origin + '/staff/');
    };
    $('staffLogout').onclick = function () { S.logout(); location.href = '/staff/'; };
    $('reqReload').onclick = function () { var b = this; busy(b, true); loadRequests().then(function () { busy(b, false); }); };
    $('errReload').onclick = function () { var b = this; busy(b, true); loadErrors().then(function () { busy(b, false); }); };
    $('btnSyncGuilds').onclick = function () { var b = this; busy(b, true); loadGuilds().then(function () { busy(b, false); toast('Serverliste aktualisiert'); }); };
    $('guildSearch').oninput = paintGuilds;
    $('blGuild').oninput = function () { fieldErr('blGuild', 'blGuildErr', ''); };
    $('premUser').oninput = function () { fieldErr('premUser', 'premUserErr', ''); };
    $('blAdd').onclick = function () {
      var b = this, id = ($('blGuild').value || '').trim(), reason = ($('blReason').value || '').trim();
      if (!validId(id)) { fieldErr('blGuild', 'blGuildErr', 'Bitte eine gültige Server-ID eingeben (nur Ziffern).'); $('blGuild').focus(); return; }
      ask({ title: 'Server sperren?', text: 'Der Server ' + id + ' kommt auf die Blacklist. Ist der Bot dort, verlässt er den Server sofort.', ok: 'Sperren', danger: true }).then(function (yes) {
        if (!yes) return;
        busy(b, true);
        S.staffBlacklistAdd(id, reason).then(function () {
          busy(b, false); $('blGuild').value = ''; $('blReason').value = ''; toast('Server gesperrt');
          return Promise.all([loadBlacklist(), loadGuilds(), loadOverview()]);
        }).catch(function (e) { busy(b, false); premFail(e); });
      });
    };
    $('payReload').onclick = function () { var b = this; busy(b, true); loadPay().then(function () { busy(b, false); }); };
    $('payConfirm').onclick = function () {
      var ref = ($('payRef').value || '').trim().toUpperCase();
      var eur = Number(String($('payAmount').value || '').replace(',', '.'));
      if (!/^STF-[0-9A-F]{4}-[0-9A-F]{4}$/.test(ref)) { toast('Verwendungszweck wie STF-1A2B-3C4D eingeben.', true); $('payRef').focus(); return; }
      if (!(eur > 0)) { toast('Betrag in Euro eingeben.', true); $('payAmount').focus(); return; }
      var b = this; busy(b, true);
      S.staffPayBankConfirm(ref, Math.round(eur * 100)).then(function (r) {
        busy(b, false);
        $('payOut').innerHTML = r && r.ok ? '<div class="result-head"><span class="chip ok">' + (r.already ? 'Schon bestätigt' : 'Freigeschaltet') + '</span><span>' + esc(r.order && r.order.invoice || '') + '</span></div>' : '<div class="result-head"><span class="chip bad">Nicht freigeschaltet</span><span>' + esc((r && r.error) || '') + '</span></div>';
        if (r && r.ok) { $('payRef').value = ''; $('payAmount').value = ''; }
        loadPay();
      }).catch(function (e) { busy(b, false); premFail(e); });
    };
    $('premCheck').onclick = function () {
      var u = premUser(); if (!u) return; var b = this; busy(b, true);
      S.staffPremiumCheck(u).then(function (r) { busy(b, false); paintPremResult(r); }).catch(function (e) { busy(b, false); premFail(e); });
    };
    $('premGrant').onclick = function () {
      var u = premUser(); if (!u) return;
      var days = parseInt($('premDays').value, 10);
      if (!(days >= 1)) { toast('Bitte eine Dauer von mindestens 1 Tag eingeben.', true); $('premDays').focus(); return; }
      var b = this; busy(b, true);
      S.staffPremiumGrant(u, days).then(function (r) { busy(b, false); toast('Premium vergeben'); paintPremResult(r); loadOverview(); }).catch(function (e) { busy(b, false); premFail(e); });
    };
    $('premRevoke').onclick = function () {
      var u = premUser(); if (!u) return; var b = this;
      ask({ title: 'Premium entziehen?', text: 'Dem Nutzer ' + u + ' wird Premium entzogen.', ok: 'Entziehen', danger: true }).then(function (yes) {
        if (!yes) return; busy(b, true);
        S.staffPremiumRevoke(u).then(function (r) { busy(b, false); toast('Premium entzogen'); paintPremResult(r); loadOverview(); }).catch(function (e) { busy(b, false); premFail(e); });
      });
    };
    window.addEventListener('hashchange', function () { var t = (location.hash || '').replace('#', ''); if (!$('staffApp').hidden && TABS[t] && t !== state.tab && !state.locked[t]) show(t); });
  }

  async function boot() {
    bind();
    if (!S) { showGate('Die Seite konnte nicht geladen werden. Bitte lade sie neu.', { bad: true }); return; }
    S.readToken();
    var tok = S.getToken();
    if (!tok) { showGate(''); return; }
    showGate('Zugang wird geprüft …');
    try { await S.me(); } catch (e) {
      if (e && e.network) { showGate(e.message, { bad: true }); return; }
      S.logout(); showGate('Die Sitzung ist abgelaufen. Bitte melde dich neu an.', { bad: true }); return;
    }
    try {
      var me = await S.staffMe();
      if (!me || me.ok === false) { showGate('Für dieses Konto gibt es keinen Staff-Zugang.', { bad: true, dashboard: true, switchAccount: true }); return; }
      enter(me);
    } catch (e) {
      // Ein Konto ohne Staff-Zugang soll im Dashboard angemeldet bleiben: Anmeldung wiederherstellen
      if (e && (e.status === 401 || e.status === 403)) {
        try { if (S.setToken && !S.getToken()) S.setToken(tok); } catch (_) {}
        showGate('Für dieses Konto gibt es keinen Staff-Zugang.', { bad: true, dashboard: true, switchAccount: true });
      } else showGate((e && e.message) || 'Der Staff-Zugang konnte nicht geprüft werden.', { bad: true });
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
