import {THREE,R,RT,W,H,Q,Sprite,canvasTex,px} from './engine.js';
import {clamp,lerp,E,rnd,mix3,spring,wobs,prog} from './util.js';import LG from './logo.json';import {toCreasedNormals,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const ENV={};
export function initEnv(){const pm=new THREE.PMREMGenerator(R);
  const panel=(s,w,h,p,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};
  const room=c=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.BackSide})));return s};
  let s=room([.006,.012,.03]);panel(s,9,5,[-3,11,5],[7,8,9.5]);panel(s,2.2,11,[-11,1,3],[1.6,3.2,8]);panel(s,1.4,9,[11,2,4],[6,7.4,9]);panel(s,14,3,[0,-11,-2],[.1,.5,2.2]);panel(s,3,3,[5,5,12],[.9,1.1,1.4]);
  ENV.dark=pm.fromScene(s,.015).texture;
  s=room([.62,.72,.86]);panel(s,12,7,[-3,11,5],[4.5,4.7,5]);panel(s,3,12,[-11,1,4],[2.4,2.6,3]);panel(s,2,9,[11,0,5],[3.4,3.6,4]);panel(s,16,8,[0,-11,2],[.5,.62,.85]);panel(s,3,14,[6,0,-9],[.08,.1,.16]);panel(s,4,10,[-7,-2,9],[.16,.2,.3]);
  ENV.light=pm.fromScene(s,.015).texture;
  s=room([.50,.50,.51]);panel(s,13,7,[-3,11,6],[3.6,3.6,3.6]);panel(s,3,13,[-11,2,5],[2.6,2.6,2.65]);panel(s,2.4,10,[11,1,5],[3,3,3.05]);panel(s,14,5,[0,-11,3],[.22,.2,.26]);panel(s,9,9,[1,3,13],[1.15,1.15,1.17]);panel(s,3,12,[7,-3,8],[.12,.11,.15]);
  ENV.prata=pm.fromScene(s,.03).texture}
export function world(env,k=1){const s=new THREE.Scene();s.environment=ENV[env];s.environmentIntensity=k;const d=new THREE.DirectionalLight(0xffffff,env=='dark'?1.5:1.9);d.position.set(-.5,1,.9);s.add(d);const r=new THREE.DirectionalLight(env=='dark'?0x2f7dff:0xbfdcff,env=='dark'?3.2:.8);r.position.set(.9,-.35,-.25);s.add(r);return s}
const phys=o=>new THREE.MeshPhysicalMaterial({roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.06,...o});
export const BLUE=0x0062ff;
export const matBlue=()=>phys({color:BLUE,roughness:.34});
export const matWhite=()=>phys({color:0xf2f5fa,roughness:.42,clearcoat:.6});
export const matGrey=()=>phys({color:0x8b9098,roughness:.5,clearcoat:.35});
export const matDark=()=>phys({color:0x0b0f18,roughness:.35,clearcoat:.8});
const sph=new THREE.SphereGeometry(1,72,48);
// bola: raio r em px, squash em qualquer direcao mantendo o volume
export class Ball extends THREE.Group{constructor(m=matBlue()){super();this.i=new THREE.Mesh(sph,m);this.i.frustumCulled=false;this.add(this.i);this.mat=m}
  put({x,y,z=0,r=100,s=1,ang=0,a=1}){this.position.copy(px(x,y,z));this.rotation.z=-ang;const q=1/Math.sqrt(s);this.scale.set(r*q,r*s,r*q);this.visible=a>0&&r>.2;return this}}
export const rrect=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
export const extrude=(shape,depth,bevel,seg=6)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:seg,curveSegments:32});g.translate(0,0,-(depth-2*bevel)/2);return g};
export const PW=620,PH=1300;
export class Phone extends THREE.Group{constructor({color=0x0d2f96,sw=620}={}){super();const w=PW,h=PH,d=66,r=104;
  this.body=new THREE.Mesh(extrude(rrect(w,h,r),d,13),phys({color,roughness:.3,metalness:.55,clearcoat:.7}));this.add(this.body);
  const bz=new THREE.Mesh(new THREE.ShapeGeometry(rrect(w-12,h-12,r-6),32),new THREE.MeshBasicMaterial({color:0x020306}));bz.position.z=d/2+.6;this.add(bz);
  this.sw=w-40;this.sh=h-40;this.scr=RT.mk(this.sw*Math.max(Q,.75),this.sh*Math.max(Q,.75));this.scr.texture.generateMipmaps=false;
  const g=new THREE.ShapeGeometry(rrect(this.sw,this.sh,r-20),32),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/this.sw+.5,p.getY(i)/this.sh+.5);
  const sc=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:this.scr.texture,toneMapped:false}));sc.position.z=d/2+1.4;this.add(sc);
  const isl=new THREE.Mesh(new THREE.ShapeGeometry(rrect(170,46,23),16),new THREE.MeshBasicMaterial({color:0}));isl.position.set(0,h/2-62,d/2+2);this.add(isl);
  const gl=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:0,roughness:.04,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,depthWrite:false}));gl.position.z=d/2+3;this.add(gl);this.glass=gl;
  const bt=(x,y,l)=>{const m=new THREE.Mesh(extrude(rrect(12,l,5),18,3,3),this.body.material);m.position.set(x,y,0);this.add(m)};bt(-w/2-2,330,56);bt(-w/2-2,210,100);bt(-w/2-2,90,100);bt(w/2+2,190,150);
  this.traverse(o=>o.frustumCulled=false);
  this.cam=new THREE.OrthographicCamera(-W/2,this.sw-W/2,H/2,H/2-this.sh,-10,10);this.ui=new THREE.Scene();this.d=d}
  drawScreen(clear=[1,1,1]){R.setRenderTarget(this.scr);const c=new THREE.Color().setRGB(...clear).convertSRGBToLinear();R.setClearColor(c,1);R.clear();R.setClearColor(0,0);R.render(this.ui,this.cam)}
  put({x,y,z=0,s=1,rx=0,ry=0,r=0}){this.position.copy(px(x,y,z));this.scale.setScalar(s);this.rotation.set(rx,ry,-r,'YXZ');return this}}
// cursor 3D em seta
export function cursor(m=matBlue()){const s=new THREE.Shape();const P=[[0,0],[0,-150],[36,-118],[62,-176],[92,-162],[66,-106],[114,-104]];P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();const g=extrude(s,34,9,5);const o=new THREE.Group(),me=new THREE.Mesh(g,m);me.frustumCulled=false;o.add(me);o.put=({x,y,z=0,s=1,r=0,rx=0,ry=0,a=1})=>{o.position.copy(px(x,y,z));o.scale.setScalar(s);o.rotation.set(rx,ry,-r);o.visible=a>0};return o}
export function heart(m){const s=new THREE.Shape();s.moveTo(0,-46);s.bezierCurveTo(-70,2,-52,52,-22,50);s.bezierCurveTo(-8,49,0,38,0,30);s.bezierCurveTo(0,38,8,49,22,50);s.bezierCurveTo(52,52,70,2,0,-46);const me=new THREE.Mesh(extrude(s,34,10,6),m);me.frustumCulled=false;return me}
// olho: a propria bola se abre (as palpebras sao as duas metades)
export class Eye extends THREE.Group{constructor(){super();const m=(g,mt)=>{const q=new THREE.Mesh(g,mt);q.frustumCulled=false;return q};
  this.globe=new THREE.Group();this.add(this.globe);this.globe.add(m(new THREE.SphereGeometry(.955,72,48),phys({color:0xf4f7fc,roughness:.35})));
  const th=.60,cap=new THREE.SphereGeometry(.962,96,40,0,Math.PI*2,0,th);cap.rotateX(Math.PI/2);
  this.im=new THREE.ShaderMaterial({uniforms:{p:{value:.4},g:{value:1}},vertexShader:`varying vec3 q;varying vec3 n;void main(){q=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 q;varying vec3 n;uniform float p,g;float h(float x){return fract(sin(x*91.7)*4375.5);}float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(mod(i+1.,160.)),f);}
   void main(){float r=acos(clamp(q.z/length(q),-1.,1.))/${th.toFixed(2)};float a=(atan(q.y,q.x)/6.28318+.5)*160.;float f=ns(a)*.6+ns(mod(a*.5+7.,80.))*.4;
   float t=(r-p)/(1.-p);vec3 c=mix(vec3(.16,.62,1.),vec3(.008,.10,.75),smoothstep(-.1,.75,t));c*=.55+.95*f;c+=vec3(.25,.6,.9)*exp(-abs(t-.12)*16.)*(.4+f);c*=1.-smoothstep(.78,1.,t)*.93;
   float pu=smoothstep(p-.02,p+.02,r);c*=pu;float e=1.-smoothstep(.975,1.,r);c*=.6+.55*max(0.,n.z);c+=vec3(.0,.05,.2)*g*(1.-r)*pu;gl_FragColor=vec4(c*e+vec3(.8,.85,.95)*(1.-e),1.);}`});
  this.globe.add(m(cap,this.im));
  const cor=m(new THREE.SphereGeometry(.975,72,48),new THREE.MeshPhysicalMaterial({color:0,roughness:.03,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,depthWrite:false}));this.globe.add(cor);
  const lid=()=>{const g=new THREE.Group(),b=matBlue();const o=m(new THREE.SphereGeometry(1,96,40,0,Math.PI*2,0,Math.PI/2),b);const n=m(new THREE.SphereGeometry(.97,72,24,0,Math.PI*2,0,Math.PI/2),phys({color:0x04207a,side:THREE.BackSide}));const e=m(new THREE.TorusGeometry(.985,.016,16,128),b);e.rotation.x=Math.PI/2;g.add(o,n,e);return g};
  this.up=lid();this.dn=lid();this.dn.scale.y=-1;this.add(this.up,this.dn)}
  put({x,y,z=0,r=300,open=0,lx=0,ly=0,p=.42,s=1}){this.position.copy(px(x,y,z));const q=1/Math.sqrt(s);this.scale.set(r*q,r*s,r*q);this.up.rotation.x=-open;this.dn.rotation.x=open*.82;this.globe.rotation.set(ly,lx,0);this.globe.visible=open>.004;this.im.uniforms.p.value=p;return this}}
// ---------- a logo, em 3D ----------
// coordenadas da arte original (1254 px) com origem no centro da marca
export const LO=[655,540],PLAY=[672.5,546];
const cut=(pts,depth,bevel,seg=4,off=-bevel)=>{const sh=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x-LO[0],LO[1]-y)));const g=new THREE.ExtrudeGeometry(sh,{depth:depth-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelOffset:off,bevelSegments:seg});g.translate(0,0,-(depth-2*bevel)/2);g.deleteAttribute('uv');return toCreasedNormals(g,.55)};
export const matSilver=()=>new THREE.MeshPhysicalMaterial({color:0xe9e9ec,metalness:.75,roughness:.34,clearcoat:.5,clearcoatRoughness:.2,envMap:ENV.prata,envMapIntensity:.80});
// bola -> play: a mesma malha muda de forma (esfera -> prisma triangular arredondado)
export class BallPlay extends THREE.Group{constructor(){super();this.mat=matBlue();const P=LG.play.map(([x,y])=>[x-PLAY[0],PLAY[1]-y]);const g0=new THREE.SphereGeometry(1,150,96);g0.deleteAttribute('uv');g0.deleteAttribute('normal');const g=mergeVertices(g0,1e-4);this.p0=g.attributes.position.array.slice();const n=this.p0.length/3;this.p1=new Float32Array(n*3);
   const ray=th=>{const c=Math.cos(th),s=Math.sin(th);let best=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const ex=b[0]-a[0],ey=b[1]-a[1];const den=c*ey-s*ex;if(Math.abs(den)<1e-9)continue;const r=(a[0]*ey-a[1]*ex)/den,u=(a[0]*s-a[1]*c)/den;if(r>0&&u>=-1e-6&&u<=1+1e-6)best=Math.max(best,r)}return best};
   for(let i=0;i<n;i++){const x=this.p0[i*3],y=this.p0[i*3+1],z=this.p0[i*3+2],q=Math.hypot(x,y),R=ray(Math.atan2(y,x)),e=.24;const k=q<1e-6?0:R*q**e/q;this.p1[i*3]=x*k;this.p1[i*3+1]=y*k;this.p1[i*3+2]=Math.sign(z)*Math.abs(z)**e*30}
   this.m=new THREE.Mesh(g,this.mat);this.x=new THREE.Mesh(cut(LG.play,60,7),this.mat);this.x.position.set(LO[0]-PLAY[0],PLAY[1]-LO[1],0);this.add(this.m,this.x);this.m.frustumCulled=this.x.frustumCulled=false;this.k=-1}
  // k 0=bola de raio r, 1=play
  shape(k,r){k=clamp(k);this.x.visible=k>=1;this.m.visible=k<1;const key=k+'_'+r;if(k<1&&key!=this.k){this.k=key;const a=this.m.geometry.attributes.position,A=a.array;for(let i=0;i<A.length;i++)A[i]=lerp(this.p0[i]*r,this.p1[i],k);a.needsUpdate=true;this.m.geometry.computeVertexNormals();this.m.geometry.computeBoundingSphere()}return this}}
export class LogoMark extends THREE.Group{constructor(){super();const sv=matSilver(),pr=matBlue();const m=(g,mt)=>{const q=new THREE.Mesh(g,mt);q.frustumCulled=false;const h=new THREE.Group();h.add(q);this.add(h);return h};
  this.topo=m(cut(LG.topo,74,5.5,5),sv);this.haste=m(cut(LG.haste,74,5.5,5),sv);this.orb=m(cut(LG.orbita,26,2.2,3,-.6),pr);this.rab=m(cut(LG.rabisco,26,2.2,3,-.6),pr);
  this.play=new BallPlay();this.add(this.play);
  // riscos de velocidade: [y0,y1,cauda,direita em cima,direita embaixo]
  this.st=[[465,487,352,531,522],[516,541,262,506,497],[576,601,380,485,474],[628,649,262,441,426]].map(([y0,y1,x0,xa,xb])=>{const w=xa-x0,h=y1-y0;const t=canvasTex(w+4,h+4,g=>{const q=g.createLinearGradient(2,0,w+2,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.42,'rgba(255,255,255,.72)');q.addColorStop(1,'#fff');g.fillStyle=q;g.beginPath();g.moveTo(2,2);g.lineTo(w+2,2);g.lineTo(w+2-(xa-xb),h+2);g.lineTo(2,h+2);g.fill()},3);t.premultiplyAlpha=false;
    const g=new THREE.PlaneGeometry(w+4,h+4);g.translate(-(w+4)/2,0,0);const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,color:0x0050dc,transparent:true,depthWrite:false,side:THREE.DoubleSide}));q.home=[xa+2-LO[0],LO[1]-(y0+y1)/2];q.frustumCulled=false;this.add(q);return q})}
  // t0 = encaixe (batida). Cada peca chega por um arco proprio e em tempos sobrepostos.
  anim(t,t0,r0=66,{far=1}={}){const arc=(h,t1,d,from,rot,bend)=>{const p=prog(t,t1-d,t1),e=E.inOut(p)*.35+E.quadIn(p)*.65,q=1-e;const hit=wobs(t,t1,4.6,8);h.position.set((from[0]*q+bend[0]*Math.sin(e*Math.PI))*far,(from[1]*q+bend[1]*Math.sin(e*Math.PI))*far,from[2]*q);h.rotation.set(rot[0]*q,rot[1]*q,rot[2]*q);h.scale.setScalar(Math.max(.001,E.out(clamp(p*3.2))));h.visible=p>0;return hit};
    const a=arc(this.topo,t0,.40,[760,520,900],[-1.5,2.4,-1.2],[120,420]),b=arc(this.haste,t0+.05,.40,[-700,-560,700],[1.4,-2.6,1.6],[-260,-160]);
    this.topo.position.x+=-11*a;this.topo.position.y+=9*a;this.haste.position.x+=12*b;
    const orb=(h,t1,d,a0,z)=>{const p=prog(t,t1,t1+d),e=E.out(p);h.visible=p>0;h.rotation.set((1-e)*.9,0,a0*(1-e));h.scale.setScalar(lerp(.55,1,E.back(p)));h.position.z=z};
    orb(this.orb,t0+.02,.62,-3.6,-34);orb(this.rab,t0+.08,.62,-3.0,-34);
    this.st.forEach((q,i)=>{const s0=t0+.07+i*.045,p=prog(t,s0,s0+.42),e=E.out(p),ov=Math.sin(Math.min(1,p)*Math.PI)*.9*(1-p);q.visible=p>0;q.position.set(q.home[0]-(1-e)*620*far,q.home[1],-8);q.scale.set(1+ov*1.6,1-ov*.25,1);q.material.opacity=clamp(p*4)});
    const k=prog(t,t0-.05,t0+.11),kk=E.soft(k);this.play.shape(kk,r0);this.play.position.set(PLAY[0]-LO[0],LO[1]-PLAY[1],lerp(0,6,kk));this.play.rotation.set(0,(1-kk)*-1.2+.35*wobs(t,t0+.1,2.6,5),0);const s=1+.55*Math.sin(clamp((t-t0+.03)/.42)*Math.PI)*(1-clamp((t-t0+.03)/.42));this.play.scale.setScalar(s);
    const z=wobs(t,t0,3.8,7)*.055;this.scale.set(1+z,1-z,1);return this}}
// lata
export class Can extends THREE.Group{constructor(label){super();const r=170,h=640,P=[[0,-h/2],[118,-h/2],[126,-h/2+14],[r-6,-h/2+58],[r,-h/2+74],[r,h/2-92],[r-5,h/2-74],[136,h/2-22],[134,h/2-10],[140,h/2-4],[140,h/2+5],[132,h/2+7],[126,h/2-8],[0,h/2-14]].map(p=>new THREE.Vector2(...p));
  const metal=new THREE.MeshPhysicalMaterial({color:0xcfd8e6,metalness:1,roughness:.24});const b=new THREE.Mesh(new THREE.LatheGeometry(P,96),metal);
  const t=canvasTex(1068,470,label,1.4);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=false;t.wrapS=THREE.RepeatWrapping;
  const l=new THREE.Mesh(new THREE.CylinderGeometry(r+.8,r+.8,h-168,96,1,true),new THREE.MeshPhysicalMaterial({map:t,roughness:.3,metalness:.35,clearcoat:1,clearcoatRoughness:.08}));l.position.y=-9;
  const tab=new THREE.Mesh(extrude(rrect(46,92,22),8,2,3),metal);tab.rotation.x=-Math.PI/2;tab.position.set(0,h/2-2,14);this.add(b,l,tab);this.traverse(o=>o.frustumCulled=false)}
  put({x,y,z=0,s=1,rx=0,ry=0,r=0,sy=1}){this.position.copy(px(x,y,z));const q=1/Math.sqrt(sy);this.scale.set(s*q,s*sy,s*q);this.rotation.set(rx,ry,-r,'ZXY');return this}}
// fita que se desenha (trim path)
export class Ribbon extends THREE.Mesh{constructor(pts,w,color,o={}){const n=pts.length,v=[],ix=[];for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;for(const s of[-1,1])v.push(pts[i][0]-dy*w/2*s-W/2,H/2-(pts[i][1]+dx*w/2*s),0);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);const c=new THREE.Color(color).convertSRGBToLinear?new THREE.Color(color):color;super(g,new THREE.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,opacity:o.a??1}));this.n=n-1;this.renderOrder=o.order??0;this.frustumCulled=false}
  colors(f){const n=this.n+1,c=[];for(let i=0;i<n;i++){const k=new THREE.Color().setRGB(...f(i/(n-1))).convertSRGBToLinear();c.push(k.r,k.g,k.b,k.r,k.g,k.b)}this.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));this.material.vertexColors=true;this.material.color.set(0xffffff);return this}
  trim(a,b){const s=Math.floor(clamp(a)*this.n),e=Math.ceil(clamp(b)*this.n);this.geometry.setDrawRange(s*6,Math.max(0,e-s)*6);this.visible=e>s;return this}}
// onda de choque + particulas
let ringT,dotT;
export class Burst extends THREE.Group{constructor(n=34,seed=1,o={}){super();this.o={tilt:1.12,R:560,col:[.45,.75,1],...o};
  ringT=ringT||canvasTex(512,512,(g)=>{g.strokeStyle='#fff';g.lineWidth=3.2;g.beginPath();g.arc(256,256,250,0,7);g.stroke();const q=g.createRadialGradient(256,256,170,256,256,250);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(255,255,255,.10)');g.fillStyle=q;g.beginPath();g.arc(256,256,250,0,7);g.fill()},2);
  dotT=dotT||canvasTex(24,64,(g)=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,'#fff');g.fillStyle=q;g.beginPath();g.roundRect(8,2,8,60,4);g.fill()},2);
  this.rings=[0,1,2].map(i=>{const s=new Sprite(ringT,2,2,{mono:1});this.add(s);return s});this.ps=[...Array(n)].map((_,i)=>{const s=new Sprite(dotT,24,64,{mono:1});s.a0=rnd(i+seed)*6.283;s.v=.35+rnd(i*3+seed)*.9;s.q=.5+rnd(i*7+seed)*.9;s.up=(rnd(i*5+seed)-.35)*1.2;this.add(s);return s})}
  at(t,t0,x,y){const T=t-t0;this.visible=T>0&&T<1.5;if(!this.visible)return;const {R,tilt,col}=this.o;
   this.rings.forEach((s,i)=>{const p=clamp((T-i*.07)/(1-i*.12)),e=E.out(p);const r=R*(1.05-i*.27)*e;s.set({x,y,s:r,rx:-tilt,a:(1-p)**1.5*.85*(p>0)});s.tint(col)});
   this.ps.forEach(s=>{const p=clamp(T/(.75*s.q+.35)),e=E.out(p);const d=R*s.v*e+20;const cx=Math.cos(s.a0),sy=Math.sin(s.a0);const X=x+cx*d,Y=y+sy*d*Math.cos(tilt)*1.25-s.up*150*e+T*T*60;const a=Math.atan2(sy*Math.cos(tilt)*1.25*s.v-s.up*.25,cx*s.v);s.set({x:X,y:Y,r:a-Math.PI/2+Math.PI,sx:.55*(1-p*.6),sy:.25+1.1*(1-e),a:(1-p)**1.2});s.tint(mix3([1,1,1],col,rnd(s.a0)))})}}
export {phys};
