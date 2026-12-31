// Where the labels on the map go: by their doors, out of each other's way, and clear of whatever covers the map.
export type Box = [left: number, top: number, right: number, bottom: number]
/** A door: a ring that stays on the place, and a name `w` wide and `h` high next to it. Or the marker of a sight. `side` is where the name sat last time.
 *  A neighbour has no ring, only a sign: `spots` is where it can hang, and `side` says at which one. Null is off the screen. */
export interface Spot { x: number; y: number; w: number; h?: number; side: number; sight?: boolean; /** A country: the sign lies right on it, without a ring. */ flat?: boolean; spots?: ([x: number, y: number] | null)[] }

/** Half the size of a ring and of a sight's marker. */
const RING = 10, SIGHT = 14
/** Half the height of a name that does not say how high it is. */
const HALF = 13
/** Where the middle of a name may sit, seen from the middle of its ring: above, right, left, below. style.css does the same with `data-side`. */
const SIDES = [(_: number, half: number) => [0, -RING - half - 1], (w: number) => [RING + w / 2 + 1, 0], (w: number) => [-RING - w / 2 - 1, 0], (_: number, half: number) => [0, RING + half + 1]]
/** A sign without a ring: right on its place, or half its height up or down, so that it is still on it. */
const FLAT = [() => [0, 0], (_: number, half: number) => [0, -half - 2], (_: number, half: number) => [0, half + 2]] as typeof SIDES
/** A name that fits nowhere is left out. The ring stays, and shows the name when pointed at. */
export const DOT = -1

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

/** How far the middle of the bottom of a ring or marker is from its spot. Null for one that has to hide behind a panel. */
export function offset({ x, y, sight, flat }: Spot, panels: Box[]): [number, number] | null {
  const low = sight ? 0 : flat ? RING : 5, middle = sight ? SIGHT : RING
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
  const at = offset(spot, panels), r = spot.sight ? SIGHT : RING
  return at && around(spot.x + at[0], spot.y + at[1] - r, r)
}

/** The best side for every name: 0 to 3, or DOT. No name goes in front of what is in `keep`. */
export function arrange(spots: Spot[], panels: Box[], width: number, keep: Box[] = []): number[] {
  const marks = spots.map((s) => (s.spots ? null : marker(s, panels)))
  /** The room a name takes on that side, or null if its ring is hidden or the edge of the screen would cut it: half a name helps nobody. */
  const place = (i: number, side: number, room: number): Box | null => {
    const own = spots[i].spots
    if (own) {
      const at = own[side], half = spots[i].w / 2
      return at && at[0] > half && at[0] < width - half ? [at[0] - half - room, at[1] - HALF - room, at[0] + half + room, at[1] + HALF + room] : null
    }
    const mark = marks[i], { x, w } = spots[i], tall = spots[i].h ? spots[i].h / 2 : HALF
    if (!mark || side === DOT) return null
    const [dx, dy] = (spots[i].flat ? FLAT : SIDES)[side](w, tall), cx = (mark[0] + mark[2]) / 2 + dx, cy = (mark[1] + mark[3]) / 2 + dy
    const box: Box = [cx - w / 2 - room, cy - tall - room, cx + w / 2 + room, cy + tall + room]
    return x > 0 && x < width && (box[0] < 0 || box[2] > width) ? null : box
  }
  const names: (Box | null)[] = spots.map((s, i) => (s.sight ? null : place(i, s.side, 0)))
  const clear = (i: number, box: Box) => panels.every((p) => apart(p, box)) && keep.every((p) => apart(p, box)) && [marks, names].every((all) => all.every((b, j) => j === i || !b || apart(b, box)))

  // Stay put if at all possible: names that jump about are worse than names that touch.
  // So if nothing is in the way of anything, the only change is a ring that has room for its name again.
  const settled = spots.every((s, i) => s.sight || s.side === DOT || (names[i] && clear(i, names[i])))
  if (!settled) names.fill(null)
  return spots.map((s, i) => {
    if (s.sight) return 0
    if (settled && s.side !== DOT) return s.side
    for (const side of [s.side, ...(s.spots ?? (s.flat ? FLAT : SIDES)).keys()]) {
      const box = place(i, side, side === s.side ? 0 : 3)
      if (box && clear(i, box)) { names[i] = box; return side }
    }
    return DOT
  })
}
