// The soundtrack, written as text. One step is an eighth note. Melody: "note:steps", "-" rests. Chords are strings of notes, one per bar.
// parts: [instrument, volume, pan, notes] or a pattern over the chords: arp, bass, pad, stab. drums: k kick, s snare, h hat, t tom, w wood, c shaker, '.' rest.
const bars = (s) => s.trim().split(/\s*\|\s*/).join(' ')
export const SONGS = {
  title: {
    name: 'Ixora', bpm: 78, meter: 8, chords: ['D3 A3 D4 F#4', 'E3 B3 E4 G#4', 'B2 F#3 B3 D4', 'G2 D3 B3 F#4', 'D3 A3 D4 F#4', 'E3 B3 D4 G#4', 'G2 D3 B3 E4', 'A2 E3 A3 C#4'],
    parts: [['harp', 0.4, -0.3, { arp: '0 1 2 3 2 1 2 3' }], ['choir', 0.3, 0, { pad: 1 }], ['bass', 0.4, 0, { bass: '0:6 0:2' }],
      ['flute', 0.42, 0.2, bars('F#5:3 A5:1 G#5:2 E5:2 | B5:4 G#5:2 E5:2 | D5:3 F#5:1 E5:2 D5:2 | B4:6 -:2 | F#5:3 A5:1 B5:2 C#6:2 | D6:4 B5:2 G#5:2 | B5:3 A5:1 G5:2 E5:2 | E5:6 -:2')], ['bell', 0.18, 0.5, bars('-:32 | D6:2 -:2 A6:2 -:2 | -:8 | G6:2 -:2 E6:2 -:2 | -:8')]],
  },
  z1: {
    name: 'Soft Landing', bpm: 100, meter: 8, chords: ['G2 D3 G3 B3', 'A2 E3 A3 C#4', 'E2 B2 G3 B3', 'D3 A3 D4 F#4', 'G2 D3 G3 B3', 'A2 E3 A3 C#4', 'C3 G3 C4 E4', 'D3 A3 D4 F#4', 'E3 B3 E4 G4', 'B2 F#3 B3 D4', 'C3 G3 C4 E4', 'G2 D3 G3 B3', 'E3 B3 E4 G4', 'A2 E3 A3 C#4', 'C3 G3 B3 E4', 'D3 A3 D4 F#4'],
    parts: [['lute', 0.42, -0.35, { arp: '0 2 1 3 2 1 3 2' }], ['bass', 0.42, 0, { bass: '0:3 0:1 2:2 1:2' }], ['pad', 0.16, 0, { pad: 1 }],
      ['flute', 0.4, 0.2, bars('D5:3 E5:1 G5:2 B5:2 | A5:3 C#5:1 E5:4 | G5:2 F#5:1 E5:1 D5:2 B4:2 | D5:6 -:2 | D5:3 E5:1 G5:2 B5:2 | C#6:3 B5:1 A5:4 | G5:2 E5:2 C5:2 E5:2 | D5:6 -:2 | B5:3 A5:1 G5:2 E5:2 | F#5:3 D5:1 B4:4 | C5:2 E5:2 G5:3 F#5:1 | D5:6 -:2 | B5:3 C6:1 B5:2 G5:2 | A5:3 E5:1 C#5:4 | E5:2 G5:2 B5:2 A5:2 | F#5:3 E5:1 D5:4')],
      ['marimba', 0.2, 0.45, bars('-:4 B5:1 G5:1 -:2 | -:4 C#6:1 A5:1 -:2 | -:8 | A5:1 F#5:1 D5:1 -:5 | -:4 B5:1 G5:1 -:2 | -:8 | -:4 E6:1 C6:1 -:2 | -:8')]], drums: ['w..cw.c.', 0.5],
  },
  z2: {
    name: 'Glowcap Waltz', bpm: 112, meter: 6, chords: ['E3 G3 B3 D#4', 'C3 G3 B3 E4', 'A2 E3 G3 C4', 'B2 F#3 A3 D#4', 'E3 G3 B3 D#4', 'G2 D3 B3 F#4', 'F3 A3 C4 E4', 'B2 F#3 A3 D#4', 'A2 E3 A3 C4', 'D3 A3 C4 F#4', 'G2 D3 G3 B3', 'C3 G3 C4 E4', 'F#2 C3 A3 E4', 'B2 F#3 A3 D#4', 'E3 B3 E4 G4', 'E3 B3 E4 G4'],
    parts: [['bass', 0.36, 0, { bass: '0:6' }], ['harp', 0.3, -0.4, { arp: '- 1 2 - 2 3' }], ['pad', 0.2, 0, { pad: 1 }],
      ['celesta', 0.42, 0.2, bars('B5:3 A#5:1 B5:2 | G5:4 E5:2 | A5:2 G5:2 E5:2 | F#5:5 -:1 | B5:3 A#5:1 B5:2 | D6:4 B5:2 | C6:2 A5:2 F5:2 | D#5:5 -:1 | E5:2 A5:2 C6:2 | D6:3 C6:1 A5:2 | B5:3 G5:1 D5:2 | E5:5 -:1 | A5:2 C6:2 E6:2 | D#6:3 B5:1 F#5:2 | G5:4 F#5:2 | E5:5 -:1')], ['theremin', 0.13, 0.45, bars('-:24 | B4:12 | C5:6 | B4:6 | E5:12 | D5:6 | E5:6 | E5:6 | D#5:6 | E5:12')]], drums: ['..c.c.', 0.3],
  },
  z3: {
    name: 'Mud and Patience', bpm: 88, meter: 8, chords: ['C2 G2 C3 E3', 'C2 G2 C3 E3', 'C#2 G#2 C#3 F3', 'C2 G2 C3 E3', 'F2 C3 F3 G#3', 'C2 G2 C3 E3', 'A#1 F2 C#3 F3', 'C2 G2 C3 E3'],
    parts: [['bass', 0.55, 0, { bass: '0:2 -:1 0:1 1:2 0:2' }], ['marimba', 0.34, -0.35, { arp: '3 - 2 3 - 2 1 -' }],
      ['reed', 0.32, 0.2, bars('G3:3 G#3:1 G3:2 E3:2 | F3:2 E3:1 C#3:1 C3:4 | G#3:3 A#3:1 G#3:2 F3:2 | E3:6 -:2 | C4:3 C#4:1 C4:2 G#3:2 | G3:2 F3:1 E3:1 C3:4 | C#4:2 C4:2 A#3:2 G#3:2 | G3:3 E3:1 C3:4 | C4:3 C#4:1 E4:2 C#4:2 | C4:2 A#3:2 G3:4 | G#3:2 F3:2 C#4:2 G#3:2 | G3:6 -:2 | F4:3 E4:1 C#4:2 C4:2 | E4:2 C#4:1 C4:1 G3:4 | A#3:2 C#4:2 C4:1 A#3:1 G#3:2 | C4:6 -:2')], ['theremin', 0.1, 0.5, bars('-:64 | G4:8 | -:8 | F4:8 | E4:8 | G#4:8 | G4:8 | C#5:8 | C5:8')]], drums: ['k.w.t.wc', 0.55],
  },
  z4: {
    name: 'Shard Song', bpm: 132, meter: 7, chords: ['F#2 C#3 F#3 A3', 'F#2 C#3 F#3 A3', 'D3 A3 D4 F#4', 'E3 B3 E4 G#4', 'F#2 C#3 F#3 A3', 'C#3 G#3 B3 E4', 'B2 F#3 B3 D4', 'C#3 G#3 C#4 F4', 'A2 E3 A3 C#4', 'E3 B3 E4 G#4', 'D3 A3 C#4 F#4', 'F#2 C#3 F#3 A3', 'A2 E3 A3 C#4', 'E3 B3 E4 G#4', 'B2 F#3 B3 D4', 'C#3 G#3 C#4 F4'],
    parts: [['harp', 0.36, -0.35, { arp: '0 2 3 1 3 2 3' }], ['bass', 0.36, 0, { bass: '0:4 0:3' }], ['pad', 0.14, 0, { pad: 1 }],
      ['bell', 0.36, 0.2, bars('C#6:2 A5:2 F#5:3 | G#5:1 A5:1 C#6:2 F#5:3 | F#6:2 E6:2 D6:3 | B5:4 -:3 | C#6:2 A5:2 F#5:3 | E6:1 D#6:1 E6:2 B5:3 | D6:2 C#6:2 B5:3 | C#6:4 -:3 | E6:2 C#6:2 A5:3 | B5:1 C#6:1 E6:2 G#5:3 | F#5:2 A5:2 C#6:3 | A5:4 -:3 | E6:2 F#6:2 G#6:3 | E6:1 C#6:1 B5:2 G#5:3 | F#5:2 B5:2 D6:3 | C#6:4 -:3')]], drums: ['c.cw.c.', 0.32],
  },
  z5: {
    name: 'Cinder Drums', bpm: 118, meter: 8, chords: ['D2 A2 D3 F3', 'D2 A2 D3 F3', 'D#2 A#2 D#3 G3', 'D2 A2 D3 F3', 'G2 D3 G3 A#3', 'D2 A2 D3 F3', 'C2 G2 D#3 G3', 'D2 A2 D3 F#3'],
    parts: [['bass', 0.5, 0, { bass: '0:1 0:1 -:1 0:1 1:1 0:1 -:1 0:1' }], ['stab', 0.24, -0.3, { stab: 'x..x..x.' }],
      ['horn', 0.3, 0.15, bars('A4:3 A#4:1 A4:2 F4:2 | D4:6 -:2 | A#4:3 C5:1 A#4:2 G4:2 | A4:6 -:2 | D5:3 D#5:1 D5:2 A#4:2 | A4:2 G4:1 F4:1 D4:4 | G4:2 A#4:2 C5:2 D#5:2 | D5:6 -:2 | F5:3 D#5:1 D5:2 A4:2 | A#4:2 A4:2 F4:4 | G4:3 A#4:1 D#5:2 C5:2 | D5:6 -:2 | G5:3 F5:1 D#5:2 D5:2 | F5:2 D5:1 C5:1 A4:4 | D#5:2 C5:2 A#4:2 G4:2 | A4:3 F#4:1 D4:4')], ['lute', 0.2, 0.45, { arp: '3 2 - 3 2 - 3 1' }]], drums: ['k.tks.tt', 0.7],
  },
  z6: {
    name: 'Hush', bpm: 66, meter: 8, chords: ['A2 E3 B3 C4', 'F2 C3 A3 E4', 'C3 G3 B3 E4', 'G2 D3 A3 B3', 'A2 E3 B3 C4', 'D3 A3 C4 F4', 'F2 C3 G3 A3', 'E3 B3 D4 G#4'],
    parts: [['pad', 0.34, 0, { pad: 1 }], ['celesta', 0.24, -0.4, { arp: '0 - 2 - 3 - 2 -' }], ['choir', 0.14, 0.3, { pad: 1 }],
      ['theremin', 0.26, 0.15, bars('E5:5 D5:1 C5:2 | A4:6 -:2 | B4:3 C5:1 E5:4 | D5:6 -:2 | E5:3 G5:1 A5:4 | F5:3 E5:1 D5:4 | C5:2 A4:2 G4:4 | G#4:6 -:2')], ['glass', 0.2, 0.5, bars('-:4 E6:2 B6:2 | -:8 | -:2 G6:2 E6:4 | -:8 | -:4 C7:2 B6:2 | -:8 | -:4 A6:4 | -:4 B6:2 G#6:2')]],
  },
  z7: {
    name: 'Leave the Light On', bpm: 92, meter: 8, chords: ['D3 A3 D4 F#4', 'E3 B3 E4 G#4', 'B2 F#3 B3 D4', 'G2 D3 B3 F#4', 'D3 A3 D4 F#4', 'E3 B3 D4 G#4', 'G2 D3 B3 E4', 'A2 E3 A3 C#4', 'B2 F#3 B3 D4', 'F#2 C#3 A3 C#4', 'G2 D3 G3 B3', 'D3 A3 D4 F#4', 'E3 B3 E4 G4', 'A2 E3 A3 C#4', 'G2 D3 B3 E4', 'A2 E3 A3 C#4'],
    parts: [['harp', 0.36, -0.35, { arp: '0 1 2 3 2 3 2 1' }], ['choir', 0.26, 0, { pad: 1 }], ['bass', 0.36, 0, { bass: '0:4 1:2 0:2' }],
      ['horn', 0.2, 0.1, bars('F#4:3 A4:1 G#4:2 E4:2 | B4:4 G#4:2 E4:2 | D4:3 F#4:1 E4:2 D4:2 | B3:6 -:2 | F#4:3 A4:1 B4:2 C#5:2 | D5:4 B4:2 G#4:2 | B4:3 A4:1 G4:2 E4:2 | E4:6 -:2 | -:64')], ['flute', 0.38, 0.25, bars('-:64 | D5:2 F#5:2 B5:3 A5:1 | A5:4 F#5:2 C#5:2 | D5:2 G5:2 B5:2 D6:2 | A5:6 -:2 | G5:2 B5:2 E6:3 D6:1 | C#6:4 A5:2 E5:2 | G5:2 F#5:2 E5:2 D5:2 | E5:6 -:2')], ['bell', 0.16, 0.5, bars('A6:1 -:7 | -:8 | F#6:1 -:7 | -:8')]], drums: ['c...c.w.', 0.3],
  },
  boss: {
    name: 'Red Ground', bpm: 146, meter: 8, chords: ['E2 B2 E3 G3', 'E2 B2 E3 G3', 'F2 C3 F3 A3', 'D#2 A#2 D#3 F#3', 'E2 B2 E3 G3', 'G2 D3 G3 A#3', 'C2 G2 C3 D#3', 'B1 F#2 B2 D#3'],
    parts: [['bass', 0.55, 0, { bass: '0:1 0:1 1:1 0:1 0:1 1:1 0:1 2:1' }], ['stab', 0.3, -0.25, { stab: 'x.x..x..' }], ['horn', 0.32, 0.2, bars('E4:2 G4:1 B4:1 A#4:4 | B4:2 A4:1 G4:1 E4:4 | F4:2 A4:1 C5:1 E5:2 C5:2 | D#5:6 -:2 | E5:2 D5:1 B4:1 G4:4 | A#4:2 D5:1 G5:1 F5:4 | D#5:2 C5:1 G4:1 D#4:2 G4:2 | F#4:4 B4:4')], ['celesta', 0.16, 0.45, { arp: '3 2 3 1 3 2 3 1' }]], drums: ['k.sskks.', 0.75],
  },
  end: {
    name: 'Homeward', bpm: 84, meter: 8, chords: ['G2 D3 B3 D4', 'D3 A3 D4 F#4', 'E3 B3 E4 G4', 'C3 G3 C4 E4', 'G2 D3 B3 D4', 'B2 F#3 B3 D4', 'C3 G3 C4 E4', 'D3 A3 D4 F#4'],
    parts: [['harp', 0.42, -0.3, { arp: '0 1 2 3 2 1 3 2' }], ['choir', 0.32, 0, { pad: 1 }], ['bass', 0.4, 0, { bass: '0:6 0:2' }], ['flute', 0.44, 0.2, bars('B5:3 A5:1 G5:2 D5:2 | F#5:3 E5:1 D5:4 | G5:3 A5:1 B5:2 G5:2 | E5:6 -:2 | D6:3 B5:1 G5:2 B5:2 | A5:3 F#5:1 D5:4 | E5:2 G5:2 C6:2 E6:2 | D6:6 -:2')]],
  },
}
