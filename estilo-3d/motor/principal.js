import {Palco,L,A} from './palco.js';
import {TIPOS} from './cenas.js';
import {pilula} from './ui.js';
import {rgb,prog,suave,vaivem,batida,mix,volta,sai3,sai5,entra3,prende,misturaCor} from './util.js';
const q=new URLSearchParams(location.search),plano=await(await fetch('/plano.json')).json();
await Promise.all(['800 40px Forte','700 40px Forte','600 40px Forte','500 40px Forte','italic 500 40px Serifa'].map(f=>document.fonts.load(f,'Áãç')));
const cor=o=>{const r={};for(const k in o)r[k]=typeof o[k]=='string'&&o[k][0]=='#'?rgb(o[k]):o[k];return r};
const T=plano.tema,tema={escuro:cor(T.escuro),claro:cor(T.claro),metal:rgb(T.metal).map(v=>v**1),baloes:T.baloes.map(b=>({...b,cor:rgb(b.cor),peso:b.peso||1}))};
const foto=u=>new Promise((r,x)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>x(Error('imagem não encontrada: '+u));i.src='/arquivo?c='+encodeURIComponent(u)});
const M=plano.marca,img={logo:await foto(M.logo),grade:M.feed&&await foto(M.feed),fotos:await Promise.all((M.fotos||[]).map(foto))};
const palco=new Palco(document.getElementById('tela'),tema,+(q.get('escala')||1));
// a pílula é a mesma enquanto as cenas vizinhas repetem o texto: fica parada e só o ícone gira no corte
const pilulas=[];const ctx={palco,tema,img,marca:M,pilulaDe(c,icone='balao'){const p=pilula(palco.cena,{texto:c.def.pilula,icone,tema,claro:!!c.def.claro||c.luz.uClaro.value>0});const o={p,t0:c.t0,t1:c.t1,texto:c.def.pilula};pilulas.push(o);return o}};
const cenas=plano.cenas.map(d=>new TIPOS[d.tipo](ctx,d));
pilulas.forEach((o,i)=>{o.cont=pilulas[i-1]?.texto==o.texto&&Math.abs(pilulas[i-1].t1-o.t0)<.01;o.segue=pilulas[i+1]?.texto==o.texto&&Math.abs(pilulas[i+1].t0-o.t1)<.01});
const cortes=cenas.slice(1).map((c,i)=>({t:c.t0,muda:c.luz.uClaro.value!=cenas[i].luz.uClaro.value,cortina:['gancho','conversa'].includes(cenas[i].def.tipo)}));
function anima(t){let fase=t*.10,claro=cenas[0].luz.uClaro.value,veu=0;const foco=[0,0,0];let tr=0;
 for(let i=0;i<cortes.length;i++){const k=cortes[i];fase+=vaivem(prog(t,k.t-.22,.62))*.75;claro=mix(claro,cenas[i+1].luz.uClaro.value,k.cortina?prog(t,k.t-.02,.03):suave(prog(t,k.t-.10,.20)));if(!k.cortina)veu=Math.max(veu,(k.muda?.42:.26)*Math.max(0,1-Math.abs(t-k.t)/.13))}
 cenas.forEach((c,i)=>{const v=t>c.t0-c.antes&&t<c.t1+c.depois;c.g.visible=v;c.tremor=0;if(!v)return;c.passo(t);tr=Math.max(tr,c.tremor);const w=prog(t,c.t0-.1,.4)*(1-prog(t,c.t1-.1,.3));for(let j=0;j<3;j++)foco[j]+=c.foco[j]*w});
 for(const o of pilulas){const e=o.cont?1:prog(t,o.t0+.16,.5),f=o.segue?0:entra3(prog(t,o.t1-.10,.3)),v=t>=o.t0-(o.cont?0:.1)&&t<(o.segue?o.t1:o.t1+.3);o.p.visible=v;if(!v)continue;o.p.position.set(0,A/2-1545-(1-volta(e))*170+f*260,260);o.p.scale.setScalar((2600-260)/2600*mix(.7,1,volta(e)));o.p.alfa(prende(e*3)*(1-f));o.p.borra((1-sai3(e))*16+f*18);let g=(1-sai5(e))*-4;if(o.cont)g+=(1-sai5(prog(t,o.t0,.42)))*-3.4;if(o.segue)g+=entra3(prog(t,o.t1-.16,.16))*2.88;o.p.ico.rotation.z=g}
 const C=palco.cam;C.position.set(Math.sin(t*.9)*10+tr*Math.sin(t*113),Math.cos(t*.7)*8+tr*Math.cos(t*97),2600);C.rotation.z=tr*.0004*Math.sin(t*80);
 return{fase,claro,foco,veu,corVeu:misturaCor(tema.escuro.brilho.map((v,i)=>mix(v,tema.escuro.luz[i],.25)),tema.claro.tom.map(v=>mix(v,1,.3)),claro),amostras:tr*.4}}
window.eventos=cenas.flatMap(c=>c.eventos).sort((a,b)=>a.t-b.t);
window.render=async n=>{const N=palco.quadro(n,plano.fps,anima,{min:+(q.get('min')||6),max:+(q.get('max')||24)});const b=await new Promise(r=>palco.r.domElement.toBlob(r,'image/jpeg',.96));await fetch('/quadro/'+n,{method:'PUT',body:b});return N};
window.pronto=true;
