# GANCHO: o ovo 2026 bate na borda, abre, a gema cai na frigideira e a camera recua: o ovo frito e o 0 de 2027.
# Uso: python gancho.py saida pct spp f0,f1,passo
import sys; from comum import *
saida,pct,spp,fx=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),[int(x) for x in sys.argv[4].split(',')]
s=nova(1080,1920,pct,spp); mundo((1,.95,.90,1),.55)
rs=np.random.RandomState(7)
PULA=126; BATE,SOBE,ABRE,CAI=9,20,24,35; PASSO_X,PASSO_Y=2.44,2.70
cam=camera(50)
def cam_f(f):
    larg0=2.15; 
    u=io((f-22)/22); el=lerp(9,89.9,u)
    alvo=Vector((0,lerp(-.35,0,u),lerp(1.33,.05,io((f-23)/17)))); larg=lerp(larg0,2.30,u); az=lerp(-4,0,io((f+4)/40))
    larg*=1-.06*math.sin(cl(f/22)*math.pi)
    w=expo_io((f-60)/30)*.55+io((f-60)/34)*.45
    larg=lerp(larg,5.35,w); alvo=alvo.lerp(Vector((-PASSO_X/2+.02,-PASSO_Y/2+.50,.05)),w)
    larg*=1-.035*cl((f-44)/16)*(1-w)
    az+=(1-w)*lerp(0,5,cl((f-40)/22))*(f>40)
    if BATE<=f<BATE+7: t=f-BATE; alvo=alvo+Vector((.028*math.sin(t*2.4),0,.05*math.cos(t*2.9)))*math.exp(-t*.55)
    if CAI<=f<CAI+7: t=f-CAI; alvo=alvo+Vector((.02*math.sin(t*2.4),.035*math.cos(t*2.9),0))*math.exp(-t*.55)
    return cam_pos(alvo,larg*50/36,el,az)
# ---------- cenario
M_mesa=mat('mesa',LARANJA,.75); M_mesa.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.15
ys=np.concatenate([np.linspace(-30,9,20),9+6*np.sin(np.linspace(0,np.pi/2,20)[1:]),np.full(6,15.)]); zs=np.concatenate([np.zeros(20),6-6*np.cos(np.linspace(0,np.pi/2,20)[1:]),np.linspace(7,40,6)])
v=[(x,y,z) for y,z in zip(ys,zs) for x in (-60,60)]; malha('mesa',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(ys)-1)],M_mesa)
# ---------- frigideira
M_pan=mat('antiaderente','#17181C',.34,**{'Specular IOR Level':.6}); M_fora=mat('fora','#101114',.28,**{'Coat Weight':.4,'Coat Roughness':.15}); M_aco=mat('aco','#C9CCD2',.22,Metallic=1.0)
torno('panela',suaviza_perfil([(0,.035),(.5,.035),(.95,.035),(1.04,.05),(1.10,.11),(1.155,.23),(1.185,.30)],8)+suaviza_perfil([(1.185,.30),(1.205,.315),(1.222,.30)],4)+suaviza_perfil([(1.222,.30),(1.19,.20),(1.13,.06),(1.05,.0),(0,.0)],8),M_pan,192)
torno('aro',suaviza_perfil([(1.186,.300),(1.196,.322),(1.212,.326),(1.226,.318),(1.230,.300)],5),M_aco,192)
def cabo(ang):
    g=bpy.data.objects.new('cabo',None); s.collection.objects.link(g); g.rotation_euler=(0,0,math.radians(ang))
    n=40;k=28; X=np.linspace(0,1,n); cx=1.52+X*1.75; cz=.30+.16*np.sin(X*np.pi*.55); w=.115+.045*np.sin(X*np.pi*1.05-.4); h=.062+.012*X; ponta=np.minimum(1,np.sqrt(np.clip(1-((X-.94)/.06)**2,0,1)) if False else 1)
    cap=np.where(X>.95,np.sqrt(np.clip(1-((X-.95)/.05)**2,0,1)),1)*np.where(X<.02,X/.02*.25+.75,1); t=np.arange(k)/k*2*np.pi
    sq=lambda a,e:np.sign(a)*abs(a)**e
    v=np.stack([np.repeat(cx[:,None],k,1),(w*cap)[:,None]*sq(np.cos(t),.72),cz[:,None]+(h*cap)[:,None]*sq(np.sin(t),.72)],-1).reshape(-1,3)
    f=grade(n,k)+[tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]; malha('cabo',v,f,M_fora).parent=g
    X=np.linspace(0,1,16); cx=1.17+X*.5; cz=.215+.10*X; w=.10-.02*X
    v=np.stack([np.repeat(cx[:,None],k,1),w[:,None]*sq(np.cos(t),.6),cz[:,None]+.030*sq(np.sin(t),.6)],-1).reshape(-1,3); malha('haste',v,grade(16,k),M_aco).parent=g
cabo(24)
# ---------- numeros 2 _ 2 7 (louca branca) caem na mesa enquanto a camera recua
M_num=mat('louca','#ECE9E2',.28,**{'Coat Weight':.5,'Coat Roughness':.08}); FT=f'{RAIZ}/fontes/RethinkSans-800.ttf'
PASSO_X,PASSO_Y=2.44,2.70
for txt,x,y,f0,rz in (('2',-PASSO_X,0,64,.5),('2',-PASSO_X,-PASSO_Y,67,-.45),('7',.02,-PASSO_Y,70,.55)):
    o=texto3d(txt,FT,3.36,M_num,.13,.045); 
    for f in range(f0,f0+34):
        t=(f-f0)/FPS; c=.24; q=cl(t/c); z=lerp(7.5,.18,q*q); z+=.34*abs(math.sin(math.pi*cl((t-c)/.20)))*(c<t<c+.20)+.07*math.sin(math.pi*cl((t-c-.2)/.12))*(t>c+.2); rot=rz*(1-eo(t/.44,2)); amas=1+.06*math.exp(-max(t-c,0)*18)*(t>=c)
        chave(o,f,(x,y,z),(rot*.6*(1-q),rot*.3*(1-q),rot),(amas,amas,1/amas))
    linear(o); visivel(o,f0)
# ---------- ovo (casca em duas metades com corte em zigue-zague)
A,B=.70,.505; tx=bpy.data.images.load(f'{RAIZ}/assets/casca_2026.png'); rc=bpy.data.images.load(f'{RAIZ}/assets/rachadura.png'); rc.colorspace_settings.name='Non-Color'
def mat_casca():
    m=mat('casca',CLARA,.42,**{'Subsurface Weight':.12,'Subsurface Scale':.08,'Coat Weight':.12,'Coat Roughness':.3}); nt=m.node_tree; b=nt.nodes['Principled BSDF']
    i=nt.nodes.new('ShaderNodeTexImage'); i.image=tx; r=nt.nodes.new('ShaderNodeTexImage'); r.image=rc; uv=nt.nodes.new('ShaderNodeUVMap'); uv.uv_map='UV'
    g=nt.nodes.new('ShaderNodeNewGeometry'); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.name='racha'; mu.inputs[1].default_value=0
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs['B'].default_value=srgb('#3A2413'); mi=nt.nodes.new('ShaderNodeMix'); mi.data_type='RGBA'; mi.inputs['B'].default_value=srgb('#FFFDF8')
    L=nt.links.new; L(uv.outputs[0],i.inputs[0]); L(uv.outputs[0],r.inputs[0]); L(r.outputs[0],mu.inputs[0]); cs=lambda n,a,k:[x for x in getattr(n,a) if x.name==k and x.type=='RGBA'][0]
    L(mu.outputs[0],mx.inputs[0]); L(i.outputs[0],cs(mx,'inputs','A')); L(cs(mx,'outputs','Result'),cs(mi,'inputs','A')); cs(mx,'inputs','B').default_value=srgb('#3A2413'); cs(mi,'inputs','B').default_value=srgb('#FFFDF8'); L(g.outputs['Backfacing'],mi.inputs[0]); L(cs(mi,'outputs','Result'),b.inputs['Base Color'])
    return m
M_casca=mat_casca(); ng=180; nt_=70; phi=np.arange(ng)/ng*2*np.pi
zz=np.interp(phi,np.linspace(0,2*np.pi,27),np.append(z0:=rs.uniform(.035,.085,26)*np.where(np.arange(26)%2,1,-1),z0[0]))
def metade(lado):
    tb=np.arccos(np.clip(-lado*zz/A*1.0*(1 if lado==1 else 1),-1,1)) ; t=np.linspace(.0008,1,nt_)[:,None]*(np.pi-tb if lado==1 else tb)[None,:]
    # lado -1: ponta esquerda; lado +1: ponta direita. a borda das duas metades e a mesma linha zz
    if lado==-1: tb=np.arccos(-zz/A); t=np.linspace(.0008,1,nt_)[:,None]*tb[None,:]; x=-A*np.cos(t)
    else: tb=np.arccos(zz/A); t=np.linspace(.0008,1,nt_)[:,None]*tb[None,:]; x=A*np.cos(t)
    r=B*np.sin(t)*(1+.13*x/A); v=np.stack([x,-r*np.cos(phi),r*np.sin(phi)],-1).reshape(-1,3)
    f=grade(nt_,ng); f=f if lado==-1 else [q[::-1] for q in f]; uv=np.stack([.5+v[:,0]/(2*A)*.98,.5+v[:,2]/(2*A*.75)*.98],1)
    # costas: sem estampa (amostra a borda)
    uv[v[:,1]>.02]=[.02,.02]; o=malha('casca',v,f,M_casca,uv=uv); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.022; so.offset=-1; return o
E_,D_=metade(-1),metade(1); pivo=bpy.data.objects.new('ovo',None); s.collection.objects.link(pivo)
pe,pd=[bpy.data.objects.new(n,None) for n in('pe','pd')]
for p_,o in((pe,E_),(pd,D_)): s.collection.objects.link(p_); p_.parent=pivo; o.parent=p_; p_.location=(0,0,B); o.location=(0,0,-B)
for f in range(-6,ABRE+14):
    if f<=BATE: q=cl((f-1)/(BATE-1)); a=cl((f+6)/8); p=Vector((0,-1.10,lerp(1.72+.10*math.sin(a*math.pi),.80,q**2.4))); r=(0,lerp(-.16,-.02,io(q))-.10*(1-a),.10*(1-q)); k=1+.13*q*(f<BATE)-.03*(1-a)
    else:
        q=cl((f-BATE)/(SOBE-BATE)); e=eo(q,2.2); p=Vector((0,lerp(-1.10,-.12,io(q)),lerp(.80,1.86,e)+.10*math.sin(q*math.pi))); r=(0,.10*math.sin(q*math.pi*2)*(1-q),0); k=1+.07*math.sin(q*math.pi)
        if f>=SOBE: p=p+Vector((.012*math.sin(f*9.1),0,.016*math.sin(f*7.3)))*(f<ABRE+1)
    if BATE<=f<=BATE+2: k=[.80,.88,.97][f-BATE]
    chave(pivo,f,p,r,(1/math.sqrt(k),1/math.sqrt(k),k))
    q=cl((f-ABRE)/11); a=1.15*eo(q,2.2); d=eo(q*.9,1.6)
    sub=.55*math.sin(cl(q*1.0)*math.pi*.5)-1.0*q*q*.2
    chave(pe,f,(-.06*(q>0)-3.0*q**1.5,-.25*q,B+sub),(0,-a*1.0,-.5*q)); chave(pd,f,(.06*(q>0)+3.0*q**1.5,-.25*q,B+sub),(0,a*1.0,.5*q))
linear(pivo,pe,pd); visivel(E_,BATE,ABRE+13); visivel(D_,BATE,ABRE+13)
t_=np.linspace(.001,np.pi-.001,140)[:,None]*np.ones((1,ng)); x_=-A*np.cos(t_); r_=B*np.sin(t_)*(1+.13*x_/A); v=np.stack([x_,-r_*np.cos(phi),r_*np.sin(phi)],-1).reshape(-1,3); uv=np.stack([.5+v[:,0]/(2*A)*.98,.5+v[:,2]/(2*A*.75)*.98],1); uv[v[:,1]>.02]=[.02,.02]
inteiro=malha('inteiro',v,[q[::-1] for q in grade(140,ng)],M_casca,uv=uv); inteiro.parent=pivo; visivel(inteiro,None,BATE)
ra=M_casca.node_tree.nodes['racha'].inputs[1]
for f,v_ in((BATE-1,0),(BATE,.75),(SOBE,.75),(SOBE+1,1)): ra.default_value=v_; ra.keyframe_insert('default_value',frame=f)
# ---------- clara
nu,nv=96,220; U=np.linspace(0,np.pi,nu)[:,None]; T=(np.arange(nv)/nv*2*np.pi)[None,:]
Rinf=.84*(1+.085*np.sin(2*T+.6)+.075*np.sin(3*T+2.1)+.05*np.sin(5*T+.4)+.022*np.sin(9*T+1.3)+.012*np.sin(17*T))
ru=np.sin(U)**.9; rr=ru*np.ones_like(T); X0=rr*np.cos(T); Y0=rr*np.sin(T)
ond=.5*np.sin(7*X0+2*np.sin(4*Y0))*np.sin(6.3*Y0+1.7*np.sin(5*X0))+.35*np.sin(15*X0+1)*np.sin(13*Y0)+.25*np.sin(27*X0+3*Y0)*np.sin(25*Y0)
topo=(U<=np.pi/2)
def clara(f):
    t=(f-CAI)/FPS
    # bolha em queda
    q=cl((f-ABRE)/(CAI-ABRE)); zc=lerp(1.80,.30,q**1.9); sz=1+.55*math.sin(q*math.pi*.8); g=.44*(.72+.28*q)
    lob=1+.10*np.sin(3*T+f*.5)*np.sin(U)+.07*np.sin(4*U+f*.4)
    bx=g/math.sqrt(sz)*np.sin(U)*np.cos(T)*lob; by=g/math.sqrt(sz)*np.sin(U)*np.sin(T)*lob-.10*(1-q); bz=zc+g*sz*np.cos(U)*lob+.05*np.sin(2*T)*np.sin(U)
    # espalhada
    tt=max(t,0); e=(1-math.exp(-7.5*tt))*(1+.07*math.exp(-4*tt)*math.sin(20*tt)); R=Rinf*(.30+.70*e)*(1+.03*math.exp(-5*tt)*np.sin(6*T+22*tt))
    h=.075+.30*math.exp(-11*tt); coz=cl((t-.15)/1.1); zt=h*np.clip(np.cos(U),0,1)**.38*(1+.10*(1-rr))+ond*.020*(.35+.65*coz)*np.clip(1-rr**8,0,1)+.022*np.exp(-((rr-.90)/.05)**2)*coz*(1+.6*np.sin(23*T)*np.sin(11*T))
    sx=R*rr*np.cos(T); sy=R*rr*np.sin(T); szz=np.where(topo,.042+np.maximum(zt,.004),.040)
    k=io((f-CAI+1.5)/3.5)
    P=np.stack([lerp(bx,sx,k),lerp(by,sy,k),lerp(bz,szz,k)],-1); return P.reshape(-1,3)
M_cl=mat('clara',(1,.985,.95,1),.20,**{'Subsurface Weight':.35,'Subsurface Scale':.10,'Coat Weight':.55,'Coat Roughness':.10}); nt=M_cl.node_tree; b=nt.nodes['Principled BSDF']; at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='fx'
rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.90; rp.color_ramp.elements[0].color=(1,.985,.95,1); rp.color_ramp.elements[1].position=1; rp.color_ramp.elements[1].color=srgb('#C9782A'); e=rp.color_ramp.elements.new(.965); e.color=srgb('#F3D9A4')
mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; cs=lambda n,a,k:[x for x in getattr(n,a) if x.name==k and x.type=='RGBA'][0]; cs(mx,'inputs','A').default_value=(1,.985,.95,1)
nt.links.new(at.outputs['Fac'],rp.inputs[0]); nt.links.new(rp.outputs[0],cs(mx,'inputs','B')); nt.links.new(cs(mx,'outputs','Result'),b.inputs['Base Color'])
fa=mx.inputs[0]; tr=b.inputs['Transmission Weight']
for f,a_,t_ in((CAI,0,.55),(CAI+6,0,.45),(CAI+24,.9,0),(CAI+40,1,0)):
    fa.default_value=a_; fa.keyframe_insert('default_value',frame=f); tr.default_value=t_; tr.keyframe_insert('default_value',frame=f)
q_=list(range(ABRE-1,CAI+46)); fxa=(np.where(topo,1,1)*rr*(1+.035*np.sin(19*T)*np.sin(7*T+1))).ravel()
cla=malha('clara',clara(q_[0]),grade(nu,nv),M_cl,cor=np.clip(fxa,0,1)); deforma(cla,q_,[clara(f) for f in q_]); visivel(cla,ABRE)
# ---------- gema (o heroi)
M_ge=mat('gema',GEMA,.10,**{'Subsurface Weight':.25,'Subsurface Scale':.12,'Coat Weight':1,'Coat Roughness':.03}); M_ge.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.35,.08)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=.345); ge=bpy.context.object; ge.data.materials.append(M_ge); ge.data.polygons.foreach_set('use_smooth',[True]*len(ge.data.polygons)); ge.name='gema'
gx,gy=.05,-.03
for f in range(ABRE-1,PULA+16):
    q=cl((f-ABRE)/(CAI-ABRE))
    if f<CAI: z=lerp(1.80,.40,q**1.9); k=1+.42*math.sin(q*math.pi*.62)*q; p=(gx*q,-.10*(1-q)+gy*q,z)
    else:
        t=(f-CAI)/FPS; k=.60-.30*math.exp(-9*t)*math.cos(2*math.pi*4.2*t); p=(gx,gy,.10+.345*k*.86)
    if f>=PULA:
        t=f-PULA
        if t<=6: k=lerp(k,.34,io(t/6)); p=(gx,gy,.10+.345*k*.86)
        else:
            u=(t-6)/8; k=lerp(.34,1.22,eo(u*1.8,2)) if u<.8 else 1.05; cp=cam_f(f)[0]; G=lerp(1,2.1,io(u)); dz=cp.z-.345*G*1.16
            p=(lerp(gx,cp.x,io(u*1.05)),lerp(gy,cp.y,io(u*1.05)),lerp(.22,dz,cl(u)**1.7))
    G=1 if f<PULA+6 else lerp(1,2.1,io((f-PULA-6)/8)); chave(ge,f,p,(0,0,0),(G*k**-.5,G*k**-.5,G*k))
linear(ge); visivel(ge,ABRE)
nb=M_ge.node_tree.nodes['Principled BSDF']; nb.inputs['Emission Color'].default_value=srgb(GEMA)
for f,e_ in((PULA+9,0),(PULA+13,1)):
    nb.inputs['Emission Strength'].default_value=e_; nb.inputs['Emission Strength'].keyframe_insert('default_value',frame=f)
    for kk,v0,v1 in(('Coat Weight',1,0),('Specular IOR Level',.5,0),('Subsurface Weight',.25,0)): nb.inputs[kk].default_value=lerp(v0,v1,e_); nb.inputs[kk].keyframe_insert('default_value',frame=f)
for f,c_ in((PULA+9,srgb(GEMA)),(PULA+13,(0,0,0,1))): nb.inputs['Base Color'].default_value=c_; nb.inputs['Base Color'].keyframe_insert('default_value',frame=f)
# respingos
for i in range(16):
    a=rs.uniform(0,2*np.pi); v0=rs.uniform(1.0,2.3); vz=rs.uniform(2.2,4.6); r=rs.uniform(.014,.040); bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=r); o=bpy.context.object; o.data.materials.append(M_cl if i%3 else M_ge); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
    for f in range(CAI,CAI+26):
        t=(f-CAI)/FPS; z=.12+vz*t-9.5*t*t/1.0; rd=.35+v0*t
        if z<.05 and f>CAI+2: break
        chave(o,f,(rd*math.cos(a),rd*math.sin(a),z))
    linear(o); visivel(o,CAI+1,f)
# ---------- camera: lado -> topo -> pull back (curvas com sobreposicao)
for f in range(-2,PULA+16): p,r=cam_f(f); chave(cam,f,p,r)
linear(cam)
# ---------- luz de estudio
luz((-4.5,-5.5,8),(0,0,.3),4.2,620,(1,.97,.92)); luz((6,-2,5),(0,-.5,.5),2.2,150,(1,.95,.9),5); luz((0,7,7),(0,0,.5),5,260,(1,.98,.95),2)
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5; s.render.motion_blur_position='CENTER'
for o in (cla,): o.cycles.use_motion_blur=True; o.cycles.use_deform_motion=True; o.cycles.motion_steps=2
render(saida,range(fx[0],fx[1],fx[2]))
