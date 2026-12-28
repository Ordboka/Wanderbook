// What Namdalen is made of: salmon, logs and a chequered cube.
import * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, Paint } from '@/engine/kit'

/** A salmon, 1 long, nose along +x, centred. `tail` is a joint to wag: tail.rotation.y. */
export function salmon(kit: Kit, p: T.Object3D, { back = '#4d6478', side = '#c9d3da', belly = '#f6f4ee', spots = 9 }: { back?: Paint; side?: Paint; belly?: Paint; spots?: number } = {}) {
  const g = kit.live(p)
  kit.ball(g, side, 0.4, 0.06, 0, 0, 0.135, 0.085); kit.ball(g, back, 0.385, 0.055, 0.035, 0, 0.112, 0.074); kit.ball(g, belly, 0.36, 0.07, -0.032, 0, 0.108, 0.07)
  kit.cone(g, side, 0.07, 0.17, 0.4, 0, 0, 10).rotation.z = -Math.PI / 2
  for (const s of [-1, 1]) { kit.ball(g, '#fffdf4', 0.026, 0.37, 0.035, s * 0.05); kit.ball(g, '#1c1a22', 0.016, 0.378, 0.037, s * 0.068); kit.cut(g, back, [[0, 0], [-0.13, -0.09], [-0.03, -0.1]], 0.012, 0.2, -0.05, s * 0.075).rotation.x = -s * 0.5 }
  for (let i = 0; i < spots; i++) for (const s of [-1, 1]) kit.ball(g, '#2b3340', 0.012, -0.2 + 0.5 * dice(i, 1), 0.055 + 0.035 * dice(i, 2), s * (0.068 - 0.02 * dice(i, 2)), 0.012, 0.006)
  kit.cut(g, back, [[0.08, 0], [-0.1, 0], [-0.08, 0.1], [0.02, 0.09]], 0.014, 0.02, 0.12, 0); kit.cut(g, back, [[0.03, 0], [-0.04, 0], [-0.05, 0.05]], 0.012, -0.22, 0.085, 0)
  const tail = kit.live(g, -0.28, 0, 0); kit.ball(tail, side, 0.11, -0.03, 0, 0, 0.05, 0.03); kit.cut(tail, back, [[-0.06, 0.02], [-0.24, 0.15], [-0.19, 0], [-0.24, -0.15], [-0.06, -0.02]], 0.016)
  return Object.assign(g, { tail })
}
/** A log along x. */
export function log(kit: Kit, p: T.Object3D, long = 0.7, r = 0.055) {
  const g = kit.live(p); kit.rod(g, '#8a5f3e', [-long / 2, 0, 0], [long / 2, 0, 0], r); for (const s of [-1, 1]) kit.rod(g, '#e0bd86', [s * (long / 2 - 0.005), 0, 0], [s * (long / 2 + 0.006), 0, 0], r * 0.92)
  return g
}
/** Somebody doing the crawl along +x, seen from the chest up. */
export function swimmer(kit: Kit, p: T.Object3D, cap: string) {
  const g = kit.live(p); kit.ball(g, '#f0c09a', 0.05, 0.06, 0.02, 0); kit.ball(g, cap, 0.053, 0.05, 0.032, 0, 0.045); kit.ball(g, '#f0c09a', 0.1, -0.07, 0, 0, 0.03, 0.045); kit.ball(g, cap, 0.05, -0.15, 0.005, 0, 0.032, 0.04)
  const arms = [-1, 1].map((s) => { const a = kit.live(g, 0.01, 0.015, s * 0.05); kit.rod(a, '#f0c09a', [0, 0, 0], [0.13, 0, 0], 0.016); return a })
  return { g, stroke: (k: number) => arms.forEach((a, i) => (a.rotation.z = -k - i * Math.PI)) }
}
/** Rock City: a white cube with a few of its squares in other colours. */
export function rockCity(kit: Kit, p: T.Object3D) {
  kit.box(p, '#f7f5f0', 0.92, 0.8, 0.8); kit.box(p, '#dcd8d0', 0.96, 0.04, 0.84, 0, 0.8, 0)
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) kit.box(p, dice(i, j) > 0.72 ? kit.glow('#ffd98a') : dice(j, i) > 0.5 ? '#2c2c36' : '#d3d3d6', 0.115, 0.13, 0.02, -0.39 + i * 0.13, 0.12 + j * 0.135, 0.4)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) for (const s of [-1, 1]) kit.box(p, dice(i, j + 4) > 0.5 ? '#2c2c36' : '#d3d3d6', 0.02, 0.13, 0.115, s * 0.46, 0.12 + j * 0.135, -0.33 + i * 0.13)
  kit.box(p, '#22242e', 0.66, 0.15, 0.03, 0, 0.88, 0.36); kit.sign(p, 'ROCK CITY', 0.12, 0, 0.955, 0.38, { bg: '#22242e', ink: '#ffd76a', font: '800 88px Arial, sans-serif' })
}
