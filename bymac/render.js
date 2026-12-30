// node render.js still [t1,t2,...]  -> quadros soltos em previa/
// node render.js full [a-b]         -> todos os quadros (motion blur de 4 a 32 subquadros, por acumulo de subquadros) em quadros/
const {chromium}=require('playwright'),h=require('http'),fs=require('fs'),p=require('path'),sharp=require('sharp');
sharp.concurrency(1);
const mode=process.argv[2]||'still',arg=process.argv[3]||'',FPS=30,SHUT=.72,NP=+process.env.PAGINAS||4,REFAZ=!!process.env.SO_RAPIDOS; // SO_RAPIDOS=1 refaz so os quadros de movimento muito rapido
const mt={'.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2'};
const srv=h.createServer((r,s)=>{const f=p.join(__dirname,decodeURI(r.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',mt[p.extname(f)]||'');s.end(d)})}).listen(0,main);
const LIN=new Float32Array(256).map((_,i)=>(i/255)**2.2),INV=new Uint8Array(4097).map((_,i)=>Math.round(255*(i/4096)**(1/2.2)));
const J=[[.5,.5],[.0,.33],[.75,.11],[.25,.67],[.62,.89],[.12,.03],[.87,.44],[.37,.78],[.94,.22],[.19,.56],[.69,.30],[.44,.96],[.06,.72],[.81,.61],[.31,.17],[.56,.83]];
async function main(){
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const mk=async()=>{const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('console',m=>/GPU stall|swiftshader/i.test(m.text())||console.log(m.text()));g.on('pageerror',m=>console.log('ERRO',m.message));await g.goto(`http://localhost:${srv.address().port}/src/index.html`);await g.waitForFunction('window.ready',{timeout:120000});return g};
  const cap=async(g,t,j,q=95)=>{await g.evaluate(([t,x,y])=>seek(t,x,y),[Math.max(0,t),j[0]-.5,j[1]-.5]);return g.screenshot({type:'jpeg',quality:q})};
  if(mode=='still'){const out=process.env.OUT||'previa';fs.mkdirSync(out,{recursive:true});const ts=arg.split(',').map(Number);let n=0;await Promise.all(Array.from({length:Math.min(NP,ts.length)},async()=>{const g=await mk();while(n<ts.length){const t=ts[n++];fs.writeFileSync(`${out}/${t.toFixed(2).padStart(5,'0')}.jpg`,await cap(g,t,[.5,.5],88))}}))}
  else{fs.mkdirSync('quadros',{recursive:true});const g0=await mk(),D=await g0.evaluate('DUR'),N=Math.round(D*FPS);const [a,z]=arg?arg.split('-').map(Number):[0,N];let n=a,ok=0,subs=0;const T0=Date.now();
    const raw=b=>sharp(b).raw().toBuffer(),small=b=>sharp(b).resize(135,240).greyscale().raw().toBuffer();
    const work=async g=>{while(n<Math.min(z,N)){const i=n++,f=`quadros/${String(i).padStart(4,'0')}.jpg`;if(fs.existsSync(f)&&!REFAZ)continue;const t=i/FPS,dt=SHUT/FPS;
      // mede o movimento dentro do quadro e decide quantos subquadros usar
      const A=await cap(g,t,J[0]),B=await cap(g,t+dt,J[1]);const[x,y]=await Promise.all([small(A),small(B)]);let d=0;for(let k=0;k<x.length;k++)d+=Math.abs(x[k]-y[k])>10?1:0;d/=x.length;
      const m=d<.002?4:d<.02?8:d<.06?12:d<.17?16:32;if(REFAZ&&m<32)continue;const acc=new Float32Array(1080*1920*3);const sum=async b=>{const r=await raw(b);for(let k=0;k<r.length;k++)acc[k]+=LIN[r[k]]};
      await sum(A);await sum(B);for(let s=1;s<m-1;s++)await sum(await cap(g,t+dt*s/(m-1),J[(s*7+1)%16]));
      const o=Buffer.allocUnsafe(acc.length);for(let k=0;k<acc.length;k++)o[k]=INV[(acc[k]/m*4096+.5)|0];
      await sharp(o,{raw:{width:1080,height:1920,channels:3}}).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toFile(f+'.tmp');fs.renameSync(f+'.tmp',f);ok++;subs+=m;if(ok%20==0)console.log(ok,'quadros',subs,'sub',((Date.now()-T0)/1000).toFixed(0)+'s')}};
    await Promise.all([g0,...await Promise.all(Array.from({length:NP-1},mk))].map(work));console.log('pronto',ok,'quadros',subs,'subquadros',(Date.now()-T0)/1000,'s')}
  await b.close();process.exit()}
