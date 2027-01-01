# VON RESTORFF: um mar de ovos "2026" e uma unica gema laranja que pula (arcos) ate a vaga vazia e vira 2027. A camera recua.
# Uso: python ovos.py saida pct spp f0,f1,passo
import sys; from comum import *
saida,pct,spp,fx=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),[int(x) for x in sys.argv[4].split(',')]
s=nova(1080,1920,pct,spp); mundo('#1A2A66',.34); rs=np.random.RandomState(5); G=.80; EL=46; N=70
QA,QB,POUSO=9,21,35          # quadros dos toques
A_,B_=(-2*G,-1*G),(1*G,-2*G)
# bandeja de polpa
m=mat('polpa','#223A86',.92); nt=m.node_tree; b=nt.nodes['Principled BSDF']; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=26; n.inputs['Detail'].default_value=6; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.03; co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
k=20; u=np.linspace(-.5,.5,k+1)*G; X,Y=np.meshgrid(u,u,indexing='ij'); c=np.cos(np.pi*X/G)*np.cos(np.pi*Y/G); Z=.30*(1-np.clip(c,0,1)**.55)+.10*np.exp(-((np.abs(X)-G/2)**2+(np.abs(Y)-G/2)**2)/.012); V=np.stack([X,Y,Z],-1).reshape(-1,3); F=[(i*(k+1)+j,(i+1)*(k+1)+j,(i+1)*(k+1)+j+1,i*(k+1)+j+1) for i in range(k) for j in range(k)]
cel=malha('cel',V,F,m); cel.hide_render=True
# ovo em pe com carimbo virado para a camera
tx=bpy.data.images.load(f'{RAIZ}/assets/casca_bandeja.png'); M=mat('casca',CLARA,.40,**{'Subsurface Weight':.10,'Subsurface Scale':.04,'Coat Weight':.15,'Coat Roughness':.3}); nt=M.node_tree; i=nt.nodes.new('ShaderNodeTexImage'); i.image=tx; uvn=nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map='UV'; nt.links.new(uvn.outputs[0],i.inputs[0]); nt.links.new(i.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
e=math.radians(EL-4); D=np.array([0,-math.cos(e),math.sin(e)]); UP=np.array([0,math.sin(e),math.cos(e)])
def proj(v,l): q=np.stack([.5+v[:,0]/l,.5+(v@UP)/(l*.75)],1); q[v@D<.02]=[.01,.01]; return q
t=np.linspace(.002,np.pi-.002,60)[:,None]; ph=(np.arange(80)/80*2*np.pi)[None,:]; z=-np.cos(t); r=.315*np.sin(t)*(1-.13*z); v=np.stack([r*np.cos(ph),r*np.sin(ph),.41*z*np.ones_like(ph)],-1).reshape(-1,3); ov=malha('ovo',v,grade(60,80),M,uv=proj(v,.80)); ov.hide_render=True
# gema/2027
Mg=mat('gema',GEMA,.10,**{'Subsurface Weight':.2,'Subsurface Scale':.1,'Coat Weight':1,'Coat Roughness':.03}); nt=Mg.node_tree; b=nt.nodes['Principled BSDF']; i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{RAIZ}/assets/carimbo_2027.png'); i.image.colorspace_settings.name='Non-Color'; uvn=nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map='UV'; mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; cs=lambda n,a,k:[x for x in getattr(n,a) if x.name==k and x.type=='RGBA'][0]
cs(mx,'inputs','A').default_value=srgb(GEMA); cs(mx,'inputs','B').default_value=(1,1,1,1); nt.links.new(uvn.outputs[0],i.inputs[0]); nt.links.new(i.outputs[0],mu.inputs[0]); nt.links.new(mu.outputs[0],mx.inputs[0]); nt.links.new(cs(mx,'outputs','Result'),b.inputs['Base Color'])
nt.links.new(cs(mx,'outputs','Result'),b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.10
for f,v_ in((POUSO+2,0),(POUSO+5,1)): mu.inputs[1].default_value=v_; mu.inputs[1].keyframe_insert('default_value',frame=f)
R=.36; t=np.linspace(.002,np.pi-.002,80)[:,None]; ph=(np.arange(120)/120*2*np.pi)[None,:]; v=np.stack([R*np.sin(t)*np.cos(ph),R*np.sin(t)*np.sin(ph),-R*np.cos(t)*np.ones_like(ph)],-1).reshape(-1,3); q=np.stack([.5+v[:,0]/.86,.5+(v@UP)/.86],1); q[v@D<.02]=[.01,.01]; ge=malha('gema',v,grade(80,120),Mg,uv=q)
# campo
for iy in range(-7,38):
    mxx=int(7+max(0,iy)*.42)
    for ix in range(-mxx,mxx+1):
        x,y=ix*G,iy*G; o=bpy.data.objects.new('c',cel.data); s.collection.objects.link(o); o.location=(x,y,0)
        if ix==0 and iy==0: continue
        o=bpy.data.objects.new('o',ov.data); s.collection.objects.link(o); k_=rs.uniform(.965,1.03); rz=rs.normal(0,.10); tl=(rs.normal(0,.045),rs.normal(0,.045),rz); base=(x,y,.43); o.location=base; o.rotation_euler=tl; o.scale=(k_,)*3; d=math.hypot(x,y)
        eh=next((qf for (p_,qf) in ((A_,QA),(B_,QB)) if abs(x-p_[0])<.01 and abs(y-p_[1])<.01),None)
        if d<6.5 or eh is not None:
            for f in range(0,N+2):
                dz=0; sq=1
                if eh is not None and f>=eh: a=(f-eh)/FPS; sq*=1-.17*math.exp(-9*a)*math.cos(2*math.pi*4*a); dz-=.05*math.exp(-9*a)
                a=(f-POUSO)/FPS-d/9.5
                if a>0: dz+=.26*math.exp(-d*.30)*math.exp(-5.5*a)*abs(math.sin(2*math.pi*2.1*a)); 
                chave(o,f,(x,y,base[2]+dz),None,(k_*sq**-.5,k_*sq**-.5,k_*sq)); 
            linear(o)
# trajetoria em arcos
topo=.43+.41
def arco(p,q,t,h): return (lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)+h*4*t*(1-t))
PA,PB,PV=(*A_,topo+R*.97),(*B_,topo+R*.97),(0,0,.40)
for f in range(-1,N+2):
    if f<=QA: u_=(f+3)/(QA+3); p=(lerp(-4.2,PA[0],u_),lerp(-2.6,PA[1],u_),lerp(PA[2]+2.9,PA[2],u_**1.9)); K=1+.25*u_
    elif f<=QB: u_=(f-QA)/(QB-QA); p=arco(PA,PB,u_,1.35); K=1+.24*abs(2*u_-1)**1.5
    elif f<=POUSO: u_=(f-QB)/(POUSO-QB); p=arco(PB,PV,u_,1.75); K=1+.28*abs(2*u_-1)**1.5
    else: a=(f-POUSO)/FPS; p=PV; K=1-.34*math.exp(-7.5*a)*math.cos(2*math.pi*3.6*a)
    for h_ in(QA,QB):
        if abs(f-h_)<=1: K=.66 if f==h_ else .86
    if f==POUSO: K=.70
    z=p[2]-(1-min(K,1))*R
    chave(ge,f,(p[0],p[1],z),None,(K**-.5,K**-.5,K))
linear(ge)
cam=camera(50)
for f in range(-1,N+2):
    w=io((f-2)/46)*.8+.2*io((f-10)/56); larg=lerp(lerp(3.4,5.7,min(w*1.12,1)),4.15,io((f-36)/36));   # recua ate o pouso e depois avanca devagar na gema 2027
    el=lerp(40,EL,w); az=lerp(-13,4,io(f/N)); al=Vector((lerp(-.75,0,io((f-4)/30)),lerp(-.3,1.15*larg/5.7,w),lerp(.8,.45,w)))
    if POUSO<=f<POUSO+8: a=f-POUSO; al=al+Vector((0,.05*math.cos(a*2.7),.04*math.sin(a*2.3)))*math.exp(-a*.5)
    p,r=cam_pos(al,larg*50/36,el,az); chave(cam,f,p,r)
linear(cam)
luz((-2.6,-3.2,6),(0,-.3,0),2.4,520,(1,.97,.93)); luz((5.5,2.5,5),(0,.5,0),1.5,200,(.75,.85,1),5)
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5
render(saida,range(fx[0],fx[1],fx[2]))
