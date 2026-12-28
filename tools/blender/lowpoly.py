"""Tiny low-poly modelling kit: every model is one mesh with baked vertex colours + ambient occlusion.

Conventions: Z up, 1 unit = 1 game tile, models face -Y (which becomes +Z in the game).
"""
import bpy, bmesh, math, random, json, os
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

VCOL, METAL, GEM, LUME = 0, 1, 2, 3  # lume: glows in its own vertex colour (see assets.js)


def lin(hexstr):
    h = hexstr.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return Vector(out)


def mix(a, b, t):
    a, b = a.lstrip('#'), b.lstrip('#')
    return '#' + ''.join('%02x' % max(0, min(255, round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t))) for i in (0, 2, 4))


def shade(h, k):
    h = h.lstrip('#')
    return '#' + ''.join('%02x' % max(0, min(255, round(int(h[i:i + 2], 16) * k))) for i in (0, 2, 4))


def polar(a, r, z=0):
    return (math.cos(a) * r, math.sin(a) * r, z)


def materials():
    mats = []
    for name, rough, metal in (('vcol', .92, 0), ('metal', .38, .25), ('gem', .25, 0), ('lume', .8, 0)):
        m = bpy.data.materials.get(name)
        if not m:
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            nt = m.node_tree
            bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
            attr = nt.nodes.new('ShaderNodeVertexColor')
            attr.layer_name = 'Col'
            nt.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
            bsdf.inputs['Roughness'].default_value = rough
            bsdf.inputs['Metallic'].default_value = metal
        mats.append(m)
    return mats


class Mesh:
    def __init__(self, seed=1):
        self.r = random.Random(seed)
        self.v, self.f, self.c, self.mi = [], [], [], []
        self.m = Matrix.Identity(4)
        self.mat = VCOL

    # -- core ---------------------------------------------------------------
    def at(self, x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
        """Set the local transform used by following primitives."""
        self.m = (Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y')
                  @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Scale(s, 4))
        return self

    def add(self, verts, faces, color, refs=None, jit=.06):
        """color: hex, or fn(face centre)->hex. refs: a point 'inside' for each face (fixes winding)."""
        verts = [Vector(v) for v in verts]
        mid = sum(verts, Vector()) / len(verts)
        base = len(self.v)
        self.v += [self.m @ v for v in verts]
        for i, f in enumerate(faces):
            pts = [verts[k] for k in f]
            c = sum(pts, Vector()) / len(pts)
            n = Vector()
            for a, b in zip(pts, pts[1:] + pts[:1]):
                n += a.cross(b)
            ref = refs[i] if refs else mid
            if n.dot(c - Vector(ref)) < 0:
                f = list(reversed(f))
            col = lin(color(c) if callable(color) else color) * (1 + self.r.uniform(-jit, jit))
            self.f.append([base + k for k in f])
            self.c.append(col)
            self.mi.append(self.mat)
        return self

    # -- primitives -----------------------------------------------------------
    def box(self, c, size, color, taper=1, jit=.06):
        x, y, z = c
        a, b, h = size[0] / 2, size[1] / 2, size[2] / 2
        v = [(x + sx * a * t, y + sy * b * t, z + sz * h)
             for sz, t in ((-1, 1), (1, taper)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        f = [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        return self.add(v, f, color, jit=jit)

    def loft(self, rings, n, color, phase=.5, jit=.05, wob=0):
        """rings: (x, y, z, rx, ry[, colour]) stacked in Z order."""
        v, f, refs, cols = [], [], [], []
        for r in rings:
            for i in range(n):
                a = (i + phase) / n * math.tau
                k = 1 + self.r.uniform(-wob, wob)
                v.append((r[0] + math.cos(a) * r[3] * k, r[1] + math.sin(a) * r[4] * k, r[2]))
        centre = [Vector(r[:3]) for r in rings]
        for j in range(len(rings) - 1):
            ref = (centre[j] + centre[j + 1]) / 2
            for i in range(n):
                k = (i + 1) % n
                f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
                refs.append(ref)
                cols.append(rings[j][5] if len(rings[j]) > 5 else color)
        f.append(tuple(range(n))); refs.append(centre[0] + Vector((0, 0, .1)))
        cols.append(rings[0][5] if len(rings[0]) > 5 else color)
        f.append(tuple(range((len(rings) - 1) * n, len(rings) * n))); refs.append(centre[-1] - Vector((0, 0, .1)))
        cols.append(rings[-1][5] if len(rings[-1]) > 5 else color)
        it = iter(cols)
        return self.add(v, f, lambda _c: next(it), refs, jit)

    def tube(self, p0, p1, r0, r1, n, color, jit=.06, cap=None):
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        q = d.to_track_quat('Z', 'Y')
        v = [p0 + q @ Vector((math.cos(i / n * math.tau) * r0, math.sin(i / n * math.tau) * r0, 0)) for i in range(n)]
        v += [p1 + q @ Vector((math.cos(i / n * math.tau) * r1, math.sin(i / n * math.tau) * r1, 0)) for i in range(n)]
        f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(n, 2 * n))]
        cols = iter([color] * n + [cap or color] * 2)
        return self.add(v, f, lambda _c: next(cols), jit=jit)

    def blob(self, c, r, lo, hi, sub=2, wob=.16, jit=.07):
        """Noisy icosphere shaded from colour `lo` (bottom) to `hi` (top)."""
        c = Vector(c)
        r = Vector(r) if hasattr(r, '__len__') else Vector((r, r, r))
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
        off = Vector((self.r.uniform(0, 99), self.r.uniform(0, 99), self.r.uniform(0, 99)))
        v = []
        for p in bm.verts:
            k = 1 + noise.noise(p.co * 1.7 + off) * wob * 2
            v.append(c + Vector((p.co.x * r.x, p.co.y * r.y, p.co.z * r.z)) * k)
        f = [[q.index for q in face.verts] for face in bm.faces]
        bm.free()
        a, b = lin(lo), lin(hi)

        def shade(p):
            t = max(0, min(1, (p.z - c.z) / (r.z * 2) + .5))
            m = a.lerp(b, t)
            return '#' + ''.join('%02x' % round(255 * max(0, min(1, (1.055 * x ** (1 / 2.4) - .055) if x > .0031 else x * 12.92))) for x in m)
        return self.add(v, f, shade, jit=jit)

    def extrude(self, poly, vec, color, jit=.05):
        n = len(poly)
        vec = Vector(vec)
        v = [Vector(p) for p in poly] + [Vector(p) + vec for p in poly]
        f = [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        return self.add(v, f, color, jit=jit)

    def quad(self, pts, color, jit=.08):
        """Open face; keeps its winding (materials are double sided)."""
        p = [Vector(x) for x in pts]
        n = (p[1] - p[0]).cross(p[2] - p[0])
        return self.add(p, [tuple(range(len(p)))], color, [sum(p, Vector()) / len(p) - n], jit)

    # -- alien shapes -----------------------------------------------------------
    def limb(self, pts, radii, n, color, jit=.07, tip=None):
        """A bent tube through pts. color: hex, (from, to) gradient, or list per ring."""
        pts = [Vector(p) for p in pts]
        k = len(pts)
        if not hasattr(radii, '__len__'): radii = [radii] * k
        if isinstance(color, tuple): color = [mix(color[0], color[1], i / max(1, k - 2)) for i in range(k)]
        if isinstance(color, str): color = [color] * k
        v, f, refs, cols = [], [], [], []
        up = Vector((1, 0, 0))
        for i, p in enumerate(pts):
            d = (pts[min(k - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            up = (up - d * up.dot(d))
            up = up.normalized() if up.length > .05 else d.orthogonal().normalized()
            sd = d.cross(up)
            for a in range(n):
                t = a / n * math.tau
                v.append(p + (up * math.cos(t) + sd * math.sin(t)) * radii[i])
        for i in range(k - 1):
            for a in range(n):
                b = (a + 1) % n
                f.append((i * n + a, i * n + b, (i + 1) * n + b, (i + 1) * n + a)); refs.append((pts[i] + pts[i + 1]) / 2); cols.append(color[i])
        f.append(tuple(range(n))); refs.append(pts[1]); cols.append(color[0])
        f.append(tuple(range((k - 1) * n, k * n))); refs.append(pts[-2]); cols.append(tip or color[-1])
        it = iter(cols)
        return self.add(v, f, lambda _c: next(it), refs, jit)

    def leaf(self, base, ang, length, width, color, rise=.5, droop=.8, segs=4, fold=.18, tip=None, jit=.07):
        """A folded blade leaning out at `ang`. rise: starting slope, droop: how far it bends down."""
        base = Vector(base); o = Vector((math.cos(ang), math.sin(ang), 0)); sd = Vector((-math.sin(ang), math.cos(ang), 0))
        P = []
        for i in range(segs + 1):
            t = i / segs
            w = width * math.sin(min(1, t * .92 + .1) * math.pi) ** .7
            P.append((base + o * length * t * (1 - .12 * droop * t) + Vector((0, 0, length * (rise * t - droop * t * t))), w))
        for i in range(segs):
            (a, wa), (b, wb) = P[i], P[i + 1]
            c = mix(color, tip, (i + .5) / segs) if tip else color
            for sg in (-1, 1):
                la, lb = a + sd * wa * sg + Vector((0, 0, wa * fold)), b + sd * wb * sg + Vector((0, 0, wb * fold))
                if i == segs - 1: self.quad([a, la, b], c, jit)
                else: self.quad([a, la, lb, b], c, jit)
        return self

    def rosette(self, c, n, length, width, color, rise=.6, droop=.7, spin=0, tip=None, segs=4, var=.15):
        for i in range(n):
            self.leaf(c, spin + i / n * math.tau + self.r.uniform(-.15, .15), length * (1 + self.r.uniform(-var, var)), width, color, rise * (1 + self.r.uniform(-var, var)), droop, segs, tip=tip)
        return self

    def cap(self, c, r, h, top, under, n=10, spots=None, lume_under=False, spot_n=7, flare=1.0):
        """A mushroom cap whose rim sits at c."""
        x, y, z = c
        self.loft([(x, y, z, r, r), (x, y, z + h * .35, r * .93, r * .93), (x, y, z + h * .72, r * .66, r * .66), (x, y, z + h, r * .2, r * .2)], n, top, wob=.03)
        old = self.mat
        if lume_under: self.mat = LUME
        self.loft([(x, y, z - h * .1 * flare, r * .3, r * .3), (x, y, z + .004, r * .97, r * .97)], n, under)
        self.mat = old
        if spots:
            for i in range(spot_n):
                a = i * 2.4; k = .25 + .6 * ((i * .618) % 1)
                zz = z + h * (1 - k ** 1.7) * .97
                self.blob((x + math.cos(a) * r * k * .92, y + math.sin(a) * r * k * .92, zz), (r * .1, r * .1, h * .07 + .01), spots, spots, sub=1, wob=0)
        return self

    def crystal(self, base, d, length, r, color, tip=None, n=6, jit=.1):
        """A pointed prism growing from base along d."""
        base, d = Vector(base), Vector(d).normalized()
        q = d.to_track_quat('Z', 'Y'); spin = self.r.uniform(0, 1)
        ring = lambda z, rr: [base + q @ Vector((math.cos((i + spin) / n * math.tau) * rr, math.sin((i + spin) / n * math.tau) * rr, z)) for i in range(n)]
        v = ring(-.05, r * .8) + ring(length * .72, r) + [base + q @ Vector((r * .15, 0, length))]
        f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)]
        cols = iter([mix(color, tip or color, .25 * (i % 3)) for i in range(n)] + [tip or color] * n)
        return self.add(v, f, lambda _c: next(cols), jit=jit)

    def orb(self, c, r, color, sub=1):
        """A small glowing ball."""
        old, self.mat = self.mat, LUME
        self.blob(c, r, mix(color, '#000000', .12), mix(color, '#ffffff', .25), sub=sub, wob=0, jit=.02)
        self.mat = old
        return self

    # -- output -----------------------------------------------------------------
    def bake_ao(self, dist, ground, strength=.62, rays=20):
        tree = BVHTree.FromPolygons(self.v, self.f)
        rr = random.Random(7)
        dirs = []
        while len(dirs) < rays:
            d = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1)))
            if d.length > .01:
                dirs.append(d.normalized())
        out, cache = [], {}
        for f, col in zip(self.f, self.c):
            pts = [self.v[k] for k in f]
            c = sum(pts, Vector()) / len(pts)
            n = Vector()
            for a, b in zip(pts, pts[1:] + pts[:1]):
                n += (a - c).cross(b - c)
            n = n.normalized() if n.length > 1e-9 else Vector((0, 0, 1))
            nk = tuple(round(x, 1) for x in n)
            for p in pts:
                key = (tuple(round(x, 2) for x in p), nk)
                if key not in cache:
                    o = p.lerp(c, .12) + n * .012
                    occ = 0
                    for d in dirs:
                        w = (d + n * 1.02).normalized()
                        hit = tree.ray_cast(o, w, dist)
                        if hit[0]:
                            occ += 1 - .6 * hit[3] / dist
                        elif ground and w.z < 0 and o.z / -w.z < dist:
                            occ += .5
                    cache[key] = 1 - strength * occ / rays
                out.append(col * cache[key])
        return out

    def build(self, name, parent=None, loc=(0, 0, 0), ao=.9, ground=True):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], self.f)
        for m in materials():
            me.materials.append(m)
        me.polygons.foreach_set('material_index', self.mi)
        attr = me.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
        flat = []
        for c in self.bake_ao(ao, ground):
            flat += [min(1, c.x), min(1, c.y), min(1, c.z), 1]
        attr.data.foreach_set('color', flat)
        me.update()
        ob = bpy.data.objects.new(name, me)
        ob.location = loc
        ob.parent = parent
        bpy.context.scene.collection.objects.link(ob)
        return ob


def empty(name, parent=None, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    ob.empty_display_size = .1
    ob.location = loc
    ob.parent = parent
    bpy.context.scene.collection.objects.link(ob)
    return ob


def reset():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)


def finish(name, root, spacing):
    """Lay the top-level models out in a grid, save the .blend and export the .glb."""
    tops = [o for o in bpy.context.scene.collection.objects if o.parent is None]
    entries = {}
    for o in tops:
        pts, tris, stack = [], 0, [(o, Matrix.Identity(4))]
        while stack:
            ob, mw = stack.pop()
            mw = mw @ (Matrix.LocRotScale(ob.location, ob.rotation_euler, ob.scale) if ob is not o else Matrix.LocRotScale(None, None, ob.scale))
            if ob.type == 'MESH':
                pts += [mw @ v.co for v in ob.data.vertices]
                tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
            stack += [(c, mw) for c in ob.children]
        entries[o.name] = dict(tris=tris, size=[round(max(p[i] for p in pts) - min(p[i] for p in pts), 2) for i in (0, 2, 1)], parts=len(o.children_recursive))
    path = f'{root}/public/models/{name}.json'
    json.dump(entries, open(path, 'w'))
    cols = math.ceil(math.sqrt(len(tops)))
    for i, o in enumerate(tops):
        o.location = ((i % cols) * spacing, (i // cols) * spacing, 0)
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=f'{root}/art/{name}.blend')
    bpy.ops.export_scene.gltf(filepath=f'{root}/public/models/{name}.glb', export_format='GLB',
                              export_animations=False, export_yup=True, export_texcoords=False, export_normals=False,
                              export_vertex_color='MATERIAL')
