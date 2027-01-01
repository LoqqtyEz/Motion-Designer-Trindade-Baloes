// Motor: easing, texto letra a letra, gema (objeto-heroi), particulas e quadros 3D. Tudo e funcao do tempo, sem estado.
export const $=(h,p)=>{const d=document.createElement('template');d.innerHTML=h.trim();const e=d.content.firstElementChild;p&&p.append(e);return e};
export const GEMA='#FF8C00',LARANJA='#FF7A12',AZUL='#0B1533',CLARO='#F7F5F1';
// ---- easing
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),mix=(a,b,p)=>a+(b-a)*p;
export const oC=x=>1-(1-x)**3,oQ=x=>1-(1-x)**5,oX=x=>x>=1?1:1-2**(-10*x),iC=x=>x*x*x,iQ=x=>x*x,ioC=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,ioX=x=>x<=0?0:x>=1?1:x<.5?2**(20*x-10)/2:(2-2**(-20*x+10))/2;
export const oB=(x,s=1.7)=>1+(s+1)*(x-1)**3+s*(x-1)**2;
export const mola=(t,f=2.6,d=6)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);      // vai a 1 com sobra
export const treme=(t,f=3,d=6)=>t<=0?0:Math.exp(-d*t)*Math.sin(2*Math.PI*f*t);          // sobra que morre (follow-through)
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const arco=(a,b,p,h)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)-h*4*p*(1-p)];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cor=(a,b,p)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],p))).join()})`};
export const T=(e,{x=0,y=0,s=1,sx,sy,r=0,o=1,b=0,ex=''}={})=>{e._f??=e.style.filter;e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx??s},${sy??s}) ${ex}`;e.style.opacity=o;e.style.filter=(b>.2?`blur(${b.toFixed(2)}px) `:'')+(e.dataset.f||e._f||'')||'none'};
// ---- SPLIT TEXT: cada letra entra borrada, girando, na cor de destaque, e assenta na cor final
export function linha(p,{ps,f='s',tam,y,x=540,al='c',cor:c='#FFFFFF',ac=GEMA,fora=1e9,z=30,sai='sobe',ja=0,passo=.02,dur=.46,letra,mov={}}){
  const e=$(`<div class="lin ${f}" style="top:${y}px;left:${x}px;font-size:${tam}px;z-index:${z}"></div>`,p),L=[];let n=0;
  ps.forEach(([w,t],k)=>{[...w].forEach((ch,i)=>{const s=$('<span></span>',e);s.textContent=ch;if(ch=='í')s.style.margin='0 .055em 0 .015em';if(mov[k])s.style.transformOrigin='50% 82%';letra&&letra(s,n);L.push({s,t:mov[k]=='bloco'?t:t+i*passo,n:n++,i,m:mov[k],N:w.length})});if(k<ps.length-1)$('<span> </span>',e)});
  const N=L.length,tx=al=='c'?'-50%':al=='d'?'-100%':'0';
  {document.body.append(e);e.style.visibility='hidden';const w=e.getBoundingClientRect().width;e.style.visibility='';p.append(e);if(w>930)console.log('LARGO',Math.round(w),tam,ps.map(a=>a[0]).join(' '))}
  return{e,L,tick(t,g={}){const v=t>=ps[0][1]-.05&&t<fora+N*.014+.34;e.style.display=v||ja?'block':'none';if(!v&&!ja)return;
    e.style.transform=`translate(calc(${tx} + ${g.x||0}px),${g.y||0}px) rotate(${g.r||0}deg) scale(${g.sx??g.s??1},${g.sy??g.s??1})`;e.style.opacity=g.o??1;
    for(const l of L){const q=ja?1:P(t,l.t-.05,dur),a=oX(q),k=P(t,l.t+.10,.5),u=P(t,fora+l.n*Math.min(.012,.13/N),.3),w=iC(u),h=g.h?g.h(l,N):{x:0,y:0,r:0};
      let X=(1-a)*.10*tam+h.x,Y=(1-a)*.62*tam+h.y,R=(1-a)*(f=='i'?16:22)+h.r,B=(1-a)*.16*tam,O=cl(q*3.2);
      let SX=1,SY=1;
      if(l.m=='cai'){const a=t-l.t-.17,e=a>0?treme(a+.04,4,9)*.5:0,c=iQ(P(t,l.t-.05,.22));Y=-(1-c)*1.5*tam;X=0;R=(1-c)*(l.n%2?9:-9);B=0;O=t>l.t-.05?1:0;SY=c<1?1.16:1-e;SX=c<1?.92:1+e*.6}
      else if(l.m=='pula'){const c=P(t,l.t-.06,.40),a=t-l.t-.34,e=a>0?treme(a+.03,3.6,8)*.34:0;X=-(1-c)*.55*tam;Y=-4*c*(1-c)*.62*tam+(1-c)*.34*tam;R=(1-c)*-26;B=(1-c)*.05*tam;SY=1-e;SX=1+e*.6}
      else if(l.m=='bloco'){const c=P(t,l.t-.05,.15),a=t-l.t-.10,e=a>0?treme(a,4.2,8)*.16:0,k=mix(1.75,1,iQ(c))+e;X=(l.i-(l.N-1)/2)*tam*.42*(k-1);Y=-(1-c)*.35*tam;R=0;B=(1-c)*.05*tam;O=c;SX=SY=k}
      if(u>0){if(sai=='sobe'){Y-=w*.7*tam;R-=w*12}else if(sai=='desce'){Y+=w*.9*tam;R+=w*14}else{X+=w*(l.n-N/2)*tam*.5;Y-=w*tam*.3;R+=w*(l.n-N/2)*12}B+=w*.20*tam;O*=1-iQ(u)}
      l.s.style.transform=`translate(${X}px,${Y}px) rotate(${R}deg)${SX!=1||SY!=1?` scale(${SX},${SY})`:''}`;l.s.style.opacity=O;l.s.style.filter=B>.3?`blur(${B.toFixed(1)}px)`:'none';if(!letra)l.s.style.color=ja?c:cor(ac,c,ioC(k))}}}}
// ---- GEMA: esfera renderizada em 3D. k = esticada (squash & stretch) na direcao ang, preservando volume
export class Gema{constructor(p,z=20){this.e=$(`<img class=abs src="/assets/pecas/gema.png" style="left:0;top:0;width:1000px;height:1000px;margin:-500px 0 0 -500px;z-index:${z}">`,p)}
  set(x,y,r,{k=1,ang=0,o=1,b=0}={}){const s=r*2/.907/1000;this.e.style.display=o>0&&r>0?'block':'none';this.e.style.transform=`translate(${x}px,${y}px) rotate(${ang}deg) scale(${s*k},${s/Math.sqrt(k)}) rotate(${-ang}deg)`;this.e.style.opacity=o;this.e.style.filter=b>.2?`blur(${b}px)`:'none'}}
// velocidade -> esticada e angulo, para arcos
export const voo=(f,t,g=.00022,d=.004)=>{const a=f(t-d),b=f(t+d),vx=(b[0]-a[0])/d/2,vy=(b[1]-a[1])/d/2,v=Math.hypot(vx,vy);return{k:1+Math.min(.55,v*g),ang:Math.atan2(vy,vx)*180/Math.PI}};
// ---- imagens e quadros 3D
const cache=new Map();export const pega=u=>{if(!cache.has(u)){const i=new Image;i.src=u;cache.set(u,i.decode().then(()=>i,()=>null));if(cache.size>90)for(const k of cache.keys()){if(k.includes('/quadros3d/')){cache.delete(k);break}}}return cache.get(u)};
export const tela=(p,z=1)=>{const c=$(`<canvas class=abs width=1080 height=1920 style="left:0;top:0;z-index:${z}"></canvas>`,p);c.g=c.getContext('2d');c.limpa=()=>{c.g.setTransform(1,0,0,1,0,0);c.g.globalAlpha=1;c.g.globalCompositeOperation='source-over';c.g.clearRect(0,0,1080,1920)};return c};
// ---- fogos: rastros dourados com queda
export function fogo(g,t,t0,x,y,R,cores,seed,N=84,vida=1.7){const q=t-t0;
  if(q<0&&q>-.42){const p=(q+.42)/.42,Y=mix(2050,y,oC(p));g.globalCompositeOperation='lighter';for(let i=0;i<10;i++){g.globalAlpha=(1-i/10)*.8*(1-p*.5);g.fillStyle='#FFD27A';g.beginPath();g.arc(x+Math.sin(p*9+i*.3)*3,Y+i*13,4.5-i*.35,0,7);g.fill()}return}
  if(q<0||q>vida)return;const r=rng(seed);g.globalCompositeOperation='lighter';
  const fl=Math.exp(-q*16);if(fl>.02){const gr=g.createRadialGradient(x,y,0,x,y,R*.9);gr.addColorStop(0,`rgba(255,220,150,${.75*fl})`);gr.addColorStop(1,'rgba(255,170,60,0)');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(x-R,y-R,2*R,2*R)}
  const pos=(a,v,u)=>{const e=1-Math.exp(-3.4*u);return[x+Math.cos(a)*R*v*e,y+Math.sin(a)*R*v*e+R*.34*u*u]};
  for(let i=0;i<N;i++){const a=i/N*6.283+r()*.12,v=.45+.55*Math.sqrt(r()),c=cores[i%cores.length],f=(1-q/vida)**1.3,cint=q>.7?.45+.55*Math.sin(t*60+i*7):1;let[px,py]=pos(a,v,q);
    for(let j=1;j<7;j++){const u=Math.max(0,q-j*.030),[qx,qy]=pos(a,v,u);g.globalAlpha=f*cint*(1-j/7);g.strokeStyle=c;g.lineWidth=(5.2-j*.6)*(R/420);g.lineCap='round';g.beginPath();g.moveTo(px,py);g.lineTo(qx,qy);g.stroke();px=qx;py=qy}
    const[hx,hy]=pos(a,v,q);g.globalAlpha=f*cint;g.fillStyle='#FFF4D8';g.beginPath();g.arc(hx,hy,3.3*R/420,0,7);g.fill()}}
// ---- cascas de ovo: cacos com sombra, em arcos
export function cacos(g,t,t0,{n=26,x=540,y=620,v=1500,seed=1}={}){const q=t-t0;if(q<0||q>2.2)return;const r=rng(seed);
  for(let i=0;i<n;i++){const a=-Math.PI/2+(r()-.5)*Math.PI*1.25,s=v*(.5+.7*r()),d=1.5+r(),e=(1-Math.exp(-d*q))/d,X=x+(r()-.5)*300+Math.cos(a)*s*e,Y=y+(r()-.5)*190+Math.sin(a)*s*e+900*q*q,R0=(13+r()*25)*Math.min(1,q/.13),ro=r()*6.28+q*(r()-.5)*13,fl=Math.cos(q*(4+r()*6)+r()*6),k=5+(i%2),P0=[...Array(k)].map((_,j)=>{const b=(j+r()*.55)/k*6.283,m=R0*(.66+.5*r());return[Math.cos(b)*m,Math.sin(b)*m]});
    const des=(ox,oy,c)=>{g.save();g.translate(X+ox,Y+oy);g.rotate(ro);g.scale(1,Math.max(.12,Math.abs(fl)));g.fillStyle=c;g.beginPath();P0.forEach((p,j)=>g[j?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.fill();g.restore()};
    des(9,15,'rgba(110,40,0,.28)');des(0,0,fl>0?'#FFEBDA':'#E8B795');if(fl>0)des(-1.5,-2,'#FFF6EC')}}
// ---- apaga parte do que foi desenhado atras de um texto (caixa de borda macia)
export function livra(g,cx,cy,w,h,a=.7){if(a<=0)return;g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.globalAlpha=a;g.filter='blur(34px)';g.fillStyle='#000';g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,h/2);g.fill();g.restore()}
