// Everybody who skis in the finale of Telemark. Most of them live somewhere on the map.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

export interface Skier {
  g: T.Group; body: T.Object3D; head: T.Object3D; arms: T.Object3D[]; size: number
  /** 0 stands, 1 is a telemark turn: one ski forward, the other heel up. `side` says which foot is in front. */
  kneel(k: number, side: number): void
  play?(t: number): void
}
export interface Look { trousers?: string; hair?: string; skirt?: string; skin?: string; ski?: string; size?: number; wide?: number }

/** About 0.55 tall, faces +z, with skis on. */
export function skier(kit: Kit, p: T.Object3D, coat: string, { trousers = '#33384a', hair = '#6d4630', skirt, skin = '#f0c09a', ski = '#c98a4a', size = 1, wide = 1 }: Look = {}): Skier {
  const g = kit.live(p), body = kit.live(g), skis = [-1, 1].map((s) => { const k = kit.live(g, s * 0.055, 0, 0); kit.box(k, ski, 0.05, 0.018, 0.62, 0, 0, 0.02); kit.box(k, ski, 0.046, 0.016, 0.1, 0, 0.012, 0.35).rotation.x = -0.45; return k })
  const legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.05, 0.19, 0), shin = kit.live(l, 0, -0.09, 0); kit.rod(l, trousers, [0, 0.01, 0], [0, -0.09, 0], 0.036); kit.rod(shin, trousers, [0, 0, 0], [0, -0.09, 0], 0.032); return { l, shin } })
  if (skirt) kit.lathe(body, skirt, [[0, 0], [0.155 * wide, 0], [0.1, 0.16], [0, 0.19]], 0, 0.05, 0, 12)
  kit.lathe(body, coat, [[0, 0], [0.105 * wide, 0], [0.1 * wide, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.16, 0, 12)
  const head = kit.live(body, 0, 0.385, 0); kit.ball(head, skin, 0.09, 0, 0.065, 0); kit.ball(head, hair, 0.095, 0, 0.09, -0.024, 0.08); for (const s of [-1, 1]) kit.ball(head, '#241d2b', 0.013, s * 0.034, 0.07, 0.084)
  const arms = [-1, 1].map((s) => { const a = kit.live(body, s * 0.088, 0.345, 0); kit.rod(a, coat, [0, 0, 0], [0, -0.17, 0], 0.031); kit.ball(a, skin, 0.034, 0, -0.185, 0); return a })
  return { g, body, head, arms, size, kneel(k, side) {
    skis.forEach((q, i) => (q.position.z = (i ? 1 : -1) * side * 0.12 * k)); body.position.y = -0.055 * k
    legs.forEach(({ l, shin }, i) => { const front = (i ? 1 : -1) * side > 0; l.position.y = 0.19 - 0.055 * k; l.rotation.x = (front ? -1.05 : 0.55) * k; shin.rotation.x = (front ? 0.95 : 0.75) * k; l.scale.y = 1 })
  } }
}
const brim = (kit: Kit, h: T.Object3D, c: string, tall = 0.07, wide = 0.135) => { kit.disk(h, c, 0.088, tall, 0, 0.115, -0.005, 0.08); kit.disk(h, c, wide, 0.02, 0, 0.115, 0.005) }
export const cap = (kit: Kit, h: T.Object3D, c: string, bob?: string) => { kit.ball(h, c, 0.096, 0, 0.105, -0.008, 0.075); if (bob) kit.ball(h, bob, 0.034, 0, 0.19, 0) }

/** A poor man from Morgedal, in his everyday clothes, with one long stick. */
export function farmer(kit: Kit, p: T.Object3D) {
  const s = skier(kit, p, '#8a5f3c', { trousers: '#5b5348', hair: '#a8743f', size: 1.12 }); brim(kit, s.head, '#4a3a2e', 0.08, 0.15); kit.ball(s.head, '#a8743f', 0.06, 0, 0.02, 0.055, 0.045, 0.045); kit.box(s.body, '#c8372d', 0.17, 0.035, 0.17, 0, 0.35, 0); kit.rod(s.arms[1], '#b98a4e', [0, -0.18, -0.3], [0, -0.18, 0.36], 0.012)
  return s
}
/** Eighty-four, and not in the mood for people who do not finish things. */
export function granny(kit: Kit, p: T.Object3D) {
  const s = skier(kit, p, '#7a4f9a', { skirt: '#3a3450', hair: '#e9e4da', size: 1.2, wide: 1.12, ski: '#c8372d' }); kit.ball(s.head, '#d8372d', 0.102, 0, 0.09, -0.02, 0.092); kit.cone(s.head, '#d8372d', 0.05, 0.08, 0, -0.03, 0.02, 4).rotation.x = Math.PI; kit.box(s.body, '#ffffff', 0.15, 0.17, 0.02, 0, 0.07, 0.125); for (const q of [-1, 1]) kit.ring(s.head, '#e2b04a', 0.026, 0.006, q * 0.036, 0.07, 0.092)
  kit.box(s.arms[0], '#8a5a36', 0.12, 0.09, 0.05, 0, -0.3, 0); kit.ring(s.arms[0], '#8a5a36', 0.035, 0.008, 0, -0.2, 0)
  return s
}
export function cast(kit: Kit, p: T.Object3D): Skier[] {
  const all: Skier[] = [], add = (s: Skier) => { all.push(s); return s }
  { const s = add(skier(kit, p, '#c8372d', { skirt: '#22242e', hair: '#e0b04a' })); kit.box(s.body, '#ffffff', 0.1, 0.1, 0.02, 0, 0.27, 0.075); kit.ball(s.body, '#e8d9a0', 0.022, 0, 0.32, 0.09); kit.box(s.body, '#e2b04a', 0.27, 0.02, 0.27, 0, 0.055, 0) } // in her best dress
  { const s = add(skier(kit, p, '#22202b', { trousers: '#22202b' })); brim(kit, s.head, '#17141c', 0.07, 0.14); kit.box(s.head, '#17141c', 0.15, 0.036, 0.02, 0, 0.055, 0.088); const g = kit.live(s.body, 0, 0.24, -0.13); kit.ball(g, '#e2453a', 0.09, 0, -0.05, 0, 0.1, 0.03); kit.rod(g, '#e6d3a4', [0, 0, 0], [0.12, 0.26, 0], 0.016); kit.box(g, '#e6d3a4', 0.05, 0.07, 0.02, 0.135, 0.25, 0) } // the blues
  { const s = add(skier(kit, p, '#5b7a8a', { trousers: '#6b4a35', hair: '#d9873a' })); kit.ball(s.head, '#d9873a', 0.075, 0, 0.0, 0.055, 0.09, 0.05); kit.ball(s.head, '#9aa3ad', 0.1, 0, 0.115, -0.005, 0.07); const a = kit.group(s.arms[0], 0, -0.19, 0); kit.rod(a, '#a8743f', [0, 0, -0.12], [0, 0, 0.26], 0.014); kit.cut(a, '#c9d0d8', [[0, 0.02], [0.13, 0.08], [0.13, -0.09], [0, -0.03]], 0.02, 0, 0, 0.21) } // with a very sharp axe
  { const s = add(skier(kit, p, '#f4f1ea', { trousers: '#f4f1ea', hair: '#c98a4a' })); const h = kit.cone(s.head, '#c8372d', 0.098, 0.24, 0, 0.12, -0.01, 12); h.rotation.x = -0.3; kit.ball(s.head, '#ffffff', 0.035, 0, 0.345, -0.08); kit.box(s.arms[0], '#ffffff', 0.2, 0.13, 0.09, 0, -0.27, 0.03) } // still in bed, more or less
  { const s = add(skier(kit, p, '#3f5f8a', { trousers: '#5b4a44' })); cap(kit, s.head, '#c8372d'); kit.rod(s.arms[1], '#e6d3a4', [0, -0.17, 0], [0, -0.36, 0.05], 0.012); kit.ball(s.arms[1], '#d8372d', 0.03, 0, -0.38, 0.055, 0.045); for (let i = 0; i < 5; i++) kit.ball(s.body, '#f0b13a', 0.022, 0.03 * Math.cos(i * 1.26), 0.26 + 0.03 * Math.sin(i * 1.26), 0.092, 0.022, 0.01) } // the rose painter
  { const s = add(skier(kit, p, '#22202b', { skirt: '#22202b', hair: '#8a5a36' })); kit.box(s.body, '#ffffff', 0.14, 0.18, 0.02, 0, 0.07, 0.12); kit.box(s.head, '#ffffff', 0.13, 0.045, 0.05, 0, 0.145, 0.02); kit.disk(s.arms[1], '#d9dde6', 0.1, 0.012, 0, -0.21, 0.04) } // from the hotel
  { const s = add(skier(kit, p, '#2f3348', { skirt: '#2f3348', hair: '#ecd9a8', skin: '#ecd9a8' })); s.head.scale.set(0.95, 1.35, 0.95); kit.box(s.head, '#17141c', 0.16, 0.036, 0.02, 0, 0.055, 0.09) } // feeling much better
  { const s = add(skier(kit, p, '#ff9a3c', { trousers: '#4a5a6a' })); kit.ball(s.head, '#ffd24a', 0.105, 0, 0.105, 0, 0.08); kit.disk(s.head, '#ffd24a', 0.13, 0.014, 0, 0.1, 0.015) } // from the red hill
  { const s = add(skier(kit, p, '#3fa9e0', { trousers: '#24304a', size: 0.74 })); cap(kit, s.head, '#ffd24a', '#ffffff') }
  { const s = add(skier(kit, p, '#17161d', { skirt: '#17161d', hair: '#b8b2a8' })); kit.disk(s.body, '#ffffff', 0.12, 0.045, 0, 0.345, 0) } // the priest
  { // The cow, freshly painted.
    const g = kit.live(p), body = kit.live(g), hide = '#a4522d', arms = [kit.live(body), kit.live(body)], skis = [-1, 1].map((s) => { const k = kit.live(g, s * 0.075, 0, 0); kit.box(k, '#3f8a4a', 0.055, 0.02, 0.8, 0, 0, 0.02); return k }); kit.ball(body, hide, 0.15, 0, 0.3, 0, 0.15, 0.25); for (const x of [-0.075, 0.075]) for (const z of [-0.14, 0.14]) kit.rod(body, hide, [x, 0.25, z], [x, 0.02, z], 0.034); kit.ball(body, '#f0a9a0', 0.07, 0, 0.17, -0.06, 0.05)
    for (const [x, y, z, c] of [[0.142, 0.32, 0.06, '#d8372d'], [0.142, 0.3, -0.1, '#5aa0d8'], [-0.142, 0.32, 0.04, '#f0b13a'], [-0.14, 0.3, -0.12, '#e87fa3']] as const) for (let i = 0; i < 5; i++) kit.ball(body, i ? c : '#ffd24a', 0.03, x, y + (i ? 0.036 * Math.sin(i * 1.57) : 0), z + (i ? 0.036 * Math.cos(i * 1.57) : 0), 0.03, 0.03)
    const head = kit.live(body, 0, 0.42, 0.25); kit.ball(head, hide, 0.085, 0, 0, 0.03, 0.085, 0.11); kit.ball(head, '#f0a9a0', 0.065, 0, -0.03, 0.12, 0.045, 0.04); for (const s of [-1, 1]) { kit.ball(head, '#241d2b', 0.015, s * 0.055, 0.03, 0.1); kit.cone(head, '#efe2c0', 0.02, 0.09, s * 0.05, 0.06, 0.01, 6).rotation.z = -s * 0.6; kit.ball(head, hide, 0.045, s * 0.11, 0.02, 0, 0.025, 0.02) } kit.tube(body, hide, [[0, 0.36, -0.23], [0, 0.4, -0.32], [0, 0.26, -0.36]], 0.014)
    add({ g, body, head, arms, size: 1.05, kneel(k, side) { skis.forEach((q, i) => (q.position.z = (i ? 1 : -1) * side * 0.09 * k)); body.position.y = 0.012 - 0.02 * k } })
  }
  { // And Finn, the troll, who weighs more than the rest of them together.
    const s = add(skier(kit, p, '#7d8b6e', { trousers: '#6d7b5e', hair: '#4d5a40', skin: '#8d9b7c', size: 1.32, wide: 1.55, ski: '#6b4a35' })); kit.ball(s.head, '#97a583', 0.045, 0, 0.04, 0.12, 0.04, 0.06); for (const q of [-1, 1]) { kit.ball(s.head, '#8d9b7c', 0.05, q * 0.11, 0.07, 0, 0.06, 0.02); kit.ball(s.head, '#fff6d8', 0.024, q * 0.036, 0.085, 0.075); kit.ball(s.head, '#241d2b', 0.011, q * 0.036, 0.085, 0.097) } kit.box(s.body, '#8d6a4a', 0.27, 0.08, 0.24, 0, 0.14, 0); for (let i = 0; i < 5; i++) kit.cone(s.head, '#4d5a40', 0.026, 0.1, -0.06 + i * 0.03, 0.15, -0.02, 5).rotation.z = (2 - i) * 0.25
  }
  return all
}
