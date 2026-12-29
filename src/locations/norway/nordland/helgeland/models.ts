// The models of Helgeland: hollow mountains, trolls, puffins, a poet on a devil.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import type { Kit, P3 } from '@/engine/kit'

/** A dome of rock with a tunnel through it, along z. `back` closes the tunnel and makes it a cave. */
export function pierced(kit: Kit, p: T.Object3D, { w = 1.3, h = 1.8, d = 0.5, hole = [0, 0.95, 0.3, 0.38] as [number, number, number, number], colors = ['#7f9a5e', '#8b8f8d', '#9a9da0', '#a7a9aa'], back = false as boolean, inside = (back ? ['#5d5752', '#3b3634'] : ['#c3b8a6']) as string[], seed = 1 } = {}) {
  const [hx, hy, hw, hh] = hole, N = 20, slices: [number, number][] = [[-1.35, 0.6], [-0.85, 0.9], [0, 1], [0.85, 0.9], [1.35, 0.6]]
  const pos: number[] = [], col: number[] = [], c = new T.Color()
  const tri = (a: P3, b: P3, e: P3, tone?: string) => { const y = (a[1] + b[1] + e[1]) / 3 / h; c.set(tone ?? colors[Math.min(colors.length - 1, Math.floor(y * colors.length))]).multiplyScalar(0.86 + 0.26 * dice(a[0] * 7 + b[2], a[1] * 5 + e[0])); for (const v of [a, b, e]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  const outer = (i: number, k: number): P3 => { const a = (i / N) * TAU, [z, s] = slices[k], r = 1 + 0.2 * (dice(i % N, k + seed) - 0.5), x = Math.cos(a) * w * s * r, y = Math.sin(a) > 0 ? hy * 0.5 + (h * s - hy * 0.5) * Math.sin(a) ** 0.8 * r : hy * 0.5 * (1 + Math.sin(a) * 1.4); return [x, Math.max(0, y), z * d * (0.75 + 0.5 * dice(k, (i % N) + seed))] }
  const inner = (i: number, k: number): P3 => { const a = (i / N) * TAU; return [hx + Math.cos(a) * hw, Math.max(0.03, hy + Math.sin(a) * hh), slices[k][0] * d * 0.98] }
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 4; k++) {
      const A = outer(i, k), B = outer(i + 1, k), C = outer(i, k + 1), D = outer(i + 1, k + 1); tri(A, B, C); tri(B, D, C)
      if (back && !k) continue // nothing to see behind the back wall
      const a = inner(i, k), b = inner(i + 1, k), e = inner(i, k + 1), f = inner(i + 1, k + 1), tone = inside[0]; tri(a, e, b, tone); tri(b, e, f, tone)
    }
    tri(outer(i, 4), outer(i + 1, 4), inner(i, 4)); tri(outer(i + 1, 4), inner(i + 1, 4), inner(i, 4))
    if (back) tri(inner(i, 1), inner(i + 1, 1), [hx, hy, slices[1][0] * d], inside.at(-1))
    if (back) tri(outer(i + 1, 0), outer(i, 0), [0, hy, slices[0][0] * d]); else { tri(outer(i + 1, 0), outer(i, 0), inner(i, 0)); tri(outer(i + 1, 0), inner(i, 0), inner(i + 1, 0)) }
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

const STONE = '#92969b'
/** Hestmannen on his horse. Faces +x, about 1.5 tall. */
export function horseman(kit: Kit, p: T.Object3D, stone = false) {
  const g = kit.live(p), c = (v: string) => (stone ? STONE : v)
  kit.ball(g, c('#4b3a3a'), 0.42, 0, 0.62, 0, 0.21, 0.19); kit.rod(g, c('#4b3a3a'), [0.3, 0.68, 0], [0.52, 1.02, 0], 0.11); kit.ball(g, c('#4b3a3a'), 0.17, 0.62, 1.04, 0, 0.09, 0.085)
  for (const s of [-1, 1]) kit.cone(g, c('#4b3a3a'), 0.035, 0.12, 0.53, 1.1, s * 0.05, 5)
  kit.tube(g, c('#e8dcc4'), [[0.5, 1.14, 0], [0.38, 0.98, 0], [0.24, 0.82, 0]], 0.05); kit.tube(g, c('#e8dcc4'), [[-0.38, 0.7, 0], [-0.58, 0.62, 0], [-0.64, 0.36, 0]], 0.055)
  const legs = [[-0.26, -0.1], [-0.26, 0.1], [0.24, -0.1], [0.24, 0.1]].map(([x, z]) => { const l = stone ? kit.group(g, x, 0.5, z) : kit.live(g, x, 0.5, z); kit.box(l, c('#4b3a3a'), 0.09, 0.5, 0.09, 0, -0.5, 0); return l })
  // The rider: red cloak, tall hat, and a nose to be proud of.
  kit.cone(g, c('#c23b2e'), 0.26, 0.62, -0.04, 0.72, 0, 9); kit.ball(g, c('#d9a878'), 0.14, 0, 1.36, 0); kit.ball(g, c('#d08d62'), 0.05, 0.16, 1.34, 0, 0.045); kit.cone(g, c('#2f3a52'), 0.17, 0.34, -0.02, 1.42, 0, 9); kit.ball(g, c('#5b4030'), 0.12, 0.03, 1.25, 0, 0.1, 0.12)
  if (!stone) for (const s of [-1, 1]) kit.ball(g, '#22202b', 0.018, 0.13, 1.4, s * 0.055)
  const bow = stone ? kit.group(g, 0.3, 1.12, 0) : kit.live(g, 0.3, 1.12, 0)
  kit.tube(bow, c('#8a5a30'), [[-0.06, 0.4, 0], [0.09, 0.2, 0], [0.12, 0, 0], [0.09, -0.2, 0], [-0.06, -0.4, 0]], 0.024); kit.rod(bow, c('#f4ead2'), [-0.06, 0.4, 0], [-0.06, -0.4, 0], 0.008); kit.rod(g, c('#c23b2e'), [0, 1.14, 0.1], [0.32, 1.12, 0.02], 0.05)
  return Object.assign(g, { legs, bow, gallop(k: number) { if (!stone) legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i < 2 ? 0 : 2.4) + (i % 2) * 0.5) * 0.75)) } })
}
/** Lekamøya, the maiden everybody ran after. Faces +x, about 1.2 tall. */
export function maiden(kit: Kit, p: T.Object3D, stone = false) {
  const g = kit.live(p), c = (v: string) => (stone ? STONE : v)
  kit.lathe(g, c('#3f8f86'), [[0.27, 0], [0.24, 0.1], [0.13, 0.55], [0.12, 0.72], [0.06, 0.82], [0, 0.84]], 0, 0.05, 0, 12); kit.box(g, c('#f7efdc'), 0.05, 0.42, 0.2, 0.16, 0.16, 0).rotation.z = 0.25
  kit.ball(g, c('#f0c09a'), 0.13, 0.02, 0.98, 0); kit.ball(g, c('#eec15a'), 0.14, -0.03, 1.02, 0, 0.12, 0.14)
  kit.tube(g, c('#eec15a'), [[-0.1, 1, 0.04], [-0.32, 0.96, 0.05], [-0.55, 0.82, 0.02]], 0.055); kit.tube(g, c('#eec15a'), [[-0.1, 0.96, -0.05], [-0.3, 0.86, -0.06], [-0.48, 0.7, -0.05]], 0.05)
  if (!stone) for (const s of [-1, 1]) kit.ball(g, '#22202b', 0.015, 0.14, 1, s * 0.05)
  for (const s of [-1, 1]) kit.rod(g, c('#f7efdc'), [0, 0.76, s * 0.1], [0.3, 0.8, s * 0.24], 0.04)
  return g
}

/** A puffin, 0.3 long: dressed for dinner, with somebody else's nose. Faces +x. */
export function puffin(kit: Kit, p: T.Object3D, size = 1) {
  const g = kit.live(p); g.scale.setScalar(size)
  kit.ball(g, '#22242c', 0.11, 0, 0.1, 0, 0.09, 0.08); kit.ball(g, '#ffffff', 0.085, 0.03, 0.075, 0, 0.085, 0.07); kit.ball(g, '#22242c', 0.07, 0.1, 0.21, 0); kit.ball(g, '#f3f3ee', 0.055, 0.125, 0.21, 0, 0.05, 0.058)
  kit.cone(g, '#f0742a', 0.048, 0.1, 0.15, 0.2, 0, 6).rotation.z = -Math.PI / 2; kit.disk(g, '#4c5a75', 0.044, 0.02, 0.165, 0.2, 0, 0.04, 6).rotation.z = -Math.PI / 2
  for (const s of [-1, 1]) { kit.ball(g, '#1a1820', 0.012, 0.15, 0.235, s * 0.045); kit.box(g, '#f0742a', 0.06, 0.02, 0.035, 0.03, -0.01, s * 0.035) }
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0, 0.13, s * 0.06); kit.ball(w, '#2b2e38', 0.055, -0.01, 0, s * 0.09, 0.012, 0.1); return w })
  return Object.assign(g, { flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k)) }, fold() { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * -1.35)) } })
}

/** The poet Petter Dass on his way to Copenhagen, on the Devil's back. In bronze he is a statue. Faces +x, 2 long. */
export function ferryman(kit: Kit, p: T.Object3D, bronze = false) {
  const g = kit.live(p), c = (v: string, metal = '#a5783f') => (bronze ? metal : v), red = c('#a8352b'), dark = c('#6d1f1c', '#7d5c33')
  kit.ball(g, red, 0.52, 0, 0.42, 0, 0.2, 0.22); kit.ball(g, red, 0.2, 0.62, 0.55, 0, 0.19, 0.17); kit.cone(g, red, 0.07, 0.16, 0.78, 0.5, 0, 6).rotation.z = -Math.PI / 2 - 0.3; kit.cone(g, dark, 0.06, 0.16, 0.7, 0.36, 0, 5).rotation.z = Math.PI
  for (const s of [-1, 1]) {
    kit.tube(g, c('#efe3c4', '#a98a5c'), [[0.6, 0.7, s * 0.09], [0.56, 0.86, s * 0.17], [0.66, 0.98, s * 0.16]], 0.032); kit.cone(g, red, 0.05, 0.16, 0.55, 0.58, s * 0.16, 5).rotation.x = s * 1.2
    if (!bronze) { kit.ball(g, '#ffe14a', 0.035, 0.77, 0.6, s * 0.08); kit.ball(g, '#22202b', 0.018, 0.8, 0.6, s * 0.08) }
    kit.tube(g, red, [[0.35, 0.38, s * 0.16], [0.6, 0.26, s * 0.22], [0.86, 0.34, s * 0.2]], 0.055); kit.ball(g, dark, 0.07, 0.9, 0.35, s * 0.2)
    kit.tube(g, red, [[-0.4, 0.4, s * 0.1], [-0.68, 0.28, s * 0.14], [-0.9, 0.36, s * 0.12]], 0.06); kit.box(g, dark, 0.1, 0.1, 0.09, -0.93, 0.32, s * 0.12)
  }
  const tail = kit.live(g, -0.45, 0.48, 0); kit.tube(tail, red, [[0, 0, 0], [-0.3, 0.16, 0.02], [-0.52, 0.05, -0.03], [-0.72, 0.24, 0]], 0.03); kit.cone(tail, dark, 0.08, 0.16, -0.72, 0.2, 0, 4)
  const wings = [-1, 1].map((s) => { const w = kit.live(g, 0.08, 0.55, s * 0.14); kit.area(w, dark, [[0.22, 0], [0.34, s * 0.5], [0.2, s * 1.05], [0.02, s * 0.8], [-0.12, s * 0.95], [-0.2, s * 0.58], [-0.36, s * 0.6], [-0.28, 0]], { h: 0.03, soft: false }); kit.rod(w, red, [0.2, 0.02, 0], [0.32, 0.02, s * 0.5], 0.03); kit.rod(w, red, [0.32, 0.02, s * 0.5], [0.2, 0.02, s * 1.05], 0.025); return w })
  // The priest: a black gown, a white ruff, and no fear of anybody.
  const priest = kit.live(g, -0.08, 0.55, 0), black = c('#24242c', '#8c6a3a'), skin = c('#f0c09a', '#a98a5c')
  kit.lathe(priest, black, [[0.25, 0], [0.2, 0.2], [0.12, 0.46], [0, 0.5]], 0, 0, 0, 12); kit.disk(priest, c('#ffffff', '#b99a68'), 0.17, 0.05, 0, 0.48, 0, 0.15, 14); kit.ball(priest, skin, 0.13, 0.02, 0.66, 0); kit.ball(priest, c('#8a7763', '#7d5c33'), 0.15, -0.04, 0.7, 0, 0.12, 0.15); for (const s of [-1, 1]) { kit.ball(priest, c('#8a7763', '#7d5c33'), 0.07, -0.03, 0.57, s * 0.12, 0.1); if (!bronze) kit.ball(priest, '#22202b', 0.016, 0.145, 0.68, s * 0.045) }
  kit.rod(priest, black, [0, 0.4, 0.1], [0.24, 0.24, 0.16], 0.045)
  const arm = kit.live(priest, 0, 0.42, -0.1); kit.rod(arm, black, [0, 0, 0], [0.1, 0.34, -0.06], 0.045); kit.ball(arm, skin, 0.05, 0.11, 0.38, -0.07); kit.box(arm, c('#6b2f24', '#a98a5c'), 0.07, 0.24, 0.18, 0.13, 0.4, -0.08); if (!bronze) kit.box(arm, '#f2c94e', 0.075, 0.12, 0.02, 0.13, 0.46, -0.08)
  return Object.assign(g, { wings, tail, priest, arm, flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k)) } })
}

/** The coastal express, 2.6 long. Faces +x. */
export function coaster(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), hull: [number, number][] = [[-1.15, 0.42], [-1.08, 0], [1, 0], [1.45, 0.5], [1.05, 0.46]]
  kit.cut(g, '#22262f', hull, 0.66); kit.box(g, '#c8372d', 2.1, 0.07, 0.68, -0.05, 0, 0); kit.box(g, '#ffffff', 2.15, 0.06, 0.7, -0.05, 0.4, 0)
  for (const [w, h, d, x, y] of [[1.6, 0.24, 0.56, -0.3, 0.46], [1.25, 0.22, 0.48, -0.35, 0.7]]) { kit.box(g, '#ffffff', w, h, d, x, y, 0); kit.box(g, kit.window, w - 0.1, 0.08, d + 0.01, x, y + 0.09, 0) }
  kit.box(g, '#ffffff', 0.3, 0.16, 0.5, 0.15, 0.92, 0); kit.disk(g, '#c8372d', 0.15, 0.32, -0.6, 0.92, 0, 0.13); kit.disk(g, '#22262f', 0.14, 0.07, -0.6, 1.22, 0, 0.13)
  return g
}
