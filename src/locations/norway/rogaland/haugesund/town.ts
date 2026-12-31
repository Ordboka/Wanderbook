// Haugesund: the quay, the pink town hall, the king's column, and three small stories about film and fish.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { G, Q, SEA, dry } from './land'
import { cot, cruiser, herring, smack, townhall } from './models'
import { doll, limb, show } from './parts'
import type { Haugesund } from './scene'

type Cue = [number, () => void]

export function town({ kit, root, sound, sparks, secret, act, every }: Haugesund, paved: P2[]) {
  const W = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(new T.Vector3(x, y, z))
  /** A live group on the ground of the town that looks out over the water. Its +x is to the south-east along the quay. */
  const spot = (s: number, d: number, y = G) => { const [x, z] = Q(s, d), g = kit.live(root, x, y, z); g.rotation.y = SEA; return g }

  // ---------- the streets ----------
  // The quay wall stands a little way out from the rock of the land. On the same line the two would flicker.
  for (const [a, b, d0, d1] of [[-0.45, 5.85, -0.028, 0.3]]) kit.area(root, '#c9c2b2', [Q(a, d0), Q(b, d0), Q(b, d1), Q(a, d1)], { y: 0, h: G + 0.02, soft: false })
  for (let i = 0; i < 24; i++) { const [x, z] = Q(-0.35 + i * 0.265, 0.02); kit.rod(root, '#5b463a', [x, -0.06, z], [x, G + 0.06, z], 0.018) }
  for (const [s, d] of [[0.67, 0.33], [1.67, 0.33], [3.58, 0.3], [5.02, 0.2]]) { const [x, z] = Q(s, d); kit.lamp(root, x, z, G, 0.32) }
  const tones = ['#fbf9f2', '#e8c56a', '#c8553d', '#f4efe2', '#e9b7a0', '#a9c3c9', '#fbf9f2', '#d98a5a', '#f1dfae', '#b8503f'], tiles = ['#8a5648', '#5a6068', '#a3654c', '#75808a']
  // Along the quay the gables stand shoulder to shoulder. Behind them, streets of wooden houses and some stone from the good years.
  const taken: [number, number, number][] = [[4.5, 1.35, 1.15], [2.98, 1.4, 0.72], [1.85, 1.6, 0.74]]
  for (let i = 0; i < 5; i++) { const s = 0.42 + i * 0.5, [x, z] = Q(s, 0.58); i % 4 === 2 ? kit.block(root, tones[i % 10], 0.38, 0.66, 0.42, x, z, { y: G, turn: SEA, roof: tiles[i % 4], floors: 3, bays: 3 }) : kit.house(root, tones[i % 10], x, z, { w: 0.32, d: 0.44, h: 0.46 + 0.08 * dice(i, 3), y: G, turn: SEA, floors: 2, roof: tiles[i % 4], pitch: 0.6, chimney: i % 2 === 0 }) }
  const lots: [number, number][] = []
  for (let i = 0; i < 420 && lots.length < 58; i++) {
    const row = Math.floor(dice(i, 1) * 6), s = -0.6 + 7.4 * dice(i, 2), d = [1.35, 1.9, 2.4, 2.9, 3.4, 3.9][row], [x, z] = Q(s, d)
    if (!dry(x, z, 0.3) || taken.some(([a, b, r]) => Math.hypot(a - s, b - d) < r + 0.15) || lots.some(([a, b]) => Math.abs(a - s) < 0.48 && Math.abs(b - d) < 0.48) || paved.some(([p, q]) => Math.hypot(p - x, q - z) < 0.36) || Math.hypot(x - 5.6, z + 7) < 1.8 || Math.hypot(x + 0.1, z + 10.9) < 1.35 || Math.hypot(x - 4.2, z + 1.9) < 0.9 || Math.hypot(x - 4.1, z + 10.3) < 1.2 || Math.hypot(x - 2.2, z + 10.6) < 0.8) continue
    lots.push([s, d])
    if (row < 2 && dice(i, 5) > 0.6) kit.block(root, tones[i % 10], 0.4, 0.5 + 0.2 * dice(i, 6), 0.34, x, z, { y: G, turn: SEA, roof: tiles[i % 4] }); else cot(kit, root, tones[(i * 3) % 10], x, z, { w: 0.29, d: 0.36, h: 0.25, y: G, turn: SEA + (dice(i, 7) > 0.5 ? Math.PI / 2 : 0), roof: tiles[i % 4], chimney: i % 2 === 0 })
  }
  for (let i = 0; i < 16; i++) { const [x, z] = Q(0.2 + 6 * dice(i, 11), 1.15 + 2.6 * dice(i, 12)); if (!taken.some(([a, b, r]) => { const [u, v] = Q(a, b); return Math.hypot(u - x, v - z) < r }) && !lots.some(([a, b]) => { const [u, v] = Q(a, b); return Math.hypot(u - x, v - z) < 0.42 }) && !paved.some(([p, q]) => Math.hypot(p - x, q - z) < 0.27)) kit.tree(root, x, z, 0.5, G) }
  // Vår Frelsers church, red brick with a green spire.
  const kirk = kit.group(root, ...([Q(1.85, 1.6)[0], G, Q(1.85, 1.6)[1]] as const)); kirk.rotation.y = SEA; kit.house(kirk, '#a5503f', 0, -0.25, { w: 0.46, d: 0.85, h: 0.45, roof: '#4f7f74', pitch: 0.8, chimney: false, door: false }); kit.box(kirk, '#a5503f', 0.28, 0.85, 0.28, 0, 0, 0.3); kit.cone(kirk, '#4f7f74', 0.21, 0.62, 0, 0.85, 0.3, 4).rotation.y = Math.PI / 4; kit.box(kirk, '#5b3d2c', 0.1, 0.2, 0.02, 0, 0, 0.445); kit.disk(kirk, '#f4efe2', 0.06, 0.02, 0, 0.7, 0.44).rotation.x = Math.PI / 2
  // The islands across the strait: a shipyard, wharves and wooden houses.
  for (const [s, d, c] of [[2.0, -1.0, '#c8553d'], [2.45, -0.98, '#fbf9f2'], [2.9, -0.98, '#e8c56a'], [0.1, -0.98, '#fbf9f2'], [0.6, -0.98, '#c8553d'], [3.35, -0.98, '#a8433a']] as [number, number, string][]) { const [x, z] = Q(s, d); lots.push([s, d]); cot(kit, root, c, x, z, { w: 0.3, d: 0.3, h: 0.13, y: G, turn: SEA + Math.PI, roof: '#5a6068' }) }
  for (let i = 0; i < 26; i++) { const s = -0.7 + 6 * dice(i, 31), d = -1.52 - 0.5 * dice(i, 32), [x, z] = Q(s, d); if (dry(x, z, 0.2) && Math.hypot(s - 4.45, d + 1.55) > 0.6 && !lots.some(([a, b]) => Math.hypot(a - s, b - d) < 0.5) && !(Math.abs(s - 5.4) < 0.3)) { lots.push([s, d]); cot(kit, root, tones[i % 10], x, z, { w: 0.25, d: 0.3, h: 0.2, y: G, turn: SEA + Math.PI * (i % 2 ? 0 : 0.5), roof: tiles[i % 4], chimney: false }) } }
  const yard = spot(4.45, -1.55); yard.scale.setScalar(0.8); kit.box(yard, '#3f7fa5', 0.62, 0.4, 0.42, -0.1, 0, 0.02); kit.box(yard, '#e8edf0', 0.66, 0.04, 0.46, -0.1, 0.4, 0.02); kit.box(yard, '#2c4a5e', 0.3, 0.3, 0.02, -0.1, 0, -0.2); kit.rod(yard, '#e8b23a', [0.36, 0, 0], [0.36, 0.85, 0], 0.03); kit.rod(yard, '#e8b23a', [0.1, 0.85, 0], [0.75, 0.85, 0], 0.022); kit.rod(yard, '#33394a', [0.68, 0.85, 0], [0.68, 0.45, 0], 0.006)

  // ---------- the quay: once it was full of herring ----------
  const quay = spot(0, 0, 0), pleasure = Array.from({ length: 8 }, (_, i) => { const g = kit.live(quay, 0.75 + i * 0.58, 0, 0.14); cruiser(kit, g, ['#2f6f9f', '#c8553d', '#4c9a72'][i % 3]); return g })
  every((t) => pleasure.forEach((g, i) => { g.position.y = 0.012 * Math.sin(t * 1.7 + i) }))
  const fleet = Array.from({ length: 12 }, (_, i) => ({ g: smack(kit, quay, ['#6b4a35', '#3f6f63', '#7a3f35', '#33506b'][i % 4], i % 3 !== 2), x: 0.6 + Math.floor(i / 2) * 0.78 + (i % 2) * 0.3, z: 0.2 + (i % 2) * 0.27, i }))
  const long = 2.55, table = kit.live(quay, 0.55, G + 0.02, -0.12); kit.box(table, '#fffdf6', 1, 0.02, 0.13, 0.5, 0.13, 0); kit.box(table, '#e8e2d2', 1, 0.09, 0.115, 0.5, 0.045, 0)
  const guests = Array.from({ length: 11 }, (_, i) => { const g = doll(kit, quay, ['#d8433a', '#3f7fb5', '#e8b23a', '#4c9a72', '#7a5aa6', '#e07a9a'][i % 6], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5532e'][i % 4], hat: i % 5 === 2 ? '#33394a' : undefined }); g.position.set(0.68 + i * 0.235, G + 0.02, -0.25); return g })
  const fish = Array.from({ length: 24 }, (_, i) => herring(kit, quay)), crumbs = Array.from({ length: 11 }, (_, i) => { const g = kit.live(quay, 0.68 + i * 0.235, G + 0.17, -0.12); kit.disk(g, '#dbe6ea', 0.05, 0.006, 0, 0, 0, 0.055, 12); return g })
  act('quay', quay, {
    seconds: 11.5,
    cues: [[0.2, () => sound.hiss({ from: 400, to: 1000, dur: 2, vol: 0.13 })], ...[0.8, 1.2, 1.6, 2, 2.4].map((s, i): Cue => [s, () => sound.note([48, 52, 55, 57, 60][i], { voice: 'wood', vol: 0.15 })]), [3.2, () => { sound.hiss({ from: 2500, to: 900, dur: 1.4, vol: 0.13 }); sound.tune('60:.5 64:.5 67:.5 69:.5 67:.5 64:.5 65:.5 62:.5 60:1', { bpm: 210, voice: 'brass', vol: 0.07 }) }], ...Array.from({ length: 8 }, (_, i): Cue => [4.4 + i * 0.3, () => sound.note(72 + ((i * 5) % 12), { voice: 'glass', vol: 0.08, dur: 0.1 })]), [7.6, () => sound.tune('67:.5 67:.25 69:.25 71:.5 72:1', { bpm: 190, voice: 'wood', vol: 0.12 })], ...[8.2, 8.7, 9.2].map((s): Cue => [s, () => sound.hiss({ from: 700, to: 500, dur: 0.12, vol: 0.1 })])],
    play(t) {
      const gone = hold(t, 0.1, 0.7, 10.5, 11.3); pleasure.forEach((g) => { g.visible = gone < 0.98; g.scale.setScalar(Math.max(0.01, 1 - gone)) })
      fleet.forEach(({ g, x, z, i }) => { const k = ramp(t, 0.3 + i * 0.12, 2 + i * 0.12), away = ramp(t, 8.9 + (11 - i) * 0.06, 10 + (11 - i) * 0.06); g.visible = t > 0.3 && away < 1; g.position.set(lerp(x + 3.4, x, k) - 0.9 * away, 0.014 * Math.sin(t * 3 + i), z); g.rotation.y = Math.PI + 0.05 * Math.sin(t * 2 + i); g.scale.setScalar(Math.max(0.01, 0.82 * Math.min(1, k * 6) * (1 - away))) })
      const roll = ramp(t, 3.1, 4.3) * (1 - ramp(t, 10.2, 10.9)); table.visible = roll > 0.01; table.scale.set(Math.max(0.01, long * roll), 1, 1)
      guests.forEach((g, i) => { show(g, pop(part(t, 4 + i * 0.13, 4.4 + i * 0.13)) * (1 - ramp(t, 10, 10.5)), 0.42); g.rotation.x = t > 7.8 && t < 9.8 ? 0.22 * Math.max(0, Math.sin(t * 7 + i)) : 0; g.position.y = G + 0.02 + (t > 5 && t < 7.8 ? 0.03 * Math.abs(Math.sin(t * 7 + i)) : 0) })
      crumbs.forEach((g, i) => show(g, part(t, 4.2 + i * 0.1, 4.4 + i * 0.1) * (1 - ramp(t, 10, 10.4))))
      fish.forEach((f, i) => { const s = 4.3 + i * 0.13, k = part(t, s, s + 0.8), seat = i % 11, eaten = part(t, 7.9 + seat * 0.06 + Math.floor(i / 11) * 0.7, 8.2 + seat * 0.06 + Math.floor(i / 11) * 0.7); f.visible = k > 0 && eaten < 1; f.position.set(lerp(0.6 + 2.6 * dice(i, 8), 0.68 + seat * 0.235, k), lerp(0, G + 0.195 + 0.02 * Math.floor(i / 11), k) + 0.75 * hop(k, 0, 1), lerp(0.35, -0.12, k)); f.rotation.set(0, 0.4 * dice(i, 3), k < 1 ? lerp(1.2, 0, k) + TAU * k : 0); f.scale.setScalar(Math.max(0.01, 0.75 * (1 - eaten))) })
    },
    focus: 0.16, look: [1.75, 0.12, 0.05], photo: 7, walk: [[0, -4, 40], [11, 16, 42]],
  })

  // ---------- Marilyn ----------
  const seat = spot(3.96, 0.14, G + 0.02), bronze = '#8f7a52', gilt = '#b9a36d'; seat.scale.setScalar(0.74); kit.box(seat, '#a9a396', 0.24, 0.1, 0.2, 0, 0, -0.02)
  const cast = kit.live(seat); kit.lathe(cast, gilt, [[0, 0], [0.075, 0], [0.05, 0.08], [0.072, 0.17], [0.03, 0.23], [0, 0.23]], 0, 0.12, -0.02, 14); kit.ball(cast, gilt, 0.105, 0, 0.135, 0.04, 0.05, 0.13); kit.ball(cast, bronze, 0.062, 0, 0.395, 0.005); for (const s of [-1, 1]) kit.ball(cast, '#4a3d26', 0.009, s * 0.023, 0.402, 0.063); kit.ball(cast, '#6e3f2a', 0.015, 0, 0.372, 0.06, 0.008); kit.ball(cast, gilt, 0.077, 0, 0.436, -0.018, 0.054, 0.072); kit.ball(cast, gilt, 0.04, -0.028, 0.45, 0.038, 0.024, 0.026); for (const s of [-1, 1]) kit.ball(cast, gilt, 0.034, s * 0.055, 0.395, -0.008, 0.038); for (const s of [-1, 1]) { kit.rod(cast, bronze, [s * 0.035, 0.13, 0.03], [s * 0.045, 0.1, 0.17], 0.026); kit.rod(cast, bronze, [s * 0.045, 0.1, 0.17], [s * 0.025, -0.02, 0.19], 0.02); kit.rod(cast, bronze, [s * 0.065, 0.3, -0.01], [s * 0.125, 0.11, -0.05], 0.017) }
  const star = kit.live(seat), inner = kit.live(star), frock = kit.live(inner, 0, 0.18, 0), skin = '#f3cdb0'; for (const s of [-1, 1]) { kit.rod(inner, skin, [s * 0.03, 0.2, 0], [s * 0.035, 0.02, 0.01], 0.02); kit.box(inner, '#ffffff', 0.035, 0.03, 0.06, s * 0.035, 0, 0.02) }
  kit.lathe(frock, '#ffffff', [[0, 0.06], [0.17, -0.07], [0.18, -0.05], [0.06, 0.08], [0, 0.08]], 0, 0, 0, 16); kit.lathe(inner, '#ffffff', [[0, 0], [0.055, 0], [0.07, 0.09], [0.03, 0.15], [0, 0.15]], 0, 0.25, 0, 12); kit.ball(inner, skin, 0.066, 0, 0.45, 0); kit.ball(inner, '#f4dc92', 0.08, 0, 0.485, -0.02, 0.06, 0.075); for (const s of [-1, 1]) { kit.ball(inner, '#f4dc92', 0.036, s * 0.06, 0.46, 0); kit.ball(inner, '#2b2024', 0.009, s * 0.024, 0.455, 0.062) } kit.ball(inner, '#d8233a', 0.015, 0, 0.422, 0.062, 0.009)
  const palms = [-1, 1].map((s) => { const a = kit.live(inner, s * 0.065, 0.37, 0); kit.rod(a, skin, [0, 0, 0], [s * 0.02, -0.15, 0.02], 0.017); return a })
  const hearts = Array.from({ length: 5 }, () => { const g = kit.live(seat); for (const s of [-1, 1]) kit.ball(g, '#e4304a', 0.03, s * 0.02, 0.02, 0); kit.cone(g, '#e4304a', 0.043, 0.06, 0, 0.012, 0, 8).rotation.x = Math.PI; return g })
  const sailors = [0, 1].map((i) => { const g = doll(kit, seat, ['#2f4a6d', '#4f6b52'][i], { trousers: '#e8e2d2' }), h = kit.live(g, 0, 0.5, 0); kit.disk(h, '#ffffff', 0.095, 0.05); kit.disk(h, '#22304a', 0.1, 0.02); g.position.set(0.36 + i * 0.27, 0, 0.03 - i * 0.02); return { g, h, i } })
  secret('marilyn', seat, {
    seconds: 8.6,
    cues: [[0.3, () => sound.tune('76:.5 79:1', { bpm: 200, voice: 'glass' })], [1.2, () => sound.tune('64:.75 63:.25 64:.5 67:1 r:.5 65:.75 64:.25 62:.5 60:1.5', { bpm: 128, voice: 'wood', vol: 0.12 })], [2, () => sound.hiss({ from: 300, to: 900, dur: 2.6, vol: 0.13 })], [4.9, () => { sound.glide(500, 1300, { dur: 0.18, vol: 0.09 }); sound.note(88, { voice: 'glass' }) }], [6, () => { sound.glide(900, 300, { dur: 0.5, vol: 0.07 }); sound.note(43, { voice: 'wood', vol: 0.18, delay: 0.5 }) }]],
    play(t) {
      const k = hold(t, 0.2, 0.7, 7.6, 8.2), gust = hold(t, 1.9, 2.4, 4.3, 4.8); cast.visible = k < 0.5; cast.scale.setScalar(Math.max(0.01, 1 - k))
      show(star, pop(k), 0.85); star.position.set(0, 0.1, 0.02); inner.rotation.y = 0.4 * Math.sin(t * 2.4) * hold(t, 0.8, 1.4, 7, 7.5); frock.scale.set(1 + 0.35 * gust, 1 - 1.15 * gust * (0.8 + 0.2 * Math.sin(t * 17)), 1 + 0.35 * gust); frock.position.y = 0.18 + 0.04 * gust
      const kiss = hold(t, 4.6, 4.9, 5.3, 5.8); palms.forEach((a, i) => { a.rotation.x = -0.5 * gust - (i ? 2.3 * kiss : 0.3 * kiss); a.rotation.z = (i ? 1 : -1) * 0.35 * (gust + 0.5) - (i ? 0.5 * kiss : 0) })
      hearts.forEach((h, i) => { const u = part(t, 4.95 + i * 0.16, 6.5 + i * 0.16); h.visible = u > 0 && u < 1; h.position.set(0.05 + 0.5 * u + 0.05 * Math.sin(u * 9 + i), 0.5 + 0.35 * u, 0.12); h.scale.setScalar(Math.max(0.01, 1.2 * hop(u, 0, 1))) })
      sailors.forEach(({ g, h, i }) => { show(g, hold(t, 0.9 + i * 0.2, 1.3 + i * 0.2, 7.6, 8.1), 0.8); g.position.y = 0.08 * hold(t, 6.1 + i * 0.25, 6.5 + i * 0.25, 7.5, 7.9); g.rotation.set(-0.0 - 1.45 * hold(t, 6.1 + i * 0.25, 6.5 + i * 0.25, 7.5, 7.9), -1.2 + 1.2 * ramp(t, 5.9, 6.1), 0); h.position.y = 0.5 + 0.3 * hop(t, 2.1 + i * 0.1, 2.9 + i * 0.1) + 0.45 * hop(t, 5.8 + i * 0.2, 6.6 + i * 0.2); h.rotation.z = 3 * boing(t, 2.1, 8, 3) })
    },
    focus: 0.085, look: [0.2, 0.32, 0], photo: 3.2, walk: [[0, 4, 20]],
  })

  // ---------- Festiviteten and Amanda ----------
  const stage = spot(2.98, 1.4), cream = '#f1e3c4'; kit.block(stage, cream, 1, 0.62, 0.6, 0, -0.12, { y: 0.02, roof: '#5b6a68', floors: 2, bays: 5 }); kit.cut(stage, cream, [[-0.3, 0], [0.3, 0], [0.3, 0.68], [0.2, 0.86], [0, 0.95], [-0.2, 0.86], [-0.3, 0.68]], 0.1, 0, 0.02, 0.2); for (const x of [-0.15, 0, 0.15]) { kit.box(stage, kit.window, 0.085, 0.24, 0.02, x, 0.38, 0.255); kit.box(stage, '#6b3f35', 0.085, 0.19, 0.02, x, 0.03, 0.255) } kit.box(stage, '#c8372d', 0.62, 0.03, 0.14, 0, 0.27, 0.3)
  const plinth = kit.group(stage, 0.42, 0, 0.42); kit.box(plinth, '#8d8a80', 0.14, 0.14, 0.14)
  const lady = kit.live(stage), gold = '#d9a53c'; kit.lathe(lady, gold, [[0, 0], [0.065, 0], [0.04, 0.12], [0.055, 0.2], [0.02, 0.27], [0, 0.27]], 0, 0, 0, 12); kit.ball(lady, gold, 0.036, 0, 0.3, 0); kit.ball(lady, gold, 0.042, 0, 0.315, -0.014); for (const s of [-1, 1]) kit.rod(lady, gold, [s * 0.045, 0.22, 0], [s * 0.08, 0.13, 0.03], 0.014)
  const roll = kit.live(stage, 0, 0.03, 0.34), carpet = kit.live(stage, 0, 0.022, 0.34), bolt = kit.disk(roll, '#c8202e', 0.06, 0.26, 0, 0.06, 0, 0.06, 14); bolt.rotation.z = Math.PI / 2; bolt.position.x = 0.13; kit.box(carpet, '#c8202e', 0.24, 0.012, 1, 0, 0, 0.5)
  const winner = doll(kit, stage, '#1f7f86', { skirt: '#1f7f86', hair: '#b5532e' }), lift = [-1, 1].map((s) => limb(kit, winner, '#f0c09a', s))
  const press = [-1, 1, -1, 1].map((s, i) => { const g = doll(kit, stage, ['#33394a', '#5b463a', '#4f6b52', '#6d4630'][i], { hat: i === 1 ? '#22202b' : undefined }), f = kit.live(g, 0, 0.42, 0.13); kit.box(f, '#22202b', 0.11, 0.08, 0.06, 0, 0, -0.03); const b = kit.live(g, 0, 0.5, 0.13); kit.ball(b, kit.lit('#ffffff'), 0.05); kit.halo(b, '#ffffff', 0.7, 0, 0, 0, { always: true, strength: 0.9 }); g.position.set(s * 0.26, 0.02, 0.5 + Math.floor(i / 2) * 0.26); g.rotation.y = -s * 1.2; return { g, b, i } })
  const flashes = [2.2, 2.6, 3.1, 3.5, 5.6, 5.8, 6, 6.2, 6.5, 6.8]
  secret('amanda', stage, {
    seconds: 9,
    cues: [[0.2, () => sound.hiss({ from: 500, to: 900, dur: 0.9, vol: 0.12 })], [1.5, () => sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 170, voice: 'brass', vol: 0.09 })], ...flashes.map((s): Cue => [s, () => sound.hiss({ from: 6000, to: 3000, dur: 0.06, vol: 0.1 })]), [4.2, () => sound.tune('79:.5 84:1', { bpm: 220, voice: 'glass' })], [4.9, () => { sound.note(40, { voice: 'wood', vol: 0.2 }); sound.glide(260, 160, { dur: 0.35, vol: 0.08 }) }], [5.5, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 200, voice: 'brass', vol: 0.1 }); sparks.burst(W(stage, 0, 0.75, 0.75), { n: 36, colors: ['#ffd24a', '#ffffff', '#c8202e'], size: 0.035 }) }]],
    play(t) {
      const out = ramp(t, 0.3, 1.4) * (1 - ramp(t, 8.1, 8.9)), far = 0.52 * out; carpet.visible = out > 0.01; carpet.scale.z = Math.max(0.01, far); roll.position.z = 0.34 + far + 0.05 * (out > 0 ? 1 : 0); roll.rotation.x = far * 14; roll.scale.y = roll.scale.z = 1 - 0.55 * out
      const walk = ramp(t, 1.6, 3.8); show(winner, hold(t, 1.5, 1.8, 7.8, 8.3), 0.58); winner.position.set(0, 0.035 + 0.015 * Math.abs(Math.sin(t * 9)) * (walk > 0 && walk < 1 ? 1 : 0), lerp(0.36, 0.66, walk)); winner.rotation.y = 0.5 * Math.sin(t * 1.6) * walk * (1 - hold(t, 3.8, 4.2, 7.9, 8.2))
      const hopk = part(t, 4.1, 4.9), heavy = hold(t, 4.9, 5, 5.2, 5.5), high = ramp(t, 5.2, 5.6) * (1 - ramp(t, 7.4, 7.9)), home = part(t, 7.6, 8.3)
      const hand = [0, 0.18 + 0.15 * high - 0.06 * heavy, 0.82 - 0.1 * high] as const, at = [0.42, 0.14, 0.42] as const, k = hopk - home
      lady.position.set(lerp(at[0], hand[0], k), lerp(at[1], hand[1], k) + 0.35 * (hop(hopk, 0, 1) + hop(home, 0, 1)), lerp(at[2], hand[2], k)); lady.rotation.y = TAU * k; lady.scale.setScalar(1 - 0.2 * k)
      winner.rotation.x = 0.4 * heavy; lift.forEach((a) => { a.rotation.x = -1.2 * hold(t, 4, 4.5, 7.7, 8) - 1.4 * high })
      press.forEach(({ g, b, i }) => { show(g, hold(t, 1 + i * 0.1, 1.3 + i * 0.1, 8, 8.4), 0.5); const f = Math.max(0, ...flashes.map((s, j) => (j % 4 === i ? 1 - Math.abs(t - s - 0.06) / 0.09 : 0))); b.visible = f > 0.02; b.scale.setScalar(Math.max(0.01, f)) })
    },
    focus: 0.12, look: [0.05, 0.3, 0.6], photo: 6.2, walk: [[0, 14, 24]], solo: true,
  })

  // ---------- the band in the barrel ----------
  const tun = spot(0.1, 0.15, G + 0.02), keg = kit.live(tun); keg.scale.set(1.25, 1.2, 1.25); kit.lathe(keg, '#a8713f', [[0, 0], [0.12, 0], [0.15, 0.13], [0.12, 0.26], [0.105, 0.26], [0.1, 0.2], [0, 0.2]], 0, 0, 0, 16); for (const y of [0.05, 0.2]) kit.ring(keg, '#4a4a50', 0.138, 0.012, 0, y, 0).rotation.x = Math.PI / 2; for (const [x, z] of [[-0.33, -0.03], [-0.32, 0]] as const) { for (const y of [0.05, 0.15]) kit.ring(tun, '#4a4a50', 0.102, 0.009, x, (z < -0.01 ? 0 : 0.2) + y, -0.05).rotation.x = Math.PI / 2; kit.lathe(tun, '#94623a', [[0, 0], [0.09, 0], [0.11, 0.1], [0.09, 0.2], [0, 0.2]], x, z < -0.01 ? 0 : 0.2, -0.05, 14) }
  const band = [0, 1, 2, 3].map((i) => {
    const g = kit.live(tun), f = kit.live(g); g.rotation.z = [0.42, 0, -0.42, 0][i]; const h = herring(kit, f); h.rotation.z = Math.PI / 2; h.scale.setScalar(1.75); kit.disk(f, ['#22202b', '#c8372d', '#22202b', '#3f7fb5'][i], 0.05, 0.05, 0, 0.17, 0); kit.disk(f, ['#22202b', '#c8372d', '#22202b', '#3f7fb5'][i], 0.075, 0.01, 0, 0.165, 0)
    const horn = kit.live(f, 0, 0.09, 0.05), brass = '#e2b04a'
    if (i === 0) { kit.rod(horn, brass, [0, 0, 0], [0, 0, 0.18], 0.012); kit.cone(horn, brass, 0.05, 0.08, 0, 0, 0.24, 10).rotation.x = -Math.PI / 2 }
    if (i === 1) { kit.tube(horn, brass, [[0, 0, 0], [0, -0.05, 0.05], [0, -0.13, 0.05], [0, -0.13, 0.12], [0, -0.03, 0.14]], 0.018); kit.cone(horn, brass, 0.05, 0.07, 0, 0.03, 0.14, 10).rotation.x = Math.PI }
    if (i === 2) { kit.disk(horn, '#fbf1da', 0.075, 0.03, 0, -0.05, 0.05); kit.disk(horn, '#c8372d', 0.077, 0.02, 0, -0.045, 0.05); for (const s of [-1, 1]) kit.rod(horn, '#c99a5c', [s * 0.09, 0.05, 0], [s * 0.02, -0.01, 0.06], 0.007) }
    if (i === 3) { kit.tube(horn, brass, [[0, 0, 0], [0.05, -0.05, 0.04], [0, -0.1, 0.05], [-0.06, -0.03, 0.04], [-0.05, 0.08, 0.04]], 0.024); kit.cone(horn, brass, 0.085, 0.1, -0.05, 0.1, 0.04, 12).rotation.x = Math.PI }
    return { g, f, horn, i, x: [-0.19, 0, 0.19, 0][i], z: [0.02, 0.08, 0.02, -0.08][i], y: [0.46, 0.4, 0.46, 0.64][i] }
  })
  const notes = Array.from({ length: 6 }, (_, i) => { const g = kit.live(tun); kit.ball(g, ['#ffd24a', '#ff8f6b', '#7fd6c2'][i % 3], 0.035, 0, 0, 0, 0.026, 0.026); kit.rod(g, '#33394a', [0.03, 0, 0], [0.03, 0.13, 0], 0.008); kit.box(g, '#33394a', 0.05, 0.018, 0.008, 0.052, 0.11, 0); return g })
  secret('jazz', tun, {
    seconds: 9.4,
    cues: [[0.2, () => sound.hiss({ from: 1400, to: 500, dur: 0.3, vol: 0.13 })], [1.1, () => sound.tune('67:.5 70:.25 71:.25 74:.5 71:.5 r:.25 79:.75 77:.5 74:.5 71:.5 67:.5 r:.5 65:.25 66:.25 67:1 r:.5 74:.5 71:.5 72:.25 73:.25 74:.5 79:1.5', { bpm: 190, voice: 'brass', vol: 0.09 })], [1.1, () => sound.tune(Array.from({ length: 11 }, (_, i) => `${[43, 50, 43, 50, 48, 55, 43, 50, 50, 45, 43][i]}:1`).join(' '), { bpm: 190, voice: 'wood', vol: 0.2 })], ...Array.from({ length: 20 }, (_, i): Cue => [1.1 + i * 0.316, () => sound.hiss({ from: 7000, to: 4000, dur: i % 2 ? 0.05 : 0.09, vol: i % 2 ? 0.09 : 0.05 })]), [8.4, () => sound.hiss({ from: 1500, to: 300, dur: 0.4, vol: 0.13 })]],
    idle(t) { keg.rotation.z = 0.045 * Math.max(0, Math.sin(t * 0.8)) * Math.sin(t * 17); keg.position.y = 0 },
    play(t) {
      const swing = hold(t, 1, 1.3, 7.8, 8.1), beat = t * TAU * 1.583; keg.rotation.z = 0.06 * swing * Math.sin(beat / 2); keg.position.y = 0.02 * swing * Math.abs(Math.sin(beat / 2))
      band.forEach(({ g, f, horn, i, x, y, z }) => { const up = part(t, 0.3 + i * 0.16, 0.9 + i * 0.16), down = part(t, 8 + i * 0.1, 8.6 + i * 0.1), k = up * (1 - down); g.visible = k > 0.01; g.position.set(x * k, lerp(0.05, y, k) + 0.3 * (hop(up, 0, 1) + hop(down, 0, 1)), z * k); g.scale.setScalar(Math.max(0.01, Math.min(1, k * 2.5))); f.rotation.z = 0.22 * swing * Math.sin(beat / 2 + i * 1.6); f.position.y = 0.035 * swing * Math.abs(Math.sin(beat / 2 + i)); horn.rotation.x = -0.35 * swing * Math.max(0, Math.sin(beat / 4 + i)) })
      notes.forEach((g, i) => { const k = ((t - 1.3) / 1.7 + i / 6) % 1; g.visible = t > 1.4 && t < 8; g.position.set((i % 2 ? 1 : -1) * (0.12 + 0.28 * k), 0.75 + 0.5 * k, 0.08 + 0.05 * Math.sin(k * 9)); g.scale.setScalar(t > 1.4 ? Math.max(0.01, 1.3 * hop(k, 0, 1)) : 0.01) })
    },
    focus: 0.1, look: [0, 0.4, 0], photo: 4.4, walk: [[0, 4, 21]],
  })

  // ---------- the town hall, unwrapped ----------
  const gift = spot(4.5, 1.35), hall = townhall(kit, gift); hall.scale.setScalar(0.92); kit.area(root, '#cdc6b6', [Q(2.72, 0.28), Q(5.4, 0.28), Q(5.4, 1), Q(2.72, 1)], { y: G, h: 0.02, soft: false })
  const wide = 1.95, tall = 1.45, deep = 1.15, paper = '#f3c34a', band2 = '#d8303f'
  const sides = [[0, deep / 2, 0, wide], [0, -deep / 2, Math.PI, wide], [wide / 2, 0, Math.PI / 2, deep], [-wide / 2, 0, -Math.PI / 2, deep]].map(([x, z, turn, w]) => { const g = kit.live(gift, x, 0.03, z + 0.04); g.rotation.order = 'YXZ'; g.rotation.y = turn; kit.box(g, paper, w, tall, 0.03); kit.box(g, band2, 0.2, tall, 0.045); for (let i = 0; i < 9; i++) if (i % 3 !== 1 || w > 1.5) kit.ball(g, '#fff6df', 0.05, (((i % 3) - 1) * w) / 3 + (i % 2 ? 0.06 : -0.04), 0.3 + Math.floor(i / 3) * 0.42, 0.012, 0.05, 0.012); return { g, turn } })
  const lid = kit.live(gift, 0, 0, 0.04); kit.box(lid, paper, wide + 0.1, 0.12, deep + 0.1); kit.box(lid, band2, 0.2, 0.13, deep + 0.12); kit.box(lid, band2, wide + 0.12, 0.13, 0.2); for (const s of [-1, 1]) { const b = kit.ring(lid, band2, 0.17, 0.05, s * 0.19, 0.24, 0); b.scale.set(1.15, 0.72, 1.4); b.rotation.z = s * 0.45 } kit.ball(lid, band2, 0.08, 0, 0.17, 0)
  const givers = [doll(kit, gift, '#22304a', { hat: '#1b1a22', tall: true, hair: '#8d8a80' }), doll(kit, gift, '#7a5aa6', { skirt: '#7a5aa6', hair: '#6d4630', hat: '#e07a9a' })], point = limb(kit, givers[0], '#22304a', 1), folk = Array.from({ length: 6 }, (_, i) => { const g = doll(kit, gift, ['#4f6b52', '#8c4a34', '#3f7fb5', '#c79a4a', '#5a6a8a', '#b5532e'][i], { hat: i % 2 ? '#5b463a' : undefined, skirt: i % 3 === 0 ? '#5b463a' : undefined }); g.position.set(-0.8 + i * 0.13 + (i > 2 ? 0.92 : 0), 0.02, 0.86 + 0.06 * (i % 2)); g.rotation.y = Math.PI + (i < 3 ? -0.5 : 0.5); return g })
  act('townhall', gift, {
    seconds: 10,
    cues: [[0.2, () => sound.glide(260, 620, { dur: 0.3, vol: 0.08 })], [1, () => sound.tune('60:.5 60:.5 62:.5 64:1 60:.5 64:.5 62:1', { bpm: 170, voice: 'wood', vol: 0.13 })], [3.6, () => sound.note(79, { voice: 'glass' })], [4, () => sound.hiss({ from: 900, to: 2600, dur: 0.5, vol: 0.14 })], [4.6, () => { sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 200, voice: 'brass', vol: 0.1 }); sparks.burst(W(gift, 0, 1.3, 0.2), { n: 70, colors: ['#e79a9c', '#ffffff', '#f3c34a', '#d8303f'], speed: 1.6, up: 2.2, size: 0.045 }) }], ...[5.4, 5.75, 6.1, 6.45].map((s): Cue => [s, () => sound.hiss({ from: 2200, to: 1500, dur: 0.12, vol: 0.09 })])],
    play(t) {
      const box = t > 0.05 && t < 9.6, wrap = pop(part(t, 0.1, 0.7)), open = ramp(t, 4.3, 5.1), fade = 1 - ramp(t, 8.6, 9.5)
      hall.visible = !(t > 0.5 && t < 4.3); const jump = t > 4.3 ? 1 + 0.1 * boing(t, 4.4, 14, 4) : 1; hall.scale.set(0.92, 0.92 * jump, 0.92)
      sides.forEach(({ g, turn }) => { g.visible = box; g.rotation.set(open * 0.03, turn, 0); g.scale.setScalar(Math.max(0.01, wrap)); g.scale.y *= Math.max(0.005, (1 - 0.95 * open) * fade) })
      const fly = part(t, 4, 5.4); lid.visible = box && fly < 1; lid.position.set(0.9 * fly, (tall + 0.02) * wrap + 1.6 * fly - 0.4 * fly * fly, 0.04 - 0.5 * fly); lid.rotation.set(-1.4 * fly, 0, -2.2 * fly); lid.scale.setScalar(Math.max(0.01, wrap * (1 - ramp(t, 4.9, 5.4)) * (1 + 0.03 * Math.sin(t * 9) * (t < 4 ? 1 : 0))))
      givers.forEach((g, i) => { show(g, hold(t, 0.8 + i * 0.2, 1.2 + i * 0.2, 8.8, 9.3), 0.6); g.position.set(-0.16 + i * 0.3, 0.02 + (t > 4.8 && t < 7 ? 0.05 * Math.abs(Math.sin(t * 8 + i)) : 0), 1.02); g.rotation.y = (i ? -0.5 : 0.4) + Math.PI * hold(t, 3, 3.4, 5.6, 6.1) }); point.rotation.x = -2.2 * hold(t, 3.2, 3.6, 5.2, 5.6)
      folk.forEach((g, i) => { show(g, hold(t, 1.2 + i * 0.12, 1.6 + i * 0.12, 8.6 + i * 0.05, 9.1 + i * 0.05), 0.5); g.position.y = 0.02 + (t > 4.6 && t < 7.6 ? 0.07 * Math.abs(Math.sin(t * 8.5 + i * 1.3)) : 0) })
    },
    focus: 0.21, look: [0, 0.55, 0.4], photo: 2.6, walk: [[0, -8, 26], [10, 14, 24]],
  })

  // ---------- Haraldshaugen ----------
  const mound = kit.live(root, -0.1, G, -10.9); mound.rotation.y = SEA
  kit.lathe(mound, '#7fb05c', [[0.82, 0], [0.7, 0.1], [0.42, 0.24], [0.3, 0.28], [0, 0.28]], 0, 0, 0, 30); kit.box(mound, '#a9a396', 0.4, 0.05, 0.4, 0, 0.27, 0); kit.box(mound, '#b7b2a6', 0.28, 0.2, 0.28, 0, 0.32, 0); for (let i = 0; i < 4; i++) { const g = kit.group(mound, 0, 0.36, 0); g.rotation.y = (i * Math.PI) / 2; kit.box(g, '#6b7a5e', 0.16, 0.12, 0.015, 0, 0, 0.142) }
  const pillar = kit.disk(mound, '#c9c3b4', 0.125, 1.15, 0, 0.52, 0, 0.078, 4); pillar.rotation.y = Math.PI / 4; kit.cone(mound, '#c9c3b4', 0.08, 0.13, 0, 1.67, 0, 4).rotation.y = Math.PI / 4
  for (let i = 0; i < 5; i++) kit.box(mound, '#c9c2b2', 0.2, 0.03, 0.09, 0, 0.02 + i * 0.05, 0.8 - i * 0.1)
  const ring = Array.from({ length: 29 }, (_, i) => { const a = ((i + 0.5) / 29) * TAU + Math.PI / 2, g = kit.live(mound, 0.92 * Math.cos(a), 0, 0.92 * Math.sin(a)); g.rotation.y = -a + Math.PI / 2; kit.box(g, ['#b7b2a6', '#a9a498', '#c2bcae'][i % 3], 0.09, 0.26 + 0.05 * dice(i, 6), 0.055, 0, -0.02, 0); return g })
  const cloth = kit.live(mound, 0, 0.5, 0), veil = kit.disk(cloth, '#ba1f33', 0.17, 1.36, 0, 0, 0, 0.1, 8); veil.name = 'cloth'; kit.disk(cloth, '#ffffff', 0.172, 0.16, 0, 0.62, 0, 0.158, 8); kit.disk(cloth, '#1d3a72', 0.175, 0.07, 0, 0.665, 0, 0.169, 8)
  const king = kit.live(mound), body = doll(kit, king, '#6a3f7a', { trousers: '#5b463a', hair: '#e0b04a' }), arms = [-1, 1].map((s) => limb(kit, body, '#6a3f7a', s)); kit.ball(body, '#e0b04a', 0.08, 0, 0.36, 0.06, 0.1, 0.05); kit.cone(body, '#e0b04a', 0.12, 0.34, 0, 0.12, -0.07, 8); kit.disk(body, '#e2b04a', 0.08, 0.05, 0, 0.51, -0.01, 0.09, 8)
  const prince = doll(kit, mound, '#1d3a72', { trousers: '#ffffff', hat: '#1d3a72', tall: false }), pull = limb(kit, prince, '#1d3a72', 1), UP = new T.Vector3(0, 1, 0), cord = kit.live(mound); kit.rod(cord, '#e2b04a', [0, 0, 0], [0, 1, 0], 0.009)
  act('haraldshaugen', mound, {
    seconds: 11,
    cues: [[0.2, () => sound.tune('55:.5 60:1 64:.5 67:1', { bpm: 150, voice: 'brass', vol: 0.09 })], [1.7, () => sound.hiss({ from: 1200, to: 400, dur: 0.9, vol: 0.15 })], ...ring.map((_, i): Cue => [2.8 + i * 0.13, () => sound.note([60, 62, 64, 67, 69, 72, 74, 76][i % 8] - (i % 3 === 0 ? 12 : 0), { voice: 'wood', vol: 0.12, dur: 0.2 })]), [6.7, () => sound.tune('60:1 67:1 72:2', { bpm: 150, voice: 'brass', vol: 0.1 })], [8, () => sound.glide(300, 420, { dur: 0.25, vol: 0.08 })], [9, () => sound.tune('55:.5 54:.5 53:1', { bpm: 180, voice: 'wood', vol: 0.14 })]],
    play(t) {
      const down = ramp(t, 1.7, 2.6); cloth.visible = t > 0.02 && down < 1; cloth.scale.set(1 + 0.8 * down, Math.max(0.02, (1 - down) * pop(part(t, 0, 0.4))), 1 + 0.8 * down)
      ring.forEach((g, i) => { const s = 2.8 + i * 0.13, hid = hold(t, 0.1, 0.6, s, s + 0.01), k = t > s ? pop(part(t, s, s + 0.35)) : 1 - hid; g.visible = k > 0.02; g.scale.y = Math.max(0.02, k); g.position.y = 0.1 * hop(t, s, s + 0.35) })
      show(prince, hold(t, 0.3, 0.7, 6.6, 7.1), 0.6); prince.position.set(0.24, 0.25, 0.34); prince.rotation.y = Math.PI + 0.7; pull.rotation.x = -2.4 * hold(t, 1.1, 1.5, 2.2, 2.6)
      cord.visible = t > 0.8 && t < 2.5; cord.position.set(0, 0, 0); cord.quaternion.identity(); cord.scale.y = 1; if (cord.visible) { const a = mound.worldToLocal(W(pull, 0.02, -0.18, 0)), b = new T.Vector3(0.07, lerp(1.15, 0.5, down), 0.09).sub(a); cord.position.copy(a); cord.scale.y = b.length(); cord.quaternion.setFromUnitVectors(UP, b.normalize()) }
      // The king himself, from an entirely different direction.
      const k = hold(t, 7.4, 7.9, 10.2, 10.7), shrug = hold(t, 8.9, 9.2, 9.8, 10.1); king.visible = k > 0.01; king.scale.setScalar(0.78); king.position.set(0.78, -0.6 + 0.6 * k, 1.02); body.rotation.y = -2.6 + 2.6 * ramp(t, 8.3, 8.8); body.rotation.z = -0.1 * hold(t, 8, 8.2, 8.4, 8.7); arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 1.3 * shrug; a.position.y = 0.325 + 0.04 * shrug })
    },
    focus: 0.18, look: [0.2, 0.55, 0.2], photo: 6.9, walk: [[0, -14, 22], [11, 12, 24]],
  })
  return [...lots.map(([a, b]) => Q(a, b)), ...taken.map(([a, b]) => Q(a, b)), ...[-0.55, 0, 0.55].map((s) => Q(4.5 + s, 1.35)), ...[0, 1, 2, 3, 4].map((i) => Q(0.42 + i * 0.5, 0.58)), Q(4.45, -1.55), Q(4.95, -1.55)]
}
