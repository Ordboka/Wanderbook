import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { NAME, clear, heading, shelf, toss } from '../stage'

export const title = 'Who made a ski jump of the cheese?'
const FIELD: [number, number] = [-8.2, 15.6], LEVEL = 1.98, LONG = 3.6, WIDE = 0.74, TALL = 2.05, N = 28

export default defineFinale({
  text: 'The cheese slicer was invented by Thor Bjørklund, a carpenter from Fåberg at Lillehammer. It annoyed him how hard it is to cut cheese neatly with a knife, so in 1925 he patented something that works like his plane. His company has since made over 50 million.',
  source: 'https://no.wikipedia.org/wiki/Ostehøvel',

  // A carpenter planes twelve slices off a brown cheese, and they roll away and lie down as the name. What is left has exactly the shape of a ski jump, and somebody has seen that.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; clear(stage)
    const GO = 1.5, FLY = 0.75, SEEN = 13, SLIDE = 14.3, LIP = 15.25, LAND = 16.6, END = 19.4
    const cloth = shelf(root, ['#dfe6e8', '#e8edee', '#d7dfe2'], () => LEVEL, { at: FIELD, wide: 15.6, deep: 7.4, bank: 1.2 }), y0 = LEVEL + 0.02
    // A checked tablecloth.
    const cloths = kit.live(root); for (let i = 0; i < 16; i++) kit.area(cloths, '#c3d3df', [[-0.12, -3.62], [0.12, -3.62], [0.12, 3.62], [-0.12, 3.62]].map(([a, b]): [number, number] => { const x = -6.75 + i * 0.9; return [FIELD[0] + x + a, FIELD[1] + b * (Math.abs(x) > 6 ? 0.86 : 1)] }), { y: LEVEL - 0.002, h: 0.006, soft: false }); for (let i = 0; i < 8; i++) kit.area(cloths, '#b9ccda', [[-7.7, -0.12], [7.7, -0.12], [7.7, 0.12], [-7.7, 0.12]].map(([a, b]): [number, number] => { const z = -3.15 + i * 0.9; return [FIELD[0] + a * (Math.abs(z) > 3 ? 0.8 : Math.abs(z) > 2 ? 0.94 : 0.985), FIELD[1] + z + b] }), { y: LEVEL + 0.001, h: 0.007, soft: false })
    const name = onLand(stage, NAME, () => y0, { at: [FIELD[0], FIELD[1] + 1.75], wide: 13.4 }), put = (x: number, y: number, z: number) => name.put(x, y, z)

    // ---------- the cheese, on its board ----------
    const X0 = -13.9, Z = 13.75, BOARD = y0 + 0.09, shop = kit.live(root); kit.box(shop, '#c99a62', LONG + 0.7, 0.09, WIDE + 0.55, X0 + LONG / 2, y0, Z); kit.box(shop, '#c99a62', 0.5, 0.09, 0.24, X0 - 0.55, y0, Z)
    /** How high it is at `u` from the back to the front, after a part `k` of the slices. In the end it is a hill to jump from. */
    const hill = (u: number) => u < 0.74 ? 0.5 + 1.5 * (1 - u / 0.74) ** 1.7 : 0.5 + 0.1 * ((u - 0.74) / 0.26) ** 1.5, top = (u: number, k: number) => lerp(TALL, hill(Math.min(1, Math.max(0, u))), k)
    const pos = new Float32Array(N * 4 * 18), hue = new Float32Array(N * 4 * 18), g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('color', new T.BufferAttribute(hue, 3)), ends = [0, 1]
    const crust = new T.Color('#b98248'), cut = new T.Color('#d3a066'), wheel = kit.live(root); { const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData.keep = true; m.frustumCulled = false; wheel.add(m) }
    const carve = (k: number) => {
      let n = 0; const quad = (a: number[], b: number[], c: number[], d: number[], tone: T.Color) => { for (const v of [a, b, c, b, d, c]) { pos.set(v, n); tone.toArray(hue, n); n += 3 } }, h = WIDE / 2
      for (let i = 0; i < N; i++) { const [u, v] = [i / N, (i + 1) / N], [a, b] = [X0 + u * LONG, X0 + v * LONG], [p, q] = [BOARD + top(u, k), BOARD + top(v, k)]; quad([a, p, Z - h], [a, p, Z + h], [b, q, Z - h], [b, q, Z + h], cut); for (const s of [-1, 1]) quad([a, BOARD, Z + s * h], [b, BOARD, Z + s * h], [a, p, Z + s * h], [b, q, Z + s * h], crust) }
      for (const e of ends) { const x = X0 + e * LONG, p = BOARD + top(e, k); quad([x, BOARD, Z - h], [x, BOARD, Z + h], [x, p, Z - h], [x, p, Z + h], crust) }
      g.setDrawRange(0, n / 3); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals()
    }

    // ---------- the slicer and its inventor ----------
    const tool = kit.live(root), steel = '#c9d2d8'; kit.cut(tool, steel, [[-0.42, -0.3], [0.22, -0.2], [0.34, -0.06], [0.34, 0.06], [0.22, 0.2], [-0.42, 0.3]], 0.025, 0, 0.03, 0).rotation.x = -Math.PI / 2; kit.box(tool, '#5d666d', 0.05, 0.012, 0.44, -0.18, 0.042, 0); kit.box(tool, '#eef3f5', 0.03, 0.05, 0.46, -0.14, 0.03, 0).rotation.z = 0.5
    kit.rod(tool, steel, [0.3, 0.04, 0], [0.62, 0.2, 0], 0.03); kit.rod(tool, '#8a5a34', [0.6, 0.19, 0], [1.2, 0.36, 0], 0.062); kit.ball(tool, '#8a5a34', 0.066, 1.2, 0.36, 0)
    const man = doll(kit, tool, '#3f6694', { trousers: '#3a3f4c', hat: '#6b5a44', hair: '#a98a5a' }), hands = [-1, 1].map((s) => limb(kit, man, '#3f6694', s)); man.scale.setScalar(1.4); man.position.set(0.12, 0.04, 0); man.rotation.y = Math.PI / 2; kit.box(man, '#e9dcc0', 0.14, 0.2, 0.02, 0, 0.12, 0.1)

    // ---------- twelve slices ----------
    const S = name.strokes, half = 0.082, size = name.size, skin = new T.MeshStandardMaterial({ color: '#a5622c', roughness: 0.5, side: T.DoubleSide }), strips = S.map((s) => band(root, [s], [0], skin, { half, z: 0.022, put }))
    // A slice rolled up: a spiral, with its axis along z.
    const roll = (() => { const p: number[] = [], ix: number[] = [], M = 64; for (let i = 0; i <= M; i++) { const a = (i / M) * TAU * 3, r = 0.3 + 0.7 * (i / M); for (const z of [-1, 1]) p.push(Math.cos(a) * r, Math.sin(a) * r, z); if (i < M) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } const o = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)).setIndex(ix); o.computeVertexNormals(); const c = new Float32Array(p.length); for (let i = 0; i < c.length; i += 3) new T.Color(i % 6 ? '#cf955a' : '#a5622c').toArray(c, i); return o.setAttribute('color', new T.BufferAttribute(c, 3)) })()
    const rolls = crowd(root, roll, S.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide })); rolls.mesh.castShadow = true
    let at = GO; const cuts = S.map((s, i) => { const long = lerp(0.86, 0.62, i / 11), from = at; at += long; const off = from + long * 0.62, down = off + FLY, flat = down + 0.35 + s.long * 0.34, a = s.at(0); return { from, off, down, flat, long, start: name.put(a.x, a.y) } }), LASTCUT = at, FLAT = Math.max(...cuts.map((c) => c.flat))

    // ---------- the skier, and what is for tea ----------
    const kid = kit.live(root), suit = '#d8402f', body = doll(kit, kid, suit, { trousers: '#23283a', scarf: '#f2c230' }), wings = [-1, 1].map((s) => limb(kit, body, suit, s)); for (const s of [-1, 1]) { kit.box(kid, '#2f8fd0', 0.055, 0.02, 0.86, s * 0.055, 0, 0.08); kit.box(kid, '#2f8fd0', 0.055, 0.02, 0.13, s * 0.055, 0.022, 0.56).rotation.x = -0.45 } body.position.y = 0.02; kit.ball(body, '#ffffff', 0.035, 0, 0.56, -0.02)
    const red = kit.live(body); kit.ball(red, '#b3122b', 0.11, 0.02, 0.5, 0, 0.055); kit.ball(red, '#b3122b', 0.05, -0.07, 0.42, 0.05); kit.ball(red, '#b3122b', 0.04, 0.09, 0.28, 0.06)
    const ladder = kit.live(root, X0 - 0.12, y0 + 0.09, Z); for (const s of [-1, 1]) kit.rod(ladder, '#8a6a4c', [-0.42, 0, s * 0.12], [0, 2.12, s * 0.12], 0.022); for (let i = 0; i < 9; i++) kit.rod(ladder, '#8a6a4c', [-0.42 + 0.047 * (i + 0.6), 0.236 * (i + 0.6), -0.12], [-0.42 + 0.047 * (i + 0.6), 0.236 * (i + 0.6), 0.12], 0.016)
    const TEA = V(-3.7, y0, 13.7), plate = kit.live(root); plate.position.copy(TEA); kit.disk(plate, '#ffffff', 0.85, 0.05, 0, 0, 0, 1.02, 36); kit.ring(plate, '#3f78b5', 0.93, 0.02, 0, 0.055, 0).rotation.x = Math.PI / 2
    // A Norwegian waffle: five hearts in a ring.
    const waffle = kit.live(plate, 0, 0.06, 0); for (let i = 0; i < 5; i++) { const w = kit.group(waffle); w.rotation.y = (i / 5) * TAU + 0.3; kit.area(w, '#e0a94a', [[0.02, 0], [0.3, -0.29], [0.56, -0.37], [0.74, -0.26], [0.76, -0.09], [0.66, 0], [0.76, 0.09], [0.74, 0.26], [0.56, 0.37], [0.3, 0.29]], { y: 0, h: 0.07 }); for (const k of [0.32, 0.46, 0.6]) kit.box(w, '#b97f2c', 0.018, 0.012, 0.36, k, 0.068, 0); for (const k of [-0.16, 0, 0.16]) kit.box(w, '#b97f2c', 0.42, 0.012, 0.018, 0.47, 0.068, k) }
    const jam = kit.live(plate, 0, 0.12, 0); kit.ball(jam, '#b3122b', 0.42, 0, 0, 0, 0.17, 0.4); kit.ball(jam, '#c71f38', 0.24, -0.16, 0.1, 0.05, 0.13); kit.ball(jam, '#c71f38', 0.18, 0.18, 0.08, -0.08, 0.1); for (let i = 0; i < 7; i++) kit.ball(jam, '#8f0f24', 0.05, 0.28 * Math.cos(i * 0.9), 0.1, 0.27 * Math.sin(i * 0.9))
    const gran = doll(kit, root, '#7a5a9a', { skirt: '#5a4a6e', hair: '#e6e2dc' }), fists = [-1, 1].map((s) => limb(kit, gran, '#7a5a9a', s)), GRAN = V(-7.55, y0, 14.35); kit.box(gran, '#f4efe3', 0.13, 0.2, 0.02, 0, 0.08, 0.11); kit.ball(gran, '#e6e2dc', 0.045, 0, 0.56, -0.05); gran.scale.setScalar(1.3)

    const p = V(), v = V(), q = new T.Quaternion(), m = new T.Matrix4(), UP = V(0, 1, 0), JUMP = V(X0 + LONG, BOARD + hill(1), Z), mid: [number, number, number] = [FIELD[0], 2.1, 15.7]
    const jaunty = '69:.5 72:.5 76:1 74:.5 72:.5 71:1 67:.5 71:.5 74:1 72:.5 71:.5 69:1 65:.5 69:.5 72:1 71:.5 69:.5 68:1 64:.5 68:.5 71:1 69:2'
    return {
      seconds: END,
      cues: [
        ...cuts.flatMap(({ from, long, down, flat }, i): Cue[] => [[from, () => { sound.hiss({ from: 700 + 60 * i, to: 2300 + 90 * i, dur: long * 0.62, vol: 0.14 }); sound.note(45 + (i % 4) * 2, { voice: 'wood', dur: 0.2, vol: 0.16 }) }], [down, () => { sound.note([57, 60, 64, 62, 65, 69, 67, 71, 74, 72, 76, 81][i], { voice: 'wood', dur: 0.2, vol: 0.17 }); sound.hiss({ from: 900, to: 400, dur: flat - down, vol: 0.05 }) }]]),
        [GO, () => sound.tune(jaunty, { bpm: 150, voice: 'brass', vol: 0.045 })], [GO + 6, () => sound.tune(jaunty, { bpm: 168, voice: 'brass', vol: 0.05 })],
        [FLAT, () => sound.tune('76:.5 81:1.5', { bpm: 200, voice: 'glass', vol: 0.09 })], [SEEN, () => { sound.note(57, { voice: 'brass', dur: 0.25, vol: 0.1 }); sound.note(56, { voice: 'brass', dur: 0.7, vol: 0.1, delay: 0.3 }) }],
        ...beat(SEEN + 0.5, 0.13, 6, (i) => sound.note(50 + (i % 2), { voice: 'wood', dur: 0.08, vol: 0.1 })), [SLIDE, () => sound.hiss({ from: 500, to: 3200, dur: LIP - SLIDE, vol: 0.18 })], [LIP, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.28 }); sound.glide(900, 380, { dur: LAND - LIP, vol: 0.06 }); sound.hiss({ from: 2200, to: 900, dur: LAND - LIP, vol: 0.06 }) }],
        [LAND, () => { sound.hiss({ from: 900, to: 180, dur: 0.4, vol: 0.3 }); sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(TEA.clone().setY(TEA.y + 0.3), { n: 70, colors: ['#b3122b', '#d02a44', '#8f0f24'], up: 2.4, speed: 1.7, size: 0.075 }) }],
        [LAND + 0.9, () => { sound.tune('76:.5 81:.5 85:.5 88:2', { bpm: 240, voice: 'brass', vol: 0.09 }); perform('trysil', 'racer') }], chord(sound, LAND + 0.9, [45, 57, 61, 64, 69], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: 0, pitch: 18, near: 0.1, target: [-12.2, 3.33, 14] }, { at: GO + 2.3, turn: 6, pitch: 20, near: 0.12, target: [-11.7, 3.13, 14.2] }, { at: GO + 4.6, turn: 8, pitch: 38, near: 0.27, target: [-10.8, 2.43, 15.4] }, { at: 9, turn: 8, pitch: 48, near: 0.42, target: mid }, { at: FLAT + 0.1, turn: 8, pitch: 50, near: 0.41, target: mid },
        { at: SEEN + 0.1, turn: 14, pitch: 17, near: 0.145, target: [-10.9, 2.93, 14] }, { at: SLIDE + 0.1, turn: 14, pitch: 17, near: 0.145, target: [-10.9, 3.03, 14] }, { at: LIP, turn: 10, pitch: 20, near: 0.17, target: [-8.3, 3.03, 14.2] }, { at: LAND - 0.25, turn: 4, pitch: 22, near: 0.1, target: [-4, 2.53, 13.8] }, { at: LAND + 1.2, turn: 2, pitch: 20, near: 0.055, target: [-3.7, 2.38, 13.8] }, { at: END - 0.4, turn: 8, pitch: 47, near: 0.42, target: mid }, { at: END, turn: 8, pitch: 47, near: 0.42, target: mid },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.55 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        cloth.rise(ramp(t, 0, 0.45)); const there = t > 0.42; for (const o of [cloths, shop, wheel, tool, plate, ladder]) o.visible = there; ladder.visible = t > SEEN - 0.6
        const i = Math.max(0, cuts.findLastIndex((c) => c.from <= t)), c = cuts[i], go = part(t, c.from, c.off), back = t > c.off ? ramp(t, c.off, c.from + c.long) : 0, left = t < GO ? 0 : (i + go) / S.length, done = t > LASTCUT; carve(left)
        // The slice comes off where the blade is: in front of it the cheese still has its old height, but who can see that.
        const along = done ? 1 : t < GO ? 0 : go < 1 ? go * go * 0.4 + go * 0.6 : 1 - back, u = 0.14 + 0.72 * along, x = X0 + u * LONG, h = BOARD + top(u, left), slope = Math.atan2(top(u + 0.05, left) - top(u - 0.05, left), 0.1 * LONG), rest = ramp(t, LASTCUT, LASTCUT + 0.5)
        tool.position.set(lerp(x, X0 + LONG + 0.85, rest), lerp(h, y0, rest) + 0.25 * hop(back, 0, 1) * (done ? 0 : 1) + 0.5 * hop(t, LASTCUT, LASTCUT + 0.5), lerp(Z, Z + 0.75, rest)); tool.rotation.z = lerp(slope, 0, rest); tool.rotation.y = -0.5 * rest
        hands.forEach((o, k) => (o.rotation.x = -1.5 - 0.25 * k + 0.2 * Math.sin(t * 16) * (done ? 0 : 1) - (t > SEEN + 0.9 ? 1.2 * hold(t, LIP, LIP + 0.3, END, END + 1) : 0))); man.rotation.x = 0; man.rotation.z = -0.22 * (go < 1 && !done ? 1 : 0); man.rotation.y = Math.PI / 2 - 0.9 * rest
        // The slices.
        S.forEach((s, k) => {
          const { from, off, down, flat, start } = cuts[k], W = half * size, on = part(t, from + 0.05, off), f = part(t, off, down), lie = part(t, down, flat), e = lie * (1.6 - 0.6 * lie), full = 0.13 + 0.055 * Math.sqrt(s.long)
          strips[k].shown(e * s.long); const r = full * (t < off ? Math.sqrt(on) : Math.sqrt(Math.max(0, 1 - e * 0.985)))
          if (t < off) { p.set(tool.position.x - 0.2, tool.position.y + 0.05 + r, Z); v.set(1, 0, 0) } else if (f < 1) { toss(v.set(X0 + LONG * 0.86 - 0.2, BOARD + top(0.86, (k + 1) / S.length) + 0.05 + r, Z).clone(), start.clone().setY(y0 + r), f, 0.8 + 0.3 * dice(k), p); const w = heading(name.put, s.way(0)); v.lerpVectors(V(1, 0, 0), w, ramp(f, 0.3, 1)); if (v.lengthSq() < 0.05) v.copy(w) } else { const a = s.at(e), w = s.way(e); name.put(a.x, a.y, 0, p); p.y = y0 + r; v.copy(heading(name.put, w)) }
          v.setY(0).normalize(); q.setFromRotationMatrix(m.makeBasis(v, UP, V().crossVectors(v, UP))).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), t < off ? on * 7 : -9 * f - (e * s.long * size) / 0.2)); rolls.put(k, p, q, V(r, r, Math.max(0.001, W * (r > 0.03 ? 1 : 0))))
        }); rolls.send()
        // Grandmother wanted a slice for her waffle. Then she sees it.
        const come = ramp(t, FLAT - 0.6, SEEN - 0.1), shock = hold(t, SEEN, SEEN + 0.2, END, END + 1); gran.visible = t > FLAT - 0.6; gran.position.copy(GRAN).add(V(2.6 * (1 - come), 0.05 * Math.abs(Math.sin(t * 11)) * (come < 1 ? 1 : 0) + 0.16 * hop(t, SEEN, SEEN + 0.25), 0.8 * (1 - come))); gran.rotation.y = lerp(-1.75, 1.7, ramp(t, LIP - 0.1, LIP + 0.35)); fists.forEach((o, k) => { o.rotation.x = -0.15 - 2.3 * hold(t, SEEN, SEEN + 0.15, SEEN + 0.7, SEEN + 0.95) - 2.5 * hold(t, LAND + 0.9, LAND + 1.1, END, END + 1); o.rotation.z = (k ? -1 : 1) * -0.5 * shock })
        // And somebody else has seen it too.
        const up = part(t, SEEN - 0.5, SLIDE - 0.35), s = part(t, SLIDE, LIP), j = part(t, LIP, LAND), out = t > LAND; kid.visible = t > SEEN - 0.5; const uu = 0.05 + 0.95 * s * s, a = Math.atan2(hill(Math.min(1, uu + 0.02)) - hill(uu - 0.02), 0.04 * LONG)
        if (up < 1) kid.position.set(X0 - 0.35 + 0.4 * up + (up > 0.9 ? (up - 0.9) * 1.3 : 0), y0 + 0.1 + up * (BOARD - y0 - 0.1 + hill(0.05)) + 0.08 * hop(up, 0.9, 1), Z); else if (s < 1) kid.position.set(X0 + uu * LONG, BOARD + hill(uu) + 0.01, Z); else if (!out) toss(JUMP, TEA.clone().setY(TEA.y + 0.18), j, 1.05, kid.position); else kid.position.copy(TEA).setY(TEA.y - 0.1 + 0.3 * ramp(t, LAND + 0.7, LAND + 1) + 0.12 * Math.abs(Math.sin((t - LAND) * 9)) * hold(t, LAND + 1, LAND + 1.1, END, END + 1))
        const crouch = hold(t, SLIDE - 0.2, SLIDE + 0.1, LIP - 0.12, LIP); kid.rotation.set(up < 1 ? 0 : s < 1 ? -a : out ? 0 : lerp(-0.15, 0.5, j), out ? lerp(Math.PI / 2, 0.15, ramp(t, LAND + 0.7, LAND + 1)) : (Math.PI / 2) * ramp(up, 0.88, 1), 0, 'YXZ'); body.rotation.x = 0.5 * crouch + (s >= 1 && !out ? 0.95 * hold(j, 0, 0.15, 0.85, 1) : 0); body.scale.y = 1 - 0.25 * crouch
        const glad = hold(t, LAND + 0.9, LAND + 1.05, END, END + 1); wings.forEach((o, k) => (o.rotation.x = up < 1 ? -2.4 + 0.5 * Math.sin(t * 22 + k * 3) : s < 1 ? 0.8 : out ? -2.8 * glad + 0.3 * Math.sin(t * 13 + k) * glad : 0.5)); red.visible = out; kid.scale.setScalar(1.12)
        waffle.scale.y = 1 - 0.3 * boing(t, LAND, 26, 6); jam.scale.set(1 + 0.35 * ramp(t, LAND, LAND + 0.1), 1 - 0.45 * ramp(t, LAND, LAND + 0.1), 1 + 0.35 * ramp(t, LAND, LAND + 0.1)); plate.scale.setScalar(Math.max(0.01, pop(part(t, 0.4, 0.8))))
      },
    }
  },
})
