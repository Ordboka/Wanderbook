import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { onRails } from '@/engine/lane'
import { doll, face as turnTo, ground, limb, show } from '../parts'
import place from './location'
import { AWAY, G, R, at, away, bend, climb, e136, edge, camp, fv63, halt, horn, istra, ladder, land, quay, rails, river, setnes, skin, until } from './land'
import { boxcar, cabin, carriage, chapel as makeChapel, church, lorry, steamer } from './models'
import { HOTEL, peaks } from './peaks'
import { tindesenter } from './tindesenter'
import { way, type Way } from './ways'

type Cue = [number, () => void]

export default defineScene(place, {
  // From above the fjord, looking south up both valleys: the town in front, the wall in the left one, the hairpins at the end of the right one.
  view: { yaw: 8, pitch: 36, distance: 48, target: [0.4, 0, 3.6], portrait: { yaw: 8, pitch: 46, distance: 60, target: [0.4, 0, -8] } },
  outside: {},
  north: -AWAY,
  sky: { day: ['#5fa9d6', '#e3f0f2'] },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every } = world
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })

    // ---------- the ground ----------
    const coast = ground({ snow: 1400, cliff: 1.75, trees: 520 }), lanes = [river, istra, rails, e136, fv63, quay], [heart, across] = [bend(0.5, 0), climb * 0.55]
    const height = skin(land.build(kit, root, (m, steep, wobble, x, z) => {
      const [f, k] = edge(x, z), y = land.height(x, z)
      if (f > -0.05 && f < 0.75 && k > 0.03 && k < 0.97 && steep > 1.4) return ['#59626d', '#66707b', '#4f5863', '#727c87'][Math.floor(dice(Math.round(k * 46), 3) * 4)]
      if (Math.hypot(x - heart[0], z - heart[1]) < across && y > 0.75) return wobble > 0.62 ? '#8d9290' : wobble > 0.3 ? '#7d9660' : '#6f8f57'
      // The valley floor is farmland: hay, grain and grass, in strips.
      if (m < 45 && steep < 0.22 && y > 0.1 && Math.hypot(x - 7.8, z - 14.8) > 2.2) return ['#8cbd68', '#a4c86c', '#c5c870', '#7fb25f', '#93c26a'][Math.floor(dice(Math.floor(x / 0.85 + z * 0.2), Math.floor(z / 0.75 - x * 0.25)) * 5)]
      // Snow slides off what is this steep.
      const c = coast(m, steep, wobble); return c === '#f5f9fb' && (steep > 1.5 || Math.hypot(x - horn[0], z - horn[1]) < 1.1) ? (wobble > 0.5 ? '#7b828a' : '#8d9290') : c
    }, 0.21)), on = ([x, z]: P2, up = 0) => V(x, height(x, z) + up, z)
    const fresh = kit.water('#3a92b4', '#9fdbe6'), stone = '#8f8b80'
    way(kit, root, height, fresh, river, 0.34, { over: 0.03 }); way(kit, root, height, fresh, istra, 0.16, { over: 0.028 })
    /** Where two lines cross. */
    const cross = (a: P2[], b: P2[]): P2 => { let best = 9, p = a[0]; for (let i = 1; i < a.length; i++) for (let k = 0; k < 1; k += 0.1) { const q: P2 = [lerp(a[i - 1][0], a[i][0], k), lerp(a[i - 1][1], a[i][1], k)], d = away(...q, b); if (d < best) { best = d; p = q } } return p }
    const setnesBridge = cross(e136.slice(0, 24), river), aakBridge = cross(fv63.slice(0, 12), river), [over, under] = [cross(rails.slice(90), river), cross(rails.slice(90), e136)]
    const main = way(kit, root, height, '#565962', e136, 0.27, { sides: stone, lifts: [{ at: setnesBridge, up: 0.07, open: 0.24, slope: 0.4 }] })
    const inner = way(kit, root, height, '#565962', fv63, 0.24, { sides: stone, over: 0.054, lifts: [{ at: aakBridge, up: 0.05, open: 0.2, slope: 0.18 }] })
    way(kit, root, height, '#565962', quay, 0.17, { sides: stone, over: 0.047 })
    // The railway: a bed of stones with two rails on it, and a viaduct over the road and the river.
    const track = way(kit, root, height, '#8d8578', rails, 0.24, { sides: '#7d7568', calm: 18, lifts: [{ at: [(over[0] + under[0]) / 2, (over[1] + under[1]) / 2], up: 0.4, open: Math.hypot(over[0] - under[0], over[1] - under[1]) / 2 + 0.36, slope: 2.3 }] }), long = track.len
    for (const o of [-0.06, 0.06]) track.strip('#4b3d36', 0.022, o, 0.022, '#4b3d36')
    const [viaduct] = track.spans; for (let s = -viaduct.open; s <= viaduct.open + 0.01; s += viaduct.open / 4) { const p = track.spot(viaduct.s + s); if (away(p.x, p.z, e136) < 0.24) continue; const b = kit.box(root, '#a8a498', 0.12, p.y - height(p.x, p.z), 0.22, p.x, height(p.x, p.z) - 0.03, p.z), d = track.spot(viaduct.s + s + 0.1).sub(p); b.rotation.y = Math.atan2(-d.z, d.x) }
    /** A spot on the rails, `s` units from the end of the line at Åndalsnes. */
    const rail = (s: number, off = 0) => track.spot(s, off, 0.022)
    world.waters('rauma', { lane: onRails([[{ long, at: (d) => { const { x, y, z } = rail(d); return { x, y, z, deep: d - long + 1 } } }, [-16.65, -11.7], [7.45, 15.22]]], [[7.2, 14.7, 'Åndalsnes']]), size: 2.9, far: 2, hills: height })
    /** Puts a carriage on the rails, with its nose towards the town (1) or away from it (-1). */
    const roll = (o: T.Object3D, s: number, dir: 1 | -1 = 1) => track.put(o, s, dir === 1 ? -1 : 1, 0, 0.022, 0.24)
    const nearest = (x: number, z: number) => track.near([x, z])
    { const b = kit.group(root); track.put(b, 0.04, 1); kit.box(b, '#c8372d', 0.05, 0.05, 0.24, 0, 0.12, 0); for (const v of [-0.08, 0.08]) kit.box(b, '#4b3d36', 0.05, 0.13, 0.03, 0.02, 0, v) } // the end of the line

    // Parapets on the bridges.
    for (const [w, wide] of [[main, 0.27], [inner, 0.24], [track, 0.24]] as [Way, number][]) for (const { s, open } of w.spans) for (const v of [-1, 1]) w.strip('#c9c2b2', 0.025, v * (wide / 2 + 0.005), 0.07, '#c9c2b2', s - open - 0.1, s + open + 0.1)
    /** A black hole in the mountain, or a snow shed by the edge of the map: here the traffic comes from. */
    const mouth = (w: Way, s: number, dir: 1 | -1, wide: number, high: number, deep: number) => { const g = kit.group(root); w.put(g, s, dir); g.rotation.z = 0; g.rotation.order = 'XYZ'; kit.box(g, '#a8a498', deep, high + 0.07, wide + 0.12, 0, -0.1, 0); kit.box(g, '#8f8b80', deep + 0.05, 0.05, wide + 0.18, 0, high - 0.03, 0); kit.box(g, '#17191f', deep, high - 0.05, wide, 0.012, 0.004, 0) }
    mouth(main, 0.2, 1, 0.3, 0.3, 0.42); mouth(main, main.len - 0.24, -1, 0.3, 0.3, 0.42); mouth(track, long - 0.62, -1, 0.3, 0.46, 1.1)

    // ---------- forest, farms and what else is in the valleys ----------
    const taken: [number, number, number][] = [[halt[0], halt[1], 0.9], [7.8, 14.8, 2.35], [setnes[0], setnes[1], 1.6], [6, 15.4, 0.8], [...at(62.5405, 7.7036), 1.5] as [number, number, number], [4.6, 14.4, 1.3]]
    const free = (x: number, z: number, r: number) => away(x, z, ...lanes, ladder) > r && !taken.some(([a, b, c]) => Math.hypot(x - a, z - b) < c)
    /** The closest good spot to a real one, if there is any nearby. */
    const settle = ([x, z]: P2, good: (x: number, z: number) => boolean): P2 | undefined => { for (let q = 0; q < 1.3; q += 0.08) for (let a = 0; a < TAU; a += 0.5) { const u = x + Math.cos(a) * q, v = z + Math.sin(a) * q; if (good(u, v)) return [u, v] } }
    const stage = settle([-6.6, -1.2], (x, z) => free(x, z, 0.45) && land.level(x, z, 0.3, 0.12)) ?? [-6.6, -1.2]; taken.push([...stage, 0.9]) // for a film crew
    /** A farm: a white house and a red barn, side by side. */
    for (const [lat, lon, turn] of [[62.545, 7.7095, 0.4], [62.5375, 7.6965, -0.3], [62.5268, 7.6985, 0.3], [62.5165, 7.6825, 0.2], [62.5035, 7.6715, -0.2], [62.4895, 7.6735, 0.3], [62.5225, 7.7615, 0.5], [62.4995, 7.7605, -0.4], [62.4868, 7.7635, 0.2], [62.4745, 7.7905, -0.6], [62.541, 7.713, 0.1]] as [number, number, number][]) {
      const bx = 0.74 * Math.cos(turn), bz = -0.74 * Math.sin(turn), fits = (x: number, z: number) => free(x, z, 0.5) && land.level(x, z, 0.32, 0.1)
      const spot = settle(at(lat, lon), (u, v) => fits(u, v) && fits(u + bx, v + bz))
      if (!spot) continue
      const [x, z] = spot
      taken.push([x, z, 0.55], [x + bx, z + bz, 0.55])
      kit.house(root, dice(lat, lon) > 0.4 ? '#f4efe2' : '#e6c36a', x, z, { w: 0.34, d: 0.42, h: 0.33, y: height(x, z) - 0.05, turn, roof: '#4e4a4c' })
      kit.house(root, '#a93a2e', x + bx, z + bz, { w: 0.34, d: 0.48, h: 0.3, y: height(x + bx, z + bz) - 0.05, turn: turn + 1.35, roof: '#6a645f', chimney: false })
    }
    // Hotel Aak, where the mountain guests have stayed since the 1800s, and the camp site at Trollveggen.
    // The road to it ends in a yard where cars can turn.
    const gate = inner.spot(HOTEL), side = inner.spot(HOTEL, 0.7), behind = inner.spot(HOTEL + 0.85, 1.05), front: P2 = [side.x, side.z], apron = way(kit, root, height, '#565962', [[gate.x, gate.z], front], 0.2, { sides: stone, over: 0.05 })
    kit.disk(root, '#565962', 0.36, 0.08, front[0], apron.y(0.7) - 0.082, front[1], 0.36, 20); taken.push([...front, 0.5])
    const aak = on(settle([behind.x, behind.z], (x, z) => Math.hypot(x - front[0], z - front[1]) > 0.8 && free(x, z, 0.74) && land.level(x, z, 0.4, 0.12)) ?? [0.4, 7.5]); taken.push([aak.x, aak.z, 0.85]); kit.house(root, '#f7f3e8', aak.x, aak.z, { w: 0.55, d: 0.8, h: 0.54, floors: 2, y: aak.y - 0.05, turn: Math.atan2(front[0] - aak.x, front[1] - aak.z), roof: '#4a4a50' })
    const meadow = settle([-5.9, -5.3], (x, z) => free(x, z, 0.75) && land.level(x, z, 0.35, 0.25)) ?? [-5.7, -5.1]; taken.push([...meadow, 0.7])
    for (const [i, [a, b]] of ([[-0.3, -0.22], [0.05, 0.2], [-0.38, 0.24], [0.32, -0.12]] as P2[]).entries()) { const x = meadow[0] + a, z = meadow[1] + b, t = kit.cut(root, ['#e2673a', '#3f8fb0', '#e9b23b', '#8a5fb0'][i], [[-0.14, 0], [0.14, 0], [0, 0.18]], 0.28, x, height(x, z) - 0.01, z); t.rotation.y = i * 0.7 }
    taken.push([...camp, 1.15])
    const trees: P2[] = []
    for (let i = 0; i < 1700 && trees.length < 230; i++) {
      const a = dice(i, 1) * TAU, d = Math.sqrt(dice(i, 2)) * (R - 1), x = Math.cos(a) * d, z = Math.sin(a) * d, m = land.metres(x, z), h = height(x, z)
      const steep = Math.max(Math.abs(height(x + 0.15, z) - h), Math.abs(height(x, z + 0.15) - h)) / 0.15
      if (h < 0.18 || m < 12 || m > 480 || steep > 1.5 || edge(x, z)[0] > -0.3 && edge(x, z)[0] < 1 || Math.hypot(x - horn[0], z - horn[1]) < 1.2 || !free(x, z, 0.36) || trees.some(([u, v]) => Math.hypot(u - x, v - z) < 0.36)) continue
      const size = 0.34 + 0.2 * dice(i, 5) - (m > 300 ? 0.1 : 0)
      if (dice(i, 6) > 0.45) kit.spruce(root, x, z, size, h - 0.04, { color: dice(i, 8) > 0.5 ? '#2f6b4a' : '#3a7a50' }); else kit.tree(root, x, z, size, h - 0.03, dice(i, 8) > 0.5 ? '#7fb25f' : '#6a9f50')
      trees.push([x, z])
    }
    // Hay in round bales, and sheep.
    for (let i = 0; i < 34; i++) { const a = dice(i, 21) * 20 - 9, b = dice(i, 22) * 24 - 12; if (height(a, b) > 0.1 && land.metres(a, b) < 40 && land.level(a, b, 0.2, 0.06) && free(a, b, 0.35) && trees.every(([u, v]) => Math.hypot(u - a, v - b) > 0.32)) i % 3 ? kit.disk(root, '#f4f1ea', 0.075, 0.13, a, height(a, b) - 0.01, b, 0.075, 10) : (kit.ball(root, '#f7f3e8', 0.09, a, height(a, b) + 0.1, b, 0.065, 0.06), kit.ball(root, '#3a3436', 0.035, a + 0.09, height(a, b) + 0.12, b)) }
    // Snow melts into thin white falls down the sides of the valleys. Each ends in a pool, and runs on to the river if nothing is in the way.
    const silver = kit.lit('#eaf6fb'), streams = [...river, ...istra]
    for (const [a, b] of [[at(62.4995, 7.787), at(62.5005, 7.7755)], [at(62.4745, 7.8065), at(62.4725, 7.797)], [at(62.4925, 7.642), at(62.4945, 7.657)], [at(62.5165, 7.6545), at(62.514, 7.6655)], [at(62.4735, 7.7535), at(62.4795, 7.7595)]] as [P2, P2][]) {
      const end = streams.reduce((m, p) => (Math.hypot(p[0] - b[0], p[1] - b[1]) < Math.hypot(m[0] - b[0], m[1] - b[1]) ? p : m)), dry = Array.from({ length: 12 }, (_, i) => i / 11).some((k) => away(lerp(b[0], end[0], k), lerp(b[1], end[1], k), rails, e136, fv63) < 0.3)
      kit.tube(root, silver, Array.from({ length: 22 }, (_, i) => { const k = i / 21, wave = 0.06 * Math.sin(i * 0.85) * Math.min(1, (1 - k) * 4); return on([lerp(a[0], b[0], k) + wave, lerp(a[1], b[1], k)], 0.012).toArray() }), 0.032)
      kit.disk(root, fresh, 0.15, 0.03, b[0], height(...b) + 0.005, b[1], 0.15, 14)
      if (!dry && Math.hypot(end[0] - b[0], end[1] - b[1]) > 0.3) way(kit, root, height, fresh, [b, [lerp(b[0], end[0], 0.4) + 0.12, lerp(b[1], end[1], 0.4)], [lerp(b[0], end[0], 0.7), lerp(b[1], end[1], 0.7) + 0.1], end], 0.075, { over: 0.022, calm: 2 })
    }

    // ---------- the town ----------
    const lie = 0.495, yard = kit.group(root, 7.07, G, 14.52); yard.rotation.y = lie // the station lies along the rails
    kit.box(yard, '#b9b2a2', 0.26, 0.07, 1.75, 0.31, 0, -0.1); kit.box(yard, '#f2ead8', 0.03, 0.075, 1.75, 0.2, 0, -0.1)
    kit.house(yard, '#ecd9a4', 0.7, -0.05, { w: 0.44, d: 0.72, h: 0.36, roof: '#7c4a3e' })
    { const g = kit.group(root, 6.84, G, 15.97); g.rotation.y = 0.12; kit.sign(g, 'Åndalsnes', 0.13, 0, 0.19, 0.012, { bg: '#24557c', ink: '#ffffff', font: '700 84px system-ui, sans-serif' }); for (const s of [-0.2, 0.2]) kit.rod(g, '#8d929c', [s, 0, 0], [s, 0.2, 0], 0.012) } // by the quay, where neither the tower nor the chapel is in the way
    const centre = kit.group(root, 7.98, G, 15.66); centre.rotation.y = 0.12; const { tower, pose } = tindesenter(kit, centre)
    const kirk = kit.group(root, setnes[0], G, setnes[1]); church(kit, kirk); for (let i = 0; i < 9; i++) kit.box(root, '#a5a59f', 0.06, 0.09, 0.025, setnes[0] - 0.02 + (i % 3) * 0.15, G, setnes[1] + 0.72 + Math.floor(i / 3) * 0.17)
    const homes: [string, number, number, number, number?][] = [['#b9c9a4', 8.31, 14.66, 0, 2], ['#f4f1ea', 8.2, 13.72, 0.08], ['#8fb0c4', 7.02, 13.28, 0.42], ['#c8553d', 7.62, 13.03, 0.2], ['#f4f1ea', 9.16, 14.02, -0.1],
      // Across the river at Veblungsnes and Setnes.
      ['#f4f1ea', 9.5, 10.62, 0.5], ['#e6c36a', 9.68, 9.9, 0.2], ['#8fb0c4', 9.26, 9.2, -0.3], ['#d9b05a', 8.2, 11.0, 0.3]]
    for (const [c, x, z, turn, floors = 1] of homes) kit.house(root, c, x, z, { w: 0.36, d: 0.4, h: 0.3 * floors, floors, y: height(x, z) - 0.02, turn, chimney: dice(x, z) > 0.5, roof: ['#6b5a58', '#8a5648', '#5f6d78'][Math.floor(dice(x, z) * 3)] })
    kit.box(root, '#d3cab8', 2.7, 0.3, 0.46, 7.6, -0.08, 16.78); kit.box(root, '#8a6a4c', 0.16, 0.2, 0.8, 8.35, -0.06, 17.35); for (const x of [6.6, 7.3, 8]) kit.lamp(root, x, 16.9, 0.22, 0.45)
    for (const [x, z] of [[8.86, 14.42], [8.8, 13.62], [8.32, 12.85]]) kit.lamp(root, x, z, G, 0.45)
    for (const [x, z, h] of [[9.4, 15.45, 0.5], [8.78, 13.3, 0.4], [8.1, 10.62, 0.5], [9.2, 11, 0.45]]) kit.tree(root, x, z, h, G)
    kit.flag(root, 8.8, 0.22, 16.75, { h: 0.7 })
    for (const [x, z, c, t] of [[8.62, 17.4, '#c8372d', 1.5], [8.1, 17.35, '#2f6f9e', 1.6], [10.2, 13.7, '#f4f1ea', 0.4], [10.3, 11.6, '#e2a63c', 2.2]] as [number, number, string, number][]) { const b = kit.boat(root, x, z, { len: 0.5, color: c, turn: t }); every((s) => { b.position.y = 0.012 * Math.sin(s * 1.6 + z) }) }
    // A cruise ship at anchor, small in all this.
    const ship = kit.live(root, 12.6, 0, 14.4); ship.rotation.y = 0.75
    kit.area(ship, '#f7f8f8', [[-1.1, -0.2], [0.8, -0.2], [1.3, 0], [0.8, 0.2], [-1.1, 0.2]], { h: 0.24, soft: false }); kit.box(ship, '#22486b', 2, 0.04, 0.41, -0.12, 0.03, 0); for (let i = 0; i < 3; i++) { kit.box(ship, '#ffffff', 1.6 - i * 0.24, 0.12, 0.34, -0.12 - i * 0.06, 0.24 + i * 0.12, 0); kit.box(ship, kit.window, 1.5 - i * 0.24, 0.05, 0.35, -0.12 - i * 0.06, 0.28 + i * 0.12, 0) } kit.box(ship, '#d9442f', 0.22, 0.2, 0.16, -0.55, 0.6, 0)
    // Cars on the main road, each on its own side, and gulls over the harbour.
    const autos = kit.live(root), motors = ['#e2453a', '#f4f1ea', '#3f7fae', '#e9b23b', '#5b6b4f', '#8c3a34'].map((c) => { const o = kit.car(autos, c); o.scale.setScalar(0.5); return o })
    every((s) => motors.forEach((o, i) => { const back = i % 2, k = (s * 0.0105 + i / motors.length) % 1, u = back ? 1 - k : k; main.put(o, 0.12 + (main.len - 0.24) * u, back ? -1 : 1, back ? -0.068 : 0.068) }))
    for (let i = 0; i < 3; i++) { const g = kit.gull(root, 0, 0, 0, 0.8); every((s) => { const a = s * 0.35 + i * 2.1, r = 1.2 + i * 0.4; g.position.set(11.4 + Math.cos(a) * r, 1.3 + i * 0.3 + 0.1 * Math.sin(s), 16.2 + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(s * 7 + i) }) }
    // A golden eagle over the ridge, in no hurry.
    const eagle = kit.gull(root, 0, 0, 0, 1.5, '#6b4a2c'); every((s) => { const a = -s * 0.16; eagle.position.set(-2.5 + Math.cos(a) * 3.4, 6.2 + 0.3 * Math.sin(s * 0.3), 9 + Math.sin(a) * 2.2); eagle.rotation.y = -a + Math.PI / 2; eagle.flap(Math.sin(s * 0.4) > 0.6 ? s * 8 : 0.3) })

    // ---------- the gondola and Rampestreken ----------
    const low = on([5.85, 15.2], -0.03), high = on([3.42, 14.35]), lift = kit.live(root)
    const lower = kit.group(root, low.x, low.y, low.z), upper = kit.group(root, high.x, high.y - 0.05, high.z), aim = Math.atan2(-(high.z - low.z), high.x - low.x)
    lower.rotation.y = aim; kit.box(lower, '#3c4148', 0.7, 0.5, 0.62, -0.1, 0, 0); kit.box(lower, kit.window, 0.5, 0.26, 0.64, -0.12, 0.12, 0); kit.box(lower, '#d9442f', 0.74, 0.06, 0.66, -0.1, 0.5, 0); for (const s of [-1, 1]) kit.rod(lower, '#8d929c', [0.2, 0.3, s * 0.28], [0.2, 0.85, s * 0.28], 0.025)
    upper.rotation.y = aim; kit.box(upper, '#3c4148', 1.05, 0.34, 0.62, 0.35, -0.02, 0); kit.box(upper, kit.window, 0.96, 0.2, 0.64, 0.36, 0.06, 0); kit.box(upper, '#2b2f35', 1.2, 0.05, 0.74, 0.34, 0.32, 0); kit.box(upper, '#8a6a4c', 0.7, 0.06, 0.5, 0.35, -0.02, -0.5); for (const s of [-1, 1]) kit.rod(upper, '#8d929c', [-0.12, 0.2, s * 0.28], [-0.12, 0.62, s * 0.28], 0.025)
    kit.box(upper, '#6b727b', 0.62, 0.9, 0.36, 0.35, -0.9, -0.44); kit.box(upper, '#cfd6da', 0.7, 0.02, 0.015, 0.35, 0.18, -0.74); for (const x of [0.01, 0.35, 0.69]) kit.box(upper, '#cfd6da', 0.015, 0.16, 0.015, x, 0.03, -0.74)
    const ends = [-0.28, 0.28].map((s) => { lower.updateMatrix(); upper.updateMatrix(); return [V(0.2, 0.83, s).applyMatrix4(lower.matrix), V(-0.12, 0.6, s).applyMatrix4(upper.matrix)] as const })
    const hang = (i: number, k: number) => { const v = ends[i][0].clone().lerp(ends[i][1], k); v.y -= 0.16 * 4 * k * (1 - k) / 2; return v }
    for (const i of [0, 1]) for (const o of [-0.03, 0.03]) kit.tube(root, '#3a4048', Array.from({ length: 9 }, (_, k) => { const v = hang(i, k / 8); return [v.x, v.y, v.z + o] }), 0.009)
    const cabins = [0, 1].map(() => { const c = cabin(kit, lift); c.scale.setScalar(0.92); return c }), guests = ['#ffd24a', '#e86f9a', '#2f7fc0'].map((c) => doll(kit, cabins[0], c)), ride = (k: number) => cabins.forEach((c, i) => { const u = lerp(0.12, 0.862, i ? 1 - k : k); c.position.copy(hang(i, u)); c.rotation.y = aim })
    guests.forEach((g, i) => { g.position.set(-0.13 + i * 0.13, -0.57, 0.02); g.scale.setScalar(0.5) })
    const diners = ['#ffd24a', '#e86f9a', '#2f7fc0'].map((c, i) => { const d = doll(kit, lift, c), p = V(0.12 + i * 0.23, 0.04, -0.58).applyMatrix4(upper.matrix); d.position.copy(p); return { d, arm: limb(kit, d, c, 1), y: p.y } })
    for (const { arm } of diners) { kit.disk(arm, '#f7f3e8', 0.035, 0.06, 0.02, -0.24, 0.02, 0.04, 8) }
    const meter = kit.live(lift), counts = [0, 100, 200, 300, 400, 500, 600, 708].map((n) => { const s = kit.live(meter); kit.sign(s, `${n} m`, 0.3, 0, 0, 0, { bg: '#23272e', ink: '#ffd24a', font: '800 88px system-ui, sans-serif' }); return s })
    act('gondola', lift, {
      seconds: 12.5,
      idle(t) { ride(0.5 - 0.5 * Math.cos(Math.min(Math.PI, Math.max(0, ((t % 26) / 26) * Math.PI * 2.6 - 0.3))) * (t % 52 < 26 ? 1 : -1)) },
      cues: [[0.2, () => sound.tune('72:.5 67:1', { bpm: 200, voice: 'glass' })], [0.8, () => sound.glide(120, 330, { dur: 5.4, type: 'triangle', vol: 0.07 })], ...Array.from({ length: 7 }, (_, i): Cue => [1.4 + i * 0.75, () => sound.note(60 + [0, 2, 4, 5, 7, 9, 12][i], { vol: 0.09 })]), [6.4, () => sound.tune('79:.5 84:1', { bpm: 210, voice: 'glass' })], [8, () => { sound.tune('88:.3 91:.3 88:.3', { bpm: 260, voice: 'glass', vol: 0.12 }); sound.tune('60:.5 64:.5 67:1.5', { bpm: 190, voice: 'brass', vol: 0.06 }) }]],
      play(t) {
        const k = ramp(t, 0.6, 6.2) * (1 - ramp(t, 9.2, 12.3)); ride(k); cabins.forEach((c, i) => (c.rotation.z = 0.05 * Math.sin(t * 3 + i) * hold(t, 0.8, 1.4, 5.8, 6.6)))
        const m = Math.min(7, Math.floor(ramp(t, 0.6, 6.2) * 7.02)), up = cabins[0].position
        counts.forEach((c, i) => { c.visible = t > 0.4 && t < 7.7 && i === m }); meter.position.set(up.x + 0.1, up.y + 0.42, up.z + 0.15); meter.scale.setScalar(0.92 + 0.1 * pop(part(t, 6.1, 6.5)))
        guests.forEach((g) => (g.visible = t < 6.5 || t > 12.2))
        // Out on the terrace, with the first cup of coffee.
        diners.forEach(({ d, arm, y }, i) => { show(d, pop(part(t, 6.6 + i * 0.25, 7 + i * 0.25)) * (1 - ramp(t, 9.5, 9.9)), 0.8); d.position.y = y + 0.05 * hop(t, 8 + i * 0.1, 8.4 + i * 0.1); d.rotation.y = aim + Math.PI + 0.2 * (1 - i); arm.rotation.x = -1.3 - 1.2 * hold(t, 7.8, 8.1, 8.8, 9.2) })
      },
      focus: 0.17, look: [4.75, 3.1, 14.9], photo: 8.3,
    })
    // The path up from the town, with the stairs of the sherpas.
    const stairs: P2[] = [[6, 14.6], [5.55, 14.05], [5.45, 14.45], [5.05, 13.95], [4.95, 14.35], [4.6, 13.9], [4.3, 14.05], [3.95, 13.85], [3.75, 14.0]]
    way(kit, root, height, '#cfc4ac', stairs, 0.07, { over: 0.02, calm: 1 })
    const steps = new T.CatmullRomCurve3(stairs.map(([x, z]) => V(x, 0, z))); for (let i = 0; i < 40; i++) { const p = steps.getPointAt(0.12 + (i / 40) * 0.8), d = steps.getTangentAt(0.12 + (i / 40) * 0.8), s = kit.box(root, i % 2 ? '#dcd3c0' : '#b3aa98', 0.12, 0.05, 0.05, p.x, height(p.x, p.z) + 0.03, p.z); s.rotation.y = Math.atan2(d.x, d.z) }
    const crag = on(until([3.5, 13.5], [6, 13.4], 2.05)), plank = kit.live(root, crag.x - 0.1, crag.y + 0.04, crag.z), POINT = 0.62; plank.rotation.y = -0.35 // out over the town
    kit.box(plank, '#7d858d', 1.35, 0.035, 0.2, 0.3, 0, 0); for (const s of [-1, 1]) { kit.box(plank, '#aeb6bc', 1.15, 0.018, 0.012, 0.4, 0.17, s * 0.1); for (const x of [-0.1, 0.25, 0.6, 0.95]) kit.box(plank, '#aeb6bc', 0.014, 0.15, 0.014, x, 0.03, s * 0.1) } kit.box(plank, '#aeb6bc', 0.012, 0.018, 0.2, 0.97, 0.17, 0); kit.rod(plank, '#5f676f', [-0.05, -0.45, 0], [0.55, 0.0, 0], 0.025)
    const queue = [['#e2453a', '#e0b04a'], ['#2fa39a', '#2b2024'], ['#ffd24a', '#8c5a34']].map(([c, hair]) => { const d = doll(kit, plank, c, { hair }); return { d, arms: [-1, 1].map((s) => limb(kit, d, c, s)) } }), blink = kit.live(plank)
    kit.ball(blink, kit.lit('#ffffff'), 0.06); kit.halo(blink, '#ffffff', 1.6, 0, 0, 0, { always: true, strength: 0.8 })
    const poses = [2, 5, 8] // when each of them is at the end of the plank
    secret('selfie', plank, {
      seconds: 10.5,
      idle(t) { queue[0].arms.forEach((a, i) => (a.rotation.x = -2.5 + 0.4 * Math.sin(t * 3 + i))) },
      cues: poses.flatMap((s, i): Cue[] => [[s - 1.2, () => sound.tune('60:.3 62:.3 64:.3 65:.3', { bpm: 240, voice: 'wood', vol: 0.1 })], [s + 0.55, () => { sound.note(96, { voice: 'glass', vol: 0.12, dur: 0.1 }); sound.hiss({ from: 3000, to: 1500, dur: 0.1, vol: 0.12 }) }], [s + 0.9, () => sound.tune(['72:.4 76', '64:.5 60', '79:.4 84'][i], { bpm: 240, vol: 0.1 })]]),
      play(t) {
        queue.forEach(({ d, arms }, i) => {
          const s = poses[i], there = hold(t, s - 0.4, s - 0.1, s + 0.9, s + 1.1), leg = (a: number, b: number) => ramp(t, a, b), out = i ? leg(s - 1.3, s - 0.4) : 1, home = leg(s + 1, s + 1.7)
          // The next one waits on the rock, and whoever has been comes back past the queue and joins the end of it. At last the hero wants another go.
          const wait: P2 = i === 1 ? [-0.5, 0] : [-0.8, 0], aside: P2 = i === 1 ? [-0.5, 0.38] : i ? [-0.8, 0] : [-0.82, 0.38], again = i ? 0 : leg(9.7, 10.4), up = i === 1 ? leg(7.8, 8.4) : 0
          let x = lerp(lerp(wait[0], 0.86, out), aside[0], home), z = lerp(lerp(wait[1], 0, out), aside[1], ramp(home, 0.6, 0.85)); if (i === 1) { x = lerp(x, -0.5, up); z = lerp(z, 0, up) } if (i > 1) z -= 0.34 * hold(home, 0.5, 0.72, 0.86, 1); if (!i) { x = lerp(x, 0.86, again); z *= 1 - ramp(again, 0.22, 0.4) }
          const walks = Math.max(hold(out, 0.02, 0.1, 0.9, 1), hold(home, 0.02, 0.1, 0.9, 1), hold(again, 0.02, 0.1, 0.9, 1)), p = plank.localToWorld(V(x, 0, z)), rock = height(p.x, p.z) - plank.position.y
          show(d, 1, POINT * 1.25); d.position.set(x, lerp(Math.max(0, rock) + 0.01, 0.035, ramp(x, -0.42, -0.3)) + 0.03 * Math.abs(Math.sin(t * 13)) * walks, z)
          const back = Math.max(hold(home, 0.02, 0.15, 0.95, 1), 0); d.rotation.y = Math.PI / 2 - Math.PI * back + (1 - back) * (i ? 0 : -1.6 * (1 - leg(0, 0.4)) - 1.6 * leg(10.2, 10.5)) - 1.9 * there; d.rotation.x = d.rotation.z = 0
          // One is a hero, one would like to go home, and one does a handstand.
          if (i === 0) arms.forEach((a, n) => { a.rotation.x = 0; a.rotation.z = (n ? 2.2 : -2.2) * Math.max(there, 1 - ramp(t, 0, 0.3), ramp(t, 10.3, 10.5)) })
          if (i === 1) { d.rotation.z = 0.08 * Math.sin(t * 45) * there; d.scale.y *= 1 - 0.3 * there; arms.forEach((a, n) => { a.rotation.x = -1.2 * there; a.rotation.z = (n ? 1 : -1) * 0.8 * there }) }
          if (i === 2) { d.rotation.x = Math.PI * there; d.position.y += 0.4 * there; arms.forEach((a) => (a.rotation.x = -3 * there)) }
        })
        const f = Math.max(...poses.map((s) => hold(t, s + 0.5, s + 0.56, s + 0.6, s + 0.8))); show(blink, f); blink.position.set(0.3, 0.35, 0.14)
      },
      focus: 0.1, look: [0.4, 0.3, 0], walk: [[0, 188, 22]], photo: 2.4,
    })

    // ---------- the church that was a carriage ----------
    const nave = makeChapel(kit, yard); nave.position.set(-0.47, 0.02, -0.03); for (const x of [-0.55, -0.39]) kit.box(yard, '#5b4b42', 0.025, 0.035, 1.75, x, 0, -0.03); kit.box(yard, '#8d8578', 0.36, 0.02, 1.85, -0.47, 0, -0.03)
    const service = kit.live(yard, -0.05, 0, 0.12), vicar = doll(kit, service, '#f7f3e8', { skirt: '#f7f3e8', hair: '#8b8794' }), bless = [-1, 1].map((s) => limb(kit, vicar, '#f7f3e8', s)), flock = ['#e2453a', '#2f7fc0', '#e9b23b', '#7a5aa0'].map((c, i) => { const d = doll(kit, service, c, { hair: ['#e0b04a', '#6d4630', '#2b2024', '#e8e4dc'][i] }); kit.box(d, ['#5b6b4f', '#8c5a34', '#c86f8f', '#3a4660'][i], 0.07, 0.15, 0.17, 0.15, 0.01, 0); return d })
    kit.box(vicar, '#5b9a63', 0.05, 0.22, 0.02, 0, 0.12, 0.1)
    const notes = Array.from({ length: 6 }, (_, i) => { const n = kit.live(service), c = kit.lit(['#ffd24a', '#ff8fb0', '#8fd3f0'][i % 3]); kit.ball(n, c, 0.05, 0, 0, 0, 0.04); kit.box(n, c, 0.016, 0.17, 0.016, 0.043, 0.01, 0); kit.box(n, c, 0.07, 0.03, 0.016, 0.075, 0.15, 0); return n })
    const hymn = '67:1 72:1 72:.5 74:.5 76:1 74:1 72:1 77:1 76:1 74:1.5 72:2'
    secret('chapel', nave, {
      seconds: 10,
      idle(t) { nave.rotation.z = 0.02 * Math.sin(t * 2.4) * Math.max(0, Math.sin(t * 0.5)) },
      cues: [...[0.2, 0.8, 1.4].map((s): Cue => [s, () => sound.note(79, { dur: 1, vol: 0.14 })]), [3.2, () => sound.tune('84:.3 84:.6', { bpm: 200, voice: 'glass', vol: 0.12 })], [3.9, () => { sound.tune(hymn, { bpm: 150, voice: 'brass', vol: 0.09 }); sound.tune('60:2 57:1.5 60:2 65:2 67:2 60:2', { bpm: 150, voice: 'wood', vol: 0.09 }) }]],
      play(t) {
        const sing = hold(t, 3.9, 4.3, 8.3, 8.8); nave.rotation.z = 0.045 * Math.sin(t * 7.85) * sing; nave.position.y = 0.02 + 0.02 * Math.abs(Math.sin(t * 7.85)) * sing
        // The vicar stands on the step and calls "all aboard", and everybody gets in with their luggage.
        show(vicar, hold(t, 0.1, 0.5, 9.3, 9.8), 0.95); vicar.position.set(-0.74, 0, 0.86); vicar.rotation.y = -0.7; bless.forEach((a, i) => (a.rotation.x = -2.4 * hold(t, 0.6 + i * 0.1, 1, 3.4, 3.8) - (1.6 + 0.5 * Math.sin(t * 7.85 + i * 2)) * sing))
        flock.forEach((d, i) => { const k = part(t, 0.4 + i * 0.5, 2 + i * 0.5), q = part(t, 8.6 + i * 0.12, 9.6 + i * 0.12); show(d, t > 0 ? Math.max(hold(k, 0, 0.12, 0.88, 1), 0) + hold(q, 0, 0.15, 0.85, 1) : 0, 0.95); const s = k < 1 ? k : 1 - q; d.position.set(lerp(-0.82, -0.5, ramp(s, 0.72, 1)), 0.09 * ramp(s, 0.8, 0.95) + 0.04 * Math.abs(Math.sin(t * 11 + i)), lerp(-1.3, 0.56, ramp(s, 0, 0.8))); d.rotation.y = k < 1 ? lerp(0, Math.PI / 2, ramp(s, 0.65, 0.85)) : lerp(Math.PI, Math.PI * 1.5, ramp(s, 0.65, 0.85)) })
        notes.forEach((n, i) => { const k = ((t - 4.1 - i * 0.62) / 2.4) % 1, live = t > 4.1 + i * 0.62 && t < 8.7; show(n, live ? hold(k, 0, 0.15, 0.7, 1) : 0, 2); n.position.set(-0.42 + 0.25 * Math.sin(k * 7 + i), 0.5 + k * 0.95, -0.55 + i * 0.17); n.rotation.y = -lie })
      },
      focus: 0.11, look: [-0.55, 0.8, 0.15], walk: [[0, 16, 42]], photo: 5.8,
    })

    // ---------- the tailor ----------
    const shop = kit.live(root, 9.14, G, 14.78); shop.rotation.y = -0.1; kit.house(shop, '#4f8f8a', 0, 0, { w: 0.58, d: 0.52, h: 0.62, floors: 2, roof: '#5a4a4a', chimney: false }); kit.box(shop, '#9c5a48', 0.1, 0.28, 0.1, 0.13, 0.8, -0.1)
    kit.sign(shop, 'Skredder', 0.1, 0.05, 0.31, 0.285, { bg: '#fff6df', ink: '#7a2f28' });
    const heen = doll(kit, shop, '#e8e2d2', { hair: '#e8e4dc', trousers: '#5a4632' }), paws = [-1, 1].map((s) => limb(kit, heen, '#e8e2d2', s)); kit.box(heen, '#6b4a35', 0.15, 0.13, 0.03, 0, 0.17, 0.075); kit.rod(heen, '#ffd24a', [-0.06, 0.34, 0.08], [-0.05, 0.16, 0.1], 0.012); kit.rod(heen, '#ffd24a', [0.06, 0.34, 0.08], [0.05, 0.2, 0.1], 0.012)
    kit.rod(paws[1], '#cfd6da', [0.02, -0.19, -0.05], [0.02, -0.19, 0.26], 0.012); kit.ball(paws[1], '#cfd6da', 0.025, 0.02, -0.19, -0.07, 0.012) // a needle for an ice axe
    const tape = kit.live(shop); kit.box(tape, '#ffd24a', 0.045, 1, 0.012); for (let i = 1; i < 10; i++) kit.box(tape, '#7a2f28', i % 5 ? 0.02 : 0.045, 0.012, 0.016, 0, i / 10, 0)
    const tally = kit.live(shop), climbs = ['231', '232', '233'].map((n) => { const s = kit.live(tally); kit.sign(s, n, 0.3, 0, 0, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 96px system-ui, sans-serif' }); return s })
    const laps = [0.4, 2.7, 5] // three trips to the top of his own roof
    secret('tailor', shop, {
      seconds: 9.8,
      cues: [...laps.flatMap((s, n): Cue[] => [...Array.from({ length: 5 }, (_, i): Cue => [s + 0.2 + i * 0.26, () => sound.note(57 + i * 2 + n, { voice: 'wood', vol: 0.12, dur: 0.12 })]), [s + 1.65, () => { sound.tune(n < 2 ? '76:.4 79' : '72:.5 76:.5 79:.5 84:1.5', { bpm: 240, voice: 'glass', vol: 0.12 }); if (n > 1) sparks.burst(shop.localToWorld(V(0.13, 1.6, -0.1)), { n: 22, colors: ['#ffd24a', '#e2453a', '#8fd3f0'] }) }]]), ...[2.35, 4.65].map((s): Cue => [s, () => sound.glide(900, 300, { dur: 0.35, vol: 0.08 })])],
      play(t) {
        // Up the front wall and the roof, hand over hand; then down again on the tape.
        const n = t < laps[1] ? 0 : t < laps[2] ? 1 : 2, s = laps[n], k = ramp(t, s, s + 1.5) - (n < 2 ? ramp(t, s + 1.9, s + 2.25) : ramp(t, 9, 9.4)), wall = part(k, 0, 0.62), roof = part(k, 0.62, 1)
        const x = lerp(-0.02, 0.13, roof), y = lerp(0, 0.64, wall) + 0.46 * roof, z = lerp(0.41, -0.1, roof)
        heen.position.set(x, y + 0.02, z); const rest = Math.max(1 - ramp(k, 0, 0.1), ramp(k, 0.92, 1)); heen.rotation.y = Math.PI * (1 - rest); heen.rotation.x = 0
        paws.forEach((a, i) => (a.rotation.x = -(2.5 + 0.6 * Math.sin(t * 14 + i * Math.PI)) * (1 - rest) - (i ? 2.7 : 0.4) * ramp(k, 0.95, 1)))
        heen.position.y += 0.06 * Math.abs(Math.sin(t * 8)) * hold(t, 6.6, 6.8, 8.6, 9)
        tape.visible = k > 0.05; tape.position.set(-0.1, 0.02, 0.33); tape.scale.y = Math.max(0.01, y)
        climbs.forEach((c, i) => { show(c, pop(part(t, laps[i] + 1.6, laps[i] + 1.9)) * (i < 2 ? 1 - ramp(t, laps[i + 1] + 1.4, laps[i + 1] + 1.6) : 1 - ramp(t, 9, 9.4)), i > 1 ? 1.25 : 1) }); tally.position.set(-0.32, 1.3, 0.1)
      },
      focus: 0.11, look: [0, 1.2, 0.1], photo: 7.4,
    })

    // ---------- the climbing hall ----------
    secret('belay', tower, {
      seconds: 14.8,
      idle(t) { pose(0, 0.13 * hold(t % 7, 3, 3.8, 5, 5.8)) }, // the front is not quite shut
      cues: [[0.1, () => sound.glide(140, 260, { dur: 0.9, type: 'triangle', vol: 0.08 })], ...Array.from({ length: 6 }, (_, i): Cue => [1.7 + i * 0.6, () => sound.note(60 + [0, 2, 4, 5, 7, 9][i], { voice: 'wood', vol: 0.13, dur: 0.12 })]), [5.6, () => sound.glide(900, 260, { dur: 0.3, vol: 0.1 })], [5.8, () => sound.tune('45:.4 48:.4', { bpm: 260, voice: 'brass', vol: 0.09 })], ...Array.from({ length: 4 }, (_, i): Cue => [7.5 + i * 0.55, () => sound.note(65 + [0, 2, 4, 6][i], { voice: 'wood', vol: 0.13, dur: 0.12 })]), [9.7, () => sound.tune('72:.4 76:.4 79:.4 84:1', { bpm: 240, voice: 'glass', vol: 0.12 })], [11.3, () => sound.glide(520, 170, { dur: 2.4, type: 'triangle', vol: 0.07 })], [13.8, () => sound.glide(260, 130, { dur: 0.8, type: 'triangle', vol: 0.08 })]],
      play(t) { pose(Math.max(0, t - 0.6), hold(t, 0.1, 1.1, 13.7, 14.7)) },
      focus: 0.06, look: [0.13, 0.62, 0], walk: [[0, 2, 14]], photo: 6.3,
    })

    // ---------- salmon ----------
    const bank = at(62.5405, 7.7036), pool = kit.live(root, bank[0], height(...bank) + 0.06, bank[1]), along = new T.CatmullRomCurve3(river.map(([x, z]) => V(x, 0, z)))
    let flow = V(0, 0, 1); { let best = 9; for (let i = 0; i <= 600; i++) { const p = along.getPointAt(i / 600), d = Math.hypot(p.x - bank[0], p.z - bank[1]); if (d < best) { best = d; pool.position.set(p.x, height(p.x, p.z) + 0.04, p.z); flow = along.getTangentAt(i / 600) } } }
    pool.rotation.y = Math.atan2(-flow.z, flow.x) // +x is downstream, towards the fjord
    kit.disk(pool, fresh, 0.5, 0.025, 0, -0.01, 0, 0.5, 20)
    const tank = lorry(kit, pool, '#f4f1ea', true); tank.position.set(-0.35, 0.03, 0.78); tank.scale.setScalar(1.25)
    kit.tube(pool, '#4f8f8a', [[-0.55, 0.27, 0.7], [-0.45, 0.36, 0.55], [-0.28, 0.33, 0.42]], 0.035)
    const keeper = doll(kit, pool, '#ff8f3a', { trousers: '#3b4a3a', hat: '#3b4a3a' }), wave = limb(kit, keeper, '#ff8f3a', 1); keeper.position.set(0.3, 0.02, 0.68); keeper.scale.setScalar(0.95); kit.box(keeper, '#f4f1ea', 0.13, 0.17, 0.015, -0.05, 0.2, 0.13)
    const fish = (p: T.Object3D, size: number, c: string) => { const g = kit.live(p); g.scale.setScalar(size); kit.ball(g, c, 0.2, 0, 0, 0, 0.07, 0.045); kit.ball(g, '#f7f8f8', 0.17, 0, -0.022, 0, 0.055, 0.042); kit.cut(g, c, [[-0.16, 0], [-0.29, 0.09], [-0.25, 0], [-0.29, -0.09]], 0.02); kit.ball(g, '#241d2b', 0.013, 0.14, 0.02, 0.036); kit.ball(g, '#241d2b', 0.013, 0.14, 0.02, -0.036); return g }
    const fry = Array.from({ length: 10 }, () => fish(pool, 0.42, '#7fa3b5')), big = Array.from({ length: 3 }, (_, i) => fish(pool, 1.05 + i * 0.12, '#6f8a9a')), leaps = [6, 6.9, 7.8]
    secret('salmon', pool, {
      seconds: 10,
      idle(t) { const k = part(t % 7, 0, 0.9); show(big[0], hold(k, 0, 0.05, 0.92, 1), 0.85); big[0].position.set(lerp(0.4, -0.35, k), 0.5 * hop(k, 0, 1) - 0.06, -0.1); big[0].rotation.set(0, Math.PI, lerp(0.9, -0.9, k)) },
      cues: [[0.3, () => sound.hiss({ from: 900, to: 1600, dur: 2.8, vol: 0.13 })], ...fry.map((_, i): Cue => [0.9 + i * 0.27, () => sound.note(84 + (i % 4) * 2, { voice: 'glass', vol: 0.07, dur: 0.1 })]), [4.6, () => sound.tune('67:1 64:1', { bpm: 130, vol: 0.06 })], ...leaps.flatMap((s, i): Cue[] => [[s, () => { sound.glide(300, 800 + i * 150, { dur: 0.4, vol: 0.09 }); sparks.burst(pool.localToWorld(V(0.5, 0.05, 0)), { n: 10, colors: ['#ffffff', '#a9ddec'], up: 1.2, speed: 0.6 }) }], [s + 0.85, () => { sound.hiss({ from: 1700, to: 350, dur: 0.4, vol: 0.15 }); sparks.burst(pool.localToWorld(V(-0.45, 0.05, 0)), { n: 16, colors: ['#ffffff', '#a9ddec'], up: 1.4, speed: 0.8 }) }]]), [8.9, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      play(t) {
        fry.forEach((f, i) => { const s = 0.6 + i * 0.27, k = part(t, s, s + 0.6), swim = part(t, s + 0.6, s + 2.6); show(f, k > 0 && swim < 1 ? Math.min(1, k * 6) * (1 - ramp(swim, 0.8, 1)) : 0, 0.5); f.position.set(lerp(-0.26, 0.02, k) + 1.15 * swim ** 1.4, swim > 0 ? 0.035 : lerp(0.32, 0.03, k) + 0.12 * hop(k, 0, 1), lerp(0.4, 0.03, k) + 0.1 * Math.sin(swim * 9 + i) - 0.05 * (i % 3) * swim); f.rotation.set(0, swim > 0 ? 0.3 * Math.sin(t * 16 + i) : 0.8, swim > 0 ? 0 : lerp(0.5, -0.9, k)) })
        // Years later they are back, and a good deal bigger.
        big.forEach((f, i) => { const k = part(t, leaps[i], leaps[i] + 0.9); show(f, hold(k, 0, 0.05, 0.93, 1), 1.05 + i * 0.12); f.position.set(lerp(0.55, -0.5, k), (0.75 + i * 0.12) * hop(k, 0, 1) - 0.06, -0.12 + i * 0.1); f.rotation.set(0, Math.PI, lerp(1, -1, k)) })
        wave.rotation.x = -2.6 * hold(t, 5.8, 6.1, 9, 9.5) + 0.4 * Math.sin(t * 13) * hold(t, 5.8, 6.1, 9, 9.5); keeper.position.y = 0.02 + 0.07 * Math.abs(Math.sin(t * 8)) * hold(t, 6.9, 7.1, 9, 9.4); keeper.rotation.y = 3 + 0.35 * Math.sin(t * 1.1) * +(t > 0)
      },
      focus: 0.1, look: [0, 0.3, 0.2], photo: 7.3,
    })

    // ---------- the train ----------
    const train = kit.live(root), cars = [carriage(kit, train, 1), carriage(kit, train), carriage(kit, train, -1)], stop = 0.95, wallside = nearest(-8.4, -2.4), LEN = 0.86
    const run = (s: number) => cars.forEach((c, i) => { roll(c, s + i * LEN); c.visible = s + i * LEN < long - 0.6 })
    const film = kit.live(root), gaze = kit.live(root), hero = doll(kit, film, '#23212c', { hair: '#3a2a22' }), rival = doll(kit, film, '#6d7580', { hair: '#c9c4bc' }), fists = [hero, rival].map((d, i) => [-1, 1].map((s) => limb(kit, d, i ? '#6d7580' : '#23212c', s))), guard = doll(kit, film, '#24406b', { hat: '#c62f35' }), ask = limb(kit, guard, '#24406b', 1), tickets = [hero, rival].map((d) => { const k = kit.live(d, 0.12, 0.34, 0.2); kit.box(k, '#ffd24a', 0.12, 0.08, 0.012); return k })
    const crew = kit.live(film), set = on(stage), boss = doll(kit, crew, '#c8372d', { hat: '#2b2a33' }), clap = kit.live(crew), jaw = kit.live(clap, -0.13, 0.17, 0); boss.position.set(0.32, 0, 0.05)
    crew.position.copy(set); kit.box(crew, '#2b2a33', 0.12, 0.14, 0.24, 0, 0.38, 0); kit.disk(crew, '#2b2a33', 0.07, 0.03, 0, 0.5, -0.04, 0.07, 12); kit.disk(crew, '#4a4a55', 0.05, 0.08, 0, 0.45, -0.12).rotation.x = -Math.PI / 2; for (const a of [0.4, 2.5, 4.6]) kit.rod(crew, '#4a4a55', [0, 0.38, 0], [Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16], 0.014)
    clap.position.set(0, 0.72, 0); kit.box(clap, '#2b2a33', 0.28, 0.17, 0.02); kit.box(clap, '#f7f3e8', 0.22, 0.02, 0.025, 0, 0.05, 0); kit.box(clap, '#f7f3e8', 0.22, 0.02, 0.025, 0, 0.1, 0); kit.box(jaw, '#2b2a33', 0.28, 0.04, 0.02, 0.14, 0, 0); for (const x of [0.05, 0.14, 0.23]) kit.box(jaw, '#f7f3e8', 0.04, 0.042, 0.025, x, 0, 0)
    act('railway', train, {
      seconds: 12,
      // Everyday life: down the valley, a pause at the platform, and out again.
      idle(t) { const c = t % 75, k = c < 30 ? 1 - ramp(c, 0, 30) : c < 38 ? 0 : ramp(c, 38, 70); run(stop + (long - 0.5 - stop) * k) },
      cues: [[0.4, () => { sound.note(90, { voice: 'wood', vol: 0.2, dur: 0.08 }) }], [0.7, () => sound.tune('43:.5 43:.5 46:.5 43:.5 49:.5 43:.5 46:.5 41:.5 43:.5 43:.5 46:.5 43:.5 49:.5 50:.5', { bpm: 230, voice: 'brass', vol: 0.09 })], ...[1.7, 2.6, 3.5, 4.4].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 200, dur: 0.12, vol: 0.2 })]), [5.4, () => sound.tune('84:.4 84:.8', { bpm: 200, voice: 'glass', vol: 0.14 })], [6.9, () => sound.tune('60:.5 59:.5 57:1', { bpm: 170, voice: 'wood', vol: 0.12 })], [8.2, () => sound.tune('79:.4 84:1', { bpm: 220, vol: 0.12 })], [9.4, () => sound.tune('67:.5 72:.5 76', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      play(t) {
        if (t <= 0) run(stop); else run(lerp(wallside + 2.3, wallside - 2.9, part(t, 0, 12)))
        film.visible = t > 0; gaze.position.copy(rail(lerp(wallside + 2.6, wallside - 1.6, ramp(t, 0, 12)))).add(V(0.45, 0.4, 0))
        const roof = (s: number, off = 0) => rail(lerp(wallside + 2.3, wallside - 2.9, part(t, 0, 12)) + s, off).add(V(0, 0.352, 0)), gone = 1 - ramp(t, 11, 11.5), fight = hold(t, 0.8, 1.2, 5.3, 5.6), ahead = roof(-0.5).sub(roof(0.5)).normalize()
        const near = 0.62 + 0.2 * Math.sin(t * 3.5) * fight + 0.1 * (1 - fight)
        ;[hero, rival].forEach((d, i) => { const side = i ? -1 : 1, p = roof(LEN - side * near * 0.36); show(d, t > 0 ? gone : 0, 0.8); d.position.copy(p); d.position.y += 0.1 * hop((t * 1.1 + i * 0.5) % 1, 0, 0.5) * fight; turnTo(d, -ahead.x * side, -ahead.z * side); d.rotation.y += (i ? 1 : -1) * -0.9 * hold(t, 5.6, 6, 11, 12); d.rotation.x = -0.3 * Math.sin(t * 7 + i * 3) * fight; fists[i].forEach((a, n) => (a.rotation.x = -1.5 - 0.9 * Math.sin(t * 14 + n * Math.PI + i) * fight + (n ? 0 : 1.3) * (1 - fight))); show(tickets[i], pop(part(t, 7.2 + i * 0.5, 7.5 + i * 0.5)) * gone) })
        // The conductor has seen a good deal, and has one question.
        const pg = roof(LEN + 0.04, 0.02), up = pop(part(t, 5.3, 5.7)) * (1 - ramp(t, 10.3, 10.7)); show(guard, up, 0.85); guard.position.copy(pg).add(V(0, -0.02, 0)); guard.rotation.y = Math.atan2(-ahead.z, ahead.x) + 0.5 * Math.sin(t * 2.4); ask.rotation.x = -1.5 + 0.25 * Math.sin(t * 9) * hold(t, 5.8, 6, 7.4, 7.8)
        show(crew, t > 0 ? gone : 0, 1.05); const m = roof(LEN); crew.rotation.y = Math.atan2(-(m.x - set.x), -(m.z - set.z)); boss.rotation.y = Math.PI + 0.2 * Math.sin(t * 5); boss.position.y = 0.06 * Math.abs(Math.sin(t * 9)) * hold(t, 8.6, 9, 10.4, 10.8); show(clap, hold(t, 0.05, 0.2, 1, 1.3), 1.3); jaw.rotation.z = 0.6 * (1 - ramp(t, 0.3, 0.42))
      },
      focus: 0.11, look: gaze, photo: 7.9,
    })

    // ---------- the gold ----------
    const gold = kit.live(root), hut = kit.group(gold, halt[0] - 0.12, height(...halt) - 0.02, halt[1] - 0.05); kit.house(hut, '#b9813f', 0, 0, { w: 0.36, d: 0.55, h: 0.27, turn: 0.15, roof: '#4e4a4c' }); const plate = kit.sign(hut, 'Romsdalshorn', 0.085, 0.02, 0.34, 0.4, { bg: '#24557c', ink: '#ffffff', font: '700 84px system-ui, sans-serif' }); plate.rotation.y = 0.15
    const crate = (p: T.Object3D) => { const c = kit.live(p); kit.box(c, '#b98a54', 0.17, 0.12, 0.13); kit.box(c, '#6b4a35', 0.175, 0.025, 0.135, 0, 0.03, 0); kit.box(c, '#e2b04a', 0.05, 0.05, 0.14, 0, 0.055, 0); return c }
    const left = crate(hut); left.position.set(0.3, 0.02, 0.32); left.rotation.y = 0.4
    const hideout = nearest(-7.9, 0.45), old = kit.live(gold), engine = steamer(kit, old), vans = [boxcar(kit, old), boxcar(kit, old)], trucks = ['#5c6b52', '#6b5a48'].map((c) => lorry(kit, gold, c)), men = ['#5c6b52', '#5c6b52', '#4b5563', '#6b5a48', '#5c6b52'].map((c, i) => doll(kit, gold, c, { hat: i % 2 ? '#4a5442' : undefined, hair: '#6d4630' })), hands = men.map((m, i) => limb(kit, m, ['#5c6b52', '#5c6b52', '#4b5563', '#6b5a48', '#5c6b52'][i], i % 2 ? 1 : -1)), boxes = Array.from({ length: 8 }, () => crate(gold)), coin = kit.live(gold), plane = kit.live(gold), branches: T.Object3D[] = []
    kit.disk(coin, kit.lit('#ffd24a'), 0.07, 0.015, 0, -0.007, 0, 0.07, 14).rotation.x = Math.PI / 2; kit.halo(coin, '#ffd24a', 0.7, 0, 0, 0, { always: true, strength: 0.5 })
    kit.ball(plane, '#4a4f58', 0.42, 0, 0, 0, 0.07, 0.07); kit.box(plane, '#4a4f58', 0.2, 0.02, 1.1, 0.08, 0, 0); kit.box(plane, '#4a4f58', 0.1, 0.02, 0.36, -0.37, 0.02, 0); kit.box(plane, '#4a4f58', 0.1, 0.13, 0.02, -0.37, 0.02, 0)
    for (let i = 0; i < 5; i++) { const p = rail(hideout - 0.85 + i * 0.4, i % 2 ? 0.2 : -0.22); const b = kit.live(gold, p.x, p.y - 0.05, p.z); kit.spruce(b, 0, 0, 0.62); branches.push(b) }
    const there = main.near([rail(hideout).x, rail(hideout).z]), DOOR = 0.34 // the doors of the two wagons, before and after the middle
    const usual = () => { autos.visible = train.visible = true }
    secret('gold', gold, { // solo: a story from the war, and it needs the railway for itself
      seconds: 12, solo: true, idle: usual,
      cues: [...Array.from({ length: 6 }, (_, i): Cue => [0.3 + i * 0.35, () => sound.hiss({ from: 700, to: 250, dur: 0.18, vol: 0.12 })]), [2.5, () => sound.hiss({ from: 2500, to: 600, dur: 0.9, vol: 0.12 })], [3.1, () => sound.glide(85, 95, { dur: 2.6, type: 'sawtooth', vol: 0.05 })], ...boxes.map((_, i): Cue => [6.2 + i * 0.32, () => sound.note(45 + (i % 3) * 2, { voice: 'wood', vol: 0.15, dur: 0.15 })]), [9.1, () => sound.glide(70, 120, { dur: 2, type: 'sawtooth', vol: 0.05 })], [10, () => sound.tune('91:.3 96:.3 91:.3 96', { bpm: 260, voice: 'glass', vol: 0.1 })]],
      play(t, dt) {
        const inn = hideout - DOOR + 4.2 * (1 - ramp(t, 0, 2.5)) - 5.5 * part(t, 9.9, 12) ** 1.6, out = 1 - ramp(t, 11.6, 11.95)
        if (dt) autos.visible = train.visible = t <= 0 // no other trains today, and no cars from another century
        old.visible = t > 0; roll(engine, inn - 0.72); vans.forEach((v, i) => roll(v, inn + i * 0.68)); for (const o of [engine, ...vans]) o.scale.setScalar(Math.max(0.01, out))
        if (dt && t < 2.4 && Math.random() < 0.35) sparks.burst(engine.position.clone().add(V(0, 0.45, 0)), { n: 1, colors: ['#e9e6df', '#cfcac2'], up: 0.8, speed: 0.2, gravity: -0.3, size: 0.09, life: 1.3 })
        // A plane comes over. Branches on the train, and nobody moves.
        const still = hold(t, 2.8, 3.1, 5.4, 5.8); branches.forEach((b) => show(b, still)); plane.visible = t > 2.9 && t < 5.9; plane.position.set(lerp(3, -14, part(t, 2.9, 5.9)), 3.1, halt[1] + lerp(3, -2.5, part(t, 2.9, 5.9))); plane.rotation.y = Math.PI - 0.31
        men.forEach((m, i) => { const s = [-0.56, -0.1, 0.1, 0.56, 1.0][i], p = main.spot(there + s, i === 4 ? 0.02 : -0.07), n = main.spot(there + s + 0.1, i === 4 ? 0.02 : -0.07), work = hold(t, 6.3, 6.5, 9, 9.3), turn = i % 2 ? -1 : 1; show(m, t > 0 ? hold(t, 2.4 + i * 0.05, 2.7 + i * 0.05, 11, 11.5) : 0, 0.92 * (1 - 0.35 * still)); m.position.copy(p); turnTo(m, (n.x - p.x) * turn, (n.z - p.z) * turn); m.rotation.y += 0.7 * Math.sin(t * 6 + i) * work * +(i < 4); hands[i].rotation.x = -1.35 * work + 0.2 * Math.sin(t * 9 + i) * work })
        trucks.forEach((l, i) => { const s = there + (i ? DOOR : -DOOR), inn = 1 - ramp(t, 5.3 + i * 0.1, 6.2 + i * 0.1), go = part(t, 9.4 + (i ? 0.25 : 0), 12) ** 1.6; show(l, t > 0 ? hold(t, 5.2, 5.4, 11.7, 11.95) : 0, 0.95); main.put(l, s + 4 * inn - 5 * go, -1, 0.27 - 0.17 * Math.max(inn, ramp(go, 0, 0.2)), 0.005) })
        // Hand to hand, from the wagons to the lorries.
        boxes.forEach((b, i) => { const s = 6.4 + i * 0.27, k = part(t, s, s + 0.8), a = rail(hideout + (i % 2 ? DOOR : -DOOR), 0.13), l = trucks[i % 2], q = l.localToWorld(V(-0.13 + 0.12 * Math.floor(i / 4), 0.1 + 0.1 * (Math.floor(i / 2) % 2), 0)), c = V(lerp(a.x, q.x, k), lerp(a.y + 0.12, q.y, k) + 0.14 * hop(k, 0, 1), lerp(a.z, q.z, k)); b.visible = t > s && t < 11.8; b.position.copy(c); b.rotation.y = l.rotation.y; b.scale.setScalar(0.8) })
        show(coin, pop(part(t, 9.6, 9.9)) * out, 1.4); coin.position.copy(main.spot(there - 0.1, 0.05, 0.13 + 0.2 * hop(t, 9.6, 10.1))); coin.rotation.y = t * 5
        left.visible = t <= 0 || t > 11.6
      },
      focus: 0.12, look: main.spot(there - 0.2, 0, 0.35).toArray(), walk: [[0, 48, 36]], photo: 7.6,
    })

    peaks(world, height, inner, front)
  },
})
