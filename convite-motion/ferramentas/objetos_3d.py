# Objetos 3D (Blender/Cycles, pip install bpy). Uso, na pasta convite-motion: python3 ferramentas/objetos_3d.py star all 24   (nomes: star cursor plane quest pause magnet coin coinheart coinbio prodgold prodclay)
import bpy,math,sys,os
from mathutils import Vector
argv=sys.argv[1:]
name=argv[0];frames=argv[1];SPP=int(argv[2]) if len(argv)>2 else 40;OUT=argv[3] if len(argv)>3 else 'ferramentas/out3d'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;C=bpy.context
R=sc.render;R.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03
cy.max_bounces=10;cy.transmission_bounces=10;cy.glossy_bounces=5;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.film_transparent_glass=True
R.film_transparent=True;R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX' if name.startswith('prod') else 'Standard';sc.view_settings.look='None' if not name.startswith('prod') else 'AgX - Medium High Contrast'
R.threads_mode='FIXED';R.threads=int(os.environ.get('TH','4'))
def mat(n,col=(.9,.5,.08),metal=0,rough=.3,trans=0,ior=1.45,emit=None,es=0,coat=0,alpha=1,sss=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');s=b.inputs
    s['Base Color'].default_value=(*col,1);s['Metallic'].default_value=metal;s['Roughness'].default_value=rough;s['Transmission Weight'].default_value=trans;s['IOR'].default_value=ior;s['Coat Weight'].default_value=coat;s['Coat Roughness'].default_value=.08;s['Alpha'].default_value=alpha
    if emit:s['Emission Color'].default_value=(*emit,1);s['Emission Strength'].default_value=es
    return m
GOLD=lambda r=.22:mat('gold',(1,.56,.10),1,r)
AMB=lambda:mat('amber',(1,.40,.03),0,.28,coat=.8,emit=(1,.33,.02),es=.10)
AZUL=lambda:mat('azul',(.010,.13,1),0,.24,coat=1,emit=(.01,.12,1),es=.16)
GELO=lambda:mat('gelo',(.88,.94,1),0,.3,coat=.7)
CREAM=lambda:mat('cream',(.96,.90,.80),0,.35,coat=.6)
DARK=lambda:mat('dark',(.018,.012,.008),0,.25,coat=1)
GLASS=lambda c=(1,.93,.82),r=.02:mat('glass',c,0,r,trans=1,ior=1.42)
root=bpy.data.objects.new('root',None);sc.collection.objects.link(root)
def add(o,m,bev=0,seg=6,smooth=True,parent=True):
    if m:o.data.materials.clear();o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=.6
    if smooth and hasattr(o.data,'polygons'):
        for p in o.data.polygons:p.use_smooth=True
    if parent:o.parent=root
    return o
def curve(pts_list,depth,bev,m,cyc=True,res=6,z=0,loc=(0,0,0),rot=(math.pi/2,0,0)):
    """extruded 2D shape standing in XZ, facing -Y"""
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth;cu.bevel_depth=bev;cu.bevel_resolution=res
    for pts in pts_list:
        s=cu.splines.new('POLY');s.points.add(len(pts)-1)
        for i,p in enumerate(pts):s.points[i].co=(p[0],p[1],0,1)
        s.use_cyclic_u=cyc
    o=bpy.data.objects.new('cu',cu);sc.collection.objects.link(o);o.rotation_euler=rot;o.location=loc;o.data.materials.append(m);o.parent=root;return o
def rounded(pts,r,n=8):
    out=[];N=len(pts)
    for i in range(N):
        p0,p,p1=Vector(pts[i-1]),Vector(pts[i]),Vector(pts[(i+1)%N]);a=(p0-p).normalized();b=(p1-p).normalized()
        rr=r[i] if isinstance(r,(list,tuple)) else r
        A=p+a*rr;B=p+b*rr
        for k in range(n+1):
            t=k/n;q=(1-t)**2*A+2*t*(1-t)*p+t*t*B;out.append((q.x,q.y))
    return out
def tube(pts,rad,m,cyc=False,res=16):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=8;cu.use_fill_caps=True
    s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1)
    s.use_cyclic_u=cyc;o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);o.data.materials.append(m);o.parent=root;return o
def ball(p,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=p);return add(C.object,m)
def disc(r,th,m,y=0,bev=.06):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=r,depth=th,location=(0,y,0),rotation=(math.pi/2,0,0));return add(C.object,m,bev)
W,H=640,640;cam_d=9;lens=70;tgt=(0,0,0);ch=.0;spin=lambda f,n:(0,0,2*math.pi*f/n);N=36
arc=lambda cx,cy_,r,a0,a1,n=40:[(cx+r*math.cos(a0+(a1-a0)*i/n),cy_+r*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
if name=='star':
    p=[((1.25 if i%2==0 else .66)*math.sin(i*math.pi/5),(1.25 if i%2==0 else .66)*math.cos(i*math.pi/5)) for i in range(10)]
    curve([rounded(p,[.22,.16]*5)],.12,.17,AMB(),res=8);N=30;W=H=420
elif name=='cursor':
    p=[(0,1.35),(.98,-1.1),(.0,-.62),(-.98,-1.1)]
    curve([rounded(p,[.2,.3,.12,.3])],.13,.12,AZUL(),res=8);N=24;W=H=420
elif name=='plane':
    g=GELO();g2=AZUL()
    def tri(v,m):
        me=bpy.data.meshes.new('m');me.from_pydata(v,[],[tuple(range(len(v)))]);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o);add(o,m,0,smooth=False);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.05;s.offset=0;b=o.modifiers.new('b','BEVEL');b.width=.018;b.segments=3
    n=(1.7,0,0)
    tri([n,(-1.35,-1.25,.12),(-1.0,-.16,0)],g);tri([n,(-1.35,1.25,.12),(-1.0,.16,0)],g)
    tri([n,(-1.0,-.16,0),(-1.05,0,-.62)],g2);tri([n,(-1.0,.16,0),(-1.05,0,-.62)],g2);N=24
    spin=lambda f,n:(math.radians(62)+.35*math.sin(2*math.pi*f/n),math.radians(-24),math.radians(18)+.15*math.cos(2*math.pi*f/n));W=H=560
elif name=='quest':
    bpy.ops.object.text_add(rotation=(math.pi/2,0,0));o=C.object;o.data.body='?';o.data.font=bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fonte.ttf'));o.data.size=3.6;o.data.extrude=.2;o.data.bevel_depth=.11;o.data.bevel_resolution=8;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.offset=.05;o.data.materials.append(AMB());o.parent=root;o.location=(0,0,0);N=36;W=H=640
elif name in('coin','coinbio','coinheart','coinplay'):
    disc(1.3,.2,GLASS((.45,.72,1),.05),bev=.09)
    a=[(1.3*math.cos(t*math.pi/64),0,1.3*math.sin(t*math.pi/64)) for t in range(128)];tube(a,.035,GOLD(.15),True)
    m=GOLD(.25)
    if name=='coin':
        curve([arc(0,.36,.36,0,2*math.pi-.01)],.06,.05,m)
        curve([[(-.66,-.72)]+arc(0,-.72,.66,math.pi,0,30)[1:-1]+[(.66,-.72)]],.06,.05,m)
    elif name=='coinheart':
        p=[];
        for i in range(80):
            t=2*math.pi*i/80;p.append((.052*16*math.sin(t)**3,.052*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))+.06))
        i0=min(range(80),key=lambda i:p[i][1]);it=max(range(80),key=lambda i:-abs(p[i][0])-(9 if p[i][1]<0 else 0))
        keep=[q for i,q in enumerate(p) if min(abs(i-i0),80-abs(i-i0))>6 and min(abs(i-it),80-abs(i-it))>2]
        k=next(i for i in range(len(keep)) if keep[i][1]<-.45 and keep[(i+1)%len(keep)][1]<-.45 and keep[i][0]>0>keep[(i+1)%len(keep)][0])
        a,b=keep[k],keep[(k+1)%len(keep)];tip=(0,a[1]-.20);rd=[((1-t)**2*a[0]+2*t*(1-t)*tip[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*tip[1]+t*t*b[1]) for t in [j/10 for j in range(1,10)]]
        curve([keep[:k+1]+rd+keep[k+1:]],.07,.05,m)
    elif name=='coinbio':
        for sx in(-1,1):
            pts=[]
            q=[(.34*sx+.40*math.cos(t),.20*math.sin(t)) for t in [2*math.pi*i/60 for i in range(60)]]
            r=math.radians(38);tube([(x*math.cos(r)-y*math.sin(r),.0,x*math.sin(r)+y*math.cos(r)) for x,y in q],.085,m,True)
    else:curve([rounded([(-.42,.62),(-.42,-.62),(.68,0)],.16)],.08,.06,m)
    N=36;W=H=520
elif name=='pause':
    disc(1.35,.42,GLASS((.25,.55,1),.08),bev=.18)
    for x in(-.38,.38):curve([rounded([(x-.19,.62),(x+.19,.62),(x+.19,-.62),(x-.19,-.62)],.12)],.12,.09,GELO(),loc=(0,-.05,0))
    a=[(1.38*math.cos(t*math.pi/64),0,1.38*math.sin(t*math.pi/64)) for t in range(128)];tube(a,.05,GOLD(.12),True)
    N=24;W=H=640;spin=lambda f,n:(math.radians(8)*math.sin(2*math.pi*f/n),0,math.radians(26)*math.cos(2*math.pi*f/n))
elif name=='magnet':
    m=AZUL();p=[(-1,0,-1.0+.05*i) for i in range(21)]
    u=[(x,0,z) for x,z in [(-.95,-.75),(-.95,.25)]+[(-.95*math.cos(t*math.pi/40),.25+.95*math.sin(t*math.pi/40)) for t in range(1,40)]+[(.95,.25),(.95,-.75)]]
    def bar(pts,mm):
        prof=rounded([(-.36,-.33),(.36,-.33),(.36,.33),(-.36,.33)],.13);n=len(prof);V=[];F=[]
        for i,q in enumerate(pts):
            q=Vector(q);t=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(i-1,0)])).normalized();nn=Vector((t.z,0,-t.x))
            for x,y in prof:V.append(q+nn*x+Vector((0,1,0))*y)
        for i in range(len(pts)-1):
            for j in range(n):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        F+= [tuple(range(n))[::-1],tuple(range((len(pts)-1)*n,len(pts)*n))]
        me=bpy.data.meshes.new('mg');me.from_pydata(V,[],F);me.validate();o=bpy.data.objects.new('mg',me);sc.collection.objects.link(o);bm=__import__('bmesh').new();bm.from_mesh(me);__import__('bmesh').ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);add(o,mm,.05,4)
    bar(u,m)
    for x in(-.95,.95):bar([(x,0,-.77),(x,0,-1.38)],GELO())
    N=24;W=H=640;spin=lambda f,n:(math.radians(10)*math.sin(2*math.pi*f/n),0,math.radians(30)*math.cos(2*math.pi*f/n))
elif name in('prodclay','prodgold'):
    G=name=='prodgold';clay=mat('clay',(.34,.33,.32),0,.9)
    # square perfume bottle
    body=GLASS((.90,.96,1),.015) if G else clay;liq=mat('liq',(.02,.24,1),0,.05,trans=.94,ior=1.33,emit=(.01,.16,1),es=.16) if G else clay
    cap=mat('cap',(1,.46,.09),1,.22,emit=(1,.40,.04),es=.16) if G else clay
    def box(sx,sy,sz,z,m,bev):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,z));o=C.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(o,m,bev,8)
    box(1.9,1.9,2.15,-.75,body,.22)
    if G:box(1.52,1.52,1.62,-.80,liq,.12)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.38,depth=.34,location=(0,0,.46));add(C.object,cap,.03)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.47,depth=.07,location=(0,0,.36));add(C.object,cap,.02)
    box(1.08,1.08,.92,1.05,cap,.09)
    if G:
        lab=mat('lab',(1,.50,.12),1,.25,emit=(1,.50,.08),es=.45)
        for k in range(4):
            a=k*math.pi/2;s=curve([[(math.sin(t)*.0,0) for t in (0,1,2)]],0,0,lab) if 0 else None
            p=[((.36 if i%2==0 else .10)*math.sin(i*math.pi/4),(.36 if i%2==0 else .10)*math.cos(i*math.pi/4)) for i in range(8)]
            o=curve([p],.012,.008,lab,loc=(.965*math.sin(a),-.965*math.cos(a),-.72),rot=(math.pi/2,0,a))
    N=48;W,H=620,860;cam_d=12;lens=62;tgt=(0,0,-.17);ch=1.9;spin=lambda f,n:(0,0,(math.pi/2)*f/n)
root.rotation_mode='XYZ'
if name=='prodgold':cy.film_transparent_glass=False
# camera
cd=bpy.data.cameras.new('c');cd.lens=lens;co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);co.location=(0,-cam_d,ch+tgt[2]);d=Vector(tgt)-co.location;co.rotation_euler=d.to_track_quat('-Z','Y').to_euler();sc.camera=co
if max(W,H)==W: pass
if name.startswith('prod'):cd.sensor_fit='VERTICAL';cd.sensor_height=30
else:cd.lens=lens
# lights
def area(loc,size,e,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=col;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=next(x for x in nt.nodes if x.type=='BACKGROUND')
tc=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1
nt.links.new(tc.outputs['Generated'],sep.inputs[0]);nt.links.new(sep.outputs['Z'],mr.inputs[0]);nt.links.new(mr.outputs[0],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0])
e=rp.color_ramp.elements;warm=name in('star','quest');e[0].color=(.10,.045,.012,1) if warm else (.010,.030,.12,1);e[1].color=(1,.86,.66,1) if warm else (.84,.93,1,1);x=e.new(.5);x.color=(.36,.20,.09,1) if warm else (.07,.17,.46,1);bg.inputs[1].default_value=.75
k=1 if not name.startswith('prod') else 1.35
if warm:
    area((-5,-5,5),3.2,620*k,(1,.93,.82));area((5.5,-3,1.5),1.2,340*k,(1,.75,.42),6);area((-5.5,1.5,-1),1.0,320*k,(.45,.65,1),6);area((0,5,4),4,520*k,(1,.82,.55));area((0,-6,-5),4,90*k,(1,.6,.3))
else:
    area((-5,-5,5),3.2,640*k,(1,.97,.93));area((5.5,-3,1.5),1.2,340*k,(1,.86,.66),6);area((-5.5,1.5,-1),1.0,380*k,(.35,.62,1),6);area((0,5,4),4,560*k,(.62,.82,1));area((0,-6,-5),4,120*k,(.3,.5,1))
if name=='prodclay':
    for o in list(sc.objects):
        if o.type=='LIGHT':o.data.color=(1,1,1);o.data.energy*=.42
    e[0].color=(.1,.1,.1,1);e[1].color=(.7,.7,.7,1);x.color=(.3,.3,.3,1)
R.resolution_x,R.resolution_y=W,H;R.resolution_percentage=100
R.use_persistent_data=True
os.makedirs(f'{OUT}/{name}',exist_ok=True)
fr=range(N) if frames=='all' else [int(x) for x in frames.split(',')]
import time
for f in fr:
    fp=os.path.abspath(f'{OUT}/{name}/{f:02d}.png')
    if frames=='all' and os.path.exists(fp):continue
    t=time.time();root.rotation_euler=spin(f,N);R.filepath=fp;bpy.ops.render.render(write_still=True);print('F',name,f,N,round(time.time()-t,2),flush=True)
