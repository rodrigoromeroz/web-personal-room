"""Bakes the light of room.blend into textures and exports the room for the web.
Usage: Blender -b room.blend -P bake-room.py -- [--test] [--only typewriter,mug]   (--test: 1/8 of the size, 16 samples; --only: bakes just those pieces again)
It bakes twice: lamp on (NAME.jpg) and lamp off (off-NAME.jpg: how much light is left, at half resolution)."""
import bpy, bmesh, os, sys, json, time
import numpy as np
from mathutils import Vector
TEST = "--test" in sys.argv; DIV = 8 if TEST else 1; SAMPLES = 16 if TEST else 96
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.normpath(os.path.join(HERE, "..", "bake"))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "site-room", "assets", "room"))
ONLY = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
S = bpy.context.scene; base = lambda o: o.name.split(".")[0]
P = bpy.context.preferences.addons["cycles"].preferences
P.compute_device_type = "METAL"; P.get_devices(); [setattr(d, "use", d.type == "METAL") for d in P.devices]; S.cycles.device = "GPU"
S.cycles.samples = SAMPLES; S.cycles.use_adaptive_sampling = False

def sel(obs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]

meshes = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE")]
for o in meshes:
    if o.data.users > 1: o.data = o.data.copy()
sel(meshes); bpy.ops.object.convert(target="MESH"); bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
for o in meshes:                                   # one UV name so they can be joined
    uv = o.data.uv_layers
    if not uv: uv.new(name="UVMap")
    uv[0].name = "UVMap"

by = lambda *n: [o for o in meshes if base(o) in n]
mats = lambda o: [m.name for m in o.data.materials if m]
phone = [o for o in by("cristal") if "cristal movil" in mats(o)]
plant = [o for o in meshes if o.name.startswith("potted_plant")]
G = {  # name: (objects, width, height, keeps its own UVs)
 "room": (by("pared izq") + by("pared der", "pared baja", "pared alta", "j1", "j2", "j3", "mont", "trav", "alf", "rodapie", "tirador"), 3072, 3072, False),
 "curtains": (by("cortina"), 2048, 2048, False),
 "desk": (by("mesa") + by("faldon"), 3072, 3072, False),
 "mac": (by("mac base", "mac hueco", "tecla", "trackpad", "tapa alu", "bisel", "mac muesca", "trackpad borde"), 2048, 2048, False),
 "lamp": (by("desk_lamp_arm_01"), 2048, 2048, False),
 "left": (by("m", "trasera", "marco", "binder_notebook", "cable"), 3072, 3072, False),
 "right": (by("t1", "t2", "hojas", "lomo", "trofeo", "copa", "asa", "lapiz", "stationery_supplies_pencilcup", "dirty_football", "cuerpo") + plant + phone, 3072, 3072, False),
 "spines": (by("lomo tex"), 1400, 960, True), "extras": (by("poster fondo", "liston", "cordel", "clavo", "percha", "pomo", "cinta", "pinza", "tarjeton", "hoja", "corcho"), 2048, 2048, False),
 "typewriter": ([o for o in meshes if o.name.startswith("tw ")], 2048, 2048, False),
 "papers": (by("impreso"), 2048, 2048, True), "poster": (by("poster"), 1000, 1414, True), "mug": (by("taza", "asa taza"), 1024, 1024, False), "coffee": (by("cafe"), 128, 128, False),
 "memories": (by("recuerdo"), 2560, 2048, True), "strings": (by("cuerda", "clavo cuerda", "recuerdo fondo", "pinza ropa"), 1024, 1024, False),
 "map": (by("mapa"), 2400, 1680, True), "photo": (by("foto"), 1200, 900, True)}
S.camera.data.dof.use_dof = False
TODO = [n for n in G if not ONLY or n in ONLY]
for o in G["typewriter"][0]:                       # the lathed pieces come with flipped faces and would bake black
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

def split(o, keep):
    """splits off the faces nobody will see: they still block light, but they are not exported"""
    bm = bmesh.new(); bm.from_mesh(o.data)
    for axis, v in ((0, -1.75), (0, 1.75), (2, .30), (2, 2.45)):
        co = Vector((0, 0, 0)); co[axis] = v; no = Vector((0, 0, 0)); no[axis] = 1; im = o.matrix_world.inverted()
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=im @ co, plane_no=(im.to_3x3() @ no).normalized())
    out = [f.index for f in bm.faces if False]; bm.faces.ensure_lookup_table(); bm.faces.index_update()
    bad = [not keep(o.matrix_world @ f.calc_center_median(), (o.matrix_world.to_3x3() @ f.normal).normalized()) for f in bm.faces]
    bm2 = bm.copy(); bm.faces.ensure_lookup_table(); bm2.faces.ensure_lookup_table()
    bmesh.ops.delete(bm2, geom=[f for f, b in zip(bm2.faces, bad) if not b], context="FACES")
    bmesh.ops.delete(bm, geom=[f for f, b in zip(bm.faces, bad) if b], context="FACES")
    me = o.data.copy(); bm2.to_mesh(me); r = bpy.data.objects.new("resto", me); r.matrix_world = o.matrix_world; S.collection.objects.link(r)
    bm.to_mesh(o.data); bm.free(); bm2.free()

joined = {}
for name, (obs, w, h, own) in G.items():
    assert obs, name
    sel(obs)
    if len(obs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name
    if name == "room": split(o, lambda c, n: abs(c.x) < 1.75 and .30 < c.z < 2.45 and n.y < .5 and c.y < .63)
    if name == "curtains": split(o, lambda c, n: c.z > .55 and c.z < 2.45)
    if name == "desk": split(o, lambda c, n: n.z > -.5 and n.y < .5 and c.z > .55)
    if not own:
        o.data.uv_layers.new(name="bake"); o.data.uv_layers.active = o.data.uv_layers["bake"]; o.data.uv_layers["UVMap"].active_render = True
        sel([o]); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0015, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT")
    joined[name] = o
print("UVS READY", {k: len(o.data.polygons) for k, o in joined.items()}, flush=True)

B = S.render.bake; B.view_from = "ACTIVE_CAMERA"; B.margin = max(2, 12 // DIV); B.margin_type = "EXTEND"; B.use_clear = True
def mug(on):
    for n in ("mug", "coffee"): joined[n].hide_render = not on
def bake(name, pre="", div=1):
    """pre: "" lamp on · "off-" lamp off · "mug-" desk with the shadow of the mug"""
    t0 = time.time(); o = joined[name]; _, w, h, own = G[name]; w //= DIV * div; h //= DIV * div
    mug(name in ("mug", "coffee") or pre == "mug-"); im = bpy.data.images.new("bake_" + pre + name, w, h, float_buffer=True, alpha=False)
    for m in o.data.materials:
        n = m.node_tree.nodes; t = n.get("BAKE") or n.new("ShaderNodeTexImage"); t.name = "BAKE"; t.image = im
        for q in n: q.select = False
        t.select = True; n.active = t
    sel([o]); bpy.ops.object.bake(type="COMBINED", use_clear=True)
    print("BAKE", pre + name, round(time.time() - t0), "s", flush=True)

for n in TODO: bake(n)
if "desk" in TODO: bake("desk", "mug-", 2)
for k, e in (("lampara", 0), ("rebote", 0), ("relleno", 1.0), ("contra dcha", .6), ("poster luz", .35)): bpy.data.lights[k].energy = e      # same as build-room.py --off
for m in bpy.data.materials:
    if m.name.startswith("desk_lamp_arm_01_light"): m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0
for n in TODO: bake(n, "off-", 2)

# ---------- removes the noise and applies the colours of the render ----------
vs = S.view_settings; T = bpy.data.scenes.new("final"); T.render.engine = "CYCLES"; T.cycles.samples = 1
T.view_settings.view_transform = vs.view_transform; T.view_settings.look = vs.look; T.view_settings.exposure = vs.exposure
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); T.collection.objects.link(cam); T.camera = cam
g = bpy.data.node_groups.new("dn", "CompositorNodeTree"); T.compositing_node_group = g; g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
ni = g.nodes.new("CompositorNodeImage"); nd = g.nodes.new("CompositorNodeDenoise"); no = g.nodes.new("NodeGroupOutput")
def final(name, im, denoise=True, q=90, out=OUT):
    ni.image = im
    for l in list(g.links): g.links.remove(l)
    if denoise: g.links.new(ni.outputs[0], nd.inputs["Image"]); g.links.new(nd.outputs[0], no.inputs[0])
    else: g.links.new(ni.outputs[0], no.inputs[0])
    T.render.resolution_x, T.render.resolution_y = im.size; T.render.resolution_percentage = 100
    T.render.use_stamp_filename = False      # Blender writes the .blend path inside the image otherwise
    T.render.image_settings.file_format = "JPEG"; T.render.image_settings.quality = q; T.render.filepath = f"{out}/{name}.jpg"
    bpy.ops.render.render(write_still=True, scene="final")
for name in TODO: final(name, bpy.data.images["bake_" + name], True, 92 if name in ("map", "photo", "spines", "papers", "poster", "memories") else 88)

# light left (linear) compared with the lamp-on image, saved as its 4.4th root
def px(path):
    i = bpy.data.images.load(path); W, H = i.size; p = np.empty(W * H * 4, dtype=np.float32); i.pixels.foreach_get(p); c = p.reshape(H, W, 4)[..., :3]; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def ratio(pre, name):
    final(pre + name, bpy.data.images["bake_" + pre + name], True, 98, RAW); b = px(f"{RAW}/{pre}{name}.jpg"); a = px(f"{OUT}/{name}.jpg"); h, w = b.shape[:2]
    a = a[:h * 2, :w * 2].reshape(h, 2, w, 2, 3).mean((1, 3)); r = np.clip((b + .0004) / (a + .0004), 0, 1) ** (1 / 4.4)
    out = np.ones((h, w, 4), dtype=np.float32); out[..., :3] = r; f = bpy.data.images.new("r_" + pre + name, w, h); f.colorspace_settings.name = "Non-Color"; f.pixels.foreach_set(out.ravel()); f.filepath_raw = f"{OUT}/{pre}{name}.jpg"; f.file_format = "JPEG"; f.save(quality=86)
if "desk" in TODO: ratio("mug-", "desk")
for name in TODO: ratio("off-", name)

# ---------- geometry and sizes ----------
keep = list(joined.values()) + [o for o in bpy.data.objects if base(o) in ("vista", "pantalla", "legends", "jar")]
corners = lambda o: [list(o.matrix_world @ v.co) for v in o.data.vertices]
yup = lambda p: [round(p[0], 5), round(p[2], 5), round(-p[1], 5)]
c = S.camera; fwd = c.matrix_world.to_3x3() @ Vector((0, 0, -1)); lamp = next(o for o in bpy.data.objects if o.name.startswith("rebote"))
info = {"camera": yup(c.location), "target": yup(c.location + fwd * 2.1), "vfov": round(np.degrees(c.data.angle_x and 2 * np.arctan(np.tan(c.data.angle_x / 2) * 9 / 16)).item(), 3),
        "lamp": yup(lamp.matrix_world.translation), "screen": [yup(p) for o in keep if base(o) == "pantalla" for p in corners(o)], "map": [yup(p) for p in corners(joined["map"])], "poster": [yup(p) for p in corners(joined["poster"])], "memories": [yup(p) for p in corners(joined["memories"])], "view": [yup(p) for o in keep if base(o) == "vista" for p in corners(o)]}
json.dump(info, open(f"{OUT}/room.json", "w")); print("INFO", json.dumps(info))
for o in keep:
    n = {"vista": "view", "pantalla": "screen"}.get(base(o), o.name); o.name = n; uv = o.data.uv_layers
    if "bake" in uv: uv["bake"].active_render = True; uv.active = uv["bake"]; uv.remove(uv["UVMap"])
    m = bpy.data.materials.new("m_" + n); o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.material_index = 0
bpy.context.window.scene = S; sel(keep)
bpy.ops.export_scene.gltf(filepath=f"{OUT}/room.glb", use_selection=True, export_format="GLB", export_normals=False, export_materials="PLACEHOLDER", export_apply=True, export_yup=True,
    export_draco_mesh_compression_enable=True, export_draco_position_quantization=15, export_draco_texcoord_quantization=14)
print("DONE")
