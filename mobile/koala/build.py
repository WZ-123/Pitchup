"""PitchUp • Koala. Blender 4.5+, run in a fresh background process."""
import bpy as b, bmesh, sys, math
from pathlib import Path
from math import pi,cos,sin,radians
from mathutils import Vector as V, Euler
out=Path(__file__).resolve().parent
draft='draft' in sys.argv
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
scene=b.context.scene
scene.name='PitchUp  /  Koala'
def collection(name):
    c=b.data.collections.new(name)
    scene.collection.children.link(c)
    return c
animal=collection('01   Koala  /  树熊')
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
def mesh(name,vs,polys,materials,smooth=False,c=animal):
    if c==animal:c=group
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
    ob=b.data.objects.new('Koala.'+name,me)
    c.objects.link(ob)
    return ob
def loft(name,rings,mats,smooth=False):
    n=len(rings[0]);q=n*(len(rings)-1)
    vs=sum(rings,[])
    fs=[tuple(reversed(range(n))),tuple(range(q,q+n))]
    ms=[mats[0],mats[-1]]
    for j in range(len(rings)-1):
        for i in range(n):
            x=n*j+i;y=n*j+(i+1)%n
            fs.append((x,y,y+n,x+n));ms.append(mats[j])
    return mesh(name,vs,fs,ms,smooth)
prop=collection('02   Eucalyptus  /  桉树')
studio.name='03   Studio'
group=animal
fur=mat('Mist','9297A4')
silver=mat('Silver','B0B6C0')
flank=mat('Slate','747C8C')
cloud=mat('Cloud','E7E4DC')
milk=mat('Vanilla','FFF5DF')
pink=mat('Petal','F3A79A')
rose=mat('Shell','D37D79')
ink=mat('Ink','252433',.25)
nose=mat('Graphite','343342',.38)
berry=mat('Mulberry','543842')
white=mat('Spark','FFFFFF',.22)
paw=mat('Paws','575767')
nail=mat('Claws','373746')
clay=mat('Clay','E3E1DE')
floor=mat('Studio celadon','99C8BA')
parts={}
def part(obj,j):
    parts[obj]=j
    return obj
def lathe(name,levels,m,n=12,transform=V):
    rings=[]
    for z,rx,ry,x,y in levels:
        rings.append([transform((x+rx*sin(i*2*pi/n),y-ry*cos(i*2*pi/n),z)) for i in range(n)])
    return loft(name,rings,m if isinstance(m,list) else [m]*(len(rings)-1))
def oval(name,c,r,m,n=10,k=6,rot=(0,0,0),transform=V):
    R=Euler(rot).to_matrix()
    levels=[]
    for i in range(k):
        a=(i+.5)*pi/k-pi/2
        levels.append((r[2]*sin(a),r[0]*cos(a),r[1]*cos(a),0,0))
    return lathe(name,levels,m,n,lambda p:transform(V(c)+R@V(p)))
def tube(name,path,m,n=8,axis=(0,-1,0),transform=V):
    rings=[]
    for i,p in enumerate(path):
        d=(V(path[min(i+1,len(path)-1)][:3])-V(path[max(0,i-1)][:3])).normalized()
        u=d.cross(V(axis)).normalized();w=u.cross(d)
        rings.append([transform(V(p[:3])+u*cos(a)*p[3]+w*sin(a)*p[-1]) for a in [2*pi*(j+.5)/n for j in range(n)]])
    return loft(name,rings,m if isinstance(m,list) else [m]*(len(rings)-1))
# Pear-shaped back and pale bib. The chest faces into the tree.
bones=[('Root',None,(0,0,0),(0,-.45,0)),('Body','Root',(-.33,0,.72),(-.09,0,1.67)),('Chest','Body',(-.09,0,1.67),(0,0,2.39)),('Head','Chest',(-.16,-.14,2.34),(-.24,-.22,3.18))]
body=lathe('Body',[(.39,.27,.28,-.38,.01),(.5,.55,.52,-.37,.01),(.8,.758,.67,-.343,0),(1.18,.83,.726,-.31,0),(1.61,.78,.68,-.2,0),(2.03,.694,.595,-.053,0),(2.31,.539,.49,-.01,0),(2.5,.28,.32,-.07,0)],[cloud,silver,fur,fur,fur,fur,silver],14)
part(body,'Body')
part(oval('Bib',(.35,-.018,1.82),(.394,.55,.723),milk,12,7,(0,.22,0)),'Chest')
# Facial features use a tilted, forward-looking head frame.
C=V((-.274,-.213,2.875))
Q=Euler((-.045,-.115,.111)).to_matrix()
def H(p):return C+Q@V(p)
def face(name,c,r,m,n=10,k=6,rot=(0,0,0)):
    return part(oval(name,c,r,m,n,k,rot,H),'Head')
rings=[]
for j,(z,x,y,dy) in enumerate([(-.788,.35,.36,0),(-.68,.694,.561,-.02),(-.471,.919,.706,-.014),(-.257,1.016,.757,0),(.069,.988,.77,0),(.416,.875,.686,.02),(.653,.665,.544,.026),(.782,.347,.327,.03)]):
    ring=[]
    for i in range(16):
        a=2*pi*i/16
        dz=[.162,.126,.014,-.074,-.105,-.128,-.16,-.17,-.17][min(i,16-i)] if j==3 else 0
        ring.append(H((x*sin(a),dy-y*cos(a),z+dz)))
    rings.append(ring)
head=part(loft('Head',rings,[cloud,milk,milk,fur,fur,fur,fur]),'Head')
for i,p in enumerate(head.data.polygons):
    if i>=2 and (i-2)//16 in (0,1,2) and 4<=(i-2)%16<12:p.material_index=head.data.materials.find(fur.name)
eyes={}; brows={}
for s,side in [(1,'L'),(-1,'R')]:
    ear='Ear.'+side
    bones.append((ear,'Head',H((s*.71,0,.203)),H((s*1.31,.06,.355))))
    # Scalloped outline, folded cream ruff and inset concha.
    rings=[]
    for j,(rx,rz,depth) in enumerate([(.18,.2,.302),(.411,.422,.208),(.54,.538,.038),(.493,.49,-.111),(.411,.395,-.19),(.32,.313,-.156),(.213,.207,-.086),(.09,.087,-.067)]):
        ring=[]
        for i in range(24):
            a=2*pi*i/24
            t=1+(.15 if i in (0,2,5,22,20) and j in (2,3) else 0)
            ring.append(H((s*(.99+rx*t*cos(a)),.016+depth+.081*cos(a),.223+rz*t*sin(a))))
        rings.append(ring)
    part(loft(ear,rings,[fur,fur,silver,cloud,milk,rose,pink]),ear)
    # Soft triangular tufts beside each cheek
    for j in range(2):
        part(tube('Ruff%d.'%j+side,[(.766*s,-.046,-.228-j*.15,.17,.22),(.907*s,-.061,-.291-j*.157,.105,.144),((1.079-.069*j)*s,-.084,-.329-j*.175,.012,.018)],fur if not j else cloud,6,transform=H),'Head')
    c=V((.447*s,-.685,.015))
    eye=face('Eye.'+side,c,(.118,.086,.132),ink,12,7,(0,0,s*.34))
    eyes[eye]=(c,s,False)
    for i,(dx,dz,r) in enumerate([(-.026,.042,.029),(.042,-.035,.012)]):
        dot=face('Shine%d.'%i+side,c+V((s*.025+dx,-.075+dx*s*.3,dz)),(r,)*3,white,8,4)
        eyes[dot]=(c,s,True)
    brow=V((s*.43,-.644,.26))
    brows[face('Brow.'+side,brow,(.114,.029,.038),cloud,8,4,(0,s*.14,s*.39))]=(brow,s)
    face('Blush.'+side,(s*.604,-.589,-.165),(.134,.029,.064),pink,10,4,(0,0,s*.592))
# Broad, leathery pear-shaped nose, narrow at the bridge.
part(lathe('Nose',[(-.311,.091,.075,0,-.811),(-.274,.191,.117,0,-.818),(-.184,.237,.162,0,-.824),(-.057,.221,.171,0,-.821),(.116,.163,.137,0,-.788),(.188,.091,.087,0,-.76)],nose,12,H),'Head')
for s in [-1,1]:face('Nostril',(.131*s,-.94,-.21),(.047,.02,.032),ink,8,4,(0,-s*.34,s*.6))
def lippt(i,j,em=''):
    u=sin((i/12-.5)*pi*.975); v=math.sqrt(1-u*u)
    a=2*pi*j/8
    x=.169*u;z=-.418+.05*u*u;thick=.016
    if em=='Happy':x=.219*u;z=-.428+.116*u*u;thick=.026
    if em=='Angry':z=-.367-.052*u*u
    if em=='Surprise':x=.077*u;z=-.442;thick=.08
    return H((x,-.753-.022*v*cos(a)+.14*x*x-(z+.416)*.197,z+thick*v*sin(a)))
lip=part(loft('Smile',[[lippt(i,j) for j in range(8)] for i in range(13)],[berry]*12),'Head')
# Limbs curve around opposite sides of the sloping trunk.
for s,side in [(-1,'R'),(1,'L')]:
    arm,fore,hand,thigh,foot=[k+'.'+side for k in ['Arm','Forearm','Hand','Thigh','Foot']]
    shoulder=(-.16,.394*s,1.991)
    elbow=(.365,.564*s,1.807 if s<0 else 2.04)
    wrist=(1.022,.421*s,2.057) if s<0 else (1.29,.335*s,2.24)
    tip=(1.342,-.319,2.139) if s<0 else (1.574,.047,2.289)
    hip=(-.527,.34*s,1.05);knee=(.184,.52*s,1.19);ankle=(.275,.383*s,.717);toe=(.871,.31*s,.998)
    bones.extend([(arm,'Chest',shoulder,elbow),(fore,arm,elbow,wrist),(hand,fore,wrist,tip),(thigh,'Body',hip,knee),(foot,thigh,ankle,toe)])
    mix=lambda a,b,w:tuple(V(a).lerp(V(b),w))
    part(tube(arm,[(-.382,.378*s,2.032,.135,.152),(*shoulder,.319,.279),(*mix(shoulder,elbow,.53),.313,.266),(*elbow,.268,.24),(*mix(elbow,wrist,.44),.248,.229),(*wrist,.184,.174),(*mix(wrist,tip,.37),.147,.14)],[fur,fur,fur,fur,silver,paw],10),arm)
    part(oval(hand,mix(wrist,tip,.58),(.24,.161,.18),paw,10,6,(0,-.15,.375 if s<0 else -.68)),hand)
    for j in range(-1,2):
        x,y,z=tip
        x-=abs(j)*.038;z+=j*.105
        part(tube('Finger.'+side,[(x-.129,y+s*.066,z,.072),(x,y,z,.07),(x+.07,y-s*.072,z-.022,.049),(x+.069,y-s*.161,z-.045,.012)],[paw,nail,nail],7,(0,0,1)),hand)
    part(oval(thigh,(-.288,.539*s,1.083),(.587,.329,.563),[silver,silver,fur,fur,fur,fur],12,7,(0,-.315,0)),thigh)
    part(tube(foot,[(-.267,s*.469,.794,.186),(.046,s*.464,.687,.251),(*ankle,.209),(.57,s*.384,.802,.183),(.759,s*.397,.942,.172),(*toe,.094)],[silver,silver,silver,paw,paw],10),foot)
    for j in range(-1,2):
        x=.745+.017*j;y=s*(.404+.021*j);z=.94+.102*j
        part(tube('Toe.'+side,[(x-.096,y,z-.075,.071),(x+.065,y,z,.067),(x+.156,y-s*.057,z+.043,.048),(x+.203,y-s*.14,z+.025,.011)],[paw,nail,nail],7,(0,0,1)),foot)
group=prop
wood=mat('Cinnamon','A96A4D')
bark=mat('Bark','895242')
honey=mat('Ochre','CB8660')
grain=mat('Heartwood','F6BF82')
sage=mat('Eucalyptus','68AE8C')
light=mat('Lime','B7D67A')
green=mat('Jade','368679')
moss=mat('Lichen','98BC71')
rock=mat('Sand','D8C4A2')
trunk=lathe('Gum',[(0,.592,.513,.442,0),(.373,.465,.424,.546,0),(1.24,.396,.358,.837,.023),(2.35,.354,.339,1.197,.046),(3.44,.322,.31,1.502,.068),(3.926,.312,.295,1.651,.067),(3.964,.28,.274,1.651,.067),(3.965,.238,.235,1.651,.067),(3.97,.193,.191,1.651,.067),(3.98,.152,.153,1.651,.067)], [bark,wood,wood,wood,wood,honey,grain,honey,grain],11)
for i,p in enumerate(trunk.data.polygons):
    if i>1 and (i-2)//11 in range(5):
        m=[wood,honey,wood,bark,wood,honey,wood,bark,wood,bark,bark][(i-2)%11]
        p.material_index=trunk.data.materials.find(m.name)
tube('Bough',[(1.392,.05,2.94,.222),(1.821,.026,3.205,.158),(2.112,.027,3.53,.125),(2.128,.027,3.559,.109),(2.134,.027,3.566,.081)],[wood,wood,honey,grain],9)
tube('Sprig',[(1.816,.036,3.246,.056),(2.16,-.032,3.866,.039),(2.464,.006,4.216,.013)],bark,6)
def leaf(start,end,w,base,top,roll=0):
    a=V(start);d=V(end)-a
    cross=d.cross(V((0,-1,roll))).normalized()*w
    front=cross.cross(d).normalized()
    b=a+d*.414+front*.077;c=a+d*.739+front*.054
    verts=[a,b-cross,b+front*w*.41,b+cross,c-cross*.72,c+front*w*.26,c+cross*.72,V(end),b-front*w*.14,c-front*w*.12]
    poly=[(0,1,2),(0,2,3),(1,4,5,2),(2,5,6,3),(4,7,5),(5,7,6)]
    mesh('Gum leaf',verts,poly+[tuple({2:8,5:9}.get(i,i) for i in f) for f in poly],[base,top]*3+[base]*6)
for a,end,w,col in [
    ((2.175,-.031,3.888),(2.111,.044,4.49),.13,(sage,light)),
    ((2.27,-.029,3.98),(2.817,.036,3.855),.121,(green,sage)),
    ((2.373,.004,4.115),(2.815,.046,4.409),.12,(light,sage)),
    ((2.038,-.019,3.649),(2.488,-.18,3.238),.147,(green,sage)),
    ((2.054,-.014,3.661),(1.925,-.524,3.061),.151,(sage,light)),
    ((1.857,.052,3.311),(2.523,.16,2.96),.147,(sage,green))]:
    leaf(a,end,w,*col)
# Twisting bark slivers lie just above the trunk.
for z,h,t in [(2.48,.801,-.31),(1.27,.532,.749),(3.477,.35,.3),(2.612,.53,.927)]:
    def surf(d,ang,lift):
        q=z+h*d
        rx=.408-.035*(q-1.24)+max(0,.927-q)*.107
        return (.454+.306*q+(rx+lift)*sin(ang),.019*q-(rx*.926+lift)*cos(ang),q)
    mesh('Bark detail',[surf(.0,t,0),surf(.4,t-.12,.009),surf(1,t+.06,0),surf(.481,t+.094,.014),surf(.43,t,.033),surf(.43,t,-.065)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(0,1,5),(1,2,5),(2,3,5),(3,0,5)],[honey]*4+[wood]*4)
lathe('Moss',[(0,1.38,.907,.231,0),(.078,1.511,1.018,.231,0),(.194,1.317,.904,.231,0),(.263,.884,.657,.231,0)], [green,moss,light],13)
for x,y,z,r in [(1.135,-.429,.222,.211),(1.454,-.286,.171,.103),(-.798,-.308,.203,.143),(-.544,-.5,.204,.084)]:
    oval('Stone',(x,y,z),(r, r*.83,r*.77),rock,7,4)
for x,y,scale in [(1.241,.01,1),(-1.006,.066,.52),(.812,-.681,.48)]:
    for j in range(5):
        a=j*2*pi/5
        leaf((x,y,.164),(x+scale*.47*cos(a),y+scale*.381*sin(a),.186+scale*(.365+.097*(j%3))),.125*scale,sage if j%2==0 else moss,light,1)
group=animal
arm=b.data.armatures.new('Koala.Skeleton')
rig=b.data.objects.new('Koala.Root',arm);animal.objects.link(rig)
rig['animal']='Koala';rig['part']='Root';rig.show_in_front=True;arm.display_type='STICK'
b.context.view_layer.objects.active=rig
rig.select_set(True)
b.ops.object.mode_set(mode='EDIT')
for name,parent,a,z in bones:
    k=arm.edit_bones.new(name)
    k.head=a;k.tail=z
    if parent:k.parent=arm.edit_bones[parent]
b.ops.object.mode_set(mode='OBJECT')
for k in arm.bones:k['part']=k.name
exprs=['Blink','Happy','Surprise','Angry']
def adjust(o,v,key,i):
    if o==lip:return lippt(i//8,i%8,key)
    p=Q.transposed()@(v-C)
    if o in eyes:
        c,s,glint=eyes[o];d=p-c
        if key in ('Blink','Happy'):
            if glint:return H(c+V((0,.054,0))+d*.03)
            p.z=c.z+d.z*.112+(.043-.06*(d.x/.118)**2 if key=='Happy' else -.021+.026*(d.x/.118)**2)
        if key=='Surprise':p=c+d*1.17
        if key=='Angry':p.z=c.z+d.z*.71+s*d.x*.38-.018
    if o in brows:
        c,s=brows[o];d=p-c
        if key=='Angry':
            p.z-=.076-.72*s*d.x;p.y-=.031
        if key=='Surprise':
            p.z+=.087-.25*s*d.x;p.y+=.043
        if key=='Happy':p.z+=.021;p.y+=.008
    return H(p)
for o in list(animal.objects):
    if o.type!='MESH':continue
    joint=parts[o];o.parent=rig;o['part']=joint
    groups={}
    for v in o.data.vertices:
        weights={joint:1}
        if joint=='Body':
            f=max(0,min(1,(v.co.z-1.31)/.73))
            weights={'Body':1-f,'Chest':f}
        elif joint.startswith('Arm.'):
            f=max(0,min(1,(v.co.x-.132)/.448))
            weights={joint:1-f,'Forearm.'+joint[-1]:f}
        for k,w in weights.items():
            if w<.000001:continue
            if k not in groups:groups[k]=o.vertex_groups.new(name=k)
            groups[k].add([v.index],w,'REPLACE')
    if o in eyes or o in brows or o==lip:
        o.shape_key_add(name='Basis')
        for e in exprs:
            key=o.shape_key_add(name=e,from_mix=False)
            for v in o.data.vertices:key.data[v.index].co=adjust(o,v.co,e,v.index)
    mod=o.modifiers.new('Skin','ARMATURE');mod.object=rig
def export(name,collections):
    b.ops.object.select_all(action='DESELECT')
    for coll in collections:
        for o in coll.objects:o.select_set(True)
    b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',use_selection=True,export_extras=True,export_skins=True,export_morph=True,export_morph_normal=True,export_animations=False,export_yup=True)
def claymode():
    orig=[]
    for o in parts:
        for k,m in enumerate(o.data.materials):
            if m not in (ink,nose,nail,white,berry):
                orig.append((o,k,m));o.data.materials[k]=clay
    return orig
if not draft:
    export('Koala',[animal])
    export('Eucalyptus',[prop])
    export('Koala-Tree',[animal,prop])
    orig=claymode()
    export('Koala-Clay',[animal])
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
bg.inputs[1].default_value=.535
cam=scene.camera=studio_obj(b.data.cameras.new('Koala'),(0,-12,5),(0,0,1.65))
cam.data.type='ORTHO'
def view(angle,elev,scale,aim):
    theta=radians(angle);el=radians(elev)
    cam.location=V(aim)+V((sin(theta)*cos(el),-cos(theta)*cos(el),sin(el)))*15
    cam.rotation_euler=(V(aim)-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=scale
view(5,8,5.44,(.48,0,2.166))
scene.render.engine='CYCLES'
scene.cycles.samples=5 if draft else 24
scene.cycles.max_bounces=4
scene.cycles.use_denoising=True
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.view_settings.exposure=-.61
scene.render.resolution_x=scene.render.resolution_y=1600
scene.render.resolution_percentage=50 if draft else 100
scene.render.filepath='//Koala.png'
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
if not draft:b.ops.wm.save_as_mainfile(filepath=str(out/'Koala.blend'),compress=True)
def render(name):
    scene.render.filepath=str(out/(name+'.png'))
    b.ops.render.render(write_still=True)
render('Draft' if draft else 'Koala')

if draft:
    view(62,12,5.56,(.48,0,2.166))
    render('Side')

else:
    orig=claymode()
    render('Clay')
    for o,k,m in orig:o.data.materials[k]=m
view(5,4,3.41,(-.265,-.21,2.85))
scene.render.resolution_x=scene.render.resolution_y=860
for em in exprs:
    for k in exprs:rig[k]=float(k==em)
    refresh()
    render(em)
for c in [animal,prop]:
    print(c.name,sum(len(f.vertices)-2 for o in c.objects if o.type=='MESH' for f in o.data.polygons))
