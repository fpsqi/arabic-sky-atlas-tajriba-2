CITY.forEach((c, i) => {
  const o = document.createElement('option'); o.value = i; o.textContent = c[0];
  document.getElementById('city').appendChild(o);
});
function setObs(n, lat, lon) {
  obs.n = n; obs.lat = lat; obs.lon = lon;
  ECk = ''; clock(); dirty = true;
}
document.getElementById('city').onchange = e => { const c = CITY[e.target.value]; setObs(c[0], c[1], c[2]); };
document.getElementById('tGeo').onclick = () => {
  if (!navigator.geolocation) return toast('جهازك لا يدعم تحديد الموقع، اختر مدينة من القائمة');
  navigator.geolocation.getCurrentPosition(
    p => setObs('موقعك (' + num(p.coords.latitude, 1) + '° شمالًا)', p.coords.latitude, p.coords.longitude),
    () => toast('تعذّر تحديد موقعك، اختر مدينة من القائمة'), { timeout: 8000 });
};
document.getElementById('tNow').onclick = () => tset(0);
document.getElementById('tM').onclick = () => tset(tOff - 36e5);
document.getElementById('tP').onclick = () => tset(tOff + 36e5);
function tset(v) { tOff = v; ECk = ''; clock(); dirty = true; }
function tonight() { const d = new Date(); d.setHours(21, 0, 0, 0); return d.getTime() - Date.now(); }
document.getElementById('tNight').onclick = () => tset(tonight());
[['gFig', 'f'], ['gLines', 'l'], ['gNames', 'n'], ['gGrid', 'grid']].forEach(([id, k]) => {
  document.getElementById(id).onclick = e => {
    show_[k] = show_[k] ? 0 : 1;
    e.currentTarget.setAttribute('aria-pressed', !!show_[k]);
    dirty = true;
  };
});

function fill(q) {
  q = (q || '').trim().toLowerCase();
  const it = document.getElementById('items'); it.innerHTML = '';
  let c = 0;
  const sec = (t, arr) => {
    const a = arr.filter(e =>
      !q || e.ar.includes(q) || (e.lat || '').toLowerCase().includes(q) || (e.con || '').includes(q));
    if (!a.length) return;
    c += a.length;
    const h = document.createElement('h4'); h.textContent = t; it.appendChild(h);
    a.forEach(e => {
      const b = document.createElement('button');
      b.innerHTML = '<span style="font:400 21px \'Scheherazade New\',serif;color:var(--ink)">' + e.ar +
        '</span><span>' + (e.lat || '') + '</span>';
      b.onclick = () => { document.getElementById('list').classList.remove('open'); focusOn(e); };
      it.appendChild(b);
    });
  };
  sec('الشمس والقمر والكواكب', PLS);
  sec('المجرات', GXS);
  sec('النجوم والعناقيد (من الأقرب إلى الأبعد)', [...SKY].sort((a, b) => a.ly - b.ly));
  const n = document.createElement('small');
  n.innerHTML = c
    ? 'المرجع الرئيس: الصوفي، <b>صور الكواكب الثابتة</b> (٩٦٤م)، وكتب الأنواء ومنازل القمر.<br>'
      + 'الإحداثيات حديثة تقريبية، ومواقع الكواكب والقمر محسوبة حسابًا تقريبيًا، وقد تفرق قليلًا عن برامج الرصد الدقيقة.'
    : 'لا نتائج. جرّب اسمًا آخر.';
  it.appendChild(n);
}
document.getElementById('openList').onclick = () => {
  document.getElementById('list').classList.add('open');
  document.getElementById('q').value = ''; fill('');
  document.getElementById('q').focus();
};
document.getElementById('closeList').onclick = () => document.getElementById('list').classList.remove('open');
document.getElementById('q').oninput = e => fill(e.target.value);

function buildNight() {
  const b = document.getElementById('nightBody');
  const ph = moonPhase(), man = moonMansion();
  const list = tonightList(12);
  const sunAlt = altOf(ephem().su.v);
  let html = '';
  html += '<div class="card"><h3>حال السماء الآن</h3><div class="moonline">' +
    (sunAlt > 0 ? 'الشمس فوق الأفق الآن، والسماء نهارية.' : 'الشمس تحت الأفق الآن، والسماء ليلية.') +
    ' القمر في منزلة <b>' + man.name + '</b>، و<b>' + ph.name + '</b> بنسبة إضاءة <b>' +
    num(ph.illum * 100, 0) + '٪</b>.</div></div>';
  html += '<div class="card"><h3>أبرز ما يُرى الآن فوق الأفق</h3>';
  if (!list.length) html += '<div class="moonline">لا نجوم لامعة فوق الأفق بمقدار كافٍ في هذه اللحظة.</div>';
  else {
    html += '<table>';
    for (const r of list.slice(0, 14))
      html += '<tr><td>' + r.e.ar + '</td><td>' + num(r.alt, 0) + '° · ' + card(r.az) + '</td></tr>';
    html += '</table>';
  }
  html += '</div>';
  const cons = CONS.map(c => {
    const q = azalt(c.cv); return { c, alt: q.alt / DG, az: ((q.az / DG) + 360) % 360 };
  }).filter(x => x.alt > 15).sort((a, b) => b.alt - a.alt);
  html += '<div class="card"><h3>الأبراج فوق الأفق</h3>';
  if (!cons.length) html += '<div class="moonline">لا أبراج مرتفعة الآن.</div>';
  else {
    html += '<table>';
    for (const x of cons.slice(0, 10))
      html += '<tr><td>' + x.c.ar + '</td><td>ارتفاع ' + num(x.alt, 0) + '° · ' + card(x.az) + '</td></tr>';
    html += '</table>';
  }
  html += '</div>';
  html += '<div class="card"><h3>منازل القمر</h3><div class="moonline">' +
    'منازل القمر ثمانٍ وعشرون، ينزل القمر كل ليلة منزلة منها، وعليها قام تقويم الأنواء عند العرب. ' +
    'القمر الليلة في <b>' + man.name + '</b> وهي المنزلة رقم <b>' + num(man.i + 1, 0) + '</b>.</div></div>';
  html += '<div class="card"><h3>مصادر التراث</h3><div class="moonline">' +
    'الصوفي، <b>صور الكواكب الثابتة</b> (٩٦٤م) · ابن قتيبة، <b>الأنواء</b> · الدينوري، <b>الأنواء</b> · ' +
    'الميداني، <b>مجمع الأمثال</b> · أحمد بن ماجد، <b>الفوائد في أصول علم البحر</b> · ' +
    'البتاني، <b>الزيج الصابئ</b> · البيروني في تقدير أبعاد الأرض.</div></div>';
  b.innerHTML = html;
}
document.getElementById('openNight').onclick = () => { buildNight(); document.getElementById('night').classList.add('open'); };
document.getElementById('closeNight').onclick = () => document.getElementById('night').classList.remove('open');

let tour = null;
document.getElementById('tTour').onclick = e => {
  if (tour) {
    clearInterval(tour); tour = null;
    e.currentTarget.setAttribute('aria-pressed', 'false'); return;
  }
  e.currentTarget.setAttribute('aria-pressed', 'true');
  hintOff();
  tgtS = (Math.floor(s) + 1) % 5;
  tour = setInterval(() => { tgtS = (Math.round(s) + 1) % 5; }, 7000);
};

document.getElementById('share').onclick = async () => {
  const e = sel;
  if (!e) return;
  const txt = e.ar + ' — ' + e.lat + '\n\nفي التراث: ' + e.her + '\n\nفي العلم: ' + e.sci +
    '\n\nالمصدر: ' + e.src + '\n— الأطلس الفلكي بتراث العربي';
  try {
    if (navigator.share) await navigator.share({ title: 'الأطلس الفلكي — ' + e.ar, text: txt });
    else { await navigator.clipboard.writeText(txt); toast('نُسخ النص'); }
  } catch (_) { toast('تعذّرت المشاركة'); }
};

let toastT = null;
function toast(t) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div'); el.id = 'toast';
    el.style.cssText = 'position:fixed;bottom:calc(24px + env(safe-area-inset-bottom,0px));left:50%;'
      + 'transform:translateX(-50%);background:rgba(6,9,17,.94);border:1px solid rgba(216,174,92,.4);'
      + 'color:#eef1f7;padding:9px 16px;border-radius:9px;font:500 14px "Reem Kufi",sans-serif;'
      + 'z-index:20;opacity:0;transition:opacity .25s;pointer-events:none;max-width:80%;text-align:center';
    document.body.appendChild(el);
  }
  el.textContent = t;
  requestAnimationFrame(() => { el.style.opacity = 1; });
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.style.opacity = 0; }, 2600);
}

addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('list').classList.remove('open');
    document.getElementById('night').classList.remove('open');
    hide();
  }
  if (e.key === '/' && !e.target.matches('input')) { e.preventDefault(); document.getElementById('openList').click(); }
  if (e.key === 'n' && !e.target.matches('input')) document.getElementById('openNight').click();
});
addEventListener('resize', size);

if (altOf(ephem().su.v) > -6) tOff = tonight();
size(); clock(); loop();
setInterval(() => { clock(); if (s > 2.5) dirty = true; }, 30000);
try { document.fonts.load('20px "Scheherazade New"').then(() => { dirty = true; }); } catch (_) {}
