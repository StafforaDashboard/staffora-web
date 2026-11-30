/* Staffora Team-Dashboard (nach GalaxyBot „Teams“): Start mit Beiträgen, Teamliste, Mein Bereich, Abwesenheiten, Verwarnungen. */
(function () {
  'use strict';
  var API = window.StafforaAPI;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LOC = function () { return document.documentElement.lang === 'en' ? 'en-US' : 'de-DE'; };
  var dateTxt = function (ts) { return ts ? new Date(ts).toLocaleDateString(LOC(), { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; };
  var since = function (ts) {
    if (!ts) return '—';
    var d = Math.floor((Date.now() - ts) / 864e5);
    return d < 1 ? 'heute' : d === 1 ? 'seit 1 Tag' : 'seit ' + d + ' Tagen';
  };
  var av = function (m, cls) { return m && m.avatar ? '<img alt="" loading="lazy" src="' + esc(m.avatar) + '"' + (cls ? ' class="' + cls + '"' : '') + '>' : '<span class="td-av' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + esc(String((m && m.name) || '?').slice(0, 1).toUpperCase()) + '</span>'; };
  var S = { guilds: [], gid: null, data: null, view: 'start', q: '', group: '' };
  try { S.view = sessionStorage.getItem('td_view') || 'start'; } catch (_) {}

  function toast(msg) {
    var t = $('tdToast'); t.textContent = String(msg || '').slice(0, 160); t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function modal(html) {
    $('tdModalBody').innerHTML = html; $('tdModal').hidden = false;
    var f = $('tdModalBody').querySelector('input,textarea,button'); if (f) f.focus();
  }
  function closeModal() { $('tdModal').hidden = true; $('tdModalBody').innerHTML = ''; }
  $('tdModal').addEventListener('click', function (e) { if (e.target === $('tdModal') || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('tdModal').hidden) closeModal(); });
  async function busy(btn, fn) {
    if (btn) btn.classList.add('is-busy');
    try { return await fn(); } catch (e) { toast(e && e.message ? e.message : 'Fehlgeschlagen'); return null; } finally { if (btn) btn.classList.remove('is-busy'); }
  }

  /* ——— Login ——— */
  function loginScreen(msg) {
    document.querySelector('.td-shell').innerHTML = '<div class="td-login"><span class="td-logo">S</span><h1>Staffora Team</h1><p class="td-empty">' + esc(msg || 'Melde dich mit Discord an, um das Team-Dashboard deines Servers zu öffnen.') + '</p><button type="button" class="btn btn-primary" id="tdLogin">Mit Discord anmelden</button></div>';
    $('tdLogin').onclick = function () { API.login(location.origin + '/team/'); };
  }

  /* ——— Laden ——— */
  async function loadGuilds() {
    var r = await API.get('/api/team-dash/guilds');
    S.guilds = (r && r.guilds) || [];
    if (!S.guilds.length) { loginScreen('Du bist auf keinem Server im Team – oder Staffora ist dort nicht. Frag deine Leitung nach einer Team-Rolle.'); return false; }
    var saved = null; try { saved = localStorage.getItem('td_guild'); } catch (_) {}
    S.gid = (S.guilds.find(function (g) { return g.id === saved; }) || S.guilds[0]).id;
    $('tdGuild').innerHTML = S.guilds.map(function (g) { return '<option value="' + esc(g.id) + '"' + (g.id === S.gid ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('');
    return true;
  }
  async function loadData() {
    $('tdView').innerHTML = '<p class="td-empty">Lade …</p>';
    S.data = await API.get('/api/team-dash/' + S.gid);
    render();
  }

  /* ——— Ansichten ——— */
  var TITLES = { start: 'Start', team: 'Teamliste', mine: 'Mein Bereich', absent: 'Abwesenheiten', warns: 'Verwarnungen' };
  function render() {
    var d = S.data; if (!d) return;
    document.querySelectorAll('.td-link').forEach(function (b) {
      b.classList.toggle('active', b.dataset.view === S.view);
      if (b.dataset.view === 'absent') b.innerHTML = 'Abwesenheiten' + (d.stats.absent ? '<span class="td-badge">' + d.stats.absent + '</span>' : '');
      if (b.dataset.view === 'start') { var unread = d.posts.filter(function (p) { return !p.read; }).length; b.innerHTML = 'Start' + (unread ? '<span class="td-badge">' + unread + '</span>' : ''); }
    });
    $('tdTitle').textContent = TITLES[S.view] + ' · ' + d.guild.name;
    var v = $('tdView');
    if (S.view === 'start') v.innerHTML = startView(d);
    else if (S.view === 'team') v.innerHTML = teamView(d, d.team);
    else if (S.view === 'mine') v.innerHTML = mineView(d);
    else if (S.view === 'absent') v.innerHTML = listCard('Gerade abwesend', d.team.filter(function (m) { return m.absent; }), 'Niemand ist abgemeldet.');
    else if (S.view === 'warns') v.innerHTML = listCard('Mitglieder mit Verwarnungen', d.team.filter(function (m) { return m.warns > 0; }), 'Keine aktiven Verwarnungen.');
    bindView();
  }

  function stats(d) {
    var s = d.stats;
    return '<div class="td-stats">' +
      [['Im Team', s.total], ['Im Dienst', s.onDuty], ['Abwesend', s.absent], ['Suspendiert', s.suspended], ['Verwarnungen', s.warns], ['Offene Tickets', s.openTickets]]
        .map(function (x) { return '<div class="td-stat"><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('') + '</div>';
  }
  function postHtml(p, d) {
    var tag = { info: '<span class="td-tag info">Information</span>', warn: '<span class="td-tag warn">Wichtig</span>', other: '<span class="td-tag">Sonstiges</span>' }[p.type] || '';
    var reacts = ['👍', '❤️', '🎉', '👀', '✅'].map(function (e) {
      var list = (p.reactions && p.reactions[e]) || []; var me = d.me && list.indexOf(d.me.id) >= 0;
      return '<button type="button" class="td-react' + (me ? ' on' : '') + '" data-react="' + e + '" data-pid="' + esc(p.id) + '" aria-pressed="' + me + '">' + e + (list.length ? ' ' + list.length : '') + '</button>';
    }).join('');
    var tools = d.access.perms.posts ? ' <button type="button" class="btn btn-ghost btn-sm" data-pin="' + esc(p.id) + '">' + (p.pinned ? 'Lösen' : 'Anheften') + '</button><button type="button" class="btn btn-ghost btn-sm" data-delpost="' + esc(p.id) + '">Löschen</button>' : '';
    return '<article class="td-post" data-pid="' + esc(p.id) + '"><h3>' + (p.pinned ? '<span class="td-tag pin">Angeheftet</span>' : '') + tag + esc(p.title) + (p.read ? '' : ' <span class="td-pill warn">neu</span>') + '</h3>' +
      '<div class="td-meta">' + esc(p.byName || 'Leitung') + ' · ' + dateTxt(p.at) + ' · ' + p.readCount + ' von ' + d.stats.total + ' gelesen' + tools + '</div>' +
      (p.text ? '<p>' + esc(p.text) + '</p>' : '') + '<div class="td-reacts">' + reacts + '</div></article>';
  }
  function startView(d) {
    var open = [];
    if (d.access.perms.uprank || d.access.admin) {
      var abs = d.team.filter(function (m) { return m.absent; }).length; if (abs) open.push(abs + ' Abwesenheit' + (abs === 1 ? '' : 'en') + ' aktiv');
      var sus = d.stats.suspended; if (sus) open.push(sus + ' suspendiert');
    }
    return stats(d) + '<div class="td-two"><section class="td-card"><h2>Beiträge' + (d.access.perms.posts ? '<button type="button" class="btn btn-primary btn-sm" id="tdNewPost">Beitrag schreiben</button>' : '') + '</h2>' +
      (d.posts.length ? d.posts.map(function (p) { return postHtml(p, d); }).join('') : '<p class="td-empty">Noch keine Beiträge. Die Leitung kann hier Ankündigungen für das Team schreiben.</p>') + '</section>' +
      '<section class="td-card"><h2>Im Dienst</h2>' + (d.team.filter(function (m) { return m.onDuty; }).map(rowHtml).join('') || '<p class="td-empty">Gerade ist niemand im Dienst.</p>') +
      (open.length ? '<h2 style="margin-top:16px">Offen für die Leitung</h2><ul>' + open.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' : '') + '</section></div>';
  }
  function pills(m) {
    var out = [];
    if (m.onDuty) out.push('<span class="td-pill ok">Im Dienst</span>');
    if (m.absent) out.push('<span class="td-pill warn">Abwesend</span>');
    if (m.suspended) out.push('<span class="td-pill bad">Suspendiert</span>');
    if (m.warns) out.push('<span class="td-pill bad">' + m.warns + ' Verw.</span>');
    return out.join('');
  }
  function rowHtml(m) {
    return '<button type="button" class="td-row" data-member="' + esc(m.id) + '">' + av(m) +
      '<span style="min-width:0"><span class="td-name">' + esc(m.name) + '</span><span class="td-sub">@' + esc(m.username) + '</span></span>' +
      '<span class="td-sub td-rankcol">' + esc(m.rank ? m.rank.label : '—') + ' · ' + (m.xp || 0) + ' XP' + (m.feedback ? ' · ★ ' + m.feedback.avg : '') + '</span>' +
      '<span class="td-pills">' + pills(m) + '</span></button>';
  }
  function teamView(d, list) {
    var q = S.q.toLowerCase();
    var f = list.filter(function (m) { return (!q || (m.name + ' ' + m.username).toLowerCase().indexOf(q) >= 0) && (!S.group || (m.rank && m.rank.groupId === S.group)); });
    var groups = d.groups.map(function (g) { return '<option value="' + esc(g.id) + '"' + (S.group === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('');
    var body = '';
    d.groups.forEach(function (g) {
      var inG = f.filter(function (m) { return m.rank && m.rank.groupId === g.id; });
      if (inG.length) body += '<div class="td-group-title">' + esc(g.name) + ' · ' + inG.length + '</div><div class="td-list">' + inG.map(rowHtml).join('') + '</div>';
    });
    var none = f.filter(function (m) { return !m.rank; });
    if (none.length) body += '<div class="td-group-title">Ohne Rang (suspendiert)</div><div class="td-list">' + none.map(rowHtml).join('') + '</div>';
    return stats(d) + '<section class="td-card"><div class="td-filter"><input id="tdQ" placeholder="Name suchen" value="' + esc(S.q) + '" aria-label="Name suchen"><select id="tdGroup" aria-label="Gruppe"><option value="">Alle Gruppen</option>' + groups + '</select></div>' +
      (body || '<p class="td-empty">Niemand gefunden.</p>') + '</section>';
  }
  function listCard(title, list, emptyTxt) {
    return '<section class="td-card"><h2>' + esc(title) + '</h2><div class="td-list">' + (list.map(rowHtml).join('') || '<p class="td-empty">' + esc(emptyTxt) + '</p>') + '</div></section>';
  }
  function mineView(d) {
    var m = d.me;
    var nx = m.next;
    var req = nx ? '<div class="td-req">' + (nx.items || []).map(function (i) {
      var pct = i.need ? Math.min(100, Math.round(((Number(i.have) || 0) / i.need) * 100)) : 100;
      return '<div><span>' + esc(i.label || i.key) + '</span><b>' + esc(i.have) + ' / ' + esc(i.need) + '</b></div><div class="td-bar"><i style="width:' + pct + '%"></i></div>';
    }).join('') + '</div>' : '<p class="td-empty">Du hast den höchsten Rang – oder es ist keine Laufbahn eingerichtet.</p>';
    return '<div class="td-two"><section class="td-card"><div class="td-profile">' + av(m, 'td-av-lg') + '<div><b>' + esc(m.name) + '</b><span class="td-sub">' + esc(m.rank ? m.rank.label : 'Ohne Rang') + ' · im Team ' + since(m.since) + '</span></div></div>' +
      '<div class="td-kv"><div><span>XP (' + m.windowDays + ' Tage)</span><b>' + (m.xp || 0) + '</b></div><div><span>Feedback</span><b>' + (m.feedback ? '★ ' + m.feedback.avg + ' (' + m.feedback.count + ')' : '—') + '</b></div>' +
      '<div><span>Dienst</span><b>' + (m.onDuty ? 'im Dienst' : 'außer Dienst') + '</b></div><div><span>Verwarnungen</span><b>' + (m.warns || 0) + '</b></div></div></section>' +
      '<section class="td-card"><h2>Nächster Rang' + (nx ? ': ' + esc(nx.to) : '') + '</h2>' + req + '</section></div>';
  }

  /* ——— Mitglied ——— */
  async function openMember(uid) {
    modal('<p class="td-empty">Lade …</p>');
    var r = await busy(null, function () { return API.get('/api/team-dash/' + S.gid + '/members/' + uid); });
    if (!r) { closeModal(); return; }
    var m = r.member, p = S.data.access.perms, self = uid === S.data.me.id;
    var A = [];
    if (!self) {
      if (p.uprank) A.push(['uprank', 'Befördern', 'btn-primary']);
      if (p.downrank) A.push(['downrank', 'Degradieren', '']);
      if (p.warn) A.push(['warn', 'Verwarnen', '']);
      if (p.suspend && !m.suspended) A.push(['suspend', 'Suspendieren', '']);
      if (p.unsuspend && m.suspended) A.push(['unsuspend', 'Entsuspendieren', '']);
      if (p.removeStaff) A.push(['remove', 'Aus dem Team entfernen', 'btn-danger']);
    }
    var hist = (r.history || []).map(function (h) { return '<div><b>' + esc({ promote: 'Befördert', demote: 'Degradiert', invite: 'Aufgenommen', kick: 'Entfernt', suspend: 'Suspendiert', unsuspend: 'Entsuspendiert', warn: 'Verwarnt' }[h.action] || h.action) + '</b> · ' + esc(h.reason || '—') + '<br><small>' + dateTxt(h.at) + (h.byName ? ' · von ' + esc(h.byName) : '') + '</small></div>'; }).join('');
    var notes = r.notes ? '<h2 style="margin-top:14px">Notizen der Leitung</h2><div class="td-form"><textarea id="tdNote" maxlength="1000" placeholder="Notiz für die Leitung (sieht das Mitglied nicht)"></textarea><button type="button" class="btn btn-sm" id="tdNoteSave">Notiz speichern</button></div><div class="td-hist" style="margin-top:8px">' +
      (r.notes.map(function (n) { return '<div>' + esc(n.text) + '<br><small>' + dateTxt(n.at) + (n.byName ? ' · ' + esc(n.byName) : '') + '</small></div>'; }).join('') || '<small>Keine Notizen.</small>') + '</div>' : '';
    modal('<div class="td-profile">' + av(m, 'td-av-lg') + '<div><b>' + esc(m.name) + '</b><span class="td-sub">' + esc(m.rank ? m.rank.label : 'Ohne Rang') + ' · ' + (m.xp || 0) + ' XP</span><div class="td-pills" style="justify-content:flex-start;margin-top:6px">' + pills(m) + '</div></div></div>' +
      (A.length ? '<div class="td-form"><input id="tdReason" maxlength="400" placeholder="Grund (bei Verwarnungen Pflicht)"></div><div class="td-actions">' + A.map(function (a) { return '<button type="button" class="btn btn-sm ' + a[2] + '" data-act="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' : '') +
      '<h2>Verlauf</h2><div class="td-hist">' + (hist || '<small>Noch keine Einträge.</small>') + '</div>' + notes +
      '<div class="td-actions" style="justify-content:flex-end"><button type="button" class="btn btn-ghost" data-close>Schließen</button></div>');
    $('tdModalBody').querySelectorAll('[data-act]').forEach(function (b) {
      b.onclick = function () {
        var act = b.dataset.act;
        if ((act === 'remove' || act === 'suspend') && !window.confirm(b.textContent + ': ' + m.name + '?')) return;
        busy(b, async function () {
          var res = await API.post('/api/team-dash/' + S.gid + '/members/' + uid + '/' + act, { reason: ($('tdReason') || {}).value || '' });
          toast(res && res.result && res.result.to ? 'Neuer Rang: ' + res.result.to : 'Erledigt');
          closeModal(); await loadData();
        });
      };
    });
    var ns = $('tdNoteSave');
    if (ns) ns.onclick = function () { busy(ns, async function () { await API.post('/api/team-dash/' + S.gid + '/members/' + uid + '/note', { text: $('tdNote').value }); toast('Notiz gespeichert'); openMember(uid); }); };
  }

  function newPost() {
    modal('<h2 id="tdModalTitle">Beitrag schreiben</h2><div class="td-form"><input id="tdPT" maxlength="255" placeholder="Titel"><select id="tdPType"><option value="info">Information</option><option value="warn">Wichtig</option><option value="other">Sonstiges</option></select>' +
      '<textarea id="tdPX" maxlength="4000" placeholder="Text"></textarea><label><input type="checkbox" id="tdPPin"> Oben anheften</label></div>' +
      '<div class="td-actions" style="justify-content:flex-end"><button type="button" class="btn btn-ghost" data-close>Abbrechen</button><button type="button" class="btn btn-primary" id="tdPSave">Veröffentlichen</button></div>');
    $('tdPSave').onclick = function () {
      busy($('tdPSave'), async function () {
        await API.post('/api/team-dash/' + S.gid + '/posts', { title: $('tdPT').value, type: $('tdPType').value, text: $('tdPX').value, pinned: $('tdPPin').checked });
        toast('Veröffentlicht'); closeModal(); await loadData();
      });
    };
  }

  function bindView() {
    var v = $('tdView');
    v.querySelectorAll('[data-member]').forEach(function (b) { b.onclick = function () { openMember(b.dataset.member); }; });
    var np = $('tdNewPost'); if (np) np.onclick = newPost;
    var q = $('tdQ'); if (q) q.oninput = function () { S.q = q.value; var pos = q.selectionStart; render(); var q2 = $('tdQ'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (_) {} };
    var g = $('tdGroup'); if (g) g.onchange = function () { S.group = g.value; render(); };
    v.querySelectorAll('[data-react]').forEach(function (b) { b.onclick = function () { busy(b, async function () { await API.patch('/api/team-dash/' + S.gid + '/posts/' + b.dataset.pid, { react: b.dataset.react }); await loadData(); }); }; });
    v.querySelectorAll('[data-pin]').forEach(function (b) { b.onclick = function () { var p = S.data.posts.find(function (x) { return x.id === b.dataset.pin; }); busy(b, async function () { await API.patch('/api/team-dash/' + S.gid + '/posts/' + b.dataset.pin, { pinned: !(p && p.pinned) }); await loadData(); }); }; });
    v.querySelectorAll('[data-delpost]').forEach(function (b) { b.onclick = function () { if (!window.confirm('Beitrag löschen?')) return; busy(b, async function () { await API.patch('/api/team-dash/' + S.gid + '/posts/' + b.dataset.delpost, { delete: true }); await loadData(); }); }; });
    // ungelesene Beiträge beim Ansehen als gelesen markieren
    if (S.view === 'start') S.data.posts.filter(function (p) { return !p.read; }).forEach(function (p) { API.patch('/api/team-dash/' + S.gid + '/posts/' + p.id, { read: true }).catch(function () {}); p.read = true; });
  }

  document.querySelectorAll('.td-link').forEach(function (b) {
    b.onclick = function () { S.view = b.dataset.view; try { sessionStorage.setItem('td_view', S.view); } catch (_) {} document.body.classList.remove('td-nav-open'); render(); };
  });
  $('tdGuild').onchange = function () { S.gid = $('tdGuild').value; try { localStorage.setItem('td_guild', S.gid); } catch (_) {} loadData().catch(function (e) { toast(e.message); }); };
  $('tdRefresh').onclick = function () { busy($('tdRefresh'), loadData); };
  $('tdMenu').onclick = function () { document.body.classList.toggle('td-nav-open'); };
  $('tdLogout').onclick = function () { API.logout(); loginScreen(); };

  (async function init() {
    try { API.readToken(); } catch (_) {}
    if (!API.getToken()) { loginScreen(); return; }
    try {
      if (await loadGuilds()) await loadData();
    } catch (e) {
      if (e && e.status === 401) { API.logout(); loginScreen(); return; }
      $('tdView').innerHTML = '<p class="td-empty">' + esc(e && e.message ? e.message : 'Laden fehlgeschlagen') + '</p>';
    }
  })();
})();
