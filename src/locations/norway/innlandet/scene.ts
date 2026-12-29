import * as T from 'three'
import { defineScene } from '@/core/types'
import { dice, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { RAILS, RIM, ROUTES, autumn, ground, trail } from './ground'
import place from './location'
import { attic, elk } from './models'
import { secrets } from './secrets'
import { sights } from './sights'

export default defineScene(place, {
  // From the south, as you come from Oslo: the lakes first, then forest, then the mountains at the back.
  view: { yaw: -8, pitch: 47, distance: 59, target: [0.8, 0, 1.5], portrait: { yaw: -8, pitch: 54, distance: 74, target: [0, 0, -1] } },
  sky: { day: ['#6fa9d2', '#f3e6cc'] },
  build({ kit, root, sound, sparks, secret, act, every, locate, beyond }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), land = ground(), { at, height, own, valley, flatten } = land
    kit.island(root, { r: RIM, top: '#aeb5a2', soil: '#8a6b4c', rock: '#77706c' }) // no sea anywhere: forest and earth right down to the rock
    // Sites first: they level the ground they stand on.
    const spots = {
      racer: flatten(62.13, 10.52, 1, 0.05), birth: flatten(60.83, 11.34, 0.75), farm: flatten(60.215, 11.7, 0.85), fun: flatten(59.985, 12.17, 0.85), thing: flatten(61.53, 9.8, 0.85, 0.05), dry: flatten(61.925, 8.0, 0.75, 0.3),
      elk: flatten(61.66, 10.87, 0.7, 0.05), stop: flatten(61.2, 11.3, 0.95, 0.03), sisters: flatten(60.44, 10.63, 1.05), fort: flatten(60.215, 12.06, 1.0, 0.2),
    }
    land.skin = land.build(kit, root, (m, steep, wobble, x, z) => land.rock(x, z) ? (wobble > 0.6 ? '#7a7874' : wobble > 0.25 ? '#8c8983' : '#6b6966') : autumn(m, steep, wobble, own(x, z), x, z), 0.2).geometry
    land.draw(kit, root, { color: '#fff3d6', inside: land.inside })
    locate(land.locate); beyond(land)

    // ---------- lakes and rivers ----------
    const lake = kit.water('#23699a', '#7fc4d8')
    for (const { ring, y } of land.lakes) {
      const mid = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]), wide = ring.map(([x, z], i): P2 => { const [a, b] = [ring.at(i - 1)!, ring[(i + 1) % ring.length]], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, s = area2(ring) > 0 ? 1 : -1; void mid; return [x + (s * dz * 0.09) / d, z - (s * dx * 0.09) / d] })
      kit.area(root, lake, wide, { y: y - 0.02, h: 0.02, soft: false })
    }
    const flow = kit.water('#2f7fae', '#8fd0de'), river = (Object.keys(ROUTES) as (keyof typeof ROUTES)[]).map((k) => { const p = valley(ROUTES[k]); trail(kit, root, flow, p, k === 'glomma' ? 0.2 : 0.14, 0.035); return p })
    const rails = Object.fromEntries(Object.entries(RAILS).map(([k, v]) => { const p = valley(v, -0.24); trail(kit, root, '#8b8078', p, 0.13, 0.05, true); trail(kit, root, '#4c4650', p, 0.035, 0.065, true); return [k, new T.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)))] })) as Record<keyof typeof RAILS, T.CatmullRomCurve3>
    const lines = [...river.map((p) => p.flatMap((a, i): P2[] => (i ? [0.25, 0.5, 0.75, 1].map((k): P2 => [lerp(p[i - 1][0], a[0], k), lerp(p[i - 1][1], a[1], k)]) : [a]))), ...Object.values(rails).map((c) => c.getPoints(240).map((p): P2 => [p.x, p.z]))]

    // ---------- forest, farms and villages ----------
    const doors = ([[61.12, 10.47], [61.5, 8.62], [60.95, 9.3], [62.23, 9.75], [60.74, 12.2]] as const).map(([a, b]) => at(a, b))
    const taken: [number, number, number][] = [...doors.map(([x, z]): [number, number, number] => [x, z, 1.15]), ...Object.values(spots).map(({ x, z }): [number, number, number] => [x, z, 1.05])]
    const canyon = land.gorge, hill = at(61.33, 12.12); taken.push([canyon[0], canyon[1], 1.9], [hill[0], hill[1] + 0.5, 1.7])
    const free = (x: number, z: number, r: number) => taken.every(([a, b, c]) => (x - a) ** 2 + (z - b) ** 2 > (c + r) ** 2) && lines.every((l) => l.every(([a, b]) => (x - a) ** 2 + (z - b) ** 2 > (0.17 + r) ** 2)) && land.dry(x, z, r) && land.inside(x, z)
    // Her house at Gran, below the Sister Churches. The gable with the attic looks north, away from Oslo.
    const [gx, gz] = [1.66, 13.35]; taken.push([gx, gz, 0.3], [gx - 0.13, gz - 0.42, 0.2], [gx + 0.12, gz + 0.38, 0.22])
    const barns = ['#a8402f', '#f2ead8', '#a8402f', '#e6c36a', '#f2ead8', '#b34a35', '#9fb3a6'], farms: [number, number][] = []
    /** Red barns and white houses, wherever there is a bit of level ground. */
    const village = (lat: number, lon: number, n: number, gap = 0.27) => {
      const [x, z] = at(lat, lon)
      for (let i = 0, built = 0; i < 120 && built < n; i++) {
        const a = i * 2.4 + lat, d = gap * Math.sqrt(i * 1.3), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.18, 0.13) || !free(u, v, 0.15) || !own(u, v) || land.metres(u, v) > 820) continue
        kit.house(root, barns[(i + built) % 7], u, v, { w: 0.24, d: 0.32, h: 0.2, y: height(u, v) - 0.04, turn: dice(i, lat) * 3, chimney: false, roof: ['#4d4a50', '#7a4438', '#5b5f66'][i % 3] }); taken.push([u, v, 0.28]); farms.push([u, v]); built++
      }
    }
    for (const [a, b, n] of [[60.8, 11.12, 9], [60.79, 10.66, 7], [60.67, 10.75, 5], [60.89, 11.5, 6], [60.2, 11.96, 5], [60.26, 11.7, 4], [60.46, 12.1, 4], [60.62, 11.98, 4], [60.7, 11.72, 3], [61.14, 11.42, 3], [61.57, 11.1, 4], [61.31, 12.3, 5], [62.28, 10.8, 5], [62.41, 11.06, 3], [62.1, 10.72, 3], [61.88, 9.15, 3], [61.77, 9.6, 4], [61.6, 9.72, 3], [61.53, 10.2, 3], [62.07, 9.1, 4], [61.84, 8.62, 3], [60.98, 9.2, 4], [60.82, 9.6, 3], [60.72, 11.0, 5], [60.6, 11.3, 4], [60.7, 10.6, 4], [60.42, 10.55, 3], [60.84, 10.08, 3], [61.42, 11.0, 2], [60.95, 11.2, 3]] as const) village(a, b, n)
    // The forest: more than half of the county, and thickest in the east.
    let trees = 0
    for (let i = 0; i < 9000 && trees < 1350; i++) {
      const x = (dice(i, 3) - 0.5) * 2 * RIM, z = (dice(i, 8) - 0.5) * 2 * RIM; if (!land.inside(x, z)) continue
      const m = land.metres(x, z), wild = 0.34 + 0.6 * ramp(x, -4, 5) + 0.15 * Math.sin(x * 1.3) * Math.sin(z * 1.1)
      if (m < 150 && dice(i, 5) > 0.35 || m > 880 || dice(i, 1) > wild || !own(x, z) || !land.level(x, z, 0.12, 0.3) || !free(x, z, 0.1)) continue
      const h = 0.38 + 0.22 * dice(i, 2)
      if (m > 720 || dice(i, 6) > 0.86) kit.tree(root, x, z, h * 0.85, height(x, z) - 0.02, ['#e0b03c', '#d99a34', '#e8c04a'][i % 3]); else kit.spruce(root, x, z, h, height(x, z) - 0.02, { color: ['#2f6148', '#2a5641', '#38694c'][i % 3] })
      trees++
    }
    // Timber along the forest roads, and straw in round bales on the stubble.
    for (const [a, b] of [[60.95, 11.75], [61.05, 11.9], [60.55, 12.25], [61.45, 11.6], [60.4, 12.3], [61.75, 11.3]] as const) { const [x, z] = at(a, b); if (!free(x, z, 0.2)) continue; const g = kit.group(root, x, height(x, z), z); g.rotation.y = a * 9; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const l = kit.rod(g, i % 2 ? '#a87848' : '#94683f', [-0.24, 0.05 + r * 0.075, (i - (3 - r) / 2) * 0.09], [0.24, 0.05 + r * 0.075, (i - (3 - r) / 2) * 0.09], 0.044); void l } }
    farms.slice(0, 26).forEach(([x, z], i) => { for (let k = 0; k < 2; k++) { const u = x + 0.42 * Math.cos(i * 2 + k), v = z + 0.42 * Math.sin(i * 2 + k); if (free(u, v, 0.07)) kit.disk(root, '#f0ead6', 0.055, 0.09, u, height(u, v) + 0.05, v, 0.055, 10).rotation.x = Math.PI / 2 } })

    // Somebody at Gran is painting the room under her roof. Nobody counts her.
    { const SIZE = 0.47, floor = Math.max(...[-0.2, 0, 0.2].flatMap((a) => [-0.2, 0, 0.2].map((b) => height(gx + a, gz + b)))) - 0.045, low = Math.min(...[-0.2, 0.2].flatMap((a) => [-0.3, 0.2].map((b) => height(gx + a, gz + b)))), g = kit.group(root, gx, floor, gz); g.rotation.y = Math.PI + 0.3; g.scale.setScalar(SIZE); every(attic(kit, g, (floor - low) / SIZE + 0.05)) }

    // ---------- trains, on their real lines ----------
    const train = (name: vehicles.Rail, n: number) => Array.from({ length: n }, (_, i) => vehicles.railcar(kit, kit.live(root), name, { len: 0.44, h: 0.17, w: 0.16, nose: i ? (i === n - 1 ? -1 : 0) : 1 }))
    /** Puts the cars on the line, the first at `d` units from the start. */
    const run = (cars: T.Object3D[], line: T.CatmullRomCurve3, d: number, back = false) => { const long = line.getLength(); cars.forEach((c, i) => {
      const k = Math.min(0.999, Math.max(0.001, (d + (back ? 1 : -1) * i * 0.45) / long)), p = line.getPointAt(k), w = line.getTangentAt(k).multiplyScalar(back ? -1 : 1), y = (q: T.Vector3) => land.deck(q.x, q.z)
      const a = y(p.clone().addScaledVector(w, 0.16)), b = y(p.clone().addScaledVector(w, -0.16)); c.position.set(p.x, Math.max(a, b, y(p)) + 0.07, p.z); c.rotation.set(0, Math.atan2(-w.z, w.x), Math.atan2(a - b, 0.32), 'YXZ')
    }) }
    const south = train('roros', 3), north = train('dovre', 4)
    const shuttle = (cars: T.Object3D[], line: T.CatmullRomCurve3, t: number, speed: number) => { const long = line.getLength() - 1.8, k = (t * speed) % (2 * long + 4), back = k > long + 2; run(cars, line, back ? long + 0.9 - Math.min(long, k - long - 2) - 0.45 * 0 : 1.5 + Math.min(long, k), back) }

    // ---------- life ----------
    const steamer = kit.live(root), [mx, mz] = at(60.72, 10.93), clouds = [[-14, 7.5, -13, 1.5], [9, 7, -17, 1.2], [18, 6.5, 6, 1.1]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s)), smokes = [[60.93, 12.25], [61.45, 11.9]].map(([a, b]) => { const p = land.locate(a, b); return [0, 1, 2].map((i) => { const s = kit.live(root); kit.ball(s, '#eef0f0', 0.1); return { s, p, i } }) }).flat()
    kit.box(steamer, '#f6f2e8', 0.62, 0.09, 0.16, 0, 0, 0); kit.box(steamer, '#ffffff', 0.34, 0.08, 0.13, -0.02, 0.09, 0); kit.disk(steamer, '#efe3c2', 0.03, 0.17, 0.04, 0.17, 0); kit.disk(steamer, '#22242e', 0.032, 0.05, 0.04, 0.33, 0); for (const s of [-1, 1]) kit.disk(steamer, '#f2c94c', 0.085, 0.03, 0, 0.07, s * 0.09 - 0.015, 0.085, 12).rotation.x = Math.PI / 2
    // Elk in the forest and on the edge of the fields. They have all day.
    const herd = [[61.02, 11.65, 0.5], [60.98, 11.67, 0.38], [61.6, 11.75, 0.52], [60.52, 11.75, 0.48], [61.85, 11.5, 0.45], [61.18, 10.95, 0.45]].map(([a, b, size], i) => { const [x, z] = at(a, b), e = elk(kit, root, { size, bull: i % 2 === 0 }); e.g.position.set(x, height(x, z), z); e.g.rotation.y = i * 1.9; return e })
    const cranes = kit.live(root), wings = Array.from({ length: 9 }, (_, i) => { const r = Math.ceil(i / 2), b = kit.gull(cranes, -r * 0.42, 0, (i % 2 ? 1 : -1) * r * 0.32, 0.8, '#8d949c'); return b })
    every((t) => {
      shuttle(south, rails.roros, t + 20, 0.5); shuttle(north, rails.dovre, t, 0.75)
      const k = Math.sin(t * 0.08), c = Math.cos(t * 0.08); steamer.position.set(mx + 0.35 * k, land.lakes[0].y + 0.02, mz + 1.9 * k); steamer.rotation.y = c > 0 ? -1.39 : 1.75
      herd.forEach((e, i) => { const eat = Math.sin(t * 0.35 + i * 2); e.head.rotation.z = eat > 0 ? -1.05 * ramp(eat, 0, 0.35) + 0.05 * Math.sin(t * 5) * ramp(eat, 0.3, 0.5) : 0.1 * Math.sin(t * 0.7 + i) })
      clouds.forEach((q, i) => { q.position.x += 0.0012 * Math.sin(t * 0.05 + i) })
      smokes.forEach(({ s, p, i }) => { const m = (t * 0.22 + i / 3) % 1; s.position.set(p.x + m * 0.3, p.y + 0.2 + m * 1.1, p.z); s.scale.setScalar(0.5 + m * 1.2 * (1 - 0.6 * m)) })
      const f = ((t * 0.011) % 1) * 1.3 - 0.15; cranes.position.set(lerp(16, -10, f), 5.2, lerp(-24, 24, f)); cranes.rotation.y = -Math.atan2(48, -26); wings.forEach((w, i) => w.flap(t * 5 + i * 0.6)) // cranes on their way south
    })

    const world = { kit, root, sound, sparks, secret, act }
    sights(world, spots, { run, line: rails.roros, hush: (on) => { for (const c of south) c.visible = !on }, hill })
    secrets(world, spots)
  },
})
/** Twice the signed area of a ring: tells which way round it goes. */
function area2(r: P2[]) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a }
