# Funcoes compartilhadas pelas cenas 3D (Blender como modulo Python, render no Cycles).
import bpy, numpy as np, math, os, sys
from mathutils import Vector, Matrix, Euler
AQUI=os.path.dirname(os.path.abspath(__file__)); RAIZ=os.path.dirname(AQUI)
FPS=30
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
LARANJA='#FF7A12'; GEMA='#FF8C00'; AZUL='#0B1533'; CLARA='#FBFAF6'
def nova(w,h,pct=100,spp=48,transp=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=5; c.transparent_max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=pct; s.render.fps=FPS
    s.render.film_transparent=transp; s.render.use_persistent_data=True
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.threads_mode='AUTO'
    return s
def mundo(cor,forca):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else None
    if b is None:
        nt=w.node_tree; b=nt.nodes.new('ShaderNodeBackground'); o=nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(b.outputs[0],o.inputs[0])
    b.inputs[0].default_value=srgb(cor) if isinstance(cor,str) else cor; b.inputs[1].default_value=forca; return w
def mat(nome,cor,rough=.4,**k):
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=srgb(cor) if isinstance(cor,str) else cor; b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a].default_value=v
    return m
def luz(pos,alvo,tam,energia,cor=(1,1,1),tamy=None,nome='l'):
    d=bpy.data.lights.new(nome,'AREA'); d.energy=energia; d.color=cor[:3]; d.size=tam
    if tamy: d.shape='RECTANGLE'; d.size_y=tamy
    o=bpy.data.objects.new(nome,d); bpy.context.scene.collection.objects.link(o); o.location=pos
    o.rotation_euler=(Vector(alvo)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); return o
def malha(nome,v,f,m=None,suave=True,uv=None,cor=None):
    me=bpy.data.meshes.new(nome); me.from_pydata([tuple(x) for x in v],[],[tuple(x) for x in f]); me.update()
    if suave: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uv is not None:
        l=me.uv_layers.new(name='UV'); idx=np.empty(len(me.loops),'i4'); me.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.asarray(uv,'f4')[idx].ravel())
    if cor is not None:
        a=me.attributes.new('fx','FLOAT','POINT'); a.data.foreach_set('value',np.asarray(cor,'f4'))
    o=bpy.data.objects.new(nome,me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def grade(nu,nv,fecha_v=True):
    # faces de uma grade nu x nv (v ciclico)
    f=[]
    for i in range(nu-1):
        for j in range(nv if fecha_v else nv-1):
            a=i*nv+j; b=i*nv+(j+1)%nv; f.append((a,b,b+nv,a+nv))
    return f
def torno(nome,perfil,m,n=128):
    # solido de revolucao em torno de z; perfil = [(r,z)...]
    p=np.array(perfil,float); t=np.arange(n)/n*2*np.pi
    v=np.stack([p[:,0,None]*np.cos(t),p[:,0,None]*np.sin(t),np.repeat(p[:,1,None],n,1)],-1).reshape(-1,3)
    return malha(nome,v,grade(len(p),n),m)
def suaviza_perfil(pts,n=8):
    # Catmull-Rom para perfis macios
    P=np.array(pts,float); out=[]
    for i in range(len(P)-1):
        p0=P[max(i-1,0)];p1=P[i];p2=P[i+1];p3=P[min(i+2,len(P)-1)]
        for t in np.linspace(0,1,n,endpoint=False): out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    out.append(P[-1]); return out
# ---- easing
def cl(x): return max(0.,min(1.,x))
def io(x): x=cl(x); return x*x*x*(x*(6*x-15)+10)
def eo(x,p=3): return 1-(1-cl(x))**p
def ei(x,p=2): return cl(x)**p
def expo_io(x):
    x=cl(x); return 0 if x==0 else 1 if x==1 else (2**(20*x-10)/2 if x<.5 else (2-2**(-20*x+10))/2)
def back(x,s=1.6): x=cl(x)-1; return 1+(s+1)*x**3+s*x*x
def mola(t,f=3.2,d=6): return 1-math.exp(-d*t)*math.cos(2*math.pi*f*t) if t>0 else 0
def lerp(a,b,t): return a+(b-a)*t
def chave(o,f,loc=None,rot=None,esc=None):
    if loc is not None: o.location=loc; o.keyframe_insert('location',frame=f)
    if rot is not None: o.rotation_euler=rot; o.keyframe_insert('rotation_euler',frame=f)
    if esc is not None: o.scale=esc; o.keyframe_insert('scale',frame=f)
def fcurvas(idb):
    a=idb.animation_data.action if idb.animation_data else None
    if not a: return []
    if hasattr(a,'fcurves'): return list(a.fcurves)
    return [c for l in a.layers for st in l.strips for b in st.channelbags for c in b.fcurves]
def linear(*ids):
    for i in ids:
        for c in fcurvas(i):
            for k in c.keyframe_points: k.interpolation='LINEAR'
def deforma(o,quadros,coords):
    # uma shape key absoluta por quadro: o Cycles consegue borrar a deformacao
    me=o.data; n=len(me.vertices); base=o.shape_key_add(name='b',from_mix=False); me.shape_keys.use_relative=False
    ks=[base]+[o.shape_key_add(name=f'k{i}',from_mix=False) for i in range(1,len(quadros))]
    for k,c in zip(ks,coords): k.data.foreach_set('co',np.asarray(c,'f4').ravel()); k.interpolation='KEY_LINEAR'
    sk=me.shape_keys
    for i,f in enumerate(quadros): sk.eval_time=ks[i].frame; sk.keyframe_insert('eval_time',frame=f)
    linear(sk)
def camera(lente=50):
    c=bpy.data.cameras.new('cam'); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=lente; o=bpy.data.objects.new('cam',c); s=bpy.context.scene; s.collection.objects.link(o); s.camera=o; return o
def cam_pos(alvo,dist,elev,azim=0):
    e=math.radians(elev); a=math.radians(azim); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    return Vector(alvo)+d*dist, Euler((math.pi/2-e,0,a),'XYZ')
def texto3d(txt,fonte,tam,m,ext=.12,bev=.02,nome=None):
    cu=bpy.data.curves.new(nome or txt,'FONT'); cu.body=txt; cu.font=bpy.data.fonts.load(fonte,check_existing=True); cu.size=tam; cu.extrude=ext; cu.bevel_depth=bev; cu.bevel_resolution=3; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=16
    o=bpy.data.objects.new(nome or txt,cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o
def visivel(o,f0=None,f1=None):
    # aparece em f0 e some em f1
    if f0 is not None:
        o.hide_render=True; o.keyframe_insert('hide_render',frame=-10); o.hide_render=False; o.keyframe_insert('hide_render',frame=f0)
    if f1 is not None:
        if f0 is None: o.hide_render=False; o.keyframe_insert('hide_render',frame=-10)
        o.hide_render=True; o.keyframe_insert('hide_render',frame=f1)
def render(saida,quadros):
    s=bpy.context.scene; os.makedirs(saida,exist_ok=True); im=s.render.image_settings; im.file_format='PNG'; im.color_mode='RGBA' if s.render.film_transparent else 'RGB'; im.compression=30
    import time
    for f in quadros:
        p=f'{saida}/{f:04d}.png'
        if os.path.exists(p): continue
        t=time.time(); s.frame_set(f); s.render.filepath=p; bpy.ops.render.render(write_still=True); print('quadro',f,round(time.time()-t,1),'s',flush=True)
