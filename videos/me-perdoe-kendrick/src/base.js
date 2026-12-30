// Ferramentas de cena: elementos, texto animado por letra, transicoes, eventos de som.
import {lim,mix,P,ease,mola,molaV,ss} from './easing.js';
export const $=(h,p)=>{const d=document.createElement('template');d.innerHTML=h.trim();const e=d.content.firstElementChild;p&&p.append(e);return e};
export const st=(e,o)=>{for(const k in o)e.style[k]=o[k]};
export const T=(e,{x=0,y=0,s=1,sx=s,sy=s,r=0,o=1,b=0,pre='',pos=''})=>{e.style.transform=`${pre}translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})${pos}`;e.style.opacity=lim(o);e.style.filter=b>.2?`blur(${b.toFixed(2)}px)`:'none'};
const cache={};
export async function carregaIcones(l){await Promise.all(l.map(async n=>{cache[n]=(await (await fetch(`/node_modules/lucide-static/icons/${n}.svg`)).text()).match(/<svg[\s\S]*?>([\s\S]*)<\/svg>/)[1]}))}
export const ic=(n,s=48,extra='')=>`<svg class=ic width=${s} height=${s} viewBox="0 0 24 24" style="${extra}">${cache[n]}</svg>`;
export const eventos=[];export const som=(t,tipo,o={})=>{eventos.push({t:+t.toFixed(3),tipo,...o})};
export const borroes=[];export const rapido=(a,b)=>borroes.push([a,b]); // trechos com movimento forte -> mais amostras de motion blur
// ---- frase: palavras entram uma a uma; a linha se recentraliza; cada letra tem mola propria (overlap)
export class Frase{
 constructor(p,{y,tam=96,linhas,cor='inherit',de='#FF9F1A',lead=1.06,max=960,esq,peso,forte=1}){this.L=[];this.de=de;this.forte=forte;this.cor=cor;let Y=y;
  for(const ln of linhas){const o=Array.isArray(ln)?{w:ln}:ln;let tm=o.tam||tam;const el=$(`<div class=linha style="top:${Y}px;font-size:${tm}px;color:${cor};${peso?`font-weight:${peso};`:''}"><i></i></div>`,p),box=el.firstChild;
   if(esq!=null)st(el,{textAlign:'left',left:esq+'px'});
   const W=o.w.map(([tx,t,opt={}],i)=>{const s=$('<span class=pal></span>',box);const cs=[...tx].map(c=>{const b=$('<b></b>',s);b.textContent=c;return b});if(i<o.w.length-1)$('<span class=pal> </span>',box);return{s,cs,t,...opt}});
   const w0=box.getBoundingClientRect().width;if(w0>max){tm*=max/w0;el.style.fontSize=tm+'px'}
   const l={el,box,W,tm,y:Y,sai:o.sai,o};l.w=box.offsetWidth;for(const w of W){w.x1=w.s.offsetLeft+w.s.offsetWidth;w.lar=w.s.offsetWidth;w.of=w.cs.map(b=>b.offsetLeft-w.s.offsetLeft)
     if(w.grad){w.cs.forEach((b,i)=>st(b,{backgroundImage:`linear-gradient(100deg,${w.grad})`,backgroundRepeat:'no-repeat',backgroundSize:`${w.lar+tm*.2}px 100%`,backgroundPosition:`${-w.of[i]-tm*.1}px 0`,webkitBackgroundClip:'text',color:'transparent'}))}
     if(w.sub){w.u=$(`<span class=abs style="height:${tm*.055}px;border-radius:9px;background:${w.sub};transform-origin:0 50%;left:${w.s.offsetLeft}px;width:${w.lar}px;top:${tm*1.02}px;box-shadow:0 0 26px ${w.sub}"></span>`,box);box.style.position='relative'}}
   this.L.push(l);Y+=tm*lead+(o.gap||0)}
  this.fim=Y;this.esq=esq}
 tick(t,{y=0,o=1}={}){for(const l of this.L){let E=0;for(const w of l.W){const a=E;E=a+(w.x1-(w._p||0));w._p=w.x1}for(const w of l.W)w._p=0;
   // recentraliza conforme as palavras chegam
   let e=0,ant=0;l.W.forEach((w,i)=>{e+=(w.x1-ant)*(i?ease.easy(P(t,w.t-.12,.5)):1);ant=w.x1});const dx=this.esq!=null?0:(l.w-e)/2;
   l.el.style.transform=`translate(${dx.toFixed(2)}px,${y}px)`;l.el.style.opacity=o;
   for(const w of l.W){const n=w.cs.length,de=w.de||this.de;const q=P(t,w.t-.07,.3),bl=(1-ease.sai(q))*22;w.s.style.filter=bl>.3?`blur(${bl.toFixed(1)}px)`:'none';w.s.style.opacity=ease.sai(lim(q*1.6));
     w.cs.forEach((b,i)=>{const u=t-w.t+.06-i*Math.min(.022,.16/n),m=mola(u,2.5,8),v=molaV(u,2.5,8),k=(1-m)*this.forte,[sx,sy]=ss(v*.028*this.forte);
      const bow=w.curva?w.curva(t,i,n):0,pl=w.pulo?w.pulo(t,i,n):[0,0];const [qx,qy]=ss(pl[1]);
      b.style.transform=`translate(${(k*34).toFixed(2)}px,${(k*l.tm*.55+pl[0]).toFixed(2)}px) rotate(${(k*7+bow).toFixed(2)}deg) scale(${(sx*qx).toFixed(4)},${(sy*qy).toFixed(4)})`;
      if(!w.grad){const c=ease.suave(P(t,w.t+.05+i*.015,.3));b.style.color=w.cor?w.cor:c<1?`color-mix(in srgb,${de} ${((1-c)*100).toFixed(0)}%,${this.cor=='inherit'?'currentcolor':this.cor})`:''}});
     if(w.u){const k=ease.sai(P(t,w.t+.12,.45));w.u.style.transform=`scaleX(${k})`}}}}
}
// ---- cenas com transicao de camera sobreposta
export const cenas=[],SOBRA=.13; // cada cena continua SOBRA segundos por baixo da seguinte
export function cena(t0,t1,{nome,escura,ent='zoom',sai='zoom',di=.42,ds=.3,som:sm=true},monta){if(sai!='corte')t1+=SOBRA;const pal=document.getElementById('palco'),fr=document.getElementById('frente');
 const el=$(`<div class="cena ${escura?'escura':''}"></div>`,pal),m=$('<div class=mundo></div>',el),ef=$(`<div class="cena ${escura?'escura':''}"></div>`,fr),mf=$('<div class=mundo></div>',ef);el.style.display=ef.style.display='block';
 const tick=monta(m,mf);el.style.display=ef.style.display='none';cenas.push({nome,t0,t1,el,ef,m,mf,ent,sai,di,ds,tick});
 if(t0>0){rapido(t0-.05,t0+.3)}rapido(t1-ds,t1);if(sm&&t0>0)som(t0,'transicao',{pos:cenas.length})}
export function tickCenas(t){let info=null;for(const c of cenas){const on=t>=c.t0&&t<c.t1;c.vis=on;c.el.style.display=c.ef.style.display=on?'block':'none';if(!on)continue;info=c;
  const q=c.t0<=0?1:P(t,c.t0,c.di),e=ease.sai(q),k=ease.entra(P(t,c.t1-c.ds,c.ds));let x=0,y=0,s=1,r=0,o=1,b=0,pos='';
  if(c.ent=='zoom'){s*=mix(.55,1,e);b+=(1-e)*26;o*=lim(q*5)}
  if(c.ent=='perto'){s*=mix(2.1,1,e);b+=(1-e)*26;o*=lim(q*5)}
  if(c.ent=='dir'){x+=(1-e)*1250;r+=(1-e)*7;b+=(1-e)*14}
  if(c.ent=='esq'){x-=(1-e)*1250;r-=(1-e)*7;b+=(1-e)*14}
  if(c.ent=='baixo'){y+=(1-e)*1900;b+=(1-e)*10}
  if(c.ent=='cima'){y-=(1-e)*1900;b+=(1-e)*10}
  if(c.ent=='corte'){s*=mix(1.09,1,e)}
  if(c.sai=='zoom'){s*=mix(1,1.95,k);b+=k*24;o*=1-lim(k*1.25-.25)}
  if(c.sai=='longe'){s*=mix(1,.35,k);b+=k*20;o*=1-lim(k*1.2-.2)}
  if(c.sai=='esq'){x-=k*1300;r-=k*7;b+=k*22}
  if(c.sai=='dir'){x+=k*1300;r+=k*7;b+=k*22}
  if(c.sai=='cima'){y-=k*1950;b+=k*22}
  if(c.sai=='baixo'){y+=k*1950;b+=k*22}
  const v=(t-c.t0);s*=1+v*.011;x+=Math.sin(t*.9)*5;y+=Math.cos(t*.7)*6;r+=Math.sin(t*.55)*.25; // camera viva
  for(const m of[c.m,c.mf])T(m,{x,y,s,r,o,b});c.cam={x,y,s,r,o};c.tick(t,t-c.t0,c)}
 return info}
// posicao de um ponto do mundo na tela (para os objetos 3D acompanharem a camera)
export const naTela=(c,X,Y)=>{const{x,y,s,r}=c.cam,a=r*Math.PI/180,dx=(X-540)*s,dy=(Y-960)*s;return[540+dx*Math.cos(a)-dy*Math.sin(a)+x,960+dx*Math.sin(a)+dy*Math.cos(a)+y]};
