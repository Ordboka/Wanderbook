import * as T from 'three'
import { defineScene } from '@/core/types'
import { dashes, readBorder } from '@/engine/border'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { reindeer } from '../shared'
import { doll, limb, show } from '../more-romsdal/parts'
import border from './border.json'
import { AWAY, RIM, ground, surface, tint, type Site, type Village } from './ground'
import place from './location'
import { cod, cormorant, critter, hamsunTower, hull, oars, squareSail, twoWayHead } from './models'

type Cue = [number, () => void]
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const DOWN = V(0, -1, 0), inverse = new T.Matrix4()
/** Stretches an arm of somebody to a spot, seen from what `body` stands in. */
function reach(body: T.Object3D, arm: T.Object3D, to: T.Vector3, long: number) { body.updateMatrix(); const v = to.applyMatrix4(inverse.copy(body.matrix).invert()).sub(arm.position), d = v.length(); arm.quaternion.setFromUnitVectors(DOWN, v.normalize()); arm.scale.y = Math.max(0.8, d / long) }
const TOWER: Site = [68.02, 15.55, 1.25, 0.32], HEAD: Site = [68.27, 13.72, 0.9, 0.2], FELL: Site = [65.25, 13.95, 1.75, 0.95], FARM: Site = [67.0, 15.05, 1.35, 0.42]
const VILLAGES: Village[] = [[69.31, 16.1, 5], [68.7, 15.4, 6], [68.57, 14.92, 5], [68.24, 14.56, 7], [68.15, 13.72, 5], [68.44, 17.42, 7], [68.05, 16.08, 4], [67.92, 15.5, 3], [67.69, 15.0, 3], [67.28, 14.42, 9], [67.26, 15.39, 6], [67.09, 15.39, 5], [66.87, 13.72, 4], [66.55, 13.2, 2], [66.31, 14.14, 9], [66.2, 13.0, 3], [66.02, 12.64, 7], [65.84, 13.2, 8], [65.67, 11.96, 3], [65.47, 12.22, 7], [65.2, 12.05, 1], [65.57, 13.95, 4], [65.55, 12.9, 3], [66.03, 13.95, 3], [66.75, 13.4, 2], [68.62, 14.45, 3], [67.5, 14.7, 2]]
/** The pages in here, and the two quays of the ferry: latitude, longitude and the room they need. */
const DOORS: [number, number, number][] = [[68.0, 13.2, 1], [68.95, 15.15, 1], [68.4385, 17.4273, 1], [67.28, 14.5, 0.75], [66.0, 13.0, 1], [66.2225, 12.4337, 0.7], [66.8011, 13.0322, 0.7]]

export default defineScene(place, {
  // Seen from the open sea, with the light of a summer night: north is on the left, and Lofoten reaches out towards you.
  view: { yaw: 0, pitch: 43, distance: 59, target: [-3, 0, -1.2], portrait: { yaw: 0, pitch: 54, distance: 74, target: [-1.5, 0, 0] } },
  north: 360 - AWAY,
  sky: { day: ['#6fa8d8', '#ffe9cf'] },
  air: ['waves', 'gulls', 'wind'],
  nearby: { boat: 'snekke', lundehund: 'dog', whisky: 'glass', coastroad: 'car', tower: 'piano', lefse: 'fire' },
  build({ kit, root, sound, sparks, secret, act, every, locate, beyond }) {
    kit.island(root, { ...RIM, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    const SITES = [TOWER, HEAD, FELL, FARM], land = ground(SITES, VILLAGES, DOORS), { at, height, rail, homes, taken, free } = land, { own: mine } = readBorder(border, land, 0.42), { lines } = readBorder(border, land)
    // The coast is too ragged for the border to follow every fjord. A spot that is surrounded by the county belongs to it.
    const known = new Map<string, boolean>(), quick = (x: number, z: number) => { const a = Math.round(x * 4), b = Math.round(z * 4), k = `${a},${b}`; let v = known.get(k); if (v === undefined) known.set(k, (v = mine(a / 4, b / 4))); return v }
    const own = (x: number, z: number) => { if (mine(x, z)) return true; let yes = 0, all = 0; for (const r of [0.5, 0.9, 1.4]) for (let i = 0; i < 8; i++) { const u = x + r * Math.cos(i * 0.785 + r), v = z + r * Math.sin(i * 0.785 + r); if (height(u, v) > 0) { all++; if (quick(u, v)) yes++ } } return yes > all * 0.55 }
    // Svartisen, in two halves, and Okstindan.
    const ICE = [[66.72, 13.95, 0.95], [66.6, 14.22, 0.85], [66.02, 14.3, 0.42]].map(([a, b, r]) => { const [x, z] = at(a, b); return { x, z, r } })
    const [fx, fz] = at(FELL[0], FELL[1]) // level ground there, without stray specks of snow
    const mesh = land.build(kit, root, (m, steep, wobble, x, z) => tint(own(x, z), Math.hypot(x - fx, z - fz) < FELL[2] ? Math.min(m, 1100) : m, steep, wobble, m > 620 && ICE.some((i) => Math.hypot(x - i.x, z - i.z) < i.r)))
    const skin = surface(mesh); rail.settle(skin); rail.draw(kit, root)
    // Only where our green meets the pale land next door. The coast is so ragged that the line would leave loose sticks elsewhere.
    const long = (l: P2[]) => l.slice(1).reduce((d, [x, z], i) => d + Math.hypot(x - l[i][0], z - l[i][1]), 0), meets = (x: number, z: number) => [0, 1, 2, 3].some((i) => { const u = 0.38 * Math.cos(i * 0.785), v = 0.38 * Math.sin(i * 0.785); return height(x + u, z + v) > 0.08 && height(x - u, z - v) > 0.08 && own(x + u, z + v) !== own(x - u, z - v) })
    dashes(kit, root, lines.filter((l) => long(l) > 1.6), skin, { inside: (x, z) => land.out(x, z) < RIM.r - 0.2 && rail.free(x, z) > 0.12 && meets(x, z) && SITES.every(([a, b, r]) => { const [u, v] = at(a, b); return Math.hypot(x - u, z - v) > r }) })
    locate(land.locate); beyond({ own, height })
    const sea = (lat: number, lon: number) => { const [x, z] = at(lat, lon); return V(x, 0, z) }, site = ([a, b, , y]: Site, up = 0.01) => { const [x, z] = at(a, b); return kit.live(root, x, y + up, z) }
    const splash = (v: T.Vector3, n = 24) => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.14 }); sparks.burst(v, { n, colors: ['#ffffff', '#a9ddec'], up: 1.8, speed: 1 }) }

    // ---------- villages, farms and woods ----------
    const paint = ['#f4efe2', '#c8553d', '#e6c36a', '#b5382d', '#8fb0c4', '#f4efe2', '#d9b05a'], roofs = ['#5f6b78', '#6a5550', '#8a4c3a', '#4d5560', '#a5563c']
    homes.forEach(({ x, z, turn, i, village }, k) => {
      const w = 0.25, d = 0.31, hs = [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, -0.5, 0, 0.5, 1].map((b) => { const u = (a * w) / 2, v = (b * d) / 2; return skin(x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)) })), y = Math.max(...hs), low = Math.min(...hs)
      const g = kit.house(root, paint[(i + k) % 7], x, z, { w, d, h: 0.22, y, turn, chimney: false, roof: roofs[Math.floor(dice(i, VILLAGES[village][1]) * 5)] }); kit.box(g, '#8f8a83', w + 0.015, y - low + 0.04, d + 0.015, 0, low - y - 0.03, 0)
    })
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => { kit.disk(p, '#efeae0', 0.035 * h, 0.4 * h, x, y, z, 0.03 * h, 5); kit.ball(p, dice(x, z) > 0.5 ? '#86bb5c' : '#79ae55', 0.26 * h, x, y + 0.58 * h, z, 0.33 * h) }
    const wood = (lat: number, lon: number, r: number, n: number, kind: typeof birch | undefined) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { ...(kind && { kind }), height: skin, size: kind ? 0.5 : 0.38, seed: Math.round(lat * 100), skip: (u, v) => { const h = skin(u, v); if (h < 0.13 || h > 0.8 || !own(u, v) || !land.level(u, v, 0.12, 0.22) || !free(u, v, 0.14)) return true; taken.push([u, v, 0.03]); return false } }) }
    // Spruce in the south. North of Saltfjellet it is mostly birch.
    for (const [lat, lon, r, n] of [[65.35, 12.9, 2.2, 90], [65.7, 13.5, 2, 80], [65.55, 13.9, 1.6, 50], [66.2, 14.3, 1.7, 50], [66.0, 13.4, 1.8, 50], [65.1, 12.6, 1.6, 46]]) wood(lat, lon, r, n, undefined)
    for (const [lat, lon, r, n] of [[67.1, 15.0, 2, 60], [67.35, 15.3, 1.8, 46], [67.7, 15.5, 2, 46], [68.2, 16.2, 2, 44], [68.4, 17.0, 1.6, 26], [66.9, 14.1, 1.8, 34], [68.6, 15.2, 2, 34], [66.5, 13.3, 1.4, 24], [69.0, 15.8, 1.6, 20]]) wood(lat, lon, r, n, birch)

    // ---------- the coast road, where it turns into a ferry ----------
    const quayA = sea(66.36, 12.7), lane = kit.live(root, quayA.x - 1.75, 0, quayA.z + 0.55), HALF = 2
    // On both sides the road comes out of a mountain: that is what this road does, too.
    for (const s of [-1, 1]) {
      const q = kit.group(lane, s * HALF, 0, 0); kit.area(q, '#8fb965', [[s * 0.35, -0.6], [s * 1.5, -0.72], [s * 2.15, -0.4], [s * 2.15, 0.4], [s * 1.5, 0.65], [s * 0.3, 0.55]], { y: -0.05, h: 0.18 }); kit.box(q, '#7a7f86', 1.3, 0.03, 0.26, s * 0.83, 0.13, 0); for (const x of [0.45, 0.8, 1.15]) kit.box(q, '#ffffff', 0.12, 0.006, 0.02, s * x, 0.16, 0); kit.box(q, '#9a9388', 0.3, 0.14, 0.4, s * 0.12, -0.02, 0); kit.house(q, s < 0 ? '#c8553d' : '#e6c36a', s * 0.88, -0.38, { w: 0.26, d: 0.3, h: 0.22, y: 0.12, chimney: false, turn: 0.2 }); kit.lamp(q, s * 0.32, 0.3, 0.12, 0.4)
      kit.ball(q, '#7f8689', 0.44, s * 1.8, 0.12, 0, 0.5, 0.48); kit.ball(q, '#8f9488', 0.3, s * 1.86, 0.12, 0.3, 0.34, 0.26); kit.ball(q, '#7faa58', 0.34, s * 1.88, 0.3, -0.08, 0.37, 0.36)
      const gate = kit.group(q, s * 1.41, 0.15, 0); gate.rotation.y = (s * Math.PI) / 2; const arch = (r: number, top: number): P2[] => [[r, 0], ...Array.from({ length: 9 }, (_, i): P2 => { const v = (i / 8) * Math.PI; return [Math.cos(v) * r, top - r + Math.sin(v) * r] }), [-r, 0]]
      kit.cut(gate, '#b3aea4', [...arch(0.21, 0.37), ...arch(0.145, 0.3).reverse()], 0.12, 0, 0, 0); kit.cut(gate, '#a09b92', arch(0.2, 0.36), 0.3, 0, 0, 0.21); kit.cut(gate, '#17181d', arch(0.145, 0.3), 0.02, 0, 0, 0.055)
    }
    const ferry = kit.live(lane); kit.area(ferry, '#1f3358', [[-0.78, -0.24], [0.78, -0.24], [0.95, 0], [0.78, 0.24], [-0.78, 0.24], [-0.95, 0]], { h: 0.16, soft: false, y: -0.03 }); kit.box(ferry, '#5b6069', 1.6, 0.02, 0.4, 0, 0.13, 0)
    for (const s of [-1, 1]) kit.box(ferry, '#ffffff', 0.9, 0.22, 0.05, 0, 0.14, s * 0.22); kit.box(ferry, '#ffffff', 0.72, 0.14, 0.5, 0, 0.36, 0); kit.box(ferry, kit.window, 0.6, 0.06, 0.51, 0, 0.4, 0); kit.box(ferry, '#ffffff', 0.26, 0.12, 0.34, 0, 0.5, 0); kit.box(ferry, kit.window, 0.27, 0.05, 0.35, 0, 0.54, 0); kit.box(ferry, '#1f3358', 0.09, 0.16, 0.1, -0.24, 0.5, 0)
    const line = kit.live(lane); for (let i = 0; i < 13; i++) kit.box(line, i % 2 ? '#ffffff' : '#e0442f', 0.1, 0.03, 0.27, 0, 0.012, -1.6 + i * 0.27)
    const label = kit.live(lane, 0, 1.75, 0); kit.sign(label, 'ARCTIC CIRCLE', 0.26)
    const eater = doll(kit, ferry, '#e9b23b', { hat: '#2f7fc0' }), biteArm = limb(kit, eater, '#e9b23b', 1); eater.position.set(0.22, 0.5, 0.17)
    const waffle = kit.live(ferry); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + Math.PI / 2; kit.ball(waffle, '#e0a64a', 0.13, Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0, 0.13, 0.03) } kit.ball(waffle, '#c8372d', 0.12, 0, 0, 0.02, 0.09, 0.03); kit.ball(waffle, '#fffaf0', 0.07, 0.03, 0.05, 0.045, 0.05, 0.02)
    const cars = [kit.car(lane, '#e4573d'), kit.car(lane, '#f1ead8'), kit.car(lane, '#2f8fd0')]
    act('coastroad', lane, {
      seconds: 14,
      cues: [...[1.7, 2.1, 2.5].map((s): Cue => [s, () => sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.15 })]), [2.8, () => sound.note(41, { voice: 'brass', dur: 1.1, vol: 0.12 })], [3.2, () => sound.hiss({ from: 300, to: 600, dur: 4.6, vol: 0.08 })], [5.5, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 230, voice: 'brass', vol: 0.09 }); splash(lane.localToWorld(V(0, 0.1, 0.4)), 30) }], [6.9, () => sound.tune('76:.5 79', { bpm: 240, voice: 'glass' })], [8.2, () => sound.note(41, { voice: 'brass', dur: 0.6, vol: 0.1 })], [10.4, () => sound.hiss({ from: 300, to: 600, dur: 2.8, vol: 0.05 })]],
      idle(t) { ferry.position.y = 0.012 * Math.sin(t * 1.6) },
      play(t) {
        // Three cars from one tunnel to the next, with a sea in between. Then the ferry goes back for more.
        const x = lerp(HALF - 0.95, -HALF + 0.95, ramp(t, 3, 8) - ramp(t, 10.4, 13.6)), jolt = 0.13 * hop(t, 5.35, 5.8), DEEP = HALF + 1.62
        ferry.position.set(x, (t > 0 && t < 13.9 ? 0.012 * Math.sin(t * 1.6) : 0) + jolt, 0)
        cars.forEach((g, i) => { const on = ramp(t, 0.5 + i * 0.4, 2 + i * 0.4), off = ramp(t, 8.2 + i * 0.4, 9.7 + i * 0.4), at = lerp(lerp(DEEP, x - 0.48 + i * 0.48, on), -DEEP, off); g.visible = Math.abs(at) < DEEP - 0.12; g.scale.setScalar(0.75); g.position.set(at, 0.155 + jolt * 1.3, 0); g.rotation.y = Math.PI })
        const m = hold(t, 3.2, 3.6, 7.2, 7.5); show(eater, 1, 0.62); show(waffle, m, 0.62 * (1 - 0.45 * ramp(t, 6.7, 7))); waffle.position.set(0.32, 0.86 + 0.1 * hold(t, 6.3, 6.7, 7.3, 7.6), 0.27); biteArm.rotation.x = -2.5 * hold(t, 3.1, 3.6, 7.3, 7.7); waffle.rotation.z = 0.1 * Math.sin(t * 3)
        show(line, hold(t, 2.8, 3.4, 9.6, 10.2)); show(label, pop(part(t, 5.4, 5.8)) * (1 - ramp(t, 8.2, 8.6)))
      },
      focus: 0.105, look: [0, 1.2, 0], photo: 6.1,
    })

    // ---------- the Nordland boat ----------
    const fishing = kit.live(root, 0, 0, 0); fishing.position.copy(sea(67.62, 13.85))
    const femb = kit.live(fishing); hull(kit, femb, 2.1); const sail = squareSail(kit, femb, 1.15, 1.05, 0.5); kit.box(femb, '#8a5a38', 0.32, 0.2, 0.3, -0.68, 0.24, 0); kit.box(femb, '#6b4630', 0.36, 0.03, 0.34, -0.68, 0.44, 0)
    const men = [['#33638c', '#c8372d'], ['#8c3a34', '#4a4f58'], ['#5b7a4a', '#e9b23b']].map(([c, h], i) => { const d = doll(kit, femb, c, { hat: h, trousers: '#4a4036' }); d.position.set([-0.4, 0.17, 0.55][i], 0.16, 0); d.scale.setScalar(0.75); d.rotation.y = Math.PI / 2 * [1, -1, -1][i]; return d }), row = oars(kit, femb, 0.75, 0.3, 0.26, men[1], [-1, 1].map((s) => limb(kit, men[1], '#8c3a34', s, 0.2)), 0.215)
    for (const [i, c] of [[0, '#33638c'], [2, '#5b7a4a']] as const) for (const s of [-1, 1]) limb(kit, men[i], c, s).rotation.x = i ? -0.7 : -1
    const heap = kit.live(femb, 0.2, 0.2, 0); for (let i = 0; i < 11; i++) { const f = cod(kit, heap, 0.75, dice(i, 2) > 0.5 ? '#8d9a6b' : '#7c8a5c'); f.position.set(0.28 * (dice(i, 1) - 0.5), 0.02 * i, 0.2 * (dice(i, 4) - 0.5)); f.rotation.y = dice(i, 5) * TAU }
    const flying = Array.from({ length: 9 }, () => cod(kit, fishing, 0.95)), followers = [0, 1, 2].map((i) => kit.gull(fishing, 0, 1.6, 0, 0.7 + i * 0.08))
    const course = (k: number): P2 => { const a = k * TAU; return [Math.sin(a) * 1.9, 1.05 - Math.cos(a) * 1.05] }
    const sailing = (t: number) => { sail.g.rotation.y = -0.75; sail.hoist(1); sail.fill(0.85 + 0.15 * Math.sin(t * 1.3)) }
    act('boat', fishing, {
      seconds: 11,
      cues: [...[0.4, 1.2, 2].map((s): Cue => [s, () => { sound.hiss({ from: 900, to: 500, dur: 0.3, vol: 0.09 }); sound.note(45, { voice: 'wood', vol: 0.12, dur: 0.15 }) }]), ...Array.from({ length: 9 }, (_, i): Cue => [2.5 + i * 0.27, () => sound.note(60 + [0, 2, 4, 7, 9, 12, 14, 16, 19][i], { voice: 'wood', vol: 0.12, dur: 0.12 })]), [5.3, () => sound.glide(180, 420, { dur: 0.9, type: 'triangle', vol: 0.08 })], [6.2, () => { sound.hiss({ from: 300, to: 900, dur: 3.4, vol: 0.16 }); sound.tune('62:1 69:1 67:.5 65:.5 64:1 62:2', { bpm: 130, voice: 'brass', vol: 0.07 }) }], [7.4, () => splash(femb.getWorldPosition(V(0, 0, 0)), 30)]],
      idle(t) { sailing(t); femb.position.y = 0.02 * Math.sin(t * 1.2); femb.rotation.x = 0.05 * Math.sin(t * 0.9); followers.forEach((g, i) => { const a = t * 0.5 + i * 2.1; g.position.set(Math.cos(a) * 0.9, 1.7 + i * 0.15, Math.sin(a) * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) }) },
      play(t) {
        // Down with the sail, up with the fish, up with the sail, home.
        const down = hold(t, 0.1, 0.7, 5.3, 6.2), low = 0.05 * ramp(t, 2.5, 5) * (1 - ramp(t, 10, 10.8)), go = ramp(t, 6.2, 10.6), k = go >= 1 ? 0 : go, [x, z] = course(k), [u, v] = course(k + 0.01), run = hold(t, 6.2, 7, 9.8, 10.6)
        sailing(t); sail.hoist(1 - 0.94 * down); femb.position.set(x, 0.02 * Math.sin(t * 1.2) - low + 0.05 * run * Math.sin(t * 5), z); femb.rotation.set(0.22 * run, go > 0 && go < 1 ? -Math.atan2(v - z, u - x) : 0, 0.05 * run * Math.sin(t * 5 + 1), 'YXZ')
        row(t > 0.3 && t < 6.3 ? t * 7.5 : 0, 1 - hold(t, 0.4, 0.9, 5.3, 6)); men.forEach((m, i) => { m.position.y = 0.16 + 0.05 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 2.4, 2.6, 5, 5.2) })
        flying.forEach((f, i) => { const s = 2.4 + i * 0.27, j = part(t, s, s + 0.55); f.visible = j > 0 && j < 1; f.position.set(lerp(i % 3 ? 0.55 + 0.25 * (i % 2) : -0.6, 0.2, j), lerp(-0.1, 0.35, j) + 1.1 * 4 * j * (1 - j) * 0.7, lerp(i % 3 ? 0.95 : -0.8, 0, j)); f.rotation.set(0, i % 3 ? 2.1 : -0.9, 1.3 - 2.8 * j, 'YXZ') })
        show(heap, ramp(t, 2.6, 5) * (1 - ramp(t, 10, 10.7))); heap.scale.y = Math.max(0.01, heap.scale.y)
        followers.forEach((g, i) => { const a = t * (0.5 + 0.7 * hold(t, 2.4, 3, 9, 10)) + i * 2.1; g.position.set(x + Math.cos(a) * 0.9, 1.7 + i * 0.15, z + Math.sin(a) * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 9 + i) })
      },
      focus: 0.11, look: [0, 1.4, 0.5], photo: 8,
    })

    // ---------- the Hamsun Centre ----------
    const plot = site(TOWER), hamsun = hamsunTower(kit, plot), fan = doll(kit, plot, '#c8553d', { hat: '#33405a' }), critic = doll(kit, plot, '#5b7a4a', { skirt: '#3c4a3a', scarf: '#e9d9b0' }), fanArm = limb(kit, fan, '#c8553d', 1), critArm = limb(kit, critic, '#5b7a4a', -1)
    fan.position.set(0.85, 0, 0.75); critic.position.set(-0.45, 0, 0.95); fan.rotation.y = -2.3; critic.rotation.y = 2.75; for (let i = 0; i < 6; i++) kit.cone(plot, '#e2c15a', 0.07, 0.17, -0.7 + i * 0.32, 0, -0.75 - 0.1 * (i % 2), 7)
    act('tower', plot, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(90, 70, { dur: 1.2, type: 'sawtooth', vol: 0.06 })], ...Array.from({ length: 6 }, (_, i): Cue => [1.2 + i * 0.28, () => sound.note([48, 51, 55, 58, 60, 63][i], { voice: 'wood', vol: 0.15, dur: 0.2 })]), [3.2, () => sound.glide(150, 420, { dur: 1.1, type: 'triangle', vol: 0.08 })], [4.6, () => sound.tune('74:1.5 71:.5 69:1 74:2', { bpm: 150, voice: 'organ', vol: 0.06 })], [6.9, () => { sound.hiss({ from: 700, to: 2500, dur: 0.3, vol: 0.15 }) }], [7.2, () => { sound.glide(500, 160, { dur: 0.5, vol: 0.12 }); sparks.burst(plot.localToWorld(V(0.1, 2.3, 0)), { n: 26, colors: ['#c7b45e', '#a9b25a'], up: 1.6, speed: 1.2, gravity: 1.4, life: 1.8 }) }]],
      play(t) {
        // A building as a body: it wakes, stretches, plays a little on its violin case, and sneezes.
        const wake = ramp(t, 0.8, 3), stretch = hold(t, 3, 4, 6, 6.6), ah = hold(t, 6.2, 6.9, 6.95, 7.15), tchoo = boing(t, 7.1, 16, 2.6)
        hamsun.lights.forEach((l, i) => { const k = t > 0 ? (t > 1.2 + i * 0.28 && t < 9.2 + i * 0.1 ? 1 : 0) : 0; l.visible = k > 0 })
        hamsun.body.scale.set(1 - 0.05 * stretch + 0.03 * tchoo, 1 + 0.12 * stretch + 0.06 * ah - 0.1 * tchoo, 1 - 0.05 * stretch); hamsun.body.rotation.z = 0.04 * Math.sin(t * 1.6) * wake * (1 - ramp(t, 9, 10)) + 0.13 * ah - 0.16 * tchoo
        hamsun.box.scale.x = 1 + 1.1 * stretch; hamsun.violin.scale.x = 1 + 0.8 * stretch; hamsun.violin.rotation.z = 0.1 * Math.sin(t * 9) * hold(t, 4.5, 4.8, 6, 6.3)
        hamsun.wig.rotation.z = 0.12 * Math.sin(t * 2.6) * wake * (1 - ramp(t, 9, 10)) + 0.5 * tchoo; hamsun.wig.scale.y = 1 + 0.45 * ah
        fanArm.rotation.x = -2.6 * hold(t, 3.2, 3.6, 6.4, 6.8); critArm.rotation.x = -1.5 * hold(t, 4.4, 4.8, 6.2, 6.6); for (const [d, s] of [[fan, 1], [critic, -1]] as const) { d.position.y = 0.14 * hop(t, 7.2, 7.6); d.rotation.z = s * 0.25 * hold(t, 7.2, 7.4, 8.4, 9) }
      },
      idle(t) { hamsun.wig.rotation.z = 0.06 * Math.sin(t * 1.1) },
      focus: 0.115, look: [0, 1.85, 0], photo: 5,
    })

    // ---------- the head with two sides ----------
    const meadow = site(HEAD); meadow.rotation.y = -0.3; const plinth = kit.group(meadow, 0, 0, -0.1); kit.disk(plinth, '#a5a29a', 0.13, 0.4, 0, 0, 0, 0.11, 10); const iron = kit.live(meadow, 0, 0.4, -0.1); twoWayHead(kit, iron, 0.95)
    const guest = doll(kit, meadow, '#2f7fc0', { hat: '#e9b23b' }), flock = [0, 1, 2].map((i) => { const s = kit.live(meadow), g = kit.live(s, 0.17, 0.24, 0); kit.ball(s, '#f4f1ea', 0.15, 0, 0.2, 0, 0.12, 0.11); kit.ball(g, '#3a3230', 0.055, 0.04, 0, 0, 0.055, 0.045); for (const u of [-0.08, 0.08]) for (const w of [-1, 1]) kit.rod(s, '#3a3230', [u, 0.12, w * 0.05], [u, 0, w * 0.05], 0.014); s.position.set([0.1, 0.74, 0.66][i], 0, [0.74, -0.02, 0.5][i]); s.rotation.y = [0.5, 2.6, -0.5][i]; s.scale.setScalar(0.85); return { s, g } })
    act('head', meadow, {
      seconds: 9.5,
      cues: [[0.3, () => sound.note(50, { voice: 'bell', dur: 2, vol: 0.1 })], ...[2, 2.5, 3, 3.5].map((s, i): Cue => [s, () => sound.note([62, 65, 69, 74][i], { voice: 'glass', vol: 0.09 })]), [5.6, () => sound.glide(260, 620, { dur: 0.4, type: 'triangle', vol: 0.1 })], [6.2, () => sound.tune('74:.5 69:.5 65:.5 62:1.5', { bpm: 220, voice: 'bell', vol: 0.1 })], [7.6, () => sound.glide(430, 330, { dur: 0.5, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        // The camera walks a quarter of the way round, and so does somebody else. There is only one way to get this right.
        const k = ramp(t, 1.4, 5), a = lerp(0, -Math.PI / 2, k), there = hold(t, 0.1, 0.5, 8.8, 9.3), flip = ramp(t, 5.5, 6) * (1 - ramp(t, 7.9, 8.3)); show(guest, there, 0.8)
        guest.position.set(-0.44 * Math.cos(a) + 0.7 * Math.sin(a), 0.52 * flip * 0.8 + 0.03 * Math.abs(Math.sin(t * 9)) * (k > 0 && k < 1 ? 1 : 0), 0.64 * Math.cos(a) - 0.34 * Math.sin(a)); guest.rotation.set(0, a + (k > 0 && k < 1 ? -Math.PI / 2 : lerp(2.9, Math.PI + 0.55, k)), Math.PI * flip, 'YXZ')
        flock.forEach(({ g }, i) => (g.rotation.z = -0.9 + 0.2 * Math.sin(t * 5 + i) + 1.1 * (i === 1 ? hold(t, 6.4, 6.8, 7.9, 8.4) : 0)))
      },
      idle(t) { flock.forEach(({ g }, i) => (g.rotation.z = -0.9 + 0.2 * Math.sin(t * 4 + i * 2))) },
      focus: 0.1, look: [0, 1.35, -0.05], photo: 2, walk: [[0, -17, 17, 0.85], [1.4, -17, 17, 0.85], [5, -107, 14, 0.85], [8.6, -107, 14, 0.85]],
    })

    // ---------- Børgefjell ----------
    const fell = site(FELL); for (const [x, z, h] of [[-1.3, -0.8, 0.62], [-0.72, -1.2, 0.42], [1.35, -0.62, 0.5], [0.85, -1.15, 0.74]]) kit.hill(fell, x, z, h * 0.85, h, { colors: ['#8a8f86', '#8f949a', '#7f868c', '#f4f6f5'], rough: 0.35, seed: x * 3 })
    kit.area(fell, '#5fa9c4', [[0.85, 0.5], [1.25, 0.3], [1.6, 0.5], [1.35, 0.95], [0.9, 0.85]], { h: 0.02 }); kit.cone(fell, '#e07b39', 0.26, 0.29, 1.13, 0, -0.04, 4).rotation.y = 0.5; for (const [x, z] of [[-1.2, 0.5], [-0.15, 0.95], [0.32, -0.8], [-0.9, 0.85], [1.5, 0.1]]) kit.ball(fell, '#9aa0a2', 0.09, x, 0.03, z, 0.07)
    const dens = [[-0.85, -0.2], [0.6, -0.12], [-0.02, -0.62]].map(([x, z]) => { kit.ball(fell, '#8c8a4c', 0.27, x, 0, z, 0.19); kit.ball(fell, '#241d1c', 0.12, x + 0.02, 0.06, z + 0.17, 0.09, 0.08); return V(x + 0.02, 0, z + 0.22) }), SEATS = [V(-0.52, 0, 0.6), V(0.3, 0, 0.56), V(0.32, 0, 0.12)]
    const walker = kit.person(fell, 0, 0, 0, { coat: '#e2453a', trousers: '#4a5a3c', hat: '#2f7fc0', size: 1.05 }), sack = kit.live(walker.g, 0, 0.16, -0.12), sheet = kit.live(walker.g, 0, 0.3, 0.2); kit.box(sack, '#3b6f5a', 0.17, 0.22, 0.1); kit.box(sheet, '#fbf7ea', 0.34, 0.24, 0.01, 0, -0.12, 0); kit.tube(sheet, '#7fae5f', [[-0.13, -0.07, 0.008], [-0.03, 0.01, 0.008], [0.05, -0.05, 0.008], [0.14, 0.05, 0.008]], 0.006)
    const foxes = [1, 0.72, 0.72].map((s) => critter(kit, fell, { coat: '#8b7a66', pale: '#e9dfcb', bushy: true, size: s * 0.72 }))
    act('borgefjell', fell, {
      seconds: 12,
      cues: [...[0.3, 0.8, 1.3, 1.8].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 500, dur: 0.1, vol: 0.07 })]), ...[2.4, 4.6, 6.8].map((s, i): Cue => [s, () => sound.tune(['79:.5 83', '79:.5 81:.5 84', '79:.5 83:.5 86:.5 91'][i], { bpm: 300, voice: 'glass', vol: 0.08 })]), ...[3.6, 5.8].map((s): Cue => [s, () => sound.glide(800, 300, { dur: 0.16, vol: 0.08 })]), [8.2, () => sound.glide(200, 520, { dur: 0.35, type: 'triangle', vol: 0.1 })], [8.8, () => sound.tune('67:.5 72:.5 76:1.5', { bpm: 200, voice: 'wood', vol: 0.14 })]],
      play(t) {
        // He looks at the map. They look at him. He looks up. Nobody.
        const x = lerp(-0.62, -0.18, ramp(t, 0.1, 2)), look = [[3.6, 4.4], [5.8, 6.6]], up = look.reduce((k, [a, b]) => k + hold(t, a, a + 0.12, b, b + 0.2), 0), found = ramp(t, 8.1, 8.4) * (1 - ramp(t, 10.2, 10.8))
        walker.g.position.set(lerp(x, -0.62, ramp(t, 10.5, 11.6)), 0.07 * hop(t, 8.1, 8.5), 0.22); walker.walk(t * 9, 0.6 * (hold(t, 0.1, 0.3, 1.8, 2) + hold(t, 10.5, 10.7, 11.4, 11.6))); walker.armL.rotation.x = walker.armR.rotation.x = -1.35; walker.head.rotation.x = 0.3 - 0.45 * Math.max(up, found); walker.head.rotation.y = up ? Math.sin(t * 7) * 0.7 : 0; walker.g.rotation.y = 0.35 + 0.95 * hold(t, 0, 0.3, 1.8, 2.2) - 1.8 * hold(t, 10.2, 10.6, 11.5, 11.9)
        sheet.rotation.z = Math.PI * (ramp(t, 4.7, 5) + ramp(t, 6.9, 7.2)); sheet.visible = true
        foxes.forEach((f, i) => {
          const out = [hold(t, 2.3 + i * 0.12, 2.6 + i * 0.12, 3.6, 3.72), hold(t, 4.5 + i * 0.1, 4.8 + i * 0.1, 5.8, 5.92)][0] + hold(t, 4.5 + i * 0.1, 4.8 + i * 0.1, 5.8, 5.92), sit = ramp(t, 6.7 + i * 0.15, 7.5 + i * 0.15) * (1 - ramp(t, 9.8, 10.3)), hole = dens[(i + (t > 4 ? 1 : 0)) % 3], own = dens[i], to = SEATS[i], going = t > 9 ? -1 : 1
          f.visible = out > 0.02 || sit > 0.01
          if (sit > 0) { f.position.lerpVectors(own, to, sit); f.position.y = 0.02 - 0.3 * (1 - ramp(sit, 0, 0.12)) + 0.04 * Math.abs(Math.sin(t * 14)) * (sit < 1 ? 1 : 0); f.rotation.y = sit < 1 ? Math.atan2((own.z - to.z) * going, (to.x - own.x) * going) : Math.atan2(to.z - 0.22, -0.18 - to.x); f.trot(t * 16, sit < 1 ? 0.7 : 0) } else { f.position.copy(hole).setY(-0.3 + 0.32 * out); f.rotation.y = -0.9; f.trot(0, 0) }
          f.tail.rotation.y = 0.5 * Math.sin(t * 9 + i) * (sit === 1 ? 1 : 0.2); f.head.rotation.z = 0.35 * (sit === 1 ? 1 : 0)
        })
      },
      idle(t) { walker.head.rotation.y = 0.4 * Math.sin(t * 0.6); walker.head.rotation.x = 0.3 },
      focus: 0.07, look: [0, 0.7, 0.1], photo: 8.9,
    })

    // ---------- the puffin dog ----------
    const vaeroy = sea(67.655, 12.66), isle = kit.live(root, vaeroy.x, 0, vaeroy.z), slope = kit.hill(isle, 0, -0.2, 1.3, 1.25, { colors: ['#84b45c', '#79a957', '#8b9488', '#7c8580'], peak: 1, rough: 0.22, seed: 3 }); kit.area(isle, '#8d9290', [[-1.3, -0.4], [-0.6, -1.2], [0.8, -1.1], [1.35, -0.1], [0.9, 0.95], [-0.8, 0.95]], { h: 0.07 }); kit.area(isle, '#8fc068', [[-1.15, -0.3], [-0.5, -1.05], [0.7, -1], [1.2, -0.1], [0.8, 0.8], [-0.7, 0.8]], { h: 0.11 })
    const hole = (x: number, z: number) => { const y = slope(x, z); kit.ball(isle, '#7fb257', 0.27, x, y + 0.02, z - 0.16, 0.34, 0.25); kit.ball(isle, '#1f1a17', 0.17, x, y + 0.09, z - 0.02, 0.18, 0.12); return V(x, y, z) }, inAt = hole(-0.45, 0.42), outAt = hole(0.42, 0.42)
    const dog = critter(kit, isle, { coat: '#b8683a', spot: '#4a3328', size: 1.2 }), paw = kit.live(isle), puffin = kit.live(isle), turf = (x: number, z: number) => Math.max(0.11, slope(x, z)), nest = [[-0.1, 0.1], [0.12, 0.0], [0.75, 0.1]].map(([x, z]) => V(x, slope(x, z), z))
    kit.ball(paw, '#f4ecdf', 0.13, 0, 0, 0, 0.11, 0.05); for (let i = 0; i < 6; i++) { const a = lerp(-0.25, Math.PI + 0.25, i / 5); kit.ball(paw, '#f4ecdf', 0.052, Math.cos(a) * 0.16, 0.03 + Math.sin(a) * 0.13, 0, 0.06, 0.045); kit.ball(paw, '#5a4038', 0.028, Math.cos(a) * 0.165, 0.035 + Math.sin(a) * 0.135, 0.035) } kit.ball(paw, '#5a4038', 0.065, 0, -0.015, 0.038, 0.05, 0.02)
    const bird = (p: T.Object3D) => { kit.ball(p, '#22242e', 0.07, 0, 0.1, 0, 0.095, 0.065); kit.ball(p, '#ffffff', 0.055, 0.03, 0.09, 0, 0.08, 0.052); kit.ball(p, '#22242e', 0.05, 0.01, 0.21, 0); kit.ball(p, '#f4f4f0', 0.04, 0.026, 0.21, 0, 0.037, 0.045); kit.cone(p, '#ff7a2e', 0.03, 0.08, 0.05, 0.205, 0, 7).rotation.z = -Math.PI / 2 }; bird(puffin)
    for (const [i, v] of nest.entries()) { const g = kit.group(isle, v.x, v.y - 0.01, v.z); g.rotation.y = -0.9 - i * 0.4; bird(g) }
    const flap = [-1, 1].map((s) => { const w = kit.live(puffin, 0, 0.15, s * 0.05); kit.ball(w, '#22242e', 0.04, 0, 0, s * 0.07, 0.012, 0.075); return w })
    /** With the slope, whichever way he faces, but not as steep: his legs do the rest. */
    const stand = (yaw: number) => { const u = 0.16 * Math.cos(yaw), v = -0.16 * Math.sin(yaw), { x, z } = dog.position, a = turf(x + u, z + v), b = turf(x - u, z - v); dog.position.y = (a + b) / 2 + 0.01; dog.rotation.set(0, yaw, 0.45 * Math.atan2(a - b, 0.32)) }
    secret('lundehund', isle, {
      seconds: 10,
      cues: [[0.3, () => sound.hiss({ from: 600, to: 300, dur: 0.6, vol: 0.12 })], [2.3, () => sound.glide(420, 640, { dur: 0.12, type: 'sawtooth', vol: 0.07 })], [2.5, () => sound.glide(420, 640, { dur: 0.12, type: 'sawtooth', vol: 0.07 })], ...Array.from({ length: 6 }, (_, i): Cue => [4 + i * 0.26, () => sound.note(67 + [0, 2, 4, 5, 7, 12][i], { voice: 'wood', vol: 0.14, dur: 0.14 })]), [6.6, () => sound.glide(300, 700, { dur: 0.5, vol: 0.08 })], [7.6, () => sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'glass', vol: 0.09 })]],
      play(t) {
        // In at one hole, out at the other, with a passenger. Then he counts his toes for you.
        const inn = t > 0 ? ramp(t, 0.2, 1) : 0, out = pop(part(t, 1.9, 2.4)), home = ramp(t, 8.7, 9.6), count = hold(t, 3.5, 3.9, 6, 6.4), wag = Math.sin(t * 15)
        const stoop = t < 1.7 ? 1 : ramp(home, 0.8, 1), OUT = V(0.03, 0, 0.32), IN = V(-0.1, 0, 0.2)
        if (t < 1.7) { dog.position.copy(inAt).add(IN).add(V(0.12 * inn, 0, -0.38 * inn)); stand(1.25); dog.position.y -= 0.35 * ramp(inn, 0.4, 1); dog.trot(t * 24, inn > 0 && inn < 1 ? 0.6 : 0) } else { dog.position.copy(outAt).add(OUT).add(V(0, 0, -0.3 * (1 - out))); stand(-Math.PI / 2 + 0.55); dog.position.y -= 0.25 * (1 - out); dog.trot(0, 0) }
        if (home > 0) { dog.position.lerpVectors(outAt.clone().add(OUT), inAt.clone().add(IN), home); stand(lerp(lerp(-Math.PI / 2 + 0.55, -Math.PI, ramp(home, 0, 0.15)), -Math.PI * 2 + 1.25, ramp(home, 0.75, 1))); dog.trot(t * 18, home < 1 ? 0.7 : 0) }
        dog.visible = t < 1 || t > 1.9; dog.tail.rotation.x = 0.8 * wag * (t > 0 ? 1 : 0); const lean = hold(t, 6.6, 7.2, 8.1, 8.6); dog.head.rotation.z = 1.9 * lean - 0.4 * stoop; dog.head.position.set(0.2 - 0.1 * lean, 0.34 + 0.05 * lean - 0.13 * stoop, 0); dog.ears.forEach((e, i) => (e.rotation.x = (i ? 1 : -1) * 1.5 * hold(t, 6.6, 7, 8.1, 8.5)))
        dog.legs[2].rotation.z = 1.7 * count; show(paw, pop(count), 1.15); paw.position.copy(outAt).add(V(-0.6, 0.72, 0.3)); paw.rotation.z = 0.12 * Math.sin(t * 5); paw.scale.multiplyScalar(1 + 0.1 * Math.max(0, Math.sin((t - 4) * 24)) * hold(t, 4, 4.05, 5.5, 5.55))
        const fly = part(t, 2.8, 4.4); puffin.visible = t > 1.95 && fly < 1; puffin.position.copy(dog.position).add(V(fly * 1.4 - 0.02, 0.4 + 0.9 * fly, 0.5 * fly - 0.03)); puffin.rotation.y = 0; flap.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * (fly > 0 ? Math.sin(t * 30) : 0.9)))
      },
      idle(t) { dog.tail.rotation.x = 0.8 * Math.sin(t * 11) * Math.max(0, Math.sin(t * 0.9)) },
      focus: 0.07, look: [0, 1.05, 0.25], photo: 4.8,
    })

    // ---------- Utrøst ----------
    const far = kit.live(root); far.position.copy(sea(67.35, 11.55)); far.rotation.y = -0.1; const log = kit.live(far, 0, 0, 1.15), birds = [-0.42, 0, 0.42].map((x) => { const b = cormorant(kit, log, 0.85); b.position.set(x, 0.09, 0); b.rotation.y = -0.9; return b }); kit.rod(log, '#8a6a4c', [-0.8, 0.02, 0], [0.8, 0.06, 0], 0.075); kit.rod(log, '#8a6a4c', [0.4, 0.04, 0], [0.62, 0.3, -0.08], 0.03)
    const utrost = kit.live(far, 0, 0, -0.35); kit.lathe(utrost, '#7f8a72', [[1.32, -0.6], [1.4, -0.1], [1.3, 0.05]], 0, 0, 0, 22); kit.hill(utrost, 0, -0.1, 1.42, 0.5, { colors: ['#8fcf5c', '#a2da68', '#97d260'], rough: 0.15, seed: 8 }); kit.disk(utrost, '#8fcf5c', 1.32, 0.06, 0, 0, 0, 1.28)
    kit.house(utrost, '#8a5a38', -0.35, -0.25, { w: 0.55, d: 0.6, h: 0.3, y: 0.38, roof: '#76b84c', turn: 0.3, trim: '#e9d9a0' }); for (let i = 0; i < 40; i++) { const x = 0.35 + 0.55 * dice(i, 1), z = -0.35 + 0.75 * dice(i, 2); kit.cone(utrost, '#efc850', 0.035, 0.28, x, 0.32 - 0.18 * Math.hypot(x, z) + 0.06, z, 5) }
    const elder = doll(kit, utrost, '#2f5fb0', { hat: '#2f5fb0', trousers: '#23407a', hair: '#ffffff' }), wave = limb(kit, elder, '#2f5fb0', 1); kit.ball(elder, '#ffffff', 0.075, 0, 0.38, 0.06, 0.07, 0.04); kit.cone(elder, '#ffffff', 0.075, 0.24, 0, 0.36, 0.085, 9).rotation.x = Math.PI - 0.12; elder.position.set(-0.05, 0.4, 0.42)
    const goat = kit.live(utrost, -0.85, 0.28, 0.3); kit.ball(goat, '#fbf8f0', 0.17, 0, 0.25, 0, 0.1, 0.09); kit.ball(goat, '#fbf8f0', 0.07, 0.2, 0.38, 0, 0.06, 0.05); for (const s of [-1, 1]) { kit.tube(goat, kit.lit('#ffcf45'), [[0.17, 0.43, s * 0.03], [0.12, 0.55, s * 0.05], [0.03, 0.58, s * 0.07]], 0.016); for (const u of [-0.1, 0.1]) kit.rod(goat, '#fbf8f0', [u, 0.2, s * 0.05], [u, 0, s * 0.05], 0.018) }
    const sons = ['#33454f', '#3a3f58', '#2f4b46'].map((c, i) => { const d = doll(kit, far, c, { hair: '#1f2028', trousers: '#23252f', hat: '#23252f' }); d.position.set(-0.42 + i * 0.42, 0.1, 1.12); return d }), isak = kit.live(far); hull(kit, isak, 0.95); const poor = doll(kit, isak, '#8a7a5c', { hat: '#6b5a44', trousers: '#5a4a3a' }); poor.position.set(0.1, 0.07, 0); poor.scale.setScalar(0.75); poor.rotation.y = -Math.PI / 2; const pull = oars(kit, isak, 0.45, 0.2, 0.13, poor, [-1, 1].map((s) => limb(kit, poor, '#8a7a5c', s)), 0.185)
    secret('utrost', far, {
      seconds: 12,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 900, dur: 2.6, vol: 0.18 })], ...[0.7, 1.7].map((s): Cue => [s, () => sound.glide(230, 150, { dur: 0.3, type: 'sawtooth', vol: 0.05 })]), [3, () => { sound.glide(60, 180, { dur: 2, type: 'triangle', vol: 0.1 }); sound.tune('55:1 62:1 67:1 71:1 74:2', { bpm: 150, voice: 'organ', vol: 0.07 }) }], [3.4, () => splash(far.localToWorld(V(-1, 0.1, 0.6)), 40)], [3.9, () => splash(far.localToWorld(V(1, 0.1, 0.6)), 40)], ...[5.4, 5.7, 6].map((s, i): Cue => [s, () => { sound.note(74 + i * 3, { voice: 'glass', vol: 0.1 }); sparks.burst(far.localToWorld(V(-0.42 + i * 0.42, 0.4, 1.12)), { n: 14, colors: ['#23252f', '#5a6070'], up: 1, speed: 0.7 }) }]), [6.8, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 190, voice: 'wood', vol: 0.15 })], [10, () => sound.glide(200, 60, { dur: 1.6, type: 'triangle', vol: 0.1 })]],
      play(t) {
        const rise = ramp(t, 2.9, 4.8) * (1 - ramp(t, 9.8, 11.2)), storm = hold(t, 0.1, 0.5, 2.6, 3.6); utrost.visible = rise > 0.01; utrost.position.y = -1.15 + 1.15 * rise
        birds.forEach((b, i) => { const man = hold(t, 5.4 + i * 0.3, 5.7 + i * 0.3, 9.4 + i * 0.1, 9.8 + i * 0.1); show(b, 1 - man, 0.85); show(sons[i], man, 0.85); sons[i].position.y = 0.1 + 0.07 * Math.abs(Math.sin(t * 6 + i)) * hold(t, 6.8, 7, 9, 9.3); sons[i].rotation.y = -0.5 + 0.5 * i; b.spread(hold(t, 0.4 + i * 0.3, 0.8 + i * 0.3, 2.4, 2.8), 0.2 * Math.sin(t * 9)) })
        log.position.y = 0.08 * storm * Math.sin(t * 4); log.rotation.z = 0.06 * storm * Math.sin(t * 3.3)
        const k = ramp(t, 0.2, 4.6), off = ramp(t, 9.5, 11.6); show(isak, t > 0 ? hold(t, 0.1, 0.5, 11.2, 11.7) : 0); isak.position.set(lerp(lerp(-2.7, -1.5, k), -3.3, off), 0.02 + 0.055 * storm * (1 + Math.sin(t * 4.4)), lerp(1.75, 1.3, k)); isak.rotation.set(0.2 * storm * Math.sin(t * 3.7), lerp(0.1, Math.PI, ramp(t, 8.9, 9.9)), 0.2 * storm * Math.cos(t * 4.4), 'YXZ'); pull(t * 7)
        wave.rotation.x = -2.6 + 0.4 * Math.sin(t * 9) * hold(t, 6, 6.3, 9, 9.4); goat.rotation.z = -0.25 * Math.max(0, Math.sin(t * 2.4)) 
      },
      idle(t) { log.position.y = 0.02 * Math.sin(t * 1.3); birds.forEach((b, i) => b.spread(Math.max(0, Math.sin(t * 0.5 + i * 2)) ** 3)) },
      focus: 0.09, look: [-0.35, 1.1, 0.25], photo: 7.6,
    })

    // ---------- the reef in the dark ----------
    const deep = kit.live(root); deep.position.copy(sea(67.0, 11.55)); const ship = kit.live(deep, 0, 0, -0.15); kit.area(ship, '#f2c230', [[-0.6, -0.17], [0.35, -0.17], [0.65, 0], [0.35, 0.17], [-0.6, 0.17]], { h: 0.17, soft: false, y: -0.03 }); kit.box(ship, '#ffffff', 0.34, 0.2, 0.26, 0.02, 0.14, 0); kit.box(ship, kit.window, 0.35, 0.07, 0.27, 0.02, 0.24, 0); kit.rod(ship, '#e4573d', [-0.35, 0.14, 0], [-0.62, 0.62, 0], 0.025); kit.rod(ship, '#33394a', [0.02, 0.34, 0], [0.02, 0.6, 0], 0.012)
    const tank = kit.live(deep), W = 1.45, TALL = 1.75, night = new T.MeshStandardMaterial({ color: '#0d2744', roughness: 0.6 }), wall = kit.box(tank, night, W * 2, TALL, 0.06, 0, 0, -0.5); void wall; kit.box(tank, '#5d5148', W * 2, 0.1, 1.1, 0, 0, 0); kit.box(tank, '#0a1d33', 0.05, TALL, 1.05, -W, 0, 0); kit.box(tank, '#0a1d33', 0.05, TALL, 1.05, W, 0, 0); kit.box(tank, '#5fb4cf', W * 2 + 0.05, 0.05, 1.08, 0, TALL, 0); const front = new T.MeshStandardMaterial({ color: '#2f7fa6', roughness: 0.6, transparent: true, depthWrite: false }); kit.box(tank, front, W * 2, TALL, 0.02, 0, 0, 0.53)
    const corals = Array.from({ length: 17 }, (_, i) => { const g = kit.live(tank), x = lerp(-1.25, 1.25, i / 16), z = -0.25 + 0.5 * dice(i, 1), tall = 0.28 + 0.38 * dice(i, 2), c = ['#ffffff', '#ff9db0', '#ffb27a', '#ffd9c9', '#f2788f'][i % 5]; g.position.set(x, 0.08, z); for (let j = 0; j < 5; j++) { const a = j * 1.26 + i, u = Math.cos(a) * 0.12, v = Math.sin(a) * 0.09, h = tall * (0.7 + 0.3 * dice(i, j + 5)); kit.tube(g, c, [[0, 0, 0], [u * 0.6, h * 0.5, v * 0.6], [u * 1.5, h, v]], 0.028); kit.ball(g, '#fff6f0', 0.045, u * 1.5, h + 0.01, v); kit.ball(g, c, 0.036, u * 1.1 + 0.05, h * 0.68, v) } return g })
    const redfish = Array.from({ length: 5 }, (_, i) => { const f = cod(kit, tank, 0.7 + 0.12 * (i % 3), '#e4573d'); for (const s of [-1, 1]) kit.ball(f, '#fff6df', 0.03, 0.13, 0.03, s * 0.045); return f }), rov = kit.live(tank); kit.box(rov, '#f2c230', 0.3, 0.14, 0.22, 0, 0.06, 0); kit.box(rov, '#33394a', 0.32, 0.06, 0.24); kit.ball(rov, kit.lit('#fffbe0'), 0.045, 0.16, 0.05, 0.06); kit.ball(rov, kit.lit('#fffbe0'), 0.045, 0.16, 0.05, -0.06); const glow = new T.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.26, depthWrite: false }), beam = kit.live(rov, 0.16, 0.05, 0), ray = kit.cone(beam, glow, 0.42, 0.95, 0.9, -0.45, 0, 16); ray.rotation.z = 1.05; ray.position.set(0.82, -0.47, 0)
    const cable = kit.live(tank); kit.box(cable, '#e4573d', 0.018, 1, 0.018)
    secret('reef', deep, {
      seconds: 11,
      cues: [[0.2, () => sound.glide(160, 60, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [0.7, () => sound.hiss({ from: 700, to: 200, dur: 1.4, vol: 0.18 })], ...[2, 3, 4].map((s): Cue => [s, () => sound.note(84, { voice: 'glass', dur: 0.8, vol: 0.07 })]), ...Array.from({ length: 9 }, (_, i): Cue => [4.1 + i * 0.4, () => sound.note([60, 64, 67, 71, 72, 76, 79, 83, 84][i], { voice: 'glass', vol: 0.09, dur: 0.7 })]), [9.6, () => sound.glide(60, 160, { dur: 1, type: 'sawtooth', vol: 0.04 })]],
      play(t) {
        // A slice of the deep comes up for a look. Somebody goes down with a lamp, and the dark turns out to be pink.
        const up = ramp(t, 0.5, 1.9) * (1 - ramp(t, 9.5, 10.7)), down = ramp(t, 1.9, 3.7) * (1 - ramp(t, 8.5, 9.5)), x = lerp(-1, 0.5, ramp(t, 3.8, 7.8) * (1 - ramp(t, 8.5, 9.5))); tank.visible = up > 0.01; front.opacity = 1 - 0.92 * ramp(up, 0.85, 1); tank.position.y = -(TALL + 0.1) * (1 - up); ship.position.y = lerp(0.012 * Math.sin(t * 1.4) * (t > 0 ? 1 : 0), TALL + 0.05, up); ship.position.x = lerp(0, x + 0.3, up)
        rov.position.set(x, lerp(TALL - 0.25, 0.92, down), 0.02); rov.rotation.z = 0.06 * Math.sin(t * 2.3); const long = Math.max(0.02, TALL - rov.position.y - 0.12); cable.position.set(x, rov.position.y + 0.14, 0.02); cable.scale.y = long; beam.visible = down > 0.55; beam.scale.setScalar(Math.min(1, (W - 0.22 - x) / 1.08))
        corals.forEach((c, i) => { const cx = c.position.x, lit = ramp(x + 0.9 - cx, -0.35, 0.35) * ramp(t, 3.4, 4); c.scale.set(0.55 + 0.45 * lit, 0.18 + 0.82 * pop(lit), 0.55 + 0.45 * lit); c.rotation.z = 0.06 * Math.sin(t * 2 + i) })
        redfish.forEach((f, i) => { const k = ramp(t, 4.2 + i * 0.6, 5.4 + i * 0.6) * (1 - ramp(t, 8.8, 9.6)), a = t * 0.7 + i * 1.3; f.visible = k > 0.02; f.scale.setScalar(Math.max(0.01, 0.8 * k)); f.position.set(-0.9 + i * 0.45 + 0.25 * Math.sin(a), 0.62 + 0.16 * (i % 3) + 0.04 * Math.sin(a * 2), 0.31 + 0.1 * (i % 2)); f.rotation.y = Math.cos(a) > 0 ? 0.25 : Math.PI - 0.25 })
      },
      idle(t) { ship.position.y = 0.012 * Math.sin(t * 1.4); ship.rotation.z = 0.02 * Math.sin(t * 1.1) },
      focus: 0.097, look: [0, 1.7, -0.1], photo: 7.4,
    })

    // ---------- dinner in Salten ----------
    const farm = site(FARM); kit.area(farm, '#9dce6c', [[-1.2, -0.7], [1.1, -0.75], [1.3, 0.3], [0.8, 0.95], [-0.9, 0.9], [-1.35, 0.1]], { h: 0.02 }); kit.house(farm, '#c8553d', -0.68, -0.66, { w: 0.6, d: 0.55, h: 0.42, roof: '#5f6b78', turn: 0.15 }); kit.house(farm, '#f4efe2', 0.66, -0.68, { w: 0.4, d: 0.4, h: 0.3, roof: '#6a5550', chimney: false }); kit.flag(farm, 1.12, 0, -0.3, { h: 0.95 })
    const table = kit.group(farm, 0.1, 0, 0.35); kit.disk(table, '#c79a63', 0.62, 0.05, 0, 0.26, 0, 0.62, 26); for (const a of [0.5, 2.1, 3.7, 5.2]) kit.rod(table, '#8a6a4c', [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [Math.cos(a) * 0.35, 0.26, Math.sin(a) * 0.35], 0.03)
    const TOP = 0.315, bread = kit.live(farm, 0.1, TOP, 0.35), base = kit.live(bread); kit.box(base, '#efdcae', 0.46, 0.012, 0.46); for (const [x, z, r] of [[-0.12, 0.1, 0.05], [0.13, -0.06, 0.06], [0.03, 0.15, 0.04], [-0.08, -0.13, 0.05]]) kit.disk(base, '#c99a55', r, 0.003, x, 0.012, z)
    const flaps = [0, 1, 2, 3].map((i) => { const turn = kit.live(bread); turn.rotation.y = (i * Math.PI) / 2; const f = kit.live(turn, 0, 0.004, 0.23), shape = Array.from({ length: 13 }, (_, j): P2 => { const x = -0.23 + (j / 12) * 0.46; return [x, Math.sqrt(0.51 ** 2 - x * x) - 0.23 - 0.18] }); kit.area(f, '#efdcae', [[-0.23, 0], ...shape, [0.23, 0]], { h: 0.012, soft: false }); return f })
    const sauce = kit.live(farm, 0.1, TOP + 0.02, 0.35); kit.disk(sauce, '#b5712f', 0.3, 0.02, 0, 0, 0, 0.29, 22); const cream = kit.live(farm, 0.1, TOP + 0.04, 0.35); kit.ball(cream, '#fffaf0', 0.13, 0.03, 0.02, 0, 0.05, 0.11); kit.box(cream, '#ffd95a', 0.09, 0.05, 0.09, -0.13, 0, 0.06)
    const pot = kit.live(farm), pour = kit.live(farm); kit.lathe(pot, '#4a4f58', [[0, 0], [0.15, 0], [0.18, 0.1], [0.17, 0.2], [0.19, 0.21]], 0, 0, 0, 16); kit.disk(pot, '#b5712f', 0.155, 0.01, 0, 0.17, 0); kit.rod(pot, '#33394a', [0, 0.17, -0.17], [0, 0.2, -0.6], 0.02); pot.scale.setScalar(0.72); kit.disk(pour, '#b5712f', 0.022, 1)
    const cook = kit.person(farm, -0.06, 0, -0.42, { coat: '#f4efe2', trousers: '#8c3a34', hair: '#c9c4bb', size: 1.15 }), hungry = kit.person(farm, 0.88, 0, 0.42, { coat: '#33638c', trousers: '#4a4036', hat: '#c8372d', size: 1.15, turn: -1.4 }), belly = kit.live(hungry.g, 0, 0.22, 0.03); kit.ball(belly, '#33638c', 0.11); const steam = [0, 1, 2].map(() => { const s = kit.live(farm); kit.ball(s, '#ffffff', 0.05); return s })
    secret('lefse', farm, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('60:.5 64:.5 67', { bpm: 220, voice: 'wood' })], [1.5, () => sound.glide(420, 220, { dur: 1.3, vol: 0.09 })], [3.2, () => sound.note(76, { voice: 'glass' })], [3.5, () => sound.note(79, { voice: 'glass' })], ...[4.3, 4.7, 5.1, 5.5].map((s, i): Cue => [s, () => sound.note(55 + i * 4, { voice: 'wood', vol: 0.18, dur: 0.15 })]), ...[6.5, 6.9, 7.3].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.12, vol: 0.13 })]), [8.2, () => { sound.glide(75, 110, { dur: 0.7, type: 'sawtooth', vol: 0.06 }); sound.glide(110, 65, { dur: 0.6, type: 'sawtooth', vol: 0.05, delay: 0.7 }) }]],
      play(t) {
        const pouring = hold(t, 1.2, 1.5, 2.7, 3), filled = ramp(t, 1.5, 2.8), fold = (i: number) => ramp(t, 4.2 + i * 0.4, 4.6 + i * 0.4), eaten = part(t, 6.4, 7.5), fresh = ramp(t, 10, 10.7), gone = t > 7.5 && t < 10
        flaps.forEach((f, i) => { f.rotation.x = fresh > 0 ? 0 : -3.0 * fold(i); f.position.y = 0.004 + (fresh > 0 ? 0 : 0.03 + i * 0.012) * fold(i) }); bread.visible = !gone; bread.scale.setScalar(fresh > 0 ? Math.max(0.01, fresh) : 1 - 0.95 * eaten); bread.position.set(lerp(0.1, 0.7, fresh > 0 ? 0 : ramp(t, 6, 7.5)), TOP + (fresh > 0 ? 0 : 0.32 * ramp(t, 6, 6.5)), lerp(0.35, 0.42, fresh > 0 ? 0 : ramp(t, 6, 7)))
        show(sauce, t > 0 ? filled * (t < 5.4 ? 1 : 0) : 0); sauce.scale.y = 1; show(cream, t > 0 ? pop(part(t, 3.2, 3.6)) * (t < 5.4 ? 1 : 0) : 0)
        // She holds the pan by its handle, and rolls it over to the side. When it is empty it goes back to the edge of the table.
        const up = ramp(t, 0.6, 1.2) * (1 - ramp(t, 2.9, 3.5)), holds = hold(t, 0.2, 0.6, 3.4, 3.8), busy = hold(t, 4, 4.2, 5.8, 6)
        pot.position.set(lerp(0.12, -0.06, up), TOP + 0.005 + 0.26 * up, lerp(-0.11, 0.32, up)); pot.rotation.z = -1.35 * pouring; pour.visible = pouring > 0.9; pour.position.set(0.12, TOP + 0.03, 0.32); pour.scale.y = 0.2
        cook.g.rotation.x = 0.42 * Math.max(up, busy); cook.g.position.y = 0.04 * hop(t, 5.8, 6.2); cook.armL.scale.y = cook.armR.scale.y = 1; cook.armL.rotation.set(-1.7 * busy, 0, 0); cook.armR.rotation.set(-1.7 * busy, 0, 0)
        if (holds > 0) for (const [arm, far] of [[cook.armR, 0.36], [cook.armL, 0.41]] as const) { const to = V(0, 0.19, -far / 0.72 * 0.95).multiplyScalar(0.72).applyAxisAngle(V(0, 0, 1), pot.rotation.z).add(pot.position); to.lerp(V(arm === cook.armR ? 0.06 : -0.18, 0.2, -0.38), 1 - holds); reach(cook.g, arm, to, 0.145) }
        const chew = hold(t, 6.4, 6.5, 7.6, 7.8), nap = hold(t, 7.9, 8.4, 9.7, 10.2); hungry.head.rotation.x = 0.12 * Math.sin(t * 16) * chew - 0.5 * nap; hungry.armL.rotation.x = hungry.armR.rotation.x = -1.7 * hold(t, 5.9, 6.2, 7.5, 7.9); belly.scale.setScalar(1 + 0.65 * ramp(t, 6.6, 7.8) * (1 - ramp(t, 9.8, 10.6)) + 0.06 * Math.sin(t * 4) * nap); hungry.g.rotation.x = -0.28 * nap
        steam.forEach((s, i) => { const k = (t * 0.7 + i / 3) % 1; show(s, hold(t, 1.4, 1.8, 5.2, 5.8) * Math.sin(k * Math.PI)); s.position.set(0.1 + 0.12 * (i - 1), TOP + 0.1 + 0.5 * k, 0.35) })
      },
      idle(t) { cook.head.rotation.y = 0.3 * Math.sin(t * 0.7); hungry.head.rotation.y = 0.35 * Math.sin(t * 0.9) },
      focus: 0.072, look: [0.1, 0.8, 0], photo: 3.8,
    })

    // ---------- Myken ----------
    const myken = kit.live(root); myken.position.set(2.2, 0, 4.5); kit.area(myken, '#8d9290', [[-1.35, -0.3], [-0.6, -0.75], [0.7, -0.7], [1.4, -0.1], [1, 0.6], [-0.9, 0.65]], { h: 0.09, y: -0.02 }); kit.area(myken, '#97c46d', [[-1.2, -0.28], [-0.55, -0.62], [0.65, -0.58], [1.2, -0.08], [0.85, 0.32], [-0.8, 0.3]], { h: 0.13, y: -0.02 }); kit.path(myken, '#cdbf9f', [[-1, 0.12], [-0.3, 0.2], [0.4, 0.18], [1, 0.05]], 0.2, { y: 0.118 })
    kit.house(myken, '#b5382d', 0.72, -0.32, { w: 0.55, d: 0.55, h: 0.4, y: 0.1, roof: '#4d5560', trim: '#fff8ec', turn: -0.1 }); for (const [x, z, c] of [[-1.03, -0.25, '#f4efe2'], [-0.61, -0.44, '#e6c36a'], [-0.19, -0.46, '#f4efe2']] as const) kit.house(myken, c, x, z, { w: 0.18, d: 0.25, h: 0.24, y: 0.1, chimney: false })
    const still = kit.live(myken, 0.22, 0.1, -0.28), copper = '#c97a45'; kit.lathe(still, copper, [[0, 0], [0.16, 0.02], [0.19, 0.14], [0.12, 0.27], [0.05, 0.36], [0.035, 0.55]], 0, 0, 0, 18); kit.tube(still, copper, [[0, 0.54, 0], [0.05, 0.62, 0], [0.2, 0.58, 0.02], [0.32, 0.42, 0.04]], 0.028); const puff = [0, 1, 2].map((i) => { const c = kit.live(myken); kit.ball(c, '#ffffff', 0.07 + i * 0.01); return c })
    const lift = kit.live(myken), wheels = [-0.12, 0.12]; kit.box(lift, '#f2a93b', 0.32, 0.13, 0.2, -0.02, 0.05, 0); kit.box(lift, '#33394a', 0.12, 0.06, 0.18, -0.1, 0.18, 0); for (const s of [-1, 1]) { kit.rod(lift, '#33394a', [-0.14, 0.18, s * 0.085], [-0.1, 0.44, s * 0.085], 0.01); kit.rod(lift, '#33394a', [0.09, 0.16, s * 0.085], [0.05, 0.44, s * 0.085], 0.01); kit.rod(lift, '#4a4f58', [0.17, 0.03, s * 0.06], [0.17, 0.48, s * 0.06], 0.013); for (const x of wheels) kit.disk(lift, '#22202b', 0.055, 0.04, x, 0.055, s * 0.1 - 0.02, 0.055, 12).rotation.x = Math.PI / 2 } kit.box(lift, '#f2a93b', 0.2, 0.02, 0.2, -0.03, 0.43, 0)
    const driver = doll(kit, lift, '#33638c', { hat: '#c8372d' }); driver.scale.setScalar(0.55); driver.position.set(-0.05, 0.16, 0); driver.rotation.y = Math.PI / 2; const fork = kit.live(lift, 0.18, 0.05, 0), barrel = kit.live(fork, 0.16, 0.015, 0), shore = kit.live(myken, -0.96, 0.115, 0.17); for (const s of [-1, 1]) kit.box(fork, '#4a4f58', 0.28, 0.015, 0.03, 0.13, 0, s * 0.055); for (const b of [barrel, shore]) { kit.lathe(b, '#a8703f', [[0, 0], [0.09, 0], [0.115, 0.12], [0.09, 0.24], [0, 0.24]], 0, 0, 0, 14); for (const y of [0.04, 0.18]) kit.disk(b, '#4a4f58', 0.108, 0.02, 0, y, 0, 0.108, 14) }
    const locals = [['#8c3a34', 'x'], ['#5b7a4a', ''], ['#e9b23b', 'x']].map(([c, s], i) => { const d = doll(kit, myken, c, { skirt: s ? '#4a4658' : undefined }); d.scale.setScalar(0.72); d.position.set(-0.66 + i * 0.27, 0.12, 0.42 - 0.03 * i); d.rotation.y = 2.8; return d })
    secret('whisky', myken, {
      seconds: 10.5,
      cues: [[0.2, () => sound.glide(90, 130, { dur: 1.4, type: 'sawtooth', vol: 0.06 })], ...[1.5, 2.4].map((s): Cue => [s, () => { sound.note(79, { voice: 'brass', dur: 0.12, vol: 0.07 }); sound.note(79, { voice: 'brass', dur: 0.12, vol: 0.07, delay: 0.2 }) }]), [3.4, () => sound.hiss({ from: 2000, to: 1400, dur: 0.3, vol: 0.09 })], [3.8, () => sound.tune('67:.5 67:.5 72', { bpm: 260, voice: 'wood' })], [5, () => sound.glide(90, 130, { dur: 1.2, type: 'sawtooth', vol: 0.06 })], [6.4, () => sound.note(43, { voice: 'wood', vol: 0.25 })], [7, () => sound.tune('74:.5 76:.5 79:.5 74:.5 83:1.5', { bpm: 230, voice: 'glass', vol: 0.09 })]],
      play(t) {
        // Rush hour. It lasts about as long as this.
        const k = 0.27 * ramp(t, 0.2, 2.8) + 0.73 * ramp(t, 4.8, 6.4), back = ramp(t, 7.4, 9.6), x = lerp(lerp(0.85, -0.637, k), 0.85, back); lift.position.set(x, 0.115 + 0.006 * Math.sin(t * 30) * (t > 0.2 && t < 10 ? 1 : 0), 0.17); lift.rotation.y = Math.PI - 0.02 * Math.sin(t * 9); lift.scale.setScalar(0.95)
        fork.position.y = 0.05 + 0.2 * ramp(t, 0.1, 0.5) * (1 - ramp(t, 6.2, 6.6)); const left = t > 6.6; show(barrel, left ? pop(part(t, 9.8, 10.3)) : 1); show(shore, left ? 1 - ramp(t, 9.9, 10.4) : 0, 0.95); locals.forEach((d, i) => { const cross = ramp(t, 3.4 + i * 0.12, 4.5 + i * 0.12), again = ramp(t, 6.8, 7.2), home = ramp(t, 9.4, 10.2); d.position.z = lerp(lerp(0.42 - 0.03 * i, -0.1, cross), 0.42 - 0.03 * i, home); d.position.y = 0.12 + 0.05 * Math.abs(Math.sin(t * 9 + i)) * (cross > 0 && cross < 1 ? 1 : 0) + 0.09 * Math.abs(Math.sin(t * 7 + i)) * again * (1 - home); d.rotation.y = cross > 0.95 ? 0.2 : 2.8 })
        puff.forEach((c, i) => { const j = (t * 0.45 + i / 3) % 1; c.visible = t > 0; c.scale.setScalar(Math.max(0.01, Math.sin(j * Math.PI))); c.position.set(0.22 + 0.25 * j, 0.75 + 0.6 * j, -0.28) }); still.scale.y = 1 + 0.03 * Math.sin(t * 11)
      },
      idle(t) { puff.forEach((c, i) => { const j = (t * 0.3 + i / 3) % 1; c.visible = true; c.scale.setScalar(Math.max(0.01, 0.9 * Math.sin(j * Math.PI))); c.position.set(0.22 + 0.25 * j, 0.75 + 0.6 * j, -0.28) }); lift.position.x = 0.85 + 0.12 * Math.sin(t * 0.6) },
      focus: 0.07, look: [-0.05, 0.8, 0], photo: 3.9,
    })

    // ---------- everyday life ----------
    // The train runs from Trøndelag over Saltfjellet, and stops a few metres before the sea.
    // It has a red engine at both ends, so that it can go back without turning round.
    const train = [0, 1, 2, 3].map((i) => { const g = kit.live(root), size = { len: 0.39, h: 0.13, w: 0.13, y: 0.03 }; return i % 3 ? vehicles.railcar(kit, g, 'nordland', size) : vehicles.engine(kit, g, 'nordland', size) }), GAP = 0.41, FIRST = rail.mouth.d - 0.5, LAST = rail.long - 0.27, SPEED = 0.42, TRIP = (LAST - FIRST) / SPEED + 2.5
    const ride = (t: number) => { const u = t % (2 * TRIP + 14), left = Math.max(0, u < TRIP + 7 ? TRIP - u : u - TRIP - 7), s = LAST - (left < 5 ? (SPEED * left * left) / 10 : SPEED * (left - 2.5)); train.forEach((g, i) => rail.ride(g, s - i * GAP)) }
    // The coastal express keeps to open water, outside the ferry and the islands, and calls at Svolvær. There it turns round on the spot, as it does.
    const route = new T.CatmullRomCurve3(([[23.3, 5.4], [19, 4.2], [14.5, 3.8], [10.5, 3.5], [6.5, 3.35], [3, 3.24], [0.6, 2.9], [-1.6, 1.8], [-3.4, 0.75], [-5.2, 0.15], [-7.6, 0.05], [-10.2, 0], [-12.2, -0.2], [-13.5, -0.4]] as P2[]).map(([x, z]) => V(x, 0, z)), false, 'centripetal'), SAIL = 100, TURN = 9
    const express = kit.live(root); kit.area(express, '#22242e', [[-0.55, -0.13], [0.34, -0.13], [0.62, 0], [0.34, 0.13], [-0.55, 0.13]], { h: 0.13, soft: false, y: -0.02 }); kit.box(express, '#c8372d', 0.92, 0.03, 0.25, -0.08, 0.1, 0); kit.box(express, '#ffffff', 0.78, 0.13, 0.22, -0.1, 0.13, 0); kit.box(express, kit.window, 0.7, 0.04, 0.23, -0.1, 0.18, 0); kit.box(express, '#ffffff', 0.48, 0.09, 0.19, -0.02, 0.26, 0); kit.disk(express, '#c8372d', 0.055, 0.15, -0.16, 0.35, 0)
    const smacks = [[-10.6, 2.1, 0.6], [-9.8, 4.4, 0.6], [-19.5, 6.5, 0.7], [18.2, 5.9, 0.6], [11, 5.2, 0.6]].map(([x, z, r], i) => ({ g: kit.boat(root, 0, 0, { len: 0.5, color: ['#c8553d', '#2f6f9e', '#f4efe2'][i % 3] }), v: V(x, 0, z), r })), eagles = [[67.45, 14.5], [68.6, 13.9], [66.4, 13.1]].map(([a, b]) => { const g = kit.gull(root, 0, 3, 0, 1.6, '#6b4f3a'); kit.ball(g, '#ffffff', 0.06, -0.14, 0, 0, 0.02, 0.05); return { g, v: sea(a, b) } })
    const herd = Array.from({ length: 7 }, (_, i) => { const [x, z] = at(66.4 + 0.08 * dice(i, 1), 15.05 + 0.25 * dice(i, 2)); return { g: reindeer(kit, root, x, skin(x, z), z, { size: 0.6, coat: i % 3 ? '#8a6549' : '#cbbba4' }), i } })
    const spray = [0, 1].map((i) => { const v = sea(69.33, 15.35 + i * 0.35), g = kit.live(root, v.x, 0, v.z + 0.2), jet = kit.live(g, 0.2, 0.05, 0); kit.ball(g, '#3f4a57', 0.42, 0, -0.06, 0, 0.13, 0.13); kit.cone(jet, '#eef8fb', 0.08, 0.36, 0, 0.36, 0, 8).rotation.x = Math.PI; return { g, jet, i } })
    const clouds = [[66.1, 14.6, 1.1], [67.7, 16.1, 1.2], [65.4, 13.2, 0.9]].map(([a, b, s]) => { const v = sea(a, b); return { g: kit.cloud(root, v.x, 3.9 + s, v.z - 1.5, s, '#fff4e6'), x: v.x } })
    every((t) => {
      ride(t + 20)
      const u = (t + 40) % (2 * (SAIL + TURN)), j = ramp(u, 0, SAIL) - ramp(u, SAIL + TURN, 2 * SAIL + TURN), d = route.getTangentAt(j); route.getPointAt(j, express.position); express.position.y = 0.01 * Math.sin(t * 1.4); express.rotation.y = Math.atan2(-d.z, d.x) + Math.PI * (ramp(u, SAIL, SAIL + TURN) + ramp(u, 2 * SAIL + TURN, 2 * (SAIL + TURN)))
      smacks.forEach(({ g, v, r }, i) => { const a = t * 0.13 + i * 2; g.position.set(v.x + Math.cos(a) * r * 1.4, 0.012 * Math.sin(t * 2 + i), v.z + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2 })
      eagles.forEach(({ g, v }, i) => { const a = t * 0.22 + i * 2, r = 1.6; g.position.set(v.x + Math.cos(a) * r, 2.7 + 0.15 * Math.sin(t * 0.5 + i), v.z + Math.sin(a) * r * 0.7); g.rotation.set(0.15, -a - Math.PI / 2, 0, 'YXZ'); g.flap(0.35 * Math.sin(t * 1.4 + i)) })
      herd.forEach(({ g, i }) => (g.head.rotation.z = -0.8 * Math.max(0, Math.sin(t * 0.7 + i * 1.7))))
      spray.forEach(({ g, jet, i }) => { const b = (t * 0.12 + i * 0.4) % 1; g.position.y = -0.32 + 0.3 * hold(b, 0, 0.12, 0.6, 0.75); const s = hop(b, 0.2, 0.36); jet.visible = s > 0.02; jet.scale.setScalar(Math.max(0.01, s)) })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.07 + i * 2)))
    })
  },
})
