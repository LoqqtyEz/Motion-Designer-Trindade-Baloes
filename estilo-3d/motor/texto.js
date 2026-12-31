import * as THREE from 'three';
import {A,L,noFundo} from './palco.js';
import {materialCamada,textura} from './materiais.js';
import {prog,prende,mix,sai5,sai3,expo,entra3,misturaCor} from './util.js';
// Texto cinético: cada letra é uma peça solta, com desfoque, cor e tempo próprios.
// Marcação no roteiro: *palavra* = destaque em serifa itálica · | = quebra de linha
export const FONTES={forte:t=>`800 ${t}px Forte`,serifa:t=>`italic 500 ${t}px Serifa`};
const APERTO={forte:-.028,serifa:-.035},Q=1.3,guarda=new Map,plano=new THREE.PlaneGeometry(1,1);
const regua=new OffscreenCanvas(8,8).getContext('2d');
const poe=(c,estilo,tam)=>{c.font=FONTES[estilo](tam);c.letterSpacing='0px';c.fontKerning='normal'};
export function largura(s,estilo,tam){poe(regua,estilo,tam);regua.letterSpacing=`${APERTO[estilo]*tam}px`;const w=regua.measureText(s).width;regua.letterSpacing='0px';return w}
function glifo(ch,estilo,tam,contorno){const k=[ch,estilo,tam|0,contorno].join();if(guarda.has(k))return guarda.get(k);const t=tam*Q,m=Math.max(46,tam*.34)*Q;poe(regua,estilo,t);const x=regua.measureText(ch),l=x.actualBoundingBoxLeft,r=x.actualBoundingBoxRight,a=x.actualBoundingBoxAscent,d=x.actualBoundingBoxDescent;
 const W=Math.ceil(l+r+2*m),H=Math.ceil(a+d+2*m),cv=new OffscreenCanvas(W,H),c=cv.getContext('2d');poe(c,estilo,t);if(contorno){c.lineWidth=2*Math.max(3,tam*.0105)*Q;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(ch,m+l,m+a);c.globalCompositeOperation='destination-out';c.fillText(ch,m+l,m+a)}else{c.fillStyle='#fff';c.fillText(ch,m+l,m+a)}
 const g={mapa:textura(cv),w:W/Q,h:H/Q,cx:(r-l)/2/Q,cy:(a-d)/2/Q};guarda.set(k,g);return g}
export function lerMarcacao(s){const linhas=s.split('|').map(l=>{const o=[];let serifa=false;for(let p of l.trim().split(/\s+/)){if(p[0]=='*'){serifa=true;p=p.slice(1)}const fim=p.endsWith('*');if(fim)p=p.slice(0,-1);o.push({s:p,estilo:serifa?'serifa':'forte'});if(fim)serifa=false}return o});return linhas}
export class Texto{
 // linhas: [{palavras:[{s,estilo,t}],tam,y}] · cores {base,destaque} · z<0 = atrás dos objetos
 constructor(pai,linhas,{base,destaque,z=0,contorno=null,max=960,cor,seq=.021,dur=.46,modo='sobe',frente=false}={}){this.g=new THREE.Group;const k=noFundo(z);this.g.position.z=z;this.g.scale.setScalar(k);pai.add(this.g);this.letras=[];this.cores={base,destaque};this.seq=seq;this.dur=dur;this.modo=modo;this.fim=1e9;let n=0;
  for(const ln of linhas){let tam=ln.tam;const mede=T=>ln.palavras.map((p,i)=>{const e=p.estilo=='serifa'?T*(ln.razao||1.14):T;return{...p,tam:e,w:largura(p.s,p.estilo,e),esp:i<ln.palavras.length-1?T*.235:0}});let ps=mede(tam),tot=ps.reduce((a,p)=>a+p.w+p.esp,0);if(tot>max){tam*=max/tot;ps=mede(tam);tot=ps.reduce((a,p)=>a+p.w+p.esp,0)}
   let x=(ln.x??L/2)-tot/2;for(const p of ps){[...p.s].forEach((ch,i)=>{const px=x+largura(p.s.slice(0,i+1),p.estilo,p.tam)-largura(ch,p.estilo,p.tam),fila=[0];if(contorno)fila.push(1);const cam=fila.map(ct=>{const g=glifo(ch,p.estilo,p.tam,ct),m=new THREE.Mesh(plano,materialCamada({mapa:g.mapa,tinta:true,tam:[g.w,g.h],contorno:!!ct,teste:!frente}));m.renderOrder=frente?30:ct?12:10;m.frustumCulled=false;this.g.add(m);return{m,g,ct}});
      this.letras.push({cam,x:px+cam[0].g.cx-L/2,y:A/2-(ln.y-cam[0].g.cy),t:p.t+i*this.seq,estilo:p.estilo,tam:p.tam,i,n:n++,pal:p,cor:p.cor||(p.estilo=='serifa'?destaque:cor||base)})});x+=p.w+p.esp}}
  this.contorno=contorno}
 // mexe(letra) pode devolver {x,y,r,s} para empurrões e batidas
 atualizar(t,{fim=this.fim,mexe,alfa=1,contornoAlfa=.62}={}){for(const l of this.letras){const d=l.estilo=='serifa'?this.dur*1.15:this.dur,p=prog(t,l.t-.06,d),q=sai5(p),o=prende(p*3.2),f=prog(t,fim+l.n*.004,.2),fe=entra3(f);let x=0,y=0,r=0,s=1,b=0;const T=l.tam;
   if(this.modo=='grande'){y=(1-q)*T*(l.i%2?.75:-.55)*.9;r=(1-q)*(l.i%2?-.35:.3);b=(1-expo(p))*T*.10;s=1+(1-q)*.18}
   else if(l.estilo=='serifa'){x=(1-q)*T*.42;y=-(1-q)*T*.10;r=-(1-q)*.10;b=(1-expo(p))*T*.13}
   else{y=-(1-q)*T*.62;r=(1-q)*.16*(l.i%2?1:-1);b=(1-expo(p))*T*.11}
   y+=fe*T*.5;b+=fe*T*.16;const e=mexe?.(l,t)||{};x+=e.x||0;y+=e.y||0;r+=e.r||0;s*=e.s||1;b+=e.b||0;
   const al=o*(1-sai3(f))*alfa,cor=misturaCor(this.cores.destaque,l.cor,sai3(prog(t,l.t+.05,.42)));
   for(const{m,g,ct}of l.cam){m.visible=al>.004;m.position.set(l.x+x,l.y+y,ct?.1:0);m.rotation.z=r;m.scale.set(g.w*s,g.h*s,1);const u=m.material.uniforms;u.uAlfa.value=ct?al*contornoAlfa:al;u.uBorrao.value=b*Q;u.uTam.value.set(g.w*Q,g.h*Q);u.uCor.value.set(...(ct?this.contorno:cor))}}}
}
