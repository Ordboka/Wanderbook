// Morgedal: Sondre Norheim, three telemark turns, a barn roof and one telemark landing.
import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { doll, limb, show } from '../more-romsdal/parts'
import { farmer } from './cast'
import { RUN } from './land'

type Cue = [number, () => void]
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** The slope itself is part of the ground, see RUN in land.ts. */
export function norheim({ kit, root, sound, sparks, act }: World3D, height: (x: number, z: number) => number) {
  const SIZE = 0.8, [BACK, FRONT] = RUN.barn, START = 0.14, LIP = FRONT + 0.1, LAND = 3, STOP = 3.24, [ox, oz] = RUN.at(1.8), hill = kit.live(root, ox, height(ox, oz), oz), oy = hill.position.y
  /** A spot on the slope, seen from the group. */
  const on = (s: number, side = 0, over = 0) => { const [x, z] = RUN.at(s, side); return V(x - ox, height(x, z) + over - oy, z - oz) }

  // ---------- the barn, dug into the slope, so that you can ski straight on to the roof ----------
  const FLOOR = 1.13, DECK = 0.42, deep = FRONT - BACK, barn = kit.group(hill, ...(() => { const [x, z] = RUN.at(FRONT); return [x - ox, FLOOR - oy, z - oz] as const })()); barn.rotation.y = RUN.turn
  for (let i = 0; i < 5; i++) kit.box(barn, i % 2 ? '#7a5238' : '#6b4631', 0.74 + (i % 2) * 0.015, 0.09, deep, 0, -0.08 + i * 0.088, -deep / 2)
  kit.box(barn, '#4a3426', 0.2, 0.25, 0.02, -0.12, 0, 0.008); kit.box(barn, '#a8743f', 0.24, 0.025, 0.025, -0.12, 0.25, 0.01); kit.box(barn, kit.window, 0.12, 0.1, 0.02, 0.18, 0.12, 0.01)
  kit.box(barn, '#8a5a36', 0.88, 0.035, deep + 0.18, 0, DECK - 0.095, -deep / 2 + 0.01); kit.box(barn, '#f7fafb', 0.86, 0.065, deep + 0.26, 0, DECK - 0.065, -deep / 2 - 0.03)
  for (let i = 0; i < 6; i++) { const c = kit.cone(barn, '#d5ebf5', 0.014, 0.05 + 0.05 * dice(i, 4), -0.36 + i * 0.145, DECK - 0.095, 0.085, 5); c.rotation.x = Math.PI; }

  // ---------- his way down ----------
  const roof = FLOOR + DECK - oy, WIGGLE = 1.58, snake = (s: number) => { const p = part(s, START, START + WIGGLE); return 0.44 * Math.sin(3 * Math.PI * p) * hold(p, 0, 0.14, 0.86, 1) }
  const way = new T.CatmullRomCurve3(Array.from({ length: 61 }, (_, i) => { const s = lerp(START, LIP, i / 60), p = on(s, snake(s), 0.03); if (s > BACK - 0.12) p.y = lerp(p.y, roof + 0.012, ramp(s, BACK - 0.12, BACK)); return p }), false, 'centripetal'); way.arcLengthDivisions = 400
  const from = on(LAND, 0, 0.03), to = on(STOP, 0, 0.03), lip = way.getPointAt(1)
  /** Where along the way each of the three turns is at its widest, and to which side. */
  const bends = [1, 3, 5].map((k) => { const s = START + (WIGGLE * k) / 6, p = on(s, snake(s), 0.03); let best = 0, d = 9; for (let i = 0; i <= 300; i++) { const q = way.getPointAt(i / 300).distanceTo(p); if (q < d) { d = q; best = i / 300 } } return { u: best, side: k === 3 ? -1 : 1, p } })
  // The track in the snow: two thin lines, drawn as he goes.
  const N = 220, groove = (points: (k: number) => T.Vector3, n: number) => {
    const pos: number[] = [], ix: number[] = [], ps = Array.from({ length: n + 1 }, (_, i) => points(i / n))
    ps.forEach((p, i) => { const a = ps[Math.max(0, i - 1)], b = ps[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l; for (const q of [-0.052, -0.022, 0.022, 0.052]) pos.push(p.x + dz * q, p.y, p.z - dx * q); if (i) { const k = i * 4 - 4; for (const o of [0, 2]) ix.push(k + o, k + o + 4, k + o + 1, k + o + 1, k + o + 4, k + o + 5) } })
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); const m = kit.mesh(kit.live(hill), g, '#9fc0dc'); m.userData.keep = true; return { m, n }
  }
  const down = groove((k) => way.getPointAt(k), N), out = groove((k) => from.clone().lerp(to, k), 12)
  const draw = ({ m, n }: typeof down, a: number, b: number) => { const i = Math.floor(a * n), j = Math.floor(b * n); m.visible = j > i; m.geometry.setDrawRange(i * 12, Math.max(0, j - i) * 12) }

  // ---------- everybody ----------
  const sondre = farmer(kit, hill); sondre.g.scale.setScalar(SIZE)
  const crowd = ([[2.88, 0.56, '#33405a', { hat: '#2b2430', hair: '#8a5a36' }, ['20'], 8.3], [3.24, 0.86, '#5f7a4a', { hair: '#d9a441', trousers: '#5b4a44' }, ['20'], 8.65], [2.88, -0.58, '#7a4f9a', { skirt: '#3a3450', scarf: '#c8372d', hair: '#e6e6ea' }, ['19½', '20'], 9]] as const).map(([s, side, coat, dress, marks, at]) => {
    const g = doll(kit, hill, coat, dress), arm = limb(kit, g, coat, -1), other = limb(kit, g, coat, 1), spot = on(s, side), look = on(LAND + 0.1).sub(spot), turn = Math.atan2(look.x, look.z) * 0.55
    g.scale.setScalar(SIZE); g.position.copy(spot); g.rotation.y = turn
    const card = kit.live(g, -0.1, 0.27, 0.18); kit.rod(card, '#c98a4a', [0, -0.04, 0], [0, 0.36, 0], 0.012); marks.forEach((m, i) => { const q = kit.sign(card, m, 0.24, 0, 0.47, i ? -0.012 : 0.012); q.rotation.y = i * Math.PI }); if (marks.length < 2) kit.box(card, '#e6d3a4', 0.38, 0.22, 0.008, 0, 0.36, 0)
    return { g, arm, other, card, at, spot, turn, strict: marks.length > 1 }
  })

  const GO = 1.2, ROOF = 6.1, DOWN = 7.2, HALT = 7.9, SECOND = 10, eye = kit.live(hill)
  /** How far down he is after `t` seconds. He slows a little in each turn. */
  const gone = (t: number) => { const k = part(t, GO, ROOF); return lerp(k ** 1.35, k, k) }
  const when = (u: number) => { let t = GO; while (gone(t) < u && t < ROOF) t += 0.02; return t }
  act('norheim', hill, {
    seconds: 12.4,
    cues: [...bends.map(({ u, p }): Cue => [when(u) - 0.25, () => { sound.hiss({ from: 2800, to: 900, dur: 0.7, vol: 0.12 }); sparks.burst(hill.localToWorld(p.clone()), { n: 16, colors: ['#ffffff', '#dfeef8'], up: 0.7, speed: 0.6, size: 0.04 }) }]),
      [ROOF, () => sound.glide(300, 720, { dur: 0.8, vol: 0.08 })], [DOWN, () => { sound.note(40, { voice: 'wood', vol: 0.28 }); sound.hiss({ from: 1800, to: 500, dur: 0.6, vol: 0.14 }); sparks.burst(hill.localToWorld(from.clone()), { n: 26, colors: ['#ffffff', '#dfeef8'], up: 1, speed: 0.8, size: 0.05 }) }],
      ...crowd.map(({ at }, i): Cue => [at, () => sound.note([72, 76, 70][i], { voice: 'wood', dur: 0.25, vol: 0.16 })]), [SECOND + 0.3, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(hill.localToWorld(to.clone().add(V(0, 0.5, 0))), { n: 34, colors: ['#ffd24a', '#c8372d', '#ffffff'], up: 1.6 }) }]],
    play(t) {
      const back = t > 11.6, here = back ? ramp(t, 11.7, 12.2) : 1 - ramp(t, 11.1, 11.5), u = back ? 0 : gone(t), g = sondre.g, air = back ? 0 : part(t, ROOF, DOWN), slide = back ? 0 : part(t, DOWN, HALT), flies = air > 0 && air < 1, landed = !back && t >= DOWN
      // Down the slope, over the roof, through the air, and out on the level.
      if (landed) g.position.lerpVectors(from, to, 1 - (1 - slide) ** 2); else if (flies) { g.position.lerpVectors(lip, from, air); g.position.y = lerp(lip.y, from.y, air * air) + 0.24 * hop(air, 0, 1) } else g.position.copy(way.getPointAt(u))
      const d = way.getTangentAt(Math.min(0.999, u)), steer = Math.atan2(d.x, d.z), tilt = Math.atan2(-d.y, Math.hypot(d.x, d.z)), straight = back || t === 0 ? 0 : ramp(t, ROOF - 0.35, ROOF)
      g.rotation.set(landed ? 0 : lerp(tilt, 0, straight), lerp(steer, RUN.turn, straight) + (landed ? 0.75 * ramp(slide, 0.15, 1) : 0), 0, 'YXZ') ; g.scale.setScalar(SIZE * Math.max(0.01, here)); g.visible = here > 0.01
      // One foot forward, one heel up, and the other way round in the next turn.
      const best = bends.map((b) => ({ b, k: back ? 0 : Math.max(0, 1 - Math.abs(u - b.u) / 0.15) })).reduce((a, b) => (b.k > a.k ? b : a)), turning = best.k * best.k * (3 - 2 * best.k), pose = back ? 0 : ramp(t, DOWN - 0.12, DOWN + 0.1) * (1 - ramp(t, 9.3, 9.7)), stand = hold(t, 0.2, 0.5, 0.9, 1.2), cheer = hold(t, SECOND + 0.3, SECOND + 0.6, 10.9, 11.2)
      sondre.kneel(Math.max(turning, pose, flies ? 0.25 : 0), turning > 0 ? best.b.side : 1); sondre.body.rotation.set(-0.04 * turning + (flies ? 0.35 * hold(air, 0, 0.25, 0.7, 1) : 0), 0, 0.24 * turning * best.b.side); sondre.body.position.y -= landed ? 0.03 * Math.abs(boing(t, DOWN, 14, 5)) : 0
      sondre.head.rotation.set(0, t < GO ? 0.5 * stand : landed ? -0.9 * hold(t, 9.1, 9.4, SECOND + 0.1, SECOND + 0.4) : 0, 0)
      const wide = Math.max(0.75 * turning, 1.45 * Math.max(pose, hold(air, 0, 0.3, 0.99, 1.01))); sondre.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? 1 : -1) * (0.12 + wide + (i ? 0 : 2.5 * stand) + (i ? 1.2 : 2.6) * cheer))); g.position.y += 0.05 * cheer * Math.abs(Math.sin(t * 8))
      // The track stays until the next snow, which comes rather soon.
      const wiped = back ? 1 : ramp(t, 11, 11.55); draw(down, wiped, u); draw(out, wiped, slide)
      crowd.forEach(({ g: who, arm, other, card, at, spot, turn, strict }, i) => {
        const k = hold(t, at, at + 0.3, 11, 11.3), glad = hold(t, SECOND + 0.3, SECOND + 0.6, 10.8, 11.1), gasp = hold(t, ROOF, ROOF + 0.25, DOWN + 0.1, DOWN + 0.5)
        arm.rotation.x = -1.35 * k; show(card, k > 0 ? pop(k) : 0); other.rotation.z = 2.5 * Math.max(glad, 0.8 * gasp)
        // Everybody looks at the one with the lowest mark, until she turns the card around. The cards face us all the time.
        const stare = strict ? 0 : hold(t, 9.3, 9.6, SECOND, SECOND + 0.3); who.rotation.y = turn - 0.8 * stare; card.rotation.y = 0.1 - who.rotation.y + (strict ? Math.PI * ramp(t, SECOND, SECOND + 0.35) : 0); who.position.copy(spot); who.position.y += 0.05 * glad * Math.abs(Math.sin(t * 8 + i)) + 0.06 * hop(t, DOWN + 0.1, DOWN + 0.45)
      })
      eye.position.copy(on(1, 0, 0.2)).lerp(on(2.75, 0, 0.3), hold(t, 3.4, 6.6, 11, 12.2))
    },
    idle(t) { sondre.head.rotation.y = 0.5 * Math.sin(t * 0.8); crowd.forEach(({ other }, i) => (other.rotation.z = 2.3 * hold((t + i * 2.1) % 7, 0.5, 0.8, 1.6, 1.9))) },
    focus: 0.075, look: eye, photo: 7.45,
  })
}
