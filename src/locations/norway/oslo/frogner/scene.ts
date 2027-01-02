import { curved, onRails } from '@/engine/lane'
import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'
import { RIM, around } from './around'
import { majorstuen } from './majorstuen'
import { OVAL, TOWN, out, rim } from './oval'
import { visma } from './visma'

// Gustav Vigeland's axis runs from the gate (south-east) to the Wheel of Life (north-west), bearing 303.5 degrees.
// Here it lies along z, with the gate nearest the camera, so north points 56.5 degrees clockwise from -z.
const NORTH = 56.5, WIDE = 70
const flat = map({ center: [59.9269, 10.70121], perKm: 38, near: 0.2, far: 0.6 }) // the fountain
/** A real spot on the turned island. The streets outside the park are squeezed once more. */
const at = (lat: number, lon: number): [x: number, z: number] => {
  const [e, s] = flat(lat, lon), d = Math.hypot(e, s), k = d > 13.3 ? (13.3 + (d - 13.3) * 0.22) / d : 1, a = NORTH * Math.PI / 180
  return [k * (e * Math.cos(a) - s * Math.sin(a)), k * (e * Math.sin(a) + s * Math.cos(a)) + FOUNTAIN]
}
/** Where things stand on the axis. */
const FOUNTAIN = -3.6, BRIDGE = 2.6, MONOLITH = -9.47, WHEEL = -14, GATE = 9.15
/** Shows were framed on a smaller island: the same closeness. */
const close = (focus: number) => (focus * 29) / WIDE

export default defineScene(place, {
  north: NORTH,
  view: { yaw: 14, pitch: 34, distance: WIDE, target: [4.4, 0, 3.4], portrait: { yaw: 14, pitch: 42, distance: 75, target: [4.4, 1.6, 3] } },
  build(world) {
    const { kit, root, sound, sparks, secret, act, every, waters } = world
    const R = 16, granite = '#d9d3c7', pale = '#e9e4d9', bronze = '#6b7f6a', gravel = '#e8dcc0', street = '#c4c0ba'
    kit.island(root, { x: OVAL.x, z: OVAL.z, r: RIM, squeeze: OVAL.wide / OVAL.long, turn: OVAL.turn, top: '#b7bca7' })
    { const g = kit.group(root, OVAL.x, 0, OVAL.z); g.scale.x = OVAL.wide / OVAL.long; g.rotation.y = OVAL.turn; kit.disk(g, '#93c06c', OVAL.long, 0.006, 0, 0, 0, OVAL.long, 72) }
    // The axis: gate, bridge, fountain, stairs, monolith, Wheel of Life.
    kit.path(root, gravel, [[0, 9.9], [0, 5], [0, -4], [0, WHEEL]], 1.5, { y: 0.03 })
    for (const s of [-1, 1]) kit.path(root, gravel, [[s * 0.5, 0.4], [s * 2.8, -0.1], [s * 4.5, -1.6], [s * 4.7, -5.4], [s * 3.4, -7.6], [s * 3.4, -11.4], [0, WHEEL + 0.6]], 0.45, { y: 0.028 })
    // Frognerdammen lies across the axis: the upper pond to the right (north-east), the lower one to the left, and the brook in and out.
    const wet = kit.water('#3d8aa6', '#a8dbe2')
    kit.area(root, wet, [[-7.2, -0.2], [-5, 0.5], [-3, 1.3], [-1.2, 1.7], [0.7, 1.8], [3, 1.4], [5.2, 1.1], [7.2, 0.7], [8.7, 0.6], [8.7, 1.6], [7.4, 2.5], [5.8, 3], [4.2, 3.7], [2.4, 3.9], [0.7, 3.7], [-1.2, 3.4], [-3, 2.8], [-5, 1.9], [-7.2, 0.7]], { y: 0.02, h: 0.05 })
    const brooks = [out([[-7, 0.25], at(59.92391, 10.69872), at(59.92355, 10.69789), at(59.92274, 10.69621), [-15.2, -3.8]]), out([[8.5, 1.1], [9.8, 1.35], [11.5, 0.75], [13.3, -0.5], [14.4, -2.4], [14.8, -4.6], [15.2, -8.2]])]
    kit.path(root, wet, brooks[0], 0.42, { y: 0.05 })
    kit.path(root, wet, brooks[1], 0.36, { y: 0.05 })

    // ---------- the streets around the park ----------
    const kirkeveien: [number, number][] = [[-6.9, 8.1], [-3, 9.7], [0, 10.15], [4.5, 10.6], [8.4, 10.4], [11.2, 9.1], [13.7, 7.8]]
    /** Olav Kyrres plass, where Bygdøy allé and Halvdan Svartes gate meet before the brook. */
    const KYRRE: [number, number] = [-15.6, -1.5]
    const tracks = kit.path(root, street, kirkeveien, 0.85, { y: 0.032 }).curve
    const halvdan: [number, number][] = [[-6.9, 8.1], [-9.1, 4.7], at(59.9234, 10.7004), at(59.9225, 10.6971), KYRRE]
    const middelthun = out([[10.7, 9.4], [10.8, 6.4], [10.6, 3.3], [11.3, 1.2], [12.4, -1], [13.2, -3.2], [13.7, -6.6]])
    kit.path(root, street, halvdan, 0.55, { y: 0.03 }) // Halvdan Svartes gate
    kit.disk(root, street, 0.55, 0.031, -6.95, 0, 8.05) // Frogner plass
    kit.path(root, street, middelthun, 0.55, { y: 0.045 }) // Middelthuns gate, which crosses the brook
    { const g = kit.group(root, 11.47, 0, 0.8); g.rotation.y = 2.67; kit.box(g, street, 0.72, 0.056, 0.62); for (const e of [-1, 1]) kit.box(g, granite, 0.07, 0.2, 0.7, e * 0.39) }
    const south = out([[-2.7, 9.75], [-4.2, 12.2], [-5.2, 14.9]]), west: [number, number][] = [[-6.95, 8.3], [-7.25, 10], [-7.05, 12.1], [-7.65, 13.6]], alley = out([KYRRE, [-15.1, 0.5], at(59.9192, 10.6990), at(59.9187, 10.7035), at(59.9180, 10.7062), [-8.7, 11.8], [-7.7, 13.8]])
    kit.path(root, street, south, 0.5, { y: 0.03 }) // Gyldenløves gate
    kit.path(root, street, west, 0.42, { y: 0.029 }) // Frognerveien, which meets the avenue at Solli plass
    kit.disk(root, street, 0.5, 0.036, KYRRE[0], 0, KYRRE[1]) // Olav Kyrres plass
    kit.path(root, '#cfc8bb', alley, 0.66, { y: 0.034 }) // Bygdøy allé
    const suhm = out([[20.1, 6.95], [20.4, 9.5], [20.2, 13], [19.2, 17]])
    kit.path(root, street, suhm, 0.45, { y: 0.031 }) // and the ones behind Bogstadveien
    around(world, [middelthun, south, suhm, alley], KYRRE, brooks)
    // Cars go up one side of the street and come back on the other. Norwegians keep right.
    const lap = (line: [number, number][]) => {
      const lane = (pts: [number, number][]) => pts.map(([x, z], i) => { const [a, b] = pts[Math.max(0, i - 1)], [u, v] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(u - a, v - b); return new T.Vector3(x - 0.14 * (v - b) / l, 0.05, z + 0.14 * (u - a) / l) })
      return new T.CatmullRomCurve3([...lane(line), ...lane([...line].reverse())], true)
    }
    const traffic = ([[[[-7.9, 6.6] as [number, number], ...halvdan.slice(1)], '#e9b23b', 0], [middelthun.slice(1), '#c8372d', 0], [middelthun.slice(1), '#f4f4f0', 0.42]] as const).map(([line, color, from]) => { const c = kit.car(root, color); c.scale.setScalar(0.85); return { c, from, way: lap([...line]) } })
    every((t) => traffic.forEach(({ c, from, way }) => { const k = (t / 44 + from) % 1, d = way.getTangentAt(k); way.getPointAt(k, c.position); c.rotation.y = Math.atan2(-d.z, d.x) }))
    // South of the park the town begins: stone from wall to wall.
    kit.area(root, '#d9d3c6', [[-7.1, 8.5], [-3, 10.1], [0, 10.55], [4.5, 11], [8.4, 10.8], [11.4, 9.5], [13.7, 8.1], [16.5, 7.9], [19.6, 7.4], ...TOWN, [-7.3, 11]], { h: 0.024, soft: false })
    kit.path(root, street, [[-4.9, 14.6], [-1, 16.1], [4, 16.25], [7.6, 14.9], [10, 13.1], [10.9, 11.2], [11.2, 9.4]], 0.5, { y: 0.031 }) // the back streets of the apartment houses
    // The blue tram has a stop right outside the gate.
    const tram = kit.live(root), rail = new T.Vector3()
    for (const s of [-1, 1] as const) vehicles.railcar(kit, tram, 'oslotram', { len: 0.98, h: 0.32, w: 0.36, y: 0.07, x: s * 0.52, nose: s, to: ['12 Majorstuen', '12 Kjelsås'] })
    kit.box(tram, '#2b2f3a', 0.1, 0.26, 0.3, 0, 0.1, 0)
    every((t) => {
      // To the right end, a pause, and back again. It has a cab at both ends.
      const c = (t / 46) % 1, u = c < 0.42 ? ramp(c, 0, 0.42) : c < 0.5 ? 1 : c < 0.92 ? 1 - ramp(c, 0.5, 0.92) : 0, k = 0.06 + 0.88 * u, d = tracks.getTangentAt(k)
      tracks.getPointAt(k, rail); tram.position.set(rail.x, 0.035, rail.z); tram.rotation.y = Math.atan2(-d.z, d.x)
    })
    { // Tram 12 comes from the square at Majorstuen, runs along the park, and goes on down Frognerveien.
      const line = new T.CatmullRomCurve3(([[18.9, 7.18], [16.9, 7.46], [15.35, 7.68], ...kirkeveien.toReversed(), [-7.18, 8.9], [-7.25, 10], [-7.05, 12.1], [-7.65, 13.6], [-8.5, 15.2]] as const).map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
      for (const s of [-0.12, 0.12]) kit.path(root, '#8d8f8c', Array.from({ length: 121 }, (_, i): [number, number] => { const v = line.getPointAt(i / 120), d = line.getTangentAt(i / 120); return [v.x - d.z * s, v.z + d.x * s] }), 0.03, { y: 0.046 })
      waters('tram-oslo', { lane: onRails([[curved(line, 0.05)]], [[17.9, 7.32, 'Majorstuen']]), size: 1.55, far: 2, across: true })
    }
    for (const x of [-0.55, 0, 0.55]) for (const s of [-1, 1]) { kit.rod(root, '#4a5560', [x + s * 0.24, 0, GATE], [x + s * 0.24, 0.9, GATE], 0.03) ; kit.box(root, '#4a5560', 0.42, 0.04, 0.04, x, 0.75, GATE) }
    for (const s of [-1, 1]) { kit.box(root, granite, 0.26, 0.62, 0.26, s * 1.05, 0, GATE); kit.ball(root, kit.glow('#ffd58a', '#fff3d6'), 0.1, s * 1.05, 0.72, GATE); kit.box(root, '#4a5560', 1.3, 0.04, 0.03, s * 1.85, 0.36, GATE); for (let i = 0; i < 6; i++) kit.box(root, '#4a5560', 0.025, 0.42, 0.025, s * (1.35 + i * 0.22), 0, GATE) }

    // ---------- the bridge ----------
    const bridge = kit.live(root, 0, 0, BRIDGE - 4.45)
    kit.box(bridge, granite, 1.9, 0.18, 2.9, 0, 0.2, 4.45)
    for (const s of [-1, 1]) { kit.box(bridge, pale, 0.28, 0.3, 2.9, s * 0.95, 0.3, 4.45); for (let i = 0; i < 4; i++) kit.box(bridge, granite, 0.4, 0.42, 0.34, s * 0.95, 0.3, 3.25 + i * 0.8) }
    // The four granite columns at the corners, each with somebody wrestling a lizard on top.
    for (const s of [-1, 1]) for (const z of [2.85, 6.08]) { const c = kit.group(bridge, s * 1.28, 0, z); kit.box(c, granite, 0.32, 0.1, 0.32); kit.box(c, pale, 0.2, 0.72, 0.2, 0, 0.1); kit.box(c, granite, 0.28, 0.05, 0.28, 0, 0.8); kit.ball(c, granite, 0.08, 0, 0.96, 0, 0.14); kit.ball(c, granite, 0.058, 0, 1.14); kit.tube(c, pale, [[-0.12, 0.86, 0.05], [0.13, 0.93, 0.08], [-0.1, 1.04, 0.1], [0.1, 1.14, 0.09]], 0.03) }
    const cast = { coat: bronze, trousers: bronze, skin: bronze, hair: bronze }
    // Where each statue stands, how it holds itself, and where it sneaks to when nobody is looking.
    const statues = ([[-1, 3.25, -2.4, 0.6, 0.4, -0.62, 4.16], [1, 4.05, -0.8, 2.2, 0, -0.3, 3.72], [1, 4.85, -1.7, 1.7, -0.5, 0.6, 4.12], [1, 5.65, -2.8, 2.8, 0.2, 0.3, 3.7]] as const).map(([side, z, l, r, leg, toX, toZ]) => ({ p: kit.person(bridge, side * 0.95, 0.72, z, { ...cast, turn: -side * Math.PI / 2, size: 1.15 }), side, z, l, r, leg, toX, toZ }))
    // Two that never move, whatever happens.
    for (const [side, z] of [[1, 3.25], [-1, 4.05]] as const) { const g = kit.group(bridge, side * 0.95, 0.72, z); g.scale.setScalar(1.15); g.rotation.y = -side * Math.PI / 2; for (const s of [-1, 1]) { kit.rod(g, bronze, [s * 0.05, 0, s * 0.04], [s * 0.04, 0.18, 0], 0.036); kit.rod(g, bronze, [s * 0.08, 0.32, 0], [s * 0.17, 0.44, 0.06], 0.028) } kit.ball(g, bronze, 0.09, 0, 0.25, 0, 0.13, 0.07); kit.ball(g, bronze, 0.085, 0, 0.43, 0) }
    const tourist = kit.person(bridge, 0, 0.38, 4.6, { coat: '#e4553d', trousers: '#2f4a6b', hat: '#ffd24a', size: 1.15 }), snapper = kit.person(bridge, -0.3, 0.38, 5.7, { coat: '#2f8fb0', hair: '#2b2028', skin: '#a9744f', size: 1.05, turn: Math.PI })
    kit.box(snapper.head, '#22202b', 0.12, 0.08, 0.07, 0, 0.03, 0.1); kit.disk(snapper.head, '#8b98a8', 0.03, 0.05, 0, 0.07, 0.13).rotation.x = Math.PI / 2
    const flash = kit.halo(snapper.head, '#ffffff', 1.3, 0, 0.1, 0.2, { always: true, strength: 0.9 })
    const deck = (z: number) => lerp(0.38, 0.04, part(z, 5.85, 6.25))
    const snap = () => { sound.hiss({ from: 4000, to: 2500, dur: 0.08, vol: 0.2 }); sound.note(96, { voice: 'wood', dur: 0.05, vol: 0.12 }) }
    const tiptoe = () => sound.tune('48:.5 52:.5 50:.5 55:.5', { bpm: 420, voice: 'wood', vol: 0.2 })
    act('bridge', bridge, {
      seconds: 10.4,
      cues: [[2, tiptoe], [3.2, snap], [3.5, tiptoe], [4.4, () => sound.glide(400, 620, { dur: 0.35, vol: 0.06 })], [5.5, tiptoe], [6.7, snap], [8, () => { sound.glide(500, 1500, { dur: 0.35, type: 'triangle', vol: 0.12 }); sparks.burst([0, 1.2, BRIDGE + 0.15], { n: 14, colors: ['#ffffff', '#ffd24a'] }) }], [8.8, tiptoe], [9.4, () => sound.note(40, { voice: 'wood', vol: 0.25 })]],
      play(t) {
        const on = t > 0
        tourist.g.visible = snapper.g.visible = on && t < 10
        // Two friends arrive, and in the end they leave a good deal faster.
        const come = ramp(t, 0, 1.6), flee = part(t, 8.45, 9.9) ** 1.3
        const tz = lerp(lerp(7.4, 4.62, come), 8.7, flee), sz = lerp(lerp(8.2, 5.62, come), 9, part(t, 8.3, 9.5))
        const moving = (come > 0 && come < 1) || flee > 0
        tourist.g.position.set(0, deck(tz) + 0.35 * hop(t, 8, 8.4), tz); snapper.g.position.set(-0.42, deck(sz), sz)
        // Turns to face the camera, looks over the shoulder, and does so once more, too late.
        const back = 1 - ramp(t, 1.5, 1.9) + hold(t, 3.95, 4.25, 5, 5.3) + hold(t, 7.2, 7.5, 8.1, 8.4)
        tourist.g.rotation.y = Math.PI * back; snapper.g.rotation.y = Math.PI * (1 - ramp(t, 8.1, 8.3))
        const one = hold(t, 2, 2.4, 3.4, 3.8), two = hold(t, 5.6, 6, 6.9, 7.2), eek = hold(t, 8, 8.1, 9.8, 10)
        tourist.walk(moving ? t * 15 : 0); snapper.walk(moving ? t * 15 + 1 : 0)
        tourist.armL.rotation.z = -2.6 * one - 0.7 * two - 2.7 * eek; tourist.armR.rotation.z = 2.6 * one + 2.5 * two + 2.7 * eek
        if (two > 0) tourist.legR.rotation.x = -1.2 * two
        tourist.head.rotation.y = 0.5 * Math.sin(t * 6) * hold(t, 4.3, 4.4, 4.9, 5)
        if (!moving) snapper.armL.rotation.x = snapper.armR.rotation.x = -2
        flash.visible = (t > 3.2 && t < 3.36) || (t > 6.7 && t < 6.86)
        statues.forEach(({ p, side, z, l, r, leg, toX, toZ }, i) => {
          const o = i * 0.05, first = hold(t, 2 + o, 2.4 + o, 3.5 + o, 3.8 + o), then = hold(t, 5.5 + o, 5.9 + o, 8.8 + o, 9.3 + o), d = first + then
          p.g.position.set(lerp(side * 0.95, toX, d), lerp(0.72, 0.38, d) + 2 * d * (1 - d), lerp(z, toZ, d)); p.g.rotation.y = (-side * Math.PI / 2) * (1 - d)
          p.armL.rotation.z = lerp(l, first > 0 ? -2.6 : -0.7, d); p.armR.rotation.z = lerp(r, first > 0 ? 2.6 : 2.5, d) + (i === 1 ? 0.45 * Math.sin(t * 16) * hold(t, 7.6, 7.7, 8.7, 8.8) : 0)
          p.legL.rotation.x = lerp(leg, 0, d); p.legR.rotation.x = -1.2 * then
        })
      },
      focus: close(0.23), look: [0, 0.75, 4.5],
    })
    const lad = kit.live(root, -0.95, 0.72, BRIDGE + 0.4), gold = '#e2b04a'
    const kid = (skin: string, hand: string, face: string) => { const p = kit.person(lad, 0, 0, 0, { coat: skin, trousers: skin, skin, hair: skin, size: 0.95, turn: 0.5 }); kit.ball(p.g, skin, 0.105, 0, 0.23, 0.02); kit.ball(p.armL, hand, 0.036, -0.028, -0.145, 0); kit.ball(p.head, face, 0.03, 0, 0.03, 0.075, 0.022, 0.015); for (const s of [-1, 1]) kit.rod(p.head, face, [s * 0.015, 0.09, 0.083], [s * 0.052, 0.107, 0.074], 0.008); p.armL.rotation.z = -0.55; p.armR.rotation.z = 0.55; return p }
    const still = kid(bronze, gold, '#3f4d40'), cross = kid('#f08a6a', gold, '#5a1f1f')
    const stamp = () => { sound.note(38, { voice: 'wood', vol: 0.3, dur: 0.15 }); sparks.burst([-0.95, 0.74, BRIDGE + 0.4], { n: 10, colors: ['#d9d3c7', '#ffffff'], up: 0.8, speed: 0.9 }) }
    secret('sinnataggen', lad, {
      seconds: 6,
      cues: [[0.4, () => sound.glide(420, 900, { dur: 0.5, type: 'sawtooth', vol: 0.07 })], ...[1, 1.4, 1.8, 2.2, 2.6, 3].map((s): [number, () => void] => [s, stamp]), [1.7, () => sound.glide(500, 1100, { dur: 1.3, type: 'sawtooth', vol: 0.07 })], [3.6, () => { sound.glide(900, 300, { dur: 0.8, type: 'sawtooth', vol: 0.06 }); sparks.burst([-0.95, 1.3, BRIDGE + 0.4], { n: 26, colors: ['#ffffff', '#ffd0c0'], up: 1.8 }) }], [4.8, () => sound.tune('67 60', { bpm: 200, voice: 'wood' })]],
      play(t) {
        const mad = t > 0.4 && t < 5.2, k = hold(t, 0.4, 0.8, 3.4, 4.6)
        still.g.visible = !mad; cross.g.visible = mad
        cross.g.scale.setScalar(0.95 + 0.5 * k)
        const step = (t - 1) / 0.4
        cross.legR.rotation.x = -1.2 * k * Math.max(0, Math.sin(step * Math.PI * 2 + 2)); cross.legL.rotation.x = -1.2 * k * Math.max(0, -Math.sin(step * Math.PI * 2 + 2))
        cross.armL.rotation.z = -0.55 - 1.8 * k * Math.abs(Math.sin(t * 9)); cross.armR.rotation.z = -cross.armL.rotation.z
        cross.head.rotation.y = 0.45 * k * Math.sin(t * 17)
      },
      focus: close(0.27), look: [0, 0, 0], photo: 2.35,
    })

    // ---------- the man and the babies ----------
    const plinth = kit.live(root, -0.95, 0.72, BRIDGE + 1.2), man = kit.person(plinth, 0, 0, 0, { ...cast, turn: Math.PI / 2, size: 1.4 }), babies = Array.from({ length: 4 }, () => { const b = kit.live(plinth); kit.ball(b, bronze, 0.065, 0, 0, 0, 0.08); kit.ball(b, bronze, 0.055, 0, 0.115, 0); for (const s of [-1, 1]) { kit.rod(b, bronze, [s * 0.05, 0.03, 0], [s * 0.11, 0.09, 0], 0.02); kit.rod(b, bronze, [s * 0.03, -0.05, 0], [s * 0.07, -0.13, 0], 0.024) } return b })
    const clinging: [number, number, number][] = [[0.02, 0.62, 0.3], [0.04, 0.66, -0.3], [0.22, 0.34, 0.03], [0.02, 0.12, -0.24]]
    secret('juggler', plinth, {
      seconds: 7,
      cues: [[0.4, () => sound.tune('60 64 67 64 60 64 67 64 62 65 69 65 62 65 69 65 60 64 67 72:2', { bpm: 330, voice: 'wood', vol: 0.12 })], ...[0.8, 1.7, 2.6, 3.5, 4.4].map((s, i): [number, () => void] => [s, () => sound.glide(700 + i * 80, 1200 + i * 60, { dur: 0.16, vol: 0.05 })])],
      play(t) {
        const on = hold(t, 0.3, 1, 5.4, 6.6)
        babies.forEach((b, i) => {
          const a = t * 3.6 + (i * TAU) / 4, [x, y, z] = clinging[i]
          b.position.set(lerp(x, 0.68 * Math.cos(a), on), lerp(y, 0.98 + 0.6 * Math.sin(a), on), lerp(z, 0.22, on))
          b.scale.setScalar(1 + 0.35 * on)
          b.rotation.set(on * t * 5, lerp(i, 0, on), lerp([0.6, -0.6, 0, 1][i], 0, on))
        })
        man.g.rotation.y = lerp(Math.PI / 2, 0.25, on) // turns to the visitors, so that the whole circle shows
        man.armL.rotation.set(-0.4 * on * Math.sin(t * 7), 0, -lerp(1.6, 2.2, on)); man.armR.rotation.set(0.4 * on * Math.sin(t * 7), 0, lerp(1.6, 2.2, on))
        man.legR.rotation.x = lerp(-0.7, -0.4 * Math.max(0, Math.sin(t * 7)), on); man.head.rotation.x = -0.4 * on
      },
      focus: close(0.23), look: [0.1, 0.8, 0], photo: 3,
    })

    // ---------- the fountain ----------
    const basin = kit.live(root, 0, 0, FOUNTAIN)
    kit.disk(basin, bronze, 1.5, 0.28, 0, 0, 0, 1.5, 8); kit.disk(basin, kit.water('#3d8aa6', '#c2ecf0'), 1.3, 0.3, 0, 0, 0, 1.3, 8); kit.disk(basin, bronze, 0.13, 0.85, 0, 0.1, 0, 0.1)
    const giants = Array.from({ length: 6 }, (_, i) => {
      const a = ((i + 0.5) / 6) * TAU, g = kit.live(basin, Math.cos(a) * 0.46, 0.24, Math.sin(a) * 0.46)
      g.rotation.y = Math.PI / 2 - a
      for (const s of [-1, 1]) { kit.rod(g, bronze, [s * 0.09, 0, 0.03], [s * 0.05, 0.36, 0], 0.045); kit.rod(g, bronze, [s * 0.09, 0.55, 0], [s * 0.15, 0.8, -0.02], 0.036) }
      kit.ball(g, bronze, 0.115, 0, 0.45, 0, 0.18, 0.09); kit.ball(g, bronze, 0.075, 0, 0.67, 0.06)
      return g
    })
    const bowl = kit.live(basin, 0, 1.02, 0)
    kit.lathe(bowl, bronze, [[0, 0], [0.3, 0.02], [0.78, 0.18], [0.76, 0.23], [0, 0.16]]); kit.disk(bowl, kit.water('#3d8aa6', '#c2ecf0'), 0.7, 0.03, 0, 0.18, 0)
    // Twenty trees around the edge: four seasons, five trees each, starting at the front.
    const seasons = ['#f6a9c4', '#7ccb52', '#ef8a2c', '#f7fbff']
    const crowns = Array.from({ length: 20 }, (_, i) => {
      const a = Math.PI / 2 - ((i + 0.5) / 20) * TAU, x = Math.cos(a) * 1.36, z = Math.sin(a) * 1.36, g = kit.live(basin, x, 0.56, z), c = seasons[Math.floor(i / 5)]
      kit.tree(basin, x, z, 0.42, 0.27, bronze)
      kit.ball(g, c, 0.16, 0, 0.02, 0, 0.17); kit.ball(g, c, 0.11, 0.1, -0.04, 0.03); kit.ball(g, c, 0.11, -0.1, -0.03, -0.03)
      return g
    })
    // One life, once around the water.
    const skins = { skin: '#e9b48c' }, ages = [0, 1, 2, 3, 4].map(() => kit.live(basin))
    const baby = kit.person(ages[0], 0, 0.02, -0.2, { ...skins, coat: '#fff6e6', trousers: '#fff6e6', size: 1 }), child = kit.person(ages[1], 0, 0, 0, { ...skins, coat: '#ffd24a', trousers: '#3b7ea1', size: 1.05 }), pair = [kit.person(ages[2], -0.14, 0, 0, { ...skins, coat: '#d8573c', size: 1.5 }), kit.person(ages[2], 0.2, 0, 0, { skin: '#b07a54', hair: '#2b2028', coat: '#5b9a63', size: 1.4 })], elder = kit.person(ages[3], 0, 0, 0, { ...skins, coat: '#7a6a8c', hair: '#f4f1ea', size: 1.35 }), bones = kit.person(ages[4], 0, 0, 0, { coat: '#fffdf4', trousers: '#fffdf4', skin: '#fffdf4', hair: '#fffdf4', size: 1.4 })
    kit.ball(baby.head, '#f0c09a', 0.105, 0, 0.08, 0); kit.rod(elder.armR, '#5a3a22', [0.03, -0.15, 0.03], [0.03, -0.33, 0.06], 0.012)
    for (let i = 0; i < 4; i++) kit.box(bones.g, '#2b2430', 0.13, 0.014, 0.02, 0, 0.19 + i * 0.036, 0.085 - i * 0.008)
    for (const s of [-1, 1]) kit.ball(bones.head, '#1b1922', 0.028, s * 0.034, 0.07, 0.066)
    const born = () => { sound.tune('84:.5 88:.5 91', { bpm: 320, voice: 'glass' }); sparks.burst([0, 0.5, FOUNTAIN + 1.8], { n: 24, colors: ['#f6a9c4', '#ffffff', '#ffd24a'], up: 1.6 }) }
    let twisting = false, alone = true // is the Monolith in a show of its own?
    act('fountain', basin, {
      seconds: 13.2,
      cues: [[0.3, () => sound.glide(90, 60, { dur: 0.6, type: 'sawtooth', vol: 0.1 })], [0.9, () => { sound.glide(70, 160, { dur: 0.5, type: 'sawtooth', vol: 0.12 }); sound.hiss({ from: 900, to: 1800, dur: 1, vol: 0.12 }) }], [1.5, born], [2.4, () => sound.tune('60 64 67 72 71 67 69 65 62 67 64:2 60 63 58 60:2 56 55:3', { bpm: 140, voice: 'glass', vol: 0.1 })], [10.3, () => sound.tune('72:.3 72:.3 72:.3', { bpm: 200, voice: 'wood', vol: 0.15 })], [11.5, born], [12.5, () => { sound.note(36, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 1500, to: 500, dur: 0.5, vol: 0.14 }) }]],
      play(t) {
        // The camera comes past the Monolith, which on a tall screen stands right in front of the grown-ups. It ducks, but not at a party.
        if (t < 1) alone = !twisting
        pillar.position.y = 0.85 - (alone ? 3.6 * hold(t, 5, 5.6, 7.7, 8.3) : 0)
        const s = 1 - 0.2 * hold(t, 0.25, 0.7, 0.8, 1) + (0.36 + 0.02 * Math.sin(t * 23)) * hold(t, 0.9, 1.4, 12.3, 12.65)
        giants.forEach((g) => g.scale.set(1, s, 1)); bowl.position.y = 0.24 + 0.78 * s
        bowl.rotation.z = 0.05 * Math.sin(t * 3) * hold(t, 1, 1.6, 12, 12.4)
        const k = part(t, 1.9, 11.4), way = ramp(t, 1.9, 11.4), a = Math.PI / 2 - way * TAU, now = t >= 11.5 ? 0 : k < 0.2 ? 0 : k < 0.4 ? 1 : k < 0.6 ? 2 : k < 0.8 ? 3 : 4
        ages.forEach((g, i) => { g.visible = t > 1.5 && t < 12.8 && i === now; g.position.set(Math.cos(a) * 1.84, 0.08, Math.sin(a) * 1.84); g.rotation.y = t > 11.4 || k === 0 ? 0.35 : Math.atan2(Math.sin(a), -Math.cos(a)) })
        baby.g.rotation.x = k > 0 && k < 1 ? 1.25 : 0; baby.g.position.y = k > 0 && k < 1 ? 0.12 : 0.15 * Math.abs(Math.sin(t * 9)) * part(t, 1.4, 1.6); baby.walk(t * 12, 0.6); if (now === 0 && (k === 0 || k === 1)) { baby.armL.rotation.z = -2.5; baby.armR.rotation.z = 2.5 } else baby.armL.rotation.z = baby.armR.rotation.z = 0
        child.g.position.y = 0.16 * Math.abs(Math.sin(t * 8)); child.walk(t * 14); pair.forEach((p, i) => p.walk(t * 9 + i)); elder.g.rotation.x = 0.3; elder.walk(t * 7, 0.4); bones.walk(t * 10, 0.9); bones.head.rotation.z = 0.25 * Math.sin(t * 10)
        crowns.forEach((g, i) => { const v = pop(part(way * 20 - i, -0.4, 1.4)) * (1 - ramp(t, 11.9 + i * 0.02, 12.4 + i * 0.02)); g.visible = t > 0 && v > 0.01; g.scale.setScalar(Math.max(0.01, v)) })
      },
      // Once around with them, at their pace: whoever is walking is always nearest.
      walk: [[0, 0, 36, 0.9], [1.9, 0, 40, 0.8], [11.4, 360, 40, 0.8]],
      focus: close(0.27), look: [0, 0.24, 0], photo: 6.4,
    })
    let drip = 0
    every((_, dt) => { if ((drip += dt) > 0.05) { drip = 0; const a = Math.random() * TAU; sparks.burst([Math.cos(a) * 0.77, bowl.position.y + 0.18, FOUNTAIN + Math.sin(a) * 0.77], { n: 1, colors: ['#d9f3f8'], up: 0.1, speed: 0.3, life: 0.6, size: 0.04, spread: 0.02 }) } })

    // ---------- the labyrinth ----------
    const plaza = kit.live(root, 0, 0, FOUNTAIN), ink = '#3a3a40'
    kit.box(plaza, '#f1eee6', 4.76, 0.05, 4.7, 0, 0.02, 0)
    for (const w of [2.33, 2.08, 1.83, 1.58]) for (const s of [-1, 1]) { kit.box(plaza, ink, w * 2 + 0.07, 0.012, 0.07, 0, 0.07, s * w); for (const h of [-1, 1]) kit.box(plaza, ink, 0.07, 0.012, w - 0.3, s * w, 0.07, h * (w + 0.3) / 2) }
    const route: [number, number][] = [[3, 0], [2.2, 0], [2.2, 2.2], [-2.2, 2.2], [-2.2, 0.42], [-1.95, 0.42], [-1.95, 1.95], [1.95, 1.95], [1.95, 0.42], [1.7, 0.42], [1.7, 1.7], [-1.7, 1.7], [-1.7, 0], [-3, 0]]
    const legs = route.slice(1).map(([x, z], i) => { const [a, b] = route[i], len = Math.hypot(x - a, z - b), g = kit.live(plaza, a, 0.085, b); g.rotation.y = Math.atan2(x - a, z - b); kit.box(g, '#f0a52c', 0.11, 0.014, len + 0.05, 0, 0, len / 2); return { g, len, a, b, x, z } }), total = legs.reduce((n, l) => n + l.len, 0)
    const walker = kit.person(plaza, 0, 0.08, 0, { coat: '#d8573c', hair: '#6d4630', size: 1.3 }), beard = kit.live(walker.head, 0, 0.03, 0.075), shortcut = kit.person(plaza, 0, 0.08, 0, { coat: '#3b9bc9', hair: '#e2b04a', size: 0.95 })
    kit.cone(beard, '#fbfaf5', 0.075, 0.3).rotation.x = Math.PI; kit.ball(beard, '#fbfaf5', 0.075, 0, 0, -0.01, 0.04, 0.05); kit.box(walker.g, '#3f6f52', 0.17, 0.2, 0.09, 0, 0.17, -0.12)
    kit.rod(shortcut.armR, '#8a6a4a', [0.03, -0.15, 0.02], [0.03, -0.62, 0.02], 0.006); kit.ball(shortcut.armR, '#e4553d', 0.13, 0.03, -0.72, 0.02, 0.15)
    const hike = (t: number) => part(t, 0.9, 7.7) ** 1.25
    secret('labyrinth', plaza, {
      seconds: 10.5,
      cues: [[0.3, () => sound.tune('67:.5 72', { bpm: 240, voice: 'wood' })], ...Array.from({ length: 26 }, (_, i): [number, () => void] => [0.95 + 6.7 * (i / 26) ** 0.85, () => sound.note([60, 64, 67, 64, 62, 65, 69, 65][i % 8] + Math.floor(i / 8) * 2, { voice: 'wood', dur: 0.1, vol: 0.13 })]), [4.6, () => sound.tune('79:.5 84', { bpm: 260, voice: 'glass', vol: 0.07 })], [8, () => sound.tune('55 54 53 52:3', { bpm: 200, voice: 'brass', vol: 0.08 })], [9, () => { sound.note(38, { voice: 'wood', vol: 0.25 }); sparks.burst([-2.75, 0.2, FOUNTAIN], { n: 14, colors: ['#ffffff', '#f0a52c'], up: 0.9 }) }]],
      play(t) {
        const on = t > 0 && t < 10.2, k = hike(t), done = ramp(t, 8.85, 9.1)
        let left = k * total, at = legs[0]
        for (const l of legs) { const f = Math.min(1, Math.max(0.001, left / l.len)); l.g.scale.z = f; l.g.visible = on && left > 0; if (left > 0) { at = l; walker.g.position.set(lerp(l.a, l.x, f), 0.08, lerp(l.b, l.z, f)) } left -= l.len }
        if (k === 0) walker.g.position.set(3, 0.08, 0)
        walker.g.visible = shortcut.g.visible = on
        const arrived = ramp(t, 7.7, 8)
        walker.g.rotation.set(-1.3 * done, lerp(Math.atan2(at.x - at.a, at.z - at.b), 0.5, k === 1 ? arrived : k === 0 ? 1 : 0), 0); walker.g.position.y = 0.08 + 0.1 * done
        walker.walk(k > 0 && k < 1 ? t * 17 : 0, 0.9); walker.head.rotation.x = 0.4 * hold(t, 8, 8.2, 8.7, 8.9)
        beard.visible = k > 0.25; beard.scale.set(1, Math.max(0.05, 1.25 * ramp(k, 0.25, 0.95)), 1)
        // The child has seen that they are only lines on the ground.
        const c = ramp(t, 2.4, 4.7), side = part(c, 0, 0.25), across = part(c, 0.25, 0.75), up = part(c, 0.75, 1), move = c > 0 && c < 1
        shortcut.g.position.set(lerp(lerp(2.8, 2.55, side), -2.72, across), 0.08 + (c === 1 ? 0.12 * Math.abs(Math.sin(t * 5)) : 0), lerp(lerp(0.7, 2.25, side), -0.6, up))
        shortcut.g.rotation.y = move ? (c < 0.25 ? 0 : c < 0.75 ? -Math.PI / 2 : Math.PI) : 0.5
        shortcut.walk(move ? t * 12 : 0); shortcut.armR.rotation.x = 0; shortcut.armR.rotation.z = 2.9; shortcut.armL.rotation.z = c === 1 ? -2.4 - 0.4 * Math.sin(t * 9) : 0
      },
      focus: close(0.34), look: [-0.3, 0.3, 0.9], photo: 6.2,
    })

    // ---------- the monolith ----------
    for (let i = 0; i < 5; i++) kit.disk(root, i % 2 ? pale : granite, 2.7 - i * 0.38, 0.17, 0, i * 0.17, MONOLITH, 2.7 - i * 0.38, 40)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = Math.cos(a) * 1.95, z = MONOLITH + Math.sin(a) * 1.95; if (i % 6 === 3) continue; kit.box(root, granite, 0.26, 0.12, 0.26, x, 0.5, z).rotation.y = -a; for (const s of [-0.07, 0.07]) { kit.ball(root, pale, 0.085, x + s, 0.7, z, 0.11); kit.ball(root, pale, 0.055, x + s, 0.86, z) } }
    // Stairs on both sides, on the axis.
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) for (const [h, d] of [[0.115, 0.13], [0.06, 0.25]]) kit.box(root, '#cfc8ba', 1.5, i * 0.17 + h, 0.13, 0, 0, MONOLITH + s * (2.7 - i * 0.38 + d - 0.065))
    // The Wheel of Life: seven people holding on to each other for ever.
    kit.disk(root, granite, 1, 0.1, 0, 0, WHEEL); kit.disk(root, pale, 0.72, 0.12, 0, 0.1, WHEEL); kit.box(root, granite, 0.5, 0.2, 0.3, 0, 0.22, WHEEL)
    kit.ring(root, bronze, 0.5, 0.075, 0, 0.97, WHEEL)
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, x = Math.cos(a), y = Math.sin(a), b = kit.ball(root, bronze, 0.1, x * 0.52, 0.97 + y * 0.52, WHEEL + 0.03, 0.125, 0.1); b.rotation.z = a; kit.ball(root, bronze, 0.075, Math.cos(a + 0.4) * 0.53, 0.97 + Math.sin(a + 0.4) * 0.53, WHEEL + 0.05); kit.rod(root, bronze, [x * 0.45, 0.97 + y * 0.45, WHEEL], [Math.cos(a + 0.7) * 0.32, 0.97 + Math.sin(a + 0.7) * 0.32, WHEEL + 0.05], 0.03) }
    const pillar = kit.live(root, 0, 0.85, MONOLITH), layers = 13
    const turns = Array.from({ length: layers }, (_, r) => {
      const g = kit.live(pillar, 0, r * 0.225, 0), w = 0.33 - r * 0.012
      kit.disk(g, pale, w * 0.72, 0.235, 0, 0, 0, w * 0.7, 10)
      const n = r === layers - 1 ? 13 : 9
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r * 0.35, x = Math.cos(a) * w * 0.8, z = Math.sin(a) * w * 0.8, b = kit.ball(g, pale, 0.062, x, 0.1, z, 0.12); b.rotation.set(0.5 * dice(i, r), 0, 0.9 * (dice(r, i) - 0.5)); kit.ball(g, '#f3efe6', 0.045, x * 1.13, 0.2 + 0.05 * dice(i, r + 3), z * 1.13) }
      return g
    })
    act('monolith', pillar, {
      seconds: 7,
      cues: [[0.2, () => sound.glide(60, 120, { dur: 1.6, type: 'sawtooth', vol: 0.08 })], [1.2, () => sound.tune('55 59 62 67 71 74 79:3', { bpm: 230, voice: 'organ', vol: 0.1 })], [4.9, () => sound.glide(120, 50, { dur: 1.2, type: 'sawtooth', vol: 0.08 })], [6.2, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sparks.burst([0, 0.9, MONOLITH], { n: 24, colors: ['#d9d3c7', '#ffffff'], up: 1, speed: 1.8 }) }]],
      play(t) {
        twisting = t > 0
        // Everybody stretches and turns around to see who touched them.
        const k = hold(t, 0.2, 1.6, 4.9, 6.2)
        turns.forEach((g, r) => { g.rotation.y = k * (0.5 * Math.sin(t * 1.9 - r * 0.45) * 2 + (r % 2 ? 1 : -1) * t * 0.35 * k); g.position.y = r * 0.225 * (1 + 0.42 * k); const s = 1 + 0.18 * k * Math.sin(t * 3 - r * 0.6); g.scale.set(s, 1 + 0.42 * k, s) })
        if (t === 0) turns.forEach((g) => { g.rotation.y = 0; g.scale.set(1, 1, 1) })
      },
      focus: close(0.6), look: [0, 2, 0], photo: 3,
    })

    // ---------- Frogner stadion, a skating rink in winter ----------
    const rink = kit.live(root, 8.35, 0.02, 7.45), long = 1.73
    kit.area(rink, '#cfe9f2', [[-1.9, 0], [-1.4, -1.1], [0, -1.35], [1.4, -1.1], [1.9, 0], [1.4, 1.1], [0, 1.35], [-1.4, 1.1]], { h: 0.06 })
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; kit.box(rink, i % 2 ? '#c8372d' : '#ffffff', 0.62, 0.17, 0.07, Math.cos(a) * 1.98, 0, Math.sin(a) * 1.45).rotation.y = Math.PI / 2 - a }
    rink.rotation.y = long
    const sonja = kit.person(rink, 0, 0.09, 0, { coat: '#ffffff', trousers: '#f0c09a', hair: '#f0d27a', size: 1.2 }); kit.lathe(sonja.g, '#ffffff', [[0.05, 0.1], [0.19, 0], [0.06, 0.09]], 0, 0.13, 0); for (const l of [sonja.legL, sonja.legR]) { kit.box(l, '#ffffff', 0.07, 0.07, 0.11, 0, -0.17, 0.015); kit.box(l, '#cfd6dd', 0.015, 0.03, 0.15, 0, -0.2, 0.015) }
    const glide = (t: number) => { sonja.g.position.set(Math.sin(t * 0.7) * 1.35, 0.09, Math.sin(t * 1.4) * 0.65); sonja.g.rotation.set(0, Math.atan2(Math.cos(t * 0.7) * 0.945, Math.cos(t * 1.4) * 0.91), 0); sonja.armL.rotation.z = -1.4; sonja.armR.rotation.z = 1.4; sonja.legR.rotation.x = 0.8; sonja.legL.rotation.x = 0 }
    secret('sonja', rink, {
      seconds: 7,
      cues: [[0.3, () => sound.tune('67:2 72 71 69 67 69:2 74:2 72 71 69 71 72 76:3', { bpm: 290, voice: 'glass', vol: 0.1 })], [2.15, () => sound.hiss({ from: 2200, to: 900, dur: 0.3, vol: 0.12 })], ...[0, 1, 2].map((i): [number, () => void] => [5 + i * 0.25, () => { sound.note(79 + i * 4, { vol: 0.12 }); sparks.burst(rink.localToWorld(new T.Vector3((i - 1) * 0.35, 1, 0)), { n: 14, colors: ['#e2b04a', '#ffe9a8'] }) }])],
      play(t) {
        if (t === 0) return glide(0)
        const c = ramp(t, 0, 0.8), jump = hop(t, 1.3, 2.15), spin = hold(t, 2.4, 3, 4.5, 5), turn = part(t, 1.3, 2.15) * TAU * 2 + TAU * 7 * ramp(t, 2.4, 5)
        sonja.g.position.set(lerp(sonja.g.position.x, 0, c), 0.09 + 1.05 * jump, lerp(sonja.g.position.z, 0, c))
        sonja.g.rotation.set(0, turn + (0.25 - long) * ramp(t, 1.3, 5), 0)
        sonja.armL.rotation.z = -lerp(1.4, 2.95, Math.max(spin, jump)); sonja.armR.rotation.z = -sonja.armL.rotation.z
        sonja.legR.rotation.x = lerp(0.8, 0, spin); sonja.legL.rotation.x = 0
        if (t > 5) { sonja.armL.rotation.z = -1.8 - 0.3 * Math.sin(t * 7); sonja.armR.rotation.z = 0.4; sonja.g.rotation.x = 0.3 * hold(t, 5.4, 5.8, 6.2, 6.6) }
      },
      idle: glide, focus: close(0.4), look: [0, 0.6, 0], photo: 1.72,
    })

    // ---------- the houses ----------
    const coats = ['#f5e3bb', '#fdf8ec', '#e9c2a8', '#cfdbd8', '#f0cf8c', '#dfe3ea'], slate = '#4f5a60', clay = '#6d4a3c'
    // Along Bygdøy allé and Halvdan Svartes gate, and Madserud farm in the north-west.
    const homes: [x: number, z: number, turn: number][] = [[-13.5, 6.35, 2.1], [-14.4, 4.68, 2.1], [-10.4, 5.69, -1.05], [-9.4, 7.35, -1.05], [-8.35, 9.75, 1.7], [-13.6, -6.6, 0.6]]
    homes.forEach(([x, z, turn], i) => {
      const c = coats[i % 6], roof = i % 2 ? clay : slate, kind = i % 3, g = kit.house(root, c, x, z, { w: 1.1, d: 1.1, h: 1.05, floors: 2, turn, roof, pitch: kind === 2 ? 0.4 : 0.55 })
      if (kind === 0) { kit.disk(g, c, 0.24, 1.45, 0.55, 0, 0.45, 0.24, 8); kit.cone(g, roof, 0.32, 0.5, 0.55, 1.45, 0.45, 8) }
      else if (kind === 1) { kit.box(g, c, 0.44, 1.7, 0.44, 0.45, 0, -0.3); kit.box(g, kit.window, 0.2, 0.2, 0.47, 0.45, 1.38, -0.3); kit.cone(g, roof, 0.4, 0.45, 0.45, 1.7, -0.3, 4).rotation.y = Math.PI / 4 }
      if (kind) { kit.box(g, '#fff8ec', 0.66, 0.05, 0.32, -0.18, 0.5, 0.68); kit.box(g, '#fff8ec', 0.66, 0.12, 0.03, -0.18, 0.55, 0.83); for (const u of [-0.47, 0.11]) kit.box(g, '#fff8ec', 0.045, 0.5, 0.045, u, 0, 0.8) }
    })
    // Apartment houses from the 1890s: stucco, shops at street level, and a turret on the corner.
    const flats: [x: number, z: number, w: number, d: number, turn: number, color: string][] = [[-5.55, 11.3, 1.5, 1.7, 0.2, '#e9c2a8'], [-6.05, 13.6, 1.3, 1.1, 0.3, '#f5e3bb'], [-2.15, 13, 2.1, 1.2, 0, '#cfdbd8'], [2.5, 14.6, 1.7, 1, -0.1, '#e8b48c'], [4.6, 13.1, 2.1, 1.2, 0.05, '#fdf8ec'], [7.15, 12.8, 2, 1.2, 0.2, '#f0cf8c'], [9.45, 11.65, 1.6, 1.1, 0.62, '#dfe3ea'], [13.35, 1.75, 1.5, 1.2, -0.25, '#e9c2a8'], [1.1, 17.9, 1.9, 1.2, -0.05, '#f5e3bb'], [3.5, 18.2, 1.9, 1.2, 0, '#e9c2a8'], [5.95, 18.1, 1.9, 1.2, 0.12, '#dfe3ea'], [8.2, 16.9, 1.7, 1.2, 0.55, '#fdf8ec'], [7.4, 20, 1.8, 1.1, 0.12, '#f0cf8c'], [9.9, 18.7, 1.4, 1.2, 0.3, '#e8b48c'], [-3.3, 17, 1.5, 1, -0.35, '#cfdbd8'],
      [21.6, 9.1, 1.7, 1.2, 1.5, '#fdf8ec'], [21.6, 11.3, 1.7, 1.2, 1.6, '#e9c2a8'], [21.25, 13.5, 1.7, 1.2, 1.75, '#f0cf8c'], [20.85, 15.9, 1.6, 1.2, 1.85, '#cfdbd8'], [23.6, 8.3, 1.6, 1.1, 1.5, '#f5e3bb'], [23.5, 10.6, 1.7, 1.1, 1.6, '#dfe3ea'], [22.95, 13, 1.6, 1.1, 1.8, '#e8b48c']]
    flats.forEach(([x, z, w, d, turn, c], i) => {
      const h = 1.25, roof = i % 2 ? clay : slate, g = kit.block(root, c, w, h, d, x, z, { turn, floors: 3, roof })
      kit.box(g, roof, w * 0.86, 0.18, d * 0.8, 0, h + 0.09, 0)
      for (let j = 0; j < 3; j++) { kit.box(g, c, 0.16, 0.17, 0.1, (j - 1) * w * 0.27, h + 0.04, d / 2 - 0.09); kit.box(g, kit.window, 0.09, 0.1, 0.12, (j - 1) * w * 0.27, h + 0.06, d / 2 - 0.09) }
      const side = i % 2 ? -1 : 1, tx = side * (w / 2 - 0.04)
      for (const e of [-1, 1]) { const a = kit.group(g, 0, 0.4, e * (d / 2 + 0.07)); a.rotation.x = e * 0.45; for (let j = 0; j < 4; j++) kit.box(a, j % 2 ? '#fff6e4' : ['#b8402a', '#3f6b57', '#2f5f8f'][i % 3], w * 0.17, 0.025, 0.17, (j - 1.5) * w * 0.17) }
      if (i === 6) return // it would stand in front of the skating rink
      kit.disk(g, c, 0.19, h + 0.28, tx, 0, -d / 2 + 0.04, 0.19, 10); kit.disk(g, kit.window, 0.195, 0.11, tx, h + 0.1, -d / 2 + 0.04, 0.195, 10); kit.lathe(g, i % 3 ? '#6fa08c' : roof, [[0.25, 0], [0.2, 0.14], [0.07, 0.26], [0, 0.46]], tx, h + 0.28, -d / 2 + 0.04, 10)
    })
    // Frogner church, brick, on the same avenue.
    { const g = kit.group(root, -12.2, 0, 8.7), brick = '#a85d45'; g.rotation.y = 2.09
      kit.cut(g, brick, [[-0.4, 0], [0.4, 0], [0.4, 0.75], [0, 1.25], [-0.4, 0.75]], 1.3); for (const e of [-1, 1]) { const r = kit.box(g, slate, 0.72, 0.06, 1.36, e * 0.22, 0.98, 0); r.rotation.z = -e * 0.896; for (let i = 0; i < 3; i++) kit.box(g, kit.window, 0.03, 0.36, 0.12, e * 0.4, 0.22, -0.4 + i * 0.4) }
      kit.ring(g, '#f1e2c8', 0.13, 0.025, 0, 0.78, 0.66); kit.box(g, '#4d3322', 0.22, 0.34, 0.04, 0, 0, 0.65)
      kit.box(g, brick, 0.4, 1.55, 0.4, 0.52, 0, 0.45); kit.box(g, '#f1e2c8', 0.43, 0.05, 0.43, 0.52, 1.2, 0.45); for (const u of [-0.09, 0.09]) kit.box(g, kit.window, 0.07, 0.2, 0.43, 0.52 + u, 1.28, 0.45); kit.cone(g, '#6fa08c', 0.3, 0.85, 0.52, 1.55, 0.45, 4).rotation.y = Math.PI / 4; kit.box(g, '#e2b04a', 0.025, 0.16, 0.025, 0.52, 2.38, 0.45) }
    // Embassies have moved into many of the villas: Denmark, Finland, Sweden.
    for (const [x, z, field, edge, cross] of [[-13.15, 7.35, '#c8102e', '#ffffff', '#ffffff'], [-14.47, 5.7, '#ffffff', '#ffffff', '#1f4f9a'], [-9.75, 5.2, '#1f6fb0', '#ffce3a', '#ffce3a']] as const) kit.flag(root, x, 0, z, { h: 1.3, field, edge, cross })

    // ---------- Frogner manor ----------
    const white = '#f7f1e0', grey = '#6b6f78', manor = kit.live(root, -5.75, 0, 4.7); manor.rotation.y = 0.34
    // The garden front looks north to the bridge, the courtyard opens to the south.
    kit.house(manor, white, 0, 0, { w: 0.85, d: 2.7, h: 0.8, roof: grey, pitch: 0.5, floors: 2, chimney: false, door: false })
    for (const e of [-1, 1]) { kit.house(manor, white, -0.95, e * 0.98, { w: 0.6, d: 1.1, h: 0.55, roof: grey, turn: Math.PI / 2 }); kit.box(manor, '#9c5a48', 0.12, 0.34, 0.12, 0, 1.05, e * 0.8) }
    for (let i = 0; i < 6; i++) for (const y of [0.16, 0.5]) { kit.box(manor, '#fffdf4', 0.03, 0.24, 0.2, 0.425, y - 0.02, -1.05 + i * 0.42); kit.box(manor, kit.window, 0.045, 0.2, 0.15, 0.425, y, -1.05 + i * 0.42) }
    kit.box(manor, white, 0.5, 0.3, 0.5, 0.2, 0.8, 0); kit.cut(manor, white, [[-0.25, 0], [0.25, 0], [0, 0.2]], 0.5, 0.2, 1.1, 0).rotation.y = Math.PI / 2; for (const e of [-1, 1]) kit.box(manor, grey, 0.58, 0.05, 0.38, 0.2, 1.18, e * 0.14).rotation.x = e * 0.67; kit.box(manor, kit.window, 0.04, 0.16, 0.16, 0.45, 0.86, 0)
    const clockTower = kit.live(manor, 0, 1.2, 0), gatehouse = kit.live(manor, -1.75, 0, 0)
    kit.box(clockTower, white, 0.28, 0.36, 0.28); for (const r of [0, 1, 2, 3]) { const g = kit.group(clockTower); g.rotation.y = r * Math.PI / 2; kit.disk(g, '#2b2f3a', 0.09, 0.02, 0, 0.2, 0.135).rotation.x = Math.PI / 2; kit.box(g, '#e2b04a', 0.015, 0.07, 0.01, 0, 0.2, 0.16) } kit.cone(clockTower, grey, 0.26, 0.34, 0, 0.36, 0, 4).rotation.y = Math.PI / 4; kit.ball(clockTower, '#e2b04a', 0.035, 0, 0.72, 0)
    kit.house(gatehouse, white, 0, 0, { w: 0.6, d: 2.6, h: 0.5, roof: grey, chimney: false, door: false }); kit.box(gatehouse, '#3a3f49', 0.63, 0.38, 0.36)
    // A strict little garden, with room for a waltz.
    const garden = kit.live(manor, 1.45, 0, 0.1); kit.box(garden, gravel, 1.5, 0.035, 2.2)
    for (const e of [-1, 1]) { kit.box(garden, '#4f8b4a', 1.5, 0.14, 0.11, 0, 0, e * 1.1); for (const w of [-1, 1]) { kit.box(garden, '#4f8b4a', 0.11, 0.14, 0.75, w * 0.72, 0, e * 0.72); kit.cone(garden, '#3f7a42', 0.13, 0.42, w * 0.7, 0.1, e * 1.08, 8) } }
    const dressed = (coat: string, hair: string, gown: boolean) => { const p = kit.person(garden, 0, 0.035, 0, { coat, hair, trousers: '#f0ead8', size: 1.15 }); if (gown) kit.lathe(p.g, coat, [[0.2, 0], [0.12, 0.16], [0.07, 0.3], [0, 0.3]], 0, 0, 0, 12); else kit.box(p.g, coat, 0.15, 0.16, 0.03, 0, 0.09, -0.08); kit.ball(p.head, hair, 0.06, 0, 0.13, -0.06); return p }
    const couples = [['#d977a0', '#2f4f8f'], ['#e9d36a', '#7a2f3a'], ['#8fc4b0', '#3b3f4c']].map(([a, b], i) => [dressed(a, ['#e8d9b0', '#6d4630', '#f4f1ea'][i], true), dressed(b, '#f4f1ea', false)])
    const thinker = kit.person(garden, -0.45, 0.035, 0.85, { coat: '#26242e', trousers: '#26242e', hair: '#8a6a3a', size: 1.2, turn: 0.5 }); kit.disk(thinker.head, '#1b1922', 0.12, 0.015, 0, 0.13, 0); kit.disk(thinker.head, '#1b1922', 0.075, 0.13, 0, 0.14, 0)
    const party = kit.live(garden); for (const e of [-1, 1]) for (const w of [-1, 1]) { kit.ball(party, kit.lit('#ffe9a8'), 0.045, w * 0.7, 0.55, e * 1.08); kit.halo(party, '#ffc766', 0.9, w * 0.7, 0.55, e * 1.08, { always: true, strength: 0.35 }) }
    act('manor', manor, {
      seconds: 11.5,
      cues: [[0.3, () => sound.glide(300, 700, { dur: 0.6, vol: 0.06 })], [1.1, () => sound.note(45, { voice: 'wood', vol: 0.25 })], [1.4, () => sound.tune('67:2 72 72 71:2 67 67 69:2 74 74 72:2 67 67 76:2 76 74 72 71 69:2 71 74 72:3', { bpm: 250, voice: 'glass', vol: 0.09 })], [7.6, () => { sound.glide(200, 60, { dur: 0.7, type: 'sawtooth', vol: 0.09 }); sparks.burst(manor.localToWorld(new T.Vector3(-1.75, 0.4, 0)), { n: 26, colors: ['#f7f1e0', '#6b6f78'], up: 1.2 }) }], [8.1, () => sound.glide(300, 1000, { dur: 0.7, vol: 0.08 })], [9, () => { sound.tune('72 67 72:2', { bpm: 170, voice: 'bell', vol: 0.13 }); sparks.burst(manor.localToWorld(new T.Vector3(0, 1.4, 0)), { n: 18, colors: ['#e2b04a', '#ffffff'] }) }]],
      play(t) {
        // Back to the 1790s: the yard is closed by a fourth wing, with the clock over the gate.
        const before = hold(t, 0.2, 1, 7.5, 8.2), up = hop(t, 0.2, 1.1) + hop(t, 8, 9)
        gatehouse.visible = before > 0.01; gatehouse.scale.y = Math.max(0.01, before)
        const back = ramp(t, 0.2, 1.1) * (1 - ramp(t, 8, 9)); clockTower.position.set(-1.75 * back, lerp(1.2, 0.72, back) + 0.9 * up, 0); clockTower.rotation.y = TAU * (ramp(t, 0.2, 1.1) + ramp(t, 8, 9))
        const on = t > 1.1 && t < 7.6, k = pop(part(t, 1.1, 1.5)) * (1 - ramp(t, 7.2, 7.6)); party.visible = on
        couples.forEach((pair, i) => { const a = t * 0.9 + (i * TAU) / 3, spin = t * 3.1 + i, cx = 0.38 * Math.cos(a), cz = 0.62 * Math.sin(a); pair.forEach((p, j) => { const s = j ? 1 : -1; p.g.visible = on; p.g.scale.setScalar(Math.max(0.01, 1.15 * k)); p.g.position.set(cx + s * 0.115 * Math.cos(spin), 0.035 + 0.03 * Math.abs(Math.sin(t * 6.5)), cz - s * 0.115 * Math.sin(spin)); p.g.rotation.y = spin - s * Math.PI / 2; p.armL.rotation.z = -1.25; p.armR.rotation.z = 1.25 }) })
        // Malthus counts the people. It is a habit.
        thinker.g.visible = on; thinker.g.scale.setScalar(Math.max(0.01, 1.2 * k)); thinker.armR.rotation.x = -1.4 - 0.25 * Math.sin(t * 6); thinker.head.rotation.y = 0.5 * Math.sin(t * 2.2)
      },
      focus: close(0.33), look: [0.7, 0.6, 0.1], photo: 4,
    })

    // ---------- the Vigeland museum ----------
    const studio = kit.live(root, at(59.92287, 10.70006)[0] - 0.25, 0, at(59.92287, 10.70006)[1] + 0.05), red = '#a8604a'; studio.rotation.y = 0.32
    kit.block(studio, red, 1.9, 0.7, 0.45, 0, -0.35, { roof: '#5d5552', floors: 2 }); for (const s of [-1, 1]) kit.block(studio, red, 0.45, 0.7, 0.85, s * 0.92, 0.12, { roof: '#5d5552', floors: 2 })
    kit.box(studio, red, 0.42, 1.2, 0.42, 0, 0, -0.35); kit.box(studio, '#fff4e2', 0.46, 0.05, 0.46, 0, 1.2, -0.35); kit.cone(studio, '#6fa08c', 0.32, 0.3, 0, 1.25, -0.35, 4).rotation.y = Math.PI / 4; kit.box(studio, '#3f2f28', 0.2, 0.36, 0.03, 0, 0, -0.12); kit.box(studio, gravel, 1.35, 0.03, 0.95, 0, 0, 0.36)
    const urn = kit.live(studio, 0, 0.95, -0.35); kit.box(urn, kit.lit('#ffdf9a'), 0.16, 0.16, 0.44); kit.halo(urn, '#ffc766', 1.2, 0, 0.1, 0.3, { always: true, strength: 0.5 })
    const plaster = '#fbf8f0', master = kit.person(studio, 0, 0.03, 0.75, { coat: '#7d8790', trousers: '#3b3f4c', hair: '#8c8378', size: 1.15 }); kit.disk(master.head, '#4a3b30', 0.13, 0.02, 0, 0.125, 0); kit.disk(master.head, '#4a3b30', 0.085, 0.07, 0, 0.135, 0)
    kit.rod(master.armR, '#a8703f', [0.03, -0.14, 0], [0.03, -0.16, 0.2], 0.013); kit.box(master.armR, '#5d646e', 0.06, 0.06, 0.11, 0.03, -0.19, 0.2)
    const casts = Array.from({ length: 5 }, (_, i) => kit.person(studio, -0.56 + i * 0.28, 0.03, [0.28, 0.12, 0.05, 0.12, 0.28][i], { coat: plaster, trousers: plaster, skin: plaster, hair: plaster, size: [0.75, 1, 1.15, 1, 1.05][i] }))
    act('studio', studio, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune('60:.5 64:.5 67', { bpm: 240, voice: 'wood', vol: 0.12 })], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [1.3 + i * 0.75, () => { sound.note(79 + [0, 2, 4, 7, 12][i], { voice: 'wood', dur: 0.08, vol: 0.18 }); sparks.burst(studio.localToWorld(new T.Vector3(-0.56 + i * 0.28, 0.4, 0.3)), { n: 9, colors: ['#ffffff', '#e8e2d4'], up: 0.8, speed: 0.7, size: 0.045 }) }]), [5.6, () => sound.tune('60 64 67 72:2 67 72:3', { bpm: 230, voice: 'brass', vol: 0.08 })], [7.6, () => sound.tune('84:2 79 76:3', { bpm: 150, voice: 'bell', vol: 0.07 })]],
      play(t) {
        const gone = 1 - ramp(t, 8.5, 9.2), at = (t - 1.3) / 0.75, near = Math.max(0, Math.min(4, at))
        master.g.visible = t > 0.1 && gone > 0; master.g.scale.setScalar(Math.max(0.01, 1.15 * pop(part(t, 0.1, 0.4)) * gone))
        // One tap each, and they wake up.
        master.g.position.set(lerp(-0.78, 0.34, part(near, 0, 4)) + 0.42 * ramp(t, 5, 5.5), 0.03, 0.72); master.g.rotation.y = lerp(2.6, 0.2, ramp(t, 5, 5.4)); master.walk(t * 12, at > 0 && at < 4 ? 0.35 : 0)
        master.armR.rotation.x = -1.3 - 0.8 * Math.max(0, Math.cos(at * TAU)) * (t < 4.8 && t > 0.8 ? 1 : 0); master.armL.rotation.z = -2.5 * hold(t, 5.6, 5.9, 7, 7.4)
        casts.forEach((p, i) => {
          const k = pop(part(t, 1.3 + i * 0.75, 1.65 + i * 0.75)) * gone, all = hold(t, 5.6, 5.9, 7.8, 8.2), s = [0.75, 1, 1.15, 1, 1.05][i]
          p.g.visible = t > 1.3 + i * 0.75 && k > 0; p.g.scale.setScalar(Math.max(0.01, s * k)); p.g.position.y = 0.03 + 0.12 * Math.abs(Math.sin(t * 7 + i)) * all
          p.armL.rotation.z = lerp([-0.5, -2.4, -1.7, -0.5, -2.8][i], -2.6 - 0.3 * Math.sin(t * 9 + i), all); p.armR.rotation.z = lerp([0.5, 0.6, 1.7, 2.2, 2.8][i], 2.6 + 0.3 * Math.sin(t * 9 + i), all); p.legR.rotation.x = i === 0 ? -0.6 * Math.max(0, Math.sin(t * 14)) * (1 - all) : i === 3 ? -0.9 * (1 - all) : 0
        })
        urn.visible = t > 7.3 && t < 9.3
      },
      focus: close(0.2), look: [0, 0.5, 0.2], photo: 6.4,
    })

    // ---------- the Colosseum cinema ----------
    const cinema = kit.live(root, 12.75, 0, 4.65); cinema.rotation.y = -0.15
    kit.disk(cinema, '#b06a4c', 1.38, 0.42, 0, 0, 0, 1.38, 28); kit.disk(cinema, '#fff4e2', 1.42, 0.05, 0, 0.4, 0, 1.42, 28); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + 0.2; kit.box(cinema, kit.window, 0.13, 0.17, 0.05, Math.sin(a) * 1.37, 0.14, Math.cos(a) * 1.37).rotation.y = a }
    kit.box(cinema, '#c07a58', 1.15, 0.5, 0.42, 0, 0, 1.35); kit.box(cinema, '#2b2f3a', 1.25, 0.06, 0.62, 0, 0.3, 1.42); kit.box(cinema, kit.glow('#ffd07a', '#86a9b8'), 0.8, 0.24, 0.03, 0, 0.03, 1.56); kit.box(cinema, '#23315c', 1.2, 0.24, 0.05, 0, 0.5, 1.5); kit.sign(cinema, 'COLOSSEUM', 0.19, 0, 0.62, 1.54, { bg: '#23315c', ink: '#ffe08a', font: '900 84px Arial, sans-serif' })
    kit.disk(cinema, '#241d2b', 1.25, 0.02, 0, 0.45, 0)
    const lid = kit.live(cinema, 0, 0.46, -1.25), egg = kit.mesh(lid, new T.SphereGeometry(1, 28, 10, 0, TAU, 0, Math.PI / 2), '#f4f1e8', 0, 0, 1.25); egg.scale.set(1.27, 0.86, 1.27); kit.disk(lid, '#6fa08c', 0.16, 0.16, 0, 0.83, 1.25, 0.14, 10); kit.cone(lid, '#6fa08c', 0.19, 0.2, 0, 0.99, 1.25, 10)
    const waves = kit.live(cinema, 0, 0.4, 0); kit.disk(waves, kit.water('#2f7fa6', '#b4e4ee'), 1.2, 0.09); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; kit.ball(waves, i % 2 ? '#ffffff' : '#a9ddec', 0.13, Math.cos(a) * 1.12, 0.08, Math.sin(a) * 1.12, 0.07) }
    const bounty = kit.live(cinema)
    kit.area(bounty, '#3a2c26', [[-0.62, -0.16], [0.35, -0.18], [0.75, 0], [0.35, 0.18], [-0.62, 0.16]], { h: 0.2, soft: false }); kit.area(bounty, '#e2b04a', [[-0.65, -0.175], [0.37, -0.195], [0.79, 0], [0.37, 0.195], [-0.65, 0.175]], { y: 0.12, h: 0.035, soft: false }); kit.area(bounty, '#c79f6c', [[-0.58, -0.13], [0.33, -0.15], [0.68, 0], [0.33, 0.15], [-0.58, 0.13]], { y: 0.2, h: 0.01, soft: false }); kit.box(bounty, '#3a2c26', 0.26, 0.14, 0.32, -0.5, 0.18); kit.box(bounty, kit.lit('#ffd98a'), 0.02, 0.07, 0.2, -0.635, 0.2)
    kit.rod(bounty, '#8f6a3c', [0.7, 0.18, 0], [1.05, 0.34, 0], 0.018); for (const [x, h] of [[0.36, 1.1], [-0.02, 1.25], [-0.4, 0.95]]) { kit.rod(bounty, '#8f6a3c', [x, 0.18, 0], [x, 0.18 + h, 0], 0.02); for (const [u, w] of [[0.28, 0.62], [0.64, 0.46]]) { const sail = kit.box(bounty, '#fbf5e4', 0.03, h * 0.3, w, x + 0.04, 0.18 + h * u, 0); sail.rotation.z = -0.1; kit.rod(bounty, '#8f6a3c', [x, 0.18 + h * (u + 0.32), -w / 2 - 0.03], [x, 0.18 + h * (u + 0.32), w / 2 + 0.03], 0.012) } }
    const beam = kit.live(cinema, 0, 0.5, 0); for (let i = 0; i < 5; i++) kit.halo(beam, '#fff2c4', 0.9 + i * 0.35, (i - 2) * 0.35, 0.9 + (i % 2) * 0.3, 0.2, { always: true, strength: 0.28 })
    act('colosseum', cinema, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('60 60 67:3', { bpm: 200, voice: 'brass', vol: 0.1 })], [0.9, () => sound.glide(70, 130, { dur: 1, type: 'sawtooth', vol: 0.07 })], [2, () => { sound.hiss({ from: 300, to: 1100, dur: 1.4, vol: 0.2 }); sparks.burst(cinema.localToWorld(new T.Vector3(0, 0.7, 0)), { n: 44, colors: ['#ffffff', '#a9ddec'], up: 2.2, speed: 1.6 }) }], [2.8, () => sound.tune('62:2 65 69:2 67 65 62 60:2 62 65:2 69 74:3', { bpm: 220, voice: 'brass', vol: 0.09 })], ...[4.2, 5.8].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 900, to: 250, dur: 0.7, vol: 0.16 }); sparks.burst(cinema.localToWorld(new T.Vector3(0.8, 0.6, 0.3)), { n: 20, colors: ['#ffffff', '#a9ddec'], up: 1.5 }) }]), [7.6, () => sound.glide(420, 90, { dur: 0.8, vol: 0.1 })], [9, () => { sound.note(33, { voice: 'wood', vol: 0.4 }); sparks.burst(cinema.localToWorld(new T.Vector3(0, 0.5, 1.2)), { n: 16, colors: ['#f4f1e8', '#ffffff'], up: 0.7 }) }]],
      play(t) {
        const open = ramp(t, 0.8, 1.9) * (1 - ramp(t, 8.2, 9)), sea = hold(t, 1.8, 2.5, 7.6, 8.3), sail = pop(part(t, 2.1, 2.9)) * (t > 2.1 ? 1 : 0) * (1 - ramp(t, 7.4, 8.1))
        lid.rotation.x = -1.25 * open + 0.03 * boing(t, 9, 22, 5) * (t < 9.95 ? 1 : 0); lid.position.y = 0.46
        waves.visible = sea > 0.01; waves.position.y = 0.36 + 0.14 * sea; waves.rotation.y = t * 0.5; waves.scale.set(1, 1 + 0.5 * Math.sin(t * 5), 1)
        bounty.visible = sail > 0.01; bounty.position.set(-0.05 + 0.12 * Math.sin(t * 0.9), lerp(-0.6, 0.5, sail) + 0.09 * Math.sin(t * 2.6), 0.05); bounty.scale.setScalar(Math.max(0.01, 0.55 + 0.6 * sail)); bounty.rotation.set(0.1 * Math.sin(t * 1.7), 0.35, 0.2 * Math.sin(t * 2.6 + 1))
        beam.visible = open > 0.6
      },
      focus: close(0.36), look: [0, 0.95, 0], photo: 4.4,
    })

    // Rose beds between the bridge and the fountain.
    for (const s of [-1, 1]) for (const z of [-0.55, 0.15]) { kit.box(root, '#5c8f4a', 0.75, 0.1, 0.42, s * 1.45, 0, z); for (let i = 0; i < 8; i++) kit.ball(root, ['#d8405a', '#f6a9c4', '#fff1e0'][i % 3], 0.055, s * 1.45 - 0.29 + (i % 4) * 0.19, 0.13, z - 0.1 + Math.floor(i / 4) * 0.2) }
    const crown = new T.SphereGeometry(1, 9, 6)
    const lime = (p: T.Object3D, x: number, z: number, h: number, y = 0, color = '') => { const g = kit.group(p, x, y, z), c = color || (dice(x, z) > 0.5 ? '#6fa653' : dice(z, x) > 0.5 ? '#83b45f' : '#5f9a52'); g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; kit.disk(g, '#7a5a42', 0.055, 0.45, 0, 0, 0, 0.04, 6); kit.mesh(g, crown, c, 0, 0.7, 0).scale.set(0.31, 0.34, 0.31); kit.mesh(g, crown, c, 0.19, 0.56, 0.06).scale.setScalar(0.2) }
    majorstuen(world, close, lime)
    visma(world)
    for (let i = 0; i < 5; i++) lime(root, -1.55, 5 + i * 0.85, 1.05)
    const near = (x: number, z: number, list: readonly (readonly [number, number, ...unknown[]])[], r: number) => list.some(([a, b]) => Math.hypot(x - a, z - b) < r)
    const lines = [tracks, ...[halvdan, middelthun, ...brooks, [[3, 0], [4.6, -1.6], [4.7, -5.4], [3.4, -7.6], [3.4, -11.4], [0, -13.4]], [[-3, 0], [-4.6, -1.6], [-4.7, -5.4], [-3.4, -7.6], [-3.4, -11.4], [0, -13.4]], [[-2.7, 9.75], [-4.2, 12.2], [-5.2, 14.9]], [[1.6, -13.1], [1.35, -14.9], [0, -15.3], [-1.35, -14.9], [-1.6, -13.1]]].map((l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z))))].flatMap((c) => c.getSpacedPoints(40).map((v) => [v.x, v.z] as [number, number]))
    const taken = (x: number, z: number) => Math.hypot(x, z) > R - 0.5 || Math.abs(x) < 1.9 && z > -13 || (Math.abs(x) < 3 && z > -6.6 && z < -0.6) || Math.hypot(x, z - MONOLITH) < 3.1 || Math.hypot(x, z - WHEEL) < 1.5 || near(x, z, lines, 0.62) || near(x, z, homes, 1.35) || (x > -8 && x < 9.2 && z > -0.8 && z < 4.3) || near(x, z, flats, 1.5) || Math.hypot(x + 5, z - 4.8) < 2.4 || Math.hypot(x + 12.3, z - 2.1) < 1.9 || Math.hypot(x - 12.75, z - 4.65) < 2.4 || Math.hypot(x - 6.7, z + 3.6) < 2.2 || Math.hypot(x - 5.7, z + 12) < 2 || Math.hypot(x + 6.5, z + 1.5) < 1.1 || near(x, z, [[-3.5, 7.8]], 1.3)
      || (x > 1.2 && x < 10.4 && z > 2.6 && z < 10) || (x < -6.5 && z > 2.5) || (z > 10.4 && x > -6) || (x > 10.5 && z > 5.6) || (x > 14.6 && z > 3)
    const woods: [number, number][] = []
    for (let i = 0; i < 420 && woods.length < 88; i++) { const a = dice(i, 4) * TAU, d = Math.sqrt(dice(i, 11)) * R, x = Math.cos(a) * d, z = Math.sin(a) * d; if (taken(x, z) || near(x, z, woods, 0.72)) continue; woods.push([x, z]); lime(root, x, z, (z < -4 ? 1.25 : 1) * (0.75 + 0.55 * dice(i, 7)), -0.03) }
    // The same on the new ground outside the old circle, but not in the town or on the line to Holmenkollen.
    const roads = [halvdan, middelthun, ...brooks].flatMap((l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(60).map((v): [number, number] => [v.x, v.z]))
    for (let i = 0, n = 0; i < 900 && n < 62; i++) { const a = dice(i, 21) * TAU, d = Math.sqrt(dice(i, 33)) * OVAL.long, x = OVAL.x + Math.cos(a) * d, z = OVAL.z + Math.sin(a) * d
      if (rim(x, z) > 0.965 || Math.hypot(x, z) < R - 0.4 || near(x, z, roads, 0.6) || near(x, z, woods, 0.8) || near(x, z, homes, 1.35) || near(x, z, [[KYRRE[0], KYRRE[1]]], 1) || (z > 7 && x > -9.5) || (x > 13.4 && z > 0.8 && z < 7.9 && (x < 19.6 || Math.abs((x - 16.9) * 0.514 + (z - 4.95) * 0.857) < 0.75 || z > 3.9))) continue
      woods.push([x, z]); n++; lime(root, x, z, 0.85 + 0.5 * dice(i, 7), -0.03) }
    for (const [x, z] of [[-0.95, 8.3], [0.95, 6.9], [-0.95, 5.6], [0.95, 5.2], [-2.55, -1], [2.55, -1], [-2.55, -6.1], [2.55, -6.1]]) kit.lamp(root, x, z)
    ;['#d8573c', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63'].forEach((c, i) => kit.person(root, -0.35 + 0.7 * dice(i, 2), 0.04, i > 2 ? 0.2 - (i - 3) * 0.7 : 8.3 - i * 0.8, { coat: c, turn: i * 2.1, size: 0.9 }))


    // ---------- a day in the park ----------
    /** One-piece people: merged scenery, or a single live group. `sit` folds the legs. */
    const figure = (p: T.Object3D, x: number, y: number, z: number, coat: string, { turn = 0, size = 0.95, hair = '#6d4630', skin = '#f0c09a', legs = '#3a4660', live = false, sit = false } = {}) => {
      const g = live ? kit.live(p, x, y, z) : kit.group(p, x, y, z), up = sit ? -0.13 : 0
      g.scale.setScalar(size); g.rotation.y = turn
      for (const s of [-1, 1]) { sit ? kit.box(g, legs, 0.065, 0.065, 0.2, s * 0.05, 0, 0.11) : kit.box(g, legs, 0.065, 0.17, 0.08, s * 0.045); kit.rod(g, coat, [s * 0.085, 0.325 + up, 0], [s * 0.12, 0.19 + up, 0.03], 0.028) }
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14 + up, 0, 10); kit.ball(g, skin, 0.085, 0, 0.425 + up, 0); kit.ball(g, hair, 0.09, 0, 0.45 + up, -0.02, 0.075)
      return g
    }
    // The first warm day: blankets, a grill, and a game of badminton on the lawn.
    for (const [x, z, c, d] of [[6.1, -2.6, '#c8372d', 0.3], [7.7, -3.3, '#3b7ea1', -0.4], [6.3, -4.9, '#e9b23b', 0.1]] as const) { const g = kit.group(root, x, 0, z); g.rotation.y = d; kit.box(g, c, 0.8, 0.02, 0.62); for (const u of [-0.25, 0, 0.25]) kit.box(g, '#fff6e4', 0.05, 0.024, 0.62, u); kit.box(g, '#a8703f', 0.17, 0.12, 0.12, 0.05, 0.02, -0.18); figure(g, -0.26, 0.02, 0, '#5b9a63', { turn: 1.2, sit: true, hair: '#e0b04a' }); figure(g, 0.28, 0.02, 0.05, '#d977a0', { turn: -1, sit: true, skin: '#a9744f', hair: '#2b2028' }) }
    kit.disk(root, '#2b2f38', 0.13, 0.1, 6.95, 0.1, -2.55); for (const a of [0, 2.1, 4.2]) kit.rod(root, '#2b2f38', [6.95, 0.12, -2.55], [6.95 + Math.cos(a) * 0.12, 0, -2.55 + Math.sin(a) * 0.12], 0.012)
    kit.rod(root, '#f2efe8', [7.1, 0, -5.4], [7.1, 0.42, -5.4], 0.015); kit.rod(root, '#f2efe8', [7.1, 0, -4.5], [7.1, 0.42, -4.5], 0.015); kit.box(root, '#f2efe8', 0.012, 0.16, 0.9, 7.1, 0.25, -4.95)
    const players = [figure(root, 6.35, 0, -5.6, '#2f8fb0', { live: true, turn: 1.4 }), figure(root, 8, 0, -4.8, '#d8573c', { live: true, turn: -1.7 })], shuttle = kit.live(root); kit.cone(shuttle, '#ffffff', 0.05, 0.08)
    // Clay courts by the gate, as on the map.
    { const g = kit.group(root, 4.65, 0, 9.0); g.rotation.y = -0.1; kit.box(g, '#4f7a4a', 3.3, 0.032, 1.42); for (const u of [-0.8, 0.8]) { const c = kit.group(g, u); kit.box(c, '#c56a48', 1.44, 0.042, 1.16); for (const e of [-1, 1]) { kit.box(c, '#ffffff', 1.3, 0.046, 0.025, 0, 0, e * 0.46); kit.box(c, '#ffffff', 0.025, 0.046, 0.94, e * 0.64) ; kit.box(c, '#ffffff', 0.02, 0.046, 0.7, e * 0.34) } kit.box(c, '#ffffff', 0.68, 0.046, 0.02); kit.box(c, '#f4f4f0', 0.015, 0.15, 1.05, 0, 0.04); for (const e of [-1, 1]) kit.rod(c, '#33394a', [0, 0, e * 0.53], [0, 0.2, e * 0.53], 0.014) } }
    const tennis = [[3.35, 8.95, 1], [4.4, 8.6, -1], [4.95, 9.25, 1], [5.95, 9.0, -1]].map(([x, z, s], i) => { const f = figure(root, x, 0.04, z, '#ffffff', { live: true, turn: s * 1.5, size: 0.85, legs: '#ffffff', hair: ['#6d4630', '#e0b04a', '#2b2028', '#b8602c'][i] }); kit.ring(f, '#2b2f38', 0.06, 0.01, 0.17, 0.32, 0.12); return { f, z } }), balls = [0, 1].map(() => { const b = kit.live(root); kit.ball(b, '#dff04a', 0.028); return b })
    // The fenced meadow where dogs may run free, on the north side of the park.
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU, p = (k: number, y: number): [number, number, number] => [5.7 + Math.cos(k) * 1.65, y, -12 + Math.sin(k) * 1.35]; kit.rod(root, '#8a6a4a', p(a, 0), p(a, 0.3), 0.022); if (i !== 4) for (const y of [0.14, 0.26]) kit.rod(root, '#8a6a4a', p(a, y), p(b, y), 0.013) }
    const pack = ['#c98b4a', '#2b2430', '#fbf6ec'].map((c) => { const g = kit.live(root); kit.ball(g, c, 0.14, 0, 0.16, 0, 0.07, 0.065); kit.ball(g, c, 0.065, 0.16, 0.25, 0); kit.ball(g, c, 0.035, 0.23, 0.235, 0); kit.rod(g, c, [-0.12, 0.18, 0], [-0.22, 0.3, 0], 0.016); for (const u of [-0.09, 0.09]) for (const v of [-0.04, 0.04]) kit.rod(g, c, [u, 0.13, v], [u, 0, v], 0.018); return g })
    figure(root, 5.6, 0, -11.9, '#e9b23b', { turn: 0.3 }); figure(root, 6.1, 0, -12.2, '#7a5a9e', { turn: -0.5, hair: '#f4f1ea' })
    // Swans on the upper pond, and two runners who have been told that it is only one more lap.
    const swans = [0, 1, 2].map((i) => { const g = kit.live(root); kit.ball(g, '#ffffff', 0.15, 0, 0.09, 0, 0.075, 0.08); kit.ball(g, '#ffffff', 0.07, -0.12, 0.14, 0, 0.06, 0.05); kit.tube(g, '#ffffff', [[0.1, 0.1, 0], [0.18, 0.2, 0], [0.13, 0.29, 0], [0.19, 0.33, 0]], 0.024); kit.cone(g, '#f0903a', 0.018, 0.06, 0.21, 0.325, 0, 6).rotation.z = -Math.PI / 2; g.scale.setScalar(i === 2 ? 0.65 : 1); return g })
    const loop = new T.CatmullRomCurve3([[1.45, 0.53], [2.6, 0.22], [4.5, -1.6], [4.7, -5.4], [3.4, -7.6], [3.4, -11.4], [1.6, -13.1], [1.35, -14.9], [-1.35, -14.9], [-1.6, -13.1], [-3.4, -11.4], [-3.4, -7.6], [-4.7, -5.4], [-4.5, -1.6], [-2.6, 0.22], [-1.45, 0.53], [0, 0.55]].map(([x, z]) => new T.Vector3(x, 0.03, z)), true)
    const runners = ['#e4553d', '#2f8fb0'].map((coat, i) => kit.person(root, 0, 0, 0, { coat, trousers: '#26242e', hair: i ? '#e0b04a' : '#3a2a22', size: 0.95 }))
    // And one with red hair and a mighty moustache, who laps them again and again. Nobody counts him.
    const ginger = '#b4512a', dash = kit.person(root, 0, 0, 0, { coat: '#1f3d6b', trousers: '#f0c09a', hair: ginger, size: 0.95 }), track = loop.getLength()
    for (const s of [-1, 1]) { kit.ball(dash.head, ginger, 0.034, s * 0.026, 0.036, 0.082, 0.02, 0.02).rotation.z = -s * 0.35; kit.ball(dash.head, ginger, 0.018, s * 0.06, 0.022, 0.07, 0.013, 0.013).rotation.z = -s * 0.7; kit.ball(dash.head, ginger, 0.025, s * 0.08, 0.085, 0.01, 0.035, 0.03) }
    for (const l of [dash.legL, dash.legR]) { kit.box(l, '#15171f', 0.078, 0.085, 0.088, 0, -0.085, 0); kit.box(l, '#e6ff3f', 0.074, 0.04, 0.12, 0, -0.172, 0.016) }
    // Frognerborgen, the castle in the playground, and somebody playing boules.
    { const g = kit.group(root, -3.5, 0, 7.9); kit.disk(g, '#ead9ac', 0.95, 0.03, 0, 0, 0, 0.95, 20); for (const [x, z, c] of [[-0.4, -0.35, '#c8372d'], [0.4, -0.35, '#3b7ea1'], [0, 0.3, '#e9b23b']] as const) { kit.box(g, '#a8703f', 0.26, 0.5, 0.26, x, 0, z); kit.cone(g, c, 0.24, 0.26, x, 0.5, z, 4).rotation.y = Math.PI / 4 } kit.box(g, '#8a5c3a', 0.6, 0.05, 0.12, 0, 0.3, -0.35); kit.rod(g, '#8a5c3a', [-0.35, 0.32, -0.2], [-0.08, 0.32, 0.2], 0.03); const s = kit.box(g, '#e4553d', 0.16, 0.03, 0.62, 0.62, 0.17, 0); s.rotation.x = 0.5; figure(g, 0.62, 0.26, -0.18, '#5b9a63', { size: 0.6, sit: true }); figure(g, -0.45, 0.03, 0.45, '#d977a0', { size: 0.6, turn: 1 }) }
    // Saturday market at Vestkanttorget, behind the camera side of Kirkeveien.
    kit.box(root, '#cfc8bb', 3.5, 0.03, 0.95, 4.9, 0, 11.75)
    for (let i = 0; i < 4; i++) { const g = kit.group(root, 3.65 + i * 0.84, 0.03, 11.72), c = ['#c8372d', '#3f6b57', '#e2a83c', '#2f5f8f'][i]; kit.box(g, '#a8703f', 0.56, 0.2, 0.3); for (let j = 0; j < 4; j++) { kit.box(g, j % 2 ? '#fff6e4' : c, 0.15, 0.03, 0.46, (j - 1.5) * 0.15, 0.52, 0).rotation.x = -0.2; kit.box(g, ['#e2b04a', '#8a5a9e', '#5b9a63', '#d8573c'][(i + j) % 4], 0.07, 0.07, 0.08, (j - 1.5) * 0.13, 0.2, 0.04) } for (const e of [-1, 1]) kit.rod(g, '#8a6a4a', [e * 0.28, 0, -0.12], [e * 0.28, 0.54, -0.12], 0.014) }
    for (const [x, z, c, turn] of [[3.9, 12.15, '#8a5a9e', 3], [4.7, 12.2, '#e9b23b', 2.7], [6, 12.1, '#5b9a63', -2.8]] as const) figure(root, x, 0.03, z, c, { turn, size: 0.9 })
    // Along the kerb: trees, parked cars, and people on their way.
    for (const x of [-1.9, -0.6, 0.9, 7.2, 8.4]) lime(root, x, 11.45 - 0.05 * Math.max(0, x - 7) * 4, 0.95)
    for (const [x, z, turn, c] of [[-0.2, 12.05, 0.02, '#5b7f9a'], [-1.5, 12.1, 0.02, '#c8372d'], [-4.75, 14.4, 1.25, '#e8e4da'], [-8.05, 11.95, 1.15, '#3f6b57'], [10.35, 7.55, 1.5, '#5d646e'], [10.32, 6.75, 1.55, '#e2b04a']] as const) { const v = kit.car(root, c, x, 0.03, z); v.rotation.y = turn; v.userData.live = false }
    for (const [x, z, c, turn] of [[-3.1, 11.3, '#3b7ea1', 0.6], [-8.0, 8.4, '#d8573c', 1.2], [10, 8.3, '#e9b23b', 0.2], [11.5, 6.6, '#8a5a9e', -0.4], [12.1, 6.85, '#5b9a63', 2.6], [13.3, 6.75, '#e4553d', -2.8], [0.4, 10.9, '#2f6b4a', 2]] as const) figure(root, x, 0.02, z, c, { turn, size: 0.95 })
    for (const [x, z, h] of [[-3.85, 13.6, 1.1], [-3.4, 14.7, 1], [-0.6, 14.75, 1.1], [0.6, 14.7, 0.95], [1.2, 12.1, 0.9], [3.05, 12.55, 0.8], [-4.1, 10.7, 0.95], [-3.3, 12, 0.9]] as const) lime(root, x, z, h)
    for (const [x, z] of [[-4.4, 9.9], [3, 11.15], [7.8, 11.2], [10.2, 5], [-10, 4.2], [-8.6, 10.6], [-12.5, 4.7], [-5.3, 6.6]]) kit.lamp(root, x, z)
    every((t) => {
      const hit = Math.floor(t / 0.95), k = (t / 0.95) % 1, to = hit % 2, z = [-5.6, -4.8]
      shuttle.position.set(lerp(to ? 6.5 : 7.85, to ? 7.85 : 6.5, k), 0.35 + 1.9 * k * (1 - k) * 2, lerp(z[1 - to], z[to], k)); shuttle.rotation.z = (to ? -1 : 1) * (0.5 + 2.2 * k)
      players.forEach((p, i) => { p.position.y = 0.09 * Math.max(0, Math.sin(k * Math.PI)) * (i === to ? k : 0) })
      balls.forEach((b, i) => { const s = t / 1.15 + i * 0.4, u = s % 1, right = Math.floor(s) % 2, a = tennis[i * 2], c = tennis[i * 2 + 1]; b.position.set(lerp(right ? a.f.position.x + 0.15 : c.f.position.x - 0.15, right ? c.f.position.x - 0.15 : a.f.position.x + 0.15, u), 0.09 + 0.3 * Math.abs(Math.cos(u * Math.PI * 1.4)) * (1 - u * 0.4), a.z + (c.z - a.z) * (right ? u : 1 - u)) })
      tennis.forEach(({ f, z }, i) => { f.position.z = z + 0.13 * Math.sin(t * 2.6 + i * 1.7) })
      pack.forEach((g, i) => { const a = t * 1.7 - i * 1.1 + 0.4 * Math.sin(t * 0.7 + i), r = 0.95 + 0.2 * Math.sin(t * 0.9 + i * 2); g.position.set(5.75 + Math.cos(a) * r * 1.2, 0.09 * Math.abs(Math.sin(t * 9 + i)), -12.05 + Math.sin(a) * r * 0.85); g.rotation.y = -a - Math.PI / 2 })
      swans.forEach((g, i) => { const a = t * 0.12 - i * 0.6; g.position.set(4.4 + Math.cos(a) * 1.5, 0.05, 2.35 + Math.sin(a) * 0.4); g.rotation.y = Math.atan2(-Math.cos(a) * 0.4, -Math.sin(a) * 1.5) })
      runners.forEach((p, i) => { const u = (t / 60 + i * 0.016) % 1, d = loop.getTangentAt(u); loop.getPointAt(u, p.g.position); p.g.position.y = 0.03 + 0.04 * Math.abs(Math.sin(t * 9 + i)); p.g.rotation.y = Math.atan2(d.x, d.z); p.walk(t * 9 + i, 0.8) })
      { // On the outside of the bend, so that there is room to pass.
        const far = t * 1.95, u = (far / track + 0.8) % 1, d = loop.getTangentAt(u), g = dash.g; loop.getPointAt(u, g.position); const side = 0.25 - 0.11 * ramp(g.position.z, -0.2, 0.4); g.position.x -= d.z * side; g.position.z += d.x * side; g.position.y = 0.03 + 0.055 * Math.abs(Math.sin(far * 8)); g.rotation.set(0.2, Math.atan2(d.x, d.z), 0, 'YXZ'); dash.walk(far * 8, 1.1); dash.armL.rotation.x -= 0.4; dash.armR.rotation.x -= 0.4
      }
    })

    // ---------- Surprised ----------
    const grove = kit.live(root, -6.45, 0, -1.55), startled = kit.person(grove, 0, 0.42, 0, { ...cast, size: 1.35, turn: 0.45 }); grove.rotation.y = 0.15
    kit.disk(root, gravel, 0.72, 0.03, -6.45, 0, -1.55); kit.box(grove, granite, 0.42, 0.42, 0.42); kit.box(grove, pale, 0.5, 0.06, 0.5); kit.ball(startled.head, bronze, 0.06, 0, 0.1, -0.09)
    startled.g.rotation.x = 0.16
    const diary = kit.live(grove, 0.05, 0.04, 0.6), covers = [-1, 1].map((s) => { const c = kit.live(diary); kit.box(c, '#6f3b3b', 0.24, 0.018, 0.32, s * 0.12); kit.box(c, '#fbf5e4', 0.21, 0.02, 0.28, s * 0.115, 0.016); return c })
    const leaves = Array.from({ length: 9 }, (_, i) => { const l = kit.live(grove); kit.box(l, '#fffaf0', 0.15, 0.006, 0.2); for (let j = 0; j < 4; j++) kit.box(l, '#5b6670', 0.1, 0.008, 0.01, 0, 0, -0.06 + j * 0.04); return { l, a: i * 2.4 } }), hush = kit.live(grove); kit.halo(hush, '#ffd9a0', 2.6, 0, 1, 0.3, { always: true, strength: 0.22 })
    secret('surprised', grove, {
      seconds: 10, solo: true, // not a story for a party
      cues: [[0.3, () => sound.tune('69:2 72 71:2 67 69:4', { bpm: 120, voice: 'glass', vol: 0.08 })], [2, () => sound.hiss({ from: 900, to: 1700, dur: 1.2, vol: 0.05 })], [4, () => sound.tune('64:2 67 71:2 69 64:4', { bpm: 120, voice: 'glass', vol: 0.08 })], [7.9, () => sound.note(57, { voice: 'bell', vol: 0.1, dur: 2 })]],
      play(t) {
        // Her pages were put away for fifty years, and did not disappear.
        const open = hold(t, 0.6, 1.5, 7.2, 8), on = pop(part(t, 0.2, 0.7)) * (1 - ramp(t, 9.2, 9.9)); diary.visible = hush.visible = t > 0.2 && on > 0.01; diary.scale.setScalar(Math.max(0.01, 1.25 * on))
        covers.forEach((c, i) => (c.rotation.z = (i ? 1 : -1) * 1.45 * (1 - open)))
        leaves.forEach(({ l, a }, i) => { const s = 1.4 + i * 0.22, k = ramp(t, s, s + 1.4) * (1 - ramp(t, 5.6 + i * 0.14, 7 + i * 0.14)), w = a + t * 0.75, r = 0.75 * k; l.visible = k > 0.01; l.position.set(0.05 + Math.cos(w) * r, 0.08 + k * (0.75 + 0.1 * i), lerp(0.6, 0.15, k) + Math.sin(w) * r); l.rotation.set(0.5 * Math.sin(t * 2.4 + i) * k, -w, 0.6 * Math.sin(t * 3 + i * 2) * k); l.scale.setScalar(Math.max(0.01, Math.min(1, k * 3))) })
        const look = hold(t, 2.2, 3.4, 7, 8.4); startled.head.rotation.set(0.3 - 0.5 * look, 0, 0)
        startled.armL.rotation.set(-1.15, 0, 0.75); startled.armR.rotation.set(-0.75, 0, -0.65); startled.legL.rotation.x = -0.35; startled.legR.rotation.x = 0.1
      },
      focus: close(0.2), look: [0, 0.85, 0.15], photo: 4.8,
    })

    // ---------- Bygdøy allé ----------
    // The avenue runs roughly north-west to south-east here: local x points up the street, away from the camera.
    const allee = kit.live(root, -10.3, 0, 9.05); allee.rotation.y = (2 * Math.PI) / 3
    for (const [x, z, h] of [[4.9, -0.58, 1.05], [8.2, -0.62, 1.4]]) { const v = allee.localToWorld(new T.Vector3(x, 0, z)); lime(root, v.x, v.z, h, 0, '#4f9347') }
    const chestnuts = [[-3.9, -0.7], [-2.9, 0.75], [2.45, -0.68], [1.9, 0.62], [7.1, -0.64], [4.4, 0.64]].map(([x, z], i) => {
      lime(allee, x, z, 1.45, 0, '#4f9347')
      const g = kit.live(allee, x, 0.95, z)
      // The flowers of a horse chestnut stand up like candles.
      for (let j = 0; j < 13; j++) { const a = j * 2.4, h = 0.1 + 0.9 * (j / 13), r = 0.44 * Math.sqrt(1 - h * h * 0.8); kit.cone(g, j % 4 ? '#fffaf0' : '#ffd3dc', 0.062, 0.24, Math.cos(a) * r, h * 0.42 - 0.04, Math.sin(a) * r, 7) }
      return { g, x, z, wait: 0.4 + i * 0.13 }
    })
    const lady = kit.person(allee, 0, 0.05, 0, { coat: '#8d2f5a', trousers: '#2b2028', hair: '#d9b36a', size: 1.4 }), gent = kit.person(allee, 0, 0.05, 0, { coat: '#28415f', hair: '#3a2a22', skin: '#b98660', size: 1.5 })
    kit.cone(lady.g, '#8d2f5a', 0.16, 0.26, 0, 0.05, 0); kit.disk(lady.head, '#fff1d8', 0.17, 0.02, 0, 0.13, 0); kit.disk(lady.head, '#fff1d8', 0.08, 0.09, 0, 0.14, 0, 0.07); kit.ring(lady.g, '#ffffff', 0.07, 0.03, 0, 0.34, 0).rotation.x = Math.PI / 2
    kit.disk(gent.head, '#1b1922', 0.12, 0.015, 0, 0.125, 0); kit.ball(gent.head, '#1b1922', 0.085, 0, 0.14, 0, 0.075); kit.rod(gent.g, '#e2b04a', [0, 0.33, 0.07], [0, 0.22, 0.1], 0.018)
    const pooch = (c: string, long = false) => {
      const g = kit.live(allee), l = long ? 0.17 : 0.09
      kit.ball(g, c, l, 0, 0.13, 0, 0.065, 0.06); kit.ball(g, c, 0.062, l + 0.02, 0.21, 0); kit.ball(g, c, 0.035, l + 0.08, 0.195, 0); kit.ball(g, '#1f1a22', 0.014, l + 0.115, 0.2, 0)
      for (const s of [-1, 1]) { kit.ball(g, long ? '#5a3420' : '#ffffff', 0.032, l, 0.2, s * 0.06, 0.05); for (const u of [-0.65, 0.65]) kit.rod(g, c, [u * l, 0.1, s * 0.035], [u * l, 0, s * 0.035], 0.018) }
      kit.rod(g, c, [-l, 0.15, 0], [-l - 0.07, 0.26, 0], 0.014); if (!long) kit.ball(g, c, 0.035, -l - 0.07, 0.27, 0)
      g.scale.setScalar(1.45)
      return g
    }
    const dogs = [pooch('#fbf6ec'), pooch('#f3d9c0'), pooch('#fbf6ec'), pooch('#8a4f2c', true)], leads = dogs.map(() => { const g = kit.live(allee); kit.rod(g, '#c8372d', [0, 0, 0], [0, 0, 1], 0.012); return g })
    const meet = new T.Vector3(0, 0.05, 0), hand = new T.Vector3(), collar = new T.Vector3()
    const bark = () => { sound.glide(700, 420, { dur: 0.09, type: 'square', vol: 0.05 }); sound.glide(760, 450, { dur: 0.09, type: 'square', vol: 0.05, delay: 0.16 }) }
    act('villas', allee, {
      seconds: 10.5,
      cues: [[0.4, () => sound.tune('72:.5 74:.5 76:.5 79:.5 81:.5 84', { bpm: 280, voice: 'glass', vol: 0.08 })], [2.7, bark], [3, bark], [3.6, () => sound.glide(300, 1100, { dur: 1.5, vol: 0.06 })], [5.2, () => { sound.note(50, { voice: 'wood', vol: 0.2 }); sound.tune('60:1 67:.5 67:.5 72:1 67:.5 67:.5 65:1 69:.5 69:.5 74:1 69:.5 69:.5 67:1 71:.5 71:.5 72:3', { bpm: 210, vol: 0.1 }) }], ...Array.from({ length: 9 }, (_, i): [number, () => void] => [5.3 + i * 0.5, () => sparks.burst(allee.localToWorld(new T.Vector3(0.5 * Math.sin(i * 2), 1.75, 0)), { n: 7, colors: ['#fffaf0', '#ffd3dc'], up: 0.2, speed: 0.7, gravity: 0.7, life: 1.9, size: 0.045, spread: 0.5 })])],
      play(t) {
        const on = t > 0 && t < 10.3
        for (const c of chestnuts) { const k = pop(part(t, c.wait, c.wait + 0.6)) * (1 - ramp(t, 9.7, 10.3)); c.g.visible = t > 0 && k > 0.01; c.g.scale.setScalar(Math.max(0.01, k)) }
        for (const o of [lady.g, gent.g, ...dogs, ...leads]) o.visible = on
        // They stroll, the dogs meet, and the leads do the rest.
        const near = ramp(t, 0.3, 3), knot = ramp(t, 3.2, 5.1), dance = hold(t, 5.1, 5.5, 9.2, 9.6), away = ramp(t, 9.2, 10.3), gap = lerp(lerp(2.4, 0.62, near), 0.17, knot) + 1.9 * away, w = (t - 5.1) * 2.6 * (t > 5.1 && t < 9.4 ? 1 : 0), turn = t < 5.1 ? 0 : t < 9.4 ? w : TAU * 2
        const walks = (near > 0 && near < 1) || away > 0
        lady.g.position.set(meet.x - Math.cos(turn) * gap, 0.05, meet.z + Math.sin(turn) * gap); gent.g.position.set(meet.x + Math.cos(turn) * gap, 0.05, meet.z - Math.sin(turn) * gap)
        const flip = away > 0 ? Math.PI : 0
        lady.g.rotation.y = Math.PI / 2 + turn + flip; gent.g.rotation.y = -Math.PI / 2 + turn + flip
        lady.walk(walks ? t * 9 : dance * t * 7, 0.45); gent.walk(walks ? t * 9 + 2 : dance * t * 7, 0.45)
        lady.armR.rotation.x = -0.9; gent.armR.rotation.x = -0.9; lady.armL.rotation.z = -1.7 * dance; gent.armR.rotation.z = 1.7 * dance; lady.armR.rotation.z = 0; gent.armL.rotation.z = 0
        dogs.forEach((d, i) => {
          const hers = i < 3, side = hers ? 1 : -1, owner = hers ? lady : gent, a = (hers ? Math.PI : 0) + i * 0.5 + knot * TAU * 1.5 * side
          const sx = owner.g.position.x + side * (0.45 + (i % 3) * 0.12) * (away > 0 ? -1 : 1), sz = meet.z + (hers ? (i - 1) * 0.16 : 0.1), run = hold(t, 3, 3.4, 9.2, 9.6)
          const seat = ramp(t, 5.1, 5.5), r = lerp(0.52, 0.8, seat), aa = lerp(a, [2.3, 1.75, 0.95, 0.35][i], seat)
          d.position.set(lerp(sx, meet.x + Math.cos(aa) * r, run), 0.05 + 0.06 * Math.abs(Math.sin(t * 13 + i)) * (1 - seat * (away > 0 ? 0 : 1)), lerp(sz, meet.z + Math.sin(aa) * r * 0.62, run))
          d.rotation.y = away > 0 ? (side > 0 ? Math.PI : 0) : seat > 0 ? Math.atan2(d.position.z - meet.z, meet.x - d.position.x) : run > 0.5 ? -a - side * Math.PI / 2 : side > 0 ? 0 : Math.PI
          d.rotation.z = 0.35 * seat * (1 - ramp(t, 9.2, 9.4))
          hand.copy(owner.g.position).add(collar.set(0, 0.42, 0)); collar.copy(d.position); collar.y += 0.27
          const lead = leads[i]; lead.position.copy(hand); lead.scale.z = Math.max(0.01, hand.distanceTo(collar)); lead.lookAt(allee.localToWorld(collar)); lead.visible = on && t < 5.2
        })
      },
      focus: close(0.25), look: [0, 0.75, 0],
    })

    // ---------- Frognerbadet ----------
    const bad = kit.live(root, 7.2, 0, 4.4), concrete = '#eef0ea'
    kit.box(bad, '#e2ddd0', 2.75, 0.1, 1.85, 0, 0, 0); kit.box(bad, '#ffffff', 2.4, 0.13, 1.42, 0, 0, 0.05); kit.box(bad, kit.water('#2fa9cf', '#b4f0f5'), 2.26, 0.145, 1.28, 0, 0, 0.05)
    const tall = 2.75, stand = 1.55
    kit.box(bad, concrete, 0.2, tall, 0.36, stand, 0, -0.1); kit.rod(bad, '#4d9cc0', [stand + 0.38, 0, -0.1], [stand + 0.1, tall, -0.1], 0.03)
    ;[[0.4, 0.55], [0.9, 0.7], [1.45, 0.62], [2, 0.78], [tall, 1]].forEach(([y, len], i) => { kit.box(bad, i % 2 ? '#4db3d6' : concrete, len, 0.07, 0.42, stand - len / 2 + 0.1, y, -0.1); for (const s of [-1, 1]) kit.rod(bad, '#4d9cc0', [stand - len / 2, y + 0.2, -0.1 + s * 0.2], [stand + 0.1, y + 0.2, -0.1 + s * 0.2], 0.014) })
    for (const [x, z, c] of [[-0.8, 0.45, '#ff8f4a'], [-0.35, 0.5, '#ffd24a']] as const) { kit.ring(bad, c, 0.11, 0.04, x, 0.16, z).rotation.x = Math.PI / 2; kit.ball(bad, '#e9b48c', 0.075, x, 0.24, z) }
    const diver = kit.live(bad), flat = kit.live(diver), body = kit.person(flat, 0, 0, 0, { coat: '#f0c09a', trousers: '#e0342f', skin: '#f0c09a', hair: '#e2b04a', size: 1.35 })
    diver.rotation.y = -Math.PI / 2
    kit.disk(body.g, '#e0342f', 0.107, 0.08, 0, 0.135, 0, 0.1)
    const jury = ['#3b7ea1', '#e9b23b', '#8a5a9e'].map((coat, i) => { const p = kit.person(bad, -0.95 + i * 0.46, 0.1, -0.78, { coat, hat: '#ffffff', size: 1.05 }), card = kit.live(p.g, 0, 0.72, 0.1); kit.box(card, '#ffffff', i === 2 ? 0.5 : 0.3, 0.27, 0.02, 0, -0.135, -0.015); kit.sign(card, ['10', '10', 'OUCH'][i], i === 2 ? 0.17 : 0.17, 0, 0, 0, { bg: '#ffffff', ink: '#c8372d', font: '900 100px Arial, sans-serif' }); return { p, card } })
    const wave = kit.live(bad, -0.15, 0.13, 0.05); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; kit.cone(wave, i % 2 ? '#d9f6fb' : '#8fdcec', 0.13, 0.9 + 0.35 * dice(i), Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 7).rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35) }
    const eye = kit.live(bad) // what the camera follows: him, and then the pool
    const splash = () => { sound.hiss({ from: 1600, to: 200, dur: 1.1, vol: 0.4 }); sound.note(33, { voice: 'wood', vol: 0.4, dur: 0.3 }); for (let i = 0; i < 3; i++) sparks.burst(bad.localToWorld(new T.Vector3(-0.15, 0.3, 0.05)), { n: 32, colors: ['#ffffff', '#b4f0f5', '#6fd0e6'], up: 2.4 + i, speed: 1.2 + i * 0.4, size: 0.07, life: 1.3 }) }
    secret('dods', bad, {
      seconds: 9,
      cues: [[0.3, () => sound.tune('48:.25 48:.25 48:.25 48:.25 48:.25 48:.25 48:.25 48:.25', { bpm: 130, voice: 'wood', vol: 0.14 })], [1.4, () => sound.glide(300, 900, { dur: 0.5, vol: 0.07 })], [1.9, () => sound.glide(900, 260, { dur: 2, vol: 0.07 })], [3.95, splash], [5.4, () => sound.note(79, { vol: 0.14 })], [5.75, () => sound.note(79, { vol: 0.14 })], [6.1, () => sound.tune('55:.5 48:2', { bpm: 200, voice: 'brass', vol: 0.09 })]],
      play(t) {
        eye.position.set(0.25, lerp(tall + 0.1, 0.85, ramp(t, 2.9, 3.9)), 0)
        const top = tall + 0.07, runup = ramp(t, 0.8, 1.4), fly = part(t, 1.4, 3.95), up = part(t, 4.7, 5.1), gone = t > 3.95 && t < 4.7
        // Hangs in the air far longer than anybody should.
        const drop = fly < 0.7 ? 0.16 * fly * fly : lerp(0.0784, 1, ((fly - 0.7) / 0.3) ** 1.5), x = lerp(lerp(1.35, 0.62, runup), -0.15, ramp(fly, 0, 0.9))
        const tuck = ramp(t, 3.42, 3.62) * (1 - ramp(t, 4.6, 4.7)), star = hold(t, 1.45, 1.8, 3.4, 3.6)
        diver.position.set(x, t < 1.4 ? top + 0.09 * hop(t, 0.3, 0.55) + 0.09 * hop(t, 0.55, 0.8) : lerp(top, 0.15, drop) + 0.25 * Math.sin(Math.PI * Math.min(1, fly / 0.8)), -0.1)
        if (t > 4.7) diver.position.set(-0.15, lerp(-0.6, -0.12, pop(up)), 0.2)
        if (t > 8.4) diver.position.set(1.35, top, -0.1)
        const h = 0.34 * Math.max(star, tuck)
        flat.position.y = h; flat.rotation.x = (Math.PI / 2 + 0.08 * Math.sin(t * 9)) * star + 0.5 * tuck; body.g.position.y = -h
        diver.rotation.y = -Math.PI / 2 + (t > 4.7 && t < 8.4 ? 1.9 : 0); diver.visible = !gone; diver.rotation.x = 0.85 * star // tilted so that the whole starfish shows
        body.walk(t > 0.8 && t < 1.4 ? t * 18 : 0)
        const cheer = hold(t, 4.9, 5.1, 8, 8.3)
        body.armL.rotation.z = -1.9 * star - 2.6 * cheer; body.armR.rotation.z = 1.9 * star + (2.6 + 0.3 * Math.sin(t * 10)) * cheer
        body.legL.rotation.z = -0.65 * star; body.legR.rotation.z = 0.65 * star
        if (tuck > 0) { body.legL.rotation.x = body.legR.rotation.x = -2 * tuck; body.armL.rotation.x = body.armR.rotation.x = -1.7 * tuck }
        const s = part(t, 3.95, 4.2) * (1 - ramp(t, 4.3, 5)); wave.visible = s > 0; wave.scale.set(1 + 0.7 * part(t, 3.95, 5), Math.max(0.01, 1.35 * s), 1 + 0.7 * part(t, 3.95, 5))
        jury.forEach(({ p, card }, i) => { p.g.visible = t > 0.1 && t < 8.6; const k = pop(part(t, 5.4 + i * 0.35, 5.65 + i * 0.35)); card.visible = k > 0; card.scale.setScalar(Math.max(0.01, k)); p.armL.rotation.z = -2.7 * part(k, 0, 1) - 2.2 * hold(t, 3.95, 4, 4.8, 5); p.armR.rotation.z = -p.armL.rotation.z; p.g.rotation.x = -0.4 * hold(t, 3.95, 4.05, 4.6, 4.9); p.head.rotation.x = -0.45 * hold(t, 0.6, 1, 3, 3.9) })
      },
      idle(t) { diver.position.y = tall + 0.07 + 0.05 * Math.abs(Math.sin(t * 3)); body.armL.rotation.z = -0.5 - 0.5 * Math.sin(t * 3) ** 2; body.armR.rotation.z = -body.armL.rotation.z },
      focus: close(0.25), look: eye, photo: 2.6,
    })

    // ---------- the summer of 1914 ----------
    const FX = 3.65, FZ = 7, fair = kit.live(root, FX, 0, FZ)
    const post = kit.group(fair, -2.35, 0, 1.1)
    kit.disk(post, '#3f6b57', 0.27, 0.12); kit.disk(post, '#f3e6c4', 0.22, 0.75, 0, 0.12, 0); kit.disk(post, '#3f6b57', 0.28, 0.07, 0, 0.87, 0); kit.lathe(post, '#3f6b57', [[0.26, 0], [0.2, 0.12], [0.05, 0.2], [0, 0.32]], 0, 0.94, 0)
    const poster = kit.group(post); poster.rotation.y = 0.35; kit.box(poster, '#c8372d', 0.36, 0.5, 0.02, 0, 0.23, 0.215); kit.sign(poster, '1914', 0.12, 0, 0.55, 0.23, { bg: '#c8372d', ink: '#fff6df' }); kit.ring(poster, '#fff6df', 0.075, 0.012, 0, 0.36, 0.23)
    const rails = kit.live(fair), wheelBase = kit.live(fair, 0.1, 0, -0.1), booths = [[-1.25, -0.15, '#3b7ea1'], [1.25, 0.1, '#c8372d'], [-0.75, 0.72, '#e2b04a']].map(([x, z, c]) => { const g = kit.live(fair, x as number, 0, z as number); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(g, i % 2 ? '#fff6df' : (c as string), 0.17, 0.32, 0.03, Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2).rotation.y = a } kit.cone(g, c as string, 0.33, 0.3, 0, 0.32, 0, 8); kit.ball(g, kit.glow('#ffd58a', '#fff3d6'), 0.04, 0, 0.64, 0); return g })
    const course = new T.CatmullRomCurve3(([[-2.1, 0.5, -0.6], [-1.35, 0.35, 0.45], [-0.2, 1, 1.2], [0.9, 0.35, 1.3], [1.75, 0.75, 1], [2.05, 0.4, 0.1], [1.5, 1.2, -0.8], [0.2, 2.05, -1.05], [-1.2, 1.45, -1.1]] as const).map((v) => new T.Vector3(...v)), true)
    for (const o of [-0.09, 0.09]) { const pts = Array.from({ length: 34 }, (_, i): [number, number, number] => { const p = course.getPointAt(i / 34), d = course.getTangentAt(i / 34), n = Math.hypot(d.x, d.z); return [p.x + (d.z / n) * o, p.y, p.z - (d.x / n) * o] }); kit.tube(rails, '#fff6df', pts, 0.022, true) }
    for (let i = 0; i < 26; i++) { const p = course.getPointAt(i / 26), q = course.getPointAt(((i + 1) % 26) / 26); kit.rod(rails, '#a8713f', [p.x, 0, p.z], [p.x, p.y, p.z], 0.022); kit.rod(rails, '#c08a52', [p.x, p.y * 0.35, p.z], [q.x, q.y * 0.92, q.z], 0.014); if (i % 2) kit.ball(rails, kit.glow('#ffd58a', '#ffe9b0'), 0.035, p.x, p.y + 0.05, p.z) }
    wheelBase.rotation.y = 0.35
    for (const s of [-1, 1]) { kit.rod(wheelBase, '#c8372d', [s * 0.45, 0, 0], [0, 1.3, 0.05], 0.035) }
    const wheel = kit.live(wheelBase, 0, 1.3, 0); kit.ring(wheel, '#fff6df', 0.88, 0.03, 0, 0, 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, x = Math.cos(a) * 0.88, y = Math.sin(a) * 0.88; kit.rod(wheel, '#fff6df', [0, 0, 0], [x, y, 0], 0.016); kit.ball(wheel, ['#c8372d', '#e2b04a', '#3b7ea1', '#5b9a63'][i % 4], 0.12, x, y, 0.02, 0.1); kit.ball(wheel, kit.glow('#ffd58a', '#ffe9b0'), 0.035, x * 1.1, y * 1.1, 0) }
    const cars = [0, 1, 2].map((i) => { const g = kit.live(fair); kit.box(g, i ? '#3b7ea1' : '#c8372d', 0.23, 0.13, 0.3, 0, 0.02, 0); kit.box(g, '#e2b04a', 0.25, 0.03, 0.32, 0, 0.13, 0); return g })
    const rider = kit.person(fair, 0, 0, 0, { coat: '#26242e', hair: '#3a2a22', size: 1.15 })
    for (const i of [1, 2]) { const g = kit.live(cars[i], 0, 0.08, 0); kit.lathe(g, ['', '#e9b23b', '#d977a0'][i], [[0, 0], [0.11, 0], [0.08, 0.2], [0, 0.23]]); kit.ball(g, '#f0c09a', 0.09, 0, 0.3, 0); kit.disk(g, '#fff1d8', 0.14, 0.02, 0, 0.36, 0); for (const s of [-1, 1]) kit.rod(g, ['', '#e9b23b', '#d977a0'][i], [s * 0.08, 0.18, 0], [s * 0.18, 0.42, 0], 0.026) }
    kit.disk(rider.head, '#f0dba0', 0.14, 0.018, 0, 0.12, 0); kit.disk(rider.head, '#f0dba0', 0.08, 0.06, 0, 0.13, 0)
    const rise = (y: number) => () => { sound.glide(140 + y * 60, 500 + y * 120, { dur: 0.3, type: 'triangle', vol: 0.1 }); sound.note(48 + y * 3, { voice: 'wood', vol: 0.2 }) }
    const spin = (t: number) => { const s = Math.max(0, Math.min(t, 8.2) - 2); return 0.52 + s * 0.2 + 0.035 * Math.sin(s * 3) }, lawn = new T.Vector3(0.55, 0.02, 1.05), fallFrom = new T.Vector3()
    secret('fair1914', fair, {
      seconds: 11.5,
      cues: [[0.2, () => sound.tune('60:.5 64:.5 67:.5 72', { bpm: 260, voice: 'brass', vol: 0.08 })], [0.4, rise(0)], [0.8, rise(1)], [1.1, rise(2)], [1.4, rise(3)], [2, () => sound.tune('67:.5 72:.5 76:.5 72:.5 74:.5 77:.5 74:.5 71:.5 67:.5 71:.5 74:.5 71:.5 72:.5 76:.5 79:.5 76:.5 77:.5 81:.5 77:.5 74:.5 71:.5 74:.5 72:2', { bpm: 235, voice: 'organ', vol: 0.1 })], [4, () => sound.glide(700, 1300, { dur: 0.7, vol: 0.05 })], [6.2, () => sound.glide(800, 1500, { dur: 0.7, vol: 0.05 })], [8.3, () => sound.glide(500, 90, { dur: 0.7, type: 'triangle', vol: 0.12 })], [9.05, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sparks.burst([FX + lawn.x, 0.1, FZ + lawn.z], { n: 16, colors: ['#93c06c', '#ffffff'], up: 1 }) }], [9.8, () => sound.tune('67 62', { bpm: 200, voice: 'wood', vol: 0.14 })]],
      play(t) {
        const up = (a: number, b: number) => Math.max(0.001, pop(part(t, a, a + 0.6)) * (1 - ramp(t, b, b + 0.5)))
        const grow = (g: T.Object3D, k: number, all = false) => { g.visible = t > 0 && k > 0.002; g.scale.set(all ? k : 1, k, all ? k : 1) }
        booths.forEach((g, i) => grow(g, up(0.4 + i * 0.15, 8.4), true)); grow(rails, up(1.1, 8.3)); grow(wheelBase, up(0.8, 8.5), true)
        wheel.rotation.z = -t * 0.7
        const at = (i: number, o: T.Object3D) => { const u = (spin(t) - i * 0.034 + 1) % 1, p = course.getPointAt(u), d = course.getTangentAt(u); o.position.copy(p); o.rotation.order = 'YXZ'; o.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), 0) }
        cars.forEach((g, i) => { at(i, g); g.visible = t > 1.7 && t < 8.3; g.scale.setScalar(Math.max(0.01, pop(part(t, 1.7, 2)))) })
        // The fair folds away, and leaves one passenger sitting on the grass.
        rider.g.visible = t > 1.7 && t < 11.3; at(0, rider.g)
        const f = part(t, 8.75, 9.05), stay = ramp(t, 10.1, 10.4), leave = part(t, 10.5, 11.3)
        if (t < 8.75) rider.g.position.y += 0.02
        else { fallFrom.copy(rider.g.position); rider.g.position.lerpVectors(fallFrom, lawn, f); rider.g.position.y = lerp(fallFrom.y, 0.02, f * f) }
        if (t > 8.3) rider.g.rotation.set(0, 0.35, 0)
        const sit = t < 10.1 ? 1 : 1 - stay
        if (t > 9.04) rider.g.position.y = 0.02 - 0.14 * sit + 0.16 * hop(t, 9.05, 9.25)
        if (leave > 0) { rider.g.position.x += leave * 1.3; rider.g.rotation.y = Math.PI / 2 }
        rider.legL.rotation.x = rider.legR.rotation.x = -1.5 * sit; rider.armL.rotation.x = rider.armR.rotation.x = 0
        if (leave > 0) rider.walk(t * 14)
        const thrill = t < 9 ? 1 : 0; rider.armL.rotation.z = -2.6 * thrill - 0.3 * boing(t, 9, 10); rider.armR.rotation.z = 2.6 * thrill
        rider.head.rotation.y = 0.9 * Math.sin((t - 9.2) * 5) * hold(t, 9.2, 9.4, 10, 10.2)
      },
      focus: close(0.36), look: [0, 0.95, 0.2], photo: 4.6,
    })

    // ---------- Ibsen: Arbins gate is two kilometres off, behind the camera ----------
    const lane = new T.CatmullRomCurve3([[-2.2, 15.4], [-0.9, 14.1], [0.7, 13.5], [1.9, 12.5], [2.4, 11]].map(([x, z]) => new T.Vector3(x, 0.04, z)))
    kit.path(root, street, [[-2.2, 15.4], [-0.9, 14.1], [0.7, 13.5], [1.9, 12.5], [2.4, 11], [2.45, 10.6]], 0.4, { y: 0.032 })
    const ibsen = kit.person(root, 0, 0, 0, { coat: '#26242e', trousers: '#26242e', hair: '#f4f1ea', size: 1 })
    kit.disk(ibsen.head, '#1b1922', 0.125, 0.015, 0, 0.135, 0); kit.disk(ibsen.head, '#1b1922', 0.075, 0.16, 0, 0.14, 0, 0.085); for (const s of [-1, 1]) kit.ball(ibsen.head, '#f4f1ea', 0.05, s * 0.075, 0.03, 0.02, 0.06, 0.05); kit.ring(ibsen.head, '#d9a53c', 0.02, 0.004, 0.032, 0.07, 0.088); kit.rod(ibsen.armR, '#5a3a22', [0.03, -0.15, 0.02], [0.03, -0.31, 0.05], 0.01)
    const watch = kit.live(ibsen.g, 0, 0.95, 0); const dial = kit.disk(watch, '#d9a53c', 0.26, 0.05, 0, 0, 0); dial.rotation.x = Math.PI / 2; kit.disk(watch, '#fffdf4', 0.22, 0.06, 0, 0, 0).rotation.x = Math.PI / 2; kit.ring(watch, '#d9a53c', 0.05, 0.015, 0, 0.31, 0.02)
    for (let i = 0; i < 12; i++) kit.box(watch, '#26242e', 0.012, 0.03, 0.01, Math.sin((i / 12) * TAU) * 0.185, Math.cos((i / 12) * TAU) * 0.185 - 0.015, 0.06)
    const hands = [0.11, 0.17].map((l) => { const m = kit.live(watch, 0, 0, 0.07); kit.box(m, '#26242e', 0.018, l, 0.012); return m })
    let pace = 0
    every((_, dt) => { if (!watch.visible) pace += dt })
    const stroll = () => { const k = 0.5 - 0.5 * Math.cos(pace * 0.11), way = Math.sin(pace * 0.11) > 0 ? 1 : -1, d = lane.getTangentAt(k); lane.getPointAt(k, ibsen.g.position); ibsen.g.rotation.y = Math.atan2(d.x * way, d.z * way); ibsen.walk(pace * 4.4, 0.4) }
    secret('ibsen', ibsen.g, {
      seconds: 7,
      cues: [...Array.from({ length: 10 }, (_, i): [number, () => void] => [0.4 + i * 0.25, () => sound.note(i % 2 ? 84 : 88, { voice: 'wood', dur: 0.06, vol: 0.12 })]), ...[0, 1, 2, 3].map((i): [number, () => void] => [3 + i * 0.6, () => sound.note(55, { vol: 0.16, dur: 1.1 })]), [5.4, () => sparks.burst(ibsen.g.position.clone().setY(1), { n: 26, colors: ['#d9a53c', '#fffdf4'] })]],
      play(t) {
        const k = pop(part(t, 0.2, 0.6)) * (1 - ramp(t, 6.3, 6.8))
        watch.visible = t > 0.2; watch.scale.setScalar(Math.max(0.01, k * 1.5))
        if (t > 0) { ibsen.walk(0); ibsen.g.rotation.y = 0.35; ibsen.armL.rotation.x = -1.9; ibsen.head.rotation.x = -0.35 * k }
        else ibsen.head.rotation.x = 0
        // It lands on twelve, naturally.
        hands[1].rotation.z = -TAU * 5 * ramp(t, 0.4, 3); hands[0].rotation.z = -TAU * (1 - 5 / 12 + (5 / 12) * ramp(t, 0.4, 3))
        ibsen.armR.rotation.z = 0.9 * hold(t, 4.6, 5, 5.8, 6.2)
      },
      idle: stroll, focus: close(0.27), look: [0, 0.8, 0], photo: 3.4,
    })
  },
})
