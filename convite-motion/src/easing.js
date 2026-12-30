// Curvas de easing do projeto (equivalentes ao Easy Ease / Flow do After Effects).
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,p)=>a+(b-a)*p;
export const P=(t,a,d)=>cl((t-a)/d);                       // progresso 0..1 a partir de a, com duracao d
export const bez=(x1,y1,x2,y2)=>x=>{                        // cubic-bezier igual ao do graph editor
  if(x<=0)return 0;if(x>=1)return 1;let s=x;
  for(let i=0;i<7;i++){const f=3*(1-s)**2*s*x1+3*(1-s)*s*s*x2+s**3-x,d=3*(1-s)**2*x1+6*(1-s)*s*(x2-x1)+3*s*s*(1-x2);if(Math.abs(d)<1e-6)break;s-=f/d}
  return 3*(1-s)**2*s*y1+3*(1-s)*s*s*y2+s**3};
export const E={
  suave:bez(.65,0,.35,1), flow:bez(.83,0,.12,1), chicote:bez(.9,0,.05,1), saida:bez(.12,.9,.2,1), entrada:bez(.7,0,.9,.35),
  outC:x=>1-(1-x)**3, outE:x=>x>=1?1:1-2**(-10*x), inC:x=>x*x*x, inE:x=>x<=0?0:2**(10*x-10),
  back:(x,s=1.7)=>1+(s+1)*(x-1)**3+s*(x-1)**2, inBack:(x,s=1.7)=>(s+1)*x**3-s*x*x};
// mola: passa do ponto e assenta (overshoot). u = segundos desde o inicio
export const mola=(u,f=2.4,d=7)=>u<=0?0:1-Math.exp(-d*u)*Math.cos(2*Math.PI*f*u);
// squash & stretch com volume preservado: k>0 achata, k<0 estica
export const ss=k=>({sx:1+k,sy:1/(1+k)});
// impacto elastico: achata no contato e oscila ate parar
export const impacto=(u,a=.3,f=3.6,d=9)=>u<0?0:a*Math.exp(-d*u)*Math.cos(2*Math.PI*f*u);
// queda com quiques: devolve deslocamento y (negativo = acima do chao) e squash
export function queda(t,t0,h,dur=.32,n=2,r=.32){
  const u=t-t0;if(u<0)return{y:-h,k:-.22,hit:-1};
  if(u<dur){const q=u/dur;return{y:-h*(1-q*q),k:-.30*q,hit:-1}}
  let c=dur,A=h*r*r,T=dur*2*r;
  for(let i=0;i<n;i++){if(u<c+T){const q=(u-c)/T,y=-4*A*q*(1-q);const v=Math.abs(1-2*q);return{y,k:impacto(u-c,.34*(.55**i),3.2,13)*cl((u-c)/.05)-(1-cl((u-c)/.05))*(i?.05:.26)-.10*v*(.6**i)*cl((q-.2)/.2),hit:i}}
    c+=T;A*=r;T*=Math.sqrt(r)}
  return{y:0,k:impacto(u-c,.10,3.2,11)*cl((u-c)/.05),hit:n}}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
