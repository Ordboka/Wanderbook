import { expect, test } from 'vitest'
import * as T from 'three'
import { Answers, type Hand } from '@/engine/answers'
import type { Sound } from '@/engine/sound'
import { byColour, tapped, type Tapped, type What } from '@/engine/tapped'
import { World } from '@/engine/world'
import type { LocationInfo } from '@/core/types'

const quiet = new Proxy({}, { get: () => () => {} }) as Sound
const info = { name: 'Test', secrets: {} } as unknown as LocationInfo
const from = (hex: string) => { const n = parseInt(hex.slice(1), 16); return { r: (n >> 16) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 } }

const world = new World(info, { build({ kit, root }) {
  kit.island(root, { r: 12, top: '#8dbb6a' })
  kit.area(root, kit.water(), [[-6, -2], [-2, -2], [-2, 2], [-6, 2]], { y: 0.01 })
  kit.house(root, '#b5452f', 0, 0)
  kit.spruce(root, 3, 0, 2)
  kit.path(root, '#8b8d92', [[-8, 6], [0, 6], [8, 6]], 1)
  kit.person(root, 6, 0, 0)
  const horse = kit.live(root, 0, 0, -5), leg = kit.live(horse)
  kit.box(horse, '#7a4a2c', 0.6, 0.4, 0.3, 0, 0.3); kit.box(leg, '#7a4a2c', 0.1, 0.3, 0.1)
  kit.box(root, '#8d8f94', 0.05, 2, 0.05, 6, 0, 4)
} }, [], quiet)
world.root.updateMatrixWorld(true)
const at = (x: number, z: number) => {
  const ray = new T.Raycaster(new T.Vector3(x, 50, z), new T.Vector3(0, -1, 0))
  return tapped(world, ray.intersectObject(world.root, true)[0])
}

test('the very first tap in a place is right too', () => expect(at(9, 0).what).toBe('grass'))
test('a tap knows what it landed on, also after everything is melted together', () => {
  expect([at(-4, 0), at(0.1, 0.1), at(3, 0.05), at(0, 6), at(9, 0), at(6, 4)].map((t) => t.what)).toEqual(['water', 'house', 'tree', 'street', 'grass', 'thing'])
})
test('somebody who moves is taken as a whole', () => {
  expect(at(6, 0)).toMatchObject({ what: 'person' })
  const horse = at(0, -5)
  expect(horse.what).toBe('mover')
  expect(horse.who!.position.z).toBe(-5)
})
test('snow is snow in pink light too, and pale stone is not', () => {
  expect(byColour(from('#fbfdff'), { ground: true })).toBe('snow')
  expect(byColour(from('#ffd3d8'), { ground: true, winter: true })).toBe('snow')
  expect(byColour(from('#e8e2d6'), { ground: true })).toBe('street')
  expect(byColour(from('#77706c'), { ground: true, steep: true })).toBe('rock')
  expect(byColour(from('#1a4d50'), {})).toBe('tree')
})

const EVERYTHING: Record<What, 1> = { water: 1, tree: 1, grass: 1, snow: 1, rock: 1, earth: 1, street: 1, house: 1, thing: 1, person: 1, bird: 1, cloud: 1, car: 1, train: 1, boat: 1, mover: 1, sky: 1 }
const hand = (more: Partial<Hand> = {}): Hand => ({ sound: quiet, sparks: world.sparks, dark: false, calm: false, camera: new T.PerspectiveCamera().translateY(20), top: () => 0, round: false, ...more })
const spot = (what: What, who?: T.Object3D): Tapped => ({ what, at: new T.Vector3(1, 0, 1), normal: new T.Vector3(0, 1, 0), color: new T.Color('#888'), who })

test('everything answers with a sound, every time, and it is over soon', () => {
  for (const what of Object.keys(EVERYTHING) as What[]) for (const more of [{}, { dark: true }, { calm: true }, { round: true, sparks: undefined }]) {
    let heard = 0
    const answers = new Answers(), sound = new Proxy({}, { get: () => () => void heard++ }) as Sound
    for (let i = 0; i < 12; i++) { const before = heard; answers.give(spot(what), hand({ ...more, sound })); expect(heard, what).toBeGreaterThan(before); answers.update(0.1) }
    answers.root.traverse(({ position: p, scale: s, quaternion: q }) => expect(Number.isFinite(p.x + p.y + p.z + s.x + s.y + s.z + q.x + q.y + q.z + q.w), what).toBe(true))
    for (let t = 0; t < 3.1; t += 0.05) answers.update(0.05)
    expect(answers.root.children, what).toHaveLength(0)
  }
})
test('who jumps is back in place as soon as the picture is drawn', () => {
  const answers = new Answers(), { who } = at(6, 0), y = who!.position.y
  answers.give(spot('person', who), hand())
  answers.update(0.15)
  answers.lift()
  expect(who!.position.y).toBeGreaterThan(y)
  answers.land()
  expect(who!.position.y).toBe(y)
})
