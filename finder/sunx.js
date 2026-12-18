// 해(Sun) 모드: 썬 앱을 파인더 안으로 옮김. 장소·저장한 장소는 썬 앱과 같은 곳(icf-sun)에 둬서 그대로 이어짐
(()=>{
const $=i=>document.getElementById(i),PI2=Math.PI*2;
const COL={sun:'#ffd27d',sum:'#ff8f6b',win:'#6ec8ff',eq:'#8fdc9a',gold:'#ff9d3c',blue:'#6aa5ff'};
const CITY=[['서울',37.5665,126.978],['인천',37.4563,126.7052],['강릉',37.7519,128.8761],['대전',36.3504,127.3845],['전주',35.8242,127.148],['대구',35.8714,128.6014],['부산',35.1796,129.0756],['제주',33.4996,126.5312]];
const Z={place:null,here:null,saved:[],mode:'day',sat:true,tall:10,o:{hSol:true,hEq:false,hNight:true,mEl:false,mRay:true,cSol:false,cEq:false}};
try{const s=JSON.parse(localStorage.getItem('icf-sun')||'{}');Object.assign(Z,s,{o:{...Z.o,...s.o}})}catch{}
const zsave=()=>{try{localStorage.setItem('icf-sun',JSON.stringify(Z))}catch{}};
let asked=false,sel=Date.now(),live=true,play=null,day,key='',seas={},seasKey='',next=null,tz='Asia/Seoul',sd=true,naming=false,found=null;
const P=()=>Z.place||(Z.here?{name:'Here',lat:Z.here[0],lon:Z.here[1]}:{name:'서울',lat:37.5665,lon:126.978});
const TZ=()=>{const p=P();if(p.tz)return p.tz;let z;try{z=tzlookup(p.lat,p.lon);new Intl.DateTimeFormat('en',{timeZone:z})}catch{z=Intl.DateTimeFormat().resolvedOptions().timeZone}if(Z.place)Z.place.tz=z;return z};
const two=n=>String(n).padStart(2,'0'),hm=t=>{if(t==null)return'–';const p=parts(t+3e4,tz);return two(p.h)+':'+two(p.mi)};
const hmNow=t=>{const p=parts(t,tz);return two(p.h)+':'+two(p.mi)},dur=m=>{m=Math.round(m/6e4);return(m>=60?Math.floor(m/60)+'h ':'')+m%60+'m'};
const WD='Sun Mon Tue Wed Thu Fri Sat'.split(' '),MO='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),wd=p=>WD[new Date(Date.UTC(p.y,p.mo-1,p.d)).getUTCDay()];
const dirs=['N','NE','E','SE','S','SW','W','NW'],dir=a=>dirs[Math.round(wrap(a)/45)%8];
const sgn=e=>(e<0?'−':'')+Math.abs(e).toFixed(1)+'°',up=s=>s.el+refr(s.el),at=t=>sunAt(t,P().lat,P().lon);
const PH=el=>el>=6?'Day':el>=-4?'Golden Hour':el>=-6?'Blue Hour':el>=-12?'Twilight':el>=-18?'Late Twilight':'Night';
const panelNow=()=>panel,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function data(){const p=P();tz=TZ();const a=parts(sel,tz),k=[p.lat,p.lon,a.y,a.mo,a.d].join();
 if(k!==key){key=k;day=sunDay(sel,p.lat,p.lon,tz);next=null}
 const q=[p.lat,p.lon,a.y].join();if(q!==seasKey){seasKey=q;const t=seasons(a.y);seas={t,d:t.map(x=>sunDay(x,p.lat,p.lon,tz))}}}
const mark=()=>{sd=true;dirty=true};
function setSel(t,keep){sel=t;live=false;if(!keep)play=null;mark()}
let fgen=0;function goNow(){fgen++;play=null;sel=Date.now();live=true;mark()}

// 방향: 파인더가 잡은 폰 자세와 나침반을 그대로 씀
function heading(){const R=RR(),y=YW();if(!R||y==null)return null;if(Math.abs(lensEl(R))<35)return wrap(lensAz(R)+y);return wrap(topAz(R)+y-ang())}

function fit(c){const r=c.getBoundingClientRect(),w=c.clientWidth,h=c.clientHeight,q=Math.min(devicePixelRatio||1,3),W=Math.round(w*q),H=Math.round(h*q);if(!w||!h)return null;if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';return[g,w,h]}
const F=(s,w=500)=>`${w} ${s}px -apple-system,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif`;
const line=(g,c,w,a,d)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(d||[]);g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.setLineDash([])};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI2);g.fill()};
function text(g,s,x,y,c,halo){if(halo){g.strokeStyle=halo;g.lineWidth=3.5;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}
function sunMark(g,x,y,r,upNow){if(upNow){g.save();g.shadowColor=COL.sun;g.shadowBlur=14;dot(g,x,y,r,COL.sun);g.restore();g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,0,PI2);g.stroke()}else{dot(g,x,y,r,'#25282b');g.strokeStyle='#c9ccce';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,PI2);g.stroke()}}
let hrKey='',hrs=[];const HR=()=>{if(hrKey!==key){hrKey=key;hrs=[];for(let i=0;i<day.path.length-1;i++){const p=parts(day.path[i].ms,tz);if(!p.mi)hrs.push({...day.path[i],h:p.h})}}return hrs};

// 방향판
let geo={cx:0,cy:0,R:1,h:0};
function drawDial(c,now){const f=fit(c);if(!f)return;const[g,w,h]=f,head=heading(),H=head??0,R=Math.min(w/2-16,(h-26)/2-14),cx=w/2,cy=26+(h-26)/2;if(R<40)return;geo={cx,cy,R,h:H};
 const pt=(az,r)=>{const a=(az-H-90)*RAD;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]},pe=s=>pt(s.az,R*(1-Math.abs(s.el)/90));
 g.textAlign='center';g.textBaseline='middle';g.font=F(13,600);text(g,head==null?'North up':Math.round(H)%360+'° '+dir(H),cx,7,'#f4f5f5');
 g.fillStyle='#f4f5f5';g.beginPath();g.moveTo(cx-5,15);g.lineTo(cx+5,15);g.lineTo(cx,21);g.fill();
 dot(g,cx,cy,R,'rgba(8,9,10,.55)');
 if(day.path.some(s=>s.el>-.833)){g.fillStyle='rgba(255,255,255,.12)';let on=false;g.beginPath();for(const s of day.path){if(s.el>-.833){const p=pt(s.az,R);if(!on){g.moveTo(cx,cy);on=true}g.lineTo(...p)}else if(on){g.closePath();on=false}}g.fill()}
 for(let e=0;e<90;e+=10){g.strokeStyle=e%30?'rgba(255,255,255,.09)':'rgba(255,255,255,.26)';g.lineWidth=1;g.beginPath();g.arc(cx,cy,R*(1-e/90),0,PI2);g.stroke()}
 for(let a=0;a<360;a+=10){const L=a%90===0?8:a%30===0?6:3;line(g,a%30?'rgba(255,255,255,.35)':'#f4f5f5',a%30?1:1.4,[pt(a,R+1),pt(a,R+1+L)])}
 g.font=F(12,650);for(let i=0;i<4;i++){const p=pt(i*90,R-11);text(g,dirs[i*2],p[0],p[1],i?'rgba(255,255,255,.75)':'#fff','rgba(8,9,10,.9)')}
 const rim=(lo,hi,c)=>{let a=[];const f=()=>{if(a.length>1)line(g,c,3.5,a);a=[]};for(const s of day.path)s.el>=lo&&s.el<=hi?a.push(pt(s.az,R+1)):f();f()};rim(-6,-4,COL.blue);rim(-4,6,COL.gold);
 const curve=(d,c,lw,dash)=>{let a=[];for(const s of d.path){if(s.el>0)a.push(pe(s));else{if(a.length>1)line(g,c,lw,a,dash);a=[]}}if(a.length>1)line(g,c,lw,a,dash)};
 if(Z.o.hSol){curve(seas.d[1],COL.sum,1.2);curve(seas.d[3],COL.win,1.2)}if(Z.o.hEq)curve(seas.d[0],COL.eq,1.2);
 if(Z.o.hNight){let a=[];const f=()=>{if(a.length>1)line(g,'rgba(255,200,61,.34)',1.1,a,[2,4]);a=[]};for(const s of day.path)s.el<=0?a.push(pe(s)):f();f()}
 const C=[cx,cy];g.font=F(11,600);
 for(const s of HR()){const p=pe(s),on=s.el>-.833;if(!on&&!Z.o.hNight)continue;if(on)line(g,'rgba(255,200,61,.4)',1,[C,p]);dot(g,p[0],p[1],on?2.6:1.6,on?COL.sun:'rgba(255,200,61,.45)')}
 curve(day,COL.sun,2.2);
 let last=null;for(const s of HR()){const on=s.el>-.833;if(!on&&!Z.o.hNight)continue;if(!on&&s.h%3)continue;const r=R*(1-Math.abs(s.el)/90),p=pt(s.az,r>30?r-13:r+13);if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<15)continue;last=p;text(g,String(s.h),p[0],p[1],on?'#f4f5f5':'rgba(255,255,255,.5)','rgba(8,9,10,.75)')}
 if(now.el>0){const q=pt(now.az+180,R-2);line(g,'rgba(255,255,255,.6)',1.4,[C,q],[4,4]);line(g,COL.sun,1.8,[C,pe(now)])}
 const m=pt(now.az,R+3),a=(now.az-H-90)*RAD;g.save();g.translate(...m);g.rotate(a);g.fillStyle=COL.sun;g.beginPath();g.moveTo(0,0);g.lineTo(11,-6);g.lineTo(11,6);g.fill();g.restore();
 dot(g,cx,cy,2.5,'#fff');const p=pe(now);sunMark(g,p[0],p[1],7.5,now.el>-.833)}

// 시간 눈금
const PX=40,PD=2.15;
function drawRuler(c){const f=fit(c);if(!f)return;const[g,w,h]=f,m=w/2;g.textAlign='center';g.textBaseline='middle';g.font=F(12,600);g.lineCap='butt';
 if(Z.mode==='day'){const p=P(),T=x=>sel+(x-m)/PX*36e5;
  for(let x=0;x<w;x+=3){const e=sunAt(T(x+1.5),p.lat,p.lon).el;g.fillStyle=e>6?'rgba(246,226,180,.85)':e>-4?COL.gold:e>-6?COL.blue:'rgba(255,255,255,.1)';g.fillRect(x,h-5,3,5)}
  const a=parts(sel,tz),z=sel-(a.mi*6e4+a.s*1e3)-sel%1e3;
  for(let i=-6;i<=6;i++){const t=z+i*36e5,x=m+(t-sel)/36e5*PX;line(g,'rgba(255,255,255,.55)',1,[[x,0],[x,8]]);line(g,'rgba(255,255,255,.28)',1,[[x+PX/2,0],[x+PX/2,4]]);text(g,String(parts(t,tz).h),x,19,'#f4f5f5')}
  const n=m+(Date.now()-sel)/36e5*PX;if(n>0&&n<w&&!live)line(g,COL.win,2,[[n,0],[n,h]])}
 else{const a=parts(sel,tz),dn=(y,mo,d)=>Date.UTC(y,mo-1,d)/DAY,s0=dn(a.y,a.mo,a.d);
  for(let i=-5;i<=5;i++){const b=new Date(Date.UTC(a.y,a.mo-1+i,1)),e=Date.UTC(a.y,a.mo+i,1)/DAY,x=m+(b/DAY-s0)*PD,x2=m+(e-s0)*PD;line(g,'rgba(255,255,255,.45)',1,[[x,0],[x,h]]);text(g,MO[b.getUTCMonth()],(x+x2)/2,h/2,'#f4f5f5')}
  for(const y of[a.y-1,a.y,a.y+1])for(const[mo,d,k]of[[3,21,COL.eq],[6,21,COL.sum],[9,23,COL.eq],[12,22,COL.win]]){const x=m+(dn(y,mo,d)-s0)*PD;if(x>0&&x<w)dot(g,x,h-5,3,k)}
  const b=parts(Date.now(),tz),n=m+(dn(b.y,b.mo,b.d)-s0)*PD;if(n>0&&n<w&&Math.abs(n-m)>1)line(g,COL.win,2,[[n,0],[n,h]])}
 g.fillStyle='#fff';g.fillRect(m-1,0,2,10);g.fillRect(m-1,h-9,2,9);g.beginPath();g.moveTo(m-6,0);g.lineTo(m+6,0);g.lineTo(m,7);g.fill()}
const shift=(dx,t0)=>{if(Z.mode==='day')return t0-dx/PX*36e5;const a=parts(t0,tz);return zoned(a.y,a.mo,a.d-Math.round(dx/PD),a.h,a.mi,tz)};
function ruler(c){let d=null,v=0;const X=e=>c.closest('#sxm')?e.clientX:XY(e)[0];
 c.onpointerdown=e=>{fgen++;c.setPointerCapture(e.pointerId);d={x:X(e),t:sel,l:X(e),w:e.timeStamp};v=0;play=null};
 c.onpointermove=e=>{if(!d)return;const dt=e.timeStamp-d.w,x=X(e);if(dt>0)v=v*.6+(x-d.l)/dt*.4;d.l=x;d.w=e.timeStamp;setSel(shift(x-d.x,d.t))};
 c.onpointerup=c.onpointercancel=e=>{if(!d)return;const x0=X(e)-d.x,t0=d.t,idle=e.timeStamp-d.w>60;d=null;if(idle||Math.abs(v)<.25)return;let x=x0,p=performance.now();const my=++fgen;const go=n=>{if(my!==fgen)return;const k=Math.min(n-p,40);p=n;x+=v*k;v*=Math.pow(.994,k);setSel(shift(x,t0));if(Math.abs(v)>.02)fl=requestAnimationFrame(go)};fl=requestAnimationFrame(go)}}
function dialTouch(c){let on=false;const go=e=>{const b=box(c),[px,py]=XY(e),x=px-b.left-geo.cx,y=py-b.top-geo.cy;if(Math.hypot(x,y)<14)return;const az=wrap(Math.atan2(y,x)/RAD+90+geo.h);
  let m=null,q=1e9;for(const s of day.path){if(!Z.o.hNight&&s.el<-6)continue;const k=Math.abs(wrap180(s.az-az));if(k<q){q=k;m=s}}if(m&&q<8)setSel(m.ms)};
 c.onpointerdown=e=>{const b=box(c),[px,py]=XY(e);if(Math.hypot(px-b.left-geo.cx,py-b.top-geo.cy)>geo.R+14)return;on=true;c.setPointerCapture(e.pointerId);go(e)};c.onpointermove=e=>on&&go(e);c.onpointerup=c.onpointercancel=()=>on=false}

// 패널 글자
const put=(i,t)=>{const e=$(i);if(e&&e.textContent!==t)e.textContent=t};
const dateT=()=>{const a=parts(sel,tz);return`${MO[a.mo-1]} ${a.d} ${wd(a)}`};
function words(now){const p=P(),a=parts(sel,tz);put('xPl',p.name);put('xDt',dateT());put('xT',`${two(a.h)}:${two(a.mi)}`);put('xPh',PH(now.el));
 put('xRi',hm(day.rise));put('xSe',hm(day.set));put('xSh',now.el>.5?(x=>x>=10?Math.round(x):x.toFixed(1))(1/Math.tan(up(now)*RAD))+'×':'–');put('xEl',sgn(up(now)));put('xAz',now.az.toFixed(1)+'° '+dir(now.az));
 let n='Sunset in',t=day.set;if(day.rise&&sel<day.rise){n='Sunrise in';t=day.rise}else if(!t||sel>=t){n='Sunrise in';if(!next)next=sunDay(day.end+36e5*2,p.lat,p.lon,tz);t=next.rise}
 put('xNx',t?n+' '+dur(t-sel):'');const b=$('xNow');if(b)b.classList.toggle('on',!live)}

const ic={pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.300"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',now:'<path d="M4.500 8.500A8.500 8.500 0 1 1 3.500 12M4 4v4.700h4.700M12 8v4.300l3 1.700"/>',nav:'<path d="M20.500 3.500 3.500 10.800l7.300 2.400 2.400 7.300Z"/>',layer:'<path d="m12 4 9 5-9 5-9-5ZM3.500 14l8.500 4.700 8.500-4.700"/>',star:'<path d="M6.500 4h11v16.500L12 16l-5.500 4.500Z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>'};
const sv=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[n]}</svg>`;
const tg=(a,n,v)=>`<button class="tg ${v?'on':''}" data-a="${a}" role="switch" aria-checked="${!!v}">${n}</button>`;

// 해 모드 창
function sunPanel(){data();return['Sun',`<div class="sxr"><button class="sxc" data-a="spl">${sv('pin')}<span id="xPl"></span></button><button class="sxc" data-a="sdt">${sv('cal')}<span id="xDt"></span></button></div>
<div class="sxb"><b id="xT"></b><span><i id="xPh"></i><em id="xNx"></em></span></div>
<div class="sxu"><button data-a="smo" aria-label="${Z.mode==='day'?'Scroll by day':'Scroll by hour'}">${sv(Z.mode==='day'?'cal':'clock')}</button><canvas id="xRu" role="slider" aria-label="Time"></canvas><button id="xNow" data-a="snow" aria-label="Now">${sv('now')}</button></div>
<div class="sxf"><span>Sunrise<b id="xRi"></b></span><span>Sunset<b id="xSe"></b></span><span>Shadow<b id="xSh"></b></span></div>
<canvas id="xDi" aria-label="Sun compass"></canvas>
<div class="sxf two"><span>Elevation<b id="xEl"></b></span><span>Azimuth<b id="xAz"></b></span></div>
<div class="ch sxk"><button data-a="sinf">Details</button><button data-a="smap">Map</button>${still?'':'<button data-a="sfix">Align to sun</button>'}</div>
<h3>Show</h3>${tg('sfi','Sun path in Finder',S?.sunOn)}${tg('sso','Solstice paths',Z.o.hSol)}${tg('seq','Equinox path',Z.o.hEq)}${tg('snt','Night path',Z.o.hNight)}
<p>방향이 어긋나면 화면 가운데를 실제 해 쪽에 두고 Align to sun을 누르세요. 해를 눈으로 직접 보지는 마세요.</p>`,
 {smo(){Z.mode=Z.mode==='day'?'year':'day';zsave()},snow(){goNow();return false},spl(){naming=false;found=null;show('sunpl');return false},sdt(){show('sundt');return false},sinf(){openInfo('day');return false},smap(){openMap();return false},
  sfix(){alignSun();return false},sfi(){S.sunOn=!S.sunOn},sso(){Z.o.hSol=!Z.o.hSol;zsave()},seq(){Z.o.hEq=!Z.o.hEq;zsave()},snt(){Z.o.hNight=!Z.o.hNight;zsave()},
  after(){ruler($('xRu'));dialTouch($('xDi'));sensors(true);if(!asked){asked=true;locate(false)}mark();tick(true)}}]}
function alignSun(){const R=RR(),y=yaw;if(!R||y==null){toast('방향을 아직 못 잡았어요.');return}const p=Z.here||[P().lat,P().lon],s=sunAt(Date.now(),...p);if(s.el<0){toast('해가 떠 있을 때 맞출 수 있어요.');return}
 if(Math.abs(lensEl(R)-up(s))>15){toast('실제 해를 화면 가운데에 두고 눌러 주세요.');return}S.yawFix=wrap180(s.az-lensAz(R)-y);save();goNow();toast('Aligned')}

// 장소 창
const same=(a,b)=>a&&b&&Math.abs(a.lat-b.lat)<1e-5&&Math.abs(a.lon-b.lon)<1e-5;
const rowB=(a,v,t,sub,on,del)=>`<div class="sxl"><button class="mr" data-a="${a}" data-v="${v}"><span>${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</span>${on?'<em>✓</em>':''}</button>${del?`<button class="sxd" data-a="pdel" data-v="${v}" aria-label="Delete ${esc(t)}">${sv('x')}</button>`:''}</div>`;
function places(){const L=[];L.push(rowB('phere','','Current location',Z.here?'':'위치를 허용하면 지금 있는 곳',!Z.place));L.push(rowB('pmap','','Pick on map','',false));
 if(Z.place&&!Z.saved.some(x=>same(x,Z.place)))L.push(naming?`<form id="xNm" class="sxs"><input id="xNq" maxlength="30" placeholder="Place name" value="${esc(Z.place.name==='Picked on map'?'':Z.place.name)}" autocomplete="off"><button class="pill on">Save</button></form>`:rowB('pnm','','Save '+Z.place.name,'',false));
 const res=found==null?'':found==='…'?'<p>찾는 중이에요</p>':typeof found==='string'?`<p>${found}</p>`:found.map((x,i)=>rowB('pfo',i,x.name,x.sub,false)).join('');
 return['Place',`<form id="xF" class="sxs"><input id="xQ" type="search" placeholder="Address or place" autocomplete="off" enterkeyhint="search"><button class="pill">Find</button></form>${res}${L.join('')}`+(Z.saved.length?'<h3>Saved</h3>'+Z.saved.map((p,i)=>rowB('psv',i,p.name,'',same(p,Z.place),1)).join(''):'')+'<h3>Cities</h3>'+CITY.map(([n,a,b],i)=>rowB('pci',i,n,'',same({lat:a,lon:b},Z.place))).join(''),
 {phere(){Z.place=null;zsave();locate(true);key='';mark();show('sun');return false},pmap(){show('sun');openMap();return false},pnm(){naming=true},
  psv(v){setPlace(Z.saved[v]);show('sun');return false},pdel(v){Z.saved.splice(v,1);zsave()},pci(v){const[n,a,b]=CITY[v];setPlace({name:n,lat:a,lon:b});show('sun');return false},pfo(v){setPlace(found[v]);found=null;show('sun');return false},
  after(){const f=$('xF');if(f)f.onsubmit=find;const n=$('xNm');if(n){n.onsubmit=e=>{e.preventDefault();const p=P(),q={name:$('xNq').value.trim()||'Unnamed place',lat:p.lat,lon:p.lon};Z.saved=[q,...Z.saved.filter(x=>!same(x,q))];Z.place={...q};naming=false;zsave();toast('Saved');show('sun')};$('xNq').focus()}}}]}
async function find(e){e.preventDefault();const q=$('xQ').value.trim();if(!q)return;$('xQ').blur();found='…';show('sunpl');
 try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ko&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(9e3)});if(!r.ok)throw 0;const j=await r.json();
  found=j.length?j.map(x=>({name:x.name||x.display_name.split(',')[0],sub:x.display_name,lat:+x.lat,lon:+x.lon})):'못 찾았어요. 동네 이름으로 찾거나 지도에서 골라 주세요.'}catch{found='인터넷이 안 돼서 찾지 못했어요.'}
 if(panelNow()==='sunpl')show('sunpl')}
function setPlace(p){Z.place=p?{name:p.name,lat:p.lat,lon:p.lon,...(p.tz?{tz:p.tz}:{})}:null;zsave();key='';mark();if(map)map.setView([P().lat,P().lon],map.getZoom())}
function locate(say){if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(p=>{Z.here=[+p.coords.latitude.toFixed(6),+p.coords.longitude.toFixed(6)];zsave();S.place=Z.here;save();key='';mark();if(map&&!Z.place)map.panTo(Z.here);if(panelNow()?.startsWith('sun'))show(panelNow())},()=>{if(say||!Z.here)toast(Z.here?'위치를 못 받아서 마지막 위치를 써요.':'위치를 허용해 주세요. 지금은 서울 기준이에요.')},{maximumAge:say?0:3e5,timeout:12e3,enableHighAccuracy:true})}

// 날짜 창
function dates(){data();const a=parts(sel,tz),N=['Spring equinox','Summer solstice','Autumn equinox','Winter solstice'];
 return['Date',`<div class="sxr2"><label>Date<input type="date" data-c="sdd" value="${a.y}-${two(a.mo)}-${two(a.d)}"></label><label>Time<input type="time" data-c="sdm" value="${two(a.h)}:${two(a.mi)}"></label></div>`+rowB('dnow','','Now','',live)+rowB('dplay','','Play the day','해 뜨기 전부터 진 뒤까지 빠르게 돌려요',false)+'<h3>'+a.y+'</h3>'+N.map((n,i)=>{const p=parts(seas.t[i],tz);return rowB('dse',i,n,`${MO[p.mo-1]} ${p.d}`,false)}).join(''),
 {sdd(v){const d=v.split('-').map(Number),c=parts(sel,tz);if(d.length===3)setSel(zoned(d[0],d[1],d[2],c.h,c.mi,tz))},sdm(v){const t=v.split(':').map(Number),c=parts(sel,tz);if(t.length>1)setSel(zoned(c.y,c.mo,c.d,t[0],t[1],tz))},
  dnow(){goNow();show('sun');return false},dplay(){const b=(day.rise||day.start)-27e5,e=(day.set&&day.set>b?day.set:day.end-1)+27e5;play={b,e,s:performance.now()};live=false;show('sun');return false},
  dse(v){const p=parts(seas.t[v],tz),c=parts(sel,tz);setSel(zoned(p.y,p.mo,p.d,c.h,c.mi,tz));show('sun');return false}}]}

// 상세
let tab='day',mon=null;
const spans=d=>[['Astronomical twilight',d.as,d.na],['Nautical twilight',d.na,d.mb],['Morning blue hour',d.mb,d.mg,'blue'],['Morning golden hour',d.mg,d.mge,'gold'],['Evening golden hour',d.eg,d.eb,'gold'],['Evening blue hour',d.eb,d.ebe,'blue'],['Nautical twilight',d.ebe,d.ne],['Astronomical twilight',d.ne,d.ae]];
const facts=d=>[['Sunrise',d.rise?`${hm(d.rise)}  ${Math.round(at(d.rise).az)}° ${dir(at(d.rise).az)}`:'–'],['Solar noon',`${hm(d.noon.ms)}  ${sgn(up(d.noon))}`],['Sunset',d.set?`${hm(d.set)}  ${Math.round(at(d.set).az)}° ${dir(at(d.set).az)}`:'–'],['Daylight',dur(d.len)]];
const tb=(h,r)=>`<table>${h?`<tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>`:''}${r.map(x=>`<tr${x.c?` class="${x.c}"`:''}${x.t?` data-t="${x.t}"`:''}>${x.v.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</table>`;
function ov(id,inner){let e=$(id);if(!e){e=document.createElement('section');e.id=id;e.className='sxo';e.hidden=true;e.innerHTML=inner;document.body.append(e)}return e}
function openInfo(t){tab=t;mon=null;const e=ov('sxi',`<header><h2>Details</h2><div class="sxt" id="xTabs"><button data-i="day">Day</button><button data-i="path">Hourly</button><button data-i="month">Month</button><button data-i="year">Seasons</button></div><button class="sxa" id="xCopy">Copy</button><button class="x" aria-label="Close">${sv('x')}</button></header><div class="sxib" id="xIB"></div>`);
 e.querySelector('.x').onclick=()=>{e.hidden=true};$('xTabs').onclick=ev=>{const i=ev.target.closest('[data-i]')?.dataset.i;if(i){tab=i;mon=null;$('xIB').scrollTop=0;info()}};
 $('xIB').onclick=ev=>{const m=ev.target.closest('[data-m]'),r=ev.target.closest('[data-t]');if(m){const d=new Date(Date.UTC(mon[0],mon[1]-1+ +m.dataset.m,1));mon=[d.getUTCFullYear(),d.getUTCMonth()+1];info()}else if(r){setSel(+r.dataset.t);e.hidden=true}};
 $('xCopy').onclick=async()=>{const a=parts(sel,tz),t=[`${P().name} ${a.y}. ${a.mo}. ${a.d}. (${wd(a)})`,...facts(day).map(v=>v.join(' ')),...spans(day).filter(x=>x[3]&&x[1]&&x[2]).map(x=>`${x[0]} ${hm(x[1])} – ${hm(x[2])}`)].join('\n');try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('복사하지 못했어요.')}};
 e.hidden=false;info()}
function info(){data();const a=parts(sel,tz),B=$('xIB');for(const b of $('xTabs').children)b.setAttribute('aria-pressed',b.dataset.i===tab);$('xCopy').hidden=tab!=='day';
 const ttl=`<p class="sm">${esc(P().name)} · ${MO[a.mo-1]} ${a.d}, ${a.y} ${wd(a)}${tz!==Intl.DateTimeFormat().resolvedOptions().timeZone?' · local time':''}</p>`;
 if(tab==='day')B.innerHTML=ttl+tb(null,[...facts(day).map(v=>({v})),...spans(day).map(([n,x,y,c])=>({c,v:[n,x&&y?`${hm(x)} – ${hm(y)}`:'–']}))]);
 if(tab==='path'){const r=[];let hit=null;for(let i=0;i<day.path.length-1;i+=3){const s=day.path[i];if(s.ms<=sel)hit=r.length;r.push({t:s.ms,c:s.el<-.833?'low':'',v:[hmNow(s.ms),s.az.toFixed(1)+'° '+dir(s.az),sgn(up(s)),s.el>.5?(1/Math.tan(up(s)*RAD)).toFixed(1)+'×':'']})}if(hit!=null)r[hit].c='hit';B.innerHTML=ttl+tb(['Time','Azimuth','Elevation','Shadow'],r);B.querySelector('.hit')?.scrollIntoView({block:'center'})}
 if(tab==='month'){mon??=[a.y,a.mo];const n=new Date(Date.UTC(mon[0],mon[1],0)).getUTCDate(),r=[];for(let d=1;d<=n;d++){const t=zoned(mon[0],mon[1],d,a.h,a.mi,tz),q=sunDay(t,P().lat,P().lon,tz);r.push({t,c:mon[0]===a.y&&mon[1]===a.mo&&d===a.d?'hit':'',v:[`${d} ${wd({y:mon[0],mo:mon[1],d})}`,hm(q.rise),hm(q.set),sgn(up(q.noon))]})}
  B.innerHTML=`<div class="mon"><button data-m="-1" aria-label="Previous month">‹</button><b>${MO[mon[1]-1]} ${mon[0]}</b><button data-m="1" aria-label="Next month">›</button></div>`+tb(['Date','Sunrise','Sunset','Noon elev.'],r)}
 if(tab==='year')B.innerHTML=`<p class="sm">${esc(P().name)} · ${a.y}</p>`+tb(['','Sunrise','Sunset','Noon elev.','Daylight'],[0,1,2,3].map(i=>{const d=seas.d[i],p=parts(seas.t[i],tz);return{t:seas.t[i],v:[['Spring equinox','Summer solstice','Autumn equinox','Winter solstice'][i]+` ${p.mo}/${p.d}`,hm(d.rise),hm(d.set),sgn(up(d.noon)),dur(d.len)]}}))}

// 지도: 처음 열 때만 지도 파일을 받음
let map,layers,mapLoading;
const loadL=()=>mapLoading||=new Promise((ok,no)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='leaflet.css';document.head.append(l);const s=document.createElement('script');s.src='leaflet.js';s.onload=ok;s.onerror=no;document.head.append(s)});
async function openMap(){const e=ov('sxm',`<div id="xMap"></div><canvas id="xMo"></canvas><p id="xMt" class="sxn"></p><header class="sxmb"><button class="sxa" data-x>Done</button><span></span><button id="xMh" aria-label="My location">${sv('nav')}</button><button id="xMs" aria-label="Satellite or map">${sv('layer')}</button><button id="xMv" aria-label="Save this place">${sv('star')}</button></header><div class="sxmr"><button id="xMm" aria-label="Day or hour">${sv('cal')}</button><canvas id="xMr" aria-label="Time"></canvas><button id="xMn" aria-label="Now">${sv('now')}</button></div>`);
 e.hidden=false;e.querySelector('[data-x]').onclick=()=>{e.hidden=true;mark()};
 if(!map){try{await loadL()}catch{toast('지도를 못 불러왔어요. 인터넷을 확인해 주세요.');e.hidden=true;return}
  map=L.map('xMap',{zoomControl:false,maxZoom:20,tapHold:false});
  layers=[L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:20,maxNativeZoom:19,attribution:'© OpenStreetMap'}),L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:18,attribution:'Esri, Maxar, Earthstar Geographics'})];
  map.attributionControl.setPrefix('');map.on('move zoom resize',mark);let bad=0;for(const l of layers){l.on('tileerror',()=>{if(++bad===4)toast('지도를 못 불러왔어요. 인터넷을 확인해 주세요.')});l.on('tileload',()=>bad=0)}
  map.on('click',ev=>setPlace({name:'Picked on map',lat:+ev.latlng.lat.toFixed(6),lon:+wrap180(ev.latlng.lng).toFixed(6)}));
  $('xMh').onclick=()=>{Z.place=null;zsave();locate(true);key='';map.setView([P().lat,P().lon],map.getZoom());mark()};$('xMs').onclick=()=>{Z.sat=!Z.sat;zsave();layer();mark()};
  $('xMv').onclick=()=>{e.hidden=true;naming=true;found=null;show('sunpl')};$('xMm').onclick=()=>{Z.mode=Z.mode==='day'?'year':'day';zsave();mark()};$('xMn').onclick=goNow;ruler($('xMr'))}
 map.invalidateSize();layer();map.setView([P().lat,P().lon],map._loaded?map.getZoom():17,{animate:false});mark();tick(true)}
function layer(){layers.forEach((l,i)=>(i===+Z.sat)?l.addTo(map):l.remove())}
function drawMap(now){const f=fit($('xMo'));if(!f)return;const[g,w,h]=f,p=P(),c=map.latLngToContainerPoint([p.lat,p.lon]),r=Math.min(w,h)*.36,v=az=>[Math.sin(az*RAD),-Math.cos(az*RAD)];
 const edge='rgba(0,0,0,.7)',out=(a,lw)=>{line(g,edge,lw+2.5,a);line(g,COL.sun,lw,a)};
 if(Z.o.mRay&&now.el>0){const u=v(now.az),n=[-u[1],u[0]],L=Math.hypot(w,h);g.globalAlpha=Z.sat?.42:.75;for(let k=-L;k<L;k+=24){const x=w/2+n[0]*k,y=h/2+n[1]*k;line(g,Z.sat?COL.sun:'#c98500',1,[[x-u[0]*L,y-u[1]*L],[x+u[0]*L,y+u[1]*L]])}g.globalAlpha=1}
 g.textAlign='center';g.textBaseline='middle';g.font=F(13,650);const at2=(az,q)=>{const u=v(az);return[c.x+u[0]*q,c.y+u[1]*q]};let last=null;
 for(const s of HR()){if(s.el<-.833)continue;const a=at2(s.az,r+16),b=at2(s.az,r-18),u=v(s.az),n=[-u[1],u[0]];out([a,b],3);out([[b[0]+u[0]*9+n[0]*7,b[1]+u[1]*9+n[1]*7],b,[b[0]+u[0]*9-n[0]*7,b[1]+u[1]*9-n[1]*7]],3)}
 for(const s of HR()){if(s.el<-.833)continue;const q=at2(s.az,r+32);if(last&&Math.hypot(q[0]-last[0],q[1]-last[1])<19)continue;last=q;text(g,String(s.h),q[0],q[1],'#fff','rgba(0,0,0,.85)')}
 for(const t of[day.rise,day.set])if(t){const s=sunAt(t,p.lat,p.lon);line(g,edge,4,[at2(s.az,10),at2(s.az,r-24)]);line(g,COL.gold,2,[at2(s.az,10),at2(s.az,r-24)],[6,5])}
 const a=parts(sel,tz);let note=`${MO[a.mo-1]} ${a.d} ${hmNow(sel)}`;
 if(now.el>0){line(g,edge,4.5,[[c.x,c.y],at2(now.az,r-10)]);line(g,COL.sun,2.5,[[c.x,c.y],at2(now.az,r-10)]);
  const len=Z.tall/Math.tan(Math.max(up(now),.6)*RAD),mpp=40075016.7*Math.cos(p.lat*RAD)/256/Math.pow(2,map.getZoom()),e=at2(now.az+180,Math.min(len/mpp,4000));line(g,'rgba(255,255,255,.8)',8,[[c.x,c.y],e]);line(g,'#111',5,[[c.x,c.y],e]);note+=` · ${Z.tall}m shadow ${len>=100?Math.round(len):len.toFixed(1)}m`}
 const q=at2(now.az,r);sunMark(g,q[0],q[1],11,now.el>-.833);dot(g,c.x,c.y,7,'#fff');dot(g,c.x,c.y,4,'#111');put('xMt',note);
 $('xMs').classList.toggle('on',Z.sat);$('xMm').innerHTML=sv(Z.mode==='day'?'cal':'clock');$('xMn').classList.toggle('on',!live)}

// 그리기
function tick(force){const pn=panelNow(),inP=pn==='sun',mv=$('sxm')&&!$('sxm').hidden;if(!force&&!sd)return;sd=false;data();const now=at(sel);
 if(inP){words(now);const d=$('xDi'),r=$('xRu');if(d)drawDial(d,now);if(r)drawRuler(r)}if(mv){drawMap(now);drawRuler($('xMr'))}}
function loop(n){requestAnimationFrame(loop);if(play){const k=(n-play.s)/14e3;if(k>=1)play=null;sel=play?play.b+(play.e-play.b)*k:sel;mark()}if(document.hidden)return;const act=active();if(!act)return;if(sd)tick()}
const active=()=>panelNow()?.startsWith('sun')||($('sxm')&&!$('sxm').hidden);
setInterval(()=>{if(live){sel=Date.now();if(active())mark()}},1000);
// 나침반이 돌면 방향판도 다시
addEventListener('deviceorientation',()=>{if(panelNow()==='sun')sd=true});
requestAnimationFrame(loop);

// 파인더가 쓰는 것 (컷에 남기는 위치는 실제로 있는 곳)
if(Z.here&&!S.place)S.place=Z.here;
window.SX={_map:()=>map,panel:sunPanel,places,dates,locate,
 ll:()=>{const p=P();return[p.lat,p.lon]},ms:()=>live?Date.now():sel,tz:()=>{TZ();return tz=TZ()},opt:Z.o,hour:t=>parts(t,TZ()).h,
 dayFor(ms){const p=P(),z=TZ();return sunDay(ms,p.lat,p.lon,z)},seasons(){data();return seas},
here:()=>Z.here,dirty:()=>{sd=true},goNow};
})();
