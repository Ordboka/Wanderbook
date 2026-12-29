// The globe on the front of the logbook, spinning. It lies on top of cover.svg, looks the same and starts from the same side.
import { h } from './dom'

type V = [x: number, y: number, z: number]
interface Line { points: Float32Array; /** Where a country is only cut in two by the edge of the map (180°), there is no border to draw. */ cut: Set<number> }
const rad = Math.PI / 180, SIZE = 520, C = SIZE / 2, R = 200
const LON = 14, LAT = 38, up = Math.sin(LAT * rad), level = Math.cos(LAT * rad)
/** Seconds for one turn. */
const DAY = 70
const on = (lon: number, lat: number): V => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)]

/** Long edges are bent, like everything on a globe. `flat` is in tenths of a degree. */
function ring(flat: number[]): Line {
  const points: number[] = [], cut = new Set<number>()
  for (let i = 0; i < flat.length; i += 2) {
    const [x, y, u = x, v = y] = flat.slice(i, i + 4).map((n) => n / 10), turn = ((((u - x + 180) % 360) + 360) % 360) - 180
    const n = Math.ceil(Math.max(Math.abs(turn), Math.abs(v - y)) / 4) || 1, edge = Math.abs(x) === 180 && Math.abs(u) === 180
    for (let k = 0; k < n; k++) { if (edge) cut.add(points.length / 3 + 1); points.push(...on(x + (turn * k) / n, y + ((v - y) * k) / n)) }
  }
  return { points: new Float32Array(points), cut }
}
const span = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))
const net = [...span(12, (i) => span(37, (k) => on(i * 30, -90 + k * 5))), ...span(5, (i) => span(73, (k) => on(k * 5, -60 + i * 30)))].map((l) => new Float32Array(l.flat()))
const cloud = new Path2D('M8 26a9 9 0 0 1 2-18a14 14 0 0 1 26-3a10 10 0 0 1 17 6a8 8 0 0 1 1 15z')
/** The first three are where cover.svg has them: the middle in the picture, and the size. */
const near = ([[129, 206, 1.15], [225, 406, 1], [390, 318, 1.3]] as const).map(([px, py, k]) => {
  const x = (px - C) / R, y = (C - py) / R, z = Math.sqrt(1 - x * x - y * y), v = y * level + z * up, w = z * level - y * up
  return { lon: Math.atan2(x, w) / rad + LON, lat: Math.asin(v) / rad, k: k / z }
})
const clouds = [...near, { lon: 118, lat: 44, k: 1.2 }, { lon: 135, lat: 12, k: 1.4 }, { lon: 172, lat: 40, k: 1.3 }, { lon: -150, lat: 5, k: 1.4 }, { lon: -115, lat: 52, k: 1.1 }, { lon: -85, lat: 14, k: 1.3 }]

let lands: { colour: string; rings: Line[] }[] | undefined
const load = async () => { lands ??= (await import('./cover.json')).default.map(([colour, rings]) => ({ colour: colour as string, rings: (rings as number[][]).map(ring) })) }

let shine: CanvasGradient | undefined, painter: CanvasRenderingContext2D | undefined
function draw(g: CanvasRenderingContext2D, turned: number) {
  if (painter !== g) {
    painter = g
    shine = g.createRadialGradient(204, 180, 0, 204, 180, 312)
    shine.addColorStop(0, '#ffffff61'); shine.addColorStop(0.45, '#ffffff00'); shine.addColorStop(1, '#0b1c3c99')
  }
  const view = (LON - turned) * rad, cos = Math.cos(view), sin = Math.sin(view)
  let x = 0, y = 0, front = false
  const see = (X: number, Y: number, Z: number) => {
    const a = X * cos - Z * sin, b = Z * cos + X * sin
    x = a; y = Y * level - b * up
    const z = Y * up + b * level
    front = z >= 0
    return z
  }
  g.clearRect(0, 0, SIZE, SIZE)
  g.save()
  g.beginPath(); g.arc(C, C, R, 0, 7); g.clip()
  g.fillStyle = '#3d86ad'; g.fillRect(0, 0, SIZE, SIZE)
  g.lineJoin = 'round'; g.lineWidth = 0.9
  for (const { colour, rings } of lands!) for (const { points, cut } of rings) {
    const fill = new Path2D(), line = new Path2D()
    let any = false, was = false
    for (let i = 0; i < points.length; i += 3) {
      see(points[i], points[i + 1], points[i + 2])
      // What is behind the edge is pushed out to it.
      const k = front ? R : R / (Math.hypot(x, y) || 1), px = C + x * k, py = C - y * k
      i ? fill.lineTo(px, py) : fill.moveTo(px, py)
      was && front && !cut.has(i / 3) ? line.lineTo(px, py) : line.moveTo(px, py)
      any ||= front
      was = front
    }
    if (!any) continue
    g.fillStyle = g.strokeStyle = colour
    g.fill(fill)
    if (cut.size) g.stroke(fill) // closes the seam between the two halves
    g.strokeStyle = '#fff8e4'
    g.stroke(line)
  }
  g.beginPath()
  for (const l of net) for (let i = 0, was = false; i < l.length; i += 3) {
    see(l[i], l[i + 1], l[i + 2])
    was && front ? g.lineTo(C + x * R, C - y * R) : g.moveTo(C + x * R, C - y * R)
    was = front
  }
  g.lineWidth = 1; g.strokeStyle = '#ffffff47'; g.stroke()
  g.fillStyle = '#fff'
  for (const c of clouds) {
    const z = see(...on(c.lon + turned * 0.25, c.lat)), k = c.k * z // the wind takes them along a little faster
    if (z < 0.05) continue
    g.save()
    g.globalAlpha = 0.85 * Math.min(1, z * 4 - 0.2)
    g.translate(C + x * R - 29 * k, C - y * R - 14 * k); g.scale(k, k); g.fill(cloud)
    g.restore()
  }
  g.fillStyle = shine!; g.fillRect(0, 0, SIZE, SIZE)
  g.restore()
}

/** How far it has turned, in degrees. It goes on from there when the cover is seen again. */
let turned = 0
export function globe() {
  const canvas = h('canvas', { 'aria-hidden': 'true' })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return canvas
  const g = canvas.getContext('2d')!
  let last = 0
  const step = (now: number) => {
    if (!canvas.isConnected) return
    turned = (turned + (Math.min(100, last ? now - last : 0) / 1000) * (360 / DAY)) % 1440 // four turns, after which the clouds are back as well
    last = now
    const size = Math.round(Math.min(canvas.offsetWidth, canvas.offsetHeight) * Math.min(2, devicePixelRatio) * (canvas.currentCSSZoom ?? 1))
    if (size) {
      if (canvas.height !== size || canvas.width !== size) canvas.width = canvas.height = size
      g.setTransform(size / SIZE, 0, 0, size / SIZE, 0, 0)
      draw(g, turned)
    }
    requestAnimationFrame(step)
  }
  void load().then(() => requestAnimationFrame(step), () => { /* then it stands still, as in the picture underneath */ })
  return canvas
}
