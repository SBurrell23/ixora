"""Inventory items and held gear. Every model is i_<item id>; held things point up from the grip at the origin."""
from lowpoly import *
from nodes import ORE, MIN, FIB, CROP, STEM
WOOD = ['#b0805a', '#efe0b8', '#b08050', '#e0a878', '#a85a38', '#f4ecd8', '#ffd050']
BARK = ['#6a4a3a', '#a08460', '#5a4030', '#8a5a40', '#3a2020', '#6a5a58', '#8a6a1c']
BAR = ['#e0884a', '#8ae0e8', '#8a7060', '#d8e0ec', '#f0603a', '#8ac0f0', '#ffd24a']
TIER = ['#5a5e70', *BAR]  # look of tools of tier 1..7
HILT = ['#8a6040', '#b0805a', '#d8c8a0', '#a07848', '#d09a6a', '#8a4a30', '#e8dcc8', '#e0b040']
FISH = [('#3a9a9a', '#f0b84a'), ('#5a4ac0', '#6af0f0'), ('#6a7a2a', '#d0c060'), ('#d86a9a', '#8ae8f0'), ('#3a2024', '#ff8a2a'), ('#a8d8f0', '#ffffff'), ('#3a2a7a', '#ffd860')]


def mk(name, fn, seed=3, **k):
    m = Mesh(seed); fn(m); m.build('i_' + name, ao=.25, ground=False)


def pile(col, r=.16, n=4, gem=False, sub=1, wob=.35):
    def f(m):
        if gem: m.mat = GEM
        for i in range(n): m.blob((.17 * math.cos(i * 2.1) * (i > 0), .17 * math.sin(i * 2.1) * (i > 0), .1 + .1 * (i == 0)), r * (1 - .1 * i), shade(col, .6), col, sub=sub, wob=wob, jit=.15)
    return f


def orbish(col, glow=None, r=.22, extra=None):
    def f(m):
        m.blob((0, 0, .25), r, shade(col, .55), col, sub=2, wob=.08)
        if glow: [m.orb((math.cos(i * 1.7) * r * .9, math.sin(i * 1.7) * r * .9 - .03, .25 + .1 * math.sin(i * 3)), .045, glow) for i in range(5)]
        if extra: extra(m)
    return f


def vial(col):
    def f(m): m.mat = GEM; m.loft([(0, 0, 0, .12, .12), (0, 0, .06, .17, .17), (0, 0, .26, .15, .15), (0, 0, .34, .06, .06), (0, 0, .42, .06, .06)], 9, col); m.mat = VCOL; m.loft([(0, 0, .42, .07, .07), (0, 0, .5, .06, .06)], 7, '#a87850'); m.box((0, -.165, .16), (.13, .02, .12), '#f4ecd8')
    return f


def bowl(col, bits):
    def f(m): m.loft([(0, 0, 0, .14, .14), (0, 0, .12, .28, .28), (0, 0, .2, .31, .31), (0, 0, .18, .26, .26)], 11, '#8a6040'); m.loft([(0, 0, .16, .25, .25), (0, 0, .19, .25, .25)], 11, col); [m.blob((.13 * math.cos(i * 2.1), .13 * math.sin(i * 2.1), .2), .06, bits, bits, sub=1, wob=.2) for i in range(4)]
    return f


def fish(b, f_, cooked=False):
    a, c = ('#8a5a30', '#d89a50') if cooked else (b, f_)
    def f(m):
        m.at(0, 0, .25, ry=0); m.at(rx=0); pts = [(-.38, 0, .25), (-.25, 0, .27), (0, 0, .27), (.25, 0, .25), (.36, 0, .25)]; m.limb(pts, [.03, .12, .17, .12, .04], 8, a); m.extrude([(-.36, -.01, .25), (-.56, -.01, .42), (-.5, -.01, .25), (-.56, -.01, .08)], (0, .03, 0), c); m.extrude([(-.1, -.01, .42), (.0, -.01, .56), (.14, -.01, .4)], (0, .03, 0), c); m.extrude([(-.05, -.01, .12), (-.12, -.01, .0), (.1, -.01, .12)], (0, .03, 0), c); m.orb((.27, -.09, .29), .025, '#ffffff')
        if cooked: [m.box((-.12 + i * .13, -.155, .27), (.03, .03, .2), '#4a2a18') for i in range(3)]
    return f


def grip(m, h, col, r=.03): m.limb([(0, 0, -.22), (0, 0, 0), (0, 0, h)], [r, r * 1.05, r * .9], 6, col)


def make(root):
    for z in range(7):
        k = z + 1
        mk(f'wood{k}', lambda m: [m.limb([(-.35, y, zz), (.35, y, zz)], .11, 7, BARK[z], tip=WOOD[z]) for y, zz in ((-.12, .11), (.12, .11), (0, .31))]); mk(f'ore{k}', pile(ORE[z], .17, 4, z > 0)); mk(f'bar{k}', lambda m: (setattr(m, 'mat', METAL), m.box((0, 0, .09), (.62, .28, .17), BAR[z], .78), m.at(.05, .05, .25, rz=.5), m.box((0, 0, 0), (.62, .28, .17), BAR[z], .78)))
        if z in (0, 2, 4): mk(f'min{k}', pile(['#5a5e70', 0, '#2a2418', 0, '#ffe04a'][z], .16, 5))
        else: mk(f'min{k}', lambda m: (setattr(m, 'mat', GEM), [m.crystal((x, 0, 0), (x * 1.5, y, 1), L, .09, MIN[z], '#ffffff') for x, y, L in ((0, 0, .6), (.14, .1, .42), (-.14, -.1, .4), (.04, -.3, .3))]))
        mk(f'fib{k}', lambda m: ([m.limb([(-.02 * i + .05, 0, 0), (0, 0, .25), ((i - 3) * .07, .02 * (-1) ** i, .6)], [.02, .02, .03], 4, (STEM[z], FIB[z])) for i in range(7)], m.limb([(-.07, -.03, .24), (.07, -.03, .26)], .045, 6, '#c8a060')))
        mk(f'crop{k}', lambda m: (m.blob((0, 0, .22), (.22, .22, .2), shade(CROP[z], .65), CROP[z], sub=2, wob=.06), m.rosette((0, 0, .4), 5, .2, .06, STEM[z], .7, .8, tip='#a8e08a', segs=2)))
        mk(f'fish{k}', fish(*FISH[z])); mk(f'grill{k}', fish(*FISH[z], True)); mk(f'stew{k}', bowl(mix(CROP[z], '#c07030', .35), CROP[z])); mk(f'serum{k}', vial(['#8ad06a', '#6af0f0', '#c8f04a', '#ff7ac0', '#ff7a2a', '#a8e8ff', '#ffe06a'][z]))
        mk(f'charm{k}', lambda m: (m.limb([(math.cos(i * .628) * .2, 0, .42 + math.sin(i * .628) * .2) for i in range(11)], .03, 5, WOOD[z]), [m.leaf((x, 0, .24), 4.71 + x * 4, .3, .06, FIB[z], -.9, .1, 3, tip='#ffffff') for x in (-.1, 0, .1)], m.orb((0, -.02, .42), .08, FIB[z])))
        c = TIER[z]  # held gear for tier k
        h = HILT[z]
        def hatchet(m): grip(m, .52, h); m.mat = METAL if z else VCOL; m.extrude([(.0, -.025, .38), (.1, -.025, .36), (.27, -.025, .24), (.3, -.025, .42), (.27, -.025, .6), (.1, -.025, .52), (0, -.025, .52)], (0, .05, 0), c); m.mat = LUME if z > 1 else VCOL; m.box((.27, 0, .42), (.03, .055, .3), mix(c, '#ffffff', .45)); m.mat = VCOL; m.box((-.05, 0, .45), (.1, .07, .1), shade(c, .7))
        def pick(m): grip(m, .55, h); m.mat = METAL if z else VCOL; m.limb([(-.4, 0, .38), (-.2, 0, .52), (0, 0, .56), (.2, 0, .52), (.4, 0, .38)], [.008, .04, .055, .04, .008], 5, c); m.mat = LUME if z > 1 else VCOL; [m.limb([(s * .3, 0, .46), (s * .41, 0, .37)], [.03, .004], 4, mix(c, '#ffffff', .5)) for s in (-1, 1)]; m.mat = VCOL; m.box((0, 0, .55), (.1, .1, .1), shade(c, .7))
        def weapon(m):
            if z == 0: m.limb([(0, 0, -.6), (0, 0, .75)], .025, 6, h); m.crystal((0, 0, .72), (0, 0, 1), .3, .06, c, '#8a90a8', 4); m.limb([(0, 0, .68), (0, 0, .78)], .045, 6, '#e8f0b0'); return
            grip(m, .02, h, .035); m.mat = METAL; m.box((0, 0, .05), (.26 + .02 * z, .08, .05), shade(c, .65)); L = .62 + .04 * z; w = .055 + .006 * z
            m.extrude([(-w, -.012, .07), (w, -.012, .07), (w * 1.2, -.012, L * .6), (w * .4, -.012, L + .12), (-w, -.012, L * .8)], (0, .024, 0), c); m.mat = LUME; m.box((-.005, 0, L * .42), (.022, .03, L * .6), mix(c, '#ffffff', .5)); m.mat = VCOL
            z >= 3 and [m.limb([(s * .12, 0, .06), (s * .2, 0, .2)], [.03, .004], 4, shade(c, .8)) for s in (-1, 1)]
        mk(f'hatchet{k}', hatchet); mk(f'pick{k}', pick); mk(f'weapon{k}', weapon)
        if k % 2:
            def rod(m): m.limb([(0, 0, -.3), (0, .02, .5), (.05, .06, 1.15), (.14, .1, 1.5)], [.028, .022, .014, .006], 5, (h, c)); m.mat = METAL; m.tube((-.05, -.05, -.02), (.05, -.05, -.02), .05, .05, 8, c); m.mat = VCOL; m.limb([(.14, .1, 1.5), (.2, .1, 1.0)], .004, 3, '#ffffff'); m.orb((.2, .1, .98), .035, '#ff7ac0')
            def sickle(m): grip(m, .1, h, .035); m.mat = METAL if z else VCOL; m.limb([(0, 0, .1), (.05, 0, .25), (.2, 0, .4), (.38, 0, .38), (.46, 0, .24)], [.03, .035, .035, .028, .004], 4, c); m.mat = VCOL
            def snare(m): m.limb([(math.cos(i * .628) * .24, math.sin(i * .628) * .24, .08) for i in range(11)], .03, 5, h); m.mat = METAL; [m.limb([polar(i * .785, .24, .08), polar(i * .785, .2, .24)], [.03, .004], 4, c) for i in range(8)]; m.mat = VCOL; m.orb((0, 0, .08), .06, '#ffd060')
            mk(f'rod{k}', rod); mk(f'sickle{k}', sickle); mk(f'snare{k}', snare)
        if k in (3, 5, 7):
            def gun(m): m.at(0, 0, 0); m.box((0, 0, -.02), (.06, .1, .22), h); m.box((0, -.0, .16), (.09, .16, .24), shade(c, .7)); m.mat = METAL; m.tube((0, 0, .2), (0, 0, .85), .045, .035, 7, c); m.box((0, .09, .3), (.05, .05, .4), shade(c, .85)); m.mat = LUME; [m.loft([(0, 0, .4 + i * .13, .062, .062), (0, 0, .44 + i * .13, .062, .062)], 7, mix(c, '#ffffff', .4)) for i in range(3)]; m.orb((0, 0, .87), .035, '#ffffff'); m.mat = VCOL
            mk(f'gun{k}', gun)
    mk('scrap', lambda m: (setattr(m, 'mat', METAL), m.box((0, 0, .1), (.4, .3, .12), '#a8acb8'), m.at(.1, .05, .25, ry=.5, rz=.4), m.box((0, 0, 0), (.35, .2, .06), '#e88a3a'), m.at(), m.limb([(-.2, 0, .15), (-.15, .1, .4), (.1, .1, .45)], .025, 5, '#5a5e6a')))
    mk('relic', lambda m: (m.loft([(0, 0, .05, .25, .25, '#a89a80'), (0, 0, .15, .25, .25)], 8, '#efe6d0'), setattr(m, 'mat', METAL), m.limb([(math.cos(i * .785) * .17, math.sin(i * .785) * .17, .2) for i in range(9)], .03, 5, '#dba82e'), setattr(m, 'mat', VCOL), m.orb((0, 0, .22), .08, '#6af4ff')))
    mk('data', lambda m: (m.box((0, 0, .25), (.36, .06, .46), '#3a3c48'), setattr(m, 'mat', LUME), m.box((0, -.035, .28), (.28, .02, .3), '#5ad8c0'), [m.box((-.04, -.05, .2 + i * .07), (.16, .01, .02), '#eafff8') for i in range(3)], setattr(m, 'mat', VCOL)))
    mk('beads', lambda m: [m.orb((.14 * math.cos(i * 1.26), .14 * math.sin(i * 1.26), .1), .075, c) for i, c in enumerate(('#ffb83a', '#ff8a3a', '#ffd060', '#ffb83a', '#ffa040'))])
    mk('meat', lambda m: (m.blob((0, 0, .2), (.28, .2, .16), '#a83a4a', '#f08a8a', sub=2, wob=.1), m.limb([(.2, 0, .22), (.45, 0, .3)], .04, 5, '#f4ecd8'), m.blob((.47, 0, .31), .06, '#f4ecd8', '#ffffff', sub=1)))
    mk('steak', lambda m: (m.blob((0, 0, .2), (.28, .2, .16), '#5a2a18', '#a8663a', sub=2, wob=.1), m.limb([(.2, 0, .22), (.45, 0, .3)], .04, 5, '#f4ecd8'), m.blob((.47, 0, .31), .06, '#f4ecd8', '#ffffff', sub=1)))
    # creature drops
    mk('chitin', lambda m: [m.blob((x, y, .1), (.2, .16, .09), '#2a5a5a', '#5cc0a0', sub=1, wob=.1) for x, y in ((0, 0), (.2, .14), (-.18, .12))]); hide = lambda c, d: lambda m: (m.extrude([(-.3, 0, 0), (-.36, 0, .3), (-.24, 0, .34), (-.2, 0, .6), (.2, 0, .6), (.24, 0, .34), (.36, 0, .3), (.3, 0, 0), (.1, 0, .08), (-.1, 0, .08)], (0, .05, 0), c), [m.blob((x, -.02, zz), .05, d, d, sub=1) for x, zz in ((-.1, .3), (.1, .4), (.05, .2))])
    mk('thornhide', hide('#7a5a78', '#d8b88a')); mk('sporesac', orbish('#c25a9a', '#5ff0f0')); mk('silk', lambda m: (m.tube((0, 0, .02), (0, 0, .4), .09, .09, 8, '#8a6040'), m.loft([(0, 0, .08, .13, .13), (0, 0, .2, .2, .2), (0, 0, .34, .13, .13)], 10, '#e6d8ff', jit=.12)))
    mk('venom', orbish('#c8d83a', '#b8ff4a', .18, lambda m: m.limb([(0, 0, .4), (.05, 0, .6)], [.05, .004], 5, '#3a3416'))); mk('slickhide', hide('#5e7030', '#2e3818')); mk('feather', lambda m: [m.leaf((x, 0, 0), 1.57 + x, .6, .1, c, 1.5, .3, 3, tip='#ffe0f0') for x, c in ((-.12, '#d86a94'), (0, '#c25a80'), (.12, '#f09ab8'))])
    mk('shardplate', lambda m: (m.blob((0, 0, .15), (.3, .25, .12), '#7a5060', '#d8a090', sub=1, wob=.15), setattr(m, 'mat', GEM), m.crystal((0, 0, .2), (0, 0, 1), .35, .08, '#a884ff', '#ffffff'), m.crystal((.12, 0, .18), (.6, 0, 1), .25, .06, '#ff7ac0', '#ffffff'))); mk('ember', orbish('#4a2a2a', '#ff8a2a')); mk('heatshell', lambda m: (m.blob((0, 0, .15), (.32, .26, .16), '#3a2428', '#d0603a', sub=1, wob=.12), [m.orb((x, -.1, .27), .04, '#ffc04a') for x in (-.12, 0, .12)]))
    mk('frostpelt', hide('#e0ecfa', '#a8bcdc')); mk('cryocore', lambda m: (setattr(m, 'mat', GEM), m.blob((0, 0, .26), (.22, .22, .26), '#5ab0f0', '#e8fbff', sub=1, wob=.08), setattr(m, 'mat', VCOL), m.orb((0, -.18, .28), .07, '#8affe0'))); mk('servo', lambda m: (setattr(m, 'mat', METAL), m.tube((-.2, 0, .2), (.2, 0, .2), .12, .12, 8, '#dba82e', cap='#4a5a6a'), m.limb([(.2, 0, .2), (.4, 0, .3)], .04, 5, '#efe6d0'), setattr(m, 'mat', VCOL), m.orb((0, -.12, .2), .04, '#6af4ff')))
    mk('logic', lambda m: (setattr(m, 'mat', GEM), m.crystal((0, 0, .3), (0, 0, 1), .32, .15, '#6af4ff', '#ffffff'), m.crystal((0, 0, .3), (0, 0, -1), .3, .15, '#6af4ff', '#ffffff'), setattr(m, 'mat', METAL), m.limb([(math.cos(i * .785) * .24, math.sin(i * .785) * .24, .3) for i in range(9)], .025, 4, '#ffd860')))
    # critter goods
    mk('crit1', lambda m: [m.blob((x, y, z), .13, '#e8d8b8', '#fff4e0', sub=1, wob=.2) for x, y, z in ((0, 0, .2), (.15, 0, .13), (-.15, .02, .13), (0, .1, .12))]); mk('crit2', lambda m: (m.loft([(0, 0, 0, .15, .15), (0, 0, .3, .17, .17), (0, 0, .36, .1, .1)], 8, '#b8d8e8'), [m.orb((.14 * math.cos(i), .14 * math.sin(i) - .03, .06 + .05 * i), .04, ['#8af0f0', '#c0a0ff'][i % 2]) for i in range(6)])); mk('crit3', orbish('#a8e04a', None, .24, lambda m: m.blob((.1, 0, .06), (.3, .26, .07), '#7ab02a', '#c8f05a', sub=1)))
    mk('crit4', lambda m: (setattr(m, 'mat', GEM), m.blob((0, 0, .22), (.24, .08, .24), '#6a9ae8', '#ffc8f0', sub=2, wob=0), setattr(m, 'mat', METAL), m.limb([(math.cos(i * .628) * .25, 0, .22 + math.sin(i * .628) * .25) for i in range(11)], .02, 4, '#3a3458'))); mk('crit5', vial('#ff7a3a')); mk('crit6', lambda m: [m.leaf((x, 0, .05), 1.57 + x * 3, .4, .12, '#f0f6ff', .9, .7, 3, tip='#c8b8f0') for x in (-.2, -.1, 0, .1, .2)]); mk('crit7', orbish('#fff0a0', '#8af8ff', .16))
    # boss trophies
    mk('boss1', lambda m: m.limb([(-.2, 0, 0), (0, 0, .15), (.18, 0, .4), (.15, 0, .7)], [.1, .09, .06, .006], 7, ('#c8b088', '#fff4d8'))); mk('boss2', lambda m: (m.blob((0, 0, .3), (.24, .2, .28), '#5a2a80', '#c070ff', sub=2, wob=.2), [m.limb([(x, 0, .5), (x * 2, 0, .72)], [.05, .03], 5, '#8a3ab0') for x in (-.09, .1)], m.orb((0, -.18, .3), .08, '#6affc0'))); mk('boss3', lambda m: (m.loft([(0, 0, 0, .3, .26), (0, 0, .12, .34, .3), (0, 0, .1, .26, .22)], 10, '#6a8a30'), m.orb((0, 0, .27), .19, '#d8ff9a', 2))); mk('boss4', lambda m: (setattr(m, 'mat', GEM), [m.crystal((0, 0, .3), (math.cos(i * 1.05), .2, math.sin(i * 1.05)), .34, .11, ['#ff7ac0', '#a884ff', '#6ae8f0'][i % 3], '#ffffff') for i in range(6)], setattr(m, 'mat', VCOL), m.orb((0, -.06, .3), .13, '#fff0a0')))
    mk('boss5', lambda m: (m.blob((0, 0, .28), (.26, .22, .26), '#3a1414', '#a83a24', sub=2, wob=.15), [m.orb((.2 * math.cos(i * 1.2), -.12, .28 + .18 * math.sin(i * 1.2)), .06, '#ffc04a') for i in range(5)])); mk('boss6', lambda m: (setattr(m, 'mat', GEM), [m.crystal(polar(i * .9, .15, .05), (math.cos(i * .9) * .3, math.sin(i * .9) * .3, 1), .55 - .05 * (i % 2), .06, '#8af0f8', '#ffffff') for i in range(7)])); mk('boss7', lambda m: (m.orb((0, 0, .32), .17, '#6af4ff', 2), setattr(m, 'mat', METAL), [m.limb([(math.cos(i * .524) * .28, math.sin(i * .524) * .28 * math.cos(t), .32 + math.sin(i * .524) * .28 * math.sin(t)) for i in range(13)], .025, 4, '#ffd860') for t in (.4, 1.4, 2.4)]))
    # parts
    mk('rope', lambda m: [m.limb([(math.cos(i * .628) * r, math.sin(i * .628) * r, .06 + j * .09) for i in range(11)], .05, 5, '#d8c890') for j, r in enumerate((.24, .23, .24))]); cloth = lambda a, b: lambda m: (m.box((0, 0, .08), (.6, .45, .14), a), m.box((0, 0, .2), (.56, .42, .1), b), m.box((.05, 0, .28), (.45, .4, .07), a))
    mk('weave', cloth('#8a9a4a', '#b04a5a')); mk('composite', cloth('#e8a070', '#d0f0f0')); mk('wire', lambda m: [m.limb([(math.cos(i * .628) * .2, math.sin(i * .628) * .2, .05 + j * .06) for i in range(11)], .03, 4, '#f09a4a') for j in range(4)])
    mk('circuit', lambda m: (m.at(0, 0, .1, rx=.0), m.box((0, 0, 0), (.6, .5, .06), '#2f8a5a'), setattr(m, 'mat', METAL), [m.box((x, y, .06), (.12, .12, .06), c) for x, y, c in ((-.15, .1, '#2a2430'), (.12, .1, '#2a2430'), (0, -.12, '#ffd24a'), (.2, -.14, '#c0c4d0'))], setattr(m, 'mat', LUME), m.box((-.2, -.13, .06), (.06, .06, .05), '#ff5a4a'), m.at())); mk('cell', lambda m: (setattr(m, 'mat', METAL), m.loft([(0, 0, 0, .17, .17), (0, 0, .1, .17, .17)], 9, '#5a5e6a'), m.loft([(0, 0, .42, .17, .17), (0, 0, .52, .17, .17), (0, 0, .56, .07, .07)], 9, '#5a5e6a'), setattr(m, 'mat', LUME), m.loft([(0, 0, .1, .14, .14), (0, 0, .42, .14, .14)], 9, '#b8a0ff')))
    mk('hydraulic', lambda m: (setattr(m, 'mat', METAL), m.tube((-.3, 0, .1), (.05, 0, .35), .1, .1, 8, '#8a7060'), m.tube((.05, 0, .35), (.32, 0, .54), .05, .05, 7, '#dfe0e4'), m.blob((.34, 0, .55), .08, '#e88a3a', '#e88a3a', sub=1, wob=0))); mk('lens', lambda m: (setattr(m, 'mat', GEM), m.loft([(0, 0, .08, .16, .16), (0, 0, .14, .24, .24), (0, 0, .2, .16, .16)], 12, '#a8e8ff'), setattr(m, 'mat', METAL), m.limb([(math.cos(i * .524) * .26, math.sin(i * .524) * .26, .14) for i in range(13)], .035, 5, '#d8e0ec')))
    mk('hullplate', lambda m: (setattr(m, 'mat', METAL), m.at(0, 0, .1, rz=.3), m.box((0, 0, 0), (.6, .5, .08), '#d8e0ec'), [m.box((x, y, .05), (.05, .05, .04), '#8a8e9a') for x in (-.24, .24) for y in (-.19, .19)], m.box((0, 0, .05), (.4, .05, .03), '#e88a3a'), m.at())); mk('coil', lambda m: (m.tube((0, 0, 0), (0, 0, .55), .06, .06, 7, '#3a3c48'), setattr(m, 'mat', LUME), [m.limb([(math.cos(i * .628) * .17, math.sin(i * .628) * .17, .08 + j * .1) for i in range(11)], .03, 4, '#ff8a3a') for j in range(5)])); mk('coolant', lambda m: (setattr(m, 'mat', METAL), m.loft([(0, 0, 0, .16, .16), (0, 0, .1, .2, .2), (0, 0, .4, .2, .2), (0, 0, .5, .1, .1), (0, 0, .58, .1, .1)], 10, '#8ac0f0'), setattr(m, 'mat', LUME), m.box((0, -.2, .25), (.1, .03, .22), '#c8fff8')))
    # gate gear
    mk('cutter', lambda m: (grip(m, .05, '#b0805a', .04), setattr(m, 'mat', METAL), m.extrude([(-.05, -.015, .05), (.06, -.015, .05), (.14, -.015, .5), (.1, -.015, .75), (-.02, -.015, .6)], (0, .03, 0), '#e0884a'), setattr(m, 'mat', VCOL), [m.limb([(-.03, 0, .15 + i * .12), (-.12, 0, .2 + i * .12)], [.03, .004], 4, '#fff4d8') for i in range(4)])); mk('respirator', lambda m: (m.loft([(0, 0, .1, .2, .14), (0, 0, .3, .24, .17), (0, 0, .42, .15, .1)], 9, '#5a4a9a'), [m.tube((s * .1, -.1, .2), (s * .17, -.26, .14), .09, .08, 8, '#8ae0e8', cap='#2c2648') for s in (-1, 1)])); mk('bridge', lambda m: ([m.box((-.32 + i * .16, 0, .1 + .03 * (i % 2)), (.13, .5, .05), '#b08050') for i in range(5)], [m.limb([(-.4, y, .16), (0, y, .24), (.4, y, .16)], .025, 5, '#d8c890') for y in (-.2, .2)], m.orb((0, 0, .3), .08, '#d8ff9a')))
    mk('thermal', cloth('#d86a94', '#ffc04a')); mk('thermcore', lambda m: (setattr(m, 'mat', METAL), [m.limb([polar(a, .22, 0), polar(a, .26, .25), polar(a, .14, .5)], .04, 5, '#5a4648') for a in (0, 1.57, 3.14, 4.71)], m.orb((0, 0, .26), .17, '#ff9a3a', 2))); mk('phasekey', lambda m: (setattr(m, 'mat', METAL), m.limb([(math.cos(i * .628) * .15, 0, .5 + math.sin(i * .628) * .15) for i in range(11)], .035, 5, '#ffd860'), m.limb([(0, 0, .35), (0, 0, -.15)], .035, 5, '#ffd860'), m.box((.08, 0, -.1), (.14, .04, .05), '#ffd860'), m.box((.07, 0, .02), (.12, .04, .05), '#ffd860'), m.orb((0, 0, .5), .08, '#6af4ff')))
    mk('pack', lambda m: (m.loft([(0, 0, 0, .26, .18), (0, 0, .3, .28, .2), (0, 0, .5, .2, .15)], 9, '#e88a3a'), m.box((0, -.18, .2), (.3, .08, .2), '#c8702e'), m.box((0, -.03, .5), (.42, .3, .08), '#c8702e')))
    finish('items', root, 2)
