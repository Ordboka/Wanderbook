// What the celebrations of the county share: an empty stage, hats that come off, and a mouth.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { away } from '@/engine/stagecraft'
import { doll, limb } from '../shared'

/** Trains, cars and clouds go home while the show is on. `free` says what else at the top of the scene is in the way. */
export function hush({ root }: Stagehand, free?: (x: number, z: number) => boolean) {
  const all = new Set<T.Object3D>(), top = root.parent?.children ?? []
  for (const o of top) if (o !== root && o.userData.live && (/^vehicle|car/.test(o.name) || o.position.y > 5 || free?.(o.position.x, o.position.z))) all.add(o)
  all.forEach((o) => away(root, o))
}
/** A woolly hat with a bobble, its rim at the origin. */
export function woolly(kit: Kit, p: T.Object3D, hat: string, bobble: string) { const g = kit.live(p); kit.ball(g, hat, 0.1, 0, 0.005, 0, 0.078); kit.ring(g, bobble, 0.084, 0.017).rotation.x = Math.PI / 2; kit.ball(g, bobble, 0.034, 0, 0.1, 0); return g }
export const HATS: [hat: string, bobble: string][] = [['#e2342e', '#ffd23f'], ['#1f8f6b', '#ffffff'], ['#3f6fd0', '#ffb3c1'], ['#ffd23f', '#e2342e'], ['#a95fd0', '#ffffff'], ['#ff8a3c', '#2f3f8f'], ['#38b2b0', '#e2342e'], ['#f48fb0', '#1f6b57']]
/** Somebody with arms and a mouth that can open. The head is bare. */
export function local(kit: Kit, p: T.Object3D, coat: string, more: Parameters<typeof doll>[3] = {}) {
  const g = doll(kit, p, coat, { trousers: '#33384a', ...more }), arms = [-1, 1].map((s) => limb(kit, g, coat, s)), mouth = kit.live(g, 0, 0.398, 0.083); kit.ball(mouth, '#6b2433', 0.026, 0, 0, 0, 0.026, 0.012)
  return { g, arms, mouth, gape(k: number) { mouth.visible = k > 0.05; mouth.scale.set(Math.max(0.3, k), Math.max(0.05, k), 1) } }
}
