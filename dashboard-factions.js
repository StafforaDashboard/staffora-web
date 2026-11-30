/* Staffora Dashboard – Fraktionsverwaltung (Seite „Fraktionen“).
 * Karten: Fraktionen verwalten (Nicht vergeben · Probezeit · Offiziell · Kategorien · Verwarnungen), Ankündigung,
 * Embeds & Design, Einstellungen, Berechtigungen. Wird von dashboard.js (wireLive) eingehängt:
 *   StafforaFactions.mount({ gridHost, mk, row, input, btn, empty, listRow, say, API, base, esc, state, channelOptions, wirePicker, left, LOC })
 */
(function () {
  'use strict';

  function mount(c) {
    var API = c.API, esc = c.esc, say = c.say, btn = c.btn, input = c.input, empty = c.empty, listRow = c.listRow;
    var F = c.base + '/factions';
    var D = null;                 // Übersicht vom Server
    var tab = 'free';             // aktiver Reiter
    var open = null;              // {kind:'probation'|'official'|'edit'|'warn', id}
    var tpl = null, tplType = 'official', perms = null, permTab = 'users', names = {}, tplDirty = false, permDirty = false;
    var cards = [];

    var dateOf = function (ts) { return ts ? new Date(ts).toLocaleDateString(c.LOC(), { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'; };
    var byId = function (list, id) { return (list || []).filter(function (x) { return String(x.id) === String(id); })[0]; };
    var who = function (id, name) { return name ? esc(name) : id ? '<span class="fx-id">' + esc(id) + '</span>' : '—'; };
    var chip = function (text, tone) { return '<span class="chip" data-tone="' + (tone || '') + '">' + text + '</span>'; };
    var roleName = function (id) { var r = (c.state.roles || []).filter(function (x) { return String(x.id) === String(id); })[0]; return r ? r.name : id; };

    /* ——— Karten anlegen und nach oben holen (Verwaltung zuerst, die normalen Einstellungen darunter) ——— */
    function card(title, hint, refresh) {
      var el = c.mk(title, hint, '<div class="fx-body"></div>', refresh);
      cards.push(el);
      return el;
    }
    var main = card('Fraktionen verwalten', 'Fraktionen anlegen, in Probezeit setzen, offiziell machen, einer Kategorie zuordnen und verwarnen. Änderungen erscheinen sofort in der Fraktionsliste.', true);
    var annCard = card('Ankündigung senden', 'Schickt eine Nachricht im Staffora-Layout in einen Kanal. Rollen aus den Einstellungen unten werden dabei erwähnt.');
    var embCard = card('Embeds & Design', 'So sehen die automatischen Nachrichten aus. Platzhalter wie {faction} werden beim Senden ersetzt; eine Zeile mit leerem Platzhalter entfällt.');
    var cfgCard = card('Einstellungen der Fraktionsverwaltung', 'Leitungs-Rolle, Ping-Rollen und Warn-Limit. Kanäle und die Frak-Manager-Rolle stellst du weiter unten in den normalen Einstellungen ein.');
    var permCard = card('Berechtigungen', 'Wer darf was? Die Rechte gelten für die Bot-Befehle (/fraktion). Serververwalter dürfen immer alles.');
    cards.slice().reverse().forEach(function (el) { c.gridHost.insertBefore(el, c.gridHost.firstChild); });
    var body = function (el) { return el.querySelector('.fx-body'); };

    /* ——— Laden ——— */
    function load() {
      return API.get(F + '/overview').then(function (r) {
        D = r; names = Object.assign({}, r.permissionNames || {}, permDirty ? names : {});
        if (!tplDirty || !tpl) tpl = JSON.parse(JSON.stringify(r.templates));
        if (!permDirty || !perms) perms = JSON.parse(JSON.stringify(r.permissions));
        renderAll();
      }).catch(function (e) { body(main).innerHTML = empty(esc(e.message || 'Laden fehlgeschlagen')); });
    }
    function renderAll() { renderMain(); renderAnn(); renderEmb(); renderCfg(); renderPerm(); }

    /* Aktion ausführen, Ergebnis melden (inkl. Ankündigung/Warnungen), danach neu laden */
    function run(fn, okMsg, keepOpen) {
      return Promise.resolve().then(fn).then(function (r) {
        var extra = '';
        if (r && r.announce && !r.announce.ok) extra = r.announce.skipped ? ' – ohne Ankündigung (kein Kanal eingestellt)' : ' – Ankündigung fehlgeschlagen: ' + (r.announce.error || '');
        else if (r && r.warnings && r.warnings.length) extra = ' – ' + String(r.warnings[0]).replace(/<@!?(\d+)>/g, '@$1');
        else if (r && r.removedNote) extra = ' – ' + r.removedNote;
        say(okMsg + extra);
        if (!keepOpen) open = null;
        return load();
      }).catch(function (e) { say(e && e.message ? e.message : 'Fehlgeschlagen'); });
    }

    /* ——— Wiederverwendbare Bausteine ——— */
    function pick(key, label, current) {
      return '<div class="fx-pick" data-pick="' + key + '"><div class="fx-lab">' + label + '</div>' +
        (current ? '<div class="fx-cur">Aktuell: ' + current + '</div>' : '') +
        '<div class="mp-row">' + input('mp-q', 'Name oder Discord-ID') + btn('mp-go', 'Suchen') + '<select class="mp-sel"><option value="">— zuerst suchen —</option></select></div></div>';
    }
    function wirePicks(root) {
      var g = {};
      root.querySelectorAll('.fx-pick').forEach(function (el) { g[el.dataset.pick] = c.wirePicker(el); });
      return g;
    }
    function chanSelect(cls, selected) { return '<select class="' + cls + '">' + c.channelOptions(selected || '', 'text') + '</select>'; }
    function fld(label, control, cls) { return '<label class="fx-f' + (cls ? ' ' + cls : '') + '"><span class="fx-lab">' + label + '</span>' + control + '</label>'; }
    function slider(cls, min, max, val, unit) {
      return '<div class="fx-slider"><input type="range" class="' + cls + '" min="' + min + '" max="' + max + '" value="' + val + '"><output class="' + cls + '-out">' + val + ' ' + unit + '</output></div>';
    }
    function wireSlider(root, cls, unit) {
      var r = root.querySelector('.' + cls), o = root.querySelector('.' + cls + '-out');
      if (!r) return;
      r.oninput = function () { o.textContent = r.value + ' ' + unit; };
    }

    /* ——— Reiter „Fraktionen verwalten“ ——— */
    var TABS = [['free', 'Nicht vergeben'], ['probation', 'Probezeit'], ['active', 'Offiziell'], ['cats', 'Kategorien'], ['warns', 'Verwarnungen']];
    function count(st) { return D.factions.filter(function (f) { return f.status === st; }).length; }

    function renderMain() {
      var counts = { free: count('free'), probation: count('probation'), active: count('active'), cats: D.categories.length };
      body(main).innerHTML = '<div class="seg fx-tabs" role="tablist">' + TABS.map(function (t) {
        var n = counts[t[0]];
        return '<button type="button" class="seg-btn' + (tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '" role="tab">' + t[1] + (n != null ? ' (' + n + ')' : '') + '</button>';
      }).join('') + '</div><div class="fx-panel"></div>';
      body(main).querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; open = null; renderMain(); }; });
      var p = body(main).querySelector('.fx-panel');
      ({ free: tabFree, probation: tabProbation, active: tabActive, cats: tabCats, warns: tabWarns })[tab](p);
    }
    var mainRefresh = main.querySelector('.live-refresh');
    if (mainRefresh) mainRefresh.onclick = function () { mainRefresh.classList.add('is-spinning'); load().then(function () { mainRefresh.classList.remove('is-spinning'); }); };

    var statusChips = function (f) {
      var out = [];
      if (f.buildProtectionUntil && f.buildProtectionUntil > Date.now()) out.push(chip('Aufbauschutz ' + c.left(f.buildProtectionUntil), 'ok'));
      if (f.testPhase) out.push(chip('Testphase', 'warn'));
      if (f.status === 'probation') out.push(f.probationOver ? chip('Probezeit abgelaufen', 'bad') : chip('Probezeit ' + c.left(f.probationUntil), 'warn'));
      if (f.warnCount) out.push(chip(f.warnCount + '/' + D.maxWarns + ' Verwarnungen', 'bad'));
      return out.join(' ');
    };
    var leaderText = function (f) { return who(f.leaderId, f.leaderName) + (f.leader2Id ? ' · ' + who(f.leader2Id, f.leader2Name) : ''); };

    /* Formular für Probezeit / Offiziell / Bearbeiten, direkt unter der Zeile */
    function formHtml(kind, f) {
      var lead = f.leaderId ? leaderText(f) : '';
      var h = '<div class="fx-form" data-kind="' + kind + '">';
      if (kind !== 'edit') {
        h += pick('l1', 'Leitung' + (f.leaderId ? '' : ' *'), lead);
        h += '<label class="fx-check"><input type="checkbox" class="fx-two"' + (f.leader2Id ? ' checked' : '') + '> 2. Leitung hinzufügen</label>';
        h += '<div class="fx-two-box"' + (f.leader2Id ? '' : ' hidden') + '>' + pick('l2', '2. Leitung', f.leader2Id ? who(f.leader2Id, f.leader2Name) : '') + '</div>';
      }
      h += fld('Name', input('fx-name', 'Name der Fraktion', 'maxlength="80" value="' + esc(f.name) + '"'));
      h += fld('Discord-Invite', input('fx-invite', 'https://discord.gg/…', 'maxlength="120" value="' + esc(f.invite || '') + '"'));
      h += fld('Standort', input('fx-loc', 'z. B. Grove Street', 'maxlength="80" value="' + esc(f.location || '') + '"'));
      if (kind === 'probation') {
        var d = f.probationDays || 14;
        h += '<div class="fx-f"><span class="fx-lab">Probezeit-Dauer</span>' + slider('fx-days', 1, 180, d, 'Tage') +
          '<div class="fx-presets">' + [7, 14, 30, 60, 90].map(function (n) { return '<button type="button" class="btn fx-preset" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div></div>';
      }
      if (kind === 'probation' || kind === 'official') {
        var on = f.buildProtectionUntil && f.buildProtectionUntil > Date.now();
        h += '<label class="fx-check"><input type="checkbox" class="fx-prot"' + (on ? ' checked' : '') + '> Aufbauschutz</label>';
        h += '<div class="fx-prot-box"' + (on ? '' : ' hidden') + '><span class="fx-lab">Dauer des Aufbauschutzes</span>' + slider('fx-pdays', 1, 60, f.buildProtectionDays || 7, 'Tage') + '</div>';
      }
      if (kind === 'official') {
        h += '<label class="fx-check"><input type="checkbox" class="fx-test"' + (f.testPhase ? ' checked' : '') + '> Testphase</label>';
        h += fld('Fraktion in extra Kanal (optional)', chanSelect('fx-chan', f.announceChannelId));
      }
      if (kind === 'edit') h += fld('Eigener Ankündigungskanal (optional)', chanSelect('fx-chan', f.announceChannelId));
      var label = kind === 'probation' ? 'In Probezeit setzen' : kind === 'official' ? 'Offiziell machen' : 'Speichern';
      return h + '<div class="action-row">' + btn('btn-primary fx-go', label) + btn('fx-cancel', 'Abbrechen') + '</div></div>';
    }
    function wireForm(host, f, kind) {
      var form = host.querySelector('.fx-form');
      var get = wirePicks(form);
      var two = form.querySelector('.fx-two'), prot = form.querySelector('.fx-prot');
      if (two) two.onchange = function () { form.querySelector('.fx-two-box').hidden = !two.checked; };
      if (prot) prot.onchange = function () { form.querySelector('.fx-prot-box').hidden = !prot.checked; };
      wireSlider(form, 'fx-days', 'Tage'); wireSlider(form, 'fx-pdays', 'Tage');
      form.querySelectorAll('.fx-preset').forEach(function (b) { b.onclick = function () { var r = form.querySelector('.fx-days'); r.value = b.dataset.n; r.oninput(); }; });
      form.querySelector('.fx-cancel').onclick = function () { open = null; renderMain(); };
      form.querySelector('.fx-go').onclick = function () {
        var q = function (s) { return form.querySelector(s); };
        var b = { name: q('.fx-name').value.trim(), invite: q('.fx-invite').value.trim(), location: q('.fx-loc').value.trim() };
        if (!b.name) { say('Bitte einen Namen eingeben'); return; }
        if (kind === 'edit') {
          b.announceChannelId = q('.fx-chan').value || null;
          return run(function () { return API.patch(F + '/' + f.id, b); }, 'Fraktion gespeichert');
        }
        var l1 = get.l1(), l2 = two && two.checked ? get.l2() : '';
        if (l1) b.leaderId = l1;
        if (!l1 && !f.leaderId) { say('Bitte die Leitung suchen und auswählen (oder die Discord-ID eintragen)'); return; }
        if (two && two.checked && l2) b.leader2Id = l2;
        if (two && !two.checked && f.leader2Id) b.leader2Id = '';
        if (prot) b.buildProtection = { enabled: prot.checked, days: Number(q('.fx-pdays').value) };
        if (kind === 'probation') {
          b.days = Number(q('.fx-days').value);
          return run(function () { return API.post(F + '/' + f.id + '/probation', b); }, 'Probezeit gesetzt');
        }
        b.testPhase = q('.fx-test').checked;
        b.announceChannelId = q('.fx-chan').value || null;
        return run(function () { return API.post(F + '/' + f.id + '/official', b); }, 'Fraktion ist jetzt offiziell');
      };
    }

    function listWithForms(p, items, rowHtml, wireRow) {
      p.insertAdjacentHTML('beforeend', '<div class="live-list fx-list"></div>');
      var box = p.querySelector('.fx-list');
      if (!items.length) { box.innerHTML = empty('Hier ist noch nichts.'); return; }
      box.innerHTML = items.map(function (f) {
        var isOpen = open && String(open.id) === String(f.id);
        return '<div class="fx-item" data-id="' + esc(f.id) + '">' + rowHtml(f) + (isOpen ? '<div class="fx-slot"></div>' : '') + '</div>';
      }).join('');
      items.forEach(function (f) {
        var item = box.querySelector('.fx-item[data-id="' + f.id + '"]');
        wireRow(item, f);
        if (open && String(open.id) === String(f.id)) {
          item.querySelector('.fx-slot').innerHTML = formHtml(open.kind, f);
          wireForm(item, f, open.kind);
        }
      });
    }
    var del = function (f) {
      if (!confirm('Fraktion „' + f.name + '“ wirklich löschen? Das lässt sich nicht rückgängig machen.')) return;
      var reason = window.prompt('Grund (optional)') || '—';
      run(function () { return API.del(F + '/' + f.id + '?reason=' + encodeURIComponent(reason)); }, 'Fraktion gelöscht');
    };
    var dissolve = function (f) {
      if (!confirm('Fraktion „' + f.name + '“ auflösen? Der Name bleibt als „nicht vergeben“ erhalten.')) return;
      var reason = window.prompt('Grund (optional)') || '—';
      run(function () { return API.post(F + '/' + f.id + '/dissolve', { reason: reason }); }, 'Fraktion aufgelöst');
    };
    var openBtn = function (item, sel, kind, f) {
      var b = item.querySelector(sel);
      if (b) b.onclick = function () { open = open && open.id === f.id && open.kind === kind ? null : { kind: kind, id: f.id }; renderMain(); };
    };

    function tabFree(p) {
      p.innerHTML = '<div class="fx-add">' + input('fx-new', 'Name der neuen Fraktion', 'maxlength="80"') + btn('btn-primary fx-add-go', 'Fraktion anlegen') + '</div>';
      var inp = p.querySelector('.fx-new');
      var go = function () {
        var n = inp.value.trim(); if (!n) { say('Bitte einen Namen eingeben'); return; }
        run(function () { return API.post(F, { name: n, status: 'free' }); }, 'Fraktion angelegt', true);
      };
      p.querySelector('.fx-add-go').onclick = go;
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      listWithForms(p, D.factions.filter(function (f) { return f.status === 'free'; }), function (f) {
        return listRow('<b>' + esc(f.name) + '</b>' + (f.categoryId ? ' · ' + esc((byId(D.categories, f.categoryId) || {}).name || '') : ''),
          btn('fx-pro', 'Probezeit') + btn('btn-primary fx-off', 'Offiziell machen') + btn('fx-ed', 'Umbenennen') + btn('danger fx-del', 'Löschen'));
      }, function (item, f) {
        openBtn(item, '.fx-pro', 'probation', f); openBtn(item, '.fx-off', 'official', f); openBtn(item, '.fx-ed', 'edit', f);
        item.querySelector('.fx-del').onclick = function () { del(f); };
      });
    }
    function tabProbation(p) {
      p.innerHTML = '';
      listWithForms(p, D.factions.filter(function (f) { return f.status === 'probation'; }), function (f) {
        return listRow('<b>' + esc(f.name) + '</b> · ' + leaderText(f) + ' ' + statusChips(f),
          btn('btn-primary fx-off', 'Offiziell machen') + btn('fx-pro', 'Probezeit ändern') + btn('fx-ed', 'Bearbeiten') + btn('fx-dis', 'Auflösen') + btn('danger fx-del', 'Löschen'));
      }, function (item, f) {
        openBtn(item, '.fx-pro', 'probation', f); openBtn(item, '.fx-off', 'official', f); openBtn(item, '.fx-ed', 'edit', f);
        item.querySelector('.fx-dis').onclick = function () { dissolve(f); };
        item.querySelector('.fx-del').onclick = function () { del(f); };
      });
    }
    function tabActive(p) {
      p.innerHTML = '';
      listWithForms(p, D.factions.filter(function (f) { return f.status === 'active'; }), function (f) {
        var cats = '<select class="fx-cat" aria-label="Kategorie"><option value="">Ohne Kategorie</option>' + D.categories.map(function (k) {
          return '<option value="' + esc(k.id) + '"' + (f.categoryId === k.id ? ' selected' : '') + '>' + esc(k.name) + '</option>';
        }).join('') + '</select>';
        return listRow('<b>' + esc(f.name) + '</b> · ' + leaderText(f) + (f.location ? ' · ' + esc(f.location) : '') + ' ' + statusChips(f),
          cats + btn('fx-ed', 'Bearbeiten') + btn('fx-warn', 'Verwarnen') + btn('fx-dis', 'Auflösen') + btn('danger fx-del', 'Löschen'));
      }, function (item, f) {
        openBtn(item, '.fx-ed', 'edit', f);
        item.querySelector('.fx-cat').onchange = function (e) { run(function () { return API.post(F + '/' + f.id + '/category', { categoryId: e.target.value || null }); }, 'Kategorie gespeichert', true); };
        item.querySelector('.fx-warn').onclick = function () { tab = 'warns'; open = { kind: 'warn', id: f.id }; renderMain(); };
        item.querySelector('.fx-dis').onclick = function () { dissolve(f); };
        item.querySelector('.fx-del').onclick = function () { del(f); };
      });
    }

    function tabCats(p) {
      var max = D.categoryLimit, n = D.categories.length;
      p.innerHTML = '<p class="fx-note">' + n + ' von ' + max + ' Kategorien' + (D.boosted ? '' : ' · Ohne Server-Boost sind maximal ' + max + ' Kategorien möglich') + '</p>' +
        '<div class="fx-add">' + input('fx-cat-new', 'Name der Kategorie, z. B. Legal', 'maxlength="40"') + btn('btn-primary fx-cat-go', 'Kategorie erstellen') + '</div>' +
        '<div class="live-list fx-cats">' + (n ? D.categories.map(function (k) {
          var cnt = D.factions.filter(function (f) { return f.categoryId === k.id; }).length;
          return listRow('<b>' + esc(k.name) + '</b> · ' + cnt + ' Fraktion' + (cnt === 1 ? '' : 'en'),
            btn('fx-cat-ren', 'Umbenennen', 'data-id="' + esc(k.id) + '"') + btn('danger fx-cat-del', 'Löschen', 'data-id="' + esc(k.id) + '"'));
        }).join('') : empty('Noch keine Kategorien.')) + '</div>' +
        '<h4 class="fx-h">Fraktion zuordnen</h4><div class="fx-add">' +
        '<select class="fx-as-f"><option value="">Fraktion wählen</option>' + D.factions.filter(function (f) { return f.status !== 'free'; }).map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>'; }).join('') + '</select>' +
        '<select class="fx-as-c"><option value="">Ohne Kategorie</option>' + D.categories.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.name) + '</option>'; }).join('') + '</select>' +
        btn('btn-primary fx-as-go', 'Zuordnen') + '</div>';
      var add = function () {
        var i = p.querySelector('.fx-cat-new'); var v = i.value.trim(); if (!v) { say('Bitte einen Namen eingeben'); return; }
        run(function () { return API.post(F + '/categories', { name: v }); }, 'Kategorie erstellt', true);
      };
      p.querySelector('.fx-cat-go').onclick = add;
      p.querySelector('.fx-cat-new').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      p.querySelectorAll('.fx-cat-ren').forEach(function (b) { b.onclick = function () {
        var k = byId(D.categories, b.dataset.id); var v = window.prompt('Neuer Name der Kategorie', k ? k.name : ''); if (v === null || !v.trim()) return;
        run(function () { return API.patch(F + '/categories/' + b.dataset.id, { name: v.trim() }); }, 'Kategorie umbenannt', true);
      }; });
      p.querySelectorAll('.fx-cat-del').forEach(function (b) { b.onclick = function () {
        if (!confirm('Kategorie wirklich löschen? Die Fraktionen darin bleiben bestehen, haben dann aber keine Kategorie.')) return;
        run(function () { return API.del(F + '/categories/' + b.dataset.id); }, 'Kategorie gelöscht', true);
      }; });
      p.querySelector('.fx-as-go').onclick = function () {
        var f = p.querySelector('.fx-as-f').value; if (!f) { say('Bitte eine Fraktion wählen'); return; }
        run(function () { return API.post(F + '/' + f + '/category', { categoryId: p.querySelector('.fx-as-c').value || null }); }, 'Fraktion zugeordnet', true);
      };
    }

    function tabWarns(p) {
      var targets = D.factions.filter(function (f) { return f.status !== 'free'; });
      var pre = open && open.kind === 'warn' ? open.id : '';
      var nums = '<option value="">Automatisch</option>';
      for (var i = 1; i <= D.maxWarns; i++) nums += '<option value="' + i + '">' + i + ' von ' + D.maxWarns + '</option>';
      p.innerHTML = '<div class="fx-form fx-warnform">' +
        fld('Fraktion', '<select class="fx-w-f"><option value="">Fraktion wählen</option>' + targets.map(function (f) { return '<option value="' + esc(f.id) + '"' + (String(f.id) === String(pre) ? ' selected' : '') + '>' + esc(f.name) + '</option>'; }).join('') + '</select>') +
        fld('Warnnummer', '<select class="fx-w-n">' + nums + '</select>') +
        fld('Läuft ab nach (Tage, optional)', input('fx-w-d', 'z. B. 30', 'type="number" min="1" max="365" inputmode="numeric"')) +
        fld('Grund', '<textarea class="fx-w-r" maxlength="500" rows="3" placeholder="Was ist passiert?"></textarea>', 'fx-wide') +
        '<div class="action-row">' + btn('btn-primary fx-w-go', 'Verwarnen') + '</div></div>' +
        '<h4 class="fx-h">Verwarnungen</h4><div class="live-list fx-wl"></div>';
      p.querySelector('.fx-w-go').onclick = function () {
        var f = p.querySelector('.fx-w-f').value, reason = p.querySelector('.fx-w-r').value.trim();
        if (!f) { say('Bitte eine Fraktion wählen'); return; }
        if (!reason) { say('Bitte einen Grund angeben'); return; }
        var b = { reason: reason };
        var n = p.querySelector('.fx-w-n').value, d = p.querySelector('.fx-w-d').value.trim();
        if (n) b.number = Number(n); if (d) b.expiresDays = Number(d);
        run(function () { return API.post(F + '/' + f + '/warn', b); }, 'Verwarnung gespeichert', true);
      };
      var all = [];
      D.factions.forEach(function (f) { f.warns.forEach(function (w) { all.push({ w: w, f: f }); }); });
      all.sort(function (a, b) { return b.w.created_at - a.w.created_at; });
      var box = p.querySelector('.fx-wl');
      box.innerHTML = all.length ? all.map(function (x) {
        var w = x.w, st = w.status === 'revoked' ? chip('zurückgenommen', '') : w.active ? chip('aktiv', 'bad') : chip('abgelaufen', '');
        return listRow('<b>' + esc(x.f.name) + '</b> · Warnung ' + (w.number || '?') + '/' + D.maxWarns + ' ' + st + '<br><span class="fx-sub">' + esc(w.reason || '—') + ' · ' + dateOf(w.created_at) + (w.expires_at ? ' · läuft ab ' + dateOf(w.expires_at) : '') + '</span>',
          w.active ? btn('fx-w-rev', 'Zurücknehmen', 'data-id="' + esc(w.id) + '"') : '');
      }).join('') : empty('Noch keine Verwarnungen.');
      box.querySelectorAll('.fx-w-rev').forEach(function (b) { b.onclick = function () {
        if (!confirm('Verwarnung zurücknehmen?')) return;
        run(function () { return API.del(F + '/warns/' + b.dataset.id); }, 'Verwarnung zurückgenommen', true);
      }; });
    }

    /* ——— Ankündigung ——— */
    function renderAnn() {
      var el = body(annCard), dflt = D.config.announceChannelId || '';
      el.innerHTML = '<div class="fx-form">' + fld('Kanal *', chanSelect('fx-a-ch', dflt)) +
        fld('Titel (optional)', input('fx-a-t', 'z. B. Server-Neustart', 'maxlength="100"')) +
        fld('Inhalt *', '<textarea class="fx-a-x" maxlength="2000" rows="5" placeholder="Was soll die Fraktionen erreichen?"></textarea><span class="fx-count"><span class="fx-a-n">0</span>/2000</span>', 'fx-wide') +
        '<div class="action-row">' + btn('btn-primary fx-a-go', 'Senden') + '</div></div>' +
        '<h4 class="fx-h">Zuletzt gesendet</h4><div class="live-list fx-al">' + (D.announcements.length ? D.announcements.map(function (a) {
          var ch = (c.state.channels || []).filter(function (x) { return String(x.id) === String(a.channel_id); })[0];
          return listRow('<b>' + esc(a.title || 'Ankündigung') + '</b> ' + (a.ok ? chip('gesendet', 'ok') : chip('fehlgeschlagen', 'bad')) + '<br><span class="fx-sub">' + esc(a.text) + ' · ' + (ch ? '#' + esc(ch.name) + ' · ' : '') + dateOf(a.created_at) + '</span>', '');
        }).join('') : empty('Noch nichts gesendet.')) + '</div>';
      var x = el.querySelector('.fx-a-x'), n = el.querySelector('.fx-a-n');
      x.oninput = function () { n.textContent = x.value.length; };
      el.querySelector('.fx-a-go').onclick = function () {
        var b = { channelId: el.querySelector('.fx-a-ch').value, title: el.querySelector('.fx-a-t').value.trim(), text: x.value.trim() };
        if (!b.channelId) { say('Bitte einen Kanal wählen'); return; }
        if (!b.text) { say('Bitte einen Inhalt eingeben'); return; }
        run(function () { return API.post(F + '/announce', b); }, 'Ankündigung gesendet', true);
      };
    }

    /* ——— Embeds & Design ——— */
    function sample() {
      var d1 = dateOf(Date.now() + 7 * 864e5), d2 = dateOf(Date.now() + 30 * 864e5);
      var en = window.StafforaI18n && window.StafforaI18n.lang === 'en';
      var T = function (x) { return window.StafforaI18n && window.StafforaI18n.tr ? window.StafforaI18n.tr(x) : x; };
      var dur = function (n, d) { return en ? n + ' days (until ' + d + ')' : n + ' Tage (bis ' + d + ')'; };
      return { faction: T('Beispiel-Fraktion'), leader: '@' + T('Leitung'), leader2: '@' + (en ? 'Leader 2' : '2. Leitung'), invite: T('https://discord.gg/beispiel'), location: T('Stadtmitte'), category: 'Legal',
        buildProtection: dur(7, d1), testPhase: T('Ja'), probation: dur(30, d2), reason: T('Beispiel-Grund'), by: '@Team', warn: '1/3', expires: d1, title: T('Beispiel-Titel'), text: T('Beispiel-Text der Ankündigung.') };
    }
    function fill(t, ctx) {
      return String(t || '').split('\n').map(function (line) {
        var emptyVar = false;
        var out = line.replace(/\{([A-Za-z0-9_]+)\}/g, function (all, k) {
          if (!Object.prototype.hasOwnProperty.call(ctx, k)) return all;
          if (ctx[k] === '' || ctx[k] == null) { emptyVar = true; return ''; }
          return ctx[k];
        });
        return emptyVar ? null : out;
      }).filter(function (l) { return l !== null; }).join('\n').trim();
    }
    function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
    function preview() {
      var t = tpl[tplType], ctx = sample(), col = /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#8b5cf6';
      var box = body(embCard).querySelector('.fx-embed');
      box.style.borderLeftColor = col;
      box.innerHTML = '<div class="fx-et">' + md(fill(t.title, ctx)) + '</div><div class="fx-ed">' + md(fill(t.description, ctx)) + '</div>' + (t.note ? '<div class="fx-en">' + md(fill(t.note, ctx)) + '</div>' : '');
    }
    function renderEmb() {
      var el = body(embCard), t = tpl[tplType], vars = (D.embedTypes[tplType] || {}).vars || [];
      var autoDesc = tplType === 'list';
      el.innerHTML = '<div class="fx-form">' +
        fld('Vorlage', '<select class="fx-e-type">' + Object.keys(D.embedTypes).map(function (k) { return '<option value="' + k + '"' + (k === tplType ? ' selected' : '') + '>' + esc(D.embedTypes[k].label) + '</option>'; }).join('') + '</select>') +
        fld('Farbe', '<div class="fx-color"><input type="color" class="fx-e-col" value="' + esc(t.color) + '" aria-label="Farbe wählen"><input class="fx-e-hex" value="' + esc(t.color) + '" spellcheck="false" autocomplete="off" aria-label="Farbe als Hex-Wert"></div>') +
        fld('Titel', input('fx-e-t', '', 'maxlength="240" value="' + esc(t.title) + '"'), 'fx-wide') +
        (autoDesc ? '<p class="fx-note fx-wide">Der Inhalt der Liste entsteht automatisch aus den Fraktionen, nach Kategorien geordnet.</p>' :
          fld('Text', '<textarea class="fx-e-d" rows="8" maxlength="3000">' + esc(t.description) + '</textarea>', 'fx-wide')) +
        fld('Fußzeile (optional)', input('fx-e-n', '', 'maxlength="300" value="' + esc(t.note) + '"'), 'fx-wide') +
        (vars.length ? '<div class="fx-vars fx-wide"><span class="fx-lab">Platzhalter</span>' + vars.map(function (v) { return '<button type="button" class="fx-var" data-v="' + v + '">{' + v + '}</button>'; }).join('') + '</div>' : '') +
        '</div><div class="fx-embed" aria-label="Vorschau"></div>' +
        '<div class="action-row">' + btn('btn-primary fx-e-save', 'Vorlagen speichern') + btn('fx-e-reset', 'Standard wiederherstellen') +
        '<select class="fx-e-ch" aria-label="Kanal für den Test">' + c.channelOptions(D.config.announceChannelId || '', 'text') + '</select>' + btn('fx-e-test', 'Test senden') + '</div>';
      var q = function (s) { return el.querySelector(s); };
      var upd = function () {
        tplDirty = true;
        t.title = q('.fx-e-t').value; t.note = q('.fx-e-n').value; if (q('.fx-e-d')) t.description = q('.fx-e-d').value;
        var h = q('.fx-e-hex').value.trim(); if (/^[0-9a-f]{6}$/i.test(h)) { h = '#' + h; q('.fx-e-hex').value = h; }
        if (/^#[0-9a-f]{6}$/i.test(h)) { t.color = h.toLowerCase(); q('.fx-e-col').value = t.color; }
        preview();
      };
      ['.fx-e-t', '.fx-e-n', '.fx-e-d', '.fx-e-hex'].forEach(function (s) { if (q(s)) q(s).oninput = upd; });
      q('.fx-e-col').oninput = function () { q('.fx-e-hex').value = q('.fx-e-col').value; upd(); };
      q('.fx-e-type').onchange = function () { tplType = q('.fx-e-type').value; renderEmb(); };
      el.querySelectorAll('.fx-var').forEach(function (b) { b.onclick = function () {
        var target = q('.fx-e-d') || q('.fx-e-t'); var s = target.selectionStart == null ? target.value.length : target.selectionStart;
        target.value = target.value.slice(0, s) + '{' + b.dataset.v + '}' + target.value.slice(target.selectionEnd == null ? s : target.selectionEnd);
        target.focus(); upd();
      }; });
      q('.fx-e-reset').onclick = function () { var d = D.defaults[tplType]; tpl[tplType] = { title: d.title, description: d.description, color: d.color, note: d.note }; tplDirty = true; renderEmb(); say('Standard geladen – zum Übernehmen speichern'); };
      q('.fx-e-save').onclick = function () { run(function () { return API.put(F + '/embeds', { templates: tpl }).then(function (r) { tplDirty = false; return r; }); }, 'Vorlagen gespeichert', true); };
      q('.fx-e-test').onclick = function () {
        var ch = q('.fx-e-ch').value; if (!ch) { say('Bitte einen Kanal für den Test wählen'); return; }
        API.put(F + '/embeds', { templates: tpl }).then(function () { return API.post(F + '/embeds/test', { type: tplType, channelId: ch }); })
          .then(function () { tplDirty = false; say('Test gesendet (Vorlagen gespeichert)'); }).catch(function (e) { say(e.message); });
      };
      preview();
    }

    /* ——— Einstellungen ——— */
    function chips(host, ids, onChange) {
      var draw = function () {
        host.querySelector('.fx-chips').innerHTML = ids.length ? ids.map(function (id) { return '<span class="fx-chip">' + esc(roleName(id)) + '<button type="button" data-id="' + esc(id) + '" aria-label="Entfernen">×</button></span>'; }).join('') : '<span class="fx-sub">Keine Rolle gewählt</span>';
        host.querySelectorAll('.fx-chip button').forEach(function (b) { b.onclick = function () { ids.splice(ids.indexOf(b.dataset.id), 1); draw(); onChange(); }; });
      };
      host.querySelector('select').onchange = function (e) { var v = e.target.value; if (v && ids.indexOf(v) < 0) { ids.push(v); draw(); onChange(); } e.target.value = ''; };
      draw();
    }
    var roleSel = function () { return '<select aria-label="Rolle hinzufügen"><option value="">Rolle hinzufügen …</option>' + (c.state.roles || []).filter(function (r) { return r.name !== '@everyone'; }).map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>'; }).join('') + '</select><div class="fx-chips"></div>'; };
    function renderCfg() {
      var el = body(cfgCard), cfg = D.config;
      var leaders = cfg.leaderRoleIds.slice(), pings = cfg.announcePingRoleIds.slice();
      el.innerHTML = '<div class="fx-form">' +
        '<div class="fx-f fx-lead"><span class="fx-lab">Fraktionsleitung-Rolle</span>' + roleSel() + '<span class="fx-sub">Leitungen bekommen diese Rolle bei Probezeit/Offiziell und verlieren sie, wenn sie keine Fraktion mehr leiten. Die Bot-Rolle muss höher stehen.</span></div>' +
        '<div class="fx-f fx-ping"><span class="fx-lab">Ping-Rollen bei Ankündigungen</span>' + roleSel() + '</div>' +
        fld('Warn-Limit', input('fx-c-max', '', 'type="number" min="1" max="10" inputmode="numeric" value="' + D.maxWarns + '"')) +
        '<label class="fx-check fx-wide"><input type="checkbox" class="fx-c-auto"' + (cfg.autoRemove ? ' checked' : '') + '> Fraktion beim Erreichen des Warn-Limits automatisch entfernen</label>' +
        '<div class="action-row">' + btn('btn-primary fx-c-save', 'Einstellungen speichern') + btn('fx-c-list', 'Fraktionsliste neu zeichnen') + '</div></div>';
      chips(el.querySelector('.fx-lead'), leaders, function () {});
      chips(el.querySelector('.fx-ping'), pings, function () {});
      el.querySelector('.fx-c-save').onclick = function () {
        run(function () { return API.put(F + '/config', { leaderRoleIds: leaders, announcePingRoleIds: pings, maxWarns: Number(el.querySelector('.fx-c-max').value), autoRemove: el.querySelector('.fx-c-auto').checked }); }, 'Einstellungen gespeichert', true);
      };
      el.querySelector('.fx-c-list').onclick = function () {
        API.post(F + '/list/refresh', {}).then(function (r) { say(r && r.refreshed ? 'Fraktionsliste aktualisiert' : 'Es gibt noch keine Fraktionsliste im Kanal (Panel senden)'); }).catch(function (e) { say(e.message); });
      };
    }

    /* ——— Berechtigungen ——— */
    function renderPerm() {
      var el = body(permCard), kind = permTab, map = perms[kind];
      var ids = Object.keys(map);
      el.innerHTML = '<div class="seg fx-tabs"><button type="button" class="seg-btn' + (kind === 'users' ? ' on' : '') + '" data-pt="users">Personen</button><button type="button" class="seg-btn' + (kind === 'roles' ? ' on' : '') + '" data-pt="roles">Rollen</button></div>' +
        '<div class="fx-add fx-perm-add">' + (kind === 'users' ? pick('pu', 'Person hinzufügen') + btn('btn-primary fx-p-add', 'Hinzufügen') :
          '<select class="fx-p-role"><option value="">Rolle wählen</option>' + (c.state.roles || []).filter(function (r) { return r.name !== '@everyone'; }).map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>'; }).join('') + '</select>' + btn('btn-primary fx-p-add', 'Hinzufügen')) + '</div>' +
        '<h4 class="fx-h">Bestehende Berechtigungen (' + ids.length + ')</h4><div class="live-list fx-pl">' + (ids.length ? ids.map(function (id) {
          var nm = kind === 'users' ? who(id, names[id]) : esc(roleName(id));
          return '<div class="live-row fx-prow" data-id="' + esc(id) + '"><span><b>' + nm + '</b></span><span class="fx-perms">' + D.permissionList.map(function (p) {
            return '<label class="fx-check"><input type="checkbox" data-k="' + p.key + '"' + (map[id].indexOf(p.key) >= 0 ? ' checked' : '') + '> ' + esc(p.label) + '</label>';
          }).join('') + '</span><span class="lr-actions">' + btn('danger fx-p-del', 'Entfernen') + '</span></div>';
        }).join('') : empty('Noch keine Berechtigungen vergeben.')) + '</div>' +
        '<div class="action-row">' + btn('btn-primary fx-p-save', 'Berechtigungen speichern') + '</div>';
      el.querySelectorAll('[data-pt]').forEach(function (b) { b.onclick = function () { permTab = b.dataset.pt; renderPerm(); }; });
      var getUser = kind === 'users' ? wirePicks(el.querySelector('.fx-perm-add')).pu : null;
      el.querySelector('.fx-p-add').onclick = function () {
        var id = kind === 'users' ? getUser() : el.querySelector('.fx-p-role').value;
        if (!id) { say(kind === 'users' ? 'Bitte eine Person suchen und auswählen' : 'Bitte eine Rolle wählen'); return; }
        permDirty = true;
        if (!map[id]) map[id] = ['view'];
        if (kind === 'users') { var s = el.querySelector('.mp-sel'); if (s && s.value === id && s.selectedOptions[0]) names[id] = s.selectedOptions[0].textContent.replace(/\s*\(@.*\)$/, ''); }
        renderPerm();
      };
      el.querySelectorAll('.fx-prow').forEach(function (r) {
        var id = r.dataset.id;
        r.querySelectorAll('input[data-k]').forEach(function (cb) { cb.onchange = function () { permDirty = true; map[id] = [].map.call(r.querySelectorAll('input[data-k]:checked'), function (x) { return x.dataset.k; }); }; });
        r.querySelector('.fx-p-del').onclick = function () { permDirty = true; delete map[id]; renderPerm(); };
      });
      el.querySelector('.fx-p-save').onclick = function () { run(function () { return API.put(F + '/permissions', perms).then(function (r) { permDirty = false; return r; }); }, 'Berechtigungen gespeichert', true); };
    }

    load();
  }

  window.StafforaFactions = { mount: mount };
})();
