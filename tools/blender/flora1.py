"""Zone 1, Crashfall Glade: teal jungle, magenta blooms, violet bark."""
from lowpoly import *
BK, BD = '#6a4a5e', '#4a3346'
T1, T2, T3 = '#1f6b62', '#2f9a7c', '#7fd08a'
MG, PK = '#c2437e', '#f08ab0'


def rootset(m, r, n, col, L=.4):
    for i in range(n):
        a = i / n * math.tau + m.r.uniform(-.3, .3)
        m.limb([polar(a, r * .4, .32), polar(a, r + L * .4, .1), polar(a + .2, r + L, -.05)], [r * .5, r * .32, .03], 5, col)


def fern_tree(name, seed, h, lean, n=10, wood=(BD, BK), leaf=(T1, T3), L=1.5):
    m = Mesh(seed)
    m.limb([(0, 0, -.1), (lean * .2, .05, h * .35), (lean * .6, .05, h * .7), (lean, 0, h)], [.24, .17, .14, .16], 7, wood)
    rootset(m, .2, 5, wood[0])
    for i in range(5): m.limb([(lean * (.1 + i * .17), .02, h * (.18 + i * .16)), (lean * (.1 + i * .17), .02, h * (.21 + i * .16))], .21 - i * .012, 7, shade(wood[1], 1.2))
    m.rosette((lean, 0, h), n, L, .26, leaf[0], .55, .95, 0, leaf[1], 5)
    m.rosette((lean, 0, h + .08), n - 3, L * .7, .22, mix(*leaf, .4), 1.0, .9, .4, leaf[1], 4)
    for i in range(3): m.limb([(lean, 0, h), (lean + math.cos(i * 2.1) * .22, math.sin(i * 2.1) * .22, h + .45), (lean + math.cos(i * 2.1) * .12, math.sin(i * 2.1) * .12, h + .62)], [.05, .035, .05], 5, MG)
    m.build(name, ao=1.1)


def make(root):
    fern_tree('t1_a', 1, 2.6, .35); fern_tree('t1_b', 2, 3.5, -.5, 11, L=1.8)
    # umbrella tree: stacked flat discs
    m = Mesh(3); m.limb([(0, 0, -.1), (.1, 0, 1), (-.05, .05, 2.1), (.1, 0, 3.3)], [.3, .2, .16, .1], 7, (BD, BK)); rootset(m, .26, 6, BD, .55)
    for x, y, z, r in ((.1, 0, 3.2, 1.35), (-.7, .3, 2.45, .85), (.85, -.35, 2.1, .75)):
        if z < 3: m.limb([(0, 0, z - .8), (x * .6, y * .6, z - .3), (x, y, z)], [.1, .07, .05], 5, BK)
        m.loft([(x, y, z - .12, r * .55, r * .55, '#174f4d'), (x, y, z, r, r, T2), (x, y, z + .18, r * .82, r * .82, mix(T2, T3, .5)), (x, y, z + .38, r * .3, r * .3)], 11, T3, wob=.09, jit=.1)
        for i in range(6): a = i * 1.05; m.limb([(x + math.cos(a) * r * .8, y + math.sin(a) * r * .8, z), (x + math.cos(a) * r * .82, y + math.sin(a) * r * .82, z - .3 - .12 * (i % 3))], [.02, .012], 3, PK); m.orb((x + math.cos(a) * r * .82, y + math.sin(a) * r * .82, z - .34 - .12 * (i % 3)), .05, '#ffb0d8')
    m.build('t1_c', ao=1.2)
    # bubble tree
    m = Mesh(4); m.limb([(0, 0, -.1), (-.12, 0, .8), (.1, 0, 1.7), (0, .05, 2.4)], [.27, .18, .16, .1], 7, (BD, '#7d5a70')); rootset(m, .22, 5, BD)
    for x, y, z, r in ((0, 0, 2.95, .8), (.75, .1, 2.35, .52), (-.7, .25, 2.3, .55), (.1, -.72, 2.25, .5), (0, .75, 2.5, .5), (.35, .3, 3.55, .4)): m.blob((x, y, z), (r, r, r * .85), T1, '#5cc49a', wob=.12)
    for i in range(12): a = i * 2.4; m.blob((math.cos(a) * .72, math.sin(a) * .7, 2.35 + (i % 4) * .28), .09, MG, PK, sub=1, wob=0)
    m.build('t1_d', ao=1.2)
    # curl tree: a spiralled fiddlehead trunk
    m = Mesh(5); pts = [(0, 0, -.1), (0, 0, 1), (.1, 0, 2), (.45, 0, 2.9)]; rr = [.26, .2, .17, .15]
    for i in range(10): a = 2.6 - i * .62; k = .75 - i * .065; pts.append((1.1 + math.cos(a) * k, 0, 3.0 + math.sin(a) * k)); rr.append(.14 - i * .008)
    m.limb(pts, rr, 7, [mix('#24705f', '#84d490', i / 14) for i in range(14)]); rootset(m, .22, 5, '#1d584e')
    for i in range(4, 11): p = pts[i]; [m.leaf(p, s * 1.57, .62, .14, T2, .3, .6, 3, tip=T3) for s in (-1, 1)]
    m.build('t1_e', ao=.9)
    # wood: fernwood, the harvest tree (paler trunk so it reads)
    fern_tree('wood1', 11, 2.3, .1, 9, ('#7a5138', '#b0805a'), ('#3f8a3c', '#b8d85a'), 1.25)

    m = Mesh(20); m.rosette((0, 0, .05), 11, .75, .13, T1, 1.2, 1.0, tip=T3); m.build('p1_1', ao=.4)
    m = Mesh(21)  # trumpet blooms
    for i in range(4):
        a = i * 1.7; x, y, z = .16 * math.cos(a), .16 * math.sin(a), .5 + i * .1
        m.limb([(x * .3, y * .3, 0), (x * .8, y * .8, z * .6), (x, y, z)], [.03, .025, .025], 4, '#3a7a50'); m.loft([(x, y, z, .03, .03, '#8a2a5c'), (x, y, z + .12, .07, .07, MG), (x, y, z + .2, .19, .19, PK), (x, y, z + .17, .05, .05)], 7, '#ffd070')
    m.rosette((0, 0, .02), 7, .4, .1, T1, .7, .9, tip=T2); m.build('p1_2', ao=.4)
    m = Mesh(22); [m.blob((.3 * math.cos(i * 2.1) * (i > 0), .3 * math.sin(i * 2.1) * (i > 0), .22), (.32, .3, .27), T1, '#4db188', sub=1, wob=.25) for i in range(4)]; [m.blob(polar(i * 2.4, .38, .3 + .06 * (i % 3)), .045, MG, PK, sub=1, wob=0) for i in range(9)]; m.build('p1_3', ao=.5)
    m = Mesh(23)  # tall grass
    for i in range(8): m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(.25, .42), .03, '#3f9a72', 1.5, .8, 2, tip='#9ae08c')
    m.build('p1_4', ao=.1)
    m = Mesh(24)  # pitcher plant
    for i in range(3): a = i * 2.1; x, y = .2 * math.cos(a), .2 * math.sin(a); m.loft([(x, y, 0, .06, .06, T1), (x, y, .2, .13, .13, '#5fb06a'), (x, y, .42, .11, .11, '#b05a88'), (x, y, .5, .16, .16, MG), (x, y, .47, .08, .08)], 8, '#3a1830'); m.leaf((x, y, .5), a, .3, .12, MG, .9, .8, 3, tip=PK)
    m.build('p1_5', ao=.4)
    m = Mesh(25); [m.quad([(x, y, .01), (x + .12, y - .1, .03), (x + .24, y, .01), (x + .12, y + .12, .03)], c) for x, y, c in ((0, 0, T2), (-.25, .1, T3), (-.05, -.28, T2), (.2, .2, '#4db188'))]; m.blob((.02, .02, .05), .05, MG, PK, sub=1, wob=0); m.build('p1_6', ao=.1)
    m = Mesh(26)  # giant leaf
    for i in range(5): a = i * 1.26; m.limb([(0, 0, 0), polar(a, .25, .55), polar(a, .5, .8)], [.04, .03, .02], 4, '#2a6b50'); m.leaf(polar(a, .42, .75), a, .95, .38, T2, .3, .8, 4, .12, tip=T3)
    m.build('p1_7', ao=.6)
    m = Mesh(27)  # glow bulbs on stems
    for i in range(5): a = i * 1.3; m.limb([(0, 0, 0), polar(a, .14, .3), polar(a, .3, .38 + .07 * i)], [.02, .018, .012], 4, '#3a7a50'); m.orb(polar(a, .3, .34 + .07 * i), .055, '#ffc0e0')
    m.build('p1_8', ao=.2)
    for i, (nm, r) in enumerate((('r1_1', (.5, .42, .36)), ('r1_2', (.38, .45, .55)), ('r1_3', (1.1, .9, .9)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#565b66', '#98a09a', sub=1 if r[0] < 1 else 2, wob=.3, jit=.1); m.blob((r[0] * .8, .1, .05), [k * .5 for k in r], '#4f545e', '#8b938e', sub=1, wob=.3)
        m.blob((-r[0] * .2, -.05, r[2] * 1.15), (r[0] * .6, r[1] * .55, r[2] * .3), T1, '#5cb880', sub=1, wob=.2); m.build(nm)
    m = Mesh(34); m.limb([(-1.1, 0, .16), (0, .1, .2), (1.2, -.1, .14)], [.2, .19, .15], 7, (BD, BK), tip='#c89a8a'); m.cap((.3, -.2, .3), .16, .1, MG, PK, 7); m.cap((-.4, .22, .28), .12, .08, MG, PK, 7); m.build('r1_4', ao=.5)
    # landmarks
    m = Mesh(40)  # ribcage of something huge
    m.limb([(0, -3, .25), (0, -1, .5), (0, 1.5, .45), (0, 3.4, .1)], [.2, .26, .22, .08], 6, '#d8cfae')
    for i in range(6):
        y, k = -2.3 + i * .85, 1 - abs(i - 2) * .12
        for s in (-1, 1): m.limb([(0, y, .45), (s * 1.0 * k, y + .1, 1.5 * k), (s * 1.35 * k, y + .15, 2.5 * k), (s * .7 * k, y + .2, 3.2 * k)], [.14, .13, .11, .03], 5, ('#b8ad8c', '#efe6c8'))
    m.loft([(0, -3.6, 0, .55, .8, '#c9bf9d'), (0, -3.6, .5, .6, .85, '#d8cfae'), (0, -3.5, .95, .3, .5)], 8, '#efe6c8'); [m.blob((s * .33, -4.1, .55), .17, '#2a2028', '#2a2028', sub=1, wob=0) for s in (-1, 1)]
    m.leaf((.4, -1, .3), 1, 1, .2, T2, .6, 1, tip=T3); m.build('l1_bones', ao=1.5)
    m = Mesh(41)  # arch of living root
    m.limb([(-2.2, 0, -.1), (-2.1, .1, 1.6), (-1.1, 0, 3), (.3, .1, 3.3), (1.6, 0, 2.6), (2.2, 0, 1.2), (2.3, 0, -.1)], [.55, .42, .36, .33, .35, .42, .55], 8, (BD, '#80607a'))
    for i in range(9): x = -1.7 + i * .42; z = 3.2 - abs(x) ** 2 * .32; m.limb([(x, 0, z), (x + .05, 0, z - .5 - .3 * (i % 3))], [.03, .015], 3, T2); m.orb((x + .05, 0, z - .55 - .3 * (i % 3)), .07, '#ffb0d8'); m.leaf((x, 0, z), i * 2.2, .6, .16, T2, .7, .8, tip=T3)
    m.build('l1_arch', ao=1.4)
    m = Mesh(42)  # giant flower
    m.limb([(0, 0, 0), (.1, 0, 1), (0, 0, 2.2)], [.3, .2, .24], 8, ('#24705f', '#4db188')); m.rosette((0, 0, .1), 8, 1.8, .45, T1, .5, .8, tip=T2, segs=5); m.rosette((0, 0, 2.1), 9, 1.5, .42, MG, .55, .6, tip=PK, segs=5); m.rosette((0, 0, 2.2), 6, .9, .3, '#e86a9a', 1.1, .7, .3, tip='#ffd0dc'); [m.orb((.18 * math.cos(i * 2.4), .18 * math.sin(i * 2.4), 2.55 + .06 * (i % 3)), .09, '#ffe08a') for i in range(7)]; m.build('l1_bloom', ao=1.2)
    m = Mesh(43)  # skitterling mound
    m.blob((0, 0, .5), (1.6, 1.4, 1.3), '#5a4038', '#a07a58', sub=2, wob=.25); [m.blob((1.25 * math.cos(a), 1.1 * math.sin(a), z), .28, '#1c1214', '#1c1214', sub=1, wob=0) for a, z in ((-1.5, .55), (-.4, .9), (2.3, .6), (-2.4, 1.0))]; m.build('l1_mound', ao=1)
    finish('flora1', root, 6)
