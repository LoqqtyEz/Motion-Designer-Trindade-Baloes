// Monta a linha do tempo: cada cena dura o que a fala pede e os cortes caem na batida da música.
const MIN={gancho:1.75,impacto:1.5,marca:2.5,produto:1.25,orbita:3,perfil:3,conversa:2.75,final:3.75};
const limpa=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
export const palavras=s=>(s||'').replace(/[*|]/g,' ').trim().split(/\s+/).filter(Boolean);
export function planejar(roteiro,voz={}){const meia=60/(roteiro.bpm||120)/2;let t=0;
 const cenas=roteiro.cenas.map((c,i)=>{const v=voz[i],atraso=c.atraso??(i?.06:.10),minimo=c.duracao??MIN[c.tipo]??2,respiro=c.respiro??.18;let d=Math.max(minimo,v?atraso+v.dur+respiro:0);if(!c.duracao)d=Math.ceil(d/meia-.05)*meia;const t0=t,t1=t+d;t=t1;
  // tempo de cada palavra da tela = momento em que ela é dita
  const tela=[...palavras(c.texto),...palavras(c.texto2)],ditas=(v?.palavras||[]).map(([w,a])=>[limpa(w),t0+atraso+a]);let k=0;const ts=tela.map(w=>{for(let j=k;j<ditas.length;j++)if(ditas[j][0]==limpa(w)){k=j+1;return ditas[j][1]}return null});
  const passo=Math.min(.26,(d*.55)/Math.max(1,tela.length));ts.forEach((x,j)=>{if(x!=null)return;const a=j?ts[j-1]:null;let b=j+1;while(b<ts.length&&ts[b]==null)b++;ts[j]=a==null?(ts[b]!=null?Math.max(t0,ts[b]-passo*(b-j)):t0+.05):ts[b]!=null?a+(ts[b]-a)/(b-j+1):a+passo});
  return{...c,t0,t1,vozEm:v?t0+atraso:null,arquivoVoz:v?.arquivo||null,tempos:ts}});
 return{...roteiro,fps:roteiro.fps||30,duracao:t,cenas}}
