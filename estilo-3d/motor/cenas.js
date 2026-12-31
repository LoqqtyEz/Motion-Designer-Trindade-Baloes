import * as THREE from 'three';
import {A,L,noFundo} from './palco.js';
import {material} from './materiais.js';
import {Texto,lerMarcacao} from './texto.js';
import * as B from './baloes.js';
import * as U from './ui.js';
import * as E from './efeitos.js';
import {prog,prende,mix,sai3,sai5,expo,entra3,vaivem,volta,mola,batida,suave,sorte} from './util.js';
const X=x=>x-L/2,Y=y=>A/2-y;                       // px da tela (origem no canto) → mundo (origem no centro)
const lat=()=>lat.g??=B.geoLatex();
export class Cena{
 constructor(c,def){Object.assign(this,{c,def,t0:def.t0,t1:def.t1,tema:c.tema,antes:.14,depois:.36,eventos:[]});this.g=new THREE.Group;c.palco.cena.add(this.g);const m=c.tema[def.claro?'claro':'escuro'];this.m=m;
  this.luz={uClaro:{value:def.claro?1:0},uBrilho:{value:new THREE.Vector3(...c.tema.escuro.brilho).multiplyScalar(.9)}};this.foco=[0,0,.6];this.partes=[];this.tremor=0;this.monta(def)}
 som(t,tipo,o={}){this.eventos.push({t:+t.toFixed(3),tipo,...o})}
 junta(x){this.partes.push(x);return x}
 // linhas do texto → [{palavras,tam,y}] com o tempo de cada palavra vindo da fala
 linhas(txt,cfg,i0=0){let k=i0;return lerMarcacao(txt).map((ps,i)=>({...cfg[i],palavras:ps.map(p=>({...p,t:this.def.tempos[k++]??this.t0+.1*k}))}))}
 texto(txt,cfg,o={},i0=0){const t=new Texto(o.pai||this.g,this.linhas(txt,cfg,i0),{base:this.m.texto,destaque:this.m.destaque,...o});return t}
 mat(o){return material(this.luz,o)}
 balao(cor,o={}){const m=new THREE.Mesh(lat(),this.mat({cor,...o}));return m}
 passo(t){for(const p of this.partes)p.atualizar(t);this.anima(t)}
}
// ───── 1. GANCHO: um balão enche a cada palavra até estourar ─────
export class Gancho extends Cena{
 monta(d){const T=this.def.tempos;this.b=this.balao(this.tema.baloes[0].cor,{translucido:1.25});this.g.add(this.b);this.fio=B.fio([[0,0,0],[18,-160,0],[-16,-330,0],[10,-520,0]],this.luz,2.2,[.85,.35,.30]);this.g.add(this.fio);
  this.mancha=new E.Mancha(this.g,{y:-40,w:1250,h:1250,cor:this.m.sombra,forca:.22,sombra:true});this.tx=this.texto(d.texto,[{tam:176,y:1360},{tam:270,y:1588}],{frente:true});this.seta=U.seta(this.luz,this.tema.baloes[1].cor,1.25);this.g.add(this.seta);
  this.tp=this.t1-.17;const cs=this.tema.baloes.map(b=>b.cor),o=[0,Y(790),40];this.junta(new E.Confete(this.g,this.luz,{n:46,origem:o,t0:this.tp,forca:3300,cores:[cs[0]],tam:80,semente:4,vida:.8,atrito:4,sobe:.05}));this.junta(new E.Cortina(this.g,{x:0,y:Y(790),t0:this.tp+.03,cor:this.tema.escuro.brilho,cor2:this.m.vivo,cobre:.13}));this.junta(new E.Onda(this.g,{x:0,y:Y(790),z:60,r:900,t0:this.tp,cor:[1,1,1],incl:0,dur:.5,ordem:40}));
  T.forEach((t,i)=>this.som(Math.max(.02,t),'sopro',{g:.5+.2*i}));this.som(this.tp-.42,'vup',{g:.5});this.som(this.tp,'estouro');this.depois=.5}
 anima(t){const T=this.def.tempos,n=T.length;let r=118;T.forEach((a,i)=>r+=(352-118)/n*mola(t-a+(i?0:.35),2.6,7));const pre=prog(t,this.tp-.34,.34);r+=entra3(pre)*46;const viva=t<this.tp,u=t-this.t0,mole=1-prende((r-118)/230),trem=pre*Math.sin(t*150)*.012;
  this.b.visible=this.fio.visible=viva;const oy=Y(800)+Math.sin(u*2.4)*12+r*.02;this.b.scale.set(r*(1-.10*mole+trem),r*(1+.13*mole-trem),r*(1-.10*mole));this.b.position.set(Math.sin(u*1.7)*10,oy,40);this.b.rotation.set(.10,.5+u*.5,Math.sin(u*2.1)*.05+.04);this.fio.position.set(this.b.position.x,oy-r*1.38*(1+.13*mole),30);this.fio.rotation.z=Math.sin(u*2.6)*.06;
  const coberta=t>this.t1-.012;this.mancha.forca(viva?r/350:0);this.tx.atualizar(t,{alfa:coberta?0:1});
  const p=sai5(prog(t,this.tp-.62,.42)),q=entra3(prog(t,this.tp-.16,.16)),volta_=prog(t,this.tp,.16);this.seta.position.set(mix(760,352,p)-q*66+volta_*60,mix(-520,-60,p)+q*52+Y(960)+volta_*-70,240);this.seta.rotation.z=mix(-.5,.42,p)-q*.12;this.seta.visible=!coberta}
}
// ───── 2. IMPACTO: frase enorme; a peça sobe girando, bate e o texto pula ─────
export class Impacto extends Cena{
 monta(d){this.tc=d.batida??this.t0+Math.min(.62,(this.t1-this.t0)*.42);this.tx=this.texto(d.texto,[{tam:264,y:1130},{tam:330,y:1400,razao:1.1}],{modo:'grande',z:-60,cor:this.m.texto,dur:.5});
  const des=d.objeto=='coracao'?B.desenhos.coracao(190):B.desenhos.estrela(205);this.o=new THREE.Mesh(B.inflar(des,{w:520,h:500,semente:5}),this.mat({cor:this.tema.metal,metal:1}));this.g.add(this.o);const cs=this.tema.baloes.map(b=>b.cor);
  this.junta(new E.Confete(this.g,this.luz,{n:150,origem:[0,Y(790),0],t0:this.t0-.12,forca:2500,cores:[...cs,this.tema.metal],semente:2,vida:1.9,tam:30}));this.junta(new E.Onda(this.g,{y:Y(905),r:720,t0:this.tc,cor:this.tema.escuro.luz}));this.junta(new E.Confete(this.g,this.luz,{n:60,origem:[0,Y(880),0],t0:this.tc,forca:1500,cores:[this.tema.metal,...cs],semente:8,vida:1.4,tam:18}));
  this.mancha=new E.Mancha(this.g,{y:Y(720),w:1100,h:1100,cor:this.tema.escuro.brilho,forca:.8});
  // revoada que limpa a tela e leva para a próxima cena
  const R=sorte(12);this.rev=[...Array(15)].map((_,i)=>{const c=this.tema.baloes[i%this.tema.baloes.length],m=this.balao(c.cor,{metal:c.metal||0});this.g.add(m);const z=i<6?mix(150,520,R()):mix(-700,-150,R());return{m,x:(R()-.5)*1150,z,r:mix(80,150,R()),a:R()*.24,v:mix(.62,.82,R()),w:R()*6}});this.tr=this.t1-.42;this.depois=.62;
  this.som(this.tc-.38,'sobe');this.som(this.tc,'impacto');this.som(this.tr,'revoada')}
 anima(t){const u=t-this.tc,q=sai5(prog(t,this.tc-.42,.55)),sai=entra3(prog(t,this.t1-.20,.42));this.o.position.set(0,mix(-1500,Y(700),volta(prog(t,this.tc-.42,.52),1.1))+Math.sin(t*2.2)*10+sai*1700,60);this.o.rotation.set(.12*Math.sin(t*1.8),mix(-9,.12,q)+Math.sin(t*1.5)*.22+sai*3,mix(.7,-.10,q));this.o.scale.setScalar(1.28);
  const s=batida(t,this.tc,7);this.tremor=s*16;this.tx.atualizar(t,{fim:this.t1-.06,mexe:l=>({y:u>0?-Math.exp(-u*7)*Math.sin(u*26-Math.abs(l.x)*.004)*52:0,r:u>0?Math.exp(-u*7)*Math.sin(u*24+l.i)*.07:0})});this.mancha.forca((.6+s*.8)*(1-sai));
  this.rev.forEach(o=>{const p=(t-this.tr-o.a)/o.v;o.m.visible=p>0&&p<1;const k=noFundo(o.z);o.m.position.set(o.x*k+Math.sin(t*4+o.w)*22,mix(-1350,1450,p*p*.35+p*.65)*k,o.z);o.m.scale.setScalar(o.r);o.m.rotation.set(.1,t*1.4+o.w,Math.sin(t*3+o.w)*.16)})}
}
// ───── 3. MARCA: medalhão com lâmpadas, nome letra a letra e etiquetas ─────
export class Marca extends Cena{
 monta(d){const ms=d.texto.split('|');this.med=U.medalhao(this.c.img.logo,this.luz,this.tema,{r:226});this.g.add(this.med);this.mancha=new E.Mancha(this.g,{y:Y(640),w:1500,h:1500,cor:this.tema.escuro.brilho,forca:1.0});
  this.tx=this.texto(d.texto,[{tam:150,y:1122},{tam:182,y:1305}],{max:940,seq:.03});this.junta(new E.Onda(this.g,{y:Y(640),r:760,t0:this.t0+.30,cor:this.tema.escuro.luz,incl:1.0}));this.junta(new E.Confete(this.g,this.luz,{n:50,origem:[0,Y(640),0],t0:this.t0+.26,forca:1700,cores:this.tema.baloes.map(b=>b.cor),semente:21,vida:1.7,tam:18}));
  this.et=(d.etiquetas||[]).map((s,i,a)=>{const p=U.pilula(this.g,{texto:s,icone:'certo',tema:this.tema,claro:false,cheia:false,tam:42});return{p,i,t:this.t1-.95+i*.11}});let tot=this.et.reduce((a,e)=>a+e.p.w+18,-18),x=-tot/2;const k=Math.min(1,980/tot);this.et.forEach(e=>{e.x=(x+e.p.w/2)*k;e.k=k;x+=e.p.w+18;this.som(e.t,'estalo',{g:.5,pan:e.x/600})});
  this.som(this.t0-.05,'vup');this.som(this.t0+.28,'brilho');this.foco=[0,.16,1]}
 anima(t){const q=expo(prog(t,this.t0-.1,.95)),s=entra3(prog(t,this.t1-.14,.42)),u=t-this.t0;this.med.position.set(0,mix(-1300,Y(640),q)+Math.sin(u*2)*8+s*1800,0);this.med.rotation.set(mix(.5,.06,q)+Math.sin(u*1.4)*.05,mix(-8.6,0,q)+Math.sin(u*1.3)*.28+s*4,mix(.4,0,q));this.med.lamp.material.uniforms.uT.value=t;this.mancha.forca(.85*q*(1-s));this.tx.atualizar(t,{fim:this.t1-.06});
  this.et.forEach(({p,x,k,t:a,i})=>{const e=prog(t,a,.4),f=entra3(prog(t,this.t1-.08+i*.02,.26));p.position.set(x,Y(1440)-(1-volta(e))*90+f*160,0);p.scale.setScalar(k*mix(.5,1,volta(e)));p.alfa(prende(e*3)*(1-f));p.borra((1-sai3(e))*14+f*16)})}
}
// ───── 4. PRODUTO: palavra gigante atrás do objeto 3D, contorno na frente ─────
const OBJ={
 arco(c){const cs=c.tema.baloes,m=B.cacho(B.guirlanda(s=>{const a=Math.PI*(1-s);const x=Math.cos(a),y=Math.sin(a);return[Math.sign(x)*Math.abs(x)**.62*362,y**.60*850-450]},{cores:cs,grosso:54,passos:36,miudos:54,semente:9}),c.luz);return{m,monta:1,giro:.42,incl:.05}},
 coluna(c){const g=new THREE.Group,cs=c.tema.baloes,cores=c.def.cores?.map(i=>cs[i])||[cs[0],cs[0],cs[3]||cs[1],cs[4]||cs[2]],mk=(x,z,s,e)=>{const m=B.cacho(B.coluna({cores,r:80,andares:9}),c.luz);m.position.set(x,-470,z);m.scale.setScalar(s);g.add(m);const t=new THREE.Mesh(B.inflar(B.desenhos.estrela(150),{w:380,h:370,semente:e}),c.mat({cor:c.tema.metal,metal:1}));t.position.set(x,-470+s*1035,z);g.add(t);return[m,t]};const a=mk(-190,60,.98,3),b=mk(230,-190,.80,6);g.position.y=0;return{m:g,ms:[a[0],b[0]],topos:[a[1],b[1]],monta:1,giro:.5,incl:.06}},
 numeros(c){const g=new THREE.Group,s=String(c.def.valor||'15'),tam=720,w=s.length>2?1000/s.length:420,ms=[...s].map((ch,i)=>{const m=new THREE.Mesh(B.inflar(B.desenhos.texto(ch,tam),{w:560,h:720,semente:i+2,cel:3.1,rugas:.15}),c.mat({cor:c.tema.metal,metal:1}));const p=new THREE.Group;p.add(m);p.position.x=(i-(s.length-1)/2)*w;const k=Math.min(1,w/400);m.scale.setScalar(k*1.12);g.add(p);const f=B.fio([[0,230*k,0],[10,520,0],[-8,900,0],[0,1500,0]],c.luz,1.8,[1,.8,.5]);f.position.z=-20;p.add(f);return p});return{m:g,digitos:ms,giro:.38,incl:.03}},
 buque(c){return{m:buque(c),giro:.5,incl:.02}},
 coracao(c){return{m:new THREE.Mesh(B.inflar(B.desenhos.coracao(330),{w:920,h:800,cel:3.6,semente:7}),c.mat({cor:c.tema.baloes[0].cor,metal:1})),giro:.5,incl:.05}},
 estrela(c){return{m:new THREE.Mesh(B.inflar(B.desenhos.estrela(360),{w:900,h:880,cel:3.6,semente:5}),c.mat({cor:c.tema.metal,metal:1})),giro:.5,incl:.05}}};
function buque(c,esc=1){const g=new THREE.Group,cs=c.tema.baloes,P=[[0,300,60,1],[-190,240,-10,.94],[195,250,0,.95],[-95,440,-70,.92],[110,450,-60,.92],[-10,150,150,.90],[-230,60,40,.84],[230,70,30,.84]];P.forEach(([x,y,z,k],i)=>{const o=cs[i%cs.length],b=c.balao(o.cor,{metal:o.metal||0});b.scale.setScalar(132*k);b.position.set(x,y,z);b.lookAt(x*3.2,y+900,z*3.2);b.rotateX(Math.PI/2);g.add(b);const n=new THREE.Vector3(0,-1.38,0).applyEuler(b.rotation).multiplyScalar(132*k).add(b.position);g.add(B.fio([[n.x,n.y,n.z],[n.x*.5,(n.y-330)*.5,n.z*.5],[0,-430,0],[(i-3.5)*6,-492,10]],c.luz,1.5))});g.scale.setScalar(esc);return g}
export class Produto extends Cena{
 monta(d){this.o=OBJ[d.objeto](this);this.eixo=new THREE.Group;this.eixo.add(this.o.m);this.g.add(this.eixo);this.cy=d.y??880;this.esc=d.escala??1;
  this.tx=new Texto(this.g,[{tam:430,y:(d.yTexto??930)+120,palavras:[{s:d.palavra,estilo:'forte',t:this.t0-.02}]}],{base:this.m.texto,destaque:this.m.destaque,z:-430,contorno:d.claro?[1,1,1]:[1,.95,.88],max:1010,modo:'grande',seq:.028,dur:.5});
  this.mancha=d.claro?new E.Mancha(this.g,{y:Y(1440),z:-560,w:1500,h:300,cor:this.m.sombra,forca:.42,sombra:true}):new E.Mancha(this.g,{y:Y(900),w:1500,h:1500,cor:this.tema.escuro.brilho,forca:.6});if(d.pilula){this.p=this.c.pilulaDe(this)}
  this.som(this.t0-.12,'vup',{pan:-.3});this.som(this.t0+.12,this.o.monta?'enche':'brilho',{g:.8});this.foco=[0,.02,.9]}
 anima(t){const u=t-this.t0,q=expo(prog(t,this.t0-.13,.95)),s=entra3(prog(t,this.t1-.17,.42)),o=this.o;this.eixo.position.set(Math.sin(u*1.1)*8,mix(-1750,0,q)+Y(this.cy)+Math.sin(u*2.1)*9+s*2100,0);this.eixo.rotation.set(o.incl+mix(.5,0,q)-s*.4,mix(-5.6,-o.giro*.55,q)+u*o.giro*.55+s*2.6,mix(.22,0,q)+Math.sin(u*1.6)*.012);this.eixo.scale.setScalar(this.esc);
  if(o.monta)(o.ms||[o.m]).forEach((m,i)=>m.material.uniforms.uMonta.value=suave(prog(t,this.t0-.06+i*.08,.62)));o.topos?.forEach((m,i)=>{const e=prog(t,this.t0+.42+i*.09,.5);m.scale.setScalar(Math.max(.001,volta(e,2.4)*(i?.80:.98)*.95));m.rotation.y=(1-sai5(e))*-6+Math.sin(t*2+i)*.2});
  o.digitos?.forEach((p,i)=>{p.rotation.set(0,Math.sin(u*2+i*1.3)*.16+(1-expo(prog(t,this.t0-.1+i*.08,.9)))*-3,Math.sin(u*2.3+i)*.03);p.position.y=Math.sin(u*2.2+i*1.7)*14-(1-expo(prog(t,this.t0-.1+i*.10,.9)))*300});
  this.mancha.forca(q*(1-s));this.tx.atualizar(t,{fim:this.t1-.05,contornoAlfa:.95})}
}
// ───── 5. ÓRBITA: peças girando em volta de um buquê ─────
export class Orbita extends Cena{
 monta(d){this.centro=buque(this,.80);this.g.add(this.centro);const e=this,cs=this.tema.baloes,mk=(m,k)=>{const g=new THREE.Group;m.scale.multiplyScalar(k);g.add(m);e.g.add(g);return g};
  const arco=OBJ.arco(this).m;arco.material.uniforms.uMonta.value=1;const col=B.cacho(B.coluna({cores:[cs[0],cs[0],cs[3]||cs[1],cs[4]||cs[2]],r:80,andares:8}),this.luz);col.position.y=-150;const num=OBJ.numeros({...this,def:{valor:d.valor||'15'},luz:this.luz,mat:o=>this.mat(o),tema:this.tema}).m;num.traverse(m=>{if(m.geometry?.type=='TubeGeometry')m.visible=false});
  const es=new THREE.Mesh(B.inflar(B.desenhos.estrela(190),{w:480,h:470,semente:11}),this.mat({cor:this.tema.metal,metal:1})),co=new THREE.Mesh(B.inflar(B.desenhos.coracao(190),{w:540,h:480,semente:12}),this.mat({cor:cs[0].cor,metal:1})),az=this.balao(cs[2].cor);
  this.itens=[mk(arco,.29),mk(es,.52),mk(num,.31),mk(co,.52),mk(col,.31),mk(az,96)];this.y=940;this.orb=E.trilhaOrbita(this.g,{rx:400,rz:430,y:0,cor:this.tema.escuro.luz});this.orb2=E.trilhaOrbita(this.g,{rx:455,rz:490,y:0,cor:this.tema.escuro.brilho});this.mancha=new E.Mancha(this.g,{y:Y(this.y),w:1600,h:1500,cor:this.tema.escuro.brilho,forca:1});
  const n=lerMarcacao(d.texto).flat().length;this.tx=this.texto(d.texto,[{tam:132,y:356},{tam:150,y:500}],{frente:true});this.tx2=this.texto(d.texto2,[{tam:142,y:1530}],{frente:true},n);this.junta(new E.Onda(this.g,{y:Y(this.y+60),r:900,t0:this.t0+.05,cor:this.tema.escuro.luz,incl:1.2,dur:1.1}));this.junta(new E.Confete(this.g,this.luz,{n:80,origem:[0,Y(this.y),0],t0:this.t0,forca:2000,cores:cs.map(b=>b.cor),semente:31,vida:2,tam:20}));this.som(this.t0-.1,'vup');this.som(this.t0+.05,'impacto',{g:.6});this.itens.forEach((_,i)=>this.som(this.t0+.12+i*.07,'estalo',{g:.35,pan:(i-2.5)/4}));this.foco=[0,.02,1]}
 anima(t){const u=t-this.t0,q=expo(prog(t,this.t0-.1,1.0)),s=entra3(prog(t,this.t1-.16,.42)),y=Y(this.y);this.centro.position.set(0,y-30+Math.sin(u*2)*8+s*1900+(1-q)*-900,0);this.centro.rotation.set(.04,u*.6+(1-q)*-5,Math.sin(u*1.5)*.03);this.centro.scale.setScalar(.62*mix(.4,1,volta(prog(t,this.t0-.1,.7))));
  this.itens.forEach((g,i)=>{const e=expo(prog(t,this.t0-.02+i*.06,.9)),a=i/this.itens.length*6.283+u*.95+(1-e)*-2.6,R=mix(.05,1,e);g.position.set(Math.cos(a)*400*R,y+Math.sin(a)*-100*R+Math.sin(u*2.2+i*2)*12+s*(1500+i*140),Math.sin(a)*430*R);g.rotation.set(.05,Math.sin(u*1.2+i)*.5+(1-e)*-7+s*3,Math.sin(u*1.7+i)*.08);g.scale.setScalar(Math.max(.001,volta(prende(e*1.02),1.2)))});
  for(const[o,k]of[[this.orb,1],[this.orb2,.6]]){o.position.y=y;o.rotation.x=.235;o.scale.setScalar(Math.max(.001,q));o.material.uniforms.uAlfa.value=.75*k*q*(1-s)}this.mancha.forca(.5*q*(1-s));this.tx.atualizar(t,{fim:this.t1-.10});this.tx2.atualizar(t,{fim:this.t1-.05})}
}
// ───── 6. PERFIL: celular com o feed de verdade e fotos dos trabalhos ─────
export class Perfil extends Cena{
 monta(d){this.cel=U.celular(this.luz,{avatar:this.c.img.logo,grade:this.c.img.grade,marca:this.c.marca,tema:this.tema});this.g.add(this.cel);this.mancha=new E.Mancha(this.g,{x:0,y:Y(1190),z:-420,w:1250,h:1700,cor:this.m.sombra,forca:.34,sombra:true});
  const n1=lerMarcacao(d.texto).flat().length;this.tx=this.texto(d.texto,[{tam:150,y:330},{tam:172,y:488}],{frente:true});this.tx2=this.texto(d.texto2,[{tam:160,y:352},{tam:190,y:512}],{frente:true},n1);this.troca=(this.def.tempos[n1]??this.t0+1.5)-.06;
  const P=[[-330,800,190,.17,.26,-1],[338,985,230,-.13,-.24,1],[-318,1320,260,-.10,.20,-1]];this.cards=this.c.img.fotos.slice(0,3).map((im,i)=>{const g=U.cartaoFoto(im,this.luz);this.g.add(g);const[x,y,z,rz,ry,l]=P[i];const t=this.t0+.42+i*.17;this.som(t,'vup',{g:.4,pan:l*.6});this.som(t+.2,'estalo',{g:.35,pan:l*.5});return{g,x,y,z,rz,ry,l,t}});this.p=this.c.pilulaDe({...this,def:{pilula:d.pilula}},'arroba');this.som(this.t0-.12,'vup')}
 anima(t){const u=t-this.t0,q=expo(prog(t,this.t0-.13,1)),s=entra3(prog(t,this.t1-.17,.42));this.cel.position.set(20+Math.sin(u*1.1)*6,mix(-1900,Y(1085),q)+Math.sin(u*1.9)*8+s*2100,0);this.cel.rotation.set(mix(.6,-.03,q),mix(-5.9,-.26,q)+u*.09+s*2,mix(.4,.075,q));this.cel.scale.setScalar(.90);this.cel.rola(250*vaivem(prog(t,this.t0+.5,1.0))+190*vaivem(prog(t,this.t0+1.75,.9)));
  this.cards.forEach((c,i)=>{const e=sai5(prog(t,c.t,.62));c.g.visible=t>c.t;c.g.position.set(mix(c.l*1000,c.x,e)+s*c.l*60,Y(c.y)+(1-e)*-260+Math.sin(u*2+i*2)*8+s*(1700+i*200),c.z);c.g.rotation.set(0,mix(c.l*-2.2,c.ry,e)+Math.sin(u*1.4+i)*.05,mix(c.l*-.8,c.rz,e));c.g.scale.setScalar(.86)});
  this.mancha.forca(q*(1-s));this.tx.atualizar(t,{fim:this.troca-.10});this.tx2.atualizar(t,{fim:this.t1-.06})}
}
// ───── 7. CONVERSA: mensagem digitada, seta 3D clica em enviar ─────
export class Conversa extends Cena{
 monta(d){this.b=buque(this,.92);this.g.add(this.b);this.barra=U.barraMensagem(this.g,{tema:this.tema,texto:d.mensagem});this.mancha=new E.Mancha(this.g,{y:Y(1010),z:-500,w:1300,h:1100,cor:this.m.sombra,forca:.20,sombra:true});this.tx=this.texto(d.texto,[{tam:184,y:392},{tam:152,y:566}],{frente:true});this.seta=U.seta(this.luz,this.tema.baloes[1].cor,1.2);this.g.add(this.seta);this.yb=1420;this.tc=this.t1-.30;
  const bx=960/2-86;this.bx=bx;this.junta(new E.Onda(this.g,{x:bx,y:Y(this.yb),z:30,r:300,t0:this.tc,cor:this.m.destaque,incl:0,dur:.5,ordem:24}));this.junta(new E.Cortina(this.g,{x:bx,y:Y(this.yb),t0:this.tc+.08,cor:this.tema.escuro.brilho,cor2:this.m.vivo,cobre:.21}));this.d0=this.t0+.22;this.d1=this.tc-.45;const n=d.mensagem.length;for(let i=0;i<n;i+=1)this.som(this.d0+(this.d1-this.d0)*i/n,'tecla',{g:.4+(i*7%5)*.08});this.som(this.t0-.12,'vup');this.som(this.tc,'clique');this.som(this.tc+.06,'envio');this.depois=.55}
 anima(t){const u=t-this.t0,q=expo(prog(t,this.t0-.12,.95)),s=0,cl=batida(t,this.tc,9)*(t>this.tc?1:0);const pt=prog(t,this.tc-.08,.08)-prog(t,this.tc,.12);this.b.position.set(-30,mix(-1700,Y(1075)*noFundo(-330),expo(prog(t,this.t0,1.0)))+Math.sin(u*2)*10,-330);this.b.rotation.set(.03,-.8+u*.35+(1-q)*-4,Math.sin(u*1.7)*.045);this.barra.position.set(0,Y(this.yb)-(1-volta(prog(t,this.t0-.08,.6),1.1))*700,60);this.barra.scale.setScalar((60?noFundo(60):1)*(1-.018*pt));const coberta=t>this.t1-.012;this.b.visible=!coberta;this.barra.alfa(coberta?0:1);this.barra.botao.scale.setScalar(1-.14*pt+.10*cl);this.barra.digita(Math.floor(prog(t,this.d0,this.d1-this.d0)*this.def.mensagem.length+.001),(t*2.2%1)<.6||t<this.d1);this.mancha.forca(coberta?0:q);
  const p=vaivem(prog(t,this.tc-.62,.52));const kz=noFundo(180);this.seta.position.set(mix(330,(this.bx+6)*kz,p)+Math.sin(t*3)*5*(1-p),mix(Y(1880),Y(this.yb+10)*kz,p)-(1-expo(prog(t,this.t0+.2,.7)))*500,180);this.seta.rotation.z=mix(.25,.02,p);this.seta.scale.setScalar(1-.10*pt);this.seta.visible=t>this.t0+.2&&!coberta;this.tx.atualizar(t,{alfa:coberta?0:1})}
}
// ───── 8. FINAL: assinatura, contatos e balões subindo ─────
export class Final extends Cena{
 monta(d){this.med=U.medalhao(this.c.img.logo,this.luz,this.tema,{r:176});this.g.add(this.med);const n=lerMarcacao(d.texto).flat().length;this.nome=new Texto(this.g,[{tam:150,y:806,palavras:this.c.marca.nome.split(' ').map((s,i)=>({s,estilo:'forte',t:this.t0+.10+i*.16}))}],{base:this.m.texto,destaque:this.m.destaque,max:930,seq:.026,frente:true});this.tx=this.texto(d.texto,[{tam:128,y:960}],{max:880,frente:true});
  this.ps=(d.contatos||[]).map((c,i)=>{const p=U.pilula(this.g,{texto:c.texto,icone:c.icone,tema:this.tema,claro:false,cheia:i==0,tam:i?42:50});const t=this.t0+.85+i*.16;this.som(t,'estalo',{g:.5});return{p,y:1085+i*122,t}});
  const cs=this.tema.baloes;this.base=B.cacho(B.guirlanda(s=>[mix(-660,660,s),Math.pow(Math.abs(s-.5)*2,2.2)*190-40],{cores:cs,grosso:88,passos:20,miudos:36,semente:17}),this.luz);this.g.add(this.base);this.soltos=[[-452,1180,104,1,-.14],[462,1120,108,2,.14],[-440,470,82,2,-.2],[438,360,92,0,.16]].map(([x,y,r,k,i],j)=>{const b=this.balao(cs[k].cor),f=B.fio([[0,0,0],[10,-150,0],[-10,-320,0],[6,-520,0]],this.luz,1.7);this.g.add(b,f);return{b,f,x,y,r,i,j}});
  this.mancha=new E.Mancha(this.g,{y:Y(640),w:1700,h:1700,cor:this.tema.escuro.brilho,forca:1});this.junta(new E.Onda(this.g,{y:Y(500),r:820,t0:this.t0+.10,cor:this.tema.escuro.luz,incl:1.0,dur:1.1}));this.junta(new E.Confete(this.g,this.luz,{n:170,origem:[0,Y(560),0],t0:this.t0+.04,forca:2700,cores:[...cs.map(b=>b.cor),this.tema.metal],semente:41,vida:2.7,tam:26,grav:330}));this.som(this.t0+.05,'impacto');this.som(this.t0+.12,'brilho');this.som(this.t0+.35,'enche');this.foco=[0,.18,1];this.depois=1}
 anima(t){const u=t-this.t0,q=expo(prog(t,this.t0-.06,1));this.med.position.set(0,mix(-1300,Y(470),q)+Math.sin(u*1.8)*7,0);this.med.rotation.set(.05+Math.sin(u*1.3)*.04,mix(-8.6,0,q)+Math.sin(u*1.1)*.24,mix(.4,0,q));this.med.lamp.material.uniforms.uT.value=t;this.tremor=batida(t,this.t0+.08,7)*12;this.nome.atualizar(t);this.tx.atualizar(t);
  this.ps.forEach(({p,y,t:a})=>{const e=prog(t,a,.45);p.position.set(0,Y(y)-(1-volta(e))*110,20);p.scale.setScalar(mix(.6,1,volta(e)));p.alfa(prende(e*3));p.borra((1-sai3(e))*14);p.ico.rotation.z=(1-sai5(e))*-3});
  this.base.position.set(0,Y(1745)-(1-expo(prog(t,this.t0+.15,1.1)))*800+Math.sin(u*1.4)*6,-40);this.base.rotation.set(-.10,Math.sin(u*.8)*.07,0);this.base.material.uniforms.uMonta.value=suave(prog(t,this.t0+.2,.9));
  this.soltos.forEach(o=>{const e=expo(prog(t,this.t0+.25+o.j*.10,1.3)),y=Y(o.y)-(1-e)*1900+Math.sin(u*1.7+o.j*2)*14+u*4;o.b.position.set(o.x+Math.sin(u*1.2+o.j)*10,y,-120);o.b.scale.setScalar(o.r);o.b.rotation.set(.08,u*.4+o.j,o.i+Math.sin(u*1.6+o.j)*.05);o.f.position.set(o.b.position.x+Math.sin(o.b.rotation.z)*o.r*1.38,y-Math.cos(o.b.rotation.z)*o.r*1.38,-122);o.f.rotation.z=Math.sin(u*1.9+o.j)*.07});this.mancha.forca(.5*q)}
}
export const TIPOS={gancho:Gancho,impacto:Impacto,marca:Marca,produto:Produto,orbita:Orbita,perfil:Perfil,conversa:Conversa,final:Final};
