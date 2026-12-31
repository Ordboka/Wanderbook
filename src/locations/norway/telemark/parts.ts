// What the stories on the map of Telemark share: arms that really hold things, and small houses with roofs that fit.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import type { Home } from './land'

const DOWN = new T.Vector3(0, -1, 0), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
/** Stretches something that hangs `long` down from its own origin, until it ends at a spot in the space of its parent. */
export function point(o: T.Object3D, to: T.Vector3, long = 1) {
  const d = c.copy(to).sub(o.position), l = Math.max(0.001, d.length())
  o.quaternion.setFromUnitVectors(DOWN, d.divideScalar(l)); o.scale.set(1, l / long, 1)
}
export interface Arm { /** Puts the hand on a spot in the space of the doll. The elbow sticks out by `bend`. */ reach(to: T.Vector3, bend?: number): void; hand: T.Object3D; show(on: boolean): void }
/** An arm with an elbow, for a doll from more-romsdal/parts. `s` is 1 for the side of +x, which is the left arm. */
export function arm(kit: Kit, doll: T.Object3D, coat: string, s: number, skin = '#f0c09a'): Arm {
  const top = kit.live(doll, s * 0.085, 0.325, 0), low = kit.live(doll), hand = kit.live(doll)
  kit.rod(top, coat, [0, 0, 0], [0, -1, 0], 0.031); kit.rod(low, coat, [0, 0, 0], [0, -1, 0], 0.028); kit.ball(hand, skin, 0.034); const joint = kit.live(doll); kit.ball(joint, coat, 0.031)
  return {
    hand, show(on) { for (const o of [top, low, hand, joint]) o.visible = on },
    reach(to, bend = 0.05) { b.copy(top.position).lerp(to, 0.5); b.x += s * bend; b.y -= bend * 0.8; low.position.copy(b); joint.position.copy(b); hand.position.copy(to); point(top, b); point(low, a.copy(to)) },
  }
}

const WALLS = ['#f6f1e6', '#b8433a', '#e6c36a', '#f6f1e6', '#a8402f', '#8a5a36', '#f0e2cf'], WHITE = ['#fbf8f0', '#fbf8f0', '#f3ead6'], ROOFS = ['#b5563c', '#6a5550', '#8a4c3a', '#5f6b78', '#c06a44']
/** An ordinary house, only smaller, so that the walls are not lost under the roof. */
export function home(kit: Kit, p: T.Object3D, { x, z, y, white, i }: Home, size = 0.37) {
  const g = kit.group(p, x, y, z), turn = [0.12, 1.45, -0.2, 0.3, -1.35, 0, 0.22][i % 7]; g.scale.setScalar(size)
  kit.house(g, white ? WHITE[i % 3] : WALLS[(i * 3) % 7], 0, 0, { w: 0.76, d: 0.9, h: 0.62, y: -0.06, turn, pitch: 0.42, roof: ROOFS[(i * 2 + (i >> 2)) % 5], chimney: i % 2 === 0 })
  return g
}
