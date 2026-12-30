// Fundo de seda (WebGL): camadas de tecido com borda nitida de um lado e degrade do outro.
const FS=`precision highp float;uniform vec2 R;uniform float T,D,Z,A;uniform vec2 O;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// dobra: x ao longo, devolve sombra 0..1
float fold(vec2 p,float a,float y0,float am,float fr,float ph,float w){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p;
 float y=y0+am*sin(p.x*fr+ph)+am*.45*sin(p.x*fr*1.9-ph*1.3);float d=p.y-y;float ww=w*(.55+.75*n(vec2(p.x*1.4+ph,ph*.4)));
 float vis=smoothstep(.02,.75,n(vec2(p.x*1.1-ph*.6,ph*.3+y0*7.))*1.25);
 return smoothstep(-.0022,.0030,d)*exp(-max(d,0.)/ww)*vis;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(uv-.5)*vec2(R.x/R.y,1.);p=p/Z+O;float t=T;
 float a=fold(p,-.42+A,.13,.10,2.6,t*.55+.4,.19),b=fold(p,.30+A,-.06,.09,2.9,-t*.45+2.1,.24),c=fold(p,-.95+A,.02,.07,3.1,t*.38+4.,.16),d=fold(p,.62+A,-.30,.08,2.3,t*.5+1.2,.20);
 float g1=n(p*1.9+vec2(t*.16,-t*.1)),g2=n(p*1.3+vec2(-t*.12,t*.14)+7.);
 vec3 L=mix(vec3(.965,.985,1.),vec3(.80,.905,1.),smoothstep(.35,.95,g1)*.75);L=mix(L,vec3(1.,1.,1.),smoothstep(.45,.9,g2)*.8);
 L=mix(L,vec3(1.,.90,.76),smoothstep(.75,.1,uv.x)*smoothstep(.70,.05,uv.y)*.40);
 L=mix(L,vec3(.36,.64,1.),a*.55);L=mix(L,vec3(.54,.78,1.),b*.60);L=mix(L,vec3(.24,.50,.99),c*.34);L=mix(L,vec3(.84,.94,1.),d*.8);
 vec3 K=mix(vec3(.004,.009,.030),vec3(.012,.034,.110),smoothstep(.3,.95,g1)*.85);
 K+=vec3(.012,.165,.66)*a*.62+vec3(.010,.13,.56)*b*.62+vec3(.05,.10,.52)*c*.55+vec3(.02,.09,.30)*d*.5;
 K*=mix(.38,1.,smoothstep(.95,.25,length((uv-vec2(.5,.56))*vec2(1.1,1.25))));
 gl_FragColor=vec4(mix(L,K,D),1.);}`;
export function seda(cv){
 const g=cv.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,alpha:false});
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.log('SHADER',g.getShaderInfoLog(o));return o};
 const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);
 const U=Object.fromEntries(['R','T','D','Z','O','A'].map(k=>[k,g.getUniformLocation(p,k)]));
 return({t,d,z=1,x=0,y=0,a=0})=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.T,t);g.uniform1f(U.D,d);g.uniform1f(U.Z,z);g.uniform1f(U.A,a);g.uniform2f(U.O,x,y);g.drawArrays(g.TRIANGLES,0,3)}}
