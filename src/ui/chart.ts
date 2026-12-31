// The map next to the contents: a country with its counties, or a county with its towns. Only outlines on paper, from the borders of the country. As everywhere, white is not found yet and blue is found.
import type { Progress } from '@/core/progress'
import { address, type Place } from '@/core/registry'
import type { BorderData } from '@/engine/border'
import { flat } from './atlas'
import { called } from './called'
import { h } from './dom'
import { ring, share } from './hud'

type P = [x: number, y: number]
type Box = [left: number, top: number, right: number, bottom: number]
/** The earth in kilometres, on the scale of `flat`. */
const EARTH = 6371 * Math.SQRT2
/** Never closer than this many kilometres from side to side. */
const CLOSEST = 14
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

/** The map for a place, or nothing if its country has no borders on file. `choose` is for a tap on another place. */
export function chart(place: Place, progress: Progress, choose: (place: Place) => void) {
  const [land, county] = address(place)
  if (!land?.borders) return
  const el = h('div.chart')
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
