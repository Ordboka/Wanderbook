import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { map } from '@/engine/geo'
import type { P2, P3 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import place from './location'

// True to the map: north is -z. Seen from the west, because the cathedral and the wooden palace both face that way.
// The main street, Munkegata, runs from the fish market (left) across the square to the cathedral (right).
type Spot = [lat: number, lon: number]
const at = map({ center: [63.4300, 10.3951], perKm: 26, near: 0.5, far: 0.5, shift: [0, -0.7] })
const shore = (points: Spot[]) => points.map((p) => at(...p))
/** The city centre inside the bend of the Nidelva (the park below the cathedral is a little wider than in life), and the town as far as the narrow neck in the west. */
const TOWN = shore([[63.4322, 10.3750], [63.4313, 10.3819], [63.4323, 10.3894], [63.4338, 10.3935], [63.4343, 10.3982], [63.4342, 10.4024], [63.4332, 10.4042], [63.4322, 10.4040], [63.4306, 10.4025], [63.4291, 10.4011], [63.4283, 10.4003], [63.4275, 10.4001], [63.4265, 10.4004], [63.4253, 10.4001], [63.4246, 10.3993], [63.4241, 10.3978], [63.4240, 10.3962], [63.4244, 10.3945], [63.4250, 10.3906], [63.4258, 10.3887], [63.4275, 10.3867], [63.4292, 10.3813], [63.4298, 10.3763]])
/** The other bank: Bakklandet in the east, Øya and Elgeseter in the south. */
const BANK = shore([[63.4686, 10.4880], [63.4595, 10.4504], [63.4556, 10.4404], [63.4520, 10.4364], [63.4492, 10.4292], [63.4482, 10.4239], [63.4462, 10.4215], [63.4443, 10.4220], [63.4436, 10.4259], [63.4421, 10.4262], [63.4415, 10.4232], [63.4420, 10.4194], [63.4443, 10.4186], [63.4432, 10.4164], [63.4383, 10.4126], [63.4344, 10.4094], [63.4322, 10.4065], [63.4309, 10.4053], [63.4293, 10.4039], [63.4283, 10.4029], [63.4275, 10.4028], [63.4264, 10.4031], [63.4253, 10.4022], [63.4239, 10.4004], [63.4234, 10.3989], [63.4231, 10.3968], [63.4231, 10.3941], [63.4230, 10.3877], [63.4243, 10.3844], [63.4263, 10.3812], [63.4279, 10.3766], [63.4278, 10.3721], [63.4240, 10.3680], [63.4050, 10.3700], [63.4000, 10.4000], [63.4050, 10.4400]])
/** Brattøra, reclaimed from the fjord, with the railway station. */
const BRATTORA = shore([[63.4353, 10.3931], [63.4356, 10.3960], [63.4358, 10.3995], [63.4357, 10.4035], [63.4352, 10.4062], [63.4379, 10.4079], [63.4400, 10.4090], [63.4400, 10.3962], [63.4375, 10.3925]])
const MUNKEGATA = shore([[63.4277, 10.3966], [63.4299, 10.3954], [63.4305, 10.3950], [63.4319, 10.3943], [63.4332, 10.3936], [63.4339, 10.3934]])
const inside = (land: [number, number][], x: number, z: number) => land.reduce((yes, [a, b], i) => { const [c, d] = land[(i || land.length) - 1]; return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !yes : yes }, false)
/** Everything here is drawn facing +z. WEST turns it to the west; GRID does the same along the slightly slanting streets. */
const WEST = -Math.PI / 2, GRID = WEST + 0.23

export default defineScene(place, {
  view: { yaw: -92, pitch: 39, distance: 45.5, target: [-0.9, 0, 0.2], portrait: { yaw: -92, pitch: 50, distance: 42, target: [0, 0.6, 0.4] } },
  outside: { next: { bakklandet: [20, 125], gloshaugen: [125, 200] } },
  air: ['town', 'river', 'church'],
  nearby: { westfront: 'organ', varfrue: 'coffee', ravnkloa: 'gulls', olavsfest: 'choir', stift: 'piano', crown: 'crowd', oars: 'splash', sundial: 'jackdaws' },
  build({ kit, root, sound, sparks, secret, act, hear, every }) {
    const R = 16.5, G = 0.3
    kit.island(root, { r: R, top: kit.water('#2f7597', '#86c4cf') })
    for (const land of [TOWN, BANK, BRATTORA]) kit.area(root, land === BRATTORA ? '#cfc9ba' : '#9cc07a', land, { h: G, rim: R - 0.02 })
    const town = kit.group(root, 0, G, 0) // everything below stands on the ground
    /** Sparks at a point of a turned group. */
    const burst = (g: T.Object3D, x: number, y: number, z: number, o = {}) => { g.updateWorldMatrix(true, false); sparks.burst(g.localToWorld(new T.Vector3(x, y, z)).toArray(), o) }
    const on = (g: T.Object3D, k: number) => { g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k)) }

    // ---------- the ground: wide streets, a square, a quay ----------
    const ground = shore([[63.4319, 10.3872], [63.4322, 10.3893], [63.4336, 10.3934], [63.4341, 10.3975], [63.4340, 10.4022], [63.4331, 10.4038], [63.4306, 10.4022], [63.4290, 10.4004], [63.4287, 10.3984], [63.4277, 10.3972], [63.4261, 10.3957], [63.4261, 10.3935], [63.4274, 10.3925], [63.4287, 10.3890], [63.4300, 10.3860]])
    kit.area(town, '#d9cfbb', ground, { h: 0.03 })
    const road = '#f0e8d8'
    kit.path(town, road, MUNKEGATA, 1.35, { y: 0.045 })
    const KONGENS = shore([[63.4301, 10.3782], [63.4298, 10.3825], [63.4299, 10.3868], [63.4303, 10.3920], [63.4305, 10.3951], [63.4310, 10.3985], [63.4316, 10.4022]])
    kit.path(town, road, KONGENS, 1, { y: 0.043 })
    // Olav Tryggvasons gate, the shopping street, passes the wooden palace and goes on over Bakke bridge. Prinsens gate comes up from Elgeseter bridge.
    const OLAVS: P2[] = [[-8.9, -6.1], [-4.6, -7.55], [-1.5, -8.25], [0.8, -8.8], [4.4, -9.05], [8.2, -9.3], ...shore([[63.4331, 10.4038], [63.4324, 10.4073]]), [15.6, -5.4]]
    const PRINSENS: P2[] = [[-0.6, 16.1], ...shore([[63.4229, 10.3944], [63.4248, 10.3938]]), [-2.1, 11], [-2.75, 8.4], [-3.1, 4], ...shore([[63.4303, 10.3920]])], NORDRE: P2[] = [[3.3, -3.3], [2.75, -5.4], [2.2, -8.6]]
    kit.path(town, road, OLAVS, 0.8, { y: 0.042 }); kit.path(town, road, PRINSENS, 0.62, { y: 0.041 }); kit.path(town, road, NORDRE, 0.6, { y: 0.041 })
    // St. Olavs gate, a side street where the tram from the hills ends.
    const STOLAV: P2[] = [[-7, -0.9], [-7.55, -3.6], [-8.15, -6.2]]; kit.path(town, road, STOLAV, 0.7, { y: 0.041 })
    const QUAY = shore([[63.4336, 10.4040], [63.4322, 10.4029], [63.4304, 10.4014], [63.4291, 10.4003], [63.4283, 10.3995]]); kit.path(town, road, QUAY, 0.6, { y: 0.041 })
    // The quay of Ravnkloa.
    const quay = shore([[63.4326, 10.3902], [63.4338, 10.3935], [63.4343, 10.3978]])
    quay.slice(1).forEach(([x, z], i) => { const [a, b] = quay[i], m = kit.box(town, '#a99f90', Math.hypot(x - a, z - b) + 0.1, 0.14, 0.34, (x + a) / 2, -0.06, (z + b) / 2 - 0.1); m.rotation.y = -Math.atan2(z - b, x - a); for (let k = 0.1; k < 1; k += 0.27) kit.disk(town, '#4a4c58', 0.055, 0.17, lerp(a, x, k), 0.07, lerp(b, z, k) - 0.1, 0.045, 8) })
    const square: P3 = [0, 0.066, -2.1]
    kit.disk(town, '#e8dfcd', 2.75, 0.06, square[0], 0, square[2], 2.75, 48)
    kit.disk(town, '#cdbfa8', 2.62, 0.066, square[0], 0, square[2], 2.62, 48)
    const star = (c: string, r: number, inner: number, turn: number, y: number) => kit.area(town, c, Array.from({ length: 16 }, (_, i): P2 => { const a = (i / 16) * TAU + turn, k = i % 2 ? inner : r; return [Math.cos(a) * k, square[2] + Math.sin(a) * k] }), { y, h: 0.012, soft: false })
    star('#efe6d3', 1.92, 0.95, 0, 0.066)
    star('#b98a6c', 1.3, 0.62, Math.PI / 8, 0.072)

    // ---------- the cathedral, with its front turned our way ----------
    const dom = kit.group(town, 1.25, 0, 7.5), stone = '#b3c0ba', shade = '#9caca6', deep = '#71827c', pale = '#dbe3dd', roof = '#5f9583'
    dom.rotation.y = WEST; dom.scale.setScalar(0.88)
    kit.area(dom, '#86b267', [[-3, -5.2], [3, -5.2], [3, 1], [-3, 1]], { h: 0.05 })
    // The octagon at the east end, above the grave of the saint.
    kit.disk(dom, stone, 0.95, 2.1, 0, 0, -3.9, 0.95, 8); kit.cone(dom, roof, 1.02, 1.5, 0, 2.1, -3.9, 8)
    kit.box(dom, stone, 2.1, 2.5, 3.4, 0, 0, -1.8); kit.cut(dom, roof, [[-1.15, 0], [1.15, 0], [0, 1.25]], 3.4, 0, 2.5, -1.8)
    kit.box(dom, stone, 4.4, 2.2, 1.1, 0, 0, -2.3); kit.cut(dom, roof, [[-0.62, 0], [0.62, 0], [0, 0.85]], 4.45, 0, 2.2, -2.3).rotation.y = Math.PI / 2
    kit.box(dom, stone, 1.3, 4.4, 1.3, 0, 0, -2.3); kit.cone(dom, roof, 0.92, 3.1, 0, 4.4, -2.3, 8); kit.ball(dom, '#e2b04a', 0.08, 0, 7.55, -2.3)
    for (const [x, z] of [[-0.58, -1.72], [0.58, -1.72], [-0.58, -2.88], [0.58, -2.88]]) kit.cone(dom, roof, 0.15, 0.9, x, 4.4, z, 6)
    kit.box(dom, shade, 4.4, 2.95, 0.5, 0, 0, 0)
    kit.cut(dom, shade, [[-1.35, 0], [1.35, 0], [0.75, 0.85], [0, 1.35], [-0.75, 0.85]], 0.5, 0, 2.95, 0)
    for (const s of [-1, 1]) {
      kit.box(dom, stone, 1.25, 4.35, 1.25, s * 2.2, 0, -0.35)
      kit.box(dom, pale, 1.35, 0.1, 1.35, s * 2.2, 3.05, -0.35); kit.box(dom, pale, 1.35, 0.1, 1.35, s * 2.2, 4.3, -0.35)
      kit.cone(dom, roof, 0.8, 0.6, s * 2.2, 4.4, -0.35, 4).rotation.y = Math.PI / 4
      for (const u of [-0.55, 0.55]) for (const v of [-0.55, 0.55]) kit.cone(dom, pale, 0.11, 0.6, s * 2.2 + u, 4.38, -0.35 + v, 5)
      for (const u of [-0.28, 0.28]) { kit.box(dom, kit.window, 0.2, 0.75, 0.05, s * 2.2 + u, 3.3, 0.27); kit.cone(dom, deep, 0.14, 0.18, s * 2.2 + u, 4.04, 0.27, 4) }
    }
    const rose = kit.disk(dom, kit.glow('#ffb35c', '#4f6f8f'), 0.46, 0.05, 0, 3.2, 0.24); rose.rotation.x = Math.PI / 2
    kit.ring(dom, pale, 0.49, 0.055, 0, 3.2, 0.3)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(dom, pale, [0, 3.2, 0.31], [Math.cos(a) * 0.46, 3.2 + Math.sin(a) * 0.46, 0.31], 0.018); kit.ring(dom, pale, 0.09, 0.015, Math.cos(a + 0.39) * 0.33, 3.2 + Math.sin(a + 0.39) * 0.33, 0.31) }
    for (const x of [-0.95, 0, 0.95]) { const w = x ? 0.4 : 0.56, h = x ? 0.42 : 0.55; kit.cut(dom, pale, [[-w / 2 - 0.08, 0], [w / 2 + 0.08, 0], [w / 2 + 0.08, h], [0, h + 0.36], [-w / 2 - 0.08, h]], 0.06, x, 0.02, 0.27); kit.cut(dom, '#5a3f34', [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.02], [0, h + 0.24], [-w / 2, h - 0.02]], 0.08, x, 0.02, 0.28) }
    // An angel on the left tower, for those who have met him before.
    kit.lathe(dom, '#6f8a80', [[0, 0], [0.12, 0], [0.07, 0.35], [0, 0.4]], -2.2, 4.98, -0.35, 8); kit.ball(dom, '#6f8a80', 0.075, -2.2, 5.45, -0.35); for (const s of [-1, 1]) kit.cut(dom, '#8fa89e', [[0.03 * s, 0], [0.3 * s, 0.22], [0.34 * s, 0.52], [0.05 * s, 0.24]], 0.03, -2.2, 5.1, -0.44)

    // The statues: three rows of niches. The rows fill again when somebody asks.
    const rowY = [1.02, 1.67, 2.32], N = 13, across = (i: number) => -2.52 + i * 0.42, front = (x: number) => (Math.abs(x) > 1.6 ? 0.3 : 0.29)
    for (const y of rowY) { kit.box(dom, pale, 4.4 + 1.3, 0.07, 0.2, 0, y - 0.09, 0.3); for (let i = 0; i < N; i++) kit.cut(dom, deep, [[-0.16, 0], [0.16, 0], [0.16, 0.44], [0, 0.6], [-0.16, 0.44]], 0.04, across(i), y - 0.02, front(across(i))) }
    const wall = kit.live(dom), saint = (p: T.Object3D, x: number, i: number) => {
      const c = ['#f0f3ea', '#e2e8df', '#f5efe0'][i % 3]
      kit.lathe(p, c, [[0, 0], [0.11, 0], [0.075, 0.2], [0.09, 0.31], [0, 0.35]], x, 0, 0.38, 8)
      kit.ball(p, c, 0.06, x, 0.4, 0.38)
      if (i % 4 === 1) kit.cone(p, c, 0.055, 0.12, x, 0.43, 0.38, 6)
      if (i % 4 === 2) kit.disk(p, '#e2b04a', 0.05, 0.05, x, 0.44, 0.38, 0.062, 6)
      if (i % 3 === 0) kit.rod(p, c, [x + 0.12, 0, 0.42], [x + 0.12, 0.48, 0.42], 0.013)
    }
    const rows = rowY.map((y, r) => { const g = kit.live(wall, 0, y, 0); for (let i = 0; i < N; i++) if (r || i !== 11) saint(g, across(i), i + r * 5); return g })
    // Saint Denis, who carries his own head, is always the last to arrive.
    const denis = kit.live(wall, across(11), rowY[0], 0.38), nods = kit.live(denis, 0, 0.2, 0.13)
    kit.lathe(denis, '#c3cdc6', [[0, 0], [0.12, 0], [0.075, 0.2], [0.1, 0.32], [0.045, 0.36], [0.04, 0.4], [0, 0.4]], 0, 0, 0, 10); kit.ball(nods, '#fffaf0', 0.066, 0, 0, 0); kit.cone(nods, '#e2b04a', 0.058, 0.13, 0, 0.035, 0, 6)
    for (const s of [-1, 1]) { kit.rod(denis, '#e2e8df', [s * 0.08, 0.28, 0], [s * 0.05, 0.17, 0.12], 0.022); kit.ball(nods, '#4a4038', 0.013, s * 0.026, 0.006, 0.058) }
    const lift = kit.live(wall, 0, 0, 0.95); kit.box(lift, '#b98a5a', 1.5, 0.05, 0.42); for (const s of [-1, 1]) kit.rod(lift, '#7a6a55', [s * 0.7, 0, 0.16], [s * 0.7, -2.4, 0.16], 0.02)
    const masons = [-0.42, 0.42].map((x, i) => kit.person(lift, x, 0.05, 0, { coat: i ? '#3b7ea1' : '#d8573c', hat: '#f2c14a', size: 1.15, turn: Math.PI }))
    act('westfront', wall, {
      seconds: 10,
      cues: [[0.1, () => sound.hiss({ from: 500, to: 160, dur: 0.6, vol: 0.12 })], ...[0, 1, 2].flatMap((r): [number, () => void][] => [[1.5 + r * 1.3, () => { sound.tune('88:.5 88:.5 88:.5', { bpm: 420, voice: 'glass', vol: 0.06 }); burst(dom, 0, rowY[r] + 0.3, 0.8, { colors: ['#f4f1e6', '#cfd6cf'], n: 14, spread: 1.6 }) }], [2.1 + r * 1.3, () => sound.note([60, 64, 67][r], { voice: 'organ', dur: 0.9, vol: 0.1 })]]), ...[5.4, 5.75, 6.1, 6.45, 6.8].map((s): [number, () => void] => [s, () => sound.note(43, { voice: 'wood', dur: 0.1, vol: 0.14 })]), [7.5, () => sound.glide(300, 720, { dur: 0.45 })], [8.1, () => { for (const n of [60, 64, 67, 72, 76]) sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.09 }) }]],
      play(t) {
        rows.forEach((g, r) => { const k = t <= 0 ? 1 : t < 0.7 ? 1 - ramp(t, 0.05, 0.6) : pop(part(t, 1.6 + r * 1.3, 2.3 + r * 1.3)); g.visible = k > 0.02; g.scale.y = Math.max(0.01, k); g.position.y = rowY[r] + 0.05 * hold(t, 8.1, 8.3, 9.3, 9.8) * Math.abs(Math.sin(t * 7 + r)) })
        const k = hold(t, 0.7, 1.1, 5.2, 5.8); lift.visible = k > 0.02; lift.position.y = lerp(-0.1, 0.45, k) + 0.65 * (ramp(t, 2.3, 2.9) + ramp(t, 3.6, 4.2)) * k
        masons.forEach((m, i) => { m.armR.rotation.x = -1.9 - 0.7 * Math.sin(t * 15 + i * 2) })
        const run = part(t, 5.2, 7.5), up = ramp(t, 7.5, 8.1), away = t > 0.05 && t < 8.1
        denis.visible = !(t > 0.6 && t < 5.2)
        denis.scale.setScalar(1 + 1.2 * (away && t > 4 ? 1 - up : 0))
        denis.position.set(away && t > 4 ? lerp(-4.6, across(11), run) : across(11), away && t > 4 ? lerp(0.08 + 0.13 * Math.abs(Math.sin(t * 9)) * (1 - up), rowY[0], up) + 0.5 * hop(t, 7.5, 8.1) : rowY[0], away && t > 4 ? lerp(3.25, 0.38, up) : 0.38)
        denis.rotation.y = away && t > 4 ? 1 * (1 - ramp(t, 7.2, 7.6)) : 0
        nods.rotation.y = 0.7 * Math.sin(t * 5) * hold(t, 5.3, 5.8, 7, 7.5)
      },
      focus: 0.29, look: [0, 1.6, 0.6],
    })

    // ---------- the sundial ----------
    const plaza = kit.live(town, ...square), bronze = '#4f7f72', gaze = 0.8
    plaza.rotation.y = Math.PI // drawn with noon towards +z, and noon is north
    kit.disk(plaza, '#cfc7b8', 0.62, 0.12, 0, 0, 0, 0.58, 8); kit.disk(plaza, '#d9d1c2', 0.45, 0.14, 0, 0.12, 0, 0.4, 8)
    kit.disk(plaza, '#eae3d5', 0.25, 3.2, 0, 0.26, 0, 0.19, 8); kit.disk(plaza, '#cfc7b8', 0.3, 0.12, 0, 3.46, 0, 0.34, 8)
    const king = kit.live(plaza, 0, 3.58, 0)
    king.scale.setScalar(1.25)
    for (const k of [-1, 1]) kit.disk(king, '#3a5f55', 0.07, 0.3, k * 0.09, 0, 0, 0.08, 8)
    kit.lathe(king, bronze, [[0, 0.2], [0.2, 0.2], [0.15, 0.42], [0.2, 0.66], [0.1, 0.76], [0, 0.77]], 0, 0, 0, 12); kit.ring(king, '#a9c9b8', 0.16, 0.022, 0, 0.42, 0).rotation.x = Math.PI / 2
    kit.ball(king, '#8fc0aa', 0.12, 0, 0.88, 0.01); kit.ball(king, bronze, 0.09, 0, 0.82, 0.05, 0.075, 0.075); kit.disk(king, bronze, 0.125, 0.1, 0, 0.92, 0, 0.09, 10)
    kit.cut(king, '#3a5f55', [[-0.3, 0], [0.3, 0], [0.19, 0.7], [-0.19, 0.7]], 0.05, 0, 0.02, -0.16)
    // One arm up, one hand on the spear.
    kit.rod(king, bronze, [0.17, 0.66, 0], [0.4, 0.98, 0.04], 0.05); kit.ball(king, '#8fc0aa', 0.055, 0.42, 1.02, 0.04); kit.rod(king, '#a9c9b8', [0.42, 0.95, 0.04], [0.42, 1.32, 0.04], 0.022); kit.rod(king, '#a9c9b8', [0.33, 1.2, 0.04], [0.51, 1.2, 0.04], 0.022)
    kit.rod(king, bronze, [-0.18, 0.64, 0], [-0.32, 0.42, 0.08], 0.05); kit.rod(king, '#a9c9b8', [-0.34, 0, 0.1], [-0.34, 1.1, 0.1], 0.02); kit.cone(king, '#a9c9b8', 0.045, 0.16, -0.34, 1.1, 0.1, 4)
    // Hours lie where the shadow falls: morning in the west, noon in the north, evening in the east. The figures are turned to be read from the west.
    const hour = (h: number, r: number): [number, number] => { const a = ((h - 6) / 12) * Math.PI; return [Math.cos(a) * r, Math.sin(a) * r] }
    const stones = Array.from({ length: 13 }, (_, i) => {
      const h = i + 6, [x, z] = hour(h, 2.32), g = kit.live(plaza, x, 0.004, z), big = h % 3 === 0
      kit.disk(g, big ? '#fff8e8' : '#8f7f6d', big ? 0.3 : 0.09, 0.05, 0, 0, 0, big ? 0.3 : 0.09, big ? 20 : 8)
      if (big) { const face = kit.group(g); face.rotation.y = Math.PI / 2; kit.sign(face, String(h), 0.36, 0, 0.053, 0, { bg: '#fff8e8', ink: '#a03a2a' }).rotation.x = -Math.PI / 2 }
      return g
    })
    const dark = kit.live(plaza), shadowInk = new T.MeshBasicMaterial({ color: '#2b2733', transparent: true, opacity: 0.5, depthWrite: false })
    kit.area(dark, shadowInk, [[0.4, -0.13], [1.75, -0.1], [2.02, -0.2], [2.12, 0], [2.02, 0.2], [1.75, 0.1], [0.4, 0.13]], { y: 0.03, h: 0.004, soft: false })
    const sun = kit.live(plaza); kit.ball(sun, kit.lit('#ffd34d'), 0.42); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.cone(sun, kit.lit('#ffb92e'), 0.1, 0.26, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0, 6).rotation.z = a - Math.PI / 2 }
    const guest = kit.person(plaza, 0, 0, 0, { coat: '#ff7a4a', trousers: '#3a4660', hair: '#33241d', size: 1.5 }), phone = kit.live(guest.g, 0.1, 0.42, 0.16)
    kit.box(phone, '#22242e', 0.4, 0.24, 0.03); kit.sign(phone, '13:00', 0.17, 0, 0.12, 0.018, { bg: '#d9f2ff', ink: '#1d3a72', font: '700 84px sans-serif' })
    secret('sundial', plaza, {
      seconds: 9,
      cues: [...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.6 + i * 0.5, () => sound.note(60 + [0, 2, 4, 7, 9, 12, 16][i], { voice: 'glass', dur: 0.5 })]), [3.8, () => sound.tune('48:2 48:2', { bpm: 170, voice: 'bell', vol: 0.16 })], [5, () => sound.tune('91:.5 96:.5', { bpm: 340, voice: 'glass', vol: 0.07 })], [6.6, () => sound.glide(330, 210, { dur: 0.5, type: 'triangle' })]],
      play(t) {
        const now = lerp(6, 12, ramp(t, 0.4, 3.7)) + 6 * ramp(t, 7.4, 8.5), a = ((now - 6) / 12) * Math.PI, k = hold(t, 0.1, 0.5, 8.4, 8.9)
        dark.visible = sun.visible = k > 0.02; dark.rotation.y = -a; dark.scale.set(k || 0.01, 1, 1)
        sun.position.set(-Math.cos(a) * 3.6, 3.1 + 1.6 * Math.sin(a), -1.4 - 0.8 * Math.sin(a)); sun.scale.setScalar(Math.max(0.01, k)); sun.rotation.z = t
        stones.forEach((s, i) => { s.position.y = 0.004 + (t > 0 ? 0.2 * Math.max(0, 1 - Math.abs(i + 6 - now) * 1.3) * k : 0) })
        const g = hold(t, 3.8, 4.1, 8.3, 8.8), walk = part(t, 3.9, 4.9); on(guest.g, g * 1.5)
        guest.g.position.set(lerp(3.2, 1.95, walk), 0, lerp(-2.4, -0.8, walk)); guest.g.rotation.y = lerp(-0.6, 1.45, ramp(t, 4.8, 5.1)); guest.walk(t * 10 * (walk < 1 ? 1 : 0))
        const show = hold(t, 5, 5.3, 8, 8.4); phone.visible = show > 0.02; phone.scale.setScalar(Math.max(0.01, show * 1.25)); phone.position.y = 0.3 + 0.32 * show
        guest.armL.rotation.x = -1.4 * show; guest.armR.rotation.x = -1.4 * show; guest.head.rotation.z = 0.3 * Math.sin(t * 5) * show
        king.rotation.y = gaze + 0.7 * hold(t, 5.6, 6, 7.2, 7.6); king.rotation.z = 0.09 * hold(t, 6.4, 6.6, 7.1, 7.4) * Math.sin(t * 11)
      },
      focus: 0.38, look: [0.3, 1.9, 0], photo: 5.9,
    })

    // ---------- the crown ----------
    kit.path(town, '#a8323a', [[0.7, 7.5], [-0.7, 7.5], [-2.1, 7.5]], 0.72, { y: 0.075 })
    const coronation = kit.live(town, -1.2, 0.08, 7.5), gold = '#eebb3f'; coronation.rotation.y = WEST
    const throne = kit.group(coronation, 0, 0, -0.45); kit.box(throne, '#8a2632', 0.5, 0.26, 0.38); kit.box(throne, gold, 0.56, 0.05, 0.42, 0, 0.24, 0); kit.box(throne, '#8a2632', 0.46, 0.75, 0.08, 0, 0.27, -0.19); kit.box(throne, gold, 0.54, 0.08, 0.1, 0, 1.0, -0.19); for (const s of [-1, 1]) { kit.ball(throne, gold, 0.06, s * 0.25, 1.12, -0.19); kit.rod(throne, gold, [s * 0.26, 0.28, 0.16], [s * 0.26, 0.45, 0.16], 0.03) }
    const seat = new T.Vector3(0.95, 0.78, -0.15); kit.disk(coronation, '#e9e4d8', 0.17, 0.6, seat.x, 0, seat.z, 0.13, 10); kit.disk(coronation, gold, 0.2, 0.05, seat.x, 0.58, seat.z); kit.ball(coronation, '#7b2f7d', 0.21, seat.x, 0.68, seat.z, 0.08)
    const crown = kit.live(coronation); kit.lathe(crown, gold, [[0.17, 0], [0.19, 0], [0.21, 0.1], [0.18, 0.1], [0.17, 0]], 0, 0, 0, 18)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.cone(crown, gold, 0.055, 0.13, Math.cos(a) * 0.185, 0.09, Math.sin(a) * 0.185, 4); kit.ball(crown, i % 2 ? '#9b59d0' : '#58b98a', 0.032, Math.cos(a) * 0.205, 0.05, Math.sin(a) * 0.205); if (i < 4) kit.tube(crown, gold, [[Math.cos(a) * 0.19, 0.1, Math.sin(a) * 0.19], [Math.cos(a) * 0.14, 0.26, Math.sin(a) * 0.14], [0, 0.3, 0], [-Math.cos(a) * 0.14, 0.26, -Math.sin(a) * 0.14], [-Math.cos(a) * 0.19, 0.1, -Math.sin(a) * 0.19]], 0.018) }
    kit.ball(crown, '#5b7fd0', 0.055, 0, 0.35, 0)
    const royal = (coat: string, trousers: string, hair: string) => { const p = kit.person(coronation, 0, 0, 0, { coat, trousers, hair, size: 1.75 }); return p }
    const old = royal('#8a2632', '#f4efe4', '#5a4030'), modern = royal('#26324f', '#26324f', '#c9b48a'); kit.cone(old.g, '#a8323a', 0.17, 0.3); kit.ring(old.g, '#fbf7ec', 0.1, 0.035, 0, 0.32, 0).rotation.x = Math.PI / 2; kit.box(modern.g, '#c8372d', 0.03, 0.2, 0.02, 0.02, 0.17, 0.095).rotation.z = 0.5
    const blessing = kit.live(coronation), beam = new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.38, depthWrite: false }); kit.disk(blessing, beam, 0.55, 2.6, 0, 0, 0.05, 0.16, 20)
    const halfway = (k: number, a: P3 | T.Vector3, b: P3, high: number) => { const A = Array.isArray(a) ? new T.Vector3(...a) : a; crown.position.lerpVectors(A, new T.Vector3(...b), k); crown.position.y += high * 4 * k * (1 - k) }
    const head: P3 = [0, 0.91, 0.0], above: P3 = [0, 1.25, 0.02]
    secret('crown', coronation, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('67:.5 67:.5 72:1.5 67:.5 72:1 76:2', { bpm: 190, voice: 'brass', vol: 0.09 })], [2.6, () => { sound.tune('72 76 79 84:2', { bpm: 300, voice: 'glass' }); burst(coronation, 0, 1.3, 0, { n: 26 }) }], [5, () => sound.tune('60 64', { bpm: 200, voice: 'wood' })], [6.4, () => sound.glide(500, 760, { dur: 0.4 })], [7, () => sound.tune('64:.5 60', { bpm: 200, voice: 'wood', vol: 0.16 })], [7.5, () => sound.glide(700, 260, { dur: 0.9 })], [8.5, () => { for (const n of [60, 64, 67, 71]) sound.note(n, { voice: 'organ', dur: 2, vol: 0.08 }) }]],
      play(t) {
        const a = hold(t, 0.1, 0.4, 4.6, 5), b = hold(t, 4.6, 5, 10.4, 10.9)
        on(old.g, a * 1.75); on(modern.g, b * 1.75)
        old.g.position.set(lerp(2.4, 0, ramp(t, 0.3, 1.6)) - 2.6 * ramp(t, 3.7, 4.9), 0, 0.02); old.g.rotation.y = -1.4 * hold(t, 0, 0.1, 1.4, 1.7) - 1.4 * ramp(t, 3.6, 3.8); old.walk(t * 9, t < 1.6 || t > 3.7 ? 0.6 : 0)
        modern.g.position.set(lerp(2.4, 0, ramp(t, 4.7, 5.9)), 0, 0.02); modern.g.rotation.y = -1.4 * (1 - ramp(t, 5.7, 6)); modern.walk(t * 9, t < 5.9 ? 0.6 : 0)
        const no = hold(t, 6.7, 6.95, 7.9, 8.2); if (t > 5.9) { modern.armR.rotation.set(-2.2 * no, 0, 0); modern.armL.rotation.x = 0 } modern.head.rotation.y = no * 0.6 * Math.sin(t * 13); modern.head.rotation.x = 0.35 * hold(t, 8.4, 8.8, 9.9, 10.3)
        if (t < 3.3) halfway(ramp(t, 1.7, 2.6), seat, head, 0.25)
        else if (t < 5.5) halfway(ramp(t, 3.4, 3.7), head, [seat.x, seat.y, seat.z], 0.3)
        else if (t < 7.4) halfway(ramp(t, 5.9, 6.6), seat, above, 0.15)
        else halfway(ramp(t, 7.4, 8.3), above, [seat.x, seat.y, seat.z], 0.05)
        crown.rotation.z = 0.35 * no * Math.sin(t * 6) - 0.28 * hold(t, 8.4, 8.8, 9.8, 10.5); crown.rotation.y = 0
        blessing.visible = t > 8.3 && t < 10.7; blessing.scale.set(1, Math.max(0.01, hold(t, 8.3, 8.9, 10.2, 10.7)), 1)
      },
      idle(t) { crown.rotation.y = t * 0.5; crown.position.y = seat.y + 0.03 + 0.03 * Math.sin(t * 2) },
      focus: 0.21, look: [0.2, 0.8, 0], photo: 6.9,
    })

    // ---------- the Archbishop's Palace, its stage and its boat ----------
    const court = kit.group(town, 0.9, 0, 11.55), plaster = '#e4d8c2', rough = '#a99a88', tile = '#8d4f3d'
    kit.area(court, '#cfc3ae', [[-2.1, -1.6], [2.1, -1.6], [2.2, 1.35], [-2, 1.4]], { h: 0.05, soft: false })
    const wing = (len: number, x: number, z: number, side: boolean, h: number, c: string) => {
      const g = kit.group(court, x, 0, z); if (side) g.rotation.y = Math.PI / 2
      kit.box(g, rough, len, 0.35, 0.96); kit.box(g, c, len, h, 0.92)
      kit.cut(g, tile, [[-0.56, 0], [0.56, 0], [0, 0.72]], len + 0.12, 0, h, 0).rotation.y = Math.PI / 2
      for (let i = 0; i < Math.round(len / 0.55); i++) { const u = (i + 0.5) * (len / Math.round(len / 0.55)) - len / 2; kit.box(g, i % 3 ? kit.window : kit.windowOff, 0.16, 0.26, 0.05, u, h * 0.55, 0.46); if (i % 2) kit.box(g, '#5f4335', 0.2, 0.36, 0.05, u, 0, 0.47) }
      return g
    }
    wing(4.3, 0, -1.2, false, 1.1, plaster); wing(2.1, -1.72, 0.1, true, 0.85, rough)
    kit.box(court, rough, 0.55, 1.5, 0.95, 0.4, 0, -1.2); kit.cone(court, tile, 0.55, 0.75, 0.4, 1.5, -1.2, 4).rotation.y = Math.PI / 4
    kit.box(court, rough, 1.3, 0.3, 0.14, -0.95, 0, 1.3)
    const stage = kit.live(town, 2.3, 0.05, 11.72); stage.rotation.y = WEST; stage.scale.setScalar(0.92)
    kit.box(stage, '#3d3444', 1.9, 0.2, 0.7); kit.box(stage, '#251f30', 1.9, 1.0, 0.05, 0, 0.2, -0.32); for (const s of [-1, 1]) { kit.rod(stage, '#8d8f9b', [s * 0.95, 0.2, 0.28], [s * 0.95, 1.35, 0.28], 0.025); kit.box(stage, '#17141f', 0.2, 0.42, 0.2, s * 0.8, 0.2, 0.1) } kit.rod(stage, '#8d8f9b', [-0.95, 1.35, 0.28], [0.95, 1.35, 0.28], 0.03)
    const spotlights = ['#ff5fa2', '#ffd24a', '#5fd0ff', '#b98aff'].map((c, i) => { const g = kit.live(stage, -0.66 + i * 0.44, 1.33, 0.28); kit.ball(g, kit.glow(c, '#6b6573', 1.8), 0.075); const ray = kit.live(g); const cone = kit.cone(ray, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, depthWrite: false }), 0.4, 2, 0, -2, 0, 14); cone.userData.ghost = true; return ray })
    for (const x of [-0.8, 0, 0.8]) kit.halo(stage, '#ffb0d8', 1.9, x, 0.75, 0.45, { strength: 0.3 })
    const band = [0, 1, 2].map((i) => { const p = kit.person(stage, -0.45 + i * 0.45, 0.2, 0.05, { coat: ['#e8e2d2', '#c8372d', '#2f9a86'][i], hair: ['#d9a53c', '#2b2024', '#a8562e'][i], size: 1.15 }); if (i !== 1) { kit.box(p.g, i ? '#5fd0ff' : '#ffb92e', 0.15, 0.09, 0.03, 0.02, 0.18, 0.12); kit.rod(p.g, '#6b4a35', [0.05, 0.23, 0.13], [0.26, 0.32, 0.13], 0.013) } else kit.rod(p.g, '#c9ccd6', [0, 0, 0.15], [0, 0.4, 0.13], 0.01); return p })
    const crowd = [0, 1, 2].map((r) => { const g = kit.live(stage, 0, -0.03, 0.78 + r * 0.3); for (let i = 0; i < 7; i++) { const x = -1.05 + i * 0.35 + (r % 2) * 0.14, c = ['#d8573c', '#3b7ea1', '#e9b23b', '#6f9e5b', '#b98ae0', '#e8e2d2'][(i * 2 + r) % 6]; kit.lathe(g, c, [[0, 0], [0.12, 0], [0.09, 0.24], [0, 0.3]], x, 0, 0, 8); kit.ball(g, ['#f0c09a', '#8a5a3c', '#e0a878'][(i + r) % 3], 0.085, x, 0.37, 0); kit.ball(g, ['#33241d', '#d9a53c', '#6d4630'][(i + r * 2) % 3], 0.088, x, 0.395, 0.02, 0.07); for (const s of [-1, 1]) kit.rod(g, c, [x + s * 0.09, 0.25, 0], [x + s * 0.13, 0.48, -0.04], 0.025) } return g })
    const ghost = kit.live(stage), habit = kit.lit('#dcecff'); kit.lathe(ghost, habit, [[0, 0], [0.16, 0], [0.12, 0.3], [0.1, 0.42], [0, 0.46]], 0, -0.25, 0, 12); kit.ball(ghost, habit, 0.11, 0, 0.29, 0); kit.ball(ghost, '#33405a', 0.075, 0, 0.29, 0.05); for (const s of [-1, 1]) { kit.ball(ghost, habit, 0.017, s * 0.03, 0.31, 0.122); kit.rod(ghost, habit, [s * 0.09, 0.1, 0], [s * 0.3, 0.32, 0], 0.04) } kit.halo(ghost, '#a9d2ff', 1.3, 0, 0, 0, { strength: 0.4, always: true })
    secret('olavsfest', stage, {
      seconds: 10, when: 'night', otherwise: 'Sound check is over, and the band is having waffles. The concert starts after dark.',
      cues: [...Array.from({ length: 20 }, (_, i): [number, () => void] => [0.6 + i * 0.44, () => { sound.note(i % 2 ? 58 : 34, { voice: 'wood', dur: 0.1, vol: i % 2 ? 0.08 : 0.26 }); const n = [57, 57, 60, 62, 64, 62, 60, 57][i % 8]; sound.note(n, { voice: 'brass', dur: 0.34, vol: 0.09 }); if (i % 4 === 0) sound.note(n - 12, { voice: 'brass', dur: 0.8, vol: 0.07 }) }]), [3.4, () => sound.glide(300, 900, { dur: 0.9, vol: 0.06 })], [8.4, () => sound.hiss({ from: 1600, to: 2400, dur: 1.3, vol: 0.14 })]],
      play(t) {
        const k = hold(t, 0.1, 0.6, 9.2, 9.9), beat = (t - 0.6) * (Math.PI / 0.44)
        spotlights.forEach((r, i) => { r.visible = k > 0.02; r.rotation.set(-0.5 + 0.3 * Math.sin(t * 2.2 + i), 0, 0.5 * Math.sin(t * 1.7 + i * 1.6)); r.scale.setScalar(Math.max(0.01, k)) })
        band.forEach((p, i) => { on(p.g, k * 1.15); p.g.position.y = 0.2 + 0.05 * Math.abs(Math.sin(beat / 2 + i)); p.armR.rotation.x = -1 + 0.5 * Math.sin(beat * 2 + i); p.armL.rotation.x = i === 1 ? -2.4 : -1.1; p.head.rotation.x = 0.3 * Math.sin(beat) })
        crowd.forEach((g, r) => { on(g, k); g.position.y = -0.03 + 0.12 * k * Math.abs(Math.sin(beat / 2 + r * 0.8)) })
        // Out of the back wall he comes, and over everybody's heads he goes.
        const s = part(t, 3.2, 9), f = hold(t, 3.2, 3.8, 8.8, 9.3); on(ghost, f * 1.3); ghost.position.set(0.9 * Math.sin(s * 9), lerp(0.7, 0.62, ramp(t, 4, 4.6)) + 0.5 * hop(t, 3.6, 4.7) + 0.07 * Math.sin(beat), lerp(0.1, 1.15, ramp(t, 3.7, 4.7)) + 0.22 * Math.sin(s * 14) * ramp(t, 4.7, 5.2)); ghost.rotation.set(-1.25 * hold(t, 4, 4.7, 8.5, 9), 0, 0.4 * Math.sin(s * 11))
      },
      focus: 0.21, look: [0, 0.6, 0.5], photo: 6.2,
    })

    const flight = kit.live(town), cog = kit.live(flight), wood = '#7d5638'
    kit.cut(cog, wood, [[-0.95, 0.42], [-0.7, 0], [0.7, 0], [1.05, 0.5], [0.6, 0.28], [-0.55, 0.28]], 0.52); kit.rod(cog, wood, [0, 0.2, 0], [0, 1.75, 0], 0.035); const sail = kit.cut(cog, '#f3ead6', [[-0.52, 0], [0.52, 0], [0.45, 0.95], [-0.45, 0.95]], 0.03, 0.05, 0.68, 0); sail.rotation.y = 1.35; for (const s of [0, 1]) kit.box(cog, '#c8372d', s ? 0.12 : 0.55, s ? 0.55 : 0.12, 0.05, 0.05, s ? 0.88 : 1.12, 0).rotation.y = 1.35
    const bishop = kit.person(flight, 0, 0, 0, { coat: '#f4efe4', trousers: '#8a2632', size: 1.55 }); kit.cone(bishop.g, '#f4efe4', 0.15, 0.28); kit.box(bishop.g, gold, 0.035, 0.24, 0.02, 0, 0.09, 0.115); kit.cone(bishop.head, '#f4efe4', 0.09, 0.2, 0, 0.12, 0, 4); kit.box(bishop.head, gold, 0.03, 0.12, 0.02, 0, 0.13, 0.075)
    const helpers = [0, 1].map((i) => { const p = kit.person(flight, 0, 0, 0, { coat: '#7a5a42', trousers: '#5f4335', hair: '#6d4630', size: 1.35 }); const box = kit.live(p.g, 0, 0.42, 0.02); kit.box(box, i ? '#9c6b3c' : '#7a4a2c', 0.34, 0.18, 0.22, 0, 0.12, 0); kit.box(box, gold, 0.36, 0.04, 0.23, 0, 0.22, 0); if (!i) { kit.rod(box, '#d9dde2', [-0.1, 0.25, 0], [0.28, 0.5, 0], 0.018); kit.ball(box, '#d9dde2', 0.09, 0.3, 0.52, 0, 0.1, 0.015) } p.armL.rotation.z = -2.7; p.armR.rotation.z = 2.7; return p })
    const guard = kit.person(flight, 0, 0, 0, { coat: '#c8372d', trousers: '#2b2f45', hat: '#9aa2ad', size: 1.45 }), pennant = kit.live(guard.g, 0.16, 0, 0); kit.flag(pennant, 0, 0.1, 0, { h: 0.8, field: '#c8102e', cross: '#ffffff' })
    const lane = new T.CatmullRomCurve3(shore([[63.4236, 10.3957], [63.4236, 10.3978], [63.4242, 10.3999], [63.4254, 10.4013], [63.4272, 10.4016]]).map(([x, z]) => new T.Vector3(x, -G + 0.02, z)))
    const lens = kit.live(flight) // the camera looks into the yard first, and then goes with the boat
    act('palace', flight, {
      seconds: 11,
      cues: [[0.2, () => sound.tune('48:2 48:2 48:2', { bpm: 110, vol: 0.14 })], ...[0.9, 1.3, 1.7, 2.1, 2.5].map((s): [number, () => void] => [s, () => sound.note(45, { voice: 'wood', dur: 0.08, vol: 0.14 })]), [4.4, () => sound.hiss({ from: 700, to: 300, dur: 2.4, vol: 0.1 })], [6.6, () => sound.tune('60:.5 60:.5 60:.5 65', { bpm: 260, voice: 'brass', vol: 0.09 })], [8.1, () => { sound.note(40, { voice: 'wood', vol: 0.2 }) }], [8.5, () => { sound.note(40, { voice: 'wood', vol: 0.2 }) }]],
      play(t) {
        const all = hold(t, 0, 0.3, 10.4, 10.9), s = 0.42 * ramp(t, 4.2, 9.8), d = lane.getTangentAt(s); lane.getPointAt(s, cog.position); cog.rotation.set(0.05 * Math.sin(t * 2), Math.atan2(-d.z, d.x), 0); on(cog, all * 1.25); lens.position.lerpVectors(new T.Vector3(1.2, 0.5, 12.3), new T.Vector3(cog.position.x - 0.3, 0.9, cog.position.z - 0.2), ramp(t, 2.4, 5))
        const deck = (x: number) => cog.localToWorld(new T.Vector3(x, 0.28, 0)).sub(town.getWorldPosition(new T.Vector3()))
        cog.updateMatrixWorld()
        ;[bishop, ...helpers].forEach((p, i) => {
          const go = part(t, 0.3 + i * 0.45, 3 + i * 0.45), leap = ramp(t, 3 + i * 0.35, 3.5 + i * 0.35), from = new T.Vector3(lerp(0.7, 1, go) + (i - 1) * -0.55 * go, 0.05, lerp(11.7, 14.1, go)), to = deck([0.62, -0.25, -0.6][i])
          on(p.g, all * [1.55, 1.35, 1.35][i]); p.g.position.lerpVectors(from, to, leap); p.g.position.y += 0.5 * hop(t, 3 + i * 0.35, 3.5 + i * 0.35)
          p.g.rotation.y = leap < 0.5 ? 0.2 : i ? cog.rotation.y + 1.6 : -1.1; const n = leap > 0 ? 0 : Math.sin(t * 13 + i) * 0.8; p.legL.rotation.x = n; p.legR.rotation.x = -n
        })
        bishop.armR.rotation.z = 2.5 * hold(t, 5.4, 5.8, 9.6, 10) + 0.35 * Math.sin(t * 8) * hold(t, 5.4, 5.8, 9.6, 10)
        const g = part(t, 5.9, 7.7); on(guard.g, hold(t, 5.8, 6.1, 10.4, 10.9) * 1.45); guard.g.position.set(lerp(0.2, 2.7, g), 0.05, lerp(12, 14, g)); guard.g.rotation.y = lerp(1.2, 0.8, ramp(t, 7.6, 7.9)); guard.walk(t * 13, g < 1 ? 0.9 : 0); if (g >= 1) { guard.legR.rotation.x = -0.9 * Math.abs(Math.sin((t - 7.7) * 7.8)) * hold(t, 7.7, 7.9, 9.4, 9.7); guard.armL.rotation.x = -2.4 }
      },
      focus: 0.3, look: lens, walk: [[0, 15, 40, 0.75], [2.4, 15, 40, 0.75], [5, 82, 32, 0.75]], photo: 8,
    })

    // ---------- the mint ----------
    const mint = kit.live(town, 3.7, 0.03, 13.3), silver = '#e8edf2'; mint.rotation.y = WEST; mint.scale.setScalar(0.9)
    kit.box(mint, rough, 0.75, 0.7, 0.5, 0, 0, -0.45); kit.cut(mint, tile, [[-0.45, 0], [0.45, 0], [0, 0.35]], 0.6, 0, 0.7, -0.45); kit.cut(mint, '#2d2430', [[-0.2, 0], [0.2, 0], [0.2, 0.38], [0, 0.52], [-0.2, 0.38]], 0.04, 0, 0, -0.19)
    kit.disk(mint, '#8a6a4c', 0.15, 0.17, 0.05, 0, 0.18, 0.13, 10); kit.box(mint, '#4a4c58', 0.3, 0.1, 0.17, 0.05, 0.17, 0.18)
    const smith = kit.person(mint, -0.3, 0, 0.1, { coat: '#8a6a4c', trousers: '#4a3a30', hat: '#c8553d', size: 1.25, turn: 1.1 }); const hammer = kit.live(smith.armR, 0.03, -0.15, 0); kit.rod(hammer, '#8a5a3a', [0, 0, -0.03], [0, 0, 0.24], 0.016); kit.box(hammer, '#596070', 0.08, 0.14, 0.08, 0, -0.07, 0.24)
    const coins = Array.from({ length: 7 }, (_, i) => { const g = kit.live(mint), last = i === 6, r = last ? 0.34 : 0.2; const c = kit.disk(g, silver, r, 0.06, 0, 0, 0, r, 22); c.rotation.x = Math.PI / 2; c.position.z = -0.03; const rim = kit.ring(g, '#aeb9c4', r * 0.82, 0.018, 0, 0, 0.032); rim.scale.z = 0.6; kit.box(g, '#8f9dab', r * 0.2, r * 1.1, 0.02, 0, -r * 0.55, 0.03); kit.box(g, '#8f9dab', r * 0.9, r * 0.2, 0.02, 0, r * 0.08, 0.03); return g })
    const strike = (i: number) => 0.7 + i * 0.62
    secret('mint', mint, {
      seconds: 8.5,
      cues: [...coins.map((_, i): [number, () => void] => [strike(i), () => { sound.note(i === 6 ? 79 : 88 + (i % 2) * 3, { voice: 'bell', dur: 0.3, vol: 0.13 }); burst(mint, 0.05, 0.37, 0.2, { n: 8, colors: ['#fff6c8', '#ffb347'], size: 0.035 }) }]), [6.2, () => sound.tune('76:.5 79:.5 84:.5 88', { bpm: 340, voice: 'glass' })]],
      play(t) {
        const beat = t <= 0 ? 0 : t < strike(6) + 0.3 ? Math.abs(Math.sin(((t - 0.7) / 0.62) * Math.PI)) : 0; smith.armR.rotation.x = -0.6 - 1.9 * beat
        smith.armL.rotation.x = -0.7 - 2 * hold(t, 5.4, 5.7, 7.6, 8); smith.g.position.y = 0.12 * hold(t, 5.4, 5.6, 7.4, 7.7) * Math.abs(Math.sin(t * 8))
        coins.forEach((c, i) => {
          const a = strike(i), k = ramp(t, a, a + 0.75), gone = 1 - ramp(t, 7.7 + i * 0.05, 8.1 + i * 0.05), last = i === 6, r = last ? 0.34 : 0.2
          c.visible = t > a && gone > 0.02; c.scale.setScalar(Math.max(0.01, gone))
          // The small ones line up on the grass, the last one rolls in behind and turns its face to us.
          const end = last ? 0.42 : -0.35 + i * 0.32
          c.position.set(lerp(0.05, end, k), lerp(0.35, last ? 0.92 : r, k) + (last ? 0.6 : 0.7) * hop(t, a, a + 0.75), lerp(0.18, last ? 0.85 : 0.95, k)); c.rotation.set(0, 0, -TAU * k * (last ? 1 : 2)); if (last) c.rotation.y = TAU * ramp(t, a + 0.75, a + 2)
        })
      },
      idle(t) { smith.armR.rotation.x = -0.6 - 0.9 * Math.max(0, Math.sin(t * 2.4)) },
      focus: 0.22, look: [0.25, 0.45, 0.4], photo: 6.6,
    })

    // ---------- the spring ----------
    const well = kit.live(town, 5.6, 0, 4.4); well.rotation.y = WEST
    kit.disk(well, '#9b968a', 0.44, 0.42, 0, 0, 0, 0.4, 14); kit.disk(well, '#1f3a48', 0.31, 0.02, 0, 0.42, 0); kit.ring(well, '#c7c1b2', 0.36, 0.075, 0, 0.42, 0).rotation.x = Math.PI / 2
    for (const s of [-1, 1]) kit.rod(well, '#7a5a42', [s * 0.4, 0, 0], [s * 0.4, 1.2, 0], 0.04); kit.cut(well, '#8d4f3d', [[-0.62, 0], [0.62, 0], [0, 0.36]], 0.72, 0, 1.18, 0); kit.rod(well, '#5f4335', [-0.42, 1.05, 0], [0.42, 1.05, 0], 0.035)
    const bucket = kit.live(well), rope = kit.live(well, 0, 1.05, 0); kit.disk(bucket, '#a9743f', 0.12, 0.2, 0, 0, 0, 0.16, 12); kit.ring(bucket, '#4a4c58', 0.145, 0.013, 0, 0.12, 0).rotation.x = Math.PI / 2; kit.rod(rope, '#e2d3b0', [0, 0, 0], [0, -1, 0], 0.014)
    const jet = kit.live(well, 0, 0.4, 0), foam = kit.glass('#a9e4f5', 0.75); kit.lathe(jet, foam, [[0.2, 0], [0.13, 0.5], [0.15, 0.85], [0.3, 1], [0, 1.02]], 0, 0, 0, 16)
    const petals = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, r = 0.75 + 0.25 * dice(i), g = kit.live(well, Math.cos(a) * r, 0.03, Math.sin(a) * r); kit.rod(g, '#4f8a45', [0, 0, 0], [0, 0.26, 0], 0.016); kit.ball(g, ['#ff8fb4', '#ffd24a', '#ffffff', '#b98ae0'][i % 4], 0.1, 0, 0.3, 0, 0.055); kit.ball(g, '#e2a63c', 0.035, 0, 0.35, 0); return g })
    secret('well', well, {
      seconds: 9,
      cues: [[0.2, () => sound.glide(900, 260, { dur: 1.8, vol: 0.05 })], [2.3, () => sound.note(76, { voice: 'glass', dur: 0.9, vol: 0.12 })], [3, () => sound.hiss({ from: 260, to: 1900, dur: 1.2, vol: 0.16 })], [3.8, () => { sound.tune('67 71 74 79 83:2', { bpm: 330, voice: 'glass' }); burst(well, 0, 1.7, 0, { n: 40, colors: ['#a9e4f5', '#ffffff'], up: 2.4 }) }], [4.8, () => burst(well, 0, 1.8, 0, { n: 30, colors: ['#a9e4f5', '#ffffff'] })], [5.8, () => burst(well, 0, 1.8, 0, { n: 30, colors: ['#a9e4f5', '#ffffff'] })]],
      play(t) {
        const down = ramp(t, 0.2, 1.9), k = hold(t, 3.1, 3.9, 6.9, 7.9), y = t < 3.1 ? 0.6 - 0.62 * down : lerp(-0.02, 1.42, k) + 0.6 * ramp(t, 6.9, 7.9) * (1 - k)
        bucket.position.set(0.0, t > 7.9 ? 0.58 + 0.02 * ramp(t, 7.9, 8.4) : y, t < 3.1 || t > 7.9 ? 0 : 0.55 * k); bucket.visible = t < 1.6 || t > 3.1; bucket.rotation.z = 0.2 * k * Math.sin(t * 7)
        rope.visible = t < 3.1 || t > 7.9; rope.scale.y = Math.max(0.05, 1.05 - bucket.position.y - 0.18)
        jet.visible = k > 0.02; jet.scale.set(1, Math.max(0.01, k * (1 + 0.06 * Math.sin(t * 15))), 1); jet.position.z = 0.55 * k; jet.position.y = 0.36
        petals.forEach((p, i) => on(p, pop(part(t, 4 + i * 0.12, 4.5 + i * 0.12)) * (1 - ramp(t, 8.2, 8.8)) * (t > 4 ? 1.25 : 0)))
      },
      focus: 0.21, look: [0, 0.85, 0.1], photo: 5.7,
    })

    // ---------- wide streets against fire ----------
    const quarter = kit.live(town, -4.7, 0.04, -5.1), tone = ['#c8553d', '#e2a63c', '#e9dcc0', '#7f9a8c', '#d98d6a', '#8aa6c0', '#b8402f', '#f0d6a2']
    quarter.rotation.y = GRID
    const homes = tone.map((c, i) => {
      const g = kit.live(quarter), row = i < 4 ? -1 : 1, h = (i < 4 ? 0.58 : 0.34) + 0.14 * dice(i, 4)
      kit.cut(g, c, [[-0.36, 0], [0.36, 0], [0.36, h], [0, h + 0.36], [-0.36, h]], 0.72); for (const s of [-1, 1]) { const m = kit.box(g, '#5b4a48', 0.55, 0.055, 0.8, s * 0.2, h + 0.15, 0); m.rotation.z = -s * 0.785 }
      for (const s of [-1, 1]) { kit.box(g, '#fff8ec', 0.17, 0.24, 0.03, s * 0.18, h * 0.42, 0.36); kit.box(g, kit.window, 0.12, 0.18, 0.05, s * 0.18, h * 0.44, 0.36) }
      const fire = kit.live(g, 0, h + 0.1, 0.05); kit.cone(fire, kit.lit('#ff7a2a'), 0.25, 0.75, 0, 0, 0, 7); kit.cone(fire, kit.lit('#ffd24a'), 0.14, 0.45, 0, 0, 0.14, 7)
      const x = -1.5 + (i % 4) * 0.98
      return { g, fire, neat: [x, row * 1.12, 0] as P3, old: [x * 0.62 + 0.3 * (dice(i) - 0.5), row * 0.42 + 0.2 * (dice(i, 1) - 0.5), 1.1 * (dice(i, 2) - 0.5)] as P3 }
    })
    const general = kit.person(quarter, 0, 0, 0, { coat: '#2f4a86', trousers: '#f4efe4', hair: '#e9e4d8', size: 1.6 }); kit.disk(general.head, '#241f2b', 0.15, 0.03, 0, 0.13, 0, 0.15, 3); kit.disk(general.head, '#241f2b', 0.085, 0.09, 0, 0.13, 0, 0.07, 10)
    const ruler = kit.live(general.g, 0.1, 0.22, 0.12); kit.box(ruler, '#ffd24a', 0.05, 0.09, 0.95, 0, 0, 0); for (let i = 0; i < 9; i++) kit.box(ruler, '#33251d', 0.055, i % 2 ? 0.03 : 0.055, 0.012, 0, 0.04, -0.42 + i * 0.105)
    const jumper = kit.live(quarter); kit.cone(jumper, kit.lit('#ff7a2a'), 0.27, 0.72, 0, 0, 0, 7); kit.cone(jumper, kit.lit('#ffd24a'), 0.17, 0.42, 0, 0, 0.13, 7); for (const s of [-1, 1]) kit.ball(jumper, '#33251d', 0.03, s * 0.07, 0.24, 0.24)
    act('streets', quarter, {
      seconds: 11.5,
      cues: [[0.2, () => sound.tune('55:.5 53:.5 52', { bpm: 240, voice: 'wood' })], [1.2, () => sound.hiss({ from: 500, to: 1500, dur: 2.4, vol: 0.16 })], [3.4, () => sound.glide(320, 90, { dur: 0.8, type: 'triangle' })], [4, () => sound.tune('60:.5 r:.5 60:.5 r:.5 62:.5 r:.5 64:.5 r:.5 67', { bpm: 190, voice: 'brass', vol: 0.07 })], [7.6, () => sound.hiss({ from: 600, to: 1500, dur: 0.6 })], [8.4, () => sound.glide(300, 800, { dur: 0.4 })], [8.9, () => { sound.hiss({ from: 3000, to: 500, dur: 0.8, vol: 0.18 }); burst(quarter, 0.05, 0.3, 0, { n: 22, colors: ['#9a9aa2', '#d5d5da'], gravity: -0.6, up: 0.8, speed: 0.6, size: 0.09 }) }], [9.7, () => sound.tune('67:.5 72', { bpm: 260, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const walk = part(t, 4, 7), gx = lerp(-2.4, 2.1, walk)
        homes.forEach(({ g, fire, neat, old }, i) => {
          const built = ramp(t, 4.3 + (i % 4) * 0.68, 5 + (i % 4) * 0.68), k = ramp(t, 0.1, 0.9) * (1 - built), burnt = ramp(t, 2.5 + i * 0.08, 3.5 + i * 0.08) * (1 - built)
          g.position.set(lerp(neat[0], old[0], k), 0, lerp(neat[1], old[1], k)); g.rotation.y = lerp(neat[2], old[2], k); g.scale.set(1, 1 - 0.86 * burnt + 0.2 * hop(built, 0.5, 1), 1)
          const f = hold(t, 1 + i * 0.16, 1.5 + i * 0.16, 2.9 + i * 0.06, 3.7 + i * 0.05); on(fire, f * (1 + 0.18 * Math.sin(t * 17 + i * 2))); if (burnt > 0.1) fire.scale.y *= 1 + 2 * burnt
        })
        on(general.g, hold(t, 3.8, 4.1, 10.8, 11.3) * 1.6); general.g.position.set(gx, 0, 0); general.g.rotation.y = 1.4 * (1 - ramp(t, 6.9, 7.2)) - 0.9 * hold(t, 7.5, 7.9, 9.3, 9.6); general.walk(t * 9, walk < 1 ? 0.6 : 0); if (walk < 1) general.armL.rotation.x = general.armR.rotation.x = -0.8
        else general.armR.rotation.x = -2.6 * hold(t, 9.5, 9.8, 10.6, 10.9)
        ruler.rotation.y = walk < 1 ? 0 : 0.6; ruler.position.y = 0.22
        const f = hold(t, 7.4, 7.9, 8.8, 9.05); on(jumper, f * (1 + 0.12 * Math.sin(t * 19))); jumper.position.set(0.0, lerp(0.75, 0.02, ramp(t, 8.3, 8.8)) + 0.75 * hop(t, 8.2, 8.85), lerp(-0.85, 0.05, part(t, 8.2, 8.85)))
      },
      focus: 0.25, look: [0.1, 0.45, 0],
    })

    // ---------- the wooden palace ----------
    const manor = kit.live(town, 0.6, 0.03, -6.4), ochre = '#e6b04c', cream = '#fff4dc', slate = '#5a5560'; manor.rotation.y = GRID; manor.scale.setScalar(0.79)
    kit.box(manor, '#a99f90', 4.7, 0.14, 1.34); kit.box(manor, ochre, 4.6, 1.45, 1.24, 0, 0.1, 0); kit.box(manor, cream, 4.7, 0.07, 1.34, 0, 1.52, 0); kit.box(manor, cream, 4.66, 0.04, 1.29, 0, 0.82, 0)
    kit.cut(manor, slate, [[-0.72, 0], [0.72, 0], [0.3, 0.5], [-0.3, 0.5]], 4.75, 0, 1.58, 0).rotation.y = Math.PI / 2
    kit.box(manor, ochre, 1.3, 1.5, 0.12, 0, 0.1, 0.64); kit.cut(manor, cream, [[-0.76, 0], [0.76, 0], [0, 0.5]], 0.3, 0, 1.58, 0.58); kit.cut(manor, ochre, [[-0.55, 0.06], [0.55, 0.06], [0, 0.42]], 0.32, 0, 1.58, 0.58)
    const bay = [-2.02, -1.6, -1.18, -0.42, 0, 0.42, 1.18, 1.6, 2.02], face = (x: number) => (Math.abs(x) < 0.6 ? 0.7 : 0.62)
    for (const [f, y] of [0.27, 0.96].entries()) for (const x of bay) { if (!f && !x) continue; kit.box(manor, cream, 0.27, 0.46, 0.04, x, y - 0.03, face(x)); kit.box(manor, dice(x, f) > 0.35 ? kit.window : kit.windowOff, 0.2, 0.38, 0.05, x, y, face(x) + 0.005) }
    for (const x of [-2.27, -0.75, 0.75, 2.27]) kit.box(manor, cream, 0.09, 1.42, 0.06, x, 0.1, 0.63)
    kit.box(manor, cream, 0.36, 0.62, 0.05, 0, 0.12, 0.7); kit.box(manor, '#4d6b5a', 0.28, 0.55, 0.06, 0, 0.12, 0.71); kit.box(manor, '#c9c0ae', 0.7, 0.07, 0.34, 0, 0, 0.84)
    for (const x of [-1.6, -0.6, 0.6, 1.6]) kit.box(manor, '#9c5a48', 0.16, 0.34, 0.16, x, 2, 0)
    kit.flag(manor, 0, 2, 0.5, { h: 0.95 })
    const lady = kit.live(manor); kit.lathe(lady, '#e27fa6', [[0, 0], [0.13, 0], [0.09, 0.14], [0, 0.2]], 0, 0, 0, 10); kit.ball(lady, '#f0c09a', 0.085, 0, 0.26, 0.02); kit.ball(lady, '#ffffff', 0.12, 0, 0.42, -0.02, 0.15); for (const s of [-1, 1]) { kit.ball(lady, '#ffffff', 0.05, s * 0.11, 0.27, -0.01); kit.ball(lady, '#241d2b', 0.012, s * 0.032, 0.265, 0.1); kit.ball(lady, '#ff8a9a', 0.02, s * 0.055, 0.235, 0.085) } kit.ball(lady, '#ff6f91', 0.04, 0.07, 0.5, 0.05)
    const butler = kit.person(manor, 0, 0, 0, { coat: '#2b3350', trousers: '#f4efe4', hair: '#e9e4d8', size: 1.45 }), tray = kit.live(butler.g, 0, 0.38, 0.2); kit.disk(tray, silver, 0.15, 0.02); kit.ball(tray, '#ffffff', 0.06, 0, 0.06, 0, 0.05); kit.cone(tray, '#fff', 0.02, 0.05, 0, 0.1, 0)
    const peeks: [at: number, x: number, y: number][] = [[0.3, -2.02, 0.98], [1.7, 1.6, 0.98], [3.1, -1.18, 0.29], [4.5, 2.02, 0.29], [5.9, -0.42, 0.98]]
    act('stift', manor, {
      seconds: 10.5,
      cues: [...peeks.flatMap(([s], i): [number, () => void][] => [[s, () => sound.tune('79:.5 84:.5', { bpm: 380, voice: 'glass' })], [s + 0.65, () => sound.tune('60:.5 62:.5 64:.5 65:.5', { bpm: 480 + i * 30, voice: 'wood', vol: 0.09 })]]), [7.4, () => sound.glide(500, 160, { dur: 0.5, type: 'triangle' })], [8, () => { sound.tune('72 76 79 84:2', { bpm: 280, voice: 'glass' }); burst(manor, 0, 2.8, 0.75, { n: 22 }) }]],
      play(t) {
        const i = Math.max(0, peeks.findLastIndex(([s]) => t >= s)), [s, x, y] = peeks[i], final = t > 7.5
        const k = final ? hold(t, 7.7, 8.1, 9.8, 10.3) : t > 0 ? hold(t, s, s + 0.2, s + 0.95, s + 1.2) : 0
        lady.visible = k > 0.02; lady.scale.setScalar(final ? 1.5 : 1.25); lady.position.set(final ? 0.45 : x, final ? lerp(1.5, 2.12, k) : y - 0.1 * (1 - k), final ? 0.28 : lerp(face(x) - 0.25, face(x) + 0.1, k)); lady.rotation.z = 0.12 * Math.sin(t * 9) * k
        // He always arrives where she has just been.
        const stops = [2.6, ...peeks.map((p) => p[1]), 0], leg = t < 0.5 ? 0 : Math.min(5, Math.floor((t - 0.5) / 1.4)), go = ramp(t, 0.5 + leg * 1.4, 1.7 + leg * 1.4), bx = lerp(stops[leg], stops[leg + 1], go), tired = hold(t, 8.1, 8.6, 9.8, 10.2)
        on(butler.g, hold(t, 0.1, 0.4, 9.9, 10.4) * 1.45); butler.g.position.set(bx, 0, 1.35); const moving = go > 0.02 && go < 0.98 && t < 8.8
        butler.g.rotation.y = moving ? Math.sign(stops[leg + 1] - stops[leg]) * 1.3 : 0.15; butler.g.rotation.x = 1.35 * tired; butler.walk(t * 17, moving ? 0.9 : 0); butler.armL.rotation.x = butler.armR.rotation.x = -1.2
        tray.rotation.x = 0.2 * Math.sin(t * 12)
      },
      focus: 0.24, look: [0, 1, 0.6],
    })

    // ---------- the fish market and its clock ----------
    const hall = kit.group(town, -3.75, 0.03, -9.35); hall.rotation.y = GRID
    kit.box(hall, '#d8573c', 2.3, 0.85, 1.05); kit.box(hall, kit.window, 1.7, 0.42, 0.05, 0.15, 0.26, 0.52); for (let i = 0; i < 6; i++) kit.box(hall, cream, 0.05, 0.5, 0.07, -0.7 + i * 0.34, 0.22, 0.53); kit.box(hall, '#4b5563', 2.55, 0.1, 1.4, 0, 0.85, 0.08); kit.sign(hall, 'FISK', 0.32, -0.55, 1.12, 0.6, { bg: '#24485e', ink: '#ffffff' })
    const cod = (p: T.Object3D, size: number) => { const g = kit.live(p); g.scale.setScalar(size); kit.ball(g, '#9fb3b0', 0.4, 0, 0, 0, 0.16, 0.12); kit.ball(g, '#eef2ea', 0.34, 0.03, -0.045, 0, 0.12, 0.11); kit.cone(g, '#8fa6a3', 0.17, 0.26, -0.56, 0, 0, 4).rotation.z = -Math.PI / 2; kit.cone(g, '#8fa6a3', 0.09, 0.14, 0, 0.12, 0, 4); for (const s of [-1, 1]) { kit.ball(g, '#fff', 0.045, 0.27, 0.05, s * 0.09); kit.ball(g, '#1b1922', 0.025, 0.29, 0.055, s * 0.125) } return g }
    cod(hall, 0.8).position.set(0.55, 1.12, 0.3)
    const pier = kit.live(town, -2.35, 0.03, -11.5), iron = '#2f5d50'; pier.rotation.y = GRID
    kit.disk(pier, iron, 0.2, 0.16, 0, 0, 0, 0.14, 8); kit.rod(pier, iron, [0, 0.1, 0], [0, 1.25, 0], 0.055); kit.box(pier, iron, 0.56, 0.56, 0.46, 0, 1.22, 0); kit.cone(pier, iron, 0.44, 0.28, 0, 1.78, 0, 4).rotation.y = Math.PI / 4; kit.ball(pier, gold, 0.05, 0, 2.09, 0)
    const dial = kit.disk(pier, kit.glow('#ffe9b0', '#fffaf0', 0.9), 0.22, 0.03, 0, 1.5, 0.22); dial.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.box(pier, '#22242e', 0.02, i % 3 ? 0.02 : 0.045, 0.02, Math.sin(a) * 0.18, 1.49 + Math.cos(a) * 0.18, 0.255) }
    const hands = [0.11, 0.17].map((l, i) => { const g = kit.live(pier, 0, 1.5, 0.265 + i * 0.008); kit.box(g, '#22242e', i ? 0.022 : 0.034, l, 0.01); return g })
    // A big pair of scales: a very large cod against a not so large customer.
    const scale = kit.live(pier, 1.15, 0, 0.1), arm = kit.live(scale, 0, 0.3, 0); kit.cone(scale, '#6d7480', 0.2, 0.32, 0, 0, 0, 8); kit.box(arm, '#c9ced6', 1.7, 0.05, 0.12); for (const s of [-1, 1]) kit.disk(arm, silver, 0.24, 0.045, s * 0.75, 0.05, 0, 0.29, 18)
    const buyer = kit.person(pier, 0, 0, 0, { coat: '#ffd24a', trousers: '#3a4660', hat: '#3b7ea1', size: 1.35 }), monger = kit.person(pier, 2.75, 0, -0.15, { coat: '#f4f6f2', trousers: '#24485e', hair: '#a8562e', size: 1.45, turn: -0.5 }); kit.box(monger.g, '#3b7ea1', 0.15, 0.22, 0.02, 0, 0.13, 0.1)
    const giant = cod(pier, 1.45), tilt = (t: number) => (t <= 0 ? 0 : 0.27 * ramp(t, 1.4, 1.7) - 0.54 * ramp(t, 3.3, 3.45) + 0.27 * ramp(t, 8.6, 9.2))
    act('ravnkloa', pier, {
      seconds: 9.5,
      cues: [[0.3, () => sound.tune('67:.5 69:.5 71:.5 74', { bpm: 260, voice: 'wood' })], [1.5, () => sound.note(48, { voice: 'wood', vol: 0.16 })], [2.4, () => sound.glide(200, 460, { dur: 0.7 })], [3.35, () => { sound.note(36, { voice: 'wood', vol: 0.3, dur: 0.4 }); sound.glide(260, 1300, { dur: 0.8, vol: 0.09 }); burst(pier, 1.9, 0.4, 0.1, { colors: ['#cfeaf2', '#ffffff'], n: 20 }) }], [4.7, () => sound.tune('60:2 60:2 60:2', { bpm: 150, vol: 0.16 })], [7.6, () => sound.glide(700, 240, { dur: 0.5 })]],
      play(t) {
        const a = tilt(t); arm.rotation.z = a // plus: the left pan (the customer) goes down
        const pan = (s: number) => new T.Vector3(1.15 + s * 0.75 * Math.cos(a), 0.4 + s * 0.75 * Math.sin(a), 0.1)
        const top = new T.Vector3(0, 1.98, 0), L = pan(-1), walk = part(t, 0.2, 1.2), fly = part(t, 3.35, 4.5), back = part(t, 7.4, 8.1)
        on(buyer.g, (t <= 0 ? 0 : hold(t, 0, 0.3, 9, 9.4)) * 1.35)
        if (t < 3.35) { buyer.g.position.set(lerp(-1.1, L.x, walk), walk < 1 ? lerp(0, L.y, ramp(t, 0.9, 1.2)) : L.y, lerp(0.75, 0.1, walk)); buyer.g.rotation.set(0, lerp(1.4, 0.2, ramp(t, 1.1, 1.4)), 0) }
        else if (t < 7.4) { buyer.g.position.lerpVectors(pan(-1), top, fly); buyer.g.position.y += 1.2 * hop(t, 3.35, 4.5); buyer.g.rotation.set(0, 0, TAU * 2 * fly * (fly < 1 ? 1 : 0)) }
        else { buyer.g.position.lerpVectors(top, new T.Vector3(-0.55, 0, 0.75), ramp(back, 0, 1)); buyer.g.position.y += 0.4 * hop(t, 7.4, 8.1); buyer.g.rotation.set(0, 0.2, 0) }
        buyer.walk(t * 10, t < 1.1 ? 0.7 : 0); const up = hold(t, 3.4, 3.6, 4.4, 4.8), wave = hold(t, 5.4, 5.8, 7, 7.3); buyer.armL.rotation.z = -2.7 * up; buyer.armR.rotation.z = 2.7 * up + wave * (2.5 + 0.4 * Math.sin(t * 11)); if (t > 4.5 && t < 7.4) buyer.head.rotation.x = 0.6 * hold(t, 4.7, 5, 5.5, 5.8)
        else buyer.head.rotation.x = 0
        const drop = part(t, 2.9, 3.35), f = t > 0 && t < 9.4; giant.visible = f; const P = pan(1), off = ramp(t, 8.4, 9.2)
        giant.position.set(lerp(lerp(2.75, P.x, drop), 2.75, off), t < 3.35 ? lerp(1.12, P.y + 0.2, drop) + 0.75 * hop(t, 2.9, 3.35) : lerp(P.y + 0.22, 1.12, off) + 0.05 * Math.abs(Math.sin(t * 9)) * (1 - off), 0.1); giant.rotation.z = 0.12 * Math.sin(t * 14) * (t > 3.4 ? 1 : 0.5); giant.scale.setScalar(1.45 * Math.max(0.01, hold(t, 0, 0.4, 9, 9.4)))
        monger.armL.rotation.z = -2.7 * hold(t, 0, 0.4, 3.1, 3.5) - 1.2 * hold(t, 3.6, 3.9, 6, 6.4) - 2.7 * hold(t, 8.6, 9, 9.1, 9.4); monger.armR.rotation.z = -monger.armL.rotation.z
        hands[1].rotation.z = -0.5 - TAU * ramp(t, 4.6, 7.2); hands[0].rotation.z = 1.1 - (TAU / 12) * ramp(t, 4.6, 7.2)
      },
      focus: 0.23, look: [0.75, 1.15, 0],
    })
    // The Last Viking, in bronze, looking out at the fjord.
    kit.box(town, '#a99f90', 0.42, 0.24, 0.42, -0.6, 0.02, -12.4); kit.lathe(town, '#5d5346', [[0, 0], [0.17, 0], [0.13, 0.4], [0.15, 0.62], [0, 0.72]], -0.6, 0.26, -12.4, 10); kit.ball(town, '#5d5346', 0.11, -0.6, 1.04, -12.4); kit.cone(town, '#4a4238', 0.17, 0.12, -0.6, 1.08, -12.4, 10)

    // ---------- the king on the oars ----------
    const serpent = kit.live(root, -7.7, 0.06, -12), hull = '#8a5a36', oars: T.Group[] = []; serpent.rotation.y = -2.1; serpent.scale.setScalar(0.88)
    kit.cut(serpent, hull, [[-2.3, 0.75], [-1.95, 0.12], [-1.4, -0.12], [1.4, -0.12], [1.95, 0.12], [2.35, 0.85], [1.75, 0.36], [1.2, 0.27], [-1.2, 0.27], [-1.7, 0.36]], 0.62); kit.cut(serpent, '#a9743f', [[-1.95, 0.24], [-1.3, 0.1], [1.3, 0.1], [1.95, 0.24], [1.75, 0.38], [1.2, 0.29], [-1.2, 0.29], [-1.7, 0.38]], 0.68)
    kit.tube(serpent, hull, [[2.15, 0.6, 0], [2.42, 1.0, 0], [2.4, 1.35, 0], [2.6, 1.5, 0]], 0.09); kit.ball(serpent, '#c8553d', 0.17, 2.68, 1.5, 0, 0.12, 0.11); kit.cone(serpent, '#c8553d', 0.09, 0.26, 2.8, 1.47, 0, 6).rotation.z = -1.6; for (const s of [-1, 1]) { kit.ball(serpent, gold, 0.035, 2.72, 1.57, s * 0.09); kit.cone(serpent, gold, 0.04, 0.16, 2.56, 1.58, s * 0.06, 5) } kit.tube(serpent, '#c8553d', [[-2.15, 0.55, 0], [-2.5, 1.05, 0], [-2.35, 1.4, 0], [-2.12, 1.28, 0]], 0.075)
    for (let i = 0; i < 6; i++) { const s = kit.disk(serpent, ['#c8372d', '#ffd24a', '#3b7ea1'][i % 3], 0.17, 0.04, -1.25 + i * 0.5, 0.26, 0.35, 0.17, 14); s.rotation.x = Math.PI / 2; kit.ball(serpent, silver, 0.045, -1.25 + i * 0.5, 0.26, 0.4) }
    const crew = kit.live(serpent); for (let i = 0; i < 6; i++) { const x = -1.25 + i * 0.5; kit.lathe(crew, ['#6f9e5b', '#7a5a42', '#3b7ea1'][i % 3], [[0, 0], [0.13, 0], [0.1, 0.24], [0, 0.3]], x, 0.2, 0.06, 9); kit.ball(crew, '#f0c09a', 0.09, x, 0.57, 0.06); kit.ball(crew, ['#d9a53c', '#a8562e', '#6d4630'][i % 3], 0.075, x, 0.52, 0.11, 0.07, 0.05); kit.cone(crew, '#9aa2ad', 0.1, 0.14, x, 0.61, 0.05, 9) }
    for (let i = 0; i < 6; i++) { const o = kit.live(serpent, -1.0 + i * 0.5, 0.36, 0.3); kit.rod(o, '#e0bf86', [0, 0, -0.1], [0, -0.16, 0.95], 0.025); kit.box(o, '#e0bf86', 0.12, 0.03, 0.26, 0, -0.2, 1.02); oars.push(o) }
    const runner = kit.person(serpent, 0, 0, 0, { coat: '#c8372d', trousers: '#3a3040', hair: '#e8b64a', size: 1.6 }); kit.cut(runner.g, '#7b2f7d', [[-0.1, 0], [0.1, 0], [0.075, 0.24], [-0.075, 0.24]], 0.02, 0, 0.12, -0.1); kit.ring(runner.head, gold, 0.088, 0.018, 0, 0.12, 0).rotation.x = Math.PI / 2; kit.ball(runner.head, '#e8b64a', 0.055, 0, 0.02, 0.055, 0.05)
    const knives = [0, 1, 2].map(() => { const g = kit.live(serpent); kit.box(g, silver, 0.055, 0.24, 0.02); kit.box(g, '#5f4335', 0.05, 0.12, 0.035, 0, -0.12, 0); kit.box(g, gold, 0.13, 0.03, 0.04); return g })
    secret('oars', serpent, {
      seconds: 9.5,
      cues: [[0.2, () => sound.tune('50 57 50 57', { bpm: 150, voice: 'brass', vol: 0.07 })], ...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.9 + i, () => { sound.hiss({ from: 700, to: 350, dur: 0.5, vol: 0.08 }); sound.note(38, { voice: 'wood', vol: 0.18 }) }]), ...Array.from({ length: 12 }, (_, i): [number, () => void] => [1.6 + i * 0.4, () => sound.note(72 + (i % 6) * 2, { voice: 'wood', dur: 0.12, vol: 0.08 })]), [7.2, () => { sound.tune('62 66 69 74:2', { bpm: 280, voice: 'brass' }); burst(serpent, 0, 1.5, 0.4, { n: 26 }) }]],
      play(t) {
        const row = hold(t, 0.5, 0.9, 7.2, 7.8), at = (x: number) => 0.3 + 0.1 * Math.sin(t * TAU) * row * (0.5 + 0.5 * x)
        oars.forEach((o) => o.rotation.set(0.1 * Math.sin(t * TAU) * row, 0.28 * Math.cos(t * TAU) * row, 0)); crew.position.x = 0.07 * Math.cos(t * TAU) * row
        const outA = ramp(t, 1.1, 1.6), run = part(t, 1.6, 4) - part(t, 4.2, 6.4), home = ramp(t, 6.5, 7.1), x = lerp(-1.0, 1.5, run), out = outA * (1 - home)
        runner.g.position.set(lerp(1.62, x, t < 1.6 ? ramp(t, 0.6, 1.6) : 1 - home), lerp(0.36, at(1) - 0.02 + 0.13 * Math.abs(Math.sin(run * Math.PI * 5)), out) + 0.5 * hop(t, 1.1, 1.6) + 0.55 * hop(t, 6.5, 7.1), lerp(0.05, 0.98, out))
        const dir = t < 0.6 || t > 6.5 ? 0.25 : t < 1.6 ? -1.2 : t < 4.1 ? 1.2 : -1.2; runner.g.rotation.y = dir; runner.walk(t * 15, t > 1.6 && t < 6.4 ? 1 : 0)
        const j = hold(t, 1.7, 2, 6.2, 6.5), end = hold(t, 7.1, 7.3, 8.7, 9.2); runner.armL.rotation.x = runner.armR.rotation.x = -1.3 * j; runner.armL.rotation.z = -2.5 * end; runner.armR.rotation.z = 2.5 * end; runner.g.rotation.x = 0.35 * hold(t, 7.7, 8, 8.4, 8.7)
        knives.forEach((k, i) => { const u = (t * 1.1 + i / 3) % 1, a = u * TAU; k.visible = j > 0.02; k.scale.setScalar(Math.max(0.01, j * 1.25)); k.position.set(runner.g.position.x + 0.3 * Math.cos(a), runner.g.position.y + 1.18 + 0.42 * Math.sin(a), runner.g.position.z + 0.2); k.rotation.z = -a * 2 })
      },
      idle(t) { runner.g.rotation.y = 0.25 + 0.5 * Math.sin(t * 1.3); runner.armR.rotation.x = -0.5 - 0.5 * Math.sin(t * 2.6); serpent.rotation.x = 0.025 * Math.sin(t * 1.5) },
      focus: 0.23, look: [0.1, 0.9, 0.3], photo: 3.1,
    })

    // ---------- Leif sets out for Greenland ----------
    const post = at(63.43195, 10.3872), greenland = -0.83, voyage = kit.live(root), knarr = kit.live(voyage); kit.rod(voyage, '#7a5a42', [post[0], G, post[1]], [post[0], G + 1.2, post[1]], 0.045)
    const arrow = kit.live(voyage, post[0], G + 1.0, post[1]); kit.cut(arrow, '#fff6df', [[-1, -0.17], [0.35, -0.17], [0.35, 0.17], [-1, 0.17], [-1.24, 0]], 0.06); kit.sign(arrow, 'Greenland', 0.25, -0.35, 0, 0.034, { ink: '#24485e' })
    kit.cut(knarr, '#6d4a30', [[-0.95, 0.5], [-0.72, 0.02], [-0.4, -0.12], [0.45, -0.12], [0.78, 0.04], [1.02, 0.6], [0.65, 0.3], [-0.6, 0.27]], 0.52); kit.rod(knarr, '#5f4335', [0, 0, 0], [0, 1.55, 0], 0.035); const cloth = kit.live(knarr, 0, 0.6, 0); for (let i = 0; i < 6; i++) { kit.box(cloth, i % 2 ? '#f3ead6' : '#c8553d', 0.03, 0.86, 0.18, 0.06, 0, -0.45 + i * 0.18) }
    const leif = kit.person(knarr, 0.52, 0.22, 0, { coat: '#3f8f6b', trousers: '#5f4335', hair: '#c8622e', size: 1.35, turn: 1.4 }); kit.ball(leif.head, '#c8622e', 0.05, 0, 0.015, 0.06, 0.05)
    const grapes = kit.live(knarr, -0.35, 0.95, 0.12); for (let r = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++) for (const z of [-0.08, 0.08]) kit.ball(grapes, (i + r) % 2 ? '#7b3fa0' : '#9455bd', 0.15, (i - (3 - r) / 2) * 0.24, -r * 0.2, z); kit.rod(grapes, '#5f4335', [0, 0.1, 0], [0.05, 0.36, 0], 0.03); kit.ball(grapes, '#6fae4a', 0.17, 0.16, 0.25, 0, 0.05, 0.12)
    const route = new T.CatmullRomCurve3([[-10.9, -8.9], [-12.4, -9.5], [-13.8, -8.5], [-14.3, -6.9]].map(([x, z]) => new T.Vector3(x, 0.1, z)))
    secret('leif', voyage, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('62 65 69 74', { bpm: 220, voice: 'wood' })], [2, () => sound.hiss({ from: 300, to: 1600, dur: 1.6, vol: 0.2 })], [2.1, () => sound.glide(400, 1100, { dur: 1.2, vol: 0.05 })], [5.2, () => sound.tune('72 76 79 84 88:2', { bpm: 320, voice: 'glass' })], [9.3, () => sound.tune('69:.5 74:.5 77', { bpm: 230, voice: 'brass' })]],
      play(t) {
        const s = 0.93 * (ramp(t, 0.8, 5) - ramp(t, 6, 9.6)), d = route.getTangentAt(s), gust = hold(t, 1.9, 2.3, 3.4, 4.2), home = ramp(t, 5.4, 6)
        route.getPointAt(s, knarr.position); knarr.position.y = 0.1 + 0.05 * Math.sin(t * 3)
        // At rest she points at Greenland, in the west-north-west. The wind takes her too far south.
        const along = Math.atan2(-d.z, d.x), rest = Math.PI - 0.45, near = Math.max(1 - ramp(t, 0.5, 1.1), ramp(t, 9.5, 10.3)); let turn = along + Math.PI * home; turn = Math.atan2(Math.sin(turn - rest), Math.cos(turn - rest)); knarr.rotation.set(0.28 * gust * Math.sin(t * 7), rest + turn * (1 - near) + TAU * ramp(t, 2, 3.7), 0)
        knarr.updateMatrixWorld(); arrow.rotation.y = greenland - TAU * 3 * ramp(t, 1.9, 4.4); cloth.scale.x = 1 + 6 * gust
        const g = pop(part(t, 5.1, 5.7)) * (1 - ramp(t, 9.9, 10.4)) * (t > 5.1 ? 1 : 0); on(grapes, g * 1.6); grapes.rotation.z = 0.15 * Math.sin(t * 4)
        const wave = hold(t, 5.3, 5.7, 9.4, 9.9); leif.armR.rotation.z = 2.5 * wave + 0.3 * wave * Math.sin(t * 9); leif.armL.rotation.z = -2.5 * wave
      },
      idle(t) { knarr.position.y = 0.1 + 0.03 * Math.sin(t * 1.6); knarr.rotation.x = 0.05 * Math.sin(t * 1.2); arrow.rotation.y = greenland + 0.08 * Math.sin(t * 2.1) },
      focus: 0.27, look: [-12, 0.7, -7.6], photo: 6.6,
    })

    // ---------- the church of Our Lady, the river and its two banks ----------
    const lady2 = kit.group(town, 4.6, 0, -0.5), grey = '#b9b4a6'; lady2.rotation.y = GRID
    kit.area(lady2, '#86b267', [[-1, -2], [1, -2], [1, 1.5], [-1, 1.5]], { h: 0.05 })
    kit.box(lady2, grey, 0.9, 0.85, 2.1, 0, 0, -0.4); kit.cut(lady2, '#6a5a58', [[-0.52, 0], [0.52, 0], [0, 0.6]], 2.15, 0, 0.85, -0.4)
    kit.box(lady2, grey, 0.72, 1.7, 0.72, 0, 0, 0.9); kit.disk(lady2, '#5f9583', 0.4, 0.3, 0, 1.7, 0.9, 0.28, 8); kit.disk(lady2, '#5f9583', 0.2, 0.35, 0, 2, 0.9, 0.2, 8); kit.cone(lady2, '#5f9583', 0.26, 0.7, 0, 2.35, 0.9, 8)
    for (const s of [-1, 1]) for (const z of [-1.1, -0.5, 0.1]) kit.box(lady2, kit.window, 0.05, 0.42, 0.18, s * 0.45, 0.28, z)
    kit.cut(lady2, '#dbe3dd', [[-0.22, 0], [0.22, 0], [0.22, 0.4], [0, 0.62], [-0.22, 0.4]], 0.04, 0, 0.03, 1.26); const open = kit.live(town, 4.6, 0.03, -0.5); open.rotation.y = GRID
    const inner = kit.live(open, 0, 0.03, 1.275); kit.cut(inner, kit.lit('#ffcf7a'), [[-0.17, 0], [0.17, 0], [0.17, 0.38], [0, 0.55], [-0.17, 0.38]], 0.04)
    const leaf = kit.live(open, -0.17, 0.03, 1.3); kit.cut(leaf, '#5a3f34', [[0, 0], [0.34, 0], [0.34, 0.38], [0.17, 0.55], [0, 0.38]], 0.03)
    const words = kit.live(open, 0, 1.55, 1.45); kit.sign(words, 'Mary owns me', 0.26, 0, 0.18, 0, { bg: '#e9e4d6', ink: '#5b5348' }); kit.sign(words, 'Bjørn made me', 0.26, 0, -0.14, 0, { bg: '#e9e4d6', ink: '#5b5348' })
    const callers = [['#c8553d', '#33241d', -1], ['#3b7ea1', '#cfc6b8', 0.9], ['#6f9e5b', '#6d4630', -0.9]].map(([coat, hair, side]) => { const p = kit.person(open, 0, 0, 0, { coat: coat as string, hair: hair as string, size: 1.3 }), mug = kit.live(p.armR, 0.02, -0.17, 0.04); kit.disk(mug, '#ffffff', 0.05, 0.09, 0, 0, 0, 0.055, 10); kit.disk(mug, '#5a3a26', 0.045, 0.01, 0, 0.085, 0); const steam = kit.live(p.g, 0.12, 0.42, 0.28); for (let i = 0; i < 3; i++) kit.ball(steam, '#ffffff', 0.035 - i * 0.006, 0.02 * (i % 2), i * 0.09, 0); return { p, mug, steam, side: side as number } })
    act('varfrue', open, {
      seconds: 10,
      cues: [...[0.2, 0.9, 1.6].map((s, i): [number, () => void] => [s, () => sound.note([67, 64, 60][i], { voice: 'bell', dur: 1.2, vol: 0.12 })]), [0.8, () => sound.glide(180, 260, { dur: 0.4, type: 'triangle', vol: 0.05 })], ...[4.9, 5.4, 5.9].map((s): [number, () => void] => [s, () => sound.tune('79:.5 84:.5', { bpm: 380, voice: 'glass', vol: 0.07 })]), [6.9, () => { for (const n of [60, 64, 67, 72]) sound.note(n, { voice: 'organ', dur: 1.8, vol: 0.08 }); burst(open, 0, 1.6, 1.5, { n: 18, colors: ['#ffe2a0', '#ffffff'] }) }]],
      play(t) {
        const wide = hold(t, 0.8, 1.3, 9.2, 9.8); leaf.rotation.y = -1.9 * wide; inner.visible = wide > 0.02
        on(words, pop(part(t, 6.8, 7.3)) * (1 - ramp(t, 9.3, 9.7)) * (t > 6.8 ? 1 : 0))
        // In one by one, and out again with something warm.
        callers.forEach(({ p, mug, steam, side }, i) => {
          const a = 1 + i * 0.55, enter = part(t, a, a + 1.6), leave = part(t, 4.6 + i * 0.5, 5.6 + i * 0.5), out = t > 4.4, k = out ? leave : 1 - enter, seen = out ? ramp(leave, 0, 0.15) * (1 - ramp(t, 9.3, 9.8)) : ramp(t, a - 0.3, a) * (1 - ramp(enter, 0.9, 1))
          on(p.g, seen * 1.3); p.g.position.set((out ? [-0.75, 0.75, 0][i] : side) * k, 0, lerp(1.2, out ? 1.85 + (i === 2 ? 0.25 : 0) : 2.4, k)); p.g.rotation.y = out ? (leave < 1 ? [-0.8, 0.8, 0][i] * (1 - leave) : 0) : Math.PI + side * -0.45; p.walk(t * 10 + i, (out ? leave > 0 && leave < 1 : enter > 0 && enter < 1) ? 0.6 : 0)
          mug.visible = out; steam.visible = out && leave > 0.9; steam.position.y = 0.5 + 0.03 * Math.sin(t * 5 + i); if (out) { p.armR.rotation.x = -1.35 - 0.6 * hold((t + i * 0.7) % 2.2, 0.6, 0.9, 1.3, 1.6) * leave; mug.rotation.x = 1.35 } else mug.rotation.x = 0
        })
      },
      focus: 0.18, look: [0, 0.7, 1.4],
    })
    // The old wharves stand with their feet in the river, gables to the water.
    const tint = ['#d98d6a', '#f0d6a2', '#c9d1b8', '#c8553d', '#b9c7cf', '#e8c9b8', '#e2a63c'], bank = new T.CatmullRomCurve3(shore([[63.4290, 10.4012], [63.4300, 10.4021], [63.4311, 10.4031], [63.4322, 10.4040]]).map(([x, z]) => new T.Vector3(x, 0, z)))
    for (let i = 0; i < 9; i++) {
      const p = bank.getPointAt((i + 0.4) / 9), d = bank.getTangentAt((i + 0.4) / 9), turn = Math.atan2(-d.z, d.x), h = 0.95 + 0.3 * dice(i, 5)
      if (i === 7) continue
      kit.house(town, ['#c8553d', '#e2a63c', '#f0e2c0', '#b8402f', '#8aa6a0', '#d98d6a'][i % 6], p.x + 0.12, p.z, { w: 0.72, d: 1.1, h, floors: 2, turn, chimney: false, door: false })
      const legs = kit.group(town, p.x + 0.12, 0, p.z); legs.rotation.y = turn; for (const x of [-0.28, 0, 0.28]) for (const z of [0.12, 0.48]) kit.box(legs, '#6b5140', 0.07, 0.5, 0.07, x, -0.48, z)
    }
    // Gamle Bybro, the old town bridge with its red gates.
    const [ax, az] = at(63.42835, 10.4002), [bx, bz] = at(63.4281, 10.4030), span = kit.group(town, (ax + bx) / 2, 0.12, (az + bz) / 2), long = Math.hypot(bx - ax, bz - az); span.rotation.y = -Math.atan2(bz - az, bx - ax)
    kit.box(span, '#b9a582', long, 0.08, 0.55)
    for (const s of [-1, 1]) { kit.box(span, '#a8323a', long, 0.05, 0.04, 0, 0.24, s * 0.26); kit.box(span, '#8d8577', 0.2, 0.42, 0.5, s * long * 0.17, -0.42, 0) }
    for (const s of [-1, 1]) { for (const k of [-1, 1]) kit.box(span, '#a8323a', 0.1, 0.85, 0.1, s * long * 0.2, 0.05, k * 0.24); kit.cut(span, '#a8323a', [[-0.36, 0], [0.36, 0], [0, 0.34]], 0.12, s * long * 0.2, 0.85, 0).rotation.y = Math.PI / 2 }
    // Bakke bru in the north-east and Elgeseter bru in the south.
    for (const [a, b] of [[[63.4331, 10.4038], [63.4324, 10.4073]], [[63.4248, 10.3938], [63.4229, 10.3944]]] as [Spot, Spot][]) { const [x, z] = at(...a), [u, v] = at(...b), m = kit.box(town, '#cfcabd', Math.hypot(u - x, v - z), 0.1, 0.6, (x + u) / 2, 0.03, (z + v) / 2); m.rotation.y = -Math.atan2(v - z, u - x) }
    const built: P2[] = []
    const far = (x: number, z: number) => Math.hypot(x, z) > R - 0.6
    const wet = (x: number, z: number) => far(x, z) || [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => !inside(TOWN, x + a, z + b) && !inside(BANK, x + a, z + b))
    for (const [lat, lon, i] of [[63.4287, 10.4038, 0], [63.4294, 10.4046, 1], [63.4302, 10.4055, 2], [63.4311, 10.4066, 3], [63.4290, 10.4060, 4], [63.4277, 10.4045, 5]]) { const [x, z] = at(lat, lon); built.push([x, z]); kit.house(town, tint[(i * 3) % 7], x, z, { w: 0.75, d: 0.85, h: 0.5, turn: -1.1 + 0.2 * dice(i) }) }
    for (const [i, [x, z]] of ([[14.9, -2.2], [14.7, -0.2], [15, 1.5], [14.4, 3.6], [12.9, 4], [13.3, 5.7], [12.6, 7.3]] as P2[]).entries()) { built.push([x, z]); kit.house(town, tint[(i * 5 + 2) % 7], x, z, { w: 0.75, d: 0.85, h: 0.5, turn: -1.1 + 0.2 * dice(i, 6) }) }
    // The railway station on Brattøra.
    const [sx, sz] = at(63.4362, 10.3985), station = kit.group(town, sx, 0, sz); station.rotation.y = 0.1
    kit.box(station, '#e8dcc0', 3, 0.6, 0.6); kit.box(station, '#8d4f3d', 3.1, 0.12, 0.7, 0, 0.6, 0); kit.box(station, '#e8dcc0', 0.8, 0.95, 0.7); kit.cut(station, '#8d4f3d', [[-0.45, 0], [0.45, 0], [0, 0.35]], 0.75, 0, 0.95, 0)
    for (let i = 0; i < 8; i++) kit.box(station, kit.window, 0.18, 0.28, 0.64, -1.3 + i * 0.37, 0.2, 0)

    // ---------- the rest of the town, along the streets that Cicignon drew ----------
    // u runs east along Kongens gate, v runs south along Munkegata, both counted from the square.
    const grid = (u: number, v: number): [number, number] => [0.973 * u + 0.23 * v, -2.1 - 0.23 * u + 0.973 * v]
    const roads: [P2[], number][] = [[MUNKEGATA, 0.72], [KONGENS, 0.56], [OLAVS, 0.46], [PRINSENS, 0.36], [NORDRE, 0.34], [QUAY, 0.36], [STOLAV, 0.4]]
    const beside = (x: number, z: number) => Math.min(...roads.flatMap(([line, half]) => line.slice(1).map(([c, d], i) => { const [a, b] = line[i], k = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)) - half })))
    /** Room for everything that has its own story, and for people to walk about in it. */
    const busy: [number, number, number][] = [[-1.6, 7.5, 3.2], [3.4, 7.5, 2.9], [1, 11.6, 2.9], [1.5, 14, 1.6], [3.6, 13.2, 1.8], [5.6, 4.4, 1.3], [4.6, 4.4, 1.2], [0, -2.1, 3], [-4.7, -5.1, 2.5], [0.4, -5.1, 1.3], [0.4, -6.4, 1.3], [0.4, -7.7, 1.3], [-3.75, -9.35, 1.7], [-2, -10.3, 1.5], [post[0], post[1], 1.2], [3.7, -0.3, 1.2], [4.9, -0.6, 1.2], [5.9, -0.8, 1.1], [7.2, -2.85, 1.1], [5.6, -2.9, 0.9], [-4.4, 10, 1.6], [-5.6, 10, 1.9], [-6.6, 8.4, 1.5], [4.7, -5.6, 1.2], [4.7, -6.6, 0.9], [-13.4, -2.1, 1.1], [-13.2, -4, 0.3]]
    // Tall brick and plaster in the north-east, small wooden houses in the west. Where a plot stays empty there is a tree in the yard.
    for (let i = -10; i <= 8; i++) for (let j = -9; j <= 8; j++) {
      const u = i * 1.22 + (i > 0 ? 0.25 : -0.25), v = j * 1.3 + 0.35, [x, z] = grid(u, v), n = i * 17 + j * 5 + 300, high = u > 1 && v < 1.5
      if (wet(x, z) || beside(x, z) < 0.62 || busy.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.5) || !inside(TOWN, x, z)) continue
      if (dice(n, 8) < (high ? 0.06 : 0.17)) { kit.tree(town, x, z, 0.75); continue }
      built.push([x, z])
      if (high || dice(n, 2) < 0.2) kit.block(town, tint[n % 7], 1.05, (high ? 0.78 : 0.5) + 0.3 * dice(n, 1), 1, x, z, { turn: GRID, bays: 3 })
      else kit.house(town, tint[(n * 3) % 7], x, z, { w: 0.82, d: 1, h: 0.42 + 0.16 * dice(n, 3), turn: dice(n, 4) > 0.45 ? GRID : 0.23, chimney: dice(n, 5) > 0.5 })
    }
    // Britannia, the grand hotel, and the wooden Hospitalskirken with its eight sides.
    const [hx, hz] = [4.7, -5.8], hotel = kit.group(town, hx, 0, hz); hotel.rotation.y = GRID; kit.block(hotel, '#f4ede0', 2.1, 1.15, 1, 0, 0, { roof: '#4d5560', lit: 0.85 }); kit.box(hotel, '#f4ede0', 0.6, 1.4, 0.2, 0, 0, 0.46); kit.cone(hotel, '#4d5560', 0.42, 0.4, 0, 1.4, 0.4, 4).rotation.y = Math.PI / 4; kit.sign(hotel, 'BRITANNIA', 0.15, 0, 1.24, 0.57, { bg: '#f4ede0', ink: '#8a6a2c' })
    const chapel = kit.group(town, -13.4, 0, -2.1); kit.disk(chapel, '#f3ecdc', 0.6, 0.62, 0, 0, 0, 0.6, 8); kit.cone(chapel, '#4d5560', 0.72, 0.5, 0, 0.62, 0, 8); kit.disk(chapel, '#f3ecdc', 0.13, 0.26, 0, 1.02, 0, 0.13, 8); kit.cone(chapel, '#4d5560', 0.17, 0.32, 0, 1.28, 0, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; kit.box(chapel, kit.window, 0.14, 0.26, 0.04, Math.sin(a) * 0.55, 0.22, Math.cos(a) * 0.55).rotation.y = a }
    // Tables on the square.
    for (const [x, z, c] of [[2.35, -4.2, '#c8553d'], [2.75, -3.6, '#f4efe2'], [1.3, 1, '#3b7ea1'], [-2.6, 0.2, '#e2a63c'], [-2.1, 0.75, '#f4efe2']] as const) { kit.rod(town, '#8a7a68', [x, 0, z], [x, 0.62, z], 0.018); kit.cone(town, c, 0.36, 0.2, x, 0.56, z, 8); kit.disk(town, '#fff8ec', 0.14, 0.03, x, 0.24, z); for (const k of [-1, 1]) kit.box(town, '#6b5140', 0.11, 0.15, 0.11, x + k * 0.24, 0.03, z + 0.05 * k) }
    const taken = (x: number, z: number) => wet(x, z) || busy.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) || beside(x, z) < 0.3 || built.some(([a, b]) => Math.hypot(x - a, z - b) < 1)
    // ---------- the first railway station, now a synagogue ----------
    const halt = kit.live(town, -4.3, 0.03, 10), cream2 = '#f3e6cc', warm = kit.glow('#ffd58a', '#5d7288'); halt.rotation.y = WEST
    kit.box(halt, '#a99f90', 2.5, 0.1, 1.15); kit.box(halt, cream2, 2.3, 0.85, 0.95, 0, 0.08, 0); kit.cut(halt, '#5f6672', [[-0.56, 0], [0.56, 0], [0.12, 0.42], [-0.12, 0.42]], 2.4, 0, 0.93, 0).rotation.y = Math.PI / 2
    kit.box(halt, cream2, 0.86, 1.15, 0.12, 0, 0.08, 0.48); kit.cut(halt, cream2, [[-0.43, 0], [0.43, 0], [0, 0.4]], 0.5, 0, 1.23, 0.29); kit.cut(halt, '#5f6672', [[-0.52, -0.04], [0, 0.42], [0.52, -0.04], [0.52, 0.04], [0, 0.5], [-0.52, 0.04]], 0.56, 0, 1.23, 0.29)
    const arch = (x: number, y: number, z: number, w: number, h: number) => { kit.cut(halt, '#fffaf0', [[-w / 2 - 0.04, -0.03], [w / 2 + 0.04, -0.03], [w / 2 + 0.04, h], [0, h + w * 0.55], [-w / 2 - 0.04, h]], 0.03, x, y, z); const g = kit.live(halt, x, y, z + 0.02); kit.cut(halt, warm, [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.01], [0, h + w * 0.4], [-w / 2, h - 0.01]], 0.03, x, y, z + 0.015); kit.cut(g, kit.lit('#ffcf7a'), [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.01], [0, h + w * 0.4], [-w / 2, h - 0.01]], 0.03); return g }
    const panes = [-0.92, -0.62, 0.62, 0.92].map((x) => arch(x, 0.32, 0.48, 0.17, 0.3)); kit.cut(halt, '#6b4a35', [[-0.14, 0], [0.14, 0], [0.14, 0.4], [0, 0.52], [-0.14, 0.4]], 0.04, 0, 0.08, 0.55)
    const shield = kit.live(halt, 0, 1.2, 0.56); kit.disk(shield, '#fffaf0', 0.21, 0.03).rotation.x = Math.PI / 2; for (const a of [0, Math.PI]) for (let i = 0; i < 3; i++) { const p = (j: number): P3 => [Math.sin(a + (j * TAU) / 3) * 0.17, Math.cos(a + (j * TAU) / 3) * 0.17, 0.045]; kit.rod(shield, '#3d6fa8', p(i), p(i + 1), 0.016) }
    const oldSign = kit.live(halt, 0, 1.02, 0.58); kit.sign(oldSign, '1864', 0.28, 0, 0, 0, { bg: '#fff6df', ink: '#33251d' })
    const track = kit.live(halt, 0, 0, 1.25); for (let i = 0; i < 15; i++) kit.box(track, '#7a5a42', 0.09, 0.04, 0.5, -2.1 + i * 0.3, 0, 0); for (const z of [-0.15, 0.15]) kit.box(track, '#8d939c', 4.4, 0.04, 0.04, 0, 0.04, z)
    const engine = kit.live(halt), black = '#2b3038'
    const drum = kit.disk(engine, '#2f6a4f', 0.15, 0.6, 0.15, 0.32, 0, 0.15, 14); drum.rotation.z = -Math.PI / 2; kit.box(engine, black, 1, 0.09, 0.3, 0, 0.12, 0); kit.box(engine, '#2f6a4f', 0.3, 0.42, 0.34, -0.3, 0.2, 0); kit.box(engine, black, 0.38, 0.04, 0.42, -0.3, 0.62, 0); kit.disk(engine, black, 0.05, 0.26, 0.52, 0.44, 0, 0.09, 10); kit.ball(engine, '#e2b04a', 0.075, 0.24, 0.48, 0)
    for (const x of [-0.3, 0.05, 0.4]) for (const z of [-0.17, 0.17]) kit.disk(engine, '#c8372d', 0.1, 0.04, x, 0.1, z - 0.02, 0.1, 12).rotation.x = Math.PI / 2
    kit.box(engine, '#c98a4a', 0.95, 0.4, 0.34, -1.15, 0.14, 0); kit.box(engine, '#5f4335', 1.05, 0.05, 0.42, -1.15, 0.54, 0); for (const x of [-1.42, -1.15, -0.88]) kit.box(engine, '#fff0c8', 0.17, 0.17, 0.35, x, 0.3, 0); for (const x of [-1.45, -0.85]) for (const z of [-0.17, 0.17]) kit.disk(engine, black, 0.09, 0.04, x, 0.09, z - 0.02, 0.09, 12).rotation.x = Math.PI / 2
    const puffs = Array.from({ length: 7 }, () => { const g = kit.live(halt); kit.ball(g, '#ffffff', 0.13); return g }), master = kit.person(halt, 1.05, 0, 0.8, { coat: '#26324f', hat: '#c8372d', hair: '#cfc6b8', size: 1.25 })
    const lights = Array.from({ length: 7 }, (_, i) => { const g = kit.live(halt, -0.75 + i * 0.25, 0, 0.95), h = 0.42 + 0.05 * (3 - Math.abs(i - 3)); kit.rod(g, '#d9a53c', [0, 0, 0], [0, h - 0.12, 0], 0.016); kit.disk(g, '#fffaf0', 0.026, 0.12, 0, h - 0.12, 0); const f = kit.live(g, 0, h, 0); kit.cone(f, kit.lit('#ffc04a'), 0.035, 0.12, 0, 0, 0, 7); return { g, f } }), drive = (t: number) => (t < 5 ? lerp(-2.6, 0.55, 1 - (1 - part(t, 0.6, 2.8)) ** 2) : lerp(0.55, 3.2, part(t, 4.6, 6.4) ** 2))
    act('synagogue', halt, {
      seconds: 12,
      cues: [[0.5, () => sound.tune('74:.5 74:1.5', { bpm: 220, voice: 'brass', vol: 0.08 })], ...[0.8, 1.2, 1.7, 2.3, 4.9, 5.4, 5.8, 6.1].map((s): [number, () => void] => [s, () => sound.hiss({ from: 900, to: 400, dur: 0.25, vol: 0.12 })]), [4.3, () => sound.glide(1500, 1700, { dur: 0.4, vol: 0.05 })], [7, () => sound.tune('57:2 60 64 62:2', { bpm: 130, voice: 'glass', vol: 0.09 })], ...Array.from({ length: 7 }, (_, i): [number, () => void] => [8 + i * 0.25, () => sound.note([69, 72, 74, 76, 77, 81, 84][i], { voice: 'glass', dur: 0.8, vol: 0.07 })])],
      play(t) {
        const past = hold(t, 0.05, 0.5, 6.4, 7), x = drive(t); on(oldSign, past); on(track, past); on(master.g, past * 1.25)
        shield.visible = past < 0.98; shield.scale.setScalar(Math.max(0.01, 1 - past)); shield.rotation.z = -TAU * past
        engine.visible = t > 0.6 && t < 6.4; engine.position.set(x, 0.05 + 0.008 * Math.sin(t * 30), 1.25); engine.scale.setScalar(Math.max(0.01, Math.min(ramp(t, 0.6, 1), 1 - ramp(t, 6, 6.4))))
        puffs.forEach((p, i) => { const u = (t * 0.8 + i / 7) % 1, born = t - u / 0.8; p.visible = born > 0.7 && born < 6; const b = drive(born) + 0.52; p.position.set(b - 0.1 * u, 0.75 + 0.75 * u, 1.25); p.scale.setScalar(0.4 + 1.3 * u * (1 - u * 0.5)) })
        master.armR.rotation.z = 2.6 * hold(t, 3.9, 4.2, 5.6, 6)
        // Then it is 1925: warm windows, and seven candles lit one after another.
        panes.forEach((p, i) => (p.visible = t > 7.2 + i * 0.2 && t < 11.6))
        lights.forEach(({ g, f }, i) => { on(g, 1.7 * hold(t, 7, 7.5, 11.2, 11.8)); on(f, pop(part(t, 8 + i * 0.25, 8.4 + i * 0.25)) * (t > 8 ? 1 + 0.12 * Math.sin(t * 13 + i) : 0)) })
      },
      focus: 0.26, look: [0, 0.6, 0.6],
    })

    // ---------- the readers under the library ----------
    const library = kit.group(town, 7.25, 0, -2.85); library.rotation.y = WEST; kit.block(library, '#e8dcc6', 1.3, 0.95, 0.95, 0, 0, { roof: '#8a5648', lit: 0.9 }); kit.sign(library, 'BIBLIOTEK', 0.15, 0, 1.12, 0.45, { bg: '#24485e', ink: '#ffffff' })
    const vault = kit.live(town, 5.85, 0.05, -2.95), bone = '#f3ecd8'; vault.rotation.y = WEST
    kit.box(vault, '#8f8676', 1.35, 0.1, 0.95); kit.box(vault, '#4a3f37', 1.2, 0.02, 0.8, 0, 0.1, 0)
    const readers = [-0.32, 0.32].map((x, n) => {
      const g = kit.live(vault, x, 0.15, -0.08), body = kit.live(g), skull = kit.live(body, 0, 0.42, 0)
      for (const s of [-1, 1]) { kit.rod(g, bone, [s * 0.055, 0, 0.02], [s * 0.065, 0.02, 0.4], 0.018); kit.ball(g, bone, 0.028, s * 0.065, 0.04, 0.42) } kit.box(g, bone, 0.16, 0.05, 0.07, 0, -0.01, 0)
      kit.rod(body, bone, [0, 0, 0], [0, 0.36, 0], 0.017); for (const [y, w] of [[0.16, 0.13], [0.22, 0.17], [0.28, 0.18]]) kit.box(body, bone, w, 0.026, 0.08, 0, y, 0.012); kit.ball(skull, bone, 0.085, 0, 0.04, 0, 0.09, 0.09); kit.box(skull, bone, 0.08, 0.05, 0.07, 0, -0.06, 0.03); for (const s of [-1, 1]) kit.ball(skull, '#2b2430', 0.023, s * 0.032, 0.04, 0.074)
      if (n) for (const s of [-1, 1]) kit.ring(skull, '#c8372d', 0.034, 0.007, s * 0.038, 0.04, 0.09)
      const arms = kit.live(body, 0, 0.29, 0); for (const s of [-1, 1]) kit.rod(arms, bone, [s * 0.1, 0, 0], [s * 0.06, -0.1, 0.24], 0.014)
      const book = kit.live(arms, 0, -0.06, 0.26); for (const s of [-1, 1]) { const m = kit.box(book, n ? '#3b7ea1' : '#a8323a', 0.13, 0.17, 0.02, s * 0.065, -0.08, 0); m.rotation.y = -s * 0.3; const q = kit.box(book, '#fffaf0', 0.115, 0.15, 0.02, s * 0.062, -0.07, -0.012); q.rotation.y = -s * 0.3 } const page = kit.live(book, 0, 0, -0.02); kit.box(page, '#fffaf0', 0.11, 0.14, 0.006, 0.055, -0.065, 0)
      return { g, body, skull, book, page }
    })
    const keeper = kit.person(vault, 0, 0, 0, { coat: '#7a5aa8', trousers: '#33394a', hair: '#cfc6b8', size: 1.35 }), hush = kit.live(vault, -0.95, 1, 0.1); kit.sign(hush, 'Hysj!', 0.3, 0, 0, 0, { bg: '#fff6df', ink: '#a03a2a' })
    secret('readers', vault, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('48:.5 51:.5 48:.5 54', { bpm: 260, voice: 'wood', vol: 0.12 })], ...[2.4, 3.3, 4.2].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1400, dur: 0.18, vol: 0.07 })]), [4.8, () => sound.tune('72:.5 76:.5 72:.5 76:.5 72:.5 76:.5', { bpm: 420, voice: 'wood', vol: 0.12 })], [6.7, () => sound.hiss({ from: 3800, to: 3000, dur: 0.9, vol: 0.12 })]],
      play(t) {
        const up = hold(t, 0.3, 1.2, 8.9, 9.7), giggle = hold(t, 4.7, 4.9, 6.5, 6.7)
        readers.forEach(({ body, skull, book, page }, i) => {
          body.rotation.x = -1.5 * (1 - up) - 0.12 * giggle * Math.abs(Math.sin(t * 13 + i)); on(book, hold(t, 1.2, 1.6, 8.6, 9)); page.rotation.y = -2.6 * part((t + i * 0.45) % 0.9, 0.2, 0.7) * hold(t, 2.2, 2.3, 4.5, 4.6)
          const told = hold(t, 6.7, 6.9, 8, 8.5); skull.rotation.set(0.25 * up * (1 - giggle) + 0.25 * told, (0.25 * Math.sin(t * 1.6) * (1 - giggle) * (1 - told) + (i ? -0.5 : 0.5) * giggle) * up, 0) // they look at each other, then down
        })
        const come = part(t, 5.9, 6.6), k = hold(t, 5.9, 6.2, 8.8, 9.2); on(keeper.g, k * 1.35); keeper.g.position.set(lerp(-1.7, -0.95, come), 0, -0.1); keeper.g.rotation.y = come < 1 ? 1.4 : 0.7; keeper.walk(t * 11, come < 1 && t > 5.9 ? 0.7 : 0); if (come >= 1) keeper.armR.rotation.x = -2.5 * k; on(hush, pop(part(t, 6.6, 7)) * (1 - ramp(t, 8, 8.3)) * (t > 6.6 ? 1 : 0))
      },
      focus: 0.17, look: [-0.2, 0.45, 0], photo: 7.2,
    })

    // Green along the river: the churchyard, the park below the cathedral, the gardens in the west, Øya beyond.
    kit.forest(town, 5.8, 8.6, 2.9, 26, { kind: kit.tree, size: 0.95, seed: 4, skip: taken })
    kit.forest(town, -5.6, 7.6, 3.4, 22, { kind: kit.tree, size: 0.85, seed: 8, skip: taken })
    kit.forest(town, -8.2, 9.4, 3, 34, { kind: kit.tree, size: 0.8, seed: 9, skip: (x, z) => wet(x, z) || Math.hypot(x + 4.9, z - 10) < 2.7 || beside(x, z) < 0.4 || built.some(([a, b]) => Math.hypot(x - a, z - b) < 1) })
    kit.forest(town, -13.4, -1.6, 2.6, 22, { kind: kit.tree, size: 0.75, seed: 3, skip: taken })
    kit.forest(town, -10, 11.6, 4, 24, { kind: kit.tree, size: 0.8, seed: 5, skip: taken })
    kit.forest(town, 13.6, 5, 4.6, 32, { kind: kit.tree, size: 0.95, seed: 6, skip: (x, z) => taken(x, z) || x < 10.6 })
    kit.forest(town, 9, 13, 3, 20, { kind: kit.tree, size: 0.9, seed: 7, skip: taken })
    for (const [x, z] of [[6.7, 3.9], [5.3, 5.8], [4.5, 3.2], [4.3, 4.6], [-4.1, 12.5], [-7.7, 10.5], [-8.7, 9.3], [-3, 11.9]]) kit.tree(town, x, z, 0.85)
    for (let i = 0; i < 8; i++) { const a = 1.98 + i * 0.045 + 0.04 * dice(i, 7), r = 15.75 + 0.3 * dice(i, 4); kit.tree(town, Math.cos(a) * r, Math.sin(a) * r, 0.5 + 0.4 * dice(i, 9)) } // Øya, across the river
    for (const [u, v] of [[-2.6, -1.5], [2.4, 2], [-2.4, 2], [1, 3.2], [-0.95, -3.4], [-1, -8], [1, -8.6], [-3.4, 0.6], [-6.6, 0.7]]) kit.lamp(town, ...grid(u, v))
    for (const [x, z] of [[-3, 6], [-3, 9], [-0.6, 9.8], [-5.9, -7.95]]) kit.lamp(town, x, z)
    for (const [x, z, c, a] of [[-1.7, -0.3, '#3b7ea1', -1], [-1.2, 1.9, '#6f9e5b', 0.4], [-2.4, -3.9, '#b98ae0', 2.4]] as const) kit.person(town, x, 0.06, z, { coat: c, turn: a, size: 1.15 })
    // ---------- everyday life ----------
    const line = (points: P2[], y: number) => new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, y, z)), false, 'centripetal')
    /** Moves along a street, `lane` to the right of the middle, and shrinks away where the map ends. */
    const go = (o: T.Object3D, curve: T.Curve<T.Vector3>, k: number, size: number, lane: number, back: boolean) => { const p = curve.getPointAt(back ? 1 - k : k), d = curve.getTangentAt(back ? 1 - k : k).multiplyScalar(back ? -1 : 1); o.position.set(p.x - d.z * lane, p.y, p.z + d.x * lane); o.rotation.y = Math.atan2(-d.z, d.x); o.scale.setScalar(Math.max(0.01, size * Math.min(1, k / 0.04, (1 - k) / 0.04))) }
    const west = line([...PRINSENS.slice(0, -1), [-3.75, -0.5], ...KONGENS.slice(0, 3).reverse()], 0.06), shops = line(OLAVS, 0.06), rail = line([...KONGENS.slice(0, 3), [-8.6, -0.72], [-7.45, -1.1], [-7.2, -2], [-7.55, -3.6], [-7.85, -5]], 0.05)
    { const stop = kit.group(town, -8.35, 0, -4.2); stop.rotation.y = GRID + Math.PI; kit.box(stop, '#4d5560', 0.9, 0.05, 0.4, 0, 0.62, 0); kit.box(stop, kit.window, 0.84, 0.42, 0.03, 0, 0.14, -0.14); for (const x of [-0.4, 0.4]) kit.box(stop, '#4d5560', 0.04, 0.62, 0.04, x, 0, 0.12); kit.box(stop, '#8a7a68', 0.6, 0.05, 0.14, 0, 0.16, -0.04) }
    for (const s of [-0.09, 0.09]) kit.path(town, '#8f887e', Array.from({ length: 30 }, (_, i): P2 => { const p = rail.getPointAt((i / 29) * 0.93), d = rail.getTangentAt((i / 29) * 0.93); return [p.x - d.z * s, p.z + d.x * s] }), 0.035, { y: 0.052 })
    const bus = vehicles.bus(kit, kit.live(town), 'atb', { len: 0.98, h: 0.31, w: 0.3, y: 0.06 })
    const tram = kit.live(town); for (const x of [-0.42, 0.42]) { kit.box(tram, '#f7f5ee', 0.78, 0.3, 0.26, x, 0.08, 0); kit.box(tram, '#2f7a5f', 0.785, 0.07, 0.265, x, 0.08, 0); kit.box(tram, kit.window, 0.7, 0.12, 0.27, x, 0.21, 0) } kit.box(tram, '#2b2a33', 1.5, 0.08, 0.18); kit.rod(tram, '#33394a', [0.3, 0.38, 0], [0.5, 0.62, 0], 0.014)
    hear(tram, 'tram')
    const cars = [['#d8573c', 0.1], ['#3b7ea1', 0.55], ['#f4efe2', 0.3], ['#e9b23b', 0.8]].map(([c, a], i) => ({ g: kit.car(town, c as string), a: a as number, on: i < 2 ? west : shops, back: i % 2 === 1 }))
    const strolls = [line([[0.5, 1.1], [0.95, 2.3], [1.45, 4.2]], 0.06), line([[-1.05, -5.2], [-1.6, -7.4], [-2.1, -9]], 0.06), line([[3.2, -3.7], [2.75, -5.4], [2.3, -8.2]], 0.06), line([[5, -3.8], [2.9, -3.1], [1.9, -0.4], [-0.4, 0.9]], 0.06)], walkers = ['#c8553d', '#2f9a86', '#e9b23b', '#7a5aa8'].map((coat, i) => kit.person(town, 0, 0.06, 0, { coat, hair: ['#33241d', '#d9a53c', '#6d4630', '#2b2024'][i], size: 1.15 }))
    const moored = [[10.5, -1.7, '#c8372d'], [11.7, -4.4, '#fbf8f0'], [8.15, 2.6, '#e2a63c']].map(([x, z, color]) => kit.boat(root, x as number, z as number, { len: 0.85, color: color as string, turn: 1.25 }))
    every((t) => {
      cars.forEach(({ g, a, on: road, back }, i) => go(g, road, (t * (0.02 + i * 0.002) + a) % 1, 0.62, i < 2 ? 0.27 : 0.17, back)); go(bus, shops, (t * 0.022 + 0.05) % 1, 0.9, 0.18, false)
      const u = (t / 24) % 2, k = Math.min(1, (u % 1) * 1.25), there = u < 1; go(tram, rail, 0.05 + 0.84 * (there ? k * k * (3 - 2 * k) : 1 - k * k * (3 - 2 * k)), 0.85, 0, false); tram.visible = true
      walkers.forEach((w, i) => { const u = (t * 0.045 + i * 0.37) % 2, back = u > 1, k = back ? 2 - u : u, p = strolls[i].getPointAt(k), d = strolls[i].getTangentAt(k); w.g.position.set(p.x, p.y, p.z); w.g.rotation.y = Math.atan2(d.x, d.z) + (back ? Math.PI : 0); w.walk(t * 6 + i, 0.5) })
      moored.forEach((b, i) => { b.position.y = 0.03 * Math.sin(t * 1.4 + i); b.rotation.x = 0.04 * Math.sin(t + i) })
    })
    const gulls = [0, 1].map((i) => kit.gull(root, 0, 3, 5, 1.2 - i * 0.2))
    every((t) => gulls.forEach((g, i) => { const a = t * 0.35 + i * 2.6; g.position.set(-9 + Math.cos(a) * (3 + i), 4 + i * 0.6 + 0.2 * Math.sin(t), -9.5 + Math.sin(a) * 2.6); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) }))
  },
})
