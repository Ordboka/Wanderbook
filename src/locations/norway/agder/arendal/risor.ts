import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import { curve, spot, tile, white, type World } from './models'

const G = 0.3 // the ground, in the drawings below

/** The white village, and what the neighbours at the back get to see. `WHITE` is where it stands. */
export function whitetowns({ kit, sound, sparks, act }: World, WHITE: T.Object3D, far: number) {
  // ---------- the white village, and Terje's boat ----------
  kit.area(WHITE, '#d9cbb0', [[-2.5, -1.2], [2.4, -1.9], [2.9, 1.1], [1, 1.9], [-1.6, 1.8]], { y: G - 0.03, h: 0.06, soft: false })
  kit.box(WHITE, '#a88560', 4.2, 0.1, 0.4, 0.2, G - 0.12, 2); for (let i = 0; i < 8; i++) kit.rod(WHITE, '#7d5f44', [-1.8 + i * 0.57, -0.1, 2.15], [-1.8 + i * 0.57, G + 0.06, 2.15], 0.035)
  const towns = kit.live(WHITE, 0, G + 0.03, 0), backs = ['#a8402f', '#b8502f', '#9c3a2c', '#a8402f', '#b04a34', '#98402e', '#b8502f', '#a3392b']
  // Red houses with a white front. What the neighbours at the back get to see is another matter.
  const BOARDS = 6, fronts = ([[-1.95, 0.75, 0.76, 0.6, 0.12], [-1.05, 0.95, 0.8, 0.72, 0.03], [-0.1, 0.9, 0.84, 0.62, 0], [0.85, 0.85, 0.78, 0.76, -0.05], [1.8, 0.7, 0.8, 0.6, -0.12], [-1.45, -0.45, 0.78, 0.58, 0.1], [-0.45, -0.5, 0.8, 0.66, 0], [1.6, -0.75, 0.76, 0.58, -0.1]] as const).map(([x, z, w, h, turn], i) => {
    const g = kit.group(towns, x, 0, z), a = w / 2, up = w * 0.55, top = (u: number) => h + up * (1 - Math.abs(u) / a), paint = i === 4 ? '#fbf1da' : white; g.rotation.y = turn
    kit.house(g, backs[i], 0, 0, { w, d: 0.72, h, floors: h > 0.65 ? 2 : 1, roof: i % 3 ? tile : '#54525c', pitch: 0.55, chimney: i % 2 === 0 })
    const coat = kit.live(g, 0, 0, 0.365); kit.cut(coat, paint, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], 0.012)
    // The same front board by board, only there while the brush is at work.
    const boards = i < 5 ? Array.from({ length: BOARDS }, (_, k) => { const u = -a + (k / BOARDS) * w, v = u + w / BOARDS, b = kit.live(g, 0, 0, 0.365); kit.cut(b, paint, [[u, 0], [v, 0], [v, top(v)], [u, top(u)]], 0.012); b.visible = false; return { b, u: (u + v) / 2, h: top((u + v) / 2) } }) : []
    return { coat, boards, x, z, turn, s: i < 5 ? 1.3 + i * 0.78 : 1.3 + ((x + 2.3) / 4.5) * 3.8 }
  })
  { const c = kit.group(WHITE, 0.6, G + 0.03, -0.75); kit.box(c, white, 0.4, 1.15, 0.4, 0, 0, 0.3); kit.cone(c, '#54525c', 0.31, 0.85, 0, 1.15, 0.3, 4).rotation.y = Math.PI / 4; kit.house(c, backs[1], 0, -0.35, { w: 0.62, d: 1, h: 0.62, roof: '#54525c', pitch: 0.6, chimney: false, door: false }) }
  kit.flag(WHITE, 2.1, G, 1.3, { h: 1.35 }); kit.tree(WHITE, -2.3, -0.5, 0.65, G); kit.tree(WHITE, 2.95, 0.2, 0.6, G); for (const x of [-1.5, 0.4, 1.7]) kit.lamp(WHITE, x, 1.42, G + 0.03, 0.6)
  for (const [x, z, c, turn] of [[-1.3, 2.55, '#c98a4a', 0.1], [-0.2, 2.6, '#fffdf6', -0.1], [1, 2.55, '#b5703a', 0.15], [2, 2.6, '#3b7ea1', 0]] as const) kit.boat(WHITE, x, z, { color: c, len: 0.75, cabin: '', turn: turn + 1.5 }).userData.live = false
  const painter = kit.person(towns, -2.4, 0, 1.5, { coat: '#fffdf6', trousers: '#3b7ea1', hair: '#6d4630', size: 1.15, turn: 0.5 }), brush = kit.live(painter.armR, 0.03, -0.16, 0); kit.rod(brush, '#a87a4c', [0, 0, 0], [0, 0, 0.18], 0.014); kit.box(brush, '#ffffff', 0.07, 0.05, 0.08, 0, -0.02, 0.2)
  const pot = kit.live(painter.armL, -0.03, -0.17, 0); kit.disk(pot, '#8b98a8', 0.05, 0.1, 0, -0.1, 0, 0.055, 10); kit.disk(pot, '#ffffff', 0.048, 0.01, 0, -0.005, 0)
  const pole = kit.live(towns), tip = kit.live(towns); kit.disk(pole, '#a87a4c', 0.017, 1); kit.box(tip, '#ffffff', 0.15, 0.09, 0.07, 0, -0.04, 0); pole.visible = tip.visible = false
  const aunt = kit.person(towns, 1.3, -0.03, 1.95, { coat: '#7a4d8c', trousers: '#3b3530', hair: '#e8e6e0', size: 1.1, turn: -2.4 })
  // The back lane: washing on the line, and somebody who has to look at it all.
  const neighbour = kit.person(towns, 0.35, 0, -1.62, { coat: '#3f8f8a', trousers: '#4a3b34', hair: '#e0b04a', size: 1.15, turn: 2.6 })
  for (const x of [-1.75, -0.35]) kit.rod(WHITE, '#8a6a4a', [x, G, -1.5], [x, G + 0.62, -1.5], 0.022); kit.rod(WHITE, '#f4efe2', [-1.75, G + 0.58, -1.5], [-0.35, G + 0.58, -1.5], 0.008)
  for (const [x, w, h, c] of [[-1.5, 0.24, 0.3, '#fffdf6'], [-1.18, 0.2, 0.2, '#e9b23b'], [-0.9, 0.22, 0.26, '#8fb4d8'], [-0.6, 0.2, 0.32, '#fffdf6']] as const) kit.box(WHITE, c, w, h, 0.015, x, G + 0.58 - h, -1.5)
  for (let i = 0; i < 9; i++) kit.disk(WHITE, i % 2 ? '#b98a58' : '#a3743f', 0.05, 0.3, 1.05 + (i % 3) * 0.1 + (i > 5 ? 0.03 : 0), G + 0.08 + Math.floor(i / 3) * 0.09, -1.45, 0.05, 8).rotation.x = Math.PI / 2
  const gaze = kit.live(towns, 0, 0.35, 0.4), reach = new T.Vector3(), UP = new T.Vector3(0, 1, 0), round = curve([[2.15, 1.65], [2.55, 1.2], [2.55, 0.3], [2.42, -0.62]])
  act('whitetowns', towns, {
    seconds: 14,
    cues: [[0.3, () => sound.glide(620, 240, { dur: 0.7, type: 'triangle', vol: 0.08 })], ...fronts.slice(0, 5).flatMap(({ s }, i): [number, () => void][] => [0, 0.22, 0.44].map((d, k): [number, () => void] => [s + d, () => { sound.hiss({ from: 900 + k * 300, to: 1900, dur: 0.16, vol: 0.07 }); if (!k) sound.note([72, 74, 76, 79, 81][i], { voice: 'glass', vol: 0.1 }) }])),
      [5.2, () => { sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 200 }); sparks.burst(spot(towns, 0, 1, 1.5), { n: 24, colors: ['#ffffff', '#fff4e2'] }) }], [10.1, () => sound.tune('60 58:.5 57', { voice: 'brass', bpm: 170, vol: 0.09 })], [11.7, () => sound.tune('67:.5 64', { voice: 'wood', bpm: 170, vol: 0.14 })]],
    idle(t) { painter.armR.rotation.x = -1.4 + 0.5 * Math.sin(t * 2.4) },
    play(t) {
      const over = ramp(t, 5.2, 9.7); gaze.position.set(0.3 * over, lerp(0.35, 0.6, over), lerp(0.4, -1.1, over)) // first the fronts, then the back lane
      // Once they were all red. Then the paint came, from the sea side.
      fronts.forEach(({ coat, boards, x, s }) => {
        const wash = 1 - ramp(t, 0.25 + (x + 2) * 0.08, 0.7 + (x + 2) * 0.08), k = boards.length ? (t < s + 0.72 ? 0 : 1) : ramp(t, s, s + 0.6)
        coat.scale.y = Math.max(0.01, wash, k); coat.visible = Math.max(wash, k) > 0.01
        boards.forEach(({ b }, i) => { const q = part(t, s + i * 0.12, s + (i + 1) * 0.12); b.visible = q > 0 && k === 0; b.scale.y = Math.max(0.01, q) })
      })
      const work = part(t, 1.3, 5.14), busy = t > 1.25 && t < 5.15, go = ramp(t, 9.3, 11.1) * (1 - ramp(t, 12.6, 13.7)), moving = (t > 9.3 && t < 11.1) || (t > 12.6 && t < 13.7), late = t > 5.15 && t < 13.75
      if (busy) painter.g.position.set(lerp(-2.4, 2.15, work), 0.02 * Math.abs(Math.sin(t * 11)), lerp(1.5, 1.65, part(work, 0, 0.1)))
      else if (late) { painter.g.position.copy(round.getPointAt(go)) } else painter.g.position.set(-2.4, 0, 1.5)
      painter.walk(t * 11, busy ? 0.35 : moving ? 0.8 : 0)
      const shrug = hold(t, 11.5, 11.8, 12.3, 12.6), proud = hold(t, 5.2, 5.5, 8.6, 9.2)
      painter.g.rotation.y = busy ? Math.PI : !late ? 0.5 : t < 9.3 ? lerp(Math.PI, 0.6, ramp(t, 5.2, 5.6)) : t < 11.1 ? 2.9 : t < 12.6 ? lerp(2.9, 3.5, ramp(t, 11.1, 11.4)) : 0
      brush.visible = !busy; pole.visible = tip.visible = busy
      if (busy) {
        const now = fronts[Math.min(4, Math.max(0, Math.floor((t - 1.3) / 0.78)))], n = Math.min(BOARDS - 0.001, Math.max(0, (t - now.s) / 0.12)), { u, h } = now.boards[Math.floor(n)], from = painter.g.position
        tip.position.set(now.x + Math.cos(now.turn) * u, Math.max(0.12, (n % 1) * h), now.z - Math.sin(now.turn) * u + 0.42)
        pole.position.set(from.x - 0.12, 0.47, from.z - 0.13); reach.copy(tip.position).sub(pole.position); pole.scale.y = reach.length(); pole.quaternion.setFromUnitVectors(UP, reach.normalize())
        painter.armR.rotation.x = -2.2
      } else painter.armR.rotation.x = moving ? painter.armR.rotation.x : -1.4 * (late ? 0 : 1) + (late ? 0 : 0.5 * Math.sin(t * 9))
      painter.armR.rotation.z = 2 * shrug; painter.armL.rotation.z = -2 * shrug - 0.9 * proud; if (!busy && !moving) painter.armL.rotation.x = 0
      painter.head.rotation.z = 0.35 * shrug; painter.head.rotation.x = -0.25 * proud
      const clap = hold(t, 5.1, 5.4, 8, 8.5), gasp = hold(t, 9.9, 10.2, 11.3, 11.6), sigh = hold(t, 11.9, 12.2, 13.2, 13.7)
      aunt.armL.rotation.set(-1.4 * clap, 0, 0.35 * clap * Math.sin(t * 16)); aunt.armR.rotation.set(-1.4 * clap, 0, -0.35 * clap * Math.sin(t * 16)); aunt.g.position.y = -0.03 + 0.06 * clap * Math.abs(Math.sin(t * 8))
      neighbour.armL.rotation.z = -2.5 * gasp; neighbour.armR.rotation.z = 2.5 * gasp; neighbour.g.position.y = 0.2 * hop(t, 9.9, 10.3); neighbour.g.rotation.y = 2.6 - 2.2 * hold(t, 9.3, 9.8, 13.2, 13.8); neighbour.head.rotation.y = 0.55 * sigh * Math.sin(t * 9); neighbour.head.rotation.x = 0.25 * sigh
    },
    // Over the sea to the other side, where the paint ran out.
    walk: [[0, 0, 27, 0.78], [5.2, 0, 27, 0.78], [9.7, -158, 27, 0.56], [14, -166, 27, 0.56]],
    focus: 0.32 * far * 1.1, look: gaze, photo: 10.8,
  })
}
