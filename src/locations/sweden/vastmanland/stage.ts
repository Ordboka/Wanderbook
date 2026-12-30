// What the celebrations of Västmanland share: a stage at the rim of the map with directions of its own, the name on it, people with two arms, and traffic that waits.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { spell, type Stroke } from '@/engine/letters'
import type { Stagehand } from '@/engine/party'
import { V, away } from '@/engine/stagecraft'
import { doll, limb } from '../shared'
import { ground } from './ground'

export const NAME = 'VÄSTMANLAND', RIM = 18.7, UP = V(0, 1, 0)
const OPEN = 8, FINDS = ['silver', 'oil', 'stream', 'otter', 'wedding', 'robot']
/** Trains, cars, sails, clouds and balloons are out of the way while a show is on. Sights and finds stay. */
export function hush(stage: Stagehand) { const stay = new Set<T.Object3D>([stage.root, ...FINDS.map((k) => stage.target(k))]); for (const o of stage.root.parent?.children ?? []) if (o.userData.live && !stay.has(o)) away(stage.root, o) }
/** A piece of the map as the audience sees it from `yaw`: in `g` x goes to the right and z towards them. */
export function site({ kit, root }: Stagehand, [x, z]: [number, number], yaw: number, level = 0) {
  const land = ground(), rad = (yaw * Math.PI) / 180, c = Math.cos(rad), n = Math.sin(rad), g = kit.live(root, x, level, z), kept = new Map<string, number>(); g.rotation.y = rad; g.updateMatrix(); const own = g.matrix.clone()
  const bare = (u: number, v: number) => { const a = x + u * c + v * n, b = z - u * n + v * c; return Math.max(0.05, land.floor(a, b), land.near(a, b, 0.3)?.l.y ?? 0) }
  return {
    g, turn: yaw - OPEN, out: (u: number, h: number, v: number) => V(u, h, v).applyMatrix4(own), aim: (u: number, h: number, v: number) => V(u, h, v).applyMatrix4(own).toArray() as [number, number, number],
    /** How far from the middle of the island. */ far: (u: number, v: number) => Math.hypot(x + u * c + v * n, z - u * n + v * c),
    /** The ground here without its lakes and bumps, and never under the real one. */
    y(u: number, v: number) { const k = `${u.toFixed(2)} ${v.toFixed(2)}`; let y = kept.get(k); if (y === undefined) { const ring = (r: number) => { let s = 0; for (let i = 0; i < 8; i++) s += bare(u + r * Math.cos(i * 0.785), v + r * Math.sin(i * 0.785)); return s / 8 }; y = Math.max(bare(u, v), ring(0.8), ring(1.7) - 0.02) + 0.03 - level; if (kept.size < 90000) kept.set(k, y) } return y },
  }
}
export type Site = ReturnType<typeof site>
/** The name, `wide` units across, lying flat with its middle at (x, z) of a site. */
export function name(stage: Stagehand, wide: number, [x, z]: [number, number] = [0, 0], own?: Parameters<typeof spell>[2]) {
  const n = spell(NAME, stage, own), size = wide / n.wide
  const middle = [...NAME].map((_, l) => { let a = 1e9, b = -1e9; for (const s of n.strokes) if (s.letter === l) for (let k = 0; k <= 20; k++) { const v = s.at(k / 20).x; a = Math.min(a, v); b = Math.max(b, v) } return x + ((a + b) / 2) * size })
  return { strokes: n.strokes, size, /** The middle of every letter. */ middle, lay: (u: number, v: number, h = 0, out = V()) => out.set(x + u * size, h, z - v * size) }
}
export const letter = (all: Stroke[], l: number) => all.filter((s) => s.letter === l)
/** Somebody with two arms: 0 is the one on the left for who looks at them. */
export function folk(kit: Kit, p: T.Object3D, coat: string, look: Parameters<typeof doll>[3] = {}, size = 0.8) { const g = doll(kit, p, coat, look), arms = [-1, 1].map((s) => limb(kit, g, coat, s, 0.17, look.skin)); g.scale.setScalar(size); return { g, arms } }
/** An oval laid over the land of a site, that stops at the rim. `h` is how thick. */
export function patch(s: Site, material: T.Material, wide: number, deep: number, h: number, [x, z]: [number, number] = [0, 0], edge = 1) {
  const R = 26, A = 120, pos: number[] = [], ix: number[] = [], e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6
  for (let j = 0; j <= A; j++) { const a = (j / A) * Math.PI * 2, r = 1 + edge * (0.02 * Math.sin(a * 7 + 1) + 0.015 * Math.sin(a * 17)); let u = (e(Math.cos(a)) * wide * r) / 2, v = (e(Math.sin(a)) * deep * r) / 2, n = 0; while (s.far(x + u, z + v) > RIM && n++ < 90) { u *= 0.985; v *= 0.985 } for (let i = 0; i <= R; i++) { const k = i / R, a = x + u * k, b = z + v * k; pos.push(a, s.y(a, b) + (i === R ? -0.12 : h), b); if (i < R && j < A) { const q = j * (R + 1) + i; ix.push(q, q + R + 1, q + 1, q + 1, q + R + 1, q + R + 2) } } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); material.side = T.DoubleSide
  const m = new T.Mesh(g, material); m.receiveShadow = true; m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; s.g.add(m); return m
}
