const HR = Math.PI / 12, DG = Math.PI / 180, TAU = Math.PI * 2;
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const num = (n, d = 1) => n.toLocaleString('ar-EG', { maximumFractionDigits: d });
const yr = n => num(n, 0).replace(/[٬,]/g, '');
const vec = (r, d) => [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

let seed = 11;
const rnd = () => {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const gs = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.7;
const pick = a => a[Math.floor(rnd() * a.length)];
const TC = ['#9db4ff', '#cfdcff', '#fff4e8', '#fff4e8', '#ffe2b8', '#ffc08a'];
const FN = '20px "Scheherazade New","Noto Naskh Arabic",serif';

const MANSIONS = ['الشَّرَطان', 'البُطَين', 'الثُّرَيَّا', 'الدَّبَران', 'الهَقْعة', 'الهَنْعة', 'الذِّراع', 'النَّثْرة',
  'الطَّرْف', 'الجَبْهة', 'الزُّبْرة', 'الصَّرْفة', 'العَوّاء', 'السِّماك', 'الغَفْر', 'الزُّبانى',
  'الإكليل', 'القَلْب', 'الشَّوْلة', 'النَّعائم', 'البَلْدة', 'سَعْد الذابح', 'سَعْد بُلَع', 'سَعْد السُّعود',
  'سَعْد الأخبية', 'الفَرْغ المُقدَّم', 'الفَرْغ المؤخَّر', 'بَطْن الحوت'];

const SKY = ST.map(s => ({
  kind: 's', ar: s[0], lat: s[1], con: s[2], ra: s[3] * HR, dec: s[4] * DG,
  mag: s[5], ly: s[6], col: s[7], her: s[8], src: s[9], sci: s[10] || SCI[s[1]] || ''
}));
SKY.forEach(e => { e.v = vec(e.ra, e.dec); });
const PLS = PL.map(p => ({ ...p, kind: 'p' }));
const GXS = GX.map(g => ({ ...g, kind: 'g' }));

let W, H, dpr, s = 0, tgtS = null, tgtCam = null, dirty = true, sel = null, AL = 1, K4 = 300;
const hits = [];
const cam = { az: Math.PI, alt: .62, z: 1.05 };
const show_ = { l: 1, f: 1, n: 1, grid: 1 };
const ga = x => { ctx.globalAlpha = AL * x; };
const H_ = (e, x, y, r) => hits.push({ e, x, y, al: AL, r: r || 34 });

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const panel = document.getElementById('panel');
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

function size() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  dirty = true;
}
function tag(txt, x, y, used, hot, off) {
  ctx.font = FN; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(txt).width, X = x + (off || 10);
  const rc = [X - 3, y - 12, X + w + 3, y + 12];
  if (!hot && used.some(u => rc[0] < u[2] && rc[2] > u[0] && rc[1] < u[3] && rc[3] > u[1])) return;
  used.push(rc);
  ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
  ctx.fillStyle = hot ? '#fff3cf' : 'rgba(226,208,150,.94)';
  ctx.fillText(txt, X, y);
  ctx.shadowBlur = 0;
}
function glow(x, y, r, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(.2, col + '99'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ga(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function bgStars(a) {
  ctx.fillStyle = '#e8e8ff';
  for (const b of SB) { ga(a * (.2 + .6 * b[2] * b[2])); ctx.fillRect(b[0] * W, b[1] * H, 1.2, 1.2); }
}

function drawGal(sc, al, ft) {
  AL = al; bgStars(.8);
  const Sx = Math.min(W, H), cx = W / 2, cy = H * .5;
  const rb = .55 * .45 * Sx, sx = Math.cos(2.3) * rb, sy = Math.sin(2.3) * rb;
  const fx = sx * ft, fy = sy * ft;
  const spr_ = GS.mw || (GS.mw = mk('mw'));
  const gx = cx - fx * sc, gy = cy - fy * sc, sz = Sx * sc;
  ctx.globalCompositeOperation = 'lighter'; ga(1);
  ctx.drawImage(spr_, gx - sz / 2, gy - sz / 2, sz, sz);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = 'lighter'; ga(.22);
  ctx.strokeStyle = '#8fa8e8'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx - fx * sc * .208, cy - fy * sc * .208, Sx * .5 * sc * .55, Sx * .5 * sc * .55 * .42, -.62, 0, TAU);
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ga(.5); ctx.fillStyle = '#8fa8e8';
  ctx.font = '14px "Scheherazade New",serif'; ctx.textAlign = 'center';
  ctx.fillText('مدار الشمس حول مركز المجرة — دورة كل ٢٢٥ مليون سنة',
    cx - fx * sc * .208, cy - fy * sc * .208 + Sx * .5 * sc * .30);
  const px = cx + (sx - fx) * sc, py = cy + (sy - fy) * sc;
  ga(1); ctx.strokeStyle = '#c9a24b'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(px, py, 2.5, 0, TAU); ctx.fill();
  const used = [];
  tag('الشمس (موقعنا)', px, py, used, sel === PLS[0], 14);
  H_(PLS[0], px, py); H_(GXS[0], gx, gy, 1e5);
  [[GXS[1], 121], [GXS[2], 280]].forEach(([g, l]) => {
    const th = -.841 + l * DG, d = Sx * .5 * sc;
    const tx = clamp(cx + Math.cos(th) * d, 60, W - 60), ty = clamp(cy + Math.sin(th) * d, 70, H - 80);
    const S = GS[g.t] || (GS[g.t] = mk(g.t)), z = 64;
    ga(.95); ctx.save(); ctx.translate(tx, ty);
    if (g.t === 'm31') { ctx.rotate(-.62); ctx.scale(1, .34); }
    ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(S, -z, -z, 2 * z, 2 * z);
    ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    tag(g.ar, tx - 20, ty + 28, used, sel === g, 0);
    ctx.font = '14px "Scheherazade New",serif';
    ctx.fillStyle = 'rgba(138,147,168,.9)'; ctx.textAlign = 'left';
    ctx.fillText(g.f[0][1], tx - 12, ty + 50);
    H_(g, tx, ty, 46);
  });
}

const NB = SKY.filter(e => e.ly < 3000).map(e => {
  const x = dot(e.v, GX0), y = dot(e.v, GY);
  return { e, th: -.841 + Math.atan2(y, x), rf: Math.log(1 + e.ly / 10) / Math.log(281) };
});
function drawNb(sc, al) {
  AL = al; bgStars(.6);
  const cx = W / 2, cy = H * .5, Rr = Math.min(W, H) * .44 * sc;
  ctx.lineWidth = 1;
  [[10, '١٠ سنين ضوئية'], [100, '١٠٠'], [1000, '١٠٠٠'], [2800, '٢٨٠٠']].forEach(([d, t]) => {
    const r = Rr * Math.log(1 + d / 10) / Math.log(281);
    ga(.3); ctx.strokeStyle = '#8a93a8'; ctx.setLineDash([2, 5]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ga(.7); ctx.font = '13px "Scheherazade New",serif'; ctx.fillStyle = '#8a93a8';
    ctx.textAlign = 'center'; ctx.fillText(t, cx, cy - r - 6);
  });
  ga(.5); ctx.strokeStyle = '#6f9bff';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(-.841) * Rr * 1.05, cy + Math.sin(-.841) * Rr * 1.05); ctx.stroke();
  ctx.fillStyle = '#6f9bff'; ctx.font = '14px "Scheherazade New",serif'; ctx.textAlign = 'center';
  ctx.fillText('نحو مركز المجرة', cx + Math.cos(-.841) * Rr * 1.05, cy + Math.sin(-.841) * Rr * 1.05 - 8);
  ctx.globalCompositeOperation = 'lighter';
  const used = [];
  for (const n of NB) {
    const x = cx + Math.cos(n.th) * Rr * n.rf, y = cy + Math.sin(n.th) * Rr * n.rf;
    const r = Math.max(2, 4 - n.e.mag * .6);
    glow(x, y, r * 5, n.e.col, .85);
    ga(1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * .6, 0, TAU); ctx.fill();
    n.x = x; n.y = y;
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const n of NB) { tag(n.e.ar, n.x, n.y, used, sel === n.e); H_(n.e, n.x, n.y); }
  glow(cx, cy, 26, '#ffd36b', 1); ga(1); ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, TAU); ctx.fill();
  tag('الشمس', cx, cy, used, true, 10); H_(PLS[0], cx, cy);
}
