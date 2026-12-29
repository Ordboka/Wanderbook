// What two fingers on the glass want.
export interface Finger { x: number; y: number; /** Where it came down. */ x0: number; y0: number }

/** Two fingers that go up or down together tilt the view. Anything else moves, zooms and turns. Undefined as long as it is too early to tell.
 *  `ms` is how long ago the first of them began to move: phones often report one finger a good stretch ahead of the other. */
export function gesture(a: Finger, b: Finger, ms: number): 'tilt' | 'move' | undefined {
  const [p, q] = [a, b].map(({ x, y, x0, y0 }) => ({ x: x - x0, y: y - y0, far: Math.hypot(x - x0, y - y0) }))
  if (Math.max(p.far, q.far) < 8) return
  if (Math.min(p.far, q.far) < 4) return ms < 120 ? undefined : 'move'
  const upright = (v: typeof p) => Math.abs(v.y) > Math.abs(v.x)
  return upright(p) && upright(q) && p.y * q.y > 0 ? 'tilt' : 'move'
}
/** Fingers that pinch always turn a little. This many degrees is a real twist: the closer together they are, the more a small slip turns them. */
export const slip = (gap: number) => Math.max(8, (16 / (Math.PI * Math.max(1, gap))) * 360)
/** How far the line between two fingers has turned, in degrees clockwise, from `was` to `now` (radians). */
export const twist = (was: number, now: number) => (Math.atan2(Math.sin(now - was), Math.cos(now - was)) * 180) / Math.PI
