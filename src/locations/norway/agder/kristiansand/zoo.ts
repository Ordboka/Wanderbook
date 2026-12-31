// The zoo and its two famous neighbours: Julius, Cardamom Town and the black ship.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { GRANITE as granite, curve, doll as body, size, spot } from '../parts'
import { plan, type W } from './sights'

export const LAKE_AT: P2 = [8.9, -16.2]
/** `F` turns a share of the old whole-coast view into a share of this one. */
export function zooStories({ kit, root, sound, sparks, secret }: W, { JULIUS, CARDAMOM, LAKE }: Record<'JULIUS' | 'CARDAMOM' | 'LAKE', T.Object3D>, G: number, F: number) {
  const doll = (...[p, ...rest]: Parameters<typeof body> extends [unknown, ...infer R] ? R : never) => body(kit, p, ...rest)
  // ---------- the zoo: Julius ----------
  kit.area(JULIUS, kit.water('#4fa9c0', '#b7e8ea'), [[6.3, -5.9], [8.4, -6.2], [9.5, -5], [8.8, -3.4], [6.9, -3.3], [6, -4.4]], { y: G - 0.02, h: 0.04 })
  kit.area(JULIUS, '#8fc36a', [[6.8, -5.6], [8.3, -5.8], [9.1, -5], [8.5, -3.9], [7.1, -3.8], [6.5, -4.5]], { y: G, h: 0.08 })
  const zoo = kit.live(JULIUS, 7.8, G + 0.08, -4.7)
  const logs = '#a97b4f'
  for (const [x, z] of [[0, -0.75], [1, -0.75], [0, 0], [1, 0]]) kit.rod(zoo, logs, [x, 0, z], [x, 1.35, z], 0.055)
  kit.box(zoo, '#c49a66', 1.2, 0.07, 0.95, 0.5, 0.75, -0.38); kit.box(zoo, '#c49a66', 0.7, 0.07, 0.5, 0.5, 1.35, -0.55)
  kit.rod(zoo, logs, [-0.7, 0.02, 0.05], [0, 0.78, -0.1], 0.05); kit.box(zoo, '#b08a5c', 1, 0.05, 0.3, -1.55, -0.04, 0.38); kit.rod(zoo, logs, [0, 1.3, 0], [1, 1.3, 0], 0.035); kit.tube(zoo, '#d9c08c', [[0.05, 1.28, 0], [0.4, 0.95, 0.06], [0.75, 1.02, 0.06], [1, 1.28, 0]], 0.02)
  const chimp = (p: T.Object3D, tone = '#33272a') => {
    const g = kit.live(p), body = kit.live(g)
    for (const s of [-1, 1]) { kit.rod(body, tone, [s * 0.07, 0.17, 0], [s * 0.12, 0.04, 0.05], 0.045); kit.ball(body, '#8a6a58', 0.045, s * 0.13, 0.03, 0.08, 0.025, 0.06) }
    kit.ball(body, tone, 0.14, 0, 0.27, 0, 0.17, 0.12); kit.ball(body, '#7a5f55', 0.08, 0, 0.27, 0.075, 0.1, 0.05)
    const head = kit.live(body, 0, 0.47, 0.03)
    kit.ball(head, tone, 0.12); kit.ball(head, '#d3a98a', 0.085, 0, 0, 0.06, 0.08, 0.05); kit.ball(head, '#d3a98a', 0.07, 0, -0.045, 0.085, 0.045, 0.05)
    for (const s of [-1, 1]) { kit.ball(head, '#d3a98a', 0.045, s * 0.125, 0.015, 0, 0.05, 0.02); kit.ball(head, '#1f181a', 0.016, s * 0.034, 0.025, 0.108) }
    kit.rod(head, '#6b463c', [-0.035, -0.055, 0.128], [0.035, -0.055, 0.128], 0.009)
    const arms = [-1, 1].map((s) => { const a = kit.live(body, s * 0.12, 0.37, 0); kit.rod(a, tone, [0, 0, 0], [s * 0.05, -0.27, 0.03], 0.038); kit.ball(a, '#8a6a58', 0.042, s * 0.05, -0.29, 0.03); return a })
    return { g, body, head, arms }
  }
  const table = kit.live(zoo, -0.55, 0, 0.75)
  kit.box(table, '#d2322c', 0.62, 0.03, 0.42, 0, 0.27, 0); for (const x of [-0.25, 0.25]) for (const z of [-0.15, 0.15]) kit.rod(table, '#8a5a3a', [x, 0, z], [x, 0.27, z], 0.022)
  for (const x of [-0.16, 0.18]) kit.disk(table, '#ffffff', 0.045, 0.06, x, 0.3, 0.05)
  kit.ball(table, '#ffd23f', 0.05, 0.02, 0.33, -0.05, 0.03, 0.09)
  const julius = chimp(zoo), mug = kit.live(julius.arms[1], 0.05, -0.31, 0.06); kit.disk(mug, '#3b7ea1', 0.045, 0.08)
  const family = [doll(zoo, '#3b7ea1', { hair: '#7a4a2c' }), doll(zoo, '#e9a23b', { hair: '#e0b04a', skirt: '#a8433a' })]
  const troop = [[0.03, 0.82, -0.24], [0.97, 0.82, -0.18], [0.5, 0.82, -0.12]].map(([x, y, z], i) => ({ c: chimp(zoo, ['#2b2124', '#40302e', '#33272a'][i]), x, y, z }))
  const leave = [curve([[-1.01, 0.72], [-1.18, 0.45], [-1.6, 0.38], [-2.25, 0.38]]), curve([[-0.09, 0.72], [-0.12, 0.4], [-0.6, 0.33], [-1.2, 0.37], [-2.25, 0.38]])]
  const home: [number, number, number] = [-0.55, 0.05, 0.42]
  secret('julius', zoo, {
    seconds: 10.5,
    cues: [
      [0.4, () => sound.note(84, { voice: 'glass' })], [0.9, () => sound.note(88, { voice: 'glass' })],
      [3.4, () => { sound.glide(500, 300, { dur: 0.3, type: 'triangle' }); sound.glide(560, 320, { dur: 0.3, delay: 0.25, type: 'triangle' }) }],
      [4.6, () => sound.tune('60 58 55:2', { voice: 'glass', bpm: 110 })],
      [7, () => [0, 1, 2].forEach((i) => sound.glide(300, 620, { dur: 0.25, delay: i * 0.25, type: 'triangle' }))],
      [8.3, () => { [0, 1, 2, 3, 4].forEach((i) => sound.glide(420 + i * 60, 820 + i * 80, { dur: 0.22, delay: i * 0.18, type: 'triangle', vol: 0.1 })); sparks.burst(spot(zoo, 0.5, 1.8, -0.5), { n: 30, colors: ['#8fc36a', '#c5e59a', '#ffd76a'] }) }],
    ],
    play(t) {
      const grow = lerp(0.95, 1.35, ramp(t, 2.2, 3.4)), end = t > 10 ? 1 : 0, a = ramp(t, 2.3, 3.5), b = ramp(t, 6.6, 7.4), c = ramp(t, 7.5, 8.1)
      // From the coffee table to the grass, all alone, then up the log and to the very top.
      const p = new T.Vector3(...home).lerp(new T.Vector3(-0.1, 0, -0.1), a).lerp(new T.Vector3(-0.1, 0, -0.1).lerp(new T.Vector3(0.45, 0, 0.72), a), a).lerp(new T.Vector3(-0.36, 0.44, 0), b), up = c ** 1.6
      p.set(lerp(p.x, 0.5, up), lerp(p.y, 1.42, c), lerp(p.z, -0.5, up))
      p.y += 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, 2.3, 2.5, 3.3, 3.5) + 0.35 * hop(t, 6.6, 7.4) + 0.6 * hop(c, 0, 1)
      julius.g.position.copy(end ? new T.Vector3(...home) : p)
      julius.g.scale.setScalar(end ? 0.95 * pop(part(t, 10, 10.4)) + 0.01 : grow * (1 - ramp(t, 9.8, 10)) + 0.01)
      julius.g.rotation.y = 0.9 * hold(t, 2.2, 2.4, 3.3, 3.6)
      const sad = hold(t, 3.9, 4.4, 6, 6.5), proud = hold(t, 8.1, 8.3, 9.5, 9.8)
      julius.body.rotation.x = 0.28 * sad; julius.head.rotation.x = 0.4 * sad
      julius.arms[1].rotation.x = -1.7 * (t <= 0 || end ? 0.45 : hold(t, 0, 0.3, 1.9, 2.2)) - 1.3 * hold(t, 0.4, 0.6, 1, 1.3) + (proud ? -1.2 * proud + 0.6 * Math.sin(t * 24) * proud : 0)
      julius.arms[0].rotation.x = proud ? -1.2 * proud - 0.6 * Math.sin(t * 24) * proud : 0
      mug.visible = t < 2.2 || t > 10
      family.forEach((g, i) => { 
        // Home over the plank, one after the other, and the second one only when he is out of the way.
        const s = i ? 1 : -1, from = i ? 3.1 : 2.6, to = i ? 4.8 : 3.8, k = t > 9 ? 0 : 0.5 * (part(t, from, to) + ramp(t, from, to)), d = leave[i].getTangentAt(k), go = t > 9 ? 0 : ramp(t, from - 0.1, from + 0.2)
        size(g, 1.35 * (1 - ramp(t, to - 0.3, to)) + 1.35 * part(t, 10, 10.4)); g.position.copy(leave[i].getPointAt(k)).setY(k > 0 ? 0.03 * Math.abs(Math.sin(t * 9)) : 0); g.rotation.y = lerp(-s * 0.9, Math.atan2(d.x, d.z), go)
      })
      troop.forEach(({ c: m, x, y, z }, i) => {
        const shy = hold(t, 3.3, 3.7, 6.2, 6.6), party = hold(t, 8.2, 8.4, 9.6, 9.9)
        m.g.position.set(x, y + 0.14 * party * Math.abs(Math.sin(t * 9 + i)), z); m.g.rotation.y = Math.PI * shy + (i - 1) * -0.25
        m.arms.forEach((q, j) => { q.rotation.z = (j ? 2.6 : -2.6) * party; q.rotation.x = 0 })
      })
    },
    idle(t) {
      julius.arms[1].rotation.x = -0.77 - 0.75 * Math.max(0, Math.sin(t * 1.3)) ; julius.head.rotation.y = 0.5 * Math.sin(t * 0.7)
      troop.forEach(({ c: m }, i) => { m.head.rotation.y = 0.5 * Math.sin(t * 0.9 + i * 2) })
    },
    focus: 0.27 * F * 1.25, look: [0.1, 1.7, 0.1], photo: 8.8, walk: [[0, 0, 32]],
  })

  // ---------- Cardamom Town ----------
  const town = kit.live(CARDAMOM, 9.1, G, -2)
  kit.area(town, '#f0dcae', [[-1.5, -0.5], [1.4, -0.6], [1.8, 0.7], [0.6, 1.4], [-1.3, 1.2]], { h: 0.04 })
  const hut = (x: number, z: number, c: string, roof: string, h: number, turn: number) => { kit.disk(town, c, 0.33, h, x, 0.04, z, 0.31, 14); kit.lathe(town, roof, [[0.42, 0], [0.3, 0.16], [0.09, 0.42], [0, 0.55]], x, h + 0.02, z, 14); const d = kit.group(town, x, 0.04, z); d.rotation.y = turn; kit.box(d, '#6b4a8c', 0.17, 0.3, 0.06, 0, 0, 0.31); kit.box(d, kit.window, 0.11, 0.12, 0.05, 0.02, h * 0.62, 0.31) }
  hut(-0.95, 0.1, '#f2b04a', '#d8573c', 0.7, 0.1); hut(-0.15, -0.45, '#f7e3a0', '#3f9a94', 0.62, 0); hut(1.45, -0.75, '#e98a6a', '#4a6fa5', 0.6, 0)
  // The tower, which will be needed.
  kit.lathe(town, '#fbeecb', [[0.34, 0], [0.27, 1.45], [0, 1.45]], 0.75, 0.04, -0.4, 16); kit.disk(town, '#d8573c', 0.38, 0.08, 0.75, 1.45, -0.4)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(town, '#fbeecb', [0.75 + Math.cos(a) * 0.25, 1.5, -0.4 + Math.sin(a) * 0.25], [0.75 + Math.cos(a) * 0.25, 1.85, -0.4 + Math.sin(a) * 0.25], 0.03) }
  kit.lathe(town, '#3f9a94', [[0.4, 0], [0.33, 0.2], [0.1, 0.42], [0, 0.62]], 0.75, 1.83, -0.4, 16); kit.box(town, '#6b4a8c', 0.2, 0.36, 0.08, 0.75, 0.04, -0.09); for (const y of [0.65, 1.05]) kit.box(town, kit.window, 0.11, 0.16, 0.05, 0.75, y, -0.09)
  const bell = kit.live(town, 0.75, 1.78, -0.4); kit.cone(bell, '#e2b04a', 0.12, 0.17, 0, -0.18, 0)
  const flames = [0, 1, 2, 3].map((i) => { const g = kit.live(town, 0.75 + 0.2 * Math.cos(i * 1.6 + 0.8), 1.5, -0.4 + 0.24 * Math.sin(i * 1.6 + 0.8)); kit.cone(g, kit.lit('#ff7a2a'), 0.14, 0.5, 0, 0, 0, 7); kit.cone(g, kit.lit('#ffe27a'), 0.08, 0.3, 0, 0, 0.05, 7); return g })
  const gang = [['#5b6e3f', '#2b2024'], ['#8a4a35', '#b5642f'], ['#4c5b7c', '#4b3a2c']].map(([coat, hair], i) => {
    const p = kit.person(town, 0, 0, 0, { coat, hair, trousers: '#5d4a3a', size: 1.3 })
    kit.ball(p.head, hair, 0.075, 0, 0.0, 0.035, 0.045, 0.06) // three beards that have never met a barber
    const pail = kit.live(p.armR, 0.03, -0.2, 0); kit.disk(pail, '#8fa3ad', 0.045, 0.1, 0, -0.08, 0, 0.065, 12)
    const loot = kit.live(p.armL, -0.03, -0.18, 0.04)
    if (i === 0) kit.ball(loot, '#c98a4a', 0.07, 0, 0, 0.05, 0.05, 0.15); else if (i === 1) for (let j = 0; j < 3; j++) kit.ball(loot, '#c0503c', 0.035, 0, -0.02 - j * 0.08, 0, 0.055); else kit.ball(loot, '#8a6a4a', 0.12, 0, -0.02, 0, 0.13)
    const hat = kit.live(p.head, 0, 0.14, -0.01)
    if (i === 0) { kit.ball(hat, '#e8402f', 0.1, 0, 0, 0, 0.09); kit.ring(hat, '#e2b04a', 0.095, 0.022, 0, -0.01, 0).rotation.x = Math.PI / 2; kit.box(hat, '#e2b04a', 0.05, 0.08, 0.03, 0, 0.0, 0.09) }
    else if (i === 1) { kit.disk(hat, '#2b2024', 0.15, 0.02); kit.disk(hat, '#2b2024', 0.09, 0.2); kit.disk(hat, '#e8402f', 0.093, 0.04, 0, 0.02, 0) }
    else { kit.disk(hat, '#ffffff', 0.08, 0.09); kit.ball(hat, '#ffffff', 0.13, 0, 0.13, 0, 0.08) }
    return { ...p, pail, loot, hat }
  })
  const sneak = curve([[-1.7, 1.75], [-0.9, 1.15], [0, 1.02], [0.9, 1.0], [1.75, 0.8]])
  const buckets = [5, 5.35, 5.7], jets = buckets.map(() => { const g = kit.live(town); kit.ball(g, '#8fd4ee', 0.1, 0, 0, 0, 0.17, 0.1); kit.ball(g, '#d9f2fa', 0.06, 0.05, -0.16, 0); return g })
  secret('robbers', town, {
    seconds: 10,
    cues: [
      ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [0.3 + i * 0.42, () => sound.note(43 + (i % 2) * 6, { voice: 'wood', dur: 0.18, vol: 0.16 })]),
      ...[3.1, 3.5, 3.9, 4.3].map((s): [number, () => void] => [s, () => sound.note(79, { voice: 'bell', vol: 0.12 })]),
      [3, () => sound.hiss({ from: 700, to: 1100, dur: 2.4, vol: 0.09 })],
      ...buckets.map((s): [number, () => void] => [s + 0.35, () => { sound.hiss({ from: 2400, to: 500, dur: 0.5, vol: 0.2 }); sparks.burst(spot(town, 0.75, 1.8, -0.2), { n: 24, colors: ['#8fd4ee', '#ffffff'], up: 1.2, size: 0.07 }) }]),
      [6.9, () => { sound.tune('67:.5 67:.5 72 76', { voice: 'brass', bpm: 170 }); sparks.burst(spot(town, 0, 1, 1), { n: 40, colors: ['#ffd76a', '#ff8f6b', '#ffffff', '#3f9a94'] }) }],
    ],
    play(t) {
      const alarm = ramp(t, 3.2, 3.5), jobs = ramp(t, 6.4, 7)
      flames.forEach((f, i) => size(f, hold(t, 2.9 + i * 0.08, 3.4, buckets[Math.min(2, i)] + 0.3, buckets[Math.min(2, i)] + 0.8) * (1.7 + 0.35 * Math.sin(t * 17 + i * 2))))
      bell.rotation.z = 0.6 * Math.sin(t * 15) * hold(t, 3, 3.1, 4.6, 5)
      jets.forEach((g, i) => { const k = part(t, buckets[i] + 0.12, buckets[i] + 0.42); g.visible = k > 0 && k < 1; g.position.set(lerp(1.35 - i * 0.6, 0.75, k), lerp(0.7, 1.75, k) + 0.3 * hop(k, 0, 1), lerp(0.4, -0.15, k)); g.rotation.x = -0.5 - 0.6 * k })
      gang.forEach((g, i) => {
        const u = Math.min(1, Math.max(0, 0.38 + 0.46 * part(t, 0.1, 3) - i * 0.18)), q = sneak.getPointAt(u), d = sneak.getTangentAt(u)
        const run = ramp(t, 3.7 + i * 0.1, 4.7 + i * 0.1), tx = 1.3 - i * 0.6
        g.g.position.set(lerp(q.x, tx, run), 0.04 + (t < 3 ? 0.1 * Math.abs(Math.sin(t * 7.5 + i)) : 0) + 0.25 * hop(t, 3.2 + i * 0.05, 3.55 + i * 0.05) + 0.3 * hop(t, buckets[i], buckets[i] + 0.4), lerp(q.z, 0.5 + 0.15 * (i % 2), run) + 0.35 * jobs)
        size(g.g, t > 0 ? 1.3 * part(t, 0, 0.35) * (1 - ramp(t, 9.5, 9.9)) : 0)
        g.g.rotation.y = lerp(lerp(Math.atan2(d.x, d.z), 3, alarm), 0, jobs)
        g.walk(t < 3.2 ? t * 7.5 : t * 16, t < 3.1 ? 0.75 : 0.7 * hold(t, 3.7, 3.8, 4.7, 4.9))
        g.g.rotation.x = 0.16 * (1 - alarm)
        size(g.loot, 1 - ramp(t, 3.3, 3.6)); size(g.pail, ramp(t, 3.6, 3.9) * (1 - ramp(t, 6.3, 6.6)))
        if (t > 3.2) { g.armR.rotation.x += -2.6 * hop(t, buckets[i], buckets[i] + 0.6); const wave = hold(t, 7, 7.3, 9.1, 9.4); g.armL.rotation.z = -2.5 * wave; g.armL.rotation.x = 0 } else g.armL.rotation.z = -0.4
        size(g.hat, t > 6.4 + i * 0.25 ? pop(part(t, 6.4 + i * 0.25, 6.75 + i * 0.25)) : 0)
        if (t <= 0) { g.armL.rotation.z = 0; g.g.rotation.set(0, 0, 0) }
      })
    },
    focus: 0.29 * F * 1.25, look: [0.2, 1.8, 0.2], photo: 7.8,
  })

  // ---------- the black ship ----------
  // In the zoo they sail on a lake, so here too.
  kit.area(root, kit.water('#2f86ac', '#9fdce8'), Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 11) * TAU, q = 3.2 * (0.92 + 0.16 * dice(i, 4)); return [LAKE_AT[0] + Math.cos(a) * q, LAKE_AT[1] + Math.sin(a) * q * 0.95] }), { y: G - 0.02, h: 0.05 })
  const pirates = kit.live(LAKE, 9.7, G / 1.2, 2.2)
  const black = kit.live(pirates); black.rotation.y = 2.8
  {
    const L = 2.3, b = kit.boat(black, 0, 0, { color: '#2a2230', len: L, cabin: '' }); plan(kit, b, '#8c2f3c', L, 1.02, 0.15, 0.05); plan(kit, b, '#6b4a3a', L, 0.93, L * 0.11 - 0.004, 0.01); kit.box(b, '#3a3044', 0.46, 0.21, 0.69, -0.9, 0.25, 0)
    // Two masts with everything on them, and one aft with a topsail only, so that there is room for a captain.
    for (const [x, h, ks] of [[-0.62, 1.95, [0.82]], [0, 2.5, [0.29, 0.52, 0.74]], [0.6, 1.95, [0.34, 0.58, 0.82]]] as const) { kit.rod(b, '#7a5238', [x, 0.05, 0], [x, h, 0], 0.024); for (const k of ks) { const s = kit.box(b, '#5d4f68', 0.035, h * 0.19, L * (0.42 - k * 0.24), x + 0.03, h * k - 0.04, 0); s.rotation.y = -1 } }
    kit.rod(b, '#7a5238', [L * 0.45, 0.2, 0], [L * 0.7, L * 0.26, 0], 0.02)
  }
  { const f = kit.box(black, '#17131c', 0.4, 0.26, 0.02, 0.2, 2.2, 0); f.position.x = 0.22; kit.ball(black, '#ffffff', 0.07, 0.22, 2.35, 0); }
  const lamps = [-0.9, 0.95].map((x) => { kit.rod(black, '#7a5238', [x, 0.2, 0], [x, 0.62, 0], 0.02); kit.ball(black, kit.glow('#7dffb0', '#cfe6d6', 1.7), 0.08, x, 0.66, 0); return kit.halo(black, '#5dffa0', 1.5, x, 0.66, 0, { strength: 0.6 }) })
  void lamps
  const captain = kit.person(black, -0.93, 0.46, -0.06, { trousers: '#2b2430', hair: '#17131c', size: 1.75, turn: 2.6 })
  const red = kit.glow('#ff4a3c', '#a3182e', 0.28); kit.lathe(captain.g, red, [[0, 0], [0.14, 0], [0.12, 0.1], [0.09, 0.22], [0, 0.24]], 0, 0.12, 0, 12); for (const a of [captain.armL, captain.armR]) kit.rod(a, red, [0, 0.01, 0], [a === captain.armL ? -0.022 : 0.022, -0.12, 0], 0.036); kit.halo(captain.g, '#ffb45c', 1.6, 0, 0.4, -0.2, { strength: 0.35 })
  kit.ball(captain.head, '#17131c', 0.17, 0, 0.13, 0, 0.05, 0.11); kit.ball(captain.head, '#e2b04a', 0.03, 0, 0.17, 0.09); kit.ball(captain.head, '#17131c', 0.07, 0, -0.005, 0.045, 0.05, 0.05); kit.rod(captain.armR, '#dfe6ea', [0.03, -0.15, 0], [0.03, -0.24, 0.32], 0.018)
  const chest = kit.live(black, -0.1, 0.22, 0.12); kit.box(chest, '#8a5a34', 0.5, 0.24, 0.34); const lid = kit.live(chest, 0, 0.24, -0.17); kit.box(lid, '#a36c3e', 0.52, 0.09, 0.36, 0, 0, 0.17); kit.box(lid, '#e2b04a', 0.09, 0.1, 0.38, 0, 0, 0.17)
  const kids = ['#ffd23f', '#e8546a', '#3f9a94', '#8fb4ff', '#ff9a3d', '#b7e0a8'].map((c, i) => { const g = doll(pirates, kit.glow(c, c, 0.3), { hair: ['#e0b04a', '#2b2024', '#6d4630', '#b5642f', '#2b2024', '#e0b04a'][i], skin: ['#f0c09a', '#8d5a3b', '#f3cfae', '#f0c09a', '#c98f63', '#f0c09a'][i] }), a = kit.live(g, 0.1, 0.32, 0); kit.rod(a, c, [0, 0, 0], [0.04, 0.12, 0.05], 0.027); kit.rod(a, '#d9a868', [0.04, 0.13, 0.05], [0.05, 0.42, 0.09], 0.02); kit.rod(a, '#d9a868', [-0.02, 0.19, 0.06], [0.11, 0.19, 0.06], 0.017); return { g, a } })
  kit.area(pirates, granite, Array.from({ length: 9 }, (_, i): P2 => { const a = (i / 9) * TAU, q = 0.85 * (0.86 + 0.26 * dice(i, 9)); return [-1.55 + Math.cos(a) * q, 1.35 + Math.sin(a) * q * 0.8] }), { h: 0.24 })
  secret('pirate', pirates, {
    seconds: 10, when: 'night', otherwise: 'All hands are asleep. Pirates keep pirate hours, so come back after dark.',
    cues: [
      [0.2, () => sound.tune('45:1.5 45:.5 48 44 45:2', { voice: 'brass', bpm: 130, vol: 0.12 })],
      [3.1, () => { sound.hiss({ from: 700, to: 60, dur: 0.9, vol: 0.34 }); const at = spot(black, 0.2, 0.7, -0.6); sparks.burst(at, { n: 46, colors: ['#ffb84a', '#ff6a3a', '#fff0b0'], speed: 2, up: 2.2 }) }],
      [3.9, () => { sound.glide(300, 180, { dur: 0.5, type: 'sawtooth', vol: 0.06 }) }],
      [5.3, () => { [0, 1, 2, 3, 4, 5].forEach((i) => sound.glide(520 + i * 70, 900 + i * 60, { dur: 0.5, delay: i * 0.05, type: 'triangle', vol: 0.07 })) }],
      [6.5, () => sound.glide(900, 300, { dur: 0.5, type: 'triangle' })],
      [7.2, () => sound.note(43, { voice: 'wood', vol: 0.25 })],
      [7.7, () => { sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 220 }); sparks.burst(spot(pirates, -1.1, 1, 1.1), { n: 40, colors: ['#ffd23f', '#ff9fb4', '#8fb4ff'] }) }],
    ],
    play(t) {
      const near = hold(t, 0, 2.4, 9, 10)
      black.position.set(-0.55 * near, 0.03 * Math.sin(t * 3) * near, 0.05 * near); black.rotation.y = 2.8 + 0.12 * near; black.rotation.x = 0.1 * boing(t, 3.1, 12, 3)
      const roar = hold(t, 3.5, 3.8, 5.2, 5.5), fear = hold(t, 5.6, 5.9, 6.4, 6.6), leap = part(t, 6.5, 7.1), hidden = t >= 7.1 && t < 9
      captain.g.position.set(lerp(-0.93, -0.1, leap), 0.46 + 0.6 * hop(leap, 0, 1) - 0.15 * leap, lerp(-0.06, 0.12, leap) - 0.4 * hop(leap, 0, 1))
      captain.g.visible = !hidden; captain.g.scale.setScalar(1.75 * (1 - 0.5 * leap)); if (t >= 9) { captain.g.position.set(-0.93, 0.46, -0.06); captain.g.scale.setScalar(1.75 * part(t, 9, 9.4) + 0.01) }
      captain.g.rotation.y = 2.6 + 0.12 * Math.sin(t * 30) * fear
      captain.armR.rotation.x = -2.3 * roar; captain.armL.rotation.z = -2 * roar - 2.4 * fear; captain.armR.rotation.z = 2.4 * fear
      lid.rotation.x = -1.7 * (hold(t, 5.8, 6.2, 7.05, 7.2) + hold(t, 8.8, 9, 9.3, 9.6)) - 0.28 * hold(t, 7.9, 8.1, 8.4, 8.5)
      kids.forEach(({ g, a }, i) => {
        size(g, t > 0 ? 1.45 * part(t, 0.4 + i * 0.1, 0.8 + i * 0.1) * (1 - ramp(t, 9.4, 9.9)) : 0)
        const rush = ramp(t, 5, 5.5), party = hold(t, 7.3, 7.6, 9, 9.4), quake = hold(t, 3.1, 3.2, 3.6, 3.9)
        // They stand on the skerry in front, and come one step closer when it is their turn to roar.
        g.position.set(-2.05 + (i % 3) * 0.42 + 0.02 * Math.sin(t * 40 + i) * quake, 0.24 + 0.22 * Math.abs(Math.sin(t * 9 + i)) * (hold(t, 5.1, 5.3, 6.4, 6.6) + party), 1.5 - Math.floor(i / 3) * 0.42 - 0.1 * rush)
        g.rotation.y = lerp(2.3, 0.4, party)
        a.rotation.x = 1.9 * (1 - rush); a.rotation.z = 0.3 * Math.sin(t * 12 + i) * rush
      })
    },
    idle(t) { black.position.y = 0.03 * Math.sin(t * 1.1); black.rotation.x = 0.02 * Math.sin(t * 0.9) },
    focus: 0.27 * F * 1.2, look: [-0.8, 1.7, 0.5], photo: 6,
  })

}
