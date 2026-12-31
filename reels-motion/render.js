// PARTE=k/n divide os quadros entre n processos
// node render.js still <pasta> t1,t2,... [q] [N]   |   node render.js full <pasta> <ini> <fim> [q] [N]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');
const [,,mode,dir,...a]=process.argv;fs.mkdirSync(dir,{recursive:true});
const mt={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.png':'image/png'};let name=i=>String(i).padStart(4,'0')+'.jpg';
const srv=http.createServer((r,s)=>{const u=decodeURI(r.url.split('?')[0]);if(r.method=='POST'){const c=[];r.on('data',d=>c.push(d));r.on('end',()=>{fs.writeFileSync(p.join(dir,name(u.split('/').pop())),Buffer.concat(c));s.end()});return}
  fs.readFile(p.join(__dirname,u=='/'?'src/index.html':u),(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',mt[p.extname(u)]||'text/html');s.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const g=await b.newPage({viewport:{width:1080,height:1920}});
 g.on('console',m=>{const t=m.text();if(!/GPU stall|GL Driver Message/.test(t))console.log(t.slice(0,600))});g.on('pageerror',m=>console.log('ERR',m.stack.slice(0,500)));
 const still=mode=='still';const q=still?(a[1]||.5):(a[2]||1),N=+(still?(a[2]||4):(a[3]||0));
 await g.goto(`http://localhost:${srv.address().port}/?q=${q}`);await g.waitForFunction('window.ready',null,{timeout:60000});const T0=Date.now();
 const fr=still?a[0].split(',').map(t=>Math.round(t*30)):Array.from({length:a[1]-a[0]},(_,i)=>+a[0]+i);let n=0;const [pk,pn]=(process.env.PARTE||'0/1').split('/').map(Number);
 for(const i of fr){if(i%pn!=pk)continue;if(!still&&fs.existsSync(p.join(dir,name(i))))continue;await g.evaluate(([i,N])=>shot(i,N,1),[i,N]);n++}
 console.log(n,'quadros',((Date.now()-T0)/1000).toFixed(1)+'s');await b.close();process.exit()});
