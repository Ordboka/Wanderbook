import * as T from 'three'
import { describe, expect, test, vi } from 'vitest'
import { places } from '@/core/registry'
import type { Sound } from '@/engine/sound'
import { World } from '@/engine/world'

vi.stubGlobal('matchMedia', () => ({ matches: false }))
const { Stage } = await import('../src/engine/stage')
const silence = new Proxy({}, { get: () => () => 0 }) as Sound

/** A stage without graphics, with a log on the ground that jumps, and a wall around it on the sides given. */
function stage(walls: [x: number, z: number][], pitch = 10) {
  const world = new World({ name: '', kind: 'area', tagline: '', secrets: { log: {} as never } }, {
    build({ kit, root, secret }) {
      for (const [x, z] of walls) kit.box(root, '#ffffff', x ? 0.2 : 4, 2, z ? 0.2 : 4, x, 0, z)
      const log = kit.live(root)
      kit.box(log, '#ffffff', 0.4, 0.3, 0.4)
      secret('log', log, { seconds: 4, focus: 0.3, look: [0, 0.2, 0], play: (t) => void (log.position.y = Math.sin((t / 4) * Math.PI) * 0.2) })
    },
  }, [], silence)
  const view = () => ({ yaw: 0, pitch, dist: 34, target: new T.Vector3() })
  const s = Object.assign(Object.create(Stage.prototype), { nearer: 1, world, canvas: { clientWidth: 1000, clientHeight: 700 }, on: { compass() {}, covered: () => 0, secret() {} }, camera: new T.PerspectiveCamera(32, 1000 / 700, 0.5, 260), goal: view(), eye: view(), home: { ...view(), pitch: 35 }, north: 0, visit: null, dive: null, margin: 0, shift: 0 })
  const run = (seconds: number) => { for (let i = 0; i < seconds * 60; i++) { world.update(1 / 60); s.move(1 / 60) } }
  return { s, world, run }
}

vi.stubGlobal('document', { body: { classList: { toggle() {} } } })
describe('something in the way of a show', () => {
  test('the camera looks over it, and goes back afterwards', () => {
    const { s, run } = stage([[0, 1.5]])
    s.play('log'); run(2)
    expect(s.eye.pitch > 40 || Math.abs(s.eye.yaw) > 30).toBe(true)
    run(5)
    expect(s.goal).toMatchObject({ yaw: 0, pitch: 10, dist: 34 })
  })
  test('it goes around what is too high to look over', () => {
    const { s, run } = stage([[0, 0.4], [0.4, 0]])
    s.play('log'); run(2)
    expect(Math.abs(s.goal.yaw)).toBeGreaterThan(30)
  })
  test('with a clear view the camera does not turn', () => {
    const { s, run } = stage([[0, -1.5]], 30)
    s.play('log'); run(2)
    expect(s.goal).toMatchObject({ yaw: 0, pitch: 30 })
  })
})

test('the log boat on Bygdøy can be seen from every side, however low the camera was', async () => {
  vi.stubGlobal('document', undefined) // signs are drawn on a canvas, if there is one
  const place = places.get('norway/oslo/bygdoy')!, world = new World(place.info, await place.scene(), [], silence), { s } = stage([])
  s.world = world
  world.root.updateMatrixWorld(true)
  Object.assign(s.home, { yaw: 62, pitch: 40, dist: 42 })
  for (let yaw = 0; yaw < 360; yaw += 45) {
    const { show, target } = world.shows.get('logboat')!
    Object.assign(s.goal, { yaw, pitch: 8 })
    s.visit = { spot: (v: T.Vector3) => target.localToWorld(v.set(0, 0.6, 0.1)), closer: show.focus }
    expect(s.clear({ show, target, t: 0 }).seen, `from ${yaw}`).toBeGreaterThan(0.75)
  }
  world.dispose()
})
