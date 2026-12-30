// Whoever drops by when it is quiet (see `stopBy` in things.ts). All of them face +x.
import * as T from 'three'
import { TAU } from './ease'
import type { Kit, Paint } from './kit'
import type { Guest } from './things'
import type { Corner } from './touches'

const four = (kit: Kit, g: T.Object3D, c: Paint, front: number, back: number, wide: number, h: number, r: number) => {
  const legs = [front, back].flatMap((x) => [-1, 1].map((s) => { const l = kit.live(g, x, h, s * wide); kit.rod(l, c, [0, 0, 0], [0, -h, 0], r); return l }))
  return (k: number, much = 0.6) => legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * much))
}
/** A cat, and with other sizes and coats most of what walks softly: a wolf, a tiger, a fox. */
export function cat(kit: Kit, p: T.Object3D, { coat = '#d98a3d', belly = '#f6ead6', stripes = '', size = 1, muzzle = 0.03, tail: long = 0.26, up = true } = {}) {
  const g = kit.live(p), walk = four(kit, g, coat, 0.1, -0.11, 0.04, 0.13, 0.021)
  g.scale.setScalar(size)
  kit.ball(g, coat, 0.16, 0, 0.17, 0, 0.066, 0.062); kit.ball(g, belly, 0.1, 0.05, 0.15, 0, 0.055, 0.05)
  if (stripes) for (const x of [-0.11, -0.06, -0.01, 0.04, 0.09]) kit.ball(g, stripes, 0.011, x, 0.185, 0, 0.056 - x * x, 0.066 - x * x)
  const head = kit.live(g, 0.16, 0.235, 0), tail = kit.live(g, -0.15, 0.19, 0)
  kit.ball(head, coat, 0.064, 0, 0, 0, 0.058, 0.06); kit.ball(head, belly, 0.034, 0.045 + muzzle / 2, -0.016, 0, 0.024, 0.028); kit.ball(head, '#2b2028', 0.011, 0.076 + muzzle, -0.008, 0)
  for (const s of [-1, 1]) { kit.cone(head, coat, 0.024, 0.06, -0.012, 0.04, s * 0.034, 5); kit.ball(head, '#1d1a22', 0.01, 0.055, 0.016, s * 0.028) }
  kit.tube(tail, coat, up ? [[0, 0, 0], [-long * 0.4, 0.03, 0], [-long * 0.6, long * 0.5, 0], [-long * 0.45, long, 0]] : [[0, 0, 0], [-long * 0.5, -0.03, 0], [-long, -0.02, 0]], 0.017)
  if (stripes) kit.ball(tail, stripes, 0.022, up ? -long * 0.45 : -long, up ? long : -0.02, 0)
  return Object.assign(g, { head, tail, walk })
}
/** The cat as a guest: it sits up, looks and swings its tail. */
export const prowler = (c: Corner, look: Parameters<typeof cat>[2]): Guest => { const g = cat(c.kit, c.root, look); return { g, walk: (k) => g.walk(k), act(t, k) { g.tail.rotation.y = 0.5 * Math.sin(t * 3); g.head.rotation.z = k > 0 && k < 1 ? 0.25 * Math.sin(t * 1.4) : 0 } } }
export function penguin(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p), b = kit.live(g), dark = '#26303d'
  g.scale.setScalar(size)
  kit.ball(b, dark, 0.1, 0, 0.17, 0, 0.16, 0.1); kit.ball(b, '#fbfaf4', 0.085, 0.03, 0.155, 0, 0.135, 0.082); kit.ball(b, dark, 0.07, 0.01, 0.35, 0, 0.065, 0.065)
  for (const s of [-1, 1]) { kit.ball(b, '#fbfaf4', 0.03, 0.045, 0.37, s * 0.032, 0.026, 0.024); kit.ball(b, '#15161b', 0.011, 0.072, 0.372, s * 0.036); kit.box(b, '#f2a33a', 0.08, 0.02, 0.05, 0.035, 0, s * 0.04) }
  kit.cone(b, '#ef7d3a', 0.018, 0.06, 0.07, 0.345, 0, 6).rotation.z = -Math.PI / 2
  const arms = [-1, 1].map((s) => { const a = kit.live(b, 0, 0.26, s * 0.09); kit.ball(a, dark, 0.035, 0, -0.07, 0, 0.09, 0.016); return a })
  return Object.assign(g, { waddle(k: number) { b.rotation.x = 0.16 * Math.sin(k); arms.forEach((a, i) => (a.rotation.x = (i ? -1 : 1) * (0.35 + 0.2 * Math.sin(k)))) } })
}
export function rabbit(kit: Kit, p: T.Object3D, coat = '#a68a6c', size = 1) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, coat, 0.095, -0.02, 0.08, 0, 0.075, 0.062); kit.ball(g, '#ffffff', 0.032, -0.115, 0.085, 0); kit.ball(g, coat, 0.052, 0.085, 0.135, 0)
  for (const s of [-1, 1]) { const e = kit.ball(g, coat, 0.017, 0.062, 0.215, s * 0.024, 0.062, 0.014); e.rotation.z = 0.25; kit.ball(g, '#1d1a22', 0.01, 0.12, 0.148, s * 0.032); kit.ball(g, coat, 0.034, 0.06, 0.018, s * 0.034, 0.018, 0.018) }
  return g
}
/** A duck, or with other colours any small bird on foot. */
export function duck(kit: Kit, p: T.Object3D, { coat = '#8a6a48', head = '#7a5c3e', bill = '#e59a35', size = 1 } = {}) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, coat, 0.12, 0, 0.11, 0, 0.07, 0.07); const tail = kit.cone(g, coat, 0.04, 0.09, -0.09, 0.12, 0, 6); tail.rotation.z = 1.1
  kit.rod(g, head, [0.075, 0.13, 0], [0.105, 0.21, 0], 0.026); kit.ball(g, head, 0.043, 0.115, 0.225, 0); kit.ball(g, bill, 0.032, 0.165, 0.215, 0, 0.009, 0.02)
  for (const s of [-1, 1]) { kit.ball(g, '#17151c', 0.008, 0.137, 0.238, s * 0.03); kit.box(g, bill, 0.05, 0.05, 0.02, 0.01, 0, s * 0.032) }
  return Object.assign(g, { waddle(k: number) { g.rotation.x = 0.13 * Math.sin(k) } })
}
export function frog(kit: Kit, p: T.Object3D, coat = '#5f9a3c', size = 1) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, coat, 0.1, 0, 0.065, 0, 0.055, 0.075); kit.ball(g, '#dbe6a8', 0.08, 0.02, 0.045, 0, 0.04, 0.062)
  for (const s of [-1, 1]) { kit.ball(g, coat, 0.028, 0.055, 0.12, s * 0.038); kit.ball(g, '#17151c', 0.013, 0.078, 0.126, s * 0.042); kit.ball(g, coat, 0.06, -0.05, 0.04, s * 0.07, 0.035, 0.024); kit.box(g, coat, 0.07, 0.014, 0.035, 0.06, 0, s * 0.065) }
  return g
}

/** A cod, or a herring in silver. */
export function fish(c: Corner, g: T.Object3D, back: string, side: string, size = 1) {
  const b = c.kit.group(g); b.scale.setScalar(size)
  c.kit.ball(b, side, 0.3, 0, 0, 0, 0.1, 0.07); c.kit.ball(b, back, 0.28, -0.01, 0.035, 0, 0.08, 0.06); c.kit.ball(b, back, 0.1, 0, 0.1, 0, 0.05, 0.012)
  for (const s of [-1, 1]) c.kit.ball(b, '#1b1a20', 0.016, 0.21, 0.03, s * 0.045)
  const tail = c.kit.live(b, -0.27, 0, 0); c.kit.cut(tail, back, [[0, 0], [-0.15, 0.1], [-0.11, 0], [-0.15, -0.1]], 0.02)
  return (t: number) => { tail.rotation.y = 0.5 * Math.sin(t * 5) }
}

// ---------- as guests

/** One of the people of the kit, on foot. */
export function passer(c: Corner, look: Parameters<Kit['person']>[4] = {}, act?: (who: ReturnType<Kit['person']>, t: number, k: number) => void): Guest {
  const g = c.kit.live(c.root), who = c.kit.person(g, 0, 0, 0, { size: 1.3, turn: Math.PI / 2, ...look })
  return { g, walk: (k) => who.walk(k), act: act && ((t, k) => act(who, t, k)) }
}
/** Something without legs of its own to swing: it rocks as it goes. */
export function plodder(g: T.Object3D & { head?: T.Object3D }, sway = 0.05): Guest {
  return { g, walk(k) { g.rotation.z = sway * Math.sin(k) }, act(t, k) { if (g.head) g.head.rotation.z = k > 0 && k < 1 ? -0.35 * Math.sin(k * TAU) ** 2 : 0 } }
}
/** Moves in hops, all of them at once or one after the other. */
export function hoppers(c: Corner, make: ((p: T.Object3D) => T.Object3D)[], { gap = 0.4, high = 0.16 } = {}): Guest {
  const g = c.kit.live(c.root), all = make.map((m, i) => { const one = c.kit.live(g, -i * gap, 0, (i % 2) * 0.12); m(one); return one })
  return { g, walk(k) { all.forEach((o, i) => (o.position.y = high * Math.abs(Math.sin(k / 2 + i * 1.1)))) }, act(t, k) { if (k > 0 && k < 1) all.forEach((o, i) => { o.position.y = high * 0.7 * Math.max(0, Math.sin(t * 5 + i * 1.9) - 0.4); o.rotation.y = 0.4 * Math.sin(t * 1.3 + i * 2) }) } }
}
/** Rolls by and does not stop. Give `stopBy` a `pace` of 1, so that it does not slip. */
export function roller(c: Corner, r: number, make: (p: T.Object3D) => void, bounce = 0): Guest {
  const g = c.kit.live(c.root), body = c.kit.live(g, 0, r, 0); make(body)
  return { g, walk(k) { body.rotation.z = -k / r; body.position.y = r + bounce * Math.abs(Math.sin(k * 1.1)) } }
}
