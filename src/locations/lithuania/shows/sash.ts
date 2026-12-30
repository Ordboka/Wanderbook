import * as T from 'three'
import { hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { SUNRISE, defineFinale } from '@/engine/party'
import { V, beat, chord } from '@/engine/stagecraft'
import { doll, limb } from '../../sweden/shared'
import { ground } from '../ground'

export const title = 'A sash for a whole country'
// The pattern, thread by thread. Yellow, green and red at the edges, the name in the middle, and suns on both sides of it.
const FONT: Record<string, string[]> = {
  L: ['1....', '1....', '1....', '1....', '1....', '1....', '11111'], I: ['111', '.1.', '.1.', '.1.', '.1.', '.1.', '111'], E: ['11111', '1....', '1....', '1111.', '1....', '1....', '11111'], T: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..'],
  U: ['1...1', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'], V: ['1...1', '1...1', '1...1', '1...1', '.1.1.', '.1.1.', '..1..'], A: ['..1..', '.1.1.', '.1.1.', '1...1', '11111', '1...1', '1...1'],
}
const SIDE = 18, RED = '#b3202c', CREAM = '#fbf1d8', GREEN = '#0b6b45', GOLD = '#fdb913'
const NAME = Array.from({ length: 7 }, (_, r) => [...'LIETUVA'].map((c) => FONT[c][r]).join('..')), COLS = NAME[0].length + 2 * SIDE, ROWS = 15
const thread = (x: number, y: number) => {
  const edge = Math.min(y, ROWS - 1 - y), k = Math.min(x, COLS - 1 - x)
  if (edge < 2) return edge ? GREEN : GOLD
  if (edge === 3) return x % 2 ? CREAM : RED
  if (edge < 4) return RED
  if (k >= SIDE - 1) return NAME[10 - y]?.[x - SIDE] === '1' ? CREAM : RED
  const d = Math.abs(((k + 1) % 9) - 4) + Math.abs(y - 7); return d === 0 || d === 3 ? CREAM : d === 1 ? GOLD : RED
}
const LONG = 37, HIGH = (LONG * ROWS) / COLS, LEAN = 0.62, X0 = -LONG / 2 - 1.2, SHOP = [3.4, 17.6]

export default defineFinale({
  text: 'In Lithuania you can get a woven sash at your wedding, and another one for your birthday. A weaver near Panevėžys says that she gets orders from eighteen-year-olds. This one is for everybody at once, so it had to be 37 fields long.',
  source: 'https://www.lrt.lt/en/news-in-english/19/2247010/birthday-bands-and-dowry-chests-lithuanian-traditional-arts-and-crafts-making-a-comeback',

  // A weaver finishes her sash and gives the roll a push. It rolls out over the whole country, and then the wind gets hold of it.
  show({ kit, root, sound, sparks, perform }) {
    const land = ground(), PUSH = 6.2, START = 8.4, OUT = 15.4, WIND = 16.2, END = 25, by = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => land.floor(SHOP[0] + 1.6 * Math.cos(i * 0.785), SHOP[1] + 1.6 * Math.sin(i * 0.785)))) + 0.04
    // ---------- the loom ----------
    const shop = kit.live(root, SHOP[0], by, SHOP[1]); shop.scale.setScalar(1.7); kit.disk(shop, '#8fbf5a', 1.25, 0.05, 0, -0.03, 0, 1.22, 32)
    const wood = '#9a6f45'; for (const x of [-0.42, 0.42]) { kit.box(shop, wood, 0.06, 0.8, 0.06, x, 0, -0.3); kit.box(shop, wood, 0.06, 0.4, 0.06, x, 0, 0.3); kit.rod(shop, wood, [x, 0.38, 0.3], [x, 0.38, -0.3], 0.025) } kit.rod(shop, wood, [-0.46, 0.8, -0.3], [0.46, 0.8, -0.3], 0.03); kit.rod(shop, wood, [-0.46, 0.38, 0.3], [0.46, 0.38, 0.3], 0.03); kit.rod(shop, wood, [-0.46, 0.4, -0.3], [0.46, 0.4, -0.3], 0.03)
    for (let i = 0; i < 15; i++) kit.rod(shop, thread(4, i), [-0.21 + i * 0.03, 0.4, 0.3], [-0.21 + i * 0.03, 0.42, -0.3], 0.007)
    const comb = kit.live(shop, 0, 0.4, 0); kit.box(comb, '#c99a68', 0.56, 0.3, 0.03, 0, -0.06, 0); const shuttle = kit.live(shop); kit.ball(shuttle, '#e8d2a0', 0.075, 0, 0, 0, 0.025, 0.03)
    const her = doll(kit, shop, '#fbf6ea', { skirt: '#2f6b4f', hair: '#b9b2a6', scarf: '#ffffff' }); her.position.set(0, 0.1, -0.62); const arms = [-1, 1].map((s) => limb(kit, her, '#fbf6ea', s as 1 | -1))
    // ---------- the sash ----------
    const px = new Uint8Array(COLS * ROWS * 4), c = new T.Color(); for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { c.set(thread(x, y)); const h = c.getHex(T.SRGBColorSpace); px.set([h >> 16, (h >> 8) & 255, h & 255, 255], (y * COLS + x) * 4) }
    const woven = new T.DataTexture(px, COLS, ROWS); woven.colorSpace = T.SRGBColorSpace; woven.needsUpdate = true
    const N = 150, M = 6, cloth = new T.PlaneGeometry(1, 1, N, M), at = cloth.getAttribute('position') as T.BufferAttribute, mesh = new T.Mesh(cloth, new T.MeshStandardMaterial({ map: woven, roughness: 0.95, side: T.DoubleSide })); mesh.frustumCulled = false; mesh.castShadow = true; mesh.userData.keep = mesh.userData.ghost = true; root.add(mesh)
    const up = V(0, Math.cos((LEAN * Math.PI) / 2), -Math.sin((LEAN * Math.PI) / 2)), out = V(0, -up.z, up.y), base = V(X0, 1.7, 4.6)
    const roll = kit.live(root); for (let i = 0; i < ROWS; i++) kit.disk(roll, thread(3, i), 1, HIGH / ROWS, 0, (i / ROWS - 0.5) * HIGH, 0, 1, 24)
    const fringe = Array.from({ length: 30 }, (_, i) => { const g = kit.live(root), end = i % 2; kit.rod(g, thread(2, i >> 1), [0, 0, 0], [end ? 0.9 : -0.9, -0.12 + 0.08 * (i % 3), 0], 0.05); return { g, end, v: ((i >> 1) + 0.5) / 15 } })
    const p = V(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), up), spin = new T.Quaternion(), Y = V(0, 1, 0), LAP = V(SHOP[0], by + 1.1, SHOP[1] + 1.3)
    const lie = (u: number, v: number, t: number, o = p) => { const wind = ramp(t, WIND, WIND + 2) * (1 - 0.5 * ramp(t, END - 3, END - 1)), w = Math.sin(u * 13 - t * 2.6 + v) * (0.12 + 0.6 * wind) * (0.5 + 0.5 * Math.sin(Math.PI * u)); return o.copy(base).setX(X0 + u * LONG).addScaledVector(up, v * HIGH + 0.9 * wind).addScaledVector(out, w) }
    return {
      seconds: END,
      cues: [
        ...beat(0.4, 0.5, 11, (i) => { sound.note(i % 2 ? 50 : 55, { voice: 'wood', dur: 0.06, vol: 0.14 }); sound.hiss({ from: 700, to: 1500, dur: 0.16, vol: 0.05 }) }), [0.4, () => sound.tune('69:1 71:.5 72:1 71:.5 69:1 67:.5 69:1.5 64:1 67:.5 69:1 67:.5 65:1 64:2', { bpm: 130, voice: 'glass', vol: 0.08 })],
        [PUSH, () => { sound.glide(300, 760, { dur: 0.6, vol: 0.07 }); sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.2 }) }], [START, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.28 }); sparks.burst(V(X0, 1.6, 4), { n: 24, colors: ['#e9d7a0', '#8fbd52'], up: 1.6, speed: 1.6, size: 0.1 }) }],
        [START + 0.2, () => sound.tune('57:.5 64:.5 69:.5 71:.5 72:.5 71:.5 69:.5 64:.5 57:.5 65:.5 69:.5 72:.5 74:.5 72:.5 69:.5 65:.5 60:.5 67:.5 72:.5 74:.5 76:.5 74:.5 72:.5 67:.5 62:.5 67:.5 71:.5 74:.5 79:.5 76:.5', { bpm: 142, voice: 'wood', vol: 0.13 })], [START, () => sound.hiss({ from: 200, to: 420, dur: 6.6, vol: 0.06 })],
        [OUT, () => { sound.note(45, { voice: 'wood', dur: 0.3, vol: 0.24 }); sound.hiss({ from: 1600, to: 400, dur: 0.7, vol: 0.1 }) }], [WIND + 0.8, () => { perform(); sound.tune('76:1 79:.5 81:1.5 79:.5 76:1 74:.5 72:1 74:.5 76:3', { bpm: 128, voice: 'brass', vol: 0.07 }) }], chord(sound, WIND + 0.8, [45, 57, 64, 69, 72], { dur: 2.6 }), chord(sound, WIND + 3.4, [48, 55, 60, 64, 67], { dur: 4 }),
      ],
      shots: [
        { at: 0, turn: 22, pitch: 26, near: 0.1, target: [SHOP[0], by + 0.8, SHOP[1]] }, { at: PUSH - 0.3, turn: -8, pitch: 22, near: 0.12, target: [SHOP[0], by + 0.8, SHOP[1]] }, { at: PUSH + 0.7, turn: -4, pitch: 34, near: 0.7, target: [-3, 2.5, 9] }, { at: START + 0.4, turn: -4, pitch: 34, near: 0.6, target: [-9, 1.5, 6] },
        { at: OUT - 0.6, turn: 3, pitch: 38, near: 0.72, target: [3, 1, 3] }, { at: WIND + 0.6, turn: 0, pitch: 36, near: 0.84, target: [0, 1.4, 2] }, { at: END, turn: 4, pitch: 32, near: 0.88, target: [0, 1.4, 1.4] },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.4 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const busy = hold(t, 0.1, 0.4, PUSH - 1.1, PUSH - 0.8), beatOf = t * Math.PI * 2; comb.position.z = 0.06 + 0.13 * Math.max(0, Math.sin(beatOf * 2)) * busy; shuttle.position.set(0.36 * Math.sin(beatOf), 0.47, 0.12)
        arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.15 - 0.25 * Math.sin(beatOf * 2) * busy - 0.5 * hold(t, PUSH - 0.4, PUSH - 0.1, PUSH + 0.3, PUSH + 1), 0, s * 0.35 * Math.sin(beatOf + i) * busy) }); her.rotation.x = 0.08 + 0.05 * Math.sin(beatOf * 2) * busy
        // First a small roll in front of the loom, which grows as she weaves; then a big one that lands in the far west.
        const k = ramp(t, START, OUT), u = part(k, 0, 1), jump = part(t, PUSH, START), made = part(t, 0.4, PUSH - 1), r = t < START ? lerp(0.16 + 0.2 * made, 1.45, jump) : Math.sqrt(lerp(1.45 ** 2, 0.02, u))
        roll.visible = t < OUT + 0.1; spin.setFromAxisAngle(Y, -(t < START ? jump * 9 : 9 + u * 26))
        if (t < START) { lie(0, 0.5, t); p.addScaledVector(out, r); p.lerpVectors(LAP, p.clone(), jump); p.y += 7 * hop(jump, 0, 1); roll.quaternion.identity().slerp(q, ramp(jump, 0.2, 1)); if (jump < 1) roll.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), (1 - ramp(jump, 0, 0.6)) * Math.PI / 2)); roll.scale.set(r, lerp(0.12, 1, jump), r) } else { lie(u, 0.5, t); p.addScaledVector(out, r * 0.95); roll.quaternion.copy(q); roll.scale.set(r, 1, r) }
        roll.quaternion.multiply(spin); roll.position.copy(p)
        mesh.visible = t > START && u > 0.004; const fade = 1 - ramp(t, END - 0.8, END)
        if (mesh.visible) { const uv = cloth.getAttribute('uv') as T.BufferAttribute; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * u, n = j * (N + 1) + i, v = 0.5 + (j / M - 0.5) * Math.max(0.01, fade); lie(a, v, t); at.setXYZ(n, p.x, p.y, p.z); uv.setXY(n, a, j / M) } at.needsUpdate = uv.needsUpdate = true; cloth.computeVertexNormals() }
        for (const { g, end, v } of fringe) { const on = end ? pop(part(t, OUT, OUT + 0.4)) : pop(part(t, START + 0.3, START + 0.7)); g.visible = on > 0.01 && fade > 0.05; lie(end, v, t, g.position); g.scale.setScalar(Math.max(0.01, on * fade)); g.rotation.set(0, 0.2 * Math.sin(t * 5 + v * 9), 0.12 * Math.sin(t * 6 + v * 14)) }
      },
    }
  },
})
