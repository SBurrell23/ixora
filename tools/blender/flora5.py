"""Zone 5, Cinder Barrens: charcoal, rust and lava light."""
from lowpoly import *
CH, CL = '#231c20', '#5a4648'
E1, E2, E3 = '#b02a18', '#f06a1e', '#ffc04a'


def cracks(m, pts, r=.05):
    m.mat = LUME
    for (x, y, z, a, L) in pts: m.at(x, y, z, rz=a); m.box((0, 0, 0), (r, r, L), '#ff8a2a')
    m.at(); m.mat = VCOL


def make(root):
    m = Mesh(1); m.limb([(0, 0, -.1), (.15, 0, .7), (-.1, 0, 1.5), (.15, 0, 2.3)], [.36, .25, .2, .1], 7, (CH, CL)); cracks(m, [(.2, -.2, .5, .5, .5), (-.1, -.2, 1.2, .2, .4), (.12, .22, .9, 0, .4)])
    for x, y, z, r in ((.15, 0, 2.8, .85), (-.7, .2, 2.2, .6), (.85, -.2, 2.35, .6), (.1, .75, 2.4, .5), (0, -.75, 2.3, .5)): m.limb([(0, 0, 1.5), (x * .8, y * .8, z)], [.09, .04], 5, CL); m.blob((x, y, z), (r, r, r * .65), E1, E3, wob=.24)
    m.build('t5_a', ao=1.1)
    m = Mesh(2)  # burnt snag
    m.limb([(0, 0, -.1), (.1, 0, 1.2), (-.1, .1, 2.4), (.1, 0, 3.4)], [.34, .24, .16, .03], 7, (CH, '#40343a'))
    for a, z, L in ((.4, 1.3, 1.1), (2.4, 1.8, 1.0), (4.4, 1.5, .9), (5.6, 2.3, .7), (1.6, 2.6, .6)): m.limb([(0, 0, z), polar(a, L * .5, z + .15), polar(a, L * .8, z + .6), polar(a + .3, L, z + .95)], [.1, .07, .045, .01], 5, '#40343a'); m.orb(polar(a + .3, L, z + .95), .06, E2)
    m.build('t5_b', ao=.8)
    m = Mesh(3)  # torch tree
    m.limb([(0, 0, -.1), (0, 0, 1.4), (0, 0, 2.2)], [.2, .28, .16], 8, (CH, '#7a4a3a')); m.loft([(0, 0, 2.1, .2, .2, CL), (0, 0, 2.5, .55, .55, '#7a4a3a'), (0, 0, 2.6, .4, .4)], 8, CH); m.mat = LUME; [m.limb([polar(i * 1.26, .2, 2.5), polar(i * 1.26, .25, 3.0), polar(i * 1.26 + .5, .05, 3.5)], [.14, .11, .01], 5, (E2, E3)) for i in range(5)]; m.mat = VCOL; m.rosette((0, 0, .1), 7, .7, .14, E1, .8, .7, tip=E2); m.build('t5_c', ao=.8)
    m = Mesh(4)  # basalt palm
    m.limb([(0, 0, -.1), (.3, 0, 1.2), (.4, 0, 2.5)], [.26, .18, .14], 6, (CH, CL)); m.rosette((.4, 0, 2.5), 9, 1.4, .16, '#7a2a28', .6, 1.1, tip=E2, segs=5); m.rosette((.4, 0, 2.55), 6, .8, .12, E1, 1.2, .8, .3, tip=E3); m.build('t5_d', ao=.9)
    m = Mesh(5)  # chimney coral
    for i in range(6): a = i * 1.2; r = .28 * (i > 0) + .15 * (i > 3); h = 2.2 - i * .28; x, y = r * 1.5 * math.cos(a), r * 1.5 * math.sin(a); m.loft([(x, y, 0, .2, .2, CH), (x, y, h * .8, .17, .17, '#8a4a34'), (x, y, h, .24, .24, '#c06a40'), (x, y, h - .1, .14, .14)], 7, '#ff8a2a', wob=.06)
    m.build('t5_e', ao=.8)
    m = Mesh(11); m.limb([(0, 0, -.1), (-.1, 0, 1), (.1, 0, 2.1)], [.32, .24, .16], 7, ('#5a2a1e', '#a85a38')); [m.blob(p, (r, r, r * .6), '#c04a1a', '#ffd860', wob=.2) for p, r in (((.1, 0, 2.6), .8), ((.65, .1, 2.2), .5), ((-.5, 0, 2.2), .5))]; m.build('wood5', ao=.9)
    m = Mesh(20); m.rosette((0, 0, .03), 9, .55, .1, '#5a2228', .9, .8, tip=E2); m.build('p5_1', ao=.3)
    m = Mesh(21); [(m.limb([(0, 0, 0), polar(i * 1.3, .15, .3), polar(i * 1.3, .22, .5 + .06 * i)], [.025, .02, .015], 4, CL), m.orb(polar(i * 1.3, .22, .55 + .06 * i), .07, E3)) for i in range(5)]; m.build('p5_2', ao=.2)
    m = Mesh(22); [m.blob(polar(i * 2.2, .24 * (i > 0), .15), (.24, .22, .2), '#3a1a1c', '#c0502a', sub=1, wob=.3) for i in range(4)]; m.build('p5_3', ao=.4)
    m = Mesh(23); [m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(.2, .4), .025, '#4a2a2a', 1.6, .8, 2, tip='#e08a3a') for i in range(8)]; m.build('p5_4', ao=.1)
    m = Mesh(24); [m.limb([polar(i * 1.6, .1), polar(i * 1.6, .16, .4), polar(i * 1.6, .1, .75)], [.1, .09, .03], 6, ('#4a2a30', '#b0483a')) for i in range(4)]; [m.limb([polar(i * 1.6 + k, .22, .3 + .1 * k), polar(i * 1.6 + k, .36, .34 + .1 * k)], [.02, .003], 3, E3) for i in range(4) for k in range(3)]; m.build('p5_5', ao=.3)
    m = Mesh(25); [m.cap(polar(i * 2.1, .2 * (i > 0), .2 + .1 * i), .16, .1, '#6a4a4a', E2, 7, None, True) or m.limb([polar(i * 2.1, .2 * (i > 0)), polar(i * 2.1, .2 * (i > 0), .2 + .1 * i)], .035, 5, CL) for i in range(4)]; m.build('p5_6', ao=.3)
    m = Mesh(26); m.mat = LUME; [m.quad([(x, y, .02), (x + a, y + b, .02), (x + a + .05, y + b + .03, .02), (x + .04, y + .05, .02)], E2) for x, y, a, b in ((0, 0, .5, .15), (0, 0, -.35, .3), (0, 0, -.1, -.45), (.5, .15, .2, .3))]; m.mat = VCOL; m.build('p5_7', ao=.1)
    m = Mesh(27); m.limb([(0, 0, 0), (.05, 0, .6)], [.04, .03], 5, CL); m.rosette((.05, 0, .55), 8, .3, .1, E1, .5, .4, tip=E3, segs=3); m.orb((.05, 0, .64), .08, E3); m.build('p5_8', ao=.3)
    for i, (nm, r) in enumerate((('r5_1', (.55, .45, .38)), ('r5_2', (.4, .4, .7)), ('r5_3', (1.2, 1.0, .95)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#1e181c', '#6a585a', sub=1 if r[0] < 1 else 2, wob=.36, jit=.12); m.blob((r[0] * .8, .1, .05), [k * .5 for k in r], '#1e181c', '#584a4c', sub=1, wob=.3); m.build(nm)
    m = Mesh(34)  # basalt columns
    for i in range(9): x, y = (i % 3 - 1) * .5 + (i // 3 % 2) * .25, (i // 3 - 1) * .44; h = .5 + m.r.random() * 1.4; m.loft([(x, y, 0, .29, .29), (x, y, h, .28, .28)], 6, '#3c3438', jit=.12)
    m.build('r5_4', ao=.9)
    m = Mesh(40)  # small volcano
    m.loft([(0, 0, -.2, 3.6, 3.6, CH), (0, 0, 1.2, 2.5, 2.5, '#40343a'), (0, 0, 2.6, 1.5, 1.5, CL), (0, 0, 3.4, 1.0, 1.0, '#7a4a3a'), (0, 0, 3.1, .8, .8)], 13, '#ff8a2a', wob=.1); m.mat = LUME; m.loft([(0, 0, 3.05, .8, .8), (0, 0, 3.2, .7, .7)], 11, E3); [m.limb([polar(a, .95, 3.4), polar(a, 1.55, 2.6), polar(a + .15, 2.55, 1.25), polar(a + .1, 3.6, .02)], [.12, .16, .2, .3], 4, (E3, E2)) for a in (-1.2, .6, 2.9)]; m.mat = VCOL; m.build('l5_vent', ao=1.5)
    m = Mesh(41)  # dragon-size burnt spine
    [m.limb([(0, -2.8 + i * .7, 0), (0, -2.7 + i * .7, 1.0 + 1.2 * math.sin(i * .4)), (.1, -2.3 + i * .7, 1.7 + 1.5 * math.sin(i * .4))], [.35, .22, .02], 5, (CH, '#a8887a')) for i in range(9)]; m.build('l5_spines', ao=1)
    m = Mesh(42)  # forge altar
    [m.loft([(0, 0, i * .35, 1.9 - i * .4, 1.9 - i * .4), (0, 0, i * .35 + .35, 1.8 - i * .4, 1.8 - i * .4)], 8, ['#2e262a', '#40343a', '#5a4648'][i]) for i in range(3)]; m.loft([(0, 0, 1.05, .5, .5), (0, 0, 1.5, .75, .75, CL), (0, 0, 1.4, .5, .5)], 8, CH); m.orb((0, 0, 1.75), .45, E2, 2); [(m.box((*polar(a, 1.7)[:2], 1.2), (.3, .3, 2.4), '#40343a', .6), m.orb(polar(a, 1.7, 2.5), .16, E3)) for a in (.78, 2.36, 3.93, 5.5)]; m.build('l5_altar', ao=1)
    m = Mesh(43)  # frozen lava wave
    [m.limb([(-1.5 + i * .5, .6, -.1), (-1.5 + i * .5, .5, 1.2 + .3 * (i % 3)), (-1.5 + i * .5, -.2, 1.9 + .3 * (i % 3)), (-1.5 + i * .5, -.9, 1.5 + .2 * (i % 3))], [.42, .36, .28, .08], 6, (CH, CL)) for i in range(7)]; cracks(m, [(-1 + i * .55, -.0, 1.0, 0, .5) for i in range(4)], .07); m.build('l5_wave', ao=1)
    finish('flora5', root, 6)
