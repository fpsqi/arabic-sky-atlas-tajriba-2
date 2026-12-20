const LVN = ['المجرة', 'الجوار النجمي', 'النظام الشمسي', 'الأرض', 'السماء'];
const LVS = ['مجرة درب التبانة: نحو ١٠٠ ألف سنة ضوئية',
  'نجوم الجوار: حتى ٣ آلاف سنة ضوئية (مقياس لوغاريتمي)',
  'المسافات مضغوطة، والأحجام مكبّرة',
  'القطر ١٢٧٤٢ كم — كرة مظللة بضوء الشمس',
  'الأفق والسماء فوق الراصد'];
const LV = [drawGal, drawNb, drawSol, drawEarth, drawSky];

function render() {
  hits.length = 0;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1; ctx.fillStyle = '#03050c'; ctx.fillRect(0, 0, W, H);
  const a = Math.min(4, Math.floor(s)), t = s - a;
  if (a >= 4) LV[4](1, 1, 0);
  else {
    const aa = 1 - sm(.4, .95, t);
    if (aa > .001) LV[a](Math.exp(t * Math.log(8)), aa, sm(0, 1, t));
    if (t > .001) LV[a + 1](Math.exp((t - 1) * Math.log(a === 3 ? 2 : 8)), sm(.05, .6, t), 0);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.max(W, H) * .8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  dirty = false;
  ui();
}

const nodes = [];
LVN.forEach((n, i) => {
  const b = document.createElement('button');
  b.textContent = n; b.style.top = i * 25 + '%'; b.type = 'button';
  b.onclick = () => { tgtS = i; hintOff(); };
  document.getElementById('rail').appendChild(b); nodes.push(b);
});
let lastLv = -1;
function ui() {
  const r = Math.round(s);
  document.getElementById('thumb').style.top = s / 4 * 100 + '%';
  if (r !== lastLv) {
    lastLv = r;
    nodes.forEach((b, i) => b.classList.toggle('on', i === r));
    document.getElementById('hLv').textContent = LVN[r];
    document.getElementById('hSc').textContent = LVS[r];
  }
  const sunAlt = altOf(ephem().su.v);
  document.getElementById('hSt').textContent = sunAlt > 0 ? 'النهار' : 'الليل';
}
const hintOff = () => document.getElementById('hint').classList.add('gone');
const hintTimer = setTimeout(hintOff, 9000);
function clock() {
  const d = new Date(nowMs());
  document.getElementById('hTm').textContent = d.toLocaleString('ar-SA', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  }) + ' — ' + obs.n;
}
const dist = ly => ly >= 1e6 ? num(ly / 1e6) + ' مليون سنة ضوئية' : num(ly) + ' سنة ضوئية';
const timeStr = t => t === null ? '—' : new Date(t).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });

function show(e) {
  sel = e;
  document.getElementById('pName').textContent = e.ar;
  document.getElementById('pMeta').textContent = e.lat + (e.con && e.kind !== 'p' ? ' — ' + e.con : '');
  const f = e.kind === 's'
    ? [['البعد', dist(e.ly)], ['القدر الظاهري', num(e.mag, 2)]]
    : (e.f || []);
  document.getElementById('pFacts').innerHTML = f.map(x => '<div>' + x[0] + '<b>' + x[1] + '</b></div>').join('');
  document.getElementById('pTrack').style.display = e.kind === 's' ? 'block' : 'none';
  if (e.kind === 's') {
    const t = (Math.log10(e.ly) - Math.log10(8)) / (Math.log10(2.5e6) - Math.log10(8));
    document.getElementById('pDot').style.right = clamp(t, 0, 1) * 100 + '%';
  }
  document.getElementById('pHer').textContent = e.her;
  let sci = e.sci;
  if (e.kind === 's' && e.ly <= 2000) {
    sci += ' الضوء الذي تراه الليلة غادر هذا النجم سنة ' + yr(Math.round(2026 - e.ly)) + 'م.';
  }
  document.getElementById('pSci').textContent = sci;
  document.getElementById('pSrc').innerHTML = 'المصدر: <b>' + e.src + '</b>';
  const box = document.getElementById('pNow');
  if (e.kind === 's' || e.kind === 'g') {
    const q = azalt(e.v); const alt = q.alt / DG, az = ((q.az / DG) + 360) % 360;
    const d = daily(e.v);
    box.style.display = 'block';
    box.innerHTML = '<h3>الليلة من ' + obs.n + '</h3><p class="moonline">' +
      (alt > 0
        ? 'فوق الأفق الآن على ارتفاع <b>' + num(alt, 0) + '°</b> في اتجاه <b>' + card(az) + '</b>.'
        : 'تحت الأفق الآن.') +
      (d.rise ? ' يطلع نحو <b>' + timeStr(d.rise) + '</b>' : '') +
      (d.set ? ' ويغيب نحو <b>' + timeStr(d.set) + '</b>' : '') +
      (d.peak ? ' وأعلى ارتفاع له اليوم <b>' + num(d.peak.a, 0) + '°</b>.' : '') +
      '</p>';
  } else {
    box.style.display = 'none';
  }
  panel.classList.add('open');
  hintOff();
  dirty = true;
}
function hide() { panel.classList.remove('open'); sel = null; dirty = true; }

function focusOn(e) {
  show(e);
  if (e.kind === 'g') tgtS = 0;
  else if (e.kind === 'p') tgtS = e.key === 'ea' ? 3 : (e.key === 'su' || e.key === 'mo') ? 4 : 2;
  else {
    tgtS = 4;
    const q = azalt(e.v);
    tgtCam = { az: q.az, alt: clamp(q.alt * DG + .05, .1, 1.3), z: Math.max(cam.z, 1.6) };
  }
}
document.getElementById('close').onclick = hide;

function loop() {
  let m = false;
  if (tgtS !== null) {
    s += (tgtS - s) * (RM ? 1 : .09);
    if (Math.abs(tgtS - s) < .003) { s = tgtS; tgtS = null; }
    m = true;
  }
  if (tgtCam) {
    const d = ((tgtCam.az - cam.az + Math.PI * 3) % TAU) - Math.PI;
    cam.az += d * (RM ? 1 : .12);
    cam.alt += (tgtCam.alt - cam.alt) * .12;
    cam.z += (tgtCam.z - cam.z) * .12;
    if (Math.abs(d) < .002 && Math.abs(tgtCam.alt - cam.alt) < .002) tgtCam = null;
    m = true;
  }
  if (m || dirty) render();
  requestAnimationFrame(loop);
}

const ptr = new Map();
let moved = 0, pinch = 0;
function zoomBy(f) {
  hintOff(); clearTimeout(hintTimer); tgtS = null;
  if (s >= 3.999 && f > 1) cam.z = clamp(cam.z * f, .8, 8);
  else if (s >= 3.999 && cam.z > 1.02) cam.z = Math.max(1, cam.z * f);
  else s = clamp(s + Math.log(f) / Math.log(8), 0, 4);
  dirty = true;
}
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
  moved = 0; tgtCam = null; pinch = 0;
});
cv.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return;
  const o = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) {
    const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pinch) zoomBy(d / pinch);
    pinch = d; moved = 99; return;
  }
  const dx = e.clientX - o[0], dy = e.clientY - o[1];
  moved += Math.abs(dx) + Math.abs(dy);
  if (s > 3.5) {
    cam.az -= dx * 2 / K4;
    cam.alt = clamp(cam.alt + dy * 2 / K4, -.15, 1.5);
    dirty = true; hintOff();
  }
});
cv.addEventListener('pointerup', e => {
  ptr.delete(e.pointerId); pinch = 0;
  if (moved < 7) {
    let b = null, bd = 1e9;
    for (const h of hits) {
      if (h.al < .45) continue;
      const d = Math.hypot(h.x - e.clientX, h.y - e.clientY);
      if (d < h.r && d < bd) { bd = d; b = h.e; }
    }
    b ? show(b) : hide();
  }
});
cv.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); pinch = 0; });
cv.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12); }, { passive: false });
cv.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') zoomBy(1.2);
  if (e.key === '-') zoomBy(1 / 1.2);
  if (s > 3.5) {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k) { cam.az += k[0] * .08; cam.alt = clamp(cam.alt + k[1] * .06, -.15, 1.5); dirty = true; e.preventDefault(); }
  }
  if (e.key === 'PageUp') { tgtS = Math.min(4, Math.round(s) + 1); hintOff(); }
  if (e.key === 'PageDown') { tgtS = Math.max(0, Math.round(s) - 1); hintOff(); }
});
