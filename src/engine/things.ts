// Actors for `touches.ts`: whoever goes through a gallery in the rock or floats below the island.
import * as T from 'three'
import { dice } from './ease'
import type { P3, Paint } from './kit'
import { lantern, orbit, type Corner, type gallery } from './touches'

type Gallery = ReturnType<typeof gallery>

// ---------- in the rock

/** Somebody who walks up and down in a gallery with a lamp in hand. */
export function walker(c: Corner, way: Gallery, look: Parameters<Corner['kit']['person']>[4] = {}, { from = 0.1, to = 0.9, seconds = 46, light = '#ffb85c', at = 0 } = {}) {
  const man = c.kit.person(c.root, 0, 0, 0, { coat: '#5a4a3c', size: 1.3, ...look })
  if (light) lantern(c, man.armR, 0.05, -0.2, 0.05, { color: light })
  c.every((t) => {
    const u = (t / seconds + at) % 1, back = u > 0.5, k = back ? 2 - 2 * u : 2 * u
    way.put(man.g, from + (to - from) * k)
    man.g.rotation.y += back ? -Math.PI / 2 : Math.PI / 2 // people face +z, and the way goes along +x
    man.walk(t * 6, 0.55)
  })
  return man
}
/** Goes through a gallery from one end to the other, again and again. `make` builds each car facing +x; `gap` is from the middle of one to the next. */
export function shuttle(c: Corner, way: Gallery, make: ((g: T.Group) => void)[], { seconds = 14, rest = 6, gap = 0.6, up = 0, back = false } = {}) {
  const cars = make.map((m) => { const g = c.kit.live(c.root); m(g); return g }), all = way.long + gap * cars.length
  c.every((t) => {
    const s = (Math.min(1, (t % (seconds + rest)) / seconds) * all)
    cars.forEach((g, i) => {
      const k = (s - i * gap) / way.long
      g.visible = k > 0.03 && k < 0.97
      if (g.visible) { way.put(g, back ? 1 - k : k, { up }); if (back) g.rotation.y += Math.PI }
    })
  })
}
/** A cart on four wheels with something in it. */
export const cart = (c: Corner, load: Paint, box: Paint = '#6b4a32') => (g: T.Group) => {
  c.kit.cut(g, box, [[-0.17, 0.08], [0.17, 0.08], [0.22, 0.28], [-0.22, 0.28]], 0.24)
  for (let i = 0; i < 6; i++) c.kit.ball(g, load, 0.065, (i % 3 - 1) * 0.11, 0.3 + 0.03 * dice(i), (i < 3 ? -1 : 1) * 0.055)
  for (const x of [-0.11, 0.11]) for (const z of [-0.13, 0.13]) c.kit.disk(g, '#22202b', 0.055, 0.03, x, 0.055, z - 0.015, 0.055, 12).rotation.x = Math.PI / 2
}
/** Cars, trains and whatever else needs a road: a line of dashes on the floor and lamps in the roof. */
export function lights(c: Corner, way: Gallery, n: number, color = '#ffd08a', up = 0.6) {
  for (let i = 0; i < n; i++) { const g = c.kit.group(c.root); way.put(g, (i + 0.5) / n, { up, ahead: false }); lantern(c, g, 0, 0, 0, { color, size: 0.8, strength: 0.55 }) }
}

// ---------- in the air

/** Birds behind one another in a V, or a school of fish. `make` builds one facing +x and gives back how it moves. */
export function flock(c: Corner, n: number, make: (g: T.Group, i: number) => (t: number) => void, { wide = 0.75, ...way }: Parameters<typeof orbit>[2] & { wide?: number } = {}) {
  return orbit(c, (g) => {
    const all = Array.from({ length: n }, (_, i) => { const one = c.kit.live(g), side = i % 2 ? 1 : -1, row = Math.ceil(i / 2); one.position.set(-row * wide, 0, side * row * wide * 0.7); const move = make(one, i); return (t: number) => { one.position.y = 0.09 * Math.sin(t * 1.3 + i * 2); move(t + i * 0.37) } })
    return (t) => { for (const move of all) move(t) }
  }, way)
}

// ---------- on the ground

const RAD = Math.PI / 180
/** The first dry ground from the rim inwards, `turn` degrees from the front. */
export function ashore(c: Corner, turn: number): P3 {
  const a = (c.front + turn) * RAD, at = (r: number): P3 => { const x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, c.top(x, z), z] }
  for (let deep = 0.9; deep > 0.2; deep -= 0.04) { const p = at(c.reach * deep); if (!c.wet(p[0], p[2])) return p }
  return at(c.reach * 0.9)
}
/** Where the lit windows are, or whatever else has one certain paint, for lights of another kind. Call it from `build`, before everything is melted together. */
export function windows(c: Corner, most = 24, paint: T.Material = c.kit.window): P3[] {
  const all: P3[] = [], v = new T.Vector3()
  c.root.traverseVisible((o) => { if (o instanceof T.Mesh && o.material === paint) all.push(o.getWorldPosition(v).toArray()) })
  return all.filter((_, i) => i % Math.ceil(all.length / most) === 0)
}
