// 장비 목록과 화각 계산. 크기는 전부 mm.
const CAMS=[
{id:'fx5',n:'FX5',m:[
 ['5K 오픈게이트 3:2',35.9,23.93],['5K 16:9',35.9,20.19],['5K 17:9',35.9,18.93],['4.5K 크롭 17:9',32.74,17.26],['3.8K 크롭 16:9',27.62,15.53],['슈퍼 35 16:9',23.47,13.2]],d:1},
{id:'fx3',n:'FX3',m:[['4K 풀프레임 16:9',35.6,20.03],['4K 120p (1.1배 크롭)',32.2,18.1],['슈퍼 35 16:9',23.73,13.35]],d:0},
{id:'fx2',n:'FX2',m:[['4K 풀프레임 16:9',35.9,20.19],['슈퍼 35 16:9 (4K 60p)',23.93,13.46]],d:0},
{id:'s1m2',n:'S1M2',m:[['5.8K 17:9',34.46,18.24],['5.9K 16:9',35.13,19.76],['6K 오픈게이트 3:2',35.51,23.68],['4.8K 4:3',28.64,21.48],['4K 풀프레임 16:9',35.8,20.1],['슈퍼 35 16:9',23.77,13.37]],d:0},
{id:'mini',n:'알렉사 미니',m:[['4K UHD / 3.2K 16:9',26.4,14.85],['3.4K 오픈게이트',28.25,18.17],['2.8K 4:3',23.76,17.82],['2.8K 16:9',23.76,13.37]],d:0}];
const SETS=[
{n:'듀렌스 APO 미니',f:'21, 31, 43, 58, 85, 110'},
{n:'니시 아우레우스',f:'18, 24, 35, 50, 85'},
{n:'니시 아테나',f:'135'},
{n:'디조필름 12mm',f:'12'},
{n:'베스피드 90 마크로',f:'90'},
{n:'헬리오스 44-2',f:'58'},
{n:'단렌즈 전부',f:'12, 18, 21, 24, 31, 35, 43, 50, 58, 85, 90, 110, 135'},
{n:'자유 화각',f:'12-200'}];
const RATIOS=[['센서 그대로',0],['1.33',4/3],['1.66',1.66],['1.78',16/9],['1.85',1.85],['2.00',2],['2.20',2.2],['2.39',2.39],['2.76',2.76],['1:1',1],['9:16',9/16],['4:5',.8]];
// 아이폰 15 프로: 환산 13 / 24 / 77mm. 긴 변 대비 초점거리 비율 = 환산 / 4:3 사진의 환산 너비 34.61
const PHONE={ultra:{n:'초광각',k:13/34.61},wide:{n:'광각',k:24/34.61},tele:{n:'망원',k:77/34.61}};

function parseLens(t){ // "21, 31" 단렌즈, "25-75" 줌
 const z=/^\s*(\d+(?:\.\d+)?)\s*[-~]\s*(\d+(?:\.\d+)?)\s*$/.exec(t);
 if(z){const a=+z[1],b=+z[2];return a>0&&b>a?{zoom:[a,b]}:null}
 const f=[...new Set(t.split(/[\s,\/]+/).map(x=>parseFloat(x)).filter(x=>x>0&&x<3000))].sort((a,b)=>a-b);
 return f.length?{fs:f}:null}
// 디스퀴즈한 센서와 그 안의 프레임라인
function gate(w,h,sq,ratio,vert){
 let W=w*sq,H=h;if(vert)[W,H]=[H,W];
 let fw=W,fh=H;if(ratio){if(W/H>ratio)fw=H*ratio;else fh=W/ratio}
 return{W,H,fw,fh}}
const deg=(mm,f)=>2*Math.atan(mm/2/f)*180/Math.PI;
// 풀프레임(36mm) 환산은 프레임 가로 기준이 아니라 센서 가로 기준
const ffEq=(f,W)=>f*36/W;
// 폰 영상에서 필요한 가로·세로 (긴 변 = 1)
const need=(g,f,k)=>({w:g.fw/f*k,h:g.fh/f*k});
function pickLens(g,f,cal,portrait,avail,margin=1){
 const W=portrait?9/16:1,H=portrait?1:9/16;
 for(const r of['tele','wide','ultra']){if(!avail.includes(r))continue;
  const q=need(g,f,PHONE[r].k*(cal[r]||1));if(q.w*margin<=W+1e-6&&q.h*margin<=H+1e-6)return r}
 return['ultra','wide','tele'].find(r=>avail.includes(r))}
// 화면 배치: 프레임을 상자에 맞추고, 영상 배율과 위치를 구함
function layout(g,f,k,vw,vh,bw,bh,fill){
 const s=Math.min(bw/g.fw,bh/g.fh)*fill, fw=g.fw*s, fh=g.fh*s, cx=bw/2, cy=bh/2;
 const fpx=k*Math.max(vw,vh), scale=s*f/fpx; // 화면px / 영상px
 const cover=vw*scale>=fw-1&&vh*scale>=fh-1;
 return{x:cx-fw/2,y:cy-fh/2,w:fw,h:fh,sw:g.W*s,sh:g.H*s,scale,vx:cx-vw*scale/2,vy:cy-vh*scale/2,cover}}
// 보정: 너비 mm, 거리 mm, 영상 속 픽셀 너비
const calK=(px,mm,dist,long)=>px*dist/mm/long;
function roleOf(label){const s=label.toLowerCase();
 if(/front|전면|facetime|dual|triple|듀얼|트리플|desk|데스크/.test(s))return null;
 if(/ultra|초광각|울트라/.test(s))return'ultra';if(/tele|망원/.test(s))return'tele';
 if(/back|rear|후면|환경|environment/.test(s))return'wide';return null}
if(typeof module!=='undefined')module.exports={CAMS,SETS,RATIOS,PHONE,parseLens,gate,deg,ffEq,need,pickLens,layout,calK,roleOf};
