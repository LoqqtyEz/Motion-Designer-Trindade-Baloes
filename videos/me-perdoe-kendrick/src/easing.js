// Curvas de animacao do video (easing, mola e squash & stretch).
export const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,p)=>a+(b-a)*p;
// progresso linear 0..1 entre a e a+d
export const P=(t,a,d)=>lim((t-a)/d);
// cubic-bezier igual ao do After Effects / CSS
export function bezier(x1,y1,x2,y2){
 const c=(a,b,u)=>((1-3*b+3*a)*u+(3*b-6*a))*u*u+3*a*u, dc=(a,b,u)=>3*(1-3*b+3*a)*u*u+2*(3*b-6*a)*u+3*a;
 return x=>{if(x<=0)return 0;if(x>=1)return 1;let u=x;for(let i=0;i<8;i++){const e=c(x1,x2,u)-x,k=dc(x1,x2,u);if(Math.abs(e)<1e-6||Math.abs(k)<1e-6)break;u-=e/k}return c(y1,y2,u)}}
export const ease={
 sai:bezier(.16,1,.3,1),        // expo out: entra rapido e assenta
 entra:bezier(.7,0,.84,0),      // expo in: acelera para sair
 easy:bezier(.33,0,.1,1),       // easy ease com influencia forte no fim
 chicote:bezier(.86,0,.07,1),   // whip: parado, rasga, parado
 suave:bezier(.45,0,.2,1),
 volta:bezier(.34,1.56,.64,1)}; // back out: passa do ponto e volta
// mola amortecida: 0 -> 1 com overshoot (follow-through)
export const mola=(t,f=2.6,d=6.5)=>t<=0?0:1-Math.exp(-d*t)*(Math.cos(2*Math.PI*f*t)+d/(2*Math.PI*f)*Math.sin(2*Math.PI*f*t));
// velocidade da mola: alimenta o squash & stretch
export const molaV=(t,f=2.6,d=6.5)=>{if(t<=0)return 0;const w=2*Math.PI*f;return Math.exp(-d*t)*Math.sin(w*t)*(w+d*d/w)};
// squash & stretch com volume constante. k>0 estica em Y, k<0 achata
export const ss=k=>{const y=Math.exp(lim(k,-.7,.7));return[1/y,y]};
// impacto: achata na batida e balanca ate parar
export const impacto=(t,a=.28,f=3.4,d=7)=>t<0?0:-a*Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
export function sorte(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// caminho suave por pontos [t,x,y,(z)] (Catmull-Rom com tempo)
export function caminho(pts){const n=pts.length,D=pts[0].length-1;return t=>{if(t<=pts[0][0])return pts[0].slice(1);if(t>=pts[n-1][0])return pts[n-1].slice(1);let i=0;while(t>pts[i+1][0])i++;
 const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(n-1,i+2)],h=c[0]-b[0],u=(t-b[0])/h,o=[];
 for(let k=1;k<=D;k++){const m0=(c[k]-a[k])/Math.max(1e-3,c[0]-a[0])*h,m1=(d[k]-b[k])/Math.max(1e-3,d[0]-b[0])*h;o.push((2*u**3-3*u*u+1)*b[k]+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*c[k]+(u**3-u*u)*m1)}return o}}
