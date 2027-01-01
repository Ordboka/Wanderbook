// Finds the way of a ship over the water of a map. It takes seconds, so the answer is kept in seaways.json: see tools/seaways.mjs.
import * as T from 'three'
import type { P2 } from '@/engine/kit'
import { wayfinder } from '@/engine/wayfinder'

type Ground = (x: number, z: number) => number
/** Somewhere to call at, or without a name only to pass. The last and the first may be at the rim. */
export type Mark = [x: number, z: number, port?: string]

/** What stands in the water of a map by now, as small squares: rocks, quays, bridges, and all that the stories have put there. */
function standing(root: T.Object3D, height: Ground, size: number) {
  const full = new Set<string>(), v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
  const mark = ({ x, y, z }: T.Vector3) => { if (y > 0.03 && y < 1.3 && height(x, z) < 0.005) full.add(`${Math.floor(x / size)},${Math.floor(z / size)}`) }
  const visit = (o: T.Object3D) => {
    if (o.userData.voyage || o.userData.ghost) return
    if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) {
      const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, at = (i: number, to: T.Vector3) => to.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld)
      for (let i = 0; i + 2 < n; i += 3) {
        at(i, a); at(i + 1, b); at(i + 2, c)
        const m = Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / size); if (m > 40) continue // the water itself
        for (let j = 0; j <= m; j++) for (let k = 0; k <= m - j; k++) mark(v.set(0, 0, 0).addScaledVector(a, j / m).addScaledVector(b, k / m).addScaledVector(c, (m - j - k) / m))
      }
    }
    o.children.forEach(visit)
  }
  root.updateMatrixWorld(true)
  visit(root)
  return (x: number, z: number) => full.has(`${Math.floor(x / size)},${Math.floor(z / size)}`)
}

/** Finds the way for a ship: clear of the shore by `room` where there is room, and round everything in `keep` and all that stands in the water of `root`. */
export function pilot(height: Ground, { reach = 24, step = 0.15, room = 0.26, inside = (x: number, z: number) => Math.hypot(x, z) < reach, keep = [] as [x: number, z: number, r: number][], root = undefined as T.Object3D | undefined } = {}) {
  const taken = root ? standing(root, height, 0.12) : () => false
  // Asked for again and again, so the answers are kept, in squares of half a step.
  const cell = step / 2, half = Math.ceil((reach + 2) / cell), row = 2 * half + 1, known = new Int8Array(row * row)
  const wet = (x: number, z: number) => {
    const i = Math.round(x / cell), j = Math.round(z / cell), k = (j + half) * row + i + half
    if (Math.abs(i) > half || Math.abs(j) > half) return false
    if (!known[k]) { const u = i * cell, v = j * cell; known[k] = height(u, v) < 0.005 && !taken(u, v) && keep.every(([a, b, r]) => Math.hypot(u - a, v - b) > r) ? 1 : -1 }
    return known[k] > 0
  }
  const clear = (x: number, z: number, r: number) => [0, 1, 2, 3, 4, 5, 6, 7].every((i) => wet(x + r * Math.cos(i * 0.785), z + r * Math.sin(i * 0.785)))
  const steer = wayfinder((x, z) => (!wet(x, z) ? 6 : !clear(x, z, room / 2) ? 1.2 : clear(x, z, room) ? 0 : 0.35), reach, step, { steep: 0, high: 9, wet: 0, inside })
  /** The nearest water to lie in. */
  const afloat = ([x, z]: Mark): P2 => { for (const r of [room, room / 2, 0]) for (let i = 0; i < 400; i++) { const a = i * 2.4, d = 0.045 * Math.sqrt(i), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (wet(u, v) && clear(u, v, r)) return [u, v] } return [x, z] }
  return (...marks: Mark[]): T.CatmullRomCurve3[] => {
    // An end that lies outside the map moves in to its rim.
    for (const [i, j] of [[0, 1], [marks.length - 1, marks.length - 2]]) { const [a, b, port] = marks[i], [c, d] = marks[j]; for (let k = 0; !port && k < 1; k += 0.01) { const x = a + (c - a) * k, z = b + (d - b) * k; if (inside(x, z)) { marks[i] = [x, z]; break } } }
    const ends = marks.map((_, i) => i).filter((i) => !i || i === marks.length - 1 || marks[i][2]), at = marks.map((m, i) => (inside(m[0], m[1]) && (m[2] || (i && i < marks.length - 1)) ? afloat(m) : [m[0], m[1]] as P2))
    const legs = ends.slice(1).map((end, n) => {
      let way: P2[] = []
      for (let i = ends[n]; i < end; i++) way.push(...steer(at[i], at[i + 1]).slice(i > ends[n] ? 1 : 0))
      // The steps of the grid are smoothed out, as long as there is water under her.
      for (let k = 0; k < 14; k++) way = way.map((p, i) => { if (!i || i === way.length - 1) return p; const [a, b] = [way[i - 1], way[i + 1]], q: P2 = [(a[0] + b[0] + 2 * p[0]) / 4, (a[1] + b[1] + 2 * p[1]) / 4]; return clear(...q, room / 2) || !clear(...p, room / 2) ? q : p })
      return new T.CatmullRomCurve3(way.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
    })
    return legs
  }
}

