import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Shared } from './stories'

const smoothTrip = (k: number) => lerp(k, ramp(k, 0, 1), 0.7)

/** The Halden Canal: the three locks at Ørje, and the steam tug on the lake below them. */
export function canal({ world: { kit, root, sound, sparks, secret, act }, G, skin, slate, wood, barn, size, spot }: Shared, SHELF: number, LOCK: { x: number; low: number; high: number; up: number }) {
  // ---------- the locks at Ørje ----------
  const lockY = G + SHELF, STEP = LOCK.up / 3, LONG = 0.86, locks = kit.live(root, LOCK.x, lockY, LOCK.low - 0.1), ashlar = '#a9a39b', wet2 = kit.water('#2f86ad', '#9bdcea')
  const floor = (i: number) => 0.03 + i * STEP // the water, from the lower lake (0) to the upper (3)
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { kit.box(locks, ashlar, 0.17, floor(i + 1) + 0.18, LONG, s * 0.36, -0.12, -LONG * (i + 0.5)); kit.box(locks, '#c4beb4', 0.2, 0.04, LONG + 0.01, s * 0.36, floor(i + 1) + 0.05, -LONG * (i + 0.5)) }
  const pools = [0, 1, 2].map((i) => { const g = kit.live(locks, 0, 0, -LONG * (i + 0.5)); kit.box(g, wet2, 0.56, 0.02, LONG); return g })
  const gates = [0, 1, 2, 3].map((i) => [-1, 1].map((s) => { const g = kit.live(locks, s * 0.28, 0, -LONG * i), low = floor(Math.max(0, i - 1)) - 0.06, high = floor(Math.min(3, i + 1)) + 0.09; kit.box(g, '#6b4a35', 0.29, high - low, 0.045, -s * 0.14, low, 0); kit.box(g, '#f3ede0', 0.56, 0.035, 0.045, s * 0.02, high, 0); return { g, s } })) // each with a long white beam to push
  kit.house(locks, barn, 1.0, -1.5, { w: 0.4, d: 0.5, h: 0.32, y: 0.32, roof: slate, turn: -0.4 }); kit.flag(locks, -0.72, 0.42, -2.1, { h: 0.9 })
  const canoe = kit.live(locks); kit.ball(canoe, '#d8412f', 0.3, 0, 0.035, 0, 0.055, 0.085); kit.ball(canoe, '#8f2a1e', 0.24, 0, 0.065, 0, 0.03, 0.055)
  const crew = [['#3b7ea1', '#e0b04a', 0.12], ['#e9b23b', '#2b2024', -0.12]].map(([c, h, x]) => { const g = kit.live(canoe, x as number, 0.05, 0); g.rotation.y = Math.PI / 2; g.scale.setScalar(0.5); kit.lathe(g, c as string, [[0, 0], [0.12, 0], [0.09, 0.2], [0, 0.22]], 0, 0, 0, 10); kit.ball(g, skin, 0.09, 0, 0.3, 0); kit.ball(g, h as string, 0.093, 0, 0.325, -0.02, 0.078); const oar = kit.live(g, 0.1, 0.16, 0.08); kit.rod(oar, '#d9b27a', [-0.16, 0.2, 0], [0.2, -0.24, 0], 0.014); kit.box(oar, '#d9b27a', 0.08, 0.14, 0.02, 0.22, -0.34, 0); return { g, oar } })
  const keeper = kit.person(locks, 0.62, 0, 0, { coat: '#2f4468', trousers: '#2b2d36', hat: '#23283a', hair: '#8c8c8c', size: 0.62 })
  // Seconds: into chamber i, up, and on. Then the last gate and out on the lake.
  const ENTER = [0.9, 3.8, 6.7], CLOSE = 0.9, FILL = 1.25, RISE = 1.35, OUT = 9.6
  act('canal', locks, {
    seconds: 13,
    cues: [[0.2, () => sound.tune('67:.5 71:.5 74', { bpm: 200, voice: 'wood', vol: 0.14 })], ...ENTER.flatMap((s, i): [number, () => void][] => [[s + CLOSE, () => sound.glide(170, 120, { dur: 0.4, type: 'sawtooth', vol: 0.035 })], [s + FILL, () => { sound.hiss({ from: 500, to: 1500, dur: RISE, vol: 0.17 }); sound.glide(220 + i * 70, 440 + i * 140, { dur: RISE, vol: 0.05 }); sparks.burst(spot(locks, 0, floor(i) + 0.05, -LONG * (i + 1) + 0.08), { n: 14, colors: ['#ffffff', '#bfeaf5'], up: 0.7, speed: 0.3, gravity: 3, size: 0.05 }) }]]), [OUT + 0.5, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 210, voice: 'glass' })]],
    play(t) {
      let z = 0.55, y = floor(0)
      ENTER.forEach((s, i) => { z = lerp(z, -LONG * (i + 0.5), ramp(t, s, s + CLOSE)); y += STEP * ramp(t, s + FILL, s + FILL + RISE) })
      z = lerp(z, -LONG * 3 - 0.75, ramp(t, OUT, OUT + 1.4)); const home = ramp(t, 11.5, 12.6); size(canoe, 1 - hold(t, 11.3, 11.6, 11.7, 12)); if (t > 11.65) { z = 0.55; y = floor(0) }
      canoe.position.set(0, y + 0.008 * Math.sin(t * 4), z); canoe.rotation.y = Math.PI / 2; void home
      pools.forEach((g, i) => (g.position.y = floor(i) - 0.0 + STEP * hold(t, ENTER[i] + FILL, ENTER[i] + FILL + RISE, (ENTER[i + 1] ?? OUT) + 1.2, (ENTER[i + 1] ?? OUT) + 2.2)))
      gates.forEach((pair, i) => { const at = ENTER[i] ?? OUT, k = hold(t, at - 0.35, at, at + CLOSE, at + CLOSE + 0.35); pair.forEach(({ g, s }) => (g.rotation.y = s * 1.35 * k)) })
      crew.forEach(({ g, oar }, i) => { const go = Math.max(...[...ENTER, OUT].map((s) => hold(t, s, s + 0.15, s + 0.8, s + 1))); oar.rotation.x = 0.7 * Math.sin(t * 9 + i) * go; g.position.y = 0.05 + 0.05 * hop(t, 10.6 + i * 0.15, 11 + i * 0.15) })
      const who = [...ENTER, OUT].findLastIndex((s) => t > s - 0.8), i = Math.max(0, who), at = [...ENTER, OUT][i], from = Math.max(0, i - 1), walk = ramp(t, at - 0.9, at - 0.4) * (t > 0 ? 1 : 0), end = ramp(t, 11.6, 12.8), u = lerp(lerp(from, i, walk), 0, end)
      keeper.g.position.set(0.56, 0.09 + floor(Math.min(3, u + 0.4)) - 0.03, -LONG * u + 0.12); keeper.g.rotation.y = walk > 0 && walk < 1 ? Math.PI : end > 0 && end < 1 ? 0 : -Math.PI / 2; keeper.walk(t * 13, 0.6 * (hop(walk, 0, 1) + hop(end, 0, 1))); const push = hold(t, at - 0.4, at - 0.2, at + 1.2, at + 1.4) * (t > 0 ? 1 : 0); keeper.armL.rotation.x = keeper.armR.rotation.x = -1.4 * push
    },
    focus: 0.11, look: [0, 0.5, -1.3], photo: 5.9,
  })
  // ---------- the oldest apprentice's place ----------
  // The steam tug Engebret Soot from 1862, with a raft of logs. The one with the shovel is fifteen.
  const tug = kit.live(root), engine = kit.live(tug), raft = kit.live(root), roundLake = new T.CatmullRomCurve3([[17.15, -9.35], [17.6, -8.9], [17.95, -8.3], [17.6, -7.5], [17.2, -8], [16.75, -8.6], [16.7, -9.15]].map(([x, z]) => new T.Vector3(x, lockY + 0.05, z)), true)
  kit.area(engine, '#2b2d36', [[-0.42, -0.1], [-0.34, -0.14], [0.2, -0.14], [0.45, 0], [0.2, 0.14], [-0.34, 0.14], [-0.42, 0.1]], { soft: false, y: -0.03, h: 0.12 }); kit.area(engine, '#c8372d', [[-0.43, -0.1], [-0.35, -0.145], [0.2, -0.145], [0.47, 0], [0.2, 0.145], [-0.35, 0.145], [-0.43, 0.1]], { soft: false, y: 0.075, h: 0.025 }); kit.area(engine, '#c99a63', [[-0.38, -0.1], [0.18, -0.11], [0.38, 0], [0.18, 0.11], [-0.38, 0.1]], { soft: false, y: 0.09, h: 0.02 })
  kit.box(engine, '#fffdf6', 0.2, 0.17, 0.17, 0.05, 0.1, 0); kit.box(engine, kit.window, 0.205, 0.06, 0.175, 0.05, 0.18, 0); kit.box(engine, wood, 0.25, 0.02, 0.2, 0.05, 0.27, 0); kit.disk(engine, '#22202b', 0.042, 0.34, -0.13, 0.1, 0); kit.disk(engine, '#e2b04a', 0.047, 0.03, -0.13, 0.36, 0)
  const youth = kit.person(engine, -0.29, 0.1, 0, { coat: '#3b6ea5', trousers: '#3b6ea5', hair: '#e0b04a', size: 0.5, turn: Math.PI / 2 }), shovel = kit.live(youth.armR, 0.03, -0.14, 0.03); kit.rod(shovel, '#8a6238', [0, 0.1, 0], [0, -0.22, 0], 0.014); kit.box(shovel, '#5b646b', 0.1, 0.12, 0.02, 0, -0.32, 0); kit.ball(youth.head, '#22202b', 0.03, 0.05, 0.05, 0.065)
  for (let i = 0; i < 6; i++) kit.rod(raft, i % 2 ? '#9b6b45' : '#b58358', [-0.3 - (i % 3) * 0.03, 0.01, -0.13 + i * 0.052], [0.3 - (i % 2) * 0.05, 0.01, -0.13 + i * 0.052], 0.026)
  const voyage = (u: number) => { const on = (g: T.Object3D, k: number) => { const v = ((k % 1) + 1) % 1, p = roundLake.getPointAt(v), d = roundLake.getTangentAt(v); g.position.copy(p); g.rotation.y = Math.atan2(-d.z, d.x) }; on(tug, u); on(raft, u - 0.205) }
  const chug = (k = 1) => sparks.burst(spot(engine, -0.13, 0.46, 0), { n: Math.round(5 * k), colors: ['#5b5a62', '#8a8890', '#ffffff'], up: 0.8, speed: 0.14, gravity: -0.4, life: 1.4, size: 0.07 })
  let puffs = 0
  secret('steamer', tug, {
    seconds: 11,
    cues: [...[0.4, 1, 1.6].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1800, to: 900, dur: 0.12, vol: 0.1 }); sound.note(43, { voice: 'wood', dur: 0.08, vol: 0.12 }) }]), [2.3, () => { sound.note(72, { voice: 'organ', dur: 0.5, vol: 0.12 }); sound.note(76, { voice: 'organ', dur: 0.5, vol: 0.09 }); chug(3) }], ...Array.from({ length: 18 }, (_, i): [number, () => void] => [3 + i * (0.5 - i * 0.007), () => { sound.hiss({ from: 700, to: 300, dur: 0.12, vol: 0.09 }); sound.note(i % 2 ? 36 : 41, { voice: 'wood', dur: 0.08, vol: 0.13 }); chug() }]), [10, () => { sound.note(72, { voice: 'organ', dur: 0.2, vol: 0.12 }); sound.note(72, { voice: 'organ', dur: 0.6, vol: 0.12, delay: 0.3 }) }]],
    play(t) {
      const s = t === 0 ? 0 : smoothTrip(part(t, 2.7, 10.4)); voyage(0.42 + s); engine.position.y = 0.012 * Math.sin(t * 7) * hold(t, 2.4, 3, 10, 10.6); const dig = Math.max(...[0.1, 0.7, 1.3].map((k) => hop(t, k, k + 0.55)), hold(t, 3, 3.3, 9.6, 10) * Math.max(0, Math.sin(t * 5))); youth.armR.rotation.set(-0.5 - 0.9 * dig, 0, 0); youth.armL.rotation.set(-0.4 - 0.7 * dig, 0, 2.6 * -hold(t, 10.1, 10.3, 10.7, 11)); youth.g.rotation.y = Math.PI / 2 + 0.7 * dig
    },
    idle(t, dt) { voyage(0.42); engine.position.y = 0.008 * Math.sin(t * 1.6); engine.rotation.x = 0.02 * Math.sin(t * 1.1); if ((puffs += dt) > 1.7) { puffs = 0; chug(0.8) } },
    focus: 0.1, look: tug, photo: 6,
  })
}
