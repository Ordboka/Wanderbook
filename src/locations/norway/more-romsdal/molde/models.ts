// The buildings people know Molde by. All of them have the fjord at -z, like the map.
import * as T from 'three'
import type { Kit, P2 } from '@/engine/kit'

/** The cathedral from 1957: white, a nave with one aisle to the north, the doors to the west (+x), and the tower on its own. */
export function cathedral(kit: Kit, p: T.Object3D) {
  const g = kit.group(p), white = '#f4f1e8', roof = '#6f7f7a'
  kit.box(g, '#b9b4a8', 2.1, 0.1, 0.8, 0, -0.06, 0.02)
  const nave = kit.cut(g, white, [[-0.27, 0], [0.27, 0], [0.27, 0.72], [0, 1.02], [-0.27, 0.72]], 1.6, -0.1, 0.02, -0.06); nave.rotation.y = Math.PI / 2
  for (const s of [-1, 1]) kit.box(g, roof, 1.68, 0.05, 0.44, -0.1, 0.86, -0.06 + s * 0.14).rotation.x = s * 0.838
  kit.box(g, white, 1.5, 0.4, 0.24, -0.12, 0.02, 0.32); kit.box(g, roof, 1.56, 0.05, 0.3, -0.12, 0.42, 0.32).rotation.x = 0.25
  for (let i = 0; i < 7; i++) { kit.box(g, kit.window, 0.08, 0.36, 0.56, -0.74 + i * 0.2, 0.3, -0.06); kit.box(g, kit.window, 0.09, 0.14, 0.26, -0.74 + i * 0.2, 0.16, 0.32) }
  // West front: copper doors and the star of Bethlehem in glass.
  kit.box(g, '#7fae9a', 0.03, 0.3, 0.2, 0.71, 0.02, -0.06); kit.box(g, '#5f8f7c', 0.035, 0.3, 0.012, 0.712, 0.02, -0.06)
  const eye = kit.disk(g, kit.glow('#ffb765', '#6d5f8c'), 0.13, 0.03, 0.705, 0.62, -0.06, 0.13, 12); eye.rotation.z = -Math.PI / 2
  const tower = kit.group(g, 1.0, 0, -0.27)
  kit.box(tower, white, 0.3, 1.95, 0.3, 0, -0.05, 0)
  for (const s of [-1, 1]) for (const k of [-0.07, 0.07]) { kit.box(tower, '#59626b', 0.05, 0.42, 0.31, k, 1.38, 0); kit.box(tower, '#59626b', 0.31, 0.42, 0.05, 0, 1.38, k); void s }
  for (const y of [0.4, 0.8]) kit.box(tower, '#59626b', 0.04, 0.16, 0.31, 0, y, 0)
  for (const s of [-1, 1]) { const c = kit.disk(tower, '#26323c', 0.09, 0.02, 0, 1.2, s * 0.15, 0.09, 14); c.rotation.x = (s * Math.PI) / 2; const e = kit.disk(tower, '#e2b04a', 0.05, 0.025, 0, 1.2, s * 0.15, 0.05, 10); e.rotation.x = (s * Math.PI) / 2 }
  const cap = kit.cone(tower, '#6fae98', 0.24, 0.42, 0, 1.9, 0, 4); cap.geometry.rotateY(Math.PI / 4)
  kit.rod(tower, '#e2b04a', [0, 2.3, 0], [0, 2.5, 0], 0.014); kit.rod(tower, '#e2b04a', [-0.05, 2.43, 0], [0.05, 2.43, 0], 0.012)
  return g
}

/** The town hall from 1966: concrete steps, golden glass, and a garden on the roof. */
export function townhall(kit: Kit, p: T.Object3D) {
  const g = kit.group(p), gold = kit.glow('#ffc05a', '#c79a4e'), grey = '#c9c4b8'
  kit.box(g, grey, 1.3, 0.42, 0.86, 0, -0.04, 0); kit.box(g, gold, 1.31, 0.12, 0.87, 0, 0.16, 0); for (let i = 0; i < 9; i++) kit.box(g, grey, 0.04, 0.34, 0.9, -0.6 + i * 0.15, 0, 0)
  kit.box(g, grey, 0.52, 0.34, 0.8, 0.38, 0.38, 0); kit.box(g, gold, 0.53, 0.12, 0.81, 0.38, 0.47, 0); kit.box(g, '#dcd7ca', 0.58, 0.05, 0.86, 0.38, 0.7, 0)
  // Roof terrace: paving, beds and a low wall.
  kit.box(g, '#dcd7ca', 0.76, 0.03, 0.84, -0.26, 0.38, 0); for (const s of [-1, 1]) kit.box(g, grey, 0.78, 0.09, 0.03, -0.26, 0.39, s * 0.42); kit.box(g, grey, 0.03, 0.09, 0.86, -0.64, 0.39, 0)
  for (const z of [-0.27, 0, 0.27]) kit.box(g, '#4f8a48', 0.62, 0.05, 0.14, -0.26, 0.4, z)
  return g
}

/** Aker Stadion: four stands under one roof, glass corners, and a pitch from east to west. */
export function stadium(kit: Kit, p: T.Object3D) {
  const g = kit.group(p), blue = '#2c5fb0', granite = '#8f8a8c', roof = '#e6e9ec'
  kit.box(g, '#4f9a4a', 1.72, 0.03, 1.02, 0, 0.01, 0); for (let i = 0; i < 4; i++) kit.box(g, '#5fae55', 0.215, 0.034, 1.02, -0.645 + i * 0.43, 0.01, 0)
  const line = (w: number, d: number, x = 0, z = 0) => kit.box(g, '#f6f8f4', w, 0.006, d, x, 0.044, z)
  for (const s of [-1, 1]) { line(1.56, 0.014, 0, s * 0.44); line(0.014, 0.88, s * 0.78); line(0.014, 0.44, s * 0.56); for (const k of [-1, 1]) line(0.22, 0.014, s * 0.67, k * 0.22) }
  line(0.014, 0.88); const c = kit.ring(g, '#f6f8f4', 0.14, 0.007, 0, 0.046, 0); c.rotation.x = Math.PI / 2
  const stand = (len: number, x: number, z: number, turn: number) => {
    const q = kit.group(g, x, 0, z); q.rotation.y = turn // the seats look towards +z
    for (let i = 0; i < 4; i++) kit.box(q, i % 2 ? blue : '#3f74c4', len, 0.1 + i * 0.09, 0.09, 0, 0, -0.05 - i * 0.085)
    kit.box(q, granite, len + 0.06, 0.66, 0.1, 0, -0.05, -0.42); kit.box(q, kit.window, len - 0.06, 0.12, 0.11, 0, 0.3, -0.425)
    kit.box(q, roof, len + 0.1, 0.035, 0.52, 0, 0.62, -0.23).rotation.x = -0.09
  }
  stand(1.76, 0, -0.5, 0); stand(1.76, 0, 0.5, Math.PI); stand(0.94, -0.86, 0, Math.PI / 2); stand(0.94, 0.86, 0, -Math.PI / 2)
  for (const s of [-1, 1]) for (const k of [-1, 1]) {
    kit.box(g, kit.glow('#bfe0ff', '#9fc4d6'), 0.26, 0.5, 0.26, s * 1.06, 0, k * 0.72); kit.box(g, roof, 0.4, 0.035, 0.4, s * 1.08, 0.6, k * 0.74)
    kit.rod(g, '#c4c9ce', [s * 0.98, 0.6, k * 0.64], [s * 0.9, 1.05, k * 0.56], 0.02); const l = kit.box(g, kit.glow('#ffffff', '#eef2f4', 1.6), 0.16, 0.1, 0.03, s * 0.9, 1, k * 0.56); l.lookAt(l.position.clone().multiplyScalar(2).setY(1.6)); kit.halo(g, '#dfeaff', 1.1, s * 0.88, 1.04, k * 0.54, { strength: 0.4 })
  }
  for (const s of [-1, 1]) { const f = kit.group(g, s * 0.79, 0.04, 0); kit.rod(f, '#ffffff', [0, 0, -0.1], [0, 0.11, -0.1], 0.009); kit.rod(f, '#ffffff', [0, 0, 0.1], [0, 0.11, 0.1], 0.009); kit.rod(f, '#ffffff', [0, 0.11, -0.1], [0, 0.11, 0.1], 0.009); kit.box(f, '#dfe6ea', 0.05, 0.09, 0.19, s * 0.04, 0, 0) }
  return g
}

/** The hotel that is called the Sail, and looks like one: a straight mast edge and a belly full of wind towards the fjord. */
export function sail(kit: Kit, p: T.Object3D) {
  const g = kit.group(p), H = 2.3, edge = (y: number) => 0.62 * Math.cos((y / H) * 1.45) ** 0.7 - 0.02
  const line: P2[] = Array.from({ length: 18 }, (_, i) => { const y = (i / 17) * H; return [edge(y), y] })
  const body = kit.cut(g, '#f3f6f7', [[-0.42, 0], ...line, [-0.36, H + 0.14]], 0.34); body.rotation.y = Math.PI / 2
  for (let f = 0; f < 14; f++) { const y = 0.1 + f * 0.15, a = edge(y + 0.05), len = a + 0.32; kit.box(g, f % 4 === 1 ? kit.windowOff : kit.window, 0.365, 0.08, len, 0, y, -(a - 0.36) / 2) }
  kit.box(g, '#8fb6c9', 0.4, H + 0.18, 0.05, 0, 0, 0.42); kit.rod(g, '#dfe6ea', [0, H, 0.4], [0, H + 0.55, 0.4], 0.018)
  return g
}

/** Plassen, the house of jazz and theatre: folded white stone with stairs you can sit on, up over the roof. */
export function plassen(kit: Kit, p: T.Object3D) {
  const g = kit.group(p), stone = '#efece4'
  kit.cut(g, stone, [[-0.62, 0], [0.62, 0], [0.62, 0.62], [0.1, 0.7], [-0.2, 0.42], [-0.62, 0.36]], 0.8)
  kit.box(g, kit.window, 0.7, 0.13, 0.82, 0.2, 0.1, 0); kit.box(g, kit.window, 0.4, 0.12, 0.82, 0.36, 0.4, 0)
  for (let i = 0; i < 7; i++) kit.box(g, i % 2 ? '#dcd8cd' : stone, 0.09, 0.06 + i * 0.055, 0.5, -1.16 + i * 0.085, 0, 0.1)
  for (let i = 0; i < 4; i++) kit.box(g, '#dcd8cd', 0.07, 0.05, 0.6, -0.17 + i * 0.07, 0.42 + i * 0.065, 0)
  kit.rod(g, '#8d929c', [0.4, 0.62, 0.2], [0.4, 0.95, 0.2], 0.014); kit.box(g, '#c8372d', 0.24, 0.1, 0.02, 0.52, 0.84, 0.2)
  return g
}

/** An old log house from the valleys, with grass on the roof. */
export function loghouse(kit: Kit, p: T.Object3D, x: number, y: number, z: number, turn = 0, w = 0.4, d = 0.62, tone = '#8a5f3f') {
  const g = kit.group(p, x, y, z), a = w / 2; g.rotation.y = turn
  kit.box(g, '#8f8b84', w, 0.2, d, 0, -0.17, 0); kit.cut(g, tone, [[-a, 0], [a, 0], [a, 0.26], [0, 0.42], [-a, 0.26]], d, 0, 0.03, 0)
  for (let i = 0; i < 4; i++) kit.box(g, '#6d4830', w + 0.03, 0.012, d + 0.03, 0, 0.08 + i * 0.06, 0)
  for (const s of [-1, 1]) kit.box(g, '#7fa652', a * 1.35, 0.07, d + 0.1, s * a * 0.53, 0.33, 0).rotation.z = -s * 0.66
  kit.box(g, kit.window, 0.08, 0.09, d + 0.02, 0.09, 0.13, 0); kit.box(g, '#4a3224', 0.09, 0.19, d + 0.02, -0.08, 0.03, 0); kit.box(g, kit.window, w + 0.02, 0.08, 0.1, 0, 0.14, 0.12)
  return g
}
/** Krona, the museum's new house: sharp angles in wood that has gone grey, on a base of concrete. */
export function krona(kit: Kit, p: T.Object3D) {
  const g = kit.group(p), wood = '#b39a78'
  kit.box(g, '#a9a69e', 0.9, 0.24, 0.62, 0, -0.18, 0)
  kit.cut(g, wood, [[-0.42, 0], [0.42, 0], [0.42, 0.34], [0.24, 0.72], [0.02, 0.4], [-0.22, 0.58], [-0.42, 0.3]], 0.56, 0, 0.04, 0)
  for (const [x, w] of [[-0.2, 0.26], [0.2, 0.22]]) kit.box(g, kit.window, w, 0.14, 0.58, x, 0.12, 0); kit.box(g, kit.window, 0.86, 0.1, 0.2, 0, 0.14, 0)
  for (let i = 0; i < 6; i++) kit.box(g, '#93795a', 0.012, 0.26, 0.57, -0.38 + i * 0.15, 0.05, 0)
  return g
}
