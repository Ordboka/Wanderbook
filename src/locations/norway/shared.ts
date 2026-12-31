// Things that more than one Norwegian place needs. Every country can have a file like this.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** About 0.5 tall, faces +x. trot(k) moves the legs. */
export function reindeer(kit: Kit, parent: T.Object3D, x = 0, y = 0, z = 0, { coat = '#8a6549', size = 1, nose = '#3b2a26' } = {}) {
  const g = kit.live(parent, x, y, z), pale = '#e6d9c6', horn = '#c9a57c'
  g.scale.setScalar(size)
  kit.ball(g, coat, 0.17, 0, 0.29, 0, 0.1, 0.09)
  kit.ball(g, pale, 0.07, -0.13, 0.31, 0, 0.07)
  kit.rod(g, pale, [0.12, 0.32, 0], [0.2, 0.44, 0], 0.045)
  const head = kit.live(g, 0.21, 0.46, 0)
  kit.ball(head, coat, 0.075, 0.03, 0, 0, 0.05, 0.045)
  kit.ball(head, nose, 0.022, 0.105, -0.005, 0)
  for (const s of [-1, 1]) {
    kit.ball(head, '#1f1a22', 0.01, 0.045, 0.022, s * 0.04)
    kit.tube(head, horn, [[-0.01, 0.03, s * 0.02], [-0.07, 0.13, s * 0.07], [-0.03, 0.23, s * 0.1]], 0.01)
    kit.rod(head, horn, [-0.06, 0.12, s * 0.065], [0.03, 0.18, s * 0.07], 0.008)
  }
  const legs = [[-0.11, -1], [-0.11, 1], [0.1, -1], [0.1, 1]].map(([u, s]) => {
    const l = kit.live(g, u, 0.24, s * 0.05)
    kit.box(l, coat, 0.035, 0.24, 0.035, 0, -0.24, 0)
    kit.box(l, '#2e2226', 0.045, 0.035, 0.045, 0.005, -0.24, 0)
    return l
  })
  return Object.assign(g, { head, trot(k: number, amount = 0.6) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)) } })
}

/** A fire that flickers. Give it a size with grow(k, t): 0 is out, 1 is burning. */
export function fire(kit: Kit, parent: T.Object3D, x = 0, y = 0, z = 0, size = 1, glow = 0.75) {
  const g = kit.live(parent, x, y, z), tongues = [['#ff7a2a', 0.2, 0.62], ['#ffb43a', 0.14, 0.5], ['#fff0b0', 0.07, 0.3]].map(([c, r, h], i) => { const l = kit.live(g, 0, 0, i * 0.03); kit.cone(l, kit.lit(c as string), r as number, h as number, 0, 0, 0, 7); return l })
  kit.halo(g, '#ff9a3c', 2.6, 0, 0.3, 0, { always: true, strength: glow })
  return Object.assign(g, {
    grow(k: number, t: number) {
      g.visible = k > 0.01
      g.scale.setScalar(Math.max(0.01, k * size))
      tongues.forEach((l, i) => { l.scale.y = 1 + 0.22 * Math.sin(t * (13 + i * 5) + x * 3 + i); l.rotation.set(0.12 * Math.sin(t * 9 + i * 2 + z), 0, 0.12 * Math.sin(t * 11 + i + x)) })
    },
  })
}
