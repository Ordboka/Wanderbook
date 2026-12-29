// Paper, scissors and paint for the stickers. Every drawing is 120 by 120.
import { times } from '../patterns'

export const INK = '#2b2118', CREAM = '#fbf1d8', RED = '#c23b2a', BLUE = '#1f5d86', GOLD = '#e3a72f', GREEN = '#2f6b4f', SNOW = '#f4f7f5', NIGHT = '#16233f', SEA = '#2a7f8c', SKY = '#9cc4cf', DAWN = '#f2c98a', BRICK = '#a5432f', ROCK = '#77706a', WOOD = '#6b3d20'
let count = 0
export const uid = () => `s${count++}`

// ---- Paint
export const c = (x: number, y: number, r: number, fill: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`
export const e = (x: number, y: number, rx: number, ry: number, fill: string, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`
export const r = (x: number, y: number, w: number, h: number, fill: string, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`
export const p = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
/** A line, with round ends. */
export const l = (d: string, colour: string, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
/** From here down. */
export const down = (y: number, colour: string) => r(-10, y, 140, 130, colour)
export const move = (x: number, y: number, k: number, body: string, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${body}</g>`
export const twice = (body: string) => `${body}<g transform="translate(120 0) scale(-1 1)">${body}</g>`
export const waves = (y: number, colour: string, n = 4) => l(times(n, (i) => `M${14 + i * (96 / n)} ${y + (i % 2) * 5}q4-4 8 0t8 0`), colour, 1.5)
export const flakes = (n: number, h: number, colour = '#fff') => times(n, (i) => c(12 + ((i * 37) % 98), 10 + ((i * 23) % h), 1 + (i % 3) * 0.35, colour))
export const rays = (x: number, y: number, a: number, b: number, n: number, colour: string, w = 2) => l(times(n, (i) => { const t = (i / n) * Math.PI * 2; return `M${(x + Math.cos(t) * a).toFixed(1)} ${(y + Math.sin(t) * a).toFixed(1)}L${(x + Math.cos(t) * b).toFixed(1)} ${(y + Math.sin(t) * b).toFixed(1)}` }), colour, w)
/** A mountain with snow on it. */
export const peak = (x: number, foot: number, w: number, h: number, colour: string, snow = SNOW) => `${p(`M${x - w / 2} ${foot}L${x} ${foot - h}L${x + w / 2} ${foot}z`, colour)}${snow && p(`M${x} ${foot - h}l${w * 0.16} ${h * 0.32}l${-w * 0.08} ${-h * 0.04}l${-w * 0.06} ${h * 0.09}l${-w * 0.08} ${-h * 0.08}l${-w * 0.1} ${h * 0.03}z`, snow)}`
export const fir = (x: number, foot: number, h: number, colour = GREEN) => p(`M${x} ${foot - h}l${h * 0.24} ${h * 0.4}h${-h * 0.1}l${h * 0.18} ${h * 0.45}h${-h * 0.26}v${h * 0.15}h${-h * 0.12}v${-h * 0.15}h${-h * 0.26}l${h * 0.18} ${-h * 0.45}h${-h * 0.1}z`, colour)
/** A wooden house with its gable to the street, standing on `foot`. */
export const house = (x: number, foot: number, w: number, h: number, wall: string, roof = INK, windows = CREAM) => `${p(`M${x} ${foot}V${foot - h}l${w / 2} ${-w * 0.42}l${w / 2} ${w * 0.42}V${foot}z`, wall)}${l(`M${x - 1.5} ${foot - h + 1}L${x + w / 2} ${foot - h - w * 0.44}L${x + w + 1.5} ${foot - h + 1}`, roof, 2.5)}${r(x + w * 0.18, foot - h + 3, w * 0.22, h * 0.28, windows)}${r(x + w * 0.6, foot - h + 3, w * 0.22, h * 0.28, windows)}`
export const word = (text: string, x: number, y: number, size: number, colour: string, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${colour}" text-anchor="middle" ${more}>${text}</text>`

// ---- Scissors
const gon = (n: number, f: (i: number) => number, turn = -90) => `${Array.from({ length: n }, (_, i) => { const a = ((turn + (i * 360) / n) * Math.PI) / 180, d = f(i); return `${i ? 'L' : 'M'}${(60 + Math.cos(a) * d).toFixed(1)} ${(60 + Math.sin(a) * d).toFixed(1)}` }).join('')}z`
const box = (w: number, h: number, k = 5) => `M${60 - w / 2 + k} ${60 - h / 2}h${w - 2 * k}q${k} 0 ${k} ${k}v${h - 2 * k}q0 ${k} ${-k} ${k}h${2 * k - w}q${-k} 0 ${-k} ${-k}v${2 * k - h}q0 ${-k} ${k} ${-k}z`
/** What a sticker can be cut to, and how wide its picture is where the name usually goes. */
const cuts = {
  round: ['M60 2a58 58 0 0 1 0 116a58 58 0 0 1 0-116z', 84],
  wide: [box(116, 88), 98],
  tall: [box(88, 116), 72],
  square: [box(104, 104), 86],
  oval: ['M60 15a58 45 0 0 1 0 90a58 45 0 0 1 0-90z', 80],
  shield: ['M60 3c14 9 32 11 50 9 3 48-8 84-50 106C18 96 7 60 10 12c18 2 36 0 50-9z', 88],
  diamond: ['M60 1l59 59-59 59L1 60z', 90],
  sign: ['M60 6q5 0 8 5l49 88q4 9-6 9H9q-10 0-6-9L52 11q3-5 8-5z', 74],
  hexagon: [gon(6, () => 59), 86],
  seal: [gon(48, (i) => (i % 2 ? 59 : 54.5)), 84],
  saw: [gon(28, (i) => (i % 2 ? 49 : 59), -96), 78],
  arch: ['M12 118V56a48 48 0 0 1 96 0v62z', 78],
  house: ['M60 2l54 42h-7v74H13V44H6z', 80],
  apple: ['M61 24c6-12 13-19 24-21 0 10-6 17-14 20 24-7 44 9 42 40-2 32-23 57-41 55-7-1-10-3-13-3s-6 2-13 3C28 120 8 95 6 63 4 32 26 14 50 22c4 1 7 2 11 2z', 82],
  pick: ['M60 116C40 116 4 48 6 28 8 8 40 4 60 4s52 4 54 24c2 20-34 88-54 88z', 84],
  drop: ['M60 1c10 20 48 46 48 72a48 45 0 0 1-96 0C12 47 50 21 60 1z', 78],
  tin: [box(118, 76, 24), 92],
} satisfies Record<string, [string, number]>
export type Cut = keyof typeof cuts

interface Extra { /** Where the name is. It gets as large as fits. */ y?: number; ink?: string; size?: number; /** Behind the name, from side to side. */ band?: string; /** A ribbon across it instead, for a name that is wider than the picture. */ ribbon?: string; wide?: number; rim?: string }
/** One sticker: paper with a white edge, a picture, and the name. */
export function sticker(cut: Cut, sky: string, body: string, name: string, { y = 97, ink = CREAM, size = 30, band, ribbon, wide, rim = CREAM }: Extra = {}) {
  // A circle gets narrower towards the bottom.
  const [shape, most] = cuts[cut], id = uid(), room = cut === 'round' || cut === 'seal' ? Math.min(most, 1.86 * Math.sqrt(51 ** 2 - (y - 65) ** 2)) : most
  const across = ribbon ? 98 : wide ?? room, fits = Math.min(size, 17.5, across / (name.length * 0.6))
  const inner = `transform="translate(6 6) scale(.9)"`
  return `<defs><clipPath id="${id}"><path d="${shape}" ${inner}/></clipPath></defs><path d="${shape}" fill="${rim}"/><g clip-path="url(#${id})">${r(0, 0, 120, 120, sky)}${body}${band ? down(y - fits * 0.72 - 5, band) : ''}</g>${ribbon ? p(`M3 ${y - 14}h114l-5 9.500 5 9.500H3l5-9.500z`, ribbon, `stroke="${CREAM}" stroke-width="2"`) : ''}${word(name, 60, y, +fits.toFixed(1), ink)}`
}
