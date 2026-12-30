// Aparelhos modelados em 3D (medidas em mm), logo 3D e cursor.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MONO,poly} from './logo.js';
const M=(o)=>new T.MeshPhysicalMaterial(o);
// retangulo com cantos continuos (tipo squircle)
export function rr(w,h,r,cls=T.Shape){
  const s=new cls(),x=w/2,y=h/2,k=r*1.22,c=r*.36;
  s.moveTo(-x+k,-y);s.lineTo(x-k,-y);s.bezierCurveTo(x-c,-y,x,-y+c,x,-y+k);
  s.lineTo(x,y-k);s.bezierCurveTo(x,y-c,x-c,y,x-k,y);s.lineTo(-x+k,y);
  s.bezierCurveTo(-x+c,y,-x,y-c,-x,y-k);s.lineTo(-x,-y+k);s.bezierCurveTo(-x,-y+c,-x+c,-y,-x+k,-y);return s}
const slab=(w,h,r,d,b,seg=5)=>{const g=new T.ExtrudeGeometry(rr(w-2*b,h-2*b,Math.max(.1,r-b)),{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:seg,curveSegments:14});g.translate(0,0,-(d-2*b)/2);return g};
const face=(w,h,r)=>{const g=new T.ShapeGeometry(rr(w,h,r),14),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o};
const cyl=(r,h,seg=40,r2=r)=>{const g=new T.CylinderGeometry(r2,r,h,seg);g.rotateX(Math.PI/2);return g};
export const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
export const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c};
const scr=(t,k=1,env=.14)=>M({color:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:k,roughness:.12,metalness:0,envMapIntensity:env,toneMapped:false});
const PAL={azul:{c:0x24406e,p:0x2b4b80,g:0x35588f},prata:{c:0xc9ced6,p:0xd4d8df,g:0xe3e6ec},preto:{c:0x1c1f25,p:0x23262d,g:0x25282f}};

export function iphone(screenTex,cor='azul'){
  const g=new T.Group(),P=PAL[cor],W=71.9,H=150,D=8.75;
  const ti=M({color:P.c,metalness:1,roughness:.3,envMapIntensity:1.25}),plat=M({color:P.p,metalness:1,roughness:.42,envMapIntensity:1.05});
  g.add(mesh(slab(W,H,12.6,D,1.7,6),ti));
  // frente
  g.add(mesh(face(W-2.6,H-2.6,11.6),M({color:0x030406,roughness:.08,clearcoat:1,envMapIntensity:.6}),0,0,D/2+.02));
  const sm=scr(screenTex);const s=mesh(face(W-5,H-5,10.5),sm,0,0,D/2+.06);g.add(s);
  // botoes
  const bt=(x,y,h)=>g.add(mesh(slab(1.1,h,.5,2.6,.4,2),ti,x,y,0));
  bt(W/2+.15,18,18);bt(W/2+.15,-22,11);bt(-W/2-.15,40,6);bt(-W/2-.15,25,11);bt(-W/2-.15,11,11);
  // antenas
  const an=M({color:0x3a4658,roughness:.6});for(const[x,y]of[[1,58],[-1,58],[1,-58],[-1,-58]])g.add(mesh(new T.BoxGeometry(.5,1.1,5.2),an,x*(W/2-.18),y,0));
  // costas
  const B=new T.Group();B.rotation.y=Math.PI;B.position.z=-D/2;g.add(B);
  B.add(mesh(face(62,91,9),M({color:P.g,metalness:.55,roughness:.44,clearcoat:.45,clearcoatRoughness:.34,envMapIntensity:.85}),0,-23,.05));
  B.add(mesh(slab(W-3.4,40,13,4.2,1.5,6),plat,0,50.6,.3));
  const ring=M({color:P.c,metalness:1,roughness:.18,envMapIntensity:1.5}),blk=M({color:0x04050a,roughness:.22,clearcoat:.2,envMapIntensity:.22}),
    ir=M({color:0x0a1a40,metalness:.7,roughness:.2,envMapIntensity:.4}),hole=new T.MeshBasicMaterial({color:0x010203});
  for(const[x,y]of[[-22.5,59.2],[-22.5,42],[-7.3,50.6]]){
    B.add(mesh(cyl(8.2,2.6),ring,x,y,3));B.add(mesh(cyl(7.2,.3),blk,x,y,4.3));
    B.add(mesh(new T.TorusGeometry(5.2,.28,8,40),ring,x,y,4.46));B.add(mesh(cyl(4.4,.2),ir,x,y,4.5));B.add(mesh(cyl(2.1,.2),hole,x,y,4.62));
    B.add(mesh(cyl(.7,.1,16),new T.MeshBasicMaterial({color:0x9fd0ff}),x-1.6,y+1.8,4.7))}
  B.add(mesh(cyl(3,.4),M({color:0xfff6e0,emissive:0x8a7c60,roughness:.3}),24,59.5,2.5));
  B.add(mesh(cyl(2.7,.4),blk,24,41.6,2.5));B.add(mesh(cyl(.7,.4,14),blk,24,50.6,2.5));
  g.userData={screen:sm,ti,plat,back:B,P,h:H};return g}

function teclado(){return cv(1560,1105,(g,W,H)=>{
  g.fillStyle='#0d0f12';const k=W/312,R=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x*k,y*k,w*k,h*k,r*k);g.fill()};
  R(23,14,266,108,3);
  const rows=[[14,17.4,6.5],[14,17.4,14.5],[14,17.4,14.5],[13,17.4,14.5],[12,17.4,14.5],[0,0,14.5]];let y=16;
  const key=(x,w,h)=>{g.fillStyle='#1b1e23';R(x,y,w,h,1.6);g.fillStyle='#262a30';R(x+.3,y+.3,w-.6,h-.9,1.4);g.fillStyle='#aeb6c2';g.beginPath();g.arc((x+w/2)*k,(y+h/2)*k,1.1*k,0,7);g.fill()};
  rows.forEach(([n,,h],i)=>{const X0=25,X1=287;let ws;
    if(i<5){ws=Array(n).fill(1);if(i==1)ws[n-1]=1.6;if(i==2)ws[0]=1.6;if(i==3){ws[0]=1.9;ws[n-1]=1.9}if(i==4){ws[0]=2.5;ws[n-1]=2.5}}
    else ws=[1,1,1,1.25,5.3,1.25,1,1,1,1];
    const s=ws.reduce((a,b)=>a+b),u=(X1-X0-(ws.length-1)*2.2)/s;let x=X0;ws.forEach(w=>{key(x,w*u,h);x+=w*u+2.2});y+=h+2.4});
  g.fillStyle='rgba(0,0,0,.45)';for(let a=0;a<2;a++)for(let i=0;i<7;i++)for(let j=0;j<44;j++){g.beginPath();g.arc(((a?293:7)+i*1.9)*k,(17+j*2.4)*k,.5*k,0,7);g.fill()}
  g.fillStyle='rgba(255,255,255,.10)';R(83,130,146,84,4);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.roundRect(83*k,130*k,146*k,84*k,4*k);g.stroke();
  g.fillStyle='#0a0b0d';R(140,218,32,3,1.5)})}
export function macbook(screenTex){
  const g=new T.Group(),al=M({color:0x9ea6b2,metalness:1,roughness:.34,envMapIntensity:1.15});
  const base=new T.Group();g.add(base);const W=312,D=221;
  base.add(mesh(slab(W,D,11,11,2.2,5),al));
  base.add(mesh(face(W-3,D-3,10),M({map:tex(teclado()),transparent:true,roughness:.5,metalness:.1,envMapIntensity:.5}),0,0,5.56));
  const lid=new T.Group();lid.position.set(0,D/2-3,5.8);g.add(lid);
  const L=new T.Group();L.position.y=-D/2+2;lid.add(L);
  L.add(mesh(slab(W,D-3,11,4,1.4,4),al,0,0,2.4));
  L.add(mesh(face(W-3,D-6,10),M({color:0x040507,roughness:.1,clearcoat:1,envMapIntensity:.5}),0,0,-(-.36)-.02).rotateX(Math.PI));
  const sm=scr(screenTex,1,.12);L.add(mesh(face(W-9,D-16,7),sm,0,1.5,.3).rotateX(Math.PI));
  // base deitada: x=largura, z=profundidade; tampa gira no eixo x (0=fechado)
  const o=new T.Group();g.rotation.x=-Math.PI/2;o.add(g);
  o.userData={screen:sm,open:d=>lid.rotation.x=-d*Math.PI/180,lid};return o}

export function ipad(screenTex){
  const g=new T.Group(),W=177,H=249,D=5.6,al=M({color:0x868f9c,metalness:1,roughness:.3,envMapIntensity:1.2});
  g.add(mesh(slab(W,H,17,D,1.1,4),al));
  g.add(mesh(face(W-1.6,H-1.6,16.3),M({color:0x030406,roughness:.08,clearcoat:1,envMapIntensity:.5}),0,0,D/2+.02));
  const sm=scr(screenTex);g.add(mesh(face(W-15,H-15,10),sm,0,0,D/2+.08));
  g.userData={screen:sm};return g}
export function pencil(){
  const g=new T.Group(),w=M({color:0xf3f6fa,roughness:.35,clearcoat:.5});
  g.add(mesh(new T.CapsuleGeometry(4.45,150,6,28),w));g.add(mesh(new T.CylinderGeometry(4.45,1.1,16,28),w,0,-82,0));g.add(mesh(new T.SphereGeometry(1.1,14,10),M({color:0xdfe5ec}),0,-90,0));
  g.add(mesh(new T.CylinderGeometry(4.48,4.48,.5,28),M({color:0xaab4c0}),0,-73,0));return g}

export function watch(faceTex,cor=0x2f7fd0){
  const g=new T.Group(),al=M({color:0x2a2e35,metalness:1,roughness:.22,envMapIntensity:1.4}),W=39,H=46,D=9.7;
  g.add(mesh(slab(W,H,11.5,D,3.2,8),al));
  g.add(mesh(slab(W-2.4,H-2.4,10.6,3.4,1.5,6),M({color:0x020305,roughness:.05,clearcoat:1,envMapIntensity:.8}),0,0,D/2-1));
  const sm=scr(faceTex,1.05,.12);g.add(mesh(face(W-6.4,H-6.4,8.6),sm,0,0,D/2+.78));
  const cr=mesh(new T.CylinderGeometry(3.6,3.6,2.6,36),al,W/2+.8,8,.4);cr.rotation.z=Math.PI/2;g.add(cr);
  const c2=mesh(new T.CylinderGeometry(3.7,3.7,.5,36),M({color:0x4db3ff,metalness:.7,roughness:.25}),W/2+1.6,8,.4);c2.rotation.z=Math.PI/2;g.add(c2);
  g.add(mesh(slab(1.2,12,.6,3,.4,2),al,W/2+.1,-7,.2));
  // pulseira: varredura de uma secao arredondada em volta de uma elipse
  const N=90,S=20,pos=[],idx=[],A0=.40,A1=2*Math.PI-.40,ry=33,rz=30,cz=-26.5,sec=[];
  for(let j=0;j<S;j++){const a=j/S*2*Math.PI,c=Math.cos(a),s=Math.sin(a),p=.45;sec.push([Math.sign(c)*Math.abs(c)**.28,Math.sign(s)*Math.abs(s)**p])}
  for(let i=0;i<=N;i++){const a=A0+(A1-A0)*i/N,y=Math.sin(a)*ry*-1*-1,z=cz+Math.cos(a)*rz,ny=Math.sin(a)/ry,nz=Math.cos(a)/rz,nl=Math.hypot(ny,nz),e=Math.min(i,N-i)/N,w=lerp2(12.6,10.6,Math.min(1,e*5)),th=1.35;
    for(const[u,v]of sec)pos.push(u*w,y+ny/nl*v*th,z+nz/nl*v*th)}
  for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S,c=a+S,d=b+S;idx.push(a,b,c,b,d,c)}
  const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setIndex(idx);bg.computeVertexNormals();
  const bm=M({color:cor,roughness:.62,clearcoat:.12,side:T.DoubleSide,envMapIntensity:.9});g.add(new T.Mesh(bg,bm));
  g.userData={screen:sm,band:bm};return g}
const lerp2=(a,b,t)=>a+(b-a)*t;

export function airpods(){
  const g=new T.Group(),w=M({color:0xeef2f7,roughness:.16,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.95});
  g.add(mesh(slab(60.6,45.2,20,21.7,9.5,12),w));
  const seam=new T.Mesh(new T.TorusGeometry(1,.012,6,90),M({color:0x8d99a8,roughness:.5}));seam.rotation.x=Math.PI/2;seam.scale.set(30.2,10.75,30);seam.position.y=8;g.add(seam);
  g.add(mesh(cyl(1,.3,18),new T.MeshBasicMaterial({color:0x7dffb0}),0,1.5,10.85));
  const pod=s=>{const p=new T.Group();const st=mesh(new T.CapsuleGeometry(3,15,6,20),w,0,-9,0);p.add(st);const hd=mesh(new T.SphereGeometry(8,30,22),w,0,2.5,2.4);hd.scale.set(.82,.92,1);p.add(hd);
    const tip=mesh(new T.SphereGeometry(5,24,16),M({color:0xdfe6ee,roughness:.7}),-s*4.5,4.5,8);tip.scale.set(1,1,.9);p.add(tip);p.add(mesh(new T.SphereGeometry(2.6,20,14),M({color:0x12151a,roughness:.4}),s*4.2,6,3));return p};
  const a=pod(1),b=pod(-1);a.position.set(-14,40,0);b.position.set(14,40,0);a.rotation.set(0,.5,.12);b.rotation.set(0,-.5,-.12);g.add(a,b);g.userData={a,b};return g}
export function homepod(){
  const g=new T.Group(),bump=tex(cv(512,256,(c,w,h)=>{c.fillStyle='#777';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){c.fillStyle=((x+y)/8)%2?'#fff':'#111';c.beginPath();c.ellipse(x+4,y+4,3.4,2.2,.7,0,7);c.fill()}}),false);
  bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(2,2);
  const s=mesh(new T.SphereGeometry(49,48,36),M({color:0x1f5fae,roughness:.85,bumpMap:bump,bumpScale:2.2}));s.scale.y=.86;g.add(s);
  const d=mesh(new T.CylinderGeometry(27,27,2,44),M({color:0x0a0c10,roughness:.06,clearcoat:1}),0,36,0);g.add(d);
  const gl=mesh(new T.CircleGeometry(15,40),new T.MeshBasicMaterial({map:tex(cv(256,256,(c)=>{const r=c.createRadialGradient(128,128,4,128,128,126);r.addColorStop(0,'#fff');r.addColorStop(.3,'#8fd4ff');r.addColorStop(.65,'#3b7dff');r.addColorStop(1,'rgba(40,60,200,0)');c.fillStyle=r;c.fillRect(0,0,256,256)})),transparent:true}),0,37.2,0);gl.rotation.x=-Math.PI/2;g.add(gl);return g}

// monograma da ByMac em 3D, com o degrade da logo
export function mono3d(depth=11){
  const s=new T.Shape(),cx=135.5,cy=114.3;poly({moveTo:(...a)=>s.moveTo(...a),lineTo:(...a)=>s.lineTo(...a),quadraticCurveTo:(...a)=>s.quadraticCurveTo(...a),closePath(){}},MONO,(x,y)=>[x-cx,cy-y]);
  const g=new T.ExtrudeGeometry(s,{depth,bevelThickness:1.3,bevelSize:1.1,bevelOffset:-.7,bevelSegments:4,curveSegments:8});g.translate(0,0,-depth/2);
  const p=g.attributes.position,c=[],A=new T.Color('#2563b8'),B=new T.Color('#58c0ff'),X=new T.Color();
  for(let i=0;i<p.count;i++){const u=(p.getX(i)+37)/74,k=Math.exp(-(((u-.42)/.26)**2));X.lerpColors(A,B,k);c.push(X.r,X.g,X.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  const m=M({vertexColors:true,metalness:.72,roughness:.2,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.5});
  const o=new T.Group();o.add(new T.Mesh(g,m));o.userData={mat:m};return o}
// cursor 3D
export function cursor(){
  const s=new T.Shape(),pts=[[0,0,3],[0,-60,5],[15.5,-47,2],[27,-72,5],[39,-66.5,5],[28,-42.5,2],[47,-41,5]];
  poly({moveTo:(...a)=>s.moveTo(...a),lineTo:(...a)=>s.lineTo(...a),quadraticCurveTo:(...a)=>s.quadraticCurveTo(...a),closePath(){}},pts);
  const g=new T.ExtrudeGeometry(s,{depth:9,bevelThickness:3.2,bevelSize:2.8,bevelSegments:6,curveSegments:10});g.translate(0,0,-4.5);
  const m=M({color:0x3aa6ff,emissive:0x0b4fa8,emissiveIntensity:.35,metalness:.15,roughness:.18,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.3});
  const o=new T.Group();o.add(new T.Mesh(g,m));o.userData={mat:m};return o}

// estudio: softboxes para reflexos de produto
export function studio(renderer,light){
  const s=new T.Scene();s.background=new T.Color(light?0xb9cbe0:0x05080e);
  const add=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  const k=light?.8:1;
  add(7,2.2,0,7,2,'#ffffff',9*k);add(1.3,9,-7,1,2.5,'#dff0ff',11*k);add(1.1,9,7,0,1,'#3fa9ff',light?5:13);
  add(2.4,2.4,3.4,3,7,'#ffffff',light?6:4.5);add(9,1,0,-6,3,'#2f7fe0',light?2:4);add(.5,7,-3.4,2,7,'#ffffff',light?6:5);add(5,5,0,1,-8,'#2a6fd0',light?2:2.4);
  const p=new T.PMREMGenerator(renderer),r=p.fromScene(s,.025).texture;p.dispose();return r}
