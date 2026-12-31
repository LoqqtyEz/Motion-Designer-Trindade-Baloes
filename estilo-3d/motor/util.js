// Matemática de animação. Tudo depende só do tempo: o mesmo segundo gera sempre o mesmo quadro.
export const prende=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const prog=(t,ini,dur)=>prende((t-ini)/dur);            // 0→1 a partir de `ini`, em `dur` segundos
export const mix=(a,b,p)=>a+(b-a)*p;
export const suave=x=>x*x*(3-2*x);
export const sai3=x=>1-(1-x)**3;                                // rápido e freia
export const sai5=x=>1-(1-x)**5;
export const expo=x=>x>=1?1:1-2**(-10*x);
export const entra3=x=>x*x*x;                                   // devagar e acelera
export const vaivem=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
export const volta=(x,s=1.6)=>1+(s+1)*(x-1)**3+s*(x-1)**2;      // passa do ponto e volta
export const mola=(t,f=2.2,d=5)=>t<=0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
export const batida=(t,ini,q=8)=>t<ini?0:Math.exp(-(t-ini)*q);  // pancada que se dissipa
export function sorte(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
export const css=(c,a=1)=>`rgba(${c.map(v=>Math.round(v*255)).join(',')},${a})`;
export const misturaCor=(a,b,p)=>a.map((v,i)=>mix(v,b[i],p));
