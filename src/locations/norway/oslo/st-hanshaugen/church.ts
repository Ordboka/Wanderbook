import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** Gamle Aker church, 2.8 long along x, on the ground at y = 0. The roofs and the tower can come off. */
export function church(kit: Kit, p: T.Object3D, live = true) {
  const stone = '#c9c2b2', pale = '#ddd7c8', dark = '#a59d8d', tiles = '#5b5e66', make = live ? kit.live : kit.group
  const walls = make(p), roofs = make(p), tower = make(p, 0.25, 0.95, 0)
  const gable = (at: T.Object3D, c: string, w: number, h: number, up: number, d: number, x: number, z = 0) => { const m = kit.cut(at, c, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + up], [-w / 2, h]], d, x, 0, z); m.rotation.y = Math.PI / 2; return m }
  // Nave, side aisles, transepts, chancel and a round end to the east.
  gable(walls, stone, 0.78, 0.98, 0.36, 1.5, -0.6); kit.box(walls, stone, 1.4, 0.55, 1.24, -0.62, 0, 0)
  kit.cut(walls, pale, [[-0.36, 0], [0.36, 0], [0.36, 0.92], [0, 1.24], [-0.36, 0.92]], 1.5, 0.35)
  gable(walls, stone, 0.66, 0.78, 0.3, 0.75, 0.95); kit.disk(walls, pale, 0.3, 0.7, 1.32, 0, 0)
  kit.box(walls, dark, 2.2, 0.08, 1.3, -0.25, 0, 0)
  // Thick walls, small round-headed windows.
  const hole = (x: number, y: number, z: number, w = 0.08, h = 0.2) => { kit.box(walls, kit.window, w, h, 0.03, x, y, z); kit.disk(walls, kit.window, w / 2, 0.03, x, y + h, z - 0.015, w / 2, 12).rotation.x = Math.PI / 2 }
  for (const s of [-1, 1]) { for (const x of [-1.12, -0.76, -0.4]) { hole(x, 0.2, s * 0.62); hole(x, 0.74, s * 0.39, 0.07, 0.12) } hole(0.35, 0.42, s * 0.75, 0.1, 0.3); hole(0.98, 0.34, s * 0.33) }
  kit.box(walls, '#5a3b2c', 0.04, 0.36, 0.24, -1.36, 0, 0); kit.box(walls, dark, 0.03, 0.46, 0.34, -1.35, 0, 0); kit.box(walls, kit.window, 0.03, 0.2, 0.09, -1.36, 0.66, 0)
  const pitch = (x: number, y: number, w: number, up: number, len: number, across = false) => {
    const g = kit.group(roofs, x, y, 0), a = Math.atan2(up, w / 2), l = Math.hypot(up, w / 2) + 0.07
    if (!across) g.rotation.y = Math.PI / 2
    for (const s of [-1, 1]) kit.box(g, tiles, l, 0.055, len, (s * w) / 4 + s * 0.02, up / 2 - 0.01, 0).rotation.z = -s * a
  }
  pitch(-0.6, 0.98, 0.78, 0.36, 1.56); pitch(0.35, 0.92, 0.72, 0.32, 1.56, true); pitch(0.97, 0.78, 0.66, 0.3, 0.8)
  for (const s of [-1, 1]) kit.box(roofs, tiles, 1.46, 0.05, 0.34, -0.62, 0.6, s * 0.52).rotation.x = s * 0.42
  kit.cone(roofs, tiles, 0.34, 0.26, 1.34, 0.7, 0, 16)
  // The tower from 1861: broad, square and not in a hurry.
  kit.box(tower, stone, 0.82, 0.78, 0.82); kit.box(tower, pale, 0.88, 0.06, 0.88, 0, 0.74, 0)
  for (const s of [-1, 1]) for (const u of [-0.17, 0.17]) { kit.box(tower, '#4b4640', 0.12, 0.24, 0.03, u, 0.4, s * 0.41); kit.box(tower, '#4b4640', 0.03, 0.24, 0.12, s * 0.41, 0.4, u) }
  kit.cone(tower, tiles, 0.66, 0.62, 0, 0.8, 0, 4).rotation.y = Math.PI / 4
  kit.rod(tower, '#d9a53c', [0, 1.38, 0], [0, 1.68, 0], 0.016); kit.box(tower, '#d9a53c', 0.14, 0.025, 0.025, 0, 1.56, 0)
  return { walls, roofs, tower }
}
