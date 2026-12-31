import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import * as vehicles from '@/locations/norway/vehicles'
import { fire } from '../../shared'
import place from './location'
import { PINE, carriage, deer, doll, fox, muskox, pine, pineWall, ruff, winterNight, type Dress } from './parts'
import { ATNSJOEN, DRIVA, FOLLA, GRAVEL, LAGEN, OTTA, R, RAIL, ROAD, ROAD29, RONDVATNET, SITE, SNOHETTA, away, ground, mountains } from './terrain'

/** The opening view comes from the south-west: Snøhetta on the left, Rondane on the right, the valley in front. */
const YAW = -30, FACE = (YAW * Math.PI) / 180

export default defineScene(place, {
  view: { yaw: YAW, pitch: 37, distance: 48, target: [0.2, 0.6, 1.2], portrait: { yaw: YAW, pitch: 47, distance: 49, target: [-0.6, 1.2, 1] } },
  outside: {},
  sky: { day: ['#5b9fd6', '#eef1e6'], night: ['#0b1640', '#2f5596'] },
  air: ['gale', 'plover', 'river'],
  nearby: { muskox: 'muskox', dovreline: 'train', ruff: 'plover', guri: 'foghorn', priests: 'crows' },
  build({ kit, root, sound, sparks, secret, act, every }) {
    kit.island(root, { r: R, top: '#98994f', soil: '#7d6650', rock: '#6f7178' })
    mountains(kit, root)

    // ---------- small helpers ----------
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    const world = (g: T.Object3D, x = 0, y = 0, z = 0) => { g.updateWorldMatrix(true, false); return g.localToWorld(V(x, y, z)) }
    const size = (g: T.Object3D, k: number) => { g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)) }
    const line = (pts: readonly (readonly number[])[]) => new T.CatmullRomCurve3(pts.map(([x, z, y = 0]) => V(x, y, z)))
    /** A stage at one of the level spots, turned towards the opening view unless told otherwise. */
    const stage = (id: keyof typeof SITE, turn = FACE) => { const [x, z, , y] = SITE[id], g = kit.live(root, x, y, z); g.rotation.y = turn; return g }
    /** A board with a few words, turned towards the opening view. */
    const say = (p: T.Object3D, text: string, h: number, x: number, y: number, z: number, turn = 0) => {
      const g = kit.live(p, x, y, z), s = kit.sign(g, text, h), m = s.material as T.MeshStandardMaterial
      s.rotation.x = -0.4; g.rotation.y = turn; g.visible = false
      if (m.map) { m.emissive = new T.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.35 }
      return g
    }
    const who = (p: T.Object3D, coat: string, dress?: Dress) => doll(kit, p, coat, dress)
    /** Puts somebody on the ground of a stage, with a bounce in the step while `go` is above 0. */
    const pace = (g: T.Object3D, t: number, x: number, z: number, turn: number, go = 1, y = 0) => { g.position.set(x, y + 0.05 * go * Math.abs(Math.sin(t * 10)), z); g.rotation.set(0, turn, 0.08 * go * Math.sin(t * 10)) }
    const wind = (vol = 0.1, dur = 2) => sound.hiss({ from: 350, to: 750, dur, vol })
    const thump = (vol = 0.2) => { sound.note(31, { dur: 0.3, vol, voice: 'wood' }); sound.hiss({ from: 400, to: 120, dur: 0.35, vol: vol * 0.8 }) }

    // ---------- valleys: rivers, road, railway ----------
    /** A ribbon along a curve that has its own height. */
    const ribbon = (paint: string | T.Material, c: T.CatmullRomCurve3, width: number, lift: number, steps = 160) => {
      const pos: number[] = [], nor: number[] = [], ix: number[] = []
      for (let i = 0; i <= steps; i++) {
        const v = c.getPointAt(i / steps), d = c.getTangentAt(i / steps), k = Math.hypot(d.x, d.z)
        for (const s of [-1, 1]) { pos.push(v.x - (s * d.z * width) / 2 / k, v.y + lift, v.z + (s * d.x * width) / 2 / k); nor.push(0, 1, 0) }
        if (i < steps) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix)
      kit.mesh(root, g, paint).userData.way = { curve: c, width }
    }
    const wet = kit.water('#3f8fae', '#a5dbe2'), road = line(ROAD), rail = line(RAIL), side = line(ROAD29)
    ribbon(wet, line(LAGEN), 0.68, 0.07); ribbon(wet, line(DRIVA), 0.32, 0.07); ribbon(wet, line(FOLLA), 0.32, 0.07); ribbon(wet, line(OTTA), 0.4, 0.065)
    // Two railway bridges: over the Lågen south of Dovre, and over the Otta.
    for (const [x, z, a, len] of [[-8.74, 7.05, 0.1, 1.3], [-3.72, 14.42, 0.28, 0.8]]) { const g = kit.group(root, x, 0.45, z); g.rotation.y = a; for (const s of [-1, 1]) { kit.box(g, '#7d4038', 0.04, 0.05, len, s * 0.18, 0, 0); kit.box(g, '#7d4038', 0.04, 0.05, len * 0.8, s * 0.18, 0.26, 0); for (let i = 0; i <= 5; i++) kit.box(g, '#7d4038', 0.035, 0.26, 0.035, s * 0.18, 0.02, (i / 5 - 0.5) * len * 0.8) } }
    ribbon('#5b5f66', road, 0.27, 0.035, 220); ribbon('#5b5f66', side, 0.24, 0.03)
    ribbon('#8d857c', rail, 0.3, 0.03, 220); for (const s of [-0.075, 0.075]) { const c = new T.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => { const v = rail.getPointAt(i / 89), d = rail.getTangentAt(i / 89); return V(v.x - d.z * s, v.y, v.z + d.x * s) })); ribbon('#3f3b3d', c, 0.025, 0.05, 220) }
    kit.path(root, kit.water('#2d6f9c', '#8fc4dc'), [[4.72, 8.25], ...RONDVATNET, [4.95, 10.5]], 0.84, { y: 0.8 })
    kit.path(root, kit.water('#2a6796', '#8fc4dc'), [[10.55, 6.85], ...ATNSJOEN, [11.45, 12.1]], 1.84, { y: 0.5 })
    kit.area(root, wet, [[0.65, -5.75], [1, -6], [1.5, -5.85], [1.6, -5.4], [1.1, -5.3]], { y: 0.95, h: 0.07 }) // the tarn where the Folla begins
    const ways = [LAGEN, DRIVA, FOLLA, ROAD, RAIL, ROAD29, OTTA]
    const busy = (x: number, z: number, more = 0) => Math.hypot(x, z) > R - 0.5 || ways.some((w, i) => away(x, z, w) < (i ? 0.38 : 0.6) + more) || Object.values(SITE).some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.35 + more) || away(x, z, ATNSJOEN) < 1.1 || away(x, z, RONDVATNET) < 0.6 || away(x, z, GRAVEL) < 0.25 + more

    // ---------- woods, stones, villages ----------
    const low = (top: number) => (x: number, z: number) => busy(x, z) || ground(x, z) > top
    const birch = (p: T.Object3D, x: number, z: number, h: number, y: number) => kit.tree(p, x, z, h * 0.85, y, ['#e0b03c', '#cfa23a', '#c9b847', '#a9b04e'][Math.floor(dice(x, z) * 4)])
    kit.forest(root, 13.4, 1.5, 6.4, 120, { height: ground, size: 0.8, skip: low(0.95), seed: 4 })
    kit.forest(root, 13, -5.5, 5, 60, { height: ground, size: 0.75, skip: low(0.95), seed: 8 })
    kit.forest(root, 12.6, 3, 6, 40, { height: ground, kind: birch, size: 0.75, skip: low(1), seed: 2 })
    kit.forest(root, -8.5, 9.5, 6, 90, { height: ground, size: 0.75, skip: low(1.3), seed: 6 })
    kit.forest(root, 4, 14.5, 3.6, 46, { height: ground, size: 0.75, skip: low(1.3), seed: 11 })
    kit.forest(root, -13.5, 2, 4.4, 44, { height: ground, size: 0.75, skip: low(1), seed: 13 })
    kit.forest(root, 0.4, -14, 3.6, 60, { height: ground, kind: birch, size: 0.7, skip: low(1), seed: 9 })
    kit.forest(root, -6.5, 5, 5, 34, { height: ground, kind: birch, size: 0.6, skip: low(1.05), seed: 15 })
    for (let i = 0; i < 120; i++) {
      const a = dice(i, 5) * TAU, d = R * Math.sqrt(dice(i, 6)), x = Math.cos(a) * d, z = Math.sin(a) * d, y = ground(x, z)
      if (y < 0.6 || y > 2 || busy(x, z)) continue
      if (i % 3) kit.ball(root, i % 2 ? '#9a9a94' : '#b9b6a4', 0.09 + 0.1 * dice(i, 8), x, y + 0.02, z, 0.08)
      else for (let k = 0; k < 3; k++) kit.ball(root, k % 2 ? '#c4682f' : '#a94a2c', 0.11, x + 0.16 * k, y + 0.03, z + 0.1 * Math.sin(k * 5), 0.09)
    }
    const home = (c: string, x: number, z: number, turn: number, w = 0.55, roof = '#5f5a58') => kit.house(root, c, x, z, { w, d: w * 1.25, h: 0.38, turn, y: ground(x, z) - 0.02, roof })
    home('#c8553d', -11.75, 0.25, 0.4); home('#efe3c2', -11.05, -0.35, 1.2); home('#d9a545', -12.1, -0.55, -0.3) // Dombås, where the railway to the west branches off
    for (const [c, x, z, a] of [['#efe3c2', -5.1, 13.15, 0.3], ['#c8553d', -6, 13.2, -0.2], ['#d9a545', -5.85, 12.2, 0.5], ['#8d6a4c', -6.75, 12.45, 1.1]] as const) home(c, x, z, a) // Otta, between the two rivers
    home('#c8553d', -1.05, 16.3, -0.4) // the farm at Kringen
    home('#c8553d', -7.05, 4.75, 0.9, 0.5); home('#7a5237', -7.2, 3.3, 0.5, 0.5, '#7b8f52') // farms in Dovre
    { // Dovre church, clad in slate from the hills around it.
      const g = kit.group(root, -7.9, SITE.dovre[3] - 0.02, 3.95); g.rotation.y = FACE
      kit.box(g, '#5d6470', 0.55, 0.42, 0.75); kit.box(g, '#5d6470', 1, 0.4, 0.36, 0, 0, -0.05)
      for (const [w, h, d, turn] of [[0.62, 0.3, 0.82, 0], [0.42, 0.26, 1.06, Math.PI / 2]]) { const m = kit.cut(g, '#454b56', [[-w / 2, 0], [w / 2, 0], [0, h]], d, 0, 0.4, turn ? -0.05 : 0); m.rotation.y = turn }
      kit.box(g, '#5d6470', 0.24, 0.3, 0.24, 0, 0.6, -0.05); kit.cone(g, '#454b56', 0.2, 0.62, 0, 0.9, -0.05, 4).rotation.y = Math.PI / 4
      kit.box(g, '#f5efe2', 0.16, 0.26, 0.03, 0, 0, 0.38); for (const s of [-1, 1]) for (const z of [-0.0, 0.24]) kit.box(g, kit.window, 0.03, 0.18, 0.1, s * (z ? 0.275 : 0.5), 0.14, z ? 0.24 : -0.05)
    }
    { // Folldal, and the tower of its copper mine.
      const [x, z, , y] = SITE.folldal
      home('#b23b2c', x - 0.8, z + 0.05, 0.5); home('#d9a545', x + 0.8, z + 0.2, -0.5); home('#b23b2c', x + 0.35, z - 0.7, 0.2, 0.6)
      for (const a of [-1, 1]) for (const b of [-1, 1]) kit.rod(root, '#6b3a2c', [x - 0.3 + a * 0.22, y, z - 0.35 + b * 0.22], [x - 0.3 + a * 0.08, y + 1.35, z - 0.35 + b * 0.08], 0.03)
      kit.box(root, '#8f3a2a', 0.36, 0.26, 0.36, x - 0.3, y + 1.2, z - 0.35); kit.cone(root, '#4a3a38', 0.3, 0.2, x - 0.3, y + 1.46, z - 0.35, 4).rotation.y = Math.PI / 4
      for (const h of [0.45, 0.85]) kit.box(root, '#6b3a2c', 0.38, 0.035, 0.38, x - 0.3, y + h, z - 0.35)
    }
    { const [x, z, , y] = SITE.hut; kit.house(root, '#7a4632', x, z, { w: 0.6, d: 0.75, h: 0.4, turn: FACE, y, roof: '#5f6a5a' }); kit.flag(root, x + 0.5, y, z + 0.1, { h: 0.8 }) } // Rondvassbu

    // ---------- everyday life ----------
    const long = rail.getLength(), nearest = (c: T.CatmullRomCurve3, x: number, z: number) => { let best = 9e9, k = 0; for (let i = 0; i <= 400; i++) { const v = c.getPointAt(i / 400), d = (v.x - x) ** 2 + (v.z - z) ** 2; if (d < best) { best = d; k = i / 400 } } return k }
    const T_SIZE = 0.8, STOP = nearest(rail, -1.85, -6.5)
    /** Puts a train on the rails with its nose at `k`. It fades in and out at the edges of the map. */
    const run = (cars: T.Object3D[], k: number, show = true) => cars.forEach((c, i) => {
      const q = k - ((i + 0.5) * 1.02 * T_SIZE) / long, on = show ? Math.min(part(q, 0.004, 0.02), part(1 - q, 0.004, 0.02)) : 0
      size(c, on * T_SIZE)
      if (!c.visible) return
      const v = rail.getPointAt(q), d = rail.getTangentAt(q)
      c.position.set(v.x, v.y + 0.05, v.z); c.rotation.set(0, -Math.atan2(d.z, d.x), Math.asin(d.y), 'YXZ')
    })
    const modern = ([1, 0, -1] as const).map((nose) => vehicles.railcar(kit, kit.live(root), 'dovre', { len: 0.98, h: 0.31, w: 0.27, y: 0.11, nose })), cars = ['#3b7ea1', '#e8e4da', '#d8402f', '#4f9a63'].map((c) => kit.car(root, c))
    const eagle = kit.gull(root, 0, 0, 0, 2.2, '#5b4330'), clouds = [[-9, 9.6, -8, 1.2], [8, 9, 3, 1], [3, 9.8, -13, 1.3]].map(([x, y, z, k]) => kit.cloud(root, x, y, z, k))
    const walkers = [['#d8402f', '#2f4f7f'], ['#e9b23b', '#3b6e4f'], ['#4f7fae', '#8a5a36']].map(([c, pack], i) => { const g = who(root, c, { pack, hat: i === 1 ? '#c8202f' : undefined }); kit.rod(g, '#8a6a48', [0.16, 0, 0.08], [0.13, 0.5, 0.04], 0.012); return g })
    // The pilgrims' path from Fokstugu over the high ground to Hjerkinn, and by the old Spring Path above Kongsvold.
    const pilgrim = line([[-6.6, -0.1], [-5, -0.6], [-3.4, -1.9], [-1.7, -3.6], [0.3, -4.9]])
    const trail = (way: T.CatmullRomCurve3, color: string, half: number) => { const pos: number[] = [], col: number[] = [], c = new T.Color(color); for (let i = 0; i < 60; i++) { const q = [i, i + 1].flatMap((k) => { const v = way.getPointAt(k / 60), d = way.getTangentAt(k / 60); return [-1, 1].map((s) => { const x = v.x - s * d.z * half, z = v.z + s * d.x * half; return [x, Math.max(ground(x, z), ground(v.x, v.z)) + 0.035, z] }) }); for (const k of [0, 1, 2, 1, 3, 2]) { pos.push(...q[k]); col.push(c.r, c.g, c.b) } } kit.mesh(root, kit.colored(pos, col), '#ffffff') }
    trail(pilgrim, '#d8cba4', 0.06); trail(line(GRAVEL), '#c9c2b2', 0.1)
    const grazing = Array.from({ length: 9 }, (_, i) => { const g = deer(kit, root, 0.95 + 0.25 * dice(i, 3), ['#7c5f4a', '#8c7056', '#6b5241'][i % 3]), x = 6.6 + 2.6 * (dice(i, 1) - 0.5) * 1.6, z = 1.6 + 2.6 * (dice(i, 2) - 0.5); g.position.set(x, ground(x, z), z); g.rotation.y = 2.4 + 1.2 * (dice(i, 4) - 0.5); return { g, x, z } })
    let special = false, olden = false // the first train has the line to itself, and in 1612 there is no traffic at all
    every((t) => {
      run(modern, ((t / 34) % 1) * 1.25 - 0.05, !special && !olden)
      cars.forEach((c, i) => { const c3 = i === 3 ? side : road, back = i % 2 === 1, k = (t / (i === 3 ? 26 : 38) + i * 0.29) % 1, q = back ? 1 - k : k, v = c3.getPointAt(q), d = c3.getTangentAt(q), s = back ? -1 : 1; size(c, olden && i < 3 ? 0 : 0.75 * Math.min(part(k, 0.005, 0.03), part(1 - k, 0.005, 0.03))); c.position.set(v.x - s * d.z * 0.065, v.y + 0.04, v.z + s * d.x * 0.065); c.rotation.set(0, -Math.atan2(d.z * s, d.x * s), Math.asin(d.y) * s, 'YXZ') })
      eagle.position.set(-6 + 4.4 * Math.cos(t * 0.22), 7.4 + 0.4 * Math.sin(t * 0.5), -8.6 + 3.4 * Math.sin(t * 0.22)); eagle.rotation.y = -t * 0.22 - Math.PI / 2; eagle.flap(Math.sin(t * 0.4) > 0.5 ? t * 7 : 0.4)
      clouds.forEach((c, i) => { c.position.x += 0.0012 * Math.sin(t * 0.1 + i) })
      walkers.forEach((g, i) => { const k = ((t / 46 + i * 0.05) % 1), v = pilgrim.getPointAt(k), d = pilgrim.getTangentAt(k); size(g, 0.9 * Math.min(part(k, 0, 0.03), part(1 - k, 0, 0.03))); if (g.visible) pace(g, t * 0.7 + i, v.x, v.z, Math.atan2(d.x, d.z), 1, ground(v.x, v.z) + 0.03) })
      grazing.forEach(({ g, x, z }, i) => { const s = 0.5 * Math.sin(t * 0.12 + i * 0.4); g.position.x = x - s; g.position.z = z + 0.4 * s; g.position.y = ground(g.position.x, g.position.z); g.rotation.z = -0.1 * Math.max(0, Math.sin(t * 0.7 + i * 2)) })
    })

    // ---------- Snøhetta, number one for a while ----------
    const [SX, SZ] = SNOHETTA, top = ground(SX, SZ), summit = kit.live(root, SX, top, SZ)
    for (const [y, r] of [[0.03, 0.16], [0.13, 0.13], [0.22, 0.09]]) kit.ball(summit, '#8b8d92', r, 0, y, 0, 0.08)
    const hood = kit.live(summit), HX = -1, HY = 0.35; for (const [x, y, r] of [[0, 0, 0.6], [0.55, -0.12, 0.42], [-0.6, -0.1, 0.45], [0.1, 0.25, 0.42]]) kit.ball(hood, '#ffffff', r, x, y, 0, r * 0.55, r * 0.7)
    const esmark = who(root, '#2f4d6b', { trousers: '#d9cba8', hat: '#2b2024', tall: '#2b2024' }); kit.rod(esmark, '#e2b04a', [0.17, 0.05, 0.08], [0.17, 0.62, 0.08], 0.025); kit.ball(esmark, '#c9d6de', 0.04, 0.17, 0.62, 0.08) // the barometer
    const climb = line([[SX + 2.6, SZ + 3.4], [SX + 2, SZ + 2.3], [SX + 1, SZ + 1.5], [SX + 0.45, SZ + 0.6], [SX + 0.12, SZ + 0.2]])
    const medal = kit.live(root); kit.disk(medal, '#f2c230', 0.5, 0.1, 0, 0, -0.05, 0.5, 20).rotation.x = Math.PI / 2; kit.sign(medal, '1', 0.52, 0, 0, 0.08, { bg: '#f2c230', ink: '#7a4a12' }); for (const s of [-1, 1]) kit.box(medal, '#c8202f', 0.2, 0.55, 0.03, s * 0.17, -0.95, -0.04).rotation.z = s * 0.25; medal.rotation.y = FACE
    const GX = -14.2, GZ = -6.2, rival = kit.live(root, GX, 0.4, GZ); kit.hill(rival, 0, 0, 2.7, 7.2, { colors: ['#8e8c5a', '#777a82', '#686b74', '#eef3f6'], peak: 1.5, rough: 0.25, seed: 3 }); kit.flag(rival, 0, 7, 0, { h: 0.9 })
    act('snohetta', summit, {
      seconds: 11,
      cues: [[0.3, () => wind(0.1, 1.5)], [0.6, () => sound.tune('60 62 64 65 67 69 71', { bpm: 130, voice: 'wood' })], [4.6, () => { sound.complete(); sparks.burst([SX, top + 1.6, SZ], { n: 40, up: 2.6 }) }], [6.2, () => { thump(0.25); sound.glide(70, 190, { dur: 1.3, vol: 0.14, type: 'triangle' }) }], [7.6, () => sound.glide(400, 900, { dur: 0.8 })], [8.4, () => { sound.note(79); sparks.burst([GX, 8.9, GZ], { n: 26 }) }], [8.9, () => sound.tune('58 57 56 55:3', { bpm: 210, voice: 'brass', vol: 0.07 })]],
      play(t) {
        const off = hold(t, 0.2, 1, 8.8, 9.6)
        hood.position.set(HX - 0.6 * off, HY + 1.3 * off - 0.14 * hold(t, 9.5, 9.8, 10.4, 11), 0.2); hood.rotation.z = 0.5 * off
        const k = part(t, 0.4, 4.4), v = climb.getPointAt(k), d = climb.getTangentAt(k)
        size(esmark, 1.3 * pop(part(t, 0.05, 0.4)) * (1 - part(t, 10.4, 10.8)))
        if (esmark.visible) pace(esmark, t, v.x, v.z, k < 1 ? Math.atan2(d.x, d.z) : FACE, t < 4.4 ? 1 : hold(t, 4.6, 4.7, 5.6, 5.8), Math.max(ground(v.x, v.z), ground(v.x + 0.1, v.z)) + (k === 1 ? 0.18 : 0))
        size(rival, 1); rival.visible = t > 6.1 && t < 10.9; rival.scale.y = Math.max(0.01, pop(part(t, 6.1, 7.4)) * (1 - ramp(t, 10, 10.8)))
        const fly = ramp(t, 7.6, 8.4), at = V(SX, top + 1.75, SZ).lerp(V(GX, 9.4, GZ), fly)
        size(medal, pop(part(t, 4.5, 5)) * (1 - ramp(t, 10, 10.5))); medal.position.set(at.x, at.y + 1.4 * hop(fly, 0, 1), at.z); medal.rotation.z = TAU * fly
      },
      idle(t) { hood.position.y = HY + 0.05 * Math.sin(t * 0.7); hood.position.x = HX + 0.12 * Math.sin(t * 0.3) },
      focus: 0.36, look: [-1.8, 0.2, 1.8], photo: 5,
    })

    // ---------- the musk oxen: a bone, a crate, and an argument ----------
    const heath = stage('oxen'), bull = (x: number, z: number, k: number, turn: number) => muskox(kit, heath, x, z, k, turn)
    const [a1, a2, b1, b2, calf] = [bull(-0.82, 0.25, 0.92, 0), bull(0.82, 0.25, 0.92, Math.PI), bull(-0.35, -0.75, 0.82, 0.3), bull(0.72, -0.8, 0.8, -0.2), bull(0.1, -0.35, 0.42, -0.6)]
    const navvy = who(heath, '#6d7f91', { hat: '#5a4634' }), spade = kit.live(navvy, 0.12, 0.22, 0.1); kit.rod(spade, '#a5835a', [0, 0.18, 0], [0, -0.16, 0.1], 0.015); kit.box(spade, '#7b838c', 0.1, 0.13, 0.02, 0, -0.26, 0.12)
    const hole = kit.live(heath, 0.05, 0.01, 1.05); kit.disk(hole, '#4d3a2b', 0.24, 0.03); kit.ball(hole, '#7a5d43', 0.16, 0.34, 0.04, 0.02, 0.1)
    const bone = kit.live(heath); kit.ball(bone, '#f3ead2', 0.12, 0, 0, 0, 0.1); for (const a of [0, 2.1, 4.2]) kit.rod(bone, '#f3ead2', [0, 0, 0], [0.24 * Math.sin(a), 0.24 * Math.cos(a), 0], 0.045)
    const y1913 = say(heath, '1913', 0.34, -0.75, 1.15, 1), crate = kit.live(heath, 0.1, 0, 0.75), lid = kit.live(crate, 0, 0, 0.26)
    kit.box(crate, '#b98a52', 0.72, 0.5, 0.04, 0, 0, -0.24); for (const s of [-1, 1]) kit.box(crate, '#a87a45', 0.04, 0.5, 0.5, s * 0.36, 0, 0); kit.box(crate, '#c79a62', 0.76, 0.04, 0.54, 0, 0.5, 0); kit.box(lid, '#b98a52', 0.72, 0.5, 0.04); kit.sign(lid, 'GREENLAND', 0.13, 0, 0.27, 0.03)
    const sweden = say(heath, 'To Sweden', 0.26, 1.15, 0.95, -0.5)
    act('muskox', heath, {
      seconds: 12,
      cues: [[0.5, () => sound.hiss({ from: 900, to: 300, dur: 0.3 })], [1, () => sound.hiss({ from: 900, to: 300, dur: 0.3 })], [1.5, () => { sound.tune('67 72', { bpm: 240, voice: 'wood' }); sparks.burst(world(heath, 0.05, 0.2, 1.05), { n: 14, colors: ['#7a5d43', '#4d3a2b'] }) }], [3.3, () => sound.note(43, { voice: 'brass', dur: 0.9 })], [4.2, () => thump(0.16)], [4.8, () => sound.glide(300, 420, { dur: 0.25, type: 'triangle' })], [6.6, () => sound.hiss({ from: 200, to: 420, dur: 0.6, vol: 0.2 })], [7.15, () => { thump(0.4); sound.note(50, { voice: 'wood', vol: 0.3 }); sparks.burst(world(heath, 0, 0.75, 0.25), { n: 34, colors: ['#e5d6b6', '#fff6dd', '#b39a78'] }) }], [8.8, () => sound.tune('60 64 67 64 60 64 67', { bpm: 210, voice: 'wood', vol: 0.09 })]],
      play(t) {
        const dig = hold(t, 0.3, 0.4, 1.4, 1.6), out = 1 - part(t, 2.7, 3)
        size(navvy, 1.15 * pop(part(t, 0.02, 0.3)) * out); navvy.position.set(-0.4, 0, 1.05); navvy.rotation.set(0, 1.2 - 0.9 * ramp(t, 1.7, 2), 0); spade.rotation.x = 0.7 * dig * Math.sin(t * 12)
        size(hole, part(t, 0.2, 1.2) * out); size(bone, pop(part(t, 1.45, 1.8)) * out * 1.2); bone.position.set(0.05, 0.15 + 0.7 * ramp(t, 1.45, 2) + 0.05 * Math.sin(t * 5), 1.05); bone.rotation.y = t * 2.5
        size(y1913, pop(part(t, 1.6, 1.9)) * out)
        // Calves by ship, in a box.
        const come = ramp(t, 3, 4.2), gone = ramp(t, 5.7, 6.1), open = ramp(t, 4.3, 4.7), free = ramp(t, 4.8, 5.8)
        size(crate, come && 1 - gone); crate.position.set(lerp(1.7, 0.1, come), 0.1 * hop(t, 3, 3.6) + 0.1 * hop(t, 3.6, 4.2), 0.75); lid.rotation.x = 1.5 * open
        const young = t < 0.3 ? 1 - part(t, 0, 0.3) : part(t, 4.2, 4.4)
        size(calf, 0.42 * young); if (t < 0.3) { calf.position.set(0.1, 0, -0.35); calf.rotation.y = -0.6 } else { calf.position.set(0.1 + 0.55 * Math.sin(free * Math.PI), 0.14 * Math.abs(Math.sin(free * 9)), lerp(0.75, -0.35, free)); calf.rotation.y = lerp(-1.5, -0.6 + TAU, ramp(t, 4.8, 5.9)) }
        // Two bulls settle who is in charge.
        const back = hold(t, 6, 6.6, 6.8, 7.15), hit = ramp(t, 6.7, 7.15) * (1 - ramp(t, 8, 8.7)), jolt = boing(t, 7.15, 26, 4)
        for (const [g, s] of [[a1, -1], [a2, 1]] as const) { g.position.x = s * (0.82 + 0.42 * back - 0.22 * hit + 0.07 * Math.abs(jolt)); g.position.y = 0.05 * Math.abs(Math.sin(t * 16)) * hold(t, 6.7, 6.8, 7.1, 7.15); g.head.rotation.z = -0.55 * hold(t, 6, 6.4, 7.6, 8.2) + 0.12 * jolt }
        // And some just leave.
        const go = ramp(t, 8.7, 10.6), home = part(t, 11.2, 11.8)
        ;[b1, b2].forEach((g, i) => { const x0 = i ? 0.72 : -0.35, z0 = i ? -0.8 : -0.75; size(g, (i ? 0.8 : 0.82) * (t < 11.2 ? 1 - part(t, 10.2, 10.7) : pop(home))); const k = t < 11.2 ? go : 0; g.position.set(x0 + 1.5 * k, 0.04 * Math.abs(Math.sin(t * 9 + i)) * hold(go, 0, 0.05, 0.95, 1), z0 + 0.25 * k) })
        size(sweden, pop(part(t, 8.7, 9)) * (1 - part(t, 10.8, 11.1)))
      },
      idle(t) { [a1, a2, b1, b2, calf].forEach((g, i) => { g.head.rotation.z = -0.35 * Math.max(0, Math.sin(t * 0.8 + i * 1.7)) }) },
      focus: 0.13, look: [0.1, 0.4, 0.1], photo: 7.2,
    })

    // ---------- Viewpoint Snøhetta: a box of steel around a lump of wood ----------
    // Long and low, on a concrete foot. The pine faces the sun, with a bench to wait on; the glass and the fire face the mountain.
    const knoll = stage('view'), frame = kit.live(knoll), rust = '#6b3f2c', dark = '#4a2f25', FLOOR = 0.14, LONG = 2 * PINE.half
    kit.box(knoll, '#a7a39a', LONG - 0.3, 0.3, 0.9, 0, -0.2, 0); kit.box(knoll, dark, LONG + 0.1, 0.04, 1.16, 0, 0.1, 0)
    kit.box(frame, rust, LONG + 0.14, 0.05, 1.2, 0, FLOOR + PINE.h, 0); for (const s of [-1, 1]) kit.box(frame, rust, 0.05, PINE.h + 0.04, 1.2, s * (PINE.half + 0.045), 0.1, 0)
    // Plates of steel that rusted each in their own way.
    for (let i = 0; i < 5; i++) { const c = ['#744630', '#623826', '#7b4a31', '#693d2a', '#70432e'][i]; kit.box(frame, c, (LONG + 0.12) / 5 - 0.015, 0.012, 1.18, (i - 2) * (LONG + 0.12) / 5, FLOOR + PINE.h + 0.05, 0); for (const s of [-1, 1]) kit.box(frame, c, 0.012, PINE.h - 0.01, 0.225, s * (PINE.half + 0.075), 0.13, (i - 2) * 0.235) }
    kit.box(frame, kit.glass('#a9d3e4', 0.2), LONG, PINE.h, 0.02, 0, FLOOR, -0.56); for (let i = 1; i < 7; i++) { kit.box(frame, '#33302f', 0.012, PINE.h, 0.02, (i / 7 - 0.5) * LONG, FLOOR, -0.55); kit.box(frame, dark, 0.02, 0.2, 0.05, (i / 7 - 0.5) * LONG, FLOOR, -0.53) }
    const [D0, D1] = PINE.door, wood = kit.live(knoll, 0, FLOOR, 0), slices = pineWall(kit, wood)
    for (const x of [D0 + 0.015, D1 - 0.015]) kit.box(frame, dark, 0.03, PINE.h, 0.05, x, FLOOR, 0.1) // the doorway
    const STOVE = -0.55; kit.disk(frame, '#1f1d20', 0.03, 0.5, STOVE, FLOOR + 0.22, -0.38); kit.disk(knoll, '#1f1d20', 0.06, 0.05, STOVE, FLOOR + 0.1, -0.38, 0.13)
    const hearth = fire(kit, knoll, STOVE, FLOOR + 0.14, -0.38, 0.26, 0.3)
    /** x, z, how they sit or stand: two on the bench in the sun, one by the fire, one at the glass. */
    const guests = ([['#d8402f', -0.62, 1], ['#e9b23b', 0.98, 1], ['#3b7ea1', -0.95, 0], ['#4f9a63', 0.2, 0]] as const).map(([c, x, sits], i) => {
      const g = who(knoll, c, { hat: i === 2 ? '#f2ead8' : undefined }), seat = pine(x, 0.13, true)
      if (sits) for (const s of [-1, 1]) { kit.rod(g, '#3a4660', [s * 0.045, 0.18, 0.02], [s * 0.05, 0.18, 0.17], 0.035); kit.rod(g, '#3a4660', [s * 0.05, 0.18, 0.17], [s * 0.05, 0.02, 0.18], 0.03) }
      g.position.set(x, sits ? FLOOR + 0.01 : FLOOR, sits ? seat - 0.07 : -0.4); g.rotation.y = sits ? 0 : Math.PI + 0.25 - 0.4 * (i - 2)
      return g
    })
    const timber = kit.live(knoll), mill = kit.live(knoll), stroll = deer(kit, knoll, 0.8); kit.box(timber, '#d6a566', LONG, PINE.h - 0.02, 0.66, 0, FLOOR, 0.1); for (let i = 1; i < 8; i++) kit.box(timber, '#b98148', LONG + 0.005, 0.012, 0.67, 0, FLOOR + (i * PINE.h) / 8, 0.1)
    kit.box(mill, '#e8892c', 0.22, 0.3, 0.22, 0, 0.3, 0); kit.box(mill, '#4b515c', 0.1, 0.12, 0.1, 0, 0.18, 0); kit.rod(mill, '#d5dde2', [0, 0.18, 0], [0, -0.05, 0], 0.03)
    for (const [x, z, r] of [[-1.75, 0.5, 0.12], [-1.62, 0.78, 0.07], [1.72, -0.35, 0.13], [1.7, 0.75, 0.08], [-0.9, -0.95, 0.1], [0.75, -0.92, 0.07]]) { const v = new T.Vector3(x, 0, z).applyAxisAngle(new T.Vector3(0, 1, 0), FACE), X = SITE.view[0] + v.x, Z = SITE.view[1] + v.z; kit.ball(root, r > 0.09 ? '#9a9a94' : '#b9b6a4', r, X, ground(X, Z) + 0.02, Z, r * 0.7) }
    act('viewpoint', knoll, {
      seconds: 12,
      cues: [[0.2, () => sound.glide(200, 500, { dur: 0.6 })], ...Array.from({ length: 10 }, (_, i): [number, () => void] => [1.5 + i * 0.26, () => { sound.glide(620 + 40 * (i % 3), 900, { dur: 0.22, type: 'sawtooth', vol: 0.025 }); sparks.burst(world(knoll, -1.22 + i * 0.27, 0.85, 0.4), { n: 9, colors: ['#e8c48c', '#cf9656', '#f3ddb0'], speed: 0.9, up: 1.1, size: 0.04 }) }]), [5.15, () => { thump(0.3); sound.note(86, { voice: 'glass' }) }], [5.9, () => { sound.hiss({ from: 500, to: 1200, dur: 0.6 }); sound.tune('60 64 67 72', { bpm: 200, voice: 'wood' }) }], [7.8, () => sound.tune('79:.5 81:.5 84', { bpm: 150, voice: 'glass', vol: 0.07 })]],
      play(t) {
        const up = hold(t, 0.1, 0.8, 4.5, 5.15), i0 = part(t, 1.4, 4.1)
        frame.position.y = 1.1 * up; frame.rotation.y = 0.25 * up
        slices.forEach((g, i) => { const k = t < 0.9 ? 1 - part(t, 0.5, 0.8) : pop(part(t, 1.55 + i * 0.26, 1.85 + i * 0.26)); size(g, k) })
        timber.visible = t > 0.7 && i0 < 0.98; timber.scale.x = Math.max(0.01, 1 - i0); timber.position.x = PINE.half * i0
        size(mill, pop(part(t, 1, 1.3)) * (1 - part(t, 4.2, 4.5))); mill.position.set(PINE.half * (2 * i0 - 1), 0.85 + 0.1 * Math.sin(t * 24), 0.28 + 0.14 * Math.sin(t * 12))
        guests.forEach((g, i) => { const k = t < 1 ? 1 - part(t, 0.2, 0.5) : pop(part(t, 5.5 + i * 0.25, 5.8 + i * 0.25)); size(g, 0.82 * k) })
        hearth.grow(t < 1 ? 1 - part(t, 0.2, 0.5) : ramp(t, 5.9, 6.3), t)
        size(stroll, 0.8 * part(t, 7.4, 7.7) * (1 - part(t, 11.2, 11.6))); stroll.position.set(lerp(1.25, -1.25, part(t, 7.4, 11.4)), 0.04 * Math.abs(Math.sin(t * 8)), -1); stroll.rotation.y = Math.PI // past the glass
      },
      idle(t) { hearth.grow(1, t) },
      // First the sunny side, while it is being made. Then around the corner: glass, fire, and what everybody came to see.
      walk: [[0, -8, 27], [5, 8, 27], [7.8, 160, 18, 0.72], [12, 185, 18, 0.72]],
      focus: 0.13, look: [0, 0.5, 0], photo: 9,
    })

    // ---------- the Dovre railway: a long wait ----------
    const halt = kit.live(root, SITE.station[0], SITE.station[3], SITE.station[1])
    kit.house(halt, '#c9974a', 0.12, -0.1, { w: 0.62, d: 0.95, h: 0.5, roof: '#565b64', trim: '#fff8ec' }); kit.house(halt, '#c9974a', 0.16, 0.72, { w: 0.36, d: 0.42, h: 0.3, roof: '#565b64', chimney: false })
    kit.box(halt, '#a9a297', 0.26, 0.05, 1.7, -0.36, 0, 0); kit.lamp(halt, -0.32, 0.72, 0.05, 0.55)
    const height = kit.live(halt, -0.35, 0, -0.8); kit.rod(height, '#f2efe8', [0, 0, 0], [0, 0.5, 0], 0.02); kit.sign(height, '1024 m', 0.18, 0, 0.6, 0.02, { bg: '#1d3f7c', ink: '#ffffff' }); height.rotation.y = FACE
    const boss = who(halt, '#1f2f55', { hat: '#c8202f' }), beard = kit.live(boss, 0, 0.36, 0.06); kit.cone(beard, '#f4f2ec', 0.07, 0.24, 0, -0.2, 0, 8).rotation.x = -0.12
    const paddle = kit.live(boss, 0.13, 0.22, 0.03); kit.rod(paddle, '#8a6a48', [0, 0, 0], [0, 0.22, 0], 0.013); kit.disk(paddle, '#4f9a63', 0.07, 0.02, 0, 0.27, -0.01, 0.07, 14).rotation.x = Math.PI / 2
    const drift = kit.live(halt, -0.36, 0, 0.05); kit.ball(drift, '#fbfdff', 0.3, 0, 0.05, 0, 0.26, 0.75)
    const old = (['steam', 'old', 'old'] as const).map((k) => carriage(kit, root, k)), years = ['1913', '1916', '1919', '1921'].map((y) => say(halt, y, 0.36, 0, 1.5, 0.3, FACE))
    const band = ['#b23a2c', '#2f5a86', '#e2b04a'].map((c, i) => { const g = who(halt, c, { hat: i === 1 ? '#23356b' : undefined, skirt: i === 2 ? '#7a3f35' : undefined }); g.position.set(-0.3, 0.05, 0.3 + i * 0.22); g.rotation.y = -Math.PI / 2; return g })
    act('dovreline', halt, {
      seconds: 12,
      cues: [[0.3, () => sound.note(76, { voice: 'wood' })], ...[1.2, 2.5, 3.8].map((s): [number, () => void] => [s, () => { wind(0.12, 1); sparks.burst(world(halt, -0.35, 1.2, 0), { n: 22, colors: ['#ffffff'], up: 0.2, speed: 0.9, gravity: 1.2, size: 0.045, life: 1.3 }) }]), [5.3, () => { sound.note(69, { voice: 'brass', dur: 0.8 }); sound.note(74, { voice: 'brass', dur: 0.8 }) }], ...[5.8, 6.2, 6.6, 7, 7.4].map((s): [number, () => void] => [s, () => sound.hiss({ from: 700, to: 250, dur: 0.22, vol: 0.12 })]), [7.8, () => { sound.tune('67:.5 67:.5 72 76 79 76:.5 79:.5 84:2', { bpm: 190, voice: 'brass', vol: 0.09 }); sparks.burst(world(halt, -0.3, 0.9, 0.3), { n: 40, up: 2.4 }) }], [10, () => sound.note(74, { voice: 'brass', dur: 0.6 })]],
      play(t) {
        special = t > 0
        years.forEach((g, i) => { const a = [0.15, 1.45, 2.75, 5.2][i], b = [1.4, 2.7, 4.6, 10.6][i]; size(g, pop(part(t, a, a + 0.25)) * (1 - part(t, b - 0.15, b))) })
        const snow = hold(t, 0.9, 1.35, 1.7, 2) + hold(t, 2.2, 2.7, 3, 3.3) + hold(t, 3.5, 4, 4.5, 5); size(drift, snow)
        const grow = part(t, 0.8, 4.6) * (1 - part(t, 8.6, 8.8)); size(beard, grow)
        const joy = hold(t, 5.6, 5.8, 9.6, 9.9); boss.position.set(-0.36, 0.05 + 0.12 * joy * Math.abs(Math.sin(t * 8)), -0.25); boss.rotation.y = -1.1; paddle.rotation.z = -0.4 + 0.5 * joy * Math.sin(t * 14)
        const k = t < 9.4 ? lerp(STOP - 0.2, STOP + 0.02, ramp(t, 5.2, 7.8)) : STOP + 0.02 + 0.2 * ramp(t, 9.6, 12.6)
        run(old, k, t > 5.2 && t < 11.5); const f = part(t, 5.2, 5.6) * (1 - part(t, 11, 11.5)); old.forEach((g) => { if (g.visible) g.scale.multiplyScalar(Math.max(0.02, f)) })
        band.forEach((g, i) => { size(g, 0.95 * pop(part(t, 6.9 + i * 0.15, 7.2 + i * 0.15)) * (1 - part(t, 10.6, 10.9))); g.position.y = 0.05 + 0.1 * Math.abs(Math.sin(t * 7 + i)) })
      },
      focus: 0.14, look: [-0.3, 0.6, 0.25], photo: 8.1,
    })

    // ---------- Kongsvold: the inn that would not go away ----------
    const yard = stage('inn', -0.62), tar = '#4e3526', slate = '#6b7078'
    const inn = [
      (() => { const g = kit.live(yard, 0.05, 0, -0.35); kit.house(g, tar, 0, 0, { w: 0.75, d: 1.35, h: 0.5, roof: slate, turn: Math.PI / 2, floors: 1 }); return g })(),
      (() => { const g = kit.live(yard, -0.75, 0, 0.5); kit.house(g, '#a13d2b', 0, 0, { w: 0.5, d: 0.75, h: 0.4, roof: slate }); return g })(),
      (() => { const g = kit.live(yard, 0.85, 0, 0.42); kit.box(g, '#6b4a33', 0.3, 0.12, 0.3); kit.house(g, '#6b4a33', 0, 0, { y: 0.12, w: 0.42, d: 0.5, h: 0.34, roof: '#7b9450', chimney: false }); return g })(),
    ]
    kit.flag(yard, 0.42, 0, 0.75, { h: 1 }); kit.lamp(yard, -0.3, 0.62, 0, 0.55); for (const x of [-0.05, 0.25]) kit.box(yard, '#a5835a', 0.24, 0.05, 0.1, x, 0.13, 0.16)
    const shed = kit.live(yard); kit.house(shed, '#6b4a33', 0, 0, { w: 0.45, d: 0.5, h: 0.24, roof: '#7b9450', chimney: false })
    const lodge = kit.live(yard, 0, 0, 0); kit.house(lodge, tar, 0, 0, { w: 0.6, d: 0.8, h: 0.42, roof: '#7b9450' })
    const flames = [fire(kit, yard, -0.18, 0.3, 0.3, 0.95), fire(kit, yard, 0.2, 0.42, 0.1, 1.15)], rocks = [0, 1, 2].map((i) => { const g = kit.live(yard); kit.ball(g, ['#8d8f92', '#a5a39b', '#7b7d82'][i], 0.17 + 0.05 * i, 0, 0, 0, 0.15 + 0.04 * i); return g })
    const frozen = ['#5b6f8f', '#8a5a36'].map((c) => who(yard, c, { hat: '#e8e2d4' })), troops = [-1, 1].map(() => { const g = who(yard, '#b9bcc0', { tall: '#23222a' }); kit.rod(g, '#6b4a33', [0.12, 0.2, 0.05], [0.16, 0.5, 0.1], 0.015); kit.ball(g, kit.lit('#ff9a3c'), 0.05, 0.16, 0.54, 0.1); return g })
    const callers = [who(yard, '#7c2a3c', { crown: true, trousers: '#e8dcc0' }), who(yard, '#7a6a55', { hat: '#5a4634', pack: '#a5835a' }), who(yard, '#d8402f', { hat: '#23356b', pack: '#2f4f7f' }), who(yard, '#4f7fae', { skirt: '#3d4a63', hat: '#e9dfc6' })]
    const dates = ['1120', '1710', '1718', '1720'].map((y) => say(yard, y, 0.36, 0, 1.55, 0.1))
    act('inns', yard, {
      seconds: 12.5,
      cues: [[0.2, () => wind(0.16, 2.4)], ...[0.5, 1, 1.5].map((s): [number, () => void] => [s, () => sparks.burst(world(yard, 0, 1.4, 0.3), { n: 26, colors: ['#ffffff'], up: 0.1, speed: 1.6, gravity: 1.4, size: 0.045, life: 1.3, spread: 0.7 })]), [2.2, () => sound.note(55, { voice: 'wood' })], [2.8, () => sound.hiss({ from: 160, to: 90, dur: 1.2, vol: 0.3 })], [3.45, () => { thump(0.3); sparks.burst(world(yard, -0.7, 0.3, 0.2), { n: 20, colors: ['#a5a39b', '#7a5d43'] }) }], [4.5, () => sound.tune('60 64', { bpm: 260, voice: 'wood' })], [5.2, () => sound.hiss({ from: 600, to: 1600, dur: 1.4, vol: 0.14 })], [6.9, () => { sound.tune('60 64 67 72', { bpm: 260, voice: 'wood' }); sparks.burst(world(yard, 0, 0.8, 0), { n: 24 }) }], [7.7, () => sound.tune('67:.5 72:.5 76:.5 74:.5 72 67:.5 72:.5 76:.5 79:.5 76 74:.5 72:2', { bpm: 170, vol: 0.07, voice: 'wood' })]],
      play(t) {
        const old1 = 1 - part(t, 0, 0.25), again = (i: number) => pop(part(t, 6.8 + i * 0.2, 7.1 + i * 0.2)); inn.forEach((g, i) => size(g, t < 1 ? old1 : again(i)))
        dates.forEach((g, i) => { const [a, b] = [[0.35, 2.5], [2.8, 4.9], [5, 6.6], [6.8, 9]][i]; size(g, pop(part(t, a, a + 0.25)) * (1 - part(t, b - 0.15, b))) })
        // A hut against the snow; then the hillside comes down, and it moves.
        size(shed, pop(part(t, 0.25, 0.5)) * (1 - part(t, 4.35, 4.5))); shed.position.set(lerp(-0.7, 0, ramp(t, 3.5, 4.2)), 0.5 * hop(t, 3.5, 4.2) + 0.03 * boing(t, 2.2), 0.15); shed.rotation.z = 0.35 * hop(t, 3.4, 4.1)
        frozen.forEach((g, i) => { const k = part(t, 0.5 + i * 0.35, 1.8 + i * 0.35); size(g, 0.95 * part(t, 0.4, 0.6) * (1 - part(k, 0.9, 1))); pace(g, t, lerp(0.75, -0.72, k), lerp(1.05, 0.45, k), -2.1, 1); g.rotation.x = 0.25 })
        rocks.forEach((g, i) => { const k = part(t, 2.8 + i * 0.12, 3.5 + i * 0.12); size(g, k && 1 - part(t, 4.4, 4.7)); g.position.set(lerp(-1.25, -0.75 + 0.24 * i, k), 0.12 + 1.3 * (1 - k) + 0.25 * hop(k, 0.5, 1), lerp(-0.9, 0.1 + 0.2 * i, k)); g.rotation.set(5 * k, 0, 4 * k) })
        const burn = part(t, 5.4, 6.4); size(lodge, pop(part(t, 4.45, 4.75)) * (t < 6.45 ? 1 : 0)); lodge.scale.y = Math.max(0.01, lodge.scale.y * (1 - 0.96 * burn)); flames.forEach((f, i) => { f.grow(hold(t, 5.1 + i * 0.15, 5.5, 6.2, 6.6), t); f.position.y = lerp(0.42, 0.05, burn) })
        troops.forEach((g, i) => { size(g, 0.95 * pop(part(t, 4.85, 5.1)) * (1 - part(t, 6.3, 6.6))); const s = i ? 1 : -1; pace(g, t, s * lerp(0.95, 0.62, ramp(t, 4.9, 5.2)), 0.7, -s * 2.2, 0.3) })
        callers.forEach((g, i) => { const k = part(t, 7.5 + i * 0.75, 9.4 + i * 0.75); size(g, pop(part(t, 7.4 + i * 0.75, 7.7 + i * 0.75)) * (1 - part(k, 0.93, 1))); pace(g, t + i, lerp(1.1, 0.24, k) - 0.15 * Math.sin(k * 3), lerp(1.2, 0.12, k), -2.6, 1) })
      },
      focus: 0.14, look: [0, 0.65, 0.2], photo: 9.7,
    })
    let puff = 0
    every((t) => { if (t > puff) { puff = t + 0.9; if (inn[0].scale.x > 0.99) sparks.burst(world(inn[0], -0.27, 1.12, -0.17), { n: 2, colors: ['#e8e8ea'], speed: 0.08, up: 0.5, gravity: -0.15, size: 0.07, life: 2 }) } })

    // ---------- Rondane: the path makes way ----------
    const moor = stage('trail'), T4 = [[-1.3, 0.35], [-0.45, 0.15], [0.4, 0.25], [1.25, 0.05]] as P2[], T5 = [[-1.45, -0.75], [-1.3, -0.2], [-1.3, 0.35], [-1.45, 0.9]] as P2[]
    const cairns = T4.map(() => { const g = kit.live(moor); for (const [y, r] of [[0.05, 0.17], [0.15, 0.14], [0.24, 0.12]]) kit.ball(g, '#a5a39b', r, 0, y, 0, 0.075); kit.box(g, '#c9c6bd', 0.24, 0.26, 0.07, 0, 0.27, 0); kit.box(g, '#d8202a', 0.17, 0.05, 0.03, 0, 0.45, 0.03); kit.box(g, '#d8202a', 0.05, 0.16, 0.03, 0, 0.31, 0.03); return g })
    const board = kit.live(moor, 1.15, 0, -0.75); kit.rod(board, '#7a5a42', [0, 0, 0], [0, 0.7, 0], 0.03); kit.sign(board, 'National park 1962', 0.17, 0, 0.72, 0.04, { bg: '#5a3a26', ink: '#fff6df' })
    const hikers = ['#e9b23b', '#3b7ea1'].map((c, i) => who(moor, c, { pack: i ? '#c8553d' : '#3b6e4f', hat: i ? '#f2ead8' : undefined })), herd = Array.from({ length: 7 }, (_, i) => deer(kit, moor, i === 6 ? 0.7 : 1.05, i % 2 ? '#8c7056' : '#735744'))
    act('rondane', moor, {
      seconds: 10.5,
      cues: [[0.4, () => sound.hiss({ from: 500, to: 300, dur: 1.2, vol: 0.06 })], [1.6, () => sound.glide(500, 380, { dur: 0.25 })], ...[2.2, 2.5, 2.8, 3.1].map((s, i): [number, () => void] => [s, () => sound.note(60 + i * 3, { voice: 'wood', vol: 0.16 })]), ...[4.4, 4.8, 5.2, 5.6, 6, 6.4].map((s): [number, () => void] => [s, () => sound.hiss({ from: 420, to: 200, dur: 0.2, vol: 0.12 })]), [7.4, () => sound.tune('67 71 74 79:2', { bpm: 170, voice: 'glass', vol: 0.08 })]],
      play(t) {
        const back = part(t, 9.6, 10.2)
        cairns.forEach((g, i) => { const k = t < 9.6 ? ramp(t, 2.2 + i * 0.3, 2.8 + i * 0.3) : 0; g.position.set(lerp(T4[i][0], T5[i][0], k), 0.45 * hop(k, 0, 1) + 0.04 * Math.abs(Math.sin(t * 14)) * hold(t, 1.7, 1.8, 2.2 + i * 0.3, 2.3 + i * 0.3), lerp(T4[i][1], T5[i][1], k)); g.rotation.z = 0.25 * Math.sin(k * 9) * hop(k, 0, 1); size(g, t < 9.6 ? 1 - part(t, 9.3, 9.6) : pop(back)) })
        hikers.forEach((g, i) => { const x0 = -0.95 + i * 0.32, k = ramp(t, 3.4 + i * 0.2, 4.4 + i * 0.2), k2 = part(t, 7, 8.6), z = lerp(lerp(0.45, -0.35 + 0.45 * i, k), 0.8 + 0.3 * i, k2); size(g, t < 9.6 ? 1 - part(t, 9.3, 9.6) : pop(back)); const h = t < 9.6 ? 1 : 0; pace(g, t, lerp(x0, -1.05, k * h), h ? z : 0.45, lerp(1.5, k2 > 0 && k2 < 1 ? 0 : 1.6, k * h), hold(k, 0, 0.1, 0.9, 1) + hold(k2, 0, 0.1, 0.9, 1)) })
        herd.forEach((g, i) => {
          const x = -0.25 + 0.42 * (i % 4) + 0.1 * dice(i, 3), z0 = -1.15 + 0.3 * (i % 3), stop = z0 + 0.4 * ramp(t, 0.3, 1.4), k = part(t, 4.1 + i * 0.12, 6.9 + i * 0.12), z = lerp(stop, 1.65, k)
          size(g, (i === 6 ? 0.7 : 1.05) * (t < 9.6 ? 1 - part(z, 1.35, 1.6) : pop(back))); const on = t < 9.6
          g.position.set(x, 0.07 * Math.abs(Math.sin(t * 9 + i)) * hold(k, 0, 0.05, 0.9, 1), on ? z : z0); g.rotation.set(0, -Math.PI / 2 + 0.5 * (dice(i, 6) - 0.5) * (1 - k) * 2, 0)
        })
      },
      focus: 0.13, look: [0, 0.35, 0.1], photo: 5.5,
    })

    // ---------- a table for small foxes only ----------
    const den = stage('fox'), white = '#f7fafb', box = kit.live(den, 0.1, 0, -0.1)
    kit.disk(box, '#4f7d8c', 0.31, 0.66, 0, 0.06, 0, 0.31, 20); for (const y of [0.16, 0.38, 0.6]) kit.disk(box, '#3d6473', 0.325, 0.035, 0, y, 0, 0.325, 20); kit.disk(box, '#2f4f5c', 0.33, 0.05, 0, 0.72, 0, 0.3, 20) // a barrel of dog biscuits
    const pipe = kit.disk(box, '#6f7780', 0.15, 0.42, -0.34, 0.24, 0.05, 0.15, 18); pipe.rotation.z = Math.PI / 2; kit.ball(box, '#17151a', 0.13, -0.735, 0.24, 0.05, 0.13, 0.13).scale.x = 0.04
    kit.ball(den, '#8f8a4c', 0.55, 1.05, 0, -0.55, 0.42, 0.5); kit.ball(den, '#2a211c', 0.17, 0.92, 0.13, -0.12, 0.16, 0.06)
    const mum = fox(kit, den, white, 0.95), thief = fox(kit, den, '#d9682b', 1.45), cubs = [0, 1, 2].map(() => fox(kit, den, white, 0.55)), meal = kit.live(mum.head, 0.15, -0.05, 0); kit.ball(meal, '#8a5a30', 0.05)
    secret('fox', den, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('72 74 76 77', { bpm: 420, voice: 'wood', vol: 0.07 })], ...[1.7, 1.95, 2.2].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2200, to: 1500, dur: 0.12, vol: 0.12 })]), [3.9, () => sound.tune('84 86 88', { bpm: 500, voice: 'glass', vol: 0.07 })], [5.4, () => sound.note(41, { voice: 'wood', vol: 0.25 })], [6, () => sound.glide(260, 420, { dur: 0.35, type: 'sawtooth', vol: 0.04 })], [6.7, () => sound.glide(260, 460, { dur: 0.35, type: 'sawtooth', vol: 0.04 })], [7.4, () => { sound.glide(300, 1100, { dur: 0.12 }); sound.note(48, { voice: 'wood', vol: 0.2, delay: 0.1 }); sparks.burst(world(den, -0.8, 0.35, 0), { n: 14, colors: ['#8a5a30', '#d9682b'] }) }]],
      play(t) {
        const go = ramp(t, 0.2, 1.3), inn = part(t, 1.3, 1.6) * (1 - part(t, 2.4, 2.7)), carry = ramp(t, 2.8, 3.9), rest = ramp(t, 9, 9.8)
        meal.visible = t > 2.4 && t < 4.6
        size(mum, 0.95 * (1 - 0.98 * inn)); const mx = lerp(lerp(lerp(-1.15, -0.95, go), 0.6, carry), -1.15, rest), mz = lerp(lerp(lerp(0.6, -0.05, go), 0.35, carry), 0.6, rest)
        mum.position.set(mx + 0.2 * inn, 0.12 * hold(t, 1.1, 1.4, 2.6, 2.8) + 0.06 * Math.abs(Math.sin(t * 13)) * (hold(t, 0.2, 0.3, 1.2, 1.3) + hold(t, 2.8, 2.9, 3.8, 3.9) + hold(t, 9, 9.1, 9.7, 9.8)), mz + 0.5 * hop(carry, 0, 1) + 0.6 * hop(rest, 0, 1))
        mum.rotation.y = rest > 0 && rest < 1 ? Math.PI : t > 2.6 && t < 9 ? lerp(Math.PI, 0.3, ramp(t, 2.6, 3)) * (t < 3 ? 1 : 1) : t >= 9 ? 0 : -0.55 * hold(t, 0.1, 0.3, 1, 1.3)
        cubs.forEach((g, i) => { size(g, 0.55 * pop(part(t, 3.7 + i * 0.2, 4 + i * 0.2)) * (1 - part(t, 9, 9.3))); g.position.set(0.72 + 0.26 * i, 0.12 * Math.abs(Math.sin(t * 8 + i * 2)) * (hold(t, 3.9, 4, 4.8, 5) + hold(t, 7.5, 7.7, 8.8, 9)), 0.05 + 0.22 * i); g.rotation.y = Math.PI })
        // The red cousin is a size too big.
        const come = ramp(t, 4.6, 5.4), stuck = hold(t, 5.4, 5.5, 7.35, 7.45), out = ramp(t, 7.4, 7.8), off = ramp(t, 8.2, 9.2)
        size(thief, 1.45 * part(t, 4.5, 4.7) * (1 - part(t, 8.9, 9.2)))
        thief.position.set(lerp(-1.75, -1.02, come) + 0.06 * stuck * Math.sin(t * 30) - 0.35 * out - 0.5 * off, 0.05 * Math.abs(Math.sin(t * 12)) * (1 - stuck) + 0.3 * hop(t, 7.4, 7.8), lerp(0.5, -0.03, come) + 0.7 * off); thief.rotation.set(0, off > 0 ? -2.4 : 0, 0.18 * stuck * Math.sin(t * 18) + 0.6 * hop(t, 7.4, 7.9)); thief.tail.rotation.z = 0.7 * stuck * Math.sin(t * 22)
      },
      idle(t) { mum.tail.rotation.y = 0.5 * Math.sin(t * 4); mum.head.rotation.y = 0.5 * Math.sin(t * 0.9) },
      focus: 0.115, look: [-0.05, 0.35, 0], photo: 6.3,
    })

    // ---------- the priests of the white scree ----------
    const scree = stage('priests'), clay = ['#e2d6bb', '#d5c7a8', '#c7b896']
    kit.ball(scree, '#ddd0b3', 1.25, 0, -0.1, -0.85, 1.05, 0.75); for (let i = 0; i < 16; i++) kit.ball(scree, i % 2 ? '#bfb296' : '#a5a39b', 0.07 + 0.05 * dice(i, 2), -1.1 + 2.2 * dice(i, 3), 0.03, 0.35 + 0.75 * dice(i, 4))
    const pillar = (x: number, z: number, h: number) => { const g = kit.live(scree, x, 0, z), r = 0.17 + 0.05 * h; for (let i = 0; i < 4; i++) kit.disk(g, clay[i % 3], r * (1.35 - 0.28 * i), h / 4 + 0.01, 0, (i * h) / 4, 0, r * (1.07 - 0.28 * i), 9); kit.ball(g, '#7d7c78', r * 1.05, 0, h + 0.06, 0, 0.11, r * 0.9); return g }
    const priests = [pillar(-0.8, -0.05, 1.15), pillar(-0.3, 0.12, 1.55), pillar(0.25, 0, 1.3), pillar(0.72, 0.2, 0.95), pillar(0.1, 0.62, 0.8)], young = pillar(0.75, -0.5, 0.75)
    young.position.y = 0.55
    const earth = kit.live(scree, 0, 0, 0.1); kit.hill(earth, 0, 0, 1.95, 2.7, { colors: ['#b9a985', '#9aa05a', '#8f9a50'], rough: 0.1 }); const rain = kit.cloud(scree, 0, 3, 0.1, 1.3, '#9aa4b2')
    secret('priests', scree, {
      seconds: 10.5,
      cues: [[0.6, () => sound.note(38, { dur: 1.2, vol: 0.16, voice: 'organ' })], ...[1.1, 1.6, 2.1, 2.6, 3.1, 3.6, 4.1].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 2600, to: 1600, dur: 0.5, vol: 0.08 }); sparks.burst(world(scree, 0, 2.5, 0.2), { n: 22, colors: ['#8fc4dc', '#c9e4ef'], up: -1.2, speed: 0.7, gravity: 5, size: 0.04, life: 0.8, spread: 0.7 }) }]), [5, () => { sound.note(72, { dur: 2 }); sound.note(60, { dur: 2, delay: 0.7 }) }], [5.4, () => sound.tune('55:2 57:2 55:3', { bpm: 170, voice: 'organ', vol: 0.09 })], [7.6, () => { thump(0.3); sparks.burst(world(scree, 0.3, 0.3, 0.85), { n: 34, colors: clay }) }], [8.4, () => sound.tune('72 76', { bpm: 260, voice: 'glass' })]],
      play(t) {
        const cover = ramp(t, 0.1, 0.7), wash = ramp(t, 1.2, 4.6)
        earth.visible = cover > 0.01 && wash < 0.99; earth.scale.set(1, Math.max(0.01, cover * (1 - wash)), 1)
        size(rain, 1.3 * hold(t, 0.4, 0.9, 4.5, 5)); rain.position.x = lerp(-1, 0.2, ramp(t, 0.4, 4.6))
        priests.forEach((g, i) => {
          const bow = hop(t, 5.1 + i * 0.35, 6.3 + i * 0.35); g.rotation.set(0.35 * bow, 0, 0); g.scale.setScalar(1); g.visible = true
          if (i === 4) { const fall = ramp(t, 7, 7.6); g.rotation.x += 1.5 * fall * fall; g.rotation.z = 0.06 * Math.sin(t * 30) * hold(t, 6.7, 6.8, 7, 7.1); size(g, t < 9 ? 1 - part(t, 7.6, 7.8) : pop(part(t, 9.8, 10.3))) }
        })
        size(young, pop(part(t, 8.3, 8.8)) * (1 - part(t, 9.8, 10.2)))
      },
      idle(t) { priests.forEach((g, i) => { g.rotation.x = 0.1 * Math.max(0, Math.sin(t * 0.9 - i * 0.5)) ** 4 }) },
      focus: 0.15, look: [0, 1, 0.1], photo: 6.2,
    })

    // ---------- Fokstumyra: the ruffs' dance floor ----------
    const bog = stage('bog')
    for (const [x, z, r] of [[-0.85, -0.6, 0.36], [0.75, -0.75, 0.42], [-0.95, 0.65, 0.28]]) kit.area(bog, wet, [[x - r, z], [x, z - r * 0.7], [x + r, z - 0.05], [x + r * 0.2, z + r * 0.7]], { h: 0.03 })
    for (let i = 0; i < 26; i++) { const a = dice(i, 1) * TAU, d = 0.75 + 0.55 * dice(i, 2), x = d * Math.cos(a), z = d * Math.sin(a); if (z > 0.55 && Math.abs(x) < 0.6) continue; kit.rod(bog, '#8a9a4e', [x, 0, z], [x + 0.02, 0.2, z], 0.008); kit.ball(bog, '#ffffff', 0.032, x + 0.02, 0.22, z) }
    kit.box(bog, '#a98d68', 2, 0.05, 0.16, 0.1, 0.04, -1.1); kit.ball(bog, '#a5a24e', 0.62, 0, -0.03, 0.12, 0.09, 0.5)
    for (const [x, turn] of [[-0.5, 0.2], [-0.1, 2.9]]) { const g = kit.group(bog, x, 0.05, -0.75), c = '#a9adb2'; g.rotation.y = turn; for (const s of [-0.03, 0.03]) kit.rod(g, '#2f2b30', [0, 0, s], [0, 0.36, s], 0.012); kit.ball(g, c, 0.17, 0, 0.44, 0, 0.1, 0.1); kit.ball(g, '#5f646c', 0.1, -0.16, 0.4, 0, 0.1, 0.06); kit.tube(g, '#3c3f46', [[0.13, 0.48, 0], [0.22, 0.62, 0], [0.2, 0.8, 0]], 0.024); kit.ball(g, '#f2f0ea', 0.045, 0.22, 0.82, 0); kit.ball(g, '#d8402f', 0.022, 0.21, 0.86, 0); kit.cone(g, '#8c8a7a', 0.016, 0.13, 0.25, 0.82, 0, 6).rotation.z = -Math.PI / 2 } // cranes
    const cocks = [ruff(kit, bog, '#2a2228', 1.25), ruff(kit, bog, '#8f3f20', 1.25), ruff(kit, bog, '#f7f1e2', 1.15)], sly = ruff(kit, bog, undefined, 1), hen = ruff(kit, bog, undefined, 0.9)
    const heart = kit.live(bog); for (const s of [-1, 1]) { kit.ball(heart, '#e8455a', 0.09, s * 0.06, 0.05, 0, 0.09, 0.05); } kit.cone(heart, '#e8455a', 0.135, 0.2, 0, -0.17, 0, 12).rotation.x = Math.PI; heart.children[2].position.y = 0.03
    secret('ruff', bog, {
      seconds: 9.5,
      cues: [[0.4, () => wind(0.05, 0.6)], ...[1, 1.6, 2.2].map((s): [number, () => void] => [s, () => { sound.hiss({ from: 1500, to: 700, dur: 0.18, vol: 0.12 }); sound.note(50, { voice: 'wood', dur: 0.15 }) }]), ...[3.2, 3.5, 3.8, 4.1, 4.4, 4.7, 5, 5.3].map((s): [number, () => void] => [s, () => sound.hiss({ from: 1800, to: 600, dur: 0.15, vol: 0.14 })]), [4, () => sound.tune('60 r 62 r 64 r', { bpm: 300, voice: 'wood', vol: 0.06 })], [6.1, () => { sound.tune('76 79 84:2', { bpm: 240, voice: 'glass' }); sparks.burst(world(bog, 0.85, 0.7, 0.4), { n: 14, colors: ['#e8455a', '#ffd0d6'] }) }], [7.4, () => sound.tune('55 54', { bpm: 200, voice: 'brass', vol: 0.06 })]],
      play(t) {
        const strut = hold(t, 0.3, 0.7, 7, 7.4), war = hold(t, 3, 3.2, 6.6, 7), stare = hold(t, 7.1, 7.3, 8.6, 9)
        ;[[-0.38, 0.1], [0.12, 0.05], [-0.15, 0.5]].forEach(([x, z], i) => {
          const g = cocks[i], jump = i < 2 ? hop((t * 1.7 + i * 0.5) % 1, 0, 1) * war : hop((t * 1.2) % 1, 0, 1) * strut * 0.4
          g.position.set(i < 2 ? lerp(x, i ? 0.03 : -0.27, war) : x, 0.05 + 0.4 * jump, z)
          g.rotation.y = lerp(lerp([0.3, 2.6, -0.5][i], [0, Math.PI, 0][i] + (i === 2 ? t * 2.2 * strut : 0), i < 2 ? strut : 1 * strut), i ? 0 : -0.3, stare); g.mane.scale.setScalar(1 + 0.35 * strut); g.rotation.z = i < 2 ? 0.3 * Math.sin(t * 20) * war : -0.35 * strut * (1 - stare)
        })
        const sneak = ramp(t, 3.4, 5.9), home = ramp(t, 8.7, 9.4)
        sly.position.set(lerp(lerp(-0.8, 0.62, sneak), -0.8, home), 0.05 + 0.03 * Math.abs(Math.sin(t * 11)) * (hold(sneak, 0, 0.05, 0.95, 1) + hold(home, 0, 0.05, 0.95, 1)), lerp(lerp(0.3, 0.45, sneak), 0.3, home) + 0.45 * hop(sneak, 0, 1) + 0.45 * hop(home, 0, 1)); sly.rotation.y = home > 0 && home < 1 ? Math.PI : 0
        hen.position.set(0.95, 0.03, 0.35); hen.rotation.y = Math.PI + 0.3 * Math.sin(t * 2) * strut
        size(heart, 1.1 * pop(part(t, 6, 6.4)) * (1 - part(t, 8.2, 8.6))); heart.position.set(0.8, 0.72 + 0.05 * Math.sin(t * 4), 0.4)
      },
      idle(t) { cocks.forEach((g, i) => { g.mane.scale.setScalar(1 + 0.22 * Math.max(0, Math.sin(t * 1.3 + i * 2))); g.position.y = 0.05 + 0.16 * Math.max(0, Math.sin(t * 1.1 + i * 2.1)) ** 12 }) },
      focus: 0.11, look: [0.1, 0.35, 0.15], photo: 6.5,
    })

    // ---------- the winter night, fifteen years in the making ----------
    // He looks west over the lake, because that is where the mountains are.
    const WEST = 1.45, shore = stage('painter', WEST), painter = who(shore, '#2b3350', { hat: '#5a4634', hair: '#4a3426' })
    painter.position.set(-0.3, 0, 0.35)
    const easel = kit.live(shore, 0.3, 0, 0.3); for (const [x, z] of [[-0.2, 0.05], [0.2, 0.05], [0, -0.3]]) kit.rod(easel, '#8a6a48', [x, 0, z], [0, 0.8, -0.05], 0.018); kit.box(easel, '#e9e2d0', 0.52, 0.38, 0.03, 0, 0.3, 0.03).rotation.x = -0.12; kit.box(easel, '#2a59bd', 0.46, 0.32, 0.03, 0, 0.33, 0.045).rotation.x = -0.12; kit.cone(easel, '#c3e0fa', 0.13, 0.17, 0.06, 0.4, 0.05, 4).scale.z = 0.1
    for (const s of [-0.05, 0.05]) kit.rod(shore, '#b98a52', [-0.75 + s, 0, 0.1], [-0.7 + s, 0.95, 0], 0.02); kit.halo(shore, '#ffd58a', 1.1, -0.05, 0.5, 0.55, { strength: 0.35 }); kit.ball(shore, kit.glow('#ffd58a', '#fff3d6'), 0.06, -0.02, 0.07, 0.62)
    const canvas = kit.live(shore, 0, 1.05, -0.35), layers = winterNight(kit, canvas), gilt = kit.live(canvas), star = kit.live(canvas, 0.08, 1.36, 0.16), dated = ['1899', '1904', '1909', '1914'].map((y) => say(shore, y, 0.24, -0.88, 2.72, -0.06))
    const leaf = kit.glow('#d9a53c', '#c99a3a', 0.45); for (const s of [-1, 1]) { kit.box(gilt, leaf, 0.12, 1.84, 0.16, s * 1.26, -0.12, 0.08); kit.box(gilt, leaf, 2.4, 0.12, 0.16, 0, s > 0 ? 1.6 : -0.12, 0.08) } kit.ball(star, kit.lit('#fffbe6'), 0.05); kit.halo(star, '#dff0ff', 0.9, 0, 0, 0.05, { always: true, strength: 0.9 })
    const ON = 2.4, STEP = 1.55
    secret('painting', shore, {
      seconds: 14.4, when: 'night', otherwise: 'He is waiting for the stars. Come back after dark.',
      cues: [...['57 60 64', '55 60 64', '53 57 65', '55 59 67'].map((s, i): [number, () => void] => [ON + i * STEP, () => sound.tune(s, { bpm: 120, voice: 'glass' })]), [8.7, () => { sound.note(88, { dur: 2.5, voice: 'glass' }); sound.note(48, { dur: 2.5, voice: 'organ', vol: 0.09 }); sound.note(64, { dur: 2.5, voice: 'organ', vol: 0.06 }) }], [9.5, () => sound.note(52, { voice: 'wood' })], [11.1, () => sound.tune('60:1 67:1 76:3', { bpm: 150, voice: 'glass', vol: 0.09 })]],
      play(t) {
        const out = 1 - ramp(t, 13.5, 14.1)
        canvas.visible = t > ON && out > 0.01; canvas.scale.setScalar(lerp(1.2, 1.72, ramp(t, 11.2, 12.1)) * Math.max(0.01, out))
        // At the end the paint goes, and the frame grows until the real mountains fit in it.
        layers.forEach((g, i) => { const k = part(t, ON + i * STEP, ON + 0.6 + i * STEP), off = ramp(t, 11 + (3 - i) * 0.22, 11.5 + (3 - i) * 0.22); g.visible = k > 0 && off < 1; g.position.x = (i % 2 ? 0.7 : -0.7) * (1 - ramp(k, 0, 1)); g.scale.set(1, Math.max(0.01, pop(k) * (1 - off)), 1) })
        dated.forEach((g, i) => size(g, pop(part(t, ON + 0.1 + i * STEP, ON + 0.35 + i * STEP)) * (1 - part(t, i < 3 ? ON + (i + 1) * STEP - 0.2 : 10.9, i < 3 ? ON + (i + 1) * STEP - 0.05 : 11.2))))
        size(star, pop(part(t, 8.6, 9.1)) * (1 + 0.15 * Math.sin(t * 5))); size(gilt, pop(part(t, 9.4, 9.9)))
        painter.rotation.y = lerp(1.4, Math.PI, hold(t, 0.3, 0.8, 13.5, 14.1)); painter.rotation.z = 0.08 * Math.sin(t * 9) * hold(t, ON, ON + 0.2, 8.2, 8.4)
      },
      idle(t) { painter.rotation.z = 0.05 * Math.sin(t * 2) },
      walk: [[0, 60, 30, 1.1], [0.4, 60, 30, 1.1], [2.7, 113, 8, 0.8], [10.9, 113, 8, 0.8], [12.1, 113, 6, 0.95]],
      focus: 0.2, look: [0, 1.75, 0], photo: 10.4,
    })

    // ---------- until Dovre falls ----------
    const hall = stage('oath'), dovre = kit.live(hall, 0.1, -0.15, -1.55); kit.hill(dovre, 0, 0, 1.35, 2.1, { colors: ['#98994f', '#8c7f55', '#7b7d80', '#8d9094', '#f2f6f8'], peak: 1.5, rough: 0.25, seed: 2 })
    const men = Array.from({ length: 8 }, (_, i) => who(hall, ['#23356b', '#3a3a42', '#6b3340', '#2f4f3a', '#23356b', '#7a5237', '#3a3a42', '#8f2f2a'][i], { trousers: i % 2 ? '#e4d9bd' : '#4a4a55', tall: i % 3 === 1 ? undefined : '#23222a', hair: ['#d9d4cc', '#6d4630', '#e0b04a'][i % 3] })), arms = Array.from({ length: 7 }, () => { const g = kit.live(hall); kit.rod(g, '#2b2b36', [-0.11, 0, 0], [0.11, 0, 0], 0.027); kit.ball(g, '#f0c09a', 0.035); return g })
    const spotOf = (i: number): P2 => { const a = (i - 3.5) * 0.24; return [1.35 * Math.sin(a) * 0.9, -0.55 + 1.2 * Math.cos(a)] }, vow = say(hall, '… until Dovre falls!', 0.27, 0.05, 1.15, 0.85), pebbles = [0, 1, 2].map((i) => { const g = kit.live(hall); kit.ball(g, '#8d9094', 0.07 + 0.02 * i); return g })
    secret('oath', hall, {
      seconds: 10.5,
      cues: [...Array.from({ length: 7 }, (_, i): [number, () => void] => [0.4 + i * 0.22, () => sound.note(55 + [0, 2, 4, 5, 7, 9, 12][i], { voice: 'wood', vol: 0.12 })]), [2.4, () => { sound.tune('60 64 67:2', { bpm: 170, voice: 'brass', vol: 0.09 }) }], [5.4, () => sound.glide(90, 55, { dur: 1.4, vol: 0.2, type: 'triangle' })], [5.6, () => sound.hiss({ from: 200, to: 90, dur: 1.4, vol: 0.25 })], [7.6, () => { sound.tune('67:.5 67:.5 72 76 79:2', { bpm: 210, voice: 'brass', vol: 0.09 }); sparks.burst(world(hall, 0, 1, 0.5), { n: 36, colors: ['#ba1f33', '#ffffff', '#1d3a72'], up: 2.4 }) }]],
      play(t) {
        const turn = hold(t, 4, 4.4, 7.2, 7.5), push = hold(t, 4.2, 5, 6.3, 7.2), cheer = hold(t, 7.5, 7.7, 9.2, 9.5)
        men.forEach((g, i) => { const [x, z] = spotOf(i), p = i === 4 ? push : 0; pace(g, t + i * 0.7, lerp(x, 0.1, p), lerp(z, -0.55, p), Math.PI * (i === 4 ? hold(t, 4, 4.3, 6.2, 6.5) : turn) + (i - 3.5) * 0.1 * (1 - turn), cheer * 2 + (i === 4 ? hold(p, 0, 0.1, 0.9, 1) : 0)); g.rotation.x = i === 4 ? 0.35 * hold(t, 5, 5.3, 6, 6.3) : -0.22 * hold(t, 5.6, 5.8, 6.8, 7) })
        arms.forEach((g, i) => { const [a, b] = spotOf(i), [c, d] = spotOf(i + 1), up = hold(t, 2.3, 2.6, 3.7, 4), k = part(t, 0.4 + i * 0.22, 0.6 + i * 0.22) * (1 - part(t, 4, 4.2)); size(g, k); g.position.set((a + c) / 2, 0.24 + 0.2 * up, (b + d) / 2 + 0.03); g.rotation.y = -Math.atan2(d - b, c - a) })
        const sway = 0.075 * Math.sin((t - 5.4) * 7) * hold(t, 5.4, 5.7, 6.3, 7.1); dovre.rotation.z = sway; dovre.scale.y = 1 + 0.02 * boing(t, 7.1, 18, 4)
        pebbles.forEach((g, i) => { const k = part(t, 5.6 + i * 0.25, 7 + i * 0.25); size(g, k > 0 && k < 1 ? 1 : 0); g.position.set(-0.3 + 0.42 * i, lerp(1.5, 0.08, k) + 0.16 * Math.abs(Math.sin(k * 11)), lerp(-1.2, -0.25, k)) })
        size(vow, pop(part(t, 2.3, 2.7)) * (1 - part(t, 4.1, 4.4)))
      },
      idle(t) { men.forEach((g, i) => { g.rotation.y = (i - 3.5) * 0.1 + 0.3 * Math.sin(t * 0.8 + i * 1.9) }) },
      focus: 0.145, look: [0.05, 0.75, -0.3], photo: 3,
    })

    // ---------- tidying up after 85 years ----------
    const field = stage('range'), tank = kit.live(field), green = '#5d6845'
    kit.box(tank, green, 0.8, 0.18, 0.42, 0, 0.12, 0); kit.box(tank, '#4b553a', 0.36, 0.16, 0.3, -0.05, 0.3, 0); kit.rod(tank, '#4b553a', [0.1, 0.38, 0], [0.62, 0.45, 0], 0.03); for (const s of [-1, 1]) { kit.box(tank, '#2e2f2b', 0.84, 0.17, 0.1, 0, 0.01, s * 0.2); for (const u of [-0.28, 0, 0.28]) kit.disk(tank, '#6a6b5c', 0.07, 0.12, u, 0.095, s * 0.2 - 0.06, 0.07, 10).rotation.x = Math.PI / 2 }
    for (const x of [-0.1, 0.2]) kit.box(tank, '#9a5a35', 0.12, 0.02, 0.2, x, 0.305, 0.02)
    const warn = kit.live(field, 1.25, 0, 0.55); kit.rod(warn, '#e8e4da', [0, 0, 0], [0, 0.65, 0], 0.025); kit.cut(warn, '#d8202a', [[-0.22, 0], [0.22, 0], [0, 0.38]], 0.03, 0, 0.55, 0); kit.cut(warn, '#fff6df', [[-0.14, 0.05], [0.14, 0.05], [0, 0.29]], 0.04, 0, 0.55, 0); kit.box(warn, '#23222a', 0.035, 0.1, 0.05, 0, 0.67, 0)
    const slabs = Array.from({ length: 7 }, (_, i) => { const g = kit.live(field, -1.35 + i * 0.45, 0.02, -0.1); kit.box(g, '#a39a8a', 0.44, 0.03, 0.42, 0, 0, 0); kit.box(g, '#a5a24e', 0.44, 0.03, 0.42, 0, -0.03, 0); for (let k = 0; k < 4; k++) kit.ball(g, k % 2 ? '#c4682f' : '#d9cf95', 0.06, -0.15 + 0.1 * k, -0.04, 0.13 * Math.sin(k * 4 + i), 0.05); return g })
    const shell = (p: T.Object3D) => { const g = kit.live(p); kit.disk(g, '#8d6a3c', 0.06, 0.2, 0, 0, 0, 0.06, 10); kit.cone(g, '#5f6166', 0.06, 0.14, 0, 0.2, 0, 10); return g }
    const DUDS = [[-1, 0.7], [-0.35, 0.95], [0.4, 0.75], [0.85, -0.7], [-0.6, -0.75]] as P2[], duds = DUDS.map(() => shell(field)), search = Array.from({ length: 6 }, (_, i) => { const g = who(field, i % 2 ? '#5d6845' : '#e8892c', { hat: '#e9e4d2', trousers: '#4b553a' }); kit.rod(g, '#33363d', [0.12, 0.2, 0.05], [0.12, 0.03, 0.3], 0.014); kit.disk(g, '#33363d', 0.075, 0.02, 0.12, 0.02, 0.32, 0.075, 12); return g })
    const grazers = [deer(kit, field, 1.1), deer(kit, field, 0.7, '#8c7056')], count = say(field, '500 tonnes of scrap', 0.24, 0, 1.3, 0)
    secret('range', field, {
      seconds: 12,
      cues: [[0.4, () => sound.tune('55 60 55 60', { bpm: 200, voice: 'wood', vol: 0.07 })], ...DUDS.map(([x, z]): [number, () => void] => [2.6 - z * 1.25, () => { sound.tune('88 88', { bpm: 600, voice: 'glass' }); sparks.burst(world(field, x, 0.1, z), { n: 10, colors: ['#7a5d43', '#a5a24e'] }) }]), [5.2, () => { sound.hiss({ from: 180, to: 110, dur: 1.4, vol: 0.24 }) }], ...Array.from({ length: 7 }, (_, i): [number, () => void] => [6.6 + i * 0.16, () => sound.note(60 + [0, 2, 4, 7, 9, 12, 14][i], { voice: 'wood', vol: 0.13 })]), [8.4, () => sound.tune('72:2 76:2 79:3', { bpm: 190, voice: 'glass', vol: 0.07 })]],
      play(t) {
        const back = part(t, 11.3, 11.9), end = 1 - part(t, 11, 11.3)
        search.forEach((g, i) => { const z = lerp(1.25, -1.05, part(t, 0.7, 4.3)); size(g, pop(part(t, 0.1, 0.5)) * (1 - part(t, 5, 5.3))); pace(g, t + i, -1.2 + i * 0.48, z, Math.PI + 0.12 * Math.sin(t * 5 + i), hold(t, 0.6, 0.7, 4.2, 4.3)) })
        duds.forEach((g, i) => { const [x, z] = DUDS[i], at = 2.6 - z * 1.25, k = ramp(t, at, at + 0.9), pile = [-0.35 + i * 0.17, 0.75] as const; g.position.set(lerp(x, pile[0], t > 11 ? 0 : k), (t > 11 ? 0 : 0.9 * hop(k, 0, 1)), lerp(z, pile[1], t > 11 ? 0 : k)); g.rotation.z = t > 11 ? 0.5 : lerp(0.5, 0, k) + TAU * hop(k, 0, 1) * 0.2; size(g, 1.15 * (t > 11 ? pop(back) : 1 - part(t, 5.6, 5.9))) })
        size(count, pop(part(t, 4.4, 4.8)) * (1 - part(t, 6.3, 6.6)))
        const drive = ramp(t, 5.2, 6.4) ** 1.5; size(tank, t > 11 ? pop(back) : 1 - part(t, 6.1, 6.4)); tank.position.set(-0.55 + (t > 11 ? 0 : 1.9 * drive), 0.06 + (t > 5.2 && t < 6.4 ? 0.012 * Math.sin(t * 50) : 0), -0.1); size(warn, t > 11 ? pop(back) : 1 - part(t, 6.4, 6.7))
        slabs.forEach((g, i) => { const k = ramp(t, 6.6 + i * 0.16, 7.1 + i * 0.16) * (t > 11.3 ? 1 - back : 1); g.rotation.x = Math.PI * k; g.position.y = 0.02 - 0.015 * k + 0.35 * hop(k, 0, 1) })
        grazers.forEach((g, i) => { const k = ramp(t, 7.9 + i * 0.3, 9.6 + i * 0.3); size(g, (i ? 0.7 : 1.1) * part(t, 7.8 + i * 0.3, 8.1 + i * 0.3) * end); g.position.set(lerp(1.45, i ? 0.35 : -0.35, k), 0.05 * Math.abs(Math.sin(t * 9 + i)) * hold(k, 0, 0.05, 0.95, 1), i ? 0.35 : -0.05); g.rotation.set(0, Math.PI, 0.25 * hold(t, 9.9, 10.2, 10.8, 11)) })
      },
      idle(t) { warn.rotation.z = 0.05 * Math.sin(t * 2.2) },
      focus: 0.125, look: [0, 0.35, 0.05], photo: 9.9,
    })

    // ---------- the horn above Kringen ----------
    const crag = kit.live(root, SITE.guri[0], SITE.guri[3], SITE.guri[1]), guri = kit.person(crag, 0, 0, 0, { coat: '#8f2f2a', hair: '#8a5a36', size: 1.5, turn: 0.35 })
    kit.cone(guri.g, '#2f4d6b', 0.17, 0.33, 0, 0, 0); kit.box(guri.g, '#f2ead8', 0.12, 0.2, 0.02, 0, 0.08, 0.13)
    const horn = kit.live(guri.armR, 0.03, -0.15, 0.03); kit.lathe(horn, '#e3cfa2', [[0.015, 0], [0.03, 0.12], [0.06, 0.24], [0.052, 0.24], [0, 0.1]], 0, 0, 0, 10)
    const war = kit.live(root), lane = road, KA = nearest(road, -4.4, 10.6), KB = nearest(road, -2.1, 14.9), scots = Array.from({ length: 6 }, (_, i) => { const g = who(war, i === 1 ? '#2f4f3a' : '#a13d2b', { skirt: i % 2 ? '#9c2a2a' : '#2f5a45', hat: '#23356b' }); if (i === 1) { kit.ball(g, '#7a2f3c', 0.09, 0.12, 0.26, 0.08); for (const s of [0, 1, 2]) kit.rod(g, '#33251d', [0.12, 0.3, 0.05], [0.15 + 0.06 * s, 0.62, -0.05], 0.012) } else kit.rod(g, '#6b4a33', [0.14, 0.05, 0.02], [0.14, 0.75, -0.05], 0.013); return g })
    const joker = kit.live(war); kit.ball(joker, '#8a5a36', 0.24, 0, 0.36, 0, 0.13, 0.12); for (const u of [-0.15, 0.15]) for (const s of [-1, 1]) kit.box(joker, '#6b4428', 0.045, 0.3, 0.045, u, 0, s * 0.07); kit.rod(joker, '#8a5a36', [0.18, 0.42, 0], [0.34, 0.62, 0], 0.06); kit.ball(joker, '#8a5a36', 0.1, 0.4, 0.62, 0, 0.055, 0.05); { const g = who(joker, '#e2b04a', { hat: '#c8202f' }); g.position.set(-0.02, 0.36, 0); g.rotation.y = -Math.PI / 2; g.scale.setScalar(0.85) }
    const logs = Array.from({ length: 5 }, () => { const g = kit.live(war), l = kit.disk(g, '#8a6240', 0.075, 0.8, 0, 0, -0.4, 0.075, 10); l.rotation.x = Math.PI / 2; for (const s of [-0.4, 0.4]) kit.disk(g, '#d9b98a', 0.06, 0.02, 0, 0, s - (s > 0 ? 0 : 0.02), 0.06, 10).rotation.x = Math.PI / 2; return g })
    const farmers = Array.from({ length: 5 }, (_, i) => { const g = who(war, ['#6d7f91', '#7a5237', '#e4d9bd', '#4f6b3a', '#6b3340'][i], { hat: i % 2 ? '#c8202f' : '#5a4634' }); kit.rod(g, '#a5835a', [0.14, 0.1, 0.06], [0.16, 0.6, 0.02], 0.015); kit.box(g, '#9aa3ab', 0.12, 0.09, 0.02, 0.21, 0.5, 0.02); return g })
    secret('guri', crag, {
      seconds: 11,
      cues: [[0.4, () => sound.tune('57:.5 62:.5 64:.5 66 62:.5 69 66:.5 64:.5 62 57:.5 62:2', { bpm: 170, voice: 'brass', vol: 0.05 })], [4.9, () => { sound.tune('69:.5 74:.5 76:.5 78 76:.5 74 69:2', { bpm: 230, voice: 'organ', vol: 0.16 }) }], ...[6.3, 6.55, 6.8, 7.05].map((s): [number, () => void] => [s, () => { thump(0.22); sound.note(40, { voice: 'wood', vol: 0.2 }) }]), [7.6, () => sound.tune('74 78 81:2', { bpm: 220, voice: 'brass', vol: 0.07 })]],
      play(t) {
        olden = t > 0
        const blow = hold(t, 4.5, 4.9, 6.6, 7), on = t > 0.05 && t < 10.9
        guri.armR.rotation.x = -2.35 * blow; horn.rotation.x = -0.6 * blow; guri.armL.rotation.z = -2.5 * hold(t, 7.2, 7.5, 9.6, 10) - 0.4 * hold(t, 7.2, 7.5, 9.6, 10) * Math.sin(t * 10); guri.head.rotation.x = -0.2 * blow
        const walk = part(t, 0.2, 5.9), flee = part(t, 6.5, 8.6), along = (g: T.Object3D, q: number, back = false, go = 1) => { const v = lane.getPointAt(q), d = lane.getTangentAt(q), s = back ? 1 : -1; pace(g, t + q * 40, v.x, v.z, Math.atan2(d.x * s, d.z * s), go, v.y + 0.04); return v }
        scots.forEach((g, i) => { const q = lerp(KA, KB + i * 0.0125, walk) + 0.05 * flee; size(g, on ? 1.05 * part(t, 0.1 + i * 0.12, 0.5 + i * 0.12) * (1 - part(flee, 0.8, 1)) : 0); if (g.visible) { along(g, q, flee > 0, t < 5.9 || flee > 0 ? 1 : 0); g.position.y += 0.3 * hop(t, 6.2 + i * 0.05, 6.6 + i * 0.05) } })
        size(joker, on ? 1.05 * part(t, 0.1, 0.4) * (1 - part(t, 6, 6.4)) : 0); if (joker.visible) { along(joker, Math.max(0.02, lerp(KA - 0.02, KB - 0.03, walk)) - 0.02 * part(t, 5.5, 6.4)); joker.rotation.y -= Math.PI / 2 }
        logs.forEach((g, i) => { const k = part(t, 5.6 + i * 0.22, 6.6 + i * 0.22), x = lerp(-0.35, -2.05 + 0.1 * i, k * k), z = 14.75 - 0.55 * i + 0.1; g.visible = k > 0 && t < 10.2; if (!g.visible) return; g.scale.setScalar(1 - 0.99 * part(t, 9.8, 10.2)); g.position.set(x, ground(x, z) + 0.1 + 0.18 * Math.abs(Math.sin(k * 9)) * (1 - k), z); g.rotation.set(0, 0.12 * Math.sin(i * 3), 12 * k, 'YXZ') })
        farmers.forEach((g, i) => { const x = -0.35 + 0.12 * Math.sin(i * 2), z = 12.95 + i * 0.5; size(g, 1.1 * pop(part(t, 5.3 + i * 0.1, 5.7 + i * 0.1)) * (1 - part(t, 10, 10.4))); if (g.visible) pace(g, t + i, x, z, -Math.PI / 2, hold(t, 7.3, 7.5, 9.6, 9.8) * 2, Math.max(ground(x, z), ground(x - 0.1, z))) })
      },
      idle(t) { guri.g.rotation.y = 0.35 + 0.5 * Math.sin(t * 0.6); guri.armL.rotation.x = -2 * Math.max(0, Math.sin(t * 0.35)) ** 6 },
      focus: 0.23, look: [1.9, -0.9, -1.4], photo: 6.4,
    })

    // ---------- a hole in the plan ----------
    const pass = stage('pits', FACE), pit = (x: number, z: number, k = 1) => { const g = kit.group(pass, x, 0, z); g.scale.setScalar(k); kit.box(g, '#1c1613', 0.78, 0.05, 0.4); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, u = Math.max(-0.45, Math.min(0.45, 0.62 * Math.cos(a))), v = Math.max(-0.26, Math.min(0.26, 0.4 * Math.sin(a))); kit.ball(g, i % 3 ? '#9a988f' : '#b5b2a6', 0.09, u, 0.05, v, 0.07) } }
    pit(0, 0); for (const [x, z] of [[-0.85, -1.35], [0.95, -1.5], [1.75, -0.7]]) pit(x, z, 0.75)
    for (const s of [-1, 1]) for (const u of [-1, 1]) for (let i = 0; i < 7; i++) kit.ball(pass, i % 2 ? '#a5a39b' : '#8d8b84', 0.09 + 0.02 * dice(i, u), u * (0.58 + i * 0.17), 0.05, s * (0.34 + i * 0.085), 0.08)
    const cover = kit.live(pass, -0.4, 0.09, 0); kit.box(cover, '#9a9450', 0.8, 0.03, 0.42, 0.4, 0, 0); for (let i = 0; i < 7; i++) kit.ball(cover, i % 2 ? '#c4682f' : '#d9cf95', 0.07, 0.08 + 0.105 * i, 0.03, 0.12 * Math.sin(i * 4), 0.035)
    kit.ball(pass, '#8b8d8a', 0.38, 0.95, 0.08, 0.95, 0.34, 0.3)
    const wise = deer(kit, pass, 1.2, '#735744'), others = [deer(kit, pass, 1, '#8c7056'), deer(kit, pass, 0.72, '#7c5f4a')], hunter = who(pass, '#7a5a3a', { hat: '#8f7a55', trousers: '#5a4634' }); kit.rod(hunter, '#a5835a', [0.15, 0, 0.05], [0.15, 0.7, 0.05], 0.014); kit.cone(hunter, '#8d9094', 0.03, 0.1, 0.15, 0.7, 0.05, 4)
    const oops = say(pass, '?', 0.3, 0, 1, 0.2)
    secret('pits', pass, {
      seconds: 11,
      cues: [...[0.4, 0.8, 1.2, 1.6].map((s): [number, () => void] => [s, () => sound.hiss({ from: 420, to: 200, dur: 0.15, vol: 0.12 })]), [2.2, () => sound.hiss({ from: 1400, to: 900, dur: 0.3, vol: 0.08 })], [3.1, () => sound.glide(300, 700, { dur: 0.35 })], [3.7, () => sound.note(48, { voice: 'wood' })], [4.6, () => sound.tune('62 r 61', { bpm: 240, voice: 'wood' })], [6.5, () => sound.glide(900, 120, { dur: 0.6, vol: 0.12 })], [7.1, () => { thump(0.3); sparks.burst(world(pass, 0, 0.15, 0), { n: 26, colors: ['#c4682f', '#d9cf95', '#7a5d43'] }) }], [8.4, () => sound.tune('55 58 57', { bpm: 260, voice: 'brass', vol: 0.06 })]],
      play(t) {
        const come = ramp(t, 0.2, 1.8), leap = ramp(t, 3, 3.7), back = ramp(t, 7.4, 8.2), home = part(t, 10.3, 10.9), gone = 1 - part(t, 9.9, 10.2)
        const x = lerp(lerp(lerp(-1.6, -0.78, come), 1.05, leap), 0.78, back); size(wise, 1.2 * (t < 10.25 ? gone : pop(home)))
        wise.position.set(t < 10.25 ? x : -1.6, 0.7 * hop(leap, 0, 1) + 0.05 * Math.abs(Math.sin(t * 9)) * (hold(come, 0, 0.05, 0.95, 1) + hold(back, 0, 0.05, 0.95, 1)), 0); wise.rotation.set(0, Math.PI * ramp(t, 7.2, 7.6) * (t < 10.25 ? 1 : 0), -0.4 * hold(t, 1.9, 2.1, 2.7, 2.95) + 0.5 * (0.5 - leap) * hop(leap, 0, 1) - 0.4 * hold(t, 8.2, 8.5, 9.6, 9.9))
        others.forEach((g, i) => { g.position.set(-1.95 - 0.1 * i + 0.35 * come * (t < 10.25 ? 1 : 1 - home), 0, i ? 0.45 : -0.4) })
        // The hunter comes to see what went wrong.
        const peek = ramp(t, 4, 4.4), walk = ramp(t, 5, 6.3), fall = part(t, 6.45, 7.1); size(hunter, 1.05 * part(t, 3.8, 4) * (1 - part(fall, 0.9, 1)))
        pace(hunter, t, lerp(1, 0.05, walk), lerp(0.75, 0.02, walk), lerp(-0.4, -2.2, ramp(t, 4.8, 5.2)), hold(walk, 0, 0.05, 0.95, 1), lerp(-0.35, 0.06, peek) - 0.75 * fall); hunter.rotation.y += 7 * fall
        cover.rotation.z = -1.35 * hold(t, 6.45, 6.7, 10, 10.5); size(oops, pop(part(t, 4.3, 4.6)) * (1 - part(t, 5.2, 5.4))); oops.position.set(1, 1, 0.75)
      },
      idle(t) { others.forEach((g, i) => { g.rotation.z = -0.22 * Math.max(0, Math.sin(t * 0.9 + i * 2)) }) },
      focus: 0.14, look: [-0.1, 0.35, 0.1], photo: 6.7,
    })

    // ---------- the garden at Kongsvold ----------
    const garden = stage('garden'), flower = (x: number, z: number, h: number, k: number) => {
      const g = kit.live(garden, x, 0, z); kit.rod(g, '#6f8f45', [0, 0, 0], [0, h, 0], 0.025); for (let i = 0; i < 6; i++) kit.ball(g, '#54783c', 0.11, 0.12 * Math.cos(i), 0.03, 0.12 * Math.sin(i), 0.03, 0.05)
      const head = kit.live(g, 0, h, 0), cup = kit.live(head); cup.rotation.x = Math.PI / 2
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = kit.ball(cup, '#fffef6', 0.13 * k, 0.2 * k * Math.cos(a), 0.07 * k, 0.2 * k * Math.sin(a), 0.025, 0.085 * k); p.rotation.y = -a } kit.ball(cup, '#f0c02c', 0.1 * k, 0, 0.05, 0, 0.05)
      return head
    }
    const heads = [flower(-0.35, 0.15, 0.55, 1.15), flower(0.2, -0.1, 0.72, 1.3), flower(0.65, 0.3, 0.45, 1)]
    for (let i = 0; i < 22; i++) { const a = dice(i, 1) * TAU, d = 0.55 + 0.5 * dice(i, 2), x = d * Math.cos(a), z = d * Math.sin(a) * 0.85; if (i % 3) kit.ball(garden, '#9a988f', 0.07 + 0.04 * dice(i, 3), x, 0.03, z, 0.06); else { kit.ball(garden, '#6d8c43', 0.09, x, 0.03, z, 0.05); for (let k = 0; k < 3; k++) kit.ball(garden, ['#b25fae', '#e9c93a', '#5f7fd0'][(i + k) % 3], 0.03, x + 0.05 * Math.cos(k * 2), 0.09, z + 0.05 * Math.sin(k * 2)) } }
    const thekla = who(garden, '#5a6f4a', { skirt: '#4a4a55', hat: '#d9c79a', hair: '#6d4630' }); thekla.position.set(-0.85, 0, 0.5); thekla.rotation.y = 1.3; kit.box(thekla, '#fff6df', 0.14, 0.18, 0.02, 0.06, 0.22, 0.16)
    const sun = kit.live(garden); kit.ball(sun, kit.lit('#ffd23f'), 0.2); kit.halo(sun, '#ffc23a', 1.5, 0, 0, 0, { always: true, strength: 0.7 }); const flies = heads.map(() => { const g = kit.live(garden); kit.ball(g, '#2b2430', 0.04, 0, 0, 0, 0.028, 0.028); for (const s of [-1, 1]) kit.ball(g, '#dcebf2', 0.035, -0.01, 0.025, s * 0.035, 0.006, 0.02); return g }), warm = say(garden, '+2 °C', 0.24, -0.75, 1.15, 0.2)
    const aim = new T.Vector3()
    secret('avens', garden, {
      seconds: 10, solo: true, // the fox runs through the flowers
      cues: [[0.3, () => sound.glide(220, 440, { dur: 1.2, vol: 0.06 })], [1.6, () => sound.tune('60:2 64:2 67:2 72:2 76:2 79:2', { bpm: 170, voice: 'glass', vol: 0.07 })], [3, () => sound.glide(180, 210, { dur: 1.6, vol: 0.035, type: 'sawtooth' })], [4.8, () => sound.note(84, { voice: 'glass' })], [8, () => sound.glide(440, 200, { dur: 1.3, vol: 0.06 })]],
      play(t) {
        const day = part(t, 0.3, 9.3), a = Math.PI * (1 - day), up = hold(t, 0.4, 1.2, 8.4, 9.4); sun.position.set(1.7 * Math.cos(a), 0.35 + 1.55 * Math.sin(a), 0.75); size(sun, hold(t, 0.2, 0.7, 8.9, 9.5))
        heads.forEach((g, i) => { aim.copy(sun.position).sub(g.parent!.position).sub(g.position); g.rotation.set(lerp(-0.9, -Math.atan2(aim.y, Math.hypot(aim.x, aim.z)), up), lerp(0, Math.atan2(aim.x, aim.z), up), 0, 'YXZ') })
        flies.forEach((g, i) => { const h = heads[i], land = ramp(t, 2.8 + i * 0.4, 3.8 + i * 0.4), off = ramp(t, 8.2, 9), n = V(0, 0, 0.12).applyEuler(h.rotation).add(h.position).add(h.parent!.position), wide = V(-1 + i, 1.3, 0.9); size(g, part(t, 2.6, 2.9) * (1 - part(t, 8.7, 9))); g.position.copy(wide).lerp(n, land * (1 - off)); g.position.y += 0.06 * Math.sin(t * 17 + i) * (1 - land * (1 - off)); g.rotation.y = i })
        size(warm, pop(part(t, 4.7, 5)) * (1 - part(t, 7.4, 7.7))); thekla.rotation.z = 0.06 * Math.sin(t * 8) * hold(t, 4.8, 5, 7.5, 7.8)
      },
      idle(t) { heads.forEach((g, i) => g.rotation.set(-0.9 + 0.1 * Math.sin(t * 1.4 + i), 0.15 * Math.sin(t + i), 0, 'YXZ')) },
      focus: 0.12, look: [0.05, 0.85, 0.1], photo: 5.6,
    })
  },
})
