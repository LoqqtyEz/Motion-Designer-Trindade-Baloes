// Curvas de easing, molas e interpolacao
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const prog=(t,a,b)=>clamp((t-a)/(b-a));
export const bez=(x1,y1,x2,y2)=>{ // cubic-bezier igual ao grafico de curvas do After
  const f=(a,b,s)=>((1-3*b+3*a)*s+(3*b-6*a))*s*s+3*a*s;
  return x=>{x=clamp(x);let lo=0,hi=1;for(let i=0;i<22;i++){const m=(lo+hi)/2;f(x1,x2,m)<x?lo=m:hi=m}return f(y1,y2,(lo+hi)/2)}};
export const E={lin:x=>clamp(x),inOut:bez(.76,0,.24,1),out:bez(.16,1,.3,1),in:bez(.7,0,.84,0),soft:bez(.45,0,.2,1),
  back:x=>{x=clamp(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2},quadIn:x=>clamp(x)**2,quadOut:x=>1-(1-clamp(x))**2,cubicOut:x=>1-(1-clamp(x))**3,
  whip:bez(.85,0,.1,1)};
// anima de a para b entre t0 e t1
export const an=(t,t0,t1,a,b,e=E.out)=>lerp(a,b,e((t-t0)/(t1-t0)));
// varios keyframes: [[t,v,ease],...] (ease vale para o trecho que CHEGA no keyframe)
export const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){return an(t,k[i-1][0],k[i][0],k[i-1][1],k[i][1],k[i][2]||E.soft)}return k[k.length-1][1]};
// mola amortecida 0->1 com overshoot
export const spring=(t,t0,f=2.6,z=.42)=>{t-=t0;if(t<=0)return 0;const w=f*6.2832,d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
// balanco que nasce num impacto e morre (1 -> 0 oscilando)
export const wob0=(t,t0,f=4,k=7)=>t<t0?0:Math.exp(-(t-t0)*k)*Math.cos((t-t0)*f*6.2832);
export const wob=(t,t0,f=4,k=7)=>wob0(t,t0,f,k)*Math.min(1,Math.max(0,(t-t0)/.05)); // com ataque curto, sem salto
export const wobs=(t,t0,f=4,k=7)=>t<t0?0:Math.exp(-(t-t0)*k)*Math.sin((t-t0)*f*6.2832);
export const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const hex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
export const mix3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
