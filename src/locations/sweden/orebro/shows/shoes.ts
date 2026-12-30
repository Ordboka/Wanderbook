import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand, pen } from '@/engine/stagecraft'
import { BARS, NAME, floor, folk, from, plot, quiet, squeak } from '../stage'

export const title = 'The shoemaker has no shoes'
const w0 = V()
const YAW = 97

/** A shoe, 0.3 long, with its toe towards +x. */
function shoe(kit: Kit, p: T.Object3D, color: string, { sole = '#2f2a2c', shaft = 0.05, heel = 0.03, lace = '', cap = color } = {}) {
  const g = kit.live(p), s = kit.disk(g, sole, 0.5, 0.022, 0.03, heel * 0.45, 0, 0.5, 22); s.scale.set(0.31, 1, 0.115); s.rotation.z = -heel * 1.2
  kit.box(g, sole, 0.075, heel + 0.012, 0.085, -0.09, 0, 0); kit.ball(g, cap, 0.085, 0.1, heel * 0.35 + 0.045, 0, 0.042, 0.053); kit.ball(g, color, 0.095, 0.02, heel * 0.6 + 0.058, 0, 0.052, 0.05); kit.disk(g, color, 0.052, 0.07 + shaft, -0.075, heel + 0.01, 0, 0.05, 14); kit.disk(g, '#1f1a1c', 0.042, 0.004, -0.075, heel + 0.079 + shaft, 0, 0.042, 14); kit.ring(g, cap, 0.049, 0.008, -0.075, heel + 0.082 + shaft, 0).rotation.x = Math.PI / 2
  if (lace) for (const x of [0, 0.03, 0.06]) kit.rod(g, lace, [x, heel + 0.1 - x * 0.35, -0.03], [x + 0.012, heel + 0.1 - x * 0.35, 0.03], 0.006)
  return g
}

export default defineFinale({
  text: '“In Kumla there are more shoemakers than people,” they used to say. It was not far off. Around 1950 about half of all the shoe factories in Sweden were in Örebro county, and over the years Kumla alone has had more than 130 shoemaking firms.',
  source: 'https://sv.wikipedia.org/wiki/Kumla',

  // He has six pairs ready and a hole in his sock. The shoes cannot wait: into the polish, and off across his clean floor. He claps, and steps on a tack. So one pair comes back for him, and has not finished dancing.
  show(stage) {
    const { kit, root, sound, sparks } = stage
    const TAP = 1.9, OFF = 2.7, WRITE = 4.1, DONE = 9.8, RISE = 10, OUCH = 11.4, STARE = 12.2, COME = 12.7, IN = 14.3, DANCE = 15, END = 18.8
    quiet(stage, 5.5, 14, -14, 0.5)
    const flat = (x: number, z: number) => floor(x, z) + 0.095
    const name = onLand(stage, NAME, flat, { at: [9.55, -6.6], wide: 8.9, yaw: YAW, own: BARS }), S = name.size
    // A clean sheet of paper from one end of the name to the other. For now.
    { const U = 60, W = 16, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= W; j++) { name.put((i / U - 0.5) * (9.75 / S), 0.1 - (j / W - 0.5) * (2.95 / S), 0, w0); pos.push(w0.x, w0.y - (i && j && i < U && j < W ? 0.004 : 0.12), w0.z); if (i < U && j < W) { const q = i * (W + 1) + j; ix.push(q, q + 1, q + W + 1, q + 1, q + W + 2, q + W + 1) } } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#f6eedc', roughness: 0.95, side: T.DoubleSide })); m.receiveShadow = true; m.userData.keep = true; root.add(m) }
    const shop = plot(stage, 11.85, floor(11.85, -3.7), -3.7, YAW)

    // ---------- the workshop ----------
    kit.disk(shop, '#a87850', 1, 0.05, -0.55, 0, 0, 1, 36).scale.set(1.35, 1, 0.52); const Y = 0.05
    const rack = kit.group(shop, -1.15, Y, -0.1); for (const x of [-0.42, 0.42]) kit.box(rack, '#6b4a34', 0.04, 0.98, 0.34, x, 0, 0); kit.box(rack, '#5b3d2a', 0.86, 0.98, 0.02, 0, 0, -0.17); for (const y of [0.04, 0.36, 0.68]) kit.box(rack, '#8a6244', 0.84, 0.025, 0.34, 0, y, 0)
    kit.disk(shop, '#6b4a34', 0.13, 0.26, 0, Y, -0.08, 0.12, 14); kit.disk(shop, '#a4483a', 0.13, 0.03, 0, Y + 0.26, -0.08, 0.12, 14)
    kit.rod(shop, '#4a4650', [0.16, Y, 0.2], [0.16, Y + 0.24, 0.2], 0.02); kit.disk(shop, '#4a4650', 0.09, 0.02, 0.16, Y, 0.2); for (let i = 0; i < 9; i++) kit.cone(shop, '#7f868e', 0.009, 0.035, 0.5 + 0.22 * dice(i, 1), Y, 0.05 + 0.28 * dice(i, 2), 5)
    const man = folk(kit, root, '#f1ead8', { trousers: '#4a5a76', hair: '#8d8880' }, 1.5); kit.ball(man, '#f0c09a', 0.088, 0, 0.45, 0.004, 0.08); for (const s of [-1, 1]) { kit.ball(man, '#8d8880', 0.036, s * 0.028, 0.4, 0.085, 0.016, 0.018).rotation.z = -s * 0.3; kit.box(man, '#4a5a76', 0.02, 0.2, 0.012, s * 0.05, 0.14, 0.1) } kit.ball(man, '#e8a184', 0.02, 0, 0.42, 0.092, 0.018)
    const apron = kit.box(man, '#8a5a38', 0.15, 0.17, 0.02, 0, 0.13, 0.105); apron.name = 'apron'
    // Two socks, one of them with a view.
    const sock = (p: T.Object3D, torn: boolean) => { const g = kit.live(p); for (let i = 0; i < 4; i++) kit.disk(g, i % 2 ? '#f4efe3' : '#c8402f', 0.036, 0.022, 0, 0.03 + i * 0.022, 0, 0.036, 12); kit.ball(g, '#c8402f', 0.034, 0, 0.026, 0.035, 0.026, 0.062); if (torn) { kit.ball(g, '#f4b995', 0.027, 0.008, 0.034, 0.1); kit.ball(g, '#fde3d2', 0.009, 0.008, 0.048, 0.108, 0.006) } else kit.ball(g, '#f4efe3', 0.025, 0, 0.026, 0.078, 0.02, 0.02); return g }
    const lap = kit.live(shop, 0, Y, 0), feet = [-1, 1].map((s) => { kit.rod(lap, '#4a5a76', [s * 0.07, 0.3, -0.02], [s * 0.14, 0.31, 0.2], 0.052); kit.rod(lap, '#4a5a76', [s * 0.14, 0.31, 0.2], [s * 0.15, 0.1, 0.24], 0.045); const f = sock(lap, s > 0); f.position.set(s * 0.15, 0, 0.25); f.scale.setScalar(1.45); return f }), toes = [-1, 1].map((s) => { const f = sock(man, s > 0); f.position.set(s * 0.045, 0, 0.0); return f })
    const hammer = kit.live(man.arms[1], 0.02, -0.19, 0.02); kit.rod(hammer, '#c49a5c', [0, 0, -0.04], [0, 0, 0.13], 0.011); kit.box(hammer, '#4a4650', 0.03, 0.08, 0.03, 0, -0.045, 0.13)
    const pain = squeak(kit, root), tack = V(...shop.aim(0.52, Y, 0.18))

    // ---------- six pairs, six tins of polish and six letters ----------
    const LOOK: [string, string, Parameters<typeof shoe>[3]][] = [['#2b2730', '#17131a', { lace: '#f4efe3', shaft: 0.02 }], ['#d2322d', '#b3231f', { heel: 0.085, shaft: -0.035, sole: '#8f1f1c' }], ['#a4652f', '#7d4a20', { shaft: 0.1, lace: '#f2d9a0', sole: '#4a3020', cap: '#c07f42' }], ['#2f6fc0', '#1f4f98', { sole: '#ffffff', lace: '#ffffff', shaft: 0, cap: '#f4f6f8' }], ['#f2c21e', '#c98a08', { shaft: 0.16, sole: '#7a5a10' }], ['#3f8a5a', '#1f6b45', { shaft: 0.05, sole: '#f0e2c0', lace: '#ffe08a' }]]
    const STEP = 0.098, foot = mould((g) => { const a = kit.disk(g, '#ffffff', 0.5, 0.004, 0.055, 0, 0, 0.5, 18), b = kit.disk(g, '#ffffff', 0.5, 0.004, -0.095, 0, 0, 0.5, 14); a.scale.set(0.21, 1, 0.14); b.scale.set(0.095, 1, 0.105) })
    const pairs = LOOK.map(([color, ink, look], i) => {
      const strokes = name.strokes.filter((s) => s.letter === i), line = pen(strokes, 0.16), feet = [0, 1].map(() => shoe(kit, root, color, look)), xs = strokes.flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)), mid = (Math.min(...xs) + Math.max(...xs)) / 2
      const home = V(...shop.aim(-1.15 + (i % 2 ? 0.21 : -0.21), Y + 0.065 + 0.32 * (2 - Math.floor(i / 2)), -0.02)), tin = name.put(mid, -0.76), a = strokes[0].at(0), begin = name.put(a.x, a.y)
      const pot = kit.live(root, tin.x, tin.y - 0.02, tin.z); kit.disk(pot, '#c9ced2', 0.27, 0.06, 0, 0, 0, 0.27, 26); kit.disk(pot, ink, 0.245, 0.008, 0, 0.056, 0, 0.245, 26); const lid = kit.disk(pot, '#c9ced2', 0.27, 0.03, 0, 0, 0, 0.27, 26); lid.rotation.set(0, 0, 1.1); lid.position.set(0.12, 0.02, -0.38 + 0); kit.disk(pot, color, 0.2, 0.034, 0, 0, 0, 0.2, 22).position.set(0.12, 0.018, -0.38)
      const rest = name.put(mid + 0.36, -0.76), n = Math.floor(line.long / STEP), marks = Array.from({ length: n + 1 }, (_, k) => k).filter((k) => line.down(k * STEP)); return { i, ink, line, feet, home, tin, begin, rest, n, marks, go: OFF + i * 0.13, start: WRITE + i * 0.12, stop: DONE - (5 - i) * 0.16, pot }
    }), prints = crowd(root, foot, pairs.reduce((m, r) => m + r.marks.length, 0), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); pairs.reduce((n, r) => { r.marks.forEach((_, k) => prints.tint(n + k, r.ink)); return n + r.marks.length }, 0)
    const mine = pairs[2], boot = shoe(kit, shop, LOOK[2][0], LOOK[2][2]); boot.position.set(0.16, Y + 0.4, 0.2); boot.rotation.set(Math.PI, 0.5, 0) // the last one, upside down

    const p = V(), q = new T.Quaternion(), w = V(), a = V(), OUT = (YAW * Math.PI) / 180, UPW = V(0, 1, 0)
    /** Where footstep n of a pair is, and which way it points. */
    const at = (r: (typeof pairs)[number], n: number, out: T.Vector3) => { const d = Math.min(r.line.long, Math.max(0, n * STEP)); r.line.way(d, 0.09, w); r.line.at(d, a); const s = (n % 2 ? 1 : -1) * 0.042, l = Math.hypot(w.x, w.y) || 1; name.put(a.x + (w.y / l) * s, a.y - (w.x / l) * s, 0, out); return Math.atan2(w.y, w.x) + OUT }
    const spot = V(...shop.aim(0.62, 0, 0.16)), away1 = V(...shop.aim(4.3, 0, -0.05)), stand = (k: number, out: T.Vector3) => { out.lerpVectors(spot, away1, k); return out.setY(Math.max(flat(out.x, out.z) - 0.05, floor(out.x, out.z) + 0.01)) }
    const POLKA = [65, 69, 72, 69, 70, 74, 72, 67, 69, 72, 77, 72, 76, 74, 72, 67], BEAT = 0.2
    return {
      seconds: END,
      cues: [
        ...[0.35, 0.75, 1.15, 1.35].map((c): Cue => [c, () => { sound.note(74, { voice: 'wood', dur: 0.06, vol: 0.16 }); sound.note(93, { voice: 'glass', dur: 0.12, vol: 0.05 }) }]), ...[0, 0.18, 0.36, 0.6, 0.69].map((c, i): Cue => [TAP + c, () => sound.note([60, 60, 67, 60, 72][i], { voice: 'wood', dur: 0.06, vol: 0.18 })]),
        ...pairs.map((r): Cue => [r.go + 0.45, () => { sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.15 }) }]), ...pairs.map((r): Cue => [r.start - 0.42, () => { sound.glide(300 + r.i * 40, 140, { dur: 0.12, vol: 0.11 }); sparks.burst(r.tin.clone().setY(r.tin.y + 0.1), { n: 10, colors: [r.ink], up: 1.3, speed: 0.6, size: 0.05 }) }]),
        ...beat(WRITE, BEAT, 28, (i) => { sound.note(POLKA[i % 16], { voice: 'wood', dur: 0.09, vol: 0.13 }); if (i % 2 === 0) sound.note([41, 48, 46, 48][(i / 2) % 4], { voice: 'organ', dur: 0.15, vol: 0.06 }); else sound.hiss({ from: 3000, to: 2200, dur: 0.05, vol: 0.05 }) }), ...beat(WRITE, BEAT / 2, 56, (i) => sound.note(84 + (i % 3), { voice: 'wood', dur: 0.02, vol: 0.035 })),
        chord(sound, DONE + 0.05, [41, 53, 65, 69, 72], { dur: 0.6 }), ...beat(RISE + 0.35, 0.17, 6, () => sound.hiss({ from: 1800, to: 900, dur: 0.07, vol: 0.12 })), [OUCH, () => { sound.glide(500, 1300, { dur: 0.16, vol: 0.14 }); sound.glide(1300, 420, { dur: 0.55, vol: 0.1, delay: 0.17 }) }], ...beat(OUCH + 0.35, 0.3, 4, () => sound.note(45, { voice: 'wood', dur: 0.1, vol: 0.14 })),
        ...[STARE, STARE + 0.16].map((c): Cue => [c, () => sound.note(60, { voice: 'wood', dur: 0.06, vol: 0.18 })]), ...beat(COME, 0.12, 11, (i) => sound.note(i % 2 ? 72 : 67, { voice: 'wood', dur: 0.05, vol: 0.1 })), [IN, () => { sound.note(41, { voice: 'wood', dur: 0.15, vol: 0.22 }); sound.tune('77:.5 81:1', { bpm: 240, voice: 'glass', vol: 0.08, delay: 0.1 }) }],
        ...beat(DANCE, BEAT, 17, (i) => { sound.note(POLKA[i % 16] + 5, { voice: 'wood', dur: 0.09, vol: 0.14 }); sound.note(i % 2 ? 60 : 46, { voice: 'wood', dur: 0.06, vol: 0.14 }); if (i % 2 === 0) for (const n of [58, 62, 65]) sound.note(n, { voice: 'organ', dur: 0.12, vol: 0.025 }) }), chord(sound, END - 0.4, [46, 58, 65, 70, 74], { dur: 0.5, voice: 'wood', vol: 0.12 }),
      ],
      shots: [
        { at: 0, turn: from(YAW + 6), pitch: 15, near: 0.062, target: shop.aim(-0.3, 0.52, 0.1) }, { at: TAP - 0.1, turn: from(YAW + 2), pitch: 15, near: 0.062, target: shop.aim(-0.5, 0.52, 0.1) }, { at: OFF + 0.2, turn: from(YAW), pitch: 17, near: 0.066, target: shop.aim(-0.6, 0.55, 0.1) },
        { at: WRITE + 0.9, turn: from(YAW + 4), pitch: 44, near: 0.26, target: [9.9, 0.3, -6.2] }, { at: 7.6, turn: from(YAW), pitch: 54, near: 0.32, target: [10.1, 0.2, -6.5] }, { at: DONE + 0.1, turn: from(YAW), pitch: 54, near: 0.32, target: [10.1, 0.2, -6.5] },
        { at: OUCH - 0.15, turn: from(YAW - 4), pitch: 20, near: 0.085, target: shop.aim(0.6, 0.55, 0) }, { at: COME, turn: from(YAW - 4), pitch: 22, near: 0.095, target: shop.aim(0.75, 0.5, -0.1) }, { at: DANCE, turn: from(YAW - 2), pitch: 20, near: 0.085, target: shop.aim(0.7, 0.5, 0) }, { at: END - 0.9, turn: from(YAW), pitch: 50, near: 0.32, target: [10.3, 0.2, -6.5] }, { at: END, turn: from(YAW), pitch: 50, near: 0.32, target: [10.3, 0.2, -6.5] },
      ],
      light: (t) => ({ night: 0, sky: ['#69aee6', '#fff1cc'], sun: '#fff0cf', much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {

        // ---------- the shoes ----------
        let n = 0
        for (const r of pairs) {
          const u = part(t, r.start, r.stop) * r.n, dance = hold(t, DANCE, DANCE + 0.1, END, END + 1)
          for (const [f, o] of r.feet.entries()) {
            const s = f ? 1 : -1; o.rotation.set(0, OUT - Math.PI / 2, 0); let turn = OUT - Math.PI / 2 // toes to the audience
            const beside = (c: T.Vector3, out: T.Vector3, face = turn) => out.set(c.x - Math.sin(face) * 0.075 * -s, c.y, c.z - Math.cos(face) * 0.075 * -s)
            if (t < r.go) { beside(r.home, o.position); const tap = Math.max(...[0, 0.18, 0.36, 0.6, 0.69].map((c, k) => (k % 2 === f || k === 4 ? hop(t, TAP + c - 0.12, TAP + c) : 0))); o.position.y += 0.05 * tap; o.rotation.z = 0.35 * tap }
            else if (t < r.start) { // off the shelf, into the tin, and out again
              const j = part(t, r.go, r.start - 0.42), k = part(t, r.start - 0.36, r.start), late = f * 0.06; beside(r.home, p); if (!k) { beside(r.tin, a); o.position.lerpVectors(p, a, Math.max(0, j - late)).setY(lerp(p.y, a.y + 0.04, j * j) + (r.i ? 0.95 : 0.5) * hop(j, 0, 1) * (1 - 0.15 * f)); o.rotation.z = -0.5 * Math.sin(j * 9 + f * 3) * (1 - j) } else { beside(r.tin, p); turn = lerp(turn, at(r, f, a), ramp(k, 0, 1)); o.position.lerpVectors(p, a, k); o.position.y += 0.22 * hop(k, 0, 1) }
              o.rotation.y = turn
            } else if (t < r.stop) {
              const g = (u - f) / 2, k = Math.floor(g), m = ramp(g - k, 0.45, 1), n0 = 2 * k + f, y0 = at(r, n0, p), y1 = at(r, n0 + 2, a); let dy = y1 - y0; dy -= Math.round(dy / (Math.PI * 2)) * Math.PI * 2; o.position.lerpVectors(p, a, m); o.position.y += 0.012 + 0.09 * hop(m, 0, 1); o.rotation.y = y0 + dy * m; o.rotation.z = -0.35 * Math.sin(m * Math.PI * 2) * 0.8
            } else {
              const k = part(t, r.stop, r.stop + 0.75), y0 = at(r, r.n - ((r.n + f) % 2), p); beside(r.rest, a); o.position.lerpVectors(p, a, ramp(k, 0, 1)); const run = k < 1 ? Math.abs(Math.sin(t * 16 + f * 1.57)) : 0; o.position.y += 0.07 * run
              const see = Math.atan2(-(spot.z - r.rest.z), spot.x - r.rest.x), look = hold(t, STARE, STARE + 0.16, IN + 0.2, IN + 0.5); let d = turn - y0; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; o.rotation.y = lerp(y0 + d * ramp(k, 0, 0.8), see, look); if (look > 0) beside(r.rest, o.position, o.rotation.y)
              const c = (((t - DANCE) / BEAT) % 2 + 2) % 2; o.position.y += 0.09 * dance * hop(c, f, f + 1); o.rotation.z = 0.4 * dance * hop(c, f, f + 1)
              if (r === mine && t > COME) {
                // They come trotting, turn round, and wait.
                const j = part(t, COME, COME + 1.25), z = V(), dz = Math.atan2(-(spot.z - r.rest.z), spot.x - r.rest.x), dir = lerp(dz, turn + 0, ramp(j, 0.88, 1)); stand(ramp(part(t, DANCE, END - 0.5), 0, 1), z); if (j < 1) z.lerpVectors(r.rest, z, j)
                const go = hold(t, DANCE, DANCE + 0.1, END - 0.55, END - 0.45), face = lerp(dir, turn + 0.9, go); beside(z, o.position, face); o.position.y += 0.02 + (j < 1 ? 0.09 * Math.abs(Math.sin(t * 13 + f * 1.57)) : 0) + 0.13 * go * hop(c, f, f + 1); o.rotation.y = face; o.rotation.z = 0.5 * go * hop(c, f, f + 1)
              }
            }
            if (r === mine && t < TAP - 0.25) o.visible = f === 0; else o.visible = true
          }
          for (const k of r.marks) { const y0 = at(r, k, p); prints.put(n++, p, q.setFromAxisAngle(UPW, y0), t > r.start && u >= k ? 1 : 0) }
        } prints.send()

        // ---------- and he who made them ----------
        const sits = t < RISE, up = ramp(t, RISE, RISE + 0.3), last = part(t, TAP - 0.55, TAP - 0.15); boot.visible = t < TAP - 0.2; boot.rotation.set(Math.PI * (1 - last), 0.5 - 2 * last, 0); boot.position.set(lerp(0.16, -0.7, last), Y + lerp(0.36, 0.5, last) + 0.2 * hop(last, 0, 1), lerp(0.2, 0.1, last))
        lap.visible = sits; feet.forEach((f, i) => (f.rotation.x = -0.25 * Math.max(0, Math.sin(t * 8 + i)) * (i ? 1 : 0) - 0.3 * Math.abs(Math.sin((t - WRITE) * 7.85 + i * 1.57)) * hold(t, WRITE, WRITE + 0.3, DONE - 0.2, DONE))); toes.forEach((f) => (f.visible = !sits && t < IN))
        const seat = shop.aim(0, Y + 0.13, -0.08), walk = ramp(t, RISE + 0.75, OUCH), on = part(t, IN - 0.4, IN); if (sits) man.position.set(...seat); else { a.set(...shop.aim(0.0, Y, 0.18)); p.set(...shop.aim(0.42, Y, 0.18)); man.position.set(...seat).lerp(a, up).lerp(p, walk) }
        const hurt = hold(t, OUCH, OUCH + 0.05, COME + 0.5, COME + 0.8); man.position.y += 0.14 * Math.abs(Math.sin((t - OUCH) * 10.5)) * hold(t, OUCH, OUCH + 0.05, COME - 0.1, COME + 0.2) + 0.035 * Math.abs(Math.sin(t * 11)) * hold(t, RISE + 0.75, RISE + 0.85, OUCH - 0.1, OUCH)
        man.rotation.set(0, OUT + (sits ? 0.1 : lerp(0.2, 0.5, walk)) - (t > STARE ? 0.4 * ramp(t, STARE, STARE + 0.3) : 0), 0)
        if (on > 0) { const c = ((t - DANCE) / BEAT) % 2, go = hold(t, DANCE, DANCE + 0.1, END - 0.55, END - 0.45); stand(ramp(part(t, DANCE, END - 0.5), 0, 1), p); p.y += 0.09 + 0.05 * go * Math.abs(Math.sin(c * Math.PI)); man.position.lerp(p, ramp(on, 0, 1)); man.position.y += 0.3 * hop(on, 0, 1); man.rotation.set(0, OUT + lerp(0.1, 0.9, go), 0); man.rotation.z = 0.12 * go * Math.sin(c * Math.PI) ; man.rotation.x = -0.18 * go }
        toes[1].position.y = 0.12 * hurt; toes[1].rotation.x = -0.5 * hurt; man.rotation.z += 0.14 * hurt * Math.sin(t * 10.5)
        const knock = [0.35, 0.75, 1.15, 1.35].reduce((m, c) => Math.max(m, hop(t, c - 0.24, c + 0.1)), 0), clap = hold(t, RISE + 0.3, RISE + 0.35, RISE + 1.3, RISE + 1.4), glee = hold(t, DANCE - 0.3, DANCE, END, END + 1), at0 = t < TAP - 0.4 ? 1 : 0
        hammer.visible = t < RISE; man.arms[1].rotation.set(at0 ? -1.05 - 1.1 * knock : -0.9 + 0.5 * up, 0, 0); man.arms[0].rotation.set(at0 ? -1.15 : -0.9 + 0.5 * up, 0, at0 ? 0.35 : 0)
        const both = (x: number, z: number, k: number) => man.arms.forEach((o, i) => { o.rotation.x = lerp(o.rotation.x, x, k); o.rotation.z = lerp(o.rotation.z, (i ? 1 : -1) * z, k) }); both(-1.4, -0.35 + 0.3 * Math.abs(Math.sin((t - RISE) * 18.5)), clap); both(-0.9, -0.3, hurt); both(-2.3 + 0.35 * Math.sin(t * 15.7), 0.45, glee)
        pain.visible = t > OUCH && t < OUCH + 0.75; pain.position.copy(tack).setY(tack.y + 0.06); pain.rotation.y = OUT; pain.scale.setScalar(1.7 * pop(part(t, OUCH, OUCH + 0.15)))
      },
    }
  },
})
