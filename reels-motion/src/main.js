import * as X from './engine.js';import {initEnv} from './assets3d.js';import {S,T,DUR,FAST,FAST2} from './time.js';import {s1,s2,s3} from './scenes1.js';import * as B from './scenes2.js';
const {THREE,W,H,RT}=X;const q=new URLSearchParams(location.search);const Q=+(q.get('q')||1);
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
let sc=[];const made=new Map();
const get=t=>{const d=sc.filter(s=>t>=s.t0&&t<s.t1).pop()||sc[sc.length-1];if(!made.has(d)){made.set(d,d.f())}return made.get(d)};
function draw(t){const s=get(t);s.update(t);const ls=s.layers;const b=ls[0];if(b.type=='bg')b.mat=X.bgMat,X.bg(b.o||{}).set();if(s.ph)s.ph.drawScreen(s.clear);X.R.setRenderTarget(RT.frame);X.R.setClearColor(0,1);X.R.clear();X.R.setClearColor(0,0);X.renderLayers(ls,RT.frame);return s}
// um quadro final = N subquadros no obturador aberto (motion blur real) + antialias por jitter
window.frame=async(i,N,sh=.55)=>{X.accBegin();let s;const tc=i/30;for(let k=0;k<N;k++){const t=Math.max(0,tc+((k+.5)/N-.5)*sh/30);X.setJitter(halton(k+1,2)-.5,halton(k+1,3)-.5);s=draw(t);X.accAdd(1/N)}
  const p=s.post||{};const v=typeof p.f=='function'?{...p,...p.f(tc)}:p;X.finish({glow:v.glow??.3,ca:v.ca||0,flash:v.flash||0,seed:i%977})};
const auto=i=>{const t=i/30,d=L=>L.some(([a,b])=>t>=a&&t<=b);return d(FAST2)?30:d(FAST)?22:10};
window.shot=async(i,N,q=.96)=>{await window.frame(i,N||auto(i));const b=await new Promise(r=>document.getElementById('c').toBlob(r,'image/jpeg',q));await fetch('/out/'+i,{method:'POST',body:b});};
(async()=>{await Promise.all(['640 100px Geist','720 100px Geist','450 100px Geist','italic 400 100px Serifa'].map(f=>document.fonts.load(f,'aãçéıV')));
  await X.loadLogo();X.init(Q);initEnv();
  sc=[{t0:0,t1:S[2],f:s1},{t0:S[2],t1:S[3],f:s2},{t0:S[3],t1:S[4],f:s3},{t0:S[4],t1:S[41],f:B.s4a},{t0:S[41],t1:S[5],f:B.s4b},{t0:S[5],t1:S[6],f:B.s5},{t0:S[6],t1:S[7],f:B.s6},{t0:S[7],t1:S[8],f:B.s7},{t0:S[8],t1:99,f:B.s8}].filter(s=>s.f);
  window.DUR=DUR;window.TT={S,T};window.ready=true})().catch(e=>console.log('ERR',e.stack));
