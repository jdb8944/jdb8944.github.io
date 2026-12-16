{
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)], wait = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, o = {}, ...kids) => { const n = Object.assign(document.createElement(tag), o); n.append(...kids); return n; };

// ── 아이콘 ──
const ICON = {
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M14.5 5l-7 7 7 7"/>', share: '<path d="M12 15V4M8 7.5L12 3.5l4 4M6 11H5v9h14v-9h-1"/>',
  expo: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M12 8.5v5M9.5 11h5M9.5 16h5"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>',
  blur: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="2.6 2.7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l-3.5 2"/>',
  flip: '<path d="M4 8h4l1.5-2.5h5L16 8h4v11H4z"/><path d="M9 13a3 3 0 015.4-1.4M15 14a3 3 0 01-5.4 1.4M14.6 9.9v1.9h-1.9M9.4 17.1v-1.9h1.9"/>',
  cmp: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8M10 9.8L7.8 12l2.2 2.2M14 9.8l2.2 2.2-2.2 2.2"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'
};
for (const n of all('[data-i]')) n.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n.dataset.i]}</svg>`);

// 카메라를 바꾸거나 더할 때는 이 목록만 고치면 된다.
const CAMS = { 'FX5 S-Log3': [800, 4000, 12800], 'FX5 S-Cinetone': [320, 1600, 5000], 'FX3 S-Log3': [800, 12800], 'FX3 S-Cinetone': [100, 2000],
  'FX2 S-Log3': [800, 4000], 'FX2 S-Cinetone': [125, 500], 'S1M2 V-Log': [640, 5000], 'S1M2 LogC3': [500, 4000], '알렉사 미니': [800], '포켓 4P D-Log': [400], '포켓 4P D-Log2': [1600] };
const ISOS = [100,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,5000,6400,8000,10000,12800,16000,20000,25600];
const FPS = [23.976,24,25,29.97,30,48,50,59.94,60,100,119.88,120], ANGLES = [11.25,22.5,45,90,144,172.8,180,216,270,360];
const STOPS = [1,1.2,1.3,1.4,1.5,1.8,2,2.2,2.5,2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8,9,10,11,13,14,16,18,20,22];

const S = { tab: 'color', first: 'color', cam: 'FX5 S-Log3 · 800', iso: 800, fps: 23.976, angle: 180, stop: 2.8, ref: '5600', pts: [], off: 0, offK: 0, offT: 0,
  yawFix: null, place: null, lens: 'wide', tele: 5, blur: false, folder: '', folders: [], X: null,
  area: 'spot', comp: 0, ndOn: 1, ndFmt: 'dens', sc: 'T', sh: 'angle', unit: 'lx', def: null, lensDef: 'wide', histo: 0, seen: 0 };
try { Object.assign(S, JSON.parse(localStorage.getItem('icf-meter') || '{}')); } catch {}
if (!['wide', 'crop', 'tele', 'ultra'].includes(S.lens)) S.lens = 'wide';
S.tab = S.first; if (S.lensDef !== 'last') S.lens = S.lensDef;
const save = () => { try { localStorage.setItem('icf-meter', JSON.stringify(S)); } catch {} };
let tt; function toast(t, act) {
  (document.querySelector('dialog[open]') || document.body).append($('toast'));
  $('toast').replaceChildren(t); if (act) $('toast').append(el('button', { textContent: act[0], onclick: () => { $('toast').hidden = true; act[1](); } }));
  $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, act ? 9000 : 2600);
}
const num = v => String(+(+v).toPrecision(6)), fpsT = v => num(+(+v).toFixed(2)), spd = (a, f) => '1/' + num(+(360 * f / a).toFixed(360 * f / a < 10 ? 1 : 0)), shT = a => S.sh === 'speed' ? spd(a, S.fps) : num(a) + '°', stT = v => S.sc + v, comma = k => k.toLocaleString('ko-KR');

// ── 카메라 ──
let track = null, lockRef = null, held = false, busy = false, raw = null, now = null, note = '', state = '', scene = null, devs = [], front = false, flashRef = null;
const pix = document.createElement('canvas'); pix.width = pix.height = 24;
const px = pix.getContext('2d', { willReadFrequently: true });
const lin = c => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const BACK = { facingMode: { ideal: 'environment' } };
const ids = () => { const r = {}; for (const d of devs) { const q = roleOf(d.label); if (q && !r[q]) r[q] = d.deviceId; } return r; };
const lenses = () => { const r = ids(); return ['wide', 'crop', ...(r.tele ? ['tele'] : []), ...(r.ultra ? ['ultra'] : [])]; };
const crop = () => !front && S.lens === 'crop' ? 2 : 1;
const lensName = () => front ? '1×' : { wide: '1×', crop: '2×', tele: S.tele + '×', ultra: '0.5×' }[S.lens];
const lensFov = () => front ? 70 : { wide: 69, crop: 69, ultra: 104, tele: S.tele == 3 ? 26 : 17 }[S.lens];

async function openStream(video) {
  const old = $('v').srcObject; track = null; old?.getTracks().forEach(t => { t.onended = t.onmute = null; t.stop(); });
  const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 }, ...video }, audio: false });
  const t = s.getVideoTracks()[0];
  t.onended = t.onmute = () => dropRef('카메라가 잠깐 멈췄어요. 숫자를 눌러 다시 재 주세요');
  $('v').srcObject = s; await $('v').play().catch(() => {}); track = t;
}
// 렌즈가 저절로 바뀌면 값이 틀어지므로 렌즈 하나를 콕 집어 연다.
async function openCamera() {
  if (front) await openStream({ facingMode: { exact: 'user' } });
  else {
    if (!devs.length) { await openStream(BACK); devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); }
    if (!lenses().includes(S.lens)) S.lens = 'wide';
    const id = ids()[S.lens === 'crop' ? 'wide' : S.lens];
    if (id && track?.getSettings().deviceId !== id) { try { await openStream({ deviceId: { exact: id } }); } catch { S.lens = 'wide'; await openStream(BACK); } }
    else if (!track) await openStream(BACK);
  }
  fit();
}
function fit() { $('v').style.transform = `${front ? 'scaleX(-1) ' : ''}scale(${crop() * (S.blur ? 1.15 : 1)})`; for (const b of all('[data-lens]')) b.innerHTML = lensName() + (!front && S.lens === 'crop' ? '<small>확대</small>' : ''); }
async function swap(change) {
  if (busy || !track) return;
  const before = [S.lens, front]; busy = true; change(); hold(false);
  // 1배와 2배는 같은 렌즈라 기준을 다시 잡을 필요가 없다.
  if (!front && !before[1] && ['wide', 'crop'].includes(before[0]) && ['wide', 'crop'].includes(S.lens)) { busy = false; raw = null; save(); fit(); return; }
  lockRef = now = raw = null; state = '렌즈를 바꾸는 중이에요'; paint();
  try { await openCamera(); state = ''; busy = false; save(); if (S.tab === 'color') await auto(); else paint(); }
  catch { busy = false; [S.lens, front] = before; state = ''; stopped('렌즈를 바꾸지 못했어요. 다시 켜 주세요'); }
}
for (const b of all('[data-lens]')) b.onclick = () => front ? toast('앞 카메라는 렌즈가 하나예요') : swap(() => { const l = lenses(); S.lens = l[(l.indexOf(S.lens) + 1) % l.length]; });
$('tFlip').onclick = () => { if (!front && track && !busy) toast('배우 자리에 서서 얼굴을 비춰 보세요'); swap(() => front = !front); };

const camera = mode => track.applyConstraints({ advanced: [{ whiteBalanceMode: mode }] });
const canLock = () => (track?.getCapabilities?.().whiteBalanceMode || []).includes('manual');
function dropRef(why) { if (busy) return; if (lockRef) note = why || ''; lockRef = null; now = null; hold(false); paint(); }
// 화면 안에서 찍은 사진에는 아이폰이 계산한 색온도와 노출값이 그대로 들어 있다.
async function shoot() {
  const late = wait(8000).then(() => { throw new Error('시간 초과'); });
  const blob = await Promise.race([new ImageCapture(track).takePhoto(), late]);
  const x = readExif(await blob.slice(0, 262144).arrayBuffer()) || {};
  $('diag').textContent = `색온도 ${x.kelvin ?? '없음'} · 감도 ${x.iso ?? '없음'} · 셔터 ${x.time ? '1/' + Math.round(1 / x.time) : '없음'} · 조리개 ${x.stop ? x.stop.toFixed(2) : '없음'}`;
  return x;
}
function seenBox() { const v = $('v'), w = v.videoWidth, h = v.videoHeight, b = $('view').getBoundingClientRect(), s = Math.max(b.width / w, b.height / h) * crop(); return [Math.min(w, b.width / s), Math.min(h, b.height / s), s]; }
function sample(area = 'spot') {
  const v = $('v'), w = v.videoWidth, h = v.videoHeight;
  if (!w || v.readyState < 2) return null;
  // 종이는 동그라미 안쪽 네모, 공간은 화면에 보이는 만큼을 읽는다.
  const full = area === 'full'; let [a, c2, s] = seenBox(); if (!full) a = c2 = Math.min($('aim').offsetWidth * 0.68 / s, w, h);
  if (!(a > 1)) return null;
  px.drawImage(v, (w - a) / 2, (h - c2) / 2, a, c2, 0, 0, 24, 24);
  const d = px.getImageData(0, 0, 24, 24).data, c = [0, 0, 0]; let clip = 0;
  for (let i = 0; i < d.length; i += 4) { for (let j = 0; j < 3; j++) c[j] += lin(d[i + j]) / 576; if (Math.max(d[i], d[i + 1], d[i + 2]) > 250) clip++; }
  return { rgb: c, dark: c[1] < 0.015, clip: clip > (full ? 300 : 60) };
}
async function average(n = 12, area = 'spot') {
  const c = [0, 0, 0]; let k = 0;
  for (let i = 0; i < n; i++) { const s = sample(area); if (s && !s.clip && !s.dark) { s.rgb.forEach((x, j) => c[j] += x); k++; } await wait(60); }
  return k > n / 2 ? c.map(x => x / k) : null;
}
const ratio = c => [Math.log(c[0] / c[1]), Math.log(c[2] / c[1])];
// 색 비율이 멈출 때까지 기다린다.
async function settle(max = 5000) {
  let last = null, calm = 0;
  for (let t = 0; t < max && calm < 5; t += 200) {
    await wait(200); const s = sample(); if (!s) continue;
    const q = ratio(s.rgb);
    calm = last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 0.012 ? calm + 1 : 0; last = q;
  }
}
// 내장 기준: 자동 화이트밸런스가 멈추면 사진으로 그 순간의 색온도를 읽고, 바로 고정한다.
async function auto() {
  if (busy || !track) return false;
  busy = true; hold(false); lockRef = null; now = null; raw = null; note = ''; state = '색온도를 재는 중이에요. 잠시 그대로 들고 계세요'; paint();
  let x = null, ok = false;
  try {
    for (let turn = 0; turn < 2 && !ok; turn++) {
      if (canLock()) await camera('continuous');
      await wait(500); await settle(4000);
      const before = sample(); x = await shoot();
      if (canLock()) { await camera('manual'); await wait(350); }
      // 찍는 사이에 화이트밸런스가 움직였으면 한 번 더 한다.
      const after = sample(), a = before && ratio(before.rgb), b = after && ratio(after.rgb);
      ok = !a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
    }
  } catch {}
  const e = exifEV(x), k = x?.kelvin;
  if (Number.isFinite(e)) setEv(e);
  state = '';
  if (k >= 1500 && k <= 15000) {
    const base = { mired: 1e6 / k, duv: neutralDuv(k) };
    scene = base;
    // 공간 전체는 지금 화면의 평균색을 아이폰이 읽은 색온도로 보고, 거기서 달라진 만큼만 따라간다.
    if (canLock()) { const full = await average(5, 'full'); lockRef = { id: 'auto', rgb: [1, 1, 1], full, ...base }; } else now = tune(base, S.pts);
    $('lamp').hidden = true;
  } else { note = '색온도를 못 읽었어요. 조명으로 기준을 잡아 주세요'; $('lamp').hidden = false; }
  busy = false; paint(); return !!lockRef;
}
// 사진에 색온도가 없을 때만 쓰는 예비 방법: 아는 조명으로 기준을 잡는다.
async function lock() {
  if (busy || !track) return;
  if (!canLock()) { state = '이 브라우저는 화이트밸런스를 고정할 수 없어요'; return paint(); }
  const k = +S.ref;
  busy = true; hold(false); lockRef = null; now = null; raw = null; note = ''; state = k + 'K 기준을 잡는 중이에요. 움직이지 마세요'; paint();
  try {
    await camera('continuous'); await wait(800); await settle(); await camera('manual'); await wait(500);
    const rgb = await average();
    if (rgb) { lockRef = { id: 'lamp', rgb, mired: 1e6 / k, duv: neutralDuv(k) }; state = ''; } else note = '너무 밝거나 어두워요. 흰 종이를 다시 비춰 주세요';
  } catch { note = '기준을 잡지 못했어요. 앱을 닫았다 열어 주세요'; }
  if (!lockRef) state = '';
  busy = false; paint();
}
const measure = (rgb, tuned = true, area = 'spot') => {
  const r = readLight(rgb, area === 'full' && lockRef.full || lockRef.rgb, fromMired(lockRef.mired, lockRef.duv));
  return tuned && lockRef.id === 'auto' ? tune(r, S.pts) : r;
};
setInterval(() => {
  if (S.tab !== 'color' || busy || held || !lockRef || document.hidden) return;
  const s = sample(S.area); if (!s) return;
  state = s.clip ? S.area === 'full' ? '너무 밝아요' : '너무 밝아요. 종이를 조금 돌려 주세요' : s.dark ? '너무 어두워요' : '';
  if (!state) {
    const r = measure(s.rgb, true, S.area);
    if (r) { raw = raw && Math.abs(raw.mired - r.mired) < 40 ? { mired: raw.mired + (r.mired - raw.mired) * .25, duv: raw.duv + (r.duv - raw.duv) * .25 } : r; now = raw; }
  }
  paint();
}, 120);
function hold(on) { held = on; $('tHold').setAttribute('aria-pressed', on); }
// 화면과 기록에 쓰는 값
const value = r => r && { k: Math.round((1e6 / r.mired + S.offK) / 50) * 50, t: +(tintOf(r) + S.offT).toFixed(1), duv: r.duv };
const tintT = t => !t ? '0' : (t > 0 ? '초록 ' : '마젠타 ') + Math.abs(t).toFixed(1), tintS = t => !t ? '0' : (t > 0 ? 'G' : 'M') + Math.abs(t).toFixed(1);

// ── 노출 ──
let ev = null, evAt = 0;
const hm = t => t == null ? '없음' : new Date(t).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function setEv(e) { ev = e; evAt = Date.now(); paintNd(); }
function nd() {
  if (ev == null) return { a: 'ND –', b: '밝기를 재 주세요' };
  const st = ndStops(ev + S.off, S) - S.comp, w = Math.max(0, Math.round(st)), rest = st - w;
  const b = Math.abs(rest) < .1 ? '적정' : Math.abs(rest).toFixed(1) + '스톱 ' + (rest > 0 ? '밝음' : w ? '어두움' : '부족');
  return { a: 'ND ' + (!w ? 0 : S.ndFmt === 'frac' ? '1/' + 2 ** w : (w * .3).toFixed(1)), b: (w ? w + '스톱 · ' : '') + b };
}
function paintNd() {
  const n = nd(), c = $('cond'); c.hidden = !S.ndOn; c.replaceChildren(el('span', { className: 'nd' }, n.a, el('small', { textContent: n.b })));
  for (const [a, b] of [['FPS', fpsT(S.fps)], ['ISO', S.iso], ['조리개', stT(S.stop)], ['셔터', shT(S.angle)], ...(S.comp ? [['보정', compT(S.comp)]] : [])]) c.append(el('span', {}, el('small', { textContent: a }), String(b)));
  $('ev').textContent = ev == null ? 'EV –' : 'EV ' + ev.toFixed(1); $('evm').disabled = $('evp').disabled = ev == null;
  $('evT').textContent = ev == null ? '아직 재지 않았어요.' : `${hm(evAt)}에 쟀어요. 약 ${lux(ev)}, ${n.a} (${n.b})`;
  paintEx();
}
const luxT = l => { if (S.unit === 'fc') l /= 10.764; return comma(l < 10 ? +l.toFixed(1) : +l.toPrecision(2)) + (S.unit === 'fc' ? ' fc' : ' lx'); }, lux = e => luxT(luxOf(e + S.off)), compT = c => (c > 0 ? '+' : c < 0 ? '−' : '') + Math.abs(c);
async function meter() {
  if (busy || !track) return;
  busy = true; state = '밝기를 재는 중이에요'; paint();
  let e = null; try { e = exifEV(await shoot()); } catch {}
  busy = false; state = '';
  if (Number.isFinite(e)) { setEv(e); toast('밝기를 다시 쟀어요'); } else toast('노출값을 읽지 못했어요');
  paint();
}
$('shot').onclick = $('exShot').onclick = meter;
$('evm').onclick = () => setEv(ev - 1 / 3); $('evp').onclick = () => setEv(ev + 1 / 3);
$('cond').onclick = () => { paintSet(); $('condD').showModal(); };
// 자주 쓰는 촬영 조건을 기본값으로 둔다.
const COND = ['cam', 'iso', 'fps', 'angle', 'stop', 'comp'];
$('defSave').onclick = () => { S.def = Object.fromEntries(COND.map(k => [k, S[k]])); save(); paintSet(); toast('지금 조건을 기본값으로 저장했어요'); };
$('defLoad').onclick = () => { Object.assign(S, S.def); save(); $('cam').value = S.cam; fills(); paintSet(); paintNd(); toast('기본값으로 되돌렸어요'); };

// 노출 도구
const W = { iso: ['감도', ISOS, num], angle: ['셔터', ANGLES, x => shT(x)], stop: ['조리개', STOPS, x => stT(x)] };
S.X ||= { iso: S.iso, angle: S.angle, stop: S.stop, res: 'stop' };
function buildEx() {
  $('wheels').replaceChildren(...Object.entries(W).map(([key, [name, list, text]]) => {
    const r = S.X.res === key, box = el('div', { className: 'wh' + (r ? ' r' : '') }, el('button', { textContent: r ? name + ' 계산' : name, onclick: () => { if (S.X.res === key) return; S.X.res = key; save(); buildEx(); } }));
    if (r) { box.append(el('div', { className: 'res', id: 'exV' })); return box; }
    const roll = el('div', { className: 'roll', tabIndex: 0 }, ...list.map(v => el('i', { textContent: text(v) }))); roll.setAttribute('aria-label', name);
    roll.onscroll = () => { const v = list[clamp(Math.round(roll.scrollTop / 26), 0, list.length - 1)]; if (v !== S.X[key]) { S.X[key] = v; save(); paintEx(); } };
    roll.onclick = e => { const i = [...roll.children].indexOf(e.target); if (i >= 0) roll.scrollTo({ top: i * 26, behavior: 'smooth' }); };
    box.append(roll); requestAnimationFrame(() => roll.scrollTop = list.indexOf(S.X[key]) * 26); return box;
  }));
  paintEx();
}
function paintEx() {
  if ($('exTool').hidden || !$('exV')) return;
  let big = '–', small = '';
  if (ev != null) {
    const x = S.X, v = solve(ev + S.off - S.comp, { ...x, fps: S.fps }, x.res);
    if (x.res === 'stop') big = S.sc + (v < 10 ? v.toFixed(1) : Math.round(v));
    if (x.res === 'iso') big = 'ISO ' + comma(v < 100 ? Math.round(v) : +v.toPrecision(2));
    if (x.res === 'angle') big = v > 360 ? '빛 부족' : S.sh === 'speed' ? spd(v, S.fps) : num(+v.toFixed(v < 20 ? 1 : 0)) + '°';
    small = `${fpsT(S.fps)} fps · 약 ${lux(ev)} · ${S.comp ? '보정 ' + compT(S.comp) + ' · ' : ''}${hm(evAt)}에 잼`;
  } else small = '밝기를 재 주세요';
  $('exR').textContent = big; $('exV').textContent = big.replace('ISO ', ''); $('exI').textContent = small;
}
const openEx = on => { $('exTool').hidden = !on; document.querySelector('main').classList.toggle('ex', on); $('tEx').setAttribute('aria-pressed', on); if (on) { openCmp(false); buildEx(); } };
$('tEx').onclick = () => openEx($('exTool').hidden); $('exX').onclick = () => openEx(false);
$('exCopy').onclick = () => { Object.assign(S.X, { iso: S.iso, angle: S.angle, stop: S.stop }); save(); buildEx(); };

function fill(id, list, text) { $(id).replaceChildren(...list.map(x => new Option(text(x), x))); $(id).value = S[id]; $(id).onchange = () => { S[id] = +$(id).value; save(); if (id === 'fps' && S.sh === 'speed') { fills(); buildEx(); } paintNd(); }; }
const fills = () => { fill('iso', ISOS, num); fill('fps', FPS, num); fill('angle', ANGLES, shT); fill('stop', STOPS, stT); }; fills();
for (const [n, l] of Object.entries(CAMS)) $('cam').append(el('optgroup', { label: n }, ...l.map(i => new Option(n + ' · ' + i))));
$('cam').value = S.cam;
$('cam').onchange = () => { S.cam = $('cam').value; S.iso = +S.cam.split(' · ')[1]; $('iso').value = S.iso; save(); paintNd(); };

// ── 비교 ──
function openCmp(on) { $('cmp').hidden = !on; $('bCmp').classList.toggle('on', on); if (!on) flashRef = null; }
$('bCmp').onclick = () => { if (!$('cmp').hidden) return openCmp(false); const v = value(now); if (!v) return toast('색온도가 나온 다음 눌러 주세요'); openEx(false); flashRef = v; openCmp(true); paint(); };
$('cmpX').onclick = () => openCmp(false);
const diff = (a, b) => { const d = b.k - a.k, t = +(b.t - a.t).toFixed(1); return (d ? (d > 0 ? '+' : '−') + comma(Math.abs(d)) + 'K' : '같은 색온도') + (t ? ` · ${t > 0 ? '초록' : '마젠타'} 쪽 ${Math.abs(t).toFixed(1)}` : ''); };

// ── 해 ──
let day = null, dayKey = '', sel = Date.now(), live = true, R = null, yaw = null, magBad = false, sunNote = '', tiltOff = false, tiltOn = false;
const midnight = t => new Date(t).setHours(0, 0, 0, 0), DIR = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'], dir = a => DIR[Math.round(a / 45) % 8];
// 나침반은 자북을 가리킨다. 한국은 진북보다 약 8.7도 서쪽이라 그만큼 뺀다.
const declination = () => S.place && S.place[0] > 33 && S.place[0] < 39 && S.place[1] > 124 && S.place[1] < 132 ? -8.7 : 0;
let placeAt = 0;
function locate() {
  if (Date.now() - placeAt < 6e4) return; placeAt = Date.now();
  navigator.geolocation?.getCurrentPosition(p => { S.place = [p.coords.latitude, p.coords.longitude]; sunNote = ''; save(); paintSun(); },
    () => { placeAt = 0; sunNote = S.place ? '' : '위치 사용을 허용해 주세요'; paint(); }, { maximumAge: 6e5, timeout: 15000 });
}
// 방향 센서 허락은 누른 순간에 바로 물어야 한다.
async function tiltStart() {
  if (tiltOn) return;
  const ask = window.DeviceOrientationEvent?.requestPermission ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
  tiltOff = (await ask) !== 'granted';
  if (!tiltOff && !tiltOn) { tiltOn = true; addEventListener('deviceorientation', onTilt); }
  paint();
}
function onTilt(e) {
  if (e.alpha == null) return;
  R = attitude(e.alpha, e.beta, e.gamma);
  const h = e.webkitCompassHeading;
  magBad = e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 25;
  // 폰을 세우면 나침반이 튀므로, 적당히 기울었을 때만 방향을 맞추고 나머지는 자이로로 따라간다.
  if (h >= 0 && !magBad && e.beta > 10 && e.beta < 70 && Math.abs(e.gamma) < 30) {
    const d = wrap(h + declination() - topAzimuth(R));
    yaw = yaw == null ? d : wrap(yaw + (wrap(d - yaw + 180) - 180) * .05);
  }
}
const heading = () => yaw == null ? null : wrap(yaw + (S.yawFix || 0));
function paintSun() {
  if (live) sel = Date.now();
  const d = new Date(sel);
  $('clock').textContent = hm(sel) + ' · ' + d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' }); if (document.activeElement !== $('min') || live) $('min').value = d.getHours() * 60 + d.getMinutes();
  $('date').value = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  if (!S.place) return;
  const key = midnight(sel) + S.place.join();
  if (key !== dayKey) {
    dayKey = key; day = sunDay(midnight(sel), ...S.place);
    const i = clamp(day.path.reduce((m, s, j, l) => s.el > l[m].el ? j : m, 0), 1, 287), [p, q, r3] = [day.path[i - 1].el, day.path[i].el, day.path[i + 1].el];
    const top = sunAt(day.path[i].ms + 3e5 * (p - r3) / (2 * (p - 2 * q + r3)), ...S.place), at = t => t == null ? null : sunAt(t, ...S.place);
    day.noon = top;
    const tile = (n, t, sub) => el('button', { onclick: () => $('hours').hidden = !$('hours').hidden }, el('small', { textContent: n }), hm(t), el('small', { textContent: sub }));
    const r = at(day.rise), s = at(day.set);
    $('tiles').replaceChildren(tile('일출', day.rise, r ? dir(r.az) + ' ' + Math.round(r.az) + '°' : '–'), tile('남중', top.ms, '고도 ' + Math.round(top.el) + '°'), tile('일몰', day.set, s ? dir(s.az) + ' ' + Math.round(s.az) + '°' : '–'));
    $('hours').replaceChildren(...[['아침 블루아워', day.mb, day.mg], ['아침 골든아워', day.mg, day.mge], ['저녁 골든아워', day.eg, day.eb], ['저녁 블루아워', day.eb, day.ebe]].map(([n, a, b]) => el('p', {}, el('span', { textContent: n }), `${hm(a)} – ${hm(b)}`)));
    const pc = day.path.filter((_, i) => i % 6 === 0).map((s, i, l) => `${s.el < -6 ? '#55575a' : s.el < -4 ? '#7fa5c8' : s.el < 6 ? '#f0a65a' : '#f6ecd2'} ${(i / (l.length - 1) * 100).toFixed(1)}%`);
    $('min').style.setProperty('--g', `linear-gradient(90deg,${pc.join()})`);
  }
  const s = sunAt(sel, ...S.place);
  $('pos').textContent = `고도 ${Math.round(s.el)}° · ${dir(s.az)} ${Math.round(s.az)}°`;
}
function canvas(c) {
  const w = c.clientWidth, h = c.clientHeight, q = devicePixelRatio || 1;
  if (c.width !== Math.round(w * q) || c.height !== Math.round(h * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); }
  const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h];
}
const FONT = '-apple-system,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif';
let look = null; // 지금 렌즈가 보는 방위
function drawSky() {
  if (S.tab === 'sun' && !document.hidden) {
    const [g, w, h] = canvas($('sky')), v = $('v'), y = heading(), fov = 2 * Math.atan(Math.tan(lensFov() / 2 * RAD) / crop()) / RAD;
    const rt = v.videoWidth ? Math.max(v.videoWidth, v.videoHeight) / Math.min(v.videoWidth, v.videoHeight) : 16 / 9;
    look = R && y != null ? wrap(lensAzimuth(R) + y) : null;
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2 - 11, h / 2); g.lineTo(w / 2 + 11, h / 2); g.moveTo(w / 2, h / 2 - 11); g.lineTo(w / 2, h / 2 + 11); g.stroke();
    if (R && y != null) {
      const at = s => project(R, y, s.el, s.az, w, h, fov, rt), far = p => !p || Math.abs(p[0]) > 4000 || Math.abs(p[1]) > 4000;
      const line = (pts, color, width) => { g.lineWidth = width; g.strokeStyle = color; g.beginPath(); let on = false; for (const s of pts) { const p = s && at(s); if (far(p)) on = false; else { on ? g.lineTo(...p) : g.moveTo(...p); on = true; } } g.stroke(); };
      line(Array.from({ length: 73 }, (_, i) => ({ el: 0, az: i * 5 })), '#ffffff70', 1);
      if (day) {
        line(day.path.map(s => s.el > -1 ? s : null), '#ffc46b', 2.5); g.font = '600 13px ' + FONT; g.textAlign = 'center';
        for (let i = 0; i < 288; i += 12) { const s = day.path[i], p = s.el > -1 ? at(s) : null; if (far(p)) continue; g.fillStyle = '#ffc46b'; g.beginPath(); g.arc(p[0], p[1], 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText(new Date(s.ms).getHours() + '시', p[0], p[1] - 12); g.shadowBlur = 0; }
        const s = sunAt(sel, ...S.place), p = at(s);
        if (!far(p)) { g.lineWidth = 4; g.strokeStyle = s.el > -.833 ? '#ffc46b' : '#999'; g.beginPath(); g.arc(p[0], p[1], 18, 0, 7); g.stroke(); }
      }
    }
    drawTape(); paint();
  }
  requestAnimationFrame(drawSky);
}
function drawTape() {
  const [g, w, h] = canvas($('tape')), c = look ?? 180, pd = w / 62; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let a = Math.ceil((c - 32) / 5) * 5; a <= c + 32; a += 5) {
    const x = w / 2 + (a - c) * pd, b = wrap(a), big = b % 10 === 0; if (Math.abs(x - w / 2) < 34) continue;
    g.globalAlpha = Math.max(.12, 1 - Math.abs(x - w / 2) / (w / 2)) * (look == null ? .4 : 1); g.fillStyle = '#b9b8b4';
    g.fillRect(x - .5, 8, 1, big ? 8 : 4); if (big) { g.font = '12px ' + FONT; g.fillText(b % 90 === 0 ? DIR[b / 45] : b, x, 28); }
  }
  g.globalAlpha = 1; g.fillStyle = '#f4f5f5'; g.font = '600 16px ' + FONT; g.fillText(look == null ? '방향 –' : Math.round(look) % 360 + '°', w / 2, h / 2);
  if (look != null) { g.fillStyle = magBad ? '#ff6b5e' : '#5fe07a'; g.beginPath(); g.arc(w / 2 + 27, h / 2, 3, 0, 7); g.fill(); }
}
$('min').oninput = () => { live = false; sel = midnight(sel) + $('min').value * 6e4; paintSun(); };
$('date').onchange = () => { if (!$('date').value) return paintSun(); const [y, m, d] = $('date').value.split('-'), o = new Date(sel); live = false; sel = new Date(y, m - 1, d, o.getHours(), o.getMinutes()).getTime(); paintSun(); };
$('date').onclick = () => { try { $('date').showPicker(); } catch {} };
$('now').onclick = () => { live = true; paintSun(); };
setInterval(() => { if (S.tab === 'sun' && live && !document.hidden) paintSun(); }, 15000);
// 화면 가운데에 실제 해를 두고 누르면 나침반 오차를 없앤다.
$('align').onclick = () => {
  if (!S.place || !R || yaw == null) return toast('먼저 방향이 잡혀야 해요');
  const s = sunAt(Date.now(), ...S.place); if (s.el < 0) return toast('해가 떠 있을 때 맞출 수 있어요');
  S.yawFix = wrap(s.az - lensAzimuth(R) - yaw); live = true; save(); paintSun(); toast('해에 맞췄어요');
};
// 좌우로 밀어서 조금씩 맞춘다.
let drag = null;
$('view').onpointerdown = e => { if (S.tab === 'sun' && yaw != null && e.target === $('sky')) { drag = [e.clientX, S.yawFix || 0]; $('view').setPointerCapture(e.pointerId); } };
$('view').onpointermove = e => { if (drag) S.yawFix = wrap(drag[1] - (e.clientX - drag[0]) * .08); };
$('view').onpointerup = $('view').onpointercancel = () => { if (drag) save(); drag = null; };

// ── 화면 ──
for (const [id, l] of [['kl', [2000, 3000, 4000, 5000, 6000, 7000, 8000].map(comma)], ['tl', ['G 5', '2.5', '0', '2.5', 'M 5']]]) $(id).replaceChildren(...l.map(t => el('span', { textContent: t })));
const put = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
function paint() {
  let m = '';
  if (track || state) {
    if (S.tab === 'color') m = state || (held ? '고정했어요' : lockRef ? '' : now ? '이 브라우저에서는 실시간으로 바뀌지 않아요' : note || '숫자를 누르면 다시 재요');
    else m = state || sunNote || (!S.place ? '위치를 찾고 있어요' : tiltOff ? '앱을 다시 열고 방향 센서를 허용해 주세요' : !tiltOn || !R ? '화면을 누르면 해 길이 나와요' : magBad ? '나침반이 부정확해요. 폰을 8자로 돌려 주세요' : yaw == null ? '폰을 비스듬히 눕혀 방향을 잡아 주세요' : '');
  }
  if ($('msg').textContent !== m) $('msg').replaceChildren(...(m ? [el('span', { textContent: m })] : []));
  const v = value(now), bk = $('kb').lastChild, bt = $('tb').lastChild;
  put('k', v ? comma(v.k) : '– –'); put('tint', v ? tintS(v.t) : ''); $('tint').style.color = !v || Math.abs(v.t) < .7 ? '' : v.t > 0 ? '#8fd39c' : '#f0a3c5';
  bk.hidden = bt.hidden = !v;
  if (v) { bk.style.left = clamp((v.k - 2000) / 60 , 0, 100) + '%'; bt.style.left = clamp((5 - v.t) * 10, 0, 100) + '%'; }
  { const sk = scene && value(tune(scene, S.pts)).k, d = sk && v ? Math.round((v.k - sk) / 10) * 10 : null; put('scene', '장면 전체 ' + (sk ? comma(sk) + 'K' : '–')); put('sdiff', d == null ? '' : Math.abs(d) < 30 ? '거의 같아요' : comma(Math.abs(d)) + 'K ' + (d > 0 ? '더 높아요' : '더 낮아요')); }
  if (flashRef) { const f = x => x ? `${comma(x.k)}K · ${tintT(x.t)}` : '–'; put('cR', f(flashRef)); put('cN', f(v)); put('cD', v ? diff(flashRef, v) : '–'); }
  for (const id of ['lock', 'read', 'shot', 'exShot', 'tFlip']) $(id).disabled = !track || busy;
  $('bSet').classList.toggle('on', !!(S.offK || S.offT || S.off)); $('tHist').classList.toggle('new', !!caps.length && caps[0].id > S.seen);
  for (const b of $('area').children) b.setAttribute('aria-pressed', S.area === b.dataset.a);
  $('area').hidden = S.tab !== 'color' || !track; $('aim').hidden = S.tab !== 'color' || S.area === 'full'; $('hg').hidden = S.tab !== 'color' || !S.histo || !track;
  $('tHold').disabled = !now; $('tBlur').setAttribute('aria-pressed', S.blur); $('tFlip').setAttribute('aria-pressed', front);
}
function paintSet() {
  for (const b of all('[data-s]')) { const [k, v] = b.dataset.s.split(':'); b.classList.toggle('w', String(S[k]) === v); }
  $('defLoad').disabled = !S.def;
  for (const b of all('[data-k]')) { b.disabled = !track || busy; b.textContent = b.dataset.k + 'K' + (S.pts.some(p => p.k === +b.dataset.k) ? ' 저장됨' : ''); }
  $('unfix').disabled = !S.pts.length;
  const sg = v => v > 0 ? '+' : v < 0 ? '−' : '';
  $('offK').textContent = '색온도 ' + sg(S.offK) + Math.abs(S.offK) + 'K'; $('offT').textContent = S.offT ? tintT(S.offT) : '초록·마젠타 0'; $('off').textContent = '노출 ' + sg(S.off) + Math.abs(S.off).toFixed(1) + '스톱';
  for (const b of all('[data-first]')) b.classList.toggle('w', S.first === b.dataset.first);
  for (const b of all('[data-tele]')) b.classList.toggle('w', S.tele == b.dataset.tele);
}
$('ref').append(new Option('5600K 조명', '5600'), new Option('3200K 조명', '3200')); $('ref').value = S.ref === '3200' ? '3200' : '5600';
function show(t) {
  S.tab = t; save(); for (const id of ['color', 'sun']) $(id).hidden = id !== t;
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.t === t);
  $('sky').hidden = t !== 'sun'; $('v').classList.toggle('blur', S.blur && t === 'color');
  if (t === 'sun') { openEx(false); openCmp(false); $('lamp').hidden = true; if (track) locate(); paintSun(); }
  else if (track && !lockRef && !now) auto();
  paint();
}
$('tabs').onclick = e => { const t = e.target.dataset.t; if (!t) return; if (t === 'sun') tiltStart(); show(t); };
$('sky').onclick = () => { if (!tiltOn) tiltStart(); };
for (const b of $('area').children) b.onclick = () => { S.area = b.dataset.a; raw = null; hold(false); save(); paint(); };
// 숫자를 누르면 다시 재고, 길게 누르면 히스토그램을 켜고 끈다.
let press = null, long = false;
$('read').onpointerdown = () => { long = false; clearTimeout(press); press = setTimeout(() => { long = true; S.histo = S.histo ? 0 : 1; save(); paint(); }, 500); };
$('read').onpointerup = $('read').onpointerleave = $('read').onpointercancel = () => clearTimeout(press);
$('read').oncontextmenu = e => e.preventDefault();
$('read').onclick = () => { if (long) { long = false; return; } auto(); };
const hp = document.createElement('canvas'); hp.width = hp.height = 64; const hx = hp.getContext('2d', { willReadFrequently: true });
setInterval(() => {
  const v = $('v'); if ($('hg').hidden || document.hidden || held || v.readyState < 2) return;
  const [a, b] = seenBox(), n = Array(64).fill(0); hx.drawImage(v, (v.videoWidth - a) / 2, (v.videoHeight - b) / 2, a, b, 0, 0, 64, 64);
  const d = hx.getImageData(0, 0, 64, 64).data; for (let i = 0; i < d.length; i += 4) n[Math.min(63, (d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722) >> 2)]++;
  const [g, w, h] = canvas($('hg')), top = Math.max(...n) ** .5; g.fillStyle = '#fff'; n.forEach((c, i) => { const y = c ** .5 / top * (h - 12); g.fillRect(8 + i * (w - 16) / 64, h - 6 - y, (w - 16) / 64 - .5, y); });
}, 200);
$('tHold').onclick = () => { hold(!held); paint(); };
$('tBlur').onclick = () => { S.blur = !S.blur; save(); $('v').classList.toggle('blur', S.blur); fit(); paint(); };
$('ref').onchange = () => { S.ref = $('ref').value; save(); }; $('lock').onclick = lock;
for (const b of all('[data-close]')) b.onclick = () => b.closest('dialog').close();
for (const d of all('dialog')) d.onclick = e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); };
const say = t => $('calNow').textContent = t;
$('bHelp').onclick = () => $('help').showModal();
$('bSet').onclick = () => { say(''); paintSet(); $('setD').showModal(); };
$('reload').onclick = () => location.reload();
for (const b of all('[data-o]')) b.onclick = () => { const [k, d] = b.dataset.o.split(':'); S[k] = +clamp(S[k] + +d, k === 'offK' ? -1000 : -5, k === 'offK' ? 1000 : 5).toFixed(1); save(); paintSet(); paint(); paintNd(); };
for (const b of all('[data-s]')) b.onclick = () => {
  const [k, v] = b.dataset.s.split(':'); S[k] = isNaN(v) ? v : +v; save(); fills(); if (!$('exTool').hidden) buildEx(); paintSet(); paintNd(); paint();
};
for (const b of all('[data-first]')) b.onclick = () => { S.first = b.dataset.first; save(); paintSet(); };
for (const b of all('[data-tele]')) b.onclick = () => { S.tele = +b.dataset.tele; save(); paintSet(); fit(); };
for (const b of all('[data-k]')) b.onclick = async () => {
  const k = +b.dataset.k; say('재는 중이에요. 움직이지 마세요.');
  if (!await auto()) { paintSet(); return say('재지 못했어요. 다시 해 주세요.'); }
  busy = true; paint(); const rgb = await average(), r = rgb && measure(rgb, false); busy = false;
  const dm = r && 1e6 / k - r.mired;
  if (r && Math.abs(dm) < 80) {
    S.pts = [...S.pts.filter(p => p.k !== k), { k, m: r.mired, dm, dd: neutralDuv(k) - r.duv }]; save(); raw = null;
    say(`${k}K로 저장했어요. 맞추기 전 값은 ${Math.round(1e6 / r.mired)}K였어요.`);
  } else say(r ? `${Math.round(1e6 / r.mired)}K로 나와서 저장하지 않았어요. 조명이 ${k}K인지 확인해 주세요.` : '종이가 너무 밝거나 어두워요.');
  paint(); paintSet();
};
$('unfix').onclick = () => { S.pts = []; save(); say('맞춘 값을 지웠어요.'); paint(); paintSet(); };

// ── 기록 (폰 안에만 저장) ──
const DB = new Promise((ok, no) => { try { const q = indexedDB.open('icf-meter', 1); q.onupgradeneeded = () => q.result.createObjectStore('cap', { keyPath: 'id' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); } catch (e) { no(e); } }); DB.catch(() => {});
const db = async (mode, f) => { const d = await DB; return new Promise((ok, no) => { const t = d.transaction('cap', mode), q = f(t.objectStore('cap')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error || Error('db')); }); };
let caps = [], picked = null, open = null, urls = new Map();
const url = c => { if (!urls.has(c.id)) urls.set(c.id, URL.createObjectURL(new Blob([c.img], { type: 'image/jpeg' }))); return urls.get(c.id); };
const loaded = db('readonly', s => s.getAll()).then(l => caps = l.sort((a, b) => b.id - a.id)).catch(() => {});

async function capture() {
  const v = $('v'); if (!track || !v.videoWidth || (busy && S.tab === 'color')) return toast('카메라가 준비되면 눌러 주세요');
  const z = crop(), w = v.videoWidth / z, h = v.videoHeight / z, q = Math.min(1, 1440 / Math.max(w, h)), c = el('canvas', { width: Math.round(w * q), height: Math.round(h * q) }), g = c.getContext('2d');
  g.drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, c.width, c.height);
  if (S.tab === 'sun') { // 화면에 겹친 해 길도 같은 자리에 넣는다.
    const b = $('view').getBoundingClientRect(), s = Math.max(b.width / c.width, b.height / c.height), W = b.width / s, H = b.height / s;
    g.drawImage($('sky'), (c.width - W) / 2, (c.height - H) / 2, W, H);
  }
  $('flash').classList.remove('go'); void $('flash').offsetWidth; $('flash').classList.add('go');
  const x = value(now), n = nd(), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86));
  const sun = S.place ? sunAt(S.tab === 'sun' ? sel : Date.now(), ...S.place) : null;
  const rec = { id: Date.now(), img: await blob.arrayBuffer(), tab: S.tab, k: x?.k ?? null, t: x?.t ?? null, duv: x?.duv ?? null, ev: ev == null ? null : ev + S.off, evAt, nd: n.a, ndT: n.b, cam: S.cam, fps: S.fps, iso: S.iso, stop: S.stop, angle: S.angle, sc: S.sc, comp: S.comp, area: S.area,
    lens: lensName(), place: S.place, look: S.tab === 'sun' ? look : null, sun: sun && { el: sun.el, az: sun.az, ms: sun.ms }, note: '', folder: S.folder };
  try { await loaded; await db('readwrite', s => s.put(rec)); caps.unshift(rec); paint(); toast('저장했어요' + (S.folder ? ' · ' + S.folder : ''), ['보기', () => { hist(); detail(rec); }]); navigator.storage?.persist?.().catch(() => {}); locate(); }
  catch { toast('저장하지 못했어요. 폰 저장 공간을 확인해 주세요'); }
}
for (const b of all('[data-shot]')) b.onclick = capture;

let view = null; // null이면 전체, ''이면 폴더 없음
const folders = () => [...new Set([...S.folders, ...caps.map(c => c.folder).filter(Boolean)])];
async function hist() { await loaded; picked = null; S.seen = caps[0]?.id || 0; save(); paint(); $('hist').hidden = false; drawHist(); }
const when = t => new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }) + ' ' + hm(t);
const main = c => c.tab === 'sun' ? '해 ' + (c.sun ? Math.round(c.sun.el) + '°' : '–') : c.k ? comma(c.k) + 'K' : 'K 없음';
const shown = () => caps.filter(c => view == null || c.folder === view);
function drawHist() {
  if (view && !folders().includes(view)) view = null;
  const chip = (t, v) => { const b = el('button', { textContent: t, onclick: () => { view = v; picked &&= new Set(); drawHist(); } }); b.setAttribute('aria-pressed', view === v); return b; };
  $('chips').replaceChildren(chip('전체 ' + caps.length, null), ...(folders().length ? [chip('폴더 없음', ''), ...folders().map(f => chip(f, f))] : []), el('button', { textContent: '+ 폴더', onclick: () => moveTo(null) }));
  $('hSel').textContent = picked ? '취소' : '고르기'; $('hSel').disabled = !caps.length;
  const l = shown();
  $('grid').replaceChildren(...(l.length ? l.map(c => el('button', { className: picked?.has(c.id) ? 'on' : '', onclick: () => { if (!picked) return detail(c); picked.has(c.id) ? picked.delete(c.id) : picked.add(c.id); drawHist(); } },
    el('img', { src: url(c), alt: '' }), main(c), el('small', { textContent: (c.tab !== 'sun' && c.t != null ? tintS(c.t) + ' · ' : '') + hm(c.id) }), el('small', { textContent: new Date(c.id).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) })))
    : [el('p', { className: 'none', textContent: '아직 기록이 없어요. 흰 단추를 누르면 여기에 모여요.' })]));
  $('bar').hidden = !picked; if (!picked) return;
  const p = l.filter(c => picked.has(c.id)), b = (t, f, off, cl = '') => el('button', { className: 'btn ' + cl, textContent: t, onclick: f, disabled: off });
  $('bar').replaceChildren(b('비교', () => compare(p), p.length !== 2 || p.some(c => !c.k)), b('폴더', () => moveTo(p), !p.length), b('PDF', () => pdf(p), !p.length), b('지우기', () => toast(p.length + '개를 지울까요? 되돌릴 수 없어요', ['지우기', () => remove(p)]), !p.length, 'del'));
}
$('tHist').onclick = $('sHist').onclick = hist; $('hX').onclick = () => $('hist').hidden = true;
$('hSel').onclick = () => { picked = picked ? null : new Set(); drawHist(); };
function compare([b, a]) { toast(`${comma(a.k)}K → ${comma(b.k)}K  ${diff(a, b)}`, ['닫기', () => {}]); }
async function remove(l) {
  try { await db('readwrite', s => { l.forEach(c => s.delete(c.id)); }); } catch { return toast('지우지 못했어요'); }
  for (const c of l) { URL.revokeObjectURL(urls.get(c.id)); urls.delete(c.id); } caps = caps.filter(c => !l.includes(c)); picked = null; $('det').hidden = true; drawHist();
}
// 폴더 고르기. 고른 기록이 없으면 앞으로 저장할 폴더를 정한다.
function moveTo(l) {
  $('mT').textContent = l ? '폴더로 옮기기' : '저장할 폴더';
  const go = async f => {
    if (f && !S.folders.includes(f)) S.folders.push(f);
    if (l) { l.forEach(c => c.folder = f); try { await db('readwrite', s => { l.forEach(c => s.put(c)); }); } catch { toast('옮기지 못했어요'); } picked = null; if (open) detail(open); } else { S.folder = f; view = f || null; toast(f ? `이제 '${f}'에 저장해요` : '이제 폴더 없이 저장해요'); }
    save(); $('moveD').close(); drawHist();
  };
  $('mList').replaceChildren(...['', ...folders()].map(f => el('div', { className: 'row' }, el('button', { className: 'btn' + ((l ? l.length === 1 && l[0].folder : S.folder) === f ? ' w' : ''), textContent: f || '폴더 없음', onclick: () => go(f) }))));
  $('mNew').value = ''; $('mAdd').onclick = () => { const f = $('mNew').value.trim(); if (f) go(f); }; $('moveD').showModal();
}
const rows = c => [
  ['시각', when(c.id)], c.folder && ['폴더', c.folder],
  c.tab !== 'sun' && c.t != null && ['초록·마젠타', tintT(c.t) + ` (Duv ${c.duv >= 0 ? '+' : '−'}${Math.abs(c.duv).toFixed(4)})`],
  c.ev != null && ['ND', `${c.nd} · ${c.ndT}`], c.ev != null && ['촬영 조건', `${c.cam.split(' · ')[0]} · ISO ${c.iso} · ${c.sc || 'T'}${c.stop} · ${fpsT(c.fps)} fps · ${num(c.angle)}°${c.comp ? ' · 보정 ' + compT(c.comp) : ''}`],
  c.ev != null && ['밝기', `약 ${luxT(luxOf(c.ev))} · EV ${c.ev.toFixed(1)}` + (c.id - c.evAt > 6e4 ? ` · ${hm(c.evAt)}에 잼` : '')],
  c.sun && ['해', `${Math.abs(c.sun.ms - c.id) > 6e4 ? when(c.sun.ms) + ' · ' : ''}고도 ${Math.round(c.sun.el)}° · ${dir(c.sun.az)} ${Math.round(c.sun.az)}°`], c.look != null && ['보는 방향', `${dir(c.look)} ${Math.round(c.look)}°`],
  ['렌즈', c.lens], c.place && ['위치', c.place.map(x => x.toFixed(5)).join(', ')]].filter(Boolean);
function detail(c) {
  open = c; $('dT').textContent = c.tab === 'sun' ? '해' : '색온도';
  const memo = el('textarea', { rows: 3, placeholder: '메모', value: c.note }); memo.setAttribute('aria-label', '메모');
  memo.onchange = () => { c.note = memo.value; db('readwrite', s => s.put(c)).catch(() => toast('메모를 저장하지 못했어요')); };
  $('dBody').replaceChildren(el('img', { src: url(c), alt: '' }), el('div', { className: 'big' }, main(c), el('small', { textContent: c.tab !== 'sun' && c.t != null ? tintS(c.t) : '' })),
    el('dl', {}, ...rows(c).map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', {}, a === '위치' ? el('a', { href: `https://maps.apple.com/?q=${encodeURIComponent('ICF 미터')}&ll=${c.place}`, target: '_blank', rel: 'noopener', textContent: b }) : b)))),
    memo, el('div', { className: 'row' }, el('button', { className: 'btn', textContent: '폴더', onclick: () => moveTo([c]) }), el('button', { className: 'btn del', textContent: '지우기', onclick: () => toast('이 기록을 지울까요? 되돌릴 수 없어요', ['지우기', () => remove([c])]) })));
  $('det').hidden = false; $('dBody').scrollTop = 0;
}
$('dX').onclick = () => { document.activeElement?.blur(); $('det').hidden = true; open = null; drawHist(); };
$('dShare').onclick = () => { document.activeElement?.blur(); pdf([open]); };

// A4 한 장에 세 개씩
async function pdf(l) {
  l = [...l].sort((a, b) => a.id - b.id); const pages = [], W = 1240, H = 1754;
  for (let i = 0; i < l.length; i += 3) {
    const c = el('canvas', { width: W, height: H }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
    for (const [j, r] of l.slice(i, i + 3).entries()) {
      const y = 80 + j * 550, im = await new Promise(ok => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = url(r); });
      if (im) { const s = Math.min(480 / im.width, 490 / im.height); g.drawImage(im, 80 + (480 - im.width * s) / 2, y, im.width * s, im.height * s); }
      g.fillStyle = '#111'; g.font = `600 60px ${FONT}`; g.fillText(main(r) + (r.tab !== 'sun' && r.t != null ? '  ' + tintS(r.t) : ''), 610, y + 50);
      let ty = y + 98; const text = (t, x, mw, max) => { g.font = `24px ${FONT}`; let s = '', n = 0; for (const ch of String(t)) { if (ch === '\n' || g.measureText(s + ch).width > mw) { const cut = ch === '\n' || ch === ' ' ? 0 : s.lastIndexOf(' '), keep = cut > s.length * .5 ? s.slice(cut + 1) : ''; g.fillText(keep ? s.slice(0, cut) : s, x, ty); ty += 34; s = ch === '\n' || ch === ' ' ? '' : keep + ch; if (++n >= max) return; } else s += ch; } g.fillText(s, x, ty); ty += 38; };
      for (const [a, b] of rows(r)) { g.fillStyle = '#777'; g.font = `24px ${FONT}`; g.fillText(a, 610, ty); g.fillStyle = '#111'; text(b, 755, 405, 2); }
      if (r.note) { g.fillStyle = '#111'; text(r.note, 610, 550, Math.max(1, Math.floor((y + 500 - ty) / 34))); }
      if (j < 2) { g.fillStyle = '#ddd'; g.fillRect(80, y + 518, W - 160, 2); }
    }
    g.fillStyle = '#777'; g.font = `22px ${FONT}`; g.fillText('ICF 미터', 80, H - 40); g.textAlign = 'right'; g.fillText(`${pages.length + 1} / ${Math.ceil(l.length / 3)}`, W - 80, H - 40); g.textAlign = 'left';
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)); pages.push({ W: 595, H: 842, w: W, h: H, jpg: new Uint8Array(await b.arrayBuffer()) });
  }
  const d = new Date(l[0].id), f = new File([makePdf(pages)], `ICF 미터 ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.pdf`, { type: 'application/pdf' });
  send(f);
}
async function send(f) {
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'NotAllowedError') toast('PDF가 준비됐어요', ['보내기', () => send(f)]); else if (e.name !== 'AbortError') toast('보내지 못했어요'); } return; }
  const a = el('a', { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}

// ── 켜기 ──
function stopped(why) { track = null; $('start').hidden = false; $('startText').textContent = why; $('go').disabled = false; paint(); }
async function start() {
  if (track || $('go').disabled) return; $('go').disabled = true;
  try { await openCamera(); $('start').hidden = true; navigator.wakeLock?.request('screen').catch(() => {}); S.tab === 'color' ? auto() : locate(); locate(); }
  catch (e) { stopped(e?.name === 'NotAllowedError' ? '카메라를 쓰려면 눌러서 허용해 주세요. 안 되면 아이폰 설정에서 사파리 카메라를 허용해 주세요' : '카메라를 켜지 못했어요. 다른 앱이 쓰고 있는지 보고 다시 눌러 주세요'); }
  $('go').disabled = false;
}
$('go').onclick = () => { if (S.tab === 'sun') tiltStart(); start(); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return dropRef('앱을 나갔다 왔어요. 숫자를 눌러 다시 재 주세요');
  if (track?.readyState === 'ended') { track = null; start(); }
  else if (track) { $('v').play().catch(() => {}); navigator.wakeLock?.request('screen').catch(() => {}); if (S.tab === 'color' && !lockRef) auto(); }
});
paintNd(); show(S.tab); fit(); drawSky(); start();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
