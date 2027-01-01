import * as T from 'three'
import type { Roof } from '@/engine/cars'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, onLand, pen, steer } from '@/engine/stagecraft'
import { ground } from '../ground'
import { NAME, TREE, county, draped, hand, hush, over, reachOf, repaint } from '../stage'

export const title = 'Nobody overtakes the plough'

/** A lorry with a plough in front, 0.62 long, looking along +x. */
function lorry(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), orange = '#f08a24', dark = '#2a2730'
  kit.box(g, dark, 0.56, 0.045, 0.13, -0.03, 0.045, 0); kit.box(g, orange, 0.16, 0.17, 0.17, 0.14, 0.08, 0); kit.box(g, '#2c3a55', 0.02, 0.07, 0.15, 0.215, 0.155, 0); for (const s of [-1, 1]) kit.box(g, '#2c3a55', 0.08, 0.06, 0.01, 0.15, 0.16, s * 0.083)
  kit.cut(g, orange, [[-0.31, 0.09], [0.04, 0.09], [0.04, 0.2], [-0.34, 0.2]], 0.17); kit.box(g, '#b98a58', 0.3, 0.02, 0.13, -0.145, 0.195, 0)
  for (const x of [0.15, -0.12, -0.23]) for (const s of [-1, 1]) { const w = kit.disk(g, dark, 0.05, 0.04, x, 0.05, s * 0.07 - 0.02, 0.05, 12); w.rotation.x = Math.PI / 2 }
  for (const s of [-1, 1]) { kit.ball(g, kit.lit('#fff3c8'), 0.018, 0.228, 0.1, s * 0.06); kit.rod(g, '#e8e4da', [0.225, 0.12, s * 0.088], [0.26, 0.24, s * 0.1], 0.006) }
  const blade = kit.live(g, 0.31, 0.03, 0), curve = kit.cut(blade, '#ffc23c', [[0.0, 0], [0.02, 0], [0.015, 0.05], [0.045, 0.13], [0.025, 0.135], [-0.005, 0.06]], 0.32); void curve; kit.box(blade, dark, 0.025, 0.014, 0.32, 0.005, -0.004, 0); kit.rod(g, dark, [0.2, 0.06, 0], [0.31, 0.08, 0], 0.02)
  const lamp = kit.live(g, 0.12, 0.27, 0); kit.box(lamp, kit.lit('#ffae2a'), 0.05, 0.03, 0.13); const glow = kit.halo(g, '#ff9a20', 1.1, 0.12, 0.3, 0, { strength: 0.9, always: true }), beam = kit.halo(g, '#ffe9ae', 0.9, 0.5, 0.08, 0, { strength: 0.5, always: true })
  return Object.assign(g, { blade, lamp, glow, beam })
}

export default defineFinale({
  text: 'The snow around Gävle in December 1998 was one of the worst falls ever recorded in Sweden: 131 centimetres deep in the town, and 132 in Hedesunda, to the south. At the same moment parts of the coast farther north had bare ground.',
  source: 'https://www.smhi.se/kunskapsbanken/meteorologi/omfattande-snofall/snofallet-i-gavle-4-7-december-1998',

  // The plough comes along the real road from Hudiksvall to Ljusdal with everybody behind it. It turns off through the woods, and they follow it round every bend of the name, because nobody overtakes the plough. One of them has had enough.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), top = draped(over()), foot = over(); hush(stage)
    const TURN = 2.3, WRITE = 4.6, DONE = 12.2, PASS = 13.1, HIT = 13.75, ON = 15, END = 18.9, AT: [number, number] = [-3.5, -5.85], WIDE = 10.3
    const sheet = onLand(stage, NAME, top, { at: AT, wide: WIDE }), S = sheet.size, put = (x: number, y: number, z = 0, out = V()) => sheet.put(x, y, z, out), strokes = sheet.strokes.filter((s) => s.long > 0.1), way = pen(strokes, 0)

    // ---------- one long way: the real road, over the hills, the name, and home ----------
    const road = [...land.way('r84').pts.filter((p) => p.x < 6 && p.x > 0.2), ...land.way('r84w').pts.filter((p) => p.x < -0.6 && p.x > -4.2)], a = way.at(0), z = way.at(way.long), G = put(a.x, a.y), last = put(z.x, z.y), low = AT[1] + S * 0.5 + 0.42
    const smooth = (pts: [number, number][], step = 0.06) => { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => V(x, 0, y)), false, 'centripetal'), n = Math.ceil(c.getLength() / step); return c.getSpacedPoints(n) }
    const go = smooth([...road.filter((_, i) => i % 4 === 0).map((p): [number, number] => [p.x, p.z]), [-5.2, -7.95], [-6.4, -7.15], [G.x, G.z]]), name = Array.from({ length: Math.ceil((way.long * S) / 0.06) + 1 }, (_, i, l = Math.ceil((way.long * S) / 0.06)) => { const p = way.at((i / l) * way.long); return put(p.x, p.y).setY(0) }), home = smooth([[last.x, last.z], [last.x - 0.35, last.z + 0.06], [last.x - 0.5, last.z + 0.42], [last.x - 0.42, low - 0.15], [last.x - 0.95, low + 0.05], [AT[0], low + 0.05], [AT[0] - WIDE / 2 - 0.2, low], [AT[0] - WIDE / 2 - 0.75, low + 0.75]])
    const trail = [...go, ...name.slice(1), ...home.slice(1)], far = [0]; for (let i = 1; i < trail.length; i++) far.push(far[i - 1] + trail[i].distanceTo(trail[i - 1])); const A = far[go.length - 1], B = far[go.length + name.length - 2], ALL = far[far.length - 1], paper = way.long * S / (B - A)
    const spot = (d: number, out: T.Vector3) => { const x = Math.min(ALL, Math.max(0, d)); let lo = 0, hi = far.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (far[m] <= x) lo = m; else hi = m } return out.lerpVectors(trail[lo], trail[hi], (x - far[lo]) / (far[hi] - far[lo] || 1)) }, GAP = 0.43, FIRST = 3.7, REST = B - 0.34
    const drive = (t: number) => t < TURN ? FIRST + 0.85 * t : t < DONE ? lerp(FIRST + 0.85 * TURN, REST, ((k) => (k < 0.1 ? 0.35 * k + (0.65 * k * k) / 0.2 : k > 0.95 ? 0.9525 * 1.0 + (k - 0.95) - ((k - 0.95) ** 2) / 0.1 - 0.0175 : k - 0.0325) / 0.96)(part(t, TURN, DONE))) : lerp(REST, ALL - 0.6, ramp(t, ON, END + 0.7)), written = (t: number) => ((drive(t) + 0.3 - A) * paper) / S
    const dark = band(root, strokes, way.starts, new T.MeshStandardMaterial({ color: '#2f394f', roughness: 0.75 }), { half: 0.092, z: 0.026, put, step: 0.04 })
    const lumps = (() => { const n = Math.floor(way.long / 0.045); return Array.from({ length: n * 2 }, (_, k) => { const d = (Math.floor(k / 2) + 0.5) * 0.045, s = k % 2 ? 1 : -1; if (!way.down(d)) return null; const p = way.at(d), w = way.way(d), x = p.x - w.y * 0.15 * s, y = p.y + w.x * 0.15 * s; if (strokes.some((q) => { for (let u = 0; u <= 30; u++) { const e = q.at(u / 30); if (Math.hypot(e.x - x, e.y - y) < 0.125) return true } return false })) return null; return { p: put(x, y, 0.005), d, r: 0.05 + 0.03 * dice(k, 1) } }).filter((l) => !!l) })(), bank = crowd(root, new T.IcosahedronGeometry(1, 1), lumps.length, new T.MeshStandardMaterial({ color: '#f2f7ff', roughness: 0.95 }))
    // The dots are too small for a lorry. Two with spades have them ready in time.
    const diggers = sheet.strokes.filter((s) => s.long <= 0.1).map((s, i) => { const p = s.at(0.5), at = put(p.x, p.y + 0.04, 0.026), g = kit.live(root, at.x, at.y, at.z), m = kit.disk(g, '#2f394f', 0.1 * S, 0.01, 0, 0, 0, 0.1 * S, 20); m.userData.keep = true; for (let k = 0; k < 13; k++) { const u = (k / 13) * TAU; kit.ball(g, '#f2f7ff', 0.06 + 0.03 * dice(k, i), Math.cos(u) * 0.14 * S, -0.01, Math.sin(u) * 0.14 * S) } const d = hand(kit, root, i ? 5 : 2, i ? '#c96f43' : '#4c7d62'); kit.rod(d.r, '#8a6a4c', [0, 0.1, 0.02], [0, -0.26, 0.02], 0.012); kit.box(d.r, '#c8402f', 0.13, 0.14, 0.018, 0, -0.38, 0.02); d.scale.setScalar(0.62); return { g, d, at } })

    // ---------- the plough and its followers ----------
    const plough = lorry(kit, root), BIG = 0.86, cars = ['#d8402f', '#e9e3d6', '#3f78b5', '#4f8a5a', '#e2a93a', '#7d5a93', '#c96f43', '#d8dbe0', '#2f7f74'].map((c, i) => { const g = kit.live(root), b = kit.live(g), car = kit.car(b, c); if (i) { const { y, x, long } = car.userData.roof as Roof; kit.box(car, '#f2f7ff', long - 0.01, 0.035, 0.19, x, y - 0.005, 0) } else { kit.rod(b, '#2a2730', [-0.18, 0.2, 0.09], [-0.26, 0.5, 0.09], 0.008); kit.ball(b, '#ffd23c', 0.035, -0.26, 0.51, 0.09) } b.scale.setScalar(0.5); return { g, b } })
    const DRIFT = V(last.x + 0.85, 0, last.z - 0.5); DRIFT.y = top(DRIFT.x, DRIFT.z); const heap = Array.from({ length: 30 }, (_, i) => { const u = dice(i, 1) * TAU, r = 0.2 * Math.sqrt(dice(i, 2)), b = kit.live(root); kit.ball(b, '#f6faff', 0.055 + 0.035 * dice(i, 4), 0, 0, 0); return { b, to: V(DRIFT.x + Math.cos(u) * r * 1.3, DRIFT.y + 0.0 + 0.09 * dice(i, 3) * (1 - r * 3), DRIFT.z + Math.sin(u) * r), i } }), arm = kit.live(root, DRIFT.x + 0.04, DRIFT.y + 0.08, DRIFT.z + 0.1); kit.rod(arm, '#3f6fa3', [0, 0, 0], [0, 0.17, 0], 0.024); kit.ball(arm, '#f0c09a', 0.028, 0, 0.19, 0)
    const reach = reachOf(strokes, (x, y) => put(x, y)), c = county(stage), bush = trail.filter((p, i) => i % 3 === 0 && (p.x < -4.1 || p.z > -7))
    c.aside(({ x, z: v, kind }) => (reach(x, v) < (kind === TREE ? 0.46 : 0.5) || bush.some((p) => Math.hypot(p.x - x, p.z - v) < 0.3) || Math.hypot(x - DRIFT.x, v - DRIFT.z) < 0.55 || (Math.abs(x - 2.3) < 2 && v > -7.35 && v < -6.2) || (kind === TREE && Math.abs(x - last.x) < 1.2 && v > last.z && v < last.z + 1.9) ? 0.3 : -1)); const u = repaint(stage, c, 'gavleborg plough', {}, {})
    const flakes = crowd(root, new T.IcosahedronGeometry(0.02, 0), 320, new T.MeshBasicMaterial({ color: '#ffffff' })), q0 = new T.Quaternion(), p = V(), w = V(), s = V()
    /** Stands something that points along +x on the way. */
    const place = (o: T.Object3D, d: number, half: number, up = 0) => { spot(d + half, p); spot(d - half, w); const drawn = (x: number, y: number) => Math.max(foot(x, y), top(x, y) - 0.04) + (reach(x, y) < 0.12 ? 0.05 : 0.01); p.y = Math.max(drawn(p.x, p.z), top(p.x, p.z)); w.y = Math.max(drawn(w.x, w.z), top(w.x, w.z)); o.position.lerpVectors(p, w, 0.5); o.position.y += 0.02 + up; steer(o.quaternion, s.subVectors(p, w)) }
    const near = (t: number) => { spot(drive(t) - 0.6, s); return V(s.x, foot(s.x, s.z), s.z) }, wide = { turn: -8, pitch: 48, near: 0.33, target: [AT[0] + 0.2, 0.6, AT[1] + 0.1] as [number, number, number] }, there: [number, number, number] = [last.x + 0.25, last.y + 0.1, last.z - 0.1]
    const honk = (at: number, n: number, much = 0.06): Cue => [at, () => { sound.note(n, { voice: 'brass', dur: 0.1, vol: much }); sound.note(n, { voice: 'brass', dur: 0.22, vol: much, delay: 0.15 }) }]
    return {
      seconds: END,
      cues: [
        [0, () => { sound.glide(58, 82, { dur: 2.2, vol: 0.09, type: 'sawtooth' }); sound.hiss({ from: 300, to: 700, dur: 4, vol: 0.08 }) }], honk(1.2, 77), [TURN, () => sound.glide(70, 105, { dur: 1.8, vol: 0.08, type: 'sawtooth' })], [WRITE, () => sound.hiss({ from: 350, to: 900, dur: 7.4, vol: 0.09 })],
        ...beat(TURN + 0.2, 0.5, 19, (i) => { sound.note([43, 50, 55, 50, 41, 48, 53, 48][i % 8], { voice: 'organ', dur: 0.42, vol: 0.075 }); if (i % 2) sound.note([67, 71, 74, 79, 65, 69, 72, 77][(i >> 1) % 8], { voice: 'wood', dur: 0.2, vol: 0.09 }) }), honk(6.4, 77, 0.04), honk(9.3, 77, 0.05),
        ...beat(WRITE + 0.1, 0.24, 30, (i) => { if (way.down(written(WRITE + 0.1 + i * 0.24))) sparks.burst(plough.localToWorld(V(0.34, 0.1, i % 2 ? 0.16 : -0.16)), { n: 7, colors: ['#ffffff', '#dbe6f6'], up: 1, speed: 0.7, size: 0.04 }) }),
        [DONE, () => sound.hiss({ from: 2400, to: 900, dur: 0.35, vol: 0.12 })], honk(DONE + 0.35, 77, 0.08), honk(DONE + 0.7, 79, 0.09), [PASS, () => sound.glide(110, 330, { dur: 0.6, vol: 0.1, type: 'sawtooth' })], [HIT, () => { sound.hiss({ from: 900, to: 240, dur: 0.8, vol: 0.4 }); sound.note(36, { voice: 'wood', dur: 0.5, vol: 0.3 }); sparks.burst(DRIFT.clone().setY(DRIFT.y + 0.12), { n: 60, colors: ['#ffffff', '#e6eefb'], up: 1.9, speed: 1.1, size: 0.05 }) }], [HIT + 0.65, () => sound.tune('55:.5 54:.5 53:.5 52:1.5', { bpm: 200, voice: 'brass', vol: 0.065 })],
        [ON, () => { sound.glide(62, 96, { dur: 1.2, vol: 0.1, type: 'sawtooth' }); sound.hiss({ from: 300, to: 800, dur: 3, vol: 0.07 }) }], ...[0, 1, 2, 3].map((i): Cue => honk(ON + 0.55 + i * 0.32, [72, 76, 74, 79][i], 0.035)), [ON + 1.7, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 210, voice: 'wood', vol: 0.13 })], chord(sound, ON + 2.4, [43, 55, 59, 62, 67], { dur: 1.4 }),
      ],
      shots: [
        ...follow(near, 0, TURN - 0.1, () => ({ turn: -4, pitch: 25, near: 0.115, off: [0.25, 0.15, 0] }), 0.35), { at: WRITE + 0.4, ...wide, near: 0.35 }, { at: DONE - 0.6, ...wide }, { at: PASS - 0.15, turn: 2, pitch: 31, near: 0.115, target: there }, { at: HIT + 1, turn: 4, pitch: 30, near: 0.105, target: there }, { at: ON + 0.3, turn: 2, pitch: 32, near: 0.12, target: there }, { at: ON + 2, ...wide }, { at: END, ...wide, near: 0.34 },
      ],
      light: (t) => ({ night: 0, sky: ['#5f7299', '#d9dfec'], sun: '#f2e6e0', much: hold(t, 0, 0.5, END - 0.7, END) }),
      play(t) {
        u.now.value = t; u.there.value = hold(t, 0, 0.3, END - 0.3, END); const d = drive(t), done = written(t), moving = t < DONE - 0.1 || t > ON
        dark.shown(t > DONE ? way.long : done); lumps.forEach(({ p: at, d: from, r }, i) => { const k = part(t > DONE ? way.long + 1 : done, from, from + 0.14); bank.put(i, at, q0, r * 1.15 * (k > 0 ? pop(k) : 0)) }); bank.send()
        place(plough, d, 0.2, moving ? 0.006 * Math.sin(t * 31) : 0); plough.scale.setScalar(BIG); const busy = d < A - 0.2 ? 1 : t < DONE ? (way.down(done) ? 1 : 0) : 0; plough.blade.position.y = lerp(0.1, 0.02, busy); plough.blade.rotation.y = 0.3; plough.lamp.rotation.y = t * 9; plough.glow.material.opacity = 0.2 + 0.4 * Math.max(0, Math.sin(t * 9)); plough.beam.material.opacity = 0.12
        cars.forEach(({ g, b }, i) => {
          // After what happened there is a gap in the queue, and nobody closes it.
          place(g, d - 0.62 - i * GAP, 0.1); b.rotation.set(0, 0, moving ? 0.02 * Math.sin(t * 23 + i * 2) : 0); if (i) return
          b.rotation.z += 0.09 * Math.abs(Math.sin(t * 16)) * hold(t, DONE + 0.3, DONE + 0.4, PASS, PASS + 0.1); const k = part(t, PASS, HIT); if (k <= 0) return
          const e = k * k * (3 - 2 * k) * 0.4 + k * k * 0.6, from = g.position.clone(); spot(REST - 0.62, p); from.set(p.x, top(p.x, p.z) + 0.05, p.z); p.set(from.x + 0.42, from.y, from.z + 0.02); const at = (f: number, out: T.Vector3) => out.set((1 - f) ** 2 * from.x + 2 * f * (1 - f) * p.x + f * f * DRIFT.x, lerp(from.y, DRIFT.y + 0.0, f) + 0.12 * hop(f, 0.55, 1), (1 - f) ** 2 * from.z + 2 * f * (1 - f) * p.z + f * f * DRIFT.z)
          at(e, g.position); at(Math.min(1, e + 0.02), s); at(Math.max(0, e - 0.02), w); steer(g.quaternion, s.sub(w).setY(0)); b.rotation.z = -0.3 * ramp(t, HIT - 0.1, HIT) + 0.06 * boing(t, HIT, 22, 5)
        })
        heap.forEach(({ b, to, i }) => { const k = part(t, HIT - 0.06, HIT + 0.3 + 0.25 * dice(i, 5)); b.visible = k > 0; b.position.copy(to); b.position.y += 0.4 * hop(k, 0, 1); b.scale.setScalar(Math.max(0.01, Math.min(1, k * 4))) }); arm.visible = t > HIT + 0.7; arm.scale.setScalar(Math.max(0.01, pop(part(t, HIT + 0.7, HIT + 0.95)))); arm.rotation.z = 0.55 * Math.sin(t * 9)
        diggers.forEach(({ g, d: who, at }, i) => { const side = i ? 1 : -1, k = ramp(t, WRITE - 0.2, 8), idle = ramp(t, 8, 8.3); g.visible = k > 0.01; g.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); who.position.set(at.x + side * 0.34, foot(at.x + side * 0.34, at.z - 0.06), at.z - 0.06); who.rotation.y = lerp((-side * Math.PI) / 2, 0.2, idle); who.l.rotation.x = who.r.rotation.x = -0.75 - 0.6 * Math.sin(t * 9 + i) * (1 - idle) - 1.4 * idle * Math.abs(Math.sin(t * 5 + i)) * hold(t, DONE, DONE + 0.3, END, END + 1) })
        for (let i = 0; i < flakes.n; i++) { const k = (t * (0.13 + 0.05 * dice(i, 4)) + dice(i, 1)) % 1; p.set(AT[0] + (dice(i, 2) - 0.45) * 20 - k * 2, 0.8 + 3.2 * (1 - k), AT[1] + (dice(i, 3) - 0.5) * 16); flakes.put(i, p, q0, Math.min(1, k * 8, (1 - k) * 8)) } flakes.send()
      },
    }
  },
})
