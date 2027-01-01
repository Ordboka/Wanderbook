// The cars. Eight kinds, each with the few lines that tell it from the others when it is as long as a fingernail: the slope of the back, the height of the bonnet, what is on the roof.
// A car costs two draws whatever it looks like, because it is melted together (see bake.ts). So shape is nearly free, but a new kind of material is not: paint, and one `glow` for the lights.
import type { LocationInfo } from '@/core/types'
import type { Kit } from './kit'
import type * as T from 'three'

export type Body = 'plain' | 'swoop' | 'pod' | 'estate' | 'hatch' | 'suv' | 'pickup' | 'van' | 'tractor'
/** How many there are of each, next to each other. Any numbers will do. */
export type Fleet = Partial<Record<Body, number>>
/** What people drive in a place, by its facts. The registry fills it in, from the cars.ts of the country. */
export const fleets = new WeakMap<LocationInfo, Fleet>()
type Box = Pick<Kit, 'box' | 'cut' | 'disk' | 'glow'>
/** How high the roof is, where its middle is and how long it is: for snow, skis and boxes. */
export interface Roof { y: number; x: number; long: number }
/** Draws one along +x, about .46 long and .22 wide. */
type Draw = (kit: Box, g: T.Object3D, color: string) => Roof

const GLASS = '#33405a', DARK = '#2b2f3a', RED = '#c8282c'
const wheels = ({ disk }: Box, g: T.Object3D, at = 0.14, r = 0.05) => { for (const u of [-at, at]) for (const v of [-0.1, 0.1]) disk(g, '#22202b', r, 0.04, u, r, v - 0.02, r, 12).rotation.x = Math.PI / 2 }
/** Two lamps at the front, and two at the back. */
const lamps = ({ box, glow }: Box, g: T.Object3D, x: number, y: number, back: number, { h = 0.035, w = 0.04, tail = 0.03, up = y } = {}) => { for (const v of [-1, 1]) { box(g, glow('#fff2b8', '#fff7dd'), 0.02, h, w, x, y, v * (0.095 - w / 2)); box(g, RED, 0.012, tail, 0.03, back, up, v * 0.088) } }

export const BODIES: Record<Body, Draw> = {
  /** Any car, of any time. */
  plain(kit, g, color) {
    kit.box(g, color, 0.46, 0.11, 0.22, 0, 0.05, 0)
    kit.box(g, GLASS, 0.25, 0.1, 0.19, -0.02, 0.15, 0)
    kit.box(g, color, 0.23, 0.02, 0.2, -0.02, 0.24, 0)
    wheels(kit, g)
    for (const v of [-0.07, 0.07]) kit.box(g, kit.glow('#fff2b8', '#fff7dd'), 0.02, 0.035, 0.04, 0.23, 0.09, v)
    return { y: 0.26, x: -0.02, long: 0.23 }
  },
  /** A Tesla, more or less: one arch from the bonnet to the tail, a roof of dark glass and no grille. */
  swoop(kit, g, color) {
    kit.cut(g, color, [[-0.225, 0.045], [0.225, 0.045], [0.235, 0.09], [0.205, 0.135], [0.11, 0.165], [-0.2, 0.175], [-0.23, 0.15]], 0.22)
    kit.cut(g, GLASS, [[0.14, 0.155], [0.07, 0.222], [0.01, 0.25], [-0.05, 0.258], [-0.11, 0.246], [-0.215, 0.17]], 0.18)
    kit.cut(g, color, [[-0.225, 0.165], [-0.14, 0.237], [-0.115, 0.248], [-0.125, 0.2], [-0.155, 0.165]], 0.188)
    wheels(kit, g, 0.145, 0.052); lamps(kit, g, 0.215, 0.105, -0.226, { h: 0.016, w: 0.055 })
    kit.box(g, RED, 0.012, 0.014, 0.19, -0.226, 0.135, 0)
    return { y: 0.25, x: -0.04, long: 0.1 }
  },
  /** The other electric ones, such as a Leaf or an ID.3: short, tall and smooth, with the windscreen far in front. */
  pod(kit, g, color) {
    kit.cut(g, color, [[-0.2, 0.045], [0.205, 0.045], [0.215, 0.11], [0.19, 0.15], [0.14, 0.17], [-0.2, 0.18]], 0.22)
    kit.cut(g, GLASS, [[0.17, 0.16], [0.075, 0.25], [-0.16, 0.25], [-0.195, 0.175]], 0.19)
    kit.cut(g, color, [[0.085, 0.245], [0.05, 0.268], [-0.17, 0.268], [-0.2, 0.245]], 0.196)
    wheels(kit, g, 0.14, 0.052); lamps(kit, g, 0.205, 0.115, -0.197, { h: 0.02 })
    kit.box(g, kit.glow('#fff2b8', '#fff7dd'), 0.012, 0.008, 0.16, 0.209, 0.122, 0); kit.box(g, DARK, 0.012, 0.05, 0.19, -0.198, 0.125, 0)
    return { y: 0.268, x: -0.06, long: 0.22 }
  },
  /** A Volvo V70 and its relatives: a long flat roof with rails, a back that is nearly upright, and red lamps all the way up it. */
  estate(kit, g, color) {
    kit.cut(g, color, [[-0.23, 0.05], [0.23, 0.05], [0.23, 0.135], [0.1, 0.158], [-0.23, 0.165]], 0.22)
    kit.cut(g, GLASS, [[0.105, 0.155], [0.035, 0.245], [-0.2, 0.245], [-0.222, 0.16]], 0.19)
    kit.box(g, color, 0.245, 0.018, 0.2, -0.083, 0.24, 0); kit.box(g, color, 0.02, 0.09, 0.196, -0.07, 0.155, 0)
    for (const v of [-0.085, 0.085]) kit.box(g, DARK, 0.2, 0.01, 0.01, -0.09, 0.257, v)
    wheels(kit, g); lamps(kit, g, 0.225, 0.09, -0.222, { tail: 0.11, up: 0.125 }); kit.box(g, DARK, 0.012, 0.045, 0.085, 0.228, 0.085, 0)
    return { y: 0.258, x: -0.083, long: 0.24 }
  },
  /** A Golf or a Yaris: short, with the roof over the back seat and hardly any tail. */
  hatch(kit, g, color) {
    kit.cut(g, color, [[-0.185, 0.05], [0.195, 0.05], [0.2, 0.125], [0.085, 0.157], [-0.185, 0.165]], 0.21)
    kit.cut(g, GLASS, [[0.1, 0.15], [0.03, 0.245], [-0.12, 0.245], [-0.178, 0.16]], 0.18)
    kit.box(g, color, 0.16, 0.018, 0.19, -0.048, 0.24, 0); kit.cut(g, color, [[-0.18, 0.16], [-0.125, 0.25], [-0.085, 0.25], [-0.125, 0.16]], 0.186)
    wheels(kit, g, 0.12); lamps(kit, g, 0.19, 0.09, -0.181, { up: 0.12 }); kit.box(g, DARK, 0.012, 0.025, 0.08, 0.195, 0.09, 0)
    return { y: 0.258, x: -0.048, long: 0.15 }
  },
  /** A RAV4 or an XC60: high off the ground, on big wheels, dark along the bottom. */
  suv(kit, g, color) {
    kit.box(g, DARK, 0.44, 0.04, 0.224, 0, 0.055, 0)
    kit.cut(g, color, [[-0.22, 0.08], [0.22, 0.08], [0.225, 0.155], [0.11, 0.185], [-0.22, 0.19]], 0.22)
    kit.cut(g, GLASS, [[0.115, 0.18], [0.05, 0.265], [-0.17, 0.265], [-0.212, 0.185]], 0.19)
    kit.box(g, color, 0.23, 0.02, 0.2, -0.065, 0.26, 0); kit.box(g, color, 0.022, 0.08, 0.196, -0.06, 0.185, 0)
    wheels(kit, g, 0.14, 0.06); lamps(kit, g, 0.217, 0.125, -0.215, { tail: 0.05, up: 0.135 }); kit.box(g, DARK, 0.012, 0.045, 0.1, 0.22, 0.11, 0)
    return { y: 0.28, x: -0.065, long: 0.22 }
  },
  /** A Hilux: a cab in front and an open bed behind. */
  pickup(kit, g, color) {
    kit.cut(g, color, [[-0.23, 0.07], [0.23, 0.07], [0.23, 0.155], [0.12, 0.178], [-0.23, 0.178]], 0.22)
    kit.cut(g, GLASS, [[0.125, 0.17], [0.07, 0.262], [-0.045, 0.262], [-0.055, 0.17]], 0.19)
    kit.box(g, color, 0.125, 0.018, 0.2, 0.012, 0.257, 0); kit.box(g, color, 0.016, 0.09, 0.196, -0.052, 0.17, 0)
    kit.box(g, DARK, 0.15, 0.004, 0.18, -0.142, 0.177, 0); for (const v of [-0.1, 0.1]) kit.box(g, color, 0.17, 0.03, 0.02, -0.145, 0.175, v); kit.box(g, color, 0.018, 0.03, 0.2, -0.221, 0.175, 0)
    wheels(kit, g, 0.145, 0.06); lamps(kit, g, 0.225, 0.11, -0.227, { tail: 0.05, up: 0.12 }); kit.box(g, DARK, 0.012, 0.05, 0.1, 0.228, 0.1, 0)
    return { y: 0.275, x: 0.012, long: 0.12 }
  },
  /** A Transporter: whoever works with their hands. */
  van(kit, g, color) {
    kit.cut(g, color, [[-0.23, 0.05], [0.225, 0.05], [0.23, 0.135], [0.195, 0.17], [0.125, 0.29], [-0.215, 0.296], [-0.23, 0.28]], 0.22)
    kit.cut(g, GLASS, [[0.202, 0.17], [0.14, 0.276], [0.12, 0.276], [0.17, 0.17]], 0.19); kit.cut(g, GLASS, [[0.16, 0.17], [0.11, 0.255], [0.045, 0.255], [0.045, 0.17]], 0.226)
    kit.box(g, GLASS, 0.012, 0.07, 0.16, -0.228, 0.185, 0)
    wheels(kit, g, 0.145); lamps(kit, g, 0.22, 0.1, -0.226, { tail: 0.07, up: 0.11 }); kit.box(g, DARK, 0.012, 0.03, 0.09, 0.224, 0.1, 0)
    return { y: 0.294, x: -0.045, long: 0.32 }
  },
  /** An A-tractor: a Swedish car that counts as a tractor, so that you may drive it when you are 15, slowly. Often an old Volvo with a small bed behind, and always with a red triangle on the back. https://sv.wikipedia.org/wiki/A-traktor */
  tractor(kit, g, color) {
    kit.cut(g, color, [[-0.06, 0.05], [0.23, 0.05], [0.23, 0.14], [0.09, 0.155], [-0.06, 0.16]], 0.22); kit.box(g, DARK, 0.18, 0.05, 0.16, -0.14, 0.06, 0)
    kit.cut(g, GLASS, [[0.095, 0.15], [0.05, 0.245], [-0.045, 0.245], [-0.055, 0.15]], 0.19)
    kit.box(g, color, 0.105, 0.018, 0.2, 0, 0.24, 0); kit.box(g, color, 0.014, 0.09, 0.196, -0.05, 0.155, 0)
    kit.box(g, '#a8794c', 0.165, 0.035, 0.22, -0.147, 0.11, 0); for (const v of [-0.06, 0, 0.06]) kit.box(g, kit.glow('#fff2b8', '#fff7dd'), 0.014, 0.024, 0.032, 0.045, 0.258, v)
    wheels(kit, g); lamps(kit, g, 0.225, 0.09, -0.228, { up: 0.07 }); kit.box(g, DARK, 0.012, 0.04, 0.085, 0.228, 0.085, 0)
    for (const [c, k, x] of [[RED, 1, -0.235], ['#ff8a3c', 0.6, -0.24]] as const) kit.cut(g, c, [[-0.062 * k, -0.035 * k], [0.062 * k, -0.035 * k], [0, 0.072 * k]], 0.012, x, 0.15, 0).rotation.y = Math.PI / 2
    return { y: 0.258, x: 0, long: 0.085 }
  },
}

/** Deals them out so that every handful of cars already has the right mix, and the same one on the next visit. */
export function picker() {
  const owed = new Map<Body, number>()
  return (fleet?: Fleet): Body => {
    const all = Object.entries(fleet ?? {}) as [Body, number][]; if (!all.length) return 'plain'
    let next = all[0][0], sum = 0
    for (const [b, n] of all) { owed.set(b, (owed.get(b) ?? 0) + n); sum += n; if (owed.get(b)! > owed.get(next)!) next = b }
    owed.set(next, owed.get(next)! - sum)
    return next
  }
}
