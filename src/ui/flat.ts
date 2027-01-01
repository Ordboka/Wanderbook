// How the round earth lies flat on the maps of the Wanderbook and on the small map on a slip.

const rad = Math.PI / 180
/** The earth in kilometres, on the scale of `flat`. */
export const EARTH = 6371 * Math.SQRT2
/** Every place on half a globe, spread out so that all areas are right. What is behind the edge is pushed out to it. */
export function flat(lon: number, lat: number, lon0: number, lat0: number): [x: number, y: number] {
  const l = (lon - lon0) * rad, p = lat * rad, c = lat0 * rad
  const x = Math.cos(p) * Math.sin(l), y = Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l), z = Math.sin(c) * Math.sin(p) + Math.cos(c) * Math.cos(p) * Math.cos(l)
  const k = z > 0 ? 1 / Math.sqrt(1 + z) : 1 / (Math.hypot(x, y) || 1)
  return [x * k, -y * k]
}
