"""Zone 3, Mirefen: toxic swamp. Olive, sulphur yellow, acid green."""
from lowpoly import *
B1, B2 = '#3c3626', '#6e6240'
G1, G2, G3 = '#3f4a1c', '#7a8a2a', '#c6cf4a'
AC, OR = '#b8ff4a', '#e0913a'


def stilt(m, h, n, r, sp, col=(B1, B2)):
    for i in range(n):
        a = i / n * math.tau + m.r.uniform(-.2, .2); m.limb([polar(a, sp, -.25), polar(a, sp * .85, h * .5), polar(a, sp * .3, h * .95), (0, 0, h * 1.05)], [r, r * 1.1, r * 1.3, r * 1.5], 5, col)


def vines(m, pts, col, L=.9):
    for i, (x, y, z) in enumerate(pts): l = L * (.6 + .5 * ((i * .618) % 1)); m.limb([(x, y, z), (x + .04, y, z - l * .5), (x, y + .03, z - l)], [.03, .025, .01], 3, col)


def make(root):
    m = Mesh(1); stilt(m, 1.3, 7, .08, .95); m.limb([(0, 0, 1.2), (.15, 0, 2.2), (0, 0, 3)], [.26, .2, .12], 7, (B1, B2))
    for x, y, z, r in ((0, 0, 3.3, 1.2), (.95, .3, 2.75, .75), (-.95, -.2, 2.7, .8), (.1, .95, 2.8, .7), (0, -.95, 2.85, .7)): m.blob((x, y, z), (r, r, r * .5), G1, G2, wob=.2)
    vines(m, [(1.1 * math.cos(i * .7), 1.1 * math.sin(i * .7), 2.8) for i in range(9)], '#8a9a3a', 1.2); m.build('t3_a', ao=1.4)
    m = Mesh(2)  # drooper
    m.limb([(0, 0, -.1), (-.2, 0, 1.2), (.1, .1, 2.4), (0, 0, 3.4)], [.42, .3, .24, .14], 8, (B1, B2))
    for i in range(16): a = i * .393; k = .9 + .3 * (i % 3); m.limb([(0, 0, 3.3), polar(a, k * .7, 3.75), polar(a, k * 1.2, 3.0), polar(a, k * 1.3, 1.5 + .3 * (i % 3))], [.06, .08, .09, .02], 4, (G2, G3))
    m.build('t3_b', ao=1)
    m = Mesh(3)  # bladder tree
    m.limb([(0, 0, -.1), (.2, 0, 1), (-.1, 0, 2.2), (.2, 0, 3)], [.3, .2, .16, .08], 7, (B1, B2))
    for i, (x, y, z) in enumerate(((.7, .2, 2.2), (-.8, 0, 2.5), (.2, .8, 2.7), (.3, 0, 3.4), (0, -.8, 2.1), (-.5, .5, 1.7))): m.limb([(0, 0, z - .5), (x * .6, y * .6, z), (x, y, z)], [.07, .05, .03], 4, B2); m.blob((x, y, z - .3), (.33, .33, .42), OR, '#f5e07a', sub=2, wob=.04); m.orb((x, y, z - .73), .07, AC)
    m.build('t3_c', ao=.8)
    m = Mesh(4)  # rotten giant
    m.limb([(0, 0, -.1), (.1, 0, 1), (0, .1, 2), (.2, 0, 2.7)], [.6, .45, .42, .5], 9, ('#2f2a20', '#5a5038'), tip='#1a1610')
    for a, z in ((.4, 1.6), (2.6, 1.9), (4.4, 1.3)): m.limb([(0, 0, z), polar(a, .8, z + .5), polar(a + .3, 1.3, z + .4)], [.17, .1, .03], 5, '#4a4230')
    [m.cap((.45 * math.cos(i), .45 * math.sin(i), .5 + i * .25), .25, .12, OR, '#f5e07a', 7) for i in range(7)]; vines(m, [polar(.4, 1, 2.1), polar(2.6, .9, 2.4), polar(4.4, 1, 1.8)], G2, 1); m.build('t3_d', ao=1)
    m = Mesh(5)  # eye stalk reeds tree
    for i in range(7): a = i * .9; h = 2 + .35 * (i % 4); m.limb([polar(a, .2, -.1), polar(a, .3, h * .5), polar(a, .6, h)], [.09, .07, .05], 5, (G1, G2)); m.blob(polar(a, .62, h + .12), (.2, .2, .24), G2, G3, sub=1, wob=0); m.orb(polar(a, .78, h + .15), .08, AC)
    m.build('t3_e', ao=.6)
    m = Mesh(11); stilt(m, .9, 6, .09, .6, ('#6a4a30', '#b08050')); m.limb([(0, 0, .8), (.1, 0, 1.7), (0, 0, 2.3)], [.24, .2, .12], 7, ('#8a6040', '#c09060')); [m.blob((x, y, z), (r, r, r * .6), '#5a7a20', '#c8d850', wob=.2) for x, y, z, r in ((0, 0, 2.6, .85), (.6, .2, 2.2, .5), (-.6, -.1, 2.15, .5))]; m.build('wood3', ao=1.1)

    m = Mesh(20)
    for i in range(10): a = i * 2.4; x, y = .035 * i * math.cos(a), .035 * i * math.sin(a); h = m.r.uniform(.7, 1.2); m.limb([(x, y, -.2), (x + .05, y, h * .6), (x + .1 * math.cos(a), y, h)], [.02, .018, .012], 3, (G1, G2)); i % 2 and m.limb([(x + .09 * math.cos(a), y, h - .15), (x + .1 * math.cos(a), y, h + .08)], .045, 5, '#8a4a28')
    m.build('p3_1', ao=.3)
    m = Mesh(21); m.rosette((0, 0, .02), 8, .5, .14, G1, .5, .9, tip=G2)  # flytrap
    for i in range(3): a = i * 2.1; m.limb([(0, 0, 0), polar(a, .15, .35), polar(a, .3, .5)], [.03, .03, .03], 4, G2); [m.leaf(polar(a, .3, .5), a, .32, .16, '#a03a3a', s, .5, 3, tip='#f08a6a') for s in (.2, 1.2)]
    m.build('p3_2', ao=.4)
    m = Mesh(22); [m.blob(polar(i * 1.9, .2 * (i > 0), .1), (.2, .2, .13), G2, AC, sub=1, wob=.1) for i in range(5)]; m.build('p3_3', ao=.3)
    m = Mesh(23); [m.leaf(polar(i * 2.4, .06 * (i % 3)), i * 2.4, m.r.uniform(.25, .5), .032, '#6a6a28', 1.4, 1.1, 2, tip='#c6c060') for i in range(9)]; m.build('p3_4', ao=.1)
    m = Mesh(24)
    for x, y, r in ((0, 0, .42), (.6, .3, .28), (.05, .65, .32)): [m.quad([(x, y, .02), (x + math.cos(.3 + i * .56) * r, y + math.sin(.3 + i * .56) * r, .035), (x + math.cos(.86 + i * .56) * r, y + math.sin(.86 + i * .56) * r, .035)], G2) for i in range(10)]
    m.rosette((.05, .65, .05), 7, .2, .06, '#e8d070', 1.2, .5, tip='#fff4c0', segs=2); m.build('p3_5', ao=.1)
    m = Mesh(25)  # tentacle clump
    for i in range(6): a = i * 1.05; m.limb([polar(a, .08), polar(a, .2, .4), polar(a + .4, .38, .62), polar(a + 1, .3, .8)], [.07, .055, .035, .012], 5, ('#5a3a5a', '#b07a8a'))
    m.build('p3_6', ao=.4)
    m = Mesh(26); m.rosette((0, 0, .05), 6, 1.0, .3, G1, .7, .9, tip=G3, segs=5); m.limb([(0, 0, 0), (0, 0, .7)], [.05, .03], 5, G2); m.blob((0, 0, .85), (.12, .12, .22), OR, '#f5e07a', sub=1, wob=0); m.build('p3_7', ao=.5)
    m = Mesh(27)
    for i in range(5): a = i * 1.3; m.limb([(0, 0, 0), polar(a, .16, .3 + .05 * i)], [.025, .02], 4, '#d8d0a0'); m.cap(polar(a, .16, .3 + .05 * i), .11, .16, OR, AC, 7, None, True)
    m.build('p3_8', ao=.3)
    for i, (nm, r) in enumerate((('r3_1', (.5, .42, .32)), ('r3_2', (.45, .4, .5)), ('r3_3', (1.2, .95, .85)))):
        m = Mesh(30 + i); m.blob((0, 0, r[2] * .4), r, '#3a382c', '#7a765c', sub=1 if r[0] < 1 else 2, wob=.3, jit=.1); m.blob((r[0] * .1, 0, r[2] * 1.12), (r[0] * .75, r[1] * .7, r[2] * .3), G1, G2, sub=1, wob=.2); m.build(nm)
    m = Mesh(34); [m.limb([polar(a, .2, 0), polar(a, .8, .35), polar(a + .3, 1.3, .1), polar(a + .4, 1.6, -.1)], [.16, .13, .1, .04], 6, (B2, B1)) for a in (0, 1.5, 2.9, 4.4)]; m.limb([(0, 0, -.1), (0, 0, .45)], [.4, .28], 8, B2, tip='#a08a58'); m.build('r3_4', ao=.6)
    m = Mesh(40)  # sunken colossal skull
    m.blob((0, 0, .9), (1.7, 2.1, 1.5), '#8a8460', '#dcd6b0', sub=2, wob=.12); [m.blob((s * .75, -1.55, 1.25), (.5, .35, .45), '#1e2010', '#2c3014', sub=2, wob=.05) for s in (-1, 1)]; [m.orb((s * .75, -1.8, 1.2), .13, AC) for s in (-1, 1)]
    [m.limb([(-.8 + i * .32, -2.1, .55), (-.85 + i * .34, -2.35, -.1)], [.12, .03], 5, '#efe8c4') for i in range(6)]; [m.limb([(s * 1.4, .3, 1.7), (s * 2.3, .2, 2.4), (s * 2.6, -.6, 3.0)], [.32, .22, .03], 6, ('#8a8460', '#dcd6b0')) for s in (-1, 1)]; vines(m, [(s * 2.2, .2, 2.3) for s in (-1, 1)], G2); m.build('l3_skull', ao=1.6)
    m = Mesh(41)  # stilt hut
    for x in (-1, 1):
        for y in (-1, 1): m.limb([(x * 1.1, y * 1.0, -.4), (x * 1.0, y * .9, 1.5)], .09, 6, B2)
    for i in range(8): m.box((-1.22 + i * .35, 0, 1.5), (.32, 2.5, .09), ['#8a7450', '#7a6644', '#94805a'][i % 3])
    m.loft([(0, .1, 1.55, .95, .9, '#a08a58'), (0, .1, 2.5, 1.0, .95)], 9, '#b09a68'); m.loft([(0, .1, 2.35, 1.5, 1.45, G1), (0, .1, 2.9, 1.0, .95, G2), (0, .1, 3.7, .08, .08)], 9, '#8a8a40', wob=.08); m.box((0, -.82, 1.95), (.6, .12, .8), '#2a2418'); [m.orb((s * .9, -1.15, 2.2), .1, '#ffd070') for s in (-1, 1)]
    for i in range(5): m.box((0, -1.4 - i * .16, 1.35 - i * .32), (.7, .16, .06), '#7a6644')
    m.build('l3_hut', ao=1.2)
    m = Mesh(42)  # tar geyser pool
    m.loft([(0, 0, 0, 1.6, 1.6, B1), (0, 0, .35, 1.35, 1.35, '#5a5038'), (0, 0, .3, 1.15, 1.15)], 12, '#14120e', wob=.1); [m.blob((x, y, .32), r, '#14120e', '#3a3a2a', sub=1, wob=0) for x, y, r in ((.4, .2, .28), (-.4, -.3, .35), (.1, .6, .18))]; m.build('l3_tar', ao=.6)
    m = Mesh(43)  # idol
    m.box((0, 0, .3), (1.4, 1.2, .6), '#5c5a48', .9); m.loft([(0, 0, .6, .55, .5), (0, 0, 1.5, .5, .42), (0, 0, 1.7, .7, .6), (0, 0, 2.6, .55, .5), (0, 0, 2.8, .3, .3)], 8, '#74725a'); [m.orb((s * .25, -.56, 2.15), .12, AC) for s in (-1, 1)]; m.box((0, -.5, 1.8), (.6, .15, .1), '#2a2a20'); m.blob((0, 0, 2.8), (.5, .45, .2), G1, G2, sub=1); m.build('l3_idol', ao=1)
    finish('flora3', root, 6)
