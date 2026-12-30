// What the celebrations of the county share: the name, room for it, fog, and somebody to do the work.
import * as T from 'three'
import type { Stagehand } from '@/engine/party'
import type { Kit } from '@/engine/kit'
import { arc, dots, type Stroke, type spell } from '@/engine/letters'
import { away } from '@/engine/stagecraft'
import { doll, limb, type Dress } from '@/locations/norway/more-romsdal/parts'
import { ground } from './ground'

export const NAME = 'VÄRMLAND'
export const floor = (x: number, z: number) => Math.max(0.1, ground().floor(x, z))
/** A D that ends at the bottom right, on its way down and out. */
export const OPEN_D: NonNullable<Parameters<typeof spell>[2]> = { D: [0.68, (p) => [arc(arc(p(), 0.24, 0.5, 0.44, 0.5, -52, -90).lineTo(0, 0).lineTo(0, 1).lineTo(0.24, 1) as T.Path, 0.24, 0.5, 0.44, 0.5, 90, -48)]] }

/** Everyday traffic stays out of this rectangle while the show is on, and the clouds and the scene's own geese stay out of the picture. */
export function quiet({ root }: Stagehand, x0: number, x1: number, z0: number, z1: number) {
  for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) away(root, o, () => { const { x, y, z } = o.position; return y > 5 || 'flap' in o || (x > x0 && x < x1 && z > z0 && z < z1) })
}
/** Points of the strokes in the order they are written, each with how far the pen is then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** From where to where each letter goes, in letters. */
export const spans = (strokes: Stroke[]) => { const out: [number, number][] = []; for (const s of strokes) for (let i = 0; i <= 12; i++) { const { x } = s.at(i / 12), o = (out[s.letter] ??= [x, x]); o[0] = Math.min(o[0], x); o[1] = Math.max(o[1], x) } return out }

/** Somebody with arms: `arms[0]` is on the left as they see it from outside. */
export function worker(kit: Kit, p: T.Object3D, coat: string, dress: Dress = {}, size = 0.62) { const g = doll(kit, p, coat, dress), arms = [-1, 1].map((s) => limb(kit, g, coat, s)); g.scale.setScalar(size); return Object.assign(g, { arms }) }

let soft: T.Texture | undefined
/** A ball of fog that always faces the audience. */
export function fog(p: T.Object3D, size: number, color = '#fbf6ee') {
  if (!soft) { const n = 64, data = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const u = (i % n) / 31.5 - 1, v = Math.floor(i / n) / 31.5 - 1, k = Math.max(0, 1 - Math.hypot(u, v)); data.set([255, 255, 255, 255 * Math.min(1, k * 1.5) ** 1.6 * (0.86 + 0.14 * Math.sin(u * 7 + 2 * Math.sin(v * 5)))], i * 4) } soft = new T.DataTexture(data, n, n); soft.magFilter = T.LinearFilter; soft.needsUpdate = true }
  const m = new T.SpriteMaterial({ map: soft, color, transparent: true, depthWrite: false, opacity: 0 }), s = new T.Sprite(m); s.scale.set(size, size * 0.72, 1); s.userData.live = true; p.add(s)
  return { s, show(k: number) { s.visible = k > 0.01; m.opacity = k } }
}
