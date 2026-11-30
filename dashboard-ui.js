/* Staffora Dashboard – Oberfläche (Navigation, Tastatur, Karten, Einrichtungsstand)
   Die Datenlogik bleibt in dashboard.js. Diese Datei fasst nur das Aussehen und
   das Verhalten der Bedienelemente an. Fehlt sie, funktioniert das Dashboard weiter. */
(function () {
  'use strict';
  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };
  var renderStamp = 0; /* wann die aktuelle Seite zuletzt neu aufgebaut wurde */

  /* ---------- Navigation, Status-Popover, Tastatur ---------- */
  function setNav(open) {
    doc.body.classList.toggle('nav-open', open);
    var b = $('menuBtn'); if (b) b.setAttribute('aria-expanded', String(open));
  }
  function openPicker() {
    var sp = $('serverPicker'); if (!sp) return;
    sp.classList.add('open'); setNav(false);
    var si = $('serverSearch'); if (si) window.setTimeout(function () { si.focus(); }, 30);
  }
  function focusSearch() {
    var gs = $('globalSearch'); if (!gs) return;
    setSidebarCollapsed(false); setNav(true); gs.focus(); gs.select();
  }
  /* Seitenleiste auf Desktop einklappen (nur Symbole); die Wahl bleibt gespeichert */
  function setSidebarCollapsed(on, save) {
    doc.body.classList.toggle('sb-collapsed', !!on);
    var b = $('sbCollapse');
    if (b) {
      b.setAttribute('aria-pressed', String(!!on));
      var t = on ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen';
      b.setAttribute('aria-label', t); b.title = t;
    }
    if (save !== false) store.set('staffora_sb_collapsed', on ? '1' : '0');
  }
  function closeUserMenu() {
    var b = $('userBtn'), p = $('userPop');
    if (p) p.hidden = true;
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  /* Info-Sprechblasen (i): erscheinen nur bei Hover/Fokus und werden bei Bedarf nach links geschoben, damit sie nie über den Rand ragen */
  function placeTip(ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('.info') : null;
    if (!el) return;
    var w = parseFloat(window.getComputedStyle(el, '::after').width) || 0;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--tip-x', Math.min(0, Math.round(window.innerWidth - 12 - (r.left + w))) + 'px');
  }
  doc.addEventListener('mouseover', placeTip);
  doc.addEventListener('focusin', placeTip);
  function bindShell() {
    var mb = $('menuBtn'); if (mb) mb.addEventListener('click', function () { setNav(!doc.body.classList.contains('nav-open')); });
    var sc = $('scrim'); if (sc) sc.addEventListener('click', function () { setNav(false); });
    var back = $('allServers'); if (back) back.addEventListener('click', openPicker);

    /* Seitenleiste einklappen */
    var sbc = $('sbCollapse');
    if (sbc) sbc.addEventListener('click', function () { setSidebarCollapsed(!doc.body.classList.contains('sb-collapsed')); });
    setSidebarCollapsed(store.get('staffora_sb_collapsed') === '1', false);

    /* Profilmenü */
    var ub = $('userBtn'), up = $('userPop');
    if (ub && up) {
      ub.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = up.hidden;
        up.hidden = !open; ub.setAttribute('aria-expanded', String(open));
        if (open) { var first = up.querySelector('.up-item:not([hidden])'); if (first) first.focus(); }
      });
      doc.addEventListener('click', function (e) { if (!up.hidden && !up.contains(e.target)) closeUserMenu(); });
      up.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(up.querySelectorAll('.up-item:not([hidden])'));
        var i = items.indexOf(doc.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
      });
    }

    /* Status-Popover */
    var pill = $('statusPill'), pop = $('statusPop');
    if (pill && pop) {
      var close = function () { pop.hidden = true; pill.setAttribute('aria-expanded', 'false'); };
      pill.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = pop.hidden;
        pop.hidden = !open; pill.setAttribute('aria-expanded', String(open));
      });
      doc.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) close(); });
      doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    }

    /* Serverwahl und Drawer: Klick neben das Fenster schließt */
    var sp = $('serverPicker');
    if (sp) sp.addEventListener('mousedown', function (e) { if (e.target === sp) sp.classList.remove('open'); });
    var dr = $('drawer');
    if (dr) dr.addEventListener('mousedown', function (e) { if (e.target === dr) dr.classList.remove('open'); });

    doc.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
      if (e.key === 'Escape') {
        setNav(false);
        if (!$('userPop') || !$('userPop').hidden) { closeUserMenu(); var ub2 = $('userBtn'); if (ub2) ub2.focus(); }
        if (sp) sp.classList.remove('open');
        if (dr) dr.classList.remove('open');
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); focusSearch(); return; }
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) { e.preventDefault(); focusSearch(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
        var sb = $('saveAll');
        if (sb) { e.preventDefault(); sb.click(); }
      }
    });
  }

  /* ---------- Sticky-Kopf verdichten ---------- */
  var ticking = false;
  function updateStuck() {
    ticking = false;
    var h = doc.querySelector('.settings-heading');
    if (!h) return;
    var top = parseFloat(window.getComputedStyle(h).top) || 0;
    h.classList.toggle('is-stuck', h.getBoundingClientRect().top <= top + 1 && window.scrollY > 40);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(updateStuck); } }, { passive: true });

  /* ---------- Karten: einklappen, Sprungleiste, Werkzeuge ---------- */
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function cardKey(card) {
    var h = card.querySelector('.card-head h3');
    return (window.dashState && window.dashState.currentCat || '') + '|' + (h ? h.textContent.replace(/\s+/g, ' ').trim() : '');
  }
  function collapsedSet() {
    try { return new Set(JSON.parse(store.get('staffora_collapsed') || '[]')); } catch (e) { return new Set(); }
  }
  function saveCollapsed(set) { store.set('staffora_collapsed', JSON.stringify(Array.from(set).slice(-200))); }
  function setCollapsed(card, on, animate) {
    card.classList.toggle('is-collapsed', on);
    var b = card.querySelector('.card-toggle');
    if (b) { b.setAttribute('aria-expanded', String(!on)); b.setAttribute('aria-label', on ? 'Karte aufklappen' : 'Karte einklappen'); }
    if (animate && !on && !reduced) {
      card.classList.remove('just-opened'); void card.offsetWidth; card.classList.add('just-opened');
      window.setTimeout(function () { card.classList.remove('just-opened'); }, 320);
    }
  }
  function enhanceCards() {
    var panel = $('settingsPanel'); if (!panel) return;
    return; /* Karten bleiben immer offen: weniger Knöpfe, keine versteckten Einstellungen */
    var set = collapsedSet();
    panel.querySelectorAll('.settings-card').forEach(function (card) {
      var head = card.querySelector('.card-head');
      if (!head || card.dataset.enh === '1' || card.classList.contains('home-tile')) return;
      if (!card.querySelector('.card-body')) return;
      card.dataset.enh = '1';
      var t = doc.createElement('button');
      t.type = 'button'; t.className = 'card-toggle'; t.innerHTML = CHEV;
      var h3 = head.querySelector('h3'); if (h3) h3.id = h3.id || ('ch' + Math.random().toString(36).slice(2, 8));
      head.appendChild(t);
      setCollapsed(card, set.has(cardKey(card)));
      var toggle = function () {
        var on = !card.classList.contains('is-collapsed');
        setCollapsed(card, on, true);
        var s2 = collapsedSet(); var k = cardKey(card);
        if (on) s2.add(k); else s2.delete(k);
        saveCollapsed(s2);
      };
      t.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
      head.addEventListener('click', function (e) {
        if (e.target.closest('button, a, input, select, textarea, label')) return;
        toggle();
      });
    });
  }

  /* Der Platz hinter dem Seitenkopf: Modul-Hinweis, Einrichtungsstand, dann die Sprungleiste */
  function anchorAfterHeading(panel) {
    var heading = panel.querySelector('.settings-heading');
    if (!heading) return null;
    var a = heading;
    var mb = panel.querySelector('.mod-banner'); if (mb) a = mb;
    var sc = panel.querySelector('.setup-card'); if (sc) a = sc;
    return a;
  }
  function buildIndex() {
    var panel = $('settingsPanel'); if (!panel) return;
    var old = panel.querySelector('.card-index'); if (old) old.remove();
    return; /* Sprungleiste entfernt (zu viele Knöpfe) */
    var grid = panel.querySelector('.settings-grid');
    var heading = panel.querySelector('.settings-heading');
    if (!grid || !heading || (window.dashState && window.dashState.currentCat === 'home')) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.settings-card')).filter(function (c) { return c.querySelector('.card-head h3') && !c.classList.contains('is-redundant'); });
    var hasSel = !!panel.querySelector('select[data-key], .role-btn');
    if (cards.length < 1) return;
    var bar = doc.createElement('nav');
    bar.className = 'card-index'; bar.setAttribute('aria-label', 'Auf dieser Seite');
    if (cards.length >= 3) {
      cards.forEach(function (c) {
        var h3 = c.querySelector('.card-head h3');
        var b = doc.createElement('button'); b.type = 'button';
        b.textContent = h3.firstChild ? h3.firstChild.textContent.trim() || h3.textContent.trim() : h3.textContent.trim();
        b.addEventListener('click', function () {
          setCollapsed(c, false, true);
          c.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          c.classList.remove('is-jump'); void c.offsetWidth; c.classList.add('is-jump');
        });
        bar.appendChild(b);
      });
    }
    var tools = doc.createElement('span'); tools.className = 'ci-tools';
    if (cards.length >= 3) {
      var all = doc.createElement('button'); all.type = 'button'; all.textContent = 'Alle zuklappen';
      all.addEventListener('click', function () {
        var anyOpen = cards.some(function (c) { return !c.classList.contains('is-collapsed'); });
        var s2 = collapsedSet();
        cards.forEach(function (c) { setCollapsed(c, anyOpen, true); var k = cardKey(c); if (anyOpen) s2.add(k); else s2.delete(k); });
        saveCollapsed(s2);
        all.textContent = anyOpen ? 'Alle aufklappen' : 'Alle zuklappen';
      });
      tools.appendChild(all);
    }
    if (hasSel && typeof window.refreshDiscordData === 'function') {
      var rd = doc.createElement('button'); rd.type = 'button';
      rd.textContent = 'Kanäle und Rollen neu laden';
      rd.title = 'Lädt Kanäle und Rollen von Discord neu. Deine Eingaben bleiben erhalten.';
      rd.addEventListener('click', function () { window.refreshDiscordData(); });
      tools.appendChild(rd);
    }
    if (tools.children.length) bar.appendChild(tools);
    if (!bar.children.length) return;
    anchorAfterHeading(panel).insertAdjacentElement('afterend', bar);
  }

  /* ---------- Einrichtungsstand: wie viele Auswahlfelder der Seite sind gesetzt ---------- */
  function setupFields(panel) {
    var out = [];
    var skip = '.live-block, .file-upload-block, .rc-root, .structured-form, .home-wide';
    panel.querySelectorAll('.settings-grid select[data-key], .settings-grid .role-btn[data-key]').forEach(function (el) {
      if (!el.getAttribute('data-key')) return;
      if (el.closest(skip)) return;
      if (el.tagName === 'SELECT') {
        if (!el.options.length || el.options[0].value !== '') return; /* An/Aus und feste Auswahl zählen nicht */
        out.push(el.value !== '');
      } else {
        out.push(el.classList.contains('has-value'));
      }
    });
    return out;
  }
  function updateSetup() {
    var panel = $('settingsPanel'); if (!panel) return;
    var oldCard = panel.querySelector('.setup-card'); if (oldCard) oldCard.remove();
    return; /* Einrichtungsbalken entfernt */
    var cat = window.dashState && window.dashState.currentCat;
    var card = panel.querySelector('.setup-card');
    var heading = panel.querySelector('.settings-heading');
    if (!heading || cat === 'home' || cat === 'module') { if (card) card.remove(); return; }
    var f = setupFields(panel);
    if (f.length < 2) { if (card) card.remove(); return; }
    var done = f.filter(Boolean).length, total = f.length;
    if (!card) {
      card = doc.createElement('div');
      card.className = 'setup-card';
      card.innerHTML = '<div class="sc-top"><b>Einrichtung</b><span class="sc-count"></span></div><div class="sc-bar" role="progressbar" aria-label="Einrichtung" aria-valuemin="0"><i></i></div>';
      var mb = panel.querySelector('.mod-banner');
      (mb || heading).insertAdjacentElement('afterend', card);
      var bar0 = card.querySelector('.sc-bar i');
      if (bar0) { bar0.style.width = '0%'; void bar0.offsetWidth; }
    }
    var pct = Math.round(done / total * 100);
    card.classList.toggle('is-done', done === total);
    card.querySelector('.sc-count').textContent = done === total ? 'Alles gesetzt (' + total + ' von ' + total + ')' : done + ' von ' + total + ' Auswahlfeldern gesetzt';
    var bar = card.querySelector('.sc-bar');
    bar.setAttribute('aria-valuemax', String(total)); bar.setAttribute('aria-valuenow', String(done));
    card.querySelector('.sc-bar i').style.width = pct + '%';
  }
  var setupTimer = 0;
  function scheduleSetup() {
    window.clearTimeout(setupTimer);
    setupTimer = window.setTimeout(function () { try { updateSetup(); } catch (e) {} }, 160);
  }

  /* ---------- Zahlen der Übersicht zählen beim Öffnen hoch ---------- */
  function countUp() {
    if (reduced) return;
    if (Date.now() - renderStamp > 1500) return; /* nur beim Öffnen der Seite, nicht bei der Minuten-Aktualisierung */
    doc.querySelectorAll('.home-tile').forEach(function (t) {
      var lab = t.querySelector('.ht-label'), val = t.querySelector('.ht-value');
      if (!lab || !val || val.dataset.cu) return;
      val.dataset.cu = '1';
      if (!/^(Module aktiv|Hinweise)$/.test(lab.textContent.trim())) return;
      var m = /^(\d+)(.*)$/.exec(val.textContent.trim());
      if (!m) return;
      var end = parseInt(m[1], 10), rest = m[2];
      if (!(end > 0)) return;
      var t0 = 0, dur = 750;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        val.textContent = Math.round(end * e) + rest;
        if (p < 1) requestAnimationFrame(step);
      };
      val.textContent = '0' + rest;
      requestAnimationFrame(step);
    });
  }

  /* ---------- Auswahlmenüs, Zahlenfelder, Farbfelder ----------
     Das echte <select>/<input> bleibt im Dokument (unsichtbar) und behält Wert und Ereignisse.
     Die Oberfläche davor schreibt nur den Wert zurück und löst input/change aus. */
  var ssId = 0, ssCur = null;
  var SS_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var SS_CHEV = '<svg class="ss-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var SS_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }
  function rowLabel(el) {
    var row = el.closest ? el.closest('.setting-row') : null;
    var sp = row && row.querySelector('span');
    if (!sp) return el.getAttribute('data-label') || '';
    var b = sp.firstChild;
    return (b && b.nodeType === 3 ? b.nodeValue : sp.textContent).trim();
  }
  function ssPaint(wrap) {
    var sel = wrap._sel, btn = wrap._btn, o = sel.options[sel.selectedIndex];
    var txt = o ? o.textContent.trim() : '';
    var empty = !o || o.value === '';
    btn.querySelector('.ss-val').textContent = (empty && (!txt || txt === '—')) ? 'Auswählen' : txt;
    btn.classList.toggle('is-empty', empty);
    btn.disabled = !!sel.disabled;
    var lab = rowLabel(sel);
    btn.setAttribute('aria-label', (lab ? lab + ': ' : '') + (empty ? 'nicht gewählt' : txt));
  }
  function ssClose(focusBtn) {
    var c = ssCur; if (!c) return;
    ssCur = null;
    c.pop.remove(); c.wrap.classList.remove('is-open');
    c.btn.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', c.onDown, true);
    doc.removeEventListener('scroll', c.onScroll, true);
    window.removeEventListener('resize', c.onResize);
    if (focusBtn) c.btn.focus();
  }
  function ssPlace(c) {
    var r = c.btn.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var w = Math.min(Math.max(r.width, 240), vw - 16);
    var left = Math.min(Math.max(8, r.left), vw - w - 8);
    var below = vh - r.bottom - 12, above = r.top - 12;
    var up = below < 220 && above > below;
    var maxH = Math.max(140, Math.min(340, up ? above : below));
    c.pop.style.cssText = 'left:' + left + 'px;width:' + w + 'px;max-height:' + maxH + 'px;' +
      (up ? 'bottom:' + (vh - r.top + 6) + 'px;top:auto' : 'top:' + (r.bottom + 6) + 'px;bottom:auto');
    c.pop.classList.toggle('is-up', up);
  }
  function ssOpen(wrap) {
    ssClose();
    var sel = wrap._sel, btn = wrap._btn;
    if (sel.disabled) return;
    var items = [], i, o, g = '', n = 0;
    for (i = 0; i < sel.options.length; i++) {
      o = sel.options[i];
      var grp = o.parentNode && o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : '';
      items.push({ idx: i, value: o.value, text: o.textContent.trim(), group: grp, off: o.disabled });
    }
    var many = items.length > 8;
    var pop = doc.createElement('div');
    pop.className = 'ss-pop'; pop.id = 'ssPop' + (++ssId);
    pop.innerHTML = (many ? '<div class="ss-search">' + SS_SEARCH + '<input type="text" autocomplete="off" spellcheck="false" placeholder="Suchen …" aria-label="Optionen durchsuchen"></div>' : '') +
      '<ul class="ss-list" role="listbox" tabindex="-1" aria-label="' + (rowLabel(sel) || 'Auswahl').replace(/"/g, '') + '"></ul><div class="ss-none" hidden>Nichts gefunden</div>';
    var list = pop.querySelector('.ss-list'), none = pop.querySelector('.ss-none'), search = pop.querySelector('input');
    var c = { wrap: wrap, sel: sel, btn: btn, pop: pop, active: -1, shown: [], typed: '', typedAt: 0 };
    c.onDown = function (e) { if (!pop.contains(e.target) && !wrap.contains(e.target)) ssClose(false); };
    c.onScroll = function (e) { if (!pop.contains(e.target)) ssClose(false); };
    c.onResize = function () { ssClose(false); };
    function setActive(k, scroll) {
      var els = list.querySelectorAll('[role=option]');
      if (c.active >= 0 && els[c.active]) els[c.active].classList.remove('is-active');
      c.active = Math.max(0, Math.min(els.length - 1, k));
      var el = els[c.active];
      if (el) { el.classList.add('is-active'); (search || list).setAttribute('aria-activedescendant', el.id); if (scroll !== false) el.scrollIntoView({ block: 'nearest' }); }
    }
    function paintList(q) {
      q = (q || '').toLowerCase();
      var html = '', last = null, cnt = 0, selIdx = -1;
      c.shown = items.filter(function (it) { return !q || it.text.toLowerCase().indexOf(q) >= 0; });
      c.shown.forEach(function (it, k) {
        if (it.group !== last) { last = it.group; if (it.group) html += '<li role="presentation" class="ss-group">' + escapeText(it.group) + '</li>'; }
        var on = it.idx === sel.selectedIndex; if (on) selIdx = k;
        var empty = it.value === '';
        html += '<li role="option" id="' + pop.id + '-' + k + '" data-k="' + k + '" aria-selected="' + on + '"' + (it.off ? ' aria-disabled="true"' : '') +
          ' class="ss-opt' + (on ? ' is-on' : '') + (empty ? ' is-empty' : '') + '"><span>' + escapeText(empty && it.text === '—' ? 'Nicht gesetzt' : it.text) + '</span>' + (on ? SS_CHECK : '') + '</li>';
        cnt++;
      });
      list.innerHTML = html; none.hidden = cnt > 0; list.hidden = cnt === 0;
      c.active = -1; if (cnt) setActive(selIdx >= 0 ? selIdx : 0);
    }
    function choose(k) {
      var it = c.shown[k]; if (!it || it.off) return;
      var changed = sel.selectedIndex !== it.idx;
      sel.selectedIndex = it.idx;
      ssPaint(wrap); ssClose(true);
      if (changed) { fire(sel, 'input'); fire(sel, 'change'); }
    }
    pop.addEventListener('pointerdown', function (e) { if (e.target !== search) e.preventDefault(); });
    pop.addEventListener('click', function (e) { var li = e.target.closest && e.target.closest('[role=option]'); if (li) choose(+li.getAttribute('data-k')); });
    pop.addEventListener('pointermove', function (e) { var li = e.target.closest && e.target.closest('[role=option]'); if (li && +li.getAttribute('data-k') !== c.active) setActive(+li.getAttribute('data-k'), false); });
    pop.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); ssClose(true); }
      else if (k === 'Tab') { ssClose(true); }
      else if (k === 'ArrowDown') { e.preventDefault(); setActive(c.active + 1); }
      else if (k === 'ArrowUp') { e.preventDefault(); setActive(c.active - 1); }
      else if (k === 'Home' && !search) { e.preventDefault(); setActive(0); }
      else if (k === 'End' && !search) { e.preventDefault(); setActive(1e6); }
      else if (k === 'PageDown') { e.preventDefault(); setActive(c.active + 8); }
      else if (k === 'PageUp') { e.preventDefault(); setActive(c.active - 8); }
      else if (k === 'Enter') { e.preventDefault(); choose(c.active); }
      else if (!search && k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var now = Date.now(); c.typed = (now - c.typedAt > 700 ? '' : c.typed) + k.toLowerCase(); c.typedAt = now;
        for (var j = 0; j < c.shown.length; j++) if (c.shown[j].text.toLowerCase().indexOf(c.typed) === 0) { setActive(j); break; }
      }
    });
    if (search) search.addEventListener('input', function () { paintList(search.value); });
    doc.body.appendChild(pop);
    ssCur = c; wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', pop.id);
    paintList('');
    ssPlace(c);
    doc.addEventListener('pointerdown', c.onDown, true); doc.addEventListener('scroll', c.onScroll, true); window.addEventListener('resize', c.onResize);
    (search || list).focus({ preventScroll: true });
    var a = list.querySelector('.is-active'); if (a) a.scrollIntoView({ block: 'nearest' });
  }
  function escapeText(t) { return String(t).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function enhanceSelect(sel) {
    if (sel._ss) { ssPaint(sel._ss); return; }
    var wrap = doc.createElement('div'); wrap.className = 'ss';
    var btn = doc.createElement('button');
    btn.type = 'button'; btn.className = 'ss-btn';
    btn.setAttribute('role', 'combobox'); btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="ss-val"></span>' + SS_CHEV;
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn); wrap.appendChild(sel);
    wrap._sel = sel; wrap._btn = btn; sel._ss = wrap;
    sel.classList.add('ss-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    btn.addEventListener('click', function (e) { e.preventDefault(); if (ssCur && ssCur.wrap === wrap) ssClose(false); else ssOpen(wrap); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ssOpen(wrap); }
    });
    ssPaint(wrap);
  }

  var NUM_LABEL = /(Tage|Stunden|Minuten|Sekunden|Limit|Fenster|Punkte|XP|Level|Cooldown|Max|Min|Anzahl|Warns|Dauer|Zeitzone)/;
  function stepNum(inp, delta, neg) {
    var cur = parseInt(inp.value !== '' ? inp.value : inp.getAttribute('placeholder'), 10);
    var n = (isNaN(cur) ? 0 : cur) + delta;
    if (!neg && n < 0) n = 0;
    if (String(n) === inp.value) return;
    inp.value = String(n);
    inp.setAttribute('aria-valuenow', String(n));
    fire(inp, 'input');
  }
  function enhanceNumber(inp) {
    if (inp._st) return;
    var lab = inp.getAttribute('data-label') || '';
    var v = String(inp.value !== '' ? inp.value : (inp.getAttribute('placeholder') || '')).trim();
    if (!NUM_LABEL.test(lab) || !/^-?\d{1,7}$/.test(v)) return;
    var neg = /^-/.test(v) || /Zeitzone|Feedback/.test(lab);
    var wrap = doc.createElement('div'); wrap.className = 'nstep';
    var minus = doc.createElement('button'), plus = doc.createElement('button');
    [minus, plus].forEach(function (b, k) {
      b.type = 'button'; b.className = 'nstep-b'; b.tabIndex = -1;
      b.setAttribute('aria-label', (k ? 'Erhöhen' : 'Verringern') + ': ' + lab);
      b.innerHTML = k ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
      var timer = 0, rep = 0, dir = k ? 1 : -1;
      function stop() { window.clearTimeout(timer); window.clearInterval(rep); timer = rep = 0; }
      b.addEventListener('pointerdown', function (e) {
        if (e.button) return; e.preventDefault(); stepNum(inp, dir, neg);
        timer = window.setTimeout(function () { rep = window.setInterval(function () { stepNum(inp, dir, neg); }, 70); }, 420);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, stop); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stepNum(inp, dir, neg); } });
    });
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(minus); wrap.appendChild(inp); wrap.appendChild(plus);
    inp._st = wrap; inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('role', 'spinbutton'); inp.setAttribute('aria-valuenow', v);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); stepNum(inp, (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1), neg); }
    });
    inp.addEventListener('input', function () { var n = parseInt(inp.value, 10); if (!isNaN(n)) inp.setAttribute('aria-valuenow', String(n)); });
  }

  function enhanceColor(inp) {
    if (inp._cf) return;
    var v = String(inp.value || inp.getAttribute('placeholder') || '').trim();
    if (!/Farbe/.test(inp.getAttribute('data-label') || '') || !/^#[0-9a-f]{6}$/i.test(v)) return;
    var wrap = doc.createElement('div'); wrap.className = 'cfield';
    var sw = doc.createElement('label'); sw.className = 'cswatch'; sw.title = 'Farbe wählen';
    var pick = doc.createElement('input'); pick.type = 'color'; pick.value = v.toLowerCase();
    pick.setAttribute('aria-label', 'Farbe wählen: ' + (inp.getAttribute('data-label') || ''));
    sw.appendChild(pick); sw.style.setProperty('--sw', v);
    inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(sw); wrap.appendChild(inp); inp._cf = wrap;
    pick.addEventListener('input', function () { inp.value = pick.value; sw.style.setProperty('--sw', pick.value); fire(inp, 'input'); });
    inp.addEventListener('input', function () { var t = inp.value.trim(); if (/^#[0-9a-f]{6}$/i.test(t)) { pick.value = t.toLowerCase(); sw.style.setProperty('--sw', t); } });
  }

  function enhanceControls() {
    var panel = $('settingsPanel'); if (!panel) return;
    panel.querySelectorAll('select').forEach(function (s) { if (!s.closest('.live-block, .file-upload-block')) enhanceSelect(s); });
    panel.querySelectorAll('.setting-row > input[data-key]').forEach(function (i) { enhanceNumber(i); enhanceColor(i); });
  }

  var pending = 0;
  function enhance() {
    pending = 0;
    try { if (ssCur && !ssCur.wrap.isConnected) ssClose(false); enhanceCards(); enhanceControls(); updateSetup(); buildIndex(); updateStuck(); countUp(); } catch (e) { if (window.console) console.warn('[dashboard-ui]', e); }
  }
  function schedule() { if (!pending) pending = window.setTimeout(enhance, 40); }
  function observe() {
    var panel = $('settingsPanel'); if (!panel || !window.MutationObserver) return;
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var added = list[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType !== 1) continue;
          if (n.classList.contains('settings-heading')) renderStamp = Date.now();
          if (n.classList.contains('settings-heading') || n.classList.contains('settings-card') || n.classList.contains('settings-grid') || n.classList.contains('rc-root') || n.classList.contains('home-tile') || n.classList.contains('home-grid')) { schedule(); }
        }
      }
    }).observe(panel, { childList: true, subtree: true });
    /* Auswahl geändert (Feld, Rollen-Fenster): Einrichtungsstand neu zählen */
    ['input', 'change', 'click'].forEach(function (ev) { doc.addEventListener(ev, function () { if (panel.querySelector('.setup-card') || panel.querySelector('.role-btn')) scheduleSetup(); }, true); });
  }

  function init() { bindShell(); observe(); schedule(); }
  window.DashUI = { enhance: enhance, setNav: setNav, openPicker: openPicker, setCollapsed: setSidebarCollapsed };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
