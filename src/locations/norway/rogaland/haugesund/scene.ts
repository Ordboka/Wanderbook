import * as T from 'three'
import { defineScene, type LocationInfo } from '@/core/types'
import type { World3D } from '@/engine/world'
import { TAU, dice, hop, lerp, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { busy, karmoySide } from './karmoy'
import { G, Q, R, SQUEEZE, bukkoy, dry, karmoy, lands, lay } from './land'
import { cot, cruiser, longhouse, smack, turbine } from './models'
import place from './location'
import { town } from './town'

type Ids = typeof place extends LocationInfo<infer K> ? K : never
export type Haugesund = World3D<Ids>

export default defineScene(place, {
  // From the sea in the west-south-west: the town and its quay on the left, Karmøy stretching away to the right.
  view: { yaw: -70, pitch: 38, distance: 28.5, target: [0.7, 1.3, -2], portrait: { yaw: -48, pitch: 46, distance: 40, target: [0.2, 4, -1.2] } },
  outside: {},
  sky: { day: ['#66add6', '#edf3ee'] },
  air: ['lapping', 'gulls', 'masts', 'wind'],
  nearby: { jazz: 'trumpet', quay: 'gulls', avaldsnes: 'forge', skudeneshavn: 'masts', townhall: 'carillon', amanda: 'crowd' },
  build(world) {
    const { kit, root, every } = world
    kit.island(root, { r: R, squeeze: SQUEEZE, top: kit.water('#27708f', '#7ccad4'), soil: '#2c6d92', rock: '#75706f' })
    for (const l of lands) lay(kit, root, l === karmoy ? '#94b866' : l === bukkoy ? '#8bbb62' : '#8fb866', l)

    // ---------- roads and bridges ----------
    const asphalt = '#8b8c90', paved: P2[] = [], road = (pts: P2[], w = 0.15) => { const m = kit.path(root, asphalt, pts, w, { y: G + 0.026 }); paved.push(...m.curve.getSpacedPoints(Math.ceil(m.curve.getLength() * 9)).map((v): P2 => [v.x, v.z])); return m }
    // The main street leaves the back of the quay houses, crosses the square of the theatre and the town hall, and goes on to the big bridge.
    const north = road([Q(0.2, 0.96), Q(1.2, 0.98), Q(2.1, 0.94), Q(2.75, 0.62), Q(3.3, 0.45), Q(4.4, 0.42), Q(5.1, 0.46), Q(5.6, 0.62), Q(6.6, 0.95), [3.85, -2.9], [4.25, -2.4], [4.36, -1.96], [4.15, -1.75]], 0.18)
    const south = road([[2.35, -1.35], [1.65, -1.27], [1.24, -0.4], [1.5, 0.7], [1.95, 2.2], [2.1, 3.4], [2.25, 5.2], [2.05, 7], [1.88, 8.1], [1.84, 8.56]], 0.2)
    road([[1.95, 2.2], [0.9, 3], [-0.4, 3.6], [-0.95, 4.4], [-0.75, 5.6], [-0.3, 6.6], [0.28, 7.7], [0.4, 8.2], [0.395, 8.56]], 0.12); road([[1.24, -0.4], [0.5, -0.62], [-0.1, -0.75], [-0.58, -0.88]], 0.1); road([[1.5, 0.7], [0.6, 0.72], [-0.2, 1], [-0.56, 1.33]], 0.1); road([Q(5.36, -1.3), Q(5.3, -1.5), Q(5.05, -1.4), Q(4.75, -1.23), Q(4, -1.21), Q(2, -1.24)], 0.1)
    const homes: P2[] = [], clear = (x: number, z: number, r: number) => !paved.some(([p, q]) => Math.hypot(p - x, q - z) < r + 0.08)
    // Karmsund bridge, 1955: an arch over the whole strait.
    const A = new T.Vector3(2.35, 0, -1.35), B = new T.Vector3(4.15, 0, -1.75), along = Math.atan2(-(B.z - A.z), B.x - A.x), span = A.distanceTo(B), deck = kit.group(root, A.x, G, A.z); deck.rotation.y = along
    const rise = (k: number) => 0.42 * ramp(k, 0, 0.34) * (1 - ramp(k, 0.72, 1)), N = 24
    for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, m = kit.box(deck, '#d8d5cc', span / N + 0.012, 0.035, 0.22, ((a + b) / 2) * span, (rise(a) + rise(b)) / 2 - 0.005, 0); m.rotation.z = Math.atan2(rise(b) - rise(a), span / N); if (i % 3 === 1 && (a < 0.26 || a > 0.74)) for (const s of [-0.05, 0.05]) kit.rod(deck, '#c9c5ba', [a * span, -0.2, s], [a * span, rise(a), s], 0.014) }
    for (const k of [0.27, 0.73]) kit.box(deck, '#a9a69c', 0.1, 0.24, 0.32, k * span, -0.22, 0)
    for (const s of [-0.125, 0.125]) { const arc = (k: number) => 0.82 * hop(k, 0, 1); kit.tube(deck, '#5f8f84', Array.from({ length: 13 }, (_, i): [number, number, number] => { const k = i / 12; return [lerp(0.27, 0.73, k) * span, arc(k), s] }), 0.022); for (let i = 1; i < 10; i++) { const k = i / 10, x = lerp(0.27, 0.73, k); if (arc(k) > rise(x) + 0.03) kit.rod(deck, '#5f8f84', [x * span, rise(x), s], [x * span, arc(k), s], 0.007) } }
    // Risøy bridge, high enough for masts.
    const C = Q(5.45, 0.5), D = Q(5.35, -1.35), over = kit.group(root, C[0], G, C[1]), len = Math.hypot(D[0] - C[0], D[1] - C[1]); over.rotation.y = Math.atan2(-(D[1] - C[1]), D[0] - C[0])
    for (let i = 0; i < 16; i++) { const y = (k: number) => 0.02 + 0.4 * Math.sin(k * Math.PI) ** 1.2, a = i / 16, b = (i + 1) / 16, m = kit.box(over, '#e4e0d6', len / 16 + 0.012, 0.035, 0.15, ((a + b) / 2) * len, (y(a) + y(b)) / 2, 0); m.rotation.z = Math.atan2(y(b) - y(a), len / 16); if ([3, 5, 11, 13].includes(i)) kit.box(over, '#d2cec3', 0.035, y(a) + 0.2, 0.1, a * len, -0.2, 0) }

    // ---------- the ground: heath and rock in the north and west, small green fields with stone walls between them ----------
    const patch = (c: string, x: number, z: number, w: number, d: number, turn = 0, h = 0.012) => { const m = kit.area(root, c, [[-w, -d], [w * 0.9, -d * 0.9], [w, d], [-w * 0.92, d * 0.95]].map(([a, b]): P2 => [x + a * Math.cos(turn) + b * Math.sin(turn), z - a * Math.sin(turn) + b * Math.cos(turn)]), { y: G - 0.005, h: h + 0.005 }); return m }
    for (const [x, z, w, d, c] of [[-2.5, -5.2, 0.35, 0.8, '#a59a68'], [-1.6, -3.4, 0.6, 0.4, '#a59a68'], [0.3, -1.5, 0.8, 0.3, '#9fa564'], [0.6, 0.6, 0.8, 0.6, '#a59a68'], [0.8, 4.2, 0.9, 0.8, '#a09c66'], [1.3, 6.6, 0.8, 0.9, '#a59a68'], [4.8, -8.6, 1.3, 1, '#7da75a'], [5.2, -5, 0.8, 1.2, '#7da75a']] as [number, number, number, number, string][]) patch(c, x, z, w, d, dice(x, z))
    for (const [x, z, w, d, c, t] of [[-0.6, -1.9, 0.38, 0.3, '#b3d37c', 0.4], [1, -1.0, 0.36, 0.3, '#a8cc72', 0.1], [-0.7, 2.6, 0.45, 0.35, '#b3d37c', 0.2], [0.3, 2.4, 0.4, 0.36, '#c5d884', 0.1], [-1.0, 6.2, 0.45, 0.42, '#b3d37c', -0.1], [-0.6, 7.3, 0.5, 0.42, '#a8cc72', 0.1], [-0.3, 8.03, 0.4, 0.27, '#c5d884', 0], [1.9, 4.6, 0.5, 0.4, '#b3d37c', 0.2], [4.6, -3.2, 0.5, 0.45, '#b3d37c', 0.5], [5.4, -2.3, 0.45, 0.4, '#c5d884', 0.4], [3.6, -9.6, 0.5, 0.45, '#b3d37c', 0.2], [2.2, -10.6, 0.5, 0.4, '#a8cc72', 0.1]] as [number, number, number, number, string, number][]) { patch(c, x, z, w, d, t, 0.016); for (let i = 0; i < 7; i++) { const k = -1 + i / 3, u = x + k * w * Math.cos(t) + d * Math.sin(t), v = z - k * w * Math.sin(t) + d * Math.cos(t); if (clear(u, v, 0.05)) kit.ball(root, '#9d9a90', 0.045, u, G + 0.02, v, 0.035) } }
    kit.hill(root, 5.6, -7, 1.7, 0.85, { colors: ['#86b05c', '#79a254', '#9aa06a'], seed: 3 }); kit.hill(root, 4.1, -10.3, 1.1, 0.5, { colors: ['#86b05c', '#9aa06a'], seed: 5 }); kit.hill(root, 0.9, 5.5, 1.22, 0.42, { colors: ['#9aa06a', '#a59a68', '#a8a69c'], seed: 7 }); kit.hill(root, 6.45, 6.3, 0.6, 0.28, { colors: ['#8fb866', '#9aa06a'], seed: 9 }); kit.hill(root, 6.7, -0.4, 0.42, 0.3, { colors: ['#8fb866', '#79a254'], seed: 2 })

    // ---------- villages, farms, an airport and a factory on the big island ----------
    const white = ['#fbf9f2', '#f4efe2', '#fbf9f2', '#e8c56a', '#c8553d', '#dfe5e2'], roofs = ['#8a5648', '#5a6068', '#75808a', '#a3654c']
    const cottage = (x: number, z: number, turn = -1, y = G) => { const i = homes.push([x, z]); cot(kit, root, white[Math.floor(dice(x, z) * 6)], x, z, { w: 0.25 + 0.05 * dice(i, 2), d: 0.34, h: 0.18, y, turn, roof: roofs[i % 4], chimney: i % 2 === 0 }) }
    const hamlet = (x: number, z: number, n: number, r: number, seed: number) => { let k = 0; for (let i = 0; i < 120 && k < n; i++) { const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 4)) * r, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (!dry(u, v, 0.2) || busy.some(([p, q, w]) => Math.hypot(p - u, q - v) < w + 0.15) || homes.some(([p, q]) => Math.hypot(p - u, q - v) < 0.5) || !clear(u, v, 0.26) || (u < -0.92 && v > 3.6 && v < 6.1) || Math.hypot(u - 0.9, v - 5.5) < 1.4) continue; cottage(u, v, -1 + (dice(i, 9) > 0.6 ? Math.PI / 2 : 0)); k++ } }
    hamlet(2.5, 3.0, 9, 0.75, 3); hamlet(-1.05, 4.2, 9, 0.75, 5); hamlet(-2.3, -4.4, 5, 0.9, 7); hamlet(0.2, -1.7, 4, 0.8, 9); hamlet(1.2, 6.7, 3, 0.8, 11); hamlet(5.6, -3.4, 4, 0.8, 13); hamlet(-6.3, -8.4, 5, 0.6, 15); hamlet(5.45, 5.7, 2, 0.42, 17)
    // Åkrasanden, a mile of white sand.
    // It slopes from the grass down into the sea, along the real edge of the land.
    const edge = new T.CatmullRomCurve3(karmoy.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'catmullrom', 0.35).getSpacedPoints(420).filter((v) => v.x < -1 && v.z > 3.72 && v.z < 6), sand = edge.map((v, i) => { const a = edge[Math.max(0, i - 1)], b = edge[Math.min(edge.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), k = Math.sin((i / (edge.length - 1)) * Math.PI) ** 0.7; return { x: v.x, z: v.z, nx: -Math.abs(b.z - a.z) / l, nz: (b.x - a.x) * Math.sign(b.z - a.z) / l, k } })
    for (const [from, to, high, low, c] of [[-0.24, 0.07, G + 0.012, G + 0.012, '#fbf4e2'], [0.07, 0.3, G + 0.012, 0.07, '#f3e6c4'], [0.3, 0.52, 0.07, -0.03, '#e0cf9f']] as [number, number, number, number, string][]) { const pos = sand.flatMap(({ x, z, nx, nz, k }) => [x + nx * from * k, high, z + nz * from * k, x + nx * to * k, low, z + nz * to * k]), ix = sand.slice(1).flatMap((_, i) => { const n = i * 2; return [n, n + 1, n + 2, n + 1, n + 3, n + 2, n, n + 2, n + 1, n + 1, n + 2, n + 3] }), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(sand.flatMap(() => [0, 1, 0, 0, 1, 0]), 3)); g.setIndex(ix); kit.mesh(root, g, c) }
    // Out at sea: Utsira with its lighthouse and two turbines, and the first floating turbine in the world.
    const utsira: P2[] = [[-6.9, 1.2], [-6.3, 0.7], [-5.7, 1.1], [-5.6, 1.9], [-6.1, 2.5], [-6.8, 2.2]]; lay(kit, root, '#9dae66', utsira)
    for (const [x, z] of [[-6.02, 2.1], [-5.85, 1.68], [-6.42, 1.88]]) cot(kit, root, '#fbf9f2', x, z, { y: G, turn: -1.1, d: 0.3 }); kit.disk(root, '#c8372d', 0.08, 0.3, -6.62, G, 1.42, 0.06, 12); kit.disk(root, kit.lit('#ffe6a0'), 0.045, 0.07, -6.62, G + 0.3, 1.42, 0.045, 10); kit.cone(root, '#33394a', 0.07, 0.06, -6.62, G + 0.37, 1.42, 12)
    const spin = [turbine(kit, root, -6.2, G, 0.95, 0.95), turbine(kit, root, -6.3, G, 2.26, 0.95), turbine(kit, root, -4.9, 0.05, 7, 1.25)]; kit.disk(root, '#e8b23a', 0.07, 0.12, -4.9, -0.02, 7, 0.06, 12); every((t) => spin.forEach((b, i) => { b.rotation.z = -t * (1.1 + 0.15 * i) }))
    kit.box(root, '#6f7278', 0.24, 0.012, 1.7, -1.25, G, 1.3); for (let i = 0; i < 7; i++) kit.box(root, '#f4f4f0', 0.02, 0.016, 0.12, -1.25, G, 0.65 + i * 0.22); kit.block(root, '#dfe5e8', 0.5, 0.16, 0.2, -0.78, 1.35, { y: G, floors: 1, turn: Math.PI / 2, roof: '#8f9aa5' }); kit.box(root, '#dfe5e8', 0.07, 0.36, 0.07, -0.78, G, 0.92); kit.box(root, kit.window, 0.12, 0.07, 0.12, -0.78, G + 0.36, 0.92)
    for (let i = 0; i < 3; i++) kit.block(root, '#c5ccd1', 0.23, 0.2, 0.62, 2.27 + i * 0.305, 2, { y: G, floors: 1, roof: '#9aa5ae', lit: 0.3 }); for (const [x, z] of [[2.62, 2.46], [2.4, 2.46]]) { kit.disk(root, '#e2e0d8', 0.05, 0.75, x, G, z, 0.035, 10); kit.disk(root, '#c8553d', 0.042, 0.07, x, G + 0.62, z, 0.04, 10) }
    longhouse(kit, root, 0.68).position.set(3.22, G, 0.54)

    // ---------- traffic on the water and in the air ----------
    const lanes: P2[] = []
    /** Follows a closed loop of points, nose first. */
    const loop = (o: T.Object3D, pts: P2[], seconds: number, off = 0, y = 0, lean = 0) => { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), true); lanes.push(...c.getSpacedPoints(90).map((v): P2 => [v.x, v.z])); const p = new T.Vector3(), d = new T.Vector3(); every((t) => { const k = (((t + off) / seconds) % 1 + 1) % 1; c.getPointAt(k, p); c.getTangentAt(k, d); o.position.set(p.x, y + 0.012 * Math.sin(t * 2 + off), p.z); o.rotation.set(lean, Math.atan2(-d.z, d.x), 0) }) }
    const ferry = kit.live(root); kit.area(ferry, '#c8372d', [[-0.36, -0.11], [0.2, -0.12], [0.42, 0], [0.2, 0.12], [-0.36, 0.11]], { y: -0.04, h: 0.13, soft: false }); kit.box(ferry, '#fbfaf5', 0.46, 0.1, 0.18, -0.06, 0.09, 0); kit.box(ferry, kit.window, 0.42, 0.045, 0.185, -0.06, 0.12, 0); kit.box(ferry, '#fbfaf5', 0.16, 0.08, 0.14, 0.06, 0.19, 0)
    loop(ferry, [[-2.15, -9.85], [-3.3, -10.2], [-4.6, -9.75], [-5.2, -9.1], [-5, -8.65], [-4.3, -9], [-3.3, -9.5], [-2.4, -9.45]], 46)
    const old = smack(kit, root, '#3f6f63'); loop(old, [[-4, -5.6], [-4.3, -2], [-3.6, 1.5], [-3.4, 5], [-4.2, 6], [-4.7, 3.4], [-4.8, -1], [-5.6, -3], [-5.4, -5.4]], 80)
    const yacht = kit.live(root); cruiser(kit, yacht, '#c8553d'); loop(yacht, [[3.75, 4.4], [3.55, 6.2], [3.4, 8.4], [4.2, 9.4], [4.7, 8.1], [4.25, 6], [4.35, 4.6]], 50)
    const plane = kit.live(root); plane.scale.setScalar(0.8); kit.ball(plane, '#fbfaf5', 0.3, 0, 0, 0, 0.055, 0.055); kit.box(plane, '#fbfaf5', 0.12, 0.014, 0.62, 0, -0.01, 0); kit.box(plane, '#1f3468', 0.08, 0.13, 0.014, -0.25, 0.03, 0); kit.ball(plane, '#d8232f', 0.09, 0.225, 0, 0, 0.044, 0.044); kit.box(plane, '#fbfaf5', 0.07, 0.012, 0.22, -0.26, 0.03, 0)
    // In from the south, a short wait, and off again to the north.
    every((t) => { const k = (t / 34) % 1, d = 1 - Math.min(1, k / 0.28), u = Math.min(1, Math.max(0, (k - 0.42) / 0.4)); plane.visible = u < 1; plane.position.set(-1.25 - 2.4 * ramp(u, 0.3, 1), G + 0.07 + 2.6 * ramp(d, 0.2, 1) + 3.6 * ramp(u, 0.15, 0.85), 1.6 + 6.5 * d * d - ramp(u, 0, 0.3) - 8.5 * Math.max(0, u - 0.18)); plane.rotation.set(0, Math.PI / 2 + 0.25 * ramp(u, 0.45, 0.9), 0.32 * ramp(u, 0.2, 0.36) + 0.1 * ramp(d, 0.02, 0.15) - 0.25 * ramp(d, 0.2, 0.5)); plane.scale.setScalar(0.8 * (1 - 0.95 * Math.max(ramp(u, 0.85, 1), ramp(d, 0.88, 1)))) })
    const cars = ['#d8433a', '#3f7fb5', '#e8c56a'].map((c) => { const g = kit.car(root, c); g.scale.setScalar(0.38); return g })
    // The cars drive from the town over the bridge to Skudeneshavn and back, on the right, and turn round on a small circle at each end.
    const trip = new T.CatmullRomCurve3([...north.curve.getSpacedPoints(60).filter((_, i) => i > 43), A.clone().lerp(B, 0.8), A.clone().lerp(B, 0.5), A.clone().lerp(B, 0.2), ...south.curve.getSpacedPoints(50).filter((_, i) => i < 48)].map((v) => new T.Vector3(v.x, 0, v.z))), far = trip.getLength(), bow = 0.42, tour = 2 * (far + bow)
    for (const u of [0, 1]) { const p = trip.getPointAt(u); kit.disk(root, asphalt, 0.2, 0.026, p.x, G, p.z); paved.push([p.x + 0.12, p.z], [p.x - 0.12, p.z], [p.x, p.z + 0.12], [p.x, p.z - 0.12]) }
    const where = (s: number, into: T.Vector3) => {
      s = ((s % tour) + tour) % tour; const back = s >= far + bow, q = back ? s - far - bow : s, u = Math.min(1, q / far), at = back ? 1 - u : u, p = trip.getPointAt(at), d = trip.getTangentAt(at).multiplyScalar(back ? -1 : 1)
      const turn = (Math.max(0, q - far) / bow) * Math.PI, off = 0.058 + 0.074 * (1 - ramp(Math.min(at, 1 - at) * far, 0, 0.45)), a = off * Math.cos(turn), b = off * Math.sin(turn)
      into.set(p.x - d.z * a + d.x * b, G + 0.028, p.z + d.x * a + d.z * b)
      const k = ((into.x - A.x) * (B.x - A.x) + (into.z - A.z) * (B.z - A.z)) / (span * span), aside = Math.hypot(into.x - lerp(A.x, B.x, k), into.z - lerp(A.z, B.z, k)); if (k > 0 && k < 1 && aside < 0.18) into.y = Math.max(into.y, G + rise(k) + 0.031); return into
    }
    const nose = new T.Vector3(), tail = new T.Vector3(); every((t) => cars.forEach((g, i) => { const s = t * 0.42 + (i * tour) / 3; where(s + 0.06, nose); where(s - 0.06, tail); g.position.lerpVectors(tail, nose, 0.5); nose.sub(tail); g.rotation.set(0, Math.atan2(-nose.z, nose.x), Math.atan2(nose.y, Math.hypot(nose.x, nose.z))) }))
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 0, 0, 0.5)); every((t) => gulls.forEach((g, i) => { const [x, z] = Q(1.4 + i * 1.2, -0.5), a = t * (0.45 + 0.07 * i) + i * 2; g.position.set(x + Math.cos(a) * 0.9, 1.15 + 0.2 * i + 0.1 * Math.sin(t + i), z + Math.sin(a) * 0.7); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i * 2) }))

    homes.push(...town(world, paved)); karmoySide(world)

    // ---------- trees, boulders, sheep and skerries, where nothing else wants to be ----------
    const alone = (x: number, z: number, r: number) => clear(x, z, r) && !homes.some(([p, q]) => Math.hypot(p - x, q - z) < r + 0.24) && !busy.some(([p, q, w]) => Math.hypot(p - x, q - z) < w + r)
    const grown: P2[] = []
    const wood = (x: number, z: number) => { const ok = dry(x, z, 0.25) && alone(x, z, 0.16) && !grown.some(([p, q]) => Math.hypot(p - x, q - z) < 0.27) && Math.hypot(x - 0.1, z + 10.9) > 1.4 && !(Math.hypot(x - 5.6, z + 7) < 1.75) && !(Math.hypot(x - 4.1, z + 10.3) < 1.1); if (ok) grown.push([x, z]); return ok }
    kit.forest(root, 6.6, -5.4, 2.2, 42, { height: () => G, skip: (x, z) => Math.hypot(x - 6.45, z - 6.3) < 0.72 || !wood(x, z), size: 0.5, seed: 4 }); kit.forest(root, 4.4, -4.6, 1.2, 20, { height: () => G, skip: (x, z) => Math.hypot(x - 6.45, z - 6.3) < 0.72 || !wood(x, z), size: 0.48, seed: 8, kind: kit.tree }); kit.forest(root, 5.3, 1.8, 1, 10, { height: () => G, skip: (x, z) => Math.hypot(x - 6.45, z - 6.3) < 0.72 || !wood(x, z), size: 0.42, seed: 9, kind: kit.tree }); kit.forest(root, 6.2, 5.8, 1.1, 14, { height: () => G, skip: (x, z) => Math.hypot(x - 6.45, z - 6.3) < 0.72 || !wood(x, z), size: 0.4, seed: 6, kind: kit.tree })
    for (let i = 0; i < 70; i++) { const x = -3.4 + 7 * dice(i, 1), z = -7 + 17 * dice(i, 2); if (dry(x, z, 0.12) && alone(x, z, 0.1) && !(x < -1 && z > 3.6 && z < 6.1) && !(x > -0.6 && z < -4) && !(Math.abs(x + 1.1) < 0.6 && Math.abs(z - 1.3) < 1)) kit.ball(root, ['#a8a69c', '#96938a'][i % 2], 0.05 + 0.07 * dice(i, 3), x, G, z, 0.05) }
    for (let i = 0; i < 16; i++) { const x = -6.4 + 4.6 * dice(i, 41), z = -7 + 15 * dice(i, 42); if (!dry(x, z, 0.5) && Math.hypot(x / SQUEEZE, z) < R - 0.8 && !dry(x + 0.4, z, 0) && !dry(x - 0.4, z, 0) && !lanes.some(([p, q]) => Math.hypot(p - x, q - z) < 0.6) && Math.hypot(x + 4.9, z - 7) > 0.5) { kit.ball(root, '#8d8a80', 0.12 + 0.08 * dice(i, 5), x, 0, z, 0.06); kit.ball(root, '#a8a69c', 0.08, x + 0.15, 0, z + 0.08, 0.05) } }
    // Sheep and cows: Karmøy has more of them than it has people in the rain.
    for (let i = 0; i < 34; i++) { const x = -1.6 + 3.4 * dice(i, 21), z = -2.3 + 11 * dice(i, 22); if (!dry(x, z, 0.3) || !clear(x, z, 0.08) || busy.some(([p, q, w]) => Math.hypot(p - x, q - z) < w) || homes.some(([p, q]) => Math.hypot(p - x, q - z) < 0.35) || Math.abs(x + 1.25) < 0.3 && Math.abs(z - 1.3) < 1 || Math.hypot(x - 0.9, z - 5.5) < 1.3) continue; kit.ball(root, '#f6f2e8', 0.055, x, G + 0.065, z, 0.045, 0.042); kit.ball(root, '#2f2a2c', 0.022, x + 0.06, G + 0.08, z) }
  },
})
