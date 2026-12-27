// Ships of Bygdøy, for the scene and the landmark.
import type * as T from 'three'
import * as THREE from 'three'
import type { Kit, P3 } from '@/engine/kit'

interface Hull { len: number; beam: number; h: number; rise?: number; keel?: number; power?: number; planks: string[]; inside?: string }

/** A planked hull, bow towards +x, keel at y = 0. `rise` lifts the ends, `power` 2 is slim and 4 is a tub. */
export function hull(kit: Kit, p: T.Object3D, { len, beam, h, rise = 0, keel = 0, power = 2.2, planks, inside = '#6d4a30' }: Hull) {
  const N = 22, M = planks.length, pos: number[] = [], col: number[] = [], c = new THREE.Color()
  const at = (i: number, j: number, s: number): P3 => {
    const u = (i / N) * 2 - 1, a = Math.abs(u), v = (j / M) * Math.PI / 2, top = h + rise * a ** 3, low = Math.min(top, keel * a ** 4)
    return [(u * len) / 2, low + (top - low) * (1 - Math.cos(v)), s * (beam / 2) * (1 - a ** power) * Math.sin(v) ** 0.75]
  }
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const q = [at(i, j, s), at(i + 1, j, s), at(i, j + 1, s), at(i + 1, j + 1, s)]
    for (const [order, tone] of [[s > 0 ? [0, 1, 2, 1, 3, 2] : [0, 2, 1, 1, 2, 3], planks[j]], [s > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2], inside]] as [number[], string][]) {
      c.set(tone)
      for (const k of order) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
    }
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

/** The Oseberg ship: low in the middle, and a coiled snake at either end. */
export function vikingShip(kit: Kit, p: T.Object3D, len = 3, { thick = 1, curl = 1 } = {}) {
  const g = kit.group(p), k = len / 3, oak = '#7a4a2a'
  g.scale.setScalar(k)
  hull(kit, g, { len: 2.7, beam: 0.78, h: 0.36, rise: 0.36, keel: 0.4, power: 2.4, planks: ['#5e3820', '#8f5a33', '#7a4a2a', '#9c6539', '#84512e', '#b07a48'] })
  kit.area(g, '#a9784c', [[-1, 0], [-0.6, -0.26], [0.6, -0.26], [1, 0], [0.6, 0.26], [-0.6, 0.26]], { y: 0.17, h: 0.03 })
  for (let i = 0; i < 6; i++) kit.box(g, '#5e3820', 0.05, 0.04, 0.62, -0.75 + i * 0.3, 0.27, 0)
  for (const s of [-1, 1]) {
    const x = s * 1.33, r = 0.2 * curl, cy = 1.28, pts: P3[] = [[s * 1.12, 0.32, 0], [s * 1.33, 0.66, 0], [x + s * 0.13, 0.96, 0]]
    for (let i = 0; i < 17; i++) { const a = (i / 16) * Math.PI * 3.4, q = r * (1 - (i / 16) * 0.72); pts.push([x + s * (0.17 - r) + s * q * Math.cos(a), cy + q * Math.sin(a), 0]) }
    kit.tube(g, oak, pts, 0.052 * thick)
    kit.ball(g, '#d9a75f', 0.075 * thick, x + s * (0.17 - r), cy, 0, 0.075 * thick, 0.07 * thick)
    // The carved strip that climbs the stem.
    kit.tube(g, '#d9a75f', [[s * 1.16, 0.4, 0.045], [s * 1.35, 0.68, 0.05], [x + s * 0.125, 0.96, 0.05], [x + s * 0.17, 1.24, 0.05]], 0.022 * thick)
  }
  kit.rod(g, '#8f5a33', [0, 0.18, 0], [0, 0.75, 0], 0.045)
  return g
}
