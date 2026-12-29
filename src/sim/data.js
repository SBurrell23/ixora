// Every number and name in the game. Zones are numbered 1 to 7; most things come in seven steps, one per zone.
export const Z = [1, 2, 3, 4, 5, 6, 7]
export const BASE = [0, 1, 6, 12, 18, 24, 30, 36] // the level each zone is meant for
export const XPZ = [0, 10, 17, 27, 39, 52, 67, 84] // xp for one gathered thing in each zone
export const MAX_LEVEL = 50

export const SKILLS = {
  combat: { name: 'Combat', icon: 'weapon3', color: '#e8604a', blurb: 'Hit harder and more often. Fight creatures to train it.' },
  vitality: { name: 'Vitality', icon: 'serum4', color: '#f07a9a', blurb: 'More health. Grows whenever you fight.' },
  foraging: { name: 'Foraging', icon: 'fib1', color: '#8ad06a', blurb: 'Gather fibres and food plants.' },
  logging: { name: 'Logging', icon: 'hatchet2', color: '#c8925a', blurb: 'Fell alien trees. Better hatchets open harder wood.' },
  mining: { name: 'Mining', icon: 'pick2', color: '#a8b0c0', blurb: 'Break ore and minerals from rock.' },
  fishing: { name: 'Fishing', icon: 'fish2', color: '#5ab8e8', blurb: 'Catch what swims in pools of water, acid and lava.' },
  trapping: { name: 'Trapping', icon: 'snare3', color: '#d8b04a', blurb: 'Snare small fauna for fluff, gel, lenses and oil.' },
  cooking: { name: 'Cooking', icon: 'stew1', color: '#f0a04a', blurb: 'Turn catches and crops into meals that heal.' },
  crafting: { name: 'Crafting', icon: 'rope', color: '#d88ab8', blurb: 'Suits, rope, traps and cloth at the workbench.' },
  metallurgy: { name: 'Metallurgy', icon: 'bar1', color: '#f0784a', blurb: 'Smelt bars and forge tools and blades.' },
  engineering: { name: 'Engineering', icon: 'circuit', color: '#6ad8c0', blurb: 'Salvage wreckage; build circuits, guns and ship systems.' },
  xenology: { name: 'Xenology', icon: 'data', color: '#b08af0', blurb: 'Scan life and ruins; brew serums from what you learn.' },
}
export const SKILL_IDS = Object.keys(SKILLS)
const need = (l) => Math.round(34 * 1.1 ** (l - 1) + 14 * (l - 1)) // xp from level l to l+1
const TOTAL = [0, 0]; for (let l = 1; l < MAX_LEVEL; l++) TOTAL[l + 1] = TOTAL[l] + need(l)
export const xpFor = (l) => TOTAL[Math.max(1, Math.min(MAX_LEVEL, l))]
export const levelOf = (xp) => { let l = 1; while (l < MAX_LEVEL && xp >= TOTAL[l + 1]) l++; return l }

export const ZONES = [null,
  { id: 1, name: 'Crashfall Glade', theme: 'Teal jungle where your ship came down', color: '#4fc09a', boss: 'b1' },
  { id: 2, name: 'Glowcap Hollows', theme: 'A dusk forest of giant glowing mushrooms', color: '#a07af0', boss: 'b2' },
  { id: 3, name: 'The Mirefen', theme: 'Toxic swamp, stilt roots and acid pools', color: '#b8c84a', boss: 'b3' },
  { id: 4, name: 'Shardspine Ridge', theme: 'Rose canyons grown over with crystal', color: '#f08ab0', boss: 'b4' },
  { id: 5, name: 'Cinder Barrens', theme: 'Ash fields, burning trees and lava rivers', color: '#f0803a', boss: 'b5' },
  { id: 6, name: 'Frostveil Expanse', theme: 'Frozen tundra under an aurora', color: '#9ad8f8', boss: 'b6' },
  { id: 7, name: 'The Elder Canopy', theme: 'Golden woods over precursor ruins', color: '#ffd860', boss: 'b7' },
]

// -- items ---------------------------------------------------------------------------------------------------------
export const ITEMS = {}
const item = (id, name, kind, zone, value, more = {}) => (ITEMS[id] = { id, name, kind, zone, value, ...more })
const N = {
  wood: ['Fernwood', 'Capwood', 'Mirewood', 'Spinewood', 'Charwood', 'Palewood', 'Goldbark'], ore: ['Cuprite ore', 'Lumenite ore', 'Bog iron', 'Titanite ore', 'Pyronium ore', 'Cryolite ore', 'Aurium ore'],
  min: ['Flint', 'Glowstone', 'Tar peat', 'Prism quartz', 'Brimstone', 'Helium ice', 'Voidglass'], fib: ['Threadleaf', 'Mycelium floss', 'Leechvine', 'Shardflax', 'Emberroot', 'Frostfern', 'Starpetal'],
  crop: ['Sunpod', 'Puffcap', 'Bogberries', 'Rockmelon', 'Firefruit', 'Icecap', 'Ambrosia'], fish: ['Paddlefin', 'Glimmer eel', 'Mudgulper', 'Shardfish', 'Lavaray', 'Glassfin', 'Voidfish'],
  crit: ['Hopplet fluff', 'Moth dust', 'Frog gel', 'Beetle lens', 'Gecko oil', 'Snow down', 'Echo mote'], bar: ['Cuprite bar', 'Lumen alloy', 'Bogsteel bar', 'Titanite bar', 'Pyrosteel bar', 'Cryoalloy bar', 'Aurium ingot'],
}
export const CRITTERS = ['', 'Hopplet', 'Mothkin', 'Gloopfrog', 'Prismbeetle', 'Ashgecko', 'Snowpuff', 'Echo sprite']
const VAL = [0, 2, 5, 9, 15, 23, 34, 48]
for (const [k, names] of Object.entries(N)) names.forEach((n, i) => item(k + (i + 1), n, k === 'bar' ? 'part' : k === 'crop' || k === 'fish' ? 'raw food' : 'material', i + 1, Math.round(VAL[i + 1] * { bar: 3, crit: 1.6, ore: 1.1 }[k] || VAL[i + 1])))
item('scrap', 'Ship scrap', 'material', 1, 3); item('relic', 'Precursor relic', 'material', 4, 18); item('data', 'Field data', 'material', 1, 4)
item('meat', 'Raw meat', 'raw food', 1, 3)
for (const [id, n, z] of [['chitin', 'Chitin plate', 1], ['thornhide', 'Thornhide', 1], ['sporesac', 'Spore sac', 2], ['silk', 'Stalker silk', 2], ['venom', 'Venom sac', 3], ['slickhide', 'Slickhide', 3], ['feather', 'Razor feather', 4], ['shardplate', 'Shard plate', 4], ['ember', 'Ember gland', 5], ['heatshell', 'Heatshell', 5], ['frostpelt', 'Frost pelt', 6], ['cryocore', 'Cryo core', 6], ['servo', 'Warden servo', 7], ['logic', 'Logic crystal', 7]]) item(id, n, 'material', z, Math.round(VAL[z] * 1.5))
for (const [id, n, z] of [['boss1', 'Matriarch tusk', 1], ['boss2', 'Myco heart', 2], ['boss3', 'Maw pearl', 3], ['boss4', 'Geode heart', 4], ['boss5', 'Wyrm furnace', 5], ['boss6', "Queen's crown shard", 6], ['boss7', 'Custodian core', 7]]) item(id, n, 'trophy', z, 0)
const HEAL = [0, 7, 11, 16, 22, 29, 37, 46]
Z.forEach((z) => { const f = N.fish[z - 1]; item('grill' + z, `Grilled ${f.toLowerCase()}`, 'food', z, VAL[z] * 2, { heal: HEAL[z], feed: 14 }); const c = ['Sunpod chowder', 'Puffcap broth', 'Bogberry stew', 'Rockmelon curry', 'Firefruit hotpot', 'Icecap bisque', 'Ambrosia feast'][z - 1]; item('stew' + z, c, 'food', z, VAL[z] * 5, { heal: Math.round(HEAL[z] * 1.55), feed: 45 }) })
Z.forEach((z) => item('charm' + z, ['Leaf', 'Spore', 'Mire', 'Shard', 'Cinder', 'Frost', 'Star'][z - 1] + ' charm', 'trade good', z, Math.round(VAL[z] * 5)))
item('steak', 'Seared steak', 'food', 1, 6, { heal: 9, feed: 18 })
export const BUFFS = { swift: ['Swift', 'You move 25% faster', '#6af0f0'], guard: ['Guarded', 'You take 25% less damage', '#c8f04a'], focus: ['Focused', 'You gather faster and earn 20% more xp', '#ff7ac0'], fury: ['Fury', 'You deal 25% more damage', '#ff7a2a'], stone: ['Stoneskin', 'You take 35% less damage', '#a8e8ff'], nexus: ['Nexus', 'More damage, speed and xp', '#ffe06a'] }
;[['Leaf salve', { heal: 10 }], ['Swiftcap tonic', { buff: 'swift', secs: 180 }], ['Mire ward', { buff: 'guard', secs: 180, heal: 20 }], ['Focus serum', { buff: 'focus', secs: 240 }], ['Fireblood', { buff: 'fury', secs: 180, heal: 30 }], ['Stoneskin draught', { buff: 'stone', secs: 180, heal: 40 }], ['Nexus elixir', { buff: 'nexus', secs: 240, heal: 60 }]].forEach(([n, m], i) => item('serum' + (i + 1), n, 'serum', i + 1, VAL[i + 1] * 4, m))
for (const [id, n, z, v] of [['rope', 'Rope', 1, 5], ['weave', 'Mire weave', 3, 25], ['composite', 'Composite cloth', 5, 70], ['wire', 'Cuprite wire', 1, 4], ['circuit', 'Circuit board', 2, 24], ['cell', 'Power cell', 2, 30], ['hydraulic', 'Hydraulic arm', 3, 60], ['lens', 'Optic lens', 4, 80], ['hullplate', 'Hull plate', 4, 110], ['coil', 'Heat coil', 5, 120], ['coolant', 'Cryo coolant', 6, 150], ['logicore', 'Logic core', 7, 260]]) item(id, n, 'part', z, v)
ITEMS.logicore.model = 'logic'
for (const [id, n, z, d] of [['cutter', 'Vine cutter', 1, 'Cuts the thorn wall north-east of the glade.'], ['respirator', 'Spore respirator', 2, 'Lets you clear the choking spore wall to the Mirefen.'], ['bridge', 'Pearl span bridge', 3, 'A folding bridge for the broken causeway.'], ['thermal', 'Heatweave liner', 4, 'Lets you put out the fire line into the Barrens.'], ['thermcore', 'Ember core heater', 5, 'Melts the ice wall of the Frostveil.'], ['phasekey', 'Phase key', 6, 'Opens the precursor seal.']]) item(id, n, 'key', z, 0, { note: d })
item('pack', 'Expedition pack', 'key', 2, 0, { note: 'Eight more pack slots.' })

// -- equipment -----------------------------------------------------------------------------------------------------
export const TIER = ['', 'Flint', 'Cuprite', 'Lumen', 'Bogsteel', 'Titanite', 'Pyrosteel', 'Cryoalloy']
const SUIT = ['', 'Chitin', 'Silkweave', 'Slickhide', 'Shardplate', 'Heatshell', 'Frostpelt', 'Precursor']
export const POWER = [2, 3.2, 5, 7.5, 10.5, 14, 18, 23], ARMOUR = [0, 5, 10, 16, 23, 31, 40, 50]
const gear = (id, name, slot, tier, more) => item(id, name, 'gear', Math.max(1, tier), Math.round(VAL[tier] * 8), { slot, tier, ...more })
Z.forEach((t) => {
  gear('hatchet' + t, `${TIER[t]} hatchet`, 'hatchet', t); gear('pick' + t, `${TIER[t]} pick`, 'pick', t)
  gear('weapon' + t, t === 1 ? 'Flint spear' : `${TIER[t]} blade`, 'weapon', t, { power: POWER[t], range: 1.6 })
  gear('body' + t, `${SUIT[t]} suit`, 'body', t, { armour: Math.round(ARMOUR[t] * 0.65), model: 's' + t }); gear('helm' + t, `${SUIT[t]} helm`, 'helm', t, { armour: Math.round(ARMOUR[t] * 0.35), model: 'h' + t })
})
for (const t of [1, 3, 5, 7]) { gear('rod' + t, `${TIER[t]} rod`, 'rod', t); gear('sickle' + t, `${TIER[t]} sickle`, 'sickle', t); gear('snare' + t, `${TIER[t]} snare`, 'snare', t) }
for (const [t, n] of [[3, 'Dart launcher'], [5, 'Shard rifle'], [7, 'Arc blaster']]) gear('gun' + t, n, 'weapon', t, { power: POWER[t] * 0.86, range: 6.5, gun: true })
export const SLOTS = ['weapon', 'helm', 'body', 'hatchet', 'pick', 'sickle', 'rod', 'snare']

// -- things to gather from --------------------------------------------------------------------------------------------
/** kind -> how it plays. need(z): tool tier required. */
export const GATHER = {
  wood: { skill: 'logging', tool: 'hatchet', add: 0, xp: 1, hits: 6, verb: 'Chop', anim: 'chop', need: (z) => z - (z === 1 ? 1 : 0) }, ore: { skill: 'mining', tool: 'pick', add: 1, xp: 1.1, hits: 5, verb: 'Mine', anim: 'mine', need: (z) => z },
  min: { skill: 'mining', tool: 'pick', add: 2, xp: 1.15, hits: 5, verb: 'Mine', anim: 'mine', need: (z) => z - (z === 1 ? 1 : 0) }, fib: { skill: 'foraging', tool: 'sickle', add: 0, xp: 0.9, hits: 4, verb: 'Pick', anim: 'pick', need: () => 0 },
  crop: { skill: 'foraging', tool: 'sickle', add: 2, xp: 1.05, hits: 3, verb: 'Pick', anim: 'pick', need: () => 0 }, fish: { skill: 'fishing', tool: 'rod', add: 0, xp: 1.15, hits: 9, verb: 'Fish', anim: 'fish', need: (z) => (z < 3 ? 1 : z < 5 ? 3 : 5) },
  crit: { skill: 'trapping', tool: 'snare', add: 1, xp: 1.35, hits: 3, verb: 'Snare', anim: 'pick', need: (z) => (z < 3 ? 1 : z < 5 ? 3 : 5) }, salv: { skill: 'engineering', tool: null, add: 0, xp: 1.1, hits: 5, verb: 'Salvage', anim: 'fix', need: () => 0 },
  spec: { skill: 'xenology', tool: null, add: 0, xp: 1.15, hits: 3, verb: 'Scan', anim: 'scan', need: () => 0 },
}
export const NODES = {}
const NODE_NAME = { wood: (z) => N.wood[z - 1] + ' tree', ore: (z) => N.ore[z - 1].replace(' ore', '') + ' vein', min: (z) => N.min[z - 1] + (z === 1 ? ' pile' : ' deposit'), fib: (z) => N.fib[z - 1], crop: (z) => N.crop[z - 1] + ' plant', fish: (z) => N.fish[z - 1] + ' shoal', crit: (z) => CRITTERS[z] + ' burrow', salv: (z) => (z < 4 ? 'Ship wreckage' : 'Precursor machine'), spec: (z) => ['', 'Glade', 'Hollow', 'Mire', 'Shard', 'Cinder', 'Frost', 'Elder'][z] + ' specimen' }
for (const [k, g] of Object.entries(GATHER)) for (const z of Z) NODES[k + z] = { id: k + z, kind: k, zone: z, name: NODE_NAME[k](z), skill: g.skill, level: z === 1 ? 1 : BASE[z] + g.add - (k === 'spec' || k === 'salv' ? 1 : 0), tier: g.need(z), xp: Math.round(XPZ[z] * g.xp), item: k === 'salv' ? (z < 4 ? 'scrap' : 'relic') : k === 'spec' ? 'data' : k + z }

// -- creatures ---------------------------------------------------------------------------------------------------------
export const MOBS = {}
const mob = (id, name, zone, level, drops, more = {}) => (MOBS[id] = { id, name, zone, level, hp: Math.round(9 + level * 4.2), dmg: 1.4 + level * 0.24, speed: 2.6, range: 1.7, rate: 2, sight: 5.5, r: 0.5, h: 1, drops, ...more })
mob('m1a', 'Skitterling', 1, 1, { chitin: 0.75, meat: 0.3 }, { h: 0.7, sight: 0 }); mob('m1b', 'Thornback', 1, 4, { thornhide: 0.8, meat: 0.6 }, { special: 'slam', sight: 4 })
mob('m2a', 'Spore crawler', 2, 7, { sporesac: 0.8 }, { h: 0.9 }); mob('m2b', 'Capstalker', 2, 9, { silk: 0.85 }, { special: 'slam', h: 2 })
mob('m3a', 'Mire wasp', 3, 13, { venom: 0.8 }, { speed: 3.3, h: 1.6 }); mob('m3b', 'Fen lurker', 3, 15, { slickhide: 0.85, meat: 0.5 }, { special: 'slam', r: 0.7 })
mob('m4a', 'Razorwing', 4, 19, { feather: 0.8 }, { speed: 3.4, h: 1.6 }); mob('m4b', 'Shardback', 4, 22, { shardplate: 0.85 }, { special: 'slam', r: 0.7, speed: 2 })
mob('m5a', 'Cinder hound', 5, 25, { ember: 0.8, meat: 0.5 }, { speed: 3.4 }); mob('m5b', 'Magma crab', 5, 28, { heatshell: 0.85 }, { special: 'slam', r: 0.7, speed: 2 })
mob('m6a', 'Rime stalker', 6, 31, { frostpelt: 0.85 }, { speed: 3.3, h: 1.4 }); mob('m6b', 'Ice golem', 6, 34, { cryocore: 0.8 }, { special: 'slam', r: 0.7, speed: 2, h: 2 })
mob('m7a', 'Sentinel', 7, 37, { servo: 0.8 }, { h: 1.6 }); mob('m7b', 'Warden', 7, 40, { logic: 0.8 }, { special: 'slam', h: 2 })
const boss = (z, name, level, special, more = {}) => mob('b' + z, name, z, level, { ['boss' + z]: 1 }, { boss: true, hp: [0, 115, 220, 340, 560, 720, 1050, 1500][z], dmg: [0, 2.4, 3.3, 4.6, 7.2, 8.4, 12, 16][z], r: 1.5, h: 3, range: 2.9, rate: 2.2, sight: 7, special, speed: 2.4, ...more })
boss(1, 'Thornback Matriarch', 6, 'charge'); boss(2, 'The Myco Hulk', 12, 'spores'); boss(3, 'The Bog Maw', 18, 'volley', { speed: 0, range: 3.6 }); boss(4, 'Geode Colossus', 24, 'quake'); boss(5, 'The Pyre Wyrm', 30, 'volley'); boss(6, 'The Frost Queen', 36, 'spores'); boss(7, 'The Custodian', 41, 'quake')
export const NPCS = { n1: { zone: 1, name: 'Elder Ooma' }, n2: { zone: 2, name: 'Pibb the Gleaner' }, n3: { zone: 3, name: 'Old Murk' }, n4: { zone: 4, name: 'Chime' }, n5: { zone: 5, name: 'Cindra' }, n6: { zone: 6, name: 'Hush' }, n7: { zone: 7, name: 'Keeper Aurel' } }

// -- stations and recipes: this is the tech tree -------------------------------------------------------------------------
export const STATIONS = {
  fire: { name: 'Campfire', model: 'st_fire' }, bench: { name: 'Workbench', model: 'st_bench' }, smelter: { name: 'Smelter', model: 'st_smelter' }, lab: { name: 'Bio-lab', model: 'st_lab' }, fab: { name: 'Fabricator', model: 'st_fab' }, cradle: { name: 'Launch cradle', model: 'sp_cradle' },
}
/** R[id] = { id, out, n, at, skill, level, xp, cost, age, build? }. `build` recipes make something in the world rather than an item. */
export const RECIPES = {}
const XPL = (l) => { let z = 1; while (z < 7 && l >= BASE[z + 1]) z++; const a = BASE[z], b = BASE[z + 1] ?? 42; return XPZ[z] + ((XPZ[z + 1] ?? 100) - XPZ[z]) * Math.min(1, (l - a) / (b - a)) }
const rec = (id, age, at, skill, level, cost, mult = 1, more = {}) => (RECIPES[id] = { id, out: more.build ? null : id, n: 1, at, skill, level, cost, age, secs: 1.8, ...more, xp: Math.round(XPL(level) * mult) })
const DROP = ['', 'chitin', 'silk', 'slickhide', 'shardplate', 'heatshell', 'frostpelt', 'servo']
rec('fire', 1, null, 'crafting', 1, { wood1: 4, min1: 3 }, 2, { build: 'station' }); rec('bench', 1, null, 'crafting', 2, { wood1: 6, rope: 2 }, 3, { build: 'station' }); rec('smelter', 1, null, 'metallurgy', 1, { min1: 8, ore1: 4, scrap: 4 }, 5, { build: 'station' })
rec('lab', 2, null, 'xenology', 6, { bar1: 4, min2: 4, data: 6 }, 5, { build: 'station' }); rec('fab', 3, null, 'engineering', 11, { bar2: 5, circuit: 3, scrap: 8 }, 6, { build: 'station' }); rec('cradle', 2, null, 'engineering', 8, { wood2: 10, bar1: 6, wire: 6 }, 7, { build: 'station' })
Z.slice(1).forEach((z) => rec('outpost' + z, z, null, 'crafting', BASE[z] - 1, { ['wood' + (z - 1)]: 6, ['bar' + (z - 1)]: 2, rope: 2 }, 4, { build: 'outpost' }))
rec('rope', 1, null, 'crafting', 1, { fib1: 2 }, 0.8)
rec('hatchet1', 1, null, 'crafting', 1, { wood1: 2, min1: 2 }, 1.6); rec('pick1', 1, null, 'crafting', 1, { wood1: 2, min1: 2 }, 1.6); rec('weapon1', 1, null, 'crafting', 1, { wood1: 2, min1: 1, rope: 1 }, 1.8)
rec('rod1', 1, null, 'crafting', 1, { wood1: 2, rope: 1 }, 1.6); rec('snare1', 1, 'bench', 'crafting', 3, { wood1: 2, rope: 2, min1: 1 }, 2.2); rec('sickle1', 1, 'bench', 'crafting', 2, { wood1: 1, min1: 3 }, 1.8)
for (const t of [2, 3, 4, 5, 6, 7]) {
  const p = t - 1, l = BASE[t]
  rec('hatchet' + t, p, 'smelter', 'metallurgy', l - 2, { ['bar' + p]: 2, ['wood' + p]: 2 }, 3); rec('pick' + t, p, 'smelter', 'metallurgy', l - 2, { ['bar' + p]: 2, ['wood' + p]: 2 }, 3)
  rec('weapon' + t, p, 'smelter', 'metallurgy', l - 1, { ['bar' + p]: 3, ['wood' + p]: 1, [['', 'thornhide', 'sporesac', 'venom', 'feather', 'ember', 'cryocore'][p]]: 2 }, 4)
}
for (const t of [3, 5, 7]) { const p = t - 1, l = BASE[t]; rec('rod' + t, p, 'bench', 'crafting', l - 1, { ['wood' + p]: 3, ['bar' + p]: 1, rope: 1 }, 3); rec('sickle' + t, p, 'smelter', 'metallurgy', l - 1, { ['bar' + p]: 2, ['wood' + p]: 1 }, 3); rec('snare' + t, p, 'bench', 'crafting', l, { ['bar' + p]: 1, ['fib' + p]: 3, rope: 1 }, 3) }
Z.forEach((t) => { rec('body' + t, t, 'bench', 'crafting', BASE[t] + 2, { [DROP[t]]: 5, ['fib' + t]: 4 }, 5); rec('helm' + t, t, 'bench', 'crafting', BASE[t] + 1, { [DROP[t]]: 3, ['fib' + t]: 2 }, 3) })
rec('pack', 2, 'bench', 'crafting', 9, { thornhide: 4, rope: 3, silk: 2 }, 4)
const FUEL = ['', { wood1: 1 }, { ore1: 1 }, { min3: 1 }, { wood4: 1 }, { min5: 1 }, { min6: 1 }, { min7: 1 }]
Z.forEach((z) => rec('bar' + z, z, 'smelter', 'metallurgy', z === 1 ? 1 : BASE[z] + 1, { ['ore' + z]: 2, ...FUEL[z] }, 1.5))
Z.forEach((z) => { rec('grill' + z, z, 'fire', 'cooking', BASE[z], { ['fish' + z]: 1 }, 1.15); rec('stew' + z, z, 'fire', 'cooking', BASE[z] + 3, { ['fish' + z]: 1, ['crop' + z]: 2 }, 2.4) }); rec('steak', 1, 'fire', 'cooking', 2, { meat: 1 }, 1.1)
rec('serum1', 1, null, 'xenology', 1, { fib1: 1, crop1: 1 }, 1.2, { n: 1 }); rec('serum2', 2, 'lab', 'xenology', 7, { data: 1, fib2: 1, crit1: 1 }, 2); rec('serum3', 3, 'lab', 'xenology', 14, { data: 1, fib3: 1, venom: 1 }, 2.2); rec('serum4', 4, 'lab', 'xenology', 20, { data: 1, min4: 1, crit2: 1 }, 2.2); rec('serum5', 5, 'lab', 'xenology', 26, { data: 2, fib5: 1, ember: 1 }, 2.4); rec('serum6', 6, 'lab', 'xenology', 32, { data: 2, fib6: 1, crit4: 1 }, 2.4); rec('serum7', 7, 'lab', 'xenology', 38, { data: 2, fib7: 1, crit7: 1 }, 2.6)
rec('wire', 1, 'bench', 'engineering', 2, { bar1: 1 }, 1.2, { n: 3 }); rec('circuit', 2, 'bench', 'engineering', 7, { wire: 2, scrap: 2, min2: 1 }, 2.6); rec('cell', 2, 'bench', 'engineering', 10, { min2: 2, crit2: 1, wire: 1 }, 2.4)
rec('hydraulic', 3, 'fab', 'engineering', 14, { bar3: 1, crit3: 2, wire: 1 }, 2.8); rec('lens', 4, 'fab', 'engineering', 20, { min4: 2, crit4: 1 }, 2.6); rec('coil', 5, 'fab', 'engineering', 26, { min5: 2, crit5: 1, wire: 2 }, 2.8); rec('coolant', 6, 'fab', 'engineering', 32, { min6: 2, crit6: 2 }, 2.8); rec('logicore', 7, 'fab', 'engineering', 38, { logic: 1, min7: 1, circuit: 1 }, 3)
Z.forEach((z) => rec('charm' + z, z, 'bench', 'crafting', z === 1 ? 2 : BASE[z], { ['fib' + z]: 2, ['wood' + z]: 1 }, 2.1))
rec('weave', 3, 'bench', 'crafting', 15, { fib3: 3 }, 2.2); rec('composite', 5, 'bench', 'crafting', 27, { fib5: 2, fib4: 2 }, 2.6); rec('hullplate', 4, 'smelter', 'metallurgy', 21, { bar4: 2, bar3: 1 }, 2.6)
rec('gun3', 3, 'fab', 'engineering', 13, { bar2: 3, venom: 2, circuit: 1 }, 5); rec('gun5', 5, 'fab', 'engineering', 25, { bar4: 3, lens: 1, feather: 3 }, 6); rec('gun7', 7, 'fab', 'engineering', 37, { bar6: 3, cell: 2, servo: 2 }, 6)
rec('cutter', 1, 'smelter', 'metallurgy', 5, { boss1: 1, bar1: 3, rope: 2 }, 6, { key: true }); rec('respirator', 2, 'bench', 'crafting', 11, { boss2: 1, sporesac: 4, fib2: 6, circuit: 1 }, 7, { key: true }); rec('bridge', 3, 'fab', 'engineering', 16, { boss3: 1, bar3: 4, wood3: 10, weave: 2 }, 8, { key: true })
rec('thermal', 4, 'bench', 'crafting', 23, { boss4: 1, fib4: 8, feather: 5, weave: 3 }, 8, { key: true }); rec('thermcore', 5, 'fab', 'engineering', 29, { boss5: 1, coil: 3, bar5: 4, ember: 4 }, 8, { key: true }); rec('phasekey', 6, 'lab', 'xenology', 34, { boss6: 1, lens: 2, cryocore: 4, data: 12 }, 9, { key: true })
export const PARTS = {
  sp_frame: 'Hull frame', sp_hull: 'Hull plating', sp_canopy: 'Cockpit canopy', sp_thrust: 'Ion thrusters', sp_fuel: 'Fuel cells', sp_life: 'Life support', sp_nav: 'Navigation array', sp_drive: 'Phase drive',
}
const part = (id, age, skill, level, cost) => rec(id, age, 'cradle', skill, level, cost, 12, { build: 'part', secs: 3 })
part('sp_frame', 3, 'metallurgy', 16, { bar3: 6, wood3: 8, hydraulic: 2 }); part('sp_hull', 4, 'metallurgy', 22, { hullplate: 6, bar3: 3 }); part('sp_canopy', 4, 'mining', 22, { lens: 2, min4: 8, bar4: 3 })
part('sp_thrust', 5, 'engineering', 28, { coil: 3, bar5: 5, hydraulic: 2 }); part('sp_fuel', 5, 'xenology', 27, { min5: 8, cell: 4, crit5: 4, data: 8 }); part('sp_life', 6, 'crafting', 33, { coolant: 3, composite: 4, crit6: 5 })
part('sp_nav', 6, 'engineering', 34, { circuit: 4, lens: 2, relic: 8, data: 10 }); part('sp_drive', 7, 'engineering', 39, { boss7: 1, logicore: 3, bar7: 5, coolant: 2 })

export const nameOf = (id) => ITEMS[id]?.name ?? STATIONS[id]?.name ?? PARTS[id] ?? (id.startsWith('outpost') ? `${ZONES[+id.slice(7)].name} outpost` : MOBS[id]?.name ?? NODES[id]?.name ?? NPCS[id]?.name ?? id)
export const AGES = ['', 'Survival', 'Alloy', 'Fabrication', 'Crystal', 'Fire', 'Frost', 'Ascent']
/** Techs a recipe leans on: its station plus the crafted things it uses up. */
export const needsOf = (id) => { const r = RECIPES[id]; return [...new Set([r.at, ...Object.keys(r.cost)].filter((k) => k && RECIPES[k] && k !== id))] }
/** Where an item comes from in the wild. */
export const SOURCES = {}
for (const n of Object.values(NODES)) (SOURCES[n.item] ??= []).push({ node: n.id })
for (const m of Object.values(MOBS)) for (const i of Object.keys(m.drops)) (SOURCES[i] ??= []).push({ mob: m.id })
SOURCES.scrap.sort((a, b) => +a.node.slice(4) - +b.node.slice(4))
export const STACK = 30, SLOTS_BASE = 24, SLOTS_PACK = 8
/** What each trader keeps in stock; prices are in sap beads. */
export const SHOP = (z) => ['grill' + z, ...(z > 1 ? ['grill' + (z - 1)] : []), 'serum1', ...(z > 1 ? ['serum' + z] : []), 'rope', 'wire', ...(z > 1 ? ['bar' + (z - 1), 'wood' + (z - 1), 'circuit'] : []), 'fib' + z, 'crop' + z]
export const priceOf = (id) => Math.max(3, Math.ceil(ITEMS[id].value * 3)), sellOf = (id) => Math.max(1, Math.floor(ITEMS[id].value * 0.6))
