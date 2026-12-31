// Göteborg on the map of its county: a few streets, a harbour, and blue trams. The city has stories of its own, and they wait for its own page.
import * as T from 'three'
import { TAU, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { ground } from './ground'
import { barque, ferry as ship, gantry, governor, lipstick, tram } from './models'

export function goteborg(kit: Kit, root: T.Object3D) {
  const { spot } = ground(), s = spot('city'), g = kit.group(root, s.x, s.y, s.z), yard = spot('yard')
  kit.disk(g, '#b9b3a6', 1.2, 0.03, 0, -0.018, 0, 1.18, 40)
  // Two streets of houses with a tram line around them.
  const RX = 0.62, RZ = 0.36, CX = -0.22, CZ = -0.12, loop = new T.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, c = Math.cos(a), d = Math.sin(a), k = (c ** 4 + d ** 4) ** -0.25; return new T.Vector3(CX + c * k * RX, 0, CZ + d * k * RZ) }), true), L = loop.getLength()
  for (const o of [-0.022, 0.022]) { const p = loop.getSpacedPoints(90).map((v, i) => { const d = loop.getTangentAt((i / 90) % 1); return [v.x - d.z * o, 0.017, v.z + d.x * o] as [number, number, number] }); kit.tube(g, '#5a5560', p.slice(0, -1), 0.005, true) }
  let n = 0; for (const [x, z, w, turn] of [[-0.5, -0.24, 0.4, 0], [0.03, -0.24, 0.42, 0], [-0.5, 0.02, 0.4, 0], [0.03, 0.02, 0.42, 0], [-0.46, -0.68, 0.42, 0], [0.02, -0.68, 0.4, 0], [-0.98, -0.3, 0.4, Math.PI / 2], [-0.98, 0.14, 0.36, Math.PI / 2], [-0.6, 0.46, 0.44, 0], [-0.1, 0.46, 0.4, 0], [-0.4, 0.74, 0.42, 0]] as const) governor(kit, g, x, z, n++, { w, turn })
  lipstick(kit, g, 0.62, -0.62); { const t = kit.group(g, 0.7, 0, -0.18); for (let i = 0; i < 12; i++) { const b = kit.box(t, i % 2 ? '#9fb9c8' : '#b4cbd6', 0.17, 0.088, 0.17, 0, i * 0.088, 0); b.rotation.y = i > 4 && i < 9 ? (i - 4) * 0.2 : i > 8 ? 0.8 : 0 } } // the tallest house in the North, with a twist
  // The brick church on its rock, which sailors look for.
  { const c = kit.group(g, 0.62, 0, 0.28); kit.ball(c, '#b5a69c', 0.26, 0, -0.02, 0, 0.13, 0.2); const nave = kit.cut(c, '#a8553c', [[-0.07, 0], [0.07, 0], [0.07, 0.13], [0, 0.23], [-0.07, 0.13]], 0.26, 0.05, 0.09, 0); nave.rotation.y = Math.PI / 2; kit.box(c, '#a8553c', 0.1, 0.42, 0.1, -0.12, 0.07, 0); kit.box(c, '#5d8f7a', 0.11, 0.03, 0.11, -0.12, 0.49, 0); kit.cone(c, '#5d8f7a', 0.07, 0.1, -0.12, 0.52, 0, 4).rotation.y = Math.PI / 4 }
  // Across the river: the yard where the ships were built, and its crane.
  { const q = kit.group(root, yard.x, yard.y, yard.z); kit.disk(q, '#a9a396', 0.42, 0.03, 0, -0.018, 0, 0.41, 26); gantry(kit, q, 0.02, 0.01, 0.04, 0.15, 0.95); for (const [x, z, c] of [[-0.2, -0.26, '#c8402f'], [-0.07, -0.29, '#2f6fae'], [0.08, -0.27, '#e0a93a'], [-0.14, -0.27, '#4f8a5a']] as const) kit.box(q, c, 0.12, 0.05, 0.055, x, 0.01 + (c === '#4f8a5a' ? 0.05 : 0), z) }
  barque(kit, root, -7.68, 0.02, 8.95, Math.PI / 2)
  // The station, where all the lines end.
  { const h = kit.group(g, 0.06, 0, -0.98); kit.box(h, '#c98a5a', 0.62, 0.17, 0.16); kit.box(h, '#f1e4c8', 0.64, 0.014, 0.18, 0, 0.16, 0); const r = kit.cut(h, '#5b5f66', [[-0.095, 0], [0.095, 0], [0.03, 0.07], [-0.03, 0.07]], 0.64, 0, 0.17, 0); r.rotation.y = Math.PI / 2; for (const u of [-0.24, 0, 0.24]) { kit.box(h, '#c98a5a', 0.11, 0.26, 0.18, u, 0, 0); kit.cone(h, '#5b5f66', 0.1, 0.08, u, 0.26, 0, 4).rotation.y = Math.PI / 4 } for (let i = 0; i < 9; i++) for (const z of [-0.085, 0.085]) kit.box(h, kit.window, 0.03, 0.08, 0.012, -0.28 + i * 0.07, 0.045, z * (i % 3 === 0 || i === 4 ? 1.08 : 1)) }
  const cars = [[1, 0, 0, -1], [1, 0, 0, -1]].map((c) => c.map((q) => tram(kit, g, q as -1 | 0 | 1))), GAP = 0.262
  const boat = ship(kit, root, 1.3), route = new T.CatmullRomCurve3([[-8.42, 7.72], [-9.4, 7.86], [-11.6, 8.1], [-14.2, 9.2], [-15.2, 10.6]].map(([x, z]) => new T.Vector3(x, 0, z)))

  // A bald man, a stroller, a baby that will not sleep. Round the lawn they go. Nobody counts him.
  const PX = 0.28, PZ = 0.86, R = 0.17; kit.disk(g, '#86b45a', 0.29, 0.02, PX, 0, PZ, 0.28, 30); kit.disk(g, '#d9ccae', R + 0.05, 0.004, PX, 0.02, PZ, R + 0.05, 34); kit.disk(g, '#8fbd60', R - 0.05, 0.006, PX, 0.02, PZ, R - 0.05, 26)
  const pair = kit.live(g), dad = kit.person(pair, 0, 0, 0, { coat: '#3f5f7a', trousers: '#3a3f4c', hair: '#f0c09a', size: 0.44 }), pram = kit.live(pair, 0, 0, 0.125); { const c = '#2f3a4a', w = 0.032
    for (const x of [-1, 1]) { for (const z of [-0.03, 0.036]) { const q = kit.disk(pram, '#22202b', 0.015, 0.007, x * w - 0.0035, 0.015, z, 0.015, 12); q.rotation.z = Math.PI / 2; q.position.x = x * w + 0.0035 } kit.rod(pram, '#9aa3ab', [x * w * 0.9, 0.016, 0.034], [x * w * 0.9, 0.105, -0.062], 0.003); kit.rod(pram, '#9aa3ab', [x * w * 0.9, 0.016, -0.03], [x * w * 0.9, 0.055, 0.02], 0.003) } kit.rod(pram, '#26242b', [-w, 0.106, -0.063], [w, 0.106, -0.063], 0.004)
    kit.box(pram, c, 0.05, 0.022, 0.088, 0, 0.04, 0.004); for (const x of [-1, 1]) kit.box(pram, c, 0.004, 0.018, 0.088, x * 0.025, 0.06, 0.004); kit.box(pram, c, 0.05, 0.02, 0.004, 0, 0.06, 0.047); const hood = kit.mesh(pram, new T.SphereGeometry(0.031, 12, 8, 0, TAU, 0, Math.PI / 2), '#d8953a', 0, 0.07, -0.02); hood.rotation.x = -0.75; hood.scale.set(0.9, 1.05, 1)
    kit.box(pram, '#f4e3b0', 0.044, 0.012, 0.048, 0, 0.062, 0.02); kit.ball(pram, '#f3c6a2', 0.0135, 0, 0.079, -0.006); kit.ball(pram, '#ffffff', 0.0138, 0, 0.0825, -0.0095, 0.012); for (const x of [-1, 1]) kit.ball(pram, '#241d2b', 0.0018, x * 0.005, 0.08, 0.007) } const fist = kit.live(pram, 0.014, 0.07, 0.01); kit.ball(fist, '#f3c6a2', 0.0055)
  for (const [x, z] of [[0.62, 0.72], [0.0, 1.06], [0.5, 1.02]]) kit.tree(g, x, z, 0.3, 0)

  return {
    cars,
    trams(t: number) { cars.forEach((set, k) => set.forEach((c, i) => { const d = (((t * 0.16 + k * L * 0.5 - i * GAP) % L) + L) % L, a = loop.getPointAt((d + 0.09) % L / L), b = loop.getPointAt(((d - 0.09 + L) % L) / L); c.position.set((a.x + b.x) / 2, 0.018, (a.z + b.z) / 2); c.rotation.y = Math.atan2(-(a.z - b.z), a.x - b.x) })) },
    /** Out past the skerries, and back stern first, as she really leaves her berth. */
    ferry(t: number) { const q = (t * 0.028) % 2.3, k = q < 0.15 ? 0 : q < 1.15 ? ramp(q, 0.15, 1.15) : q < 1.3 ? 1 : 1 - ramp(q, 1.3, 2.3), v = route.getPointAt(k), d = route.getTangentAt(k); boat.position.set(v.x, 0.01 * Math.sin(t), v.z); boat.rotation.y = Math.atan2(-d.z, d.x) },
    stroll(t: number) { const a = -t * 0.42, x = PX + Math.cos(a) * R, z = PZ + Math.sin(a) * R; pair.position.set(x, 0.0245, z); pair.rotation.y = Math.atan2(Math.sin(a), -Math.cos(a)); dad.walk(t * 4.6, 0.42); dad.armL.rotation.set(-1.06, 0, 0.12); dad.armR.rotation.set(-1.06, 0, -0.12); dad.g.position.y = 0.002 * Math.abs(Math.sin(t * 4.6)); dad.head.rotation.x = 0.22 + 0.08 * Math.sin(t * 0.7); fist.position.y = 0.072 + 0.006 * Math.max(0, Math.sin(t * 5)) * Math.max(0, Math.sin(t * 0.8)) },
  }
}
