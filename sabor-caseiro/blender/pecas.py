# Pecas soltas (PNG com transparencia, vistas de cima) usadas na composicao: gema, laranja, arroz, lentilha e o prato feito.
# Uso: python pecas.py pasta tamanho spp peca,peca,...
import sys; from comum import *
saida,tam,spp,quais=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(',')
rs=np.random.RandomState(11)
def cena(larg=2.6,amb=.75):
    s=nova(tam,tam,100,spp,True); mundo((1,.98,.95,1),amb*.72); c=camera(50); c.location=(0,0,larg*50/36); c.rotation_euler=(0,0,0)
    luz((-3.2,3.4,6.5),(0,0,0),2.6,215,(1,.98,.94)); luz((4,-1.5,4),(0,0,0),1.2,38,(1,.96,.92),4); luz((.5,-5,5),(0,0,0),4,24,(1,1,1),1.2); return s
def solta(n): bpy.context.scene.render.image_settings.color_mode='RGBA'; render_um(f'{saida}/{n}.png')
def render_um(p):
    import time; t=time.time(); s=bpy.context.scene; s.render.image_settings.file_format='PNG'; s.render.filepath=p; bpy.ops.render.render(write_still=True); print(p,round(time.time()-t),'s',flush=True)
def ruido(nt,esc,det=3):
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=esc; n.inputs['Detail'].default_value=det; return n
def relevo(m,esc,forca,dist=.02,det=3,tipo='noise',estica=None):
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=forca; bu.inputs['Distance'].default_value=dist
    if tipo=='noise': n=ruido(nt,esc,det); sai=n.outputs[0]
    else: n=nt.nodes.new('ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value=esc; sai=n.outputs[0]
    co=nt.nodes.new('ShaderNodeTexCoord'); src=co.outputs['Object']
    if estica: mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=estica; nt.links.new(src,mp.inputs[0]); src=mp.outputs[0]
    nt.links.new(src,n.inputs['Vector']); nt.links.new(sai,bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); return n
def mancha(m,c0,c1,esc,det=3,p0=.35,p1=.65):
    nt=m.node_tree; n=ruido(nt,esc,det); r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=p0; r.color_ramp.elements[1].position=p1; r.color_ramp.elements[0].color=srgb(c0); r.color_ramp.elements[1].color=srgb(c1)
    co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
def esfera(r,m,seg=96,esc=(1,1,1),loc=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg*2//3,radius=r,location=loc); o=bpy.context.object; o.scale=esc; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def graos(pos,nor,abc,mats,curva=0,nu=10,nv=8,vari=.12,nome='graos',inclina=.25):
    # malha unica por material com milhares de graos elipsoidais deitados na superficie
    n=len(pos); u=np.linspace(.12,np.pi-.12,nu)[:,None]; v=(np.arange(nv)/nv*2*np.pi)[None,:]
    bx=np.cos(u)*np.ones_like(v); by=np.sin(u)**.8*np.cos(v); bz=np.sin(u)**.8*np.sin(v); bx,by,bz=[x.ravel() for x in(bx,by,bz)]
    by2=by*abc[1]+curva*(bx**2)*abc[0]; base=np.stack([bx*abc[0],by2,bz*abc[2]],1); F=np.array(grade(nu,nv)); tampa=[list(range(nv))[::-1]+[0]*0,list(range((nu-1)*nv,nu*nv))]
    which=rs.randint(0,len(mats),n)
    for k,m in enumerate(mats):
        idx=np.where(which==k)[0]; V=[];Fa=[]
        for j,i in enumerate(idx):
            N=nor[i]+rs.normal(0,inclina,3); N/=np.linalg.norm(N); a=rs.normal(0,1,3); a-=a@N*N; a/=np.linalg.norm(a); b=np.cross(N,a); R=np.stack([a,b,N],1); V.append(base*(1+rs.normal(0,vari))@R.T+pos[i]); Fa.append(F+j*len(base))
        if not len(idx): continue
        Fx=[tuple(x) for x in np.concatenate(Fa)]
        for j in range(len(idx)): Fx+= [tuple(q+j*len(base) for q in t) for t in tampa]
        malha(nome,np.concatenate(V),Fx,m)
def monte(n,R,h,pot=2.2,jit=.03,forma=None):
    r=R*np.sqrt(rs.rand(n)); t=rs.rand(n)*2*np.pi; k=forma(t) if forma is not None else 1; x,y=r*np.cos(t)*k,r*np.sin(t)*k; q=r/R; z=h*(1-q**pot); g=-h*pot*q**(pot-1)/R; N=np.stack([-g*np.cos(t),-g*np.sin(t),np.ones(n)],1); N/=np.linalg.norm(N,axis=1)[:,None]
    return np.stack([x,y,z+rs.uniform(-jit,jit*.6,n)],1),N
def tigela(cor_fora,cor_dentro,R=1.0,h=.45):
    a=mat('tig',cor_fora,.22,**{'Coat Weight':.7,'Coat Roughness':.06}); i=mat('tigd',cor_dentro,.25,**{'Coat Weight':.6,'Coat Roughness':.08})
    torno('dentro',suaviza_perfil([(0,-h),(.5*R,-h*.95),(.8*R,-h*.6),(.93*R,-.08),(.955*R,0)],8),i,200); torno('borda',suaviza_perfil([(.95*R,-.01),(.965*R,.03),(1.0*R,.035),(1.03*R,.0),(1.02*R,-.1),(.85*R,-h*.8),(.5*R,-h*1.15)],8),a,200)
# ---------------------------------------------------------------- pecas
def gema():
    s=cena(.80,.46)
    for o in list(s.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    luz((-.55,1.9,1.5),(0,0,0),1.15,46,(1,.99,.96),.8); luz((1.9,.1,.4),(0,0,0),.35,7,(1,.93,.85),1.8); luz((-1.9,-.3,.3),(0,0,0),.3,6,(1,.93,.85),1.6); luz((.3,-1.8,.9),(0,0,0),1.2,7,(1,.7,.4),.4)
    m=mat('gema',GEMA,.10,**{'Subsurface Weight':.25,'Subsurface Scale':.12,'Coat Weight':1,'Coat Roughness':.03}); m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.35,.08); esfera(.345,m,160); solta('gema')
def laranja():
    cena(2.3,.8); casca=mat('casca','#F57A00',.38,**{'Coat Weight':.35,'Coat Roughness':.25}); relevo(casca,42,.35,.02,2)
    alb=mat('albedo','#FFE9C4',.7,**{'Subsurface Weight':.3,'Subsurface Scale':.05}); relevo(alb,60,.3,.01)
    pol=mat('polpa','#FF8A00',.12,**{'Subsurface Weight':.55,'Subsurface Scale':.10,'Coat Weight':.9,'Coat Roughness':.05}); mancha(pol,'#FF7400','#FFAE2B',7,4)
    torno('casca',suaviza_perfil([(0,-1),(.55,-.84),(.9,-.42),(1.0,-.06),(.985,.0),(.965,.005)],12),casca,200); torno('alb',[(.967,.004),(.90,.006),(.5,.0),(0,.0)],alb,200)
    nt=pol.node_tree; b=nt.nodes['Principled BSDF']; uv=nt.nodes.new('ShaderNodeUVMap'); uv.uv_map='UV'; mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(5,17,1); vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=1; vo.feature='SMOOTH_F1'; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.75; bu.inputs['Distance'].default_value=.035; bu.invert=True
    nt.links.new(uv.outputs[0],mp.inputs[0]); nt.links.new(mp.outputs[0],vo.inputs['Vector']); nt.links.new(vo.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
    G=10; ang=np.cumsum(np.r_[0,1+rs.uniform(-.10,.10,G)]); ang=ang/ang[-1]*2*np.pi
    for g in range(G):
        a0,a1=ang[g]+.012,ang[g+1]-.012; n,k=60,44; r=np.linspace(0,1,n)[:,None]; u=np.linspace(0,1,k)[None,:]
        R0,R1=.055,.925; rr=R0+(R1-R0)*r; am=(a0+a1)/2; hw=(a1-a0)/2; folga=np.clip(1-.011/np.maximum(rr*hw,.0115),0,1); arr=np.clip(1-((r-.90)/.10).clip(0)**2.2,0,1)**.5; arr0=np.clip(1-((.07-r)/.07).clip(0)**2,0,1)**.5; w=hw*folga*arr*arr0
        t=am+w*(2*u-1); bor=np.minimum(np.minimum(u,1-u)*2*np.maximum(rr*w,1e-4)/.05,np.minimum((1-r)/.06,r/.06)).clip(0,1); z=.012+.055*(1-(1-bor)**2)**.5
        v=np.stack([rr*np.cos(t),rr*np.sin(t),z*np.ones_like(t)],-1).reshape(-1,3); uvv=np.stack([(r*np.ones_like(u)).ravel()+g*.37,(u*np.ones_like(r)*np.clip(rr*1.2,.15,1)).ravel()*.55+g*.71],1); malha('gomo',v,grade(n,k,False),pol,uv=uvv)
    solta('laranja')
def arroz_mats():
    m=mat('arroz','#FBF8F0',.32,**{'Subsurface Weight':.45,'Subsurface Scale':.05,'Coat Weight':.25,'Coat Roughness':.2}); m2=mat('arroz2','#F3EEDF',.35,**{'Subsurface Weight':.45,'Subsurface Scale':.05}); return [m,m,m2]
def salsa(n,R,zf,esc=1.0):
    v1=mat('salsa','#3E8E2C',.5,**{'Subsurface Weight':.2,'Subsurface Scale':.02}); 
    for i in range(n):
        r=R*math.sqrt(rs.rand()); t=rs.rand()*6.28; x,y=r*math.cos(t),r*math.sin(t); k=rs.uniform(.022,.045)*esc; pts=[(0,0)]+[(k*(1+.35*(j%2))*math.cos(a),k*(1+.35*(j%2))*math.sin(a)) for j,a in enumerate(np.linspace(0,2*np.pi,10)[:-1])]
        o=malha('sal',[(a,b,rs.uniform(-.006,.006)) for a,b in pts],[(0,j,j%9+1) for j in range(1,10)],v1,False); o.location=(x,y,zf(r)+.035); o.rotation_euler=(rs.uniform(-.5,.5),rs.uniform(-.5,.5),t)
def arroz():
    cena(2.3,.95); tigela(AZUL,'#FFFFFF'); m=arroz_mats(); p,N=monte(5200,.94,.34,2.4,.05); b=torno('base',[(0,.28),(.4,.24),(.7,.12),(.93,-.06)],m[2],96); graos(p,N,(.056,.0165,.0165),m,0,9,8); salsa(26,.55,lambda r:.34*(1-(r/.94)**2.4)); solta('arroz')
def lent_mats(): return [mat(f'l{i}',c,.35,**{'Coat Weight':.35,'Coat Roughness':.2}) for i,c in enumerate(('#B5651D','#C77B2A','#9A4F16','#D9913A','#A85C1E'))]
def lentilha():
    cena(2.3,.85); tigela('#FFFFFF','#FFFFFF'); m=lent_mats(); p,N=monte(3000,.95,.26,2.2,.05); torno('base',[(0,.20),(.4,.17),(.7,.08),(.93,-.06)],mat('b','#6E3A12',.8),96); graos(p,N,(.050,.050,.020),m,0,10,12,inclina=.38); solta('lentilha')
def grao():
    for i in range(5):
        cena(.16,.8); m=lent_mats(); a=rs.uniform(-.9,.9); graos(np.array([[0,0,0.]]),np.array([[math.sin(a),.35*math.cos(3*a),1.]]),(.050,.050,.022),[m[i]],0,24,32,0,inclina=.05); solta(f'grao{i}')
def prato():
    cena(3.0,.8); m=mat('prato','#FBFAF7',.18,**{'Coat Weight':.8,'Coat Roughness':.05}); torno('prato',suaviza_perfil([(0,.0),(.6,.0),(.92,.01),(1.02,.05),(1.10,.10),(1.25,.135),(1.38,.155),(1.40,.145),(1.36,.12),(1.1,.03)],10),m,240)
    a=mat('filete',LARANJA,.25,**{'Coat Weight':.8,'Coat Roughness':.05}); torno('filete',[(1.335,.1545),(1.345,.159),(1.368,.161),(1.376,.157)],a,240); solta('prato')
def talher(tipo):
    cena(3.0,.9); m=mat('inox','#D9DCE2',.16,Metallic=1.0)
    def lam(pts,esp=.05):
        # silhueta (meia largura por y) extrudada e abaulada
        P=np.array(suaviza_perfil(pts,8)); n,k=len(P),16; u=np.linspace(-1,1,k); top=np.stack([P[:,1:2]*u,np.repeat(P[:,0:1],k,1),esp*(1-np.abs(u)**3)*np.ones((n,1))+P[:,2:3]],-1).reshape(-1,3); return malha('t',top,grade(n,k,False),m)
    if tipo=='faca': lam([(-1.35,.045,0),(-1.30,.075,0),(-1.0,.085,0),(-.5,.070,0),(-.15,.055,0),(-.05,.075,0),(.1,.105,0),(.6,.115,0),(1.1,.095,0),(1.30,.045,0),(1.36,.004,0)],.035)
    else:
        lam([(-1.35,.045,0),(-1.30,.075,0),(-1.0,.085,0),(-.5,.055,0),(0,.040,.03),(.3,.050,.05),(.45,.11,.04),(.58,.165,.02),(.72,.172,.0),(.76,.170,.0)],.04)
        for x in(-.133,-.0445,.0445,.133):
            o=lam([(.70,.030,0),(.85,.029,-.01),(1.1,.026,.01),(1.28,.020,.04),(1.36,.004,.06)],.035); o.location.x=x
    solta(tipo)
def garfo(): talher('garfo')
def faca(): talher('faca')
def f_arroz(t): return 1+.05*np.sin(2*t+.4)+.05*np.sin(3*t+1)+.03*np.sin(5*t)
def pf_arroz():
    cena(3.0,.95); m=arroz_mats(); p,N=monte(4300,.64,.30,2.2,.05,f_arroz); torno('base',[(0,.24),(.3,.20),(.5,.09),(.60,0)],m[2],96); graos(p,N,(.056,.0165,.0165),m,0,9,8); salsa(10,.35,lambda r:.30*(1-(r/.64)**2.2)); solta('pf_arroz')
def pf_feijao():
    cena(3.0,.8); cal=mat('caldo','#5A2410',.10,**{'Coat Weight':1,'Coat Roughness':.04,'Subsurface Weight':.2,'Subsurface Scale':.05}); M=[mat(f'f{i}',c,.16,**{'Coat Weight':.9,'Coat Roughness':.08}) for i,c in enumerate(('#7A3014','#8E3B18','#692510','#A04A20'))]
    t=np.arange(160)/160*2*np.pi; R=.62*(1+.05*np.sin(2*t+2)+.022*np.sin(3*t)+.008*np.sin(7*t+1)); q=np.linspace(0,1,24)[:,None]; z=.075*(1-q**6)**.5; v=np.stack([q*R*np.cos(t),q*R*np.sin(t),z*np.ones_like(t)[None]+.0],-1).reshape(-1,3); malha('caldo',v,grade(24,160),cal)
    p,N=monte(210,.54,.13,2.5,.02); p[:,2]+=.035; graos(p,N,(.078,.046,.042),M,.10,16,16,.08,inclina=.18); solta('pf_feijao')
def pf_salada():
    cena(3.0,.9); al=mat('alface','#5FA82E',.42,**{'Subsurface Weight':.35,'Subsurface Scale':.05,'Coat Weight':.25,'Coat Roughness':.2}); mancha(al,'#4C9A25','#9CCB4A',3.2,4); relevo(al,22,.35,.02,4)
    for k,(ang,L) in enumerate(((.35,.78),(1.25,.72),(-.45,.70),(2.0,.55))):
        n,m_=80,90; u=np.linspace(0,1,n)[:,None]; v=np.linspace(-1,1,m_)[None,:]; w=.36*np.sin(np.pi*np.clip(u*.92+.06,0,1))**.7*(1+.10*np.sin(9*u+k)); x=u*L*(1-.10*v**2); y=w*v; z=.05+.10*u*(1-u)*4*.5+.055*np.abs(v)**2.5*np.sin(26*u+5*v+k*2)+.030*np.sin(41*u+k)*np.abs(v)**3-.03*np.exp(-(v/.05)**2)+.05*k*0.4
        c,s_=math.cos(ang),math.sin(ang); V=np.stack([(x*c-y*s_)-.28,(x*s_+y*c)-.22,z*np.ones_like(x+y)],-1).reshape(-1,3); malha('folha',V,grade(n,m_,False),al)
    tp=mat('tpele','#D9230F',.18,**{'Coat Weight':.8}); tc=mat('tcarne','#EE4B2B',.16,**{'Subsurface Weight':.4,'Subsurface Scale':.06,'Coat Weight':.9,'Coat Roughness':.06}); tg=mat('tgel','#F26A30',.05,**{'Transmission Weight':.35,'Coat Weight':1}); ts=mat('tsem','#F6D98A',.4)
    for x,y,z,r,rx in((-.10,-.20,.20,.27,.14),(.20,.0,.17,.26,-.12),(-.02,.24,.15,.25,.10)):
        g=bpy.data.objects.new('tom',None); bpy.context.scene.collection.objects.link(g); g.location=(x,y,z); g.rotation_euler=(rx,rx*.7,rs.rand()*6)
        torno('p',suaviza_perfil([(0,-.02),(r*.97,-.02),(r,.0),(r*.985,.022),(r*.95,.028),(0,.028)],6),tp,80).parent=g; torno('c',[(r*.955,.0285),(0,.0285)],tc,80).parent=g
        for j in range(5):
            a=j/5*6.283; o=esfera(r*.235,tg,32,(1.25,.95,.18),(r*.56*math.cos(a),r*.56*math.sin(a),.026)); o.rotation_euler=(0,0,a+1.57); o.parent=g
            for q in range(7): b=a+rs.uniform(-.38,.38); d=r*rs.uniform(.42,.72); e=esfera(.0125,ts,12,(1.5,.8,.6),(d*math.cos(b),d*math.sin(b),.044)); e.rotation_euler=(0,0,b); e.parent=g
    solta('pf_salada')
def pf_clara():
    cena(3.0,.9); nu,nv=110,260; U=np.linspace(0,np.pi/2,nu)[:,None]; T=(np.arange(nv)/nv*2*np.pi)[None,:]; R=.56*(1+.085*np.sin(2*T+.6)+.075*np.sin(3*T+2.1)+.05*np.sin(5*T+.4)+.022*np.sin(9*T+1.3)+.012*np.sin(17*T)); rr=np.sin(U)**.9; X0=rr*np.cos(T); Y0=rr*np.sin(T)
    ond=.5*np.sin(7*X0+2*np.sin(4*Y0))*np.sin(6.3*Y0+1.7*np.sin(5*X0))+.35*np.sin(15*X0+1)*np.sin(13*Y0)+.25*np.sin(27*X0+3*Y0)*np.sin(25*Y0); z=.085*np.cos(U).clip(0)**.38*(1+.1*(1-rr))+ond*.02*np.clip(1-rr**8,0,1)+.02*np.exp(-((rr-.9)/.05)**2)*(1+.6*np.sin(23*T)*np.sin(11*T))
    M=mat('clara',(1,.985,.95,1),.20,**{'Subsurface Weight':.35,'Subsurface Scale':.10,'Coat Weight':.55,'Coat Roughness':.10}); nt=M.node_tree; at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='fx'; rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.90; rp.color_ramp.elements[0].color=(1,.985,.95,1); rp.color_ramp.elements[1].color=srgb('#C9782A'); e=rp.color_ramp.elements.new(.965); e.color=srgb('#F3D9A4'); nt.links.new(at.outputs['Fac'],rp.inputs[0]); nt.links.new(rp.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    malha('clara',np.stack([R*rr*np.cos(T),R*rr*np.sin(T),z],-1).reshape(-1,3),grade(nu,nv),M,cor=np.clip(rr*(1+.035*np.sin(19*T)*np.sin(7*T+1)),0,1).ravel()); solta('pf_clara')
os.makedirs(saida,exist_ok=True)
for q in quais: globals()[q]()
