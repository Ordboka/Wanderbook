// A block of flats like kit.block, but with one big window you can look into. Somebody lives there.
import type * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, Paint } from '@/engine/kit'

export interface HomeLook { w: number; h: number; d: number; floors: number; bays: number; turn?: number; y?: number; roof?: string; /** Windows in a row on the end walls, when that is not the same as `bays`. */ ends?: number; /** Which floor, from 0. */ floor: number; /** How wide the big window is. */ view: number; paper: Paint; /** A pitched roof this high instead of a flat one, with the gable over the big window. A front door on the other side comes with it. */ gable?: number; /** Only the walls and the room: the roof and the ordinary windows are drawn by whoever asks. */ bare?: boolean }

/** Returns the house, and the room: its origin is on the floor, in the middle of the window, and the street is towards +z. */
export function home(kit: Kit, p: T.Object3D, color: string, x: number, z: number, { w, h, d, floors, bays, ends = bays, turn = 0, y = 0, roof = '#6a5a58', floor, view, paper, gable = 0, bare = false }: HomeLook) {
  const g = kit.group(p, x, y, z), each = h / floors, low = floor * each, high = low + each, deep = d * 0.55, side = (w - view) / 2, trim = '#fff4e2', wall = 0.03
  g.rotation.y = turn
  // The house, built around a hole.
  if (low) kit.box(g, color, w, low, d)
  if (h - high > 0.001) kit.box(g, color, w, h - high, d, 0, high, 0)
  for (const s of [-1, 1]) kit.box(g, color, side, each, d, s * (view + side) / 2, low, 0)
  kit.box(g, color, view, each, d - deep, 0, low, -deep / 2)
  kit.box(g, color, view, each * 0.1, wall, 0, low, (d - wall) / 2); kit.box(g, color, view, each * 0.07, wall, 0, high - each * 0.07, (d - wall) / 2)
  // Wallpaper and floorboards.
  kit.box(g, paper, view, each, 0.01, 0, low, d / 2 - deep + 0.005); for (const s of [-1, 1]) kit.box(g, paper, 0.01, each, deep - wall, s * (view / 2 - 0.005), low, (d - deep - wall) / 2)
  kit.box(g, '#b98a5a', view, 0.01, deep - wall, 0, low, (d - deep - wall) / 2)
  for (const s of [-1, 1]) kit.box(g, trim, 0.025, each * 0.87, 0.03, s * (view / 2 + 0.01), low + each * 0.08, d / 2)
  for (const v of [0.08, 0.92]) kit.box(g, trim, view + 0.045, 0.025, 0.03, 0, low + each * v, d / 2)
  // The roof and all the ordinary windows, as in kit.block.
  if (gable) {
    kit.cut(g, color, [[-w / 2, 0], [w / 2, 0], [0, gable]], d, 0, h, 0)
    for (const s of [-1, 1]) kit.box(g, roof, Math.hypot(w / 2, gable) + 0.05, 0.035, d + 0.09, s * (w / 4 + 0.015), h + gable / 2 - 0.005, 0).rotation.z = -s * Math.atan2(gable, w / 2)
    kit.box(g, trim, 0.1, each * 0.66, 0.03, 0, 0, -d / 2); kit.box(g, '#7a3f35', 0.075, each * 0.62, 0.05, 0, 0, -d / 2)
  } else if (!bare) kit.box(g, trim, w + 0.05, 0.04, d + 0.05, 0, h - 0.02, 0), kit.box(g, roof, w - 0.04, 0.07, d - 0.04, 0, h + 0.02, 0)
  const row = (len: number, off: number, across: boolean, bays: number) => {
    for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) for (const s of [-1, 1]) {
      const u = ((i + 0.5) / bays - 0.5) * len, a = Math.min(0.15, (len / bays) * 0.45), b = each * 0.46, v = (f + 0.3) * each
      if (!across && s > 0 && f === floor && Math.abs(u) < (view + a) / 2 + 0.03) continue
      const pane = (c: Paint, more: number, out: number) => kit.box(g, c, across ? out : a + more, b + more, across ? a + more : out, across ? s * off : u, v - more / 2, across ? u : s * off)
      pane(trim, 0.03, 0.025); pane(dice(u * 7 + x + s, f + z) < 0.6 ? kit.window : kit.windowOff, 0, 0.04)
    }
  }
  if (!bare) { row(w, d / 2, false, bays); row(d, w / 2, true, ends) }
  return { g, room: kit.group(g, 0, low + 0.01, d / 2 - wall) }
}

/** A football shirt in blue and red, for somebody in a blue coat: stripes, collar and cuffs. No badge. */
export const SHIRT = '#1d4fb8'
export function stripes(kit: Kit, fan: ReturnType<Kit['person']>) {
  const red = '#d8283a'
  for (const x of [-0.042, 0.042]) for (const s of [-1, 1]) { kit.rod(fan.g, red, [x, 0.145, s * 0.093], [x, 0.23, s * 0.088], 0.013); kit.rod(fan.g, red, [x, 0.23, s * 0.088], [x * 0.9, 0.33, s * 0.06], 0.013) }
  kit.disk(fan.g, red, 0.05, 0.02, 0, 0.345, 0, 0.045, 12)
  for (const [a, s] of [[fan.armL, -1], [fan.armR, 1]] as const) kit.ball(a, red, 0.031, s * 0.022, -0.115, 0, 0.018)
}
