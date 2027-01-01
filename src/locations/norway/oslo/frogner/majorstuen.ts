// Majorstuen, the northern part of Frogner: the station, the crossing, and Bogstadveien running down towards the centre.
import * as T from 'three'
import { carries } from '@/core/voyage'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { onRails } from '@/engine/lane'
import type { World3D } from '@/engine/world'
import * as vehicles from '@/locations/norway/vehicles'
import { SHIRT, home, stripes } from '../../home'
import { CLIMB, hill, track } from './around'
import type place from './location'
import { out, rim } from './oval'

const STREET: [number, number][] = [[14.3, 7.7], [14.6, 10], [14.2, 13.5], [13.2, 19.25], [12.6, 21.2]]

export function majorstuen({ kit, root, sound, sparks, secret, act, every, waters }: World3D<keyof typeof place.secrets>, close: (focus: number) => number, lime: (p: T.Object3D, x: number, z: number, h: number) => void) {
  const slate = '#4f5a60', clay = '#6d4a3c', cream = '#fff6e4', steel = '#4a5560', asphalt = '#c4c0ba'
  const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
  const puff = (g: T.Object3D, x: number, y: number, z: number, look: Parameters<typeof sparks.burst>[1]) => { g.updateWorldMatrix(true, false); sparks.burst(g.localToWorld(new T.Vector3(x, y, z)), look) }
  const walker = (p: T.Object3D, x: number, z: number, coat: string, turn = 0, s = 0.9) => { const g = kit.group(p, x, 0.03, z); g.scale.setScalar(s); g.rotation.y = turn; for (const k of [-1, 1]) kit.box(g, '#3a4660', 0.065, 0.17, 0.08, k * 0.045); kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10); kit.ball(g, '#f0c09a', 0.085, 0, 0.425, 0); kit.ball(g, ['#6d4630', '#e0b04a', '#2b2028', '#b8602c'][Math.floor(dice(x, z) * 4)], 0.09, 0, 0.45, -0.02, 0.075) }

  // ---------- the streets ----------
  kit.path(root, asphalt, out([[13.2, 8.05], [14.6, 7.75], [16.8, 7.45], [19.5, 7.1], [22.75, 6.1]]), 0.8, { y: 0.036 })
  const way = kit.path(root, asphalt, STREET, 0.76, { y: 0.038 }).curve, end = STREET.slice(-2)
  kit.path(root, asphalt, out(end), 0.76, { y: 0.037 })
  // The tram rails come up Bogstadveien, turn at the crossing, and stop outside the station.
  const rails = new T.CatmullRomCurve3(([[18.9, 7.18], [16.9, 7.46], [15.35, 8.05], [14.68, 9.4], [14.58, 11], [14.2, 13.5], [13.2, 19.25], [12.6, 21.2]] as const).map(([x, z]) => new T.Vector3(x, 0, z)))
  for (const s of [-1, 1]) { kit.path(root, steel, out(end.map(([x, z]) => [x + s * 0.12, z])), 0.03, { y: 0.043 }); kit.path(root, steel, Array.from({ length: 25 }, (_, i): [number, number] => { const v = rails.getPointAt(i / 24), d = rails.getTangentAt(i / 24); return [v.x - s * 0.12 * d.z, v.z + s * 0.12 * d.x] }), 0.03, { y: 0.043 }) }
  // A square in front of the station, and a zebra crossing over to the shops.
  kit.area(root, '#d9d3c6', [[15.75, 6.35], [18.75, 4.6], [19.4, 5.5], [19.4, 6.8], [17, 7.1], [15.7, 7.3]], { h: 0.027, soft: false })
  for (let i = 0; i < 6; i++) kit.box(root, '#f7f4ec', 0.4, 0.006, 0.075, 16.35, 0.037, 7.17 + i * 0.13)
  { const g = kit.group(root, 18.75, 0.027, 6.2); g.rotation.y = 0.15; kit.box(g, '#2f6b57', 0.46, 0.4, 0.36); kit.box(g, '#24483d', 0.58, 0.05, 0.48, 0, 0.4, 0); kit.box(g, kit.glow('#ffd98f', '#8fb3c4'), 0.34, 0.18, 0.02, 0, 0.17, 0.185); for (let i = 0; i < 4; i++) kit.box(g, ['#c8372d', '#e9b23b', '#3b7ea1', '#f4f1ea'][i], 0.07, 0.09, 0.03, -0.13 + i * 0.087, 0.05, 0.19) } // papers, coffee and hot dogs
  for (let i = 0; i < 5; i++) for (const u of [-0.07, 0.07]) kit.ring(root, '#33394a', 0.055, 0.01, 17.75 + i * 0.11, 0.085, 5.98 + u - i * 0.03).rotation.y = Math.PI / 2 // bicycles
  for (const [x, z, c, t] of [[16.4, 6.75, '#d977a0', 0.1], [16.3, 7.65, '#5b9a63', 3.1], [17.3, 6.6, '#3b7ea1', -2.2], [18.6, 6.65, '#8a5a9e', 3]] as const) walker(root, x, z, c, t)
  kit.lamp(root, 17.1, 6.85)
  { const g = kit.group(root, 18.15, 0.045, 7.3); g.rotation.y = 0.17; for (const s of [-1, 1] as const) vehicles.railcar(kit, g, 'oslotram', { len: 0.95, h: 0.31, w: 0.32, y: 0.06, x: s * 0.5, nose: s, to: '15 Kjelsås' }); kit.box(g, '#2b2f3a', 0.1, 0.26, 0.26, 0, 0.08, 0) } // the tram waits for people from the train
  /** The street at a given z: the middle of it, and which way it runs. */
  const at = (z: number) => { let u = 0; while (u < 1 && way.getPointAt(u).z < z) u += 0.004; const v = way.getPointAt(Math.min(1, u)), d = way.getTangentAt(Math.min(1, u)); return { u, x: v.x, bend: Math.atan2(d.x, d.z) } }

  // ---------- the houses along Bogstadveien ----------
  const shops = ['#b8402a', '#3f6b57', '#2f5f8f', '#e2a83c', '#8a5a9e']
  /** What every house here has: a shop with an awning, and a steep roof with little windows. The street is towards +z. */
  const dress = (g: T.Object3D, c: string, w: number, h: number, d: number, i: number) => {
    const roof = i % 2 ? clay : slate
    kit.box(g, roof, w * 0.86, 0.2, d * 0.8, 0, h + 0.08, 0); for (const k of [-1, 1]) { kit.box(g, c, 0.17, 0.18, 0.1, k * w * 0.24, h + 0.05, d / 2 - 0.09); kit.box(g, kit.window, 0.09, 0.1, 0.12, k * w * 0.24, h + 0.08, d / 2 - 0.09) }
    kit.box(g, cream, w * 0.92, 0.36, 0.04, 0, 0, d / 2); kit.box(g, kit.glow('#ffd98f', '#8fb3c4'), w * 0.52, 0.27, 0.06, -w * 0.13, 0.04, d / 2); kit.box(g, '#6b4332', w * 0.17, 0.31, 0.06, w * 0.3, 0, d / 2)
    const a = kit.group(g, 0, 0.42, d / 2 + 0.08); a.rotation.x = 0.45; for (let j = 0; j < 6; j++) kit.box(a, j % 2 ? cream : shops[i % 5], w * 0.15, 0.025, 0.2, (j - 2.5) * w * 0.15)
  }
  const H = 1.67, D = 1.2
  const rows: [side: number, z: number, w: number, color: string][] = [[-1, 9.55, 1.45, '#e9c2a8'], [-1, 11.15, 1.5, '#fdf8ec'], [-1, 12.8, 1.5, '#cfdbd8'], [-1, 14.45, 1.5, '#f0cf8c'], [-1, 16.1, 1.5, '#e8b48c'], [-1, 17.7, 1.4, '#dfe3ea'], [1, 9.2, 1.2, '#f0cf8c'], [1, 14.65, 1.5, '#dfe3ea'], [1, 16.3, 1.5, '#e9c2a8'], [1, 17.95, 1.5, '#f5e3bb'], [-1, 19.35, 1.5, '#fdf8ec'], [1, 19.6, 1.5, '#cfdbd8']]
  rows.forEach(([side, z, w, c], i) => {
    const { x, bend } = at(z), h = i === 3 ? H * 1.25 : H + 0.18 * (dice(i, 6) - 0.5), g = kit.group(root, x + side * (0.76 + D / 2), 0, z); g.rotation.y = bend - (side * Math.PI) / 2
    if (i === 3) chess(home(kit, g, c, 0, 0, { w, h, d: D, floors: 5, bays: 3, turn: Math.PI, floor: 4, view: 0.8, paper: kit.glow('#e2b98a', '#e6d3b4') }).room)
    else if (i === 1) hacker(home(kit, g, c, 0, 0, { w, h, d: D, floors: 4, bays: 3, turn: Math.PI, floor: 2, view: 0.8, paper: kit.glow('#7f9fa8', '#c9d6d6') }).room)
    else kit.block(g, c, w, h, D, 0, 0, { floors: 4 })
    dress(g, c, w, h, D, i)
  })
  // On the top floor of the house where number 30 is, on the west side of the tracks, two people are playing chess, and the smaller one is winning. Nobody counts it, and the window is on the side of the back yard.
  function chess(room: T.Object3D) {
    const Z = -0.17, wood = '#7a4f34'
    kit.box(room, wood, 0.03, 0.12, 0.03, 0, 0, Z); kit.box(room, wood, 0.2, 0.015, 0.2, 0, 0.12, Z)
    for (let i = 0; i < 36; i++) kit.box(room, (i + Math.floor(i / 6)) % 2 ? '#3a2a22' : '#f6ead0', 0.025, 0.006, 0.025, -0.0625 + (i % 6) * 0.025, 0.135, Z - 0.0625 + Math.floor(i / 6) * 0.025)
    const piece = (c: string, x: number, z: number, h: number, p: T.Object3D = room) => { kit.cone(p, c, 0.011, h, x, 0.141, Z + z, 7); kit.ball(p, c, 0.008, x, 0.141 + h, Z + z) }
    for (const [x, z, h] of [[-0.062, -0.037, 0.04], [-0.062, 0.037, 0.03], [-0.037, 0.062, 0.024]]) piece('#2b2430', x, z, h)
    for (const [x, z, h] of [[0.062, -0.012, 0.04], [0.062, 0.062, 0.03], [0.037, -0.062, 0.024], [0.037, 0.037, 0.024], [0.062, -0.062, 0.03]]) piece('#fffaf0', x, z, h)
    const dark = kit.live(room), light = kit.live(room); piece('#2b2430', -0.037, -0.012, 0.03, dark); piece('#fffaf0', 0.037, 0.012, 0.034, light)
    for (const [s, h] of [[-1, 0.055], [1, 0.085]]) { kit.box(room, '#a5673f', 0.12, h, 0.12, s * 0.21, 0, Z); kit.box(room, '#a5673f', 0.02, 0.2, 0.12, s * 0.275, 0, Z) }
    const fan = kit.person(room, -0.2, -0.015, Z, { coat: SHIRT, trousers: '#2a3040', hair: '#5a3a28', size: 0.48, turn: Math.PI / 2 - 0.3 }), child = kit.person(room, 0.2, 0.04, Z, { coat: '#f0c22e', trousers: '#4f7fa8', hair: '#d9a95a', size: 0.32, turn: -Math.PI / 2 + 0.3 }); stripes(kit, fan)
    for (const p of [fan, child]) p.legL.rotation.x = p.legR.rotation.x = -1.45
    kit.box(room, '#fff6e4', 0.16, 0.12, 0.012, 0, 0.23, -0.6); kit.box(room, '#6f9ec4', 0.13, 0.09, 0.014, 0, 0.245, -0.598)
    every((time) => {
      // The grown-up thinks for a long time and moves. The child does not need to think.
      const t = time % 14, a = hold(t, 5, 5.5, 6.2, 6.8), b = hold(t, 7.4, 7.7, 8.1, 8.5), joy = hold(t, 8.7, 8.9, 10.2, 10.6), think = 1 - hold(t, 4.4, 4.9, 6.9, 7.6)
      dark.position.x = 0.025 * ramp(t, 5.5, 6.2) * (1 - ramp(t, 13.2, 13.8)); light.position.x = -0.025 * ramp(t, 7.7, 8.1) * (1 - ramp(t, 13.2, 13.8))
      fan.armR.rotation.set(-0.5 - 0.95 * a, 0, 0); fan.armL.rotation.set(-0.6 - 1.7 * think, 0, 0.35 * think); fan.head.rotation.set(0.25, 0, 0.1 * Math.sin(time * 0.7) * think + 0.12 * joy * Math.sin(t * 9))
      child.armR.rotation.set(-0.5 - 1 * b, 0, 2.5 * joy); child.armL.rotation.set(-0.5 * (1 - joy), 0, -2.5 * joy); child.head.rotation.x = 0.2 * (1 - joy)
      child.legL.rotation.x = -1.2 + 0.25 * Math.sin(time * 5); child.legR.rotation.x = -1.2 - 0.25 * Math.sin(time * 5); child.g.position.y = 0.04 + 0.025 * joy * Math.abs(Math.sin(t * 8))
    })
  }
  // Further up, close to the underground golf, somebody is coding, and it looks just like hacking does in films. The uniform for the day job hangs on the wall: cabin crew at Norwegian. Nobody counts it, and this window is at the back too.
  function hacker(room: T.Object3D) {
    const navy = '#1b2747', red = '#d8232f', white = '#fbfaf5', wood = '#6b4a3a', dark = '#1c1f26'
    // The desk stands across the corner, so that the screens can be seen from the window.
    const nook = kit.group(room, 0.16, 0, -0.2); nook.rotation.y = -0.6 // the screens face +z in here
    kit.box(nook, wood, 0.4, 0.015, 0.15, 0, 0.12, -0.06); for (const x of [-0.18, 0.18]) kit.box(nook, wood, 0.015, 0.12, 0.13, x, 0, -0.06)
    kit.box(nook, dark, 0.13, 0.008, 0.04, 0, 0.135, -0.015); for (let i = 0; i < 3; i++) kit.box(nook, kit.lit('#38e07a'), 0.115, 0.002, 0.005, 0, 0.143, -0.027 + i * 0.011); kit.ball(nook, '#c8372d', 0.013, 0.16, 0.148, -0.02, 0.014)
    const face = (w: number, h: number, x: number, turn: number) => { const g = kit.group(nook, x, 0.135, -0.09); g.rotation.y = turn; kit.box(g, dark, 0.05, 0.006, 0.04); kit.box(g, dark, 0.012, 0.035, 0.01); kit.box(g, dark, w + 0.012, h + 0.012, 0.012, 0, 0.03, 0); kit.box(g, kit.lit('#04140a'), w, h, 0.004, 0, 0.036, 0.006); return g }
    const main = face(0.2, 0.135, -0.075, 0.12), side = face(0.13, 0.135, 0.115, -0.3)
    // Green signs raining down the big screen. Each column has a bright one in front and a tail behind it.
    const rain = Array.from({ length: 10 }, (_, i) => Array.from({ length: 5 }, (_, k) => { const m = kit.live(main, -0.09 + i * 0.02, 0, 0.0095); const c = kit.lit(['#d8ffe4', '#4dff8f', '#2bd46a', '#1a9a4a', '#0f6a33'][k]); if (dice(i, k) < 0.5) { kit.box(m, c, 0.01, 0.003, 0.002, 0, 0.007, 0); kit.box(m, c, 0.003, 0.012, 0.002, (dice(k, i) - 0.5) * 0.007, 0, 0) } else { kit.box(m, c, 0.003, 0.012, 0.002, -0.004, 0, 0); kit.box(m, c, 0.009, 0.003, 0.002, 0, 0.004, 0) } return m }))
    // Then a green box in the middle: somebody is in.
    const granted = kit.live(main, 0, 0.1035, 0.0125); kit.box(granted, kit.lit('#4dff8f'), 0.13, 0.05, 0.002, 0, -0.025, 0); kit.box(granted, kit.lit('#04140a'), 0.122, 0.042, 0.003, 0, -0.021, 0); { const g = kit.group(granted, -0.036, 0, 0.003), c = kit.lit('#4dff8f'); kit.rod(g, c, [-0.012, 0, 0], [-0.003, -0.01, 0], 0.003); kit.rod(g, c, [-0.003, -0.01, 0], [0.013, 0.012, 0], 0.003); kit.box(granted, c, 0.055, 0.006, 0.004, 0.02, 0.004, 0); kit.box(granted, c, 0.038, 0.006, 0.004, 0.0115, -0.01, 0) }
    // The code itself, on the other screen, one line after another.
    const lines = Array.from({ length: 8 }, (_, i) => { const m = kit.live(side, -0.056 + 0.01 * [0, 1, 2, 2, 1, 1, 2, 0][i], 0.157 - i * 0.0145, 0.0095); kit.box(m, kit.lit(i % 3 === 1 ? '#d8ffe4' : '#2bd46a'), 0.03 + 0.055 * dice(i, 4), 0.005, 0.002, (0.03 + 0.055 * dice(i, 4)) / 2, 0, 0); return m })
    kit.halo(room, '#4dff8f', 0.75, 0.08, 0.2, -0.12, { strength: 0.4 })
    kit.box(nook, '#3a3f4a', 0.12, 0.02, 0.11, -0.02, 0.07, 0.13); kit.rod(nook, '#3a3f4a', [-0.02, 0, 0.13], [-0.02, 0.07, 0.13], 0.012); kit.box(nook, '#3a3f4a', 0.1, 0.012, 0.1, -0.02, 0, 0.13) // an office chair, low at the back
    const coder = kit.person(nook, -0.02, 0.01, 0.12, { coat: '#3b3f4c', trousers: '#33405a', hair: '#7a5030', size: 0.46, turn: Math.PI }); coder.legL.rotation.x = coder.legR.rotation.x = -1.45; kit.ball(coder.g, '#3b3f4c', 0.075, 0, 0.34, -0.055, 0.045, 0.045) // the hood is down
    // The uniform on a hanger, on the back wall: a dark blue suit, white shirt, red tie, wings on the chest and stripes on the sleeves.
    kit.box(room, kit.glow('#7f9fa8', '#c9d6d6'), 0.32, 0.405, 0.27, -0.235, -0.005, -0.485) // this wall is closer to the window
    const suit = kit.group(room, -0.19, 0.275, -0.347), cloth = (c: string, o: [number, number][], z: number, p: T.Object3D = suit) => kit.cut(p, c, o, 0.006, 0, 0, z)
    suit.scale.setScalar(0.92); kit.tube(suit, '#c9ccd2', [[0, -0.012, 0.004], [0, 0.006, 0.004], [0.008, 0.013, 0.004], [0.002, 0.02, 0.004]], 0.003)
    for (const s of [-1, 1]) { cloth(navy, [[s * 0.004, -0.17], [s * 0.034, -0.17], [s * 0.036, -0.27], [s * 0.01, -0.27]], 0.003); const arm = kit.group(suit, s * 0.052, -0.026, 0.006); arm.rotation.z = s * 0.16; kit.box(arm, navy, 0.026, 0.125, 0.012, 0, -0.125, 0); for (const y of [-0.11, -0.101]) kit.box(arm, '#d9b45a', 0.028, 0.004, 0.014, 0, y, 0) }
    cloth(navy, [[-0.02, -0.01], [0.02, -0.01], [0.056, -0.028], [0.046, -0.1], [0.052, -0.175], [-0.052, -0.175], [-0.046, -0.1], [-0.056, -0.028]], 0.009)
    cloth(white, [[-0.02, -0.01], [0.02, -0.01], [0, -0.09]], 0.014); cloth(red, [[-0.006, -0.014], [0.006, -0.014], [0.004, -0.026], [0.008, -0.07], [0, -0.084], [-0.008, -0.07], [-0.004, -0.026]], 0.018)
    for (const s of [-1, 1]) cloth('#2a3a66', [[s * 0.02, -0.008], [s * 0.031, -0.04], [s * 0.001, -0.094]], 0.017); for (const y of [-0.112, -0.137]) kit.ball(suit, '#d9b45a', 0.004, 0, y, 0.014)
    kit.box(suit, '#d9b45a', 0.02, 0.004, 0.004, 0.036, -0.058, 0.014); kit.ball(suit, '#d9b45a', 0.0045, 0.036, -0.056, 0.015); cloth(red, [[-0.041, -0.07], [-0.026, -0.07], [-0.028, -0.06], [-0.034, -0.064], [-0.039, -0.058]], 0.014)
    { const g = kit.group(room, -0.325, 0, -0.26); g.rotation.y = 0.35; kit.box(g, navy, 0.085, 0.105, 0.05, 0, 0.01, 0); kit.box(g, red, 0.087, 0.008, 0.052, 0, 0.075, 0); for (const s of [-1, 1]) { kit.rod(g, '#c9ccd2', [s * 0.022, 0.11, -0.015], [s * 0.022, 0.165, -0.015], 0.003); kit.ball(g, dark, 0.011, s * 0.03, 0.01, 0) } kit.rod(g, dark, [-0.025, 0.165, -0.015], [0.025, 0.165, -0.015], 0.005) } // and the bag, packed
    every((time) => {
      // Typing in bursts, and every now and then the box comes up and both arms go in the air.
      const t = time % 16, yes = hold(t, 12.2, 12.5, 14.4, 14.9), busy = 1 - hold(t, 5.4, 5.7, 6.8, 7.1) - hold(t, 11.6, 11.8, 14.9, 15.3)
      rain.forEach((column, i) => { const speed = 5 + 5 * dice(i, 8), row = Math.floor(time * speed + 14 * dice(i, 2)) % 14; column.forEach((m, k) => { const r = row - k; m.visible = r >= 0 && r < 9; m.position.y = 0.158 - r * 0.0137 }) })
      granted.visible = t > 12 && t < 14.8 && (t > 13 || Math.floor(t * 6) % 2 === 0)
      const typed = part(t, 0.2, 11.6) * 16; lines.forEach((m, i) => { const k = part((typed % 8.6) - i, 0, 1); m.visible = k > 0; m.scale.x = Math.max(0.01, k) })
      coder.armL.rotation.set(-1.15 + 0.09 * busy * Math.sin(time * 19) - 1.6 * yes, 0, 0.28 - 0.5 * yes); coder.armR.rotation.set(-1.15 + 0.09 * busy * Math.sin(time * 15 + 1) - 1.6 * yes, 0, -0.28 + 0.5 * yes)
      coder.head.rotation.set(0.08 - 0.2 * yes, 0.22 * Math.sin(time * 0.6) - 0.25, 0); coder.g.position.y = 0.01 + 0.006 * yes * Math.abs(Math.sin(t * 9))
    })
  }
  for (const [x, z, h] of [[17.6, 9.2, 1.1], [19.45, 12.8, 1.1], [17.9, 15.4, 1], [19.7, 9.4, 1.2], [19.7, 11.2, 1.05], [19.2, 14.4, 1.2], [18.5, 16.2, 1], [22.5, 7.35, 0.95], [22.5, 14.9, 1.1], [11, 15.2, 1], [10.9, 13.6, 1.1], [10.6, 16.9, 0.95], [17, 17.3, 1], [16.9, 18.7, 0.9], [2.3, 19.4, 1], [-0.6, 17.9, 0.95], [4.7, 19.7, 1.05], [6.2, 16.6, 0.9], [9.3, 20.6, 1], [-1.6, 16.9, 0.9], [2.2, 16.95, 0.85], [9.6, 14.9, 0.95]] as const) if (rim(x, z) < 0.96) lime(root, x, z, h)
  for (const [z, s, c, t] of [[10.85, -0.85, '#3b7ea1', 0.3], [12.1, -1, '#d977a0', 3], [13.6, 1, '#e9b23b', 0.2], [15.4, -1, '#5b9a63', 2.8], [17, 1, '#c8372d', 0.1]] as const) walker(root, at(z).x + s * 0.56, z, c, t)
  for (const [x, z, c, t] of [[12.9, 7.4, '#8a5a9e', 1.6], [16.2, 8.2, '#2f8fb0', -1.4], [17.2, 13.7, '#e4553d', 2.4]] as const) walker(root, x, z, c, t)
  for (const z of [10.35, 13.65, 16.95]) kit.lamp(root, at(z).x - 0.6, z)

  // ---------- market day in Bogstadveien ----------
  {
    const { x: X, bend } = at(15), fair = kit.live(root, X, 0.04, 15); fair.rotation.y = bend
    // Somebody is waiting for it with a trolley.
    const buyer = kit.person(fair, 0, 0, 2.3, { coat: '#d8573c', trousers: '#33405a', hair: '#e0b04a', size: 1.05, turn: Math.PI })
    const bags = [-1, 1].flatMap((s) => [0, 1, 2].map((i) => { const b = kit.live(s < 0 ? buyer.armL : buyer.armR, s * (0.03 + i * 0.06), -0.17, (i - 1) * 0.07); kit.box(b, shops[(i + (s > 0 ? 2 : 0)) % 5], 0.13, 0.17, 0.07, 0, -0.2, 0); kit.ring(b, cream, 0.035, 0.006, 0, -0.02, 0); return Object.assign(b, { i: i * 2 + (s > 0 ? 1 : 0) }) }))
    const boxes = Array.from({ length: 6 }, (_, i) => { const b = kit.live(fair); kit.box(b, shops[i % 5], 0.24 - 0.015 * i, 0.12, 0.2); kit.box(b, cream, 0.03, 0.125, 0.205); kit.box(b, cream, 0.245 - 0.015 * i, 0.125, 0.03); return b })
    const stalls = ([[-1, -2.3], [1, -1.3], [-1, -0.4], [1, 0.6], [-1, 1.5]] as const).map(([s, z], i) => {
      const g = kit.live(fair, s * 0.42, 0, z); g.rotation.y = (-s * Math.PI) / 2; kit.box(g, '#a8703f', 0.6, 0.2, 0.24); for (const u of [-0.29, 0.29]) kit.rod(g, '#8a5c3a', [u, 0, -0.1], [u, 0.55, -0.1], 0.013)
      for (let j = 0; j < 6; j++) { kit.box(g, j % 2 ? cream : shops[i], 0.11, 0.025, 0.36, (j - 2.5) * 0.11, 0.54, 0).rotation.x = 0.25; kit.ball(g, ['#e2b04a', '#d8573c', '#5b9a63', '#8a5a9e'][(i + j) % 4], 0.045, (j - 2.5) * 0.095, 0.23, 0.02) }
      return g
    })
    const crowd = ['#3b7ea1', '#e9b23b', '#5b9a63', '#d977a0', '#8a5a9e'].map((coat, i) => Object.assign(kit.person(fair, 0, 0, 0, { coat, hair: ['#2b2028', '#6d4630', '#e0b04a'][i % 3], size: 0.9 }), { i }))
    act('bogstadveien', fair, {
      seconds: 11,
      cues: [...stalls.map((_, i): [number, () => void] => [0.4 + i * 0.22, () => sound.note(60 + [0, 4, 7, 9, 12][i], { voice: 'wood', dur: 0.15, vol: 0.16 })]), [1.8, () => sound.tune('67:.5 71:.5 74:.5 71:.5 72:.5 76:.5 79 74:.5 71:.5 67', { bpm: 200, voice: 'wood', vol: 0.1 })], ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [3.2 + i * 0.55, () => sound.tune('88:.3 93:.5', { bpm: 280, voice: 'glass', vol: 0.09 })]), [8.1, () => sound.glide(600, 200, { dur: 0.5, vol: 0.09 })], ...[0, 1, 2, 3].map((i): [number, () => void] => [8.5 + i * 0.1, () => sound.note(50 - i * 3, { voice: 'wood', vol: 0.18 })])],
      play(t) {
        const end = 1 - ramp(t, 9.9, 10.6); stalls.forEach((g, i) => size(g, pop(part(t, 0.4 + i * 0.22, 0.9 + i * 0.22)) * end))
        crowd.forEach((p) => { const u = part(t, 1.2 + p.i * 0.4, 7.4 + p.i * 0.5), dir = p.i % 2 ? -1 : 1; p.g.visible = u > 0 && u < 1; p.g.position.set(dir * 0.13, 0, dir * lerp(-2.7, 2.7, u)); p.g.rotation.y = dir > 0 ? 0 : Math.PI; p.g.scale.setScalar(0.9 * Math.max(0.01, Math.min(1, u * 14, (1 - u) * 14))); p.walk(t * 10 + p.i, 0.7) })
        // Up the street, one bargain at a time, until there is no seeing over them.
        const go = part(t, 2.2, 7.4), z = lerp(2.3, -1.3, go), back = ramp(t, 9.5, 10.7), fell = t > 8.1
        buyer.g.position.set(-0.05 * Math.sin(t * 2) * (go > 0 && go < 1 ? 1 : 0), 0, lerp(z, 2.3, back)); buyer.g.rotation.set(0, Math.PI + 0.25 * hold(t, 7.4, 7.7, 7.9, 8.1) * Math.sin(t * 16), 0); buyer.walk(t * 9, go > 0 && go < 1 ? 0.6 : 0)
        const carry = hold(t, 3, 3.3, 8, 8.2), sad = hold(t, 8.6, 8.9, 9.6, 10); buyer.armL.rotation.set(-1.25 * carry, 0, -2.4 * sad); buyer.armR.rotation.set(-1.25 * carry, 0, 2.4 * sad)
        bags.forEach((b) => { size(b, pop(part(t, 3.2 + b.i * 0.5, 3.5 + b.i * 0.5)) * (1 - ramp(t, 10, 10.6))); b.rotation.x = 1.25 * carry })
        boxes.forEach((b, i) => { const on = pop(part(t, 3.4 + i * 0.6, 3.8 + i * 0.6)), k = part(t, 8.1 + i * 0.04, 8.75 + i * 0.05), wob = 0.02 * i * Math.sin(t * 5); size(b, on * (1 - ramp(t, 9.9, 10.5))); b.position.set(lerp(wob, 0.38 * (dice(i, 3) - 0.5) * 2, k), lerp(0.27 + i * 0.122, 0.0, k * k), lerp(z - 0.24, z - 0.35 - 0.5 * dice(i, 7), fell ? k : 0)); b.rotation.set(k * 3.14 * Math.round(dice(i, 4) * 2), k * i, 0) })
      },
      focus: close(0.27), look: [0, 0.55, 0], photo: 6.6,
    })
  }

  // ---------- too fast for Kristiania ----------
  {
    const { x: X, bend } = at(12.3), beat = kit.live(root, X + 0.62, 0.03, 12.4), cop = kit.person(beat, 0, 0, 0, { coat: '#1f2a4a', trousers: '#1f2a4a', hair: '#5a3a28', size: 1.1, turn: bend - Math.PI / 2 }); kit.disk(cop.head, '#1f2a4a', 0.085, 0.09, 0, 0.1, 0, 0.075, 12); kit.box(cop.head, '#e2b04a', 0.035, 0.035, 0.01, 0, 0.125, 0.082); kit.tube(cop.head, '#5a3a28', [[-0.07, 0.035, 0.075], [0, 0.05, 0.095], [0.07, 0.035, 0.075]], 0.014); for (let i = 0; i < 3; i++) kit.ball(cop.g, '#e2b04a', 0.011, 0, 0.19 + i * 0.05, 0.1 - i * 0.008)
    const watch = kit.live(cop.armL, -0.028, -0.17, 0.02); kit.ball(watch, '#e2b04a', 0.03, 0, 0, 0, 0.03, 0.012)
    // The electric tram of 1894: short, blue, and open at both ends.
    const car = kit.live(root), blue = '#2f6db3'; kit.box(car, blue, 0.36, 0.17, 0.66, 0, 0.09, 0); kit.box(car, kit.window, 0.34, 0.16, 0.62, 0, 0.26, 0); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) kit.box(car, '#f4ead4', 0.02, 0.17, 0.03, s * 0.17, 0.26, -0.31 + i * 0.155); kit.box(car, '#f4ead4', 0.42, 0.05, 1.06, 0, 0.42, 0); kit.box(car, '#8a5c3a', 0.34, 0.04, 1.02, 0, 0.07, 0); for (const e of [-1, 1]) { kit.box(car, blue, 0.36, 0.16, 0.03, 0, 0.09, e * 0.51); for (const s of [-1, 1]) kit.rod(car, '#e2b04a', [s * 0.16, 0.1, e * 0.5], [s * 0.16, 0.43, e * 0.5], 0.01) } kit.rod(car, steel, [0, 0.46, 0], [0, 0.72, -0.35], 0.012); for (const s of [-1, 1]) for (const z of [-0.22, 0.22]) kit.rod(car, '#22242e', [s * 0.12, 0.06, z], [s * 0.16, 0.06, z], 0.06)
    const driver = kit.person(car, 0, 0.1, 0.42, { coat: '#22376b', trousers: '#22263a', hair: '#8a5a3a', size: 0.72 }), cap = kit.live(driver.head); kit.disk(cap, '#22376b', 0.095, 0.045, 0, 0.115, 0, 0.09, 12)
    const sheet = kit.live(beat, 0.05, 0.95, 0.1); kit.box(sheet, '#fffaf0', 0.62, 0.72, 0.03); kit.sign(sheet, 'TOO FAST', 0.13, 0, 0.6, 0.022, { bg: '#fffaf0', ink: '#c8372d' }); kit.sign(sheet, '18 km/h', 0.17, 0, 0.39, 0.022, { bg: '#fffaf0', ink: '#22242e' }); for (const y of [0.12, 0.2]) kit.box(sheet, '#b9b3a4', 0.44, 0.015, 0.034, 0, y, 0); const stamp = kit.live(sheet, 0.16, 0.1, 0.03); kit.ring(stamp, '#c8372d', 0.09, 0.016, 0, 0, 0); kit.sign(stamp, 'No. 1', 0.07, 0, 0, 0.004, { bg: '#fffaf0', ink: '#c8372d' })
    const granny = kit.person(root, 0, 0, 0, { coat: '#6f5a86', trousers: '#4a3a5a', hair: '#e8e4de', size: 0.9 }); kit.cone(granny.g, '#6f5a86', 0.14, 0.24, 0, 0.02, 0); kit.rod(granny.armR, '#8a5c3a', [0.03, -0.13, 0.03], [0.03, -0.3, 0.08], 0.011)
    const at0 = at(11.6).u, stop = at(12.6).u, start = at(8.6).u, last = at(16.6).u
    secret('ticket', beat, {
      seconds: 12, solo: true, // it needs the street, and so does the market
      cues: [[0.7, () => sound.glide(90, 260, { dur: 1.6, type: 'sawtooth', vol: 0.06 })], [0.9, () => sound.tune('84:.3 84:.3 84:.3 84:.3', { bpm: 260, voice: 'bell', vol: 0.08 })], [2.1, () => sound.glide(2100, 2500, { dur: 0.6, vol: 0.08 })], [2.5, () => sound.hiss({ from: 2600, to: 900, dur: 0.7, vol: 0.14 })], [4, () => sound.hiss({ from: 1500, to: 2400, dur: 0.3, vol: 0.09 })], [5.3, () => { sound.note(40, { voice: 'wood', vol: 0.35 }); puff(beat, 0.2, 1.05, 0.2, { n: 10, colors: ['#c8372d', '#ffffff'], speed: 0.6 }) }], [7.2, () => sound.glide(70, 95, { dur: 3.4, type: 'sawtooth', vol: 0.035 })], ...[0, 1, 2, 3, 4, 5, 6].map((i): [number, () => void] => [7.5 + i * 0.4, () => sound.note(72 + (i % 2) * 5, { voice: 'wood', dur: 0.07, vol: 0.1 })])],
      play(t) {
        const rush = part(t, 0.7, 3.1), u = t < 6.9 ? lerp(start, stop, 1 - (1 - rush) ** 1.7) : lerp(stop, last, 0.32 * part(t, 6.9, 11.4)), v = way.getPointAt(u), d = way.getTangentAt(u), away = 1 - ramp(t, 11.2, 11.8)
        car.visible = t > 0.65 && away > 0; car.scale.setScalar(Math.max(0.01, 1.15 * ramp(t, 0.65, 0.9) * away)); car.position.set(v.x, 0.045, v.z); car.rotation.set(-0.12 * hold(t, 0.9, 1.3, 2.2, 2.7) + 0.13 * hold(t, 2.5, 2.8, 3, 3.4), Math.atan2(d.x, d.z), 0.03 * Math.sin(t * 22) * (rush > 0 && rush < 1 ? 1 : 0))
        driver.armL.rotation.x = driver.armR.rotation.x = -1.1; const ashamed = hold(t, 4.4, 4.8, 6.6, 7); driver.head.rotation.x = 0.5 * ashamed; cap.position.set(0, -0.1 * ashamed, 0.12 * ashamed)
        cop.armL.rotation.x = -1.9 * hold(t, 0.2, 0.5, 1.7, 2); cop.head.rotation.x = 0.35 * hold(t, 0.2, 0.5, 1.7, 2); cop.armR.rotation.z = 2.9 * hold(t, 2, 2.2, 3.6, 4); cop.g.position.y = 0.05 * hop(t, 5.2, 5.5)
        size(sheet, 1.05 * pop(part(t, 4, 4.5)) * (1 - ramp(t, 7, 7.5))); size(stamp, t < 5.1 ? 0 : lerp(2.4, 1, ramp(t, 5.1, 5.3)))
        // Now it keeps to the limit, and well below it.
        const w = part(t, 7.4, 11.2), q = lerp(at0, last, w), a = way.getPointAt(q), b = way.getTangentAt(q); granny.g.visible = w > 0 && w < 1; granny.g.position.set(a.x - 0.42, 0.04, a.z); granny.g.rotation.y = Math.atan2(b.x, b.z); granny.g.scale.setScalar(0.9 * Math.max(0.01, Math.min(1, w * 12, (1 - w) * 12))); granny.walk(t * 13, 0.6)
      },
      idle(t) { cop.head.rotation.y = 0.5 * Math.sin(t * 0.6) },
      focus: close(0.2), look: [-0.3, 0.85, 0.2], photo: 5.6,
    })
  }

  // ---------- Valkyrie plass: no train stops here ----------
  {
    const X = 17, Z = 10.95, square = kit.live(root, X, 0.03, Z + 1.35)
    kit.box(root, '#cbbfae', 3, 0.012, 2.9, 16.95, 0.028, 11.75)
    // The old way down is a snack bar now. The sign is still there.
    kit.box(square, '#8a4a3c', 0.95, 0.55, 0.62, 1.1, 0, -0.1); kit.box(square, '#2b2f3a', 1.1, 0.06, 0.78, 1.1, 0.55, -0.1); kit.box(square, kit.glow('#ffd07a', '#86a9b8'), 0.42, 0.26, 0.03, 0.92, 0.17, 0.22); kit.box(square, '#22242e', 0.26, 0.4, 0.03, 1.38, 0, 0.22); kit.sign(square, 'VALKYRIE PLASS', 0.15, 1.1, 0.7, 0.24, { bg: '#1f3f7a', ink: '#ffffff', font: '700 78px Arial, sans-serif' })
    for (const [x, z] of [[-0.6, 0.35], [0.15, 0.55]]) { kit.disk(square, '#e8e4da', 0.14, 0.015, x, 0.22, z, 0.14, 12); kit.rod(square, steel, [x, 0, z], [x, 0.22, z], 0.012); for (const s of [-1, 1]) kit.disk(square, '#c8372d', 0.06, 0.12, x + s * 0.22, 0, z, 0.06, 8) }
    // The hall itself, cut open. It comes up out of the ground.
    const hall = kit.live(square, -0.15, 0, -1.3), L = 2.7, tile = '#e6dcc2'
    kit.box(hall, '#6b655e', L, 0.06, 1); kit.box(hall, tile, L, 1, 0.05, 0, 0.06, -0.47); kit.box(hall, '#8d857a', L + 0.1, 0.09, 1.05, 0, 1.03, 0); kit.box(hall, '#cbbfae', L, 0.02, 1, 0, 1.12, 0); kit.box(hall, '#a39a8c', L, 0.13, 0.42, 0, 0.06, 0.28); kit.box(hall, '#f0c22e', L, 0.008, 0.03, 0, 0.19, 0.1)
    for (const s of [-1, 1]) { kit.box(hall, '#8d857a', 0.06, 1, 1, s * (L / 2 + 0.01), 0.06, 0); kit.box(hall, '#17181f', 0.07, 0.62, 0.42, s * (L / 2 - 0.005), 0.06, -0.2); for (const y of [0.075]) kit.box(hall, steel, L, 0.02, 0.02, 0, y, -0.2 + s * 0.1) }
    kit.sign(hall, 'VALKYRIE PLASS', 0.14, 0, 0.88, -0.435, { bg: '#1f3f7a', ink: '#ffffff', font: '700 78px Arial, sans-serif' }); for (const [x, c, k] of [[-1.05, '#d977a0', '#f2e24a'], [1.05, '#3fa7a0', '#ff8a4a']] as const) { kit.box(hall, cream, 0.42, 0.3, 0.02, x, 0.68, -0.44); kit.box(hall, c, 0.37, 0.25, 0.024, x, 0.705, -0.438); kit.ball(hall, k, 0.07, x - 0.06, 0.83, -0.42, 0.07, 0.01); kit.box(hall, cream, 0.16, 0.03, 0.03, x + 0.07, 0.76, -0.436) }
    for (const x of [-0.7, 0.7]) kit.box(hall, kit.lit('#fff2cc'), 0.42, 0.025, 0.05, x, 1.0, 0.1); kit.halo(hall, '#ffe2a0', 1.9, 0, 0.65, 0.1, { strength: 0.35 })
    const cars = Array.from({ length: 7 }, (_, i) => { const g = kit.live(hall); kit.box(g, '#d8dde2', 0.3, 0.36, 0.3, 0, 0.1, 0); kit.box(g, '#c8372d', 0.3, 0.05, 0.305, 0, 0.12, 0); if (i % 3) kit.box(g, kit.lit('#ffe9a8'), 0.2, 0.13, 0.31, 0, 0.27, 0); else kit.box(g, '#8d959c', 0.12, 0.3, 0.31, 0, 0.12, 0); return g })
    // He has been here since 1985. The hair, too.
    const wait = kit.person(hall, 0.25, 0.19, 0.27, { coat: '#e0559a', trousers: '#3f6fb0', hair: '#c98a3a', size: 0.9 }); kit.ball(wait.head, '#c98a3a', 0.12, 0, 0.12, -0.045, 0.1, 0.09); kit.box(wait.head, '#22242e', 0.15, 0.035, 0.02, 0, 0.055, 0.075); kit.box(hall, '#7a4a2e', 0.22, 0.17, 0.09, 0.52, 0.19, 0.3); const web = kit.live(hall, 0.41, 0.3, 0.33); for (let i = 0; i < 5; i++) kit.rod(web, '#ffffff', [0, 0, 0], [0.13 * Math.cos(i * 1.25), 0.13 * Math.sin(i * 1.25), 0], 0.003); kit.ring(web, '#ffffff', 0.07, 0.003, 0, 0, 0)
    const cleaner = kit.person(hall, -0.7, 0.19, 0.3, { coat: '#ef7d2d', trousers: '#33405a', hair: '#2b2028', size: 0.9 }), broom = kit.live(cleaner.g, 0.02, 0.2, 0.17); kit.rod(broom, '#a8703f', [0, 0.17, -0.05], [0, -0.17, 0.05], 0.011); kit.box(broom, '#e2b04a', 0.14, 0.05, 0.04, 0, -0.2, 0.06)
    const passes: [number, number][] = [[3, 1], [5.6, -1], [8.2, 1]]
    secret('valkyrie', square, {
      seconds: 12,
      cues: [[0.3, () => sound.glide(45, 80, { dur: 1.7, type: 'sawtooth', vol: 0.09 })], [2, () => sound.note(38, { voice: 'wood', vol: 0.3 })], ...passes.map(([s], i): [number, () => void] => [s - 0.2, () => { sound.hiss({ from: 300, to: 1300, dur: 1.4, vol: 0.17 }); sound.glide(i % 2 ? 330 : 300, 230, { dur: 1.3, type: 'triangle', vol: 0.06 }) }]), ...passes.map(([s]): [number, () => void] => [s + 1.4, () => sound.tune('64:.4 60:.7', { bpm: 190, voice: 'wood', vol: 0.12 })]), [10.4, () => sound.glide(80, 45, { dur: 1.3, type: 'sawtooth', vol: 0.08 })]],
      play(t) {
        const up = ramp(t, 0.3, 2) * (1 - ramp(t, 10.4, 11.8)); hall.visible = up > 0.005; hall.position.y = lerp(-1.25, -0.02, up) + 0.01 * Math.sin(t * 50) * (up > 0 && up < 1 ? 1 : 0)
        cars.forEach((g, i) => { let on = false; g.position.set(0, 0, -0.2); for (const [s, dir] of passes) { const x = dir * (lerp(-3.6, 3.6, part(t, s, s + 1.3)) + (i - 3) * 0.31); if (t > s && t < s + 1.3 && Math.abs(x) < L / 2 - 0.16) { on = true; g.position.set(x, 0, -0.2) } } g.visible = on })
        // Hope, every time.
        const hope = Math.max(...passes.map(([s]) => hold(t, s - 0.4, s - 0.1, s + 0.9, s + 1.2))), sad = Math.max(...passes.map(([s]) => hold(t, s + 1.2, s + 1.5, s + 2, s + 2.3)))
        wait.armR.rotation.z = 2.7 * hope + 0.3 * hope * Math.sin(t * 15); wait.head.rotation.set(0.45 * sad, 0.7 * Math.sin(t * 1.3) * (1 - hope) * (1 - sad), 0); wait.g.rotation.y = lerp(0, Math.PI - 0.6, hope); wait.armL.rotation.x = -1.7 * hold(t, 2.1, 2.3, 2.5, 2.7)
        const x = -0.72 + 0.4 * Math.sin(t * 0.8); cleaner.g.position.x = x; cleaner.g.rotation.y = 0.5 * Math.sin(t * 4.2); cleaner.armL.rotation.x = cleaner.armR.rotation.x = -0.9; cleaner.head.rotation.x = 0.25; broom.rotation.y = 0.4 * Math.sin(t * 4.2)
      },
      focus: close(0.16), look: [0.1, 0.55, -0.9], photo: 6.2,
    })
  }

  // ---------- Majorstuen station ----------
  {
    const yard = kit.live(root, 16.9, 0.03, 4.95); yard.rotation.y = 0.54
    kit.box(yard, '#9a948c', 5.95, 0.03, 0.56, 1.025, 0, 0); for (let i = 0; i < 31; i++) kit.box(yard, '#6d5a4c', 0.07, 0.02, 0.36, -1.9 + i * 0.193, 0.03, 0); for (const s of [-1, 1]) kit.box(yard, steel, 5.95, 0.025, 0.022, 1.025, 0.05, s * 0.1)
    // Towards the centre the line goes underground here. The other way it climbs to Holmenkollen: see `around`.
    const MOUTH = -1.85, BEND = 4, END = BEND + CLIMB; { const g = kit.group(yard, MOUTH, 0, 0); kit.box(g, '#8d857a', 0.12, 0.72, 0.2, 0, 0, -0.36); kit.box(g, '#8d857a', 0.12, 0.72, 0.2, 0, 0, 0.36); kit.box(g, '#8d857a', 0.12, 0.2, 0.92, 0, 0.6, 0); kit.box(g, '#cfc8bb', 0.17, 0.05, 1, 0, 0.8, 0); kit.box(g, '#15161c', 0.04, 0.6, 0.54, -0.05, 0, 0); kit.cut(g, '#83b45f', [[0.05, 0], [0.05, 0.77], [-0.45, 0.72], [-0.95, 0.4], [-1.2, 0]], 0.9, 0, 0, 0); for (const s of [-1, 1]) kit.cut(g, '#7aa957', [[0, 0], [0, 0.7], [-0.45, 0.62], [-0.85, 0.3], [-1.05, 0]], 0.2, 0, 0, s * 0.52) } kit.box(yard, '#cfc8bb', 3.1, 0.13, 0.36, 0, 0, 0.47)
    kit.box(yard, '#b9693f', 1.6, 0.66, 0.42, -0.1, 0, -0.56); kit.box(yard, slate, 1.75, 0.07, 0.6, -0.1, 0.66, -0.52); for (let i = 0; i < 5; i++) kit.box(yard, i === 2 ? '#6b4332' : kit.window, 0.18, i === 2 ? 0.34 : 0.22, 0.03, -0.7 + i * 0.3, i === 2 ? 0 : 0.3, -0.345); kit.sign(yard, 'MAJORSTUEN', 0.19, -0.1, 0.83, -0.2, { bg: '#1f3f7a', ink: '#ffffff', font: '700 78px Arial, sans-serif' })
    kit.rod(yard, steel, [1.25, 0, 0.75], [1.25, 0.85, 0.75], 0.02); kit.disk(yard, '#1f5fb0', 0.17, 0.03, 1.25, 0.85, 0.77, 0.17, 18).rotation.x = Math.PI / 2; kit.sign(yard, 'T', 0.18, 1.25, 0.85, 0.805, { bg: '#1f5fb0', ink: '#ffffff', font: '900 100px Arial, sans-serif' })
    const metro = carries(kit.live(yard, 0, 0.06, 0), 'metro-oslo'), coaches = ([-1, 0, 1] as const).map((n) => { const u = n * 0.95, g = kit.live(metro, u); vehicles.railcar(kit, g, 'metro', { len: 0.92, h: 0.34, w: 0.32, nose: n, to: ['1 Frognerseteren', '1 Bergkrystallen'] }); return { g, u } })
    /** Only what is between the tunnel and the shed on the hill can be seen, so a carriage slides in and out. `x` is how far along the line it is. */
    const slide = (g: T.Object3D, x: number, len: number, y = 0, k = 1) => {
      const a = Math.max(MOUTH, x - len / 2), b = Math.min(END, x + len / 2), l = Math.max(0, b - a), m = (a + b) / 2
      g.visible = l > 0.01 && k > 0.01; g.scale.set(Math.max(0.01, l / len) * k, k, k); g.position.set(m, y, 0); g.rotation.set(0, 0, 0)
      if (m > BEND) { const p = track(m - BEND), u = p.x - 16.9, v = p.z - 4.95, c = Math.cos(0.54), s = Math.sin(0.54); g.position.set(u * c - v * s, y + p.y, u * s + v * c); g.rotation.set(0, p.yaw - 0.54, p.tilt) }
    }
    { // The same way for whoever is on board: out of the tunnel, and into the shed on the hill.
      const FROM = MOUTH - 3, c = Math.cos(0.54), s = Math.sin(0.54), top = track(CLIMB)
      waters('metro-oslo', { lane: onRails([[{ long: END + 3 - FROM, at(d) { const x = FROM + d, deep = Math.max(MOUTH - x, x - END - 0.1), over = Math.max(0, x - END), p = track(x - BEND); return x < BEND ? { x: 16.9 + x * c, y: 0.09, z: 4.95 - x * s, deep } : { x: p.x + over * Math.cos(top.yaw), y: 0.09 + p.y, z: p.z - over * Math.sin(top.yaw), deep } } }]], [[16.9, 4.95, 'Majorstuen']]), size: 1.9, far: 2, across: true, hills: hill })
    }
    // Out of the tunnel, a stop, and on up the hill. The next one comes down and goes under.
    const LOW = -4, HIGH = END + 2, pull = (k: number) => (k < 0.3 ? k * k / 0.6 : k - 0.15) / 0.85
    let clock = 8, spot0 = 0, speed = 0, away = false, busy = false
    every((_, dt) => {
      if (busy) { // the old train needs the track: leave by the nearest way out
        away = true; const dir = spot0 < -1.2 ? -1 : 1; speed = Math.min(6, speed + 4.5 * dt); if (spot0 > LOW && spot0 < HIGH) spot0 += dir * speed * dt
      } else {
        if (away) { away = false; clock = 0 } // the next one comes out of the tunnel
        speed = 0; clock = (clock + dt) % 56
        const up = clock < 28, c = up ? clock : 56 - clock
        spot0 = c < 5 ? LOW * (1 - part(c, 0.5, 5)) ** 2 : c < 11 ? 0 : HIGH * pull(part(c, 11, 26))
      }
      coaches.forEach(({ g, u }) => slide(g, u + spot0, 0.9))
    })
    const wagon = kit.live(yard, 0, 0.05, 0), teak = '#8a4f2c'; kit.box(wagon, teak, 1.25, 0.2, 0.34, 0, 0.1, 0); kit.box(wagon, kit.window, 1.2, 0.17, 0.32, 0, 0.3, 0); for (let i = 0; i < 9; i++) kit.box(wagon, teak, 0.035, 0.18, 0.35, -0.6 + i * 0.15, 0.29, 0); kit.box(wagon, '#e9e2d2', 1.38, 0.05, 0.4, 0, 0.47, 0); kit.box(wagon, '#e2b04a', 1.26, 0.02, 0.345, 0, 0.26, 0); kit.rod(wagon, steel, [0, 0.52, 0], [-0.3, 0.78, 0], 0.012); kit.sign(wagon, '1898', 0.12, 0, 0.19, 0.178, { bg: teak, ink: '#ffe08a' })
    const skiers = ['#c8372d', '#2f5f8f', '#3f6b57', '#e2a83c', '#8a5a9e'].map((coat, i) => { const p = kit.person(yard, 0, 0, 0, { coat, trousers: '#3a3440', hat: ['#2f5f8f', '#c8372d', cream, '#3f6b57', '#e2a83c'][i], size: 0.85 }); for (const s of [-1, 1]) { kit.rod(p.g, '#c98f4e', [0.13 + s * 0.02, 0.02, -0.04], [0.13 + s * 0.02, 0.86, -0.1], 0.013); kit.ball(p.g, '#c98f4e', 0.02, 0.13 + s * 0.02, 0.88, -0.09) } return Object.assign(p, { i }) })
    const snow = Array.from({ length: 26 }, () => { const g = kit.live(yard); kit.ball(g, '#ffffff', 0.03); return g })
    const eye = kit.live(yard, 0, 0.55, 0.1), ghost = new T.Object3D()
    act('majorstuen', yard, {
      seconds: 15,
      cues: [[0.4, () => sound.glide(110, 60, { dur: 0.9, type: 'sawtooth', vol: 0.05 })], [2, () => sound.tune('84:.4 84:.4', { bpm: 200, voice: 'bell', vol: 0.1 })], ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [3.5 + i * 0.45, () => sound.note(62 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.15 })]), [6.1, () => sound.tune('84:.4 84:.4', { bpm: 200, voice: 'bell', vol: 0.1 })], [6.4, () => sound.glide(60, 190, { dur: 5.5, type: 'sawtooth', vol: 0.05 })], [6.8, () => sound.tune('67:.5 72:.5 76:.5 79 76:.5 79:1.5', { bpm: 210, voice: 'brass', vol: 0.08 })]],
      play(t) {
        // The new train makes room for the first one.
        busy = t > 0 && t < 14.4
        const x = t < 5 ? lerp(-2.6, 0.05, 1 - (1 - part(t, 1.7, 3.1)) ** 2) : lerp(0.05, END + 0.9, pull(part(t, 6.3, 13)))
        if (t > 1.7 && t < 13) slide(wagon, x, 1.38, 0.05, 1.05); else { wagon.visible = false; wagon.position.set(0, 0.05, 0); wagon.rotation.set(0, 0, 0); wagon.scale.setScalar(0.01) }
        // The camera goes along for the ride.
        const ride = ramp(t, 6.3, 7.6) * (1 - ramp(t, 13.6, 14.8)); eye.position.set(0, 0.55, 0.1); if (ride > 0) { slide(ghost, Math.min(x + 1.2, END - 1), 1); eye.position.lerp(ghost.position, ride) }
        skiers.forEach((p) => { const s = 3.2 + p.i * 0.45, k = part(t, s, s + 0.7), seen = pop(part(t, 1.2 + p.i * 0.18, 1.6 + p.i * 0.18)) * (1 - ramp(t, s + 0.5, s + 0.8)); p.g.visible = seen > 0.01; p.g.scale.setScalar(0.85 * Math.max(0.01, seen)); p.g.position.set(lerp(-0.75 + p.i * 0.36, 0.05, k * 0.6), 0.13 + 0.1 * Math.sin(k * Math.PI), lerp(0.47, 0.12, k)); p.g.rotation.y = Math.PI + 0.3 * Math.sin(t * 2 + p.i) * (1 - k); p.walk(t * 12, k > 0 && k < 1 ? 0.6 : 0); p.armR.rotation.z = 0.5 })
        const fall = hold(t, 1.4, 2.4, 8.4, 9.6); snow.forEach((g, i) => { const k = (t * 0.32 + dice(i, 5)) % 1; g.visible = fall > 0.02; g.scale.setScalar(Math.max(0.01, fall * Math.sin(k * Math.PI))); g.position.set(-1.5 + 3 * dice(i, 2) + 0.12 * Math.sin(t * 2 + i), 1.6 * (1 - k), -0.6 + 1.5 * dice(i, 9)) })
      },
      focus: close(0.19), look: eye, walk: [[0, 0, 28], [6.4, 0, 28], [9.5, 0, 30, 1.7], [13.4, 0, 30, 1.7], [14.8, 0, 28]], photo: 5,
    })
  }

  // ---------- the major's house ----------
  {
    const spot = kit.live(root, 20.5, 0.03, 5.25); kit.rod(spot, '#5a3f2e', [-1.1, 0, 0.72], [-1.1, 0.78, 0.72], 0.025); kit.rod(spot, '#5a3f2e', [-1.1, 0.74, 0.72], [-0.75, 0.74, 0.72], 0.018); const board = kit.live(spot, -0.89, 0.72, 0.72); kit.box(board, '#7a2f28', 0.3, 0.3, 0.025, 0, -0.32, 0); for (const u of [-0.1, 0.1]) kit.rod(board, steel, [u, 0, 0], [u, -0.03, 0], 0.006)
    kit.ball(board, '#f0c09a', 0.055, 0, -0.17, 0.02, 0.06, 0.014); kit.cut(board, '#22242e', [[-0.1, 0], [0.1, 0], [0, 0.07]], 0.02, 0, -0.135, 0.02); kit.box(board, '#2f5f8f', 0.14, 0.07, 0.02, 0, -0.29, 0.012); kit.box(board, '#e2b04a', 0.04, 0.02, 0.025, -0.05, -0.245, 0.014); kit.box(board, '#e2b04a', 0.04, 0.02, 0.025, 0.05, -0.245, 0.014)
    const cabin = kit.live(spot, 0.1, 0, 0), legs = [[-0.3, 0.2], [0.3, 0.2], [-0.3, -0.2], [0.3, -0.2]].map(([x, z]) => { const l = kit.live(cabin, x, 0.02, z); kit.rod(l, '#5a3f2e', [0, 0, 0], [0, -0.2, 0], 0.035); kit.box(l, '#22242e', 0.08, 0.05, 0.14, 0, -0.24, 0.03); return l })
    kit.house(cabin, '#a8452f', 0, 0, { w: 0.62, d: 0.95, h: 0.42, roof: '#6f8f4a', turn: Math.PI / 2 }); const smoke = [0, 1, 2, 3].map((i) => { const g = kit.live(cabin); kit.ball(g, '#f4f4f0', 0.08); return Object.assign(g, { i }) })
    const major = kit.person(spot, -0.2, 0, 0.62, { coat: '#2f5f8f', trousers: '#f4ead4', hair: '#e8e4de', size: 1.05 }); kit.cut(major.head, '#22242e', [[-0.13, 0], [0.13, 0], [0, 0.09]], 0.1, 0, 0.12, 0); for (const s of [-1, 1]) kit.box(major.g, '#e2b04a', 0.06, 0.025, 0.07, s * 0.075, 0.34, 0); kit.box(major.g, '#e2b04a', 0.02, 0.17, 0.01, 0, 0.17, 0.1)
    const mug = kit.live(major.armR, 0.03, -0.17, 0.03); kit.disk(mug, '#e8d9a8', 0.03, 0.06, 0, 0, 0, 0.03, 9); const guests = ['#6f5a86', '#3f6b57'].map((coat, i) => { const p = kit.person(spot, 0.2 + i * 0.36, 0, 0.62 - i * 0.05, { coat, hair: ['#5a3a28', '#e0b04a'][i], size: 0.95 }), m = kit.live(p.armL, -0.03, -0.17, 0.03); kit.disk(m, '#e8d9a8', 0.03, 0.06, 0, 0, 0, 0.03, 9); return p })
    const year = [['1750', 0.2, 4.6], ['1913', 5.8, 9.6]].map(([text, a, b]) => { const g = kit.live(spot, 0.1, 1.38, 0); kit.sign(g, text as string, 0.24, 0, 0, 0, { bg: '#24304a', ink: '#fff6df' }); return { g, a: a as number, b: b as number } })
    const engine = kit.live(spot); kit.box(engine, '#8a4f2c', 0.5, 0.28, 0.3, 0, 0.06, 0); kit.box(engine, kit.window, 0.42, 0.12, 0.31, 0, 0.18, 0); kit.box(engine, '#e9e2d2', 0.56, 0.04, 0.34, 0, 0.34, 0)
    secret('major', spot, {
      seconds: 11.5,
      cues: [[0.4, () => { sound.note(45, { voice: 'wood', vol: 0.25 }); puff(spot, 0.1, 0.2, 0.3, { n: 16, colors: ['#93c06c', '#cbbfae'], up: 0.8, speed: 0.9 }) }], [1.6, () => sound.tune('67:.5 67:.25 72:.75 72:.5 74:.5 76', { bpm: 180, voice: 'brass', vol: 0.08 })], [3, () => sound.tune('88:.2 91:.4', { bpm: 200, voice: 'glass', vol: 0.12 })], [5.4, () => sound.tune('84:.3 84:.3 84:.3', { bpm: 240, voice: 'bell', vol: 0.11 })], [6.6, () => sound.glide(200, 420, { dur: 0.4, type: 'triangle', vol: 0.12 })], ...[0, 1, 2, 3, 4, 5].map((i): [number, () => void] => [7.2 + i * 0.38, () => sound.note(48 + (i % 2) * 5, { voice: 'wood', dur: 0.12, vol: 0.2 })])],
      play(t) {
        const up = pop(part(t, 0.3, 0.9)), stand = ramp(t, 6.5, 7), go = part(t, 7.1, 9.8), gone = 1 - ramp(t, 9.5, 10.1)
        // It was in the way of the railway, so it had to walk.
        cabin.visible = t > 0.3 && gone > 0; cabin.scale.setScalar(Math.max(0.01, 1.05 * up * gone)); cabin.position.set(0.1 + 1.5 * go, 0.27 * stand + 0.03 * Math.abs(Math.sin(t * 8.3)) * (go > 0 ? 1 : 0), 0.05 * go); cabin.rotation.set(0, -0.3 * go, 0.07 * Math.sin(t * 8.3) * (go > 0 ? 1 : 0)); legs.forEach((l, i) => { l.visible = stand > 0.02; l.scale.y = Math.max(0.01, stand); l.rotation.x = go > 0 ? 0.6 * Math.sin(t * 8.3 + (i % 3 ? Math.PI : 0)) : 0 })
        smoke.forEach((g) => { const k = (t * 0.5 + g.i / 4) % 1; g.visible = t > 0.9 && t < 9.6; g.position.set(0.16 + 0.1 * k, 0.85 + 0.5 * k, 0); g.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI))) })
        const here = pop(part(t, 1, 1.4)) * (1 - ramp(t, 10.3, 10.8)), toast = hold(t, 2.6, 2.9, 3.8, 4.2), wave = hold(t, 7.3, 7.6, 9.8, 10.2); size(major.g, 1.05 * here); guests.forEach((p, i) => { size(p.g, 0.95 * pop(part(t, 1.4 + i * 0.25, 1.8 + i * 0.25)) * (1 - ramp(t, 5.2, 5.7))); p.armL.rotation.set(-1.4 - 1.1 * toast, 0, 0); p.g.rotation.y = -0.5 })
        major.armR.rotation.set(-1.2 - 1.3 * toast, 0, 0); major.armL.rotation.z = -2.6 * wave + 0.3 * wave * Math.sin(t * 12); major.g.rotation.y = 0.5 - 2.6 * hold(t, 7, 7.4, 10, 10.3); major.g.position.y = 0.05 * hop(t, 5.4, 5.7)
        size(engine, pop(part(t, 5.2, 5.6)) * (1 - ramp(t, 10.6, 11.2))); engine.position.set(lerp(-1.25, -0.95, ramp(t, 5.2, 6.2)), 0, -0.25); year.forEach(({ g, a, b }) => size(g, pop(part(t, a, a + 0.4)) * (1 - ramp(t, b, b + 0.4))))
        board.rotation.x = 0.25 * Math.sin(t * 3) * hold(t, 0.1, 0.6, 10.5, 11.3)
      },
      focus: close(0.16), look: [0.2, 0.85, 0.2], photo: 3.4,
    })
  }
}
