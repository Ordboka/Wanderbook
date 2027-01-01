import { sketch } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { map } from '@/engine/geo'
import { R, VILLAGE, height, mountains } from './land'
import * as mr from '../parts'
import { face, show } from '../parts'
import place from './location'
import { villa, type VillaLook } from './villa'
import { alnes, church, giske, pharmacy } from './extras'

type Cue = [number, () => void]

export default defineScene(place, {
  // Seen from the sea in the north-west, as the ships see it: the town in front, the fjords and the Alps behind it.
  // The scene is built that way round too, with south-south-east (150 degrees) at -z.
  view: { yaw: -7, pitch: 38, distance: 38, target: [-1.4, 0.6, 0.9], portrait: { yaw: -8, pitch: 46, distance: 45, target: [0, 0, -2] } },
  outside: { coast: [[62, 205]], sea: [[230, 350]] },
  north: 210,
  sky: { day: ['#5fa9d6', '#e3f0f2'] },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every, night } = world
    kit.island(root, { r: R, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    mountains(kit, root)
    /** Real places, turned so that 150 degrees is away from the camera. The middle is Brosundet, the canal. */
    const plan0 = map({ center: [62.472, 6.1555], perKm: 9, near: 0.55, far: 0.16 }), TURN = (150 * Math.PI) / 180
    const at = (lat: number, lon: number): P2 => { const [e, s] = plan0(lat, lon); return [0.3 + e * Math.cos(TURN) + s * Math.sin(TURN), 4.5 - e * Math.sin(TURN) + s * Math.cos(TURN)] }
    const G = 0.22 // street level

    // ---------- helpers ----------
    const splash = (at: T.Vector3 | P3, n = 26) => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: ['#ffffff', '#a9ddec'], up: 1.9, speed: 1 }) }
    const doll = (p: T.Object3D, coat: string, dress?: mr.Dress) => mr.doll(kit, p, coat, dress), limb = (g: T.Object3D, coat: string, s: number, long?: number, skin?: string) => mr.limb(kit, g, coat, s, long, skin)

    // ---------- the islands the town stands on ----------
    const grass = '#8cbd68', stone = '#d3cab8'
    // Aspøya to the west (right), Nørvøya to the east (left) with Aksla on it, Brosundet between them from north to south.
    const aspoy: P2[] = [[0.3, 6.9], [1.95, 7.98], [3.4, 8.82], at(62.475, 6.133), at(62.4738, 6.122), at(62.471, 6.119), at(62.4688, 6.137), at(62.4697, 6.15), [2.1, 2.5], [1.62, 3.3], [1.28, 4.4], [0.74, 5.6], [0.3, 6.4]]
    const norvoy: P2[] = [[-0.42, 6.5], [-1.9, 7.32], [-3.9, 7.22], [-6, 6.55], [-7.5, 4.8], [-8, 2.2], [-7.3, -0.2], [-6.7, -2], [-5.2, -2.9], [-3.4, -3.4], [-1.7, -3.1], [-1.4, -1.95], [-2.6, -1.35], [-4, -1], at(62.467, 6.185), at(62.4685, 6.165), [0.5, 1.3], [1, 2.3], [0.72, 3.4], [0.24, 4.5]]
    kit.area(root, stone, aspoy, { h: G }); kit.area(root, stone, norvoy, { h: G })
    const inset = (p: P2[], k: number): P2[] => { const x = p.reduce((v, q) => v + q[0], 0) / p.length, z = p.reduce((v, q) => v + q[1], 0) / p.length; return p.map(([a, b]) => [lerp(x, a, k), lerp(z, b, k)]) }
    kit.area(root, grass, [[2.7, 4.4], [4.4, 4.5], [5.7, 5.7], [5.8, 7.4], [4.7, 8], [3.6, 6.9], [2.4, 5.7]], { h: G + 0.015 })
    kit.area(root, grass, inset([[-1.4, 3.2], [-1.7, 5.4], [-3.9, 6.8], [-6, 6.3], [-7.4, 4.7], [-7.8, 2.2], [-7.1, -0.2], [-6.5, -1.8], [-5.1, -2.6], [-3.4, -3.1], [-1.9, -2.85], [-1.75, -2], [-2.8, -1.6], [-4.3, -1.3], [-4.1, -0.3], [-3.5, 0.2], [-1.5, 0.5], [-0.4, 1.5]], 0.96), { h: G + 0.015 })
    const AX = -4.35, AZ = 4.2
    const aksla = kit.hill(root, AX, AZ, 2.35, 1.9, { colors: ['#7fb25f', '#6ea355', '#7f9a68', '#939a90'], seed: 2, rough: 0.07 })
    const up = (x: number, z: number) => G - 0.04 + aksla(x, z)
    kit.forest(root, AX, AZ, 2.2, 46, { height: (x, z) => up(x, z) - 0.12, size: 0.55, seed: 4, skip: (x, z) => aksla(x, z) > 1.5 || aksla(x, z) < 0.1 || ((x - AX) * 0.53 + (z - AZ) * 0.85 > 0 && Math.abs((x - AX) * 0.85 - (z - AZ) * 0.53) < 0.62) })
    kit.forest(root, -6.3, 0.9, 1.5, 14, { height: () => G, size: 0.5, seed: 9, skip: (x, z) => Math.abs(x + 5.9) < 0.4 || Math.hypot(x + 6.9, z - 0.8) < 0.55 || Math.hypot(x + 7.05, z - 2.1) < 0.55 || Math.hypot(x + 4.9, z - 0.9) < 0.5 || z > 1.4 || x < -7.2 })
    // Hellebroa, the bridge over the canal.
    const span = kit.group(root, 0.76, G, 4.62); span.rotation.y = -0.34
    kit.box(span, '#6b6d76', 1.56, 0.1, 0.3, 0, -0.066, 0); kit.box(span, '#b7ac98', 1.5, 0.09, 0.36, 0, -0.07, 0); for (const s of [-0.16, 0.16]) kit.box(span, '#7d8790', 1.5, 0.1, 0.02, 0, 0.08, s)
    // The breakwater in the north, with the little red and white lighthouse Molja at the end.
    kit.area(root, '#9a9d97', [[3.25, 8.4], [2.62, 8.83], [1.95, 9.02], [1.3, 8.98], [1.3, 9.32], [2, 9.36], [2.8, 9.12], [3.45, 8.68]], { h: 0.16 })
    for (let i = 0; i < 13; i++) { const k = i / 12; kit.ball(root, i % 2 ? '#8b8f8c' : '#a3a69f', 0.17 + 0.05 * dice(i), lerp(3.1, 1.75, k) + 0.06 * dice(i, 1), 0.02, lerp(8.72, 9.19, Math.sin(k * 1.57)) + (i % 2 ? 0.2 : -0.2), 0.1, 0.14) }

    // ---------- Art Nouveau, all at once ----------
    const town = kit.live(root)
    const plan: [color: string, x: number, z: number, look: VillaLook][] = [
      // The quay by the harbour in the north, from Aspøya to the canal.
      ['#f0c763', 3.55, 7.85, { w: 0.8, h: 0.86, floors: 2, roof: '#a4553f', turn: -0.55 }],
      ['#e9e1cf', 2.74, 7.35, { w: 0.8, h: 1.05, turret: -1, dome: '#6c7a86', turn: -0.55 }],
      ['#9fc3bb', 1.93, 6.86, { w: 0.8, h: 0.95, roof: '#a4553f', floors: 2, turn: -0.55 }],
      ['#e79a86', 1.12, 6.36, { h: 1.12, turret: -1, w: 0.84, turn: -0.55 }],
      // Along the canal, west side and east side.
      ['#f6e3b4', 1.59, 5.54, { w: 0.8, h: 1.02, turn: -1.91, back: true }],
      ['#c9cfe0', 2.04, 4.19, { w: 0.82, h: 1.1, turn: -1.91, turret: 1, roof: '#7c4a3e', back: true }],
      ['#f0d9b0', 2.34, 3.33, { w: 0.8, h: 0.85, floors: 2, turn: -1.91, back: true }],
      ['#f7f1e2', -0.82, 5.75, { h: 1.15, turret: -1, turn: 1.23, w: 0.84, roof: '#a4553f' }],
      ['#d9857a', -0.53, 4.97, { h: 1.02, turn: 1.23, w: 0.76, d: 0.76 }],
      ['#b8d0a4', -0.05, 3.61, { h: 1.08, turn: 1.23, turret: 1, dome: '#6c7a86' }],
      ['#dfa58a', 0.26, 2.73, { w: 0.8, h: 0.85, floors: 2, turn: 1.23 }],
      // Nørvøya's own quay.
      ['#eab36a', -1.72, 6.62, { w: 0.74, d: 0.68, h: 0.95, floors: 2, turn: -0.04 }],
      ['#e9c9c0', -2.52, 6.62, { w: 0.74, d: 0.68, h: 0.85, floors: 2, turn: 0.02 }],
    ]
    const homes = plan.map(([c, x, z, look]) => villa(kit, town, c, x, z, { ...look, y: G }))
    for (const [c, x, z, t] of [['#c8553d', 5.45, 7.1, 0.4], ['#e6c36a', 5.55, 6, 0.2], ['#8fb0c4', 4.86, 5.05, -0.45], ['#c8553d', -6.75, 3.2, 0.5], ['#f4efe2', -7.05, 2.1, 0.2], ['#e8e2d2', -4.9, 0.9, 0.1], ['#d9b05a', -3.6, 0.75, -0.2], ['#c8553d', -2.2, 1.1, 0.2], ['#8fb0c4', -0.8, 1.6, 0.3], ['#e6c36a', -6.9, 0.8, -0.2],
      ['#f4efe2', -6.55, -0.55, 0.3], ['#c8553d', -6.2, -1.45, 0.6], ['#8fb0c4', -5.05, -1, 0.5], ['#d9b05a', -4.9, -0.1, 0.2], ['#f4efe2', -4.35, -2.7, 0.1]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.42, d: 0.5, h: 0.36, y: aksla(x, z) > 0.05 ? up(x, z) - 0.02 : G, turn: t })
    const kirk = church(world, 3.9, 6.35, G)
    for (const [x, z] of [[0.72, 7.02], [-0.86, 6.6], [2.72, 8.24], [-2.12, 7.14], [-1.78, 4.85], [3.75, 8.62]]) kit.lamp(root, x, z, G, 0.6)
    for (const [x, z, c, t] of [[-0.08, 6.2, '#c8372d', 1.2], [0.14, 5.45, '#f4f1ea', 1.25], [0.52, 5.4, '#2f6f9e', 1.2], [1.12, 3.6, '#e2a63c', 1.25], [1.45, 2.9, '#c8372d', 1.2]] as [number, number, string, number][]) { const b = kit.boat(root, x, z, { len: 0.55, color: c, turn: t }); every((s) => { b.position.y = 0.012 * Math.sin(s * 1.6 + z) }) }
    for (const [x, z, h] of [[4.1, 4.72, 0.5], [-3, 2.05, 0.7], [-4.25, 1.05, 0.5], [-1.75, 2.55, 0.55], [-2.9, 1, 0.5]]) kit.tree(root, x, z, h, G)

    // ---------- the fire, and the new town ----------
    let bygone = false // no cars before the new town stands
    const old = kit.live(town), wood = ['#a98a66', '#b9a88c', '#96765a', '#b0563f', '#c9bfa8']
    // The church burned as well. The stone one is the last to rise.
    const spots = [...plan.map(([, x, z, { turn = 0 }]) => ({ x, z, turn })), { x: 3.9, z: 6.35, turn: 0.75 }], built = [...homes, kirk]
    const huts = spots.map(({ x, z, turn }, i) => { const h = kit.live(old, x, G, z); h.rotation.y = turn
      if (i < plan.length) kit.house(h, wood[i % 5], 0, 0, { w: 0.62, d: 0.66, h: 0.44, floors: 1, roof: '#5a4a42', trim: '#e9dfca' })
      else { kit.house(h, '#efe9da', 0, 0, { w: 0.74, d: 1.1, h: 0.6, pitch: 0.75, roof: '#5a4a42', chimney: false, trim: '#e9dfca' }); kit.box(h, '#efe9da', 0.28, 1.1, 0.28, 0, 0, 0.42); kit.cone(h, '#5a4a42', 0.25, 0.6, 0, 1.1, 0.42, 4).rotation.y = Math.PI / 4 }
      return h })
    const fires = spots.map(({ x, z }, i) => { const f = kit.live(old, x, G + 0.35, z); kit.cone(f, kit.lit('#ff7a2e'), 0.28, 0.8, 0, 0, 0, 7); kit.cone(f, kit.lit('#ffd24a'), 0.16, 0.5, 0.1 * (i % 2 ? 1 : -1), 0, 0.12, 6); return f })
    const steamer = kit.live(town)
    kit.area(steamer, '#e8e6de', [[-1, -0.24], [0.6, -0.24], [1.1, 0], [0.6, 0.24], [-1, 0.24]], { h: 0.26, soft: false, y: -0.04 }); kit.box(steamer, '#d9b45a', 0.9, 0.16, 0.34, -0.2, 0.22, 0); kit.box(steamer, '#f4f1ea', 0.4, 0.16, 0.3, 0.05, 0.38, 0)
    for (const x of [-0.45, -0.1]) { kit.disk(steamer, '#d9b45a', 0.075, 0.42, x, 0.38, 0); kit.disk(steamer, '#2b2a33', 0.08, 0.07, x, 0.78, 0) }
    kit.rod(steamer, '#7a5a42', [0.45, 0.2, 0], [0.45, 1.05, 0], 0.02)
    const crates = Array.from({ length: 6 }, (_, i) => { const c = kit.live(town); kit.box(c, i % 2 ? '#b98a54' : '#f4f1ea', 0.24, 0.2, 0.24); kit.box(c, '#c8372d', 0.25, 0.05, 0.08, 0, 0.08, 0); kit.box(c, '#c8372d', 0.05, 0.15, 0.25, 0, 0.03, 0); return c })
    const folk = [['#7a4d3c', '#4b4238'], ['#3f5a78', ''], ['#5b6b4f', '#6e5a44'], ['#8c3a34', '']].map(([c, skirt]) => doll(town, c, { skirt: skirt || undefined, hat: skirt ? undefined : '#33313a' }))
    act('town', town, {
      seconds: 12, solo: true, // the town is gone for most of it
      cues: [[0.2, () => sound.glide(500, 180, { dur: 1, vol: 0.05 })], [1.8, () => { sound.hiss({ from: 300, to: 900, dur: 2.8, vol: 0.2 }); sound.tune('60 60 60', { bpm: 130, vol: 0.12 }) }],
        [4.9, () => { sound.note(43, { dur: 1.2, voice: 'brass', vol: 0.14 }); sound.note(50, { dur: 1.2, voice: 'brass', vol: 0.1 }) }], ...crates.map((_, i): Cue => [6.2 + i * 0.14, () => sound.note(48 + i, { voice: 'wood', vol: 0.12, dur: 0.15 })]),
        ...built.map((h, i): Cue => [7.2 + i * 0.26, () => { sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91][i], { vol: 0.12 }); sparks.burst(V(h.position.x, G + 0.1, h.position.z + 0.5), { n: 9, colors: ['#e9dfca', '#d3cab8'], up: 0.7, speed: 0.9 }) }]), [10.9, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.07 })]],
      play(t, dt) {
        built.forEach((h, i) => { const k = t < 1 ? 1 - ramp(t, 0.2, 0.7) : pop(part(t, 7.2 + i * 0.26, 7.65 + i * 0.26)), s = h === kirk ? 1.2 : 1; h.visible = k > 0.01; h.scale.set(s, Math.max(0.01, k * s), s) })
        old.visible = t > 0.5 && t < 6; bygone = t > 0.5 && t < 11.2
        // The storm came from the south-west, so the fire runs east across the town: from right to left.
        const reach = (i: number) => 2 + (3.9 - spots[i].x) * 0.33
        huts.forEach((h, i) => { h.visible = t < reach(i) + 1.4; h.scale.set(1, Math.max(0.01, part(t, 0.5, 0.8) * (1 - ramp(t, reach(i) + 0.4, reach(i) + 1.3))), 1) })
        fires.forEach((f, i) => { const k = hold(t, reach(i), reach(i) + 0.4, reach(i) + 1, reach(i) + 1.7); show(f, k); f.scale.y *= 1 + 0.3 * Math.sin(t * 17 + i * 2); f.rotation.z = 0.35; if (dt && k > 0.4 && Math.random() < 0.12) sparks.burst(V(f.position.x, G + 1, f.position.z), { n: 1, colors: ['#6b6670', '#8b8794', '#ff9a3c'], up: 1, speed: 0.4, gravity: -0.4, size: 0.12, life: 1.6 }) })
        steamer.visible = t > 4.2 && t < 11.9
        steamer.position.set(lerp(-4.9, -0.75, ramp(t, 4.2, 6)) + 3.5 * ramp(t, 10.1, 11.9), 0.02 * Math.sin(t * 3), 8.25 + 1.75 * ramp(t, 9.6, 10.7)); steamer.rotation.y = -0.45 * hold(t, 9.6, 10, 10.6, 11.2); show(steamer, hold(t, 4.2, 4.6, 11.3, 11.8))
        crates.forEach((c, i) => { const s = 5.9 + i * 0.14, k = part(t, s, s + 0.5); c.visible = t > 5 && t < 9.6; const px = steamer.position.x; c.position.set(lerp(px - 0.7 + i * 0.25, i > 2 ? 1.38 + (i % 3) * 0.26 : [-2.79, -2.54, -2.29][i], k), lerp(0.34, G, k) + 0.7 * hop(t, s, s + 0.5), lerp(8.25, i > 2 ? 7.36 + (i % 3) * 0.16 : 7.12, k)); c.scale.setScalar(Math.max(0.01, 1 - ramp(t, 9.1, 9.6))) })
        folk.forEach((f, i) => { const k = hold(t, 4.4, 4.8, 11.4, 11.8); show(f, k, 1.35); f.position.set([2.3, 2.55, -1.74, -3.05][i], G + (t > 10.6 ? 0.12 * Math.abs(Math.sin(t * 8 + i)) : 0), [7.82, 7.98, 7.17, 7.02][i]); f.rotation.y = lerp(0, Math.PI + 0.1, hold(t, 7, 7.4, 10.3, 10.6)) })
      },
      focus: 0.38, look: [0.9, 0.5, 6.4],
    })

    // The Swan Pharmacy is one of the houses along the canal. Its door is on the street side.
    { const h = homes[5]; pharmacy(world, h.position, h.rotation.y + Math.PI, () => !old.visible && h.scale.y > 0.99) }

    // ---------- Aksla ----------
    const summit = V(AX, up(AX, AZ), AZ)
    const deck = summit.y + 0.04
    kit.disk(root, '#8f958f', 0.74, 0.8, AX, deck - 0.84, AZ - 0.1, 0.53); kit.disk(root, '#c4bcab', 0.58, 0.07, AX, deck - 0.07, AZ - 0.1)
    const lodge = kit.group(root, AX, deck, AZ - 0.42); kit.box(lodge, '#f4efe4', 0.7, 0.26, 0.4); kit.box(lodge, kit.window, 0.62, 0.13, 0.42, 0, 0.07, 0.01); kit.box(lodge, '#4e5a63', 0.8, 0.06, 0.52, 0, 0.26, 0)
    kit.flag(root, AX - 0.52, deck, AZ - 0.1, { h: 0.85 })
    // The steps go up from the street by the park, turn after turn, to the terrace.
    const zig = ([[0, 2.08], [-0.42, 1.8], [0.26, 1.52], [-0.4, 1.24], [0.22, 0.98], [-0.24, 0.76], [0, 0.52]] as P2[]).map(([a, b]): P2 => [AX + a * 0.85 + b * 0.53, AZ - a * 0.53 + b * 0.85])
    const stair = new T.CurvePath<T.Vector3>(); for (let i = 1; i < zig.length; i++) stair.add(new T.LineCurve3(V(zig[i - 1][0], 0, zig[i - 1][1]), V(zig[i][0], 0, zig[i][1])))
    const onStair = (k: number) => { const v = stair.getPoint(Math.min(0.9999, Math.max(0, k))); v.y = lerp(up(v.x, v.z) + 0.04, deck, ramp(k, 0.82, 1)); return v }
    /** Beside the steps instead of on them: `off` is how far down the hill. */
    const beside = (k: number, off: number) => { const v = onStair(k), y = v.y; v.x += 0.53 * off; v.z += 0.85 * off; v.y = lerp(y, up(v.x, v.z), ramp(Math.abs(off), 0.05, 0.16)); return v }
    for (let i = 0; i <= 64; i++) { const v = onStair(i / 64), w = onStair(i / 64 + 0.01), s = kit.box(root, i % 2 ? '#f2ead8' : '#ddd3bf', 0.17, v.y - up(v.x, v.z) + 0.12, 0.09, v.x, up(v.x, v.z) - 0.12, v.z); s.rotation.y = Math.atan2(w.x - v.x, w.z - v.z) }
    const climb = kit.live(root), runner = kit.person(climb, 0, 0, 0, { coat: '#ff5a3c', trousers: '#26304a', hair: '#e0b04a', size: 1.1 }), granny = kit.live(climb), old1 = doll(granny, '#7a5aa0', { skirt: '#4b3a5e', hair: '#e8e4dc' })
    kit.ball(old1, '#e8e4dc', 0.05, 0, 0.56, -0.03); const needles = kit.live(old1, 0, 0.27, 0.14); kit.box(needles, '#e2453a', 0.12, 0.12, 0.03, 0, -0.08, 0); for (const s of [-1, 1]) kit.rod(needles, '#f4f1ea', [s * 0.02, 0, 0], [s * 0.12, 0.1, 0.02], 0.01)
    const count = kit.live(climb), board = kit.sign(count, '418', 0.42, 0, 0, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 96px system-ui, sans-serif' }); board.rotation.x = -0.2
    act('aksla', climb, {
      seconds: 9.5,
      cues: [...Array.from({ length: 11 }, (_, i): Cue => [0.4 + i * 0.5, () => sound.note(52 + i, { voice: 'wood', vol: 0.12, dur: 0.12 })]), ...[2.6, 3.2, 3.8].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 500, dur: 0.35, vol: 0.1 })]), [6.3, () => { sound.glide(500, 160, { dur: 0.5, vol: 0.1 }); sparks.burst(onStair(1), { n: 14, colors: ['#bfe6f2', '#ffffff'], up: 1 }) }], [7.1, () => sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.08 })]],
      play(t) {
        climb.visible = t > 0
        // He sprints, slows, and stops for air. She just keeps going.
        const k = 0.6 * part(t, 0.3, 1.9) + 0.06 * part(t, 1.9, 3) + 0.34 * part(t, 4.5, 6.3), run = t < 1.9 ? 1 : t < 3 ? 0.4 : t > 4.5 && t < 6.3 ? 0.6 : 0, v = beside(k, -0.17 * hold(t, 2.4, 2.9, 4.4, 4.8)), n = onStair(k + 0.02)
        runner.g.position.copy(v); if (k < 1 && run) face(runner.g, n.x - v.x, n.z - v.z); else runner.g.rotation.y = 0
        runner.g.scale.setScalar(1.1 * (1 - 0.99 * ramp(t, 9, 9.4))); runner.walk(t * (t < 1.9 ? 19 : 9), run * 0.9)
        const flat = ramp(t, 6.3, 6.6); runner.g.rotation.x = 0.5 * hold(t, 3, 3.3, 4.2, 4.5) - 1.5 * flat; runner.g.position.y += 0.1 * flat; runner.g.position.x = lerp(v.x, AX + 0.02, flat); runner.g.position.z = lerp(v.z, AZ + 0.41, flat); runner.armL.rotation.z = -2 * flat; runner.armR.rotation.z = 2 * flat
        const q = part(t, 0.7, 5.5), a = beside(q, 0.2 * (1 - ramp(t, 0.7, 1.2)) + 0.17 * hold(t, 3.1, 3.5, 4.2, 4.6)), b = onStair(q + 0.02)
        granny.position.copy(a).setX(lerp(a.x, AX + 0.4, ramp(t, 5.5, 5.9))); granny.position.z = lerp(a.z, AZ + 0.16, ramp(t, 5.5, 5.9)); granny.position.y += 0.03 * Math.abs(Math.sin(t * 7)); if (t < 5.5) face(granny, b.x - a.x, b.z - a.z); else granny.rotation.y = -0.3
        granny.scale.setScalar(1.15 * Math.max(0.01, 1 - ramp(t, 9, 9.4))); needles.rotation.z = 0.25 * Math.sin(t * 14)
        show(count, pop(part(t, 7.1, 7.5)) * (1 - ramp(t, 9, 9.4))); count.position.set(AX + 0.42, summit.y + 0.95, AZ + 0.2)
      },
      focus: 0.2, look: [AX + 0.5, 2.5, AZ + 0.4], walk: [[0, 0, 32, 1], [5.4, 0, 32, 1], [7.2, 0, 12, 1]],
    })

    // ---------- Rollo ----------
    const park = kit.live(root, -2.45, G, 2.75), bronze = '#6f7f63'
    kit.box(park, '#b5ada0', 0.52, 0.12, 0.52); kit.box(park, '#c4bcae', 0.36, 0.42, 0.36, 0, 0.12, 0)
    const viking = (coat: string, cape: string, beard: string, skin: string, metal: string) => { const g = doll(park, coat, { trousers: metal === bronze ? bronze : '#5a4a3a', hair: beard, skin }); kit.lathe(g, cape, [[0, 0], [0.14, 0], [0.09, 0.26], [0, 0.28]], 0, 0.08, -0.06, 10); kit.ball(g, beard, 0.07, 0, 0.385, 0.05, 0.075, 0.05); kit.lathe(g, metal, [[0.105, 0], [0.095, 0.07], [0.03, 0.14], [0, 0.17]], 0, 0.46, -0.005, 12); return g }
    const statue = viking(bronze, '#65755a', '#7c8c6e', bronze, bronze), rollo = viking('#8c3a34', '#2f4a6e', '#c8702e', '#f0c09a', '#b9bec6')
    const point = [statue, rollo].map((g, i) => { const a = limb(g, i ? '#8c3a34' : bronze, 1, 0.17, i ? undefined : bronze); g.position.y = 0.54; g.scale.setScalar(1.45); return a })
    const court = kit.live(park, 0.56, 0, 0.52), throne = kit.live(court), king = doll(throne, '#3a55a8', { trousers: '#3a55a8', hair: '#d9b25a' }), helper = viking('#5b7a4a', '#6b4a35', '#e0b04a', '#f0c09a', '#b9bec6')
    kit.box(throne, '#b98a34', 0.34, 0.26, 0.32, 0, 0, 0); kit.box(throne, '#b98a34', 0.08, 0.75, 0.34, 0.17, 0, 0); kit.ball(throne, '#e2b04a', 0.05, 0.17, 0.79, 0.12); kit.ball(throne, '#e2b04a', 0.05, 0.17, 0.79, -0.12)
    king.position.set(0.02, 0.16, 0); king.rotation.y = -Math.PI / 2; king.scale.setScalar(1.25); const shoe = kit.live(throne, -0.05, 0.28, 0); kit.rod(shoe, '#3a55a8', [0, 0, 0], [-0.3, -0.02, 0], 0.05); kit.ball(shoe, '#f4c7a0', 0.055, -0.34, 0.02, 0, 0.08, 0.05)
    const crown = kit.live(court); kit.disk(crown, '#f2c14a', 0.1, 0.07); for (let i = 0; i < 5; i++) kit.cone(crown, '#f2c14a', 0.03, 0.08, Math.cos(i * 1.257) * 0.08, 0.06, Math.sin(i * 1.257) * 0.08, 5)
    secret('rollo', park, {
      seconds: 9,
      cues: [[0.3, () => sound.tune('60:.5 60:.5 67:1.5', { bpm: 200, voice: 'brass', vol: 0.09 })], [1.5, () => sound.tune('72:.5 71:.5 72', { bpm: 220, voice: 'glass' })], [2.7, () => { sound.glide(140, 90, { dur: 0.4, type: 'sawtooth', vol: 0.08 }); sound.glide(140, 90, { dur: 0.4, type: 'sawtooth', vol: 0.08, delay: 0.5 }) }], [5.1, () => sound.glide(300, 1100, { dur: 0.4, vol: 0.1 })], [5.75, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 400, to: 120, dur: 0.4, vol: 0.2 }); sparks.burst(court.localToWorld(V(0.6, 0.1, 0)), { n: 26, colors: ['#e9dfca', '#f2c14a'], up: 1.2 }) }], [6.4, () => sound.tune('60:.4 60:.4 60:.4 60:.4 60:.4', { bpm: 260, voice: 'wood', vol: 0.18 })]],
      play(t) {
        const awake = t > 0.3 && t < 8.6; statue.visible = !awake; rollo.visible = awake
        const no = hold(t, 2.6, 2.8, 3.6, 3.8), laugh = hold(t, 6.1, 6.3, 8, 8.4)
        rollo.rotation.y = 0.5 * hold(t, 0.8, 1.2, 7.8, 8.4) + 0.5 * no * Math.sin(t * 13); rollo.position.y = 0.54 + 0.09 * laugh * Math.abs(Math.sin(t * 11)); rollo.rotation.x = -0.2 * laugh
        point.forEach((a) => (a.rotation.z = 0)); point[1].rotation.z = 1.5 * hold(t, 3.9, 4.1, 4.7, 5)
        const here = pop(part(t, 0.8, 1.2)) * (1 - ramp(t, 8.2, 8.6)); show(court, here)
        const over = part(t, 5.2, 5.75) ** 1.7; throne.rotation.z = -1.5 * over; throne.position.set(0.1 * over, 0.16 * over, 0); shoe.rotation.z = -0.9 * ramp(t, 4.9, 5.3) + 0.15 * Math.sin(t * 6) * hold(t, 1.4, 1.6, 4, 4.4)
        const off = part(t, 5.2, 6.5); crown.position.set(0.02 + off * 0.55, off > 0 ? lerp(0.8, 0, off) + 1.6 * off * (1 - off) : 0.8, 0.02 + off * 0.36); crown.rotation.z = off * -TAU
        show(helper, hold(t, 3.5, 3.8, 8.2, 8.6), 1.35); const go = ramp(t, 3.8, 4.7); helper.position.set(lerp(0.5, 0, go), 0.04 * go + 0.05 * Math.abs(Math.sin(t * 10)) * (go > 0 && go < 1 ? 1 : 0), lerp(1.3, 0.54, go)); helper.rotation.y = lerp(3.72, 1.5, ramp(t, 4.3, 4.7)); helper.rotation.x = 0.35 * hold(t, 4.6, 4.8, 5.1, 5.3) - 0.2 * ramp(t, 5.2, 5.5) * (1 - ramp(t, 8, 8.4))
      },
      focus: 0.2, look: [0.45, 1.25, 0.3], photo: 5.5,
    })

    // ---------- klippfisk on the rocks ----------
    const KX = 0.6, KZ = 11.9, rocks = kit.live(root, KX, 0, KZ), gy = 0.2
    kit.area(rocks, '#a9a59b', [[-1.75, 0.1], [-1.1, -0.75], [0.2, -0.9], [1.4, -0.6], [1.85, 0.2], [1.2, 1.1], [-0.4, 1.05], [-1.4, 0.75]], { h: gy }); kit.area(rocks, '#b9b5aa', [[-1.5, 0], [-0.9, -0.6], [0.2, -0.7], [1.2, -0.45], [1.6, 0.2], [1.05, 0.92], [-0.4, 0.85], [-1.1, 0.55]], { h: gy + 0.03 })
    const top = gy + 0.03, stack = V(1.02, top, -0.12)
    kit.house(rocks, '#b0452f', -1.06, -0.05, { w: 0.42, d: 0.46, h: 0.34, y: top - 0.02, turn: 0.2 })
    const beds: P2[] = Array.from({ length: 12 }, (_, i) => [-0.45 + (i % 4) * 0.36, -0.42 + Math.floor(i / 4) * 0.42] as P2)
    const fish = beds.map(([x, z], i) => { const f = kit.live(rocks, x, top + 0.02, z); kit.cut(f, i % 3 ? '#fff4da' : '#f4e3bb', [[-0.05, -0.2], [0.05, -0.2], [0.028, -0.15], [0.14, 0.09], [0.07, 0.18], [-0.07, 0.18], [-0.14, 0.09], [-0.028, -0.15]], 0.035).rotation.x = -Math.PI / 2; kit.rod(f, '#dcc594', [0, 0.02, 0.15], [0, 0.02, -0.12], 0.01); return f })
    const lid = kit.live(rocks), cloudy = kit.cloud(rocks, 0, 1.75, 0, 0.8, '#8d96a5'), wives = [['#a8442f', '#f4f1ea'], ['#33638c', '#e9b23b'], ['#5b7a4a', '#c8372d']].map(([c, s]) => { const g = doll(rocks, c, { skirt: '#4a4658', scarf: s }); return g })
    kit.cone(lid, '#a9794c', 0.36, 0.26, 0, 0, 0, 14); kit.ball(lid, '#8a5f38', 0.05, 0, 0.27, 0)
    const pot = kit.live(rocks); kit.disk(pot, '#3b3f4a', 0.27, 0.26, 0, 0, 0, 0.3); kit.disk(pot, '#e2452a', 0.27, 0.03, 0, 0.25, 0); for (const [x, z, c] of [[0.1, 0.08, '#fff4da'], [-0.1, 0.05, '#ffd76a'], [0, -0.12, '#fff4da'], [-0.02, 0.16, '#5f8f3c'], [0.16, -0.05, '#ffd76a']] as [number, number, string][]) kit.ball(pot, c, 0.055, x, 0.285, z, 0.03)
    for (const s of [-1, 1]) kit.ring(pot, '#3b3f4a', 0.06, 0.02, s * 0.32, 0.18, 0)
    const order = beds.map((_, i) => (i * 5) % 12)
    secret('klippfisk', rocks, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(90, 50, { dur: 1.1, type: 'sawtooth', vol: 0.12 })], [1.2, () => sound.hiss({ from: 4000, to: 2600, dur: 3.6, vol: 0.12 })], ...order.map((_, i): Cue => [1.7 + i * 0.22, () => sound.note(55 + i, { voice: 'wood', vol: 0.13, dur: 0.12 })]), [4.9, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sound.tune('72:.5 76:.5 79', { bpm: 230, voice: 'glass', delay: 0.4 }) }], [6.6, () => { sound.tune('67:.5 69:.5 71:.5 72 72:.5 76 74:.5 72', { bpm: 230, voice: 'wood', vol: 0.13 }); sparks.burst(rocks.localToWorld(V(stack.x, 0.9, stack.z)), { n: 30, colors: ['#e2452a', '#ffd76a', '#ffffff', '#5f8f3c'], up: 1.8 }) }]],
      play(t, dt) {
        const wet = hold(t, 0.2, 1.2, 5, 6); show(cloudy, wet, 0.95); cloudy.position.x = lerp(-3, 0.2, ramp(t, 0.1, 1.4)) + 3 * ramp(t, 5, 6.2)
        if (dt && t > 1.2 && t < 5) sparks.burst(rocks.localToWorld(V(cloudy.position.x, 1.5, 0)), { n: 2, colors: ['#8fd0ea'], up: -1.5, speed: 0.1, gravity: 6, size: 0.04, spread: 0.7, life: 0.7 })
        const done = ramp(t, 6.4, 6.7), home = ramp(t, 9.2, 9.8)
        fish.forEach((f, i) => { const n = order.indexOf(i), s = 1.3 + n * 0.22, k = ramp(t, s, s + 0.5), a = n * 2.1; f.position.set(lerp(beds[i][0], stack.x + Math.cos(a) * 0.13, k), top + 0.02 + k * n * 0.045 + 0.5 * hop(t, s, s + 0.5), lerp(beds[i][1], stack.z + Math.sin(a) * 0.13, k)); f.rotation.y = a * k; if (t > 6.4) { f.position.set(beds[i][0], top + 0.02, beds[i][1]); f.rotation.y = 0; f.scale.setScalar(Math.max(0.01, home)) } else f.scale.setScalar(1) })
        lid.visible = t > 4.4 && t < 9.4; const l = part(t, 4.4, 4.9); lid.position.copy(stack).add(V(0, 0.56 + (1 - l) * 1.4, 0)); if (t > 6.4) { lid.position.x += 0.2 * done; lid.position.z += 0.68 * done; lid.position.y = lerp(top + 0.56, top, done) + 0.9 * hop(t, 6.4, 6.9); lid.rotation.z = -TAU * done } else lid.rotation.z = 0
        lid.scale.setScalar(Math.max(0.01, (1 - 0.12 * done) * (1 - home)))
        show(pot, done * (1 - home), 1.3); pot.position.copy(stack)
        wives.forEach((w, i) => { const k = hold(t, 0.8 + i * 0.1, 1.2 + i * 0.1, 9.1, 9.6), busy = t > 1.2 && t < 4.6, a = t * 2.6 + i * 2.1; show(w, k, 1.35); const rest = [[0.5, -0.52], [0.6, 0.55], [0.12, 0.02]][i]; const b = ramp(t, 4.4, 5) + (1 - ramp(t, 1, 1.5)); w.position.set(lerp(0.02 + Math.cos(a) * 0.56, rest[0], Math.min(1, b)), top + (busy ? 0.08 * Math.abs(Math.sin(t * 13 + i)) : t > 6.6 ? 0.08 * Math.abs(Math.sin(t * 6 + i)) : 0), lerp(Math.sin(a) * 0.5, rest[1], Math.min(1, b))); w.rotation.y = busy ? -a : [0.9, 0.9, 0.7][i] })
      },
      idle(t) { fish.forEach((f, i) => (f.rotation.z = 0.03 * Math.sin(t * 2 + i))) },
      focus: 0.2, look: [0.15, 0.7, 0], photo: 3,
    })

    // ---------- Slinningsbålet ----------
    // On its headland south of the town, across the bay: everybody in Ålesund can see it from home.
    const BX = -2.75, BZ = -2.25, isle = kit.live(root, BX, 0.06, BZ)
    kit.area(isle, '#8cbd68', [[-1.1, 0.2], [-0.8, -0.85], [0.2, -0.95], [1, -0.4], [1.1, 0.6], [0.3, 1.1], [-0.9, 0.95]], { h: 0.18 }); kit.area(isle, '#c9bfa6', [[-0.8, 0], [0, -0.7], [0.8, 0], [0, 0.75]], { h: 0.2 })
    const N = 11, step = 0.34, wide = (i: number) => 0.98 - i * 0.062, tiers = Array.from({ length: N }, (_, i) => {
      const g = kit.live(isle, 0, 0.2 + i * step, 0), w = wide(i)
      for (let k = 0; k < 3; k++) { kit.box(g, ['#c99a5c', '#b98549', '#d8ae72'][(i + k) % 3], w, 0.05, w, 0, k * 0.113, 0); for (const u of [-0.42, 0, 0.42]) for (const s of [-1, 1]) { kit.box(g, '#8f6539', 0.09, 0.065, 0.05, u * w, k * 0.113 + 0.05, s * w * 0.47); kit.box(g, '#8f6539', 0.05, 0.065, 0.09, s * w * 0.47, k * 0.113 + 0.05, u * w) } }
      return g
    })
    const barrel = kit.live(isle); kit.disk(barrel, '#6b4a35', 0.15, 0.28, 0, 0, 0, 0.15, 12); for (const y of [0.06, 0.2]) kit.disk(barrel, '#8d929c', 0.16, 0.03, 0, y, 0)
    const blaze = Array.from({ length: 6 }, (_, i) => { const f = kit.live(isle); kit.cone(f, kit.lit('#ff6a24'), 0.42, 1.1, 0, 0, 0, 8); kit.cone(f, kit.lit('#ffb53a'), 0.32, 0.8, 0.1 * (i % 2 ? 1 : -1), 0.02, 0.14, 7); kit.cone(f, kit.lit('#ffe88a'), 0.17, 0.5, 0, 0.02, 0.28, 6); return f })
    const heat = kit.live(isle); kit.halo(heat, '#ff8a3c', 7, 0, 0, 0.6, { strength: 0.75, always: true })
    const crew = ['#e2453a', '#2f7fc0', '#e9b23b', '#5b9a63', '#b05aa0', '#f4f1ea'].map((c, i) => { const g = doll(isle, c, { hair: ['#e0b04a', '#6d4630', '#2b2024'][i % 3], trousers: '#33415c' }), a = -0.3 + i * 0.75; g.position.set(Math.cos(a) * 1.05, 0.2, Math.sin(a) * 0.8 + 0.12); g.scale.setScalar(1.25); return g })
    const pallet = kit.live(isle); kit.box(pallet, '#d8ae72', 0.46, 0.05, 0.4); kit.box(pallet, '#b98549', 0.46, 0.05, 0.4, 0, 0.1, 0)
    // Hoisted over a pole at the top: one rope to the pallet, one to whoever pulls.
    const boom = kit.live(isle), ropes = [0, 1].map(() => { const g = kit.live(isle); kit.rod(g, '#f0e2bf', [0, 0, 0], [0, 1, 0], 0.012); return g }), UPWARD = V(0, 1, 0); kit.rod(boom, '#8f6539', [0, -0.15, 0], [0.78, 0.5, -0.6], 0.028)
    const flock = [[2.2, -1.1, 2.6], [3.1, -0.4, 2.9], [3.9, -1.3, 2.7], [2.9, -2, 3.1]].map(([x, z, r]) => { const b = kit.boat(isle, x, z, { len: 0.6, color: '#f4f1ea', turn: r }); kit.halo(b, '#ffd98a', 0.7, 0, 0.35, 0, { strength: 0.6 }); return b })
    const START = 3
    secret('bonfire', isle, {
      seconds: 13, when: 'night', otherwise: 'Hundreds of old pallets, stacked by teenagers and not quite finished. They will not light it before dark.',
      cues: [...Array.from({ length: N - START }, (_, i): Cue => [0.6 + i * 0.4, () => sound.note(48 + i * 2, { voice: 'wood', vol: 0.16, dur: 0.15 })]), [4.6, () => sound.tune('60:.5 60:.5 60:.5', { bpm: 150, voice: 'wood', vol: 0.18 })], [5.3, () => { sound.hiss({ from: 400, to: 1400, dur: 1.4, vol: 0.22 }); sparks.burst(isle.localToWorld(V(0, 4.3, 0)), { n: 40, colors: ['#ffd24a', '#ff7a2e'], up: 2.4 }) }], [6.4, () => sound.hiss({ from: 700, to: 300, dur: 5, vol: 0.2 })], [6.6, () => { for (let i = 0; i < 3; i++) sound.note(45 + i * 5, { voice: 'brass', dur: 1, vol: 0.09, delay: i * 0.5 }) }], [10.2, () => { sound.hiss({ from: 300, to: 90, dur: 1.1, vol: 0.3 }); sparks.burst(isle.localToWorld(V(0, 0.9, 0)), { n: 90, colors: ['#ffd24a', '#ff7a2e', '#ff4a1e'], up: 3.6, speed: 1.8, gravity: 2, life: 1.8 }) }]],
      play(t, dt) {
        const high = START + (N - START) * part(t, 0.4, 3.8), burn = part(t, 5.6, 10.6), left = N * (1 - burn * 0.98), again = ramp(t, 12.2, 12.9)
        tiers.forEach((g, i) => { const k = t > 12.1 ? (i < START ? again : 0) : i < START ? 1 : pop(part(high, i, i + 0.9)); g.visible = k > 0.01 && (t > 12.1 || i < left); g.scale.set(1, Math.max(0.01, k), 1); g.position.x = i * 0.012 * Math.sin(t * 2) * part(t, 6, 10) })
        const crown = Math.min(high, t > 5 ? left : N) * step + 0.2
        barrel.visible = t > 3.9 && t < 6.6; barrel.position.set(0, crown + 1.2 * (1 - ramp(t, 3.9, 4.5)), 0)
        pallet.visible = t > 0.2 && t < 3.9; pallet.position.set(0.78, lerp(0.3, crown, (t * 2.5) % 1), -0.6)
        boom.visible = pallet.visible; boom.position.y = crown
        ropes.forEach((g, i) => { const tip = V(0.78, crown + 0.5, -0.6), low = i ? V(crew[0].position.x - 0.05, 0.55, crew[0].position.z - 0.1) : pallet.position.clone().setY(pallet.position.y + 0.1); g.visible = pallet.visible; tip.sub(low); g.position.copy(low); g.scale.set(1, tip.length(), 1); g.quaternion.setFromUnitVectors(UPWARD, tip.normalize()) })
        const lit = t > 5.2 ? ramp(t, 5.2, 6) * (1 - ramp(t, 11, 12)) : 0
        blaze.forEach((f, i) => { const y = Math.max(0.2, crown - 0.3 - i * 0.24 * part(t, 5.6, 7.5)); show(f, y > 0.21 || i < 2 ? lit : 0, 1.15 + i * 0.05); f.scale.y *= (i ? 0.85 : 1.7) + 0.3 * Math.sin(t * 13 + i * 2.1); f.position.set(0.12 * Math.sin(i * 2.4 + t), y, 0.12 + 0.05 * i); f.rotation.y = i * 2 + t })
        heat.visible = lit > 0; heat.position.set(0, Math.max(3, crown), 0.8); heat.scale.setScalar(Math.max(0.01, lit * (1 + 0.08 * Math.sin(t * 11))))
        if (dt && lit > 0.5 && Math.random() < 0.6) sparks.burst(isle.localToWorld(V(0, crown + 0.6, 0)), { n: 2, colors: ['#ffd24a', '#ff8a3c'], up: 2.2, speed: 0.6, gravity: -0.4, size: 0.04, life: 1.6 })
        crew.forEach((c, i) => { c.visible = t > 0; const joy = t > 5.4 && t < 12 ? 1 : 0; c.position.y = 0.2 + joy * 0.2 * Math.abs(Math.sin(t * 8 + i * 1.3)); face(c, -c.position.x, -c.position.z); c.rotation.z = t < 3.9 && t > 0 ? 0.12 * Math.sin(t * 8 + i) : 0 })
        flock.forEach((b, i) => { b.visible = t > 0; b.position.y = 0.02 * Math.sin(t * 3 + i) - 0.06 })
      },
      focus: 0.35, look: [0, 3.2, 0], photo: 7.2,
    })

    // ---------- Giske, and the road under the sea ----------
    const GX = 6.9, GZ = 11.7
    kit.area(root, '#d9cfae', [[GX - 1.7, GZ], [GX - 0.9, GZ - 1.3], [GX + 0.8, GZ - 1.35], [GX + 1.55, GZ - 0.3], [GX + 1, GZ + 1], [GX - 0.7, GZ + 1.1]], { h: 0.1 }); kit.area(root, '#97c46d', [[GX - 1.5, GZ], [GX - 0.8, GZ - 1.1], [GX + 0.7, GZ - 1.15], [GX + 1.35, GZ - 0.3], [GX + 0.85, GZ + 0.8], [GX - 0.6, GZ + 0.9]], { h: 0.17 })
    giske(world, GX - 0.05, GZ - 0.1, 0.165)
    kit.house(root, '#c8553d', GX - 1.07, GZ + 0.22, { w: 0.3, d: 0.4, h: 0.26, y: 0.16, turn: -0.3 }); kit.house(root, '#e6c36a', GX + 0.75, GZ - 0.8, { w: 0.34, d: 0.4, h: 0.26, y: 0.16, turn: 0.2 })
    // Ellingsøya in the north-east, where the first tunnel comes up. The road goes on under the next fjord to Valderøya and Giske.
    const EX = -8.4, EZ = 10
    kit.area(root, '#d9cfae', [[EX - 2.3, EZ - 0.5], [EX - 0.8, EZ - 1.35], [EX + 1.5, EZ - 1.65], [EX + 2.5, EZ - 0.5], [EX + 1.7, EZ + 0.9], [EX - 0.8, EZ + 1.2]], { h: 0.1 }); kit.area(root, '#97c46d', [[EX - 2, EZ - 0.4], [EX - 0.7, EZ - 1.15], [EX + 1.4, EZ - 1.45], [EX + 2.25, EZ - 0.45], [EX + 1.5, EZ + 0.7], [EX - 0.7, EZ + 0.95]], { h: 0.17 })
    for (const [c, x, z, t] of [['#c8553d', -0.9, 0.3, 0.2], ['#f4efe2', -0.35, -0.75, -0.2], ['#e6c36a', -1.35, -0.35, 0.3]] as [string, number, number, number][]) kit.house(root, c, EX + x, EZ + z, { w: 0.4, d: 0.46, h: 0.32, y: 0.16, turn: t })
    const mouthL = V(EX + 1.25, 0.16, EZ - 0.85), mouthR = V(-6.35, G, 5.6)
    for (const [m, s] of [[mouthL, -1], [mouthR, 1]] as [T.Vector3, number][]) {
      const g = kit.group(root, m.x, m.y, m.z); g.rotation.y = s < 0 ? -0.15 : 0.95
      const arch = (r: number): [number, number][] => [[-r, 0], ...Array.from({ length: 11 }, (_, i): [number, number] => [-Math.cos((i / 10) * Math.PI) * r, 0.1 + Math.sin((i / 10) * Math.PI) * r]), [r, 0]]
      kit.ball(g, '#88a868', 0.42, 0, 0, -0.32, 0.46, 0.36); kit.cut(g, '#d8d2c4', arch(0.29), 0.16, 0, 0, -0.03); kit.cut(g, '#1b1820', arch(0.215), 0.18, 0, 0, -0.03)
      }
    const lane = kit.path(root, '#6b6d76', [[mouthL.x + 0.02, mouthL.z - 0.1], [mouthL.x - 0.06, mouthL.z + 0.42], [EX + 0.75, EZ + 0.05], [EX + 0.1, EZ + 0.02], [EX - 0.6, EZ - 0.18], [EX - 0.95, EZ - 0.2]], 0.27, { y: 0.185 }).curve
    const under = kit.live(root), racer = kit.car(under, '#2f7fc0'), ferry = kit.live(under), queue = doll(ferry, '#e9b23b', { hair: '#6d4630' })
    kit.area(ferry, '#ffffff', [[-0.7, -0.24], [0.45, -0.24], [0.75, 0], [0.45, 0.24], [-0.7, 0.24]], { h: 0.2, soft: false, y: -0.03 }); kit.box(ferry, '#2f6f9e', 1.1, 0.04, 0.5, -0.12, 0.1, 0); kit.box(ferry, '#f4f1ea', 0.5, 0.2, 0.3, -0.35, 0.17, 0); kit.box(ferry, kit.window, 0.52, 0.08, 0.31, -0.35, 0.25, 0); kit.disk(ferry, '#c8372d', 0.06, 0.2, -0.45, 0.37, 0); queue.position.set(0.22, 0.17, 0); queue.scale.setScalar(1.15); queue.rotation.y = 0.3
    const deep = Array.from({ length: 9 }, () => { const g = kit.live(under); kit.disk(g, kit.lit('#ffe08a'), 0.17, 0.02, 0, 0, 0, 0.17, 14); return g }), look = [0, 1, 2].map((i) => { const f = kit.live(under); kit.ball(f, ['#8d9a6b', '#e08a3c', '#7f93a8'][i], 0.2, 0, 0, 0, 0.1, 0.07); kit.cone(f, ['#7c8a5c', '#c86f2a', '#64788c'][i], 0.09, 0.14, -0.18, -0.07, 0, 4); for (const s of [-1, 1]) { kit.ball(f, '#ffffff', 0.04, 0.12, 0.05, s * 0.05); kit.ball(f, '#1c1b26', 0.02, 0.14, 0.055, s * 0.075) } return f })
    const sip = doll(under, '#2f7fc0', { hair: '#2b2024' }); const mugs = kit.live(sip, 0.13, 0.3, 0.1); kit.disk(mugs, '#ffffff', 0.045, 0.08)
    const seabed = (k: number) => V(lerp(-6.5, mouthL.x + 0.05, k) + 0.25 * Math.sin(Math.PI * k), 0.03, lerp(6.85, 8.3, k))
    act('tunnel', under, {
      seconds: 10,
      cues: [[0.2, () => { sound.note(45, { dur: 0.8, voice: 'brass', vol: 0.12 }); sound.glide(120, 260, { dur: 0.9, type: 'sawtooth', vol: 0.05 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [1.7 + i * 0.27, () => sound.note(64 - 2 * Math.min(i, 8 - i), { voice: 'glass', vol: 0.12, dur: 0.3 })]), ...[2.2, 2.9, 3.6].map((s, i): Cue => [s, () => splash(seabed(0.12 + i * 0.36), 12)]), [4.4, () => sound.glide(260, 120, { dur: 0.7, type: 'sawtooth', vol: 0.05 })], [5.3, () => sound.tune('72:.5 76:.5 79', { bpm: 230, voice: 'glass' })], [8.2, () => sound.note(45, { dur: 0.8, voice: 'brass', vol: 0.12 })]],
      play(t) {
        under.visible = t > 0
        const out = 1 - ramp(t, 9.3, 9.8), sail = 0.12 * part(t, 0.3, 1.5) + 0.88 * part(t, 1.5, 8.2)
        ferry.position.set(lerp(-3.1, -5.05, sail), 0.02 * Math.sin(t * 3), lerp(7.85, 8.7, sail)); ferry.rotation.y = Math.PI + 0.4; ferry.scale.setScalar(Math.max(0.01, out)); queue.rotation.y = Math.PI + 0.3
        // Into the hill, under the fish, and up on the other island.
        const inn = part(t, 0.4, 1.6), up2 = 0.02 + 0.4 * ramp(t, 4.4, 5.5); racer.visible = (t < 1.6 || t > 4.4) && out > 0.02
        const g = t < 3 ? V(mouthR.x + lerp(0.95, -0.08, inn), G + 0.02, mouthR.z + lerp(0.68, -0.06, inn)) : lane.getPointAt(up2).setY(0.19), way = lane.getTangentAt(up2); racer.position.copy(g); racer.rotation.y = t < 3 ? Math.PI - 0.62 : Math.atan2(-way.z, way.x); racer.scale.setScalar(0.9 * Math.max(0.01, out))
        deep.forEach((l, i) => { const s = 1.7 + i * 0.27; show(l, hold(t, s, s + 0.15, 4.4, 5.2), 0.6 + 0.8 * hold(t, s, s + 0.15, s + 0.3, s + 0.7)); l.position.copy(seabed((i + 0.5) / 9)) })
        look.forEach((f, i) => { const s = 2.2 + i * 0.7, k = hop(t, s, s + 1.1); f.visible = k > 0; f.position.copy(seabed(0.12 + i * 0.36)).add(V(0.25 - 0.5 * part(t, s, s + 1.1), 0.75 * k - 0.1, 0.1)); f.rotation.set(0, Math.PI, lerp(-0.9, 0.9, part(t, s, s + 1.1))); f.scale.setScalar(1.35) })
        show(sip, pop(part(t, 5.3, 5.7)) * out, 1.35); sip.position.set(mouthL.x + 0.12, 0.17, mouthL.z + 0.85); sip.rotation.y = 0.6; mugs.position.y = 0.3 + 0.09 * Math.max(0, Math.sin(t * 2.5)); sip.rotation.z = t > 8.2 ? 0.1 * Math.sin(t * 9) : 0
      },
      focus: 0.24, look: [-6.9, 0.5, 7.7],
    })

    // ---------- Hessa, and the aquarium on its shore ----------
    // The next island west of the town, with the hill Sukkertoppen, "the sugarloaf".
    kit.area(root, stone, [[7.5, 7.3], [8.1, 6.5], [9.3, 6.2], [10.5, 6.8], [11, 8], [10.95, 9.3], [9.4, 10], [7.8, 9.5]], { h: G }); kit.area(root, grass, [[7.75, 7.3], [8.25, 6.7], [9.3, 6.4], [10.35, 6.95], [10.75, 8], [10.45, 8.7], [9.3, 8.9], [8.1, 8.8]], { h: G + 0.015 })
    kit.hill(root, 9.35, 7.3, 0.95, 1.15, { colors: ['#7fb25f', '#6ea355', '#939a90'], seed: 7, rough: 0.1, peak: 1.2 })
    for (const [c, x, z, t] of [['#f4efe2', 8.28, 7.12, 0.4], ['#c8553d', 8.8, 6.55, -0.2], ['#e6c36a', 10.45, 7.6, 0.3]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.38, d: 0.44, h: 0.32, y: G, turn: t })
    const seapark = kit.live(root, 9.55, G, 8.65), pool = kit.glow('#2f8fc0', '#58bdec')
    // An open tank instead of a closed one, so that you can see what goes on inside.
    kit.box(seapark, '#8f8b82', 2, 0.07, 0.78); kit.box(seapark, pool, 1.8, 0.66, 0.05, 0, 0.07, -0.3); kit.box(seapark, '#e6d9b0', 1.8, 0.03, 0.62, 0, 0.07, 0)
    for (const s of [-1, 1]) { kit.box(seapark, '#a39e92', 0.12, 0.78, 0.76, s * 0.94, 0, 0); kit.box(seapark, pool, 0.02, 0.6, 0.6, s * 0.87, 0.07, 0) }
    kit.box(seapark, '#a39e92', 2.2, 0.62, 0.3, 0, 0.2, -0.5); kit.box(seapark, '#5a4a42', 2.3, 0.07, 0.42, 0, 0.8, -0.52); kit.box(seapark, '#dff1f6', 1.76, 0.03, 0.03, 0, 0.72, 0.36)
    for (const [x, z, h] of [[-0.7, -0.15, 0.42], [-0.6, -0.2, 0.3], [0.68, -0.18, 0.38], [0.76, -0.05, 0.24]]) kit.cone(seapark, '#5f7f3a', 0.05, h, x, 0.09, z, 5)
    kit.ball(seapark, '#7f8580', 0.13, 0.45, 0.12, -0.15, 0.1); kit.ball(seapark, '#99a09a', 0.09, -0.4, 0.11, -0.1, 0.07)
    const swimmer = (c: string, dark: string, size: number) => { const f = kit.live(seapark); kit.ball(f, c, 0.12, 0, 0, 0, 0.065, 0.045); kit.cone(f, dark, 0.055, 0.09, -0.11, 0, 0, 4).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(f, '#1c1b26', 0.013, 0.085, 0.015, s * 0.032); f.scale.setScalar(size); return f }
    const shoal = ['#c3d3dc', '#e08a3c', '#c3d3dc', '#f2c14a', '#c3d3dc', '#e2705a'].map((c, i) => swimmer(c, i % 2 ? '#b5532e' : '#8fa3b0', 0.8 + 0.3 * dice(i, 6))), boss = swimmer('#8d9a6b', '#6d7a4e', 2.1)
    const keeper = doll(seapark, '#1f2230', { trousers: '#1f2230', hair: '#1f2230' }), pail = kit.live(seapark); kit.box(keeper, '#bfe4f2', 0.13, 0.06, 0.04, 0, 0.42, 0.075); kit.rod(keeper, '#f2c14a', [0, 0.16, -0.1], [0, 0.34, -0.1], 0.04); kit.disk(pail, '#e2453a', 0.055, 0.1, 0, -0.05, 0, 0.075, 12)
    const toss = limb(keeper, '#1f2230', 1, 0.15), guests = [['#e9b23b', '#6d4630'], ['#5aa0d8', '#e0b04a'], ['#d8573c', '#2b2024']].map(([c, hair], i) => { const g = doll(seapark, c, { hair }); g.position.set(-0.75 + i * 0.36, 0, 0.72 + 0.08 * (i % 2)); g.rotation.y = Math.PI + 0.2 * (i - 1); return g })
    const penguins = [0, 1, 2].map((i) => { const g = kit.live(seapark, 0.52 + i * 0.24, 0, 0.76 - 0.13 * (i % 2)); kit.ball(g, '#22242e', 0.08, 0, 0.12, 0, 0.12); kit.ball(g, '#ffffff', 0.066, 0, 0.11, 0.025, 0.1); kit.ball(g, '#22242e', 0.055, 0, 0.255, 0); kit.cone(g, '#ff9a3c', 0.018, 0.06, 0, 0.25, 0.045, 5).rotation.x = Math.PI / 2; return g })
    act('seapark', seapark, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('79:.5 76:1', { bpm: 200, voice: 'glass' })], [1.5, () => splash(seapark.localToWorld(V(-0.25, 0.75, 0.05)), 20)], ...[2.6, 3.4, 4.2].map((s, i): Cue => [s, () => sound.note(72 + i * 3, { voice: 'glass', dur: 0.3, vol: 0.12 })]), [5.2, () => { sound.glide(180, 420, { dur: 0.4, vol: 0.12 }); sound.note(40, { voice: 'brass', dur: 0.4, vol: 0.12 }) }], [6.4, () => sound.tune('60:.5 63:.5 60:.5 57:1.5', { bpm: 220, voice: 'wood', vol: 0.15 })], [8.9, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 240, voice: 'brass', vol: 0.07 })]],
      play(t) {
        // In she goes with a bucket of lunch. Everybody comes. One of them takes the bucket as well.
        const dive = part(t, 1, 1.8), leave = part(t, 9.2, 10), feed = hold(t, 2.2, 2.8, 5, 5.6), stolen = t > 5.3 && t < 9.4
        keeper.position.set(lerp(-0.6, -0.1, dive), lerp(0.87, 0.16, ramp(dive, 0.2, 1)) + 0.25 * hop(t, 1, 1.6) + (t > 1.8 && t < 9.2 ? 0.02 * Math.sin(t * 2.5) : 0), lerp(-0.5, 0.05, dive)); if (leave > 0) keeper.position.set(lerp(-0.1, -0.6, leave), lerp(0.16, 0.87, ramp(leave, 0, 0.7)), lerp(0.05, -0.5, leave))
        keeper.scale.setScalar(0.95); keeper.rotation.y = 0.5 * Math.sin(t * 0.9) * hold(t, 2, 2.4, 8.8, 9.2); toss.rotation.x = -1.4 - 0.5 * Math.sin(t * 7) * feed - 0.9 * hold(t, 5.6, 5.9, 8.4, 8.8) + 0.35 * Math.sin(t * 15) * hold(t, 5.8, 6, 8.2, 8.5)
        const hand = keeper.position.clone().add(V(0.17, 0.2, 0.14)), a = t * 1.1, bx = 0.66 * Math.cos(a), bz = 0.14 * Math.sin(a), grab = hold(t, 4.6, 5.2, 5.4, 6.2)
        boss.position.set(lerp(bx, hand.x - 0.16, grab), lerp(0.33 + 0.1 * Math.sin(a * 0.7), hand.y, grab), lerp(bz + 0.05, hand.z, grab)); boss.rotation.y = grab > 0.5 ? 0 : Math.atan2(-0.3 * Math.cos(a), -Math.sin(a))
        if (stolen) { pail.position.copy(boss.position).add(V(Math.cos(boss.rotation.y) * 0.22, 0.01, -Math.sin(boss.rotation.y) * 0.22)); pail.rotation.set(0, boss.rotation.y, Math.PI / 2) } else { pail.position.copy(hand); pail.rotation.set(0, 0, 0) }
        shoal.forEach((f, i) => { const b = t * (0.8 + 0.12 * i) + i * 1.05, r = lerp(1, 0.33, feed), x = 0.7 * Math.cos(b) * r + 0.05 * feed, z = 0.2 * Math.sin(b); f.position.set(x, lerp(0.2 + 0.42 * dice(i, 2), 0.36 + 0.05 * i, feed), z + 0.06 * feed); f.rotation.y = Math.atan2(-Math.cos(b) * 0.4, -Math.sin(b)) })
        const joy = hold(t, 5.4, 5.7, 7.6, 8); guests.forEach((g, i) => (g.position.y = 0.1 * Math.abs(Math.sin(t * 8 + i)) * joy)); penguins.forEach((p, i) => { p.rotation.z = 0.16 * Math.sin(t * 6 + i * 2); p.rotation.y = 0.5 * Math.sin(t * 0.8 + i) })
      },
      idle(t) { const a = t * 0.5; boss.position.set(0.6 * Math.cos(a), 0.3, 0.12 * Math.sin(a)); boss.rotation.y = Math.atan2(-0.3 * Math.cos(a), -Math.sin(a)); shoal.forEach((f, i) => { const b = t * (0.4 + 0.06 * i) + i * 1.05; f.position.set(0.7 * Math.cos(b), 0.2 + 0.42 * dice(i, 2), 0.2 * Math.sin(b)); f.rotation.y = Math.atan2(-Math.cos(b) * 0.4, -Math.sin(b)) }); penguins.forEach((p, i) => (p.rotation.z = 0.1 * Math.sin(t * 2.4 + i * 2))) },
      focus: 0.16, look: [0, 0.4, 0.2], walk: [[0, -20, 33, 1]],
    })

    // ---------- Godøya, with the lighthouse at Alnes ----------
    kit.area(root, '#a9a59b', [[9, 11.05], [9.4, 10.55], [10.3, 10.3], [10.95, 10.75], [10.75, 11.35], [10.05, 11.75], [9.3, 11.6]], { h: 0.14 }); kit.area(root, '#97c46d', [[9.15, 11.05], [9.5, 10.68], [10.28, 10.45], [10.8, 10.8], [10.6, 11.25], [9.98, 11.55], [9.4, 11.42]], { h: 0.2 })
    alnes(world, 9.9, 10.98, 0.195)
    for (const [c, x, z, t] of [['#f4efe2', 10.52, 10.88, -0.3], ['#c8553d', 9.36, 11.06, 0.4]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.26, d: 0.3, h: 0.22, y: 0.19, turn: t })

    // ---------- Vigra, the flat island with the airport ----------
    // North-north-west of the town. The runway points east-north-east, which is to the left here and slightly back.
    const vigra = kit.group(root, -3, 0, 13.1); vigra.rotation.y = -0.14
    kit.area(vigra, '#d9cfae', [[-2, 0], [-1.4, -0.75], [0.4, -0.85], [1.6, -0.6], [1.95, 0.05], [1.2, 0.7], [-0.6, 0.85], [-1.7, 0.6]], { h: 0.1 }); kit.area(vigra, '#97c46d', [[-1.85, 0], [-1.3, -0.62], [0.4, -0.7], [1.45, -0.5], [1.78, 0.05], [1.1, 0.57], [-0.6, 0.7], [-1.55, 0.48]], { h: 0.17 })
    kit.box(vigra, '#5d6068', 3.1, 0.015, 0.34, 0, 0.17, 0.12); for (let i = 0; i < 9; i++) kit.box(vigra, '#f4f1ea', 0.16, 0.012, 0.03, -1.3 + i * 0.32, 0.178, 0.12)
    kit.box(vigra, '#5d6068', 0.76, 0.012, 0.46, 0.1, 0.17, -0.22); kit.box(vigra, '#e8eaec', 0.75, 0.2, 0.2, 0.1, 0.17, -0.55); kit.box(vigra, kit.window, 0.68, 0.08, 0.21, 0.1, 0.22, -0.545)
    kit.box(vigra, '#dfe3e6', 0.1, 0.42, 0.1, 0.6, 0.17, -0.52); kit.box(vigra, kit.window, 0.15, 0.09, 0.15, 0.6, 0.56, -0.52)
    for (let i = 0; i < 7; i++) for (const z of [-0.09, 0.33]) kit.ball(vigra, kit.glow('#fff0b0', '#e9e4d4'), 0.022, -1.5 + i * 0.5, 0.19, z)
    for (const [c, x, z] of [['#c8553d', -1.08, -0.42], ['#f4efe2', 1.15, -0.36], ['#e6c36a', -0.6, -0.46]] as [string, number, number][]) kit.house(vigra, c, x, z, { w: 0.28, d: 0.34, h: 0.22, y: 0.16, turn: 0.2 })
    const plane = kit.live(vigra); kit.ball(plane, '#fbfcfd', 0.3, 0, 0.1, 0, 0.065, 0.065); kit.box(plane, '#dfe5ea', 0.13, 0.015, 0.62, 0, 0.09, 0); kit.box(plane, '#dfe5ea', 0.07, 0.015, 0.24, -0.25, 0.14, 0); kit.cut(plane, '#1f3468', [[-0.32, 0.12], [-0.17, 0.12], [-0.27, 0.3], [-0.34, 0.3]], 0.02)
    for (const s of [-1, 1]) kit.ball(plane, '#8f99a3', 0.06, 0.04, 0.06, s * 0.17, 0.03, 0.03)
    plane.rotation.order = 'YZX'
    every((t) => {
      // In from the sea in the west, a stop by the terminal, and out again to the east.
      // Nose in to the terminal, and pushed back again.
      const k = t % 46, land = part(k, 0, 9), go = part(k, 30, 39), gate = hold(k, 12.2, 15, 27, 30)
      const x = k < 14 ? lerp(9, 1.35, land) - 0.9 * ramp(k, 8.4, 12.5) - 0.35 * gate : 0.45 - 0.35 * gate - 9.85 * go ** 1.8
      const y = 0.18 + 3.4 * (1 - ramp(k, 0, 9)) + 3.6 * ramp(k, 34, 39.5)
      plane.visible = k < 39.5
      plane.position.set(x, y, 0.12 - 0.18 * gate); plane.rotation.set(0, Math.PI - (Math.PI / 2) * gate, k < 9 ? -0.13 * (1 - ramp(k, 7.4, 9)) + 0.09 * hold(k, 7, 8, 8.8, 9.6) : 0.3 * ramp(k, 34, 35.5))
      plane.scale.setScalar(Math.max(0.01, ramp(k, 0, 1.5) * (1 - ramp(k, 38, 39.5))))
    })

    // The coastal ship is in, on the outside of the harbour.
    { const g = kit.live(root, 4.99, 0.02, 9.11); vehicles.coastalShip(kit, g); g.rotation.y = 0.22; vehicles.quay(kit, root, 4.9, 8.71, 0.22, 2.3, 0.36, G); g.scale.setScalar(4) }
    // In from the west and round the islets, and out again to the east.
    world.waters('coast', { lane: sketch([[-22, 9.5], [-12, 13], [-4, 14.6], [2, 14.4], [3.4, 12.6], [3.3, 10.6], [3.65, 9.75], [4.25, 9.275], [4.99, 9.11, 'Ålesund', [0.22, 0.98]], [4.25, 9.275], [3.65, 9.8], [3.3, 10.8], [3.6, 12.7], [7, 14], [12, 13.4], [21, 9]]), size: 4, far: 2.6 })

    // ---------- streets and everyday traffic ----------
    const tar = '#6b6d76', main: P2[] = [[-6.42, 5.55], [-5.95, 5.9], [-5.4, 6.44], [-4.4, 6.85], [-3.58, 6.58], [-3.1, 6.13], [-2.3, 5.85], [-1.65, 5.4], [-1.28, 4.65], [-0.62, 4.29], [0.02, 4.35]], west: P2[] = [[1.5, 4.88], [2.3, 5.06], [3.35, 5.05], [4.15, 5.24], [4.68, 5.76], [5, 6.33], [5.6, 6.58], [6.2, 6.95]], hessa: P2[] = [[7.75, 7.42], [7.85, 8.1], [7.95, 8.75], [8.12, 9.12]]
    for (const p of [main, west, hessa, [[-1.28, 4.65], [-0.92, 3.7], [-0.95, 2.7], [-1.4, 1.9], [-2.3, 1.55], [-4.2, 1.55], [-5.6, 1.35], [-5.9, 0.6], [-5.75, -0.5], [-5.4, -1.4], [-4.6, -2.05], [-3.75, -2.3]] as P2[]]) kit.path(root, tar, p, 0.29, { y: G + 0.03 })
    kit.disk(root, tar, 0.34, 0.029, 8.2, G, 9.3)
    // Steinvåg bridge, high enough for the fishing boats.
    const strait2 = new T.CatmullRomCurve3([V(6.05, G + 0.03, 6.88), V(6.5, 0.45, 7.02), V(6.98, 0.58, 7.17), V(7.45, 0.45, 7.32), V(7.85, G + 0.03, 7.46)])
    for (let i = 0; i < 14; i++) { const a = strait2.getPointAt(i / 14), b = strait2.getPointAt((i + 1) / 14), d = b.clone().sub(a), g = kit.group(root, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YXZ'); kit.box(g, tar, d.length() + 0.02, 0.05, 0.28, 0, -0.045, 0); for (const s of [-1, 1]) kit.box(g, '#d9dde2', d.length() + 0.02, 0.06, 0.02, 0, 0, s * 0.14) }
    for (const k of [0.36, 0.64]) { const v = strait2.getPointAt(k); kit.box(root, '#b7bcc4', 0.1, v.y + 0.05, 0.22, v.x, -0.1, v.z) }
    const lap = new T.CatmullRomCurve3([V(-6.62, G + 0.04, 5.41), ...main.map(([x, z]) => V(x, G + 0.04, z)), V(0.76, G + 0.04, 4.62), ...west.slice(0, -1).map(([x, z]) => V(x, G + 0.04, z)), ...strait2.points.map((v) => v.clone().setY(v.y + 0.01)), ...hessa.slice(1).map(([x, z]) => V(x, G + 0.04, z))])
    // One lane out on the right, round the car park at the aquarium, and home on the other side: in and out of the tunnel.
    const lanes = [0, 1].flatMap((back) => [...Array.from({ length: 91 }, (_, i) => { const k = (back ? 90 - i : i) / 90, v = lap.getPointAt(k), d = lap.getTangentAt(k), s = back ? -0.068 : 0.068; return V(v.x - d.z * s, v.y, v.z + d.x * s) }), ...(back ? [] : [2.9, 2.2, 1.5, 0.8, 0.1].map((a) => V(8.2 + 0.18 * Math.cos(a), G + 0.04, 9.3 + 0.18 * Math.sin(a))))])
    const drive = new T.CatmullRomCurve3(lanes); drive.arcLengthDivisions = 1500
    const cars = ['#e2b04a', '#4f8fc0', '#d8573c', '#f4f1ea'].map((c) => kit.car(root, c))
    // Boats that are simply on their way: round the bay behind the town, and past the drying rocks in front of it.
    const boats = [['#c8372d', 3.4, -0.7, 2.7, 0.9], ['#2f6f9e', 1.3, 16.4, 2.3, 0.45]].map(([c, x, z, a, b]) => ({ g: kit.boat(root, 0, 0, { len: 0.95, color: c as string }), x: x as number, z: z as number, a: a as number, b: b as number }))
    const sails = [[4.55, 10.9, 0.5, '#f7f5ee'], [-4.1, 10.5, -0.4, '#ffd9a0'], [6.4, 0.9, 0.9, '#f7f5ee']].map(([x, z, turn, c]) => { const g = kit.boat(root, x as number, z as number, { len: 0.7, color: '#f4f1ea', cabin: '', turn: turn as number }); kit.rod(g, '#8a6a4c', [0.05, 0.1, 0], [0.05, 1, 0], 0.014); kit.cut(g, c as string, [[0.02, 0.2], [0.02, 0.96], [-0.32, 0.22]], 0.012); kit.cut(g, '#c8372d', [[0.08, 0.22], [0.08, 0.8], [0.32, 0.22]], 0.012); return g })
    every((t) => {
      cars.forEach((c, i) => { const w = (t * 0.011 + i * 0.25) % 1, v = drive.getPointAt(w), d = drive.getTangentAt(w); c.position.copy(v); c.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YXZ'); c.scale.setScalar(0.52); c.visible = !bygone && !(under.visible && Math.hypot(v.x - mouthR.x, v.z - mouthR.z) < 1.5) })
      boats.forEach(({ g, x, z, a, b }, i) => { const k = t * 0.09 + i * 2; g.position.set(x + a * Math.cos(k), 0.015 * Math.sin(t * 2 + i), z + b * Math.sin(k)); g.rotation.y = Math.atan2(-b * Math.cos(k), -a * Math.sin(k)) })
      sails.forEach((g, i) => { g.rotation.z = 0.06 * Math.sin(t * 1.1 + i * 2); const [x, z] = [[4.55, 10.9], [-4.1, 10.5], [6.4, 0.9]][i], k = t * 0.1 + i * 2; g.position.set(x + 0.55 * Math.cos(k), 0, z + 0.3 * Math.sin(k)); g.rotation.y = Math.atan2(-0.3 * Math.cos(k), -0.55 * Math.sin(k)) })
    })

    // ---------- room 47 ----------
    const molja = kit.live(root, 1.25, 0.12, 9.15), red = '#c8372d', white = '#f7f5ee'; molja.scale.setScalar(1.75)
    kit.disk(molja, '#d3cab8', 0.27, 0.1); kit.disk(molja, red, 0.19, 0.4, 0, 0.1, 0, 0.17, 16); kit.disk(molja, white, 0.178, 0.12, 0, 0.27, 0, 0.176, 16); kit.box(molja, '#5a3a2c', 0.08, 0.13, 0.04, 0, 0.1, 0.17); kit.box(molja, kit.window, 0.05, 0.06, 0.03, 0, 0.3, 0.17); kit.disk(molja, white, 0.205, 0.03, 0, 0.5, 0, 0.205, 16)
    const cap = kit.live(molja, -0.19, 0.53, 0); { const c = kit.group(cap, 0.19, 0, 0); kit.disk(c, kit.glow('#ffe08a', '#cfe4ea'), 0.11, 0.13, 0, 0, 0, 0.11, 12); kit.cone(c, red, 0.17, 0.15, 0, 0.13, 0, 14); kit.ball(c, '#e2b04a', 0.02, 0, 0.29, 0); kit.halo(c, '#ffe08a', 0.8, 0, 0.06, 0.06, { strength: 0.5 }) }
    const bed = kit.live(molja), guest = kit.live(bed); kit.disk(bed, white, 0.19, 0.05, 0, 0, 0, 0.19, 16); kit.disk(bed, '#2f6f9e', 0.195, 0.03, 0, 0.04, 0, 0.185, 16); kit.ball(guest, '#f4f1ea', 0.075, 0, 0.1, -0.02, 0.09, 0.06); kit.ball(guest, '#f0c09a', 0.068, 0, 0.235, 0); for (const s of [-1, 1]) kit.ball(guest, '#241d2b', 0.009, s * 0.026, 0.24, 0.063)
    kit.cone(guest, '#2f6f9e', 0.07, 0.17, 0, 0.27, -0.01, 10).rotation.x = -0.35; kit.ball(guest, white, 0.022, 0, 0.43, -0.07); const yawn = [-1, 1].map((s) => { const a = kit.live(guest, s * 0.07, 0.15, 0); kit.rod(a, '#f4f1ea', [0, 0, 0], [s * 0.02, -0.1, 0], 0.02); kit.ball(a, '#f0c09a', 0.022, s * 0.022, -0.115, 0); return a })
    const service = kit.live(root), waiter = doll(service, '#22242e', { hair: '#2b2024', trousers: '#22242e' }), arm = limb(waiter, '#22242e', 1, 0.27), tray = kit.live(waiter, 0.13, 0.62, 0.1), dome = kit.live(tray), catchy = kit.live(tray), surge = kit.live(service)
    kit.box(waiter, '#ffffff', 0.07, 0.13, 0.03, 0, 0.2, 0.075); kit.box(waiter, '#c8372d', 0.05, 0.02, 0.03, 0, 0.335, 0.075); arm.rotation.set(-2.85, 0, 0.12); kit.disk(tray, '#c3ccd3', 0.15, 0.015, 0, 0, 0, 0.16, 18); kit.disk(tray, '#ffffff', 0.03, 0.05, 0.09, 0.015, 0.05); kit.ball(dome, '#dfe6ea', 0.1, 0, 0.02, 0, 0.09); kit.ball(dome, '#e2b04a', 0.018, 0, 0.115, 0)
    kit.ball(catchy, '#8fa9b8', 0.09, 0, 0.06, 0, 0.045, 0.035); kit.cone(catchy, '#64788c', 0.04, 0.07, -0.09, 0.03, 0, 4); for (const s of [-1, 1]) kit.ball(catchy, '#1c1b26', 0.012, 0.055, 0.075, s * 0.03)
    { // a breaker that leans in over the stones
      const w = kit.group(surge); w.rotation.y = Math.PI / 2
      for (let i = 0; i < 13; i++) {
        const k = 0.4 + 0.6 * Math.sin(((i + 0.5) / 13) * Math.PI), at = -0.54 + i * 0.09
        kit.cut(w, i % 2 ? '#2f86ad' : '#358db4', ([[-0.62, -0.3], [-0.42, 0.06], [-0.22, 0.24], [-0.05, 0.44], [0.12, 0.58], [0.3, 0.6], [0.42, 0.48], [0.26, 0.47], [0.14, 0.35], [0.13, 0.15], [0.22, -0.3]] as [number, number][]).map(([u, v]) => [u * (0.7 + 0.3 * k), v * k]), 0.092, 0, 0, at)
        kit.ball(w, '#ffffff', 0.07 + 0.04 * dice(i), (0.24 + 0.1 * dice(i, 2)) * (0.7 + 0.3 * k), 0.58 * k, at, 0.055)
      }
    }
    const pier = new T.CatmullRomCurve3([V(3.35, 0.24, 8.5), V(2.75, 0.17, 8.95), V(2.2, 0.16, 9.16), V(1.88, 0.16, 9.2)])
    secret('room47', molja, {
      seconds: 10.5,
      cues: [[0.3, () => sound.tune('79:.5 84', { bpm: 200, voice: 'bell', vol: 0.09 })], ...Array.from({ length: 6 }, (_, i): Cue => [0.7 + i * 0.45, () => sound.note(60 + (i % 2) * 3, { voice: 'wood', vol: 0.09, dur: 0.1 })]), [2.7, () => splash([2.4, 0.5, 9.4], 46)], [4.4, () => sound.glide(300, 760, { dur: 0.3, vol: 0.12 })], [5.1, () => sound.glide(240, 420, { dur: 0.7, type: 'triangle', vol: 0.08 })], [6.4, () => sound.tune('72:.3 76:.3 79:.3 84:1', { bpm: 230, voice: 'glass', vol: 0.12 })], [7, () => sound.glide(700, 260, { dur: 0.35, vol: 0.1 })], ...[7.4, 7.8, 8.2].map((s): Cue => [s, () => sound.hiss({ from: 1200, to: 700, dur: 0.12, vol: 0.12 })])],
      play(t) {
        // Breakfast is on its way to the smallest room in town. So is a wave.
        const k = part(t, 0.4, 3.9), v = pier.getPointAt(Math.min(1, k)), d = pier.getTangentAt(Math.min(1, k)), out = 1 - ramp(t, 9.6, 10.1), wet = hold(t, 2.5, 2.8, 3.4, 3.8)
        show(waiter, hold(t, 0.1, 0.4, 9.6, 10.1), 1.35); waiter.position.copy(v); waiter.position.y += 0.03 * Math.abs(Math.sin(t * 9)) * (k < 1 ? 1 : 0); face(waiter, k < 1 ? d.x : -0.6, k < 1 ? d.z : 0.5); waiter.rotation.z = 0.2 * Math.sin(t * 20) * wet
        surge.visible = t > 2.1 && t < 3.6; surge.position.set(2.35, -0.68 + 0.68 * hop(t, 2.1, 3.6), 9.95 - 0.45 * part(t, 2.1, 2.9)); surge.rotation.y = 0.35
        cap.rotation.z = 1.9 * ramp(t, 4.4, 4.9) * (1 - ramp(t, 9.5, 10.1)) + 0.12 * boing(t, 4.9, 14, 5) * out
        const up = ramp(t, 4.5, 5.1) * (1 - ramp(t, 9.2, 9.7)); show(bed, up > 0.02 ? 1 : 0); bed.position.y = 0.36 + 0.17 * up; guest.position.y = -0.12 + 0.12 * up
        yawn.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (2.5 * hold(t, 5.1, 5.5, 6.1, 6.4) + (t > 7 && t < 9 ? 2 + 0.4 * Math.sin(t * 18) : 0)))); guest.rotation.y = lerp(0, 0.7, ramp(t, 5.9, 6.3)); guest.rotation.x = -0.25 * hold(t, 5.1, 5.5, 6, 6.3)
        const open = ramp(t, 6.4, 6.7) * (1 - ramp(t, 9.2, 9.5)); dome.position.set(-0.13 * open, 0.03 * open, 0); dome.rotation.z = 1.35 * open; catchy.visible = open > 0.02; catchy.position.y = 0.1 * Math.abs(Math.sin(t * 8)) * open; catchy.rotation.z = 0.7 * Math.sin(t * 16) * open
      },
      focus: 0.2, look: [0.28, 0.45, 0.05], photo: 7.3,
    })

    // ---------- Langevåg, across the strait: a jumper for Greenland ----------
    const mill = kit.live(root, VILLAGE.x, VILLAGE.y, VILLAGE.z), brick = '#b5563c'
    for (const [c, x, z, t] of [['#f4efe2', -1.3, -0.1, 0.3], ['#e6c36a', -3.2, -0.02, -0.2], ['#8fb0c4', 1.5, -0.2, 0.2], ['#f4efe2', 2.15, 0.05, -0.2], ['#c8553d', -1.94, -0.05, 0.1], ['#f4efe2', -2.56, 0.05, 0.2], ['#e6c36a', 2.8, -0.02, 0.2]] as [string, number, number, number][]) { const wx = VILLAGE.x + x, wz = VILLAGE.z + z; kit.house(root, c, wx, wz, { w: 0.4, d: 0.46, h: 0.32, y: Math.max(0.1, height(wx, wz)) - 0.03, turn: t }) }
    kit.box(mill, brick, 1.5, 0.62, 0.6, 0, 0, -0.25); kit.box(mill, '#efe6d3', 1.56, 0.05, 0.66, 0, 0.6, -0.25); for (let i = 0; i < 3; i++) { const g = kit.group(mill, -0.5 + i * 0.5, 0.62, -0.25); kit.cut(g, '#59606e', [[-0.25, 0], [0.25, 0], [0.25, 0.06], [-0.25, 0.27]], 0.6) }
    for (let i = 0; i < 5; i++) kit.box(mill, kit.window, 0.16, 0.17, 0.03, -0.56 + i * 0.28, 0.34, 0.05); for (const x of [-0.5, 0.5]) kit.box(mill, '#3a2a26', 0.27, 0.27, 0.03, x, 0, 0.05); kit.disk(mill, brick, 0.09, 1.25, 0.95, 0, -0.35, 0.065, 12); kit.disk(mill, '#efe6d3', 0.075, 0.07, 0.95, 1.2, -0.35, 0.075, 12)
    const yarn = kit.live(mill, 0, 0.86, 0.02); kit.rod(mill, '#3a2a26', [0, 0.6, 0.02], [0, 0.86, 0.02], 0.018); kit.ball(yarn, '#f4f1ea', 0.13); for (const a of [0, 1, 2]) { const m = kit.disk(yarn, '#c3bcae', 0.133, 0.012, 0, 0, 0, 0.133, 20); m.rotation.set(a, 0, a * 1.3); m.position.set(0, 0, 0) }
    const sheep = kit.live(mill), fleece = kit.live(sheep), bare = kit.live(sheep), tiny = kit.live(sheep), pink = '#eebfae'
    kit.ball(bare, pink, 0.13, 0, 0.23, 0, 0.09, 0.08); kit.ball(bare, '#3a3230', 0.062, 0.17, 0.31, 0, 0.055, 0.045); for (const s of [-1, 1]) { kit.ball(bare, '#ffffff', 0.016, 0.205, 0.335, s * 0.026); kit.ball(bare, '#3a3230', 0.03, 0.14, 0.34, s * 0.06, 0.013, 0.025); for (const u of [-0.07, 0.07]) kit.rod(bare, '#3a3230', [u, 0.2, s * 0.045], [u, 0, s * 0.045], 0.015) }
    for (let i = 0; i < 9; i++) kit.ball(fleece, i % 2 ? '#f4f1ea' : '#e9e4d6', 0.09, -0.02 + 0.1 * Math.cos(i * 0.7), 0.25 + 0.05 * Math.sin(i * 2.1), 0.075 * Math.sin(i * 0.7), 0.085, 0.08); kit.ball(fleece, '#f4f1ea', 0.13, -0.02, 0.27, 0, 0.12, 0.11)
    const pattern = (p: T.Object3D, r: number, y: number, h: number) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) if ((i + j) % 2) { const a = (i / 10) * TAU; kit.ball(p, '#f4f1ea', 0.011, Math.cos(a) * r, y + (j / 4) * h, Math.sin(a) * r) } }
    kit.disk(tiny, '#23356b', 0.1, 0.17, 0, 0, 0, 0.1, 14); pattern(tiny, 0.102, 0.03, 0.14); tiny.rotation.z = -Math.PI / 2; tiny.position.set(-0.09, 0.23, 0)
    const nansen = kit.live(mill), polar = doll(nansen, '#23356b', { hair: '#d9b45a', hat: '#6b5a44', trousers: '#5a5348' }); pattern(polar, 0.1, 0.17, 0.13); kit.ball(polar, '#d9b45a', 0.04, 0, 0.395, 0.075, 0.018, 0.02)
    const poles = [-1, 1].map((s) => { const a = limb(polar, '#23356b', s); kit.rod(a, '#8a6a4c', [s * 0.03, -0.12, 0], [s * 0.05, -0.38, 0.12], 0.01); return a }); for (const s of [-1, 1]) kit.box(nansen, '#c99a5c', 0.045, 0.015, 0.62, s * 0.05, 0, 0.05); kit.flag(nansen, -0.02, 0.2, -0.16, { h: 0.55 })
    const smoke = Array.from({ length: 5 }, () => { const p = kit.live(mill); kit.ball(p, '#f1f1f4', 0.1); return p })
    secret('devold', mill, {
      seconds: 11,
      cues: [[0.5, () => sound.glide(420, 330, { dur: 0.35, type: 'sawtooth', vol: 0.06 })], ...Array.from({ length: 12 }, (_, i): Cue => [2.1 + i * 0.17, () => sound.note(i % 2 ? 55 : 62, { voice: 'wood', vol: 0.12, dur: 0.08 })]), [4.3, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 230, voice: 'brass', vol: 0.09 })], [5.2, () => sound.hiss({ from: 1800, to: 900, dur: 1.8, vol: 0.09 })], [5.6, () => sound.glide(520, 400, { dur: 0.5, type: 'sawtooth', vol: 0.06 })], [7.9, () => { sound.glide(300, 700, { dur: 0.2, vol: 0.1 }); sound.tune('79:.5 84:1', { bpm: 240, voice: 'glass', delay: 0.2 }) }]],
      play(t) {
        // In goes a sheep. Out come a jumper with an explorer in it, and a rather cold sheep.
        const enter = part(t, 0.3, 1.9), gone = t > 1.95 && t < 5.2, back = part(t, 5.2, 6), out = 1 - ramp(t, 10, 10.5)
        const from = V(-1.05, 0, 0.55), inn = V(-0.5, 0, 0.12), exit = V(0.5, 0, 0.12), stand = V(0.42, 0, 0.62)
        show(sheep, t > 0 && !gone ? (t < 2 ? ramp(t, 0.1, 0.4) : out) : 0, 1.15); sheep.position.lerpVectors(t < 2 ? from : exit, t < 2 ? inn : stand, t < 2 ? enter : back); sheep.position.y = 0.05 * Math.abs(Math.sin(t * 10)) * (enter < 1 || (back > 0 && back < 1) ? 1 : 0); sheep.rotation.y = t < 2 ? 0.66 : lerp(-1.72, -0.6, ramp(t, 5.6, 6.1))
        fleece.visible = t < 2; const cosy = pop(part(t, 7.9, 8.3)); show(tiny, cosy, 1); sheep.rotation.z = t > 6 && t < 7.9 ? 0.05 * Math.sin(t * 48) : 0; if (t > 8.2 && t < 10) sheep.position.y = 0.09 * Math.abs(Math.sin(t * 8))
        const busy = hold(t, 2, 2.3, 4, 4.3); const turn = part(t, 2, 4.3) * 12; yarn.rotation.set(turn * 0.7, turn, 0); yarn.scale.setScalar((1 - 0.6 * part(t, 2.2, 4.1) * (1 - ramp(t, 9.6, 10.3))) * (1 + 0.06 * busy * Math.sin(t * 19)))
        smoke.forEach((p, i) => { const k = ((t - 2) * 0.7 + i / 5) % 1; show(p, t > 2 && t < 5 && k > 0 ? Math.sin(Math.PI * k) * 1.1 : 0); p.position.set(0.95 + 0.25 * k, 1.3 + 0.8 * k, -0.35) })
        const step = part(t, 4.2, 5), glide = part(t, 5.1, 7.6) ** 1.4, path = V(lerp(0.5, 0.72, step) + 1.3 * glide, 0, lerp(0.12, 0.62, step) + 0.12 * glide)
        show(nansen, hold(t, 4.15, 4.5, 7.3, 7.7), 1.25); nansen.position.copy(path); nansen.rotation.y = lerp(0.2, 1.45, ramp(t, 4.8, 5.2)); poles.forEach((a, i) => (a.rotation.x = t > 5 ? -0.5 + 0.7 * Math.sin(t * 6 + (i ? 0 : 0.2)) : i ? 0 : -2.6 * hold(t, 4.4, 4.6, 4.8, 5)))
      },
      focus: 0.2, look: [0.1, 0.55, 0.2], photo: 8.6,
    })

    // ---------- sea, sky and forest ----------
    for (const [x, z, r, n, seed] of [[-5.5, -6.6, 2.4, 46, 3], [5.2, -6.6, 2.3, 42, 8], [-1.5, -6.6, 1.6, 22, 6], [-6, -12, 1.8, 16, 5], [5, -12, 1.8, 16, 7]]) kit.forest(root, x, z, r, n, { height, size: 0.5, seed, skip: (a, b) => { const h = height(a, b); return h < 0.2 || h > 1.5 || Math.hypot(height(a + 0.3, b) - height(a - 0.3, b), height(a, b + 0.3) - height(a, b - 0.3)) > 0.6 || Math.hypot((a - VILLAGE.x) / 4.6, b - VILLAGE.z) < 0.95 } })
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 3, 0, 1 + i * 0.08))
    const clouds = [[7.5, 7, -11.5, 1.3], [-4.6, 7.8, -14, 1.2]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s))
    every((t) => {
      gulls.forEach((g, i) => { const a = t * 0.32 + i * 1.7, r = 1.8 + i * 0.7; g.position.set(0.6 + Math.cos(a) * r, 2.6 + i * 0.25 + 0.15 * Math.sin(t + i), 9 + Math.sin(a) * r * 0.8); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      clouds.forEach((c, i) => { c.position.x = [7.5, -4.6][i] + 0.6 * Math.sin(t * 0.09 + i * 2); c.visible = night() < 0.6 })
    })
    for (const [x, z, c, t] of [[3.05, 8.24, '#d8573c', 0], [-1.24, 6.75, '#3b7ea1', 0.8], [1.2, 7.12, '#e9b23b', 0.4], [-1.55, 1.32, '#8a5a9e', 1.2]] as [number, number, string, number][]) { const d = doll(root, c); d.position.set(x, G, z); d.rotation.y = t }
  },
})
