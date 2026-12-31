import * as T from 'three'
import { dice, hold, lerp, part, ramp } from '@/engine/ease'
import type { Rest } from '../nordkapp/rest'
import type { Stage } from './stage'

type V3 = [number, number, number]
const TINY = 0.001

/** The dog race, the copper works and the observatory. */
export function tales({ kit, root, sound, sparks, secret, nap, height, show, ride, along, smoke, spots }: Stage) {
  // ---------- the dog race ----------
  {
    const [X, Z] = spots.race, field = kit.live(root, X, 0, Z), snow = '#f4f8fb', gy = (x: number, z: number) => height(X + x, Z + z)
    // One field of snow that stays: the start, and a loop back to it.
    const loop = along([[-1.15, 0.05], [-0.5, -0.42], [0.4, -0.5], [1.15, -0.3], [1.45, 0.15], [1, 0.55], [0.1, 0.62], [-0.8, 0.5]], true), L = loop.getLength()
    { const n = 90, P: number[] = [], N: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) { const v = loop.getPointAt((i % n) / n), d = loop.getTangentAt((i % n) / n); for (const s of [-1, 1]) { const w = 0.28 + 0.03 * Math.sin((i / n) * Math.PI * 14 + s), x = v.x + s * d.z * w, z = v.z - s * d.x * w; P.push(x, Math.max(gy(x, z), gy(v.x, v.z)) + 0.05, z); N.push(0, 1, 0) } if (i < n) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); kit.mesh(field, g, snow) }
    const on = (x: number, z: number) => gy(x, z) + 0.055
    const s0 = loop.getPointAt(0.16), d0 = loop.getTangentAt(0.16), arch = kit.group(field, s0.x, on(s0.x, s0.z) - 0.05, s0.z); arch.rotation.y = Math.atan2(d0.x, d0.z); for (const s of [-1, 1]) kit.box(arch, '#c8372d', 0.06, 0.62, 0.06, s * 0.33, 0, 0); kit.box(arch, '#1d3a72', 0.74, 0.16, 0.05, 0, 0.58, 0); for (const [s, r] of [[1, 0], [-1, Math.PI]]) kit.sign(arch, 'START', 0.13, 0, 0.66, s * 0.03, { bg: '#1d3a72', ink: '#ffffff', font: '800 84px system-ui, sans-serif' }).rotation.y = r
    const dogs = Array.from({ length: 14 }, (_, i) => { const g = kit.live(field), c = ['#6b6f78', '#3b3b42', '#c9b08a', '#f0ede6', '#8a5a3a'][i % 5]; kit.ball(g, c, 0.075, 0, 0.09, 0, 0.034, 0.032); kit.ball(g, c, 0.033, 0.085, 0.125, 0); kit.cone(g, '#22202a', 0.012, 0.03, 0.105, 0.12, 0, 5).rotation.z = -1.57; for (const s of [-1, 1]) kit.cone(g, c, 0.012, 0.03, 0.075, 0.145, s * 0.016, 4); kit.rod(g, c, [-0.07, 0.1, 0], [-0.12, 0.15, 0], 0.012); for (const u of [-0.05, 0.05]) for (const s of [-1, 1]) { kit.box(g, c, 0.014, 0.07, 0.014, u, 0.015, s * 0.02); kit.box(g, ['#e4455a', '#f2c13c', '#4fb0d8'][i % 3], 0.02, 0.026, 0.02, u, 0, s * 0.02) } return g })
    const sled = kit.live(field); for (const s of [-1, 1]) kit.rod(sled, '#8a5a34', [-0.16, 0.02, s * 0.05], [0.16, 0.02, s * 0.05], 0.009); kit.box(sled, '#c8372d', 0.22, 0.07, 0.1, 0.03, 0.03, 0); kit.rod(sled, '#8a5a34', [-0.1, 0.02, 0], [-0.14, 0.2, 0], 0.01)
    const musher = kit.person(sled, -0.17, 0.02, 0, { coat: '#e08a2a', trousers: '#2b2f3a', hat: '#c8372d', size: 0.52, turn: Math.PI / 2 })
    const crowd = [[-0.95, -0.72, 0], [-0.15, -0.98, 0], [0.35, -1.02, 0], [-0.55, -0.92, 0], [0.15, 0.05, 3], [-0.3, 0.05, 3]].map(([x, z, turn], i) => { const p = kit.person(field, x, gy(x, z), z, { coat: ['#4f7fa8', '#c14b38', '#6f9a6b', '#e0b23c', '#7a5aa0', '#d8573c'][i], hat: ['#fff', '#e0b23c', '#c8372d', '#2f6fa8', '#fff', '#6f9a6b'][i], size: 0.56, turn }); return p })
    const team = (s: number, t: number, run: number, eager: number) => {
      const at = (back: number, side: number) => { const k = (((s - back / L) % 1) + 1) % 1, v = loop.getPointAt(k), d = loop.getTangentAt(k), x = v.x - d.z * side, z = v.z + d.x * side; return { x, z, a: -Math.atan2(d.z, d.x) } }
      dogs.forEach((g, i) => { const p = at(0.1 + Math.floor(i / 2) * 0.185, i % 2 ? 0.05 : -0.05), h = run * 0.05 * Math.abs(Math.sin(t * 14 + i * 1.3)) + eager * 0.09 * Math.max(0, Math.sin(t * 9 + i * 2.4)); g.position.set(p.x, on(p.x, p.z) + h, p.z); g.rotation.set(0, p.a, run * 0.25 * Math.sin(t * 14 + i * 1.3) + eager * 0.3 * Math.max(0, Math.sin(t * 9 + i * 2.4 + 0.6))) })
      const p = at(1.55, 0); sled.position.set(p.x, on(p.x, p.z), p.z); sled.rotation.y = p.a
    }
    const S0 = 0.155
    nap('sled', [sled], ...crowd.map((p): Rest => [p.g, p.armR]))
    secret('sled', field, {
      seconds: 11,
      cues: [...[0.2, 0.5, 0.75, 1.05, 1.3, 1.6, 1.85].map((a, i): [number, () => void] => [a, () => sound.glide(420 + 90 * (i % 3), 260, { dur: 0.12, vol: 0.12, type: 'sawtooth' })]), [1.2, () => sound.glide(380, 760, { dur: 0.9, vol: 0.09, type: 'triangle' })], [2.3, () => sound.tune('72 r 72 r 72 r 84:2', { bpm: 260, voice: 'wood', vol: 0.16 })], [3.4, () => sound.hiss({ from: 1800, to: 2600, dur: 5, vol: 0.05 })], [9.2, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 210, voice: 'brass', vol: 0.1 }); const p = s0; sparks.burst([p.x + X, height(X, Z) + 1, p.z + Z], { n: 34 }) }]],
      idle(t) { team(S0, t, 0, 0.6); crowd.forEach((p, i) => { p.armR.rotation.z = 1.4 * Math.max(0, Math.sin(t * 2 + i * 1.9)) }) },
      play(t) {
        // Twice around: Kirkenes and back.
        const k = part(t, 3.3, 9.4), s = S0 + 2 * (k < 0.5 ? 2 * k * k * 0.9 + 0.1 * k : 1 - (2 * (1 - k) * (1 - k) * 0.9 + 0.1 * (1 - k)))
        const moving = hold(t, 3.3, 3.6, 9, 9.5); team(t === 0 ? S0 : s, t, moving, hold(t, 0, 0.3, 3.1, 3.4) * 1.3)
        musher.armR.rotation.z = 2.6 * (hold(t, 2.6, 2.9, 3.6, 4) + hold(t, 9.3, 9.6, 10.4, 10.9)); musher.armL.rotation.x = -1; musher.g.rotation.z = 0.12 * moving * Math.sin(t * 3)
        crowd.forEach((p, i) => { const joy = hold(t, 2.6, 3, 4.6, 5.2) + hold(t, 8.8, 9.2, 10.3, 10.9); p.armL.rotation.z = -2.5 * joy; p.armR.rotation.z = 2.5 * joy; p.g.position.y = gy(crowd[i].g.position.x, crowd[i].g.position.z) + 0.09 * joy * Math.abs(Math.sin(t * 8 + i)) })
      },
      focus: 0.16, look: [0.1, 0.35, 0], photo: 5,
    })
  }

  // ---------- Kåfjord: the copper works ----------
  {
    const [X, Z] = spots.copper, vale = kit.live(root, X, 0, Z), y = (x: number, z: number) => height(X + x, Z + z), at = (x: number, z: number): V3 => [x, y(x, z), z]
    const kirk = kit.group(vale, ...at(0.32, -0.74)); kirk.rotation.y = -1.3; kit.house(kirk, '#8a4636', 0, 0, { w: 0.34, d: 0.56, h: 0.3, roof: '#4b4f57', pitch: 0.8, chimney: false, door: false, trim: '#efe9dc' }); kit.box(kirk, '#8a4636', 0.18, 0.5, 0.18, 0, 0, 0.34); kit.cone(kirk, '#4b4f57', 0.14, 0.42, 0, 0.5, 0.34, 4).rotation.y = Math.PI / 4; for (const s of [-1, 1]) kit.cone(kirk, '#efe9dc', 0.02, 0.09, s * 0.07, 0.5, 0.41, 5)
    const stack = kit.live(vale, ...at(0.5, 0.74)); kit.disk(stack, '#9a5a44', 0.085, 0.8, 0, 0, 0, 0.055, 12); kit.disk(stack, '#7d4636', 0.07, 0.05, 0, 0.8, 0); kit.box(stack, '#8b8578', 0.36, 0.2, 0.3, 0.22, 0, 0.02); kit.box(stack, '#5a4a42', 0.4, 0.05, 0.34, 0.22, 0.2, 0.02)
    for (const [x, z, s] of [[-0.5, 0.95, 0.2], [-0.12, 1.04, 0.16], [-0.78, 0.7, 0.16]]) { const h = y(x, z); kit.cone(vale, '#7c5a48', s, s * 0.8, x, h - 0.03, z, 9); kit.ball(vale, '#4f9a86', s * 0.24, x + s * 0.4, h + s * 0.2, z + s * 0.3) }
    // The hole in the mountain, and the lawn in front of the manager’s house.
    const mouth = kit.live(vale, ...at(1.2, 0.1)); mouth.rotation.y = -Math.PI / 2; mouth.scale.setScalar(1.4); kit.ball(mouth, '#6d665f', 0.22, 0, 0.08, -0.12, 0.22, 0.2); kit.box(mouth, '#17181d', 0.2, 0.2, 0.05, 0, 0, 0.07); for (const s of [-1, 1]) kit.box(mouth, '#7a5a42', 0.035, 0.24, 0.05, s * 0.11, 0, 0.09); kit.box(mouth, '#7a5a42', 0.28, 0.035, 0.05, 0, 0.22, 0.09)
    kit.path(root, '#b9ab8c', [[X - 1.08, Z - 0.42], [X - 0.6, Z - 0.5], [X - 0.12, Z - 0.66]], 0.1, { y: y(-0.6, -0.5) + 0.012 })
    const lx = -0.3, lz = 0.12, ly = y(lx, lz) + 0.02, lawn = kit.live(vale, lx, ly, lz); lawn.rotation.y = 1.42; kit.box(lawn, '#7fbf5a', 0.86, 0.03, 0.44, 0, -0.02, 0); for (const s of [-1, 1]) { kit.box(lawn, '#ffffff', 0.8, 0.006, 0.012, 0, 0.01, s * 0.18); kit.box(lawn, '#ffffff', 0.012, 0.006, 0.36, s * 0.4, 0.01, 0) } kit.box(lawn, '#f4f2ea', 0.012, 0.09, 0.42, 0, 0.01, 0)
    const players = [['#ffffff', '#1f1f26', -1], ['#8a6243', '#3a3028', 1]].map(([coat, trousers, s]) => { const p = kit.person(lawn, (s as number) * 0.36, 0.01, 0, { coat: coat as string, trousers: trousers as string, size: 0.62, turn: (s as number) < 0 ? Math.PI / 2 : -Math.PI / 2, hair: '#8a5a34' }), r = kit.live(p.armR, 0.03, -0.15, 0); kit.rod(r, '#8a5a34', [0, 0, 0], [0, -0.1, 0], 0.012); kit.ring(r, '#c99a45', 0.05, 0.01, 0, -0.16, 0); return p })
    kit.disk(players[0].head, '#1f1f26', 0.075, 0.13, 0, 0.12, 0); kit.disk(players[0].head, '#1f1f26', 0.11, 0.012, 0, 0.12, 0); kit.ball(players[1].head, '#b59a6a', 0.092, 0, 0.1, 0, 0.07); const wick = kit.live(players[1].head, 0, 0.17, 0.06); kit.disk(wick, '#fff6df', 0.015, 0.05); kit.ball(wick, kit.lit('#ffd76a'), 0.02, 0, 0.065, 0)
    const ball = kit.live(lawn); kit.ball(ball, '#e9f25a', 0.026)
    const cart = kit.live(vale), miner = kit.person(vale, 0, 0, 0, { coat: '#5a5048', trousers: '#3a3028', hat: '#b59a6a', size: 0.62 }), rail = along([[1.34, 0.1], [1, 0.1], [0.66, 0.12], [0.36, 0.24], [0.26, 0.46], [0.28, 0.74]]), ore = kit.live(cart); kit.box(cart, '#5b5f66', 0.17, 0.1, 0.13, 0, 0.04, 0); for (let i = 0; i < 5; i++) kit.ball(ore, i % 2 ? '#c9803a' : '#4f9a86', 0.035, -0.05 + 0.025 * i, 0.15, 0.03 * ((i % 3) - 1)); for (const u of [-0.05, 0.05]) kit.disk(cart, '#22202b', 0.03, 0.14, u, 0.03, -0.07, 0.03, 9).rotation.x = Math.PI / 2
    for (let i = 3; i < 19; i++) { const v = rail.getPointAt(i / 18), d = rail.getTangentAt(i / 18), b = kit.box(vale, '#6b4a35', 0.12, 0.012, 0.025, v.x, y(v.x, v.z) + 0.004, v.z); b.rotation.y = Math.atan2(d.x, d.z) }
    const HIT = 0.62, rally = (t: number) => { const n = Math.floor(t / HIT), k = (t % HIT) / HIT, s = n % 2 ? 1 : -1; return { x: lerp(s * 0.3, -s * 0.3, k), y: 0.2 + 0.22 * 4 * k * (1 - k), z: 0.1 * Math.sin(n * 2.3) * (1 - k) + 0.1 * Math.sin((n + 1) * 2.3) * k, n, k } }
    nap('copper', [vale, players[0].armR, wick])
    secret('copper', vale, {
      seconds: 10,
      cues: [[0.2, () => sound.hiss({ from: 200, to: 350, dur: 1.8, vol: 0.12 })], [2.4, () => sound.hiss({ from: 1200, to: 300, dur: 0.6, vol: 0.14 })], ...Array.from({ length: 8 }, (_, i): [number, () => void] => [3.6 + i * HIT, () => sound.note(i % 2 ? 67 : 72, { voice: 'wood', vol: 0.2, dur: 0.1 })]), [8.6, () => { sound.tune('72:.5 74:.5 76:1.5', { bpm: 220, voice: 'brass', vol: 0.08 }); const p = lawn.getWorldPosition(new T.Vector3()); sparks.burst([p.x, p.y + 0.5, p.z - 0.3], { n: 18 }) }]],
      idle(t) { wick.scale.y = 1 + 0.2 * Math.sin(t * 9); players[0].armR.rotation.x = -0.5 + 0.2 * Math.sin(t * 1.4) },
      play(t) {
        const k = ramp(t, 0.2, 2.5), back = ramp(t, 8.4, 9.7); ride(cart, rail, 0.02 + 0.9 * (k * (1 - back)), y, true); const p = rail.getPointAt(Math.max(0, 0.02 + 0.9 * (k * (1 - back)) - 0.12)); miner.g.position.set(p.x, y(p.x, p.z), p.z); miner.g.rotation.y = cart.rotation.y + Math.PI / 2 + Math.PI * ramp(t, 7.9, 8.3); cart.rotation.z = -0.55 * hold(t, 2.6, 2.9, 3.1, 3.5); ore.visible = t < 3; ore.position.set(0.12 * ramp(t, 2.7, 3), -0.09 * ramp(t, 2.7, 3), 0)
        miner.g.visible = cart.visible = t > 0; miner.walk(t * 10, (k > 0 && k < 1) || (back > 0 && back < 1) ? 0.6 : 0); miner.armL.rotation.x = miner.armR.rotation.x = -1.2; cart.visible = t > 0 && cart.position.x < 1.24; miner.g.visible = t > 0 && p.x < 1.15 // the rest of the time they are in the mountain
        stack.scale.set(1 + 0.05 * Math.sin(t * 9) * hold(t, 0, 0.5, 9, 9.8), 1, 1)
        const u = t - 3.6, r = rally(Math.max(0, u)), play = t > 3.6 && t < 3.6 + 8 * HIT; ball.visible = play; ball.position.set(r.x, r.y, r.z)
        players.forEach((q, i) => { const s = i ? 1 : -1, mine = (r.n % 2 ? 1 : -1) === s, swing = play ? (mine ? 1 - part(r.k, 0, 0.4) : part(r.k, 0.7, 1)) : 0; q.armR.rotation.x = -0.5 - 1.7 * swing; q.g.position.z = play ? r.z * 0.8 : 0; q.g.position.y = 0.01 + 0.05 * swing + (i ? 0.12 * Math.abs(Math.sin(t * 8)) * hold(t, 8.6, 8.8, 9.5, 9.8) : 0); q.armL.rotation.z = i ? -2.5 * hold(t, 8.6, 8.9, 9.5, 9.9) : 0; q.head.rotation.x = i ? 0 : 0.5 * hold(t, 8.6, 8.9, 9.5, 9.9) })
      },
      focus: 0.11, look: [0.15, 0.36, 0.05], photo: 5.4, walk: [[0, -78, 40, 1]],
    })
    smoke(X + 0.5, height(X + 0.5, Z + 0.74) + 0.88, Z + 0.74, 4, 1.2, '#b9b4ab')
  }

  // ---------- the observatory on Haldde ----------
  {
    const [hx, hz] = spots.haldde, hy = height(hx, hz) - 0.1, peak = kit.live(root, hx, hy, hz), stone = '#a39d92'
    kit.disk(peak, '#8b857b', 0.5, 0.1, 0, 0.02, 0, 0.46, 11)
    const Y = 0.12; kit.box(peak, stone, 0.34, 0.24, 0.26, -0.12, Y, -0.12); kit.box(peak, '#5b5f66', 0.38, 0.04, 0.3, -0.12, Y + 0.24, -0.12); kit.box(peak, stone, 0.17, 0.46, 0.17, 0.14, Y, -0.14); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.box(peak, stone, 0.05, 0.06, 0.05, 0.14 + u * 0.06, Y + 0.46, -0.14 + v * 0.06); kit.box(peak, kit.window, 0.05, 0.07, 0.175, 0.14, Y + 0.28, -0.14); for (const u of [-0.2, -0.05]) kit.box(peak, kit.window, 0.06, 0.08, 0.265, u, Y + 0.09, -0.12)
    kit.rod(peak, '#d8d4c9', [-0.26, Y + 0.28, -0.12], [-0.26, Y + 0.62, -0.12], 0.01); const vane = kit.live(peak, -0.26, Y + 0.6, -0.12); kit.cut(vane, '#c8372d', [[0, -0.03], [0.17, 0], [0, 0.03]], 0.012)
    // The track winds up from the fjord. Built for horses, used by one cow.
    const track = (k: number) => { const a = 0.2 + (1 - k) * 2.2, r = lerp(0.32, 1.7, 1 - k), x = Math.cos(a) * r, z = Math.sin(a) * r; return new T.Vector3(x, k > 0.8 ? lerp(height(hx + x, hz + z) - hy, Y, ramp(k, 0.8, 0.93)) : height(hx + x, hz + z) - hy, z) }
    for (let i = 0; i < 30; i++) { const v = track(i / 32); kit.box(peak, '#c0b190', 0.09, 0.03, 0.09, v.x, v.y - 0.005, v.z).rotation.y = i }
    const cow = kit.live(peak), body = kit.live(cow); kit.box(body, '#a5562e', 0.24, 0.12, 0.11, 0, 0.1, 0); kit.box(body, '#f6f2e8', 0.1, 0.125, 0.112, -0.03, 0.098, 0); kit.ball(body, '#eab0a0', 0.04, -0.06, 0.1, 0, 0.03); const ch = kit.live(body, 0.14, 0.2, 0); kit.box(ch, '#a5562e', 0.1, 0.08, 0.075, 0.03, -0.03, 0); kit.box(ch, '#eab0a0', 0.03, 0.05, 0.07, 0.09, -0.03, 0); for (const s of [-1, 1]) { kit.rod(ch, '#efe6d0', [0, 0.04, s * 0.03], [0, 0.09, s * 0.055], 0.009); kit.ball(ch, '#1d1a22', 0.011, 0.05, 0.02, s * 0.038) }
    kit.ball(ch, '#e2b04a', 0.022, -0.01, -0.07, 0); const legs = [[-0.09, -1], [0.09, -1], [-0.09, 1], [0.09, 1]].map(([u, s]) => { const l = kit.live(body, u, 0.11, s * 0.035); kit.box(l, '#8a4526', 0.03, 0.11, 0.03, 0, -0.11, 0); return l }), tail = kit.live(body, -0.12, 0.19, 0); kit.rod(tail, '#a5562e', [0, 0, 0], [-0.03, -0.12, 0], 0.01)
    const prof = kit.person(peak, 0, 0, 0, { coat: '#4a4438', trousers: '#33302a', hat: '#8a3f35', size: 0.52 }), rope = kit.live(peak); kit.disk(rope, '#d9c49a', 0.007, 1, 0, 0, 0, 0.007, 5)
    const kids = ['#d8573c', '#4f7fa8', '#e0b23c'].map((coat, i) => { const p = kit.person(peak, -0.2 + i * 0.13, Y, 0.17 + 0.03 * i, { coat, size: 0.36, hat: '#f2f0ea' }), cup = kit.live(p.armR, 0.03, -0.16, 0.02); kit.disk(cup, '#ffffff', 0.035, 0.05); return p })
    const wind = Array.from({ length: 9 }, (_, i) => { const g = kit.live(peak); kit.box(g, kit.lit('#f4f8fb'), 0.42, 0.014, 0.014); return { g, y: 0.1 + 0.75 * dice(i, 2), z: -0.6 + 1.5 * dice(i, 6) } }), up = new T.Vector3(0, 1, 0), a3 = new T.Vector3(), b3 = new T.Vector3()
    const START = 0.3, door = kit.box(peak, '#7a4a35', 0.07, 0.13, 0.02, -0.125, Y, 0.012); door.name = 'door'
    nap('haldde', [body, ch, tail], [prof.g])
    secret('haldde', peak, {
      seconds: 14,
      cues: [...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.4 + i * 0.5, () => sound.note(i % 2 ? 79 : 76, { voice: 'glass', dur: 0.2, vol: 0.09 })]), [3.2, () => sound.hiss({ from: 300, to: 1500, dur: 2.6, vol: 0.2 })], [4, () => sound.glide(170, 120, { dur: 0.9, vol: 0.16, type: 'sawtooth' })], [6.1, () => sound.glide(150, 175, { dur: 0.6, vol: 0.14, type: 'sawtooth' })], [8, () => sound.tune('67 71 74 79:2', { bpm: 200, voice: 'bell', vol: 0.12 })], ...Array.from({ length: 5 }, (_, i): [number, () => void] => [10.8 + i * 0.5, () => sound.note(i % 2 ? 76 : 79, { voice: 'glass', dur: 0.2, vol: 0.06 })])],
      idle(t) { vane.rotation.y = 0.3 * Math.sin(t * 1.7); tail.rotation.z = 0.4 * Math.sin(t * 2.2); ch.rotation.z = -0.3 + 0.3 * Math.sin(t * 0.7) },
      play(t) {
        const gale = hold(t, 3.2, 3.8, 5.7, 6.2), a = part(t, 0.3, 3.4), b = ramp(t, 6.1, 7.6), down = ramp(t, 10.6, 13.3), k = lerp(lerp(START, 0.7, a) + 0.2 * b, START, down), v = track(Math.min(0.9, k)), w = track(Math.min(1, k + 0.1)), w2 = track(Math.min(1, k + 0.01))
        const walk = (a > 0 && a < 1) || (b > 0 && b < 1) || (down > 0 && down < 1), face = -Math.atan2(w2.z - v.z, w2.x - v.x), turn = Math.PI * (ramp(t, 10.1, 10.7) + ramp(t, 13.2, 13.9))
        // Fifty metres a second. The cow has become a flag. Afterwards they go down for the next can.
        cow.position.set(v.x + 0.2 * gale, v.y + 0.42 * gale + 0.05 * gale * Math.sin(t * 17), v.z); cow.rotation.set(0, lerp(face + turn, Math.PI + 0.25, gale), 0); body.rotation.set(0.25 * gale * Math.sin(t * 13), 0, 0.12 * gale * Math.sin(t * 19)); legs.forEach((l, i) => (l.rotation.z = gale > 0.3 ? 0.9 + 0.4 * Math.sin(t * 21 + i) : walk ? 0.5 * Math.sin(t * 9 + (i % 3 ? Math.PI : 0)) : 0)); tail.rotation.z = -1.4 * gale; ch.rotation.z = -0.3 + 0.35 * gale
        prof.g.position.set(w.x, w.y, w.z); prof.g.rotation.y = Math.atan2(w2.x - v.x, w2.z - v.z) - 2.2 * gale + turn; prof.walk(t * 9, walk ? 0.6 : 0); prof.armR.rotation.x = -1.4; prof.armL.rotation.x = -1.4 * gale; prof.g.rotation.x = -0.3 * gale
        a3.set(w.x, w.y + 0.17, w.z); b3.copy(cow.position); b3.y += 0.18; b3.x -= 0.12 * gale; b3.sub(a3); rope.position.copy(a3); rope.scale.y = Math.max(TINY, b3.length()); rope.quaternion.setFromUnitVectors(up, b3.normalize())
        wind.forEach(({ g, y, z }, i) => { const q = (t * 2.1 + i * 0.37) % 1; g.visible = gale > 0.1; g.position.set(lerp(-1.4, 1.6, q), y, z); g.scale.x = Math.max(TINY, Math.sin(q * Math.PI) * 1.5) }); vane.rotation.y = 0.12 * Math.sin(t * 20) * gale; vane.scale.x = 1 + 0.5 * gale
        kids.forEach((p, i) => { const q = hold(t, 7 + i * 0.35, 7.7 + i * 0.35, 9.7 + i * 0.3, 10.4 + i * 0.3), c = ramp(q, 0.5, 1); show(p.g, 0.36 * part(q, 0, 0.12)); p.g.position.x = lerp(-0.125, -0.2 + i * 0.13, q); p.g.position.z = lerp(0.01, 0.17 + 0.03 * i, q); p.walk(t * 10, q > 0 && q < 1 ? 0.6 : 0); p.g.rotation.y = 0.9; p.armR.rotation.x = -2.3 * hold(t, 8.2, 8.6, 9.4, 9.8); p.g.position.y = Y + 0.05 * c * Math.abs(Math.sin(t * 8 + i)) })
      },
      focus: 0.14, look: [0.25, 0.3, 0.3], photo: 4.8,
    })
  }
}
