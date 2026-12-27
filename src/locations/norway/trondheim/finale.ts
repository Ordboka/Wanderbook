import * as T from 'three'
import { TAU, dice, hold, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'

/** From gold to blue, as the name goes from left to right. */
const HUES = ['#ffd76a', '#ffb01f', '#ff8a1f', '#ff6a1f', '#f0262f', '#7a35d8', '#2f55e8', '#3fb8e8']
const FRONT: [number, number] = [63.4269, 10.3956] // the west front of the cathedral

export default defineFinale({
  text: 'The great rose window of Nidaros Cathedral is made of more than 10,000 pieces of painted glass, and is the masterpiece of the artist Gabriel Kielland. It sits in the west front, so it is the evening sun that lights it up.',
  source: 'https://en.wikipedia.org/wiki/Nidaros_Cathedral_West_Front',

  // The slow one: a window opens in the sky, falls like petals, and the petals know how to spell.
  show({ kit, root, sound, works, locate, sky, facing, reach, perform }) {
    const from = locate(...FRONT).setY(2), R = reach * 0.34, jar = new Map<string, T.MeshBasicMaterial>()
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
    const FALL = 5.6, LANDED = 10
    ;[...panes.slice(1)].sort((a, b) => a.hue - b.hue || a.seed - b.seed).forEach((p, i, { length }) => { const spot = places[Math.min(i, places.length - 1)]; Object.assign(p, { x: spot.x, y: spot.y, tilt: spot.turn - Math.PI / 2, go: FALL + 1.9 * (i / length) + 0.5 * dice(p.seed) }) })
    const beam = kit.live(root), mist = glass('#ffb45e', 0.09)
    kit.mesh(beam, new T.CylinderGeometry(R * 0.95, 0.25, 1, 32, 1, true).translate(0, 0.5, 0), mist)

    const OPEN = [0.4, 1.1, 1.8, 2.5, 3.2], LET_GO = 13, END = 16.6
    const chords = [[43, 50, 55], [45, 52, 57, 60], [47, 54, 59, 62], [48, 55, 60, 64], [43, 55, 62, 67, 71]], psalm = [[48, 55, 64, 72], [45, 52, 60, 69], [41, 53, 60, 65], [43, 50, 59, 67], [48, 55, 60, 64]]
    const bell = (at: number, n: number, vol = 0.17): Cue => [at, () => { sound.note(n, { voice: 'bell', dur: 2.6, vol }); sound.note(n - 12, { voice: 'bell', dur: 2.8, vol: vol * 0.7 }) }]
    const middle = () => sky(0, 0.5), up = new T.Vector3(0, 1, 0), way = new T.Vector3()
    return {
      seconds: END,
      cues: [
        bell(0.05, 55), ...OPEN.map((s, i) => bell(s, [55, 60, 62, 64, 67][i])), bell(4.5, 72), bell(5.2, 71),
        ...OPEN.map((s, i): Cue => [s, () => { chords[i].forEach((n) => sound.note(n, { voice: 'organ', dur: i === 4 ? 1.9 : 0.85, vol: 0.075 })); works.burst(middle(), { n: 40 + i * 25, r: R * [0.2, 0.5, 0.75, 1, 1.35][i], colors: ['#ffe9a8', '#ffb347'], size: reach * 0.008, life: 1.1 }) }]),
        ...psalm.slice(0, 4).map((c, i): Cue => [5 + i * 1.25, () => c.forEach((n) => sound.note(n, { voice: 'organ', dur: 1.45, vol: 0.06 }))]),
        ...panes.filter((p) => p.seed % 4 === 1).map((p): Cue => [p.go + 1.9, () => sound.note([72, 74, 76, 79, 81, 84][Math.floor((p.go - FALL) * 2.4) % 6], { voice: 'glass', dur: 0.8, vol: 0.04 })]),
        // All there. Every bell in the tower.
        [LANDED, () => {
          perform('nidaros', 'monk', 'bridge', 'bakklandet', 'wharves')
          ;[36, 48, 55, 60, 64, 67].forEach((n) => sound.note(n, { voice: 'organ', dur: 3.2, vol: 0.075 }))
          for (const [n, delay] of [[60, 0], [67, 0.3], [72, 0.6], [76, 0.9], [67, 1.2], [72, 1.5], [79, 1.8], [84, 2.1]]) sound.note(n, { voice: 'bell', dur: 2.4, vol: 0.13, delay })
        }],
        bell(LET_GO + 0.1, 48, 0.2), [LET_GO + 0.4, () => sound.tune('84:1 79:1 76:1 72:4', { bpm: 170, voice: 'glass', vol: 0.07 })],
      ],
      shots: [
        { at: 0, turn: -8, pitch: 26, near: 0.6, target: [from.x, 3, from.z] }, { at: 0.8, turn: -8, pitch: 20, near: 0.7, target: [from.x, 6, from.z] }, { at: 2.8 }, { at: 5.4, turn: 6 },
        { at: LANDED - 0.6, turn: 0, pitch: 12, near: 0.96 }, { at: LET_GO, turn: 0, pitch: 14 }, { at: END, turn: -4, pitch: 32, near: 0.8, target: [0, 1.5, 0] },
      ],
      light: (t) => ({ night: 1, sky: t < 5.6 ? ['#2a1450', '#8a3a3a'] : ['#141a4a', '#4a3a7a'], sun: '#ff9a6a', much: 0.75 * hold(t, 3.2, 4.4, 11, 14) }),
      play(t) {
        const at = middle(), spin = 0.06 * t
        name.lay(0.36, 0.4)
        rose.position.copy(at)
        rose.rotation.y = facing()
        const lift = name.middle.y - at.y, shimmer = t > LANDED ? 0.12 * Math.exp((LANDED - t) * 0.5) : 0
        for (const { g, glow, a, r, ring, seed, wide, long, twin, x: px, y: py, tilt, go } of panes) {
          const k = part(t, OPEN[ring], OPEN[ring] + 0.6), turn = a + (ring % 2 ? 1 : -1) * ((1 - ramp(k, 0, 1)) * 1.2 + spin), home = !ring
          // First from the window to a place in the name, and at the end down over the roofs. The heart goes straight home to the church.
          const fly = home ? 0 : part(t, go, go + 2 + 0.4 * dice(seed, 2)), e = smooth(fly), off = home ? 8.4 : LET_GO + 1.1 * dice(seed, 3), drop = part(t, off, off + (home ? LANDED - off : 2)), air = Math.sin(Math.PI * fly), sway = Math.sin(t * 3 + seed) * (air + hold(drop, 0, 0.2, 0.9, 1))
          g.visible = k > 0 && drop < 1 && (!twin || fly > 0)
          const x = lerp(Math.sin(turn) * r, px * name.size, e) + sway * R * 0.13, y = lerp(Math.cos(turn) * r, lift + py * name.size, e) - air * R * 0.3
          g.position.set(x, y, air * reach * 0.3 * (dice(seed, 4) - 0.2))
          if (home) { way.copy(from).sub(at).applyAxisAngle(up, -rose.rotation.y); g.position.lerp(way, ramp(drop, 0, 1)) }
          else if (drop) g.position.set(x * (1 + 0.1 * drop), lerp(y, 0.7 - at.y, drop ** 1.5), (dice(seed, 4) - 0.5) * reach * 1.5 * drop)
          // Where it lands, its colour stays on the roofs for a while.
          if (drop > 0.8 && drop < 1) glow.position.copy(g.position).applyAxisAngle(up, rose.rotation.y).add(at).setY(home ? from.y : 1.3)
          const shine = twin ? 0 : ramp(drop, 0.88, 1) * (1 - ramp(t, END - 0.7, END))
          glow.visible = shine > 0.01
          glow.scale.setScalar(Math.max(0.01, shine))
          g.rotation.set(sway * 1.1 + air * 2.5 + drop * 2 * dice(seed, 5), air * 3 * (dice(seed, 7) - 0.5) + drop * 5 * (dice(seed, 6) - 0.5), lerp(-turn, tilt, e) + sway * 0.6 * (1 - 0.6 * e))
          // In the name they are all the same size, whatever they were in the window.
          const s = pop(k) * (1 - ramp(drop, 0.9, 1)), puls = 1 + shimmer * Math.sin(t * 9 - px * 3)
          g.scale.set(Math.max(0.01, s * lerp(1, (0.125 * name.size) / wide, e) * puls), Math.max(0.01, s * lerp(1, (0.215 * name.size) / long, e) * puls), 1)
        }
        for (const m of jar.values()) m.opacity = lerp(0.8 * (0.9 + 0.1 * Math.sin(t * 5)), 1, hold(t, FALL + 2, LANDED, LET_GO, LET_GO + 1))
        way.copy(at).sub(from)
        beam.position.copy(from)
        beam.quaternion.setFromUnitVectors(up, way.clone().normalize())
        const k = ramp(t, 0.05, 0.45) * (1 - ramp(t, 5.2, 6.2)), w = ramp(t, 0.5, 3.6)
        mist.opacity = 0.09 * k
        beam.visible = k > 0.01
        beam.scale.set(0.25 + 0.75 * w, way.length() * Math.max(0.01, ramp(t, 0.05, 0.45)), 0.25 + 0.75 * w)
      },
    }
  },
})
