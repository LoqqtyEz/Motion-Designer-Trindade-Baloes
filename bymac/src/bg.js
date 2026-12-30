// Fundo de seda (dobras com borda nitida e degrade suave), claro ou escuro.
const FS=`precision highp float;uniform vec2 R;uniform float t,dk,zoom,rot,glow,seed;uniform vec2 off;uniform vec3 acc;
float cv(float x,float i){return .16*sin(x*1.7+i*2.1+t*.35+seed)+.09*sin(x*3.1-i*1.3+t*.22+seed*1.7)+.05*sin(x*.9+i*4.+t*.5);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.x;p=p/zoom;float c=cos(rot),s=sin(rot);p=mat2(c,-s,s,c)*p+off;
 vec3 L=mix(vec3(.985,.993,1.),vec3(.80,.905,1.),smoothstep(-.9,1.,p.x*.8+p.y*.5+.25*sin(t*.2)));
 vec3 D=mix(vec3(.012,.018,.032),vec3(.018,.045,.085),smoothstep(-.8,1.1,p.x*.7-p.y*.6));
 for(int k=0;k<5;k++){float i=float(k);float y=.72-i*.36+cv(p.x*(.8+.12*i),i)+p.x*(.42*sin(i*1.9+.6));
  float d=y-p.y;float soft=(k==1||k==3)?.16:.0022;float e=smoothstep(-soft,soft,d);
  float sh=exp(-max(d,0.)*(2.6+.7*i));float ln=exp(-max(d,0.)*38.);float side=.5+.5*sin(p.x*2.2+i*1.7+t*.18);
  vec3 lc=mix(vec3(.988,.995,1.),mix(vec3(.55,.80,1.),acc,.22),sh*(.35+.5*side));lc+=ln*.10*(1.-side);
  vec3 dc=mix(vec3(.010,.015,.028),acc*mix(.62,.20,1.-side),sh*sh*(.30+.7*side));dc+=acc*ln*.32*side;
  L=mix(L,lc,e*.92);D=mix(D,dc,e*.94);}
 float r=length((gl_FragCoord.xy-.5*R)/R.y);
 D*=1.-.55*smoothstep(.22,.62,r);D+=acc*glow*.34*exp(-r*r*16.);L=mix(L,vec3(1.),glow*.5*exp(-r*r*14.));
 vec3 col=mix(L,D,dk)+acc*vec3(.35,.55,.75)*1.6*dk*(1.-dk);col+=(h(gl_FragCoord.xy+t)-.5)*.012;gl_FragColor=vec4(col,1.);}`;
export function makeBG(canvas){
  const g=canvas.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});
  const sh=(ty,s)=>{const o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.log(g.getShaderInfoLog(o));return o};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
  const U=n=>g.getUniformLocation(p,n),u={};for(const n of['R','t','dk','zoom','rot','glow','off','acc','seed'])u[n]=U(n);
  const draw=(o={})=>{const q={t:0,dk:1,zoom:1,rot:0,glow:0,off:[0,0],acc:[.18,.56,.95],seed:0,...o};
    g.viewport(0,0,canvas.width,canvas.height);g.uniform2f(u.R,canvas.width,canvas.height);for(const n of['t','dk','zoom','rot','glow','seed'])g.uniform1f(u[n],q[n]);g.uniform2f(u.off,...q.off);g.uniform3f(u.acc,...q.acc);g.drawArrays(g.TRIANGLES,0,3)};
  // gera papeis de parede com o mesmo desenho
  const still=(w,h,o)=>{const W=canvas.width,H=canvas.height;canvas.width=w;canvas.height=h;draw(o);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(canvas,0,0);canvas.width=W;canvas.height=H;return c};
  return{draw,still}}
