import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** A polar bear, about 0.75 long and 0.5 tall, facing +x. `still` is for the map, where nothing may move. */
export function polarBear(kit: Kit, parent: T.Object3D, x = 0, y = 0, z = 0, { size = 1, still = false } = {}) {
  const part = still ? kit.group : kit.live, fur = '#f7f0dd', shade = '#e6dabd', dark = '#241f26'
  const g = part(parent, x, y, z)
  g.scale.setScalar(size)
  const body = part(g, 0, 0.32, 0)
  kit.ball(body, fur, 0.29, -0.04, 0, 0, 0.165, 0.155)
  kit.ball(body, fur, 0.2, -0.19, 0.02, 0, 0.18, 0.165)
  kit.ball(body, fur, 0.03, -0.38, 0.03, 0)
  kit.rod(body, fur, [0.14, 0.03, 0], [0.34, 0.1, 0], 0.092)
  const head = part(body, 0.36, 0.12, 0)
  kit.ball(head, fur, 0.105, 0, 0, 0, 0.092, 0.09)
  kit.ball(head, fur, 0.085, 0.09, -0.025, 0, 0.052, 0.052)
  kit.ball(head, dark, 0.025, 0.172, -0.012, 0)
  for (const s of [-1, 1]) { kit.ball(head, shade, 0.032, -0.03, 0.082, s * 0.062); kit.ball(head, dark, 0.014, 0.075, 0.03, s * 0.052) }
  const legs = [[-0.22, -1], [-0.22, 1], [0.14, -1], [0.14, 1]].map(([u, s]) => {
    const l = part(g, u, 0.27, s * 0.09)
    kit.rod(l, fur, [0, 0.03, 0], [0, -0.22, 0], 0.066)
    kit.ball(l, shade, 0.085, 0.03, -0.225, 0, 0.045, 0.07)
    return l
  })
  return { g, body, head, walk(k: number, amount = 0.5) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)) } }
}

/** The sign: a red triangle with a white bear on black, 1.05 tall. Faces +z. */
export function bearSign(kit: Kit, g: T.Object3D, words = true) {
  kit.rod(g, '#aeb6bd', [0, 0, -0.03], [0, 0.95, -0.03], 0.024)
  const tri = (c: string, r: number, z: number) => kit.cut(g, c, [[-r, -r * 0.577], [r, -r * 0.577], [0, r * 1.155]], 0.02, 0, 0.66, z)
  tri('#d2232e', 0.36, 0); tri('#17171c', 0.255, 0.012)
  // The bear on it walks to the right, like the real one.
  const b = kit.group(g, -0.005, 0.585, 0.028), w = '#ffffff', blob = (x: number, y: number, rx: number, ry: number) => kit.ball(b, w, rx, x, y, 0, ry, 0.006)
  blob(-0.015, 0.02, 0.105, 0.05); blob(-0.07, 0.02, 0.05, 0.052); blob(0.095, 0.045, 0.045, 0.027); blob(0.13, 0.035, 0.028, 0.014)
  for (const [x, tilt] of [[-0.095, -0.02], [-0.045, 0.015], [0.03, -0.015], [0.07, 0.02]]) kit.rod(b, w, [x, 0.01, 0], [x + tilt, -0.06, 0], 0.013)
  if (words) { kit.box(g, '#17171c', 0.56, 0.2, 0.012, 0, 0.2, -0.004); kit.sign(g, 'Gjelder hele', 0.075, 0, 0.35, 0.004, { bg: '#ffffff', ink: '#17171c', font: '700 82px Arial, sans-serif' }); kit.sign(g, 'Svalbard', 0.08, 0, 0.26, 0.004, { bg: '#ffffff', ink: '#17171c', font: '700 86px Arial, sans-serif' }) }
  else kit.box(g, '#ffffff', 0.44, 0.14, 0.016, 0, 0.24, 0)
}
