"""PitchUp | Arena. Blender 4.5 --background --factory-startup -P arena.py"""
import bpy as b, bmesh, math, sys, random
from mathutils import Vector as V, Euler
from math import sin,cos,pi,sqrt,exp,radians,atan2
from pathlib import Path
out=Path(__file__).resolve().parent
for d in ('Blender','glb','Backgrounds','Cast'): (out/d).mkdir(exist_ok=True)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
draft='draft' in args
U=random.uniform
pick=random.choice
tau=pi*2
def rgb(c):
    def lin(x):
        x=x/255
        return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
    return tuple(lin(x) for x in bytes.fromhex(c))
def mat(c):
    if not isinstance(c,str):return c
    if c in mats:return mats[c]
    x=c.split(':')
    color=rgb(x[0])
    m=mats[c]=b.data.materials.new(key+' • '+c)
    m.use_nodes=True
    m.diffuse_color=(*color,1)
    bs=m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Roughness'].default_value=.88
    bs.inputs['Specular IOR Level'].default_value=.2
    if len(x)>1:
        bs.inputs['Emission Color'].default_value=(*color,1)
        bs.inputs['Emission Strength'].default_value=float(x[1])
    if len(x)>2:
        bs.inputs['Alpha'].default_value=float(x[2])
        m.surface_render_method='BLENDED'
    return m
def layer(name):
    global collection
    if name not in layers:
        layers[name]=b.data.collections.new(name)
        scene.collection.children.link(layers[name])
    collection=layers[name]
def geo(name,vs,fs,color,smooth=False):
    mesh=b.data.meshes.new(name)
    vs=[V(v) for v in vs]
    mid=sum(vs,V())/len(vs)
    mesh.from_pydata([v-mid for v in vs],[],fs)
    palette={}
    for f in mesh.polygons:
        c=color[f.index] if isinstance(color,list) else color
        if c not in palette:
            palette[c]=len(palette)
            mesh.materials.append(mat(c))
        f.material_index=palette[c]
        f.use_smooth=smooth
    mesh.update()
    o=b.data.objects.new(name,mesh)
    collection.objects.link(o)
    o.location=mid
    return o
def ico(name,c,r,color,level=1,rot=None,noise=.065):
    if isinstance(r,(float,int)):r=(r,)*3
    R=Euler(rot or (U(-.25,.25),U(-.25,.25),U(0,tau))).to_matrix()
    v,f=icos[level]
    return geo(name,[V(c)+R@(V((x*r[0],y*r[1],z*r[2]))*U(1-noise,1+noise)) for x,y,z in v],f,color)
def loft(name,rings,cs,cap=True,smooth=False):
    n=len(rings[0]);k=len(rings)-1
    fs=[];cols=[]
    for j in range(k):
        for i in range(n):
            a=j*n+i;d=j*n+(i+1)%n
            fs.append((a,d,d+n,a+n))
            cols.append(cs[j] if isinstance(cs,list) else cs)
    if cap:
        fs.extend([tuple(reversed(range(n))),tuple(range(n*k,n*(k+1)))])
        cols.extend([cols[0],cols[-1]])
    return geo(name,sum(rings,[]),fs,cols,smooth)
def lathe(name,p,profile,color,n=8,theta=0,wobble=0):
    rings=[]
    for row in profile:
        z,r,*delta=row
        a,b=(delta or [0,0])
        rings.append([V(p)+V((a+r*cos(t)*U(1-wobble,1+wobble),b+r*sin(t)*U(1-wobble,1+wobble),z)) for t in [theta+j*tau/n for j in range(n)]])
    return loft(name,rings,color)
def stem(name,p,q,r,t,color,n=6):
    axis=(V(q)-V(p)).normalized()
    e=axis.orthogonal().normalized()
    f=axis.cross(e)
    return loft(name,[[V(k)+rad*(e*cos(i*tau/n)+f*sin(i*tau/n)) for i in range(n)] for k,rad in [(p,r),(q,t)]],color)
def flat(name,p,rx,ry,c,n=8):
    return geo(name,[(p[0]+rx*cos(i*tau/n),p[1]+ry*sin(i*tau/n),p[2]) for i in range(n)],[tuple(range(n))],c)
def field(name,z,c,x=25,y=22):
    return geo(name,[(-x,-8,z),(x,-8,z),(x,y,z),(-x,y,z)],[(0,1,2,3)],c)
def sky(steps):
    layer('01   Distance')
    verts=[];colors=[];fs=[]
    for i,(z,c) in enumerate(steps):
        verts.extend([(-32,23,z),(32,23,z)])
        colors.extend([rgb(c)]*2)
        a=i*2
        if i:fs.append((a-2,a-1,a+1,a))
    m=b.data.materials.new(key+' • Horizon')
    m.use_nodes=True
    m.diffuse_color=(*colors[2],1)
    nt=m.node_tree
    nt.nodes.clear()
    a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='Sky'
    e=nt.nodes.new('ShaderNodeEmission')
    nt.links.new(a.outputs[0],e.inputs[0])
    nt.links.new(e.outputs[0],nt.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    o=geo('Sky gradient',verts,fs,m)
    attr=o.data.color_attributes.new(name='Sky',type='FLOAT_COLOR',domain='POINT')
    for d,col in zip(attr.data,colors):d.color=(*col,1)
    o.visible_diffuse=False
    o.visible_shadow=False
def boulder(x,y,z,r,colors):
    for j in range(5):
        s=r if j==0 else r*U(.17,.46)
        px=x if j==0 else x+U(-r,r)
        py=y if j==0 else y+U(-r,r)
        ico('Boulder',(px,py,z+.12*s),(s,.83*s,s*U(.6,1.04)),pick(colors),pick([1,1,2]),noise=.12)
def leaf(x,y,z,h,w,dx,dy,col):
    a=atan2(dy,dx)
    d=V((dx,dy,0))
    v=V((-sin(a),cos(a),0))*w
    base=V((x,y,z))
    a=base+d*.35+V((0,0,h*.54))
    vs=[base,a-v,a+V((0,0,.52*w)),a+v,base+d+V((0,0,h))]
    return geo('Blade',vs,[(0,1,2),(0,2,3),(1,4,2),(2,4,3)],col)
def grass(x,y,z,h,pal,n=7):
    for i in range(n):
        t=tau*i/n+U(-.28,.28)
        d=h*U(.32,1.1)
        leaf(x+.1*d*cos(t),y+.1*d*sin(t),z,h*U(.45,1.2),h*U(.095,.24),d*cos(t),d*sin(t),pick(pal))
def cloud(x,y,z,r,c):
    for dx,dz,sz in [(-.67,0,.47),(.04,.18,.7),(.623,0,.41)]:
        ico('Cloud',(x+r*dx,y,z+dz*r),(sz*r,.45*r,.66*sz*r),c,2,(0,0,0))

def block(label,c,d,col,turn=0,bevel=.0,lean=0):
    x,y,z=(v/2 for v in d)
    R=Euler((0,lean,turn)).to_matrix()
    if bevel:
        k=min(bevel,min(x,y,z)*.83)
        loop=[(-x+k,-y),(x-k,-y),(x,-y+k),(x,y-k),(x-k,y),(-x+k,y),(-x,y-k),(-x,-y+k)]
    else:loop=[(-x,-y),(x,-y),(x,y),(-x,y)]
    return loft(label,[[V(c)+R@V((u,v,w)) for u,v in loop] for w in [-z,z]],col)
def flag(x,y,z,s):
    # Warm cloth and a single woven sun motif
    w=.68
    def cloth(p,q,d=0):
        return x+p*w+s*(.09*q+.064*sin(q*5)), y-.108*sin(4*q)-.045*sin(4*p)-d,z-q*1.55
    vs=[]
    for j in range(6):
        for a in [-.5,0,.5]:
            vs.append(cloth(a,j*.169+(.149 if j==5 and a==0 else 0)))
    geo('Pennant',vs,[(i,i+3,i+4,i+1) for i in range(15) if i%3!=2],['A9342B','C53B2F']*5)
    for a in [-.5,0]:
        geo('Hem',[cloth(p,q,.012) for p,q in [(a,.096),(a,.131),(a+.5,.131),(a+.5,.096)]],[(0,1,2,3)],'FFCA70')
    for sign in [-1,1]:
        geo('Sun mark',[cloth(x1*sign,y1,.024) for x1,y1 in [(0,.273),(.312,.472),(0,.659),(0,.582),(.169,.47),(0,.354)]],[tuple(range(6)) if sign<0 else tuple(reversed(range(6)))],'FFDA83')
    stem('Banner rod',(x-.502,y,z),(x+.502,y,z),.044,.044,'553B35',7)
    stem('Standard',(x,y+.115,z-1.411),(x,y+.115,z+.16),.053,.047,'714235')
    lathe('Cap',(x,y+.115,z+.056),[(0,.071),(.116,.092),(.245,.005)],'D99848',6)

def brazier(x,y,z):
    stem('Arm',(x,y+.48,z-.256),(x,y,z+.041),.074,.074,'463543',7)
    lathe('Brazier',(x,y,z),[(-.17,.085),(-.097,.164),(.089,.201),(.096,.225),(.159,.226)],['50404A','433442','BF7140','4F3B45'],9)
    lathe('Flame',(x,y,z+.111),[(0,.142),(.147,.176),(.333,.101,.045,0),(.552,.007,-.037,0)],'FF7510:1.9',7,.11,.05)
    lathe('Heart',(x,y-.074,z+.101),[(0,.061),(.112,.13),(.228,.077,-.037,0),(.379,.005,.057,0)],'FFDB55:4.7',6)
    lamp('Firelight',(x,y-.102,z+.355),'FF951E',33,.24,None)

def arena():
    sky([(-8,'FDE4D5'),(1,'FFDEC6'),(4.48,'FFEBC8'),(6.47,'96D8F5'),(9.1,'61BDF3'),(24,'459DD8')])
    cloud(-1.81,13,5.36,.786,'FFF6DB:.78')
    cloud(.33,15,5.91,.434,'FFF6DB:.78')
    cloud(3.91,14,5.1,1.339,'FFF6DB:.78')
    for side in [-1,1]:
        for j,(x,y,r,h) in enumerate([(2.69,16,1.669,5.563),(4.631,15,1.996,6.438),(5.68,11.7,1.928,5.816),(7.54,10,2.167,6.575),(6.92,8,2.111,4.504)]):
            h+=U(-.44,.566)
            palette=['A5B1CC:.42','8DA5BF:.43','978DA8:.253','756B88:.312','8E7785:.19']
            lathe('Cliff',(side*x,y,-.5),[(0,r*1.51),(.68*h,r*1.27),(.937*h,r*.963,-side*.31,0),(h,r*.592,-side*.217,0)],[palette[j],palette[j],('DEB29E:.29' if j>=2 else 'DAD4CF:.54')],7,U(0,.7),.169)
    layer('02   Timber wall')
    # An open arc: the front remains clear even in a portrait crop.
    for s in (-1,1):
        def arc(a,offset=0):
            return s*(2.087+(3.356+offset)*sin(a)),2.159+(3.356+offset)*cos(a)
        for j in range(16):
            angle=(j+.45)*.11
            x,y=arc(angle)
            h=2.856+.641*sin(2.077*angle)+U(-.14,.17)
            w=U(.234,.253)
            c=pick(['594753','514555','594753','615059','715962'])
            lathe('Stockade',(x,y,0),[(-.15,w),(.83*h,w),(h-.204,w*.946),(h,w*.403)],[c,c,'BD8866'],7,j*.438,.041)
            if j%4==1:
                q,p=arc(angle,-.178)
                stem('Wall support',(q,p,0),(q,p,h+.062),.128,.128,'5B4043',8)
                lathe('Cap band',(q,p,h-.183),[(0,.147),(.091,.147)],'425067',8)
        for j in range(6):
            a=j*.303
            x,y=arc(a,-.239);u,v=arc(a+.319,-.239)
            for z in [.717,2.328]:
                stem('Rail',(x,y,z),(u,v,z),.096,.108,'986447',7)
            for k in range(3):
                x1,y1=arc(a+.049+k*.101,-.259)
                ico('Stone footing',(x1,y1,.176),(.51,.417,.365),pick(['81747A','665C68','A99186']),1,(0,.07,.144),.13)
        flag(s*3.26,4.286,3.756+(.101 if s==1 else 0),s)
    layer('03   Great gate')
    y=5.387
    block('Gate recess',(0,y+.194,1.849),(4.415,.203,3.698),'463742')
    # Double leaf gate and heavy crossbeam
    for s in (-1,1):
        for j in range(6):
            x=s*(.186+j*.323)
            color=['524555','604E5E','524353','554555','4F4150','604E5E'][j]
            block('Vertical board',(x,y,1.815),(.319,.251,3.625),color,0,.039)
        for z in [.402,2.678]:
            block('Timber strap',(s*1.03,y-.173,z),(1.855,.153,.188),'563B40',0,.022)
            for x in [.275,1.447]:
                stem('Bolt',(s*x,y-.235,z),(s*x,y-.285,z),.057,.049,'C68E57',7)
        for z in [1.38]:
            block('Handle plate',(s*.262,y-.157,z),(.256,.081,.326),'443846',0,.034)
            stem('Handle',(s*.262,y-.189,z),(s*.262,y-.296,z),.073,.068,'D49447',8)
            for j in range(9):
                a=tau*j/9;d=tau*(j+1)/9
                stem('Door ring',(s*.262+.112*cos(a),y-.265,z-.119+.121*sin(a)),(s*.262+.112*cos(d),y-.265,z-.119+.121*sin(d)),.02,.02,'DEA95D')
        x=s*2.179
        lathe('Gate post',(x,y-.249,0),[(-.04,.308),(.51,.291),(3.58,.278),(4.141,.282),(4.226,.231)],['8A5847','855346','AB7453','DCA270'],9,.062)
        for z,h in [(.18,.358),(.55,.121),(2.496,.106),(3.579,.177),(4.032,.11)]:
            lathe('Iron collar',(x,y-.249,z),[(-h*.5,.313),(h*.5,.315)],'48404D',9,.062)
        block('Corner brace',(s*1.745,y-.27,3.274),(.989,.166,.169),'AD7658',0,.017,s*.714)
        brazier(x+s*.061,y-.847,2.799)
    for z,r,c in [(3.13,.119,'543A49'),(3.693,.205,'99674B')]:
        stem('Lintel',(-2.614,y-.328,z),(2.614,y-.328,z),r,r,c,9)
        for s in [-1,1]:
            stem('Tie',(s*2.368,y-.328,z),(s*2.501,y-.328,z),r+.017,r+.017,'433947',9)
    for j in range(-5,6):
        x=j*.338
        block('Transom',(x,y-.182,3.43),(.265,.127,.389),'704A41',0,.014)
    block('Threshold',(0,5.139,.056),(4.505,.681,.112),'A59088',0,.06)
    layer('04   Sand court')
    field('Sand',0,'E9B07A')
    # Thin broken edge of the circular sand court
    for j in range(44):
        a=tau*(j+.018)/44
        d=tau*(j+.982)/44
        r=3.669+U(-.033,.033)
        geo('Ring edging',[(w*sin(t),w*cos(t),.007) for t,w in [(a,r),(d,r),(d,r+.162),(a,r+.162)]],[(0,1,2,3)],pick(['CA8E61','DBA16F','DEAB7C']))
    for j in range(94):
        x=U(-3.944,3.944);y=U(-2.836,4.557)
        if abs(x)<1.42 and -1.489<y<1.442:continue
        flat('Wind mark',(x,y,.005),U(.053,.228),U(.018,.065),pick(['FFDCA3','E7AB75','F5CE94','F7CB93']),6)
    stone=['96827C','A67F6A','C49270','B38162']
    straw=['BD7540','E09638','E8B745','D7AF65']
    for s in [-1,1]:
        for x,y,r in [(3.154,3.758,.552),(3.806,2.666,.89),(2.882,1.322,.482),(2.573,.087,.331)]:
            boulder(s*x,y,.01,r*U(.82,1.13),stone)
            grass(s*x*.878,y-.255,0,r*.735,straw,8)
        for j in range(6):
            x=s*U(1.954,3.266);y=U(-1.293,2.09)
            if j%2:grass(x,y,0,U(.116,.29),straw,6)
            for k in range(3):
                size=U(.049,.143)
                ico('Stone',(x+U(-.223,.223),y+U(-.181,.188),.02),(size,.71*size,size*.6),pick(stone))
    layer('05   Foreground')
    for s in [-1,1]:
        boulder(1.886*s,-2.271,-.055,.395 if s==1 else .469,stone)
        for j in range(3):
            grass(s*(1.452+j*.217),-2.438+U(-.242,.235),.015,U(.228,.439),straw,7)
        for j in range(7):
            x=s*U(.752,1.629);y=U(-2.604,-1.895)
            v=U(.03,.122)
            ico('Shingle',(x,y,.021),(v,v*.823,v*.496),pick(stone))
def lamp(name,p,color,power,size,target=(0,0,.41)):
    data=b.data.lights.new(name,'POINT' if target==None else 'AREA')
    data.color=rgb(color);data.energy=power
    if target==None:data.shadow_soft_size=size
    else:data.shape='DISK';data.size=size
    ob=b.data.objects.new(name,data);collection.objects.link(ob);ob.location=p
    if target!=None:ob.rotation_euler=(V(target)-V(p)).to_track_quat('-Z','Y').to_euler()
def setup():
    global scene,icos,mats,layers,cam,collection
    b.ops.wm.read_factory_settings(use_empty=True)
    scene=b.context.scene;scene.name='PitchUp  /  '+key
    b.context.preferences.filepaths.save_version=0
    scene.render.engine='CYCLES'
    scene.cycles.samples=4 if draft else 24
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.resolution_x=scene.render.resolution_y=800 if draft else 1600
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    mats={};layers={};icos={}
    for j in (1,2):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=j,radius=1.)
        bm.verts.index_update()
        icos[j]=([tuple(v.co) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces]);bm.free()
    layer('00   Camera & Lighting')
    cam=scene.camera=b.data.objects.new('Stage camera',b.data.cameras.new('Stage camera'))
    collection.objects.link(cam)
    cam.location=(0,-9,2.68)
    cam.rotation_euler=(V((0,0,1.671))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=62
    cam.data.dof.use_dof=True;cam.data.dof.focus_distance=9.085
    cam.data.dof.aperture_fstop=.48
    cam.data.dof.aperture_blades=7
    marker=b.data.objects.new('Actor • origin',None)
    collection.objects.link(marker);marker.empty_display_size=.4
    world=scene.world=b.data.worlds.new('Atmosphere')
    world.use_nodes=True
    w=world.node_tree.nodes.get('Background')
    c,strength,light,power,fill,rim=('CADCFF',.612,'FFF2DA',876,'A4B8FF','FFE8AA')
    w.inputs[0].default_value=(*rgb(c),1);w.inputs[1].default_value=strength
    lamp('Key',(-3,-3.5,7.85),light,power,4.32)
    lamp('Fill',(4,-3,4.8),fill,324,5.55)
    lamp('Rim',(2,4,5.42),rim,power*1.21,3.96)
    for area in b.context.screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.overlay.show_overlays=False
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=2
            sp.shading.color_type='MATERIAL';sp.shading.studio_light='paint.sl'
            sp.shading.show_cavity=True;sp.shading.cavity_type='WORLD';sp.shading.show_object_outline=False
def export_sky(path):
    # Preserve the sky's actual color attribute rather than baking emission to white.
    import json,struct
    data=path.read_bytes()
    size=struct.unpack_from('<I',data,12)[0]
    g=json.loads(data[20:20+size])
    sky=next(m for m in g['meshes'] if m['name']=='Sky gradient')
    primitive=sky['primitives'][0]
    assert 'COLOR_0' in primitive['attributes']
    attrs=primitive['attributes']
    if 'COLOR_1' in attrs:attrs['COLOR_0']=attrs.pop('COLOR_1')
    # Area lights have no standard glTF representation. Reuse their aiming
    # transforms as directional lights. Set the firelight range in game units.
    ext='KHR_lights_punctual'
    lights=g['extensions'][ext]['lights']
    for light in lights:
        if light['type']=='point':
            light['intensity']=1.38
            light['range']=1.65
    for name,power,col in [('Key',2.48,[1,.902,.786]),('Fill',1.71,[.632,.722,1]),('Rim',1.57,[1,.807,.514])]:
        n=next(n for n in g['nodes'] if n['name']==name)
        if not n.get('extensions',{}).get(ext):
            n.setdefault('extensions',{})[ext]={'light':len(lights)}
            lights.append({'name':name,'type':'directional','color':col,'intensity':power})
    m=g['materials'][primitive['material']]
    m.pop('emissiveFactor',None)
    m['pbrMetallicRoughness']={'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':1}
    m['extensions']={'KHR_materials_unlit':{}}
    extensions=g.setdefault('extensionsUsed',[])
    if 'KHR_materials_unlit' not in extensions:extensions.append('KHR_materials_unlit')
    head=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode()
    head+=b' '*(-len(head)%4)
    rest=data[20+size:]
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,20+len(head)+len(rest),len(head),b'JSON')+head+rest)
def save():
    scene.render.filepath='//../Backgrounds/'+key+'.png'
    b.context.view_layer.update()
    if not draft:
        b.ops.wm.save_as_mainfile(filepath=str(out/'Blender'/(key+'.blend')),compress=True)
        # Batch opaque scenery by layer in GLB only. Keep the .blend objects editable.
        for layername,c in list(layers.items()):
            if layername.startswith('00'):continue
            b.ops.object.select_all(action='DESELECT')
            selected=[o for o in c.objects if o.type=='MESH' and o.name!='Sky gradient' and not any(m.name.count(':')>=2 for m in o.data.materials)]
            if len(selected)>1:
                for o in selected:o.select_set(True)
                b.context.view_layer.objects.active=selected[0]
                b.ops.object.join();selected[0].name=layername
        b.ops.object.select_all(action='DESELECT')
        b.ops.export_scene.gltf(filepath=str(out/'glb'/(key+'.glb')),export_format='GLB',export_animations=False,export_cameras=True,export_lights=True,export_yup=True,export_extras=True)
        export_sky(out/'glb'/(key+'.glb'))
        b.ops.wm.open_mainfile(filepath=str(out/'Blender'/(key+'.blend')),load_ui=False)
    sc=b.context.scene
    sc.render.filepath=str(out/'Backgrounds'/(key+'.png'))
    b.ops.render.render(write_still=True)
    if 'empty' in args:return
    name,height,yaw,xx,yy='Rajang',3.11,-17,.066,.29
    fp=out.parent/'Rajang'/'glb'/'Rajang.glb'
    if not fp.exists():fp=out/'glb'/'Rajang.glb'
    if not fp.exists():
        print('Place Rajang.glb in glb/ to include the character preview.')
        return
    original=set(sc.objects.keys())
    b.ops.import_scene.gltf(filepath=str(fp))
    b.context.view_layer.update()
    new=[ob for ob in sc.objects if ob.name not in original]
    deps=b.context.evaluated_depsgraph_get()
    z=[(o.matrix_world@v.co).z for ob in new if ob.type=="MESH" and ob.name.startswith("Rajang.") for o in [ob.evaluated_get(deps)] for v in o.data.vertices]
    print("Actor bounds",name,min(z),max(z),flush=True)
    cast_layer=b.data.collections.new('06   Rajang')
    sc.collection.children.link(cast_layer)
    parent=b.data.objects.new('Rajang • placement',None);cast_layer.objects.link(parent)
    for ob in new:
        if ob.type=='ARMATURE' or ob.name.startswith('Rajang.'):
            for source in list(ob.users_collection):source.objects.unlink(ob)
            cast_layer.objects.link(ob)
    for ob in new:
        if ob.parent is None:ob.parent=parent
    parent.scale=(height/max(z),)*3
    parent.rotation_euler.z=radians(yaw)
    parent.location=(xx,yy,0)
    b.context.view_layer.update()
    if not draft:
        sc.render.filepath='//../Cast/Arena.png'
        b.ops.wm.save_as_mainfile(filepath=str(out/'Blender'/'Arena-Rajang.blend'),compress=True)
    b.context.view_layer.update()
    deps=b.context.evaluated_depsgraph_get()
    pts=[o.matrix_world@v.co for ob in new if ob.type=="MESH" and ob.name.startswith("Rajang.") for o in [ob.evaluated_get(deps)] for v in o.data.vertices]
    print("Actual",name,min(v.z for v in pts),max(v.z for v in pts),min(v.y for v in pts),max(v.y for v in pts),flush=True)
    assert abs(min(v.z for v in pts))<.0001
    print("stage",sc.camera.name,sc.camera.location,flush=True)
    sc.render.filepath=str(out/'Cast'/(key+'.png'))
    b.ops.render.render(write_still=True)

key='Arena'
random.seed(107)
setup()
arena()
print('Triangle count',sum(len(p.vertices)-2 for o in scene.objects if o.type=='MESH' for p in o.data.polygons),flush=True)
save()
