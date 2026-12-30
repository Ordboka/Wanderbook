import * as T from 'three'
import { TAU, dice, hold, hop, lerp, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, air, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../sweden/shared'
import { ground } from '../ground'

export const title = 'A straw garden over the cradle'
const HOME = [3.4, 17.4]
type Bit = { a: T.Vector3; b: T.Vector3; go: number; word: number }

export default defineFinale({
  text: 'A “sodas”, a garden, is made of nothing but straw, usually rye. It hangs over the table at a wedding, and over the cradle to wish a new child happiness. It weighs so little that somebody only has to breathe, and it turns.',
  source: 'https://ich.unesco.org/en/RL/sodai-straw-garden-making-in-lithuania-01987',

  // A child is falling asleep. Straws come drifting in from the fields and put themselves together over the cradle, and the last of them are the name. Then the mother blows. Nobody is loud in this one.
  show(stage) {
    const { kit, root, sound, sky } = stage, land = ground(), by = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => land.floor(HOME[0] + 1.6 * Math.cos(i * 0.785), HOME[1] + 1.6 * Math.sin(i * 0.785)))) + 0.04, COME = 4.2, WORD = 13.2, WRITTEN = 18.6, BLOW = 20, END = 28
    // ---------- the room, as far as there is one ----------
    const nest = kit.live(root, HOME[0], by, HOME[1]); nest.scale.setScalar(1.8); kit.disk(nest, '#6f9f4c', 1.15, 0.05, 0, -0.03, 0, 1.12, 32); kit.disk(nest, '#b3202c', 0.7, 0.012, 0, 0.018, 0.05, 0.7, 28); kit.disk(nest, '#fbf1d8', 0.6, 0.012, 0, 0.022, 0.05, 0.6, 28); kit.disk(nest, '#0b6b45', 0.55, 0.012, 0, 0.026, 0.05, 0.55, 28)
    const crib = kit.live(nest, -0.12, 0.05, 0.1), wood = '#a8703f'; for (const x of [-0.27, 0.27]) { for (let i = 0; i < 8; i++) { const a = Math.PI * (1 + i / 8), b = Math.PI * (1 + (i + 1) / 8); kit.rod(crib, wood, [x, 0.24 + 0.24 * Math.sin(a), 0.24 * Math.cos(a)], [x, 0.24 + 0.24 * Math.sin(b), 0.24 * Math.cos(b)], 0.018) } } kit.box(crib, wood, 0.6, 0.03, 0.3, 0, 0.06, 0); for (const z of [-0.15, 0.15]) kit.box(crib, '#b98a58', 0.6, 0.14, 0.02, 0, 0.09, z); for (const x of [-0.3, 0.3]) kit.box(crib, '#b98a58', 0.02, 0.2, 0.32, x, 0.08, 0)
    kit.ball(crib, '#fbf6ea', 0.13, -0.18, 0.15, 0, 0.05, 0.12); kit.ball(crib, '#f3c9a6', 0.07, -0.17, 0.21, 0); for (const z of [-0.028, 0.028]) kit.box(crib, '#5b4636', 0.016, 0.006, 0.02, -0.16, 0.272, z); const quilt = kit.live(crib, 0.07, 0.17, 0); kit.ball(quilt, '#3f78b5', 0.21, 0, 0, 0, 0.075, 0.13); for (let i = 0; i < 5; i++) kit.ball(quilt, '#fbf1d8', 0.017, -0.12 + i * 0.06, 0.066 - 0.012 * Math.abs(i - 2), 0.02 * (i % 2 ? 1 : -1), 0.01)
    const her = doll(kit, nest, '#fbf6ea', { skirt: '#8a3340', hair: '#c99a5a' }); her.position.set(0.52, 0.04, 0.05); her.rotation.y = -1.25; const hand = limb(kit, her, '#fbf6ea', 1); limb(kit, her, '#fbf6ea', -1).rotation.x = -0.3
    kit.halo(nest, '#ffcf8a', 3.2, 0, 0.7, 0.2, { strength: 0.5, always: true })
    // ---------- the garden: an eight-sided thing made of twelve straws, with smaller ones hanging from all its corners ----------
    const garden: Bit[] = [], gem = (x: number, y: number, z: number, r: number, go: number, tall = 1.15) => { const top = V(x, y, z), bottom = V(x, y - 2 * r * tall, z), ring = [0, 1, 2, 3].map((i) => V(x + r * Math.cos((i / 4) * TAU), y - r * tall, z + r * Math.sin((i / 4) * TAU))); ring.forEach((c, i) => { for (const [a, b] of [[top, c], [c, ring[(i + 1) % 4]], [c, bottom]]) garden.push({ a, b, go: go + dice(garden.length, 3) * 1.6, word: -1 }) }); return { ring, bottom } }
    const big = gem(0, 1.15, 0, 1, COME); gem(0, 0.62, 0, 0.42, COME + 3); big.ring.forEach((c, i) => { const q = gem(c.x, c.y - 0.12, c.z, 0.3, COME + 4 + i * 0.35); gem(c.x, q.bottom.y - 0.08, c.z, 0.13, COME + 6.4 + i * 0.25) }); gem(0, big.bottom.y - 0.1, 0, 0.3, COME + 5.6); gem(0, 1.75, 0, 0.26, COME + 7.6)
    const name = air(stage, 'LIETUVA'), letters: Bit[] = name.strokes.flatMap((s) => { const n = Math.max(1, Math.round(s.long / 0.24)); return Array.from({ length: n }, (_, i) => { const a = s.at(i / n), b = s.at((i + 1) / n); return { a: V(a.x, a.y), b: V(b.x, b.y), go: WORD + s.letter * 0.5 + i * 0.05, word: s.letter } }) }), bits = [...garden, ...letters]
    const straw = crowd(root, mould((g) => { kit.mesh(g, new T.CylinderGeometry(1, 1, 1, 6).rotateZ(-Math.PI / 2), '#f0d078') }), bits.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: '#c08a2c', emissiveIntensity: 0.42 })); straw.mesh.castShadow = true; bits.forEach((_, i) => straw.tint(i, ['#ffffff', '#fff0c8', '#f6dfa6'][i % 3]))
    const cord = kit.live(root); kit.disk(cord, '#fbf1d8', 0.012, 1, 0, 0, 0, 0.012, 6)
    const fields = bits.map((_, i) => { const [x, z] = land.at(54.3 + 1.7 * dice(i, 5), 22.3 + 3.1 * dice(i, 6)); return V(x, land.floor(x, z) + 0.2, z) }), motes = Array.from({ length: 26 }, () => { const o = kit.live(root); kit.ball(o, kit.lit('#fff0c0'), 0.07); return o })
    const X = V(1, 0, 0), Y = V(0, 1, 0), a = V(), b = V(), mid = V(), dir = V(), size = V(), q = new T.Quaternion(), r = new T.Quaternion(), hang = V()
    const LULLABY = '69:1.5 72:.5 71:1 69:1 67:1 64:2 65:1.5 69:.5 67:1 65:1 64:3', tick = (at: number, i: number): Cue => [at, () => sound.note([81, 84, 88, 91, 93, 96][i % 6], { voice: 'glass', dur: 0.5, vol: 0.022 })]
    return {
      seconds: END,
      cues: [[0.5, () => sound.tune(LULLABY, { bpm: 104, voice: 'glass', vol: 0.09 })], [9, () => sound.tune(LULLABY, { bpm: 104, voice: 'bell', vol: 0.06 })], ...[[0.5, 45], [3.5, 41], [6.5, 48], [9, 45], [12, 41], [15, 48]].map(([at, n]) => chord(sound, at, [n, n + 7, n + 12], { dur: 2.8, vol: 0.022 })), ...bits.map((s, i) => tick(s.go + 1.6, i)).filter((_, i) => i % 5 === 0),
        [BLOW, () => sound.hiss({ from: 900, to: 500, dur: 1.6, vol: 0.09 })], [BLOW + 1, () => sound.tune('81:.33 84:.33 88:.33 93:.33 91:.33 88:.33 84:.33 86:.33 89:.33 93:.33 91:.33 88:1 81:.33 84:.33 88:.33 93:2', { bpm: 116, voice: 'glass', vol: 0.05 })], chord(sound, BLOW + 1, [41, 53, 60, 65, 69], { dur: 3, vol: 0.03 }), chord(sound, BLOW + 4, [45, 52, 57, 60, 64], { dur: 3.6, vol: 0.03 })],
      shots: [{ at: 0, turn: 10, pitch: 30, near: 0.1, target: [HOME[0], by + 0.6, HOME[1]] }, { at: COME, turn: 0, pitch: 24, near: 0.12, target: [HOME[0], by + 0.7, HOME[1]] }, { at: COME + 3.4, turn: 0, pitch: 14, near: 1.05 }, { at: WORD, turn: 0, pitch: 12, near: 1.14 }, { at: WRITTEN + 0.8, turn: 0, pitch: 12, near: 1.12 }, { at: END, turn: 0, pitch: 12, near: 1.1 }],
      light: (t) => ({ night: 0.86 * hold(t, 0, 1.2, END - 1.4, END), sky: ['#141a3a', '#5b4a63'], sun: '#ffd9a0', much: 0.5 * hold(t, 0, 1.2, END - 1.4, END) }),
      play(t) {
        crib.rotation.x = 0.13 * Math.sin(t * 1.9) * (1 - ramp(t, 17, 20)); hand.rotation.x = -1.0 - 0.16 * Math.sin(t * 1.9) * (1 - ramp(t, 17, 20)); quilt.scale.y = 1 + 0.08 * Math.sin(t * 1.6); her.rotation.x = -0.12 * hold(t, BLOW - 0.7, BLOW - 0.3, BLOW + 1, BLOW + 1.6)
        name.lay(0.0, 0.21); const G = Math.min(3.3, name.size * 0.72); name.put(0, 0.62, 0, hang); hang.y += 2 * G; const blown = ramp(t, BLOW + 0.4, BLOW + 2.4), calm = 1 - 0.7 * ramp(t, BLOW + 4, END), turn = 0.22 * t + 2.9 * ramp(t, BLOW + 0.4, BLOW + 6), swing = 0.05 * Math.sin(t * 1.1) + 0.1 * blown * calm * Math.sin(t * 1.7), away = 1 - ramp(t, END - 0.7, END - 0.05)
        cord.visible = t > COME + 1 && away > 0.05; cord.position.copy(hang); cord.position.y += 1.7 * G; cord.scale.set(4, 14, 4); r.setFromAxisAngle(Y, turn).premultiply(q.setFromAxisAngle(V(0, 0, 1), swing))
        bits.forEach((s, i) => {
          const k = ramp(t, s.go, s.go + 2.2), thick = s.word < 0 ? 0.03 * G : 0.036 * name.size
          if (s.word < 0) { a.copy(s.a).multiplyScalar(G).applyQuaternion(r).add(hang); b.copy(s.b).multiplyScalar(G).applyQuaternion(r).add(hang) } else { const w = 0.05 * Math.sin(t * 1.3 + s.word) + 0.3 * blown * calm * Math.sin(t * 2 + s.word * 0.8); name.put(s.a.x, s.a.y, w * (1.3 - s.a.y) * 0.5, a); name.put(s.b.x, s.b.y, w * (1.3 - s.b.y) * 0.5, b) }
          mid.addVectors(a, b).multiplyScalar(0.5); dir.subVectors(b, a); const long = dir.length(); q.setFromUnitVectors(X, dir.normalize())
          // From the field it goes up like something the wind has found, turning over slowly.
          if (k < 1) { mid.lerpVectors(fields[i], mid, k); mid.x += 2.2 * Math.sin(k * 5 + i) * (1 - k) * k * 2; mid.y += 2.4 * hop(k, 0, 1); q.multiply(new T.Quaternion().setFromEuler(new T.Euler((1 - k) * 5 * (dice(i, 1) - 0.5), 0, (1 - k) * 8 * (dice(i, 2) - 0.5)))) }
          const seen = ramp(t, s.go - 0.3, s.go + 0.2) * away; straw.put(i, mid, q, size.set(Math.max(1e-3, lerp(0.5, long * 0.97, k) * seen), Math.max(1e-3, thick * seen), Math.max(1e-3, thick * seen)))
        })
        straw.send(); motes.forEach((o, i) => { const k = (t * 0.05 + dice(i)) % 1; o.position.copy(sky(dice(i, 1) * 2 - 1, 0.05 + k)); o.position.x += 0.6 * Math.sin(t * 0.6 + i); o.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI) * hold(t, 6, 9, END - 1.5, END - 0.3))) })
      },
    }
  },
})
