// What flies over Norway and Sweden, and what hangs on a rope there: the shape, the colours and the name of the company. Which airline flies to an airport is checked before it is put there, see VEHICLES.md.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { word, words } from './letters'

type P = T.Object3D
type P2 = [number, number]
const WHITE = '#f8f9f7', DARK = '#262d37', WING = '#dfe4e8'
const tag = (g: P, name: string) => { g.name ||= 'vehicle ' + name }

/** A body along x: its radius, and how far its middle is moved up, at every x. */
type Body = (x: number) => [r: number, up: number]
/** Paint on a body, from x to x and from an angle to an angle on both sides. Underneath is 0, the top is 1. An edge may depend on x, so a colour can rise towards the tail. */
function paint(kit: Kit, p: P, color: string | T.Material, body: Body, x0: number, x1: number, low: (x: number) => number = () => 0, high: (x: number) => number = () => 1, out = 1) {
  // A slanting edge goes round the body, so it needs short steps.
  const N = Math.max(2, Math.round((x1 - x0) * (high(x0) === high(x1) ? 36 : 170))), M = 14, v: number[] = []
  const at = (i: number, j: number, s: number) => { const x = x0 + ((x1 - x0) * i) / N, [r, up] = body(x), a = low(x), b = Math.max(a, high(x)), q = (a + ((b - a) * j) / M) * Math.PI; return [x, up - Math.cos(q) * r * out, s * Math.sin(q) * r * out] }
  const g = new T.BufferGeometry(), faces: number[] = []
  for (const s of [-1, 1]) { const from = v.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) v.push(...at(i, j, s)); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = from + i * (M + 1) + j, b = a + M + 1; faces.push(...(s > 0 ? [a, b, b + 1, a, b + 1, a + 1] : [a, b + 1, b, a, a + 1, b + 1])) } }
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2)); g.setIndex(faces); g.computeVertexNormals()
  return kit.mesh(p, g.toNonIndexed(), color)
}
/** One long: a round nose that hangs a little, and a tail that rises. */
const hull = (R: number, nose: number, tail: number): Body => (x) => {
  const a = Math.min(1, Math.max(0, (x - 0.5 + nose) / nose)), b = Math.min(1, Math.max(0, (-0.5 + tail - x) / tail)), r = R * Math.max(0.02, Math.sqrt(1 - a * a * 0.998)) * (1 - 0.86 * b ** 1.35)
  return [r, a ? -(R - r) * 0.22 : (R - r) * 0.72]
}

/** A name on both sides, bent around the body so that it takes the light like the paint around it. */
function named(kit: Kit, p: P, say: string, high: number, x: number, y: number, [r, up]: [number, number], ink: { ink: string; bg: string; font?: string }) {
  for (const s of [-1, 1]) {
    const m = word(kit, p, say, high, x, 0, 0, ink); if (!m) return
    const old = m.geometry as T.PlaneGeometry, { width, height } = old.parameters, uv = old.attributes.uv, g = new T.PlaneGeometry(width, height, 1, 6), at = g.attributes.position, to = g.attributes.uv, out = g.attributes.normal, R = r * 1.045
    for (let i = 0; i < at.count; i++) { const a = Math.asin(Math.max(-0.95, Math.min(0.95, (y + at.getY(i) - up) / R))), k = at.getX(i) / width + 0.5, v = at.getY(i) / height + 0.5; at.setXYZ(i, at.getX(i) * s, up + Math.sin(a) * R, Math.cos(a) * R * s); out.setXYZ(i, 0, Math.sin(a), Math.cos(a) * s); to.setXY(i, uv.getX(0) + (uv.getX(1) - uv.getX(0)) * k, uv.getY(2) + (uv.getY(0) - uv.getY(2)) * v) }
    m.geometry = g; old.dispose()
  }
}

type Airline = {
  /** Jets hang under a low wing, propellers sit on a high one. */ props?: boolean
  /** Half the width of the body, and of the wings. */ R: number; span: number; fin: string; body?: string; engine: string
  /** Colours over the body: from x to x, and from and to what height. */ coat?: [color: string, x0: number, x1: number, low?: (x: number) => number, high?: (x: number) => number][]
  names: { say: string; ink: string; on: string; x: number; y: number; high: number; font?: string }[]
  /** The name or sign on the tail. */ mark?: { say: string; ink: string; on: string; x: number; y: number; high: number; font?: string }
  tip?: string; winglet?: string
}
const ITALIC = 'italic 900 46px Helvetica, Arial, sans-serif', HEAVY = '900 46px Helvetica, Arial, sans-serif'
const rise = (a: number, b: number, top: number) => (x: number) => top * Math.min(1, Math.max(0, (b - x) / (b - a)))
/** As they look on the newest photos that were found. */
export const AIRLINES = {
  /** A Dash 8: green sweeps up from under the belly into the tail, and on the tail flies a dark bird. */
  wideroe: {
    props: true, R: 0.062, span: 0.57, fin: WHITE, engine: '#3f9a72', coat: [['#2f8f68', -0.48, 0.24, undefined, rise(-0.36, 0.24, 0.62)], ['#8cc9ab', -0.46, 0.1, rise(-0.36, 0.24, 0.62), rise(-0.4, 0.1, 0.72)]],
    names: [{ say: 'Widerøe', ink: '#2b3a36', on: WHITE, x: 0.3, y: 0.012, high: 0.032 }], tip: '#2f8f68',
  },
  /** An Airbus: nearly white, with a dark blue tail that runs down over the back of the body. */
  sas: {
    R: 0.054, span: 0.475, fin: '#1b2f8a', engine: '#e9ebee', body: '#f4f4f1', coat: [['#1b2f8a', -0.495, -0.16, undefined, rise(-0.34, -0.16, 1)]], winglet: '#1b2f8a',
    names: [{ say: 'SAS', ink: '#aab2ba', on: '#f4f4f1', x: 0.29, y: 0.006, high: 0.04, font: ITALIC }], mark: { say: 'SAS', ink: '#ffffff', on: '#1b2f8a', x: -0.435, y: 0.118, high: 0.062, font: ITALIC },
  },
  /** A Boeing 737: a red nose, a thin dark line behind it, and a red tip on the tail. */
  norwegian: {
    R: 0.054, span: 0.455, fin: WHITE, engine: '#eceef0', tip: '#d2232f', winglet: '#d2232f', coat: [['#d2232f', 0.235, 0.5], ['#1f2b4a', 0.222, 0.235]],
    names: [{ say: 'norwegian', ink: '#ffffff', on: '#d2232f', x: 0.315, y: -0.006, high: 0.03 }],
  },
  /** KLM Cityhopper, an Embraer: blue above and white below, with a dark line between. */
  klm: {
    R: 0.05, span: 0.475, fin: WHITE, engine: '#eef0f1', winglet: '#1f9bde', coat: [['#1f9bde', -0.495, 0.5, () => 0.5], ['#1c3f7c', -0.49, 0.47, () => 0.46, () => 0.5]],
    names: [{ say: 'KLM', ink: '#ffffff', on: '#1f9bde', x: 0.27, y: 0.018, high: 0.03, font: HEAVY }], mark: { say: 'KLM', ink: '#1f9bde', on: WHITE, x: -0.45, y: 0.115, high: 0.048, font: HEAVY },
  },
} satisfies Record<string, Airline>

/** An aeroplane `len` long, nose to +x, with the middle of its body at y. With `wheels` it stands on 0 when y is left out. */
export function airliner(kit: Kit, g: P, name: keyof typeof AIRLINES, len: number, { y, wheels = false }: { y?: number; wheels?: boolean } = {}) {
  const c: Airline = AIRLINES[name], { R } = c, foot = R + (c.props ? 0.055 : 0.05), o = kit.group(g, 0, y ?? (wheels ? foot * len : 0), 0), body = hull(R, c.props ? 0.15 : 0.13, c.props ? 0.36 : 0.34), base = c.body ?? WHITE; tag(g, name); o.scale.setScalar(len)
  paint(kit, o, base, body, -0.5, 0.5); c.coat?.forEach(([color, a, b, low, high], i) => paint(kit, o, color, body, a, b, low, high, 1.012 + i * 0.006))
  paint(kit, o, '#1b2230', body, c.props ? 0.425 : 0.44, c.props ? 0.465 : 0.468, () => 0.62, () => 1, 1.035)
  // One small box through the body makes a window on both sides.
  const n = c.props ? 11 : 17, step = c.props ? 0.045 : 0.034; for (let i = 0; i < n; i++) { const x = 0.25 - i * step + (c.props ? 0 : 0.03); if (!c.names.some((q) => q.y > 0 && Math.abs(q.x - x) < q.high * 1.7)) kit.box(o, '#33405a', 0.013, 0.015, 2 * Math.sqrt(body(x)[0] ** 2 - 0.018 ** 2) + 0.004, x, body(x)[1] + R * 0.2, 0) }
  const wing = (at: number, root: number, tip: number, back: number, span: number, h: number, color: string, thick = 0.011) => kit.area(o, color, [[at + root / 2, 0], [at - back + tip / 2, span], [at - back - tip / 2, span], [at - root / 2, 0], [at - back - tip / 2, -span], [at - back + tip / 2, -span]], { y: h, h: thick, soft: false })
  const top = body(-0.38), fin = c.props ? 0.19 : 0.2, foo = top[0] + top[1] - 0.012
  kit.cut(o, c.fin, c.props ? [[-0.29, foo], [-0.35, foo + 0.05], [-0.4, foo + fin], [-0.49, foo + fin], [-0.485, foo - 0.02]] : [[-0.3, foo], [-0.35, foo + 0.03], [-0.455, foo + fin], [-0.525, foo + fin], [-0.475, foo - 0.02]], 0.013)
  if (c.tip && !c.props) kit.cut(o, c.tip, [[-0.43, foo + fin - 0.035], [-0.455, foo + fin + 0.001], [-0.5255, foo + fin + 0.001], [-0.517, foo + fin - 0.035]], 0.016)
  if (c.mark) words(kit, o, c.mark.say, c.mark.high, c.mark.x, foo + c.mark.y, 0.0145, { ink: c.mark.ink, bg: c.mark.on, font: c.mark.font, most: 0.085 })
  for (const q of c.names) named(kit, o, q.say, q.high, q.x, q.y, body(q.x), { ink: q.ink, bg: q.on, font: q.font })
  if (c.props) {
    const high = R * 0.86; wing(0.06, 0.115, 0.06, 0.02, c.span, high, WING); wing(-0.455, 0.09, 0.055, 0.015, 0.17, foo + fin - 0.004, WHITE)
    if (c.tip) { kit.cut(o, c.tip, [[-0.345, foo + 0.005], [-0.355, foo + 0.05], [-0.488, foo + 0.095], [-0.487, foo - 0.02]], 0.0155); for (const s of [-1, 1]) for (const k of [-1, 1]) kit.cut(o, '#24453b', [[-0.462, foo + 0.135], [-0.44, foo + 0.15], [-0.43, foo + 0.142], [-0.412, foo + 0.152], [-0.43, foo + 0.131]], 0.002, 0, 0, s * 0.0075 + k * 0.0001) }
    for (const s of [-1, 1]) {
      const pod = kit.lathe(o, c.engine, [[0.002, -0.13], [0.024, -0.06], [0.028, 0.06], [0.021, 0.1], [0.008, 0.125], [0, 0.13]], 0.06, high - 0.018, s * 0.19, 12); pod.rotation.z = -Math.PI / 2
      const disc = kit.mesh(o, new T.CircleGeometry(0.088, 24), blur(kit), 0.176, high - 0.018, s * 0.19); disc.rotation.y = Math.PI / 2; disc.castShadow = false
    }
  } else {
    wing(0.03, 0.17, 0.045, 0.2, c.span, -R * 0.5, WING); wing(-0.43, 0.1, 0.045, 0.075, 0.17, body(-0.43)[1] + 0.012, WING)
    for (const s of [-1, 1]) {
      const pod = kit.lathe(o, c.engine, [[0.016, -0.055], [0.029, -0.02], [0.033, 0.03], [0.03, 0.05], [0.025, 0.046], [0, 0.03]], 0.075, -R * 0.5 - 0.026, s * 0.16, 14); pod.rotation.z = -Math.PI / 2
      if (c.winglet) kit.cut(o, c.winglet, [[-0.15, -R * 0.5], [-0.192, -R * 0.5], [-0.222, -R * 0.5 + 0.062], [-0.2, -R * 0.5 + 0.062]], 0.007, 0, 0, s * (c.span - 0.004))
    }
  }
  if (wheels) for (const [x, z] of [[0.36, 0], [-0.03, 0.075], [-0.03, -0.075]]) { kit.rod(o, '#8d959c', [x, -R * 0.6, z], [x, -foot + 0.016, z], 0.006); kit.disk(o, '#22252c', 0.017, 0.02, x, -foot + 0.017, z - 0.01, 0.017, 10).rotation.x = Math.PI / 2 }
  return g
}
/** Propellers that turn too fast to be seen. */
const blurs = new WeakMap<Kit, T.Material>()
const blur = (kit: Kit) => { let m = blurs.get(kit); if (!m) { m = kit.glass('#59636b', 0.28); m.side = T.DoubleSide; blurs.set(kit, m) } return m }

/** A Sikorsky S-92, which flies people out to the platforms from Sola and Flesland: white, a blue back and red stripes behind the windows, as Bristow paints it. Nose to +x, on its wheels at y 0. `rotor` turns. */
export function helicopter(kit: Kit, p: P) {
  const g = kit.live(p), o = kit.group(g, -0.08, 0.2, 0), rotor = kit.live(g, 0, 0.415, 0), S = 0.86; tag(g, 'bristow'); o.scale.setScalar(S)
  const body: Body = (x) => { const a = Math.min(1, Math.max(0, (x - 0.3) / 0.3)), b = Math.min(1, Math.max(0, (0 - x) / 0.34)), r = 0.145 * Math.max(0.03, Math.sqrt(1 - a * a * 0.995)) * (1 - 0.72 * b); return [r, a ? -(0.145 - r) * 0.42 : (0.145 - r) * 0.72] }
  paint(kit, o, WHITE, body, -0.34, 0.6); paint(kit, o, '#1b2230', body, 0.43, 0.555, () => 0.5, () => 0.93, 1.02); paint(kit, o, WHITE, body, 0.475, 0.49, () => 0.5, () => 0.95, 1.03); paint(kit, o, '#22304f', body, 0.5, 0.57, () => 0.18, () => 0.38, 1.02)
  // The engines under the rotor, and the boom with the tail that leans.
  kit.cut(o, '#2b4f9a', [[-0.3, 0.09], [0.34, 0.1], [0.27, 0.17], [0.13, 0.205], [-0.12, 0.2], [-0.26, 0.15]], 0.17); for (const s of [-1, 1]) kit.rod(o, DARK, [-0.16, 0.15, s * 0.09], [0.08, 0.16, s * 0.09], 0.03)
  kit.cut(o, WHITE, [[-0.3, 0.045], [-0.3, 0.14], [-0.78, 0.15], [-0.78, 0.1]], 0.07); kit.cut(o, '#2b4f9a', [[-0.68, 0.11], [-0.76, 0.15], [-0.89, 0.36], [-0.81, 0.36]], 0.03); kit.box(o, WHITE, 0.1, 0.014, 0.26, -0.74, 0.135, -0.13)
  const tail = kit.mesh(o, new T.CircleGeometry(0.12, 20), blur(kit), -0.85, 0.35, 0.03); tail.castShadow = false
  // The tanks that the wheels hang on, and five windows with a red stripe between them.
  for (const s of [-1, 1]) { kit.ball(o, WHITE, 0.2, -0.02, -0.09, s * 0.14, 0.05, 0.055); for (let i = 0; i < 5; i++) kit.box(o, '#33405a', 0.05, 0.055, 0.01, 0.3 - i * 0.085, 0.025, s * 0.143); for (let i = 0; i < 5; i++) { const q = kit.box(o, '#d8402f', 0.018, 0.09, 0.006, 0.257 - i * 0.085, 0.01, s * 0.1415); q.rotation.z = -0.2 } kit.disk(o, '#22252c', 0.035, 0.035, -0.1, -0.2, s * 0.15 - 0.017, 0.035, 12).rotation.x = Math.PI / 2 }
  kit.disk(o, '#22252c', 0.03, 0.05, 0.42, -0.2, -0.025, 0.03, 12).rotation.x = Math.PI / 2; kit.rod(o, '#8d959c', [0.42, -0.2, 0], [0.42, -0.1, 0], 0.012); named(kit, o, 'Bristow', 0.045, 0.27, -0.055, body(0.27), { ink: '#26407c', bg: WHITE })
  kit.disk(rotor, DARK, 0.06, 0.04, 0, -0.03, 0, 0.045, 12); for (let i = 0; i < 2; i++) { kit.box(rotor, '#3b3f4c', i ? 0.05 : 1.2, 0.012, i ? 1.2 : 0.05); for (const s of [-1, 1]) kit.box(rotor, '#d8402f', i ? 0.051 : 0.07, 0.013, i ? 0.07 : 0.051, i ? 0 : s * 0.5, 0, i ? s * 0.5 : 0) }
  return { g, rotor }
}

/** Fløibanen in Bergen: number 1 is red and called Rødhette, number 2 is blue and called Blåmann. Nearly all of the front is one window. It looks down the hill, to +x. */
export function funicular(kit: Kit, g: P, name: 'Rødhette' | 'Blåmann') {
  const c = name === 'Rødhette' ? '#c9282f' : '#2b4fae', o = kit.group(g), W = 0.5; tag(g, 'cabin ' + name)
  kit.cut(o, '#c3c8cc', [[-0.43, -0.035], [0.43, -0.035], [0.43, 0.01], [-0.43, 0.01]], W + 0.01); kit.cut(o, c, [[-0.42, 0], [0.42, 0], [0.42, 0.14], [0.38, 0.41], [-0.38, 0.41], [-0.42, 0.14]], W); kit.cut(o, '#aab0b3', [[-0.37, 0.405], [0.37, 0.405], [0.33, 0.45], [-0.33, 0.45]], W - 0.07)
  kit.cut(o, '#2c3947', [[-0.36, 0.15], [0.36, 0.15], [0.335, 0.37], [-0.335, 0.37]], W + 0.006); for (const x of [-0.18, 0, 0.18]) kit.box(o, c, 0.022, 0.235, W + 0.012, x, 0.145, 0)
  for (const s of [-1, 1]) { kit.cut(o, '#2c3947', ([[0.42, 0.125], [0.427, 0.125], [0.389, 0.385], [0.382, 0.385]] as P2[]).map(([x, y]): P2 => [s * x, y]), W - 0.07); const m = word(kit, o, name, 0.075, s * 0.4215, 0.065, 0, { ink: '#ffffff', bg: c }); if (m) m.rotation.y = (s * Math.PI) / 2; for (const z of [-0.17, 0.17]) kit.ball(o, '#f4f1dc', 0.022, s * 0.43, 0.0, z) }
  return g
}

type Cabin = { paint: string; trim: string; glass: string; /** Long, high and wide. */ size: [number, number, number]; /** From the rope to the roof. */ arm: number; steel?: string; posts?: number; name?: { say: string; ink: string; high: number } }
/** What hangs on a rope. A new one is measured and coloured from a photo. */
export const CABINS = {
  /** Ulriken in Bergen has a red one and a blue one, both black around the windows (2021). */
  ulrikenRed: { paint: '#c8202c', trim: '#1d2026', glass: '#33424f', size: [0.4, 0.26, 0.27], arm: 0.26, steel: '#dfe4e6', posts: 3 },
  ulrikenBlue: { paint: '#f0b92a', trim: '#1c2440', glass: '#33424f', size: [0.4, 0.26, 0.27], arm: 0.26, steel: '#dfe4e6', posts: 3 },
  /** Fjellheisen in Tromsø: dark red, smaller, with windows in the upper half. */
  tromso: { paint: '#8f2a2c', trim: '#6f2023', glass: '#3a4a57', size: [0.36, 0.26, 0.34], arm: 0.24, posts: 2 },
  /** The gondolas at Narvik, and most new ones: nearly all dark glass. */
  dark: { paint: '#20242b', trim: '#20242b', glass: '#3a4854', size: [0.2, 0.19, 0.16], arm: 0.13, posts: 1 },
  /** Åre kabinbana: red below, and a long white arm. */
  are: { paint: '#cf2a2a', trim: '#f4f6fa', glass: '#33424f', size: [0.24, 0.24, 0.33], arm: 0.24, steel: '#f4f6fa', posts: 3, name: { say: 'ÅRE', ink: '#ffffff', high: 0.07 } },
} satisfies Record<string, Cabin>
/** A cabin that hangs from y 0. */
export function cableCar(kit: Kit, g: P, name: keyof typeof CABINS) {
  const c: Cabin = CABINS[name], [l, h, w] = c.size, top = -c.arm, low = top - h, steel = c.steel ?? '#4b525e', o = kit.group(g); tag(g, 'cabin ' + name)
  // The wheels on the rope, the arm, and a body that is a little narrower at the floor and the roof.
  const turn = w > l; kit.box(o, '#3b414c', turn ? 0.05 : 0.26, 0.035, turn ? 0.26 : 0.05, 0, -0.015, 0); kit.cut(o, steel, [[-0.022, 0], [0.022, 0], [0.03, top + 0.01], [-0.03, top + 0.01]], 0.03); kit.box(o, steel, l * 0.55, 0.02, w * 0.55, 0, top - 0.002, 0)
  const ring = (color: string, a: number, b: number, k0: number, k1: number, grow = 0) => { const v = [[l / 2, w / 2 - 0.03], [l / 2 - 0.03, w / 2]] as P2[], q = (k: number): P2[] => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sz]) => (sx * sz > 0 ? v : [...v].reverse()).map(([x, z]): P2 => [sx * (x * k + grow), sz * (z * k + grow)])), A = q(k0), B = q(k1), n = A.length, d: number[] = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; d.push(A[i][0], a, A[i][1], B[i][0], b, B[i][1], B[j][0], b, B[j][1], A[i][0], a, A[i][1], B[j][0], b, B[j][1], A[j][0], a, A[j][1]) } for (let i = 1; i < n - 1; i++) d.push(B[0][0], b, B[0][1], B[i + 1][0], b, B[i + 1][1], B[i][0], b, B[i][1], A[0][0], a, A[0][1], A[i][0], a, A[i][1], A[i + 1][0], a, A[i + 1][1]); const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(d, 3)); m.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((d.length / 3) * 2), 2)); m.computeVertexNormals(); return kit.mesh(o, m, color) }
  ring(c.paint, low, low + h * 0.42, 0.88, 1); ring(c.glass, low + h * 0.42, top - h * 0.16, 1, 0.98, -0.004); ring(c.trim, top - h * 0.16, top, 0.985, 0.86); ring(c.trim, low + h * 0.36, low + h * 0.44, 1, 1, 0.003)
  const n = c.posts ?? 0; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const u = (i / Math.max(1, n) - 0.5) * 0.84; kit.box(o, c.trim, turn ? 0.008 : 0.014, h * 0.44, turn ? 0.014 : 0.008, turn ? s * (l / 2 - 0.004) : u * l, low + h * 0.41, turn ? u * w : s * (w / 2 - 0.004)) }
  if (c.name) { const { say, ink, high } = c.name; if (turn) for (const s of [-1, 1]) { const m = word(kit, o, say, high, s * (l / 2 + 0.001), low + h * 0.2, 0, { ink, bg: c.paint }); if (m) m.rotation.y = (s * Math.PI) / 2 } else words(kit, o, say, high, 0, low + h * 0.2, w + 0.002, { ink, bg: c.paint }) }
  return g
}
