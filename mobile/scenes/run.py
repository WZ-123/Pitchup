"""PitchUp • Four worlds. Blender 4.5 --background --factory-startup -P run.py"""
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
    p=(p[0],p[1],p[2]+.0031*(.5+.5*sin(p[0]*17.26+p[1]*5.29)))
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
def pine(x,y,z,h,c):
    stem('Pine trunk',(x,y,z),(x,y,z+h*.66),h*.058,h*.029,'866047',7)
    for j in range(3):
        r=h*(.236-.041*j)
        lathe('Spruce',(x,y,z+h*(.182+.189*j)),[(0,r*.81),(.05*h,r),(.459*h,.012)],c[j],8,j*.25,.09)
def tree(x,y,z,h,trunk,pal):
    s=1 if x>0 else -1
    lathe('Trunk',(x,y,z),[(0,h*.12),(.18*h,h*.081),(.52*h,h*.061,-s*.032*h,0),(.8*h,h*.033)],trunk,7,.17,.11)
    for j in [-1,1]:
        q=(x+.191*h*j,y-.044*h,z+h*(.58 if j==s else .64))
        stem('Branch',(x-s*.022*h,y,z+.347*h),q,h*.056,h*.025,trunk)
        ico('Canopy',q,(.223*h,.224*h,.233*h),pal[1 if j==s else 0],2)
    ico('Canopy',(x,y,z+h*.819),(.324*h,.293*h,.278*h),pal[2],2)
def mushroom(x,y,z,h,a,b,c):
    lathe('Stipe',(x,y,z),[(0,.119*h),(.25*h,.104*h),(.72*h,.062*h,.06*h,0)],a,7)
    lathe('Cap',(x+.06*h,y,z+.566*h),[(0,.166*h),(.061*h,.42*h),(.139*h,.452*h),(.365*h,.231*h),(.427*h,.088*h)],[a,c,b,b],9,.3,.06)
def flower(x,y,z,h,c):
    a=U(-.1,.1)
    stem('Stem',(x,y,z),(x+a,y,z+h),.012,.009,'72A447',5)
    r=U(.041,.062)*(.65+h)
    for i in range(5):
        t=i*tau/5
        ico('Petal',(x+a+r*cos(t),y+.54*r*sin(t),z+h+.74*r*sin(t)),(.83*r,.44*r,.82*r),c)
    ico('Pollen',(x+a,y-r*.425,z+h+.32*r),r*.64,'FFC34D')
def forest():
    sky([(-8,'F5FFDA'),(.2,'F9FFE2'),(3,'B5F2FC'),(8,'61C8F6'),(24,'64B9FC')])
    for x,y,z,r in [(-2.71,13,3.35,.794),(2.63,14,4.24,1.003),(.664,17,3.94,.53),(-.91,14,3.03,.285)]:
        cloud(x,y,z,r,'FFF5EA:.64')
    for j in range(2):
        for i in range(6):
            x=(i-2.52)*4.6+U(-.6,.6)
            ico('Rolling hill',(x,15-4*j,-1.36),(4.51,3.82,U(2.22,3.56)),pick(['8BCDB9:.43','A3D1BD:.46'] if j==0 else ['84BC82:.25','A2D995:.15']),2,(0,0,0))
    for i in range(17):
        x=U(-7.8,7.8);y=U(6,12)
        pine(x,y,-.23,U(1.33,3.11) if abs(x)>1.7 else U(1,1.56),['569F7D:.22','7AB995:.21','A5D69A:.2'])
    layer('02   Woodland')
    field('Meadow',0,'B8DD79')
    for s in [-1,1]:
        for j in range(4):
            ico('Bank',(s*U(3.68,4.86),U(2.51,5),-.676),(U(1.66,2.43),U(1.65,3.23),U(1.0,1.61)),pick(['A5CD57','8DC057','AED46E']),2)
        tree(3.28*s,2.39 if s==1 else 2.034,-.116,4.83 if s==1 else 5.184,'AB693D',['9ECC51','BEDF59','D7E954'] if s==1 else ['55AF76','64C077','80CF88'])
        pine(2.32*s,3.7,.25,2.29 if s<0 else 1.79,['548754','6EAB61','94BF5C'])
        tree(4.56*s,6,0,3.995,'966144',['7ABA71','87D68C','95D364'])
        for i in range(10):
            ico('Shrub',(s*U(1.84,3.39),U(.56,2.851),.159),(U(.173,.65),.428,U(.28,.613)),pick(['9ABD41','86B84C','4BA655','ACD659','64B953']),2)
    layer('03   Wildflowers')
    greens=['739E24','7ABB38','B5D943','63983A']
    for s in [-1,1]:
        boulder(2.456*s,.43,0,.625,['A1C4BD','8DAA97','97B9BA'])
        for i in range(15):
            x=s*U(1.53,2.81);y=U(-.84,1.94)
            grass(x,y,0,U(.125,.393),greens)
            if i%2==0:flower(x,y,0,U(.227,.525),pick(['FFF7DC','FFE192','FF8785']))
        for i in range(9):
            ico('Scattered petal',(s*U(1.12,2.51),U(-2.22,.64),.026),(U(.04,.093),.063,.034),pick(['FFD569','FFF2BE','FFAA93','D4ED75']))
    for x,y,h in [(-1.91,-.476,.441),(-1.651,-.579,.279),(2.186,.124,.517),(1.941,.092,.318)]:
        mushroom(x,y,0,h,'FFF4CF','ED5742','FFA249')
    for i in range(27):
        x=U(-2.2,2.2);y=U(-2.4,2.889)
        if abs(x)<1.21 and y<1.31:continue
        flat('Grass fleck',(x,y,.005),U(.023,.123),U(.031,.053),pick(['D1E969','9ACA57','DBEB8D']),6)
    layer('04   Foreground')
    for s in [-1,1]:
        boulder(s*1.888,-2.315,-.082,.639 if s==1 else .571,['89BABF','C1CDC2','ABC479'])
        for j in range(6):
            x=s*U(1.201,2.02);y=U(-2.98,-2.07)
            grass(x,y,0,U(.262,.562),greens)
            if j%2:flower(x,y,0,U(.23,.49),pick(['FFA78B','FFE66A','FFFFFF']))
        for j in range(3):
            ico('Pebble',(s*U(.82,1.334),U(-2.26,-1.789),.01),(U(.069,.128),.1,.068),pick(['F8B9CA','A6D4D3','FFE396']))
def star(x,y,r,a):
    p=V((x,y,.026))
    vs=[p+V((0,0,r*.31))]
    for i in range(10):
        t=i*pi/5+a;s=(.414 if i%2 else 1)*r
        vs.append(p+V((cos(t)*s,sin(t)*s,.037*r if i%2 else -.015)))
    geo('Starfish',vs,[(0,1+i,1+(i+1)%10) for i in range(10)],['FF814F','FF553B']*5)
    for i in range(5):
        t=i*tau/5+a
        for d in [.37,.63]:
            ico('Speck',(x+r*d*cos(t),y+r*d*sin(t),.029+r*.305*(1-d)),.055*r,'FFDF7D')
def kelp(x,y,h,c):
    shift=U(-.2,.2);u=U(0,tau)
    sides=[]
    for i in range(8):
        t=i/7;w=h*(.087*sin(t*pi*.89)+.012) if i!=7 else .006
        mid=V((x+h*(sin(u+7*t)*.085+t*shift),y+.087*cos(6*t+u),t*h))
        sides.extend([mid-V((w,.028,0)),mid-V((0,.085*h*sin(t*pi),0)),mid+V((w,.026,0))])
    geo('Kelp',sides,[(i,i+1,i+4,i+3) for i in range(21) if i%3<2],c)
def fan(x,y,z,h,c):
    def branch(p,a,l,w,depth):
        q=p+V((sin(a)*l,U(-.142,.142)*l,cos(a)*l))
        stem('Reef fan',p,q,w,w*.76,c,6)
        ico('Polyp',q,w*.813,c)
        if depth:
            branch(q,a*.6+U(-.3,.28),l*.79,w*.77,depth-1)
            branch(q,a+pick([-.88,.88]),l*.695,w*.61,depth-1)
    for a in [-.91,.05,.88]:branch(V((x,y,z)),a,.372*h,.063*h,3)
def sponge(x,y,z,h,c):
    for j in range(5):
        r=h*U(.091,.157);k=h*U(.47,1.19)
        a=j*tau/5
        xx=x+.226*h*sin(a);yy=y+.226*h*cos(a);d=.121*h*sin(a)
        lathe('Tube sponge',(xx,yy,z),[(0,r*.697),(.89*k,r,d,0),(k,r*1.06,d,0),(k,r*.675,d,0),(.72*k,r*.47,d,0)],[c,c,'FFD68D','AD593E'],7)
def fish(x,y,z,r,s,pal):
    q=ico('Reef fish',(x,y,z),(r,r*.326,r*.513),pal[0],2,(0,0,0),.01)
    for f in q.data.polygons:
        if -.331<f.center.x/r*s<-.049 or .331<f.center.x/r*s<.527:
            if len(q.data.materials)==1:q.data.materials.append(mat(pal[1]))
            f.material_index=1
    stem('Fin',(x-s*r*.79,y,z),(x-s*r*1.406,y,z+.078*r),.054*r,.379*r,pal[0],3)
    ico('Eye',(x+s*r*.697,y-r*.246,z+.12*r),.093*r,'1E3651')
def reef():
    sky([(-12,'123783'),(-2,'164E9F'),(1.12,'168AC5'),(4.665,'3BD8DF'),(7.6,'B6FFFF'),(16,'EFFFEA')])
    for j in range(10):
        x=U(-5.98,5.98)
        geo('Sunshaft',[(x-2.7,10,-1.682),(x-2.2+U(.15,1.81),10,-1.682),(x+2.777,10,6),(x+2.45,10,6)],[(0,1,2,3)],'CAFDF7:1.13:0.093').visible_shadow=False
    for j in range(2):
        for i in range(14):
            x=U(-9,9);y=U(7,9)+3*j
            h=U(1.17,2.89)*(.48 if abs(x)<2.38 else 1)
            ico('Reef wall',(x,y,-.16),(U(.87,1.674),1.39,h),pick(['28789F:.32','216991:.33','3BAABA:.31']),2)
    for x,z in [(-3.04,3.54),(-2.15,3.16),(-1.65,3.71),(-.775,3.465),(-3.677,2.786)]:
        fish(x,5.47,z,U(.16,.242),1,['167BB2:.27','53C6D8:.41'])
    for x,z,r in [(2.816,3.369,.301),(2.032,2.927,.246),(3.226,2.507,.203)]:
        fish(x,4.119,z,r,-1,['FFA53A:.56','FFF5D0:.47'])
    layer('02   Seabed')
    field('Fine sand',0,'FCE0AC')
    for s in [-1,1]:
        for i in range(6):
            ico('Sand bank',(s*U(2.75,4.628),U(2.91,6.22),-.413),(2.22,1.571,.984),'F5DEB1',2)
        for j in range(5):
            x=s*U(2.466,3.39);y=U(1.65,3.806)
            boulder(x,y,0,U(.461,1.137),['3B87A4','5B9ABF','48848D','628CAF'])
            for i in range(3):kelp(x+U(-.294,.294),y,U(1.1,3.32),pick(['167C89','13AB97','64CB74','22ADAE']))
        for i in range(6):
            boulder(s*U(1.944,2.975),U(-.11,1.27),0,U(.276,.494),['5AB8AD','639BC7','6696AB'])
    layer('03   Coral gardens')
    for x,y,z,h,c in [(-2.574,.084,.02,1.68,'FF6162:.23'),(-2.588,1.903,.35,1.591,'FF904A:.14'),(2.766,.398,0,1.617,'EC5386:.24'),(2.731,1.422,.48,1.697,'C26ADF:.26'),(1.875,-.796,0,.567,'FF7352:.24')]:
        fan(x,y,z,h,c)
    for s in [-1,1]:
        sponge(1.881*s,-.24,.006,.743 if s>0 else .606,'FFAE3A' if s>0 else 'AE6EE3')
        for i in range(10):
            grass(s*U(1.53,2.73),U(-.95,1.752),0,U(.207,.491),['3BC997','3DAF9F','7ACC62','8AD85D'])
        for j in range(14):
            ico('Shingle',(s*U(1.21,2.479),U(-1.526,2.21),.018),(U(.056,.131),.087,.043),pick(['FF9B6F','FAF5C5','89B8BE','CE91AC']))
    for x,y,z in [(-1.77,.05,1.23),(1.958,.225,1.252),(-2.175,1.536,2.059),(2.349,1.514,2.247)]:
        for i in range(5):
            r=U(.023,.091)
            v=V((x+U(-.197,.204),y,z+U(0,1.422)))
            ico('Bubble',v,r,'ABFFFF:.81:0.226',2,noise=0)
            ico('Shine',v+V((-.333,-.734,.462))*r,r*.212,'CEFFFF:2.18')
    for j in range(64):
        x=U(-3.7,3.7);y=U(-2.647,5)
        if abs(x)<1.306 and -1.164<y<1.39:continue
        flat('Ripple',(x,y,.004),U(.055,.28),U(.011,.053),'FFF1C5:.15',6)
    layer('04   Foreground')
    star(-1.23,-1.542,.317,.418)
    star(1.003,-2.168,.213,1.288)
    for s in [-1,1]:
        boulder(s*1.904,-2.595,0,.442,['308993','45AEB3','5A86BE'])
        for j in range(7):
            kelp(s*U(1.578,2.361),U(-2.933,-2.003),U(.33,.975),pick(['077D87','28BA9E','54C4B4']))
        sponge(s*1.532,-2.693,0,.511,'F88E74' if s<0 else 'BB6DE0')
def stonearch(pal,outer=False):
    for s in [-1,1]:
        for j in range(8):
            t=j*pi/16
            x=s*(4.812 if outer else 3.84)*cos(t)
            z=.219+(5.536 if outer else 4.753)*sin(t)
            ico('Vault',(x,6.18 if outer else 2.58,z),(U(1.042,1.621),U(.918,1.65),U(1.05,1.69)),pick(pal),pick([1,2]),noise=.181)
    ico('Lintel',(0,3.56,5.538),(2.75,1.681,1.426),pal[0],2,noise=.165)
def crystal(x,y,z,h,lean,cols):
    r=h*U(.13,.231)
    return lathe('Prism',(x,y,z),[(0,r*.84),(.14*h,r,.14*lean,0),(.785*h,r*.856,.785*lean,0),(h,.004,lean,.018)],cols,6,U(0,pi))
def cluster(x,y,z,h,pal):
    s=-1 if x>0 else 1
    crystal(x,y,z,h,-.19*s*h,pal)
    for j in range(5):
        a=tau*j/5
        k=h*U(.292,.72)
        crystal(x+h*.155*cos(a),y+h*.184*sin(a),z,k,k*cos(a)*.47,pal)
def spark(p,r,c):
    v=[V(p)+V((cos(i*pi/4)*r*(.23 if i%2 else .712),0,sin(i*pi/4)*r*(.186 if i%2 else 1))) for i in range(8)]
    geo('Glimmer',v+[V(p)],[(i,(i+1)%8,8) for i in range(8)],c)
def cavern():
    sky([(-8,'0C2451'),(0,'268CAC'),(2.682,'36D0EE'),(5.47,'4561B7'),(16,'252A65')])
    pal=['27305A','202340','443467','393061','23274E']
    cyan=['257EB5:.27','27CEED:.628','A8FFFF:1.611']
    violet=['7030AC:.192','AF56F6:.537','FF94FA:1.16']
    field('Cenote',-.236,'1467A0:.348')
    stonearch(['254578:.209','2A4382:.18','224460:.248'],True)
    for s in [-1,1]:
        for j in range(9):
            x=s*U(1.457,4.72);y=U(5.591,10.286)
            lathe('Column',(x,y,-.293),[(0,1.119),(.835,.773),(U(1.186,3.468),.221)],'365591:.206',6,.415,.214)
    for i in range(15):
        x=U(-4.56,4.56)
        y=U(5.2,9.34);h=U(1.721,3.611)
        lathe('Pendant',(x,y,5.271),[(-h,.012),(-h*.642,.22),(0,.618)],'22497A:.149',6)
    for x in [-1.141,-.722,1.043,1.279,1.416]:
        w=U(.07,.251)
        stem('Waterfall',(x,7,.01),(x+.012,7,4.641),w,w*.819,pick(['41E0FD:.92','87FFF3:.76','51CDFA:.83']))
        for j in range(7):
            ico('Spray',(x+U(-.259,.259),6.917,U(-.08,.159)),(.317,.263,U(.112,.283)),'80EEFF:.83')
    for i in range(104):
        x=U(-3.936,3.936);y=U(1.611,7)
        flat('Reflection',(x,y,-.232),U(.032,.4),U(.022,.116),pick(['36EDF3:.823','469DD6:.75','65B9FF:.415']))
    layer('02   Grotto')
    stonearch(pal)
    for s in [-1,1]:
        for j in range(7):
            x=s*U(2.643,3.614); y=U(-.211,2.51)
            boulder(x,y,.695,U(.741,1.212),pal)
        for j in range(9):
            x=s*U(.832,3.697)
            lathe('Stalactite',(x,2.66,5.25),[(-U(1.398,2.915 if abs(x)>2 else 1.89),.009),(-1.147,.282),(0,.622)],pick(pal),6,0,.122)
    lathe('Rock shelf',(0,-.377,0),[(-.673,2.997),(-.154,2.889),(0,2.663)],['313358','575477'],14,.224,.05)
    for i in range(40):
        x=U(-2.42,2.42);y=U(-2.4,1.58)
        if abs(x)<1.086 and y> -1.472:continue
        flat('Slab',(x,y,.003),U(.043,.231),U(.037,.16),pick(['635989','45486B','737699']),6)
    layer('03   Crystal beds')
    for s in [-1,1]:
        for i in range(3):
            boulder(s*U(1.841,2.315),U(.252,1.707),.024,U(.361,.643),pal)
        cluster(2.372*s,.592,.14,1.95 if s<0 else 1.651,cyan if s<0 else violet)
        cluster(2.225*s,1.769,.497,1.634,violet if s<0 else cyan)
        cluster(1.875*s,-.136,0,.57 if s<0 else .755,violet if s<0 else cyan)
        for i in range(7):
            grass(s*U(1.791,2.4),U(-1.23,1.861),0,U(.14,.356),['299EBA:.15','8565C5:.18','56BED9:.29'])
        for i in range(6):
            mushroom(s*U(1.944,2.265),U(-.98,-.215),0,U(.196,.504),'A1BBF5:.25','CB59FF:.81' if s<0 else '32F2F8:1.03','F9CAFF:1.38')
        for i in range(20):
            p=(s*U(1.114,2.82),U(-.868,2.771),U(.463,3.421))
            if i%5==0:spark(p,U(.038,.086),'E9FCFF:2.4')
            else:ico('Glowworm',p,U(.006,.023),pick(['ACEDFF:2.4','FAB2FC:2.17']))
    layer('04   Foreground')
    for s in [-1,1]:
        boulder(1.874*s,-2.196,-.14,.582,pal)
        cluster(1.607*s,-2.33,-.024,.761 if s>0 else .524,cyan if s>0 else violet)
        for i in range(8):
            ico('Shard',(s*U(.749,1.493),U(-2.257,-1.114),.03),U(.052,.116),pick(['575983','7047A5','4EA5D1']))
    layer('00   Camera & Lighting')
    lamp('Lagoon',(0,3.94,1.958),'57FDFF',706,1.61,None)
    lamp('Azurite',(-1.997,-.218,1.16),'17E3FF',89,.55,None)
    lamp('Amethyst',(2.221,-.016,1.14),'CB3FFF',116,.578,None)
def volcano():
    sky([(-8,'FF8F42'),(-1,'FF9C38'),(1.871,'FFB551'),(4.78,'FF7044'),(8.18,'A13466'),(16,'562C54')])
    coal=['2E2338','413044','59405A','3D2E40','56363A']
    lava=['FF3706:2.126','FF760B:3.1','FFC53C:3.717']
    for x,y,z,r in [(-5.12,15,3.26,1.718),(1.49,15,4.792,1.822),(4.88,15,4.49,1.455),(-.227,15,2.53,.663)]:
        cloud(x,y,z,r,'B85663:.521')
    # Sunset disc
    c=V((-3.39,13.2,3.954))
    geo('Sun',[c+V((cos(i*pi/12),0,sin(i*pi/12)))*.731 for i in range(24)],[tuple(range(24))],'FFDC7B:2.95')
    for i in range(11):
        x=(i-5)*2.079
        lathe('Jagged range',(x,13+U(-2,2),-.436),[(0,3.372),(U(1.636,3.436),.146,U(-.981,.981),0)],pick(['974663:.48','C45D57:.36','B95562:.36']),7,.113,.179)
    # Off-centre volcanic cone with separate streams over alternating ridge facets.
    m=V((2.483,6.671,-.701))
    levels=[(0,4.28),(1.743,2.573),(2.843,1.736),(3.822,.936),(4.102,.731),(4.22,.713)]
    lathe('Caldera',m,levels,['592F49:.2','743241:.22','873842:.24','A44436:.274','FF5406:2.85'],12,pi/12)
    for a in [-2.828,-2.276,-1.702,-1.177,-.619]:
        vs=[]
        for j,(h,r) in enumerate(reversed(levels)):
            t=a+U(-.155,.155)
            p=m+V(((r+.023)*cos(t),(r+.023)*sin(t),h+.01))
            d=V((-sin(t),cos(t),0))*U(.05,.156)
            vs.extend([p-d,p+V((0,-.092,.045)),p+d])
        geo('Magma trail',vs,[(i,i+1,i+4,i+3) for i in range(15) if i%3!=2],[pick(lava[:2]) for j in range(10)])
    for i in range(9):
        ico('Smoke',(m.x+U(-.451,.365)+i*.093,m.y,3.799+i*.276),(.45+i*.082,.515,.375+i*.059),'EF7143:.729' if i<2 else pick(['8C4157:.618','AE4D5B:.542','723751:.468']),2)
    for i in range(33):
        dx=U(-1.48,1.56)
        ico('Spark',(m.x+dx,m.y-.992,3.51+U(.17,1.77)-dx*dx*.362),U(.014,.075),pick(lava))
    layer('02   Lava field')
    field('Magma',-.353,'FF4B06:1.84')
    for j in range(124):
        x=U(-6.51,6.514);y=U(-2,5.77)
        if x*x+y*y<3.79:continue
        flat('Glow',(x,y,-.349),U(.131,.694),U(.027,.194),pick(lava),6)
    for s in [-1,1]:
        for i in range(17):
            x=s*U(2.665,5.561);y=U(1.81,5.54)
            h=U(.133,1.633)+.626*(abs(x)-2.317)
            r=U(.377,.926)
            lathe('Basalt',(x,y,-.54),[(0,r*.91),(h,r),(h+.125,r*.845)],pick(coal),6,.173,.096)
    layer('03   Crater floor')
    lathe('Shelf',(0,-.374,0),[(-1,2.948),(-.292,2.753),(-.228,2.721),(-.104,2.658),(0,2.323)],['452738',lava[1],'532C37','564152'],13,.35,.086)
    for s in [-1,1]:
        for i in range(12):
            x=s*U(2.272,3.511);y=U(-.537,1.883)
            h=U(.49,1.26)+.936*(abs(x)-2.224)
            r=U(.284,.54)
            lathe('Fracture',(x,y,-.542),[(0,r),(.52*h,r),(.545*h,r*.988),(h,r*.911),(h+.087,r*.697)],[pick(coal),pick(lava[:2]),pick(coal),'684053'],6,.131,.077)
        for i in range(4):boulder(s*U(1.896,2.563),U(-1.687,1.938),0,U(.201,.41),coal)
        for i in range(21):
            p=(s*U(1.37,3.022),U(-1.027,1.53),U(.314,3.69))
            ico('Cinder',p,(.014,.014,U(.014,.042)),pick(lava))
    for i in range(97):
        a=U(0,tau);r=U(1.117,2.302)
        flat('Cinders',(r*cos(a),r*sin(a)-.374,.004),U(.04,.22),U(.04,.153),pick(['624554','684E54','47394D']),6)
    layer('04   Foreground')
    for s in [-1,1]:
        boulder(1.737*s,-2.35,-.052,.596,coal)
        for j in range(3):
            x=U(1.029,1.918)*s;y=U(-2.29,-1.867)
            h=U(.145,.627)
            r=h*.52
            lathe('Hot stone',(x,y,-.048),[(0,r),(.526*h,r),(.641*h,r*.95),(h,r*.793)],['412336',lava[0],'693445'],6,.411,.17)
        for j in range(7):
            x=s*U(.5,1.926);y=U(-2.452,-1.196)
            ico('Scoria',(x,y,.029),(U(.05,.14),.102,U(.033,.091)),pick(coal))
    # Shallow branching fissures run in from the edges of the landing area.
    for a in [-2.35,-1.216,.084,2.904,1.195,2.166]:
        vs=[]
        for j in range(6):
            r=2.458-.202*j
            t=a+U(-.078,.078)
            x=r*cos(t);y=r*sin(t)-.374
            z=.013 if r<2.224 else -.022
            w=.038-.0066*j
            vs.extend([(x-w*sin(t),y+w*cos(t),z),(x+w*sin(t),y-w*cos(t),z)])
        geo('Fissure',vs,[(i,i+1,i+3,i+2) for i in range(0,10,2)],lava[0])
    layer('00   Camera & Lighting')
    lamp('Lava rim',(-1.95,1.778,.647),'FF3607',341,.745,None)
    lamp('Magma vent',(2.087,-1.082,.582),'FF4A05',183,.659,None)
    lamp('Eruption',(2.278,5.382,4.193),'FF831A',317,1.01,None)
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
    scene.cycles.samples=4 if draft else 16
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
    cam.data.dof.aperture_fstop=.61 if key=='Reef' else .46
    cam.data.dof.aperture_blades=7
    marker=b.data.objects.new('Actor • origin',None)
    collection.objects.link(marker);marker.empty_display_size=.4
    world=scene.world=b.data.worlds.new('Atmosphere')
    world.use_nodes=True
    w=world.node_tree.nodes.get('Background')
    c,strength,light,power,fill,rim={
    'Forest':('D7ECFF',.56,'FFF0CB',1040,'ADD8FF','FFEBAF'),
    'Reef':('62BFFA',.623,'CCFFFF',793,'6FBAFF','80FFFD'),
    'Cavern':('7480CF',.245,'ADCAFF',420,'D88AFF','5DF2FF'),
    'Volcano':('D0888A',.32,'FFCA92',580,'A4B6FF','FF601A')}[key]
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
    lights=g.setdefault('extensions',{}).setdefault(ext,{'lights':[]})['lights']
    if ext not in g['extensionsUsed']:g['extensionsUsed'].append(ext)
    for light in lights:
        if light['type']=='point':
            light['intensity']=min(13,light['intensity']/2600.)
            light['range']=3.19
    strength,main,fill,rim={
        'Forest':(1.,'FFF0CB','ADD8FF','FFEBAF'),
        'Reef':(.91,'CCFFFF','6FBAFF','80FFFD'),
        'Cavern':(.64,'ADCAFF','D88AFF','5DF2FF'),
        'Volcano':(.77,'FFCA92','A4B6FF','FF601A')}[key]
    for name,power,col in [('Key',3.02*strength,rgb(main)),('Fill',1.96*strength,rgb(fill)),('Rim',1.87*strength,rgb(rim))]:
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
    # Approximate bounce light on downward-facing facets in standalone viewers.
    floor={'Forest':(.29,.326,.274),'Reef':(.154,.255,.31),'Cavern':(.106,.093,.16),'Volcano':(.17,.091,.084)}[key]
    for material in g['materials']:
        if material is m or 'emissiveFactor' in material:continue
        base=material.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])
        material['emissiveFactor']=[a*b for a,b in zip(base,floor)]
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
        export_sky(out/"glb"/(key+".glb"))
        b.ops.wm.open_mainfile(filepath=str(out/'Blender'/(key+'.blend')),load_ui=False)
    sc=b.context.scene
    sc.render.filepath=str(out/'Backgrounds'/(key+'.png'))
    if 'skip' not in args or key=='Reef':b.ops.render.render(write_still=True)
    if 'empty' in args:return
    name,height,yaw,xx,yy={'Forest':('Kitten',3.236,-14,-.285,0),'Reef':('Turtle',1.489,-31,.076,.04),'Cavern':('Mouse',2.678,-19,-.147,0),'Volcano':('Rajang',3.23,-17,0,.29)}[key]
    fp=out/'Rajang.glb' if name=='Rajang' else out.parent/'assets'/(name+'.glb')
    if not fp.exists():return
    original=set(sc.objects.keys())
    b.ops.import_scene.gltf(filepath=str(fp))
    b.context.view_layer.update()
    new=[o for o in sc.objects if o.name not in original]
    deps=b.context.evaluated_depsgraph_get()
    z=[(o.matrix_world@v.co).z for ob in new if ob.type=="MESH" and ob.name.startswith(name) for o in [ob.evaluated_get(deps)] for v in o.data.vertices]
    print("Actor bounds",name,min(z),max(z),flush=True)
    group=b.data.collections.new('05   '+name)
    sc.collection.children.link(group)
    parent=b.data.objects.new(name+' | Anchor',None);group.objects.link(parent)
    for ob in new:
        if ob.type=='ARMATURE' or ob.name.startswith(name+'.'):
            for source in list(ob.users_collection):source.objects.unlink(ob)
            group.objects.link(ob)
    for ob in new:
        if ob.parent is None:ob.parent=parent
    parent.scale=(height/max(z),)*3
    parent.rotation_euler.z=radians(yaw)
    if name=='Turtle':parent.rotation_euler.y=radians(9)
    parent.location=(xx,yy,.79 if name=="Turtle" else 0)
    b.context.view_layer.update()
    deps=b.context.evaluated_depsgraph_get()
    pts=[o.matrix_world@v.co for ob in new if ob.type=="MESH" and ob.name.startswith(name) for o in [ob.evaluated_get(deps)] for v in o.data.vertices]
    print("Actual",name,min(v.z for v in pts),max(v.z for v in pts),min(v.y for v in pts),max(v.y for v in pts),flush=True)
    print("stage",sc.camera.name,sc.camera.location,flush=True)
    if not draft:
        sc.render.filepath='//../Cast/'+key+'.png'
        b.ops.wm.save_as_mainfile(filepath=str(out/'Blender'/(key+'-'+name+'.blend')),compress=True)
    sc.render.filepath=str(out/'Cast'/(key+'.png'))
    if 'skip' not in args or key=='Reef':b.ops.render.render(write_still=True)
for key,func in [('Forest',forest),('Reef',globals().get('reef')),('Cavern',globals().get('cavern')),('Volcano',globals().get('volcano'))]:
    if not func or (set(args)&{'Forest','Reef','Cavern','Volcano'} and key not in args):continue
    random.seed(48+len(key));setup();func();save()
