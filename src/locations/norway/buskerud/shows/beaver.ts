import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand, steer } from '@/engine/stagecraft'
import { HOUSE, NAME, TREE, bedding, clear, county, grip, isTall, repaint, seen, trace } from '../stage'

export const title = 'The beavers are one log short'

const FUR = '#7a4e2c', BELLY = '#a5744a', TAIL = '#45352f'
const face = (kit: Kit, p: T.Object3D) => { kit.ball(p, FUR, 0.075, 0, 0, 0, 0.066, 0.066); kit.ball(p, BELLY, 0.042, 0.055, -0.018, 0, 0.034, 0.044); kit.ball(p, '#2b2024', 0.016, 0.093, 0, 0); kit.box(p, '#ff9d3c', 0.012, 0.034, 0.032, 0.084, -0.062, 0); for (const k of [-1, 1]) { kit.ball(p, '#17131a', 0.011, 0.053, 0.026, k * 0.041); kit.ball(p, '#5d3a20', 0.02, -0.02, 0.062, k * 0.048) } }
const torso = (kit: Kit, p: T.Object3D) => { kit.ball(p, FUR, 0.12, 0, 0.115, 0, 0.1, 0.092); kit.ball(p, BELLY, 0.08, 0.05, 0.1, 0, 0.075, 0.07); for (const x of [-0.05, 0.065]) for (const k of [-1, 1]) kit.ball(p, '#4a2f1c', 0.03, x, 0.02, k * 0.06, 0.02, 0.02) }

export default defineFinale({
  text: 'Everybody with timber in the rivers above Drammen hammered his own mark into it, so that the logs could be told apart at the bottom. There were about 600 marks, and a log driver had to know some 140 of them by sight. Beavers manage with none.',
  source: 'https://no.wikipedia.org/wiki/T%C3%B8mmerfl%C3%B8ting',

  // Early morning on Krøderen. A log driver is asleep on his log, while beavers help themselves to all the others and build a name on the heath below Høgevarde. In the D one log is missing, and there is only one left. They fetch that too, very gently, with the man on it. The chief is so pleased that he slaps his tail, and beavers should not do that near somebody who sleeps.
  show(stage) {
    const { kit, root, sound, perform } = stage, tall = isTall(), LAID = 3.4, COUNT = 9.75, LOOK = 10.75, SURFACE = 11.0, LIFT = 11.9, DOWN = 14.2, SLAP = 15.05, SAFE = 16.35, WIDE = 17.45, END = 19.5, WET = 0.29
    clear(stage, [-2, -5.95, 7.2, -3.4]); const land = county(stage), p = V(), a = V(), b = V(), q = new T.Quaternion(), r = new T.Quaternion(), UP = V(0, 1, 0), SIDE = V(0, 0, 1)
    const name = onLand(stage, NAME, land.ground, { at: [1.75, -4.85], wide: 6.4 }), W = name.wide / 2, xz = (x: number, y: number): P2 => { const v = name.put(x, y); return [v.x, v.z] }

    // ---------- every stroke in logs: one long one where it is straight, short ones round the bends ----------
    const bits = name.strokes.flatMap((s) => { const out: { a: P2; b: P2; long: number; letter: number }[] = [], n = Math.ceil(s.long / 0.012); let from = 0; for (let i = 1; i <= n; i++) { const u = s.way(Math.min(0.999, (from + 0.6) / n)), v = s.way(Math.min(0.999, (i + 0.4) / n)); if (i < n && Math.acos(Math.min(1, Math.max(-1, u.x * v.x + u.y * v.y))) < 0.72) continue; const A = xz(s.at(from / n).x, s.at(from / n).y), B = xz(s.at(i / n).x, s.at(i / n).y), long = Math.hypot(B[0] - A[0], B[1] - A[1]); if (long > 0.07) out.push({ a: A, b: B, long, letter: s.letter }); from = i } return out })
    const gap = bits.find((s) => s.letter === 7)!, mine = bits.filter((s) => s !== gap), N = mine.length, EVERY = (COUNT - 0.5 - LAID) / N
    const river = new T.CatmullRomCurve3(([[-0.73, -7.79], [0.35, -7.61], [1.38, -7.65], [2.18, -8.33], [3.21, -7.95], [4.24, -8.07], [4.9, -8.0], [5.35, -7.65], [5.75, -7.15], [6.3, -6.72], [6.6, -6.3], [6.52, -5.95], [6.55, -5.6]] as P2[]).map(([x, z]) => V(x, 0, z)), false, 'centripetal'), RIVER = river.getLength(), FLOW = 1.5
    const chief = name.put(W + 0.42, -0.02), bed4 = ([[-1.3, -4], [0.3, -4], [1.9, -4], [3.5, -4], [4.9, -4]] as P2[]), ink = trace(bits.flatMap((s) => Array.from({ length: Math.ceil(s.long / 0.03) + 1 }, (_, k, n = Math.ceil(s.long / 0.03)): [number, number, number] => [lerp(s.a[0], s.b[0], k / n), lerp(s.a[1], s.b[1], k / n), s === gap ? DOWN : LAID + mine.indexOf(s) * EVERY ])), 0.75)
    const { bed, floor } = bedding(land, (x, z) => Math.min(ink.near(x, z), Math.max(0, Math.hypot(x - chief.x, z - chief.z) - 0.2), ...bed4.map(([u, v]) => Math.max(0, Math.hypot((x - u) * 0.6, z - v) - 0.1))), 0.93, 0.3, 0.72)
    land.aside((x, z, kind) => (kind === TREE || kind === HOUSE) && x > -2 && x < 7.1 && (z > -5.95 && z < -3.05 || (kind === TREE && Math.hypot(x - 7.4, z + 5.6) < 1.2)) ? 0 : -1)
    const now = { value: 0 }, there = { value: 0 }
    repaint(stage, land, 'buskerud beaver', { ink: ink.map, box: ink.box, bed, now, there }, {
      head: 'uniform sampler2D ink,bed;uniform vec4 box;uniform float now,there;', shape: 'vec2 at=home.z==1.||home.z==3.?home.xy:w.xz;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;',
      color: 'if(home.z==0.){vec2 r=rd(ink,box,w.xz);if(r.x<.5){float n=ns(w.xz*8.),k=smoothstep(0.,.3,now-r.y)*there*(1.-smoothstep(.13,.22+.1*n,r.x));c=mix(c,mix(vec3(.16,.13,.08),vec3(.24,.20,.10),ns(w.xz*22.)),k*.86);}}',
    })
    const wet = (x: number, z: number) => Math.max(WET, land.ground(x, z)) + 0.02

    // ---------- the timber, and who is under it ----------
    const LOG = 0.056, bar = mould((g) => { const m = kit.disk(g, '#f4e2bd', LOG, 0.86, 0, -0.43, 0, LOG, 9); m.rotation.y = 0.2; for (const s of [-1, 1]) { const c = kit.cone(g, '#dfa869', LOG, 0.07, 0, 0.43, 0, 9); if (s < 0) { c.rotation.x = Math.PI; c.position.y = -0.43 - (c.position.y - 0.43) } } kit.disk(g, '#c8372d', LOG + 0.002, 0.045, 0, 0.3, 0, LOG + 0.002, 9); g.rotation.z = -Math.PI / 2 }), logs = crowd(root, bar, N)
    const runs = mine.map((s, i) => {
      const c: P2 = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2], pts = [V(6.55, 0, -5.6), V(6.1, 0, -5.68), V(5.6, 0, -5.7), ...(c[0] < 4.6 ? [V((5.6 + c[0] + 0.5) / 2, 0, -5.7), V(c[0] + 0.5, 0, -5.68)] : []), V(c[0], 0, c[1])], curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), long = curve.getLength(), at = LAID + i * EVERY, go = at - long / 3.3, end = curve.getTangentAt(1); let dx = (s.b[0] - s.a[0]) / s.long, dz = (s.b[1] - s.a[1]) / s.long; if (dx * end.x + dz * end.z < 0) { dx = -dx; dz = -dz }
      return { curve, long, at, go, dir: V(dx, 0, dz), size: V(s.long * 1.02 + 0.03, 1, 1), c, wide: s.long, lane: i % 2 ? -0.17 : -0.03 }
    })
    const carriers = runs.flatMap((run, i) => (run.wide > 0.6 ? [-0.3, 0.3] : [0]).map((o) => ({ i, o: o * run.wide }))), M = carriers.length, EXTRA = 6, bodies = crowd(root, mould((g) => torso(kit, g)), M + EXTRA), heads = crowd(root, mould((g) => face(kit, g)), M + EXTRA), tails = crowd(root, mould((g) => { kit.ball(g, TAIL, 0.1, -0.09, 0, 0, 0.014, 0.056) }), M + EXTRA)
    // Everybody gets a seat straight below the letter that he worked on.
    const seats = [...carriers.keys()].sort((m, n) => runs[carriers[m].i].c[0] - runs[carriers[n].i].c[0]), seat = new Map(seats.map((who, k) => { const row = k % 3, x = lerp(-1.45, 4.95, (k + 0.5) / M), z = -3.98 + row * 0.24 + 0.05 * dice(k, 2); return [who, V(x, floor(x, z), z)] as const }))
    const heading = (x: number, z: number) => -Math.atan2(z, x)
    /** A beaver of the crowd: where, which way, how far he stands up on his hind legs, and where he looks. */
    const pose = (k: number, at: T.Vector3, way: number, rear: number, look: number, nod: number, size = 1, flat = 0) => { q.setFromAxisAngle(UP, way); r.setFromAxisAngle(SIDE, rear * 0.85); q.multiply(r); bodies.put(k, at, q, V(size, size * (1 - 0.5 * flat), size)); a.set(0.115, 0.175 * (1 - 0.6 * flat), 0).multiplyScalar(size).applyQuaternion(q).add(at); b.set(-0.1, 0.055, 0).multiplyScalar(size).applyQuaternion(q).add(at); q.setFromAxisAngle(UP, look); r.setFromAxisAngle(SIDE, nod); q.multiply(r); heads.put(k, a, q, size); q.setFromAxisAngle(UP, way); r.setFromAxisAngle(SIDE, 0.25 * (1 - rear)); q.multiply(r); tails.put(k, b, q, size) }

    // ---------- the last log, with its owner ----------
    const cot = kit.live(root), BIG = 0.066, L = gap.long * 0.87; { const m = kit.disk(cot, '#f4e2bd', BIG, L - 0.12, 0, 0, 0, BIG, 11); m.rotation.z = -Math.PI / 2; m.position.set(0, 0, 0); for (const s of [-1, 1]) { const c = kit.cone(cot, '#dfa869', BIG, 0.09, 0, 0, 0, 11); c.rotation.z = -s * Math.PI / 2; c.position.set(s * (L / 2 - 0.02), 0, 0) } const k = kit.disk(cot, '#c8372d', BIG + 0.003, 0.05, 0, 0, 0, BIG + 0.003, 11); k.rotation.z = Math.PI / 2; k.position.set(-L / 2 + 0.14, 0, 0) }
    const roll = kit.live(cot, 0, BIG, 0), back = kit.live(roll, -0.08, 0.055, 0), man = kit.person(back, 0, -0.17, 0, { coat: '#c8553d', trousers: '#39465e', hair: '#8a5a34', size: 0.95 }); man.g.rotation.y = -Math.PI / 2; kit.ball(man.head, '#8a5a34', 0.055, 0, 0.0, 0.055, 0.045, 0.04)
    const hat = kit.live(man.head); { const m = kit.lathe(hat, '#e7c670', [[0, 0.085], [0.05, 0.08], [0.072, 0.02], [0.135, 0.0], [0.13, -0.008], [0, -0.004]], 0, 0, 0, 16); m.castShadow = true; kit.disk(hat, '#3f6fa8', 0.073, 0.018, 0, 0.012, 0, 0.069, 16) }
    const BED = V(6.76, WET + 0.035, -6.12), home = V((gap.a[0] + gap.b[0]) / 2, 0, (gap.a[1] + gap.b[1]) / 2 + 0.11), haul = new T.CatmullRomCurve3([BED.clone().setY(0), V(6.62, 0, -5.75), V(6.25, 0, -5.62), V(5.6, 0, -5.72), V(4.7, 0, -5.6), home], false, 'centripetal'), UPSCREEN = V(gap.b[0] - gap.a[0], 0, gap.b[1] - gap.a[1]).normalize(), DRIFT = V(-0.32, 0, -1).normalize()
    const boss = kit.live(root), trunk = kit.live(boss); torso(kit, trunk); const head = kit.live(trunk, 0.05, 0.25, 0); face(kit, head); const flap = kit.live(boss, -0.09, 0.045, 0); kit.ball(flap, TAIL, 0.12, -0.11, 0, 0, 0.016, 0.068); const arms = [-1, 1].map((s) => { const m = kit.live(trunk, 0.06, 0.17, s * 0.075); kit.rod(m, FUR, [0, 0, 0], [0, -0.1, 0], 0.02); kit.ball(m, '#4a2f1c', 0.022, 0, -0.11, 0); return m }); { kit.disk(head, '#c8372d', 0.05, 0.03, -0.01, 0.055, 0, 0.044, 12); kit.ball(head, '#c8372d', 0.045, -0.01, 0.085, 0, 0.022); kit.box(head, '#a32a22', 0.045, 0.01, 0.07, 0.048, 0.056, 0) }
    chief.y = floor(chief.x, chief.z); boss.position.copy(chief); const drops = crowd(root, mould((g) => kit.ball(g, '#e6f5fb', 0.013)), 40)

    const wide: [number, number, number] = tall ? [2.0, 1, -4.7] : [2.2, 1, -4.7], lake: [number, number, number] = [BED.x - 0.05, WET + 0.16, BED.z], dee: [number, number, number] = [home.x + 0.48, chief.y + 0.18, home.z + 0.05]
    const STEP = [57, 60, 64, 60, 55, 60, 64, 67, 57, 60, 65, 69, 55, 59, 62, 67]
    return {
      seconds: END,
      cues: [
        ...[0.15, 1.75, 11.05, 12.6, 17.7].flatMap((s): [number, () => void][] => [[s, () => sound.hiss({ from: 260, to: 620, dur: 0.6, vol: 0.13 })], [s + 0.75, () => sound.hiss({ from: 1500, to: 700, dur: 0.6, vol: 0.05 })]]),
        ...beat(1.3, 0.125, 66, (i) => { sound.note(STEP[(i >> 1) % 16] - (i % 2 ? 0 : 12), { voice: 'wood', dur: 0.07, vol: i % 4 === 0 ? 0.16 : 0.08 }) }), ...runs.map((s, i): [number, () => void] => [s.at, () => sound.note(69 + [0, 3, 5, 7, 10, 12][i % 6] + (i > N / 2 ? 5 : 0), { voice: 'wood', dur: 0.12, vol: 0.12 })]),
        [COUNT + 0.15, () => sound.note(76, { voice: 'wood', dur: 0.2, vol: 0.12 })], [COUNT + 0.5, () => sound.note(75, { voice: 'wood', dur: 0.4, vol: 0.12 })], ...beat(SURFACE, 0.12, 6, (i) => sound.note(72 + i * 2, { voice: 'glass', dur: 0.15, vol: 0.07 })),
        ...beat(LIFT + 0.1, 0.25, 9, (i) => { sound.note([45, 52, 48, 52, 45, 53, 50, 52, 45][i], { voice: 'wood', dur: 0.12, vol: 0.13 }) }), [DOWN, () => { sound.note(57, { voice: 'wood', dur: 0.2, vol: 0.18 }); sound.tune('69:.5 72:.5 76:1', { bpm: 190, voice: 'glass', vol: 0.09 }) }],
        [SLAP, () => { sound.hiss({ from: 2600, to: 300, dur: 0.16, vol: 0.32 }); sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.3 }) }], [SLAP + 0.12, () => sound.glide(420, 760, { dur: 0.14, vol: 0.06, type: 'triangle' })], [SAFE + 0.35, () => sound.hiss({ from: 900, to: 350, dur: 0.7, vol: 0.07 })], [WIDE + 0.2, () => perform('fridheim')],
        chord(sound, WIDE + 0.35, [45, 57, 64, 69, 72], { dur: 1.7 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 40, pitch: 34, near: 0.044, high: 0.05, target: lake }, { at: 1.6, turn: 36, pitch: 36, near: 0.048, high: 0.055, target: lake }, { at: 3.0, turn: -6, pitch: 46, near: 0.2, high: 0.26, target: [wide[0] + 0.9, 1, wide[2] - 0.3] }, { at: 4.4, turn: -13, pitch: 47, near: 0.192, high: 0.25, target: wide }, { at: COUNT - 0.6, turn: -13, pitch: 47, near: 0.192, high: 0.25, target: wide },
        { at: COUNT + 0.15, turn: -9, pitch: 38, near: 0.058, high: 0.066, target: dee }, { at: LOOK - 0.2, turn: -9, pitch: 38, near: 0.056, high: 0.066, target: dee }, { at: SURFACE + 0.25, turn: 30, pitch: 38, near: 0.05, high: 0.058, target: lake }, { at: LIFT + 0.1, turn: 24, pitch: 40, near: 0.055, high: 0.062, target: lake }, { at: DOWN - 0.6, turn: -8, pitch: 40, near: 0.066, high: 0.074, target: [dee[0], dee[1], dee[2] - 0.15] },
        { at: SLAP - 0.2, turn: -7, pitch: 35, near: 0.052, high: 0.062, target: dee }, { at: WIDE - 0.1, turn: -7, pitch: 35, near: 0.05, high: 0.06, target: dee }, { at: WIDE + 0.85, turn: -13, pitch: 47, near: 0.185, high: 0.245, target: wide }, { at: END, turn: -13, pitch: 47, near: 0.18, high: 0.24, target: wide },
      ]),
      light: (t) => ({ night: 0.26 * hold(t, 0, 0.6, END - 0.6, END), sky: ['#8fa6cf', '#ffd9b8'], sun: '#ffd2a0', much: 0.8 * hold(t, 0, 0.6, END - 0.6, END) }),
      play(t) {
        there.value = hold(t, 0, 0.35, END - 0.35, END); now.value = t; const scare = hold(t, SLAP + 0.12, SLAP + 0.2, SAFE, SAFE + 0.35), breath = Math.sin(((t - 0.15) / 1.55) * TAU), still = there.value
        const way = V(), at = V(), tip = V(), tail = V(), where = runs.map(() => V()), dirs = runs.map(() => V())
        runs.forEach((s, i) => {
          const d = (t - s.go) * 3.3; let y: number
          if (d < 0) { const e = Math.max(0.002, 1 + (d / 3.3) * FLOW / RIVER); river.getPointAt(e, at); river.getTangentAt(e, way); const lane = s.lane * ramp(at.x, 4.6, 5.8) * ramp(-d, 0, 0.8); at.x -= way.z * -lane; at.z += way.x * -lane; y = wet(at.x, at.z) + 0.008 * Math.sin(t * 4 + i); if (e <= 0.0021) y -= 0.4 } else { const e = Math.min(1, d / s.long); s.curve.getPointAt(e, at); s.curve.getTangentAt(e, way); way.lerp(s.dir, ramp(e, 1 - Math.min(0.9, 0.7 / s.long), 1)).normalize(); const up = 0.235 * ramp(d, 0, 0.35) * (1 - part(t, s.at, s.at + 0.13) ** 2); y = d < 0.35 ? lerp(wet(at.x, at.z), floor(at.x, at.z) + up, ramp(d, 0, 0.35)) : floor(at.x, at.z) + up + 0.05 + 0.012 * Math.sin(t * 24 + i) * (t < s.at ? 1 : 0) }
          at.y = y; where[i].copy(at); dirs[i].copy(way); if (d >= s.long) { tip.copy(at).addScaledVector(way, s.wide * 0.42); tail.copy(at).addScaledVector(way, -s.wide * 0.42); way.y = (floor(tip.x, tip.z) - floor(tail.x, tail.z)) / (s.wide * 0.84) } logs.put(i, at, steer(q, way), p.copy(s.size).multiplyScalar(still + 0.001))
        }); logs.send()
        const eye = heading(0, -1), all = ramp(t, COUNT + 0.1, COUNT + 0.35), toLake = ramp(t, COUNT + 0.62, COUNT + 0.85)
        carriers.forEach(({ i, o }, k) => {
          const s = runs[i], d = (t - s.go) * 3.3, own = seat.get(k)!; at.copy(where[i]).addScaledVector(dirs[i], o); let w = heading(dirs[i].x, dirs[i].z), rear = 0, look = w, nod = 0.1, size = still * 0.95 * ramp(t, s.go - 0.7, s.go - 0.4)
          if (d < 0) at.y = wet(at.x, at.z) - 0.13; else if (t < s.at + 0.12) at.y = lerp(wet(at.x, at.z) - 0.1, floor(at.x, at.z), ramp(d, 0, 0.35)) + 0.012 * Math.abs(Math.sin(t * 24 + k)); else {
            const far = Math.hypot(own.x - at.x, own.z - at.z), e = part(t, s.at + 0.12, s.at + 0.12 + far / 2 + 0.1), x = at.x, z = at.z; at.set(lerp(x, own.x, e), 0, lerp(z, own.z, e)); at.y = floor(at.x, at.z) + (e < 1 ? 0.06 * Math.abs(Math.sin(t * 18 + k)) + 0.1 * hop(e, 0, 0.3) : 0); const run = heading(own.x - x, own.z - z), sit = ramp(e, 0.85, 1), cry = heading(chief.x - at.x, chief.z - at.z), sea = heading(6.7 - at.x, -6.1 - at.z)
            w = lerp(run, eye + 0.25 * (dice(k, 6) - 0.5), sit); rear = sit * 0.8; look = lerp(lerp(w, cry, all * (0.6 + 0.3 * dice(k, 7))), sea, toLake * 0.7); nod = 0.12 * sit; at.y += 0.05 * Math.abs(Math.sin(t * 9 + k * 1.3)) * hold(t, DOWN + 0.15, DOWN + 0.4, SLAP - 0.1, SLAP) + 0.012 * sit * Math.max(0, breath) * ramp(t, WIDE - 0.3, WIDE); rear *= 1 - scare; nod *= 1 - scare }
          pose(k, at, w, rear, look, nod, Math.max(0.001, size), scare)
        })

        // ---------- the one that is left ----------
        const e = ramp(t, LIFT, DOWN - 0.1) * 0.35 + part(t, LIFT + 0.05, DOWN - 0.1) * 0.65, up = ramp(t, LIFT - 0.3, LIFT + 0.2) * (1 - ramp(t, DOWN - 0.1, DOWN + 0.12)); haul.getPointAt(Math.min(1, e), at); way.copy(DRIFT).lerp(V(-0.75, 0, -0.65), hold(e, 0.1, 0.35, 0.5, 0.8)).lerp(UPSCREEN, ramp(e, 0.5, 0.95)).normalize()
        const ends = [1, -1].map((s) => { p.copy(at).addScaledVector(way, s * L * 0.36); return lerp(WET + 0.035, floor(p.x, p.z) + 0.06, ramp(e, 0.02, 0.22)) }); at.y = Math.max((ends[0] + ends[1]) / 2, lerp(WET, floor(at.x, at.z) + 0.06, ramp(e, 0.02, 0.22))) + 0.19 * up + 0.012 * Math.sin(t * 2.4) * (t < LIFT ? 1 : 0) + 0.01 * Math.sin(t * 12.5) * up; way.y = (ends[0] - ends[1]) / (L * 0.72); cot.position.copy(at); steer(cot.quaternion, way); cot.scale.setScalar(still + 0.001)
        const lay = V().copy(way).setY(0).normalize(), across = V(-lay.z, 0, lay.x)
        for (let i = 0; i < EXTRA; i++) {
          const o = ((i % 3) - 1) * 0.33 * L, side = i < 3 ? 1 : -1, go = ramp(t, DOWN + 0.05, DOWN + 0.55), wait = 0.24 * (1 - ramp(t, LIFT - 0.45, LIFT - 0.05)); p.copy(at).addScaledVector(lay, o).addScaledVector(across, side * (0.085 + wait)); const y0 = WET - 0.1 - 0.16 * (1 - ramp(t, SURFACE + i * 0.12, SURFACE + 0.18 + i * 0.12)), away = [[4.7, -5.62], [4.36, -5.66], [5.02, -5.5], [5.5, -4.5], [5.3, -4.28], [5.72, -4.75]][i], u = lerp(p.x, away[0], go), v = lerp(p.z, away[1], go), gy = floor(u, v)
          p.set(u, lerp(y0, gy, ramp(e, 0.02, 0.2)) + 0.015 * Math.abs(Math.sin(t * 12.5 + i * 1.6)) * up + 0.05 * Math.abs(Math.sin(t * 9 + i)) * hold(t, DOWN + 0.55, DOWN + 0.65, SLAP - 0.1, SLAP), v); const see = heading(home.x - u, home.z - v), w = lerp(heading(lay.x, lay.z), see, go), peer = heading(-across.x * side, -across.z * side); pose(M + i, p, w, 0.8 * go * (1 - scare), lerp(peer, w, ramp(t, LIFT - 0.2, LIFT + 0.1)), 0.15 * (1 - scare), Math.max(0.001, still * (t < SURFACE - 0.1 ? 0 : 1)), scare)
        }
        for (const c of [bodies, heads, tails]) c.send()
        for (let i = 0; i < drops.n; i++) { const k = (i % 6), s = SURFACE + k * 0.12 + 0.05, g = part(t, s, s + 0.5), w = dice(i) * TAU; p.copy(BED).addScaledVector(DRIFT, ((k % 3) - 1) * 0.33 * L); p.x += (k < 3 ? 1 : -1) * 0.32 + Math.cos(w) * 0.13 * g; p.z += Math.sin(w) * 0.13 * g; p.y = WET + 0.5 * g * (1 - g) * (0.5 + dice(i, 1)); drops.put(i, p, q.identity(), g > 0 && g < 1 ? 1 : 0) } drops.send()
        // Up he sits, sees a mountain and sixty beavers who are not there, and goes on with what he was doing.
        const sit = ramp(t, SLAP + 0.12, SLAP + 0.26) * (1 - ramp(t, SAFE - 0.15, SAFE + 0.3)), over = ramp(t, SAFE + 0.4, SAFE + 0.85); back.rotation.z = -Math.PI / 2 * (1 - sit); roll.rotation.x = -1.15 * over; back.position.y = 0.055 + 0.02 * over; for (const l of [man.legL, man.legR]) l.rotation.x = -1.35 * sit - 0.45 * over
        for (const [i, m] of [man.armL, man.armR].entries()) { m.scale.setScalar(1); m.rotation.set(-0.95 * sit, 0, 0); if (sit < 0.4) grip(m, V((i ? 1 : -1) * 0.03, 0.235 + 0.02 * i, 0.105 + 0.006 * breath)) } man.head.rotation.set(0, 0.75 * Math.sin((t - SLAP - 0.3) * 6.2) * hold(t, SLAP + 0.35, SLAP + 0.5, SAFE - 0.3, SAFE - 0.1), 0)
        const off = sit; hat.position.set(0, lerp(0.06, 0.105, off) + 0.22 * hop(t, SLAP + 0.1, SLAP + 0.42), lerp(0.088 + 0.014 * Math.max(0, breath), -0.01, off)); hat.rotation.set(lerp(Math.PI / 2 - 0.12 * Math.max(0, breath), -0.12, off), 0, 0)
        // ---------- the chief ----------
        const point = hold(t, COUNT + 0.05, COUNT + 0.2, COUNT + 0.65, COUNT + 0.8), glad = hold(t, DOWN + 0.1, DOWN + 0.3, SLAP - 0.15, SLAP), oops = hold(t, SLAP + 0.15, SLAP + 0.22, SAFE + 0.5, SAFE + 0.8), hush = hold(t, SAFE + 0.45, SAFE + 0.65, END - 0.5, END), here = ramp(t, 3, 3.4) * still, L0 = heading(-1, 0.35)
        boss.scale.setScalar(1.3 * here + 0.001); boss.position.y = chief.y + 0.07 * Math.abs(Math.sin(t * 9.5)) * glad; boss.rotation.y = L0 ; trunk.rotation.z = 0.35 - 0.12 * oops + 0.07 * boing(t, SLAP, 18, 5); trunk.scale.set(1, 1 - 0.14 * oops, 1)
        head.rotation.set(0, 0.5 * Math.sin(t * 2.3) * (t < COUNT ? 1 : 0) + 1.1 * hold(t, COUNT + 0.6, COUNT + 0.8, LOOK + 0.3, LOOK + 0.6) * -1 + 1.25 * ramp(t, SAFE + 0.4, SAFE + 0.6), -0.3 - 0.25 * point + 0.15 * glad)
        flap.rotation.z = 0.15 - 1.25 * hold(t, SLAP - 0.32, SLAP - 0.1, SLAP - 0.05, SLAP) + 0.12 * boing(t, SLAP, 30, 7)
        arms.forEach((m, i) => m.rotation.set((i ? -1 : 1) * 0.1, 0, 0.6 + 0.9 * point * i + 1.1 * glad + (i ? 1.55 : 0.5) * Math.max(hush, oops * 0.9)))
      },
    }
  },
})
