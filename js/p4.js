
function orb(el, T, Ev) {
  let [a, da, e, de, I, dI, L, dL, w, dw, O, dO] = el;
  a += da * T; e += de * T; I = (I + dI * T) * DG;
  const wp = w + dw * T, Om = (O + dO * T) * DG, om = wp * DG - Om;
  if (Ev === undefined) {
    const M = (((L + dL * T - wp) % 360) * DG); Ev = M;
    for (let i = 0; i < 7; i++) Ev -= (Ev - e * Math.sin(Ev) - M) / (1 - e * Math.cos(Ev));
  }
  const xv = a * (Math.cos(Ev) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(Ev);
  const co = Math.cos(om), s_ = Math.sin(om), cO = Math.cos(Om), sO = Math.sin(Om),
        cI = Math.cos(I), sI = Math.sin(I);
  return [(cO * co - sO * s_ * cI) * xv + (-cO * s_ - sO * co * cI) * yv,
          (sO * co + cO * s_ * cI) * xv + (-sO * s_ + cO * co * cI) * yv,
          s_ * sI * xv + co * sI * yv];
}

function ephem() {
  const T = (jd() - 2451545) / 36525, ea = orb(EL.ea, T), R = {};
  const g = v => {
    const q = eqv([v[0] - ea[0], v[1] - ea[1], v[2] - ea[2]]);
    const r = Math.hypot(q[0], q[1], q[2]), u = [q[0] / r, q[1] / r, q[2] / r];
    return { ra: Math.atan2(u[1], u[0]), dec: Math.asin(u[2]), v: u, dist: r };
  };
  R.su = g([0, 0, 0]);
  for (const k of ['me', 've', 'ma', 'ju', 'sa', 'ur', 'ne']) R[k] = g(orb(EL[k], T));
  const d = jd() - 2451545, L = (218.316 + 13.176396 * d) * DG,
        Mp = (134.963 + 13.064993 * d) * DG, F = (93.272 + 13.22935 * d) * DG,
        lm = L + 6.289 * DG * Math.sin(Mp), bm = 5.128 * DG * Math.sin(F);
  const q = eqv([Math.cos(bm) * Math.cos(lm), Math.cos(bm) * Math.sin(lm), Math.sin(bm)]);
  R.mo = { ra: Math.atan2(q[1], q[0]), dec: Math.asin(q[2]), v: q, el: lm - Math.atan2(-ea[1], -ea[0]) };
  return R;
}

function loc() {
  const LST = (gmst() + obs.lon) * DG, la = obs.lat * DG;
  const cl = Math.cos(la), sl = Math.sin(la), cs = Math.cos(LST), ss = Math.sin(LST);
  return { E: [-ss, cs, 0], N: [-sl * cs, -sl * ss, cl], U: [cl * cs, cl * ss, sl] };
}
const altOf = v => { const F = loc(); return Math.asin(dot(v, F.U)) / DG; };
const azalt = v => {
  const F = loc(), x = dot(v, F.E), y = dot(v, F.N), z = dot(v, F.U);
  return { az: Math.atan2(x, y), alt: Math.asin(z) };
};
const azDeg = v => ((azalt(v).az / DG) + 360) % 360;
const card = d => {
  const names = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  return names[Math.round(d / 45) % 8];
};

function crossing(v, targetAlt, t0, t1, stepMin) {
  const step = stepMin * 60000;
  let prev = null;
  for (let t = t0; t <= t1; t += step) {
    const a = altAt(v, t) - targetAlt;
    if (prev !== null && prev.a < 0 && a >= 0) return { rise: true, t };
    if (prev !== null && prev.a >= 0 && a < 0) return { rise: false, t };
    prev = { a, t };
  }
  return null;
}
function altAt(v, ms) {
  const save = tOff;
  tOff = ms - Date.now();
  const F = loc();
  const a = Math.asin(dot(v, F.U)) / DG;
  tOff = save;
  return a;
}
function daily(v) {
  const now = nowMs();
  const d0 = new Date(now); d0.setHours(0, 0, 0, 0);
  const t0 = d0.getTime(), t1 = t0 + 864e5;
  const rise = crossing(v, 0, t0, t1, 4);
  const set = crossing(v, 0, t0 + 60000, t1 + 3600000, 4);
  let best = null;
  for (let t = t0; t <= t1; t += 240000) {
    const a = altAt(v, t);
    if (!best || a > best.a) best = { a, t };
  }
  return { rise: rise && rise.rise ? rise.t : null, set: set && !set.rise ? set.t : null, peak: best };
}

function tonightList(minAlt) {
  minAlt = minAlt === undefined ? 12 : minAlt;
  const out = [];
  for (const e of SKY) {
    const q = azalt(e.v);
    const alt = q.alt / DG;
    if (alt < minAlt) continue;
    out.push({ e, alt, az: ((q.az / DG) + 360) % 360 });
  }
  out.sort((a, b) => b.alt - a.alt);
  return out;
}
function moonMansion() {
  const R = ephem();
  const lambda = ((R.mo.ra * 180 / Math.PI) + 360) % 360;
  const i = Math.floor(lambda / (360 / 28)) % 28;
  return { i, name: MANSIONS[i], lambda };
}
function moonPhase() {
  const R = ephem();
  const ph = (((R.mo.el % TAU) + TAU) % TAU) / TAU;
  const illum = (1 - Math.cos(ph * TAU)) / 2;
  const wax = ph < 0.5;
  const name = ph < 0.02 ? 'محاق' : ph < 0.23 ? 'الهلال الأول' : ph < 0.27 ? 'التربيع الأول'
    : ph < 0.48 ? 'الأحدب المتزايد' : ph < 0.52 ? 'بدر' : ph < 0.73 ? 'الأحدب المتناقص'
    : ph < 0.77 ? 'التربيع الأخير' : ph < 0.98 ? 'الهلال الأخير' : 'محاق';
  return { ph, illum, wax, name };
}

const polar = (lat, lon) => {
  const la = lat * DG, lo = lon * DG;
  const phi = (90 - lat) * DG, th = (lon + 180) * DG;
  return [Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th)];
};
const POLY = [[[-168, 65.5], [-157, 71], [-141, 69.5], [-125, 70], [-110, 68], [-95, 72], [-85, 69], [-82, 63], [-94, 58.5], [-90, 51], [-82, 53], [-78, 58], [-77, 62], [-70, 60], [-64, 60], [-56, 52], [-60, 46], [-67, 44.5], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-80, 26], [-83, 29], [-89, 30], [-94, 29.5], [-97, 26], [-97, 21], [-95, 18.5], [-90, 21], [-87, 21.5], [-88, 16], [-83.5, 15], [-83, 9.5], [-79, 9], [-80, 7.5], [-84, 8], [-86, 11], [-90, 13.5], [-96, 15.8], [-105, 20], [-109, 25], [-112, 29], [-115, 30], [-117, 33], [-121, 35], [-124, 40], [-124, 47], [-128, 51], [-134, 56], [-140, 60], [-150, 60.5], [-157, 57], [-165, 54.5], [-160, 58.5], [-166, 62]],
  [[-77, 8.5], [-72, 12], [-62, 10.5], [-52, 5], [-50, 0], [-44, -2.5], [-35, -5.5], [-35, -9], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -35], [-57, -38], [-62, -39], [-65, -41], [-65, -45], [-67, -47], [-69, -51], [-68.5, -55], [-72, -54], [-75, -50], [-74, -42], [-73, -37], [-71.5, -30], [-70.5, -18], [-76, -14], [-81, -6], [-80.5, -2], [-79, 2]],
  [[-17, 21], [-13, 28], [-9.5, 32], [-5.5, 36], [3, 37], [10, 37], [11, 33], [20, 31], [32, 31], [34, 28], [38, 21], [43, 12], [51, 11.5], [48, 5], [40, -3], [39.5, -10], [40.5, -15], [35, -24], [32.5, -28.5], [27, -34], [20, -35], [18, -32], [14, -23], [12, -17], [13.5, -11], [9, -1], [9.5, 4], [5, 6], [-3, 5], [-8, 4.5], [-13, 8], [-17, 14.5]],
  [[-9.5, 43], [-9, 37], [-6, 36.5], [-2, 37], [0, 39], [3, 42], [6, 43], [9, 44.5], [12.5, 42], [16, 38], [18, 40.5], [13, 45.5], [19, 42], [23, 37], [26, 40], [29, 41], [36, 36.5], [35, 32], [35, 28], [39, 22], [42, 16], [45, 12.7], [52, 16], [57, 19], [59.5, 22.5], [56.5, 26.5], [51, 24.5], [50, 26.5], [48, 30], [50, 30], [56, 27], [61, 25.5], [67, 24.5], [72.5, 21], [73, 16], [77, 8], [80, 13], [80, 15.5], [87, 21.5], [91, 22.5], [94, 16], [98, 16], [98.5, 8], [101, 2.5], [104, 1.5], [103, 10], [106, 10], [109, 12], [108, 17], [106, 21], [110, 21.5], [117, 24], [122, 30], [121, 36], [119, 37], [122, 40], [125, 39.5], [129, 35], [129.5, 41], [135, 43], [141, 52], [137, 54], [141, 59], [150, 59.5], [155, 59], [163, 62], [170, 60], [179, 66], [180, 69], [170, 70], [160, 69], [150, 71.5], [140, 72.5], [130, 71], [115, 74], [105, 77], [95, 76], [85, 74], [75, 72], [68, 69], [60, 68], [44, 68], [41, 66], [34, 69], [25, 71], [18, 69.5], [10, 64], [5, 61], [5, 58.5], [10, 58], [12, 56], [10.5, 54], [8, 54], [5, 53], [3, 51.5], [-2, 48.5], [-4.5, 48.5], [-1, 46], [-1.5, 43.5]],
  [[113, -22], [114, -26], [115, -34], [119, -34.5], [124, -33.5], [130, -31.5], [135, -34.5], [138, -35], [140, -38], [146, -39], [150, -37], [153, -31], [153, -25], [146, -19], [142, -11], [141, -17], [136, -12], [131, -12], [127, -14], [122, -17]],
  [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-20, 72], [-30, 68], [-43, 60], [-52, 64], [-55, 70], [-68, 76]],
  [[-180, -72], [-120, -72], [-60, -69], [0, -70], [60, -68], [120, -66], [180, -70], [180, -90], [-180, -90]]];
let LD = null;
function land() {
  const c = document.createElement('canvas'); c.width = 720; c.height = 360;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 720, 360);
  x.fillStyle = '#fff';
  for (const p of POLY) {
    x.beginPath();
    p.forEach((q, i) => { const X = (q[0] + 180) * 2, Y = (90 - q[1]) * 2; i ? x.lineTo(X, Y) : x.moveTo(X, Y); });
    x.closePath(); x.fill();
  }
  LD = x.getImageData(0, 0, 720, 360).data;
}
let EC = null, ECk = '';
function mkEarth() {
  if (!LD) land();
  const R = 170, S = R * 2, c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data;
  const la = obs.lat * DG, lo = obs.lon * DG;
  const sl = Math.sin(la), cl = Math.cos(la), so = Math.sin(lo), co = Math.cos(lo);
  const Ev = [-so, co, 0], Nv = [-sl * co, -sl * so, cl], Uv = [cl * co, cl * so, sl];
  const su = ephem().su, ls = su.dec, ln = su.ra - gmst() * DG;
  const Sv = [Math.cos(ls) * Math.cos(ln), Math.cos(ls) * Math.sin(ln), Math.sin(ls)];
  const hv = [Sv[0] + Uv[0], Sv[1] + Uv[1], Sv[2] + Uv[2]], hn = Math.hypot(...hv);
  hv[0] /= hn; hv[1] /= hn; hv[2] /= hn;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const nx = (i + .5 - R) / R, ny = (R - j - .5) / R, r2 = nx * nx + ny * ny;
    if (r2 > 1) continue;
    const nz = Math.sqrt(1 - r2);
    const p = [nx * Ev[0] + ny * Nv[0] + nz * Uv[0],
               nx * Ev[1] + ny * Nv[1] + nz * Uv[1],
               nx * Ev[2] + ny * Nv[2] + nz * Uv[2]];
    const lat = Math.asin(p[2]) / DG, lon = Math.atan2(p[1], p[0]) / DG;
    const isL = LD[((((90 - lat) * 2) | 0) * 720 + (((lon + 180) * 2) | 0)) * 4] > 128;
    const light = dot(p, Sv), day = sm(-.1, .3, light);
    let r, g, b;
    if (isL) {
      if (Math.abs(lat) > 68 || (lat > 60 && lon > -73 && lon < -12)) { r = 235; g = 240; b = 245; }
      else if (lat > 12 && lat < 34 && ((lon > -17 && lon < 62) || (lon > 68 && lon < 76))) { r = 178; g = 146; b = 96; }
      else if (Math.abs(lat) < 12) { r = 36; g = 84; b = 44; }
      else { r = 70; g = 100; b = 58; }
    } else { r = 10 + 8 * Math.cos(lat * DG); g = 44 + 14 * Math.cos(lat * DG); b = 104 + 20 * Math.cos(lat * DG); }
    const n = Math.sin(lon * .09 + Math.sin(lat * .07) * 2) * Math.sin(lat * .11 - lon * .03 + 1) * Math.sin(lon * .05 + lat * .08);
    const cld = clamp((n - .12) * 1.5, 0, .65);
    r += (245 - r) * cld; g += (247 - g) * cld; b += (250 - b) * cld;
    const sh = .03 + .97 * day, spec = isL ? 0 : Math.pow(Math.max(0, dot(p, hv)), 70) * .7 * day,
          rim = Math.pow(1 - nz, 3) * (.15 + day) * .9;
    const o = (j * S + i) * 4;
    d[o] = clamp(r * sh + spec * 255 + 70 * rim, 0, 255);
    d[o + 1] = clamp(g * sh + spec * 255 + 120 * rim, 0, 255);
    d[o + 2] = clamp(b * sh + spec * 255 + 220 * rim, 0, 255);
    d[o + 3] = clamp((1 - Math.sqrt(r2)) * R, 0, 1) * 255;
  }
  x.putImageData(im, 0, 0);
  return c;
}
