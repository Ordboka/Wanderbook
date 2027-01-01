// The cars. Sixteen kinds and a plain one, each with the few lines that tell it from the others when it is as long as a fingernail: the slope of the back, the height of the bonnet, what is on the roof.
// A car costs two draws whatever it looks like, because it is melted together (see bake.ts). So shape is nearly free, but a new kind of material is not: paint, and one `glow` for the lights.
import type { LocationInfo } from '@/core/types'
import type { Kit } from './kit'
import type * as T from 'three'

export type Body = 'plain' | 'swoop' | 'pod' | 'estate' | 'hatch' | 'suv' | 'pickup' | 'van' | 'tractor' | 'saloon' | 'buzz' | 'volvo' | 'bmw' | 'brick' | 'saab' | 'boxy' | 'beetle'
/** How many there are of each, next to each other. Any numbers will do. Kinds that are alike stand next to each other: then a handful of cars has the right number of electric ones, whichever those are. */
export type Fleet = Partial<Record<Body, number>>
/** What people drive in a place, by its facts. The registry fills it in, from the cars.ts of the country. */
export const fleets = new WeakMap<LocationInfo, Fleet>()
type Box = Pick<Kit, 'box' | 'cut' | 'disk' | 'glow'>
/** How high the roof is, where its middle is and how long it is: for snow, skis and boxes. */
export interface Roof { y: number; x: number; long: number }
/** Draws one along +x, about .46 long and .22 wide. */
type Draw = (kit: Box, g: T.Object3D, color: string) => Roof

const GLASS = '#33405a', DARK = '#2b2f3a', RED = '#c8282c', CHROME = '#d9dee2', WHITE = '#f6f3ea'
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
  /** A Tesla Model 3: lower than the other one, and with a short boot behind the glass. */
  saloon(kit, g, color) {
    kit.cut(g, color, [[-0.23, 0.045], [0.225, 0.045], [0.235, 0.085], [0.21, 0.122], [0.11, 0.148], [-0.15, 0.156], [-0.232, 0.15]], 0.22)
    kit.cut(g, GLASS, [[0.13, 0.14], [0.05, 0.208], [-0.01, 0.23], [-0.06, 0.23], [-0.11, 0.208], [-0.175, 0.152]], 0.18); for (const v of [-0.091, 0.091]) kit.cut(g, color, [[-0.19, 0.15], [-0.112, 0.209], [-0.085, 0.219], [-0.095, 0.19], [-0.13, 0.15]], 0.012, 0, 0, v)
    wheels(kit, g, 0.145); lamps(kit, g, 0.215, 0.1, -0.23, { h: 0.014, w: 0.06, tail: 0.022, up: 0.122 })
    return { y: 0.228, x: -0.035, long: 0.08 }
  },
  /** An ID. Buzz: white above and coloured below, like the camper vans of the sixties. */
  buzz(kit, g, color) {
    kit.cut(g, color, [[-0.226, 0.045], [0.222, 0.045], [0.234, 0.09], [0.228, 0.145], [-0.23, 0.165]], 0.22); kit.cut(g, WHITE, [[-0.23, 0.163], [0.228, 0.144], [0.212, 0.175], [0.145, 0.275], [0.11, 0.292], [-0.2, 0.292], [-0.222, 0.275]], 0.218)
    kit.cut(g, GLASS, [[0.216, 0.176], [0.158, 0.266], [0.13, 0.266], [0.18, 0.176]], 0.19); kit.cut(g, GLASS, [[0.175, 0.178], [0.125, 0.258], [-0.19, 0.258], [-0.205, 0.178]], 0.224); for (const x of [0.03, -0.085]) kit.box(g, WHITE, 0.014, 0.09, 0.227, x, 0.174, 0)
    for (const s of [-1, 1]) kit.cut(g, WHITE, [[0, 0.07], [0.02, 0.07], [0.09, 0.14], [0.055, 0.14]].map(([a, b]) => [a * s, b] as [number, number]), 0.01, 0.2305, 0, 0).rotation.y = Math.PI / 2
    kit.box(g, GLASS, 0.012, 0.07, 0.17, -0.225, 0.185, 0); wheels(kit, g, 0.145, 0.056); lamps(kit, g, 0.222, 0.118, -0.229, { h: 0.02, w: 0.035, tail: 0.02, up: 0.135 }); kit.box(g, RED, 0.012, 0.01, 0.19, -0.23, 0.14, 0)
    return { y: 0.291, x: -0.045, long: 0.3 }
  },
  /** A new Volvo: lamps like a T lying down, and red ones that climb the corners and turn in at the shoulder. */
  volvo(kit, g, color) {
    kit.box(g, DARK, 0.44, 0.03, 0.222, 0, 0.05, 0); kit.cut(g, color, [[-0.225, 0.07], [0.226, 0.07], [0.232, 0.15], [0.11, 0.174], [-0.226, 0.182]], 0.22)
    kit.cut(g, GLASS, [[0.118, 0.168], [0.045, 0.25], [-0.15, 0.25], [-0.212, 0.178]], 0.19); kit.cut(g, color, [[0.06, 0.243], [0.03, 0.264], [-0.16, 0.264], [-0.19, 0.243]], 0.2); kit.cut(g, color, [[-0.14, 0.175], [-0.115, 0.25], [-0.165, 0.25], [-0.21, 0.175]], 0.196)
    wheels(kit, g, 0.142, 0.056); kit.box(g, DARK, 0.012, 0.05, 0.085, 0.228, 0.085, 0); kit.box(g, CHROME, 0.014, 0.008, 0.1, 0.229, 0.106, 0).rotation.x = 0.5
    for (const v of [-1, 1]) { const white = kit.glow('#fff2b8', '#fff7dd'); kit.box(g, white, 0.014, 0.042, 0.016, 0.228, 0.095, v * 0.097); kit.box(g, white, 0.014, 0.012, 0.045, 0.229, 0.11, v * 0.073); kit.cut(g, RED, [[-0.231, 0.125], [-0.215, 0.125], [-0.2, 0.18], [-0.16, 0.243], [-0.18, 0.243], [-0.222, 0.185]], 0.018, 0, 0, v * 0.091); kit.box(g, RED, 0.012, 0.016, 0.045, -0.226, 0.15, v * 0.078) }
    return { y: 0.263, x: -0.065, long: 0.2 }
  },
  /** A BMW: a long bonnet, a proper boot, four round eyes and two nostrils. */
  bmw(kit, g, color) {
    kit.cut(g, color, [[-0.23, 0.045], [0.228, 0.045], [0.236, 0.125], [0.215, 0.14], [0.07, 0.155], [-0.13, 0.163], [-0.232, 0.158]], 0.22)
    kit.cut(g, GLASS, [[0.085, 0.15], [0.02, 0.24], [-0.09, 0.24], [-0.155, 0.158]], 0.18); kit.cut(g, color, [[0.025, 0.235], [0.005, 0.252], [-0.08, 0.252], [-0.1, 0.235]], 0.188); kit.cut(g, color, [[-0.105, 0.16], [-0.075, 0.24], [-0.095, 0.24], [-0.165, 0.155]], 0.186)
    wheels(kit, g, 0.145, 0.053); for (const v of [-1, 1]) { kit.box(g, CHROME, 0.01, 0.052, 0.035, 0.234, 0.074, v * 0.02); kit.box(g, DARK, 0.014, 0.04, 0.025, 0.235, 0.08, v * 0.02); for (const k of [0.058, 0.09]) kit.disk(g, kit.glow('#fff2b8', '#fff7dd'), 0.014, 0.012, 0.228, 0.108, v * k, 0.014, 8).rotation.z = -Math.PI / 2; kit.box(g, RED, 0.012, 0.026, 0.055, -0.231, 0.115, v * 0.078) }
    return { y: 0.251, x: -0.038, long: 0.09 }
  },
  /** A Volvo 240, drawn with a ruler. */
  brick(kit, g, color) {
    kit.box(g, color, 0.43, 0.105, 0.216, 0, 0.05, 0); kit.cut(g, GLASS, [[0.075, 0.153], [0.035, 0.242], [-0.095, 0.242], [-0.13, 0.153]], 0.186)
    kit.box(g, color, 0.135, 0.016, 0.194, -0.03, 0.24, 0); kit.box(g, color, 0.013, 0.09, 0.191, -0.03, 0.153, 0); kit.cut(g, color, [[-0.095, 0.15], [-0.08, 0.245], [-0.095, 0.245], [-0.13, 0.15]], 0.191)
    for (const s of [-1, 1]) kit.box(g, DARK, 0.03, 0.028, 0.224, s * 0.22, 0.055, 0); kit.box(g, DARK, 0.43, 0.009, 0.22, 0, 0.1, 0)
    wheels(kit, g, 0.135); lamps(kit, g, 0.208, 0.1, -0.214, { h: 0.042, w: 0.05, tail: 0.048, up: 0.095 }); kit.box(g, CHROME, 0.012, 0.046, 0.085, 0.213, 0.098, 0); kit.box(g, DARK, 0.014, 0.034, 0.073, 0.214, 0.104, 0)
    return { y: 0.255, x: -0.03, long: 0.13 }
  },
  /** A Saab 900: a windscreen that stands up, a back that slopes all the way down, and a small spoiler at the end of it. */
  saab(kit, g, color) {
    kit.cut(g, color, [[-0.215, 0.05], [0.222, 0.05], [0.226, 0.112], [0.205, 0.132], [0.06, 0.16], [-0.222, 0.155]], 0.214); kit.box(g, DARK, 0.45, 0.022, 0.22, 0, 0.055, 0)
    kit.cut(g, GLASS, [[0.07, 0.155], [0.035, 0.245], [-0.045, 0.245], [-0.2, 0.155]], 0.18); kit.cut(g, color, [[0.04, 0.24], [0.025, 0.257], [-0.045, 0.257], [-0.075, 0.24]], 0.19)
    for (const v of [-0.09, 0.09]) kit.cut(g, color, [[-0.07, 0.155], [-0.045, 0.25], [-0.065, 0.252], [-0.215, 0.165], [-0.215, 0.152]], 0.014, 0, 0, v); kit.cut(g, DARK, [[-0.195, 0.157], [-0.222, 0.154], [-0.23, 0.168]], 0.17)
    wheels(kit, g, 0.135); lamps(kit, g, 0.216, 0.088, -0.217, { h: 0.032, w: 0.055, up: 0.11 }); kit.box(g, DARK, 0.012, 0.026, 0.06, 0.221, 0.09, 0)
    return { y: 0.256, x: -0.01, long: 0.075 }
  },
  /** A Land Cruiser or a Defender: upright all round, a white roof, round lamps and the spare wheel on the back door. */
  boxy(kit, g, color) {
    kit.box(g, color, 0.41, 0.105, 0.19, 0.012, 0.085, 0); for (const u of [-0.13, 0.145]) kit.cut(g, DARK, [[u - 0.075, 0.085], [u - 0.055, 0.135], [u + 0.055, 0.135], [u + 0.075, 0.085]], 0.23); kit.box(g, DARK, 0.43, 0.025, 0.2, 0.01, 0.065, 0)
    kit.box(g, GLASS, 0.255, 0.085, 0.182, -0.062, 0.188, 0); kit.box(g, WHITE, 0.275, 0.022, 0.2, -0.062, 0.27, 0); for (const x of [-0.18, -0.075, 0.01]) kit.box(g, color, 0.02, 0.085, 0.188, x, 0.188, 0)
    kit.disk(g, '#22202b', 0.05, 0.025, -0.193, 0.15, 0, 0.05, 12).rotation.z = Math.PI / 2; kit.disk(g, WHITE, 0.024, 0.027, -0.193, 0.15, 0, 0.024, 8).rotation.z = Math.PI / 2
    wheels(kit, g, 0.138, 0.062); kit.box(g, DARK, 0.012, 0.045, 0.075, 0.214, 0.115, 0); for (const v of [-0.066, 0.066]) { kit.disk(g, kit.glow('#fff2b8', '#fff7dd'), 0.021, 0.014, 0.21, 0.14, v, 0.021, 10).rotation.z = -Math.PI / 2; kit.box(g, RED, 0.012, 0.04, 0.024, -0.194, 0.1, v * 1.2) }
    return { y: 0.291, x: -0.062, long: 0.27 }
  },
  /** A Beetle, out for the summer: one round back, four round wings and two round eyes. */
  beetle(kit, g, color) {
    const arc = (x: number, y: number, r: number, h: number, n = 7): [number, number][] => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * Math.PI; return [x + Math.cos(a) * r, y + Math.sin(a) * h] })
    kit.cut(g, color, [[0.2, 0.05], [0.205, 0.1], [0.175, 0.145], [0.085, 0.17], [-0.1, 0.19], [-0.175, 0.15], [-0.21, 0.09], [-0.205, 0.05]], 0.15); kit.cut(g, GLASS, [[0.09, 0.165], [0.055, 0.235], [-0.075, 0.235], [-0.15, 0.165]], 0.16)
    kit.cut(g, color, [[0.057, 0.233], [0.03, 0.258], [-0.03, 0.266], [-0.09, 0.25], [-0.15, 0.2], [-0.19, 0.14], [-0.14, 0.15], [-0.085, 0.225]], 0.168); kit.box(g, color, 0.014, 0.08, 0.166, -0.025, 0.16, 0)
    for (const u of [-0.135, 0.135]) kit.cut(g, color, arc(u, 0.055, 0.072, 0.068), 0.22); kit.box(g, DARK, 0.15, 0.014, 0.2, 0, 0.045, 0); for (const s of [-1, 1]) kit.box(g, CHROME, 0.012, 0.02, 0.19, s * 0.22, 0.06, 0)
    wheels(kit, g, 0.135, 0.048); for (const v of [-0.085, 0.085]) { kit.disk(g, kit.glow('#fff2b8', '#fff7dd'), 0.021, 0.02, 0.19, 0.105, v, 0.021, 10).rotation.z = -Math.PI / 2; kit.box(g, RED, 0.014, 0.03, 0.02, -0.2, 0.09, v) }
    return { y: 0.262, x: -0.03, long: 0.09 }
  },
}

/** Deals them out so that every handful of cars has the right mix, and the same one on the next visit. All kinds lie behind each other on a line, and each car steps .618 of it further: never twice the same spot, and never far from an even spread. Every place starts somewhere else, or all small towns would have the same four cars. */
export function picker() {
  let n = 0
  return (fleet: Fleet = {}, place = ''): Body => {
    const all = Object.entries(fleet) as [Body, number][], start = [...place].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) / 9973
    let at = ((start + n++ * 0.618034) % 1) * all.reduce((a, [, k]) => a + k, 0)
    return (all.find(([, k]) => (at -= k) < 0) ?? all.at(-1))?.[0] ?? 'plain'
  }
}
