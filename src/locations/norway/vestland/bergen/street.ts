import * as T from 'three'
import type { World3D } from '@/engine/world'
import type { harbour } from './harbour'

type Person = ReturnType<World3D['kit']['person']>
type Port = ReturnType<typeof harbour>
const turn = (a: number, b: number, dt: number) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, dt * 8)

export function promenade(world: World3D, port: Port, quay: T.Group, people: Person[], ground: (x: number, z: number) => number) {
  const { kit } = world
  const { city } = port
  const cast = city.people.map(p => {
    const actor = people[p.id]
    actor.g.name = p.name
    const roll = kit.live(actor.armR, 0, -0.155, 0.04)
    kit.ball(roll, '#df913a', 0.089, 0, 0, 0, 0.064, 0.08)
    kit.ring(roll, '#8d4d22', 0.05, 0.011, 0, 0.05, 0).rotation.x = Math.PI / 2
    const parcel = kit.live(actor.armR, 0, -0.265, 0)
    kit.box(parcel, '#e2b579', 0.18, 0.19, 0.1)
    kit.ring(parcel, '#734b32', 0.065, 0.009, 0, 0.1, 0)
    if (p.job === 'student' || p.job === 'visitor')
      kit.box(actor.g, p.job === 'student' ? '#68422a' : '#478481', 0.16, 0.17, 0.1, 0, 0.23, -0.12)
    if (p.job === 'fisher') kit.box(actor.g, '#1b5267', 0.16, 0.19, 0.03, 0, 0.2, 0.095)
    if (p.job === 'visitor') {
      kit.box(actor.g, '#282432', 0.17, 0.1, 0.07, 0, 0.27, 0.12)
      kit.ball(actor.g, '#8db2bc', 0.04, 0, 0.27, 0.17)
    }
    return { actor, roll, parcel, p }
  })

  // Liv's dog follows her actual route, including the trip home at night.
  const dog = kit.live(quay, -1.7, 0.34, 1.6)
  dog.name = 'Wharf dog'
  const coat = '#be642d'
  kit.ball(dog, coat, 0.09, 0, 0.14, 0, 0.09, 0.17)
  kit.ball(dog, '#fff0d2', 0.078, 0, 0.17, 0.105)
  kit.ball(dog, coat, 0.095, 0, 0.255, 0.13)
  kit.ball(dog, '#fff0d2', 0.058, 0, 0.23, 0.21)
  kit.ball(dog, '#282127', 0.025, 0, 0.25, 0.26)
  for (const side of [-1, 1]) {
    kit.cone(dog, coat, 0.048, 0.1, side * 0.06, 0.31, 0.11)
    kit.ball(dog, '#241923', 0.013, side * 0.045, 0.28, 0.21)
  }
  const paws = [-1, 1].flatMap(x => [-1, 1].map(z => {
    const leg = kit.live(dog, x * 0.05, 0.13, z * 0.09)
    kit.rod(leg, '#fff0d2', [0, 0, 0], [0, -0.12, 0], 0.027)
    return leg
  }))
  const tail = kit.live(dog, 0, 0.16, -0.12)
  kit.rod(tail, coat, [0, 0, 0], [0, 0.14, -0.085], 0.033)
  kit.ball(tail, '#fff0d2', 0.038, 0, 0.14, -0.085)
  const trail: T.Vector2[] = []
  dog.position.set(city.people[0].x, 0.36, city.people[0].z + 0.35)
  let last = 0, feet = 0
  world.every(() => {
    const dt = Math.min(0.1, city.time - last)
    last = city.time
    for (const { p, actor, roll, parcel } of cast) {
      const g = actor.g
      g.visible = !p.inside
      if (p.inside) continue
      const z = p.z
      const y = p.x < 4.45 ? 0.36 : ground(p.x, z)
      const onSteps = p.x > 9.07 && p.x < 10.21 && z < 2.72
      g.position.set(p.x, y + (onSteps ? 0.08 : 0) + (p.moving ? 0.025 * Math.abs(Math.sin(p.stride)) : 0), z)
      g.rotation.y = turn(g.rotation.y, p.facing, dt)
      actor.walk(p.stride, p.moving ? 0.7 : 0)
      actor.head.rotation.y = p.moving ? 0.4 * Math.sin(p.facing - g.rotation.y) : 0.3 * Math.sin(city.time * 1.4 + p.id)
      actor.armL.rotation.z = p.talking >= 0 ? -1.3 - 0.35 * Math.sin(city.time * 6 + p.id) : 0
      actor.head.rotation.x = p.talking >= 0 ? 0.21 * Math.sin(city.time * 5 + p.id) : 0
      roll.visible = p.meal === 'bakery'
      parcel.visible = p.meal === 'market'
      if (roll.visible) {
        roll.scale.setScalar(Math.ceil(p.eating * 0.6) / 3)
        actor.armR.rotation.x = -1.45 - (p.moving ? 0 : 1.13 * Math.max(0, Math.sin(p.eating * 3.77)))
      }
      if (parcel.visible) actor.armR.rotation.x *= 0.22
    }
    const owner = city.people[0]
    // Follow Liv's footprints so the dog cannot cut diagonally through a stall.
    const newest = trail[trail.length - 1]
    if (!newest || Math.hypot(owner.x - newest.x, owner.z - newest.y) > 0.085)
      trail.push(new T.Vector2(owner.x, owner.z))
    const dx = trail[0].x - dog.position.x, dz = trail[0].y - dog.position.z
    const distance = Math.hypot(dx, dz)
    const speed = trail.length > 4 ? Math.min(distance, dt * 1.6) : 0
    if (speed >= distance && trail.length > 4) trail.shift()
    if (speed) {
      dog.rotation.y = turn(dog.rotation.y, Math.atan2(dx, dz), dt)
      dog.position.x += dx * speed / distance
      dog.position.z += dz * speed / distance
      feet += speed * 18
    }
    dog.visible = !owner.inside
    dog.position.y = (dog.position.x < 4.45 ? 0.36 : ground(dog.position.x, dog.position.z)) + 0.035 * Math.abs(Math.sin(feet))
    paws.forEach((leg, i) => leg.rotation.x = speed ? Math.sin(feet) * (i === 1 || i === 2 ? 0.8 : -0.8) : 0)
    tail.rotation.z = 0.8 * Math.sin(city.time * (owner.talking >= 0 ? 22 : 12))
  })
}
