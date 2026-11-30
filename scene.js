/* Staffora – Startseite: ruhiger Sternenhintergrund auf einem 2D-Canvas.
 * Wenige, sehr kleine Punkte mit langsamem Funkeln – bewusst zurückhaltend und ohne 3D-Bibliothek.
 * Läuft nur, wenn Bewegung erlaubt ist, die Seite sichtbar ist und das Gerät es verkraftet; sonst bleibt ein stilles Standbild. */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sterne in Bildschirmanteilen (0–1); z = Tiefe (klein = weit weg, schwächer und langsamer) */
export function makeStars(count, seed) {
  const rnd = mulberry32(seed || 7);
  const out = [];
  for (let i = 0; i < Math.max(0, count | 0); i++) {
    out.push({ x: rnd(), y: rnd(), z: 0.3 + rnd() * 0.7, ph: rnd() * Math.PI * 2, sp: 0.35 + rnd() * 0.65, hue: rnd() < 0.22 ? 1 : 0 });
  }
  return out;
}

/** Einstufung des Geräts: reduced = „Bewegung reduzieren“ gewünscht, low = schwaches Gerät/Datensparmodus, mobile = schmaler Bildschirm */
export function deviceProfile(win) {
  const w = win || window;
  const nav = w.navigator || {};
  const c = nav.connection || {};
  const reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const low = !!(c.saveData || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2));
  const mobile = (w.innerWidth || 1200) < 760;
  return { reduced, low, mobile };
}

/** Anzahl der Sterne je nach Gerät */
export function starBudget(p) {
  if (p.low) return 26;
  if (p.mobile) return 34;
  return 64;
}

export function pixelRatioFor(dpr) { return Math.max(1, Math.min(dpr || 1, 1.5)); }

/** Startet den Hintergrund. Gibt { supported, setMotion, destroy } zurück. */
export async function startScene(canvas, opts) {
  const ctx = canvas && canvas.getContext && canvas.getContext('2d', { alpha: true });
  if (!ctx) return { supported: false };
  const profile = deviceProfile();
  const stars = makeStars(starBudget(profile), 11);
  let motion = !!(opts && opts.motion) && !profile.low;
  let w = 0, h = 0, dpr = 1, raf = 0, last = 0, t = 0, alive = true;

  function resize() {
    dpr = pixelRatioFor(window.devicePixelRatio);
    w = Math.max(1, window.innerWidth); h = Math.max(1, window.innerHeight);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const tw = motion ? 0.65 + 0.35 * Math.sin(t * s.sp + s.ph) : 0.8;
      const a = (0.1 + 0.42 * s.z) * tw;
      const r = 0.5 + s.z * 0.95;
      ctx.beginPath();
      ctx.fillStyle = s.hue ? 'rgba(140,175,255,' + a.toFixed(3) + ')' : 'rgba(200,190,255,' + a.toFixed(3) + ')';
      ctx.arc(s.x * w, s.y * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ca. 30 Bilder pro Sekunde reichen für langsames Funkeln und sparen Akku
  function frame(now) {
    raf = 0;
    if (!alive || !motion || document.hidden) return;
    if (now - last >= 33) {
      const dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now; t += dt;
      for (const s of stars) { s.y -= 0.0045 * s.z * dt; if (s.y < -0.01) s.y = 1.01; }
      draw();
    }
    raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf && motion && alive && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 120); };
  const onVis = () => { if (document.hidden) stop(); else run(); };
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  resize(); run();

  return {
    supported: true,
    setMotion(on) { motion = !!on && !profile.low; if (motion) run(); else { stop(); draw(); } },
    destroy() { alive = false; stop(); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); },
  };
}
