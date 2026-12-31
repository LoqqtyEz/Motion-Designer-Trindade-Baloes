#!/usr/bin/env node
// Roteiro JSON → vídeo vertical 1080x1920. Veja o README.md.
const fs=require('fs'),P=require('path'),http=require('http'),os=require('os'),{spawnSync,spawn}=require('child_process');
const ARG=process.argv.slice(2),op=n=>ARG.includes('--'+n),val=n=>{const i=ARG.indexOf('--'+n);return i>=0&&ARG[i+1]&&!ARG[i+1].startsWith('--')?ARG[i+1]:null};
const arq=ARG[0];if(!arq||arq.startsWith('--')){console.log('Uso: node gerar.js roteiros/trindade.json [--previa [1.5,3,8]] [--rascunho] [--sem-voz] [--processos 4]');process.exit(1)}
const R=__dirname,roteiro=JSON.parse(fs.readFileSync(arq,'utf8')),nome=roteiro.nome||P.basename(arq,'.json'),S=P.join(R,'saida',nome);fs.mkdirSync(S,{recursive:true});
const temas=JSON.parse(fs.readFileSync(P.join(R,'temas.json'),'utf8'));if(typeof roteiro.tema!='object'){if(!temas[roteiro.tema||'festa'])throw Error('tema desconhecido: '+roteiro.tema+' (há: '+Object.keys(temas).join(', ')+')');roteiro.tema=temas[roteiro.tema||'festa']}
const PY=process.env.PYTHON||'python3',roda=(c,a)=>{const r=spawnSync(c,a,{stdio:'inherit'});if(r.error||r.status)throw Error(`falhou: ${c} ${a[0]} ${r.error?.message||''}`)};
const base=P.dirname(P.resolve(arq,'..')),liberados=new Map([roteiro.marca.logo,roteiro.marca.feed,...(roteiro.marca.fotos||[])].filter(Boolean).map(f=>[f,P.resolve(base,f)]));
const tipo={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
(async()=>{
 const {planejar}=await import('./motor/tempos.mjs');
 // 1. voz (só refaz se o texto mudou)
 let voz={};if(!op('sem-voz')&&roteiro.cenas.some(c=>c.fala)){const vj=P.join(S,'voz','voz.json'),ch=P.join(S,'voz','chave.txt'),gd=P.join(R,'vozes',nome);const chave=JSON.stringify([roteiro.voz,roteiro.cenas.map(c=>[c.fala,c.pronuncia,c.velocidade]),fs.existsSync(gd)?fs.readdirSync(gd).map(f=>[f,fs.statSync(P.join(gd,f)).mtimeMs]):0]);
  if(!fs.existsSync(vj)||!fs.existsSync(ch)||fs.readFileSync(ch,'utf8')!=chave){roda(PY,[P.join(R,'audio/voz.py'),arq,P.join(S,'voz')]);fs.writeFileSync(ch,chave)}voz=JSON.parse(fs.readFileSync(vj,'utf8'))}
 // 2. linha do tempo
 const plano=planejar(roteiro,voz),total=Math.round(plano.duracao*plano.fps);fs.writeFileSync(P.join(S,'plano.json'),JSON.stringify(plano,null,1));console.log(`${plano.cenas.length} cenas, ${plano.duracao.toFixed(2)} s, ${total} quadros`);
 // 3. imagens
 const previa=op('previa'),dirQ=P.join(S,previa?'previa':'quadros');fs.rmSync(dirQ,{recursive:true,force:true});fs.mkdirSync(dirQ,{recursive:true});
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
  if(q.method=='PUT'&&/^\/quadro\/\d+$/.test(u)){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{fs.writeFileSync(P.join(dirQ,u.slice(8).padStart(5,'0')+'.jpg'),Buffer.concat(b));r.end()});return}
  if(u=='/plano.json'){r.setHeader('content-type',tipo['.json']);return r.end(JSON.stringify(plano))}
  const f=u=='/arquivo'?liberados.get(new URL(q.url,'http://x').searchParams.get('c')):/^\/(motor|node_modules)\//.test(u)?P.join(R,P.normalize(u)):null;if(!f){r.statusCode=404;return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',tipo[P.extname(f).toLowerCase()]||'application/octet-stream');r.end(d)})});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const {chromium}=require('playwright'),navs=[],lanca=()=>chromium.launch({args:process.env.GPU?['--use-angle='+process.env.GPU,'--ignore-gpu-blocklist']:[]});
 const rasc=op('rascunho'),q=rasc?'escala=.5&min=3&max=9':'escala=1';
 // um navegador por processo: cada um tem seu próprio motor gráfico e usa um núcleo inteiro
 const abre=async()=>{const nav=await lanca();navs.push(nav);const g=await nav.newPage();g.on('pageerror',e=>{console.error('ERRO na cena:',e.stack);process.exit(1)});g.on('console',m=>m.type()=='error'&&!/GPU stall/.test(m.text())&&console.error(m.text().slice(0,1500)));await g.goto(`http://127.0.0.1:${srv.address().port}/motor/index.html?${q}`);await g.waitForFunction('window.pronto',null,{timeout:180000});return g};
 const lista=previa?(val('previa')?val('previa').split(',').map(t=>Math.round(+t*plano.fps)):plano.cenas.flatMap(c=>[.35,.75].map(k=>Math.round((c.t0+(c.t1-c.t0)*k)*plano.fps)))):[...Array(total).keys()];
 let n=0,feito=0;const t0=Date.now(),K=Math.min(lista.length,+(val('processos')||Math.max(1,Math.min(4,os.cpus().length))));
 await Promise.all([...Array(K)].map(async(_,k)=>{const g=await abre();if(!k)fs.writeFileSync(P.join(S,'eventos.json'),JSON.stringify(await g.evaluate('window.eventos')));while(n<lista.length){const i=lista[n++];const N=await g.evaluate(i=>window.render(i),i);if(op('medir'))console.log(i,N,Date.now()-t0);if(++feito%60==0){const s=(Date.now()-t0)/1000;console.log(`${feito}/${lista.length} quadros · ${s.toFixed(0)} s · faltam ~${(s/feito*(lista.length-feito)).toFixed(0)} s`)}}}));
 await Promise.all(navs.map(n=>n.close()));srv.close();console.log(`imagens prontas em ${((Date.now()-t0)/1000).toFixed(0)} s`);
 if(previa){console.log('prévia em',dirQ);process.exit(0)}
 // 4. trilha + efeitos + voz  5. montagem
 roda(PY,[P.join(R,'audio/trilha.py'),S]);
 const cor='scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p',saida=P.join(S,nome+(rasc?'_rascunho':'')+'.mp4');
 roda('ffmpeg',['-v','error','-y','-framerate',plano.fps,'-i',P.join(dirQ,'%05d.jpg'),'-i',P.join(S,'mix.wav'),'-vf',cor,'-c:v','libx264','-preset','slow','-crf','17','-maxrate','14M','-bufsize','20M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','256k','-t',plano.duracao.toFixed(3),'-movflags','+faststart',saida].map(String));
 if(!op('manter-quadros'))fs.rmSync(dirQ,{recursive:true,force:true});console.log('Vídeo pronto:',saida);process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
