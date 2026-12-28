"""Zone 6, Frostveil Expanse: ice ferns, lilac feathers, aurora light."""
from lowpoly import *
S1, S2, S3 = '#5a8ab8', '#a4d0ea', '#f0faff'
L1, L2 = '#6a60a8', '#c8b8f0'
BK, BL = '#54506a', '#a8a4bc'
AU = '#8affe0'


def ice(m, c, n, L, r, col='#9ad8f8', lean=.5):
    m.mat = GEM
    for i in range(n): a = i * 2.4; k = 0 if i == 0 else lean; m.crystal((c[0] + math.cos(a) * r * 1.5 * k, c[1] + math.sin(a) * r * 1.5 * k, c[2]), (math.cos(a) * k, math.sin(a) * k, 1), L * (1 - .5 * k * ((i * .618) % 1 + .5)), r, col, S3, 5)
    m.mat = VCOL


def make(root):
    m = Mesh(1); m.limb([(0, 0, -.1), (0, 0, 1.5)], [.2, .12], 6, (BK, BL))  # snow spruce, alien tiers
    for i in range(5): t = i / 4; r = 1.15 - .85 * t; z = .7 + 2.4 * t; m.loft([(0, 0, z - .12, r * .9, r * .9, '#3a6a88'), (0, 0, z, r, r, S1), (0, 0, z + .3, r * .55, r * .55, S3), (0, 0, z + .62, .05, .05)], 8, S3, phase=i * .5, wob=.12)
    m.build('t6_a', ao=.9)
    m = Mesh(2)  # feather tree
    m.limb([(0, 0, -.1), (.1, 0, 1.4), (-.05, 0, 2.6)], [.24, .16, .1], 7, (BK, BL)); [m.leaf(polar(i * 2.4, .05, 1.4 + i * .1), i * 2.4, 1.3 - i * .05, .2, L1, 1.1, 1.0, 5, tip=L2) for i in range(13)]; m.build('t6_b', ao=.9)
    m = Mesh(3)  # bare ice tree
    m.limb([(0, 0, -.1), (0, 0, 1.1), (.1, 0, 2)], [.26, .18, .12], 6, (S1, S2))
    for i in range(8): a = i * 2.4; z = 1.0 + i * .13; p = polar(a, .7, z + .7); m.limb([(0, 0, z), polar(a, .35, z + .25), p], [.08, .06, .04], 5, S2); ice(m, p, 3, .7, .07)
    m.build('t6_c', ao=.6)
    m = Mesh(4)  # snow puff
    m.limb([(0, 0, -.1), (-.1, 0, 1), (.1, 0, 2.2)], [.28, .2, .14], 7, (BK, BL)); [m.blob(p, (r, r, r * .7), L2, '#ffffff', wob=.12) for p, r in (((.1, 0, 2.8), .95), ((.8, .2, 2.2), .55), ((-.7, .1, 2.25), .6), ((.1, -.8, 2.3), .5), ((0, .8, 2.4), .55))]; m.build('t6_d', ao=1.1)
    m = Mesh(5)  # spiral icicle willow
    pts = [(math.cos(i * .7) * (.1 + .05 * i), math.sin(i * .7) * (.1 + .05 * i), -.1 + i * .38) for i in range(9)]; m.limb(pts, [.24 - i * .02 for i in range(9)], 6, (BK, S2)); [m.limb([pts[i], (pts[i][0] * 2.4, pts[i][1] * 2.4, pts[i][2] + .3), (pts[i][0] * 3, pts[i][1] * 3, pts[i][2] - .7)], [.05, .06, .008], 4, (S2, S3)) for i in range(3, 9)]; m.orb((*pts[8][:2], pts[8][2] + .1), .13, AU); m.build('t6_e', ao=.6)
    m = Mesh(11); m.limb([(0, 0, -.1), (.08, 0, 1.2), (0, 0, 2.3)], [.27, .2, .12], 7, ('#b8a890', '#f4ecd8')); [m.box((*polar(i * 2.4, .2)[:2], .3 + i * .22), (.12, .12, .05), '#6a5a58') for i in range(8)]; [m.blob(p, (r, r, r * .7), '#58a8a0', '#d0f8e8', wob=.18) for p, r in (((0, 0, 2.7), .75), ((.5, .1, 2.2), .45), ((-.5, 0, 2.3), .45))]; m.build('wood6', ao=.9)
    m = Mesh(20); m.rosette((0, 0, .03), 9, .6, .1, S1, 1.0, .9, tip=S3); m.build('p6_1', ao=.3)
    m = Mesh(21); ice(m, (0, 0, 0), 5, .6, .07); m.build('p6_2', ao=.4)
    m = Mesh(22); [m.blob(polar(i * 2.2, .28 * (i > 0), .1), (.32, .3, .17), S2, '#ffffff', sub=1, wob=.12) for i in range(4)]; m.build('p6_3', ao=.4)
    m = Mesh(23); [m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(.2, .36), .025, '#7a9ac0', 1.6, .7, 2, tip='#ffffff') for i in range(8)]; m.build('p6_4', ao=.1)
    m = Mesh(24); [(m.limb([(0, 0, 0), polar(i * 1.3, .12, .3), polar(i * 1.3, .26, .4 + .05 * i)], [.022, .018, .012], 4, S1), m.loft([(*polar(i * 1.3, .26)[:2], .3 + .05 * i, .11, .11), (*polar(i * 1.3, .26)[:2], .42 + .05 * i, .06, .06), (*polar(i * 1.3, .26)[:2], .45 + .05 * i, .02, .02)], 6, L2)) for i in range(5)]; m.build('p6_5', ao=.2)
    m = Mesh(25); m.rosette((0, 0, .05), 6, .45, .16, L1, .7, .5, tip='#ffffff', segs=3); m.rosette((0, 0, .1), 5, .28, .1, L2, 1.1, .4, .4, tip='#ffffff', segs=3); m.orb((0, 0, .2), .06, AU); m.build('p6_6', ao=.3)
    m = Mesh(26); [m.limb([polar(i * 2.4, .07 * i ** .5), polar(i * 2.4, .1 * i ** .5, .5 + .06 * (i % 4))], [.02, .015], 3, BL) for i in range(7)]; [m.blob(polar(i * 2.4, .1 * i ** .5, .56 + .06 * (i % 4)), (.06, .06, .09), S3, '#ffffff', sub=1, wob=0) for i in range(7)]; m.build('p6_7', ao=.2)
    m = Mesh(27); [m.orb(polar(i * 2.4, .1 * i ** .7, .05), .04 + .01 * (i % 3), [AU, '#c0a8ff'][i % 2]) for i in range(6)]; m.build('p6_8', ao=.1)
    for i, (nm, r) in enumerate((('r6_1', (.55, .45, .38)), ('r6_2', (.42, .4, .7)), ('r6_3', (1.2, 1.0, .95)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#4a5068', '#8a94b0', sub=1 if r[0] < 1 else 2, wob=.34, jit=.1); m.blob((0, 0, r[2] * 1.08), (r[0] * .85, r[1] * .85, r[2] * .35), S2, '#ffffff', sub=1, wob=.2); m.blob((r[0] * .8, .1, .05), [k * .5 for k in r], '#4a5068', '#a8b4cc', sub=1, wob=.3); m.build(nm)
    m = Mesh(34); ice(m, (0, 0, 0), 7, 2.0, .26, '#7ac4f0', .6); m.build('r6_4', ao=1)
    m = Mesh(40)  # frozen beast in ice
    m.mat = GEM; m.blob((0, 0, 1.3), (2.1, 1.6, 1.7), '#6ab0e0', '#e0f6ff', sub=2, wob=.22); m.mat = VCOL; [m.limb([(s * .5, -1.2, 1.9), (s * 1.0, -2.0, 2.3), (s * .8, -2.7, 1.9), (s * .5, -2.9, 1.5)], [.26, .22, .14, .02], 6, ('#c8b898', '#fff4e0')) for s in (-1, 1)]; m.blob((0, -1.55, 1.5), (.6, .5, .6), '#5a4a58', '#8a7488', sub=1); [m.orb((s * .28, -2.0, 1.65), .09, AU) for s in (-1, 1)]; m.build('l6_beast', ao=1.2)
    m = Mesh(41); m.mat = GEM; m.limb([(-2.3, 0, -.2), (-2, 0, 1.5), (-1, 0, 2.8), (.4, 0, 3.1), (1.7, 0, 2.3), (2.2, 0, 1), (2.3, 0, -.2)], [.75, .55, .45, .4, .45, .55, .8], 7, ['#6ab0e0', '#8ac8f0', '#c0e8fa', '#ffffff', '#c0e8fa', '#8ac8f0', '#6ab0e0'], .1); [m.crystal((-1.5 + i * .5, 0, 2.75 - abs(i - 3) * .2), (0, 0, -1), .5 + .3 * (i % 3), .09, S2, S3, 5) for i in range(7)]; m.build('l6_arch', ao=1.2)
    m = Mesh(42)  # aurora pylon
    m.blob((0, 0, 0), (1, .9, .5), S1, '#ffffff', sub=1); m.loft([(0, 0, .2, .45, .45, BK), (0, 0, 2.4, .25, .25, BL), (0, 0, 2.6, .4, .4)], 6, BL); m.orb((0, 0, 3.2), .38, AU, 2); m.mat = LUME; [m.box((*polar(i * 2.09 + .5, .38)[:2], 1.2), (.06, .06, 1.2), AU) for i in range(3)]; m.mat = VCOL; m.build('l6_pylon', ao=.8)
    m = Mesh(43)  # igloo den
    m.loft([(0, 0, 0, 1.7, 1.6, S1), (0, 0, .7, 1.6, 1.5, S2), (0, 0, 1.35, 1.1, 1.05, S3), (0, 0, 1.7, .3, .3)], 11, '#ffffff', wob=.03); m.loft([(0, -1.6, 0, .6, .6, S2), (0, -1.6, .75, .5, .55, S3), (0, -1.6, 1.0, .2, .5)], 8, '#ffffff'); m.box((0, -2.16, .35), (.6, .1, .65), '#1e2838'); m.build('l6_den', ao=1)
    finish('flora6', root, 6)
