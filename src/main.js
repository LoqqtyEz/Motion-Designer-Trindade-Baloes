const V=await (await fetch('/vo.json')).json();
const HANDLE=new URLSearchParams(location.search).get('handle')||'@trindade_baloes';
const $=(h,p)=>{const d=document.createElement('template');d.innerHTML=h.trim();const e=d.content.firstElementChild;p&&p.append(e);return e};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d);
const oC=x=>1-(1-x)**3,oQ=x=>1-(1-x)**5,iC=x=>x*x*x,io=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,oB=(x,s=1.7)=>1+(s+1)*(x-1)**3+s*(x-1)**2;
const spr=(t,f=2.2,d=5)=>t<0?0:1-Math.exp(-d*t)*Math.cos(2*Math.PI*f*t);
const mix=(a,b,p)=>a+(b-a)*p;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const img=n=>`/assets/${n}`;
const st=(e,o)=>{for(const k in o)e.style[k]=o[k]};
// transform helper
const T=(e,{x=0,y=0,s=1,sx,sy,r=0,o=1,b=0,extra=''})=>{e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx??s},${sy??s}) ${extra}`;e.style.opacity=o;if(!e._f)e._f=e.dataset.f||'';e.style.filter=(b>.15?`blur(${b.toFixed(2)}px) `:'')+e._f||'none'};
// ---- text: small words blur in one by one; big serif wipes letter by letter
class Txt{
 constructor(p,y,lines){this.el=$(`<div class=txt style="top:${y}px"></div>`,p);this.items=[];
  for(const l of lines){const d=$(`<div class="${l.big?'big':'sm'}"></div>`,this.el);if(l.size)d.style.fontSize=l.size+'px';if(l.mt)d.style.marginTop=l.mt+'px';
   if(l.big){let i=0;const n=l.big.length,D=l.d||.42;for(const ch of l.big){const s=$('<span></span>',d);s.textContent=ch;this.items.push({s,t:l.t+i/n*D,big:1});i++}}
   else l.w.forEach(([w,t],i)=>{const s=$('<span></span>',d);s.textContent=w+(i<l.w.length-1?' ':'');this.items.push({s,t})})}}
 tick(t){for(const {s,t:a,big} of this.items){const p=P(t,a-.05,big?.26:.2),q=oC(p);
   s.style.opacity=q;s.style.transform=big?`translate(${(1-q)*26}px,${(1-q)*6}px)`:`translateY(${(1-q)*12}px)`;s.style.filter=p<1?`blur(${((1-q)*(big?20:9)).toFixed(1)}px)`:'none'}}
}
const W=(k,ws,i0=0)=>ws.map((w,i)=>[w,V[k].words[i0+i]]);
const sub=(p,src,{x=540,y,w,cls='',z=5,f=''})=>{const e=$(`<img class="abs ${cls}" data-f="${f}" src="${img(src)}" style="width:${w}px;left:${x-w/2}px;top:${y}px;z-index:${z}">`,p);return e};
const inS=(t,a,d=.5)=>{const q=oQ(P(t,a,d));return{y:(1-q)*90,s:1.1-.1*q,o:cl(P(t,a,d*.45)),b:(1-q)*26}};
// red balloon w/ string
class Bal{constructor(p,w,{str=500,z=8,txt}={}){this.w=w;this.g=$(`<div class=abs style="left:0;top:0;width:0;height:0;z-index:${z}"></div>`,p);this.sv=$(`<svg class=abs style="overflow:visible;left:0;top:0" width=2 height=2><path fill=none stroke="#2a1c1c" stroke-width="${Math.max(2.4,w/130)}" stroke-linecap=round /></svg>`,this.g);this.im=$(`<img class=abs src="${img('red.png')}" style="width:${w}px;left:${-w/2}px;top:${-w*AR}px;transform-origin:50% 100%">`,this.g);this.str=str;
  if(txt)this.tx=$(`<div class=abs style="left:${-w/2}px;width:${w}px;top:${-w*AR*.74}px;text-align:center;color:#fff;transform-origin:50% 300%">${txt}</div>`,this.g)}
 set(x,y,{r=0,s=1,sx,sy,o=1,b=0,t=0,str,ex=0}={}){this.g.style.transform=`translate(${x}px,${y}px)`;this.g.style.opacity=o;this.g.style.filter=b>.15?`blur(${b}px)`:'none';const tr=`rotate(${r}deg) scale(${sx??s},${sy??s})`;this.im.style.transform=tr;if(this.tx)this.tx.style.transform=tr;
  const L=str??this.str,a=Math.sin(t*2.1)*L*.05,c=Math.cos(t*1.7)*L*.06;this.sv.firstChild.setAttribute('d',L?`M0 -6 C${a} ${L*.33} ${-a+ex*.5} ${L*.66} ${c*(ex?0:1)+ex} ${L}`:'')}}
const AR=await new Promise(r=>{const i=new Image;i.onload=()=>r(i.height/i.width);i.src=img('red.png')});
const ring=(p,cy,r,dark)=>$(`<svg class=o style="z-index:1"><circle cx=540 cy=${cy} r=${r} fill=none stroke="${dark?'#fff':'#000'}" stroke-opacity=.16 stroke-width=1.6 stroke-dasharray="2 9" /><circle cx=540 cy=${cy} r=${r+46} fill=none stroke="${dark?'#fff':'#000'}" stroke-opacity=.08 stroke-width=1.4 /></svg>`,p);
// hand-drawn stroke that draws on
const pen=(p,d,w=11,c='var(--red)',z=15)=>{const s=$(`<svg class=o style="z-index:${z}"><path d="${d}" pathLength=1 fill=none stroke="${c}" stroke-width=${w} stroke-linecap=round stroke-linejoin=round stroke-dasharray="1 1.2" /></svg>`,p).firstChild;return q=>{s.style.opacity=q>0?1:0;s.setAttribute('stroke-dashoffset',1-q)}};
const HX=594,HY=1250,JX=556,JY=778,JW=615,CX=540,CY=1100;
const stage=document.getElementById('stage'),S=[];
const scene=(t0,t1,dark,build,o={})=>{const el=$(`<div class="sc ${dark?'dark':''}"></div>`,stage),w=$('<div class=world></div>',el);S.push({t0,t1,dark,el,w,tick:build(w,el),...o})};

// 1 — HOOK
scene(0,2.0,0,(w)=>{
 ring(w,1180,430);
 const a=sub(w,'desp.png',{y:688,w:1110,cls:'fade'});
 const x=new Txt(w,250,[{w:[['Faltava',-.2]]},{big:'um dia',t:.44,size:290,d:.30,mt:-4},{w:W('01',['pra','virada'],3),mt:6}]);
 return t=>{const q=oQ(P(t,-.12,.55));const sh=Math.exp(-t*1.1);T(a,{s:1.14-.14*q+t*.022,x:Math.sin(t*71)*5*sh,y:Math.cos(t*83)*4*sh+(1-q)*40});x.tick(t)}
});
// 2 — one lonely balloon, that gives up
scene(2.0,4.5,0,(w)=>{
 const sh=$(`<div class=abs data-f="blur(12px)" style="left:430px;top:1666px;width:220px;height:28px;border-radius:50%;background:rgba(20,8,8,.42);z-index:2"></div>`,w);
 const b=new Bal(w,330,{str:400,z:5});
 const c=pen(w,'M300 1130 C240 900 420 770 600 800 C840 840 880 1110 760 1270 C620 1420 330 1380 296 1110 C290 1010 340 920 420 860',10,'#141313',3);
 const x=new Txt(w,270,[{w:W('02',['e','a','decoração','dela'])},{big:'era essa.',t:2.96,size:270,d:.36,mt:-4}]);
 return t=>{const u=t-2,q=oQ(P(t,2,.5)),d=Math.max(0,t-3.68);c(io(P(t,2.45,.45))*(d>0?1:1));
  const k=Math.min(1,d*4);const s=mix(1,.26,cl(d/.75))*(d>0?1+.05*Math.sin(d*120):1);
  const X=540+Math.sin(u*2.2)*9*(1-k)+400*Math.sin(d*10.5)*Math.min(1,d*2.4),Y=1275-u*6-900*d**1.35+230*Math.sin(d*13)*Math.min(1,d*3);
  b.set(X,Y,{t,r:Math.sin(u*2.2)*3*(1-k)+Math.sin(d*10.5+1.2)*75*Math.min(1,d*4)+d*160,sx:s*(1-q*0),sy:s*(1+.12*Math.sin(d*70)*k),o:cl(u/.2),b:(1-q)*22+(d>0?2:0),str:400*(1-.55*k)});T(sh,{o:(1-k)*q});x.tick(t)}
});
// 3 — phone, unanswered messages
scene(4.5,7.0,0,(w)=>{
 ring(w,1210,440);
 const a=sub(w,'phone.png',{y:800,w:900,f:'drop-shadow(0 40px 34px rgba(20,10,10,.3))'});
 const ms=[['Oi! Tem dia 31?',90,690,-5,4.95],['Moça, é urgente',560,800,4,5.35],['Pelo amor...',110,1380,3,5.75],['Alguém???',650,1480,-6,6.1]].map(([s,x,y,r,t])=>[$(`<div class=card style="left:${x}px;top:${y}px;background:${s[0]=='A'?'#141313':'var(--red)'};color:#fff;z-index:9;border-bottom-right-radius:8px">${s}</div>`,w),r,t]);
 const x=new Txt(w,235,[{w:W('03',['Desesperada,','ela','ligou','pra'])},{big:'todo mundo',t:6.28,size:216,d:.34,mt:0}]);
 return t=>{const i=inS(t,4.5);const rr=((t-4.5)%.62)<.34?Math.sin(t*120)*1.4:0;T(a,{...i,s:i.s+(t-4.5)*.014,r:rr*P(t,4.8,.1),x:rr*4});ms.forEach(([e,r,a])=>{const p=P(t,a,.32);T(e,{s:p?oB(p,2.2):0,o:cl(p*4),r:r+Math.sin(t*2+a)*1.2,y:Math.sin(t*1.8+a*3)*7})});x.tick(t)}
});
// 4 — dark wall of "no"
scene(7.0,9.0,1,(w)=>{
 const L=['Agenda lotada','Só em janeiro','Dia 31? Impossível','Já fechei tudo','Não consigo','Sem horário','Lotado!','Fica pra próxima','Dia 31 não dá','Infelizmente não'],R=rng(5);
 const cols=[-60,330,720].map((x,c)=>{const g=$(`<div class=abs style="left:${x}px;top:0;z-index:2"></div>`,w);for(let i=0;i<17;i++){const s=L[(i*3+c*4)%L.length];$(`<div class=card style="position:relative;display:block;width:fit-content;margin:0 0 34px ${R()*50|0}px;font-size:36px;padding:24px 30px;background:linear-gradient(180deg,#322a2b,#1c1617);color:#b9aeae;border:1.5px solid #4b3c3d;box-shadow:none">${s}</div>`,g)}return g});
 $(`<div class=abs style="inset:0;z-index:3;background:radial-gradient(ellipse 62% 27% at 50% 46%,rgba(5,3,4,.97) 25%,rgba(5,3,4,.62) 62%,rgba(5,3,4,.35) 100%)"></div>`,w);
 const x=new Txt(w,655,[{w:W('04',['E','só','ouviu:'])},{big:'não.',t:8.08,size:460,d:.2,mt:-4}]);
 const g2=$(`<div class=abs style="inset:0;z-index:4;background:radial-gradient(ellipse 60% 34% at 50% 47%,rgba(255,30,34,.34),transparent 70%);opacity:0"></div>`,w);
 return t=>{const u=t-7;cols.forEach((g,i)=>T(g,{y:(i%2?-520+u*150:-90-u*170),o:.9*cl(u/.25),b:(1-cl(u/.35))*18}));w.style.transform=`scale(${1+u*.03+ (t>8.10?.05*Math.exp(-(t-8.10)*7):0)})`;g2.style.opacity=t>8.10?.55+.45*Math.exp(-(t-8.10)*5):0;x.tick(t)}
});
// 5 — the red balloon shows up
scene(9.0,11.0,0,(w)=>{
 const a=sub(w,'awe.png',{x:470,y:860,w:1060,cls:'fade'});const b=new Bal(w,360,{str:620,z:4});
 const x=new Txt(w,215,[{w:W('05',['Até','que'])},{big:'apareceu',t:9.45,size:250,d:.4,mt:-8},{w:W('05',['uma','opção.'],3),mt:10}]);
 return t=>{const i=inS(t,9.0);T(a,{...i,s:i.s+(t-9)*.012});const q=oQ(P(t,9.05,1.3));b.set(mix(1010,858,q)+Math.sin(t*1.6)*10,mix(-60,1000,q)+Math.sin(t*2)*12,{r:mix(20,7,q)+Math.sin(t*1.9)*3,t,b:(1-oC(P(t,9.05,.4)))*14});x.tick(t)}
});
// 6 — profile on the phone
const ui=()=>`<div class=abs id=ui style="width:540px;height:1080px;transform-origin:0 0;background:#0b0f14;color:#fff;overflow:hidden;font-family:Sans"><div class=scr style="position:absolute;inset:0">
<div style="height:104px;padding-top:44px;text-align:center;font-weight:700;font-size:29px">${HANDLE.slice(1)}</div>
<div style="display:flex;align-items:center;gap:28px;padding:22px 32px 0"><div style="width:148px;height:148px;border-radius:50%;padding:6px;background:conic-gradient(from 200deg,#C4121C,#FFB02E,#C4121C)"><img src="${img('avatar.jpg')}" style="width:100%;height:100%;border-radius:50%;border:5px solid #0b0f14"></div><div><div style="font-weight:700;font-size:36px;display:flex;align-items:center;gap:8px">Trindade <img src="${img('red.png')}" style="height:42px"></div><div style="font-size:24px;color:#a9b0b8;margin-top:6px;line-height:32px">Decoração com balões<br>pra sua festa</div></div></div>
<div class=fol style="margin:28px 32px;height:66px;border-radius:16px;background:#C4121C;color:#fff;font-weight:700;font-size:28px;line-height:66px;text-align:center">Seguir</div>
<img src="${img('grid.jpg')}" style="width:100%;display:block"></div></div>`;
scene(11.0,13.0,0,(w)=>{
 const g=$(`<div class=abs style="left:0;top:0;width:1080px;height:1920px;z-index:5;transform-origin:540px 1300px"></div>`,w);
 const ph=$(`<div class=abs style="left:255px;top:700px;width:570px;height:1110px;border-radius:78px;background:#0d0c0c;padding:15px;box-shadow:0 60px 90px rgba(20,10,10,.38),inset 0 0 0 3px #4a4646"><div style="position:relative;width:540px;height:1080px;border-radius:64px;overflow:hidden">${ui()}</div><div class=abs style="left:220px;top:30px;width:130px;height:34px;border-radius:20px;background:#0d0c0c"></div></div>`,g);
 const scr=ph.querySelector('.scr');const b=new Bal(w,230,{str:0,z:9}),b2=new Bal(w,150,{str:0,z:3});
 const tap=$(`<div class=abs style="left:225px;top:288px;width:120px;height:120px;border-radius:50%;border:8px solid #fff;z-index:12"></div>`,ph);const fol=ph.querySelector('.fol');
 const x=new Txt(w,240,[{w:W('06',['O','Instagram','do'])},{big:'Trindade.',t:11.88,size:262,d:.4,mt:-8}]);
 return t=>{const u=t-11,q=oQ(P(t,11,.7));g.style.transform=`perspective(1900px) translateY(${(1-q)*700}px) rotateX(${(1-q)*28}deg) rotateY(${mix(-24,-7,q)+u*3}deg) rotateZ(${mix(6,1.6,q)}deg) scale(${1+u*.02})`;g.style.filter=q<.98?`blur(${(1-q)*14}px)`:'none';
  scr.style.transform=`translateY(${-272*io(P(t,12.1,.8))}px)`;
  const tp=P(t,11.85,.35);T(tap,{s:mix(.4,1.5,oC(tp)),o:tp>0&&tp<1?1-tp:0});const pr=t>11.85&&t<12?.95:1;fol.style.transform=`scale(${pr})`;if(t>11.95){fol.textContent='Seguindo';fol.style.background='#2a3038'}else{fol.textContent='Seguir';fol.style.background='#C4121C'}
  b.set(900+Math.sin(t*2)*8,mix(2300,1010,oQ(P(t,11.15,.9)))+Math.sin(t*1.7)*10,{r:10+Math.sin(t*2)*3,t});b2.set(170,mix(2300,1560,oQ(P(t,11.3,.9)))+Math.cos(t*1.7)*10,{r:-12+Math.sin(t*2)*3,t});x.tick(t)}
});
// 7 — Trindade himself
scene(13.0,15.0,0,(w)=>{
 ring(w,1240,470);
 const pol=(f,c,x,y,wd,h,z)=>$(`<div class=pol style="left:${x}px;top:${y}px;width:${wd}px;z-index:${z}"><img src="${img(f)}" style="height:${h}px"><div>${c}</div></div>`,w);
 const p1=pol('t27.jpg','2027',24,700,460,450,3),p2=pol('t19.jpg','19 anos',610,665,410,400,2),p3=pol('tsanta.jpg','Natal',-40,1290,430,400,4);
 const a=sub(w,'tri.png',{x:0,y:0,w:100,z:6});st(a,{left:'auto',right:'0px',top:'auto',bottom:'0px',width:'800px',transformOrigin:'100% 100%'});
 const bs=[[985,1010,150,9,.4],[60,1240,130,-9,.45]].map(([x,y,s,r,d])=>[new Bal(w,s,{str:0,z:7}),x,y,r,d]);
 const x=new Txt(w,240,[{w:W('07',['O','cara','dos'])},{big:'balões.',t:13.66,size:290,d:.36,mt:-10}]);
 return t=>{const u=t-13;const i=inS(t,13.0,.55);T(a,{o:i.o,b:i.b,s:i.s+u*.014,y:i.y*.4});const f=(e,a,r,x0)=>{const q=oQ(P(t,a,.6));T(e,{r:r+(1-q)*(x0>0?24:-24)+u*.6,x:(1-q)*x0,y:(1-q)*120,o:cl(q*3),b:(1-q)*12})};f(p1,13.10,-7,-500);f(p2,13.2,6,500);f(p3,13.32,5,-500);
  bs.forEach(([b,x,y,r,d])=>b.set(x,mix(2400,y,oQ(P(t,13+d,.8)))+Math.sin(t*2+x)*8,{r:r+Math.sin(t*2+x)*3,t}));x.tick(t)}
});
// 8 — calendar, one slot left
scene(15.0,18.0,0,(w)=>{
 const cal=$(`<div class=abs style="left:270px;top:810px;width:540px;height:560px;z-index:5"></div>`,w);
 const page=(n,red)=>`<div class=abs style="inset:0;background:#FCFBF9;border-radius:22px;box-shadow:0 34px 60px rgba(20,10,10,.26);overflow:hidden"><div style="height:122px;background:var(--red);color:#fff;font-weight:700;font-size:42px;letter-spacing:.16em;text-align:center;line-height:122px">DEZEMBRO</div><div style="font-family:ISerif;font-style:italic;font-size:400px;line-height:400px;text-align:center;letter-spacing:-.04em;color:${red?'var(--red)':'#1b1919'};margin-left:-20px">${n}</div></div>`;
 const ps=[31,30,29].map((n,i)=>{const e=$(page(n,n==31),cal);e.style.transformOrigin='50% 0';e.style.zIndex=i;return e});
 [150,390-20].forEach(x=>$(`<div class=abs style="left:${x}px;top:-26px;width:22px;height:62px;border-radius:12px;background:#1b1919;z-index:9"></div>`,cal));
 const N=5,X=i=>180+i*180,Y=1520;const dots=[...Array(N)].map((_,i)=>$(`<div class=abs style="left:${X(i)-66}px;top:${Y-66}px;width:132px;height:132px;border-radius:50%;border:4px solid #1b1919;z-index:4;background:#fff"></div>`,w));
 const xs=[...Array(N-1)].map((_,i)=>[pen(w,`M${X(i)-44} ${Y-40} Q${X(i)+6} ${Y-6} ${X(i)+46} ${Y+44}`,13),pen(w,`M${X(i)+46} ${Y-46} Q${X(i)-2} ${Y+4} ${X(i)-46} ${Y+40}`,13)]);
 const b=new Bal(w,170,{str:0,z:8});
 const x1=new Txt(w,250,[{w:[...W('08',['Só','que,'],0),...W('08',['pro','dia','31,'],2)]},{w:W('08',['ele','só','tinha'],7)},{big:'1 horário.',t:17.12,size:262,d:.42,mt:-12}]);
 return t=>{const u=t-15;const i=inS(t,15.0);T(cal,{...i,s:i.s+u*.01,r:-1.5});
  ps.forEach((e,k)=>{if(k==0)return;const a=k==2?15.5:15.98,p=P(t,a,.42),q=iC(p)*.4+p*.6;e.style.transform=`perspective(1300px) rotateX(${q*112}deg) translateY(${-q*40}px)`;e.style.opacity=p>=1?0:1-cl((p-.75)*4)});
  dots.forEach((d,k)=>{const p=P(t,15.35+k*.06,.35);T(d,{s:p?oB(p):0})});
  xs.forEach((x,k)=>{const a=16.2+k*.19;x[0](oC(P(t,a,.12)));x[1](oC(P(t,a+.09,.12)))});
  const p=P(t,17.1,.45);b.set(X(4),Y+92+Math.sin(t*2.4)*5,{s:p?oB(p,2.4)*1.15:0,o:p?1:0,r:Math.sin(t*3)*4});x1.tick(t)}
});
// 9 — she grabs it
scene(18.0,19.5,0,(w)=>{
 ring(w,1000,430);const a=sub(w,'hand.png',{x:470,y:1235,w:940,z:6});const b=new Bal(w,410,{str:560,z:5});
 const x=new Txt(w,250,[{w:W('09',['Ela'])},{big:'garantiu.',t:18.3,size:268,d:.32,mt:-10}]);
 return t=>{const u=t-18,g=t-18.32,q=oQ(P(t,18,.4));const up=(1-q)*620;const tug=g>0?Math.exp(-g*5)*Math.sin(g*24)*26:0;T(a,{y:up+tug,b:(1-q)*12,s:1+u*.02});b.set(HX+Math.sin(t*2)*6,1185+tug*1.6-(1-q)*120,{r:Math.sin(t*2.2)*3+tug*.25,sx:1-tug*.002,sy:1+tug*.003,t,o:cl(u/.12),b:(1-q)*10,str:HY-1185,ex:.01});x.tick(t)}
});
// 10 — midnight
scene(19.5,21.5,1,(w)=>{
 const a=sub(w,'clock.png',{y:300,w:1600,z:3,f:'brightness(.62) contrast(1.3)'});a.style.transformOrigin='50% 50%';a.style.webkitMaskImage='linear-gradient(transparent 4%,#000 17%)';
 const RN=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];let dial='';for(let i=0;i<60;i++)dial+=`<path d="M0 -${i%5?500:488} L0 -522" transform="rotate(${i*6})" stroke="#e9dcd8" stroke-width="${i%5?3:8}"/>`;RN.forEach((n,i)=>dial+=`<text transform="rotate(${i*30})" y="-372" text-anchor=middle font-family=ISerif font-style=italic font-size=124 fill="${i?'#cbbdb9':'#FF3A3C'}">${n}</text>`);
 const gl=$(`<div class=abs style="inset:0;z-index:6;background:radial-gradient(circle 560px at 540px 1100px,rgba(255,40,40,.34),transparent 70%)"></div>`,w);
 const h=$(`<svg class=o style="z-index:5"><defs><radialGradient id=dg><stop offset=0 stop-color="#2a1416"/><stop offset=.8 stop-color="#120a0b"/><stop offset=1 stop-color="#050303"/></radialGradient></defs><g id=dl><circle r=568 fill="url(#dg)"/>${dial}</g><g id=hh><path d="M-17 60 L-8 -260 L0 -305 L8 -260 L17 60Z" fill="#e9dcd8"/></g><g id=mh><path d="M-12 80 L-6 -420 L0 -470 L6 -420 L12 80Z" fill="#FF3A3C"/><circle r=30 fill="#FF3A3C"/></g></svg>`,w);const hs=h.querySelector('#mh'),hh=h.querySelector('#hh'),dl=h.querySelector('#dl');
 const n=[['3','10a'],['2','10b'],['1','10c']].map(([s,k],i)=>[$(`<div class="abs big" style="left:0;width:1080px;text-align:center;top:640px;font-size:1000px;line-height:900px;text-shadow:0 0 60px rgba(0,0,0,.9),0 0 120px rgba(255,30,30,.7);z-index:8;transform-origin:50% 50%">${s}</div>`,w),19.65+i*.65]);
 const x=new Txt(w,270,[{w:[['Três,',V['10a'].words[0]],['dois,',V['10b'].words[0]],['um...',V['10c'].words[0]]]}]);
 return t=>{const u=t-19.5;T(a,{s:(1.02+u*.05)*.78,o:cl(u/.25),b:(1-cl(u/.4))*20,r:0});const k=Math.floor(cl((t-19.65)/.65,0,3)),f=cl((t-19.65-k*.65)/.14);const ang=-18+6*Math.min(3,(t<19.65?0:k+oB(f,3)));const z=(1.02+u*.05)*.78,m=r=>`translate(${CX} ${CY}) rotate(${r}) scale(${z})`;hs.setAttribute('transform',m(ang));hh.setAttribute('transform',m(ang/12));dl.setAttribute('transform',m(0));h.style.opacity=cl(u/.3);
  gl.style.opacity=.5+.5*Math.exp(-((t-19.65)%.65)*6);n.forEach(([e,a],i)=>{const p=P(t,a,.18),o=P(t,a+.47,.18);T(e,{s:mix(1.5,1,oQ(p))+(t-a)*.06+o*.25,o:p*(1-o),b:(1-p)*22+o*26})});x.tick(t)}
});
// fireworks painter
function fire(g,t,bursts,cols){g.clearRect(0,0,1080,1920);g.globalCompositeOperation='lighter';g.lineCap='round';for(const [x,y,a,R,s,ci] of bursts){const u=t-a;if(u<0||u>1.9)continue;const r=rng(s),n=110;for(let i=0;i<n;i++){const an=r()*6.283,v=R*(.35+.65*Math.sqrt(r())),k=r();const pos=q=>{const e=1-Math.exp(-3.1*q);return[x+Math.cos(an)*v*e,y+Math.sin(an)*v*e+130*q*q]};const [x1,y1]=pos(u),[x0,y0]=pos(Math.max(0,u-.09));const al=(1-u/1.9)**1.3*(u>.8?(.5+.5*Math.sin(u*50+i)):1);g.strokeStyle=cols[(ci+(k>.7))%cols.length];g.globalAlpha=al*.35;g.lineWidth=9;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.globalAlpha=al;g.lineWidth=2.8;g.stroke()}if(u<.18){const q=1-u/.18,G=g.createRadialGradient(x,y,0,x,y,420);G.addColorStop(0,`rgba(255,220,210,${q})`);G.addColorStop(1,'rgba(255,60,60,0)');g.globalAlpha=1;g.fillStyle=G;g.fillRect(x-420,y-420,840,840)}}g.globalAlpha=1}
// 11a — dark fireworks
scene(21.5,22.8,1,(w)=>{
 const TL=['t27','tsanta','t19','tfire','tbluey','t2santa','ttv','feed1','pol1'];const cols=[-40,330,700].map((x,c)=>{const g=$(`<div class=abs style="left:${x}px;top:0;width:350px;z-index:1"></div>`,w);for(let i=0;i<6;i++)$(`<img src="${img(TL[(i*2+c*3+(i>3))%9]+'.jpg')}" style="display:block;width:350px;height:430px;object-fit:cover;margin-bottom:20px;border-radius:14px;filter:grayscale(1) contrast(1.25) brightness(.62)">`,g);return g});
 $(`<div class=abs style="inset:0;z-index:2;background:radial-gradient(ellipse 80% 22% at 50% 18%,rgba(5,3,4,.95),transparent),linear-gradient(rgba(60,4,8,.35),rgba(20,2,4,.5))"></div>`,w);
 const c=$(`<canvas class=abs width=1080 height=1920 style="left:0;top:0;z-index:3"></canvas>`,w),g=c.getContext('2d');
 const B=[[540,860,21.5,620,1,0],[210,620,21.72,380,2,1],[880,700,21.88,420,3,0],[420,1150,22.1,400,4,2],[760,1060,22.3,460,5,0]];
 const x=new Txt(w,300,[{w:W('11',['E','no','final,','foi'])}]);
 return t=>{const u=t-21.5;cols.forEach((g,i)=>T(g,{y:(i%2?-560+u*150:-120-u*170),o:cl(u/.3)}));fire(g,t,B,['#FF4A44','#FFF3E6','#FFB9A8']);x.tick(t)}
});
// 11b — joy
scene(22.8,25.0,0,(w)=>{
 const ar=sub(w,'arch.png',{x:544,y:585,w:1180,z:4,f:'drop-shadow(0 20px 26px rgba(20,8,8,.3))'}),dg=sub(w,'d27.png',{x:532,y:850,w:910,z:7,f:'drop-shadow(0 22px 20px rgba(20,8,8,.35))'});const a=sub(w,'joy.png',{x:JX,y:JY,w:JW,cls:'fade',z:3});
 const R=rng(9);const bs=[...Array(9)].map((_,i)=>[new Bal(w,150+R()*150,{str:260,z:i<6?2:8}),[40,1050,20,1062,120,960,60,1040,930][i],[1000,1040,1420,1500,1750,1840,1990,2010,2060][i],R()*6]);
 const c=$(`<canvas class=abs width=1080 height=1920 style="left:0;top:0;z-index:9"></canvas>`,w),g=c.getContext('2d');const cf=[...Array(110)].map(()=>({x:R()*1080,y:-R()*1500-50,v:620+R()*520,w:12+R()*16,r:R()*6,s:3+R()*7,c:['#C4121C','#C4121C','#141313','#ffffff','#E9C46A'][R()*5|0]}));
 const x=new Txt(w,235,[{big:'a virada',t:22.84,size:270,d:.3},{w:W('11',['que','marcou.'],6),mt:14}]);
 return t=>{const u=t-22.8;const i=inS(t,22.8,.45);T(ar,{...i,s:i.s+u*.01});const i2=inS(t,22.98,.45);T(a,{...i2,s:i2.s+u*.02});const dq=P(t,23.12,.5);T(dg,{y:(1-oB(dq,1.3))*420,o:cl(dq*4),s:1+u*.01});bs.forEach(([b,x,y,p],k)=>{const q=oQ(P(t,22.8+k*.05,1.1));b.set(x+Math.sin(t*1.5+p)*14,mix(2500,y,q)-u*34,{r:Math.sin(t*1.8+p)*6,t:t+p,b:k>5?5:0})});
  g.clearRect(0,0,1080,1920);for(const f of cf){const y=f.y+f.v*(u+.55)*1.25;if(y<-40||y>1960)continue;g.save();g.translate(f.x+Math.sin(u*3+f.r)*40,y);g.rotate(f.r+u*f.s*.5);g.scale(1,Math.cos(u*f.s+f.r));g.fillStyle=f.c;g.fillRect(-f.w/2,-f.w*.35,f.w,f.w*.7);g.restore()}x.tick(t)}
});
// 12 — yours
scene(25.0,26.5,0,(w)=>{
 const pol=(f,c,x,y,wd,h,z)=>$(`<div class=pol style="left:${x}px;top:${y}px;width:${wd}px;z-index:${z}"><img src="${img(f)}" style="height:${h}px"><div>${c}</div></div>`,w);
 const ps=[[pol('tbluey.jpg','3 aninhos',40,700,430,380,2),-8,-600,25.02],[pol('tfire.jpg','Natal',600,680,430,380,2),7,600,25.10],[pol('t2santa.jpg','Papai Noel',30,1370,430,380,2),6,-600,25.18],[pol('t27.jpg','2027',610,1370,430,380,2),-6,600,25.26]];
 const me=$(`<div class=pol style="left:275px;top:905px;width:530px;z-index:6"><div style="height:500px;border:7px dashed var(--red);background:#F4E9E6;color:var(--red);font-family:ISerif;font-style:italic;font-size:430px;line-height:470px">?</div><div style="font-size:66px;line-height:122px;color:var(--red)">sua festa aqui</div></div>`,w);
 const x=new Txt(w,240,[{w:W('12',['Agora,','só','falta'])},{big:'a sua.',t:25.98,size:320,d:.24,mt:-22}]);
 return t=>{const u=t-25;for(const [e,r,x0,a] of ps){const q=oQ(P(t,a,.55));T(e,{r:r+(1-q)*(x0>0?26:-26)+u*.8,x:(1-q)*x0,y:(1-q)*140,o:cl(q*3),b:(1-q)*12+P(t,25.5,.4)*2.2})}
  const q=P(t,25.5,.42),h=t>26.02?spr(t-26.02,3,7)*.06:0;T(me,{s:q?oB(q,1.6)*(1+h):0,r:-2+Math.sin(t*3)*1,o:cl(q*4)});x.tick(t)}
});
// 13 — CTA
scene(26.5,30.0,0,(w)=>{
 ring(w,1330,400);const b=new Bal(w,560,{str:0,z:5,txt:`<div style="font-family:ISerif;font-style:italic;font-size:250px;line-height:190px">1</div><div style="font-weight:700;font-size:44px;line-height:52px;letter-spacing:-.01em">horário<br>pro dia 31</div>`});
 const sh=$(`<div class=abs data-f="blur(20px)" style="left:320px;top:1680px;width:440px;height:44px;border-radius:50%;background:rgba(20,8,8,.42);z-index:2"></div>`,w);
 const pill=$(`<div class=abs style="left:110px;width:860px;top:742px;height:150px;border-radius:80px;background:#141313;color:#fff;z-index:20;font-weight:700;font-size:74px;letter-spacing:-.025em;line-height:142px;text-align:center;box-shadow:0 30px 60px rgba(20,8,8,.35)">${HANDLE}</div>`,w);
 const tap=$(`<div class=abs style="left:480px;top:757px;width:120px;height:120px;border-radius:50%;border:8px solid #FF3A3C;z-index:22"></div>`,w);
 const cr=[pen(w,'M240 1240 l-74 -40',11),pen(w,'M216 1370 l-88 6',11),pen(w,'M250 1500 l-70 46',11),pen(w,'M840 1240 l74 -40',11),pen(w,'M864 1370 l88 6',11),pen(w,'M830 1500 l70 46',11)];
 const x=new Txt(w,232,[{w:W('13',['Entra','no','perfil'])},{big:'antes que',t:V['13'].words[3],size:216,d:.26,mt:-4},{big:'estoure.',t:V['13'].words.at(-1),size:216,d:.3,mt:-14}]);
 return t=>{const u=t-26.5,q=oB(P(t,26.55,.6),1.3);let s=.78;[26.9,27.6,28.3,29.0].forEach((a,i)=>{if(t>a)s+=.075*spr(t-a,3,7)});const tr=cl((t-27.6)/2.2);const jx=Math.sin(t*34)*3.2*tr,jr=Math.sin(t*25)*.9*tr;
  b.set(540+jx,mix(2500,1690,q),{s,sx:s*(1+.018*Math.sin(t*9)*tr),sy:s*(1-.018*Math.sin(t*9)*tr),r:jr,t});T(sh,{o:q*.9,s:s});
  const p=P(t,27.0,.45);const press=(t>28.75&&t<28.92)||(t>29.35&&t<29.5)?.95:1;T(pill,{s:(p?oB(p,1.8):0)*press*(1+.012*Math.sin(t*6)),o:cl(p*4)});pill.style.background=t>28.75?'#C4121C':'#141313';
  let tp=0;for(const a of[28.75,29.35]){const z=P(t,a,.4);if(z>0&&z<1)tp=z}T(tap,{s:mix(.4,1.7,oC(tp)),o:tp?1-tp:0});
  cr.forEach((c,i)=>{const f=Math.floor(t*6)%2;c(oC(P(t,28.3+(i%3)*.05,.2))*(f&&t>28.8?.8:1))});x.tick(t)}
});

// dust + grain + cuts
const dc=document.getElementById('dust').getContext('2d'),gc=document.getElementById('grain').getContext('2d'),fl=document.getElementById('flash');
const DR=rng(77),D=[...Array(26)].map(()=>({x:DR()*1080,y:DR()*1920,vx:(DR()-.5)*30,vy:-10-DR()*26,s:2+DR()*5,k:DR()>.55,p:DR()*6}));
const gr=[0,1,2].map(k=>{const c=document.createElement('canvas');c.width=540;c.height=960;const g=c.getContext('2d'),d=g.createImageData(540,960),r=rng(k+3);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=r()*255;d.data[i+3]=255}g.putImageData(d,0,0);return c});
window.seek=t=>{
 let cur;for(const s of S){const on=t>=s.t0&&t<s.t1;s.el.style.display=on?'block':'none';if(on)cur=s}
 const s=cur;s.w.style.transform='';s.tick(t);
 // exit: quick blur & zoom; entry: flash
 const o=P(t,s.t1-.13,.13),last=s.t1>=30;s.el.style.filter=!last&&o>0?`blur(${(o*o*20).toFixed(1)}px)`:'none';if(!last&&o>0)s.w.style.transform+=` scale(${1+o*o*.08})`;
 const en=P(t,s.t0,.16);fl.style.background=s.dark?'#000':'#fff';fl.style.opacity=Math.max(s.t0==0?0:(1-en)*.85,last?0:o*o*.55);if(s.t0==21.5){fl.style.background='#fff'}
 dc.clearRect(0,0,1080,1920);dc.strokeStyle=dc.fillStyle=s.dark?'#ffd9d4':'#1a1616';for(const d of D){const x=((d.x+d.vx*t+Math.sin(t+d.p)*14)%1080+1080)%1080,y=((d.y+d.vy*t)%1920+1920)%1920;if(x>130&&x<950&&y>200&&y<660)continue;dc.globalAlpha=.25+.45*(.5+.5*Math.sin(t*2+d.p));if(d.k){dc.lineWidth=2;dc.beginPath();dc.moveTo(x-d.s*1.5,y);dc.lineTo(x+d.s*1.5,y);dc.moveTo(x,y-d.s*1.5);dc.lineTo(x,y+d.s*1.5);dc.stroke()}else{dc.beginPath();dc.arc(x,y,d.s*.55,0,7);dc.fill()}}
 const f=Math.floor(t*15);gc.imageSmoothingEnabled=false;gc.drawImage(gr[f%3],0,0,1080,1920);
};
await document.fonts.load('italic 100px ISerif');await document.fonts.load('700 40px Sans');await document.fonts.load('600 40px Hand');
await Promise.all([...document.images].map(i=>i.decode().catch(()=>console.log('IMG FAIL',i.src))));
seek(0);window.ready=1;
