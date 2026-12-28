"""Zone 7, the Elder Canopy: gold leaf, ivory ruins, cyan precursor light."""
from lowpoly import *
IV, ID = '#efe6d0', '#a89a80'
G1, G2, G3 = '#8a6a1c', '#dba82e', '#ffe88a'
CY = '#6af4ff'
MO, ML = '#3a6a4a', '#8ab860'


def make(root):
    m = Mesh(1); m.limb([(0, 0, -.1), (.2, 0, 1.2), (-.1, 0, 2.4), (.1, 0, 3.6)], [.5, .34, .27, .16], 9, (ID, IV)); [m.limb([polar(a, .2, .4), polar(a, .7, .1), polar(a + .2, 1.1, -.05)], [.24, .15, .03], 5, ID) for a in (0, 1.3, 2.5, 3.8, 5)]
    for x, y, z, r in ((.1, 0, 4.2, 1.35), (1.15, .3, 3.4, .85), (-1.1, .1, 3.5, .9), (.1, 1.1, 3.6, .8), (.1, -1.1, 3.4, .8)): m.limb([(0, 0, 2.4), (x * .6, y * .6, z - .4), (x, y, z)], [.15, .1, .06], 5, IV); m.blob((x, y, z), (r, r, r * .6), G1, G3, wob=.2)
    m.build('t7_a', ao=1.4)
    m = Mesh(2)  # ginkgo fans
    m.limb([(0, 0, -.1), (-.15, 0, 1.2), (.1, 0, 2.6)], [.26, .18, .1], 7, (ID, IV)); [(m.limb([(0, 0, 1.0 + i * .17), polar(i * 2.4, .7, 1.5 + i * .2)], [.06, .03], 4, IV), m.leaf(polar(i * 2.4, .6, 1.45 + i * .2), i * 2.4, .85, .42, G2, .5, .6, 3, .2, tip=G3)) for i in range(10)]; m.build('t7_b', ao=.8)
    m = Mesh(3)  # halo tree
    m.limb([(0, 0, -.1), (0, 0, 1.6), (0, 0, 2.6)], [.3, .16, .1], 8, (ID, IV)); R = 1.0; m.limb([(math.cos(i * .52) * R, 0, 3.4 + math.sin(i * .52) * R) for i in range(13)], .1, 6, G2); [m.leaf((math.cos(i * .52) * R, 0, 3.4 + math.sin(i * .52) * R), 1.57 * (1 if i % 2 else -1), .5, .14, G2, .5, .6, 3, tip=G3) for i in range(12)]; m.orb((0, 0, 3.4), .3, CY, 2); m.build('t7_c', ao=.6)
    m = Mesh(4)  # weeping gold
    m.limb([(0, 0, -.1), (.2, 0, 1.5), (0, 0, 3)], [.36, .24, .14], 8, (ID, IV)); [m.limb([(0, 0, 2.9), polar(i * .45, .9, 3.4), polar(i * .45, 1.4, 2.6), polar(i * .45, 1.45, 1.2 + .3 * (i % 3))], [.05, .07, .08, .015], 4, (G1, G3)) for i in range(14)]; m.build('t7_d', ao=1)
    m = Mesh(5)  # jade pagoda plant
    m.limb([(0, 0, -.1), (0, 0, 2.6)], [.2, .1], 6, MO); [m.rosette((0, 0, .4 + i * .55), 7, 1.1 - i * .2, .24, MO, .5, .7, i * .4, tip=ML) for i in range(5)]; m.orb((0, 0, 2.8), .14, CY); m.build('t7_e', ao=.8)
    m = Mesh(11); m.limb([(0, 0, -.1), (.1, 0, 1.2), (0, 0, 2.4)], [.36, .28, .18], 8, ('#9a6a1a', '#ffd050')); [m.blob(p, (r, r, r * .6), '#6a8a30', '#e8f08a', wob=.2) for p, r in (((0, 0, 2.9), .95), ((.7, 0, 2.4), .55), ((-.65, .1, 2.5), .55))]; m.build('wood7', ao=1)
    m = Mesh(20); m.rosette((0, 0, .03), 10, .65, .13, MO, 1, .9, tip=G2); m.build('p7_1', ao=.3)
    m = Mesh(21); [(m.limb([(0, 0, 0), polar(i * 1.6, .16, .5 + .1 * i)], [.025, .015], 4, MO), m.rosette(polar(i * 1.6, .16, .5 + .1 * i), 6, .2, .07, IV, .8, .5, tip='#ffffff', segs=2), m.orb(polar(i * 1.6, .16, .55 + .1 * i), .04, CY)) for i in range(4)]; m.build('p7_2', ao=.2)
    m = Mesh(22); [m.blob(polar(i * 2.2, .28 * (i > 0), .18), (.3, .28, .24), G1, G3, sub=1, wob=.22) for i in range(4)]; m.build('p7_3', ao=.4)
    m = Mesh(23); [m.leaf(polar(i * 2.4, .05 * (i % 3)), i * 2.4, m.r.uniform(.25, .45), .03, '#6a8a3a', 1.6, .8, 2, tip='#f0d870') for i in range(8)]; m.build('p7_4', ao=.1)
    m = Mesh(24); [m.leaf(polar(i * 1.26, .1, .1), i * 1.26, .8, .34, MO, .8, .8, 4, .15, tip=ML) for i in range(5)]; m.build('p7_5', ao=.4)
    m = Mesh(25); m.box((0, 0, .08), (.6, .5, .2), ID); m.at(.35, .3, .06, rz=.6, ry=.2); m.box((0, 0, 0), (.4, .3, .18), IV); m.at(); m.blob((-.1, 0, .2), (.2, .18, .08), MO, ML, sub=1); m.build('p7_6', ao=.3)
    m = Mesh(26); m.limb([(0, 0, 0), (.1, 0, .4), (0, 0, .8), (.12, 0, .95)], [.03, .025, .02, .015], 4, G1); [m.orb((.12, 0, .9 - .12 * i), .05 - .006 * i, CY) for i in range(3)]; m.rosette((0, 0, .02), 5, .3, .08, MO, .8, .8, tip=ML); m.build('p7_7', ao=.2)
    m = Mesh(27); [m.quad([(x, y, .015), (x + .1, y - .06, .03), (x + .2, y, .015), (x + .1, y + .07, .03)], c) for x, y, c in ((0, 0, G2), (-.25, .15, G3), (.1, -.25, G2), (.22, .18, G3), (-.15, -.2, '#e88a3a'))]; m.build('p7_8', ao=.05)
    for i, (nm, r) in enumerate((('r7_1', (.55, .45, .38)), ('r7_2', (.42, .4, .65)), ('r7_3', (1.2, 1.0, .9)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#8a7e68', '#e0d4b8', sub=1 if r[0] < 1 else 2, wob=.3, jit=.08); m.blob((0, 0, r[2] * 1.12), (r[0] * .7, r[1] * .7, r[2] * .28), MO, ML, sub=1, wob=.2); m.build(nm)
    m = Mesh(34)  # broken column
    m.loft([(0, 0, 0, .5, .5, ID), (0, 0, .2, .5, .5), (0, 0, .22, .36, .36), (0, 0, 1.7, .32, .32), (.08, 0, 1.95, .2, .24)], 8, IV); m.at(1.0, .3, .3, ry=1.5, rz=.5); m.loft([(0, 0, -.6, .34, .34), (0, 0, .7, .32, .32)], 8, IV); m.at(); m.leaf((.3, 0, 1.5), .3, .7, .15, MO, .3, 1.4, tip=ML); m.build('r7_4', ao=.8)
    m = Mesh(40)  # the Spire
    m.loft([(0, 0, 0, 3.4, 3.4, ID), (0, 0, .5, 3.3, 3.3, IV), (0, 0, .5, 2.6, 2.6, ID), (0, 0, 1.0, 2.5, 2.5, IV), (0, 0, 1.0, 1.7, 1.7, ID), (0, 0, 5, 1.2, 1.2, IV), (0, 0, 9, .8, .8, IV), (0, 0, 12, .25, .25)], 8, IV); m.mat = LUME; [m.box((*polar(i * .785, 1.62 - .0)[:2], 2.6), (.1, .1, 2.6), CY) for i in range(8)]; m.mat = METAL; [m.loft([(0, 0, z, r, r), (0, 0, z + .3, r, r)], 8, G2) for z, r in ((5, 1.4), (9, 1.0))]; m.mat = VCOL; m.orb((0, 0, 12.7), .6, CY, 2); m.build('l7_spire', ao=2)
    m = Mesh(41)  # temple gate
    for x in (-1.9, 1.9): m.box((x, 0, 1.7), (.9, .9, 3.4), IV, .85); m.box((x, 0, .2), (1.2, 1.2, .4), ID); m.mat = LUME; m.box((x, -.46, 1.8), (.12, .06, 1.8), CY); m.mat = VCOL
    m.box((0, 0, 3.7), (5.2, 1.1, .6), IV); m.box((0, 0, 4.2), (3.6, .9, .4), ID); m.mat = METAL; m.box((0, -.56, 3.7), (1.0, .08, .4), G2); m.mat = VCOL; m.leaf((-1.5, -.5, 4), 4.3, 1.2, .2, MO, .2, 1.5, tip=ML); m.build('l7_gate', ao=1.3)
    m = Mesh(42)  # seated precursor statue
    m.box((0, 0, .4), (2, 1.8, .8), ID); m.loft([(0, 0, .8, .8, .7), (0, 0, 1.4, .75, .6), (0, 0, 2.4, .6, .45), (0, 0, 2.8, .25, .22)], 8, IV); m.loft([(0, 0, 2.8, .2, .2), (0, 0, 3.2, .45, .4), (0, .1, 3.8, .35, .5), (0, .3, 4.2, .1, .15)], 8, IV); [m.orb((s * .2, -.36, 3.25), .09, CY) for s in (-1, 1)]; [m.limb([(s * .65, 0, 2.3), (s * .85, -.4, 1.6), (s * .2, -.75, 1.5)], [.2, .17, .13], 6, IV) for s in (-1, 1)]; m.orb((0, -.85, 1.65), .22, CY); m.build('l7_statue', ao=1)
    m = Mesh(43)  # floating rings
    m.loft([(0, 0, 0, 1.2, 1.2, ID), (0, 0, .4, 1.0, 1.0)], 8, IV); m.mat = METAL; [m.limb([(math.cos(i * .524) * R, math.sin(i * .524) * R * math.cos(tl), z + math.sin(i * .524) * R * math.sin(tl)) for i in range(13)], .07, 5, G2) for R, z, tl in ((1.0, 2.0, .3), (.75, 2.0, 1.2), (.5, 2.0, 2.2))]; m.mat = VCOL; m.orb((0, 0, 2), .2, CY, 2); m.build('l7_orrery', ao=.6)
    finish('flora7', root, 6)
