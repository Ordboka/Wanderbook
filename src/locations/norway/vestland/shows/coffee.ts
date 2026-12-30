import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, ground, mould } from '@/engine/stagecraft'
import { doll, limb, many } from '../parts'
import { ISLANDS, clear, isTall, seen, spelt } from '../stage'

export const title = 'Coffee at four thousand metres'
const SUITS = ['#ffffff', '#ffd23c', '#ff5a45', '#ffffff', '#ffd23c', '#ff5a45', '#ffffff', '#ffd23c']

/** Somebody who can sit on air, and on chairs. Faces +z, and `legs` bend at the hip. */
function sitter(kit: Kit, p: T.Object3D, suit: string, trousers: string) {
  const g = kit.live(p), legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.05, 0.17, 0); kit.box(l, trousers, 0.07, 0.17, 0.08, 0, -0.17, 0); kit.box(l, '#2b2430', 0.072, 0.035, 0.12, 0, -0.17, 0.02); return l })
  kit.lathe(g, suit, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 12); kit.ball(g, '#f0c09a', 0.09, 0, 0.43, 0); for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
  return { g, legs, arms: [-1, 1].map((s) => limb(kit, g, suit, s)) }
}

export default defineFinale({
  text: 'At Voss a small plane takes you up to about 4,000 metres, and you get out. The fall lasts some 45 seconds, at 200 kilometres an hour. After that you hang under the parachute for five or six minutes, which is long enough for a cup of coffee.',
  source: 'https://www.fjordnorway.com/en/see-and-do/tandem-skydive-skydive-voss-j4lg9inr3ix1jmz88ttxa',

  // Everybody jumps out screaming, and one steps out as if from a bus, with his cup. They find each other in the air and are the name, first as people and then as parachutes. He has somebody waiting for him.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), STEP = 2.75, MEET = 3.7, FORMED = 8.9, SIP = 9.9, OPEN = 12, DOWN = 16, END = 19.5
    clear(stage, ...ISLANDS)
    const HIGH = 7.6, LOW = 4.3, sheet = ground(stage, spelt(tall), { at: [0, HIGH, tall ? 16.4 : 17.2], wide: tall ? 8.8 : 17, lean: 0.84 }), spots = dots(sheet.strokes, tall ? 0.165 : 0.172), N = spots.length, base = sheet.group.position.y

    // ---------- the plane, with the door on our side ----------
    const plane = kit.live(root), hullC = '#f7f8f7', FLY = V(-3.4, 11.4, 14.6)
    kit.tube(plane, hullC, [[-1.75, 0.18, 0], [-1.1, 0.1, 0], [-0.3, 0, 0], [0.7, 0, 0], [1.25, -0.03, 0]], 0.3); kit.ball(plane, hullC, 0.4, 1.25, -0.03, 0, 0.3, 0.3); kit.cone(plane, hullC, 0.3, 0.55, -1.75, 0.18, 0, 14).geometry.rotateZ(1.45); kit.box(plane, '#2f76a6', 2.7, 0.05, 0.61, -0.25, -0.12, 0); kit.box(plane, '#25313c', 0.2, 0.12, 0.42, 1.36, 0.07, 0)
    kit.box(plane, hullC, 0.62, 0.05, 4.4, 0.35, 0.32, 0); for (const s of [-1, 1]) { kit.box(plane, '#2f76a6', 0.63, 0.055, 0.35, 0.35, 0.318, s * 2.05); kit.ball(plane, hullC, 0.36, 0.6, 0.26, s * 0.95, 0.12, 0.13); kit.rod(plane, '#c9d3da', [0.35, -0.2, s * 0.26], [0.35, 0.3, s * 0.85], 0.02) } kit.box(plane, hullC, 0.34, 0.03, 1.3, -2.0, 0.3, 0); kit.cut(plane, '#2f76a6', [[-2.25, 0.2], [-1.75, 0.25], [-2.02, 0.95], [-2.25, 0.95]], 0.05)
    const props = [-1, 1].map((s) => { const g = kit.live(plane, 0.98, 0.26, s * 0.95); for (let i = 0; i < 3; i++) { const b = kit.box(g, '#33394a', 0.02, 0.3, 0.045); b.rotation.x = (i / 3) * TAU } kit.ball(g, '#d8372f', 0.05); return g })
    kit.box(plane, '#1d242c', 0.62, 0.5, 0.02, -0.35, -0.24, 0.3); for (const x of [-0.69, -0.01]) kit.box(plane, '#e9b52f', 0.035, 0.52, 0.04, x, -0.25, 0.3); kit.box(plane, '#e9b52f', 0.72, 0.035, 0.12, -0.35, -0.27, 0.33); for (const x of [0.3, 0.6, 0.9]) kit.disk(plane, '#25313c', 0.07, 0.02, x, 0.06, 0.29, 0.07, 12).geometry.rotateX(Math.PI / 2)
    const door = V(-0.35, -0.24, 0.32), nervous = [0, 1, 2].map((i) => { const d = doll(kit, root, SUITS[i], { trousers: SUITS[i], helmet: ['#e2453a', '#2f76a6', '#3f9f5a'][i] }), a = [-1, 1].map((s) => limb(kit, d, SUITS[i], s)); d.scale.setScalar(0.9); return { d, a, at: 0.55 + i * 0.62 } })

    // ---------- the one with the cup ----------
    const him = sitter(kit, root, '#2f6f5a', '#33405a'), pack = kit.box(him.g, '#3a4048', 0.15, 0.2, 0.08, 0, 0.15, -0.11), cap = kit.live(him.g); kit.ball(cap, '#e8dfc8', 0.098, 0, 0.462, -0.015, 0.08); kit.ball(cap, '#8a8f98', 0.03, 0, 0.398, 0.09, 0.012, 0.012); void pack
    for (const s of [-1, 1]) kit.ring(him.g, '#33394a', 0.028, 0.006, s * 0.034, 0.437, 0.09); const cup = kit.live(root); kit.disk(cup, '#ffffff', 0.045, 0.07, 0, 0, 0, 0.055, 14); kit.disk(cup, '#5b3a22', 0.047, 0.004, 0, 0.066, 0, 0.047, 14); kit.ring(cup, '#ffffff', 0.024, 0.008, 0.062, 0.036, 0); kit.disk(cup, '#ffffff', 0.09, 0.01, 0, -0.012, 0, 0.095, 16); kit.box(cup, '#c8372d', 0.112, 0.012, 0.112, 0, 0.026, 0)
    const blobs = [0, 1, 2].map((i) => { const b = kit.live(root); kit.ball(b, '#5b3a22', [0.034, 0.02, 0.015][i]); return b }), wing = (g: T.Object3D, colors: string[]) => { const n = 7; for (let i = 0; i < n; i++) { const a = ((i - 3) / 3) * 0.9, c = kit.box(g, colors[i % colors.length], 0.175, 0.045, 0.62, Math.sin(a) * 0.62, 0.9 + Math.cos(a) * 0.36 - 0.36, 0); c.rotation.z = -a * 0.68 } for (const s of [-1, 1]) for (const z of [-0.22, 0.22]) kit.rod(g, '#e8e4da', [s * 0.5, 0.78, z], [s * 0.07, 0.32, 0], 0.007) }
    const his = kit.live(root); wing(his, ['#2f6f5a', '#f4efe2'])

    // ---------- a rock in the sea, laid for two ----------
    const REST = V(tall ? 0 : 1.2, 0.16, tall ? 18.5 : 18.05), rock = kit.live(root, REST.x, 0, REST.z); kit.area(rock, '#8d9290', [[-1.15, 0.05], [-0.75, -0.62], [0.35, -0.72], [1.2, -0.3], [1.15, 0.4], [0.3, 0.68], [-0.7, 0.58]], { y: -0.2, h: 0.34, soft: false }); kit.area(rock, '#9da39f', [[-0.95, 0.05], [-0.6, -0.48], [0.3, -0.55], [1.0, -0.2], [0.95, 0.3], [0.25, 0.52], [-0.55, 0.44]], { y: 0.1, h: 0.06, soft: false })
    kit.disk(rock, '#8a6a4c', 0.03, 0.27, 0, 0.16, 0); kit.disk(rock, '#ffffff', 0.27, 0.02, 0, 0.42, 0); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; if (i % 2) { const c = kit.box(rock, '#d8372f', 0.12, 0.05, 0.012, Math.sin(a) * 0.27, 0.375, Math.cos(a) * 0.27); c.rotation.y = a } } kit.disk(rock, '#ffffff', 0.09, 0.012, 0.09, 0.44, 0.12); for (let i = 0; i < 3; i++) kit.ball(rock, '#c98a4a', 0.036, 0.09 + 0.035 * Math.cos(i * 2.1), 0.465, 0.12 + 0.035 * Math.sin(i * 2.1), 0.024); kit.disk(rock, '#c8372d', 0.05, 0.13, -0.02, 0.44, -0.12, 0.035, 12)
    for (const s of [-1, 1]) { const c = kit.live(rock, s * 0.5, 0.16, 0.02); c.rotation.y = -s * 1.2; kit.box(c, '#c98a4a', 0.24, 0.03, 0.22, 0, 0.13, 0); kit.box(c, '#c98a4a', 0.24, 0.24, 0.025, 0, 0.15, -0.11); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.rod(c, '#9a6f45', [a * 0.1, 0, b * 0.09], [a * 0.1, 0.14, b * 0.09], 0.012) } kit.flag(rock, -0.85, 0.14, -0.2, { h: 0.8 })
    const wife = sitter(kit, rock, '#c8553c', '#6a3f5a'); wife.g.position.set(0.5, 0.16, 0.04); wife.g.rotation.y = -1.0; wife.legs.forEach((l) => (l.rotation.x = -1.5)); kit.ball(wife.g, '#d9d4c8', 0.098, 0, 0.46, -0.022, 0.085); kit.ball(wife.g, '#d9d4c8', 0.045, 0, 0.55, -0.03); const paper = kit.live(wife.g, 0, 0.34, 0.2); kit.box(paper, '#f4f1ea', 0.26, 0.2, 0.008, 0, -0.1, 0); for (let i = 0; i < 4; i++) kit.box(paper, '#8a8f98', 0.2, 0.012, 0.004, 0, 0.04 - i * 0.035, -0.005)

    // ---------- all the others ----------
    const shape = mould((g) => { const w = '#ffffff'; kit.lathe(g, w, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 9); kit.ball(g, '#3a4048', 0.07, 0, 0.27, -0.08, 0.09, 0.05); kit.ball(g, '#dfe9ef', 0.095, 0, 0.45, 0); for (const s of [-1, 1]) { kit.rod(g, w, [s * 0.05, 0.17, 0], [s * 0.15, 0, -0.03], 0.038); kit.rod(g, w, [s * 0.08, 0.32, 0], [s * 0.22, 0.4, 0], 0.032); kit.ball(g, '#f0c09a', 0.032, s * 0.24, 0.42, 0) } }), team = crowd(root, shape, N), canopies = crowd(root, mould((g) => wing(g, ['#ffffff', '#e3e3e3'])), N); for (const c of [team, canopies]) c.mesh.castShadow = true
    spots.forEach((s, i) => { const l = tall && s.letter > 4 ? s.letter - 1 : s.letter; team.tint(i, SUITS[l]); canopies.tint(i, SUITS[l]) })
    const plan = spots.map((s, i) => { const u = i / N; return { p: V(s.x, s.y), from: V((dice(i, 1) - 0.5) * 7, 9 + 2 * dice(i, 2), (dice(i, 3) - 0.5) * 4), go: lerp(MEET, FORMED - 2, u) + 0.35 * dice(i, 4), turn: (dice(i, 5) - 0.5) * 0.9, pull: OPEN + u * 1.5 + 0.15 * dice(i, 6) } })
    const streaks = many(root, new T.BoxGeometry(0.014, 0.8, 0.014), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5 }), 90), puffs = Array.from({ length: 6 }, (_, i) => { const g = kit.cloud(root, 0, 0, 0, 0.5 + 0.35 * dice(i)); g.position.x = [-9.6, 9.4, -7.5, 8.2, -10.4, 10.2][i] * (tall ? 0.58 : 1); return g })

    // He leaves the plane, sits down on nothing in front of the name, and comes in to land.
    const SEAT = V(tall ? 1.3 : 3.2, 0, tall ? 19.2 : 19.3), chair = V(REST.x - 0.5, REST.y, REST.z + 0.04), drop = (t: number) => ramp(t, OPEN + 0.2, DOWN + 1.6), planeAt = (t: number, out = V()) => out.set(FLY.x + t * 0.55, FLY.y + 0.05 * Math.sin(t * 2), FLY.z)
    const route = new T.CatmullRomCurve3([V(SEAT.x, 5.2, SEAT.z), V(SEAT.x + 0.9, 3.9, SEAT.z - 0.1), V(SEAT.x + 0.1, 2.5, SEAT.z - 0.3), V(REST.x + 1.0, 1.25, REST.z + 0.75), V(REST.x - 0.1, 0.62, REST.z + 0.55), chair]), a = V(), b = V(), hisAt = (t: number, out = V()) => {
      if (t < STEP) return planeAt(t, out).add(door)
      const k = part(t, STEP, SIP - 1.2); if (t < OPEN + 0.5) { planeAt(STEP, a).add(door); b.set(SEAT.x, 5.75, SEAT.z); const u = 1 - (1 - k) ** 2; out.lerpVectors(a, b, u); out.y -= 0.3 * hop(k, 0, 0.5) * 0 - 0.03 * Math.sin(t * 5) * ramp(k, 0.6, 1); return out.setY(out.y - 0.55 * ramp(t, OPEN - 0.3, OPEN + 0.5)) }
      return route.getPoint(ramp(t, OPEN + 0.5, DOWN) * 0.4 + part(t, OPEN + 0.5, DOWN) * 0.6, out)
    }
    const q = new T.Quaternion(), lie = new T.Quaternion(), up = new T.Quaternion(), e = new T.Euler(), p = V(), m4 = new T.Matrix4(), wide: [number, number, number] = [0, HIGH - 0.4, tall ? 16 : 16.8], cupHand = V()
    const scream = (at: number, n: number): Cue => [at, () => { sound.glide(n, n * 0.45, { dur: 0.95, type: 'triangle', vol: 0.07 }); sound.glide(n * 1.5, n * 0.7, { dur: 0.95, type: 'sine', vol: 0.04 }) }], first = planeAt(0.9), him0 = hisAt(SIP + 0.5)
    return {
      seconds: END,
      cues: [
        ...beat(0, 0.9, 4, () => { sound.glide(82, 84, { dur: 1, type: 'sawtooth', vol: 0.035 }); sound.hiss({ from: 700, to: 800, dur: 1, vol: 0.05 }) }), scream(0.6, 620), scream(1.22, 760), scream(1.84, 540), [STEP - 0.15, () => sound.tune('79:.4 76:.8', { bpm: 170, voice: 'bell', vol: 0.09 })],
        [STEP + 0.4, () => sound.hiss({ from: 500, to: 1500, dur: 6.4, vol: 0.12 })], ...beat(MEET + 0.8, 0.2, 24, (i) => sound.note([62, 66, 69, 74, 69, 66, 67, 71, 74, 79, 74, 71][i % 12] + (i > 11 ? 12 : 0), { voice: 'glass', dur: 0.4, vol: 0.06 })), ...beat(MEET + 0.8, 1.2, 4, (i) => [[50, 57], [55, 62], [57, 64], [50, 57]][i].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.15, vol: 0.04 }))), chord(sound, FORMED, [50, 57, 62, 66, 69], { dur: 1.3 }),
        [SIP + 0.25, () => sound.hiss({ from: 2600, to: 3600, dur: 0.5, vol: 0.06 })], [SIP + 0.85, () => sound.tune('67:.5 71:.7', { bpm: 170, voice: 'brass', vol: 0.05 })],
        ...beat(OPEN + 0.05, 0.095, 17, (i) => { sound.hiss({ from: 300, to: 1400, dur: 0.16, vol: 0.12 }); sound.note([50, 54, 57, 62, 66, 69, 74, 78][i >> 1] ?? 81, { voice: 'wood', dur: 0.12, vol: 0.13 }) }), [OPEN + 1.7, () => sound.tune('74:1.5 69:.5 78:1 76:.5 74:.5 71:1.5 74:.5 69:2', { bpm: 128, voice: 'glass', vol: 0.09 })], chord(sound, OPEN + 1.7, [50, 57, 62], { dur: 2.2 }), chord(sound, OPEN + 3.5, [55, 59, 62], { dur: 1.2 }),
        [DOWN, () => { sound.note(52, { voice: 'wood', dur: 0.12, vol: 0.18 }); sound.note(93, { voice: 'glass', dur: 0.4, vol: 0.1 }) }], [DOWN + 0.45, () => sound.note(57, { voice: 'wood', dur: 0.06, vol: 0.1 })], [DOWN + 0.95, () => { perform('gulating', 'heath'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 210, voice: 'bell', vol: 0.09 }) }], chord(sound, DOWN + 0.95, [50, 57, 62, 66, 69, 74], { dur: 2.4 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: -16, pitch: 12, near: 0.075, target: [first.x - 0.2, first.y - 0.1, first.z] }, { at: STEP + 0.3, turn: -8, pitch: 14, near: 0.08, target: [first.x + 1.2, first.y - 0.3, first.z + 0.3] }, { at: MEET + 0.5, turn: 0, pitch: 30, near: 0.2, high: 0.22, target: [-1.5, 9.4, 16] },
        { at: 6, turn: 0, pitch: 64, near: 0.36, high: 0.33, target: wide }, { at: FORMED + 0.1, turn: 0, pitch: 69, near: 0.345, high: 0.32, target: wide }, { at: SIP + 0.1, turn: 14, pitch: 24, near: 0.055, target: [him0.x, him0.y + 0.35, him0.z] }, { at: SIP + 0.95, turn: 14, pitch: 24, near: 0.052, target: [him0.x, him0.y + 0.35, him0.z] },
        { at: OPEN + 0.2, turn: 0, pitch: 66, near: 0.36, high: 0.33, target: [0, HIGH - 0.9, wide[2]] }, { at: OPEN + 1.9, turn: 0, pitch: 66, near: 0.36, high: 0.33, target: [0, HIGH - 1.3, wide[2]] }, { at: DOWN - 0.75, turn: 12, pitch: 20, near: 0.085, target: [REST.x + 0.1, 0.75, REST.z + 0.2] }, { at: DOWN + 0.75, turn: 8, pitch: 20, near: 0.07, target: [REST.x, 0.55, REST.z] },
        { at: DOWN + 2, turn: 0, pitch: 60, near: 0.38, high: 0.37, target: [0, LOW - 1.2, 16.6] }, { at: END, turn: 0, pitch: 60, near: 0.385, high: 0.375, target: [0, LOW - 1.3, 16.6] },
      ]),
      light: (t) => ({ night: 0, sky: ['#3f9ae6', '#d9f0fb'], sun: '#fff8e8', much: 0.7 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        planeAt(t, plane.position); plane.position.x += 0.6 * Math.max(0, t - STEP - 0.4) ** 2.2; plane.position.y += 0.5 * Math.max(0, t - STEP - 0.4); plane.visible = plane.position.x < 24 && t < 8; plane.rotation.z = 0.03 * Math.sin(t * 1.7); props.forEach((g) => (g.rotation.x = t * 43))
        nervous.forEach(({ d, a: arms, at }, i) => {
          const k = Math.max(0, t - at), shake = t < at ? 1 : 0; planeAt(Math.min(t, at), p).add(door); p.x += (i - 1) * 0.02 + 0.012 * Math.sin(t * 50) * shake * (t > at - 0.5 ? 1 : 0); d.visible = t > at - 0.62 && k < 1.9; const push = i === 2 ? 1.3 : 1
          d.position.set(p.x - 0.35 * k * k, p.y + 0.55 * k * push - 2.6 * k * k, p.z + 1.25 * Math.min(1, k * 1.6) + 0.2 * k); d.rotation.set(1.1 * k, 0.15 * Math.sin(t * 9) * shake, k * (i % 2 ? 3 : -2.6)); arms.forEach((m, j) => m.rotation.set(k > 0 ? 0 : 0.3, 0, (j ? 1 : -1) * (k > 0 ? 2.2 + 0.7 * Math.sin(t * 25 + j * 2) : 0.9)))
        })
        // The name. Down from above, head first and then flat on the wind.
        const fall = drop(t), sink = lerp(0, LOW - HIGH, fall); sheet.group.position.y = base + sink; sheet.group.position.x = 0.12 * Math.sin(t * 0.8) * fall
        plan.forEach(({ p: s, from, go, turn, pull }, i) => {
          const k = part(t, go, go + 1.7), u = 1 - (1 - k) ** 2.4, open = part(t, pull, pull + 0.38), jerk = 0.35 * hop(t, pull, pull + 0.5), flutter = 0.03 * Math.sin(t * 13 + i * 2.1) * (1 - open); sheet.put(s.x, s.y, 0, p); p.x += from.x * (1 - u); p.y += from.y * (1 - u) + flutter + jerk; p.z += from.z * (1 - u)
          lie.setFromEuler(e.set(-Math.PI / 2 - 0.9 * (1 - u) + 0.2, 0, turn + 5 * (1 - u) + 0.06 * Math.sin(t * 9 + i), 'XYZ')); lie.multiply(flip); up.setFromEuler(e.set(0.12 * boing(t, pull, 12, 3), 0.25 * Math.sin(t * 0.9 + i), 0.1 * Math.sin(t * 1.6 + i * 0.7))); q.slerpQuaternions(lie, up, ramp(open, 0, 1))
          const S = 0.84, show = k > 0 ? S : 0; a.set(0, -0.24 * S * (1 - open), 0).applyQuaternion(q).add(p); b.copy(p); if (open > 0) a.y -= 0.42 * open; team.put(i, a, q, show * lerp(1, 0.62, open)); canopies.put(i, b.setY(p.y - 0.42), up, open > 0 ? b2.set(0.4 * pop(open), 0.4 * Math.max(0.05, open), 0.44 * pop(open)) : 0)
        }); team.send(); canopies.send()
        for (let i = 0; i < 90; i++) { const k = (t * (1.6 + dice(i, 2)) + dice(i, 3)) % 1, s = hold(t, STEP + 0.6, STEP + 1.2, OPEN - 0.2, OPEN + 0.4) * Math.sin(k * Math.PI); streaks.setMatrixAt(i, m4.makeScale(1, Math.max(0.001, s), 1).setPosition((dice(i, 1) - 0.5) * (tall ? 11 : 20), HIGH - 3 + 7 * k, 13.8 + 6 * dice(i, 5))) } streaks.instanceMatrix.needsUpdate = true
        puffs.forEach((g, i) => { const k = (t * 0.55 + i / 6) % 1, s = hold(t, STEP + 1, STEP + 1.4, FORMED - 0.9, FORMED - 0.1) * Math.sin(k * Math.PI) ** 0.5; g.visible = s > 0.02; g.position.y = lerp(1.5, 11, k); g.position.z = 13.5 + 2.4 * dice(i, 8); g.scale.setScalar(Math.max(0.01, s * (0.55 + 0.3 * dice(i)))) })

        // Good morning.
        hisAt(t, him.g.position); const seated = ramp(t, STEP + 0.7, STEP + 1.7), landed = ramp(t, DOWN - 0.25, DOWN), under = part(t, OPEN + 0.3, OPEN + 0.7), stand = hold(t, OPEN + 0.4, OPEN + 0.8, DOWN - 0.4, DOWN), drink = hold(t, SIP + 0.1, SIP + 0.35, SIP + 0.75, SIP + 1) + hold(t, DOWN + 1.25, DOWN + 1.5, DOWN + 2.3, DOWN + 2.6)
        him.g.visible = t > STEP - 0.62; him.legs.forEach((l, i) => (l.rotation.x = -1.5 * seated * (1 - 0.8 * stand) + (seated < 0.1 ? (i ? 0.5 : -0.5) * hop(t, STEP - 0.1, STEP + 0.5) : 0) + 0.06 * Math.sin(t * 3 + i * 2) * (1 - landed))); him.g.rotation.set(0.0, lerp(0.25 * Math.sin(t * 0.7) - 0.75 * seated * (1 - stand), 1.2, landed), 0.05 * Math.sin(t * 1.9) * (1 - landed)); him.g.scale.setScalar(0.98)
        him.arms[1].rotation.set(-1.25 - 0.55 * drink, 0, -0.35 - 0.1 * drink); him.arms[0].rotation.set(lerp(-0.3, -2.9, Math.min(under, 1 - landed)), 0, -0.25 * (1 - under))
        him.g.updateMatrixWorld(true); cupHand.set(0.07, -0.2, 0.02); him.arms[1].localToWorld(cupHand); root.worldToLocal(cupHand); cup.position.copy(cupHand); cup.position.y += 0.0; cup.visible = him.g.visible; cup.rotation.y = him.g.rotation.y
        // Coffee falls at the same speed as everybody else. It only has to be caught.
        const loose = hold(t, STEP + 1.4, STEP + 2, SIP + 0.05, SIP + 0.3); blobs.forEach((o, i) => { o.visible = loose > 0.02; o.scale.setScalar(Math.max(0.01, loose)); o.position.set(cup.position.x + 0.05 * Math.sin(t * 3 + i * 2.2) * loose, cup.position.y + 0.07 + (0.09 + 0.07 * i + 0.02 * Math.sin(t * 4 + i)) * loose, cup.position.z + 0.03 * Math.cos(t * 2.6 + i)) })
        his.visible = under > 0 && t < DOWN + 1.1; const flop = ramp(t, DOWN, DOWN + 0.9); his.position.copy(him.g.position); his.position.z -= 0.55 * flop; his.scale.set(0.95 * pop(under), Math.max(0.03, 0.95 * under * (1 - 0.93 * flop)), 0.95 * pop(under) * (1 - 0.3 * ramp(t, DOWN + 0.6, DOWN + 1.1))); his.rotation.y = 0.2 * Math.sin(t * 0.7) * (1 - flop)
        const greet = hold(t, DOWN + 0.35, DOWN + 0.6, END, END + 1); paper.position.y = 0.34 - 0.14 * greet; paper.rotation.x = -0.2 - 0.9 * greet; wife.arms.forEach((m) => m.rotation.set(-1.5 + 0.35 * greet, 0, 0)); wife.g.rotation.x = 0.05 * hop(t, DOWN + 0.4, DOWN + 0.8)
        void sparks
      },
    }
  },
})
const flip = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI), b2 = V()
