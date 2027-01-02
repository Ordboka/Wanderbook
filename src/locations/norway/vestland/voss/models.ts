// The bigger models of Voss.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { TAU } from '@/engine/ease'
import { doll, limb } from '../parts'

/** Vangskyrkja, about 1.9 high, with the tower in the west (-x). The parts can move one by one. */
export function church(kit: Kit, p: T.Object3D) {
  const stone = '#d9d5ca', slate = '#59606b', wood = '#5b4133', nave = kit.live(p), choir = kit.live(p), tower = kit.live(p), spire = kit.live(p, -0.72, 1.02, 0)
  const hall = (g: T.Object3D, x: number, w: number, d: number, h: number, roof: number) => {
    const m = kit.cut(g, stone, [[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + roof], [-d / 2, h]], w, 0, 0, 0); m.rotation.y = Math.PI / 2; m.position.x = x
    for (const s of [-1, 1]) { const r = kit.box(g, slate, w + 0.08, 0.05, Math.hypot(roof, d / 2) + 0.09, x, h + roof / 2 - 0.01, (s * d) / 4 + s * 0.02); r.rotation.x = s * Math.atan2(roof, d / 2) }
  }
  hall(nave, 0, 1.05, 0.68, 0.5, 0.5); hall(choir, 0.78, 0.52, 0.5, 0.42, 0.36)
  for (const s of [-1, 1]) { for (const x of [-0.3, 0, 0.3]) { kit.box(nave, '#a39e90', 0.12, 0.29, 0.02, x, 0.15, s * 0.345); kit.box(nave, kit.window, 0.075, 0.24, 0.03, x, 0.17, s * 0.345) } kit.box(choir, kit.window, 0.07, 0.2, 0.03, 0.8, 0.15, s * 0.252) }
  kit.box(choir, '#8f8a7e', 0.02, 0.32, 0.16, 1.045, 0.12, 0); kit.box(choir, kit.window, 0.03, 0.27, 0.11, 1.045, 0.14, 0)
  kit.box(tower, stone, 0.44, 1.02, 0.46, -0.72, 0, 0); kit.box(tower, '#6d4a34', 0.02, 0.26, 0.17, -0.945, 0, 0); kit.box(tower, '#a39e90', 0.48, 0.05, 0.5, -0.72, 0.6, 0)
  for (const s of [-1, 1]) kit.box(tower, '#4a4a55', 0.09, 0.15, 0.02, -0.72, 0.76, s * 0.232)
  // Eight sides, all wood: a belfry that leans out, and a tall cap in two steps.
  const eight = (c: string, r: number, h: number, y: number, top: number) => { const m = kit.disk(spire, c, r, h, 0, y, 0, top, 8); m.rotation.y = Math.PI / 8 }
  eight(wood, 0.3, 0.1, 0, 0.35); eight('#6b4d3b', 0.33, 0.3, 0.1, 0.33); eight(wood, 0.4, 0.2, 0.4, 0.2); eight('#6b4d3b', 0.17, 0.12, 0.6, 0.17); eight(wood, 0.22, 0.42, 0.72, 0.012)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(spire, '#2f2520', 0.09, 0.16, 0.02, Math.sin(a) * 0.306, 0.17, Math.cos(a) * 0.306).rotation.y = a }
  kit.rod(spire, '#e2b04a', [0, 1.12, 0], [0, 1.32, 0], 0.012); kit.box(spire, '#e2b04a', 0.1, 0.02, 0.02, 0, 1.24, 0)
  return { nave, choir, tower, spire }
}

/** Finnesloftet, 1.15 high: logs below, upright planks above, and a gallery that hangs out all round. `up` is the party floor, `lid` the roof. Its door faces +z. */
export function partyHouse(kit: Kit, p: T.Object3D) {
  const log = '#7a5238', dark = '#54382a', body = kit.live(p), up = kit.live(body, 0, 0.42, 0), lid = kit.live(up, 0, 0.42, 0)
  for (let i = 0; i < 4; i++) kit.box(body, i % 2 ? log : '#6d4931', 1.0, 0.095, 0.62, 0, 0.04 + i * 0.095, 0)
  for (const x of [-0.46, 0.46]) for (const z of [-0.27, 0.27]) kit.ball(body, '#8d9095', 0.08, x, 0.02, z, 0.05)
  kit.box(body, '#2f221b', 0.17, 0.27, 0.02, -0.22, 0.06, 0.315); kit.box(body, '#2f221b', 0.17, 0.27, 0.02, 0.24, 0.06, 0.315)
  kit.box(up, dark, 1.24, 0.05, 0.86); for (let i = 0; i < 17; i++) for (const s of [-1, 1]) kit.box(up, i % 2 ? log : '#6d4931', 0.066, 0.32, 0.02, -0.545 + i * 0.068, 0.05, s * 0.38)
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) kit.box(up, i % 2 ? log : '#6d4931', 0.02, 0.32, 0.07, s * 0.57, 0.05, -0.33 + i * 0.074)
  for (const x of [-0.35, 0, 0.35]) { kit.box(up, dark, 0.14, 0.16, 0.02, x, 0.15, 0.386); kit.box(up, kit.window, 0.1, 0.12, 0.03, x, 0.17, 0.386) }
  kit.box(up, dark, 1.24, 0.05, 0.86, 0, 0.37, 0)
  for (const s of [-1, 1]) { const r = kit.box(lid, '#5f6a58', 1.4, 0.05, 0.62, 0, 0.13, s * 0.245); r.rotation.x = s * 0.62 } // slate with moss
  for (const s of [-1, 1]) { const g = kit.cut(lid, log, [[-0.4, 0], [0.4, 0], [0, 0.3]], 0.03); g.rotation.y = Math.PI / 2; g.position.x = s * 0.58 }
  kit.box(up, '#2f221b', 0.02, 0.29, 0.17, 0.585, 0.05, 0.1)
  const stair = kit.group(body, 0.72, 0, 0.1); for (let i = 0; i < 6; i++) kit.box(stair, '#8a6246', 0.14, 0.03, 0.24, 0.32 - i * 0.055, 0.03 + i * 0.07, 0)
  return { body, up, lid }
}

/** A gondola cabin. It hangs from its middle, 0.42 below the rope. */
export function cabin(kit: Kit, p: T.Object3D, color: string) {
  const g = kit.live(p)
  // Black, with a frame around the window at each end (https://commons.wikimedia.org/wiki/File:Voss_Gondol_i_Vossavangen.jpg).
  kit.rod(g, '#8d959c', [0, 0, 0], [0, -0.14, 0], 0.012); kit.box(g, '#23272e', 0.26, 0.05, 0.22, 0, -0.17, 0); kit.box(g, '#23272e', 0.25, 0.09, 0.22, 0, -0.39, 0) // open windows, so that you see who is in it
  for (const x of [-0.13, 0.13]) { kit.box(g, color, 0.022, 0.03, 0.24, x, -0.145, 0); kit.box(g, color, 0.022, 0.03, 0.24, x, -0.395, 0); for (const z of [-0.11, 0.11]) kit.box(g, color, 0.022, 0.28, 0.024, x, -0.395, z) }
  for (const x of [-0.12, 0.12]) for (const z of [-0.1, 0.1]) kit.box(g, '#2f3b4c', 0.025, 0.14, 0.025, x, -0.3, z)
  return g
}

/** Half a sheep's head on a plate, with everything that goes with it. The head can nod. */
export function dinner(kit: Kit, p: T.Object3D) {
  const plate = kit.live(p), head = kit.live(plate, -0.02, 0.05, 0)
  kit.disk(plate, '#f7f4ec', 0.26, 0.02, 0, 0, 0, 0.3, 24); kit.ring(plate, '#3f6aa8', 0.26, 0.008, 0, 0.022, 0).rotation.x = Math.PI / 2
  kit.ball(head, '#a5693c', 0.12, -0.04, 0.09, 0, 0.1, 0.085); kit.ball(head, '#b57746', 0.1, 0.09, 0.055, 0, 0.065, 0.065); kit.ball(head, '#5e3a25', 0.02, 0.18, 0.06, 0.03); kit.ball(head, '#5e3a25', 0.02, 0.18, 0.06, -0.03)
  for (const s of [-1, 1]) { kit.ball(head, '#ffffff', 0.028, 0.03, 0.13, s * 0.065); kit.ball(head, '#241d2b', 0.014, 0.05, 0.135, s * 0.078) }
  const ears = [-1, 1].map((s) => { const e = kit.live(head, -0.08, 0.14, s * 0.06); kit.ball(e, '#94592f', 0.035, 0, 0.02, s * 0.05, 0.018, 0.065); return e })
  kit.box(head, '#f2ead6', 0.07, 0.018, 0.075, 0.12, 0.005, 0) // teeth
  for (const [x, z] of [[-0.14, 0.15], [-0.05, 0.19], [0.05, 0.18]]) kit.ball(plate, '#f0d98a', 0.05, x, 0.05, z)
  kit.ball(plate, '#ee9a45', 0.09, 0.04, 0.04, -0.17, 0.05)
  return { plate, head, ears }
}

/** A tall glass bottle with a grey cap, 0.62 high. It says what it says. */
export function bottle(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); kit.disk(g, '#c9ecf4', 0.09, 0.46, 0, 0.02, 0, 0.09, 18); kit.disk(g, '#9aa3ad', 0.095, 0.13, 0, 0.48, 0, 0.095, 18)
  const label = kit.sign(g, 'VOSS', 0.14, 0, 0.26, 0.096, { bg: '#eaf8fb', ink: '#20303c', font: '600 74px Helvetica, Arial, sans-serif' }); label.scale.x = 0.55
  const legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.04, 0.03, 0); kit.rod(l, '#3a4660', [0, 0, 0], [0, -0.13, 0], 0.013); kit.box(l, '#2b2430', 0.045, 0.025, 0.08, 0, -0.145, 0.015); return l })
  const arm = kit.live(g, 0.09, 0.3, 0); kit.rod(arm, '#9aa3ad', [0, 0, 0], [0.09, -0.12, 0], 0.012); const bag = kit.group(arm, 0.1, -0.24, 0); kit.box(bag, '#9c5a3a', 0.17, 0.11, 0.07); kit.box(bag, '#e2b04a', 0.02, 0.115, 0.075)
  return { g, legs, arm }
}

/** The coach in bronze, with a hand free for the ball. */
export function coach(kit: Kit, p: T.Object3D) {
  const bronze = '#7f6239', g = kit.live(p, 0, 0.34, 0)
  kit.box(p, '#b5b1a6', 0.42, 0.3, 0.36); kit.box(p, '#9a968c', 0.48, 0.05, 0.42, 0, 0.29, 0); kit.box(p, '#e2c48a', 0.24, 0.1, 0.01, 0, 0.1, 0.182)
  const who = doll(kit, g, bronze, { trousers: '#6e5430', skin: '#96754a', hair: '#6e5430' }); kit.disk(who, '#6e5430', 0.1, 0.05, 0, 0.5, -0.01); kit.disk(who, '#6e5430', 0.13, 0.015, 0, 0.5, 0.01)
  const arm = limb(kit, who, bronze, 1, 0.17, '#96754a'), hip = limb(kit, who, bronze, -1, 0.15, '#96754a'); hip.rotation.z = -0.7
  return { g, who, arm }
}
/** The kind of ball that is not round. Points along x. */
export function egg(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); kit.ball(g, '#8f4a28', 0.1, 0, 0, 0, 0.062, 0.062); kit.box(g, '#ffffff', 0.07, 0.008, 0.012, 0, 0.058, 0); for (const x of [-0.055, 0.055]) { const r = kit.ring(g, '#ffffff', 0.053, 0.006, x); r.rotation.y = Math.PI / 2 }
  return g
}
