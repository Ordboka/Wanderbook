import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../sweden/shared'
import { ground } from '../ground'
import { hush, name, repaint } from '../stage'

export const title = 'A straw garden over the cradle'
type Bit = { a: T.Vector3; b: T.Vector3; go: number; word: number }

export default defineFinale({
  text: 'A “sodas”, a garden, is made of nothing but straw, usually rye. It hangs over the table at a wedding, and over the cradle to wish a new child happiness. It weighs so little that somebody only has to breathe, and it turns.',
  source: 'https://ich.unesco.org/en/RL/sodai-straw-garden-making-in-lithuania-01987',

  // A cradle hangs in the old oak at Stelmužė. Straws come drifting in from the fields and put themselves together over it. The mother blows, to make it turn, and her breath does not stop there: it goes out over the whole country, the rye ripens and bends, and the straw it finds lies down as the name. The windows go dark, she falls asleep, and somebody else is wide awake.
  show(stage) {
    const { kit, root, sound } = stage, land = ground(), oak = land.spot('oak'), COME = 1.6, BLOW = 7, WORD = 9.6, WRITTEN = 16.4, DARK = 17.4, SLEEP = 20.2, END = 25.5
    hush(stage); const word = name(stage), S = word.size
    // ---------- the night, and a breath that crosses the country ----------
    const front = { value: -9 }, u = repaint(stage, 'straw', { front }, { map: `float d=distance(w.xz,vec2(${oak.x.toFixed(2)},${oak.z.toFixed(2)})),ripe=smoothstep(0.,3.,front-d-1.5*n),crest=exp(-pow((front-d-1.-1.2*n)/1.5,2.));
      if(kind==0.&&max(was.r,was.g)-was.b>.16){vec3 rye=vec3(.80,.50,.10)*(.8+.2*sin(w.x*9.+w.z*3.+clock*2.4)*nn(w.xz*2.));c=mix(c,rye,ripe*.85);glow+=vec3(.55,.33,.08)*crest*.55;}else if(kind==1.||kind==2.)glow+=vec3(.25,.22,.10)*crest*.3;` }, (x, z) => (word.blocks(x, z, 0.42) ? WORD - 1 + dice(x, z) : -1))

    // ---------- under the oak ----------
    const nest = kit.live(root, oak.x, oak.y, oak.z), HANG = V(-0.5, 0.7, 0.36), crib = kit.live(nest, HANG.x, HANG.y, HANG.z), low = -0.46, wood = '#a8703f'
    kit.rod(nest, '#7a6248', [-0.42, 0.66, -0.02], [-0.52, 0.71, 0.46], 0.028)
    for (const x of [-0.13, 0.13]) for (const z of [-0.06, 0.06]) kit.rod(crib, '#d9c9a0', [x * 0.35, 0, 0], [x, low + 0.11, z], 0.005)
    kit.box(crib, wood, 0.3, 0.02, 0.15, 0, low, 0); for (const z of [-0.075, 0.075]) kit.box(crib, '#b98a58', 0.3, 0.09, 0.012, 0, low, z); for (const x of [-0.15, 0.15]) kit.box(crib, '#b98a58', 0.012, 0.12, 0.16, x, low, 0)
    kit.ball(crib, '#fbf6ea', 0.065, -0.09, low + 0.06, 0, 0.03, 0.06); const baby = kit.live(crib, -0.085, low + 0.1, 0); kit.ball(baby, '#f3c9a6', 0.042); kit.ball(baby, '#c99a5a', 0.02, -0.03, 0.022, 0, 0.012); const shut = kit.live(baby), open = kit.live(baby); for (const z of [-0.017, 0.017]) { kit.box(shut, '#5b4636', 0.004, 0.003, 0.012, 0.024, 0.031, z); kit.ball(open, '#ffffff', 0.011, 0.02, 0.031, z); kit.ball(open, '#22303f', 0.0065, 0.027, 0.036, z) }
    const quilt = kit.live(crib, 0.035, low + 0.08, 0); kit.ball(quilt, '#3f78b5', 0.105, 0, 0, 0, 0.038, 0.064); for (let i = 0; i < 5; i++) kit.ball(quilt, '#fbf1d8', 0.009, -0.06 + i * 0.03, 0.034 - 0.006 * Math.abs(i - 2), 0.01 * (i % 2 ? 1 : -1), 0.005)
    const her = doll(kit, nest, '#fbf6ea', { skirt: '#8a3340', hair: '#c99a5a' }); her.scale.setScalar(0.62); her.position.set(-0.16, 0.02, 0.62); const hand = limb(kit, her, '#fbf6ea', -1); limb(kit, her, '#fbf6ea', 1).rotation.x = -0.3
    kit.halo(nest, '#ffcf8a', 2.2, -0.35, 0.4, 0.5, { strength: 0.55, always: true })

    // ---------- the garden: an eight-sided thing made of twelve straws, with smaller ones hanging from all its corners ----------
    const garden: Bit[] = [], G = 0.085, gem = (x: number, y: number, z: number, r: number, go: number, tall = 1.1) => { const top = V(x, y, z), bottom = V(x, y - 2 * r * tall, z), ring = [0, 1, 2, 3].map((i) => V(x + r * Math.cos((i / 4) * TAU), y - r * tall, z + r * Math.sin((i / 4) * TAU))); ring.forEach((c, i) => { for (const [a, b] of [[top, c], [c, ring[(i + 1) % 4]], [c, bottom]]) garden.push({ a, b, go: go + dice(garden.length, 3) * 1.2, word: -1 }) }); return { ring, bottom } }
    const big = gem(0, 0, 0, 1, COME); gem(0, -0.55, 0, 0.42, COME + 1.2); big.ring.forEach((c, i) => gem(c.x, c.y - 0.12, c.z, 0.3, COME + 1.7 + i * 0.2)); gem(0, big.bottom.y - 0.1, 0, 0.28, COME + 2.4)
    // The letters are straws on the ground, in bundles of three, laid down from the left.
    const letters: Bit[] = word.strokes.flatMap((s) => { const n = Math.max(1, Math.round(s.long / 0.2)); return Array.from({ length: n * 3 }, (_, j) => { const i = Math.floor(j / 3), side = (j % 3) - 1, a = s.at(i / n), b = s.at((i + 1) / n), w = s.way((i + 0.5) / n), o = side * 0.036, over = 0.02; return { a: V(a.x - w.y * o - w.x * over, a.y + w.x * o - w.y * over), b: V(b.x - w.y * o + w.x * over, b.y + w.x * o + w.y * over), go: WORD + s.letter * 0.62 + (i / n) * 0.5 + 0.1 * dice(j, s.letter), word: s.letter } }) }), bits = [...garden, ...letters]
    const straw = crowd(root, mould((g) => { kit.mesh(g, new T.CylinderGeometry(1, 1, 1, 6).rotateZ(-Math.PI / 2), '#f0d078') }), bits.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: '#d9a03c', emissiveIntensity: 0.6 })); straw.mesh.castShadow = true; bits.forEach((_, i) => straw.tint(i, ['#ffffff', '#fff0c8', '#f6dfa6'][i % 3]))
    // What becomes the garden lies close by, and what becomes a letter lies where the breath finds it, a little to the east.
    const from = bits.map((s, i) => { if (s.word < 0) { const a = 0.6 + 2.6 * dice(i, 5), r = 1.6 + 2.2 * dice(i, 6), x = oak.x - 0.5 + Math.cos(a) * r, z = oak.z + Math.sin(a) * r; return V(x, land.floor(x, z) + 0.05, z) } const p = word.put(s.a.x, s.a.y); p.x += 2 + 3 * dice(i, 5); p.z += 2.4 * (dice(i, 6) - 0.5); return p.setY(land.floor(p.x, p.z) + 0.05) })
    const X = V(1, 0, 0), a = V(), b = V(), mid = V(), dir = V(), size = V(), q = new T.Quaternion(), r = new T.Quaternion(), tumble = new T.Quaternion(), euler = new T.Euler(), hang = V()
    const LULLABY = '69:1.5 72:.5 71:1 69:1 67:1 64:2 65:1.5 69:.5 67:1 65:1 64:3', tick = (at: number, i: number): Cue => [at, () => sound.note([81, 84, 88, 91, 93, 96][i % 6], { voice: 'glass', dur: 0.5, vol: 0.022 })]
    const near = { turn: -4, pitch: 17, near: 0.034, target: [oak.x - 0.4, oak.y + 0.38, oak.z + 0.4] as [number, number, number] }
    return {
      seconds: END,
      cues: [[0.4, () => sound.tune(LULLABY, { bpm: 124, voice: 'glass', vol: 0.09 })], [WORD, () => sound.tune(LULLABY, { bpm: 112, voice: 'bell', vol: 0.06 })], ...[[0.4, 45], [3.2, 41], [6, 48], [WORD, 45], [WORD + 2.8, 41], [WORD + 5.6, 48]].map(([at, n]) => chord(sound, at, [n, n + 7, n + 12], { dur: 2.8, vol: 0.022 })), ...bits.map((s, i) => tick(s.go + 1.3, i)).filter((_, i) => i % 7 === 0),
        [BLOW, () => sound.hiss({ from: 900, to: 500, dur: 1.4, vol: 0.09 })], [BLOW + 0.9, () => sound.hiss({ from: 260, to: 620, dur: 5.5, vol: 0.06 })], [DARK, () => sound.tune('81:.5 76:.5 72:.5 69:2', { bpm: 96, voice: 'glass', vol: 0.05 })], chord(sound, DARK, [41, 53, 60, 65, 69], { dur: 3, vol: 0.03 }),
        [SLEEP + 1.4, () => sound.tune('88:.33 93:1', { bpm: 116, voice: 'glass', vol: 0.06 })], [SLEEP + 2.6, () => sound.tune('76:.5 74:.5 72:.5 69:2', { bpm: 104, voice: 'glass', vol: 0.06 })], chord(sound, SLEEP + 2.6, [45, 52, 57, 61, 64], { dur: 2.6, vol: 0.03 })],
      shots: [{ ...near, near: 0.075, at: 0 }, { ...near, at: COME + 1.4 }, { ...near, at: BLOW + 0.4 }, { at: BLOW + 2, turn: 2, pitch: 36, near: 0.5, target: [6, 0, -4.5] }, { at: WORD + 1, turn: 0, pitch: 45, near: 0.58, target: [-2.4, 0, -3] }, { at: DARK + 1.4, turn: 0, pitch: 46, near: 0.65, target: [-3.1, 0, -2.6] }, { ...near, at: SLEEP + 0.5 }, { ...near, near: 0.024, target: [oak.x - 0.44, oak.y + 0.36, oak.z + 0.4], at: SLEEP + 2.4 }, { ...near, near: 0.022, target: [oak.x - 0.44, oak.y + 0.36, oak.z + 0.4], at: END }],
      light: (t) => ({ night: 0.72 * hold(t, 0, 0.8, END - 0.8, END) + 0.12 * hold(t, DARK, DARK + 1.5, END - 0.8, END), sky: ['#1c2550', '#7a5f6b'], sun: '#ffd9a0', much: 0.5 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        u.clock.value = t; u.lamps.value = 1 - 0.96 * ramp(t, DARK, DARK + 2); u.sway.value = 0.16 * Math.sin(t * 2.6) * hold(t, BLOW + 0.6, BLOW + 2, WRITTEN, WRITTEN + 3); front.value = t < BLOW + 0.5 ? -9 : 44 * part(t, BLOW + 0.5, WORD + 4.4) ** 0.9
        // She rocks it until she nods off. The one in the cradle has been waiting for that.
        const up = 1 - ramp(t, SLEEP - 1.5, SLEEP - 0.5), rock = 0.1 * Math.sin(t * 2.1) * (0.25 + 0.75 * up), wake = t > SLEEP + 1.4; crib.rotation.x = rock; hand.rotation.set(-1.1 * up - 0.3 - 1.4 * rock, 0, 0); her.rotation.set(0.16 * hold(t, BLOW - 0.6, BLOW - 0.15, BLOW + 0.5, BLOW + 1.2) + 0.32 * (1 - up) + 0.025 * Math.sin(t * 1.7) * (1 - up), -1.35, 0, 'YXZ'); quilt.scale.y = 1 + 0.08 * Math.sin(t * 1.6); shut.visible = !wake; open.visible = wake; baby.rotation.y = wake ? 0.25 * Math.sin(t * 1.3) : 0
        hang.set(oak.x + HANG.x, oak.y + HANG.y - 0.03, oak.z + HANG.z); const blown = ramp(t, BLOW + 0.2, BLOW + 0.9), away = 1 - ramp(t, END - 0.4, END - 0.02); r.setFromAxisAngle(V(0, 1, 0), 0.3 * t + 5 * blown * (1 - Math.exp(-(t - BLOW) * 0.35)))
        bits.forEach((s, i) => {
          const k = ramp(t, s.go, s.go + (s.word < 0 ? 1.8 : 1.5)), thick = s.word < 0 ? 0.0035 : 0.017 * S
          if (s.word < 0) { a.copy(s.a).multiplyScalar(G).applyQuaternion(r).add(hang); b.copy(s.b).multiplyScalar(G).applyQuaternion(r).add(hang) } else { word.put(s.a.x, s.a.y, 0.022, a); word.put(s.b.x, s.b.y, 0.022, b) }
          mid.addVectors(a, b).multiplyScalar(0.5); dir.subVectors(b, a); const long = dir.length(); q.setFromUnitVectors(X, dir.normalize())
          // From the field it goes up like something the wind has found, turning over slowly.
          if (k < 1) { mid.lerpVectors(from[i], mid, k); mid.y += (s.word < 0 ? 0.5 : 0.9 + 0.6 * dice(i, 4)) * hop(k, 0, 1); q.multiply(tumble.setFromEuler(euler.set((1 - k) * 5 * (dice(i, 1) - 0.5), 0, (1 - k) * 8 * (dice(i, 2) - 0.5)))) }
          const seen = ramp(t, s.go - 0.2, s.go + 0.15) * away; straw.put(i, mid, q, size.set(Math.max(1e-3, lerp(s.word < 0 ? 0.09 : 0.6, long, k) * seen), Math.max(1e-3, thick * seen), Math.max(1e-3, thick * seen)))
        })
        straw.send()
      },
    }
  },
})
