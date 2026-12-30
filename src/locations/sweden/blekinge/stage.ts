// What the celebrations of Blekinge share: the name, the open sea outside the islands where there is room for it, a clear view, and light on water.
import * as T from 'three'
import { dots, type Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'

export const NAME = 'BLEKINGE', UP = V(0, 1, 0)
/** South of the last islands: [x, z] of the middle of the name, and how wide it may be. */
export const BAY = { at: [1.5, 9.65] as [number, number], wide: 14.5 }
/** Boats, gulls and clouds would go right through a show at sea, and cars and trains through one in the north. */
export function hush({ root }: Stagehand, north = false) { for (const o of root.parent?.children ?? []) if (o !== root && o.userData.live) { if (o.position.y < 0.03 || o.position.y > 0.8) away(root, o); else if (north) away(root, o, () => o.position.z < -6.6) } }
/** Points of the strokes, in the order they are written, each with how far the pen is by then. */
export const along = (strokes: Stroke[], starts: number[], gap: number) => strokes.flatMap((s, i) => dots([s], gap).map((d, k, all) => ({ ...d, stroke: i, at: starts[i] + ((k + 0.5) / all.length) * s.long })))
/** Which way something on the sheet goes, as a direction on the map. */
export const heading = (put: (x: number, y: number) => T.Vector3, w: { x: number; y: number }) => put(w.x, w.y).sub(put(0, 0)).setY(0).normalize()

let soft: T.DataTexture | undefined
/** Soft pools of light in one draw, lying on the water or standing as you turn them. A dark tint is a weak one. */
export function pools(parent: T.Object3D, n: number, strength = 1) {
  if (!soft) { const N = 64, data = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const k = Math.max(0, 1 - Math.hypot((i % N) - 31.5, Math.floor(i / N) - 31.5) / 31.5) ** 2.2 * 255; data.set([k, k, k, 255], i * 4) } soft = new T.DataTexture(data, N, N); soft.magFilter = T.LinearFilter; soft.needsUpdate = true }
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: soft, transparent: true, opacity: strength, blending: T.AdditiveBlending, depthWrite: false }), n), m = new T.Matrix4(), s = V(), c = new T.Color(), flat = new T.Quaternion()
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true; mesh.frustumCulled = false; parent.add(mesh); for (let i = 0; i < n; i++) mesh.setColorAt(i, c.set('#ffffff'))
  return { mesh, put(i: number, p: T.Vector3, size: number, color: T.ColorRepresentation, k = 1, q = flat) { mesh.setMatrixAt(i, m.compose(p, q, s.setScalar(Math.max(1e-4, size)))); mesh.setColorAt(i, c.set(color).multiplyScalar(k)) }, send() { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor!.needsUpdate = true } }
}
/** A piece of rope along +x, `long` and `r` thick: three strands that go a third of the way round, so that the next piece goes on where this one ends. */
export function strand(long: number, r: number) {
  const pos: number[] = [], ix: number[] = [], hue: number[] = [], S = 5, E = 6, c = new T.Color('#e2bf7c')
  // Dark in the grooves, or from afar it is a sausage.
  for (let k = 0; k < 3; k++) for (let i = 0; i <= S; i++) { const a = ((k + i / S) * Math.PI * 2) / 3, cy = Math.sin(a) * r * 0.52, cz = Math.cos(a) * r * 0.52; for (let e = 0; e <= E; e++) { const b = (e / E) * Math.PI * 2, out = Math.max(0, Math.sin(b) * Math.sin(a) + Math.cos(b) * Math.cos(a)); pos.push((i / S - 0.5) * long * 1.02, cy + Math.sin(b) * r * 0.54, cz + Math.cos(b) * r * 0.54); const h = 0.5 + 0.75 * out; hue.push(c.r * h, c.g * h, c.b * h); if (i < S && e < E) { const q = (k * (S + 1) + i) * (E + 1) + e; ix.push(q, q + E + 1, q + 1, q + 1, q + E + 1, q + E + 2) } } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(hue, 3)).setIndex(ix); g.computeVertexNormals(); return g
}
export { V }
