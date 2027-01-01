// Sabor Caseiro - Feliz Ano Novo 2027. 1080x1920, 30.5 s. Os tempos das palavras vem de vo.json (locucao).
import {$,GEMA,LARANJA,AZUL,CLARO,cl,P,mix,oC,oQ,oX,iC,iQ,ioC,ioX,oB,mola,treme,rng,arco,T,linha,Gema,voo,pega,tela,fogo,cacos,livra} from './base.js';
import {vidro} from './vidro.js';
await Promise.all([document.fonts.load('800 100px Sans'),document.fonts.load('italic 800 100px Ital')]);
const V=await (await fetch('/src/vo.json')).json(),w=(k,i)=>V[k].p[i],palco=document.getElementById('palco'),A=n=>`/assets/${n}`,Pc=n=>`/assets/pecas/${n}.png`;
const CENAS=[],cena=(a,b,cor,f)=>{const e=$(`<div class=cena style="background:${cor}"></div>`,palco);CENAS.push({a,b,e,tick:f(e)})};
const img=(p,src,w_,z=5,extra='')=>$(`<img class=abs src="${src}" style="left:0;top:0;width:${w_}px;margin:${-w_/2}px 0 0 ${-w_/2}px;z-index:${z};${extra}">`,p);
// curva de limpeza (WIPE): circulo gigante que entra por um lado, com uma faixa de cor na frente (overlap)
const R0=2700,limpa=(e,p,lado)=>{const s=mix(-60,lado=='c'?2420:1560,p),[x,y]=lado=='d'?[1080+R0-s,960]:lado=='e'?[-R0+s,960]:[540,1920+R0-s];e.style.clipPath=p<=0?'circle(0px at 0 0)':p>=1?'none':`circle(${R0}px at ${x}px ${y}px)`};
const quadros=(pasta,ini)=>async(c,f)=>{const u=`/assets/quadros3d/${pasta}/${String(f).padStart(4,'0')}.jpg`;return await pega(u)};

// ======================================================= 1. GANCHO (0 - 4.70): o ovo 2026 quebra e vira o 0 de 2027
cena(0,4.70,LARANJA,e=>{
  const c=tela(e,1),q3=quadros('gancho'),fx=tela(e,20);
  const ano=linha(e,{ps:[['Ano',0],['bom...',0]],tam:178,y:194,ja:1});
  const l1=linha(e,{ps:[['Ano',w('1b',0)-.06],['bom',w('1b',0)-.02],['a',w('1b',0)+.04],['gente',w('1b',0)+.10],['faz',w('1b',1)]],tam:98,y:204,ac:'#FFE3B8',fora:3.10});
  const l2=linha(e,{ps:[['do',w('1b',2)],['zero.',w('1b',3)-.14]],f:'i',tam:214,y:292,ac:'#FFE3B8',fora:3.12,passo:.026,mov:{1:'cai'}});
  const l3=linha(e,{ps:[['Feliz',w('2',0)+.05]],tam:112,y:204,fora:4.34,cor:AZUL,ac:'#FFFFFF'});
  const l4=linha(e,{ps:[['ano',w('2',1)],['novo!',w('2',2)]],f:'i',tam:194,y:304,ac:'#FFE3B8',fora:4.36,passo:.026});
  return async t=>{
    let f=Math.floor(t*30+1e-4),z=1;if(f>94&&f<126)f=94;if(t>3.13)z=1+.030*ioC(P(t,3.13,1.3));
    const i=await q3(c,Math.min(f,140));c.g.setTransform(1,0,0,1,0,0);if(i){c.g.imageSmoothingQuality='high';const W=1080*z,H=1920*z;c.g.drawImage(i,(1080-W)/2,(1920-H)/2,W,H)}
    // "Ano bom" reage a batida do ovo e explode quando a casca abre
    ano.tick(t,{h:(l,N)=>{const d=Math.abs(l.n-2.5)*.03,a=t-.30-d,u=P(t,.80+d*.4,.36),g=iQ(u),s=Math.sign(l.n-2.5);return{x:s*g*(260+90*Math.abs(l.n-2.5)),y:(a>0?-70*Math.exp(-7*a)*Math.abs(Math.sin(11*a)):0)-g*330+g*g*60,r:(a>0?s*7*treme(a,3,8):0)+s*g*62}}});ano.e.style.display=t<1.3?'block':'none';
    l1.tick(t);l2.tick(t);l3.tick(t);l4.tick(t);
    fx.limpa();cacos(fx.g,t,3.28,{n:30,x:540,y:640,v:1500,seed:4});
  }});

// ======================================================= 2. A RECEITA (4.66 - 9.90): saude, paz, prosperidade
cena(4.66,10.45,CLARO,e=>{
  // --- saude
  const s1=$('<div class=cheio style="z-index:1"></div>',e),flood=$(`<div class=cheio style="z-index:6;background:${GEMA}"></div>`,s1);
  const g=new Gema(s1,4),lar=img(s1,Pc('laranja'),920,5),gotas=tela(s1,7);
  const h1=linha(s1,{ps:[['Na',w('3a',0)],['receita',w('3a',1)],['vai',w('3a',2)]],tam:112,y:236,cor:AZUL,fora:6.42});
  const mk=(x,z)=>linha(s1,{ps:[['saúde,',w('3a',3)-.05]],f:'i',tam:326,y:432,z,...x}),sa=mk({cor:'#F06A00',ac:GEMA},12),sb=mk({letra:s=>{s.style.cssText+='color:transparent;-webkit-text-stroke:4.5px #fff'}},13);
  const envA=$('<div class=cheio style="z-index:12"></div>',s1),envB=$('<div class=cheio style="z-index:13"></div>',s1);envA.append(sa.e);envB.append(sb.e);
  // --- paz (navy): letras preenchidas de arroz = TRACK MATTE
  const f2=$(`<div class=cheio style="background:${GEMA};z-index:20"></div>`,e),s2=$(`<div class=cheio style="background:${AZUL};z-index:21"></div>`,e),arr=img(s2,Pc('arroz'),1010,5),s2sh=$('<div class=abs style="left:-420px;top:-420px;width:840px;height:840px;border-radius:50%;background:rgba(0,0,0,.42);filter:blur(34px);z-index:4"></div>',s2);
  const pz=linha(s2,{ps:[['paz,',w('3b',0)-.10]],f:'i',tam:500,x:536,y:160,passo:.05,letra:(s,n)=>{s.style.cssText+=`color:transparent;background:linear-gradient(rgba(255,255,255,.30),rgba(255,255,255,.30)),#fff url(${Pc('arroz')}) ${-250-n*225}px -430px/1560px;-webkit-background-clip:text;padding:0 .12em .1em .12em;margin:0 -.12em -.1em -.12em`}});
  // --- prosperidade (laranja)
  const f3=$(`<div class=cheio style="background:#fff;z-index:30"></div>`,e),s3=$(`<div class=cheio style="background:${LARANJA};z-index:31"></div>`,e),s3sh=$('<div class=abs style="left:-430px;top:-430px;width:860px;height:860px;border-radius:50%;background:rgba(110,40,0,.5);filter:blur(34px);z-index:4"></div>',s3),len=img(s3,Pc('lentilha'),1010,5);
  const tx3=$('<div class=cheio style="z-index:41;filter:drop-shadow(0 6px 18px rgba(60,20,0,.6))"></div>',e),hl=$('<div class=abs style="left:20px;top:210px;width:1040px;height:440px;border-radius:220px;background:rgba(60,22,0,.50);filter:blur(60px);z-index:40"></div>',e),pr=linha(tx3,{ps:[['prosperidade',w('3c',1)-.10]],f:'i',tam:156,y:266,ac:'#FFE3B8',passo:.028,fora:9.80,sai:'desce'}),pt=linha(tx3,{ps:[['até',w('3c',2)],['transbordar!',w('3c',3)-.24]],tam:130,y:462,ac:'#FFE3B8',fora:9.76,sai:'desce'});
  // --- transbordar: centenas de lentilhas cobrem a tela e caem, revelando a proxima cena
  const ch=tela(e,40),gr=[0,1,2,3,4].map(i=>pega(Pc('grao'+i))),r=rng(21),LT=[];for(let k=0;k<5;k++)for(let j=-1;j<27;j++)for(let i=-1;i<16;i++){const x=i*74+(r()-.5)*62+(k%2*37),y=j*74+(r()-.5)*62+(k>>1)*30,d=Math.hypot(x-540,y-1130);LT.push({x,y,d,t0:8.72+.10*r()+k*.12+(d/1500)*.36,du:.34+.14*r(),a:r()*6.28,v:(r()-.5)*9,s:88+r()*46,i:LT.length%5,o:[540+(r()-.5)*560,1130+(r()-.5)*560],h:180+r()*420,c:r(),f:.66+r()*.26})}LT.sort((a,b)=>a.t0+a.du-b.t0-b.du);
  return async t=>{
    const Y=1180,RB=400;e.style.background=t>9.84?'transparent':CLARO;
    s1.style.display=t<7.1?'block':'none';
    if(t<7.1){const q=ioX(P(t,4.64,.52)),rf=mix(1300,RB,q),gy=mix(960,Y,q),ba=treme(t-5.02,3,7)*.16;flood.style.opacity=1-P(t,4.68,.12);
      const vira=P(t,5.58,.30),sai=iC(P(t,6.38,.34)),x=540-1450*sai,y=Y-260*Math.sin(sai*1.5),an=oX(P(t,5.66,.9));
      g.set(540,gy,rf*(vira>0?1+.06*Math.sin(vira*3.14):1),{k:1+ba,ang:90,o:vira<.5?1:0});if(vira>0&&vira<.5)g.e.style.transform+=` scaleX(${Math.cos(vira*Math.PI)})`;
      const fx=vira<.5?0:Math.sin((vira-.5)*Math.PI),pu=1+.10*treme(t-5.80,3.2,7);lar.style.display=vira>=.5?'block':'none';T(lar,{x,y,sx:fx*pu,sy:1/pu*(vira<1?1.04:1),r:-150*(1-an)+10*(t-5.7)-420*sai,ex:''});
      const cx=x,cy=y,rr=vira<.5?0:RB*.995;envB.style.clipPath=`circle(${rr}px at ${cx}px ${cy}px)`;envA.style.webkitMaskImage=rr?`radial-gradient(circle ${rr}px at ${cx}px ${cy}px,transparent 99.4%,#000 100%)`:'none';
      const o6=P(t,6.40,.30),gg={x:-900*iC(o6),r:-5*o6};h1.tick(t);sa.tick(t,gg);sb.tick(t,gg);
      // gotas de suco em arco
      gotas.limpa();const G=gotas.g,rn=rng(8),q2=t-5.74;if(q2>0&&q2<.95)for(let i=0;i<34;i++){const a=rn()*6.283,v=700+rn()*1150,x0=540+Math.cos(a)*RB*.9,y0=Y+Math.sin(a)*RB*.9,d=3.2,E=(1-Math.exp(-d*q2))/d,px=x0+Math.cos(a)*v*E,py=y0+Math.sin(a)*v*E-120*q2+1500*q2*q2,vx=Math.cos(a)*v*Math.exp(-d*q2),vy=Math.sin(a)*v*Math.exp(-d*q2)-120+3000*q2,sp=Math.hypot(vx,vy),rz=(9+rn()*17)*(1-q2*.75);G.save();G.translate(px,py);G.rotate(Math.atan2(vy,vx));G.fillStyle=i%3?'#FF9A1F':'#FFB84D';G.beginPath();G.ellipse(0,0,rz*(1+sp/1500),rz/Math.sqrt(1+sp/1500),0,0,7);G.fill();G.fillStyle='rgba(255,255,255,.75)';G.beginPath();G.arc(rz*.25,-rz*.3,rz*.2,0,7);G.fill();G.restore()}}
    // wipe lateral para paz: a tigela entra rolando
    const w2=ioC(P(t,6.44,.40)),on2=t>6.42&&t<7.95;f2.style.display=s2.style.display=on2?'block':'none';if(on2){limpa(f2,ioC(P(t,6.40,.38)),'d');limpa(s2,w2,'d');const q=oQ(P(t,6.46,.44)),sai=iC(P(t,7.26,.34)),x=mix(1700,540,q),sq=treme(t-6.74,3.4,8)*.07,y=Y+10-1750*sai;T(arr,{x,y,sx:1+sq,sy:1-sq,r:mix(300,0,q)+6*(t-6.7)+80*sai});T(s2sh,{x:x+26,y:y+44});pz.tick(t,{y:-700*iC(P(t,7.27,.32)),o:1-P(t,7.45,.12)})}
    // wipe vertical para prosperidade
    const on3=t>7.24&&t<9.9;f3.style.display=s3.style.display=on3?'block':'none';tx3.style.display=t>7.24?'block':'none';if(on3){limpa(f3,ioC(P(t,7.26,.40)),'c');limpa(s3,ioC(P(t,7.31,.42)),'c');const q=oB(P(t,7.34,.46),1.1),ten=P(t,8.62,1.2),tr=ten*(Math.sin(t*88)*5),sq=treme(t-7.64,3.2,8)*.06,inch=1+.07*ten+.025*ten*Math.sin(t*25),y=mix(2700,Y+10,q);T(len,{x:540+tr,y,sx:(1+sq)*inch,sy:(1-sq)*inch,r:mix(-190,0,oQ(P(t,7.34,.7)))+5*(t-7.5)+ten*Math.sin(t*61)*1.6});T(s3sh,{x:566,y:y+46,s:inch});}
    {const y=7600*Math.max(0,t-9.80)**2;hl.style.opacity=P(t,8.80,.35)*(1-P(t,9.72,.24));pr.tick(t,{y,h:l=>({x:0,y:-Math.sin(cl((t-8.99-l.n*.02)/.28)*Math.PI)*34,r:0})});pt.tick(t,{y})}
    ch.limpa();if(t>8.7){const G=ch.g,im=await Promise.all(gr);for(const l of LT){const p=P(t,l.t0,l.du);if(p<=0)continue;const q=t-9.80-.05*(1-l.y/1920)-l.c*.09,qd=Math.max(0,q),e_=oC(p),[bx,by]=arco(l.o,[l.x,l.y],e_,l.h),S=l.s*mix(.42,1,e_)*(1+.35*Math.sin(p*3.14)),y=by+7600*qd*qd-260*qd;if(y>2100||!im[l.i])continue;const a=l.a+l.v*(1-e_)+l.v*qd*1.5,c=Math.cos(a)*S/256,s=Math.sin(a)*S/256;G.setTransform(c,s,-s*l.f,c*l.f,bx,y);G.drawImage(im[l.i],-128,-128,256,256)}}
  }});

// ======================================================= 3. VON RESTORFF (9.84 - 12.62): um mar de 2026, um unico 2027
const ALVO3=[523,1145],R3=99;   // medidos no ultimo quadro 3D
cena(9.84,12.62,AZUL,e=>{e.style.zIndex=-1;
  const c=tela(e,1),q3=quadros('ovos');$(`<div class=cheio style="z-index:2;background:linear-gradient(${AZUL} 0,rgba(11,21,51,.95) 26%,rgba(11,21,51,.78) 38%,rgba(11,21,51,0) 53%)"></div>`,e);
  const g=new Gema(e,20),L=[linha(e,{ps:[['Pra',w('4',0)],['ser',w('4',0)+.16],['ainda',w('4',1)]],tam:112,y:196,fora:12.24}),linha(e,{ps:[['melhor',w('4',2)-.10]],f:'i',tam:286,y:292,cor:GEMA,ac:'#FFE3B8',fora:12.26,passo:.034,mov:{0:'pula'}}),linha(e,{ps:[['que',w('4',3)],['2026.',w('4',4)-.06]],tam:150,y:604,fora:12.28})];
  return async t=>{const f=cl(Math.floor((t-9.85)*30+1e-4),0,69),i=await q3(c,f),q=P(t,12.24,.34),z=1+Math.pow(q,2.6)*(1297/R3-1);
    const G=c.g;G.setTransform(1,0,0,1,0,0);if(i){const[ax,ay]=ALVO3,tx=mix(0,540-ax,ioC(q)),ty=mix(0,960-ay,ioC(q));G.imageSmoothingQuality='high';G.setTransform(z,0,0,z,ax+tx-ax*z,ay+ty-ay*z);G.drawImage(i,0,0,1080,1920);g.set(ax+tx,ay+ty,R3*z,{o:P(q,.28,.2)})}
    L.forEach(l=>l.tick(t))}});

// ======================================================= 4. A PERGUNTA (12.56 - 14.2) -> gema -> balao da foto (MATCH CUT) -> PULL BACK -> equipe
cena(12.56,20.08,AZUL,e=>{
  const fg=tela(e,2);
  // --- foto em camadas (coordenadas da foto original -> tela)
  const S=1.04,sx=X=>(X-215)*S,sy=Y=>760+(Y-640)*S,mundo=$('<div class=cheio style="z-index:5"></div>',e),cam=$('<div class=cheio style="overflow:visible"></div>',mundo),foto=(n,X,Y,W,z,ex='')=>$(`<img class=abs src="${A(n)}" style="left:${sx(X)}px;top:${sy(Y)}px;width:${W*S}px;z-index:${z};${ex}">`,cam);
  const fac=foto('fachada.jpg',12,640,1260,1,'-webkit-mask-image:linear-gradient(transparent 15%,#000 21%,#000 80%,transparent 99%);filter:blur(1.6px) brightness(.93)'),eq=foto('equipe.png',236,862,1036,3,'-webkit-mask-image:linear-gradient(#000 74%,transparent 98%)'),bal=foto('baloes.png',12,600,1260,4),sb=foto('baloes.png',12,612,1260,2,'filter:brightness(0) blur(9px);opacity:.34');
  eq.style.transformOrigin='50% 100%';bal.style.transformOrigin='50% 0';
  const B=[sx(602),sy(812)],RB=53*S,g=new Gema(e,12),frente=[new Gema(e,14),new Gema(e,14),new Gema(e,14)];
  const fx=tela(e,13),base=$(`<div class=abs style="left:0;right:0;bottom:0;height:520px;z-index:11;background:linear-gradient(rgba(11,21,51,0),rgba(11,21,51,.9) 46%,${AZUL})"></div>`,e);
  // --- pergunta: so tipografia sobre a cor da gema, que se contrai e vira a propria gema
  const perg=$(`<div class=cheio style="z-index:30"></div>`,e),q0=linha(perg,{ps:[['E',w('5a',0)],['o',w('5a',0)+.07]],tam:178,y:640,cor:AZUL,ac:'#FFFFFF'}),qa=linha(perg,{ps:[['ingrediente',w('5a',1)]],tam:178,y:800,cor:AZUL,ac:'#FFFFFF'}),qb=linha(perg,{ps:[['principal?',w('5a',2)-.20]],f:'i',tam:202,y:980,cor:AZUL,ac:'#FFFFFF',passo:.03});
  const aTx=[linha(e,{ps:[['O',w('5b',0)],['amor',w('5b',0)+.10]],f:'i',tam:274,y:220,cor:'#FFE3B8',ac:'#FFFFFF',fora:15.72,passo:.035}),linha(e,{ps:[['da',w('5b',1)],['nossa',w('5b',2)],['equipe',w('5b',3)]],tam:122,y:536,ac:'#FFE3B8',fora:15.74})];
  const bTx=[linha(e,{ps:[['A',w('6',0)],['família',w('6',0)+.06]],tam:112,y:182,fora:17.66}),linha(e,{ps:[['Sabor',w('6',1)],['Caseiro',w('6',2)]],f:'i',tam:148,y:300,cor:GEMA,ac:'#FFE3B8',fora:17.68}),linha(e,{ps:[['deseja',w('6',3)-.06],['a',17.20],['todos',17.27]],tam:112,y:500,fora:17.70})];
  const cTx=[linha(e,{ps:[['um',w('6',5)],['feliz',w('6',5)+.12],['e',w('6',6)],['próspero',w('6',7)]],tam:116,y:216,fora:19.74}),linha(e,{ps:[['ano',w('6',8)-.14],['novo!',w('6',9)-.20]],f:'i',tam:212,y:360,cor:GEMA,ac:'#FFE3B8',fora:19.76,passo:.032})];
  const OURO=['#FFB52E','#FFD27A','#FF8C00','#FFF0CF'];
  return async t=>{
    // estamos DENTRO da gema (os brilhos dela emolduram a frase); ela encolhe e vira o coracao, sem troca de imagem
    const C=[540,1040],con=ioX(P(t,13.96,.36)),on=t<14.3;perg.style.display=on?'block':'none';
    if(on){const su=iC(P(t,13.92,.24)),k={s:1-.9*su,y:130*su,o:1-P(t,14.06,.1)};q0.tick(t,{...k,y:300*su});qa.tick(t,k);qb.tick(t,{...k,y:-20*su})}
    // gema = coracao (tum-tum) e depois o balao
    const bt=.16*Math.max(0,Math.exp(-9*(t-14.25))*Math.sin(Math.min(1,(t-14.25)*9)*3.14))*(t>14.25)+.20*Math.exp(-7*Math.max(0,t-14.45))*Math.sin(Math.min(1,Math.max(0,t-14.45)*7)*3.14),pb=ioX(P(t,14.66,.72)),K=mix(190/RB,1,pb),pos=arco(C,B,pb,40),ve=t-15.38,rg=t<14.34?mix(1297-150*oC(P(t,12.56,1.3)),190,con):RB*K*(1+bt);
    g.set(pos[0],t<14.34?mix(960,C[1],con):pos[1],rg,{k:1+.10*treme(t-14.3,3,6)*(t<14.66&&t>14.3),ang:90,o:1-P(t,15.12,.20)});g.e.style.transform+=` rotate(${10*oC(P(t,12.56,1.6))}deg)`;
    const vis=t>14.64;mundo.style.display=vis?'block':'none';
    if(vis){const ab=P(t,14.68,.34);mundo.style.clipPath=ab<1?`circle(${mix(150,2300,iQ(ab))}px at ${pos[0]}px ${pos[1]}px)`:'none';
      const z=ioC(P(t,15.1,4.9)),cs=mix(-1,1,ioC(P(t,14.9,5.0))),sub=-1500*iC(P(t,19.58,.34))*0;
      cam.style.transformOrigin=`${B[0]}px ${B[1]}px`;cam.style.transform=`translate(${pos[0]-B[0]}px,${pos[1]-B[1]+sub}px) scale(${K})`;
      // PARALLAX: cada camada anda numa velocidade
      fac.style.transform=`translate(${cs*5}px,0) scale(${1.0+.012*z})`;eq.style.transform=`translate(${-cs*9}px,0) scale(${1+.045*z})`;bal.style.transform=`translate(${-cs*24}px,${6*Math.sin(t*1.6)-16*z}px) rotate(${.35*Math.sin(t*1.25)+1.2*treme(ve+.1,1.6,2.4)}deg) scale(${1.0+.06*z})`;sb.style.transform=`translate(${-cs*16}px,${34+6*Math.sin(t*1.6)}px) scale(${1+.03*z})`}
    base.style.opacity=P(t,14.9,.4);
    frente.forEach((f,i)=>{const[x,y,r,v]=[[-10,1640,120,120],[1092,1330,88,190],[150,2050,64,260]][i],q=oQ(P(t,15.0+i*.1,.9));f.set(x+Math.sin(t*.9+i)*16+(i==1?1:-1)*260*(1-q),y-(t-15)*v*.42,r,{o:vis?1:0,b:[9,6,4][i]})});
    {const pu=(a)=>t>a?Math.exp(-9*(t-a))*Math.sin(Math.min(1,(t-a)*9)*3.14):0;aTx[0].tick(t,{s:1+.10*pu(14.80)+.07*pu(14.98)});aTx[1].tick(t)}bTx.forEach(l=>l.tick(t));cTx.forEach(l=>l.tick(t));
    fg.limpa();const G=fg.g;if(t>17.9){fogo(G,t,18.60,210,520,430,OURO,3);fogo(G,t,18.86,850,420,520,OURO,9,96);fogo(G,t,19.15,520,300,440,OURO,14);livra(G,540,278,1000,150,.8*P(t,17.8,.2));livra(G,540,470,960,210,.8*P(t,18.6,.2))}
    fx.limpa();const r=rng(77);fx.g.globalCompositeOperation='lighter';if(vis)for(let i=0;i<46;i++){const x=r()*1080,y0=r()*2100,v=40+r()*90,s=1.2+r()*3.2,y=((y0-(t-14)*v)%2100+2100)%2100-60;fx.g.globalAlpha=P(t,15.1,.6)*(.25+.75*Math.abs(Math.sin(t*(1.5+r()*3)+i)))*.8;fx.g.fillStyle='#FFD27A';fx.g.beginPath();fx.g.arc(x+Math.sin(t*.8+i)*18,y,s,0,7);fx.g.fill()}
  }});

// ======================================================= 5. O CONVITE (19.58 - 22.1): prato feito
const PR=[540,1130],U=400/1.4;
// PULL BACK + MATCH CUT: uma unica camera leva o prato (raio 400) ate virar a placa com a logo (raio rA) e depois a marca do fechamento
const av=[540,436],rA=236,sobe=t=>ioX(P(t,26.34,.52)),recuo=t=>{const c=sobe(t),L0=[540,mix(900,560,c)],RL=mix(380,232,c),a=ioX(P(t,21.70,.50)),b=ioX(P(t,24.80,.46));return{a,b,L0,RL,K:mix(mix(400/rA,1,a),RL/rA,b),x:mix(mix(540,av[0],a),L0[0],b),y:mix(mix(1130,av[1],a),L0[1],b),der:Math.sin((t-22)*.9)*5*(1-b)*a,rot:-7*Math.sin(Math.PI*ioC(P(t,21.72,1.1)))}};
cena(19.71,22.20,'transparent',e=>{e.style.zIndex=1;
  const fd=$(`<div class=cheio style="background:${LARANJA};z-index:1"></div>`,e),sh=$('<div class=abs style="left:-400px;top:-400px;width:800px;height:800px;border-radius:50%;background:rgba(110,36,0,.55);filter:blur(30px);z-index:2"></div>',e),mesa=$('<div class=abs style="left:0;top:0;width:0;height:0;z-index:5"></div>',e);
  const W=U*3,pr=img(mesa,Pc('prato'),W,1),ps=[['pf_arroz',-.44,-.34,20.06,-25,.98],['pf_feijao',.46,-.26,20.21,15,.98],['pf_salada',-.34,.50,20.36,8,.92],['pf_clara',.44,.42,20.51,-40,.96]].map(([n,x,y,t0,r,s],i)=>({e:img(mesa,Pc(n),W,3+i),x:x*U,y:-y*U,t0,r,s})),g=new Gema(mesa,12);
  const ga=img(e,Pc('garfo'),W,4,'filter:drop-shadow(8px 14px 9px rgba(110,36,0,.5))'),fa=img(e,Pc('faca'),W,4,'filter:drop-shadow(8px 14px 9px rgba(110,36,0,.5))');ga.dataset.f=fa.dataset.f='drop-shadow(8px 14px 9px rgba(110,36,0,.5))';
  const L=[linha(e,{ps:[['E',w('7',0)],['vem',w('7',0)+.06],['almoçar',w('7',1)]],tam:132,y:204,cor:AZUL,ac:'#FFFFFF',fora:21.60}),linha(e,{ps:[['com',w('7',2)],['a',w('7',3)-.06],['gente!',20.98]],f:'i',tam:166,y:346,ac:'#FFE3B8',fora:21.62,passo:.026,mov:{2:'bloco'}})];
  const vd=vidro(e,{x:215,y:1452,w:650,h:136,forca:96,desfoque:3,tinta:'rgba(255,255,255,.16)',html:`<span style="font-size:57px;color:${AZUL}">segunda a sábado</span>`});
  return async t=>{const so=1-(1-P(t,19.72,.26))**2,pu=ioX(P(t,19.80,.42)),r=mix(1750,400,pu)/400,y=mix(3900,mix(960,PR[1],pu),so),jo=ps.reduce((a,p)=>a+treme(t-p.t0-.15,5,11)*.012,0)+treme(t-20.99,5,10)*.02,cm=recuo(t),vai=t>21.70,cz=vai?cm.K*rA/400:1;
    fd.style.opacity=t>19.95?1:0;
    // a cena inteira se fecha em circulo ate sobrar so o prato, que ja e a foto do perfil
    e.style.clipPath=vai?`circle(${mix(1500,400*cz,ioX(P(t,21.68,.46)))}px at ${cm.x}px ${cm.y+cm.der}px)`:'none';
    T(mesa,{x:vai?cm.x:PR[0],y:vai?cm.y+cm.der:y,s:vai?cz*mix(1.018,1,cm.a):r*(1+jo)*(1+.018*P(t,20.2,1.5)),r:vai?cm.rot:-50*(1-oX(P(t,19.80,.80)))});T(sh,{x:vai?cm.x+24*cz:PR[0]+24,y:vai?cm.y+46*cz:y+46,s:r*cz});
    ps.forEach(p=>{const q=P(t,p.t0,.17),b=treme(t-p.t0-.17,4.2,10),sc=(q<1?mix(2.5,1,iQ(q)):1+b*.10)*p.s*.98,rt=p.r+(1-oC(q))*40,a=-rt*Math.PI/180,dx=mix(80,9,q)/sc,dy=mix(120,15,q)/sc;
      p.e.dataset.f=`drop-shadow(${dx*Math.cos(a)-dy*Math.sin(a)}px ${dx*Math.sin(a)+dy*Math.cos(a)}px ${mix(34,9,q)/sc}px rgba(60,30,10,${mix(.10,.50,q)}))`;T(p.e,{x:p.x,y:p.y-(1-q)*90,s:sc,r:rt,o:q>0?1:0})});
    {const c=ps[3],q=P(t,20.62,.30),[x,y_]=arco([c.x+560,c.y-1100],[c.x+4,c.y-4],iQ(q)*.55+q*.45,160),im=treme(t-20.92,4,8);g.set(x,y_,(q<1?mix(150,70,q):70),{k:q<1?1.28-.1*q:1+.20*im,ang:q<1?118:0,o:q>0?1:0})}
    const gq=mola(t-20.02,2.0,7),fq=mola(t-20.14,2.0,7);T(ga,{x:cm.x*vai+540*!vai+(mix(-420,66,gq)-540)*cz,y:(vai?cm.y:PR[1])+30*cz,s:cz,r:mix(-46,0,gq),o:t>20.02?1:0});T(fa,{x:cm.x*vai+540*!vai+(mix(1500,1014,fq)-540)*cz,y:(vai?cm.y:PR[1])+30*cz,s:cz,r:mix(46,0,fq),o:t>20.14?1:0});
    L.forEach(l=>l.tick(t));const v=oB(P(t,21.06,.40),1.5),vs=iC(P(t,21.66,.2));vd.style.display=t>21.06&&vs<1?'flex':'none';vd.style.transform=`translateY(${(1-v)*120+vs*300}px) scale(${mix(.5,1,v)+.05*treme(t-21.3,3,8)},${mix(.3,1,v)-.07*treme(t-21.3,3,8)})`;
  }});

// ======================================================= 6. ONDE (21.70 - 25.2): a rua, a placa com a logo, o endereco, vidro liquido  +  7. FECHAMENTO (ate 30.5)
cena(21.70,31,'transparent',e=>{
  const fundo=$(`<div class=cheio style="background:${AZUL};z-index:0"></div>`,e),fg=tela(e,2),rua=tela(e,1),mundo=$('<div class=cheio style="overflow:visible;z-index:5"></div>',e);
  // a RUA em perspectiva real (y = H + k/z): faixas correm e freiam; o "426" vem pintado no asfalto
  const H=200,KZ=1720,pin_=document.createElement('canvas');pin_.width=1060;pin_.height=560;{const c=pin_.getContext('2d');c.font='800 620px Sans';c.letterSpacing='-26px';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=GEMA;c.setTransform(1,0,0,1.14,0,0);c.fillText('426',517,466)}
  const estrada=(G,t,o)=>{if(o<=0)return;const cam=14*(oB(P(t,21.74,1.42),.55)-1),Y=z=>H+KZ/z,poli=(x0,x1,z0,z1,cor)=>{z0=Math.max(z0,.97);if(z1<=z0||z0>9)return;G.fillStyle=cor;G.beginPath();G.moveTo(540+x0/z0,Y(z0));G.lineTo(540+x1/z0,Y(z0));G.lineTo(540+x1/z1,Y(z1));G.lineTo(540+x0/z1,Y(z1));G.fill()};
    G.globalAlpha=o;poli(-640,640,.97,9,'#14214D');poli(-566,-540,.97,9,'#F7F5F1');poli(540,566,.97,9,'#F7F5F1');
    for(let i=-16;i<12;i++){const z0=.76+i*.78-cam;if(i==1)continue;if(z0>-1&&z0<9)poli(-22,22,z0,z0+.44,'#F7F5F1')}
    for(let i=-20;i<14;i++){const z0=.7+i*1.1-cam;if(z0<9&&i%2)for(const l of[-1,1])poli(l*640,l*694,z0,z0+.55,GEMA)}
    const za=1.50-cam,zb=2.42-cam;if(za<9)for(let y=Math.floor(Y(zb));y<Math.min(1920,Y(za));y++){const z=KZ/(y+.5-H),v=(zb-z)/(zb-za),w=1010/z;if(v>=0&&v<1)G.drawImage(pin_,0,v*559,1060,Math.min(3,560/(Y(za)-Y(zb))+.6),540-w/2,y,w,1.02)}
    const gr=G.createLinearGradient(0,760,0,980);gr.addColorStop(.52,AZUL);gr.addColorStop(1,'rgba(11,21,51,0)');G.fillStyle=gr;G.fillRect(0,0,1080,1060);const g2=G.createLinearGradient(0,1560,0,1920);g2.addColorStop(0,'rgba(11,21,51,0)');g2.addColorStop(1,'rgba(11,21,51,.92)');G.fillStyle=g2;G.fillRect(0,1560,1080,360);G.globalAlpha=1};
  // cabos da placa
  const cabos=$(`<svg class=abs style="left:0;top:0;width:1080px;height:1920px;overflow:visible;z-index:6"><g stroke="#C9CCD6" stroke-width=7 stroke-linecap=round><line x1=440 y1=-140 x2=440 y2=232 /><line x1=640 y1=-140 x2=640 y2=232 /></g></svg>`,e);
  const prato=$(`<div class=abs style="left:0;top:0;width:0;height:0;z-index:8"></div>`,mundo);{const W=3*rA/1.4,uu=rA/1.4;img(prato,Pc('prato'),W,1);[['pf_arroz',-.44,-.34,-25],['pf_feijao',.46,-.26,15],['pf_salada',-.34,.50,8],['pf_clara',.44,.42,-40]].forEach(([n,x,y,r],i)=>{const m=img(prato,Pc(n),W,2+i);T(m,{x:x*uu,y:-y*uu,s:.94,r})});const g=new Gema(prato,9);g.set(.44*uu+.8,-.42*uu-.8,70*rA/400)}
  const logo=$(`<div class=abs style="left:0;top:0;width:0;height:0;z-index:9"><img class=abs src="${A('logo.png')}" style="width:1000px;left:-500px;top:-500px"></div>`,e),aneis=$(`<svg class=abs style="left:0;top:0;width:1080px;height:1920px;overflow:visible;z-index:7">${[0,1].map(()=>'<circle fill=none stroke="#FF8C00"/>').join('')}</svg>`,e);
  const a1=linha(e,{ps:[['Rua',w('8a',0)],['Campos',w('8a',1)],['Sales,',w('8a',2)]],tam:112,y:756,fora:24.58});
  const card=vidro(e,{x:94,y:1420,w:892,h:176,forca:110,desfoque:5,tinta:'rgba(11,21,51,.34)',z:20,html:`<span style="font-size:76px;color:#fff">Centro, Barueri</span>`}),cTx6=card.querySelector('span'),pin=new Gema(e,24);
  // o prato volta: "na mesa" de verdade
  const mesa2=$('<div class=abs style="left:0;top:0;width:0;height:0;z-index:10"></div>',e),som2=$('<div class=abs style="left:-400px;top:-400px;width:800px;height:800px;border-radius:50%;background:rgba(0,0,0,.55);filter:blur(34px);z-index:9"></div>',e);{img(mesa2,Pc('prato'),U*3,1);[['pf_arroz',-.44,-.34,-25,.96],['pf_feijao',.46,-.26,15,.96],['pf_salada',-.34,.50,8,.90],['pf_clara',.44,.42,-40,.94]].forEach(([n,x,y,r,k],i)=>{const m=img(mesa2,Pc(n),U*3,2+i,'filter:drop-shadow(8px 14px 9px rgba(60,30,10,.5))');T(m,{x:x*U,y:-y*U,s:k,r})});new Gema(mesa2,9).set(.44*U+4,-.42*U-4,70)}
  const f0=linha(e,{ps:[['Feliz',25.42],['ano',25.56],['novo!',25.68]],f:'i',tam:118,y:196}),f1=linha(e,{ps:[['2027',w('9b',0)-.04],['já',w('9b',1)-.10],['tá',w('9b',2)-.10]],tam:136,y:824}),f2=linha(e,{ps:[['na',w('9b',3)-.04],['mesa!',w('9b',4)-.06]],f:'i',tam:216,y:946,cor:GEMA,ac:'#FFE3B8',passo:.03});
  const c2=$(`<div class=abs style="left:110px;top:1206px;width:860px;height:128px;border-radius:64px;background:${GEMA};color:${AZUL};z-index:31;display:flex;align-items:center;justify-content:center;font-size:58px;letter-spacing:-.02em;white-space:nowrap;box-shadow:inset 0 3px 0 rgba(255,255,255,.45),0 18px 40px rgba(0,0,0,.35)">Vem almoçar! Segunda a sábado</div>`,e),c1=vidro(e,{x:90,y:1358,w:900,h:124,forca:110,desfoque:4,tinta:'rgba(11,21,51,.64)',z:30,html:`<span style="font-size:56px;color:#fff">Rua Campos Sales, 426 · Barueri</span>`});
  const OURO=['#FFB52E','#FFD27A','#FF8C00','#FFF0CF'];
  return async t=>{
    // PULL BACK: prato (r=400) -> foto de perfil (r=rA). Uma unica camera: escala K em torno do avatar
    const{a,b,K,x,y,der,rot,L0,RL}=recuo(t);
    // a placa balanca presa nos cabos (pendulo com atraso) e some o balanco no fechamento
    const bal=(5.5*treme(t-22.30,.95,1.15)+.5*Math.sin(t*1.7)*P(t,23.4,.6))*(1-b),rad=bal*Math.PI/180,PV=-140,Lp=y-PV,bx=x-Math.sin(rad)*Lp,by=PV+Math.cos(rad)*Lp+der;
    mundo.style.transformOrigin=`${av[0]}px ${av[1]}px`;mundo.style.transform=`translate(${bx-av[0]}px,${by-av[1]}px) scale(${K}) rotate(${rot+bal}deg)`;
    rua.limpa();estrada(rua.g,t,1-P(t,24.84,.30));
    const cb=oB(P(t,22.06,.34),1.2),cs=iC(P(t,24.74,.26));cabos.style.display=cb>0&&cs<1?'block':'none';cabos.style.transformOrigin=`540px ${PV}px`;cabos.style.transform=`translateY(${-(1-cb)*420-cs*560}px) rotate(${bal}deg)`;
    const vi=P(t,22.16,.34);prato.style.transform=`translate(${av[0]}px,${av[1]}px) scaleX(${vi<.5?Math.cos(vi*Math.PI):0})`;prato.style.display=vi<.5?'block':'none';
    const po=1+.10*treme(t-25.14,2.6,6)+.05*treme(t-22.42,3,8)+.012*Math.sin((t-25.4)*2)*(t>25.4);logo.style.display=vi>=.5?'block':'none';logo.style.transform=`translate(${bx}px,${by}px) rotate(${bal+rot*(1-vi)}deg) scale(${(vi<1?Math.sin((vi-.5)*Math.PI):1)*rA*K/500*po},${rA*K/500*po})`;
    [...aneis.children].forEach((c,i)=>{const q=P(t,25.10+i*.14,.95);c.setAttribute('cx',540);c.setAttribute('cy',L0[1]);c.setAttribute('r',RL+10+oC(q)*(250+i*150));c.setAttribute('stroke-width',Math.max(.01,(1-q)*16));c.setAttribute('stroke-opacity',q>0&&q<1?(1-q)*.9:0)});
    a1.tick(t);
    // cartao de vidro liquido sobre a bio + gema como alfinete
    const v=mola(t-23.42,1.9,7.5),so=iC(P(t,24.74,.22));card.style.display=t>23.42&&so<1?'block':'none';card.style.transform=`translateY(${(1-cl(v,0,1))*170+der+so*420}px) scale(${mix(.35,1,v)},${mix(.25,1,v)})`;card.style.opacity=cl((t-23.42)*9);
    cTx6.style.transform=`translateX(${50*mola(t-24.24,2.4,8)}px)`;
    {const q=P(t,23.86,.40),f=u=>arco([1180,860],[240,1508],P(u,23.86,.40),300),p=f(t),vv=q>0&&q<1?voo(f,t):{k:1+.30*treme(t-24.26,3.6,8),ang:0};pin.set(p[0],p[1]+der+so*420,46,{...vv,o:q>0&&so<1?1:0})}
    // fechamento
    fg.limpa();const G=fg.g;if(t>24.8){fogo(G,t,25.30,170,380,430,OURO,31);fogo(G,t,26.00,930,520,440,OURO,37);fogo(G,t,27.20,120,760,360,OURO,41,70);fogo(G,t,28.35,910,420,540,OURO,47,104,2.1);fogo(G,t,28.47,170,520,480,OURO,53,96,2.1);{const d=170*(1-sobe(t));livra(G,540,262+d,1000,150,.85*P(t,25.4,.3));livra(G,540,900,760,150,.85*P(t,26.6,.3));livra(G,540,1070,960,210,.85*P(t,27.9,.3))}const r=rng(5);G.globalCompositeOperation='lighter';for(let i=0;i<40;i++){const X=r()*1080,y0=r()*2100,vv=30+r()*70,s=1.2+r()*3,Y=((y0-(t-24)*vv)%2100+2100)%2100-60;G.globalAlpha=P(t,25.1,.6)*(.2+.8*Math.abs(Math.sin(t*(1.2+r()*2.4)+i)))*.7;G.fillStyle='#FFD27A';G.beginPath();G.arc(X,Y,s,0,7);G.fill()}}
    f0.tick(t,{y:190*(1-sobe(t))});f1.tick(t,{x:130*(1-ioC(P(t,27.58,.30)))});f2.tick(t,{s:1+.05*treme(t-28.45,2.6,6)});
    {const q=oB(P(t,26.72,.62),1.15),w_=treme(t-27.28,2.6,5),yy=mix(2500,1858,q)-10*P(t,27.4,3);T(mesa2,{x:540,y:yy,sx:1.14*(1+.03*w_),sy:1.14*(1-.03*w_),r:mix(-60,8,oQ(P(t,26.72,1.0)))+1.6*(t-27.4)});T(som2,{x:560,y:yy+40,s:1.14})}
    // convite e endereco: o vidro sai de dentro do botao laranja (GlassContainer)
    const u=mola(t-27.92,1.8,7),u2=mola(t-28.30,1.7,6.5),pc=1+.045*Math.max(0,treme(t-29.3,1.6,3.2));c2.style.display=t>27.92?'flex':'none';c2.style.transform=`scale(${mix(.2,1,u)*pc},${mix(.3,1,u)*pc})`;c2.style.opacity=cl((t-27.92)*10);c1.style.display=t>28.30?'block':'none';c1.style.transform=`translateY(${(1-u2)*-148}px) scale(${mix(.72,1,u2)},${mix(.8,1,u2)})`;c1.style.opacity=cl((t-28.30)*9);
  }});

// ---- granulado fino por quadro (une 3D, foto e desenho)
const gr=document.getElementById('grao').getContext('2d'),azul=document.createElement('canvas');azul.width=azul.height=256;{const c=azul.getContext('2d'),i=c.createImageData(256,256),r=rng(3);for(let k=0;k<i.data.length;k+=4){const v=r()*255;i.data[k]=i.data[k+1]=i.data[k+2]=v;i.data[k+3]=255}c.putImageData(i,0,0)}
window.seek=async t=>{const f=Math.floor(t*30);gr.setTransform(1,0,0,1,0,0);gr.translate(-(f*97%256),-(f*61%256));gr.fillStyle=gr.createPattern(azul,'repeat');gr.fillRect(0,0,1400,2240);
  for(const c of CENAS){const on=t>=c.a&&t<c.b;c.e.style.display=on?'block':'none';if(on)await c.tick(t)}};
await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>console.log('FALTA',i.src))));await seek(0);window.pronto=1;
