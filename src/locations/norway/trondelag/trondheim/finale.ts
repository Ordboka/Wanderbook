import * as T from 'three'
import { TAU, dice, hold, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'

/** From gold to blue, as the name goes from left to right. */
const HUES = ['#ffd76a', '#ffb01f', '#ff8a1f', '#ff6a1f', '#f0262f', '#7a35d8', '#2f55e8', '#3fb8e8']
/** The middle of the window in the west front of the cathedral, on the model, and how big it is there. It looks straight west. */
const WINDOW = new T.Vector3(-4.262, 1.745, 2.1), SMALL = 0.262, WEST = -Math.PI / 2

export default defineFinale({
  text: 'The great rose window of Nidaros Cathedral is made of more than 10,000 pieces of painted glass, and is the masterpiece of the artist Gabriel Kielland. It sits in the west front, so it is the evening sun that lights it up.',
  source: 'https://en.wikipedia.org/wiki/Nidaros_Cathedral_West_Front',

  // The slow one: the glass comes out of the window in the cathedral and opens in the sky, falls like petals, and the petals know how to spell. Then every piece goes back to where it was.
  show({ kit, root, sound, works, sky, facing, reach, perform }) {
    const from = WINDOW, R = reach * 0.34, jar = new Map<string, T.MeshBasicMaterial>()
    const glass = (color: string, opacity = 0.8) => new T.MeshBasicMaterial({ color, transparent: true, opacity, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
    const paint = (c: string) => { if (!jar.has(c)) jar.set(c, glass(c)); return jar.get(c)! }
    /** One pane, pointing up, with its middle in the middle. */
    const petal = (long: number, wide: number) => { const s = new T.Shape(), a = -long * R / 2, b = -a, w = wide * R; s.moveTo(0, a); s.bezierCurveTo(-w, lerp(a, b, 0.35), -w, b, 0, b); s.bezierCurveTo(w, b, w, lerp(a, b, 0.35), 0, a); return new T.ShapeGeometry(s, 7) }
    const rose = kit.live(root), panes: { g: T.Group; a: number; r: number; ring: number; seed: number; glow: T.Object3D; wide: number; long: number; hue: number; twin: boolean; x: number; y: number; tilt: number; go: number }[] = []
    const pane = (shape: T.BufferGeometry, c: string, a: number, r: number, ring: number, twin = false) => {
      const g = kit.live(rose), glow = kit.live(root)
      shape.computeBoundingBox()
      const { min, max } = shape.boundingBox!
      kit.mesh(g, shape, paint(c))
      if (!twin) kit.halo(glow, c, reach * (r ? 0.17 : 0.5), 0, 0, 0, { always: true, strength: 0.7 }).material.depthTest = false
      panes.push({ g, glow, a, r, ring, seed: panes.length, wide: max.x - min.x, long: max.y - min.y, hue: HUES.indexOf(c), twin, x: 0, y: 0, tilt: 0, go: 0 })
    }
    const ring = (n: number, r: number, shape: T.BufferGeometry, colors: string[], off = 0) => { const k = (panes.at(-1)?.ring ?? -1) + 1; for (let i = 0; i < n; i++) pane(shape, colors[i % colors.length], ((i + off) / n) * TAU, r * R, k) }
    ring(1, 0, new T.CircleGeometry(0.13 * R, 24), ['#fff0b8'])
    ring(8, 0.29, petal(0.26, 0.085), ['#ffb01f', '#ff6a1f'])
    ring(16, 0.54, petal(0.28, 0.075), ['#f0262f', '#ff8a1f'], 0.5)
    ring(16, 0.805, petal(0.29, 0.105), ['#2f55e8', '#7a35d8'])
    ring(32, 1.03, new T.CircleGeometry(0.045 * R, 12), ['#ffd76a', '#3fb8e8'], 0.5)
    // Every petal has a place in the name. There are more places than petals, so some of them turn out to be two.
    const name = spell('TRONDHEIM', { sky, facing, reach }), places = dots(name.strokes, 0.185), whole = panes.length
    for (let i = 0; panes.length <= places.length; i++) { const p = panes[1 + ((i * 7) % (whole - 1))]; pane((p.g.children[0] as T.Mesh).geometry, HUES[p.hue], p.a, p.r, p.ring, true) }
    const FALL = 6.3, LANDED = 10.7
    ;[...panes.slice(1)].sort((a, b) => a.hue - b.hue || a.seed - b.seed).forEach((p, i, { length }) => { const spot = places[Math.min(i, places.length - 1)]; Object.assign(p, { x: spot.x, y: spot.y, tilt: spot.turn - Math.PI / 2, go: FALL + 1.9 * (i / length) + 0.5 * dice(p.seed) }) })
    // While the glass is out, there is a hole where it was.
    const hole = kit.live(root, from.x + 0.022, from.y, from.z); hole.rotation.y = WEST
    kit.disk(hole, '#141a2c', 0.285, 0.012).rotation.x = Math.PI / 2; kit.ring(hole, '#c9d3cd', 0.285, 0.022)
    const flare = kit.halo(root, '#ffc27a', 3.2, from.x - 0.15, from.y, from.z, { always: true, strength: 0.75 })
    const beam = kit.live(root), mist = glass('#ffb45e', 0.09)
    kit.mesh(beam, new T.CylinderGeometry(R * 0.95, 0.25, 1, 32, 1, true).translate(0, 0.5, 0), mist)

    /** When each ring lights up in the wall, and when it leaves. */
    const WAKE = [0.35, 0.65, 0.95, 1.25, 1.55], OUT = [2.1, 2.2, 2.32, 2.46, 2.6], OPEN = OUT.map((s, i) => s + 1.7 + 0.3 * i), LET_GO = 13.9, BACK = 16.9, END = 18.8, tiny = SMALL / (1.075 * R)
    const chords = [[43, 50, 55], [45, 52, 57, 60], [47, 54, 59, 62], [48, 55, 60, 64], [43, 55, 62, 67, 71]], psalm = [[48, 55, 64, 72], [45, 52, 60, 69], [41, 53, 60, 65], [43, 50, 59, 67], [48, 55, 60, 64]]
    const bell = (at: number, n: number, vol = 0.17): Cue => [at, () => { sound.note(n, { voice: 'bell', dur: 2.6, vol }); sound.note(n - 12, { voice: 'bell', dur: 2.8, vol: vol * 0.7 }) }]
    const middle = () => sky(0, 0.5), up = new T.Vector3(0, 1, 0), way = new T.Vector3(), west = new T.Vector3(), slot = new T.Quaternion(), tip = new T.Euler()
    return {
      seconds: END,
      cues: [
        bell(0.05, 55), ...OPEN.map((s, i) => bell(s, [55, 60, 62, 64, 67][i])), bell(5.6, 72), bell(6, 71), bell(BACK, 60, 0.15),
        ...WAKE.map((s, i): Cue => [s, () => { sound.note([67, 72, 76, 79, 84][i], { voice: 'glass', dur: 1.2, vol: 0.09 }); sound.note([43, 50, 55, 59, 62][i], { voice: 'organ', dur: 2.2 - i * 0.25, vol: 0.045 }) }]), [OUT[0] - 0.1, () => { sound.hiss({ from: 400, to: 2200, dur: 2, vol: 0.06 }); sound.glide(196, 392, { dur: 1.9, vol: 0.05, type: 'triangle' }) }],
        ...Array.from({ length: 12 }, (_, i): Cue => [LET_GO + 1.4 + i * 0.13, () => sound.note([91, 88, 86, 84, 83, 79, 76, 74, 72, 71, 67, 64][i], { voice: 'glass', dur: 0.6, vol: 0.06 })]), [BACK, () => { ;[48, 55, 60, 64, 72].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.06 })); works.burst(from.clone().setX(from.x - 0.1), { n: 26, r: 1.1, colors: ['#ffe9a8', '#ffb347'], size: 0.09, life: 0.9 }) }],
        ...OPEN.map((s, i): Cue => [s, () => { chords[i].forEach((n) => sound.note(n, { voice: 'organ', dur: i === 4 ? 1.9 : 0.85, vol: 0.075 })); works.burst(middle(), { n: 40 + i * 25, r: R * [0.2, 0.5, 0.75, 1, 1.35][i], colors: ['#ffe9a8', '#ffb347'], size: reach * 0.008, life: 1.1 }) }]),
        ...psalm.slice(0, 4).map((c, i): Cue => [5.7 + i * 1.25, () => c.forEach((n) => sound.note(n, { voice: 'organ', dur: 1.45, vol: 0.06 }))]),
        ...panes.filter((p) => p.seed % 4 === 1).map((p): Cue => [p.go + 1.9, () => sound.note([72, 74, 76, 79, 81, 84][Math.floor((p.go - FALL) * 2.4) % 6], { voice: 'glass', dur: 0.8, vol: 0.04 })]),
        // All there. Every bell in the tower.
        [LANDED, () => {
          perform('monk', 'bridge', 'bakklandet', 'wharves')
          ;[36, 48, 55, 60, 64, 67].forEach((n) => sound.note(n, { voice: 'organ', dur: 3.2, vol: 0.075 }))
          for (const [n, delay] of [[60, 0], [67, 0.3], [72, 0.6], [76, 0.9], [67, 1.2], [72, 1.5], [79, 1.8], [84, 2.1]]) sound.note(n, { voice: 'bell', dur: 2.4, vol: 0.13, delay })
        }],
        bell(LET_GO + 0.1, 48, 0.2), [LET_GO + 0.4, () => sound.tune('84:1 79:1 76:1 72:4', { bpm: 170, voice: 'glass', vol: 0.07 })],
      ],
      shots: [
        { at: 0, turn: -40, pitch: 9, near: 0.1, target: [from.x, from.y, from.z] }, { at: OUT[0] + 0.5, turn: -34, pitch: 7, near: 0.09, target: [from.x, from.y + 0.15, from.z] }, { at: OUT[4] + 1, turn: -22, pitch: 7, near: 0.46, target: [from.x, 5, from.z] }, { at: OPEN[4] - 0.2, turn: -3, near: 0.98 }, { at: 6, turn: 4 },
        { at: LANDED - 0.6, turn: 0, pitch: 12, near: 0.96 }, { at: LET_GO + 0.3, turn: 0, pitch: 13, near: 0.98 }, { at: BACK - 0.1, turn: -26, pitch: 13, near: 0.2, target: [from.x, 2, from.z] }, { at: END, turn: -32, pitch: 10, near: 0.13, target: [from.x, from.y, from.z] },
      ],
      light: (t) => ({ night: 1, sky: t < 6.3 ? ['#2a1450', '#8a3a3a'] : ['#141a4a', '#4a3a7a'], sun: '#ff9a6a', much: 0.8 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const at = middle(), spin = 0.06 * t
        name.lay(0.36, 0.4)
        rose.position.copy(at)
        rose.rotation.y = facing()
        const lift = name.middle.y - at.y, shimmer = t > LANDED ? 0.12 * Math.exp((LANDED - t) * 0.5) : 0
        for (const { g, glow, a, r, ring, seed, wide, long, twin, x: px, y: py, tilt, go } of panes) {
          const wake = part(t, WAKE[ring] + 0.25 * dice(seed, 8), WAKE[ring] + 0.3 + 0.25 * dice(seed, 8)), begin = OUT[ring] + 0.12 * dice(seed, 9), out = ramp(t, begin, OPEN[ring]) ** 1.7, turn = a + (ring % 2 ? 1 : -1) * out * (spin + 1.6 * (1 - out)), home = !ring
          // First from the window to a place in the name, and at the end down over the roofs. The heart goes straight home to the church.
          const fly = home ? 0 : part(t, go, go + 2 + 0.4 * dice(seed, 2)), e = smooth(fly), off = home ? 8.8 : LET_GO + 0.9 * dice(seed, 3), drop = part(t, off, off + (home ? LANDED - off : 2.1)), air = Math.sin(Math.PI * fly), sway = Math.sin(t * 3 + seed) * (air + hold(drop, 0, 0.2, 0.9, 1))
          g.visible = wake > 0 && t < END - 0.25 && (!twin || (fly > 0 && drop < 1))
          const x = lerp(Math.sin(turn) * r, px * name.size, e) + sway * R * 0.13, y = lerp(Math.cos(turn) * r, lift + py * name.size, e) - air * R * 0.3
          g.position.set(x, y, air * reach * 0.3 * (dice(seed, 4) - 0.2))
          g.position.y += (home ? 0 : 0.35 * reach) * 0.4 * Math.sin(Math.PI * drop)
          // The glass on the roofs, for as long as it is over them.
          const shine = twin || home ? 0 : 0.7 * hold(drop, 0.25, 0.5, 0.6, 0.9)
          if (shine) glow.position.copy(g.position).applyAxisAngle(up, rose.rotation.y).add(at).setY(1.2)
          glow.visible = shine > 0.01
          glow.scale.setScalar(Math.max(0.01, shine))
          g.rotation.set(sway * 1.1 + air * 2.5 + drop * 2 * dice(seed, 5), air * 3 * (dice(seed, 7) - 0.5) + drop * 5 * (dice(seed, 6) - 0.5), lerp(-turn, tilt, e) + sway * 0.6 * (1 - 0.6 * e))
          // In the name they are all the same size, whatever they were in the window.
          const s = twin ? 1 - ramp(drop, 0.85, 1) : 1, puls = 1 + shimmer * Math.sin(t * 9 - px * 3)
          g.scale.set(Math.max(0.01, s * lerp(1, (0.125 * name.size) / wide, e * (1 - ramp(drop, 0.3, 0.9))) * puls), Math.max(0.01, s * lerp(1, (0.215 * name.size) / long, e * (1 - ramp(drop, 0.3, 0.9))) * puls), 1)
          // Its own place in the wall: where it comes from, and where it goes.
          const inWall = Math.max(1 - out, ramp(drop, 0, 1))
          if (inWall > 0) {
            way.set(Math.sin(a) * r * tiny, Math.cos(a) * r * tiny, 0).applyAxisAngle(up, WEST).add(from).sub(at).applyAxisAngle(up, -rose.rotation.y)
            // Straight out of the wall first, and straight in again.
            way.addScaledVector(west.set(-1, 0, 0).applyAxisAngle(up, -rose.rotation.y), 2.2 * Math.sin(Math.PI * inWall) ** 2)
            g.position.lerp(way, inWall); g.quaternion.slerp(slot.setFromEuler(tip.set(0, WEST - rose.rotation.y, -a, 'YXZ')), inWall)
            g.scale.multiplyScalar(lerp(1, tiny, inWall ** 0.55) * (inWall > 0.99 ? pop(wake) : 1))
          }
        }
        for (const m of jar.values()) m.opacity = t < OUT[0] || t > BACK ? 1 : lerp(0.8 * (0.9 + 0.1 * Math.sin(t * 5)), 1, hold(t, FALL + 2, LANDED, LET_GO, LET_GO + 1))
        way.copy(at).sub(from)
        beam.position.copy(from)
        beam.quaternion.setFromUnitVectors(up, way.clone().normalize())
        const k = ramp(t, OUT[0] - 0.1, OUT[0] + 0.5) * (1 - ramp(t, 6, 6.9)), w = ramp(t, OUT[0], OPEN[4])
        hole.visible = t < END - 0.25; const burn = 0.35 * hold(t, WAKE[2], OUT[0], OUT[1], OPEN[0]) + hold(t, BACK - 0.25, BACK + 0.05, END - 0.5, END - 0.05) * 0.45; flare.visible = burn > 0.01; flare.scale.setScalar(Math.max(0.01, burn * 3.2))
        mist.opacity = 0.09 * k
        beam.visible = k > 0.01
        beam.scale.set(0.25 + 0.75 * w, way.length() * Math.max(0.01, ramp(t, OUT[0] - 0.1, OUT[0] + 1.3)), 0.25 + 0.75 * w)
      },
    }
  },
})
