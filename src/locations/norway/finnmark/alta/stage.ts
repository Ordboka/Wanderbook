import * as T from 'three'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { resting, type Rest } from '../nordkapp/rest'
import type { V2 } from './land'

/** What the files of this place share: the kit, the ground, and a few helpers. */
export function makeStage<K extends string>(world: World3D<K>, height: (x: number, z: number) => number, spots: Record<string, P2>) {
  const { kit, root, every, sparks } = world, naps = new Map<string, Rest[]>()
  return {
    ...world, height, spots,
    /** Who has to go while a show tells about long ago. */
    past: [] as ((on: boolean) => void)[],
    /** While a show waits, its parts stand still as one piece. `nap` names them, and the few that move all the same. */
    nap: (id: string, ...rests: Rest[]) => void naps.set(id, rests),
    secret: ((id, target, show) => world.secret(id as K, target, resting(show, ...(naps.get(id) ?? [])))) as World3D<string>['secret'],
    act: ((id, target, show) => world.act(id, target, resting(show, ...(naps.get(id) ?? [])))) as World3D<string>['act'],
    along: (pts: V2[], closed = false) => new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), closed),
    /** Puts something on a curve, nose first. `boat` for things that face +x. Give `y` for its height. */
    ride(g: T.Object3D, c: T.Curve<T.Vector3>, k: number, y: number | ((x: number, z: number) => number), boat = false, back = false) {
      const v = c.getPointAt(k), d = c.getTangentAt(k), s = back ? -1 : 1
      g.position.set(v.x, typeof y === 'number' ? y : y(v.x, v.z), v.z)
      g.rotation.y = boat ? -Math.atan2(s * d.z, s * d.x) : Math.atan2(s * d.x, s * d.z)
    },
    splash: (x: number, z: number, n = 14, y = 0.05) => sparks.burst([x, y, z], { n, colors: ['#ffffff', '#c9eef2', '#7fd0dc'], up: 1.3, speed: 0.7, size: 0.04 }),
    show: (o: T.Object3D, k: number) => { o.visible = k > 0.01; o.scale.setScalar(Math.max(0.001, k)) },
    smoke(x: number, y: number, z: number, n = 3, size = 1, color = '#f1f1ee') {
      const puffs = Array.from({ length: n }, () => { const g = kit.live(root); kit.ball(g, color, 0.07); return g })
      every((t) => puffs.forEach((p, i) => { const k = (t * 0.16 + i / n) % 1; p.position.set(x + k * 0.35 * size, y + k * 0.8 * size, z); p.scale.setScalar(Math.max(0.001, size * (0.5 + 1.3 * k) * (1 - k) * 1.6)) }))
    },
  }
}
export type Stage = ReturnType<typeof makeStage<string>>
