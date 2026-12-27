import * as T from 'three'
import type { Show } from '@/engine/world'

/** Something with moving parts, followed by the parts that also move while nothing plays. */
export type Rest = [whole: T.Object3D, ...restless: T.Object3D[]]

/**
 * Nine reindeer waiting on a beach have fifty legs, and each costs a draw, also when they stand still. So while a show
 * waits, one melted copy of its resting pose stands in for all the parts. The parts take over when it starts.
 */
export function resting<S extends Omit<Show, 'when' | 'otherwise'>>(show: S, ...rests: Rest[]): S {
  const parts: T.Object3D[] = [], drawn = (o: T.Object3D) => o instanceof T.Mesh || o instanceof T.Sprite
  let copied = false, awake: boolean | undefined
  /** Copies what moves on its own (`free`) in the pose it has now. The still parts around it are melted anyway. */
  const copy = (from: T.Object3D, to: T.Object3D, restless: T.Object3D[], free: boolean) => {
    for (const o of from.children) {
      if (!o.visible || o === to || restless.includes(o) || Math.abs(o.scale.x) < 0.01) continue
      const on = free || !!o.userData.live, c = on && drawn(o) ? o.clone(false) : new T.Group()
      c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale)
      c.userData = { keep: o.userData.keep }
      to.add(c)
      copy(o, c, restless, on)
    }
  }
  /** The parts themselves, as they are drawn after melting. */
  const collect = (from: T.Object3D, stop: T.Object3D[], free: boolean) => {
    for (const o of from.children) if (!stop.includes(o)) { const on = free || !!o.userData.live; if (on && drawn(o)) parts.push(o); collect(o, stop, on) }
  }
  const copies: T.Object3D[] = []
  const wake = (on: boolean) => {
    if (on === awake) return
    if (awake === undefined) rests.forEach(([whole, ...restless], i) => collect(whole, [...restless, copies[i]], false))
    awake = on
    // Layers, not `visible`: that one belongs to the show.
    for (const p of parts) p.layers.mask = on ? 1 : 0
    for (const c of copies) c.visible = !on
  }
  return {
    ...show,
    play(t, dt) {
      show.play(t, dt)
      if (copied) return wake(t > 0)
      copied = true
      for (const [whole, ...restless] of rests) { const c = new T.Group(); c.userData.live = true; copy(whole, c, restless, false); whole.add(c); copies.push(c) }
    },
    idle(t, dt) { wake(false); show.idle?.(t, dt) },
  }
}
/** For what never moves a limb: its parts, but for the restless ones, are melted into one. */
export const stiff = <G extends T.Object3D>(g: G, ...restless: T.Object3D[]) => { g.traverse((o) => { if (o !== g && !restless.includes(o)) o.userData.live = false }); return g }
