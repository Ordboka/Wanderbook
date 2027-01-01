// Karl Johans gate from the station to the palace, and what stands along it: the park called Spikersuppa between the Parliament and the theatre, the old university across the street, and Grand Hotel.
import type * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'

/** Along the street from the station, and to the side of it: the fjord is at +, the university at -. */
const PARK = { at: 7.5, off: 1.06, long: 1.75, wide: 1.0 }, UNI = { at: 8.75, off: -1.3 }, GRAND = { at: 5.75, off: -0.84 }

export function avenue(kj: P2[]) {
  const [[ax, az], , [bx, bz]] = kj, n = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / n, uz = (bz - az) / n
  const to = (s: number, off: number): P2 => [ax + ux * s - -uz * off, az + uz * s - ux * off]
  return { to, turn: Math.atan2(-uz, ux), keep: [[...to(PARK.at - 0.4, PARK.off), 1.2], [...to(PARK.at + 0.4, PARK.off), 1.2], [...to(UNI.at - 0.6, UNI.off), 1.35], [...to(UNI.at + 0.6, UNI.off), 1.35], [...to(GRAND.at - 0.3, GRAND.off), 0.95], [...to(GRAND.at + 0.3, GRAND.off), 0.95]] as [number, number, number][] }
}

export function karlJohan(kit: Kit, root: T.Object3D, G: number, { to, turn }: ReturnType<typeof avenue>, every: (f: (t: number) => void) => void, tree: (p: T.Object3D, x: number, z: number, h: number, y: number) => void) {
  /** A place beside the street, with +x towards the palace and +z to the north side. */
  const spot = (s: number, off: number, y = G) => { const [x, z] = to(s, off), g = kit.group(root, x, y, z); g.rotation.y = turn; return g }
  // Paving: a band across every now and then, and a line of dark stone along both sides.
  for (let s = 0.7; s < 11.4; s += 0.42) kit.box(spot(s, 0), '#e2d6bd', 0.05, 0.004, 0.6, 0, 0.047, 0)
  for (const side of [-1, 1]) for (let s = 0.7; s < 11.4; s += 1) kit.box(spot(s + 0.5, side * 0.315), '#b3a892', 1, 0.014, 0.03, 0, 0.04, 0)
  // Limes from the Parliament up to the palace.
  for (const side of [-1, 1]) for (let s = 6.75; s < 11.1; s += 0.46) { const g = spot(s, side * 0.43); tree(g, 0, 0, 0.5 + 0.08 * dice(s, side), 0.03); kit.box(g, '#8f8672', 0.12, 0.012, 0.12, 0, 0.045, 0) }

  // ---------- Spikersuppa ----------
  const park = spot(PARK.at, PARK.off), { long: L, wide: W } = PARK, stone = '#d9d2c2'
  kit.box(park, stone, L + 0.1, 0.06, W + 0.1); kit.box(park, '#8fbe68', L, 0.075, W); kit.box(park, '#eadfc6', L, 0.08, 0.16); for (const k of [-0.62, 0.62]) kit.box(park, '#eadfc6', 0.13, 0.08, W, k, 0, 0)
  kit.box(park, stone, 1.02, 0.12, 0.4); kit.box(park, kit.water('#4aa3c4', '#b5e6ef'), 0.94, 0.01, 0.32, 0, 0.118, 0)
  const jets = [-0.3, 0, 0.3].map((x) => { const g = kit.live(park, x, 0.12, 0); kit.cone(g, '#eefafd', 0.035, 0.3, 0, 0, 0, 7); kit.ball(g, '#eefafd', 0.045, 0, 0.29, 0, 0.03); return g })
  every((t) => jets.forEach((g, i) => g.scale.set(1, 0.75 + 0.3 * Math.sin(t * 2.1 + i * 2) + 0.05 * Math.sin(t * 9 + i), 1)))
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    tree(park, x * (L / 2 - 0.1), z * (W / 2 - 0.1), 0.56, 0.05); tree(park, x * 0.36, z * (W / 2 - 0.08), 0.48, 0.05)
    kit.box(park, ['#d8405a', '#f2b632'][x * z > 0 ? 0 : 1], 0.3, 0.1, 0.07, x * 0.3, 0, z * 0.29)
    kit.box(park, '#7a5038', 0.15, 0.015, 0.05, x * 0.62, 0.125, z * 0.32); kit.box(park, '#7a5038', 0.15, 0.06, 0.012, x * 0.62, 0.135, z * 0.35)
  }

  // ---------- the old university: three houses around a square, with pillars in the middle ----------
  const uni = spot(UNI.at, UNI.off), cream = '#f0dcae', trim = '#fffaf0', slate = '#6b757d'; uni.rotation.y = turn + Math.PI
  // Its front is at +z here, towards the street.
  const wing = (x: number, z: number, w: number, d: number, h: number, windows: [off: number, face: 0 | 1 | -1][]) => {
    kit.box(uni, '#cfc6b4', w + 0.05, 0.05, d + 0.05, x, 0, z); kit.box(uni, cream, w, h, d, x, 0.04, z); kit.box(uni, trim, w + 0.05, 0.035, d + 0.05, x, h + 0.03, z); kit.box(uni, slate, w - 0.04, 0.06, d - 0.04, x, h + 0.06, z)
    for (const [k, face] of windows) for (const y of [0.13, 0.33]) kit.box(uni, kit.window, face ? 0.012 : 0.06, 0.12, face ? 0.06 : 0.012, face ? x + face * (w / 2 + 0.004) : x + k, y, face ? z + k : z + d / 2 + 0.004)
  }
  kit.box(uni, '#ded3bb', 2.15, 0.055, 0.86, 0, 0, 0.3)
  wing(0, -0.28, 1.25, 0.4, 0.52, [-0.52, -0.38, -0.24, 0.24, 0.38, 0.52].map((k) => [k, 0]))
  for (const s of [-1, 1]) wing(s * 0.95, 0.27, 0.36, 0.72, 0.44, [...[-0.24, -0.08, 0.08, 0.24].map((k): [number, -1 | 1] => [k, s < 0 ? 1 : -1]), [-0.08, 0], [0.08, 0]])
  kit.box(uni, trim, 0.56, 0.06, 0.16, 0, 0.03, 0); for (let i = 0; i < 6; i++) kit.disk(uni, trim, 0.021, 0.42, -0.22 + i * 0.088, 0.09, 0.04, 0.018, 8)
  kit.cut(uni, trim, [[-0.3, 0], [0.3, 0], [0, 0.15]], 0.24, 0, 0.51, -0.01)

  // ---------- Grand Hotel, with its clock and the green tower on the corner ----------
  const grand = spot(GRAND.at, GRAND.off); grand.rotation.y = turn + Math.PI
  kit.box(grand, '#ece5d5', 1.25, 0.05, 0.62); kit.box(grand, '#f3e9d6', 1.12, 0.74, 0.48, 0, 0.04, 0); kit.box(grand, trim, 1.17, 0.03, 0.53, 0, 0.76, 0)
  kit.cut(grand, '#5f646c', [[-0.25, 0], [0.25, 0], [0.16, 0.17], [-0.16, 0.17]], 1.1, 0, 0.79, 0).rotation.y = Math.PI / 2
  for (let i = 0; i < 7; i++) { const x = -0.48 + i * 0.16; for (const y of [0.24, 0.41, 0.58]) kit.box(grand, dice(i, y * 9) < 0.7 ? kit.window : kit.windowOff, 0.065, 0.11, 0.012, x, y, 0.244); kit.box(grand, kit.window, 0.11, 0.11, 0.012, x, 0.06, 0.244); kit.box(grand, '#a8323a', 0.13, 0.025, 0.08, x, 0.175, 0.28) }
  const gold = '#e2b04a'; kit.disk(grand, '#f3e9d6', 0.13, 0.98, 0.53, 0.04, 0.2, 0.13, 14); kit.disk(grand, trim, 0.15, 0.03, 0.53, 1, 0.2, 0.15, 14); kit.lathe(grand, '#6f9a86', [[0.14, 0], [0.13, 0.1], [0.06, 0.2], [0.02, 0.32], [0, 0.34]], 0.53, 1.03, 0.2)
  const clock = kit.group(grand, 0, 0.83, 0.25); for (const [c, r, o] of [[gold, 0.075, 0], ['#fffaf0', 0.06, 0.006]] as const) kit.disk(clock, c, r, 0.02, 0, 0, o, r, 18).rotation.x = Math.PI / 2
  kit.sign(grand, 'GRAND', 0.085, 0, 0.69, 0.262, { bg: '#2b2f37', ink: '#ffdf9a' })

  // ---------- life on the street ----------
  for (const s of [-1, 1]) for (const k of [5.05, 6.45]) { const g = spot(k, s * 0.36); g.rotation.y = 0; kit.flag(g, 0, 0, 0, { h: 0.78 }) }
  // Tables under parasols, on the sunny side.
  for (const [s, off, c] of [[2.1, -0.43, '#d8573c'], [2.5, -0.43, '#f2b632'], [3.35, 0.43, '#3b7ea1'], [3.75, 0.43, '#f6f1e4'], [5.45, -0.45, '#a8323a'], [6, -0.45, '#a8323a']] as const) { const g = spot(s, off); kit.rod(g, '#f4efe2', [0, 0.03, 0], [0, 0.3, 0], 0.008); kit.cone(g, c, 0.15, 0.07, 0, 0.27, 0, 8); kit.disk(g, '#f4efe2', 0.06, 0.012, 0, 0.13, 0); for (const k of [-1, 1]) kit.box(g, '#8a5c3a', 0.04, 0.07, 0.04, k * 0.1, 0.04, 0) }
  // The way down to the metro, at Egertorget.
  { const g = spot(4.25, 0.4); kit.box(g, '#8f9698', 0.3, 0.12, 0.16, 0, 0.03, 0); kit.box(g, '#23262c', 0.24, 0.02, 0.1, 0, 0.14, 0); kit.rod(g, '#5d626b', [0.19, 0.03, 0], [0.19, 0.46, 0], 0.012); const sign = kit.group(g, 0.19, 0.46, 0); sign.rotation.y = -turn; for (const [c, r, o] of [['#ffffff', 0.085, 0], ['#1f4fa3', 0.074, 0.006]] as const) kit.disk(sign, c, r, 0.02, 0, 0, o, r, 20).rotation.x = Math.PI / 2; kit.box(sign, '#ffffff', 0.08, 0.018, 0.012, 0, 0.022, 0.024); kit.box(sign, '#ffffff', 0.018, 0.08, 0.012, 0, -0.04, 0.024) }
  for (const [s, off, coat] of [[6.9, 0.7, '#8a5a9e'], [7.95, 1.4, '#3b7ea1'], [8.4, -0.72, '#5b8f6a'], [9.1, -0.66, '#d8573c'], [3.0, -0.2, '#2f5a54'], [5.3, 0.12, '#e0a63c'], [6.2, -0.16, '#33405a'], [9.6, 0.1, '#c4604a']] as const) { const [x, z] = to(s, off); kit.person(root, x, G + (s < 8 && off > 0.6 ? 0.08 : 0.05), z, { coat, size: 0.5, turn: lerp(0, 6, dice(s, 3)) }) }
}
