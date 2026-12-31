import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { home } from '@/locations/norway/home'
import { doll, face, limb, rowboat, show } from '../parts'
import { GRIP, R, height, settle, shore } from './land'
import * as M from './models'
import place from './location'

type Cue = [number, () => void]
const Q = Math.PI / 2

export default defineScene(place, {
  view: { yaw: 6, pitch: 39, distance: 38, target: [-0.3, 0, 0.7], portrait: { yaw: 6, pitch: 50, distance: 58, target: [0, 0, 0] } },
  outside: { sea: [[302, 328]] }, // Grip lies alone in the sea
  sky: { day: ['#5fa9d6', '#e3f0f2'] },
  air: ['lapping', 'gulls', 'masts', 'horn'],
  nearby: { opera: 'choir', yard: 'carpenter', sund: 'snekke', church: 'organ', grip: 'kittiwakes', telegraph: 'morse', tahiti: 'accordion', milnbrygga: 'gulls' },
  build({ kit, root, sound, sparks, secret, act, sight, every }) {
    kit.island(root, { r: R, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const up = (x: number, z: number) => Math.max(0, height(x, z))
    const splash = (v: T.Vector3, n = 26) => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.16 }); sparks.burst(v, { n, colors: ['#ffffff', '#a9ddec'], up: 1.9, speed: 1 }) }
    /** Somebody who only stands there: part of the scenery. */
    const still = (p: T.Object3D, x: number, y: number, z: number, turn: number, coat: string, look: Parameters<typeof doll>[3] = {}, size = 1.15) => { const d = doll(kit, p, coat, look); d.userData.live = false; d.position.set(x, y, z); d.rotation.y = turn; d.scale.setScalar(size); return d }

    // ---------- where things stand ----------
    const KIRK: P2 = [-5.6, -1.75], FEST: P2 = [-6.65, 2.1], NORM: P2 = [-4.2, 2.3], VARDE: P2 = [-9.15, -4.05], ROPE: P2 = [-7.15, -8.6], PAINT: P2 = [-9.7, -2.25], SHED: P2 = [-3.92, -7.1], POINT: P2 = [16.8, -2.95]
    const mz = shore(3.2, -3, 0)[1], MILN: P2 = [3.2, mz - 0.12]
    const seaside: [x: number, z: number, turn: number, color: string, w: number, out?: number][] = [
      [-3.6, -4.75, Q, '#f3efe3', 0.52], [-3.1, -4.05, Q, '#e0a93c', 0.46], [-1.9, -2.5, Q, '#f3efe3', 0.5],
      [1.3, -4.28, -Q, '#f3efe3', 0.56], [0.9, -5.05, -Q, '#c8402f', 0.5], [0.5, -5.8, -Q, '#e0a93c', 0.5], [-0.6, -8.2, -Q, '#f3efe3', 0.5], [-0.9, -9, -Q, '#c8402f', 0.5],
      [3.05, 7.6, Math.PI, '#b98a5a', 0.48, -0.5], [-0.2, 9.3, Math.PI, '#c8402f', 0.5], [-1.1, 9.6, Math.PI, '#f3efe3', 0.5], [-2.4, 10, Math.PI, '#e0a93c', 0.46],
      [6, 4.25, -Q, '#c8402f', 0.5, 0.14], [6.1, 5.02, -Q, '#f3efe3', 0.52, 0.2], [6.3, 5.8, -Q, '#e0a93c', 0.48, 0.24], [7, -2.9, 0, '#f3efe3', 0.52], [8, -3.3, 0, '#c8402f', 0.46],
    ]
    const wharves = seaside.map(([x, z, t, c, w, out = -0.04]) => { const [a, b] = shore(x, z, t); return { x: a + Math.sin(t) * out, z: b + Math.cos(t) * out, t, c, w } })
    const signAt = (i: number, off = 0): P2 => [lerp(6.05, 8.1, i / 11) - off, lerp(0.53, 2.38, i / 11) + off]
    const town = settle(kit, root, [
      [KIRK[0], KIRK[1] - 0.8, 1.05], [KIRK[0], KIRK[1] + 0.3, 1.15], [KIRK[0] + 0.1, KIRK[1] + 1.1, 0.8], [KIRK[0] - 1.1, KIRK[1] + 1.3, 0.35], [KIRK[0] + 1.15, KIRK[1] + 1.4, 0.35], [...FEST, 0.95], [-5.75, 3.4, 0.75], [-6.35, 3.75, 0.55], [POINT[0], POINT[1], 0.6], [-3.72, 3.3, 0.35], [-7.2, 3.25, 0.2], [FEST[0] + 0.75, FEST[1] + 0.75, 0.75], [...NORM, 0.95], [...VARDE, 0.8], [VARDE[0] + 0.9, VARDE[1] + 0.3, 0.6], [VARDE[0] + 1.4, VARDE[1] + 0.65, 0.4], [PAINT[0] + 2.1, PAINT[1] + 0.35, 0.4], [PAINT[0] + 1.3, PAINT[1] + 1.5, 0.4], ...[-1.7, -0.8, 0.1, 1, 1.7].map((d): [number, number, number] => [PAINT[0] + d, PAINT[1] + 0.8, 0.2]),
      ...[-1.6, -0.9, -0.2, 0.5, 1.2, 1.9].map((d): [number, number, number] => [ROPE[0] + d, ROPE[1], 0.5]), ...[-0.9, 0, 0.9, 1.7].map((d): [number, number, number] => [ROPE[0] + d, ROPE[1] + 0.8, 0.45]), ...[-1.75, -1.1, -0.45, 0.2, 0.85, 1.5].map((d): [number, number, number] => [PAINT[0] + d, PAINT[1] + 0.1, 0.45]),
      [SHED[0], SHED[1] - 0.65, 0.5], [...SHED, 0.6], [SHED[0], SHED[1] + 0.65, 0.5], [-3.6, -6, 0.6], [0.2, -6.6, 0.7], [-2.2, 3.3, 0.7], [-1.1, 3.7, 0.95], [-1.1, 2.5, 0.7], [-2.5, 0.85, 0.8], [1.9, 7.25, 1], [6.8, 5.2, 0.8],
      ...[-1.2, -0.6, 0, 0.6, 1.2].map((d): [number, number, number] => [MILN[0] + d, MILN[1], 0.5]), ...wharves.map((w): [number, number, number] => [w.x, w.z, 0.5]), ...Array.from({ length: 24 }, (_, i): [number, number, number] => [...signAt(i % 12, i < 12 ? 0 : 0.45), 0.36]), [-6.2, 7.3, 0.5], [-4.6, 11, 0.5], [5.5, -1.82, 0.7], ...[0, 0.12, 0.24, 0.36, 0.5, 0.64, 0.76, 0.88, 1].flatMap((k): [number, number, number][] => [[lerp(8.3, 9.8, k), lerp(-4, -1, k), 0.3], [lerp(-6.3, -4.7, k), lerp(7.05, 11.2, k), 0.3]]),
    ])
    const stand = (f: (k: typeof kit, p: T.Object3D) => unknown, [x, z]: P2, turn = 0, size = 1, y = up(x, z)) => { const g = kit.group(root, x, y, z); g.rotation.y = turn; g.scale.setScalar(size); f(kit, g); return g }
    const kirk = stand(M.church, KIRK), fest = stand(M.festiviteten, FEST, 0.72, 0.92)
    stand(M.normoria, NORM, 0.2, 0.86)
    stand(M.tower, VARDE); stand(M.workshop, SHED, Q); stand((k, p) => M.milnbrygga(k, p), MILN, 0, 1, 0); stand(M.stoneChurch, [6.8, 5.2], -1.1)
    kit.block(root, '#e3bd62', 0.95, 0.72, 0.6, -2.2, 3.3, { y: up(-2.2, 3.3) - 0.03, turn: 0.2, roof: '#6a5a58' }) // the town hall
    for (const { x, z, t, c, w } of wharves) {
      const g = kit.group(root, x, 0, z); g.rotation.y = t; const d = 0.72
      for (const u of [-1, 1]) for (const v of [0.3, 0.05]) kit.rod(g, '#5d4c3e', [u * (w / 2 - 0.03), -0.3, v], [u * (w / 2 - 0.03), 0.18, v], 0.025)
      kit.box(g, '#8f8b84', w, up(x, z) + 0.2, d * 0.5, 0, -0.05, -d * 0.25); kit.house(g, c, 0, 0, { w, d, h: 0.5, floors: 2, y: Math.max(0.17, up(x, z) - 0.05), roof: ['#a4553f', '#5c5a60', '#8f4a38'][Math.floor(dice(x, z) * 3)], pitch: 0.55, chimney: false })
      kit.rod(g, '#6b4a35', [0, 0.85, d / 2], [0, 0.85, d / 2 + 0.16], 0.02)
    }
    // A house by itself by the north coast of Nordlandet, as close to the airport as this map goes. Somebody in there is having coffee and a chat with a robot. Nobody counts it, and the window looks out over the sea.
    {
      const w = 0.88, h = 0.38, d = 0.72, S = 0.75, turn = -2.5, corner = [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => { const u = a * w * S / 2, v = b * d * S / 2; return up(POINT[0] + u * Math.cos(turn) + v * Math.sin(turn), POINT[1] - u * Math.sin(turn) + v * Math.cos(turn)) })), high = Math.max(...corner), base = (high - Math.min(...corner)) / S + 0.08
      const plot = kit.group(root, POINT[0], high + 0.03, POINT[1]); plot.name = 'robot'; plot.rotation.y = turn; plot.scale.setScalar(S)
      const { g, room: flat } = home(kit, plot, '#f3efe3', 0, 0, { w, h, d, floors: 1, bays: 2, y: 0, roof: '#4d4a52', gable: 0.36, floor: 0, view: 0.74, paper: kit.glow('#e3a878', '#efd9bd') })
      kit.box(g, '#8f8b84', w + 0.02, base, d + 0.02, 0, -base, 0); kit.box(g, '#a8a296', 0.2, base, 0.1, 0, -base - 0.01, -d / 2 - 0.05); kit.box(g, '#8f4a38', 0.1, 0.24, 0.1, 0.2, h + 0.17, -0.12)
      for (let i = 0; i < 13; i++) { const k = i / 12, x = lerp(POINT[0] + 0.24, 16.78, k) + 0.09 * Math.sin(k * Math.PI), z = lerp(POINT[1] + 0.33, -0.48, k); kit.disk(root, i % 2 ? '#b5b0a4' : '#a8a296', 0.06, 0.05, x, up(x, z) - 0.03, z, 0.06, 7) } // stepping stones from the road
      const room = kit.group(flat); room.scale.setScalar(0.8) // small and low, so that the frame of the window hides nothing
      const wood = '#9a6a45', sofa = '#3f7f8a', white = '#eef1f2', teal = '#2f9fb0', dark = '#1d2530', glow = kit.lit('#6ff0ff'), Z = -0.13
      kit.box(room, '#d8685a', 0.56, 0.004, 0.24, 0, 0, -0.14); kit.box(room, wood, 0.12, 0.01, 0.1, 0, 0.062, -0.2); kit.box(room, wood, 0.02, 0.062, 0.02, 0, 0, -0.2)
      kit.lathe(room, '#b8bdc4', [[0, 0], [0.017, 0], [0.019, 0.02], [0.012, 0.045], [0, 0.047]], 0.022, 0.072, -0.215, 12); kit.rod(room, dark, [0.038, 0.082, -0.215], [0.038, 0.108, -0.215], 0.003); kit.disk(room, '#ffffff', 0.02, 0.003, -0.025, 0.072, -0.19, 0.022, 12); kit.ball(room, '#c98a4a', 0.012, -0.025, 0.079, -0.19, 0.009) // the pot, and a bun
      kit.box(room, wood, 0.012, 0.17, 0.012, -0.4, 0, -0.27); kit.cone(room, kit.glow('#ffd9a0', '#fff3d6'), 0.04, 0.05, -0.4, 0.16, -0.27, 12); kit.halo(room, '#ffcf94', 0.7, -0.1, 0.17, -0.12, { strength: 0.35 })
      const chair = kit.group(room, -0.23, 0, Z); chair.rotation.y = 0.95; kit.box(chair, sofa, 0.13, 0.062, 0.12); kit.box(chair, sofa, 0.15, 0.16, 0.035, 0, 0, -0.065); for (const s of [-1, 1]) kit.box(chair, sofa, 0.025, 0.09, 0.12, s * 0.075, 0, 0)
      const p = kit.person(chair, 0, -0.004, 0, { coat: '#d9a03a', trousers: '#33405a', hair: '#241d20', size: 0.48 }); p.legL.rotation.x = p.legR.rotation.x = -1.4
      const mug = kit.live(p.g); kit.disk(mug, '#c8402f', 0.03, 0.06, 0, -0.03, 0, 0.034, 12); kit.disk(mug, '#4a2c1c', 0.027, 0.003, 0, 0.029, 0, 0.027, 12); kit.ring(mug, '#c8402f', 0.018, 0.006, 0.042, 0, 0)
      const steam = [0, 1, 2].map(() => { const m = kit.live(p.g); kit.ball(m, '#ffffff', 0.012); return m })
      // The robot: one wheel, a round body, a dark face with two eyes and a mouth that lights up when it talks.
      const bot = kit.live(room, 0.22, 0, Z); bot.rotation.y = -0.95; kit.disk(bot, dark, 0.034, 0.024, 0, 0.034, -0.012, 0.034, 14).rotation.x = Q; kit.box(bot, teal, 0.055, 0.02, 0.055, 0, 0.052, 0)
      kit.lathe(bot, white, [[0, 0], [0.04, 0], [0.052, 0.03], [0.045, 0.075], [0, 0.088]], 0, 0.066, 0, 14); kit.ball(bot, teal, 0.013, 0, 0.105, 0.045, 0.013, 0.008)
      const head = kit.live(bot, 0, 0.158, 0); kit.rod(head, '#b8bdc4', [0, -0.012, 0], [0, 0.01, 0], 0.012); kit.box(head, white, 0.1, 0.072, 0.075, 0, 0.004, 0); kit.box(head, dark, 0.084, 0.054, 0.006, 0, 0.013, 0.037); for (const s of [-1, 1]) kit.disk(head, teal, 0.016, 0.012, s * 0.055, 0.04, 0, 0.016, 10).rotation.z = Q
      kit.rod(head, '#b8bdc4', [0, 0.074, 0], [0, 0.1, 0], 0.003); const bulb = kit.live(head, 0, 0.105, 0); kit.ball(bulb, kit.lit('#ff7a5a'), 0.009)
      const eyes = [-1, 1].map((s) => { const e = kit.live(head, s * 0.02, 0.05, 0.042); kit.ball(e, glow, 0.009, 0, 0, 0, 0.011, 0.003); return e }), mouth = [-2, -1, 0, 1, 2].map((i) => { const m = kit.live(head, i * 0.009, 0.026, 0.042); kit.box(m, glow, 0.006, 0.012, 0.003, 0, -0.006, 0); return m })
      const arms = [-1, 1].map((s) => { const a = kit.live(bot, s * 0.05, 0.132, 0); kit.rod(a, '#b8bdc4', [0, 0, 0], [s * 0.012, -0.055, 0], 0.007); kit.ball(a, teal, 0.013, s * 0.013, -0.062, 0); return a })
      const rest = V(0.028, -0.145, 0).normalize(), hand = V(0, 0, 0), to = V(0, 0, 0)
      every((time) => {
        // The robot tells something, over a sip of coffee. Then an answer, a good laugh, and another sip.
        const t = time % 18, bots = hold(t, 0.2, 0.5, 5.8, 6.1), mine = hold(t, 6.6, 6.9, 11, 11.3), laugh = hold(t, 11.4, 11.7, 13.4, 13.9), sip = Math.max(hold(t, 2.2, 3, 4.2, 5), hold(t, 14.4, 15.2, 16.4, 17.2)), beat = Math.max(0, Math.sin(time * 7) * Math.sin(time * 2.3 + 1))
        hand.set(lerp(0.085, 0.03, sip), lerp(0.25, 0.385, sip) + 0.01 * laugh * Math.sin(t * 16), lerp(0.14, 0.13, sip)); mug.position.copy(hand); mug.position.z += 0.02; mug.rotation.x = -0.75 * sip
        to.copy(hand).sub(p.armR.position); const long = to.length(); p.armR.quaternion.setFromUnitVectors(rest, to.normalize()); p.armR.scale.setScalar(Math.min(1.35, Math.max(0.75, long / 0.147)))
        steam.forEach((m, i) => { const k = (time * 0.45 + i / 3) % 1; m.position.set(hand.x + 0.012 * Math.sin(time * 2 + i * 2), hand.y + 0.05 + 0.12 * k, hand.z + 0.02); m.scale.setScalar(Math.max(0.01, Math.sin(Math.PI * k) * (1 - sip))) })
        p.armL.rotation.set(-0.5 - mine * (0.75 + 0.3 * Math.sin(time * 4.2)), 0, -mine * (0.25 + 0.25 * Math.sin(time * 3.1))); p.head.rotation.set(-0.16 * sip - 0.18 * laugh + 0.07 * mine * Math.sin(time * 5) + 0.05 * bots * Math.sin(time * 2.2), 0, 0.08 * mine * Math.sin(time * 2.6)); p.g.position.y = -0.004 + 0.006 * laugh * Math.abs(Math.sin(t * 9))
        const talk = Math.max(bots, laugh); mouth.forEach((m, i) => (m.scale.y = 0.25 + talk * (0.3 + 1.3 * Math.abs(Math.sin(time * (9 + i * 1.7) + i * 2)))))
        const blink = Math.min(1, Math.abs(((time + 1) % 3.7) - 0.1) * 12 + 0.1); eyes.forEach((e) => e.scale.set(1, blink * (1 - 0.55 * laugh), 1)); bulb.scale.setScalar(1 + 0.35 * bots * beat)
        head.rotation.set(0.12 * mine * Math.sin(time * 2.4) - 0.1 * laugh, 0.12 * bots * Math.sin(time * 1.7), 0.16 * mine * Math.sin(time * 0.9) + 0.1 * laugh * Math.sin(t * 9)); bot.position.y = 0.008 * laugh * Math.abs(Math.sin(t * 9 + 1)); bot.rotation.y = -0.95 + 0.08 * Math.sin(time * 1.1)
        arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-0.35 - bots * (0.8 + 0.5 * Math.sin(time * 3.4 + i * 2)) - 1.6 * laugh, 0, s * (0.15 + 0.4 * laugh + 0.2 * bots)) })
      })
    }
    // Quays for the ferry, and for whoever waits there.
    const quay = (x: number, z: number, w: number, d: number, top = 0.16) => { kit.box(root, '#a8a296', w, top + 0.3, d, x, -0.3, z); kit.box(root, '#c4bdae', w - 0.06, 0.012, d - 0.06, x, top, z) }
    quay(-0.95, 2.5, 1.15, 1.15); quay(-0.98, 3.78, 1.42, 1.44, 0.155); quay(1.35, 5.88, 1.3, 0.56); quay(4.82, 3.25, 0.62, 1.1); quay(5.5, -1.82, 1.1, 0.6); quay(-0.45, 0.2, 0.5, 1.9)
    for (const [x, z] of [[-0.46, 2], [-1.62, 3.12], [0.8, 6], [5.04, 2.8], [5.95, -1.68], [-0.35, -0.6], [-6.75, -0.15], [-3.5, 3.1], [-7.2, 3.25], [-10.1, -4.15]]) kit.lamp(root, x, z, x > -1.4 ? 0.17 : up(x, z), 0.55)
    // Bridges, and the name of the town on its hill, for those who arrive by sea.
    M.bridge(kit, root, [-6.3, up(-6.3, 7.05) + 0.05, 7.05], [-4.7, up(-4.7, 11.2) + 0.05, 11.2], 0.55, [0.27, 0.42, 0.58, 0.73]); M.bridge(kit, root, [8.3, up(8.3, -4) + 0.05, -4], [9.8, up(9.8, -1) + 0.05, -1], 0.5, [0.35, 0.65])
    const pixels: Record<string, string[]> = { K: ['1001', '1010', '1100', '1010', '1001'], R: ['1110', '1001', '1110', '1010', '1001'], I: ['1', '1', '1', '1', '1'], S: ['0111', '1000', '0110', '0001', '1110'], T: ['111', '010', '010', '010', '010'], A: ['0110', '1001', '1111', '1001', '1001'], N: ['1001', '1101', '1011', '1001', '1001'], U: ['1001', '1001', '1001', '1001', '0110'], D: ['1110', '1001', '1001', '1001', '1110'] }
    { const word = [...'KRISTIANSUND'], dot = 0.056, long = word.reduce((n, c) => n + pixels[c][0].length + 1, -1), g = kit.group(root, ...((): [number, number, number] => { const [x, z] = signAt(5.5); return [x, 0.72, z] })()); g.rotation.y = -Math.atan2(1.85, 2.05); let at = -long / 2
      for (const c of word) { const rows = pixels[c], w = rows[0].length; rows.forEach((row, j) => [...row].forEach((on, k) => { if (on === '1') kit.box(g, '#fdfcf6', dot + 0.004, dot + 0.004, 0.05, (at + k + 0.5) * dot, (4 - j) * dot, 0) })); kit.box(g, '#8d929c', 0.02, 0.4, 0.02, (at + w / 2) * dot, -0.38, -0.02); at += w + 1 } kit.box(g, '#8d929c', long * dot, 0.02, 0.02, 0, -0.015, -0.02) }
    // Gardens and heath: rowan and birch in town, spruce on the hills, bare rock by the sea.
    // Light trees: there are hundreds of them, and kit.tree is made of round balls.
    const rowan = (p: T.Object3D, x: number, z: number, h = 1, y = 0) => {
      const g = kit.group(p, x, y, z), green = ['#6fa653', '#639a4c', '#7bb05a'][Math.floor(dice(x, z) * 3)], puff = (k: number, a: number, b: number, c: number) => kit.lathe(g, green, [[0, -k], [k * 0.75, -k * 0.68], [k, 0], [k * 0.72, k * 0.7], [0, k]], a, b, c, 9)
      g.scale.setScalar(h); g.rotation.y = dice(x, z) * TAU; kit.disk(g, '#7a5a42', 0.055, 0.45, 0, 0, 0, 0.04, 6); puff(0.31, 0, 0.7, 0); puff(0.2, 0.2, 0.52, 0.06); return g
    }
    const wood = (x: number, z: number, r: number, n: number, seed: number, kind: typeof kit.spruce = rowan, size = 0.5) => kit.forest(root, x, z, r, n, { height, seed, size, kind, skip: (a, b) => up(a, b) < 0.16 || !town.clear(a, b, 0.2) })
    wood(-13, -4.5, 3.4, 44, 1); wood(-11.5, -4, 3, 22, 8, kit.spruce); wood(-9, -6.5, 1.8, 14, 2); wood(5.5, -13.5, 3.6, 40, 3); wood(3.5, -12.5, 3, 18, 9, kit.spruce); wood(3, -4.8, 2, 12, 4); wood(9, -7, 2.4, 14, 5); wood(-7, 1.5, 2.8, 18, 6); wood(12, 3, 4, 34, 7); wood(1, 10.5, 3, 20, 10); wood(-6, 12.6, 2.6, 14, 11); wood(-3, -1, 3, 14, 12); wood(-4.5, 6, 3, 16, 13); wood(-1.5, -12.8, 2, 16, 14); wood(-9.5, 6, 2.2, 14, 15, kit.spruce); wood(-8.6, 3.8, 1.9, 22, 16); wood(-4.5, 4.6, 1.2, 8, 17); wood(6.5, -5.5, 2.4, 14, 18); wood(9.5, 5.5, 2.4, 16, 19)
    for (let i = 0; i < 60; i++) { const a = dice(i, 21) * TAU, d = 4 + 13 * Math.sqrt(dice(i, 22)), x = Math.cos(a) * d, z = Math.sin(a) * d, h = height(x, z); if (h > 0.02 && town.clear(x, z, 0.2)) kit.ball(root, i % 2 ? '#a3a097' : '#8f8c85', 0.14 + 0.16 * dice(i, 23), x, h, z, 0.09, 0.16) }

    // ---------- Sundbåten ----------
    const stops: P2[] = [[-0.04, 2.5], [1.35, 5.34], [4.28, 3.25], [5.5, -1.26]], bends: P2[][] = [[[-0.04, 2.9], [0, 4.2], [0.35, 5], [0.92, 5.32]], [[1.8, 5.32], [2.7, 5.05], [3.7, 4.5], [4.2, 3.9], [4.28, 3.6]], [[4.28, 2.8], [4.4, 1.5], [5.1, 0.4], [5.9, -0.4], [6.2, -0.95], [5.95, -1.22]], [[5.24, -1.05], [4.95, -0.5], [4.3, 0.3], [3, 1.2], [1.4, 1.4], [0.4, 1.6], [0.02, 2.05]]], DWELL = 0.36
    const legs = bends.map((b, i) => new T.CatmullRomCurve3([stops[i], ...b, stops[(i + 1) % 4]].map(([x, z]) => V(x, 0, z)), false, 'centripetal')), at = V(0, 0, 0), way = V(0, 0, 0)
    /** Round the harbour, always to the left, with the quay on the right-hand side. `u` counts the stops. */
    const cruise = (o: T.Object3D, u: number) => { const leg = legs[Math.floor(u) % 4], k = ramp(u % 1, DWELL, 1); o.position.copy(leg.getPointAt(k, at)); leg.getTangentAt(k, way); o.rotation.y = Math.atan2(-way.z, way.x) }
    const harbour = kit.live(root), boat = M.ferry(kit, harbour), holder = doll(kit, boat, '#e9b23b', { hat: '#26304a', trousers: '#26304a' }), hook = limb(kit, holder, '#e9b23b', 1, 0.17)
    holder.position.set(0.47, 0.13, -0.03); holder.scale.setScalar(0.9); kit.rod(hook, '#b98a54', [0.02, -0.12, -0.2], [0.02, -0.2, 0.62], 0.012); kit.tube(hook, '#8d929c', [[0.02, -0.2, 0.62], [0.02, -0.2, 0.7], [0.02, -0.27, 0.71], [0.02, -0.29, 0.66]], 0.012)
    const queue: [P2, string, Parameters<typeof doll>[3]][] = [[[-0.5, 3.12], '#c8402f', { hat: '#3a4660' }], [[1.58, 5.86], '#3f86a8', { skirt: '#3f86a8', hair: '#e0b04a' }], [[4.75, 2.95], '#6fa58c', { hair: '#2b2024' }], [[5.2, -1.78], '#8a5aa0', { skirt: '#5a3a68', scarf: '#f4f1ea' }]]
    const waiting = queue.map(([, c, l]) => { const d = doll(kit, harbour, c, l); d.scale.setScalar(1.15); return d }), ashore: P2[] = [[-0.48, 2.5], [1.26, 5.86], [4.74, 3.32], [5.49, -1.74]]
    // `now` is where the boat is on an ordinary day. A round trip starts at the next stop from there, and ends at the same one.
    let now = 0, seen = 0
    act('sund', harbour, {
      seconds: 14.6,
      cues: [[0.2, () => sound.note(50, { voice: 'brass', dur: 0.7, vol: 0.1 })], ...[0, 1, 2, 3].flatMap((i): Cue[] => [[1.6 + i * 3 + 0.5, () => sound.tune('67:.5 72:.5', { bpm: 300, voice: 'wood', vol: 0.14 })], [1.6 + i * 3 + 1.1, () => sound.glide(70, 120, { dur: 1.4, type: 'sawtooth', vol: 0.04 })]]), [13.7, () => sound.tune('72:.5 76:.5 79:1', { bpm: 260, voice: 'glass' })]],
      play(t, dt) {
        const first = now % 1 <= DWELL ? Math.floor(now) : Math.ceil(now), trip = part(t, 1.6, 13.6) * 4, f = trip % 1
        cruise(boat, t < 1.6 ? lerp(now % 1 <= DWELL ? first : now, first, ramp(t, 0.1, 1.5)) : first + trip); boat.position.y = 0.012 * Math.sin(t * 3); boat.rotation.x = 0.03 * Math.sin(t * 2.3)
        if (dt && t > 1.7) now = first % 4
        // The man with the hook grabs the quay and holds on. Everybody else jumps.
        const grab = t < 1.2 || t > 14.3 ? 0 : t < 1.6 ? ramp(t, 1.2, 1.6) : t > 13.6 ? 1 - ramp(t, 13.9, 14.3) : hold(f, -0.1, 0, 0.28, 0.35) + ramp(f, 0.94, 1)
        holder.rotation.y = Q * (1 - grab); hook.rotation.x = lerp(-1.35, 0.12, grab)
        boat.updateMatrix()
        waiting.forEach((w, i) => {
          const n = (i - (first % 4) + 4) % 4, on = part(t, 1.6 + n * 3 + 0.58, 1.6 + n * 3 + 1.03), off = part(t, 4.6 + n * 3 + 0.05, 4.6 + n * 3 + 0.5), gone = 4.6 + n * 3 + (n === 3 ? 0.55 : 1.9), [x, z] = queue[i][0], to = ashore[(i + 1) % 4], deck = V(0.235, 0.135, 0.02).applyMatrix4(boat.matrix)
          if (t < gone + 0.4) { // one stop, then ashore and off into town
            const from = off ? deck : V(x, 0.17, z), k = off || on; w.position.lerpVectors(from, off ? V(to[0], 0.17, to[1]) : deck, k); w.position.y += 0.22 * hop(k, 0, 1); w.scale.setScalar(1.15 * (1 - 0.99 * ramp(t, gone, gone + 0.4)))
            if (on && !off) w.rotation.y = boat.rotation.y + Q * (1 - ramp(on, 0.6, 1)); else face(w, stops[i][0] - x, stops[i][1] - z)
            if (off) face(w, to[0] - stops[(i + 1) % 4][0], to[1] - stops[(i + 1) % 4][1])
          } else { w.position.set(x, 0.17, z); face(w, stops[i][0] - x, stops[i][1] - z); w.scale.setScalar(1.15 * Math.max(0.01, ramp(t, gone + 0.6, gone + 1))) }
          if (n === 3 && t > 14.2) w.scale.setScalar(1.15) // too far away to be seen coming back
        })
      },
      idle(t) {
        // No setting out while the big ship is on the move in the harbour.
        const step = Math.min(0.1, Math.max(0, t - seen)) / 8; seen = t
        if (!spanish.g.visible || now % 1 > DWELL) now = (now + step) % 4; else now = Math.min(now + step, Math.floor(now) + DWELL)
        cruise(boat, now); hook.rotation.x = -1.35; boat.position.y = 0.012 * Math.sin(t * 2); boat.updateMatrix()
      },
      focus: 0.22, look: boat, walk: [[0, 0, 42], [5.4, 0, 42], [7.2, -32, 48], [9, -32, 48], [10.5, 0, 42]], photo: 5.2,
      solo: true, // at the party it goes on with its ordinary day, and gives way to the ship
    })
    sight('sund', boat, 0.85)

    // The coastal steamer calls every day, and small boats lie everywhere.
    const steamer = kit.group(root, 0.1, 0, 0.15); steamer.rotation.y = Q
    kit.area(steamer, '#23212c', [[-0.95, -0.22], [0.55, -0.22], [1.05, 0], [0.55, 0.22], [-0.95, 0.22]], { h: 0.2, y: -0.05, soft: false }); kit.area(steamer, '#c8372d', [[-0.97, -0.225], [0.55, -0.225], [1.07, 0], [0.55, 0.225], [-0.97, 0.225]], { h: 0.04, y: 0.13, soft: false }); kit.box(steamer, '#f7f8f8', 1.4, 0.16, 0.36, -0.18, 0.16, 0); kit.box(steamer, kit.window, 1.32, 0.05, 0.37, -0.18, 0.22, 0); kit.box(steamer, '#f7f8f8', 1.05, 0.13, 0.32, -0.15, 0.32, 0); kit.box(steamer, kit.window, 0.98, 0.045, 0.33, -0.15, 0.36, 0); kit.box(steamer, '#f7f8f8', 0.3, 0.12, 0.34, 0.25, 0.45, 0); kit.box(steamer, kit.window, 0.31, 0.05, 0.32, 0.25, 0.49, 0); kit.box(steamer, '#23212c', 0.2, 0.2, 0.16, -0.35, 0.45, 0); kit.box(steamer, '#c8372d', 0.21, 0.05, 0.17, -0.35, 0.55, 0); kit.rod(steamer, '#f2efe8', [0.62, 0.15, 0], [0.62, 0.75, 0], 0.012)
    for (const [x, z, t, c, cab] of [[-1.35, -4.7, 1.3, '#f4f1ea', 1], [-1.5, -5.55, 1.9, '#c8402f', 1], [-0.75, -6.1, 1.8, '#3f86a8', 1], [-2.5, -8.8, 1.4, '#e9b23b', 0], [0.3, 6.75, 1.4, '#c8402f', 1], [4.53, 4.75, 1.57, '#f4f1ea', 1], [-1.2, 7.5, 0.1, '#3f86a8', 1], [-3.3, 9, 0.4, '#f4f1ea', 0], [6.6, -1.9, 0.1, '#e9b23b', 0], [4.8, 5.72, 1.6, '#3f7a60', 0]] as [number, number, number, string, number][]) { const b = cab ? kit.boat(root, x, z, { len: 0.55, color: c, turn: t }) : rowboat(kit, root, c, 0.42); b.position.set(x, 0, z); b.rotation.y = t; b.userData.live = false }

    // ---------- Milnbrygga ----------
    const wharf = kit.live(root, MILN[0], 0, MILN[1]), spanish = M.ship(kit, wharf, { len: 2, hull: '#4a3328', band: '#e6c14f' }), bay = 1.13, SX = -0.35
    // In from the open sea between Innlandet and Nordlandet, and out again the same way. It is moored with its bow to the west.
    const sea = (p: P2[]) => new T.CatmullRomCurve3(p.map(([x, z]) => V(x - MILN[0], 0, z - MILN[1])), false, 'centripetal'), berth: P2 = [MILN[0] + SX, MILN[1] + bay], inn = sea([[6.9, 11.4], [6, 8.9], [5.4, 7.4], [4.65, 5.9], [3.5, 3.8], [3.75, 1.5], [3.75, 0.1], berth]), away = sea([berth, [2.3, -0.17], [1.75, 0.5], [1.95, 1.8], [3.3, 3.7], [4.65, 5.9], [5.4, 7.4], [6, 8.9], [6.9, 11.4]])
    kit.box(wharf, '#a88f70', 2.9, 0.05, 0.3, 0, 0.1, 0.58); for (let i = 0; i < 7; i++) kit.rod(wharf, '#5d4c3e', [-1.35 + i * 0.45, -0.3, 0.7], [-1.35 + i * 0.45, 0.16, 0.7], 0.025)
    { const f = kit.group(spanish.g, -0.98, 0.2, 0); kit.rod(f, '#7a5a42', [0, 0, 0], [-0.12, 0.42, 0], 0.012); for (const [y, h, c] of [[0.36, 0.05, '#c8202f'], [0.26, 0.1, '#f2c230'], [0.21, 0.05, '#c8202f']] as [number, number, string][]) kit.box(f, c, 0.28, h, 0.012, -0.24, y, 0) }
    const bundle = (p: T.Object3D) => { const b = kit.live(p); for (let i = 0; i < 3; i++) kit.cut(b, i % 2 ? '#f4e3bb' : '#fff4da', [[0, -0.13], [0.11, 0.06], [0.07, 0.14], [-0.07, 0.14], [-0.11, 0.06]], 0.03, 0, 0, 0).rotation.x = -Q; b.children.forEach((c, i) => (c.position.y = i * 0.035)); kit.box(b, '#b98a54', 0.025, 0.12, 0.29, 0, -0.015, 0); return b }
    for (let i = 0; i < 5; i++) { const b = bundle(wharf); b.position.set(-1.26 + (i % 3) * 0.24, 0.17 + Math.floor(i / 3) * 0.11, 0.58) }
    const cargo = Array.from({ length: 10 }, () => bundle(wharf))
    const carriers = [['#a8442f', '#f4f1ea'], ['#33638c', '#e9b23b'], ['#5b7a4a', '#c8372d']].map(([c, s]) => { const d = doll(kit, wharf, c, { skirt: '#4a4658', scarf: s }); return { d, arms: [-1, 1].map((k) => limb(kit, d, c, k)) } })
    const captain = doll(kit, spanish.g, '#7a2030', { hat: '#1d1b26', hair: '#1d1b26', trousers: '#1d1b26', skin: '#d9a070' }), guitar = kit.live(captain, 0.02, 0.24, 0.12); kit.ball(guitar, '#c98a45', 0.075, 0, 0, 0, 0.075, 0.03); kit.ball(guitar, '#c98a45', 0.055, 0.09, 0.03, 0, 0.055, 0.03); kit.rod(guitar, '#5a3a24', [0.1, 0.03, 0.01], [0.3, 0.13, 0.01], 0.014); kit.ball(guitar, '#2b2024', 0.025, 0.02, 0.005, 0.025); captain.position.set(-0.55, 0.21, 0); captain.scale.setScalar(1.15)
    act('milnbrygga', wharf, {
      seconds: 15,
      cues: [[0.3, () => sound.hiss({ from: 500, to: 900, dur: 2.8, vol: 0.1 })], [3.8, () => sound.tune('64:.5 65:.5 67:.5 65:.5 64:.5 65:.5 64:1 r:.5 64:.5 65:.5 67:.5 69:.5 67:.5 65:.5 64:1.5', { bpm: 210, voice: 'wood', vol: 0.12 })], ...cargo.map((_, i): Cue => [4.6 + i * 0.42 + 0.4, () => sound.note(48 + (i % 5) * 2, { voice: 'wood', vol: 0.13, dur: 0.15 })]), [9.3, () => sound.tune('76:.5 77:.5 76:.5 74:.5 72:.5 71:.5 69:1.5', { bpm: 220, voice: 'wood', vol: 0.12 })], [11, () => sound.note(45, { voice: 'brass', dur: 0.9, vol: 0.1 })]],
      play(t) {
        // A Spanish ship comes in, is filled up with fish, and leaves for home.
        const come = Math.sin(Q * part(t, 0, 3.7)), go = part(t, 10.9, 14.9) ** 2, s = spanish.g, road = go ? away : inn, k = go || come; s.visible = t > 0 && t < 14.9
        road.getPointAt(k, s.position); road.getTangentAt(k, way); s.position.y = 0.015 * Math.sin(t * 2.5); s.rotation.y = Math.atan2(-way.z, way.x); s.scale.setScalar(Math.max(0.01, ramp(t, 0, 0.3) * (1 - ramp(t, 14.5, 14.9))))
        const furl = 1 - 0.8 * hold(t, 2.9, 3.7, 10.7, 11.5); spanish.sails.forEach((q) => q.scale.set(1, furl, 1)); spanish.jib.scale.set(1, 1, Math.max(0.01, furl))
        s.updateMatrix(); cargo.forEach((b, i) => { const a = 4.5 + i * 0.42, k = part(t, a, a + 0.6), hands = V(i % 2 ? 0.8 : -0.3, 0.5, 0.6), deck = V((i % 5) * 0.165 - 0.27, 0.23 + Math.floor(i / 5) * 0.11, 0).applyMatrix4(s.matrix); b.visible = t > a - 0.3 && s.visible; b.position.lerpVectors(hands, deck, k); b.position.y += 0.35 * hop(k, 0, 1); b.rotation.y = k < 1 ? k * 3 : 3 + s.rotation.y - Math.PI; b.scale.setScalar(Math.max(0.01, part(t, a - 0.3, a) * (t > 14 ? s.scale.x : 1))) })
        carriers.forEach(({ d, arms }, i) => { const k = hold(t, 2.6 + i * 0.15, 3 + i * 0.15, 13.9, 14.4), dance = hold(t, 9.2, 9.5, 10.6, 10.9); show(d, k, 1.15); d.position.set(-0.4 + i * 0.63 + 0.08 * Math.sin(t * 2 + i * 2) * (1 - dance), 0.15 + 0.1 * dance * Math.abs(Math.sin(t * 8 + i)), 0.61); d.rotation.y = dance ? t * 5 * dance : t > 10.9 ? 0.3 : 0.5 * Math.sin(t * 2 + i * 2); arms.forEach((a, j) => (a.rotation.x = t > 10.9 ? (j ? -2.6 + 0.4 * Math.sin(t * 11) : 0) : -1.2 - dance * 1.4)) })
        captain.rotation.y = Math.PI + 0.25 * Math.sin(t * 5) * hold(t, 3.8, 4, 10.5, 10.8); captain.position.y = 0.21 + 0.03 * Math.abs(Math.sin(t * 7)) * hold(t, 3.8, 4, 10.5, 10.8)
      },
      focus: 0.26, look: [-0.1, 0.45, 0.8], walk: [[0, -20, 36]], photo: 7.2,
    })

    // ---------- the opera ----------
    const stage = kit.live(root, fest.position.x + Math.sin(0.72) * 1.05, up(FEST[0], FEST[1]) + 0.02, fest.position.z + Math.cos(0.72) * 1.05); stage.rotation.y = 0.5
    const boards = kit.live(stage), drapes = [-1, 1].map((s) => { const c = kit.live(boards, s * 0.68, 0.1, -0.12); for (let i = 0; i < 4; i++) kit.disk(c, i % 2 ? '#a81e2c' : '#c42a38', 0.062, 0.86, -s * i * 0.1, 0, 0, 0.055, 8); return c })
    kit.box(boards, '#8a5a34', 1.5, 0.1, 0.62, 0, 0, 0.08); kit.box(boards, '#c42a38', 1.56, 0.13, 0.12, 0, 0.94, -0.12); for (let i = 0; i < 7; i++) kit.ball(boards, '#e2b04a', 0.055, -0.66 + i * 0.22, 0.94, -0.05, 0.05, 0.03); for (const s of [-1, 1]) kit.rod(boards, '#e2b04a', [s * 0.75, 0, -0.12], [s * 0.75, 1.02, -0.12], 0.025)
    const cast = [
      doll(kit, stage, '#f7f3e8', { skirt: '#f7f3e8', hair: '#c98a45' }), doll(kit, stage, '#bfe0ee', { skirt: '#bfe0ee', hair: '#e9c35a' }),
      doll(kit, stage, '#e9b23b', { hat: '#e9b23b', trousers: '#e9b23b' }), doll(kit, stage, '#f7f8f8', { hat: '#f7f8f8', tall: true }), doll(kit, stage, '#33638c', { skirt: '#4a4658', scarf: '#c8372d' }), doll(kit, stage, '#c8372d', { hat: '#26304a' }),
    ], maestro = doll(kit, stage, '#1b1a22', { trousers: '#1b1a22', hair: '#e8e4dc' }), batons = [-1, 1].map((s) => limb(kit, maestro, '#1b1a22', s)), lyre = kit.live(cast[0], 0.12, 0.26, 0.13)
    kit.tube(lyre, '#e2b04a', [[-0.05, 0.16, 0], [-0.07, 0.04, 0], [0, -0.03, 0], [0.07, 0.04, 0], [0.05, 0.16, 0]], 0.012); for (const x of [-0.02, 0.01]) kit.rod(lyre, '#fff6df', [x, -0.02, 0], [x, 0.13, 0], 0.005); kit.rod(lyre, '#e2b04a', [-0.06, 0.13, 0], [0.06, 0.13, 0], 0.01); kit.rod(batons[1], '#fffaf0', [0.02, -0.18, 0], [0.02, -0.34, 0.03], 0.008); for (let i = 0; i < 6; i++) kit.ball(cast[0], '#5f8f3c', 0.024, Math.cos(i) * 0.085, 0.5, Math.sin(i) * 0.085)
    const songs = Array.from({ length: 8 }, (_, i) => { const n = kit.live(stage); kit.ball(n, i % 2 ? '#241f2c' : '#c42a38', 0.05, 0, 0, 0, 0.038, 0.035); kit.rod(n, i % 2 ? '#241f2c' : '#c42a38', [0.045, 0, 0], [0.045, 0.2, 0], 0.01); kit.box(n, i % 2 ? '#241f2c' : '#c42a38', 0.07, 0.03, 0.015, 0.075, 0.17, 0); return n }), roses = Array.from({ length: 7 }, () => { const r = kit.live(stage); kit.ball(r, '#e8405a', 0.04); kit.rod(r, '#4f8f4a', [0, -0.12, 0], [0, 0, 0], 0.009); return r })
    act('opera', stage, {
      seconds: 12,
      cues: [[0.4, () => sound.tune('60:.5 60:.5 60:.5', { bpm: 170, voice: 'wood', vol: 0.18 })], [2, () => sound.tune('72:.5 74:.5 76:1.5 72:.5 79:1 77:.5 76:.5 74:1.5', { bpm: 150, voice: 'organ', vol: 0.09 })], [5.3, () => sound.glide(700, 180, { dur: 0.7, vol: 0.08 })], [6.4, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 190, voice: 'brass', vol: 0.08 }); sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 190, voice: 'organ', vol: 0.09 }) }], [8.6, () => sound.hiss({ from: 2600, to: 2200, dur: 2, vol: 0.12 })]],
      play(t) {
        const here = pop(part(t, 0.1, 0.6)) * (1 - ramp(t, 11.3, 11.8)); show(boards, t > 0 ? here : 0)
        const shut = 1 - hold(t, 1.1, 1.9, 10.4, 11.1); drapes.forEach((c, i) => (c.scale.x = lerp(0.6, 1.95, shut) * (i ? 1 : 1)))
        // Orpheus leads Eurydice home, and turns round one step too early. At the opera that is no reason to miss the applause.
        const [o, e] = cast, look = ramp(t, 4.7, 5.1), gone = hold(t, 5.3, 5.8, 6.3, 6.7), bow = hold(t, 8.6, 8.9, 9.4, 9.7) + hold(t, 9.8, 10, 10.3, 10.5)
        cast.forEach((c, i) => { const k = i < 2 ? hold(t, 1, 1.3, 10.9, 11.2) : hold(t, 5.9 + i * 0.08, 6.3 + i * 0.08, 10.9, 11.2); show(c, k, i < 2 ? 1.2 : 1.12); if (i > 1) { c.position.set([-0.56, -0.28, 0.28, 0.56][i - 2], 0.1 + 0.05 * Math.abs(Math.sin(t * 5 + i)) * (t < 8.5 ? 1 : 0), -0.02); c.rotation.y = 0.15 * Math.sin(t * 3 + i) } c.rotation.x = 0.55 * bow })
        const walk = ramp(t, 2, 4.6), mid = ramp(t, 6.2, 6.8); o.position.set(lerp(lerp(-0.4, 0.3, walk), 0.12, mid), 0.1, 0.22); o.rotation.y = lerp(lerp(0.9, 0.9 - Math.PI, look), 0, mid); e.position.set(lerp(lerp(-0.66, -0.12, walk), -0.17, mid), 0.1 + 0.03 * Math.sin(t * 4), 0.2); e.rotation.y = lerp(0.9, 0, mid); e.scale.multiplyScalar(1 - 0.99 * gone); lyre.rotation.z = 0.15 * Math.sin(t * 8)
        show(maestro, hold(t, 0.6, 0.9, 11, 11.4), 1.12); maestro.position.set(0, 0, 0.76); maestro.rotation.y = Math.PI * (1 - hold(t, 8.6, 8.9, 10.3, 10.6)); batons.forEach((b, i) => (b.rotation.x = t > 8.5 ? 0 : -1.7 + 0.6 * Math.sin(t * 6 + i * 0.6)))
        songs.forEach((n, i) => { const a = 2.1 + i * 0.75, k = part(t, a, a + 2.4); show(n, k > 0 && k < 1 ? Math.min(1, k * 5, (1 - k) * 4) : 0, 1.25); n.position.set(-0.1 + 0.5 * Math.sin(i * 2.3) + 0.12 * Math.sin(t * 3 + i), 0.75 + 1.2 * k, 0.1 + 0.2 * k); n.rotation.z = 0.25 * Math.sin(t * 4 + i) })
        roses.forEach((r, i) => { const a = 8.8 + i * 0.13, k = part(t, a, a + 0.6); r.visible = k > 0 && t < 11.3; r.position.set(lerp((i - 3) * 0.35, (i - 3) * 0.17, k), lerp(0.2, 0.14, k) + 0.9 * hop(k, 0, 1), lerp(1.4, 0.3, k)); r.rotation.z = k * 7 })
      },
      focus: 0.17, look: [0, 0.6, 0.05], walk: [[0, 0, 40]], photo: 4.2,
    })

    // ---------- the church ----------
    const garden = kit.live(root, KIRK[0], kirk.position.y, KIRK[1])
    for (let i = 0; i < 4; i++) kit.box(root, i % 2 ? '#b9b4a8' : '#c9c4b8', 1.9 - i * 0.12, 0.05, 0.13, KIRK[0], kirk.position.y - 0.02 + (3 - i) * 0.022, KIRK[1] + 1.05 - i * -0.1)
    kit.box(root, '#4d4a50', 0.05, 0.75, 0.05, KIRK[0] + 0.98, kirk.position.y, KIRK[1] + 0.75); kit.box(root, '#4d4a50', 0.32, 0.05, 0.05, KIRK[0] + 0.98, kirk.position.y + 0.5, KIRK[1] + 0.75)
    const bush = (x: number, z: number, i: number) => { const g = kit.live(garden, x, 0.02, z); kit.ball(g, '#4f8a4a', 0.12, 0, 0.05, 0, 0.1); const buds = kit.live(g); for (let k = 0; k < 6; k++) { const a = k * 1.05 + i; kit.ball(buds, ['#e8405a', '#ff8fb0', '#f7f3e8', '#e2453a'][(i + k) % 4], 0.036, Math.cos(a) * 0.085, 0.09 + (k % 3) * 0.028, Math.sin(a) * 0.085) } return buds }
    const beds = [[-0.85, 0.55], [-0.6, 0.7], [-0.3, 0.74], [0, 0.78], [0.3, 0.86], [0.6, 0.86], [-1.02, 0.25], [-1.08, -0.15], [-1.08, -0.55], [0.85, 0.42], [-1.05, -0.95], [1.02, -0.45]].map(([x, z], i) => bush(x, z, i))
    const crystal = kit.glass('#cfeaff', 0.62), spikes = [[-0.95, 0.42, 0.75, 0.35], [-0.72, 0.52, 1.1, 0.16], [-1.05, -0.3, 1.35, 0.3], [0.85, 0.6, 0.95, -0.3], [0.9, -0.5, 1.45, -0.2], [-0.98, -0.8, 1.05, 0.35], [0.86, -1, 1.2, -0.3], [0.6, 0.72, 0.6, -0.1]].map(([x, z, h, lean]) => { const g = kit.live(garden, x, 0, z); g.rotation.z = lean; kit.disk(g, crystal, 0.12, h * 0.75, 0, 0, 0, 0.1, 6); kit.cone(g, crystal, 0.1, h * 0.25, 0, h * 0.75, 0, 6); return g })
    const tints = ['#ff6a4a', '#ffb347', '#ffe07a', '#6fc3e8', '#8a7be0', '#ff8fb0'], light = Array.from({ length: 24 }, (_, i) => { const g = kit.live(garden); kit.box(g, kit.lit(tints[(i * 5) % 6]), 0.15, 0.012, 0.15); return g }), dove = kit.gull(garden, 0, 0, 0, 1.5, '#ffffff')
    act('church', garden, {
      seconds: 10.5,
      cues: [[0.3, () => sound.tune('60:2 67:2 72:2 76:3', { bpm: 130, voice: 'organ', vol: 0.08 })], ...spikes.map((_, i): Cue => [0.9 + i * 0.22, () => sound.note(79 + [0, 4, 7, 12, 16, 19, 24, 12][i], { voice: 'glass', vol: 0.09 })]), [3.2, () => sound.tune('84:.5 88:.5 91:.5 96:.5 91:.5 88:.5 84:1', { bpm: 230, voice: 'glass', vol: 0.06 })], [5.4, () => sound.hiss({ from: 900, to: 1700, dur: 0.5, vol: 0.08 })], [6, () => sound.tune('72:1 76:1 79:1 84:3', { bpm: 120, voice: 'organ', vol: 0.08 })]],
      play(t) {
        spikes.forEach((s, i) => { const k = pop(part(t, 0.9 + i * 0.22, 1.5 + i * 0.22)) * (1 - ramp(t, 8.9 + i * 0.05, 9.6 + i * 0.05)); s.visible = k > 0.01; s.scale.set(Math.max(0.01, k), Math.max(0.01, k), Math.max(0.01, k)) })
        beds.forEach((b, i) => { const k = 1 + 0.75 * hold(t, 1.4 + i * 0.13, 2 + i * 0.13, 9, 9.8); b.scale.setScalar(k) })
        // The coloured glass lies down on the steps in front of the church.
        light.forEach((l, i) => { const c = i % 6, r = Math.floor(i / 6), k = hold(t, 3 + (c + r) * 0.16, 3.4 + (c + r) * 0.16, 8.3, 9.1); l.visible = k > 0.01; l.position.set((c - 2.5) * 0.24 + 0.05 * Math.sin(t * 1.5 + r), 0.12 - r * 0.022, 0.92 + r * 0.17); l.scale.set(k * (0.8 + 0.25 * Math.sin(t * 3 + i)), 1, k); l.rotation.y = 0.2 })
        const d = part(t, 5.3, 9.8), a = -0.6 + d * 6.6; dove.visible = d > 0 && d < 1; dove.position.set(0.1 + 1.15 * Math.sin(a), 1.72 + 0.2 * Math.sin(d * Math.PI), 0.1 + 0.9 * Math.cos(a)); dove.rotation.y = a; dove.scale.setScalar(1.7 * Math.min(1, d * 8, (1 - d) * 8) + 0.01); dove.flap(t * 11)
      },
      focus: 0.22, look: [0, 0.75, 0.2], walk: [[0, 0, 30]], photo: 5,
    })

    // ---------- the shipyard ----------
    const beach = shore(SHED[0] + 0.3, SHED[1] - 0.05, Q), slip = kit.live(root, beach[0] + 0.3, 0, beach[1]), galeas = M.ship(kit, slip, { len: 1.45, hull: '#8a5a34', band: '#f4f1ea', square: false, sail: '#b5573a' }), cradle = kit.live(slip)
    for (const s of [-1, 1]) { kit.rod(slip, '#8a5a3c', [-0.45, 0.24, s * 0.13], [1.35, -0.22, s * 0.13], 0.03); kit.box(cradle, '#b5653c', 0.95, 0.06, 0.05, 0, 0, s * 0.13); for (const x of [-0.35, 0, 0.35]) kit.rod(cradle, '#b5653c', [x, 0.03, s * 0.13], [x, 0.17, s * 0.23], 0.022) } for (let i = 0; i < 8; i++) kit.box(slip, '#6b4a35', 0.06, 0.04, 0.42, -0.4 + i * 0.22, 0.2 - i * 0.056, 0)
    const staff = ['#3f6f8a', '#c8402f', '#5b7a4a'].map((c, i) => { const d = doll(kit, slip, c, { hat: ['#8a6a3c', '#26304a', '#6b6670'][i], trousers: '#33415c' }), arm = limb(kit, d, c, 1); if (i < 2) { kit.rod(arm, '#8a5a34', [0.02, -0.17, 0], [0.02, -0.17, 0.17], 0.012); kit.box(arm, '#c99a5c', 0.06, 0.07, 0.1, 0.02, -0.2, 0.18) } return { d, arm } })
    const steam = kit.live(slip, 0.1, 0.05, 0.84); kit.box(steam, '#a88f70', 1, 0.05, 0.5, 0, 0.02, -0.07); for (const x of [-0.42, 0.42]) for (const z of [-0.12, 0.12]) kit.rod(steam, '#5d4c3e', [x, -0.35, z], [x, 0.05, z], 0.025); kit.box(steam, '#8f6539', 0.86, 0.13, 0.15, 0, 0.1, -0.06); kit.disk(steam, '#3b3f4a', 0.08, 0.13, -0.36, 0.23, -0.06); const planks = [0, 1, 2, 3, 4].map(() => { const p = kit.live(slip); kit.box(p, '#e0b87a', 0.17, 0.022, 0.075); return p })
    act('yard', slip, {
      seconds: 12,
      cues: [...Array.from({ length: 10 }, (_, i): Cue => [0.7 + i * 0.32, () => sound.note(i % 2 ? 62 : 57, { voice: 'wood', vol: 0.16, dur: 0.1 })]), [2.2, () => sound.hiss({ from: 2500, to: 1500, dur: 1.4, vol: 0.12 })], [5.3, () => sound.tune('60:.5 67:.5', { bpm: 200, voice: 'brass', vol: 0.09 })], [5.9, () => sound.glide(160, 60, { dur: 1.3, type: 'sawtooth', vol: 0.08 })], [6.9, () => splash(slip.localToWorld(V(1.2, 0.1, 0)), 50)], [7.8, () => sound.tune('67:.5 67:.5 72:1.5', { bpm: 210, voice: 'brass', vol: 0.08 })], [10, () => sound.glide(70, 130, { dur: 1.5, type: 'sawtooth', vol: 0.05 })]],
      play(t, dt) {
        const out = ramp(t, 5.8, 7.2) - ramp(t, 10, 11.7), x = lerp(0.12, 1.22, out), wet = ramp(out, 0.45, 0.95)
        galeas.g.position.set(x, lerp(lerp(0.3, 0.02, out), 0.02 * Math.sin(t * 3), wet), 0); galeas.g.rotation.z = lerp(-0.25, 0.05 * boing(t, 7, 6, 1.4), wet); galeas.g.rotation.x = 0.12 * boing(t, 7, 7, 1.2) * wet
        cradle.position.set(lerp(0.12, 1, out), lerp(0.16, -0.1, out), 0); cradle.rotation.z = -0.25
        const set = hold(t, 7.5, 8.2, 9.4, 9.9); galeas.sails.forEach((s) => s.scale.set(1, Math.max(0.06, set), 1)); galeas.jib.scale.setScalar(Math.max(0.01, set))
        // A plank comes out of the steam as soft as cheese, and is wrapped around the bow.
        planks.forEach((p, i) => { const k = ramp(t, 2.6 + i * 0.03, 4.2 + i * 0.03), u = (i - 2) * 0.165, bend = 0.09 * (i - 2) ** 2 / 4; p.visible = t > 2.3 && t < 5.9; p.position.set(lerp(0.1 + u, 0.18 + u, k), lerp(0.24, 0.34 - u * 0.25, k) + 0.25 * hop(k, 0, 1) - (1 - k) * 0 + 0.05 * Math.sin(t * 6 + i) * hop(k, 0, 1), lerp(0.78, 0.21 - bend * 1.3, k)); p.rotation.set(0, (i - 2) * 0.22 * k, -0.25 * k); p.scale.setScalar(1) })
        if (dt && t > 1.8 && t < 4 && Math.random() < 0.35) sparks.burst(slip.localToWorld(V(-0.1 + Math.random() * 0.5, 0.35, 0.72)), { n: 1, colors: ['#ffffff', '#e8eef0'], up: 0.8, speed: 0.25, gravity: -0.3, size: 0.12, life: 1.2 })
        staff.forEach(({ d, arm }, i) => { const cheer = hold(t, 7, 7.3, 9.4, 9.7), work = i < 2 ? hold(t, 0.4, 0.7, 5.3, 5.6) : 0; d.scale.setScalar(1.1); d.position.set([-0.12, 0.32, -0.49][i], [0.12, 0.12, 0.3][i] + 0.14 * cheer * Math.abs(Math.sin(t * 8 + i)), [0.56, 0.6, -0.36][i]); d.rotation.y = i < 2 ? Math.PI : 1.4; arm.rotation.x = -1.5 * work + 0.55 * work * Math.sin(t * 9.8 + i * 3) - 2.6 * cheer - (i === 2 ? 1.4 * hold(t, 5.2, 5.5, 5.9, 6.4) : 0) })
      },
      focus: 0.18, look: [0.45, 0.4, 0.1], walk: [[0, 14, 42]], photo: 7.9,
    })

    // ---------- Grip ----------
    const isle = kit.group(root, GRIP[0], 0, GRIP[1]), G = 0.26
    const ring = (r: number, seed: number): P2[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU, k = r * (0.92 + 0.16 * dice(i, seed)); return [Math.cos(a) * k * 1.08, Math.sin(a) * k * 0.95] })
    kit.area(isle, '#8b8d8b', ring(1.62, 3), { y: -0.05, h: 0.18 }); kit.area(isle, '#a3a49c', ring(1.45, 3), { h: 0.2 }); kit.area(isle, '#9fb27a', ring(1.28, 3), { h: G })
    for (const [x, z, r] of [[-2.1, -0.4, 0.22], [-1.9, 0.75, 0.16], [2, -0.7, 0.2], [0.5, -2.1, 0.24], [-1, -2, 0.17], [2.05, 0.75, 0.14]]) kit.ball(isle, '#8b8d8b', r, x, 0, z, r * 0.45, r * 0.8)
    const chapel = kit.group(isle, 0.12, G, -0.42); chapel.rotation.y = 0.35; chapel.scale.setScalar(1.25); M.gripChurch(kit, chapel)
    const homes: [color: string, x: number, z: number, turn: number, w: number][] = [['#f7f3e8', -0.47, 0.12, 0, 0.28], ['#e8b23a', -1.15, 0.08, 0, 0.25], ['#f7f3e8', -1.14, -0.48, 0, 0.24], ['#7fb0c9', 0.79, 0.21, -0.15, 0.25], ['#f7f3e8', 1.17, -0.22, -0.3, 0.25], ['#e8b23a', 0.94, -0.74, 0.1, 0.26], ['#6fa58c', -0.49, -1.02, -0.2, 0.24], ['#c8402f', 1.1, 0.58, -0.4, 0.22]]
    for (const [c, x, z, t, w] of homes) kit.house(isle, c, x, z, { w, d: w * 1.2, h: 0.24, y: G - 0.01, turn: t, chimney: dice(z, x) > 0.5, roof: dice(x, z) > 0.4 ? '#8f4a38' : '#5c5a60' })
    kit.box(isle, '#b5ada0', 0.62, 0.36, 0.5, 0.2, -0.2, 1.5); kit.path(isle, '#cfc7b4', [[0.2, 1.4], [0.18, 0.8], [0.17, 0.45]], 0.13, { y: G + 0.012 }); kit.path(isle, '#cfc7b4', [[-0.77, -0.75], [-0.77, -0.2], [-0.77, 0.5], [-0.3, 0.72], [0.18, 0.8], [0.7, 0.9]], 0.13, { y: G + 0.012 })
    for (let i = 0; i < 9; i++) kit.ball(isle, i % 2 ? '#8f938f' : '#a3a69f', 0.1, 0.9 + 0.62 * Math.sin(i * 0.2), 0.02, 1.38 + i * 0.065, 0.09)
    // The lighthouse has a rock of its own, further out.
    const light1 = kit.group(root, -9.2, 0, -13.75); kit.ball(light1, '#7d807f', 0.42, 0, 0, 0, 0.16, 0.32); kit.disk(light1, '#c9b79c', 0.13, 1, 0, 0.1, 0, 0.09, 12); kit.disk(light1, '#b23a2e', 0.13, 0.03, 0, 1.1, 0, 0.13, 12); kit.disk(light1, kit.glow('#ffe9a0', '#cfe4ea'), 0.075, 0.13, 0, 1.13, 0, 0.075, 10); kit.cone(light1, '#b23a2e', 0.11, 0.1, 0, 1.26, 0, 10); kit.halo(light1, '#ffe08a', 1.6, 0, 1.2, 0, { strength: 0.6 })
    const summer = kit.live(root, GRIP[0], 0, GRIP[1]), express = kit.boat(summer, 0, 0, { color: '#f7f8f8', len: 0.85 }); kit.box(express, '#c8372d', 0.5, 0.03, 0.29, -0.15, 0.05, 0); kit.box(express, '#ffffff', 0.42, 0.13, 0.22, -0.02, 0.09, 0); kit.box(express, kit.window, 0.43, 0.06, 0.225, -0.02, 0.14, 0)
    const pole = kit.live(summer, 0.48, G, 0.62); kit.flag(pole, 0, 0, 0, { h: 1.15 })
    const guests = [['#e2453a', '', '#e0b04a'], ['#3f86a8', '#3f86a8', '#6d4630'], ['#e9b23b', '', '#2b2024'], ['#6fa58c', '#6fa58c', '#e8e4dc'], ['#d9773a', '', '#8c5a34']].map(([c, s, h], i) => { const d = doll(kit, summer, c, { skirt: s || undefined, hair: h }); kit.box(d, ['#8a5a34', '#26304a', '#c42a38', '#5b7a4a', '#e8b23a'][i], 0.1, 0.12, 0.17, 0.17, 0.06, 0); kit.box(d, '#241f2c', 0.02, 0.04, 0.06, 0.17, 0.18, 0); return d }), spots: P2[] = [[0.26, 0.46], [0.68, 0.74], [0, 0.66], [0.76, 1], [0.44, 0.86]]
    const lines = kit.live(summer, -0.85, G, 0.48), clothes = [0, 1, 2, 3].map((i) => { const c = kit.live(lines, 0.32 + i * 0.13, 0.33, -0.02 - i * 0.02); kit.box(c, ['#f7f3e8', '#e2453a', '#7fb0c9', '#f0d27a'][i], 0.1, 0.13, 0.012, 0, -0.13, 0); return c }); for (const x of [0.25, 0.82]) kit.rod(lines, '#8a6a4c', [x, 0, -0.03], [x, 0.36, -0.03], 0.012); kit.rod(lines, '#f4f1ea', [0.25, 0.34, -0.03], [0.82, 0.34, -0.03], 0.005)
    const smoke = homes.filter(([, x, z]) => dice(z, x) > 0.5).slice(0, 4).map(([, x, z, turn, w]) => { const dx = w * 0.225, dz = -w * 0.24, s = kit.live(summer, x + dx * Math.cos(turn) + dz * Math.sin(turn), G + 0.56, z - dx * Math.sin(turn) + dz * Math.cos(turn)); for (let k = 0; k < 3; k++) kit.ball(s, '#e4e8ea', 0.045 + k * 0.02, 0.03 * k, 0.1 + k * 0.13, 0); return s })
    act('grip', summer, {
      seconds: 12,
      cues: [[0.2, () => sound.hiss({ from: 400, to: 700, dur: 2.4, vol: 0.13 })], [1, () => { sound.glide(900, 1400, { dur: 0.25, vol: 0.05 }); sound.glide(1300, 800, { dur: 0.35, vol: 0.05, delay: 0.3 }) }], [2.7, () => sound.tune('60:.5 60:.5', { bpm: 200, voice: 'brass', vol: 0.09 })], ...guests.map((_, i): Cue => [3.1 + i * 0.45, () => sound.note(64 + i * 2, { voice: 'wood', vol: 0.13, dur: 0.15 })]), [5.8, () => sound.tune('79:1 79:1 79:1 79:1', { bpm: 130, vol: 0.09 })], [6.4, () => sound.tune('67:.5 72:.5 76:.5 72:.5 79:1.5', { bpm: 200, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // The rock is empty until the boat comes. Then it is summer.
        const come = ramp(t, 0.1, 2.8), go = ramp(t, 5.6, 7.6); express.visible = t > 0 && t < 7.7; express.position.set(lerp(-2.5, 0.2, come) - 2.9 * go, 0.02 * Math.sin(t * 4), 2 + 0.25 * hop(come, 0, 1)); express.rotation.y = lerp(0.1, 0, come) + Math.PI * ramp(t, 5.5, 6.3); express.scale.setScalar(Math.max(0.01, Math.min(1, ramp(t, 0, 0.4)) * (1 - ramp(t, 7.2, 7.6))))
        guests.forEach((g, i) => { const a = 3 + i * 0.45, k = part(t, a + 0.3, a + 1.9), jump = hop(t, a, a + 0.4), [x, z] = spots[i], bx = lerp(0.2, 0.24, k), out = 1 - ramp(t, 11, 11.5); show(g, t > a ? out : 0, 1.05); g.position.set(k < 0.5 ? bx : lerp(0.22, x, (k - 0.5) * 2), lerp(0.17, G, Math.min(1, k * 4)) + 0.25 * jump + (k < 1 ? 0.04 * Math.abs(Math.sin(t * 12 + i)) : 0.07 * Math.abs(Math.sin(t * 6 + i)) * (t > 7 ? 1 : 0)), k < 0.5 ? lerp(1.55, 0.85, k * 2) : lerp(0.85, z, (k - 0.5) * 2)); g.rotation.y = k < 0.5 ? Math.PI : k < 1 ? Math.atan2(x - 0.22, z - 0.85) : 0.3 * Math.sin(t * 2 + i) })
        const f = t ? hold(t, 4.8, 5.6, 11, 11.5) : 0; pole.visible = f > 0.01; pole.scale.set(1, Math.max(0.01, f), 1); lines.visible = t > 5.5 && t < 11.5; clothes.forEach((c, i) => { show(c, pop(part(t, 5.7 + i * 0.2, 6 + i * 0.2)) * (1 - ramp(t, 11, 11.4))); c.rotation.x = 0.35 * Math.sin(t * 4 + i) })
        smoke.forEach((s, i) => { const k = hold(t, 5.4 + i * 0.3, 6 + i * 0.3, 10.6, 11.4); show(s, k); s.position.y = G + 0.56 + 0.05 * Math.sin(t * 3 + i); s.rotation.y = 0.3 * Math.sin(t * 2 + i) })
      },
      focus: 0.2, look: [0, 0.35, 0.45], photo: 7,
    })

    // ---------- the smallest fire engine ----------
    const alarm = kit.live(root, GRIP[0], G, GRIP[1]), grill = kit.live(alarm, -0.38, 0, 1.02), cart = kit.live(alarm), pullers = ['#c8372d', '#26304a'].map((c) => { const d = doll(kit, alarm, c, { hat: '#e2453a', trousers: '#26304a' }); return { d, arms: [-1, 1].map((s) => limb(kit, d, c, s)) } }), chef = doll(kit, alarm, '#7fb0c9', { hair: '#e0b04a' })
    kit.disk(grill, '#2b2a33', 0.1, 0.05, 0, 0.13, 0, 0.12, 10); for (let i = 0; i < 3; i++) kit.rod(grill, '#2b2a33', [Math.cos(i * 2.1) * 0.05, 0.13, Math.sin(i * 2.1) * 0.05], [Math.cos(i * 2.1) * 0.1, 0, Math.sin(i * 2.1) * 0.1], 0.01); for (const x of [-0.04, 0.01, 0.06]) kit.rod(grill, '#a8482e', [x, 0.19, -0.05], [x, 0.19, 0.05], 0.017)
    kit.box(cart, '#d8252c', 0.17, 0.1, 0.34, 0, 0.07, 0); kit.box(cart, '#fffaf0', 0.175, 0.02, 0.345, 0, 0.11, 0); kit.disk(cart, '#e8c14a', 0.055, 0.17, -0.085, 0.215, -0.07).rotation.z = -Q; kit.box(cart, '#8d929c', 0.11, 0.09, 0.1, 0, 0.17, 0.08); kit.ball(cart, kit.lit('#3f9aff'), 0.028, 0, 0.29, 0.08); for (const x of [-0.1, 0.1]) for (const z of [-0.1, 0.1]) { const w = kit.disk(cart, '#22202b', 0.055, 0.03, x, 0.055, z, 0.055, 12); w.rotation.z = Q; w.position.x -= 0.015 * Math.sign(x) - 0.015 } kit.rod(cart, '#22202b', [0, 0.1, 0.17], [0, 0.2, 0.4], 0.012); kit.rod(cart, '#22202b', [-0.09, 0.2, 0.4], [0.09, 0.2, 0.4], 0.012)
    const flame = kit.live(grill, 0, 0.17, 0); kit.cone(flame, kit.lit('#ff7a2e'), 0.1, 0.3, 0, 0, 0, 7); kit.cone(flame, kit.lit('#ffd24a'), 0.06, 0.2, 0.02, 0, 0.04, 6); const puffs = [0, 1, 2].map((i) => { const p = kit.live(grill); kit.ball(p, '#6b6670', 0.09 + i * 0.02); return p })
    const jet = Array.from({ length: 12 }, () => { const j = kit.live(alarm); kit.ball(j, kit.lit('#bfe6f5'), 0.032); return j }), hose = kit.live(alarm); kit.tube(hose, '#f0e2bf', [[-0.86, 0.03, 0.5], [-0.98, 0.03, 0.75], [-0.9, 0, 1.05], [-1, -0.2, 1.3], [-1.05, -0.28, 1.5]], 0.018)
    const track = new T.CatmullRomCurve3([V(-0.88, 0.02, -0.95), V(-0.81, 0.02, -0.4), V(-0.81, 0.02, 0.1), V(-0.81, 0.02, 0.45), V(-0.78, 0.02, 0.6)])
    secret('fire', alarm, {
      seconds: 11,
      cues: [[0.3, () => sound.hiss({ from: 700, to: 1500, dur: 1, vol: 0.12 })], ...[1.2, 2, 2.8, 3.6].map((s): Cue => [s, () => sound.tune('81:.5 76:.5', { bpm: 170, voice: 'brass', vol: 0.05 })]), [3.3, () => sound.glide(300, 500, { dur: 0.4, vol: 0.07 })], [5.2, () => sound.glide(60, 140, { dur: 0.8, type: 'sawtooth', vol: 0.09 })], [5.9, () => sound.hiss({ from: 1600, to: 900, dur: 2, vol: 0.2 })], [8.2, () => sound.tune('60:.5 58:.5 55:1.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [9, () => sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'glass' })]],
      play(t) {
        const burn = hold(t, 0.2, 0.9, 6.3, 7.4); show(flame, burn, 1.6); flame.scale.y *= 1 + 0.25 * Math.sin(t * 17)
        puffs.forEach((p, i) => { const k = t > 0 ? (t * 0.55 + i / 3) % 1 : i / 3; p.position.set(0.06 * Math.sin(k * 5 + i) - 0.12 * k, 0.28 + k * (0.3 + 0.8 * burn), -0.05 - 0.2 * k); p.scale.setScalar((1 - k) * (0.35 + 0.95 * burn) + 0.05) })
        // Down the alley, where nothing bigger would fit. It gets stuck once anyway.
        const k = 0.42 * ramp(t, 1, 2.9) + 0.58 * ramp(t, 3.7, 5), home = ramp(t, 9.6, 10.6), q = k * (1 - home), v = track.getPointAt(q), stuck = hold(t, 2.9, 3, 3.6, 3.7); cart.position.copy(v); cart.rotation.set(0, 0.35 * ramp(q, 0.85, 1) + 0.12 * stuck * Math.sin(t * 40), 0)
        pullers.forEach(({ d, arms }, i) => { const a = v.clone().add(V((i ? 0.15 : -0.15) * ramp(q, 0.75, 1), 0, 0.42 + (i ? 0.25 : 0) * (1 - ramp(q, 0.7, 1)))), out = t > 0 ? 1 - ramp(t, 10.5, 10.9) : 0, spray = ramp(t, 5, 5.5) * (1 - ramp(t, 9.3, 9.6)); show(d, out * ramp(t, 0.3, 0.7), 1); d.position.copy(a); d.position.lerp(i ? V(-0.5, 0, 0.66) : V(-0.7, 0, 1), spray); d.position.y += (t < 5 || t > 9.6) && !stuck ? 0.04 * Math.abs(Math.sin(t * 13 + i)) : 0; d.rotation.y = lerp(0, i ? -Q : Q, spray); d.rotation.x = 0.3 * stuck; arms.forEach((m) => (m.rotation.x = lerp(0.7, i ? -1 + 0.4 * Math.sin(t * 9) : -1.35, spray))) })
        hose.visible = t > 5.2 && t < 9.4
        jet.forEach((j, i) => { const m = (t * 2.2 + i / 12) % 1; j.visible = t > 5.9 && t < 8; j.position.set(lerp(-0.53, -0.38, m), 0.36 + 0.5 * m * (1 - m) * 2 - 0.12 * m, lerp(1, 1.02, m)); j.scale.setScalar(1 + m) })
        show(chef, t > 0 ? 1 - ramp(t, 10.5, 10.9) : 1, 1); chef.position.set(-0.08 + 0.06 * Math.sin(t * 12) * hold(t, 0.8, 1, 5.6, 6), 0.1 * Math.abs(Math.sin(t * 9)) * hold(t, 0.8, 1, 5.6, 6), 0.98); chef.rotation.y = -1.2 + 0.7 * hold(t, 8, 8.3, 10, 10.4); chef.rotation.x = 0.35 * hold(t, 8, 8.4, 9, 9.3)
      },
      idle(t) { puffs.forEach((p, i) => { const k = (t * 0.3 + i / 3) % 1; p.position.set(0.05 * Math.sin(k * 5 + i), 0.25 + k * 0.35, -0.05); p.scale.setScalar((1 - k) * 0.5 + 0.05) }) },
      focus: 0.15, look: [-0.45, 0.3, 0.55], photo: 6.6,
    })

    // ---------- the klippfisk woman ----------
    const pier = kit.live(root, -1.08, 0.17, 2.22), brons = '#6d6a55', dark = '#57543f'
    const wife = (coat: string, skirt: string, skin: string, scarf: string, fish: string) => { const g = doll(kit, pier, coat, { skirt, skin, scarf }); kit.lathe(g, skirt, [[0.16, 0], [0.17, 0.01], [0.1, 0.2], [0.07, 0.26], [0, 0.27]], 0, 0.01, 0, 12); const l = kit.live(g, -0.085, 0.325, 0), rr = kit.live(g, 0.085, 0.325, 0); kit.rod(l, coat, [0, 0, 0], [-0.05, -0.15, 0], 0.03); kit.rod(rr, coat, [0, 0, 0], [0.09, -0.08, 0], 0.03); kit.rod(rr, coat, [0.09, -0.08, 0], [0.02, -0.14, 0.04], 0.028); const f = kit.live(l, -0.05, -0.16, 0); kit.ball(f, skin, 0.03); kit.cut(f, fish, [[-0.018, 0], [0.018, 0], [0.09, -0.2], [0, -0.26], [-0.09, -0.2]], 0.02, 0, 0, 0.02); return { g, l, rr, f } }
    kit.box(pier, '#8f8b84', 0.4, 0.14, 0.4)
    const cast1 = wife(brons, brons, dark, dark, brons), alive = wife('#8c3a34', '#5b6f86', '#f0c09a', '#f4f1ea', '#fff0cc'); for (const w of [cast1, alive]) { w.g.position.y = 0.14; w.g.scale.setScalar(1.4); w.g.rotation.y = 0.35 }
    const rich = doll(kit, pier, '#1f1d28', { hat: '#17161d', tall: true, trousers: '#17161d', hair: '#8b8794' }), gold = kit.live(rich); kit.ball(rich, '#f4f1ea', 0.075, 0, 0.27, 0.06, 0.09, 0.05); kit.ball(gold, '#e2b04a', 0.02, 0.03, 0.24, 0.112)
    const sisters = [['#33638c', '#e9b23b'], ['#5b7a4a', '#c8372d'], ['#a8442f', '#f4f1ea'], ['#6d5a86', '#f0d27a']].map(([c, s]) => doll(kit, pier, c, { skirt: '#4a4658', scarf: s })), fishes = Array.from({ length: 5 }, () => { const f = kit.live(pier); kit.cut(f, '#fff0cc', [[0, -0.12], [0.1, 0.05], [0.06, 0.13], [-0.06, 0.13], [-0.1, 0.05]], 0.03).rotation.x = -Q; return f })
    secret('woman', pier, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('55:.5 60:.5 64:1', { bpm: 170, voice: 'wood', vol: 0.15 })], ...sisters.map((_, i): Cue => [1.6 + i * 0.2, () => sound.note(67 + i * 2, { voice: 'wood', vol: 0.13, dur: 0.15 })]), [4.6, () => sound.tune('60:.5 64:.5 67:1', { bpm: 210, voice: 'brass', vol: 0.07 })], [6.1, () => { sound.note(40, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 900, to: 400, dur: 0.15, vol: 0.25 }) }], [6.75, () => splash(pier.localToWorld(V(0.15, -0.1, -0.95)), 44)], [7.4, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'glass' })]],
      play(t) {
        const awake = t > 0.4 && t < 9.7, { g, l, rr, f } = alive; cast1.g.visible = !awake; g.visible = awake
        const step = ramp(t, 3.4, 3.9) * (1 - ramp(t, 7.4, 8)), slap = hold(t, 5.75, 6.1, 6.25, 6.7), wind = hold(t, 5.3, 5.7, 5.8, 6); g.position.set(0.42 * step, 0.14 * (1 - step) + 0.15 * hop(step, 0, 1), 0.14 * step); g.rotation.y = 0.35 + 0.5 * hold(t, 0.6, 1, 2.8, 3.2) - 2.1 * hold(t, 4.8, 5.3, 6.6, 7) ; g.rotation.x = -0.18 * hold(t, 0.6, 1, 1.3, 1.6); l.rotation.x = -2.2 * slap + 0.9 * wind - 2.3 * hold(t, 7.8, 8.1, 9.2, 9.5); f.rotation.x = 0.9 * slap + 0.2 * Math.sin(t * 6); rr.rotation.x = -0.25 * Math.sin(t * 4) * hold(t, 1, 1.2, 4, 4.4)
        sisters.forEach((s, i) => { const k = hold(t, 1.5 + i * 0.2, 1.9 + i * 0.2, 9.2, 9.7); show(s, k, 1.15); s.position.set(-0.42 + i * 0.26, 0.1 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 7, 7.2, 9, 9.2), 0.6); s.rotation.y = t > 4.6 && t < 7 ? Math.PI * 0.9 : (i < 3 ? 0.9 : -0.9) + 0.5 * Math.sin(t * 5 + i) })
        fishes.forEach((a, i) => { const s = 2.2 + i * 0.35, k = part(t, s, s + 1.6); a.visible = t > s && t < 9.4; a.position.set(lerp(-0.42, 0.6, k), 0.3 * (1 - ramp(k, 0.9, 1)) + 0.02 + (k >= 1 ? i * 0.034 : 0.12 * Math.abs(Math.sin(k * 9.4))), lerp(0.8, 0.74, k)); a.scale.setScalar(Math.max(0.01, 1 - ramp(t, 9.1, 9.4))) })
        // While she is away, somebody else tries the pedestal. He made the money, after all.
        const climb = ramp(t, 4, 4.7), fly = part(t, 6.1, 6.75); show(rich, t > 3.6 && t < 6.75 ? ramp(t, 3.6, 3.9) : 0, 1.3); rich.position.set(lerp(-0.42, 0, climb) + 0.15 * fly, 0.14 * climb + 0.3 * hop(climb, 0, 1) + 1.3 * fly * (1 - fly) - 0.35 * fly, -0.05 - 0.9 * fly); rich.rotation.y = 0.9 - 0.4 * climb; rich.rotation.x = -4 * fly; gold.position.y = 0
      },
      focus: 0.14, look: [0.1, 0.4, 0.2], photo: 6.12,
    })

    // ---------- fishan ----------
    const FX = -1.06, FZ = 3.86, chips = kit.live(root, FX, 0.165, FZ), bike = kit.live(chips), moe = doll(kit, chips, '#c8d6dc', { skirt: '#3f6f9a', hair: '#b5532e' }), ladle = limb(kit, moe, '#c8d6dc', 1), jar = limb(kit, moe, '#c8d6dc', -1)
    for (const x of [-0.26, 0.26]) { kit.ring(bike, '#22202b', 0.11, 0.014, x, 0.13, 0); kit.rod(bike, '#8d929c', [x, 0.13, -0.02], [x, 0.13, 0.02], 0.02) } for (const [a, b] of [[[-0.26, 0.13, 0], [-0.05, 0.13, 0]], [[-0.05, 0.13, 0], [-0.12, 0.34, 0]], [[-0.26, 0.13, 0], [-0.11, 0.3, 0]], [[-0.05, 0.13, 0], [0.18, 0.33, 0]], [[-0.11, 0.3, 0], [0.18, 0.33, 0]], [[0.26, 0.13, 0], [0.17, 0.4, 0]]] as [[number, number, number], [number, number, number]][]) kit.rod(bike, '#2f6fae', a, b, 0.015)
    kit.rod(bike, '#22202b', [0.17, 0.4, -0.09], [0.17, 0.4, 0.09], 0.013); kit.box(bike, '#6b4a35', 0.11, 0.03, 0.07, -0.13, 0.34, 0); kit.box(bike, '#2f6fae', 0.36, 0.05, 0.3, -0.36, 0.3, 0); kit.box(bike, '#f7f3e8', 0.34, 0.05, 0.28, -0.36, 0.35, 0); kit.disk(bike, '#3b3f4a', 0.09, 0.09, -0.4, 0.39, 0, 0.1, 12); kit.disk(bike, '#e6c14f', 0.085, 0.01, -0.4, 0.475, 0); kit.sign(bike, 'FISHAN', 0.13, -0.36, 0.36, 0.155, { bg: '#fffaf0', ink: '#2f6fae', font: '800 92px system-ui, sans-serif' })
    kit.disk(jar, '#d8b36a', 0.028, 0.09, -0.02, -0.25, 0.02); kit.rod(ladle, '#8d929c', [0.02, -0.17, 0], [0.02, -0.33, 0.06], 0.01); kit.ball(ladle, '#8d929c', 0.035, 0.02, -0.34, 0.07, 0.02)
    const van = kit.group(root, FX - 0.14, 0.165, FZ - 0.63); kit.box(van, '#5fa3d0', 0.62, 0.36, 0.32, 0, 0.08, 0); kit.box(van, '#f7f3e8', 0.63, 0.08, 0.33, 0, 0.2, 0); kit.box(van, kit.window, 0.3, 0.12, 0.33, 0.05, 0.25, 0); kit.box(van, '#f7f3e8', 0.66, 0.03, 0.36, 0, 0.44, 0); for (const x of [-0.12, 0.12]) { const w = kit.disk(van, '#22202b', 0.07, 0.34, x, 0.07, -0.17, 0.07, 12); w.rotation.x = Q } // the blue caravan that came next
    const eaters = [['#c8402f', '#26304a'], ['#6fa58c', ''], ['#e9b23b', '#5b6b4f']].map(([c, h], i) => { const d = doll(kit, chips, c, h ? { hat: h } : { skirt: c, hair: '#e0b04a' }), a = limb(kit, d, c, -1), cone = kit.live(a, -0.02, -0.21, 0.02); kit.cone(cone, '#f4efe2', 0.05, 0.14, 0, -0.07, 0, 8).rotation.x = Math.PI; cone.children[0].position.y = 0.07; for (let k = 0; k < 5; k++) kit.rod(cone, k % 2 ? '#f2c14a' : '#e6a93a', [0.02 * Math.cos(k * 1.3), 0.04, 0.02 * Math.sin(k * 1.3)], [0.05 * Math.cos(k * 1.3), 0.13, 0.05 * Math.sin(k * 1.3)], 0.01); cone.rotation.x = Q; return { d, a, cone, i } })
    const fried = [0, 1, 2].map(() => { const f = kit.live(chips); kit.ball(f, '#d99a35', 0.09, 0, 0, 0, 0.035, 0.045); kit.cone(f, '#d99a35', 0.05, 0.06, -0.11, -0.03, 0, 4); return f }), thief = kit.gull(chips, 0, 0, 0, 1.5), loot = kit.live(thief, 0.2, -0.02, 0); kit.ball(loot, '#d99a35', 0.05, 0, 0, 0, 0.022, 0.03)
    const spot: P2[] = [[0, 0.44], [0.34, 0.45], [0.62, 0.06]]
    secret('fishan', chips, {
      seconds: 10,
      cues: [[0.3, () => sound.hiss({ from: 3000, to: 4200, dur: 2, vol: 0.09 })], [0.6, () => sound.tune('76:.5 72:.5', { bpm: 220, voice: 'glass' })], ...[1.6, 2.6, 3.6].flatMap((s, i): Cue[] => [[s, () => sound.glide(300, 700, { dur: 0.35, vol: 0.07 })], [s + 0.7, () => sound.note(67 + i * 4, { voice: 'wood', vol: 0.15, dur: 0.2 })]]), [5.2, () => { sound.glide(900, 1500, { dur: 0.2, vol: 0.06 }); sound.glide(1400, 800, { dur: 0.3, vol: 0.06, delay: 0.25 }) }], [6.1, () => sound.glide(500, 1200, { dur: 0.25, vol: 0.08 })], [7.4, () => sound.tune('60:.5 58:.5 57:1', { bpm: 220, voice: 'brass', vol: 0.06 })], [8.3, () => sound.tune('72:.5 72:.5 79:1', { bpm: 230, voice: 'wood', vol: 0.12 })]],
      play(t, dt) {
        moe.scale.setScalar(1.2); moe.position.set(-0.42, 0, -0.28); moe.rotation.y = 0.35 + 0.15 * Math.sin(t * 3) * (t > 0 && t < 9.5 ? 1 : 0); const flip = [1.6, 2.6, 3.6].reduce((s, a) => s + hop(t, a - 0.2, a + 0.3), 0); ladle.rotation.x = -0.9 - 0.9 * flip; jar.rotation.x = -0.9 - 0.7 * hold(t, 4.3, 4.6, 5.2, 5.5); jar.rotation.z = 0.5 * Math.sin(t * 20) * hold(t, 4.5, 4.6, 5.1, 5.2)
        if (dt && t > 0.3 && t < 4 && Math.random() < 0.25) sparks.burst(chips.localToWorld(V(-0.4, 0.55, 0)), { n: 1, colors: ['#ffffff', '#fff0c8'], up: 0.7, speed: 0.2, gravity: -0.2, size: 0.07, life: 0.8 })
        eaters.forEach(({ d, a, cone, i }) => { const k = hold(t, 0.6 + i * 0.25, 1 + i * 0.25, 9.2, 9.7), got = t > 2.3 + i, full = hold(t, 2.3 + i, 2.5 + i, 9, 9.3), robbed = i === 2 ? hold(t, 6.1, 6.2, 8.2, 8.5) : 0; show(d, k, 1.12); const [x, z] = spot[i]; d.position.set(x + 0.08 * robbed * Math.sin(t * 5), 0.08 * Math.abs(Math.sin(t * 7 + i)) * (got ? 1 : 0) + 0.12 * robbed * Math.abs(Math.sin(t * 11)), z); d.rotation.y = got ? 0.1 + 0.3 * Math.sin(t * 2 + i) : -1.2; a.rotation.x = -1.3 * Math.max(0.5, full) - 0.4 * Math.max(0, Math.sin(t * 5 + i)) * full * (1 - robbed) - 1.2 * robbed; cone.visible = got })
        fried.forEach((f, i) => { const s = 1.6 + i, k = part(t, s, s + 0.7), [x, z] = spot[i]; f.visible = k > 0 && (i < 2 ? k < 1 : t < 6.1); f.position.set(lerp(-0.4, x - 0.1, k), lerp(0.5, 0.42, k) + 2 * k * (1 - k), lerp(0, z + 0.14, k)); f.rotation.z = k * 8; f.scale.setScalar(k >= 1 ? 0.7 : 1) })
        const inn = part(t, 5, 6.1), out = part(t, 6.1, 7.8); thief.visible = t > 5 && t < 7.8; thief.position.set(out ? lerp(0.66, -1.8, out) : lerp(2.4, 0.66, inn), out ? 0.86 + 1.6 * out : 0.86 + 1.5 * (1 - inn) ** 2, out ? lerp(0.16, -0.6, out) : lerp(-0.9, 0.16, inn)); thief.rotation.y = out ? Math.PI : Math.PI + 0.5; thief.flap(t * 14); loot.visible = out > 0
      },
      focus: 0.14, look: [0.05, 0.4, 0.05], photo: 2.9,
    })

    // ---------- the paintbox ----------
    const row = kit.live(root, PAINT[0], 1.0, PAINT[1]), colors = ['#c8402f', '#e8b23a', '#3f86a8', '#e58a5a', '#4f8a6b', '#f0d27a'], base = (i: number) => up(PAINT[0] - 1.7 + i * 0.62, PAINT[1] + 0.05) - 1.02
    const lots = colors.map((c, i) => [c, i % 2 ? '#b5b6b3' : '#a4a6a6'].map((k) => { const g = kit.live(row, -1.7 + i * 0.62, base(i), 0); kit.house(g, k, 0, 0, { w: 0.46, d: 0.52, h: 0.5, floors: 2, roof: k === c ? ['#8f4a38', '#4d4a52'][i % 2] : '#77787c', pitch: 0.5 }); return g }))
    const lane = 0.52, floor = (x: number) => up(PAINT[0] + x, PAINT[1] + lane) - 0.97, painter = doll(kit, row, '#f7f8f8', { hat: '#f7f8f8', trousers: '#f7f8f8' }), brush = limb(kit, painter, '#f7f8f8', 1), tip = kit.live(brush, 0.02, -0.4, 0), wet = colors.map((c) => { const b = kit.live(tip); kit.box(b, c, 0.12, 0.09, 0.05); return b }); kit.rod(brush, '#c99a5c', [0.02, -0.15, 0], [0.02, -0.36, 0], 0.013)
    const buckets = colors.map((c, i) => { const b = kit.live(row, 2.0 + (i % 3) * 0.17, 0, 0.2 + Math.floor(i / 3) * 0.18); b.position.y = floor(2.1) + 0.0; kit.disk(b, '#c9ced2', 0.065, 0.11, 0, 0, 0, 0.075, 12); kit.disk(b, c, 0.066, 0.012, 0, 0.105, 0); return b }), grump = doll(kit, row, '#8b8f94', { hat: '#6b6f74', trousers: '#5f6368', hair: '#c4c7ca' }), fresh = doll(kit, row, '#d99a9a', { hat: '#8a5aa0', trousers: '#3f86a8', hair: '#e8e4dc' })
    secret('paint', row, {
      seconds: 11,
      cues: [[0.3, () => sound.glide(500, 180, { dur: 0.9, vol: 0.07 })], ...colors.map((c, i): Cue => [1.9 + i * 1.05, () => { sound.hiss({ from: 700, to: 1800, dur: 0.35, vol: 0.13 }); sound.note([60, 64, 67, 72, 76, 79][i], { vol: 0.13 }); sparks.burst(row.localToWorld(V(-1.7 + i * 0.62, 0.5, 0.35)), { n: 16, colors: [c, '#ffffff'], up: 1.2, speed: 0.8 }) }]), [8.6, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.07 })]],
      play(t) {
        lots.forEach(([bright, grey], i) => { const s = 1.9 + i * 1.05, done = t >= s; const dull = t > 0.5 && !done; bright.visible = !dull; grey.visible = dull; const k = done && t > 0 ? 1 + 0.12 * boing(t, s, 16, 5) : 1; bright.scale.set(1, k, 1); grey.scale.setScalar(1) })
        const here = hold(t, 0.8, 1.2, 9.9, 10.4), leg2 = Math.max(0, (t - 1.45) / 1.05), i = Math.min(5, Math.floor(leg2)), x = -1.7 + (i + (i < 5 ? ramp(leg2 % 1, 0.62, 1) : 0)) * 0.62 + 0.1; show(painter, here, 1.15); painter.position.set(x, floor(x) + 0.05 * Math.abs(Math.sin(t * 9)), lane); painter.rotation.y = t > 8.2 ? 0 : Math.PI; brush.rotation.x = -1.9 + 0.7 * Math.sin(t * 12) * (t < 8 ? 1 : 0); wet.forEach((b, j) => (b.visible = j === i))
        buckets.forEach((b, j) => (b.position.y = floor(2.1) + 0.12 * hop(t, 1.9 + j * 1.05, 2.3 + j * 1.05)))
        // Even the neighbour in grey is not safe.
        const out = 1 - ramp(t, 10, 10.5), gx = lerp(-2.05, 1.0, ramp(t, 6.2, 8.4)); show(grump, t > 6 && t < 8.75 ? ramp(t, 6.1, 6.4) : 0, 1.15); grump.position.set(gx, floor(gx) + 0.02, lane + 0.24); grump.rotation.y = 1.4; show(fresh, t >= 8.75 ? out : 0, 1.15); fresh.position.set(gx, floor(gx) + 0.15 * Math.abs(Math.sin(t * 8)), lane + 0.24); fresh.rotation.y = 0.2 + 0.4 * Math.sin(t * 4)
      },
      focus: 0.18, look: [0.1, 0.4, 0.3], walk: [[0, 0, 50]], photo: 5.6,
    })

    // ---------- N, not S ----------
    const LX = -2.5, LZ = 0.95, post = kit.live(root, LX, up(LX, LZ) + 0.01, LZ), postie = doll(kit, post, '#c8372d', { hat: '#26304a', trousers: '#26304a' }), pen = limb(kit, postie, '#c8372d', 1), letter = kit.live(post)
    kit.area(root, '#c4bdae', [[LX - 0.62, LZ - 0.5], [LX + 0.62, LZ - 0.5], [LX + 0.62, LZ + 0.5], [LX - 0.62, LZ + 0.5]], { y: up(LX, LZ) - 0.06, h: 0.07 })
    kit.rod(post, '#3b3f4a', [-0.32, 0, -0.1], [-0.32, 0.3, -0.1], 0.025); kit.box(post, '#d8252c', 0.24, 0.3, 0.16, -0.32, 0.3, -0.1); kit.ball(post, '#d8252c', 0.12, -0.32, 0.6, -0.1, 0.04, 0.08); kit.box(post, '#2b2024', 0.16, 0.02, 0.02, -0.32, 0.52, -0.015); kit.box(post, '#e8c14a', 0.1, 0.07, 0.015, -0.32, 0.4, -0.015); kit.box(postie, '#8a5a34', 0.09, 0.14, 0.18, -0.13, 0.16, 0); kit.rod(pen, '#26304a', [0.02, -0.17, 0.02], [0.02, -0.17, 0.16], 0.013)
    const paper = (text: string, w: number) => { const g = kit.live(letter); kit.box(g, '#fffaf0', w, 0.36, 0.02, 0, -0.18, 0); const s = kit.sign(g, text, 0.2, -0.1, -0.04, 0.014, { bg: '#fffaf0', ink: '#2b2a4a', font: 'italic 700 92px Georgia, serif' }); s.scale.x = 0.82; kit.box(g, '#d9503f', 0.09, 0.11, 0.012, w / 2 - 0.07, 0.05, 0.01); return g }; paper('Kristians…nd', 0.98); const stamps = [['S', '#e58a2a'], ['N', '#2f6fae']].map(([c, ink]) => { const g = kit.live(letter, 0.36, -0.06, 0.03); kit.sign(g, c, 0.2, 0, 0, 0, { bg: '#fffaf0', ink, font: '900 120px system-ui, sans-serif' }); return g }), shades = kit.live(letter, -0.1, 0.08, 0.05); for (const s of [-1, 1]) kit.box(shades, '#17161d', 0.13, 0.08, 0.02, s * 0.09, 0, 0); kit.rod(shades, '#17161d', [-0.2, 0.03, 0], [0.2, 0.03, 0], 0.012)
    const letterWings = [-1, 1].map((s) => { const w = kit.live(letter, s * 0.49, 0.02, 0); kit.cut(w, '#ffffff', [[0, -0.06], [s * 0.3, 0.02], [s * 0.34, 0.14], [0, 0.08]], 0.012); return w }); 
    secret('letter', post, {
      seconds: 11,
      cues: [[0.4, () => sound.tune('67:.5 71:.5 74:1', { bpm: 210, voice: 'wood', vol: 0.13 })], [1.9, () => sound.glide(300, 900, { dur: 0.9, vol: 0.08 })], [4.2, () => { sound.glide(900, 300, { dur: 0.9, vol: 0.08 }) }], [5.2, () => sound.tune('64:.5 63:.5 62:1', { bpm: 200, voice: 'brass', vol: 0.07 })], ...[6.3, 6.6, 6.9].map((s): Cue => [s, () => sound.hiss({ from: 3000, to: 1800, dur: 0.15, vol: 0.1 })]), [7.3, () => { sound.note(48, { voice: 'wood', vol: 0.25 }); sound.tune('72:.5 79:1', { bpm: 230, voice: 'glass' }) }], [8.9, () => sound.glide(400, 1100, { dur: 0.8, vol: 0.08 })]],
      play(t) {
        // Off it goes to the south, and comes back with a suntan.
        const away = ramp(t, 1.8, 3.1), back = ramp(t, 4.1, 5.1), last = ramp(t, 8.8, 10.1), up1 = ramp(t, 0.3, 1), far = away - back
        letter.visible = t > 0.2 && t < 10.2; letter.position.set(0.22 + 0.7 * far - 0.55 * last, lerp(0.35, 0.86, up1) + 1.1 * far + 0.12 * Math.sin(t * 2.4) * up1 - 0.36 * last + 0.7 * hop(last, 0, 1), 0.12 + 2.8 * far - 0.15 * last); letter.rotation.y = 0.25 * Math.sin(t * 1.6); letter.scale.setScalar(Math.max(0.01, pop(part(t, 0.2, 0.7)) * 1.0 * (1 - 0.88 * ramp(t, 9.4, 10.1)) * (1 - 0.35 * far)))
        stamps[0].visible = t > 1.3 && t < 6.6; stamps[1].visible = t > 7.2; const hit = 1 + 1.6 * (1 - part(t, 7.2, 7.4)); stamps[1].scale.setScalar(t > 7.2 ? hit : 1); shades.visible = t > 3.5 && t < 6.2
        letterWings.forEach((w, i) => { w.visible = (t > 1.6 && t < 5.2) || (t > 8.5 && t < 9.8); w.rotation.y = (i ? 1 : -1) * 0.8 * Math.sin(t * 17) })
        postie.scale.setScalar(1.2); postie.position.set(0.02, 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 7.5, 7.7, 8.8, 9), -0.05); postie.rotation.y = 0.35 * hold(t, 2, 2.4, 4.5, 5) ; postie.rotation.x = 0.2 * hold(t, 5.1, 5.4, 5.9, 6.2); pen.rotation.x = -2.2 * hold(t, 6, 6.3, 7.4, 7.8) + 0.3 * Math.sin(t * 20) * hold(t, 6.2, 6.3, 7, 7.2) - 2.5 * hold(t, 1.9, 2.1, 2.9, 3.3) - (t ? 0 : 0)
      },
      focus: 0.15, look: [0.2, 0.62, 0.15], walk: [[0, 0, 27]], photo: 7.8,
    })

    // ---------- the ropewalk ----------
    const LONG = 3.7, walk = kit.live(root, ROPE[0], up(ROPE[0], ROPE[1]), ROPE[1]), lid = kit.live(walk), inside = kit.live(walk)
    kit.box(walk, '#8f8b84', LONG + 0.06, 0.2, 0.5, 0, -0.17, 0); kit.box(walk, '#b0876a', LONG, 0.02, 0.44, 0, 0.03, 0); kit.box(walk, '#b5452f', LONG, 0.26, 0.03, 0, 0.03, -0.21); kit.box(walk, '#b5452f', LONG, 0.13, 0.03, 0, 0.03, 0.21); for (const s of [-1, 1]) kit.box(walk, '#b5452f', 0.03, 0.26, 0.44, s * LONG / 2, 0.03, 0); kit.box(lid, '#b5452f', LONG, 0.13, 0.03, 0, 0.16, 0.21); for (let i = 0; i < 17; i++) kit.box(lid, kit.window, 0.1, 0.08, 0.04, -LONG / 2 + 0.14 + i * 0.214, 0.18, 0.212)
    const ridge = kit.cut(lid, '#b5452f', [[-0.22, 0], [0.22, 0], [0, 0.15]], LONG, 0, 0.29, 0); ridge.rotation.y = Q; for (const s of [-1, 1]) { const r = kit.box(lid, '#5f636b', LONG + 0.1, 0.03, 0.31, 0, 0.36, s * 0.12); r.rotation.x = s * 0.6 }
    const wheel = kit.live(inside, -LONG / 2 + 0.2, 0.22, 0); for (const c of [0.13, 0.05]) { const w = kit.ring(wheel, '#8a5a34', c, 0.018); w.rotation.y = Q } for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; kit.rod(wheel, '#8a5a34', [0, Math.cos(a) * 0.13, Math.sin(a) * 0.13], [0, -Math.cos(a) * 0.13, -Math.sin(a) * 0.13], 0.01) }
    const strands = [-1, 0, 1].map((k) => { const s = kit.live(inside, -LONG / 2 + 0.24, 0.24, k * 0.07); kit.box(s, ['#d9b877', '#e8cf98', '#c9a35e'][k + 1], 1, 0.02, 0.02, 0.5, 0, 0); return s }), thick = kit.live(walk, -LONG / 2 + 0.24, 0.24, 0); kit.box(thick, '#d9b877', 1, 0.055, 0.055, 0.5, -0.027, 0); const turns = Array.from({ length: 26 }, () => { const g = kit.live(walk); kit.box(g, '#a57f42', 0.022, 0.062, 0.062, 0, -0.031, 0).rotation.z = 0.5; return g })
    const spinner = kit.person(inside, 0, 0, 0, { coat: '#5b7a4a', trousers: '#5a4a3c', hair: '#8c5a34', size: 0.92 }), crank = doll(kit, inside, '#3f6f8a', { hat: '#8a6a3c' }), belly = kit.live(spinner.g, 0, 0.23, 0); kit.ball(belly, '#e8cf98', 0.135, 0, 0, 0, 0.055); const boy = doll(kit, walk, '#e9b23b', { hair: '#e0b04a' }), tail = kit.live(walk); kit.tube(tail, '#d9b877', [[0, 0, 0], [0.18, 0, 0.02], [0.32, -0.12, 0.06], [0.4, -0.17, 0.2], [0.3, -0.17, 0.3], [0.2, -0.17, 0.22]], 0.028)
    secret('rope', walk, {
      seconds: 12,
      cues: [[0.3, () => sound.glide(200, 420, { dur: 0.7, vol: 0.07, type: 'triangle' })], ...Array.from({ length: 12 }, (_, i): Cue => [1.4 + i * 0.36, () => sound.note(50 + (i % 3) * 3, { voice: 'wood', vol: 0.11, dur: 0.1 })]), [5.9, () => { sound.note(41, { voice: 'wood', vol: 0.28 }); sound.glide(700, 400, { dur: 0.25, vol: 0.08 }) }], [6.6, () => sound.glide(120, 420, { dur: 1.6, vol: 0.07, type: 'triangle' })], [8.6, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      play(t) {
        const open = hold(t, 0.2, 1, 10.8, 11.6); lid.position.set(0, 0.55 * open, -0.62 * open); lid.rotation.x = -0.35 * open; inside.visible = t > 0.15 && t < 11.6; inside.position.y = -0.34 * (1 - hold(t, 0.35, 0.85, 10.9, 11.3)) // under the floor until the roof is off
        // He spins as he goes, and cannot see where that is.
        const k = ramp(t, 1.3, 5.9), end = LONG - 0.62, x = -LONG / 2 + 0.24 + 0.2 + (end - 0.05) * k, bump = hold(t, 5.9, 6, 6.6, 7); wheel.rotation.x = t * 9 * (t < 8 && t > 1 ? 1 : 0); spinner.g.position.set(x + 0.04 * bump, 0.05, 0); spinner.g.rotation.set(0, -Q, 0); spinner.g.rotation.z = -0.25 * bump; spinner.walk(-t * 10, t > 1.3 && t < 5.9 ? 0.7 : 0); spinner.armL.rotation.x = spinner.armR.rotation.x = -1.2 + 0.2 * Math.sin(t * 14); spinner.head.rotation.y = 1.1 * hold(t, 6, 6.2, 7.6, 8)
        crank.position.set(-LONG / 2 + 0.12, 0.05, 0.12); crank.rotation.y = Q; crank.scale.setScalar(0.85); belly.scale.setScalar(1 - 0.6 * k)
        const long = x - 0.12 - (-LONG / 2 + 0.24), twist = ramp(t, 6.6, 8.2); strands.forEach((s, i) => { s.visible = twist < 1; s.scale.set(Math.max(0.01, long), 1, 1); s.position.z = (i - 1) * 0.07 * (1 - twist) })
        const full = long + 0.42 * ramp(t, 8.2, 8.7); thick.visible = t > 6.6 && t < 10.9; thick.scale.set(Math.max(0.01, long * twist + (full - long)), 1, 1); turns.forEach((g, i) => { const u = (i + 0.5) / 26; g.visible = thick.visible && u < twist; g.position.set(-LONG / 2 + 0.24 + u * long, 0.24, 0); g.rotation.x = t * 8 * (twist < 1 ? 1 : 0) })
        // It turns out longer than the house.
        tail.visible = t > 8.6 && t < 10.9; tail.position.set(-LONG / 2 + 0.24 + full - 0.02, 0.21, 0); show(boy, hold(t, 8.3, 8.6, 10.5, 10.9), 0.95); boy.position.set(LONG / 2 + 0.42, -0.02 + 0.14 * Math.abs(Math.sin(t * 8)), 0.34); boy.rotation.y = -0.4
      },
      focus: 0.17, look: spinner.g, walk: [[0, 0, 40]], photo: 9.2,
    })

    // ---------- the telegraph on the hill ----------
    const TX = VARDE[0] + 0.95, TZ = VARDE[1] + 0.3, mast = kit.live(root, TX, up(TX, TZ), TZ), flaps = M.telegraph(kit, mast), reader = doll(kit, mast, '#c8372d', { hat: '#1d1b26', tall: true, trousers: '#f4f1ea' }), scope = limb(kit, reader, '#c8372d', 1, 0.12), clerk = doll(kit, mast, '#33638c', { hat: '#1d1b26', trousers: '#f4f1ea' }), pull = limb(kit, clerk, '#33638c', -1), bird = kit.gull(mast, 0, 0, 0, 1.1)
    kit.rod(scope, '#e2b04a', [-0.05, -0.1, -0.04], [-0.05, -0.36, 0.0], 0.022); reader.scale.setScalar(1.1); clerk.scale.setScalar(1.1); const news = kit.live(mast, 0.48, 2.1, 0.2); kit.sign(news, 'ONLY A FISHING BOAT', 0.2, 0, 0, 0, { bg: '#fff6df', ink: '#33251d' })
    const codes = [[0, 0, 0, 0, 0, 0], [1, -1, 0, 1, -1, 0], [-1, -1, 1, 1, 0, 0], [0, 1, -1, 0, 1, 1], [1, 1, 1, -1, -1, -1], [-1, 0, 1, 0, -1, 1], [0, 0, 0, 0, 0, 0]], beat = (t: number) => Math.min(6, Math.max(0, (t - 1.2) / 0.95))
    secret('telegraph', mast, {
      seconds: 10.5,
      cues: [[0.4, () => sound.tune('60:.5 64:.5', { bpm: 220, voice: 'wood', vol: 0.13 })], ...[1, 2, 3, 4, 5, 6].map((i): Cue => [1.2 + (i - 0.5) * 0.95, () => { sound.note(52 + i * 2, { voice: 'wood', vol: 0.2, dur: 0.08 }); sound.note(47 + i, { voice: 'wood', vol: 0.18, dur: 0.08, delay: 0.09 }) }]), [1.9, () => sound.glide(900, 1500, { dur: 0.25, vol: 0.06 })], [7.6, () => sound.tune('67:.5 72:.5 76:1', { bpm: 230, voice: 'glass' })]],
      play(t) {
        const b = beat(t), i = Math.floor(b), k = ramp(b - i, 0.3, 0.7), a = codes[i], n = codes[Math.min(6, i + 1)]
        flaps.forEach(({ f, s }, j) => { f.rotation.z = s * lerp(a[j], n[j], k) * 1.35; f.position.z = 0.02 + (s > 0 ? 0.04 : 0) })
        // Someone had found a very good place to sit.
        const off = part(t, 1.6, 4.2); bird.visible = off < 1; bird.position.set(-0.24 - 2.2 * off, 1.53 + 1.4 * off - 0.0, 0.02 + 0.8 * off); bird.rotation.y = Math.PI; bird.flap(off > 0 ? t * 14 : 0); if (t > 9.4) { const z = part(t, 9.4, 10.2); bird.visible = true; bird.position.set(-0.24 + 1.6 * (1 - z), 1.53 + 0.9 * (1 - z), 0.02); bird.flap(z < 1 ? t * 14 : 0) }
        reader.position.set(0.42, 0, 0.32); reader.rotation.y = lerp(0.6, 2.2, hold(t, 0.3, 0.8, 6.8, 7.3)); scope.rotation.x = -1.55 * hold(t, 0.4, 0.9, 6.8, 7.2); clerk.position.set(-0.3, 0, 0.24); clerk.rotation.y = 0.8; pull.rotation.x = -2.2 * hold(t, 1, 1.3, 7, 7.3) + 0.6 * Math.sin(b * TAU) * hold(t, 1, 1.3, 7, 7.3)
        show(news, pop(part(t, 7.5, 7.9)) * (1 - ramp(t, 9.6, 10.1)))
      },
      idle(t) { flaps.forEach(({ f, s }, j) => (f.rotation.z = s * 0.06 * Math.sin(t * 1.5 + j))); bird.rotation.y = Math.PI + 0.3 * Math.sin(t * 0.7) },
      focus: 0.2, look: [0, 1.15, 0.1], photo: 8.3,
    })

    // ---------- Tahiti ----------
    const beach2 = kit.live(root, 2.02, Math.max(0.17, up(2.02, 7.3)), 7.3), hula = [['#e58a2a', '#6d4630'], ['#3f86a8', '#e0b04a'], ['#c8402f', '#2b2024']].map(([c, h], i) => { const d = doll(kit, beach2, c, { hair: h, trousers: '#33415c' }), arms = [-1, 1].map((s) => limb(kit, d, c, s)); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; kit.ball(d, ['#ff8fb0', '#ffe07a', '#ffffff'][k % 3], 0.024, Math.cos(a) * 0.095, 0.335 - 0.03 * Math.sin(a), 0.02 + Math.sin(a) * 0.08) } const grass = kit.live(d); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; kit.rod(grass, k % 2 ? '#8fb04a' : '#b9c95a', [Math.cos(a) * 0.09, 0.21, Math.sin(a) * 0.09], [Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15], 0.012) } return { d, arms, grass, i } })
    const tub = kit.live(beach2, -0.32, 0, -0.4), palm = kit.live(tub, 0, 0.2, 0), crownP = kit.live(palm, 0.1, 0.95, 0); kit.disk(tub, '#8a5a34', 0.13, 0.22, 0, 0, 0, 0.15, 12); kit.disk(tub, '#8d929c', 0.147, 0.02, 0, 0.13, 0); kit.tube(palm, '#a07a4c', [[0, 0, 0], [0.02, 0.35, 0], [0.05, 0.65, 0], [0.1, 0.95, 0]], 0.035); for (let i = 0; i < 7; i++) { const l = kit.group(crownP); l.rotation.y = (i / 7) * TAU; const a = kit.ball(l, i % 2 ? '#4f9a4a' : '#62ad55', 0.2, 0.17, 0.02, 0, 0.018, 0.055); a.rotation.z = -0.35 } for (const a of [0, 2, 4]) kit.ball(crownP, '#7a4a2c', 0.04, Math.cos(a) * 0.05, -0.04, Math.sin(a) * 0.05)
    const rain = kit.cloud(beach2, 0, 1.75, 0, 0.7, '#9aa6b4'), sunny = kit.live(beach2); kit.ball(sunny, kit.lit('#ffd24a'), 0.16); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(sunny, kit.lit('#ffb347'), [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0], 0.014) } const board = kit.group(beach2, 0.72, 0, -0.2); kit.rod(board, '#8a6a4c', [0, 0, 0], [0, 0.5, 0], 0.02); kit.sign(board, 'TAHITI', 0.17, 0, 0.5, 0.025, { bg: '#fff6df', ink: '#c8402f' })
    secret('tahiti', beach2, {
      seconds: 10.5,
      cues: [[0.3, () => sound.hiss({ from: 3500, to: 2500, dur: 2, vol: 0.09 })], [1.7, () => sound.glide(200, 800, { dur: 0.6, vol: 0.08 })], [2.6, () => sound.tune('67:.5 71:.5 74:1 76:.5 74:.5 71:1 69:.5 71:.5 72:1 71:.5 69:.5 67:1.5', { bpm: 165, voice: 'glass', vol: 0.1 })], [2.6, () => sound.tune('55:1 59:1 62:1 59:1 57:1 60:1 62:1 55:1', { bpm: 165, voice: 'wood', vol: 0.12 })], [6, () => sound.tune('79:.5 83:.5 86:1', { bpm: 220, voice: 'glass', vol: 0.08 })], [9.4, () => sound.hiss({ from: 3500, to: 2500, dur: 0.9, vol: 0.09 })]],
      play(t, dt) {
        const wet = hold(t, 0.1, 0.7, 3, 3.8) + ramp(t, 9, 9.4) * (1 - ramp(t, 10, 10.4)); show(rain, Math.min(1, wet), 0.75); rain.position.set(0.05 - 0.9 * ramp(t, 3, 3.8) * (t < 6 ? 1 : 0), 1.72, 0.1); if (dt && wet > 0.6) sparks.burst(beach2.localToWorld(V(rain.position.x, 1.5, 0.1)), { n: 2, colors: ['#8fd0ea'], up: -1.4, speed: 0.1, gravity: 6, size: 0.035, spread: 0.5, life: 0.6 })
        const grow = t ? pop(part(t, 1.7, 2.5)) * (1 - ramp(t, 9.6, 10.2)) : 0; palm.visible = grow > 0.01; palm.scale.set(Math.min(1, grow), Math.max(0.01, grow), Math.min(1, grow)); crownP.rotation.y = 0.15 * Math.sin(t * 2); crownP.rotation.z = 0.08 * Math.sin(t * 3)
        show(sunny, pop(part(t, 3.3, 3.8)) * (1 - ramp(t, 8.8, 9.2))); sunny.position.set(0.65, 1.45, -0.1); sunny.rotation.z = t
        const dance = hold(t, 2.5, 2.9, 8.9, 9.3); hula.forEach(({ d, arms, grass, i }) => { const k = i ? hold(t, 2 + i * 0.25, 2.4 + i * 0.25, 9.5, 10) : 1; show(d, k, 1.2); d.position.set([0, -0.48, 0.48][i] + 0.07 * dance * Math.sin(t * 4), 0.02 * dance * Math.abs(Math.sin(t * 8)), [0.22, 0.12, 0.12][i]); d.rotation.set(0, 0.15 + 0.2 * dance * Math.sin(t * 2), 0.09 * dance * Math.sin(t * 8)); grass.visible = dance > 0.05; grass.rotation.y = 0.5 * Math.sin(t * 8) * dance; arms.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * dance * (1.75 + 0.4 * Math.sin(t * 4 + s)); a.rotation.x = -0.4 * dance * Math.sin(t * 4) }) })
      },
      focus: 0.18, look: [0, 0.65, 0], photo: 4.6,
    })

    // ---------- everyday life ----------
    // Rounds without a dead end, along the real streets, keeping to the right. On narrow streets everybody goes the same way.
    const near = (c: T.CatmullRomCurve3, [x, z]: P2) => { let best = 0, d = 99; for (let i = 0; i <= 400; i++) { const v = c.getPointAt(i / 400), e = Math.hypot(v.x - x, v.z - z); if (e < d) { d = e; best = i / 400 } } return best }
    const round = (...parts: [name: string, from: P2, to: P2][]) => {
      const p = parts.flatMap(([name, a, b]) => { const c = town.lines[name], from = near(c, a), to = near(c, b), n = Math.max(1, Math.round((Math.abs(to - from) * c.getLength()) / 0.05)); return Array.from({ length: n }, (_, i) => c.getPointAt(lerp(from, to, i / n))) }), n = p.length
      return { n, at: (s: number, into: T.Vector3) => { const k = ((s % n) + n) % n, i = Math.floor(k); return into.lerpVectors(p[i], p[(i + 1) % n], k - i) } }
    }
    const rounds = [
      round(['politi', [-3.6, 0.2], [-8, 0.6]], ['bodtker', [-8, 0.6], [-7.2, 5]], ['marstrand', [-7.2, 5], [-3.7, 4.5]], ['langveien', [-3.7, 4.5], [-3.6, 0.2]]),
      round(['nergata', [10.9, 0.7], [15.3, 6.7]], ['bassen', [15.3, 6.7], [9.7, 3.7]], ['kvennberg', [9.7, 3.7], [12.3, 1.3]], ['hoy', [12.3, 1.3], [12.1, -0.2]], ['dalegata', [12.1, -0.2], [10.9, 0.7]]),
      round(['furu', [3.4, -6.1], [8.4, -8.3]], ['roslyng', [8.4, -8.3], [0.2, -9.6]], ['gomaberg', [0.2, -9.6], [3.4, -6.1]]),
      round(['dalabergan', [-0.3, -11.2], [-4.4, -11.2]], ['gomaberg', [-4.4, -11.2], [-0.3, -11.2]]),
    ]
    const traffic = ([[0, '#c8402f', 0], [0, '#f4f1ea', 0.55], [1, '#6fa58c', 0.1], [1, '#e9b23b', 0.42], [1, '#f4f1ea', 0.75], [2, '#3f86a8', 0.2], [2, '#c8402f', 0.7], [3, '#e9b23b', 0.4]] as [number, string, number][]).map(([r, c, from]) => { const g = kit.car(root, c); g.scale.setScalar(0.62); return { way: rounds[r], g, from } }), rear = V(0, 0, 0), nose = V(0, 0, 0)
    /** The surface of a street: as high as the highest ground across it, just like trail() lays it. */
    const street = (x: number, z: number, d: T.Vector3) => 0.045 + Math.max(up(x, z), up(x - d.z * 0.17, z + d.x * 0.17), up(x + d.z * 0.17, z - d.x * 0.17))
    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 0, 0, 0.55 + 0.15 * dice(i)))
    every((t) => {
      for (const { way: { n, at: spot }, g, from } of traffic) {
        // On its two axles, so that it cuts the corners a little instead of turning on the spot.
        const q = from * n + t * 14; spot(q - 2.5, rear); spot(q + 2.5, nose); const d = nose.clone().sub(rear).setY(0).normalize(), x = (rear.x + nose.x) / 2 - d.z * 0.04, z = (rear.z + nose.z) / 2 + d.x * 0.04, back = street(rear.x, rear.z, d), front = street(nose.x, nose.z, d)
        g.position.set(x, Math.max(street(x, z, d), (front + back) / 2) + 0.012, z); g.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(front - back, 0.25), 'YXZ')
      }
      gulls.forEach((g, i) => { const a = t * (0.32 + 0.06 * i) + i * 1.7, r = 1.6 + i * 0.7; g.position.set(1.8 + Math.cos(a) * r, 2.1 + 0.4 * Math.sin(t * 0.6 + i) + i * 0.25, 1.4 + Math.sin(a) * r); g.rotation.y = -a - Q; g.flap(t * (5 + i)) })
    })
    // People with somewhere to go.
    for (const [x, z, t, c, l] of [[-3.55, 3.3, 1.2, '#3f86a8', { skirt: '#26304a', hair: '#e0b04a' }], [-3.9, 3.25, 1.6, '#c8402f', {}], [-4.5, -0.3, -2.4, '#6fa58c', { hat: '#26304a' }], [-6.72, -0.55, 1.9, '#8a5aa0', { skirt: '#5a3a68' }], [-2.9, 1.32, 1.4, '#e9b23b', {}], [-9.6, -3.5, -0.7, '#c8402f', { hat: '#f7f3e8' }], [-1.75, 2.1, 1.6, '#33638c', {}]] as [number, number, number, string, Parameters<typeof doll>[3]][]) still(root, x, up(x, z) + 0.02, z, t, c, l, 1)
    still(root, -0.42, 0.17, 0.75, 1.4, '#26304a', { hat: '#f7f8f8' }, 1); still(root, -0.5, 0.17, -0.3, 1.8, '#d99a9a', { skirt: '#8a4a5a' }, 1); still(root, 1.02, 0.17, 6.02, 2.8, '#5b7a4a', {}, 1); still(root, 5.8, 0.17, -1.88, 0.4, '#c8402f', { skirt: '#8a3024' }, 1)
  },
})
