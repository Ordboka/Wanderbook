// What two fingers on the glass want.
export interface Finger { x: number; y: number; /** Where it came down. */ x0: number; y0: number }

/** Two fingers that go up or down together tilt the view. Anything else moves, zooms and turns. Undefined as long as it is too early to tell. */
export function gesture(a: Finger, b: Finger): 'tilt' | 'move' | undefined {
  const [p, q] = [a, b].map(({ x, y, x0, y0 }) => ({ x: x - x0, y: y - y0, far: Math.hypot(x - x0, y - y0) })), far = Math.max(p.far, q.far)
  if (far < 8) return
  if (Math.min(p.far, q.far) < 3) return far < 20 ? undefined : 'move' // the other finger may still be on its way
  const upright = (v: typeof p) => Math.abs(v.y) > 1.5 * Math.abs(v.x)
  return upright(p) && upright(q) && p.y * q.y > 0 ? 'tilt' : 'move'
}
/** How far the line between two fingers has turned, in degrees clockwise, from `was` to `now` (radians). */
export const twist = (was: number, now: number) => (Math.atan2(Math.sin(now - was), Math.cos(now - was)) * 180) / Math.PI
