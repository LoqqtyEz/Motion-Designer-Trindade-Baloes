import * as THREE from 'three';
// Estúdio fotográfico calculado no próprio shader: caixas de luz, brilho de borda e cor do tema.
const ESTUDIO=`
uniform float uClaro;uniform vec3 uBrilho;
float caixa(vec3 d,vec3 c,vec2 s,float r){c=normalize(c);vec3 u=normalize(cross(vec3(0.,1.,.001),c)),w=cross(c,u);float k=dot(d,c);if(k<.02)return 0.;
 vec2 q=abs(vec2(dot(d,u),dot(d,w))/k)-s;float m=length(max(q,0.))+min(max(q.x,q.y),0.);return smoothstep(r,-r,m);}
vec3 ambiente(vec3 d,float r){
 float h=smoothstep(-.75-r,.75+r,d.y);
 vec3 noite=mix(vec3(.02,.012,.016),vec3(.16,.12,.14),h)+uBrilho*(.55*smoothstep(-.1,-1.,d.z)+.35*smoothstep(.2,-.9,d.y));
 vec3 dia=mix(vec3(.30,.22,.20),vec3(.98,.97,.96),h);
 vec3 c=mix(noite,dia,uClaro);
 c+=vec3(1.,.97,.93)*caixa(d,vec3(-.62,.62,.62),vec2(.27,.36),.035+r)*mix(13.,12.,uClaro);
 c+=vec3(1.)*caixa(d,vec3(.92,.22,.30),vec2(.10,.85),.03+r)*mix(6.5,6.,uClaro);
 c+=vec3(1.)*caixa(d,vec3(.1,1.,.02),vec2(.55,.12),.30+r)*.9;
 c+=mix(uBrilho*3.2+.4,vec3(1.6),uClaro)*caixa(d,vec3(-.9,-.25,-.32),vec2(.14,.9),.05+r);
 return c;}
// metalizado vive de contraste: faixas claras e escuras refletidas
vec3 cromo(vec3 d,float r){float y=d.y+.10*sin(d.x*3.);vec3 c=ambiente(d,r);
 c+=mix(1.05,.55,uClaro)*smoothstep(.30,.0,abs(y-.34));c+=mix(.50,.35,uClaro)*smoothstep(.22,.0,abs(y+.42));c*=1.-mix(.55,.62,uClaro)*smoothstep(.20,.0,abs(y+.02));
 c+=.55*smoothstep(.45,.95,d.z);return c;}
// comprime só o brilho e preserva a cor: vermelho continua vermelho, amarelo não vira verde
vec3 filme(vec3 x){float m=max(max(x.r,x.g),max(x.b,1e-4)),k=m<.62?m:.62+.38*(1.-exp(-(m-.62)/.38));return mix(x*(k/m),vec3(k),smoothstep(1.1,4.5,m)*.92);}
vec3 linear(vec3 c){return pow(c,vec3(2.2));}
vec3 tela(vec3 c){return pow(filme(c),vec3(1./2.2));}
`;
const VERT=`
#ifdef CACHO
attribute vec3 aCor,aCentro,aLuz;attribute float aOrdem;uniform float uMonta;varying vec3 vCor,vLuz;
#endif
varying vec3 vN,vP;varying vec2 vUv;varying vec3 vL;
void main(){vec3 p=position,n=normal;
#ifdef CACHO
 float k=clamp((uMonta*1.35-aOrdem)/.35,0.,1.);float j=k-1.,e=k<=0.?0.:1.+2.4*j*j*j+1.4*j*j;
 p=aCentro+(p-aCentro)*e;vCor=aCor;vLuz=vec3(mix(1.,aLuz.x,smoothstep(.5,1.,uMonta)),mix(1.,aLuz.y,smoothstep(.5,1.,uMonta)),aLuz.z);
#endif
 mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(p,1.);vN=mat3(m)*n;vP=w.xyz;vUv=uv;vL=position;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG=ESTUDIO+`
uniform vec3 uCor;uniform float uMetal,uFosco,uEmissao,uAlfa,uTranslucido;uniform sampler2D uMapa;uniform vec4 uJanela;
varying vec3 vN,vP;varying vec2 vUv;varying vec3 vL;
#ifdef CACHO
varying vec3 vCor,vLuz;
#endif
#ifdef USE_INSTANCING_COLOR
#endif
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);
 #ifdef DUPLA
 if(!gl_FrontFacing)N=-N;
 #endif
 vec3 cor=uCor;float metal=uMetal,ao=1.,sol=1.;
 #ifdef CACHO
 cor=vCor;metal=vLuz.z;ao=vLuz.x;sol=vLuz.y;
 #endif
 #ifdef MAPA
 cor=texture2D(uMapa,uJanela.xy+vUv*uJanela.zw).rgb;
 #endif
 cor=linear(cor);
 vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
 vec3 key=normalize(vec3(-.55,.68,.62));float dif=dot(N,key);
 // látex: luz que atravessa a borracha deixa a borda viva, nunca cinza
 float wrap=pow(smoothstep(-.62,1.,dif),1.35)*mix(.30,1.,sol);
 vec3 amb=mix(mix(vec3(.035,.025,.03),vec3(.13),N.y*.5+.5)+uBrilho*.45*smoothstep(.25,-1.,N.y),mix(vec3(.30,.26,.25),vec3(.52),N.y*.5+.5),uClaro);
 ao=pow(ao,1.35);vec3 som=mix(cor*.30,vec3(1.),ao);
 vec3 d=cor*(wrap*mix(1.02,1.06,uClaro)+amb)*som;
 d+=cor*mix(vec3(1.),cor,.4)*uTranslucido*(pow(1.-nv,2.4)*mix(.16,.34,uClaro)+.16*smoothstep(.1,-.9,dif))*mix(.6,1.,ao);
 float F=.045+mix(.75,.42,uClaro)*fr;
 vec3 lat=d+ambiente(R,uFosco)*F*mix(.35,1.,ao)*(1.-.75*uEmissao);
 vec3 ref=cromo(R,uFosco+.03);
 vec3 met=mix(cor,vec3(1.),fr*.6)*(ref+.16*wrap)*mix(.22,1.,ao);
 vec3 c=mix(lat,met,metal);
 c=tela(c);
 #ifdef MAPA
 c=mix(c,texture2D(uMapa,uJanela.xy+vUv*uJanela.zw).rgb+tela(ambiente(R,uFosco)*F*.5)*mix(.30,.12,uClaro),uEmissao);
 #endif
 #ifdef VIDRO
 float b=clamp(F*1.5+pow(1.-nv,2.)*.35,0.,1.);vec3 q=tela(ambiente(R,.02)*F*1.6+cor*.25);gl_FragColor=vec4(q,clamp(max(max(q.r,q.g),q.b)*.9+b*.25,0.,1.)*uAlfa);return;
 #endif
 gl_FragColor=vec4(c,uAlfa);}`;
const branco=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);branco.needsUpdate=true;
// luz: {uClaro,uBrilho} da cena, compartilhado por todos os objetos dela
export function material(luz,{cor=[1,1,1],metal=0,fosco=.02,emissao=0,translucido=1,mapa=null,cacho=false,vidro=false,dupla=false,alfa=1}={}){
 const d={};if(cacho)d.CACHO=1;if(mapa)d.MAPA=1;if(vidro)d.VIDRO=1;if(dupla)d.DUPLA=1;
 return new THREE.ShaderMaterial({defines:d,vertexShader:VERT,fragmentShader:FRAG,side:dupla?THREE.DoubleSide:THREE.FrontSide,transparent:vidro,depthWrite:!vidro,
  uniforms:{...luz,uCor:{value:new THREE.Vector3(...cor)},uMetal:{value:metal},uFosco:{value:fosco},uEmissao:{value:emissao},uAlfa:{value:alfa},uTranslucido:{value:translucido},uMapa:{value:mapa||branco},uJanela:{value:new THREE.Vector4(0,0,1,1)},uMonta:{value:1}}});}
// papel picado: uma chamada para todas as peças
export function materialConfete(luz){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...luz},
 vertexShader:`attribute vec3 aTinta;varying vec3 vN,vP,vC;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vN=mat3(m)*normal;vP=w.xyz;vC=aTinta;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:ESTUDIO+`varying vec3 vN,vP,vC;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;vec3 R=reflect(-V,N),c=linear(vC);
 gl_FragColor=vec4(tela(c*(.55+.55*max(dot(N,normalize(vec3(-.5,.7,.6))),0.))+ambiente(R,.10)*mix(c,vec3(1.),.35)*.35),1.);}`});}
// camada 2D (textos, pílulas, telas): cor chapada, desfoque próprio e opacidade
export function materialCamada({mapa,tinta=false,tam=[100,100],contorno=false,teste=true}){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:teste,depthFunc:contorno?THREE.GreaterDepth:THREE.LessEqualDepth,
 premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
 defines:tinta?{TINTA:1}:{},uniforms:{uMapa:{value:mapa},uCor:{value:new THREE.Vector3(1,1,1)},uCor2:{value:new THREE.Vector3(-1,0,0)},uAlfa:{value:1},uBorrao:{value:0},uTam:{value:new THREE.Vector2(...tam)}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D uMapa;uniform vec3 uCor,uCor2;uniform float uAlfa,uBorrao;uniform vec2 uTam;varying vec2 vUv;
 vec4 le(vec2 u,float b){vec4 c=texture2D(uMapa,u,b);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)c*=0.;return c;}
 void main(){vec4 c;if(uAlfa<.003)discard;
  if(uBorrao<.4)c=le(vUv,-.35);
  else{c=vec4(0.);float s=0.;float b=log2(max(1.,uBorrao*.42));for(int i=0;i<22;i++){float f=(float(i)+.5)/22.,r=sqrt(f)*1.75,a=float(i)*2.39996;float w=exp(-r*r*.9);c+=w*le(vUv+vec2(cos(a),sin(a))*r*uBorrao/uTam,b);s+=w;}c/=s;}
  #ifdef TINTA
  vec3 q=uCor2.x<0.?uCor:mix(uCor2,uCor,smoothstep(.2,.8,vUv.y));c=vec4(q*c.a,c.a);
  #endif
  gl_FragColor=c*uAlfa;}`});}
export function textura(cv,{mip=true}={}){const t=new THREE.CanvasTexture(cv);t.generateMipmaps=mip;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;t.colorSpace=THREE.NoColorSpace;t.premultiplyAlpha=true;return t}
