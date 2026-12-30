const {chromium}=require('playwright'),h=require('http'),fs=require('fs'),p=require('path');
const mode=process.argv[2],arg=process.argv[3],q=process.argv[4]||'';
const mt={'.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2'};
const srv=h.createServer((r,s)=>{const f=p.join(__dirname,decodeURI(r.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',mt[p.extname(f)]||'');s.end(d)})}).listen(0,async()=>{
const b=await chromium.launch();const mk=async()=>{const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('console',m=>console.log(m.text()));g.on('pageerror',m=>console.log('ERR',m.message));await g.goto(`http://localhost:${srv.address().port}/src/index.html?${q}`);await g.waitForFunction('window.ready',{timeout:60000});return g};
if(mode=='still'){fs.mkdirSync(process.env.OUT,{recursive:true});const g=await mk();for(const t of arg.split(',')){await g.evaluate(t=>seek(t),+t);await g.screenshot({path:`${process.env.OUT}/${(+t).toFixed(2).padStart(5,'0')}.jpg`,type:'jpeg',quality:85})}}
else{const dir=arg;fs.mkdirSync(dir,{recursive:true});let n=0;const N=3600,T0=Date.now();await Promise.all([0,1,2,3].map(async()=>{const g=await mk();while(n<N){const i=n++;const f=`${dir}/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(f))continue;await g.evaluate(t=>seek(t),Math.floor(i/4)/30+(i%4)/240+1e-4);await g.screenshot({path:f,type:'jpeg',quality:96})}}));console.log('done',(Date.now()-T0)/1000)}
await b.close();process.exit()})
