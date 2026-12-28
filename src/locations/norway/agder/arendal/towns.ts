// The houses along the coast. They stand still; the stories are in scene.ts.
import type * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { slate, tile, white } from './models'
import { height, sites } from './land'

const pale = [white, white, white, '#fbf1da', white, '#f3dfa6', white, '#e6eef0']
/** `clear` says where a house would stand in the road or the river. Returns where the houses are. */
/** The house on the island in front of Arendal. The scene builds it, because somebody is at home. */
export const ISLAND_HOUSE: P2 = [-3.2, 1.67]

export function towns(kit: Kit, root: T.Object3D, clear: (x: number, z: number) => boolean) {
  const homes: P2[] = []
  const home = (x: number, z: number, turn = 0, w = 0.3, color = pale[Math.floor(dice(x * 3, z) * 8)], floors = 1, y = height(x, z)) => { if (!clear(x, z)) return; homes.push([x, z]); if (Math.hypot(x - ISLAND_HOUSE[0], z - ISLAND_HOUSE[1]) < 0.1) return; kit.house(root, color, x, z, { w, d: w * 1.15, h: w * (floors > 1 ? 1.05 : 0.72), floors, turn, y: y - 0.02, roof: dice(z, x) > 0.35 ? tile : slate, chimney: dice(x, 3) > 0.5, door: w > 0.28 }) }
  const row = (s: { x: number; z: number }, list: [number, number, number?, number?, string?, number?][]) => { for (const [dx, dz, turn, w, c, f] of list) home(s.x + dx, s.z + dz, turn, w, c, f) }
  const quay = (x: number, z: number, w: number, d: number, y = 0.2) => { kit.box(root, '#b9ab98', w, 0.34, d, x, y - 0.31, z) }

  // ---------- Arendal: Tyholmen to the left of the inner harbour, the newer town to the right ----------
  const A = sites.arendal
  kit.box(root, '#d3c8b6', 1.5, 0.02, 0.36, A.x + 0.2, 0.195, A.z - 0.1)
  quay(A.x - 0.24, A.z + 0.55, 0.12, 1.05); quay(A.x + 0.66, A.z + 0.55, 0.12, 1.05); quay(A.x + 0.2, A.z + 0.03, 1.02, 0.1)
  // The merchant's house that became a town hall: three floors, white, with a wide front to the water.
  { const g = kit.group(root, A.x - 0.62, 0.2, A.z + 0.28), W = 0.62, D = 0.46
    kit.box(g, white, W, 0.62, D); kit.box(g, '#d8d2c4', W + 0.04, 0.05, D + 0.04, 0, 0, 0); kit.box(g, '#f1ebdc', W + 0.07, 0.035, D + 0.07, 0, 0.62, 0)
    const roof = kit.cone(g, slate, 0.5, 0.2, 0, 0.65, 0, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.8)
    for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) { if (f || i !== 2) { kit.box(g, kit.window, 0.06, 0.11, 0.02, -0.24 + i * 0.12, 0.08 + f * 0.19, D / 2) } if (i < 4) kit.box(g, i % 2 ? kit.window : kit.windowOff, 0.02, 0.11, 0.06, W / 2, 0.08 + f * 0.19, -0.16 + i * 0.107) }
    kit.box(g, '#3f6b5a', 0.08, 0.15, 0.025, 0, 0.03, D / 2); kit.cut(g, white, [[-0.13, 0], [0.13, 0], [0, 0.08]], 0.03, 0, 0.65, D / 2 + 0.02) }
  row(A, [[-1.15, 0.62, 0.2], [-0.82, 0.76, 0.05], [-0.48, 0.78, -0.1, 0.27], [-1.42, 0.3, 0.5], [-1.1, 0.2, 0.1], [-1.45, -0.12, 0.3], [-1.08, -0.2, 0, 0.32, undefined, 2], [-0.72, -0.2, 0.1], [-1.3, -0.55, 0.2], [-0.92, -0.58, -0.1], [-0.5, -0.5, 0.05, 0.32, undefined, 2]])
  for (const [dx, dz, w, h, d, c, t] of [[0.92, 0.72, 0.34, 0.42, 0.3, '#e8c9a0', 0], [0.94, 0.34, 0.34, 0.5, 0.34, '#f1e3cd', 0], [1.36, 0.55, 0.36, 0.42, 0.4, '#c98d6a', 0.1], [1.4, 0.1, 0.4, 0.55, 0.32, '#e6d9c3', 0], [-0.12, -0.42, 0.36, 0.42, 0.28, '#f1e3cd', 0], [0.3, -0.44, 0.4, 0.5, 0.3, '#d9e2e4', 0]] as [number, number, number, number, number, string, number][]) kit.block(root, c, w, h, d, A.x + dx, A.z + dz, { y: 0.18, turn: t })
  // Trinity church, red brick, with a very tall spire.
  { const g = kit.group(root, A.x + 0.98, 0.18, A.z - 0.52), brick = '#a4503c'
    kit.house(g, brick, 0, -0.18, { w: 0.34, d: 0.62, h: 0.36, pitch: 0.75, roof: '#4f6b62', chimney: false, door: false }); kit.box(g, brick, 0.2, 0.72, 0.2, 0, 0, 0.2); kit.cone(g, '#4f8272', 0.155, 0.75, 0, 0.72, 0.2, 4).rotation.y = Math.PI / 4
    kit.box(g, '#2f2a30', 0.07, 0.13, 0.02, 0, 0, 0.3); kit.box(g, kit.window, 0.05, 0.16, 0.02, 0, 0.32, 0.3); kit.ball(g, '#e2b04a', 0.02, 0, 1.49, 0.2) }
  row(A, [[0.55, -0.82, 0, 0.28], [0.1, -0.86, 0.1, 0.28], [-0.32, -0.88, 0], [1.42, -0.62, -0.2], [1.5, -0.28, -0.1, 0.28]])
  for (const [dx, dz] of [[-0.24, 0.12], [-0.24, 0.9], [0.66, 0.12], [0.66, 0.9]]) kit.lamp(root, A.x + dx, A.z + dz, 0.22, 0.32)
  kit.flag(root, A.x - 1.35, 0.2, A.z + 0.85, { h: 0.6 }).scale.setScalar(0.7)

  // ---------- Grimstad ----------
  row(sites.grimstad, [[-0.8, 0.6, 0.3], [-0.42, 0.72, 0.1], [-0.85, 0.15, 0.4], [-0.45, 0.2, 0.1, 0.32, white, 2], [-0.8, -0.35, 0.2], [-0.36, -0.3, 0], [0.12, -0.45, 0.1, 0.3, undefined, 2], [0.55, -0.4, -0.1], [0.92, -0.05, -0.2], [-0.5, -0.75, 0.1], [0.36, -0.82, 0]])
  { const g = kit.group(root, sites.grimstad.x - 0.02, 0.18, sites.grimstad.z - 0.95); kit.house(g, white, 0, -0.1, { w: 0.3, d: 0.42, h: 0.3, roof: slate, chimney: false, door: false }); kit.box(g, white, 0.15, 0.5, 0.15, 0, 0, 0.14); kit.cone(g, slate, 0.12, 0.3, 0, 0.5, 0.14, 4).rotation.y = Math.PI / 4 }
  // ---------- the hill around the fjord in Tvedestrand ----------
  row(sites.tvede, [[-0.75, 0.5, 0.3], [-0.42, 0.62, 0.1, 0.27], [0.8, 0.5, -0.3], [-0.85, 0.08, 0.3], [0.9, 0.05, -0.2, 0.32, undefined, 2], [-0.7, -0.4, 0.1, 0.3, undefined, 2], [-0.2, -0.6, 0], [0.25, -0.62, 0, 0.3, undefined, 2], [0.68, -0.45, -0.1]])
  // ---------- Lyngør: every house has the sea at the door ----------
  const { lyngA: L, lyngB: M } = sites
  for (const [s, list] of [[L, [[-0.42, 0.02, 0.1], [-0.14, -0.1, 0], [0.16, 0.0, -0.1], [0.44, -0.08, -0.2]]], [M, [[-0.3, -0.08, 0.2], [0.0, 0.02, 0], [0.3, -0.08, -0.2]]]] as [typeof L, [number, number, number][]][]) for (const [dx, dz, t] of list) home(s.x + dx, s.z + dz, t, 0.25, white, 1, 0.16)
  for (const [s, dx] of [[L, -0.3], [L, 0.3], [M, 0]] as [typeof L, number][]) { kit.box(root, '#a88560', 0.1, 0.03, 0.34, s.x + dx, 0.09, s.z + s.d + 0.1); for (const k of [-1, 1]) kit.rod(root, '#7d5f44', [s.x + dx + k * 0.04, -0.1, s.z + s.d + 0.25], [s.x + dx + k * 0.04, 0.14, s.z + s.d + 0.25], 0.012) }
  // Farms and summer houses between the towns.
  for (let i = 0; i < 80; i++) { const x = -14.5 + 29 * dice(i, 41), z = -3.6 + 6.6 * dice(i, 42), y = height(x, z); if (y < 0.12 || y > 0.55 || Object.values(sites).some((s) => Math.abs(x - s.x) < s.w + 0.35 && Math.abs(z - s.z) < s.d + 0.35) || Math.max(...[[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]].map(([a, b]) => Math.abs(height(x + a, z + b) - y))) > 0.07 || homes.some(([a, b]) => Math.hypot(a - x, b - z) < 0.45)) continue; home(x, z, dice(i, 5) * 3, 0.24, dice(i, 8) > 0.6 ? '#b8402f' : white) }
  return homes
}
