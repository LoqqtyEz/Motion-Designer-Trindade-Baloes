// Uso: node render.js still 1.5,3.2  |  node render.js full  |  node render.js eventos
const{chromium}=require('playwright'),h=require('http'),fs=require('fs'),p=require('path');
const[mode,arg]=process.argv.slice(2),ROOT=p.join(__dirname,'..'),FPS=60,OBT=1/50,NW=+process.env.NW||4,OUT=process.env.OUT||p.join(__dirname,'quadros');
const mt={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.json':'application/json','.woff2':'font/woff2'};
const srv=h.createServer((r,s)=>{const f=p.join(ROOT,decodeURI(r.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',mt[p.extname(f)]||'');s.end(d)})}).listen(0,async()=>{
 fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const mk=async()=>{const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('console',m=>{if(!/GL Driver/.test(m.text()))console.log(m.text())});g.on('pageerror',m=>console.log('ERRO',m.message));await g.goto(`http://localhost:${srv.address().port}/${p.basename(__dirname)}/src/index.html`);await g.waitForFunction('window.ready',null,{timeout:25000});return g};
 if(mode=='eventos'){const g=await mk();fs.writeFileSync(p.join(__dirname,'audio/eventos.json'),JSON.stringify((await g.evaluate('EV')).sort((a,b)=>a[0]-b[0])))}
 else if(mode=='still'){const ts=arg.split(',');let n=0;await Promise.all([...Array(Math.min(NW,ts.length))].map(async()=>{const g=await mk();while(n<ts.length){const t=+ts[n++];await g.evaluate(t=>seek(t),t);await g.screenshot({path:`${OUT}/${t.toFixed(2).padStart(5,'0')}.jpg`,type:'jpeg',quality:88})}}))}
 else{ // cada quadro vira de 1 a 12 subamostras, conforme a velocidade do movimento
  const T0=Date.now();let n=+process.env.INI||0,tot=0;const N=+process.env.FIM||1e9;await Promise.all([...Array(NW)].map(async()=>{const g=await mk(),dur=await g.evaluate('DUR'),M=Math.min(N,Math.round(dur*FPS));while(n<M){const i=n++,id=String(i).padStart(4,'0');if(fs.existsSync(`${OUT}/${id}.ok`))continue;const t=i/FPS,d=await g.evaluate(([t,o])=>mov(t,o),[t,OBT]);const k=Math.max(1,Math.min(12,Math.ceil(d/8)));
   for(let j=0;j<k;j++){await g.evaluate(t=>seek(t),t+OBT*(k>1?(j+.5)/k:.5));await g.screenshot({path:`${OUT}/${id}_${String(j).padStart(2,'0')}.jpg`,type:'jpeg',quality:93})}tot+=k;fs.writeFileSync(`${OUT}/${id}.ok`,String(k));if(i%60==0)console.log(id,k,((Date.now()-T0)/1000).toFixed(0)+'s',tot)}}));console.log('fim',tot,(Date.now()-T0)/1000)}
 await b.close();process.exit()});
