"""The desk: builds the scene and renders it.
Usage: Blender -b --factory-startup -P build-room.py -- --out ../renders/x.png --w 960 --samples 64 [--save]"""
import bpy, math, os, sys, random, argparse
from mathutils import Vector
ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True); ap.add_argument("--w", type=int, default=960)
ap.add_argument("--samples", type=int, default=64); ap.add_argument("--save", action="store_true"); ap.add_argument("--off", action="store_true")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])
HERE = os.path.dirname(os.path.abspath(__file__)); AS = os.path.normpath(os.path.join(HERE, "..", "assets"))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module="cycles")
S = bpy.context.scene; COL = S.collection
R = math.radians

# ---------- materials ----------
def mat(name, color=(.8, .8, .8), rough=.5, metal=0, emit=None, power=0, trans=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal; b.inputs["Transmission Weight"].default_value = trans
    b.inputs["Coat Weight"].default_value = coat
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = power
    return m

def img(path, data=False):
    i = bpy.data.images.load(path, check_existing=True)
    if data: i.colorspace_settings.name = "Non-Color"
    return i

def pbr(name, tex, scale=(1, 1, 1), tint=None, rough_mul=1.0, bump=1.0, rot=0, gamma=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n["Principled BSDF"]
    co = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = scale; mp.inputs["Rotation"].default_value = (0, 0, rot)
    l.new(co.outputs["Object"], mp.inputs["Vector"])
    def t(k, data):
        x = n.new("ShaderNodeTexImage"); x.image = img(f"{AS}/tex/{tex}_{k}.jpg", data); x.projection = "BOX"; x.projection_blend = .2
        l.new(mp.outputs["Vector"], x.inputs["Vector"]); return x
    d = t("Diffuse", False); out = d.outputs["Color"]
    if gamma != 1:
        gm = n.new("ShaderNodeGamma"); gm.inputs["Gamma"].default_value = gamma; l.new(out, gm.inputs["Color"]); out = gm.outputs[0]
    if tint:
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1
        l.new(out, mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); out = mx.outputs[2]
    l.new(out, b.inputs["Base Color"])
    r = t("Rough", True); mu = n.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = rough_mul; mu.use_clamp = True
    l.new(r.outputs["Color"], mu.inputs[0]); l.new(mu.outputs[0], b.inputs["Roughness"])
    nm = n.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = bump; l.new(t("nor_gl", True).outputs["Color"], nm.inputs["Color"]); l.new(nm.outputs[0], b.inputs["Normal"])
    return m

def picture(name, path, emit=0, rough=.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; b = n["Principled BSDF"]
    t = n.new("ShaderNodeTexImage"); t.image = img(path); b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Base Color"].default_value = (0, 0, 0, 1); m.node_tree.links.new(t.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    else: m.node_tree.links.new(t.outputs["Color"], b.inputs["Base Color"])
    return m

# ---------- geometry ----------
def link(o, m=None, parent=None):
    COL.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def box(name, size, loc, m, bevel=.003, rot=(0, 0, 0), parent=None, seg=3):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); o = link(bpy.data.objects.new(name, me), m, parent)
    o.location = loc; o.rotation_euler = rot
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "ANGLE"
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o

def lathe(name, prof, loc, m, seg=64, parent=None, rot=(0, 0, 0)):
    v = []; f = []; k = len(prof)
    for i in range(seg):
        t = 2 * math.pi * i / seg; v += [(r * math.cos(t), r * math.sin(t), z) for r, z in prof]
    for i in range(seg):
        j = (i + 1) % seg; f += [(i * k + q, j * k + q, j * k + q + 1, i * k + q + 1) for q in range(k - 1)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate()
    for p in me.polygons: p.use_smooth = True
    o = link(bpy.data.objects.new(name, me), m, parent); o.location = loc; o.rotation_euler = rot; return o

def plane(name, w, h, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, uv=(0, 0, 1, 1)):
    """vertical plane facing -Y"""
    me = bpy.data.meshes.new(name); me.from_pydata([(-w/2, 0, -h/2), (w/2, 0, -h/2), (w/2, 0, h/2), (-w/2, 0, h/2)], [], [(0, 1, 2, 3)])
    u = me.uv_layers.new(); u0, v0, u1, v1 = uv
    for i, c in enumerate([(u0, v0), (u1, v0), (u1, v1), (u0, v1)]): u.data[i].uv = c
    o = link(bpy.data.objects.new(name, me), m, parent); o.location = loc; o.rotation_euler = rot; return o

def tube(name, pts, r, m, parent=None, cyclic=False):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 5; c.resolution_u = 24
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = "AUTO"
    return link(bpy.data.objects.new(name, c), m, parent)

def empty(name, loc, rz=0):
    e = bpy.data.objects.new(name, None); COL.objects.link(e); e.location = loc; e.rotation_euler = (0, 0, rz); return e

def model(slug, loc, rz=0, scale=1, keep=None, offset=(0, 0, 0)):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{AS}/{slug}/{slug}.gltf"); new = [o for o in bpy.data.objects if o not in old]
    e = empty(slug, loc, rz); e.scale = (scale,) * 3
    for o in new:
        if keep and o.type == "MESH" and not any(o.name.startswith(k) for k in keep): bpy.data.objects.remove(o); continue
        if o.parent is None: o.parent = e; o.location = Vector(o.location) + Vector(offset)
    return e, [o for o in new if o.name in bpy.data.objects] if not keep else e.children_recursive

# ---------- room ----------
WALL = .46; TOP = .76
wall = pbr("pared", "painted_plaster_wall", (.55,) * 3, (.66, .54, .44), 1.0, .7)
wood = pbr("nogal", "walnut_veneer", (1.3, 1.3, 1.3), (2.75, 2.95, 2.95), .62, .8, gamma=2.0)
trim = mat("marco ventana", (.17, .095, .055), .42, coat=.2)
X0, X1, Z0, Z1 = -.36, .80, .93, 2.15
box("pared izq", (3, .16, 3.4), (X0 - 1.5, WALL + .08, 1.5), wall, 0); box("pared der", (3, .16, 3.4), (X1 + 1.5, WALL + .08, 1.5), wall, 0)
box("pared baja", (X1 - X0, .16, Z0), ((X0 + X1) / 2, WALL + .08, Z0 / 2), wall, 0); box("pared alta", (X1 - X0, .16, 1), ((X0 + X1) / 2, WALL + .08, Z1 + .5), wall, 0)
cx = (X0 + X1) / 2; W = X1 - X0; H = Z1 - Z0
for n, s, l in [("j1", (.05, .11, H), (X0 + .02, WALL + .05, (Z0 + Z1) / 2)), ("j2", (.05, .11, H), (X1 - .02, WALL + .05, (Z0 + Z1) / 2)), ("j3", (W, .11, .05), (cx, WALL + .05, Z1 - .02)),
                ("mont", (.055, .06, H), (cx, WALL + .06, (Z0 + Z1) / 2)), ("trav", (W, .045, .032), (cx, WALL + .06, 1.62)), ("alf", (W + .12, .17, .035), (cx, WALL - .015, Z0))]:
    box(n, s, l, trim, .006)
box("rodapie", (6, .02, .1), (0, WALL - .01, .05), trim, .004)
tube("tirador", [(cx - .012, WALL + .02, 1.36), (cx - .012, WALL - .005, 1.36), (cx - .012, WALL - .005, 1.27)], .006, mat("laton", (.80, .52, .22), .25, 1))
glass = bpy.data.materials.new("cristal"); glass.use_nodes = True; gn = glass.node_tree.nodes; gl = glass.node_tree.links
tr = gn.new("ShaderNodeBsdfTransparent"); gs = gn.new("ShaderNodeBsdfGlossy"); gs.inputs["Roughness"].default_value = .02; mx = gn.new("ShaderNodeMixShader"); mx.inputs[0].default_value = .05
gl.new(tr.outputs[0], mx.inputs[1]); gl.new(gs.outputs[0], mx.inputs[2]); gl.new(mx.outputs[0], gn["Material Output"].inputs["Surface"])
plane("cristal", W, H, glass, (cx, WALL + .075, (Z0 + Z1) / 2))

# linen curtains with folds
linen = pbr("lino", "rough_linen", (3, 3, 3), (1.0, .56, .30), 1, .8)
linen.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = .4
def curtain(x0, x1, seed):
    rnd = random.Random(seed); ph = [rnd.uniform(0, 6.28) for _ in range(4)]; nx, nz = 260, 60; v = []; f = []
    for j in range(nz + 1):
        z = .10 + (2.35 - .10) * j / nz; k = 1 - j / nz
        for i in range(nx + 1):
            u = i / nx; q = u * 7.5 * 2 * math.pi + .35 * math.sin(k * 2.2 + ph[1])
            d = .030 * math.sin(q + ph[0]) + .010 * math.sin(q * 2.3 + ph[2] + k * 1.6) + .006 * math.sin(q * .5 + ph[3])
            v.append((x0 + (x1 - x0) * u + .010 * math.cos(q) + .012 * math.sin(k * 3 + ph[2]), WALL - .085 + d * (.75 + .5 * k), z))
    for j in range(nz):
        for i in range(nx): p = j * (nx + 1) + i; f.append((p, p + 1, p + nx + 2, p + nx + 1))
    me = bpy.data.meshes.new("cortina"); me.from_pydata(v, [], f)
    for p in me.polygons: p.use_smooth = True
    link(bpy.data.objects.new("cortina", me), linen)
curtain(X0 - .17, X0 + .09, 1); curtain(X1 - .10, X1 + .07, 5)

# ---------- desk ----------
box("mesa", (2.0, .78, .036), (.05, .02, TOP - .018), wood, .006)
box("faldon", (1.86, .02, .09), (.05, -.30, TOP - .081), wood, .003)
for x in (-.88, .98): box("pata", (.05, .05, .7), (x, -.29, .36), wood, .006)

# ---------- MacBook ----------
alu = mat("aluminio", (.56, .57, .59), .30, 1); black = mat("negro", (.012, .012, .014), .35); keym = mat("tecla", (.018, .018, .02), .55)
mac = empty("macbook", (.12, -.055, TOP), R(-5)); mac.scale = (1.14,) * 3
def rbox(name, w, d, h, r, loc, m, bevel=.001, rot=(0, 0, 0), parent=None):
    """prism with rounded corners (base w × d, height h)"""
    pts = [(sx * (w / 2 - r) + r * math.cos(t), sy * (d / 2 - r) + r * math.sin(t)) for sx, sy, t0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in (R(t0 + 90 * i / 10) for i in range(11))]
    k = len(pts); v = [(x, y, z) for z in (-h / 2, h / 2) for x, y in pts]; f = [tuple(range(k))[::-1], tuple(range(k, 2 * k))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); o = link(bpy.data.objects.new(name, me), m, parent); o.location = loc; o.rotation_euler = rot
    b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = R(50)
    for q in me.polygons: q.use_smooth = True
    o.modifiers.new("n", "WEIGHTED_NORMAL"); return o
rbox("mac base", .3126, .2212, .0112, .011, (0, 0, .0072), alu, .0028, parent=mac)
box("mac muesca", (.052, .004, .0022), (0, -.1100, .0122), black, .0008, parent=mac)
rbox("mac hueco", .2735, .1075, .0005, .004, (0, .0315, .0130), black, .0001, parent=mac)
for r in range(6):
    n = [14, 14, 14, 13, 12, 10][r]; y = .076 - r * .0182; gap = .0026; tot = .268
    ws = [1] * n
    if r == 5: ws = [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1, 1]      # same sizes as textures/legends.html
    elif r == 1: ws[-1] = 1.5
    elif r == 2: ws[0] = 1.5
    elif r == 3: ws[0] = ws[-1] = 1.75
    elif r == 4: ws[0] = ws[-1] = 2.25
    u = (tot - gap * (n - 1)) / sum(ws); x = -tot / 2
    for wk in ws:
        rbox("tecla", u * wk, .0155 if r else .0100, .0016, .0019, (x + u * wk / 2, y, .0138), keym, .0004, parent=mac); x += u * wk + gap
rbox("trackpad borde", .1372, .0832, .0003, .0046, (0, -.0665, .01285), black, .0001, parent=mac)
plane("legends", .3126, .2212, black, (0, 0, .01485), (R(-90), 0, 0), parent=mac).hide_render = True      # letters: drawn by the website
rbox("trackpad", .1360, .0820, .0005, .004, (0, -.0665, .0129), mat("track", (.50, .51, .53), .22, 1), .0001, parent=mac)
lid = empty("tapa", (0, .108, .0125)); lid.parent = mac; lid.rotation_euler = (R(-17), 0, 0)
rbox("tapa alu", .3126, .2150, .0042, .011, (0, .0021, .1085), alu, .0012, (R(90), 0, 0), lid)
rbox("bisel", .3090, .2105, .0008, .0095, (0, -.0003, .1088), black, .0002, (R(90), 0, 0), lid)
plane("pantalla", .3010, .1955, picture("pantalla", f"{AS}/made/screen.png", emit=1.7), (0, -.0009, .1110), parent=lid)

# ---------- own objects ----------
gold = mat("oro", (.83, .56, .20), .22, 1); ink = mat("base trofeo", (.02, .017, .015), .25, coat=.5)
def spine(i): return (0, 1 - (i + 1) / 6, 1, 1 - i / 6)
pages = mat("paginas", (.80, .72, .57), .9); sm = picture("lomos", f"{AS}/made/spines.png", rough=.5)
cov = [(.80, .74, .62), (.45, .035, .025), (.015, .03, .10), (.70, .36, .05), (.03, .10, .07), (.82, .76, .66)]
def books(x, y, items):
    z = TOP
    for i, (idx, w, d, h, r, dx) in enumerate(items):
        e = empty("libro", (x + dx, y, z), R(r)); c = mat("tapa", cov[idx], .5)
        box("t1", (w, d, .0022), (0, 0, .0011), c, .0008, parent=e); box("t2", (w, d, .0022), (0, 0, h - .0011), c, .0008, parent=e)
        box("hojas", (w - .008, d - .008, h - .0044), (0, .001, h / 2), pages, .0006, parent=e); box("lomo", (w, .0025, h), (0, -d / 2, h / 2), c, .001, parent=e)
        plane("lomo tex", w - .004, h - .002, sm, (0, -d / 2 - .0015, h / 2), parent=e, uv=spine(idx)); z += h
    return z
zt = books(.585, .13, [(0, .245, .17, .030, -3, 0), (1, .238, .165, .027, 2, .004), (2, .232, .16, .028, -1, -.004), (3, .222, .155, .026, 4, .003), (4, .212, .15, .025, -4, 0), (5, .20, .145, .021, 3, .004)])
lathe("trofeo", [(0, 0), (.032, 0), (.032, .022), (.026, .025), (0, .025)], (.585, .13, zt), ink)
lathe("copa", [(0, .025), (.020, .025), (.019, .030), (.007, .038), (.0055, .055), (.010, .061), (.007, .067), (.014, .076), (.030, .094), (.036, .122), (.037, .140), (.0355, .140), (.034, .122), (.028, .097), (0, .083)], (.585, .13, zt), gold)
for s in (-1, 1): tube("asa", [(.585 + s * .034, .13, zt + .130), (.585 + s * .058, .13, zt + .122), (.585 + s * .052, .13, zt + .098), (.585 + s * .027, .13, zt + .091)], .003, gold)
cer = mat("taza", (.78, .72, .62), .28, coat=.4); mx0, my0 = -.17, -.10
lathe("taza", [(0, .004), (.026, .004), (.029, 0), (.034, .003), (.0385, .02), (.040, .088), (.0392, .0905), (.0378, .088), (.036, .022), (.028, .010), (0, .009)], (mx0, my0, TOP), cer)
lathe("cafe", [(0, .074), (.0372, .074)], (mx0, my0, TOP), mat("cafe", (.022, .008, .003), .05))
tube("asa taza", [(mx0 - .037, my0 - .005, TOP + .072), (mx0 - .066, my0 - .010, TOP + .064), (mx0 - .064, my0 - .010, TOP + .034), (mx0 - .037, my0 - .005, TOP + .022)], .0048, cer)

# framed map
fx, fz, fw, fh = -.875, 1.44, .56, .392
fr = mat("marco mapa", (.055, .028, .014), .35, coat=.3)
plane("mapa", fw, fh, picture("mapa", f"{AS}/made/map.png", rough=.75), (fx, WALL - .012, fz))
for s, l in [((fw + .05, .026, .025), (fx, WALL - .013, fz + fh / 2 + .0125)), ((fw + .05, .026, .025), (fx, WALL - .013, fz - fh / 2 - .0125)), ((.025, .026, fh), (fx - fw / 2 - .0125, WALL - .013, fz)), ((.025, .026, fh), (fx + fw / 2 + .0125, WALL - .013, fz))]: box("marco", s, l, fr, .004)

# ---------- Poly Haven models ----------
lamp, _ = model("desk_lamp_arm_01", (-.66, .16, TOP + .02), R(236), .80)
model("dirty_football", (.925, .035, TOP), R(25), .82)
model("potted_plant_04", (.835, .25, TOP), R(40), .92)
model("binder_notebook", (-.47, -.14, TOP + .003), R(-14), .95, keep=["binder_notebook"], offset=(0, 0, 0))
for o in list(bpy.data.objects):
    if o.name.startswith("binder_notebook_closed"): bpy.data.objects.remove(o)
model("stationery_supplies", (.43, .17, TOP + .072), 0, .95, keep=["stationery_supplies_pencilcup"], offset=(-.097, 0, 0))
pf = empty("portafotos", (-.40, .215, TOP), R(9)); pf.scale = (1.08,) * 3; pt = empty("inclina", (0, 0, .002)); pt.parent = pf; pt.rotation_euler = (R(-11), 0, 0)
plane("foto", .242, .1815, picture("foto", f"{AS}/made/photo-stage.jpg", rough=.3), (0, -.003, .0985), parent=pt)
box("trasera", (.250, .004, .186), (0, .0005, .0985), fr, .0005, parent=pt)
for sz, l in [((.262, .016, .014), (0, -.003, .007)), ((.262, .016, .014), (0, -.003, .190)), ((.014, .016, .183), (-.124, -.003, .0985)), ((.014, .016, .183), (.124, -.003, .0985))]: box("m", sz, l, fr, .003, parent=pt)
# ---------- poster, badges, newspaper and card (textures in textures/*.html) ----------
paper = mat("papel", (.80, .74, .62), .85); post = mat("poster papel", (.75, .68, .54), .8); pap = picture("impresos", f"{AS}/made/papers.png", rough=.75)
A = lambda x, y, w, h: (x / 2048 + .0005, 1 - (y + h) / 2048 + .0005, (x + w) / 2048 - .0005, 1 - y / 2048 - .0005)      # crop of the atlas
PX, PZ, PH2 = 1.043, 1.50, .404; PW2 = PH2 / 1.414
plane("poster", PW2, PH2, picture("poster", f"{AS}/made/poster.png", rough=.7), (PX, WALL - .0125, PZ)); box("poster fondo", (PW2, .001, PH2), (PX, WALL - .0118, PZ), post, 0)
ash = mat("liston", (.30, .165, .08), .5)
for z in (PZ + PH2 / 2, PZ - PH2 / 2): box("liston", (PW2 + .014, .013, .017), (PX, WALL - .0125, z), ash, .003)
tube("cordel", [(PX - PW2 / 2 + .01, WALL - .008, PZ + PH2 / 2 + .008), (PX - .05, WALL - .006, PZ + PH2 / 2 + .034), (PX, WALL - .006, PZ + PH2 / 2 + .058), (PX + .05, WALL - .006, PZ + PH2 / 2 + .034), (PX + PW2 / 2 - .01, WALL - .008, PZ + PH2 / 2 + .008)], .0012, paper)
brass = bpy.data.materials["laton"]; lathe("clavo", [(0, 0), (.004, 0), (.004, .010), (0, .011)], (PX, WALL, PZ + PH2 / 2 + .060), brass, 16, rot=(R(90), 0, 0))
# ---------- strings with photos under the poster (textures/memories.html, 512 px cells) ----------
mem = picture("recuerdos", f"{AS}/made/memories.png", rough=.45); twine = mat("cuerda", (.62, .47, .30), .9); peg = mat("pinza ropa", (.62, .40, .20), .6)
FORM = {"L": (512, 388), "P": (392, 512), "S": (440, 440)}; MW = .076 / 512; CX = PX + .014; rnd2 = random.Random(16)
for r, row in enumerate(("PLPL", "LSLL", "PPLPP", "LPLP")):
    zz, yy = 1.268 - .080 * r, WALL - .006 - .0022 * r; xa, xb = CX - .158, CX + .158; sag = .011 + .003 * (r % 2); hang = lambda x: zz - sag * (1 - ((x - CX) / .158) ** 2)
    tube("cuerda", [(xa + (xb - xa) * i / 8, yy, hang(xa + (xb - xa) * i / 8)) for i in range(9)], .0008, twine)
    for x in (xa, xb): lathe("clavo cuerda", [(0, 0), (.0028, 0), (.0028, .012), (0, .013)], (x, WALL, zz), brass, 12, rot=(R(90), 0, 0))
    ws = [FORM[k][0] * MW for k in row]; span = max(.294, min(.312, sum(ws) + .012)); gap = (span - sum(ws)) / (len(ws) - 1); x = CX - span / 2
    for c, (k, w_) in enumerate(zip(row, ws)):
        h_ = FORM[k][1] * MW; xc = x + w_ / 2; x += w_ + gap; e = empty("copia", (xc, yy - .0012 - .0008 * (c % 2), hang(xc))); e.rotation_euler = (R(-rnd2.uniform(1, 3)), R(rnd2.uniform(-3.2, 3.2)), R(rnd2.uniform(-4, 4)))
        u0, v0 = c * 512, r * 512; plane("recuerdo", w_, h_, mem, (0, -.0004, .004 - h_ / 2), parent=e, uv=(u0 / 2560, 1 - (v0 + FORM[k][1]) / 2048, (u0 + FORM[k][0]) / 2560, 1 - v0 / 2048))
        box("recuerdo fondo", (w_, .0005, h_), (0, 0, .004 - h_ / 2), paper, 0, parent=e); box("pinza ropa", (.0042, .0055, .0165), (0, -.0008, .0010), peg, .0008, parent=e)
HX, HZ = -1.035, 1.165; box("percha", (.20, .016, .030), (HX, WALL - .008, HZ), ash, .004)
def strip(name, pts, w, m):
    """ribbon of width w that follows the points, facing the camera"""
    c = []; q = [pts[0]] + pts + [pts[-1]]
    for a, b, d, e in zip(q, q[1:], q[2:], q[3:]):
        for i in range(10):
            t = i / 10; c.append(tuple(.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3) for k in range(3)))
    c.append(pts[-1]); v = []; n = len(c)
    for i, p0 in enumerate(c):
        a, b = c[max(0, i - 1)], c[min(n - 1, i + 1)]; dx, dz = b[0] - a[0], b[2] - a[2]; l = math.hypot(dx, dz) or 1; v += [(p0[0] - dz / l * w / 2, p0[1], p0[2] + dx / l * w / 2), (p0[0] + dz / l * w / 2, p0[1], p0[2] - dx / l * w / 2)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)]); link(bpy.data.objects.new(name, me), m).modifiers.new("s", "SOLIDIFY").thickness = .0012
for i, (dx, col, ln, tilt) in enumerate([(-.066, (.05, .16, .11), .125, -2), (0, (.50, .045, .03), .080, 1.5), (.066, (.02, .05, .16), .112, 3)]):
    x = HX + dx; yy = WALL - .030 - .004 * i; zb = HZ - ln; c = mat("cinta", col, .7)
    lathe("pomo", [(0, 0), (.0045, 0), (.0045, .022), (.009, .024), (.009, .030), (0, .032)], (x, WALL - .014, HZ), brass, 24, rot=(R(90), 0, 0))
    for s in (-1, 1): strip("cinta", [(x, yy + .001 * s, HZ + .006), (x + s * .012, yy + .001 * s, HZ - ln * .3), (x + s * .013, yy + .001 * s, HZ - ln * .65), (x, yy + .001 * s, zb)], .0095, c)
    e = empty("acreditacion", (x, yy, zb)); e.rotation_euler = (0, R(tilt), 0)
    box("pinza", (.009, .004, .014), (0, 0, -.004), brass, .001, parent=e); box("tarjeton", (.0600, .0014, .0865), (0, .0008, -.0530), paper, .0006, parent=e)
    plane("impreso", .0590, .0590 * 490 / 340, pap, (0, -.0002, -.0530), parent=e, uv=A(1006 + 346 * i, 1060, 340, 490))
# folded newspaper, with the fold towards the camera
np_ = empty("periodico", (.735, -.195, TOP), R(7)); NW, ND = .275, .275 * 1050 / 1400
def sheet(name, w, d, z, m, uv=None, seed=0):
    nx, ny = 24, 18; v = []; f = []; rnd = random.Random(seed); ph = rnd.uniform(0, 6)
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, t = i / nx, j / ny; v.append(((u - .5) * w, (t - .5) * d, z + .0028 * math.sin(t * math.pi) + .0012 * math.sin(u * 5 + ph) * (1 - t * .4) + .003 * max(0, u - .82) / .18 * t))
    for j in range(ny):
        for i in range(nx): p = j * (nx + 1) + i; f.append((p, p + 1, p + nx + 2, p + nx + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f)
    if uv:
        l = me.uv_layers.new()
        for lp in me.loops: i, j = lp.vertex_index % (nx + 1), lp.vertex_index // (nx + 1); l.data[lp.index].uv = (uv[0] + (uv[2] - uv[0]) * i / nx, uv[1] + (uv[3] - uv[1]) * j / ny)
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me), m, np_)
for i in range(4): o = sheet("hoja", NW + .002 * (i % 2), ND + .0015 * (3 - i), .0014 + i * .0015, paper, seed=3); o.modifiers.new("s", "SOLIDIFY").thickness = .0006
sheet("impreso", NW, ND, .0068, pap, A(0, 0, 1400, 1050), 3)
# thank-you card, standing, with its envelope
cd0 = empty("tarjeta", (-.175, .385, Z0 + .0178), R(5)); f1 = empty("cara", (0, 0, .001)); f1.parent = cd0; f1.rotation_euler = (R(-13), 0, 0); CW, CH = .142, .0994
box("tarjeton", (CW, .0008, CH), (0, .0006, CH / 2), paper, .0002, parent=f1); plane("impreso", CW - .0006, CH - .0006, pap, (0, 0, CH / 2), parent=f1, uv=A(0, 1060, 1000, 700))
f2 = empty("dorso", (0, 2 * CH * math.sin(R(13)), .001)); f2.parent = cd0; f2.rotation_euler = (R(13), 0, 0); box("tarjeton", (CW, .0008, CH), (0, 0, CH / 2), paper, .0002, parent=f2)
# typewriter (the writing)
tw = empty("maquina", (-.808, -.055, TOP), R(9)); tw.scale = (.98,) * 3
teal = mat("esmalte", (.075, .20, .185), .32, coat=.5); dark = mat("goma", (.012, .012, .013), .5); chrome = mat("cromo", (.62, .62, .62), .22, 1); ivory = mat("marfil", (.74, .68, .55), .35)
def prof(name, pts, w, m, bevel=.006):
    """side profile (y, z) extruded along the width"""
    k = len(pts); v = [(x, y, z) for x in (-w / 2, w / 2) for y, z in pts]; f = [tuple(range(k)), tuple(range(k, 2 * k))[::-1]] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate(); o = link(bpy.data.objects.new(name, me), m, tw); b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 4; b.limit_method = "ANGLE"; b.angle_limit = R(12)
    for q in me.polygons: q.use_smooth = True
    o.modifiers.new("n", "WEIGHTED_NORMAL")
prof("tw cuerpo", [(-.112, .006), (-.116, .022), (-.022, .050), (-.012, .082), (.040, .090), (.098, .078), (.104, .006)], .252, teal)
prof("tw teclado", [(-.104, .018), (-.104, .0275), (-.028, .0505), (-.028, .040)], .226, dark, .001)
rbox("tw cesta", .112, .040, .003, .018, (0, .012, .0878), dark, .001, (R(9), 0, 0), tw)
for r in range(4):
    y = -.090 + r * .0172; z = .0318 + r * .0062; n = 10 if r else 1
    if not r: box("tw tecla", (.120, .0085, .005), (0, y, z), ivory, .002, parent=tw); continue
    for i in range(n): lathe("tw tecla", [(0, .0042), (.0052, .0042), (.0066, .0036), (.0070, .002), (.0066, 0), (.002, -.001), (.002, -.010)], ((i - 4.5) * .0205 + (r - 2) * .005, y, z), ivory, 20, tw, (R(8), 0, 0))
for sx in (-1, 1): lathe("tw carrete", [(0, .005), (.019, .005), (.023, .003), (.023, -.003)], (sx * .088, .020, .0885), dark, 40, tw, (R(9), 0, 0))
box("tw carro", (.262, .034, .015), (0, .064, .0960), chrome, .003, parent=tw)
lathe("tw rodillo", [(0, -.135), (.0145, -.135), (.0145, .135), (0, .135)], (0, .062, .1150), dark, 40, tw, (0, R(90), 0))
for sx in (-1, 1): lathe("tw pomo", [(0, -.007), (.0145, -.007), (.017, -.004), (.017, .004), (.0145, .007), (0, .007)], (sx * .146, .062, .1150), ivory, 32, tw, (0, R(90), 0))
tube("tw palanca", [(-.128, .050, .122), (-.150, .030, .130), (-.166, .004, .134)], .0024, chrome, tw); tube("tw varilla", [(-.118, .046, .124), (-.118, .047, .137), (0, .047, .137), (.118, .047, .137), (.118, .046, .124)], .0013, chrome, tw)
PWD = .150; PHT = .150 * 700 / 640 * .60; me = bpy.data.meshes.new("impreso"); N = 14; vv = []; ff = []; u0, w0, u1, w1 = A(1404, 0, 640, 420)
for i in range(N + 1):
    t = i / N; vv += [(-PWD / 2, .0465 + .010 * t + .020 * t * t, .117 + PHT * .97 * t), (PWD / 2, .0465 + .010 * t + .020 * t * t, .117 + PHT * .97 * t)]
    if i: ff.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
me.from_pydata(vv, [], ff); ul = me.uv_layers.new()
for lp in me.loops: k = lp.vertex_index; ul.data[lp.index].uv = (u1 if k % 2 else u0, w0 + (w1 - w0) * (k // 2) / N)
for q in me.polygons: q.use_smooth = True
link(bpy.data.objects.new("impreso", me), pap, tw); m2 = me.copy(); o = link(bpy.data.objects.new("hoja", m2), None, tw); m2.materials.clear(); m2.materials.append(paper); o.location = (0, .0007, 0)
# the "only me?" jar, on the windowsill: glass and lights are drawn by the website
JX, JY, JZ = .405, .405, Z0 + .0178
lathe("jar", [(0, .001), (.036, .001), (.041, .005), (.042, .012), (.042, .078), (.039, .088), (.031, .095), (.0305, .104)], (JX, JY, JZ), glass, 64).hide_render = True
lathe("corcho", [(0, .090), (.0285, .090), (.0320, .118), (.0305, .1205), (0, .1205)], (JX, JY, JZ), mat("corcho", (.42, .25, .12), .9), 40)
me = bpy.data.meshes.new("impreso"); vv = []; ff = []; u0, w0, u1, w1 = A(1006, 1570, 340, 200)
for i in range(13): t = R(-90 - 8 + (i / 12 - .5) * 82); vv += [(JX + .0426 * math.cos(t), JY + .0426 * math.sin(t), JZ + .022), (JX + .0426 * math.cos(t), JY + .0426 * math.sin(t), JZ + .058)]
for i in range(12): ff.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
me.from_pydata(vv, [], ff); ul = me.uv_layers.new()
for lp in me.loops: k = lp.vertex_index; ul.data[lp.index].uv = (u0 + (u1 - u0) * (k // 2) / 12, w1 if k % 2 else w0)
link(bpy.data.objects.new("impreso", me), pap)
# phone and cable
ph = empty("movil", (.43, -.155, TOP), R(-24)); box("cuerpo", (.0716, .1466, .0078), (0, 0, .0039), mat("titanio", (.20, .19, .18), .35, 1), .0036, parent=ph, seg=5); box("cristal", (.068, .143, .0006), (0, 0, .0079), mat("cristal movil", (.006, .006, .008), .06), .0002, parent=ph)
tube("cable", [(-.062, -.01, TOP + .008), (-.10, .02, TOP + .003), (-.115, .16, TOP + .003), (-.03, .25, TOP + .003), (-.05, .34, TOP + .003), (-.04, .43, TOP - .05)], .0021, mat("cable", (.62, .60, .56), .6))
def pencil(col, x, y, lean, az, L=.17):
    e = empty("lapiz", (x, y, TOP + .008), az); e.rotation_euler = (R(lean), 0, az)
    lathe("lapiz", [(0, 0), (.0036, 0), (.0036, L), (.0008, L + .016), (0, L + .017)], (0, 0, 0), mat("lap", col, .4), 6, e)
for c, x, y, l, z in [((.65, .05, .03), .425, .165, 9, 2.0), ((.85, .50, .05), .437, .175, 11, 4.2), ((.03, .06, .18), .430, .180, 8, 5.6), ((.05, .16, .10), .435, .165, 12, .7)]: pencil(c, x, y, l, z)

# ---------- outside: real photo of the Triana bridge (make-view.py; credits in assets/photo/CREDITS.md) ----------
PW = 17.6; PH = PW * (1394 + 620) / 2800; view = picture("vista", f"{AS}/photo/triana-fondo.exr", emit=1.25)
o = plane("vista", PW, PH, view, (3.25, 30, -3.55 + PH / 2)); o.visible_diffuse = False

# ---------- sky ----------
w = bpy.data.worlds.new("noche"); S.world = w; w.use_nodes = True; n = w.node_tree.nodes; L = w.node_tree.links
tc = n.new("ShaderNodeTexCoord"); sp = n.new("ShaderNodeSeparateXYZ"); cr = n.new("ShaderNodeValToRGB"); L.new(tc.outputs["Generated"], sp.inputs[0]); L.new(sp.outputs["Z"], cr.inputs[0]); L.new(cr.outputs[0], n["Background"].inputs["Color"])
e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.42, .17, .12, 1); e[1].position = .55; e[1].color = (.012, .022, .075, 1)
for p, c in [(.07, (.24, .12, .17, 1)), (.17, (.075, .068, .17, 1)), (.32, (.026, .038, .115, 1))]: q = e.new(p); q.color = c
n["Background"].inputs["Strength"].default_value = .75

# ---------- lights ----------
def light(kind, name, loc, energy, color, target=None, **k):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    for q, v in k.items(): setattr(d, q, v)
    o = bpy.data.objects.new(name, d); COL.objects.link(o); o.location = loc
    if target: o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o
light("AREA", "luna", (cx + .3, WALL + 1.0, 2.5), 34, (.42, .56, 1), (.1, -.3, .8), shape="RECTANGLE", size=1.3, size_y=1.3).visible_camera = False
light("AREA", "relleno", (-1.7, -1.9, 2.3), 6.5, (1, .70, .48), (.1, .2, .9), size=1.6)
light("SPOT", "poster luz", (1.02, -.35, 2.25), 9, (1, .74, .50), (PX, WALL, PZ - .02), spot_size=R(24), spot_blend=1, shadow_soft_size=.06)
light("AREA", "contra dcha", (1.8, -.7, 1.9), 4.5, (1, .60, .36), (.6, .2, .85), size=.6)
bpy.context.view_layer.update()
bulb = None
for o in lamp.children_recursive:
    if o.type != "MESH": continue
    idx = [i for i, m in enumerate(o.data.materials) if m and m.name.startswith("desk_lamp_arm_01_light")]
    ps = [o.matrix_world @ p.center for p in o.data.polygons if p.material_index in idx]
    ns = [(o.matrix_world.to_3x3() @ p.normal).normalized() * p.area for p in o.data.polygons if p.material_index in idx]
    if ps: bulb = sum(ps, Vector()) / len(ps); nrm = (o.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized(); nrm = sum(ns, Vector()).normalized(); print("BULB", bulb, "normal", sum(ns, Vector()).normalized(), "min", min(p.z for p in ps), "max", max(p.z for p in ps))
    for i in idx:
        b = o.data.materials[i].node_tree.nodes["Principled BSDF"]
        for q in ("Emission Color",):
            for lk in list(b.inputs[q].links): o.data.materials[i].node_tree.links.remove(lk)
        b.inputs["Emission Color"].default_value = (1, .60, .27, 1); b.inputs["Emission Strength"].default_value = 28
if bulb:
    axis = nrm if nrm.z < 0 else -nrm
    light("SPOT", "lampara", bulb + axis * .055, 40, (1, .60, .29), bulb + axis, spot_size=R(135), spot_blend=.8, shadow_soft_size=.03)
    light("POINT", "rebote", bulb + axis * .10, 1.6, (1, .58, .28), shadow_soft_size=.05)

if a.off:
    for k, e in (("lampara", 0), ("rebote", 0), ("relleno", 1.0), ("contra dcha", .6), ("poster luz", .35)): bpy.data.lights[k].energy = e
    for m in bpy.data.materials:
        if m.name.startswith("desk_lamp_arm_01_light"): m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0
# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); COL.objects.link(cam); S.camera = cam
cam.location = (-.02, -1.92, 1.30); cam.rotation_euler = (Vector((-.02, .2, 1.13)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cd.lens = 34; cd.dof.use_dof = True; cd.dof.focus_distance = 1.93; cd.dof.aperture_fstop = 6.3; cd.dof.aperture_blades = 8

# ---------- render ----------
S.render.engine = "CYCLES"; C = S.cycles; P = bpy.context.preferences.addons["cycles"].preferences
try:
    P.compute_device_type = "METAL"; P.get_devices(); [setattr(d, "use", d.type == "METAL") for d in P.devices]; C.device = "GPU"
except Exception as ex: print("NO GPU", ex)
C.samples = a.samples; C.use_denoising = True; C.denoiser = "OPENIMAGEDENOISE"; C.sample_clamp_indirect = 6; C.max_bounces = 8; C.caustics_reflective = C.caustics_refractive = False
S.render.resolution_x = a.w; S.render.resolution_y = round(a.w * 9 / 16)
S.view_settings.view_transform = "AgX"
try: S.view_settings.look = "AgX - Medium High Contrast"
except Exception as ex: print(ex)
S.view_settings.exposure = .45
try:   # soft bloom around the lights
    g = bpy.data.node_groups.new("comp", "CompositorNodeTree"); S.compositing_node_group = g
    g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = g.nodes.new("CompositorNodeRLayers"); gg = g.nodes.new("CompositorNodeGlare"); go = g.nodes.new("NodeGroupOutput")
    gg.inputs["Type"].default_value = "Bloom"; gg.inputs["Threshold"].default_value = 1.2; gg.inputs["Strength"].default_value = .35; gg.inputs["Size"].default_value = .55
    g.links.new(rl.outputs["Image"], gg.inputs["Image"]); g.links.new(gg.outputs["Image"], go.inputs[0])
except Exception as ex: print("COMPOSITOR", ex)
S.render.image_settings.file_format = "PNG"; S.render.filepath = os.path.abspath(a.out)
if a.save: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "room.blend"))
bpy.ops.render.render(write_still=True)
