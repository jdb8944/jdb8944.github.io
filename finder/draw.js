// 영상 위에 얹는 것: 프레임라인, 가이드, 대역, 해 길, 그림. 좌표는 탄젠트 → px 로 바꿔 그림.
const FIGS={man:['남자',1.76],woman:['여자',1.64],walk:['걷는 사람',1.74],sit:['앉은 사람',1.3],child:['아이',1.15],car:['자동차',1.45]};
const CLOTH=['#3f5d7d','#8c3f3a','#4e6b52','#b9b2a3','#2c2e33'];
function figure(x,t,color){ // 단위 m, 발밑이 원점, 위가 +
 const skin='#c9a084',hair='#2a211d',pant='#2b2f38',shoe='#17181b';x.lineCap='round';x.lineJoin='round';
 const cap=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
 const poly=(c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill();x.strokeStyle=c;x.lineWidth=.05;x.stroke()};
 const el=(c,a,b,r,s)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill()};
 const head=(a,b,long)=>{if(long){x.fillStyle=hair;x.beginPath();x.ellipse(a,b-.05,.115,.17,0,0,7);x.fill()}cap(skin,.085,a,b-.09,a,b-.17);el(skin,a,b,.078,.108);x.fillStyle=hair;x.beginPath();x.ellipse(a,b+.03,.088,.092,0,0,Math.PI);x.fill()};
 const shade=(...p)=>{x.save();x.globalAlpha=.13;x.fillStyle='#000';x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill();x.restore()};
 if(t==='car'){x.fillStyle=color;x.beginPath();x.moveTo(-2.25,.35);x.lineTo(-2.28,.75);x.quadraticCurveTo(-2.2,.92,-1.9,.95);x.lineTo(-1.35,1);x.quadraticCurveTo(-.9,1.42,-.45,1.45);x.lineTo(.35,1.45);x.quadraticCurveTo(.85,1.42,1.2,1.02);x.quadraticCurveTo(2.1,.95,2.25,.78);x.lineTo(2.28,.38);x.quadraticCurveTo(2.2,.28,2,.28);x.lineTo(-2.1,.28);x.closePath();x.fill();
  x.fillStyle='#14181d';x.beginPath();x.moveTo(-1.15,1.02);x.quadraticCurveTo(-.82,1.34,-.45,1.36);x.lineTo(-.1,1.36);x.lineTo(-.1,1.02);x.closePath();x.fill();x.beginPath();x.moveTo(0,1.02);x.lineTo(0,1.36);x.lineTo(.33,1.36);x.quadraticCurveTo(.72,1.33,.98,1.02);x.closePath();x.fill();
  for(const a of[-1.4,1.38]){el('#101114',a,.32,.33,.33);el('#767b82',a,.32,.19,.19)}el('#f3e7c4',2.16,.72,.07,.06);el('#a33',-2.2,.78,.05,.07);return}
 if(t==='child'){x.save();x.scale(.7,.7);figure(x,'man',color);x.restore();return}
 if(t==='walk'){cap(pant,.15,-.02,.9,-.17,.5,-.33,.12);cap(shoe,.09,-.36,.06,-.27,.05);cap(color,.1,.02,1.36,.13,1.12,.24,.95);cap(pant,.16,.02,.9,.2,.52,.22,.1);cap(shoe,.09,.22,.05,.33,.05);
  poly(color,-.12,1.42,.11,1.42,.12,.95,-.11,.95);shade(-.12,1.42,-.06,1.42,-.06,.95,-.11,.95);cap(color,.1,-.02,1.37,-.13,1.12,-.1,.9);el(skin,-.1,.84,.045,.055);head(.02,1.61);return}
 if(t==='sit'){poly('#3a3d42',-.24,.42,.2,.42,.2,.02,-.24,.02);cap(pant,.17,-.05,.55,.36,.53,.4,.12);cap(shoe,.09,.4,.05,.52,.05);poly(color,-.17,1.02,.06,1.02,.08,.55,-.15,.55);shade(-.17,1.02,-.1,1.02,-.09,.55,-.15,.55);cap(color,.1,-.05,.98,.04,.74,.24,.64);el(skin,.3,.63,.05,.045);head(-.02,1.2);return}
 const w=t==='woman',s=w?.9:1,h=w?1.5:1.62;
 cap(pant,.16*s,-.09*s,.88,-.1*s,.48,-.1*s,.1);cap(pant,.16*s,.09*s,.88,.1*s,.48,.1*s,.1);cap(shoe,.1,-.11*s,.05,-.13*s,.05);cap(shoe,.1,.11*s,.05,.13*s,.05);
 const a=h-.2;cap(color,.1*s,-.21*s,a-.03,-.27*s,a-.3,-.25*s,a-.5);cap(color,.1*s,.21*s,a-.03,.27*s,a-.3,.25*s,a-.5);el(skin,-.25*s,a-.58,.045,.06);el(skin,.25*s,a-.58,.045,.06);
 poly(color,-.19*s,a,.19*s,a,(w?.12:.15),a-.32,.16*s,.86,-.16*s,.86,(w?-.12:-.15),a-.32);shade(.05*s,a+.02,.215*s,a,(w?.145:.175),a-.32,.185*s,.84,.06*s,.84);if(w){x.fillStyle=skin;x.beginPath();x.moveTo(-.05,a+.026);x.lineTo(.05,a+.026);x.lineTo(0,a-.07);x.fill()}else cap('rgba(0,0,0,.25)',.012,0,a-.02,0,.88);head(0,h,w)}
const figBox=(f,V)=>{const h=FIGS[f.t][1]/f.d*V.s,w=(f.t==='car'?4.6:.75)/f.d*V.s;return{x:V.c[0]+f.x*V.s-w/2,y:V.c[1]+f.y*V.s-h,w,h}};
function guideLines(x,g,r){const{x:a,y:b,w,h}=r,L=(...p)=>{x.moveTo(a+p[0]*w,b+p[1]*h);x.lineTo(a+p[2]*w,b+p[3]*h)},F=1/1.6180339887;x.beginPath();
 if(g==='third')for(const q of[1/3,2/3]){L(q,0,q,1);L(0,q,1,q)}
 if(g==='gold')for(const q of[F,1-F]){L(q,0,q,1);L(0,q,1,q)}
 if(g==='cross'){L(.5,0,.5,1);L(0,.5,1,.5)}
 if(g==='diag'){L(0,0,1,1);L(0,1,1,0);L(.5,0,0,1);L(.5,0,1,1);L(.5,1,0,0);L(.5,1,1,0)}
 if(g==='safe'){x.rect(a+w*.05,b+h*.05,w*.9,h*.9);x.rect(a+w*.1,b+h*.1,w*.8,h*.8)}
 if(/^spiral/.test(g)){const k=+g[6]||0,P=1/F;x.save();x.translate(a+(k&1?w:0),b+(k&2?h:0));x.scale((k&1?-1:1)*w/P,(k&2?-1:1)*h);
  let X=0,Y=0,W=P,H=1;for(let i=0;i<8;i++){const m=i%4;if(m===0){x.moveTo(X,Y+H);x.arc(X+H,Y+H,H,Math.PI,1.5*Math.PI);X+=H;W-=H}else if(m===1){x.moveTo(X,Y);x.arc(X,Y+W,W,1.5*Math.PI,2*Math.PI);Y+=W;H-=W}else if(m===2){x.moveTo(X+W,Y);x.arc(X+W-H,Y,H,0,.5*Math.PI);W-=H}else{x.moveTo(X+W,Y+H);x.arc(X+W,Y+H-W,W,.5*Math.PI,Math.PI);H-=W}}x.restore()}
 x.stroke()}
const LC=['#ffffff','#ffd479','#ff8f7d','#9be7a6','#c9b0ff'];
// V:{s,c} fr:메인 프레임(px) o: 내용
function overlay(x,V,o){const u=o.u||1,P=(a,b)=>[V.c[0]+a*V.s,V.c[1]+b*V.s],box=(w,h)=>({x:V.c[0]-w*V.s/2,y:V.c[1]-h*V.s/2,w:w*V.s,h:h*V.s}),M=box(o.main.w/o.f,o.main.h/o.f);
 for(const f of[...o.figs].sort((a,b)=>b.d-a.d)){const p=P(f.x,f.y),k=V.s/f.d;x.save();x.translate(...p);x.save();x.globalAlpha=.28;x.fillStyle='#000';x.beginPath();x.ellipse(0,0,(f.t==='car'?2.3:.3)*k,(f.t==='car'?.18:.07)*k,0,0,7);x.fill();x.restore();x.scale(f.flip?-k:k,-k);figure(x,f.t,CLOTH[f.c||0]);x.restore()}
 for(const s of o.pen){x.save();x.strokeStyle=s.c;x.fillStyle=s.c;x.lineWidth=s.w*V.s;x.lineCap=x.lineJoin='round';const p=s.p.map(q=>P(...q));x.beginPath();x.moveTo(...p[0]);for(const q of p.slice(1))x.lineTo(...q);if(p.length===1)x.lineTo(p[0][0]+.1,p[0][1]);x.stroke();
  if(s.a&&p.length>2){const e=p.at(-1),b=p[Math.max(0,p.length-8)],t=Math.atan2(e[1]-b[1],e[0]-b[0]),r=s.w*V.s*4.5;x.beginPath();x.moveTo(e[0]+Math.cos(t)*r*.6,e[1]+Math.sin(t)*r*.6);for(const d of[2.5,-2.5])x.lineTo(e[0]+Math.cos(t+d)*r,e[1]+Math.sin(t+d)*r);x.closePath();x.fill()}x.restore()}
 if(o.mask){x.save();x.fillStyle=`rgba(8,9,10,${o.mask})`;x.beginPath();x.rect(0,0,o.W,o.H);x.rect(M.x,M.y,M.w,M.h);x.fill('evenodd');x.restore()}
 if(o.sun){const s=o.sun;x.save();x.lineWidth=2*u;x.lineJoin='round';x.strokeStyle='#ffd479';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=3*u;let on=false;x.beginPath();for(const p of s.path){if(!p){on=false;continue}const q=P(...p);on?x.lineTo(...q):x.moveTo(...q);on=true}x.stroke();
  x.font=`600 ${12*u}px ${o.font}`;x.textAlign='center';x.fillStyle='#ffe6ad';for(const[p,t]of s.hours){const q=P(...p);x.beginPath();x.arc(...q,3*u,0,7);x.fill();x.fillText(t,q[0],q[1]-9*u)}
  if(s.now){const q=P(...s.now);x.fillStyle='#ffd479';x.beginPath();x.arc(...q,11*u,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2*u;x.stroke()}x.restore()}
 if(o.clip){const[a,b,w,h]=o.clip;x.fillStyle='#0b0c0d';x.beginPath();x.rect(0,0,o.W,o.H);x.rect(a,b,w,h);x.fill('evenodd');x.save();x.beginPath();x.rect(a-1,b-1,w+2,h+2);x.clip()}
 x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=2*u;
 if(o.guide){x.lineWidth=u;x.strokeStyle='rgba(255,255,255,.55)';guideLines(x,o.guide,M)}
 const lab=(t,a,b,c)=>{x.font=`600 ${11*u}px ${o.font}`;x.textAlign='left';x.fillStyle=c;x.fillText(t,a,b)};
 if(o.sensor){const b=box(o.gate.W/o.f,o.gate.H/o.f);if(b.w>M.w+3||b.h>M.h+3){x.setLineDash([4*u,4*u]);x.lineWidth=u;x.strokeStyle='rgba(255,255,255,.5)';x.strokeRect(b.x,b.y,b.w,b.h);x.setLineDash([])}}
 o.lines.forEach((l,i)=>{if(i&&o.noExtra)return;const b=box(l.w/o.f,l.h/o.f),c=LC[l.c%LC.length];if(!i&&o.noMain)return;x.lineWidth=(i?1.25:1.5)*u;x.strokeStyle=c;x.strokeRect(b.x,b.y,b.w,b.h);if(o.lines.length>1||l.n)lab(l.n||l.t,b.x+6*u,b.y+15*u+(i?i*0:0),c)});
 if(o.b){const b=box(o.b.w/o.b.f,o.b.h/o.b.f),c='#6ec8ff';x.lineWidth=2*u;x.strokeStyle=c;x.strokeRect(b.x,b.y,b.w,b.h);x.font=`600 ${12*u}px ${o.font}`;const w=x.measureText(o.b.t).width+12*u,bx=Math.max(2,b.x),by=Math.min(o.H-20*u,b.y+b.h-20*u);x.shadowBlur=0;x.fillStyle=c;x.fillRect(bx,by,w,20*u);x.fillStyle='#08222f';x.textAlign='left';x.fillText(o.b.t,bx+6*u,by+14.5*u)}
 if(o.center){const[a,b]=V.c;x.lineWidth=1.25*u;x.strokeStyle='#fff';x.beginPath();x.moveTo(a-9*u,b);x.lineTo(a+9*u,b);x.moveTo(a,b-9*u);x.lineTo(a,b+9*u);x.stroke()}
 if(o.roll!=null){const[a,b]=V.c,r=-o.roll*Math.PI/180,ok=Math.abs(o.roll)<.6;x.translate(a,b);x.rotate(r);x.lineWidth=2*u;x.strokeStyle=ok?'#9be7a6':'#fff';x.beginPath();for(const s of[-1,1]){x.moveTo(s*34*u,0);x.lineTo(s*92*u,0)}x.stroke()}
 x.restore();if(o.clip)x.restore();return M}
