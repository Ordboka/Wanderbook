import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord } from '@/engine/stagecraft'
import { spell } from '@/engine/letters'
import { doll, limb } from '../../shared'
import { NAME, SHIPS, hush, roomy, umlaut } from '../stage'

export const title = 'A sea with a winch'
/** The stage stands in the sea south of the county. Its front is at `Z`. */
const X = 1.4, Z = 15.9, WIDE = 11.2, IN = 6.35, HIGH = 5.3, CEIL = 6.6

export default defineFinale({
  text: 'Ingmar Bergman wanted to film Mozart’s Magic Flute in the old theatre at Drottningholm. But the scenery there was thought too fragile for a film crew. So the whole stage was carefully copied in a studio, down to the wind machines.',
  source: 'https://en.wikipedia.org/wiki/The_Magic_Flute_(1975_film)',

  // Everything is done by hand. Four men wind up the curtain, the storm and the name, and then they have their coffee. The goddess with the dots is still half way.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, ...SHIPS)
    const UP = 1, OPEN = 2.9, DROP = 4.2, RISE = 7.2, CALM = 8.8, DOWN = 9.6, STUCK = 10.9, SHOUT = 13.2, LAND = 14.7, END = 19.2, FLOOR = 0.12
    const gold = '#d8a93c', cream = '#efe0bd', red = '#a92b2b', g = kit.live(root, X, 0, Z)

    // ---------- the frame ----------
    kit.box(g, '#7a5236', IN * 2 + 2.6, 0.24, 2.9, 0, -0.1, -1.05); kit.box(g, '#5e3d28', IN * 2 + 2.7, 0.3, 0.08, 0, -0.13, 0.42)
    for (const s of [-1, 1]) { const x = s * (IN + 0.45); kit.box(g, cream, 0.7, HIGH, 0.3, x, FLOOR, 0); kit.box(g, gold, 0.84, 0.16, 0.42, x, FLOOR, 0); kit.box(g, gold, 0.84, 0.14, 0.42, x, HIGH - 0.02, 0); for (const k of [-0.2, 0, 0.2]) kit.box(g, '#dcc793', 0.07, HIGH - 0.5, 0.05, x + k, 0.4, 0.16); kit.ball(g, gold, 0.17, x, 2.9, 0.2, 0.22, 0.07) }
    const arch = IN + 0.95; kit.cut(g, cream, [[-arch, 0], [arch, 0], [arch, 1.6], [2.4, 1.72], [1.4, 2.15], [-1.4, 2.15], [-2.4, 1.72], [-arch, 1.6]], 0.3, 0, HIGH, 0); kit.box(g, gold, arch * 2 + 0.1, 0.09, 0.42, 0, HIGH, 0); kit.box(g, gold, arch * 2 + 0.1, 0.07, 0.42, 0, HIGH + 1.57, 0); for (let i = 0; i < 9; i++) if (i !== 4) { kit.box(g, '#dcc793', 1.05, 0.95, 0.05, (i - 4) * 1.5, HIGH + 0.36, 0.15); kit.ball(g, gold, 0.16, (i - 4) * 1.5, HIGH + 0.84, 0.17, 0.24, 0.05) }
    for (let i = 0; i < 3; i++) { const c = kit.group(g, (i - 1) * 0.55, HIGH + (i === 1 ? 0.95 : 0.55), 0.2); c.scale.setScalar(1.25); kit.disk(c, gold, 0.15, 0.1, 0, 0, 0, 0.19, 12); for (let k = 0; k < 6; k++) kit.cone(c, gold, 0.05, 0.14, Math.cos(k * 1.047) * 0.16, 0.09, Math.sin(k * 1.047) * 0.16, 4) }
    for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 1.02; kit.cut(g, '#c9a24a', [[-0.16, 0], [0.16, 0], [0.12, 0.12], [-0.12, 0.12]], 0.05, x, FLOOR + 0.02, 0.38); kit.ball(g, kit.lit('#ffe9a8'), 0.045, x, FLOOR + 0.1, 0.3, 0.075); if (i % 2) kit.halo(g, '#ffc870', 1.5, x, FLOOR + 0.2, 0.25, { strength: 0.42 }) }
    const cloth = [-1, 1].map((s) => { const c = kit.live(g, s * IN, FLOOR, -0.22); for (let i = 0; i < 15; i++) kit.disk(c, i % 2 ? red : '#8f2024', 0.24, HIGH - FLOOR, -s * (0.21 + i * 0.425), 0, 0, 0.22, 8); kit.box(c, gold, IN, 0.14, 0.5, (-s * IN) / 2, 0.06, 0); return c })
    // Two skies on one frame: a storm in front, which goes up, and the morning behind it.
    const sky = (c: string, z: number) => { const o = kit.live(g, 0, FLOOR, z); kit.box(o, kit.lit(c), IN * 2 + 0.7, HIGH - FLOOR, 0.03); return o }, morning = sky('#8fc4e0', -2.42), storm = sky('#46566c', -2.36)
    kit.box(morning, kit.lit('#f7dca6'), IN * 2 + 0.7, 1.5, 0.02, 0, 0, 0.02); for (const [x, y, k] of [[-4.6, 3.9, 1], [4.4, 4.2, 1.1], [0.4, 4.6, 0.7]]) for (const [a, b, r] of [[0, 0, 0.42], [0.45, -0.06, 0.3], [-0.45, -0.06, 0.3]]) kit.ball(morning, kit.lit('#fbf6ea'), r * k, x + a * k, y + b * k, 0.02, r * k * 0.6, 0.02)
    for (const [x, y, k] of [[-4.9, 4.3, 1.2], [-1.7, 4.6, 1], [2, 4.4, 1.2], [5.1, 4.5, 1], [-3.3, 3.5, 0.7], [4, 3.4, 0.8]]) for (const [a, b, r] of [[0, 0, 0.5], [0.5, -0.05, 0.36], [-0.5, -0.05, 0.36]]) kit.ball(storm, kit.lit('#2f3b4e'), r * k, x + a * k, y + b * k, 0.03, r * k * 0.6, 0.02)
    const sun = kit.live(g, 4.7, 0, -2.3); sun.scale.setScalar(0.85); kit.disk(sun, kit.lit('#ffd35a'), 0.55, 0.04, 0, 0, 0, 0.55, 28).rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = kit.cut(sun, kit.lit(i % 2 ? '#f2b63a' : '#ffe08a'), [[-0.07, 0.6], [0.07, 0.6], [0, i % 2 ? 0.95 : 1.15]], 0.03); r.rotation.z = a } for (const s of [-1, 1]) kit.ball(sun, '#8a5a24', 0.045, s * 0.17, 0.1, 0.05); kit.tube(sun, '#8a5a24', [-0.22, -0.1, 0, 0.1, 0.22].map((x) => [x, -0.2 + 1.8 * x * x, 0.05]), 0.022)
    const bolts = [-3.4, 2.6].map((x) => { const b = kit.live(g, x, 2.2, -2.2); kit.cut(b, kit.lit('#fff6c8'), [[0.1, 2.2], [0.5, 2.2], [0.2, 1.3], [0.5, 1.3], [-0.25, 0], [0, 1], [-0.25, 1]], 0.03); return b })

    // ---------- the sea: wooden screws from one side to the other ----------
    const screw = (r: number, color: string, y: number, z: number) => {
      const N = 150, M = 12, pos: number[] = [], col: number[] = [], long = IN * 2 + 0.5, a = new T.Color(color), b = new T.Color('#eef8f6'), c = new T.Color(), P = (i: number, j: number) => { const x = (i / N - 0.5) * long, w = (j / M) * TAU, k = Math.sin(w - (i / N) * TAU * 7), q = r * (1 + 0.5 * k); return { p: [x, Math.cos(w) * q, Math.sin(w) * q], k } }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [P(i, j), P(i, j + 1), P(i + 1, j), P(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) for (const v of tri) { pos.push(...q[v].p); c.copy(a).lerp(b, q[v].k > 0.72 ? 0.9 : 0); col.push(c.r, c.g, c.b) } }
      const o = kit.live(g, 0, y, z); kit.mesh(o, kit.colored(pos, col), '#ffffff'); return o
    }
    const waves = [screw(0.24, '#2c6a92', 0.42, -2.05), screw(0.24, '#3985ab', 0.36, -1.55), screw(0.22, '#2f7ba2', 0.3, -0.98), screw(0.2, '#4a9abd', 0.26, -0.52)]
    const ship = kit.live(g); kit.cut(ship, '#8a5a34', [[-0.62, 0.16], [-0.5, -0.16], [0.42, -0.16], [0.7, 0.24], [0.34, 0.12]], 0.06); kit.rod(ship, '#6b4a35', [0, 0, 0], [0, 1.15, 0], 0.025); kit.cut(ship, '#fbf3dc', [[-0.34, 0.32], [0.28, 0.32], [0.42, 0.66], [0.24, 1], [-0.24, 1]], 0.03, 0.03, 0, 0.05); kit.cut(ship, '#c8402f', [[0, 1.15], [-0.28, 1.22], [0, 1.29]], 0.02)

    // ---------- the name: painted boards, the long word on ropes and the short one on poles ----------
    const name = roomy(spell(NAME, stage)), size = WIDE / name.wide, MIDY = 2.72, wood = new T.MeshStandardMaterial({ color: '#8a5530', roughness: 0.9 }), leaf = new T.MeshStandardMaterial({ color: '#ffd865', emissive: '#ffb52e', emissiveIntensity: 0.42, roughness: 0.45 }), dip = umlaut(name.strokes)
    const boards = [...new Set(name.strokes.map((s) => s.letter))].map((n) => {
      const top = n < 10, strokes = name.strokes.filter((s) => s.letter === n && s.long > 0.1), zero = strokes.map(() => 0), o = kit.live(g), b = kit.live(o, 0, MIDY, 0), rope = kit.live(o), xs = strokes.flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k))), x0 = Math.min(...xs.map((v) => v.x)) * size, x1 = Math.max(...xs.map((v) => v.x)) * size, up = Math.max(...xs.map((v) => v.y)) * size; b.scale.setScalar(size); rope.position.y = MIDY + up - 0.05
      for (const [m, half, z] of [[wood, 0.105, -0.05], [wood, 0.105, -0.03], [leaf, 0.08, 0]] as const) band(b, strokes, zero, m, { half, z }).shown(99)
      if (top) for (const x of [lerp(x0, x1, 0.2), lerp(x0, x1, 0.8)]) kit.rod(rope, '#cdbb92', [x, 0, -0.04], [x, 1, -0.04], 0.014); else kit.rod(o, '#7a5236', [(x0 + x1) / 2, -0.4, -0.12], [(x0 + x1) / 2, MIDY - 1.62, -0.12], 0.05)
      return { o, n, top, rope, i: top ? n : n - 11 }
    })
    const dots = dip.map((d) => { const o = kit.live(g), at = V((d.x + (d.x < -0.05 ? -0.02 : 0.02)) * size, MIDY + d.y * size, -0.62); kit.ball(o, wood, 0.18, 0, 0, -0.05, 0.18, 0.05); kit.ball(o, leaf, 0.15, 0, 0, 0, 0.15, 0.09); return { o, at } })

    // ---------- the goddess on her cloud ----------
    const cloud = kit.live(g), CX = (dots[0].at.x + dots[1].at.x) / 2; for (const [x, y, r] of [[-0.55, 0, 0.3], [0, -0.05, 0.4], [0.55, 0, 0.3], [0.28, 0.12, 0.28], [-0.28, 0.12, 0.28]]) kit.ball(cloud, '#fbf8f0', r, x, y - 0.12, -0.12, r * 0.62, r * 0.4); const lines = kit.live(cloud, 0, 0, -0.1); for (const x of [-0.62, 0.62]) kit.rod(lines, '#cdbb92', [x, 0, 0], [x, 1, 0], 0.016)
    const diva = doll(kit, cloud, '#5a3f9a', { skirt: '#5a3f9a', hair: '#e8e0d4' }), hold2 = [-1, 1].map((s) => limb(kit, diva, '#5a3f9a', s, 0.2)); diva.scale.setScalar(1.75); diva.position.set(0, 0.03, 0.02); kit.ball(diva, '#e8e0d4', 0.085, 0, 0.55, -0.03, 0.12); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + (i / 6) * 0.8); kit.cone(diva, '#ffe08a', 0.02, 0.1, Math.cos(a) * 0.13, 0.5 + Math.sin(a) * 0.13, -0.05, 4).rotation.z = a - Math.PI / 2 } for (const s of [-1, 1]) kit.ball(diva, '#e58f7a', 0.016, s * 0.055, 0.405, 0.075); const mouth = kit.live(diva, 0, 0.392, 0.088); kit.ball(mouth, '#7a2230', 0.02, 0, 0, 0, 0.024, 0.01)

    // ---------- the men who do all this ----------
    const crew = kit.live(root, X - IN - 0.15, 0.13, Z + 0.98), W = -0.75; kit.box(crew, '#7a5236', 3.1, 0.14, 1.36, 0.2, -0.16, -0.02); const drum = kit.live(crew, W, 0, -0.02); kit.disk(drum, '#9a6b42', 0.13, 0.62, 0, 0, 0, 0.13, 12); for (let i = 0; i < 5; i++) kit.ring(drum, '#cdbb92', 0.14, 0.02, 0, 0.36 + i * 0.045, 0).rotation.x = Math.PI / 2; for (const a of [0, Math.PI / 2]) { const b = kit.box(drum, '#c98f55', 1.24, 0.045, 0.045, 0, 0.24, 0); b.rotation.y = a } kit.rod(crew, '#cdbb92', [W + 0.1, 0.45, 0.0], [0.5, 3.6, -0.75], 0.013)
    const men = ['#c8b48a', '#7a8a9a', '#a5674a', '#6f7f5a'].map((c, i) => { const d = doll(kit, crew, c, { trousers: '#3f3a38', hat: i % 2 ? '#3a3230' : undefined, hair: ['#8a5a34', '#6d4630', '#c9c5bd', '#3a2a22'][i] }), arms = [-1, 1].map((s) => limb(kit, d, '#e8dcc0', s)), cup = kit.live(arms[1], 0.02, -0.2, 0.02); kit.disk(cup, '#ffffff', 0.032, 0.06, 0, -0.03, 0, 0.04, 10); kit.disk(cup, '#5a3420', 0.034, 0.004, 0, 0.027, 0, 0.034, 10); d.scale.setScalar(0.98); return { d, arms, cup, a: (i / 4) * TAU, i } })
    const table = kit.live(crew, 0.72, 0, 0.12); kit.box(table, '#a5825a', 0.5, 0.03, 0.34, 0, 0.27, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(table, '#8a6a4c', 0.035, 0.27, 0.035, a * 0.21, 0, b * 0.13); kit.disk(table, '#4a4f58', 0.055, 0.12, -0.1, 0.3, 0, 0.04, 12); kit.rod(table, '#4a4f58', [-0.06, 0.36, 0], [0.0, 0.42, 0], 0.012); kit.disk(table, '#f4efe3', 0.1, 0.012, 0.12, 0.3, 0); for (let i = 0; i < 6; i++) kit.ball(table, '#c98540', 0.032, 0.12 + Math.cos(i * 1.05) * 0.055, 0.325, Math.sin(i * 1.05) * 0.055, 0.02)

    const p = V(), v = V(), at = (x: number, y: number, z = 0): [number, number, number] => [X + x, y, Z + z], crewAt: [number, number, number] = [X - IN - 0.15 + W, 0.42, Z + 0.95], cafe: [number, number, number] = [X - IN + 0.4, 0.42, Z + 1.05], full = at(0, 3.25, -0.5)
    const FLASH = [4.0, 6.1], thunder = (a: number): Cue[] => [[a, () => sound.hiss({ from: 3200, to: 1200, dur: 0.12, vol: 0.18 })], [a + 0.22, () => { sound.hiss({ from: 220, to: 50, dur: 1.2, vol: 0.45 }); sound.note(26, { voice: 'organ', dur: 0.9, vol: 0.16 }) }]], winding = (t: number) => hold(t, 0.3, 0.5, OPEN, OPEN + 0.2) + hold(t, DROP - 0.2, DROP, DOWN + 1, STUCK) + hold(t, SHOUT + 0.75, SHOUT + 0.95, LAND + 0.8, LAND + 1.1)
    const PIPES = '79:.5 81:.5 83:.5 84:.5 86:1.4'
    return {
      seconds: END,
      cues: [
        ...[0.12, 0.42, 0.72].map((a): Cue => [a, () => sound.note(41, { voice: 'wood', dur: 0.2, vol: 0.34 })]), ...beat(UP, 0.3, 7, (i) => { sound.note([57, 54][i % 2], { voice: 'wood', dur: 0.06, vol: 0.12 }); sound.glide(150 + i * 7, 180 + i * 7, { dur: 0.2, type: 'sawtooth', vol: 0.02 }) }), [UP + 0.2, () => sound.hiss({ from: 400, to: 900, dur: 1.8, vol: 0.11 })],
        [OPEN - 0.1, () => sound.hiss({ from: 380, to: 800, dur: 5.8, vol: 0.13 })], ...FLASH.flatMap(thunder), ...beat(OPEN, 0.36, 16, (i) => [[43, 50, 58], [42, 50, 57], [43, 51, 60], [38, 50, 54]][Math.floor(i / 4) % 4].forEach((n) => sound.note(n, { voice: 'organ', dur: 0.2, vol: 0.05 }))),
        ...boards.map(({ top, i }): Cue => [top ? DROP + 0.45 + i * 0.27 : RISE + 0.4 + i * 0.25, () => { sound.note(top ? 67 + [0, 2, 3, 5, 7, 8, 11, 12, 14, 15][i] : 74 + i * 5, { voice: 'glass', dur: 0.5, vol: 0.11 }); sound.note(45, { voice: 'wood', dur: 0.1, vol: 0.12 }) }]),
        [CALM, () => { sound.glide(120, 210, { dur: 0.8, vol: 0.08 }); sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 170, voice: 'glass', vol: 0.1, delay: 0.3 }) }], [CALM + 0.3, () => [43, 55, 59, 62].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.2, vol: 0.05 }))],
        [STUCK, () => { sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.34 }); sound.glide(700, 240, { dur: 0.25, type: 'sawtooth', vol: 0.04 }) }], [STUCK + 0.75, () => { sound.note(88, { voice: 'glass', dur: 0.15, vol: 0.09 }); sound.hiss({ from: 700, to: 900, dur: 0.5, vol: 0.06, delay: 0.25 }) }], [STUCK + 1.35, () => sound.hiss({ from: 2600, to: 1800, dur: 0.35, vol: 0.05 })],
        // The five notes that everybody knows from this opera, only sung at the top of her voice.
        [SHOUT, () => sound.tune(PIPES, { bpm: 330, voice: 'brass', vol: 0.09 })], [SHOUT + 0.65, () => [0, 1, 2, 3].forEach((i) => sound.note(90 + i * 2, { voice: 'glass', dur: 0.1, vol: 0.06, delay: i * 0.05 }))], ...beat(SHOUT + 0.95, 0.12, 5, (i) => sound.note([57, 54][i % 2], { voice: 'wood', dur: 0.05, vol: 0.13 })), [LAND - 0.3, () => sound.glide(900, 300, { dur: 0.3, vol: 0.06 })],
        [LAND, () => { sound.note(86, { voice: 'glass', dur: 1, vol: 0.14 }); sound.note(91, { voice: 'glass', dur: 1, vol: 0.12, delay: 0.12 }); for (const d of dots) sparks.burst(d.at.clone().add(g.position), { n: 22, colors: ['#ffe08a', '#fff6d0'], up: 0.8, speed: 0.9, size: 0.035, gravity: 2 }) }],
        [LAND + 1.1, () => { perform(); sound.tune('79:.5 81:.5 83:.5 84:.5 86:2', { bpm: 250, voice: 'glass', vol: 0.12 }); sound.tune('67:.5 69:.5 71:.5 72:.5 74:2', { bpm: 250, voice: 'brass', vol: 0.05 }) }], chord(sound, LAND + 2, [43, 55, 59, 62, 67], { dur: 2.2 }), ...beat(LAND + 1.4, 0.085, 28, () => sound.hiss({ from: 2300, to: 1500, dur: 0.07, vol: 0.05 })),
      ],
      shots: [
        { at: 0, turn: -24, pitch: 16, near: 0.055, target: crewAt }, { at: UP + 0.7, turn: -20, pitch: 13, near: 0.065, target: [crewAt[0] + 0.2, 0.55, crewAt[2]] }, { at: OPEN + 0.5, turn: -14, pitch: 9, near: 0.39, target: full }, { at: STUCK + 0.15, turn: -12, pitch: 9, near: 0.38, target: full },
        { at: STUCK + 0.8, turn: -22, pitch: 14, near: 0.05, target: cafe }, { at: STUCK + 1.35, turn: -20, pitch: 13, near: 0.048, target: cafe }, { at: STUCK + 1.95, turn: -12, pitch: 5, near: 0.085, target: at(CX, 4.2, -0.6) }, { at: SHOUT + 0.8, turn: -13, pitch: 5, near: 0.09, target: at(CX, 4.1, -0.6) }, { at: LAND + 0.1, turn: -14, pitch: 7, near: 0.12, target: at(CX, 3.3, -0.6) }, { at: LAND + 1.5, turn: -14, pitch: 9, near: 0.38, target: full }, { at: END, turn: -17, pitch: 11, near: 0.41, target: full },
      ],
      light: (t) => ({ night: 0.72 * hold(t, 0, 1.1, END - 0.9, END) - 0.25 * hold(t, CALM, CALM + 0.8, END - 1, END), sky: ['#2a2f5c', '#8a6a86'], sun: '#ffe0b0', much: 0.8 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const come = ramp(t, -0.5, 0.35); g.position.y = lerp(-8, 0, come); crew.position.y = lerp(-1.4, 0.13, come); g.visible = crew.visible = come > 0
        const open = ramp(t, UP, OPEN); cloth.forEach((c) => (c.scale.x = lerp(1, 0.085, open)))
        const calm = ramp(t, CALM, CALM + 0.9), rough = 1 - 0.65 * calm; storm.scale.y = Math.max(0.01, 1 - calm); storm.position.y = FLOOR + (HIGH - FLOOR) * calm; storm.visible = calm < 0.99; bolts.forEach((b, i) => { const k = t - FLASH[i]; b.visible = (k > 0 && k < 0.13) || (k > 0.2 && k < 0.32) }); sun.position.y = lerp(-0.6, 2.05, ramp(t, CALM + 0.3, CALM + 1.8)); sun.rotation.z = t * 0.25; sun.visible = calm > 0
        waves.forEach((w, i) => { w.rotation.x = (i % 2 ? 1 : -1) * (t * 3.2 - 1.6 * Math.max(0, t - CALM)) })
        const sail = part(t, OPEN - 0.6, 12.4); ship.position.set(lerp(-IN - 0.4, IN + 0.6, sail), 0.62 + 0.13 * Math.sin(t * 3.4) * rough, -1.28); ship.rotation.z = 0.25 * Math.sin(t * 3.4 + 1) * rough; ship.visible = sail < 1
        for (const { o, top, rope, i } of boards) { const a = top ? DROP + i * 0.27 : RISE + i * 0.25, k = part(t, a, a + 0.55), y = top ? 2.3 * (1 - k * k) : -3.1 * (1 - pop(k)); o.position.set(0, y + (top ? 0.16 * Math.abs(boing(t, a + 0.55, 12, 3.4)) : 0) + 0.025 * Math.sin(t * 1.9 + i * 1.1) * (k >= 1 ? 1 : 0), top ? -1.32 : -0.76); o.visible = k > 0 && open > 0.05; rope.scale.y = Math.max(0.02, CEIL - rope.position.y - o.position.y); o.rotation.z = top ? 0.02 * Math.sin(t * 1.5 + i) : 0.015 * Math.sin(t * 2.1 + i) }
        // Half way down somebody says the word coffee.
        const half = 1.15, low = 0.42, HID = 2.85, y = MIDY + dots[0].at.y - MIDY + (t < STUCK ? lerp(HID, half, ramp(t, DOWN, STUCK)) : t < LAND + 0.7 ? lerp(half, low, ramp(t, SHOUT + 0.95, LAND)) : lerp(low, HID, ramp(t, LAND + 0.7, LAND + 1.9))); cloud.position.set(CX + 0.05 * Math.sin(t * 1.6), y - 0.09 * boing(t, STUCK, 13, 2.2) - 0.05 * boing(t, LAND, 16, 4), -0.34); lines.scale.y = Math.max(0.02, CEIL + 0.2 - cloud.position.y); cloud.visible = t > DOWN - 0.1 && t < LAND + 1.95; cloud.rotation.z = 0.05 * boing(t, STUCK, 6, 0.9)
        const cross = hold(t, STUCK + 0.5, STUCK + 0.9, SHOUT - 0.2, SHOUT), loud = hold(t, SHOUT, SHOUT + 0.08, SHOUT + 1.1, SHOUT + 1.25), tap = cross * Math.max(0, Math.sin(t * 17)); diva.rotation.z = 0.05 * tap; diva.position.y = 0.03 + 0.03 * tap; diva.rotation.x = -0.12 * loud; mouth.scale.setScalar(0.5 + 1.1 * loud + 0.35 * loud * Math.sin(t * 40)); const free = t > LAND ? 1 : 0; hold2.forEach((h, s) => { h.rotation.set(-0.45 + 0.3 * loud, 0, (s ? 1 : -1) * lerp(1.15, 0.7, cross) + free * (s ? 1 : -1) * (0.9 + 0.35 * Math.sin(t * 9))) }); cloud.updateMatrixWorld(true)
        dots.forEach(({ o, at: a }, i) => { v.copy(a); const k = part(t, LAND - 0.3, LAND + i * 0.12); if (k < 1) { g.worldToLocal(hold2[i].localToWorld(p.set(i ? 0.02 : -0.02, -0.27, 0.05))); v.lerpVectors(p, a, k * k) } o.position.copy(v); o.visible = t > DOWN - 0.1; o.scale.setScalar(1 + 0.35 * boing(t, LAND + i * 0.12, 18, 4)); o.rotation.z = t < LAND ? 0 : 0.2 * Math.sin(t * 3 + i) })
        // Round and round, and a cup of coffee.
        const w = winding(t), turn = Math.min(t, OPEN + 0.2) * 2.4 + Math.max(0, Math.min(t, STUCK) - DROP) * 1.9 + Math.max(0, Math.min(t, LAND + 1) - SHOUT - 0.85) * 4.4, rest = ramp(t, STUCK - 0.35, STUCK + 0.3) * (1 - ramp(t, SHOUT + 0.6, SHOUT + 0.95)), bow = hold(t, LAND + 1.8, LAND + 2.1, END - 0.8, END - 0.4); drum.rotation.y = -turn
        men.forEach(({ d, arms, cup, a, i }) => {
          const b = a + turn, ring = V(W + Math.cos(b) * 0.53, 0.02, Math.sin(b) * 0.53 - 0.02), chair = V(0.72 + [-0.42, 0.42, -0.22, 0.24][i], 0.02, 0.12 + [0.02, 0.0, -0.36, -0.36][i]), line2 = V(-0.9 + i * 0.5, 0.02, 0.5), q = ring.lerp(chair, rest).lerp(line2, bow); d.position.copy(q); d.position.y += 0.03 * Math.abs(Math.sin(t * 10 + i)) * Math.min(1, w) + 0.12 * hop(t, SHOUT + 0.62 + i * 0.03, SHOUT + 0.9 + i * 0.03)
          const sip = rest * hold(t, STUCK + 0.8 + i * 0.12, STUCK + 1.1 + i * 0.12, STUCK + 1.5 + i * 0.12, STUCK + 1.8 + i * 0.12), face = [Math.PI / 2, -Math.PI / 2, 0.4, -0.4][i]; d.rotation.set(0.2 * Math.min(1, w) * (1 - rest) + 0.75 * bow * Math.max(0, Math.sin((t - LAND - 2) * 2.6)), lerp(lerp(-b + Math.PI, face, rest), 0, bow), 0, 'YXZ'); arms.forEach((m, s) => { m.rotation.x = lerp(lerp(-1.35, s ? -1.15 - 1.05 * sip : -0.5, rest), -0.2, bow); m.rotation.z = rest * (s ? -0.25 * sip : 0) }); cup.visible = rest > 0.5
        })
      },
    }
  },
})
