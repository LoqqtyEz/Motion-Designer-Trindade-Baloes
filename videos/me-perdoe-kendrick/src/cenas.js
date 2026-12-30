import {lim,mix,P,ease,mola,molaV,ss,impacto,sorte,caminho} from './easing.js';
import {criaSeda} from './seda.js';
import {criaObjetos,criaBairro} from './objetos3d.js';
import {$,st,T,ic,carregaIcones,Frase,cena,cenas,tickCenas,naTela,som,eventos,rapido,borroes} from './base.js';
await document.fonts.load('600 60px Sans');await document.fonts.ready;
await carregaIcones(['arrow-up','play','pause','skip-back','skip-forward','heart','heart-crack','bomb','fingerprint','check-check','headphones','crown','star','pen-line','map-pin','message-circle']);
const V=await (await fetch('/vo.json')).json();
const w=(k,i)=>V[k].w[i<0?V[k].w.length+i:i][1],f=(k,i=-1)=>V[k].w[i<0?V[k].w.length+i:i][2];   // inicio / fim de cada palavra falada
const DUR=V.dur,A=n=>`/assets/${n}`,AMB='#FF9F1A',OURO='#FFC45E',GELO='#8FC2FF';
const GC='#1a1009 8%,#7a4306 46%,#ff9f1a 92%',GE='#fff 6%,#ffe3b0 45%,#ff9f1a 96%',GG='#fff 6%,#d8eaff 45%,#5aa2ff 96%';
for(const n of['niink_heroi.png','niink_recorte.png','niink_fundo.jpg','niink_perfil.jpg']){const i=new Image;i.src=A(n);await i.decode()}
const pop=(t,a,fq=2.6,d=7)=>{const m=mola(t-a,fq,d),v=molaV(t-a,fq,d),[x,y]=ss(v*.03);return{sx:Math.max(0,m)*x,sy:Math.max(0,m)*y,o:lim((t-a)*14),b:(1-ease.sai(P(t,a,.22)))*12}};
const voo=[]; // trechos do aviao: {a,b,fn(t)->{x,y,s}}
const aviao=(a,b,pts,o={})=>{const c=caminho(pts);voo.push({a,b,c,...o})};
const pal=(k,i,x,o={})=>[x,w(k,i),o];
// limites das cenas, sempre presos a locucao
const c2=w('02',0)-.16,c3=w('03',0)-.16,c4=w('04',0)-.16,c5=w('05',0)-.16,c6=w('06',0)-.16,c7=w('07',0)-.14,c8=w('08',0)-.14,c9=w('09',0)-.16,c10=w('10',0)-.16,c11=w('11',0)-.16,c13=w('13',0)-.16,c14=w('14',0)-.18,c15=w('15',0)-.16,cF=f('15')+.22;

// 1 — GANCHO: barra "voce ja ouviu a musica" -> play -> titulo gigante
const clique=w('01',5)-.16;
cena(0,c2,{nome:'gancho',sai:'zoom'},m=>{
 const barra=$(`<div class="vidro clr" style="left:80px;top:868px;width:920px;height:184px"></div>`,m);
 const fr=new Frase(barra,{y:58,tam:66,esq:58,max:640,de:'#ffb54a',linhas:[[['Você',-.5],['já',w('01',1)],['ouviu',w('01',2)],['a',w('01',3)],['música',w('01',4)]]]});
 const bt=$(`<div class=abs style="left:752px;top:22px;width:146px;height:140px;border-radius:52px;background:linear-gradient(160deg,#ffc25a,#ff930f);box-shadow:inset 0 4px 0 rgba(255,255,255,.55),0 16px 34px rgba(255,140,10,.5);color:#fff;display:grid;place-items:center">${ic('play',64,'fill:#fff')}</div>`,barra);
 const cur=$(`<svg class=abs style="left:0;top:0;overflow:visible" width=96 height=110 viewBox="0 0 24 27"><path d="M3 2 L3 20 L8 15.6 L11.2 23 L14.6 21.5 L11.4 14.3 L18 14 Z" fill="#1a1009" stroke="#fff" stroke-width="1.9" stroke-linejoin=round /></svg>`,m);
 const cam=caminho([[-.3,930,1560],[.35,800,1330],[clique-.12,872,948],[clique+.1,872,948],[clique+.5,1240,1500]]);
 const ti=new Frase(m,{y:560,linhas:[{w:[['Me',w('01',5),{grad:GC}]],tam:270},{w:[['Perdoe',w('01',6),{grad:GC}]],tam:310},{w:[['Kendrick?',w('01',7),{grad:GC}]],tam:270}],lead:.93,max:1010});
 som(.02,'teclas',{d:w('01',4)});som(clique,'clique');som(clique+.03,'impacto',{g:.9});som(w('01',6),'pop',{g:.5});som(w('01',7),'boom');rapido(clique-.05,clique+.4);
 return(t)=>{const h=t-clique,q=ease.entra(P(h,.05,.24)),sq=impacto(h,.1,4,9);const[sx,sy]=ss(sq);
  T(barra,{s:1+.03*Math.sin(t*2),sx:mix(1,.16,q)*sx,sy:mix(1,.7,q)*sy,o:1-lim((q-.55)*2.4),b:q*26,x:q*310,y:Math.sin(t*2.1)*4});
  const k=h<-.1?1:h<0?mix(1,.8,(h+.1)/.1):1+.2*(1-Math.exp(-h*9));T(bt,{s:k});fr.tick(t);
  const[x,y]=cam(t);T(cur,{x,y,s:h>-.1&&h<.08?.82:1,o:1-P(h,.1,.18),b:P(h,.1,.2)*8});ti.tick(t)}
});
aviao(clique,c2+.1,[[clique,905,960,.3],[clique+.22,700,1240,1.2],[clique+.55,200,1330,1.15],[clique+.85,230,540,.95],[clique+1.2,760,430,.95],[clique+1.55,1010,1000,1.1],[Math.max(clique+2,c2-.1),1000,1600,1.3],[Math.max(clique+2.3,c2+.2),1500,1500,1.6]]);

// 2 — PERFIL -> FOTO -> pedido
cena(c2,c3,{nome:'niink',escura:1,sai:'esq'},(m,F)=>{
 const mo=w('02',3)-.1;
 const wr=$(`<div class=abs style="left:540px;top:1120px;width:0;height:0;perspective:1700px"></div>`,m),cd=$(`<div class=abs style="transform-style:preserve-3d"></div>`,wr);
 const cx=$(`<div class=abs style="overflow:hidden;background:#1a0f07;box-shadow:0 0 0 3px rgba(255,214,150,.75),0 0 90px rgba(255,150,30,.5),0 50px 90px rgba(0,0,0,.6)"><img class=abs src="${A('niink_fundo.jpg')}"></div>`,cd),fu=cx.firstChild;
 const rc=$(`<div class=abs style="overflow:hidden"><img class=abs src="${A('niink_recorte.png')}"></div>`,cd),re=rc.firstChild;
 const pf=$(`<div class=abs style="width:700px;height:210px;left:-350px;top:-105px"><div class=abs style="left:14px;top:14px;width:182px;height:182px;border-radius:50%;background:conic-gradient(#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#d62976,#feda75)" id=anel></div><img class=abs src="${A('niink_perfil.jpg')}" style="left:22px;top:22px;width:166px;height:166px;border-radius:50%;border:6px solid #1a0f07"><div class=abs style="left:226px;top:44px;font-size:72px;font-weight:640;letter-spacing:-.04em;color:#fff">NIINK</div><div class="abs mini" style="left:228px;top:126px;color:#ffd9a0">@niink · 204 mil seguidores</div></div>`,cd),an=pf.querySelector('#anel');
 const a=new Frase(m,{y:262,tam:104,linhas:[[pal('02',0,'Nela,'),pal('02',1,'o'),pal('02',2,'Niink',{grad:GE})],[pal('02',3,'pede'),pal('02',4,'perdão',{grad:GE,sub:AMB})]]});
 const bal=$(`<div class=balao style="left:96px;top:1392px;border-radius:52px 52px 52px 14px;transform-origin:0 100%">me perdoe, Kendrick</div>`,m);
 const g=new Frase(F,{y:800,linhas:[{w:[pal('02',8,'E'),pal('02',9,'o'),pal('02',10,'motivo'),pal('02',11,'é')],tam:104},{w:[pal('02',12,'genial.',{grad:GE,sub:AMB})],tam:250}],max:980});
 const tb=w('02',4)+.12;som(mo,'morph');som(tb,'balao');som(w('02',12),'brilho');som(c2+.1,'pop');rapido(mo,mo+.35);rapido(tb,tb+.2);
 return(t,u)=>{const e=mola(t-mo,1.9,7.5),q=lim(e),v=molaV(t-mo,1.9,7.5),dim=ease.suave(P(t,w('02',8)-.12,.4));
  const W=mix(700,760,e),H=Math.max(180,mix(210,1040,e)),R=mix(105,64,q);
  for(const k of[cx,rc]){st(k,{width:W+'px',height:(k==rc?H+190:H)+'px',left:-W/2+'px',top:-H/2-(k==rc?190:0)+'px',borderRadius:k==rc?`0 0 ${R}px ${R}px`:R+'px'})}
  const par=Math.sin(u*1.1)*13,iw=1000,ix=(W-iw)/2-16;st(fu,{width:iw*1.16+'px',left:ix-iw*.08-par+'px',top:-230+'px',opacity:lim(e*1.6-.3)});st(re,{width:iw+'px',left:ix+par*.7-20+'px',top:(-230+190+mix(260,0,ease.sai(P(t,mo+.08,.6))))+'px',opacity:lim((t-mo-.06)*9)});
  T(pf,{o:1-lim((t-mo)*8),b:lim((t-mo)*8)*12});an.style.transform=`rotate(${t*130}deg)`;
  const pu=pop(t,c2+.02,2.4,7),[sx,sy]=ss(v*.022);cd.style.transform=`rotateY(${mix(-10,9,ease.suave(P(t,mo,2.6)))*q}deg) rotateX(${3*q}deg) rotate(${-2.2*q}deg) scale(${pu.sx*sx*(1-.12*dim)},${pu.sy*sy*(1-.12*dim)}) translateY(${dim*60}px)`;
  cd.style.filter=dim>.01?`blur(${dim*16}px) brightness(${1-.62*dim})`:'none';
  const vai=P(t,w('02',7)+.02,.24),bp=pop(t,tb-.06,2.8,7);T(bal,{sx:bp.sx*mix(1,.1,ease.entra(vai)),sy:bp.sy*mix(1,.5,ease.entra(vai)),o:bp.o*(1-vai*.9),b:bp.b+vai*14,r:-3+(1-bp.o)*8});
  a.tick(t,{o:1-dim,y:-dim*60});g.tick(t)}
});
{const s0=w('02',7)+.18;aviao(s0,s0+.95,[[s0,420,1440,.4],[s0+.2,820,1330,1.1],[s0+.45,900,820,1.25],[s0+.7,420,520,1.4],[s0+.95,-300,300,1.8]])}

// 3 — FAIXA 14
cena(c3,c4,{nome:'faixa',escura:1,ent:'dir',sai:'zoom'},m=>{
 const wr=$(`<div class=abs style="left:540px;top:1010px;width:0;height:0;perspective:1500px"></div>`,m),pi=$(`<div class=abs style="transform-style:preserve-3d"></div>`,wr),rs=sorte(5),ln=[];
 for(let i=1;i<=16;i++){const h=i==14;ln.push($(`<div class="vidro ${h?'':'esc'}" style="left:-430px;top:-66px;width:860px;height:132px;border-radius:44px;${h?'':'backdrop-filter:none'}"><div class=abs style="left:46px;top:32px;font-size:62px;font-weight:620;letter-spacing:-.04em;color:${h?'#fff':'rgba(255,220,170,.55)'}">${String(i).padStart(2,'0')}</div>${h?`<div class=abs style="left:168px;top:36px;font-size:54px;font-weight:620;letter-spacing:-.045em;color:#fff;white-space:nowrap">Me Perdoe Kendrick</div><div class=abs id=eq style="right:44px;top:38px;width:60px;height:56px"></div>`:`<div class=abs style="left:168px;top:42px;width:${220+rs()*260}px;height:20px;border-radius:9px;background:rgba(255,224,180,.26)"></div><div class=abs style="left:168px;top:76px;width:${110+rs()*150}px;height:14px;border-radius:9px;background:rgba(255,224,180,.13)"></div>`}</div>`,pi))}
 const eq=ln[13].querySelector('#eq'),bs=[0,1,2,3].map(i=>$(`<div class=abs style="left:${i*16}px;bottom:0;width:10px;height:56px;border-radius:6px;background:#fff;transform-origin:50% 100%"></div>`,eq));
 const a=new Frase(m,{y:300,linhas:[{w:[pal('03',0,'Faixa'),pal('03',1,'14',{grad:GE})],tam:150}]});
 const b=new Frase(m,{y:1446,linhas:[{w:[pal('03',2,'de'),pal('03',3,'Ainda'),pal('03',4,'no'),pal('03',5,'Mesmo'),pal('03',6,'Bairro')],tam:92}]});const d=$(`<div class="fonte" style="top:1572px;opacity:.7;color:#ffd9a0;font-size:36px">álbum de estreia · outubro de 2024</div>`,m);
 const ch=w('03',1)+.06;for(let i=0;i<9;i++)som(mix(c3+.12,ch,1-(1-i/9)**2),'tic',{g:.35+i*.04});som(ch,'trava');rapido(c3,ch+.1);
 return(t)=>{const pr=ease.easy(P(t,c3+.02,ch-c3+.12)),pos=mix(-1.5,13,pr),hi=mola(t-ch,2.6,7),v=molaV(t-ch,2.6,7);
  pi.style.transform=`rotateX(${mix(26,13,pr)}deg) rotateY(${-13+4*Math.sin(t)}deg) rotate(${4}deg)`;
  ln.forEach((e,i)=>{const o=i-pos,h=i==13,z=h?hi*120:-Math.abs(o)*34*lim(hi),g=Math.sign(o)*Math.min(1,Math.abs(o))*26*lim(hi);const[sx,sy]=h?ss(v*.018):[1,1];
   e.style.transform=`translate3d(0,${(o*150+g).toFixed(1)}px,${z.toFixed(1)}px) scale(${sx},${sy})`;const ab=Math.abs(o);e.style.opacity=lim(3.9-ab)*(h?1:mix(1,.55,lim(hi)));e.style.filter=!h&&ab>1.2?`blur(${Math.min(9,(ab-1.2)*4).toFixed(1)}px)`:'none'});
  bs.forEach((b,i)=>b.style.transform=`scaleY(${.35+.65*Math.abs(Math.sin(t*(7+i*1.7)+i*2))})`);a.tick(t);b.tick(t);d.style.opacity=.75*ease.sai(P(t,w('03',5),.4))}
});

// 4 — 2024: KENDRICK x DRAKE
const bate=w('04',-1)+.02;
cena(c4,c5,{nome:'guerra',escura:1,sai:'perto'},(m)=>{
 const a=new Frase(m,{y:560,linhas:[{w:[pal('04',0,'Volta'),pal('04',1,'pra')],tam:120}]});
 const an=$(`<div class=abs style="left:0;top:700px;width:1080px;height:460px"></div>`,m),dig=[2,0,2,6].map((n,i)=>{const c=$(`<div class=abs style="left:${76+i*232}px;top:0;width:232px;height:460px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)"><div class=abs style="left:0;top:0;width:232px"></div></div>`,an).firstChild;for(let k=0;k<30;k++)$(`<div style="height:460px;line-height:440px;font-size:420px;font-weight:640;letter-spacing:-.06em;text-align:center;background:linear-gradient(#fff,#ffd79a 60%,#ff9f1a);-webkit-background-clip:text;color:transparent">${k%10}</div>`,c);return c});
 const ini=c4+.1,fimAno=V['04'].ano,orb=V['04'].k;
 const mk=(n,cl)=>$(`<div class="abs bola ${cl}" style="left:-215px;top:-215px;width:430px;height:430px;display:grid;place-items:center;font-size:88px;font-weight:640;letter-spacing:-.05em;color:#fff">${n}</div>`,$(`<div class=abs style="left:0;top:0"></div>`,m));
 const K=mk('Kendrick','fria'),D=mk('Drake','');const g=new Frase(m,{y:1330,linhas:[{w:[pal('04',-2,'em'),pal('04',-1,'guerra.',{grad:'#8fc2ff 4%,#fff 46%,#ff9f1a 96%'})],tam:150}]});
 som(ini,'rebobina',{d:fimAno-ini});som(fimAno,'trava');som(orb,'whoosh',{g:.6,pan:-.7});som(V['04'].d,'whoosh',{g:.6,pan:.7});som(bate,'choque');rapido(ini,fimAno);rapido(orb-.1,orb+.25);rapido(V['04'].d-.1,V['04'].d+.25);rapido(bate-.14,bate+.35);
 return(t)=>{const s=ease.entra(P(t,orb-.22,.26));a.tick(t,{o:1-s,y:-s*200});
  const alvo=[[22,2],[20,0],[22,2],[26,4]];dig.forEach((c,i)=>{const p=ease.easy(P(t,ini+i*.05,fimAno-ini-.05)),m2=mola(t-fimAno-i*.03,3,8);const v=mix(alvo[i][0],alvo[i][1]+(i==3?0:0),p);c.style.transform=`translateY(${-v*460+(t>fimAno?0:0)}px)`});
  const jk=impacto(t-fimAno,.1,4,8),[jx,jy]=ss(jk);T(an,{sx:jx*(1+s*1.4),sy:jy*(1+s*1.4),o:lim((t-c4-.05)*6)*(1-s),b:s*26});
  const X=(ent,dir)=>{const e=ease.sai(P(t,ent-.08,.5));let x=540+dir*mix(900,262,e);const an=ease.volta(P(t,bate-.42,.24)),go=ease.entra(P(t,bate-.18,.18));if(t<bate)x+=dir*(an*70-go*118);else{const r=mola(t-bate,1.7,5);x=540+dir*mix(214,248,r)}return x};
  const h=t-bate,sq=h<0?-.0+.16*ease.entra(P(t,bate-.2,.2)):impacto(h,.42,3.2,6);const[ax,ay]=ss(h<0?-sq:-sq*-1);
  T(K,{x:X(orb,-1),y:1010+Math.sin(t*2)*10,sx:ax,sy:ay,o:lim((t-orb+.1)*12),r:h>0?-6*Math.exp(-h*3)*Math.sin(h*16):0});T(D,{x:X(V['04'].d,1),y:1010+Math.cos(t*2.2)*10,sx:ax,sy:ay,o:lim((t-V['04'].d+.1)*12),r:h>0?6*Math.exp(-h*3)*Math.sin(h*16):0});g.tick(t)}
});

// 5 — TODO MUNDO ESCOLHEU UM LADO (multidao)
const racha=w('05',2);
cena(c5,c6,{nome:'lado',escura:1,sai:'cima'},m=>{
 const a=new Frase(m,{y:330,linhas:[{w:[pal('05',0,'Todo'),pal('05',1,'mundo'),pal('05',2,'escolheu')],tam:110},{w:[pal('05',3,'um'),pal('05',4,'lado.',{grad:'#8fc2ff 4%,#fff 50%,#ff9f1a 96%'})],tam:210}]});
 const av=$(`<div class=abs style="left:0;top:0"><img class=abs src="${A('niink_perfil.jpg')}" style="left:-92px;top:-92px;width:184px;height:184px;border-radius:50%;box-shadow:0 0 0 7px #fff,0 0 70px rgba(255,255,255,.55)"></div>`,m);som(racha,'racha');som(w('05',4),'pop',{g:.7});rapido(racha,racha+.35);
 return t=>{a.tick(t);const p=pop(t,w('05',4)-.1,2.3,5);T(av,{x:540+Math.sin((t-racha)*7)*46*Math.exp(-Math.max(0,t-racha)*.8),y:1130,sx:p.sx,sy:p.sy,o:p.o,r:Math.sin((t-racha)*7+.6)*9})}
});

// 6 — TOCANDO DRAKE, COM A NAMORADA
cena(c6,c7,{nome:'player',ent:'baixo',sai:'dir'},(m)=>{
 const a=new Frase(m,{y:262,tam:96,linhas:[[pal('06',0,'E'),pal('06',1,'no'),pal('06',2,'refrão,')],[pal('06',3,'o'),pal('06',4,'Niink'),pal('06',5,'tá'),pal('06',6,'ouvindo')]]});
 const wr=$(`<div class=abs style="left:540px;top:1010px;width:0;height:0;perspective:1600px"></div>`,m),cd=$(`<div class=abs style="transform-style:preserve-3d"></div>`,wr);
 const c=$(`<div class="vidro esc" style="left:-420px;top:-420px;width:840px;height:800px;border-radius:84px;background:linear-gradient(170deg,rgba(74,44,16,.94),rgba(22,12,5,.97));box-shadow:inset 0 0 0 2.5px rgba(255,214,150,.5),0 60px 110px rgba(150,80,10,.45);color:#fff"></div>`,cd);
 $(`<div class="abs mini" style="left:60px;top:56px;color:#ffcf86">TOCANDO AGORA</div>`,c);const dn=$(`<div class=abs style="left:60px;top:104px;font-size:150px;font-weight:660;letter-spacing:-.055em;line-height:1">Drake</div>`,c);
 const bars=[...Array(30)].map((_,i)=>$(`<div class=abs style="left:${62+i*24.2}px;top:300px;width:14px;height:190px;border-radius:8px;background:linear-gradient(#ffd89a,#ff930f);transform-origin:50% 100%"></div>`,c));
 const tr=$(`<div class=abs style="left:60px;top:534px;width:720px;height:12px;border-radius:9px;background:rgba(255,255,255,.18)"><div class=abs style="left:0;top:0;height:12px;border-radius:9px;background:#ffb545"></div></div>`,c);
 const q=new Frase(c,{y:590,tam:54,esq:62,max:720,linhas:[[['“ouvindo',w('06',6)],['Drake',w('06',8)],['com',w('06',9)-.02],['a',w('06',10)-.02],['bb',w('06',11)-.05],['no',w('06',11)+.12],['toque”',w('06',11)+.26]]],cor:'#fff'});$(`<div class="abs mini" style="left:62px;top:676px;font-size:32px;opacity:.6">Niink, no refrão</div>`,c);
 const hd=$(`<div class=abs style="left:640px;top:60px;color:#ffb545">${ic('headphones',130)}</div>`,c);
 const du=$(`<div class=abs style="left:540px;top:1530px;width:0;height:0"></div>`,m),av=$(`<img class=abs src="${A('niink_perfil.jpg')}" style="left:-196px;top:-90px;width:180px;height:180px;border-radius:50%;box-shadow:0 0 0 8px #fff,0 24px 50px rgba(160,80,10,.4)">`,du),he=$(`<div class=abs style="left:-4px;top:-90px;width:180px;height:180px;border-radius:50%;background:linear-gradient(160deg,#ffc25a,#ff7a1a);box-shadow:0 0 0 8px #fff,0 24px 50px rgba(160,80,10,.4);display:grid;place-items:center;color:#fff">${ic('heart',96,'fill:#fff')}</div>`,du);
 const ent=c6+.32,nam=w('06',11);som(ent,'whoosh',{g:.5});som(w('06',8),'vinil');som(nam,'coracao');rapido(ent,ent+.3);
 return t=>{a.tick(t);const e=mola(t-ent,2,6.5),v=molaV(t-ent,2,6.5),[sx,sy]=ss(v*.02);cd.style.transform=`translateY(${(1-e)*900}px) rotateX(${(1-e)*30+4*Math.sin(t*1.3)}deg) rotateY(${8*Math.sin(t*1.1)}deg) rotate(${-2+(1-e)*8}deg) scale(${sx},${sy})`;cd.style.opacity=lim((t-ent)*9);
  const on=P(t,w('06',8)-.05,.2);const bt=Math.exp(-((t*140/60)%1)*4);bars.forEach((b,i)=>b.style.transform=`scaleY(${mix(.06,.2+.6*Math.abs(Math.sin(t*(4+i%5)+i*1.3))*(.55+.6*bt),on).toFixed(3)})`);
  const dp=pop(t,w('06',8)-.08,2.8,7);T(dn,{sx:dp.sx,sy:dp.sy,o:dp.o,b:dp.b});dn.style.transformOrigin='0 80%';tr.firstChild.style.width=mix(4,64,P(t,w('06',8),3))+'%';q.tick(t);const hp=pop(t,ent+.25,2.5,6);T(hd,{sx:hp.sx*(1+.08*bt),sy:hp.sy*(1+.08*bt),o:hp.o,r:-10+8*Math.sin(t*9)*on});
  const p1=pop(t,w('06',9)-.05,2.5,6),p2=pop(t,nam-.04,2.5,5);T(av,{sx:p1.sx,sy:p1.sy,o:p1.o,x:mix(110,0,ease.volta(P(t,nam-.1,.4))),r:-6});T(he,{sx:p2.sx*(1+.09*bt),sy:p2.sy*(1+.09*bt),o:p2.o,r:6})}
});

// 7 — O PEDIDO
const envia=w('07',4)+.1;
cena(c7,c8,{nome:'pedido',escura:1,ent:'esq',sai:'zoom'},m=>{
 const a=new Frase(m,{y:480,linhas:[{w:[pal('07',0,'Daí,'),pal('07',1,'o'),pal('07',2,'pedido')],tam:112},{w:[pal('07',3,'de'),pal('07',4,'perdão.',{grad:GG})],tam:190}]});
 const k=$(`<div class="vidro esc" style="left:90px;top:960px;width:900px;height:430px;border-radius:72px;background:linear-gradient(180deg,rgba(28,44,74,.75),rgba(8,14,26,.85));box-shadow:inset 0 0 0 2px rgba(170,208,255,.35),0 40px 80px rgba(0,0,0,.5)"><div class="abs bola fria" style="left:44px;top:40px;width:104px;height:104px;display:grid;place-items:center;font-size:54px;font-weight:660">K</div><div class=abs style="left:178px;top:62px;font-size:56px;font-weight:620;letter-spacing:-.04em">Kendrick</div></div>`,m);
 const b=$(`<div class=balao style="right:44px;top:196px;transform-origin:100% 100%">me perdoe</div>`,k),e=$(`<div class="abs mini" style="right:52px;top:350px;color:#a9cfff">Enviado</div>`,k);som(envia-.02,'enviar');rapido(envia-.05,envia+.25);
 return t=>{a.tick(t);const p=pop(t,c7+.1,2.2,11);T(k,{sx:p.sx,sy:p.sy,o:p.o,b:p.b});const q=pop(t,envia-.06,2.7,6);T(b,{sx:q.sx,sy:q.sy,o:q.o,b:q.b,y:(1-lim(q.sx))*120});T(e,{o:P(t,envia+.22,.15),y:(1-ease.sai(P(t,envia+.22,.3)))*20})}
});
aviao(envia+.05,c8+.15,[[envia+.05,760,1210,.4],[envia+.25,960,960,1],[envia+.5,560,760,1.2],[Math.max(envia+.8,c8+.15),-300,300,1.6]]);

// 8 — PIADA x CONFLITO
const conf=w('08',5);
cena(c8,c9,{nome:'conflito',escura:1,sai:'longe'},m=>{
 const pj=w('08',1),a=new Frase(m,{y:600,linhas:[{w:[pal('08',0,'Parece')],tam:130,gap:120},{w:[['piada.',pj,{grad:GE,pulo:(t,i)=>{const u=t-pj-.18-i*.05;if(u<0)return[0,0];const T=.34,n=Math.floor(u/T),x=(u%T)/T,h=130*.42**n;return n>3?[0,0]:[-4*h*x*(1-x),(x<.12||x>.88)?-.32*.5**n:.16*.5**n]}}]],tam:250}]});
 const b=new Frase(m,{y:640,linhas:[{w:[pal('08',2,'Mas'),pal('08',3,'é'),pal('08',4,'um')],tam:130}]});
 const mk=(cp,cor)=>{const d=$(`<div class=abs style="left:0;top:800px;width:1080px;height:330px;clip-path:${cp}"></div>`,m);$(`<div class=linha style="top:40px;font-size:250px;font-weight:660;background:linear-gradient(100deg,${cor});-webkit-background-clip:text;color:transparent;padding-bottom:40px">conflito.</div>`,d);return d};
 const c1=mk('polygon(0 0,100% 0,100% 40%,0 60%)',GG),c2_=mk('polygon(0 60%,100% 40%,100% 100%,0 100%)',GE);for(let i=0;i<3;i++)som(pj+.18+.34*(i+1),'boing',{g:.6*.6**i});som(conf,'corte');rapido(conf-.05,conf+.3);
 return t=>{const s=ease.entra(P(t,w('08',2)-.24,.24));a.tick(t,{o:1-s,y:s*160});b.tick(t);const h=t-conf,m2=mola(h,2.6,6),tr=h>0?Math.exp(-h*7)*Math.sin(h*90)*16:0;
  const d=mix(0,17,ease.sai(P(h,.14,.4)))+tr*.7;T(c1,{x:-d+(1-ease.sai(P(h,0,.2)))*-900,y:-d*.18,o:lim(h*20+.4)*(h>-.02?1:0),b:(1-ease.sai(P(h,0,.2)))*16});T(c2_,{x:d+(1-ease.sai(P(h,0,.2)))*900,y:d*.18,o:h>-.02?1:0,b:(1-ease.sai(P(h,0,.2)))*16})}
});

// 9 — MOEDA cabeca/coracao
const gira=w('09',4)-.06,moedaT={a:c9+.02,b:c10};
cena(c9,c10,{nome:'moeda',escura:1,ent:'perto',sai:'cima',ds:.34},(m,F)=>{
 const mk=(p,out)=>{const e=$('<div class=mundo></div>',p);const g=(gr)=>out?{cor:'transparent',de:'transparent'}:{};
  const A1=new Frase(e,{y:520,linhas:[{w:[pal('09',0,'De'),pal('09',1,'um'),pal('09',2,'lado,')],tam:116}],...g()}),A2=new Frase(e,{y:925,linhas:[{w:[pal('09',3,'a'),['cabeça.',w('09',4)-.0,out?{}:{grad:GG}]],tam:230}],...g(),max:1010});
  const B1=new Frase(e,{y:520,linhas:[{w:[pal('09',5,'Do'),pal('09',6,'outro,')],tam:116}],...g()}),B2=new Frase(e,{y:925,linhas:[{w:[pal('09',7,'o'),['coração.',w('09',8),out?{}:{grad:GE}]],tam:230}],...g(),max:1010});if(out)st(e,{webkitTextStroke:'3.5px #fff'});return{e,A1,A2,B1,B2}};
 const S=mk(m,0),O=mk(F,1),vira=w('09',5)-.1;moedaT.vira=vira;som(c9+.05,'moeda');som(vira,'virada');som(w('09',4),'sino',{n:0});som(w('09',8),'coracao');rapido(vira,vira+.45);
 st(S.e,{webkitMaskImage:'radial-gradient(circle at 540px 970px,transparent 268px,#000 270px)'});st(O.e,{clipPath:'circle(268px at 540px 970px)'});
 return t=>{const k=P(t,vira-.06,.22);for(const l of[S,O]){for(const n of['A1','A2'])l[n].tick(t,{o:1-k,y:-k*90});for(const n of['B1','B2'])l[n].tick(t)}}
});

// 10 — POR BAIXO: tres camadas
cena(c10,c11,{nome:'camadas',escura:1,ent:'corte',sai:'zoom'},m=>{
 const n=V['10'].w.length,i1=V['10'].rel,i2=V['10'].aut,i3=n-1;
 const a=new Frase(m,{y:330,tam:112,linhas:[[pal('10',0,'Por'),pal('10',1,'baixo,',{grad:GE})],[pal('10',2,'a'),pal('10',3,'letra'),pal('10',4,'fala'),pal('10',5,'de')]]});
 const it=[['heart-crack','relacionamento',w('10',i1),-1],['bomb','autossabotagem',w('10',i2),1],['fingerprint','identidade',w('10',i3),-1]].map(([i,x,tt,d],k)=>{const e=$(`<div class=vidro style="left:110px;top:${760+k*226}px;width:860px;height:190px"><div class=abs style="left:18px;top:18px;width:154px;height:154px;border-radius:50%;background:linear-gradient(180deg,#fff,#ffe6c2);display:grid;place-items:center;color:#ff930f;box-shadow:0 10px 26px rgba(120,60,0,.35)">${ic(i,84)}</div><div class=abs style="left:212px;top:50px;font-size:82px;line-height:1;font-weight:620;letter-spacing:-.05em;color:#fff;white-space:nowrap">${x}</div></div>`,m);som(tt-.04,'cartao',{pan:d*.6,n:k});rapido(tt-.08,tt+.22);return{e,ic:e.firstChild,tx:e.lastChild,tt,d}});
 $(`<div class=fonte style="top:1470px">leitura publicada no Letras.mus.br</div>`,m);
 return t=>{a.tick(t);it.forEach((o,k)=>{const u=t-o.tt+.06,e=mola(u,2,6),v=molaV(u,2,6),[sx,sy]=ss(-Math.abs(v)*.016);let emp=0;for(let j=k+1;j<3;j++)emp+=impacto(t-it[j].tt-.06,1,2.6,6)*-1;
   T(o.e,{x:o.d*(1-e)*1100,y:emp*-14,r:o.d*(1-e)*12,sx,sy,o:lim(u*10)});const m2=mola(u-.09,2.4,5.5);T(o.ic,{r:(1-m2)*-200*o.d,s:mix(.5,1,m2)});T(o.tx,{x:o.d*(1-mola(u-.05,2.2,6))*150})})}
});

// 11/12 — O BAIRRO
const desce=w('12',0)-.35,pino=w('12',2);let casa=[540,960];
cena(c11,c13,{nome:'bairro',escura:1,ent:'zoom',sai:'zoom'},(m,F)=>{
 const n=V['11'].w,g=i=>pal('11',i,n[i][0]);
 const a=new Frase(F,{y:300,tam:104,linhas:[[g(0),g(1),g(2),g(3)]]});
 const b=new Frase(F,{y:236,linhas:[{w:[pal('11',4,'o'),pal('11',5,'Kendrick',{grad:GG})],tam:136},{w:[pal('11',6,'virou'),pal('11',7,'lenda')],tam:136}]});
 const c=new Frase(F,{y:552,linhas:[{w:[pal('11',8,'contando'),pal('11',9,'a'),pal('11',10,'história')],tam:92},{w:[pal('11',11,'do'),pal('11',12,'próprio'),pal('11',13,'bairro.',{grad:GE,sub:AMB})],tam:128}]});
 const d=new Frase(F,{y:330,linhas:[{w:[pal('12',0,'E'),pal('12',1,'o'),pal('12',2,'Niink?',{grad:GE})],tam:170}]});for(const x of[a,b,c,d])for(const l of x.L)l.el.style.textShadow='none';
 const s=$(`<div class=abs style="left:0;top:0;width:1080px;height:900px;background:linear-gradient(rgba(10,5,1,.88),rgba(10,5,1,.6) 60%,transparent);z-index:-1"></div>`,F);
 const pn=$(`<div class=abs style="left:0;top:0"><div class=abs style="left:-125px;top:-330px;width:250px;height:250px;border-radius:50% 50% 50% 8%;transform:rotate(-45deg);background:linear-gradient(135deg,#ffc25a,#ff8a0a);box-shadow:0 0 90px rgba(255,150,30,.8)"></div><img class=abs src="${A('niink_perfil.jpg')}" style="left:-103px;top:-308px;width:206px;height:206px;border-radius:50%"></div>`,F);
 const p2=w('11',4)-.2,p4=desce;som(c11+.05,'voo',{d:desce-c11});som(p4,'mergulho');som(pino+.12,'impacto',{g:.8});som(w('12',3),'led');rapido(p4,p4+.55);rapido(pino-.1,pino+.3);
 return t=>{const k=(x)=>ease.entra(P(t,x-.12,.18));a.tick(t,{o:1-k(p2),y:-k(p2)*80});b.tick(t,{o:t<p2-.1?0:1-k(p4),y:-k(p4)*80});c.tick(t,{o:1-k(p4),y:-k(p4)*80});d.tick(t,{o:t<p4-.1?0:1});s.style.opacity=1;
  const u=t-pino-.02,fall=P(u,-.12,.22),h=u-.1,y=mix(-900,0,ease.entra(fall)),[sx,sy]=ss(h<0?.35*fall:impacto(h,.45,3.2,6));pn.style.transformOrigin='0 0';const cm=cenas.find(z=>z.nome=='bairro').cam||{x:0,y:0,s:1,r:0};
  T(pn,{x:540+(casa[0]-540-cm.x)/cm.s,y:960+(casa[1]-960-cm.y)/cm.s+y,sx:sx,sy:sy,o:lim(fall*6)})}
});
{const a=c11+.25,b=desce;aviao(a,b+.35,[[a,-200,1500,1.1],[mix(a,b,.2),330,1180,1.25],[mix(a,b,.42),760,1060,1],[mix(a,b,.62),620,1330,1.15],[mix(a,b,.82),330,1150,1.05],[b,560,1050,1],[b+.35,540,960,.15]])}

// 13 — NAO E DESCULPA. E REVERENCIA. (as letras fazem reverencia)
const revT=w('13',3),risca=f('13',2)-.12;
cena(c13,c14,{nome:'reverencia',sai:'zoom'},m=>{
 const a=new Frase(m,{y:700,linhas:[{w:[pal('13',0,'Não'),pal('13',1,'é')],tam:150},{w:[pal('13',2,'desculpa.')],tam:215}]});
 const r=$(`<div class=abs style="left:90px;top:975px;width:900px;height:26px;border-radius:20px;background:linear-gradient(90deg,#ff7a00,#ffb545);transform-origin:0 50%;box-shadow:0 10px 30px rgba(255,130,0,.5)"></div>`,m);
 const rv=w('13',4),b=new Frase(m,{y:700,linhas:[{w:[pal('13',3,'É')],tam:150},{w:[['reverência.',rv,{grad:GC,curva:(t,i,n)=>{const u=t-rv-.42-i*.035;return u<0?0:24*Math.sin(Math.PI*lim(u/.75))**1.3+3*Math.exp(-Math.max(0,u-.75)*6)*Math.sin(Math.max(0,u-.75)*18)}}]],tam:215}],max:940});
 som(risca,'risco');som(rv,'coro');rapido(risca,risca+.2);
 return t=>{const k=ease.entra(P(t,revT-.2,.2));a.tick(t,{o:1-k,y:-k*220});const q=ease.easy(P(t,risca,.22));T(r,{sx:q,sy:mix(2,1,q),o:(q>0?1:0)*(1-k),r:-3.5,y:-k*220});b.tick(t)}
});
aviao(risca-.12,risca+.75,[[risca-.12,-150,1060,1.2],[risca,90,1010,1.1],[risca+.22,1000,960,1.1],[risca+.5,1180,620,1.2],[risca+.75,1400,200,1.4]]);

// 14/15 — HOMENAGEM: Niink e Supernova
const zoomT=f('14')-.42,expl=w('15',2)-.02,FR={x:-200,y:130,k:1.04}; // foto na tela
cena(c14,expl+.12,{nome:'heroi',ent:'corte',sai:'corte',ds:.02},(m)=>{
 const cen=$('<div class=mundo></div>',m);
 const n=$(`<div class=abs style="left:0;top:270px;width:1080px;text-align:center;font-size:400px;font-weight:700;letter-spacing:-.07em;line-height:1;white-space:nowrap"></div>`,cen),nl=[...'NIINK'].map(c=>{const b=$('<span style="display:inline-block;background:linear-gradient(180deg,#2a1808,#b86407 55%,#ff9f1a);-webkit-background-clip:text;color:transparent;transform-origin:50% 90%;padding:0 .06em;margin:0 -.06em"></span>',n);b.textContent=c;return b});
 const im=$(`<img class=abs src="${A('niink_heroi.png')}" style="left:${FR.x}px;top:${FR.y}px;width:${1284*FR.k}px;transform-origin:45% 100%;-webkit-mask-image:linear-gradient(#000 86%,transparent 99%)">`,cen);
 const ass=$(`<svg class=abs style="left:0;top:0;overflow:visible" width=1080 height=1920><path d="M150 1512 C300 1476 420 1540 560 1500 S800 1478 940 1506" fill=none stroke="#ff8a0a" stroke-width=16 stroke-linecap=round pathLength=1 stroke-dasharray="1 1.2"/></svg>`,m).firstChild;
 const pf=$(`<div class=abs style="left:0;top:1080px;width:1080px;height:840px;background:linear-gradient(transparent,rgba(255,240,218,.9) 34%,#fff0da 62%)"></div>`,m);m.insertBefore(pf,ass.parentNode);
 const a=new Frase(m,{y:1296,linhas:[{w:[pal('14',1,'que'),pal('14',2,'caneta!',{grad:GC})],tam:176,gap:62},{w:[pal('14',3,'Letra'),pal('14',4,'de'),pal('14',5,'gente'),pal('14',6,'grande.')],tam:88}],lead:1});
 const e1=w('14',0);som(e1-.05,'boom',{g:.9});for(let i=0;i<5;i++)som(e1-.05+i*.05,'tic',{g:.5});som(w('14',2),'risco',{g:.7});som(w('14',6),'aplauso');som(zoomT,'mergulho',{g:.8});som(expl-.6,'subida',{d:.6});rapido(c14,c14+.35);rapido(zoomT,expl+.1);
 return t=>{const z=ease.chicote(P(t,zoomT,.6)),lx=FR.x+968*FR.k,ly=FR.y+1505*FR.k,s=mix(1,3.1,z);cen.style.transformOrigin='0 0';cen.style.transform=`translate(${mix(0,540-lx*s,z)}px,${mix(0,930-ly*s,z)}px) scale(${s}) rotate(${z*0}deg)`;cen.style.filter=z>.02&&z<.98?`blur(${Math.sin(z*Math.PI)*15}px)`:'none';
  nl.forEach((b,i)=>{const u=t-e1+.1-i*.05,v=molaV(u,2.3,6),[sx,sy]=ss(v*.035);T(b,{y:(1-mola(u,2.3,6))*420,sx,sy,o:lim(u*9)})});
  const u=t-c14-.02,e=mola(u,1.7,6),v=molaV(u,1.7,6),[sx,sy]=ss(v*.012);T(im,{y:(1-e)*900,sx:sx*(1+.012*Math.sin(t*1.4)),sy,r:.7*Math.sin(t*1.1)});
  a.tick(t,{o:1-lim(z*3),y:z*500});pf.style.opacity=ease.sai(P(t,w('14',1)-.1,.4))*(1-lim(z*3));ass.setAttribute('stroke-dashoffset',1-ease.easy(P(t,w('14',2)+.1,.5)));ass.style.opacity=t>w('14',2)+.1?1-lim(z*4):0}
});
const LED={a:expl,x:540,y:830,w:800,h:270};
cena(expl,cF,{nome:'supernova',escura:1,ent:'perto',sai:'cima',ds:.34,som:false},m=>{
 const p=$(`<div class=abs style="left:${540-LED.w/2}px;top:${LED.y-LED.h/2}px;width:${LED.w}px;height:${LED.h}px;border-radius:999px;background:linear-gradient(180deg,#2b2824,#0c0a08);box-shadow:inset 0 0 0 3px rgba(255,255,255,.12),inset 0 18px 40px rgba(255,255,255,.08),0 0 120px rgba(255,190,110,.35)"><div class=abs style="left:38px;top:35px;width:200px;height:200px;border-radius:50%;background:conic-gradient(from 0deg,#fff,#ffd35a,#ff5a3c,#a05aff,#3c8cff,#4ce0d0,#fff);filter:blur(1px)" id=an></div><div class=abs style="left:50px;top:47px;width:176px;height:176px;border-radius:50%;background:#12100d;display:grid;place-items:center;color:#fff">${ic('star',96,'fill:#fff')}</div></div>`,m),an=p.querySelector('#an');
 const n=new Frase(p,{y:86,esq:276,max:470,tam:100,linhas:[[['Supernova',expl+.04]]],cor:'#fff'});
 const a=new Frase(m,{y:1110,linhas:[{w:[pal('15',3,'Enxerga'),pal('15',4,'talento',{grad:GE,sub:AMB})],tam:128,gap:20},{w:[pal('15',5,'antes'),pal('15',6,'de'),pal('15',7,'todo'),pal('15',8,'mundo.')],tam:110}]});som(expl,'supernova');som(expl+.2,'led');rapido(expl,expl+.5);
 return t=>{const q=pop(t,expl,2,9);T(p,{sx:q.sx,sy:q.sy,o:q.o});an.style.transform=`rotate(${t*150}deg)`;n.tick(t);a.tick(t)}
});

// FIM — entregue + pergunta
cena(cF,DUR+1,{nome:'fim',ent:'baixo',sai:'corte',ds:.01},m=>{
 const b=$(`<div class=balao style="left:236px;top:640px;font-size:78px;padding:44px 62px 50px;border-radius:78px 78px 22px 78px">me perdoe</div>`,m),e=$(`<div class="abs mini" style="left:540px;top:852px;font-size:40px;color:#a35a06;display:flex;gap:12px;align-items:center">Entregue ${ic('check-check',46)}</div>`,m);
 const a=new Frase(m,{y:1000,linhas:[{w:[['E',cF+.35],['aí,',cF+.42],['Kendrick',cF+.5,{}]],tam:140},{w:[['perdoa?',cF+.66,{grad:GC}]],tam:250}]});
 const c=$(`<div class="vidro clr" style="left:270px;top:1462px;width:540px;height:136px;display:flex;align-items:center;justify-content:center;gap:22px;font-size:60px;font-weight:620;letter-spacing:-.04em;color:#7a4306">${ic('message-circle',58,'color:#ff930f')}Comenta</div>`,m);som(cF+.3,'entregue');som(cF+.66,'pop',{g:.6});som(cF+1.0,'balao',{g:.6});som(cF+1.55,'clique');
 return t=>{const q=pop(t,cF+.1,2.4,6);T(b,{sx:q.sx,sy:q.sy,o:q.o,r:-3});T(e,{o:P(t,cF+.3,.15),y:(1-ease.sai(P(t,cF+.3,.35)))*24});a.tick(t);const p=pop(t,cF+1.0,2.3,6),k=impacto(t-cF-1.55,.18,3.4,6),[sx,sy]=ss(k);T(c,{sx:p.sx*sx,sy:p.sy*sy,o:p.o})}
});
aviao(cF-.1,cF+.55,[[cF-.1,1300,300,1.6],[cF+.12,1010,460,1.2],[cF+.34,880,650,.9],[cF+.55,820,720,.1]]);

// ---------- fundo: claro/escuro, ambar/gelo, com chicote junto dos cortes
const FUNDO=[[0,0,0],[c2,1,0],[c4,1,.0],[V['04'].k,1,.55],[c5,1,.5],[c6,0,0],[c7,1,1],[c8,1,0],[c9,1,1],[moedaT.vira,1,0],[c10,1,0],[c11,1,0],[c13,0,0],[expl,1,0],[cF,0,0]];
const seda=criaSeda(document.getElementById('seda')),obj=await criaObjetos(document.getElementById('obj')),bairro=criaBairro(document.getElementById('cidade'));
const el=i=>document.getElementById(i),og=el('oglow').getContext('2d'),cg=el('cglow').getContext('2d'),fx=el('fx').getContext('2d');
function fundo(t){let i=0;while(i<FUNDO.length-1&&t>=FUNDO[i+1][0])i++;const a=FUNDO[Math.max(0,i-1)],b=FUNDO[i],q=i?ease.sai(P(t,b[0],.22)):1;const tr=cenas.reduce((s,c)=>c.t0>0?s+ease.sai(P(t,c.t0-.1,.7)):s,0);
 seda({t:t*.9+tr*.55,escuro:mix(a[1],b[1],q),frio:mix(a[2],b[2],q),giro:.09*Math.sin(t*.35)+.2*Math.sin(tr*.8),zoom:1+.05*Math.sin(t*.5),x:tr*.21,y:.05*Math.sin(t*.4)+.16*Math.sin(tr*1.7)});return mix(a[1],b[1],q)}
// ---------- particulas, rastro, ondas de choque
const R=sorte(77),poeira=[...Array(46)].map(()=>[R()*1080,R()*1920,2+R()*7,.3+R()*.9,R()*6.28,R()]),gente=[...Array(760)].map((_,i)=>{const a=R()*6.283,r=Math.sqrt(R());const l=R()<.5?-1:1,a2=R()*6.283,r2=Math.sqrt(R());return{x:540+Math.cos(a)*r*470,y:1130+Math.sin(a)*r*400,X:540+l*312+Math.cos(a2)*r2*(150+30*Math.sin(a2*3)),Y:1130+Math.sin(a2)*r2*(340+40*Math.sin(a2*2+l)),l,d:R()*.22,s:5+R()*8,f:R()*6.28}}),fag=[...Array(150)].map(()=>[R()*6.283,.3+R(),1.5+R()*5,R()]);
const onda=(x,y,h,rgb,mx=900,d=.7)=>{if(h<0||h>d)return;const q=ease.sai(h/d);fx.lineWidth=mix(46,1,q);fx.strokeStyle=`rgba(${rgb},${.75*(1-h/d)})`;fx.beginPath();fx.arc(x,y,q*mx,0,7);fx.stroke()};
const estilhaco=(x,y,h,esc,rgbs,d=1.1)=>{if(h<0||h>d)return;const q=ease.sai(h/d);for(const[a,v,s,c]of fag){const r=q*v*esc,r0=ease.sai(Math.max(0,h-.05)/d)*v*esc;fx.strokeStyle=`rgba(${rgbs[(c*rgbs.length)|0]},${(1-h/d)**1.3})`;fx.lineWidth=s*(1-h/d)+.6;fx.lineCap='round';fx.beginPath();fx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0+h*h*120);fx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r+h*h*120);fx.stroke()}};
function led(t,c){const q=pop(t,LED.a,2,9);if(!c)return;const W=(LED.w+74)*q.sx*c.cam.s,H=(LED.h+74)*q.sy*c.cam.s,[X,Y]=naTela(c,LED.x,LED.y),r=H/2,re=Math.max(0,W-2*r),per=2*re+2*Math.PI*r,N=86;fx.save();fx.globalCompositeOperation='lighter';fx.globalAlpha=q.o*c.cam.o;for(let i=0;i<N;i++){let d=((i/N+t*.03)%1)*per,x,y,a;if(d<re){x=-re/2+d;y=-r;a=0}else if(d<re+Math.PI*r){a=(d-re)/r;x=re/2+Math.sin(a)*r;y=-Math.cos(a)*r}else if(d<2*re+Math.PI*r){x=re/2-(d-re-Math.PI*r);y=r;a=Math.PI}else{a=Math.PI+(d-2*re-Math.PI*r)/r;x=-re/2+Math.sin(a)*r;y=-Math.cos(a)*r}
  const h=(i/N*360*2+t*160)%360,k=.5+.5*Math.sin(i/N*12.56+t*5),acende=P(t,LED.a+.15+i/N*.35,.12);fx.fillStyle=`hsla(${h},100%,${mix(66,97,k)}%,${acende})`;fx.shadowColor=`hsl(${h},100%,60%)`;fx.shadowBlur=26;fx.save();fx.translate(X+x,Y+y);fx.rotate(a);fx.beginPath();fx.roundRect(-9,-5,18,10,5);fx.fill();fx.restore()}fx.restore()}
const pontoVoo=(v,t)=>{const p=v.c(t);return p};
window.seek=t=>{t=Math.min(t,DUR);const esc=fundo(t);
 // bairro 3D antes das cenas (o pino depende da posicao da casa)
 const nb=t>=c11&&t<c13;el('cidade').style.display=el('cglow').style.display=nb?'block':'none';
 if(nb){const u=P(t,c11,desce-c11),q=ease.easy(P(t,desce,1.15)),ang=mix(-.9,.15,u),d=mix(34,19,ease.suave(u)),by=bairro.base;const p0=[Math.sin(ang)*d,by+mix(17,9.5,u),Math.cos(ang)*d],an=.15+.12*(t-desce)*.6,p1=[Math.sin(an)*9.5,by+4.6,Math.cos(an)*9.5];
  const r=bairro.desenha({pos:p0.map((v,i)=>mix(v,p1[i],q)),alvo:[mix(mix(-5,0,u),0,q),by+mix(mix(2.5,1.8,u),1.0,q),0],luzes:P(t,c11,1.4),foco:ease.suave(P(t,pino,.5)),rola:.09*Math.cos(u*4)*(1-q),fov:mix(50,42,q)});casa=r.casa;
  const e=ease.sai(P(t,c11,.42)),k=ease.entra(P(t,c13-.3,.3)),z=mix(.8,1,e)*mix(1,1.7,k),bl=(1-e)*18+k*20;const c=el('cidade');c.style.transform=`scale(${z})`;c.style.opacity=lim(P(t,c11,.25))*(1-lim(k*1.2-.2));c.style.filter=bl>.3?`blur(${bl}px)`:'none';casa=[540+(casa[0]-540)*z,960+(casa[1]-960)*z];
  cg.globalCompositeOperation='copy';cg.filter='blur(7px) brightness(1.25)';cg.drawImage(c,0,0,270,480);cg.filter='none';el('cglow').style.opacity=.8*c.style.opacity;el('cglow').style.transform=c.style.transform}
 tickCenas(t);const ver=n=>cenas.find(c=>c.nome==n&&c.vis);let c;
 // objetos 3D
 fx.clearRect(0,0,1080,1920);let av=null,mo=null;const vo=voo.filter(v=>t>=v.a&&t<=v.b);
 for(const v of vo){const[x,y,s]=pontoVoo(v,t),[x2,y2]=pontoVoo(v,Math.min(v.b,t+.02)),[x0,y0]=pontoVoo(v,t-.02),[xa,ya]=pontoVoo(v,t+.09),vx=x2-x0,vy=y2-y0,sp=Math.hypot(vx,vy)/.04,ang=Math.atan2(vy,vx),an2=Math.atan2(ya-y,xa-x);let cu=an2-ang;cu=Math.atan2(Math.sin(cu),Math.cos(cu));
  av={x,y,s:78*s*mix(.2,1,ease.volta(P(t,v.a,.2))),ang,rola:lim(cu*2.2,-1.1,1.1)+.15*Math.sin(t*6),pica:.25*Math.sin(t*3),est:lim(sp/9000,0,.34)};
  // rastro de luz
  fx.save();fx.globalCompositeOperation=esc>.5?'lighter':'source-over';fx.lineCap='round';let p0=null;const M=34;for(let i=0;i<M;i++){const tt=t-i*.0125;if(tt<v.a)break;const p=pontoVoo(v,tt);if(p0){const k=1-i/M;fx.strokeStyle=esc>.5?`rgba(255,${150+60*k|0},${40+110*k|0},${.55*k*k})`:`rgba(255,150,20,${.5*k*k})`;fx.lineWidth=(3+20*k*k)*p[2];fx.beginPath();fx.moveTo(p0[0],p0[1]);fx.lineTo(p[0],p[1]);fx.stroke()}p0=p}fx.restore()}
 if(t>=moedaT.a&&(c=ver('moeda'))){const v=moedaT.vira,e=mola(t-moedaT.a,1.7,5),g=ease.chicote(P(t,v-.02,.62)),h=t-v-.45,[sx,sy]=ss(impacto(h,.12,3,6));const[X,Y]=naTela(c,540,970);mo={x:X,y:Y,s:250*Math.max(.01,e)*c.cam.s,ry:(1-e)*5+g*Math.PI*3+.28*Math.sin(t*2.1),rx:.12*Math.sin(t*1.7),sx,sy,frio:1-ease.suave(P(t,v+.1,.3))}}
 const tem=obj.desenha({aviao:av,moeda:mo});og.globalCompositeOperation='copy';if(tem){og.filter='blur(9px) brightness(1.3)';og.drawImage(el('obj'),0,0,270,480);og.filter='none'}else og.clearRect(0,0,270,480);el('oglow').style.opacity=.85;el('oglow').style.display=tem&&esc>.5?'block':'none';el('obj').style.display=tem?'block':'none';el('obj').style.filter=mo&&ver('moeda').cam.o<1?`opacity(${ver('moeda').cam.o})`:'none';el('oglow').style.filter=el('obj').style.filter;
 // poeira com profundidade
 for(const[x,y,s,v,ph,k]of poeira){const X=(x+Math.sin(t*.6*v+ph)*60+1080)%1080,Y=(y-t*46*v+19200)%1920,a=(.10+.25*k)*(.6+.4*Math.sin(t*2+ph));fx.fillStyle=esc>.5?`rgba(255,196,110,${a})`:`rgba(255,160,40,${a*.55})`;fx.beginPath();fx.arc(X,Y,s*(.5+k),0,7);fx.fill()}
 if(c=ver('gancho')){const h=t-clique;onda(905,960,h,'255,150,20',1100,.8);estilhaco(905,960,h,760,['255,150,20','255,196,94','90,50,8'],.9);
  // onda sonora do gancho
  const k=ease.sai(P(t,clique,.4))*(1-P(t,c2-.25,.2));if(k>0){fx.save();for(let i=0;i<54;i++){const x=20+i*19.6,b=Math.exp(-((t*140/60)%1)*3.2),h2=(18+150*Math.abs(Math.sin(i*.7+t*7)*Math.cos(i*.31-t*4.3))*(.5+.7*b))*k;for(const Y of[1560]){fx.fillStyle=`rgba(255,147,15,${.85*k})`;fx.beginPath();fx.roundRect(x,Y-h2/2,11,h2,6);fx.fill()}}fx.restore()}}
 if(c=ver('guerra')){const h=t-bate;onda(540,1010,h,'255,240,220',1200,.75);onda(540,1010,h-.07,'143,194,255',900,.75);estilhaco(540,1010,h,1050,['143,194,255','255,255,255','255,159,26'],1.1)}
 if(c=ver('lado')){const q0=ease.sai(P(t,c5,.4)),cm=c.cam;fx.save();for(const g of gente){const e=ease.easy(P(t,racha-.05+g.d,.55)),bx=mix(g.x,g.X,e)+Math.sin(t*3+g.f)*6,by=mix(g.y,g.Y,e)+Math.cos(t*2.6+g.f)*7-Math.sin(e*Math.PI)*70,x=540+(bx-540)*cm.s*q0+cm.x,y=1130+(by-1130)*cm.s*q0+cm.y,cor=g.l<0?[143,194,255]:[255,159,26],k=e;fx.fillStyle=`rgba(${cor.map(v=>mix(240,v,k)|0)},${cm.o*.95})`;fx.beginPath();fx.arc(x,y,g.s*cm.s,0,7);fx.fill()}fx.restore()}
 if(c=ver('player')){const h=t-w('06',11);for(let i=0;i<9;i++){const u=h-i*.07;if(u<0||u>1.3)continue;const D=i%2?1:-1,x=540+D*(190+ease.sai(u/1.3)*(130+(i*53%150)))+Math.sin(i*2.4+u*5)*22,y=1560-ease.sai(u/1.3)*(150+(i*71%190)),s=(1.6+i%3*.7)*mola(u,3,7);fx.save();fx.translate(x,y);fx.rotate(Math.sin(u*5+i)*.3);fx.scale(s,s);fx.translate(-12,-12);fx.fillStyle=`rgba(255,122,20,${1-u/1.3})`;fx.fill(CORE);fx.restore()}}
 if(c=ver('bairro')){const h=t-pino-.12;onda(casa[0],casa[1],h,'255,180,80',560,.7);estilhaco(casa[0],casa[1],h,420,['255,196,94','255,240,210','255,140,20'],.8);
  const g=t-w('12',3);if(g>-.06)faixaLed(t,w('12',3),c)}
 if(c=ver('supernova')){const h=t-expl;onda(540,830,h,'255,240,215',1500,.9);onda(540,830,h-.1,'255,159,26',1200,.9);estilhaco(540,830,h,1300,['255,255,255','255,196,94','255,120,30','143,194,255'],1.5);led(t,c)}
 if(c=ver('fim')){onda(820,720,t-cF-.5,'255,150,20',420,.6)}
 el('clarao').style.opacity=lim(.85*Math.exp(-Math.max(0,t-expl)*9)*(t>=expl-.01?1:0)+.32*Math.exp(-Math.max(0,t-bate)*13)*(t>=bate?1:0)+.5*Math.exp(-Math.max(0,t-c14)*10)*(t>=c14?1:0));};
const CORE=new Path2D('M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z');
// letreiro "ainda no mesmo bairro" em LED, desenhado sobre a cidade
const fl=$(`<div class=camada style="z-index:10;display:none"><div id=flp class=abs style="left:70px;top:1330px;width:940px;height:200px;border-radius:999px;background:linear-gradient(180deg,rgba(43,34,24,.95),rgba(12,8,4,.97));box-shadow:0 0 110px rgba(255,170,70,.5)"></div></div>`,document.body),flp=fl.firstChild;fl.style.display='block';
const flt=new Frase(flp,{y:58,tam:84,max:840,esq:52,cor:'#fff',linhas:[[pal('12',3,'Ainda'),pal('12',4,'no'),pal('12',5,'mesmo'),pal('12',6,'bairro.',{grad:GE})]]});fl.style.display='none';
function faixaLed(t,a,c){const q=pop(t,a-.05,2.2,11);T(flp,{sx:q.sx,sy:q.sy,o:q.o*c.cam.o,b:(c.cam.s>1.2?(c.cam.s-1.2)*20:0)});flt.tick(t);const W=982*q.sx,H=242*q.sy,X=540,Y=1430,r=H/2,re=Math.max(0,W-2*r),per=2*re+2*Math.PI*r,N=96;fx.save();fx.globalCompositeOperation='lighter';fx.globalAlpha=q.o*c.cam.o;for(let i=0;i<N;i++){let d=((i/N+t*.03)%1)*per,x,y,an;if(d<re){x=-re/2+d;y=-r;an=0}else if(d<re+Math.PI*r){an=(d-re)/r;x=re/2+Math.sin(an)*r;y=-Math.cos(an)*r}else if(d<2*re+Math.PI*r){x=re/2-(d-re-Math.PI*r);y=r;an=Math.PI}else{an=Math.PI+(d-2*re-Math.PI*r)/r;x=-re/2+Math.sin(an)*r;y=-Math.cos(an)*r}const h=(i/N*720+t*160)%360,k=.5+.5*Math.sin(i/N*12.56+t*5);fx.fillStyle=`hsla(${h},100%,${mix(66,97,k)}%,${P(t,a+i/N*.4,.1)})`;fx.shadowColor=`hsl(${h},100%,60%)`;fx.shadowBlur=24;fx.save();fx.translate(X+x,Y+y);fx.rotate(an);fx.beginPath();fx.roundRect(-9,-4.5,18,9,5);fx.fill();fx.restore()}fx.restore()}
const seek0=window.seek;window.seek=t=>{fl.style.display=t>=w('12',3)-.06&&t<c13?'block':'none';seek0(t)};
window.DUR=DUR;window.eventos=eventos.sort((a,b)=>a.t-b.t);window.borroes=borroes;window.cortes=cenas.map(c=>[c.nome,c.t0,c.t1]);
window.seek(0);window.ready=1;
