// The maps in the Wanderbook: the world with its continents, a continent with its countries, a country with its counties, or a county with its towns. As everywhere, white is not found yet and blue is found.
import { countryName, ownName, type Country } from '@/core/language'
import own from '@/core/countries.json'
import type { Progress } from '@/core/progress'
import { address, type Place } from '@/core/registry'
import type { BorderData } from '@/engine/border'
import { called } from './called'
import { h } from './dom'
import { ring, share } from './hud'

type P = [x: number, y: number]
type Box = [left: number, top: number, right: number, bottom: number]
/** The earth in kilometres, on the scale of `flat`. */
const EARTH = 6371 * Math.SQRT2
/** Never closer than this many kilometres from side to side. */
const CLOSEST = 14
const rad = Math.PI / 180
/** Every place on half a globe, spread out so that all areas are right. What is behind the edge is pushed out to it. */
function flat(lon: number, lat: number, lon0: number, lat0: number): P {
  const l = (lon - lon0) * rad, p = lat * rad, c = lat0 * rad
  const x = Math.cos(p) * Math.sin(l), y = Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l), z = Math.sin(c) * Math.sin(p) + Math.cos(c) * Math.cos(p) * Math.cos(l)
  const k = z > 0 ? 1 / Math.sqrt(1 + z) : 1 / (Math.hypot(x, y) || 1)
  return [x * k, -y * k]
}
/** The map everybody knows from school. The poles are infinitely far away on it. */
const mercator = (lon: number, lat: number): P => [lon * rad, -Math.log(Math.tan(Math.PI / 4 + (Math.max(-88, Math.min(88, lat)) * rad) / 2))]
const folder = (place: Place) => place.path.slice(place.path.lastIndexOf('/') + 1)
const around = (points: P[]): Box => points.reduce<Box>(([l, t, r, b], [x, y]) => [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)], [Infinity, Infinity, -Infinity, -Infinity])
/** Twice the area, and the middle. */
function weigh(points: P[]): { size: number; at: P } {
  let size = 0, x = 0, y = 0
  points.forEach(([bx, by], i) => { const [ax, ay] = points.at(i - 1)!, k = ax * by - bx * ay; size += k; x += (ax + bx) * k; y += (ay + by) * k })
  return { size: Math.abs(size), at: size ? [x / size / 3, y / size / 3] : points[0] }
}
/** Half the width of a name on the map, with a little air. */
const pen = document.createElement('canvas').getContext('2d')
function half(text: string) {
  if (!pen) return text.length * 3.5 + 3
  pen.font = `600 13px ${getComputedStyle(document.documentElement).getPropertyValue('--text') || 'sans-serif'}`
  return pen.measureText(text).width / 2 + 3
}
/** Pushes dots that lie on top of each other apart, but not out of the picture. */
function spread(dots: P[], w: number, height: number, least = 21) {
  for (let n = 0; n < 60; n++) for (let i = 0; i < dots.length; i++) {
    for (let j = 0; j < i; j++) {
      const a = dots[i], b = dots[j], dx = a[0] - b[0] || 0.1, dy = a[1] - b[1] || 0.1, d = Math.hypot(dx, dy), push = (least - d) / 2 / d
      if (push > 0) { a[0] += dx * push; a[1] += dy * push; b[0] -= dx * push; b[1] -= dy * push }
    }
    dots[i] = [Math.min(w - 12, Math.max(12, dots[i][0])), Math.min(height - 12, Math.max(12, dots[i][1]))]
  }
}

/** A continent or a country. Without a `place` there is nothing to open yet. */
interface Part { key: string; name: () => HTMLElement; title: string; rings: P[][]; place?: Place; /** Where its name goes, if not in the middle of its largest piece. */ at?: P }
interface View { load(place: Place): Promise<{ parts: Part[]; rest: P[][] }>; box: Box; /** Shows more than the box if there is room, up to here. */ most: Box }
const project = (rings: number[][], scale: number, at: (lon: number, lat: number) => P) => rings.map((r) => Array.from({ length: r.length / 2 }, (_, i) => at(r[i * 2] / scale, r[i * 2 + 1] / scale)))
const europe = (lon: number, lat: number) => flat(lon, lat, 15, 54)
/** The names of the continents, by hand: on this map Greenland is as large as Africa. */
const NAMES: Record<string, P> = { europe: [27, 52], africa: [19, 8], asia: [92, 48], 'north-america': [-100, 45], 'south-america': [-59, -10], oceania: [134, -25], antarctica: [75, -75] }
const VIEWS: Record<string, View> = {
  world: {
    box: [-169 * rad, mercator(0, 80)[1], 191 * rad, mercator(0, -70)[1]], most: [-169 * rad, mercator(0, 84)[1], 191 * rad, mercator(0, -80)[1]],
    load: async ({ children }) => ({ rest: [], parts: Object.entries((await import('./continents.json')).default).map(([key, rings]) => {
      const place = children.find((p) => p.path === key), title = place?.info.name ?? key.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
      return { key, title, place, name: () => h('span', {}, title), rings: project(rings, 10, mercator), at: mercator(...NAMES[key]) }
    }) }),
  },
  europe: {
    box: [europe(-24, 65)[0] - 0.01, europe(25, 71.5)[1], europe(42, 52)[0], europe(25, 34.5)[1]], most: [europe(-24, 65)[0] - 0.06, europe(25, 71.5)[1] - 0.06, europe(50, 52)[0], europe(25, 34.5)[1] + 0.05],
    load: async ({ children }) => {
      const { countries, rest } = (await import('./europe.json')).default
      return { rest: project(rest, 100, europe), parts: Object.entries(countries).map(([code, rings]) => {
        const place = children.find((p) => p.info.code === code), title = countryName(code), { text, lang } = ownName({ name: title, code: code in own ? (code as Country) : undefined })
        return { key: place?.path ?? code, title, place, name: () => h('span', { lang }, text), rings: project(rings, 100, europe) }
      }) }
    },
  },
}
const make = (d: string, name = '', key?: string) => { const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); path.setAttribute('class', name); if (key) path.dataset.path = key; return path }
const within = (ring: P[], [x, y]: P) => ring.reduce((odd, b, i) => { const a = ring.at(i - 1)!; return a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !odd : odd }, false)
/** Where a name lies on its own land, as close to the middle as can be. */
function lying(ring: P[], long: number, w: number, height: number): P | undefined {
  const [l, t, r, b] = around(ring), [mx, my] = weigh(ring).at, x0 = Math.max(l, 0), y0 = Math.max(t, 0), wide = Math.min(r, w) - x0, high = Math.min(b, height) - y0
  if (wide < long * 2 || high < 12) return
  const all = Array.from({ length: 400 }, (_, i): P => [x0 + (wide * ((i % 20) + 0.5)) / 20, y0 + (high * (Math.floor(i / 20) + 0.5)) / 20]).filter(([x, y]) => x > long && x < w - long && y > 8 && y < height - 8)
  return all.sort((p, q) => Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my)).find(([x, y]) => [-0.85, -0.4, 0, 0.4, 0.85].every((k) => [-4, 4].every((d) => within(ring, [x + k * long, y + d]))))
}

/** The world or a continent. What has no page yet is pale, and says so when it is tapped. */
function overlook(el: HTMLElement, place: Place, { load, box, most }: View, progress: Progress, choose: (place: Place) => void) {
  el.classList.add('wide')
  const light = (key?: string) => el.querySelectorAll<HTMLElement>('[data-path]').forEach((e) => e.classList.toggle('lit', e.dataset.path === key))
  el.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') light((e.target as Element).closest<HTMLElement>('[data-path]')?.dataset.path) })
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') light() })
  void load(place).then(({ parts, rest }) => {
    parts.sort((a, b) => +!!a.place - +!!b.place)
    function lay() {
      const W = el.clientWidth, H = el.clientHeight, k = Math.min(W / (box[2] - box[0]), H / (box[3] - box[1]))
      if (W < 40 || H < 40) return
      const w = Math.min(W, (most[2] - most[0]) * k), height = Math.min(H, (most[3] - most[1]) * k)
      // The middle of the box, but never past the end of the map.
      const from = [0, 1].map((i) => Math.min(most[i + 2] - [w, height][i] / k, Math.max(most[i], (box[i] + box[i + 2] - [w, height][i] / k) / 2)))
      const put = ([x, y]: P): P => [(x - from[0]) * k, (y - from[1]) * k], trace = (rings: P[][]) => rings.map((r) => `M${r.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}z`).join('')
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), frame = h('div.frame'), taken: Box[] = []
      svg.setAttribute('viewBox', `0 0 ${w} ${height}`)
      svg.setAttribute('aria-hidden', 'true')
      frame.style.width = `${w}px`
      frame.style.height = `${height}px`
      svg.append(make(trace(rest.map((r) => r.map(put))), 'rest'))
      const drawn = parts.map((part) => ({ ...part, rings: part.rings.map((r) => r.map(put)) }))
      for (const { key, rings, place, title } of drawn) {
        // The line around it is a wider one underneath, so that the borders inside a continent do not show.
        const d = trace(rings), land = make(d, place ? 'open' : 'land', key)
        if (place) land.style.setProperty('--part', `${Math.round(share(progress, place) * 100)}%`)
        land.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'title'), { textContent: title }))
        land.addEventListener('click', () => (place ? choose(place) : light(key)))
        svg.append(make(d, 'coast'), land)
      }
      const names = drawn.map(({ key, name, place, rings, at }) => ({ key, place, set: at && put(at), text: name(), ...rings.map((r) => ({ r, ...weigh(r) })).reduce((a, b) => (b.size > a.size ? b : a)) })).sort((a, b) => +!!b.place - +!!a.place || b.size - a.size).map(({ key, place: open, text, set, r, at }) => {
        const long = half(text.textContent!), on = set ?? lying(r, long, w, height), [mx, my] = on ?? at
        const x = Math.min(w - long - 2, Math.max(long + 2, mx)), y = Math.min(height - 16, Math.max(12, my))
        const free = (on || open) && !taken.some(([l, t, r, b]) => x + long > l && x - long < r && y + 8 > t && y - 8 < b)
        if (free) taken.push([x - long, y - 8, x + long, y + 8])
        const el = h('span.name', { 'data-path': key }, text, !open && h('small', {}, 'No page yet'))
        el.classList.toggle('off', !free)
        el.classList.toggle('open', !!open)
        el.style.left = `${x.toFixed(1)}px`
        el.style.top = `${y.toFixed(1)}px`
        return el
      })
      frame.append(svg, ...names)
      el.replaceChildren(frame)
    }
    new ResizeObserver(lay).observe(el)
  }).catch(console.error)
  return el
}

/** The map for a place, or nothing if its country has no borders on file. `choose` is for a tap on another place. */
export function chart(place: Place, progress: Progress, choose: (place: Place) => void) {
  const [land, county] = address(place), el = h('div.chart')
  if (VIEWS[place.path]) return overlook(el, place, VIEWS[place.path], progress, choose)
  if (!land?.borders) return
  void land.borders().then((data) => draw(el, place, land, county && data[folder(county)] ? county : undefined, data, progress, choose)).catch(console.error)
  return el
}

async function draw(el: HTMLElement, place: Place, land: Place, county: Place | undefined, data: Record<string, BorderData>, progress: Progress, choose: (place: Place) => void) {
  const parts = land.children.filter((p) => data[folder(p)])
  const middle = around(parts.flatMap((p) => data[folder(p)].flatMap((r) => r.flatMap((lat, i): P[] => (i % 2 ? [] : [[r[i + 1], lat]])))))
  const at = (lat: number, lon: number): P => { const [x, y] = flat(lon, lat, (middle[0] + middle[2]) / 2, (middle[1] + middle[3]) / 2); return [x * EARTH, y * EARTH] }
  const outline = (rings: BorderData) => rings.map((r) => Array.from({ length: r.length / 2 }, (_, i) => at(r[i * 2], r[i * 2 + 1])))
  let shapes = parts.map((p) => ({ p, rings: outline(data[folder(p)]) }))
  const whole = around(shapes.filter(({ p }) => !county || p === county).flatMap(({ rings }) => rings.flat()))
  // In a county its towns, in a city its neighbourhoods, and for what has nothing inside whatever is next to it.
  const dots = !county ? [] : (place.children.length || place === county ? [...(place === county ? [] : [place]), ...place.children] : place.parent!.children).filter((p) => p.info.coords)
  const near = around(dots.map((p) => at(...p.info.coords!))), apart = [0, 1].map((i) => (near[i + 2] - near[i]) / (whole[i + 2] - whole[i]))
  // A county shows its whole shape, unless everything in it is in one corner, as in Oslo.
  const box = dots.length < 2 || (place === county && Math.max(...apart) > 0.5) ? whole : near
  if (box !== whole) for (const i of [0, 1] as const) { // some air around the dots, but no more than all of the county
    const mid = (box[i] + box[i + 2]) / 2, half = Math.max(CLOSEST, (box[i + 2] - box[i]) * 1.3) / 2
    if (half * 2 < whole[i + 2] - whole[i]) { box[i] = mid - half; box[i + 2] = mid + half } else { box[i] = whole[i]; box[i + 2] = whole[i + 2] }
  }
  // From close by the borders on the map of the country are too coarse. Every county has a finer one of its own.
  if (county) shapes = await Promise.all(shapes.filter(({ rings }) => { const [l, t, r, b] = around(rings.flat()); return l < box[2] + 30 && r > box[0] - 30 && t < box[3] + 30 && b > box[1] - 30 }).map(async ({ p, rings }) => ({ p, rings: p.border ? outline(await p.border()) : rings })))
  const wide = box[2] - box[0], high = box[3] - box[1]
  el.parentElement?.classList.toggle('tall', wide < high * 0.95)
  el.classList.toggle('near', !!county)

  const tap = (p: Place) => ({ 'data-path': p.path, onclick: () => choose(p) })
  function lay() {
    const w = el.clientWidth, height = el.clientHeight, pad = county ? 26 : 5
    if (w < 40 || height < 40) return
    const k = Math.min((w - pad * 2) / wide, (height - pad * 2) / high), put = ([x, y]: P): P => [w / 2 + (x - (box[0] + box[2]) / 2) * k, height / 2 + (y - (box[1] + box[3]) / 2) * k]
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', `0 0 ${w} ${height}`)
    svg.setAttribute('aria-hidden', 'true')
    const taken: Box[] = [], over: HTMLElement[] = []
    /** The first of these spots where the name is not on top of anything. If there is none, it only shows when pointed at. */
    const name = (p: Place, spots: P[], text: HTMLElement) => {
      const long = half(text.textContent!), free = spots.findIndex(([x, y]) => x - long > 0 && x + long < w && y > 8 && y < height - 8 && !taken.some(([l, t, r, b]) => x + long > l && x - long < r && y + 8 > t && y - 8 < b))
      const [x, y] = spots[Math.max(0, free)]
      if (free >= 0) taken.push([x - long, y - 8, x + long, y + 8])
      text.classList.toggle('off', free < 0 && p !== place)
      text.style.left = `${Math.min(w - long, Math.max(long, x)).toFixed(1)}px`
      text.style.top = `${y.toFixed(1)}px`
      over.push(text)
    }
    const label = (p: Place) => h('span.name', { 'data-path': p.path }, called(p))
    const spot = (p: Place, [x, y]: P) => {
      const dot = h('button.spot', { ...tap(p), tabindex: '-1', title: p.info.name, 'aria-label': p.info.name, 'data-here': p === place }, ring(share(progress, p)))
      dot.style.left = `${x.toFixed(1)}px`
      dot.style.top = `${y.toFixed(1)}px`
      over.push(dot)
      taken.push([x - 9, y - 9, x + 9, y + 9])
    }
    for (const { p, rings } of [...shapes].sort((a, b) => +(a.p === county) - +(b.p === county))) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', rings.map((r) => `M${r.map((q) => put(q).map((n) => n.toFixed(1)).join(' ')).join('L')}z`).join(''))
      path.dataset.path = p.path
      if (p === county) path.classList.add('mine')
      path.style.setProperty('--part', `${Math.round(share(progress, p) * 100)}%`)
      path.addEventListener('click', () => choose(p))
      path.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'title'), { textContent: p.info.name }))
      svg.append(path)
    }
    if (county) {
      const spots = dots.map((p) => put(at(...p.info.coords!)))
      spread(spots, w, height)
      dots.forEach((p, i) => spot(p, spots[i]))
      dots.map((p, i) => ({ p, at: spots[i] })).sort((a, b) => +(b.p === place) - +(a.p === place)).forEach(({ p, at: [x, y] }) => {
        const text = label(p), side = half(text.textContent!) + (p === place ? 13 : 10)
        name(p, [[x + side, y], [x - side, y], [x, y - 17], [x, y + 17]], text)
      })
    } else {
      // What lies too far out for the map has a corner of its own.
      land.children.filter((p) => !data[folder(p)]).forEach((p, i) => { spot(p, [16, 16 + i * 24]); const text = label(p); name(p, [[half(text.textContent!) + 29, 16 + i * 24]], text) })
      shapes.map(({ p, rings }) => ({ p, ...rings.map((r) => weigh(r.map(put))).reduce((a, b) => (b.size > a.size ? b : a)) })).sort((a, b) => b.size - a.size)
        .forEach(({ p, at: [x, y] }) => name(p, [[x, y], ...[9, 17].flatMap((d): P[] => [[x, y - d], [x, y + d], [x - d * 2, y], [x + d * 2, y], [x - d * 2, y - d], [x - d * 2, y + d]])], label(p)))
    }
    el.replaceChildren(svg, ...over)
  }
  new ResizeObserver(lay).observe(el)
}
