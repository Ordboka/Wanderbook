import { carries } from '@/core/voyage'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { readBorder } from '@/engine/border'
import type { P2 } from '@/engine/kit'
import { readRelief, type ReliefData } from '@/engine/relief'
import { fairway, strait as narrows, round } from '@/engine/lane'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { atlanticRoad, crutchChurch, eagle, eiffel, kettle, ona, pave, recliner, skier, speech, swell, troll, trollChurch, turbine } from './models'
import { doll, face, ground, limb, rowboat, show, trail } from './parts'
import border from './border.json'
import data from './relief.json'
import seaways from './seaways.json'

type Cue = [number, () => void]
const smoothTurn = (k: number) => k * k * (3 - 2 * k)
const R = 24, AWAY = 145

export default defineScene(place, {
  // Seen from the open sea in the north-west, as sailors have always seen it: islands, then towns, then a wall of mountains.
  // The map itself is turned, with south-east at -z.
  view: { yaw: 0, pitch: 42, distance: 57, target: [0, 0.4, -3], portrait: { yaw: 0, pitch: 52, distance: 66, target: [0, 0, -7.5] } },
  north: 360 - AWAY,
  sky: { day: ['#5fa9d6', '#e3f0f2'] },
  build({ kit, root, sound, sparks, secret, act, every, locate, beyond, waters }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    // The islands of the Atlantic Road are smaller than one square of the height map, so their strait is cut by hand, at (-7.6, 4.9).
    const STRAIT: P2 = [-7.5, 5.15], cut = (y: number, x: number, z: number) => { const u = x - STRAIT[0], v = z - STRAIT[1], a = (u * 0.97 + v * 0.24) / 1.75, b = (v * 0.97 - u * 0.24 - 0.5) / 1.25, d = a * a + b * b; return d < 1 ? Math.min(y, -0.35 + 0.4 * d ** 3) : y }
    // Ivar Aasen's field, the church and the chair need level ground, which the real map does not offer.
    const look = { perKm: 0.26, rise: 1.15, rim: R - 0.05, center: [62.74, 7.1] as [number, number], away: AWAY, soft: 0, bank: 0.1 }, raw = readRelief(data as ReliefData, look)
    const PARIS = { x: -14.5, z: -13.3, r: 0.5, y: 0.14 }, lawns = ([[62.2011, 6.1239, 1.25, 0.32], [62.624, 7.494, 1.2, 0.3], [62.393, 6.57, 1.05, 0.34], [62.843, 6.945, 0.8, 0.13]] as const).map(([a, b, r, y]): { x: number; z: number; r: number; y: number } => { const [x, z] = raw.at(a, b); return { x, z, r, y } }).concat({ x: -4.3, z: 2.95, r: 1.75, y: 0.3 }, PARIS) // the last two are for the troll church with its doors, and for a pile of towers in Sunndal
    // The towns stand on level ground as well: Ålesund on its islands, Geiranger on a mountain shelf (its model brings a rock along, which sits in a pit in the middle), Åndalsnes and Molde by the water.
    const plots = ([[62.472, 6.155, 0.62, 0.35, 0.1], [62.1, 7.12, 0.95, 0.3, 1.41], [62.55, 7.72, 0.66, 0.4, 0.14], [62.7375, 7.16, 0.52, 0.35, 0.13]] as const).map(([a, b, r, edge, y]) => { const [x, z] = raw.at(a, b); return { x, z, r, edge, y } })
    // The road goes on from both ends of the bridge: over the last skerries to the farms on Averøya, and along the shore to those by Bud.
    const ROAD: Record<'west' | 'east', P2[]> = { west: [[-9.72, 5.71], [-10.17, 5.6], [-10.42, 5.2], [-10.55, 4.7], [-10.7, 4.2], [-10.76, 3.8], [-10.7, 3.4]], east: [[-5.28, 4.59], [-5.06, 4.54], [-4.85, 4.61], [-4.6, 4.81], [-4.3, 4.97], [-3.95, 5.04], [-3.4, 5], [-2.8, 4.86], [-2.2, 4.8]] }
    const bed = [[-5.75, 4.8], ...ROAD.east], level = (y: number, x: number, z: number) => (y < 0.1 || x < -6.1 || x > -1.8 || z < 4.1 || z > 5.5 ? y : lerp(0.1, y, ramp(Math.min(Math.hypot(x + 4.95, z - 5) - 0.15, ...bed.flatMap(([a, b], i) => { const [c, d] = bed[i + 1] ?? [a, b]; return [0, 0.33, 0.67].map((k) => Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k))) })), 0.24, 0.55)))
    // Runde has a hill of its own, and the harbour of Kristiansund is open to the sea.
    const [RX, RZ] = raw.at(62.405, 5.6), [HX, HZ] = raw.at(63.111, 7.73), [GX, GZ] = raw.at(62.1, 7.12), sea = (y: number, x: number, z: number) => (Math.hypot(x - GX, z - GZ) < 0.2 ? 0.83 : Math.hypot(x - RX + 0.26, z - RZ + 0.26) < 1.45 || Math.hypot((x - HX) * 0.8, z - HZ - 0.62) < 0.46 ? -0.35 : y)
    // Slogen gets one clean slope that faces us, from the real top down to a bay of the real fjord. On the true map a ridge stands in the way.
    const [SX, SZ] = raw.at(62.2081, 6.673), LONG = 3.35, TOP = 2.35, DX = 0.27, DZ = Math.sqrt(1 - DX * DX), onto = (x: number, z: number) => [((x - SX) * DX + (z - SZ) * DZ) / LONG, (x - SX) * DZ - (z - SZ) * DX]
    const slide = (k: number) => 0.07 + (TOP - 0.07) * (1 - Math.min(1, Math.max(0, k))) ** 1.35, half = (k: number) => 0.3 + 0.5 * ramp(k, -0.05, 0.45)
    const slogen = (y: number, x: number, z: number) => {
      const [k, v] = onto(x, z), out = Math.abs(v) - half(k); if (k > 3.1 || k < -0.6 || Math.abs(v) > 2.6) return y; if (k > 1) y = Math.min(y, 0.22 + 0.06 * Math.sin(x * 5 + z * 3) + 3 * ramp(k, 2.3, 3.1) + 2 * ramp(v, 1.5, 2.6) + 2 * ramp(-v, 1, 2)) // and nothing in front hides the bay
      const bay = Math.hypot((k - 1.27) * LONG / 0.95, v / 1.15), side = slide(k) - 1.9 * Math.max(0, out) - 1.9 * Math.max(0, -k * LONG)
      return bay < 1.25 ? lerp(-0.35, Math.min(y, 0.1), ramp(bay, 0.8, 1.25)) : k > 1 ? y : lerp(Math.max(y, side), side, k < 0 ? 0 : 1 - ramp(out, 0, 0.5))
    }
    // The coastal ship comes and goes between the skerries at the rim.
    const SOUNDS = [narrows([[23.4, 2.1], [22.95, 1.13], [22.07, 0.67], [21.2, 0.75]], 0.26), narrows([[-21.8, 4], [-22.54, 3.33], [-23.05, 2.58], [-23.5, 1.5]], 0.26)]
    const land = readRelief(data as ReliefData, { ...look, shape: (y, x, z) => SOUNDS.reduce((v, open) => open(v, x, z), level(sea([...lawns.map((l) => ({ ...l, edge: 0.5 })), ...plots].reduce((v, l) => lerp(v, l.y, 1 - ramp(Math.hypot(x - l.x, z - l.z), l.r, l.r + l.edge)), slogen(cut(y, x, z), x, z)), x, z), x, z)) })
    // The border is finer than the ground, so what lies within a kilometre and a half of our own shore is ours too, and so is the ground made for the stories.
    const { own: inside, draw, lines } = readBorder(border, land, 0.42), { at, height, locate: spot } = land
    // Where a story filled in a bit of fjord, the shore looks like a border. A real one has a neighbour on the other side, and there is none out on the coast or on Smøla.
    const outer = (x: number, z: number) => (x > -16 && x < 19 && z > 1) || Math.hypot(x + 19.6, z - 9) < 2.8, abroad = (x: number, z: number) => !outer(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => !inside(x + 0.65 * Math.cos(i * 0.785), z + 0.65 * Math.sin(i * 0.785)) && raw.height(x + 0.65 * Math.cos(i * 0.785), z + 0.65 * Math.sin(i * 0.785)) > 0), inland = lines.flat().filter(([x, z]) => abroad(x, z))
    /** The border leaves out the smallest islets. Those off our own coast are ours. */
    const islet = (x: number, z: number) => [0, 1, 2, 3, 4, 5, 6, 7].some((i) => inside(x + 1.1 * Math.cos(i * 0.785), z + 1.1 * Math.sin(i * 0.785))) && inland.every(([a, b]) => Math.hypot(x - a, z - b) > 1.8)
    const own = (x: number, z: number) => inside(x, z) || outer(x, z) || islet(x, z) || [...lawns, ...plots].some((l) => Math.hypot(x - l.x, z - l.z) < l.r + 0.6)
    const tint = ground({ fields: 70, trees: 420, rock: 950, snow: 1300, cliff: 1.6 })
    land.build(kit, root, (metres, steep, wobble, x, z) => { if (!own(x, z)) return metres > 1420 ? '#dde1df' : steep > 1.7 ? '#a9ada2' : wobble > 0.5 ? '#b9bda9' : '#b2b8a4'; const [k, v] = onto(x, z); return Math.hypot(k * LONG, v) < 0.62 + 0.25 * wobble || (k > 0 && k < 0.92 && steep < 2.6 && Math.abs(v) < half(k) + 0.75 * wobble * (1 - ramp(k, 0.5, 0.95))) ? '#f5f9fb' : tint(Math.hypot(x - PARIS.x, z - PARIS.z) < 1 ? Math.min(metres, 600) : metres, steep, wobble) }, 0.17)
    draw(kit, root, { inside: (x, z) => land.out(x, z) < R - 0.2 && abroad(x, z) && [0, 1, 2, 3, 4, 5, 6, 7].every((i) => height(x + 0.5 * Math.cos(i * 0.785), z + 0.5 * Math.sin(i * 0.785)) > 0), lift: 0.07 })
    locate(land.locate); beyond({ own, height })
    const splash = (v: T.Vector3, n = 26) => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.16 }); sparks.burst(v, { n, colors: ['#ffffff', '#a9ddec'], up: 1.9, speed: 1 }) }

    // ---------- villages, farms and forest ----------
    const doors: P2[] = [[62.472, 6.155], [62.1, 7.12], [62.55, 7.72], [62.7375, 7.16], [63.111, 7.73]].map(([a, b]) => at(a, b))
    const taken: [x: number, z: number, r: number][] = [...doors.map(([x, z]): [number, number, number] => [x, z, 1.05]), ...([[62.624, 7.494, 1], [62.9, 7.25, 1.75], [62.2011, 6.1239, 0.95], [62.393, 6.58, 0.9], [62.843, 6.945, 0.9], [62.661, 8.67, 1], [63.4, 7.93, 1.5]] as const).map(([a, b, r]): [number, number, number] => [...at(a, b), r])]
    taken.push([-4.3, 2.35, 1.7], [PARIS.x, PARIS.z, 0.55], [-15, -13.2, 0.3], [SX + DX * 2, SZ + DZ * 2, 1.35], [SX + DX * 4, SZ + DZ * 4, 0.9])
    const onward = Object.values(ROAD).map((l) => new T.CatmullRomCurve3(l.map(([x, z]) => V(x, 0, z))).getSpacedPoints(24)); for (const l of onward) for (const { x, z } of l) taken.push([x, z, 0.13])
    const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && Math.hypot(x, z) < R - 0.7
    const paint = ['#f4efe2', '#c8553d', '#e6c36a', '#f4efe2', '#8fb0c4', '#d9b05a', '#e9c9c0'], roofs = ['#b5563c', '#6a5550', '#8a4c3a', '#5f6b78', '#c06a44']
    const village = (lat: number, lon: number, n: number) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 90 && built < n; i++) {
        const a = i * 2.4, d = 0.19 * Math.sqrt(i * 1.6), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.2, 0.11) || height(u, v) > 0.45 || !free(u, v, 0.27)) continue
        kit.house(root, paint[(i + built) % 7], u, v, { w: 0.27, d: 0.32, h: 0.24, y: height(u, v) - 0.05, turn: 0.5 * (dice(i, n) - 0.5) + (dice(i, lat) > 0.6 ? Math.PI / 2 : 0), chimney: false, roof: roofs[Math.floor(dice(i, lon) * 5)] }); taken.push([u, v, 0.27]); built++
      }
    }
    for (const [lat, lon, n] of [[62.3427, 5.8469, 7], [62.3704, 6.0292, 4], [62.3421, 5.6342, 5], [62.1451, 6.0668, 6], [62.2011, 6.1239, 5], [62.3929, 6.5807, 5], [62.3081, 6.9474, 5], [62.0853, 6.8697, 2], [62.6236, 7.0896, 5], [62.4405, 6.1909, 4], [62.8533, 7.1551, 5], [62.9073, 6.9141, 4], [63.0527, 7.6315, 5], [62.6752, 8.5633, 7], [62.9736, 8.7262, 6], [63.4646, 8.0118, 3], [62.55, 7.72, 4], [62.7375, 7.16, 6], [63.111, 7.73, 5], [62.472, 6.155, 4], [62.6, 6.45, 4], [62.7, 6.9, 2], [62.92, 8.15, 4], [63.23, 8.3, 4], [62.75, 8.0, 3], [62.5, 6.7, 3], [62.55, 6.12, 3]]) village(lat, lon, n)
    const wood = (lat: number, lon: number, r: number, n: number) => { const [x, z] = at(lat, lon); kit.forest(root, x, z, r, n, { height, size: 0.36, seed: Math.round(lat * 100), skip: (u, v) => { const h = height(u, v); return !own(u, v) || h < 0.12 || h > 0.75 || !land.level(u, v, 0.12, 0.2) || !free(u, v, 0.12) } }) }
    for (const [lat, lon, r, n] of [[62.8, 7.5, 3.4, 70], [62.95, 8.3, 3.4, 80], [62.45, 6.6, 2.6, 45], [62.6, 8.2, 2.6, 40], [62.68, 7.7, 1.8, 30], [62.25, 6.05, 2.2, 36], [62.55, 7.1, 2, 32], [62.3, 7.05, 1.8, 24], [63.1, 8.6, 2.4, 46], [62.15, 6.5, 1.8, 20]]) wood(lat, lon, r, n)

    // ---------- the Atlantic Road ----------
    const road = kit.group(root), SMALL = 0.6
    const strait = kit.group(road, -8.35, 0, -6.05); road.scale.setScalar(SMALL)
    road.rotation.y = -0.52; road.position.set(STRAIT[0], -0.02, STRAIT[1])
    kit.area(strait, '#8f938f', [[6.95, 8.0], [7.35, 7.6], [7.85, 7.85], [7.75, 8.35], [7.2, 8.4]], { h: 0.13 }) // the angler's rock
    const deck = atlanticRoad(kit, strait); strait.updateWorldMatrix(true, false)
    const [west, east] = onward.map((l) => {
      const dry = l.map(({ x, z }) => Math.max(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => height(x + (i ? 0.14 * Math.cos(i * 0.785) : 0), z + (i ? 0.14 * Math.sin(i * 0.785) : 0)))))
      const line = new T.CatmullRomCurve3(l.map(({ x, z }, i) => { const y = Math.max(...[-1, 0, 1].map((k) => dry[Math.min(24, Math.max(0, i + k))])); return strait.worldToLocal(V(x, lerp(0.124, Math.max(0.2, y + 0.05), ramp(i, 0, 4)), z)) })); pave(kit, strait, line, 46)
      l.forEach(({ x, z }, i) => { if (i % 3 === 2 && dry[i] < 0.06) { kit.disk(root, '#8f938f', 0.17, 0.08, x, -0.02, z, 0.13, 8); kit.box(root, '#dcdad2', 0.08, 0.16, 0.1, x, 0, z) } })
      return line
    })
    const sea1 = kit.live(strait)
    const car = kit.car(sea1, '#e2453a', 0, 0, 0, 'plain'), angler = kit.person(sea1, 0, 0, 0, { coat: '#e9b23b', hat: '#2f7fc0', size: 1.45 }), rod = kit.live(angler.armR, 0.02, -0.14, 0.02), catchy = kit.live(sea1), surf = kit.live(sea1), stand = V(7.4, 0.12, 8.05)
    kit.rod(rod, '#6b4a35', [0, 0, 0], [0.1, -0.7, 0.2], 0.014); kit.ball(catchy, '#8d9a6b', 0.26, 0, 0, 0, 0.12, 0.08); kit.ball(catchy, '#f2ecd2', 0.22, 0.02, -0.035, 0, 0.09, 0.07); kit.cone(catchy, '#7c8a5c', 0.11, 0.16, -0.24, -0.08, 0, 4); for (const s of [-1, 1]) kit.ball(catchy, '#ffffff', 0.032, 0.17, 0.04, s * 0.055)
    { const w = kit.group(surf); w.rotation.y = -Math.PI / 2; swell(kit, w, 1.15, 1.15, 1.35) }
    for (let i = 0; i < 22; i++) { const x = lerp(-1.2, 1.2, i / 21), k = (1 - (x / 1.35) ** 2) ** 0.6; kit.ball(surf, i % 3 ? '#ffffff' : '#dff1f6', 0.06 + 0.06 * dice(i, 3), x, 1.12 * k + 0.08 * dice(i, 1), 0.34 * (x / 1.35) ** 2 - 0.3 + 0.2 * dice(i, 2)) }
    const PARTS = [west, deck, east].map((l) => l.getLength()), string = kit.live(sea1), tip = V(0, 0, 0); kit.rod(string, '#f4f1ea', [0, 0, 0], [0, 1, 0], 0.008)
    act('atlantic', strait, {
      seconds: 10,
      cues: [[0.2, () => sound.glide(110, 240, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [1.6, () => sound.tune('72:.5 76:.5', { bpm: 260, voice: 'glass' })], [3.7, () => sound.hiss({ from: 250, to: 1200, dur: 1.2, vol: 0.24 })], [4.6, () => { sound.hiss({ from: 1500, to: 250, dur: 1, vol: 0.28 }); sparks.burst(strait.localToWorld(V(8.4, 1.5, 6.7)), { n: 80, colors: ['#ffffff', '#a9ddec'], up: 2.4, speed: 1.3, life: 1.2 }) }], [5.8, () => sound.tune('55:.5 60', { bpm: 200, voice: 'wood', vol: 0.18 })], [7, () => { sound.tune('70:.4 70:.4', { bpm: 240, voice: 'brass', vol: 0.09 }); sound.glide(700, 300, { dur: 0.6, vol: 0.08, delay: 0.4 }) }]],
      play(t) {
        sea1.visible = t > 0
        // All the way from one village to the other, with a stop at the top.
        const [a, b, c] = PARTS, far = 0.3 + (a + b * 0.5 - 0.3) * (0.35 * part(t, 0.1, 3.8) + 0.65 * ramp(t, 0.1, 3.8)) + (b * 0.5 + c - 0.3) * (0.3 * part(t, 5.2, 9) + 0.7 * ramp(t, 5.2, 9)), v = V(0, 0, 0), d = V(0, 0, 0)
        if (far < a) { west.getPointAt(1 - far / a, v); west.getTangentAt(1 - far / a, d).negate() } else if (far < a + b) { deck.getPointAt((far - a) / b, v); deck.getTangentAt((far - a) / b, d) } else { east.getPointAt(Math.min(1, (far - a - b) / c), v); east.getTangentAt(Math.min(1, (far - a - b) / c), d) }
        car.position.copy(v); car.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y), 'YXZ'); car.scale.setScalar(1.35 * Math.max(0.01, hold(t, 0, 0.3, 9.4, 9.8))); car.position.y += 0.1 * boing(t, 5.75, 18, 4)
        // The wave takes the fish back, and gives it to somebody else.
        const wave = hold(t, 3.7, 4.6, 4.8, 5.8); surf.visible = wave > 0.01; surf.position.set(8.3, -1.35 + 1.6 * wave, 7.8 - 0.85 * ramp(t, 3.7, 4.8)); surf.scale.set(1, 1 + 0.3 * wave, 1); surf.rotation.y = 0.75
        const out = 1 - ramp(t, 9, 9.5); angler.g.position.copy(stand); angler.g.scale.setScalar(1.45 * Math.max(0.01, out)); angler.armR.rotation.x = -1.3 - 0.4 * hold(t, 1.4, 1.9, 4.6, 4.9); angler.armL.rotation.x = t > 6 ? -2.6 + 0.5 * Math.sin(t * 14) : -1; angler.g.rotation.y = lerp(0.9, 2, ramp(t, 6, 6.6))
        angler.g.updateWorldMatrix(true, true); strait.worldToLocal(rod.localToWorld(tip.set(0.1, -0.7, 0.2))); const hang = 0.2 + 1.2 * (1 - ramp(t, 1.4, 2.1)), held = tip.clone().add(V(0, -hang - 0.36, 0)), fly = part(t, 4.6, 5.75), roof = car.position.clone().add(V(0, 0.4, 0))
        catchy.visible = t > 1.4 && out > 0.02; catchy.scale.setScalar(Math.max(0.01, 1.25 * out))
        if (fly < 1) { catchy.position.lerpVectors(held, roof, fly); catchy.position.y += 1.7 * 4 * fly * (1 - fly) } else catchy.position.copy(roof)
        catchy.rotation.set(0, fly < 1 ? 0 : car.rotation.y, fly < 1 ? 1.5 + fly * 11 + 0.12 * Math.sin(t * 16) * (1 - part(t, 4.4, 4.6)) : 0.12 * Math.sin(t * 25)); string.visible = t < 4.6 && out > 0.02; string.position.copy(tip); string.scale.set(1, -(t > 1.4 ? hang : 1.4), 1)
      },
      focus: 0.13, look: [8.1, 0.7, 6.9], walk: [[0, -80, 10, 0.6], [4.9, -80, 10, 0.6], [7, 0, 27, 1]],
    })

    // ---------- Ona ----------
    const onaAt = spot(62.875, 6.5), isle = kit.live(root, onaAt.x, 0, onaAt.z + 0.3); isle.scale.setScalar(0.95)
    const lamp = ona(kit, isle), storm = kit.live(isle), beam = kit.live(isle, lamp.x, lamp.y, lamp.z), ray = new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide })
    for (const s of [-1, 1]) { const c = kit.cone(beam, ray, 0.42, 2.6, 0, -2.6, 0, 16), g = kit.group(beam); g.add(c); g.rotation.z = s * Math.PI / 2 } // two beams, one each way
    const seas = Array.from({ length: 6 }, (_, i) => { const w = kit.live(storm), a = 2.35 + i * 0.86; swell(kit, w, 0.55, 0.42, 0.6); w.position.set(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.15); w.rotation.y = -a; return w }) // the front is open, for the boat
    const dark = kit.cloud(storm, 0, 2.6, -0.2, 0.9, '#6f7a88'), smack = kit.boat(storm, 0, 0, { len: 0.7, color: '#c8372d' }), wives = ['#a8442f', '#33638c', '#5b7a4a'].map((c, i) => { const d = doll(kit, storm, c, { skirt: '#4a4658', scarf: ['#f4f1ea', '#e9b23b', '#c8372d'][i] }); d.position.set(0.4 + i * 0.18, 0.14, 0.58 - i * 0.07); return d })
    act('ona', isle, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 260, to: 700, dur: 3, vol: 0.2 })], [1.2, () => { sound.note(38, { dur: 1.6, voice: 'brass', vol: 0.12 }); sound.note(45, { dur: 1.6, voice: 'brass', vol: 0.08 }) }], [2.4, () => splash(isle.localToWorld(V(-1.2, 0.3, 0.5)), 40)], [3.4, () => sound.hiss({ from: 700, to: 260, dur: 3, vol: 0.18 })], [4.2, () => splash(isle.localToWorld(V(1.1, 0.3, 0.6)), 40)], [6.4, () => sound.tune('67:.5 72:.5 76:1.5', { bpm: 170, voice: 'brass', vol: 0.09 })], [7.3, () => sound.tune('76:.5 79:.5 84:2', { bpm: 220, voice: 'glass', vol: 0.1 })]],
      play(t) {
        // A boat on its way home in bad weather. The light finds it, and everybody is on the quay.
        const wild = hold(t, 0.2, 1.6, 6, 7.4), out = 1 - ramp(t, 9.2, 9.8); storm.visible = t > 0; beam.visible = t > 0.6 && t < 9.6
        ray.opacity = 0.34 * hold(t, 0.6, 1.4, 8.6, 9.5); beam.rotation.set(0, -t * 1.5, 0)
        seas.forEach((w, i) => { const k = wild * (0.55 + 0.45 * Math.sin(t * 3.1 + i * 1.9)); w.position.y = -0.35 + 0.42 * k; w.visible = wild > 0.02 })
        show(dark, wild); dark.position.x = lerp(-1.4, 0.5, part(t, 0, 7.4))
        const k = ramp(t, 1, 6.6), a = lerp(2.75, 1.25, k), r = lerp(3.1, 1.24, k); smack.position.set(Math.cos(a) * r, 0.03 + 0.07 * wild * (1 + Math.sin(t * 3.4)), Math.sin(a) * r * 0.85); smack.rotation.set(0, lerp(-0.5, 0.1, k), 0.3 * wild * Math.cos(t * 3.4)); smack.scale.setScalar(Math.max(0.01, hold(t, 0.8, 1.3, 9.2, 9.7)))
        wives.forEach((w, i) => { show(w, hold(t, 1.6 + i * 0.2, 2 + i * 0.2, 9.2, 9.6), 0.62 * out + 0.01); w.position.y = 0.14 + (t > 6.6 ? 0.1 * Math.abs(Math.sin(t * 8 + i)) : 0); w.rotation.y = lerp(-0.8, 0.1, k) })
      },
      focus: 0.13, look: [0, 0.75, 0.2], photo: 5,
    })

    // ---------- Smøla ----------
    const flat = spot(63.4, 7.93), moor = kit.live(root, flat.x, height(flat.x, flat.z), flat.z), mills = [[-0.95, -0.15, 0.8], [0.05, 0.25, 1], [1, -0.2, 0.86]].map(([x, z, s]) => turbine(kit, moor, x, Math.max(0, height(flat.x + x, flat.z + z)) - moor.position.y - 0.05, z, s))
    mills[0].black.visible = mills[2].black.visible = false
    const bird = eagle(kit, moor, 0.85), rope = kit.live(moor), painter = doll(kit, rope, '#ff8a2e', { hat: '#ffd24a', trousers: '#ff8a2e' }), brush = limb(kit, painter, '#ff8a2e', 1); const cord = kit.live(moor); kit.rod(cord, '#c8a24a', [0, 0, 0], [0, 1, 0], 0.012); kit.box(brush, '#22242e', 0.05, 0.1, 0.03, 0.03, -0.27, 0)
    const hub = V(0.05, moor.children[1].position.y + 1.62, 0.25)
    const soar = (t: number) => { bird.position.set(Math.cos(t * 0.5) * 1.5, 2.55 + 0.15 * Math.sin(t * 0.8), 0.5 + Math.sin(t * 0.5) * 0.9); bird.rotation.set(0.18, -t * 0.5 - Math.PI / 2, 0, 'YXZ'); bird.flap(0.12 + 0.12 * Math.sin(t * 1.3)) }
    let spin = 0
    act('smola', moor, {
      seconds: 10.5,
      cues: [[0.3, () => sound.glide(160, 60, { dur: 1, type: 'sawtooth', vol: 0.05 })], ...[1.8, 2.3, 2.8, 3.3].map((s, i): Cue => [s, () => sound.note(52 + i * 3, { voice: 'wood', vol: 0.14, dur: 0.15 })]), [4.2, () => sound.glide(60, 150, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [6.1, () => { sound.glide(1500, 2000, { dur: 0.14, vol: 0.09 }); sound.glide(1500, 1950, { dur: 0.14, vol: 0.09, delay: 0.2 }); sound.glide(1500, 1900, { dur: 0.14, vol: 0.09, delay: 0.4 }) }], [7.2, () => { sound.hiss({ from: 500, to: 1100, dur: 0.6, vol: 0.12 }); sound.tune('72:.5 76:.5 79:1.5', { bpm: 230, voice: 'glass' }) }]],
      play(t) {
        // It stops, gets one black blade, and starts again. The eagle sees it in time.
        const m = mills[1], still = hold(t, 0.4, 1.4, 4, 5); if (t === 0) spin = 0
        mills.forEach((q, i) => (q.rotor.rotation.z = i === 1 ? 0 : -t * 1.8 - i)); m.rotor.rotation.z = t < 1.4 ? -Math.PI * (1 - ramp(t, 0, 1.4)) * (t > 0 ? 1 : 0) : t < 4.2 ? 0 : -2.4 * (t - 4.2) * ramp(t, 4.2, 5.4)
        const inked = part(t, 1.8, 3.8) * (1 - ramp(t, 9.7, 10.3)); m.black.visible = inked > 0.01; m.black.scale.y = Math.max(0.01, inked)
        show(rope, hold(t, 1.2, 1.7, 3.8, 4.2), 0.9); rope.position.set(hub.x - 0.24, hub.y - 0.1 + 0.62 * part(t, 1.8, 3.8), hub.z + 0.32); painter.rotation.y = 1.9; { const a = rope.position.clone().add(V(0, 0.36, 0)), d = V(hub.x, hub.y + 0.87, hub.z + 0.19).sub(a); cord.visible = t > 1.5 && t < 4; cord.position.copy(a); cord.scale.set(1, d.length(), 1); cord.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()) } // he hangs from the tip of the blade
        brush.rotation.x = -1.9 + 0.5 * Math.sin(t * 12)
        const near = part(t, 4.8, 9.6), x = lerp(-3, 3.1, near), miss = Math.exp(-((x - 0.05) ** 2) * 0.9); if (t > 0) { bird.position.set(x, hub.y + 0.15 + 1.15 * miss, hub.z + 0.35 + 0.35 * miss); bird.rotation.set(0.25 * miss, 0, 0.8 * (x < 0 ? 1 : -1) * miss * (1 - miss) * 3, 'YXZ'); bird.flap(Math.sin(t * (miss > 0.3 ? 17 : 6))); show(bird, hold(t, 4.6, 5, 9.4, 9.8) + (t > 10 ? ramp(t, 10, 10.5) : 0) + (1 - ramp(t, 0.1, 0.6)), 0.85); if (t < 0.6 || t > 10) soar(0) } else { soar(0); bird.visible = true; bird.scale.setScalar(0.85) }
        void still
      },
      idle(t, dt) { spin += dt; mills.forEach((q, i) => (q.rotor.rotation.z = -spin * (1.1 + i * 0.12) - (i === 1 ? 0 : i))); soar(t) },
      focus: 0.15, look: [0, 1.75, 0.2], photo: 7.1,
    })

    // ---------- the church on crutches ----------
    const kirkAt = spot(62.624, 7.494), kirk = kit.live(root, kirkAt.x, 0, kirkAt.z), base = Math.max(...[[0, 0], [0.5, 0.4], [-0.5, 0.4], [0.5, -0.4], [-0.5, -0.4]].map(([a, b]) => height(kirkAt.x + a, kirkAt.z + b))); kirk.position.y = base + 0.03; kirk.rotation.y = -0.5; kirk.scale.setScalar(0.92)
    kit.area(kirk, '#97c46d', [[-1.05, -0.8], [0.9, -0.85], [1.15, 0.1], [0.9, 0.9], [-1, 0.85]], { y: -0.6, h: 0.6 }); for (const [x, z] of [[-0.92, 0.36], [-0.7, 0.58], [-0.6, 0.8], [-0.2, 0.82]]) kit.box(kirk, '#a9a59b', 0.07, 0.14, 0.03, x, 0, z)
    const { body, door } = crutchChurch(kit, kirk), gale = kit.live(kirk, -1.6, 1, 0.1), puffs = [0, 1, 2].map((i) => { const c = kit.live(gale); kit.ball(c, '#ffffff', 0.13 - i * 0.02, 0, 0, 0, 0.05, 0.05); return c })
    kit.ball(gale, '#dfe7ec', 0.34, 0, 0, 0, 0.27, 0.27); kit.ball(gale, '#dfe7ec', 0.22, -0.28, 0.06, 0, 0.18); kit.ball(gale, '#c3cfd6', 0.08, 0.32, -0.04, 0.02, 0.07, 0.07); for (const s of [0.07, 0.26]) kit.ball(gale, '#33405a', 0.025, 0.12 + s * 0.4, 0.09, 0.24 - s * 0.2)
    const flock = [['#8c3a34', 'x'], ['#2f4a6e', ''], ['#5b7a4a', 'x'], ['#e9b23b', ''], ['#6b4a7a', 'x']].map(([c, s]) => doll(kit, kirk, c, { skirt: s ? '#2f2c3e' : undefined }))
    const way = new T.CatmullRomCurve3([V(0.25, 0, 1.45), V(0.75, 0, 1.05), V(1.02, 0, 0.5), V(0.86, 0, 0.12), V(0.55, 0, 0)]) // up from the fjord, round the corner, and in
    act('rodven', kirk, {
      seconds: 10,
      cues: [[0.6, () => sound.hiss({ from: 350, to: 1300, dur: 1.4, vol: 0.2 })], [1.3, () => sound.glide(120, 85, { dur: 0.7, type: 'sawtooth', vol: 0.07 })], [2.6, () => sound.hiss({ from: 350, to: 1500, dur: 1.5, vol: 0.22 })], [3.3, () => sound.glide(125, 80, { dur: 0.8, type: 'sawtooth', vol: 0.07 })], [4.6, () => sound.note(43, { voice: 'wood', vol: 0.25 })], ...[5.2, 6, 6.8, 7.6].map((s): Cue => [s, () => { sound.note(67, { voice: 'bell', dur: 1.4, vol: 0.12 }); sound.note(74, { voice: 'bell', dur: 1.2, vol: 0.06 }) }])],
      play(t) {
        // The wind huffs and puffs. The poles say no. Then somebody rings the bell, and the once-a-year crowd comes.
        const huff = hop(t, 0.7, 2.2) + 1.15 * hop(t, 2.7, 4.4); body.rotation.x = 0; body.rotation.z = -0.11 * huff + 0.05 * boing(t, 4.4, 15, 4); body.position.y = 0.03 * huff
        show(gale, t > 0 ? hold(t, 0.1, 0.6, 4.5, 5) : 0, 1 + 0.18 * huff); puffs.forEach((p, i) => { const k = ((t * 1.7 + i / 3) % 1); show(p, huff > 0.05 ? 1 - k : 0); p.position.set(0.45 + k * 1.1, -0.04 + 0.12 * (i - 1), 0.1) })
        door.rotation.y = -1.8 * hold(t, 5, 5.5, 8.6, 9.2)
        flock.forEach((f, i) => { const s = 4.9 + i * 0.42, k = part(t, s, s + 2.5); f.visible = t > s - 0.1 && k < 1; f.scale.setScalar(0.85 * Math.max(0.01, ramp(t, s - 0.1, s + 0.2)) * (1 - 0.6 * ramp(k, 0.85, 1))); way.getPointAt(k, f.position); const o = kirk.localToWorld(f.position.clone()), d = way.getTangentAt(k); f.position.y = Math.min(0, (height(o.x, o.z) - kirk.position.y) / 0.92) + 0.04 * Math.abs(Math.sin(t * 9 + i)); face(f, d.x, d.z) })
      },
      focus: 0.13, look: [-0.1, 0.75, 0], photo: 3.5,
    })

    // ---------- skis to the sea ----------
    const snowAt = (k: number, v: number, over = 0.035) => V(SX + DX * k * LONG + DZ * v, slide(k) + over, SZ + DZ * k * LONG - DX * v)
    { // the snowfield: soft facets, smooth where the skis go, and a wavy edge that dips into the ground
      const nk = 30, nv = 12, wave = (k: number, side: number) => 0.98 + 0.13 * Math.sin(k * 17 + side * 2) + 0.09 * Math.sin(k * 41 + side)
      const spots = Array.from({ length: (nk + 1) * (nv + 1) }, (_, n) => { const i = Math.floor(n / (nv + 1)), j = n % (nv + 1), k = lerp(-0.02, 0.93, i / nk) + (i === nk ? 0.035 * dice(j, 5) : (dice(i, j) - 0.5) * 0.012), e = (j / nv) * 2 - 1, rim = Math.abs(e) > 0.99 || i === nk, v = e * half(k) * wave(k, Math.sign(e)), p = snowAt(k, v, 0.03 + (Math.abs(v) > 0.52 && !rim ? 0.05 * dice(j, i) : 0)); if (rim) p.y = Math.min(p.y, height(p.x, p.z)) - 0.05; return p })
      const pos: number[] = [], col: number[] = [], c = new T.Color(); for (let i = 0; i < nk; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, w = q + nv + 1; [[q, w, q + 1], [q + 1, w, w + 1]].forEach((f, h) => { c.set(['#f8fbfd', '#f1f6fa', '#e8f0f6'][Math.floor(dice(i * 2 + h, j) * 2.99)]); for (const n of f) { pos.push(...spots[n].toArray()); col.push(c.r, c.g, c.b) } }) }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
      for (const [k, v, size] of [[0.2, -1, 0.17], [0.27, 1.05, 0.13], [0.44, 1, 0.2], [0.5, -1.02, 0.14], [0.66, -0.98, 0.2], [0.7, 1.04, 0.15], [0.86, 0.98, 0.12]]) { const p = snowAt(k, v * half(k), -0.06); kit.cone(root, '#7f868c', size, size * 1.7, p.x, p.y, p.z, 5).rotation.y = k * 9; kit.cone(root, '#969b98', size * 0.7, size, p.x + 0.12 * v, p.y, p.z + 0.1, 5) }
      const back = snowAt(-0.07, 0, -0.55); kit.cone(root, '#8b9296', 0.42, 0.72, back.x - 0.12, back.y, back.z - 0.1, 6); kit.cone(root, '#7f868c', 0.36, 0.5, back.x + 0.28, back.y, back.z, 5)
    }
    const alps = kit.live(root), foot = snowAt(1, 0, 0), cairn = kit.group(alps, SX - 0.17, TOP - 0.02, SZ - 0.06); kit.disk(cairn, '#8d9290', 0.1, 0.12, 0, -0.04, 0, 0.06, 6); kit.disk(cairn, '#a3a7a5', 0.07, 0.1, 0, 0.07, 0, 0.035, 6)
    // Each of them swings from side to side, the middle one the other way, so that the tracks make a plait.
    const PUSH = [1.3, 2, 2.7], RIDE = 4.5, team = [['#e2453a', '#ffffff'], ['#2f8fd0', '#ffd24a'], ['#ffc928', '#c8372d']].map(([c, h]) => skier(kit, alps, c, h))
    const swing = (i: number, k: number) => (i === 1 ? -1 : 1) * Math.sin(k * TAU * 2.5) * 0.31 * ramp(k, 0, 0.22) * (1 - ramp(k, 0.68, 0.88)) + (i === 2 ? 0 : i ? 0.55 : -0.55) * ramp(k, 0.66, 0.86), at2 = (i: number, k: number) => snowAt(k, swing(i, k))
    const END = [0.86, 0.8, 1], gone = (i: number, t: number) => { const q = part(t, PUSH[i], PUSH[i] + RIDE), a = 0.3; return END[i] * (i === 2 ? (q < a ? (q * q) / (2 * a) : q - a / 2) / (1 - a / 2) : q < a ? (q * q) / (2 * a * (1 - a)) : q > 1 - a ? 1 - (1 - q) ** 2 / (2 * a * (1 - a)) : (q - a / 2) / (1 - a)) }
    const marks = team.map((_, i) => {
      const pos: number[] = [], index: number[] = [], n = 150, side = V(0, 0, 0)
      for (let j = 0; j <= n; j++) { const k = (j / n) * END[i], p = at2(i, k); side.subVectors(at2(i, Math.min(1, k + 0.004)), at2(i, Math.max(0, k - 0.004))).setY(0).normalize(); for (const e of [-0.055, -0.025, 0.025, 0.055]) pos.push(p.x - side.z * e, p.y + 0.008, p.z + side.x * e); if (j < n) for (const o of [0, 2]) { const q = j * 4 + o; index.push(q, q + 4, q + 1, q + 1, q + 4, q + 5) } }
      const m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(index), new T.MeshBasicMaterial({ color: '#9dbdd6', side: T.DoubleSide, transparent: true })); m.userData.keep = m.userData.live = m.userData.ghost = true; m.visible = false; alps.add(m); return { m, n }
    })
    const fx = V(0, 0, 0), fy = V(0, 0, 0), fz = V(0, 0, 0), pitchOf = new T.Matrix4(), eye = kit.live(alps), SPLASH = PUSH[2] + RIDE + 0.9, swim = foot.clone().add(V(DX * 0.85, -0.1, DZ * 0.85))
    act('alps', alps, {
      seconds: 11.5,
      cues: [[0.4, () => sound.tune('67:.5 67:.5 72:1', { bpm: 220, voice: 'wood', vol: 0.14 })], ...PUSH.map((s): Cue => [s, () => sound.glide(320, 620, { dur: 0.25, vol: 0.07 })]), ...Array.from({ length: 8 }, (_, i): Cue => [2.2 + i * 0.48, () => sound.hiss({ from: i % 2 ? 2300 : 1900, to: 1100, dur: 0.4, vol: 0.1 })]),
        ...[0, 1].map((i): Cue => [PUSH[i] + RIDE - 0.75, () => sound.hiss({ from: 2600, to: 500, dur: 0.6, vol: 0.18 })]), [PUSH[2] + RIDE - 0.05, () => sound.glide(500, 1100, { dur: 0.6, vol: 0.09 })], [SPLASH, () => splash(swim.clone().setY(0.05), 70)], [9.1, () => sound.tune('60:.5 63:.5 60:.5 67:1.5', { bpm: 230, voice: 'brass', vol: 0.08 })]],
      play(t, dt) {
        // Three friends, one long plait in the snow. Two of them brake.
        team.forEach(({ g, body, arms }, i) => {
          const s = PUSH[i], k = gone(i, t), moving = t > s && t < s + RIDE, wait = 1 - ramp(t, s, s + 0.5), p = at2(i, k), air = i === 2 ? part(t, s + RIDE, SPLASH) : 0, wet = i === 2 && t > SPLASH
          fx.subVectors(at2(i, Math.min(1, k + 0.012)), at2(i, Math.max(0, k - 0.012))).normalize()
          // Edges: the harder the bend, the more it leans in.
          const go = ramp(t, s, s + 0.45) * (1 - (i === 2 ? ramp(t, s + RIDE, s + RIDE + 0.35) : ramp(t, s + RIDE - 0.5, s + RIDE))), bend = (swing(i, k + 0.03) + swing(i, k - 0.03) - 2 * swing(i, k)) * 7 * go, brake = i < 2 ? ramp(t, s + RIDE - 0.85, s + RIDE - 0.2) : 0
          fy.set(0, 1, 0).addScaledVector(fx, -fx.y).normalize(); fz.crossVectors(fx, fy); g.position.copy(p); if (wait > 0) g.position.addScaledVector(fz, (i - 1) * 0.27 * wait).setY(p.y - 0.12 * wait * Math.abs(i - 1))
          g.quaternion.setFromRotationMatrix(pitchOf.makeBasis(fx, fy, fz)); g.rotateY((i ? -1 : 1) * 1.35 * brake); g.rotateX(-Math.max(-0.5, Math.min(0.5, bend)) * (1 - brake) + (i ? 1 : -1) * 0.3 * hold(brake, 0.2, 0.6, 0.9, 1))
          body.rotation.z = -0.3 * go * (1 - brake) - 0.12 * wait * Math.sin(t * 5 + i) * 0.3; body.position.y = 0.03 - 0.02 * go * Math.sin(k * TAU * 2.5) ** 2
          const joy = t > SPLASH + 0.4 && i < 2 ? hold(t, SPLASH + 0.4, SPLASH + 0.7, 10.4, 10.7) : 0; arms.forEach((a, n) => { a.rotation.x = -0.3 - 0.45 * go + 0.35 * go * Math.sin(k * TAU * 2.5 + n * Math.PI) - 2 * joy - 0.5 * Math.sin(Math.PI * part(t, s - 0.35, s + 0.1)) }); g.position.y += 0.07 * joy * Math.abs(Math.sin(t * 8 + i))
          if (air > 0) { g.position.lerpVectors(foot, swim, air); g.position.y += 2.1 * air * (1 - air) + 0.05 * (1 - air); g.rotateZ(-TAU * smoothTurn(air)); arms.forEach((a, n) => (a.rotation.z = (n ? 1 : -1) * 1.6 * Math.sin(Math.PI * air))) } else arms.forEach((a) => (a.rotation.z = 0))
          if (wet) { const up = ramp(t, SPLASH + 0.35, SPLASH + 0.9); g.position.copy(swim).setY(lerp(-0.6, -0.25, up) + 0.025 * Math.sin(t * 4)); g.rotation.set(0, -0.9, 0); arms.forEach((a, n) => { a.rotation.x = 0; a.rotation.z = (n ? 1 : -1) * (2.1 + 0.4 * Math.sin(t * 9)) * up }) }
          show(g, hold(t, 0.05 + i * 0.12, 0.35 + i * 0.12, 10.7, 11.2), 0.92)
          if (dt && moving && k > 0.03 && k < 0.99 && Math.random() < (brake > 0.05 ? 0.9 : 0.35)) sparks.burst(p, { n: brake > 0.05 ? 3 : 1, colors: ['#ffffff', '#e6f2f9'], up: brake > 0.05 ? 1 : 0.5, speed: 0.4, size: 0.035, life: 0.5 })
          const { m, n } = marks[i]; m.visible = k > 0.005 && t > s; m.geometry.setDrawRange(0, Math.floor((k / END[i]) * n) * 12); (m.material as T.MeshBasicMaterial).opacity = 1 - ramp(t, 10.4, 11.3)
        })
        const w = ramp(t, 1.6, 7.2); eye.position.copy(snowAt(lerp(0.12, 0.93, w), 0, 0.2)).lerp(swim, 0.2 * ramp(t, 6.6, 8.2))
      },
      focus: 0.1, look: eye, photo: 4.6, walk: [[0, 10, 24, 1], [1.8, 10, 24, 1], [7.4, 16, 30, 0.95]],
    })

    // ---------- Vinnufossen ----------
    const vinnu = spot(62.6605, 8.67), high = vinnu.clone(); for (let a = 0; a < 48; a++) for (let d = 0.3; d < 1.5; d += 0.1) { const x = vinnu.x + Math.cos((a / 48) * TAU) * d, z = vinnu.z + Math.sin((a / 48) * TAU) * d; if (height(x, z) - 0.25 * d > high.y) high.set(x, height(x, z) - 0.25 * d, z) }
    const fall = kit.live(root), silver = kit.lit('#f2fafd'), low = high.clone(); for (let a = 0; a <= 24; a++) for (let d = 0.6; d < 1.7; d += 0.1) { const x = high.x + Math.cos((a / 24) * Math.PI) * d, z = high.z + Math.sin((a / 24) * Math.PI) * d; if (height(x, z) + 0.35 * d < low.y) low.set(x, height(x, z) + 0.35 * d, z) }
    const stream = (off: number) => Array.from({ length: 11 }, (_, i): [number, number, number] => { const k = i / 10, x = lerp(high.x, low.x, k) + off * k + 0.03 * Math.sin(i * 2), z = lerp(high.z, low.z, k); return [x, Math.max(0.05, height(x, z)) + 0.05, z] })
    kit.tube(fall, silver, stream(0), 0.055); kit.tube(fall, kit.lit('#cfeaf4'), stream(0.13), 0.035); kit.tube(fall, kit.lit('#cfeaf4'), stream(-0.11), 0.03)
    trail(kit, root, '#6cc4dd', [[low.x, low.z], [-14.8, -13.45], [-14.88, -13.1], [-14.78, -12.75], [-14.64, -12.55], [-14.56, -12.36]], 0.1, height, 0.03) // and on through the valley to the fjord
    const paris = kit.live(fall, PARIS.x + 0.18, PARIS.y - 0.02, PARIS.z + 0.08), towers = [0, 1, 2].map(() => eiffel(kit, paris)), tourist = doll(kit, paris, '#e9b23b', { hair: '#2b2024', trousers: '#22242e' }), beret = kit.disk(tourist, '#c8372d', 0.1, 0.035, 0.02, 0.53, 0); beret.rotation.z = -0.15; tourist.position.set(-0.2, 0, 0.3)
    const TALL = 0.8
    act('vinnu', fall, {
      seconds: 9,
      cues: [[0.2, () => sound.hiss({ from: 1800, to: 900, dur: 2.4, vol: 0.13 })], ...[1.6, 2.7, 3.8].map((s, i): Cue => [s, () => { sound.note(48 + i * 7, { voice: 'wood', vol: 0.22 }); sound.tune(['67:.5 72:.5', '71:.5 76:.5', '74:.5 79:.5'][i], { bpm: 260, voice: 'brass', vol: 0.07 }) }]), [5.2, () => sound.tune('72:.6 76:.3 79:.6 84:1.5', { bpm: 200, voice: 'organ', vol: 0.06 })], [8.1, () => sound.glide(500, 160, { dur: 0.5, vol: 0.08 })]],
      play(t, dt) {
        towers.forEach((g, i) => { const s = 1.4 + i * 1.1, k = part(t, s, s + 0.35), size = i === 2 ? 0.55 : 1; g.visible = t > s && t < 8.5; g.position.y = i * TALL * 0.97 + 1.5 * (1 - k) ** 2; g.scale.set(TALL * (1 - 0.0 * i), TALL * size, TALL).multiplyScalar(1 - 0.99 * ramp(t, 8 + (2 - i) * 0.1, 8.4 + (2 - i) * 0.05)); g.rotation.z = 0.05 * boing(t, 3.8, 9, 1.2) * (i + 1) })
        show(tourist, hold(t, 0.6, 1, 8.2, 8.6), 0.95); tourist.rotation.x = -0.35 * ramp(t, 1.6, 4.4) * (1 - ramp(t, 8, 8.4)); tourist.position.y = t > 5 && t < 7.8 ? 0.08 * Math.abs(Math.sin(t * 7)) : 0
        if (dt && t > 0) sparks.burst(low.clone().setY(Math.max(0.05, height(low.x, low.z)) + 0.1), { n: 2, colors: ['#ffffff', '#dff4fb'], up: 0.7, speed: 0.5, gravity: 0.2, size: 0.06, life: 0.9 })
      },
      focus: 0.19, look: [low.x, height(low.x, low.z) + 1.1, low.z], photo: 5.6,
    })

    // ---------- Runde ----------
    const rundeAt = spot(62.405, 5.6), cliff = kit.live(root, rundeAt.x, 0, rundeAt.z), rock = kit.hill(cliff, -0.35, -0.35, 1.75, 1.75, { colors: ['#7f8a80', '#8d9492', '#84ad60', '#79a657'], peak: 1, rough: 0.3, seed: 5 }); cliff.scale.setScalar(0.74)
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
    const diver = doll(kit, cliff, '#22242e', { hair: '#22242e', trousers: '#22242e' }), chest = kit.live(diver, 0, 0.1, 0.27); kit.box(diver, '#bfe4f2', 0.14, 0.06, 0.05, 0, 0.42, 0.07); kit.rod(diver, '#e2703a', [0.1, 0.4, 0.03], [0.11, 0.6, 0], 0.016); for (const s of [-1, 1]) limb(kit, diver, '#22242e', s).rotation.x = -1.35; kit.box(chest, '#7a4f35', 0.34, 0.16, 0.2, 0, 0, 0); kit.box(chest, '#e2b04a', 0.05, 0.17, 0.21, 0, 0, 0); for (let i = 0; i < 7; i++) kit.ball(chest, '#f6c53a', 0.05, -0.12 + i * 0.04, 0.17, 0.05 * Math.sin(i * 3), 0.03)
    const wreck = kit.live(cliff, 1.7, 0, 0.75); kit.rod(wreck, '#6b4a35', [0, -0.2, 0], [0.22, 0.75, 0], 0.035); kit.rod(wreck, '#6b4a35', [0, 0.5, -0.25], [0.24, 0.48, 0.25], 0.022); kit.cut(wreck, '#cfc6b0', [[-0.02, 0], [0.22, 0.05], [0.18, 0.3], [0.02, 0.32]], 0.012, 0.12, 0.15, 0.05).rotation.y = 0.5
    const arc = (t: number, a: number, b: number, from: T.Vector3, to: T.Vector3, up: number) => { const k = part(t, a, b), v = from.clone().lerp(to, k); v.y += up * 4 * k * (1 - k); return v }
    secret('puffin', cliff, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(200, 130, { dur: 0.35, type: 'sawtooth', vol: 0.06 })], ...[1.2, 4.6].map((s): Cue => [s, () => splash(cliff.localToWorld(dip.clone()))]), [3, () => sound.tune('67:.5 72', { bpm: 230, voice: 'wood' })], [6.5, () => { sound.tune('84:.5 88:.5 91:.5 96:2', { bpm: 280, voice: 'glass', vol: 0.12 }); sparks.burst(hero.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.5, 0)), { n: 10, colors: ['#ffe27a'], up: 1 }) }], [7.1, () => splash(cliff.localToWorld(dip.clone()), 30)], [7.7, () => { sound.tune('72:.3 76:.3 79:.3 84:.3 88:.3 91', { bpm: 260, vol: 0.09 }); sparks.burst(cliff.localToWorld(dip.clone().setY(0.6)), { n: 60, colors: ['#f6c53a', '#ffe27a', '#dfe3e8'], up: 2.6, speed: 1.1, life: 1.6, size: 0.06 }) }]],
      play(t) {
        const trip = (a: number) => { if (t < a) return false; if (t < a + 0.8) { hero.position.copy(arc(t, a, a + 0.8, perch, dip, 0.7)); hero.rotation.z = lerp(0.4, -1.4, part(t, a, a + 0.8)) } else if (t < a + 1.7) hero.position.copy(dip).setY(-1.2); else { hero.position.copy(arc(t, a + 1.7, a + 2.5, dip, perch, 0.6)); hero.rotation.z = 0.5 * (1 - part(t, a + 1.7, a + 2.5)) } return true }
        hero.position.copy(perch); hero.rotation.z = 0; if (!trip(3.8)) trip(0.4)
        const air = hold(t, 0.35, 0.5, 2.8, 3) * (t < 1.2 || t > 2.05 ? 1 : 0) + hold(t, 3.75, 3.9, 6.2, 6.4) * (t < 4.6 || t > 5.45 ? 1 : 0); hero.spread(air, t)
        sprats.visible = t > 2 && t < 3.7; coin.visible = t > 5.4 && t < 9; coin.scale.setScalar(1 + 0.5 * ramp(t, 6.2, 6.6))
        crowd.forEach((c, i) => { c.position.y = rock(c.position.x, c.position.z) - 0.01 + (t > 6.4 && t < 8.8 ? 0.14 * Math.abs(Math.sin(t * 9 + i)) : 0); c.spread(t > 6.4 && t < 8.8 ? 0.7 : 0, t) })
        show(diver, t > 7 ? 1 - ramp(t, 9, 9.3) : 0, 1.55); diver.position.copy(dip).setY(lerp(-0.8, -0.3, ramp(t, 7, 7.4))); diver.rotation.y = 0.2; chest.position.y = 0.02 + 0.16 * ramp(t, 7.3, 7.7)
      },
      idle(t) { crowd.forEach((c, i) => (c.rotation.z = 0.07 * Math.sin(t * 1.4 + i * 1.7))); hero.rotation.z = 0.08 * Math.sin(t * 2); hero.spread(Math.sin(t * 0.7) > 0.8 ? 0.5 : 0, t) },
      focus: 0.13, look: [0.6, 1.3, 0.5], photo: 6.6,
    })

    // ---------- the X-BOW ----------
    const yardAt = spot(62.47, 5.76), yard = kit.live(root, yardAt.x - 0.6, 0, yardAt.z), ship = kit.live(yard), hull = '#c8372d'; yard.scale.setScalar(0.72)
    kit.area(ship, '#2c3a4c', [[-1.15, -0.26], [0.6, -0.26], [1.15, 0], [0.6, 0.26], [-1.15, 0.26]], { h: 0.2, soft: false, y: -0.1 })
    // The bow leans back instead of forward.
    const nose = kit.cut(ship, hull, [[0.1, 0.1], [1.15, 0.1], [1.02, 0.4], [0.62, 0.86], [0.1, 0.86]], 0.5); { const p = nose.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) * (x > 1 ? 0.12 : x > 0.6 ? 0.8 : 1)) } nose.geometry.computeVertexNormals() }
    kit.box(ship, hull, 1.25, 0.16, 0.5, -0.52, 0.1, 0); kit.box(ship, '#7a8a72', 1.1, 0.02, 0.42, -0.55, 0.26, 0); kit.box(ship, '#f7f8f8', 0.5, 0.3, 0.46, 0.33, 0.84, 0); kit.box(ship, kit.window, 0.52, 0.12, 0.48, 0.33, 0.96, 0); kit.rod(ship, '#f7f8f8', [0.3, 1.1, 0], [0.3, 1.45, 0], 0.02); kit.box(ship, '#e2b04a', 0.12, 0.42, 0.1, -0.12, 0.27, -0.16); kit.rod(ship, '#e2b04a', [-0.12, 0.68, -0.16], [-0.95, 0.95, -0.16], 0.03)
    const chair0 = kit.live(ship, -0.55, 0.28, 0.02), captain = kit.person(chair0, 0, -0.03, 0, { coat: '#23356b', hair: '#e8e4dc', trousers: '#2f3f6e', size: 1.15 }), mug = kit.live(chair0, 0.27, 0.27, 0.08)
    kit.box(chair0, '#8a5a34', 0.34, 0.12, 0.3); kit.box(chair0, '#8a5a34', 0.34, 0.4, 0.06, 0, 0, -0.14); kit.box(chair0, '#6b4a35', 0.14, 0.27, 0.14, 0.27, 0, 0.08); captain.legL.rotation.x = captain.legR.rotation.x = -1.45; kit.disk(captain.head, '#23356b', 0.1, 0.02, 0, 0.105, 0.015); kit.disk(captain.head, '#ffffff', 0.09, 0.055, 0, 0.12, 0, 0.1); kit.disk(mug, '#ffffff', 0.05, 0.09); kit.disk(mug, '#4a2c1c', 0.04, 0.01, 0, 0.085)
    const dory = kit.boat(yard, 0, 0, { len: 0.95, color: '#f4f1ea' }), mate = doll(kit, dory, '#e9b23b', { hat: '#e9b23b' }); mate.position.set(0.18, 0.12, 0); mate.scale.setScalar(1.2); mate.rotation.y = 0.4; const cup = kit.live(yard); kit.disk(cup, '#ffffff', 0.05, 0.1)
    const waves = [0, 1, 2].map(() => { const w = kit.live(yard); swell(kit, w, 1.15, 0.95, 1.25); return w }), crest = (t: number, i: number) => lerp(3.3, -3.6, part(t, 1.2 + i * 1.7, 3.6 + i * 1.7))
    secret('xbow', yard, {
      seconds: 9.5,
      cues: [[0.2, () => { sound.note(41, { dur: 0.9, voice: 'brass', vol: 0.14 }); sound.hiss({ from: 300, to: 700, dur: 2, vol: 0.12 }) }], ...[0, 1, 2].map((i): Cue => [1.85 + i * 1.7, () => { sound.hiss({ from: 900, to: 250, dur: 0.8, vol: 0.2 }); sparks.burst(yard.localToWorld(V(1.25, 0.4, 0)), { n: 20, colors: ['#ffffff', '#a9ddec'], up: 1.5, speed: 0.6 }) }]), [2.55, () => sound.glide(700, 250, { dur: 0.5, vol: 0.09 })], [7.6, () => sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 170, voice: 'organ', vol: 0.08 })]],
      play(t) {
        waves.forEach((w, i) => { const x = crest(t, i); show(w, t > 0 ? hold(x, -3.5, -2.8, 1.8, 2.5) : 0); w.position.set(x, -0.12, 1.02) })
        // Ordinary boat: up, down, and there goes the coffee.
        dory.visible = t > 0.1; const rough = t > 1.2 && t < 7.4 ? 1 : 0, near = waves.map((_, i) => crest(t, i) + 0.1), bump = Math.max(...near.map((d) => Math.exp(-d * d * 1.8))) * rough, tip = near.reduce((s, d) => s + d * Math.exp(-d * d * 1.6), 0) * rough
        dory.position.set(-0.1, 0.62 * bump, 1.25); dory.rotation.z = 1.5 * tip; dory.scale.setScalar(Math.max(0.01, ramp(t, 0.1, 0.5) * (1 - ramp(t, 8.9, 9.4))))
        const f = part(t, 2.4, 3.5); cup.visible = t > 2.4 && t < 3.5; cup.position.set(lerp(0.1, -0.7, f), 0.9 + 2.6 * f * (1 - f) - 0.9 * f, 1.35); cup.rotation.z = f * 9
        ship.position.x = 0.1 * hold(t, 1, 3, 6.5, 8); ship.rotation.z = 0.02 * Math.sin(t * 2) * hold(t, 1, 2, 6, 7)
        const sip = hold(t, 7.6, 8.1, 8.8, 9.2); mug.position.set(lerp(0.27, 0.05, sip), 0.27 + 0.13 * sip + 0.06 * hop(sip, 0, 1), lerp(0.08, 0.15, sip)); captain.armR.rotation.x = -2.1 * sip; captain.armR.rotation.z = -0.35 * sip; captain.head.rotation.x = -0.15 * sip
      },
      idle(t) { ship.position.y = 0.015 * Math.sin(t * 1.1) },
      focus: 0.13, look: [0, 0.6, 0.5], photo: 2.3,
    })

    // ---------- please sit down ----------
    const chairAt = spot(62.393, 6.57), lounge = kit.live(root, chairAt.x, 0.02 + Math.max(...[[0, 0], [0.45, 0.3], [-0.45, 0.3], [0.4, -0.4], [-0.4, -0.4]].map(([a, b]) => height(chairAt.x + a, chairAt.z + b))), chairAt.z); lounge.scale.setScalar(0.95)
    kit.disk(lounge, '#97c46d', 0.95, 0.3, 0, -0.3, 0.2, 0.85); kit.disk(lounge, '#d8573c', 0.72, 0.02, 0, 0, 0.2, 0.72, 28); kit.disk(lounge, '#f4efe2', 0.58, 0.025, 0, 0, 0.2, 0.58, 28); kit.disk(lounge, '#2f4a6e', 0.46, 0.03, 0, 0, 0.2, 0.46, 28)
    kit.rod(lounge, '#33394a', [0.62, 0, -0.1], [0.62, 0.95, -0.1], 0.018); kit.cone(lounge, kit.glow('#ffd58a', '#ffe9b8'), 0.19, 0.2, 0.62, 0.86, -0.1, 14); kit.halo(lounge, '#ffc766', 1.3, 0.62, 0.9, 0, { strength: 0.5 })
    const lazy = recliner(kit, lounge); lazy.g.rotation.y = 0.25; lazy.foot.position.set(0.15, 0, 0.62)
    const sitter = kit.person(lounge, 0, 0, 0, { coat: '#2f7fc0', trousers: '#5a4a3a', hair: '#8c5a34' }), sheep = kit.live(lounge), coils = Array.from({ length: 7 }, () => { const c = kit.live(lounge); kit.tube(c, '#c3ccd3', Array.from({ length: 22 }, (_, k): [number, number, number] => [Math.cos(k * 1.25) * 0.07, k * 0.011, Math.sin(k * 1.25) * 0.07]), 0.012); return c }), zs = [0, 1, 2].map((i) => { const z = kit.live(lounge); kit.cut(z, '#ffffff', [[-0.07, 0], [0.07, 0], [0.07, 0.03], [-0.02, 0.03], [0.07, 0.12], [0.07, 0.15], [-0.07, 0.15], [-0.07, 0.12], [0.02, 0.12], [-0.07, 0.03]], 0.02); return Object.assign(z, { n: i }) })
    kit.ball(sheep, '#f4f1ea', 0.2, 0, 0.27, 0, 0.16, 0.14); kit.ball(sheep, '#3a3230', 0.075, 0.2, 0.36, 0, 0.07, 0.055); for (const s of [-1, 1]) { kit.ball(sheep, '#3a3230', 0.035, 0.16, 0.4, s * 0.07, 0.015, 0.03); for (const u of [-0.1, 0.1]) kit.rod(sheep, '#3a3230', [u, 0.16, s * 0.06], [u, 0, s * 0.06], 0.018) }
    secret('chair', lounge, {
      seconds: 10.5,
      cues: [...Array.from({ length: 7 }, (_, i): Cue => [0.4 + i * 0.17, () => sound.glide(260 + i * 60, 620 + i * 60, { dur: 0.16, vol: 0.09, type: 'triangle' })]), [3.1, () => sound.glide(240, 90, { dur: 0.35, vol: 0.12 })], [4.2, () => sound.glide(200, 110, { dur: 0.9, type: 'triangle', vol: 0.09 })], ...[5.4, 6.6].map((s): Cue => [s, () => { sound.glide(70, 100, { dur: 0.6, type: 'sawtooth', vol: 0.05 }); sound.glide(100, 60, { dur: 0.5, type: 'sawtooth', vol: 0.04, delay: 0.6 }) }]), [7.6, () => { sound.glide(420, 330, { dur: 0.4, type: 'sawtooth', vol: 0.06 }) }], [8.6, () => sound.glide(420, 300, { dur: 0.7, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        // The springs jump in, somebody sits down, and is gone in two seconds. A sheep has been waiting for its turn.
        coils.forEach((c, i) => { const s = 0.2 + i * 0.17, k = part(t, s, s + 0.75), a = i * 0.9; c.visible = k > 0 && k < 1; c.position.set(Math.cos(a) * 0.95 * (1 - k), 0.05 + 0.25 * k + 0.75 * 4 * k * (1 - k), 0.2 + Math.sin(a) * 0.75 * (1 - k)); c.scale.set(1.2, 1.2 + 0.5 * Math.sin(t * 26 + i), 1.2) })
        const lean = ramp(t, 4, 5.1) * (1 - 0.75 * hold(t, 6.7, 7.1, 8.2, 8.7)) * (1 - ramp(t, 9.5, 10.1)), sit = part(t, 2.7, 3.15) * (1 - part(t, 7, 7.4))
        lazy.seat.position.y = 0.2 - 0.03 * boing(t, 3.15, 16, 4); lazy.back.rotation.x = -0.72 * lean; lazy.g.rotation.y = 0.25 + 0.05 * Math.sin(t * 1.7) * lean
        const p = sitter, off = part(t, 7.4, 8.5); p.g.visible = t > 1 && t < 8.7; p.g.scale.setScalar(1.1 * Math.max(0.01, hold(t, 1, 1.3, 8.35, 8.7))); p.g.rotation.set(-0.62 * lean, 0.25, 0, 'YXZ')
        const from = V(0.8, 0.03, 0.62), front = V(0.43, 0.03, 0.34), seat = V(0.02, 0.27, 0.02), w = part(t, 1.5, 2.7); p.g.position.lerpVectors(from, front, off > 0 ? 1 - off : w).lerp(seat, sit); p.g.position.y += 0.35 * hop(sit, 0, 1); if (off > 0) p.g.rotation.set(0, lerp(0.25, 1.1, ramp(off, 0, 0.2)), 0, 'YXZ'); else if (sit < 0.2) p.g.rotation.y = lerp(-1.9, 0.25, ramp(t, 2.3, 2.7))
        p.walk(t * 9, (w > 0 && w < 1) || (off > 0 && off < 1) ? 0.7 : 0); if (sit > 0) { p.legL.rotation.x = p.legR.rotation.x = -1.4 * sit; p.armL.rotation.x = p.armR.rotation.x = -0.6 * sit } p.head.rotation.x = 0.25 * lean
        zs.forEach((z) => { const k = ((t - 5.2) / 1.5 + z.n / 3) % 1; show(z, t > 5.2 && t < 7.3 && k > 0 ? Math.sin(Math.PI * k) : 0, 1.3); z.position.set(0.12 + 0.35 * k, 0.95 + 0.7 * k, 0) })
        show(sheep, hold(t, 5.6, 6, 9.6, 10.1), 1.05); const jump = part(t, 7.7, 8.3); sheep.position.lerpVectors(V(-0.75, 0.03, 0.55), V(0.02, 0.36, 0.02), jump); sheep.position.y += 0.45 * hop(jump, 0, 1); sheep.rotation.set(0, lerp(0.3, -1.1, jump), 0.4 * hold(t, 8.3, 8.7, 9.6, 10), 'YXZ')
      },
      idle(t) { lazy.back.rotation.x = -0.1 * Math.max(0, Math.sin(t * 0.9)) },
      focus: 0.11, look: [0, 0.55, 0.2], photo: 6.2,
    })

    // ---------- the man who collected words ----------
    const fieldAt = spot(62.2011, 6.1239), field = kit.live(root, fieldAt.x, 0.02 + Math.max(...[[0, 0], [0.6, 0], [-0.6, 0], [0, 0.4], [-0.9, 0.25], [-0.6, 0.35], [0.7, 0.3], [0.9, 0], [-0.4, -0.3], [0.5, -0.35]].map(([a, b]) => height(fieldAt.x + a, fieldAt.z + b))), fieldAt.z)
    kit.area(field, '#a9cc74', [[-1.05, -0.2], [-0.3, -0.5], [0.7, -0.45], [1.1, 0.05], [0.5, 0.5], [-0.7, 0.45]], { y: -0.5, h: 0.5 }); for (let i = 0; i < 5; i++) kit.cone(field, '#e2c15a', 0.07, 0.2, -0.75 + i * 0.38, 0, -0.32, 7)
    const ivar = kit.person(field, -0.6, 0, 0.1, { coat: '#3b3f4a', trousers: '#4b4238', hair: '#5a4030', size: 1 }), pack = kit.live(ivar.g, 0, 0.18, -0.12), book = kit.live(field); kit.box(pack, '#8a5a34', 0.17, 0.2, 0.1); kit.box(pack, '#a87444', 0.18, 0.06, 0.11, 0, 0.16, 0); kit.disk(ivar.head, '#22242e', 0.13, 0.02, 0, 0.13, 0); kit.disk(ivar.head, '#22242e', 0.085, 0.12, 0, 0.14, 0)
    kit.box(book, '#8c3a34', 0.6, 0.07, 0.44); kit.box(book, '#fffaf0', 0.56, 0.06, 0.4, 0.01, 0.06, 0); const cover = kit.live(book, -0.3, 0.12, 0); kit.box(cover, '#8c3a34', 0.6, 0.03, 0.44, 0.3, 0, 0); const title = kit.sign(cover, 'NYNORSK', 0.11, 0.3, 0.035, 0, { bg: '#8c3a34', ink: '#ffe08a' }); title.rotation.x = -Math.PI / 2
    const locals = [['#c8553d', 'x', 'eg'], ['#5b7a4a', '', 'æ'], ['#e9b23b', 'x', 'i'], ['#8a5a9e', '', 'je']].map(([c, s, word], i) => { const g = doll(kit, field, c, { skirt: s ? '#4a4658' : undefined, scarf: s ? '#f4f1ea' : undefined, hair: ['#e0b04a', '#8c5a34', '#2b2024', '#c8702e'][i] }); g.position.set(-0.3 + i * 0.4, 0, -0.12); g.rotation.y = 0.15 * (1.5 - i); g.scale.setScalar(0.92); return { g, say: speech(kit, field, word) } })
    secret('aasen', field, {
      seconds: 12.4,
      cues: [...[1, 2.2, 3.4, 4.6].map((s, i): Cue => [s, () => { sound.glide([300, 220, 420, 180][i], [360, 250, 470, 240][i], { dur: 0.25, type: 'triangle', vol: 0.12 }) }]), ...[1.8, 3, 4.2, 5.4].map((s): Cue => [s, () => sound.note(84, { voice: 'glass', vol: 0.09, dur: 0.2 })]), [6.6, () => sound.note(40, { voice: 'wood', vol: 0.28 })], [7.4, () => sound.tune('67:.5 69:.5 71:.5 72:.5 76:1.5', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      play(t) {
        // One question, four answers, one book.
        // He stops next to each of them to ask, and strolls home when the book is done.
        const legs = [0, 1, 2, 3].map((i) => part(t, 0.25 + i * 1.2, 0.9 + i * 1.2)), home = part(t, 10.2, 12.2), done = t > 5.7, step = (home > 0 && home < 1) || legs.some((q) => q > 0 && q < 1), asks = legs.reduce((v, q, i) => v + smoothTurn(q) * (i ? 0.4 : 0.08), 0)
        ivar.g.position.set(-0.6 + asks * (1 - home), 0, 0.1 + 0.14 * ramp(t, 0.2, 0.9) * (1 - ramp(home, 0.7, 1))); ivar.walk(t * 9, step ? 0.6 : 0)
        ivar.g.rotation.y = home > 0 ? lerp(lerp(0, -1.5, ramp(home, 0, 0.12)), 0.9, ramp(home, 0.9, 1)) : done ? lerp(2.5, 0, ramp(t, 5.8, 6.3)) : lerp(t < 0.9 ? 0.9 : 2.5, 1.5, legs.reduce((v, q) => v + Math.sin(Math.PI * q), 0)) + (t < 0.9 ? 1.6 * ramp(t, 0.6, 0.9) : 0)
        pack.scale.setScalar(1 + 0.12 * [1.9, 3.1, 4.3, 5.5].filter((s) => t > s && t < 6.6).length)
        locals.forEach(({ g, say }, i) => { const s = 1 + i * 1.2, out = ramp(t, s + 0.55, s + 0.95); show(say, pop(part(t, s, s + 0.3)) * (1 - 0.95 * out), 0.85); if (t > s + 0.95) say.visible = false; say.position.lerpVectors(V(g.position.x, 0.84, -0.05), V(ivar.g.position.x, 0.4, 0.2), out); g.position.y = 0.1 * hop(t, s, s + 0.4) + (t > 7.4 && t < 9.6 ? 0.09 * Math.abs(Math.sin(t * 8 + i)) : 0) })
        const b = pop(part(t, 6.4, 6.9)) * (1 - ramp(t, 9.7, 10.2)); show(book, b, 1); book.position.set(0.15, 0.95 + 0.04 * Math.sin(t * 3), 0.15); book.rotation.x = 0.95; cover.rotation.z = 0.25 * Math.max(0, Math.sin(t * 3)) * hold(t, 7, 7.4, 9, 9.5)
      },
      idle(t) { ivar.head.rotation.y = 0.5 * Math.sin(t * 0.8) },
      focus: 0.12, look: [0.1, 0.55, 0], photo: 3.6,
    })

    // ---------- tea for England ----------
    const plantAt = spot(62.843, 6.945), plant = kit.live(root, plantAt.x, 0.02 + Math.max(...[[0, 0], [0.5, 0.2], [-0.5, 0.2], [0, -0.3]].map(([a, b]) => height(plantAt.x + a, plantAt.z + b))), plantAt.z), PY = plant.position.y
    kit.area(plant, '#c4c0b4', [[-0.75, -0.4], [0.75, -0.4], [0.8, 0.35], [-0.75, 0.35]], { y: -0.2, h: 0.2, soft: false }); for (const [x, z, r, h] of [[-0.5, -0.15, 0.13, 0.3], [-0.2, -0.18, 0.13, 0.3], [0.5, 0.08, 0.16, 0.18]]) { kit.disk(plant, '#eef0ee', r, h, x, 0, z, r, 16); kit.ball(plant, '#dfe3e4', r, x, h, z, r * 0.35) }
    kit.box(plant, '#dfe3e4', 0.36, 0.2, 0.22, 0.12, 0, -0.18); kit.box(plant, '#2f7fc0', 0.37, 0.05, 0.23, 0.12, 0.12, -0.18); kit.rod(plant, '#8d929c', [0.6, 0, -0.25], [0.6, 0.95, -0.25], 0.025); const flame = kit.live(plant, 0.6, 0.95, -0.25); kit.cone(flame, kit.lit('#ffb43a'), 0.05, 0.2, 0, 0, 0, 7)
    const outAt = plantAt.clone(); for (let d = 0; d < 6 && height(outAt.x, outAt.z) > -0.05; d += 0.1) outAt.z += 0.1 // straight out to sea, towards us
    const L = outAt.z - plantAt.z, line = new T.CatmullRomCurve3([V(0, 0.09, 0.1), V(0, 0.09, 0.4), V(0.05, 0.1 - PY + 0.05, L), V(0.25, -PY - 0.07, L + 0.4), V(0.95, -PY - 0.12, L + 0.95)]); kit.mesh(plant, new T.TubeGeometry(line, 40, 0.045, 8), '#e2703a')
    const isleUK = kit.live(plant, 1.35, -PY, L + 1.1), pot = kettle(kit, isleUK), gent = doll(kit, isleUK, '#23212c', { hat: '#17161d', trousers: '#4a4a55', hair: '#8b8794' }), saucer = kit.live(isleUK, 0.7, 0.24, 0.06), burner = kit.live(isleUK, -0.08, 0.16, 0.05); kit.area(isleUK, '#f4f1ea', [[-0.6, -0.4], [0.75, -0.5], [1.08, 0.05], [0.7, 0.5], [-0.5, 0.45]], { h: 0.1 }); kit.area(isleUK, '#7fb860', [[-0.55, -0.35], [0.7, -0.44], [1, 0.05], [0.65, 0.44], [-0.45, 0.4]], { h: 0.16 })
    pot.position.set(-0.08, 0.3, 0.05); pot.scale.setScalar(0.85); for (let i = 0; i < 7; i++) kit.cone(burner, kit.lit('#5aa8ff'), 0.03, 0.12, Math.cos(i * 0.9) * 0.15, 0, Math.sin(i * 0.9) * 0.15, 5); kit.flag(isleUK, -0.45, 0.15, -0.2, { h: 0.7, field: '#ffffff', edge: '#ffffff', cross: '#c8372d' }); gent.position.set(0.76, 0.16, -0.2); gent.rotation.y = -0.15; kit.disk(isleUK, '#8a5a34', 0.13, 0.02, 0.7, 0.22, 0.06); kit.disk(isleUK, '#8a5a34', 0.02, 0.07, 0.7, 0.155, 0.06); const sipper = limb(kit, gent, '#23212c', 1); kit.disk(saucer, '#ffffff', 0.1, 0.015); kit.disk(saucer, '#ffffff', 0.05, 0.08, 0, 0.015, 0, 0.065); kit.disk(saucer, '#a5682e', 0.055, 0.01, 0, 0.09)
    const gas = Array.from({ length: 6 }, () => { const g = kit.live(plant); kit.ball(g, kit.lit('#8fd0ff'), 0.085); return g })
    secret('kettle', plant, {
      seconds: 10.5,
      cues: [[0.2, () => sound.hiss({ from: 500, to: 1500, dur: 0.8, vol: 0.12 })], ...Array.from({ length: 6 }, (_, i): Cue => [0.9 + i * 0.35, () => sound.note(55 + i * 2, { voice: 'glass', vol: 0.09, dur: 0.2 })]), [3.9, () => sound.hiss({ from: 900, to: 1500, dur: 0.5, vol: 0.12 })], [5.4, () => { sound.glide(900, 2100, { dur: 1.3, vol: 0.05 }); sound.hiss({ from: 2500, to: 4500, dur: 1.4, vol: 0.06 }) }], [7.3, () => sound.tune('67:.5 72:.5 76:.5 72:.5 79:1.5', { bpm: 210, voice: 'organ', vol: 0.06 })]],
      play(t, dt) {
        const here = pop(part(t, 1.6, 2.2)) * (1 - ramp(t, 9.7, 10.2)); show(isleUK, here)
        gas.forEach((g, i) => { const k = part(t, 0.8 + i * 0.35, 3.6 + i * 0.35); g.visible = k > 0 && k < 1; line.getPointAt(k, g.position); g.position.y = Math.max(-PY + 0.01, g.position.y + 0.05); g.scale.setScalar(1 + 0.25 * Math.sin(t * 14 + i)) })
        show(burner, hold(t, 3.8, 4.1, 7, 7.3)); burner.scale.y *= 1 + 0.25 * Math.sin(t * 21)
        const boil = hold(t, 5.2, 5.5, 6.7, 7); pot.rotation.z = 0.05 * Math.sin(t * 45) * boil - 0.45 * hold(t, 7.1, 7.4, 7.9, 8.2); pot.position.x = -0.08 + 0.26 * hold(t, 7, 7.4, 7.9, 8.3)
        if (dt && boil > 0.5) sparks.burst(pot.localToWorld(V(0.5, 0.42, 0)), { n: 1, colors: ['#ffffff', '#e8eef2'], up: 0.9, speed: 0.3, gravity: -0.5, size: 0.08, life: 0.9 })
        { const up = hold(t, 8.2, 8.6, 9.2, 9.6); saucer.position.set(0.7 + 0.04 * up, 0.24 + 0.23 * up, 0.06 - 0.1 * up); sipper.rotation.x = -0.5 - 1.3 * up } gent.position.y = 0.16 + 0.05 * hop(t, 8.6, 9)
        flame.scale.set(1, 1 + 0.25 * Math.sin(t * 13), 1)
      },
      idle(t) { flame.scale.set(1, 1 + 0.25 * Math.sin(t * 13) * Math.sin(t * 3.7), 1) },
      focus: 0.15, look: [0.6, 0.35, L * 0.6 + 0.3], photo: 5.9,
    })

    // ---------- the troll church ----------
    const CX = -4.3, CZ = 2.35, mount = kit.live(root, CX, 0.27, CZ), { hall, doors: gates, wide } = trollChurch(kit, mount)
    kit.path(root, '#6cc4dd', [[CX, CZ + 0.72], [CX + 0.05, CZ + 1.05], [CX - 0.02, CZ + 1.4], [CX + 0.05, CZ + 1.75]], 0.15, { y: 0.325 }); kit.disk(root, '#6cc4dd', 0.27, 0.02, CX + 0.07, 0.31, CZ + 1.85, 0.3, 14)
    for (const [a, b, c] of [[-0.24, 1.72, 0.08], [0.36, 1.98, 0.1], [0.3, 1.62, 0.06], [-0.2, 2.06, 0.07]]) kit.ball(root, '#9aa0a2', c, CX + a, 0.32, CZ + b)
    const hole = kit.live(mount, 0, 0, 0.8); kit.ball(hole, '#17141c', 0.2, 0, 0.08, 0.06, 0.3, 0.1); const gleam = kit.live(hole); kit.ball(gleam, kit.lit('#dff4fb'), 0.026, 0.03, 0.2, 0.16)
    const drops = Array.from({ length: 14 }, (_, i) => { const d = kit.live(hall); kit.box(d, i % 3 ? '#ffffff' : kit.lit('#dff4fb'), 0.035, 0.17, 0.03, 0, -0.08, 0); return d }), foam = Array.from({ length: 6 }, (_, i) => { const f = kit.live(hall); kit.ball(f, '#ffffff', 0.05 + 0.02 * (i % 2)); return f })
    const pews: P2[] = [[-0.66, 0.14], [-0.4, -0.12], [0.4, -0.12], [0.66, 0.14]], choir = pews.map(([x, z], i) => { const c = troll(kit, hall, i); c.g.position.set(x, 0.05, z); return c }), leader = troll(kit, hall, 4), baton = limb(kit, leader.g, '#7d8a62', 1, 0.14, '#7d8a62'); kit.rod(baton, '#fff6df', [0.02, -0.15, 0], [0.02, -0.34, 0.05], 0.011); leader.g.position.set(0, 0.05, 0.5)
    const hiker = doll(kit, mount, '#ff7a3c', { hat: '#ffd24a', trousers: '#24304a' }), lampArm = limb(kit, hiker, '#ff7a3c', 1), torch = kit.live(lampArm, 0.02, -0.2, 0); kit.box(torch, '#33394a', 0.05, 0.02, 0.05, 0, 0.03, 0); kit.ball(torch, kit.lit('#fff6c8'), 0.035); kit.halo(torch, '#fff0b0', 0.8, 0, 0, 0.05, { always: true, strength: 0.55 })
    const IN = 1.9, OPEN = 2.2, HUSH = 6.6, AGAIN = 8.5, SHUT = 11.6, SONG = '48:1 55:1 60:1 64:2 62:1 60:2'
    secret('cave', mount, {
      seconds: 13,
      cues: [...[0.4, 0.75, 1.1, 1.45].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 500, dur: 0.14, vol: 0.09 })]), [OPEN - 0.1, () => { sound.glide(70, 45, { dur: 1.3, type: 'sawtooth', vol: 0.12 }); sound.hiss({ from: 300, to: 140, dur: 1.2, vol: 0.18 }) }], [OPEN, () => sparks.burst(mount.localToWorld(V(0, 0.2, 0.9)), { n: 26, colors: ['#8d9290', '#c9ccc8'], up: 0.7, speed: 0.9 })], [OPEN + 0.9, () => sound.hiss({ from: 1500, to: 900, dur: 8.6, vol: 0.06 })],
        [3.4, () => sound.tune(SONG, { bpm: 150, voice: 'organ', vol: 0.12 })], [HUSH, () => { sound.glide(500, 180, { dur: 0.3, vol: 0.1 }) }], [HUSH + 0.8, () => sound.note(90, { voice: 'glass', vol: 0.09, dur: 0.6 })], ...[0, 1].map((i): Cue => [7.9 + i * 0.2, () => sound.note(84, { voice: 'wood', vol: 0.16, dur: 0.08 })]),
        [AGAIN, () => { sound.tune(SONG, { bpm: 150, voice: 'organ', vol: 0.12 }); sound.tune(SONG.replace(/(\d+)(?=:)/g, (n) => `${+n + 12}`), { bpm: 150, voice: 'bell', vol: 0.07 }) }], [SHUT, () => sound.glide(45, 70, { dur: 1, type: 'sawtooth', vol: 0.12 })], [SHUT + 0.95, () => sound.note(36, { voice: 'wood', vol: 0.3, dur: 0.4 })]],
      play(t) {
        // Somebody wades in with a lamp. Then the mountain opens its doors, and it is Sunday in there.
        const open = ramp(t, OPEN, OPEN + 1.2) * (1 - ramp(t, SHUT, SHUT + 1)); gates.forEach((d, i) => (d.rotation.y = (i ? 1 : -1) * open * (1.62 + 0.05 * boing(t, OPEN + 1.2, 11, 4)))); hall.visible = open > 0.001; hole.visible = open < 0.02; mount.position.y = 0.27 + 0.008 * Math.sin(t * 60) * hold(t, OPEN - 0.2, OPEN, OPEN + 0.9, OPEN + 1.2)
        drops.forEach((d, i) => { const k = (t * 1.25 + i / 14) % 1; d.position.set(0.05 * Math.sin(i * 2.4), lerp(1.02, 0.2, k ** 1.5), -0.5 + 0.02 * (i % 3)); d.scale.y = 0.6 + 0.9 * k }); foam.forEach((f, i) => { f.position.set(Math.cos(i * 1.05) * 0.09, 0.13 + 0.03 * Math.abs(Math.sin(t * 9 + i * 2)), -0.42 + Math.sin(i * 1.05) * 0.06); f.scale.setScalar(0.8 + 0.3 * Math.sin(t * 11 + i * 1.7)) })
        const sing = hold(t, 3.4, 3.7, HUSH - 0.1, HUSH) + hold(t, AGAIN, AGAIN + 0.2, SHUT - 0.5, SHUT - 0.2), stare = hold(t, HUSH, HUSH + 0.3, 7.8, 8.2), beat = t * TAU * 1.25
        choir.forEach(({ g, mouth }, i) => { const side = pews[i][0] < 0 ? 1 : -1, to = Math.atan2(0.5 - pews[i][0], 0.66 - pews[i][1]); g.rotation.set(0, lerp(side * 0.35, to, stare), 0.13 * Math.sin(beat / 2) * sing); g.position.y = 0.05 + 0.025 * Math.abs(Math.sin(beat / 2)) * sing + 0.06 * hop(t, HUSH, HUSH + 0.3); mouth.scale.y = 0.25 + sing * (0.75 + 0.45 * Math.sin(beat / 2 + i * 0.6)) + 0.5 * stare })
        leader.g.rotation.y = Math.PI - 2.45 * stare; leader.g.scale.setScalar(0.72); leader.g.position.y = 0.05 + 0.05 * hop(t, HUSH, HUSH + 0.3); leader.mouth.scale.y = 0.3; baton.rotation.x = -2 + 0.55 * Math.sin(beat) * sing - 0.5 * hold(t, 7.6, 7.8, 8, 8.2); baton.rotation.z = 0.5 * Math.cos(beat / 2) * sing
        // The hiker comes out of the side passage while they sing, and there is a place free.
        const walk = part(t, 0.15, IN), sneak = part(t, 5.2, HUSH), join = ramp(t, 8, 8.5), inside = t > 5
        if (!inside) hiker.position.set(lerp(0.42, 0, ramp(walk, 0, 0.6)), 0.04 + 0.025 * Math.abs(Math.sin(t * 9)), lerp(wide + 0.95, 0.72, walk)); else hiker.position.set(lerp(lerp(0.92, 0.52, sneak), 0.4, join), 0.05 + 0.025 * Math.abs(Math.sin(t * 9)) * (sneak < 1 || (join > 0 && join < 1) ? 1 : 0) + 0.03 * Math.abs(Math.sin(beat / 2)) * hold(t, AGAIN, AGAIN + 0.2, SHUT - 0.5, SHUT - 0.2), lerp(lerp(0.5, 0.72, sneak), 0.42, join))
        hiker.rotation.y = !inside ? Math.PI + 0.2 * (1 - walk) : lerp(lerp(-0.8, -1.9, ramp(t, HUSH, HUSH + 0.4)), -0.25, join); lampArm.rotation.x = -1.5 - 1.2 * hold(t, AGAIN, AGAIN + 0.4, SHUT - 0.4, SHUT); show(hiker, t < 5 ? hold(t, 0.02, 0.2, IN - 0.15, IN) : hold(t, 5.1, 5.35, SHUT + 0.4, SHUT + 0.6), 0.95)
      },
      idle(t) { gleam.visible = Math.sin(t * 1.3) > 0.2 },
      focus: 0.075, look: [0, 0.42, 0.35], photo: 9.5, walk: [[0, 6, 26, 1.1], [OPEN, 6, 26, 1.1], [OPEN + 1.6, 0, 19, 0.88]],
    })

    // ---------- on the water ----------
    // The coastal express calls at Ålesund, Molde and Kristiansund, and small ferries tie the roads together.
    const seaway = fairway(seaways.coast, { height: (x, z) => (Math.hypot(x + 12.95, z - 4.1) < 0.8 ? 1 : height(x, z)), size: 2 }) // and clear of the fish on Kristiansund's quay
    waters('coast', { lane: seaway, size: 2, far: 1.4 })
    const express = carries(kit.live(root), 'coast'); kit.area(express, '#22242e', [[-0.6, -0.14], [0.36, -0.14], [0.68, 0], [0.36, 0.14], [-0.6, 0.14]], { h: 0.14, soft: false, y: -0.02 }); kit.box(express, '#c8372d', 1, 0.035, 0.27, -0.08, 0.11, 0); kit.box(express, '#ffffff', 0.84, 0.14, 0.24, -0.1, 0.14, 0); kit.box(express, kit.window, 0.74, 0.04, 0.25, -0.1, 0.19, 0); kit.box(express, '#ffffff', 0.52, 0.1, 0.2, -0.02, 0.28, 0); kit.disk(express, '#c8372d', 0.06, 0.16, -0.16, 0.38, 0)
    const sails = round(express, seaway, { size: 0.85 })
    const ferries = [[0.05, -0.95, 1.4, -2.1], [13.4, -2.7, 15.3, -2.05], [16.3, -1.5, 16.95, 0], [7.9, -10.15, 8.4, -9.4], [-14.05, -1.5, -13.3, -0.65]].map(([a, b, c, d], i) => { const p = V(a, 0, b), q = V(c, 0, d), g = vehicles.carFerry(kit, kit.live(root), 'fjord1', 0.66, 0.02); g.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x); return { g, p, q, i } })
    const smacks = [[62.77, 6.33, 0.5], [62.6, 5.75, 0.5], [63.2, 7.15, 0.7], [63.3, 7.0, 0.6]].map(([a, b, r], i) => ({ g: i % 2 ? kit.boat(root, 0, 0, { len: 0.5, color: '#2f6f9e' }) : rowboat(kit, root, '#c8553d', 0.42), v: spot(a, b).setY(0), r }))
    const gulls = [0, 1, 2, 3, 4].map((i) => kit.gull(root, 0, 3, 0, 0.8 + i * 0.05)), nests = [onaAt, rundeAt, V(STRAIT[0], 0, STRAIT[1])]
    const clouds = [[62.0, 8.0, 1.3], [62.35, 8.45, 1.1], [62.05, 6.3, 1.2]].map(([a, b, s]) => { const v = spot(a, b); return { g: kit.cloud(root, v.x, 4.6 + s, v.z, s), x: v.x } })
    every((t) => {
      sails(t)
      ferries.forEach(({ g, p, q, i }) => g.position.lerpVectors(p, q, 0.5 - 0.5 * Math.cos(Math.min(Math.PI, Math.max(0, ((t * 0.16 + i * 0.7) % 2.6) / 1.1 * Math.PI)) + (((t * 0.16 + i * 0.7) % 2.6) > 1.3 ? Math.min(Math.PI, ((((t * 0.16 + i * 0.7) % 2.6) - 1.3) / 1.1) * Math.PI) : 0))))
      smacks.forEach(({ g, v, r }, i) => { const a = t * 0.13 + i * 2; g.position.set(v.x + Math.cos(a) * r * 1.6, 0.012 * Math.sin(t * 2 + i), v.z + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2 })
      gulls.forEach((g, i) => { const n = nests[i % 3], a = t * 0.4 + i * 1.9, r = 1 + i * 0.22; g.position.set(n.x + Math.cos(a) * r, 1.9 + 0.2 * i + 0.1 * Math.sin(t + i), n.z + Math.sin(a) * r * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      clouds.forEach(({ g, x }, i) => (g.position.x = x + 0.7 * Math.sin(t * 0.08 + i * 2)))
    })
  },
})
