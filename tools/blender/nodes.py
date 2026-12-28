"""Things you gather from, buildings, zone gates, the wreck, and the new ship piece by piece."""
from lowpoly import *
ROCK = [('#565b66', '#98a09a'), ('#2e2a48', '#6c6690'), ('#3a382c', '#7a765c'), ('#5e3c50', '#c08a8e'), ('#1e181c', '#6a585a'), ('#4a5068', '#a8b4cc'), ('#8a7e68', '#e0d4b8')]
ORE = ['#e08a4a', '#7af0ff', '#b05a2a', '#dfe8f4', '#ff6a2a', '#7ac8ff', '#ffd24a']
MIN = ['#3a3c48', '#b8a0ff', '#1c1a16', '#ff7ac0', '#ffe04a', '#c8fff0', '#5a2ab0']
STEM = ['#3a7a50', '#4a2f86', '#5a6a20', '#4a7a72', '#3a1a1c', '#5a8ab8', '#3a6a4a']
FIB = ['#e8f0b0', '#f0b8ff', '#b04a5a', '#d0f0f0', '#ff8a3a', '#b8d8ff', '#ffe88a']
CROP = ['#ffc83a', '#e8d0f0', '#8a3aa0', '#6ad8a0', '#ff4a2a', '#a8f0ff', '#ffb03a']
HULL, HD, OR = '#dfe0e4', '#8a8e9a', '#e88a3a'


def nodes(z):
    lo, hi = ROCK[z]; k = z + 1
    m = Mesh(50 + z); m.blob((0, 0, .25), (.62, .55, .5), lo, hi, sub=2, wob=.28, jit=.1); m.blob((.5, .2, .1), (.3, .28, .25), lo, hi, sub=1, wob=.3); m.mat = GEM if z != 0 else METAL
    for i in range(8): a = i * 2.4; el = .35 + .13 * (i % 5); p = (math.cos(a) * .52 * math.cos(el * .6), math.sin(a) * .46 * math.cos(el * .6), .2 + el * .55); m.blob(p, (.13, .13, .12), shade(ORE[z], .8), ORE[z], sub=1, wob=.35, jit=.15)
    m.mat = VCOL; m.build(f'ore{k}', ao=.6)
    m = Mesh(60 + z)
    if z == 0: [m.blob((x, y, .08), (r, r * .8, r * .7), '#2a2c38', '#6a6e80', sub=1, wob=.4, jit=.2) for x, y, r in ((0, 0, .26), (.35, .15, .18), (-.3, .2, .2), (.1, -.32, .16), (-.25, -.2, .14))]
    elif z == 2: m.blob((0, 0, .08), (.6, .5, .22), '#14120e', '#3a3426', sub=2, wob=.2); [m.box((x, y, .25), (.24, .16, .12), '#2a2418') for x, y in ((-.15, 0), (.2, .12), (.05, -.2))]
    elif z == 4: m.blob((0, 0, .1), (.5, .45, .25), lo, hi, sub=1, wob=.3); [m.blob((x, y, .3), r, '#c0a020', '#fff06a', sub=1, wob=.3) for x, y, r in ((0, 0, .2), (.28, .1, .15), (-.25, .14, .16), (.05, -.28, .14))]
    else:
        m.blob((0, 0, .08), (.55, .5, .25), lo, hi, sub=1, wob=.3); m.mat = LUME if z in (1, 5) else GEM
        for i in range(6): a = i * 2.4; t = 0 if i == 0 else .55; m.crystal((math.cos(a) * .25 * (i > 0), math.sin(a) * .22 * (i > 0), .15), (math.cos(a) * t, math.sin(a) * t, 1), .85 - .1 * i, .12, MIN[z], mix(MIN[z], '#ffffff', .5))
        m.mat = VCOL
    m.build(f'min{k}', ao=.4)
    m = Mesh(65 + z); [m.blob((x, y, .05), (r, r * .8, r * .55), lo, shade(hi, .85), sub=1, wob=.35, jit=.12) for x, y, r in ((0, 0, .34), (.4, .15, .2), (-.32, .2, .22), (.1, -.35, .18))]; m.build(f'spent{k}', ao=.4)
    # fibre plant: tall tufts with a bright plume, always readable
    m = Mesh(70 + z)
    for i in range(9): a = i * 2.4; r = .09 * i ** .5; h = .75 + .2 * ((i * .618) % 1); m.limb([polar(a, r), polar(a, r * 1.4, h * .5), polar(a, r * 2.1, h)], [.025, .02, .015], 4, STEM[z]); m.limb([polar(a, r * 2.0, h - .12), polar(a, r * 2.3, h + .05), polar(a, r * 2.9, h + .22)], [.03, .055, .006], 5, FIB[z])
    m.rosette((0, 0, .02), 8, .45, .06, STEM[z], .8, .9, tip=mix(STEM[z], FIB[z], .5), segs=3); m.build(f'fib{k}', ao=.3)
    # food plant: leaves round a few big fruits
    m = Mesh(80 + z); m.rosette((0, 0, .03), 9, .7, .15, STEM[z], .7, .8, tip=mix(STEM[z], '#c8f0a0', .4)); f, d = CROP[z], shade(CROP[z], .7)
    if z == 0: m.limb([(0, 0, 0), (0, 0, .6)], .035, 5, STEM[z]); m.rosette((0, 0, .6), 10, .28, .07, '#ffe88a', .4, .4, tip='#fff4c0', segs=2); m.blob((0, 0, .66), (.17, .17, .12), d, f, sub=1, wob=.04)
    elif z == 1: [(m.limb([polar(i * 2.1, .2), polar(i * 2.1, .2, .2)], .06, 6, '#f0e8f0'), m.blob(polar(i * 2.1, .2, .32), .17, d, f, sub=2, wob=.03)) for i in range(3)]
    elif z == 3: [m.blob(polar(i * 2.1, .28, .17), (.22, .22, .19), '#3a8a6a', f, sub=2, wob=.08) for i in range(3)]
    else: [(m.limb([(0, 0, .1), polar(i * 1.26, .15, .4), polar(i * 1.26, .3, .42)], [.03, .02, .015], 4, STEM[z]), m.blob(polar(i * 1.26, .31, .33), .105, d, f, sub=1, wob=.02)) for i in range(5)]
    m.build(f'crop{k}', ao=.4)
    m = Mesh(90 + z); m.rosette((0, 0, .01), 6, .28, .05, STEM[z], .8, .9, tip=mix(STEM[z], '#c8f0a0', .3), segs=2); m.build(f'sprout{k}', ao=.1)
    wc = ['#b0805a', '#efe0b8', '#b08050', '#e0a878', '#a85a38', '#f4ecd8', '#ffd050'][z]
    m = Mesh(95 + z); m.limb([(0, 0, -.1), (0, 0, .35)], [.32, .26], 8, shade(wc, .6), tip=wc); m.build(f'stump{k}', ao=.4)
    # salvage: human wreckage in the first three zones, precursor machines after
    m = Mesh(100 + z)
    if z < 3:
        m.at(0, 0, .1, rz=.3 * z, ry=.25); m.box((0, 0, .1), (.9, .6, .3), HULL, .9); m.box((.1, 0, .28), (.5, .4, .06), HD); m.box((-.2, -.31, .12), (.3, .03, .16), OR); m.at(); m.mat = METAL; m.limb([(.3, .2, .2), (.5, .3, .6), (.75, .2, .7)], [.04, .035, .03], 5, '#5a5e6a'); m.limb([(-.3, .1, .3), (-.4, .3, .55), (-.6, .3, .4)], [.025, .02, .02], 4, '#c0503a'); m.mat = VCOL; m.orb((.12, -.05, .4), .05, '#ff5a4a')
    else:
        m.at(rz=z, rx=.2); m.loft([(0, 0, 0, .5, .5, '#a89a80'), (0, 0, .3, .45, .45, '#efe6d0'), (0, 0, .35, .3, .3)], 8, '#4a5a6a'); m.mat = METAL; m.limb([(math.cos(i * .785) * .32, math.sin(i * .785) * .32, .42) for i in range(9)], .05, 5, '#dba82e'); m.mat = VCOL; m.at(); m.orb((0, -.05, .42), .14, '#6af4ff'); m.box((.55, .2, .08), (.3, .2, .16), '#efe6d0')
    m.build(f'salv{k}', ao=.5)
    # specimen: a pulsing pod to scan
    c = FIB[z]; m = Mesh(110 + z); m.rosette((0, 0, .03), 6, .5, .16, shade(STEM[z], 1.2), .35, .5, tip=c, segs=3); m.limb([(0, 0, 0), (.04, 0, .35), (0, 0, .55)], [.08, .05, .07], 6, STEM[z])
    m.blob((0, 0, .78), (.24, .24, .3), shade(c, .55), c, sub=2, wob=.05); [m.orb(polar(i * 1.26, .23, .74 + .08 * (i % 2)), .05, '#ffffff') for i in range(5)]; m.build(f'spec{k}', ao=.3)


def gates():
    # 1 thorn wall, 2 spore wall, 3 broken bridge, 4 heat vent, 5 ice wall, 6 precursor seal. Each spans 9 tiles along X.
    def posts(m, lo, hi): [m.blob((s * 5.2, 0, .8), (1.0, 1.1, 1.7), lo, hi, sub=2, wob=.3) for s in (-1, 1)]
    m = Mesh(1); posts(m, *ROCK[0])
    for i in range(9): x = -4 + i; m.limb([(x, .3, -.2), (x + .5, -.2, 1.0), (x - .3, .2, 2.0), (x + .4, 0, 2.7)], [.25, .2, .16, .04], 6, ('#4a2038', '#a83a6a')); [m.limb([(x + .3 * math.cos(k * 2), -.1, .4 + k * .35), (x + .7 * math.cos(k * 2), -.5, .55 + k * .35)], [.07, .004], 4, '#f0c0a0') for k in range(6)]
    m.build('gate1', ao=1); m = Mesh(1); posts(m, *ROCK[0]); [m.limb([(s * 4, 0, -.1), (s * 3.9, .1, .4)], [.2, .16], 6, '#4a2038', tip='#e08aa0') for s in (-1, 1)]; m.build('gate1o', ao=1)
    m = Mesh(2); posts(m, *ROCK[1]); [(m.limb([(-3.6 + i * 1.2, 0, 0), (-3.6 + i * 1.2, 0, 1.1)], [.2, .15], 7, '#cdb8d8'), m.cap((-3.6 + i * 1.2, 0, 1.1), .75, .7, '#8a9a3a', '#d8ff6a', 9, '#e8ff9a', True), [m.orb((-3.6 + i * 1.2 + .4 * math.cos(k * 2.4 + i), .4 * math.sin(k * 2.4), 1.8 + k * .3), .16, '#c8f05a') for k in range(4)]) for i in range(7)]; m.build('gate2', ao=1)
    m = Mesh(2); posts(m, *ROCK[1]); m.build('gate2o', ao=1)
    m = Mesh(3); posts(m, *ROCK[2]); [m.limb([(x, 0, -.3), (x, 0, 1.4)], .14, 6, '#6e6240') for x in (-3.6, 3.6)]; [m.box((-3 + i * .4, 0, .18 + .06 * (i % 2)), (.34, 1.6, .08), '#7a6644') for i in (0, 1, 2, 13, 14, 15)]; m.blob((0, 0, -.05), (2.2, 1.2, .2), '#14120e', '#3a3a2a', sub=2, wob=.1); m.build('gate3', ao=1)
    m = Mesh(3); posts(m, *ROCK[2]); [m.limb([(x, y, -.3), (x, y, 1.2)], .12, 6, '#6e6240') for x in (-3.6, 3.6) for y in (-1, 1)]; m.build('gate3o', ao=1)
    m = Mesh(4); posts(m, *ROCK[4]); m.mat = LUME; [m.limb([(-4 + i * .8, .1 * (-1) ** i, 0), (-3.9 + i * .8, 0, .9), (-4.1 + i * .8, 0, 1.6 + .5 * (i % 3))], [.35, .25, .01], 6, ('#f05a1e', '#ffc04a')) for i in range(11)]; m.mat = VCOL; m.build('gate4', ao=1)
    m = Mesh(4); posts(m, *ROCK[4]); [m.box((x, 0, .1), (.8, 1.2, .3), '#5a4648', .8) for x in (-3.6, 3.6)]; m.build('gate4o', ao=1)
    m = Mesh(5); posts(m, *ROCK[5]); m.mat = GEM; [m.crystal((-4 + i * .75, .2 * (-1) ** i, -.1), (.15 * math.sin(i * 2), .1, 1), 2.4 + .9 * ((i * .618) % 1), .5, '#8ad0f8', '#f0fbff', 5) for i in range(12)]; m.mat = VCOL; m.build('gate5', ao=1)
    m = Mesh(5); posts(m, *ROCK[5]); m.mat = GEM; [m.crystal((s * 3.9, 0, -.1), (0, 0, 1), .7, .4, '#8ad0f8', '#f0fbff', 5) for s in (-1, 1)]; m.mat = VCOL; m.build('gate5o', ao=1)
    for nm in ('gate6', 'gate6o'):
        m = Mesh(6)
        for s in (-1, 1): m.box((s * 4.8, 0, 2), (1.3, 1.3, 4), '#efe6d0', .8); m.box((s * 4.8, 0, .3), (1.7, 1.7, .6), '#a89a80'); m.mat = LUME; m.box((s * 4.8, -.66, 2.2), (.2, .06, 2), '#6af4ff'); m.mat = VCOL; m.orb((s * 4.8, 0, 4.4), .35, '#6af4ff', 2)
        if nm == 'gate6': m.mat = LUME; [m.box((0, 0, .5 + i * .55), (8.4, .06, .1), '#6af4ff') for i in range(6)]; [m.box((-3.6 + i * 1.2, 0, 1.9), (.08, .05, 3.2), '#a8faff') for i in range(7)]; m.mat = VCOL
        m.build(nm, ao=1)


def stations():
    m = Mesh(1); [m.limb([polar(a, .5, .05), polar(a, .1, .28)], [.08, .06], 5, '#6a4a5e') for a in (0, 1.05, 2.1, 3.15, 4.2, 5.25)]; [m.blob(polar(i * .7, .62, .06), .13, '#565b66', '#98a09a', sub=1, wob=.2) for i in range(9)]; m.mat = LUME; [m.limb([polar(i * 1.57, .1, .15), polar(i * 1.57, .16, .4), polar(i * 1.57 + .6, .03, .75)], [.12, .09, .005], 5, ('#ff7a2a', '#ffd860')) for i in range(4)]; m.mat = VCOL
    [m.limb([(s * .8, 0, 0), (s * .75, 0, 1.0)], .035, 5, '#8a6a5a') for s in (-1, 1)]; m.limb([(-.85, 0, 1.0), (.85, 0, 1.0)], .03, 5, '#8a6a5a'); m.loft([(0, 0, .72, .12, .12), (0, 0, .8, .2, .2), (0, 0, .98, .21, .21)], 9, '#3a3c48'); m.build('st_fire', ao=.5)
    m = Mesh(2); [m.box((-.75 + i * .3, 0, .82), (.28, .95, .09), ['#a87850', '#b88860', '#9a6c46'][i % 3]) for i in range(6)]; [m.limb([(x, y, 0), (x, y, .8)], .07, 6, '#6a4a3a') for x in (-.75, .75) for y in (-.35, .35)]; m.box((-.5, .1, .98), (.3, .25, .22), HD); m.box((.3, -.2, .9), (.4, .3, .05), '#5cb89a'); m.limb([(.2, .25, .92), (.7, .3, .92)], .03, 5, '#dfe0e4'); m.box((0, .5, 1.3), (1.7, .06, .8), '#8a6040'); [m.limb([(-.5 + i * .33, .45, 1.55), (-.5 + i * .33, .44, 1.2)], [.025, .05], 5, [OR, HD, '#5cb89a', '#ffd040'][i]) for i in range(4)]; m.build('st_bench', ao=.6)
    m = Mesh(3); m.loft([(0, 0, 0, 1.0, .95, '#565b66'), (0, 0, .8, .85, .8, '#7a7e84'), (0, 0, 1.5, .5, .5, '#98a09a'), (0, 0, 2.4, .32, .32, '#7a7e84'), (0, 0, 2.5, .38, .38)], 9, '#3a3c48', wob=.05); m.mat = LUME; m.box((0, -.88, .5), (.6, .12, .5), '#ff8a2a'); m.box((0, 0, 2.5), (.3, .3, .06), '#ffb040'); m.mat = METAL; m.box((0, -.92, .82), (.8, .1, .1), '#c9743c'); m.box((.95, -.55, .35), (.45, .4, .3), '#3a3c48'); m.box((.95, -.55, .55), (.65, .35, .12), '#5a5e6a'); m.mat = VCOL; m.build('st_smelter', ao=.8)
    m = Mesh(4); m.box((0, 0, .4), (1.9, 1.0, .8), HULL, .95); m.box((0, 0, .84), (1.8, .95, .08), HD); m.box((0, -.52, .4), (1.4, .04, .35), OR); m.limb([(-.7, .3, .85), (-.7, .3, 1.6), (-.2, .1, 1.9), (.1, -.05, 1.5)], [.09, .08, .07, .05], 6, OR); m.mat = LUME; m.limb([(.1, -.05, 1.5), (.1, -.05, .9)], [.025, .015], 4, '#7af0ff'); m.box((.6, .42, 1.25), (.6, .05, .45), '#5ad8c0'); m.mat = VCOL; m.box((.6, .46, 1.25), (.7, .05, .55), '#3a3c48'); m.box((.6, .4, .95), (.08, .08, .2), '#3a3c48'); m.box((.15, -.05, .92), (.35, .3, .06), '#b8f0ff'); m.build('st_fab', ao=.7)
    m = Mesh(5); m.box((0, 0, .4), (1.7, .9, .8), '#c8d8d0', .96); m.box((0, 0, .83), (1.8, 1.0, .06), '#5cb89a'); m.mat = LUME; [m.loft([(x, y, .86, r, r), (x, y, .86 + r, r * 1.3, r * 1.3), (x, y, .86 + r * 2, r * .5, r * .5)], 8, c) for x, y, r, c in ((-.55, 0, .13, '#b8ff6a'), (-.2, .15, .1, '#ff7ac0'), (.05, -.1, .08, '#7af0ff'))]; m.mat = VCOL; m.loft([(.55, 0, .86, .28, .28, '#3a3c48'), (.55, 0, .95, .26, .26)], 10, '#3a3c48'); m.mat = GEM; m.loft([(.55, 0, .95, .24, .24), (.55, 0, 1.6, .24, .24), (.55, 0, 1.75, .12, .12)], 10, '#a8f0e0'); m.mat = VCOL; m.leaf((.55, 0, .97), 1, .35, .1, '#ff7ac0', 1.6, .8, 3); m.limb([(-.75, .3, .86), (-.75, .3, 1.5), (-.4, .2, 1.6)], .03, 5, HD); m.build('st_lab', ao=.6)
    m = Mesh(6); m.box((0, 0, .32), (1.1, .65, .64), HULL, .96); m.box((0, 0, .68), (1.14, .69, .12), OR); m.box((0, -.34, .5), (.22, .05, .2), '#3a3c48'); m.orb((0, -.38, .52), .035, '#7affc8'); [m.box((x, 0, .35), (.08, .7, .68), HD) for x in (-.4, .4)]; m.build('st_locker', ao=.4)
    m = Mesh(7); m.loft([(0, 0, 0, 1.0, 1.0, HD), (0, 0, .14, .95, .95, HULL), (0, 0, .15, .75, .75)], 12, '#3a3c48'); m.mat = LUME; m.limb([polar(i * .524, .82, .17) for i in range(13)], .03, 4, '#7af0ff'); m.mat = VCOL; [m.limb([polar(a, .95, .1), polar(a, 1.05, 1.2), polar(a, .7, 1.7)], [.09, .06, .03], 5, OR) for a in (.5, 2.6, 4.7)]; [m.orb(polar(a, .7, 1.75), .08, '#7af0ff') for a in (.5, 2.6, 4.7)]; m.build('st_beacon', ao=.5)
    m = Mesh(8); [m.limb([polar(i * 1.57 + .78, 1.0), polar(i * 1.57 + .78, 1.0, .5)], .05, 5, '#8a6a5a') for i in range(4)]; [m.limb([polar(i * 1.57 + .78, 1.0, .42), polar(i * 1.57 + 2.35, 1.0, .42)], .02, 4, '#f0c86a') for i in range(4)]; m.orb((0, 0, .3), .1, '#ffd860'); m.build('st_site', ao=.2)
    m = Mesh(9)  # lean-to tent
    m.quad([(-1.1, -.9, .02), (1.1, -.9, .02), (1.1, .1, 1.5), (-1.1, .1, 1.5)], OR); m.quad([(-1.1, 1.0, .02), (1.1, 1.0, .02), (1.1, .1, 1.5), (-1.1, .1, 1.5)], '#c8702e'); [m.limb([(s * 1.1, .1, 0), (s * 1.1, .1, 1.6)], .04, 5, HD) for s in (-1, 1)]; m.box((0, .3, .1), (1.5, .6, .14), '#4a5a6a'); m.build('st_tent', ao=.6)
    m = Mesh(10); m.box((0, 0, .25), (.7, .5, .5), OR, .92); m.box((0, 0, .3), (.74, .1, .52), HULL); m.at(.1, .1, .5, ry=.5); m.limb([(0, 0, 0), (0, 0, .5)], .02, 4, HD); m.orb((0, 0, .52), .06, '#ff5a4a'); m.at(); m.build('pod', ao=.4)
    m = Mesh(10); m.box((0, 0, .2), (.7, .5, .4), shade(OR, .75), .92); m.box((0, 0, .41), (.55, .38, .03), '#2a2430'); m.at(.45, .1, .2, ry=1.1); m.box((0, 0, 0), (.6, .5, .06), OR); m.at(); m.build('pod_x', ao=.4)
    m = Mesh(11); m.blob((0, 0, .2), (.35, .3, .25), '#5a4a5e', '#8a7a92', sub=1, wob=.2); m.limb([(0, 0, .3), (0, 0, 1.0)], .025, 5, HD); m.extrude([(0, 0, .98), (.4, 0, .85), (0, 0, .7)], (0, .02, 0), OR); m.orb((0, 0, 1.05), .06, '#ff5a4a'); m.build('deathpod', ao=.3)
    for i, c in enumerate(('#2f9a7c', '#7a4ec4', '#a08a58', '#e07898', '#5a2228', '#c8d8f0', '#dba82e')):
        m = Mesh(20 + i); m.loft([(0, 0, 0, 1.25, 1.25, shade(c, .6)), (0, 0, .9, 1.15, 1.15, c), (0, 0, 1.6, .7, .7, mix(c, '#ffffff', .25)), (0, 0, 2.0, .1, .1)], 9, c, wob=.03); m.box((0, -1.13, .5), (.62, .2, 1.0), '#1e1824'); [m.orb((s * .55, -1.22, .95), .09, ['#ffb0d8', '#5ff0f0', '#b8ff4a', '#6ae8f0', '#ffc04a', '#8affe0', '#6af4ff'][i]) for s in (-1, 1)]; m.limb([(0, 0, 1.95), (.1, 0, 2.5)], [.05, .02], 4, '#d8b88a'); m.build(f'hut{i + 1}', ao=.8)


def wreck():
    m = Mesh(1); m.at(rx=1.45, rz=.2); m.loft([(0, 0, -3.2, 1.3, 1.2, HD), (0, 0, -2.6, 1.5, 1.4, HULL), (0, 0, .5, 1.6, 1.5, HULL), (0, 0, 1.6, 1.35, 1.25, OR), (0, 0, 2.2, 1.2, 1.1, '#2a2430'), (0, 0, 1.8, .9, .9)], 12, '#1c1820', wob=.05, jit=.08); m.at()
    m.box((.2, .6, 1.6), (.9, 1.6, .1), OR); [m.limb([(x, -2.2, .8), (x * 1.3, -2.8, 1.2 + .3 * i), (x * 1.2, -3.1, 1.0)], [.06, .05, .02], 4, '#5a5e6a') for i, x in enumerate((-.9, -.2, .6, 1.0))]; [m.orb((x, -2.45, .9), .06, '#ff8a2a') for x in (-.5, .4)]; m.blob((0, 1, -.1), (2.4, 3.6, .5), '#4a3a38', '#6a5648', sub=2, wob=.25); m.build('wreck_hull', ao=1.4)
    m = Mesh(2); m.at(rz=.5, ry=.35); m.extrude([(-2, -.4, .1), (1.6, -.7, .1), (2.2, .5, .1), (-1.6, .7, .1)], (0, 0, .16), HULL); m.box((-.4, 0, .3), (1.8, .2, .06), OR); m.at(); m.build('wreck_wing', ao=.8)
    m = Mesh(3); m.at(0, 0, .5, rx=1.2, rz=.8); m.loft([(0, 0, -.9, .5, .5, '#5a5e6a'), (0, 0, -.3, .62, .62, HULL), (0, 0, .6, .55, .55, OR), (0, 0, 1.0, .75, .75, '#3a3c48'), (0, 0, .8, .5, .5)], 10, '#1c1820'); m.at(); m.build('wreck_engine', ao=.8)
    m = Mesh(4); m.at(ry=.3); m.box((0, 0, .3), (1.0, .8, .6), HULL, .95); m.box((0, -.42, .35), (.6, .04, .3), '#3a3c48'); m.at(.9, .5, .1, rz=.8); m.box((0, 0, 0), (.7, .5, .08), OR); m.at(); m.build('wreck_bits', ao=.5)


def ship():
    """Every part is modelled in place, so the game simply shows the ones you have built."""
    A = dict(ao=1.4)
    m = Mesh(1); m.loft([(0, 0, 0, 4.2, 4.2, '#565b66'), (0, 0, .18, 4.0, 4.0)], 16, '#7a7e84'); m.mat = METAL; [m.limb([polar(a, 3.4, .1), polar(a, 2.6, 1.1), polar(a, 1.7, 1.35)], [.22, .16, .12], 6, OR) for a in (.78, 2.36, 3.93, 5.5)]; m.mat = VCOL; m.mat = LUME; [m.box((*polar(i * .52, 3.75)[:2], .2), (.16, .16, .05), '#7af0ff') for i in range(12)]; m.mat = VCOL; m.build('sp_cradle', **A)
    m = Mesh(2); m.mat = METAL; [m.limb([polar(a, .2, 5.4), polar(a, .85, 4.4), polar(a, 1.05, 2.6), polar(a, .8, 1.4)], .07, 5, '#8a6a4a') for a in [i * .785 for i in range(8)]]; [m.limb([(math.cos(i * .524) * r, math.sin(i * .524) * r, z) for i in range(13)], .06, 5, '#a8805a') for r, z in ((.85, 4.4), (1.05, 3.4), (1.05, 2.4), (.8, 1.4))]; m.mat = VCOL; m.build('sp_frame', **A)
    m = Mesh(3); m.loft([(0, 0, 1.35, .85, .85, HD), (0, 0, 1.7, 1.02, 1.02, HULL), (0, 0, 2.6, 1.15, 1.15, HULL), (0, 0, 3.4, 1.12, 1.12, OR), (0, 0, 3.7, 1.05, 1.05, HULL), (0, 0, 4.1, .95, .95)], 14, HULL, jit=.03); [m.at(rz=a) and m.extrude([(1.0, 0, 3.0), (2.3, 0, 1.6), (2.4, 0, .9), (1.8, 0, 1.2), (.95, 0, 1.6)], (0, .1, 0), OR) for a in (.0, 1.57, 3.14, 4.71)]; m.at(); m.build('sp_hull', **A)
    m = Mesh(4); m.mat = GEM; m.loft([(0, 0, 4.1, .93, .93), (0, 0, 4.6, .78, .78), (0, 0, 5.1, .5, .5), (0, 0, 5.5, .12, .12)], 12, '#7ae0f0', jit=.12); m.mat = METAL; m.loft([(0, 0, 5.4, .16, .16), (0, 0, 5.7, .1, .1), (0, 0, 6.2, .02, .02)], 7, OR); m.mat = VCOL; m.build('sp_canopy', **A)
    m = Mesh(5); m.mat = METAL; [m.loft([(x, y, 1.5, .22, .22, HD), (x, y, 1.1, .3, .3, '#5a5e6a'), (x, y, .6, .42, .42, '#3a3c48')][::-1], 10, HD) for x, y in ((.55, .55), (-.55, .55), (.55, -.55), (-.55, -.55), (0, 0))]; m.mat = LUME; [m.loft([(x, y, .55, .3, .3), (x, y, .62, .28, .28)], 9, '#ff8a2a') for x, y in ((.55, .55), (-.55, .55), (.55, -.55), (-.55, -.55), (0, 0))]; m.mat = VCOL; m.build('sp_thrust', **A)
    m = Mesh(6); [(m.loft([(*polar(a, 1.35)[:2], 1.7, .16, .16), (*polar(a, 1.35)[:2], 1.85, .26, .26, '#ffc04a'), (*polar(a, 1.35)[:2], 3.1, .26, .26), (*polar(a, 1.35)[:2], 3.3, .12, .12)], 9, '#ffb040'), m.orb(polar(a, 1.63, 2.5), .07, '#ff5a2a')) for a in (.78, 2.36, 3.93, 5.5)]; m.build('sp_fuel', **A)
    m = Mesh(7); m.mat = METAL; m.limb([(math.cos(i * .449) * 1.2, math.sin(i * .449) * 1.2, 3.95) for i in range(15)], .09, 6, '#6ac8b0'); m.mat = VCOL; [m.orb(polar(i * 1.05 + .3, 1.27, 3.95), .09, '#8affe0') for i in range(6)]; m.build('sp_life', **A)
    m = Mesh(8); m.limb([(1.0, 0, 3.8), (1.5, 0, 4.3), (1.5, 0, 4.7)], .05, 5, HD); m.at(1.5, 0, 4.8, ry=.6); m.loft([(0, 0, 0, .1, .1), (0, 0, .16, .42, .42), (0, 0, .1, .2, .2)], 10, HULL); m.orb((0, 0, .3), .06, '#ff5a4a'); m.at(); m.limb([(-1.0, 0, 3.8), (-1.3, 0, 5.4)], [.04, .015], 4, HD); m.orb((-1.3, 0, 5.45), .06, '#7affc8'); m.build('sp_nav', **A)
    m = Mesh(9); m.mat = METAL; m.limb([(math.cos(i * .393) * 2.0, math.sin(i * .393) * 2.0, 2.3) for i in range(17)], .13, 7, '#ffd860'); m.mat = LUME; m.limb([(math.cos(i * .393) * 2.0, math.sin(i * .393) * 2.0, 2.45) for i in range(17)], .05, 5, '#6af4ff'); m.mat = VCOL; [m.limb([polar(a, 1.0, 2.5), polar(a, 1.95, 2.3)], .06, 5, '#dba82e') for a in (.4, 1.97, 3.54, 5.1)]; m.build('sp_drive', **A)


def make(root):
    for z in range(7): nodes(z)
    gates(); stations(); wreck(); ship()
    finish('nodes', root, 10)
