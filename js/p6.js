const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const rgb = c => 'rgb(' + c.join(',') + ')';
function moonDisc(x, y, r, el) {
  const ph = ((el % TAU) + TAU) % TAU, wax = ph < Math.PI, c = Math.cos(ph);
  ctx.save(); ctx.translate(x, y); if (!wax) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ga(1); ctx.fillStyle = '#d9d6cc'; ctx.fillRect(-r, -r, 2 * r, 2 * r);
  ctx.fillStyle = '#14161c';
  ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true);
  ctx.ellipse(0, 0, Math.max(.01, r * Math.abs(c)), r, 0, Math.PI / 2, -Math.PI / 2, c > 0);
  ctx.fill(); ctx.restore();
}
const PSZ = { me: 2.8, ve: 5, ma: 3.6, ju: 4.8, sa: 3.6, ur: 1.9, ne: 1.5 };
const PCL = { me: '#e8e0d0', ve: '#fff6df', ma: '#ff9a70', ju: '#ffecc8', sa: '#f2deb0', ur: '#a8e8ea', ne: '#8fa8ff' };
function drawSky(sc, al) {
  AL = al;
  const F = loc(), eph = ephem();
  const ca = Math.cos(cam.alt), sa = Math.sin(cam.alt), sA = Math.sin(cam.az), cA = Math.cos(cam.az);
  const f = [ca * sA, ca * cA, sa], rt = [cA, -sA, 0], up = [-sa * sA, -sa * cA, ca];
  K4 = Math.min(W, H) * .5 * cam.z * sc;
  const pj = v => {
    const w = [dot(v, F.E), dot(v, F.N), dot(v, F.U)], Z = dot(w, f);
    if (Z < -.3) return null;
    const k = K4 / (1 + Z);
    return [W / 2 + dot(w, rt) * k, H / 2 - dot(w, up) * k, w[2]];
  };
  const sunAlt = Math.asin(dot(eph.su.v, F.U)) / DG;
  const day = sm(-6, 4, sunAlt), nf = 1 - sm(-14, -3, sunAlt), tw = sm(-14, -4, sunAlt) * (1 - sm(-4, 2, sunAlt));
  const top = mix([2, 4, 10], [44, 100, 170], day);
  const bot = mix(mix([5, 11, 26], [150, 190, 228], day), [190, 100, 55], tw * .55);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(bot));
  ga(1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (nf > .02) {
    ctx.globalCompositeOperation = 'lighter';
    for (const b of MWB) {
      const p = pj(b.v); if (!p) continue;
      const r = K4 * b.s;
      ga(b.a * nf); ctx.drawImage(SW, p[0] - r, p[1] - r, 2 * r, 2 * r);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const b of DUST) {
      const p = pj(b.v); if (!p) continue;
      const r = K4 * b.s; ga(.5 * nf); ctx.drawImage(SD, p[0] - r, p[1] - r, 2 * r, 2 * r);
    }
    for (const b of MWP) {
      const p = pj(b.v); if (!p) continue;
      ga((.15 + .4 * b.m) * nf); ctx.fillStyle = b.c; ctx.fillRect(p[0], p[1], .9, .9);
    }
    for (const b of BG) {
      const p = pj(b.v); if (!p) continue;
      ga((.3 + .7 * b.m) * nf); ctx.fillStyle = b.c;
      const r = .6 + b.m * 1.4; ctx.fillRect(p[0] - r / 2, p[1] - r / 2, r, r);
    }
  }

  ctx.lineJoin = 'round';
  for (const c of CONS) {
    if (show_.f && c.fig && nf > .05) for (const sg of c.fig) {
      const p = sg.v.map(pj);
      if (p.some(q => !q)) continue;
      ctx.beginPath(); crv(p, sg.cl);
      ga(.42 * nf); ctx.lineWidth = sg.w || 1.3; ctx.strokeStyle = '#c9a24b'; ctx.stroke();
      if (sg.f) { ga(.10 * nf); ctx.fillStyle = '#c9a24b'; ctx.fill(); }
    }
    if (show_.l && nf > .05) {
      ga(.5 * nf); ctx.strokeStyle = '#6f9bff'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (const l of c.L) for (let i = 0; i < l.length - 1; i++) {
        const a = pj(l[i]), b = pj(l[i + 1]);
        if (a && b) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      }
      ctx.stroke();
    }
    if (show_.n && nf > .2) {
      const p = pj(c.cv);
      if (p && p[2] > 0) {
        ga(.85 * nf); ctx.font = '500 15px "Reem Kufi",sans-serif';
        ctx.fillStyle = '#7ea6ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(c.ar, p[0], p[1]);
      }
    }
  }

  ctx.globalCompositeOperation = 'lighter';
  const pts = [];
  for (const e of SKY) {
    const p = pj(e.v);
    if (!p || p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 40 || p[2] < -.02) continue;
    pts.push([e, p]);
    const r = Math.max(1.8, 3.3 - e.mag * .7), big = e.ly > 1e6, cl = /M4[45]/.test(e.lat);
    glow(p[0], p[1], r * (big ? 9 : 6), e.col, (big ? .5 : .8) * nf);
    ga(nf); ctx.fillStyle = '#fff';
    if (cl) for (let k = 0; k < 9; k++)
      ctx.fillRect(p[0] + Math.cos(k * 2.4) * r * 2.5 * (k % 3 + 1) / 3, p[1] + Math.sin(k * 2.4) * r * 2.5 * (k % 3 + 1) / 3, 1.6, 1.6);
    else if (big) { ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 3.5, r * 1.2, -.6, 0, TAU); ga(.5 * nf); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(p[0], p[1], r * .55, 0, TAU); ctx.fill(); }
    if (e.mag < 1) {
      ga(.4 * nf); ctx.strokeStyle = e.col; ctx.lineWidth = .8;
      ctx.beginPath(); const L = r * 7;
      ctx.moveTo(p[0] - L, p[1]); ctx.lineTo(p[0] + L, p[1]);
      ctx.moveTo(p[0], p[1] - L); ctx.lineTo(p[0], p[1] + L); ctx.stroke();
    }
    if (nf > .1) H_(e, p[0], p[1]);
  }
  ctx.globalCompositeOperation = 'source-over';

  const used = [], vis = 1 - sm(-6, 2, sunAlt) * .9;
  for (const k of ['me', 've', 'ma', 'ju', 'sa', 'ur', 'ne']) {
    const p = pj(eph[k].v); if (!p) continue;
    const e = PLS.find(q => q.key === k);
    ctx.globalCompositeOperation = 'lighter';
    glow(p[0], p[1], PSZ[k] * 5, PCL[k], .9 * vis);
    ga(vis); ctx.fillStyle = PCL[k];
    ctx.beginPath(); ctx.arc(p[0], p[1], PSZ[k] * .6, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    if (vis > .2) { ga(vis); tag(e.ar, p[0], p[1], used, sel === e, PSZ[k] + 6); }
    H_(e, p[0], p[1]);
  }
  {
    const p = pj(eph.su.v);
    if (p) {
      ctx.globalCompositeOperation = 'lighter';
      glow(p[0], p[1], 90, '#ffe9a8', .8); glow(p[0], p[1], 26, '#fffbe8', 1);
      ctx.globalCompositeOperation = 'source-over';
      ga(1); ctx.fillStyle = '#fffbe8';
      ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, TAU); ctx.fill();
      H_(PLS[0], p[0], p[1], 40); tag('الشمس', p[0], p[1], used, sel === PLS[0], 18);
    }
  }
  {
    const p = pj(eph.mo.v);
    if (p) {
      ctx.globalCompositeOperation = 'lighter';
      glow(p[0], p[1], 34, '#cfd8ff', .25 * (1 - day * .7));
      ctx.globalCompositeOperation = 'source-over';
      moonDisc(p[0], p[1], 11, eph.mo.el);
      tag('القمر', p[0], p[1], used, sel === PLS[4], 17); H_(PLS[4], p[0], p[1], 34);
    }
  }

  ga(1);
  ctx.fillStyle = rgb(mix([3, 5, 10], [54, 72, 50], day));
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1;
  for (let a = 0; a < 360; a += 6) for (let h = 0; h > -90; h -= 15) {
    const q = [[a, h], [a + 6, h], [a + 6, h - 15], [a, h - 15]].map(([A, B]) => {
      const w = [Math.sin(A * DG) * Math.cos(B * DG), Math.cos(A * DG) * Math.cos(B * DG), Math.sin(B * DG)];
      const Z = dot(w, f); if (Z < -.9) return null;
      const k = K4 / (1 + Z);
      return [W / 2 + dot(w, rt) * k, H / 2 - dot(w, up) * k];
    });
    if (q.some(z => !z)) continue;
    ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < 4; i++) ctx.lineTo(q[i][0], q[i][1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); let st = false;
  for (let a = 0; a <= 360; a += 3) {
    const w = [Math.sin(a * DG), Math.cos(a * DG), 0], Z = dot(w, f);
    if (Z < -.9) { st = false; continue; }
    const k = K4 / (1 + Z), x = W / 2 + dot(w, rt) * k, y = H / 2 - dot(w, up) * k;
    st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true;
  }
  ga(.5); ctx.strokeStyle = rgb(mix([90, 120, 180], [230, 240, 255], day));
  ctx.lineWidth = 1.2; ctx.stroke();

  if (show_.grid && nf > .05) {
    ga(.16 * nf); ctx.strokeStyle = '#7aa2ff'; ctx.lineWidth = .8; ctx.setLineDash([3, 6]);
    for (const alt of [30, 60]) {
      ctx.beginPath(); let s2 = false;
      for (let a = 0; a <= 360; a += 4) {
        const ar = alt * DG;
        const w = [Math.sin(a * DG) * Math.cos(ar), Math.cos(a * DG) * Math.cos(ar), Math.sin(ar)];
        const Z = dot(w, f); if (Z < -.9) { s2 = false; continue; }
        const k = K4 / (1 + Z), x = W / 2 + dot(w, rt) * k, y = H / 2 - dot(w, up) * k;
        s2 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); s2 = true;
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  [['شمال', 0], ['شرق', 90], ['جنوب', 180], ['غرب', 270]].forEach(([t, a]) => {
    const w = [Math.sin(a * DG) * Math.cos(4 * DG), Math.cos(a * DG) * Math.cos(4 * DG), Math.sin(4 * DG)];
    const Z = dot(w, f); if (Z < -.5) return;
    const k = K4 / (1 + Z);
    ga(.95); ctx.font = '700 18px "Reem Kufi",sans-serif'; ctx.fillStyle = '#c9a24b';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, W / 2 + dot(w, rt) * k, H / 2 - dot(w, up) * k);
  });

  if (nf > .1) for (const [e, p] of pts) {
    if (p[2] < 0) continue;
    const r = Math.max(1.8, 3.3 - e.mag * .7);
    ga(nf); tag(e.ar, p[0], p[1], used, e === sel, r + 8);
    if (e === sel) {
      ga(1); ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p[0], p[1], r + 10, 0, TAU); ctx.stroke();
    }
  }
}
