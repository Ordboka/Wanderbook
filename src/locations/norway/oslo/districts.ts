// The houses of Oslo. Every part of town has its own: closed blocks of tall houses in the centre and the west, strong colours east of the river, and the wooden houses of Kampen and Vålerenga.
import type * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'

type P = T.Object3D
export interface Look {
  walls: string[]
  roofs: string[]
  /** From the street to the gutter, and how high the roof is above that. */
  high: number
  rise: number
  /** Shops at street level, in these colours. */
  shops?: string[]
  /** A round tower at some of the corners. */
  tower?: boolean
  /** Hedges along the street. */
  garden?: boolean
}
const SLATE = ['#5f646c', '#6d6a6b', '#565b66', '#77706c'], TILE = ['#b0593f', '#9c4d3a', '#bd6c4b', '#8a5648']
export const LOOKS = {
  /** Around Karl Johan and the grid of Christian IV: tall, pale and grey, with slate on top. */
  centre: { walls: ['#f6e8c8', '#ecd6a8', '#e6e6dc', '#f0cf94', '#dcc19a', '#d5dfe0', '#f2dcc4', '#e3b796'], roofs: SLATE, high: 0.72, rise: 0.16, shops: ['#3e4a52', '#5a3f38', '#2f5a54', '#6b5a3c'] },
  /** Frogner and Majorstuen: cream and light colours, towers at the corners, hedges in front. */
  west: { walls: ['#f6eedc', '#f0dfbd', '#e9e6da', '#f3d9b4', '#dfe3d9', '#ecd0b8'], roofs: [...SLATE, '#8a5648'], high: 0.62, rise: 0.19, tower: true, garden: true },
  /** St. Hanshaugen and Bislett: ochre. */
  north: { walls: ['#e6b987', '#edcf94', '#d99f6c', '#e8c9b8', '#d6c7a4', '#e3a878'], roofs: [...TILE, '#6d6a6b'], high: 0.58, rise: 0.17 },
  /** Grünerløkka and Grønland. */
  east: { walls: ['#c4604a', '#d98d4a', '#dfae4c', '#b5533c', '#dba58c', '#7fa39a', '#a94a3c', '#d7c08a', '#6f8fa6'], roofs: [...TILE, '#5f646c'], high: 0.55, rise: 0.17, shops: ['#2f5a54', '#7a3b34', '#33405a', '#c98a2c', '#4f6b3c'] },
  /** Sagene and Torshov: brick around green yards. */
  brick: { walls: ['#b5533c', '#a4523c', '#c98a68', '#8f4433', '#b8674c'], roofs: TILE, high: 0.56, rise: 0.15 },
} satisfies Record<string, Look>
export type District = keyof typeof LOOKS

export function builder(kit: Kit, root: P, G: number, tree: (p: P, x: number, z: number, h: number, y: number) => void) {
  const pick = <X>(list: readonly X[], n: number, k: number) => list[Math.floor(dice(n, k) * list.length)]
  /** One house in a row, `long` along the street, which is at +x. `back`: windows on the other side as well. `side`: it stands at a corner and has windows at that end. */
  const house = (p: P, x: number, z: number, turn: number, long: number, deep: number, look: Look, n: number, { back = true, side = 0 } = {}) => {
    const g = kit.group(p, x, 0, z), h = look.high * (0.86 + 0.26 * dice(n, 3)), a = deep / 2, rise = look.rise * (0.85 + 0.3 * dice(n, 4)), wall = pick(look.walls, n, 1), shop = look.shops && dice(n, 7) < 0.7
    g.rotation.y = turn
    kit.box(g, wall, deep, h, long); kit.box(g, '#fff6e6', deep + 0.03, 0.025, long, 0, h - 0.012, 0)
    // Steep below and nearly flat on top, as roofs in a city are.
    kit.cut(g, pick(look.roofs, n, 2), [[-a - 0.01, 0], [a + 0.01, 0], [a * 0.56, rise * 0.82], [0, rise], [-a * 0.56, rise * 0.82]], long - 0.004, 0, h + 0.012, 0)
    const ground = shop ? 0.15 : 0.04, floors = Math.max(2, Math.round((h - ground) / 0.17)), step = (h - ground - 0.02) / floors, bays = Math.max(2, Math.round(long / 0.17)), lit = (f: number, k: number) => (dice(n + f * 3, k * 9) < 0.6 ? kit.window : kit.windowOff)
    for (let f = 0; f < floors; f++) {
      const y = ground + step * (f + 0.24)
      for (let i = 0; i < bays; i++) { const w = lerp(-long / 2, long / 2, (i + 0.5) / bays); kit.box(g, lit(f, i), 0.012, step * 0.58, 0.062, a + 0.003, y, w); if (back && i % 2 === 0) kit.box(g, lit(f, i + 7), 0.012, step * 0.5, 0.062, -a - 0.003, y, w) }
      if (side) for (const k of [-0.25, 0.25]) kit.box(g, lit(f, k), 0.062, step * 0.58, 0.012, k * deep, y, side * (long / 2 + 0.003))
    }
    if (shop) { kit.box(g, kit.window, 0.014, 0.085, long * 0.82, a + 0.003, 0.03, 0); kit.box(g, pick(look.shops!, n, 8), 0.05, 0.022, long * 0.9, a + 0.015, 0.122, 0) } else kit.box(g, pick(['#5a3f38', '#2f5a54', '#33405a'], n, 8), 0.014, 0.1, 0.05, a + 0.004, 0, 0)
    if (dice(n, 5) < 0.55) for (const k of long > 0.5 ? [-0.25, 0.25] : [0]) { kit.box(g, wall, 0.07, 0.075, 0.075, a * 0.74, h + 0.03, k * long); kit.box(g, kit.window, 0.008, 0.045, 0.045, a * 0.74 + 0.036, h + 0.043, k * long) }
    if (dice(n, 6) < 0.6) kit.box(g, '#8f5a48', 0.06, 0.1, 0.06, -a * 0.3, h + rise * 0.85, long * 0.3)
    return h
  }
  /** Houses wall to wall round a back yard, which is how the old city is built. The pavement around it is what makes the streets. */
  const block = (x: number, z: number, w: number, d: number, turn: number, n: number, look: Look) => {
    const g = kit.group(root, x, G, z), deep = Math.min(0.42, d * 0.3), yard = [w - deep * 2, d - deep * 2] as const; g.rotation.y = turn
    kit.box(g, '#ece5d5', w + 0.15, 0.045, d + 0.15, 0, -0.01, 0); kit.box(g, dice(n, 11) < 0.7 ? '#a3bd80' : '#cfc3ac', yard[0], 0.03, yard[1], 0, 0.03, 0)
    const row = (long: number, off: number, face: number, at: number, ends: boolean) => {
      const many = Math.max(1, Math.round(long / 0.56)), part = long / many, side = kit.group(g, 0, 0.03, 0); side.rotation.y = face
      for (let i = 0; i < many; i++) house(side, off - deep / 2, lerp(-long / 2, long / 2, (i + 0.5) / many), 0, part, deep, look, n * 13 + at * 7 + i, { side: ends ? (i ? (i === many - 1 ? 1 : 0) : -1) : 0, back: yard[1] > 0.5 })
    }
    row(w, d / 2, -Math.PI / 2, 1, true); row(w, d / 2, Math.PI / 2, 2, true); row(yard[1], w / 2, 0, 3, false); row(yard[1], w / 2, Math.PI, 4, false)
    if (look.tower && dice(n, 12) < 0.75) { const s = dice(n, 13) < 0.5 ? -1 : 1, e = dice(n, 14) < 0.5 ? -1 : 1, h = look.high * 1.16, c = pick(look.walls, n, 15); kit.disk(g, c, 0.105, h, s * (w / 2 - 0.035), 0.03, e * (d / 2 - 0.035), 0.105, 12); kit.cone(g, pick(SLATE, n, 16), 0.13, 0.25, s * (w / 2 - 0.035), h + 0.03, e * (d / 2 - 0.035), 12); for (let y = 0.14; y < h - 0.08; y += 0.17) kit.box(g, kit.window, 0.06, 0.09, 0.215, s * (w / 2 - 0.035), y, e * (d / 2 - 0.035)) }
    if (look.garden) for (const s of [-1, 1]) kit.box(g, '#7ba25c', w * 0.82, 0.055, 0.045, 0, 0.03, s * (d / 2 + 0.05))
    if (Math.min(...yard) > 0.3) tree(g, (dice(n, 17) - 0.5) * yard[0] * 0.5, 0, 0.55 + 0.2 * dice(n, 18), 0.04)
  }
  /** Two or three houses side by side, where there is no room for a whole block. */
  const terrace = (x: number, z: number, w: number, d: number, turn: number, n: number, look: Look) => {
    const g = kit.group(root, x, G, z), many = Math.max(1, Math.round(w / 0.5)); g.rotation.y = turn; kit.box(g, '#ece5d5', w + 0.12, 0.045, d + 0.12, 0, -0.01, 0)
    const side = kit.group(g, 0, 0.03, 0); side.rotation.y = dice(n, 20) < 0.5 ? Math.PI / 2 : -Math.PI / 2
    for (let i = 0; i < many; i++) house(side, 0, lerp(-w / 2, w / 2, (i + 0.5) / many), 0, w / many, d, look, n * 11 + i, { side: many === 1 ? 1 : i ? (i === many - 1 ? 1 : 0) : -1 })
  }
  /** A small wooden house with a fence and something green, as in Kampen and Vålerenga. */
  const cottage = (x: number, z: number, turn: number, n: number) => {
    const g = kit.group(root, x, G, z), w = 0.34, d = 0.42 + 0.1 * dice(n, 1), h = dice(n, 2) < 0.4 ? 0.36 : 0.25, rise = 0.17, wall = pick(['#f6f1e4', '#e9c46a', '#b8493a', '#9fb7ab', '#f0e2c4', '#c98a5a', '#8fa9ba', '#f6f1e4'], n, 3), roof = pick(['#a3543c', '#8a5648', '#5f5a5c', '#b0613f'], n, 4)
    g.rotation.y = turn + (dice(n, 5) < 0.3 ? Math.PI / 2 : 0)
    kit.box(g, '#a9c485', 0.66, 0.024, 0.62); kit.cut(g, wall, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rise], [-w / 2, h]], d, 0, 0.01, 0)
    for (const s of [-1, 1]) { kit.box(g, roof, Math.hypot(w / 2, rise) + 0.05, 0.03, d + 0.07, s * (w / 4 + 0.014), h + rise / 2 + 0.005, 0).rotation.z = -s * Math.atan2(rise, w / 2); for (let y = 0.07; y < h - 0.07; y += 0.14) for (const k of [-0.28, 0.28]) kit.box(g, dice(n, y * 90 + k) < 0.6 ? kit.window : kit.windowOff, 0.012, 0.075, 0.065, s * (w / 2 + 0.003), y, k * d); for (const k of [-0.07, 0.07]) kit.box(g, kit.window, 0.05, 0.065, 0.012, k, h * 0.45, s * (d / 2 + 0.003)) }
    kit.box(g, '#8f5a48', 0.045, 0.1, 0.045, 0.03, h + rise * 0.8, 0.07)
    for (const s of [-1, 1]) kit.box(g, '#f4efe2', 0.012, 0.06, 0.6, s * 0.325, 0.02, 0)
    if (dice(n, 6) < 0.6) tree(g, 0.245, 0.17, 0.36 + 0.15 * dice(n, 7), 0.01)
  }
  return { block, terrace, cottage }
}

/** What `pack` has to know about a spot: does a house of this size stand free of streets, water and sights there? */
type Free = (x: number, z: number, w: number, d: number, turn: number) => boolean
/** Fills a part of town with blocks, the largest first, in straight rows along `turn`. Nothing is closer than `gap` to what it has put down already. */
export function pack(zone: [number, number][], sizes: [w: number, d: number][], gap: number, turn: number, free: Free, put: (x: number, z: number, w: number, d: number, n: number) => void, step = 0.3) {
  const co = Math.cos(turn), si = Math.sin(turn), lay = zone.map(([x, z]) => [x * co - z * si, x * si + z * co]), us = lay.map((v) => v[0]), vs = lay.map((v) => v[1]), done: [number, number, number, number][] = []
  for (const [w, d] of sizes) for (let v = Math.min(...vs) + d / 2; v < Math.max(...vs); v += step) for (let u = Math.min(...us) + w / 2; u < Math.max(...us); u += step) {
    if (done.some(([a, b, c, e]) => Math.abs(a - u) < (w + c) / 2 + gap - 1e-6 && Math.abs(b - v) < (d + e) / 2 + gap - 1e-6)) continue
    const x = u * co + v * si, z = v * co - u * si
    if (free(x, z, w, d, turn)) { done.push([u, v, w, d]); put(x, z, w, d, Math.round(Math.abs(x * 31 + z * 57))) }
  }
}
