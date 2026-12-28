// Beitostølen: the slope above the village, the chairlift, and the ski school from 1965.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import type place from './location'

type World = World3D<keyof typeof place.secrets>

/** `up` is the height of the ground, `say` puts words on a board. */
export function beitostolen({ kit, root, sound, sparks, act, every }: World, up: (x: number, z: number) => number, say: (p: T.Object3D, text: string, h: number, x: number, y: number, z: number) => T.Group) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
  const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(V(x, y, z))
  const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
  const thud = (n: number) => sound.note(n, { voice: 'wood', vol: 0.18, dur: 0.3 })

  // The snow is a surface of its own, smoother than the hill under it, so that nobody sinks in. Everything on it asks `snow` how high it is.
  const CELL = 0.1, X0 = 0.8, Z0 = -14.9, NX = 37, NZ = 41
  const cover = (x: number, z: number) => { const half = lerp(0.8, 1.5, part(z, -14.7, -13)) + 0.07 * Math.sin(z * 5 + (x > 2.6 ? 2 : 0)); return ramp(half - Math.abs(x - 2.6), 0, 0.22) * ramp(z, -14.8, -14.5) * (1 - ramp(z, -11.2, -10.95)) }
  const grid = Array.from({ length: NX * NZ }, (_, n) => { const x = X0 + (n % NX) * CELL, z = Z0 + Math.floor(n / NX) * CELL; let sum = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) sum += up(x + i * 0.08, z + j * 0.08); return lerp(up(x, z) - 0.14, Math.max(sum / 49, up(x, z) - 0.02) + 0.075, cover(x, z)) })
  const snow = (x: number, z: number) => { const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / CELL)), v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL)), i = Math.floor(u), j = Math.floor(v), at = (a: number, b: number) => grid[(j + b) * NX + i + a]; return lerp(lerp(at(0, 0), at(1, 0), u - i), lerp(at(0, 1), at(1, 1), u - i), v - j) }
  { const pos: number[] = [], col: number[] = [], white = new T.Color('#f4f8fb'); for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { if (![0, 1].some((a) => [0, 1].some((b) => cover(X0 + (i + a) * CELL, Z0 + (j + b) * CELL) > 0))) continue; const q = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [X0 + (i + a) * CELL, grid[(j + b) * NX + i + a], Z0 + (j + b) * CELL]), k = 0.985 + 0.03 * dice(i, j); for (const n of [0, 1, 2, 1, 3, 2]) { pos.push(...q[n]); col.push(white.r * k, white.g * k, white.b * k) } } kit.mesh(root, kit.colored(pos, col), '#ffffff') }
  for (const [x, z, h] of [[4.35, -12.5, 0.55], [4.2, -13.4, 0.45], [4.6, -13, 0.4], [0.75, -12.9, 0.5], [0.95, -13.7, 0.42], [0.6, -13.4, 0.36]]) kit.spruce(root, x, z, h, up(x, z) - 0.04, { snow: true })
  const hill = kit.live(root)
  // The lift: four masts, a wheel at each end, and six chairs that never stop.
  const LOW = V(1.5, 0, -11.45), HIGH = V(1.95, 0, -14.05), WIRE = 0.62, SIDE = 0.15, dir = HIGH.clone().sub(LOW).normalize(), across = V(-dir.z, 0, dir.x), steel = '#5d6673'
  const masts = [0, 0.36, 0.7, 1].map((k) => { const p = LOW.clone().lerp(HIGH, k); return p.setY(snow(p.x, p.z) + WIRE) })
  const wire = (k: number) => { const n = [0, 0.36, 0.7, 1], i = k < n[1] ? 0 : k < n[2] ? 1 : 2; return masts[i].clone().lerp(masts[i + 1], (k - n[i]) / (n[i + 1] - n[i])) }
  masts.forEach((m, i) => { const end = i % 3 === 0; kit.rod(root, steel, [m.x, m.y - WIRE - 0.1, m.z], [m.x, m.y + 0.02, m.z], end ? 0.035 : 0.022); if (end) kit.disk(root, '#d8433a', SIDE, 0.035, m.x, m.y - 0.015, m.z, SIDE, 18); else kit.rod(root, steel, m.clone().addScaledVector(across, -SIDE - 0.03).toArray(), m.clone().addScaledVector(across, SIDE + 0.03).toArray(), 0.016) })
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kit.rod(root, '#2f3442', masts[i].clone().addScaledVector(across, s * SIDE).toArray(), masts[i + 1].clone().addScaledVector(across, s * SIDE).toArray(), 0.007)
  { const g = kit.group(root, HIGH.x - 0.32, snow(HIGH.x - 0.32, HIGH.z) - 0.04, HIGH.z - 0.05); g.rotation.y = 0.2; kit.box(g, '#8a5638', 0.2, 0.2, 0.2); kit.box(g, kit.window, 0.12, 0.08, 0.02, 0, 0.09, 0.1); kit.box(g, '#f3f8fb', 0.25, 0.04, 0.25, 0, 0.2, 0) }
  /** Round and round: half of it up, half of it down. Position of the wire, and which way it goes. */
  const round = (p: number) => { const q = ((p % 1) + 1) % 1, rise = q < 0.5, k = part(rise ? q * 2 : 2 - q * 2, 0.02, 0.98), near = Math.min(Math.abs(q), Math.abs(q - 0.5), Math.abs(q - 1)), swing = part(near, 0, 0.02); return { at: wire(k).addScaledVector(across, (rise ? 1 : -1) * SIDE * swing), yaw: Math.atan2(dir.x, dir.z) + (rise ? 0 : Math.PI) } }
  // Six people, one to a chair. While the chair goes down empty, its passenger skis down, and meets it at the bottom.
  const planks = (p: ReturnType<typeof kit.person>, c: string) => { for (const l of [p.legL, p.legR]) { kit.box(l, c, 0.05, 0.018, 0.5, 0, -0.19, 0.03); const tip = kit.box(l, c, 0.05, 0.016, 0.07, 0, -0.18, 0.3); tip.rotation.x = -0.5 } }
  const sticks = (p: ReturnType<typeof kit.person>) => { for (const a of [p.armL, p.armR]) kit.rod(a, '#4a4c55', [0, -0.14, 0.02], [0, -0.26, -0.28], 0.009) }
  const CREW = [['#e2582f', '#ffd447', '#2f6fb0'], ['#a45fc4', '', ''], ['#2f8fd0', '#ffffff', '#e2385a'], ['#5aa04a', '#e2582f', '#24304a'], ['#ffc12e', '#2f6fb0', '#5aa04a'], ['#e2385a', '#fbf6ea', '#ff8a1f']]
  const crew = CREW.map(([coat, hat, ski], i) => {
    const g = kit.live(root), p = kit.person(g, 0, 0.022, 0, { coat, hat: hat || undefined, hair: '#1d1a22', trousers: '#2b2f3f', size: 0.5 }), seat = kit.live(root), lane = [2.75, 2.2, 3.35, 2.45, 3.6, 3][i]
    kit.rod(seat, steel, [0, 0, 0], [0, -0.13, 0], 0.008); kit.rod(seat, steel, [-0.1, -0.13, -0.05], [0.1, -0.13, -0.05], 0.007); for (const s of [-1, 1]) kit.rod(seat, steel, [s * 0.1, -0.13, -0.05], [s * 0.1, -0.34, -0.05], 0.007); kit.box(seat, '#2f3442', 0.2, 0.018, 0.1, 0, -0.35, 0); kit.box(seat, '#2f3442', 0.2, 0.1, 0.012, 0, -0.33, -0.055)
    if (ski) { planks(p, ski); sticks(p) }
    const way = new T.CatmullRomCurve3([[2.05, -14.12], [lerp(2.3, lane, 0.5), -14], [lane, -13.3], [lane + 0.05, -12.5], [lerp(lane, 2.2, 0.2), -11.75], [lerp(lane, 1.7, 0.6), -11.42], [1.62, -11.4]].map(([x, z]) => V(x, 0, z)))
    const turns = 3 + (i % 3) * 0.5, wide = 0.12 + 0.03 * (i % 2)
    const place = (q: number) => { const v = way.getPointAt(q), d = way.getTangentAt(q), o = wide * Math.sin(q * turns * TAU / 0.8) * ramp(q, 0.05, 0.2) * (1 - ramp(q, 0.68, 0.82)); return V(v.x + d.z * o, 0, v.z - d.x * o) }
    return { g, p, seat, place, board: !ski, turns }
  })
  // Tracks in the snow, one for each of them.
  for (const { place } of crew) { const pos: number[] = [], col: number[] = [], tone = new T.Color('#c9d9e6'), N = 90, rail = (k: number) => { const u = lerp(0.06, 0.8, k / N), a = place(u), b = place(u + 0.005).sub(a).normalize(); return [-1, 1].map((s): P3 => { const x = a.x + b.z * 0.022 * s, z = a.z - b.x * 0.022 * s; return [x, snow(x, z) + 0.009, z] }) }; for (let i = 0; i < N; i++) { const [a, b] = rail(i), [c, d] = rail(i + 1); for (const v of [a, c, b, b, c, d]) { pos.push(...v); col.push(tone.r, tone.g, tone.b) } } kit.mesh(root, kit.colored(pos, col), '#ffffff') }
  // One of the six has a snowboard and a violin. Nobody knows why, and nobody counts it.
  const fiddler = crew[1], violin = kit.live(fiddler.p.g, 0.055, 0.36, 0.075), bow = kit.live(violin, 0, 0.026, 0.05), plank = kit.live(fiddler.g)
  { const wood = '#a8562e'; violin.rotation.set(0, 0.6, 0); kit.ball(violin, wood, 0.043, 0, 0, 0.02, 0.016, 0.045); kit.ball(violin, wood, 0.034, 0, 0, 0.082, 0.015, 0.036); kit.rod(violin, '#3a2a24', [0, 0.012, 0.05], [0, 0.012, 0.215], 0.009); kit.ball(violin, wood, 0.014, 0, 0.012, 0.222)
    kit.rod(bow, '#f4f1ea', [-0.17, 0, 0], [0.12, 0, 0], 0.006); kit.rod(bow, '#5a3426', [-0.17, 0.012, 0], [0.12, 0.008, 0], 0.006)
    kit.box(plank, '#ff5f8a', 0.08, 0.014, 0.22, 0, 0.006, 0); for (const s of [-1, 1]) kit.box(plank, '#ff5f8a', 0.075, 0.012, 0.045, 0, 0.01, s * 0.125).rotation.x = -s * 0.45 }
  // Long wavy hair that flies behind her, a cream headband with a bow, long lashes, rosy cheeks and a smile.
  const mane = kit.live(fiddler.p.head, 0, 0.09, -0.05)
  { const { head, g } = fiddler.p, HAIR = '#1d1a22', SHINE = '#35303f', CREAM = '#fff4e2'
    kit.ball(mane, HAIR, 0.076, 0, -0.06, -0.018, 0.105, 0.045); for (const [x, y, z, r, c] of [[-0.045, -0.15, -0.03, 0.034, HAIR], [0, -0.17, -0.036, 0.036, SHINE], [0.045, -0.15, -0.03, 0.034, HAIR], [-0.026, -0.2, -0.05, 0.024, SHINE], [0.024, -0.205, -0.05, 0.024, HAIR]] as const) kit.ball(mane, c, r, x, y, z, r * 1.5)
    for (const s of [-1, 1]) {
      kit.ball(head, HAIR, 0.02, s * 0.08, 0.035, 0.012, 0.058); kit.ball(head, SHINE, 0.015, s * 0.081, -0.02, 0.016, 0.026)
      kit.ball(head, '#241d2b', 0.0135, s * 0.032, 0.07, 0.079, 0.016); kit.ball(head, '#ffffff', 0.0045, s * 0.032 + 0.004, 0.076, 0.091)
      for (const k of [0, 1]) kit.rod(head, '#241d2b', [s * (0.037 + k * 0.004), 0.081 - k * 0.006, 0.082], [s * (0.05 + k * 0.004), 0.092 - k * 0.009, 0.079], 0.0028)
      kit.ball(head, '#f59a9a', 0.014, s * 0.05, 0.045, 0.064, 0.01, 0.008); kit.rod(head, '#c8405a', [0, 0.031, 0.081], [s * 0.017, 0.037, 0.08], 0.0038)
      kit.ball(head, CREAM, 0.022, 0.07 + s * 0.016, 0.135 + s * 0.012, 0.03, 0.014)
    }
    kit.ring(head, CREAM, 0.088, 0.012, 0, 0.105, -0.008).rotation.x = Math.PI / 2 - 0.12; kit.ball(head, '#e88aa8', 0.01, 0.073, 0.136, 0.042)
    for (const [r, y, w] of [[0.062, 0.348, 0.02], [0.102, 0.155, 0.017]]) kit.ring(g, CREAM, r, w, 0, y, 0).rotation.x = Math.PI / 2 } // fur at the neck and the hem
  const flat = new T.Quaternion(), spin = new T.Quaternion(), UP = V(0, 1, 0), roll = new T.Euler()
  /** Puts somebody on the snow at x, z: on top of it, and at right angles to it. */
  const stand = (g: T.Object3D, x: number, z: number, yaw: number, lean = 0) => {
    const e = 0.09, slope = V(snow(x - e, z) - snow(x + e, z), 2 * e, snow(x, z - e) - snow(x, z + e)).normalize(), fx = Math.sin(yaw) * 0.11, fz = Math.cos(yaw) * 0.11
    g.position.set(x, Math.max(snow(x, z), (snow(x + fx, z + fz) + snow(x - fx, z - fz)) / 2) + 0.012, z); g.quaternion.copy(flat.setFromUnitVectors(UP, slope)).multiply(spin.setFromEuler(roll.set(0, yaw, lean, 'YXZ')))
  }
  const c0 = Math.atan2(dir.x, dir.z)
  every((t) => crew.forEach(({ g, p, seat, place, board, turns }, i) => {
    const k = (t / 34 + i / 6) % 1, c = round(k), riding = k < 0.485, q = ramp(part(k, 0.5, 0.94), 0, 1) * 0.35 + part(k, 0.5, 0.94) * 0.65
    seat.position.copy(c.at); seat.rotation.set(0.05 * Math.sin(t * 1.3 + i), c.yaw, 0)
    if (riding) { const up0 = part(k, 0, 0.018); g.position.copy(c.at); g.position.y -= lerp(0.42, 0.405, up0); g.quaternion.identity(); g.rotation.set(0, c.yaw, 0) }
    else {
      const u = Math.min(0.995, q), v = place(u), w = place(Math.min(1, u + 0.004)).sub(place(Math.max(0, u - 0.004))), bent = ramp(u, 0.05, 0.2) * (1 - ramp(u, 0.68, 0.82)), s = Math.sin((u * turns * TAU) / 0.8) * bent, LIFT = c0 - TAU
        const off = part(k, 0.485, 0.5), yaw = lerp(c0, Math.atan2(w.x, w.z), off), ready = ramp(k, 0.945, 0.98)
        stand(g, v.x, v.z, ready > 0 ? lerp(-Math.PI / 2, LIFT, ready) : yaw, -0.22 * s); if (off < 1) g.position.lerpVectors(c.at.clone().setY(c.at.y - 0.405), g.position.clone(), off)
    }
    const sit = riding ? part(k, 0.004, 0.02) * (1 - part(k, 0.47, 0.485)) : 0, down = !riding && q < 0.8 ? 1 : 0
    p.g.rotation.set(0, board && !riding ? Math.PI / 2 : 0, 0); p.legL.rotation.x = p.legR.rotation.x = -1.4 * sit - 0.25 * down * (board ? 0 : 1); p.g.rotation.x = board ? 0 : 0.2 * down; p.g.position.y = 0.022
    if (board) {
      plank.position.set(0, 0.075 * sit, 0.085 * sit); p.legL.rotation.z = riding ? 0 : -0.3; p.legR.rotation.z = riding ? 0 : 0.3
      const saw = Math.sin(t * 5.2) + 0.4 * Math.sin(t * 13); bow.position.x = 0.06 * saw; p.armL.rotation.set(-1.35, 0, 0.55 + 0.25 * saw); p.armR.rotation.set(-1.45, 0, 0.35); p.head.rotation.set(0.1, 0.35, 0.22); mane.rotation.set(0.12 + 0.3 * down + 0.1 * Math.sin(t * 4.3), 0, 0.12 * Math.sin(t * 2.7))
    } else { p.armL.rotation.set(-0.7 - 0.2 * sit, 0, -0.25); p.armR.rotation.set(-0.7 - 0.2 * sit, 0, 0.25); p.head.rotation.y = sit * 0.5 * Math.sin(t * 0.7 + i * 2) }
  }))
  // 1965: first there was only a sign.
  const board = kit.live(hill, 4.12, 0.05, -11.1), teacher = kit.person(hill, 0, 0, 0, { coat: '#c8302c', hat: '#ffffff', trousers: '#24304a', size: 0.62 }), notice = say(board, 'SKI SCHOOL', 0.17, 0, 0.36, 0)
  kit.rod(board, '#8a5638', [0, -0.05, -0.02], [0, 0.36, -0.02], 0.018); notice.rotation.y = 0.1; planks(teacher, '#f0c040'); sticks(teacher)
  const pupils = [['#e9b23b', '#3f8f8a'], ['#3f7fb5', '#e2582f'], ['#5aa04a', '#ffffff'], ['#d86aa0', '#ffd447']].map(([coat, hat], i) => {
    const x = 2.15 + i * 0.3, g = kit.live(hill), cold = kit.person(g, 0, 0, 0, { coat: '#d9cdb8', trousers: '#8b8578', hair: ['#6d4630', '#e0b04a', '#3a2a24', '#a8562e'][i], size: 0.5 }), warm = kit.person(g, 0, 0, 0, { coat, hat, trousers: '#24304a', size: 0.52 }), gear = [cold, warm].map((p) => { const l = kit.live(p.g); for (const s of [-1, 1]) { kit.box(l, coat, 0.05, 0.018, 0.5, s * 0.045, -0.02, 0.03); kit.box(l, coat, 0.05, 0.016, 0.07, s * 0.045, -0.01, 0.3).rotation.x = -0.5 } return l })
    return { x, g, cold, warm, gear }
  })
  act('beitostolen', hill, {
    seconds: 14,
    cues: [[0.5, () => { thud(48); thud(53) }], [1.4, () => sound.tune('67:.5 72:.5 76', { voice: 'glass', bpm: 210, vol: 0.08 })], ...[0, 1, 2, 3].map((i): [number, () => void] => [4 + i * 0.35, () => sound.note(60 + i * 4, { voice: 'wood', vol: 0.16 })]), ...[0, 1, 2, 3].map((i): [number, () => void] => [6.8 + i * 0.35, () => sound.note(72 + i * 4, { voice: 'glass', vol: 0.09 })]), [9, () => { sound.tune('74:.5 78:.5 81:.5 78:.5 79:.5 76:.5 73:.5 76:.5 74:.5 78:.5 81:.5 86:1.5', { voice: 'glass', bpm: 250, vol: 0.08 }); sound.hiss({ from: 900, to: 1500, dur: 2.6, vol: 0.05 }) }], [11.9, () => { thud(43); sparks.burst(spot(pupils[0].g, 0, 0.1, 0), { n: 24, colors: ['#ffffff', '#e6eff5'], up: 1.1, speed: 0.6, size: 0.06 }) }]],
    play(t) {
      const over = 1 - ramp(t, 13.4, 14), go = ramp(t, 9, 11.8), tx = lerp(3.45, 2.75, go)
      size(board, pop(part(t, 0.3, 0.8)) * over); size(notice, 1)
      stand(teacher.g, tx, -11.22, lerp(-0.5, -Math.PI / 2, hold(t, 8.6, 9, 11.8, 12.3))); size(teacher.g, 0.62 * pop(part(t, 0.7, 1.2)) * over); teacher.armR.rotation.set(-0.6, 0, 0.3 + 2.1 * hold(t, 1.2, 1.5, 3, 3.4) + 2.1 * hold(t, 8.2, 8.5, 9, 9.3)); teacher.armL.rotation.set(-0.6, 0, -0.3)
      pupils.forEach(({ x, g, cold, warm, gear }, i) => {
        const came = ramp(t, 1.6 + i * 0.25, 3.2 + i * 0.25), skis = pop(part(t, 4 + i * 0.35, 4.4 + i * 0.35)), dressed = part(t, 6.8 + i * 0.35, 7.1 + i * 0.35), slide = ramp(t, 9.2 + (3 - i) * -0.12, 12 + (3 - i) * -0.12), last = i === 0 ? 1 : 0
        const px = lerp(x, x - 0.65 + (i - 1.5) * 0.02, slide), pz = lerp(-10.98, -11.22, came), fall = last * hold(t, 11.8, 12, 13.1, 13.4)
        stand(g, px, pz, lerp(lerp(0.4, 0.15, came), -Math.PI / 2, hold(t, 8.7, 9.1, 12.2, 12.6))); size(g, part(t, 1.6 + i * 0.25, 1.9 + i * 0.25) * over)
        // First they shiver, then they shine.
        const shiver = came * (1 - dressed) * Math.sin(t * 34 + i) * (t > 5.2 ? 1 : 0.4); cold.g.rotation.z = 0.05 * shiver; size(cold.g, dressed < 0.5 ? 0.5 : 0); size(warm.g, dressed >= 0.5 ? 0.52 * (1 + 0.25 * hop(dressed, 0.5, 1)) : 0); gear.forEach((l) => size(l, skis))
        cold.walk(t * 10 + i, came < 1 ? 0.6 : 0); const hug = part(t, 3.2 + i * 0.25, 3.5 + i * 0.25); cold.armL.rotation.set(lerp(cold.armL.rotation.x, -1, hug), 0, 0.75 * hug); cold.armR.rotation.set(lerp(cold.armR.rotation.x, -1, hug), 0, -0.75 * hug)
        const wobble = slide > 0 && slide < 1 ? Math.sin(t * 9 + i * 2) : 0, cheer = hold(t, 12.1, 12.4, 13, 13.4); warm.g.rotation.set(-0.9 * fall, 0, 0.1 * wobble); warm.g.position.y = 0.02 * fall; warm.legL.rotation.x = warm.legR.rotation.x = -0.9 * fall
        warm.armL.rotation.set(-0.5, 0, -0.5 - 0.7 * Math.abs(wobble) - 1.6 * cheer); warm.armR.rotation.set(-0.5, 0, 0.5 + 0.7 * Math.abs(wobble) + 1.6 * cheer)
      })
    },
    focus: 0.12, look: [2.75, 0.45, -11.6], photo: 8.2,
  })
}
