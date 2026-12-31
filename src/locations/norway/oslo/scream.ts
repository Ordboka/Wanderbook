// The Scream as things you can walk around: the one who screams, and the sky.
import * as T from 'three'
import { dice, lerp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { show } from '@/engine/lights'

/** The one who screams, 1 tall, facing +z. `cry` opens the mouth and the eyes. */
export function screaming(kit: Kit, parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = kit.live(parent, x, y, z), coat = '#23263c', skin = '#ecd9a2', dark = '#33222b', shade = '#a98f58'
  // The coat hangs in one long wave, like everything else in the picture.
  const body = kit.lathe(g, coat, [[0, 0], [0.16, 0], [0.15, 0.06], [0.125, 0.18], [0.1, 0.32], [0.112, 0.44], [0.115, 0.52], [0.085, 0.59], [0.04, 0.64], [0, 0.65]], 0, 0, 0, 22)
  const at = body.geometry.attributes.position
  for (let i = 0; i < at.count; i++) at.setXYZ(i, at.getX(i) + 0.035 * Math.sin(at.getY(i) * 8), at.getY(i), at.getZ(i) * 0.72)
  body.geometry.computeVertexNormals()
  // An egg on its tip: wide above, narrow where the hands are.
  const head = kit.live(g, 0, 0.61, 0.02)
  kit.lathe(head, skin, [[0, 0], [0.034, 0.004], [0.056, 0.035], [0.066, 0.085], [0.074, 0.13], [0.1, 0.2], [0.114, 0.27], [0.1, 0.335], [0.06, 0.375], [0, 0.388]], 0, 0, 0, 24).scale.z = 0.86
  const eyes = [-1, 1].map((s) => { const e = kit.live(head, s * 0.041, 0.215, 0.079); kit.ball(e, shade, 0.031, 0, 0, -0.006, 0.033, 0.014); kit.ball(e, '#fffaf0', 0.023, 0, 0, 0.002, 0.024, 0.014); kit.ball(e, dark, 0.0085, 0, 0, 0.014, 0.0085, 0.006); return e })
  for (const s of [-1, 1]) kit.ball(head, dark, 0.005, s * 0.01, 0.145, 0.07, 0.007, 0.005)
  const mouth = kit.live(head, 0, 0.082, 0.056); kit.ball(mouth, '#a5523f', 0.024, 0, 0, -0.002, 0.034, 0.01); kit.ball(mouth, dark, 0.017, 0, 0, 0.005, 0.027, 0.009)
  for (const s of [-1, 1]) {
    kit.rod(g, coat, [s * 0.1, 0.53, 0], [s * 0.195, 0.46, 0.06], 0.045); kit.ball(g, coat, 0.045, s * 0.195, 0.46, 0.06); kit.rod(g, coat, [s * 0.195, 0.46, 0.06], [s * 0.118, 0.64, 0.085], 0.036)
    kit.ball(g, skin, 0.026, s * 0.1, 0.69, 0.085, 0.052, 0.022)
    for (let i = 0; i < 4; i++) kit.rod(g, skin, [s * (0.088 + i * 0.009), 0.71, 0.095 - i * 0.008], [s * (0.083 + i * 0.012), 0.8 - Math.abs(i - 1.4) * 0.012, 0.096 - i * 0.022], 0.0085)
  }
  return { g, head, cry(k: number) { mouth.scale.set(1 + 0.25 * k, 0.45 + 1.05 * k, 1); eyes.forEach((e) => e.scale.setScalar(0.9 + 0.22 * k)) } }
}

/** From the horizon and up. Not a rainbow: the same few pots of paint, over and over. */
export const BLOOD = ['#e8662a', '#f7b43c', '#d8342a', '#f08a30', '#c3242b', '#ffc850', '#e2502a', '#a81f2e', '#f39a36', '#cf2f2b', '#e8752e', '#8f1d33']
/** Bands of paint next to each other. `lay` says where: `u` runs along them and `v` across, both 0 to 1. Seen from one side only, unless `both`. */
export function strokes(parent: T.Object3D, colors: string[], both = false, along = 72) {
  const HAIRS = 3, rows = colors.length * HAIRS, spots = new T.BufferAttribute(new Float32Array(rows * (along + 1) * 6), 3).setUsage(T.DynamicDrawUsage), col: number[] = [], index: number[] = [], c = new T.Color(), p = new T.Vector3()
  for (let r = 0; r < rows; r++) for (let i = 0; i <= along; i++) {
    // Every band has a few strokes of its own, one a bit lighter than the next.
    c.set(colors[Math.floor(r / HAIRS)]).multiplyScalar(0.9 + 0.2 * dice(r, 7) + 0.05 * Math.sin(i * 0.35 + r * 2.1))
    col.push(c.r, c.g, c.b, c.r, c.g, c.b)
    const n = (r * (along + 1) + i) * 2; if (i < along) index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
  }
  const mesh = show(parent, new T.Mesh(new T.BufferGeometry().setAttribute('position', spots).setAttribute('color', new T.Float32BufferAttribute(col, 3)).setIndex(index), new T.MeshBasicMaterial({ vertexColors: true, side: both ? T.DoubleSide : T.FrontSide })))
  return { mesh, lay(where: (u: number, v: number, to: T.Vector3) => void) {
    for (let r = 0, n = 0; r < rows; r++) for (let i = 0; i <= along; i++) for (const e of [0, 1]) { where(i / along, (r + e) / rows, p); spots.setXYZ(n++, p.x, p.y, p.z) }
    spots.needsUpdate = true
  } }
}
/** How far a band is from where a ruler would put it, -1 to 1. */
export const sway = (u: number, v: number, t: number) => 0.55 * Math.sin(u * 9 + v * 3 + t * 0.8) + 0.3 * Math.sin(u * 17 - v * 5 - t * 1.1) + lerp(-0.15, 0.15, u)
