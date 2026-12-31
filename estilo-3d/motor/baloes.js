import * as THREE from 'three';
import Delaunator from 'delaunator';
import {contours} from 'd3-contour';
import {sorte,prende} from './util.js';
import {material} from './materiais.js';
// ---------- látex ----------
export function geoLatex(seg=48,an=36){const p=[];for(let i=0;i<=an;i++){const a=Math.PI*i/an,b=Math.max(0,-Math.cos(a)),k=b*b*(3-2*b);p.push([Math.sin(a)*(1-.10*k),Math.cos(a)*(1+.30*k)])}
 const pts=p.slice(0,-2).map(([x,y])=>new THREE.Vector2(Math.max(x,1e-4),y));pts.push(new THREE.Vector2(.066,-1.302),new THREE.Vector2(.046,-1.325),new THREE.Vector2(.062,-1.345),new THREE.Vector2(.058,-1.365),new THREE.Vector2(.105,-1.41),new THREE.Vector2(.098,-1.418),new THREE.Vector2(.0001,-1.38));
 pts.reverse();return new THREE.LatheGeometry(pts,seg)}
// ---------- metalizado: infla qualquer desenho 2D (número, letra, estrela, coração) ----------
export function inflar(desenha,{w=420,h=560,gordo=.86,rugas=.16,semente=1,cel=2.6}={}){
 const pad=6,W=Math.ceil(w/cel)+pad*2,H=Math.ceil(h/cel)+pad*2,S=4,cv=new OffscreenCanvas(W*S,H*S),c=cv.getContext('2d',{willReadFrequently:true});
 c.translate(W*S/2,H*S/2);c.scale(S/cel,S/cel);c.fillStyle=c.strokeStyle='#fff';c.lineJoin='round';desenha(c);
 const px=c.getImageData(0,0,W*S,H*S).data,m=new Float32Array(W*H);for(let y=0;y<H*S;y++)for(let x=0;x<W*S;x++)m[(y/S|0)*W+(x/S|0)]+=px[(y*W*S+x)*4+3]/255/S/S;
 // a pressão do gás: equação de Poisson dentro do desenho dá a barriga natural do balão
 const u=new Float32Array(W*H);for(let k=0;k<420;k++)for(let y=1;y<H-1;y++)for(let x=1+((y+k)&1);x<W-1;x+=2){const i=y*W+x,q=(1-m[i])*3;const n=(u[i-1]+u[i+1]+u[i-W]+u[i+W]+m[i])/(4+q);u[i]+=1.86*(n-u[i])}
 const u0=1.1,anel=contours().size([W,H]).thresholds([u0]).smooth(true)(u)[0].coordinates.flat();
 // contorno em passos iguais
 const C=[];for(const a of anel){let L=0;const ac=[0];for(let i=1;i<a.length;i++)ac.push(L+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));if(L<8)continue;const n=Math.max(12,Math.round(L/1.25)),r=[];let k=0;for(let i=0;i<n;i++){const s=L*i/n;while(ac[k+1]<s)k++;const f=(s-ac[k])/(ac[k+1]-ac[k]||1);r.push([a[k][0]+(a[k+1][0]-a[k][0])*f-.5,a[k][1]+(a[k+1][1]-a[k][1])*f-.5,s,L])}C.push(r)}
 const R=sorte(semente*91),Rn=[...Array(4)].map(()=>[R()*6.28,R()*6.28,R()*6.28]);
 const ruga=(s,L)=>{let v=0;for(let i=0;i<4;i++){const k=Math.round(L/[7,11,17,4.6][i]);v+=Math.sin(s/L*6.2832*k+Rn[i][0]+1.7*Math.sin(s/L*6.2832*3+Rn[i][1]))*[.8,.7,.5,.35][i]}return -Math.pow(Math.abs(v)/1.6,.7)+.5};
 // rugas de costura: partem da borda para dentro
 const U=new Float32Array(W*H);const todos=C.flat();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(u[i]<u0*.3)continue;let md=1e9,b=null;for(const q of todos){const d=(q[0]-x)**2+(q[1]-y)**2;if(d<md){md=d;b=q}}const d=Math.sqrt(md),al=Math.sqrt(2*u[i]);U[i]=(u[i]-u0)*(1+rugas*2.6*ruga(b[2],b[3])*Math.exp(-((d/(al*.55+3))**2))*Math.min(1,d/1.5))}
 const am=(F,x,y)=>{x=prende(x,1,W-2.01);y=prende(y,1,H-2.01);const a=x|0,b=y|0,fx=x-a,fy=y-b,i=b*W+a;return(F[i]*(1-fx)+F[i+1]*fx)*(1-fy)+(F[i+W]*(1-fx)+F[i+W+1]*fx)*fy};
 const gr=(F,x,y)=>[(am(F,x+.7,y)-am(F,x-.7,y))/1.4,(am(F,x,y+.7)-am(F,x,y-.7))/1.4];
 const P=[];const bordas=[];for(const r of C){const ini=P.length;for(const [x,y] of r){const g=gr(u,x,y),l=Math.hypot(...g)||1;P.push([x,y,1,-g[0]/l,-g[1]/l])}bordas.push([ini,r.length]);for(const d of[.5,1.4,2.8,4.6])r.forEach(([x,y],i)=>{if(d>2&&i&1)return;const g=gr(u,x,y),l=Math.hypot(...g)||1,X=x+g[0]/l*d,Y=y+g[1]/l*d;let ok=1;if(am(u,X,Y)>u0+.05*d&&ok)P.push([X,Y,0])})}
 for(let y=2;y<H-2;y+=2)for(let x=2+(y%4?1:0);x<W-2;x+=2){if(u[y*W+x]<u0+7)continue;let md=1e9;for(const q of todos)md=Math.min(md,(q[0]-x)**2+(q[1]-y)**2);if(md>6*6)P.push([x,y,0])}
 const T=new Delaunator(Float64Array.from(P.flatMap(p=>[p[0],p[1]]))).triangles,ps=[],ns=[],ix=[],n=P.length;
 for(const lado of[1,-1])for(const p of P){const v=p[2]?0:Math.max(0,am(U,p[0],p[1])),g=p[2]?gr(u,p[0],p[1]):gr(U,p[0],p[1]),z=Math.sqrt(2*v)*gordo;ps.push((p[0]-W/2+.5)*cel,-(p[1]-H/2+.5)*cel,lado*z*cel);const N=[-g[0]*gordo,g[1]*gordo,lado*Math.sqrt(2*v)],l=Math.hypot(...N)||1;ns.push(N[0]/l,N[1]/l,N[2]/l)}
 for(let i=0;i<T.length;i+=3){const[a,b,c]=[T[i],T[i+1],T[i+2]];const x=(P[a][0]+P[b][0]+P[c][0])/3,y=(P[a][1]+P[b][1]+P[c][1])/3;if(am(u,x,y)<u0)continue;const s=(P[b][0]-P[a][0])*(P[c][1]-P[a][1])-(P[b][1]-P[a][1])*(P[c][0]-P[a][0])>0;if(s)ix.push(a,c,b,a+n,b+n,c+n);else ix.push(a,b,c,a+n,c+n,b+n)}
 // aba da costura
 for(const[ini,q]of bordas){const k=ps.length/3;for(let i=0;i<q;i++){const p=P[ini+i],o=2.1;for(const e of[0,o]){const zz=e?Math.sin(i*1.9)*.5:0;ps.push((p[0]+p[3]*e-W/2+.5)*cel,-(p[1]+p[4]*e-H/2+.5)*cel,zz*cel*.4);const nn=[Math.sin(i*1.9)*.35,Math.cos(i*1.3)*.25,1],l=Math.hypot(...nn);ns.push(...nn.map(v=>v/l))}}for(let i=0;i<q;i++){const a=k+i*2,b=k+((i+1)%q)*2;ix.push(a,b,a+1,b,b+1,a+1)}}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(ps.length/3*2),2));g.setIndex(ix);g.computeBoundingSphere();return g}
export const desenhos={
 estrela:(r)=>c=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.52:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q+r*.05)}c.closePath();c.lineWidth=r*.16;c.fill();c.stroke()},
 coracao:(r)=>c=>{c.beginPath();c.moveTo(0,r*.88);c.bezierCurveTo(-r*1.5,-r*.05,-r*.92,-r*1.12,0,-r*.42);c.bezierCurveTo(r*.92,-r*1.12,r*1.5,-r*.05,0,r*.88);c.lineWidth=r*.06;c.fill();c.stroke()},
 texto:(s,tam)=>c=>{c.font=`800 ${tam}px Forte`;c.textAlign='center';c.textBaseline='alphabetic';const m=c.measureText(s);c.lineWidth=tam*.055;const y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;c.fillText(s,0,y);c.strokeText(s,0,y)}};
// ---------- cachos: arco, coluna, guirlanda ----------
// Junta os balões numa malha só e grava em cada ponto a sombra que os vizinhos fazem.
export function cacho(lista,luz,{seg=26,an=18}={}){const base=new THREE.SphereGeometry(1,seg,an),bp=base.attributes.position.array,bn=base.attributes.normal.array,bi=base.index.array,nv=bp.length/3,n=lista.length;
 const pos=new Float32Array(nv*n*3),nor=new Float32Array(nv*n*3),cor=new Float32Array(nv*n*3),cen=new Float32Array(nv*n*3),lz=new Float32Array(nv*n*3),ord=new Float32Array(nv*n),ix=new Uint32Array(bi.length*n);
 const sol=new THREE.Vector3(-.55,.68,.62).normalize(),q=new THREE.Quaternion,cima=new THREE.Vector3(0,1,0),v=new THREE.Vector3,N=new THREE.Vector3;
 lista.forEach((b,i)=>{const r=b.r,viz=lista.filter(o=>o!==b&&Math.hypot(o.p[0]-b.p[0],o.p[1]-b.p[1],o.p[2]-b.p[2])<(o.r+r)*1.9);q.setFromUnitVectors(cima,new THREE.Vector3(...(b.eixo||[0,1,0])).normalize());
  for(let k=0;k<nv;k++){const y=bp[k*3+1],al=1.06+(y<0?.05*y*y:0);v.set(bp[k*3],y*al,bp[k*3+2]).applyQuaternion(q);N.set(bn[k*3],bn[k*3+1]/al,bn[k*3+2]).normalize().applyQuaternion(q);const j=(i*nv+k)*3,X=b.p[0]+v.x*r,Y=b.p[1]+v.y*r,Z=b.p[2]+v.z*r;
   pos[j]=X;pos[j+1]=Y;pos[j+2]=Z;nor[j]=N.x;nor[j+1]=N.y;nor[j+2]=N.z;cor.set(b.cor,j);cen.set(b.p,j);ord[i*nv+k]=b.ordem??i/n;let ao=1,so=1;
   for(const o of viz){const dx=o.p[0]-X,dy=o.p[1]-Y,dz=o.p[2]-Z,d=Math.hypot(dx,dy,dz),nl=(N.x*dx+N.y*dy+N.z*dz)/d,h=Math.max(1,d/o.r),h2=h*h;let oc=Math.max(0,nl)/h2;if(1-h2*nl*nl>0)oc=Math.pow(prende(.5*(nl*h+1)/h2),1.5);ao*=1-.92*Math.min(1,oc);
    const bb=dx*sol.x+dy*sol.y+dz*sol.z;if(bb>0){const pe=Math.sqrt(Math.max(0,d*d-bb*bb));so*=1-.85*prende(1-(pe-o.r*.72)/(o.r*.45))}}
   lz[j]=ao;lz[j+1]=so;lz[j+2]=b.metal||0}
  for(let k=0;k<bi.length;k++)ix[i*bi.length+k]=bi[k]+i*nv});
 const g=new THREE.BufferGeometry;const at=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));at('position',pos,3);at('normal',nor,3);at('aCor',cor,3);at('aCentro',cen,3);at('aLuz',lz,3);at('aOrdem',ord,1);at('uv',new Float32Array(nv*n*2),2);g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();
 return new THREE.Mesh(g,material(luz,{cacho:true,fosco:.02}))}
// empurra balões que se atravessam, como numa montagem de verdade
export function acomoda(l,it=60,folga=.84){for(let k=0;k<it;k++){for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],d=[0,1,2].map(q=>b.p[q]-a.p[q]),D=Math.hypot(...d)||1,m=(a.r+b.r)*folga;if(D<m){const e=(m-D)/D*.5,ka=b.r/(a.r+b.r)*2*e,kb=a.r/(a.r+b.r)*2*e;for(let q=0;q<3;q++){a.p[q]-=d[q]*ka;b.p[q]+=d[q]*kb}}}for(const a of l)for(let q=0;q<3;q++)a.p[q]+=(a.o[q]-a.p[q])*.06}return l}
const escolhe=(R,cs)=>{let s=R()*cs.reduce((a,c)=>a+c.peso,0);for(const c of cs)if((s-=c.peso)<0)return c;return cs[0]};
// guirlanda orgânica ao longo de um caminho f(0..1) → [x,y]
export function guirlanda(f,{passos=26,grosso=74,cores,semente=3,miudos=40}){const R=sorte(semente),l=[];
 for(let i=0;i<passos;i++){const s=(i+.5)/passos,[x,y]=f(s),[x2,y2]=f(Math.min(1,s+.01)),[x1,y1]=f(Math.max(0,s-.01)),L=Math.hypot(x2-x1,y2-y1)||1,nx=-(y2-y1)/L,ny=(x2-x1)/L,g=R()*6.28;for(let k=0;k<4;k++){const a=g+k*Math.PI/2,r=grosso*(.72+R()*.62),c=escolhe(R,cores),q=r*.82;const p=[x+nx*Math.cos(a)*q,y+ny*Math.cos(a)*q,Math.sin(a)*q];l.push({p:[...p],o:p,r,cor:c.cor,metal:c.metal,ordem:s,eixo:[nx*Math.cos(a),ny*Math.cos(a),Math.sin(a)]})}}
 for(let i=0;i<miudos;i++){const s=R(),[x,y]=f(s),a=R()*6.28,b=R()*2-1,q=grosso*1.75,c=escolhe(R,cores),v=[Math.cos(a)*Math.sqrt(1-b*b),Math.sin(a)*Math.sqrt(1-b*b),Math.abs(b)],p=[x+v[0]*q,y+v[1]*q,v[2]*q];l.push({p:[...p],o:p,r:grosso*(.30+R()*.22),cor:c.cor,metal:c.metal,ordem:prende(s+.06),eixo:v})}
 return acomoda(l)}
export function coluna({andares=11,r=82,cores}){const l=[];for(let i=0;i<andares;i++){const q=1+(i==0?.28:0)+(i==1?.08:0),y=i*r*1.34;for(let k=0;k<4;k++){const a=k*Math.PI/2+i*Math.PI/4+Math.PI/8,c=cores[k%cores.length],R=r*q*1.06;l.push({p:[Math.cos(a)*R,y,Math.sin(a)*R],r:r*q,cor:c.cor,metal:c.metal,ordem:i/andares+.02*k,eixo:[Math.cos(a),0,Math.sin(a)]})}}return l}
export function fio(pts,luz,esp=1.6,cor=[1,.86,.55]){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),24,esp,6),material(luz,{cor,metal:0,fosco:.2,translucido:.2}))}
