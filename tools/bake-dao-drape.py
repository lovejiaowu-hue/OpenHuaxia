"""Bake an O01-inspired pre-shaped robe shell over simple fit proxies.
blender -b -t 2 --python tools/bake-dao-drape.py -- /tmp/dao-rest.json /tmp/dao-baked.json
This is not a measured pattern, an anatomical contact fit, or a sleeve solve.
"""
import bpy, json, math, pathlib, sys
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
source,target=map(pathlib.Path,args)
p=json.loads(source.read_text()); rows=p['rows'];cols=p['cols']; sz=(rows+1)*(cols+1)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.frame_start=1; scene.frame_end=42
def collider(label,center,radii):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=20,radius=1,location=center)
    ob=bpy.context.object;ob.name=label;ob.scale=radii
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.modifiers.new('cloth contact','COLLISION')
    ob.collision.thickness_outer=.005
# Blender XYZ = exhibit XYZ mapped to X, depth, elevation.
collider('Torso proxy',(0,0,1.215),(.166,.104,.224))
collider('Hip proxy',(0,0,.845),(.154,.109,.215))
for x in (-.082,.082):
    collider('Leg proxy',(x,.008,.465),(.065,.086,.37))
rest=[Vector((x,z,y)) for panel in p['panels'] for x,y,z in panel['samples']]
faces=[];edges=[]
def idx(panel,j,i): return panel*sz+j*(cols+1)+i
for k in range(2):
    for j in range(rows):
        for i in range(cols):
            faces.append((idx(k,j,i),idx(k,j,i+1),idx(k,j+1,i+1),idx(k,j+1,i)))
# Upper side seams connect the two simulated panels. The lower slits remain open.
for j in range(rows+1):
    if min(rest[idx(k,j,0)].z for k in range(2))>=.83:
        edges.extend(((idx(0,j,cols),idx(1,j,0)),(idx(0,j,0),idx(1,j,cols))))
mesh=bpy.data.meshes.new('Robe shell');mesh.from_pydata(rest,edges,faces);mesh.update()
obj=bpy.data.objects.new('Pre-shaped cloth shell',mesh);scene.collection.objects.link(obj)
pins=obj.vertex_groups.new(name='Shoulder neckline anchors')
for k in range(2):
    for j,w in ((rows,1),(rows-1,1),(rows-2,.86),(rows-3,.44)):
        pins.add([idx(k,j,i) for i in range(cols+1)],w,'REPLACE')
cloth=obj.modifiers.new('Pinned woven shell','CLOTH'); cloth.settings.vertex_group_mass=pins.name
cloth.settings.mass=.17;cloth.settings.quality=5
cloth.settings.tension_stiffness=34;cloth.settings.compression_stiffness=28;cloth.settings.shear_stiffness=21;cloth.settings.bending_stiffness=.24
cloth.settings.tension_damping=7;cloth.settings.compression_damping=7;cloth.settings.shear_damping=6
cloth.settings.use_sewing_springs=True; cloth.settings.sewing_force_max=1.2
cloth.collision_settings.use_collision=True;cloth.collision_settings.use_self_collision=True
cloth.collision_settings.distance_min=.010;cloth.collision_settings.self_distance_min=.006
cloth.point_cache.frame_start=1;cloth.point_cache.frame_end=42
for f in range(1,43): scene.frame_set(f)
ev=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
dst=[v.co.copy() for v in ev.data.vertices]
assert len(dst)==len(rest) and all(math.isfinite(v) for p in dst for v in p)
diff=[v-r for v,r in zip(dst,rest)]
mx=max(d.length for d in diff)
assert .01<mx<.65,mx
# Track actual geometric penetration into the undeformed proxy interiors.
proxies=[((0,0,1.215),(.166,.104,.224)),((0,0,.845),(.154,.109,.215))]
proxies += [((x,.008,.465),(.065,.086,.37)) for x in (-.082,.082)]
inside=sum(any(sum(((v[i]-c[i])/a[i])**2 for i in range(3))<.98 for c,a in proxies) for v in dst)
target.write_text(json.dumps({'rows':rows,'cols':cols,'frame':42,'seamEdges':len(edges),'insideSimulationProxies':inside,'maxRawDisplacement':round(mx,5),'deltas':[[round(d.x,5),round(d.z,5),round(d.y,5)] for d in diff]},separators=(',',':')))
print('BAKED',len(dst),'vertices,',len(edges),'seam links, raw max',mx,'inside proxies',inside)
