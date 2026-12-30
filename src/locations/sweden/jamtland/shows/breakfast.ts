import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { clearSky } from '../stage'

export const title = 'Sweet cheese on flatbread'
const MID: [number, number] = [-1.7, 12.1], TOP = 2.2, BREAD = 3.05

/** The mountain cow of the north: small, white, no horns, and coloured ears. Looks along +x. */
function cow(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), W = '#f6f1e8', B = '#3a2c2a', body = kit.group(g, 0, 0, 0)
  kit.ball(body, W, 0.31, -0.04, 0.5, 0, 0.175, 0.165); kit.ball(body, W, 0.17, 0.2, 0.52, 0, 0.16, 0.14); kit.ball(body, '#f0b3ab', 0.085, -0.2, 0.33, 0, 0.06, 0.08)
  for (const s of [-1, 1]) { for (const [x, y, r] of [[-0.1, 0.5, 0.13], [0.13, 0.45, 0.055]]) kit.ball(body, B, r, x, y, s * 0.115, r * 0.8, 0.06); for (const x of [-0.24, 0.19]) { kit.rod(body, W, [x, 0.02, s * 0.085], [x, 0.42, s * 0.085], 0.036); kit.disk(body, B, 0.042, 0.045, x, 0, s * 0.085) } }
  const tail = kit.live(g, -0.34, 0.58, 0); kit.rod(tail, W, [0, 0, 0], [-0.05, -0.3, 0], 0.014); kit.ball(tail, B, 0.032, -0.055, -0.34, 0, 0.06)
  const neck = kit.live(g, 0.27, 0.58, 0); kit.rod(neck, W, [-0.08, -0.03, 0], [0.16, 0.1, 0], 0.095); kit.ring(neck, '#7a4a30', 0.1, 0.017, 0.06, 0.03, 0).rotation.set(0, Math.PI / 2, 0); const bell = kit.live(neck, 0.08, -0.08, 0); kit.cone(bell, '#d9a53a', 0.05, 0.08, 0, -0.05, 0, 8)
  const head = kit.live(neck, 0.2, 0.13, 0); kit.ball(head, W, 0.11, 0.02, 0.01, 0, 0.095, 0.088); kit.ball(head, W, 0.095, 0.12, -0.045, 0, 0.07, 0.068); kit.ball(head, '#4a3a3a', 0.06, 0.185, -0.06, 0, 0.055, 0.066)
  for (const s of [-1, 1]) { const ear = kit.ball(head, B, 0.035, -0.04, 0.05, s * 0.13, 0.03, 0.075); ear.rotation.x = s * 0.25; kit.ball(head, '#1c1618', 0.018, 0.07, 0.035, s * 0.076); kit.ball(head, '#1c1618', 0.009, 0.24, -0.05, s * 0.025) }
  const jaw = kit.live(head, 0.1, -0.1, 0); kit.ball(jaw, W, 0.065, 0.03, 0, 0, 0.026, 0.05); const tongue = kit.live(head, 0.2, -0.09, 0); kit.ball(tongue, '#e8798a', 0.07, 0.05, 0, 0, 0.012, 0.032)
  return Object.assign(g, { neck, head, jaw, tongue, bell, tail })
}

export default defineFinale({
  text: 'Gum cheese is what is left when milk is boiled for hours: soft pieces in a sweet, brown sauce, like caramel. It was the last thing they cooked at the summer farms before they went home, to save the last good milk. It is still most common in Jämtland and Härjedalen.',
  source: 'https://levandekulturarv.se/in-english/the-inventory/submissions/cooking-gum-cheese',

  // A big table in the forest. The milk goes brown, the dough is rolled out, and the pot swings over the bread and pours the name. The one who gave the milk has been waiting for her share.
  show(stage) {
    const { kit, root, sound, sparks } = stage; clearSky(stage)
    const LIFT = 3.3, GO = 4.4, DONE = 13, BITE = 15.4, END = 19, ROLL = 1.1, FLAT = 3.7
    // ---------- the table, on trestles, above the trees ----------
    const table = kit.live(root, MID[0], 0, MID[1]), R = 4.2; for (let i = 0; i < 12; i++) { const z = -R + (i + 0.5) * (R / 6), w = Math.sqrt(R * R - Math.min(R * R * 0.97, (Math.abs(z) + (Math.abs(z) > 3.6 ? 0.1 : 0)) ** 2)) * 2; kit.box(table, ['#c08d5a', '#b58250', '#c99a66'][i % 3], w, 0.12, R / 6 - 0.015, 0, TOP - 0.13, z) } kit.disk(table, '#8f6238', R - 0.35, 0.1, 0, TOP - 0.23, 0, R - 0.35, 40)
    for (const a of [-1, 1]) for (const b of [-1, 1]) { kit.rod(table, '#8f6238', [a * 2.2, TOP - 0.2, b * 1.7], [a * 2.6, 0.3, b * 2.3], 0.13); kit.rod(table, '#7d5530', [a * 2.42, 1.2, -2], [a * 2.42, 1.2, 2], 0.07) }

    // ---------- the bread, and the piece of it that will be missing ----------
    const edge = (a: number) => BREAD * (1 + 0.022 * Math.sin(a * 5 + 1) + 0.014 * Math.sin(a * 13)), CA = 0.36, C = [Math.cos(CA) * (BREAD + 0.06), Math.sin(CA) * (BREAD + 0.06)], BR = 0.52, out = Array.from({ length: 160 }, (_, i): [number, number] => { const a = CA + Math.PI + (i / 160) * TAU, r = edge(a); return [Math.cos(a) * r, Math.sin(a) * r] }), inBite = ([x, z]: [number, number]) => Math.hypot(x - C[0], z - C[1]) < BR, gone = out.filter(inBite), kept = out.filter((p) => !inBite(p)), cut0 = out.findIndex(inBite)
    const from = Math.atan2(gone[0][1] - C[1], gone[0][0] - C[0]), to = Math.atan2(gone.at(-1)![1] - C[1], gone.at(-1)![0] - C[0]), sweep = ((to - from) % TAU) - (((to - from) % TAU) > 0 ? TAU : 0), arcPts = Array.from({ length: 13 }, (_, i): [number, number] => { const a = from + (sweep * i) / 12, r = BR * (i % 12 ? 0.94 + 0.1 * Math.abs(Math.sin(i * 1.3)) : 1); return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r] })
    const dough = new T.MeshStandardMaterial({ color: '#f3e6c8', roughness: 0.9 }), slab = (pts: [number, number][], ox = 0, oz = 0) => { const s = new T.Shape(pts.map(([x, z]) => new T.Vector2(x - ox, -(z - oz)))), g = new T.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false }); return g.rotateX(-Math.PI / 2) }
    const bread = kit.live(root, MID[0], TOP - 0.005, MID[1]), main = kit.mesh(bread, slab([...kept.slice(0, cut0), ...arcPts, ...kept.slice(cut0)]), dough), bit = kit.live(root), bitMesh = kit.mesh(bit, slab([...gone, ...[...arcPts].reverse()], C[0] - 0.2, C[1] - 0.1), dough); main.userData.keep = bitMesh.userData.keep = true; main.castShadow = false
    const spots = crowd(root, mould((g) => { const d = kit.disk(g, '#ffffff', 0.06, 0.004, 0, 0, 0, 0.055, 9); d.scale.z = 0.75 }), 190); for (let i = 0; i < spots.n; i++) spots.tint(i, ['#c98d4a', '#d9a765', '#b87a3c', '#e2b97c'][i % 4])
    const ball = kit.live(root, MID[0], TOP, MID[1]); kit.ball(ball, dough, 0.42, 0, 0.18, 0, 0.3)

    // ---------- the name ----------
    const F = TOP + 0.045, name = onLand(stage, 'JÄMT\nLAND', () => F, { at: [MID[0] - 0.02, MID[1] + 0.12], wide: 4.45, own: { Ä: [0.7, (p) => [p([0, 0], [0.35, 1], [0.7, 0]), p([0.17, 0.34], [0.53, 0.34]), ...[0.15, 0.55].map((x) => p([x - 0.012, 1.17], [x + 0.012, 1.17]))]] } }), line = pen(name.strokes, 0)
    const syrup = new T.MeshStandardMaterial({ color: '#8a4312', roughness: 0.22 }), brown = band(root, name.strokes, line.starts, syrup, { half: 0.082, round: 8, z: 0.005, put: (x, y, z) => name.put(x, y, z) }), crumbs = name.strokes.flatMap((s, i) => Array.from({ length: Math.max(1, Math.round(s.long / 0.1)) }, (_, k) => { const n = Math.max(1, Math.round(s.long / 0.1)), u = (k + 0.5) / n, p = s.at(u); return { p: name.put(p.x + 0.04 * (dice(k, i) - 0.5), p.y + 0.04 * (dice(i, k) - 0.5), 0.075), d: line.starts[i] + u * s.long, k } })), curds = crowd(root, mould((g) => kit.ball(g, '#d99a52', 0.04)), crumbs.length)

    // ---------- the pot on its crane: they swung it off the fire like this ----------
    const POST = V(MID[0] - 3.72, TOP, MID[1] + 0.2), HEARTH = V(MID[0] - 2.2, TOP, MID[1] - 3.0), HIGH = 1.12, crane = kit.live(root); crane.position.copy(POST); kit.rod(root, '#7d5530', [POST.x, TOP - 0.05, POST.z], [POST.x, TOP + HIGH + 0.3, POST.z], 0.075)
    kit.rod(crane, '#9a6a3e', [-1.05, HIGH, 0], [6.35, HIGH, 0], 0.045); kit.rod(crane, '#4a4f58', [0, HIGH + 0.3, 0], [4.6, HIGH + 0.03, 0], 0.012); kit.ring(crane, '#4a4f58', 0.085, 0.022, 0, HIGH - 0.02, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) kit.ball(crane, ['#8f8b88', '#a39e98', '#7d7a78'][i], 0.14, -0.98 + 0.1 * i, HIGH - 0.22 - 0.09 * (i % 2), 0.05 * (i - 1)); kit.rod(crane, '#4a4f58', [-0.93, HIGH, 0], [-0.93, HIGH - 0.2, 0], 0.014)
    const seat = kit.live(crane, 0, HIGH, 0); kit.box(seat, '#4a4f58', 0.2, 0.05, 0.13, 0, 0.03, 0); const girl = doll(kit, seat, '#f4efe3', { skirt: '#2f5a8a', scarf: '#c8372d' }); girl.position.set(0, 0.05, 0); girl.scale.setScalar(0.72); const reins = [-1, 1].map((s) => limb(kit, girl, '#f4efe3', s))
    const pot = kit.live(root), copper = '#c8713a'; kit.lathe(pot, copper, [[0, 0], [0.2, 0.01], [0.3, 0.1], [0.32, 0.24], [0.3, 0.33], [0.33, 0.35], [0.31, 0.36], [0.27, 0.32]], 0, 0, 0, 20); const milk = new T.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.3 }); const milkTop = kit.mesh(pot, new T.CylinderGeometry(0.28, 0.28, 0.02, 20), milk, 0, 0.29, 0); milkTop.userData.keep = true; const lip = kit.box(pot, copper, 0.09, 0.03, 0.09, 0, 0.32, 0.33); lip.rotation.x = -0.4; for (const s of [-1, 1]) kit.rod(pot, '#4a4f58', [s * 0.31, 0.34, 0], [0, 0.6, 0], 0.012)
    const chain = kit.live(root); kit.rod(chain, '#4a4f58', [0, 0, 0], [0, 1, 0], 0.012); const stream = kit.live(root); { const m = kit.mesh(stream, new T.CylinderGeometry(0.02, 0.032, 1, 8), syrup, 0, 0.5, 0); m.userData.keep = true }
    const fire = kit.live(root); fire.position.copy(HEARTH); kit.disk(fire, '#8f8b88', 0.45, 0.05, 0, 0, 0, 0.42, 16); for (let i = 0; i < 10; i++) kit.ball(fire, ['#8f8b88', '#a39e98'][i % 2], 0.075, Math.cos(i * 0.63) * 0.38, 0.06, Math.sin(i * 0.63) * 0.38); for (let i = 0; i < 3; i++) kit.rod(fire, '#6b4a35', [Math.cos(i * 1.05) * 0.28, 0.08, Math.sin(i * 1.05) * 0.28], [-Math.cos(i * 1.05) * 0.28, 0.1, -Math.sin(i * 1.05) * 0.28], 0.035); const flames = [0, 1, 2, 3, 4].map((k) => { const f = kit.live(fire, Math.cos(k * 1.26) * 0.15, 0.08, Math.sin(k * 1.26) * 0.15); kit.cone(f, kit.lit(k % 2 ? '#ffc04a' : '#ff7a34'), 0.075, 0.26, 0, 0, 0, 6); return f })
    const steam = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.07)), 16)

    // ---------- people, and she who gave the milk ----------
    const stirrer = doll(kit, root, '#c8553c', { skirt: '#3b4a6a', scarf: '#f4efe3' }), sArms = [-1, 1].map((s) => limb(kit, stirrer, '#c8553c', s)); stirrer.scale.setScalar(0.95); const spoon = kit.live(root); kit.rod(spoon, '#d9b27a', [0, -0.16, 0], [0, 0.42, 0], 0.018); kit.ball(spoon, '#d9b27a', 0.05, 0, -0.17, 0, 0.03)
    const bakers = [0, 1].map((i) => { const g = kit.live(root), d = doll(kit, g, ['#4f8a5a', '#e2a93a'][i], { trousers: '#3b414c', hat: '#ffffff', hair: ['#6d4630', '#c9a15a'][i] }); kit.box(d, '#ffffff', 0.12, 0.17, 0.02, 0, 0.1, 0.095); const arms = [-1, 1].map((s) => limb(kit, d, ['#4f8a5a', '#e2a93a'][i], s)), pin = kit.live(root); const p = kit.disk(pin, '#e0b981', 0.075, 0.62, -0.31, 0, 0, 0.075, 14); p.rotation.z = -Math.PI / 2; const h = kit.disk(pin, '#8f6238', 0.028, 0.86, -0.43, 0, 0, 0.028, 8); h.rotation.z = -Math.PI / 2; for (let k = 0; k < 5; k++) kit.box(pin, '#c99a66', 0.5, 0.012, 0.02, 0, 0.07 * Math.sin(k * 1.26) - 0.006, 0.07 * Math.cos(k * 1.26)); g.scale.setScalar(0.9); return { g, d, arms, pin } })
    const rosa = cow(kit, root); rosa.scale.setScalar(1.12); const MOUTH = V(MID[0] + C[0], F, MID[1] + C[1]), STAND = V(MID[0] + 3.82, TOP - 0.01, MID[1] + 0.95), NEAR = V(MID[0] + 3.55, TOP - 0.01, MID[1] + 1.05)

    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), white = new T.Color('#fffaf0'), caramel = new T.Color('#8a4312'), pale = new T.Color('#f3e6c8'), baked = new T.Color('#e8c98e'), first = name.strokes[0].at(0), START = name.put(first.x, first.y, 0), far = (t: number) => pace(t, GO, DONE, 0.08) * line.long, tipAt = (t: number, out = V()) => { line.at(far(t), out); return name.put(out.x, out.y, 0, out) }, AWAY = V(MID[0] - 2.75, TOP, MID[1] - 2.2), LIPZ = 0.36
    const TUNE = '67:1 71:.5 74:1 71:.5 72:1 69:.5 66:1.5 67:1 71:.5 74:1 79:.5 78:1 76:.5 74:1.5 76:1 74:.5 72:1 71:.5 69:1 71:.5 72:1.5 71:1 69:.5 66:1 69:.5 67:2.5'
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.42, 8, (i) => { sound.hiss({ from: 500 + i * 30, to: 700, dur: 0.35, vol: 0.06 }); sound.note([55, 59, 62, 59][i % 4], { voice: 'wood', dur: 0.15, vol: 0.12 }) }), ...beat(ROLL, 0.43, 6, () => sound.hiss({ from: 260, to: 420, dur: 0.36, vol: 0.13 })), [0.7, () => sound.tune('76 r 76', { bpm: 240, voice: 'bell', vol: 0.05 })],
        [LIFT, () => { sound.glide(230, 330, { dur: 0.8, vol: 0.05, type: 'sawtooth' }); sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.2 }) }], [GO - 0.05, () => sound.glide(420, 240, { dur: 0.4, vol: 0.09 })],
        // A waltz for the pot, made up for this.
        [GO, () => sound.tune(TUNE, { bpm: 182, voice: 'glass', vol: 0.09 })], ...beat(GO, 0.989, 9, (i) => { sound.note([43, 50, 43, 48, 43, 50, 48, 50, 43][i], { voice: 'wood', dur: 0.3, vol: 0.16 }); for (const k of [1, 2]) for (const n of [[59, 62], [57, 60], [59, 62], [60, 64], [59, 62], [57, 60], [60, 64], [57, 60], [59, 62]][i]) sound.note(n, { voice: 'organ', dur: 0.2, vol: 0.022, delay: k * 0.33 }) }),
        [DONE + 0.1, () => sound.tune('79:.5 83:.5 86:1', { bpm: 230, voice: 'glass', vol: 0.09 })], ...[0.7, 1.15, 1.6].map((a): Cue => [DONE + a, () => sound.note(76, { voice: 'bell', dur: 0.15, vol: 0.06 })]),
        [BITE, () => { for (let i = 0; i < 3; i++) sound.hiss({ from: 3200, to: 900, dur: 0.08, vol: 0.24, delay: i * 0.07 }); sparks.burst(MOUTH, { n: 16, colors: ['#e8c98e', '#c98d4a'], up: 1.1, speed: 0.8, size: 0.035 }) }], ...beat(BITE + 0.5, 0.32, 6, () => sound.hiss({ from: 1700, to: 900, dur: 0.1, vol: 0.09 })),
        [BITE + 1.7, () => { sound.glide(150, 205, { dur: 0.35, vol: 0.15, type: 'sawtooth' }); sound.glide(205, 120, { dur: 0.8, vol: 0.15, delay: 0.35, type: 'sawtooth' }) }], chord(sound, BITE + 1.9, [43, 55, 59, 62, 67, 71], { dur: 1.8 }),
      ],
      shots: [
        { at: 0, turn: -8, pitch: 27, near: 0.095, target: [HEARTH.x + 0.75, TOP + 0.2, HEARTH.z + 0.7] }, { at: 1.6, turn: -4, pitch: 29, near: 0.12, target: [HEARTH.x + 1.3, TOP + 0.15, HEARTH.z + 1.3] }, { at: LIFT, turn: -4, pitch: 38, near: 0.19, target: [MID[0] - 0.5, TOP, MID[1] + 0.7] },
        ...follow((t) => tipAt(t), GO + 0.2, 7.4, (t) => ({ turn: -6, pitch: lerp(36, 42, part(t, GO, 7.4)), near: lerp(0.13, 0.17, part(t, GO, 7.4)), off: [0.2, 0.2, 0.25] })),
        { at: 9.4, turn: -5, pitch: 52, near: 0.203, target: [MID[0] + 0.05, TOP, MID[1] + 0.35] }, { at: DONE + 0.4, turn: -5, pitch: 54, near: 0.203, target: [MID[0] + 0.05, TOP, MID[1] + 0.35] }, { at: BITE - 0.7, turn: -16, pitch: 24, near: 0.095, target: [MOUTH.x + 0.15, TOP + 0.3, MOUTH.z] }, { at: BITE + 1.5, turn: -14, pitch: 25, near: 0.095, target: [MOUTH.x + 0.1, TOP + 0.3, MOUTH.z] }, { at: BITE + 2.5, turn: -5, pitch: 54, near: 0.2, target: [MID[0] + 0.05, TOP, MID[1] + 0.35] }, { at: END, turn: -5, pitch: 53, near: 0.203, target: [MID[0] + 0.05, TOP, MID[1] + 0.35] },
      ],
      light: (t) => ({ night: 0, sky: ['#6fa6dc', '#ffe3b4'], sun: '#ffdca8', much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const cook = part(t, 0.3, LIFT - 0.3); milk.color.copy(white).lerp(caramel, cook)
        // ---------- dough to bread ----------
        const roll = part(t, ROLL, FLAT), wide = lerp(0.14, 1, roll) + 0.02 * Math.sin(roll * 38) * (1 - roll), bake = ramp(t, FLAT - 0.3, GO + 0.2), eaten = t > BITE; ball.visible = t > 0 && roll < 0.12; ball.scale.set(1 + 3 * roll, 1 - 5 * roll, 1 + 3 * roll); bread.visible = roll > 0.02 && t < END; bread.scale.set(wide, lerp(2.6, 1, roll), wide); dough.color.copy(pale).lerp(baked, bake)
        bit.visible = bread.visible && t < BITE + 0.35; bit.scale.copy(bread.scale); bit.position.set(MID[0] + (C[0] - 0.2) * wide, TOP - 0.005, MID[1] + (C[1] - 0.1) * wide); bit.rotation.set(0, 0, 0)
        for (let i = 0; i < spots.n; i++) { const a = i * 2.39996, r = BREAD * 0.95 * Math.sqrt((i + 0.5) / spots.n), x = Math.cos(a) * r, z = Math.sin(a) * r, lost = Math.hypot(x - C[0], z - C[1]) < BR + 0.05; p.set(MID[0] + x, TOP + 0.041, MID[1] + z); spots.put(i, p, q.setFromEuler(e.set(0, i, 0)), lost ? 0 : pop(part(t, FLAT - 0.3 + dice(i) * 0.6, FLAT + dice(i) * 0.6)) * (0.5 + 0.9 * dice(i, 2))) } spots.send()
        bakers.forEach(({ g, d, arms, pin }, i) => {
          const back = Math.sin((t - ROLL) * 7.3 + i * 0.5), busy = t < FLAT, r = Math.max(0.28, BREAD * wide), off = ramp(t, FLAT, GO + 0.1), side = i ? 1 : -1
          // From the middle to the two sides, and then off the bread to admire it.
          const px = MID[0] + side * (r * 0.62 + 0.16 * back), hx = MID[0] + side * lerp(2.3, 2.6, off), hz = MID[1] - side * lerp(0, 2.55, off), gx = busy ? px + side * 0.36 : lerp(MID[0] + side * (BREAD * 0.62 + 0.4), hx, off), gz = busy ? MID[1] - 0.2 : lerp(MID[1] - 0.2, hz, off), shock = hold(t, BITE + 0.1, BITE + 0.3, BITE + 1.3, BITE + 1.6), glad = hold(t, DONE + 0.1, DONE + 0.4, DONE + 1.2, DONE + 1.5) + hold(t, BITE + 1.9, BITE + 2.2, END, END + 1)
          const onIt = Math.hypot(gx - MID[0], gz - MID[1]) < BREAD * wide ? 0.045 : 0; g.visible = t > 0 && t < END; g.position.set(gx, TOP + onIt + 0.09 * glad * Math.abs(Math.sin(t * 8 + i)), gz); g.rotation.y = busy ? -side * Math.PI / 2 : lerp(-side * Math.PI / 2, i ? -0.35 : 2.6, off) + (t > DONE + 1.4 ? 0.6 * hold(t, DONE + 1.4, DONE + 1.8, BITE + 1.6, BITE + 2) : 0); d.rotation.x = busy ? 0.35 + 0.12 * back : 0
          arms.forEach((a, k) => { a.rotation.x = busy ? -1.05 : -0.2 - 2.4 * glad - 1.9 * shock; a.rotation.z = (k ? -1 : 1) * 0.5 * shock })
          pin.visible = t > 0 && t < END; if (busy) { pin.position.set(px + side * 0.02, TOP + 0.1 + 0.045, MID[1] - 0.2); pin.rotation.set(0, Math.PI / 2, 0); pin.children.forEach((c) => (c.visible = true)) } else { p.set(px, TOP + 0.14, MID[1] - 0.2); w.set(hx + side * 0.42, TOP + 0.075, hz + side * 0.25); pin.position.lerpVectors(p, w, off); pin.position.y += 0.3 * hop(off, 0, 1); pin.rotation.y = Math.PI / 2 - side * 0.5 * off }
        })

        // ---------- the pot: over the fire, over the bread, and away ----------
        const lifted = ramp(t, LIFT, LIFT + 0.4), out = ramp(t, LIFT + 0.35, GO), rest = ramp(t, DONE + 0.25, DONE + 1.3), pour = t > GO && t < DONE && line.down(far(t)); tipAt(t, p); p.y = 0; p.z -= LIPZ; w.copy(HEARTH).setY(0).lerp(V(START.x, 0, START.z - LIPZ), out); if (t < GO) p.copy(w); p.lerp(w.copy(AWAY).setY(0), rest)
        const y = TOP + lerp(0.36, 0.42, lifted) + 0.1 * hop(t, LIFT, LIFT + 0.9) - 0.36 * rest, tilt = hold(t, GO - 0.15, GO + 0.05, DONE - 0.02, DONE + 0.2); pot.visible = t > 0 && t < END; pot.position.set(p.x, y, p.z); pot.rotation.set(0.5 * tilt, 0, 0.05 * Math.sin(t * 4) * lifted * (1 - rest)); milkTop.scale.setScalar(1 - 0.12 * part(t, GO, DONE)); milkTop.position.y = 0.29 - 0.12 * part(t, GO, DONE)
        const reachX = p.x - POST.x, reachZ = p.z - POST.z, long = Math.hypot(reachX, reachZ); crane.visible = pot.visible; crane.rotation.y = Math.atan2(-reachZ, reachX); seat.position.x = long; girl.rotation.y = -crane.rotation.y; reins.forEach((a, k) => (a.rotation.x = -0.9 - 0.25 * Math.sin(t * 5 + k * 2) * tilt - 1.7 * hold(t, DONE + 0.15, DONE + 0.4, DONE + 1, DONE + 1.3)))
        chain.visible = pot.visible; chain.position.set(p.x, y + 0.58, p.z); chain.scale.y = Math.max(0.02, TOP + HIGH - y - 0.58)
        const lipY = y + 0.2; stream.visible = pour; tipAt(t, w); stream.position.copy(w); stream.scale.set(1, Math.max(0.05, lipY - F), 1); const d = t > GO ? far(t) : -1; brown.shown(d)
        crumbs.forEach(({ p: c, d: at, k }, i) => curds.put(i, c, q.identity(), pop(part(d, at + 0.05, at + 0.3)) * (0.5 + 0.7 * dice(k, i)))); curds.send()
        for (let i = 0; i < steam.n; i++) { const k = (t * 0.6 + i / 16) % 1; w.set(p.x + 0.2 * Math.sin(i * 2.4) + 0.08 * Math.sin(t * 2 + i), y + 0.4 + 0.7 * k, p.z + 0.15 * Math.cos(i * 2.4)); steam.put(i, w, q.identity(), t > 0.6 && t < DONE + 2 ? 0.75 * Math.sin(k * Math.PI) : 0) } steam.send()
        fire.visible = pot.visible; flames.forEach((f, k) => { f.scale.y = (0.75 + 0.4 * Math.abs(Math.sin(t * 9 + k * 2))) * (1 - 0.6 * ramp(t, LIFT + 0.4, LIFT + 2)) })
        const stirring = t < LIFT - 0.1, a = t * 5.2, watch = Math.atan2(p.x - HEARTH.x - 0.62, p.z - HEARTH.z); stirrer.visible = pot.visible; stirrer.position.set(HEARTH.x + 0.62, TOP + 0.01, HEARTH.z + 0.02); stirrer.rotation.y = stirring ? -Math.PI / 2 : lerp(-Math.PI / 2, t > DONE + 1 ? 2.2 : watch, ramp(t, LIFT, LIFT + 0.5)); sArms.forEach((r, k) => (r.rotation.x = stirring ? -1.75 + 0.14 * Math.sin(a + k) : -0.25 - 2.2 * hold(t, DONE + 0.1, DONE + 0.4, DONE + 1.1, DONE + 1.4)))
        spoon.visible = pot.visible; if (stirring) { spoon.position.set(HEARTH.x + 0.09 * Math.cos(a) + 0.06, TOP + 0.7, HEARTH.z + 0.09 * Math.sin(a)); spoon.rotation.set(0.15 * Math.sin(a), 0, -0.55 + 0.15 * Math.cos(a)) } else { spoon.position.set(HEARTH.x + 0.92, TOP + 0.25, HEARTH.z - 0.03); spoon.rotation.set(0, 0, 0.12) }

        // ---------- her share ----------
        const come = ramp(t, DONE + 0.5, DONE + 1.4), chewing = t < DONE ? 0.5 : t > BITE + 0.4 ? 1 : 0, down = ramp(t, BITE - 0.8, BITE - 0.15) * (1 - ramp(t, BITE + 0.15, BITE + 0.55)), moo = hold(t, BITE + 1.65, BITE + 1.85, BITE + 2.7, BITE + 3); rosa.visible = pot.visible; rosa.position.lerpVectors(STAND, NEAR, come); rosa.position.y += 0.02 * Math.abs(Math.sin(t * 9)) * hold(t, DONE + 0.5, DONE + 0.6, DONE + 1.3, DONE + 1.4); rosa.rotation.y = Math.PI
        rosa.neck.rotation.z = -1.35 * down + 0.06 * Math.sin(t * 1.7) + 0.35 * moo; rosa.head.rotation.set(0, t < DONE ? 0.35 * Math.sin(t * 0.8) : 0, 0.55 * down + 0.35 * moo); rosa.jaw.rotation.z = -0.35 * hold(t, BITE - 0.35, BITE - 0.2, BITE, BITE + 0.08) - 0.16 * chewing * Math.abs(Math.sin(t * 9.8)) - 0.45 * moo; rosa.tongue.visible = t > BITE - 0.7 && t < BITE - 0.2 || (t > BITE + 1.05 && t < BITE + 1.6); rosa.tongue.rotation.z = -0.4 + 0.9 * hop(t, BITE + 1.05, BITE + 1.6); rosa.bell.rotation.x = 0.5 * Math.sin(t * 11) * (hold(t, DONE + 0.5, DONE + 0.7, DONE + 1.5, DONE + 2) + 0.3 * chewing); rosa.tail.rotation.x = 0.5 * Math.sin(t * 2.6)
        if (eaten) { rosa.updateMatrixWorld(true); rosa.head.localToWorld(w.set(0.22, -0.1, 0)); root.worldToLocal(w); bit.position.copy(w); bit.rotation.set(0, 0, -0.5 * down); bit.scale.setScalar(lerp(0.8, 0.05, part(t, BITE + 0.05, BITE + 0.35))) }
      },
    }
  },
})
