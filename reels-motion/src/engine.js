import * as THREE from 'three';
import {E,clamp,lerp,hex,mix3} from './util.js';
export const W=1080,H=1920,D=2400;
export let R,Q=1;
export const RT={};
export function init(q){Q=q;const c=document.getElementById('c');
  R=new THREE.WebGLRenderer({canvas:c,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  R.setPixelRatio(1);R.setSize(W*q,H*q,false);c.style.width=W*q+'px';R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.localClippingEnabled=true;
  R.setClearColor(0,0);
  const mk=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.round(w),Math.round(h),{type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
  RT.frame=mk(W*q,H*q);RT.obj=mk(W*q,H*q,{depthBuffer:true});RT.bg=mk(W*q/2,H*q/2);RT.acc=mk(W*q,H*q,{type:THREE.FloatType});
  RT.b1=mk(W*q/4,H*q/4);RT.b2=mk(W*q/4,H*q/4);RT.c1=mk(W*q/12,H*q/12);RT.c2=mk(W*q/12,H*q/12);
  RT.mk=mk;
}
export function cam2d(){const c=new THREE.PerspectiveCamera(2*Math.atan(H/2/D)*180/Math.PI,W/H,20,9000);c.position.set(0,0,D);return c}
export const px=(x,y,z=0)=>new THREE.Vector3(x-W/2,H/2-y,z);
// ---------- quads de tela cheia ----------
const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene(),fsMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fsMesh.frustumCulled=false;fsScene.add(fsMesh);
export const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function fsMat(frag,uniforms,o={}){return new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:frag,uniforms,depthTest:false,depthWrite:false,...o})}
export function pass(mat,target){fsMesh.material=mat;R.setRenderTarget(target);R.render(fsScene,fsCam)}
export const PREMUL={transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
export const LIN=`vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 toS(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
// ---------- sprite ----------
const SF=`uniform sampler2D map,matte;uniform vec3 color,color2;uniform float mono,alpha,blur,mm,liquid,time;uniform vec2 ts,res;uniform vec4 clip;varying vec2 vUv;
${LIN}
vec4 smp(vec2 u){if(blur<.4)return texture2D(map,u);vec4 s=vec4(0);float lod=max(0.,log2(blur*.55));for(int i=0;i<16;i++){float f=(float(i)+.5)/16.;float r=sqrt(f)*blur*1.35;float a=float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*r/ts;float w=exp(-f*1.6);s+=w*textureLod(map,u+o,lod);s.x+=0.;}
 float ww=0.;for(int i=0;i<16;i++)ww+=exp(-(float(i)+.5)/10.);return s/ww;}
void main(){vec4 t=smp(vUv);float a=t.a*alpha;
 vec2 e=fwidth(vUv)+1e-6;a*=smoothstep(clip.x-e.x,clip.x+e.x,vUv.x)*(1.-smoothstep(clip.z-e.x,clip.z+e.x,vUv.x))*smoothstep(clip.y-e.y,clip.y+e.y,vUv.y)*(1.-smoothstep(clip.w-e.y,clip.w+e.y,vUv.y));
 vec3 c=mono>.5?mix(color2,color,smoothstep(.25,.75,vUv.y)):toLin(clamp(t.rgb/max(t.a,1e-4),0.,1.));
 if(liquid>0.){vec2 p=gl_FragCoord.xy/res;float n=0.;for(int i=0;i<2;i++){float f=float(i);float w=p.y*(9.+f*4.)+.55*sin(p.x*(5.+f*2.)+time*(2.6-f))+.2*sin(p.x*13.-time*4.)-time*(1.1+f*.5);float d=fract(w);n+=smoothstep(0.,.03,d)*exp(-d*3.2)*(.85-.35*f);}
  c=mix(c,mix(vec3(.004,.05,.62),vec3(.16,.66,1.),clamp(n,0.,1.)),liquid);}
 if(mm!=0.){float m=clamp(texture2D(matte,gl_FragCoord.xy/res).a,0.,1.);a*=mm>0.?mix(1.,m,mm):mix(1.,1.-m,-mm);}
 if(a<.0015)discard;gl_FragColor=vec4(c*a,a);}`;
const SV=`uniform float skew,arc;varying vec2 vUv;uniform vec2 ts;void main(){vUv=uv;vec3 p=position;p.x+=p.y*skew*ts.y/ts.x;p.y+=arc*(.25-p.x*p.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const plane=new THREE.PlaneGeometry(1,1,12,1);
let order=0;
export class Sprite extends THREE.Mesh{
  constructor(tex,w,h,o={}){super(plane,new THREE.ShaderMaterial({vertexShader:SV,fragmentShader:SF,depthTest:false,depthWrite:false,side:THREE.DoubleSide,...PREMUL,uniforms:{
    map:{value:tex},matte:{value:null},color:{value:new THREE.Color(1,1,1)},color2:{value:new THREE.Color(1,1,1)},mono:{value:o.mono?1:0},alpha:{value:1},blur:{value:0},mm:{value:o.matte||0},liquid:{value:0},time:{value:0},
    ts:{value:new THREE.Vector2(tex.image?.width||w,tex.image?.height||h)},res:{value:new THREE.Vector2(W*Q,H*Q)},clip:{value:new THREE.Vector4(-1,-1,2,2)},skew:{value:0},arc:{value:0}}}));
    this.w=w;this.h=h;this.u=this.material.uniforms;this.renderOrder=o.order??order++;this.frustumCulled=false;this.set({x:0,y:0})}
  set({x,y,z,s=1,sx=1,sy=1,r=0,rx=0,ry=0,a=1,blur=0,skew=0,arc=0}){
    if(x!==undefined)this.position.x=x-W/2;if(y!==undefined)this.position.y=H/2-y;if(z!==undefined)this.position.z=z;
    this.scale.set(this.w*s*sx||1e-5,this.h*s*sy||1e-5,1);this.rotation.set(rx,ry,-r);const u=this.u;u.alpha.value=a;u.blur.value=blur*(u.ts.value.x/this.w);u.skew.value=skew;u.arc.value=arc;this.visible=a>.002;return this}
  tint(c,c2){this.u.color.value.setRGB(...c).convertSRGBToLinear();this.u.color2.value.setRGB(...(c2||c)).convertSRGBToLinear();return this}
}
export function canvasTex(w,h,draw,ss=1.5){const c=document.createElement('canvas');c.width=Math.ceil(w*ss);c.height=Math.ceil(h*ss);const g=c.getContext('2d');g.scale(ss,ss);draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.premultiplyAlpha=true;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;return t}
export const LOGO={};
export async function loadLogo(){const im=n=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src='/assets/'+n+'.png'});const n=['logo','fundo','linha',...Array.from({length:12},(_,i)=>'letra'+String(i).padStart(2,'0'))];const v=await Promise.all(n.map(im));n.forEach((k,i)=>LOGO[k]=v[i])}
export const imgSprite=(im,o={})=>{const w=im.width,h=im.height;return new Sprite(canvasTex(w,h,g=>g.drawImage(im,0,0),1),w,h,o)};
export const drawSprite=(w,h,draw,o={})=>new Sprite(canvasTex(w,h,draw,o.ss),w,h,o);
// ---------- texto dividido em letras ----------
const mctx=document.createElement('canvas').getContext('2d');
export const FONT={sans:(s,w=640)=>`${w} ${s}px Geist`,serif:s=>`italic 400 ${s}px Serifa`};
export class Text extends THREE.Group{
  constructor(str,o={}){super();const {size=100,serif=false,weight=640,ls=serif?-.02:-.045,color='#ffffff',accent='#4db4ff',outline=0,matte=0,ss=1.5}=o;
    this.o={size,color:hex(color),accent:hex(accent)};const font=serif?FONT.serif(size):FONT.sans(size,weight);mctx.font=font;const L=ls*size;this.gl=[];
    const m=size*.42,gh=size*1.3+m*2;let total=mctx.measureText(str).width+L*(str.length-1);this.width=total;
    [...str].forEach((ch,i)=>{if(ch==' ')return;const pre=mctx.measureText(str.slice(0,i+1)).width-mctx.measureText(ch).width+L*i;const cw=mctx.measureText(ch).width;const gw=cw+m*2+size*.25;
      const s=new Sprite(canvasTex(gw,gh,g=>{g.font=font;g.textBaseline='alphabetic';if(outline){g.lineWidth=outline;g.strokeStyle='#fff';g.lineJoin='round';g.strokeText(ch,m+size*.125,m+size*.98)}else{g.fillStyle='#fff';g.fillText(ch,m+size*.125,m+size*.98)}},ss),gw,gh,{mono:1,matte});
      s.gx=pre+cw/2-total/2;s.ch=ch;s.cw=cw;s.i=this.gl.length;s.tint(this.o.color);this.add(s);this.gl.push(s)});this.n=this.gl.length;
      // indice de palavra para entradas palavra a palavra
      let wi=0,k=0;[...str].forEach(ch=>{if(ch==' ')wi++;else this.gl[k++].wi=wi});this.words=wi+1}
  // y = linha de base aproximada (centro optico). f(i,glyph)->transformacao
  place(x,y,f,z=0){this.gl.forEach((g,i)=>{const p=f?f(i,g):{};const s=p.s??1,ps=p.ps??1;const cy=(this.o.size*(1.3/2+.0)-this.o.size*.98); // desloca o centro do quad p/ a linha de base
      const oy=cy*(s*(p.sy??1));const c=Math.cos(p.r||0),sn=Math.sin(p.r||0);
      g.set({...p,x:x+g.gx*ps+(p.x||0)-sn*oy,y:y+(p.y||0)+c*oy,z:z+(p.z||0)});
      const k=p.k??0;g.tint(mix3(p.c||this.o.color,p.acc||this.o.accent,k));g.u.liquid.value=p.liq||0});this.visible=true;return this}
  // entrada padrao: letra sobe em arco, com blur e cor de destaque que assenta no branco; saida oposta com overlap
  std(t,x,y,{t0,t1=1e9,d=.5,st=.022,dy=70,dx=0,out=.28,so=.01,wt,s=1,rise=1,acc=1,z=0,f,keep=0}={}){
    this.visible=t>t0-.01&&t<t1+out+so*this.n+.02;if(!this.visible)return this;
    return this.place(x,y,(i,g)=>{const a0=wt?wt[Math.min(g.wi,wt.length-1)]+(g.i-this.gl.find(q=>q.wi==g.wi).i)*st:t0+i*st;const p=clamp((t-a0)/d),e=E.out(p);const q=E.in(clamp((t-t1-i*so)/out));
      const b=(1-E.out(clamp((t-a0)/(d*.8))));const ov=Math.sin(Math.min(p,1)*Math.PI)*-size0(this)*.03;
      const r={x:(1-e)*dx+(1-e)*-size0(this)*.22,y:(1-e)*dy*rise+ov-q*dy*.9,r:(1-e)*.22-q*.12,sy:1+(1-e)*.25,a:clamp(p*3.2)*(1-q),blur:b*26+q*24,k:Math.max(keep,acc*(1-clamp((p-.45)/.5))),s};
      if(f){const m=f(i,g,p);if(m)for(const k in m)r[k]=(k=='s'||k=='sy'||k=='sx'||k=='a')?(r[k]??1)*m[k]:(k=='liq'||k=='c'||k=='acc')?m[k]:(r[k]||0)+m[k]}return r},z)}
  setMatte(tex){this.gl.forEach(g=>g.u.matte.value=tex)}
}
const size0=T=>T.o.size;
// ---------- composicao de camadas ----------
const TONE=`vec3 tone(vec3 x){vec3 h=.72+.28*(1.-exp(-(x-.72)/.28));return mix(x,h,step(.72,x));}`;
const blitObj=fsMat(`uniform sampler2D t;uniform float a;varying vec2 vUv;${TONE}void main(){vec4 c=texture2D(t,vUv);float k=max(c.a,1e-4);gl_FragColor=vec4(tone(c.rgb/k)*c.a,c.a)*a;}`,{t:{value:null},a:{value:1}},PREMUL);
const blitBg=fsMat(`uniform sampler2D t;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}`,{t:{value:null}});
let jx=0,jy=0;
export function setJitter(x,y){jx=x;jy=y}
const jit=c=>{if(c.isPerspectiveCamera)c.setViewOffset(W*Q,H*Q,jx,jy,W*Q,H*Q)};
// retangulo na tela que contem os objetos 3D visiveis: so ele e processado
const _v=new THREE.Vector3(),_s=new THREE.Vector3();
function box(l){l.scene.updateMatrixWorld();l.cam.updateMatrixWorld();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const w=W*Q,h=H*Q;let bad=false;
  l.scene.traverseVisible(o=>{if(!o.isMesh||bad)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();_v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);const e=o.matrixWorld.elements;const sc=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]));const r=g.boundingSphere.radius*sc;if(r<.05)return;
    const d=l.cam.position.z-_v.z-r;if(d<60){bad=true;return}const f=D/d*Q*(960/(D*Math.tan(l.cam.fov*Math.PI/360)));const cx=(_v.x-l.cam.position.x),cy=(_v.y-l.cam.position.y);const dz=l.cam.position.z-_v.z;
    for(const q of[D/dz*Q,f]){x0=Math.min(x0,w/2+cx*q-r*f);x1=Math.max(x1,w/2+cx*q+r*f);y0=Math.min(y0,h/2+cy*q-r*f);y1=Math.max(y1,h/2+cy*q+r*f)}});
  if(bad)return null;x0=Math.max(0,Math.floor(x0-3));y0=Math.max(0,Math.floor(y0-3));x1=Math.min(w,Math.ceil(x1+3));y1=Math.min(h,Math.ceil(y1+3));if(x1<=x0||y1<=y0)return{n:0};return{n:1,x:x0,y:y0,w:x1-x0,h:y1-y0}}
export function renderLayers(ls,target){for(const l of ls){if(l.on===false)continue;
  if(l.type=='bg'){pass(l.mat,RT.bg);blitBg.uniforms.t.value=RT.bg.texture;pass(blitBg,target)}
  else if(l.type=='fs'){pass(l.mat,target)}
  else if(l.type=='3d'){jit(l.cam);const b=l.all?null:box(l);R.setRenderTarget(RT.obj);R.clear();if(b&&!b.n)continue;if(b){RT.obj.scissorTest=true;RT.obj.scissor.set(b.x,b.y,b.w,b.h)}R.render(l.scene,l.cam);RT.obj.scissorTest=false;blitObj.uniforms.t.value=RT.obj.texture;blitObj.uniforms.a.value=l.a??1;if(b){target.scissorTest=true;target.scissor.set(b.x,b.y,b.w,b.h)}pass(blitObj,target);target.scissorTest=false}
  else{jit(l.cam);l.scene.traverseVisible(o=>{if(o.u&&o.u.mm.value)o.u.matte.value=RT.obj.texture;if(o.u)o.u.time.value=l.time||0});R.setRenderTarget(target);R.render(l.scene,l.cam)}}}
// ---------- fundo com ondas de luz ----------
export const bgMat=fsMat(`uniform float time,light,seed,sat,vig;uniform vec2 off;uniform vec3 fill;uniform float fillk;uniform vec4 circ;varying vec2 vUv;${LIN}
float wave(vec2 p,float i){return .07*sin(p.x*1.7+i*2.1+time*.35+seed)+.045*sin(p.x*3.1-i*1.3-time*.22+seed*2.)+(p.x-.5)*(.34*sin(i*1.9+seed*1.3));}
void main(){vec2 p=vUv+off;vec3 dk=mix(vec3(.004,.008,.016),vec3(.0008,.002,.006),smoothstep(.0,.9,abs(p.y-.45)*1.4));vec3 lt=toLin(vec3(.955,.975,1.));
 dk+=vec3(.002,.012,.04)*exp(-dot((p-vec2(.5,.42))*vec2(1.3,1.),(p-vec2(.5,.42))*vec2(1.3,1.))*7.);
 for(int k=0;k<4;k++){float i=float(k);float y=.06+i*.27+wave(p,i);float d=p.y-y;float dir=mod(i,2.)<.5?-1.:1.;d*=dir;float edge=smoothstep(-.0012,.0016,d);
  float fade=.25+.75*smoothstep(.15,.85,noise(vec2(p.x*1.6+i*7.+time*.12+seed,i*3.7)));
  float dp=max(d,0.);float g=edge*exp(-dp*(9.+i*1.5))*fade;float rim=edge*exp(-dp*75.)*fade;
  dk+=g*vec3(.003,.034,.155)*fade*1.05+rim*vec3(.03,.2,.62)*.62;
  vec3 b=mix(vec3(.62,.83,1.),vec3(.80,.92,1.),.5+.5*sin(i*2.+seed));lt=mix(lt,toLin(b),g*.62);lt=mix(lt,vec3(1.),rim*.55);}
 vec2 s=p*vec2(1080.,1920.)/74.;vec2 c=floor(s);float h=hash(c+seed);vec2 q=fract(s)-.5-(vec2(hash(c+3.1),hash(c+7.7))-.5)*.7;float st=smoothstep(.05,.0,length(q))*step(.86,h)*(.35+.65*sin(time*2.+h*60.)*.5+.3);dk+=st*vec3(.12,.4,.8)*.8;
 vec3 o=mix(dk,lt,light);float g=dot(o,vec3(.2,.7,.1));o=mix(vec3(g),o,sat);
 o*=1.-vig*smoothstep(.35,.95,length((vUv-.5)*vec2(.9,1.05)));
 o=mix(o,fill,fillk);
 vec2 cc=(vUv-circ.xy)*vec2(1080.,1920.);float cd=length(cc);if(circ.z>0.){vec3 cb=mix(vec3(.10,.42,1.),vec3(.012,.13,.86),smoothstep(0.,circ.z*1.1,cd));o=mix(o,cb,(1.-smoothstep(circ.z-3.,circ.z+3.,cd))*circ.w);o+=vec3(.02,.12,.4)*exp(-max(0.,cd-circ.z)*.012)*circ.w*(1.-light)*step(circ.z,cd);}
 gl_FragColor=vec4(o,1.);}`,{time:{value:0},light:{value:0},seed:{value:0},sat:{value:1},vig:{value:.25},off:{value:new THREE.Vector2()},fill:{value:new THREE.Color(0)},fillk:{value:0},circ:{value:new THREE.Vector4(.5,.5,0,1)}});
export const bg=(o)=>({type:'bg',mat:bgMat,set(){const u=bgMat.uniforms;u.time.value=o.time||0;u.light.value=o.light||0;u.seed.value=o.seed||0;u.sat.value=o.sat??1;u.vig.value=o.vig??.25;u.off.value.set(o.ox||0,o.oy||0);u.fill.value.setRGB(...(o.fill||[0,0,0])).convertSRGBToLinear();u.fillk.value=o.fillk||0;const c=o.circ;c?u.circ.value.set(c[0]/W,1-c[1]/H,c[2],c[3]??1):u.circ.value.set(.5,.5,0,0)}});
// ---------- wipe em faixas com overlap ----------
export const wipeMat=fsMat(`uniform float l[4],t[4];uniform vec3 c[4];uniform vec2 dir;varying vec2 vUv;void main(){vec2 p=(vUv-.5)*vec2(.5625,1.);float x=dot(p,dir)/1.25+.5+.035*sin(dot(p,vec2(-dir.y,dir.x))*5.);vec4 o=vec4(0);float f=.0015;
 for(int i=0;i<4;i++){float a=(1.-smoothstep(l[i]-f,l[i]+f,x))*smoothstep(t[i]-f,t[i]+f,x);float sh=exp(-max(0.,x-l[i])*26.)*.22*step(l[i],x)*step(.001,l[i]);o.rgb*=1.-sh*(1.-0.)*step(.001,o.a);vec3 k=c[i]*(i<3?1.+.22*clamp(x-l[i],-1.,0.):1.);o=mix(o,vec4(k,1.),a);}if(o.a<.002)discard;gl_FragColor=o;}`,
 {l:{value:[0,0,0,0]},t:{value:[0,0,0,0]},c:{value:[0,1,2,3].map(()=>new THREE.Color())},dir:{value:new THREE.Vector2(1,0)}},PREMUL);
// ---------- pos: bloom, grao, aberracao, vinheta ----------
const addMat=fsMat(`uniform sampler2D t;uniform float k;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;if(!(c.r+c.g+c.b<1e6))c=vec3(0);gl_FragColor=vec4(c*k,k);}`,{t:{value:null},k:{value:1}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
const dsMat=fsMat(`uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec3 s=vec3(0);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec3 c=texture2D(t,vUv+(vec2(x,y)-1.5)*px).rgb;float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b));s+=c*smoothstep(.16,.95,M)*(.16+.84*(M-m)/max(M,1e-3));}gl_FragColor=vec4(s/16.,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()}});
const blMat=fsMat(`uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 s=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float f=float(i),g=exp(-f*f/14.);s+=g*texture2D(t,vUv+d*f).rgb;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{t:{value:null},d:{value:new THREE.Vector2()}});
// identidade: todo azul da cena vira o roxo da marca (#7A00FF); o verde do WhatsApp e os neutros ficam
const MARCA=`vec3 marca(vec3 c){float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),d=M-m;if(d<.0005)return c;float h=M==c.r?mod((c.g-c.b)/d,6.):M==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;h*=60.;
 float w=smoothstep(172.,188.,h)*(1.-smoothstep(246.,257.,h));if(w<=0.)return c;float s=d/M;s*=mix(mix(.30,.85,smoothstep(.82,.95,M)),1.,smoothstep(.07,.34,s))*(1.-.20*(1.-smoothstep(203.,222.,h)));s=mix(d/M,s,w);h=mix(h,269.+(h-225.)*.12,w)/60.;
 vec3 k=clamp(abs(mod(h+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return M*mix(vec3(1.),k,s);}`;
const outMat=fsMat(`uniform sampler2D t,b,c;uniform float glow,seed,ca,flash;varying vec2 vUv;${LIN}${MARCA}void main(){vec2 d=(vUv-.5)*ca;vec3 o=ca>0.?vec3(texture2D(t,vUv+d).r,texture2D(t,vUv).g,texture2D(t,vUv-d).b):texture2D(t,vUv).rgb;
 vec3 g=texture2D(b,vUv).rgb*.55+texture2D(c,vUv).rgb*.7;o+=g*glow*(1.-clamp(o,0.,1.));o+=flash;vec3 s=toS(o);float n=hash(gl_FragCoord.xy+seed*vec2(17.3,9.1))-.5+hash(gl_FragCoord.yx*1.7+seed*3.3)-.5;s=marca(s);s+=n*.022*(1.-.55*dot(s,vec3(.333)));gl_FragColor=vec4(s,1.);}`,
 {t:{value:null},b:{value:null},c:{value:null},glow:{value:.3},seed:{value:0},ca:{value:0},flash:{value:0}});
export function accBegin(){R.setRenderTarget(RT.acc);R.clear()}
export function accAdd(k){addMat.uniforms.t.value=RT.frame.texture;addMat.uniforms.k.value=k;pass(addMat,RT.acc)}
export function finish({glow=.3,seed=0,ca=0,flash=0}){const d=dsMat.uniforms,b=blMat.uniforms;
  d.t.value=RT.acc.texture;d.px.value.set(1/(W*Q),1/(H*Q));pass(dsMat,RT.b1);const w=W*Q/4,h=H*Q/4;
  const bl=(a,z,x,y)=>{b.t.value=a.texture;b.d.value.set(x,y);pass(blMat,z)};
  bl(RT.b1,RT.b2,1.3/w,0);bl(RT.b2,RT.b1,0,1.3/h);
  blitBg.uniforms.t.value=RT.b1.texture;pass(blitBg,RT.c1);bl(RT.c1,RT.c2,3.9/w,0);bl(RT.c2,RT.c1,0,3.9/h);
  const u=outMat.uniforms;u.t.value=RT.acc.texture;u.b.value=RT.b1.texture;u.c.value=RT.c1.texture;u.glow.value=glow;u.seed.value=seed;u.ca.value=ca;u.flash.value=flash;pass(outMat,null)}
export {THREE};
