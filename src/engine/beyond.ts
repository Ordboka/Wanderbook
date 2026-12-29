// What lies past the border of a place on its own map: whose ground it is, and where a sign to it can hang.
import type * as T from 'three'
import type { LocationInfo } from '@/core/types'
import { dashes, rings, within, type BorderData, type LineData } from './border'
import type { Kit, P2 } from './kit'

/** Another place on the map, and where it is. Only one that is `next` to this one can be visited from here. */
export interface Around { path: string; info: LocationInfo; border: BorderData; next: boolean; /** The place this one is a part of. */ above?: boolean }
/** The other places on the map, and the borders that are not ours. */
export interface NextDoor { around: Around[]; lines: LineData }
/** What a scene knows about its own ground. */
export interface Ground {
  own(x: number, z: number): boolean
  height(x: number, z: number): number
  /** Where real coordinates are out there, if the map is squeezed past its own border. Default: `locate`. */
  find?(lat: number, lon: number): P2
  /** Where no sign may hang, because there is something to read. */
  taken?(x: number, z: number): boolean
  /** For a neighbourhood, which has no real borders to go by: the folder of the place next door that this spot belongs to, or `PARENT`. */
  whose?(x: number, z: number): string | undefined
}
/** What `whose` says about ground that is just more of the place this one is a part of. */
export const PARENT = '..'
/** `spots` is where its sign can hang, the roomiest first. */
export interface Neighbour { path: string; info: LocationInfo; spots: P2[] }

/** The borders of the neighbours are drawn coarsely (see scripts/bake-borders.mjs), so near one this many kilometres do not matter. */
const SLACK = 3
/** How far apart the spots are that get checked, how much room around a sign is plenty, how much is enough, and how far it is to the next spot for it. */
const STEP = 0.7, PLENTY = 4, ENOUGH = 1.4, APART = 3
/** So many spots to try: half of a neighbour may be behind the list of places. */
const MOST = 12
/** Borders between two neighbours are only just darker than the ground there. */
const FAINT = '#7d826f'

export function readBeyond(around: Around[], { own, height, find, taken, whose: named }: Ground, locate: (lat: number, lon: number) => T.Vector3, { land: { inside, reach } }: Kit) {
  const at = (lat: number, lon: number): P2 => { if (find) return find(lat, lon); const v = locate(lat, lon); return [v.x, v.z] }
  const far = around.map(({ border }) => rings(border, at).map((ring) => { const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]); return { ring, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] } })
    .filter(({ box: [l, r, t, b] }) => l < reach && r > -reach && t < reach && b > -reach))
  const [lat, lon] = around[0]?.border[0] ?? [0, 0], a = at(lat, lon), b = at(lat + 0.1, lon), slack = (Math.hypot(a[0] - b[0], a[1] - b[1]) / 11.06) * SLACK
  /** Which neighbour a spot belongs to. Nobody's: our own ground, the sea, and countries that have no page. */
  function whose(x: number, z: number): number {
    if (!inside(x, z) || height(x, z) <= 0 || own(x, z)) return -1
    if (named) { const name = named(x, z); return name === PARENT ? around.findIndex((p) => p.above) : name ? around.findIndex((p) => `/${p.path}`.endsWith(`/${name}`)) : -1 }
    const near = far.map((all) => all.filter(({ box: [l, r, t, b] }) => x > l - slack && x < r + slack && z > t - slack && z < b + slack))
    const hit = near.findIndex((all) => all.some(({ ring }) => within(ring, x, z)))
    if (hit >= 0) return hit
    let best = slack, who = -1
    near.forEach((all, i) => { for (const { ring } of all) for (let k = 0, j = ring.length - 1; k < ring.length; j = k++) {
      const [ax, az] = ring[j], dx = ring[k][0] - ax, dz = ring[k][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - t * dx, z - az - t * dz)
      if (d < best) { best = d; who = i }
    } })
    return who
  }
  // A sign hangs where there is most of the neighbour around it, and a big neighbour has room for more than one try.
  const n = Math.ceil(reach / STEP), wide = 2 * n + 1, whole = Array.from({ length: wide * wide }, (_, k) => { const x = (Math.floor(k / wide) - n) * STEP, z = ((k % wide) - n) * STEP; return inside(x, z, 0.5) && !taken?.(x, z) ? whose(x, z) : -1 })
  const steps = Math.round(PLENTY / STEP), ringed = Array.from({ length: (2 * steps + 1) ** 2 }, (_, k): P2 => [Math.floor(k / (2 * steps + 1)) - steps, (k % (2 * steps + 1)) - steps]).sort((p, q) => Math.hypot(...p) - Math.hypot(...q))
  const apart = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1])
  const neighbours = around.flatMap(({ path, info, next }, i): Neighbour[] => {
    if (!next && !named) return []
    const roomy = whole.flatMap((who, k): { p: P2; room: number }[] => {
      if (who !== i) return []
      const c = Math.floor(k / wide), r = k % wide, edge = ringed.find(([u, v]) => whole[(c + u) * wide + r + v] !== i)
      return [{ p: [(c - n) * STEP, (r - n) * STEP], room: edge ? Math.hypot(...edge) * STEP : PLENTY }]
    }).sort((a, b) => b.room - a.room || Math.hypot(...a.p) - Math.hypot(...b.p))
    const spots: P2[] = []
    for (const { p, room } of roomy) if (spots.length < MOST && room >= ENOUGH && spots.every((q) => apart(p, q) > APART)) spots.push(p)
    // Only a strip at the edge of the map needs no sign. It can still be tapped.
    return spots.length ? [{ path, info, spots }] : []
  })
  /** The borders between the others, `lines`. Ours is there already. */
  const draw = (kit: Kit, parent: T.Object3D, lines: LineData) => dashes(kit, parent, lines.map(([, , p]) => Array.from({ length: p.length / 2 }, (_, i) => at(p[i * 2], p[i * 2 + 1]))), height, {
    color: FAINT, wide: 0.075, lift: 0.045, inside: (x, z) => inside(x, z, 0.3) && height(x, z) > 0 && !own(x, z),
  })
  return { neighbours, draw, whose: (x: number, z: number): string | undefined => { const who = around[whose(x, z)]; return who && (who.next || named) ? who.path : undefined } }
}
