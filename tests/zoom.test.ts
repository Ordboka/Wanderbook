import * as T from 'three'
import { expect, test, vi } from 'vitest'

vi.stubGlobal('matchMedia', () => ({ matches: false }))
vi.stubGlobal('document', { body: { classList: { toggle() {} } } })
const { Stage } = await import('../src/engine/stage')

/** A stage with a camera and a mouse, but no graphics. */
function stage(pitch = 35) {
  const on: Record<string, (e: object) => void> = {}, view = () => ({ yaw: 20, pitch, dist: 34, target: new T.Vector3(1, 0, 2) })
  const signs: Record<string, (e: object) => void> = {}, labels = { addEventListener: (n: string, f: (e: object) => void) => (signs[n] = f) }
  const canvas = { clientWidth: 1000, clientHeight: 700, style: {}, dataset: {}, setPointerCapture() {}, addEventListener: (n: string, f: (e: object) => void) => (on[n] = f), getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 700 }) }
  const s = Object.assign(Object.create(Stage.prototype), { nearer: 1, tip: {}, globe: 0, canvas, labels, waiting: null, on: { compass() {}, covered: () => 0 }, camera: new T.PerspectiveCamera(32, 1000 / 700, 0.5, 260), ray: new T.Raycaster(), goal: view(), eye: view(), home: view(), north: 0, visit: null, dive: null, margin: 0, shift: 0, ring: { style: {} }, astray: { x: 0, y: 0 } })
  const run = (frames: number) => { while (frames--) { s.move(1 / 60); s.camera.updateMatrixWorld() } }
  const wheel = (deltaY: number, x: number, y: number) => on.wheel({ deltaY, clientX: x, clientY: y, preventDefault() {} })
  const ground = (x: number, y: number): T.Vector3 => { s.point(x, y); return s.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()) }
  const screen = (p: T.Vector3) => { const v = p.clone().project(s.camera); return [(v.x + 1) * 500, (1 - v.y) * 350] }
  s.controls(); run(1)
  return { s, on, signs, run, wheel, ground, screen }
}

test.each([-120, 120])('the wheel (%i) keeps the spot under the mouse in place, all the way', (delta) => {
  const { s, run, wheel, ground, screen } = stage(), spot = ground(700, 450)
  for (let i = 0; i < 40; i++) {
    if (i < 4) wheel(delta, 700, 450)
    run(3)
    const [x, y] = screen(spot)
    expect(x).toBeCloseTo(700, 3)
    expect(y).toBeCloseTo(450, 3)
  }
  expect(Math.sign(s.eye.dist - 34)).toBe(Math.sign(delta))
})

test('next to an open list the map is in the middle of what is left, and still zooms around the mouse', () => {
  const { s, run, wheel, ground, screen } = stage()
  s.aside(300); run(400)
  expect(screen(s.eye.target)[0]).toBeCloseTo(650, 1)
  expect(s.eye.dist).toBeGreaterThan(34)
  const spot = ground(800, 450)
  wheel(-120, 800, 450); run(100)
  expect(screen(spot)[0]).toBeCloseTo(800, 1)
  s.aside(0); run(600)
  expect(screen(s.eye.target)[0]).toBeCloseTo(500, 1)
})

test('pinching keeps the spot between the fingers in place', () => {
  const { s, on, run, ground, screen } = stage(), spot = ground(650, 420)
  const finger = (type: string, pointerId: number, clientX: number) => on[type]({ pointerId, clientX, clientY: 420, pointerType: 'touch', buttons: 1 })
  finger('pointerdown', 1, 600); finger('pointerdown', 2, 700)
  for (let i = 1; i <= 50; i++) { finger('pointermove', 1, 600 - i); finger('pointermove', 2, 700 + i); run(1) }
  run(300)
  expect(s.eye.dist).toBeCloseTo(17, 1)
  const [x, y] = screen(spot)
  expect(Math.hypot(x - 650, y - 420)).toBeLessThan(5)
})

test('at the closest zoom the view stops moving', () => {
  const { s, run, wheel } = stage()
  for (let i = 0; i < 30; i++) wheel(-120, 700, 450)
  const before = s.goal.target.clone()
  wheel(-120, 200, 300); run(5)
  expect(s.goal.target.distanceTo(before)).toBe(0)
})

test('zooming at the sky goes to the middle, and the horizon does not carry you off', () => {
  const { s, wheel } = stage(8)
  wheel(-120, 700, 5)
  expect(s.goal.dist).toBeLessThan(34)
  expect(s.goal.target.distanceTo(s.home.target)).toBe(0)
  for (let y = 60; y < 200; y += 10) wheel(-120, 700, y)
  expect(s.goal.target.distanceTo(s.home.target)).toBeLessThanOrEqual(13.001)
})

/** Zoom in somewhere, then watch a show there. `end()` finishes it. */
function watching(focus: number) {
  const it = stage(), { s, wheel, run } = it, view = () => ({ dist: s.goal.dist, at: s.goal.target.toArray() })
  for (let i = 0; i < 5; i++) wheel(-120, 700, 450)
  run(300)
  const before = view()
  let on = true
  s.look((v: T.Vector3) => v.set(-4, 1, 3), focus, () => on)
  run(300)
  return { ...it, view, before, end: () => { on = false; run(300) } }
}

test('after a show the camera goes back to where it was', () => {
  const { view, before, end } = watching(0.2)
  expect(view()).not.toEqual(before)
  end()
  expect(view()).toEqual(before)
})

test('zooming or panning during a show keeps that view afterwards', () => {
  for (const move of ['zoom', 'pan']) {
    const { s, view, before, wheel, end } = watching(0.2)
    move === 'zoom' ? wheel(120, 500, 350) : s.pan(500, 350, 560, 370)
    const mine = view()
    end()
    expect(view()).toEqual(mine)
    expect(mine).not.toEqual(before)
  }
})

test('turning during a show keeps that angle afterwards', () => {
  const { s, on, view, before, end } = watching(0.2)
  const drag = (type: string, clientX: number) => on[type]({ pointerId: 1, clientX, clientY: 300, pointerType: 'mouse', buttons: 1, ctrlKey: true })
  drag('pointerdown', 500); drag('pointermove', 600); drag('pointercancel', 600)
  const { yaw } = s.goal
  expect(yaw).not.toBe(20)
  end()
  expect(s.goal.yaw).toBe(yaw)
  expect(view()).toEqual(before)
})

test('a show that needs room gets it, however close the visitor was', () => {
  const { s, before } = watching(0.8)
  expect(before.dist).toBeLessThan(34 * 0.8)
  expect(s.goal.dist).toBeGreaterThanOrEqual(34 * 0.8)
  expect(s.goal.dist).toBeLessThanOrEqual(34)
})

test.each([[0.12, 35], [0.3, 35], [0.3, 75], [0.6, 20]])('a show (focus %f, pitch %i) is in the middle of what the card leaves free', (focus, pitch) => {
  const { s, run, screen } = stage(pitch), spot = new T.Vector3(-4, 1, 3)
  let card = 0
  s.on.covered = () => card
  s.look((v: T.Vector3) => v.copy(spot), focus, () => true)
  let dist = 0
  for (card of [0, 210, 400]) {
    run(400)
    const [x, y] = screen(spot)
    expect(x).toBeCloseTo(500, 0)
    expect(y).toBeLessThanOrEqual((700 - card) / 2 + 1)
    expect(y).toBeGreaterThan((700 - card) / 2 - 0.04 * 700)
    expect(s.eye.dist).toBeGreaterThanOrEqual(dist - 1e-6) // a bigger card never brings the camera closer
    dist = s.eye.dist
  }
})

test('zooming in during a close-up does not jump out', () => {
  const { s, wheel } = watching(0.15), was = s.goal.dist
  wheel(-120, 500, 350)
  expect(s.goal.dist).toBeLessThanOrEqual(was)
})

/** A house of 4 high, right in front of the camera. */
function withHouse() {
  const it = stage(), house = new T.Mesh(new T.BoxGeometry(6, 4, 6), new T.MeshBasicMaterial()), root = new T.Group().add(house)
  house.position.set(1, 2, 2)
  root.updateMatrixWorld(true)
  it.s.world = { root, sparks: {}, kit: { land: { reach: 20 } } }
  return it
}

test('you can always come close, and zooming goes to a roof, not through it', () => {
  const { s, run, wheel, screen } = withHouse(), roof = new T.Vector3(1, 4, 2)
  run(5)
  const [x, y] = screen(roof)
  for (let i = 0; i < 40; i++) { wheel(-120, x, y); run(3) }
  run(300)
  expect(s.eye.dist).toBeLessThan(7)
  expect(s.camera.position.y).toBeGreaterThan(4.5)
  expect(screen(roof)[0]).toBeCloseTo(x, 0)
  expect(screen(roof)[1]).toBeCloseTo(y, 0)
  for (let i = 0; i < 40; i++) wheel(120, 500, 350)
  expect(s.goal.target.y).toBeCloseTo(0, 2)
})

test('from close by the camera goes over a house, not into it', () => {
  const { s, run } = withHouse()
  s.goal.dist = 3; s.goal.target.set(1, 0, 8); run(300)
  for (let i = 0; i < 60; i++) { s.pan(500, 350, 500, 370); run(3) }
  run(300)
  const { x, y, z } = s.camera.position
  expect(Math.abs(x - 1) < 3 && Math.abs(z - 2) < 3 ? y : 9).toBeGreaterThan(4.4)
})

/** Drag the mouse from one spot to another in ten steps. */
function drag({ on, run }: ReturnType<typeof stage>, from: number[], to: number[], keys = {}) {
  const mouse = (type: string, k: number) => on[type]({ pointerId: 1, clientX: from[0] + (to[0] - from[0]) * k, clientY: from[1] + (to[1] - from[1]) * k, pointerType: 'mouse', buttons: 1, ...keys })
  mouse('pointerdown', 0)
  for (let i = 1; i <= 10; i++) { mouse('pointermove', i / 10); run(1) }
  mouse('pointercancel', 1)
}

test.each([[35, 500, 350], [35, 200, 150], [75, 700, 500], [20, 600, 450]])('at pitch %i the ground at (%i, %i) stays under the mouse', (pitch, x, y) => {
  const it = stage(pitch), spot = it.ground(x, y), { yaw } = it.s.goal
  drag(it, [x, y], [x + 90, y + 60])
  expect(it.screen(spot)[0]).toBeCloseTo(x + 90, 3)
  expect(it.screen(spot)[1]).toBeCloseTo(y + 60, 3)
  it.run(100)
  expect(it.screen(spot)[1]).toBeCloseTo(y + 60, 3) // and it stays there
  expect(it.s.goal.yaw).toBe(yaw)
})

test('a roof that is grabbed stays under the mouse too', () => {
  const it = withHouse(), roof = new T.Vector3(1, 4, 2)
  it.run(5)
  const [x, y] = it.screen(roof)
  drag(it, [x, y], [x - 80, y + 50])
  expect(it.screen(roof)[0]).toBeCloseTo(x - 80, 1)
  expect(it.screen(roof)[1]).toBeCloseTo(y + 50, 1)
})

test.each([{ ctrlKey: true }, { shiftKey: true }, { buttons: 2 }])('with %o a drag turns, and does not move', (keys) => {
  const it = stage()
  drag(it, [500, 350], [600, 400], keys)
  expect(it.s.goal.yaw).toBeLessThan(20)
  expect(it.s.goal.pitch).toBeGreaterThan(35)
  expect(it.s.goal.target.toArray()).toEqual([1, 0, 2])
})

test('dragging the sky never throws you off', () => {
  const it = stage(8)
  drag(it, [500, 5], [500, 300])
  expect(it.s.goal.target.distanceTo(it.s.home.target)).toBeLessThanOrEqual(13.001)
})

test('a globe turns, also without a key', () => {
  const it = stage()
  Object.assign(it.s, { globe: 8, sun: new T.DirectionalLight() })
  drag(it, [500, 350], [600, 350])
  expect(it.s.goal.yaw).toBeLessThan(20)
  expect(it.s.goal.target.toArray()).toEqual([1, 0, 2])
})

/** Two fingers: where each is at `k` from 0 to 1. */
function fingers({ on, run }: ReturnType<typeof stage>, path: (k: number) => number[][]) {
  const touch = (type: string, k: number) => path(k).forEach(([clientX, clientY], pointerId) => on[type]({ pointerId, clientX, clientY, pointerType: 'touch', buttons: 1 }))
  touch('pointerdown', 0)
  for (let i = 1; i <= 30; i++) { touch('pointermove', i / 30); run(1) }
  touch('pointercancel', 1)
  run(300)
}

test('two fingers up or down together tilt, and nothing else', () => {
  const it = stage()
  fingers(it, (k) => [[450, 350 + 90 * k], [550, 350 + 90 * k]])
  expect(it.s.goal.pitch).toBeGreaterThan(45)
  expect(it.s.goal).toMatchObject({ yaw: 20, dist: 34 })
  expect(it.s.goal.target.toArray()).toEqual([1, 0, 2])
})

test('twisting two fingers turns the map along with them', () => {
  const it = stage(75), east = it.ground(600, 350)
  fingers(it, (k) => [0, Math.PI].map((a) => [500 + 100 * Math.cos(a + k), 350 + 100 * Math.sin(a + k)]))
  const [x, y] = it.screen(east), turned = Math.atan2(y - 350, x - 500)
  expect(turned).toBeGreaterThan(0.6) // clockwise, like the fingers: 1 radian, less what it takes to notice
  expect(turned).toBeLessThan(1.05)
  expect(it.s.goal.dist).toBeCloseTo(34, 0)
})

test('a crooked pinch does not turn the map', () => {
  const it = stage()
  fingers(it, (k) => [[450 - 80 * k, 350 - 8 * k], [550 + 80 * k, 350 + 8 * k]])
  expect(it.s.goal.dist).toBeLessThan(20)
  expect(it.s.goal).toMatchObject({ yaw: 20, pitch: 35 })
})

test('two fingers tilt as well when the phone reports one long before the other', () => {
  const it = stage()
  fingers(it, (k) => [[450, 350 + 900 * k], [550, 350 + 900 * k]].map(([x, y]) => [x, Math.min(y, 440)])) // 30 pixels at a time
  expect(it.s.goal.pitch).toBeGreaterThan(45)
  expect(it.s.goal).toMatchObject({ yaw: 20, dist: 34 })
})

test('a twist turns around the fingers, at once', () => {
  const it = stage(60), spot = it.ground(700, 450)
  const touch = (type: string, a: number) => [0, Math.PI].forEach((b, pointerId) => it.on[type]({ pointerId, clientX: 700 + 100 * Math.cos(a + b), clientY: 450 + 100 * Math.sin(a + b), pointerType: 'touch', buttons: 1 }))
  touch('pointerdown', 0)
  for (let i = 1; i <= 30; i++) touch('pointermove', i / 30)
  expect(it.s.eye.yaw).toBeCloseTo(it.s.goal.yaw, 6)
  expect(it.s.goal.yaw).toBeGreaterThan(50)
  const [x, y] = it.screen(spot)
  expect(Math.hypot(x - 700, y - 450)).toBeLessThan(8)
})

/** A tap with a finger, on the map or on a sign. */
function tap(on: Record<string, (e: object) => void>, clientX: number, clientY: number, pointerId = 1) {
  for (const type of ['pointerdown', 'pointerup']) on[type]({ type, pointerId, clientX, clientY, pointerType: 'touch', buttons: 1 })
}

test('a double tap zooms in on that spot, and opens nothing', () => {
  vi.useFakeTimers()
  const { s, on, run, ground, screen } = stage(), spot = ground(700, 450)
  s.tap = vi.fn()
  tap(on, 700, 450); vi.advanceTimersByTime(150); tap(on, 706, 455)
  vi.advanceTimersByTime(1000); run(300)
  expect(s.eye.dist).toBeCloseTo(17, 1)
  expect(Math.hypot(screen(spot)[0] - 700, screen(spot)[1] - 450)).toBeLessThan(10)
  expect(s.tap).not.toHaveBeenCalled()
  vi.useRealTimers()
})

test('one tap, or two far apart, are just taps', () => {
  vi.useFakeTimers()
  const { s, on } = stage()
  s.tap = vi.fn()
  tap(on, 700, 450); vi.advanceTimersByTime(400)
  expect(s.tap).toHaveBeenCalledTimes(1)
  tap(on, 700, 450); vi.advanceTimersByTime(100); tap(on, 300, 200); vi.advanceTimersByTime(400)
  expect(s.tap).toHaveBeenCalledTimes(3)
  expect(s.goal.dist).toBe(34)
  vi.useRealTimers()
})

test('sliding after a double tap zooms, and a tap with two fingers zooms out', () => {
  const { s, on } = stage()
  tap(on, 700, 350)
  on.pointerdown({ pointerId: 1, clientX: 700, clientY: 350, pointerType: 'touch' })
  on.pointermove({ pointerId: 1, clientX: 700, clientY: 450, pointerType: 'touch' })
  on.pointerup({ type: 'pointerup', pointerId: 1, clientX: 700, clientY: 450, pointerType: 'touch' })
  expect(s.eye.dist).toBeCloseTo(17, 3)
  for (const type of ['pointerdown', 'pointerup']) for (const pointerId of [1, 2]) on[type]({ type, pointerId, clientX: 400 + 100 * pointerId, clientY: 350, pointerType: 'touch' })
  expect(s.goal.dist).toBeCloseTo(34, 3)
})

test('a pinch works with a finger on a sign', () => {
  const { s, on, signs } = stage(), at = (pointerId: number, clientX: number) => ({ pointerId, clientX, clientY: 350, pointerType: 'touch' })
  signs.pointerdown(at(1, 450)); on.pointerdown(at(2, 550))
  for (let i = 1; i <= 25; i++) { signs.pointermove(at(1, 450 - 2 * i)); on.pointermove(at(2, 550 + 2 * i)) }
  expect(s.goal.dist).toBeCloseTo(17, 1)
})

test('the arrow keys move the map, and at the rim the ring goes on by itself', () => {
  const { s, run } = stage(), ahead = (seconds: number) => { for (let i = 0; i < seconds * 20; i++) s.push(0, 0.05, false) }
  ahead(0.3); run(300)
  expect(s.spot()).toEqual({ x: 500, y: 350 })
  expect(s.eye.target.distanceTo(new T.Vector3(1, 0, 2))).toBeGreaterThan(3)
  ahead(3)
  expect(s.spot().y).toBeCloseTo(24)
  expect(s.spot().x).toBeCloseTo(500, 0)
  const rim = s.goal.target.clone()
  s.push(0, -0.2, false) // back to the middle first
  expect(s.goal.target.distanceTo(rim)).toBeCloseTo(0)
  s.push(0, -3, false)
  expect(s.spot().y).toBeCloseTo(676, 0) // and across the island to the other rim
})
