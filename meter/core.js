// 계산만 모은 파일. 화면과 떨어져 있어서 따로 검산할 수 있다.
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const D65 = [0.3127, 0.3290];
const mul = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const SRGB = [[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]];
const BRAD = [[0.8951, 0.2664, -0.1614], [-0.7502, 1.7135, 0.0367], [0.0389, -0.0685, 1.0296]];
const BRAD_INV = [[0.9869929, -0.1470543, 0.1599627], [0.4323053, 0.5183603, 0.0492912], [-0.0085287, 0.0400428, 0.9684867]];
const xyToXYZ = ([x, y]) => [x / y, 1, (1 - x - y) / y];

// 흑체 궤적 근사식(Krystek, 1985), CIE 1960 uv
function planck(mired) {
  const t = 1e6 / mired;
  return [(0.860117757 + 1.54118254e-4 * t + 1.28641212e-7 * t * t) / (1 + 8.42420235e-4 * t + 7.08145163e-7 * t * t),
    (0.317398726 + 4.22806245e-5 * t + 4.20481691e-8 * t * t) / (1 - 2.89741816e-5 * t + 1.61456053e-7 * t * t)];
}
// xy → 미레드와 Duv(+ 초록, - 마젠타)
function toMired([x, y]) {
  const b = -2 * x + 12 * y + 3, u = 4 * x / b, v = 6 * y / b;
  if (!(x > 0 && y > 0 && b > 0)) return null;
  const d = m => { const p = planck(m); return Math.hypot(u - p[0], v - p[1]); };
  const lo = 1e6 / 15000, hi = 1e6 / 1500, w = (hi - lo) / 120;
  let best = 0;
  for (let i = 1; i <= 120; i++) if (d(lo + i * w) < d(lo + best * w)) best = i;
  let a = Math.max(lo, lo + (best - 1) * w), c = Math.min(hi, lo + (best + 1) * w);
  for (let i = 0; i < 40; i++) {
    const p = a + (c - a) / 3, q = c - (c - a) / 3;
    if (d(p) < d(q)) c = q; else a = p;
  }
  const m = (a + c) / 2;
  return { mired: m, duv: d(m) * (v >= planck(m)[1] ? 1 : -1) };
}
// 미레드와 Duv → xy
function fromMired(mired, duv) {
  const p = planck(mired), a = planck(mired - 0.5), b = planck(mired + 0.5);
  let nu = -(b[1] - a[1]), nv = b[0] - a[0];
  const n = Math.hypot(nu, nv) * (nv < 0 ? -1 : 1);
  const u = p[0] + duv * nu / n, v = p[1] + duv * nv / n, k = 2 * u - 8 * v + 4;
  return [3 * u / k, 2 * v / k];
}
// 햇빛은 흑체보다 조금 초록 쪽이라, 5000K 위로는 그만큼을 중립으로 본다.
const neutralDuv = kelvin => 0.0032 * clamp((kelvin - 4000) / 1000, 0, 1);

// 화이트밸런스를 기준광에 고정한 카메라로 찍은 흰 카드의 선형 RGB → 빛의 색온도
function readLight(rgb, refRgb, refWhite) {
  const xyz = mul(SRGB, rgb.map((c, i) => c / refRgb[i]));
  const from = mul(BRAD, xyToXYZ(D65)), to = mul(BRAD, xyToXYZ(refWhite));
  const out = mul(BRAD_INV, mul(BRAD, xyz).map((c, i) => c * to[i] / from[i]));
  const s = out[0] + out[1] + out[2];
  return s > 0 ? toMired([out[0] / s, out[1] / s]) : null;
}
// 저장해 둔 조명으로 값을 바로잡는다. 점 사이는 이어서, 바깥은 가까운 점의 값을 쓴다.
function tune(r, pts) {
  if (!r || !pts.length) return r;
  const p = [...pts].sort((a, b) => a.m - b.m), i = p.findIndex(x => x.m >= r.mired);
  const a = p[i < 0 ? p.length - 1 : Math.max(i - 1, 0)], b = i < 0 ? a : p[i];
  const k = b.m > a.m ? clamp((r.mired - a.m) / (b.m - a.m), 0, 1) : 0;
  return { mired: r.mired + a.dm + (b.dm - a.dm) * k, duv: r.duv + a.dd + (b.dd - a.dd) * k };
}

const ev100 = (n, t, iso) => Math.log2(n * n / t * 100 / iso);
const ndStops = (ev, c) => ev - ev100(c.stop, c.angle / 360 / c.fps, c.iso);

// JPEG에서 노출 정보만 꺼낸다.
function readExif(buf) {
  const v = new DataView(buf);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
  let p = 2;
  while (p + 4 < v.byteLength && v.getUint8(p) === 0xFF) {
    const mark = v.getUint8(p + 1), len = v.getUint16(p + 2);
    if (mark === 0xE1 && v.getUint32(p + 4) === 0x45786966) {
      const base = p + 10, le = v.getUint16(base) === 0x4949, out = {};
      const size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
      const val = (type, o) => type === 3 ? v.getUint16(o, le) : type === 4 ? v.getUint32(o, le)
        : type === 5 ? v.getUint32(o, le) / v.getUint32(o + 4, le) : type === 10 ? v.getInt32(o, le) / v.getInt32(o + 4, le) : null;
      const walk = o => {
        for (let i = 0, n = v.getUint16(o, le); i < n; i++) {
          const e = o + 2 + i * 12, tag = v.getUint16(e, le), type = v.getUint16(e + 2, le), count = v.getUint32(e + 4, le);
          const at = (size[type] || 1) * count > 4 ? base + v.getUint32(e + 8, le) : e + 8;
          if (tag === 0x8769) walk(base + v.getUint32(e + 8, le));
          // 아이폰이 직접 남긴 색온도(애플 제조사 정보 0x002D)
          if (tag === 0x927C && count > 16 && v.getUint32(at) === 0x4170706C) {
            const be = v.getUint16(at + 12) === 0x4949;
            for (let j = 0, m = v.getUint16(at + 14, be); j < m; j++) {
              const f = at + 16 + j * 12;
              if (v.getUint16(f, be) === 0x2D) out.kelvin = v.getInt32(f + 8, be);
            }
          }
          const name = { 0x829A: 'time', 0x829D: 'stop', 0x8827: 'iso', 0x9203: 'bright', 0x9204: 'bias' }[tag];
          if (name) out[name] = val(type, at);
        }
      };
      try { walk(base + v.getUint32(base + 4, le)); } catch { return null; }
      return out;
    }
    if (mark === 0xDA) break;
    p += 2 + len;
  }
  return null;
}
function exifEV(x) {
  if (!x) return null;
  if (x.time > 0 && x.stop > 0 && x.iso > 0) return ev100(x.stop, x.time, x.iso) + (x.bias || 0);
  return Number.isFinite(x.bright) ? x.bright + 5 : null;
}

// 렌즈 이름 → 역할
function roleOf(label){const s=label.toLowerCase();
 if(/front|전면|facetime|dual|triple|듀얼|트리플|desk|데스크/.test(s))return null;
 if(/ultra|초광각|울트라/.test(s))return'ultra';if(/tele|망원/.test(s))return'tele';
 if(/back|rear|후면|환경|environment/.test(s))return'wide';return null}
// 기록을 PDF 한 묶음으로
function makePdf(pages){const E=new TextEncoder(),out=[],off=[];let len=0;const put=x=>{const b=typeof x==='string'?E.encode(x):x;out.push(b);len+=b.length},obj=(i,f)=>{off[i]=len;put(i+' 0 obj\n');f();put('\nendobj\n')};
 put('%PDF-1.4\n');const N=pages.length;
 obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>put(`<</Type/Pages/Count ${N}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
 pages.forEach((p,i)=>{const a=3+i*3,c=`q ${p.W} 0 0 ${p.H} 0 0 cm /I Do Q`;
  obj(a,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.W} ${p.H}]/Contents ${a+1} 0 R/Resources<</XObject<</I ${a+2} 0 R>>>>>>`));
  obj(a+1,()=>put(`<</Length ${c.length}>>stream\n${c}\nendstream`));
  obj(a+2,()=>{put(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>stream\n`);put(p.jpg);put('\nendstream')})});
 const x=len,n=3+N*3;put(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 const r=new Uint8Array(len);let o=0;for(const b of out){r.set(b,o);o+=b.length}return r}
// 노출 도구: 셋 중 하나를 나머지 둘과 밝기로 푼다.
function solve(ev, c, what) {
  const t = c.angle / 360 / c.fps, k = 2 ** ev / 100;
  if (what === 'stop') return Math.sqrt(k * t * c.iso);
  if (what === 'iso') return c.stop ** 2 / t / k;
  return c.stop ** 2 / c.iso / k * 360 * c.fps;
}
// Duv 0.004를 1/8 그린 필터 한 칸(1)으로 본다. + 초록, - 마젠타
const tintOf = r => (r.duv - neutralDuv(1e6 / r.mired)) / 0.004;
const luxOf = ev => 2.5 * 2 ** ev;
if (typeof module !== 'undefined') module.exports = { planck, toMired, fromMired, neutralDuv, readLight, tune, ev100, ndStops, readExif, exifEV, mul, SRGB, xyToXYZ, D65, roleOf, makePdf, solve, tintOf, luxOf };
