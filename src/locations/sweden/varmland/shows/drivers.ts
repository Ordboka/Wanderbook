import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand } from '@/engine/stagecraft'
import { nearest } from '../../land'
import { ground } from '../ground'
import { log } from '../models'
import { NAME, floor, phone, quiet, spans, worker } from '../stage'

export const title = 'The log drivers and the last log'
const LAKE = 0.17, AT: [number, number] = [3.78, 12.0]

export default defineFinale({
  text: 'The Swedes have a song about how lovely it is here, “Ack Värmeland, du sköna”. The words were written in 1822, to a tune from Östergötland, on the other side of the country. And that one had come from the Netherlands.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4rmlandsvisan',

  // Timber comes down the whole of Klarälven, from the forest in the north to the great lake. One man rides along on a log, and jumps over the bridges. Four others put the logs where they belong, and he brings the last one: into the A. Then he takes off his hat and bows. One should not bow on a log.
  show(stage) {
    const { kit, root, sound, sparks } = stage, OFF = 1.5, OUT = 8.3, LATE = 11.2, HOME = 12.6, BOW = 13.1, SLIP = 14.0, SPLASH = 14.75, UP = 16.0, END = 19.2
    quiet(stage, 0, 7.6, 8.3, 17); const land = ground(), way = land.way('klaralven'), D0 = nearest(way, land.spot('raft')) + 0.1, LONG_WAY = way.long - 0.25, FAST = 3.5
    const name = onLand(stage, NAME, () => LAKE, { at: AT, wide: 5.5, own: { L: [0.6, (p) => [p([0, 1], [0, 0]), p([0.08, 0.05], [0.64, 0.05])]] } }), S = name.size, mids = spans(name.strokes).map(([a, b]) => AT[0] + ((a + b) / 2) * S), ends = spans(name.strokes), MOUTH = V(way.at(LONG_WAY).x, LAKE, way.at(LONG_WAY).z), SECOND = 5

    // ---------- the timber, two abreast ----------
    const bar = name.strokes.filter((s) => s.letter === SECOND)[1], hole = name.put(bar.at(0.5).x, bar.at(0.5).y)
    const slots = name.strokes.filter((s) => s !== bar).flatMap((s) => dots([s], 0.34).flatMap((d) => (s.long < 0.1 ? [0] : [-1, 1]).map((o) => ({ d, o, short: s.long < 0.1 })))).map(({ d, o, short }, i) => { const x = d.x - Math.sin(d.turn) * o * 0.047, y = d.y + Math.cos(d.turn) * o * 0.047; return { home: name.put(x, y), turn: d.turn, k: d.letter, y, short, i } })
    // Of every letter the lowest logs come first, so that nothing has to climb over them.
    slots.sort((a, b) => a.k - b.k || a.y - b.y)
    const each = new Map<number, number>(); slots.forEach((s) => each.set(s.k, (each.get(s.k) ?? 0) + 1)); const seen = new Map<number, number>()
    const runs = slots.map((s, i) => {
      const j = seen.get(s.k) ?? 0; seen.set(s.k, j + 1)
      // The first four letters, then he comes through, and then the rest.
      const u = (s.k + j / each.get(s.k)!) / 8, at = (u < 0.5 ? lerp(5.9, 9.0, u * 2) : lerp(9.75, 12.1, u * 2 - 1)) + 0.1 * dice(i), long = 1.5 + 0.18 * s.home.distanceTo(MOUTH), lane = 10.2 + 0.7 * dice(i, 3), beside = [-0.075, 0.075, 0][i % 3], free = Math.abs(at - long - OUT) < 0.2 && !beside ? 0.1 : beside
      const curve = new T.CatmullRomCurve3([MOUTH.clone().add(V(free, 0, 0)), V(lerp(MOUTH.x, s.home.x, 0.35), LAKE, 9.7 + 0.3 * dice(i, 5)), V(lerp(MOUTH.x, s.home.x, 0.85), LAKE, lane), V(s.home.x, LAKE, lerp(lane, s.home.z, 0.7)), s.home], false, 'centripetal')
      return { ...s, curve, at, go: at - long, long, side: free, spin: (dice(i, 6) - 0.5) * 5 }
    })
    const LONG = 0.24, shape = (l: number, r: number, c: number) => mould((g) => log(kit, g, l, r, c)), piles = [0, 1, 2].map((c) => crowd(root, shape(LONG, 0.033, c), runs.length)); piles.forEach((c) => (c.mesh.castShadow = true))
    const own = kit.live(root), roll = kit.live(own); log(kit, roll, 0.44, 0.052, 1); for (let i = 0; i < 4; i++) kit.box(roll, '#8a6238', 0.05, 0.012, 0.02, -0.15 + i * 0.1, 0.046, 0.004)

    // ---------- the drivers ----------
    const hats = ['#3a3a44', '#5b4636', '#2f4a3a', '#4a3f52'], coats = ['#33507a', '#8a6a3a', '#4f6f4a', '#7a3f3a'], ride = coats.map((c, i) => { const b = kit.live(root); for (const z of [-0.05, 0.05]) log(kit, b, 0.62, 0.05, i).position.z = z; const m = worker(kit, root, c, { hat: hats[i], trousers: '#4a4038', hair: ['#c9a35c', '#6d4630', '#b9aca0', '#8a4a2a'][i] }, 0.7), pole = kit.live(root); kit.rod(pole, '#d9b57c', [0, 0, 0], [0, 1, 0], 0.012); return { b, m, pole } })
    const he = worker(kit, root, '#b8322c', { trousers: '#33415e', hair: '#e2c069' }, 0.8), feet = [-1, 1].map((s) => { const l = kit.live(he, s * 0.045, 0.17, 0); kit.box(l, '#2b2430', 0.07, 0.05, 0.12, 0, -0.17, 0.015); return l }), hat = kit.live(root), pike = kit.live(root); kit.disk(hat, '#3a3a44', 0.085, 0.08, 0, 0, 0, 0.078, 14); kit.disk(hat, '#3a3a44', 0.135, 0.018, 0, 0, 0, 0.135, 16); kit.disk(hat, '#e8b63e', 0.087, 0.022, 0, 0.018, 0, 0.087, 14)
    kit.rod(pike, '#d9b57c', [0, 0, 0], [0, 1.15, 0], 0.013); kit.cone(pike, '#9aa2aa', 0.018, 0.1, 0, -0.09, 0, 6).rotation.x = Math.PI
    for (const x of [-0.05, 0.05]) { const br = kit.rod(he, '#33415e', [x, 0.17, 0.102], [x * 0.9, 0.33, 0.078], 0.012); br.name = 'brace' }
    const rings = Array.from({ length: 10 }, (_, i) => { const m = new T.Mesh(new T.RingGeometry(0.9, 1, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#eaf6fa', transparent: true, opacity: 0, depthWrite: false })); m.userData.keep = m.userData.live = m.userData.ghost = true; root.add(m); return { m, i } }), jet = kit.live(root); for (let i = 0; i < 7; i++) kit.ball(jet, '#e6f5fa', 0.02 + 0.002 * i, 0.09 * i, 0.16 * Math.sin((i / 6) * Math.PI) * 0.9, 0)
    // The two who roll the timber in, and who are left behind waving.
    const crew = [[-0.34, 0.4], [-0.5, -0.12]].map(([dx, dz], i) => { const at = way.at(D0), x = at.x + dx, z = at.z + dz, g = worker(kit, root, coats[i * 2 + 1], { hat: hats[i + 1], trousers: '#4a4038', hair: '#6d4630' }, 0.66), hook = kit.live(root); g.position.set(x, floor(x, z), z); kit.rod(hook, '#d9b57c', [0, 0, 0], [0, 0.8, 0], 0.011); return { g, hook, i } })

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), b = V(), d = V(), Y = V(0, 1, 0)
    // His way: down the river, out past the first four letters, along the front, and in through the open foot of the A.
    const gap = AT[0] + ((ends[3][1] + ends[4][0]) / 2) * S, trip = new T.CatmullRomCurve3([MOUTH.clone(), V(lerp(MOUTH.x, gap, 0.6), LAKE, 10.0), V(gap, LAKE, 11.3), V(gap + 0.02, LAKE, 12.6), V(lerp(gap, hole.x, 0.5), LAKE, 13.55), V(hole.x, LAKE, 13.3), hole.clone()], false, 'centripetal')
    const down = (t: number) => { const k = part(t, OFF, OUT), c = 1 / 0.925; return lerp(D0, LONG_WAY, c * (k < 0.15 ? (k * k) / 0.3 : k - 0.075)) }, afloat = (d: number, side: number, o: T.Vector3) => { const w = way.at(d); return o.set(w.x - w.dz * side, w.y + 0.022, w.z + w.dx * side) }
    const where = (t: number, o = V()) => { if (t < OUT) { afloat(down(t), 0, o); o.y = lerp(o.y, LAKE, ramp(t, OUT - 0.5, OUT)); return o } const k = part(t, OUT, 10.5); return trip.getPointAt(0.68 * (1 - (1 - k) ** 1.6) + 0.32 * ramp(t, LATE, HOME), o) }
    // Where a road or a railway crosses the river he has to jump.
    const over = land.ways.filter((w) => w.kind !== 'river').flatMap((w) => { let best = 9, d = 0, y = 0; const out: { d: number; y: number }[] = []; for (let e = D0 + 1; e < LONG_WAY; e += 0.05) { const a = way.at(e), n = w.pts.reduce((m, p) => Math.min(m, Math.hypot(p.x - a.x, p.z - a.z)), 9); if (n < 0.12) { if (n < best) { best = n; d = e; y = w.pts.reduce((m, p) => (Math.hypot(p.x - a.x, p.z - a.z) < 0.2 ? Math.max(m, p.y) : m), 0) } } else if (best < 9) { out.push({ d, y }); best = 9 } } return best < 9 ? [...out, { d, y }] : out }).sort((a, b) => a.d - b.d).reduce<{ from: number; to: number; y: number }[]>((l, { d, y }) => { const last = l[l.length - 1]; if (last && d - last.to < 1.3) { last.to = d; last.y = Math.max(last.y, y) } else l.push({ from: d, to: d, y }); return l }, [])
    const whenAt = (d: number) => { let t = OFF; while (down(t) < d && t < OUT) t += 0.02; return t }, jumps = over.map(({ from, to, y }) => ({ a: whenAt(from - 0.75), b: whenAt(to + 0.75), high: y + 0.32 }))
    const TUNE = '64:1 69:2 71:1 72:2 74:1 76:3 76:2 76:1 77:2 77:1 77:2 77:1 76:5', MORE = '76:1 74:2 74:1 74:2 74:1 72:2 74:1 72:2 72:1 71:2 71:1 71:2 71:1 69:5', high = (s: string) => s.replace(/\d+(?=:)/g, (n) => String(+n + 12)), BPM = 300, BAR = 180 / BPM
    const chords = [57, 57, 57, 53, 53, 57, 57, 55, 55, 48, 48, 52, 52, 45], mid: [number, number, number] = [3.7, 0.2, 11.0]
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.tune(high(TUNE), { bpm: BPM, voice: 'glass', vol: 0.09 })], [0.5 + 25 * (60 / BPM), () => sound.tune(high(MORE), { bpm: BPM, voice: 'glass', vol: 0.09 })],
        ...chords.map((n, i): Cue => [0.7 + i * BAR, () => { sound.note(n - 12, { voice: 'organ', dur: BAR, vol: 0.05 }); for (const o of [12, 16]) sound.note(n + o - (n === 57 || n === 45 || n === 52 ? (o === 16 ? 1 : 0) : 0), { voice: 'organ', dur: BAR * 0.8, vol: 0.022, delay: BAR / 3 }) }]),
        ...jumps.flatMap(({ a, b }): Cue[] => [[a, () => sound.glide(300, 720, { dur: 0.25, vol: 0.07 })], [b, () => { sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.2 }); sound.hiss({ from: 1100, to: 500, dur: 0.25, vol: 0.09 }) }]]), ...runs.filter((_, i) => i % 3 === 0).map((r, i): Cue => [r.at - 0.02, () => sound.note([57, 60, 64, 62, 55, 60][i % 6], { voice: 'wood', dur: 0.1, vol: 0.12 })]), ...beat(0.2, 0.9, 12, () => sound.hiss({ from: 700, to: 420, dur: 0.9, vol: 0.035 })),
        ...beat(LATE, 0.17, 11, (i) => sound.note(i % 2 ? 67 : 64, { voice: 'wood', dur: 0.05, vol: 0.07 })), [HOME, () => { sound.note(45, { voice: 'wood', dur: 0.4, vol: 0.28 }); sound.tune('69:.5 73:.5 76:.5 81:2', { bpm: 250, voice: 'glass', vol: 0.1 }); sparks.burst(hole.clone().setY(0.25), { n: 18, colors: ['#eaf6fa', '#9cc3cf'], up: 1.2, size: 0.035 }) }], chord(sound, HOME, [45, 57, 61, 64], { dur: 1.5 }),
        ...beat(SLIP, 0.09, 8, (i) => sound.note(60 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.11 })), [SPLASH - 0.35, () => sound.glide(900, 260, { dur: 0.4, vol: 0.09 })], [SPLASH, () => { sound.hiss({ from: 1500, to: 300, dur: 0.8, vol: 0.28 }); sparks.burst(hole.clone().add(V(0.02, 0.05, 0.16)), { n: 80, colors: ['#eaf6fa', '#ffffff', '#7fb6cc'], up: 2.3, speed: 0.9, size: 0.028 }) }],
        ...[0, 1, 2].map((i): Cue => [SPLASH + 0.55 + i * 0.2, () => sound.glide(260 + i * 60, 520 + i * 80, { dur: 0.09, vol: 0.06 })]), [UP, () => { sound.hiss({ from: 900, to: 1600, dur: 0.3, vol: 0.14 }); sparks.burst(hole.clone().add(V(0, 0.05, 0.16)), { n: 16, colors: ['#eaf6fa', '#ffffff'], up: 1.2, size: 0.022 }) }], [UP + 0.45, () => { sound.hiss({ from: 3200, to: 2200, dur: 0.7, vol: 0.07 }) }],
        [UP + 1.0, () => { sound.tune(high('72:1 72:1 71:2 71:1 71:2 71:1 69:5'), { bpm: 330, voice: 'glass', vol: 0.09 }); sound.tune('72:1 72:1 71:2 71:1 71:2 71:1 69:5', { bpm: 330, voice: 'brass', vol: 0.05 }) }], chord(sound, UP + 2.35, [45, 57, 60, 64, 69], { dur: 1.5 }),
      ],
      shots: phone([
        { at: 0, turn: 6, pitch: 24, near: 0.1, target: [way.at(D0).x + 0.05, 0.4, way.at(D0).z] }, { at: OFF - 0.1, turn: 2, pitch: 27, near: 0.105, target: [way.at(D0).x + 0.1, 0.35, way.at(D0).z + 0.1] },
        ...follow((t) => where(t), OFF + 0.2, OUT - 0.5, (t) => ({ turn: lerp(0, -6, part(t, OFF, OUT)), pitch: lerp(30, 38, part(t, OFF, OUT)), near: lerp(0.13, 0.2, part(t, OFF, OUT)), off: [0, 0.2, -0.2] })), { at: OUT + 1.1, turn: -6, pitch: 43, near: 0.22, target: [3.7, 0.2, 10.8] }, { at: LATE + 0.2, turn: -6, pitch: 45, near: 0.22, target: mid },
        { at: HOME + 0.1, turn: 0, pitch: 27, near: 0.11, target: [hole.x - 0.1, 0.3, hole.z] }, { at: UP + 0.8, turn: 3, pitch: 27, near: 0.105, target: [hole.x - 0.1, 0.3, hole.z] }, { at: UP + 2.2, turn: -5, pitch: 40, near: 0.27, target: [3.0, 0.2, 9.4] }, { at: END, turn: -5, pitch: 40, near: 0.29, target: [2.9, 0.2, 9.2] },
      ]),
      light: (t) => ({ night: 0, sky: ['#8fb2cc', '#ffe0b8'], sun: '#ffd9a0', much: 0.8 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        const thud = (x: number) => (t > HOME ? 0.05 * Math.exp((HOME - t) * 4) * Math.sin((t - HOME) * 22 - Math.abs(x - hole.x) * 4) : 0)
        runs.forEach((r, i) => {
          const k = part(t, r.go, r.at), u = 1 - (1 - k) ** 1.5, e0 = LONG_WAY - (r.go - t) * FAST, born = part(e0, 0.4, 1.4)
          if (t < r.go) { const w = way.at(Math.max(0.3, e0)); afloat(Math.max(0.3, e0), r.side, p); d.set(w.dx, 0, w.dz); p.y = lerp(p.y, LAKE, part(e0, LONG_WAY - 1.5, LONG_WAY)) } else { r.curve.getPoint(u, p); r.curve.getTangent(Math.min(0.99, u), d) }
          const swim = 1 - ramp(k, 0.8, 1), want = r.short ? 0 : r.turn; let from = Math.atan2(-d.z, d.x) + (t < r.go ? 0.12 : 0.3) * Math.sin(t * 1.6 + i); from += Math.round((want - from) / Math.PI) * Math.PI
          p.y += 0.006 * Math.sin(t * 2.3 + i) + (t > HOME ? thud(p.x) : 0)
          for (const [c, m] of piles.entries()) m.put(i, p, q.setFromEuler(e.set(r.spin * swim, lerp(want, from, swim), 0, 'YXZ')), c !== i % 3 ? 0 : r.short ? b.set(0.45, 1.7, 1.7).multiplyScalar(Math.max(0.01, born)) : born)
        }); piles.forEach((m) => m.send())
        // Each man looks after two letters, and his pole is on the log that is just coming in.
        ride.forEach(({ b: raft, m, pole }, i) => {
          const pair = i % 2, half = i < 2 ? 0 : 1, first = half * 4 + pair * 2, mine = runs.filter((r) => r.k === first || r.k === first + 1), t0 = Math.min(...mine.map((r) => r.at)) - 1.2, t1 = Math.max(...mine.map((r) => r.at)), x = lerp(mids[first] - 0.1, mids[first + 1] + 0.15, ramp(t, t0 + 0.8, t1)), come = ramp(t, 0.4 + i * 0.7, 3.6 + i * 0.7), z = 10.98 + 0.12 * Math.sin(t * 0.9 + i * 2)
          p.set(lerp(MOUTH.x, x, come), LAKE - 0.012 + 0.008 * Math.sin(t * 2 + i), lerp(MOUTH.z, z, come)); raft.position.copy(p); raft.visible = m.visible = pole.visible = t > 0.3 + i * 0.7; raft.rotation.set(0, 0.12 * Math.sin(t * 0.7 + i) + 1.0 * (1 - ramp(come, 0.6, 1)), 0); m.position.copy(p); m.position.y += 0.05 + 0.012 * Math.abs(Math.sin(t * 5 + i)) + 0.12 * hop((t * 2.2 + i * 0.3) % 1, 0, 1) * hold(t, UP + 1.2, UP + 1.5, END - 0.5, END)
          const near = mine.filter((r) => t > r.at - 0.75 && t < r.at + 0.06).sort((u, v) => u.at - v.at)[0], cheer = ramp(t, UP + 0.9, UP + 1.2), idle = b.set(m.position.x + 0.25, LAKE - 0.05, m.position.z + 0.45), work = near ? 1 : 0
          if (near) { near.curve.getPoint(1 - (1 - part(t, near.go, near.at)) ** 1.5, a); idle.lerp(a, work) } else idle.lerp(a.set(hole.x, LAKE, m.position.z + 0.2), 0.15 * ramp(t, LATE, HOME))
          // From one log to the next without a jerk.
          const keep = (pole.userData.tip ??= idle.clone()) as T.Vector3; if (t < 0.5) keep.copy(idle); keep.lerp(idle, 0.3); m.rotation.y = lerp(Math.atan2(keep.x - m.position.x, keep.z - m.position.z), 0.1, cheer * 0.6)
          m.updateMatrixWorld(true); a.set(0.03, 0.27, 0.13).applyMatrix4(m.matrixWorld); d.subVectors(a, keep); pole.position.copy(keep); pole.scale.set(1, d.length() + 0.26, 1); pole.quaternion.setFromUnitVectors(Y, d.normalize()); m.arms[0].rotation.set(-1.25 - 1.6 * cheer, 0, -0.5 * (1 - cheer)); m.arms[1].rotation.set(-1.05, 0, 0.45)
        })

        // He runs on the spot, the log turns under him, and over the bridges he goes alone.
        where(t, p); where(Math.min(t + 0.06, HOME), a); where(Math.max(OFF, t - 0.06), b); d.subVectors(a, b); const ahead = d.lengthSq() > 1e-6 && t > OFF ? Math.atan2(d.x, d.z) : Math.atan2(way.at(D0).dx, way.at(D0).dz), face = lerp(ahead, 0, ramp(t, 9.6, 10.6)), across = ramp(t, 9.8, LATE), air = jumps.reduce((m, o) => Math.max(m, o.high * hop(t, o.a, o.b)), 0), aboard = ramp(t, 0.5, 1.0)
        const fall = part(t, SPLASH - 0.45, SPLASH), hurry = ramp(t, SLIP, SLIP + 0.5) * (t < SPLASH ? 1 : 0), still = hold(t, HOME, HOME + 0.2, SLIP, SLIP + 0.1), run = t < HOME ? t * 9 : HOME * 9 + Math.max(0, t - SLIP) ** 1.5 * 34, moving = t < HOME ? 1 : hurry, bow = hold(t, BOW, BOW + 0.35, SLIP - 0.1, SLIP + 0.15)
        own.position.copy(p); own.position.y = p.y + 0.012 * Math.sin(t * 3) + thud(p.x); own.rotation.y = lerp(ahead - Math.PI / 2, 0, across); roll.rotation.x = -run * 0.8
        const top = own.position.y + 0.05, sunk = t > SPLASH, rise = ramp(t, UP, UP + 0.35), z = p.z + 0.03
        he.position.set(p.x - 0.42 * (1 - aboard), top + 0.02 * Math.abs(Math.sin(run)) * moving + air + 0.22 * hop(t, 0.5, 1.0) + 0.1 * (1 - aboard), z - 0.03 + 0.05 * (1 - aboard)); he.rotation.order = 'YXZ'; he.rotation.set(0.95 * bow + 0.12 * Math.sin(run * 0.5) * hurry - 0.25 * Math.min(1, air * 2), face, 0.1 * Math.sin(t * 2.6) * (1 - still) + 0.22 * Math.sin(t * 17) * hurry)
        if (fall > 0) { he.position.z = z + 0.17 * fall; he.position.y = top + 0.22 * hop(fall, 0, 1) - 0.75 * fall ** 3; he.rotation.x = 1.5 * fall }
        if (sunk) { he.position.set(p.x, LAKE - 0.55 + 0.25 * rise + 0.012 * Math.sin(t * 4) * rise, z + 0.17); he.rotation.set(0, 0.1, 0) } he.visible = !sunk || t > UP - 0.05
        feet.forEach((f, i) => { f.position.y = 0.17 + 0.05 * Math.max(0, Math.sin(run + i * Math.PI)) * moving; f.rotation.x = 0.4 * Math.sin(run + i * Math.PI) * moving })
        const wild = hurry * 2.2, wave = ramp(t, UP + 1.0, UP + 1.3); he.arms[0].rotation.set(t < BOW ? -1.2 : -0.5 - wild * Math.sin(t * 19), 0, t < BOW ? -0.25 : -0.7 * hurry - 0.2); he.arms[1].rotation.set(lerp(t < HOME ? -1.2 : -0.3, -2.6, hold(t, BOW - 0.35, BOW - 0.1, BOW, BOW + 0.3)) - 1.0 * bow - wild * Math.cos(t * 19) - (2.6 + 0.3 * Math.sin(t * 14)) * wave, 0, 0.3 + 0.8 * hurry)
        // The pole across, as on a tightrope, and afterwards it floats.
        he.updateMatrixWorld(true); const dropped = ramp(t, BOW - 0.4, BOW); a.set(0, 0.22, 0.17).applyMatrix4(he.matrixWorld); pike.position.copy(a); d.set(Math.cos(face), 0.12 * Math.sin(t * 2.6), -Math.sin(face)).normalize(); pike.quaternion.setFromUnitVectors(Y, d); pike.position.addScaledVector(d, -0.55); if (dropped > 0) { b.set(p.x - 0.55, LAKE + 0.01, p.z + 0.5); pike.position.lerp(b, dropped); pike.quaternion.setFromUnitVectors(Y, d.set(1, 0, 0.06).normalize()) }
        // The hat: on his head, in his hand, on the water, and back again from below.
        const held = hold(t, BOW - 0.12, BOW + 0.05, SPLASH, SPLASH + 0.01); a.set(0, 0.49, 0).applyMatrix4(he.matrixWorld); hat.quaternion.copy(he.quaternion)
        if (held > 0 && t < SPLASH) { b.set(0.12, -0.2, 0.03).applyMatrix4(he.arms[1].matrixWorld); a.lerp(b, held) } if (t >= SPLASH && t < UP) { const f = part(t, SPLASH, SPLASH + 0.6); a.set(p.x, LAKE + 0.4 * hop(f, 0, 0.9) + 0.012 * Math.sin(t * 5), z + 0.17); hat.rotation.set(0.12 * Math.sin(t * 4), f * TAU, 0.1 * Math.cos(t * 3)) } hat.position.copy(a); hat.scale.setScalar(0.8)
        const spit = hold(t, UP + 0.4, UP + 0.55, UP + 1.0, UP + 1.15); jet.visible = spit > 0.02; jet.position.set(p.x + 0.09, he.position.y + 0.4, he.position.z + 0.05); jet.rotation.y = -0.5; jet.scale.set(spit, spit, spit)
        rings.forEach(({ m, i }) => { const splash = i < 4, life = splash ? part(t, SPLASH + i * 0.16, SPLASH + 1.6 + i * 0.16) : ((t * 0.55 + i / 6) % 1), k = splash ? life : life * (t < HOME || hurry ? 1 : 0); m.visible = k > 0 && k < 1; m.position.set(splash ? p.x : own.position.x, (splash ? LAKE : own.position.y) + 0.012, splash ? z + 0.17 : own.position.z); m.scale.setScalar(0.08 + (splash ? 0.85 : t < OUT ? 0.14 : 0.42) * k); (m.material as T.MeshBasicMaterial).opacity = 0.55 * (1 - k) })
        crew.forEach(({ g, hook, i }) => { const push = Math.sin(t * 5 + i * 2), wave = ramp(t, OFF, OFF + 0.4); g.rotation.set(0.12 * push * (1 - wave), 1.35, 0, 'YXZ'); g.arms[0].rotation.set(-1.2, 0, -0.3); g.arms[1].rotation.set(lerp(-1.1 + 0.2 * push, -2.7, wave), 0, lerp(0.3, 0.4 * Math.sin(t * 11 + i), wave)); g.updateMatrixWorld(true); a.set(-0.02, 0.22, 0.17).applyMatrix4(g.matrixWorld); b.set(g.position.x + 0.42 + 0.05 * push, g.position.y - 0.12, g.position.z + 0.05); d.subVectors(a, b).normalize(); hook.position.copy(b); hook.quaternion.setFromUnitVectors(Y, d) })
      },
    }
  },
})
