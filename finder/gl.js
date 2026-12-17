// 영상 그리기: 화각 배치 → 노출·색 → 룩
const LUM=[.2126,.7152,.0722],mix=(a,b,t)=>a+(b-a)*t,c1=x=>Math.min(1,Math.max(0,x));
const sat=(p,s)=>{const l=p[0]*LUM[0]+p[1]*LUM[1]+p[2]*LUM[2];return p.map(x=>l+(x-l)*s)},con=(x,k)=>{const s=x*x*(3-2*x);return mix(x,s,k)};
const split=(p,sh,hi)=>{const l=c1(p[0]*LUM[0]+p[1]*LUM[1]+p[2]*LUM[2]),a=(1-l)*(1-l),b=l*l;return p.map((x,i)=>x+sh[i]*a+hi[i]*b)};
const LOOKS={
 film:['Warm Film',p=>split(sat(p.map(x=>con(x,.35)*.94+.035),.88),[-.005,.005,.018],[.035,.012,-.04])],
 print:['Rich Print',p=>split(sat(p.map(x=>con(x,.75)*.97),.95),[-.012,.004,.012],[.02,.008,-.02])],
 dawn:['Blue Dawn',p=>split(sat(p.map(x=>con(x,.2)*.8),.62),[-.02,.008,.06],[-.05,0,.05])],
 tung:['Tungsten',p=>split(sat(p.map(x=>con(x,.5)*.82),.9),[-.02,0,.05],[.07,.015,-.09])],
 bleach:['Bleach Bypass',p=>sat(p.map(x=>con(x,1)),.38)],
 bw:['Black & White',p=>{const l=con(c1(p[0]*.35+p[1]*.55+p[2]*.1),.45);return[l,l,l]}]};
const lutCache={};
function lookLut(id){if(lutCache[id])return lutCache[id];if(!LOOKS[id])return null;const n=33,d=new Uint8Array(n*n*n*4),f=LOOKS[id][1];let i=0;
 for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){const o=f([r/(n-1),g/(n-1),b/(n-1)]);for(let c=0;c<3;c++)d[i++]=Math.round(c1(o[c])*255);d[i++]=255}return lutCache[id]={n,d}}
// 원색 좌표로 709 → 카메라 색역 행렬
const inv3=m=>{const[a,b,c,d,e,f,g,h,i]=m.flat(),D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);return[[e*i-f*h,c*h-b*i,b*f-c*e],[f*g-d*i,a*i-c*g,c*d-a*f],[d*h-e*g,b*g-a*h,a*e-b*d]].map(r=>r.map(x=>x/D))};
const mm=(a,b)=>a.map(r=>b[0].map((_,j)=>r.reduce((s,x,k)=>s+x*b[k][j],0)));
const rgb2xyz=P=>{const M=[0,1,2].map(i=>P.map(([x,y])=>[x/y,1,(1-x-y)/y][i])),w=[.3127/.329,1,(1-.3127-.329)/.329],s=inv3(M).map(r=>r[0]*w[0]+r[1]*w[1]+r[2]*w[2]);return M.map(r=>r.map((x,j)=>x*s[j]))};
const R709=[[.64,.33],[.3,.6],[.15,.06]],GAM={1:[[.684,.313],[.221,.848],[.0861,-.102]],2:[[.766,.275],[.225,.8],[.089,-.087]]};
const toGamut=i=>mm(inv3(rgb2xyz(GAM[i])),rgb2xyz(R709));
const FS=`#version 300 es
precision highp float;precision highp sampler3D;
uniform sampler2D v;uniform sampler3D l;uniform vec2 C,Q,Z;uniform float S,amt,ev,ct,sa;uniform vec3 wb;uniform int hasL,ilog,rot;uniform mat3 gm;out vec4 o;
float lc(float x){return x>.010591?.24719*log(5.555556*x+.052272)/log(10.)+.385537:5.367655*x+.092809;}
float sl(float x){return x>=.01125?(420.+log((x+.01)/.19)/log(10.)*261.5)/1023.:(x*76.2102946929/.01125+95.)/1023.;}
void main(){vec2 p=vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y);vec2 t=(p-C)/S;if(rot==1)t=vec2(-t.y,t.x);vec2 u=t/Q*.5+.5;
 if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){float s=step(.5,fract((p.x+p.y)/18.));o=vec4(vec3(.055+.018*s),1);return;}
 vec3 c=texture(v,u).rgb;c=pow(c,vec3(2.2))*exp2(ev)*wb;c=c/(1.+max(c-.8,0.)*.6);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,sa);c=clamp((c-.46)*ct+.46,0.,1.);
 if(hasL==1){vec3 q=c;if(ilog>0){q=pow(c,vec3(2.2));q=gm*(q*(1.+5.*q*q));q=ilog==1?vec3(lc(q.r),lc(q.g),lc(q.b)):vec3(sl(q.r),sl(q.g),sl(q.b));q=clamp(q,0.,1.);}
  float n=float(textureSize(l,0).x);vec3 r=texture(l,q*(n-1.)/n+.5/n).rgb;c=mix(c,r,amt);}
 o=vec4(c,1);}`;
class View{constructor(cv,alpha=false){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:false,alpha,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!g)throw Error('webgl2');
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  this.u={};for(const n of['v','l','C','Q','Z','S','amt','ev','ct','sa','wb','hasL','ilog','gm','rot'])this.u[n]=g.getUniformLocation(p,n);
  g.bindVertexArray(g.createVertexArray());this.vt=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.vt);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
  this.lt=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_3D,this.lt);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_R,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_3D,a,b);
  g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,1,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));g.uniform1i(this.u.v,0);g.uniform1i(this.u.l,1);this.cur=null}
 src(s){const g=this.g;g.activeTexture(g.TEXTURE0);try{g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s);this.ok=true}catch{}}
 lut(L){if(L===this.cur)return;this.cur=L;if(!L)return;const g=this.g;g.activeTexture(g.TEXTURE1);g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,L.n,L.n,L.n,0,g.RGBA,g.UNSIGNED_BYTE,L.d)}
 // q: 영상 절반 범위, c: 중심 px, s: 탄젠트 1당 px
 draw(q,c,s,o){const g=this.g,u=this.u,w=this.cv.width,h=this.cv.height;g.viewport(0,0,w,h);if(o.clip){const[a,b,W,H]=o.clip.map(Math.round);g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.SCISSOR_TEST);g.scissor(a,h-b-H,W,H)}else g.disable(g.SCISSOR_TEST);this.lut(o.lut||null);
  g.uniform2f(u.C,c[0],c[1]);o.rot?g.uniform2f(u.Q,q.y,q.x):g.uniform2f(u.Q,q.x,q.y);g.uniform2f(u.Z,w,h);g.uniform1f(u.S,s);g.uniform1f(u.amt,o.amt??1);g.uniform1f(u.ev,o.ev||0);g.uniform1f(u.ct,1+(o.ct||0));g.uniform1f(u.sa,1+(o.sa||0));
  const t=o.wb||0,m=o.ti||0,k=[Math.pow(2,t*.55),Math.pow(2,-m*.35),Math.pow(2,-t*.55)],y=k[0]*LUM[0]+k[1]*LUM[1]+k[2]*LUM[2];g.uniform3f(u.wb,k[0]/y,k[1]/y,k[2]/y);
  g.uniform1i(u.hasL,o.lut?1:0);g.uniform1i(u.rot,o.rot?1:0);g.uniform1i(u.ilog,o.lut?o.ilog||0:0);const M=o.ilog?toGamut(o.ilog):[[1,0,0],[0,1,0],[0,0,1]];g.uniformMatrix3fv(u.gm,false,[0,1,2].flatMap(j=>M.map(r=>r[j])));g.drawArrays(g.TRIANGLES,0,3)}}
if(typeof module!=='undefined')module.exports={toGamut,lookLut,LOOKS};
