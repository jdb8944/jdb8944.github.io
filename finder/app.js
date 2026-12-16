const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const vid=$('vid'),KEY='icf-finder-1';
let S={cam:'fx5',mode:{},set:0,f:31,ratio:7,sq:1,ext:1,vert:false,sur:false,mask:.75,grid:false,cross:true,bw:false,lvl:false,lens:'auto',cal:{},dev:{},note:'',sets:SETS};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let devs=[],cur=null,stream=null,busy=false,on=false,tilt=null,roll=null;
const cam=()=>CAMS.find(c=>c.id===S.cam)||CAMS[0];
const mode=()=>{const c=cam();return c.m[S.mode[c.id]??c.d]||c.m[0]};
const set=()=>S.sets[S.set]||S.sets[0];
const G=()=>{const m=mode();return gate(m[1],m[2],S.sq,RATIOS[S.ratio][1],S.vert)};
const F=()=>S.f*S.ext;
const K=r=>PHONE[r].k*(S.cal[r]||1);
const num=x=>String(Math.round(x*10)/10);
const portrait=()=>innerHeight>innerWidth;
let tt;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,2600)};

/* 카메라 */
const VC={width:{ideal:3840},height:{ideal:2160},frameRate:{ideal:30}};
function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null}
async function open(c){stop();
 stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{...VC,...c}});
 vid.srcObject=stream;await vid.play().catch(()=>{});
 stream.getVideoTracks()[0].onended=()=>{if(on&&!busy){cur=null;sync()}}}
function roles(){const r={};
 for(const d of devs){const q=roleOf(d.label);if(q&&!r[q])r[q]=d.deviceId}
 for(const q in S.dev){const d=devs.find(d=>d.label===S.dev[q]);if(d)r[q]=d.deviceId}
 return r}
async function start(){
 if(!navigator.mediaDevices?.getUserMedia){fail('이 주소에서는 카메라를 쓸 수 없어요. https 주소로 열어야 해요.');return}
 busy=true;
 try{await open({facingMode:{ideal:'environment'}});
  devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');
  on=true;$('start').hidden=true;cur='?';navigator.wakeLock?.request('screen').catch(()=>{});
 }catch(e){busy=false;fail(e.name==='NotAllowedError'?'카메라가 막혀 있어요. 아이폰 설정에서 이 앱이나 사파리의 카메라를 허용해 주세요.':'카메라를 열지 못했어요. 다른 앱이 쓰고 있지 않은지 보고 다시 눌러주세요. ('+e.name+')');return}
 busy=false;sync();setTimeout(()=>{if(on&&!document.hidden&&!vid.videoWidth)fail('카메라는 켜졌는데 화면이 안 들어와요. 다시 켜보고, 그래도 검으면 사파리에서 주소로 열어보세요.')},6000)}
function fail(t){stop();on=false;cur=null;$('start').hidden=false;$('why').textContent=t}
const avail=()=>{const a=Object.keys(roles());return a.length?a:['wide']};
function want(){const a=avail();if(calRole)return calRole;
 if(S.lens!=='auto'&&a.includes(S.lens))return S.lens;
 return pickLens(G(),F(),S.cal,portrait(),a,S.sur?1.15:1)}
async function sync(){draw();if(!on||busy)return;const w=want();if(w===cur)return;
 busy=true;const id=roles()[w];
 try{if(id)await open({deviceId:{exact:id}});else if(!stream)await open({facingMode:{ideal:'environment'}});cur=w}
 catch(e){busy=false;fail('카메라를 바꾸다가 멈췄어요. 다시 켜주세요. ('+e.name+')');return}
 busy=false;draw();if(want()!==cur)sync()}
document.addEventListener('visibilitychange',()=>{if(!on)return;if(document.hidden){stop();cur=null}else{sync();navigator.wakeLock?.request('screen').catch(()=>{})}});

/* 그리기 */
const px=(e,x,y,w,h)=>{e.style.left=x+'px';e.style.top=y+'px';if(w!=null){e.style.width=w+'px';e.style.height=h+'px'}};
function draw(){
 const c=cam(),m=mode(),g=G(),f=F(),v=$('view'),r=cur&&cur!=='?'?cur:'wide';
 $('bCam').textContent=c.n;$('bLens').textContent=set().n;$('bRat').textContent=RATIOS[S.ratio][1]?RATIOS[S.ratio][0]:'센서 비율';
 $('mmv').textContent=num(S.f)+'mm'+(S.ext>1?' ×'+S.ext:'');
 $('sub').innerHTML=esc(m[0])+'<br>가로 '+num(deg(g.fw,f))+'° · 풀프레임 환산 '+Math.round(ffEq(f,S.vert?g.H:g.W))+'mm';
 $('bSur').classList.toggle('on',S.sur);$('bLvl').classList.toggle('on',S.lvl);
 const vw=vid.videoWidth||(portrait()?1080:1920),vh=vid.videoHeight||(portrait()?1920:1080);
 const L=layout(g,f,K(r),vw,vh,v.clientWidth,v.clientHeight,S.sur?.7:.985);
 vid.style.width=vw+'px';vid.style.height=vh+'px';
 if(calRole)drawCal();else vid.style.transform=`translate(${L.vx}px,${L.vy}px) scale(${L.scale})`;
 vid.classList.toggle('bw',S.bw);
 const fr=$('frame');px(fr,L.x,L.y,L.w,L.h);fr.className=S.grid?'grid':'';fr.style.boxShadow=`0 0 0 3000px rgba(0,0,0,${S.mask})`;
 const se=$('sensor');se.hidden=!(S.sur&&(L.sw>L.w+2||L.sh>L.h+2));px(se,v.clientWidth/2-L.sw/2,v.clientHeight/2-L.sh/2,L.sw,L.sh);
 for(const e of['cross','lvl'])px($(e),v.clientWidth/2,v.clientHeight/2);$('cross').hidden=!S.cross;
 let t='';if(on&&!busy&&vid.videoWidth){
  const z=need(g,f,K(r)),dz=portrait()?Math.max(z.w,z.h*9/16)/(9/16):Math.max(z.w,z.h*16/9);
  if(!L.cover)t=portrait()?'세로로 들어서 화각이 모자라요. 폰을 눕혀 보세요.':'아이폰보다 넓은 화각이에요. 검은 곳까지 실제로 찍혀요.';
  else if(1/dz>=2.5)t='아이폰 '+PHONE[r].n+'을 '+num(1/dz)+'배 확대한 화면이라 거칠어요. 화각은 맞아요.'}
 $('msg').innerHTML=t?'<span>'+esc(t)+'</span>':'';
 return L}
vid.addEventListener('resize',draw);vid.addEventListener('loadedmetadata',draw);
new ResizeObserver(()=>sync()).observe($('view'));addEventListener('orientationchange',()=>setTimeout(sync,300));

/* 초점거리 */
function strip(){const p=parseLens(set().f)||{fs:[50]},e=$('mm');
 if(p.zoom){const[a,b]=p.zoom;S.f=Math.min(b,Math.max(a,S.f));
  e.innerHTML=`<button id="zd" aria-label="1mm 줄이기" style="flex:0 0 44px">−</button><input id="zr" type="range" min="0" max="1000" aria-label="초점거리"><button id="zu" aria-label="1mm 늘리기" style="flex:0 0 44px">+</button>`;
  const z=$('zr'),put=()=>z.value=1000*Math.log(S.f/a)/Math.log(b/a);put();
  z.oninput=()=>{S.f=Math.round(a*Math.pow(b/a,z.value/1000));draw()};z.onchange=()=>{save();sync()};
  const st=d=>()=>{S.f=Math.min(b,Math.max(a,Math.round(S.f)+d));put();save();sync()};$('zd').onclick=st(-1);$('zu').onclick=st(1)}
 else{if(!p.fs.includes(S.f))S.f=p.fs.reduce((x,y)=>Math.abs(y-S.f)<Math.abs(x-S.f)?y:x);
  e.innerHTML=p.fs.map(f=>`<button data-f="${f}" class="${f===S.f?'on':''}">${num(f)}</button>`).join('');
  e.querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'})}}
$('mm').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;S.f=+b.dataset.f;strip();save();sync()});
let sx=null;$('view').addEventListener('pointerdown',e=>sx=e.clientX);
$('view').addEventListener('pointerup',e=>{if(sx==null||!on)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)<50)return;
 const p=parseLens(set().f);if(!p?.fs)return;const i=p.fs.indexOf(S.f)+(d<0?1:-1);if(p.fs[i]){S.f=p.fs[i];strip();save();sync()}});

/* 창 */
let redo=null;
function sheet(t,html,wire,full){$('sT').textContent=t;$('sB').innerHTML=html;$('sheet').classList.toggle('full',!!full);$('sheet').hidden=false;
 const b=$('sB');b.onclick=e=>{const q=e.target.closest('[data-a]');if(q)wire(q.dataset.a,q.dataset.v,q)};b.onchange=e=>{if(e.target.dataset.c)wire(e.target.dataset.c,e.target.value,e.target)}}
const close=()=>{$('sheet').hidden=true;redo=null;$('sB').innerHTML=''};$('sX').onclick=close;
const done=f=>{save();strip();sync();const y=$('sB').scrollTop;f&&f();$('sB').scrollTop=y};
const R=(a,v,on,l,r='')=>`<button class="row ${on?'on':''}" data-a="${a}" data-v="${v}"><span>${esc(l)}</span><small>${esc(r)}</small></button>`;
const W=(a,list,c)=>`<div class="wrap">${list.map(([l,v])=>`<button data-a="${a}" data-v="${v}" class="${String(v)===String(c)?'on':''}">${esc(l)}</button>`).join('')}</div>`;
function camSheet(){const hf=G().W/F();
 sheet('카메라',CAMS.map(c=>`<h3>${c.n}</h3>`+c.m.map((m,i)=>R('m',c.id+':'+i,c.id===S.cam&&m===mode(),m[0],'지금 화각이면 '+num((S.vert?m[2]:m[1]*S.sq)/hf/S.ext)+'mm')).join('')).join('')+'<p>오른쪽 숫자는 지금 센서 가로 화각을 그 카메라에서 똑같이 잡을 때 필요한 렌즈예요.</p>',(a,v)=>{const[c,i]=v.split(':');S.cam=c;S.mode[c]=+i;done(camSheet)})}
function lensSheet(){sheet('렌즈',S.sets.map((s,i)=>R('s',i,i===S.set,s.n,s.f+'mm')).join('')+
 `<h3>익스텐더</h3>${W('x',[['없음',1],['1.4배',1.4],['1.6배',1.6],['2배',2]],S.ext)}<h3>아나모픽</h3>${W('q',[['일반',1],['1.33배',1.33],['1.5배',1.5],['1.6배',1.6],['1.8배',1.8],['2배',2]],S.sq)}
 <h3>렌즈 추가</h3><label>이름<input id="ln" placeholder="라이카 R"></label><label>초점거리<input id="lf" placeholder="28, 50, 90 또는 25-75"></label><div class="line"><button data-a="add" class="on">추가</button><button data-a="del">지금 고른 렌즈 지우기</button></div>`,(a,v)=>{
 if(a==='s')S.set=+v;if(a==='x')S.ext=+v;if(a==='q')S.sq=+v;
 if(a==='add'){const n=$('ln').value.trim(),f=$('lf').value.trim();if(!n||!parseLens(f)){toast('이름과 초점거리를 넣어주세요.');return}S.sets=[...S.sets,{n,f}];S.set=S.sets.length-1;toast('추가했어요.')}
 if(a==='del'){if(S.sets.length<2)return;const n=set().n;S.sets=S.sets.filter((_,i)=>i!==S.set);S.set=0;toast(n+' 지웠어요.')}
 done(lensSheet)})}
function ratSheet(){sheet('화면 비율',W('r',RATIOS.map((r,i)=>[r[0],i]),S.ratio)+`<h3>카메라 방향</h3>${W('v',[['가로',false],['세로',true]],S.vert)}<h3>프레임 바깥 어둡기</h3>${W('k',[['약하게',.4],['보통',.75],['안 보이게',1]],S.mask)}`,(a,v)=>{
 if(a==='r')S.ratio=+v;if(a==='v')S.vert=v==='true';if(a==='k')S.mask=+v;done(ratSheet)})}
const TG=[['grid','삼등분선'],['cross','중앙 표시'],['bw','흑백으로 보기']];
function setSheet(){const a=avail(),ro=roles();
 sheet('설정',`<label>장면 메모 (저장하는 컷 아래에 들어가요)<input id="nt" data-c="note" value="${esc(S.note)}" placeholder="예: 씬 12 골목"></label>
 <h3>화면</h3><div class="wrap">${TG.map(([k,l])=>`<button data-a="tg" data-v="${k}" class="${S[k]?'on':''}">${l}</button>`).join('')}</div>
 <h3>아이폰 렌즈</h3>${W('l',[['자동','auto'],...Object.keys(PHONE).filter(r=>a.includes(r)).map(r=>[PHONE[r].n,r])],S.lens)}
 <h3>화각 보정</h3><p>A4 종이를 벽에 붙이고 한 번 맞추면 정확해져요. 실제 카메라 화면과 비교하면서 0.5%씩 고쳐도 돼요.</p>
 ${Object.keys(PHONE).map(r=>`<div class="line"><span>${PHONE[r].n}</span><button data-a="n" data-v="${r}:-" aria-label="${PHONE[r].n} 줄이기">−</button><b>${((S.cal[r]||1)*100).toFixed(1)}%</b><button data-a="n" data-v="${r}:+" aria-label="${PHONE[r].n} 늘리기">+</button><button data-a="cal" data-v="${r}" ${on&&a.includes(r)?'':'disabled style="opacity:.4"'}>재기</button></div>`).join('')}
 <button data-a="rs">보정 처음으로</button>
 <h3>렌즈 연결</h3><p>자동으로 잘못 잡혔을 때만 바꾸세요.</p>${devs.length?Object.keys(PHONE).map(r=>`<label>${PHONE[r].n}<select data-c="dev:${r}"><option value="">자동</option>${devs.map(d=>`<option ${S.dev[r]===d.label?'selected':''} value="${esc(d.label)}">${esc(d.label||'이름 없음')}${d.deviceId===ro[r]?' (지금)':''}</option>`).join('')}</select></label>`).join(''):'<p>카메라를 켜면 목록이 나와요.</p>'}`,(k,v)=>{
 if(k==='note'){S.note=v.trim();save();return}
 if(k.startsWith('dev:')){const r=k.slice(4);if(v)S.dev[r]=v;else delete S.dev[r];cur=on?'?':null}
 if(k==='tg')S[v]=!S[v];if(k==='l')S.lens=v;if(k==='rs')S.cal={};
 if(k==='n'){const[r,d]=v.split(':');S.cal[r]=Math.min(1.5,Math.max(.6,(S.cal[r]||1)+(d==='+'?.005:-.005)))}
 if(k==='cal'){close();calStart(v);return}
 done(setSheet)})}
$('bCam').onclick=camSheet;$('bLens').onclick=lensSheet;$('bRat').onclick=ratSheet;$('bSet').onclick=setSheet;
$('bSur').onclick=()=>{S.sur=!S.sur;save();sync()};$('go').onclick=start;

/* 보정 */
let calRole=null,gx=[.3,.7],cs=1,cv=null;
async function calStart(r){calRole=r;gx=[.3,.7];$('cal').hidden=false;$('cd').value=r==='tele'?200:100;
 $('calt').textContent=`${PHONE[r].n}: A4 종이를 가로로 붙이고 정면에서 보세요. 흰 선 두 개를 종이 왼쪽과 오른쪽 끝에 맞추고, 종이에서 폰 렌즈까지 거리를 줄자로 재서 넣으세요.`;
 $('cal').prepend(vid);await sync();drawCal()}
function drawCal(){const w=innerWidth,h=innerHeight,vw=vid.videoWidth||1920,vh=vid.videoHeight||1080;cs=Math.min(w/vw,h/vh);
 vid.style.width=vw+'px';vid.style.height=vh+'px';vid.style.transform=`translate(${(w-vw*cs)/2}px,${(h-vh*cs)/2}px) scale(${cs})`;
 $('g0').style.left=gx[0]*w+'px';$('g1').style.left=gx[1]*w+'px'}
for(const i of[0,1]){const g=$('g'+i);g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);g.d=gx[i]*innerWidth-e.clientX};g.onpointermove=e=>{if(g.hasPointerCapture(e.pointerId)){gx[i]=Math.min(1,Math.max(0,(e.clientX+g.d)/innerWidth));drawCal()}}}
function calEnd(){$('cal').hidden=true;$('view').prepend(vid);calRole=null;vid.play().catch(()=>{});sync()}
$('cX').onclick=calEnd;
$('cOk').onclick=()=>{const p=Math.abs(gx[1]-gx[0])*innerWidth/cs,k=calK(p,+$('cw').value,+$('cd').value*10,Math.max(vid.videoWidth,vid.videoHeight)),q=k/PHONE[calRole].k;
 if(!(q>.6&&q<1.5)){toast('값이 너무 달라요. 선 위치와 거리를 다시 확인해 주세요.');return}
 S.cal[calRole]=q;save();toast(PHONE[calRole].n+' '+(q*100).toFixed(1)+'%로 맞췄어요.');calEnd()};

/* 수평계 */
const IOS=/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent);
function motion(e){const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const s=IOS?1:-1,x=a.x*s,y=a.y*s,z=a.z*s,n=Math.hypot(x,y,z)||1;
 tilt=Math.asin(Math.max(-1,Math.min(1,-z/n)))*180/Math.PI;
 if(Math.hypot(x,y)/n<.25){roll=null;$('lvl').hidden=true;return}
 const t=Math.atan2(x,-y)*180/Math.PI,q=((t+45)%90+90)%90-45;roll=roll==null||Math.abs(q-roll)>20?q:roll*.8+q*.2;
 $('lvl').hidden=!S.lvl;$('lvl').style.transform=`rotate(${-roll}deg)`;$('lvl').className=Math.abs(roll)<.7?'ok':''}
async function lvl(want,quiet){if(want){try{if(window.DeviceMotionEvent?.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted'){toast('동작 센서를 허용해야 수평계가 나와요.');want=false}}catch{want=false}}
 S.lvl=want;removeEventListener('devicemotion',motion);if(want)addEventListener('devicemotion',motion);else{tilt=roll=null;$('lvl').hidden=true}save();draw()}
$('bLvl').onclick=()=>lvl(!S.lvl);$('go').addEventListener('click',()=>{if(S.lvl)lvl(true)});

/* 저장 */
const DB=new Promise((ok,no)=>{try{const q=indexedDB.open('icf-finder',1);q.onupgradeneeded=()=>q.result.createObjectStore('s',{keyPath:'t'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});DB.catch(()=>{});
const tx=async(m,f)=>{const d=await DB;return new Promise((ok,no)=>{const t=d.transaction('s',m),q=f(t.objectStore('s'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
function render(){const g=G(),f=F(),vw=vid.videoWidth,vh=vid.videoHeight,q=f/(K(cur)*Math.max(vw,vh)); // mm / 영상px
 const long=2048,s=long/Math.max(g.fw,g.fh),w=Math.round(g.fw*s),h=Math.round(g.fh*s),u=Math.max(w,1100)/2048,foot=Math.round(124*u);
 const c=document.createElement('canvas');c.width=w;c.height=h+foot;const x=c.getContext('2d');x.fillStyle='#0e0f10';x.fillRect(0,0,w,h+foot);
 x.save();x.beginPath();x.rect(0,0,w,h);x.clip();x.drawImage(vid,w/2-vw*q*s/2,h/2-vh*q*s/2,vw*q*s,vh*q*s);
 if(S.bw){x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(0,0,w,h)}x.restore();
 const d=new Date(),p=n=>String(n).padStart(2,'0'),when=`${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
 const l1=[num(S.f)+'mm'+(S.ext>1?' ×'+S.ext:''),set().n,cam().n].join('  ·  ');
 const l2=[S.note,mode()[0],S.ratio?RATIOS[S.ratio][0]:'',S.sq>1?'아나모픽 '+S.sq+'배':'',tilt!=null?(Math.abs(tilt)<1?'틸트 0°':(tilt>0?'아래로 ':'위로 ')+Math.round(Math.abs(tilt))+'°'):'',when].filter(Boolean).join('  ·  ');
 const fnt='-apple-system,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif',tx=(t,z,y,col,b)=>{x.font=`${b} ${z}px ${fnt}`;x.fillStyle=col;x.fillText(t,28*u,y,w-56*u)};
 tx(l1,40*u,h+52*u,'#fff','600');tx(l2,28*u,h+98*u,'#a3a8ac','400');
 return{c,l1,l2,t:+d}}
$('shot').onclick=()=>{if(!on||busy||!vid.videoWidth||cur==='?'){toast('카메라를 먼저 켜주세요.');return}
 const r=render();$('flash').animate([{opacity:.7},{opacity:0}],220);
 r.c.toBlob(async b=>{try{const buf=await b.arrayBuffer();await tx('readwrite',s=>s.put({t:r.t,l1:r.l1,l2:r.l2,buf}));toast('저장했어요.')}catch{toast('저장하지 못했어요. 저장 공간을 확인해 주세요.')}},'image/jpeg',.92)};
let urls=[];const fileOf=s=>{const d=new Date(s.t-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,19).replace(/[-:]/g,'').replace('T','_');return new File([s.buf],`ICF_${d}.jpg`,{type:'image/jpeg'})};
async function share(files){if(navigator.canShare?.({files})){try{await navigator.share({files})}catch(e){if(e.name!=='AbortError')toast('공유하지 못했어요.')}}
 else for(const f of files){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}
async function gallery(){let L=[];try{L=(await tx('readonly',s=>s.getAll())).reverse()}catch{}
 urls.forEach(URL.revokeObjectURL);urls=L.map(s=>URL.createObjectURL(new Blob([s.buf],{type:'image/jpeg'})));
 sheet('저장한 컷',L.length?`<div class="line"><span>${L.length}장</span><button data-a="all" class="on">모두 내보내기</button></div><div id="shots">${L.map((s,i)=>`<div><img src="${urls[i]}" alt="${esc(s.l1)}"><div class="line"><span></span><button data-a="sh" data-v="${i}">내보내기</button><button data-a="rm" data-v="${i}">지우기</button></div></div>`).join('')}</div>`:'<p>아직 저장한 컷이 없어요. 흰 버튼을 누르면 여기에 쌓여요.</p>',async(a,v,q)=>{
 if(a==='all')share(L.map(fileOf));if(a==='sh')share([fileOf(L[v])]);
 if(a==='rm'){if(!q.dataset.sure){q.dataset.sure=1;q.textContent='정말 지우기';setTimeout(()=>{delete q.dataset.sure;q.textContent='지우기'},3000);return}await tx('readwrite',s=>s.delete(L[v].t));gallery()}},true)}
$('bGal').onclick=gallery;

strip();draw();
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
