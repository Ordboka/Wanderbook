// Where the labels on the map go: by their doors, out of each other's way, and clear of whatever covers the map.
export type Box = [left: number, top: number, right: number, bottom: number]
/** A door's label, `w` wide, or the marker of a sight. `side` is where the label sat last time. */
export interface Spot { x: number; y: number; w: number; side: number; sight?: boolean }

/** Where a door's label may sit, seen from the top of its landmark: above, right, left, below. */
const SIDES = [(_: number) => [0, 0], (w: number) => [w / 2 + 16, 36], (w: number) => [-w / 2 - 16, 36], (_: number) => [0, 78]]
/** A label that fits nowhere is a dot. */
export const DOT = SIDES.length
const TALL = 36

const apart = (a: Box, b: Box) => a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]
const around = (x: number, y: number, r: number): Box => [x - r, y - r, x + r, y + r]

/** How far a round marker has to move so that the panel does not cover half of it. Null if its middle is behind the panel. */
function beside([l, t, r, b]: Box, x: number, y: number): [number, number] | null {
  const R = 14
  if (x < l - R || x > r + R || y < t - R || y > b + R) return [0, 0]
  if (x > r) return [r + R - x, 0]
  if (y < t) return [0, t - R - y]
  if (y > b) return [0, b + R - y]
  return x < l ? [l - R - x, 0] : null
}

/** How far the middle of the bottom of a label or marker is from its spot. Null for a marker that has to hide behind a panel. */
export function offset({ x, y, w, side, sight }: Spot, panels: Box[]): [number, number] | null {
  if (!sight && side < DOT) return SIDES[side](w) as [number, number]
  const low = sight ? 0 : 9, middle = sight ? 13 : 10
  let dx = 0, dy = low
  for (const panel of panels) {
    const out = beside(panel, x + dx, y + dy - middle)
    if (!out) return null
    dx += out[0]; dy += out[1]
  }
  // Moving out from under one panel can end under the next.
  const clear = panels.every((panel) => beside(panel, x + dx, y + dy - middle)?.every((d) => Math.abs(d) <= 1))
  return clear ? [dx, dy] : null
}
function marker(spot: Spot, panels: Box[]): Box | null {
  const at = offset(spot, panels)
  return at && around(spot.x + at[0], spot.y + at[1] - (spot.sight ? 13 : 10), spot.sight ? 13 : 10)
}

/** The best side for every label: 0 to 3, or DOT. */
export function arrange(spots: Spot[], panels: Box[], width: number): number[] {
  const fixed = [...panels, ...spots.filter((s) => s.sight).map((s) => marker(s, panels)).filter((b) => !!b)]
  const dots = spots.map((s) => (s.sight ? null : marker({ ...s, side: DOT }, panels)))
  /** The room a label takes on that side, or null if the edge of the screen would cut it: half a label helps nobody. */
  const place = ({ x, y, w }: Spot, side: number, room: number): Box | null => {
    const [dx, dy] = SIDES[side](w), box: Box = [x + dx - w / 2 - room, y + dy - TALL - room, x + dx + w / 2 + room, y + dy + room]
    return x > 0 && x < width && (box[0] < 0 || box[2] > width) ? null : box
  }

  // Stay put if at all possible: labels that jump about are worse than labels that touch.
  // So if nothing is in the way of anything, the only change is a dot that has room for its label again.
  const sides = spots.map((s) => (s.sight ? 0 : s.side))
  const now = spots.map((s, i) => (s.sight ? null : s.side < DOT ? place(s, s.side, 0) : dots[i]))
  const clear = (i: number, box: Box) => fixed.every((b) => apart(b, box)) && now.every((b, j) => j === i || !b || apart(b, box))
  if (spots.every((s, i) => s.sight || s.side === DOT || (now[i] && clear(i, now[i])))) {
    spots.forEach((s, i) => {
      if (s.sight || s.side < DOT) return
      for (let side = 0; side < DOT; side++) {
        const box = place(s, side, 3)
        if (box && clear(i, box)) { sides[i] = side; now[i] = box; return }
      }
    })
    return sides
  }

  /** Dots that ended up on somebody's label. That label has to make way, so start again with their places kept free. */
  const kept = new Set<number>()
  for (;;) {
    const taken = [...fixed], labels: Box[] = []
    const next = spots.map((spot, i) => {
      if (spot.sight) return 0
      const free = (side: number, room: number) => {
        const box = place(spot, side, room)
        return box && taken.every((b) => apart(b, box)) && [...kept].every((j) => j === i || !dots[j] || apart(dots[j], box)) && box
      }
      let side = spot.side, box = side < DOT && free(side, 0)
      if (!box) for (side = 0; side < DOT && !(box = free(side, 3)); side++);
      if (box) { labels.push(box); taken.push(box) }
      else if (dots[i]) taken.push(dots[i])
      return box ? side : DOT
    })
    const covered = next.findIndex((side, i) => side === DOT && !kept.has(i) && dots[i] && labels.some((l) => !apart(l, dots[i]!)))
    if (covered < 0) return next
    kept.add(covered)
  }
}
