"""Everything that moves. Rigid parts pivot at their joints (names end in _hips, _torso, _head, _legL ...) so rig.js animates them by rotation."""
from lowpoly import *
KW = dict(ao=.4, ground=False)


def player(name, suit, trim, dark, visor='#ffb648', extra=None, skin='#d9a27c', hair='#5b3a22'):
    """The stranded pilot. Height 1.75. Same joint layout as the OSRS-style game's figures."""
    b = lambda: Mesh(5)
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, .86))
    m = b()
    m.loft([(0, 0, -.1, .186, .135, dark), (0, 0, .05, .174, .122, '#2f2a30'), (0, 0, .11, .17, .118, suit), (0, -.005, .27, .2, .142, suit), (0, 0, .38, .21, .138, suit), (0, .003, .445, .178, .124, trim), (0, .003, .5, .122, .104, dark), (0, 0, .57, .086, .08)], 12, dark)
    m.mat = METAL; m.box((0, -.13, .08), (.08, .03, .06), trim); m.mat = VCOL
    m.box((0, -.142, .33), (.15, .03, .1), dark); m.orb((.04, -.162, .345), .016, '#7affc8'); m.orb((-.04, -.162, .345), .016, visor)
    m.box((0, .19, .3), (.27, .14, .32), dark, .88); m.box((0, .27, .33), (.16, .03, .18), trim); [m.tube((s * .1, .2, .44), (s * .1, .2, .52), .04, .035, 6, trim) for s in (-1, 1)]
    if extra == 'spikes': [m.limb([(s * .19, .02, .43), (s * .29, .04, .58)], [.045, .005], 4, trim) for s in (-1, 1)]
    if extra == 'plates': [m.blob((s * .205, 0, .435), (.105, .118, .065), dark, trim, sub=2, wob=.05) for s in (-1, 1)]
    if extra == 'crystal':
        m.mat = GEM; [m.crystal((s * (.18 + k * .06), .03, .45), (s * (.5 + k * .3), .1, 1), .24 - k * .05, .045, trim) for s in (-1, 1) for k in range(2)]; m.mat = VCOL
    if extra == 'fur': m.loft([(0, 0, .39, .245, .175), (0, 0, .47, .215, .165), (0, 0, .54, .13, .115)], 9, '#f4f8ff', wob=.12)
    if extra == 'gold':
        m.mat = METAL; [m.blob((s * .21, 0, .44), (.108, .12, .072), trim, trim, sub=2, wob=0) for s in (-1, 1)]; m.mat = VCOL; m.orb((0, -.16, .33), .045, '#6af4ff')
    torso = m.build(name + '_torso', hips, **KW)
    m = b()  # bare head and hair: helmets are separate models
    m.loft([(0, -.02, 0, .085, .09), (0, -.025, .05, .125, .13), (0, -.01, .15, .15, .155), (0, 0, .25, .145, .15), (0, .01, .32, .07, .08)], 10, skin)
    for s in (-1, 1): m.box((s * .055, -.158, .155), (.034, .02, .045), '#2a1c16'); m.box((s * .055, -.158, .2), (.055, .025, .014), shade(hair, .8)); m.box((s * .15, 0, .14), (.03, .05, .07), shade(skin, .95))
    m.box((0, -.172, .115), (.034, .05, .055), shade(skin, .94), .6); m.box((0, -.146, .055), (.06, .02, .012), shade(skin, .62))
    m.loft([(0, .035, .13, .158, .148), (0, .03, .2, .172, .165), (0, .012, .29, .15, .158), (0, .015, .365, .07, .08)], 9, hair, wob=.04, jit=.1)
    m.at(.02, -.105, .262, rx=.35, rz=.15); m.box((0, 0, 0), (.2, .055, .055), hair); m.at(); m.build(name + '_head', torso, (0, 0, .56), **KW)
    for side, s in (('L', 1), ('R', -1)):
        m = b(); m.loft([(0, 0, -.295, .046, .05), (0, 0, -.25, .053, .057), (s * .003, 0, -.15, .063, .068, trim), (s * .003, 0, -.125, .065, .07), (s * .002, 0, -.05, .074, .082), (-s * .004, 0, .02, .07, .08), (-s * .022, 0, .062, .046, .058), (-s * .035, 0, .08, .016, .02)], 10, suit); arm = m.build(f'{name}_arm{side}', torso, (s * .222, 0, .385), **KW)
        m = b(); m.loft([(0, -.004, -.25, .036, .04, dark), (0, -.002, -.16, .047, .051, trim), (0, 0, -.13, .05, .054, suit), (0, 0, -.06, .055, .059, suit), (0, 0, .01, .05, .054, suit), (0, 0, .045, .026, .028)], 10, suit); m.blob((0, -.008, -.285), (.043, .054, .062), dark, shade(dark, 1.3), sub=1, wob=.05); m.build(f'{name}_fore{side}', arm, (0, 0, -.27), **KW)
        m = b(); m.loft([(0, 0, -.42, .072, .078), (0, 0, -.2, .09, .096), (0, 0, -.06, .095, .1), (0, 0, .03, .078, .085)], 8, suit); leg = m.build(f'{name}_leg{side}', hips, (s * .105, 0, -.02), **KW)
        m = b(); m.loft([(0, -.03, -.445, .078, .132, '#1e1a20'), (0, -.03, -.41, .078, .132, dark), (0, 0, -.33, .07, .08, dark), (0, 0, -.14, .08, .086, trim), (0, 0, -.09, .074, .08, suit), (0, 0, .03, .072, .076)], 8, suit); m.build(f'{name}_shin{side}', leg, (0, 0, -.4), **KW)


def helm(name, col, trim, visor, kind=0):
    m = Mesh(6); m.loft([(0, -.01, -.02, .15, .16, trim), (0, -.01, .05, .185, .195), (0, 0, .18, .205, .215), (0, .01, .3, .175, .185), (0, .015, .38, .08, .09)], 10, col)
    m.mat = LUME if kind > 3 else METAL; m.loft([(0, -.08, .07, .15, .15), (0, -.085, .1, .168, .165), (0, -.085, .2, .17, .17), (0, -.075, .25, .14, .15)], 10, visor); m.mat = VCOL
    if kind == 1: [m.limb([(s * .12, 0, .3), (s * .22, .05, .46), (s * .2, 0, .56)], [.03, .02, .004], 4, trim) for s in (-1, 1)]
    if kind == 2: m.cap((0, .01, .26), .3, .2, col, trim, 9, '#7afff0', True)
    if kind == 3: [m.tube((s * .1, -.17, .04), (s * .13, -.25, .02), .055, .05, 7, trim) for s in (-1, 1)]
    if kind == 4: m.mat = GEM; [m.crystal((0, .0 + i * .07, .33 - i * .04), (0, .3 + i * .3, 1), .22 - i * .03, .04, trim) for i in range(3)]; m.mat = VCOL
    if kind == 5: m.limb([(0, -.12, .32), (0, 0, .46), (0, .16, .42), (0, .24, .25)], [.02, .045, .04, .01], 4, trim)
    if kind == 6: m.loft([(0, .01, -.05, .22, .23), (0, .01, .04, .24, .25), (0, .01, .1, .2, .21)], 9, '#f4f8ff', wob=.12)
    if kind == 7: m.mat = METAL; m.limb([polar(i * .785, .27, .3) for i in range(9)], .022, 4, trim); m.mat = VCOL
    m.build(name, ao=.3, ground=False)


def oolu(name, skin, belly, robe, trim, hat):
    """Native folk: small, big-headed, wide-eyed."""
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, .42)); m = Mesh(7)
    m.loft([(0, 0, -.3, .27, .24, trim), (0, 0, -.25, .26, .23, robe), (0, 0, .1, .19, .16, robe), (0, 0, .25, .14, .12, trim), (0, 0, .32, .09, .09)], 9, skin); m.box((0, -.19, .02), (.08, .03, .25), trim); torso = m.build(name + '_torso', hips, **KW)
    m = Mesh(8); m.blob((0, 0, .26), (.34, .29, .28), skin, shade(skin, 1.18), sub=2, wob=.03); m.blob((0, -.1, .13), (.2, .19, .12), belly, belly, sub=1, wob=0)
    for s in (-1, 1): m.blob((s * .16, -.235, .27), (.085, .05, .1), '#17131f', '#241c33', sub=2, wob=0); m.orb((s * .14, -.285, .305), .02, '#ffffff'); m.limb([(s * .2, .03, .45), (s * .34, .06, .62), (s * .3, 0, .78)], [.04, .028, .02], 5, skin); m.orb((s * .3, 0, .8), .05, hat[1])
    if hat[0] == 'leaf': m.rosette((0, 0, .5), 6, .38, .13, hat[2], .5, .7, tip=trim, segs=3)
    elif hat[0] == 'cap': m.cap((0, 0, .46), .34, .24, hat[2], hat[1], 9, trim)
    elif hat[0] == 'cone': m.loft([(0, 0, .43, .42, .42), (0, 0, .6, .15, .15), (0, 0, .72, .02, .02)], 9, hat[2])
    elif hat[0] == 'crystal': m.mat = GEM; [m.crystal((x, .02, .48), (x * 3, 0, 1), .26 - abs(x), .045, hat[2]) for x in (-.13, 0, .13)]; m.mat = VCOL
    elif hat[0] == 'hood': m.loft([(0, .05, .1, .37, .3), (0, .05, .32, .38, .33), (0, .04, .52, .22, .22), (0, .1, .62, .04, .05)], 9, hat[2])
    m.build(name + '_head', torso, (0, 0, .3), **KW)
    for side, s in (('L', 1), ('R', -1)):
        m = Mesh(9); m.limb([(0, 0, 0), (s * .03, -.02, -.16), (0, -.04, -.3)], [.055, .045, .035], 6, robe); m.blob((0, -.04, -.33), .05, skin, skin, sub=1, wob=0); m.build(f'{name}_arm{side}', torso, (s * .17, 0, .2), **KW)
        m = Mesh(9); m.loft([(0, -.05, -.24, .075, .12), (0, 0, -.12, .05, .055), (0, 0, 0, .06, .06)], 6, skin); m.build(f'{name}_leg{side}', hips, (s * .11, 0, -.16), **KW)


def drone():
    root = empty('mote'); hips = empty('mote_hips', root, (0, 0, 0)); m = Mesh(3)
    m.blob((0, 0, 0), (.2, .2, .18), '#c9ccd4', '#f4f4f0', sub=2, wob=0); m.mat = METAL; m.limb([polar(i * .628, .25, .0) for i in range(11)], .03, 5, '#e88a3a'); m.mat = VCOL; m.blob((0, -.15, .02), (.11, .07, .1), '#1a2030', '#26304a', sub=2, wob=0); m.orb((0, -.215, .03), .045, '#7af0ff'); m.tube((0, .02, .16), (0, .04, .3), .012, .008, 4, '#8a8c94'); m.orb((0, .04, .32), .03, '#ff7a5a'); m.build('mote_torso', hips, **KW)
    for side, s in (('L', 1), ('R', -1)): m = Mesh(4); m.extrude([(0, -.05, 0), (s * .16, -.02, .03), (s * .16, .07, .03), (0, .06, 0)], (0, 0, .02), '#e88a3a'); m.build(f'mote_wing{side}', hips, (s * .22, 0, .04), **KW)


def quad(name, hz, body, head, legs, tail=None, headat=(0, -.5, .1), s=1.0, legx=.17, legy=.36):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, hz))
    m = Mesh(3); body(m); m.build(name + '_torso', hips, **KW)
    m = Mesh(4); head(m); m.build(name + '_head', hips, headat, **KW)
    for nm, x, y in (('legL', legx, -legy), ('legR', -legx, -legy), ('armL', legx, legy), ('armR', -legx, legy)): m = Mesh(6); legs(m, hz - .08, 1 if x > 0 else -1); m.build(f'{name}_{nm}', hips, (x, y, -.08), **KW)
    if tail: m = Mesh(5); at = tail(m); m.build(name + '_tail', hips, at, **KW)
    root.scale = (s, s, s)


def hexa(name, hz, body, head, legcol, reach=.5, headat=(0, -.4, .05), s=1.0, claws=None, r=.05):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, hz))
    m = Mesh(3); body(m); m.build(name + '_torso', hips, **KW)
    m = Mesh(4); head(m); m.build(name + '_head', hips, headat, **KW)
    for nm, y, a in (('leg', -.22, -.5), ('mid', .02, 0), ('arm', .26, .5)):
        for side, sx in (('L', 1), ('R', -1)): m = Mesh(6); m.limb([(0, 0, 0), (sx * reach * .5, a * reach * .5, .16), (sx * reach * .85, a * reach * .9, -hz * .3), (sx * reach, a * reach, -hz)], [r, r * .85, r * .7, .012], 5, legcol); m.build(f'{name}_{nm}{side}', hips, (sx * .2, y, 0), **KW)
    if claws:
        for side, sx in (('L', 1), ('R', -1)): m = Mesh(7); m.limb([(0, 0, 0), (sx * .22, -.12, .08), (sx * .2, -.34, .05)], [.07, .07, .06], 6, claws[0]); m.blob((sx * .16, -.5, .06), (.15, .22, .12), claws[0], claws[1], sub=1, wob=.1); [m.limb([(sx * .16 + d, -.62, .06), (sx * .16 + d * .6, -.86, .06)], [.055, .006], 4, claws[1]) for d in (-.08, .08)]; m.build(f'{name}_claw{side}', hips, (sx * .25, -.3, .02), **KW)
    root.scale = (s, s, s)


def biped(name, hz, body, head, arm, leg, headat, armat, legx, s=1.0):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, hz)); m = Mesh(3); body(m); torso = m.build(name + '_torso', hips, **KW)
    m = Mesh(4); head(m); m.build(name + '_head', torso, headat, **KW)
    for side, sx in (('L', 1), ('R', -1)): m = Mesh(5); arm(m, sx); m.build(f'{name}_arm{side}', torso, (sx * armat[0], armat[1], armat[2]), **KW); m = Mesh(6); leg(m, sx); m.build(f'{name}_leg{side}', hips, (sx * legx, 0, 0), **KW)
    root.scale = (s, s, s)


def flyer(name, z, body, head, wing, headat, wingat, s=1.0):
    root = empty(name); hips = empty(name + '_hips', root, (0, 0, z)); m = Mesh(3); body(m); m.build(name + '_torso', hips, **KW); m = Mesh(4); head(m); m.build(name + '_head', hips, headat, **KW)
    for side, sx in (('L', 1), ('R', -1)): m = Mesh(5); wing(m, sx); m.build(f'{name}_wing{side}', hips, (sx * wingat[0], wingat[1], wingat[2]), **KW)
    root.scale = (s, s, s)


def barrel(m, rings, n=9, col='#888888', jit=.08):
    m.at(rx=math.pi / 2); m.loft([(0, r[1], r[0], r[2], r[3], *(r[4:])) for r in rings], n, col, jit=jit); m.at()


def eyes(m, x, y, z, r, col, lume=False):
    for s in (-1, 1): m.orb((s * x, y, z), r, col) if lume else (m.blob((s * x, y, z), r, '#17131f', '#17131f', sub=1, wob=0), m.orb((s * x * .95, y - r * .8, z + r * .35), r * .3, '#ffffff'))


def leg4(col, dark, r=.07, foot=.075):
    def f(m, L, s): m.loft([(0, -.04, -L, foot, foot * 1.4, dark), (0, 0, -L + .08, r * .7, r * .75, col), (0, 0, -L * .5, r * .85, r * .9, col), (0, 0, .06, r * 1.5, r * 1.8)], 7, col)
    return f


def thornback(name, fur, dark, thorn, s, crown=None):
    def body(m):
        barrel(m, [(-.55, 0, .12, .14, fur), (-.45, 0, .26, .28, fur), (-.1, .03, .33, .34, fur), (.25, .05, .33, .37, dark), (.48, .02, .2, .24)], 9, dark)
        for i in range(5):
            for x in (-.17, 0, .17): m.limb([(x, -.38 + i * .2, .3 - abs(x) * .3), (x * 1.9, -.28 + i * .2, .62 - abs(x))], [.055, .005], 4, thorn)
        if crown: [m.rosette((x, y, .36), 7, .24, .09, crown, .9, .5, tip='#ffe0f0', segs=2) for x, y in ((0, -.1), (.16, .2), (-.18, .12))]
    def head(m):
        barrel(m, [(-.08, .02, .2, .23, dark), (.14, -.02, .19, .2, fur), (.36, -.07, .12, .12, fur), (.46, -.08, .1, .09, thorn)], 8, thorn); eyes(m, .14, -.2, .08, .04, '')
        for s in (-1, 1): m.limb([(s * .1, -.36, -.1), (s * .24, -.5, -.02), (s * .22, -.56, .18)], [.045, .035, .004], 5, '#efe6c8'); m.extrude([(s * .08, 0, .15), (s * .2, 0, .12), (s * .24, .02, .32)], (0, .04, 0), dark)
        m.limb([(0, -.4, -.02), (0, -.52, .12), (0, -.5, .3)], [.05, .035, .004], 5, thorn)
    quad(name, .55, body, head, leg4(fur, dark), lambda m: (m.limb([(0, 0, 0), (0, .2, .06), (0, .36, -.05)], [.05, .03, .06], 5, dark), (0, .5, .05))[1], (0, -.48, .05), s)


def make(root):
    player('s0', '#d9793a', '#f0e4cc', '#4a4650'); player('s1', '#4f8a70', '#c98a4a', '#3a2f38', extra='plates'); player('s2', '#5a4a9a', '#a8e8f0', '#2c2648'); player('s3', '#6a6a2e', '#c8d85a', '#2e2c1c', extra='plates')
    player('s4', '#a85a78', '#7ae8f0', '#3f2a3a', extra='crystal'); player('s5', '#3a2e34', '#f07a2a', '#1e181c', extra='spikes'); player('s6', '#7aa8d0', '#f0faff', '#3a4a68', extra='fur'); player('s7', '#efe6d0', '#dba82e', '#4a5a6a', extra='gold')
    for i, a in enumerate((('#4f8a70', '#c98a4a', '#ffb648'), ('#5a4a9a', '#a8e8f0', '#7afff0'), ('#6a6a2e', '#c8d85a', '#b8ff4a'), ('#a85a78', '#7ae8f0', '#ff9ad8'), ('#3a2e34', '#f07a2a', '#ff9a3a'), ('#7aa8d0', '#f0faff', '#a8f0ff'), ('#efe6d0', '#dba82e', '#6af4ff'))): helm(f'h{i + 1}', *a, i + 1)
    oolu('n1', '#5cb89a', '#d8f0c8', '#8a4a6a', '#f0c86a', ('leaf', '#ffb0d8', '#2f9a7c')); oolu('n2', '#8a7ae0', '#e0d8ff', '#3a3a78', '#7ae8f0', ('cap', '#5ff0f0', '#c25a9a')); oolu('n3', '#9ab04a', '#e8f0b0', '#6a5030', '#e0913a', ('cone', '#b8ff4a', '#a08a58')); oolu('n4', '#e09aa8', '#ffe4e0', '#6a4458', '#6ae8f0', ('crystal', '#ff7ac0', '#a884ff'))
    oolu('n5', '#b0583a', '#f0c090', '#2e262a', '#ffc04a', ('hood', '#ff8a2a', '#4a2a2a')); oolu('n6', '#8ac0e0', '#f0faff', '#c8d8f0', '#6a60a8', ('hood', '#8affe0', '#f0f6ff')); oolu('n7', '#d8c088', '#fff4d8', '#efe6d0', '#dba82e', ('leaf', '#6af4ff', '#dba82e'))
    drone()
    # zone 1
    def b(m): m.blob((0, .08, .06), (.32, .4, .24), '#2a5a5a', '#5cc0a0', wob=.06); m.blob((0, .02, .22), (.2, .28, .12), '#8a3a6a', '#d86a9a', sub=1, wob=.1); [m.limb([(0, -.15 + i * .18, .28), (0, -.08 + i * .18, .42)], [.04, .004], 4, '#f0b0c8') for i in range(4)]
    def h(m): m.blob((0, -.06, .02), (.19, .18, .15), '#2a5a5a', '#4aa08a', sub=1, wob=.05); eyes(m, .1, -.19, .07, .045, '#ffe07a', True); [m.limb([(s * .07, -.2, -.04), (s * .13, -.34, -.05), (s * .04, -.42, -.05)], [.03, .025, .004], 4, '#f0e0c0') for s in (-1, 1)]; [m.limb([(s * .08, -.1, .14), (s * .2, -.28, .34)], [.015, .006], 3, '#8a3a6a') for s in (-1, 1)]
    hexa('m1a', .3, b, h, '#24484a', .42, (0, -.3, .06), .95)
    thornback('m1b', '#7a5a78', '#4a3650', '#d8b88a', .95); thornback('b1', '#5a3a62', '#38243e', '#f0c0a0', 2.3, '#e05a94')
    # zone 2
    def b(m): m.blob((0, .05, 0), (.27, .34, .2), '#3a2a5a', '#7a62a8', sub=2, wob=.08); m.cap((0, .05, .12), .5, .34, '#c25a9a', '#5ff0f0', 11, '#ffe0f4', True)
    def h(m): m.blob((0, -.05, -.02), (.16, .16, .13), '#5a4a80', '#a890d0', sub=1, wob=.05); eyes(m, .08, -.17, .03, .035, '#8affc8', True); [m.limb([(s * .05, -.16, -.08), (s * .07, -.26, -.16)], [.025, .004], 4, '#f0e0f0') for s in (-1, 1)]
    hexa('m2a', .3, b, h, '#5a4a80', .45, (0, -.34, .02), 1)
    def stalker(name, cap, under, st, s, big):
        def b(m): m.loft([(0, 0, -.1, .18, .15), (0, 0, .2, .16, .14), (0, 0, .6, .24, .18), (0, 0, .75, .1, .1)], 9, st); m.loft([(0, 0, .3, .3, .26), (0, 0, .36, .2, .18)], 9, '#e6d8f0'); big and [m.cap((.25 * math.cos(i * 1.3), .22 * math.sin(i * 1.3) + .05, .35 + i * .08), .16, .1, cap, under, 7, None, True) for i in range(5)]
        def h(m): m.blob((0, 0, .1), (.17, .16, .16), st, '#e6d8f0', sub=1, wob=.05); eyes(m, .08, -.14, .1, .04, '#ff7ab0', True); m.cap((0, .02, .18), .5, .42, cap, under, 12, '#ffffff', True)
        def a(m, s): m.limb([(0, 0, 0), (s * .1, 0, -.3), (s * .04, -.1, -.66)], [.07, .055, .06], 6, st); [m.limb([(s * .04 + d, -.12, -.64), (s * .04 + d * 1.6, -.2, -.84)], [.025, .004], 4, '#3a2a5a') for d in (-.05, 0, .05)]
        def l(m, s): m.limb([(0, 0, 0), (s * .03, .05, -.4), (0, 0, -.76)], [.09, .06, .05], 6, st); m.blob((0, -.06, -.79), (.09, .15, .05), st, st, sub=1)
        biped(name, .82, b, h, a, l, (0, 0, .76), (.24, 0, .62), .1, s)
    stalker('m2b', '#4a78d8', '#9af0ff', '#a890c8', .95, False); stalker('b2', '#8a3ab0', '#6affc0', '#8a74a4', 2.5, True)
    # zone 3
    def b(m): barrel(m, [(-.2, 0, .1, .1, '#3a3416'), (0, .02, .15, .16, '#d8c83a'), (.2, -.02, .13, .14, '#3a3416'), (.38, -.1, .12, .12, '#d8c83a'), (.55, -.22, .07, .07, '#3a3416'), (.72, -.4, .01, .01)], 8); m.orb((0, .4, -.22), .07, '#b8ff4a'); [m.limb([(s * .08, -.05 + i * .1, -.08), (s * .2, -.02 + i * .1, -.24), (s * .14, 0 + i * .1, -.44)], [.02, .015, .005], 3, '#3a3416') for s in (-1, 1) for i in range(3)]
    def h(m): m.blob((0, -.08, 0), (.13, .13, .12), '#3a3416', '#6a5e20', sub=1, wob=.04); eyes(m, .1, -.12, .03, .07, '#ff6a4a', True); [m.limb([(s * .04, -.18, .06), (s * .12, -.34, .16)], [.012, .004], 3, '#3a3416') for s in (-1, 1)]
    def w(m, s): [m.leaf((0, y, 0), (0 if s > 0 else math.pi) + s * a, L, .13, '#c8e8c0', .15, .1, 3, .05, tip='#eefff0') for y, a, L in ((0, -.25, .75), (.1, .35, .55))]
    flyer('m3a', 1.05, b, h, w, (0, -.22, .02), (.08, 0, .13), 1)
    def b(m): barrel(m, [(-.7, 0, .15, .1, '#4a5a24'), (-.4, 0, .3, .17, '#4a5a24'), (.1, 0, .34, .19, '#5e7030'), (.6, 0, .2, .13, '#4a5a24'), (.8, 0, .1, .08)], 9); [m.limb([(x, -.5 + i * .2, .14), (x * 1.2, -.42 + i * .2, .3)], [.05, .004], 4, '#2e3818') for i in range(6) for x in (-.13, .13)]
    def h(m): barrel(m, [(-.1, 0, .22, .13, '#4a5a24'), (.2, -.01, .19, .1, '#5e7030'), (.65, -.03, .12, .05, '#8a9a4a'), (.72, -.03, .08, .03)], 8); m.box((0, -.4, -.1), (.22, .55, .05), '#b8a878'); eyes(m, .12, -.12, .13, .05, '#ffd040', True); [m.limb([(s * (.15 - i * .015), -.28 - i * .11, -.02), (s * (.16 - i * .015), -.28 - i * .11, -.12)], [.022, .003], 4, '#fff8e0') for s in (-1, 1) for i in range(4)]
    quad('m3b', .3, b, h, leg4('#4a5a24', '#2e3818', .06), lambda m: (m.limb([(0, 0, 0), (0, .4, .02), (0, .85, -.08), (0, 1.2, -.12)], [.13, .1, .05, .01], 6, '#4a5a24'), (0, .7, 0))[1], (0, -.65, .03), 1.05, .27, .42)
    def b(m): m.loft([(0, 0, -.3, .9, .9, '#3a4a1c'), (0, 0, .2, .75, .75, '#4f6a24'), (0, 0, .8, .55, .55, '#6a8a30'), (0, 0, 1.1, .6, .6)], 11, '#8aa83a', wob=.08); [m.blob(polar(i * 1.3, .68 - .03 * i, .1 + i * .12), .13, '#e0913a', '#f5e07a', sub=1, wob=0) for i in range(6)]
    def h(m):
        m.loft([(0, 0, -.1, .55, .55, '#6a8a30'), (0, 0, .25, .8, .8, '#8aa83a'), (0, 0, .55, .95, .95, '#c04a5a'), (0, 0, .5, .75, .75, '#e06a78'), (0, 0, .1, .4, .4)], 12, '#5a1428'); [m.limb([polar(i * .524, .88, .5), polar(i * .524, .7, .95)], [.09, .006], 5, '#fff4d0') for i in range(12)]; [m.limb([polar(a, .85, .4), polar(a, 1.1, .8), polar(a, 1.0, 1.15)], [.06, .05, .04], 5, '#6a8a30') for a in (-1.0, -2.14)]; [m.orb(polar(a, 1.0, 1.2), .13, '#ffd040') for a in (-1.0, -2.14)]
    def a(m, s): m.limb([(0, 0, 0), (s * .5, -.2, .5), (s * 1.0, -.5, .5), (s * 1.2, -.9, 0), (s * 1.0, -1.2, -.2)], [.18, .15, .12, .08, .02], 6, ('#4f6a24', '#a8c84a')); [m.blob((s * (.6 + i * .2), -.35 - i * .15, .42 - i * .1), .07, '#e06a78', '#ffa8b0', sub=1, wob=0) for i in range(3)]
    def l(m, s): m.limb([(0, 0, .1), (s * .5, .3, -.05), (s * 1.1, .5, -.25)], [.25, .18, .03], 6, '#3a4a1c')
    biped('b3', .35, b, h, a, l, (0, 0, 1.1), (.55, 0, .5), .5, 1.55)
    # zone 4
    def b(m): barrel(m, [(-.35, 0, .08, .07, '#e07898'), (-.1, 0, .16, .13, '#c25a80'), (.2, 0, .12, .1, '#8a4468'), (.55, 0, .02, .02)], 7); [m.leaf((0, .4, 0), 1.57 + a, .55, .07, '#8a4468', .1, .1, 2, tip='#ffb0dc') for a in (-.25, .25)]
    def h(m): m.blob((0, -.05, .02), (.1, .13, .1), '#c25a80', '#f09ab8', sub=1, wob=.03); m.limb([(0, -.14, .02), (0, -.42, -.04)], [.05, .004], 5, '#ffe8c8'); eyes(m, .07, -.1, .06, .03, '#6ae8f0', True); m.mat = GEM; m.crystal((0, .04, .08), (0, .8, 1), .3, .04, '#6ae8f0'); m.mat = VCOL
    def w(m, s): m.extrude([(0, -.12, 0), (s * .6, -.3, .06), (s * 1.15, .05, .04), (s * .7, .08, .03), (s * .35, .22, .02), (0, .2, 0)], (0, 0, .025), '#d86a94'); m.mat = GEM; [m.crystal((s * (.45 + i * .22), -.24 + i * .1, .05), (s * .6, -1, 0), .24, .035, '#6ae8f0') for i in range(4)]; m.mat = VCOL
    flyer('m4a', 1.15, b, h, w, (0, -.38, .03), (.1, 0, .06), 1)
    def b(m):
        m.blob((0, .02, .05), (.45, .52, .3), '#7a5060', '#d8a090', sub=2, wob=.08); m.mat = GEM; [m.crystal((x, y, .25), (x * 1.4, y * 1.2, 1), L, .1, c, '#ffffff') for x, y, L, c in ((0, 0, .7, '#ff7ac0'), (.2, .15, .5, '#a884ff'), (-.22, .1, .5, '#a884ff'), (.12, -.25, .45, '#6ae8f0'), (-.14, -.25, .42, '#ff7ac0'), (0, .32, .45, '#6ae8f0'))]; m.mat = VCOL
    def h(m): m.blob((0, -.12, 0), (.17, .22, .15), '#8a6070', '#c8a0a0', sub=1, wob=.05); m.limb([(0, -.3, .02), (0, -.4, -.06)], [.08, .02], 5, '#efd8c0'); eyes(m, .12, -.22, .07, .035, '#ffd070', True)
    quad('m4b', .4, b, h, leg4('#8a6070', '#5a3a4a', .09, .1), None, (0, -.48, .0), 1.1, .3, .32)
    def golem(name, rk, rl, gem, eye, s, lume=False, spikes=8, hr=.24):
        def cr(m, p, d, L, r, c): m.mat = LUME if lume else GEM; m.crystal(p, d, L, r, c, '#ffffff' if not lume else None); m.mat = VCOL
        def b(m): m.blob((0, 0, .1), (.32, .26, .22), rk, rl, sub=1, wob=.2); m.blob((0, 0, .55), (.5, .36, .42), rk, rl, sub=2, wob=.2); [cr(m, (.36 * math.cos(i * 2.4), .16 + .1 * math.sin(i * 2.4), .6 + .04 * (i % 5)), (math.cos(i * 2.4), .9, 1.1), .3 + .12 * (i % 3), .08, gem[i % len(gem)]) for i in range(spikes)]; m.orb((0, -.33, .55), .09, eye)
        def h(m): m.blob((0, -.03, .1), (hr, hr * .9, hr * .9), rk, rl, sub=1, wob=.15); eyes(m, .1, -.2, .12, .045, eye, True); [cr(m, (x, .02, .22), (x * 2, .1, 1), .34, .06, gem[0]) for x in (-.12, 0, .12)]
        def a(m, s): m.blob((s * .06, 0, 0), .2, rk, rl, sub=1, wob=.2); m.blob((s * .1, 0, -.35), (.13, .13, .22), rk, rl, sub=1, wob=.15); m.blob((s * .1, -.04, -.75), (.23, .22, .25), rk, rl, sub=1, wob=.2); cr(m, (s * .2, 0, .08), (s, 0, 1), .35, .07, gem[-1])
        def l(m, s): m.blob((0, 0, -.18), (.16, .16, .22), rk, rl, sub=1, wob=.15); m.blob((0, -.04, -.5), (.2, .24, .16), rk, rl, sub=1, wob=.15)
        biped(name, .62, b, h, a, l, (0, -.05, .9), (.55, 0, .68), .22, s)
    golem('b4', '#5e3c50', '#c08a8e', ['#ff7ac0', '#a884ff', '#6ae8f0'], '#fff0a0', 2.2, spikes=16)
    # zone 5
    def hound(m): barrel(m, [(-.55, 0, .1, .12, '#2a2024'), (-.4, 0, .19, .21, '#3a2c30'), (0, -.02, .16, .18, '#2a2024'), (.4, 0, .17, .19, '#3a2c30'), (.55, 0, .08, .1)], 8); [m.limb([(0, -.45 + i * .16, .17), (0, -.36 + i * .16, .4)], [.05, .004], 4, '#ff8a2a') for i in range(6)]; m.mat = LUME; [m.box((s * .165, -.3 + i * .2, .03), (.03, .03, .16), '#ff8a2a') for s in (-1, 1) for i in range(4)]; m.mat = VCOL
    def h(m): barrel(m, [(-.1, .02, .14, .16, '#3a2c30'), (.12, .02, .14, .14, '#3a2c30'), (.35, -.02, .07, .07, '#2a2024'), (.42, -.02, .05, .05)], 7); eyes(m, .08, -.17, .1, .035, '#ffc04a', True); m.box((0, -.28, -.09), (.1, .24, .04), '#2a2024'); [m.limb([(s * .07, .02, .12), (s * .15, .12, .4)], [.05, .004], 4, '#5a4648') for s in (-1, 1)]; [m.limb([(s * .05, -.36, -.03), (s * .05, -.37, -.13)], [.02, .003], 4, '#fff0d0') for s in (-1, 1)]
    def tl(m): m.limb([(0, 0, 0), (0, .25, .12), (0, .5, .3)], [.05, .05, .02], 5, '#3a2c30'); m.orb((0, .52, .33), .09, '#ff8a2a'); return (0, .5, .08)
    quad('m5a', .62, hound, h, leg4('#2a2024', '#ff7a2a', .055, .06), tl, (0, -.52, .12), 1.05, .13, .36)
    def b(m): m.blob((0, 0, .08), (.5, .4, .26), '#2a2024', '#6a4a48', sub=2, wob=.14); [m.orb((x, y, .3), .06, '#ff8a2a') for x, y in ((0, 0), (.22, .1), (-.24, .06), (.05, .22))]; [m.limb([(x, .1, .25), (x * 1.4, .16, .5)], [.09, .06], 6, '#5a4648') for x in (-.2, .2)]
    def h(m): [m.limb([(s * .08, 0, 0), (s * .1, -.06, .24)], [.025, .02], 4, '#6a4a48') for s in (-1, 1)]; [m.orb((s * .1, -.06, .27), .05, '#ffc04a') for s in (-1, 1)]; m.box((0, -.06, -.05), (.2, .06, .06), '#1a1216')
    hexa('m5b', .34, b, h, '#4a3438', .55, (0, -.32, .08), 1.1, ('#5a3a38', '#d0603a'), .06)
    def b(m): barrel(m, [(-.8, 0, .16, .17, '#7a2a20'), (-.4, 0, .3, .32, '#5a2020'), (.1, 0, .34, .36, '#5a2020'), (.6, 0, .2, .22, '#7a2a20'), (.8, 0, .12, .12)], 10); [m.limb([(0, -.7 + i * .2, .28), (0, -.55 + i * .2, .62)], [.08, .005], 4, '#ff8a2a') for i in range(7)]; m.mat = LUME; [m.box((0, -.6 + i * .2, -.31 + abs(i - 3) * .03), (.3, .06, .04), '#ffb040') for i in range(6)]; m.mat = VCOL
    def h(m):
        m.limb([(0, .15, -.15), (0, -.25, .25), (0, -.5, .7), (0, -.75, .95)], [.2, .16, .14, .15], 8, ('#7a2a20', '#5a2020')); m.at(0, -.75, 1.0); barrel(m, [(-.12, 0, .17, .17, '#5a2020'), (.15, 0, .18, .16, '#7a2a20'), (.5, -.03, .1, .08, '#a83a24'), (.58, -.03, .06, .05)], 8); eyes(m, .13, -.2, .1, .045, '#ffe07a', True); m.box((0, -.35, -.15), (.18, .4, .06), '#5a2020'); m.orb((0, -.3, -.09), .07, '#ffb040'); [m.limb([(s * .1, .05, .12), (s * .22, .35, .3), (s * .2, .6, .55)], [.06, .04, .004], 5, '#efd8b0') for s in (-1, 1)]; m.at()
    def tl(m): m.limb([(0, 0, 0), (0, .5, -.05), (.15, 1.0, -.1), (0, 1.5, .1)], [.16, .12, .08, .03], 7, ('#7a2a20', '#5a2020')); m.orb((0, 1.52, .12), .13, '#ff8a2a'); return (0, .75, 0)
    quad('b5', .75, b, h, leg4('#7a2a20', '#2a1414', .11, .13), tl, (0, -.75, .1), 1.9, .3, .5)
    r5 = bpy.data.objects['b5_hips']
    for side, s in (('L', 1), ('R', -1)):
        m = Mesh(8); m.limb([(0, 0, 0), (s * .7, -.1, .5), (s * 1.5, .1, .35)], [.09, .06, .015], 5, '#5a2020'); [m.quad([(0, .1 + k * .2, 0), (s * (.7 - k * .1), -.1 + k * .15, .5 - k * .1), (s * (1.5 - k * .25), .1 + k * .3, .35 - k * .15), (s * (1.0 - k * .2), .55 + k * .1, .15 - k * .05)], c) for k, c in ((0, '#d0502a'),)]; m.quad([(0, .1, 0), (s * 1.0, .55, .15), (s * .5, .7, .05), (0, .45, 0)], '#f07a2a'); m.build(f'b5_wing{side}', r5, (s * .2, -.2, .25), **KW)
    # zone 6
    def b(m): barrel(m, [(-.5, 0, .1, .13, '#c8d8ec'), (-.35, 0, .19, .22, '#e8f2ff'), (0, -.02, .16, .18, '#a8bcdc'), (.4, 0, .18, .2, '#c8d8ec'), (.55, 0, .08, .1)], 8); ice(m, 7)
    def ice(m, n): m.mat = GEM; [m.crystal((0, -.42 + i * .14, .16), (0, .7, 1), .34 - abs(i - 2) * .04, .05, '#7ac8f0', '#ffffff', 5) for i in range(n)]; m.mat = VCOL
    def h(m): m.limb([(0, .08, -.05), (0, -.1, .2), (0, -.16, .38)], [.12, .09, .09], 7, '#c8d8ec'); m.at(0, -.18, .42); barrel(m, [(-.08, 0, .11, .11, '#e8f2ff'), (.12, 0, .1, .1, '#c8d8ec'), (.3, -.02, .05, .05, '#6a60a8')], 7); eyes(m, .07, -.1, .05, .03, '#8affe0', True); m.mat = GEM; [m.crystal((s * .06, .04, .08), (s * .5, .8, 1), .36, .035, '#a4d8f8', '#ffffff', 5) for s in (-1, 1)]; m.mat = VCOL; m.at()
    def tl(m): m.limb([(0, 0, 0), (0, .3, -.1), (0, .6, .08), (0, .8, .3)], [.05, .06, .07, .01], 6, '#e8f2ff'); return (0, .5, .06)
    quad('m6a', .72, b, h, leg4('#a8bcdc', '#6a60a8', .05, .06), tl, (0, -.48, .1), 1.05, .13, .36)
    golem('m6b', '#6a94c0', '#e8f6ff', ['#9ad8f8'], '#8affe0', 1.15, spikes=7)
    def b(m): m.blob((0, .35, .15), (.42, .6, .4), '#5a60a0', '#c8d0f8', sub=2, wob=.06); m.loft([(0, -.2, 0, .2, .2), (0, -.25, .35, .14, .13), (0, -.28, .75, .2, .16), (0, -.28, .92, .08, .08)], 9, '#e8f2ff'); m.mat = GEM; [m.crystal((.2 * math.cos(i), .4 + .3 * math.sin(i), .45), (math.cos(i) * .6, math.sin(i) * .5, 1), .5, .07, '#7ac8f0', '#ffffff') for i in range(7)]; m.mat = VCOL; [m.limb([(s * .18, -.28, .75), (s * .4, -.45, .5), (s * .3, -.7, .55)], [.06, .05, .03], 5, '#e8f2ff') for s in (-1, 1)]
    def h(m): m.blob((0, 0, .12), (.14, .14, .17), '#c8d8f0', '#ffffff', sub=2, wob=.02); eyes(m, .06, -.12, .13, .03, '#8affe0', True); m.mat = GEM; [m.crystal((.1 * math.cos(a), .06 + .08 * math.sin(a), .2), (math.cos(a) * .8, .2, 1.2), .45, .04, '#8af0f8', '#ffffff', 5) for a in (.1, .8, 1.57, 2.34, 3.04)]; m.mat = VCOL
    hexa('b6', .7, b, h, '#7a88c8', .95, (0, -.28, .92), 2.0, None, .07)
    # zone 7
    def b(m): m.blob((0, 0, 0), .25, '#d8ccb0', '#fff8e8', sub=2, wob=0); m.mat = METAL; m.limb([(math.cos(i * .524) * .38, 0, math.sin(i * .524) * .38) for i in range(13)], .04, 5, '#dba82e'); m.mat = VCOL; m.limb([(0, .05, -.22), (0, .1, -.55)], [.08, .004], 5, '#a89a80')
    def h(m): m.blob((0, 0, 0), (.15, .09, .15), '#2a3440', '#3a4a5a', sub=1, wob=0); m.orb((0, -.07, 0), .085, '#ff5a4a')
    def w(m, s): m.mat = METAL; m.extrude([(0, -.04, .05), (s * .4, -.1, .2), (s * .55, 0, -.02), (s * .2, .05, -.1)], (0, .05, 0), '#dba82e'); m.mat = VCOL; m.orb((s * .5, 0, .03), .05, '#6af4ff')
    flyer('m7a', 1.2, b, h, w, (0, -.2, .02), (.36, 0, 0), 1.05)
    def warden(name, s, boss):
        def b(m):
            m.loft([(0, 0, -.1, .26, .2, '#a89a80'), (0, 0, .1, .2, .16, '#4a5a6a'), (0, 0, .3, .36, .25, '#efe6d0'), (0, 0, .7, .46, .3, '#efe6d0'), (0, 0, .85, .2, .16)], 8, '#a89a80'); m.orb((0, -.3, .52), .11, '#6af4ff'); m.mat = METAL; [m.blob((sx * .45, 0, .75), (.2, .2, .15), '#8a6a1c', '#ffd860', sub=1, wob=0) for sx in (-1, 1)]; m.mat = VCOL
            if boss: m.mat = METAL; [m.limb([(math.cos(i * .524) * R, .35, .75 + math.sin(i * .524) * R) for i in range(13)], .05, 5, '#ffd860') for R in (.75, 1.0)]; m.mat = VCOL; [m.orb((math.cos(i * .785) * 1.0, .33, .75 + math.sin(i * .785) * 1.0), .08, '#6af4ff') for i in range(8)]
        def h(m): m.loft([(0, 0, 0, .13, .13), (0, 0, .2, .18, .18), (0, 0, .38, .12, .14), (0, .04, .52, .03, .05)], 7, '#efe6d0'); m.mat = LUME; m.box((0, -.17, .2), (.2, .05, .06), '#ff5a4a' if not boss else '#6af4ff'); m.mat = METAL; [m.limb([(sx * .15, 0, .3), (sx * .3, .05, .55)], [.04, .005], 4, '#dba82e') for sx in (-1, 1)]; m.mat = VCOL
        def a(m, s): m.limb([(0, 0, 0), (s * .1, .03, -.35), (s * .06, -.08, -.75)], [.12, .09, .11], 7, ['#efe6d0', '#4a5a6a', '#efe6d0']); m.blob((s * .06, -.1, -.85), .13, '#a89a80', '#dba82e', sub=1, wob=0); m.mat = LUME; m.limb([(s * .06, -.2, -.85), (s * .06, -.75 if boss else -.5, -.85)], [.05, .004], 4, '#6af4ff'); m.mat = VCOL
        def l(m, s): m.limb([(0, 0, .05), (s * .04, -.03, -.4), (0, .02, -.8)], [.13, .09, .1], 7, ['#a89a80', '#4a5a6a', '#efe6d0']); m.box((0, -.08, -.83), (.2, .36, .1), '#dba82e')
        biped(name, .88, b, h, a, l, (0, 0, .85), (.5, 0, .7), .18, s)
    warden('m7b', 1.05, False); warden('b7', 2.4, True)
    # critters
    def crit(name, hz, body, head, legs, headat, s, tail=None, lx=.1, ly=.14): quad(name, hz, body, head, legs, tail, headat, s, lx, ly)
    crit('c1', .2, lambda m: (m.blob((0, .05, .05), (.18, .24, .19), '#d8c8b0', '#f8e8c8', wob=.05), m.blob((0, .3, .1), .09, '#f08ab0', '#ffc0d8', sub=1)), lambda m: (m.blob((0, -.06, .06), (.13, .14, .12), '#e8d8b8', '#fff0d0', wob=.03), eyes(m, .08, -.15, .09, .035, ''), [m.leaf((s * .05, 0, .15), 1.57 + s * .5, .42, .07, '#5cc49a', 1.6, .9, 3, tip='#f08ab0') for s in (-1, 1)]), leg4('#e8d8b8', '#c8a888', .035, .045), (0, -.18, .1), 1)
    def w(m, s): [m.leaf((0, y, 0), (0 if s > 0 else math.pi) + s * a, L, .2, '#7a5ad8', .3, .2, 3, .08, tip='#8af0f0') for y, a, L in ((0, -.3, .5), (.06, .5, .38))]
    flyer('c2', .75, lambda m: (m.blob((0, .05, 0), (.09, .2, .09), '#d8c8f0', '#ffffff', sub=1), m.orb((0, .24, -.02), .06, '#5ff0f0')), lambda m: (m.blob((0, -.04, 0), .09, '#e8d8ff', '#ffffff', sub=1), eyes(m, .06, -.1, .02, .03, ''), [m.limb([(s * .03, -.06, .06), (s * .12, -.16, .22)], [.01, .015], 3, '#c25a9a') for s in (-1, 1)]), w, (0, -.16, .03), (.05, 0, .06), 1)
    crit('c3', .16, lambda m: (m.blob((0, 0, .04), (.24, .25, .17), '#6a9a2a', '#c8f05a', wob=.04), [m.orb(polar(i * 1.7, .12, .18), .03, '#ffe07a') for i in range(4)]), lambda m: (m.blob((0, -.04, .02), (.2, .13, .11), '#8aba3a', '#d0f06a', sub=1, wob=.03), [m.blob((s * .12, -.04, .13), .065, '#d0f06a', '#f0ffb0', sub=1, wob=0) for s in (-1, 1)], eyes(m, .12, -.09, .14, .035, '')), lambda m, L, s: (m.limb([(0, 0, 0), (s * .12, .04, .02), (s * .14, -.02, -L)], [.05, .04, .03], 5, '#6a9a2a'), m.blob((s * .14, -.05, -L + .01), (.06, .08, .02), '#c8f05a', '#c8f05a', sub=1)), (0, -.2, .08), 1, None, .16, .13)
    hexa('c4', .18, lambda m: (setattr(m, 'mat', GEM), m.blob((0, .06, .05), (.22, .28, .17), '#5a9ae0', '#ffa8e8', sub=1, wob=.04, jit=.25), setattr(m, 'mat', VCOL)), lambda m: (m.blob((0, -.03, 0), .09, '#3a3458', '#5a5480', sub=1), eyes(m, .05, -.1, .03, .025, '#fff0a0', True), m.limb([(0, -.08, .04), (0, -.2, .1), (0, -.22, .24)], [.03, .025, .004], 4, '#3a3458')), '#3a3458', .26, (0, -.26, .02), 1, None, .025)
    crit('c5', .13, lambda m: (barrel(m, [(-.24, 0, .07, .06, '#e8703a'), (0, 0, .12, .09, '#c04a2a'), (.25, 0, .06, .05)], 7), [m.limb([(0, -.18 + i * .1, .07), (0, -.13 + i * .1, .17)], [.03, .003], 4, '#ffc04a') for i in range(5)]), lambda m: (m.blob((0, -.07, .01), (.1, .13, .07), '#c04a2a', '#f08a4a', sub=1, wob=.02), eyes(m, .07, -.09, .06, .03, '#ffe07a', True)), lambda m, L, s: m.limb([(0, 0, 0), (s * .12, 0, .02), (s * .15, -.04, -L - .02)], [.03, .025, .03], 4, '#e8703a'), (0, -.24, .02), 1.15, lambda m: (m.limb([(0, 0, 0), (.08, .2, 0), (-.04, .42, .04), (.06, .55, .12)], [.05, .04, .025, .005], 5, ('#c04a2a', '#ffc04a')), (0, .24, 0))[1], .08, .14)
    crit('c6', .2, lambda m: m.blob((0, 0, .1), (.27, .27, .25), '#c8dcf0', '#ffffff', wob=.12), lambda m: (eyes(m, .08, -.02, .05, .035, ''), m.blob((0, -.04, -.01), .03, '#6a60a8', '#6a60a8', sub=1), [m.limb([(s * .1, .06, .16), (s * .15, .06, .34)], [.05, .01], 5, '#c8b8f0') for s in (-1, 1)]), leg4('#c8dcf0', '#6a60a8', .03, .045), (0, -.24, .12), 1)
    flyer('c7', .8, lambda m: (m.orb((0, 0, 0), .13, '#8af8ff', 2), m.mat == 0 and m.limb([(0, .08, -.05), (0, .24, -.1), (0, .4, 0)], [.06, .035, .004], 5, '#ffe88a')), lambda m: eyes(m, .05, -.02, 0, .03, ''), lambda m, s: m.leaf((0, 0, 0), (0 if s > 0 else math.pi), .4, .13, '#ffe88a', .5, .3, 3, .1, tip='#ffffff'), (0, -.1, .02), (.08, 0, .04), 1)
    finish('creatures', root, 3)
