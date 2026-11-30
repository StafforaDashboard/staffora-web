/* Staffora Dashboard – Sprache Deutsch / English.
 *
 * Die Oberfläche ist auf Deutsch geschrieben. Steht die Sprache auf English, übersetzt dieses Skript alle sichtbaren Texte
 * (Textknoten, Platzhalter, Tooltips, Dialoge) anhand des Wörterbuchs i18n-en.js (deutscher Text → englischer Text).
 * Texte mit Zahlen oder Namen stehen mit Platzhaltern im Wörterbuch: „{0} Mitglieder“ → „{0} members“.
 * Was nicht im Wörterbuch steht, bleibt deutsch. Auf Deutsch tut dieses Skript nichts.
 * Die Sprache kommt aus der Server-Einstellung „Sprache“ (gilt auch für den Bot) oder, ohne gewählten Server, aus dem Browser.
 */
(function () {
  'use strict';
  var KEY = 'staffora.lang';
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|CODE|PRE)$/;
  var lang = 'de';
  var exact = null, pats = null, cache = Object.create(null), cacheSize = 0;
  var textOrig = new WeakMap(), attrOrig = new WeakMap(), touched = new Set();
  var obs = null, writing = false;

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function build() {
    exact = Object.create(null); pats = [];
    var d = window.STAFFORA_EN || {};
    Object.keys(d).forEach(function (k) {
      var v = d[k];
      if (typeof v !== 'string') return;
      if (/\{\d+\}/.test(k)) {
        var lits = k.split(/\{\d+\}/);
        var longest = lits.reduce(function (a, b) { return b.length > a.length ? b : a; }, '');
        pats.push({ re: new RegExp('^' + lits.map(esc).join('([\\s\\S]*?)') + '$'), longest: longest, en: v, n: k.length });
      } else {
        exact[k] = v;
      }
    });
    pats.sort(function (a, b) { return b.n - a.n; });
  }

  /* Eine Zeichenkette übersetzen; null, wenn es nichts zu übersetzen gibt */
  function lookup(core) {
    if (exact === null) build();
    if (Object.prototype.hasOwnProperty.call(cache, core)) return cache[core];
    var out = null;
    if (exact[core] !== undefined) out = exact[core];
    else {
      // Zusammengesetzte Zeilen („2 Felder · ohne Prüfung · Standard“): Stück für Stück übersetzen.
      // Gilt, wenn jedes Stück mit Text übersetzt werden konnte (Namen wie #kanal oder @rolle zählen nicht); sonst entscheidet ein Muster für die ganze Zeile.
      var split = null, miss = 0;
      if (core.indexOf(' · ') > 0) {
        var hit = false;
        var done = core.split(' · ').map(function (part) {
          if (!/[A-Za-zÄÖÜäöü]/.test(part)) return part;
          var r = lookup(part);
          if (r != null) { hit = true; return r; }
          if (!/^[#@<]/.test(part)) miss++;
          return part;
        });
        if (hit) split = done.join(' · ');
      }
      for (var i = 0; i < pats.length; i++) {
        var p = pats[i];
        if (p.longest && core.indexOf(p.longest) < 0) continue;
        var m = p.re.exec(core);
        if (m) { out = p.en.replace(/\{(\d+)\}/g, function (all, n) { var g = m[Number(n) + 1]; if (g == null) return all; var t = norm(g); var r = t && /[A-Za-zÄÖÜäöü]/.test(t) ? lookup(t) : null; return r != null ? r : g; }); break; }
      }
      if (split !== null && (out === null || miss === 0)) out = split;
    }
    if (cacheSize > 6000) { cache = Object.create(null); cacheSize = 0; }
    cache[core] = out; cacheSize++;
    return out;
  }

  function tr(text) {
    if (lang !== 'en' || typeof text !== 'string' || !text) return text;
    var lead = /^\s*/.exec(text)[0], trail = /\s*$/.exec(text)[0];
    if (lead.length === text.length) return text;
    var core = norm(text);
    var out = lookup(core);
    return out == null || out === core ? text : lead + out + trail;
  }

  function textNode(n) {
    var p = n.parentNode;
    if (!p || SKIP.test(p.nodeName) || (p.closest && p.closest('[data-no-i18n]'))) return;
    var cur = n.nodeValue;
    if (!cur || !/[A-Za-zÄÖÜäöü]/.test(cur)) return;
    var rec = textOrig.get(n);
    if (rec && rec.en === cur) return; // eigener Wert, schon übersetzt
    var out = tr(cur);
    if (out === cur) return;
    // Auswahlpunkte ohne value-Attribut: den deutschen Text als Wert festhalten, damit Speichern unverändert funktioniert
    if (p.nodeName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.textContent.trim());
    textOrig.set(n, { de: cur, en: out });
    touched.add(n);
    n.nodeValue = out;
  }

  function attrs(el) {
    if (!el.getAttribute || (el.closest && el.closest('[data-no-i18n]'))) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], cur = el.getAttribute(a);
      if (!cur) continue;
      var rec = attrOrig.get(el), r = rec && rec[a];
      if (r && r.en === cur) continue;
      var out = tr(cur);
      if (out === cur) continue;
      rec = rec || {}; rec[a] = { de: cur, en: out }; attrOrig.set(el, rec); touched.add(el);
      el.setAttribute(a, out);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { attrs(root); if (SKIP.test(root.nodeName)) return; }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) textNode(n);
      else attrs(n); // Textinhalt von TEXTAREA/CODE bleibt unberührt (textNode prüft das), Platzhalter/Tooltips werden übersetzt
    }
  }

  function onMutations(list) {
    if (lang !== 'en' || writing) return;
    writing = true;
    try {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'characterData') textNode(m.target);
        else if (m.type === 'attributes') attrs(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    } finally {
      if (obs) obs.takeRecords(); // eigene Änderungen nicht noch einmal bearbeiten
      writing = false;
    }
  }

  function startObserver() {
    if (obs || !document.body) return;
    obs = new MutationObserver(onMutations);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function restoreAll() {
    writing = true;
    try {
      touched.forEach(function (n) {
        if (!n.isConnected) return;
        if (n.nodeType === 3) { var r = textOrig.get(n); if (r && n.nodeValue === r.en) n.nodeValue = r.de; }
        else { var ar = attrOrig.get(n); if (ar) Object.keys(ar).forEach(function (a) { if (n.getAttribute(a) === ar[a].en) n.setAttribute(a, ar[a].de); }); }
      });
      touched.clear();
      if (document.title && titleDe) document.title = titleDe;
    } finally { if (obs) obs.takeRecords(); writing = false; }
  }

  var titleDe = '';
  function apply() {
    document.documentElement.lang = lang;
    if (lang === 'en') {
      if (!titleDe) titleDe = document.title;
      writing = true;
      try { walk(document.body); document.title = tr(titleDe); } finally { if (obs) obs.takeRecords(); writing = false; }
      startObserver();
    } else {
      restoreAll();
    }
  }

  function normLang(l) { return String(l || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'de'; }

  function set(l, persist) {
    l = normLang(l);
    var changed = l !== lang;
    lang = l;
    if (persist !== false) { try { localStorage.setItem(KEY, l); } catch (_) {} }
    if (changed || l === 'en') apply();
    if (changed) { try { window.dispatchEvent(new CustomEvent('staffora:lang', { detail: { lang: l } })); } catch (_) {} }
    return lang;
  }

  /* Native Dialoge (confirm, alert, prompt) ebenfalls übersetzen */
  ['alert', 'confirm', 'prompt'].forEach(function (fn) {
    var orig = window[fn];
    if (typeof orig !== 'function') return;
    window[fn] = function (msg) { var a = Array.prototype.slice.call(arguments); a[0] = tr(String(msg == null ? '' : msg)); if (fn === 'prompt' && a[1]) a[1] = tr(String(a[1])); return orig.apply(window, a); };
  });

  window.StafforaI18n = {
    get lang() { return lang; },
    set: set,
    tr: tr,
    apply: apply,
    /* Dateiformat für Zahlen und Daten */
    get locale() { return lang === 'en' ? 'en-GB' : 'de-DE'; }
  };

  // Gespeicherte Browser-Sprache sofort verwenden (bevor der Server gewählt ist)
  try { lang = normLang(localStorage.getItem(KEY)); } catch (_) {}
  function boot() { if (lang === 'en') apply(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
