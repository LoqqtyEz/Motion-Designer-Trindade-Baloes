// Fundo de seda (dobras macias com borda nitida), claro ou escuro, ambar ou gelo.
const VS=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;uniform vec2 R;uniform float T,escuro,frio,forca,giro,zoom;uniform vec2 desl;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float curva(float x,float i,float t){return .30*sin(x*1.15+i*1.9+t*.55)+.13*sin(x*2.3-i*2.7-t*.38)+.05*sin(x*4.1+i+t*.7);}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.x;float a=-.42+giro;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(u/zoom)+desl;
 vec3 cream=vec3(1.,.985,.965),pele=vec3(1.,.925,.835),amb=vec3(1.,.70,.33);
 vec3 preto=vec3(.018,.012,.008),marrom=vec3(.075,.038,.010),brasa=vec3(.62,.30,.035);
 vec3 gelo0=vec3(.94,.97,1.),gelo1=vec3(.80,.89,1.),gelo2=vec3(.42,.66,.98);
 vec3 ng0=vec3(.008,.012,.022),ng1=vec3(.012,.035,.075),ng2=vec3(.05,.27,.62);
 vec3 A=mix(mix(cream,gelo0,frio),mix(preto,ng0,frio),escuro),B=mix(mix(pele,gelo1,frio),mix(marrom,ng1,frio),escuro),C=mix(mix(amb,gelo2,frio),mix(brasa,ng2,frio),escuro);
 vec3 col=mix(A,B,smoothstep(-.6,.9,q.y));
 for(int k=0;k<5;k++){float i=float(k);float y0=.92-i*.44+.05*sin(T*.4+i*2.);float d=y0+curva(q.x*1.05,i,T)-q.y;
  float aa=.0016+.004*abs(sin(i*3.+q.x*1.4+T*.3));float m=smoothstep(-aa,aa,d);
  float sombra=exp(-max(-d,0.)*9.);col*=1.-sombra*(1.-m)*mix(.10,.55,escuro);
  float brilho=exp(-max(d,0.)*mix(4.2,3.4,escuro));float massa=.5+.5*sin(q.x*1.7+i*2.3+T*.45);
  vec3 c=mix(A,B,.5+.5*sin(i*1.7+q.x));c=mix(c,C,brilho*massa*mix(.85,.95,escuro)*forca);
  c+=mix(vec3(.06),mix(vec3(.10,.055,.012),vec3(.02,.05,.11),frio),escuro)*exp(-max(d,0.)*46.)*(.4+.6*massa);
  col=mix(col,c,m);}
 float r=length(u*vec2(1.,.62));col*=mix(1.-.10*r*r,1.-1.05*smoothstep(.12,.72,r),escuro);
 float l=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y)/7.));col+=(l-.5)*mix(.006,.0045,escuro);
 col+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.018;gl_FragColor=vec4(col,1.);}`;
export function criaSeda(cv){const g=cv.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,alpha:false});
 const S=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
 const p=g.createProgram();g.attachShader(p,S(g.VERTEX_SHADER,VS));g.attachShader(p,S(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'p');g.vertexAttribPointer(g.getAttribLocation(p,'p'),2,g.FLOAT,false,0,0);
 const U={};for(const n of['R','T','escuro','frio','forca','giro','zoom','desl'])U[n]=g.getUniformLocation(p,n);
 return({t,escuro=0,frio=0,forca=1,giro=0,zoom=1,x=0,y=0})=>{g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.T,t);g.uniform1f(U.escuro,escuro);g.uniform1f(U.frio,frio);g.uniform1f(U.forca,forca);g.uniform1f(U.giro,giro);g.uniform1f(U.zoom,zoom);g.uniform2f(U.desl,x,y);g.drawArrays(g.TRIANGLES,0,3)}}
