// When a place is complete, everything in it plays at once. This finds the shows that are too big for company.
import { describe, expect, it } from 'vitest'
import * as T from 'three'
import { overview, places } from '@/core/registry'
import type { Sound } from '@/engine/sound'
import { World } from '@/engine/world'

const sound = new Proxy({}, { get: () => () => 0 }) as Sound

describe.each([...places.values()].filter((p) => !overview(p)).map((p) => [p.path, p] as const))('the cast of %s', (_, place) => {
  it('has nobody who covers or empties the island', async () => {
    const children = await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
    const world = new World(place.info, await place.scene(), children, sound), live: T.Mesh[] = [], size = new T.Vector3(), box = new T.Box3()
    const find = (o: T.Object3D, moves: boolean) => { moves ||= !!o.userData.live; if (moves && o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && !(o.material as T.Material).transparent && o.geometry.attributes.position?.count) { o.geometry.computeBoundingBox(); live.push(o) } for (const c of o.children) find(c, moves) }
    find(world.root, false)
    const shown = (o: T.Object3D | null): boolean => !o || (o.visible && shown(o.parent))
    // How much ground everything solid that can move covers, one by one. What is flatter than a doorstep hides nobody.
    const ground = () => { world.root.updateMatrixWorld(true); return live.map((m) => { if (!shown(m)) return 0; box.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld).getSize(size); return size.y < 0.3 ? 0 : size.x * size.z }) }
    const rest = ground(), most = 0.25 * world.kit.land.reach ** 2
    expect(world.cast.length).toBeGreaterThan(2)
    for (const id of world.cast) {
      const { show } = (world.shows.get(id) ?? world.acts.get(id))!
      for (let t = 0.5; t < show.seconds; t++) {
        world.rehearse(show, t)
        const change = Math.max(...ground().map((n, i) => Math.abs(n - rest[i])))
        expect(change, `${id} at ${t}s is too big to play together with the others: give it solo: true`).toBeLessThan(most)
      }
      world.rehearse(show, 0)
    }
    world.dispose()
  }, 30_000)
})
