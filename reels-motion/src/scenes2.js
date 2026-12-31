import {THREE,W,H,D,bg,cam2d,px,Sprite,Text,drawSprite,FONT} from './engine.js';
import {E,an,kf,clamp,lerp,prog,spring,wob,wob0,wobs,rnd,mix3,hex,bez} from './util.js';
import {Ball,Phone,Eye,Burst,Ribbon,LogoMark,PLAY,LO,Can,cursor,heart,world,matBlue,matWhite,phys,PW,PH} from './assets3d.js';
import {L2,L3} from './scenes1.js';import * as U from './ui.js';import {S,T,DUR} from './time.js';import {LOGO,imgSprite} from './engine.js';import LG from './logo.json';import LT from './letras.json';
const INK='#0b1424',SKY='#4db4ff',BL='#1b62ff',ink=hex(INK),wht=[1,1,1];
const jump=(k,a,b,h)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)-h*4*k*(1-k)];
const land=(t,t0,amp)=>{const u=t-t0;return u<0?1:u<.06?lerp(1.2,1-amp,u/.06):1-amp*wob0(t,t0+.06,5.5,10)};
// ================= 4a · CURVAS =================
const cv=bez(.62,0,.12,1);
export function s4a(){const b=bg({}),tx=L2(),d2=L2(),d3=L3('light',.95),top=L2();
  const a=new Text('Eu transformo',{size:130,color:INK,accent:BL}),c=new Text('ideias',{size:236,serif:true,color:BL,accent:BL}),em=new Text('em',{size:150,color:INK,accent:BL}),d=new Text('animação',{size:222,weight:760,color:BL,accent:BL});
  tx.scene.add(a,c,em,d);
  const g=new THREE.Group(),g3=new THREE.Group();d2.scene.add(g);d3.scene.add(g3);const pn=U.graphPanel();g.add(pn);
  const CX=540,CY=1000,x0=CX-360,x1=CX+360,yb=CY+212,yt=CY-150;const at=u=>[lerp(x0,x1,u),lerp(yb,yt,cv(u))];
  const pts=[...Array(141)].map((_,i)=>at(i/140));const base=new Ribbon(pts,5,'#c4d6f2',{order:2000}),cur=new Ribbon(pts,10,'#1b62ff',{order:2001});g.add(base,cur);
  const h1=new Ribbon([[x0,yb],[x0+300,yb]],3,'#7ea6e8',{order:2002}),h2=new Ribbon([[x1,yt],[x1-420,yt]],3,'#7ea6e8',{order:2002});g.add(h1,h2);
  const k1=U.diamond(26,'#fff','#1b62ff'),k2=U.diamond(26,'#fff','#1b62ff'),e1=U.disc(13,'#fff','#1b62ff'),e2=U.disc(13,'#fff','#1b62ff');[k1,k2,e1,e2].forEach((s,i)=>{s.renderOrder=2010+i;g.add(s)});
  const gh=[...Array(9)].map((_,i)=>{const s=U.disc(50,'rgba(27,98,255,.30)','rgba(27,98,255,.65)');s.renderOrder=2020+i;g.add(s);return s});
  const tl=U.timeline();tl.renderOrder=0;top.scene.add(tl);const ph=U.bar(5,250,2,'#ff5a4d');const kd=[[230,54],[610,54],[170,124],[420,124],[640,124],[320,194],[650,194]].map(p=>{const s=U.diamond(19,'#fff');s.p=p;top.scene.add(s);return s});top.scene.add(ph);
  const pl=U.pill('Easy ease','mega',{h:88,fs:36});const ico=U.iconSprite('star',46,'#1b62ff',true);top.scene.add(pl,ico);
  const ball=new Ball();g3.add(ball);const sh=U.softShadow(760,150,'30,80,180',.4);
  return{on:[S[4],S[41]],layers:[b,tx,d2,d3,top],post:{glow:0},update(t){const t0=S[4];
    const out=E.in(prog(t,T.lanca,S[41]));const dk=E.soft(prog(t,S[41]-.15,S[41]));
    b.o={time:t*.7,light:1,seed:5.2,vig:.10,fill:t<t0+.3?[.953,.973,1]:[.03,.20,.80],fillk:t<t0+.3?1-prog(t,t0,t0+.3):dk};
    const LX=540-d.width/2,e4={t1:T.lanca+.02,out:.22,so:.006};
    a.std(t,LX+a.width/2+2,232,{t0:T.eu-.12,d:.5,st:.016,dy:80,...e4});
    c.std(t,LX+c.width/2-4,412,{t0:T.ideias-.08,d:.55,st:.026,dy:120,keep:1,...e4});em.std(t,LX+c.width+em.width/2+44,412,{t0:T.animacoes-.1,d:.4,st:.03,dy:60,...e4});
    d.std(t,540,602,{t0:T.animacoes+.02,d:.42,st:.028,dy:150,...e4,f:(i)=>{const q=wobs(t,T.animacoes+.14+i*.028,3.6,6.5);return{sy:1+.34*q,sx:1-.16*q,liq:1,y:-Math.abs(q)*22}}});
    // camera e paralaxe
    const inn=E.out(prog(t,t0+.02,t0+.85)),ry=lerp(.75,-.15,inn)+an(t,t0+.8,S[41],0,.24,E.lin),rx=lerp(-.35,.10,inn);
    for(const q of[g,g3]){const P=px(CX,CY);q.position.set(P.x+lerp(500,0,inn),P.y-lerp(900,60,inn)-out*1500,-60);q.rotation.set(rx-out*.6,ry,-.02);q.children.forEach(o=>{});}
    // filhos do painel em coordenadas relativas ao centro
    const rel=(s,x,y,z,o={})=>{s.set({...o});s.position.set(x-CX,CY-y,z)};rel(pn,CX,CY+10,0);
    for(const r of[base,cur,h1,h2])r.position.set(W/2-CX,CY-H/2,r===cur?6:4);
    const u=E.soft(prog(t,T.ideias-.05,T.lanca-.02))*1;base.trim(0,E.out(prog(t,t0+.35,t0+.95)));cur.trim(0,u);
    const hk=E.out(prog(t,t0+.5,t0+1.0));h1.trim(0,hk);h2.trim(0,hk);const kp=(s,x,y,d)=>rel(s,x,y,8,{s:spring(t,d,3,.45)});kp(k1,x0,yb,t0+.42);kp(k2,x1,yt,t0+.55);kp(e1,x0+300*hk,yb,t0+.6);kp(e2,x1-420*hk,yt,t0+.7);
    gh.forEach((s,i)=>{const v=(i+1)/10;const p=at(v);const o=clamp((u-v)*9)*(1-out);rel(s,p[0],p[1],5,{a:o*.85,s:.9})});
    const [bx,by]=at(u);const [ax,ay]=at(Math.min(1,u+.01));const sp=Math.hypot(ax-bx,ay-by)/7.2;
    const wb=E.out(prog(t,t0+.4,t0+.75));let r=52*wb,X=bx,Y=by-0,Z=60,st=1+clamp((sp-1)*.30,0,.5)*(u>0&&u<1),ang=Math.atan2(ax-bx,-(ay-by));
    // lancamento: arco ate o centro, a bola cresce e vira o olho (match cut)
    if(t>T.lanca-.16){const pr=E.soft(prog(t,T.lanca-.16,T.lanca)),k=prog(t,T.lanca,S[41]),e=E.inOut(k)*.4+k*.6;const wp=new THREE.Vector3(x1-CX,CY-yt,60);g3.updateMatrixWorld(true);g3.localToWorld(wp);const A=[wp.x+W/2,H/2-wp.y];const q=jump(e,A,[540,1080],260);X=q[0];Y=q[1]+pr*16*(1-k);r=lerp(52,300,E.in(k)*.5+k*.5);st=k<=0?1-.32*pr:1+.38*Math.sin(Math.PI*Math.min(1,k*1.0));ang=lerp(.5,2.6,k);if(k<=0)ang=0;d3.scene.attach(ball);ball.put({x:X,y:Y,z:lerp(wp.z,0,k),r,s:st,ang});}
    else{if(ball.parent!==g3)g3.add(ball);ball.put({x:0,y:0,r,s:st,ang});ball.position.set(X-CX,CY-Y,Z)}
    const ti=E.out(prog(t,t0+.22,t0+1.0));const TX=540+an(t,t0,S[41],36,-36,E.lin),TY=1500+lerp(620,0,ti)+E.in(prog(t,T.lanca+.03,S[41]+.04))*900,TZ=190;const tr={ry:ry*.75,rx:rx*.8};tl.set({x:TX,y:TY,z:TZ,s:.93,...tr});
    const on=(s,x,y,o)=>{const v=new THREE.Vector3((x-430)*.93,(135-y)*.93+5,2).applyEuler(new THREE.Euler(tr.rx,tr.ry,0));s.set({...tr,...o});s.position.set(TX-W/2+v.x,H/2-TY+v.y,TZ+v.z)};
    const hx=lerp(170,790,u*.93+.02);on(ph,hx,140,{a:ti});kd.forEach((s,i)=>on(s,s.p[0],s.p[1]+10,{s:clamp(ti*3-1)*(1+.9*Math.max(0,wob(t,T.ideias+(s.p[0]-170)/620*(T.lanca-T.ideias),2,8)))}));
    const pk=spring(t,t0+.75,2.6,.45),pe=E.in(prog(t,T.lanca,T.lanca+.2));const PX=300+an(t,t0,S[41],-20,24,E.lin),PY=1300;pl.set({x:PX+70,y:PY,z:260,s:pk*(1-pe),a:clamp(pk*3)});ico.set({x:PX+70+pl.ix*pk*(1-pe),y:PY,z:262,s:pk*(1-pe),r:t*1.2});
  }}}
// ================= 4b + 4c · OLHO E CRONOMETRO =================
export function s4b(){const b=bg({}),bk=L2(),d3=L3('dark',1.1),fr=L2();const CY=1080,R0=300;
  const a=new Text('que prende',{size:148}),c=new Text('o olhar',{size:300,serif:true,color:SKY}),a2=new Text('e conta a sua',{size:134}),c2=new Text('história',{size:300,serif:true,color:SKY}),d=new Text('em segundos',{size:148,weight:680});fr.scene.add(a,c,a2,c2,d);
  const eye=new Eye();d3.scene.add(eye);const mo=new Ball(matWhite());d3.scene.add(mo);const sh=new Burst(30,11,{R:620});bk.scene.add(sh);const sh2=new Burst(24,4,{R:520,tilt:.0});bk.scene.add(sh2);
  const tk=[...Array(60)].map((_,i)=>{const s=U.bar(i%5?7:11,i%5?34:58,4,'#fff',{mono:1});bk.scene.add(s);return s});
  // timecode com digitos em rolagem
  const dg=[...Array(4)].map(()=>[...Array(10)].map((_,n)=>{const s=new Text(String(n),{size:104,weight:660});fr.scene.add(s);return s}));const col=new Text(':',{size:104,weight:560});fr.scene.add(col);
  return{on:[S[41],S[5]],layers:[b,bk,d3,fr],post:{glow:.22},update(t){const t0=S[41];
    b.o={time:t*.8,light:0,seed:7.7,vig:.3,fill:[.03,.20,.80],fillk:1-E.soft(prog(t,t0,t0+.22))};const zm=an(t,t0,S[5],0,120,E.lin)+wob(t,t0+.02,7,9)*20;for(const l of[bk,d3,fr])l.cam.position.z=D-zm;
    a.std(t,540,330,{t0:T.prendem-.16,t1:T.pisca-.08,out:.18,so:.005,d:.45,st:.018,dy:90});c.std(t,540,590,{t0:T.olhar-.08,t1:T.pisca-.04,out:.2,so:.008,d:.55,st:.03,dy:130,keep:1,f:i=>({s:1+.1*wobs(t,T.olhar+i*.03,3,6)})});
    // olho
    const op=E.back(prog(t,T.prendem-.12,T.prendem+.26))*(1-E.in(prog(t,T.pisca-.06,T.pisca+.08)));const bl=t>T.trava-.16&&t<T.trava+.12?1-Math.sin(prog(t,T.trava-.16,T.trava+.10)*Math.PI)*.96:1;
    // o olhar persegue a bolinha branca num arco e trava em quem assiste
    const mk=prog(t,T.prendem-.02,T.trava-.04);const ma=lerp(-2.85,-.25,E.soft(mk));const mx=540+Math.cos(ma)*430,my=CY+Math.sin(ma)*430;mo.put({x:mx,y:my,z:240,r:34*E.out(prog(t,T.prendem-.06,T.prendem+.08))*(1-E.in(prog(t,T.trava-.1,T.trava+.02))),s:1+.35*Math.sin(mk*Math.PI),ang:ma+Math.PI});
    const lk=1-E.back(prog(t,T.trava-.08,T.trava+.18));const lx=clamp((mx-540)/430,-1,1)*.62*lk*prog(t,T.prendem-.05,T.prendem+.1),ly=(my-CY)/430*.42*lk*prog(t,T.prendem-.05,T.prendem+.1);
    const pp=.40+.16*spring(t,T.trava+.08,2.4,.4)+.03*Math.sin(t*5);
    const sm=E.inOut(prog(t,T.pisca+.02,T.pisca+.42));let r=lerp(R0,132,sm);let s=land(t,t0-.02,.2);s*=1-.3*Math.sin(prog(t,T.pisca-.02,T.pisca+.14)*Math.PI);
    // pulsa a cada segundo do cronometro
    const c0=T.pisca+.25,c1=T.segundos+.40;const u=E.soft(prog(t,c0,c1));for(let i=1;i<5;i++)s*=1+.09*wob(t,lerp(c0,c1,i/5),5,9);
    const end=E.in(prog(t,S[5]-.16,S[5]));r=lerp(r,64,end);eye.put({x:540,y:CY-sm*0,r,open:.70*op*bl,lx,ly,p:clamp(pp,.2,.66),s});eye.position.z=0;
    sh.at(t,t0-.02,540,CY);sh2.at(t,T.pisca+.06,540,CY);
    // cronometro: 60 tracos nascem em onda (overlap)
    tk.forEach((q,i)=>{const an0=i/60*Math.PI*2;const p=spring(t,T.pisca+.1+i*.006,2.4,.5);const lit=u*60>i?1:0;const lp=clamp(u*60-i);const rr=lerp(120,(i%5?300:290),p)-end*170+26*Math.max(0,1-Math.abs(u*60-i)/3)*(u<1?1:0);q.set({x:540+Math.sin(an0+end*1.4)*rr,y:CY-Math.cos(an0+end*1.4)*rr,r:an0+end*1.4,a:p>0?clamp(p*2)*(1-end):0,sy:1+.5*Math.max(0,1-Math.abs(u*60-i)/3)});q.tint(mix3([.20,.27,.38],[.36,.74,1],lit*clamp(lp*2)))});
    a2.std(t,540,330,{t0:T.contam-.04,t1:S[5]-.16,d:.45,st:.016,dy:90});c2.std(t,540,590,{t0:T.historia-.1,t1:S[5]-.14,d:.55,st:.026,dy:130,keep:1});d.std(t,540,1580,{t0:T.segundos-.1,t1:S[5]-.12,d:.45,st:.018,dy:80});
    const cs=Math.round(u*500),vis=clamp((t-T.pisca-.2)*6)*(1-end);const v=[0,Math.floor(cs/100),Math.floor(cs/10)%10,Math.floor(cs)%10];dg.forEach((col_,j)=>col_.forEach((o,n)=>{const on=v[j]==n;o.visible=on&&vis>0;if(on)o.place(540+[-118,-54,54,118][j],1760-40,()=>({a:vis,k:0,c:wht}))}));col.visible=vis>0;col.place(540,1710,()=>({a:vis}));
  }}}
// ================= 5 · LOGOS / ANUNCIOS / VIDEOS =================
export function s5(){const b=bg({}),bk=L2(),d3=L3('dark',1.1),fr=L2();const envD=d3.scene.environment;const lt=L3('light',1).scene.environment;
  const mkW=(s,size,c)=>{const f=new Text(s,{size,weight:720,color:c,accent:SKY}),o=new Text(s,{size,weight:720,color:'#ffffff',accent:'#bfe2ff',outline:2.6,matte:1});bk.scene.add(f);fr.scene.add(o);return[f,o]};
  const w1=mkW('Logos',340,'#ffffff'),w2=mkW('Anúncios',230,INK),w3=mkW('Vídeos',300,'#ffffff');
  const sh=U.softShadow(900,200,'20,60,150',.6);bk.scene.add(sh);const bu=new Burst(34,21,{R:560});bk.scene.add(bu);
  const M=new THREE.Group(),mk=new LogoMark();M.add(mk);d3.scene.add(M);
  const can=new Can(U.canLabel);d3.scene.add(can);const dr=[...Array(16)].map((_,i)=>{const q=new Ball(i%3?matBlue():matWhite());d3.scene.add(q);return q});
  const bd=U.badge();fr.scene.add(bd);
  const ph=new Phone({color:0x0f3fc4});d3.scene.add(ph);const rb=new Ball();d3.scene.add(rb);
  // conteudo do reel
  const vb=new Sprite(U.softShadow(4,4).u.map.value,1,1);vb.visible=false;const wall=drawSprite(580,1260,g=>{const q=g.createLinearGradient(0,0,0,1260);q.addColorStop(0,'#071f7a');q.addColorStop(.545,'#1a6bff');q.addColorStop(.555,'#0a37c0');q.addColorStop(1,'#041456');g.fillStyle=q;g.fillRect(0,0,580,1260);for(let i=0;i<3;i++){g.fillStyle=`rgba(120,190,255,${.10+i*.06})`;g.beginPath();g.arc(290,500,420-i*120,0,7);g.fill()}},{ss:1});
  const rs=U.softShadow(300,70,'0,6,40',.95),rui=U.reelUI(),rst=U.status(580,'#fff',null);const rw=new Text('sua marca',{size:92,weight:760});const rw2=new Text('em movimento',{size:92,serif:true,color:'#bfe4ff'});ph.ui.add(wall,rs,rw,rw2,rui,rst);const pgs=U.bar(524,5,3,'#fff',{});ph.ui.add(pgs);
  const hs=[...Array(12)].map((_,i)=>{const h=heart(i%3==1?matWhite():matBlue());d3.scene.add(h);return h});
  const pls=[['Identidade animada',1],['Campanhas que vendem',0],['Reels, stories e feed',1]].map(([s,dk])=>{const p=U.pill(s,1,{dark:!!dk,w:590,fs:37});fr.scene.add(p);return p});const ics=[U.iconSprite('star',50,BL,true),U.iconSprite('mega',50,BL),U.iconSprite('play',50,BL,true)];ics.forEach(i=>fr.scene.add(i));
  const A=S[5],B=S[51],C=S[52],Z=S[6];
  return{on:[A,Z],layers:[b,bk,d3,fr],ph,clear:[0,.1,.4],post:{f:t=>({glow:t<B||t>=C?.24:0})},update(t){
    const l1=E.soft(prog(t,B-.14,B+.10)),l2=E.soft(prog(t,C-.12,C+.10));const li=l1*(1-l2);const fk=Math.max(Math.sin(prog(t,B-.16,B+.16)*Math.PI),Math.sin(prog(t,C-.14,C+.16)*Math.PI),Math.sin(prog(t,Z-.14,Z+.14)*Math.PI))*.75;
    b.o={time:t*.8+(t>B?4:0)+(t>C?4:0),light:li,seed:t<B?2.2:t<C?6.1:8.4,vig:.25,fill:[.10,.56,1],fillk:fk,ox:an(t,A,Z,0,.12,E.lin)};
    d3.scene.environment=t>B-.02&&t<C-.02?lt:envD;d3.scene.environmentIntensity=t>B-.02&&t<C-.02?.95:1.1;
    const zm=t<B?an(t,A,B,0,150,E.lin):t<C?an(t,B,C,0,150,E.lin):an(t,C,Z,0,150,E.lin);for(const l of[bk,d3,fr])l.cam.position.z=D-zm;
    const word=([f,o],y,t0,t1)=>{const opt={t0,t1,d:.48,st:.03,dy:190,so:.008,out:.2};f.std(t,540,y,opt);o.std(t,540,y,{...opt,f:()=>({a:.75})})};
    word(w1,640,T.logos-.08,B-.15);word(w2,1030,T.anuncios-.10,C-.14);word(w3,1196,T.videos-.12,Z-.24);
    // ---- logos: as pecas da marca voam em arco, encaixam na batida e a bola vira o play
    const LK=A+.32,o1=E.in(prog(t,B-.2,B+.02)),mv=E.soft(prog(t,A,A+.4));M.visible=t<B+.02;const by=1062,LS=1.2;mk.anim(t,LK,64/LS);M.scale.setScalar(LS);
    M.rotation.set(lerp(.32,-.07,E.out(prog(t,LK-.3,LK+.5)))+.04*Math.sin(t*3),lerp(-.95,.24,E.out(prog(t,LK-.34,LK+.5)))+an(t,LK,B,0,-.30,E.lin)-o1*1.5,lerp(-.22,0,E.out(prog(t,LK-.3,LK+.4)))+o1*.35);
    {const v=new THREE.Vector3((PLAY[0]-LO[0])*LS,(LO[1]-PLAY[1])*LS,0),w=v.clone().applyEuler(M.rotation).multiplyScalar(1-mv);M.position.copy(px(lerp(540,548,mv)-o1*1300,lerp(1080,by,mv)-o1*160)).sub(w)}
    bu.at(t,t<B?A+.30:t<C?B+.24:C+.24,540,t<B?by+60:t<C?1240:1000);
    // ---- anuncios: a lata gira, pousa e amassa
    const i2=E.out(prog(t,B-.1,B+.52)),o2=E.in(prog(t,C-.2,C+.02));const s2=land(t,B+.30,.13);can.visible=t>B-.12&&t<C+.03;can.put({x:lerp(1500,540,i2),y:930+Math.sin(prog(t,B-.1,B+.4)*Math.PI)*-190-o2*1700,z:20,s:1.12,rx:.13,ry:lerp(-6.0,1.42,E.out(prog(t,B-.1,B+.85)))+an(t,B+.3,C,0,.42,E.lin)+o2*2,r:lerp(.5,.10,i2)-o2*.3,sy:s2*(1+o2*.35)});
    sh.set({x:lerp(1500,556,i2),y:1370,s:1,a:t>B-.1&&t<C?i2*(1-o2)*.9:0});
    dr.forEach((q,i)=>{const a=rnd(i+3)*6.283,R=250+rnd(i*5)*330,p=E.out(prog(t,B+.2,B+.62+rnd(i)*.2)),z=(rnd(i*9)-.4)*700;q.put({x:540+Math.cos(a)*R*p*(1+(z/3000)),y:940+Math.sin(a)*R*1.25*p-90*Math.sin(p*Math.PI)+an(t,B+.3,C,0,60*(rnd(i*2)-.2),E.lin)-o2*(700+rnd(i)*900),z,r:(9+rnd(i*7)*25)*p*(t>B+.19&&t<C+.02?1:0),s:1+.3*(1-p)})});
    const bk2=spring(t,B+.42,2.7,.4),bo=E.in(prog(t,C-.2,C-.02));bd.set({x:850,y:640-bo*900,z:200,s:bk2*1.02*(1-bo*.3),r:lerp(-1.4,.16,bk2)+.05*Math.sin(t*5),a:t>B+.41&&t<C?1:0,sy:1+.2*wobs(t,B+.5,4,7)});
    // ---- videos: o telefone sobe tocando o reel
    const i3=E.out(prog(t,C-.1,C+.6)),o3=E.in(prog(t,Z-.2,Z+.02));ph.visible=rb.visible=t>C-.12;if(ph.visible){ph.put({x:540,y:lerp(2700,930,i3)+o3*1700,z:0,s:.80,rx:lerp(-.9,-.05,i3),ry:lerp(1.5,-.24,E.out(prog(t,C-.1,C+.85)))+an(t,C+.3,Z,0,.34,E.lin),r:lerp(.35,.05,i3)});ph.updateMatrixWorld(true);
      wall.set({x:290,y:630});rui.set({x:290,y:630});rst.set({x:290,y:48});const pr=prog(t,C,Z);pgs.set({x:28+262*pr,y:1229,sx:pr});
      const u=(t-C-.05)/.44,fl=Math.floor(u),v=u-fl;const hy=4*v*(1-v);const sq=v<.10?lerp(.68,1,v/.10):v>.9?lerp(1.12,.8,(v-.9)/.1):1+.2*Math.abs(1-2*v);const side=(fl%2?1:-1);const bxx=lerp(-side,side,v)*66;
      rs.set({x:290+bxx,y:702,s:1-.45*hy,a:1-.5*hy});rw.place(290,268,(i)=>({y:-16*Math.max(0,wob(t-i*.012,C+.05+Math.max(0,fl)*.44,2.2,6)),k:0}));rw2.place(290,362,()=>({}));
      const jp=t>T.sai;const q=new THREE.Vector3(bxx,ph.sh/2-702+66*sq+hy*225,ph.d/2+60);q.applyMatrix4(ph.matrixWorld);const p0=[q.x+W/2,H/2-q.y];
      if(!jp)rb.put({x:p0[0],y:p0[1],z:q.z,r:66*.8*E.out(prog(t,C+.05,C+.3)),s:sq,ang:side*.5*(1-2*v)*hy});else{const k=prog(t,T.sai,Z);rb.put({x:lerp(p0[0],370,E.soft(k)),y:lerp(p0[1],-260,E.quadOut(k)),z:lerp(q.z,260,k),r:lerp(50,118,k),s:1.4,ang:-.1})}}
    hs.forEach((h,i)=>{const t0=C+.36+i*.085,p=prog(t,t0,t0+1.15);h.visible=p>0&&p<1&&t<Z;const sd=i%2?1:-1;const e=E.quadOut(p);const q=px(700+sd*30*Math.sin(p*5+i)+e*(60+rnd(i)*230),1090-e*(760+rnd(i*3)*330)-o3*300,230+rnd(i*5)*330);h.position.copy(q);h.rotation.set(.2,Math.sin(p*6+i)*.8,Math.sin(p*4+i)*.35);h.scale.setScalar(Math.max(.001,(.55+rnd(i*7)*.75)*spring(t,t0,2.6,.4)*(1-E.in(prog(p,.75,1)))))});
    // ---- pilula persistente: o icone gira a cada corte
    const pi=spring(t,A+.28,2.3,.5),po=E.in(prog(t,Z-.24,Z-.04));const wh=t<B?0:t<C?1:2;const f1=wobs(t,B,3.4,6)+wobs(t,C,3.4,6);const PY=1540+(1-Math.min(1,pi*1.4))*260+po*500;
    pls.forEach((p,i)=>p.set({x:540,y:PY,z:120,s:pi,a:i==wh?clamp(pi*2)*(1-po):0,sx:1+.10*f1,sy:1-.16*f1}));const flip=t=>{const c=t<(B+C)/2?B:C;return prog(t,c-.16,c+.16)};const fp=flip(t);ics.forEach((s,i)=>s.set({x:540+pls[wh].ix*pi*(1+.10*f1),y:PY,z:122,s:pi,sx:Math.max(.03,Math.abs(Math.cos(fp*Math.PI))),a:i==wh?clamp(pi*2)*(1-po):0,r:fp>0&&fp<1?fp*1.2:0}));
  }}}
// ================= 6 · CHAVE LIGA/DESLIGA =================
export function s6(){const b=bg({}),bk=L2(),d3=L3('light',.95),fr=L2();const X=540,Y=960,TW=640,TH=300,r0=122,xL=X-TW/2+TH/2,xR=X+TW/2-TH/2;
  const a=new Text('Sua marca está',{size:134,color:INK,accent:BL}),c=new Text('pronta pra se',{size:134,color:INK,accent:BL}),d=new Text('mover?',{size:350,serif:true,color:BL,accent:BL});fr.scene.add(a,c,d);
  const o0=U.track(TW,TH,false),o1=U.track(TW,TH,true);bk.scene.add(o0,o1);const ks=U.softShadow(340,300,'20,40,80',.8);bk.scene.add(ks);const ball=new Ball();d3.scene.add(ball);const bu=new Burst(40,31,{R:900,tilt:0});bk.scene.add(bu);const bu2=new Burst(18,3,{R:330});bk.scene.add(bu2);
  const mb=ball.mat.color.clone(),mw=new THREE.Color(0xffffff);
  return{on:[S[6],S[7]],layers:[b,bk,d3,fr],post:{glow:0},update(t){const t0=S[6],L=T.liga;
    const g=E.inOut(prog(t,L+.02,L+.52));const cx=xR,cr=g*1900;b.o={time:t*.7,light:1,seed:9.3,vig:.12,fill:[.10,.56,1],fillk:.8*(1-E.soft(prog(t,t0,t0+.2))),circ:g>0?[cx,Y,cr,1]:null};
    const sk=wob(t,L+.13,8,9)*16;for(const l of[bk,d3,fr]){l.cam.position.set(-sk,0,D-an(t,t0,S[7],0,130,E.lin))}
    const hit=(gx,gy)=>E.soft(clamp((cr-Math.hypot(gx-cx,gy-Y))/160+.5));const cc=(T0,y)=>(i,q)=>({c:mix3(T0.o.color,wht,hit(540+q.gx,y)),acc:mix3(T0.o.accent,wht,hit(540+q.gx,y))});
    const out=S[7]-.14;a.std(t,540,372,{t0:T.sua-.1,t1:out,d:.5,st:.016,dy:80,f:cc(a,372)});c.std(t,540,530,{t0:T.pronta-.1,t1:out+.02,d:.5,st:.016,dy:80,f:cc(c,530)});
    d.std(t,540,1480,{t0:T.mover-.12,t1:out+.03,d:.5,st:.03,dy:170,keep:0,f:(i,q)=>{const h=cc(d,1400)(i,q);const w=t>L?Math.sin((t-L)*13-i*.75)*Math.exp(-(t-L)*2.2):0;return{...h,y:-42*Math.max(0,w),sy:1+.12*w,r:.05*w}}});
    // trilho
    const ti=spring(t,t0+.02,2.4,.5);const pr=wob(t,t0+.34,4,7);const on=prog(t,L-.02,L+.14);const tr={x:X,y:Y+pr*14,s:ti*.98+.02,sx:1+.05*wobs(t,L+.12,4,6),sy:1-.05*wobs(t,L+.12,4,6)};o0.set({...tr,a:clamp(ti*3)});
    // bola: cai do quadro anterior, antecipa para tras e dispara
    const Lt=t0+.30;let x=xL,y=Y,s=1,ang=0,r=r0;if(t<Lt){const k=prog(t,t0-.02,Lt);y=lerp(-260,Y,k*k);s=1+.35*k;x=lerp(xL,xL,k)}else if(t<L){s=land(t,Lt,.30);const q=E.soft(prog(t,L-.34,L-.05));x=xL-q*26;if(q>0){s=lerp(s,1-.24*q,1);ang=Math.PI/2;}}else{const k=prog(t,L,L+.13);const e=E.quadIn(k)*.4+k*.6;x=lerp(xL-26,xR,e);ang=Math.PI/2;s=k<1?1+.55*Math.sin(k*Math.PI*.9):1-.30*wob(t,L+.13,5,9);if(k>=1)x=xR+10*wob(t,L+.13,5,9)}
    ball.put({x,y:y+pr*14,z:40,r,s,ang});ball.mat.color.copy(mb).lerp(mw,E.soft(prog(t,L+.05,L+.2)));ks.set({x,y:y+34,a:t<Lt?prog(t,t0,Lt)*.8:.8,s:1});
    const w0=(x-(X-TW/2)+20)/(TW+120)+60/(TW+120);o1.set({...tr,a:t>L-.4?1:0});o1.u.clip.value.set(-1,-1,on>0?w0*.98+.02*on+(on>=1?1:0):-1,2);
    bu.at(t,L+.10,xR,Y);bu2.at(t,Lt,xL,Y+90);
  }}}
// ================= 7 · CONTATO =================
export function s7(){const b=bg({}),bk=L2(),d3=L3('light',.95),fr=L2(),d4=L3('light',1);
  const a=new Text('Me chama no',{size:142,color:INK,accent:BL}),c=new Text('direct',{size:300,serif:true,color:BL,accent:BL}),a2=new Text('ou no WhatsApp',{size:122,color:INK,accent:BL}),c2=new Text('da bio',{size:300,serif:true,color:BL,accent:BL}),a3=new Text('e vem fazer o seu',{size:118,color:INK,accent:BL}),c3=new Text('orçamento',{size:246,serif:true,color:BL,accent:BL});fr.scene.add(a,c,a2,c2,a3,c3);
  const ph=new Phone({color:0x0f3fc4});d3.scene.add(ph);const sh=U.softShadow(1100,1500,'30,80,180',.42);bk.scene.add(sh);const cb=U.chatBg(),st=U.status(580,'#fff',null);const pf=U.profile();ph.ui.add(cb,pf,st);ph.glass.visible=false;st.renderOrder=9999;
  const b1=U.bubble('Oi! Quero animar\na minha marca',true,470),b2=U.bubble('Bora! Me conta\na sua ideia',false,430),b3=U.midia();fr.scene.add(b1,b2,b3);const dt=[0,1,2].map(()=>{const s=U.disc(11,'#8ea3c9');fr.scene.add(s);return s});const tb=drawSprite(190+80,100+80,g=>{g.save();g.shadowColor='rgba(30,60,120,.32)';g.shadowBlur=36;g.shadowOffsetY=16;g.fillStyle='#fff';g.beginPath();g.roundRect(40,34,190,100,[46,46,46,14]);g.fill();g.restore()});fr.scene.add(tb);dt.forEach(q=>q.renderOrder=tb.renderOrder+1);
  const zp=U.bigPill();fr.scene.add(zp);const cur=cursor();d4.scene.add(cur);const bu=new Burst(30,41,{R:520,col:[.1,.4,1]});fr.scene.add(bu);
  return{on:[S[7],S[8]],layers:[b,bk,d3,fr,d4],ph,clear:[.03,.05,.1],post:{glow:0},update(t){const t0=S[7],K=T.clica;
    const ck=E.in(prog(t,K,S[8]));b.o={time:t*.7,light:1,seed:4.4,vig:.10,fill:[.28,.62,1],fillk:Math.max(1-E.soft(prog(t,t0,t0+.34)),0),circ:t>K?[744,1190,ck*2300,1]:null};
    for(const l of[bk,d3,fr,d4])l.cam.position.z=D-an(t,t0,S[8],0,130,E.lin);
    a.std(t,540,300,{t0:T.chama-.1,t1:T.zap-.28,out:.18,so:.006,d:.45,st:.016,dy:80});c.std(t,540,545,{t0:T.direct-.1,t1:T.zap-.24,out:.2,so:.008,d:.55,st:.03,dy:130,keep:1});
    a2.std(t,540,300,{t0:T.zap-.12,t1:T.vem-.28,out:.18,so:.005,d:.45,st:.014,dy:80});c2.std(t,540,545,{t0:T.bio-.12,t1:T.vem-.24,out:.2,so:.008,d:.5,st:.03,dy:130,keep:1});
    a3.std(t,540,300,{t0:T.vem-.1,d:.45,st:.013,dy:80});c3.std(t,540,545,{t0:T.orc-.1,d:.55,st:.026,dy:130,keep:1,f:i=>({s:1+.1*wobs(t,T.orc+i*.03,3,6)})});
    const i=E.out(prog(t,t0+.02,t0+.85)),z=E.inOut(prog(t,T.zap-.12,T.zap+.42));ph.put({x:540,y:lerp(2700,1400,i),z:z*160,s:lerp(1.0,1.12,z),rx:lerp(-.8,-.08,i)+z*.05,ry:lerp(-1.0,.20,E.out(prog(t,t0,t0+1.0)))+an(t,t0+.6,S[8],0,-.34,E.lin),r:lerp(-.3,-.05,i)+z*.03});sh.set({x:560,y:lerp(2700,1460,i),z:-300,a:i*.9});const ps=E.inOut(prog(t,T.zap-.12,T.zap+.34));cb.set({x:290-ps*220,y:630,a:1-ps*.6});pf.set({x:290+(1-ps)*600,y:630-28*E.soft(prog(t,T.bio,S[8]))});st.set({x:290,y:48});
    // baloes saltam da tela em camadas diferentes de profundidade
    const pop=(s,x,y,Z,d,side)=>{const k=spring(t,d,2.5,.42),e=E.in(prog(t,T.zap-.14+(side>0?0:.04),T.zap+.16));const p=an(t,d,T.zap+.2,0,1,E.lin);s.set({x:x+(1-k)*side*110+side*e*900,y:y-p*18-e*160,z:Z,s:lerp(.3,1,k)*(1-e*.2),sx:1+.16*wobs(t,d+.08,4,7),sy:1-.16*wobs(t,d+.08,4,7),r:(1-k)*side*.18+side*e*.3+side*.012,ry:(ph.rotation.y)*.8,a:clamp((t-d)*14)*(1-e)})};
    pop(b1,736,1060,170,T.chama+.04,1);const ty=T.direct-.02;const tv=t>ty&&t<T.direct+.20;const tk=spring(t,ty,2.8,.5);tb.set({x:266,y:1290,z:230,s:tk,a:tv?1:0});dt.forEach((q,j)=>q.set({x:266-40+j*40-5,y:1284-13*Math.max(0,Math.sin((t-ty)*11-j*.9)),z:231,a:tv?clamp((t-ty)*10):0}));pop(b2,320,1300,230,T.direct+.20,-1);
    pop(b3,318,1580,200,T.direct+.38,-1);
    // pilula do WhatsApp (unico verde do video = von Restorff)
    const zk=spring(t,T.zap+.10,2.3,.42);const pr=t>K-.1&&t<K+.3?-.07*Math.sin(prog(t,K-.10,K+.14)*Math.PI):0;const zy=1190+Math.sin(t*2.4)*5;zp.set({x:540,y:zy+(1-zk)*300,z:330,s:lerp(.25,.93,zk)*(1+pr),sx:1+.13*wobs(t,T.zap+.2,3.6,6),sy:1-.2*wobs(t,T.zap+.2,3.6,6),a:clamp((t-T.zap-.1)*12),ry:-.07+.05*Math.sin(t*1.5),r:-.02});
    // cursor chega em arco e clica
    const ka=E.soft(prog(t,T.vem-.05,K-.18));const cp=E.soft(prog(t,K-.14,K-.02))-E.out(prog(t,K,K+.25));const ax=lerp(1250,756,ka)+Math.sin(ka*Math.PI)*60,ay=lerp(1950,1218,ka)-Math.sin(ka*Math.PI)*170;cur.put({x:ax,y:ay+cp*10,z:470-cp*90,s:1.25-.12*cp,r:lerp(.7,-.10,ka)-.12*cp,rx:-.25,ry:-.45+ka*.2,a:t>T.vem-.06?1:0});
    bu.at(t,K,744,1190);
  }}}
// ================= 8 · FINAL =================
export function s8(){const b=bg({}),bk=L2(),d3=L3('dark',1.1),fr=L2(),d4=L3('dark',1.2);
  const g=new Text('Eu garanto:',{size:84,weight:560,color:'#a9cdf5'}),a=new Text('o preço faz',{size:168,weight:680}),c=new Text('valer',{size:348,weight:760}),d=new Text('a pena',{size:360,serif:true,color:SKY});fr.scene.add(g,a,c,d);const sm=U.stem(300);fr.scene.add(sm);sm.tint(hex(SKY));
  const ball=new Ball();d3.scene.add(ball);const bu=new Burst(40,51,{R:720}),bc=new Burst(26,61,{R:560});bk.scene.add(bu,bc);const bt=U.button('Fazer meu orçamento',690,150);fr.scene.add(bt);const t1=U.tag('Direct','send'),t2=U.tag('WhatsApp na bio','zap');fr.scene.add(t1,t2);const cur=cursor();d4.scene.add(cur);
  // assinatura: disco, anel, marca, nome e linha
  const EY=752,ES=.775,lx=x=>540+(x-625)*ES,ly=y=>EY+(y-616)*ES;const disc=imgSprite(LOGO.fundo),lin=imgSprite(LOGO.linha);bk.scene.add(disc,lin);const RP=[...Array(241)].map((_,i)=>{const a=i/240*Math.PI*2+2.2;return[540+Math.cos(a)*585*ES,EY+Math.sin(a)*585*ES]});const ring=new Ribbon(RP,13*ES,'#fff',{order:3000}).colors(u=>{const a=((u*360+2.2*180/Math.PI)%360)/5,i=Math.floor(a)%72,q=a-Math.floor(a);return mix3(LG.anel[i],LG.anel[(i+1)%72],q)});bk.scene.add(ring);const head=U.disc(13,'#fff','#4db4ff');bk.scene.add(head);head.renderOrder=3001;
  const M=new THREE.Group(),mk=new LogoMark();M.add(mk);d3.scene.add(M);const bl=new Burst(44,71,{R:820,tilt:.0});bk.scene.add(bl);const lt=LT.map((q,i)=>{const sp=imgSprite(LOGO['letra'+String(i).padStart(2,'0')]);fr.scene.add(sp);return sp});
  const YY=[372,556,850,1130];const gapx=c.width;const dx=486,sx=dx+d.width/2+92;const dot=[sx-24,YY[3]-22];
  return{on:[S[8],99],layers:[b,bk,d3,fr,d4],post:{glow:.3},update(t){const t0=S[8],P=T.ponto,K=T.clique,G=T.logo;const ex={t1:K+.10,out:.24,so:.006};
    b.o={time:t*.8,light:0,seed:10.6,vig:.3,fill:[.05,.32,.98],fillk:1-E.soft(prog(t,t0,t0+.34))};const sk=wob(t,P,8,8)*15+wob(t,G,8,8)*17;const zo=an(t,t0,t0+5,-90,60,E.quadOut)+an(t,G-.1,DUR,0,70,E.quadOut);for(const l of[bk,d3,fr,d4])l.cam.position.set(0,sk,D-zo);
    const im=(i,n,row)=>{const dl=(n-i)*.022+row*.03;return wobs(t-dl,P,3.4,6)*1.25};
    const gz=1-E.inOut(prog(t,T.preco-.22,T.preco+.16));g.std(t,540,YY[0],{...ex,t0:T.garanto-.1,d:.5,st:.022,dy:60,f:()=>({s:1+gz*1.05,ps:1+gz*1.05,y:gz*560})});a.std(t,540,YY[1],{...ex,t1:K+.12,t0:T.preco-.1,d:.5,st:.018,dy:90,f:i=>({y:-14*im(i,10,3)})});
    c.std(t,496,YY[2],{...ex,t1:K+.14,t0:T.valer-.1,d:.55,st:.035,dy:200,f:i=>{const m=im(i,5,1);return{y:-24*m,sy:1+.05*m,liq:0}}});d.std(t,dx,YY[3],{...ex,t1:K+.17,t0:T.pena-.1,d:.55,st:.03,dy:170,keep:1,f:i=>{const m=im(i,6,0);return{y:-34*m,sy:1+.06*m,r:-.02*m}}});
    const sp=spring(t,T.pena+.12,2.6,.42);const pm=wob(t,P,4,6);const smo=E.in(prog(t,K+.18,K+.42));sm.set({x:sx,y:YY[3]-216-46*pm-smo*420,s:1,sy:sp*(1+.10*(t>P?pm:0))*(1+smo*.4),a:clamp(sp*4)*(1-smo)});
    // a bola cai em arco e vira o ponto da exclamacao
    let x=dot[0],y=dot[1],r=40,s=1,ang=0;if(t<P){const k=prog(t,P-.62,P);const q=jump(k,[-120,900],dot,620);x=q[0];y=q[1];r=lerp(74,40,k);s=1+.34*Math.abs(1-2*k);ang=lerp(.9,2.9,k)}else{const u=t-P;y-=Math.abs(Math.sin(Math.min(1,u/.62)*Math.PI*2))*46*Math.exp(-u*5.5);s=land(t,P,.38)}
    // ... e depois salta para o centro da assinatura e vira o play
    const J0=K+.24,J1=G-.34,pc=[540+(PLAY[0]-625)*ES,EY+(PLAY[1]-616)*ES];if(t>J0-.12){const pr=E.soft(prog(t,J0-.12,J0)),k=prog(t,J0,J1);if(k<=0){s=1-.34*pr;y=dot[1]+13*pr;ang=0}else{const q=jump(k,dot,pc,250);const q2=jump(Math.min(1,k+.02),dot,pc,250);x=q[0];y=q[1];s=1+.42*Math.sin(Math.PI*Math.min(1,k*1.1));ang=Math.atan2(q2[0]-q[0],-(q2[1]-q[1]))||0}r=lerp(40,52,k)}
    ball.put({x,y,z:20,r,s,ang,a:t>P-.63&&t<J1?1:0});
    M.visible=t>=J1;if(M.visible){mk.anim(t,G,52/ES);const io=E.out(prog(t,G-.3,G+.55));M.scale.setScalar(ES);M.position.copy(px(lx(LO[0]),ly(LO[1]),lerp(20,34,io)));M.rotation.set(lerp(.0,-.05,io)+.035*Math.sin((t-G)*1.5),lerp(0,.02,io)+.15*Math.sin((t-G)*1.25+.4)*io,0)}
    const dk=E.out(prog(t,G-.42,G+.12));disc.set({x:540,y:EY,s:ES*dk*(1+.02*wobs(t,G,4,6)),a:t>G-.42?1:0});const rt=E.inOut(prog(t,G-.06,G+.72));ring.trim(0,rt);const ri=Math.min(240,Math.floor(rt*240));head.set({x:RP[ri][0],y:RP[ri][1],s:1,a:rt>.003&&rt<.997?1:0});bl.at(t,G,540,EY);
    lt.forEach((q,i)=>{const [X,Y,w,h]=LT[i];const a0=G+.13+i*.026,p=prog(t,a0,a0+.5),e=E.out(p),ov=Math.sin(p*Math.PI)*(1-p);q.set({x:lx(X+w/2)-(1-e)*230+ov*10,y:ly(Y+h/2)+(1-e)*0,z:26,s:ES,sx:1+(1-e)*.7,skew:(1-e)*-.5,a:clamp(p*4),blur:(1-e)*14})});
    const le=E.inOut(prog(t,G+.42,G+.95));lin.set({x:540,y:ly(899),s:ES,sx:le,a:le>0?1:0});bu.at(t,P,dot[0],dot[1]+20);
    // chamada final
    const bk1=spring(t,T.cta,2.3,.42);const cp=E.soft(prog(t,K-.12,K))-E.out(prog(t,K+.02,K+.3));const br=t>K+.4?1+.012*Math.sin((t-K-.4)*4):1;bt.set({x:540,y:1352+(1-bk1)*240,z:60,s:lerp(.3,1,bk1)*(1-.07*cp)*br,sx:1+.12*wobs(t,T.cta+.1,3.6,6)+.05*wobs(t,K+.04,4,6),sy:1-.18*wobs(t,T.cta+.1,3.6,6)-.08*wobs(t,K+.04,4,6),a:clamp((t-T.cta)*12)});
    const tw=t1.pw+t2.pw+26;[[t1,540-tw/2+t1.pw/2,.12],[t2,540+tw/2-t2.pw/2,.20]].forEach(([q,X,dl])=>{const k=spring(t,T.cta+dl,2.4,.45);q.set({x:X,y:1516+(1-k)*180,z:30,s:lerp(.4,1,k),a:clamp((t-T.cta-dl)*10),r:(1-k)*.1})});
    const ka=E.soft(prog(t,T.cta+.12,K-.16));const hold=an(t,K+.3,K+1.2,0,1,E.soft);const cx=E.in(prog(t,G-.25,G+.25));cur.put({x:lerp(1240,812,ka)+Math.sin(ka*Math.PI)*70+hold*34+cx*520,y:cx*360+lerp(1900,1372,ka)-Math.sin(ka*Math.PI)*150+cp*10+hold*28+Math.sin(t*2.2)*4*hold,z:260-cp*80,s:1.15-.1*cp,r:lerp(.7,-.12,ka)-.1*cp,rx:-.25,ry:-.4,a:t>T.cta+.1?1:0});bc.at(t,K,540,1352);
  }}}
