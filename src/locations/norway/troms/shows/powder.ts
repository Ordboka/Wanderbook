import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { arc, type Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, chord, onLand, pace } from '@/engine/stagecraft'
import { clear, hand, rise, show, winter } from '../stage'

export const title = 'There is no lift, and only one way down'

/** Nobody skis uphill: every stroke starts at the top, and an O takes two. */
const DOWNHILL: Parameters<typeof onLand>[3]['own'] = {
  T: [0.66, (p) => [p([0, 1], [0.66, 0.985]), p([0.33, 0.9], [0.33, 0])]],
  R: [0.6, (p) => [p([0, 1], [0, 0]), arc(p([0.02, 1], [0.3, 1]), 0.3, 0.74, 0.28, 0.26, 90, -90).lineTo(0.26, 0.48).lineTo(0.6, 0) as T.Path]],
  O: [0.8, (p) => [arc(p(), 0.4, 0.5, 0.4, 0.5, 90, 270), arc(p(), 0.4, 0.5, 0.4, 0.5, 90, -90)]],
  M: [0.84, (p) => [p([0, 1], [0, 0]), p([0.02, 1], [0.42, 0.3]), p([0.82, 1], [0.42, 0.3]), p([0.84, 1], [0.84, 0])]],
  S: [0.6, (p) => [arc(arc(p(), 0.3, 0.765, 0.28, 0.235, 35, 270), 0.3, 0.265, 0.3, 0.265, 90, -155)]],
}

export default defineFinale({
  text: 'The British climber William Cecil Slingsby was the first to stand on many of the peaks in the Lyngen Alps. The highest one, Jiehkkevárri, he called Scandinavia’s answer to Mont Blanc. He said nothing about how to get down.',
  source: 'https://en.wikipedia.org/wiki/Lyngen_Alps',

  // An evening in May when the sun does not go down. Eleven ski tourers come over the ridge, out of breath, and ten of them write in the powder. The eleventh looks over the edge and thinks. He is the leg of the T.
  show(stage) {
    const { kit, root, sound, sparks } = stage, MID = 4.4, DROP = 3.5, LAST = 11.1, FOOT = 12.75, SPLASH = 13.75, UP = 14.9, END = 18.4
    clear(stage, [-6, 4.5, 15, 18]); const snow = winter(stage), hill = kit.group(root)

    // ---------- the mountain ----------
    // Its foot is uneven and its flanks are spurs: a mountain, not a board.
    const RIDGE = 7.15, FEET = 13.95, HIGH = 5.7, wild = (x: number) => ramp(Math.abs(x - MID), 6.6, 9.4), crag = (x: number, z: number) => dice(Math.round(x / 0.5), Math.round(z / 0.5) + 40)
    const crest = (x: number) => HIGH - 0.75 + [[-5.6, 0.75], [-1.5, 0.95], [2.1, 1.5], [6, 0.7]].reduce((m, [u, h]) => Math.max(m, h - Math.abs(x - MID - u) * 0.42), 0) - wild(x) * 1.6, shore = (x: number) => FEET + 0.2 * Math.sin(x * 1.7) + 0.16 * Math.sin(x * 3.9 + 1) - 2.2 * ramp(Math.abs(x - MID), 7.2, 11.5), face = (x: number, z: number) => { const k = (shore(x) - z) / (FEET - RIDGE); return k < 0 ? k * 5 : crest(x) * (0.86 * k + 0.14 * k * k) }
    const floor = (x: number, z: number) => Math.max(0, face(x, z) - 2.6 * wild(x) ** 2)
    /** Rocks that stick out of the snow between the ridge and the name. */
    const knob = (x: number, z: number) => z > RIDGE + 0.45 && z < RIDGE + 1.35 && crag(x, z) > 0.8
    const height = (x: number, z: number) => { const w = wild(x), edge = Math.max(0, Math.abs(x - MID) - 8.6) * (0.75 + 0.5 * dice(Math.round(z / 0.9), x > MID ? 3 : 8)); let y = z < RIDGE ? crest(x) - (RIDGE - z) * 2.6 - 0.2 : face(x, z); y += (crag(x, z) - 0.5) * (w * 1.9 + (z < RIDGE - 0.2 ? 0.9 : 0)) + (knob(x, z) ? 0.32 : 0); return y - 2.6 * w * w - edge * 1.5 }
    rise(kit, hill, [MID - 11.7, MID + 11.4], [RIDGE - 2.45, FEET + 0.35], 0.23, height, (y, steep, x, z, i) => (steep > 1.6 && (wild(x) > 0.15 || z < RIDGE || knob(x, z)) ? ['#6f7480', '#80858f', '#5f6673'][i % 3] : y < 0.32 ? '#a59e6c' : ['#fbfdff', '#f3f7fc', '#f7faff'][i % 3]))

    // ---------- the name, and one skier for each stroke ----------
    const name = onLand(stage, 'TROMS', floor, { at: [MID, 10.52], wide: 12.3, own: DOWNHILL }), put = (x: number, y: number, z: number) => name.put(x, y, z)
    const COATS = ['#e2453a', '#f07a2a', '#2a6fc0', '#e9b23b', '#2f8f5f', '#c23a8a', '#1fa3a8', '#7a4fa8', '#e2453a', '#2a6fc0', '#e9b23b'], start = [3.5, LAST, 4.2, 4.5, 5.5, 5.5, 6.4, 6.9, 6.9, 6.4, 7.6], BRAVE = 1
    const groove = new T.MeshStandardMaterial({ color: '#79a5d6', roughness: 0.8, side: T.DoubleSide }), deep = new T.MeshStandardMaterial({ color: '#4d7db8', roughness: 0.8, side: T.DoubleSide })
    const run = name.strokes.map((s, i) => {
      const brave = i === BRAVE, turns = Math.max(2, Math.round(s.long / 0.24)), off = (k: number) => (brave ? 0 : 0.036 * Math.sin(k * turns * Math.PI * 2) * hold(k, 0, 0.06, 0.94, 1)), wave: Stroke = { letter: s.letter, long: s.long * 1.12, at: (k) => { const p = s.at(k), w = s.way(k), o = off(k); return p.set(p.x - w.y * o, p.y + w.x * o) }, way: (k) => { const a = wave.at(Math.max(0, k - 0.01)), b = wave.at(Math.min(1, k + 0.01)); return b.sub(a).normalize() } }
      const from = start[i] + 0.55, to = brave ? FOOT : from + 0.55 + s.long * 1.75
      return { s, wave, brave, from, to, far: (t: number) => (brave ? part(t, from, to) ** 1.7 : pace(t, from, to, 0.12)), wide: band(root, [s], [0], groove, { half: 0.062, z: 0.012, put }), thin: [-0.016, 0.016].map((o) => band(root, [{ ...wave, at: (k: number) => { const p = wave.at(k), w = wave.way(k); return p.set(p.x - w.y * o, p.y + w.x * o) } }], [0], deep, { half: 0.008, z: 0.02, put })) }
    })
    const people = run.map(({ brave }, i) => {
      const h = hand(kit, root, COATS[i], { trousers: '#2b3142', hat: brave ? undefined : ['#f4f1ea', '#33638c', '#c8372d'][i % 3] }, brave ? 0.86 : 0.8); kit.box(h.g, '#3a4660', 0.13, 0.17, 0.08, 0, 0.17, -0.12); kit.box(h.g, '#20242e', 0.13, 0.035, 0.03, 0, 0.42, 0.085)
      const skis = [-1, 1].map((s) => { const k = kit.live(h.g, s * 0.05, 0, 0.04); kit.box(k, '#f07a2a', 0.045, 0.016, 0.78); kit.box(k, '#f07a2a', 0.045, 0.016, 0.1, 0, 0.018, 0.42).rotation.x = -0.45; return k }), poles = h.arms.map((a) => { kit.rod(a, '#d8dce2', [0, -0.18, 0.03], [0, -0.5, -0.1], 0.008); return a }); return { ...h, skis, poles }
    })
    const own = kit.live(people[BRAVE].g); kit.disk(own, '#e9b23b', 0.085, 0.08, 0, 0.48, -0.005); kit.disk(own, '#e9b23b', 0.13, 0.02, 0, 0.48, 0.01)
    const w = V(), p = V(), q = V(), tops = run.map(({ s }) => { const a = s.at(0); name.put(a.x, a.y, 0, w); return V(w.x, crest(w.x) + 0.02, RIDGE + 0.12) }), nudge = [0, 0.35, -0.2, 0.2, -0.24, 0.26, -0.3, 0.15, -0.15, 0.32, 0]
    tops.forEach((v, i) => { v.x += nudge[i]; v.y = crest(v.x) + 0.02 })
    // ---------- the fjord, his hat, and somebody who lives there ----------
    const foot = name.put(name.strokes[BRAVE].at(1).x, name.strokes[BRAVE].at(1).y), POOL = V(foot.x + 0.05, 0.02, 15), hat = kit.live(root); kit.disk(hat, '#e9b23b', 0.075, 0.075, 0, 0.012, 0); kit.disk(hat, '#e9b23b', 0.115, 0.02, 0, 0, 0)
    const seal = kit.live(root); kit.ball(seal, '#6f7680', 0.13, 0, 0.06, 0, 0.17, 0.13); kit.ball(seal, '#9aa1a9', 0.06, 0, 0.06, 0.11, 0.045, 0.05); kit.ball(seal, '#1b1e25', 0.018, 0, 0.09, 0.155); for (const s of [-1, 1]) { kit.ball(seal, '#14161c', 0.02, s * 0.05, 0.13, 0.1); for (const u of [0, 1]) kit.rod(seal, '#e8e4da', [s * 0.03, 0.055, 0.14], [s * 0.13, 0.035 + u * 0.03, 0.15], 0.004) }
    const rings = [0, 1].map(() => { const r = kit.ring(root, '#dff2f8', 1, 0.03); r.rotation.x = -Math.PI / 2; r.userData.keep = true; return r })

    const panting = [0.5, 0.95, 1.4, 1.85, 2.3], edge = tops[BRAVE], mid: [number, number, number] = [MID, 2.4, 10.5]
    const puff = (at: V3, n: number): void => sparks.burst(at, { n, colors: ['#ffffff', '#f4e4ea'], up: 0.9, speed: 0.6, gravity: 2.2, life: 0.8, size: 0.05 })
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 500, to: 800, dur: 3, vol: 0.05 })], ...panting.map((s, i): Cue => [s, () => sound.hiss({ from: i % 2 ? 900 : 600, to: i % 2 ? 600 : 1000, dur: 0.3, vol: 0.1 })]), [2.7, () => sound.tune('67:.5 72:.5 76:1', { bpm: 190, voice: 'brass', vol: 0.06 })],
        ...run.flatMap(({ from, to, brave, s }, i): Cue[] => brave ? [] : [[from - 0.02, () => { puff(name.put(s.at(0).x, s.at(0).y), 9); sound.note(40, { voice: 'wood', dur: 0.15, vol: 0.12 }) }], ...Array.from({ length: Math.round(s.long / 0.24) }, (_, k): Cue => [from + ((k + 0.5) / Math.round(s.long / 0.24)) * (to - from), () => { sound.hiss({ from: 2600, to: 1100, dur: 0.22, vol: 0.045 }); sound.note([62, 66, 69, 71, 74, 78, 81, 83][(i + k) % 8], { voice: 'glass', dur: 0.3, vol: 0.045 }); const a = s.at((k + 0.5) / Math.round(s.long / 0.24)); puff(name.put(a.x, a.y), 4) }]), [to, () => { const e = s.at(1); puff(name.put(e.x, e.y), 7) }]]),
        chord(sound, 3.6, [38, 50, 57, 62], { dur: 3.4, vol: 0.04 }), chord(sound, 6.9, [43, 50, 59, 62], { dur: 3, vol: 0.04 }),
        // Everybody is down. Everybody but one.
        [10.3, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.1 }); sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.1, delay: 0.35 }) }], [LAST, () => sound.glide(420, 1150, { dur: 1.5, type: 'triangle', vol: 0.08 })], [LAST + 0.5, () => sound.hiss({ from: 900, to: 3800, dur: 1.7, vol: 0.13 })],
        [FOOT, () => { sound.glide(1150, 500, { dur: 0.95, type: 'triangle', vol: 0.09 }); puff(foot, 24); sound.tune('74:.5 78:.5 81:1', { bpm: 260, voice: 'bell', vol: 0.09 }) }],
        [SPLASH, () => { sound.hiss({ from: 1600, to: 220, dur: 1, vol: 0.32 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.28 }); sparks.burst(POOL.clone().setY(0.1), { n: 70, colors: ['#ffffff', '#cfe6f2', '#9cc7de'], up: 3.4, speed: 1.2, gravity: 5, life: 1.2, size: 0.07, spread: 0.3 }) }],
        [UP, () => sound.glide(200, 520, { dur: 0.25, vol: 0.12 })], [UP + 0.15, () => sound.glide(700, 980, { dur: 0.5, type: 'triangle', vol: 0.07 })], [16.1, () => sound.glide(190, 130, { dur: 0.45, type: 'sawtooth', vol: 0.06 })], [16.7, () => { sound.tune('62:.5 66:.5 69:.5 74:2', { bpm: 230, voice: 'brass', vol: 0.09 }) }], chord(sound, 16.7, [38, 50, 57, 62], { dur: 1.3, vol: 0.05 }),
      ],
      shots: [{ at: 0, turn: 14, pitch: 14, near: 0.17, target: [MID - 3.2, 5.5, RIDGE] }, { at: 2.6, turn: 10, pitch: 12, near: 0.16, target: [MID - 3.2, 5.5, RIDGE] }, { at: 4.2, turn: 2, pitch: 22, near: 0.24, target: [MID - 2.6, 4.2, 8.9] }, { at: 7, turn: 0, pitch: 26, near: 0.37, target: mid }, { at: 9.4, turn: 0, pitch: 26, near: 0.38, target: mid }, { at: 10.3, turn: 8, pitch: 17, near: 0.115, target: [edge.x + 0.3, edge.y + 0.1, edge.z + 0.2] }, { at: LAST - 0.1, turn: 8, pitch: 17, near: 0.105, target: [edge.x + 0.3, edge.y + 0.1, edge.z + 0.2] }, { at: 12.1, turn: 0, pitch: 25, near: 0.36, target: mid }, { at: 14, turn: 0, pitch: 25, near: 0.37, target: mid }, { at: UP + 0.1, turn: 0, pitch: 24, near: 0.085, target: [POOL.x + 0.2, 0.4, POOL.z - 0.2] }, { at: 15.9, turn: 0, pitch: 24, near: 0.08, target: [POOL.x + 0.2, 0.4, POOL.z - 0.2] }, { at: 17.2, turn: 0, pitch: 25, near: 0.37, target: mid }, { at: END, turn: 0, pitch: 25, near: 0.37, target: mid }],
      light: (t) => ({ night: 0.12 * hold(t, 0, 1.4, END - 0.8, END), sky: ['#6f8fd0', '#ffc2a0'], sun: '#ffc498', much: 0.92 * hold(t, 0, 1.2, END - 0.8, END) }),
      play(t) {
        snow.value = 1
        run.forEach(({ s, wave, brave, from, far, wide, thin }, i) => {
          const { g, arms, skis } = people[i], k = far(t), top = tops[i], jump = part(t, start[i], from), end = s.at(0), beat = brave ? 0 : Math.cos(k * Math.max(2, Math.round(s.long / 0.24)) * Math.PI * 2)
          wide.shown(k * s.long); thin.forEach((b) => b.shown(k * wave.long)); g.visible = true; g.rotation.set(0, 0, 0, 'YXZ')
          // Over the ridge, hats first.
          const climb = part(t, -1.1 + dice(i, 5) * 1.3 + (brave ? 0.9 : 0), 1.4 + dice(i, 5) * 1.3 + (brave ? 0.9 : 0)), tired = hold(t, 1.4 + dice(i, 5), 1.9 + dice(i, 5), DROP - 0.6, DROP - 0.1)
          if (jump <= 0) { p.copy(top).add(V(0, -1.15 * (1 - climb), -0.75 * (1 - climb))); g.position.copy(p); g.position.y += climb < 1 ? 0.05 * Math.abs(Math.sin(t * 7 + i)) : 0; g.rotation.x = 0.25 * (climb < 1 ? 1 : 0) + 0.55 * tired + 0.08 * tired * Math.sin(t * 9 + i); arms.forEach((a, j) => { a.rotation.set(climb < 1 ? -0.9 + 0.6 * Math.sin(t * 7 + i + j * Math.PI) : -0.7 * tired - 0.2, 0, 0) })
            if (brave && t > 9.5) { g.position.z += 0.1 * hold(t, 9.8, 10.1, 10.6, 10.8); g.rotation.x = 0.5 * hold(t, 9.8, 10.1, 10.5, 10.7) - 0.12 * hold(t, 10.6, 10.75, LAST - 0.05, LAST); g.rotation.z = 0.05 * Math.sin(t * 34) * hold(t, 10.2, 10.4, LAST, LAST + 0.1) } }
          else if (k <= 0 || jump < 1) { name.put(end.x, end.y, 0.02, q); g.position.lerpVectors(top, q, jump); g.position.y += 0.5 * hop(jump, 0, 1); g.rotation.x = 0.35 * jump; arms.forEach((a, j) => a.rotation.set(-1.2, 0, (j ? 1 : -1) * 1.1 * hop(jump, 0, 1))) }
          else if (k < 1) { const a = wave.at(k), b = wave.at(Math.min(1, k + 0.02)), c = wave.at(Math.max(0, k - 0.02)); name.put(a.x, a.y, 0.025, g.position); name.put(b.x, b.y, 0, p); name.put(c.x, c.y, 0, q); p.sub(q); g.rotation.y = Math.atan2(p.x, p.z); g.rotation.x = Math.atan2(-p.y, Math.hypot(p.x, p.z)) * 0.8 + (brave ? -0.35 : 0.1); g.rotation.z = -0.3 * beat; arms.forEach((m, j) => m.rotation.set(brave ? -2.5 + 0.7 * Math.sin(t * 27 + j * 2) : -0.7 + 0.35 * Math.sin(t * 9 + j * 3), 0, brave ? (j ? 1 : -1) * 0.7 : 0)) }
          else if (!brave) { const e = s.at(1), cheer = hold(t, 12.7, 13, 14, 14.4) + hold(t, 16.5, 16.8, END, END + 1), call = hold(t, 9.9, 10.1, 10.9, 11.1); name.put(e.x, e.y, 0.02, g.position); g.position.x += i === 7 ? -0.13 : i === 8 ? 0.16 : i === 4 ? -0.16 : i === 5 ? 0.16 : 0; g.position.y += 0.1 * Math.min(1, cheer) * Math.abs(Math.sin(t * 9 + i)); g.rotation.y = t < 9.6 ? 0.9 : t < 12.3 ? 3.6 : lerp(0.2, Math.atan2(POOL.x - g.position.x, 3), 0.6); arms.forEach((m, j) => m.rotation.set(-0.2 - 2.4 * Math.min(1, cheer + call) + 0.3 * Math.sin(t * 11 + j + i) * Math.min(1, cheer + call), 0, 0)) }
          else {
            // No brakes, no snow left, plenty of fjord.
            const fly = part(t, FOOT, SPLASH), sunk = part(t, SPLASH, SPLASH + 0.25), up = part(t, UP, UP + 0.3), sit = 0.03 * Math.sin(t * 3)
            g.position.lerpVectors(foot, POOL, fly); g.position.y += 1.25 * hop(fly, 0, 1) - 0.7 * sunk + 0.46 * up * (1 + 0.25 * hop(up, 0.5, 1)) + sit * up; g.rotation.set(up > 0 ? 0 : -0.5 - 1.2 * fly, 0.25 * hold(t, 15.2, 15.5, 17, 17.3) * 2.2, 0, 'YXZ'); g.visible = sunk < 1 || up > 0; arms.forEach((m, j) => m.rotation.set(up > 0 ? -0.6 - 2 * hold(t, 16.3, 16.6, END, END + 1) : -2.6 + 0.8 * Math.sin(t * 30 + j), 0, (j ? 1 : -1) * 0.8))
          }
          skis.forEach((ski, j) => { ski.rotation.x = i === BRAVE && t > SPLASH ? -1.3 : 0; ski.visible = !(brave && t > SPLASH + 0.2); ski.position.x = (j ? 1 : -1) * (0.05 + (brave && k > 0.1 ? 0.03 : 0)) })
        })
        own.visible = t <= SPLASH; hat.visible = t > SPLASH; hat.position.copy(POOL).add(V(0.42 + 0.02 * Math.sin(t), 0.05 + 0.015 * Math.sin(t * 2.6) + 0.9 * hop(t, SPLASH, SPLASH + 0.9), -0.3)); hat.rotation.set(0.1 * Math.sin(t * 2), t * 0.3, 0.1 * Math.cos(t * 2.3))
        // The seal has put on the hat by the time he looks.
        const nose = ramp(t, UP + 0.3, UP + 0.7); show(seal, t > UP + 0.3 ? 1 : 0, 1.25); seal.position.set(POOL.x + 0.42, lerp(-0.4, 0.05, nose) + 0.012 * Math.sin(t * 2.6), POOL.z - 0.3); seal.rotation.y = lerp(0.2, -1.1, hold(t, 15.6, 15.9, 17, 17.4)); if (nose > 0.3) { hat.position.set(seal.position.x, seal.position.y + 0.21, seal.position.z); hat.rotation.set(0.08, seal.rotation.y, 0) }
        rings.forEach((r, i) => { const k = part(t, SPLASH + i * 0.3, SPLASH + 1.1 + i * 0.3); r.visible = k > 0 && k < 1; r.position.set(POOL.x, 0.055, POOL.z); r.scale.set(0.15 + 0.75 * k, 0.15 + 0.75 * k, 0.3 * (1 - k) + 0.01) })
      },
    }
  },
})
type V3 = T.Vector3
