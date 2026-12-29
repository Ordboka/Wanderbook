// A round world to build on. The middle is at the origin and north is up, so a camera with yaw 15 and pitch 50 looks down on 15° east, 50° north.
import * as T from 'three'
import type { Kit, Paint } from './kit'

const rad = Math.PI / 180, UP = new T.Vector3(0, 1, 0)
/** Longer edges than this, in degrees, are cut in two, so that the land follows the curve of the sea. */
const LONG = 4
type LonLat = [lon: number, lat: number]

/** From the middle of the earth to a spot on it. */
export const toward = (lat: number, lon: number, r = 1) => new T.Vector3(Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)).multiplyScalar(r)

export function makeGlobe(kit: Kit, root: T.Object3D, r: number, sea: Paint) {
  kit.mesh(root, new T.SphereGeometry(r, 128, 80), sea)

  /** Land with a coast, `h` high. Every outline is [lon, lat, lon, lat, …]. Those that touch grow together. */
  function land(p: T.Object3D, c: Paint, outlines: number[][], h = 0.12) {
    const pos: number[] = [], nor: number[] = []
    const put = (v: T.Vector3, n: T.Vector3) => { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z) }
    const mid = (a: LonLat, b: LonLat): LonLat => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], long = (a: LonLat, b: LonLat) => Math.hypot(a[0] - b[0], a[1] - b[1])
    // An edge is cut or not whatever triangle it belongs to, so there are no gaps.
    const top = (a: LonLat, b: LonLat, c: LonLat): void => {
      const ab = long(a, b), bc = long(b, c), ca = long(c, a), most = Math.max(ab, bc, ca)
      if (most > LONG) {
        if (most === ab) { const m = mid(a, b); top(a, m, c); return top(m, b, c) }
        if (most === bc) { const m = mid(b, c); top(a, b, m); return top(a, m, c) }
        const m = mid(c, a); top(a, b, m); return top(m, b, c)
      }
      for (const [lon, lat] of [a, b, c]) { const n = toward(lat, lon); put(n.clone().multiplyScalar(r + h), n) }
    }
    const wall = (a: LonLat, b: LonLat): void => {
      if (long(a, b) > LONG) { const m = mid(a, b); wall(a, m); return wall(m, b) }
      const u = toward(a[1], a[0]), v = toward(b[1], b[0]), n = v.clone().sub(u).cross(u).normalize(), low = r - 0.05, high = r + h
      const [a0, b0, a1, b1] = [u.clone().multiplyScalar(low), v.clone().multiplyScalar(low), u.clone().multiplyScalar(high), v.clone().multiplyScalar(high)]
      for (const q of [a0, b0, b1, a0, b1, a1]) put(q, n)
    }
    const spot = (a: LonLat) => `${(a[0] + 540) % 360},${a[1]}`, edge = (a: LonLat, b: LonLat) => [spot(a), spot(b)].sort().join(' '), seen = new Map<string, number>()
    const rings = outlines.map((o) => {
      const ring = Array.from({ length: o.length / 2 }, (_, i): LonLat => [o[i * 2], o[i * 2 + 1]]).filter((b, i, all) => String(b) !== String(all.at(i - 1)))
      if (T.ShapeUtils.isClockWise(ring.map(([a, b]) => new T.Vector2(a, b)))) ring.reverse()
      ring.forEach((b, i) => { const k = edge(ring.at(i - 1)!, b); seen.set(k, (seen.get(k) ?? 0) + 1) })
      return ring
    })
    for (const ring of rings) {
      for (const [a, b, c] of T.ShapeUtils.triangulateShape(ring.map(([a, b]) => new T.Vector2(a, b)), [])) top(ring[a], ring[b], ring[c])
      ring.forEach((b, i) => { const a = ring.at(i - 1)!; if (seen.get(edge(a, b)) === 1) wall(a, b) })
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    return kit.mesh(p, g, c)
  }
  /** Something to stand things on: up is away from the middle of the earth. */
  function stand(p: T.Object3D, lat: number, lon: number, up = 0) {
    const n = toward(lat, lon), g = kit.group(p, ...n.clone().multiplyScalar(r + up).toArray())
    g.quaternion.setFromUnitVectors(UP, n)
    return g
  }
  return { land, stand, at: (lat: number, lon: number, up = 0) => toward(lat, lon, r + up) }
}
