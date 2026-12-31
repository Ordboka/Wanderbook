import { describe, expect, it } from 'vitest'
import * as T from 'three'
import { places } from '@/core/registry'
import { Awake } from '@/engine/awake'
import { makeKit } from '@/engine/kit'

const models = [...places.values()].filter((p) => p.landmark && (p.info.kind === 'city' || p.info.kind === 'area'))
const setUp = async (place: (typeof models)[number]) => {
  const kit = makeKit(), root = new T.Group(), door = kit.live(root, 3, 0.5, -2)
  door.userData.door = place.path
  ;(await place.landmark!())(kit, door)
  const awake = new Awake(kit, door, 30), pass = (night: number, s = 4) => { for (let t = 0; t < s; t += 0.05) awake.update(night, t, 0.05) }
  const seen = () => { const out: T.Mesh[] = []; root.traverseVisible((o) => { if (o instanceof T.Mesh) out.push(o) }); return out }
  return { root, door, awake, pass, seen, cloth: () => seen().find((m) => m.geometry instanceof T.PlaneGeometry && m.parent?.parent !== door && m.userData.keep), light: () => Math.max(0, ...seen().map((m) => (m.material as T.MeshStandardMaterial).userData.strength ? (m.material as T.MeshStandardMaterial).emissiveIntensity : 0)) }
}

describe('a finished place on the map', () => {
  it.each(models.map((p) => [p.path, p] as const))('%s wakes up', async (path, place) => {
    const { root, door, awake, pass, seen, cloth, light } = await setUp(place)
    pass(1)
    expect(light(), 'dark until it is finished').toBe(0)
    const before = seen().length
    awake.set(true)
    pass(0)
    const flag = cloth()!, at = flag.getWorldPosition(new T.Vector3()).sub(door.position)
    expect(flag, 'a flag by day').toBeDefined()
    expect(Math.hypot(at.x, at.z), 'next to the model').toBeLessThan(1.2)
    expect(at.y).toBeGreaterThan(0.5)
    expect(at.y).toBeLessThan(1.7)
    let o: T.Object3D | null = flag; while (o && !o.userData.door) o = o.parent
    expect(o?.userData.door, 'tapping the flag goes there too').toBe(path)
    pass(1)
    expect(cloth(), 'no flag at night').toBeUndefined()
    expect(light(), 'light at night').toBeGreaterThan(0)
    awake.set(false)
    pass(1)
    expect(light(), 'starting again').toBe(0)
    expect(seen().length).toBe(before)
    expect(root.children.length).toBe(2)
  })
})
