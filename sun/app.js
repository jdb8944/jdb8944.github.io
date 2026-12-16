(()=>{
const VER='2 · 2026. 12. 16.',$=i=>document.getElementById(i),PI2=Math.PI*2;
const COL={sun:'#ffd27d',sum:'#ff8f6b',win:'#6ec8ff',eq:'#8fdc9a',gold:'#ff9d3c',blue:'#6aa5ff'};
const CITY=[['서울',37.5665,126.978],['인천',37.4563,126.7052],['강릉',37.7519,128.8761],['대전',36.3504,127.3845],['전주',35.8242,127.148],['대구',35.8714,128.6014],['부산',35.1796,129.0756],['제주',33.4996,126.5312]];
const S={place:null,here:null,saved:[],mode:'day',sat:true,fov:1,tall:10,o:{hSol:true,hEq:false,hNight:true,mEl:false,mRay:true,cSol:true,cEq:true,cNight:false,grid:true}};
try{const s=JSON.parse(localStorage.getItem('icf-sun')||'{}');Object.assign(S,s,{o:{...S.o,...s.o}})}catch{}
const save=()=>{try{localStorage.setItem('icf-sun',JSON.stringify(S))}catch{}};
let sel=Date.now(),live=true,play=null,view='home',dirty=true,day,key='',seas={},seasKey='',next=null;

const P=()=>S.place||(S.here?{name:'현재 위치',lat:S.here[0],lon:S.here[1]}:{name:'서울',lat:37.5665,lon:126.978});
const TZ=()=>{const p=P();if(p.tz)return p.tz;let z;try{z=tzlookup(p.lat,p.lon);new Intl.DateTimeFormat('en',{timeZone:z})}catch{z=Intl.DateTimeFormat().resolvedOptions().timeZone}if(S.place)S.place.tz=z;return z};
let tz='Asia/Seoul';
const two=n=>String(n).padStart(2,'0'),hm=t=>{if(t==null)return'없음';const p=parts(t+3e4,tz);return two(p.h)+':'+two(p.mi)};
const hmNow=t=>{const p=parts(t,tz);return two(p.h)+':'+two(p.mi)},dur=m=>{m=Math.round(m/6e4);return(m>=60?Math.floor(m/60)+'시간 ':'')+m%60+'분'};
const WD='일월화수목금토',wd=p=>WD[new Date(Date.UTC(p.y,p.mo-1,p.d)).getUTCDay()];
const dirs=['북','북동','동','남동','남','남서','서','북서'],dir=a=>dirs[Math.round(wrap(a)/45)%8];
const sgn=e=>(e<0?'−':'')+Math.abs(e).toFixed(1)+'°',up=s=>s.el+refr(s.el);
const at=t=>sunAt(t,P().lat,P().lon);

function data(){const p=P();tz=TZ();const a=parts(sel,tz),k=[p.lat,p.lon,a.y,a.mo,a.d].join();
 if(k!==key){key=k;day=sunDay(sel,p.lat,p.lon,tz);next=null}
 const q=[p.lat,p.lon,a.y].join();if(q!==seasKey){seasKey=q;const t=seasons(a.y);seas={t,d:t.map(x=>sunDay(x,p.lat,p.lon,tz))}}}
function setSel(t,keep){sel=t;live=false;if(!keep)stop();dirty=true}
function goNow(){stop();sel=Date.now();live=true;dirty=true}
function stop(){play=null}

// ── 나침반 ──
let Rm=null,yaw=null,fix=0,acc=null,sens=false,man={az:180,el:10};
const ang=()=>{const a=screen.orientation?.angle??window.orientation??0;return a};
const decl=()=>{const p=S.here||[P().lat,P().lon];try{return magDecl(p[0],p[1],Date.now())}catch{return 0}};
function tilt(e){if(e.alpha==null)return;Rm=attitude(e.alpha,e.beta,e.gamma);
 let h=e.webkitCompassHeading;
 if(h>=0){acc=e.webkitCompassAccuracy;if(acc>=0&&acc<=30&&e.beta>-25&&e.beta<70&&Math.abs(e.gamma)<35){const d=wrap(h+decl()-topAz(Rm));yaw=yaw==null?d:wrap(yaw+wrap180(d-yaw)*.06)}}
 else if(e.absolute){const d=wrap(decl());yaw=d;acc=null}
 dirty=true}
async function sensors(ask){if(sens)return true;const D=window.DeviceOrientationEvent;if(!D)return false;
 try{if(D.requestPermission&&await D.requestPermission()!=='granted'){if(ask)toast('설정에서 동작 및 방향 접근을 허용해 주세요');return false}}catch{return false}
 addEventListener('deviceorientationabsolute',tilt);addEventListener('deviceorientation',tilt);sens=true;dirty=true;return true}
const YW=()=>yaw==null?null:wrap(yaw+fix);
// 눕히면 폰 위쪽, 세우면 렌즈가 보는 쪽이 기준
function heading(){const y=YW();if(!Rm||y==null)return null;const c=ang();if(Math.abs(lensEl(Rm))<35)return wrap(lensAz(Rm)+y);return wrap(topAz(Rm)+y-c)}

// ── 화면 공통 ──
let tTo;function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tTo);tTo=setTimeout(()=>e.hidden=true,3200);(document.querySelector('dialog[open]')||document.body).append(e)}
function fit(c){const w=c.clientWidth,h=c.clientHeight,q=Math.min(devicePixelRatio||1,3),W=Math.round(w*q),H=Math.round(h*q);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';return[g,w,h]}
const F=(s,w=500)=>`${w} ${s}px -apple-system,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif`;
const line=(g,c,w,a,d)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(d||[]);g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.setLineDash([])};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI2);g.fill()};
function text(g,s,x,y,c,halo){if(halo){g.strokeStyle=halo;g.lineWidth=3.5;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}
function sunMark(g,x,y,r,upNow){if(upNow){g.save();g.shadowColor=COL.sun;g.shadowBlur=16;dot(g,x,y,r,COL.sun);g.restore();g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,0,PI2);g.stroke()}else{dot(g,x,y,r,'#25282b');g.strokeStyle='#c9ccce';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,PI2);g.stroke()}}
const hours=()=>{const o=[];for(let i=0;i<day.path.length-1;i++){const p=parts(day.path[i].ms,tz);if(!p.mi)o.push({...day.path[i],h:p.h})}return o};
let hrKey='',hrs=[];const HR=()=>{if(hrKey!==key){hrKey=key;hrs=hours()}return hrs};

// 하늘빛: 해 높이에 맞춰 배경이 바뀐다
const SKY=[[-18,[11,13,18],[14,15,18]],[-9,[14,22,38],[26,25,40]],[-4,[26,37,60],[62,38,46]],[1,[36,46,70],[98,54,34]],[7,[38,52,68],[84,58,36]],[16,[34,54,72],[52,56,58]],[35,[30,56,80],[38,56,68]]];
function sky(el){let i=SKY.findIndex(s=>s[0]>el);if(i<0)i=SKY.length;const a=SKY[Math.max(0,i-1)],b=SKY[Math.min(i,SKY.length-1)],k=a===b?0:(el-a[0])/(b[0]-a[0]);return[1,2].map(j=>`rgb(${a[j].map((v,n)=>Math.round(v+(b[j][n]-v)*k))})`)}

// ── 방향판 ──
let geo={cx:0,cy:0,R:1,h:0};
function drawDial(now){const[g,w,h]=fit($('dial')),head=heading(),H=head??0,R=Math.min(w/2-20,(h-34)/2-20),cx=w/2,cy=34+(h-34)/2;if(R<40)return;geo={cx,cy,R,h:H};
 const pt=(az,r)=>{const a=(az-H-90)*RAD;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]},pe=s=>pt(s.az,R*(1-Math.abs(s.el)/90));
 // 맨 위 방향
 g.textAlign='center';g.textBaseline='middle';g.font=F(16,600);text(g,head==null?'북쪽이 위':Math.round(H)%360+'° '+dir(H)+(acc>15?`  ±${Math.round(acc)}°`:''),cx,9,'#f4f5f5');
 g.fillStyle='#f4f5f5';g.beginPath();g.moveTo(cx-6,20);g.lineTo(cx+6,20);g.lineTo(cx,28);g.fill();
 dot(g,cx,cy,R,'rgba(8,9,10,.86)');
 // 해가 떠 있는 부채꼴
 const day2=day.path.filter(s=>s.el>-.833);
 if(day2.length){g.fillStyle='rgba(255,255,255,.13)';let on=false;g.beginPath();
  for(const s of day.path){if(s.el>-.833){const p=pt(s.az,R);if(!on){g.moveTo(cx,cy);on=true}g.lineTo(...p)}else if(on){g.closePath();on=false}}g.fill()}
 for(let e=0;e<90;e+=10){g.strokeStyle=e%30?'rgba(255,255,255,.1)':'rgba(255,255,255,.3)';g.lineWidth=1;g.beginPath();g.arc(cx,cy,R*(1-e/90),0,PI2);g.stroke()}
 for(let a=0;a<360;a+=5){const L=a%90===0?11:a%30===0?8:4;line(g,a%30?'rgba(255,255,255,.4)':'#f4f5f5',a%30?1:1.6,[pt(a,R+2),pt(a,R+2+L)])}
 g.font=F(15,650);for(let i=0;i<4;i++){const p=pt(i*90,R-13);text(g,dirs[i*2],p[0],p[1],i?'rgba(255,255,255,.75)':'#fff','rgba(8,9,10,.9)')}
 // 테두리의 골든아워·블루아워
 const rim=(lo,hi,c)=>{let a=[];const f=()=>{if(a.length>1)line(g,c,4,a);a=[]};for(const s of day.path)s.el>=lo&&s.el<=hi?a.push(pt(s.az,R+1)):f();f()};rim(-6,-4,COL.blue);rim(-4,6,COL.gold);
 const curve=(d,c,lw,dash)=>{let a=[];for(const s of d.path){if(s.el>0)a.push(pe(s));else{if(a.length>1)line(g,c,lw,a,dash);a=[]}}if(a.length>1)line(g,c,lw,a,dash)};
 if(S.o.hSol){curve(seas.d[1],COL.sum,1.4);curve(seas.d[3],COL.win,1.4)}if(S.o.hEq)curve(seas.d[0],COL.eq,1.4);
 g.font=F(12,600);const tag=(d,c,n)=>{if(Math.abs(d.noon.el-day.noon.el)<7)return;const e=Math.min(22,d.noon.el*.7),s=d.path.find(x=>x.el>e);if(s){const p=pe(s);text(g,n,p[0],p[1],c,'rgba(8,9,10,.95)')}};if(S.o.hSol){tag(seas.d[1],COL.sum,'하지');tag(seas.d[3],COL.win,'동지')}if(S.o.hEq)tag(seas.d[0],COL.eq,'춘추분');
 if(S.o.hNight){let a=[];const f=()=>{if(a.length>1)line(g,'rgba(255,200,61,.34)',1.2,a,[2,4]);a=[]};for(const s of day.path)s.el<=0?a.push(pe(s)):f();f()}
 // 시각 선
 const C=[cx,cy];g.font=F(13,600);
 for(const s of HR()){const p=pe(s),on=s.el>-.833;if(!on&&!S.o.hNight)continue;if(on){line(g,'rgba(255,200,61,.5)',1,[C,p]);line(g,'rgba(255,200,61,.2)',1,[p,pt(s.az,R)])}dot(g,p[0],p[1],on?3:1.8,on?COL.sun:'rgba(255,200,61,.45)')}
 curve(day,COL.sun,2.4);
 let last=null;for(const s of HR()){const on=s.el>-.833;if(!on&&!S.o.hNight)continue;if(!on&&s.h%3)continue;const r=R*(1-Math.abs(s.el)/90),p=pt(s.az,r>34?r-16:r+16);if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<17)continue;last=p;text(g,String(s.h),p[0],p[1],on?'#f4f5f5':'rgba(255,255,255,.5)','rgba(8,9,10,.75)')}
 // 해와 그림자 방향
 if(now.el>0){const q=pt(now.az+180,R-2);line(g,'rgba(255,255,255,.65)',1.6,[C,q],[5,5]);line(g,COL.sun,2,[C,pe(now)])}
 const m=pt(now.az,R+3),a=(now.az-H-90)*RAD;g.save();g.translate(...m);g.rotate(a);g.fillStyle=COL.sun;g.beginPath();g.moveTo(0,0);g.lineTo(13,-7);g.lineTo(13,7);g.fill();g.restore();
 dot(g,cx,cy,3,'#fff');const p=pe(now);sunMark(g,p[0],p[1],9,now.el>-.833)}

// ── 아래 눈금 ──
const PX=46,PD=2.15;
function drawRuler(){const[g,w,h]=fit($('ruler')),c=w/2;g.textAlign='center';g.textBaseline='middle';g.font=F(13,600);g.lineCap='butt';
 if(S.mode==='day'){const p=P(),T=x=>sel+(x-c)/PX*36e5;
  for(let x=0;x<w;x+=3){const e=sunAt(T(x+1.5),p.lat,p.lon).el;g.fillStyle=e>6?'rgba(246,226,180,.85)':e>-4?COL.gold:e>-6?COL.blue:'rgba(255,255,255,.1)';g.fillRect(x,h-6,3,6)}
  const a=parts(sel,tz),z=sel-(a.mi*6e4+a.s*1e3)-sel%1e3;
  for(let i=-6;i<=6;i++){const t=z+i*36e5,x=c+(t-sel)/36e5*PX;line(g,'rgba(255,255,255,.6)',1,[[x,0],[x,9]]);line(g,'rgba(255,255,255,.3)',1,[[x+PX/2,0],[x+PX/2,5]]);text(g,String(parts(t,tz).h),x,22,'#f4f5f5')}
  const n=c+(Date.now()-sel)/36e5*PX;if(n>0&&n<w&&!live)line(g,COL.win,2,[[n,0],[n,h]])}
 else{const a=parts(sel,tz),dn=(y,m,d)=>Date.UTC(y,m-1,d)/DAY,s0=dn(a.y,a.mo,a.d);
  for(let i=-5;i<=5;i++){const b=new Date(Date.UTC(a.y,a.mo-1+i,1)),e=Date.UTC(a.y,a.mo+i,1)/DAY,x=c+(b/DAY-s0)*PD,x2=c+(e-s0)*PD;line(g,'rgba(255,255,255,.5)',1,[[x,0],[x,h]]);text(g,b.getUTCMonth()+1+'월',(x+x2)/2,h/2,'#f4f5f5')}
  for(const y of[a.y-1,a.y,a.y+1])for(const[m,d,k]of[[3,21,COL.eq],[6,21,COL.sum],[9,23,COL.eq],[12,22,COL.win]]){const x=c+(dn(y,m,d)-s0)*PD;if(x>0&&x<w)dot(g,x,h-6,3,k)}
  const b=parts(Date.now(),tz),n=c+(dn(b.y,b.mo,b.d)-s0)*PD;if(n>0&&n<w&&Math.abs(n-c)>1)line(g,COL.win,2,[[n,0],[n,h]])}
 g.fillStyle='#fff';g.fillRect(c-1,0,2,12);g.fillRect(c-1,h-11,2,11);g.beginPath();g.moveTo(c-7,0);g.lineTo(c+7,0);g.lineTo(c,8);g.fill();
 $('ruler').setAttribute('aria-valuetext',$('tDate').textContent)}
function shift(dx,t0){if(S.mode==='day')return t0-dx/PX*36e5;const a=parts(t0,tz);return zoned(a.y,a.mo,a.d-Math.round(dx/PD),a.h,a.mi,tz)}
{const c=$('ruler');let d=null,v=0,fl;c.onpointerdown=e=>{cancelAnimationFrame(fl);c.setPointerCapture(e.pointerId);d={x:e.clientX,t:sel,l:e.clientX,w:e.timeStamp};v=0;stop()};
 c.onpointermove=e=>{if(!d)return;const dt=e.timeStamp-d.w;if(dt>0)v=v*.6+(e.clientX-d.l)/dt*.4;d.l=e.clientX;d.w=e.timeStamp;setSel(shift(e.clientX-d.x,d.t))};
 c.onpointerup=c.onpointercancel=e=>{if(!d)return;const x0=e.clientX-d.x,t0=d.t,idle=e.timeStamp-d.w>60;d=null;if(idle||Math.abs(v)<.25)return;let x=x0,p=performance.now();const go=n=>{const k=Math.min(n-p,40);p=n;x+=v*k;v*=Math.pow(.994,k);setSel(shift(x,t0));if(Math.abs(v)>.02)fl=requestAnimationFrame(go)};fl=requestAnimationFrame(go)};
 c.onkeydown=e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!k)return;e.preventDefault();const a=parts(sel,tz);setSel(S.mode==='day'?sel+k*6e5:zoned(a.y,a.mo,a.d+k,a.h,a.mi,tz))};
 $('rNow').onclick=()=>{cancelAnimationFrame(fl);goNow()}}
function modeIcon(){$('rMode').innerHTML=`<svg><use href="#i-${S.mode==='day'?'cal':'clock'}"/></svg>`}
$('rMode').onclick=()=>{S.mode=S.mode==='day'?'year':'day';save();modeIcon();dirty=true};modeIcon();
// 방향판을 문지르면 그 방향에 해가 오는 시각으로 간다
{const c=$('dial');let on=false;const go=e=>{const b=c.getBoundingClientRect(),x=e.clientX-b.left-geo.cx,y=e.clientY-b.top-geo.cy,r=Math.hypot(x,y);if(r<18)return;const az=wrap(Math.atan2(y,x)/RAD+90+geo.h);
  let m=null,q=1e9;for(const s of day.path){if(!S.o.hNight&&s.el<-6)continue;const k=Math.abs(wrap180(s.az-az));if(k<q){q=k;m=s}}if(m&&q<8)setSel(m.ms)};
 c.onpointerdown=e=>{const b=c.getBoundingClientRect();if(Math.hypot(e.clientX-b.left-geo.cx,e.clientY-b.top-geo.cy)>geo.R+18)return;on=true;c.setPointerCapture(e.pointerId);go(e)};c.onpointermove=e=>on&&go(e);c.onpointerup=c.onpointercancel=()=>on=false}

// ── 첫 화면 글자 ──
const dms=(v,a,b)=>{const s=Math.round(Math.abs(v)*3600);return(v<0?b:a)+' '+Math.floor(s/3600)+'° '+two(Math.floor(s/60)%60)+'′ '+two(s%60)+'″'};
const put=(i,t)=>{const e=$(i);if(e.textContent!==t)e.textContent=t};
function words(now){const p=P(),a=parts(sel,tz);put('tPlace',p.name);put('tDate',`${a.mo}월 ${a.d}일 ${wd(a)} ${two(a.h)}:${two(a.mi)}`);
 put('tLat',dms(p.lat,'북위','남위'));put('tLon',dms(p.lon,'동경','서경'));put('tRise',hm(day.rise));put('tSet',hm(day.set));
 put('tBig',`${two(a.h)}:${two(a.mi)}`);put('tPhase',phase(now.el));put('tAz',now.az.toFixed(1)+'° '+dir(now.az));put('tEl',sgn(up(now)));
 put('tSh',now.el>.5?(x=>x>=10?Math.round(x):x.toFixed(1))(1/Math.tan(up(now)*RAD))+'배':'없음');
 let n='일몰까지',t=day.set;if(day.rise&&sel<day.rise){n='일출까지';t=day.rise}else if(!t||sel>=t){n='일출까지';if(!next)next=sunDay(day.end+36e5*2,p.lat,p.lon,tz);t=next.rise}
 put('tNextN',n);put('tNext',t?dur(t-sel):'없음');
 const c=sky(now.el),s=$('home').style;s.setProperty('--s1',c[0]);s.setProperty('--s2',c[1]);
 $('bSens').hidden=sens||!window.DeviceOrientationEvent||!matchMedia('(pointer:coarse)').matches}

// ── 지도 ──
let map,layers;
function openMap(){show('map');if(!map){map=L.map('map',{zoomControl:false,maxZoom:20,tapHold:false});
  layers=[L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:20,maxNativeZoom:19,attribution:'© OpenStreetMap'}),L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:18,attribution:'Esri, Maxar, Earthstar Geographics'})];
  map.attributionControl.setPrefix('');map.on('move zoom resize',()=>dirty=true);let bad=0;for(const l of layers){l.on('tileerror',()=>{if(++bad===4)toast('지도를 못 불러왔어요. 인터넷을 확인해 주세요')});l.on('tileload',()=>bad=0)}
  map.on('click',e=>{setPlace({name:'지도에서 고른 곳',lat:+e.latlng.lat.toFixed(6),lon:+wrap180(e.latlng.lng).toFixed(6)})})}
 map.invalidateSize();layer();map.setView([P().lat,P().lon],map._loaded?map.getZoom():17,{animate:false});dirty=true}
function layer(){layers.forEach((l,i)=>(i===+S.sat)?l.addTo(map):l.remove())}
function drawMap(now){const[g,w,h]=fit($('mapO')),p=P(),c=map.latLngToContainerPoint([p.lat,p.lon]),r=Math.min(w,h)*.39,v=az=>[Math.sin(az*RAD),-Math.cos(az*RAD)];
 const edge=S.sat?'rgba(0,0,0,.75)':'rgba(0,0,0,.6)',out=(a,lw)=>{line(g,edge,lw+2.5,a);line(g,COL.sun,lw,a)};
 if(S.o.mRay&&now.el>0){const u=v(now.az),n=[-u[1],u[0]],L=Math.hypot(w,h);g.globalAlpha=S.sat?.42:.75;for(let k=-L;k<L;k+=24){const x=w/2+n[0]*k,y=h/2+n[1]*k;line(g,S.sat?COL.sun:'#c98500',1,[[x-u[0]*L,y-u[1]*L],[x+u[0]*L,y+u[1]*L]])}g.globalAlpha=1}
 g.textAlign='center';g.textBaseline='middle';g.font=F(13,650);
 const at=(az,q)=>{const u=v(az);return[c.x+u[0]*q,c.y+u[1]*q]};let last=null;
 // 해가 들어오는 쪽에서 가운데로 화살표
 for(const s of HR()){if(s.el<-.833)continue;const a=at(s.az,r+16),b=at(s.az,r-18),u=v(s.az),n=[-u[1],u[0]];out([a,b],3);out([[b[0]+u[0]*9+n[0]*7,b[1]+u[1]*9+n[1]*7],b,[b[0]+u[0]*9-n[0]*7,b[1]+u[1]*9-n[1]*7]],3)}
 for(const s of HR()){if(s.el<-.833)continue;const q=at(s.az,r+32);if(last&&Math.hypot(q[0]-last[0],q[1]-last[1])<(S.o.mEl?30:19))continue;last=q;text(g,String(s.h)+(S.o.mEl?' · '+Math.round(up(s))+'°':''),q[0],q[1],'#fff','rgba(0,0,0,.85)')}
 for(const[t,k]of[[day.rise,COL.gold],[day.set,COL.gold]])if(t){const s=sunAt(t,p.lat,p.lon);line(g,edge,4,[at(s.az,10),at(s.az,r-24)]);line(g,k,2,[at(s.az,10),at(s.az,r-24)],[6,5])}
 let note=`${parts(sel,tz).mo}월 ${parts(sel,tz).d}일 ${hmNow(sel)}`;
 if(now.el>0){line(g,edge,4.5,[[c.x,c.y],at(now.az,r-10)]);line(g,COL.sun,2.5,[[c.x,c.y],at(now.az,r-10)]);
  const len=S.tall/Math.tan(Math.max(up(now),.6)*RAD),mpp=40075016.7*Math.cos(p.lat*RAD)/256/Math.pow(2,map.getZoom()),e=at(now.az+180,Math.min(len/mpp,4000));line(g,'rgba(255,255,255,.8)',8,[[c.x,c.y],e]);line(g,'#111',5,[[c.x,c.y],e]);note+=` · ${S.tall}m 그림자 ${len>=100?Math.round(len):len.toFixed(1)}m`}
 const q=at(now.az,r);sunMark(g,q[0],q[1],11,now.el>-.833);dot(g,c.x,c.y,7,'#fff');dot(g,c.x,c.y,4,'#111');put('mapT',note)}
$('mHere').onclick=()=>{locate(true);S.place=null;save();key='';map.setView([P().lat,P().lon],map.getZoom());dirty=true};
$('mSat').onclick=()=>{S.sat=!S.sat;save();layer();dirty=true};$('mFind').onclick=()=>{openPlace();$('qPlace').focus()};$('mSave').onclick=askName;

// ── 3D ──
let stream=null,cams={},lens='wide',camOff='',camGen=0;
const role=l=>{l=l.toLowerCase();return/front|전면|facetime|dual|triple|듀얼|트리플|desk|데스크|tele|망원/.test(l)?null:/ultra|초광각|울트라/.test(l)?'ultra':/back|rear|후면|후방/.test(l)?'wide':null};
async function openCam(){show('cam');camOff='';const s=sensors(true);const gen=++camGen;startCam(gen);if(await s){navigator.wakeLock?.request('screen').catch(()=>{})}dirty=true}
async function startCam(gen){const get=v=>navigator.mediaDevices.getUserMedia({audio:false,video:{...v,width:{ideal:1920},height:{ideal:1080}}});let s;
 try{s=await get(cams[lens]?{deviceId:{exact:cams[lens]}}:{facingMode:{ideal:'environment'}});
  if(!cams.wide){for(const d of await navigator.mediaDevices.enumerateDevices()){const r=d.kind==='videoinput'&&role(d.label);if(r&&!cams[r])cams[r]=d.deviceId}
   // 저절로 렌즈가 바뀌면 화각이 틀어져서 광각 하나로 고정
   if(cams.wide&&s.getVideoTracks()[0].getSettings().deviceId!==cams.wide){s.getTracks().forEach(t=>t.stop());s=await get({deviceId:{exact:cams.wide}})}}
 }catch{if(gen===camGen)camOff='카메라 없이 보는 중이에요'}
 if(gen!==camGen||view!=='cam'){s?.getTracks().forEach(t=>t.stop());return}
 if(s){stopCam();stream=s;$('vid').srcObject=s;$('vid').play().catch(()=>{})}
 $('cZoom').hidden=!(cams.ultra&&cams.wide);$('cZoom').textContent=lens==='wide'?'.5x':'1x';dirty=true}
function stopCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;$('vid').srcObject=null}
$('cZoom').onclick=()=>{lens=lens==='wide'?'ultra':'wide';startCam(++camGen)};
// 아이폰 15 프로 맥스: 광각 24mm, 초광각 13mm(사진 긴 변 기준)
function focal(w,h){const v=$('vid'),r=v.videoWidth?Math.max(v.videoWidth,v.videoHeight)/Math.min(v.videoWidth,v.videoHeight):16/9,L=h>=w?Math.max(h,w*r):Math.max(w,h*r);return L*(lens==='ultra'?13:24)/34.61*S.fov}
function drawCam(now){const[g,w,h]=fit($('sky')),free=!Rm||YW()==null,R=free?look(man.az,man.el):Rm,y=free?0:YW(),A=free?0:ang(),f=focal(w,h);
 const foot=document.querySelector('#camV .foot').offsetHeight,ox=w/2,oy=h/2;
 const pj=(el,az)=>{const c=toCam(R,y,el,az,A);if(c[2]<.08)return null;const x=ox+f*c[0]/c[2],z=oy-f*c[1]/c[2];return Math.abs(x)>4*w+800||Math.abs(z)>4*h+800?null:[x,z]};
 const poly=(pts,c,lw,d)=>{let a=[];for(const p of pts){if(p)a.push(p);else{if(a.length>1)line(g,c,lw,a,d);a=[]}}if(a.length>1)line(g,c,lw,a,d)},rng=(a,b,s)=>{const o=[];for(let i=a;i<=b;i+=s)o.push(i);return o};
 g.textAlign='center';g.textBaseline='middle';
 if(S.o.grid){for(let a=0;a<360;a+=15)poly(rng(-75,75,5).map(e=>pj(e,a)),'rgba(140,175,255,.38)',a%90?.8:1.6);for(let e=-70;e<=80;e+=10)if(e)poly(rng(0,360,4).map(a=>pj(e,a)),'rgba(140,175,255,.38)',e%30?.8:1.4)}
 poly(rng(0,360,3).map(a=>pj(0,a)),'#62d36f',2);g.font=F(15,650);
 for(let i=0;i<8;i++){const p=pj(0,i*45);if(p)text(g,dirs[i],p[0],p[1]-14,'#a8f0b0','rgba(0,0,0,.7)')}
 if(S.o.grid){g.font=F(12);for(let e=-60;e<=80;e+=10)if(e)for(let a=0;a<360;a+=90){const p=pj(e,a);if(p)text(g,(e<0?'−':'')+Math.abs(e)+'°',p[0]+15,p[1]-8,'#c3d3ff','rgba(0,0,0,.6)')}}
 const path=(d,c,lw,night)=>{poly(d.path.filter((s,i)=>i%2===0).map(s=>s.el>-1?pj(up(s),s.az):null),c,lw);if(night)poly(d.path.filter((s,i)=>i%3===0).map(s=>s.el<=-.9?pj(s.el,s.az):null),c,1.2,[3,5])};
 const tag=(d,c,n)=>{g.font=F(12,650);let b=null,q=1e9;for(const s of d.path){if(s.el<3)continue;const p=pj(up(s),s.az);if(!p||p[0]<24||p[0]>w-24||p[1]<90||p[1]>h-foot-20)continue;const k=Math.abs(p[0]-w*.78);if(k<q){q=k;b=p}}if(b)text(g,n,b[0],b[1]-13,c,'rgba(0,0,0,.75)')};
 if(S.o.cEq){path(seas.d[0],COL.eq,1.6);tag(seas.d[0],COL.eq,'춘추분')}if(S.o.cSol){path(seas.d[1],COL.sum,1.8);tag(seas.d[1],COL.sum,'하지');path(seas.d[3],COL.win,1.8);tag(seas.d[3],COL.win,'동지')}
 path(day,COL.sun,3.2,S.o.cNight);
 g.font=F(14,650);for(const s of HR()){const on=s.el>-.833;if(!on&&!S.o.cNight)continue;const p=pj(up(s),s.az);if(p){dot(g,p[0],p[1],on?4.5:3,on?COL.sun:'#b99a4a');text(g,s.h+'시',p[0],p[1]+17,'#fff','rgba(0,0,0,.75)')}}
 // 해. 화면 밖이면 가운데서 가리킨다
 const c=toCam(R,y,up(now),now.az,A),sp=pj(up(now),now.az),H2=h-foot,inn=sp&&sp[0]>0&&sp[0]<w&&sp[1]>0&&sp[1]<H2;if(sp)sunMark(g,sp[0],sp[1],Math.max(13,f*.0047),now.el>-.833);
 if(!inn){const a=Math.atan2(-c[1],c[0]),q=Math.min(w,H2)*.3;g.save();g.translate(ox+Math.cos(a)*q,oy+Math.sin(a)*q);g.rotate(a);g.fillStyle=COL.sun;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.beginPath();g.moveTo(20,0);g.lineTo(-8,-13);g.lineTo(-2,0);g.lineTo(-8,13);g.closePath();g.stroke();g.fill();g.restore()}
 // 가운데 표적: 이 방향에 해가 오는 시각
 const LA=wrap(lensAz(R)+y),LE=lensEl(R);line(g,'#fff',1.4,[[ox-18,oy],[ox+18,oy]]);line(g,'#fff',1.4,[[ox,oy-18],[ox,oy+18]]);g.lineWidth=1.4;g.beginPath();g.arc(ox,oy,12,0,PI2);g.stroke();
 let hit=null;for(let i=1;i<day.path.length;i++){const a=day.path[i-1],b=day.path[i],u=wrap180(a.az-LA),v=wrap180(b.az-LA);if(b.el>-.8&&u*v<=0&&Math.abs(u-v)<40&&u!==v){const k=u/(u-v),e=a.el+(b.el-a.el)*k;hit={ms:a.ms+(b.ms-a.ms)*k,el:e+refr(e)};break}}
 g.textAlign='left';g.font=F(14,600);text(g,`${Math.round(LA)%360}° ${dir(LA)}  고도 ${(x=>(x<0?'−':'')+Math.abs(x))(Math.round(LE))}°`,ox+26,oy-11,'#fff','rgba(0,0,0,.75)');text(g,hit?`해 ${hm(hit.ms)}  고도 ${Math.round(hit.el)}°`:'해가 안 지나가요',ox+26,oy+10,hit?COL.sun:'#ccc','rgba(0,0,0,.75)');
 put('camT',!sens||!Rm?'화면을 밀어서 둘러보세요':YW()==null?(acc!=null&&(acc<0||acc>30)?'나침반이 부정확해요. 폰을 8자로 돌려 주세요':'폰을 잠깐 눕혀서 방향을 잡아 주세요'):acc>20&&!fix?`나침반 오차 ±${Math.round(acc)}°. 아래 조준 단추로 맞추면 정확해요`:camOff)}
{const c=$('sky');let d=null;c.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,...man};c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!d)return;const k=1/focal(c.clientWidth,c.clientHeight)/RAD;man={az:wrap(d.az-(e.clientX-d.x)*k),el:clamp(d.el+(e.clientY-d.y)*k,-80,85)};dirty=true};c.onpointerup=c.onpointercancel=()=>d=null}
$('cGrid').onclick=()=>{S.o.grid=!S.o.grid;save();dirty=true};
$('cFix').onclick=()=>{if(!Rm||yaw==null)return toast('먼저 방향 센서를 켜 주세요');const p=S.here||[P().lat,P().lon],s=sunAt(Date.now(),...p);if(s.el<0)return toast('해가 떠 있을 때 맞출 수 있어요');
 if(Math.abs(lensEl(Rm)-up2(s))>12)return toast('실제 해를 가운데 표적에 두고 눌러 주세요');fix=wrap180(s.az-lensAz(Rm)-yaw);goNow();toast('해에 맞췄어요')};
const up2=s=>s.el+refr(s.el);
$('cShot').onclick=()=>{const v=$('vid'),o=$('sky'),c=document.createElement('canvas'),g=c.getContext('2d');c.width=o.width;c.height=o.height;g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);
 if(v.videoWidth){const s=Math.max(c.width/v.videoWidth,c.height/v.videoHeight),a=v.videoWidth*s,b=v.videoHeight*s;g.drawImage(v,(c.width-a)/2,(c.height-b)/2,a,b)}g.drawImage(o,0,0);
 const q=c.width/o.clientWidth,a=parts(sel,tz),t=`${P().name}  ${a.y}. ${a.mo}. ${a.d}. ${hmNow(sel)}`;g.setTransform(q,0,0,q,0,0);g.font=F(15,600);g.textAlign='left';text(g,t,16,o.clientHeight-22,'#fff','rgba(0,0,0,.8)');
 c.toBlob(async b=>{const n=`해_${a.y}${two(a.mo)}${two(a.d)}_${two(a.h)}${two(a.mi)}.jpg`,f=new File([b],n,{type:'image/jpeg'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download=n;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5e3)},'image/jpeg',.92)};

// ── 장소 ──
function locate(say){if(!navigator.geolocation)return say&&toast('위치를 쓸 수 없어요');navigator.geolocation.getCurrentPosition(p=>{S.here=[+p.coords.latitude.toFixed(6),+p.coords.longitude.toFixed(6)];save();dirty=true;if(view==='map'&&!S.place)map.panTo(S.here)},()=>{if(say||!S.here)toast(S.here?'위치를 못 받아서 마지막 위치를 써요':'위치를 허용해 주세요. 지금은 서울 기준이에요')},{maximumAge:say?0:3e5,timeout:12e3,enableHighAccuracy:true})}
function setPlace(p){S.place=p;save();dirty=true;if(view==='map')map.setView([P().lat,P().lon],map.getZoom())}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function row(box,t,sub,on,go,del){const d=document.createElement('div');d.className='it';d.innerHTML=`<button class="go">${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</button>${on?'<span class="ck">선택됨</span>':''}`;d.firstChild.onclick=go;if(del){const b=document.createElement('button');b.className='del';b.textContent='지우기';b.onclick=del;d.append(b)}box.append(d)}
const same=(a,b)=>a&&b&&Math.abs(a.lat-b.lat)<1e-5&&Math.abs(a.lon-b.lon)<1e-5,pick=p=>()=>{setPlace(p);$('dPlace').close()};
function openPlace(){const L=$('lPlace');L.replaceChildren();$('lFind').replaceChildren();$('qPlace').value='';
 row(L,'현재 위치','',!S.place,()=>{S.place=null;save();locate(true);dirty=true;if(view==='map')map.setView([P().lat,P().lon],map.getZoom());$('dPlace').close()});
 if(view!=='map')row(L,'지도에서 고르기','',false,()=>{$('dPlace').close();openMap()});
 if(S.place&&!S.saved.some(x=>same(x,S.place)))row(L,S.place.name+' 저장','',false,()=>{$('dPlace').close();askName()});
 const t=n=>{const h=document.createElement('h3');h.textContent=n;L.append(h)};
 if(S.saved.length){t('저장한 장소');S.saved.forEach((p,i)=>row(L,p.name,'',same(p,S.place),pick(p),()=>{S.saved.splice(i,1);save();openPlace()}))}
 t('도시');for(const[n,a,b]of CITY)row(L,n,'',same({lat:a,lon:b},S.place),pick({name:n,lat:a,lon:b}));if(!$('dPlace').open)$('dPlace').showModal()}
$('fFind').onsubmit=async e=>{e.preventDefault();const q=$('qPlace').value.trim(),L=$('lFind');if(!q)return;$('qPlace').blur();L.innerHTML='<p>찾는 중이에요</p>';
 try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ko&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(9e3)});if(!r.ok)throw 0;const j=await r.json();L.replaceChildren();if(!j.length)L.innerHTML='<p>못 찾았어요. 동네 이름으로 찾거나 지도에서 골라 주세요</p>';
  for(const x of j){const n=x.name||x.display_name.split(',')[0];row(L,n,x.display_name,false,pick({name:n,lat:+x.lat,lon:+x.lon}))}}catch{L.innerHTML='<p>인터넷이 안 돼서 찾지 못했어요</p>'}};
function askName(){const p=P();$('qName').value=S.place&&S.place.name!=='지도에서 고른 곳'?p.name:'';$('dName').showModal()}
$('fName').onsubmit=e=>{e.preventDefault();const p=P(),n=$('qName').value.trim()||'이름 없는 장소',q={name:n,lat:p.lat,lon:p.lon};S.saved=[q,...S.saved.filter(x=>!same(x,q))];S.place={...q};save();$('dName').close();dirty=true;toast('저장했어요')};

// ── 날짜 ──
function openDate(){const a=parts(sel,tz);$('iDate').value=`${a.y}-${two(a.mo)}-${two(a.d)}`;$('iTime').value=two(a.h)+':'+two(a.mi);const L=$('lDate');L.replaceChildren();
 row(L,'지금','',live,()=>{goNow();$('dDate').close()});
 row(L,'하루 재생','해 뜨기 전부터 진 뒤까지 빠르게 돌려요',false,()=>{$('dDate').close();const b=(day.rise||day.start)-27e5,e=(day.set&&day.set>b?day.set:day.end-1)+27e5;play={b,e,s:performance.now()};live=false;dirty=true});
 ['춘분','하지','추분','동지'].forEach((n,i)=>{const t=seas.t[i],p=parts(t,tz);row(L,n,`${p.y}년 ${p.mo}월 ${p.d}일`,false,()=>{const c=parts(sel,tz);setSel(zoned(p.y,p.mo,p.d,c.h,c.mi,tz));$('dDate').close()})});$('dDate').showModal()}
$('iDate').onchange=$('iTime').onchange=()=>{const d=$('iDate').value.split('-').map(Number),t=$('iTime').value.split(':').map(Number);if(d.length<3||t.length<2)return;setSel(zoned(...d,t[0],t[1],tz))};

// ── 상세 ──
let tab='day',mon=null;
const spans=d=>[['천문 박명',d.as,d.na],['항해 박명',d.na,d.mb],['아침 블루아워',d.mb,d.mg,'blue'],['아침 골든아워',d.mg,d.mge,'gold'],['저녁 골든아워',d.eg,d.eb,'gold'],['저녁 블루아워',d.eb,d.ebe,'blue'],['항해 박명',d.ebe,d.ne],['천문 박명',d.ne,d.ae]];
const facts=d=>[['일출',d.rise?`${hm(d.rise)}  ${Math.round(at(d.rise).az)}° ${dir(at(d.rise).az)}`:'없음'],['남중',`${hm(d.noon.ms)}  고도 ${sgn(up(d.noon))}`],['일몰',d.set?`${hm(d.set)}  ${Math.round(at(d.set).az)}° ${dir(at(d.set).az)}`:'없음'],['낮 길이',dur(d.len)]];
const tb=(h,r)=>`<table>${h?`<tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>`:''}${r.map(x=>`<tr${x.c?` class="${x.c}"`:''}${x.t?` data-t="${x.t}"`:''}>${x.v.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</table>`;
function info(){const a=parts(sel,tz),B=$('iBody');for(const b of $('iTabs').children)b.setAttribute('aria-pressed',b.dataset.i===tab);$('bCopy').hidden=tab!=='day';
 const ttl=`<p class="sm">${esc(P().name)} · ${a.y}년 ${a.mo}월 ${a.d}일 ${wd(a)}요일${tz!==Intl.DateTimeFormat().resolvedOptions().timeZone?' · 현지 시각':''}</p>`;
 if(tab==='day')B.innerHTML=ttl+tb(null,[...facts(day).map(v=>({v})),...spans(day).map(([n,x,y,c])=>({c,v:[n,x&&y?`${hm(x)} – ${hm(y)}`:'없음']}))]);
 if(tab==='path'){const r=[];let hit=null;for(let i=0;i<day.path.length-1;i+=3){const s=day.path[i];if(s.ms<=sel)hit=r.length;r.push({t:s.ms,c:s.el<-.833?'low':'',v:[hmNow(s.ms),s.az.toFixed(1)+'° '+dir(s.az),sgn(up(s)),s.el>.5?(1/Math.tan(up(s)*RAD)).toFixed(1)+'배':'']})}if(hit!=null)r[hit].c='hit';B.innerHTML=ttl+tb(['시각','방위','고도','그림자'],r);B.querySelector('.hit')?.scrollIntoView({block:'center'})}
 if(tab==='month'){mon??=[a.y,a.mo];const n=new Date(Date.UTC(mon[0],mon[1],0)).getUTCDate(),r=[];for(let d=1;d<=n;d++){const t=zoned(mon[0],mon[1],d,a.h,a.mi,tz),q=sunDay(t,P().lat,P().lon,tz);r.push({t,c:mon[0]===a.y&&mon[1]===a.mo&&d===a.d?'hit':'',v:[`${d}일 ${wd({y:mon[0],mo:mon[1],d})}`,hm(q.rise),hm(q.set),sgn(up(q.noon))]})}
  B.innerHTML=`<div class="mon"><button data-m="-1" aria-label="이전 달">‹</button><b>${mon[0]}년 ${mon[1]}월</b><button data-m="1" aria-label="다음 달">›</button></div>`+tb(['날짜','일출','일몰','남중고도'],r)}
 if(tab==='year')B.innerHTML=`<p class="sm">${esc(P().name)} · ${a.y}년</p>`+tb(['','일출','일몰','남중고도','낮 길이'],[0,1,2,3].map(i=>{const d=seas.d[i],p=parts(seas.t[i],tz);return{t:seas.t[i],v:[['춘분','하지','추분','동지'][i]+` ${p.mo}/${p.d}`,hm(d.rise),hm(d.set),sgn(up(d.noon)),dur(d.len)]}}))}
$('iTabs').onclick=e=>{if(e.target.dataset.i){tab=e.target.dataset.i;mon=null;$('dInfo').scrollTop=0;info()}};
$('iBody').onclick=e=>{const m=e.target.closest('[data-m]'),t=e.target.closest('[data-t]');if(m){const d=new Date(Date.UTC(mon[0],mon[1]-1+ +m.dataset.m,1));mon=[d.getUTCFullYear(),d.getUTCMonth()+1];info()}else if(t){setSel(+t.dataset.t);$('dInfo').close()}};
$('bCopy').onclick=async()=>{const a=parts(sel,tz),t=[`${P().name} ${a.y}. ${a.mo}. ${a.d}. (${wd(a)})`,...facts(day).map(v=>v.join(' ')),...spans(day).filter(x=>x[3]&&x[1]&&x[2]).map(x=>`${x[0]} ${hm(x[1])} – ${hm(x[2])}`)].join('\n');try{await navigator.clipboard.writeText(t);toast('복사했어요')}catch{toast('복사하지 못했어요')}};

// ── 설정 ──
function openSet(){const k=(i,n)=>`<label class="opt">${n}<input type="checkbox" data-o="${i}"${S.o[i]?' checked':''}></label>`;
 $('sBody').innerHTML=`<h3>방향판</h3>${k('hSol','하지·동지 길')}${k('hEq','춘추분 길')}${k('hNight','밤 길')}<h3>지도</h3>${k('mRay','햇빛 방향 선')}${k('mEl','시각 옆에 고도')}<label class="opt">그림자 재는 높이<select id="oTall">${[1.7,3,5,10,15,20,30,50,100].map(v=>`<option value="${v}"${v===S.tall?' selected':''}>${v}m</option>`).join('')}</select></label>
 <h3>3D</h3>${k('cSol','하지·동지 길')}${k('cEq','춘추분 길')}${k('cNight','밤 길')}${k('grid','눈금')}<div class="opt">화각 맞추기<div class="step"><button data-f="-1" aria-label="줄이기">−</button><b id="oFov"></b><button data-f="1" aria-label="늘리기">+</button></div></div><p class="sm">해 길이 실제보다 가운데로 모여 보이면 +, 벌어져 보이면 −를 누르세요.</p>
 <h3>앱</h3><div class="opt">버전 ${VER}<button id="oRe">새로고침</button></div><p class="sm">검색과 지도는 © OpenStreetMap, 위성사진은 Esri</p>`;
 const f=()=>$('oFov').textContent=Math.round(S.fov*100)+'%';f();$('sBody').onchange=e=>{const o=e.target.dataset.o;if(o)S.o[o]=e.target.checked;if(e.target.id==='oTall')S.tall=+e.target.value;save();dirty=true};
 $('sBody').onclick=e=>{const d=e.target.dataset.f;if(d){S.fov=clamp(+(S.fov+d*.01).toFixed(2),.7,1.4);save();f()}if(e.target.id==='oRe')location.reload()};$('dSet').showModal()}

// ── 화면 이동 ──
function show(v){view=v;$('toast').hidden=true;$('mapV').hidden=v!=='map';$('camV').hidden=v!=='cam';$({home:'slotHome',map:'slotMap',cam:'slotCam'}[v]).append($('rule'));if(v!=='cam'){camGen++;stopCam()}dirty=true}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>show('home');
for(const b of document.querySelectorAll('[data-x]'))b.onclick=()=>b.closest('dialog').close();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()});
$('bPlace').onclick=openPlace;$('bDate').onclick=openDate;$('bSet').onclick=openSet;$('bMap').onclick=openMap;$('b3d').onclick=openCam;$('bInfo').onclick=()=>{tab='day';mon=null;info();$('dInfo').showModal();$('dInfo').scrollTop=0};
$('bSens').onclick=()=>sensors(true);
// 아이폰은 한 번 눌러야 나침반을 켤 수 있다
sensors(false);document.addEventListener('click',()=>sensors(false),{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;dirty=true;if(!S.place)locate();if(view==='cam'&&(!stream||stream.getVideoTracks()[0].readyState==='ended'))startCam(++camGen);else if(view==='cam')$('vid').play().catch(()=>{})});
addEventListener('resize',()=>{dirty=true;if(view==='map')map.invalidateSize()});
setInterval(()=>{if(live)sel=Date.now();dirty=true},1000);
function frame(n){if(play){const k=(n-play.s)/14e3;if(k>=1)play=null;sel=play?play.b+(play.e-play.b)*k:sel;dirty=true}
 if(dirty&&!document.hidden){dirty=false;data();const now=at(sel);if(view==='home'){words(now);drawDial(now)}else if(view==='map')drawMap(now);else drawCam(now);drawRuler();$('rNow').classList.toggle('on',!live);$('cGrid').classList.toggle('on',S.o.grid);$('mSat').classList.toggle('on',S.sat)}
 requestAnimationFrame(frame)}
data();show('home');requestAnimationFrame(frame);locate();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
