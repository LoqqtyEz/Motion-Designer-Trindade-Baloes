// Liquid Glass (o visual do expo-glass-effect / iOS 26) com refracao real:
// um mapa de deslocamento calculado a partir da forma da peca dobra o que esta atras dela.
let n=0;
export function vidro(pai,{x,y,w,h,r=h/2,forca=70,borda=.42,tinta='rgba(255,255,255,.10)',desfoque=2.2,z=40,html=''}){
  const id='vd'+n++,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),I=g.createImageData(w,h),B=Math.min(w,h)*borda;
  const sdf=(px,py)=>{const qx=Math.abs(px-w/2)-w/2+r,qy=Math.abs(py-h/2)-h/2+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const d=-sdf(i+.5,j+.5);let dx=0,dy=0;
    if(d>0&&d<B){const nx=sdf(i+1.5,j+.5)-sdf(i-.5,j+.5),ny=sdf(i+.5,j+1.5)-sdf(i+.5,j-.5),l=Math.hypot(nx,ny)||1,u=1-d/B,m=1-Math.sqrt(Math.max(0,1-u*u));dx=nx/l*m;dy=ny/l*m}
    const k=(j*w+i)*4;I.data[k]=128-dx*127;I.data[k+1]=128-dy*127;I.data[k+2]=128;I.data[k+3]=255}
  g.putImageData(I,0,0);
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('style','position:absolute;width:0;height:0');
  const canal=(k,m)=>`<feDisplacementMap in="SourceGraphic" in2="mapa" scale="${forca*k}" xChannelSelector="R" yChannelSelector="G" result="d${m}"/><feColorMatrix in="d${m}" values="${[0,1,2].map(a=>[0,1,2].map(b=>a==b&&a==m?1:0).join(' ')+' 0 0').join(' ')} 0 0 0 1 0" result="c${m}"/>`;
  s.innerHTML=`<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="mapa" preserveAspectRatio="none"/>${canal(1.12,0)}${canal(1,1)}${canal(.88,2)}<feBlend in="c0" in2="c1" mode="screen" result="s"/><feBlend in="s" in2="c2" mode="screen"/></filter>`;
  document.body.append(s);
  const e=document.createElement('div');e.className='vidro';e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;z-index:${z}`;
  e.innerHTML=`<div class=vd-l style="backdrop-filter:blur(${desfoque}px) url(#${id}) saturate(1.5) brightness(1.06);background:${tinta}"></div><div class=vd-b></div><div class=vd-g></div><div class=vd-c>${html}</div>`;
  pai.append(e);return e}
