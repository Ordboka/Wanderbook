import * as T from 'three'
import { bake, paint } from '@/engine/bake'
import { TAU, dice, hold, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, SUNRISE, type Cue } from '@/engine/party'
import { fire } from './shared'

// From the southern tip to the North Cape: high places by the sea, each within sight of the next.
const CHAIN: [lat: number, lon: number][] = [[58.05, 7.15], [58.45, 6.2], [59.05, 6.1], [59.75, 5.9], [60.4, 5.7], [61.1, 5.5], [61.85, 5.6], [62.45, 6.6], [63.05, 8.3], [63.75, 9.9], [64.6, 11.4], [65.5, 12.6], [66.4, 13.4], [67.3, 14.8], [68.2, 16.2], [69.05, 18], [69.7, 20], [70.2, 22.4], [70.75, 25.4]]
const shift = (tune: string, by: number) => tune.replace(/(\d+):/g, (_, n) => `${+n + by}:`)
// In the Hall of the Mountain King, by Grieg: on tiptoe first, then faster and faster.
const KING = ['47:.5 49:.5 50:.5 52:.5 54:.5 50:.5 54:1 53:.5 49:.5 53:1 52:.5 48:.5 52:1', '47:.5 49:.5 50:.5 52:.5 54:.5 50:.5 54:.5 59:.5 57:.5 54:.5 50:.5 54:.5 57:2']
const BPM = [134, 176, 226, 284, 340]

// The flag: 22 by 16, and what each colour is made of.
const WIDE = 22, HIGH = 16, flag = (x: number, y: number) => { const a = x >= 6 && x < 10, b = y >= 6 && y < 10; return (x >= 7 && x < 9) || (y >= 7 && y < 9) ? 2 : a || b ? 1 : 0 }

// Where the trolls come up: east of the country, some out of the Baltic Sea and some out of the ground next door. Big enough to be mountains later.
const SPRAY = ['#ffffff', '#a9ddec'], SOIL = ['#8a7560', '#a9b68f', '#6b5a48']
const TROLLS = [{ x: 6.5, z: -3.5, size: 9.5, dust: SPRAY }, { x: 0.8, z: 5.5, size: 6, dust: SPRAY }, { x: 11.6, z: -10.5, size: 6.6, dust: SOIL }, { x: -2.2, z: 11.6, size: 4, dust: SOIL }, { x: 16.4, z: -15.5, size: 4.4, dust: SOIL }, { x: 5.4, z: 4.6, size: 2.6, dust: SOIL }]

export default defineFinale({
  text: 'For more than 800 years, fires on mountain tops warned Norway of enemy ships: one guard lit his beacon, the next one saw it and lit his. Tonight they woke somebody else. Trolls are bad at watching the clock. The flag is 216 red cabins, 64 white sheep and 72 blue fish.',
  source: 'https://www.uis.no/en/museum-of-archaeology/archaeology/viking-beacons-militarism-in-northern-europe',

  show({ kit, root, sound, sparks, works, locate, facing, sky, reach, perform }) {
    const spots = CHAIN.map(([a, b]) => locate(a, b)), fires = spots.map((v) => {
      for (const a of [0, 1.05, 2.1]) kit.rod(root, '#6b4a35', [v.x - 0.22 * Math.cos(a), v.y - 0.03, v.z - 0.22 * Math.sin(a)], [v.x + 0.12 * Math.cos(a), v.y + 0.34, v.z + 0.12 * Math.sin(a)], 0.035)
      return fire(kit, root, v.x, v.y + 0.12, v.z, 1.5)
    })
    const bars: number[] = []
    let DAWN = 0.3
    for (const b of BPM) { bars.push(DAWN); DAWN += 480 / b }
    const STONE = DAWN + 1.5, WAKE = bars[2] - 1.2, FLAG = STONE + 2.6, UP = FLAG + 5.2, END = UP + 5.6, when = (i: number) => 0.5 + (WAKE + 0.6) * (i / (spots.length - 1)) ** 0.72

    // ---------- trolls: 1 tall, and then as big as they are ----------
    const trolls = TROLLS.map(({ x, z, size, dust }, i) => {
      const g = kit.live(root, x, 0, z), skins = ['#7d8a5c', '#8a7a5a', '#6f8468'], alive = kit.live(g), stone = kit.live(g)
      const build = (p: T.Object3D, rock: boolean) => {
        const skin = rock ? '#8d9095' : skins[i % 3], dark = rock ? '#74777d' : '#5b4a38', hair = rock ? '#9da0a4' : ['#3b2f26', '#a35a2a', '#d8cdb8'][i % 3], cloth = rock ? '#7f8288' : ['#8a3f2f', '#3f5f7a', '#6a4a7a'][i % 3]
        kit.lathe(p, skin, [[0, 0], [0.2, 0.02], [0.25, 0.18], [0.21, 0.38], [0.12, 0.5], [0, 0.52]], 0, 0.06, 0, 14)
        kit.lathe(p, cloth, [[0.235, 0], [0.262, 0.1], [0.255, 0.2], [0.2, 0.21]], 0, 0.1, 0, 14)
        const head = kit.live(p, 0, 0.56, 0.03)
        kit.ball(head, skin, 0.19, 0, 0.1, 0, 0.17, 0.17); kit.ball(head, skin, 0.055, 0, 0.07, 0.22, 0.05, 0.11)
        for (const s of [-1, 1]) {
          const ear = kit.cone(head, skin, 0.05, 0.2, s * 0.16, 0.12, 0, 6); ear.rotation.z = -s * 1.2
          kit.ball(head, rock ? '#a5a8ac' : kit.lit('#ffe27a'), 0.032, s * 0.075, 0.15, 0.145); if (!rock) kit.ball(head, '#1f1a14', 0.014, s * 0.075, 0.15, 0.174)
          kit.box(head, hair, 0.09, 0.022, 0.04, s * 0.075, 0.185, 0.145).rotation.z = -s * 0.25
        }
        kit.box(head, dark, 0.17, 0.02, 0.03, 0, -0.01, 0.15); kit.box(head, '#f3ecd6', 0.028, 0.05, 0.025, 0.05, -0.005, 0.165)
        for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, c = kit.cone(head, hair, 0.05, 0.17, 0.1 * Math.cos(a), 0.2, 0.09 * Math.sin(a) - 0.03, 5); c.rotation.set(0.7 * Math.sin(a), 0, -0.7 * Math.cos(a)) }
        const limb = (s: number, y: number, long: number, r: number, at: number) => { const l = kit.live(p, s * at, y, 0); kit.rod(l, skin, [0, 0, 0], [0, -long, 0], r); kit.ball(l, skin, r * 1.5, 0, -long, 0.02, r * 1.2, r * 1.7); return l }
        return { head, arms: [-1, 1].map((s) => limb(s, 0.45, 0.3, 0.05, 0.2)), legs: [-1, 1].map((s) => limb(s, 0.12, 0.16, 0.065, 0.11)) }
      }
      const parts = [build(alive, false), build(stone, true)]
      // What grows on a troll that stands still for long enough.
      const woods = kit.live(g); kit.ball(woods, '#f4f8fa', 0.17, 0, 0.8, -0.01, 0.07, 0.15)
      for (let k = 0; k < 9; k++) { const a = k * 2.4, y = 0.32 + 0.022 * k; kit.spruce(woods, 0.2 * Math.cos(a), 0.17 * Math.sin(a), 0.16, y, { snow: k > 5 }) }
      return { g, alive, stone, woods, parts, x, z, size, dust, up: WAKE + i * 0.4, away: END - 1.6 + i * 0.12 }
    })
    // ---------- what the flag is made of: one of each, about 1 big, facing us ----------
    const shape = (draw: (g: T.Group) => void) => { const g = new T.Group(); draw(g); bake(g); return (g.children[0] as T.Mesh).geometry }
    const cabin = shape((g) => {
      kit.cut(g, '#c8102e', [[-0.43, -0.48], [0.43, -0.48], [0.43, 0.1], [0, 0.44], [-0.43, 0.1]], 0.6)
      for (const s of [-1, 1]) { const roof = kit.box(g, '#a50d26', 0.6, 0.07, 0.7, s * 0.24, 0.26, 0); roof.rotation.z = -s * 0.67; kit.box(g, '#f4e9d8', 0.13, 0.15, 0.03, s * 0.2, -0.16, 0.3) }
    })
    const sheep = shape((g) => {
      kit.ball(g, '#ffffff', 0.4, 0, 0.02, 0, 0.35, 0.32)
      for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; kit.ball(g, '#f6f4ee', 0.17, 0.32 * Math.cos(a), 0.02 + 0.26 * Math.sin(a), 0.08) }
      kit.ball(g, '#4a403c', 0.1, 0, 0.06, 0.36, 0.13, 0.1); for (const s of [-1, 1]) { kit.ball(g, '#4a403c', 0.07, s * 0.13, 0.13, 0.32, 0.03, 0.03); kit.box(g, '#4a403c', 0.07, 0.16, 0.07, s * 0.16, -0.48, 0.05) }
    })
    const fish = shape((g) => {
      kit.ball(g, '#17409c', 0.42, 0.06, 0, 0, 0.36, 0.2)
      kit.cut(g, '#0f2f7d', [[-0.2, 0], [-0.5, 0.36], [-0.42, 0], [-0.5, -0.36]], 0.1)
      kit.ball(g, '#ffffff', 0.065, 0.27, 0.08, 0.16); kit.ball(g, '#101828', 0.032, 0.285, 0.08, 0.215)
    })
    const pieces = [cabin, sheep, fish].map((geometry, kind) => {
      const spots: { x: number; y: number; from: T.Vector3; go: number; seed: number }[] = []
      for (let x = 0; x < WIDE; x++) for (let y = 0; y < HIGH; y++) if (flag(x, y) === kind) {
        const seed = x * HIGH + y, [a, b] = CHAIN[Math.floor(dice(seed, 1) * CHAIN.length)], from = locate(a, b)
        // Cabins from the coast, sheep from the hills behind it, and fish from the sea outside.
        from.x += (kind === 0 ? 0.3 : kind === 1 ? 1.4 : -1.8) + 1.2 * (dice(seed, 2) - 0.5); from.z += 1.4 * (dice(seed, 3) - 0.5)
        spots.push({ x: x + 0.5 - WIDE / 2, y: y + 0.5 - HIGH / 2, from, seed, go: FLAG + 0.12 * x + 0.9 * dice(seed, 4) })
      }
      const mesh = new T.InstancedMesh(geometry, paint, spots.length)
      mesh.frustumCulled = false
      mesh.userData.ghost = true
      root.add(mesh)
      return { mesh, spots, kind }
    })
    const spot = new T.Object3D(), goal = new T.Vector3()
    const sun = kit.live(root)
    kit.ball(sun, kit.lit('#ffd98a'), reach * 0.1); kit.halo(sun, '#ffb45e', reach * 0.95, 0, 0, 0, { always: true, strength: 0.7 })

    const stomp = (at: number, i: number, loud = 1): Cue => [at, () => {
      const { x, z, size, dust } = trolls[i % trolls.length]
      sound.hiss({ from: 130, to: 45, dur: 0.22, vol: 0.2 * loud })
      sparks.burst([x, 0.2, z], { n: 16, colors: dust, up: 0.45 * size, speed: 0.35 * size, size: 0.02 * size, gravity: 7 })
    }]
    const steps: Cue[] = bars.slice(2).flatMap((from, k) => [0, 2, 4, 6].map((b, j) => stomp(from + (b * 60) / BPM[k + 2], j + k)))
    const chord = (...notes: number[]) => notes.forEach((n) => sound.note(n, { voice: 'organ', dur: 2.6, vol: 0.06 }))
    const mood: Cue[] = ['79 76 74 72 74 76', '79 76 74 72 74:.5 76:.5 74:.5 76:.5', '79 76 79 81 83 86', '84:3 79:1 76:1 79:1', '84:5'].map((tune, i) => [STONE + 1.4 + i * 2.1, () => { sound.tune(tune, { bpm: 172, voice: 'bell', vol: 0.13 }); if (i > 2) sound.tune(['84:3 88:3', '91:5'][i - 3], { bpm: 172, voice: 'brass', vol: 0.06 }); chord(...[[48, 55, 64], [48, 57, 64], [43, 55, 62], [48, 55, 60, 64], [36, 48, 55, 60, 64]][i]) }])
    const [south, west, north] = [spots[1], spots[7], spots[16]]
    return {
      seconds: END,
      cues: [
        ...spots.map((v, i): Cue => [when(i), () => {
          sound.hiss({ from: 500, to: 1500, dur: 0.5, vol: 0.09 })
          works.burst(v.clone().setY(v.y + 0.5), { n: 40, r: 1.1, colors: ['#ffb43a', '#ff7a2a'], size: 0.13, life: 1.1 })
          if (i) works.rocket(spots[i - 1].clone().setY(spots[i - 1].y + 0.6), v.clone().setY(v.y + 0.6), { rise: 0.25, size: 0.13, color: '#ffb43a' })
        }]),
        ...bars.map((at, i): Cue => [at, () => { sound.tune(shift(KING[i % 2], i > 2 ? 12 : 0), { bpm: BPM[i], voice: i > 1 ? 'brass' : 'wood', vol: i > 1 ? 0.07 : 0.2 }); if (i > 2) sound.tune(shift(KING[i % 2], -12), { bpm: BPM[i], voice: 'wood', vol: 0.12 }) }]),
        ...trolls.map((r, i): Cue => stomp(r.up + 0.3, i, 0.7)), ...steps,
        // Oh no.
        [DAWN, () => { sound.tune('59:.5 r:.5 47:3', { bpm: 200, voice: 'brass', vol: 0.12 }); sound.glide(900, 260, { dur: 1.2, vol: 0.05 }) }],
        ...trolls.map(({ x, z, size }, i): Cue => [STONE + i * 0.16, () => { sound.hiss({ from: 900, to: 90, dur: 0.35, vol: 0.2 }); sound.note(38 + i * 2, { voice: 'wood', dur: 0.3, vol: 0.2 }); sparks.burst([x, size * 0.5, z], { n: 34, colors: ['#b9bcc0', '#8d9095', '#dcdcd8'], up: size * 0.3, speed: size * 0.4, size: 0.025 * size, spread: size * 0.2 }) }]),
        ...mood, [UP, () => { perform(); sound.hiss({ from: 300, to: 900, dur: 0.6, vol: 0.12 }) }],
        ...Array.from({ length: 22 }, (_, x): Cue => [FLAG + 1.6 + x * 0.14, () => { sound.note([48, 50, 52, 55, 57, 60][x % 6] + 12, { voice: 'wood', dur: 0.12, vol: 0.08 }) }]),
        ...trolls.map((r, i): Cue => [r.away, () => { sound.hiss({ from: 300, to: 90, dur: 0.8, vol: 0.09 }); sparks.burst([TROLLS[i].x, 0.2, TROLLS[i].z], { n: 20, colors: r.dust, up: 2, speed: 1.6, size: 0.1 }) }]),
      ],
      shots: [
        { at: 0, pitch: 34, near: 0.32, target: [south.x, 0.5, south.z] }, { at: 1.5, pitch: 34, near: 0.32, target: [south.x, 0.5, south.z] },
        { at: WAKE * 0.62, turn: -10, pitch: 32, near: 0.38, target: [west.x, 0.5, west.z] }, { at: WAKE - 0.2, turn: -6, pitch: 28, near: 0.46, target: [north.x - 2, 1, north.z + 3] },
        { at: WAKE + 1.8, turn: 8, pitch: 15, near: 0.62, target: [6, 4, -3] }, { at: DAWN - 0.4, turn: -14, pitch: 13, near: 0.56, target: [6, 4.5, -3] },
        { at: STONE + 1.5, turn: -4, pitch: 11, near: 0.64, target: [5, 5.5, -3] },        { at: FLAG + 0.6, turn: 0, pitch: 20, near: 0.9 }, { at: UP - 0.5, turn: 0, pitch: 13, near: 0.96 }, { at: END, turn: 0, pitch: 15, near: 1 },
      ],
      light: (t) => { const day = 0.6 * ramp(t, DAWN - 0.2, STONE + 0.6) + 0.4 * ramp(t, FLAG, FLAG + 3.5); return { night: 1 - day, ...SUNRISE, much: Math.sin(Math.PI * Math.min(1, day * 0.85)) * (1 - ramp(t, FLAG + 1.5, UP)) } },
      play(t) {
        fires.forEach((f, i) => f.grow(pop(part(t, when(i), when(i) + 0.4)) * (1 - ramp(t, FLAG, FLAG + 2)), t))
        // Beats since the music began, so that the feet keep time.
        const bar = Math.max(0, bars.findLastIndex((b) => b <= t)), beat = t < DAWN ? bar * 8 + ((t - bars[bar]) * BPM[bar]) / 60 : bars.length * 8, front = facing()
        trolls.forEach(({ g, alive, stone, woods, parts, x, z, size, up, away }, i) => {
          const rise = pop(part(t, up, up + 0.9)), rock = t >= STONE + i * 0.16, fear = ramp(t, DAWN + 0.1, DAWN + 0.5), wild = ramp(t, bars[2], bars[4]), dance = part(t, up + 0.6, up + 1.2) * (1 - fear), b = beat * Math.PI + (i % 2) * Math.PI
          g.visible = t > up && t < away + 0.9
          g.scale.setScalar(size * Math.max(0.01, 1 - ramp(t, away, away + 0.9)))
          const step = Math.sin(b / 2), jump = Math.abs(Math.cos(b / 2)) * lerp(0.03, 0.12, wild) * dance
          g.position.set(x + 0.12 * size * Math.sin(b / 4) * dance, (rise - 1) * size * 0.95 + jump * size, z)
          g.rotation.set(0, front + 0.5 * Math.sin(b / 4) * dance + (i === 0 ? 0 : 0.3 * dice(i) - 0.15) + (rock ? 0 : fear * 0.9), 0.13 * step * dance)
          alive.visible = !rock; stone.visible = rock
          const grow = pop(part(t, STONE + 2.2 + i * 0.2, STONE + 3 + i * 0.2)); woods.visible = grow > 0.02; woods.scale.setScalar(Math.max(0.01, grow))
          // They turn to stone just as they were: hands up against the light.
          for (const { head, arms, legs } of parts) {
            head.rotation.set(-0.12 * fear, 0.35 * step * dance, 0.2 * Math.cos(b / 2) * dance)
            arms.forEach((a, k) => { const s = k ? 1 : -1; a.rotation.set(-1.9 * fear * (k === i % 2 ? 1 : 0.5), 0, s * (0.35 + (1.7 + 0.8 * Math.sin(b / 2 + k * Math.PI)) * dance * lerp(0.6, 1, wild) + 0.5 * fear)) })
            legs.forEach((l, k) => l.rotation.set(-0.9 * Math.max(0, k ? step : -step) * dance, 0, 0))
          }
        })
        const low = sky(-1, 0.4), size = Math.min(reach * 0.52, low.distanceTo(sky(1, 0.4)) * 0.62) / HIGH, mid = low.lerp(sky(1, 0.4), 0.5), side = sky(1, 0).sub(sky(-1, 0)).normalize(), near = new T.Vector3().crossVectors(side, new T.Vector3(0, 1, 0))
        for (const { mesh, spots, kind } of pieces) {
          mesh.visible = t > FLAG
          if (!mesh.visible) continue
          spots.forEach(({ x, y, from, go, seed }, i) => {
            const k = part(t, go, go + 1.7), e = ramp(k, 0, 1), air = Math.sin(Math.PI * k), out = (x + WIDE / 2) / WIDE, wave = 0.6 * x - t * 3.6 + y * 0.12, wind = (0.25 + 0.75 * out) * ramp(t, UP - 0.8, UP + 0.6)
            // It flies like cloth: hardly at the pole, and more the further out you get.
            goal.copy(mid).addScaledVector(side, x * size).addScaledVector(near, Math.sin(wave) * size * 1.5 * wind)
            goal.y += (y + 0.45 * Math.sin(wave + 0.8) * wind) * size
            spot.position.lerpVectors(from, goal, e).addScaledVector(near, air * reach * 0.25)
            spot.position.y += air * reach * 0.12 * (0.5 + dice(seed, 5))
            spot.rotation.set(air * 5 * (dice(seed, 6) - 0.5), front - 0.5 * Math.cos(wave) * wind + air * 6 * (dice(seed, 7) - 0.5), kind === 2 ? 0.15 * Math.sin(t * 6 + seed) : air * 2 * (dice(seed, 8) - 0.5))
            spot.scale.setScalar(Math.max(0.001, pop(part(k, 0, 0.2)) * size * 1.04 * (1 - ramp(t, END - 0.8 + 0.4 * out, END - 0.4 + 0.4 * out))))
            spot.updateMatrix()
            mesh.setMatrixAt(i, spot.matrix)
          })
          mesh.instanceMatrix.needsUpdate = true
        }
        const high = ramp(t, DAWN - 0.3, STONE + 7), right = sky(1, 0).sub(sky(-1, 0)).normalize()
        sun.position.copy(sky(0.42, lerp(-0.75, 0.12, high))).addScaledVector(new T.Vector3(0, 1, 0).cross(right), reach * 1.3)
        sun.visible = t > DAWN - 0.3
        sun.scale.setScalar(1 - 0.98 * hold(t, FLAG, FLAG + 2, END, END + 1))
      },
    }
  },
})
