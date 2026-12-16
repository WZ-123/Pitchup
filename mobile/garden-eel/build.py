"""PitchUp • Garden Eel. Blender 4.5+, run in a fresh background process."""
import bpy as b, bmesh, sys, math
from pathlib import Path
from math import pi,cos,sin,radians
from mathutils import Vector as V, Euler
out=Path(__file__).resolve().parent
draft='draft' in sys.argv
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
scene=b.context.scene
scene.name='PitchUp  /  Garden Eel'
def collection(name):
    c=b.data.collections.new(name)
    scene.collection.children.link(c)
    return c
animal=collection('01   Garden Eel  /  花园鳗')
studio=collection('02   Studio  /  预览')
def mat(name,hex,rough=.65):
    m=b.data.materials.new(name)
    m.use_nodes=True
    def lin(v):return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
    m.diffuse_color=(*[lin(n/255) for n in bytes.fromhex(hex)],1)
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Roughness'].default_value=rough
    return m
snow=mat('Eel | Milk','FFFDF9')
headmat=mat('Head | Milk','FFFDF9')
pink=mat('Eel | Raspberry','E30078')
eye=mat('Eel | Porcelain','FFFFFF',.39)
ink=mat('Eel | Midnight','211D2C',.28)
smile=mat('Eel | Plum','593549')
mouth=mat('Eel | Rose','CB4370')
gold=mat('Base | Mango','FFB908',.47)
honey=mat('Base | Apricot','EC8A06',.48)
well=mat('Base | Warm shadow','975026')
depth=mat('Base | Cocoa','482933')
floor=mat('Studio | Lagoon','83B5C4')
clay=mat('Clay | Shell','DBDADE')
shade=mat('Clay | Faint spots','B8B5C0')
def mesh(name,vs,polys,materials,smooth=True,c=animal):
    me=b.data.meshes.new(name)
    me.from_pydata(vs,[],polys)
    for m in dict.fromkeys(materials):me.materials.append(m)
    for p,m in zip(me.polygons,materials):
        p.material_index=me.materials.find(m.name)
        p.use_smooth=smooth
    bm=bmesh.new()
    bm.from_mesh(me)
    if c==animal:
        assert all(e.is_manifold for e in bm.edges),name
        assert all(f.calc_area()>1e-10 for f in bm.faces),name
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(me);bm.free()
    me.update()
    ob=b.data.objects.new('GardenEel.'+name,me)
    c.objects.link(ob)
    return ob
def loft(name,rings,mats,smooth=True):
    n=len(rings[0]);q=n*(len(rings)-1)
    vs=sum(rings,[])
    fs=[tuple(reversed(range(n))),tuple(range(q,q+n))]
    ms=[mats[0],mats[-1]]
    for j in range(len(rings)-1):
        for i in range(n):
            x=n*j+i;y=n*j+(i+1)%n
            fs.append((x,y,y+n,x+n));ms.append(mats[j])
    return mesh(name,vs,fs,ms,smooth)
# The rounded plinth, bevel and inset burrow are a single closed mesh.
def square(w,r,z):
    vs=[]
    for i in range(4):
        u=pi/4+i*pi/2
        for j in range(8):
            a=i*pi/2+pi/2*j/7
            vs.append(((w-r)*(1 if cos(u)>0 else -1)+r*cos(a),(w-r)*(1 if sin(u)>0 else -1)+r*sin(a),z))
    return vs
def ring(r,z):
    return [(r*cos((i+.5)*pi/16),r*sin((i+.5)*pi/16),z) for i in range(32)]
rings=[square(*v) for v in [(.953,.188,0),(1.004,.239,.014),(1.043,.278,.061),(1.056,.291,.13),(1.056,.291,.615),(1.043,.278,.682),(1.008,.243,.724),(.949,.184,.75)]]
rings.extend(ring(*v) for v in [(.726,.75),(.514,.75),(.477,.741),(.455,.715),(.45,.655),(.45,.22),(.413,.113),(.345,.085)])
base=loft('Base',rings,[honey,honey,gold,gold,gold,gold,gold,gold,gold,gold,gold,honey,well,depth,depth])
# Tapered shaft with patches sewn into the topology, no offset decal geometry.
n=20
levels=[.096,.132,.31,.51,.746,.895,1.01,1.115,1.237,1.341,1.521,1.751,1.979,2.166,2.304,2.435,2.55,2.65,2.741,2.809,2.875]
def center(z):return -.068*max(0,(z-2.375)/.50)**2
def surface(t,z):
    w=.282-.014*z+.023*max(0,(z-2.59)/.29)**2
    return (sin(t)*w,center(z)-cos(t)*w,z)
vs=[surface(i*2*pi/n,z) for z in levels for i in range(n)]
idx=lambda i,j:j*n+(i%n)
polys=[tuple(reversed(range(n)))];ms=[snow]
# x range, height range, width and height as fraction of rectangular patch.
spots=[(1,5,5,8,.64,.62),(2,9,9,15,.76,.838),(-7,0,11,15,.64,.74),(-3,1,9,11,.58,.54),(9,14,6,10,.67,.71),(7,11,15,18,.60,.68),(-9,-5,15,18,.50,.58)]
skip=set()
for l,r,lo,hi,rw,rh in spots:
    cells={(i%n,j) for i in range(l,r) for j in range(lo,hi)}
    assert not (cells&skip)
    skip.update(cells)
    border=[(i,lo) for i in range(l,r)]+[(r,j) for j in range(lo,hi)]+[(i,hi) for i in range(r,l,-1)]+[(l,j) for j in range(hi,lo,-1)]
    outer=[idx(*p) for p in border]
    mid=(l+r)*pi/n;z0=(levels[hi]+levels[lo])/2
    a0=(r-l)*pi/n;b0=(levels[hi]-levels[lo])/2
    for scale,m in [(1,snow),(.56,pink)]:
        inner=[]
        for i,j in border:
            a=math.atan2((levels[j]-z0)/b0,(i*2*pi/n-mid)/a0)
            u=cos(a)*rw*scale;v=sin(a)*rh*scale
            inner.append(len(vs))
            vs.append(surface(mid+a0*(u+.045*v),z0+b0*v))
        for k in range(len(border)):
            polys.append((outer[k-1],outer[k],inner[k],inner[k-1]));ms.append(m)
        outer=inner
    midpt=len(vs);vs.append(surface(mid,z0))
    for k in range(len(border)):
        polys.append((outer[k-1],outer[k],midpt));ms.append(pink)
for j in range(len(levels)-1):
    for i in range(n):
        if (i,j) not in skip:
            polys.append([idx(i,j),idx(i+1,j),idx(i+1,j+1),idx(i,j+1)]);ms.append(snow)
# Neck curves continuously into a short rounded snout.
head0=len(vs)
prev=[idx(i,len(levels)-1) for i in range(n)]
for z,w,front,back in [(2.934,.278,-.401,.185),(2.986,.302,-.521,.182),(3.042,.336,-.623,.174),(3.118,.365,-.699,.16),(3.217,.366,-.71,.141),(3.316,.338,-.643,.101),(3.402,.293,-.537,.043),(3.476,.217,-.426,-.054),(3.523,.116,-.335,-.14),(3.536,.042,-.271,-.19)]:
    now=[]
    for i in range(n):
        a=2*pi*i/n
        now.append(len(vs))
        vs.append((w*sin(a),(front+back)/2-(back-front)*cos(a)/2,z))
    for i in range(n):
        polys.append((prev[i-1],prev[i],now[i],now[i-1]));ms.append(snow)
    prev=now
polys.append(tuple(prev));ms.append(snow)
used=sorted({i for f in polys for i in f})
remap={a:i for i,a in enumerate(used)}
for j,f in enumerate(polys):
    if min(vs[i][2] for i in f)>=2.875:ms[j]=headmat
skin=mesh('Body',[vs[i] for i in used],[[remap[i] for i in f] for f in polys],ms)
def ellipsoid(name,c,rad,m,rot=0,n=14,k=9):
    R=Euler((0,0,rot)).to_matrix()
    rings=[]
    for j in range(1,k+1):
        t=pi*j/(k+1)-pi/2
        rings.append([V(c)+R@V((rad[0]*sin(a)*cos(t),-rad[1]*cos(a)*cos(t),rad[2]*sin(t))) for a in [i*2*pi/n for i in range(n)]])
    return loft(name,rings,[m]*(k-1))
eyeparts={}
for s,side in [(-1,'R'),(1,'L')]:
    angle=s*radians(46)
    front=V((sin(angle),-cos(angle),0))
    lateral=V((cos(angle),sin(angle),0))
    center_eye=V((s*.275,-.345,3.326))
    sclera=ellipsoid('Eye.'+side,center_eye,(.169,.146,.187),eye,angle,16,10)
    c=center_eye+front*.121+V((0,0,.014))
    iris=ellipsoid('Pupil.'+side,c,(.098,.049,.108),ink,angle,16,9)
    dot=ellipsoid('Light.'+side,c+front*.037+V((0,0,.037))-lateral*.028,(.017,)*3,eye,angle,8,5)
    eyeparts[sclera]=(s,'eye',center_eye,front,lateral)
    eyeparts[iris]=(s,'pupil',c,front,lateral)
    eyeparts[dot]=(s,'dot',c,front,lateral)
def smilept(a,t,expr=''):
    u=sin(a);d=cos(a)
    x=.14*u
    z=3.115+.027*u*u
    y=-.704+.044*u*u
    height=.011
    if expr=='Happy':
        z+=.051*u*u-.005;height=.015
    if expr=='Angry':
        z+=.032-.051*u*u
    if expr=='Surprise':
        x=.054*u;z=3.143;y=-.708+.009*u*u;height=.061
    return V((x,y-.016*d*cos(t),z+height*d*sin(t)))
angles=[(i/12-.5)*pi*.979 for i in range(13)]
lip=loft('Smile',[[smilept(a,t*pi/4) for t in range(8)] for a in angles],[smile]*12)
# Local Y of every stalk joint points up the column.
bones=['Root','Base','Body','Body.01','Body.02','Body.03','Body.04','Head']
starts=[.682,1.084,1.509,1.954,2.383,2.824]
arm=b.data.armatures.new('GardenEel.Skeleton')
rig=b.data.objects.new('GardenEel.Root',arm);animal.objects.link(rig)
rig['animal']='GardenEel';rig['part']='Root';rig.show_in_front=True;arm.display_type='STICK'
b.context.view_layer.objects.active=rig
rig.select_set(True)
b.ops.object.mode_set(mode='EDIT')
for j,name in enumerate(bones):
    k=arm.edit_bones.new(name)
    if j==0:k.head=(0,0,0);k.tail=(0,-.451,0)
    elif j==1:k.head=(0,0,0);k.tail=(0,0,.61)
    else:
        k.head=(0,0,starts[j-2]);k.tail=(0,0,starts[j-1]) if j<7 else (0,-.291,3.424)
    if j>0:k.parent=arm.edit_bones['Root' if j<3 else bones[j-1]]
    if j>2:k.use_connect=True
b.ops.object.mode_set(mode='OBJECT')
for k in arm.bones:k['part']=k.name
exprs=['Blink','Happy','Surprise','Angry','Hide']
def adjust(o,v,key,i):
    p=v.copy()
    if key=='Hide':
        if p.z<2.875:
            p.y-=center(p.z)
            p.z=.099+.072*(p.z-.096)
            p.x*=.86;p.y*=.86
        else:
            p.y+=.068+.177*min(1,(p.z-2.875)/.15)
            p.y*=.86;p.x*=.86;p.z=.299+(p.z-2.875)*.86
        return p
    if o==lip:return smilept(angles[i//8],i%8*pi/4,key)
    if o not in eyeparts:return p
    s,label,c,f,l=eyeparts[o]
    d=p-c;u=d.dot(l);z=d.z
    if label=='eye':
        if key=='Surprise':p+=d*.087+f*.009
        if key=='Angry':p.z+=s*.17*u-.17*z
        return p
    if key in ('Blink','Happy'):
        if label=='dot':return c-f*.088+d*.07
        p.z=c.z+z*.127+((.029-.062*(u/.098)**2) if key=='Happy' else -.009+.016*(u/.098)**2)
        p+=f*.003
    elif key=='Surprise':
        p=c+.686*d+f*.038
    elif key=='Angry':
        p.z=c.z+.588*z+.483*s*u-.014
    return p
for o in list(animal.objects):
    if o.type!='MESH':continue
    o.parent=rig
    o['part']='Base' if o==base else 'Body' if o==skin else 'Head'
    groups={}
    for v in o.data.vertices:
        z=v.co.z
        weights={'Base':1} if o==base else {'Head':1}
        if o==skin:
            weights={'Body':1}
            for j in range(1,6):
                t=max(0,min(1,(z-starts[j]+.19)/.38))
                if t:weights={bones[j+1]:1-t,bones[j+2]:t}
        for k,w in weights.items():
            if w<.000001:continue
            if k not in groups:groups[k]=o.vertex_groups.new(name=k)
            groups[k].add([v.index],w,'REPLACE')
    if o!=base:
        o.shape_key_add(name='Basis')
        for e in (['Hide'] if o==skin else exprs):
            key=o.shape_key_add(name=e,from_mix=False)
            for v in o.data.vertices:key.data[v.index].co=adjust(o,v.co,e,v.index)
    mod=o.modifiers.new('Skin','ARMATURE');mod.object=rig
def export(name):
    b.ops.object.select_all(action='DESELECT')
    for o in animal.objects:o.select_set(True)
    b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',use_selection=True,export_extras=True,export_skins=True,export_morph=True,export_morph_normal=True,export_animations=False,export_yup=True)
if not draft:
    export('GardenEel')
    orig=[]
    for o in (base,skin):
        for k,m in enumerate(o.data.materials):
            orig.append((o,k,m))
            o.data.materials[k]=shade if m in (pink,well,honey) else depth if m==depth else clay
    export('GardenEel-Clay')
    for o,k,m in orig:o.data.materials[k]=m
for k in exprs:
    rig[k]=0.
    rig.id_properties_ui(k).update(min=0.,max=1.,default=0.)
    for o in rig.children:
        if not o.data.shape_keys or k not in o.data.shape_keys.key_blocks:continue
        drv=o.data.shape_keys.key_blocks[k].driver_add('value').driver
        drv.type='AVERAGE'
        var=drv.variables.new()
        var.name='amount';var.type='SINGLE_PROP'
        var.targets[0].id=rig;var.targets[0].data_path='["'+k+'"]'
def refresh():
    rig.update_tag(refresh={'OBJECT','DATA','TIME'})
    b.context.view_layer.update()
    for o in rig.children:
        if o.data.shape_keys:
            o.data.shape_keys.update_tag()
            for d in o.data.shape_keys.animation_data.drivers:d.driver.type='AVERAGE'
    scene.frame_set(1)
    assert all(d.driver.is_valid for o in rig.children if o.data.shape_keys for d in o.data.shape_keys.animation_data.drivers)
refresh()
def studio_obj(data,loc,aim):
    o=b.data.objects.new(data.name,data)
    studio.objects.link(o)
    o.location=loc
    o.rotation_euler=(V(aim)-V(loc)).to_track_quat('-Z','Y').to_euler()
    return o
mesh('Backdrop',[(-100,-100,0),(100,-100,0),(100,100,0),(-100,100,0)],[(0,1,2,3)],[floor],False,studio)
def light(name,loc,power,size,col):
    data=b.data.lights.new(name,'AREA')
    data.energy=power;data.shape='DISK';data.size=size;data.color=col
    studio_obj(data,loc,(0,0,1.6))
light('Window',(-3,-5,7),825,4.5,(1,.919,.83))
light('Sea',(4,-2,4.5),284,4,(.77,.876,1))
light('Edge',(1,4,6),818,3.2,(.858,.946,1))
world=scene.world=b.data.worlds.new('Daylight')
world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.738,.823,.95,1)
bg.inputs[1].default_value=.465
cam=scene.camera=studio_obj(b.data.cameras.new('Garden Eel'),(0,-12,5),(0,0,1.65))
cam.data.type='ORTHO'
def view(angle,elev,scale,aim):
    theta=radians(angle);el=radians(elev)
    cam.location=V(aim)+V((sin(theta)*cos(el),-cos(theta)*cos(el),sin(el)))*15
    cam.rotation_euler=(V(aim)-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=scale
view(43,13,4.57,(0,0,1.65))
scene.render.engine='CYCLES'
scene.cycles.samples=5 if draft else 24
scene.cycles.max_bounces=4
scene.cycles.use_denoising=True
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.view_settings.exposure=-.61
scene.render.resolution_x=scene.render.resolution_y=1440
scene.render.resolution_percentage=50 if draft else 100
scene.render.filepath='//GardenEel.png'
scene.render.image_settings.file_format='PNG'
b.ops.object.select_all(action='DESELECT')
rig.select_set(True)
for area in b.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.overlay.show_overlays=False
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_camera_zoom=2
        sp.shading.color_type='MATERIAL'
        sp.shading.studio_light='paint.sl'
        sp.shading.show_object_outline=False
    if area.type=='PROPERTIES':area.spaces.active.context='OBJECT'
if not draft:b.ops.wm.save_as_mainfile(filepath=str(out/'GardenEel.blend'),compress=True)
def render(name):
    scene.render.filepath=str(out/(name+'.png'))
    b.ops.render.render(write_still=True)
render('Draft' if draft else 'GardenEel')
if draft:
    view(0,4,1.65,(0,-.246,3.136))
    for em in ('Neutral','Happy','Angry','Surprise','Blink'):
        for k in exprs:rig[k]=float(k==em)
        refresh()
        render(em)
    view(38,24,3.35,(0,0,.57))
    rig['Blink']=0.
    rig['Hide']=1.
    refresh()
    render('Hidden')
print('triangles',sum(len(f.vertices)-2 for o in rig.children for f in o.data.polygons))
