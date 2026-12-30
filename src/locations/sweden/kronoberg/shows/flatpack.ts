import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd } from '@/engine/stagecraft'
import { filled, folk, from, hush, onSheet, plot } from '../stage'

export const title = 'One screw left over'
const AT: [number, number] = [-1.5, 11], LOOK = -12, WIDE = 12.2, HERO = 7
type Board = [x0: number, y0: number, x1: number, y1: number]
/** A line of boards through these points. */
const chain = (...p: [number, number][]) => p.slice(1).map((b, i): Board => [...p[i], ...b])
/** Every letter as a piece of furniture, in the order in which it is put together. */
const KIT: Record<string, [wide: number, boards: Board[]]> = {
  K: [0.6, [[0, 0, 0, 1], [0.03, 0.44, 0.56, 1], [0.21, 0.62, 0.6, 0]]],
  R: [0.58, [...chain([0, 0], [0, 1], [0.4, 1], [0.55, 0.86], [0.55, 0.62], [0.4, 0.48], [0, 0.48]), [0.3, 0.48, 0.58, 0]]],
  O: [0.68, chain([0.17, 0], [0.51, 0], [0.68, 0.17], [0.68, 0.83], [0.51, 1], [0.17, 1], [0, 0.83], [0, 0.17], [0.17, 0])],
  N: [0.62, [[0, 0, 0, 1], [0, 1, 0.62, 0], [0.62, 0, 0.62, 1]]],
  B: [0.58, [[0, 0, 0, 1], ...chain([0, 0], [0.43, 0], [0.58, 0.14], [0.58, 0.38], [0.43, 0.52], [0, 0.52]), ...chain([0.4, 0.52], [0.53, 0.65], [0.53, 0.87], [0.4, 1], [0, 1])]],
  E: [0.54, [[0, 0, 0, 1], [0, 0, 0.54, 0], [0, 0.52, 0.46, 0.52], [0, 1, 0.54, 1]]],
  G: [0.66, chain([0.4, 0.47], [0.66, 0.47], [0.66, 0.16], [0.5, 0], [0.17, 0], [0, 0.17], [0, 0.83], [0.17, 1], [0.5, 1], [0.65, 0.85])],
}

export default defineFinale({
  text: 'The legend of the missing screw has followed the furniture from Älmhult since the 1960s. Later there was sometimes one too many instead, and that was no better. There you stood with a finished bookcase and a screw, wondering when it would all fall down.',
  source: 'https://ikeamuseum.com/en/explore/the-story-of-ikea/going-nuts/',

  // Nine flat boxes, nine people and no words in the instructions. The name is put together like a bookcase, and then one of them finds a screw. He throws it away. He should not have done that.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, -11, 8, 9, 15)
    const OPEN = 2.5, DONE = 9.7, FIND = 11, THROW = 13.3, CREAK = 13.9, SAVE = 14.6, WIDE_AT = 16.2, END = 19
    const floor = filled(), sheet = onSheet(stage, floor, { at: AT, wide: WIDE, yaw: LOOK, words: Object.fromEntries(Object.entries(KIT).map(([k, [w]]) => [k, w])) }), { size, letters } = sheet, THICK = 0.095, DEEP = 0.3
    const WOOD = ['#d98a34', '#c9742c', '#e09a3c', '#d17f30', '#bf6a28', '#d88f38'], COATS = ['#c8402f', '#3f78b5', '#f0c33a', '#5f8f58', '#a45f8f', '#e07a3a', '#3f9a9a', '#d8503f', '#4f6486']
    const boards = letters.flatMap((l, i) => { const list = KIT[l.c][1]; return list.map(([a, b, c, d], k) => { const from = OPEN + 0.5 + i * 0.12, to = (i === HERO ? DONE + 0.35 : DONE - 0.9 + 0.09 * i), at = from + ((k + 0.4 * dice(i, k)) / list.length) * (to - from); return { i, k, l, x: (a + c) / 2 - l.wide / 2, y: (b + d) / 2, long: Math.hypot(c - a, d - b) + THICK * 0.8, turn: Math.atan2(d - b, c - a), at, leg: i === HERO && k === list.length - 1, n: list.length } }) })
    const all = crowd(root, new T.BoxGeometry(), boards.length, new T.MeshStandardMaterial({ roughness: 0.7 })), nuts = crowd(root, new T.CylinderGeometry(0.03, 0.03, 0.02, 6).rotateX(Math.PI / 2), boards.length, new T.MeshStandardMaterial({ color: '#dfe5ea', roughness: 0.25, metalness: 0.6 })); all.mesh.castShadow = all.mesh.receiveShadow = true
    boards.forEach((b, j) => { all.tint(j, WOOD[(b.i + (b.k % 2) * 3) % 6]); nuts.tint(j, '#ffffff') })

    // ---------- nine boxes and nine people ----------
    const crew = letters.map((l, i) => {
      const box = kit.live(root), card = '#b98a58', w = 0.98, d = 0.5; kit.box(box, card, w, 0.02, d); for (const s of [-1, 1]) { kit.box(box, '#a87a4c', w, 0.13, 0.02, 0, 0, (s * d) / 2); kit.box(box, '#a87a4c', 0.02, 0.13, d, (s * w) / 2, 0, 0) } kit.box(box, '#8a6240', w - 0.03, 0.005, d - 0.03, 0, 0.022, 0)
      const lid = kit.live(box, 0, 0.13, -d / 2); kit.box(lid, card, w + 0.02, 0.018, d + 0.02, 0, 0, d / 2); kit.box(lid, '#d9b98a', w * 0.12, 0.004, d + 0.03, 0, 0.018, d / 2); for (const x of [-0.2, 0.2]) kit.box(lid, '#4a3423', 0.03, 0.004, 0.09, w * 0.3 + x * 0.25, 0.018, d * 0.78)
      const f = folk(kit, root, COATS[i], { hair: ['#8a5a34', '#d9b25a', '#3a2c26', '#c9c5bd'][i % 4], trousers: i === HERO ? '#a83a2a' : '#3b4660', ...(i % 3 === 1 ? { scarf: '#f4efe3' } : {}), ...(i === 4 ? { skirt: '#4a5a7a' } : {}) }, i === HERO ? 1.32 : 1.12), key = kit.live(f.arms[1], 0.02, -0.2, 0.02); kit.rod(key, '#6b7480', [0, 0, 0], [0, -0.13, 0], 0.011); kit.rod(key, '#6b7480', [0, -0.13, 0], [0, -0.13, 0.06], 0.011)
      return { l, i, box, lid, f, key }
    }), hero = crew[HERO], R = letters[HERO], ry = (LOOK * Math.PI) / 180, home = plot(stage, R.foot.x, R.foot.y, R.foot.z, LOOK)
    const paper = kit.live(root), INK = '#2b2f38'; kit.box(paper, '#ffffff', 0.34, 0.44, 0.008, 0, -0.22, 0); { const b = kit.group(paper, 0, 0, 0.006); kit.ring(b, INK, 0.036, 0.005, -0.08, 0.13, 0); kit.rod(b, INK, [-0.08, 0.09, 0], [-0.08, -0.01, 0], 0.005); for (const s of [-1, 1]) { kit.rod(b, INK, [-0.08, 0.06, 0], [-0.08 + s * 0.05, 0.02, 0], 0.005); kit.rod(b, INK, [-0.08, -0.01, 0], [-0.08 + s * 0.035, -0.08, 0], 0.005) } for (const [x0, y0, x1, y1] of KIT.R[1]) kit.rod(b, INK, [0.02 + x0 * 0.2, -0.07 + y0 * 0.22, 0], [0.02 + x1 * 0.2, -0.07 + y1 * 0.22, 0], 0.007); kit.rod(b, INK, [-0.12, -0.15, 0], [0.12, -0.15, 0], 0.005) }
    // Large, so that everybody can see what the trouble is.
    const screw = kit.live(root), steel = new T.MeshStandardMaterial({ color: '#e8eef4', roughness: 0.2, metalness: 0.7, emissive: '#8a98a8', emissiveIntensity: 0.3 }); kit.disk(screw, steel, 0.018, 0.13, 0, -0.13, 0, 0.018, 10).userData.keep = true; kit.disk(screw, steel, 0.042, 0.026, 0, 0, 0, 0.036, 6).userData.keep = true; for (let i = 0; i < 6; i++) { const q = kit.ring(screw, '#9aa7b4', 0.019, 0.004, 0, -0.03 - i * 0.017, 0); q.rotation.x = Math.PI / 2 + 0.2 }

    // ---------- what goes on the shelves ----------
    const extra = (i: number, x: number, y: number, build: (g: T.Group) => void) => { const g = kit.live(letters[i].g, x, y, 0); build(g); return { g, x, y } }, unit = 1 / size
    const things = [
      extra(2, 0, 0.05, (g) => { g.scale.setScalar(unit); kit.disk(g, '#c8603f', 0.12, 0.2, 0, 0, 0, 0.15, 14); for (let k = 0; k < 9; k++) { const a = k * 0.7, l = kit.ball(g, ['#4f9a4a', '#66ad52'][k % 2], 0.05, Math.cos(a) * 0.14, 0.42 + 0.12 * dice(k), Math.sin(a) * 0.1, 0.24, 0.02); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.55) } }),
      extra(4, -0.02, 0.05, (g) => { g.scale.setScalar(unit); const c = '#4a4650'; kit.ball(g, c, 0.17, 0, 0.17, 0, 0.17, 0.13); kit.ball(g, c, 0.12, 0, 0.4, 0.05, 0.11); for (const s of [-1, 1]) { kit.cone(g, c, 0.045, 0.1, s * 0.07, 0.47, 0.05, 5); kit.ball(g, '#f0d64a', 0.02, s * 0.045, 0.41, 0.155); kit.ball(g, '#f4f0ea', 0.04, s * 0.07, 0.03, 0.12) } kit.ball(g, '#f4a0a0', 0.014, 0, 0.375, 0.168); kit.tube(g, c, [[0.12, 0.06, -0.02], [0.3, 0.04, 0.06], [0.33, 0.16, 0.1]], 0.03) }),
      extra(5, 0.03, 0.05, (g) => { g.scale.setScalar(unit); for (let k = 0; k < 5; k++) kit.box(g, ['#c8402f', '#3f78b5', '#f6efe0', '#5f8f58', '#f0c33a'][k], 0.06, 0.3 + 0.05 * dice(k, 3), 0.24, -0.22 + k * 0.068, 0.02, 0); const b = kit.box(g, '#a45f8f', 0.06, 0.32, 0.24, 0.17, 0.02, 0); b.rotation.z = 0.24 }),
      extra(6, 0.08, 0.57, (g) => { g.scale.setScalar(unit); kit.disk(g, '#f6efe0', 0.08, 0.03); kit.rod(g, '#8a6a4c', [0, 0, 0], [0, 0.24, 0], 0.016); kit.disk(g, kit.lit('#ffe6a0'), 0.15, 0.18, 0, 0.22, 0, 0.09, 18) }),
      extra(6, 0.05, 0.05, (g) => { g.scale.setScalar(unit); for (let k = 0; k < 4; k++) kit.box(g, ['#3f9a9a', '#f0c33a', '#c8402f', '#f6efe0'][k], 0.34 - k * 0.03, 0.055, 0.24, 0.02 * (k % 2), 0.02 + k * 0.057, 0) }),
    ]

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), s3 = V(), tmp = new T.Matrix4(), rotY = new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), lift = new T.Quaternion()
    const mid: [number, number, number] = [AT[0], 1.05, AT[1] - 0.2], TUNE = '67:.5 67:.5 72:.5 71:.5 69:.5 67:.5 64:1 65:.5 65:.5 69:.5 67:.5 65:.5 64:.5 62:1 67:.5 67:.5 72:.5 71:.5 69:.5 67:.5 76:1 74:.5 71:.5 67:.5 71:.5 72:2'
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.hiss({ from: 3200, to: 2200, dur: 0.2, vol: 0.09 })], ...[0.95, 1.65].map((a): Cue => [a, () => { sound.hiss({ from: 2600, to: 3600, dur: 0.25, vol: 0.09 }); sound.glide(330, 440, { dur: 0.2, type: 'triangle', vol: 0.05 }) }]), ...letters.map((_, i): Cue => [OPEN + i * 0.05, () => { sound.hiss({ from: 700, to: 1500, dur: 0.14, vol: 0.08 }); if (i % 2) sound.note(45 + i, { voice: 'wood', dur: 0.08, vol: 0.12 }) }]),
        [OPEN + 0.6, () => sound.tune(TUNE, { bpm: 218, voice: 'glass', vol: 0.06 })], ...boards.map((b): Cue => [b.at + 0.42, () => { sound.note([60, 64, 67, 72, 76][(b.i + b.k) % 5], { voice: 'wood', dur: 0.08, vol: 0.13 }) }]), ...beat(OPEN + 0.9, 0.42, 16, (i) => sound.glide(1500 + (i % 3) * 180, 1900 + (i % 3) * 180, { dur: 0.09, type: 'triangle', vol: 0.018 })),
        chord(sound, DONE + 0.6, [48, 55, 60, 64, 67, 72], { dur: 1 }), [DONE + 0.6, () => perform('flatpack')], [FIND + 0.35, () => sound.note(96, { voice: 'glass', dur: 1.4, vol: 0.12 })], [FIND + 0.8, () => sound.tune('63:.5 62:.5 61:1', { bpm: 170, voice: 'brass', vol: 0.05 })], [THROW, () => sound.glide(500, 1100, { dur: 0.35, vol: 0.05 })], [THROW + 0.45, () => sound.tune('98:.2 93:.2 98:.3', { bpm: 400, voice: 'glass', vol: 0.09 })],
        [CREAK, () => { sound.glide(170, 90, { dur: 0.7, type: 'sawtooth', vol: 0.06 }) }], [CREAK + 0.5, () => { sound.note(38, { voice: 'wood', dur: 0.25, vol: 0.3 }); sparks.burst(home.out(0.45, 0.05, 0.2), { n: 12, colors: ['#cfc8b4', '#aeb5a2'], up: 0.7, speed: 0.8, size: 0.03 }) }], [SAVE - 0.35, () => sound.glide(320, 700, { dur: 0.3, type: 'triangle', vol: 0.06 })], [SAVE, () => { sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.3 }); sound.note(31, { voice: 'wood', dur: 0.3, vol: 0.25 }) }],
        [SAVE + 0.8, () => sound.tune('64:.5 67:.5 72:1', { bpm: 190, voice: 'glass', vol: 0.09 })], [WIDE_AT + 0.4, () => sound.tune('67:.5 72:.5 76:.5 79:.5 76:.5 84:2', { bpm: 210, voice: 'glass', vol: 0.09 })], chord(sound, WIDE_AT + 1.7, [48, 55, 60, 64, 67], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: from(LOOK) + 8, pitch: 15, near: 0.062, target: home.aim(-0.5, 0.42, 0.5) }, { at: 2.2, turn: from(LOOK) + 5, pitch: 17, near: 0.07, target: home.aim(-0.5, 0.42, 0.5) }, { at: 3.9, turn: from(LOOK) + 2, pitch: 24, near: 0.2, target: home.aim(-2.4, 0.5, 0.2) }, { at: 6.4, turn: from(LOOK), pitch: 34, near: 0.35, target: mid }, { at: DONE + 0.7, turn: from(LOOK), pitch: 34, near: 0.345, target: mid },
        { at: FIND + 0.2, turn: from(LOOK) + 4, pitch: 13, near: 0.085, target: home.aim(-0.15, 0.62, 0.4) }, { at: SAVE + 0.8, turn: from(LOOK) + 3, pitch: 13, near: 0.09, target: home.aim(0, 0.62, 0.3) }, { at: WIDE_AT + 0.5, turn: from(LOOK), pitch: 31, near: 0.35, target: mid }, { at: END, turn: from(LOOK), pitch: 30, near: 0.355, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb0e0', '#fdf3d8'], sun: '#fff1cf', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        const party = hold(t, DONE + 0.5, DONE + 0.75, FIND + 0.2, FIND + 0.6) + hold(t, WIDE_AT + 0.4, WIDE_AT + 0.8, END - 0.4, END), tilt = 0.2 * ramp(t, CREAK + 0.1, CREAK + 0.5) * (1 - ramp(t, SAVE - 0.08, SAVE + 0.08)) + 0.03 * boing(t, SAVE, 22, 5)
        letters.forEach((l, i) => { l.g.rotation.set(0, ry, i === HERO ? -tilt : 0.012 * boing(t, DONE + 0.6, 24, 5)); l.g.updateMatrixWorld() })

        // ---------- the boards ----------
        boards.forEach((b, j) => {
          const k = part(t, b.at, b.at + 0.42), l = b.l, u = ramp(k, 0, 1), lid = ramp(t, OPEN, OPEN + 0.2)
          // From the box in front, up and into its place. The last leg of the R does not stay there.
          p.set(b.x, b.y, 0); let turn = b.turn; const z = b.k * 0.004
          if (b.leg && t > CREAK) { const f = part(t, CREAK, CREAK + 0.5), g = part(t, SAVE - 0.35, SAVE - 0.05); turn = lerp(b.turn, b.turn - 0.9, f * f); const top = [0.3 - l.wide / 2, 0.48], h = b.long / 2 - 0.03; p.set(top[0] - Math.cos(turn) * -h, top[1] + Math.sin(turn) * h, 0); if (g > 0) { p.lerp(V(0.78, 0.06, 0.32), g * g); turn = lerp(turn, 0, g) } }
          p.multiplyScalar(size); p.z = b.leg && t > SAVE - 0.35 ? 0.45 * part(t, SAVE - 0.35, SAVE - 0.05) : z; q.setFromEuler(e.set(0, 0, turn))
          if (k < 1) { const s = V(0, 0.05 + 0.055 * (1 - b.k / b.n), 0.72); p.lerpVectors(s, p, u); p.y += 0.35 * hop(k, 0, 1); lift.setFromEuler(e.set(-Math.PI / 2, 0, 0)); q.copy(lift.slerp(q, u)) }
          p.applyMatrix4(tmp.compose(l.foot, k < 1 ? rotY : l.g.quaternion, s3.setScalar(1))); q.premultiply(k < 1 ? rotY : l.g.quaternion); const here = lid > 0.02 ? 1 : 0
          s3.set(b.long * size * (k > 0 ? 1 : Math.min(1, 0.88 / (b.long * size))), THICK * size * (k > 0 ? 1 : 0.55), DEEP * lerp(0.95, 1, u)); all.put(j, p, q, here ? s3 : 1e-4)
          s3.set(b.long * size * 0.5 - 0.07, 0, DEEP / 2 + 0.008).applyQuaternion(q).add(p); nuts.put(j, s3, q, k < 1 ? 1e-4 : 1.2 * pop(part(t, b.at + 0.42, b.at + 0.6)))
        }); all.send(); nuts.send()

        // ---------- the people ----------
        for (const { l, i, box, lid, f, key } of crew) {
          const me = i === HERO, mine = boards.filter((b) => b.i === i), work = Math.max(0, ...mine.map((b) => hold(t, b.at - 0.1, b.at + 0.12, b.at + 0.36, b.at + 0.5))), busy = t > OPEN + 0.4 && t < DONE + (me ? 0.4 : 0)
          box.position.copy(p.set(0, 0, 0.72).applyMatrix4(tmp.compose(l.foot, rotY, s3.setScalar(1)))); box.position.y = Math.max(...[-0.45, 0, 0.45].flatMap((u) => [-0.25, 0.25].map((v) => { const c = V(u, 0, v).applyQuaternion(rotY).add(box.position); return floor(c.x, c.z) }))) + 0.012; box.rotation.y = ry + 0.1 * (dice(i, 4) - 0.5); const shut = ramp(t, DONE - 0.2, DONE + 0.4); lid.rotation.x = -1.95 * ramp(t, OPEN - 0.05 + i * 0.03, OPEN + 0.3 + i * 0.03) * (1 - shut); box.scale.y = 1 - 0.75 * shut
          p.set((i > HERO ? 1 : -1) * (l.wide * size * 0.5 + 0.27), 0, 0.34); let turn = 0.5 * work + 0.12 * Math.sin(i); let roll = 0
          if (me) { const go = ramp(t, FIND - 0.4, FIND + 0.1), run = part(t, SAVE - 0.42, SAVE); p.lerp(V(-0.42, 0, 0.74), go); if (run > 0) { p.lerp(V((0.6 - l.wide / 2) * size + 0.1, 0, 0.06), ramp(run, 0, 1)); p.y = 0.18 * hop(run, 0, 1); roll = 0.5 * ramp(run, 0.5, 1); turn = 1.5 * hop(run, 0, 1) } else turn = lerp(turn, 0.1 + 0.75 * (hold(t, FIND + 1.3, FIND + 1.45, FIND + 1.75, FIND + 1.9) - hold(t, FIND + 1.75, FIND + 1.9, FIND + 2.15, FIND + 2.25)), go); if (t > CREAK + 0.15 && run <= 0) turn = lerp(0.1, 2.2, ramp(t, CREAK + 0.15, CREAK + 0.35)) }
          p.applyMatrix4(tmp.compose(l.foot, rotY, s3.setScalar(1))); p.y = lerp(p.y, floor(p.x, p.z), me && t > SAVE - 0.42 ? 0 : 1) + 0.09 * party * Math.abs(Math.sin(t * 9 + i)) * (me && t > SAVE ? 0 : 1); if (me) p.y += 0.012 * Math.sin(t * 31) * hold(t, SAVE + 0.1, SAVE + 0.3, END - 0.3, END)
          f.g.position.copy(p); f.g.rotation.set(0, ry + turn, roll, 'YXZ'); if (me) f.g.scale.setScalar(lerp(1.32, 1.5, ramp(t, SAVE - 0.3, SAVE))); key.visible = busy && t > OPEN + 0.5
          const twist = busy ? 0.35 * Math.sin(t * 13 + i * 2) : 0; f.arms[0].rotation.set(lerp(-0.25, -2.4, work) - 2.6 * party * (me && t > SAVE ? 0 : 1) + 0.3 * party * Math.sin(t * 12), 0, 0); f.arms[1].rotation.set(lerp(busy ? -1.3 + twist : -0.25, -2.4, work) - 2.6 * party * (me && t > SAVE ? 0 : 1) - 0.3 * party * Math.sin(t * 12), 0, 0)
          if (me) {
            const read = 1 - ramp(t, OPEN - 0.2, OPEN + 0.2); if (read > 0) f.arms.forEach((a, s) => a.rotation.set(-1.5 * read - 0.2 * (1 - read), 0, (s ? -1 : 1) * 0.12 * read))
            const show = hold(t, FIND + 0.2, FIND + 0.45, THROW + 0.2, THROW + 0.4), fling = hold(t, THROW - 0.15, THROW - 0.02, THROW + 0.15, THROW + 0.35); if (show > 0) f.arms[1].rotation.x = lerp(-0.25, -1.75 - 1.3 * fling, show); const prop = ramp(t, SAVE - 0.25, SAVE); if (prop > 0) f.arms.forEach((a, s) => a.rotation.set(-3.05 * prop, 0, (s ? 1 : -1) * 0.12))
          }
        }
        // He turns the instructions round. And back again.
        hero.f.g.updateMatrix(); const down = ramp(t, OPEN - 0.25, OPEN + 0.25); paper.visible = down < 1; paper.position.set(0.0, 0.31, 0.25).applyMatrix4(hero.f.g.matrix); paper.position.y -= 0.45 * down; paper.rotation.set(-0.9 * down - 0.18, ry + 0.12, Math.PI * (1 + 0.5 * ramp(t, 0.95, 1.2) + 0.5 * ramp(t, 1.65, 1.9)), 'YXZ')
        const got = part(t, FIND + 0.15, FIND + 0.4), away = part(t, THROW, THROW + 0.5); screw.visible = got > 0 && away < 1; hero.f.arms[1].updateMatrix(); const palm = V(0.03, -0.2, 0.02).applyMatrix4(hero.f.arms[1].matrix).applyMatrix4(hero.f.g.matrix); palm.y += 0.12
        screw.position.copy(palm); screw.rotation.set(0.15, t * 2.2, 0.25); screw.scale.setScalar(1.25 * Math.max(0.01, pop(got))); if (away > 0) { screw.position.lerp(home.out(-1.3, 0.05, -1.7), away); screw.position.y += 0.9 * hop(away, 0, 1); screw.rotation.x = away * 16 }

        things.forEach(({ g, x, y }, j) => { const k = part(t, DONE - 0.35 + j * 0.13, DONE + 0.15 + j * 0.13), cat = j === 1; g.visible = k > 0; g.position.set(lerp(x - 0.4, x, k), y + 0.34 * hop(k, 0, 1), lerp(0.3, 0, k)); g.scale.setScalar(unit * Math.max(0.01, Math.min(1, k * 4))); if (cat) g.rotation.y = 0.75 * hold(t, FIND, FIND + 0.4, END - 0.4, END) })
      },
    }
  },
})
