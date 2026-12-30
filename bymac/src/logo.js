// Logo ByMac redesenhada em vetor a partir da foto de perfil.
// Pontos: [x, y, raio do canto]
export const MONO=[[136.2,92,.6],[106.6,72.4,3],[98.6,76.6,4],[98.6,150.6,4],[106.2,156.2,4],[148.6,126.2,4],[148.2,121,2.5],[136.6,112.4,1.2],[132.4,112.4,1.2],[127.6,116.2,.6],[138,124.2,.6],[107,145.9,.4],[107,82,.4],[127.6,96.8,.6],[114.8,106.8,.6],[120.8,111,.8],[125.2,109.4,1],[163.8,82,.4],[163.8,152.6,.4],[172.4,147.4,2],[172.4,77.4,4],[165,72.2,3]];
const box=(a,b,c,d,r)=>[[a,b,r],[c,b,r],[c,d,r],[a,d,r]];
export const TXT=[
 {o:[[58.5,189.4,.6],[58.5,166.4,.6],[78,166.4,2.6],[78,175.8,1],[76.6,177.5,.6],[80,180,1.2],[80,189.4,2.8]],h:[box(63.8,171.4,73.4,175.2,.8),box(63.8,179.6,75.2,184.3,.8)]},
 {o:[[84.6,166.4,.4],[90,166.4,.4],[94.6,173.9,.4],[99.2,166.4,.4],[104.6,166.4,.4],[97.9,180.6,.8],[97.9,189.4,.4],[92.6,189.4,.4],[92.6,180.9,.8]],h:[]},
 {o:[[123.9,189.4,.4],[123.9,166.4,.6],[134,166.4,.6],[138.2,178.6,.4],[143.2,166.4,.6],[153,166.4,.6],[153,189.4,.4],[148,189.4,.4],[147.6,174.4,.4],[141.4,189.4,.4],[136,189.4,.4],[129.9,174.4,.4],[128.8,189.4,.4]],h:[]},
 {o:[[162,189.4,.4],[162,166.4,3.4],[180.8,166.4,2.6],[180.8,189.4,.4],[176,189.4,.4],[176,183.2,.4],[166.8,183.2,.4],[166.8,189.4,.4]],h:[box(166.8,171.5,176,177.8,.8)]},
 {o:[[189.6,189.4,3.2],[189.6,166.4,3.2],[208.6,166.4,2.6],[208.6,173.4,.4],[204.4,173.4,.4],[203.2,171.4,.4],[194.4,171.4,1],[194.4,184.3,1],[203.2,184.3,.4],[204.4,182.2,.4],[208.6,182.2,.4],[208.6,189.4,2.8]],h:[]}];
// desenha um poligono de cantos arredondados em qualquer alvo com moveTo/lineTo/quadraticCurveTo
export function poly(g,pts,f=(x,y)=>[x,y]){
  const n=pts.length;
  for(let i=0;i<n;i++){
    const [px,py]=pts[(i+n-1)%n],[x,y,r=0]=pts[i],[nx,ny]=pts[(i+1)%n];
    const a=Math.hypot(px-x,py-y),b=Math.hypot(nx-x,ny-y),q=Math.min(r,a/2,b/2);
    const s=f(x+(px-x)/a*q,y+(py-y)/a*q),e=f(x+(nx-x)/b*q,y+(ny-y)/b*q),c=f(x,y);
    i?g.lineTo(...s):g.moveTo(...s);g.quadraticCurveTo(...c,...e)}
  g.closePath()}
const rec=()=>{let d='';return{moveTo:(x,y)=>d+=`M${x.toFixed(2)} ${y.toFixed(2)}`,lineTo:(x,y)=>d+=`L${x.toFixed(2)} ${y.toFixed(2)}`,quadraticCurveTo:(a,b,c,e)=>d+=`Q${a.toFixed(2)} ${b.toFixed(2)} ${c.toFixed(2)} ${e.toFixed(2)}`,closePath:()=>d+='Z',get d(){return d}}};
export const monoD=(()=>{const g=rec();poly(g,MONO);return g.d})();
const sk=(x,y)=>[x+(189.4-y)*.15,y];
export const txtD=TXT.map(l=>{const g=rec();poly(g,l.o,sk);l.h.forEach(h=>poly(g,h,sk));return g.d});
let uid=0;
export const gradDefs=id=>`<linearGradient id="${id}m" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="#2F6FB4"/><stop offset=".42" stop-color="#46A6EC"/><stop offset=".62" stop-color="#3F97DC"/><stop offset="1" stop-color="#2C5EA8"/></linearGradient><linearGradient id="${id}t" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2F6FB4"/><stop offset=".5" stop-color="#4BB0F2"/><stop offset="1" stop-color="#2F6FB4"/></linearGradient>`;
export function monoSVG(size,fill){const id='g'+uid++;return `<svg class="mono" viewBox="92 66 87 97" width="${size}" height="${size*97/87}"><defs>${gradDefs(id)}</defs><path d="${monoD}" fill="${fill||`url(#${id}m)`}" fill-rule="evenodd"/></svg>`}
export function logoSVG(w){const id='g'+uid++;return `<svg class="logo" viewBox="50 64 171 142" width="${w}" height="${w*142/171}" style="overflow:visible"><defs>${gradDefs(id)}</defs><g class="lm"><path d="${monoD}" fill="url(#${id}m)" fill-rule="evenodd"/></g><rect class="ll" x="57.6" y="159.4" width="156.6" height="3" rx=".4" fill="#fff"/>${txtD.map(d=>`<g class="lt"><path d="${d}" fill="url(#${id}t)" fill-rule="evenodd"/></g>`).join('')}<g class="la"><text x="0" y="0" transform="translate(136.8 200.4) skewX(-9)" font-family="Orbitron" font-weight="800" font-size="10.4" fill="#fff" textLength="72" lengthAdjust="spacingAndGlyphs">ALPHAVILLE</text></g></svg>`}
