import * as THREE from 'three';
import {prende} from './util.js';
export const L=1080,A=1920,D=2600;                 // quadro em px; D = distância da câmera
export const noFundo=z=>(D-z)/D;                    // escala que mantém o tamanho em px numa profundidade z
const TELA=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const passe=(fragmentShader,uniforms,extra={})=>new THREE.ShaderMaterial({vertexShader:TELA,fragmentShader,uniforms,depthTest:false,depthWrite:false,...extra});
// Fundo: pano de cetim com dobras iluminadas e luzes desfocadas de festa
const FUNDO=`varying vec2 vUv;uniform float uT,uFase,uClaro;uniform vec3 eB,eG,eL,cB,cT,cL;uniform vec3 uFoco;
float dobra(vec2 p,float a,float o,float am,float fr,float ph,float k){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p;float y=p.y-o-am*sin(p.x*fr+ph)-am*.35*sin(p.x*fr*2.1+ph*1.6);
 float v=.55+.45*sin(p.x*1.7+ph*.8);return smoothstep(.004,-.010,y)*exp(y*k)*v;}
float hash(float n){return fract(sin(n)*43758.5453);}
void main(){vec2 p=(vUv-.5)*vec2(1.,1.7778);float f=uFase;
 float a=dobra(p,-.62,.34+.05*sin(f*.9),.10,2.6,f*1.3+.4,3.4),b=dobra(p,.38,-.02,.12,2.2,f*1.1+2.6,4.2),c=dobra(p,-.18,-.46+.03*sin(f),.09,3.0,-f*1.4+1.2,3.0),d=dobra(p,1.02,.30,.13,1.9,f*.8+4.,5.);
 float foco=exp(-dot((p-uFoco.xy)*vec2(1.25,1.),(p-uFoco.xy)*vec2(1.25,1.))*5.5)*uFoco.z;
 vec3 esc=eB*(1.-.55*smoothstep(.2,1.05,length(p)))+eG*(a*.42+b*.30+c*.55+d*.20)+eL*pow(max(max(a,c),b),5.)*.20+eG*foco*.55;
 float luz=a*.55+b*.45+c*.75+d*.35;vec3 cla=mix(cB,cT,clamp(luz,0.,.95));cla=mix(cla,cL,pow(max(max(a,c),b),7.)*.55);cla=mix(cla,vec3(1.),foco*.5);
 for(int i=0;i<13;i++){float n=float(i)+1.;vec2 q=vec2(hash(n)-.5,hash(n*3.7)-.5)*vec2(1.2,2.0);q.y=mod(q.y+uT*(.012+.02*hash(n*7.))+f*.10*hash(n*2.)+1.05,2.1)-1.05;q.x+=.02*sin(uT*.6+n);
  float r=mix(.006,.055,pow(hash(n*5.3),2.2));float dd=length(p-q);float m=smoothstep(r,r*.86,dd)*(.55+.45*smoothstep(r*.6,r,dd));float tw=.6+.4*sin(uT*(1.+hash(n))*1.7+n*4.);
  esc+=mix(eL,eG*1.6,hash(n*9.))*m*tw*mix(.42,.055,smoothstep(.006,.05,r));cla=mix(cla,vec3(1.),m*tw*.34);}
 gl_FragColor=vec4(mix(esc,cla,uClaro)+(eG*1.3-.12)*uClaro*(1.-uClaro),1.);}`;
export class Palco{
 constructor(canvas,tema,escala=1){this.w=Math.round(L*escala/2)*2;this.h=Math.round(A*escala/2)*2;
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setPixelRatio(1);r.setSize(this.w,this.h,false);r.outputColorSpace=THREE.LinearSRGBColorSpace;r.autoClear=false;
  this.cena=new THREE.Scene;this.cam=new THREE.PerspectiveCamera(2*Math.atan(A/2/D)*180/Math.PI,L/A,300,9000);this.cam.position.z=D;
  const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
  this.sub=rt(this.w,this.h,{depthBuffer:true,type:THREE.UnsignedByteType});this.soma=rt(this.w,this.h);this.bg=rt(this.w,this.h);this.b=[4,8,16].flatMap(k=>[rt(this.w/k|0,this.h/k|0),rt(this.w/k|0,this.h/k|0)]);
  this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs=new THREE.Scene;this.qs.add(this.q);this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const v=c=>({value:new THREE.Vector3(...c)});
  this.mF=passe(FUNDO,{uT:{value:0},uFase:{value:0},uClaro:{value:0},uFoco:v([0,0,.6]),eB:v(tema.escuro.fundo),eG:v(tema.escuro.brilho),eL:v(tema.escuro.luz),cB:v(tema.claro.fundo),cT:v(tema.claro.tom),cL:v(tema.claro.luz)});
  this.mC=passe(`varying vec2 vUv;uniform sampler2D m;uniform float g;void main(){gl_FragColor=vec4(texture2D(m,vUv).rgb*g,1.);}`,{m:{value:null},g:{value:1}},{blending:THREE.NoBlending});
  this.mS=passe(this.mC.fragmentShader,{m:{value:null},g:{value:1}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
  this.mB=passe(`varying vec2 vUv;uniform sampler2D m;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-5;i<=5;i++){float w=exp(-float(i*i)/9.);vec3 x=texture2D(m,vUv+d*float(i)).rgb;c+=w*max(x-k,0.)/(1.-k);s+=w;}gl_FragColor=vec4(c/s,1.);}`,{m:{value:null},d:{value:new THREE.Vector2},k:{value:0}},{blending:THREE.NoBlending});
  // acabamento: brilho, clarão de corte, vinheta e granulado fino (evita faixas no degradê)
  this.mZ=passe(`varying vec2 vUv;uniform sampler2D m,b0,b1,b2;uniform float uBloom,uN,uClaro,uVeu;uniform vec3 uCorVeu;uniform vec4 uOnda;
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){vec3 c=texture2D(m,vUv).rgb;vec3 b=texture2D(b0,vUv).rgb*.5+texture2D(b1,vUv).rgb*.6+texture2D(b2,vUv).rgb*.7;c=c+b*uBloom*(1.-c*.7);
   c=mix(c,uCorVeu,uVeu);vec2 p=(vUv-.5)*vec2(1.,1.35);c*=1.-mix(.34,.07,uClaro)*smoothstep(.35,.95,length(p));
   vec2 g=gl_FragCoord.xy;c+=((h(g+uN*17.13)+h(g*1.3+uN*9.7))-1.)*(mix(.016,.010,uClaro));gl_FragColor=vec4(c,1.);}`,
   {m:{value:this.soma.texture},b0:{value:this.b[0].texture},b1:{value:this.b[2].texture},b2:{value:this.b[4].texture},uBloom:{value:.5},uN:{value:0},uClaro:{value:0},uVeu:{value:0},uCorVeu:v([1,1,1]),uOnda:{value:new THREE.Vector4}},{blending:THREE.NoBlending});}
 passa(m,rt){this.q.material=m;this.r.setRenderTarget(rt);this.r.render(this.qs,this.qc)}
 pontos(){const o=[],v=new THREE.Vector3;this.cena.updateMatrixWorld();this.cam.updateMatrixWorld();this.cena.traverseVisible(m=>{if(!m.isMesh||m.isInstancedMesh)return;if(m.material.uniforms?.uAlfa?.value<.02)return;const g=m.geometry;g.boundingSphere||g.computeBoundingSphere();const {center:c,radius:r}=g.boundingSphere,rr=r*.7;
  for(const [x,y,z] of [[-rr,-rr,0],[rr,-rr,0],[0,rr,0],[0,0,rr]]){v.set(c.x+x,c.y+y,c.z+z).applyMatrix4(m.matrixWorld).project(this.cam);o.push(v.x*L/2,v.y*A/2)}});return o}
 // Cada quadro é a média de vários instantes (obturador aberto): daí vem o borrão de movimento.
 quadro(n,fps,anima,{obturador=.75,min=5,max=20,extra=0}={}){const t=n/fps,j=obturador/fps;
  const est=anima(t);const a0=(anima(t-j/2),this.pontos()),a1=(anima(t+j/2),this.pontos());let mv=0;if(a0.length==a1.length)for(let i=0;i<a0.length;i+=2){if(Math.abs(a0[i])>L*1.1||Math.abs(a0[i+1])>A*1.1)continue;mv=Math.max(mv,Math.hypot(a0[i]-a1[i],a0[i+1]-a1[i+1]))}else mv=60;
  const N=Math.round(prende(mv/9+extra+est.amostras,min,max)),r=this.r;
  const f=this.mF.uniforms;f.uT.value=t;f.uFase.value=est.fase;f.uClaro.value=est.claro;f.uFoco.value.set(...est.foco);this.passa(this.mF,this.bg);
  r.setRenderTarget(this.soma);r.setClearColor(0,1);r.clear();
  for(let i=0;i<N;i++){anima(t+((i+.5)/N-.5)*j);const jx=((i+.5)*.7548776662)%1-.5,jy=((i+.5)*.5698402910)%1-.5;this.cam.setViewOffset(this.w,this.h,jx,jy,this.w,this.h);
   this.mC.uniforms.m.value=this.bg.texture;r.setRenderTarget(this.sub);r.clearDepth();this.passa(this.mC,this.sub);r.render(this.cena,this.cam);
   this.mS.uniforms.m.value=this.sub.texture;this.mS.uniforms.g.value=1/N;this.passa(this.mS,this.soma)}
  this.cam.clearViewOffset();
  let src=this.soma;for(let i=0;i<3;i++){const [a,b]=[this.b[i*2+1],this.b[i*2]],u=this.mB.uniforms;u.k.value=i?0:.74;u.m.value=src.texture;u.d.value.set(1.2/a.width,0);this.passa(this.mB,a);u.k.value=0;u.m.value=a.texture;u.d.value.set(0,1.2/a.height);this.passa(this.mB,b);src=b}
  const z=this.mZ.uniforms;z.uBloom.value=.34*(1-est.claro*.95);z.uN.value=n%97;z.uClaro.value=est.claro;z.uVeu.value=est.veu;z.uCorVeu.value.set(...est.corVeu);this.passa(this.mZ,null);return N}
}
