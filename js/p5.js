function ball(p, r, e, sun) {
  const dx = sun[0] - p[0], dy = sun[1] - p[1], d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, c = e.c;
  if (e.ring) {
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-.35); ctx.scale(1, .32);
    ctx.lineWidth = r * .22; ctx.strokeStyle = 'rgba(222,205,160,.5)';
    ctx.beginPath(); ctx.arc(0, 0, r * 1.7, Math.PI, TAU); ctx.stroke();
    ctx.lineWidth = r * .1; ctx.strokeStyle = 'rgba(180,160,120,.4)';
    ctx.beginPath(); ctx.arc(0, 0, r * 2.1, Math.PI, TAU); ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.clip();
  ctx.fillStyle = c[0]; ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
  if (e.type === 'band') for (let i = -4; i <= 4; i++) {
    ctx.globalAlpha = AL * .4; ctx.fillStyle = i % 2 ? c[1] : c[2];
    ctx.fillRect(p[0] - r, p[1] + i * r / 4.5 - r / 10, 2 * r, r / 5);
  }
  if (e.type === 'earth') {
    ctx.globalAlpha = AL * .8; ctx.fillStyle = '#4f7a46';
    ctx.beginPath();
    ctx.arc(p[0] - r * .3, p[1] - r * .1, r * .35, 0, TAU);
    ctx.arc(p[0] + r * .35, p[1] + r * .3, r * .25, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = AL * .55; ctx.fillStyle = '#fff';
    ctx.fillRect(p[0] - r, p[1] - r * .55, 2 * r, r * .12);
  }
  ga(1);
  const g = ctx.createRadialGradient(p[0] + ux * r * .45, p[1] + uy * r * .45, r * .1,
                                      p[0] + ux * r * .45, p[1] + uy * r * .45, r * 1.7);
  g.addColorStop(0, 'rgba(255,255,255,.18)');
  g.addColorStop(.5, 'rgba(0,0,0,.1)');
  g.addColorStop(1, 'rgba(0,0,0,.9)');
  ctx.fillStyle = g; ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r);
  ctx.restore();
  if (e.ring) {
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-.35); ctx.scale(1, .32);
    ga(1); ctx.lineWidth = r * .22; ctx.strokeStyle = 'rgba(222,205,160,.65)';
    ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, Math.PI); ctx.stroke();
    ctx.restore();
  }
}
const cmp = (q, s) => { const r = Math.hypot(q[0], q[1]) || 1; return [q[0] * s / Math.sqrt(r), -q[1] * s / Math.sqrt(r)]; };
function drawSol(sc, al, ft) {
  AL = al; bgStars(.5);
  const T = (jd() - 2451545) / 36525, cx = W / 2, cy = H * .5, s0 = Math.min(W, H) * .075, o = {};
  for (const e of PLS) if (EL[e.key]) o[e.key] = cmp(orb(EL[e.key], T), s0);
  const fx = o.ea[0] * ft, fy = o.ea[1] * ft;
  const X = v => cx + (v[0] - fx) * sc, Y = v => cy + (v[1] - fy) * sc;
  ctx.lineWidth = 1;
  for (const e of PLS) {
    if (!EL[e.key]) continue;
    ctx.beginPath();
    for (let k = 0; k <= 120; k++) {
      const v = cmp(orb(EL[e.key], T, k / 120 * TAU), s0);
      k ? ctx.lineTo(X(v), Y(v)) : ctx.moveTo(X(v), Y(v));
    }
    ga(.18); ctx.strokeStyle = '#b4c3e6'; ctx.stroke();
  }
  const sun = [X([0, 0]), Y([0, 0])];
  ctx.globalCompositeOperation = 'lighter';
  [[150, 'rgba(255,170,60,.10)'], [70, 'rgba(255,190,90,.22)'], [34, 'rgba(255,230,160,.6)']].forEach(([r, c]) => {
    const g = ctx.createRadialGradient(sun[0], sun[1], 0, sun[0], sun[1], r * sc);
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ga(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sun[0], sun[1], r * sc, 0, TAU); ctx.fill();
  });
  ctx.globalCompositeOperation = 'source-over';
  ga(1); ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(sun[0], sun[1], 12 * sc, 0, TAU); ctx.fill();
  H_(PLS[0], sun[0], sun[1], 40);
  const used = [];
  tag('الشمس', sun[0], sun[1], used, sel === PLS[0], 12 * sc + 6);
  for (const e of PLS) {
    if (!o[e.key]) continue;
    const p = [X(o[e.key]), Y(o[e.key])], r = e.r * Math.min(sc, 5);
    e.p = p;
    ball(p, r, e, sun);
    ctx.globalCompositeOperation = 'source-over';
    tag(e.ar, p[0], p[1], used, sel === e, r + 6);
    H_(e, p[0], p[1]);
    if (e === sel) {
      ga(1); ctx.strokeStyle = '#c9a24b';
      ctx.beginPath(); ctx.arc(p[0], p[1], r * (e.ring ? 2.3 : 1) + 8, 0, TAU); ctx.stroke();
    }
  }
  const em = PLS[4], ep = PLS[3].p;
  const ph = ((nowMs() - 947182440000) / 2551442877) % 1;
  const a = Math.atan2(sun[1] - ep[1], sun[0] - ep[0]) + ph * TAU;
  const mp = [ep[0] + Math.cos(a) * 17 * sc, ep[1] + Math.sin(a) * 17 * sc];
  ga(.25); ctx.strokeStyle = '#b4c3e6';
  ctx.beginPath(); ctx.arc(ep[0], ep[1], 17 * sc, 0, TAU); ctx.stroke();
  ball(mp, 3 * Math.min(sc, 4), em, sun);
  H_(em, mp[0], mp[1]);
}

function drawEarth(sc, al) {
  AL = al; bgStars(.5);
  const cx = W / 2, cy = H * .48, D = Math.min(W, H) * .62 * sc;
  const k = Math.floor(nowMs() / 60000) + obs.n;
  if (k !== ECk) { EC = mkEarth(); ECk = k; }
  const g = ctx.createRadialGradient(cx, cy, D / 2 * .97, cx, cy, D / 2 * 1.12);
  g.addColorStop(0, 'rgba(90,150,255,.45)'); g.addColorStop(1, 'rgba(90,150,255,0)');
  ga(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, D / 2 * 1.12, 0, TAU); ctx.fill();
  ga(1); ctx.drawImage(EC, cx - D / 2, cy - D / 2, D, D);
  ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, TAU); ctx.fill();
  ctx.font = FN; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
  ctx.fillStyle = 'rgba(226,208,150,.95)'; ctx.fillText('أنت هنا: ' + obs.n, cx + 16, cy);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(138,147,168,.9)'; ctx.font = '14px "Scheherazade New",serif';
  ctx.textAlign = 'center';
  const sunAlt = altOf(ephem().su.v);
  const state = sunAlt > 0 ? 'النهار الآن في موقعك' : 'الليل الآن في موقعك';
  ctx.fillText('الجانب المضيء هو النهار. ' + state, cx, cy + D / 2 + 22);
  H_(PLS[3], cx, cy, 1e5);
}
