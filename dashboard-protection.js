/* Staffora Dashboard – Schutzregeln (Seiten „Security“ und „AutoMod“), Aufbau nach dem Leveo-Vorbild.
 * Security: Reiter Allgemein · Anti-Nuke · Anti-Raid · Anti-Spam · Ghost-Ping. Schutzstufe (Locker/Ausgewogen/Streng/Individuell),
 * Bereiche mit eigenem Schalter, Regeln als Satz „Ab [3]× innerhalb von [15] [Sek.] → [Strafe] [Dauer]“, „+ Neue Regel“ für weitere
 * Stufen, vertrauenswürdige Mitglieder und Bots. Gespeichert wird über die normale Speicherleiste (state.extraSavers).
 * Eingehängt von dashboard.js (wireLive):
 *   StafforaProtection.mount({ scope:'security'|'automod', gridHost, mk, say, API, base, esc, state, setExtraDirty, LOC })
 */
(function () {
  'use strict';

  var UNITS_SEC = [[1, 's'], [60, 'min'], [3600, 'h']];
  var UNITS_MIN = [[1, 'min'], [60, 'h'], [1440, 'd']];
  var UNIT_TXT = {
    de: { s: 'Sekunden', min: 'Minuten', h: 'Stunden', d: 'Tage' },
    en: { s: 'seconds', min: 'minutes', h: 'hours', d: 'days' }
  };
  var TIMED = ['timeout', 'tempban', 'quarantine'];
  var MAX_TIERS = 4;
  var SEC_ICON = {
    'Kanäle': '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    'Rollen': '<path d="M12 3 5 6v6c0 4.4 3 7.7 7 9 4-1.3 7-4.6 7-9V6l-7-3z"/><path d="m9 12 2 2 4-4"/>',
    'Mitglieder': '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3 2.8 3 6"/>',
    'Bots & Integrationen': '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M2 13h3M19 13h3"/>',
    'Server & Sonstiges': '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    join: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    spam: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    automod: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m9 9 6 6M15 9l-6 6"/>',
    level: '<path d="M12 14l4-4"/><path d="M3.3 17a9 9 0 1 1 17.4 0"/>',
    trusted: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6 1.3 0 2.5.4 3.5 1.1M16 19l2 2 4-4"/>',
    escalate: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
  };
  var icon = function (k) { return '<svg class="pr-ico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SEC_ICON[k] || SEC_ICON.automod) + '</svg>'; };
  var NUKE_SECTION_TITLE = { 'Kanäle': 'Kanalschutz', 'Rollen': 'Rollenschutz', 'Mitglieder': 'Mitgliederschutz', 'Bots & Integrationen': 'Bot- und Webhook-Schutz', 'Server & Sonstiges': 'Server und Sonstiges' };
  var TABS = [['general', 'Allgemein'], ['nuke', 'Anti-Nuke'], ['raid', 'Anti-Raid'], ['spam', 'Anti-Spam'], ['ghost', 'Ghost-Ping']];
  var LEVELS = [['locker', 'Locker'], ['normal', 'Ausgewogen'], ['streng', 'Streng'], ['individuell', 'Individuell']];

  function lang() { return window.StafforaI18n && window.StafforaI18n.lang === 'en' ? 'en' : 'de'; }
  function L(de, en) { return lang() === 'en' ? en : de; }
  function split(v, units) {
    var n = Number(v) || 0;
    for (var i = units.length - 1; i >= 0; i--) if (n >= units[i][0] && n % units[i][0] === 0) return [n / units[i][0], units[i]];
    return [n, units[0]];
  }
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} }
  };

  function mount(c) {
    var API = c.API, esc = c.esc, say = c.say;
    var URL = c.base + '/protection';
    var scope = c.scope === 'automod' ? 'automod' : 'security';
    var D = null, rules = null, general = null, escalation = null, dirty = false, saving = false;
    var openSec = {}, moreOpen = {}, query = '';
    var tab = scope === 'security' ? (store.get('staffora_sec_tab') || 'nuke') : 'automod';
    if (scope === 'security' && !TABS.some(function (t) { return t[0] === tab; })) tab = 'nuke';

    var actLabel = function (a) { var t = (D && D.actions && D.actions[a]) || a; return lang() === 'en' && window.StafforaI18n ? window.StafforaI18n.tr(t) : t; };
    var catOf = function (id) { return D.catalog.filter(function (x) { return x.id === id; })[0]; };
    var roleName = function (id) { var r = (c.state.roles || []).filter(function (x) { return String(x.id) === String(id); })[0]; return r ? '@' + r.name : id; };
    var chanName = function (id) { var r = (c.state.channels || []).filter(function (x) { return String(x.id) === String(id); })[0]; return r ? '#' + r.name : id; };
    var userName = function (id) { return (D && D.names && D.names[id]) || id; };
    var botName = function (id) { var b = ((D && D.bots) || []).filter(function (x) { return x.id === id; })[0]; return b ? b.name : userName(id); };

    function setDirty(on) {
      dirty = !!on;
      if (c.setExtraDirty) c.setExtraDirty('protection', dirty);
    }
    if (c.state && c.state.extraSavers) c.state.extraSavers.protection = async function () { if (!dirty) return true; return save(); };
    function touched(levelToo) { if (levelToo !== false && general.level !== 'individuell') { general.level = 'individuell'; if (cards.level) later('level'); } setDirty(true); }

    /* ——— Karten ——— */
    var cards = {};
    var own = [];
    function card(key, tabKey) {
      var el = c.mk('', '', '<div class="pr-wrap"></div>');
      el.classList.add('pr-card');
      el.dataset.prTab = tabKey;
      var h = el.querySelector('.card-head'); if (h) h.remove();
      cards[key] = el;
      own.push(el);
      return el;
    }
    var tabsEl = null, searchEl = null;
    if (scope === 'security') {
      card('level', 'general'); card('trusted', 'general'); card('escalate', 'general'); card('lock', 'general');
      card('score', 'nuke');
      ['Bots & Integrationen', 'Kanäle', 'Rollen', 'Mitglieder', 'Server & Sonstiges'].forEach(function (s) { card('nuke:' + s, 'nuke'); });
      card('join', 'raid'); card('spam', 'spam');
      tabsEl = document.createElement('div');
      tabsEl.className = 'pr-tabs live-block';
      tabsEl.setAttribute('role', 'tablist');
      tabsEl.setAttribute('aria-label', 'Security-Bereiche');
      tabsEl.innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" class="pr-tab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
      c.gridHost.parentNode.insertBefore(tabsEl, c.gridHost);
      searchEl = document.createElement('div');
      searchEl.className = 'pr-search live-block';
      searchEl.innerHTML = '<input type="search" class="pr-q" placeholder="Regeln suchen …" aria-label="Regeln suchen">';
      c.gridHost.parentNode.insertBefore(searchEl, c.gridHost);
      searchEl.querySelector('.pr-q').addEventListener('input', function (ev) { query = ev.target.value.trim().toLowerCase(); renderAll(); });
      tabsEl.addEventListener('click', function (ev) { var b = ev.target.closest('.pr-tab'); if (b) { tab = b.dataset.tab; store.set('staffora_sec_tab', tab); applyTab(); } });
      tabsEl.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        var i = TABS.findIndex(function (t) { return t[0] === tab; });
        i = (i + (ev.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
        tab = TABS[i][0]; store.set('staffora_sec_tab', tab); applyTab();
        var b = tabsEl.querySelector('[data-tab="' + tab + '"]'); if (b) b.focus();
      });
    } else {
      card('automod', 'automod');
    }
    var first = c.gridHost.firstElementChild;
    own.forEach(function (el) { c.gridHost.insertBefore(el, first); });

    function dslTab(title) {
      if (/Ghost/.test(title)) return 'ghost';
      if (/Join Guard/.test(title)) return 'raid';
      return 'general';
    }
    function applyTab() {
      if (scope !== 'security') return;
      Array.prototype.forEach.call(c.gridHost.children, function (el) {
        if (!el.classList || !el.classList.contains('settings-card')) return;
        var t = el.dataset.prTab;
        if (!t) { var h = el.querySelector('h3'); t = dslTab(h ? h.textContent : ''); el.dataset.prTab = t; }
        el.classList.toggle('pr-hide', t !== tab);
      });
      tabsEl.querySelectorAll('.pr-tab').forEach(function (b) { var on = b.dataset.tab === tab; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      searchEl.hidden = ['nuke', 'raid', 'spam'].indexOf(tab) < 0;
      var cur = tabsEl.querySelector('.pr-tab.is-on');
      if (cur && cur.scrollIntoView && tabsEl.scrollWidth > tabsEl.clientWidth) cur.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    /* ——— Laden / Speichern ——— */
    function take(d) {
      D = d;
      rules = JSON.parse(JSON.stringify(d.rules));
      general = JSON.parse(JSON.stringify(d.general));
      escalation = Object.assign({}, d.escalation);
    }
    async function load() {
      try {
        take(await API.get(URL));
        setDirty(false);
        renderAll();
      } catch (e) {
        own.forEach(function (el) { el.querySelector('.pr-wrap').innerHTML = '<p class="live-empty">' + esc(e && e.message ? e.message : L('Laden fehlgeschlagen', 'Loading failed')) + '</p>'; });
      }
      applyTab();
    }
    async function save() {
      if (saving) return false;
      saving = true;
      try {
        var body = { rules: {}, general: general, escalation: escalation };
        Object.keys(rules).forEach(function (id) { var r = Object.assign({}, rules[id]); delete r.custom; body.rules[id] = r; });
        var names = D.names, bots = D.bots;
        take(await API.put(URL, body));
        D.names = Object.assign({}, names, D.names || {}); D.bots = D.bots || bots;
        saving = false; setDirty(false);
        renderAll();
        say(L('Schutzregeln gespeichert', 'Protection rules saved'));
        return true;
      } catch (e) {
        saving = false;
        say(e && e.message ? e.message : L('Speichern fehlgeschlagen', 'Saving failed'));
        return false;
      }
    }

    /* ——— Bausteine ——— */
    function sw(attrs, on, label) {
      return '<button type="button" class="toggle' + (on ? ' on' : '') + '" ' + attrs + ' role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label) + '"><i></i></button>';
    }
    function num(cls, attrs, val, min, max, label) {
      return '<input type="number" class="pr-n ' + cls + '" ' + attrs + ' min="' + min + '" max="' + max + '" value="' + esc(String(val)) + '" aria-label="' + esc(label) + '">';
    }
    function unitPair(cls, attrs, val, units, label, allowZero) {
      var p = split(val, units);
      return '<span class="pr-pair">' + num(cls + ' pr-uv', attrs, p[0], allowZero ? 0 : 1, 99999, label) +
        '<select class="pr-us ' + cls + '" ' + attrs + ' aria-label="' + esc(label) + ' – ' + L('Einheit', 'unit') + '">' +
        units.map(function (u) { return '<option value="' + u[0] + '"' + (u[0] === p[1][0] ? ' selected' : '') + '>' + UNIT_TXT[lang()][u[1]] + '</option>'; }).join('') + '</select></span>';
    }
    function actSel(cls, attrs, list, val) {
      return '<select class="pr-act ' + cls + '" ' + attrs + ' aria-label="' + L('Strafe', 'Punishment') + '">' + list.map(function (a) { return '<option value="' + a + '"' + (a === val ? ' selected' : '') + '>' + esc(actLabel(a)) + '</option>'; }).join('') + '</select>';
    }
    function chips(list, nameFn, rm) {
      return (list || []).map(function (x) { return '<span class="pr-chip">' + esc(nameFn(x)) + '<button type="button" class="pr-x" ' + rm(x) + ' aria-label="' + L('Entfernen', 'Remove') + '">×</button></span>'; }).join('') || '<span class="pr-none">' + L('keine', 'none') + '</span>';
    }
    function head(iconKey, title, desc, right) {
      return '<div class="pr-head2">' + icon(iconKey) + '<div class="pr-ht"><h3>' + esc(title) + '</h3>' + (desc ? '<p>' + esc(desc) + '</p>' : '') + '</div>' + (right || '') + '</div>';
    }
    var w = function (t) { return '<span class="pr-w">' + t + '</span>'; };
    var arrow = '<span class="pr-arrow" aria-hidden="true">→</span>';
    function forDur(cls, attrs, val) { return '<span class="pr-grp">' + w(L('für', 'for')) + unitPair(cls, attrs, val, UNITS_MIN, L('Dauer', 'duration')) + '</span>'; }

    /* Ein Stufen-Satz: Auslöseschwelle [n] × innerhalb von [w] [Einheit] → [Strafe] für [Dauer] */
    function tierLine(id, i, t, def) {
      var a = 'data-id="' + id + '" data-t="' + i + '"';
      var lab = def.labels || {};
      var h = '<div class="pr-line" data-tier="' + i + '">';
      h += w(i === 0 ? esc((lab.limit || 'Auslöseschwelle').replace(/ \(.*\)$/, '')) + ':' : L('Stufe ', 'Tier ') + (i + 1) + ':');
      h += num('pr-tl', a + ' data-k="limit"', t.limit, 1, 500, L('Anzahl', 'count'));
      h += w('× ' + L('innerhalb von', 'within'));
      h += unitPair('pr-tw', a + ' data-k="windowSec"', t.windowSec, UNITS_SEC, L('Zeitfenster', 'time window'));
      h += arrow + actSel('pr-ta', a + ' data-k="action"', def.actions, t.action);
      if (TIMED.indexOf(t.action) >= 0 && def.uses.indexOf('durationMin') >= 0) h += forDur('pr-td', a + ' data-k="durationMin"', t.durationMin);
      if (i > 0) h += '<button type="button" class="pr-x pr-tx" ' + a + ' aria-label="' + L('Stufe entfernen', 'Remove tier') + '">×</button>';
      return h + '</div>';
    }

    function ruleHtml(id) {
      var r = rules[id], def = catOf(id), u = def.uses, lab = def.labels || {};
      if (query) {
        var shown = (window.StafforaI18n ? window.StafforaI18n.tr(def.label) : def.label).toLowerCase();
        if (def.label.toLowerCase().indexOf(query) < 0 && shown.indexOf(query) < 0) return '';
      }
      var h = '<div class="pr-rule' + (r.enabled ? '' : ' is-off') + '" data-rule="' + id + '">';
      h += '<div class="pr-rh"><span class="pr-name">' + esc(def.label) + '</span>' + sw('data-rt="' + id + '"', r.enabled, def.label) + '</div>';
      if (!r.enabled) return h + '</div>';
      h += '<div class="pr-box">';
      var pre = '';
      var f = function (k) { return 'data-id="' + id + '" data-k="' + k + '"'; };
      if (u.indexOf('minDays') >= 0) pre += w(L('Konto jünger als', 'Account younger than')) + num('pr-f', f('minDays'), r.minDays, 0, 3650, L('Tage', 'days')) + w(L('Tage', 'days'));
      if (u.indexOf('perMessage') >= 0) pre += w(esc(lab.perMessage || 'Je Nachricht ab')) + num('pr-f', f('perMessage'), r.perMessage, 1, 100, lab.perMessage || 'Je Nachricht ab');
      if (u.indexOf('minLength') >= 0) pre += w(L('ab', 'from')) + num('pr-f', f('minLength'), r.minLength, 1, 2000, L('Zeichen', 'characters')) + w(L('Zeichen', 'characters'));
      if (u.indexOf('limit') < 0 && u.indexOf('windowSec') >= 0) pre += w(L('innerhalb von', 'within')) + unitPair('pr-f', f('windowSec'), r.windowSec, UNITS_SEC, L('Zeitfenster', 'time window'));
      if (u.indexOf('limit') >= 0) {
        if (pre) h += '<div class="pr-line">' + pre + '</div>';
        h += tierLine(id, 0, r, def);
        (r.tiers || []).forEach(function (t, i) { h += tierLine(id, i + 1, t, def); });
        if ((r.tiers || []).length < MAX_TIERS) h += '<button type="button" class="pr-add-tier" data-id="' + id + '">＋ ' + L('Neue Regel', 'New rule') + '</button>';
      } else {
        h += '<div class="pr-line">' + pre + (pre ? arrow : w(L('Strafe:', 'Punishment:'))) + actSel('pr-f', f('action'), def.actions, r.action);
        if (TIMED.indexOf(r.action) >= 0) h += forDur('pr-f', f('durationMin'), r.durationMin);
        h += '</div>';
      }
      var hasMore = ['deleteMessage', 'lockdown', 'ignoreRoleIds', 'ignoreChannelIds', 'newMembersOnlyDays'].some(function (k) { return u.indexOf(k) >= 0; });
      if (hasMore) {
        h += '<button type="button" class="pr-more" data-id="' + id + '" aria-expanded="' + !!moreOpen[id] + '">' + (moreOpen[id] ? L('Weniger Optionen', 'Fewer options') : L('Weitere Optionen', 'More options')) + '</button>';
        if (moreOpen[id]) {
          h += '<div class="pr-adv">';
          if (u.indexOf('deleteMessage') >= 0) h += '<label class="pr-check"><input type="checkbox" class="pr-cb" ' + f('deleteMessage') + (r.deleteMessage !== false ? ' checked' : '') + '><span>' + L('Nachricht löschen', 'Delete message') + '</span></label>';
          if (u.indexOf('lockdown') >= 0) h += '<label class="pr-check"><input type="checkbox" class="pr-cb" ' + f('lockdown') + (r.lockdown ? ' checked' : '') + '><span>' + L('Server zusätzlich sperren (Lockdown)', 'Also lock the server (lockdown)') + '</span></label>';
          if (u.indexOf('newMembersOnlyDays') >= 0) h += '<div class="pr-line">' + w(L('Nur Mitglieder, die seit weniger als', 'Only members who joined less than')) + num('pr-f', f('newMembersOnlyDays'), r.newMembersOnlyDays, 0, 3650, L('Tage', 'days')) + w(L('Tagen da sind (0 = alle)', 'days ago (0 = everyone)')) + '</div>';
          if (u.indexOf('ignoreRoleIds') >= 0) h += pick(id, 'ignoreRoleIds', L('Ausgenommene Rollen', 'Exempt roles'), r.ignoreRoleIds, 'role');
          if (u.indexOf('ignoreChannelIds') >= 0) h += pick(id, 'ignoreChannelIds', L('Ausgenommene Kanäle', 'Exempt channels'), r.ignoreChannelIds, 'channel');
          h += '</div>';
        }
      }
      return h + '</div></div>';
    }
    function pick(id, key, label, list, kind) {
      var src = kind === 'role' ? (c.state.roles || []).filter(function (r) { return !r.managed && r.name !== '@everyone'; }) : (c.state.channels || []);
      var opts = src.filter(function (x) { return (list || []).indexOf(String(x.id)) < 0; }).map(function (x) { return '<option value="' + esc(x.id) + '">' + esc((kind === 'role' ? '@' : '#') + x.name) + '</option>'; }).join('');
      return '<div class="pr-pick"><span class="pr-plab">' + esc(label) + '</span><div class="pr-chips">' +
        chips(list, kind === 'role' ? roleName : chanName, function (x) { return 'data-id="' + id + '" data-k="' + key + '" data-v="' + esc(x) + '"'; }) +
        '<select class="pr-padd" data-id="' + id + '" data-k="' + key + '" aria-label="' + esc(label) + '"><option value="">＋ ' + L('hinzufügen', 'add') + '</option>' + opts + '</select></div></div>';
    }

    /* ——— Karteninhalte ——— */
    function sectionCard(key, title, desc, iconKey, ids, collapsible) {
      var visible = ids.map(ruleHtml).filter(Boolean);
      if (query && !visible.length) return '';
      var anyOn = ids.some(function (id) { return rules[id].enabled; });
      var open = !collapsible || openSec[key] || !!query;
      var right = sw('data-sec="' + esc(key) + '"', anyOn, title) +
        (collapsible ? '<button type="button" class="pr-fold" data-fold="' + esc(key) + '" aria-expanded="' + !!open + '" aria-label="' + esc(title) + ' ' + L('auf- oder zuklappen', 'expand or collapse') + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' : '');
      var on = ids.filter(function (id) { return rules[id].enabled; }).length;
      var sub = collapsible && !open ? on + ' / ' + ids.length + ' ' + L('aktiv', 'active') : desc;
      return head(iconKey, title, sub, '<div class="pr-hr">' + right + '</div>') + (open ? '<div class="pr-rules">' + visible.join('') + '</div>' : '');
    }
    function moduleNote() {
      if (scope === 'security' && D.modules && !D.modules.security) return '<p class="pr-warn">' + L('Das Modul Security ist aus – die Regeln greifen erst, wenn du es oben aktivierst.', 'The Security module is off – rules only apply once you enable it above.') + '</p>';
      if (scope === 'automod' && D.modules && !D.modules.autoMod) return '<p class="pr-warn">' + L('Das Modul AutoMod ist aus – die Regeln greifen erst, wenn du es oben aktivierst.', 'The AutoMod module is off – rules only apply once you enable it above.') + '</p>';
      return '';
    }
    function levelHtml() {
      var lv = general.level || 'normal';
      var desc = lv === 'individuell' ? 'Du hast einzelne Werte selbst angepasst. Wähle eine Stufe, um alle Werte zurückzusetzen.' : 'Gilt für Anti-Nuke, Anti-Raid, Anti-Spam und AutoMod. Einzelne Werte kannst du danach anpassen.';
      return moduleNote() + head('level', 'Schutzstufe', desc) +
        '<div class="pr-seg" role="radiogroup" aria-label="Schutzstufe">' + LEVELS.map(function (l) {
          var on = l[0] === lv;
          return '<button type="button" role="radio" class="pr-lv' + (on ? ' is-on' : '') + '" data-lv="' + l[0] + '" aria-checked="' + on + '"' + (l[0] === 'individuell' ? ' aria-disabled="true" tabindex="-1"' : '') + '>' + l[1] + '</button>';
        }).join('') + '</div>';
    }
    function trustedHtml() {
      var g = general;
      var botOpts = (D.bots || []).filter(function (b) { return g.ignoredBotIds.indexOf(b.id) < 0; }).map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.name) + '</option>'; }).join('');
      return head('trusted', 'Vertrauenswürdige Mitglieder', 'Werden von Anti-Nuke, Anti-Raid und Anti-Spam ignoriert. Der Serverinhaber und Whitelist-Rollen sind immer ausgenommen.') +
        '<div class="pr-two">' +
          '<div class="pr-pick"><span class="pr-plab">Vertrauenswürdige Mitglieder</span>' +
            '<div class="pr-chips">' + chips(g.trustedUserIds, userName, function (x) { return 'data-g="trustedUserIds" data-v="' + esc(x) + '"'; }) + '</div>' +
            '<div class="pr-msearch"><input type="search" class="pr-mq" placeholder="Name oder ID" aria-label="Mitglied suchen"><button type="button" class="btn btn-outline pr-mgo">Suchen</button><select class="pr-msel" aria-label="Suchergebnis"><option value="">— zuerst suchen —</option></select></div></div>' +
          '<div class="pr-pick"><span class="pr-plab">Ignorierte Bots</span>' +
            '<div class="pr-chips">' + chips(g.ignoredBotIds, botName, function (x) { return 'data-g="ignoredBotIds" data-v="' + esc(x) + '"'; }) + '</div>' +
            '<select class="pr-gadd" data-g="ignoredBotIds" aria-label="Bot hinzufügen"><option value="">＋ Bot hinzufügen</option>' + botOpts + '</select></div>' +
        '</div>' +
        '<label class="pr-check"><input type="checkbox" class="pr-gcb" data-k="punishAdmins"' + (g.punishAdmins ? ' checked' : '') + '><span>Auch Mitglieder mit Administrator-Recht prüfen</span></label>';
    }
    function escalateHtml() {
      var e = escalation;
      var h = head('escalate', 'Eskalation', 'Wer wiederholt gegen Anti-Raid-, Anti-Spam- oder AutoMod-Regeln verstößt, bekommt die härtere Strafe.', '<div class="pr-hr">' + sw('data-esc="1"', e.enabled, 'Eskalation') + '</div>');
      if (e.enabled) {
        h += '<div class="pr-box"><div class="pr-line">' + w(L('Ab', 'From')) + num('pr-g', 'data-k="e.strikes"', e.strikes, 2, 50, L('Verstöße', 'violations')) +
          w(L('Verstößen innerhalb von', 'violations within')) + unitPair('pr-g', 'data-k="e.windowMin"', e.windowMin, UNITS_MIN, L('Zeitfenster', 'time window')) +
          arrow + actSel('pr-g', 'data-k="e.action"', ['timeout', 'quarantine', 'kick', 'tempban', 'ban'], e.action) +
          (TIMED.indexOf(e.action) >= 0 ? forDur('pr-g', 'data-k="e.durationMin"', e.durationMin) : '') + '</div></div>';
      }
      return h;
    }
    function lockHtml() {
      var g = general;
      var h = head('lock', 'Lockdown', 'Wird bei einer Join-Welle (falls eingestellt) oder bei Nuke-Verdacht ausgelöst und sperrt neue Beitritte und Nachrichten.');
      h += '<div class="pr-box"><div class="pr-line">' + w('Automatisch aufheben nach') + unitPair('pr-g', 'data-k="g.lockdownAutoEndMin"', g.lockdownAutoEndMin || 0, UNITS_MIN, 'Automatisch aufheben nach', true) + '<span class="pr-hint">0 = nur von Hand aufheben</span></div></div>';
      if (D.lockdown && D.lockdown.active) h += '<p class="pr-warn">' + L('Lockdown ist gerade aktiv', 'Lockdown is active') + (D.lockdown.until ? ' · ' + L('endet ', 'ends ') + new Date(D.lockdown.until).toLocaleString(c.LOC ? c.LOC() : undefined) : '') + '</p>';
      return h;
    }
    function scoreHtml() {
      var g = general;
      var h = head('level', 'Bedrohungsbewertung', 'Sammelt verdächtige Aktionen einer Person (Kanäle, Rollen, Bans …) mit Gewichtung und greift ein, sobald die Punktzahl erreicht ist – auch wenn keine einzelne Regel ausgelöst hat.', '<div class="pr-hr">' + sw('data-gsw="scoreEnabled"', g.scoreEnabled, 'Bedrohungsbewertung') + '</div>');
      h += '<div class="pr-box">';
      if (g.scoreEnabled) {
        h += '<div class="pr-line">' + w('Ab') + num('pr-g', 'data-k="g.nukeScoreThreshold"', g.nukeScoreThreshold, 3, 200, 'Punkte') + w('Punkten innerhalb von') +
          unitPair('pr-g', 'data-k="g.nukeScoreWindowSec"', g.nukeScoreWindowSec, UNITS_SEC, 'Zeitfenster') + arrow + actSel('pr-g', 'data-k="g.nukePunish"', ['strip', 'quarantine', 'kick', 'tempban', 'ban'], g.nukePunish) + '</div>' +
          '<small class="pr-hint">Kanal oder Rolle löschen zählt mehr als erstellen.</small>' +
          '<label class="pr-check"><input type="checkbox" class="pr-gcb" data-k="autoLockdownOnNuke"' + (g.autoLockdownOnNuke ? ' checked' : '') + '><span>Bei Nuke-Verdacht Lockdown</span></label>';
      }
      h += '<label class="pr-check"><input type="checkbox" class="pr-gcb" data-k="autoRevertCritical"' + (g.autoRevertCritical ? ' checked' : '') + '><span>Neue Bots, Webhooks und Integrationen sofort entfernen</span></label></div>';
      return moduleNote() + h;
    }

    function renderCard(key) {
      var el = cards[key];
      if (!el || !D) return;
      var wrap = el.querySelector('.pr-wrap'), html = '';
      var byGroup = function (g, sec) { return D.catalog.filter(function (x) { return x.group === g && (!sec || x.section === sec); }).map(function (x) { return x.id; }); };
      if (key === 'level') html = levelHtml();
      else if (key === 'trusted') html = trustedHtml();
      else if (key === 'escalate') html = escalateHtml();
      else if (key === 'lock') html = lockHtml();
      else if (key === 'score') html = query ? '' : scoreHtml();
      else if (key.indexOf('nuke:') === 0) { var s = key.slice(5); html = sectionCard(key, NUKE_SECTION_TITLE[s] || s, '', s, byGroup('nuke', s), true); }
      else if (key === 'join') html = sectionCard(key, 'Beitritte', 'Erkennt Beitrittswellen, junge Konten und verdächtige neue Profile. Die Wörter für „Verbotener Name“ stehen in der Karte Join Guard.', 'join', byGroup('join'), false);
      else if (key === 'spam') html = sectionCard(key, 'Nachrichten', 'Erkennt Nachrichtenfluten, Wiederholungen, Massen-Erwähnungen, Links, Einladungen und Emoji-Spam.', 'spam', byGroup('spam'), false);
      else if (key === 'automod') html = moduleNote() + sectionCard(key, 'AutoMod-Regeln', 'Jede erkannte Nachricht wird gelöscht (außer „Nur loggen“); die Strafe greift ab der eingestellten Anzahl. Wörter, Ausnahme-Rollen und Log stehen darunter, die Eskalation unter Security.', 'automod', byGroup('automod'), false);
      el.classList.toggle('pr-empty', !html);
      wrap.innerHTML = html || '';
    }
    function renderAll() { Object.keys(cards).forEach(renderCard); }
    function cardKeyOf(node) { var el = node.closest('.pr-card'); var k = null; Object.keys(cards).forEach(function (x) { if (cards[x] === el) k = x; }); return k; }
    // Neu zeichnen nach dem laufenden Ereignis (sonst stört ein change/blur auf dem alten Feld)
    var pend = {};
    function later(key) { if (pend[key]) return; pend[key] = true; setTimeout(function () { pend[key] = false; renderCard(key); }, 0); }

    function pairVal(el) {
      var pair = el.closest('.pr-pair');
      if (!pair) return Math.round(Number(el.value) || 0);
      return Math.round((Number(pair.querySelector('.pr-uv').value) || 0) * (Number(pair.querySelector('.pr-us').value) || 1));
    }
    function tierObj(id, t) { var r = rules[id]; return Number(t) === 0 ? r : r.tiers[Number(t) - 1]; }
    function setG(path, v) { var p = path.split('.'); (p[0] === 'e' ? escalation : general)[p[1]] = v; }

    /* ——— Ereignisse ——— */
    own.forEach(function (el) {
      el.addEventListener('click', async function (ev) {
        var t = ev.target.closest('button');
        if (!t || !el.contains(t)) return;
        var key = cardKeyOf(t);
        if (t.dataset.rt) { var r = rules[t.dataset.rt]; r.enabled = !r.enabled; touched(); later(key); return; }
        if (t.dataset.sec) {
          var sk = t.dataset.sec;
          var ids = D.catalog.filter(function (x) { return sk.indexOf('nuke:') === 0 ? x.group === 'nuke' && x.section === sk.slice(5) : x.group === sk; }).map(function (x) { return x.id; });
          var on = !ids.some(function (id) { return rules[id].enabled; });
          ids.forEach(function (id) { rules[id].enabled = on; });
          if (on) openSec[sk] = true;
          touched(); later(key); return;
        }
        if (t.dataset.fold) { openSec[t.dataset.fold] = !openSec[t.dataset.fold]; later(key); return; }
        if (t.classList.contains('pr-add-tier')) {
          var rr = rules[t.dataset.id], def = catOf(t.dataset.id);
          rr.tiers = rr.tiers || [];
          var last = rr.tiers.length ? rr.tiers[rr.tiers.length - 1] : rr;
          var harder = ['timeout', 'kick', 'tempban', 'ban'].filter(function (a) { return def.actions.indexOf(a) >= 0; });
          var nextAct = harder[Math.min(harder.length - 1, harder.indexOf(last.action) + 1)] || last.action;
          rr.tiers.push({ limit: Math.min(500, (last.limit || 1) * 2), windowSec: Math.max(last.windowSec || 60, 60), action: nextAct, durationMin: Math.max(60, last.durationMin || 10) });
          touched(); later(key); return;
        }
        if (t.classList.contains('pr-tx')) { rules[t.dataset.id].tiers.splice(Number(t.dataset.t) - 1, 1); touched(); later(key); return; }
        if (t.classList.contains('pr-more')) { moreOpen[t.dataset.id] = !moreOpen[t.dataset.id]; later(key); return; }
        if (t.classList.contains('pr-x') && t.dataset.g) { general[t.dataset.g] = general[t.dataset.g].filter(function (x) { return x !== t.dataset.v; }); touched(false); later(key); return; }
        if (t.classList.contains('pr-x') && t.dataset.id) { var o = rules[t.dataset.id]; o[t.dataset.k] = (o[t.dataset.k] || []).filter(function (x) { return x !== t.dataset.v; }); touched(); later(key); return; }
        if (t.dataset.esc) { escalation.enabled = !escalation.enabled; touched(false); later(key); return; }
        if (t.dataset.gsw) { general[t.dataset.gsw] = !general[t.dataset.gsw]; touched(false); later(key); return; }
        if (t.dataset.lv) {
          if (t.dataset.lv === 'individuell') return;
          try {
            var res = await API.get(URL + '/preset/' + t.dataset.lv);
            Object.keys(res.rules).forEach(function (id) { rules[id] = res.rules[id]; });
            general.level = t.dataset.lv;
            setDirty(true); renderAll();
            say(L('Schutzstufe übernommen – noch nicht gespeichert', 'Level applied – not saved yet'));
          } catch (e) { say(e && e.message ? e.message : 'Fehler'); }
          return;
        }
        if (t.classList.contains('pr-mgo')) {
          var q = el.querySelector('.pr-mq').value.trim(), sel = el.querySelector('.pr-msel');
          if (q.length < 2) { say(L('Mindestens 2 Zeichen', 'At least 2 characters')); return; }
          try {
            var found = await API.get(c.base + '/members/search?q=' + encodeURIComponent(q));
            var it = (found && found.items) || [];
            sel.innerHTML = '<option value="">' + (it.length ? L('— auswählen —', '— choose —') : L('Niemand gefunden', 'Nobody found')) + '</option>' + it.map(function (m) { return '<option value="' + esc(m.id) + '" data-name="' + esc(m.name) + '">' + esc(m.name) + ' (@' + esc(m.tag) + ')</option>'; }).join('');
          } catch (e) { say(e.message); }
        }
      });
      el.addEventListener('change', function (ev) {
        var t = ev.target, key = cardKeyOf(t), id = t.dataset.id;
        if (id && t.dataset.t != null) {
          var tier = tierObj(id, t.dataset.t);
          if (t.dataset.k === 'action') { tier.action = t.value; touched(); later(key); return; }
          tier[t.dataset.k] = Math.max(1, pairVal(t)); touched(); return;
        }
        if (id && t.classList.contains('pr-padd')) { if (!t.value) return; var r = rules[id]; r[t.dataset.k] = (r[t.dataset.k] || []).concat([t.value]); touched(); later(key); return; }
        if (id && t.classList.contains('pr-cb')) { rules[id][t.dataset.k] = t.checked; touched(); return; }
        if (id && t.classList.contains('pr-f')) {
          if (t.dataset.k === 'action') { rules[id].action = t.value; touched(); later(key); return; }
          var v = pairVal(t);
          rules[id][t.dataset.k] = ['newMembersOnlyDays', 'minDays'].indexOf(t.dataset.k) >= 0 ? Math.max(0, v) : Math.max(1, v);
          touched(); return;
        }
        if (t.classList.contains('pr-g')) {
          if (t.classList.contains('pr-act')) { setG(t.dataset.k, t.value); touched(false); later(key); return; }
          setG(t.dataset.k, Math.max(0, pairVal(t))); touched(false); return;
        }
        if (t.classList.contains('pr-gcb')) { general[t.dataset.k] = t.checked; touched(false); return; }
        if (t.classList.contains('pr-gadd')) { if (!t.value) return; general[t.dataset.g] = general[t.dataset.g].concat([t.value]); touched(false); later(key); return; }
        if (t.classList.contains('pr-msel')) {
          if (!t.value) return;
          var opt = t.options[t.selectedIndex];
          D.names = D.names || {}; D.names[t.value] = opt.getAttribute('data-name') || t.value;
          if (general.trustedUserIds.indexOf(t.value) < 0) general.trustedUserIds = general.trustedUserIds.concat([t.value]);
          touched(false); later(key);
        }
      });
      el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.classList.contains('pr-mq')) { ev.preventDefault(); var b = el.querySelector('.pr-mgo'); if (b) b.click(); } });
    });
    window.addEventListener('staffora:lang', function () { if (D && document.body.contains(own[0])) renderAll(); });

    load();
  }

  window.StafforaProtection = { mount: mount };
})();
