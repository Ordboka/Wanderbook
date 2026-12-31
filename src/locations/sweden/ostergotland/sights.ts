// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { doll, face, limb, show } from '../shared'
import { ground } from './ground'
import { castle, cruiser, oak, sheet } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const land = ground(), { spot } = land

  // ---------- Berg: seven locks, one couple ----------
  {
    const s = spot('berg'), g = kit.live(root, s.x, 0, s.z), W0 = 0.205, DH = 0.06, L = 0.36, X0 = 1.05, N = 7, XT = X0 - N * L, level = (k: number) => W0 + k * DH, still = kit.group(g), stone = '#b8ad97', pool = kit.water('#2b7fa8', '#9ad3de')
    // The hill that the staircase climbs, and the canal at both ends of it.
    const crest = (x: number) => lerp(W0 + 0.02, level(N) + 0.02, part(x, X0 + 0.15, XT)), foot = (x: number) => 0.19 + 1.7 * (crest(x) - 0.19) + 0.04, turf: [number, number, number][][] = []
    for (let i = 0; i < 16; i++) { const a = lerp(XT - 0.3, X0 + 0.25, i / 16), b = lerp(XT - 0.3, X0 + 0.25, (i + 1) / 16); turf.push([[a, crest(a), 0.17], [a, 0.15, 0.17 + foot(a)], [b, 0.15, 0.17 + foot(b)], [b, crest(b), 0.17]], [[a, 0.15, -0.17 - foot(a)], [a, crest(a), -0.17], [b, crest(b), -0.17], [b, 0.15, -0.17 - foot(b)]]) }
    sheet(kit, still, '#86b04e', turf)
    const slack = (x: number) => lerp(W0, 0.14, part(x, 1.3, 1.8)); sheet(kit, still, pool, [[[X0, W0, -0.12], [X0, W0, 0.12], [1.3, W0, 0.12], [1.3, W0, -0.12]], [[1.3, W0, -0.12], [1.3, W0, 0.12], [1.8, 0.14, 0.2], [1.8, 0.14, -0.2]]]); kit.box(still, pool, 0.62, 0.02, 0.24, XT - 0.31, level(N) - 0.02, 0)
    for (const z of [-0.15, 0.15]) { kit.box(still, stone, 0.24, 0.2, 0.06, X0 + 0.12, 0.03, z); kit.box(still, stone, 0.6, 0.4, 0.06, XT - 0.3, level(N) - 0.37, z); for (let k = 0; k < N; k++) kit.box(still, k % 2 ? stone : '#aea38d', L + 0.002, level(k + 1) + 0.085, 0.06, X0 - (k + 0.5) * L, -0.05, z) }
    const water = Array.from({ length: N }, (_, k) => kit.box(kit.live(g, X0 - (k + 0.5) * L, -0.05, 0), pool, L, 1, 0.24))
    const gates = Array.from({ length: N + 1 }, (_, k) => [-1, 1].map((q) => { const top = level(Math.min(N, k + 1)) + 0.045, low = level(Math.max(0, k - 1)) - 0.05, d = kit.live(g, X0 - k * L, 0, q * 0.12); kit.box(d, '#37343b', 0.135, top - low, 0.018, -0.0675, low, 0); kit.box(d, '#f7f5ee', 0.2, 0.014, 0.026, -0.035, top, 0); kit.box(d, '#f7f5ee', 0.13, 0.01, 0.01, -0.0675, top + 0.045, q * 0.01); for (const u of [-0.01, -0.12]) kit.box(d, '#f7f5ee', 0.008, 0.05, 0.008, u, top, q * 0.01); return { d, q } }))
    for (const k of [0, 2, 4, 6]) { const x = X0 - k * L - 0.1, h = kit.group(still, x, crest(x) - 0.04, 0.25); kit.box(h, '#e9b94a', 0.07, 0.13, 0.06); kit.cone(h, '#4c4d55', 0.065, 0.05, 0, 0.13, 0, 4).rotation.y = Math.PI / 4 }
    { const h = kit.house(still, '#ead9ae', -0.1, -0.86, { w: 0.24, d: 0.4, h: 0.2, y: 0.19, roof: '#8f4f3c', pitch: 0.4, chimney: true, turn: Math.PI / 2 }); h.name = 'keeper' } for (let i = 0; i < 5; i++) oak(kit, still, 0.95 - i * 0.42 - (i > 2 ? 0.3 : 0), -0.78 - 0.1 * (i % 2), 0.19, 0.42, i)
    // On the grass sit the people with the ice creams, and with opinions.
    const crowd = [[0.62, 0.62, '#e0705a', '#e2c069'], [0.45, 0.66, '#f0d060', '#6d4630'], [-0.05, 0.8, '#4f9fc9', '#23232b'], [-0.2, 0.84, '#f4efe3', '#a8623a'], [0.95, 0.55, '#8fbf6a', '#d9d6cf']].map(([x, z, c, hair], i) => { const d = doll(kit, g, c as string, { hair: hair as string, trousers: '#5a7a9a' }), hand = kit.live(d, 0.1, 0.27, 0.1); kit.cone(hand, '#d9a45a', 0.025, 0.07, 0, -0.07, 0, 7).rotation.x = Math.PI; kit.ball(hand, ['#f7c3cf', '#fdf6e3', '#8a5a3c'][i % 3], 0.032, 0, 0.01, 0); d.scale.setScalar(0.42); d.position.set(x as number, 0.185, z as number); d.rotation.y = Math.PI + 0.15; return { d, hand } })
    const crew = [0, 1].map(() => {
      const b = cruiser(kit, g), he = doll(kit, b, '#2f5f8a', { hair: '#6d4630', hat: '#f7f5ee', trousers: '#e9dfc8' }), she = doll(kit, b, '#e2503c', { hair: '#e2c069', trousers: '#f4efe3' }), arms = [limb(kit, he, '#2f5f8a', -1), limb(kit, he, '#2f5f8a', 1), limb(kit, she, '#e2503c', -1), limb(kit, she, '#e2503c', 1)]
      for (const [d, x] of [[he, -0.11], [she, 0.125]] as const) { d.scale.setScalar(0.4); d.position.set(x, 0.068, 0) } kit.ring(he, '#f0a62c', 0.09, 0.02, 0, 0.27, 0).rotation.x = Math.PI / 2; return { b, he, she, arms }
    }), [up, off] = crew
    const cloud = kit.live(g); for (const [x, y, r] of [[-0.08, 0, 0.06], [0, 0.03, 0.08], [0.09, 0, 0.06], [0.02, -0.02, 0.06]]) kit.ball(cloud, '#4d4a5c', r, x, y, 0, r * 0.8); const bolt = kit.live(cloud); kit.cut(bolt, kit.lit('#ffd84a'), [[0.02, -0.03], [-0.03, -0.11], [0.0, -0.11], [-0.02, -0.18], [0.05, -0.09], [0.015, -0.09], [0.045, -0.03]], 0.012)
    const heart = kit.live(g), red = kit.lit('#e8384a'); for (const q of [-1, 1]) kit.ball(heart, red, 0.042, q * 0.028, 0.03, 0, 0.042, 0.02); kit.cut(heart, red, [[-0.066, 0.018], [0, -0.07], [0.066, 0.018], [0, 0.03]], 0.026)
    const eye = kit.live(g), foam = kit.live(g); for (let i = 0; i < 7; i++) kit.ball(foam, '#f4fbfc', 0.022, 0.02 * (i % 3), 0.008 * (i % 2), -0.09 + i * 0.03, 0.014)
    const A = (k: number) => 1.0 + k * 1.32, TOP = XT - 0.36, LAKE = 1.6, canal = land.way('gota'), END = 14.2
    /** How full lock k is, from 0 to 1. After the show they all run empty again, from the bottom up. */
    const full = (k: number, t: number) => ramp(t, A(k) + 0.62, A(k) + 1.2) * (1 - ramp(t, 11.9 + k * 0.12, 12.8 + k * 0.12))
    act('berg', g, {
      seconds: END,
      cues: [[0.6, () => sound.tune('69:.5 72:.5 76:1', { bpm: 200, voice: 'brass', vol: 0.06 })], ...Array.from({ length: N }, (_, k): Cue[] => [[A(k) + 0.5, () => sound.note(36 + k, { voice: 'wood', dur: 0.2, vol: 0.2 })], [A(k) + 0.62, () => sound.hiss({ from: 400, to: 1300 + k * 100, dur: 0.6, vol: 0.12 })], [A(k) + 0.1, () => sound.glide(k % 2 ? 520 : 260, k % 2 ? 380 : 190, { dur: 0.16, vol: 0.06, type: 'triangle' })], [A(k) + 0.34, () => sound.glide(k % 2 ? 280 : 560, k % 2 ? 200 : 410, { dur: 0.18, vol: 0.06, type: 'triangle' })]]).flat(), [A(3) + 0.8, () => sparks.burst(V(s.x + X0 - 3.6 * L, level(4) + 0.1, s.z), { n: 22, colors: ['#bfe6f0', '#ffffff'], up: 1.3, speed: 0.5, size: 0.03 })], [10.9, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 190, voice: 'glass', vol: 0.1 })]],
      play(t) {
        // Seven times in, wait, up, and out. All the way they discuss whose idea this was.
        for (let k = 0; k < N; k++) water[k].scale.y = level(k) + DH * full(k, t) + 0.05
        gates.forEach((pair, k) => { const o = hold(t, A(k) - 0.22, A(k) - 0.02, A(k) + 0.5, A(k) + 0.62); for (const { d, q } of pair) d.rotation.y = -q * 1.3 * (1 - o) })
        let x = LAKE, y = slack(x); const mid = (k: number) => X0 - (k + 0.5) * L
        for (let k = 0; k <= N; k++) if (t > A(k)) { const from = k ? mid(k - 1) : LAKE, to = k < N ? mid(k) : TOP, m = ramp(t, A(k), A(k) + (k < N ? 0.5 : 0.8)); x = lerp(from, to, m); y = k < N ? (k ? level(k) : slack(x)) + DH * ramp(t, A(k) + 0.62, A(k) + 1.2) : level(N) }
        up.b.position.set(x, y - 0.022 + 0.003 * Math.sin(t * 3), 0); up.b.rotation.set(0.03 * Math.sin(t * 5) * hold(t, 1, 2, 10, 11), Math.PI, 0)
        const row = hold(t, 1.3, 1.9, 9.9, 10.5), peace = ramp(t, 10.8, 11.3), turn = Math.sin(t * 2.4) > 0 ? 0 : 1
        for (const { he, she, arms, b } of crew) { const mine = b === up.b, r = mine ? row : 0; he.rotation.y = lerp(Math.PI / 2, Math.PI / 2 + 0.4 * Math.sin(t * 3), r); she.rotation.y = lerp(Math.PI / 2, -Math.PI / 2, mine ? Math.max(row, peace) : 0); he.position.set(lerp(-0.11, 0.035, mine ? peace * (1 - ramp(t, 13.2, 14)) : 0), 0.068 + 0.012 * r * (turn ? 0 : Math.abs(Math.sin(t * 13))), 0); she.position.set(0.125, 0.068 + 0.012 * r * (turn ? Math.abs(Math.sin(t * 13)) : 0), 0); if (mine && t > 13.2) she.rotation.y = lerp(-Math.PI / 2, Math.PI / 2, ramp(t, 13.2, 14)); arms.forEach((a, i) => { const on = (i < 2 ? 0 : 1) === turn; a.rotation.set(-0.2 - r * (on ? 1.9 + 0.6 * Math.sin(t * 15 + i) : 0.3), 0, (i % 2 ? 1 : -1) * r * (on ? 0.5 : 0)) }) }
        eye.position.set(Math.min(0.95, x), y + 0.24, 0.12)
        cloud.position.set(x, y + 0.42 + 0.015 * Math.sin(t * 4), 0); show(cloud, row * (0.75 + 0.35 * part(t, 2, 9)) * (1 + 0.1 * Math.sin(t * 9))); bolt.visible = row > 0.9 && Math.sin(t * 7) > 0.55; heart.position.set(x, y + 0.36 + 0.06 * part(t, 11, 13), 0); show(heart, hold(t, 10.9, 11.2, 12.9, 13.3), 1.3 + 0.15 * Math.sin(t * 8))
        const k = Math.min(N - 1, Math.max(0, Math.floor((t - A(0)) / 1.32))); foam.position.set(X0 - (k + 1) * L + 0.05, level(k) + DH * full(k, t) + 0.004, 0); show(foam, t < A(N) ? hold(t, A(k) + 0.6, A(k) + 0.68, A(k) + 1.05, A(k) + 1.2) : 0)
        // The boat that was up there makes room, and by the time these two arrive it has become the next one in the lake.
        const go = ramp(t, 0.4, 3.6) * 1.7, c = canal.at(go), home = ramp(t, 10.6, 13.6); if (t < 5) { const q = part(go, 0, 0.35); off.b.position.set(lerp(TOP, c.x - s.x, q), lerp(level(N), c.y + 0.02, q) - 0.022, lerp(0, c.z - s.z, q)); off.b.rotation.y = Math.PI + q * (((Math.atan2(-c.dz, c.dx) + TAU) % TAU) - Math.PI); show(off.b, 1 - ramp(t, 3.1, 3.6)) } else { const u = lerp(2.75, LAKE, home); off.b.position.set(u, slack(u) - 0.022, 0); off.b.rotation.y = Math.PI; show(off.b, ramp(t, 10.6, 10.9)) }
        crowd.forEach(({ d, hand }, i) => { const look = Math.atan2(x - d.position.x, -d.position.z); d.rotation.y = lerp(Math.PI + 0.15, look, hold(t, 0.8, 1.4, 12.5, 13.6)); hand.position.y = 0.27 + 0.09 * Math.max(0, Math.sin(t * 1.4 + i * 1.7)) * hold(t, 0.5, 1, 13, 14) })
      },
      idle(t) { for (const { b } of crew) b.position.y += 0.0015 * Math.sin(t * 2) }, focus: 0.068, look: eye, walk: [[0, 4, 36]], photo: 6.3,
    })
  }

  // ---------- Vadstena: the rope ladder ----------
  {
    const s = spot('vadstena'), g = kit.live(root, s.x, s.y, s.z), Q = 0.46, F = -0.23, WX = -0.255
    kit.disk(g, '#8fae55', 1.2, 0.03, 0, -0.015, 0, 1.17, 36); const home = kit.group(g, 0, 0, -0.05); castle(kit, home); kit.box(g, '#cdbb92', 0.18, 0.02, 0.3, 0, 0.005, 1.0)
    const pane = kit.live(home); kit.box(pane, '#c8b592', 0.085, 0.12, 0.014, WX, 0.225, F); kit.box(pane, '#4c5a68', 0.064, 0.098, 0.02, WX, 0.236, F); const glow = kit.live(home); kit.box(glow, kit.lit('#ffd27a'), 0.066, 0.1, 0.024, WX, 0.235, F)
    const cast = kit.live(home), person = (coat: string, look: Parameters<typeof doll>[3]) => { const d = doll(kit, cast, coat, look), arms = [-1, 1].map((q) => limb(kit, d, coat, q)); d.scale.setScalar(Q); return { d, arms } }
    const count = person('#2f4f9a', { trousers: '#d9c7a5', hair: '#8a5a34', hat: '#23232b' }), shirt = person('#fbfaf5', { trousers: '#f0c09a', hair: '#8a5a34' }), duke = person('#8a1f2c', { trousers: '#3a2430', hair: '#c9823a', hat: '#e2b04a' }), watch = person('#5c6470', { trousers: '#7a3b30', hair: '#6d4630', hat: '#9aa3ab' }), second = person('#5c6470', { trousers: '#7a3b30', hair: '#e2c069', hat: '#9aa3ab' })
    kit.ball(count.d, '#f4efe3', 0.05, 0.08, 0.6, -0.04, 0.02); kit.box(shirt.d, '#fbfaf5', 0.19, 0.06, 0.15, 0, 0.11, 0); const breeches = kit.live(shirt.d, 0.16, 0.14, 0.1); kit.box(breeches, '#d9c7a5', 0.07, 0.17, 0.03, 0, -0.1, 0); kit.box(breeches, '#d9c7a5', 0.13, 0.07, 0.035, 0, 0.05, 0)
    for (const w of [watch, second]) { kit.rod(w.d, '#7a5a3c', [0.15, 0, 0.06], [0.15, 0.72, 0.06], 0.013); kit.cut(w.d, '#c9ced2', [[-0.05, 0], [0.05, 0.02], [0, 0.17]], 0.012, 0.15, 0.66, 0.06) } const lamp = kit.live(watch.d, -0.13, 0.17, 0.08); kit.box(lamp, kit.lit('#ffd27a'), 0.05, 0.07, 0.05); kit.halo(lamp, '#ffc766', 0.5, 0, 0.03, 0, { always: true, strength: 0.5 })
    const bust = kit.live(cast, WX, 0.265, F + 0.012); kit.ball(bust, '#e9c25a', 0.04, 0, 0.03, -0.004, 0.042); kit.ball(bust, '#f4cba8', 0.034, 0, 0.026, 0.012); kit.ball(bust, '#3f8f7f', 0.042, 0, -0.028, 0.006, 0.03, 0.025); for (const q of [-1, 1]) kit.ball(bust, '#241d2b', 0.005, q * 0.012, 0.03, 0.044); const cloth = kit.live(bust, 0.045, 0, 0.03); kit.box(cloth, '#ffffff', 0.045, 0.045, 0.006, 0.02, -0.01, 0)
    const ladder = kit.live(cast, WX, 0.225, F + 0.035); for (const q of [-1, 1]) kit.rod(ladder, '#b08a4a', [q * 0.034, 0, 0], [q * 0.034, -0.19, 0], 0.009); for (let i = 0; i < 6; i++) kit.rod(ladder, '#d9b36a', [-0.034, -0.015 - i * 0.033, 0], [0.034, -0.015 - i * 0.033, 0], 0.007)
    const peek = kit.live(cast, WX, 0.265, F + 0.012); kit.ball(peek, '#8a5a34', 0.04, 0, 0.032, -0.004, 0.034); kit.ball(peek, '#f0c09a', 0.034, 0, 0.022, 0.012); kit.ball(peek, '#fbfaf5', 0.044, 0, -0.03, 0.006, 0.03, 0.025); for (const q of [-1, 1]) { kit.ball(peek, '#ffffff', 0.009, q * 0.013, 0.028, 0.04); kit.ball(peek, '#241d2b', 0.005, q * 0.013, 0.025, 0.048) }
    const hearts = [0, 1, 2].map((i) => { const h = kit.live(cast), red = kit.lit('#e8384a'); for (const q of [-1, 1]) kit.ball(h, red, 0.025, q * 0.017, 0.018, 0, 0.025, 0.012); kit.cut(h, red, [[-0.04, 0.012], [0, -0.042], [0.04, 0.012], [0, 0.02]], 0.016); return { h, i } })
    const alarm = Array.from({ length: 8 }, (_, i) => { const q = kit.live(cast); kit.box(q, kit.lit('#ffd27a'), 0.044, 0.077, 0.02, [-0.51, 0.255, 0.51, -0.255][i % 4], 0.084 + (i < 4 ? 0 : 0.32), F); return q })
    const walk = (o: T.Object3D, a: [number, number], b: [number, number], k: number, t: number) => { o.position.set(lerp(a[0], b[0], k), 0.05 + (k > 0 && k < 1 ? 0.014 * Math.abs(Math.sin(t * 11)) : 0), lerp(a[1], b[1], k)); if (k > 0 && k < 1) face(o, b[0] - a[0], b[1] - a[1]) }
    act('vadstena', g, {
      seconds: 14.6,
      cues: [[0.7, () => sound.tune('62:1 65:1 69:2', { bpm: 170, voice: 'glass', vol: 0.09 })], ...[1.2, 1.5, 1.8, 2.1].map((q): Cue => [q, () => sound.note(48, { voice: 'wood', dur: 0.05, vol: 0.06 })]), [2.3, () => sound.glide(700, 300, { dur: 0.35, vol: 0.05 })], ...[3.1, 3.4, 3.7, 4].map((q, i): Cue => [q, () => sound.note(60 + i * 3, { voice: 'wood', dur: 0.06, vol: 0.1 })]), [4.7, () => sound.tune('72:.5 76:.5 79:1', { bpm: 180, voice: 'glass', vol: 0.1 })], [5.9, () => sound.glide(300, 420, { dur: 0.25, vol: 0.09, type: 'triangle' })], [6.7, () => sound.glide(420, 180, { dur: 0.4, vol: 0.06 })], ...[7, 7.3, 7.6, 7.9].map((q): Cue => [q, () => sound.note(76, { voice: 'bell', dur: 0.4, vol: 0.14 })]), [8.9, () => sound.glide(600, 200, { dur: 0.7, vol: 0.09, type: 'triangle' })], [10, () => sound.tune('50:1 50:1 57:1 50:1 53:1 50:1 57:2', { bpm: 200, voice: 'brass', vol: 0.09 })]],
      play(t) {
        for (const { d } of [count, shirt, duke, watch, second]) d.rotation.y = 0
        // He comes over the yard, she lets the ladder down, and up he goes. Then somebody takes the ladder away.
        cast.visible = t > 0.3 && t < 14.5
        const up = ramp(t, 2.9, 4.3); walk(count.d, [0.5, 0.36], [WX, F + 0.1], ramp(t, 0.8, 2.5), t * 0.8); if (t > 2.7) { count.d.position.set(WX, 0.05 + 0.16 * up, F + 0.1 - 0.03 * up); count.d.rotation.y = Math.PI } show(count.d, hold(t, 0.35, 0.7, 4.2, 4.5), Q); count.arms.forEach((a, i) => { a.rotation.x = t < 2.7 ? -0.4 : -2.4 + 0.5 * Math.sin(t * 12 + i * Math.PI) * (1 - up) })
        const open = hold(t, 1.7, 2.1, 9.4, 9.7), seen = hold(t, 1.8, 2.1, 4.9, 5.2) + ramp(t, 11, 11.3); show(bust, Math.min(1, seen)); bust.rotation.z = 0.12 * Math.sin(t * 3); cloth.visible = t > 11; cloth.rotation.z = 0.7 * Math.sin(t * 9); glow.visible = open > 0.3 || t > 10.8 && t < 14
        const taken = ramp(t, 6.2, 7); ladder.visible = t > 2.2 && t < 7.4; ladder.scale.y = Math.max(0.05, ramp(t, 2.2, 2.6)); ladder.position.set(lerp(WX, 0.62, ramp(t, 6.5, 7.4)), 0.225 + 0.05 * hop(taken, 0, 1), F + 0.035 + 0.1 * ramp(t, 6.1, 6.4)); ladder.rotation.z = -1.35 * ramp(t, 6.4, 6.9)
        hearts.forEach(({ h, i }) => { const k = part(t, 4.6 + i * 0.35, 5.9 + i * 0.35); h.position.set(WX + 0.05 * Math.sin(t * 4 + i * 2), 0.36 + 0.3 * k, F + 0.09); show(h, k > 0 && k < 1 ? Math.min(1, k * 5, (1 - k) * 4) : 0) })
        // The guard had seen it the night before, too.
        if (t < 6.4) walk(watch.d, [-0.62, 0.3], [WX - 0.12, F + 0.16], ramp(t, 4.4, 5.9), t); else if (t < 9.6) walk(watch.d, [WX - 0.12, F + 0.16], [0.5, F + 0.16], ramp(t, 6.4, 7.4), t); else walk(watch.d, [0.09, F + 0.3], [0.09, 1.02], ramp(t, 10.6, 13.7), t); show(watch.d, hold(t, 4.2, 4.5, 7.4, 7.6) + hold(t, 9.9, 10.1, 13.6, 13.9), Q); watch.arms[0].rotation.x = -0.7; watch.arms[1].rotation.x = t > 5.9 && t < 7.5 ? -1.6 : -0.6
        alarm.forEach((q, i) => { q.visible = t > 7 + i * 0.11 && t < 13.4 - i * 0.12 })
        walk(duke.d, [0.03, F + 0.24], [WX + 0.17, F + 0.28], ramp(t, 7.6, 8.4), t); if (t > 8.4) { face(duke.d, -0.7, -0.6) } if (t > 9.8) walk(duke.d, [WX + 0.17, F + 0.28], [0.24, F + 0.5], ramp(t, 9.8, 10.6), t); if (t > 10.6) face(duke.d, -0.5, 0.5); show(duke.d, hold(t, 7.4, 7.7, 13.6, 14), Q * 1.08); duke.arms[1].rotation.x = -2.4 * hold(t, 8.4, 8.7, 9.6, 9.9) - 1.5 * hold(t, 10.8, 11.1, 13, 13.4); duke.arms[0].rotation.x = -0.3
        // No ladder.
        show(peek, hold(t, 8.1, 8.3, 9.5, 9.7)); peek.position.z = F + 0.012 + 0.02 * hold(t, 8.5, 8.7, 9.2, 9.4); peek.rotation.x = 0.55 * hold(t, 8.5, 8.7, 9.2, 9.4); peek.rotation.y = 0.5 * Math.sin(t * 7) * hold(t, 8.8, 8.9, 9.2, 9.3)
        walk(shirt.d, [0, F + 0.24], [0, 1.1], ramp(t, 10.2, 13.5), t); show(shirt.d, hold(t, 10, 10.2, 13.5, 13.8), Q); shirt.arms[0].rotation.x = -0.4; shirt.arms[1].rotation.x = -0.9; if (t > 11.5 && t < 12.5) shirt.d.rotation.y = 2.6 * hold(t, 11.5, 11.8, 12.2, 12.5)
        walk(second.d, [-0.09, F + 0.34], [-0.09, 1.06], ramp(t, 10.5, 13.6), t); show(second.d, hold(t, 9.9, 10.1, 13.6, 13.9), Q); second.arms.forEach((a) => (a.rotation.x = -0.6))
      },
      focus: 0.08, look: [-0.02, 0.6, 0.1], walk: [[0, -6, 31]], photo: 8.95,
    })
  }

  // ---------- Norrköping: twenty-five thousand plants, give or take ----------
  {
    const s = spot('cacti'), g = kit.live(root, s.x, s.y, s.z), still = kit.group(g), A = 0.8, B = 0.48
    kit.disk(still, '#93b758', 1.03, 0.04, 0, -0.02, 0, 1.0, 36)
    // The park: the old town hall, the king on his stone, and a greenhouse.
    kit.block(still, '#ecc764', 0.56, 0.34, 0.2, 0.22, -0.75, { roof: '#5b5f66', y: 0.01, floors: 2, bays: 7 }); kit.cut(still, '#f6ecd6', [[-0.12, 0], [0.12, 0], [0, 0.07]], 0.03, 0.22, 0.4, -0.64); kit.box(still, '#b8aea0', 0.13, 0.17, 0.13, 0.06, 0.01, -0.46); kit.lathe(still, '#4f7a68', [[0.055, 0], [0.045, 0.1], [0.035, 0.2], [0, 0.22]], 0.06, 0.18, -0.46, 10); kit.ball(still, '#4f7a68', 0.028, 0.06, 0.42, -0.46); kit.rod(still, '#4f7a68', [0.09, 0.35, -0.46], [0.15, 0.29, -0.42], 0.012)
    const HX = -0.56, HZ = -0.44, glass = kit.glass('#d5f0f2', 0.42); kit.box(still, '#8a6b4c', 0.44, 0.03, 0.27, HX, 0.01, HZ); kit.box(still, glass, 0.42, 0.17, 0.25, HX, 0.04, HZ); kit.cut(still, glass, [[-0.14, 0], [0.14, 0], [0, 0.1]], 0.42, HX, 0.21, HZ).rotation.y = Math.PI / 2; for (let i = 0; i < 5; i++) { const x = HX - 0.21 + i * 0.105; for (const v of [-1, 1]) { kit.rod(still, '#f7f7f2', [x, 0.03, HZ + v * 0.127], [x, 0.21, HZ + v * 0.127], 0.006); kit.rod(still, '#f7f7f2', [x, 0.21, HZ + v * 0.137], [x, 0.315, HZ], 0.006) } } for (const [y, z] of [[0.21, 0.137], [0.21, -0.137], [0.315, 0]]) kit.rod(still, '#f7f7f2', [HX - 0.21, y, HZ + z], [HX + 0.21, y, HZ + z], 0.007); for (const x of [-0.13, 0, 0.13]) kit.box(still, '#a87a4c', 0.09, 0.05, 0.18, HX + x, 0.04, HZ)
    for (const [x, z, i] of [[0.7, -0.46, 0], [-0.23, -0.8, 1], [0.84, -0.03, 2]]) oak(kit, still, x, z, 0.01, 0.4, i)
    // The bed lies on a slope, so that you can see the picture from the path.
    const bed = kit.live(g, 0, 0.075, 0.27); bed.rotation.x = 0.17; const soil = kit.group(bed); kit.disk(soil, '#7a5b43', A + 0.03, 0.09, 0, -0.1, 0, A + 0.01, 40).scale.z = (B + 0.03) / (A + 0.03); kit.disk(soil, '#d6c6a2', A, 0.012, 0, -0.01, 0, A, 40).scale.z = B / A
    // The big ones round the edge stay green whatever happens.
    for (let i = 0; i < 38; i++) { const a = (i / 38) * TAU, x = Math.cos(a) * (A + 0.005), z = Math.sin(a) * (B + 0.005); if (Math.sin(a) < -0.1 && i % 2) { kit.disk(soil, '#4f8a55', 0.02, 0.12 + 0.05 * dice(i, 1), x, -0.02, z, 0.02, 7); kit.ball(soil, '#5d9a60', 0.021, x, 0.1 + 0.05 * dice(i, 1), z) } else kit.ball(soil, i % 3 ? '#5a9458' : '#d9cf8a', 0.03, x, 0.012, z, 0.028) }
    const HUNDRED = ['...#...###...###..', '..##..#...#.#...#.', '.#.#..#...#.#...#.', '...#..#...#.#...#.', '...#..#...#.#...#.', '...#..#...#.#...#.', '.####..###...###..'], TRAM = ['......##..........', '.....#..#.........', '.################.', '.#oo#oo#oo#oo#ooo.', '.################.', '.================.', '...%%........%%...']
    const N: { x: number; z: number; a: string; b: string; u: number; i: number }[] = [], inks: Record<string, string> = { '#': '#f2b632', o: '#dcebea', '=': '#2f7f78', '%': '#4a3a44' }
    for (let r = 0; r < 15; r++) for (let c = 0; c < 26; c++) { const x = (c - 12.5) * 0.059, z = (r - 7) * 0.061, e = Math.hypot(x / A, z / B); if (e > 0.93) continue; const rim = e > 0.8, ink = (m: string[], soft: string, other: string) => { const k = m[r - 4]?.[c - 4]; return k && k !== '.' ? inks[k] : rim ? other : soft }; N.push({ x, z, a: ink(HUNDRED, (c + r) % 4 ? '#5c8f58' : '#6d9f66', '#b34a63'), b: ink(TRAM, (c + r) % 4 ? '#93b8a4' : '#a6c6b2', '#d6794e'), u: c / 25, i: N.length }) }
    const plants = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ roughness: 0.85 }), N.length), m4 = new T.Matrix4(), q0 = new T.Quaternion(), pos = V(0, 0, 0), size = V(0, 0, 0), dull = new T.Color('#6f9464'), ca = N.map((n) => new T.Color(n.a)), cb = N.map((n) => new T.Color(n.b)), c = new T.Color(); plants.castShadow = plants.receiveShadow = true; plants.frustumCulled = false; bed.add(plants)
    const DOOR = V(HX + 0.12, 0.06, HZ - 0.12), seat = (t: number) => { N.forEach((n, i) => {
      const out = part(t, 1 + n.u * 1.1 + 0.25 * dice(i, 1), 1.7 + n.u * 1.1 + 0.25 * dice(i, 1)), back = part(t, 4 + n.u * 2.2 + 0.2 * dice(i, 2), 4.5 + n.u * 2.2 + 0.2 * dice(i, 2)), away = out * (1 - back), k = 1 - (1 - away) ** 2, bump = hop(t, 11.3 + n.u * 1.2, 11.7 + n.u * 1.2)
      pos.set(lerp(n.x, DOOR.x, k), 0.018 + 0.45 * hop(away, 0, 1) + 0.09 * bump, lerp(n.z, DOOR.z, k)); size.setScalar(0.03 * (1 - ramp(away, 0.75, 1))); size.y *= 0.95; m4.compose(pos, q0, size); plants.setMatrixAt(i, m4)
      c.copy(t < 3.5 || t > 11.5 + n.u * 1.2 ? ca[i] : t < 8 ? dull : cb[i]); plants.setColorAt(i, c)
    }); plants.instanceMatrix.needsUpdate = true; if (plants.instanceColor) plants.instanceColor.needsUpdate = true }
    const snow = kit.live(bed); kit.disk(snow, '#f7fafb', A * 0.98, 0.03, 0, 0, 0, A * 0.95, 36).scale.z = B / A
    // The cover is cut to the shape of the bed, in strips that lie down one after the other behind the roll.
    const CX = A - 0.03, CZ = B - 0.02, wide = (x: number) => CZ * Math.sqrt(Math.max(0.02, 1 - (x / CX) ** 2)), STRIPS = 40, sheetUp = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: '#f4f1e6', roughness: 0.9 }), STRIPS); for (let i = 0; i < STRIPS; i++) { const x = lerp(-CX, CX, (i + 0.5) / STRIPS); sheetUp.setMatrixAt(i, m4.compose(pos.set(x, 0.07, 0), q0, size.set(2 * CX / STRIPS, 0.012, 2 * wide(x)))) } sheetUp.frustumCulled = false; sheetUp.receiveShadow = true; bed.add(sheetUp)
    const roll = kit.live(bed); kit.rod(roll, '#f4f1e6', [0, 0, -B - 0.06], [0, 0, B + 0.06], 0.035); kit.rod(roll, '#a87a4c', [0, 0, -B - 0.12], [0, 0, B + 0.12], 0.012)
    const crew = [['#3f7a4a', '#e2c069'], ['#3f7a4a', '#6d4630']].map(([coat, hair]) => { const d = doll(kit, g, coat, { hair, trousers: '#3f5a7a', hat: '#d9c48a' }), arms = [-1, 1].map((k) => { const a = limb(kit, d, coat, k); kit.ball(a, '#d9742c', 0.048, k * 0.02, -0.19, 0); return a }); d.scale.setScalar(0.52); return { d, arms } })
    const crowd = [[0.58, 0.75, '#e0705a'], [0.4, 0.85, '#4f8fc9'], [0.2, 0.89, '#f0d060'], [-0.3, 0.88, '#8a5fa8'], [-0.52, 0.78, '#f4efe3']].map(([x, z, coat], i) => { const d = doll(kit, g, coat as string, { hair: ['#6d4630', '#e2c069', '#23232b', '#a8623a', '#d9d6cf'][i], skin: ['#f0c09a', '#a8703f', '#e0a878'][i % 3] }); d.scale.setScalar(0.44); d.position.set(x as number, 0.02, z as number); d.rotation.y = Math.PI + (x as number) * 0.4; return d })
    act('cacti', g, {
      seconds: 13.4,
      cues: [[1, () => sound.tune('79:.5 76:.5 74:.5 71:.5 69:.5 67:1', { bpm: 200, voice: 'wood', vol: 0.1 })], [2.9, () => sound.tune('84:1 83:1 79:2', { bpm: 170, voice: 'glass', vol: 0.07 })], ...Array.from({ length: 9 }, (_, i): Cue => [4.4 + i * 0.27, () => sound.note([60, 64, 67, 62, 65, 69, 64, 67, 72][i], { voice: 'wood', dur: 0.1, vol: 0.12 })]), [5.6, () => sound.glide(700, 1300, { dur: 0.18, vol: 0.09 })], [7, () => sound.hiss({ from: 500, to: 900, dur: 0.7, vol: 0.08 })], ...[7.9, 8, 8.1, 8.2, 8.3, 8.4].map((q): Cue => [q, () => sound.note(50, { voice: 'wood', dur: 0.05, vol: 0.12 })]), [8.6, () => sound.hiss({ from: 700, to: 2200, dur: 0.6, vol: 0.12 })], [9.2, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 200, voice: 'brass', vol: 0.1 }); sparks.burst(V(s.x, s.y + 0.3, s.z + 0.25), { n: 30, up: 1.3, speed: 1 }) }], [11.3, () => sound.tune('72:.5 74:.5 76:.5 79:.5 84:1', { bpm: 230, voice: 'glass', vol: 0.09 })]],
      play(t) {
        // In autumn they go to bed under glass, in summer they come out again, and nobody may look until it is done.
        seat(t); show(snow, hold(t, 2.8, 3.2, 3.7, 4.1)); snow.scale.y = 1
        const cover = ramp(t, 6.9, 7.7), lift = ramp(t, 8.6, 9.2), k = cover * (1 - lift), x = lerp(-A - 0.08, A + 0.08, k), on = t > 6.7 && t < 9.5; roll.visible = on; sheetUp.count = on ? Math.round(STRIPS * part(x, -CX, CX)) : 0; roll.position.set(x, 0.09, 0); roll.scale.set(1.1 - 0.7 * k, 1.1 - 0.7 * k, 0.3 + 0.7 * wide(x) / CZ)
        crew.forEach(({ d, arms }, i) => {
          const q = i ? -1 : 1, rest = i ? 0.87 : -0.87, front = lerp(-A, A, part(t, 4.2, 6.5)), ouch = i ? 0 : hop(t, 5.55, 5.85) + hop(t, 5.9, 6.15), work = hold(t, 3.6, 4.2, 6.5, 6.9), roller = hold(t, 6.6, 6.9, 9.3, 9.8)
          const px = lerp(lerp(rest, front * 0.9, work), x, roller), z0 = i ? -0.27 : 0.27 + 0.52 * Math.sqrt(Math.max(0, 1 - (px / 0.92) ** 2)), pz = lerp(lerp(i ? 0.33 : 0.4, z0, Math.max(work, roller)), z0, roller); d.position.set(px, 0.02 + 0.12 * ouch + 0.012 * Math.abs(Math.sin(t * 9)) * (work * (1 - ouch) + roller * (cover < 1 || lift > 0 ? 1 : 0)), pz)
          d.rotation.y = lerp(i ? -1.2 : 1.2, q > 0 ? Math.PI : 0, Math.max(work, roller)); d.rotation.x = 0.35 * work * (1 - Math.min(1, ouch * 3)); arms.forEach((a, j) => { a.rotation.x = -1.1 * Math.max(work, roller) - 1.5 * hold(t, 9.7, 10, 10.8, 11.1) - (work > 0.5 ? 0.35 * Math.sin(t * 13 + j * 2 + i) : 0) - (i ? 0 : 1.2 * Math.min(1, ouch * 2)) })
        })
        crowd.forEach((d, i) => { d.position.y = 0.02 + 0.09 * hop((t * 2.2 + i * 0.37) % 1, 0, 1) * hold(t, 9.1, 9.3, 10.7, 11); d.rotation.z = 0.08 * Math.sin(t * 2 + i) * hold(t, 7.7, 8, 8.5, 8.7) })
      },
      focus: 0.085, look: [0, 0.24, 0.3], walk: [[0, -4, 42]], photo: 10.2,
    })
    seat(0)
  }
}
