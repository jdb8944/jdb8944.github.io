// 장비 목록과 화각 계산. 크기는 mm, 화면 좌표는 렌즈 중심에서 잰 탄젠트 값(1 = 45도).
const CAMS=[
{id:'fx5',n:'Sony FX5',m:[['5K Open Gate 3:2',35.9,23.93],['5K 17:9',35.9,18.93],['5K 16:9',35.9,20.19],['4.5K Crop 17:9',32.74,17.26],['3.8K Crop 16:9',27.62,15.53],['Super 35 16:9',23.47,13.2]]},
{id:'fx3',n:'Sony FX3',m:[['4K Full Frame 16:9',35.6,20.03],['4K 120p Crop',32.2,18.1],['Super 35 16:9',23.73,13.35]]},
{id:'fx2',n:'Sony FX2',m:[['4K Full Frame 16:9',35.9,20.19],['Super 35 4K 60p',23.93,13.46]]},
{id:'s1m2',n:'Lumix S1M2',m:[['5.8K 17:9',34.46,18.24],['5.9K 16:9',35.13,19.76],['6K Open Gate 3:2',35.51,23.68],['4.8K 4:3',28.64,21.48],['4K Full Frame 16:9',35.8,20.1],['Super 35 16:9',23.77,13.37]]},
{id:'mini',n:'Alexa Mini',m:[['4K UHD 16:9',26.4,14.85],['3.4K Open Gate',28.25,18.17],['2.8K 4:3',23.76,17.82],['2.8K 16:9',23.76,13.37]]}];
const SETS=[
{n:'내 가방',f:[12,18,24,35,50,85,135,200]},
{n:'니시 아우레우스',f:[18,24,35,50,85]},
{n:'듀렌스 APO 미니',f:[21,31,43,58,85,110]},
{n:'니시 아테나',f:[135]},
{n:'디조필름 베스피드',f:[12,90]},
{n:'헬리오스 44-2',f:[58]},
{n:'자유 화각',z:[12,200]}];
// 아이폰 15 프로 맥스: 13, 24, 120mm
const PHONE={ultra:{n:'Ultra Wide',k:13/34.61},wide:{n:'Wide',k:24/34.61},tele:{n:'Tele',k:120/34.61}};
const RATIOS=[['2.76',2.76],['2.39',2.39],['2.20',2.2],['2.00',2],['1.85',1.85],['1.78',16/9],['1.66',1.66],['1.50',1.5],['1.43',1.43],['1.33',4/3],['1:1',1],['4:5',.8],['9:16',9/16]];
const num=x=>String(Math.round(x*10)/10);
function parseLens(t){const z=/^\s*(\d+(?:\.\d+)?)\s*[-~]\s*(\d+(?:\.\d+)?)\s*(?:mm)?\s*$/.exec(t);
 if(z){const a=+z[1],b=+z[2];return a>0&&b>a?{z:[a,b]}:null}
 const f=[...new Set(t.split(/[\s,\/]+/).map(parseFloat).filter(x=>x>0&&x<3000))].sort((a,b)=>a-b);return f.length?{f}:null}
// 디스퀴즈한 센서 크기
const gate=(m,sq,vert)=>{const W=m[1]*sq,H=m[2];return vert?{W:H,H:W}:{W,H}};
// 센서 안에 들어가는 프레임 (비율 0 = 센서 그대로, 크기 %)
const inner=(g,r,pct=100)=>{let w=g.W,h=g.H;if(r){if(w/h>r)w=h*r;else h=w/r}return{w:w*pct/100,h:h*pct/100}};
const deg=(mm,f)=>2*Math.atan(mm/2/f)*180/Math.PI;
// 폰 영상이 담는 절반 범위(탄젠트)
const cover=(k,vw,vh)=>{const L=Math.max(vw,vh);return{x:vw/2/(k*L),y:vh/2/(k*L)}};
function pickLens(fr,f,cal,portrait,avail){const vw=portrait?9:16,vh=portrait?16:9;
 for(const r of['tele','wide','ultra']){if(!avail.includes(r))continue;const c=cover(PHONE[r].k*(cal[r]||1),vw,vh);if(fr.w/2/f<=c.x+1e-6&&fr.h/2/f<=c.y+1e-6)return r}
 return['ultra','wide','tele'].find(r=>avail.includes(r))}
const calK=(px,mm,dist,long)=>px*dist/mm/long;
function roleOf(label){const s=label.toLowerCase();
 if(/front|전면|facetime|dual|triple|듀얼|트리플|desk|데스크/.test(s))return null;
 if(/ultra|초광각|울트라/.test(s))return'ultra';if(/tele|망원/.test(s))return'tele';
 if(/back|rear|후면|환경|environment/.test(s))return'wide';return null}
// 폰 좌표축 → 화면 좌표(오른쪽, 위). 화면이 돌아간 각도 0, 90, -90(270), 180
const toScreen=(x,y,a)=>a===90?[-y,x]:a===-90||a===270?[y,-x]:Math.abs(a)===180?[-x,-y]:[x,y];
// 방위·고도 → 화면 탄젠트 좌표
function skyPoint(R,yaw,el,az,ang){const r=Math.PI/180,a=(az-yaw)*r,e=el*r,g=[Math.cos(e)*Math.sin(a),Math.cos(e)*Math.cos(a),Math.sin(e)];
 const d=[0,1,2].map(i=>R[0][i]*g[0]+R[1][i]*g[1]+R[2][i]*g[2]);if(-d[2]<.05)return null;
 const[x,y]=toScreen(d[0]/-d[2],d[1]/-d[2],ang);return[x,-y]}
// 카메라 틸트(위 +)와 롤(시계 방향 +)
function pose(R,ang){const t=Math.asin(Math.max(-1,Math.min(1,-R[2][2])))*180/Math.PI,[x,y]=toScreen(R[2][0],R[2][1],ang);
 return{tilt:t,roll:Math.hypot(x,y)<.25?null:-Math.atan2(x,y)*180/Math.PI}}
function parseCube(t){let n=0,lo=[0,0,0],hi=[1,1,1];const v=[];
 for(const l of t.split(/\r?\n/)){const s=l.trim();if(!s||s[0]==='#')continue;
  if(/^LUT_3D_SIZE/i.test(s)){n=parseInt(s.split(/\s+/)[1]);continue}if(/^LUT_1D_SIZE/i.test(s))return null;
  if(/^DOMAIN_MIN/i.test(s)){lo=s.split(/\s+/).slice(1).map(Number);continue}if(/^DOMAIN_MAX/i.test(s)){hi=s.split(/\s+/).slice(1).map(Number);continue}
  if(/^[-+.\d]/.test(s)){const p=s.split(/\s+/);if(p.length>=3)v.push(+p[0],+p[1],+p[2])}}
 if(!(n>=2&&n<=65)||v.length!==n*n*n*3||v.some(x=>!isFinite(x))||lo.some(x=>x!==0)||hi.some(x=>x!==1))return null;
 const d=new Uint8Array(n*n*n*4);for(let i=0;i<n*n*n;i++){for(let c=0;c<3;c++)d[i*4+c]=Math.round(Math.min(1,Math.max(0,v[i*3+c]))*255);d[i*4+3]=255}return{n,d}}
// 사진(JPEG) 여러 장을 한 파일로 묶은 PDF
function makePdf(pages){const E=new TextEncoder(),out=[],off=[];let len=0;const put=x=>{const b=typeof x==='string'?E.encode(x):x;out.push(b);len+=b.length},obj=(i,f)=>{off[i]=len;put(i+' 0 obj\n');f();put('\nendobj\n')};
 put('%PDF-1.4\n');const N=pages.length;
 obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>put(`<</Type/Pages/Count ${N}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
 pages.forEach((p,i)=>{const a=3+i*3,c=`q ${p.W} 0 0 ${p.H} 0 0 cm /I Do Q`;
  obj(a,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.W} ${p.H}]/Contents ${a+1} 0 R/Resources<</XObject<</I ${a+2} 0 R>>>>>>`));
  obj(a+1,()=>put(`<</Length ${c.length}>>stream\n${c}\nendstream`));
  obj(a+2,()=>{put(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>stream\n`);put(p.jpg);put('\nendstream')})});
 const x=len,n=3+N*3;put(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
 const r=new Uint8Array(len);let o=0;for(const b of out){r.set(b,o);o+=b.length}return r}
if(typeof module!=='undefined')module.exports={CAMS,SETS,PHONE,RATIOS,parseLens,gate,inner,deg,cover,pickLens,calK,roleOf,toScreen,skyPoint,pose,parseCube,makePdf,num};
