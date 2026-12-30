// node render.js still 1,2.5,...   -> quadros soltos em previa/
// node render.js eventos           -> eventos.json (tempos dos efeitos sonoros)
// node render.js full quadros [ini fim] -> todos os quadros, com motion blur por acumulo de subquadros
const {chromium}=require('playwright'),h=require('http'),fs=require('fs'),p=require('path'),{spawn}=require('child_process');
const [modo,arg,a0,a1]=process.argv.slice(2),FPS=30,OBT=.62; // OBT = obturador (fracao do quadro que fica "aberto")
const mt={'.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'};
const srv=h.createServer((r,s)=>{const f=p.join(__dirname,decodeURI(r.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',mt[p.extname(f)]||'text/plain');s.end(d)})}).listen(0,async()=>{
 const nova=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('console',m=>{if(m.type()=='error')console.log(m.text())});g.on('pageerror',m=>console.log('ERRO',m.stack));await g.goto(`http://localhost:${srv.address().port}/src/index.html`);await g.waitForFunction('window.ready',{timeout:60000});const c=await g.context().newCDPSession(g);
  return{b,g,foto:async(q=92)=>Buffer.from((await c.send('Page.captureScreenshot',{format:'jpeg',quality:q,optimizeForSpeed:true})).data,'base64')}};
 if(modo=='still'){const d=process.env.OUT||'previa';fs.mkdirSync(d,{recursive:true});const ts=arg.split(',').map(Number),W=+process.env.N||2;let n=0;await Promise.all([...Array(Math.min(W,ts.length))].map(async()=>{const x=await nova();while(n<ts.length){const t=ts[n++];await x.g.evaluate(t=>seek(t),t);fs.writeFileSync(`${d}/${t.toFixed(2).padStart(5,'0')}.jpg`,await x.foto(86))}await x.b.close()}))}
 else if(modo=='eventos'){const x=await nova();fs.writeFileSync('eventos.json',JSON.stringify(await x.g.evaluate(()=>({dur:DUR,cortes,eventos})),null,0));console.log(await x.g.evaluate(()=>cortes.map(c=>c[0]+' '+c[1].toFixed(2)).join(' | ')+' | '+DUR));await x.b.close()}
 else{fs.mkdirSync(arg,{recursive:true});const T0=Date.now(),W=+process.env.N||4;let n,N,ini;await Promise.all([...Array(W)].map(async()=>{const x=await nova();const D=await x.g.evaluate('DUR'),B=await x.g.evaluate('borroes');ini??=+(a0??0);N??=Math.min(+(a1??1e9),Math.round(D*FPS));n??=ini;
   while(n<N){const i=n++,o=`${arg}/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(o))continue;const t=i/FPS,k=B.some(([a,b])=>t>=a-.04&&t<=b+.02)?8:3,F=[];
    for(let j=0;j<k;j++){await x.g.evaluate(t=>seek(t),t+(j+.5)/k*OBT/FPS);F.push(await x.foto())}
    await new Promise((ok,er)=>{const q=spawn('ffmpeg',['-v','error','-y','-threads','1','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf',`tmix=frames=${k}:weights='${Array(k).fill(1).join(' ')}',select='eq(n\\,${k-1})'`,'-frames:v','1','-q:v','2',o+'.tmp.jpg']);q.stderr.on('data',d=>console.log(''+d));q.on('close',c=>c?er(c):(fs.renameSync(o+'.tmp.jpg',o),ok()));q.stdin.on('error',()=>{});for(const f of F)q.stdin.write(f);q.stdin.end()})}
   await x.b.close()}));console.log('quadros',ini,N,'em',((Date.now()-T0)/1000).toFixed(0)+'s')}
 process.exit()});
