import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import { map } from '@/engine/geo'
import { R, farm, half, height, mid, mountains, range } from './land'
import place from './location'
import { villa, type VillaLook } from './villa'

type Cue = [number, () => void]

export default defineScene(place, {
  // Seen from the sea in the north-west, as the ships see it: the town in front, the fjords and the Alps behind it.
  // The scene is built that way round too, with south-south-east (150 degrees) at -z.
  view: { yaw: -7, pitch: 38, distance: 38, target: [-1.4, 0.6, 0.9], portrait: { yaw: -8, pitch: 46, distance: 45, target: [0, 0, -2] } },
  north: 210,
  sky: { day: ['#5fa9d6', '#e3f0f2'] },
  build({ kit, root, sound, sparks, secret, act, every, night }) {
    kit.island(root, { r: R, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const alps = kit.group(root, range.x, 0, range.z); alps.scale.setScalar(range.size)
    mountains(kit, alps)
    /** From the mountains' own units to the world, for sparks. */
    const W = (v: T.Vector3) => alps.localToWorld(v.clone())
    /** Real places, turned so that 150 degrees is away from the camera. The middle is Brosundet, the canal. */
    const plan0 = map({ center: [62.472, 6.1555], perKm: 9, near: 0.55, far: 0.16 }), TURN = (150 * Math.PI) / 180
    const at = (lat: number, lon: number): P2 => { const [e, s] = plan0(lat, lon); return [0.3 + e * Math.cos(TURN) + s * Math.sin(TURN), 4.5 - e * Math.sin(TURN) + s * Math.cos(TURN)] }
    const G = 0.22 // street level

    // ---------- helpers ----------
    const show = (o: T.Object3D, k: number, size = 1) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * size)) }
    const face = (o: T.Object3D, dx: number, dz: number) => { o.rotation.y = Math.atan2(dx, dz) }
    const splash = (at: T.Vector3 | P3, n = 26) => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.16 }); sparks.burst(at, { n, colors: ['#ffffff', '#a9ddec'], up: 1.9, speed: 1 }) }
    type Dress = { trousers?: string; hair?: string; hat?: string; tall?: boolean; skirt?: string; skin?: string; scarf?: string }
    /** A small person in one still piece, 0.5 tall, so that a crowd stays cheap. Faces +z. */
    const doll = (p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, tall, skirt, skin = '#f0c09a', scarf }: Dress = {}) => {
      const g = kit.live(p)
      if (skirt) kit.lathe(g, skirt, [[0, 0], [0.15, 0], [0.1, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, skin, 0.09, 0, 0.43, 0); kit.ball(g, scarf ?? hair, 0.095, 0, 0.455, -0.022, 0.08)
      for (const s of [-1, 1]) kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084)
      if (hat) { kit.disk(g, hat, 0.085, tall ? 0.2 : 0.08, 0, 0.48, -0.005); kit.disk(g, hat, 0.13, 0.02, 0, 0.48, 0.01) }
      return g
    }
    const limb = (g: T.Object3D, coat: string, s: number, long = 0.17, skin = '#f0c09a') => { const a = kit.live(g, s * 0.085, 0.325, 0); kit.rod(a, coat, [0, 0, 0], [s * 0.02, -long, 0], 0.03); kit.ball(a, skin, 0.032, s * 0.02, -long - 0.015, 0); return a }
    const rowboat = (p: T.Object3D, color: string, len = 0.9) => { const b = kit.boat(p, 0, 0, { color, len, cabin: '' }); kit.box(b, '#8a6a4c', len * 0.1, 0.03, len * 0.3, 0, len * 0.11, 0); return b }

    // ---------- the islands the town stands on ----------
    const grass = '#8cbd68', stone = '#d3cab8'
    // Aspøya to the west (right), Nørvøya to the east (left) with Aksla on it, Brosundet between them from north to south.
    const aspoy: P2[] = [[0.5, 6.85], [2, 7.85], [3.4, 8.75], at(62.475, 6.133), at(62.4738, 6.122), at(62.471, 6.119), at(62.4688, 6.137), at(62.4697, 6.15), [2.15, 2.75], [1.5, 4.3]]
    const norvoy: P2[] = [[-0.65, 6.6], [-1.9, 7.2], [-3.9, 7.15], [-6, 6.55], [-7.5, 4.8], [-8, 2.2], [-7.3, -0.2], [-6.7, -2], [-5.2, -2.9], [-3.4, -3.4], [-1.7, -3.1], [-1.4, -1.95], [-2.6, -1.35], [-4, -1], at(62.467, 6.185), at(62.4685, 6.165), [0.5, 1.3], [0.95, 2.4], [0.2, 4.5]]
    kit.area(root, stone, aspoy, { h: G }); kit.area(root, stone, norvoy, { h: G })
    const inset = (p: P2[], k: number): P2[] => { const x = p.reduce((v, q) => v + q[0], 0) / p.length, z = p.reduce((v, q) => v + q[1], 0) / p.length; return p.map(([a, b]) => [lerp(x, a, k), lerp(z, b, k)]) }
    kit.area(root, grass, [[2.7, 4.4], [4.4, 4.5], [5.7, 5.7], [5.8, 7.4], [4.7, 8], [3.6, 6.9], [2.4, 5.7]], { h: G + 0.015 })
    kit.area(root, grass, inset([[-1.4, 3.2], [-1.7, 5.4], [-3.9, 6.8], [-6, 6.3], [-7.4, 4.7], [-7.8, 2.2], [-7.1, -0.2], [-6.5, -1.8], [-5.1, -2.6], [-3.4, -3.1], [-1.9, -2.85], [-1.75, -2], [-2.8, -1.6], [-4.3, -1.3], [-4.1, -0.3], [-3.5, 0.2], [-1.5, 0.5], [-0.4, 1.5]], 0.96), { h: G + 0.015 })
    const AX = -4.35, AZ = 4.2
    const aksla = kit.hill(root, AX, AZ, 2.35, 1.9, { colors: ['#7fb25f', '#6ea355', '#7f9a68', '#939a90'], seed: 2, rough: 0.07 })
    const up = (x: number, z: number) => G - 0.04 + aksla(x, z)
    kit.forest(root, AX, AZ, 2.2, 46, { height: (x, z) => up(x, z) - 0.12, size: 0.55, seed: 4, skip: (x, z) => aksla(x, z) > 1.5 || aksla(x, z) < 0.1 || (x > AX - 0.35 && z > AZ - 0.35 && Math.abs((x - AX) * 0.6 - (z - AZ) * 0.8) < 0.75) })
    kit.forest(root, -6.3, 0.9, 1.5, 14, { height: () => G, size: 0.5, seed: 9, skip: (x, z) => Math.abs(x + 5.9) < 0.4 || Math.hypot(x + 6.9, z - 0.8) < 0.55 || Math.hypot(x + 7.05, z - 2.1) < 0.55 || Math.hypot(x + 4.9, z - 0.9) < 0.5 || z > 1.4 || x < -7.2 })
    // Hellebroa, the bridge over the canal.
    const span = kit.group(root, 0.76, G, 4.62); span.rotation.y = -0.34
    kit.box(span, '#b7ac98', 1.6, 0.06, 0.34, 0, 0.02, 0); for (const s of [-0.16, 0.16]) kit.box(span, '#7d8790', 1.5, 0.1, 0.02, 0, 0.08, s)
    // The breakwater in the north, with the little red and white lighthouse Molja at the end.
    kit.path(root, '#8f938f', [[3.2, 8.5], [2.7, 8.95], [1.9, 9.2], [1.35, 9.15]], 0.36, { y: 0.12 })
    for (let i = 0; i < 13; i++) { const k = i / 12; kit.ball(root, i % 2 ? '#8b8f8c' : '#a3a69f', 0.17 + 0.05 * dice(i), lerp(3.1, 1.3, k) + 0.06 * dice(i, 1), 0.04, 8.6 + 0.6 * Math.sin(k * 1.75) + (i % 3 - 1) * 0.1, 0.11, 0.18) }
    const molja = kit.group(root, 1.25, 0.12, 9.15); kit.disk(molja, '#d3cab8', 0.27, 0.1); kit.disk(molja, '#c8372d', 0.19, 0.42, 0, 0.1, 0, 0.165, 14); kit.disk(molja, '#f7f5ee', 0.165, 0.12, 0, 0.27, 0, 0.16, 14); kit.disk(molja, '#f7f5ee', 0.2, 0.03, 0, 0.52, 0, 0.2, 14); kit.disk(molja, kit.glow('#ffe08a', '#cfe4ea'), 0.1, 0.13, 0, 0.55, 0, 0.1, 10); kit.cone(molja, '#c8372d', 0.15, 0.14, 0, 0.68, 0, 12); kit.halo(molja, '#ffe08a', 1.3, 0, 0.6, 0.1, { strength: 0.5 })

    // ---------- Art Nouveau, all at once ----------
    const town = kit.live(root)
    const plan: [color: string, x: number, z: number, look: VillaLook][] = [
      // The quay by the harbour in the north, from Aspøya to the canal.
      ['#f0c763', 3.52, 7.8, { h: 0.86, floors: 2, roof: '#a4553f', turn: -0.55 }],
      ['#e9e1cf', 2.7, 7.3, { h: 1.05, turret: -1, dome: '#6c7a86', turn: -0.55 }],
      ['#9fc3bb', 1.88, 6.8, { h: 0.95, roof: '#a4553f', floors: 2, turn: -0.55 }],
      ['#e79a86', 1.06, 6.3, { h: 1.12, turret: -1, w: 0.92, turn: -0.55 }],
      // Along the canal, west side and east side.
      ['#f6e3b4', 1.62, 5.45, { h: 1.02, turn: -1.91, back: true }],
      ['#c9cfe0', 1.98, 4.36, { h: 1.1, turn: -1.91, turret: 1, roof: '#7c4a3e', back: true }],
      ['#f0d9b0', 2.3, 3.45, { h: 0.85, floors: 2, turn: -1.91, back: true }],
      ['#f7f1e2', -0.82, 5.75, { h: 1.15, turret: -1, turn: 1.23, w: 0.92, roof: '#a4553f' }],
      ['#d9857a', -0.5, 4.88, { h: 1.02, turn: 1.23, w: 0.9 }],
      ['#b8d0a4', -0.12, 3.8, { h: 1.08, turn: 1.23, turret: 1, dome: '#6c7a86' }],
      ['#dfa58a', 0.18, 2.92, { h: 0.85, floors: 2, turn: 1.23 }],
      // Nørvøya's own quay.
      ['#eab36a', -1.75, 6.55, { h: 0.95, floors: 2, turn: -0.15 }],
      ['#e9c9c0', -2.72, 6.62, { h: 0.85, floors: 2, turn: 0.02 }],
    ]
    const homes = plan.map(([c, x, z, look]) => villa(kit, town, c, x, z, { ...look, y: G }))
    for (const [c, x, z, t] of [['#f4efe2', 4.7, 7.75, -0.5], ['#c8553d', 5.45, 7.1, 0.4], ['#e6c36a', 5.55, 6, 0.2], ['#8fb0c4', 4.86, 5.05, -0.45], ['#f4efe2', 3.5, 4.4, 0.3], ['#c8553d', -6.75, 3.2, 0.5], ['#f4efe2', -7.05, 2.1, 0.2], ['#e8e2d2', -4.9, 0.9, 0.1], ['#d9b05a', -3.6, 0.75, -0.2], ['#c8553d', -2.2, 1.1, 0.2], ['#8fb0c4', -0.8, 1.6, 0.3], ['#e6c36a', -6.9, 0.8, -0.2],
      ['#f4efe2', -6.55, -0.55, 0.3], ['#c8553d', -6.2, -1.45, 0.6], ['#8fb0c4', -5.05, -1, 0.5], ['#d9b05a', -4.9, -0.1, 0.2], ['#f4efe2', -4.35, -2.7, 0.1]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.42, d: 0.5, h: 0.36, y: aksla(x, z) > 0.05 ? up(x, z) - 0.02 : G, turn: t })
    // The church: grey stone, with a square tower.
    const kirk = kit.group(root, 3.75, G, 6.05); kirk.rotation.y = -0.75
    kit.house(kirk, '#a9aaa6', 0, 0, { w: 0.62, d: 1.05, h: 0.5, pitch: 0.75, roof: '#4e5a63', chimney: false, trim: '#d8d5cb' }); kit.box(kirk, '#9d9f9c', 0.4, 1.25, 0.4, 0.42, 0, 0.42); kit.cone(kirk, '#5f8f80', 0.33, 0.6, 0.42, 1.25, 0.42, 4).rotation.y = Math.PI / 4
    for (const y of [0.35, 0.85]) kit.box(kirk, kit.window, 0.12, 0.2, 0.42, 0.42, y, 0.42)
    for (const [x, z] of [[0.72, 6.88], [-0.75, 6.5], [2.3, 7.95], [-2.2, 7.05], [2.55, 5.3], [-0.75, 3.1], [3.6, 8.6]]) kit.lamp(root, x, z, G, 0.6)
    for (const [x, z, c, t] of [[0.42, 6.3, '#c8372d', 1.2], [0.28, 5.35, '#f4f1ea', 1.25], [0.75, 5.35, '#2f6f9e', 1.2], [1.05, 3.6, '#e2a63c', 1.25], [1.45, 2.9, '#c8372d', 1.2]] as [number, number, string, number][]) { const b = kit.boat(root, x, z, { len: 0.55, color: c, turn: t }); every((s) => { b.position.y = 0.012 * Math.sin(s * 1.6 + z) }) }
    for (const [x, z, h] of [[4.5, 6.7, 0.6], [2.95, 4.65, 0.65], [4.55, 6.35, 0.55], [-3, 2.05, 0.7], [-4.25, 0.95, 0.75], [-0.7, 2.4, 0.6], [-2.9, 0.95, 0.6]]) kit.tree(root, x, z, h, G)

    // ---------- the fire, and the new town ----------
    const old = kit.live(town), wood = ['#a98a66', '#b9a88c', '#96765a', '#b0563f', '#c9bfa8']
    const huts = plan.map(([, x, z, look], i) => { const h = kit.live(old, x, G, z); h.rotation.y = look.turn ?? 0; kit.house(h, wood[i % 5], 0, 0, { w: 0.62, d: 0.66, h: 0.44, floors: 1, roof: '#5a4a42', trim: '#e9dfca' }); return h })
    const fires = plan.map(([, x, z], i) => { const f = kit.live(old, x, G + 0.35, z); kit.cone(f, kit.lit('#ff7a2e'), 0.28, 0.8, 0, 0, 0, 7); kit.cone(f, kit.lit('#ffd24a'), 0.16, 0.5, 0.1 * (i % 2 ? 1 : -1), 0, 0.12, 6); return f })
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
        ...homes.map((h, i): Cue => [7.2 + i * 0.26, () => { sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88][i], { vol: 0.12 }); sparks.burst(V(h.position.x, G + 0.1, h.position.z + 0.5), { n: 9, colors: ['#e9dfca', '#d3cab8'], up: 0.7, speed: 0.9 }) }]), [10.9, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.07 })]],
      play(t, dt) {
        homes.forEach((h, i) => { const k = t < 1 ? 1 - ramp(t, 0.2, 0.7) : pop(part(t, 7.2 + i * 0.26, 7.65 + i * 0.26)); h.visible = k > 0.01; h.scale.set(1, Math.max(0.01, k), 1) })
        old.visible = t > 0.5 && t < 6
        // The storm came from the south-west, so the fire runs east across the town: from right to left.
        const reach = (i: number) => 2 + (3.6 - plan[i][1]) * 0.33
        huts.forEach((h, i) => { h.visible = t < reach(i) + 1.4; h.scale.set(1, Math.max(0.01, part(t, 0.5, 0.8) * (1 - ramp(t, reach(i) + 0.4, reach(i) + 1.3))), 1) })
        fires.forEach((f, i) => { const k = hold(t, reach(i), reach(i) + 0.4, reach(i) + 1, reach(i) + 1.7); show(f, k); f.scale.y *= 1 + 0.3 * Math.sin(t * 17 + i * 2); f.rotation.z = 0.35; if (dt && k > 0.4 && Math.random() < 0.12) sparks.burst(V(f.position.x, G + 1, f.position.z), { n: 1, colors: ['#6b6670', '#8b8794', '#ff9a3c'], up: 1, speed: 0.4, gravity: -0.4, size: 0.12, life: 1.6 }) })
        steamer.visible = t > 4.2 && t < 11.9
        steamer.position.set(lerp(-5.8, -0.75, ramp(t, 4.2, 6)) + 8 * ramp(t, 10.1, 11.9), 0.02 * Math.sin(t * 3), 8.25 + 1.75 * ramp(t, 9.6, 10.7)); steamer.rotation.y = -0.45 * hold(t, 9.6, 10, 10.6, 11.2)
        crates.forEach((c, i) => { const s = 5.9 + i * 0.14, k = part(t, s, s + 0.5); c.visible = t > 5 && t < 9.6; const px = steamer.position.x; c.position.set(lerp(px - 0.7 + i * 0.25, i > 2 ? 0.75 + (i % 3) * 0.33 : -1.9 + i * 0.33, k), lerp(0.34, G, k) + 0.7 * hop(t, s, s + 0.5), lerp(8.25, i > 2 ? 6.95 + (i % 3) * 0.21 : 7.05, k)); c.scale.setScalar(Math.max(0.01, 1 - ramp(t, 9.1, 9.6))) })
        folk.forEach((f, i) => { const k = hold(t, 4.4, 4.8, 11.4, 11.8); show(f, k, 1.35); f.position.set([1.75, 2.1, -1, -2.4][i], G + (t > 10.6 ? 0.12 * Math.abs(Math.sin(t * 8 + i)) : 0), [7.5, 7.72, 6.95, 7.08][i]); f.rotation.y = lerp(0, Math.PI + 0.1, hold(t, 7, 7.4, 10.3, 10.6)) })
      },
      focus: 0.38, look: [0.9, 0.5, 6.4],
    })

    // ---------- Aksla ----------
    const summit = V(AX, up(AX, AZ), AZ)
    kit.disk(root, '#b9b2a2', 0.52, 0.3, AX - 0.1, summit.y - 0.24, AZ - 0.27)
    const lodge = kit.group(root, AX - 0.1, summit.y + 0.06, AZ - 0.37); kit.box(lodge, '#f4efe4', 0.7, 0.26, 0.4); kit.box(lodge, kit.window, 0.62, 0.13, 0.42, 0, 0.07, 0.01); kit.box(lodge, '#4e5a63', 0.8, 0.06, 0.52, 0, 0.26, 0)
    kit.flag(root, AX - 0.6, summit.y + 0.05, AZ - 0.3, { h: 0.8 })
    // The steps go up the west side of the hill, from the park.
    const zig = ([[-0.2, 2.42], [-0.45, 2], [0.2, 1.65], [-0.5, 1.35], [0.2, 1.05], [-0.35, 0.78], [0.1, 0.6]] as P2[]).map(([a, b]): P2 => [AX + a * 0.6 + b * 0.8, AZ - a * 0.8 + b * 0.6])
    const stair = new T.CurvePath<T.Vector3>(); for (let i = 1; i < zig.length; i++) stair.add(new T.LineCurve3(V(zig[i - 1][0], 0, zig[i - 1][1]), V(zig[i][0], 0, zig[i][1])))
    const onStair = (k: number) => { const v = stair.getPoint(Math.min(0.9999, Math.max(0, k))); v.y = up(v.x, v.z) + 0.05; return v }
    for (let i = 0; i <= 64; i++) { const v = onStair(i / 64), w = onStair(i / 64 + 0.01), s = kit.box(root, i % 2 ? '#f2ead8' : '#ddd3bf', 0.17, 0.07, 0.09, v.x, v.y - 0.05, v.z); s.rotation.y = Math.atan2(w.x - v.x, w.z - v.z) }
    const climb = kit.live(root), runner = kit.person(climb, 0, 0, 0, { coat: '#ff5a3c', trousers: '#26304a', hair: '#e0b04a', size: 1.1 }), granny = kit.live(climb), old1 = doll(granny, '#7a5aa0', { skirt: '#4b3a5e', hair: '#e8e4dc' })
    kit.ball(old1, '#e8e4dc', 0.05, 0, 0.56, -0.03); const needles = kit.live(old1, 0, 0.27, 0.14); kit.box(needles, '#e2453a', 0.12, 0.12, 0.03, 0, -0.08, 0); for (const s of [-1, 1]) kit.rod(needles, '#f4f1ea', [s * 0.02, 0, 0], [s * 0.12, 0.1, 0.02], 0.01)
    const count = kit.live(climb), board = kit.sign(count, '418', 0.42, 0, 0, 0, { bg: '#c8372d', ink: '#ffffff', font: '800 96px system-ui, sans-serif' }); board.rotation.x = -0.2
    act('aksla', climb, {
      seconds: 9.5,
      cues: [...Array.from({ length: 11 }, (_, i): Cue => [0.4 + i * 0.5, () => sound.note(52 + i, { voice: 'wood', vol: 0.12, dur: 0.12 })]), ...[3.2, 4.3, 5.4].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 500, dur: 0.35, vol: 0.1 })]), [6.3, () => { sound.glide(500, 160, { dur: 0.5, vol: 0.1 }); sparks.burst(onStair(1), { n: 14, colors: ['#bfe6f2', '#ffffff'], up: 1 }) }], [7.1, () => sound.tune('67:.5 72:.5 76:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.08 })]],
      play(t) {
        climb.visible = t > 0
        // He sprints, slows, and stops for air. She just keeps going.
        const k = 0.52 * part(t, 0.3, 2.4) + 0.1 * part(t, 2.4, 3.6) + 0.38 * part(t, 4.3, 6.3), run = t < 2.4 ? 1 : t < 3.6 ? 0.4 : t > 4.3 && t < 6.3 ? 0.6 : 0, v = onStair(k), n = onStair(k + 0.02)
        runner.g.position.copy(v); if (k < 1 && run) face(runner.g, n.x - v.x, n.z - v.z); else runner.g.rotation.y = 0
        runner.g.scale.setScalar(1.1 * (1 - 0.99 * ramp(t, 9, 9.4))); runner.walk(t * (t < 2.4 ? 19 : 9), run * 0.9)
        const flat = ramp(t, 6.3, 6.6); runner.g.rotation.x = 0.5 * hold(t, 3.4, 3.7, 4.1, 4.3) - 1.5 * flat; runner.g.position.y += 0.1 * flat; runner.g.position.z += 0.15 * flat; runner.armL.rotation.z = -2 * flat; runner.armR.rotation.z = 2 * flat
        const q = 0.95 * part(t, 0.3, 5.7), a = onStair(q), b = onStair(q + 0.02)
        granny.position.copy(a).setX(a.x + 0.12 + 0.42 * ramp(t, 4.5, 5.7)); granny.position.y += 0.03 * Math.abs(Math.sin(t * 7)); if (t < 5.7) face(granny, b.x - a.x, b.z - a.z); else granny.rotation.y = -0.3
        granny.scale.setScalar(1.15 * Math.max(0.01, 1 - ramp(t, 9, 9.4))); needles.rotation.z = 0.25 * Math.sin(t * 14)
        show(count, pop(part(t, 7.1, 7.5)) * (1 - ramp(t, 9, 9.4))); count.position.set(AX + 0.1, summit.y + 0.95, AZ + 0.2)
      },
      focus: 0.24, look: [AX + 0.5, 2.7, AZ + 0.4],
    })

    // ---------- the seven sisters and the suitor ----------
    const along = (z: number, side: number, off: number) => { const x = mid(z) + side * (half(z) + off * 0.88), w = z - off * 0.45; return V(x, height(x, w), w) }
    const falls = kit.live(alps), silver = kit.lit('#f2fafd'), pale = kit.lit('#cfeaf4')
    const fall = (p: T.Object3D, z: number, side: number, wide: number, paint: T.Material, from = 1.25) => { const pts: P3[] = []; for (let i = 0; i <= 9; i++) { const v = along(z, side, lerp(-0.1, from, i / 9)); pts.push([v.x - side * 0.05, Math.max(0.02, v.y + 0.04), v.z + 0.05]) } return kit.tube(p, paint, pts, wide) }
    const spring = [-2.95, -3.4, -3.85, -4.3, -4.75, -5.2, -5.65], feet = spring.map((z) => along(z, -1, -0.45).setY(0.04))
    spring.forEach((z, i) => { fall(falls, z, -1, 0.055 + 0.02 * dice(i, 2), i % 2 ? pale : silver, 1.05 + 0.4 * dice(i, 5)); kit.ball(falls, silver, 0.17, along(z, -1, -0.1).x, 0.03, along(z, -1, -0.1).z, 0.06, 0.14) })
    // He splits around a rock, and the rock looks like a bottle.
    const sz = -4.6, his = along(sz, 1, 0.35)
    for (const s of [-1, 1]) { const top = along(sz, 1, 1.3), foot = along(sz, 1, -0.1); kit.tube(falls, silver, [[top.x, top.y + 0.05, top.z], [his.x - 0.11, his.y + 0.75, his.z + 0.1 + s * 0.05], [his.x - 0.2, his.y + 0.35, his.z + 0.12 + s * 0.26], [foot.x - 0.02, 0.5, foot.z + s * 0.24], [foot.x - 0.1, 0.02, foot.z + s * 0.12]], 0.075) }
    const ladies = feet.map((v, i) => {
      const g = kit.live(falls, v.x + 0.25, 0.02, v.z + 0.2), c = i % 2 ? '#bfe3f0' : '#e8f6fb'
      kit.lathe(g, c, [[0, 0], [0.2, 0], [0.13, 0.16], [0.07, 0.3], [0.08, 0.38], [0, 0.42]], 0, 0, 0, 12); kit.ball(g, '#f6d7bd', 0.085, 0, 0.5, 0); { const curl = ['#e0b04a', '#b5532e', '#6d4630', '#f0d27a', '#2b2024', '#c8702e', '#e0b04a'][i]; kit.ball(g, curl, 0.1, 0, 0.53, -0.03, 0.09); kit.cone(g, curl, 0.12, 0.42, 0, 0.12, -0.08, 8) }
      for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.033, 0.51, 0.08); kit.rod(g, c, [s * 0.07, 0.36, 0], [s * 0.13, 0.2, 0.05], 0.025) }
      return g
    })
    const suitor = rowboat(falls, '#8c4a34', 1), him = doll(suitor, '#1f2a44', { hat: '#1b1a22', tall: true, trousers: '#1b1a22' }), gift = kit.live(him, 0.06, 0.3, 0.14); him.scale.setScalar(1.45); him.position.set(0, 0.12, 0)
    kit.cone(gift, '#4f8f4a', 0.05, 0.16, 0, 0, 0, 6).rotation.x = Math.PI; for (const [x, y, c] of [[0, 0.06, '#e8402f'], [0.05, 0.03, '#ffd24a'], [-0.05, 0.03, '#ff8fb0']] as [number, number, string][]) kit.ball(gift, c, 0.04, x, y, 0.02)
    const bottle = kit.live(falls, his.x - 1.15, 0, his.z + 0.75); kit.lathe(bottle, '#2f7f4f', [[0, 0], [0.24, 0], [0.25, 0.6], [0.09, 0.84], [0.08, 1.12], [0, 1.12]]); kit.box(bottle, '#fff6df', 0.3, 0.3, 0.04, 0, 0.18, 0.235); kit.disk(bottle, '#c9a06a', 0.07, 0.1, 0, 1.12); kit.ball(bottle, '#c8372d', 0.07, 0, 0.33, 0.25, 0.07, 0.03)
    const dockA = V(2.2, 0, -2.6), dockB = V(-0.55, 0, -2.75)
    act('sisters', falls, {
      seconds: 10.5,
      cues: [[0.3, () => { sound.hiss({ from: 2200, to: 1200, dur: 1, vol: 0.12 }); sound.tune('72:.5 74:.5 76:.5 79:.5 81:.5 84:.5 88', { bpm: 300, voice: 'glass' }) }], [2.8, () => sound.tune('60:.5 64:.5 67:1.5', { bpm: 170, voice: 'brass', vol: 0.07 })], ...ladies.map((_, i): Cue => [3.7 + i * 0.36, () => sound.note(79 - i * 2, { voice: 'wood', vol: 0.16, dur: 0.2 })]), [6.5, () => sound.glide(420, 150, { dur: 0.9, vol: 0.09 })], [8.5, () => { splash(W(bottle.position)); sound.tune('55:.5 53:.5 50:.5 46:1.5', { bpm: 190, voice: 'brass', vol: 0.08 }) }]],
      play(t) {
        ladies.forEach((l, i) => { const k = part(t, 0.3 + i * 0.1, 0.8 + i * 0.1); show(l, pop(k) * (1 - ramp(t, 9.4, 10)), 1.45); l.rotation.y = lerp(0.75, 0.75 - Math.PI, ramp(t, 3.7 + i * 0.36, 4 + i * 0.36)) + 0.12 * Math.sin(t * 5 + i) * (t < 3.7 ? 1 : 0) })
        const go = ramp(t, 0.8, 2.6), back = ramp(t, 6.8, 8.6), k = go - back
        suitor.visible = t > 0.6 && t < 10; suitor.position.lerpVectors(dockA, dockB, k).setY(0.02 * Math.sin(t * 4)); suitor.rotation.y = lerp(Math.PI - 0.05, 0, ramp(t, 6.4, 6.9))
        him.rotation.y = Math.PI / 2; him.rotation.x = 0.4 * hold(t, 2.7, 3, 6, 6.2) + 0.5 * ramp(t, 6.3, 6.7) * (1 - ramp(t, 9.9, 10)); gift.position.y = 0.3 + 0.12 * hold(t, 2.7, 3, 5.9, 6.2)
        show(bottle, pop(part(t, 8.5, 8.9)) * (1 - ramp(t, 10, 10.4)), 1.15); bottle.rotation.z = 0.12 * boing(t, 8.5, 9, 2)
      },
      focus: 0.36, look: [0.3, 1, -3.7], photo: 5,
    })
    every((t, dt) => { if (dt && Math.random() < dt * 5) { const v = feet[Math.floor(Math.random() * 7)]; sparks.burst(W(V(v.x - 0.2, 0.06, v.z)), { n: 1, colors: ['#ffffff'], up: 0.5, speed: 0.2, gravity: -0.1, size: 0.07, life: 1.3 }) } void t })
    // A cruise ship on its way in, small and far away.
    const cruise = kit.live(alps, 0.35, 0, -6.2); cruise.rotation.y = 1.69
    kit.area(cruise, '#f7f8f8', [[-0.5, -0.12], [0.35, -0.12], [0.6, 0], [0.35, 0.12], [-0.5, 0.12]], { h: 0.15, soft: false }); kit.box(cruise, kit.window, 0.72, 0.05, 0.21, -0.08, 0.17, 0); kit.box(cruise, '#ffffff', 0.7, 0.16, 0.18, -0.08, 0.2, 0); kit.box(cruise, '#2f6f9e', 0.12, 0.12, 0.1, -0.28, 0.36, 0)

    // ---------- the farm on the shelf ----------
    const ledge = kit.live(alps), F = farm.y
    const barn = kit.group(ledge, farm.x + 0.35, F, farm.z - 0.25); kit.box(barn, '#8d9290', 0.5, 0.3, 0.44, 0, -0.29, 0).rotation.y = -0.4; kit.box(barn, '#8d9290', 0.34, 0.3, 0.36, 0.58, -0.29, 0.2).rotation.y = 0.2; kit.house(barn, '#8a6a4c', 0, 0, { w: 0.5, d: 0.5, h: 0.3, roof: '#7ba35a', turn: -0.4 }); kit.house(barn, '#6f5540', 0.58, 0.2, { w: 0.36, d: 0.4, h: 0.22, roof: '#7ba35a', turn: 0.2, chimney: false })
    const goat = (x: number, z: number, turn: number, c: string) => { const g = kit.live(ledge, x, F, z); g.rotation.y = turn; g.scale.setScalar(1.25); kit.ball(g, c, 0.12, 0, 0.17, 0, 0.075, 0.065); kit.ball(g, c, 0.055, 0.14, 0.25, 0); for (const s of [-1, 1]) { kit.rod(g, '#6d5b48', [0.12, 0.29, s * 0.02], [0.07, 0.38, s * 0.04], 0.01); for (const u of [-0.07, 0.07]) kit.rod(g, c, [u, 0.13, s * 0.04], [u, 0, s * 0.04], 0.015) } kit.cone(g, '#f4f1ea', 0.02, 0.07, 0.16, 0.15, 0, 5); return g }
    const nibbler = goat(3.55, -2.75, Math.PI + 0.4, '#f4f1ea'); goat(4.9, -2.6, 0.74, '#9a7a5c')
    // The way down: from the lip of the shelf, straight to the water.
    const way = V(-0.72, 0, 0.69).normalize(); let lip = V(farm.x, 0, farm.z), sea = lip.clone()
    for (let d = 0.3; d < 4; d += 0.05) { const v = V(farm.x + way.x * d, 0, farm.z + way.z * d), h = height(v.x, v.z); if (h > F - 0.12) lip = v; if (h > 0) sea = v; else break }
    sea.addScaledVector(way, 0.12).setY(0.02); lip.setY(F + 0.12)
    const rungs = kit.live(ledge), rail = lip.clone().sub(sea), side = V(way.z, 0, -way.x).multiplyScalar(0.13)
    for (const s of [-1, 1]) kit.rod(rungs, '#c99a5c', sea.clone().addScaledVector(side, s).toArray(), lip.clone().addScaledVector(side, s).toArray(), 0.028)
    for (let i = 1; i < 14; i++) { const v = sea.clone().addScaledVector(rail, i / 14); kit.rod(rungs, '#e0b87a', v.clone().add(side).toArray(), v.clone().sub(side).toArray(), 0.022) }
    const kids = [['#e2453a', 4.35, -2.45], ['#e9b23b', 4.75, -2.95]].map(([c, x, z], i) => { const k = doll(ledge, c as string, { hair: i ? '#e0b04a' : '#8c5a34' }); k.position.set(x as number, F, z as number); k.scale.setScalar(0.85); return k })
    const post = V(4.5, F, -2.75); kit.rod(ledge, '#6b4a35', [post.x, F, post.z], [post.x, F + 0.35, post.z], 0.03); const ropes = kids.map(() => { const r = kit.live(ledge, post.x, F + 0.22, post.z); kit.box(r, '#f0e2bf', 0.022, 0.022, 1, 0, 0, 0.5); return r })
    const playing = (t: number, joy: number) => kids.forEach((k, i) => { const a = t * (0.9 + joy) * (i ? -1 : 1) + i * 2.5, r = 0.36; k.position.set(post.x + Math.cos(a) * r, F + (0.03 + joy * 0.1) * Math.abs(Math.sin(t * 7 + i)), post.z + Math.sin(a) * r); k.rotation.y = joy > 0.3 ? 0.4 : -a + (i ? Math.PI : 0); ropes[i].rotation.y = Math.atan2(k.position.x - post.x, k.position.z - post.z); ropes[i].scale.z = r })
    const farmer = doll(ledge, '#4f7a52', { hat: '#8a6a3c', hair: '#8c5a34' }), taxman = doll(ledge, '#23212c', { hat: '#17161d', tall: true, trousers: '#17161d', hair: '#8b8794' }), bill = kit.live(ledge), taxboat = rowboat(ledge, '#5a5f6e', 0.95)
    const arms = [-1, 1].map((s) => limb(taxman, '#23212c', s)); kit.box(bill, '#fffaf0', 0.24, 0.32, 0.015, 0, -0.16, 0); for (let i = 0; i < 3; i++) kit.box(bill, '#8b8794', 0.16, 0.018, 0.02, 0, -0.1 - i * 0.06, 0); kit.ball(bill, '#c8372d', 0.03, 0.05, -0.27, 0.01, 0.03, 0.012)
    const tilt = Math.atan2(rail.x, rail.z)
    secret('ladder', ledge, {
      seconds: 9.5,
      cues: [...[0.3, 0.9].map((s): Cue => [s, () => sound.hiss({ from: 700, to: 400, dur: 0.3, vol: 0.1 })]), ...[1.9, 2.2, 2.5, 2.8, 3.1, 3.4].map((s, i): Cue => [s, () => sound.note(48 + i * 2, { voice: 'wood', vol: 0.14, dur: 0.15 })]), [3.9, () => sound.tune('76:.5 72:.5', { bpm: 240, voice: 'glass' })], [4.4, () => sound.glide(180, 520, { dur: 1.6, vol: 0.09, type: 'triangle' })], [5.6, () => sound.glide(900, 200, { dur: 0.5, vol: 0.1 })], [6.05, () => splash(W(sea.clone().addScaledVector(way, 0.35)), 40)], [6.6, () => sound.tune('67:.5 67:.5 72:.5 76:1', { bpm: 230, voice: 'wood', vol: 0.14 })], ...[7.4, 7.7, 8].map((s): Cue => [s, () => sound.note(58, { voice: 'wood', vol: 0.12, dur: 0.1 })])],
      play(t) {
        const out = 1 - ramp(t, 8.9, 9.4), row = ramp(t, 0, 1.5), k = 0.62 * part(t, 1.8, 3.7), pull = ramp(t, 4.4, 5.8), drop = part(t, 5.6, 6.05), home = ramp(t, 8.9, 9.4)
        const lift = rail.clone().multiplyScalar(pull * (1 - home))
        rungs.position.copy(lift)
        taxboat.visible = t > 0 && out > 0.02; taxboat.position.lerpVectors(V(sea.x - 2.6, 0, sea.z + 1.6), V(sea.x - 0.45, 0, sea.z + 0.5), row); taxboat.rotation.y = 0.54; taxboat.scale.setScalar(Math.max(0.01, out))
        const on = sea.clone().addScaledVector(rail, k + (pull * 0.35)), wet = sea.clone().addScaledVector(way, 0.4).setY(-0.22 + 0.04 * Math.sin(t * 5))
        show(taxman, t > 0 ? out : 0, 1.35)
        if (t < 1.65) taxman.position.copy(taxboat.position).setY(0.1); else if (drop <= 0) taxman.position.copy(on).addScaledVector(way, 0.14); else taxman.position.lerpVectors(on.addScaledVector(way, 0.14), wet, drop ** 1.6)
        taxman.rotation.y = t < 1.65 ? tilt : drop > 0 ? -0.5 : tilt; taxman.rotation.z = drop > 0 && drop < 1 ? 0.6 * Math.sin(t * 20) : 0
        arms.forEach((a, i) => (a.rotation.x = t > 1.65 && drop < 1 ? -2.4 + 0.5 * Math.sin(t * 10 + i * Math.PI) : t > 6.1 ? -2.7 + 0.4 * Math.sin(t * 13) : 0))
        show(farmer, hold(t, 3.6, 4, 8.8, 9.2), 1.35); farmer.position.set(lip.x + 0.42, F, lip.z + 0.02); farmer.rotation.y = -0.75; farmer.rotation.x = 0.25 * hold(t, 3.8, 4, 4.3, 4.5) - 0.25 * hold(t, 4.4, 4.7, 5.6, 5.9) * Math.abs(Math.sin(t * 7))
        // The demand for money flutters up instead, and the goat eats it.
        const fly = ramp(t, 5.7, 7); bill.visible = t > 5.6 && t < 8.2; bill.position.lerpVectors(sea.clone().addScaledVector(rail, 0.9), nibbler.position.clone().add(V(-0.24, 0.5, 0.1)), fly); bill.position.y += 0.7 * hop(fly, 0, 1); bill.rotation.z = 0.5 * Math.sin(t * 5) * (1 - fly); bill.scale.setScalar(Math.max(0.01, 1.2 * (1 - 0.33 * (part(t, 7.4, 7.45) + part(t, 7.7, 7.75) + part(t, 8, 8.05)))))
        nibbler.rotation.z = t > 7.2 && t < 8.3 ? 0.15 * Math.sin(t * 22) : 0
        if (t > 0) playing(t, hold(t, 5.8, 6.2, 8.6, 9))
      },
      idle: (t) => playing(t, 0),
      focus: 0.3, look: [(lip.x + sea.x) / 2 + 0.1, 1.45, (lip.z + sea.z) / 2 - 0.3], photo: 5.3,
    })

    // ---------- Rollo ----------
    const park = kit.live(root, -2.45, G, 2.75), bronze = '#6f7f63'
    kit.box(park, '#b5ada0', 0.52, 0.12, 0.52); kit.box(park, '#c4bcae', 0.36, 0.42, 0.36, 0, 0.12, 0)
    const viking = (coat: string, cape: string, beard: string, skin: string, metal: string) => { const g = doll(park, coat, { trousers: metal === bronze ? bronze : '#5a4a3a', hair: beard, skin }); kit.lathe(g, cape, [[0, 0], [0.14, 0], [0.09, 0.26], [0, 0.28]], 0, 0.08, -0.06, 10); kit.ball(g, beard, 0.07, 0, 0.385, 0.05, 0.075, 0.05); kit.lathe(g, metal, [[0.105, 0], [0.095, 0.07], [0.03, 0.14], [0, 0.17]], 0, 0.46, -0.005, 12); return g }
    const statue = viking(bronze, '#65755a', '#7c8c6e', bronze, bronze), rollo = viking('#8c3a34', '#2f4a6e', '#c8702e', '#f0c09a', '#b9bec6')
    const point = [statue, rollo].map((g, i) => { const a = limb(g, i ? '#8c3a34' : bronze, 1, 0.17, i ? undefined : bronze); g.position.y = 0.54; g.scale.setScalar(1.45); return a })
    const court = kit.live(park, 0.78, 0, 0.66), throne = kit.live(court), king = doll(throne, '#3a55a8', { trousers: '#3a55a8', hair: '#d9b25a' }), helper = viking('#5b7a4a', '#6b4a35', '#e0b04a', '#f0c09a', '#b9bec6')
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
        const over = part(t, 5.2, 5.75) ** 1.7; throne.rotation.z = -1.5 * over; throne.position.set(0.35 * over, 0.16 * over, 0); shoe.rotation.z = -0.9 * ramp(t, 4.9, 5.3) + 0.15 * Math.sin(t * 6) * hold(t, 1.4, 1.6, 4, 4.4)
        const off = part(t, 5.2, 6.5); crown.position.set(0.02 + off * 0.55, off > 0 ? lerp(0.8, 0, off) + 1.6 * off * (1 - off) : 0.8, 0.02 + off * 0.2); crown.rotation.z = off * -TAU
        show(helper, hold(t, 3.5, 3.8, 8.2, 8.6), 1.35); const go = ramp(t, 3.8, 4.7); helper.position.set(lerp(-0.55, 0.25, go), 0.05 * Math.abs(Math.sin(t * 10)) * (go > 0 && go < 1 ? 1 : 0), 0.78); helper.rotation.y = 1.5; helper.rotation.x = 0.35 * hold(t, 4.6, 4.8, 5.1, 5.3) - 0.2 * ramp(t, 5.2, 5.5) * (1 - ramp(t, 8, 8.4))
      },
      focus: 0.2, look: [0.45, 1.25, 0.3], photo: 5.5,
    })

    // ---------- klippfisk on the rocks ----------
    const KX = 0.6, KZ = 11.9, rocks = kit.live(root, KX, 0, KZ), gy = 0.2
    kit.area(rocks, '#a9a59b', [[-1.75, 0.1], [-1.1, -0.75], [0.2, -0.9], [1.4, -0.6], [1.75, 0.2], [1, 0.9], [-0.4, 1], [-1.4, 0.75]], { h: gy }); kit.area(rocks, '#b9b5aa', [[-1.5, 0], [-0.9, -0.6], [0.2, -0.7], [1.2, -0.45], [1.45, 0.2], [0.8, 0.7], [-0.4, 0.8], [-1.1, 0.55]], { h: gy + 0.03 })
    const top = gy + 0.03, stack = V(0.85, top, -0.15)
    kit.house(rocks, '#b0452f', -0.96, -0.2, { w: 0.5, d: 0.5, h: 0.36, y: top - 0.02, turn: 0.25 })
    const beds: P2[] = Array.from({ length: 12 }, (_, i) => [-0.45 + (i % 4) * 0.36, -0.42 + Math.floor(i / 4) * 0.42] as P2)
    const fish = beds.map(([x, z], i) => { const f = kit.live(rocks, x, top + 0.02, z); kit.cut(f, i % 3 ? '#fff4da' : '#f4e3bb', [[0, -0.17], [0.14, 0.08], [0.09, 0.17], [-0.09, 0.17], [-0.14, 0.08]], 0.035).rotation.x = -Math.PI / 2; kit.rod(f, '#dcc594', [0, 0.02, 0.15], [0, 0.02, -0.12], 0.01); return f })
    const lid = kit.live(rocks), cloudy = kit.cloud(rocks, 0, 2.2, 0, 0.85, '#8d96a5'), wives = [['#a8442f', '#f4f1ea'], ['#33638c', '#e9b23b'], ['#5b7a4a', '#c8372d']].map(([c, s]) => { const g = doll(rocks, c, { skirt: '#4a4658', scarf: s }); return g })
    kit.cone(lid, '#a9794c', 0.36, 0.26, 0, 0, 0, 14); kit.ball(lid, '#8a5f38', 0.05, 0, 0.27, 0)
    const pot = kit.live(rocks); kit.disk(pot, '#3b3f4a', 0.27, 0.26, 0, 0, 0, 0.3); kit.disk(pot, '#e2452a', 0.27, 0.03, 0, 0.25, 0); for (const [x, z, c] of [[0.1, 0.08, '#fff4da'], [-0.1, 0.05, '#ffd76a'], [0, -0.12, '#fff4da'], [-0.02, 0.16, '#5f8f3c'], [0.16, -0.05, '#ffd76a']] as [number, number, string][]) kit.ball(pot, c, 0.055, x, 0.285, z, 0.03)
    for (const s of [-1, 1]) kit.ring(pot, '#3b3f4a', 0.06, 0.02, s * 0.32, 0.18, 0)
    const order = beds.map((_, i) => (i * 5) % 12)
    secret('klippfisk', rocks, {
      seconds: 10,
      cues: [[0.4, () => sound.glide(90, 50, { dur: 1.1, type: 'sawtooth', vol: 0.12 })], [1.2, () => sound.hiss({ from: 4000, to: 2600, dur: 3.6, vol: 0.12 })], ...order.map((_, i): Cue => [1.7 + i * 0.22, () => sound.note(55 + i, { voice: 'wood', vol: 0.13, dur: 0.12 })]), [4.9, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sound.tune('72:.5 76:.5 79', { bpm: 230, voice: 'glass', delay: 0.4 }) }], [6.6, () => { sound.tune('67:.5 69:.5 71:.5 72 72:.5 76 74:.5 72', { bpm: 230, voice: 'wood', vol: 0.13 }); sparks.burst(rocks.localToWorld(V(stack.x, 0.9, stack.z)), { n: 30, colors: ['#e2452a', '#ffd76a', '#ffffff', '#5f8f3c'], up: 1.8 }) }]],
      play(t, dt) {
        const wet = hold(t, 0.2, 1.2, 5, 6); show(cloudy, wet, 0.95); cloudy.position.x = lerp(-3, 0.2, ramp(t, 0.1, 1.4)) + 3 * ramp(t, 5, 6.2)
        if (dt && t > 1.2 && t < 5) sparks.burst(rocks.localToWorld(V(cloudy.position.x, 1.9, 0)), { n: 2, colors: ['#8fd0ea'], up: -1.5, speed: 0.1, gravity: 6, size: 0.04, spread: 0.7, life: 0.7 })
        const done = ramp(t, 6.4, 6.7), home = ramp(t, 9.2, 9.8)
        fish.forEach((f, i) => { const n = order.indexOf(i), s = 1.3 + n * 0.22, k = ramp(t, s, s + 0.5), a = n * 2.1; f.position.set(lerp(beds[i][0], stack.x + Math.cos(a) * 0.13, k), top + 0.02 + k * n * 0.045 + 0.5 * hop(t, s, s + 0.5), lerp(beds[i][1], stack.z + Math.sin(a) * 0.13, k)); f.rotation.y = a * k; if (t > 6.4) { f.position.set(beds[i][0], top + 0.02, beds[i][1]); f.rotation.y = 0; f.scale.setScalar(Math.max(0.01, home)) } else f.scale.setScalar(1) })
        lid.visible = t > 4.4 && t < 9.4; const l = part(t, 4.4, 4.9); lid.position.copy(stack).add(V(0, 0.56 + (1 - l) * 1.4, 0)); if (t > 6.4) { lid.position.x += 0.75 * done; lid.position.y = lerp(top + 0.56, top, done) + 0.9 * hop(t, 6.4, 6.9); lid.rotation.z = -TAU * done } else lid.rotation.z = 0
        lid.scale.setScalar(Math.max(0.01, 1 - home))
        show(pot, done * (1 - home), 1.3); pot.position.copy(stack)
        wives.forEach((w, i) => { const k = hold(t, 0.8 + i * 0.1, 1.2 + i * 0.1, 9.1, 9.6), busy = t > 1.2 && t < 4.6, a = t * 2.6 + i * 2.1; show(w, k, 1.35); const rest = [[0.0, 0.35], [0.3, -0.1], [1.42, 0.05]][i]; const b = ramp(t, 4.4, 5) + (1 - ramp(t, 1, 1.5)); w.position.set(lerp(0.3 + Math.cos(a) * 0.8, rest[0], Math.min(1, b)), top + (busy ? 0.08 * Math.abs(Math.sin(t * 13 + i)) : t > 6.6 ? 0.08 * Math.abs(Math.sin(t * 6 + i)) : 0), lerp(Math.sin(a) * 0.5, rest[1], Math.min(1, b))); w.rotation.y = busy ? -a : [0.5, 0, -0.5][i] })
      },
      idle(t) { fish.forEach((f, i) => (f.rotation.z = 0.03 * Math.sin(t * 2 + i))) },
      focus: 0.2, look: [0.15, 0.7, 0], photo: 3,
    })

    // ---------- the X-BOW ----------
    const yard = kit.live(root, 9, 0, 1.6), ship = kit.live(yard), hull = '#c8372d'
    kit.area(ship, '#2c3a4c', [[-1.15, -0.26], [0.6, -0.26], [1.15, 0], [0.6, 0.26], [-1.15, 0.26]], { h: 0.2, soft: false, y: -0.1 })
    // The bow leans back instead of forward.
    const nose = kit.cut(ship, hull, [[0.1, 0.1], [1.15, 0.1], [1.02, 0.4], [0.62, 0.86], [0.1, 0.86]], 0.5); nose.geometry.translate(0, 0, 0); { const p = nose.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) * (x > 1 ? 0.12 : x > 0.6 ? 0.8 : 1)) } nose.geometry.computeVertexNormals() }
    kit.box(ship, hull, 1.25, 0.16, 0.5, -0.52, 0.1, 0); kit.box(ship, '#7a8a72', 1.1, 0.02, 0.42, -0.55, 0.26, 0); kit.box(ship, '#f7f8f8', 0.5, 0.3, 0.46, 0.33, 0.84, 0); kit.box(ship, kit.window, 0.52, 0.12, 0.48, 0.33, 0.96, 0); kit.rod(ship, '#f7f8f8', [0.3, 1.1, 0], [0.3, 1.45, 0], 0.02); kit.box(ship, '#e2b04a', 0.12, 0.42, 0.1, -0.12, 0.27, -0.16); kit.rod(ship, '#e2b04a', [-0.12, 0.68, -0.16], [-0.95, 0.95, -0.16], 0.03)
    const chair = kit.live(ship, -0.55, 0.28, 0.02), back = kit.live(chair, 0, 0.17, -0.1), captain = doll(chair, '#23356b', { hat: '#ffffff', hair: '#e8e4dc', trousers: '#23356b' }), mug = kit.live(chair, 0.24, 0.3, 0.12)
    kit.disk(chair, '#8a5a34', 0.13, 0.05); kit.box(chair, '#e8e0cf', 0.32, 0.12, 0.3, 0, 0.06, 0); kit.box(back, '#e8e0cf', 0.32, 0.42, 0.09, 0, 0, 0); for (const s of [-1, 1]) kit.box(chair, '#8a5a34', 0.05, 0.05, 0.3, s * 0.18, 0.22, 0); captain.position.set(0, 0.12, 0.03); captain.scale.setScalar(1.1)
    kit.disk(mug, '#ffffff', 0.05, 0.09); kit.disk(mug, '#4a2c1c', 0.04, 0.01, 0, 0.085)
    const dory = kit.boat(yard, 0, 0, { len: 0.95, color: '#f4f1ea' }), mate = doll(dory, '#e9b23b', { hat: '#e9b23b' }); mate.position.set(0.18, 0.12, 0); mate.scale.setScalar(1.2); mate.rotation.y = 0.4; const cup = kit.live(yard); kit.disk(cup, '#ffffff', 0.05, 0.1)
    const waves = [0, 1, 2].map(() => { const w = kit.live(yard); kit.ball(w, '#2f86ad', 0.62, 0, 0, 0, 0.78, 1.75); kit.ball(w, '#eef8fb', 0.24, -0.06, 0.66, 0, 0.17, 1.3); return w })
    const crest = (t: number, i: number) => lerp(3.3, -3.6, part(t, 1.2 + i * 1.7, 3.6 + i * 1.7))
    secret('xbow', yard, {
      seconds: 9.5,
      cues: [[0.2, () => { sound.note(41, { dur: 0.9, voice: 'brass', vol: 0.14 }); sound.hiss({ from: 300, to: 700, dur: 2, vol: 0.12 }) }], ...[0, 1, 2].flatMap((i): Cue[] => [[1.85 + i * 1.7, () => { sound.hiss({ from: 900, to: 250, dur: 0.8, vol: 0.2 }); sparks.burst(yard.localToWorld(V(1.25, 0.4, 0)), { n: 20, colors: ['#ffffff', '#a9ddec'], up: 1.7, speed: 0.8 }) }]]), [2.55, () => sound.glide(700, 250, { dur: 0.5, vol: 0.09 })], [7.6, () => sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 170, voice: 'organ', vol: 0.08 })]],
      play(t) {
        waves.forEach((w, i) => { const x = crest(t, i); show(w, t > 0 ? hold(x, -3.5, -2.8, 2.6, 3.2) : 0); w.position.set(x, -0.15, 0.5) })
        // Ordinary boat: up, down, and there goes the coffee.
        dory.visible = t > 0.1; const near = waves.map((_, i) => crest(t, i) + 0.1), bump = Math.max(...near.map((d) => Math.exp(-d * d * 1.8))) * (t > 1.2 && t < 7.4 ? 1 : 0), tip = near.reduce((s, d) => s + d * Math.exp(-d * d * 1.6), 0) * (t > 1.2 && t < 7.4 ? 1 : 0)
        dory.position.set(-0.1, 0.62 * bump, 1.25); dory.rotation.z = 1.5 * tip; dory.scale.setScalar(Math.max(0.01, ramp(t, 0.1, 0.5) * (1 - ramp(t, 8.9, 9.4))))
        const f = part(t, 2.4, 3.5); cup.visible = t > 2.4 && t < 3.5; cup.position.set(lerp(0.1, -0.7, f), 0.9 + 2.6 * f * (1 - f) - 0.9 * f, 1.35); cup.rotation.z = f * 9
        ship.position.x = 0.1 * hold(t, 1, 3, 6.5, 8); ship.rotation.z = 0.02 * Math.sin(t * 2) * hold(t, 1, 2, 6, 7)
        const lean = hold(t, 7.3, 7.9, 8.8, 9.3); back.rotation.x = -0.6 * lean; captain.rotation.x = -0.6 * lean; mug.position.y = 0.3 + 0.14 * hold(t, 7.9, 8.2, 8.6, 8.9)
      },
      idle(t) { ship.position.y = 0.015 * Math.sin(t * 1.1) },
      focus: 0.21, look: [0, 0.7, 0.5], photo: 2.3,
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
    const pallet = kit.live(isle); kit.box(pallet, '#d8ae72', 0.46, 0.05, 0.4); kit.box(pallet, '#b98549', 0.46, 0.05, 0.4, 0, 0.1, 0); kit.rod(pallet, '#f0e2bf', [0, 0.1, 0], [0, 2.4, 0], 0.012)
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
        pallet.visible = t > 0.2 && t < 3.9; pallet.position.set(0.72, lerp(0.3, crown, (t * 2.5) % 1), 0.5)
        const lit = t > 5.2 ? ramp(t, 5.2, 6) * (1 - ramp(t, 11, 12)) : 0
        blaze.forEach((f, i) => { const y = Math.max(0.2, crown - 0.3 - i * 0.24 * part(t, 5.6, 7.5)); show(f, y > 0.21 || i < 2 ? lit : 0, 1.15 + i * 0.05); f.scale.y *= (i ? 0.85 : 1.7) + 0.3 * Math.sin(t * 13 + i * 2.1); f.position.set(0.12 * Math.sin(i * 2.4 + t), y, 0.12 + 0.05 * i); f.rotation.y = i * 2 + t })
        heat.visible = lit > 0; heat.position.set(0, Math.max(3, crown), 0.8); heat.scale.setScalar(Math.max(0.01, lit * (1 + 0.08 * Math.sin(t * 11))))
        if (dt && lit > 0.5 && Math.random() < 0.6) sparks.burst(isle.localToWorld(V(0, crown + 0.6, 0)), { n: 2, colors: ['#ffd24a', '#ff8a3c'], up: 2.2, speed: 0.6, gravity: -0.4, size: 0.04, life: 1.6 })
        crew.forEach((c, i) => { c.visible = t > 0; const joy = t > 5.4 && t < 12 ? 1 : 0; c.position.y = 0.2 + joy * 0.2 * Math.abs(Math.sin(t * 8 + i * 1.3)); face(c, -c.position.x, -c.position.z); c.rotation.z = t < 3.9 && t > 0 ? 0.12 * Math.sin(t * 8 + i) : 0 })
        flock.forEach((b, i) => { b.visible = t > 0; b.position.y = 0.02 * Math.sin(t * 3 + i) - 0.06 })
      },
      focus: 0.35, look: [0, 1.9, 0], photo: 7.2,
    })

    // ---------- the mountain with a pulse ----------
    const slope = kit.live(alps), CZ = -3.4, onSlope = (x: number, z: number) => V(x, height(x, z), z)
    const gash = Array.from({ length: 11 }, (_, i) => onSlope(6.6 + i * 0.17, CZ + [0.02, 0.06, -0.03, -0.01, 0.07, 0.04, -0.04, 0.03, 0.05, -0.02, 0][i])), crackA = kit.live(slope)
    for (let i = 1; i < 11; i++) kit.rod(crackA, '#1f1c22', gash[i - 1].toArray(), gash[i].toArray(), 0.03 + 0.03 * Math.sin((i / 11) * Math.PI))
    for (const [i, dz] of [[3, 0.22], [7, 0.26]]) { const v = gash[i]; kit.rod(crackA, '#1f1c22', v.toArray(), onSlope(v.x + 0.12, v.z + dz).toArray(), 0.025) }
    const glow = kit.live(slope); for (let i = 1; i < 11; i++) kit.rod(glow, kit.lit('#ff5a3c'), gash[i - 1].clone().add(V(0, 0.03, 0.03)).toArray(), gash[i].clone().add(V(0, 0.03, 0.03)).toArray(), 0.05)
    const eye = onSlope(8.35, -2.75), dishy = kit.live(slope, eye.x, eye.y, eye.z), dish = kit.live(dishy, 0, 0.42, 0)
    kit.rod(dishy, '#e8ecee', [0, -0.1, 0], [0, 0.42, 0], 0.03); kit.box(dishy, '#e2703a', 0.24, 0.2, 0.2, -0.2, -0.02, 0); kit.lathe(dish, '#ffffff', [[0, 0], [0.12, 0.03], [0.2, 0.1], [0.19, 0.11], [0.1, 0.05], [0, 0.02]]).rotation.x = -1; kit.ball(dish, '#e2453a', 0.03, 0, 0.08, -0.14)
    const pins = [2, 5, 8].map((i) => { const v = gash[i], g = kit.live(slope, v.x, v.y, v.z - 0.18); kit.rod(g, '#f4f1ea', [0, -0.05, 0], [0, 0.26, 0], 0.02); kit.ball(g, kit.glow('#ff5a3c', '#ff7a5c'), 0.04, 0, 0.28, 0); return g })
    const beams = pins.map((p) => { const b = kit.live(slope, eye.x, eye.y + 0.44, eye.z), to = p.position.clone().add(V(0, 0.28, 0)).sub(b.position); kit.rod(b, kit.lit('#ff3a2e'), [0, 0, 0], to.toArray(), 0.014); return b })
    // The village at its foot.
    for (const [c, x, z, t] of [['#f4efe2', 7.75, -2.42, 0.3], ['#c8553d', 8.25, -2.3, -0.1], ['#e6c36a', 7.25, -2.35, 0.1]] as [string, number, number, number][]) { const y = Math.max(0.08, height(x, z) - 0.04); kit.box(alps, '#8d9290', 0.3, 0.3, 0.34, x, y - 0.28, z).rotation.y = t; kit.house(alps, c, x, z, { w: 0.32, d: 0.36, h: 0.26, y, turn: t }) }
    const flee = [['#e2453a', 'x'], ['#2f7fc0', ''], ['#e9b23b', 'x'], ['#5b9a63', '']].map(([c, s]) => doll(slope, c, { skirt: s ? c : undefined })), note = kit.live(slope, 7.1, 2.6, -3)
    const paper = kit.sign(note, 'ONLY A DRILL', 0.3, 0, 0, 0, { bg: '#fff6df', ink: '#2f7f4f', font: '800 84px system-ui, sans-serif' }); paper.rotation.x = -0.3
    const cat = kit.live(slope); kit.ball(cat, '#e08a3c', 0.11, 0, 0.12, 0, 0.07, 0.06); kit.ball(cat, '#e08a3c', 0.06, 0.12, 0.2, 0); for (const s of [-1, 1]) kit.cone(cat, '#e08a3c', 0.02, 0.05, 0.12, 0.24, s * 0.03, 4); kit.rod(cat, '#e08a3c', [-0.1, 0.14, 0], [-0.17, 0.32, 0], 0.016)
    const path = (k: number, i: number) => { const x = lerp(8.6 - i * 0.05, 8.9 - i * 0.36, k), z = lerp(-2.15, -3.35 - (i % 2) * 0.15, k); return onSlope(x, z).add(V(0, 0.03, 0)) }
    secret('crack', slope, {
      seconds: 10,
      cues: [...[0.4, 0.8, 1.2].map((s, i): Cue => [s, () => sound.note(84 + i * 3, { voice: 'glass', vol: 0.12, dur: 0.15 })]), ...[1.7, 2.3, 2.9].map((s): Cue => [s, () => { sound.note(34, { voice: 'wood', vol: 0.3 }); sound.note(33, { voice: 'wood', vol: 0.2, delay: 0.16 }) }]), ...[3.4, 4.5, 5.6].map((s): Cue => [s, () => { sound.glide(420, 720, { dur: 0.5, vol: 0.08, type: 'triangle' }); sound.glide(720, 420, { dur: 0.5, vol: 0.08, type: 'triangle', delay: 0.5 }) }]), [7.4, () => sound.tune('72:.5 76:.5 79:.5 84', { bpm: 220, voice: 'glass' })]],
      play(t) {
        dish.rotation.y = t > 0 ? 0.9 * Math.sin(t * 1.6) : 0
        beams.forEach((b, i) => (b.visible = t > 0.4 + i * 0.4 && t < 3.4 && Math.sin(t * 24) > -0.6))
        glow.visible = t > 1.5 && t < 7.2; const beat = Math.max(0, Math.sin((t - 1.6) * 10.5)); glow.position.y = 0.02 * beat; glow.scale.y = 1 + 0.015 * beat
        flee.forEach((f, i) => { const k = ramp(t, 3.5 + i * 0.3, 6.6 + i * 0.2), v = path(k, i), run = k > 0 && k < 1; show(f, hold(t, 3.3, 3.6, 9.2, 9.7), 1.25); f.position.copy(v); f.position.y += run ? 0.07 * Math.abs(Math.sin(t * 13 + i)) : t > 7.4 ? 0.12 * Math.abs(Math.sin(t * 7 + i)) : 0; f.rotation.y = run ? Math.PI - 0.4 : 0 })
        // The cat is first, as always.
        const ck = ramp(t, 3.4, 5.4), cv = path(ck, 4); show(cat, hold(t, 3.3, 3.5, 9.2, 9.7), 1.5); cat.position.copy(cv); cat.rotation.y = ck < 1 ? 2 : -0.6
        show(note, pop(part(t, 7.3, 7.7)) * (1 - ramp(t, 9.2, 9.7)))
      },
      focus: 0.3, look: [7.6, 1.6, -3], photo: 2.2,
    })

    // ---------- Trollveggen and Trollstigen ----------
    const wall = (z: number, y: number, c: string, grow: number, dx: number) => kit.cut(alps, c, [[-2.4, -1], [-2.3, 2.2 * grow], [-1.95, 2.9 * grow], [-1.8, 2.7 * grow], [-1.5, 3.7 * grow], [-1.3, 3.3 * grow], [-1.05, 4.1 * grow], [-0.85, 3.6 * grow], [-0.6, 4.5 * grow], [-0.35, 3.9 * grow], [-0.1, 4.3 * grow], [0.15, 3.8 * grow], [0.45, 4.6 * grow], [0.7, 3.8 * grow], [1, 3.9 * grow], [1.2, 3.1 * grow], [1.5, 3.2 * grow], [1.8, 2.3 * grow], [2.3, 1.6 * grow], [2.4, -1]], 0.5, dx, y, z)
    wall(-6.6, 1.1, '#5f6873', 1, -7.1); wall(-6.15, 1.05, '#747d87', 0.8, -7.25); wall(-5.75, 1.2, '#8a9199', 0.55, -7.0)
    for (const [x, y, z, w, h] of [[6.55, 3.4, -5.88, 0.05, 0.7], [7.5, 3.2, -5.88, 0.07, 0.9], [8.1, 2.9, -5.88, 0.05, 0.6], [6.9, 4.7, -6.33, 0.06, 0.45], [7.65, 4.7, -6.33, 0.05, 0.5]]) kit.box(alps, '#f5f9fb', w, h, 0.03, -x, y, z)
    const bends: P2[] = [[6.6, -0.35], [8.3, -0.75], [6.6, -1.25], [8.3, -1.75], [6.55, -2.25], [8.25, -2.75], [6.6, -3.25], [8.2, -3.75], [6.8, -4.25], [7.6, -4.8]].map(([x, z]): P2 => [-x, z])
    const road: T.Vector3[] = []; for (let i = 1; i < bends.length; i++) for (let k = 0; k < 14; k++) { const s = k / 14, x = lerp(bends[i - 1][0], bends[i][0], 0.5 - 0.5 * Math.cos(Math.PI * s) * (0.75 + 0.25 * Math.abs(Math.cos(Math.PI * s)))), z = lerp(bends[i - 1][1], bends[i][1], s); road.push(V(x, height(x, z) + 0.05, z)) }
    const trollroad = new T.CatmullRomCurve3(road), pave = kit.mesh(alps, new T.TubeGeometry(trollroad, 260, 0.1, 6), '#4c4f58'); pave.position.y = -0.03
    kit.mesh(alps, new T.TubeGeometry(trollroad, 220, 0.125, 5), '#cfc7b4').position.y = -0.075
    for (const [i, [x, z]] of bends.slice(1, 9).entries()) if (i !== 4) kit.spruce(alps, x + (i % 2 ? 0.3 : -0.32), z + 0.05, 0.4, height(x + (i % 2 ? 0.3 : -0.32), z) - 0.02)
    // Stigfossen, the waterfall the road crosses.
    kit.tube(alps, silver, Array.from({ length: 12 }, (_, i): P3 => { const z = lerp(-4.9, -0.6, i / 11), x = -8.75 + 0.1 * Math.sin(i * 1.7); return [x, height(x, z) + 0.05, z] }), 0.06)
    const drive = kit.live(alps)
    const bus = kit.live(drive); kit.box(bus, '#e9b23b', 0.62, 0.24, 0.22, 0, 0.05, 0); kit.box(bus, '#2b3547', 0.56, 0.1, 0.23, 0.01, 0.16, 0); kit.box(bus, '#f7f3e8', 0.6, 0.03, 0.21, 0, 0.29, 0); for (const u of [-0.18, 0.2]) kit.box(bus, '#22202b', 0.1, 0.09, 0.24, u, 0, 0)
    const van = kit.live(drive); kit.box(van, '#ffffff', 0.44, 0.28, 0.21, -0.03, 0.05, 0); kit.box(van, '#ffffff', 0.12, 0.15, 0.2, 0.24, 0.05, 0); kit.box(van, '#2b3547', 0.06, 0.08, 0.21, 0.23, 0.14, 0); kit.box(van, '#3f8fb0', 0.44, 0.04, 0.22, -0.03, 0.13, 0); kit.box(van, '#e2453a', 0.24, 0.03, 0.05, -0.02, 0.33, 0.04); for (const u of [-0.15, 0.17]) kit.box(van, '#22202b', 0.09, 0.09, 0.22, u, 0, 0)
    const riders = ['#e2453a', '#2f7fc0', '#5b9a63'].map((c) => doll(drive, c)), warn = kit.group(alps, -6.15, height(-6.15, -0.75), -0.75)
    kit.rod(warn, '#8d929c', [0, 0, 0], [0, 0.5, 0], 0.02); kit.cut(warn, '#c8372d', [[-0.24, 0.4], [0.24, 0.4], [0, 0.82]], 0.03); kit.cut(warn, '#fff6df', [[-0.16, 0.445], [0.16, 0.445], [0, 0.73]], 0.04); kit.ball(warn, '#22202b', 0.045, 0, 0.52, 0.02, 0.07, 0.012); kit.ball(warn, '#22202b', 0.03, 0.04, 0.575, 0.02, 0.03, 0.012)
    const put = (o: T.Object3D, k: number, dir: 1 | -1) => { const c = Math.min(0.995, Math.max(0.005, k)), v = trollroad.getPointAt(c), d = trollroad.getTangentAt(c).multiplyScalar(dir); o.position.copy(v); o.position.y += 0.05; o.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y) * 0.8, 'YXZ') }
    act('trollstigen', drive, {
      seconds: 11,
      cues: [[0.2, () => sound.glide(90, 150, { dur: 2.6, type: 'sawtooth', vol: 0.05 })], [1.5, () => sound.tune('67:.5 72:.5 64', { bpm: 210, voice: 'brass', vol: 0.09 })], [3.2, () => { sound.tune('70:.4 70:.4', { bpm: 240, voice: 'brass', vol: 0.1 }); sound.hiss({ from: 2200, to: 900, dur: 0.4, vol: 0.12 }) }], ...[4, 4.5, 5, 5.5].map((s): Cue => [s, () => sound.note(88, { voice: 'glass', vol: 0.12, dur: 0.15 })]), [6.1, () => sound.glide(100, 190, { dur: 2.6, type: 'sawtooth', vol: 0.05 })], [9.3, () => { sound.tune('67:.5 72:.5 76:.5 79', { bpm: 220, voice: 'brass', vol: 0.08 }); sparks.burst(W(trollroad.getPointAt(0.96).add(V(0, 0.6, 0))), { n: 12, colors: ['#ffffff'], up: 0.8 }) }]],
      play(t) {
        drive.visible = t > 0
        // Nose to nose in a bend. The camper has to back all the way up to a wider spot.
        const b = 0.03 + 0.4 * part(t, 0.2, 3.1) + 0.06 * hold(t, 4, 5.4, 11, 12) + 0.47 * part(t, 6.1, 9), v = 0.93 - 0.44 * part(t, 0.6, 3.1) + 0.08 * ramp(t, 3.9, 5.7) - 0.5 * part(t, 6.6, 10)
        put(bus, b, 1); put(van, v, -1)
        const aside = hold(t, 5.4, 5.9, 7, 7.4); van.position.z += 0.2 * aside; van.position.y += 0.02 * aside; bus.position.y += t < 3.1 || t > 6.1 ? 0.01 * Math.abs(Math.sin(t * 17)) : 0; bus.rotation.z += 0.12 * boing(t, 3.1, 22, 5); van.rotation.z += 0.12 * boing(t, 3.1, 22, 5)
        const s = 1.15 * (1 - 0.99 * ramp(t, 10.5, 10.9)); bus.scale.setScalar(s); van.scale.setScalar(s * (1 - 0.98 * part(t, 9.8, 10.1)))
        riders.forEach((r, i) => { const at = trollroad.getPointAt(0.93); show(r, pop(part(t, 9 + i * 0.12, 9.4 + i * 0.12)) * (1 - ramp(t, 10.5, 10.9)), 1.2); r.position.set(at.x - 0.35 - i * 0.27, at.y + 0.1 * Math.abs(Math.sin(t * 9 + i)), at.z + 0.3) })
      },
      focus: 0.36, look: [-7.3, 2.15, -2.6],
    })

    // ---------- the Atlantic Road ----------
    // Built along its own line, then turned to run east-north-east like the real one, with the ocean in front.
    const road0 = kit.group(root, -11.7, 0, 6); road0.rotation.y = -0.885; road0.scale.setScalar(0.8)
    const strait = kit.group(road0, -8.4, 0, -6.6)
    const sea1 = kit.live(strait), skerries: [number, number, number][] = [[6.1, 8.35, 0.8], [7.35, 7.35, 0.42], [9.6, 5.45, 0.75], [10.7, 4.2, 0.65]]
    for (const [x, z, r] of skerries) { kit.area(strait, '#8f938f', [[x - r, z + 0.1], [x - 0.1, z - r * 0.8], [x + r, z - 0.1], [x + 0.2, z + r * 0.8]], { h: 0.16 }); kit.area(strait, '#8cb468', [[x - r * 0.7, z + 0.05], [x - 0.05, z - r * 0.5], [x + r * 0.7, z - 0.05], [x + 0.1, z + r * 0.5]], { h: 0.2 }) }
    // It starts from a bigger island, a long way from Ålesund's own.
    kit.area(strait, '#a9a59b', [[10.2, 3.2], [10.6, 2.2], [11.5, 1.9], [12.1, 2.7], [11.8, 3.8], [10.9, 4.2]], { h: 0.15 }); kit.area(strait, '#8cb468', [[10.45, 3.15], [10.75, 2.4], [11.45, 2.15], [11.9, 2.75], [11.6, 3.6], [10.9, 3.9]], { h: 0.2 }); kit.house(strait, '#c8553d', 11.45, 2.65, { w: 0.4, d: 0.5, h: 0.32, y: 0.19, turn: 0.9 })
    const deck = new T.CatmullRomCurve3([V(5.6, 0.24, 8.7), V(6.4, 0.25, 8.15), V(7.3, 0.3, 7.5), V(8, 0.95, 7.05), V(8.5, 1.32, 6.6), V(8.95, 0.95, 6.05), V(9.4, 0.3, 5.55), V(10.1, 0.25, 4.85), V(10.75, 0.24, 4.05), V(11.1, 0.23, 3.4)])
    for (let i = 0; i < 60; i++) { const a = deck.getPointAt(i / 60), b = deck.getPointAt((i + 1) / 60), d = b.clone().sub(a), g = kit.group(strait, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YXZ'); kit.box(g, '#4c4f58', d.length() + 0.03, 0.05, 0.34, 0, -0.05, 0); if (a.y > 0.3) kit.box(g, '#e6e4dc', d.length() + 0.02, 0.1, 0.36, 0, -0.15, 0); for (const s of [-1, 1]) kit.box(g, '#f4f1ea', d.length() + 0.03, 0.05, 0.02, 0, 0.03, s * 0.17); if (i % 3 === 0) kit.box(g, '#ffffff', 0.07, 0.01, 0.02, 0, 0, 0) }
    for (const k of [0.41, 0.6]) { const v = deck.getPointAt(k); kit.box(strait, '#dcdad2', 0.14, v.y + 0.1, 0.24, v.x, -0.15, v.z) }
    const car = kit.car(sea1, '#e2453a'), angler = kit.person(sea1, 0, 0, 0, { coat: '#e9b23b', hat: '#2f7fc0', size: 1.45 }), rod = kit.live(angler.armR, 0.02, -0.14, 0.02), catchy = kit.live(sea1), surf = kit.live(sea1), stand = V(7.25, 0.2, 7.75)
    kit.rod(rod, '#6b4a35', [0, 0, 0], [0.1, -0.7, 0.2], 0.014); kit.ball(catchy, '#8d9a6b', 0.26, 0, 0, 0, 0.12, 0.08); kit.ball(catchy, '#f2ecd2', 0.22, 0.02, -0.035, 0, 0.09, 0.07); kit.cone(catchy, '#7c8a5c', 0.11, 0.16, -0.24, -0.08, 0, 4); for (const s of [-1, 1]) kit.ball(catchy, '#ffffff', 0.032, 0.17, 0.04, s * 0.055)
    for (const [x, r, h] of [[-0.95, 0.45, 0.5], [-0.45, 0.55, 0.85], [0.1, 0.6, 1.05], [0.6, 0.5, 0.8], [1, 0.4, 0.45]]) { kit.ball(surf, '#2f86ad', r, x, 0, 0, h, 0.5); kit.ball(surf, '#4fa5c4', r * 0.8, x, h * 0.18, -0.12, h * 0.85, 0.45) }
    for (let i = 0; i < 26; i++) { const x = lerp(-1.15, 1.2, i / 25), h = 1.02 * Math.cos((x - 0.1) * 1.15); kit.ball(surf, i % 3 ? '#ffffff' : '#dff1f6', 0.09 + 0.07 * dice(i, 3), x, h + 0.08 * dice(i, 1), -0.2 + 0.3 * dice(i, 2)) }
    act('atlantic', sea1, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(110, 240, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [1.6, () => { sound.tune('72:.5 76:.5', { bpm: 260, voice: 'glass' }) }], [3.7, () => { sound.hiss({ from: 250, to: 1200, dur: 1.2, vol: 0.24 }) }], [4.6, () => { sound.hiss({ from: 1500, to: 250, dur: 1, vol: 0.28 }); sparks.burst(strait.localToWorld(V(8.4, 1.5, 6.7)), { n: 80, colors: ['#ffffff', '#a9ddec'], up: 3, speed: 1.9, life: 1.4 }) }], [5.8, () => sound.tune('55:.5 60', { bpm: 200, voice: 'wood', vol: 0.18 })], [7, () => { sound.tune('70:.4 70:.4', { bpm: 240, voice: 'brass', vol: 0.09 }); sound.glide(700, 300, { dur: 0.6, vol: 0.08, delay: 0.4 }) }]],
      play(t) {
        sea1.visible = t > 0
        const k = 0.03 + 0.47 * ramp(t, 0.2, 3.8) + 0.45 * ramp(t, 5.2, 8.2), c = Math.min(0.97, k), v = deck.getPointAt(c), d = deck.getTangentAt(c)
        car.position.copy(v); car.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YXZ'); car.scale.setScalar(1.35 * (1 - 0.99 * ramp(t, 9, 9.5))); car.position.y += 0.1 * boing(t, 5.75, 18, 4)
        // The wave takes the fish back, and gives it to somebody else.
        const wave = hold(t, 3.7, 4.6, 4.8, 5.8); surf.visible = wave > 0.01; surf.position.set(8.3, -1.35 + 1.6 * wave, 7.8 - 0.85 * ramp(t, 3.7, 4.8)); surf.scale.set(1, 1 + 0.3 * wave, 1); surf.rotation.y = 0.75
        const out = 1 - ramp(t, 9, 9.5); angler.g.position.copy(stand); angler.g.rotation.y = 0.9; angler.g.scale.setScalar(1.45 * Math.max(0.01, out)); angler.armR.rotation.x = -1.3 - 0.35 * hold(t, 1.4, 1.7, 3.8, 4.2); angler.armL.rotation.x = t > 6 ? -2.6 + 0.5 * Math.sin(t * 14) : -1; if (t > 6) angler.g.rotation.y = lerp(0.9, 2, ramp(t, 6, 6.6))
        const held = V(7.75, 0.75 + 0.03 * Math.sin(t * 20), 8.05), fly = part(t, 4.6, 5.75), roof = car.position.clone().add(V(0, 0.4, 0))
        catchy.visible = t > 1.4 && out > 0.02; catchy.scale.setScalar(Math.max(0.01, 1.25 * out))
        if (fly < 1) { catchy.position.lerpVectors(held, roof, fly); catchy.position.y += 1.7 * 4 * fly * (1 - fly) - 1.1 * (1 - ramp(t, 1.4, 1.9)) } else catchy.position.copy(roof)
        catchy.rotation.set(0, fly < 1 ? 0 : car.rotation.y, fly < 1 ? 1.4 + fly * 11 : 0.12 * Math.sin(t * 25))
      },
      focus: 0.2, look: [8.1, 0.9, 6.9],
    })

    // ---------- Giske, and the road under the sea ----------
    const GX = 6.9, GZ = 11.7
    kit.area(root, '#d9cfae', [[GX - 1.7, GZ], [GX - 0.9, GZ - 1.3], [GX + 0.8, GZ - 1.35], [GX + 1.55, GZ - 0.3], [GX + 1, GZ + 1], [GX - 0.7, GZ + 1.1]], { h: 0.1 }); kit.area(root, '#97c46d', [[GX - 1.5, GZ], [GX - 0.8, GZ - 1.1], [GX + 0.7, GZ - 1.15], [GX + 1.35, GZ - 0.3], [GX + 0.85, GZ + 0.8], [GX - 0.6, GZ + 0.9]], { h: 0.17 })
    kit.house(root, '#f7f6f0', GX - 0.45, GZ - 0.3, { w: 0.4, d: 0.7, h: 0.34, y: 0.16, pitch: 0.8, turn: 0.7, roof: '#4b4f58', chimney: false }); kit.cone(root, '#4b4f58', 0.13, 0.45, GX - 0.45, 0.72, GZ - 0.3, 4)
    kit.house(root, '#c8553d', GX - 0.3, GZ + 0.55, { w: 0.34, d: 0.4, h: 0.26, y: 0.16, turn: -0.3 }); kit.house(root, '#e6c36a', GX + 0.35, GZ - 0.75, { w: 0.34, d: 0.4, h: 0.26, y: 0.16, turn: 0.2 })
    // Ellingsøya in the north-east, where the first tunnel comes up. The road goes on under the next fjord to Valderøya and Giske.
    const EX = -8.4, EZ = 10
    kit.area(root, '#d9cfae', [[EX - 2.3, EZ - 0.5], [EX - 0.8, EZ - 1.35], [EX + 1.5, EZ - 1.65], [EX + 2.5, EZ - 0.5], [EX + 1.7, EZ + 0.9], [EX - 0.8, EZ + 1.2]], { h: 0.1 }); kit.area(root, '#97c46d', [[EX - 2, EZ - 0.4], [EX - 0.7, EZ - 1.15], [EX + 1.4, EZ - 1.45], [EX + 2.25, EZ - 0.45], [EX + 1.5, EZ + 0.7], [EX - 0.7, EZ + 0.95]], { h: 0.17 })
    for (const [c, x, z, t] of [['#c8553d', -0.9, 0.3, 0.2], ['#f4efe2', -0.35, -0.75, -0.2], ['#e6c36a', -1.35, -0.35, 0.3]] as [string, number, number, number][]) kit.house(root, c, EX + x, EZ + z, { w: 0.4, d: 0.46, h: 0.32, y: 0.16, turn: t })
    const mouthL = V(EX + 1.25, 0.16, EZ - 0.85), mouthR = V(-6.35, G, 5.6)
    for (const [m, s] of [[mouthL, -1], [mouthR, 1]] as [T.Vector3, number][]) {
      const g = kit.group(root, m.x, m.y, m.z); g.rotation.y = s < 0 ? -0.15 : 0.95
      const arch = (r: number): [number, number][] => [[-r, 0], ...Array.from({ length: 11 }, (_, i): [number, number] => [-Math.cos((i / 10) * Math.PI) * r, 0.1 + Math.sin((i / 10) * Math.PI) * r]), [r, 0]]
      kit.ball(g, '#88a868', 0.42, 0, 0, -0.32, 0.46, 0.36); kit.cut(g, '#d8d2c4', arch(0.29), 0.16, 0, 0, -0.03); kit.cut(g, '#1b1820', arch(0.215), 0.18, 0, 0, -0.03)
      const l = kit.box(g, '#4c4f58', 0.3, 0.02, 0.5, 0, 0.005, 0.25); l.name = 'road'
    }
    const under = kit.live(root), racer = kit.car(under, '#2f7fc0'), ferry = kit.live(under), queue = doll(ferry, '#e9b23b', { hair: '#6d4630' })
    kit.area(ferry, '#ffffff', [[-0.7, -0.24], [0.45, -0.24], [0.75, 0], [0.45, 0.24], [-0.7, 0.24]], { h: 0.2, soft: false, y: -0.03 }); kit.box(ferry, '#2f6f9e', 1.1, 0.04, 0.5, -0.12, 0.1, 0); kit.box(ferry, '#f4f1ea', 0.5, 0.2, 0.3, -0.35, 0.17, 0); kit.box(ferry, kit.window, 0.52, 0.08, 0.31, -0.35, 0.25, 0); kit.disk(ferry, '#c8372d', 0.06, 0.2, -0.45, 0.37, 0); queue.position.set(0.22, 0.17, 0); queue.scale.setScalar(1.15); queue.rotation.y = 0.3
    const deep = Array.from({ length: 9 }, () => { const g = kit.live(under); kit.disk(g, kit.lit('#ffe08a'), 0.17, 0.02, 0, 0, 0, 0.17, 14); return g }), look = [0, 1, 2].map((i) => { const f = kit.live(under); kit.ball(f, ['#8d9a6b', '#e08a3c', '#7f93a8'][i], 0.2, 0, 0, 0, 0.1, 0.07); kit.cone(f, ['#7c8a5c', '#c86f2a', '#64788c'][i], 0.09, 0.14, -0.18, -0.07, 0, 4); for (const s of [-1, 1]) { kit.ball(f, '#ffffff', 0.04, 0.12, 0.05, s * 0.05); kit.ball(f, '#1c1b26', 0.02, 0.14, 0.055, s * 0.075) } return f })
    const sip = doll(under, '#2f7fc0', { hair: '#2b2024' }); const mugs = kit.live(sip, 0.13, 0.3, 0.1); kit.disk(mugs, '#ffffff', 0.045, 0.08)
    const seabed = (k: number) => V(lerp(mouthR.x - 0.2, mouthL.x, k) + 0.3 * Math.sin(Math.PI * k), 0.03, lerp(mouthR.z + 0.6, mouthL.z - 0.5, k))
    act('tunnel', under, {
      seconds: 10,
      cues: [[0.2, () => { sound.note(45, { dur: 0.8, voice: 'brass', vol: 0.12 }); sound.glide(120, 260, { dur: 0.9, type: 'sawtooth', vol: 0.05 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [1.7 + i * 0.27, () => sound.note(64 - 2 * Math.min(i, 8 - i), { voice: 'glass', vol: 0.12, dur: 0.3 })]), ...[2.2, 2.9, 3.5].map((s, i): Cue => [s, () => splash(seabed(0.25 + i * 0.25), 12)]), [4.4, () => sound.glide(260, 120, { dur: 0.7, type: 'sawtooth', vol: 0.05 })], [5.3, () => sound.tune('72:.5 76:.5 79', { bpm: 230, voice: 'glass' })], [8.2, () => sound.note(45, { dur: 0.8, voice: 'brass', vol: 0.12 })]],
      play(t) {
        under.visible = t > 0
        const out = 1 - ramp(t, 9.3, 9.8), sail = 0.12 * part(t, 0.3, 1.5) + 0.88 * part(t, 1.5, 8.2)
        ferry.position.set(lerp(-3.4, -5.7, sail), 0.02 * Math.sin(t * 3), lerp(7.9, 8.9, sail)); ferry.rotation.y = Math.PI + 0.4; ferry.scale.setScalar(Math.max(0.01, out)); queue.rotation.y = Math.PI + 0.3 
        // Into the hill, under the fish, and up on the other island.
        const inn = part(t, 0.4, 1.6), up2 = ramp(t, 4.4, 5.2); racer.visible = (t < 1.6 || t > 4.4) && out > 0.02
        const g = t < 3 ? V(mouthR.x + lerp(0.95, -0.08, inn), G + 0.02, mouthR.z + lerp(0.68, -0.06, inn)) : V(lerp(mouthL.x, mouthL.x - 0.45, up2), 0.18, lerp(mouthL.z, mouthL.z + 0.7, up2)); racer.position.copy(g); racer.rotation.y = t < 3 ? Math.PI - 0.62 : -2.1; racer.scale.setScalar(1.1 * Math.max(0.01, out))
        deep.forEach((l, i) => { const k = hold(t, 1.7 + i * 0.27, 1.85 + i * 0.27, 2.2 + i * 0.27, 2.7 + i * 0.27); show(l, k, 1.2); l.position.copy(seabed((i + 0.5) / 9)) })
        look.forEach((f, i) => { const s = 2.2 + i * 0.65, k = hop(t, s, s + 1.1); f.visible = k > 0; f.position.copy(seabed(0.25 + i * 0.25)).add(V(0.25 - 0.5 * part(t, s, s + 1.1), 0.75 * k - 0.1, 0.1)); f.rotation.set(0, Math.PI, lerp(-0.9, 0.9, part(t, s, s + 1.1))); f.scale.setScalar(1.35) })
        show(sip, pop(part(t, 5.3, 5.7)) * out, 1.35); sip.position.set(mouthL.x + 0.25, 0.17, mouthL.z + 0.62); sip.rotation.y = 0.6; mugs.position.y = 0.3 + 0.09 * Math.max(0, Math.sin(t * 2.5)); sip.rotation.z = t > 8.2 ? 0.1 * Math.sin(t * 9) : 0
      },
      focus: 0.24, look: [-6.9, 0.5, 7.7],
    })

    // ---------- Runde ----------
    const cliff = kit.live(root, 12.25, 0, 5.2), rock = kit.hill(cliff, -0.35, -0.35, 1.75, 1.75, { colors: ['#7f8a80', '#8d9492', '#84ad60', '#79a657'], peak: 1, rough: 0.3, seed: 5 })
    kit.area(cliff, '#8d9290', [[-1.5, 0.6], [-1, -1.6], [1, -1.4], [1.5, 0.2], [0.4, 1.3]], { h: 0.1 })
    const puffin = (x: number, z: number, turn: number, size = 1) => {
      const g = kit.live(cliff, x, rock(x, z) - 0.01, z); g.rotation.y = turn; g.scale.setScalar(size)
      kit.ball(g, '#22242e', 0.13, -0.01, 0.2, 0, 0.18, 0.12); kit.ball(g, '#ffffff', 0.11, 0.045, 0.18, 0, 0.15, 0.1); kit.ball(g, '#22242e', 0.095, 0.02, 0.41, 0, 0.09); kit.ball(g, '#f4f4f0', 0.075, 0.05, 0.41, 0, 0.07, 0.085)
      kit.cone(g, '#ff7a2e', 0.06, 0.15, 0.1, 0.4, 0, 8).rotation.z = -Math.PI / 2; kit.ball(g, '#e8c24a', 0.045, 0.1, 0.4, 0, 0.06, 0.04)
      for (const s of [-1, 1]) { kit.ball(g, '#1b1820', 0.014, 0.09, 0.44, s * 0.065); kit.ball(g, '#ff7a2e', 0.045, 0.05, 0.02, s * 0.055, 0.018, 0.03) }
      const wings = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.28, s * 0.1); kit.ball(w, '#22242e', 0.07, -0.02, -0.09, s * 0.02, 0.12, 0.022); return w })
      return Object.assign(g, { spread(k: number, t: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k * (1.5 + 0.7 * Math.sin(t * 26)))) } })
    }
    const crowd = [[-0.75, 0.35, -0.6, 1], [-0.15, 0.1, -1.2, 1.05], [-1.1, -0.1, -0.9, 0.95], [-0.45, -0.45, -1, 0.95]].map(([x, z, t, s]) => puffin(x, z, t, s)), hero = puffin(0.35, 0.5, -0.7, 1.3), perch = hero.position.clone(), dip = V(1.25, 0, 1.55)
    const sprats = kit.live(hero, 0.14, 0.37, 0), coin = kit.live(hero, 0.24, 0.36, 0); for (const s of [-2, -1, 0, 1, 2]) kit.ball(sprats, '#c3d3dc', 0.035, 0.05, -0.04, s * 0.055, 0.11, 0.022); const gold = kit.disk(coin, '#f6c53a', 0.17, 0.04, 0, 0, 0, 0.17, 18); gold.rotation.z = Math.PI / 2; const rimy = kit.disk(coin, '#d99a22', 0.11, 0.05, 0.005, 0, 0, 0.11, 18); rimy.rotation.z = Math.PI / 2
    const diver = doll(cliff, '#22242e', { hair: '#22242e', trousers: '#22242e' }), chest = kit.live(diver, 0, 0.3, 0.2); kit.box(diver, '#bfe4f2', 0.14, 0.06, 0.05, 0, 0.42, 0.07); kit.rod(diver, '#e2703a', [0.09, 0.4, 0.03], [0.1, 0.62, 0], 0.016); kit.box(chest, '#7a4f35', 0.34, 0.16, 0.2, 0, 0, 0); kit.box(chest, '#e2b04a', 0.05, 0.17, 0.21, 0, 0, 0); for (let i = 0; i < 7; i++) kit.ball(chest, '#f6c53a', 0.05, -0.12 + i * 0.04, 0.17, 0.05 * Math.sin(i * 3), 0.03)
    const wreck = kit.live(cliff, 1.7, 0, 0.75); kit.rod(wreck, '#6b4a35', [0, -0.2, 0], [0.22, 0.75, 0], 0.035); kit.rod(wreck, '#6b4a35', [0, 0.5, -0.25], [0.24, 0.48, 0.25], 0.022); kit.cut(wreck, '#cfc6b0', [[-0.02, 0], [0.22, 0.05], [0.18, 0.3], [0.02, 0.32]], 0.012, 0.12, 0.15, 0.05).rotation.y = 0.5
    const arc = (t: number, a: number, b: number, from: T.Vector3, to: T.Vector3, high: number) => { const k = part(t, a, b), v = from.clone().lerp(to, k); v.y += high * 4 * k * (1 - k); return v }
    secret('puffin', cliff, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(200, 130, { dur: 0.35, type: 'sawtooth', vol: 0.06 })], ...[1.2, 4.6].map((s): Cue => [s, () => splash(cliff.localToWorld(dip.clone()))]), [3, () => { sound.tune('67:.5 72', { bpm: 230, voice: 'wood' }) }], [6.5, () => { sound.tune('84:.5 88:.5 91:.5 96:2', { bpm: 280, voice: 'glass', vol: 0.12 }); sparks.burst(hero.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.6, 0)), { n: 10, colors: ['#ffe27a'], up: 1 }) }], [7.1, () => { splash(cliff.localToWorld(dip.clone()), 30) }], [7.7, () => { sound.tune('72:.3 76:.3 79:.3 84:.3 88:.3 91', { bpm: 260, vol: 0.09 }); sparks.burst(cliff.localToWorld(dip.clone().setY(0.6)), { n: 60, colors: ['#f6c53a', '#ffe27a', '#dfe3e8'], up: 3, speed: 1.3, life: 1.6, size: 0.07 }) }]],
      play(t) {
        const trip = (a: number) => { if (t < a) return false; if (t < a + 0.8) { hero.position.copy(arc(t, a, a + 0.8, perch, dip, 0.7)); hero.rotation.z = lerp(0.4, -1.4, part(t, a, a + 0.8)) } else if (t < a + 1.7) hero.position.copy(dip).setY(-1.2); else { hero.position.copy(arc(t, a + 1.7, a + 2.5, dip, perch, 0.6)); hero.rotation.z = 0.5 * (1 - part(t, a + 1.7, a + 2.5)) } return true }
        hero.position.copy(perch); hero.rotation.z = 0; if (!trip(3.8)) trip(0.4)
        const air = hold(t, 0.35, 0.5, 2.8, 3) * (t < 1.2 || t > 2.05 ? 1 : 0) + hold(t, 3.75, 3.9, 6.2, 6.4) * (t < 4.6 || t > 5.45 ? 1 : 0); hero.spread(air, t); hero.rotation.y = lerp(-0.7, -0.95, 0)
        sprats.visible = t > 2 && t < 3.7; coin.visible = t > 5.4 && t < 9; coin.scale.setScalar(1 + 0.5 * ramp(t, 6.2, 6.6))
        crowd.forEach((c, i) => { c.position.y = rock(c.position.x, c.position.z) - 0.01 + (t > 6.4 && t < 8.8 ? 0.14 * Math.abs(Math.sin(t * 9 + i)) : 0); c.spread(t > 6.4 && t < 8.8 ? 0.7 : 0, t) })
        show(diver, t > 7 ? 1 - ramp(t, 9, 9.3) : 0, 1.55); diver.position.copy(dip).setY(lerp(-0.8, -0.3, ramp(t, 7, 7.4))); diver.rotation.y = 0.2; chest.position.y = 0.3 + 0.16 * ramp(t, 7.3, 7.7)
      },
      idle(t) { crowd.forEach((c, i) => (c.rotation.z = 0.07 * Math.sin(t * 1.4 + i * 1.7))); hero.rotation.z = 0.08 * Math.sin(t * 2); hero.spread(Math.sin(t * 0.7) > 0.8 ? 0.5 : 0, t) },
      focus: 0.22, look: [0.6, 1.5, 0.5], photo: 6.6,
    })

    // ---------- Hessa, and the aquarium on its shore ----------
    // The next island west of the town, with the hill Sukkertoppen, "the sugarloaf".
    kit.area(root, stone, [[7.5, 7.3], [8.1, 6.5], [9.3, 6.2], [10.5, 6.8], [11, 8], [10.8, 9.2], [9.4, 9.8], [8, 9.2]], { h: G }); kit.area(root, grass, [[7.75, 7.3], [8.25, 6.7], [9.3, 6.4], [10.35, 6.95], [10.75, 8], [10.45, 8.7], [9.3, 8.9], [8.1, 8.8]], { h: G + 0.015 })
    kit.hill(root, 9.35, 7.3, 0.95, 1.15, { colors: ['#7fb25f', '#6ea355', '#939a90'], seed: 7, rough: 0.1, peak: 1.2 })
    for (const [c, x, z, t] of [['#f4efe2', 8.28, 7.12, 0.4], ['#c8553d', 8.3, 7.75, -0.2], ['#e6c36a', 10.45, 7.6, 0.3]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.38, d: 0.44, h: 0.32, y: G, turn: t })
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
    const penguins = [0, 1, 2].map((i) => { const g = kit.live(seapark, 0.62 + i * 0.26, 0, 0.78 - 0.13 * (i % 2)); kit.ball(g, '#22242e', 0.08, 0, 0.12, 0, 0.12); kit.ball(g, '#ffffff', 0.066, 0, 0.11, 0.025, 0.1); kit.ball(g, '#22242e', 0.055, 0, 0.255, 0); kit.cone(g, '#ff9a3c', 0.018, 0.06, 0, 0.25, 0.045, 5).rotation.x = Math.PI / 2; return g })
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
      focus: 0.16, look: [0, 0.4, 0.2],
    })

    // ---------- Molde, with jazz and roses ----------
    // On the mainland to the east-north-east, so the land runs on past the edge.
    kit.area(root, stone, [[-15.5, 0.9], [-13.9, 0.5], [-11.8, 0.9], [-10.6, 1.7], [-10.3, 2.8], [-10.9, 3.6], [-12.6, 3.75], [-14.4, 3.6], [-15.1, 3.4]], { h: G }); kit.area(root, grass, [[-15.2, 1.1], [-13.9, 0.75], [-11.9, 1.1], [-10.9, 1.8], [-10.75, 2.5], [-12.4, 2.9], [-14.3, 3.2], [-14.9, 3.1]], { h: G + 0.015 })
    const varden = kit.hill(root, -13.5, 1.75, 1, 0.95, { colors: ['#7fb25f', '#5f9350', '#7f9a68'], seed: 11, rough: 0.08 })
    kit.forest(root, -13.5, 1.75, 0.9, 12, { height: (x, z) => Math.max(G - 0.02, varden(x, z) + 0.03), size: 0.45, seed: 12 })
    for (const [c, x, z, t] of [['#f4efe2', -14.2, 3.05, 0.1], ['#e9c9c0', -13.5, 3.15, -0.1], ['#e6c36a', -12.75, 3.05, 0.15], ['#8fb0c4', -11.95, 1.45, -0.2], ['#f4efe2', -11.2, 1.75, -0.5]] as [string, number, number, number][]) kit.house(root, c, x, z, { w: 0.42, d: 0.46, h: 0.38, y: G, turn: t })
    const gig = kit.live(root, -11.55, G, 2.75), rosy = ['#e2304a', '#ff8fb0', '#ffd9e0', '#e2304a', '#ffb43a']
    kit.box(gig, '#6b4a35', 1.3, 0.12, 0.7); kit.cut(gig, '#2f4a6e', [[-0.68, 0], [0.68, 0], [0.62, 0.6], [0.3, 0.92], [-0.3, 0.92], [-0.62, 0.6]], 0.06, 0, 0.1, -0.36); for (let i = 0; i < 7; i++) kit.ball(gig, kit.lit('#ffe08a'), 0.03, -0.54 + i * 0.18, 0.72 + 0.16 * Math.sin((i / 6) * Math.PI), -0.29)
    const trio = [['#1f2a44', '#1b1a22', -0.42], ['#8c3a34', '', 0.02], ['#f4f1ea', '#c8372d', 0.42]].map(([c, hat, x]) => kit.person(gig, x as number, 0.12, 0.02, { coat: c as string, hat: (hat as string) || undefined, size: 1.05 }))
    const horn = kit.live(trio[0].g, 0, 0.37, 0.09); kit.rod(horn, '#f2c14a', [0, 0, 0], [0, 0, 0.24], 0.016); kit.cone(horn, '#f2c14a', 0.06, 0.09, 0, 0, 0.31, 12).rotation.x = -Math.PI / 2; kit.ring(horn, '#f2c14a', 0.04, 0.01, 0, -0.035, 0.12).rotation.y = Math.PI / 2
    const bass = kit.live(gig, 0.02, 0.12, 0.17); kit.ball(bass, '#a4552e', 0.11, 0, 0.13, 0, 0.13, 0.05); kit.ball(bass, '#a4552e', 0.08, 0, 0.29, 0, 0.09, 0.045); kit.rod(bass, '#3b2a26', [0, 0.3, 0.03], [0, 0.62, 0], 0.016)
    kit.disk(gig, '#e2453a', 0.1, 0.13, 0.42, 0.12, 0.24); kit.disk(gig, '#f7f5ee', 0.095, 0.01, 0.42, 0.25, 0.24); const cymbal = kit.live(gig, 0.6, 0.45, 0.16); kit.disk(cymbal, '#f2c14a', 0.09, 0.01); kit.rod(gig, '#8d929c', [0.6, 0.12, 0.16], [0.6, 0.45, 0.16], 0.01)
    const roses = Array.from({ length: 10 }, (_, i) => { const x = -1.02 + i * 0.226, g = kit.live(gig, x, 0, 0.62 - 0.35 * Math.abs(x) ** 3 + 0.06 * (i % 2)), c = rosy[i % 5]; kit.rod(g, '#4f8f4a', [0, 0, 0], [0, 0.34, 0], 0.016); kit.ball(g, '#4f8f4a', 0.05, 0.05, 0.16, 0, 0.02, 0.03); kit.ball(g, c, 0.09, 0, 0.38, 0, 0.075); kit.ball(g, '#ffffff', 0.03, 0, 0.445, 0.01, 0.015); for (let k = 0; k < 5; k++) kit.ball(g, c, 0.055, Math.cos(k * 1.257) * 0.07, 0.385, Math.sin(k * 1.257) * 0.07, 0.05); return g })
    const beat = [0.6, 1.1, 1.35, 1.85, 2.35, 2.6, 3.1, 3.6, 3.85, 4.6], riff = [67, 70, 72, 73, 72, 70, 67, 65, 67, 72]
    secret('jazz', gig, {
      seconds: 9,
      cues: [...beat.map((s, i): Cue => [s, () => sound.note(riff[i], { voice: 'brass', dur: i === 9 ? 1.1 : 0.28, vol: 0.11 })]), ...Array.from({ length: 14 }, (_, i): Cue => [0.6 + i * 0.5, () => { sound.note([36, 39, 41, 43][i % 4], { voice: 'wood', dur: 0.25, vol: 0.2 }); sound.hiss({ from: 5000, to: 4000, dur: 0.06, vol: 0.04 }) }]), [5.9, () => sound.tune('72:.6 70:.4 67:.6 65:.4 67:2', { bpm: 170, voice: 'brass', vol: 0.1 })], [7.7, () => { sound.hiss({ from: 900, to: 2200, dur: 1, vol: 0.1 }); sparks.burst(gig.localToWorld(V(0, 1.1, 0.4)), { n: 50, colors: rosy, up: 1.6, speed: 1.1, gravity: -0.6, life: 1.6, size: 0.08 }) }]],
      play(t) {
        // A rose opens for every note.
        const on = hold(t, 0.4, 0.7, 7.6, 8)
        roses.forEach((r, i) => { const k = pop(part(t, beat[i], beat[i] + 0.4)) * (1 - ramp(t, 8.2, 8.8)); r.scale.setScalar(0.45 + 0.85 * k); r.rotation.z = 0.16 * Math.sin(t * 6.28 + i) * on })
        trio.forEach((p, i) => { p.g.position.y = 0.12 + 0.025 * Math.abs(Math.sin(t * 6.28 + i)) * on; p.g.rotation.z = 0.07 * Math.sin(t * 3.14 + i) * on })
        const wail = hold(t, 4.5, 4.8, 5.6, 5.9); trio[0].g.rotation.x = -0.35 * wail; trio[0].armL.rotation.x = trio[0].armR.rotation.x = -1.6
        trio[1].armL.rotation.x = -2.1; trio[1].armR.rotation.x = -1 + 0.3 * Math.sin(t * 12.56) * on; trio[2].armL.rotation.x = -1.1 + 0.5 * Math.sin(t * 12.56) * on; trio[2].armR.rotation.x = -1.1 - 0.5 * Math.sin(t * 12.56) * on; cymbal.rotation.z = 0.2 * Math.sin(t * 12.56) * on
      },
      focus: 0.16, look: [0, 0.45, 0.2], photo: 5,
    })

    // ---------- Godøya, with the lighthouse at Alnes ----------
    kit.area(root, '#a9a59b', [[9.35, 11.1], [9.7, 10.5], [10.4, 10.4], [10.85, 10.9], [10.5, 11.5], [9.9, 11.75]], { h: 0.14 }); kit.area(root, '#97c46d', [[9.5, 11.1], [9.8, 10.65], [10.35, 10.55], [10.7, 10.9], [10.4, 11.35], [9.9, 11.55]], { h: 0.2 })
    const alnes = kit.group(root, 9.95, 0.19, 11.15); kit.box(alnes, '#f7f5ee', 0.3, 0.62, 0.3); for (const y of [0.14, 0.4]) kit.box(alnes, '#c8372d', 0.31, 0.11, 0.31, 0, y, 0); kit.disk(alnes, kit.glow('#ffe08a', '#cfe4ea'), 0.1, 0.14, 0, 0.62, 0, 0.1, 10); kit.cone(alnes, '#c8372d', 0.15, 0.13, 0, 0.76, 0, 12); kit.halo(alnes, '#ffe08a', 1.4, 0, 0.69, 0.1, { strength: 0.5 })
    kit.house(root, '#f4efe2', 10.4, 10.9, { w: 0.32, d: 0.36, h: 0.26, y: 0.19, turn: -0.3 })

    // ---------- Vigra, the flat island with the airport ----------
    // North-north-west of the town. The runway points east-north-east, which is to the left here and slightly back.
    const vigra = kit.group(root, -3, 0, 13.1); vigra.rotation.y = -0.14
    kit.area(vigra, '#d9cfae', [[-2, 0], [-1.4, -0.75], [0.4, -0.85], [1.6, -0.6], [1.95, 0.05], [1.2, 0.7], [-0.6, 0.85], [-1.7, 0.6]], { h: 0.1 }); kit.area(vigra, '#97c46d', [[-1.85, 0], [-1.3, -0.62], [0.4, -0.7], [1.45, -0.5], [1.78, 0.05], [1.1, 0.57], [-0.6, 0.7], [-1.55, 0.48]], { h: 0.17 })
    kit.box(vigra, '#5d6068', 3.1, 0.015, 0.34, 0, 0.17, 0.12); for (let i = 0; i < 9; i++) kit.box(vigra, '#f4f1ea', 0.16, 0.012, 0.03, -1.3 + i * 0.32, 0.178, 0.12)
    kit.box(vigra, '#5d6068', 0.7, 0.012, 0.4, 0.1, 0.17, -0.2); kit.box(vigra, '#e8eaec', 0.75, 0.2, 0.2, 0.1, 0.17, -0.45); kit.box(vigra, kit.window, 0.68, 0.08, 0.21, 0.1, 0.22, -0.445)
    kit.box(vigra, '#dfe3e6', 0.1, 0.42, 0.1, 0.62, 0.17, -0.45); kit.box(vigra, kit.window, 0.15, 0.09, 0.15, 0.62, 0.56, -0.45)
    for (let i = 0; i < 7; i++) for (const z of [-0.09, 0.33]) kit.ball(vigra, kit.glow('#fff0b0', '#e9e4d4'), 0.022, -1.5 + i * 0.5, 0.19, z)
    for (const [c, x, z] of [['#c8553d', -0.95, -0.42], ['#f4efe2', 1.15, -0.32], ['#e6c36a', -0.55, 0.52]] as [string, number, number][]) kit.house(vigra, c, x, z, { w: 0.28, d: 0.34, h: 0.22, y: 0.16, turn: 0.2 })
    const plane = kit.live(vigra); kit.ball(plane, '#fbfcfd', 0.3, 0, 0.1, 0, 0.065, 0.065); kit.box(plane, '#dfe5ea', 0.13, 0.015, 0.62, 0, 0.09, 0); kit.box(plane, '#dfe5ea', 0.07, 0.015, 0.24, -0.25, 0.14, 0); kit.cut(plane, '#c8372d', [[-0.32, 0.12], [-0.17, 0.12], [-0.27, 0.3], [-0.34, 0.3]], 0.02)
    for (const s of [-1, 1]) kit.ball(plane, '#8f99a3', 0.06, 0.04, 0.06, s * 0.17, 0.03, 0.03)
    plane.rotation.order = 'YZX'
    every((t) => {
      // In from the sea in the west, a stop by the terminal, and out again to the east.
      const k = t % 46, land = part(k, 0, 9), go = part(k, 30, 39)
      const x = k < 14 ? lerp(9, 1.35, land) - 1.25 * ramp(k, 8.4, 12.5) : 0.1 - 9.5 * go ** 1.8
      const y = 0.18 + 3.4 * (1 - ramp(k, 0, 9)) + 3.6 * ramp(k, 34, 39.5)
      plane.visible = k < 39.5
      plane.position.set(x, y, 0.12 - 0.34 * hold(k, 13, 15, 27.5, 29.5)); plane.rotation.set(0, Math.PI, k < 9 ? -0.13 * (1 - ramp(k, 7.4, 9)) + 0.09 * hold(k, 7, 8, 8.8, 9.6) : 0.3 * ramp(k, 34, 35.5))
      plane.scale.setScalar(Math.max(0.01, ramp(k, 0, 1.5) * (1 - ramp(k, 38, 39.5))))
    })

    // ---------- streets and everyday traffic ----------
    const tar = '#6b6d76', main: P2[] = [[-5.95, 5.95], [-5.4, 6.55], [-4.4, 6.85], [-3.5, 6.5], [-3, 6.02], [-2.2, 5.85], [-1.6, 5.4], [-1.25, 4.6], [-0.6, 4.33], [-0.05, 4.36]], west: P2[] = [[1.55, 4.9], [2.4, 5.05], [3.4, 4.92], [4.15, 5.24], [4.68, 5.76], [5, 6.33], [5.6, 6.58], [6.2, 6.95]], hessa: P2[] = [[7.75, 7.42], [7.85, 8.1], [7.95, 8.75], [8.3, 9.1]]
    for (const p of [main, west, hessa, [[-1.25, 4.6], [-1.1, 3.6], [-1.35, 2.2], [-2.3, 1.55], [-4.2, 1.55], [-5.6, 1.35], [-5.9, 0.6], [-5.75, -0.5], [-5.4, -1.4], [-4.6, -2.05], [-3.75, -2.3]] as P2[]]) kit.path(root, tar, p, 0.27, { y: G + 0.03 })
    // Steinvåg bridge, high enough for the fishing boats.
    const strait2 = new T.CatmullRomCurve3([V(6.05, G + 0.03, 6.88), V(6.5, 0.45, 7.02), V(6.98, 0.58, 7.17), V(7.45, 0.45, 7.32), V(7.85, G + 0.03, 7.46)])
    for (let i = 0; i < 14; i++) { const a = strait2.getPointAt(i / 14), b = strait2.getPointAt((i + 1) / 14), d = b.clone().sub(a), g = kit.group(root, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y / d.length()), 'YXZ'); kit.box(g, tar, d.length() + 0.02, 0.05, 0.28, 0, -0.045, 0); for (const s of [-1, 1]) kit.box(g, '#d9dde2', d.length() + 0.02, 0.06, 0.02, 0, 0, s * 0.14) }
    for (const k of [0.36, 0.64]) { const v = strait2.getPointAt(k); kit.box(root, '#b7bcc4', 0.1, v.y + 0.05, 0.22, v.x, -0.1, v.z) }
    const lap = new T.CatmullRomCurve3([...main.map(([x, z]) => V(x, G + 0.04, z)), V(0.75, G + 0.09, 4.64), ...west.slice(0, -1).map(([x, z]) => V(x, G + 0.04, z)), ...strait2.points.map((v) => v.clone().setY(v.y + 0.01)), ...hessa.slice(1).map(([x, z]) => V(x, G + 0.04, z))])
    const cars = ['#e2b04a', '#4f8fc0', '#d8573c', '#f4f1ea'].map((c) => kit.car(root, c))
    // Boats that are simply on their way: round the bay behind the town, and past the drying rocks in front of it.
    const boats = [['#c8372d', 3.4, -0.7, 2.7, 0.9], ['#2f6f9e', 1.3, 14.25, 2.3, 0.45]].map(([c, x, z, a, b]) => ({ g: kit.boat(root, 0, 0, { len: 0.95, color: c as string }), x: x as number, z: z as number, a: a as number, b: b as number }))
    const sails = [[4.1, 10.4, 0.5, '#f7f5ee'], [-4.3, 10.6, -0.4, '#ffd9a0'], [6.4, 0.9, 0.9, '#f7f5ee']].map(([x, z, turn, c]) => { const g = kit.boat(root, x as number, z as number, { len: 0.7, color: '#f4f1ea', cabin: '', turn: turn as number }); kit.rod(g, '#8a6a4c', [0.05, 0.1, 0], [0.05, 1, 0], 0.014); kit.cut(g, c as string, [[0.02, 0.2], [0.02, 0.96], [-0.32, 0.22]], 0.012); kit.cut(g, '#c8372d', [[0.08, 0.22], [0.08, 0.8], [0.32, 0.22]], 0.012); return g })
    every((t) => {
      cars.forEach((c, i) => { const w = (t * 0.022 + i * 0.27) % 1, back = i % 2 === 1, k = back ? 1 - w : w, v = lap.getPointAt(k), d = lap.getTangentAt(k).multiplyScalar(back ? -1 : 1), side = 0.06; c.position.set(v.x - d.z * side, v.y, v.z + d.x * side); c.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YXZ'); c.scale.setScalar(Math.max(0.01, 0.62 * hold(w, 0, 0.02, 0.98, 1))); c.visible = !old.visible })
      boats.forEach(({ g, x, z, a, b }, i) => { const k = t * 0.09 + i * 2; g.position.set(x + a * Math.cos(k), 0.015 * Math.sin(t * 2 + i), z + b * Math.sin(k)); g.rotation.y = Math.atan2(-b * Math.cos(k), -a * Math.sin(k)) })
      sails.forEach((g, i) => { g.rotation.z = 0.06 * Math.sin(t * 1.1 + i * 2); g.position.x = [4.1, -4.3, 6.4][i] + 0.35 * Math.sin(t * 0.13 + i) })
    })

    // ---------- sea, sky and forest ----------
    kit.forest(alps, 7.6, -4, 3.2, 60, { height, size: 0.55, seed: 3, skip: (x, z) => { const h = height(x, z); return h < 0.2 || h > 1.6 || Math.hypot(x - farm.x, z - farm.z) < 1.2 || (x > 6.1 && x < 9.2 && z > CZ - 0.55) } })
    kit.forest(alps, -4.6, -2.4, 1.9, 26, { height, size: 0.48, seed: 8, skip: (x, z) => { const h = height(x, z); return h < 0.2 || h > 1.7 || x < -5.6 } })
    kit.forest(alps, -10.4, -2.2, 2, 34, { height, size: 0.55, seed: 6, skip: (x, z) => height(x, z) < 0.2 || height(x, z) > 1.8 || x > -9.05 })
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 3, 0, 1 + i * 0.08))
    const clouds = [[7.5, 7, -11.5, 1.3], [-4.6, 7.8, -14, 1.2]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s))
    every((t) => {
      gulls.forEach((g, i) => { const a = t * 0.32 + i * 1.7, r = 1.8 + i * 0.7; g.position.set(0.6 + Math.cos(a) * r, 2.6 + i * 0.25 + 0.15 * Math.sin(t + i), 9 + Math.sin(a) * r * 0.8); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      clouds.forEach((c, i) => { c.position.x = [7.5, -4.6][i] + 0.6 * Math.sin(t * 0.09 + i * 2); c.visible = night() < 0.6 })
    })
    for (const [x, z, c, t] of [[2.45, 7.75, '#d8573c', 0], [-1.4, 7, '#3b7ea1', 2], [0.95, 7, '#e9b23b', 0.4], [-1.75, 1.5, '#8a5a9e', 1.2]] as [number, number, string, number][]) { const d = doll(root, c); d.position.set(x, G, z); d.rotation.y = t }
  },
})
