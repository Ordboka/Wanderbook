// The small map on a slip: where the thing is that somebody has just tapped, and where they are reading about it. The shores come from scripts/bake-coast.mjs, the first time they are needed.
import { overview, places, trail, type Place } from '@/core/registry'
import { h } from './dom'
import { EARTH, flat } from './flat'

type P = [x: number, y: number]
/** `across` is how many kilometres the map shows at least. An `area`, such as a sea, has its name written on it and no dot. */
export interface Spot { name: string; coords: [lat: number, lon: number]; across?: number; area?: boolean }

const BOX = { south: 53.5, north: 71.6, west: 3.5, east: 32 }, HIGH = 168
/** Is it on the map at all? */
export const charted = ([lat, lon]: [number, number]) => lat > BOX.south && lat < BOX.north && lon > BOX.west && lon < BOX.east
/** Written across the land when there is a lot of it, for whoever does not know which shore is which. */
const LANDS: [string, number, number][] = [['Sweden', 62.3, 15.2], ['Norway', 61.2, 9], ['Finland', 62.8, 26], ['Denmark', 56, 9.2], ['Estonia', 58.8, 25.8], ['Latvia', 56.9, 25.5], ['Lithuania', 55.5, 23.9], ['Germany', 53.8, 11.5], ['Poland', 53.2, 17.5]]

interface Shores { land: number[][]; lakes: number[][] }
let shores: Promise<Shores> | undefined
/** From steps to degrees. */
const walk = (steps: number[]) => { let lat = 0, lon = 0; return steps.map((d, i) => (i % 2 ? (lon += d) : (lat += d)) / 1000) }
const load = () => (shores ??= import('./coast.json').then(({ default: { land, lakes } }) => ({ land: land.map(walk), lakes: lakes.map(walk) })).catch((e) => { shores = undefined; throw e }))

/** Where the reader is: the nearest place around them with a spot of its own. Somebody who reads about a whole country is nowhere in particular. */
const reader = (from: Place) => trail(from).reverse().find((p) => p.info.coords && !overview(p) && p.info.kind !== 'country' && p.parent?.info.kind !== 'city')
/** What can be on the map to go by, the best known first. Neighbourhoods are too close together. */
const towns = () => [...places.values()].filter((p) => p.info.kind === 'city' && p.info.coords && !(p.border && !p.children.length) && p.parent?.info.kind !== 'city').sort((a, b) => b.children.length - a.children.length || a.path.length - b.path.length)
const round = (km: number) => { const ten = 10 ** Math.floor(Math.log10(km)); return [5, 2, 1].map((n) => n * ten).find((n) => n <= km)! }

/** How the map lies on a sheet of this size: `put` is where a spot goes, `k` how many pixels one kilometre is. */
export function frame({ coords, across = 110 }: Spot, here: [number, number] | undefined, w: number, height: number) {
  const lat0 = here ? (coords[0] + here[0]) / 2 : coords[0], lon0 = here ? (coords[1] + here[1]) / 2 : coords[1]
  const at = (lat: number, lon: number): P => { const [x, y] = flat(lon, lat, lon0, lat0); return [x * EARTH, y * EARTH] }
  const a = at(...coords), b = here ? at(...here) : a, k = Math.min(w / across, w / (Math.abs(a[0] - b[0]) * 1.7 || 1), height / (Math.abs(a[1] - b[1]) * 1.5 || 1))
  // What was asked about is in the middle, as long as the reader fits on the map too.
  const mid = [0, 1].map((i) => { const room = Math.max(0, [w, height][i] / 2 / k - Math.abs(a[i] - b[i]) * 1.25); return a[i] + Math.sign(b[i] - a[i]) * Math.max(0, Math.abs(b[i] - a[i]) / 2 - room) })
  return { k, put: (lat: number, lon: number): P => { const [x, y] = at(lat, lon); return [w / 2 + (x - mid[0]) * k, height / 2 + (y - mid[1]) * k] } }
}

/** The map, or nothing if the spot is not on ours. */
export function whereabouts(from: Place, spot: Spot): HTMLElement | undefined {
  if (!charted(spot.coords)) return
  const el = h('div.whereabouts', { role: 'img', 'aria-label': `Map: ${spot.name}` }), home = reader(from), here = home && charted(home.info.coords!) && home.info.name !== spot.name ? home : undefined
  void load().then(({ land, lakes }) => {
    const lay = () => {
      const w = el.clientWidth, height = HIGH
      if (w < 40) return
      const { k, put } = frame(spot, here?.info.coords, w, height), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), names: HTMLElement[] = []
      svg.setAttribute('viewBox', `0 0 ${w} ${height}`)
      for (const [kind, rings] of [['land', land], ['lake', lakes]] as const) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        path.setAttribute('class', kind)
        path.setAttribute('d', rings.map((r) => {
          let l = Infinity, t = Infinity, right = -Infinity, b = -Infinity, last: P | undefined, d = ''
          for (let i = 0; i < r.length; i += 2) {
            const q = put(r[i], r[i + 1]); l = Math.min(l, q[0]); right = Math.max(right, q[0]); t = Math.min(t, q[1]); b = Math.max(b, q[1])
            if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 0.7) continue
            d += `${last ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; last = q
          }
          return right < 0 || l > w || b < 0 || t > height || Math.max(right - l, b - t) < 1 ? '' : `${d}z`
        }).join(''))
        svg.append(path)
      }
      const taken: [number, number, number, number][] = [], inside = ([x, y]: P) => x > 4 && x < w - 4 && y > 4 && y < height - 4
      /** Writes a name on the first of these spots that is free. What has to be there is written anyway. */
      const write = (kind: string, text: string, spots: P[], long: number, must = false) => {
        const fit = (x: number): number => Math.min(w - long - 4, Math.max(long + 4, x)), all = spots.map(([x, y]): P => [must ? fit(x) : x, y])
        const free = all.find(([x, y]) => x - long >= 3 && x + long <= w - 3 && y > 9 && y < height - 9 && !taken.some(([l, t, r, b]) => x + long > l && x - long < r && y + 8 > t && y - 8 < b)) ?? (must ? all[0] : undefined)
        if (!free) return false
        taken.push([free[0] - long, free[1] - 8, free[0] + long, free[1] + 8])
        const name = h(`span.${kind}` as 'span', {}, text); name.style.left = `${free[0].toFixed(1)}px`; name.style.top = `${free[1].toFixed(1)}px`; names.push(name)
        return true
      }
      const dot = (kind: string, [x, y]: P, r: number) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for (const [key, v] of Object.entries({ class: kind, cx: x.toFixed(1), cy: y.toFixed(1), r })) c.setAttribute(key, `${v}`); svg.append(c); taken.push([x - r - 1, y - r - 1, x + r + 1, y + r + 1]) }
      const beside = ([x, y]: P, long: number): P[] => [[x + long + 8, y], [x - long - 8, y], [x, y - 15], [x, y + 15]]
      const spotted = put(...spot.coords), long = spot.name.length * 3.7 + 2, own = here && put(...here.info.coords!)
      if (own) dot('here', own, 4)
      if (!spot.area) dot('it', spotted, 5.5)
      write(spot.area ? 'it.area' : 'it', spot.name, spot.area ? [spotted, [spotted[0], spotted[1] - 18], [spotted[0], spotted[1] + 18]] : beside(spotted, long), long, true)
      if (here && own) write('here', here.info.name, beside(own, here.info.name.length * 3.3 + 2), here.info.name.length * 3.3 + 2)
      // A bar of a round number of kilometres, no longer than a quarter of the map.
      const km = round((w / 4) / k), bar = h('span.bar', {}, `${km} km`); bar.style.width = `${(km * k).toFixed(1)}px`
      taken.push([0, height - 24, km * k + 14, height])
      if (w / k > 420) for (const [name, lat, lon] of LANDS) { const q = put(lat, lon); if (inside(q) && name !== spot.name) write('country', name, [q], name.length * 4.6) }
      let few = 0
      for (const p of towns()) {
        const q = put(...p.info.coords!), half = p.info.name.length * 3 + 2
        if (few > 4 || p === here || p.info.name === spot.name || !inside(q) || taken.some(([l, t, r, b]) => q[0] > l - 3 && q[0] < r + 3 && q[1] > t - 3 && q[1] < b + 3)) continue
        if (write('town', p.info.name, beside(q, half).map(([x, y], i): P => [i < 2 ? x - Math.sign(x - q[0]) * 2 : x, y]), half)) { dot('town', q, 2); few++ }
      }
      el.replaceChildren(svg, ...names, bar)
    }
    new ResizeObserver(lay).observe(el)
  }).catch((e) => { console.error(e); el.remove() })
  return el
}
