// What lies where on a map, for the ear: water, woods, houses, bare land and high ground.
// Read off the finished scene, so that no place has to say it.
import * as T from 'three'
import { parts } from './view'
import type { World } from './world'

/** How much of the ground around a spot is what, each from 0 to 1. `sea` is water that goes on for a while: no stream and no pond. */
export interface Around { sea: number; water: number; wood: number; town: number; open: number; high: number; all: number }
export type Habitat = keyof Around

/** The side of a square, in units. */
const SIDE = 0.8
const WATER = 1, WOOD = 2, TOWN = 4, HIGH = 8, LAND = 16

export class Ground {
  private n: number
  private is: Uint8Array

  constructor(world: World) {
    const { kit } = world, reach = kit.land.reach || 10, n = (this.n = Math.ceil((reach * 2) / SIDE)), is = (this.is = new Uint8Array(n * n)), { scenery, solids } = parts(world)
    const cell = (x: number, z: number) => { const i = Math.floor(x / SIDE + n / 2), j = Math.floor(z / SIDE + n / 2); return i >= 0 && j >= 0 && i < n && j < n ? j * n + i : -1 }
    const wet = solids.map((m) => !!(m.material as T.Material).userData.water), tops = new Float32Array(n * n)
    let most = 0
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const under = scenery.under((i + 0.5 - n / 2) * SIDE, (j + 0.5 - n / 2) * SIDE)
      if (!under) continue
      is[j * n + i] = wet[under.who] ? WATER : LAND
      if (!wet[under.who]) most = Math.max(most, (tops[j * n + i] = under.y))
    }
    if (most > 2) tops.forEach((y, k) => { if (y > most * 0.4) is[k] |= HIGH })
    const v = new T.Vector3()
    for (const m of solids) {
      const { position, normal, color } = m.geometry.attributes as Record<string, T.BufferAttribute>
      const panes = m.material === kit.window || m.material === kit.windowOff
      if (!panes && !(color && normal)) continue
      // Every fourth corner will do. Of all that is green or yellow, only a tree has an underside.
      for (let k = 0; k < position.count; k += 4) {
        if (!panes && !(normal.getY(k) < -0.2 && leafy(color.getX(k), color.getY(k), color.getZ(k)))) continue
        v.fromBufferAttribute(position, k).applyMatrix4(m.matrixWorld)
        const c = cell(v.x, v.z)
        if (c >= 0 && is[c]) is[c] |= panes ? TOWN : WOOD
      }
    }
  }

  /** What is within about `r` of here. What is nearest counts most. */
  around(x: number, z: number, r: number): Around {
    const near = this.share(x, z, Math.max(1, r)), wide = r < 3 ? this.share(x, z, 3) : near
    return { ...near, sea: Math.min(near.water, wide.water) }
  }
  private share(x: number, z: number, r: number) {
    const { n, is } = this, sum = { sea: 0, water: 0, wood: 0, town: 0, open: 0, high: 0, all: 1 }, i0 = x / SIDE + n / 2 - 0.5, j0 = z / SIDE + n / 2 - 0.5, reach = r / SIDE
    let total = 0
    for (let j = Math.max(0, Math.ceil(j0 - reach)); j <= Math.min(n - 1, j0 + reach); j++) for (let i = Math.max(0, Math.ceil(i0 - reach)); i <= Math.min(n - 1, i0 + reach); i++) {
      const w = 1 - Math.hypot(i - i0, j - j0) / reach, k = is[j * n + i]
      if (w <= 0 || !k) continue
      total += w
      if (k & WATER) sum.water += w
      if (k & WOOD) sum.wood += w
      if (k & TOWN) sum.town += w
      if (k & HIGH) sum.high += w
      if ((k & (LAND | WOOD | TOWN)) === LAND) sum.open += w
    }
    if (total) for (const k of ['water', 'wood', 'town', 'open', 'high'] as const) sum[k] /= total
    return sum
  }
}
/** Green, yellow or orange, in the straight numbers that three.js keeps. */
const leafy = (r: number, g: number, b: number) => g > b * 1.25 && g > r * 0.22 && Math.max(r, g) > 0.02
