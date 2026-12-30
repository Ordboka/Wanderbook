import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb, many, trail } from '../parts'
import { ISLANDS, clear, county, isTall, repaint, seen } from '../stage'

export const title = 'The ferry is full'
/** A car deck has lanes. Five of them, seven cars long, are also what a letter on an old screen needs. */
const PARKED: Record<string, string> = { V: '10001 10001 10001 10001 01010 01010 00100', E: '11111 10000 10000 11110 10000 10000 11111', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', L: '10000 10000 10000 10000 10000 10000 11111', A: '01110 10001 10001 11111 10001 10001 10001', N: '10001 11001 11001 10101 10011 10011 10001', D: '11110 10001 10001 10001 10001 10001 11110' }
const LANE = 0.33, ROW = 0.43, DECK = 0.26, LONG = 3.5, CAR = 0.88, F = 0.7 /* how big a ferry is on this map */

export default defineFinale({
  text: 'The first big car ferry in the world to run on batteries alone is called Ampere. It takes 120 cars, and crosses the longest and deepest fjord in Norway, between two villages in this county. It saves a million litres of diesel a year. It still leaves on time.',
  source: 'https://en.wikipedia.org/wiki/MV_Ampere',

  // At a quay on the coast north of Bergen the man on the car deck packs them in to the last centimetre. The ferry sails, and then one more car comes racing down from the mountains. Seven other ferries have to wait in line while she goes back, and seen from above they are all parked rather neatly.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), WORD = 'VESTLAND', LAST = 7, GATE = 3.7, LATE = 4.5, IN = 10.6, BACK = 11.5, DOCK = 12.7, ON = 13, STOP = 14.5, HORN = 15.6, END = 18.9
    clear(stage, ...ISLANDS); const land = county(stage)
    const qx = 2.85, QUAY = 12.2, AT = QUAY + (LONG * F) / 2 + 0.07, slot = (i: number): P2 => (tall ? [qx - 2.05 - (3 - (i % 4)) * 1.58, i < 4 ? 14.3 : 17.0] : [qx - (LAST - i) * 1.6, 15.35]), [sx, sz] = slot(LAST)

    // ---------- eight ferries, open at both ends, with the bridge on one side ----------
    const wood = '#f7f8f7', ferries = [...WORD].map((_, i) => {
      const g = kit.live(root), b = kit.live(g); g.scale.setScalar(F); const h = LONG / 2, half = LANE * 2.5 + 0.08, hull: P2[] = [[-half - 0.1, -h + 0.35], [-half + 0.1, -h], [half - 0.1, -h], [half + 0.1, -h + 0.35], [half + 0.42, -h + 0.75], [half + 0.42, h - 0.75], [half + 0.1, h - 0.35], [half - 0.1, h], [-half + 0.1, h], [-half - 0.1, h - 0.35]]
      kit.area(b, '#1f5f8c', hull, { y: -0.1, h: 0.33, soft: false }); kit.area(b, '#3e4a53', hull.map(([x, z]) => [x * 0.985, z * 0.995]), { y: 0.22, h: 0.035, soft: false })
      for (let k = 1; k < 5; k++) kit.box(b, '#e9edf0', 0.014, 0.004, LONG - 0.5, (k - 2.5) * LANE, DECK - 0.004, 0) // the lanes
      for (const s of [-1, 1]) { kit.box(b, '#2f76a6', 0.05, 0.16, LONG - 0.7, s * (half + 0.03), DECK - 0.02, 0); kit.box(b, '#2a6c99', 0.055, 0.03, LONG - 0.7, s * (half + 0.03), DECK + 0.13, 0) }
      kit.box(b, wood, 0.3, 0.42, LONG - 1.5, half + 0.22, DECK - 0.02, 0); kit.box(b, kit.window, 0.31, 0.09, LONG - 1.7, half + 0.22, DECK + 0.2, 0); kit.box(b, '#2f76a6', 0.32, 0.035, LONG - 1.48, half + 0.22, DECK + 0.36, 0)
      kit.box(b, wood, 0.34, 0.24, 0.62, half + 0.2, DECK + 0.4, 0); kit.box(b, kit.window, 0.35, 0.1, 0.63, half + 0.2, DECK + 0.49, 0); kit.box(b, '#2f76a6', 0.37, 0.03, 0.66, half + 0.2, DECK + 0.64, 0); kit.rod(b, '#dfe6ea', [half + 0.2, DECK + 0.66, 0], [half + 0.2, DECK + 1.0, 0], 0.014)
      const ramps = [-1, 1].map((s) => { const r = kit.live(b, 0, DECK - 0.02, s * h); kit.box(r, '#2f76a6', half * 2 - 0.3, 0.03, 0.5, 0, 0, s * 0.25); for (let k = 0; k < 3; k++) kit.box(r, '#3e4a53', half * 2 - 0.36, 0.034, 0.05, 0, 0, s * (0.1 + k * 0.15)); return r })
      const wake = [0, 1].map((k) => { const w = kit.live(g, 0, 0.02, 0); const m = kit.mesh(w, new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), kit.glass('#eaf7fb', 0.28)); m.userData.ghost = true; m.position.set(0, 0.012 * k, 0); return w })
      return { g, b, ramps, wake }
    })

    // ---------- the cars ----------
    const vehicle = mould((g) => { kit.box(g, '#ffffff', 0.27, 0.1, 0.46, 0, 0.05, 0); kit.box(g, '#2a3340', 0.23, 0.085, 0.29, 0, 0.145, 0.03); kit.box(g, '#ffffff', 0.245, 0.03, 0.285, 0, 0.225, 0.04); for (const u of [-1, 1]) { for (const v of [-1, 1]) { const w = kit.disk(g, '#22202b', 0.05, 0.035, u * 0.105 - 0.0175, 0.05, v * 0.14, 0.05, 10); w.rotation.z = -Math.PI / 2 } kit.box(g, '#fff3c4', 0.05, 0.03, 0.01, u * 0.08, 0.09, -0.232); kit.box(g, '#d8372f', 0.05, 0.03, 0.01, u * 0.08, 0.09, 0.232) } }) // faces -z
    const TINT = [['#ffffff', '#e4eef4'], ['#ffd23c', '#ffe27a'], ['#ff7a5c', '#ff9a80'], ['#ffffff', '#e4eef4'], ['#ffd23c', '#ffe27a'], ['#a8e4f8', '#c8f0fb'], ['#ffffff', '#e4eef4'], ['#ffd23c', '#ffe27a']], places = [...WORD].flatMap((c, f) => PARKED[c].split(' ').flatMap((r, j) => [...r].flatMap((on, k) => (on === '1' ? [{ f, x: (k - 2) * LANE, z: (j - 3) * ROW }] : []))))
    // The free place is in the first row, where everybody can see it.
    const free = places.findIndex((p) => p.f === LAST), gap = places.splice(free, 1)[0], boards = places.filter((p) => p.f === LAST && p.z < -1), cars = crowd(root, vehicle, places.length); cars.mesh.castShadow = true; places.forEach((_, i) => cars.tint(i, TINT[places[i].f][dice(i, 4) > 0.3 ? 0 : 1]))
    const late = kit.live(root), lb = kit.live(late); for (const [c, w, h, d, x, y, z] of [['#e2261f', 0.24, 0.11, 0.42, 0, 0.05, 0], ['#2a3340', 0.2, 0.1, 0.25, 0, 0.15, 0.03], ['#e2261f', 0.205, 0.022, 0.23, 0, 0.245, 0.03], ['#8a5c3e', 0.17, 0.07, 0.12, 0, 0.265, 0.09], ['#4f8fc0', 0.15, 0.06, 0.1, 0.01, 0.335, 0.08], ['#e9b52f', 0.13, 0.05, 0.09, 0, 0.265, -0.03]] as const) kit.box(lb, c, w, h, d, x, y, z)
    for (const s of [-1, 1]) { kit.rod(lb, '#f4f1ea', [s * 0.095, 0.275, -0.2], [s * 0.095, 0.275, 0.27], 0.012); kit.box(lb, '#fff3c4', 0.05, 0.035, 0.01, s * 0.08, 0.09, -0.212); kit.box(lb, '#fff3c4', 0.05, 0.035, 0.01, s * 0.08, 0.09, 0.212); for (const v of [-0.13, 0.13]) { const w = kit.disk(lb, '#22202b', 0.052, 0.035, s * 0.105 - 0.0175, 0.05, v, 0.052, 10); w.rotation.z = -Math.PI / 2 } } late.scale.setScalar(CAR * 1.12 * F)

    // ---------- the quay, the road down to it, and the man who decides ----------
    const TOP = DECK * F - 0.02, NORTH = QUAY - 0.75, ROAD: P2[] = [[3.35, 0.6], [3.0, 1.5], [2.65, 2.6], [2.75, 3.9], [2.7, 5.2], [3.05, 6.4], [3.3, 7.6], [3.75, 8.7], [3.95, 9.6], [3.85, 10.5], [3.3, 11.1], [qx, NORTH + 0.1]], over = (x: number, z: number) => Math.max(land.ground(x, z), z > NORTH ? TOP - 0.03 : 0.05), quay = kit.live(root), road = trail(kit, quay, '#4c555e', ROAD, 0.2, over, 0.03) as T.Mesh & { curve: T.Curve<T.Vector3> }, way = road.curve, far = way.getLength()
    kit.box(quay, '#a9a496', 1.5, TOP + 0.3, QUAY - NORTH, qx, -0.3, (QUAY + NORTH) / 2); kit.box(quay, '#4c555e', 1.15, 0.012, QUAY - NORTH - 0.02, qx, TOP, (QUAY + NORTH) / 2); for (const x of [-0.2, 0.2]) for (let i = 0; i < 3; i++) kit.box(quay, '#f4f6f7', 0.014, 0.004, 0.13, qx + x, TOP + 0.012, NORTH + 0.15 + i * 0.24)
    for (let i = 0; i < 8; i++) kit.ball(quay, ['#8d9290', '#9da19b'][i % 2], 0.11, qx + (i % 2 ? 0.78 : -0.78), 0, NORTH + 0.05 + i * 0.08, 0.09); { const s = kit.live(quay, qx + 0.66, TOP, QUAY - 0.14); kit.box(s, '#f7f8f7', 0.05, 0.5, 0.03); kit.box(s, '#1f5f8c', 0.24, 0.21, 0.04, 0, 0.34, 0); kit.box(s, '#ffffff', 0.15, 0.035, 0.01, 0, 0.4, 0.022); kit.box(s, '#ffffff', 0.08, 0.035, 0.01, 0.007, 0.44, 0.022) } for (const x of [-0.68, 0.5]) kit.disk(quay, '#e9b52f', 0.035, 0.1, qx + x, TOP, QUAY - 0.05)
    land.aside((x, z) => { let d = 9; for (let k = 0; k <= 60; k++) { const p = way.getPointAt(k / 60); d = Math.min(d, Math.hypot(p.x - x, p.z - z)) } return d < 0.3 ? 0 : -1 }); const u = { there: { value: 0 } }; repaint(stage, land, 'vestland ferries', u, { head: 'uniform float there;', shape: 'if(home.w>=0.)w.y-=1.4*there;' })
    /** Down the road, on to the quay and to the edge of it. `d` is how far there is to go. */
    const drive = (d: number, out: T.Vector3) => { const left = Math.max(0, d - (QUAY - NORTH - 0.1)); if (left > 0) { way.getPointAt(Math.max(0, 1 - left / far), out); return out.setY(over(out.x, out.z) + 0.045) } return out.set(qx, TOP + 0.015, QUAY - d) }, facing = (d: number) => { drive(d + 0.12, s1); drive(Math.max(0, d - 0.12), s2); return Math.atan2(-(s2.x - s1.x), -(s2.z - s1.z)) }, s1 = V(), s2 = V()
    const boss = doll(kit, root, '#ffe02e', { helmet: '#ffffff', trousers: '#ff7a1a' }), arms = [-1, 1].map((s) => { const a = limb(kit, boss, '#ffe02e', s); kit.box(a, '#ff5a1a', 0.05, 0.12, 0.05, s * 0.022, -0.3, 0); return a }); kit.lathe(boss, '#e9eef0', [[0.108, 0.185], [0.11, 0.215], [0.104, 0.22]], 0, 0, 0, 12); const lamp = kit.box(boss, '#e9eef0', 0.03, 0.12, 0.01, 0.05, 0.22, 0.098); lamp.rotation.x = -0.1
    const drops = many(root, new T.SphereGeometry(0.05, 6, 5), new T.MeshBasicMaterial({ color: '#f4fbfd' }), 160)

    // In from the north and from the south, one after another, and all of them on time.
    const ways = ferries.map((_, i) => {
      if (i === LAST) return null
      const [x, z] = slot(i), south = !tall && i > 3, rank = tall ? (i < 4 ? 3 - i : 6.5 - i) : south ? i - 3.5 : 3 - i, a = 5 + rank * (tall ? 0.56 : 0.85), z0 = tall && i > 3 ? 17.6 : z + (south ? 2.3 : 0)
      return { line: new T.CatmullRomCurve3((south ? [[16.2, 12.6], [12, 14.6], [7.2, z0 - 0.3], [x + 0.9, z0], [x, z + 1.1], [x, z]] : [[-17.2, 12.6], [-14.3, 14.2], ...(x > -5 ? [[-9.4, lerp(14.8, z0, 0.6)]] : []), [x - 1.3, z0 - (tall && i > 3 ? 0.3 : 0.15)], [x, z]]).map(([a, b]) => V(a, 0, b)), false, 'centripetal'), a, b: a + 2 + 0.09 * Math.abs(x - (south ? 16 : -17)) }
    })
    const lastAt = (t: number) => lerp(lerp(AT, sz, ramp(t, GATE + 0.4, 6.4)), AT, ramp(t, BACK, DOCK)) + (sz - AT) * ramp(t, STOP + 0.35, STOP + 1.7), RUSH = 1.4, lastX = (z: number) => lerp(qx, sx, ramp((z - AT) / (sz - AT), 0.5, 1))
    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), m4 = new T.Matrix4(), fx: number[] = [], fz: number[] = [], fy: number[] = [], sway: number[] = [], turn: number[] = []
    const beep = (at: number, n: number): Cue[] => Array.from({ length: n }, (_, i) => [at + i * 0.2, () => sound.note(88, { voice: 'brass', dur: 0.08, vol: 0.03 })]), toot = (at: number, n: number, vol: number, dur = 0.5): Cue => [at, () => [n, n + 4].forEach((k) => sound.note(k, { voice: 'brass', dur, vol }))], clunk = (at: number): Cue => [at, () => { sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.28 }); sound.hiss({ from: 700, to: 200, dur: 0.15, vol: 0.12 }) }]
    const wideAt: [number, number, number] = tall ? [-1.4, 0.3, 14.5] : [-2.7, 0.3, 13.7], close: [number, number, number] = [qx, 0.3, QUAY + 0.4]
    const starts = boards.map((_, i) => 0.1 + i * (2.9 / boards.length))
    return {
      seconds: END,
      cues: [
        ...starts.flatMap((s, i): Cue[] => [[s, () => sound.glide(90, 150 + i * 6, { dur: 0.5, type: 'sawtooth', vol: 0.03 })], [s + 0.75, () => { sound.note(55 + (i % 3), { voice: 'wood', dur: 0.07, vol: 0.15 }) }]]), [0.3, () => sound.tune('74:.5 74:.5 r:.5 74:.5 74:.5 r:.5 79:1', { bpm: 170, voice: 'wood', vol: 0.09 })],
        clunk(GATE), toot(GATE + 0.35, 48, 0.09, 0.9), [LATE - 0.5, () => sound.glide(110, 260, { dur: 0.75, type: 'sawtooth', vol: 0.045 })], [LATE + 0.25, () => { sound.glide(1500, 900, { dur: 0.4, type: 'sawtooth', vol: 0.03 }); sound.hiss({ from: 3000, to: 1200, dur: 0.4, vol: 0.09 }) }], toot(LATE + 0.75, 76, 0.045, 0.14), toot(LATE + 0.98, 76, 0.045, 0.3),
        [5.4, () => sound.tune('60:1 64:.5 67:.5 72:1 71:.5 67:.5 69:1 65:.5 69:.5 67:2 62:1 65:.5 69:.5 74:1 72:.5 69:.5 71:1 67:.5 71:.5 72:2', { bpm: 232, voice: 'glass', vol: 0.075 })], ...[0, 1, 2, 3].map((i): Cue => [5.4 + i * 1.03, () => [[48, 55], [53, 57], [50, 57], [55, 59]][i].forEach((n) => sound.note(n, { voice: 'organ', dur: 1, vol: 0.045 }))]),
        ...ways.flatMap((w, i): Cue[] => (w ? [toot(w.b - 0.1, 45 + [0, 2, 4, 5, 7, 9, 11][i], 0.045, 0.35)] : [])), [IN, () => sound.tune('67:.5 r:.5 67:.5 66:1.5', { bpm: 200, voice: 'wood', vol: 0.1 })],
        ...beep(BACK, 6), clunk(DOCK), [ON, () => sound.glide(80, 170, { dur: 0.9, type: 'sawtooth', vol: 0.04 })], ...[0, 0.24, 0.44, 0.6, 0.72, 0.8].map((d, i): Cue => [STOP - 0.85 + d, () => sound.note(76 + i, { voice: 'wood', dur: 0.04, vol: 0.1 })]), clunk(STOP),
        ...ferries.map((_, i): Cue => toot(HORN + (i % 4) * 0.05, [36, 43, 48, 52, 55, 60, 64, 67][i], 0.045, 1.1)), [HORN + 0.1, () => perform('floating', 'gulating')], ...[0, 1, 2, 3, 4, 5, 6].map((i): Cue => toot(HORN + 1.25 + i * 0.12, 72 + [0, 4, 7, 12, 7, 12, 16][i], 0.03, 0.12)), chord(sound, HORN + 2.1, [48, 55, 60, 64, 67, 72], { dur: 1.4 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: -14, pitch: 27, near: 0.07, target: close }, { at: GATE, turn: -8, pitch: 27, near: 0.075, target: close }, { at: LATE + 0.5, turn: -4, pitch: 32, near: 0.13, target: [qx + 0.1, 0.35, QUAY - 0.5] }, { at: LATE + 1.1, turn: -4, pitch: 32, near: 0.12, target: [qx, 0.35, QUAY - 0.2] },
        { at: 7.6, turn: 0, pitch: 44, near: 0.48, high: 0.42, target: [wideAt[0], 0.3, wideAt[2] - 1.5] }, { at: IN + 0.2, turn: 0, pitch: 58, near: 0.315, high: 0.31, target: wideAt }, { at: DOCK - 0.1, turn: 5, pitch: 31, near: 0.085, target: [qx, 0.3, QUAY + 0.3] }, { at: STOP + 0.1, turn: 2, pitch: 31, near: 0.078, target: [qx, 0.3, QUAY + 0.5] },
        { at: HORN + 1.1, turn: 0, pitch: 58, near: 0.31, high: 0.31, target: wideAt }, { at: END, turn: 0, pitch: 56, near: 0.335, high: 0.33, target: wideAt },
      ]),
      light: (t) => ({ night: 0, sky: ['#5fa8dc', '#e8f4f8'], sun: '#fff6e2', much: 0.6 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        u.there.value = hold(t, 0, 0.5, END - 0.4, END)
        ferries.forEach(({ g, b, ramps, wake }, i) => {
          const w = ways[i]; let fast = 0, dir = 1; const heave = 0.012 * Math.sin(t * 1.9 + i * 1.7) + 0.05 * hop(t, HORN + (i % 4) * 0.05, HORN + 0.5 + (i % 4) * 0.05)
          if (w) { const k = part(t, w.a, w.b), u = 1 - (1 - k) ** 1.9, long = w.line.getLength(), left = (1 - u) * long; g.visible = k > 0; w.line.getPointAt(u, g.position); w.line.getTangentAt(Math.min(0.995, u), p); const course = Math.atan2(p.x, p.z), hull = Math.atan2(Math.sin(course), Math.cos(course)); turn[i] = (Math.abs(hull) > Math.PI / 2 ? hull - Math.sign(hull) * Math.PI : hull) * ramp(left, 0.1, 1.8); fast = (1 - k) ** 1.2 * (k > 0 ? 1 : 0); dir = Math.abs(hull) > Math.PI / 2 ? 1 : -1 }
          else { g.position.set(lastX(lastAt(t)), 0, lastAt(t)); turn[i] = 0; const v = (lastAt(t + 0.05) - lastAt(t - 0.05)) * 10; fast = Math.min(1, Math.abs(v) * 0.6); dir = v > 0 ? -1 : 1; g.visible = true }
          g.position.y = heave; sway[i] = 0.012 * Math.sin(t * 1.4 + i); g.rotation.set(0, turn[i], 0); b.rotation.z = sway[i]; fx[i] = g.position.x; fz[i] = g.position.z; fy[i] = heave
          // Ramps down for cars, up for the sea.
          const down = i === LAST ? 1 - ramp(t, GATE - 0.35, GATE) + ramp(t, DOCK - 0.4, DOCK) - ramp(t, STOP + 0.05, STOP + 0.35) : 0; ramps[0].rotation.x = 1.35 * (1 - down) + 0.03 * down; ramps[1].rotation.x = -1.35
          wake.forEach((o, k) => { const s = Math.max(0.01, fast); o.visible = fast > 0.03; o.position.z = dir * (LONG / 2 + 0.15 + k * 0.55); o.scale.set(0.62 * s + 0.1 - 0.12 * k, 1, 0.75 * s + 0.1) })
        })
        // Every car stays on its own ferry.
        const onto = (f: number, x: number, z: number, out: T.Vector3) => { const c = Math.cos(turn[f]), s = Math.sin(turn[f]); return out.set(fx[f] + (x * c + z * s) * F, fy[f] + (DECK + x * sway[f]) * F, fz[f] + (z * c - x * s) * F) }
        places.forEach((o, i) => {
          onto(o.f, o.x, o.z, p); let bow = 0, yaw = turn[o.f]; const n = boards.indexOf(o)
          if (n >= 0 && t < starts[n] + 1.2) { const k = part(t, starts[n], starts[n] + 1.15), left = 2.9 * (1 - k) ** 1.5 - (p.z - QUAY), deck = p.y; if (left > 0) { drive(left, w); yaw = facing(left); p.copy(w) } else { p.set(lerp(qx, p.x, ramp(-left / (p.z - QUAY), 0, 0.8)), Math.max(deck, TOP + 0.02), QUAY - left); yaw = 0 } bow = -0.08 * boing(t, starts[n] + 1.05, 22, 7) }
          const jolt = 0.035 * hop(t, HORN + 1.25 + (i % 7) * 0.12, HORN + 1.45 + (i % 7) * 0.12); p.y += jolt; const show = n >= 0 && t < starts[n] ? 0.001 : ferries[o.f].g.visible ? CAR * F : 0.001
          cars.put(i, p, q.setFromEuler(e.set(bow, yaw, 0)), show)
        }); cars.send()
        // One more. She stops where the road does.
        { const k = 1 - (1 - part(t, RUSH, LATE + 0.55)) ** 1.7, u = smooth(part(t, ON, STOP)), brink = 0.17, left = lerp(far + 0.5, brink, k); onto(LAST, gap.x, gap.z, p); let yaw = 0; if (u <= 0) { drive(left, p); yaw = facing(left) } else if (u < 1) { const z = p.z; p.set(lerp(qx, p.x, ramp(u, 0.2, 0.85)), 0, lerp(QUAY - brink, z, u)); p.y = p.z < QUAY + 0.16 ? TOP + 0.015 : DECK * F; yaw = 0.35 * Math.sin(ramp(u, 0.2, 0.85) * Math.PI) * Math.sign(fx[LAST] + gap.x * F - qx) }
          late.position.copy(p); late.visible = t > RUSH; late.rotation.y = Math.PI + yaw; lb.rotation.x = 0.35 * hop(t, LATE + 0.3, LATE + 0.62) + 0.09 * boing(t, STOP, 20, 6); lb.position.y = 0.07 * hop(t, LATE + 0.3, LATE + 0.62) + 0.05 * Math.abs(Math.sin((t - LATE - 0.75) * 9)) * hold(t, LATE + 0.72, LATE + 0.76, LATE + 1.3, LATE + 1.36) + 0.05 * hop(t, HORN + 1.3, HORN + 1.5) }
        // Come on, come on, come on, stop.
        const wave = t < 3 || (t > ON - 0.2 && t < STOP - 0.12), stop = hold(t, 3, 3.15, GATE + 0.5, GATE + 0.7) + hold(t, STOP - 0.12, STOP, STOP + 0.5, STOP + 0.7), clock = hold(t, IN - 0.2, IN, BACK + 0.6, BACK + 0.9), sigh = hold(t, LATE + 0.4, LATE + 0.6, 5.6, 5.9)
        p.copy(onto(LAST, gap.x, gap.z + 0.04, V())).lerp(onto(LAST, gap.x + 0.38, gap.z + 0.42, V()), 1 - ramp(t, GATE + 0.05, GATE + 0.45) + ramp(t, DOCK - 0.6, ON - 0.1))
        boss.position.copy(p); boss.rotation.y = Math.PI + (t < 3 ? 0.7 * Math.sin(t * 2) : 0) + (t > ON && t < STOP ? 0.35 : 0) - 2.6 * ramp(t, STOP + 0.6, HORN + 0.1); boss.scale.setScalar(0.72)
        arms.forEach((a, k) => { const s = k ? 1 : -1, w = Math.sin(t * 13); a.rotation.set(wave ? -2.1 + 0.75 * w : -0.1 - 1.55 * stop - 1.3 * clock * (k ? 0 : 1), 0, s * (wave ? 0.15 : 0.15 + 0.1 * stop + 1.1 * sigh) + s * 2.6 * ramp(t, HORN, HORN + 0.3) * 0.95) })
        boss.position.y += 0.05 * hop(t, STOP, STOP + 0.25)
        for (let i = 0; i < 160; i++) { const f = i % 8, w = ways[f], k = (t * 1.1 + dice(i, 2)) % 1, near = w && t > w.a ? Math.max(0, 1 - part(t, w.a, w.b)) : 0, s = near > 0.05 ? near * (0.5 + dice(i, 3)) * Math.sin(k * Math.PI) : 0.001, c = Math.cos(turn[f]), n = Math.sin(turn[f]), x = (dice(i, 4) - 0.5) * 1.7, z = -LONG / 2 - 0.1 + k * 0.6; drops.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(fx[f] + (x * c + z * n) * F, 0.04 + 0.16 * hop(k, 0, 1), fz[f] + (z * c - x * n) * F)) } drops.instanceMatrix.needsUpdate = true
        void sparks
      },
    }
  },
})
