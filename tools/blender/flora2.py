"""Zone 2, Glowcap Hollows: giant mushrooms, violet dusk, cyan light."""
from lowpoly import *
ST, SD = '#cdb8d8', '#8a74a4'
V1, V2, V3 = '#4a2f86', '#7a4ec4', '#b58af0'
CY, BL = '#5ff0f0', '#3a78d8'


def shroom(m, x, y, h, r, top, under, bend=.2, ch=.6, stem=(SD, ST), sw=.16, lume=True, spots=None):
    m.limb([(x, y, -.1), (x + bend * .3, y, h * .3), (x + bend, y, h * .7), (x + bend * .8, y, h)], [sw * 1.5, sw, sw * .85, sw * .9], 8, stem)
    m.cap((x + bend * .8, y, h), r, r * ch, top, under, 11, spots, lume)


def make(root):
    m = Mesh(1); shroom(m, 0, 0, 3.0, 1.5, V2, '#58d8e8', .3, .55, spots=CY, sw=.24); shroom(m, .9, .4, 1.3, .55, V3, '#58d8e8', .1); m.build('t2_a', ao=1.4)
    m = Mesh(2); shroom(m, 0, 0, 3.9, 1.05, BL, '#9af0d8', -.35, 1.1, sw=.2, spots='#c8fff0'); m.loft([(-.12, 0, 2.5, .4, .4), (-.12, 0, 2.6, .28, .28), (-.12, 0, 2.75, .2, .2)], 9, '#e6d8f0'); m.build('t2_b', ao=1.2)
    m = Mesh(3)  # shelf tower
    m.limb([(0, 0, -.1), (.1, 0, 1.4), (-.05, 0, 2.8), (.1, 0, 3.8)], [.42, .32, .26, .12], 8, ('#3f3054', '#6a5486'))
    for i in range(9): a = i * 1.9; z = .5 + i * .36; r = .75 - i * .045; m.loft([(math.cos(a) * r * .7, math.sin(a) * r * .7, z - .05, r * .4, r * .4, CY if i % 3 == 0 else '#8a74c4'), (math.cos(a) * r * .75, math.sin(a) * r * .75, z + .04, r * .8, r * .8, '#c25a9a'), (math.cos(a) * r * .7, math.sin(a) * r * .7, z + .16, r * .5, r * .5)], 9, '#f09ac0')
    m.build('t2_c', ao=1)
    m = Mesh(4)  # coral tree
    def br(p, a, el, L, r, d):
        q = (p[0] + math.cos(a) * math.cos(el) * L, p[1] + math.sin(a) * math.cos(el) * L, p[2] + math.sin(el) * L); m.limb([p, q], [r, r * .72], 6, mix(V1, '#e070b0', 1 - d / 4))
        if d: [br(q, a + s * 1.1 + m.r.uniform(-.3, .3), min(1.4, el + m.r.uniform(-.35, .25)), L * .72, r * .7, d - 1) for s in (-1, 1)]
        else: m.orb(q, r * 1.5, '#ffa8e0')
    br((0, 0, -.1), 0, 1.5, 1.15, .24, 4); m.build('t2_d', ao=.9)
    m = Mesh(5)  # veil lantern
    m.limb([(0, 0, -.1), (0, 0, 1.2), (.3, 0, 2.6), (1.0, 0, 3.2), (1.5, 0, 2.9)], [.26, .17, .13, .09, .05], 7, (V1, V3))
    m.cap((1.5, 0, 2.2), .55, .7, '#58c8e8', '#d8ffff', 9, None, True)
    for i in range(8): a = i * .785; m.limb([(1.5 + math.cos(a) * .45, math.sin(a) * .45, 2.2), (1.5 + math.cos(a) * .5, math.sin(a) * .5, 1.7), (1.5 + math.cos(a) * .4, math.sin(a) * .4, 1.35)], [.03, .02, .01], 3, '#a8f0f0')
    m.build('t2_e', ao=.9)
    m = Mesh(11); shroom(m, 0, 0, 2.3, 1.05, '#d88a3a', '#ffe0a0', .1, .5, ('#a08460', '#efe0b8'), .3, False, '#fff0c0'); m.build('wood2', ao=1.2)

    m = Mesh(20); [shroom(m, .22 * math.cos(i * 2.2), .22 * math.sin(i * 2.2), .25 + .13 * i, .14 + .02 * i, V2, CY, .05, .7, sw=.035) for i in range(4)]; m.build('p2_1', ao=.4)
    m = Mesh(21)
    for i in range(6): a = i * 1.05; m.limb([(0, 0, 0), polar(a, .18, .4), polar(a, .38, .55), polar(a, .42, .42)], [.03, .025, .02, .015], 4, V2); m.orb(polar(a, .42, .38), .06, CY)
    m.build('p2_2', ao=.3)
    m = Mesh(22); [m.blob(polar(i * 2.1, .24 * (i > 0), .16), (.24, .24, .2), '#8a4a8a', '#f0b8d8', sub=1, wob=.05) for i in range(4)]; m.build('p2_3', ao=.5)
    m = Mesh(23); [m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(.2, .4), .03, '#4a4aa0', 1.6, .7, 2, tip='#70d0e8') for i in range(8)]; m.build('p2_4', ao=.1)
    m = Mesh(24)  # tube sponges
    for i, h in enumerate((.7, .5, .4, .3)): a = i * 1.7; x, y = .17 * math.cos(a), .17 * math.sin(a); m.loft([(x, y, 0, .08, .08, V1), (x, y, h * .7, .1, .1, V2), (x, y, h, .15, .15, V3), (x, y, h - .05, .09, .09)], 8, '#1a1030')
    m.build('p2_5', ao=.4)
    m = Mesh(25); m.rosette((0, 0, .03), 9, .5, .12, '#5a3a9a', .5, .7, tip='#e070b0'); m.orb((0, 0, .14), .08, '#ffa8e0'); m.build('p2_6', ao=.3)
    m = Mesh(26)  # fan fungus
    for i in range(3): a = i * 2.1; m.at(*polar(a, .15), rz=a); m.extrude([(0, -.45, .35), (0, -.3, .75), (0, 0, .92), (0, .3, .75), (0, .45, .35), (0, .08, 0), (0, -.08, 0)], (.05, 0, 0), ['#c25a9a', V2, BL][i])
    m.at(); m.build('p2_7', ao=.5)
    m = Mesh(27); [m.orb(polar(i * 2.4, .12 * i ** .7, .05 + .03 * (i % 2)), .045 + .012 * (i % 3), [CY, '#8affc8', '#b8a0ff'][i % 3]) for i in range(7)]; m.build('p2_8', ao=.1)
    for i, (nm, r) in enumerate((('r2_1', (.5, .42, .36)), ('r2_2', (.38, .4, .75)), ('r2_3', (1.1, .95, 1.0)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#2e2a48', '#6c6690', sub=1 if r[0] < 1 else 2, wob=.32, jit=.1); m.blob((r[0] * .8, .1, .05), [k * .5 for k in r], '#2a2642', '#5e5884', sub=1, wob=.3)
        [m.cap((r[0] * .75 * math.cos(k * 2), r[1] * .8 * math.sin(k * 2), r[2] * .7), .13, .09, V3, CY, 7, None, True) for k in range(3)]; m.build(nm)
    m = Mesh(34)  # stalagmites
    for i in range(5): a = i * 1.4; x, y = .35 * math.cos(a) * (i > 0), .35 * math.sin(a) * (i > 0); h = 1.5 - i * .24; m.loft([(x, y, 0, .22, .22), (x, y, h * .4, .13, .13), (x, y, h, .015, .015)], 7, '#4a4470', wob=.12)
    m.build('r2_4', ao=.7)
    m = Mesh(40)  # the elder cap: enormous
    m.limb([(0, 0, -.2), (.2, 0, 2), (-.1, 0, 5), (0, 0, 7)], [1.5, 1.0, .85, .95], 12, ('#8a74a4', '#e6d8f0')); m.cap((0, 0, 7), 4.2, 2.2, '#6a3ab0', '#58d8e8', 18, CY, True, 14); m.loft([(0, 0, 5, 1.9, 1.9), (0, 0, 5.2, 1.4, 1.4), (0, 0, 5.6, .9, .9)], 14, '#cdb8d8')
    [shroom(m, 1.9 * math.cos(a), 1.9 * math.sin(a), 1 + .4 * math.sin(a * 3), .5, V3, CY, .1) for a in (0, 1.1, 2.3, 3.6, 5)]; m.build('l2_elder', ao=2.5)
    m = Mesh(41)  # fairy ring stones
    for i in range(8): a = i * .785; m.at(*polar(a, 2.2), rz=a); m.box((0, 0, .7), (.35, .6, 1.5 + .3 * (i % 2)), '#4a4470', .7); m.mat = LUME; m.box((-.18, 0, .9), (.03, .16, .4), CY); m.mat = VCOL
    m.at(); m.cap((0, 0, .5), .7, .4, V2, CY, 11, CY, True); m.limb([(0, 0, 0), (0, 0, .5)], .2, 8, ST); m.build('l2_ring', ao=1)
    m = Mesh(42)  # spore geyser
    m.loft([(0, 0, 0, 1.3, 1.3, '#3a3458'), (0, 0, .7, .9, .9, '#5a5080'), (0, 0, 1.3, .55, .55, '#8a74a4'), (0, 0, 1.45, .62, .62), (0, 0, 1.2, .35, .35)], 11, '#201838', wob=.1); [m.orb((.3 * math.cos(i), .3 * math.sin(i), 1.35 + .28 * i), .13 - .012 * i, '#b8ffb0') for i in range(6)]; m.build('l2_geyser', ao=1)
    m = Mesh(43)  # fallen glowing log
    m.limb([(-2.2, 0, .5), (0, .2, .55), (2.2, -.1, .5)], [.62, .55, .5], 10, ('#3f3054', '#6a5486'), tip='#1a1030'); [m.cap((-1.8 + i * .5, .15 * (-1) ** i, 1.02), .24 + .05 * (i % 3), .16, V3, CY, 8, None, True) for i in range(8)]; m.build('l2_log', ao=1)
    finish('flora2', root, 6)
