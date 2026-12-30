// What several of the shows of Västra Götaland share: the name in two lines, a bed for it to lie on, and a crane that costs next to nothing.
import * as T from 'three'
import { dice } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import type { Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'

export const NAME = 'VÄSTRA\nGÖTALAND'
/** The strokes line by line, for whoever writes both at the same time. Letter 6 is the end of the first line. */
export const lines = (s: Stroke[]) => [s.filter((q) => q.letter < 6), s.filter((q) => q.letter > 6)]

/** A piece of ground of its own that follows the land, with a ragged edge. `tint` gets a row and a dice. */
export function field(parent: T.Object3D, floor: (x: number, z: number) => number, [x0, x1, z0, z1]: [number, number, number, number], tint: (row: number, d: number) => T.ColorRepresentation, { over = 0.04, step = 0.17, rim = 18.75 } = {}) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), pos: number[] = [], col: number[] = [], c = new T.Color()
  const at = (i: number, j: number) => { let x = x0 + (i / nx) * (x1 - x0), z = z0 + (j / nz) * (z1 - z0); if (!i || i === nx) x += (dice(j, i) - 0.5) * 0.3; if (!j || j === nz) z += (dice(i, j + 3) - 0.5) * 0.24; const k = Math.min(1, rim / Math.hypot(x, z)); x *= k; z *= k; const edge = !i || !j || i === nx || j === nz; return [x, floor(x, z) + (edge ? -0.03 : over), z] }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]; for (const tri of [[0, 1, 2], [1, 3, 2]]) { c.set(tint(j, dice(i, j * 2 + tri[0]))); for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; parent.add(m)
  return { m, /** From left to right. */ spread(k: number) { m.visible = k > 0; g.setDrawRange(0, Math.round(k * nx) * nz * 6) } }
}

/** A crane of about 200 triangles that looks along +x, .5 tall. For crowds: one mould for every pose. */
export function bird(kit: Kit, g: T.Object3D, pose: 'up' | 'down' | 'stand' | 'eat' | 'bow' | 'leap') {
  const GREY = '#c3cad0', DARK = '#33373f', fly = pose === 'up' || pose === 'down', ball = new T.SphereGeometry(1, 7, 5), rod = (c: string, a: [number, number, number], b: [number, number, number], r: number, r2 = r) => { const d = new T.Vector3(...b).sub(new T.Vector3(...a)), l = d.length(), m = kit.mesh(g, new T.CylinderGeometry(r2, r, l, 5).translate(0, l / 2, 0), c, ...a); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m }
  const Y = fly ? 0 : 0.26, tip = pose === 'bow' ? -0.4 : pose === 'leap' ? 0.35 : 0, egg = (c: string, x: number, y: number, z: number, a: number, b: number, d: number) => { const m = kit.mesh(g, ball, c, x, y, z); m.scale.set(a, b, d); return m }
  egg(GREY, 0, Y, 0, 0.125, 0.062, 0.062).rotation.z = fly ? 0 : 0.25 + tip; egg(DARK, -0.12, Y - 0.035 - tip * 0.05, 0, 0.055, 0.05, 0.05)
  const s: [number, number, number] = [0.09, Y + 0.03 + tip * 0.08, 0], h: [number, number, number] = fly ? [0.3, 0.03, 0] : pose === 'eat' ? [0.23, 0.06, 0] : pose === 'bow' ? [0.27, 0.12, 0] : pose === 'leap' ? [0.12, 0.52, 0] : [0.14, 0.47, 0], mid: [number, number, number] = [(s[0] + h[0]) / 2 + (fly ? 0 : 0.03), (s[1] + h[1]) / 2, 0]
  rod('#f4f5f2', s, mid, 0.024, 0.018); rod(DARK, mid, h, 0.018, 0.015); egg(DARK, ...h, 0.03, 0.023, 0.021); egg('#e03a2c', h[0] - 0.004, h[1] + 0.017, 0, 0.021, 0.012, 0.016)
  const down = pose === 'eat' || pose === 'bow', up = pose === 'leap'; rod('#c9b67e', [h[0] + 0.015, h[1], 0], down ? [h[0] + 0.05, h[1] - 0.075, 0] : up ? [h[0] + 0.05, h[1] + 0.075, 0] : [h[0] + 0.105, h[1] - 0.004, 0], 0.011, 0.002)
  for (const z of [-0.025, 0.025]) fly ? rod('#4a4640', [-0.1, -0.01, z], [-0.32, -0.02, z], 0.009) : rod('#4a4640', [0, Y - 0.03, z], [up ? -0.03 : 0.01, 0, z], 0.01)
  if (fly || up || pose === 'bow') for (const q of [-1, 1]) { const w = kit.group(g, 0, Y + 0.03, 0), leaf = (c: string, p: P2[]) => kit.area(w, c, p.map(([x, z]): P2 => [x, q * z]), { y: 0, h: 0.012, soft: false }); leaf(GREY, [[0.08, 0.03], [0.1, 0.2], [-0.05, 0.22], [-0.09, 0.03]]); leaf(DARK, [[0.1, 0.2], [0.06, 0.36], [-0.05, 0.35], [-0.05, 0.22]]); w.rotation.x = -q * (pose === 'up' ? 0.55 : pose === 'down' ? -0.3 : up ? 0.95 : 0.35) }
  else for (const q of [-1, 1]) egg('#9aa2aa', -0.03, Y + 0.004, q * 0.045, 0.11, 0.042, 0.022).rotation.z = 0.28
}

/** The parts of the map that move by themselves: sails, trains, cars. Their places are only known once the map has run for a moment, so ask in play(). */
function movers(stage: Stagehand) {
  let top = stage.target('tanum'); while (top.parent) top = top.parent
  const found: T.Object3D[] = [], look = (o: T.Object3D) => { if (o === stage.root) return; if (o.userData.live) found.push(o); else o.children.forEach(look) }; look(top); return found
}
const at = new T.Vector3(), close = (o: T.Object3D, x: number, z: number, r: number) => { at.setFromMatrixPosition(o.matrixWorld); return Math.hypot(at.x - x, at.z - z) < r }
/** Hides what is inside this circle now, for the whole show. True when there was something. */
export const nearby = (stage: Stagehand, x: number, z: number, r: number) => movers(stage).filter((o) => close(o, x, z, r)).map((o) => away(stage.root, o)).length > 0
/** Traffic is out of sight as long as it is inside this circle: no train through the scenery. */
export const quiet = (stage: Stagehand, x: number, z: number, r: number) => { const all = movers(stage); all.forEach((o) => away(stage.root, o, () => close(o, x, z, r))); return all.length > 0 }
