// ByMac Alphaville: cenas e animacao. Tudo e funcao pura de t (segundos): window.seek(t).
import * as T from 'three';
import * as D from './devices.js';
import {makeBG} from './bg.js';
import {logoSVG,monoSVG,monoD,gradDefs} from './logo.js';
import {clamp,lerp,prog,outExpo,inExpo,inOutExpo,outCubic,inCubic,outQuint,inOutCubic,inOutQuint,inOutSine,outBack,inBack,snap,swift,bezier,spring,wobble,pulse,keys,squash,vel,noise,rand} from './ease.js';

const $=s=>document.querySelector(s),A=Math.PI/180;
const C=(await (await fetch('/audio/cues.json')).json());   // segundo em que cada palavra e falada
const DUR=C.dur;window.DUR=DUR+C.segura.reduce((s,x)=>s+x[2],0)/30;
// segundo do video -> segundo da animacao. C.segura estica trechos parados para a cena esperar a voz (velocidade 1 nas pontas)
const tempo=t=>{let o=0;for(const[a,b,n]of C.segura){const i=a/30+o,L=(b-a)/30,N=L+n/30;if(t<=i)break;if(t<i+N){const u=(t-i)/N;return a/30+L*(3*u*u-2*u**3)+N*(2*u**3-3*u*u+u)}o+=n/30}return t-o};
const AZ='#3FA9F5',AZ2='#7CC8FF',INK='#0B1828';
await Promise.all(['600 40px Geist','900 40px Geist','italic 40px ISerif','800 20px Orbitron'].map(f=>document.fonts.load(f,'aç')));await document.fonts.ready;
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src});
const [perfil,nav]=await Promise.all([img('/assets/perfil.png'),img('/assets/nav.png')]);

/* ---------- texto cinetico ---------- */
const empurra=bezier(.42,0,.2,1);
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mix=(a,b,p)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],p)))})`};
function txt(parent,x,y,size,words,o={}){
  const el=document.createElement('div');el.className='t';el.style.cssText=`font-size:${size}px;font-weight:${o.wt||600};letter-spacing:${o.ls??-.052}em`;parent.appendChild(el);
  const W=words.map(([s,c,cls])=>{const w=document.createElement('span');w.className='w '+(cls||'');if(o.split)[...s].forEach(ch=>{const l=document.createElement('span');l.className='l';l.textContent=ch;w.appendChild(l)});else w.textContent=s;el.appendChild(w);return{el:w,cue:c,l:[...w.children]}});
  const gap=size*(o.gap??.235);W.forEach((w,i)=>{if(i)w.el.style.marginLeft=gap+'px'});
  const tw=el.offsetWidth,h=el.offsetHeight;W.forEach(w=>{w.w=w.el.offsetWidth;w.x=w.el.offsetLeft});
  const s={el,W,tw,h,x,y,size,o};return s}
// palavras entram no tempo da voz (cor de destaque -> cor final), empurrando as anteriores para o centro
function txtIn(s,t,out=99,k={}){
  const col=k.col||'#ffffff',acc=k.acc||AZ,on=t>s.W[0].cue-.12&&t<out+.45;s.el.style.display=on?'flex':'none';if(!on)return 0;
  let shown=0;
  s.W.forEach((w,i)=>{const e=i?empurra(prog(t,w.cue-.24,.46)):1;shown+=(w.w+(i?s.size*(s.o.gap??.235):0))*e});
  s.el.style.transform=`translate(${540+s.x+(k.x||0)-shown/2}px,${960+s.y+(k.y||0)-s.h/2}px) rotate(${k.rot||0}deg) scale(${k.s||1})`;
  s.W.forEach((w,i)=>{
    const p=t-w.cue+.07,a=outExpo(clamp(p/.55)),sp=spring(p,2.3,.52),st=w.el.style;
    const q=inCubic(prog(t,out+i*.035,.3));
    const dir=(i%2?1:-1)*(k.alt??1);
    st.opacity=p<=0?0:clamp(p/.07)*(1-q);
    const sq=squash(wobble(p,3.1,7.5)*.16);
    st.transform=`translate(${(1-a)*(k.dx??70)}px,${(1-sp)*dir*s.size*.62-q*s.size*.9}px) rotate(${(1-sp)*dir*7}deg) scale(${sq[0]*lerp(1.3,1,a)},${sq[1]*lerp(1.3,1,a)})`;
    const b=(1-a)*12+q*16;st.filter=b>.3?`blur(${b.toFixed(1)}px)`:'none';
    const fin=(w.el.classList.contains('it')?(k.itc||AZ):col);st.color=mix(acc,fin,inOutSine(prog(p,.1,.35)));
  });return 1}

/* ---------- DOM ---------- */
const back=$('#back'),front=$('#front');
const add=(p,cls,css='',html='')=>{const e=document.createElement('div');e.className=cls;e.style.cssText=css;e.innerHTML=html;p.appendChild(e);return e};
const vis=(e,v)=>{e.style.display=v?'':'none';return v};
const ico={
 up:(s,c='#fff')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4.5M5 11l7-7 7 7"/></svg>`,
 link:(s,c='#fff')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13.5a4.5 4.5 0 0 0 6.6.4l3-3a4.5 4.5 0 0 0-6.4-6.4L11.6 6"/><path d="M14 10.5a4.5 4.5 0 0 0-6.6-.4l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.6-1.5"/></svg>`,
 globe:(s,c='#fff')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.8 5.7 3.8 9s-1.2 6.3-3.8 9c-2.6-2.7-3.8-5.7-3.8-9S9.400 5.700 12 3z"/></svg>`,
 pin:(s,c='#fff')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}"><path d="M12 2a7.500 7.500 0 0 0-7.500 7.500C4.500 15 12 22 12 22s7.500-7 7.500-12.500A7.500 7.500 0 0 0 12 2zm0 10.200a2.800 2.800 0 1 1 0-5.600 2.800 2.800 0 0 1 0 5.600z"/></svg>`,
 star:(s,c)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}"><path d="M12 1.500c.9 6.300 4.200 9.600 10.500 10.500C16.200 12.900 12.900 16.200 12 22.500 11.100 16.200 7.800 12.900 1.500 12 7.800 11.100 11.100 7.800 12 1.500z"/></svg>`,
 loop:(s,c)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.300-4L3.500 9.500M4 13a8 8 0 0 0 14.300 4l2.200-2.500"/><path d="M3.500 4.500v5h5M20.500 19.500v-5h-5"/></svg>`,
 check:(s,c='#fff')=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.700 4.700L19 7.500"/></svg>`,
 arrow:`<svg width="92" height="118" viewBox="0 0 46 59" style="filter:drop-shadow(0 8px 10px rgba(10,30,60,.35))"><path d="M3 2.500v44.200l10.300-9.600 6.700 16.300 8-3.300-6.700-16.100h14.200z" fill="#0b0d10" stroke="#fff" stroke-width="3.200" stroke-linejoin="round"/></svg>`};

// cena 1: barra de busca
const s1=add(front,'ab','width:1080px;height:1920px;transform-origin:54% 50%');
const s1p=add(s1,'pill','left:70px;top:875px;width:940px;height:176px;border-radius:58px');
const s1b=add(s1p,'btn','right:16px;top:16px;width:144px;height:144px;border-radius:50px',ico.up(74));
const s1t=add(s1p,'t','left:52px;top:56px;font-size:66px;font-weight:560;color:'+INK);
const s1w=[['Vai',C.vai],['comprar',C.comprar],['um',C.um],['iPhone?',C.iphone0]].map(([s,c],i)=>{const e=add(s1t,'w',i?'margin-left:15px':'');e.textContent=s;return{e,c}});
const s1c=add(s1t,'ab','width:5px;height:70px;background:#2f8df0;border-radius:3px;top:-2px');
const s1a=add(s1,'ab','transform-origin:6px 6px',ico.arrow);
const burst=add(front,'ab','width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,#7fd0ff,#2f8df0 60%,#1550b8)');
// cena 2
const s2a=txt(back,0,250,330,[['Para',C.para]],{wt:800,ls:-.052,split:1}),s2b=txt(back,0,535,330,[['tudo!',C.tudo]],{wt:800,ls:-.052,split:1});
// cena 3
const N1=[['Novo',C.novo]],N2=[['seminovo',C.semi]];
const s3a=txt(back,0,-190,400,N1,{wt:760,ls:-.06}),s3af=txt(front,0,-190,400,N1,{wt:760,ls:-.06});
const s3b=txt(back,0,-190,226,N2,{wt:760,ls:-.06}),s3bf=txt(front,0,-190,226,N2,{wt:760,ls:-.06});
const outl=s=>s.W.forEach(w=>{w.el.style.webkitTextStroke='2.500px rgba(190,225,255,.75)';w.el.style.color='transparent'});
const s3p=add(front,'glass','left:190px;top:1375px;width:700px;height:176px'),s3l1=add(s3p,'lab','font-size:84px;top:44px;left:236px','Novo'),s3l2=add(s3p,'lab','font-size:84px;top:44px;left:66px;background:linear-gradient(90deg,#0c1a2c 20%,#2f8df0);-webkit-background-clip:text;color:transparent;padding:0 10px 14px 0','Seminovo');
const s3k=add(s3p,'knob','width:140px;height:140px;top:18px;left:0'),s3i1=add(s3k,'ab','inset:0',ico.star(84,'#2f8df0')),s3i2=add(s3k,'ab','inset:0',ico.loop(80,'#1d63d0'));
// cena 4: pilula LED
const s4=add(front,'ab','width:1080px;height:1920px;perspective:1500px'),led=add(s4,'','',`<div class=body></div><canvas width=1120 height=520></canvas>`);led.id='led';
const ledB=led.querySelector('.body'),ledC=led.querySelector('canvas').getContext('2d');
const ledM=add(ledB,'ab','left:46px;top:39px;width:198px;height:198px',`<svg width=198 height=198 viewBox="-99 -99 198 198" style="overflow:visible"><defs>${gradDefs('lz')}</defs><g transform="scale(1.180) translate(-135.500 -114.300)"><path id=ledPath d="${monoD}" fill="url(#lzm)" stroke="#9ad8ff" stroke-width="1.200" pathLength="1"/></g></svg>`);
const ledPath=$('#ledPath');
const s4n=add(ledB,'t','left:276px;top:44px;font-size:124px;font-weight:620;flex-direction:column;letter-spacing:-.05em');
const s4L=[['ByMac',C.bymac,.42],['Alphaville',C.alpha,.55]].map(([s,c,d],i)=>{const r=add(s4n,'',i?'margin-top:-4px;font-size:92px;font-weight:420;letter-spacing:-.035em':'');return[...s].map((ch,j)=>{const e=document.createElement('span');e.className='l';e.textContent=ch;r.appendChild(e);return{e,c:c+d*j/s.length}})}).flat();
const s4t=txt(front,0,-330,128,[['tem',C.tem],['os',C.os],['dois!',C.dois,'it']],{wt:600});
const s4c=['Novo','Seminovo'].map((s,i)=>add(front,'chip','',`${ico.check(44,'#7CC8FF')}<span>${s}</span>`));
// cena 5: vitrine
const show=[['iPhone',C.iphone,322],['MacBook',C.macbook,220],['iPad',C.ipad,430],['Watch',C.watch+.18,326]].map(([s,c,z])=>({b:txt(back,0,0,z,[[s,c]],{wt:780,ls:-.065,split:1}),f:txt(front,0,0,z,[[s,c]],{wt:780,ls:-.065,split:1}),c}));
const s5p=add(front,'glass','left:205px;top:1440px;width:670px;height:150px'),s5l=add(s5p,'lab','left:160px;top:46px;font-size:57px','Novos e seminovos'),s5k=add(s5p,'knob','width:118px;height:118px;top:16px;left:18px',monoSVG(74));
// cena 6
const s6a=txt(front,0,-600,122,[['Tudo',C.tudo2],['do',C.do],['universo',C.universo]],{}),s6b=txt(front,0,-462,176,[['Apple',C.apple,'it']],{}),s6c=txt(front,0,520,128,[['num',C.num],['lugar',C.lugar],['só!',C.so,'it']],{});
// cena 7
const s7a=txt(back,0,-640,132,[['Atendimento',C.atend]],{}),s7b=txt(back,0,-496,172,[['exclusivo',C.exclusivo,'it']],{}),s7c=txt(back,0,-590,150,[['feito',C.feito],['pra',C.pra],['você',C.voce,'it']],{});
const TILE=[[1,1,-330,-190,-9,340,1],[2,3,345,60,8,330,1],[0,3,-318,330,7,320,1]].map(([c,r,x,y,ro,w])=>{const k=w/428;return{x,y,ro,w,h:w*1.28,e:add(front,'card',`width:${w}px;height:${w*1.28}px;background-size:${1284*k}px auto;background-position:${-c*428*k-4}px ${-(1261+r*571.200)*k-4}px`)}});
const s7p=add(front,'glass','left:300px;top:1500px;width:480px;height:140px'),s7l=add(s7p,'lab','left:156px;top:39px;font-size:62px','Alphaville'),s7k=add(s7p,'knob','width:110px;height:110px;top:15px;left:16px',ico.pin(66,'#2f8df0'));
// cena 8
const s8a=txt(front,0,-660,122,[['O',C.o],['contato',C.contato],['tá',C.ta],['na',C.na2]],{}),s8b=txt(front,0,-510,210,[['bio',C.bio,'it']],{}),s8c=txt(front,0,-600,126,[['e',C.e],['o',C.o2],['site',C.site,'it'],['também!',C.tambem]],{});
const ring8=add(front,'ab','border:7px solid #3FA9F5;border-radius:44px;box-shadow:0 0 40px rgba(63,169,245,.75),inset 0 0 24px rgba(63,169,245,.35)');
const url8=add(front,'pill','border-radius:99px;overflow:hidden',''),url8b=add(url8,'btn','inset:0;border-radius:99px'),url8t=add(url8,'lab','font-size:66px','bymacalphaville.com'),url8g=add(url8,'ab','',ico.globe(84,'#2f8df0')),url8c=add(url8,'lab','font-size:74px;color:#fff;font-weight:640','Fazer meu pedido');
// cena 9
const s9a=txt(front,0,-400,176,[['Clica,',C.clica]],{}),s9b=txt(front,0,-236,118,[['e',C.e2],['vem',C.vem],['fazer',C.fazer],['o',C.o3],['seu',C.seu]],{}),s9d=txt(front,0,-86,190,[['pedido!',C.pedido,'it']],{});
const lg=add(front,'ab','transform-origin:50% 50%',logoSVG(640)),lgM=lg.querySelector('.lm'),lgL=lg.querySelector('.ll'),lgT=[...lg.querySelectorAll('.lt')],lgA=lg.querySelector('.la');
const s9c=[[ico.link(48,'#7CC8FF'),'Contato na bio'],[ico.globe(48,'#7CC8FF'),'bymacalphaville.com']].map(([i,s])=>add(front,'chip','',`${i}<span>${s}</span>`));

/* ---------- 3D ---------- */
const bg=makeBG($('#bg'));
const canvasTx=(w,h,f)=>D.tex(D.cv(w,h,f));
const wallA=bg.still(640,1390,{seed:1.6,zoom:.72,rot:.5,dk:.42,glow:.8}),wallB=bg.still(1500,960,{seed:4,zoom:1.3,rot:.3,dk:.45,glow:.9}),wallC=bg.still(760,1100,{seed:7,dk:.22,zoom:.8,rot:-.5,glow:.6});
const status=(g,W,k,c='#fff')=>{g.fillStyle=c;g.font=`650 ${46*k}px Geist`;g.textAlign='center';g.fillText('9:41',W*.17,86*k);g.textAlign='left';for(let i=0;i<4;i++){g.beginPath();g.roundRect(W*.765+i*14*k,(80-i*7)*k,10*k,(12+i*7)*k,3*k);g.fill()}g.beginPath();g.roundRect(W*.83,56*k,64*k,32*k,10*k);g.fill();g.beginPath();g.roundRect(W/2-140*k,38*k,280*k,72*k,36*k);g.fillStyle='#000';g.fill()};
const lock=canvasTx(640,1390,(g,W,H)=>{g.drawImage(wallA,0,0);status(g,W,.5);g.fillStyle='#fff';g.textAlign='center';g.font='600 34px Geist';g.fillText('ByMac Alphaville',W/2,170);g.font='650 178px Geist';g.letterSpacing='-10px';g.fillText('9:41',W/2,330);g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.roundRect(W/2-95,H-26,190,9,5);g.fill()});
const icons=['#3FA9F5','#ffffff','#1d63d0','#0c1a2c','#7CC8FF','#e8f2ff','#2f8df0'];
const dock=(g,W,y,n,s,gap)=>{const w=n*s+(n+1)*gap;g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.roundRect(W/2-w/2,y-gap,w,s+2*gap,s*.42);g.fill();for(let i=0;i<n;i++){const x=W/2-w/2+gap+i*(s+gap),q=g.createLinearGradient(0,y,0,y+s);q.addColorStop(0,icons[i%7]);q.addColorStop(1,icons[(i+4)%7]);g.fillStyle=q;g.beginPath();g.roundRect(x,y,s,s,s*.26);g.fill()}};
const deskT=canvasTx(1500,985,(g,W,H)=>{g.drawImage(wallB,0,0,W,H);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,0,W,40);g.fillStyle='#fff';g.font='600 22px Geist';g.fillText('ByMac',30,28);g.font='450 22px Geist';['Arquivo','Editar','Ver','Janela'].forEach((s,i)=>g.fillText(s,120+i*96,28));g.fillText('9:41',W-80,28);g.fillStyle='#000';g.beginPath();g.roundRect(W/2-95,-14,190,50,12);g.fill();dock(g,W,H-104,9,76,14);
  g.save();g.translate(W/2,H*.44);g.scale(3.2,3.2);g.translate(-135.5,-114.3);g.fillStyle='rgba(255,255,255,.92)';g.fill(new Path2D(monoD),'evenodd');g.restore()});
const padT=canvasTx(972,1404,(g,W,H)=>{g.drawImage(wallC,0,0,W,H);g.fillStyle=INK;g.font='600 26px Geist';g.fillText('9:41',40,46);g.font='640 150px Geist';g.letterSpacing='-8px';g.fillText('Alphaville',56,250);g.letterSpacing='0px';g.font='480 40px Geist';g.fillText('Apple Experts',66,320);dock(g,W,H-150,6,96,20)});
const watchT=canvasTx(420,510,(g,W,H)=>{g.fillStyle='#000';g.fillRect(0,0,W,H);const c=[W/2,H/2];[[186,'#3FA9F5',.82],[160,'#7CC8FF',.64],[134,'#1d63d0',.9]].forEach(([r,k,a])=>{g.lineWidth=19;g.lineCap='round';g.globalAlpha=.22;g.strokeStyle=k;g.beginPath();g.arc(...c,r,0,7);g.stroke();g.globalAlpha=1;g.beginPath();g.arc(...c,r,-Math.PI/2,-Math.PI/2+a*2*Math.PI);g.stroke()});g.fillStyle='#fff';g.textAlign='center';g.font='680 96px Geist';g.letterSpacing='-5px';g.fillText('9:41',W/2-2,H/2+24);g.letterSpacing='0px';g.font='600 27px Geist';g.fillStyle='#7CC8FF';g.fillText('ByMac',W/2,H/2+66)});
// tela do perfil (as duas fotos enviadas, unidas numa pagina que rola)
const pc=D.cv(1284,2778),pg=pc.getContext('2d'),pT=D.tex(pc);let lastSc=-1;
const drawPerfil=sc=>{sc=Math.round(sc*4)/4;if(sc===lastSc)return;lastSc=sc;pg.fillStyle='#0c0f14';pg.fillRect(0,0,1284,2778);pg.drawImage(perfil,0,285-sc);pg.fillStyle='#0c0f14';pg.fillRect(0,0,1284,285);pg.drawImage(nav,0,140);status(pg,1284,1.02);pg.fillStyle='rgba(255,255,255,.9)';pg.beginPath();pg.roundRect(442,2744,400,14,7);pg.fill();pT.needsUpdate=true};drawPerfil(0);

const R=new T.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:false,preserveDrawingBuffer:true});R.setSize(1080,1920,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
const S=new T.Scene(),envD=D.studio(R,0),envL=D.studio(R,1),cam=new T.PerspectiveCamera(28,1080/1920,200,9000);cam.position.z=960/Math.tan(14*A);
const wrap=o=>{const g=new T.Group();g.add(o);S.add(g);g.visible=false;g.rotation.order='YXZ';return g};
const ph1=wrap(D.iphone(lock,'azul')),ph2=wrap(D.iphone(lock,'prata')),phP=wrap(D.iphone(pT,'azul')),mbI=D.macbook(deskT),mb=wrap(mbI),ip=wrap(D.ipad(padT)),pen=wrap(D.pencil()),wt=wrap(D.watch(watchT)),ap=wrap(D.airpods()),hp=wrap(D.homepod()),mn=wrap(D.mono3d()),cu=wrap(D.cursor());
phP.children[0].userData.screen.envMapIntensity=.05;
const all=[ph1,ph2,phP,mb,ip,pen,wt,ap,hp,mn,cu];
for(const o of[mn,cu]){const m=o.children[0].userData.mat;if(o===mn){m.emissive=new T.Color('#0f4fa8');m.emissiveIntensity=.9}}
const rings=[[350,.9],[450,.4]].map(([r,o])=>{const m=new T.Mesh(new T.TorusGeometry(r,1.5,6,140),new T.MeshBasicMaterial({color:0x3fa9f5,transparent:true,opacity:o}));m.visible=false;S.add(m);return m});
const mats=[];S.traverse(o=>{if(o.isMesh&&o.material.isMeshPhysicalMaterial&&!mats.includes(o.material))mats.push(o.material)});let envAt=null;const setEnv=e=>{if(e!==envAt){envAt=e;mats.forEach(m=>m.envMap=e)}};
// posiciona em px a partir do centro (y para baixo); s = squash & stretch
const put=(g,o)=>{g.visible=true;const [sx,sy]=squash(clamp(o.s||0,-.55,.7));g.position.set(o.x||0,-(o.y||0),o.z||0);g.scale.set(o.k*sx,o.k*sy,o.k*sx);g.rotation.set(o.rx||0,o.ry||0,o.rz||0)};

/* ---------- particulas e LEDs ---------- */
const fxb=$('#fxb').getContext('2d'),fxf=$('#fxf').getContext('2d');
const spr=c=>D.cv(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.18,c);r.addColorStop(.45,c.replace('1)','.28)'));r.addColorStop(1,c.replace('1)','0)'));g.fillStyle=r;g.fillRect(0,0,64,64)});
const SP=[spr('rgba(63,169,245,1)'),spr('rgba(160,220,255,1)'),spr('rgba(30,99,220,1)'),spr('rgba(120,90,255,1)'),spr('rgba(70,230,255,1)')];
const dot=(g,i,x,y,s,a=1)=>{if(a<=.01||s<=0)return;g.globalAlpha=a;g.drawImage(SP[i%SP.length],x-s/2,y-s/2,s,s);g.globalAlpha=1};
const burstP=(g,t,x,y,n,sp,seed,d=.9,gr=900)=>{if(t<0||t>d)return;g.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const a=rand(i+seed)*6.283,v=sp*(.25+.75*rand(i*3+seed)),e=(1-Math.exp(-4*t))/4,px=x+Math.cos(a)*v*e*4*.55,py=y+Math.sin(a)*v*e*4*.55+gr*t*t*.35*rand(i*7);dot(g,i,px,py,(10+34*rand(i*5+seed))*(1-t/d),1-t/d)}g.globalCompositeOperation='source-over'};
const shock=(g,t,x,y,r,c='150,215,255',fl=.32)=>{if(t<0||t>.6)return;const p=outExpo(t/.6),a=(1-t/.6);for(const[k,w]of[[1,14],[.72,6]]){g.strokeStyle=`rgba(${c},${a*.8*k})`;g.lineWidth=w*a+1;g.beginPath();g.ellipse(x,y,r*p*k,r*p*k*fl,0,0,7);g.stroke()}};
const dust=(g,t,dk,a=1)=>{g.globalCompositeOperation=dk>.5?'lighter':'source-over';for(let i=0;i<26;i++){const z=.4+rand(i)*.9,x=((rand(i*3+1)*1200+t*26*z*(i%2?1:-1))%1200+1200)%1200-60,y=((rand(i*5+2)*2000-t*44*z)%2000+2000)%2000-40;dot(g,i,x,y,16*z+6,a*(dk>.5?.55:.35)*(.5+.5*Math.sin(t*2+i)))}g.globalCompositeOperation='source-over'};
// contorno da pilula em LEDs com cor correndo
const ledPal=u=>{u=((u%1)+1)%1;const b=(c,w)=>Math.exp(-(((u-c+1.5)%1-.5)**2)/w);return[lerp(225,40,b(.18,.004)+b(.62,.006))-120*b(.70,.003),lerp(240,130,b(.18,.004)*.9+b(.70,.003))-20*b(.62,.006),255]};
function drawLed(t,on){const g=ledC;g.clearRect(0,0,1120,520);const L=74,Tp=90,W=972,H=340,r=170,per=2*(W-2*r)+2*Math.PI*r,n=104,at=s=>{s=((s%per)+per)%per;const a=W-2*r;if(s<a)return[L+r+s,Tp];s-=a;const q=Math.PI*r;if(s<q){const b=-Math.PI/2+s/r;return[L+W-r+Math.cos(b)*r,Tp+r+Math.sin(b)*r]}s-=q;if(s<a)return[L+W-r-s,Tp+H];s-=a;const b=Math.PI/2+s/r;return[L+r+Math.cos(b)*r,Tp+r+Math.sin(b)*r]};
  for(let i=0;i<n;i++){const u=i/n,lit=clamp((on*1.25-((u+.05)%1))*9);if(lit<=0)continue;const[x,y]=at(u*per),[cr,cg,cb]=ledPal(u*2-t*.42),f=.72+.28*Math.sin(u*40-t*9);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${cr|0},${cg|0},${cb},${.10*lit*f})`;g.beginPath();g.arc(x,y,25,0,7);g.fill();g.fillStyle=`rgba(${cr|0},${cg|0},${cb},${.18*lit})`;g.beginPath();g.arc(x,y,14,0,7);g.fill();g.fillStyle=`rgba(${cr|0},${cg|0},${cb},${lit*f})`;g.beginPath();g.arc(x,y,6.4,0,7);g.fill()}
  const cx=60+46+145,cy=60+62+138;for(let i=0;i<72;i++){const u=i/72,[cr,cg,cb]=ledPal(u*2+t*.55),a=clamp(on*1.6-u)*(.35+.65*Math.max(0,Math.sin(u*12.566-t*4)));g.strokeStyle=`rgba(${cr|0},${cg|0},${cb},${a})`;for(const[w,k]of[[16,.16],[5,1]]){g.globalAlpha=k;g.lineWidth=w;g.beginPath();g.arc(cx,cy,105,u*6.283,u*6.283+.1);g.stroke()}g.globalAlpha=1}g.globalCompositeOperation='source-over'}

// sombra suave dos aparelhos nas cenas claras
const shade=(g,x,y,w,h,a,c='30,80,160')=>{if(a<=.01)return;g.save();g.translate(x,y);g.scale(w/2,h/2);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.55,`rgba(${c},${a*.55})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
/* ---------- marcos ---------- */
const K={click:C.para-.16,hit:C.tudo+.10,s3:C.novo-.22,s4:C.bymac-.34,s5:C.iphone-.24,s6:C.tudo2-.24,s7:C.com-.22,s8:C.o-.20,pop:C.site-.06,s9:C.clica-.30,clk:C.clica+.24,logo:C.logo};
window.K=K;window.CUES=C;
const whip=bezier(.7,0,.12,1);
const word5=(o,i,t,out,ox,oy,dk)=>{for(const[s,fr]of[[o.b,0],[o.f,1]]){const on=t>o.c-.25&&t<out+.35;s.el.style.display=on?'flex':'none';if(!on)continue;
  s.el.style.transform=`translate(${540-s.tw/2+ox}px,${960+oy-s.h/2}px)`;const l=s.W[0].l,n=l.length;
  l.forEach((e,j)=>{const p=t-(o.c-.2)-j*.028,sp=spring(p,2.2,.5),a=outExpo(clamp(p/.5)),st=e.style;st.opacity=p<=0?0:clamp(p/.08);const w=squash(wobble(p,2.8,6)*.3);st.transform=`translate(0,${(1-sp)*260}px) rotate(${(1-sp)*(j%2?9:-9)}deg) scale(${w[0]},${w[1]})`;
    if(fr){st.color='transparent';st.webkitTextStroke=`2.500px ${dk?'rgba(200,230,255,.55)':'rgba(255,255,255,.75)'}`}else st.color=mix(AZ,dk?'#ffffff':INK,inOutSine(prog(p,.12,.35)))})}};

window.seek=(t,jx,jy)=>anima(tempo(t),jx,jy);
const anima=(t,jx=0,jy=0)=>{
  R.domElement.style.clipPath=t<K.hit-.36?'inset(0 0 957px 0)':'none';
  all.forEach(o=>o.visible=false);rings.forEach(o=>o.visible=false);fxb.clearRect(0,0,1080,1920);fxf.clearRect(0,0,1080,1920);
  let camS=1,camX=0,camY=0,camR=0,fl=0,flc='#fff';
  /* claro/escuro */
  const sw=(a,d=.16)=>inOutSine(prog(t,a,d));
  const e5=[K.s5,C.macbook-.24,C.ipad-.24,C.watch-.24,K.s6];
  let dk=sw(K.click+.04,.14);dk*=1-sw(e5[1]+.06)+sw(e5[2]+.06);dk-=sw(e5[3]+.06)-sw(K.s6+.05);dk-=sw(K.s7+.05)*(1-sw(K.s9+.02,.2));dk=clamp(dk);
  const px=keys(t,[[0,[0,0]],[K.click,[.05,.03]],[K.click+.5,[.08,-.30],snap],[K.s3-.1,[.11,-.27]],[K.s3+.5,[.45,.10],snap],[K.s4,[.50,.12]],[K.s4+.6,[.75,-.22],snap],[e5[0],[.80,-.20]],[e5[0]+.5,[.88,.34],whip],[e5[1],[.90,.32]],[e5[1]+.5,[1.55,.30],whip],[e5[2],[1.57,.28]],[e5[2]+.5,[1.60,-.30],whip],[e5[3],[1.62,-.28]],[e5[3]+.5,[2.25,-.26],whip],[K.s6,[2.27,-.24]],[K.s6+.7,[2.35,.12],whip],[K.s7,[2.42,.14]],[K.s7+.6,[2.95,-.18],whip],[K.s8,[3.0,-.16]],[K.s8+.7,[3.2,.22],whip],[K.s9,[3.22,.24]],[K.s9+.6,[3.5,-.12],whip],[DUR,[3.62,-.08]]]);
  const glow=.25*dk+pulse(t-K.hit,.03,.5)*.9+pulse(t-K.logo-.1,.05,.9)*1.1+(t>K.s4&&t<K.s5?.55:0)*sw(K.s4)+(t>K.s6&&t<K.s7?.6*sw(K.s6):0)+(t>K.s9&&t<K.logo?.5*sw(K.s9+.1,.4):0)+(t>K.logo?.5:0);
  bg.draw({t:t*1.1,dk,off:px,rot:.12*Math.sin(t*.3)+t*.02,zoom:1+.06*Math.sin(t*.5),glow});
  dust(fxb,t,dk,.9*dk);

  /* 1. gancho: barra de busca */
  if(vis(s1,t<K.click+.4)){
    const z=keys(t,[[0,1.2],[C.iphone0+.1,1,snap],[K.click-.1,1.02]]),ex=prog(t,K.click,.22),an=pulse(t-K.click+.08,.08,.18);
    s1.style.transform=`translate(${keys(t,[[0,118],[C.iphone0+.1,0,snap]])}px,0) scale(${z*(1-an*.05)})`;s1.style.opacity=1-inCubic(ex);
    s1w.forEach(({e,c},i)=>{const p=i?t-c+.08:t+.3,sp=spring(p,2.4,.55),a=outExpo(clamp(p/.45));e.style.opacity=p<=0?0:clamp(p/.08);e.style.transform=`translateY(${(1-sp)*46}px) scale(${lerp(1.2,1,a)})`;e.style.filter=a<.97?`blur(${(1-a)*9}px)`:'none';e.style.color=mix('#2f8df0',INK,prog(p,.1,.4))});
    let cx=0;s1w.forEach(({e,c},i)=>{const v=i?snap(prog(t,c-.1,.3)):1;cx=lerp(cx,e.offsetLeft+e.offsetWidth+8,v)});s1c.style.left=cx+'px';s1c.style.opacity=Math.sin(t*11)>-.3?1:.1;
    const enter=spring(t+.22,1.9,.55);s1p.style.transform=`scale(${squash(wobble(t+.1,2.4,5)*.10)[0]},${squash(wobble(t+.1,2.4,5)*.10)[1]}) translateY(${(1-enter)*60}px)`;
    const cl=t-K.click,dn=pulse(cl+.10,.09,.13);
    const bs=squash(-.18*dn);s1b.style.transform=`scale(${bs[0]*(1-.10*dn)},${bs[1]*(1-.10*dn)})`;
    const cxx=t=>keys(t,[[.15,430],[C.iphone0+.12,560,inOutCubic],[K.click-.14,868,swift]]),cyy=t=>keys(t,[[.15,1180],[C.iphone0+.12,1090,inOutCubic],[K.click-.14,955,swift]]);
    const vx=vel(cxx,t),vy=vel(cyy,t);s1a.style.transform=`translate(${cxx(t)}px,${cyy(t)}px) rotate(${clamp(vx*.006,-18,18)}deg) scale(${(1-.20*dn)},${(1-.14*dn)*(1+Math.abs(vy)*.00005)})`;s1a.style.opacity=clamp((t-.12)/.12);
  }
  if(t>=K.click-.02&&t<K.click+.34){vis(burst,1);const p=inOutCubic(prog(t,K.click,.26));burst.style.transform=`translate(${840}px,${863}px) scale(${.6+p*24})`;burst.style.opacity=(1-sw(K.click+.14,.16))}else vis(burst,0);
  shock(fxf,t-K.click,940,963,420,'63,169,245',1);

  /* iPhone: nasce atras da barra, dispara para cima, cai e aterrissa, vira produto na cena 3 */
  if(t<K.s4+.4){
    const up=C.iphone0-.16;
    if(t<K.hit-.36){const y=t=>lerp(165,-268,spring(t-up,1.7,.5))+26*Math.sin(t*2.6)*(1-prog(t,up,.2))-1700*inBack(prog(t,K.click-.02,.30),1.9),v=vel(y,t);
      put(ph1,{y:y(t),x:0,k:5.6,ry:Math.PI-.38+.2*Math.sin(t*1.1)+spring(t-up,1.2,.6)*Math.PI*2,rx:.06,rz:.07*Math.sin(t*1.6)-.05,s:clamp(-v*.00009,-.2,.35)-.10*pulse(t-K.click+.12,.1,.12)})}
    else if(t<K.s3){const p=prog(t,K.hit-.30,.30),y=lerp(-1700,-255,p**1.7),h=t-K.hit;
      put(ph1,{y:h<0?y:-255+outBack(clamp(h/.3),1)*0+(-60*Math.max(0,Math.sin(clamp(h/.34)*Math.PI))*(h<.34?1:0)),k:5.15,ry:Math.PI-.30+(1-outCubic(prog(t,K.hit-.30,.62)))*-7.2+.05*Math.max(0,h),rz:.05+wobble(h,3.2,6)*.10,rx:.05+wobble(h,2.7,6)*.10,s:h<0?.28*p:-.40*Math.exp(-13*h)*Math.cos(h*30)})}
    else{const a=spring(t-K.s3,1.7,.6),sm=t-C.semi+.10,fp=whip(clamp(sm/.52)),ex=prog(t,K.s4-.02,.32),y=t=>-1650*inBack(prog(t,K.s4-.02,.32),1.6),o={y:lerp(-255,-150,a)+y(t)+8*Math.sin(t*2.2),k:lerp(5.15,6.15,a),rx:.05,rz:lerp(.05,-.06,a)+.05*Math.sin(fp*Math.PI),ry:Math.PI-.30+lerp(0,.62,a)*(1-fp)+fp*(Math.PI*2-.12)+.12*(t-K.s3)*.6,s:(1-Math.abs(fp*2-1))*.14+wobble(sm-.42,3.4,7)*.16-wobble(t-K.s3,2.6,6)*.10+.4*ex};put(fp<.5?ph1:ph2,o)}
  }
  /* 2. para tudo! */
  for(const[s,c,j]of[[s2a,C.para,0],[s2b,C.tudo,1]]){const on=t>c-.08&&t<K.s3+.4;s.el.style.display=on?'flex':'none';if(!on)continue;
    const ex=prog(t,K.s3-.06+j*.04,.3),hit=t-K.hit,press=j?0:(hit<0?0:Math.exp(-11*hit)*Math.cos(hit*26));
    s.el.style.transform=`translate(${540-s.tw/2}px,${960+s.y-s.h/2+(j?16:20)*press+1300*inBack(ex,1.4)}px)`;
    s.W[0].l.forEach((e,i)=>{const m=(s.W[0].l.length-1)/2,p=t-c+.07-i*.018,a=outExpo(clamp(p/.34)),dd=hit-Math.abs(i-m)*.035,sq=squash(-.42*press-wobble(p-.05,4,9)*.30-(j?wobble(dd,3.6,7)*.20:0));e.style.opacity=clamp(p/.05);e.style.filter=a<.96?`blur(${(1-a)*18}px)`:'none';
      e.style.transform=`translateY(${(j?-60:-24)*Math.max(0,wobble(dd,2.4,5))}px) scale(${sq[0]*lerp(2.4,1,a)},${sq[1]*lerp(2.4,1,a)}) rotate(${wobble(dd,3,6)*(i-m)*3}deg)`;e.style.color=j?'#5DB8FF':'#fff'})}
  if(t>K.hit-.02&&t<K.s3+.2){const h=t-K.hit;shock(fxb,h,540,1108,620);shock(fxb,h-.06,540,1108,900,'63,169,245');burstP(fxb,h,540,1100,64,1500,10);const q=wobble(h,9,8);camY+=q*26;camX+=wobble(h,7,8)*12;camR+=wobble(h,6,8)*.7;fl+=.55*Math.exp(-14*Math.max(0,h))*(h>0?1:0)}

  /* 3. novo ou seminovo */
  {const o1=C.semi-.16,o2=K.s4-.04;
   txtIn(s3a,t,o1,{alt:1,dx:0});txtIn(s3af,t,o1,{alt:1,dx:0});txtIn(s3b,t,o2,{alt:1,dx:0});txtIn(s3bf,t,o2,{alt:1,dx:0});outl(s3af);outl(s3bf);
   if(vis(s3p,t>K.s3&&t<K.s4+.35)){const e=spring(t-K.s3-.08,2,.5),ex=inBack(prog(t,K.s4+.02,.28)),kp=t=>whip(prog(t,C.semi-.16,.42)),k=kp(t),v=vel(kp,t),w=wobble(t-K.s3-.1,2.6,5)*.16+wobble(t-C.semi-.16,3.4,7)*.10,q=squash(-w);
     s3p.style.transform=`translateY(${(1-e)*420+ex*700}px) scale(${q[0]},${q[1]})`;const str=clamp(Math.abs(v)*.10,0,.55);
     s3k.style.transform=`translateX(${18+k*524}px) scale(${1+str},${1-str*.42})`;s3i1.style.opacity=1-sw(C.semi-.02,.12);s3i2.style.opacity=sw(C.semi-.02,.12);s3i1.style.transform=`rotate(${k*200}deg)`;s3i2.style.transform=`rotate(${(1-k)*-260}deg)`;
     s3l1.style.transform=`translateX(${-k*330}px)`;s3l1.style.opacity=1-k*1.3;s3l1.style.filter=k>.03?`blur(${k*10}px)`:'none';s3l2.style.transform=`translateX(${(1-k)*330}px)`;s3l2.style.opacity=clamp(k*1.4-.3);s3l2.style.filter=k<.97?`blur(${(1-k)*10}px)`:'none'}
   }

  /* 4. ByMac Alphaville */
  if(vis(s4,t>K.s4&&t<K.s5+.4)){const p=t-K.s4,a=outExpo(clamp(p/.75)),tl=spring(t-C.tem+.12,1.5,.55),ex=whip(prog(t,K.s5,.42));
    const z=lerp(2.5,1,a)*(1+.02*p)*lerp(1,.93,tl);led.style.transform=`translate(0,${lerp(0,60,tl)-1500*ex}px) rotateX(${lerp(24,0,a)+8*Math.sin(p*1.6)*tl*.5}deg) rotateY(${lerp(-38,0,a)+lerp(0,-13,tl)*Math.cos(p*.9)}deg) rotateZ(${lerp(-9,0,a)+lerp(0,-2.500,tl)}deg) scale(${z})`;led.style.opacity=clamp(p/.10);led.style.filter=a<.95?`blur(${(1-a)*14}px)`:'none';
    drawLed(t,outCubic(prog(p,.02,.55)));const d=inOutCubic(prog(p,.12,.5));ledPath.style.strokeDasharray=1;ledPath.style.strokeDashoffset=1-d;ledPath.style.fillOpacity=prog(p,.45,.25);ledM.style.transform=`scale(${squash(wobble(p-.5,3,7)*.2).join()})`;
    s4L.forEach(({e,c})=>{const q=t-c+.06,s=spring(q,2.6,.55);e.style.opacity=clamp(q/.09);e.style.color=mix('#3FA9F5','#ffffff',prog(q,.08,.3));e.style.transform=`translateY(${(1-s)*34}px) scale(${lerp(1.5,1,outExpo(clamp(q/.4)))})`;e.style.filter=q<.18?`blur(${(1-clamp(q/.18))*8}px)`:'none'})}
  txtIn(s4t,t,K.s5-.02,{y:-10});
  s4c.forEach((e,i)=>{const p=t-C.dois-.02-i*.10,ex=whip(prog(t,K.s5+i*.03,.36));if(!vis(e,p>0&&ex<1))return;const s=spring(p,2.5,.42),q=squash(wobble(p,3.2,6)*.35);e.style.transform=`translate(${(i?556:250)}px,${1330+(1-s)*180-1400*ex}px) scale(${q[0]*s},${q[1]*s})`;e.style.transformOrigin='50% 100%'});
  if(t>K.s4-.02&&t<K.s4+.5)fl+=.30*Math.exp(-12*(t-K.s4+.02));

  /* 5. vitrine: cada aparelho entra com mola, estica na velocidade e sai puxando o proximo */
  {const seg=i=>{const a=e5[i],b=e5[i+1];return{inn:t=>1-spring(t-a,1.75,.62),out:t=>whip(prog(t,b-.02,.44)),on:t>a&&t<b+.44,p:t-a}};
   const dirI=[[0,1500],[1300,0],[0,1500],[1300,0]],dirO=[[-1300,0],[0,-1600],[-1300,0],[0,0]];
   const pos=i=>{const s=seg(i),f=t=>[dirI[i][0]*s.inn(t)+dirO[i][0]*s.out(t),dirI[i][1]*s.inn(t)+dirO[i][1]*s.out(t)],[x,y]=f(t),h=1/120,[x1,y1]=f(t+h),[x0,y0]=f(t-h),vx=(x1-x0)/(2*h),vy=(y1-y0)/(2*h);return{...s,x,y,vx,vy,st:clamp(Math.abs(vy)*.00007,0,.30)-clamp(Math.abs(vx)*.00004,0,.18)}};
   show.forEach((o,i)=>{const s=seg(i),ox=dirO[i][0]*s.out(t)*.75,oy=dirO[i][1]*s.out(t)*.75-(i==3?0:0);word5(o,i,t,e5[i+1]+(i==3?-.12:.1),ox,oy-60,i%2==0);if(i==3&&t>e5[4]-.05){const q=prog(t,e5[4]-.05,.22);for(const z of[o.b,o.f]){z.el.style.opacity=1-q;z.el.style.filter=`blur(${q*20}px)`}}else for(const z of[o.b,o.f]){z.el.style.opacity=1;z.el.style.filter='none'}});
   let s=pos(0);if(s.on){const f=spring(t-e5[0]-.16,1.6,.5);put(ph1,{x:s.x-150*f,y:s.y-60,k:6,ry:Math.PI-.42*f+s.inn(t)*2.4,rz:.13*f+s.vx*.00005,rx:.06,s:s.st,z:60});put(ph2,{x:s.x*1.05+165*f,y:s.y-30,k:5.8,ry:-.42*f-s.inn(t)*2,rz:-.10*f+s.vx*.00007,rx:.04,s:s.st,z:-120})}
   s=pos(1);if(s.on){const op=spring(t-e5[1]-.14,1.35,.55);mbI.userData.open(lerp(4,109,op));shade(fxb,540+s.x,1290+s.y,1250,240,.42*(1-dk));put(mb,{x:s.x,y:s.y+110,k:2.78,rx:.36+.10*(1-op),ry:-.42+.34*prog(s.p,0,1.3)+s.inn(t)*1.1,rz:s.vx*-.00004,s:s.st-wobble(t-e5[1]-.32,3,7)*.06})}
   s=pos(2);if(s.on){const q=spring(t-e5[2]-.18,1.7,.5),tap=pulse(t-C.ipad-.24,.07,.2);put(ip,{x:s.x-40,y:s.y-60,k:3.55,rx:-.10+tap*.06,ry:.42-.30*prog(s.p,0,1.2)+s.inn(t)*1.8,rz:-.07,s:s.st-.05*tap});put(pen,{x:s.x*1.12+lerp(700,330,q),y:s.y+lerp(-900,-30,q)+tap*26,z:220,k:3.6,rz:-.42-(1-q)*2.2,rx:.35,s:-.06*tap})}
   s=pos(3);if(s.on&&t<K.s6+.02){shade(fxb,570+s.x,960+s.y,980,1200,.34*(1-dk));put(wt,{x:s.x,y:s.y-60,k:14.5,ry:-.55+.42*prog(s.p,0,1.2)+s.inn(t)*4.4,rx:.16,rz:-.07+s.vx*.00006,s:s.st+wobble(s.p-.3,3,6)*.08})}
   if(vis(s5p,t>K.s5+.1&&t<K.s6+.35)){const e=spring(t-K.s5-.12,2,.48),ex=inBack(prog(t,K.s6-.04,.3));let w=wobble(t-K.s5-.14,2.6,5)*.18,ro=0;for(let i=1;i<4;i++){w+=wobble(t-e5[i]-.10,3.2,6)*.13;ro+=swift(prog(t,e5[i],.45))*360}const q=squash(-w);s5p.style.transform=`translateY(${(1-e)*460+ex*600}px) scale(${q[0]},${q[1]})`;s5k.style.transform=`rotate(${ro}deg)`}
  }

  /* 6. universo */
  if(t>K.s6-.02&&t<K.s7+.45){const p=t-K.s6,o=spring(p,1.25,.62),ex=whip(prog(t,K.s7,.44)),cy=45+1500*ex*-1,m=spring(p-.06,1.8,.45),ti=.40;
    put(mn,{y:cy-45,k:3.7*m*(1+.02*Math.sin(t*3)),ry:lerp(-5,-.12,outCubic(prog(p,0,.9)))+.45*Math.sin(p*1.5),rx:.08,s:wobble(p-.1,2.6,6)*.3});
    const it=[[wt,4.2,.2,0],[ph1,1.75,Math.PI-.4,.1],[mb,.80,-.35,0],[ip,1.02,.35,-.08],[ap,3.1,-.3,0],[hp,1.95,.1,0]];mbI.userData.open(108);
    it.forEach(([g,k,ry,rz],i)=>{const th=Math.PI/2+i/6*Math.PI*2+p*1.15+(1-o)*-2.6,r=lerp(0,350,o)*(1+.03*Math.sin(t*2+i)),kk=i==0?lerp(14.5,k,outExpo(clamp(p/.55))):k*spring(p-.04-i*.035,1.9,.55);if(kk<.05)return;put(g,{x:Math.cos(th)*r,z:Math.sin(th)*r*.95,y:cy+Math.sin(th)*r*ti-(i==0?50*(1-o):0)+14*Math.sin(t*2.4+i*1.7),k:kk,ry:ry+.5*Math.sin(p*1.3+i),rx:g===mb?.35:g===hp?.4:.12,rz:rz+.06*Math.sin(t*2+i),s:.22*(1-clamp(p/.4))})});
    rings.forEach((r,i)=>{r.visible=true;const q=spring(p-.08-i*.08,1.4,.6);r.position.set(0,-cy,0);r.scale.setScalar(Math.max(.001,q));r.rotation.set(Math.PI/2-ti+.02,i*.12,0);r.material.opacity=[.55,.25][i]*clamp(p/.2)});
    burstP(fxb,p-.04,540,950,70,1700,50,1.1,0);shock(fxb,p-.02,540,950,760,'63,169,245',.5)}
  txtIn(s6a,t,K.s7-.10);txtIn(s6b,t,K.s7-.08,{alt:-1});txtIn(s6c,t,K.s7-.05);

  /* 7-8. perfil da loja no celular (as duas fotos enviadas) */
  const PH={x:0,y:0,k:7};
  if(t>K.s7&&t<K.s9+.6){const e=spring(t-K.s7,1.5,.62),q8=whip(prog(t,K.s8,.8)),zm=whip(prog(t,K.pop-.42,.62)),ex=inBack(prog(t,K.s9-.05,.42),1.3);
    const sc=t=>lerp(lerp(560,1010,inOutSine(prog(t,K.s7+.1,K.s8-K.s7))),0,inOutQuint(prog(t,K.s8-.04,.85)));drawPerfil(sc(t));
    const f=t=>lerp(1700,0,spring(t-K.s7,1.5,.62)),v=vel(f,t);
    PH.k=lerp(lerp(6.9,8.3,q8),11.2,zm);PH.x=lerp(30,0,q8);PH.y=lerp(110,285,q8);const link=26.3*PH.k;PH.y=lerp(PH.y,150+26.3*11.2,zm)+f(t)+1900*ex;
    shade(fxb,560+PH.x,1000+PH.y,PH.k*118,PH.k*192,.40*(1-dk));put(phP,{x:PH.x+lerp(0,11*11.2*.2,zm),y:PH.y,k:PH.k,ry:lerp(-.50+.16*prog(t,K.s7,1.8),0,q8)+(1-e)*-1.3,rx:lerp(.14,0,q8),rz:lerp(.12,0,q8)+(1-e)*.3,s:clamp(Math.abs(v)*.00006,0,.28)+wobble(t-K.s8-.45,2.8,7)*.05});PH.x+=lerp(0,11*11.2*.2,zm);
    TILE.forEach((o,i)=>{const p=t-(C.atend+.02+i*.16),x8=inBack(prog(t,K.s8-.06+i*.04,.34),1.5);if(!vis(o.e,p>0&&x8<1))return;const s=spring(p,1.9,.45),q=squash(wobble(p,2.8,6)*.3),fl=Math.sin(t*1.7+i*2)*9;const sx=Math.sign(o.x);o.e.style.transform=`translate(${540+lerp(0,o.x,s)-o.w/2+sx*900*x8}px,${960+lerp(60,o.y,s)-o.h/2+fl}px) rotate(${o.ro*s+(1-s)*-30*sx+sx*24*x8}deg) scale(${q[0]*s},${q[1]*s})`})}
  else TILE.forEach(o=>vis(o.e,0));
  txtIn(s7a,t,C.feito-.16,{col:INK,acc:'#2f8df0'});txtIn(s7b,t,C.feito-.13,{col:INK,itc:'#1d74e0',acc:'#7CC8FF',alt:-1});txtIn(s7c,t,K.s8-.22,{col:INK,itc:'#1d74e0',acc:'#2f8df0'});
  if(vis(s7p,t>K.s7+.2&&t<K.s8+.35)){const e=spring(t-K.s7-.25,2,.46),ex=inBack(prog(t,K.s8-.03,.3)),q=squash(-wobble(t-K.s7-.27,2.6,5)*.2),h=Math.abs(Math.sin(clamp((t-C.voce)/.5)*Math.PI*2))*Math.exp(-3*Math.max(0,t-C.voce));s7p.style.transform=`translateY(${(1-e)*460+ex*600}px) scale(${q[0]},${q[1]})`;s7k.firstChild.style.transform=`translateY(${-22*h}px) scale(${1+.08*h},${1-.0*h})`}
  txtIn(s8a,t,C.e-.20,{col:INK,acc:'#2f8df0'});txtIn(s8b,t,C.e-.18,{col:INK,itc:'#1d74e0',acc:'#7CC8FF',alt:-1});txtIn(s8c,t,K.s9-.02,{col:INK,itc:'#1d74e0',acc:'#2f8df0'});
  // destaque no link + cursor 3D
  const lk=[540+PH.x-10.9*PH.k,960+PH.y-26.3*PH.k];
  if(vis(ring8,t>C.bio-.10&&t<K.pop+.12)){const p=t-C.bio+.10,s=spring(p,2.4,.42),w=43*PH.k,h=6.4*PH.k,q=squash(-wobble(p,3,7)*.3);ring8.style.width=w+'px';ring8.style.height=h+'px';ring8.style.transform=`translate(${lk[0]-w/2}px,${lk[1]-h/2}px) scale(${q[0]*lerp(1.7,1,s)},${q[1]*lerp(1.7,1,s)})`;ring8.style.opacity=clamp(p/.08)*(1-prog(t,K.pop-.02,.12))}
  shock(fxf,t-C.bio-.02,lk[0],lk[1],360,'63,169,245',.45);
  /* link salta do celular, vira o botao */
  const bY=keys(t,[[K.pop,lk[1]],[K.pop+.5,1130,snap]]);
  if(vis(url8,t>K.pop&&t<K.logo+.05)){const p=t-K.pop,s=spring(p,2,.42),mo=whip(prog(t,K.s9-.02,.5)),dn=pulse(t-K.clk+.09,.09,.15),im=inCubic(prog(t,K.logo-.16,.18)),w=lerp(860,760,mo),h=lerp(170,190,mo);
    const q=squash(wobble(p,2.7,5.5)*.34-wobble(t-K.s9-.25,3,7)*.14-.20*dn+wobble(t-K.clk-.02,3.4,7)*.22);
    url8.style.width=w+'px';url8.style.height=h+'px';url8.style.transform=`translate(${540-w/2}px,${bY-h/2+lerp(0,-10,mo)}px) scale(${q[0]*lerp(.35,1,s)*(1-im*.94)},${q[1]*lerp(.35,1,s)*(1-im*.94)})`;url8.style.opacity=clamp(p/.06);
    url8.style.boxShadow=`0 ${30+20*mo}px 80px rgba(40,130,240,${lerp(.35,.6,mo)}),0 0 ${70*mo}px rgba(63,169,245,${.6*mo})`;
    url8b.style.opacity=mo;url8t.style.transform=`translate(${182-mo*300}px,${50}px)`;url8t.style.opacity=1-mo*1.4;url8g.style.transform=`translate(${58}px,${43}px) rotate(${p*70}deg) scale(${1-mo})`;url8c.style.transform=`translate(${w/2-url8c.offsetWidth/2+(1-mo)*320}px,${56}px)`;url8c.style.opacity=clamp(mo*1.5-.5);
    burstP(fxf,p,lk[0],lk[1],36,900,90,.8,500)}
  if(t>C.contato-.1&&t<K.logo+.2){const X=t=>keys(t,[[C.contato-.1,760],[C.bio+.10,lk[0]-540+15*PH.k,swift],[K.pop-.16,lk[0]-540+15*PH.k],[K.pop+.5,420,snap],[K.s9+.1,430],[K.clk-.08,215,swift],[K.logo-.12,225],[K.logo+.15,900,inCubic]]),Y=t=>keys(t,[[C.contato-.1,900],[C.bio+.10,lk[1]-960+2.2*PH.k,swift],[K.pop-.16,lk[1]-960+2.2*PH.k],[K.pop+.5,300,snap],[K.s9+.1,420],[K.clk-.08,185,swift],[K.logo-.12,190],[K.logo+.15,900,inCubic]]);
    const vx=vel(X,t),vy=vel(Y,t),d1=pulse(t-C.bio-.14+.08,.08,.16),d2=pulse(t-K.clk+.08,.08,.16),dn=Math.max(d1,d2);put(cu,{x:X(t),y:Y(t),z:260,k:2.35*(1-.12*dn),ry:-.35+clamp(vx*.0003,-.8,.8),rx:-.15-dn*.5,rz:.10-clamp(vx*.00022,-.6,.6),s:clamp(Math.abs(vy)*.00008,0,.3)-.22*dn})}

  /* 9. chamada final e logo */
  txtIn(s9a,t,K.logo-.24,{});txtIn(s9b,t,K.logo-.22,{alt:-1});txtIn(s9d,t,K.logo-.20,{});
  shock(fxf,t-K.clk,540,1120,620,'120,200,255',.5);burstP(fxf,t-K.clk,540,1120,46,1300,130,.9,900);
  if(t>K.clk){camY+=wobble(t-K.clk,8,9)*12}
  const L=t-K.logo;
  if(vis(lg,L>-.02)){const s=spring(L,1.7,.5),q=squash(wobble(L,2.6,5)*.28);lg.style.transform=`translate(${540-320}px,${960-440-266}px) scale(${q[0]*lerp(.2,1,s)*(1+.012*L)},${q[1]*lerp(.2,1,s)*(1+.012*L)})`;lg.style.opacity=clamp((L+.02)/.05);
    lgM.style.transformOrigin='135.500px 114.300px';lgM.style.transform=`scale(${1+wobble(L-.12,3,6)*.12})`;const ln=snap(prog(L,.12,.5));lgL.setAttribute('width',156.6*ln);lgL.setAttribute('x',57.6+78.3*(1-ln));
    lgT.forEach((e,i)=>{const p=L-.20-i*.05,v=spring(p,2.4,.5);e.style.opacity=clamp(p/.07);e.style.transform=`translateY(${(1-v)*22}px)`});const p=L-.50,v=snap(clamp(p/.5));lgA.style.opacity=clamp(p/.12);lgA.style.transform=`translateX(${(1-v)*26}px)`}
  s9c.forEach((e,i)=>{const p=L-.42-i*.12,s=spring(p,2.2,.45);if(!vis(e,p>0))return;const w=e.offsetWidth,q=squash(wobble(p,3,6)*.3);e.style.transform=`translate(${540-w/2}px,${948+i*112+(1-s)*160}px) scale(${q[0]*s},${q[1]*s})`});
  if(L>.05){burstP(fxb,L,540,700,80,1900,200,1.3,300);shock(fxb,L,540,700,900,'120,200,255',.6);fl+=.6*Math.exp(-11*L);
    const lin=[[ip,-255,590,2.7,.30,-.05,0],[ph1,60,615,4.6,Math.PI-.30,.05,.07],[wt,350,660,7,-.45,0,.14]];
    lin.forEach(([g,x,y,k,ry,rz,d])=>{const p=L-.30-d,s=spring(p,1.45,.58),f=t=>lerp(1000,0,spring(t-K.logo-.30-d,1.45,.58)),v=vel(f,t);if(p<0)return;put(g,{x:x*(1+.10*(1-s)),y:y+lerp(1000,0,s)+7*Math.sin(t*1.8+d*30),k,ry:ry+(1-s)*1.4+.10*Math.sin(t*1.1+d*9),rx:.06,rz,z:g===ph1?160:0,s:clamp(Math.abs(v)*.00007,0,.25)+wobble(p-.35,2.6,6)*.07})})}

  /* camera, flash e 3D */
  camS+=.012*Math.sin(t*.9)+pulse(t-K.hit,.03,.25)*.035+pulse(t-K.logo,.03,.4)*.03+Math.abs(camR)*.01;
  $('#cam').style.transform=`translate(${camX}px,${camY}px) scale(${camS+.012+Math.abs(camY)/900}) rotate(${camR}deg)`;
  const F=$('#flash');F.style.opacity=clamp(fl,0,.85);F.style.background='#5fb8ff';
  setEnv(dk>.5?envD:envL);{const m=cu.children[0].userData.mat;m.envMapIntensity=lerp(.22,1.3,dk);m.color.set(dk>.5?0x3aa6ff:0x0f6fe0);m.emissiveIntensity=lerp(.75,.35,dk)}cam.setViewOffset(1080,1920,jx,jy,1080,1920);R.render(S,cam)};
seek(0);window.ready=1;
