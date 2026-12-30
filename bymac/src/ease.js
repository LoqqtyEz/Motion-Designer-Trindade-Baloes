// Curvas de easing, molas e utilitarios de squash & stretch.
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const prog=(t,a,d)=>clamp((t-a)/d);
export const outExpo=x=>x>=1?1:1-2**(-10*x);
export const inExpo=x=>x<=0?0:2**(10*x-10);
export const inOutExpo=x=>x<=0?0:x>=1?1:x<.5?2**(20*x-10)/2:(2-2**(-20*x+10))/2;
export const outCubic=x=>1-(1-x)**3;
export const inCubic=x=>x**3;
export const outQuint=x=>1-(1-x)**5;
export const inOutCubic=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;
export const inOutQuint=x=>x<.5?16*x**5:1-(-2*x+2)**5/2;
export const inOutSine=x=>-(Math.cos(Math.PI*x)-1)/2;
export const outBack=(x,s=1.70158)=>1+(s+1)*(x-1)**3+s*(x-1)**2;
export const inBack=(x,s=1.70158)=>(s+1)*x**3-s*x**2;
// cubic-bezier como no After Effects / CSS
export const bezier=(x1,y1,x2,y2)=>x=>{
  if(x<=0)return 0;if(x>=1)return 1;
  let a=0,b=1,u=x;
  for(let i=0;i<22;i++){const v=3*(1-u)**2*u*x1+3*(1-u)*u*u*x2+u**3;if(v<x)a=u;else b=u;u=(a+b)/2}
  return 3*(1-u)**2*u*y1+3*(1-u)*u*u*y2+u**3};
export const snap=bezier(.16,1,.3,1);      // chega rapido e assenta
export const swift=bezier(.76,0,.18,1);    // entrada e saida fortes
// mola amortecida: f = ciclos por segundo, z = amortecimento (menor = mais balanco)
export const spring=(t,f=2.6,z=.42)=>{
  if(t<=0)return 0;const w=2*Math.PI*f,d=w*Math.sqrt(1-z*z);
  return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
// oscilacao que parte de 0, bate em 1 e morre (impacto)
export const wobble=(t,f=4,k=7)=>t<=0?0:Math.exp(-k*t)*Math.sin(2*Math.PI*f*t);
export const pulse=(t,a=.08,r=.35)=>t<=0?0:t<a?outCubic(t/a):Math.exp(-(t-a)/r*3);
// interpola quadros-chave: keys=[[tempo,valor,ease],...] (valor numero ou lista)
export const keys=(t,ks)=>{
  if(t<=ks[0][0])return ks[0][1];
  for(let i=1;i<ks.length;i++)if(t<ks[i][0]){
    const [a,va]=ks[i-1],[b,vb,e=swift]=ks[i],p=e((t-a)/(b-a));
    return Array.isArray(va)?va.map((v,j)=>lerp(v,vb[j],p)):lerp(va,vb,p)}
  return ks[ks.length-1][1]};
// squash & stretch com volume preservado: s>0 estica em Y, s<0 achata
export const squash=s=>{const y=Math.max(.2,1+s);return[1/Math.sqrt(y),y]};
// velocidade numerica de uma funcao do tempo
export const vel=(f,t,h=1/120)=>(f(t+h)-f(t-h))/(2*h);
// ruido suave deterministico
export const noise=(x,s=0)=>Math.sin(x*1.7+s*12.9)*.5+Math.sin(x*2.9+s*4.1)*.3+Math.sin(x*4.7+s*7.7)*.2;
export const rand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
