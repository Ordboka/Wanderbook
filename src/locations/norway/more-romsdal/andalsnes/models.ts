// The things that are only found around here. y is the bottom, trains and cars point along +x, people face +z.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU, dice } from '@/engine/ease'

/** One carriage of the train on the Rauma Line. `nose` 1 or -1 makes it a front or a rear. */
export function carriage(kit: Kit, p: T.Object3D, nose = 0) {
  const g = kit.live(p), L = 0.82
  kit.box(g, '#c62f35', L, 0.13, 0.24, 0, 0.06, 0); kit.box(g, '#e8e6e0', L, 0.13, 0.235, 0, 0.19, 0); kit.box(g, kit.window, L * 0.86, 0.075, 0.245, nose * -0.03, 0.215, 0); kit.box(g, '#8f959c', L * 0.98, 0.03, 0.2, 0, 0.32, 0)
  for (const u of [-0.26, 0.26]) kit.box(g, '#2b2a33', 0.2, 0.07, 0.17, u, 0, 0)
  for (const v of [-0.123, 0.123]) kit.box(g, '#f2c230', 0.07, 0.2, 0.008, nose * 0.27 || 0.3, 0.07, v)
  if (nose) { kit.box(g, '#2b3547', 0.03, 0.1, 0.2, nose * L * 0.5, 0.2, 0); kit.box(g, '#f2c230', 0.035, 0.05, 0.22, nose * L * 0.5, 0.08, 0); for (const v of [-0.08, 0.08]) kit.ball(g, nose > 0 ? kit.glow('#fff2b8', '#fff7dd') : kit.glow('#ff5040', '#c8372d'), 0.018, nose * (L * 0.5 + 0.015), 0.15, v) }
  return g
}
/** The carriage that became a church. Along z. */
export function chapel(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), L = 1.35
  kit.box(g, '#7c3a2e', 0.32, 0.27, L, 0, 0.1, 0); kit.box(g, '#8f959c', 0.35, 0.03, L + 0.05, 0, 0.37, 0); kit.box(g, '#7b8188', 0.24, 0.05, L, 0, 0.4, 0)
  for (const u of [-0.45, 0.45]) kit.box(g, '#2b2a33', 0.24, 0.1, 0.3, 0, 0, u)
  const tints = ['#ff9f5a', '#6fc3ff', '#ffd75e', '#9be28a', '#ff8fb0']
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { kit.box(g, '#f2e6cf', 0.02, 0.15, 0.17, s * 0.16, 0.18, -0.5 + i * 0.21); kit.box(g, kit.glow(tints[i], ['#d98a56', '#6aa9cf', '#dcbf5a', '#86bd78', '#d58299'][i], 1.6), 0.03, 0.12, 0.14, s * 0.16, 0.195, -0.5 + i * 0.21) }
  kit.box(g, '#4a2a22', 0.02, 0.2, 0.14, 0.165, 0.11, 0.56)
  kit.box(g, '#f7f3e8', 0.035, 0.3, 0.035, 0, 0.44, 0.55); kit.box(g, '#f7f3e8', 0.17, 0.035, 0.035, 0, 0.62, 0.55)
  return g
}
/** One of the two cabins. Hangs from y = 0. */
export function cabin(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.box(g, '#3a4048', 0.3, 0.03, 0.05, 0, -0.04, 0); kit.rod(g, '#3a4048', [0, -0.03, 0], [0, -0.24, 0], 0.016)
  kit.box(g, '#23272e', 0.46, 0.04, 0.32, 0, -0.62, 0); kit.box(g, kit.glow('#ffd58a', '#a8d3e6', 0.8), 0.43, 0.27, 0.29, 0, -0.58, 0); kit.box(g, '#d9442f', 0.47, 0.06, 0.33, 0, -0.31, 0)
  for (const x of [-0.215, 0.215]) for (const z of [-0.145, 0.145]) kit.box(g, '#23272e', 0.025, 0.3, 0.025, x, -0.6, z)
  return g
}
/** Norsk Tindesenter: a folded, pointed tower with a climbing wall on it. */
export function tindesenter(kit: Kit, p: T.Object3D) {
  kit.box(p, '#33373d', 0.95, 0.3, 0.6, 0.02, 0, 0); kit.box(p, kit.window, 0.8, 0.16, 0.61, 0, 0.06, 0)
  kit.cut(p, '#454b53', [[-0.36, 0], [0.2, 0], [0.24, 1.0], [0.02, 1.5], [-0.3, 0.86]], 0.44, -0.08, 0, -0.04)
  kit.cut(p, '#6a717b', [[-0.2, 0.1], [0.16, 0.1], [0.19, 0.94], [0.02, 1.3], [-0.2, 0.82]], 0.02, -0.08, 0, 0.19)
  for (let i = 0; i < 12; i++) kit.ball(p, ['#e2453a', '#ffd24a', '#4fb0c6', '#7fc45a'][i % 4], 0.022, -0.22 + 0.28 * dice(i, 4), 0.22 + i * 0.07, 0.205)
  kit.cut(p, '#2b2f35', [[0.12, 0], [0.5, 0], [0.5, 0.3], [0.3, 0.72], [0.12, 0.6]], 0.5, 0, 0, -0.02); kit.box(p, kit.window, 0.09, 0.3, 0.52, 0.27, 0.22, -0.02)
}
/** Grytten church: red, with eight sides. */
export function church(kit: Kit, p: T.Object3D) {
  kit.disk(p, '#9a968c', 0.5, 0.06, 0, 0, 0, 0.5, 8); kit.disk(p, '#b2392f', 0.46, 0.42, 0, 0.06, 0, 0.46, 8); kit.cone(p, '#4a4a50', 0.55, 0.42, 0, 0.47, 0, 8)
  kit.disk(p, '#f7f3e8', 0.12, 0.2, 0, 0.74, 0, 0.12, 8); kit.cone(p, '#4a4a50', 0.15, 0.42, 0, 0.93, 0, 8); kit.box(p, '#e2b04a', 0.02, 0.12, 0.02, 0, 1.33, 0); kit.box(p, '#e2b04a', 0.07, 0.018, 0.02, 0, 1.39, 0)
  for (let i = 0; i < 8; i++) { const w = kit.group(p); w.rotation.y = ((i + 0.5) / 8) * TAU; kit.box(w, '#f7f3e8', 0.14, 0.22, 0.03, 0, 0.17, 0.42); kit.box(w, i === 7 ? '#5a3a2c' : kit.window, 0.1, 0.18, 0.045, 0, 0.18, 0.42) }
}
export function bus(kit: Kit, p: T.Object3D, color = '#e9b23b') {
  const g = kit.live(p)
  kit.box(g, color, 0.62, 0.24, 0.22, 0, 0.05, 0); kit.box(g, '#2b3547', 0.56, 0.1, 0.23, 0.01, 0.16, 0); kit.box(g, '#f7f3e8', 0.6, 0.03, 0.21, 0, 0.29, 0)
  for (const u of [-0.18, 0.2]) kit.box(g, '#22202b', 0.1, 0.09, 0.24, u, 0, 0)
  return g
}
export function camper(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.box(g, '#ffffff', 0.44, 0.28, 0.21, -0.03, 0.05, 0); kit.box(g, '#ffffff', 0.12, 0.15, 0.2, 0.24, 0.05, 0); kit.box(g, '#2b3547', 0.06, 0.08, 0.21, 0.23, 0.14, 0); kit.box(g, '#3f8fb0', 0.44, 0.04, 0.22, -0.03, 0.13, 0); kit.box(g, '#e2453a', 0.24, 0.03, 0.05, -0.02, 0.33, 0.04)
  for (const u of [-0.15, 0.17]) kit.box(g, '#22202b', 0.09, 0.09, 0.22, u, 0, 0)
  return g
}
export function steamer(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.disk(g, '#2f3a36', 0.1, 0.5, 0.36, 0.2, 0, 0.1, 14).rotation.z = Math.PI / 2; kit.box(g, '#2f3a36', 0.22, 0.28, 0.24, -0.2, 0.06, 0); kit.box(g, '#23262b', 0.28, 0.03, 0.28, -0.2, 0.34, 0); kit.box(g, kit.glow('#ffb04a', '#4f5a66'), 0.1, 0.08, 0.25, -0.18, 0.22, 0)
  kit.disk(g, '#23262b', 0.035, 0.14, 0.28, 0.28, 0, 0.045, 10); kit.ball(g, '#2f3a36', 0.05, 0.08, 0.3, 0); kit.box(g, '#23262b', 0.66, 0.07, 0.2, 0.03, 0.04, 0)
  for (const u of [-0.2, -0.02, 0.16, 0.3]) for (const v of [-0.11, 0.11]) kit.ball(g, '#8c2f2a', 0.055, u, 0.055, v, 0.055, 0.015)
  return g
}
export function boxcar(kit: Kit, p: T.Object3D) {
  const g = kit.live(p)
  kit.box(g, '#6b4433', 0.6, 0.24, 0.24, 0, 0.07, 0); kit.box(g, '#4e4a46', 0.64, 0.03, 0.27, 0, 0.31, 0); kit.box(g, '#523225', 0.16, 0.2, 0.25, 0, 0.08, 0)
  for (const u of [-0.18, 0.18]) kit.box(g, '#23262b', 0.12, 0.07, 0.2, u, 0, 0)
  return g
}
export function lorry(kit: Kit, p: T.Object3D, color = '#5c6b52', tank = false) {
  const g = kit.live(p)
  kit.box(g, color, 0.16, 0.2, 0.22, 0.22, 0.06, 0); kit.box(g, '#2b3547', 0.05, 0.08, 0.2, 0.285, 0.16, 0); kit.box(g, '#3a3632', 0.56, 0.04, 0.2, 0, 0.05, 0)
  if (tank) { kit.disk(g, '#dfe7ea', 0.11, 0.38, 0.12, 0.2, 0, 0.11, 14).rotation.z = Math.PI / 2; kit.box(g, '#2f7fc0', 0.2, 0.1, 0.235, -0.07, 0.15, 0) }
  else for (const v of [-0.1, 0.1]) kit.box(g, '#8a6a4c', 0.38, 0.09, 0.02, -0.07, 0.09, v)
  for (const u of [-0.17, 0.2]) kit.box(g, '#22202b', 0.1, 0.09, 0.24, u, 0, 0)
  return g
}
export interface TrollLook { skin?: string; hair?: string; dress?: string; veil?: boolean; hat?: boolean; fiddle?: boolean; flowers?: boolean }
/** A troll, about 0.95 tall. Faces +z. */
export function troll(kit: Kit, p: T.Object3D, { skin = '#8fa06a', hair = '#5a4632', dress = '#6b4a35', veil, hat, fiddle, flowers }: TrollLook = {}) {
  const g = kit.live(p)
  kit.lathe(g, dress, [[0, 0], [0.24, 0], [0.22, 0.2], [0.13, 0.46], [0, 0.5]], 0, 0.02, 0, 9)
  kit.ball(g, skin, 0.17, 0, 0.62, 0.02, 0.16); kit.ball(g, skin, 0.05, 0, 0.6, 0.19, 0.05, 0.1); kit.ball(g, hair, 0.19, 0, 0.67, -0.05, 0.15); kit.box(g, '#3a2a22', 0.13, 0.018, 0.02, 0, 0.525, 0.165)
  for (const s of [-1, 1]) { kit.ball(g, kit.lit('#fff3c0'), 0.028, s * 0.07, 0.67, 0.155); kit.ball(g, '#241d2b', 0.013, s * 0.07, 0.67, 0.182); kit.ball(g, skin, 0.05, s * 0.18, 0.63, 0, 0.07, 0.02); kit.rod(g, skin, [s * 0.13, 0.4, 0.02], [s * 0.25, 0.24, 0.12], 0.04); kit.ball(g, skin, 0.05, s * 0.25, 0.22, 0.13) }
  if (veil) { kit.cone(g, '#f7f3e8', 0.24, 0.5, 0, 0.34, -0.1, 9); kit.disk(g, '#e2b04a', 0.1, 0.08, 0, 0.8, 0, 0.13, 8) }
  if (hat) { kit.disk(g, '#23212c', 0.19, 0.025, 0, 0.78, 0); kit.disk(g, '#23212c', 0.12, 0.2, 0, 0.79, 0) }
  if (flowers) for (const [x, c] of [[-0.05, '#e2453a'], [0.05, '#ffd24a'], [0, '#ff8fb0']] as const) kit.ball(g, c, 0.045, x, 0.3, 0.27)
  if (fiddle) { kit.ball(g, '#a4552c', 0.09, 0.2, 0.46, 0.16, 0.06, 0.04); kit.rod(g, '#5a3a2c', [0.26, 0.48, 0.16], [0.42, 0.56, 0.18], 0.014) }
  return g
}
