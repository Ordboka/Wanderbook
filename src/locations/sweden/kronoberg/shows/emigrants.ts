import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { FALU, WHITE, flag } from '../../shared'
import { NAME, field, filled, folk, from, hush, level, plot } from '../stage'

export const title = 'A hole in the America trunk'
const AT: [number, number] = [-4.2, -10.75], LOOK = 184, WIDE = 12

export default defineFinale({
  text: 'In some villages in Småland nearly everybody went to America. From Kallanäs alone, 33 people left between 1857 and 1908. Letters came back from a country with plenty of land to farm. To people who grew oats between stones, that must have sounded made up.',
  source: 'https://www.naturkartan.se/en/kronobergs-lan/kallanas-byn-dar-nastan-alla-for-till-amerika',

  // Everything they own has to go into the trunk, and grandmother says that she is not coming. There is a hole in the bottom. When they open the lid, only one thing has not fallen out.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, -13, 6, -15, -9)
    const JUMP = [0.7, 1.35, 2], SHUT = 2.35, GO = 3.3, DROP = 4.3, WRITTEN = 11.4, HALT = 12.2, OPEN = 13.3, UP = 14, SEE = 15.6, POUR = 17.7, END = 19.5
    const floor = filled(), sheet = onLand(stage, NAME, floor, { at: AT, wide: WIDE, yaw: LOOK }), { size, put } = sheet, ry = (LOOK * Math.PI) / 180

    // A small lake lies where the N is going to be. Nobody drives through that with a horse.
    field(root, put, new T.MeshStandardMaterial({ color: '#aeb5a2', roughness: 0.95 }), [-1.75, 0.45, -2.12, 0.85], 0.012); field(root, onLand(stage, NAME, level(), { at: AT, wide: WIDE, yaw: LOOK }).put, new T.MeshStandardMaterial({ color: '#aeb5a2', roughness: 0.95 }), [-1.6, 0.3, -2, -1.12], 0.03)

    // ---------- the cottage they leave ----------
    const c0 = sheet.put(-5.1, 0.35), yard = plot(stage, c0.x, c0.y, c0.z, LOOK); field(root, put, new T.MeshStandardMaterial({ color: '#8fb35a', roughness: 1 }), [-5.7, -4.2, -0.15, 0.95], 0.02)
    const house = kit.group(yard.g, 0.05, 0.02, -0.62); kit.box(house, '#a9a69c', 1.1, 0.07, 0.62, 0, -0.05, 0); kit.box(house, FALU, 1.04, 0.5, 0.56); for (const x of [-0.52, 0.52]) for (const z of [-0.28, 0.28]) kit.box(house, WHITE, 0.05, 0.5, 0.05, x, 0, z); for (const s of [-1, 1]) { kit.cut(house, FALU, [[-0.28, 0], [0.28, 0], [0, 0.26]], 0.03, s * 0.505, 0.5, 0).rotation.y = Math.PI / 2; const r = kit.box(house, '#6f8f4a', 1.18, 0.05, 0.44, 0, 0.6, s * 0.165); r.rotation.x = s * 0.75 } kit.box(house, '#a5533e', 0.12, 0.26, 0.12, 0.2, 0.72, 0)
    for (const x of [-0.32, 0.34]) { kit.box(house, WHITE, 0.24, 0.24, 0.02, x, 0.16, 0.28); kit.box(house, kit.window, 0.18, 0.18, 0.03, x, 0.19, 0.28) } kit.box(house, WHITE, 0.22, 0.4, 0.02, 0, 0, 0.28); kit.box(house, '#4f6b52', 0.17, 0.37, 0.03, 0, 0, 0.28); flag(kit, yard.g, -0.85, 0, -0.4, 1.15)
    const chair = kit.live(yard.g, -0.42, 0.02, 0.06); kit.box(chair, '#7a5236', 0.2, 0.02, 0.18, 0, 0.13, 0); for (const x of [-0.08, 0.08]) for (const z of [-0.07, 0.07]) kit.rod(chair, '#7a5236', [x, 0, z], [x, 0.14, z], 0.012); kit.box(chair, '#7a5236', 0.2, 0.2, 0.02, 0, 0.15, -0.08)

    // ---------- three carts, three trunks ----------
    const trunk = (g: T.Object3D, paint: string) => { const o = kit.live(g), lid = kit.live(o, 0, 0.27, -0.16); kit.box(o, paint, 0.6, 0.27, 0.32); kit.box(o, '#2a2320', 0.54, 0.005, 0.26, 0, 0.268, 0); for (const x of [-0.24, 0.24]) kit.box(o, '#4a4f57', 0.035, 0.275, 0.33, x, 0, 0); kit.box(lid, paint, 0.61, 0.05, 0.33, 0, 0, 0.16); const r = kit.disk(lid, paint, 0.165, 0.6, 0, 0, 0, 0.165, 18); r.rotation.z = Math.PI / 2; r.scale.set(0.42, 1, 1); r.position.set(0.3, 0.04, 0.16); for (const x of [-0.24, 0.24]) kit.box(lid, '#4a4f57', 0.036, 0.075, 0.34, x, 0.045, 0.16); kit.box(o, '#e2b04a', 0.07, 0.08, 0.02, 0, 0.17, 0.165); for (const [x, c] of [[-0.12, '#c8402f'], [0.12, '#c8402f']] as const) { kit.disk(o, c, 0.035, 0.012, x, 0.13, 0.16, 0.035, 10).rotation.x = Math.PI / 2; kit.disk(o, '#f0c33a', 0.013, 0.014, x, 0.13, 0.163, 0.013, 8).rotation.x = Math.PI / 2 } return { o, lid } }
    const legs = [[0, 2], [3, 5], [6, 8]] as const, horse = (g: T.Object3D, c: string) => { const h = kit.live(g, 0.78, 0, 0), dark = '#4a3428'; kit.ball(h, c, 0.24, 0, 0.36, 0, 0.13, 0.12); kit.rod(h, c, [0.17, 0.4, 0], [0.3, 0.62, 0], 0.065); kit.ball(h, c, 0.12, 0.38, 0.62, 0, 0.065, 0.06).rotation.z = -0.5; kit.rod(h, dark, [0.12, 0.5, 0], [0.27, 0.72, 0], 0.03); kit.rod(h, dark, [-0.22, 0.42, 0], [-0.31, 0.2, 0], 0.03); for (const s of [-1, 1]) { kit.cone(h, c, 0.022, 0.07, 0.32, 0.68, s * 0.035, 5); kit.ball(h, '#241d2b', 0.012, 0.4, 0.645, s * 0.055) } return { h, feet: [[0.15, -1], [0.15, 1], [-0.16, -1], [-0.16, 1]].map(([x, s]) => { const l = kit.live(h, x, 0.3, s * 0.07); kit.rod(l, c, [0, 0, 0], [0, -0.28, 0], 0.03); kit.box(l, dark, 0.06, 0.04, 0.05, 0.005, -0.3, 0); return l }) } }
    const carts = legs.map(([a, b], i) => {
      const g = kit.live(root), bed = kit.live(g), wood = '#a87a4c'; kit.box(bed, wood, 0.86, 0.04, 0.42, 0, 0.22, 0); for (const s of [-1, 1]) { kit.box(bed, '#8f6440', 0.86, 0.05, 0.025, 0, 0.26, s * 0.2); kit.rod(bed, '#8f6440', [0.42, 0.25, s * 0.14], [0.98, 0.33, s * 0.13], 0.014) }
      const wheels = [-1, 1].map((s) => { const w = kit.live(g, -0.08, 0.2, s * 0.25); kit.ring(w, '#5a4030', 0.18, 0.022); for (let k = 0; k < 4; k++) { const u = (k * Math.PI) / 4; kit.rod(w, '#7a5236', [-Math.cos(u) * 0.17, -Math.sin(u) * 0.17, 0], [Math.cos(u) * 0.17, Math.sin(u) * 0.17, 0], 0.011) } kit.ball(w, '#5a4030', 0.035); return w })
      const box = trunk(bed, ['#4f7f8f', '#5f7f4a', '#3f6fae'][i]); box.o.position.set(-0.1, 0.24, 0); const strokes = sheet.strokes.filter((s) => s.letter >= a && s.letter <= b), line = pen(strokes, 0)
      const driver = folk(kit, bed, ['#6f5a48', '#5b6b82', '#7a4a3a'][i], { hat: ['#3a3430', '#4a4038', '#2f2b2a'][i], trousers: '#3b3a40', hair: '#8a5a34' }, 0.95); driver.g.position.set(0.32, 0.16, 0); driver.g.rotation.y = Math.PI / 2
      return { g, bed, wheels, box, line, driver, nag: horse(g, ['#a8703f', '#c9a878', '#8a5a3c'][i]), i, track: band(root, strokes, line.starts, new T.MeshStandardMaterial({ color: '#74593f', roughness: 1 }), { half: 0.085, z: 0, put: (x, y, z) => put(x, y, z + 0.022) }), at: DROP + i * 0.15, to: WRITTEN - 0.35 + i * 0.15 }
    }), last = carts[2]

    // ---------- the family ----------
    const father = folk(kit, root, '#5b6b82', { hat: '#3a3430', trousers: '#3b3a40', hair: '#8a5a34' }, 1.05), mother = folk(kit, root, '#a8503f', { skirt: '#33415e', scarf: '#e8b84a' }, 1), girl = folk(kit, root, '#e0a93a', { skirt: '#a8503f', scarf: '#c8402f' }, 0.68), boy = folk(kit, root, '#5f8a5a', { trousers: '#6a5a48', hair: '#d9b25a' }, 0.72), kin = [father, mother, girl, boy]
    const gran = folk(kit, root, '#5a5262', { skirt: '#2f2b36', scarf: '#e9e4da' }, 0.98), first = trunk(root, '#3f6fae'), pot = kit.live(root); kit.lathe(pot, '#c97b4a', [[0.07, 0], [0.09, 0.02], [0.06, 0.14], [0.045, 0.16], [0, 0.18]], 0, 0, 0, 16); kit.rod(pot, '#c97b4a', [0.06, 0.05, 0], [0.13, 0.13, 0], 0.014); kit.ball(pot, '#3a3430', 0.016, 0, 0.19, 0); kit.ring(pot, '#3a3430', 0.045, 0.01, -0.09, 0.09, 0)
    const cups = kin.map(() => { const c = kit.live(root); kit.lathe(c, '#fbf8ee', [[0.02, 0], [0.035, 0.01], [0.042, 0.055]], 0, 0, 0, 12); kit.disk(c, '#5a3a24', 0.036, 0.004, 0, 0.042, 0, 0.036, 12); return c })

    // ---------- all they own ----------
    const own: [number, (g: T.Group) => void][] = [
      [1.15, (g) => { kit.lathe(g, '#2f6fae', [[0.05, 0], [0.09, 0.03], [0.085, 0.1], [0.04, 0.14], [0, 0.15]], 0, 0, 0, 12); kit.rod(g, '#2f6fae', [0.07, 0.06, 0], [0.15, 0.13, 0], 0.016); kit.ring(g, '#23262f', 0.07, 0.01, 0, 0.14, 0) }],
      [1.2, (g) => { for (const s of [-1, 1]) { kit.ball(g, '#f0c33a', 0.1, 0.02 * s, 0.045, s * 0.055, 0.045, 0.045); kit.ball(g, '#7a4a2a', 0.05, -0.04 + 0.02 * s, 0.075, s * 0.055, 0.02, 0.03) } }],
      [1.1, (g) => { kit.box(g, '#c8402f', 0.2, 0.05, 0.17); kit.box(g, '#fbf6ea', 0.202, 0.052, 0.03, 0, 0, 0.03); kit.box(g, '#fbf6ea', 0.03, 0.052, 0.172, 0.04, 0, 0); kit.box(g, '#fbf6ea', 0.18, 0.04, 0.15, 0, 0.05, 0) }],
      [1.05, (g) => { kit.ball(g, '#d8902f', 0.12, 0, 0.05, 0, 0.055, 0.1); for (const x of [-0.04, 0.02, 0.07]) kit.box(g, '#fbe6b8', 0.012, 0.01, 0.1, x, 0.1, 0) }],
      [1.1, (g) => { kit.box(g, '#b8402a', 0.14, 0.05, 0.19); kit.box(g, '#fbf6ea', 0.13, 0.03, 0.185, 0.008, 0.01, 0); kit.box(g, '#f0c33a', 0.06, 0.004, 0.015, 0, 0.05, 0); kit.box(g, '#f0c33a', 0.015, 0.004, 0.09, 0, 0.05, 0) }],
      [1.3, (g) => { kit.disk(g, '#e07a2f', 0.055, 0.03, -0.05, 0, 0, 0.055, 12); kit.disk(g, '#e07a2f', 0.045, 0.031, 0.03, 0, 0, 0.045, 12); kit.box(g, '#4a3428', 0.17, 0.02, 0.022, 0.14, 0.012, 0); kit.box(g, '#4a3428', 0.03, 0.026, 0.05, 0.23, 0.01, 0); kit.rod(g, '#f4efe3', [-0.08, 0.035, 0], [0.22, 0.04, 0], 0.004) }],
      [1.2, (g) => { kit.ball(g, '#e2323a', 0.07, 0, 0.065, 0, 0.062); kit.rod(g, '#5a4030', [0, 0.11, 0], [0.015, 0.16, 0], 0.008); kit.ball(g, '#6fb04a', 0.03, 0.04, 0.145, 0, 0.008, 0.016) }],
      [1.1, (g) => { kit.lathe(g, '#f6f1e4', [[0.03, 0], [0.1, 0.02], [0.12, 0.05], [0.1, 0.04], [0, 0.015]], 0, 0, 0, 14); kit.ring(g, '#2f6fae', 0.108, 0.008, 0, 0.045, 0).rotation.x = Math.PI / 2 }],
      [1.15, (g) => { kit.ball(g, '#f0ead8', 0.075, 0, 0.07, 0); for (const a of [0, 0.8, 1.6]) { const r = kit.ring(g, ['#3f9a6a', '#5fb58a', '#3f9a6a'][a / 0.8], 0.073, 0.012, 0, 0.07, 0); r.rotation.y = a } }],
    ]
    const spots = carts.flatMap((c) => c.line.starts.flatMap((s0, k) => { const s = sheet.strokes.filter((s) => s.letter >= legs[c.i][0] && s.letter <= legs[c.i][1])[k], n = Math.max(2, Math.round(s.long / 0.112)); return Array.from({ length: n }, (_, j) => { const u = (j + 0.5) / n, p = s.at(u); return { c, d: s0 + u * s.long, x: p.x, y: p.y } }) })), piles = own.map(([k, build], i) => { const mine = spots.map((s, j) => ({ ...s, j })).filter(({ j }) => (j * 4) % own.length === i); return { k, mine, herd: crowd(root, mould(build), mine.length) } }); piles.forEach((q) => (q.herd.mesh.castShadow = true))

    const p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), end = sheet.put(4.25, -0.62), stop = plot(stage, end.x, end.y, end.z, LOOK), begin = yard.out(1.5, 0, 0.5)
    const far = (c: (typeof carts)[number], t: number) => pace(t, c.at, c.to, 0.07) * c.line.long, mid: [number, number, number] = [AT[0] + 0.45, 0.8, AT[1] - 0.1]
    // Where a cart is, and which way it goes: from the yard, along its letters, and on to where they rest.
    const REST = [stop.out(-0.7, 0, 0.98), stop.out(-2.6, 0, 0.98), stop.out(0.35, 0, 0.35)].map((v, i) => (i === 0 ? stop.out(-4.6, 0, 0.98) : v))
    const pose = (c: (typeof carts)[number], t: number, out: T.Vector3) => {
      if (t < c.at) { const s = c.i === 2 ? begin : yard.out(2.9 + (1 - c.i) * 1.35, 0, 0.85), a = c.line.at(0), to = put(a.x, a.y), k = ramp(t, GO, c.at), m = c.i ? sheet.put(lerp(-4, a.x, 0.5), 0.95) : s.clone().lerp(to, 0.5); return out.set((1 - k) ** 2 * s.x + 2 * k * (1 - k) * m.x + k * k * to.x, 0, (1 - k) ** 2 * s.z + 2 * k * (1 - k) * m.z + k * k * to.z) }
      if (t <= c.to) { const v = c.line.at(far(c, t)); return out.copy(put(v.x, v.y)) }
      const v = c.line.at(c.line.long), a = put(v.x, v.y), k = ramp(t, c.to, HALT + 0.2); return out.lerpVectors(a, REST[c.i], k)
    }
    // An old tune would be nice here, but this one is made up.
    const WALTZ = '64:.5 69:1 71:.5 72:1 71:.5 69:1 68:.5 69:1.5 64:.5 69:1 71:.5 72:1 74:.5 76:2 76:.5 77:1 76:.5 74:1 72:.5 71:1 74:.5 72:1.5 69:.5 71:1 69:.5 68:1 71:.5 69:2'
    return {
      seconds: END,
      cues: [
        ...JUMP.map((a, i): Cue => [a + 0.3, () => { sound.note(40 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.28 }); if (i < 2) sound.glide(280, 420, { dur: 0.2, type: 'triangle', vol: 0.05, delay: 0.12 }); sparks.burst(yard.out(0.35, 0.3, 0.42), { n: 6, colors: ['#cfc4a8'], up: 0.8, speed: 0.6, size: 0.025 }) }]), [SHUT, () => { sound.note(55, { voice: 'wood', dur: 0.1, vol: 0.3 }); sound.note(91, { voice: 'glass', dur: 0.4, vol: 0.08 }) }], [GO - 0.2, () => sound.glide(420, 260, { dur: 0.35, type: 'triangle', vol: 0.05 })],
        [GO + 0.3, () => sound.tune(WALTZ, { bpm: 208, voice: 'brass', vol: 0.055 })], ...beat(GO + 0.3, 0.865, 10, (i) => { for (const n of [[45, 52, 57], [45, 52, 57], [40, 52, 56], [45, 52, 57], [41, 53, 57], [48, 55, 60], [38, 50, 57], [40, 52, 56], [40, 52, 56], [45, 52, 57]][i]) sound.note(n, { voice: 'organ', dur: 0.8, vol: 0.028 }) }), ...beat(GO + 0.2, 0.16, 54, (i) => sound.note(i % 2 ? 67 : 72, { voice: 'wood', dur: 0.04, vol: 0.05 })), ...beat(DROP + 0.1, 0.19, 37, (i) => sound.note([79, 86, 74, 91, 83][i % 5], { voice: i % 3 ? 'wood' : 'glass', dur: 0.12, vol: 0.045 })),
        [HALT + 0.1, () => sound.glide(240, 170, { dur: 0.3, type: 'triangle', vol: 0.06 })], [OPEN, () => sound.glide(150, 320, { dur: 0.6, type: 'sawtooth', vol: 0.035 })], [UP, () => sound.tune('60:.4 64:.4 67:.4 72:1.2', { bpm: 230, voice: 'brass', vol: 0.08 })], [UP + 0.6, () => sound.hiss({ from: 1800, to: 900, dur: 0.25, vol: 0.09 })],
        [SEE + 0.5, () => { sound.tune('64:1 69:1 71:.5 72:1.5 71:.5 69:3', { bpm: 190, voice: 'glass', vol: 0.09 }); perform('vaxjo', 'thor') }], chord(sound, SEE + 0.5, [45, 52, 57, 60, 64], { dur: 2.6 }), chord(sound, SEE + 2.4, [45, 52, 57, 61, 64], { dur: 1.3 }),
      ],
      shots: [
        { at: 0, turn: from(LOOK) + 8, pitch: 15, near: 0.075, target: yard.aim(0.1, 0.42, 0.2) }, { at: SHUT + 0.2, turn: from(LOOK) + 4, pitch: 16, near: 0.08, target: yard.aim(0.15, 0.42, 0.2) }, { at: GO + 1, turn: from(LOOK) + 2, pitch: 24, near: 0.15, target: yard.aim(1.6, 0.4, 0.5) }, { at: DROP + 1.5, turn: from(LOOK), pitch: 32, near: 0.2, target: sheet.put(-2.1, 0).toArray() as [number, number, number] }, { at: 8.4, turn: from(LOOK), pitch: 44, near: 0.362, target: mid }, { at: WRITTEN, turn: from(LOOK), pitch: 44, near: 0.362, target: mid },
        { at: OPEN - 0.2, turn: from(LOOK) - 8, pitch: 17, near: 0.08, target: stop.aim(0.2, 0.55, 0.35) }, { at: SEE - 0.1, turn: from(LOOK) - 6, pitch: 17, near: 0.078, target: stop.aim(0.2, 0.55, 0.35) }, { at: SEE + 1.1, turn: from(LOOK), pitch: 42, near: 0.362, target: mid }, { at: SEE + 1.6, turn: from(LOOK), pitch: 42, near: 0.362, target: mid }, { at: END - 0.5, turn: from(LOOK) + 12, pitch: 22, near: 0.1, target: stop.aim(-0.1, 0.55, 0.35) }, { at: END, turn: from(LOOK) + 12, pitch: 22, near: 0.1, target: stop.aim(-0.1, 0.55, 0.35) },
      ],
      light: (t) => ({ night: 0.1 * hold(t, SEE, SEE + 2, END - 0.6, END), sky: ['#7f9fd0', '#ffcf94'], sun: '#ffc487', much: 0.85 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        // ---------- the lid will not shut ----------
        const load = GO - 0.35, wide = 0.5 - 0.17 * ramp(t, 0.98, 1.05) - 0.17 * ramp(t, 1.63, 1.7) - 0.16 * ramp(t, 2.28, SHUT), press = JUMP.reduce((a, j) => a + hold(t, j + 0.27, j + 0.32, j + 0.36, j + 0.5), 0), hoist = ramp(t, SHUT + 0.25, load + 0.15), seat = V(-0.1, 0.24, 0)
        first.o.visible = t < load + 0.15; first.o.position.copy(yard.out(0.35, 0, 0.42)); first.o.rotation.y = ry; first.lid.rotation.x = -wide * (1 - 0.7 * press); first.o.scale.set(1, 1 - 0.06 * press, 1)
        for (const c of carts) {
          const { g, bed, wheels, box, line, driver, nag, i, track } = c, d = far(c, t), go = hold(t, GO, GO + 0.25, HALT, HALT + 0.2); pose(c, t, p); pose(c, t + 0.05, w); const b = pose(c, t - 0.05, V()); w.sub(b); let turn = w.length() > 0.004 ? Math.atan2(-w.z, w.x) : c.i === 2 && t < 8 ? ry : ry + 0.06
          if (t > c.at - 0.05 && t < c.to + 0.05) { line.way(d, 0.09, w); const o = put(0, 0), a = put(w.x, w.y).sub(o); turn = Math.atan2(-a.z, a.x) } const settle = ramp(t, HALT - 0.15, HALT + 0.35); if (settle > 0) { const k = Math.atan2(Math.sin(ry - turn), Math.cos(ry - turn)); turn += k * settle }
          const air = line.down(d) || t < c.at || t > c.to ? 0 : 1; g.position.copy(p); g.position.y = floor(p.x, p.z) + 0.02 + 0.09 * air; g.rotation.set(0, turn, 0); g.scale.setScalar(0.8); bed.rotation.set(0.04 * Math.sin(t * 17 + i) * go, 0, 0.03 * Math.sin(t * 13 + i * 2) * go + 0.02 * boing(t, HALT, 20, 5)); wheels.forEach((o) => (o.rotation.z = -(t < c.at ? 0 : 1) * d * size * 4.6 - go * (t < c.at ? (t - GO) * 6 : 0)))
          nag.feet.forEach((f, k) => (f.rotation.z = 0.55 * Math.sin(t * 15 + i + (k === 0 || k === 3 ? 0 : Math.PI)) * go)); nag.h.position.y = 0.03 * Math.abs(Math.sin(t * 15 + i)) * go; nag.h.rotation.z = -0.03 * Math.sin(t * 15) * go; driver.g.visible = i < 2; driver.arms.forEach((a) => (a.rotation.x = -1.1 + 0.15 * Math.sin(t * 13 + i))); track.shown(t > c.at ? d : -1)
          box.o.visible = i < 2 || t >= load + 0.15; box.lid.rotation.x = i === 2 ? -1.9 * pop(part(t, OPEN, OPEN + 0.5)) * (t > OPEN ? 1 : 0) : 0; box.o.rotation.y = 0; box.o.position.y = 0.24 + 0.02 * Math.abs(Math.sin(t * 21 + i)) * go
        }
        last.g.updateMatrixWorld(); if (hoist > 0 && first.o.visible) { const to = seat.clone().applyMatrix4(last.bed.matrixWorld); first.o.position.lerp(to, hoist); first.o.position.y += 0.35 * hop(hoist, 0, 1); first.o.scale.setScalar(lerp(1, 0.8, hoist)) }

        // ---------- everything that falls out ----------
        for (const { k, mine, herd } of piles) { mine.forEach(({ c, d, x, y, j }, n) => { const now = far(c, t) + 0.6 * part(t, c.to, c.to + 0.35), at = now > d + 0.12 && t > c.at ? 1 : 0; if (!at) { herd.put(n, p.set(0, -5, 0), q.identity(), 1e-4); return } const back = (now - d - 0.12) / ((c.line.long / (c.to - c.at)) * 0.34), u = Math.min(1, back), z = u; put(x, y, 0, p); p.x += 0.05 * (dice(j, 1) - 0.5); p.z += 0.05 * (dice(j, 2) - 0.5); p.y += 0.03 + 0.2 * (1 - z) * (1 - z) + 0.06 * hop(z, 0.5, 1) + 0.05 * hop(t, SEE + 1 + (x + 4) * 0.09, SEE + 1.35 + (x + 4) * 0.09); herd.put(n, p, q.setFromEuler(e.set(3 * (1 - z), ry + (dice(j, 3) - 0.5) * 1.6, 2 * (1 - z))), k * 0.86) }); herd.send() }

        // ---------- the family pushes, and walks behind ----------
        const lidTop = (x: number, z: number) => yard.out(0.35 + x, 0.33 + 0.2 * wide - 0.02 * press, 0.42 + z)
        kin.forEach((f, i) => {
          const start = [yard.out(1.0, 0.02, 0.36), yard.out(-0.12, 0.02, 0.5), yard.out(0.1, 0.02, 0.86), yard.out(0.7, 0.02, 0.86)][i], turns = [-1.4, 1.35, 2.6, -2.5][i]; let a = ry + turns, y = 0
          f.g.visible = true; p.copy(start); const j = [JUMP[2], 9, JUMP[0], JUMP[1]][i], up = part(t, j, j + 0.3), off = ramp(t, SHUT + 0.05 + i * 0.03, SHUT + 0.35 + i * 0.03)
          if (up > 0) { const s = lidTop([0.17, 0, -0.17, 0.0][i], 0); s.y += JUMP.reduce((m, h) => m + (h > j ? 0.16 * hop(t, h + 0.34, h + 0.6) : 0), 0); p.lerp(s, up); p.y += 0.38 * hop(up, 0, 1); a = lerp(a, ry, up); if (off > 0) { p.lerp(start, off); p.y += 0.2 * hop(off, 0, 1) } }
          // They walk below the name, on the side of the audience.
          const from0 = p.clone(), LINE = (u: number) => { const v = sheet.put(lerp(-4.2, 4.15, u) - i * 0.17, -0.86 - (i % 2) * 0.12); return v }, tw = lerp(0, 1, part(t, GO + 0.3 + i * 0.12, HALT + 0.1)), walk = tw > 0 && tw < 1; if (tw > 0) { const v = LINE(tw), k = ramp(tw, 0, 0.09); p.lerpVectors(from0, v, k); y = 0.04 * Math.abs(Math.sin(t * 13 + i * 1.3)) * (walk ? 1 : 0); a = lerp(a, ry + 1.45, ramp(tw, 0, 0.04)) }
          const come = ramp(t, HALT + 0.05, OPEN - 0.1), post = [[-0.38, 0.72], [0.55, 0.78], [0.1, 0.92], [0.86, 0.6]][i]; if (come > 0) { p.lerp(stop.out(post[0], 0, post[1]), come); y = 0.035 * Math.abs(Math.sin(t * 13 + i)) * (come < 1 ? 1 : 0); a = lerp(ry + 1.45, ry + [2.3, -2.6, 3.1, -2.2][i], come) }
          if (tw > 0) p.y = floor(p.x, p.z) + 0.02; const startle = 0.2 * hop(t, UP + 0.02 + i * 0.04, UP + 0.35 + i * 0.04), look = ramp(t, SEE - 0.2, SEE + 0.3) * (1 - ramp(t, POUR + 1.2, POUR + 1.5)); if (look > 0) a = lerp(a, ry + [-2.0, -2.05, -2.0, -1.95][i], look)
          f.g.position.copy(p); f.g.position.y += y + startle; f.g.rotation.set(0, a, 0); const pushing = hold(t, 0, 0.1, SHUT, SHUT + 0.2), wave = i > 0 ? hold(t, SEE + 0.9, SEE + 1.2, END - 0.5, END - 0.1) : 0, drink = hold(t, POUR + 0.2, POUR + 0.6, END - 0.4, END); f.arms.forEach((m, s) => m.rotation.set(-1.25 * pushing * (i < 2 && up < 1 ? 1 : 0) - 2.7 * (up > 0 && off < 1 && i !== 1 ? hold(t, j, j + 0.2, SHUT, SHUT + 0.3) : 0) + (walk ? 0.6 * Math.sin(t * 13 + i * 1.3 + s * Math.PI) : 0) - 2.4 * hold(t, UP, UP + 0.15, UP + 0.6, UP + 0.9) - (s ? 1.15 * drink : (2.5 + 0.3 * Math.sin(t * 9 + i)) * wave), 0, 0))
          f.g.updateMatrix(); const cup = cups[i]; cup.visible = drink > 0.05; cup.scale.setScalar(Math.max(0.01, drink) / (i > 1 ? 0.85 : 1)); f.arms[1].updateMatrix(); cup.position.set(0.02, -0.2, 0.03).applyMatrix4(f.arms[1].matrix).applyMatrix4(f.g.matrix)
        })

        // ---------- she is not coming. She said so. ----------
        const sat = t < GO + 0.2, rise = ramp(t, UP, UP + 0.3); gran.g.visible = sat || rise > 0; if (sat) { gran.g.position.copy(yard.out(-0.42, 0.1, 0.08)); gran.g.rotation.set(0, ry + 0.45 + 0.25 * JUMP.reduce((a, j) => a + hold(t, j + 0.3, j + 0.4, j + 0.5, j + 0.6), 0), 0.03 * Math.sin(t * 9) * hold(t, 1, 1.2, 1.6, 1.8)); gran.arms.forEach((a, s) => a.rotation.set(-1.0, 0, (s ? -1 : 1) * 1.0)) } else { const o = V(-0.02, 0.3 - 0.3 * (1 - rise), 0.02).applyMatrix4(last.box.o.matrixWorld); gran.g.position.copy(o); gran.g.position.y += 0.05 * boing(t, UP + 0.3, 16, 5); gran.g.rotation.set(0, ry + 0.1 + 0.5 * hold(t, UP + 0.8, UP + 1, SEE, SEE + 0.3), 0); gran.g.scale.setScalar(0.98 * Math.max(0.3, rise)); gran.arms[0].rotation.set(-0.5, 0, -0.5); gran.arms[1].rotation.set(-2.2 * hold(t, UP + 0.1, UP + 0.35, UP + 1.1, UP + 1.4) - 1.2 * ramp(t, UP + 1.1, UP + 1.4), 0, 0.1) } if (sat) gran.g.scale.setScalar(0.98)
        gran.g.updateMatrix(); gran.arms[1].updateMatrix(); pot.visible = !sat && rise > 0.2; pot.position.set(0.04, -0.21, 0.02).applyMatrix4(gran.arms[1].matrix).applyMatrix4(gran.g.matrix); pot.rotation.set(0, ry, -0.5 * hold(t, POUR - 0.2, POUR, POUR + 0.6, POUR + 0.8)); pot.scale.setScalar(1.05)
      },
    }
  },
})
