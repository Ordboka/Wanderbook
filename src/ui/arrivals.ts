// How a place comes into view. Each of these covers the whole screen at 0 and is gone at 1. What it is made of belongs
// to the place: rain on the glass, a curtain, a train that has to pass first. All of it is drawn, nothing is a picture.
import { TAU, dice, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import type { Noise } from './noises'

type C = CanvasRenderingContext2D
/** Draws moment `k`, from 0 (nothing to see but this) to 1 (gone), on an empty canvas. */
export interface Opening { seconds: number; /** What it sounds like, in time with the drawing. */ noise: Noise; draw(c: C, k: number): void }
/** Made for a screen of this size, just before it is needed. */
export type Arrival = (w: number, h: number) => Opening

/** The same arrival with another sound, for a door that is made of something else. */
export const hear = (noise: Noise, arrival: Arrival): Arrival => (w, h) => ({ ...arrival(w, h), noise })

/** Something that is drawn once and then used in every frame. */
function sheet(w: number, h: number, paint: (c: C) => void) {
  const el = document.createElement('canvas')
  el.width = Math.max(1, Math.ceil(w)); el.height = Math.max(1, Math.ceil(h))
  paint(el.getContext('2d')!)
  return el
}
const fill = (c: C, w: number, h: number, ...colours: string[]) => { const g = c.createLinearGradient(0, 0, 0, h); colours.forEach((v, i) => g.addColorStop(colours.length > 1 ? i / (colours.length - 1) : 0, v)); c.fillStyle = g; c.fillRect(0, 0, w, h) }
/** From here on, whatever is drawn makes a hole. */
const rub = (c: C) => { c.globalCompositeOperation = 'destination-out' }
const disc = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill() }
/** A soft round spot: solid in the middle, nothing at the edge. */
function glowing(c: C, x: number, y: number, r: number, colour: string, core = 0) { if (r <= 0) return; const g = c.createRadialGradient(x, y, r * core, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, `${colour.slice(0, 7)}00`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
const shape = (c: C, points: number[][], close = true) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath() }
/** Fine grain, so that a big surface is not flat. */
function grain(c: C, w: number, h: number, colour: string, n = 900, size = 2) { c.fillStyle = colour; for (let i = 0; i < n; i++) c.fillRect(dice(i, 1) * w, dice(i, 2) * h, size * (0.5 + dice(i, 3)), size * (0.5 + dice(i, 4))) }

// ---------- on the glass

/** Rain on a window. The drops run down, and each wipes a clean track. */
export const rain = (top = '#8fa1ab', low = '#b9c6cb'): Arrival => (w, h) => {
  const n = Math.round(w / 17), glass = sheet(w, h, (c) => { fill(c, w, h, top, low); for (let i = 0; i < w / 2.2; i++) { const x = dice(i, 5) * w, y = dice(i, 6) * h, r = 1 + 3.4 * dice(i, 7) ** 2; c.fillStyle = '#5d707c55'; disc(c, x, y + 0.8, r); c.fillStyle = '#ffffff8c'; disc(c, x - r * 0.25, y - r * 0.3, r * 0.55) } })
  return { seconds: 1.9, noise: 'rain', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0.62, 1)
    c.drawImage(glass, 0, 0)
    c.globalAlpha = 1
    const drops = Array.from({ length: n }, (_, i) => { const u = part(k, dice(i, 1) * 0.5, dice(i, 1) * 0.5 + 0.3 + 0.18 * dice(i, 2)); return { x: ((i + dice(i, 3)) / n) * w, y: u * u * (h + 60) - 30, r: 6 + 9 * dice(i, 4) } })
    rub(c)
    c.lineCap = 'round'
    for (const [i, { x, y, r }] of drops.entries()) { c.lineWidth = r * 2.1; c.beginPath(); c.moveTo(x, -20); for (let v = 0; v < y; v += 24) c.lineTo(x + Math.sin(v * 0.02 + i) * 5, v); c.stroke() }
    c.globalCompositeOperation = 'source-over'
    if (k > 0) for (const [i, { x, y, r }] of drops.entries()) { const u = x + Math.sin(y * 0.02 + i) * 5; c.fillStyle = '#eef5f8b0'; disc(c, u, y, r); c.fillStyle = '#ffffff'; disc(c, u - r * 0.3, y - r * 0.35, r * 0.28) }
  } }
}
/** Frost on a window, melting from the middle, or from where `x`, `y` says. The ferns at the edges hold on longest. */
export const frost = ({ tint = '#dcebf4', x = 0.5, y = 0.5 } = {}): Arrival => (w, h) => {
  const far = Math.hypot(w, h) * 0.62
  const ice = sheet(w, h, (c) => {
    fill(c, w, h, '#f3f9fc', tint)
    c.lineCap = 'round'
    const fern = (px: number, py: number, a: number, long: number, deep: number) => {
      const qx = px + Math.cos(a) * long, qy = py + Math.sin(a) * long
      c.lineWidth = 0.6 + deep * 0.7; c.strokeStyle = deep > 1 ? '#ffffff' : '#ffffffb8'
      c.beginPath(); c.moveTo(px, py); c.lineTo(qx, qy); c.stroke()
      if (deep > 0) for (let i = 1; i < 9; i++) for (const s of [-1, 1]) fern(px + ((qx - px) * i) / 9, py + ((qy - py) * i) / 9, a + s * 0.95, long * 0.34 * (1 - i / 11), deep - 1)
    }
    c.shadowColor = '#8fb4cc'; c.shadowBlur = 3
    for (let i = 0; i < 26; i++) { const e = i % 4, u = dice(i, 2), [px, py, a] = [[u * w, h, -Math.PI / 2], [0, u * h, 0], [w, u * h, Math.PI], [u * w, 0, Math.PI / 2]][e]; fern(px, py, a + (dice(i, 3) - 0.5) * 1.1, Math.min(w, h) * (0.3 + 0.3 * dice(i, 4)), 2) }
  })
  const holes = Array.from({ length: 44 }, (_, i) => { const a = dice(i, 1) * TAU, d = dice(i, 5) ** 0.7; return { x: x * w + Math.cos(a) * d * far, y: y * h + Math.sin(a) * d * far, d, r: far * (0.24 + 0.2 * dice(i, 6)) } })
  return { seconds: 1.7, noise: 'frost', draw(c, k) {
    c.drawImage(ice, 0, 0)
    rub(c)
    for (const o of holes) glowing(c, o.x, o.y, o.r * smooth(part(k, 0.06 + o.d * 0.5, 0.56 + o.d * 0.44)) * 1.3, '#000000ff', 0.35)
    glowing(c, x * w, y * h, far * 1.8 * ramp(k, 0.4, 1) ** 1.6, '#000000ff', 0.6)
  } }
}
/** Warm breath on a cold window, and a finger that draws something in it before a sleeve wipes it all away. */
export const steamed = (colour = '#cfc3b4', drawing: [number, number][] = heart): Arrival => (w, h) => {
  const s = Math.min(w, h) * 0.3, pen = drawing.map(([x, y]) => [w / 2 + x * s, h * 0.46 + y * s])
  const glass = sheet(w, h, (c) => { fill(c, w, h, colour, '#e9e2d6'); grain(c, w, h, '#ffffff55', w, 3) })
  return { seconds: 2, noise: 'finger', draw(c, k) {
    c.drawImage(glass, 0, 0)
    rub(c)
    c.lineCap = c.lineJoin = 'round'
    c.lineWidth = s * 0.13
    const n = pen.length * part(k, 0, 0.42)
    if (n > 1) { shape(c, pen.slice(0, Math.ceil(n)), false); c.stroke() }
    const u = part(k, 0.46, 0.96) * 4, r = h * 0.16
    c.lineWidth = r * 2.1
    if (u > 0) { c.beginPath(); for (let i = 0; i <= u * 30; i++) { const v = i / 30, row = Math.floor(v), f = smooth(v - row), px = row % 2 ? lerp(w + r, -r, f) : lerp(-r, w + r, f), py = h * (0.12 + 0.25 * Math.min(3, row + ramp(f, 0.8, 1))); if (i) c.lineTo(px, py); else c.moveTo(px, py) } c.stroke() }
  } }
}
const heart = Array.from({ length: 41 }, (_, i): [number, number] => { const a = (i / 40) * TAU; return [(16 * Math.sin(a) ** 3) / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17] })
/** Wet snow on a pane: it loses its grip and slides off in pieces. */
export const snowy = (colour = '#f4f8fb', shade = '#c9d9e6'): Arrival => (w, h) => {
  const n = Math.max(4, Math.round(w / 230)), snow = sheet(w, h * 1.3, (c) => { fill(c, w, h * 1.3, colour, colour, shade); grain(c, w, h * 1.3, '#b9cddc66', 1400, 2.4); grain(c, w, h * 1.3, '#ffffff', 1400, 3) })
  return { seconds: 1.7, noise: 'snow', draw(c, k) {
    for (let i = 0; i < n; i++) {
      const x0 = (i / n) * w, x1 = ((i + 1) / n) * w + 1, u = part(k, dice(i, 2) * 0.42, dice(i, 2) * 0.42 + 0.56), y = u ** 2.4 * h * 1.25
      if (u >= 1) continue
      c.save()
      c.beginPath(); c.moveTo(x0, h * 2); c.lineTo(x0, y - 40 * u)
      for (let j = 0; j <= 30; j++) c.lineTo(lerp(x0, x1, j / 30), y - (u ? (30 * Math.sin((j / 30) * Math.PI) ** 0.6 + 11 * Math.sin(j * 0.6 + i * 3) + 5 * Math.sin(j * 1.7 + i)) * Math.min(1, u * 5) : 40))
      c.lineTo(x1, h * 2); c.closePath(); c.clip()
      c.drawImage(snow, 0, y - 45)
      c.restore()
    }
    c.fillStyle = '#ffffff'
    for (let i = 0; i < 40; i++) { const u = part(k, dice(i, 7) * 0.6, dice(i, 7) * 0.6 + 0.4); if (u > 0 && u < 1) disc(c, dice(i, 8) * w, u * u * h * 1.1, 2 + 6 * dice(i, 9)) }
  } }
}

// ---------- weather and light

/** Banks of mist that drift apart. */
export const misty = (colour = '#e6edf0', below = '#cdd9df'): Arrival => (w, h) => {
  const d = Math.max(w, h), puff = sheet(256, 256, (c) => glowing(c, 128, 128, 128, `${colour}ff`, 0.15))
  const banks = Array.from({ length: 34 }, (_, i) => ({ x: dice(i, 1) * w, y: ((i % 7) / 6) * h, r: d * (0.2 + 0.14 * dice(i, 3)), way: dice(i, 1) < 0.5 ? -1 : 1, slow: dice(i, 4) }))
  return { seconds: 2.1, noise: 'mist', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0, 0.55)
    fill(c, w, h, colour, below)
    for (const b of banks) { const u = part(k, 0.12 * b.slow, 0.78 + 0.22 * b.slow); c.globalAlpha = 1 - smooth(part(u, 0.25, 1)); const r = b.r * (1.2 + 0.5 * u); c.drawImage(puff, b.x + b.way * u * u * d * 0.75 - r, b.y - r * 0.55, r * 2, r * 1.1) }
    c.globalAlpha = 1
  } }
}
/** Dark, until mirrors on the mountain find the town. */
export const mirrors = (dark = '#26384f', sun = '#ffe7a3'): Arrival => (w, h) => {
  const from = [0.62, 0.74, 0.86].map((x) => [x * w, -h * 0.04]), sky = sheet(w, h, (c) => fill(c, w, h, '#4b6583', dark, '#1c2a3e')), d = Math.hypot(w, h)
  return { seconds: 2.3, noise: 'mirrors', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0.72, 1)
    c.drawImage(sky, 0, 0)
    c.globalAlpha = 1
    const wide = 0.03 + 1.1 * ramp(k, 0.5, 0.95) ** 1.5
    const beam = (i: number) => { const on = ramp(k, i * 0.09, i * 0.09 + 0.12), [x, y] = from[i], a = Math.PI * (0.5 + 0.13 + 0.05 * i) + 0.42 * (1 - ramp(k, 0.05, 0.5)) * (i - 1.4); shape(c, [[x, y], [x + Math.cos(a - wide) * d * 1.6 * on, y + Math.sin(a - wide) * d * 1.6 * on], [x + Math.cos(a + wide) * d * 1.6 * on, y + Math.sin(a + wide) * d * 1.6 * on]]); return on }
    rub(c)
    for (let i = 0; i < 3; i++) if (beam(i)) { c.globalAlpha = 0.85; c.fill() }
    c.globalCompositeOperation = 'source-over'
    c.fillStyle = sun
    for (let i = 0; i < 3; i++) if (beam(i)) { c.globalAlpha = 0.4 * (1 - ramp(k, 0.5, 0.95)); c.fill() }
    c.globalAlpha = 1 - ramp(k, 0.75, 1)
    for (const [i, [x]] of from.entries()) if (k > i * 0.09) glowing(c, x, 4, h * 0.13 * (1 + 0.3 * Math.sin(k * 30 + i)), '#fff6d8', 0.12)
    c.globalAlpha = 1
  } }
}
/** Northern lights that move across a dark sky and take it along. */
export const aurora = (low = '#38e39b', high = '#7a5cf0'): Arrival => (w, h) => {
  const night = sheet(w, h, (c) => { fill(c, w, h, '#0a1230', '#16264f', '#22406a'); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * dice(i, 3)})`; disc(c, dice(i, 1) * w, dice(i, 2) * h, 0.5 + dice(i, 4)) } })
  const ray = sheet(1, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, `${high}00`); g.addColorStop(0.5, `${high}80`); g.addColorStop(0.9, `${low}ff`); g.addColorStop(1, `${low}00`); c.fillStyle = g; c.fillRect(0, 0, 1, 256) })
  return { seconds: 2.3, noise: 'aurora', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0.45, 1)
    c.drawImage(night, 0, 0)
    c.globalCompositeOperation = 'lighter'
    const step = Math.max(4, w / 180), on = Math.sin(Math.PI * part(k, 0, 1)) ** 0.7
    for (let b = 0; b < 3; b++) for (let x = 0; x < w; x += step) {
      const u = x / w, y = h * (0.62 + 0.16 * b - 0.35 * k) + Math.sin(u * 5 + b * 2 + k * 4) * h * 0.09 + Math.sin(u * 13 - k * 5 + b) * h * 0.025, tall = h * (0.42 + 0.14 * Math.sin(u * 9 + b + k * 7))
      c.globalAlpha = on * (0.2 + 0.32 * Math.abs(Math.sin(u * 31 + b * 5 + k * 6)))
      c.drawImage(ray, x, y - tall, step + 1, tall)
    }
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
  } }
}
/** A sheet of falling water that thins out into single falls, and those run dry from the top. */
export const falls = (n = 7, colour = '#eaf6fb', deep = '#a9d3e4'): Arrival => (w, h) => {
  const water = sheet(w, h, (c) => { fill(c, w, h, deep, colour, deep, colour, deep); c.strokeStyle = '#ffffffb0'; for (let i = 0; i < w / 3; i++) { c.lineWidth = 1 + 2 * dice(i, 2); const x = dice(i, 1) * w, y = dice(i, 3) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h * 0.25 * dice(i, 4)); c.stroke() } })
  return { seconds: 1.9, noise: 'falls', draw(c, k) {
    const thin = 1 - 0.86 * ramp(k, 0, 0.5)
    for (let i = 0; i < n; i++) {
      const mid = ((i + 0.5) / n) * w, half = (w / n / 2) * thin + 1, dry = ramp(k, 0.42 + 0.3 * dice(i, 1), 0.72 + 0.28 * dice(i, 1)) * h * 1.1, slide = (k * h * 3) % h
      c.save(); c.beginPath(); c.rect(mid - half, dry, half * 2, h); c.clip(); c.drawImage(water, 0, slide); c.drawImage(water, 0, slide - h); c.restore()
      if (thin < 0.9 && dry < h) { c.globalAlpha = 0.55 * (1 - thin); for (let j = 0; j < 4; j++) glowing(c, mid + (j - 1.5) * half * 0.9, h - 4, half * 1.6 + 14 * Math.sin(k * 40 + j + i) ** 2, '#ffffff', 0.1); c.globalAlpha = 1 }
    }
  } }
}

// ---------- by the sea

/** Under water, until you come up. */
export const surface = (top = '#7cc4cf', deep = '#0d4a68'): Arrival => (w, h) => {
  const sea = sheet(w, h * 1.4, (c) => { fill(c, w, h * 1.4, top, '#2b86a3', deep); for (let i = 0; i < 9; i++) { const x = dice(i, 1) * w; c.fillStyle = '#ffffff16'; shape(c, [[x, 0], [x + w * 0.05, 0], [x + w * 0.16, h], [x + w * 0.02, h]]); c.fill() } })
  return { seconds: 1.8, noise: 'bubbles', draw(c, k) {
    const y = smooth(k) * h * 1.12 - h * 0.06, wave = (x: number, off = 0) => y + (Math.sin(x * 0.011 + k * 9 + off) * 11 + Math.sin(x * 0.024 - k * 13 + off) * 5) * Math.min(1, k * 8)
    c.save(); c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, k ? wave(x) : -5); c.lineTo(w + 12, h + 2); c.closePath(); c.clip()
    c.drawImage(sea, 0, Math.min(0, y))
    for (let i = 0; i < 46; i++) { const r = 2 + 9 * dice(i, 3) ** 2, up = h * (1.15 - ((dice(i, 2) + k * (0.7 + dice(i, 4))) % 1.2)), x = dice(i, 1) * w + Math.sin(up * 0.03 + i) * 7; c.strokeStyle = '#ffffffb8'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, up, r, 0, TAU); c.stroke(); c.fillStyle = '#ffffff70'; disc(c, x - r * 0.3, up - r * 0.35, r * 0.25) }
    c.restore()
    if (k) { c.strokeStyle = '#ffffffc0'; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, wave(x)); c.stroke() }
  } }
}
/** A wave that has come far up the sand, and draws back. */
export const tide = (sea = '#4aa7c4', foam = '#ffffff', sand = '#e9d3a4'): Arrival => (w, h) => {
  const water = sheet(w, h, (c) => { fill(c, w, h, '#a5dce3', sea); c.strokeStyle = '#ffffff50'; c.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = dice(i, 1) * w, y = dice(i, 2) * h; c.beginPath(); c.arc(x, y, 14 + 50 * dice(i, 3), 0.3 + i, 1.9 + i); c.stroke() } })
  return { seconds: 1.9, noise: 'wave', draw(c, k) {
    const edge = (x: number, late: number) => -60 + ramp(k, late, 0.86 + late) * (h + 130) + Math.sin(x * 0.008 + 1) * 34 + Math.sin(x * 0.021 + 2) * 13, line = (late: number, up = 0) => { c.beginPath(); c.moveTo(0, h + 90); for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, k ? edge(x, late) - up : -9); c.lineTo(w + 16, h + 90); c.closePath() }
    c.globalAlpha = 0.8 * ramp(k, 0, 0.1) * (1 - ramp(k, 0.5, 1)); c.fillStyle = sand; line(0, h); c.fill(); c.globalAlpha = 1 // wet sand is all that stays, for a moment
    c.save(); line(0.12); c.clip(); c.drawImage(water, 0, 0); c.restore()
    c.lineJoin = 'round'
    if (k) for (const [thick, a, off] of [[16, 1, 0], [6, 0.65, -30], [4, 0.45, -52]]) { c.strokeStyle = foam; c.globalAlpha = a; c.lineWidth = thick; c.beginPath(); for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, edge(x, 0.12) - off + Math.sin(x * 0.05 + off) * 4); c.stroke() }
    c.globalAlpha = 1
  } }
}
/** Down a whirlpool, or rather out of one. */
export const whirl = (light = '#8fd5dc', deep = '#15607a'): Arrival => (w, h) => {
  const d = Math.hypot(w, h) * 0.55, x = w / 2, y = h * 0.52
  const sea = sheet(d * 2, d * 2, (c) => { c.fillStyle = deep; c.fillRect(0, 0, d * 2, d * 2); c.lineCap = 'round'; for (let a = 0; a < 7; a++) { c.strokeStyle = a % 2 ? light : '#ffffff'; for (let i = 0; i < 70; i++) { const u = i / 70, b = a * (TAU / 7) + u * 5.2; c.globalAlpha = 0.18 + 0.5 * u * dice(i, a); c.lineWidth = 2 + 20 * u; c.beginPath(); c.arc(d, d, d * u * 1.05, b, b + 0.17); c.stroke() } } })
  return { seconds: 1.9, noise: 'whirl', draw(c, k) {
    c.save(); c.translate(x, y); c.rotate(-k * k * 7); c.scale(1 + 0.25 * k, 1 + 0.25 * k); c.fillStyle = deep; if (!k) c.fillRect(-d * 2, -d * 2, d * 4, d * 4); c.drawImage(sea, -d, -d); c.restore()
    rub(c)
    const r = d * 1.15 * smooth(part(k, 0.06, 1))
    if (r > 0) { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * TAU, q = r * (1 + 0.09 * Math.sin(a * 7 + k * 16) + 0.04 * Math.sin(a * 13 - k * 9)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.fill() }
  } }
}

// ---------- doors, curtains and things that open

/** Two halves that slide or swing to the sides. `paint` draws one leaf, `side` -1 left and 1 right, as wide as half the screen. */
export const doors = (paint: (c: C, w: number, h: number, side: -1 | 1) => void, { seconds = 1.5, swing = false, wait = 0.12 } = {}): Arrival => (w, h) => {
  const half = w / 2, leaves = ([-1, 1] as const).map((s) => sheet(half + 1, h, (c) => paint(c, half + 1, h, s)))
  return { seconds, noise: 'wood', draw(c, k) {
    const u = ramp(k, wait, 1)
    leaves.forEach((leaf, i) => {
      if (swing) { const wide = (half + 1) * Math.cos((u * Math.PI) / 2); c.drawImage(leaf, i ? w - wide : 0, 0, wide, h); c.fillStyle = `rgba(20,12,8,${0.5 * u})`; c.fillRect(i ? w - wide : 0, 0, wide, h) }
      else c.drawImage(leaf, i ? half + u * (half + 8) : -u * (half + 8), 0)
    })
    if (!swing && u > 0 && u < 1) { c.fillStyle = '#0003'; c.fillRect(half - u * half, 0, 14, h); c.fillRect(half + u * half - 14, 0, 14, h) }
  } }
}
/** Boards side by side, for doors that are made of them. */
export function boards(c: C, w: number, h: number, colour: string, { n = 6, dark = '#0003', light = '#ffffff1c' } = {}) {
  c.fillStyle = colour; c.fillRect(0, 0, w, h)
  for (let i = 0; i < n; i++) { const x = (i / n) * w; c.fillStyle = dice(i, 3) > 0.5 ? light : '#0000000d'; c.fillRect(x, 0, w / n, h); c.fillStyle = dark; c.fillRect(x - 1.5, 0, 3, h); for (let j = 0; j < 9; j++) { c.fillStyle = '#00000012'; c.fillRect(x + dice(i, j) * (w / n), dice(j, i + 9) * h, 1.6, h * 0.2 * dice(i + j, 7)) } }
}
/** Two velvet curtains, drawn to the sides from the middle, with a golden hem. */
export const curtain = (colour = '#a3202c', deep = '#5e0f1a', hem = '#d9a441'): Arrival => (w, h) => {
  const half = w / 2 + 10, cloth = sheet(half, h, (c) => {
    const folds = Math.max(6, Math.round(half / 62))
    for (let i = 0; i < folds; i++) { const g = c.createLinearGradient((i / folds) * half, 0, ((i + 1) / folds) * half, 0); g.addColorStop(0, deep); g.addColorStop(0.45, colour); g.addColorStop(0.62, '#d0505a'); g.addColorStop(1, deep); c.fillStyle = g; c.fillRect((i / folds) * half, 0, half / folds + 1, h) }
    c.fillStyle = hem; c.fillRect(0, h - 34, half, 12); for (let x = 4; x < half; x += 11) c.fillRect(x, h - 22, 5, 20)
  })
  return { seconds: 1.9, noise: 'velvet', draw(c, k) {
    const u = ramp(k, 0.08, 1), wide = half * (1 - u) + 1
    for (const s of [0, 1]) {
      c.save(); if (s) { c.translate(w, 0); c.scale(-1, 1) }
      for (let y = 0; y < h; y += 8) { const lag = hop(k, 0.08, 1) * 0.2 * (y / h), q = Math.min(half, wide * (1 + lag) + lag * 60 * u) * (u < 1 ? 1 : 0); c.drawImage(cloth, 0, y, half, 8, 0, y, q, 9) }
      c.restore()
    }
  } }
}
/** The lid of a tin, rolled up from the bottom to the top with a key. */
export const tin = (metal = '#d7b04c', { inside = '#f0e2b0', label = '' } = {}): Arrival => (w, h) => {
  const lid = sheet(w, h, (c) => { fill(c, w, h, inside, metal, inside, metal); c.strokeStyle = '#7a5a1a66'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(w * 0.04 + i * 16, h * 0.05 + i * 16, w * 0.92 - i * 32, h * 0.9 - i * 32, 60 - i * 12); c.stroke() } grain(c, w, h, '#ffffff40', 500, 3); if (label) { c.fillStyle = '#7a5a1a99'; c.font = `700 ${Math.min(w * 0.1, h * 0.12)}px Georgia, serif`; c.textAlign = 'center'; c.fillText(label, w / 2, h * 0.52) } })
  return { seconds: 1.8, noise: 'tin', draw(c, k) {
    const u = ramp(k, 0.04, 1), y = h - u * (h * 1.25), r = 16 + 38 * u
    if (y > 0) { c.save(); c.beginPath(); c.rect(0, 0, w, y); c.clip(); c.drawImage(lid, 0, 0); c.restore() }
    if (!u) { c.drawImage(lid, 0, 0); return }
    const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#fff8dc'); g.addColorStop(0.3, metal); g.addColorStop(0.75, '#80601f'); g.addColorStop(1, '#4b370f'); c.fillStyle = g; c.fillRect(0, y - r, w, r * 2)
    c.strokeStyle = '#51617055'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const v = y - r + ((i * 13 + k * 160) % (r * 2)); c.beginPath(); c.moveTo(0, v); c.lineTo(w, v); c.stroke() }
  } }
}
/** Paper that rolls up from the bottom: a chart, a plan, a law. `paint` draws what is on it. */
export const scroll = (paper: string, back: string, paint: (c: C, w: number, h: number) => void, seconds = 1.8): Arrival => (w, h) => {
  const page = sheet(w, h, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); paint(c, w, h) })
  return { seconds, noise: 'paper', draw(c, k) {
    const u = ramp(k, 0.14, 1), y = h - u * h * 1.2, r = 14 + 26 * u
    c.save(); c.beginPath(); c.rect(0, 0, w, Math.max(0, u ? y : h)); c.clip(); c.drawImage(page, 0, 0); c.restore()
    if (!u) return
    c.fillStyle = '#0002'; c.fillRect(0, y + r, w, 16)
    const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, back); g.addColorStop(1, '#00000080'); c.fillStyle = back; c.fillRect(0, y - r, w, r * 2); c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(0, y - r, w, r * 2); c.globalAlpha = 1
  } }
}
/** The view through a round window that comes closer. `rim` is its ring, `wall` what is around it. `at` is where it opens. */
export const porthole = (wall: string | ((c: C, w: number, h: number) => void), rim = '#c79a3e', { bolts = 10, at = [0.5, 0.48] as [number, number], seconds = 1.8 } = {}): Arrival => (w, h) => {
  const x = w * at[0], y = h * at[1], full = Math.hypot(w, h) * 0.75, small = Math.min(w, h) * 0.13, side = sheet(w, h, (c) => { if (typeof wall === 'string') { fill(c, w, h, wall); grain(c, w, h, '#ffffff18', 600, 3) } else wall(c, w, h) })
  return { seconds, noise: 'porthole', draw(c, k) {
    const r = lerp(small, full, smooth(part(k, 0.22, 1)) ** 1.7), open = ramp(k, 0, 0.2), z = r / small
    c.save(); c.translate(x, y); c.scale(1 + (z - 1) * 0.25, 1 + (z - 1) * 0.25); c.translate(-x, -y); c.drawImage(side, 0, 0); c.restore()
    if (rim) {
      const thick = r * 0.2; c.lineWidth = thick; c.strokeStyle = rim; c.beginPath(); c.arc(x, y, r + thick / 2, 0, TAU); c.stroke(); c.lineWidth = thick * 0.16; c.strokeStyle = '#fff6'; c.beginPath(); c.arc(x, y, r + thick * 0.72, 0, TAU); c.stroke()
      c.fillStyle = '#0005'; for (let i = 0; i < bolts; i++) { const a = (i / bolts) * TAU; disc(c, x + Math.cos(a) * (r + thick / 2), y + Math.sin(a) * (r + thick / 2), thick * 0.13) }
    }
    rub(c); c.fillStyle = '#000'; disc(c, x, y, r * open)
  } }
}
/** Squares or tiles that turn away one by one, from where `from` says. `paint` draws one of them, with its place in the wall. */
export const tiles = (size: number, paint: (c: C, s: number, x: number, y: number) => void, { from = [0.5, 0.5] as [number, number], fall = false, seconds = 1.8, brick = false } = {}): Arrival => (w, h) => {
  const s = size * Math.max(0.75, Math.min(1.35, w / 1200)), nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / s) + 1, far = Math.hypot(Math.max(from[0], 1 - from[0]), Math.max(from[1], 1 - from[1]))
  const all = Array.from({ length: nx * ny }, (_, i) => { const u = i % nx, v = Math.floor(i / nx), x = (u - (brick && v % 2 ? 0.5 : 0)) * s, y = v * s; return { x, y, u, v, late: (Math.hypot((x + s / 2) / w - from[0], (y + s / 2) / h - from[1]) / far) * 0.55 + 0.1 * dice(u, v) } })
  const kinds = 6, drawn = Array.from({ length: kinds * 2 }, (_, i) => sheet(s + 1, s + 1, (c) => paint(c, s + 1, i % kinds, Math.floor(i / kinds))))
  return { seconds, noise: 'tiles', draw(c, k) {
    for (const { x, y, u, v, late } of all) {
      const q = part(k, late, late + 0.35); if (q >= 1) continue
      const pic = drawn[(u % kinds) + (v % 2) * kinds]
      if (!q) { c.drawImage(pic, x, y); continue }
      c.save(); c.translate(x + s / 2, y + s / 2)
      if (fall) { c.translate((dice(u, v) - 0.5) * s * q, q * q * h * 1.1); c.rotate((dice(v, u) - 0.5) * 3 * q); c.globalAlpha = 1 - ramp(q, 0.7, 1) } else { c.scale(Math.cos((q * Math.PI) / 2), 1 - 0.25 * q); c.globalAlpha = 1 - 0.3 * q }
      c.drawImage(pic, -s / 2, -s / 2); c.restore()
    }
  } }
}

// ---------- things that move aside

/** Leaves or petals that lie over everything, until the wind takes them. */
export const petals = (colours: string[], { size = 1, ground = colours[0], kind = 'petal' as 'petal' | 'leaf' | 'birch' } = {}): Arrival => (w, h) => {
  const d = Math.max(34, Math.min(w, h) * 0.085) * size, n = Math.min(720, Math.round((w * h) / (d * d * 0.26)))
  const one = colours.flatMap((colour, j) => [0, 1].map((q) => sheet(d * 1.4, d * 1.4, (c) => {
    c.translate(d * 0.7, d * 0.7); c.rotate(q * 0.4 + j); c.fillStyle = colour; c.beginPath()
    if (kind === 'petal') { c.moveTo(0, d * 0.5); c.bezierCurveTo(-d * 0.62, d * 0.1, -d * 0.42, -d * 0.56, 0, -d * 0.36); c.bezierCurveTo(d * 0.42, -d * 0.56, d * 0.62, d * 0.1, 0, d * 0.5) }
    else { const f = kind === 'birch' ? 0.42 : 0.3; c.moveTo(0, -d * 0.6); c.bezierCurveTo(d * f, -d * 0.35, d * f * 1.3, d * 0.2, 0, d * 0.48); c.bezierCurveTo(-d * f * 1.3, d * 0.2, -d * f, -d * 0.35, 0, -d * 0.6) }
    c.fill(); c.strokeStyle = '#0000002a'; c.lineWidth = 1.3; c.stroke(); c.beginPath(); c.moveTo(0, d * 0.5); c.lineTo(0, -d * 0.36); if (kind !== 'petal') for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.moveTo(0, d * (0.34 - i * 0.18)); c.lineTo(s * d * 0.17, d * (0.2 - i * 0.18)) } c.strokeStyle = '#00000024'; c.stroke()
  })))
  const lie = Array.from({ length: n }, (_, i) => ({ x: dice(i, 1) * w * 1.06 - w * 0.03, y: dice(i, 2) * h * 1.06 - h * 0.03, a: dice(i, 3) * TAU, late: 0.42 * dice(i, 1) + 0.16 * dice(i, 4), up: dice(i, 5) - 0.75, pic: one[i % one.length] }))
  return { seconds: 1.9, noise: kind === 'petal' ? 'petals' : 'leaves', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0, 0.3); c.fillStyle = ground; c.fillRect(0, 0, w, h); c.globalAlpha = 1
    for (const p of lie) { const u = part(k, p.late, p.late + 0.46); if (u >= 1) continue; const g = u * u; c.save(); c.translate(p.x - g * w * 1.15, p.y + g * p.up * h * 0.9 + Math.sin(u * 9 + p.a) * 26 * u); c.rotate(p.a + u * 7); if (u) c.scale(1, Math.cos(u * 12) * 0.35 + 0.65); c.drawImage(p.pic, -d * 0.7, -d * 0.7); c.restore() }
  } }
}
/** Branches from both sides that somebody pushes apart. */
export const branches = (dark = '#173a2c', light = '#2f6b4a', { broad = false, tip = '' } = {}): Arrival => (w, h) => {
  const n = Math.max(7, Math.round(h / 80)), long = w * 0.68, thick = (h / n) * 2.5
  const twig = (seed: number) => sheet(long, thick, (c) => {
    const m = thick / 2; c.lineCap = 'round'
    if (broad) { // the big leaves of a glasshouse, with their deep cuts
      c.fillStyle = seed % 2 ? light : dark; c.beginPath(); c.moveTo(0, m); for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(u * long, m - Math.sin(Math.PI * u ** 0.8) * m * 0.95 * (i % 5 === 4 ? 0.45 : 1)) } for (let i = 40; i >= 0; i--) { const u = i / 40; c.lineTo(u * long, m + Math.sin(Math.PI * u ** 0.8) * m * 0.95 * (i % 5 === 4 ? 0.45 : 1)) } c.fill(); c.strokeStyle = '#ffffff30'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, m); c.lineTo(long * 0.96, m); for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { c.moveTo((i / 9) * long, m); c.lineTo((i / 9 + 0.08) * long, m + s * m * 0.62) } c.stroke(); return
    }
    c.strokeStyle = '#4d3628'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, m); c.lineTo(long * 0.93, m); c.stroke()
    for (let i = 0; i < 210; i++) { const u = i / 210, x = u * long * 0.95, r = m * 0.92 * (1 - u ** 2.2) + 7; for (const s of [-1, 1]) { c.strokeStyle = dice(i, seed + s) > 0.45 ? light : dark; c.lineWidth = 5; c.beginPath(); c.moveTo(x, m); c.lineTo(x + r * 0.7, m + s * r * (0.7 + 0.3 * dice(i, seed))); c.stroke() } }
    if (tip) { c.fillStyle = tip; for (let i = 0; i < 9; i++) c.fillRect(0, 0, 0, 0), disc(c, long * (0.15 + 0.08 * i), m * (0.75 + 0.5 * dice(i, seed)), 8 + 8 * dice(i, 2)) }
  })
  const kinds = [1, 2, 3].map(twig)
  return { seconds: 1.8, noise: broad ? 'jungle' : 'branches', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0, 0.35); c.fillStyle = dark; c.fillRect(0, 0, w, h); c.globalAlpha = 1
    for (let i = 0; i < n * 2 + 2; i++) { const s = i % 2 ? 1 : -1, row = Math.floor(i / 2), u = ramp(k, 0.06 + 0.2 * dice(i, 1), 0.72 + 0.28 * dice(i, 1)); c.save(); c.translate(s < 0 ? -10 : w + 10, ((row + 0.3 * dice(i, 4)) / n) * h); if (s > 0) c.scale(-1, 1); c.rotate(-u * 1.25 + 0.08 * Math.sin(k * 22 + i) * (1 - u)); c.translate(-u * long * 1.15, 0); c.drawImage(kinds[i % 3], 0, -thick / 2); c.restore() }
  } }
}
/** Stalks as high as you are, that bend to the sides. */
export const field = (low = '#c89a34', high = '#f1d56b', head = '#e2b84c'): Arrival => (w, h) => {
  const n = Math.round(w / 7), one = sheet(40, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, high); g.addColorStop(1, low); c.strokeStyle = g; c.lineWidth = 8; c.beginPath(); c.moveTo(20, 256); c.lineTo(20, 30); c.stroke(); c.fillStyle = head; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(20 + s * 7, 16 + i * 11, 5.5, 10, s * 0.5, 0, TAU); c.fill() } })
  return { seconds: 1.8, noise: 'straw', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0, 0.4); fill(c, w, h, high, low); c.globalAlpha = 1
    for (let i = 0; i < n; i++) {
      const x = dice(i, 1) * w, s = x < w / 2 ? -1 : 1, near = 1 - Math.abs(x / w - 0.5) * 2, late = 0.36 * (1 - near) + 0.1 * dice(i, 2), u = ramp(k, late, late + 0.52), tall = h * (0.75 + 0.45 * dice(i, 3))
      if (u >= 1) continue
      c.save(); c.translate(x + s * u * w * 0.28, h + 8 + u * h * 0.25); c.rotate(s * u * 1.5 + 0.03 * Math.sin(k * 14 + x * 0.02)); c.drawImage(one, -15, -tall, 30, tall); c.restore()
    }
  } }
}
/** A train that has to pass first. `car` draws one, from (0, 0) to (w, h), and its windows may be holes. */
export const passing = (car: (c: C, w: number, h: number, i: number) => void, { cars = 4, seconds = 2.2 } = {}): Arrival => (w, h) => {
  const wide = Math.max(w * 0.62, h * 0.95), gap = wide * 0.035, all = Array.from({ length: cars }, (_, i) => sheet(wide, h, (c) => car(c, wide, h, i)))
  return { seconds, noise: 'train', draw(c, k) {
    // Standing still at first, so it fills the screen: then it picks up speed.
    const go = part(k, 0, 1) ** 1.7 * (cars * (wide + gap) + 10)
    all.forEach((pic, i) => { const x = i * (wide + gap) - go; if (x > w || x < -wide - gap) return; c.drawImage(pic, x, 0); if (i < cars - 1) { c.fillStyle = '#23242b'; c.fillRect(x + wide - 1, 0, gap + 2, h) } })
  } }
}

// ---------- made by hand

/** A brush that paints the place onto paper, stroke by stroke. With `colours` the strokes shine wet at the edge. */
export const brush = (paper: string | ((c: C, w: number, h: number) => void), colours: string[] = [], { rows = 6, seconds = 2 } = {}): Arrival => (w, h) => {
  const page = sheet(w, h, (c) => { if (typeof paper === 'string') { c.fillStyle = paper; c.fillRect(0, 0, w, h); grain(c, w, h, '#7a5a2a14', 1200, 3) } else paper(c, w, h) }), high = h / rows
  const row = (r: number, off: number, u: number) => { const flip = r % 2, from = flip ? w + high : -high, to = flip ? -high : w + high; c0.beginPath(); for (let i = 0; i <= 24 * u; i++) { const v = i / 24; c0.lineTo(lerp(from, to, v), (r + 0.5) * high + off + Math.sin(v * 5 + r * 2) * high * 0.16) } c0.stroke() }
  let c0: C
  return { seconds, noise: rows === 7 ? 'brush7' : rows === 9 ? 'brush9' : 'brush', draw(c, k) {
    c0 = c; c.drawImage(page, 0, 0); c.lineCap = c.lineJoin = 'round'
    const at = (r: number) => part(k, (r / rows) * 0.72, (r / rows) * 0.72 + 0.28)
    if (colours.length) for (let r = 0; r < rows; r++) if (at(r) > 0) { c.globalAlpha = 1 - ramp(k, 0.75, 1); c.strokeStyle = colours[r % colours.length]; c.lineWidth = high * 1.75; row(r, 0, at(r)) }
    c.globalAlpha = 1; rub(c)
    for (let r = 0; r < rows; r++) { const u = part(at(r), colours.length ? 0.12 : 0, 1); if (u > 0) for (const [off, thick] of [[-0.42, 0.44], [0, 0.72], [0.42, 0.5]]) { c.lineWidth = high * thick; row(r, off * high, u) } }
  } }
}
/** Knitting that is pulled apart, row by row, by one loose thread. */
export const unravel = (rows: string[], colours: Record<string, string>, ground = '#20242f'): Arrival => (w, h) => {
  const s = Math.max(13, w / 88), high = s * 0.86, nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / high) + 1
  const cloth = sheet(w, h + high, (c) => { c.fillStyle = ground; c.fillRect(0, 0, w, h + high); c.lineCap = 'round'; c.lineWidth = s * 0.4; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const line = rows[y % rows.length]; c.strokeStyle = colours[line[x % line.length]] ?? '#fff'; const u = x * s, v = y * high; c.beginPath(); c.moveTo(u + s * 0.22, v); c.lineTo(u + s * 0.5, v + high * 0.8); c.moveTo(u + s * 0.78, v); c.lineTo(u + s * 0.5, v + high * 0.8); c.stroke() } })
  return { seconds: 2, noise: 'wool', draw(c, k) {
    const done = smooth(k) * ny, row = Math.floor(done), x = (done - row) * w, way = row % 2, y = row * high
    c.drawImage(cloth, 0, (row + 1) * high, w, h, 0, (row + 1) * high, w, h)
    if (way) c.drawImage(cloth, 0, y, w - x + 1, high, 0, y, w - x + 1, high); else c.drawImage(cloth, x, y, w - x + 1, high, x, y, w - x + 1, high)
    if (k > 0 && k < 1) { c.strokeStyle = Object.values(colours)[0]; c.lineWidth = s * 0.4; c.lineJoin = 'round'; const px = way ? w - x : x; c.beginPath(); c.moveTo(px, y + high / 2); for (let i = 1; i < 40; i++) c.lineTo(lerp(px, w * 0.72, i / 40) + Math.sin(i * 1.5) * s * (1.6 - i / 26), y - i * i * 0.5 - i * 3); c.stroke() }
  } }
}
/** Dark, and then somebody strikes a match. */
export const match = (dark = '#17110f'): Arrival => (w, h) => {
  const x = w * 0.5, y = h * 0.6, full = Math.hypot(w, h) * 0.8
  return { seconds: 2.3, noise: 'match', draw(c, k) {
    c.fillStyle = dark; c.fillRect(0, 0, w, h)
    const strike = part(k, 0.06, 0.24), lit = ramp(k, 0.24, 0.32), px = lerp(x - w * 0.16, x, smooth(strike)), py = lerp(y + h * 0.05, y, strike), r = h * 0.17 * lit * (1 + 0.05 * Math.sin(k * 90)) + full * ramp(k, 0.5, 1) ** 1.8
    if (r > 0) { rub(c); glowing(c, px, py - h * 0.05, r * 1.35, '#000000ff', 0.45); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1 - ramp(k, 0.55, 0.95); glowing(c, px, py - h * 0.05, r * 1.5, '#ff9d3b66', 0.2) }
    c.globalAlpha = 1 - ramp(k, 0.8, 1)
    if (strike > 0 && lit < 1) for (let i = 0; i < 22; i++) { c.fillStyle = '#ffd890'; disc(c, px - strike * 60 * dice(i, 1), py - 40 * dice(i, 2) * strike + 10, 2.2 * dice(i, 3) + 0.6) }
    c.lineCap = 'round'; c.lineWidth = h * 0.012; c.strokeStyle = '#e2bd84'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + h * 0.07, py + h * 0.2); c.stroke()
    c.fillStyle = lit ? '#3a2a22' : '#b3302a'; disc(c, px, py, h * 0.013)
    if (lit) { const f = h * 0.055 * lit * (1 + 0.12 * Math.sin(k * 70)); for (const [q, colour] of [[1, '#ff8a2a'], [0.66, '#ffd257'], [0.34, '#fffbe6']] as const) { c.fillStyle = colour; c.beginPath(); c.moveTo(px, py - f * 1.9 * q); c.bezierCurveTo(px + f * 0.75 * q, py - f * 0.6 * q, px + f * 0.5 * q, py + 3, px, py + 3); c.bezierCurveTo(px - f * 0.5 * q, py + 3, px - f * 0.75 * q, py - f * 0.6 * q, px, py - f * 1.9 * q); c.fill() } }
    c.globalAlpha = 1
  } }
}
/** Down a mine: the lamp on your helmet looks around, and then you are out. */
export const lamp = (rock = '#2a2523', vein = '#c9d3da', beam = '#ffe2a0'): Arrival => (w, h) => {
  const wall = sheet(w, h, (c) => { c.fillStyle = rock; c.fillRect(0, 0, w, h); for (let i = 0; i < 170; i++) { const x = dice(i, 1) * w, y = dice(i, 2) * h, r = 30 + 90 * dice(i, 3); c.fillStyle = dice(i, 4) > 0.5 ? '#ffffff0c' : '#0000002e'; shape(c, Array.from({ length: 6 }, (_, j) => [x + Math.cos((j / 6) * TAU) * r * (0.6 + 0.5 * dice(i, j)), y + Math.sin((j / 6) * TAU) * r * (0.6 + 0.5 * dice(j, i))])); c.fill() } c.strokeStyle = vein; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); let x = dice(i, 5) * w, y = dice(i, 6) * h; c.moveTo(x, y); for (let j = 0; j < 9; j++) c.lineTo((x += 26 + 30 * dice(i, j + 20)), (y += (dice(j, i + 30) - 0.5) * 70)); c.stroke() } })
  const full = Math.hypot(w, h) * 0.85
  return { seconds: 2.3, noise: 'mine', draw(c, k) {
    const look = ramp(k, 0, 0.55), x = w * (0.24 + 0.52 * look - 0.26 * ramp(k, 0.5, 0.75)), y = h * (0.62 - 0.3 * Math.sin(look * Math.PI)), r = h * 0.24 + full * ramp(k, 0.55, 1) ** 1.7
    c.drawImage(wall, 0, 0)
    c.globalCompositeOperation = 'source-atop'; const g = c.createRadialGradient(x, y, r * 0.2, x, y, r * 1.5); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#0a0808f2'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 * Math.min(1, k * 10) * (1 - ramp(k, 0.5, 0.8)); glowing(c, x, y, r, `${beam}cc`, 0.1); c.globalAlpha = 1
    if (k > 0.42) { rub(c); glowing(c, x, y, full * 1.3 * ramp(k, 0.42, 1) ** 1.4, '#000000ff', 0.6) }
  } }
}
/** Bars of all widths that get thinner until they are gone: a barcode, a fence, keys. `paint` colours each. */
export const bars = (colours: string[], { n = 34, ground = '#ffffff', seconds = 1.6, down = false } = {}): Arrival => (w, h) => {
  const cuts = Array.from({ length: n }, (_, i) => 0.35 + dice(i, 1)), sum = cuts.reduce((a, b) => a + b, 0); let x = 0
  const all = cuts.map((v, i) => { const wide = (v / sum) * w, o = { x, wide, colour: colours[i % colours.length], late: 0.5 * dice(i, 2) }; x += wide; return o })
  return { seconds, noise: 'scanner', draw(c, k) {
    c.globalAlpha = 1 - ramp(k, 0, 0.12); c.fillStyle = ground; c.fillRect(0, 0, w, h); c.globalAlpha = 1
    for (const b of all) { const u = ramp(k, b.late, b.late + 0.5); c.fillStyle = b.colour; if (down) c.fillRect(b.x, u * h, b.wide + 0.6, h); else c.fillRect(b.x + (b.wide / 2) * u, 0, (b.wide + 0.6) * (1 - u), h) }
  } }
}
/** The keys of a piano, played from left to right. Each one that is played gives way. */
export const keys = (): Arrival => (w, h) => {
  const n = Math.max(10, Math.round(w / 78)), wide = w / n
  return { seconds: 2, noise: 'piano', draw(c, k) {
    const at = (i: number) => part(k, (i / n) * 0.66, (i / n) * 0.66 + 0.34)
    for (let i = 0; i < n; i++) { const u = at(i); if (u >= 1) continue; const y = (u < 0.3 ? Math.sin((u / 0.3) * Math.PI) * 14 : ((u - 0.3) / 0.7) ** 2 * h * 1.05); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fffdf5'); g.addColorStop(0.93, '#efe8d8'); g.addColorStop(1, '#b9ae98'); c.fillStyle = g; c.fillRect(i * wide, y - 1, wide + 0.6, h + 2); c.fillStyle = '#0000002e'; c.fillRect(i * wide, y, 2, h) }
    for (let i = 1; i < n; i++) { if ([0, 3].includes(i % 7)) continue; const u = at(i - 0.5); if (u >= 1) continue; const y = u ** 2 * h * 1.1; c.fillStyle = '#17151a'; c.beginPath(); c.roundRect(i * wide - wide * 0.3, y - 12, wide * 0.6, h * 0.62, 7); c.fill(); c.fillStyle = '#ffffff24'; c.fillRect(i * wide - wide * 0.2, y, wide * 0.1, h * 0.55) }
  } }
}
/** A clock hand that goes round and takes the cover along. Backwards, where nobody minds the time. */
export const clockwise = (face = '#f6f1e4', ink = '#22405a', back = false): Arrival => (w, h) => {
  const x = w / 2, y = h / 2, d = Math.hypot(w, h), r = Math.min(w, h) * 0.4
  const dial = sheet(w, h, (c) => { c.fillStyle = face; c.fillRect(0, 0, w, h); c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r * 1.08, 0, TAU); c.stroke(); for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, big = i % 5 === 0; c.lineWidth = big ? 9 : 3; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r * (big ? 0.86 : 0.94), y + Math.sin(a) * r * (big ? 0.86 : 0.94)); c.stroke() } })
  return { seconds: 1.8, noise: 'clock', draw(c, k) {
    const a = smooth(k) * TAU, s = back ? -1 : 1, top = -Math.PI / 2
    if (k < 1) { c.save(); c.beginPath(); c.moveTo(x, y); c.arc(x, y, d, top + s * a, top + s * TAU, back); c.closePath(); if (k) c.clip(); c.drawImage(dial, 0, 0); c.restore() }
    c.globalAlpha = 1 - ramp(k, 0.9, 1); c.strokeStyle = ink; c.lineCap = 'round'; for (const [len, thick, q] of [[1.02, 9, a], [0.62, 14, a / 12]]) { c.lineWidth = thick; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(top + s * q) * r * len, y + Math.sin(top + s * q) * r * len); c.stroke() } c.fillStyle = ink; disc(c, x, y, 14); c.globalAlpha = 1
  } }
}
/** A wrapped present: the bow comes undone, and the paper folds away to all four sides. */
export const parcel = (paper = '#b3202c', ribbon = '#f0d58a', dots = '#ffffff'): Arrival => (w, h) => {
  const wrap = sheet(w, h, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.fillStyle = dots; for (let y = 0; y * 64 < h + 64; y++) for (let x = 0; x * 74 < w + 74; x++) { const u = x * 74 + (y % 2) * 37, v = y * 64; for (let i = 0; i < 6; i++) { c.save(); c.translate(u, v); c.rotate((i / 6) * TAU); c.fillRect(-1.2, 0, 2.4, 12); c.restore() } } })
  return { seconds: 2, noise: 'present', draw(c, k) {
    const u = ramp(k, 0.36, 1), x = w / 2, y = h / 2
    for (const [pts, dx, dy] of [[[[0, 0], [w, 0], [x, y]], 0, -1], [[[0, h], [w, h], [x, y]], 0, 1], [[[0, 0], [0, h], [x, y]], -1, 0], [[[w, 0], [w, h], [x, y]], 1, 0]] as [number[][], number, number][]) { if (u >= 1) break; c.save(); c.translate(dx * u * x * 1.05, dy * u * y * 1.05); shape(c, pts); c.lineWidth = 2; c.strokeStyle = paper; c.stroke(); c.clip(); c.drawImage(wrap, 0, 0); c.restore() }
    const off = ramp(k, 0.1, 0.4), t = Math.max(18, h * 0.05); c.fillStyle = ribbon; c.save(); c.globalAlpha = 1 - ramp(k, 0.34, 0.46)
    c.fillRect(x - t / 2, off * h * 1.05, t, h); c.fillRect(-off * w * 1.05, y - t / 2, w, t)
    if (off < 1) { c.translate(x, y); c.scale(1 - off, 1 - off); for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.5 + off * s); c.beginPath(); c.ellipse(s * t * 1.7, -t * 0.4, t * 1.7, t * 0.8, 0, 0, TAU); c.fill(); c.fillStyle = '#0002'; c.beginPath(); c.ellipse(s * t * 1.8, -t * 0.4, t, t * 0.35, 0, 0, TAU); c.fill(); c.restore(); c.fillStyle = ribbon } disc(c, 0, 0, t * 0.62) }
    c.restore()
  } }
}
/** A crack in the rock that opens. */
export const cleft = (light = '#a9a39b', dark = '#6d6862'): Arrival => (w, h) => {
  const n = 9, line = Array.from({ length: n + 1 }, (_, i) => [w / 2 + (dice(i, 3) - 0.5) * w * 0.16, (i / n) * h]), wall = sheet(w, h, (c) => { fill(c, w, h, light, dark); for (let i = 0; i < 120; i++) { const x = dice(i, 1) * w, y = dice(i, 2) * h; c.fillStyle = dice(i, 4) > 0.5 ? '#ffffff16' : '#00000014'; shape(c, [[x, y], [x + 60 * dice(i, 5) + 14, y + 20], [x + 40 * dice(i, 6), y + 130 * dice(i, 7) + 30], [x - 16, y + 70]]); c.fill() } })
  return { seconds: 1.8, noise: 'rock', draw(c, k) {
    const u = ramp(k, 0.1, 1) ** 1.3
    if (k < 0.1) c.drawImage(wall, 0, 0)
    for (const s of [-1, 1]) { c.save(); c.translate(s * u * w * 0.66 + (k < 0.15 ? Math.sin(k * 400) * 2 : 0), 0); shape(c, [...line, [s < 0 ? -9 : w + 9, h], [s < 0 ? -9 : w + 9, 0]]); c.clip(); c.drawImage(wall, 0, 0); shape(c, line, false); c.strokeStyle = s < 0 ? '#0007' : '#fff5'; c.lineWidth = 7; c.stroke(); c.restore() }
    if (k > 0 && k < 0.6) { c.fillStyle = '#8a847c'; for (let i = 0; i < 14; i++) { const q = part(k, 0.05 + 0.2 * dice(i, 1), 0.6); disc(c, w / 2 + (dice(i, 2) - 0.5) * w * 0.12, dice(i, 3) * h * 0.4 + q * q * h, 2 + 5 * dice(i, 4)) } }
  } }
}
/** A canopy above you, that fills with air and lifts away. */
export const canopy = (colours: string[]): Arrival => (w, h) => ({ seconds: 1.9, noise: 'chute', draw(c, k) {
  const u = smooth(k), x = w / 2, r = Math.hypot(w, h) * lerp(1.12, 0.16, u), y = lerp(h * 0.45, -r * 1.4, u ** 1.4), n = 12
  c.fillStyle = colours[0]; disc(c, x, y, r - 1)
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.12, b = ((i + 1) / n) * TAU + 0.12; c.fillStyle = colours[i % colours.length]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, b); c.closePath(); c.fill(); c.fillStyle = '#0000001c'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, a + 0.09); c.closePath(); c.fill() }
  c.fillStyle = '#ffffff30'; disc(c, x, y, r * 0.09)
  c.globalAlpha = 1 - u; c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; if (k > 0.2) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.12; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x, y + r * 2.4); c.stroke() }
} })
/** Laces, pulled out of their holes one by one, and then the shoe opens. */
export const laces = (leather = '#7a4524', lace = '#f3ead6', eyes = '#d8b25a'): Arrival => (w, h) => {
  const n = 6, hide = sheet(w, h, (c) => { fill(c, w, h, leather, '#5a3018'); grain(c, w, h, '#0000001c', 1500, 3); grain(c, w, h, '#ffffff12', 900, 3) }), step = h / n, gap = Math.min(w * 0.11, 120)
  return { seconds: 2.1, noise: 'laces', draw(c, k) {
    const u = ramp(k, 0.42, 1)
    for (const s of [-1, 1]) { c.save(); c.translate(s * u * w * 0.54, 0); c.beginPath(); c.rect(s < 0 ? -2 : w / 2, 0, w / 2 + 2, h); c.clip(); c.drawImage(hide, 0, 0); c.strokeStyle = '#e9d8b466'; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(w / 2 + s * 22, 0); c.lineTo(w / 2 + s * 22, h); c.moveTo(w / 2 + s * gap * 1.7, 0); c.lineTo(w / 2 + s * gap * 1.7, h); c.stroke(); c.setLineDash([]); for (let i = 0; i < n; i++) { c.fillStyle = eyes; disc(c, w / 2 + s * gap, (i + 0.5) * step, 17); c.fillStyle = '#2a1a10'; disc(c, w / 2 + s * gap, (i + 0.5) * step, 9) } c.restore() }
    c.strokeStyle = lace; c.lineWidth = 15; c.lineCap = 'round'
    for (let i = 0; i < n - 1; i++) for (const s of [-1, 1]) { const q = 1 - part(k, 0.06 + i * 0.055, 0.2 + i * 0.055); if (q <= 0) continue; const y = (i + 0.5) * step; c.beginPath(); c.moveTo(w / 2 + s * gap, y + step); c.lineTo(lerp(w / 2 + s * gap, w / 2 - s * gap, q), lerp(y + step, y, q)); c.stroke() }
  } }
}
