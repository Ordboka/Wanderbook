import * as T from 'three'
import type { Kit } from '@/engine/kit'

/** The Northern Lights Cathedral: a ribbon of titanium that winds itself up into a tower. About 1.7 wide and 1.9 tall, door to +z. */
export function cathedral(kit: Kit, parent: T.Object3D, steps = 44) {
  const g = kit.group(parent), metal = ['#b9b7ae', '#c6c4bb', '#aeaca4'], TURNS = 2.25
  kit.disk(g, '#8d8b85', 0.52, 0.34, 0, 0, 0, 0.5, 28)
  kit.disk(g, '#c9c6bb', 0.5, 0.05, 0, 0.34, 0, 0.46, 28)
  /** The ribbon at k, 0 at the foot and 1 at the top. */
  const at = (k: number) => {
    const a = Math.PI / 2 + 0.55 + k * TURNS * Math.PI * 2, r = 0.66 - 0.53 * k ** 0.8
    return { a, r, x: Math.cos(a) * r, z: -Math.sin(a) * r, y: 1.18 * k ** 1.35, h: 0.44 + 0.2 * k }
  }
  const pos: number[] = [], col: number[] = [], c = new T.Color(), thin = 0.028
  for (let i = 0; i < steps; i++) {
    const u = at(i / steps), v = at((i + 1) / steps)
    const [ao, ai, bo, bi] = [[u, thin], [u, -thin], [v, thin], [v, -thin]].map(([p, d]) => { const q = p as typeof u, r = q.r + (d as number); return [Math.cos(q.a) * r, -Math.sin(q.a) * r] })
    c.set(metal[i % 3])
    const quad = (...q: number[][]) => { for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } }, hu = u.y + u.h, hv = v.y + v.h
    quad([ao[0], 0, ao[1]], [bo[0], 0, bo[1]], [bo[0], hv, bo[1]], [ao[0], hu, ao[1]])
    quad([bi[0], 0, bi[1]], [ai[0], 0, ai[1]], [ai[0], hu, ai[1]], [bi[0], hv, bi[1]])
    c.set('#dedcd4'); quad([ao[0], hu, ao[1]], [bo[0], hv, bo[1]], [bi[0], hv, bi[1]], [ai[0], hu, ai[1]])
    if (i === 0) quad([ai[0], 0, ai[1]], [ao[0], 0, ao[1]], [ao[0], hu, ao[1]], [ai[0], hu, ai[1]])
    // Narrow slits of light between the plates.
    if (i % 5 === 2) { const w = kit.box(g, kit.window, 0.022, u.h * 0.62, 0.07, (ao[0] + ai[0]) / 2, u.y + u.h * 0.12, (ao[1] + ai[1]) / 2); w.rotation.y = u.a + Math.PI / 2 }
  }
  kit.mesh(g, kit.colored(pos, col), '#ffffff')
  kit.disk(g, '#c6c4bb', 0.14, 1.72, 0, 0, 0, 0.1, 14); kit.cone(g, '#d8d6cd', 0.1, 0.26, 0, 1.72, 0, 14)
  // The way in: a tall slot where the ribbon begins.
  kit.box(g, '#7b7973', 0.36, 0.44, 0.22, 0, 0, 0.6); kit.box(g, kit.window, 0.2, 0.32, 0.23, 0, 0, 0.605)
  return Object.assign(g, { at })
}
