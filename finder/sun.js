// 해 위치, 시간대, 폰 자세 계산
const RAD=Math.PI/180,DAY=864e5,clamp=(v,a,b)=>Math.min(Math.max(v,a),b),wrap=d=>((d%360)+360)%360,wrap180=d=>wrap(d+180)-180;
// 태양 황경(도)과 지구 기울기. NOAA 계산식
function solar(ms){const{sin}=Math,d=ms/DAY+2440587.5-2451545,t=d/36525,a=(357.52911+t*(35999.05029-.0001537*t))*RAD,n=(125.04-1934.136*t)*RAD;
 const c=sin(a)*(1.914602-t*(.004817+.000014*t))+sin(2*a)*(.019993-.000101*t)+sin(3*a)*.000289;
 return{d,l:wrap(280.46646+t*(36000.76983+t*.0003032)+c-.00569-.00478*sin(n)),e:23.4392911-.0130042*t+.00256*Math.cos(n)}}
function sunAt(ms,lat,lon){const{sin,cos}=Math,s=solar(ms),l=s.l*RAD,e=s.e*RAD,dec=Math.asin(sin(e)*sin(l)),ra=Math.atan2(cos(e)*sin(l),cos(l))/RAD,p=lat*RAD;
 const h=(wrap(280.46061837+360.98564736629*s.d)+lon-ra)*RAD;
 return{ms,el:Math.asin(clamp(sin(p)*sin(dec)+cos(p)*cos(dec)*cos(h),-1,1))/RAD,az:wrap(Math.atan2(-cos(dec)*sin(h),cos(p)*sin(dec)-sin(p)*cos(dec)*cos(h))/RAD)}}
// 공기 때문에 떠 보이는 만큼(도)
const refr=el=>el<-1?0:1.02/Math.tan((el+10.3/(el+5.11))*RAD)/60;
// 한 해의 춘분·하지·추분·동지 시각
function seasons(y){return[[0,2,20],[90,5,21],[180,8,22],[270,11,21]].map(([g,m,d])=>{let a=Date.UTC(y,m,d-4),b=Date.UTC(y,m,d+5);
 for(let i=0;i<40;i++){const c=(a+b)/2;wrap180(solar(c).l-g)<0?a=c:b=c}return a})}
// 시간대
const fmts={};
function parts(ms,tz){const f=fmts[tz]||(fmts[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}));
 const o={};for(const p of f.formatToParts(ms))o[p.type]=+p.value;return{y:o.year,mo:o.month,d:o.day,h:o.hour,mi:o.minute,s:o.second}}
function zoned(y,mo,d,h,mi,tz){const u=Date.UTC(y,mo-1,d,h,mi);let t=u;for(let i=0;i<2;i++){const p=parts(t,tz);t+=u-Date.UTC(p.y,p.mo-1,p.d,p.h,p.mi,p.s)}return t}
function sunDay(ms,lat,lon,tz){const p=parts(ms,tz),start=zoned(p.y,p.mo,p.d,0,0,tz),end=zoned(p.y,p.mo,p.d+1,0,0,tz),path=[];
 for(let t=start;t<=end;t+=3e5)path.push(sunAt(t,lat,lon));
 const cross=(lv,up)=>{for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];if(up?a.el<lv&&b.el>=lv:a.el>=lv&&b.el<lv){
  let x=a.ms,y=b.ms;for(let k=0;k<12;k++){const m=(x+y)/2;(sunAt(m,lat,lon).el>=lv)===!!up?y=m:x=m}return(x+y)/2}}return null};
 let i=path.reduce((m,s,k)=>s.el>path[m].el?k:m,0),a=path[Math.max(0,i-1)].ms,b=path[Math.min(path.length-1,i+1)].ms;
 for(let k=0;k<30;k++){const u=a+(b-a)/3,v=b-(b-a)/3;sunAt(u,lat,lon).el<sunAt(v,lat,lon).el?a=u:b=v}
 const noon=sunAt((a+b)/2,lat,lon),rise=cross(-.833,1),set=cross(-.833,0);
 return{start,end,path,noon,rise,set,len:rise&&set?(set>rise?set-rise:set-rise+DAY):noon.el>-.833?DAY:0,
  as:cross(-18,1),na:cross(-12,1),mb:cross(-6,1),mg:cross(-4,1),mge:cross(6,1),eg:cross(6,0),eb:cross(-4,0),ebe:cross(-6,0),ne:cross(-12,0),ae:cross(-18,0)}}
const phase=el=>el>=6?'낮':el>=-4?'골든아워':el>=-6?'블루아워':el>=-12?'항해 박명':el>=-18?'천문 박명':'밤';
// 폰 자세(도) → 폰 좌표축을 땅 좌표(동, 북, 위)로 나타낸 행렬
function attitude(al,be,ga){const{sin,cos}=Math,[a,b,g]=[al*RAD,be*RAD,ga*RAD];
 return[[cos(a)*cos(g)-sin(a)*sin(b)*sin(g),-cos(b)*sin(a),cos(g)*sin(a)*sin(b)+cos(a)*sin(g)],[cos(g)*sin(a)+cos(a)*sin(b)*sin(g),cos(a)*cos(b),sin(a)*sin(g)-cos(a)*cos(g)*sin(b)],[-cos(b)*sin(g),sin(b),cos(b)*cos(g)]]}
// 손가락으로 돌려볼 때: 렌즈가 az, el을 보는 자세
function look(az,el){const a=az*RAD,e=el*RAD,{sin,cos}=Math;return[[cos(a),-sin(a)*sin(e),-sin(a)*cos(e)],[-sin(a),-cos(a)*sin(e),-cos(a)*cos(e)],[0,cos(e),-sin(e)]]}
const topAz=R=>wrap(Math.atan2(R[0][1],R[1][1])/RAD),lensAz=R=>wrap(Math.atan2(-R[0][2],-R[1][2])/RAD),lensEl=R=>Math.asin(clamp(-R[2][2],-1,1))/RAD;
// 화면 좌표계의 방향: x 오른쪽, y 위, z 앞
function toCam(R,yaw,el,az,ang){const a=(az-yaw)*RAD,e=el*RAD,g=[Math.cos(e)*Math.sin(a),Math.cos(e)*Math.cos(a),Math.sin(e)];
 const[x,y,z]=[0,1,2].map(i=>R[0][i]*g[0]+R[1][i]*g[1]+R[2][i]*g[2]),c=Math.cos(ang*RAD),s=Math.sin(ang*RAD);return[x*c-y*s,x*s+y*c,-z]}
// 파인더가 예전 이름으로 부르는 곳
const topAzimuth=topAz,lensAzimuth=lensAz;
if(typeof module!=='undefined')module.exports={sunAt,sunDay,seasons,parts,zoned,refr,attitude,look,topAz,lensAz,lensEl,toCam,wrap,wrap180,phase};
