/* Pläne von der API laden (Staffora Pay) */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var api = window.STAFFORA_API || '';
  var json = function (u) { return fetch(api + u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  Promise.all([json('/api/billing/plans'), json('/api/pay/catalog')]).then(function (res) {
    var d = res[0], cat = res[1];
    if (!d || !d.plans) return;
    // Preis aus Staffora Pay (1 Monat), falls im Plan keiner hinterlegt ist
    var monthly = {};
    ((cat && cat.products) || []).forEach(function (pr) { if (pr.months === 1 && pr.price) monthly[pr.plan] = pr.price + ' / Monat'; });
    document.getElementById('plans').innerHTML = d.plans.map(function (p) {
      var cta = p.apply ? (d.partnerUrl ? '<a class="btn" href="' + esc(d.partnerUrl) + '" target="_blank" rel="noopener">Auf Discord beantragen</a>' : '<span class="note">Nur auf Discord beantragen</span>')
        : p.id === 'free' ? '<a class="btn" href="/dashboard/">Loslegen</a>'
        : d.salesOpen === false ? '<span class="btn soon" aria-disabled="true">Bald verfügbar</span>'
        : (p.discordStore ? '<a class="btn btn-primary" href="' + esc(p.discordStore) + '" target="_blank" rel="noopener">In Discord abonnieren</a>' : '') + '<a class="btn" href="/dashboard/">Im Dashboard holen</a>';
      return '<article class="plan' + (p.id === 'premium' ? ' pop' : '') + '"><h2>' + esc(p.name) + '</h2><div class="price">' + esc(p.price || monthly[p.id] || (p.id === 'free' ? '0 €' : p.apply ? 'auf Anfrage' : '—')) + '</div><ul>' +
        p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' + cta + '</article>';
    }).join('');
  }).catch(function () {});
})();
