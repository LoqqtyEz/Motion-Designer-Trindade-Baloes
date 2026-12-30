// Objetos 3D: aviao-mensagem, moeda cabeca/coracao e o bairro a noite.
import * as THREE from 'three';
import {sorte,mix,lim} from './easing.js';
const L=1080,A=1920;
const icone=async n=>{const s=(await (await fetch(`/node_modules/lucide-static/icons/${n}.svg`)).text());return [...s.matchAll(/ d="([^"]+)"/g)].map(m=>new Path2D(m[1]))};
function estudio(r){ // luzes de estudio para os reflexos
 const s=new THREE.Scene();s.background=new THREE.Color(0x0c0703);
 const pl=(c,k,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 pl('#fff2dc',7,6,2.2,0,6,3);pl('#ffb04a',5,1.4,8,-6,1,2);pl('#ffd9a0',4,1.2,8,6,0,3);pl('#ff8a1f',2,9,2,0,-6,2);pl('#fff',9,1.4,1.4,3,3,6);
 const g=new THREE.PMREMGenerator(r);const t=g.fromScene(s,.03).texture;return t}
export async function criaObjetos(cv){
 const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(L,A,false);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const c=new THREE.PerspectiveCamera(2*Math.atan(A/2/2600)*180/Math.PI,L/A,10,8000);c.position.z=2600;
 const s=new THREE.Scene();s.environment=estudio(r);
 const k=new THREE.DirectionalLight('#fff1d8',2.4);k.position.set(-600,1400,1500);s.add(k);const k2=new THREE.DirectionalLight('#ff9a30',1.6);k2.position.set(900,-500,700);s.add(k2);
 // aviao de papel
 const N=[1.25,0,0],V=(...a)=>a,E=[-1,.10,.98],D=[-1,.10,-.98],e=[-1,0,.14],d=[-1,0,-.14],q=[-.86,-.44,0];
 const tri=[N,E,e, N,d,D, N,e,q, N,q,d];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(tri.flat(),3));g.computeVertexNormals();
 const cor=[];for(let i=0;i<12;i++){const f=i<6?new THREE.Color('#ffc05a'):new THREE.Color('#e07a10');const v=tri[i];const w=new THREE.Color('#fff0d2');cor.push(...f.clone().lerp(w,lim((v[0]+1)/2.25)*.55).toArray())}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));
 const aviao=new THREE.Group(),corpo=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({vertexColors:true,side:2,flatShading:true,roughness:.34,metalness:.12,clearcoat:.7,clearcoatRoughness:.2,emissive:'#7a3a02',emissiveIntensity:.55}));aviao.add(corpo);s.add(aviao);
 // moeda
 const moeda=new THREE.Group();s.add(moeda);
 const aro=new THREE.Mesh(new THREE.TorusGeometry(1,.055,28,120),new THREE.MeshPhysicalMaterial({color:'#ffc45e',metalness:1,roughness:.16}));moeda.add(aro);
 const vidro=new THREE.Mesh(new THREE.CylinderGeometry(.97,.97,.07,96),new THREE.MeshPhysicalMaterial({color:'#ffcf86',transparent:true,opacity:.2,metalness:0,roughness:.05,clearcoat:1,envMapIntensity:1.6}));vidro.rotation.x=Math.PI/2;moeda.add(vidro);
 const face=async(n,c0,c1,z,ry)=>{const o=document.createElement('canvas');o.width=o.height=768;const x=o.getContext('2d');const gr=x.createLinearGradient(0,120,0,650);gr.addColorStop(0,c0);gr.addColorStop(1,c1);x.translate(384-24*11.5,384-24*11.5);x.scale(23,23);x.strokeStyle=gr;x.fillStyle=gr;
   const g2=x.createLinearGradient(0,3,0,21);g2.addColorStop(0,c0);g2.addColorStop(1,c1);x.strokeStyle=x.fillStyle=g2;x.lineWidth=1.35;x.lineCap=x.lineJoin='round';for(const p of await icone(n)){if(n=='heart')x.fill(p);x.stroke(p)}
   const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));m.position.set(0,.3,z);m.scale.setScalar(.74);m.rotation.y=ry;moeda.add(m);return m};
 await face('brain','#eaf4ff','#5aa2ff',.07,0);await face('heart','#ffe7b8','#ff9416',-.07,Math.PI);
 aviao.visible=moeda.visible=false;
 return{desenha(o){aviao.visible=!!o.aviao;moeda.visible=!!o.moeda;if(!o.aviao&&!o.moeda){r.clear();return false}
   if(o.aviao){const{x,y,z=0,ang=0,rola=0,pica=0,s:e=70,est=0}=o.aviao;aviao.position.set(x-L/2,A/2-y,z);const w=Math.exp(est);aviao.rotation.set(0,0,-ang);corpo.rotation.set(.62+rola,pica,0,'YXZ');aviao.scale.set(e*w,e/Math.sqrt(w),e/Math.sqrt(w))}
   if(o.moeda){const{x,y,s:e,ry=0,rx=0,sx=1,sy=1,frio=0}=o.moeda;moeda.position.set(x-L/2,A/2-y,0);moeda.rotation.set(rx,ry,0);moeda.scale.set(e*sx,e*sy,e);aro.material.color.set('#ffc45e').lerp(new THREE.Color('#8fc2ff'),frio);vidro.material.color.set('#ffcf86').lerp(new THREE.Color('#a9d0ff'),frio)}
   r.render(s,c);return true}}}
// ---------- bairro
export function criaBairro(cv){
 const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(864,1536,false);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
 const s=new THREE.Scene();s.fog=new THREE.FogExp2(0x1a0d03,.021);const c=new THREE.PerspectiveCamera(46,L/A,.1,300),R=sorte(11);
 const alt=(x,z)=>2.6*Math.sin(x*.11+1)*Math.cos(z*.09)+1.5*Math.sin(x*.23+z*.17)+Math.max(0,3.2-Math.hypot(x,z)*.36);
 s.add(new THREE.HemisphereLight('#ffb46a','#1c1006',.6));const lua=new THREE.DirectionalLight('#ffd9a0',1.1);lua.position.set(-20,30,10);s.add(lua);
 const tex=(sd)=>{const k=sorte(sd),o=document.createElement('canvas'),m=document.createElement('canvas');o.width=o.height=m.width=m.height=256;const x=o.getContext('2d'),y=m.getContext('2d');x.fillStyle=['#8a4a26','#6b3a20','#7d5a3c','#59402f','#94603a'][sd%5];x.fillRect(0,0,256,256);
  if(sd%5<3){x.strokeStyle='rgba(30,14,6,.45)';x.lineWidth=2;for(let j=0;j<=256;j+=14){x.beginPath();x.moveTo(0,j);x.lineTo(256,j);x.stroke();for(let i=(j/14%2)*14;i<256;i+=28){x.beginPath();x.moveTo(i,j);x.lineTo(i,j+14);x.stroke()}}}
  y.fillStyle='#000';y.fillRect(0,0,256,256);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const a=34+i*118,b=44+j*112,l=k()<.52;x.fillStyle='#20140c';x.fillRect(a-6,b-6,84,70);const q=l?['#ffc46a','#ffab3a','#ffe0a8'][k()*3|0]:'#120a05';x.fillStyle=q;x.fillRect(a,b,72,58);if(l){y.fillStyle=q;y.fillRect(a,b,72,58)}x.fillStyle=y.fillStyle='#1a0e06';x.fillRect(a+34,b,4,58);y.fillRect(a+34,b,4,58)}
  const T=o=>{const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};return new THREE.MeshLambertMaterial({map:T(o),emissiveMap:T(m),emissive:'#ffffff',emissiveIntensity:1.5})};
 const laje=new THREE.MeshLambertMaterial({color:'#4a3322'}),caixa=new THREE.BoxGeometry(1,1,1),pilha=[[],[],[],[],[],[],[]],luz=[],topo=[];
 for(let i=-24;i<=24;i++)for(let j=-34;j<=18;j++){if(i%5==0||j%6==0){if((i%5==0&&j%3==0)&&R()<.55)luz.push([i*1.25,alt(i*1.25,j*1.25)+1.25,j*1.25]);continue}
  const x=i*1.25+(R()-.5)*.16,z=j*1.25+(R()-.5)*.16;if(Math.hypot(x,z)<1.5||(z>0&&z<9&&Math.abs(x)<2.1))continue;const h=.8+R()*.75+(R()<.3?.8:0),w=.98+R()*.2,p=.98+R()*.2,y=alt(x,z);pilha[R()*7|0].push([x,y+h/2-1.2,z,w,h+2.4,p]);topo.push([x,y+h+.02,z,w*1.04,.07,p*1.04]);if(R()<.35)topo.push([x+(R()-.5)*.5,y+h+.2,z+(R()-.5)*.5,.26,.34,.26])}
 const inst=(l,mat)=>{const m=new THREE.InstancedMesh(caixa,mat,l.length),M=new THREE.Matrix4;l.forEach((a,i)=>m.setMatrixAt(i,M.makeScale(a[3],a[4],a[5]).setPosition(a[0],a[1],a[2])));s.add(m)};
 const mats=pilha.map((p,i)=>{const m=tex(i*3+1);inst(p,[m,m,laje,laje,m,m]);return m});inst(topo,laje);
 const ch=new THREE.PlaneGeometry(130,130,90,90);ch.rotateX(-Math.PI/2);const pp=ch.attributes.position;for(let i=0;i<pp.count;i++)pp.setY(i,alt(pp.getX(i),pp.getZ(i)));ch.computeVertexNormals();s.add(new THREE.Mesh(ch,new THREE.MeshLambertMaterial({color:'#2a180c'})));
 // casa do Niink: destaque no centro
 const y0=alt(0,0),casa=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.35,1.3),(()=>{const m=tex(1).clone();m.color=new THREE.Color('#ffce8a');m.emissiveIntensity=2.6;return[m,m,laje,laje,m,m]})());casa.position.set(0,y0+.62,0);s.add(casa);
 const farol=new THREE.PointLight('#ffc46a',0,14,1.6);farol.position.set(0,y0+3,1.4);s.add(farol);
 const o=document.createElement('canvas');o.width=o.height=64;const x=o.getContext('2d'),gg=x.createRadialGradient(32,32,0,32,32,32);gg.addColorStop(0,'rgba(255,236,200,1)');gg.addColorStop(.18,'rgba(255,180,80,.75)');gg.addColorStop(1,'rgba(255,130,20,0)');x.fillStyle=gg;x.fillRect(0,0,64,64);
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(luz.flat(),3));s.add(new THREE.Points(pg,new THREE.PointsMaterial({map:new THREE.CanvasTexture(o),size:1.5,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true})));
 const v=new THREE.Vector3;
 return{desenha({pos,alvo,luzes=1,foco=0,rola=0,fov=46}){c.fov=fov;c.position.set(...pos);c.up.set(Math.sin(rola),Math.cos(rola),0);c.lookAt(...alvo);c.updateProjectionMatrix();mats.forEach((m,i)=>m.emissiveIntensity=1.7*lim(luzes*7-i*.9)*(1-.45*foco));farol.intensity=foco*42;casa.material[0].emissiveIntensity=1.2+3*foco;r.render(s,c);
   v.set(0,y0+1.35,0).project(c);return{casa:[(v.x+1)/2*L,(1-v.y)/2*A]}},base:y0}}
