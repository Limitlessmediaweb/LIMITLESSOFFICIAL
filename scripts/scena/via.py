"""
La via all'ora blu: scena di apertura della home, costruita da zero.
Uso: blender -b --factory-startup -P via.py -- <desktop|mobile> <W> <H> <spp> <cartella> <passi: sera,insegna,interno,profondita>
Ogni passo ha solo le sue luci: la pagina li somma dal vivo, quindi l'insegna e la vetrina si accendono separatamente.
"""
import bpy, sys, math, random, time, os
from mathutils import Vector, Matrix, noise
a = sys.argv[sys.argv.index("--") + 1:]
VISTA, W, H, SPP, OUT = a[0], int(a[1]), int(a[2]), int(a[3]), a[4]
PASSI = a[5].split(",")
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ───────────── materiali
def mat(nome, col=(.5, .5, .5), rough=.6, metal=0, coat=0, spec=.5, emis=None, forza=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; i = b.inputs
    i["Base Color"].default_value = (*col, 1); i["Roughness"].default_value = rough; i["Metallic"].default_value = metal
    i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = .08; i["Specular IOR Level"].default_value = spec
    if emis: i["Emission Color"].default_value = (*emis, 1); i["Emission Strength"].default_value = forza
    return m

def sporco(m, c1, c2, scala=1.5, bump=.25, fine=60, r=(.55, .9), terra=None):
    """Colore irregolare + rilievo fine. terra=(z0,z1,colore): macchia scura dal basso."""
    n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    tc = n.new("ShaderNodeNewGeometry")
    n1 = n.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = scala; n1.inputs["Detail"].default_value = 9; n1.inputs["Roughness"].default_value = .62
    l.new(tc.outputs["Position"], n1.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].position = .34; cr.color_ramp.elements[1].position = .68
    cr.color_ramp.elements[0].color = (*c1, 1); cr.color_ramp.elements[1].color = (*c2, 1)
    l.new(n1.outputs["Fac"], cr.inputs["Fac"]); col = cr.outputs["Color"]
    if terra:
        sx = n.new("ShaderNodeSeparateXYZ"); l.new(tc.outputs["Position"], sx.inputs[0])
        ad = n.new("ShaderNodeMath"); ad.operation = "MULTIPLY_ADD"; ad.inputs[1].default_value = 1.6; l.new(n1.outputs["Fac"], ad.inputs[0])
        neg = n.new("ShaderNodeMath"); neg.operation = "MULTIPLY"; neg.inputs[1].default_value = -1; l.new(sx.outputs["Z"], neg.inputs[0]); l.new(neg.outputs[0], ad.inputs[2])
        mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -terra[1] + .8; mr.inputs["From Max"].default_value = -terra[0] + .8
        l.new(ad.outputs[0], mr.inputs["Value"])
        mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs[7].default_value = (*terra[2], 1)
        l.new(mr.outputs["Result"], mx.inputs[0]); l.new(col, mx.inputs[6]); col = mx.outputs[2]
    l.new(col, b.inputs["Base Color"])
    rr = n.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value = r[0]; rr.inputs["To Max"].default_value = r[1]; rr.inputs["From Min"].default_value = .35; rr.inputs["From Max"].default_value = .65
    l.new(n1.outputs["Fac"], rr.inputs["Value"]); l.new(rr.outputs["Result"], b.inputs["Roughness"])
    n2 = n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = fine; n2.inputs["Detail"].default_value = 6
    l.new(tc.outputs["Position"], n2.inputs["Vector"])
    n3 = n.new("ShaderNodeTexNoise"); n3.inputs["Scale"].default_value = 3.1; n3.inputs["Detail"].default_value = 3; l.new(tc.outputs["Position"], n3.inputs["Vector"])
    su = n.new("ShaderNodeMath"); su.operation = "MULTIPLY_ADD"; su.inputs[1].default_value = 6; l.new(n3.outputs["Fac"], su.inputs[0]); l.new(n2.outputs["Fac"], su.inputs[2])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .012
    l.new(su.outputs[0], bp.inputs["Height"]); l.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m

def emissivo(nome, col, forza):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree.nodes; n.clear()
    e = n.new("ShaderNodeEmission"); o = n.new("ShaderNodeOutputMaterial"); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = forza
    m.node_tree.links.new(e.outputs[0], o.inputs[0]); return m

def vetro(nome="vetro", tinta=(.93, .97, .96), riflesso=1.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    t = n.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = (*tinta, 1)
    g = n.new("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = .015
    f = n.new("ShaderNodeFresnel"); f.inputs[0].default_value = 1.6
    x = n.new("ShaderNodeMixShader"); o = n.new("ShaderNodeOutputMaterial")
    l.new(f.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(g.outputs[0], x.inputs[2]); l.new(x.outputs[0], o.inputs[0]); return m

INT = sporco(mat("intonaco"), (.50, .335, .19), (.66, .47, .29), .9, .35, 70, (.72, .95), (.2, 2.1, (.24, .18, .14)))
INT2 = sporco(mat("intonaco2"), (.30, .27, .27), (.40, .37, .36), .8, .4, 60, (.75, .95), (.2, 2.4, (.15, .14, .15)))
INT3 = sporco(mat("intonaco3"), (.44, .24, .17), (.55, .33, .24), .8, .4, 60, (.75, .95), (.2, 2.4, (.2, .13, .1)))
PIETRA = sporco(mat("pietra"), (.23, .23, .235), (.36, .355, .35), 3, .3, 45, (.45, .75))
LASTRE = sporco(mat("lastre"), (.17, .175, .185), (.28, .28, .285), 2.2, .25, 50, (.12, .5))
PORFIDO = [sporco(mat(f"porfido{i}"), c1, c2, 4, .5, 40, (.16, .42)) for i, (c1, c2) in enumerate([((.13, .095, .09), (.21, .155, .145)), ((.10, .09, .095), (.17, .15, .15)), ((.16, .125, .11), (.245, .195, .175))])]
LEGNO = mat("legno", (.018, .046, .042), .34, 0, .35)
LEGNO_C = sporco(mat("legno chiaro"), (.20, .10, .045), (.33, .175, .08), 7, .1, 30, (.35, .6))
FERRO = mat("ferro", (.018, .019, .022), .42, .6)
FASCIA = sporco(mat("fascia"), (.016, .022, .03), (.026, .033, .044), 2, .06, 90, (.3, .48))
OTTONE = mat("ottone", (.62, .42, .17), .26, 1)
RAME = sporco(mat("rame"), (.20, .12, .08), (.31, .19, .12), 5, .1, 30, (.35, .6)); RAME.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = .8
PERSIANA = mat("persiana", (.045, .10, .075), .5)
COTTO = sporco(mat("cotto"), (.36, .15, .08), (.48, .22, .125), 6, .2, 50, (.6, .85))
FOGLIA = [mat(f"foglia{i}", c, .45, 0, 0) for i, c in enumerate([(.045, .115, .04), (.07, .16, .05), (.03, .08, .035)])]
MURO_IN = sporco(mat("muro interno"), (.60, .44, .29), (.68, .52, .36), 1, .1, 60, (.8, .95))
PAV_IN = mat("pavimento", (.17, .095, .05), .3)
TENDA = mat("tenda", (.8, .72, .6), .9)
VETRO = vetro()
GOMMA = mat("gomma", (.012, .012, .013), .6)
VERNICE = mat("vernice", (.42, .055, .04), .25, 0, .8)
ACQUA = mat("acqua", (.004, .005, .007), .012, 0, 0, .75)
CARTA = [mat(f"cosa{i}", c, r) for i, (c, r) in enumerate([((.55, .42, .28), .7), ((.20, .05, .04), .5), ((.05, .11, .10), .35), ((.70, .62, .5), .8), ((.10, .13, .2), .5), ((.42, .26, .09), .3), ((.03, .05, .03), .08), ((.13, .05, .015), .08)])]

# ───────────── geometria
def obj(nome, v, f, m, smusso=0, liscio=False, seg=2):
    me = bpy.data.meshes.new(nome); me.from_pydata(v, [], f); me.update()
    o = bpy.data.objects.new(nome, me); sc.collection.objects.link(o)
    for x in (m if isinstance(m, list) else [m]): me.materials.append(x)
    if smusso:
        b = o.modifiers.new("b", "BEVEL"); b.width = smusso; b.segments = seg; b.limit_method = "ANGLE"
    if liscio or smusso:
        for p in me.polygons: p.use_smooth = True
        if smusso: w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True
    return o
F6 = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def cubo(x0, x1, y0, y1, z0, z1, m, s=.008, nome="c"):
    return obj(nome, [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], F6, m, s)
def muro(x0, x1, z0, z1, buchi, y, sp, m):
    """Muro frontale con aperture rettangolari: griglia di pannelli pieni."""
    xs = sorted({x0, x1, *[b[0] for b in buchi], *[b[1] for b in buchi]}); zs = sorted({z0, z1, *[b[2] for b in buchi], *[b[3] for b in buchi]})
    for i in range(len(xs) - 1):
        for j in range(len(zs) - 1):
            cx, cz = (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            if any(b[0] < cx < b[1] and b[2] < cz < b[3] for b in buchi): continue
            cubo(xs[i], xs[i + 1], y, y + sp, zs[j], zs[j + 1], m, 0, "muro")
def tornio(prof, x, y, z, m, n=28, smusso=0):
    v, f = [], []
    for r, h in prof:
        for k in range(n):
            t = 2 * math.pi * k / n; v.append((x + r * math.cos(t), y + r * math.sin(t), z + h))
    for i in range(len(prof) - 1):
        for k in range(n):
            q = (k + 1) % n; f.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
    f.append(tuple(range(n - 1, -1, -1))); f.append(tuple((len(prof) - 1) * n + k for k in range(n)))
    o = obj("tornio", v, f, m, 0, True); return o
def tubo(punti, r, m, chiuso=False, liscio=True):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True
    s = c.splines.new("NURBS" if liscio else "POLY"); s.points.add(len(punti) - 1)
    for p, q in zip(s.points, punti): p.co = (*q, 1)
    if liscio: s.use_endpoint_u = True; s.order_u = 3
    s.use_cyclic_u = chiuso
    o = bpy.data.objects.new("t", c); sc.collection.objects.link(o); c.materials.append(m); c.resolution_u = 16; return o
def anello(cx, cy, cz, R_, r, m, n=64):
    return tubo([(cx + R_ * math.cos(2 * math.pi * k / n), cy, cz + R_ * math.sin(2 * math.pi * k / n)) for k in range(n)], r, m, True, False)

# ── edificio principale: bottega al centro (x = 0)
X0, X1 = -3.95, 6.2
VX = 2.75  # mezza larghezza della bottega
fin = [(-2.55, -1.55), (-.5, .5), (1.55, 2.55), (4.1, 5.1)]
muro(X0, X1, -.3, 9.6, [(-VX, VX, -.1, 3.02)] + [(p, q, 5.35, 7.25) for p, q in fin], 0, .45, INT)
cubo(X0 + .002, X0 + .3, .4, 14, -.3, 9.6, INT, 0)
for p, q in fin: cubo(p - .3, q + .3, 1.9, 1.95, 5, 7.6, MURO_IN, 0); cubo(p - .3, q + .3, .45, 1.95, 7.5, 7.6, MURO_IN, 0); cubo(p - .3, q + .3, .45, 1.95, 5, 5.1, MURO_IN, 0); cubo(p - .32, p - .3, .45, 1.95, 5, 7.6, MURO_IN, 0); cubo(q + .3, q + .32, .45, 1.95, 5, 7.6, MURO_IN, 0)
# zoccolo, cornice di pietra, marcapiano
for p, q in [(X0 - .03, -VX - .26), (VX + .26, X1)]: cubo(p, q, -.05, .05, 0, .72, PIETRA, .012); cubo(p, q, -.07, .05, .72, .78, PIETRA, .015)
for s in (-1, 1): cubo(min(s * VX, s * (VX + .26)), max(s * VX, s * (VX + .26)), -.09, .3, 0, 3.02, PIETRA, .015)
cubo(-VX - .26, VX + .26, -.09, .3, 3.02, 3.16, PIETRA, .012)
for z0, z1, d in [(4.62, 4.70, .06), (4.70, 4.80, .11), (4.80, 4.85, .15)]: cubo(X0 - .02 - d * .3, X1, -d, .05, z0, z1, PIETRA, .012)
# insegna: fascia di metallo con filo d'ottone
IZ0, IZ1, IX = 3.24, 4.10, 2.92
cubo(-IX, IX, -.17, .0, IZ0, IZ1, FASCIA, .012, "insegna")
for z in (IZ0 + .035, IZ1 - .035): cubo(-IX + .035, IX - .035, -.178, -.165, z - .006, z + .006, OTTONE, .002)
for x in (-IX + .035, IX - .035): cubo(x - .006, x + .006, -.178, -.165, IZ0 + .035, IZ1 - .035, OTTONE, .002)
# lampade a collo d'oca sopra l'insegna
bocce = []
for x in (-1.95, 0, 1.95):
    tornio([(.055, 0), (.055, .02), (.02, .03)], x, 0, 0, FERRO).matrix_world = Matrix.Translation((x, -.02, 4.42)) @ Matrix.Rotation(math.radians(90), 4, "X") @ Matrix.Translation((-x, 0, 0))
    tubo([(x, -.02, 4.42), (x, -.2, 4.50), (x, -.42, 4.50), (x, -.50, 4.42), (x, -.50, 4.34)], .011, FERRO)
    tornio([(.016, .13), (.03, .11), (.045, .07), (.125, 0), (.12, .002), (.04, .066), (.012, .1)], x, -.5, 4.22, FERRO)
    bocce.append((x, -.5, 4.25))

# ── vetrina di legno
def telaio(x0, x1, z0, z1, l, y0, y1, m):
    cubo(x0, x0 + l, y0, y1, z0, z1, m); cubo(x1 - l, x1, y0, y1, z0, z1, m); cubo(x0 + l, x1 - l, y0, y1, z1 - l, z1, m); cubo(x0 + l, x1 - l, y0, y1, z0, z0 + l, m)
Y = .06
telaio(-VX, VX, .02, 3.02, .09, Y - .03, Y + .12, LEGNO)
for s in (-1, 1):
    x0, x1 = sorted((s * .62, s * (VX - .09)))
    cubo(x0, x1, Y, Y + .1, .11, .70, LEGNO)
    n = 3; w = (x1 - x0) / n
    for k in range(n):
        p, q = x0 + k * w + .07, x0 + (k + 1) * w - .07
        telaio(p, q, .19, .62, .035, Y - .018, Y + .02, LEGNO); cubo(p + .08, q - .08, Y - .012, Y + .02, .27, .54, LEGNO, .012)
    cubo(x0 - .02, x1 + .02, Y - .05, Y + .1, .70, .76, LEGNO, .012)
    telaio(x0, x1, .76, 2.36, .05, Y, Y + .08, LEGNO); telaio(x0, x1, 2.36, 2.93, .05, Y, Y + .08, LEGNO)
    for k in range(1, 4): x = x0 + (x1 - x0) * k / 4; cubo(x - .016, x + .016, Y + .01, Y + .07, 2.41, 2.88, LEGNO, .005)
    obj("v", [(x0, Y + .04, .76), (x1, Y + .04, .76), (x1, Y + .04, 2.93), (x0, Y + .04, 2.93)], [(0, 1, 2, 3)], VETRO)
    cubo(s * .62 - .05, s * .62 + .05, Y - .03, Y + .12, .02, 2.93, LEGNO)
cubo(-.6, .6, .02, .3, 0, .13, PIETRA, .015)
for s in (-1, 1):
    x0, x1 = sorted((s * .012, s * .57))
    cubo(x0, x1, Y + .02, Y + .08, .15, .74, LEGNO); telaio(x0 + .09, x1 - .09, .25, .64, .03, Y + .002, Y + .03, LEGNO)
    telaio(x0, x1, .74, 2.32, .075, Y + .02, Y + .08, LEGNO)
    obj("v", [(x0, Y + .05, .8), (x1, Y + .05, .8), (x1, Y + .05, 2.3), (x0, Y + .05, 2.3)], [(0, 1, 2, 3)], VETRO)
    tubo([(s * .05, Y - .03, 1.02), (s * .05, Y - .055, 1.06), (s * .05, Y - .055, 1.40), (s * .05, Y - .03, 1.44)], .011, OTTONE)
telaio(-.57, .57, 2.36, 2.93, .05, Y, Y + .08, LEGNO)
obj("v", [(-.57, Y + .04, 2.36), (.57, Y + .04, 2.36), (.57, Y + .04, 2.93), (-.57, Y + .04, 2.93)], [(0, 1, 2, 3)], VETRO)

# ── interno
P = 4.6
cubo(-VX - .4, VX + .4, .45, P, -.02, .06, PAV_IN, 0); cubo(-VX - .4, VX + .4, .45, P, 3.35, 3.4, MURO_IN, 0)
cubo(-VX - .4, VX + .4, P, P + .1, 0, 3.4, MURO_IN, 0)
for s in (-1, 1): cubo(min(s * (VX + .3), s * (VX + .4)), max(s * (VX + .3), s * (VX + .4)), .3, P, 0, 3.4, MURO_IN, 0)
def bottiglia(x, y, z, h, m): tornio([(.001, 0), (h * .13, 0), (h * .135, h * .03), (h * .135, h * .58), (h * .1, h * .7), (h * .045, h * .78), (h * .045, h * .98), (h * .055, h)], x, y, z, m, 14)
def vaso(x, y, z, h, m, g=.3): tornio([(h * g * .7, 0), (h * g * 1.1, h * .3), (h * g, h * .6), (h * g * .55, h * .85), (h * g * .7, h), (h * g * .6, h)], x, y, z, m, 20)
def riempi(x0, x1, y, z, hmax):
    x = x0 + .08
    while x < x1 - .1:
        t = R.random()
        if t < .42:
            for _ in range(R.randint(2, 5)):
                if x > x1 - .1: break
                bottiglia(x, y + R.uniform(-.03, .03), z, hmax * R.uniform(.72, .9), R.choice(CARTA[5:])); x += .11
        elif t < .72:
            w = R.uniform(.12, .3); h = hmax * R.uniform(.3, .7)
            if x + w > x1: break
            cubo(x - .04, x + w - .04, y - .1, y + .1, z, z + h, R.choice(CARTA[:5]), .008); x += w + .05
        else: vaso(x + .06, y, z, hmax * R.uniform(.45, .75), R.choice(CARTA[:6])); x += .26
        if R.random() < .25: x += .18
for x0, x1 in [(-2.9, -1.05), (-.95, .95), (1.05, 2.9)]:
    for x in (x0, x1 - .04): cubo(x, x + .04, P - .36, P, .06, 2.95, LEGNO_C, .004)
    for k, z in enumerate((.5, .98, 1.46, 1.94, 2.42, 2.9)):
        cubo(x0, x1, P - .36, P, z, z + .035, LEGNO_C, .004)
        if z < 2.8: riempi(x0 + .06, x1 - .06, P - .18, z + .035, .40)
cubo(-1.2, 2.1, 2.5, 3.1, .06, 1.02, LEGNO_C, .01); cubo(-1.28, 2.18, 2.42, 3.16, 1.02, 1.08, PIETRA, .012)
vaso(1.7, 2.75, 1.08, .34, CARTA[0]); vaso(-.8, 2.8, 1.08, .22, CARTA[4], .45)
# esposizione in vetrina: ripiani, vasi, cose alte e basse
for s in (-1, 1):
    x0, x1 = sorted((s * .75, s * 2.6)); cubo(x0, x1, .3, .95, .06, .74, LEGNO_C, .01)
for x, y, h, m, g in [(-2.35, .6, .5, COTTO, .3), (-1.98, .5, .3, CARTA[3], .42), (1.05, .55, .28, CARTA[4], .4), (2.3, .62, .56, CARTA[3], .26)]: vaso(x, y, .74, h, m, g)
for i, x in enumerate((-1.6, -1.45, -1.3)): bottiglia(x, .5 + .04 * (i % 2), .74, .34, CARTA[6 + i % 2])
for i in range(3): cubo(1.4 - .0 * i + .03 * i, 1.85 - .02 * i, .42, .72, .74 + .075 * i, .815 + .075 * i, CARTA[(3, 1, 0)[i]], .005)
vaso(1.62, .57, .965, .2, CARTA[5], .4)
# lampadari
lamp_in = []
for x, y in ((-1.75, 1.45), (0, 1.75), (1.75, 1.45)):
    tubo([(x, y, 3.35), (x, y, 2.6)], .006, FERRO, liscio=False)
    tornio([(.02, .2), (.05, .185), (.16, .08), (.2, 0), (.195, 0), (.15, .075), (.04, .175)], x, y, 2.42, OTTONE); lamp_in.append((x, y, 2.47))

# ── finestre del primo piano con persiane
def foglia_persiana(cx, z0, z1, w, ang, m):
    v, f = [], []; M = Matrix.Translation((cx, -.03, 0)) @ Matrix.Rotation(ang, 4, "Z")
    def box(x0, x1, y0, y1, a0, a1, inc=0):
        k = len(v)
        for (x, y, z) in [(x0, y0, a0), (x1, y0, a0), (x1, y1, a0), (x0, y1, a0), (x0, y0, a1), (x1, y0, a1), (x1, y1, a1), (x0, y1, a1)]:
            v.append(tuple(M @ Vector((x, y, z + (inc if y > (y0 + y1) / 2 else 0)))))
        f.extend(tuple(k + i for i in q) for q in F6)
    s = 1 if w > 0 else -1; w = abs(w)
    def X(p, q): return (p, q) if s > 0 else (-q, -p)
    for p, q in ((0, .06), (w - .06, w)): box(*X(p, q), -.045, 0, z0, z1)
    for p, q in ((z0, z0 + .08), ((z0 + z1) / 2 - .04, (z0 + z1) / 2 + .04), (z1 - .08, z1)): box(*X(.06, w - .06), -.045, 0, p, q)
    z = z0 + .1
    while z < z1 - .1:
        if abs(z - (z0 + z1) / 2) > .06: box(*X(.06, w - .06), -.04, -.005, z, z + .009, .032)
        z += .045
    obj("persiana", v, f, m)
for i, (p, q) in enumerate(fin):
    c = (p + q) / 2
    for s in (-1, 1): cubo(min(c + s * .5, c + s * .66), max(c + s * .5, c + s * .66), -.04, .02, 5.27, 7.33, PIETRA, .01)
    cubo(p - .16, q + .16, -.05, .02, 7.25, 7.42, PIETRA, .01); cubo(p - .22, q + .22, -.14, .1, 5.24, 5.35, PIETRA, .015)
    chiuse = i in (0, 3)
    if chiuse:
        for s in (-1, 1): foglia_persiana(c + s * .5, 5.36, 7.24, -s * .495, 0, PERSIANA)
    else:
        for s in (-1, 1): foglia_persiana(c + s * .52, 5.36, 7.24, s * .5, -s * .10, PERSIANA)
        telaio(p, q, 5.35, 7.25, .06, .16, .22, TENDA); cubo(c - .03, c + .03, .16, .22, 5.35, 7.25, TENDA); cubo(p, q, .17, .21, 6.55, 6.6, TENDA)
        obj("v", [(p, .19, 5.35), (q, .19, 5.35), (q, .19, 7.25), (p, .19, 7.25)], [(0, 1, 2, 3)], VETRO)
        v = [(p + (q - p) * k / 60, .32 + .035 * math.sin(k * .9), z) for z in (5.36, 7.24) for k in range(61)]
        obj("tenda", v, [(k, k + 1, 62 + k, 61 + k) for k in range(60) if k < 21 or k > 38], TENDA, 0, True)
# pluviale, cavi, numero civico, campanelli
tubo([(X0 + .22, -.09, 9.6), (X0 + .22, -.09, .35)], .05, RAME, liscio=False)
for z in (1.1, 3.4, 5.9): cubo(X0 + .15, X0 + .29, -.15, 0, z, z + .035, RAME, .005)
tubo([(X0 + .3, -.015, 4.56), (0, -.015, 4.55), (X1, -.015, 4.57)], .008, FERRO, liscio=False)
cubo(3.28, 3.46, -.02, .0, 2.05, 2.23, mat("maiolica", (.75, .74, .7), .2, 0, .6), .008)
cubo(3.30, 3.44, -.035, 0, 1.25, 1.56, OTTONE, .01)
for z in (1.31, 1.38, 1.45): tornio([(.001, 0), (.011, 0), (.009, .006)], 0, 0, 0, FERRO, 14).matrix_world = Matrix.Translation((3.37, -.036, z)) @ Matrix.Rotation(math.radians(90), 4, "X")

# ── vicolo e case attorno
muro(-14, -6.25, -.3, 10.5, [(-12.6, -11.5, 5.2, 7.2), (-9.3, -8.2, 5.2, 7.2)], -.5, .4, INT2)
cubo(-6.6, -6.252, -.12, 16, -.3, 10.5, INT2, 0)
cubo(-14, -6.7, .6, .7, 4, 8, FERRO, 0)
cubo(-14, -6.22, -.56, -.4, 0, .8, PIETRA, .015)
for z0, z1, d in [(4.4, 4.5, .06), (4.5, 4.56, .1)]: cubo(-14, -6.25 + d * .3, -.5 - d, -.4, z0, z1, PIETRA, .012)
for c in (-12.05, -8.75):
    for s in (-1, 1): foglia_persiana(c + s * .55, 5.21, 7.19, -s * .545, 0, mat("p2", (.10, .075, .06), .5))
    cubo(c - .75, c + .75, -.6, -.4, 5.09, 5.2, PIETRA, .015)
for o in bpy.data.objects:
    if o.name.startswith("persiana") and o.data.vertices[0].co.x < -7:
        o.location.y = -.5
# finestre lungo il vicolo e fondo
for y in (3, 6.5, 10): cubo(-6.3, -6.2, y, y + 1, 4.8, 6.6, PERSIANA, .01); cubo(X0 - .05, X0 + .05, y + .8, y + 1.8, 4.9, 6.7, PERSIANA, .01)
cubo(-14, 2, 24, 25, -.3, 7.6, INT3, 0); obj("tetto", [(-12, 23.6, 7.4), (2, 23.6, 7.4), (2, 27, 9), (-12, 27, 9)], [(0, 1, 2, 3)], COTTO)
for x in (-6.4, -4.6): cubo(x, x + .8, 23.9, 24.1, 4.2, 5.8, PERSIANA, .01)
cubo(6.2, 6.21, -20, .5, 0, .1, PIETRA, 0)
# lanterna in fondo al vicolo
tubo([(-6.25, 7.5, 3.9), (-5.9, 7.5, 4.05), (-5.6, 7.5, 3.95)], .02, FERRO); tornio([(.02, .46), (.19, .32), (.17, .31), (.02, .33)], -5.6, 7.5, 3.5, FERRO, 6); tornio([(.13, .3), (.10, 0), (.02, -.02)], -5.6, 7.5, 3.5, vetro("vl", (.95, .8, .55)), 6)

# ── marciapiede a lastre
def lastre(x0, x1, y0, y1, h):
    x = x0
    while x < x1:
        w = R.uniform(.75, 1.25); dz = R.uniform(-.004, .004)
        ym = y0 + .17
        cubo(x + .004, min(x + w, x1) - .004, ym + .006, y1, 0, h + dz, LASTRE, .01); x += w
    x = x0
    while x < x1:
        w = R.uniform(.9, 1.3); cubo(x + .004, min(x + w, x1) - .004, y0, ym, 0, h + R.uniform(-.003, .003), PIETRA, .02); x += w
lastre(X0 - .1, 7.5, -1.35, 0, .11); lastre(-15, -6.15, -1.6, -.5, .11)

# ── porfido ad archi con pozzanghere vere (l'acqua riempie dove il fondo cala)
def cubetti():
    v, f, mi = [], [], []; p = .108; largo = 1.72
    for riga in range(int((14.5 if VISTA == "mobile" else 13.2) / p) + 130):
        y0 = 13 - riga * p
        for col in range(int(23 / p)):
            x = -15 + col * p; u = ((x / largo) % 1) - .5
            y = y0 + .62 * (.25 - u * u) * 1.55; ang = math.atan(-2 * u * .62 * 1.55 / largo)
            if y > -1.38 and x > X0 - .15: continue
            if y > -1.63 and x < -6.1: continue
            if y > 12 or y < (-10.6): continue
            z = -.018 + .030 * noise.noise((x * .42, y * .55, 3.3)) + .010 * noise.noise((x * 1.5, y * 1.5, 9)) + R.uniform(-.0045, .0045)
            s = p * R.uniform(.425, .475); s2 = s * .80; h = .012; an = ang + R.uniform(-.06, .06); c_, s_ = math.cos(an), math.sin(an); k = len(v)
            tx, ty = R.uniform(-.05, .05), R.uniform(-.05, .05)
            for r_, zz in ((s, -.05), (s, z - h), (s2, z)):
                for a_, b_ in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    q = r_ * R.uniform(.93, 1.04) if zz > -.04 else r_
                    lx, ly = a_ * q, b_ * q; v.append((x + lx * c_ - ly * s_, y + lx * s_ + ly * c_, zz + (lx * tx + ly * ty if zz > -.04 else 0)))
            for r0 in (0, 4):
                for e in range(4): g = (e + 1) % 4; f.append((k + r0 + e, k + r0 + g, k + r0 + 4 + g, k + r0 + 4 + e))
            f.append((k + 8, k + 9, k + 10, k + 11)); mi += [R.choice((0, 0, 1, 1, 2))] * 9
    o = obj("porfido", v, f, PORFIDO); o.data.polygons.foreach_set("material_index", mi)
    for pl in o.data.polygons: pl.use_smooth = False
    s = o.modifiers.new("b", "BEVEL"); s.width = .006; s.segments = 1
cubetti()
obj("fuga", [(-16, -12, -.034), (9, -12, -.034), (9, 26, -.034), (-16, 26, -.034)], [(0, 1, 2, 3)], mat("fuga", (.03, .028, .027), .5))
obj("acqua", [(-16, -12, -.0205), (9, -12, -.0205), (9, 26, -.0205), (-16, 26, -.0205)], [(0, 1, 2, 3)], ACQUA)

# ── piante ai lati della porta della bottega
def cespuglio(x, y, z, r, n, alto=1.0):
    v, f, mi = [], [], []
    for _ in range(n):
        d = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); rr = r * (R.random() ** .33) * (1 + .22 * noise.noise(d * 2.3 + Vector((x, 0, 0))))
        c = Vector((x, y, z)) + Vector((d.x * rr, d.y * rr, d.z * rr * alto))
        nrm = (d + Vector((R.uniform(-.7, .7), R.uniform(-.7, .7), R.uniform(-.2, .9)))).normalized(); t = nrm.cross(Vector((R.random(), R.random(), 1))).normalized(); b = nrm.cross(t)
        L = R.uniform(.022, .042); k = len(v)
        for a_, b_, g in ((-1, 0, 0), (0, -.42, .12), (1, 0, 0), (0, .42, .12)): v.append(tuple(c + t * a_ * L + b * b_ * L - nrm * g * L))
        f += [(k, k + 1, k + 2), (k, k + 2, k + 3)]; mi += [R.choice((0, 0, 1, 2))] * 2
    o = obj("foglie", v, f, FOGLIA); o.data.polygons.foreach_set("material_index", mi)
for x in (-3.28, 3.28):
    tornio([(.15, 0), (.2, .34), (.225, .34), (.225, .42), (.195, .42), (.185, .36), (.01, .36)], x, -.42, .11, COTTO, 40)
    tubo([(x, -.42, .45), (x + .01, -.42, .8), (x, -.42, 1.2)], .017, LEGNO_C); cespuglio(x, -.42, 1.33, .29, 5200, 1.05); cespuglio(x, -.42, .56, .17, 700, .5)

# ── bicicletta appoggiata al muro, a destra
def bici(ox, oy, oz):
    r = .335; xa, xb = ox, ox + 1.04; zc = oz + r; y = oy
    for x in (xa, xb):
        anello(x, y, zc, r - .014, .016, GOMMA); anello(x, y, zc, r - .036, .008, OTTONE)
        for k in range(18): t = k * math.pi / 9; tubo([(x + .02 * math.cos(t + .5), y, zc + .02 * math.sin(t + .5)), (x + (r - .04) * math.cos(t), y, zc + (r - .04) * math.sin(t))], .0011, OTTONE, liscio=False)
        tubo([(x + (r + .022) * math.cos(t), y, zc + (r + .022) * math.sin(t)) for t in [math.radians(g) for g in range(25 if x == xa else 15, 176 if x == xa else 150, 12)]], .009, VERNICE)
    pd = (xa + .44, y, zc - .05); sella = (xa + .30, y, zc + .43); ster = (xb - .14, y, zc + .47)
    for p, q, s in [((xa, y - .03, zc), pd, .009), ((xa, y - .03, zc), sella, .008), (pd, sella, .015), (pd, (ster[0] + .015, y, ster[2] - .07), .016), ((sella[0] + .015, y, sella[2] - .06), ster, .014)]: tubo([p, q], s, VERNICE, liscio=False)
    tubo([(ster[0] - .02, y, ster[2] + .06), (ster[0] + .04, y, ster[2] - .13), (xb - .02, y, zc + .12), (xb, y, zc)], .012, VERNICE)
    tubo([(sella[0], y, sella[2]), (sella[0] - .035, y, sella[2] + .12)], .011, OTTONE, liscio=False)
    s = cubo(sella[0] - .17, sella[0] + .1, y - .06, y + .06, sella[2] + .12, sella[2] + .165, CARTA[7], .02)
    tubo([(ster[0] - .02, y, ster[2] + .05), (ster[0] - .035, y, ster[2] + .15)], .011, OTTONE, liscio=False)
    tubo([(ster[0] - .2, y - .25, ster[2] + .16), (ster[0] - .05, y - .22, ster[2] + .17), (ster[0] + .02, y, ster[2] + .15), (ster[0] - .05, y + .2, ster[2] + .17), (ster[0] - .2, y + .22, ster[2] + .16)], .010, OTTONE)
    anello(pd[0], y - .04, pd[2], .09, .005, OTTONE, 40); tubo([(pd[0], y - .06, pd[2]), (pd[0] + .09, y - .06, pd[2] - .14)], .008, OTTONE, liscio=False)
    cx = xb + .02; v, f = [], []
    cubo(xb - .05, xb + .27, y - .17, y + .17, zc + .40, zc + .62, mat("vimini", (.34, .2, .09), .8), .03); cespuglio(xb + .11, y, zc + .66, .15, 900, .5)
bici(3.75, -.26, .11)

# ───────────── camera (frontale: l'insegna resta un rettangolo perfetto, lo spostamento lo fa lo shift)
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
D = 13.5
if VISTA == "desktop": largh, cx, z0 = 16.4, -2.85, -2.15    # larghezza inquadrata sul muro, centro x, bordo basso (z sul piano del muro)
else: largh, cx, z0 = 6.9, 0, -5.15
CX, CZ = (-4.7 if VISTA == "desktop" else 0), 1.75
co.location = (CX, -D, CZ); co.rotation_euler = (math.radians(90), 0, 0)
cam.sensor_fit = "HORIZONTAL"; cam.sensor_width = 36; cam.lens = 36 * D / largh
alt = largh * H / W; cam.shift_x = (cx - CX) / largh; cam.shift_y = (z0 + alt / 2 - CZ) / largh
cam.clip_end = 200
def px(x, z, y=0): k = D / (D + y); X = CX + (x - CX) * k; Z = CZ + (z - CZ) * k; return ((X - cx) / largh + .5, 1 - (Z - z0) / alt)
p, q = px(-IX, IZ1, -.17), px(IX, IZ0, -.17); print("INSEGNA", VISTA, "x0 %.5f y0 %.5f x1 %.5f y1 %.5f" % (*p, *q))
s0 = px(0, 0, -.17); print("SUOLO sotto l'insegna y %.5f ; bordo marciapiede y %.5f" % (s0[1], px(0, 0, -1.35)[1]))

# ───────────── luci per passo
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; wn, wl = w.node_tree.nodes, w.node_tree.links
bg = wn["Background"] if "Background" in wn else wn.new("ShaderNodeBackground")
g = wn.new("ShaderNodeTexCoord"); se = wn.new("ShaderNodeSeparateXYZ"); wl.new(g.outputs["Generated"], se.inputs[0])
rampa = wn.new("ShaderNodeValToRGB"); e = rampa.color_ramp.elements
e[0].position = 0; e[0].color = (.62, .40, .34, 1); e[1].position = .75; e[1].color = (.035, .075, .24, 1)
for pos, c in ((.10, (.40, .42, .60, 1)), (.28, (.13, .24, .56, 1))): x = e.new(pos); x.color = c
wl.new(se.outputs["Z"], rampa.inputs[0]); wl.new(rampa.outputs[0], bg.inputs[0])
GR = {"sera": [], "insegna": [], "interno": []}  # il passo «tutto» li accende insieme, per le anteprime
CALDO = (1, .60, .27)
def luce(gr, tipo, pos, pot, col, dim=.1, rot=None, vis=True, nome="l", dim2=None):
    d = bpy.data.lights.new(nome, tipo); d.energy = pot; d.color = col
    if tipo == "AREA": d.size = dim; d.shape = "RECTANGLE"; d.size_y = dim2 or dim
    else: d.shadow_soft_size = dim
    o = bpy.data.objects.new(nome, d); o.location = pos; sc.collection.objects.link(o)
    if rot: o.rotation_euler = rot
    o.visible_camera = vis; o.visible_glossy = tipo != "AREA"; GR[gr].append(o); return o
# sera: chiarore dal cielo della via + un lampione lontano nel vicolo
luce("sera", "POINT", (-5.6, 7.5, 3.65), 150, (1, .58, .27), .09)
luce("sera", "POINT", (-4.4, 18, 3.6), 260, (1, .58, .27), .09, vis=False).visible_glossy = False
# insegna: fila luminosa invisibile alla camera, visibile nei riflessi; lampade a collo d'oca
strip = luce("insegna", "AREA", (0, -.30, (IZ0 + IZ1) / 2), 95, CALDO, 5.0, (math.radians(-90), 0, 0), False, "striscia", .34)
luce("insegna", "AREA", (0, -.26, (IZ0 + IZ1) / 2), 20, CALDO, 5.0, (math.radians(90), 0, 0), False, "retro", .34)
for x, y, z in bocce: luce("insegna", "POINT", (x, y - .02, z - .02), 34, (1, .66, .36), .035)
# interno: lampadari, luce d'ambiente, scaffali, una finestra di sopra
for x, y, z in lamp_in: luce("interno", "POINT", (x, y, z - .03), 58, (1, .66, .36), .06)
luce("interno", "AREA", (0, 2.2, 3.3), 42, (1, .70, .42), 4.4, (0, 0, 0), False, dim2=2.6)
luce("interno", "AREA", (0, P - .55, 3.2), 45, (1, .66, .36), 5.2, (math.radians(-12), 0, 0), False, dim2=.2)
luce("interno", "AREA", (0, .42, 2.85), 26, (1, .70, .42), 4.8, (0, 0, 0), False, dim2=.12)
luce("interno", "POINT", (2.05, 1.1, 6.7), 26, (1, .62, .32), .1, vis=False)

# ───────────── render
sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .012
cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 9; cy.diffuse_bounces = 4; cy.glossy_bounces = 5; cy.transparent_max_bounces = 16
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.view_settings.view_transform = "Raw"; sc.view_settings.look = "None"
im = sc.render.image_settings; im.file_format = "OPEN_EXR"; im.color_depth = "16"; im.color_mode = "RGB"
sc.render.use_persistent_data = True
for passo in PASSI:
    if passo == "profondita": continue
    bg.inputs[1].default_value = .82 if passo in ("sera", "tutto") else 0
    for k, ls in GR.items():
        for o in ls: o.hide_render = k != passo and passo != "tutto"
    t = time.time(); sc.render.filepath = os.path.join(OUT, f"{VISTA}-{passo}.exr"); bpy.ops.render.render(write_still=True)
    print("TEMPO", VISTA, passo, "%.1f s" % (time.time() - t))
if "profondita" in PASSI:
    m = bpy.data.materials.new("prof"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    ge = n.new("ShaderNodeNewGeometry"); se = n.new("ShaderNodeSeparateXYZ"); mr = n.new("ShaderNodeMapRange"); em = n.new("ShaderNodeEmission"); ou = n.new("ShaderNodeOutputMaterial")
    mr.inputs["From Min"].default_value = 14; mr.inputs["From Max"].default_value = -9
    l.new(ge.outputs["Position"], se.inputs[0]); l.new(se.outputs["Y"], mr.inputs["Value"]); oi = n.new("ShaderNodeObjectInfo"); so = n.new("ShaderNodeSeparateColor"); cc = n.new("ShaderNodeCombineColor")
    l.new(oi.outputs["Color"], so.inputs[0]); l.new(mr.outputs[0], cc.inputs[0]); l.new(so.outputs[1], cc.inputs[1]); l.new(cc.outputs[0], em.inputs[0]); l.new(em.outputs[0], ou.inputs[0])
    # rosso = distanza, verde = acqua (serve allo shader per specchiare il nome solo nelle pozzanghere)
    for o in bpy.data.objects:
        o.color = (0, 1, 0, 1) if o.name.startswith("acqua") else (0, 0, 0, 1)
        if o.type in ("MESH", "CURVE"):
            if o.data.materials and o.data.materials[0] == VETRO: o.hide_render = True
    sc.view_layers[0].material_override = m; bg.inputs[1].default_value = 0; cy.samples = 16; cy.use_denoising = False
    for ls in GR.values():
        for o in ls: o.hide_render = True
    sc.render.filepath = os.path.join(OUT, f"{VISTA}-profondita.exr"); bpy.ops.render.render(write_still=True)
