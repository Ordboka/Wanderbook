// Two small scenes that no text mentions.
import { TAU, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { home as seeThrough } from '@/locations/norway/home'
import { horse } from '../sweden/vastmanland/models'
import { ground } from './ground'
import { bushes } from './models'

export function friends({ kit, root, every }: Pick<World3D, 'kit' | 'root' | 'every'>) {
  const land = ground()

  // Just outside Vilnius a girl is riding, round and round and over the poles, while the other two horses have their lunch. Nobody counts her.
  {
    const s = land.spot('paddock'), g = kit.group(root, s.x, s.y, s.z), RX = 0.5, RZ = 0.37
    kit.disk(g, '#8fbf5a', 0.72, 0.024, 0, -0.012, 0, 0.71, 32); const track = kit.disk(g, '#dcc494', 0.6, 0.012, 0, 0.008, 0, 0.6, 32); track.scale.z = 0.78; const green = kit.disk(g, '#93c35e', 0.39, 0.014, 0, 0.009, 0, 0.39, 28); green.scale.z = 0.66
    const N = 22, post = (i: number) => { const a = (i / N) * TAU; return [Math.cos(a) * 0.66, Math.sin(a) * 0.53] as const }
    for (let i = 0; i < N; i++) { const [x, z] = post(i), [u, v] = post(i + 1); kit.rod(g, '#fbf8ef', [x, 0, z], [x, 0.13, z], 0.01); if (i !== 5) for (const y of [0.065, 0.115]) kit.rod(g, '#fbf8ef', [x, y, z], [u, y, v], 0.006) }
    // Two jumps, one on each long side.
    for (const k of [-1, 1]) { for (const z of [-0.1, 0.1]) kit.box(g, '#ffffff', 0.02, 0.12, 0.02, 0, 0.012, k * RZ + z); for (const y of [0.045, 0.075]) for (let i = 0; i < 4; i++) kit.rod(g, i % 2 ? '#ffffff' : '#c8402f', [0, y, k * RZ - 0.1 + i * 0.05], [0, y, k * RZ - 0.05 + i * 0.05], 0.007) }
    const mine = horse(kit, g, '#9a5a34', '#3a2620'), seat = mine.children[0]; mine.scale.setScalar(0.72)
    const her = kit.live(seat, -0.01, 0.07, 0); kit.box(her, '#4a3527', 0.09, 0.018, 0.1, 0, -0.005, 0); kit.lathe(her, '#3f78b5', [[0, 0], [0.042, 0], [0.047, 0.08], [0.028, 0.115], [0, 0.12]], 0, 0.005, 0, 10); kit.ball(her, '#f0c09a', 0.04, 0.008, 0.155, 0); kit.ball(her, '#22242e', 0.044, 0, 0.17, 0, 0.034); kit.box(her, '#22242e', 0.03, 0.007, 0.045, 0.045, 0.168, 0); const tail = kit.live(her, -0.035, 0.15, 0); kit.rod(tail, '#b5793f', [0, 0, 0], [-0.035, -0.075, 0], 0.016)
    for (const k of [-1, 1]) { kit.rod(her, '#f4efe3', [0, 0.012, k * 0.035], [0.035, -0.055, k * 0.075], 0.018); kit.rod(her, '#2b2430', [0.035, -0.055, k * 0.075], [0.01, -0.125, k * 0.078], 0.015); kit.rod(her, '#3f78b5', [0.0, 0.095, k * 0.043], [0.065, 0.05, k * 0.025], 0.013); kit.ball(her, '#f0c09a', 0.013, 0.068, 0.048, k * 0.024); kit.rod(her, '#3a2620', [0.068, 0.048, k * 0.024], [0.2, 0.1, k * 0.03], 0.0035) }
    const others = [['#e9e4da', '#b9b2a6', -0.13, 0.05, 0.5], ['#3a3230', '#1d191a', 0.15, -0.05, 2.7]].map(([c, m, x, z, turn]) => { const h = horse(kit, g, c as string, m as string); h.scale.setScalar(0.62); h.position.set(x as number, 0.02, z as number); h.rotation.y = turn as number; return h })
    bushes(kit, g, [[-0.62, -0.42], [0.63, -0.4]], 0.07)
    every((t) => {
      const a = -t * 0.95, x = Math.cos(a) * RX, z = Math.sin(a) * RZ, near = Math.abs(x), up = Math.max(0, 1 - (near / 0.17) ** 2) // over the poles, twice a round
      mine.position.set(x, 0.02 + 0.085 * up, z); mine.rotation.set(0, Math.atan2(Math.cos(a) * RZ, Math.sin(a) * RX), 0, 'YXZ'); mine.trot(up > 0.05 ? 1 : 0.8, t); her.rotation.z = -0.22 * up - 0.06; her.position.y = 0.07 + 0.014 * Math.abs(Math.sin(t * 6)); tail.rotation.z = -0.5 - 0.35 * Math.sin(t * 12)
      others.forEach((h, i) => { h.trot(0, t); h.nod(-hold((t * 0.13 + i * 0.4) % 1, 0.05, 0.15, 0.75, 0.9)) })
    })
  }

  // North of Kupiškis three brothers have cleared the dinner table and got out the big box. It is always the same one who wins. Nobody counts them, and the window is at the back, towards Latvia.
  {
    const s = land.spot('cottage'), g0 = kit.group(root, s.x, s.y + 0.02, s.z); g0.rotation.y = Math.PI - 0.35
    kit.disk(g0, '#8fbf5a', 0.5, 0.02, 0, -0.03, 0, 0.49, 24)
    const { g, room } = seeThrough(kit, g0, '#d9a43e', 0, 0, { w: 0.68, h: 0.4, d: 0.56, floors: 1, bays: 2, y: 0, floor: 0, view: 0.54, roof: '#94503f', gable: 0.27, paper: kit.glow('#e8bf86', '#efe0c0') }); kit.box(g, '#9c5a48', 0.07, 0.17, 0.07, 0.17, 0.52, -0.12); kit.box(g, '#b9b2a6', 0.7, 0.04, 0.58, 0, -0.035, 0)
    const TOP = 0.115, wood = '#8a5c3a'; kit.box(room, '#c99a68', 0.25, 0.014, 0.16, 0, TOP - 0.014, -0.13); for (const x of [-0.11, 0.11]) for (const z of [-0.19, -0.07]) kit.rod(room, wood, [x, 0, z], [x, TOP - 0.01, z], 0.008)
    // Shelves with more of them, and a lamp over the table.
    kit.box(room, wood, 0.2, 0.008, 0.045, -0.14, 0.225, -0.272); for (const [i, c] of ['#c8402f', '#2f5f8f', '#e2a83c', '#3f6b57', '#8a5a9e'].entries()) kit.box(room, c, 0.07 - 0.006 * (i % 3), 0.016, 0.04, -0.18 + (i > 2 ? 0.08 : 0), 0.233 + (i % 3) * 0.016, -0.272)
    kit.rod(room, '#33394a', [0, 0.36, -0.13], [0, 0.31, -0.13], 0.003); kit.cone(room, '#c8402f', 0.045, 0.035, 0, 0.28, -0.13, 14); kit.ball(room, kit.glow('#ffe2a0', '#fff3d6'), 0.016, 0, 0.279, -0.13); kit.halo(room, '#ffd9a0', 0.7, 0, 0.22, -0.1, { strength: 0.35 })
    // The board: hexagons in five colours, roads and small wooden houses on them. A mug, and a bowl of something to nibble.
    const HEX = ['#e8c23a', '#4f8f3f', '#a8c95a', '#b5653a', '#8d9095']; kit.box(room, '#3f8fb8', 0.13, 0.004, 0.115, 0, TOP, -0.13); for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) { if (Math.abs(q + r) > 1) continue; kit.disk(room, HEX[(q * 2 + r + 6) % 5], 0.019, 0.004, (q + r / 2) * 0.034, TOP + 0.003, -0.13 + r * 0.03, 0.019, 6) }
    for (const [x, z, c] of [[-0.017, -0.115, '#c8402f'], [0.02, -0.15, '#2f5f8f'], [0.035, -0.115, '#f7f2e4'], [-0.034, -0.15, '#2f5f8f']] as const) kit.box(room, c, 0.007, 0.009, 0.007, x, TOP + 0.007, z)
    kit.disk(room, '#ffffff', 0.011, 0.02, 0.095, TOP, -0.185, 0.011, 10); kit.disk(room, '#5f8fa8', 0.014, 0.012, -0.095, TOP, -0.185, 0.022, 12); for (let i = 0; i < 4; i++) kit.ball(room, '#e2a93a', 0.006, -0.1 + i * 0.005, TOP + 0.014, -0.187 + (i % 2) * 0.007)
    const SEATS = [[-0.185, -0.13, Math.PI / 2, '#3f6b8f', '#8a5a34'], [0, -0.232, 0, '#b5483a', '#6d4630'], [0.185, -0.13, -Math.PI / 2, '#4f7f4a', '#a87545']] as const, boys = SEATS.map(([x, z, turn, coat, hair], i) => { kit.box(room, wood, 0.06, 0.07, 0.06, x, 0, z); const p = kit.person(room, x, 0.0, z, { coat, hair, trousers: '#33405a', size: 0.46 + 0.02 * (1 - i), turn }); p.legL.rotation.x = p.legR.rotation.x = -1.5; return p })
    const dice2 = [0, 1].map(() => { const o = kit.live(room); kit.box(o, '#ffffff', 0.009, 0.009, 0.009, 0, -0.0045, 0); return o }), TURN = 5
    every((t) => {
      // Each in turn: shake, throw, see what it was. After three turns one of them has won again, and the other two have opinions.
      const round = t % 20, who = Math.min(2, Math.floor(round / TURN)), k = round - who * TURN, playing = round < 15, won = hold(round, 15.2, 15.6, 18.6, 19.3)
      boys.forEach((p, i) => {
        const on = playing && i === who, shake = on ? hold(k, 0.4, 0.8, 1.7, 1.9) : 0, move = on ? hold(k, 2.9, 3.3, 3.9, 4.4) : 0
        p.armR.rotation.set(-0.95 - 0.35 * shake + 0.18 * Math.sin(t * 24) * shake - 0.45 * move - (i === 1 ? 1.7 * won : 0), 0, 0); p.armL.rotation.set(-0.95 - (i === 1 ? 1.7 * won : 0.9 * won), 0, i === 1 ? 0 : -0.3 * won); p.g.position.y = i === 1 ? 0.012 * Math.abs(Math.sin(t * 8)) * won : 0
        p.head.rotation.set(0.3 - 0.35 * won, playing ? (i === who ? 0 : [[0, 0.5, 0], [-0.5, 0, 0.5], [0, -0.5, 0]][i][who]) : i === 1 ? 0.25 * Math.sin(t * 5) * won : (i ? 0.45 : -0.45) * won * (1 + 0.6 * Math.sin(t * 7)), 0)
      })
      const [sx, sz] = SEATS[who], fly = playing ? part(k, 1.8, 2.5) : 1
      dice2.forEach((o, i) => { const ex = -0.045 + i * 0.09, ez = -0.075; if (playing && k < 1.8) { o.position.set(sx * 0.62 + i * 0.012, TOP + 0.03, lerp(sz, -0.13, 0.45)); o.rotation.set(t * 9, t * 7, 0) } else { o.position.set(lerp(sx * 0.62, ex, fly), TOP + 0.006 + 0.05 * hop(fly, 0, 0.6) + 0.015 * hop(fly, 0.6, 1), lerp(lerp(sz, -0.13, 0.45), ez, fly)); o.rotation.set(fly < 1 ? fly * 11 : 0, ramp(fly, 0, 1) * 4 + i, 0) } })
    })
  }
}
