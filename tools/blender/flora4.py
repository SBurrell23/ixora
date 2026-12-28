"""Zone 4, Shardspine Ridge: rose canyon, pink and cyan crystal, spined plants."""
from lowpoly import *
RK, RL = '#6a4458', '#c28a92'
PK, CY, VI = '#ff7ac0', '#6ae8f0', '#a884ff'
SG, SL = '#4a7a72', '#a0d0a8'


def cluster(m, c, n, L, r, cols, lean=.6, seed=0):
    for i in range(n):
        a = seed + i * 2.4; k = 0 if i == 0 else lean * (.6 + .4 * ((i * .618) % 1)); col = cols[i % len(cols)]
        m.mat = GEM; m.crystal((c[0] + math.cos(a) * k * r * 1.6, c[1] + math.sin(a) * k * r * 1.6, c[2]), (math.cos(a) * k, math.sin(a) * k, 1), L * (1 - .55 * k), r * (1 - .35 * k), col, mix(col, '#ffffff', .5)); m.mat = VCOL


def make(root):
    m = Mesh(1); m.limb([(0, 0, -.1), (.1, 0, .9), (-.1, 0, 1.9), (0, 0, 2.6)], [.3, .22, .17, .1], 6, (RK, '#a06a80'))  # crystal-bearing tree
    for a, z, L in ((.3, 1.4, 1.1), (2.2, 1.7, 1.0), (4.1, 1.5, 1.2), (5.4, 2.1, .8), (1.2, 2.2, .8)): q = polar(a, L, z + .6); m.limb([(0, 0, z), polar(a, L * .5, z + .2), q], [.11, .08, .05], 5, '#a06a80'); cluster(m, q, 4, .75, .13, (PK, VI), .8, a)
    cluster(m, (0, 0, 2.55), 5, 1.0, .16, (PK, '#ffb0dc'), .7); m.build('t4_a', ao=.9)
    m = Mesh(2)  # barrel cactus tower
    for i, (r, z) in enumerate(((.5, 0), (.42, .85), (.34, 1.6), (.25, 2.2))): m.loft([(0, 0, z, r * .7, r * .7), (0, 0, z + r * .8, r, r), (0, 0, z + r * 1.7, r * .55, r * .55)], 9, [SG, '#5a9080', '#74ac90', SL][i]); [m.limb([polar(a * .7 + i, r, z + r * .8), polar(a * .7 + i, r + .28, z + r * .95)], [.03, .004], 3, '#ffe0d0') for a in range(9)]
    m.rosette((0, 0, 2.6), 7, .35, .12, PK, 1.2, .5, tip='#ffe0f0', segs=2); m.build('t4_b', ao=.7)
    m = Mesh(3)  # spine fan
    for i in range(9): a = -1.2 + i * .3; m.at(rz=.4); m.limb([(math.sin(a) * .2, 0, 0), (math.sin(a) * 1.0, .05, math.cos(a) * 1.4 + .3), (math.sin(a) * 1.7, 0, math.cos(a) * 2.6 + .3)], [.13, .09, .02], 5, (SG, '#f0b0b8'))
    m.at(); m.build('t4_c', ao=.8)
    m = Mesh(4)  # joshua type
    def arm(p, a, el, L, r, d):
        q = tuple(p[k] + v for k, v in enumerate((math.cos(a) * math.cos(el) * L, math.sin(a) * math.cos(el) * L, math.sin(el) * L))); m.limb([p, q], [r, r * .85], 6, (RK, '#a87a80'))
        if d: [arm(q, a + s, .8 + .2 * s, L * .7, r * .8, d - 1) for s in (-1.1, 1.0)]
        else: m.rosette(q, 9, .5, .07, SG, 1.0, .5, tip=SL, segs=2)
    arm((0, 0, -.1), .4, 1.45, 1.3, .24, 3); m.build('t4_d', ao=.9)
    m = Mesh(5)  # floating-disc tree
    m.limb([(0, 0, -.1), (.15, 0, 1.4), (0, 0, 3.2)], [.22, .13, .06], 6, (RK, RL))
    for i, (z, r) in enumerate(((1.2, .9), (1.9, .75), (2.5, .58), (3.1, .4))): m.loft([(0, 0, z, r * .3, r * .3, '#803a60'), (0, 0, z + .1, r, r, '#e07898'), (0, 0, z + .16, r * .8, r * .8)], 6, '#ffb8b0', phase=i * .5)
    m.build('t4_e', ao=.8)
    m = Mesh(11); m.limb([(0, 0, -.1), (0, 0, 1.2), (.05, 0, 2.4)], [.3, .24, .16], 7, ('#8a5a40', '#e0a878')); [m.limb([polar(i * 2.4, .22, .3 + i * .2), polar(i * 2.4, .5, .42 + i * .2)], [.05, .005], 4, '#fff0d0') for i in range(10)]; m.rosette((.05, 0, 2.3), 10, .95, .12, SG, 1.0, .9, tip='#d0f0b0'); m.build('wood4', ao=.8)
    m = Mesh(20); cluster(m, (0, 0, 0), 5, .6, .09, (CY, '#a8f4ff')); m.build('p4_1', ao=.4)
    m = Mesh(21); m.rosette((0, 0, 0), 12, .5, .09, SG, .9, .5, tip='#f0b0b8', segs=2); m.rosette((0, 0, .05), 7, .35, .08, '#5a9080', 1.6, .5, .2, tip='#ffd0d0', segs=2); m.build('p4_2', ao=.4)
    m = Mesh(22); [m.blob(polar(i * 2.2, .22 * (i > 0), .16), (.2, .2, .2), SG, SL, sub=1, wob=.03) for i in range(4)]; [m.rosette(polar(i * 2.2, .22 * (i > 0), .34), 5, .13, .05, PK, 1, .5, tip='#ffe0f0', segs=2) for i in range(4)]; m.build('p4_3', ao=.4)
    m = Mesh(23); [m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(.22, .4), .025, '#a86a70', 1.7, .5, 2, tip='#f0c8a8') for i in range(8)]; m.build('p4_4', ao=.1)
    m = Mesh(24); [m.limb([polar(i * 1.3, .05), polar(i * 1.3, .2, .3), polar(i * 1.3 + .4, .24, .62)], [.07, .06, .045], 5, (SG, SL)) for i in range(5)]; [m.orb(polar(i * 1.3 + .4, .24, .68), .055, PK) for i in range(5)]; m.build('p4_5', ao=.3)
    m = Mesh(25); cluster(m, (0, 0, 0), 4, .4, .07, (PK, VI)); m.build('p4_6', ao=.4)
    m = Mesh(26); m.limb([(0, 0, 0), (.05, 0, .5), (0, 0, .95)], [.03, .025, .02], 4, SG); [m.loft([(0, 0, .5 + i * .13, .02, .02), (0, 0, .56 + i * .13, .16 - i * .03, .16 - i * .03), (0, 0, .59 + i * .13, .05, .05)], 6, ['#e07898', '#ffb8b0', '#ffe0c0', '#ffffff'][i]) for i in range(4)]; m.build('p4_7', ao=.2)
    m = Mesh(27); [m.quad([polar(i * 1.05, .06, .02), polar(i * 1.05 + .3, .3, .06), polar(i * 1.05, .48, .03), polar(i * 1.05 - .3, .3, .06)], [SG, '#5a9080'][i % 2]) for i in range(6)]; m.orb((0, 0, .06), .05, CY); m.build('p4_8', ao=.1)
    for i, (nm, r) in enumerate((('r4_1', (.55, .45, .4)), ('r4_2', (.4, .42, .8)), ('r4_3', (1.1, 1.0, 1.1)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#5e3c50', '#c08a8e', sub=1 if r[0] < 1 else 2, wob=.34, jit=.12); m.blob((r[0] * .8, .1, .05), [k * .5 for k in r], '#583848', '#a87880', sub=1, wob=.3); i and cluster(m, (-r[0] * .5, -r[1] * .6, .05), 3, .45 * i, .08 * i, (CY, VI)); m.build(nm)
    m = Mesh(34)  # layered hoodoo
    for i, r in enumerate((.75, .55, .62, .42, .5, .3)): m.loft([(m.r.uniform(-.06, .06), 0, i * .55, r, r * .9), (0, m.r.uniform(-.06, .06), i * .55 + .55, r * .9, r * .95)], 8, ['#6a4458', '#a86a72', '#c88a80', '#8a5468', '#d8a090', '#a86a72'][i], wob=.08)
    m.build('r4_4', ao=1)
    m = Mesh(40); m.blob((0, 0, .2), (2.2, 2.0, .8), RK, RL, wob=.3); cluster(m, (0, 0, .3), 9, 4.6, .55, (PK, VI, CY), .75); m.build('l4_cluster', ao=1.5)
    m = Mesh(41)  # open geode
    m.at(0, 0, 1.3, rx=.9)
    m.loft([(0, 0, -1.4, .7, .7, RK), (0, 0, -.8, 1.6, 1.6, '#8a5468'), (0, 0, 0, 1.9, 1.9, RL), (0, 0, .02, 1.55, 1.55, VI), (0, 0, -.7, .9, .9)], 12, '#5a3a90', wob=.05); cluster(m, (0, 0, -.7), 11, 1.1, .2, (VI, PK, '#d8c0ff'), 1.0); m.at(); m.build('l4_geode', ao=1.2)
    m = Mesh(42)  # rock arch
    m.limb([(-2.4, 0, -.2), (-2.2, 0, 1.6), (-1.2, 0, 3), (.4, 0, 3.4), (1.8, 0, 2.6), (2.3, 0, 1.2), (2.5, 0, -.2)], [1.0, .75, .6, .5, .6, .8, 1.1], 8, ['#6a4458', '#a86a72', '#c88a80', '#d8a090', '#c88a80', '#8a5468', '#6a4458'], .12); cluster(m, (.4, 0, 3.8), 4, .9, .14, (CY,)); m.build('l4_arch', ao=1.6)
    m = Mesh(43)  # wind harp totem
    m.limb([(0, 0, 0), (0, 0, 3.4)], [.16, .1], 6, '#e8dcc0'); m.limb([(-.9, 0, 2.2), (0, 0, 3.0), (.9, 0, 2.2)], [.07, .1, .07], 5, '#e8dcc0'); [m.limb([(x, 0, 2.3), (x, 0, 1.5)], .015, 3, '#8a7a60') for x in (-.7, -.35, .35, .7)]
    m.mat = GEM; [m.crystal((x, 0, 1.55), (0, 0, -1), .5, .08, c) for x, c in ((-.7, PK), (-.35, CY), (.35, VI), (.7, PK))]; m.mat = VCOL; m.blob((0, 0, .1), (.6, .55, .35), RK, RL, sub=1, wob=.3); m.build('l4_harp', ao=.6)
    finish('flora4', root, 6)
