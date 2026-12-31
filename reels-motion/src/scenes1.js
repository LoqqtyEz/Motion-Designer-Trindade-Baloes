import {THREE,W,H,D,Q,RT,bg,cam2d,px,Sprite,Text,wipeMat,setJitter} from './engine.js';
import {E,an,kf,clamp,lerp,prog,spring,wob,wob0,wobs,rnd,mix3,hex} from './util.js';
import {Ball,Phone,Eye,Burst,Ribbon,world,matBlue,matGrey,matWhite,phys} from './assets3d.js';
import * as U from './ui.js';import {S,T} from './time.js';
export const L2=()=>({type:'2d',scene:new THREE.Scene(),cam:cam2d()});
export const L3=(env,k)=>({type:'3d',scene:world(env,k),cam:cam2d()});
const bzq=(a,b,c,k)=>(1-k)**2*a+2*(1-k)*k*b+k*k*c;
const INK='#0b1424',SKY='#4db4ff',BL='#1b62ff';
const mixc=(m,a,b,k)=>m.color.setRGB(...mix3(a,b,k));
const cG=new THREE.Color(0x8b9098),cB=new THREE.Color(0x0062ff);
// ================= 1 · PARADO (gancho) =================
export function s1(){const back=L2(),d3=L3('light',.95),fr=L2();
  const ph=new Phone({color:0x9aa1ad});d3.scene.add(ph);const fd=U.feed();ph.ui.add(fd);const st=U.status();ph.ui.add(st);ph.glass.visible=false;
  const ball=new Ball(matGrey());d3.scene.add(ball);const pl=[new THREE.Plane(),new THREE.Plane()];
  const sh=U.softShadow(1300,520,'30,36,50',.55);back.scene.add(sh);
  const t1=new Text('Parado,',{size:232,color:'#15181d',weight:680}),t2=new Text('ninguém',{size:150,color:'#15181d',weight:640}),t3=new Text('vê.',{size:212,serif:true,color:'#737a86'});
  fr.scene.add(t1,t2,t3);const dedo=U.disc(62,'rgba(20,24,32,.30)','rgba(255,255,255,.95)');fr.scene.add(dedo);
  const b=bg({});return{on:[0,S[2]],layers:[b,back,d3,fr],post:{glow:0},update(t){
    const life=prog(t,1.05,1.4);b.o={time:t*.25,light:1,seed:1.3,sat:lerp(0,1,E.soft(prog(t,1.4,1.7))),vig:.32};
    // camera: aproximacao lenta
    const push=E.out(prog(t,-.3,2.2));for(const l of[back,d3,fr])l.cam.position.set(0,0,D-an(t,0,2.4,0,150,E.lin));
    // feed: passa voando e freia; o dedo rola de novo e a bola resiste
    const sc=an(t,-.42,.72,0,1,E.out);const flick=an(t,.72,1.02,0,1,E.soft)-an(t,1.1,1.36,0,1,E.back);
    const foc=(U.FEED_N-1)*U.POST+94+290;const y0=ph.sh/2-20;const oy=y0-lerp(500,foc,sc)-flick*210;
    fd.set({x:290,y:oy+U.FEED_N*U.POST/2});st.set({x:290,y:48});
    // telefone reage ao salto (acao e reacao)
    const rec=t>T.salto?1-Math.exp(-(t-T.salto)*9):0;
    const mc=1-E.out(prog(t,-.10,.80));ph.put({x:540+mc*40,y:1262+rec*300-mc*560,z:-rec*500,s:1.02+mc*1.9,rx:-.10+rec*.55+an(t,0,2,.04,0,E.lin)+mc*.25,ry:an(t,0,2.3,-.24,-.13)+rec*.1-mc*.75,r:an(t,0,1.4,-.05,-.035)-mc*.30});
    ph.updateMatrixWorld(true);sh.set({x:560,y:1330+rec*300,z:-420,a:.9*(1-rec)});
    // bola: foto achatada -> infla -> amassa -> salta em arco ate a lente
    const pw=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(ph.matrixWorld);const pt=l=>({x:l.x+W/2,y:H/2-l.y,z:l.z});
    const r=122,infl=E.back(prog(t,1,1.26)),py=ph.sh/2-(foc-foc+y0-flick*210+ (lerp(500,foc,sc)*-1+foc))+0;const Py=ph.sh/2-(oy+foc);
    const ant=an(t,1.20,1.36,0,1,E.soft);const base=pt(pw(0,Py-22,ph.d/2+6+infl*r*.75));
    const inPhone=t<T.salto;ball.mat.color.copy(cG).lerp(cB,E.soft(life));ball.mat.roughness=lerp(.5,.34,life);ball.mat.clearcoat=lerp(.35,1,life);
    if(inPhone){ball.put({...base,r,s:1-.42*ant+.16*wobs(t,1.05,5,7)});ball.position.y-=r*.36*ant;ball.i.scale.z=lerp(.42,1,infl);ball.rotation.copy(ph.rotation)}
    else{const k=prog(t,T.salto,S[2]),e=E.quadIn(k)*.55+k*.45;const kk=Math.min(1,k*1.12);const x=bzq(base.x,850,540,kk),y=bzq(base.y,430,950,kk),z=bzq(base.z,700,2020,Math.pow(kk,1.05));ball.i.scale.z=1;ball.put({x,y,z,r,s:1+.55*(1-k)*Math.sin(Math.min(1,k*3)*1.57),ang:lerp(.35,-.2,k)})}
    const n=new THREE.Vector3(0,1,0).transformDirection(ph.matrixWorld);pl[0].setFromNormalAndCoplanarPoint(n,pw(0,-ph.sh/2+2,0));pl[1].setFromNormalAndCoplanarPoint(n.clone().negate(),pw(0,ph.sh/2-96,0));ball.mat.clippingPlanes=t<.7?pl:null;
    // texto
    const o=t>T.salto-.02?(t-T.salto+.02):0;const kick=E.in(prog(o,0,.3));
    t1.place(540,318,(i,g)=>({a:t<T.parado-.12?0:1,y:-kick*(700+i*60),r:-kick*(i-3)*.1,k:0,x:-kick*(i-3)*-60}));
    t2.std(t,396,492,{t0:T.ninguem,d:.34,st:.012,dy:46,acc:0,f:(i)=>({y:-kick*(620+i*50),x:kick*(i-4)*50})});
    t3.std(t,812,492,{t0:T.ve,d:.36,st:.03,dy:60,acc:0,f:(i)=>({y:-kick*(600+i*60),x:kick*(i+1)*60})});
    const dk=an(t,.52,.72,0,1,E.soft)-an(t,1.06,1.22,0,1,E.soft);dedo.set({x:850-flick*20,y:1560-flick*330,z:120,s:lerp(1.5,1,dk),a:dk*.95,blur:0});
  },ph}}
// ================= 2 · EM MOVIMENTO =================
const RI=33;
export function s2(){const tx=L2(),d3=L3('dark',1.05),fx=L2();const b=bg({});
  const a=new Text('Em',{size:178}),m=new Text('mov\u0131mento,',{size:178,weight:680}),n=new Text('ninguém',{size:178,weight:640}),q=new Text('esquece.',{size:300,serif:true,color:SKY,ls:-.03});
  tx.scene.add(a,m,n,q);const ball=new Ball();d3.scene.add(ball);const bu=[0,1,2].map(i=>new Burst(i==2?26:16,i*9+2,{R:[330,300,460][i]}));bu.forEach(x=>fx.scene.add(x));
  const X0=540,Y=[640,828,1040,1290];const left=X0-m.width/2;const gx=i=>X0+m.gl[i].gx;const top=828-178*.54;
  const ib=[gx(3)+1,828-178*.735];
  // pousos da bola: m -> e -> pingo do i
  const P=[[gx(0),top-66],[gx(5),top-58],[ib[0],ib[1]]],TT=[T.b1,T.b2,T.b3];
  return{on:[S[2],S[3]],layers:[b,fx,tx,d3],post:{glow:.2},end:{ball:ib},update(t){
    const zk=prog(t,T.zoom-.12,S[3]);const ez=E.in(zk);const d0=D-an(t,S[2],S[3]-.1,-60,70,E.lin),d1=RI*2400/400;const dist=Math.exp(lerp(Math.log(d0),Math.log(d1),ez));
    const tgt=px(...ib);const mv=E.soft(prog(ez,0,.75));const sk=(wob(t,T.b1,9,9)*10+wob(t,T.b2,9,9)*8+wob(t,T.b3,9,9)*6);
    for(const l of[tx,d3,fx]){l.cam.position.set(tgt.x*mv,tgt.y*mv+sk,dist);l.cam.near=Math.min(20,dist*.2)}
    b.o={time:t*.8,light:0,seed:.4,vig:.3,ox:mv*.0,oy:-(t-S[2]+.1)*.012,fill:[.05,.32,.98],fillk:1-E.soft(prog(t,S[2],S[2]+.36))};
    const im=(i)=>{let s=0;TT.forEach((tt,j)=>{const c=[0,5,3][j];const dd=Math.abs(i-c);s+=wobs(t-dd*.035,tt,4.2,6.5)*(j==2?.12:.30)*Math.exp(-dd*.8)});return s};
    const fade=1-E.soft(prog(ez,.4,.8));const zz={f:()=>({a:fade})};
    a.std(t,left+a.width/2+2,Y[0],{t0:T.em,d:.5,st:.05,dy:110,dx:-160,f:(i)=>({skew:.28*(1-E.out(prog(t,T.em,T.em+.7))),a:fade})});
    m.std(t,X0,Y[1],{t0:T.mov-.12,d:.5,st:.022,dy:120,dx:-220,f:i=>{const s=im(i);return{sy:1-s,sx:1+s*.35,skew:.3*(1-E.out(prog(t,T.mov+i*.02,T.mov+.7+i*.02))),a:fade}}});
    n.std(t,left+n.width/2+2,Y[2],{t0:T.ninguem2,d:.5,st:.022,dy:110,dx:-120,f:i=>({a:fade})});
    q.std(t,540,Y[3],{t0:T.esquece,d:.62,st:.032,dy:150,keep:1,f:(i)=>({a:fade,s:1+.12*wobs(t,T.esquece+i*.03+.1,3,6),y:-10*Math.sin(t*2.6+i*.55)*prog(t,T.zoom,S[3]-.1)})});
    // bola
    let r=RI,x,y,z=0,s=1,ang=0;const hop=(k,A,B,h)=>[lerp(A[0],B[0],k),lerp(A[1],B[1],k)-h*4*k*(1-k)];const sq=(t0,amp)=>{const u=t-t0;return u<0?1:u<.055?lerp(1.25,1-amp,u/.055):1-wob0(t,t0+.055,5.5,11)*amp};
    if(t<TT[0]){const k=prog(t,S[2],TT[0]);const e=1-Math.pow(1-k,2.3);z=lerp(2255,0,e);x=lerp(540,P[0][0],E.soft(k));y=lerp(950,P[0][1],k*k)-300*k*(1-k);r=lerp(122,66,k);s=1+.5*k*Math.min(1,(1-k)*9);ang=-.35*k}
    else if(t<TT[1]){const k=prog(t,TT[0]+.055,TT[1]);[x,y]=hop(k,P[0],P[1],210);r=lerp(66,58,k);s=k<=0?sq(TT[0],.42):1+.34*Math.abs(1-2*k);ang=(1-2*k)*.75;if(k<=0)y+=r*.3}
    else if(t<TT[2]){const k=prog(t,TT[1]+.055,TT[2]);[x,y]=hop(k,P[1],P[2],190);r=lerp(58,RI,k);s=k<=0?sq(TT[1],.40):1+.3*Math.abs(1-2*k);ang=-(1-2*k)*.6;if(k<=0)y+=r*.3}
    else{[x,y]=P[2];const u=t-TT[2];y-=Math.abs(Math.sin(Math.min(1,u/.5)*Math.PI*2))*26*Math.exp(-u*6);s=sq(TT[2],.32)}
    if(ez>0)s=lerp(s,1,Math.min(1,ez*20));ball.put({x,y,z,r,s,ang});
    bu.forEach((o,i)=>o.at(t,TT[i],P[i][0],P[i][1]+(i<2?48:0)));
  }}}
// ================= 3 · MULTIDAO (pull back + von Restorff) =================
export function s3(){const fr=L2(),d3=L3('dark',.95),wp={type:'fs',mat:wipeMat,on:false};const b=bg({});d3.all=true;const sc=d3.scene,cam=d3.cam;cam.near=.5;cam.far=400;sc.fog=new THREE.Fog(0x01040b,42,86);
  const N=[],col=25,rows=30,sp=3.05;for(let j=0;j<rows;j++)for(let i=-col;i<=col;i++){const x=(i+(j%2)*.5)*sp+(rnd(i*31+j*7)-.5)*.5,z=(j-9)*-sp*.88+(rnd(i*17+j*3)-.5)*.5;if(Math.hypot(x,z)<2.5||(z>0&&z<5.5&&Math.abs(x)<1.9))continue;if(z>30)continue;N.push([x,z,.86+rnd(i*5+j*11)*.22])}
  const gm=phys({color:0x59606b,roughness:.48,clearcoat:.5});const gf=new THREE.MeshStandardMaterial({color:0x59606b,roughness:.30});const M=new THREE.Matrix4(),c=new THREE.Color();
  const near=N.filter(p=>Math.hypot(p[0],p[1]-6)<13),far=N.filter(p=>Math.hypot(p[0],p[1]-6)>=13);
  const sets=[[near,40,26],[far,20,13]].map(([l,u,v])=>{const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,u,v),u>30?gm:gf,l.length);m.frustumCulled=false;l.forEach((p,i)=>{const w=.62+rnd(i+u)*.6;m.setColorAt(i,c.setRGB(w,w,w*1.02))});sc.add(m);return[m,l]});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({color:0x05080f}));fl.rotation.x=-Math.PI/2;fl.position.y=-1.001;sc.add(fl);
  const bt=U.softShadow(128,128,'0,0,0',1).u.map.value;const sm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,color:0,transparent:true,depthWrite:false,opacity:.95}),N.length);sm.frustumCulled=false;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));sc.add(sm);const V1=new THREE.Vector3(),V2=new THREE.Vector3();
  const ball=new THREE.Mesh(new THREE.SphereGeometry(1,72,48),matBlue());ball.frustumCulled=false;sc.add(ball);const gl=new THREE.PointLight(0x1f6bff,0,24,1.5);sc.add(gl);
  const ringT=new Burst(20,5,{R:300});fr.scene.add(ringT);
  const a=new Text('Todo dia,',{size:172,weight:660}),b1=new Text('disputa atenção',{size:128}),b2=new Text('com centenas',{size:128}),b3=new Text('de outras',{size:236,serif:true,color:SKY});
  const tg=U.pill('sua marca',null,{dark:true,h:92,fs:42}),ln=U.bar(4,150,2,'#bcdcff');fr.scene.add(a,b1,b2,b3,ln,tg);
  const v=new THREE.Vector3(),HP=[[T.disputa+.1,.34,2.2],[T.centenas-.05,.38,3.2],[T.outras-.14,.36,4.2]];
  return{on:[S[3],S[4]],layers:[b,d3,fr,wp],post:{glow:.18},update(t){const t0=S[3];
    const k=E.soft(prog(t,t0,t0+2.0)),dr=an(t,t0,S[4]+.3,0,1,E.lin);const dist=Math.exp(lerp(Math.log(6),Math.log(50),k))+dr*5*k;const el=lerp(0,.56,E.soft(prog(k,.08,1))),az=lerp(0,.30,k)-dr*.42*k;
    const la=new THREE.Vector3(0,lerp(0,4.6,k),lerp(0,-3,k));cam.position.set(Math.sin(az)*Math.cos(el)*dist,Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist).add(la);cam.lookAt(la);cam.updateMatrixWorld(true);
    const pop=(x,z)=>{const d=Math.hypot(x,z);return spring(t,t0+.42+Math.pow(d,.82)*.062+(z>0?.12:0),2.1,.5)};
    if(t<t0+2.8||!this.fim){for(const[m,l]of sets){l.forEach(([x,z,r],i)=>{const p=pop(x,z);M.makeScale(r*(1.25-.25*p)*Math.min(1,p*2),r*p,r*(1.25-.25*p)*Math.min(1,p*2)).setPosition(x,r*p-1,z);m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true}
      N.forEach(([x,z,r],i)=>{const p=Math.max(0,pop(x,z));V1.set(x+.15,-.99,z+.2);V2.set(4.2*r*p+1e-4,4.2*r*p+1e-4,1);M.compose(V1,q,V2);sm.setMatrixAt(i,M)});sm.instanceMatrix.needsUpdate=true;this.fim=t>t0+2.8}
    b.o={time:t*.5,light:0,seed:3,vig:.35,fill:[.004,.016,.043],fillk:E.soft(prog(t,t0+.02,t0+.42))};
    let y=0,s=1;for(const[h0,d,h]of HP){const u=t-h0;if(u>-.12&&u<=0)s=1-.34*E.soft((u+.12)/.12);else if(u>0&&u<d){const p=u/d;y=h*4*p*(1-p);s=1+.26*Math.abs(1-2*p)}else if(u>=d&&u<d+.45)s*=1-.34*wob(t,h0+d,6,10)}
    const L=t-(T.wipe-.30);let x=0;if(L>-.16&&L<=0)s=1-.45*E.soft((L+.16)/.16);if(L>0){const p=L/.62;y=44*p-6*p*p;x=26*p*p;s=1+.55*Math.min(1,p*6)}
    if(y<=0)y=s-1; ball.position.set(x,y,x*.2);const q2=1/Math.sqrt(s);ball.scale.set(q2,s,q2);ball.rotation.z=-Math.atan2(x,40)*1.2;gl.position.copy(ball.position);gl.intensity=k*130;
    fr.cam.position.z=D;v.copy(ball.position).project(cam);const bx=(v.x*.5+.5)*W,by=(.5-v.y*.5)*H;const R=2400/cam.position.distanceTo(ball.position);
    a.std(t,540,330,{t0:T.todo,t1:T.disputa-.24,out:.2,so:.006,d:.5,st:.024,dy:90});
    const tk=spring(t,T.suamarca,2.6,.45),to=E.in(prog(t,T.wipe-.42,T.wipe-.24));const ty=by-R-150+Math.sin(t*3)*4;
    ln.set({x:bx,y:by-R-14-62*E.out(prog(t,T.suamarca-.1,T.suamarca+.2)),sy:.8*E.out(prog(t,T.suamarca-.1,T.suamarca+.2)),a:(1-to)*(t>T.suamarca-.1)});tg.set({x:bx,y:ty-26,s:tk*(1-to),sx:1+.18*wobs(t,T.suamarca+.1,4,7),sy:1-.18*wobs(t,T.suamarca+.1,4,7),a:clamp(tk*3)});
    const o=T.wipe-.05;b1.std(t,540,262,{t0:T.disputa,t1:o,d:.5,st:.018,dy:80});b2.std(t,540,402,{t0:T.centenas-.2,t1:o+.02,d:.5,st:.018,dy:80});b3.std(t,540,610,{t0:T.outras-.05,t1:o+.04,d:.6,st:.03,dy:120,keep:1,f:i=>({s:1+.1*wobs(t,T.outras+i*.03,3,6)})});
    ringT.at(t,T.outras+.22,bx,by+R*.6);
    // wipe em 4 faixas
    wp.on=t>T.wipe;if(wp.on){const u=wipeMat.uniforms;const cl=['#0b3fe0','#2f86ff','#a9d8ff','#f3f8ff'];for(let i=0;i<4;i++){u.l.value[i]=lerp(-.12,1.22,E.inOut(prog(t,T.wipe+i*.045,T.wipe+i*.045+.37)));u.t.value[i]=-1;u.c.value[i].set(cl[i])}u.dir.value.set(.42,.907)}
  }}}
