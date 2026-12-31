import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import { reindeer } from '../../shared'
import place from './location'
import { BESSVATNET, BLUE, BOVRA as bovra, BYGDIN, DOME, GALDHO, GJENDE, GREEN, LOW, MORKI, R, STOREN, VAGAVATNET, at as real, away, crest, ground, mountains } from './terrain'

export default defineScene(place, {
  view: { yaw: 18, pitch: 38, distance: 47, target: [-0.6, 0.8, 0.6], portrait: { yaw: 14, pitch: 48, distance: 41, target: [0, 1.5, 1.5] } },
  outside: {},
  sky: { day: ['#5fa9dd', '#e9f3f3'] },
  air: ['gale', 'plover', 'river'],
  nearby: { vettis: 'waterfall', gjendine: 'goats', cheese: 'goats', stave: 'bell', cabin: 'fire', plough: 'car' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    kit.island(root, { r: R, top: '#8a9d5c', soil: '#7d6650', rock: '#6f7178' })
    mountains(kit, root)
    for (const [l, deep, light] of [[GJENDE, '#1f9c7c', '#7fe0bd'], [BESSVATNET, '#1c4fae', '#4f8ade'], [BYGDIN, '#2a7fa0', '#7cc9d8'], [VAGAVATNET, '#2f9a94', '#8fdccb']] as const) {
      const ends = ([[0, 1], [l.line.length - 1, l.line.length - 2]] as const).map(([a, b]): P2 => { const [x, z] = l.line[a], [u, v] = l.line[b], k = (l.half * 0.65) / Math.hypot(x - u, z - v); return [x + (x - u) * k, z + (z - v) * k] })
      kit.path(root, kit.water(deep, light), [ends[0], ...l.line, ends[1]], l.half * 2.25, { y: l.level })
    }

    // ---------- small helpers ----------
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const spot = (g: T.Object3D, x = 0, y = 0, z = 0) => g.localToWorld(V(x, y, z))
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    /** A walk over the hills. */
    const trail = (pts: P2[]) => new T.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0, z)))
    const put = (g: T.Object3D, c: T.CatmullRomCurve3, k: number, { beast = false, back = false, lift = 0 } = {}) => {
      const p = c.getPointAt(Math.min(1, Math.max(0, k))), d = c.getTangentAt(Math.min(1, Math.max(0, k))), s = back ? -1 : 1
      g.position.set(p.x, ground(p.x, p.z) + lift, p.z)
      g.rotation.y = beast ? -Math.atan2(d.z * s, d.x * s) : Math.atan2(d.x * s, d.z * s)
    }
    /** What somebody says, on a board above them. */
    const say = (p: T.Object3D, text: string, h: number, x: number, y: number, z: number, ink = '#33251d') => {
      const g = kit.live(p, x, y, z), s = kit.sign(g, text, h, 0, 0, 0, { ink })
      s.rotation.x = -0.5; g.rotation.y = 0.26 - p.rotation.y
      const m = s.material as T.MeshStandardMaterial
      if (m.map) { m.emissive = new T.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.35 }
      g.visible = false
      return g
    }
    type Dress = { trousers?: string; hair?: string; hat?: string; skirt?: string; pack?: string }
    /** A person in one piece: cheap in a crowd, free when still. */
    const doll = (p: T.Object3D, coat: string, { trousers = '#3a4660', hair = '#6d4630', hat, skirt, pack }: Dress = {}, still = false) => {
      const g = still ? kit.group(p) : kit.live(p)
      if (skirt) kit.lathe(g, skirt, [[0, 0], [0.13, 0], [0.09, 0.17], [0, 0.2]], 0, 0.01, 0, 10)
      else for (const s of [-1, 1]) kit.box(g, trousers, 0.065, 0.18, 0.08, s * 0.045, 0, 0)
      kit.lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 10)
      kit.ball(g, '#f0c09a', 0.09, 0, 0.43, 0); kit.ball(g, hat ?? hair, 0.094, 0, 0.455, -0.022, 0.08)
      for (const s of [-1, 1]) { kit.ball(g, '#241d2b', 0.012, s * 0.034, 0.435, 0.084); kit.rod(g, coat, [s * 0.08, 0.32, 0], [s * 0.12, 0.19, 0.03], 0.027) }
      if (pack) { kit.box(g, pack, 0.17, 0.24, 0.1, 0, 0.17, -0.13); kit.rod(g, '#e8d9b0', [-0.1, 0.44, -0.13], [0.1, 0.44, -0.13], 0.035) }
      return g
    }
    const rucksack = (g: T.Object3D, c: string) => { kit.box(g, c, 0.19, 0.27, 0.12, 0, 0.14, -0.14); kit.rod(g, '#e8d9b0', [-0.12, 0.45, -0.14], [0.12, 0.45, -0.14], 0.04) }
    const stones = (p: T.Object3D, x: number, y: number, z: number, k = 1) => { for (const [h, r] of [[0.05, 0.15], [0.14, 0.12], [0.22, 0.09]]) kit.ball(p, h > 0.1 && h < 0.2 ? '#aaa79f' : '#96948f', r * k, x + 0.02 * k * Math.sin(h * 40), y + h * k, z, 0.065 * k, r * 0.85 * k) }
    const wind = (vol = 0.1, dur = 2) => sound.hiss({ from: 350, to: 750, dur, vol })

    // ---------- the valley ----------
    /** A ribbon that follows the ground. */
    const drape = (color: string, pts: P2[], width: number, lift = 0.03) => {
      const c = trail(pts), n = pts.length * 12, pos: number[] = [], tone = new T.Color(color), col: number[] = []
      const rim = (i: number) => { const v = c.getPointAt(i / n), d = c.getTangentAt(i / n); return [-1, 1].map((s) => { const x = v.x - (s * d.z * width) / 2, z = v.z + (s * d.x * width) / 2; return [x, Math.max(ground(x, z), ground(v.x, v.z)) + lift, z] }) }
      for (let i = 0; i < n; i++) { const [a, b] = rim(i), [e, f] = rim(i + 1); for (const v of [a, b, e, b, f, e]) { pos.push(...v); col.push(tone.r, tone.g, tone.b) } }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    // The Sjoa leaves Gjende at Gjendesheim and runs down Sjodalen, to the north-east.
    const river: P2[] = [[9.4, 6.9], [10.05, 6.1], [10.4, 4.6], [10.9, 3.1], [12.2, 1.4], [14, 0.2], [15.7, -0.8]]
    // In the north the Bøvra comes down Bøverdalen and meets the Otta at Lom, and together they run into Vågåvatnet. In the west the Utla, below Vettisfossen.
    const otta: P2[] = [[-9.6, -12.4], [-7.2, -11.6], [-4.2, -12], [-1.2, -11.3], [1.5, -11.6], [3.4, -11.2]], utla: P2[] = [[-8.9, 10.55], [-9.3, 11.1], [-10.4, 11.3], [-11.1, 11.2]]
    const rivers = [river, otta, bovra, utla]
    const r51: P2[] = [[15.7, 0.8], [13.6, 1.9], [12, 3.1], [11.05, 4.7], [10.8, 6.8], [11, 8.6], [10.6, 10.2], [9.1, 11.8], [7.2, 12.9], [5.8, 13.8], [5.3, 14.9]], r55: P2[] = [[10.6, -11.8], [9.2, -11.35], [7.5, -10.65], [6.1, -9.5], [5.3, -7.4], [3.6, -6.15], [1.4, -6.6], [-0.4, -7.1], [-1.7, -8], [-3, -8.7], [-4.8, -9], [-7.6, -7], [-9.2, -3.6], [-8.9, -0.6], [-8.3, 1.4]]
    const over: P2[] = [[-11.7, 3.05], [-12.6, 2.75], [-13.9, 2.35], [-15.7, 2.2]], lane2: P2[] = [[1.55, -6.55], [1.75, -7.35], [2.1, -8.3], [2.35, -9.6], [2.35, -10.8], [2.3, -11.9], [2.8, -12.6], [5, -12.75], [6.8, -12.7]]
    kit.path(root, kit.water('#3f9db0', '#c4ecee'), river, 0.5, { y: LOW + 0.13 })
    kit.path(root, kit.water('#3f9db0', '#c4ecee'), otta, 0.42, { y: LOW + 0.13 }); kit.path(root, kit.water('#5fb3b8', '#d4f2f0'), bovra, 0.3, { y: LOW + 0.135 }); kit.path(root, kit.water('#4aa3b0', '#d4f2f0'), utla, 0.4, { y: LOW + 0.13 })
    // The Bessa, the brook that falls from the blue lake.
    kit.tube(root, '#eaf7fb', [10, 10.2, 10.4, 10.6, 10.8, 11].map((x, i): P3 => [x, i ? Math.min(BLUE, ground(x, 1.3 + i * 0.22) + 0.03) : BLUE - 0.02, 1.3 + i * 0.22]), 0.11)
    // Road 51 past Gjendesheim, and road 55 from Lom through Bøverdalen and over Sognefjellet.
    drape('#cfc4a6', r51, 0.26)
    drape('#cfc4a6', r55, 0.24); drape('#cfc4a6', over, 0.24); drape('#cfc4a6', lane2, 0.16)
    drape('#7cc0cb', [[-10.6, -1.6], [-10.2, -3], [-10.3, -4.6], [-9.6, -6.3]], 0.16)
    // Two bridges at Lom: over the Bøvra between the bakery and the church, and over the Otta.
    kit.box(root, '#8d6f52', 0.26, 0.05, 0.9, 2.31, LOW + 0.2, -11.45); kit.box(root, '#8d6f52', 0.27, 0.05, 0.62, 1.74, LOW + 0.19, -7.33).rotation.y = 0.25
    kit.house(root, '#e9d9b4', 6.7, 13.9, { w: 0.5, d: 0.75, h: 0.42, turn: -0.5, y: ground(6.7, 13.9) - 0.08, roof: '#6a5a50' }) // the old mountain hotel at the end of Bygdin
    const home = (c: string, lat: number, lon: number, dx: number, dz: number, w = 0.6) => { const [x, z] = real(lat, lon); kit.house(root, c, x + dx, z + dz, { w, d: w * 1.2, h: 0.42, y: ground(x + dx, z + dz) - 0.1, roof: '#6f8f4e' }) }
    home('#7a4a34', 61.4938, 8.8129, 0.8, 0.3, 0.62) // Gjendesheim
    home('#a34a32', 61.4906, 8.6295, -0.6, 0.35, 0.5) // Memurubu
    home('#7a4a34', 61.4514, 8.4875, -1.1, 0.6, 0.5) // Gjendebu
    // The church stands in the corner between the two rivers, a little further west than the scale says, so that the Bøvra has room to pass.
    const LX = 0.34, LZ = -9.94, [GX, GZ] = [12.3, -3.7], [FX, FZ] = [12.7, 5.7], [CX, CZ] = [-7.2, 4.4], [NX, NZ] = [0.9, 11.2]
    /** Lom, and the farms in the valleys: colour, x, z, turn. */
    const HOMES: [string, number, number, number][] = [['#b23b2c', -2.1, -10.65, 0.2], ['#e9d9b4', 4.05, -9.35, -0.3], ['#e4b04a', 6.9, -8.3, 0.2], ['#b23b2c', 6.5, -7, -0.2], ['#f1ead8', 4.6, -5.3, 0.4], ['#8a5f3f', -2.6, -13.2, 0.2], ['#b23b2c', -1.6, -12.9, -0.1], ['#e9d9b4', 0.9, -13.4, 0.1], ['#7a4a34', 3.5, -13.5, 0.3], ['#b23b2c', 4.7, -13.6, -0.1], ['#e4b04a', 6.3, -13.5, 0.1], ['#8a5f3f', -6.3, -10, 0.3], ['#b23b2c', -7.2, -9.7, -0.2], ['#7a4a34', -4.62, 9.75, 0]]
    /** Room for the things that happen. */
    const busy = (x: number, z: number) => Math.hypot(x, z) > R - 0.5 || ([[LX + 0.6, LZ + 0.6, 2.1], [3.6, -7.1, 1.3], [6.7, 13.9, 0.7], [GX, GZ, 3.1], [FX, FZ, 2.3], [CX, CZ, 1.6], [CX + 2, CZ + 2.8, 2.2], [NX + 0.4, NZ, 2.1], [-2.6, 5.9, 1.9], [5.6, 9, 1.9], [-9.9, 2.3, 2.5]] as const).some(([a, b, d]) => Math.hypot(x - a, z - b) < d) || rivers.some((l) => away(x, z, l) < 0.55) || [r51, r55, over, lane2].some((l) => away(x, z, l) < 0.35) || HOMES.some(([, a, b]) => Math.hypot(x - a, z - b) < 0.75) || Math.hypot(x + 8.7, z - 10.7) < 1.2 || [GJENDE, BESSVATNET, BYGDIN, VAGAVATNET].some((l) => away(x, z, l.line) < l.half + 0.35)
    HOMES.slice(0, -1).forEach(([c, x, z, turn], i) => kit.house(root, c, x, z, { w: 0.58, d: 0.75, h: 0.42 + 0.1 * dice(i, 3), turn, y: ground(x, z) - 0.06, roof: i % 3 ? '#5f6a5a' : '#7da553' }))
    // Hay, before the rain comes. The valley at Lom gets less of it than almost any other place in Norway.
    for (const [c, x, z, w] of [['#c9c765', -4.6, -13.4, 1.1], ['#b7cf6e', 2.2, -14.3, 0.9], ['#d3cb70', 8.6, -12.9, 0.7], ['#c9c765', -8.7, -10.2, 0.9], ['#b7cf6e', -11.4, -8.2, 1.1]] as const) { drape(c, [[x - 0.8, z], [x, z + 0.05], [x + 0.8, z + 0.02]], w, 0.02); for (let k = 0; k < 3; k++) kit.ball(root, '#f3f1e4', 0.09, x - 0.5 + k * 0.5, ground(x, z) + 0.03, z + 0.25 * (k % 2) - 0.1, 0.08) }
    const high = (x: number, z: number) => busy(x, z) || ground(x, z) > 0.75
    kit.forest(root, 13, 2.4, 4.6, 74, { height: ground, size: 0.8, skip: high, seed: 4 })
    kit.forest(root, 9.5, 11, 3.2, 44, { height: ground, size: 0.8, skip: (x, z) => high(x, z) || Math.hypot(x - 11.4, z - 9) < 0.8, seed: 9 })
    kit.forest(root, 0, -12.2, 4, 40, { height: ground, size: 0.75, skip: high, seed: 6 })
    kit.forest(root, -9, -10.6, 4.6, 80, { height: ground, size: 0.78, skip: high, seed: 12 }); kit.forest(root, 7.5, -13, 3.2, 26, { height: ground, size: 0.7, skip: high, seed: 14 }); kit.forest(root, 13.4, -7.4, 2.2, 16, { height: ground, size: 0.75, skip: high, seed: 16 })
    kit.forest(root, -9.6, 12.4, 3, 34, { height: ground, size: 0.72, skip: high, seed: 18 }); for (let i = 0; i < 12; i++) { const x = MORKI[0] - 1 + 2 * dice(i, 31), z = MORKI[1] - 0.8 + 1.2 * dice(i, 32); if (Math.abs(x - MORKI[0]) > 0.35) kit.spruce(root, x, z, 0.4 + 0.2 * dice(i, 33), ground(x, z) - 0.03) }
    // Birches: the last trees before it gets too cold.
    for (let i = 0; i < 38; i++) { const x = -9 + 19 * dice(i, 21), z = 9 + 6.5 * dice(i, 22); if (!high(x, z)) kit.tree(root, x, z, 0.5 + 0.2 * dice(i, 23), ground(x, z) - 0.02, '#8dbd57') }
    for (let i = 0; i < 64; i++) { const a = dice(i, 5) * TAU, d = R * Math.sqrt(dice(i, 6)), x = Math.cos(a) * d, z = Math.sin(a) * d, y = ground(x, z); if (y > 0.28 && y < 1.4 && !busy(x, z)) kit.ball(root, i % 3 ? '#9a9a94' : '#b1b0a7', 0.1 + 0.1 * dice(i, 8), x, y + 0.02, z, 0.09) }
    // A cairn, a hut and a flag on the highest spot in the country.
    { const [x, z] = GALDHO, y = ground(x, z); kit.box(root, '#8a5a3f', 0.34, 0.2, 0.26, x + 0.12, y - 0.08, z); kit.box(root, '#4d3a30', 0.4, 0.04, 0.32, x + 0.12, y + 0.12, z); kit.flag(root, x - 0.12, y - 0.05, z, { h: 0.75 }) }

    // ---------- the highest, and the one that used to be ----------
    {
      const [gx, gz] = GALDHO, [dx, dz] = DOME, gy = ground(gx, gz), dy = ground(dx, dz), pair = kit.live(root)
      const crown = kit.live(pair), gold = '#f0bd3a'
      kit.tube(crown, gold, Array.from({ length: 13 }, (_, i): P3 => [0.24 * Math.cos((i / 12) * TAU), 0.05, 0.24 * Math.sin((i / 12) * TAU)]), 0.05)
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, x = 0.25 * Math.cos(a), z = 0.25 * Math.sin(a); kit.cone(crown, gold, 0.1, 0.26, x, 0.06, z, 4); kit.ball(crown, i % 2 ? '#c8372d' : '#2b5f9e', 0.045, x, 0.34, z) }
      // More ice than there ever was, but then it has to be seen from here.
      const ice = kit.live(pair, dx, dy - 0.25, dz); kit.lathe(ice, '#f6fbfe', [[0, 0], [1, 0], [0.68, 0.32], [0.36, 0.74], [0.13, 1], [0, 1.05]], 0, 0, 0, 10)
      const seat = V(gx + 0.12, gy + 0.14, gz), boards = [say(pair, '2469 m', 0.5, gx, gy + 1.45, gz), say(pair, '1931: 2481 m', 0.5, dx, gy + 1.5, dz), say(pair, 'Now: 2452 m', 0.5, dx, dy + 1.5, dz + 0.2)]
      const drips = [0, 1, 2, 3].map((i) => { const g = kit.live(pair); kit.tube(g, '#8fd0e6', [0, 1, 2, 3, 4].map((k): P3 => { const a = 0.6 + i * 0.7, q = 0.5 + k * 0.45, x = dx + q * Math.cos(a), z = dz + q * Math.sin(a); return [x, ground(x, z) + 0.04, z] }), 0.05); return g })
      act('rivals', pair, {
        seconds: 11.5,
        cues: [[0.3, () => sound.tune('60:.5 64:.5 67:1', { bpm: 200, voice: 'brass', vol: 0.1 })], [2, () => sound.glide(200, 620, { dur: 1.6, type: 'triangle', vol: 0.1 })], [3.9, () => sound.glide(300, 900, { dur: 0.6, vol: 0.08 })], [4.8, () => { sound.tune('67:.5 71:.5 74:1', { bpm: 200, voice: 'brass', vol: 0.1 }); sparks.burst([dx, gy + 0.9, dz], { n: 26, colors: ['#f0bd3a', '#ffffff'] }) }], ...[6.2, 6.6, 7, 7.4, 7.8].map((q, i): [number, () => void] => [q, () => sound.note(88 - i * 3, { voice: 'glass', dur: 0.2, vol: 0.09 })]), [8.6, () => sound.glide(900, 300, { dur: 0.6, vol: 0.08 })], [9.4, () => { sound.tune('60:.5 64:.5 67:.5 72:1', { bpm: 220, voice: 'brass', vol: 0.1 }); sparks.burst([seat.x, seat.y + 0.4, seat.z], { n: 26, colors: ['#f0bd3a', '#ffffff'] }) }]],
        play(t) {
          // The ice grows, the crown changes heads, the ice melts, and the crown goes home.
          const grow = ramp(t, 2, 3.6), melt = ramp(t, 6, 8.4), k = grow * (1 - melt), there = ramp(t, 3.9, 4.8), back = ramp(t, 8.6, 9.4), roof = dy - 0.25 + 1.05 * lerp(0.35, 2.9, k)
          ice.scale.set(lerp(0.5, 1.25, k), lerp(0.35, 2.9, k), lerp(0.5, 1.25, k))
          crown.position.lerpVectors(seat, V(dx, roof, dz), there * (1 - back)); crown.position.y += 1.1 * hop(t, 3.9, 4.8) + 1.1 * hop(t, 8.6, 9.4) + 0.25 * hop(t, 0.3, 0.7); crown.rotation.y = TAU * (there + back); crown.rotation.z = 0.12 * boing(t, 4.8, 14, 4) + 0.12 * boing(t, 9.4, 14, 4) + 0.1 * Math.sin(t * 5) * hold(t, 6.4, 7, 8.2, 8.6)
          size(boards[0], pop(part(t, 0.7, 1.1)) * (1 - ramp(t, 11, 11.4))); size(boards[1], pop(part(t, 3.2, 3.6)) * (1 - ramp(t, 5.8, 6.1))); boards[1].position.y = gy + 1.55; size(boards[2], pop(part(t, 8.2, 8.6)) * (1 - ramp(t, 11, 11.4)))
          drips.forEach((g) => (g.visible = t > 6.1 && t < 8.8))
        },
        focus: 0.42, look: [(gx + dx) / 2, 6.3, (gz + dz) / 2], photo: 5.4,
      })
    }

    // ---------- Vettisfossen ----------
    {
      const [mx, mz, my] = MORKI, fall = kit.live(root)
      // The lip is where the cliff begins; the water falls free from there.
      let lz = mz; while (ground(mx, lz) > my - 0.25) lz += 0.03
      let foot = lz; while (ground(mx, foot) > LOW + 0.5 && foot < mz + 2) foot += 0.03
      const bz = foot + 0.06, top = ground(mx, lz - 0.1), H = top - LOW - 0.1
      drape('#8fd0da', [[mx + 0.5, mz - 0.9], [mx + 0.1, mz - 0.3], [mx, lz]], 0.26, 0.035)
      const curve: P3[] = [[0, top + 0.03, lz - 0.05], [0, top - 0.02, lerp(lz, bz, 0.7)], [0, top - 0.3, bz], [0, LOW + 0.1, bz + 0.06]]
      kit.tube(fall, '#dff3f8', curve.map(([x, y, z]): P3 => [mx + x, y, z]), 0.13); for (const q of [-1, 1]) kit.tube(fall, '#ffffff', curve.map(([, y, z]): P3 => [mx + q * 0.08, y - 0.02, z + 0.05]), 0.06)
      const beads = Array.from({ length: 14 }, (_, i) => { const g = kit.live(fall); kit.ball(g, i % 2 ? '#ffffff' : '#bfe6f0', 0.075, 0, 0, 0, 0.17, 0.06); return g })
      const mist = [0, 1, 2, 3, 4].map((i) => { const g = kit.live(fall, mx - 0.32 + i * 0.16, LOW + 0.14, bz + 0.12 + 0.08 * (i % 2)); kit.ball(g, '#f4fbfd', 0.17, 0, 0, 0, 0.12, 0.13); return g })
      const upper = kit.person(fall, mx + 0.42, ground(mx + 0.42, lz - 0.22), lz - 0.22, { coat: '#e9b23b', trousers: '#3a4660', hat: '#c8372d', size: 1.15 }), lower = kit.person(fall, mx + 0.85, ground(mx + 0.85, bz + 0.75), bz + 0.75, { coat: '#3b7ea1', trousers: '#6b5a3c', hat: '#e9b23b', size: 1.35, turn: 0.3 })
      const tape = kit.live(fall, mx + 0.42, top + 0.2, bz + 0.12); kit.box(tape, '#f2d024', 0.05, 1, 0.012, 0, -1, 0); for (let i = 1; i < 10; i++) kit.box(tape, '#22242e', 0.05, 0.012, 0.016, 0, -i / 10, 0)
      const one = say(fall, '275 m', 0.42, mx + 1.35, LOW + 1.5, bz + 0.7), two = say(fall, '273 m', 0.42, mx + 1.2, top + 1.05, lz - 0.2)
      every((t) => { beads.forEach((g, i) => { const k = (t * 0.75 + i / 14) % 1; g.position.set(mx + 0.05 * Math.sin(i * 5), top - H * k * (0.35 + 0.65 * k), bz + 0.09); g.scale.setScalar(1 - 0.6 * hold(k, -1, 0, 0.02, 0.1)) }); mist.forEach((g, i) => g.scale.setScalar(1 + 0.3 * Math.sin(t * 3 + i * 1.9))) })
      act('vettis', fall, {
        seconds: 11,
        cues: [[0.2, () => sound.hiss({ from: 700, to: 900, dur: 5, vol: 0.12 })], [0.9, () => sound.glide(1300, 300, { dur: 1.7, vol: 0.07 })], [3.3, () => sound.tune('67:.5 72:1', { bpm: 200, voice: 'wood', vol: 0.12 })], [4.8, () => sound.tune('72:.5 71:1', { bpm: 200, voice: 'wood', vol: 0.12 })], [6.2, () => sound.tune('67:.3 67:.3 67:.3', { bpm: 230, voice: 'wood', vol: 0.12 })], [7, () => sound.tune('71:.3 71:.3 71:.3', { bpm: 230, voice: 'wood', vol: 0.12 })], [8.1, () => { sound.hiss({ from: 1600, to: 300, dur: 1.3, vol: 0.26 }); sparks.burst([mx + 0.6, LOW + 0.5, bz + 0.6], { n: 60, colors: ['#ffffff', '#cdeef6', '#9fdcea'], up: 2.4, speed: 1.5, size: 0.08 }) }]],
        play(t) {
          // One tape measure, two answers. The waterfall has the last word.
          const down = ramp(t, 0.9, 2.7) * (1 - ramp(t, 9.3, 10.3)), wet = hold(t, 8, 8.3, 9.4, 10), row = hold(t, 6.1, 6.3, 7.8, 8)
          tape.visible = down > 0.01; tape.scale.y = Math.max(0.01, down * (H + 0.1)); tape.rotation.z = 0.05 * Math.sin(t * 5) * down
          upper.armR.rotation.x = -1.3 * hold(t, 0.4, 0.8, 9.8, 10.4); upper.g.rotation.x = 0.25 * hold(t, 0.5, 1, 9.8, 10.4); upper.armL.rotation.z = -2.5 * hold(t, 4.7, 5, 7.8, 8.2) + 0.5 * row * Math.sin(t * 14)
          lower.g.rotation.y = 0.3 + 2.4 * hold(t, 2.2, 2.8, 8.2, 8.8); lower.head.rotation.x = -0.45 * hold(t, 2.4, 2.9, 7.9, 8.2); lower.armR.rotation.z = 2.5 * hold(t, 3.2, 3.5, 7.9, 8.2) + 0.5 * row * Math.sin(t * 15); lower.g.position.y = ground(mx + 0.85, bz + 0.75) + 0.2 * hop(t, 8, 8.4); lower.g.rotation.z = 0.1 * Math.sin(t * 38) * hold(t, 8.6, 8.8, 9.8, 10.2)
          size(one, pop(part(t, 3.3, 3.7)) * (1 + 0.12 * row * Math.sin(t * 15)) * (1 - ramp(t, 8, 8.3))); size(two, pop(part(t, 4.8, 5.2)) * (1 - 0.12 * row * Math.sin(t * 15)) * (1 - ramp(t, 9.6, 10)))
          mist.forEach((g, i) => g.scale.setScalar((1 + 0.3 * Math.sin(t * 3 + i * 1.9)) * (1 + 2.2 * wet)))
        },
        focus: 0.25, look: [mx + 0.4, 2.3, bz], photo: 6.6,
      })
    }

    // Cars: one on the road past Gjendesheim, one between Vågå and the mountain pass.
    { const cars = ([[r51, '#e9e4d8', 0.03, 0], [r55, '#c8372d', 0.016, 0.4]] as const).map(([pts, c, speed, off]) => { const g = kit.car(root, c); return { g, c: trail([...pts]), speed, off } }); every((t) => { for (const { g, c, speed, off } of cars) { const q = (t * speed + off) % 2, k = q > 1 ? 2 - q : q; put(g, c, k, { beast: true, back: q > 1, lift: 0.05 }); g.translateZ(0.055); g.scale.setScalar(0.8 * Math.max(0.01, Math.min(1, k * 30, (1 - k) * 30))) } }) }

    // ---------- Besseggen: the boat out, the ridge home ----------
    const pier = V(8.7, GREEN, 6.75)
    kit.box(root, '#8d6f52', 1, 0.06, 0.3, pier.x + 0.75, GREEN, pier.z - 0.32)
    const ferry = kit.boat(root, pier.x, pier.z, { len: 1.35, color: '#f6f4ec', cabin: '#c9382c', y: GREEN })
    ferry.rotation.y = Math.PI
    const lane = new T.CatmullRomCurve3([pier, V(6.2, GREEN, 7.1), V(3.4, GREEN, 7.2), V(1.3, GREEN, 7.1)])
    const walkers = kit.live(root), party = [['#d8402f', '#2f4f7f'], ['#e9b23b', '#3b6e4f'], ['#3b7ea1', '#c8553d'], ['#8a5a9e', '#4a4a55'], ['#4f9a63', '#e08a2b']].map(([c, pack], i) => doll(walkers, c, { pack, hat: i % 2 ? c : undefined, hair: ['#e0b04a', '#6d4630', '#2b2024'][i % 3] }))
    const guide = kit.live(root)
    act('besseggen', walkers, {
      seconds: 11,
      cues: [[0.3, () => sound.note(58, { dur: 0.9, voice: 'brass' })], [0.6, () => sound.hiss({ from: 300, to: 200, dur: 2.6, vol: 0.12 })], [4.2, () => sound.tune('67:.5 69:.5 71:.5 74 71:.5 69:.5 67 r 67:.5 69:.5 71:.5 74 76 74', { bpm: 170, voice: 'wood', vol: 0.08 })], [6.4, () => wind(0.12, 2.5)], [10, () => sound.tune('79:.5 84', { bpm: 200, voice: 'glass' })]],
      play(t) {
        const out = ramp(t, 0.4, 3.2), back = ramp(t, 8.4, 10.8), k = t > 8.4 ? 1 - back : out, p = lane.getPoint(k), d = lane.getTangent(k)
        ferry.position.copy(p); ferry.rotation.y = -Math.atan2(d.z, d.x) + (t > 8.4 && t < 10.8 ? Math.PI : 0)
        party.forEach((g, i) => {
          g.visible = t > 0.2 && t < 10.9
          if (t < 3.3) { g.position.copy(ferry.localToWorld(V(-0.5 + i * 0.22 + (i > 1 ? 0.15 : 0), 0.2, i % 2 ? 0.1 : -0.1))); g.rotation.set(0, ferry.rotation.y + Math.PI / 2, 0); g.scale.setScalar(0.9); return }
          const s = part(t, 3.6 + i * 0.45, 8.6 + i * 0.45), v = crest.getPointAt(0.93 - 0.87 * s), w = crest.getTangentAt(0.93 - 0.87 * s), crawl = i === 2 && s > 0.2 && s < 0.72
          g.position.set(v.x, ground(v.x, v.z) + 0.05 * Math.abs(Math.sin(t * 9 + i)) + (crawl ? 0.07 : 0), v.z)
          g.scale.setScalar(1.25 * pop(part(t, 3.3 + i * 0.1, 3.7 + i * 0.1)))
          g.rotation.set(crawl ? 1.25 : 0, Math.atan2(-w.x, -w.z), s < 1 ? 0.1 * Math.sin(t * 9 + i) : 0, 'YXZ')
        })
        const c = crest.getPointAt(0.93 - 0.87 * part(t, 4, 9.8)); guide.position.copy(lane.getPoint(k)).lerp(c, ramp(t, 3, 4.2)); guide.updateMatrixWorld()
      },
      focus: 0.4, look: guide,
    })

    // ---------- Peer Gynt ----------
    const ride = kit.live(root), buck = reindeer(kit, ride, 0, 0, 0, { size: 2, coat: '#7a5a44' })
    const peer = kit.person(buck, -0.02, 0.2, 0, { coat: '#c8392b', trousers: '#e6d9b8', hair: '#d9a441', size: 0.62, turn: Math.PI / 2 })
    peer.legL.rotation.z = -0.9; peer.legR.rotation.z = 0.9
    const START = 0.7, EDGE = 0.36, lip = crest.getPointAt(EDGE), wet = V(6.3, GREEN - 0.35, 7.1), shore = V(5, ground(5, 8.95), 8.95)
    const mum = kit.person(root, 6.4, ground(6.4, 9.2), 9.2, { coat: '#4a4f6b', hair: '#d9d4cc', size: 1.5, turn: -0.9 }); kit.cone(mum.g, '#7a3f35', 0.15, 0.3, 0, 0, 0); kit.box(mum.g, '#f2ead8', 0.12, 0.2, 0.02, 0, 0.08, 0.13)
    const lie = say(root, 'Peer, you’re lying!', 0.42, 6.05, 2.15, 9), chase = kit.live(root)
    const rest = (g: T.Object3D, k: number) => { const v = crest.getPointAt(k), d = crest.getTangentAt(k); g.position.set(v.x, ground(v.x, v.z), v.z); g.rotation.set(0, -Math.atan2(-d.z, -d.x), 0) }
    secret('peer', ride, {
      seconds: 9.5,
      cues: [[0.4, () => sound.tune('62:.5 65:.5 69:.5 62:.5 65:.5 69:.5 62:.5 65:.5 70:.5 69:.5 65:.5 62:.5 60:.5 64:.5 67:.5 72', { bpm: 330, voice: 'wood', vol: 0.12 })], [3.3, () => sound.glide(900, 160, { dur: 1.3, vol: 0.1 })], [4.55, () => { sound.hiss({ from: 1500, to: 250, dur: 1, vol: 0.28 }); sparks.burst([wet.x, 0.3, wet.z], { n: 70, colors: ['#ffffff', '#9fe8cf', '#d9fff2'], up: 3.4, speed: 1.7, size: 0.09, life: 1.4 }) }], [7, () => { sound.tune('64:.5 61:.5 64:.5 58', { bpm: 230, voice: 'brass', vol: 0.09 }) }]],
      play(t) {
        const run = part(t, 0.5, 3.2), k = lerp(START, EDGE, run ** 1.25), fall = part(t, 3.2, 4.6), swim = ramp(t, 5, 6.5), gone = t > 9
        if (gone) { rest(ride, START); size(ride, pop(part(t, 9, 9.5))) }
        else {
          ride.scale.setScalar(1); ride.visible = true
          if (fall === 0) { rest(ride, k); ride.position.y += run > 0 ? 0.16 * Math.abs(Math.sin(t * 7)) : 0; ride.rotation.z = run > 0 ? 0.13 * Math.sin(t * 14) : 0 }
          else if (fall < 1) { ride.position.lerpVectors(lip, wet, fall); ride.position.y = lerp(ground(lip.x, lip.z), wet.y, fall ** 2) + 1.3 * hop(fall, 0, 1); ride.rotation.set(0, -0.75, lerp(0.35, -0.9, fall), 'YXZ') }
          else { ride.position.lerpVectors(wet, shore, swim); ride.position.y = lerp(wet.y - 0.35 * hop(t, 4.6, 5.2), shore.y, ramp(swim, 0.7, 1)); ride.rotation.set(0, -Math.atan2(shore.z - wet.z, shore.x - wet.x) * (1 - ramp(t, 6.2, 6.7)), 0.06 * Math.sin(t * 6) * (1 - swim)) }
        }
        buck.trot(t * (fall === 1 ? 8 : 16), t > 0.4 && t < 6.5 ? 0.8 : 0)
        const whoop = hold(t, 0.5, 0.8, 6, 6.6); peer.armR.rotation.z = 2.7 * whoop + 0.3 * whoop * Math.sin(t * 12); peer.armL.rotation.z = -2.2 * hold(t, 3.2, 3.5, 4.6, 5)
        size(mum.g, 1.5 * pop(part(t, 5.6, 6.1)) * (1 - ramp(t, 9, 9.4))); mum.armR.rotation.x = -2.4 * hold(t, 6.5, 6.8, 8.8, 9) + 0.35 * Math.sin(t * 16) * hold(t, 6.5, 6.8, 8.8, 9)
        size(lie, pop(part(t, 6.8, 7.2)) * (1 - ramp(t, 8.9, 9.3)))
        chase.position.copy(ride.position).lerp(V(5.65, 1, 8.85), ramp(t, 5, 6.4)); if (gone) chase.position.set(5.65, 1, 8.85); chase.updateMatrixWorld()
      },
      idle(t) { buck.head.rotation.z = 0.12 * Math.sin(t * 1.6) - 0.3 * Math.max(0, Math.sin(t * 0.5)) ** 8; peer.armR.rotation.z = 2.4 * Math.max(0, Math.sin(t * 0.8)) ** 6 },
      focus: 0.33, look: chase, photo: 3.9,
    })

    // ---------- the summer farm, and Anne Hov's idea ----------
    const farm = kit.live(root, FX, ground(FX, FZ) - 0.02, FZ)
    kit.house(farm, '#8a5f3f', -0.95, -0.75, { w: 1.1, d: 1, h: 0.55, roof: '#7da553', pitch: 0.4, turn: 0.3, chimney: true, trim: '#e9d9b4' })
    for (let i = 0; i < 9; i++) kit.ball(farm, i % 2 ? '#e9d25a' : '#8fb860', 0.05, -0.95 + 0.45 * (dice(i, 1) - 0.5) * 2, 0.86, -0.75 + 0.4 * (dice(i, 2) - 0.5) * 2, 0.05)
    for (const a of [0.4, 2.5, 4.6]) kit.rod(farm, '#4a3a30', [0.45 + 0.4 * Math.cos(a), 0, 0.35 + 0.4 * Math.sin(a)], [0.45, 1.15, 0.35], 0.022)
    kit.rod(farm, '#2b2b30', [0.45, 1.12, 0.35], [0.45, 0.6, 0.35], 0.012)
    kit.lathe(farm, '#33343c', [[0, 0], [0.24, 0.03], [0.31, 0.17], [0.29, 0.34], [0.25, 0.34], [0, 0.2]], 0.45, 0.24, 0.35)
    for (const a of [0, 1.1, 2.2]) kit.rod(farm, '#7a5a42', [0.45 - 0.25 * Math.cos(a), 0.05, 0.35 - 0.25 * Math.sin(a)], [0.45 + 0.25 * Math.cos(a), 0.05, 0.35 + 0.25 * Math.sin(a)], 0.04)
    for (const [x, z] of [[0.38, 0.4], [0.5, 0.42], [0.45, 0.26]]) kit.cone(farm, kit.glow('#ff9a3c', '#f2862e'), 0.07, 0.2, x, 0.06, z, 6)
    const whey = kit.live(farm, 0.45, 0.52, 0.35), pale = kit.disk(whey, '#f1ead2', 0.26, 0.02), brown = kit.live(whey); kit.disk(brown, '#a8652f', 0.262, 0.03)
    void pale
    const anne = kit.person(farm, -0.1, 0, 0.45, { coat: '#3d5a80', hair: '#c24a3a', size: 1.45, turn: 1.3 }); kit.cone(anne.g, '#6b3340', 0.16, 0.3, 0, 0, 0); kit.box(anne.g, '#f7f1e2', 0.13, 0.2, 0.02, 0, 0.09, 0.13)
    const jug = kit.live(anne.armR, 0.03, -0.17, 0.04); kit.lathe(jug, '#d9d4c6', [[0, 0], [0.07, 0], [0.08, 0.08], [0.05, 0.16], [0.06, 0.18], [0, 0.18]], 0, -0.06, 0, 10)
    const cream = kit.live(farm, 0.42, 0.55, 0.37); kit.rod(cream, '#fffdf4', [0, 0, 0], [0, 0.42, 0], 0.03)
    kit.box(farm, '#9b7a58', 0.95, 0.07, 0.42, 1.35, 0.3, 0.55); for (const s of [-0.38, 0.38]) kit.box(farm, '#7f6248', 0.07, 0.3, 0.3, 1.35 + s, 0, 0.55)
    const paddle = kit.live(farm, 0.45, 0.5, 0.35); kit.rod(paddle, '#c79a62', [0, 0, 0], [-0.16, 0.6, 0.06], 0.026)
    const cheese = kit.live(farm, 1.35, 0.37, 0.55); kit.box(cheese, '#b06a34', 0.42, 0.36, 0.34); kit.box(cheese, '#c27a42', 0.425, 0.06, 0.345, 0, 0.3, 0)
    const slice = kit.live(farm); kit.box(slice, '#cf8c50', 0.4, 0.025, 0.32)
    const slicer = kit.live(farm); kit.cut(slicer, '#cfd6da', [[-0.13, 0], [0.13, 0], [0.05, 0.22], [-0.05, 0.22]], 0.02).rotation.x = -Math.PI / 2; kit.rod(slicer, '#8a5a36', [0, 0.01, 0.0], [0, 0.03, 0.36], 0.03)
    const goat = (x: number, z: number, turn: number, coat: string, p: T.Object3D = farm) => {
      const g = kit.live(p, x, 0, z); g.rotation.y = turn; g.scale.setScalar(1.15)
      kit.ball(g, coat, 0.19, 0, 0.27, 0, 0.11, 0.1); for (const u of [-0.11, 0.11]) for (const s of [-1, 1]) kit.box(g, '#6d6257', 0.035, 0.2, 0.035, u, 0, s * 0.05)
      const head = kit.live(g, 0.16, 0.35, 0); kit.rod(head, coat, [-0.05, -0.06, 0], [0.05, 0.08, 0], 0.05); kit.ball(head, coat, 0.075, 0.09, 0.1, 0, 0.05, 0.045); kit.cone(head, '#fff8ea', 0.02, 0.07, 0.13, 0.0, 0, 6).rotation.z = Math.PI
      for (const s of [-1, 1]) { kit.tube(head, '#c9b48c', [[0.05, 0.14, s * 0.02], [0, 0.22, s * 0.035], [-0.07, 0.24, s * 0.05]], 0.011); kit.ball(head, '#241d2b', 0.011, 0.11, 0.12, s * 0.04) }
      return Object.assign(g, { head })
    }
    const thief = goat(2.15, -0.35, 2.4, '#f2ece0'), other = goat(1.1, -0.9, 0.4, '#a98663')
    let puff = 0
    secret('cheese', farm, {
      seconds: 9.5,
      cues: [[0.9, () => sound.glide(700, 420, { dur: 0.9, vol: 0.05 })], ...[2.2, 2.9, 3.6].map((s): [number, () => void] => [s, () => { sound.glide(180, 260, { dur: 0.25, vol: 0.12 }); sparks.burst(spot(farm, 0.45, 0.65, 0.35), { n: 12, colors: ['#ffffff', '#e9c49a'], up: 1.4, speed: 0.4, gravity: -0.4, size: 0.09, life: 1.3 }) }]), [4.4, () => { sound.tune('60:.5 64:.5 67:.5 72', { bpm: 260 }); sparks.burst(spot(farm, 1.35, 0.8, 0.55), { n: 26 }) }], [5.8, () => sound.hiss({ from: 2500, to: 1400, dur: 0.6, vol: 0.09 })], [7.5, () => { sound.glide(420, 330, { dur: 0.15, type: 'sawtooth', vol: 0.05 }); sound.glide(430, 320, { dur: 0.25, type: 'sawtooth', vol: 0.05, delay: 0.2 }) }]],
      play(t) {
        const pour = hold(t, 0.4, 0.9, 1.8, 2.2), stir = hold(t, 2.1, 2.4, 4, 4.3), made = pop(part(t, 4.3, 4.8)) * (1 - ramp(t, 8.8, 9.3)), cut = ramp(t, 5.7, 6.5), theft = ramp(t, 6.9, 7.5), flee = ramp(t, 7.7, 8.6), home = ramp(t, 9, 9.5)
        anne.armR.rotation.x = -1.9 * pour - (1.1 + 0.25 * Math.sin(t * 8)) * stir - 1.1 * hold(t, 5, 5.4, 6.5, 6.8); anne.armR.rotation.z = 0.35 * stir * Math.cos(t * 8); jug.rotation.x = 1.3 * pour; jug.visible = t < 2.2 || t > 9.2
        anne.g.rotation.y = 1.3 + 0.35 * hold(t, 4.3, 4.7, 9, 9.4); anne.armL.rotation.z = -2.6 * hold(t, 7.6, 7.8, 8.8, 9.1); anne.g.position.y = 0.12 * hop(t, 7.6, 7.9)
        paddle.visible = t > 2 && t < 4.4; paddle.position.set(0.45 + 0.1 * Math.cos(t * 8), 0.5, 0.35 + 0.1 * Math.sin(t * 8)); size(cream, hold(t, 0.8, 1, 1.8, 2)); size(brown, ramp(t, 2.2, 4) * (1 - ramp(t, 4.3, 4.8))); size(cheese, made)
        slicer.visible = t > 5.2 && t < 7; slicer.position.set(1.35, 0.76, lerp(0.42, 0.72, cut) + 0.02); slicer.rotation.x = 0.1
        slice.visible = t > 5.9 && t < 8.9
        const mouth = V(1.95, 0.55, 0.45), from = V(1.35, 0.78 + 0.12 * cut, 0.6)
        thief.position.set(lerp(lerp(lerp(2.15, 2.05, theft), 2.4, flee), 2.15, home), 0, lerp(lerp(lerp(-0.35, 0.45, theft), -0.2, flee), -0.35, home)); thief.rotation.y = t === 0 ? 2.4 : lerp(lerp(lerp(2.4, 3.1, theft), 6.8, flee), 2.4, home)
        thief.position.y = 0.12 * Math.abs(Math.sin(t * 11)) * hold(t, 6.8, 7, 8.4, 8.6)
        thief.updateMatrixWorld()
        if (t > 7.45) farm.worldToLocal(slice.position.copy(spot(thief.head, 0.26, 0.08, 0))); else slice.position.copy(from).lerp(mouth, 0)
        slice.rotation.set(-0.5 * cut * (t > 7.45 ? 0 : 1), 0, 0); slice.scale.setScalar(t > 7.45 ? 0.75 : 1)
        thief.head.rotation.z = 0; other.head.rotation.z = -0.8
      },
      idle(t, dt) { other.head.rotation.z = -0.9 + 0.15 * Math.sin(t * 5); thief.head.rotation.z = 0.1 * Math.sin(t * 2); if ((puff += dt) > 0.8) { puff = 0; sparks.burst(spot(farm, 0.45, 0.65, 0.35), { n: 2, colors: ['#ffffff'], up: 0.7, speed: 0.12, gravity: -0.3, size: 0.09, life: 1.6 }) } },
      focus: 0.21, look: [0.7, 0.55, 0.1], photo: 6.4,
    })

    // ---------- the lemming ----------
    const nook = kit.live(root, NX, ground(NX, NZ), NZ)
    kit.ball(nook, '#96948f', 0.42, -0.75, 0.08, -0.35, 0.3, 0.34); kit.ball(nook, '#aaa79f', 0.26, -0.35, 0.04, -0.55, 0.2, 0.22); kit.ball(nook, '#2d2620', 0.12, -0.5, 0.06, -0.05, 0.11, 0.05)
    for (const [x, z] of [[-1.1, 0.1], [0.2, -0.6], [1.4, 0.3], [-0.2, 0.55]]) kit.ball(nook, '#b05a4a', 0.09, x, 0.03, z, 0.06)
    const lemming = kit.live(nook), body = kit.live(lemming)
    kit.ball(body, '#c98a35', 0.21, 0, 0.17, 0, 0.17, 0.24); kit.ball(body, '#211b1e', 0.16, 0, 0.25, 0.08, 0.13, 0.17); kit.ball(body, '#fff3d6', 0.14, 0, 0.13, 0.13, 0.11, 0.13); kit.ball(body, '#d9a04a', 0.1, 0, 0.29, 0.17, 0.07, 0.09)
    for (const s of [-1, 1]) { kit.ball(body, '#120f12', 0.022, s * 0.07, 0.27, 0.25); kit.ball(body, '#e8b9a0', 0.03, s * 0.1, 0.05, 0.22); kit.ball(body, '#211b1e', 0.035, s * 0.1, 0.35, 0.1) }
    kit.ball(body, '#e58f86', 0.022, 0, 0.23, 0.275)
    const jaw = kit.live(body, 0, 0.17, 0.25); kit.ball(jaw, '#7a2230', 0.05, 0, 0, 0, 0.055, 0.025); for (const s of [-1, 1]) kit.box(jaw, '#fff9e0', 0.018, 0.035, 0.012, s * 0.012, 0.015, 0.022)
    const tourist = kit.person(nook, 1.9, 0, 0.1, { coat: '#3f7fb5', hat: '#e9b23b', size: 1.6, turn: -Math.PI / 2 }); rucksack(tourist.g, '#d8573c')
    const toll = kit.live(nook); kit.box(toll, '#d9a566', 0.26, 0.035, 0.18); kit.box(toll, '#b06a34', 0.22, 0.02, 0.15, 0, 0.035, 0)
    const squeak = () => { for (let i = 0; i < 5; i++) sound.glide(1900 + 300 * dice(i), 1200, { dur: 0.1, delay: i * 0.12, vol: 0.08, type: 'sawtooth' }) }
    secret('lemming', nook, {
      seconds: 8.5,
      cues: [[1.4, squeak], [2.5, squeak], [3.3, squeak], [4.9, () => sound.tune('60:.5 55:.5', { bpm: 200, voice: 'wood' })], [7.2, () => sound.tune('84:.3 88:.3 91', { bpm: 300, voice: 'glass' })]],
      play(t) {
        const near = part(t, 0.1, 1.3), flee = ramp(t, 2.6, 3.2), offer = ramp(t, 4, 4.8), off = ramp(t, 5.2, 6.4), fury = hold(t, 1.3, 1.5, 3.9, 4.3)
        const x = lerp(lerp(lerp(2.3, 0.75, near), 1.6, flee), 1.05, offer) + 1.3 * off
        tourist.g.position.set(x, 0.35 * hop(t, 1.4, 1.75) + 0.25 * hop(t, 2.6, 3), 0.1); tourist.g.rotation.y = -Math.PI / 2 + Math.PI * ramp(t, 5, 5.3)
        tourist.walk(t * 9, near < 1 || (t > 2.6 && t < 3.2) || (t > 4 && t < 4.8) || (off > 0 && off < 1) ? 0.6 : 0)
        const scare = hold(t, 1.4, 1.55, 3.6, 3.9); tourist.armL.rotation.z = -2.4 * scare; tourist.armR.rotation.z = 2.4 * scare; tourist.armR.rotation.x += -1.1 * hold(t, 4.1, 4.5, 4.9, 5.1)
        size(tourist.g, 1.6 * part(t, 0, 0.2) * (1 - part(t, 6.2, 6.4)))
        const go = ramp(t, 1.2, 1.5), fetch = ramp(t, 5.4, 6), home = ramp(t, 6.6, 7.8)
        lemming.position.set(lerp(lerp(lerp(-0.4, 0, go), 0.4, fetch), -0.4, home), 0.18 * hop(t, 1.2, 1.5) + 0.05 * Math.abs(Math.sin(t * 22)) * (fury + hold(t, 6.6, 6.7, 7.7, 7.8)), lerp(lerp(0.12, 0.2, go), 0.12, home))
        lemming.rotation.y = 0.5 + lerp(0, 0.9, go) * (1 - ramp(t, 8, 8.4)) - 2.6 * hold(t, 6.3, 6.6, 7.8, 8.1); lemming.scale.setScalar(1.25 + 0.45 * fury)
        body.rotation.x = -0.75 * fury; body.rotation.z = 0.07 * fury * Math.sin(t * 45); jaw.scale.setScalar(0.7 + fury * (0.9 + 0.5 * Math.sin(t * 30)))
        toll.visible = t > 4.6 && t < 8.1; if (t < 6) toll.position.set(0.72, 0.02 + 0.5 * (1 - ramp(t, 4.6, 4.95)), 0.2); else { nook.worldToLocal(toll.position.copy(spot(lemming, 0, 0.14, 0.3))) }
        toll.scale.setScalar(1 - 0.99 * part(t, 7.8, 8.1))
      },
      idle(t) { lemming.position.y = 0.05 * Math.max(0, Math.sin(t * 2.2)) ** 6; body.rotation.z = 0.05 * Math.sin(t * 9) * (Math.sin(t * 0.9) > 0.6 ? 1 : 0) },
      focus: 0.21, look: [0.4, 0.35, 0], photo: 2.2,
    })

    // ---------- Gjendine sings ----------
    {
      const GX = -2.5, GZ = 5.8, meadow = kit.live(root, GX, 0, GZ), low = (x: number, z: number) => ground(GX + x, GZ + z)
      const maid = kit.person(meadow, 0, low(0, 0), 0, { coat: '#a8322d', trousers: '#2d3f63', hair: '#c99a4e', size: 1.5, turn: 0.1 })
      kit.cone(maid.g, '#2d3f63', 0.15, 0.24, 0, 0.03, 0, 14); kit.box(maid.g, '#f4efe2', 0.12, 0.13, 0.02, 0, 0.06, 0.115); for (const u of [-1, 1]) kit.rod(maid.head, '#c99a4e', [u * 0.07, 0.06, -0.03], [u * 0.085, -0.08, 0.03], 0.018)
      const horn = kit.live(maid.armR, 0.03, -0.15, 0.02); kit.tube(horn, '#d9c79c', [[0, 0, 0], [0, -0.02, 0.09], [0, 0.03, 0.18], [0, 0.11, 0.23]], 0.024)
      const flock = ([[0.75, 0.35, 2.7, '#f2ece0'], [0.35, 0.95, 1.9, '#a98663'], [1.25, 0.95, 2.4, '#6f655c']] as const).map(([x, z, turn, coat]) => { const g = goat(x, z, turn, coat, meadow); g.position.y = low(x, z); return g })
      const notes = [0, 1, 2, 3, 4].map((i) => { const n = kit.live(meadow); kit.ball(n, '#2b3350', 0.055, 0, 0, 0, 0.042); kit.rod(n, '#2b3350', [0.045, 0, 0], [0.045, 0.22, 0], 0.012); kit.rod(n, '#2b3350', [0.045, 0.22, 0], [0.12, 0.13 + 0.02 * (i % 2), 0], 0.014); return n })
      const LOOKS = [{ coat: '#5b6272', hair: '#e8e6df' }, { coat: '#3f5a45', hair: '#5a3c28' }, { coat: '#7a5638', hair: '#8a6a45' }], HOME: P2[] = [[-0.95, 0.5], [-1.4, -0.05], [-1.5, 0.75]]
      const men = LOOKS.map((l) => { const m = kit.person(meadow, 0, 0, 0, { ...l, size: 1.5 }); rucksack(m.g, '#8a7350'); return m }), [grieg, rontgen] = men
      kit.ball(grieg.head, '#e8e6df', 0.05, 0, 0.035, 0.08, 0.018, 0.02); for (const u of [-1, 1]) kit.ball(grieg.head, '#e8e6df', 0.045, u * 0.075, 0.08, -0.01)
      const paper = kit.live(grieg.armL, -0.02, -0.16, 0.05); kit.box(paper, '#fffdf4', 0.15, 0.012, 0.19)
      const bloom = kit.live(rontgen.armR, 0.03, -0.16, 0.02); kit.rod(bloom, '#4f8a45', [0, 0, 0], [0, 0, 0.16], 0.01); kit.ball(bloom, '#4f7fd0', 0.045, 0, 0, 0.18); kit.ball(bloom, '#f3d34a', 0.02, 0, 0, 0.215)
      const lull = '64:1 67:1 72:1.5 71:.5 69:1 67:2 64:1 65:1 69:1.5 67:.5 64:1 62:2'
      secret('gjendine', meadow, {
        seconds: 12.5,
        cues: [[0.5, () => sound.tune(lull, { bpm: 190, voice: 'glass', vol: 0.09 })], [7.4, () => sound.tune('67:.5 63:1', { bpm: 150, voice: 'wood' })], ...[[8.8, 69], [9.5, 71], [10.2, 72]].map(([s, n]): [number, () => void] => [s, () => sound.note(n, { dur: 0.75, voice: 'brass', vol: 0.09 })])],
        idle(t) {
          maid.head.rotation.z = 0.1 * Math.sin(t * 1.3); horn.visible = false; men.forEach((m) => (m.g.visible = false)); maid.armR.rotation.set(0, 0, 0)
          flock.forEach((g, i) => { g.head.rotation.z = -0.5 + 0.3 * Math.sin(t * 1.1 + i * 2) })
          notes.forEach((n, i) => { const u = (t * 0.3 + i / 5) % 1; size(n, i % 2 ? 0 : 0.9 * Math.sin(u * Math.PI)); n.position.set(0.15 + 0.3 * u, low(0, 0) + 0.8 + 0.7 * u, 0.1) })
        },
        play(t) {
          const sing = hold(t, 0.3, 0.6, 5, 5.3), no = hold(t, 6.4, 6.6, 7.3, 7.5), blow = hold(t, 8.3, 8.7, 11, 11.4)
          maid.g.rotation.z = 0.06 * sing * Math.sin(t * 2.4); maid.g.rotation.y = 0.1 - 0.75 * hold(t, 5.4, 5.8, 11.4, 12); maid.head.rotation.set(-0.12 * sing, 0.5 * no * Math.sin(t * 13), 0.1 * sing * Math.sin(t * 2.4))
          maid.armL.rotation.x = -0.7 * sing - 1.3 * blow; maid.armR.rotation.x = -0.7 * sing - 1.95 * blow; maid.armR.rotation.z = -0.35 * blow; horn.visible = blow > 0.05
          notes.forEach((n, i) => { const h = t > 8.6, u = h ? part(t, 8.8 + 0.7 * i, 10.3 + 0.7 * i) : (t * 0.42 + i / 5) % 1, k = h ? (i < 3 ? 1.4 : 0) : sing; size(n, 1.5 * k * Math.sin(u * Math.PI)); n.position.set(h ? -0.3 - 1.4 * u : 0.15 + 0.9 * u * Math.cos(i * 1.7), low(0, 0) + 0.75 + (h ? 0.5 : 1.1) * u, 0.15 + (h ? 0.3 : 0.6) * u) })
          // One goat after the other gives up. The horn wakes them.
          flock.forEach((g, i) => { const s = hold(t, 1.4 + i * 0.9, 2.3 + i * 0.9, 8.8 + i * 0.15, 9.2 + i * 0.15); g.position.y = low(g.position.x, g.position.z) - 0.19 * s + 0.12 * hop(t, 8.8 + i * 0.15, 9.2 + i * 0.15); g.head.rotation.z = -0.95 * s + 0.02 * Math.sin(t * 3 + i) })
          const ask = hold(t, 5.1, 5.8, 7.7, 8.4), kneel = hold(t, 5.8, 6.1, 7.4, 7.7), off = ramp(t, 8.9, 11.3)
          men.forEach((m, i) => {
            const [hx, hz] = HOME[i], a = i === 1 ? ask : 0, x = lerp(hx, -0.55, a) - 1.5 * off, z = lerp(hz, 0.25, a) + 0.5 * off, walking = (i === 1 && ask > 0.02 && ask < 0.98) || (off > 0.01 && off < 0.99)
            m.g.position.set(x, low(x, z) - (i === 1 ? 0.13 * kneel : 0), z); m.g.rotation.y = 1.75 + (i === 1 ? 0.2 * ask : 0) - 3 * ramp(t, 8.6 + i * 0.1, 9)
            m.walk(t * 11 + i, walking ? 0.8 : 0); size(m.g, 1.5 * pop(part(t, 0.1 + i * 0.12, 0.45 + i * 0.12)) * (1 - part(t, 11.1, 11.5)))
          })
          if (sing > 0) { grieg.armL.rotation.x = -1.2 * sing; grieg.armR.rotation.x = -1.15 * sing + 0.12 * Math.sin(t * 24) * sing; grieg.armR.rotation.z = -0.35 * sing } else { grieg.armR.rotation.z = 0; grieg.armL.rotation.z = -2.5 * hold(t, 9.3, 9.6, 10.8, 11.1) }
          if (sing > 0) grieg.armL.rotation.z = 0
          paper.visible = t < 5.6; grieg.head.rotation.x = 0.35 * sing
          if (kneel > 0) { rontgen.legL.rotation.x = 1.3 * kneel; rontgen.legR.rotation.x = -0.9 * kneel; rontgen.armR.rotation.x = -1.6 * kneel }
          bloom.visible = t > 5 && t < 8.8; bloom.rotation.x = 1.5 * ramp(t, 7.3, 7.7); rontgen.head.rotation.x = 0.5 * hold(t, 7.3, 7.7, 8.6, 9.2)
        },
        focus: 0.17, look: [-0.1, 0.8, 0.4], photo: 3.6,
      })
    }

    // ---------- no shame in turning round ----------
    const climb = kit.live(root), foot = V(DOME[0] + 1.1, 0, DOME[1] + 3.1), way = trail([[foot.x, foot.z - 0.15], [foot.x - 0.2, foot.z - 0.8], [foot.x - 0.6, foot.z - 1.5], [foot.x - 0.9, foot.z - 2.15], [DOME[0], DOME[1]]]); foot.y = ground(foot.x, foot.z)
    const topY = ground(DOME[0], DOME[1]); stones(climb, DOME[0], topY - 0.03, DOME[1] - 0.05, 1.3); kit.flag(climb, DOME[0], topY + 0.2, DOME[1] - 0.05, { h: 0.8 })
    const hero = kit.person(climb, 0, 0, 0, { coat: '#f08a2c', hat: '#c8202f', size: 1.5 }); rucksack(hero.g, '#2f6fa8')
    const pals = ['#c8202f', '#4f9a63'].map((c, i) => { const x = foot.x - 0.5 + i * 0.95, z = foot.z + 0.2 + i * 0.1; return kit.person(climb, x, ground(x, z), z, { coat: c, hat: i ? '#e9b23b' : '#23356b', size: 1.4, turn: 2.9 }) })
    const bar = kit.live(climb); kit.box(bar, '#d8202a', 0.5, 0.05, 0.1, 0, 0, -0.08); kit.box(bar, '#f3c62f', 0.5, 0.05, 0.08, 0, 0, 0.01); kit.box(bar, '#2f8f4e', 0.5, 0.05, 0.08, 0, 0, 0.09); bar.rotation.x = 0.9
    const storm = [0, 1, 2, 3].map((i) => kit.cloud(climb, 0, 0, 0, 1.3 + 0.25 * (i % 2), i % 2 ? '#aab3bf' : '#c3cad3'))
    const cheer = kit.live(climb)
    secret('turn', climb, {
      seconds: 10,
      cues: [[0.3, () => sound.tune('60:.5 62:.5 64:.5 65:.5 67:.5 69:.5 71:.5', { bpm: 170, voice: 'wood' })], [2.6, () => wind(0.2, 3)], [3.4, () => wind(0.18, 3)], ...[3.2, 3.8, 4.4, 5].map((s): [number, () => void] => [s, () => sparks.burst([DOME[0] + 1, topY - 0.1, DOME[1] + 1.1], { n: 26, colors: ['#ffffff', '#e4eef5'], speed: 1.6, up: 0.3, gravity: 1.8, size: 0.06, spread: 1, life: 1.6 })]), [8, () => { sound.found(); sparks.burst([foot.x, foot.y + 1.3, foot.z + 0.2], { n: 40, colors: ['#d8202a', '#f3c62f', '#2f8f4e'] }) }]],
      play(t) {
        const up = ramp(t, 0.3, 3), down = ramp(t, 4.9, 7.6), k = 0.58 * up * (1 - down)
        put(hero.g, way, k, { back: t > 4.6 && t < 9.8 }); hero.g.rotation.y += t > 4 && t < 4.6 ? Math.PI * ramp(t, 4.2, 4.6) : 0
        hero.walk(t * 10, (t > 0.3 && t < 3) || (t > 4.9 && t < 7.6) ? 0.7 : 0); hero.head.rotation.y = 0.6 * Math.sin(t * 9) * hold(t, 3.4, 3.6, 4.1, 4.3); hero.armR.rotation.x += -2 * hold(t, 3.1, 3.4, 3.9, 4.2)
        const both = hold(t, 7.7, 8, 9.4, 9.7); hero.armL.rotation.z = -2.7 * both; hero.armR.rotation.z = 2.7 * both
        pals.forEach((p, i) => { size(p.g, 1.4 * pop(part(t, 5.4 + i * 0.2, 5.8 + i * 0.2)) * (1 - ramp(t, 9.4, 9.8))); const j = hold(t, 6.6, 6.9, 9.2, 9.5); p.g.position.y = ground(p.g.position.x, p.g.position.z) + 0.2 * j * Math.abs(Math.sin(t * 8 + i)); p.g.rotation.y = 2.9 - 2.9 * ramp(t, 7.4, 7.8); p.armL.rotation.z = -2.7 * j; p.armR.rotation.z = 2.7 * j })
        storm.forEach((c, i) => { const s = ramp(t, 2.2 + i * 0.15, 3.6) * (1 - ramp(t, 7.8, 9.4)); size(c, (1.35 + 0.25 * (i % 2)) * s); c.position.set(DOME[0] + 4 * (1 - s) - 1 + i * 0.75, topY + 0.65 + 0.3 * (i % 2) + 0.08 * Math.sin(t * 2 + i), DOME[1] - 0.2 + 0.2 * i) })
        size(bar, 1.5 * pop(part(t, 7.8, 8.2)) * (1 - ramp(t, 9.4, 9.8))); bar.position.set(foot.x, foot.y + 1.3 + 0.05 * Math.sin(t * 5), foot.z + 0.2)
        cheer.position.copy(hero.g.position).add(V(0, 0.9 * hold(t, 0, 1, 5, 7), 0)); cheer.updateMatrixWorld()
      },
      idle(t) { hero.head.rotation.x = -0.35 + 0.1 * Math.sin(t); hero.armR.rotation.x = -2.3 * Math.max(0, Math.sin(t * 0.7)) ** 6 },
      focus: 0.29, look: cheer, photo: 8.5,
    })

    // ---------- what the ice lets go of ----------
    const patch = kit.live(root, -2.9, ground(-2.9, -5.2) - 0.02, -5.15), slab = kit.live(patch)
    kit.area(slab, '#eaf5fa', [[-1.1, -0.4], [-0.3, -0.75], [0.7, -0.6], [1.15, 0], [0.5, 0.5], [-0.5, 0.55]], { h: 0.3 }); kit.area(slab, '#a9d6e8', [[-1.2, -0.4], [-0.3, -0.85], [0.8, -0.65], [1.25, 0], [0.55, 0.6], [-0.55, 0.65]], { h: 0.14 })
    const arrow = kit.live(patch, 0.75, 0.1, 0.4); kit.rod(arrow, '#8a6239', [0, 0, 0], [0, 0.6, 0], 0.018); kit.cone(arrow, '#50545e', 0.045, 0.12, 0, 0.58, 0, 4); for (const s of [-1, 1]) kit.box(arrow, '#e6d9c6', 0.05, 0.12, 0.012, s * 0.03, 0.03, 0)
    const ski = kit.live(patch, -0.85, 0, 0.35); kit.tube(ski, '#7a5636', [[0, 0, 0], [0, 0.5, 0], [0, 0.85, 0.02], [0, 1.02, 0.12]], 0.045)
    const tunic = kit.live(patch); kit.cut(tunic, '#8a7a4e', [[-0.2, 0], [0.2, 0], [0.17, 0.32], [0.33, 0.24], [0.37, 0.36], [0.17, 0.52], [-0.17, 0.52], [-0.37, 0.36], [-0.33, 0.24], [-0.17, 0.32]], 0.05); kit.box(tunic, '#6d5f3a', 0.1, 0.09, 0.06, 0.08, 0.08, 0); kit.box(tunic, '#a39263', 0.09, 0.08, 0.06, -0.08, 0.24, 0); kit.ball(tunic, '#4a4028', 0.06, 0, 0.52, 0.0, 0.025, 0.04)
    const finder = kit.person(patch, -1.5, 0, 0.8, { coat: '#d9402f', hat: '#f2f2ee', size: 2 })
    const cold = kit.person(patch, 1.45, 0, 0.35, { coat: '#d9e8ee', trousers: '#a9bfca', skin: '#e4eef2', hair: '#b7c6cf', size: 1.9 })
    const mine = say(patch, 'That’s mine!', 0.42, 0.25, 1.55, 0.35)
    secret('tunic', patch, {
      seconds: 9.5,
      cues: [...[0.3, 0.9, 1.5, 2.1].map((s, i): [number, () => void] => [s, () => { sound.note(88 - i * 3, { voice: 'glass', dur: 0.2 }); sparks.burst(spot(patch, -0.6 + i * 0.45, 0.25, 0.4), { n: 9, colors: ['#bfe6f5', '#ffffff'], up: 0.8, speed: 0.6, size: 0.05 }) }]), [4.2, () => sound.tune('60:.5 63:.5 67:.5 72', { bpm: 220, voice: 'glass' })], [6.1, () => sound.glide(300, 700, { dur: 0.4, vol: 0.07 })], [7, () => sound.tune('84:.2 83:.2 84:.2 83:.2 84:.2 83:.2', { bpm: 260, voice: 'wood', vol: 0.07 })]],
      play(t) {
        const melt = ramp(t, 0.2, 2.6) * (1 - ramp(t, 8.8, 9.5)), show = ramp(t, 1, 2.6) * (1 - ramp(t, 8.6, 9.1)), lift = ramp(t, 3.6, 4.3) * (1 - ramp(t, 8.4, 8.8)), bye = 1 - ramp(t, 8.9, 9.3)
        slab.scale.set(1 - 0.35 * melt, 1 - 0.85 * melt, 1 - 0.35 * melt)
        ski.position.y = -0.75 + 0.8 * show; ski.rotation.z = 0.25; arrow.position.y = -0.2 + 0.35 * show; arrow.rotation.z = -0.35
        tunic.position.set(lerp(0, -0.35, lift), 0.06 + 0.1 * melt + 0.02 * lift, lerp(0.4, 0.92, lift)); tunic.rotation.x = -1.45 * (1 - lift); tunic.scale.setScalar(lerp(0.7, 1.35, Math.max(show * 0.5, lift)))
        const come = ramp(t, 1.8, 3.2); finder.g.position.set(lerp(-2, -0.36, come), 0, lerp(1, 0.5, come)); finder.g.rotation.y = lerp(1.5, 0, ramp(t, 3, 3.5)); finder.walk(t * 9, come > 0 && come < 1 ? 0.6 : 0); size(finder.g, 2 * part(t, 1.6, 1.9) * bye)
        finder.armL.rotation.x += -1.5 * lift; finder.armR.rotation.x += -1.5 * lift; finder.head.rotation.y = 0.8 * hold(t, 6.4, 6.7, 8.2, 8.5)
        const chill = hold(t, 5.6, 6, 8.8, 9.2); size(cold.g, 1.9 * chill); cold.g.position.set(0.62 + 0.02 * Math.sin(t * 50) * chill, 0, 0.45); cold.g.rotation.y = -0.6; cold.armL.rotation.set(-1.5, 0, 0.7); cold.armR.rotation.set(t > 6.3 && t < 8.3 ? -1.6 : -1.5, 0, t > 6.3 && t < 8.3 ? 0 : -0.7)
        size(mine, pop(part(t, 6.4, 6.8)) * (1 - ramp(t, 8.4, 8.8)))
      },
      focus: 0.17, look: [0, 1.3, 0.3], photo: 7.2,
    })

    // ---------- opening the road over Sognefjellet ----------
    const pass = kit.live(root, -9.9, ground(-9.9, 2.3) - 0.05, 2.3); pass.rotation.y = 0.4
    kit.box(pass, '#4d4f58', 3.7, 0.08, 0.62, 0, 0.02, 0)
    for (let i = 0; i < 5; i++) kit.box(pass, '#f3e7b0', 0.3, 0.01, 0.03, -1.5 + i * 0.75, 0.1, 0)
    kit.cut(pass, '#f7fbfd', [[-1.85, 0], [1.75, 0], [1.6, 0.6], [0.9, 0.95], [0, 1.05], [-1, 0.9], [-1.65, 0.55]], 0.55, 0, 0.02, -0.6); kit.cut(pass, '#e4eff5', [[-1.7, 0], [1.7, 0], [1.5, 0.2], [0.4, 0.3], [-1, 0.28]], 0.4, 0, 0.02, 0.53)
    const plug = Array.from({ length: 7 }, (_, i) => { const g = kit.live(pass, -0.65 + i * 0.33, 0.06, 0); kit.box(g, i % 2 ? '#f3f8fb' : '#fbfdfe', 0.335, 0.62 + 0.12 * dice(i, 3), 0.64); return g })
    const blower = kit.live(pass, -1.15, 0.1, 0)
    kit.box(blower, '#f08a1c', 0.42, 0.24, 0.42, -0.1, 0.1, 0); kit.box(blower, '#f08a1c', 0.26, 0.26, 0.36, -0.14, 0.34, 0); kit.box(blower, kit.window, 0.27, 0.13, 0.3, -0.13, 0.42, 0); kit.box(blower, '#33343c', 0.1, 0.3, 0.56, 0.2, 0.02, 0); kit.rod(blower, '#33343c', [0.17, 0.3, -0.05], [0.13, 0.58, -0.12], 0.05)
    for (const u of [-0.24, 0.05]) for (const s of [-1, 1]) kit.disk(blower, '#22202b', 0.09, 0.07, u, 0.09, s * 0.2 - 0.035).rotation.x = Math.PI / 2
    const drum = kit.live(blower, 0.27, 0.16, 0); for (let i = 0; i < 4; i++) { const b = kit.box(drum, '#d8202a', 0.03, 0.24, 0.5, 0, -0.12, 0); b.rotation.z = (i * Math.PI) / 4 }
    const queue = ['#c8202f', '#3b7ea1', '#e9b23b'].map((c) => { const g = kit.car(pass, c); g.scale.setScalar(1.15); for (const s of [-0.04, 0.04]) kit.box(g, '#fff3d0', 0.5, 0.015, 0.025, 0, 0.27, s); return g })
    const bather = kit.person(pass, 0.4, 1.0, -0.55, { coat: '#f3c39c', trousers: '#2f7fb5', hair: '#e0b04a', size: 1.35 }); kit.box(bather.g, '#d8202a', 0.05, 0.62, 0.02, 0.2, 0, 0); kit.box(bather.g, '#d8202a', 0.05, 0.62, 0.02, 0.27, 0, 0); for (const s of [-1, 1]) kit.box(bather.head, '#17171c', 0.06, 0.035, 0.02, s * 0.036, 0.055, 0.08)
    const jet = (k: number) => spot(pass, -0.95 + k * 2.3, 0.75, -0.1)
    secret('plough', pass, {
      seconds: 9.5,
      cues: [[0.2, () => sound.glide(60, 110, { dur: 1, type: 'sawtooth', vol: 0.1 })], ...Array.from({ length: 13 }, (_, i): [number, () => void] => [0.6 + i * 0.27, () => { sparks.burst(jet(i / 12), { n: 13, colors: ['#ffffff', '#eaf4f9'], up: 3.4, speed: 1.1, gravity: 4.5, size: 0.085, life: 1.3 }); if (i % 3 === 0) sound.hiss({ from: 700, to: 400, dur: 0.9, vol: 0.14 }) }]), [5, () => sound.tune('72:.4 72', { bpm: 240, voice: 'brass' })], [6.6, () => sound.tune('67:.5 72:.5 76', { bpm: 230 })]],
      play(t) {
        const k = part(t, 0.5, 4.1), away = ramp(t, 4.2, 5), reset = ramp(t, 8.9, 9.5), x = -1.15 + 2.3 * k
        blower.position.x = t > 8.8 ? -1.15 : x + 0.5 * away; blower.position.y = 0.1 + 0.012 * Math.sin(t * 60) * hold(t, 0.3, 0.5, 4, 4.2); drum.rotation.z = -t * 14 * (t < 4.2 ? 1 : 0)
        size(blower, t > 8.8 ? pop(part(t, 9, 9.5)) : 1 - ramp(t, 4.7, 5))
        plug.forEach((g, i) => { const px = -0.65 + i * 0.33, gone = part(x + 0.35, px - 0.12, px + 0.12); g.visible = gone < 1 || reset > 0; g.scale.y = Math.max(0.01, t > 8.8 ? reset : 1 - gone) })
        queue.forEach((g, i) => { const s = part(t, 4.6 + i * 0.75, 7.4 + i * 0.75); g.visible = t > 4.6 + i * 0.75 - 0.3 && s < 1; g.position.set(-1.7 + 3.35 * s, 0.1 + 0.015 * Math.sin(t * 20 + i), 0) })
        const b = pop(part(t, 5.6, 6)) * (1 - ramp(t, 8.7, 9)); size(bather.g, 1.35 * b); bather.armL.rotation.z = -2.5 + 0.4 * Math.sin(t * 11); bather.g.position.y = 0.98 + 0.12 * Math.abs(Math.sin(t * 6)) * hold(t, 6, 6.2, 8, 8.4)
      },
      idle(t) { drum.rotation.z = -t * 0.8; blower.position.y = 0.1 + 0.006 * Math.sin(t * 40) },
      focus: 0.25, look: [0, 0.6, 0], photo: 2.6,
    })

    // ---------- the unlocked cabin, and the way there ----------
    const hut = kit.live(root, CX, ground(CX, CZ) - 0.02, CZ); hut.rotation.y = 0.25
    const marks: P2[] = [[CX + 3.4, CZ + 3.2], [CX + 2, CZ + 3.1], [CX + 0.9, CZ + 2.3]]
    marks.forEach(([x, z]) => { const y = ground(x, z) - 0.02; stones(root, x, y, z, 1.7); kit.box(root, '#bdbab2', 0.36, 0.34, 0.1, x, y + 0.44, z); kit.box(root, '#d8202a', 0.27, 0.08, 0.03, x, y + 0.67, z + 0.05); kit.box(root, '#d8202a', 0.08, 0.23, 0.03, x, y + 0.47, z + 0.05) })
    const W = 1.7, D = 1.25, HH = 0.62, wood = '#a34a32'
    kit.box(hut, '#c9a878', W, 0.05, D); kit.box(hut, wood, W, HH, 0.06, 0, 0, -D / 2); for (const s of [-1, 1]) kit.box(hut, wood, 0.06, HH, D, (s * W) / 2, 0, 0)
    kit.box(hut, wood, W * 0.62, HH, 0.06, -W * 0.19, 0, D / 2); kit.box(hut, wood, W * 0.12, HH, 0.06, W * 0.44, 0, D / 2); kit.box(hut, '#fff3df', 0.34, 0.28, 0.08, -0.4, 0.22, D / 2); kit.box(hut, kit.window, 0.28, 0.22, 0.1, -0.4, 0.25, D / 2)
    for (const s of [-1, 1]) kit.cut(hut, wood, [[-D / 2, 0], [D / 2, 0], [0, 0.42]], 0.06, (s * W) / 2, HH, 0).rotation.y = Math.PI / 2
    // Inside: a stove, a bed, and shelves of tins.
    kit.box(hut, '#2f3036', 0.24, 0.3, 0.22, 0.02, 0.05, -0.42); kit.box(hut, kit.glow('#ff8a3c', '#e8702c'), 0.14, 0.1, 0.02, 0.02, 0.14, -0.3)
    kit.box(hut, '#8d6f52', 0.34, 0.16, 0.8, -0.62, 0.05, -0.12); kit.box(hut, '#3b6ea1', 0.36, 0.07, 0.5, -0.62, 0.2, 0.05); kit.box(hut, '#ffffff', 0.26, 0.08, 0.18, -0.62, 0.21, -0.4)
    for (const y of [0.24, 0.46]) { kit.box(hut, '#d9b98a', 0.6, 0.03, 0.16, 0.5, y, -0.5); for (let i = 0; i < 5; i++) kit.disk(hut, ['#c8202f', '#e9b23b', '#4f9a63', '#3b7ea1', '#e08a2b'][(i + Math.round(y * 9)) % 5], 0.045, 0.11, 0.29 + i * 0.105, y + 0.03, -0.49, 0.045, 10) }
    const cash = kit.live(hut, 0.62, 0.05, -0.08); kit.box(cash, '#2f8f4e', 0.26, 0.26, 0.2); kit.box(cash, '#16321f', 0.12, 0.012, 0.03, 0, 0.256, 0)
    const roof = kit.live(hut, 0, HH + 0.42, 0); for (const s of [-1, 1]) kit.box(roof, '#6f8f4e', W + 0.22, 0.07, 0.88, 0, -0.25, s * 0.35).rotation.x = s * 0.59; kit.box(roof, '#7a7a80', 0.14, 0.3, 0.14, 0.05, -0.1, -0.3)
    const door = kit.live(hut, 0.2, 0, D / 2 + 0.01); kit.box(door, '#2f5f7f', 0.42, 0.54, 0.05, 0.21, 0.03, 0); kit.ball(door, '#e2b04a', 0.03, 0.35, 0.3, 0.04)
    const guest = kit.person(hut, 0, 0, 0, { coat: '#e9b23b', hat: '#23356b', size: 1.35 }); rucksack(guest.g, '#c8392b')
    const tin = kit.live(hut); kit.disk(tin, '#4fb0d8', 0.07, 0.16); kit.disk(tin, '#ffd84a', 0.072, 0.06, 0, 0.05, 0)
    const coins = [0, 1, 2].map(() => { const g = kit.live(hut); kit.disk(g, '#f0c23c', 0.075, 0.03, 0, -0.015, 0).rotation.x = Math.PI / 2; return g })
    const fog = [0, 1, 2, 3].map((i) => kit.cloud(hut, 0, 0, 0, 1, i % 2 ? '#e6ebee' : '#f4f6f7'))
    const local = (x: number, z: number) => { const v = V(x, ground(x, z), z); root.updateMatrixWorld(true); return hut.worldToLocal(v) }
    const stops = [local(CX + 4, CZ + 3.7), local(CX + 3.1, CZ + 3.7), local(CX + 1.7, CZ + 3.55), local(CX + 0.7, CZ + 2.7), V(0.42, 0, 1.05), V(0.42, 0.05, 0.2)], tail = kit.live(root)
    act('cabin', hut, {
      seconds: 13,
      cues: [[0.2, () => wind(0.12, 3)], ...[1.1, 2.1, 3.1].map((s, i): [number, () => void] => [s, () => sound.note(64 + i * 3, { voice: 'wood', dur: 0.3 })]), [4.7, () => { sound.note(90, { dur: 0.1, voice: 'glass' }); sound.note(52, { delay: 0.2, dur: 0.2, voice: 'wood' }) }], [6.4, () => sound.hiss({ from: 300, to: 900, dur: 0.6, vol: 0.08 })], [8.2, () => sound.note(76, { voice: 'glass', dur: 0.3 })], ...[0, 1, 2].map((i): [number, () => void] => [9.55 + i * 0.4, () => { sound.note(86 + i * 3, { dur: 0.25 }); sparks.burst(spot(hut, 0.62, 0.4, -0.08), { n: 6, colors: ['#ffe08a'], up: 0.9, speed: 0.4, size: 0.035 }) }])],
      play(t) {
        const leg = (a: number, b: number, i: number) => guest.g.position.lerpVectors(stops[i], stops[i + 1], ramp(t, a, b))
        if (t < 1) leg(0.2, 1, 0); else if (t < 2) leg(1.2, 2, 1); else if (t < 3) leg(2.2, 3, 2); else if (t < 5) leg(3.1, 4.4, 3); else leg(5.2, 5.8, 4)
        const moving = [[0.2, 1], [1.2, 2], [2.2, 3], [3.1, 4.4], [5.2, 5.8]].some(([a, b]) => t > a && t < b), i = t < 1 ? 0 : t < 2 ? 1 : t < 3 ? 2 : t < 5 ? 3 : 4, dir = stops[i + 1].clone().sub(stops[i])
        guest.walk(t * 10, moving ? 0.6 : 0); guest.g.rotation.y = t < 6 ? Math.atan2(dir.x, dir.z) : t < 8.6 ? Math.PI : t < 11.2 ? 1.9 : 0.1
        size(guest.g, 1.35 * part(t, 0, 0.3) * (1 - part(t, 12.6, 12.9)))
        door.rotation.y = 1.9 * hold(t, 4.8, 5.2, 12, 12.6)
        const open = hold(t, 5.6, 6.6, 11.8, 12.8); roof.position.set(0.1 * open, HH + 0.42 + 1.15 * open, -0.95 * open); roof.rotation.x = -0.35 * open
        guest.armR.rotation.x += -1.9 * hold(t, 6.9, 7.3, 8.2, 8.5) - 1.5 * hold(t, 9, 9.2, 10.5, 10.8) - 2.2 * hold(t, 11.3, 11.6, 12.3, 12.5)
        const have = ramp(t, 7.4, 8.2); tin.visible = t > 7.2 && t < 12.6; tin.position.set(lerp(0.5, 0.06, have), lerp(0.5, 0.6, have) + 0.25 * hop(t, 7.4, 8.2), lerp(-0.42, 0.32, have)); tin.scale.setScalar(1 + 0.5 * have); tin.rotation.y = t > 8.2 ? t * 2 : 0; 
        coins.forEach((c, j) => { const s = part(t, 9.1 + j * 0.4, 9.6 + j * 0.4); c.visible = s > 0 && s < 1; c.position.set(lerp(0.42, 0.62, s), lerp(0.55, 0.32, s) + 0.5 * hop(s, 0, 1), lerp(0.2, -0.08, s)); c.rotation.y = t * 9 })
        cash.scale.setScalar(1 + 0.25 * hold(t, 8.9, 9.1, 10.6, 11) + 0.1 * boing(t, 9.6) + 0.1 * boing(t, 10) + 0.1 * boing(t, 10.4))
        fog.forEach((c, j) => { const k = hold(t, 0.1 + j * 0.1, 0.9, 4.2, 5.4); size(c, (0.7 + 0.15 * (j % 2)) * k); const p = stops[Math.min(3, j)]; c.position.set(p.x - 0.7 + (t - 2) * 0.12, p.y + 0.2 + 0.1 * Math.sin(t + j), p.z - 1.0) })
        hut.updateMatrixWorld(); tail.position.copy(spot(guest.g, 0, 0.3, 0)).lerp(spot(hut, 0.15, 0.5, 0), ramp(t, 4, 5.4)); tail.updateMatrixWorld()
      },
      focus: 0.21, look: tail,
    })

    // ---------- Store Skagastølstind ----------
    const party2 = kit.live(root), [PX, PZ] = STOREN, pY = ground(PX, PZ), wall = trail([[PX + 0.1, PZ + 3.3], [PX + 0.5, PZ + 2.4], [PX + 0.35, PZ + 1.55], [PX + 0.15, PZ + 0.7], [PX, PZ + 0.02]])
    const cecil = kit.person(party2, 0, 0, 0, { coat: '#d2aa66', trousers: '#8a7a5a', hair: '#6d4630', size: 1.6 }); kit.disk(cecil.head, '#5a4630', 0.13, 0.02, 0, 0.11, 0); kit.disk(cecil.head, '#5a4630', 0.085, 0.08, 0, 0.12, 0)
    kit.ball(cecil.head, '#6d4630', 0.05, 0, 0.035, 0.07, 0.022, 0.02)
    const others = ['#6f9fd0', '#a9bd70'].map((c) => doll(party2, c, { hair: '#3a2d28' }))
    const therese = kit.person(party2, 0, 0, 0, { coat: '#a3283c', trousers: '#3a3140', hair: '#4a3226', size: 1.6 }); kit.disk(therese.head, '#3a3140', 0.12, 0.02, 0, 0.12, 0); kit.disk(therese.head, '#3a3140', 0.075, 0.06, 0, 0.13, 0)
    const cairn = kit.live(party2, PX + 0.32, pY - 0.12, PZ + 0.18), hanky = kit.live(party2, PX + 0.32, pY + 0.1, PZ + 0.18); stones(cairn, 0, 0, 0, 1.3)
    kit.rod(hanky, '#d9d2c0', [0, 0, 0], [0, 0.75, 0], 0.014); const cloth = kit.live(hanky, 0, 0.55, 0); kit.box(cloth, '#ffffff', 0.4, 0.3, 0.02, 0.21, -0.08, 0)
    const years = [say(party2, '1876', 0.5, PX - 1.45, pY + 0.7, PZ + 0.3), say(party2, '1894', 0.5, PX - 1.45, pY + 0.7, PZ + 0.3)], lens = kit.live(root)
    act('storen', party2, {
      seconds: 11.5,
      cues: [[0.3, () => wind(0.1, 2.5)], [0.4, () => sound.tune('55 r 55 r 57 r 57 r 59 r 59 r 60 r 62 r 64', { bpm: 260, voice: 'wood', vol: 0.1 })], [2.6, () => sound.tune('60:.5 58:.5', { bpm: 160, voice: 'wood' })], [5, () => { sound.tune('67:.5 72:.5 76', { bpm: 220, voice: 'brass', vol: 0.08 }); sparks.burst([PX + 0.3, pY + 0.8, PZ + 0.2], { n: 20, colors: ['#ffffff'] }) }], [8.4, () => { sound.found(); sparks.burst([PX, pY + 1, PZ + 0.2], { n: 40 }) }]],
      play(t) {
        const go = 0.5 * part(t, 0.3, 2.5) + 0.5 * part(t, 3, 4.6), end = 1 - ramp(t, 10.9, 11.3)
        put(cecil.g, wall, go); cecil.g.position.z += 0.12 * (1 - go); size(cecil.g, 1.6 * part(t, 0, 0.3) * end); cecil.walk(t * 11, go > 0 && go < 1 && !(t > 2.5 && t < 3) ? 0.8 : 0); if (t > 4.6) cecil.g.rotation.y = lerp(0, -0.9, ramp(t, 8, 8.4))
        cecil.armR.rotation.z = 2.6 * hold(t, 4.8, 5.1, 6.6, 6.9); cecil.armL.rotation.x += -1.4 * hold(t, 8.2, 8.5, 10.6, 10.9)
        others.forEach((g, i) => { const k = 0.46 * part(t, 0.5 + i * 0.25, 2.7 + i * 0.2) - 0.05 * i; put(g, wall, k); g.position.z += 0.15; g.position.x += i ? 0.45 : 0.1; if (t > 2.9) g.rotation.y = 0.2; g.rotation.z = 0.12 * Math.sin(t * 7 + i) * (t > 2.9 ? 0.4 : 1); size(g, 1.45 * part(t, 0.1, 0.4) * (1 - ramp(t, 6, 6.5))) })
        const up = part(t, 6.2, 8); put(therese.g, wall, up); therese.g.position.x -= 0.42 * ramp(up, 0.7, 1); therese.g.position.y = Math.max(therese.g.position.y, lerp(0, pY - 0.1, ramp(up, 0.85, 1))); therese.g.position.z += 0.12; if (up === 1) therese.g.rotation.y = 0.7
        size(therese.g, 1.6 * part(t, 6.1, 6.4) * end); therese.walk(t * 12, up > 0 && up < 1 ? 0.8 : 0); therese.armL.rotation.z = -2.6 * hold(t, 8.1, 8.4, 10.6, 10.9); therese.armR.rotation.x += -1.4 * hold(t, 8.2, 8.5, 10.6, 10.9)
        size(cairn, pop(part(t, 4.6, 5)) * end); size(hanky, pop(part(t, 5, 5.4)) * end); cloth.rotation.y = 0.35 * Math.sin(t * 6)
        size(years[0], pop(part(t, 5, 5.4)) * (1 - ramp(t, 6.2, 6.5))); size(years[1], pop(part(t, 8, 8.4)) * end)
        lens.position.copy(wall.getPointAt(0.35 + 0.65 * Math.max(go, 0))); lens.position.y = lerp(ground(lens.position.x, lens.position.z) + 0.6, pY + 0.2, go); if (t > 9.99) lens.position.set(PX, pY + 0.2, PZ); lens.updateMatrixWorld()
      },
      focus: 0.32, look: lens,
    })

    // ---------- Lom stave church, and a letter under the floor ----------
    const LY = ground(LX, LZ), church = kit.live(root, LX, LY + 0.02, LZ), tar = '#74492c', dark = '#4d3424'
    church.rotation.y = -Math.PI / 2 // the altar is in the east, the door in the west
    const nave = kit.group(church, 0, 0, -0.35); nave.scale.setScalar(1.2)
    /** A roof along z over a box: walls, then two slopes. */
    const tier = (w: number, d: number, y: number, h: number, up: number, z = 0) => {
      kit.box(nave, tar, w, h, d, 0, y, z)
      kit.cut(nave, tar, [[-w / 2, 0], [w / 2, 0], [0, up]], d, 0, y + h, z)
      const s = Math.atan2(up, w / 2), len = Math.hypot(up, w / 2) + 0.12
      for (const k of [-1, 1]) kit.box(nave, dark, len, 0.05, d + 0.12, (k * w) / 4 + k * 0.03, y + h + up / 2 - 0.02, z).rotation.z = -k * s
    }
    tier(1.15, 1.1, 0, 0.34, 0.36); tier(0.72, 0.85, 0.5, 0.36, 0.44); tier(0.5, 0.5, 0, 0.42, 0.3, -0.75)
    tier(0.42, 0.34, 0, 0.36, 0.26, 0.68); kit.box(nave, '#2a1b14', 0.2, 0.3, 0.02, 0, 0, 0.86)
    kit.box(nave, tar, 0.3, 0.4, 0.3, 0, 1.15, 0); kit.cone(nave, dark, 0.27, 0.85, 0, 1.52, 0, 4).rotation.y = Math.PI / 4; kit.rod(nave, '#c9a23f', [0, 2.3, 0], [0, 2.5, 0], 0.012)
    for (const [y, z, k] of [[1.3, 0.46, 1], [1.3, -0.46, -1], [0.68, 0.6, 1]]) kit.tube(nave, '#7a5232', [[0, y - 0.05, z], [0, y + 0.09, z + k * 0.08], [0, y + 0.18, z + k * 0.05], [0, y + 0.19, z + k * 0.16]], 0.025)
    for (const [x, z] of [[0.6, 2.1], [-0.5, 1.95], [-0.9, -1.1]]) { kit.box(church, '#a5a49c', 0.13, 0.22, 0.05, x, 0, z - 0.4) }
    // The bakery, with its queue.
    const shop = kit.house(root, '#d9c08a', 3.94, -7.2, { w: 0.7, d: 0.62, h: 0.5, y: LOW + 0.02, turn: 0.2, roof: '#8a4a3a' }); kit.sign(shop, 'BAKERI', 0.16, 0.05, 0.62, 0.42)
    ;['#c8202f', '#3b7ea1', '#e9b23b', '#4f9a63', '#8a5a9e', '#e08a2b'].forEach((c, i) => { const g = doll(root, c, { hair: ['#e0b04a', '#6d4630', '#2b2024'][i % 3] }, true); g.position.set(3.64 - i * 0.27, LOW + 0.05, -6.72 + 0.03 * i); g.rotation.y = 1.6 + 0.2 * (i % 2); g.scale.setScalar(0.9) })
    const yard = kit.live(root, LX + 0.35, LY + 0.02, LZ + 1.3), had = kit.person(yard, 0, 0, 0, { coat: '#3d6a9a', trousers: '#6b5a3c', hair: '#c98f3f', size: 1.45 }), gud = kit.person(yard, 0, 0, 0, { coat: '#b3303c', hair: '#e0b04a', size: 1.45 }), kol = kit.person(yard, 0, 0, 0, { coat: '#4f7a4a', trousers: '#4a3a30', hair: '#3a2620', size: 1.55 })
    kit.cone(gud.g, '#b3303c', 0.16, 0.3, 0, 0, 0); kit.ball(gud.head, '#e0b04a', 0.05, 0, -0.03, -0.09, 0.1, 0.04)
    yard.rotation.y = -0.25
    const stick = kit.live(yard); kit.box(stick, '#d9b27a', 0.5, 0.09, 0.05); for (let i = 0; i < 7; i++) { const m = kit.box(stick, '#5a3a22', 0.014, 0.07, 0.056, -0.2 + i * 0.066, 0.01, 0); m.rotation.z = i % 3 ? 0.35 * (i % 2 ? 1 : -1) : 0 }
    const plank = kit.live(yard, -0.36, 0.0, 0.5); kit.box(plank, '#9b7a58', 0.72, 0.05, 0.24, 0.36, 0.05, 0)
    const boards = kit.live(yard); for (const z of [0.24, 0.76]) kit.box(boards, '#8d6f52', 0.8, 0.05, 0.24, 0, 0.03, z); kit.box(boards, '#1d1512', 0.74, 0.02, 0.26, 0, 0.02, 0.5)
    const ask = say(yard, 'Marry me?', 0.42, -0.75, 1.3, 0.2), hmm = say(yard, '…', 0.42, 0.1, 1.45, 0.2); ask.rotation.y = hmm.rotation.y = 0.51
    act('stave', yard, {
      seconds: 11.5,
      cues: [[0.4, () => sound.tune('62:.5 65:.5 69 67:.5 65:.5 62', { bpm: 150, voice: 'organ', vol: 0.08 })], [2.6, () => sound.tune('69:.5 74', { bpm: 170, voice: 'glass' })], [4.4, () => sound.tune('57:.5 57:.5', { bpm: 200, voice: 'wood' })], [7.5, () => sound.glide(200, 320, { dur: 0.4, type: 'triangle' })], [8.6, () => { sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.2 }); sparks.burst(spot(yard, 0, 0.1, 0.55), { n: 14, colors: ['#d9c8a8'], up: 0.6, speed: 0.8, size: 0.04 }) }]],
      play(t) {
        const on = part(t, 0, 0.3) * (1 - part(t, 11, 11.3)), come = ramp(t, 0.3, 1.8), kc = ramp(t, 3.4, 4.6), hide = ramp(t, 6.4, 7.2)
        size(had.g, 1.45 * on); size(gud.g, 1.45 * on); size(kol.g, 1.55 * part(t, 3.2, 3.5) * on); boards.visible = plank.visible = t > 0 && t < 11.3
        had.g.position.set(lerp(-1.35, -0.62, come), 0, 0.35); had.g.rotation.y = t < 6 ? 1.3 : lerp(1.3, 0.3, ramp(t, 8.8, 9.3)); had.walk(t * 9, come > 0 && come < 1 ? 0.6 : 0); had.armR.rotation.x += -1.4 * hold(t, 1.6, 1.9, 2.5, 2.9)
        kol.g.position.set(lerp(1.7, 0.95, kc), 0, 0.35); kol.g.rotation.y = -1.3 + ramp(t, 8.8, 9.3); kol.walk(t * 9, kc > 0 && kc < 1 ? 0.6 : 0); kol.armL.rotation.x += -1.7 * hold(t, 4.6, 4.9, 6.2, 6.5)
        gud.g.position.set(0.08, 0.05, lerp(0.05, 0.12, hide)); gud.g.rotation.y = -1 * hold(t, 0.3, 0.8, 2.6, 3); gud.head.rotation.y = -0.9 * hold(t, 4.8, 5, 5.3, 5.5) + 0.9 * hold(t, 5.5, 5.7, 6, 6.2); gud.armL.rotation.x = -1.3 * hold(t, 2.2, 2.6, 7.4, 7.9); gud.armR.rotation.x = gud.armL.rotation.x
        const give = ramp(t, 2.2, 2.8), drop = ramp(t, 7.6, 8.1); stick.visible = t > 0.3 && t < 8.35; stick.position.set(lerp(had.g.position.x + 0.25, 0.08, give), lerp(0.42, 0.5, give) - 0.5 * drop, lerp(0.5, 0.42, give) + 0.1 * drop); stick.scale.setScalar(1.15)
        plank.rotation.z = 1.2 * hold(t, 7.1, 7.5, 8.35, 8.6); gud.g.position.y += 0.12 * hop(t, 8.5, 8.8)
        size(ask, pop(part(t, 1.9, 2.3)) * (1 - ramp(t, 4, 4.3))); size(hmm, pop(part(t, 4.8, 5.1)) * (1 - ramp(t, 6.3, 6.6)))
        const shrug = hold(t, 9.3, 9.7, 10.7, 11); for (const p of [had, kol]) { p.armL.rotation.z = -1.1 * shrug; p.armR.rotation.z = 1.1 * shrug; p.head.rotation.z = 0.25 * shrug } ; gud.armL.rotation.z = 0
      },
      focus: 0.25, look: [0, 0.55, -0.1],
    })

    // ---------- the giant that looks like a hill ----------
    const giant = kit.live(root, GX, LOW - 0.05, GZ), rock = '#7c7f80', moss = '#7f9458'
    giant.rotation.y = -0.12; giant.scale.setScalar(1.12)
    kit.ball(giant, rock, 1.15, 0.25, 0.4, 0, 0.8, 0.85); kit.ball(giant, moss, 0.95, 0.35, 0.62, -0.05, 0.66, 0.7); kit.ball(giant, rock, 0.6, -0.75, 0.3, 0.1, 0.6, 0.8)
    kit.cone(giant, rock, 0.72, 1.55, 1.75, 0, 0, 7); kit.cone(giant, '#f3f8fb', 0.25, 0.53, 1.75, 1.03, 0, 7); kit.ball(giant, rock, 0.5, 2.45, 0.2, 0.2, 0.38, 0.4); for (const z of [0, 0.22, 0.42]) kit.ball(giant, '#8d9091', 0.14, 2.75, 0.42, z, 0.17, 0.12)
    for (const [x, z, h] of [[0.1, 0.1, 0.62], [0.55, -0.15, 0.7], [0.75, 0.25, 0.5], [-0.05, -0.3, 0.55]]) kit.spruce(giant, x, z, h, 1.15)
    const skull = kit.live(giant, -1.65, 0.62, 0.05)
    kit.ball(skull, rock, 0.62, 0, 0, 0, 0.72, 0.6); kit.ball(skull, moss, 0.6, 0, 0.32, -0.12, 0.52, 0.56)
    kit.ball(skull, '#8d9091', 0.17, 0, -0.02, 0.68, 0.24, 0.24); kit.box(skull, '#6b6e70', 0.82, 0.13, 0.2, 0, 0.22, 0.5)
    for (const s of [-1, 1]) kit.ball(skull, rock, 0.12, s * 0.62, 0, 0, 0.2, 0.14)
    for (const [x, y, k] of [[-0.3, -0.42, 0.5], [0, -0.52, 0.65], [0.3, -0.42, 0.5]]) { const b = kit.cone(skull, '#4d7350', 0.2 * k * 2, 0.95 * k * 1.3, x, y, 0.38, 7); b.rotation.x = Math.PI - 0.15 }
    const mouth = kit.live(skull, 0, -0.3, 0.55); kit.ball(mouth, '#2d2620', 0.15, 0, 0, 0, 0.06, 0.06)
    const lids = [-1, 1].map((s) => { kit.ball(skull, '#5d6062', 0.115, s * 0.24, 0.08, 0.52, 0.06, 0.07); const e = kit.live(skull, s * 0.24, 0.09, 0.53); kit.ball(e, kit.lit('#ffe27a'), 0.125, 0, 0, 0, 0.115, 0.08); kit.ball(e, '#1a1712', 0.05, 0, 0, 0.07, 0.06, 0.03); return e })
    const paw = kit.live(giant, -0.7, 0.35, 0.85); kit.rod(paw, rock, [0, 0, 0], [-0.0, 0.95, 0.1], 0.19); kit.ball(paw, '#8d9091', 0.25, 0, 1.08, 0.1, 0.22, 0.17); for (const x of [-0.17, 0, 0.17]) kit.rod(paw, '#8d9091', [x, 1.15, 0.12], [x * 1.2, 1.42, 0.16], 0.065)
    const basis = (y: T.Vector3, z: T.Vector3) => { y.normalize(); const x = y.clone().cross(z).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y))) }
    const lying = basis(V(-1, 0.12, 0), V(0, 0.72, 0.7)), awake = basis(V(-0.35, 0.94, 0), V(-0.05, 0.1, 1))
    const thor = kit.person(giant, -2.6, 0.1, 1.0, { coat: '#3d5a80', trousers: '#5a4336', hair: '#d9602a', size: 1.7 }); kit.ball(thor.head, '#d9602a', 0.075, 0, 0.01, 0.05, 0.075, 0.05); kit.box(thor.g, '#b3202f', 0.2, 0.34, 0.03, 0, 0.03, -0.11)
    const hammer = kit.live(thor.armR, 0.03, -0.15, 0.02); kit.rod(hammer, '#8a5a36', [0, 0, 0], [0, 0, 0.3], 0.022); kit.box(hammer, kit.lit('#cfe4f5'), 0.3, 0.17, 0.17, 0, -0.085, 0.3); kit.halo(hammer, '#9fd0ff', 0.9, 0, 0, 0.3, { strength: 0.7, always: true })
    const lines = ['A leaf?', 'An acorn?', 'A bird?'].map((s) => say(giant, s, 0.5, -0.4, 2.5, 0.3))
    const stand = (z: number) => (ground(GX - 2.55 * 1.12, GZ + z * 1.12 - 0.33) - LOW + 0.05) / 1.12
    const blows = [1.6, 4.1, 6.6], brow = () => spot(giant, -2.05, 1.3, 0.6)
    secret('giant', giant, {
      seconds: 11.5, solo: true, // needs the same slope as the skiers
      when: 'night',
      otherwise: 'A hill with a nose. It seems to be snoring. Come back when it is dark.',
      cues: [[0.1, () => sound.glide(70, 45, { dur: 1.1, type: 'sawtooth', vol: 0.12 })], ...blows.flatMap((b, i): [number, () => void][] => [[b, () => { sound.note(31 - i, { voice: 'brass', dur: 0.8, vol: 0.2 }); sound.hiss({ from: 400, to: 90, dur: 1, vol: 0.25 }); sparks.burst(brow(), { n: 34, colors: ['#ffffff', '#9fd0ff', '#ffe27a'], speed: 2.4, up: 2, size: 0.07 }) }], [b + 0.8, () => sound.glide(120, 90 + i * 20, { dur: 0.5, type: 'sawtooth', vol: 0.09 })]]), [9.6, () => sound.glide(75, 45, { dur: 1.4, type: 'sawtooth', vol: 0.12 })]],
      play(t) {
        const wake = Math.max(...blows.map((b, i) => hold(t, b + 0.25, b + 0.6, b + 1.75 + (i === 2 ? 0.7 : 0), b + 2.15 + (i === 2 ? 0.8 : 0)) * (0.75 + 0.125 * i)))
        skull.quaternion.copy(lying).slerp(awake, wake); skull.position.set(-1.65 + 0.15 * wake, 0.62 + 0.75 * wake + 0.02 * Math.sin(t * 2), 0.05)
        lids.forEach((e) => (e.scale.set(1, Math.max(0.01, Math.min(1, wake * 1.7)), 1), (e.visible = wake > 0.03))); mouth.scale.set(1, 1 + 1.6 * Math.max(wake * Math.abs(Math.sin(t * 6)), 0), 1)
        paw.rotation.z = 1.5 * (1 - wake) + 0.12 * wake + 0.12 * Math.sin(t * 14) * wake; paw.position.y = 0.35 + 0.4 * wake
        hero.g.visible = t === 0; const here = part(t, 0.2, 0.6) * (1 - part(t, 9.9, 10.3)); size(thor.g, 1.7 * here)
        const strike = (b: number) => hold(t, b - 0.9, b - 0.25, b - 0.12, b), sneak = ramp(t, 9, 10.2), hide = Math.max(...blows.map((b) => hold(t, b + 0.25, b + 0.5, b + 1.4, b + 1.7)))
        thor.g.position.set(-2.55 - 0.15 * sneak, stand(0.95 + 0.25 * hide + 1.1 * sneak) + Math.max(...blows.map((b) => 0.7 * hop(t, b - 0.35, b + 0.1))), 0.95 + 0.25 * hide + 1.1 * sneak); thor.g.rotation.y = 2.2 - 2.0 * hide - 2.2 * sneak * (1 - hide)
        thor.armR.rotation.x = -3 * Math.max(...blows.map(strike)) - 0.9 * Math.max(...blows.map((b) => hold(t, b - 0.05, b, b + 0.1, b + 0.3))); thor.armL.rotation.z = -1.1 * hide; thor.legL.rotation.x = 0.6 * Math.sin(t * 10) * hold(t, 9, 9.1, 10, 10.2); thor.legR.rotation.x = -thor.legL.rotation.x
        lines.forEach((l, i) => size(l, pop(part(t, blows[i] + 0.7, blows[i] + 1)) * (1 - ramp(t, blows[i] + 1.8, blows[i] + 2.1))))
      },
      idle(t) { skull.position.y = 0.62 + 0.02 * Math.sin(t * 0.9) },
      focus: 0.23, look: [-1.4, 1.1, 0.4], photo: 5.3,
    })

    // Weather on its way somewhere else, and an eagle.
    const sky = [[-9.5, 7.4, -7.5, 1.1], [8.5, 6.2, -9, 1.2]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s)), eagle = kit.gull(root, 0, 6, 0, 1.7, '#5a4030')
    every((t) => { sky.forEach((c, i) => (c.position.x = [-9.5, 8.5][i] + 1.2 * Math.sin(t * 0.06 + i * 2))); const a = t * 0.25; eagle.position.set(6 + 3 * Math.cos(a), 5.6, 3 + 2.4 * Math.sin(a)); eagle.rotation.y = -a - Math.PI / 2; eagle.flap(Math.sin(t * 0.7) > 0.5 ? t * 5 : 0.2) })
  },
})
