// Real places on a toy island. North is away from the camera (-z), east is to the right (+x).
import * as T from 'three'

export interface MapScale {
  /** What stands in the middle of the island. */
  center: [lat: number, lon: number]
  /** Scene units per kilometre. A house is about 1 unit. */
  perKm: number
  /** Beyond `near` km from the centre, distances shrink to `far` of their size. Directions stay true, so the
   *  crowded middle gets room and the outskirts still fit. */
  near?: number
  far?: number
  /** Moves the centre away from the middle of the island. */
  shift?: [x: number, z: number]
}

/**
 * `const at = map({ center: [59.913, 10.74], perKm: 6 })`, then `at(59.9075, 10.753)` is the [x, z] of the opera.
 * `at.turn(from, to)` is the rotation.y that makes something facing +z look from one real spot towards another.
 */
export function map({ center: [lat0, lon0], perKm, near = Infinity, far = 1, shift = [0, 0] }: MapScale) {
  const east = 111.32 * Math.cos((lat0 * Math.PI) / 180)
  const at = (lat: number, lon: number): [x: number, z: number] => {
    const x = (lon - lon0) * east, z = (lat0 - lat) * 110.57, km = Math.hypot(x, z)
    const k = perKm * (km > near ? (near + (km - near) * far) / km : 1)
    return [x * k + shift[0], z * k + shift[1]]
  }
  return Object.assign(at, {
    turn(from: [number, number], to: [number, number]) {
      const [a, b] = at(...from), [c, d] = at(...to)
      return Math.atan2(c - a, d - b)
    },
    /** For `locate(at.spot(0.3))`: areas inside this place then only need `coords`. `y` is the ground there, or a function for it. */
    spot: (y: number | ((x: number, z: number) => number) = 0) => (lat: number, lon: number) => {
      const [x, z] = at(lat, lon)
      return new T.Vector3(x, typeof y === 'number' ? y : y(x, z), z)
    },
  })
}

/** For maps of a whole continent, where the earth is round: [x, z] in kilometres from the middle. Distances from there and directions are true (azimuthal equidistant). */
export function azimuthal(lat0: number, lon0: number) {
  const rad = Math.PI / 180, p0 = lat0 * rad
  return (lat: number, lon: number): [x: number, z: number] => {
    const p = lat * rad, l = (lon - lon0) * rad, c = Math.acos(Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l))), k = c < 1e-9 ? 1 : c / Math.sin(c)
    return [6371 * k * Math.cos(p) * Math.sin(l), -6371 * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))]
  }
}
