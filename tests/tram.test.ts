// Oslo's show flies a tram across a crowded city. It must not go through anything.
import { expect, it } from 'vitest'
import * as T from 'three'
import { places } from '@/core/registry'
import type { Sound } from '@/engine/sound'
import { World } from '@/engine/world'
import { spell } from '@/engine/letters'
import { route, scribble } from '@/locations/norway/oslo/finale'

it('the tram in Oslo stays clear of every building', async () => {
  const place = places.get('norway/oslo')!, children = await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
  const world = new World(place.info, await place.scene(), children, new Proxy({}, { get: () => () => 0 }) as Sound)
  world.root.updateMatrixWorld(true)
  const { way } = route({ doors: world.doors, target: (id) => world.acts.get(id)!.target })
  // The sky as it is on a wide screen, and on a phone.
  const flights = [28, 12].map((half) => {
    const name = spell('OSLO', { reach: world.kit.land.reach, facing: () => 0.47, sky: (x, y) => new T.Vector3(-0.8 + 0.89 * half * x, world.kit.land.reach * (0.4 + 0.45 * y), -1.8 - 0.45 * half * x) }).lay(0.5, 0.42), { line, long, wet } = scribble(name, way)
    return { at: (k: number) => line.getPointAt((k * (wet - 1)) / long), to: (k: number) => line.getTangentAt((k * (wet - 1)) / long) } // from there on it is supposed to hit the water
  })
  flights.push({ at: (k) => way.getPointAt(k), to: (k) => way.getTangentAt(k) })
  const ray = new T.Raycaster(), up = new T.Vector3(0, 1, 0), across = new T.Vector3(), hits: string[] = [], shown = (o: T.Object3D | null): boolean => !o || (o.visible && shown(o.parent))
  // Everything that reaches up to the tram, as one pile of triangles. The rest cannot be in its way.
  const tall: number[] = [], [A, B, C] = [0, 1, 2].map(() => new T.Vector3())
  // How low it flies over every square of the map, and the squares next to it.
  const low = new Map<string, number>(), key = (x: number, z: number) => `${x},${z}`
  for (const { at } of flights) for (let i = 0; i <= 600; i++) {
    const p = at(i / 600)
    for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) { const k = key(Math.floor(p.x) + x, Math.floor(p.z) + z); low.set(k, Math.min(low.get(k) ?? Infinity, p.y - 0.2)) }
  }
  const matters = (x0: number, x1: number, z0: number, z1: number, top: number) => { for (let x = Math.floor(x0); x <= x1; x++) for (let z = Math.floor(z0); z <= z1; z++) if (top > (low.get(key(x, z)) ?? Infinity)) return true; return false }
  world.root.traverse((o) => {
    if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || !shown(o) || o.getWorldScale(A).x < 0.02) return
    const { position } = o.geometry.attributes, index = o.geometry.index, n = index?.count ?? position?.count ?? 0
    for (let i = 0; i < n; i += 3) {
      [A, B, C].forEach((v, k) => v.fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(o.matrixWorld))
      if (matters(Math.min(A.x, B.x, C.x), Math.max(A.x, B.x, C.x), Math.min(A.z, B.z, C.z), Math.max(A.z, B.z, C.z), Math.max(A.y, B.y, C.y))) tall.push(...A, ...B, ...C)
    }
  })
  expect(tall.length).toBeGreaterThan(100)
  const things = [new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tall, 3)), new T.MeshBasicMaterial({ side: T.DoubleSide }))]
  for (const { at, to } of flights) for (let i = 0; i <= 400; i++) {
    const p = at(i / 400), d = to(i / 400)
    across.crossVectors(d, up).normalize()
    // Three rays from above its roof to below its wheels: anything they meet is in the way.
    for (const s of [-0.46, 0, 0.46]) {
      ray.set(p.clone().addScaledVector(across, s).add(new T.Vector3(0, 1.4, 0)), new T.Vector3(0, -1, 0))
      ray.far = 1.5
      const hit = ray.intersectObjects(things, false)[0]
      if (hit) hits.push(`${(i / 400).toFixed(3)} at ${hit.point.toArray().map((v) => v.toFixed(1))}`)
    }
  }
  world.dispose()
  expect(hits).toEqual([])
}, 30_000)
