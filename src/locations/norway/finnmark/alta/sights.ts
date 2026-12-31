import * as T from 'three'
import { TAU, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Rest } from '../nordkapp/rest'
import { G, river, type V2 } from './land'
import type { Stage } from './stage'
import { cathedral } from './church'

const TINY = 0.001

/** The cathedral, the rock carvings and the river. */
export function sights({ kit, root, sound, sparks, act, nap, height, show, ride, splash, spots }: Stage) {
  // ---------- the Northern Lights Cathedral ----------
  {
    const [cx, cz] = spots.cathedral, cy = height(cx, cz), BIG = 1, spot = kit.live(root, cx, cy, cz), church = cathedral(kit, spot, 48); church.scale.setScalar(BIG); church.rotation.y = 0.15
    kit.disk(root, '#c9c5ba', 0.92, 0.03, cx, cy, cz, 0.92, 40); kit.box(root, '#d8d4c9', 0.5, 0.032, 0.5, cx + 0.12, cy, cz + 0.86)
    // The ribbon of light that climbs the ribbon of metal, and goes on.
    const n = 84, cols = ['#53f0a0', '#4fe0c8', '#7a8cff', '#c46cf0'], bits = Array.from({ length: n }, (_, i) => {
      const k = i / n, on = Math.min(1, k * 1.9), p = church.at(on), free = Math.max(0, k * 1.9 - 1), a = p.a + free * 5.6, r = p.r + 0.07 + free * 1.7, g = kit.live(spot, Math.cos(a) * r * BIG, BIG * (p.y + p.h * 0.5) + free * 1.5, -Math.sin(a) * r * BIG)
      const m = kit.box(g, new T.MeshBasicMaterial({ color: new T.Color(cols[Math.min(3, Math.floor(k * 4))]).lerp(new T.Color(cols[Math.min(3, Math.floor(k * 4) + 1)]), (k * 4) % 1), transparent: true, opacity: 0.6, depthWrite: false }), 0.15 + free * 0.2, 0.42 + free * 0.7, 0.012, 0, -0.2, 0)
      m.userData.keep = true; g.rotation.y = a + Math.PI / 2 + 0.15; return { g, k, y: g.position.y }
    })
    const folk = [['#c8372d', -0.55], ['#4f7fa8', -0.2], ['#e0b23c', 0.2], ['#6f9a6b', 0.55]].map(([coat, x], i) => kit.person(spot, (x as number) + 0.15, 0.03, 1.02 + 0.1 * (i % 2), { coat: coat as string, hat: ['#fff', '#d8573c', '#5f8aa5', '#e6dfc4'][i], size: 0.72, turn: Math.PI + (x as number) * 0.5 }))
    nap('cathedral', ...folk.map((p): Rest => [p.g, p.head]))
    act('cathedral', spot, {
      seconds: 10,
      cues: [[0.2, () => sound.tune('57:2 64:2 69:2 73:2 76:2 81:3', { bpm: 150, voice: 'organ', vol: 0.09 })], [3.6, () => sound.tune('88 85 90 93:2', { bpm: 130, voice: 'glass', vol: 0.07 })], [5.2, () => sound.hiss({ from: 600, to: 2200, dur: 3, vol: 0.05 })], [7, () => sound.tune('69:2 73:2 81:4', { bpm: 170, voice: 'organ', vol: 0.08 })]],
      idle(t) { folk.forEach((p, i) => { p.head.rotation.y = 0.4 * Math.sin(t * 0.7 + i * 2) }) },
      play(t) {
        const off = 1 - ramp(t, 8.6, 9.8)
        bits.forEach(({ g, k, y }) => { const s = ramp(t, 0.2 + k * 4.6, 0.8 + k * 4.6) * off; g.visible = s > 0.01; g.scale.set(1, Math.max(TINY, s * (0.85 + 0.35 * Math.sin(t * 3.2 - k * 26))), 1); g.position.y = y + 0.07 * Math.sin(t * 2 + k * 14) })
        folk.forEach((p, i) => { const see = hold(t, 2 + i * 0.2, 2.8 + i * 0.2, 8.6, 9.4); p.head.rotation.x = -0.6 * see; p.head.rotation.y = 0; p.armR.rotation.z = 2.2 * hold(t, 3.4 + i * 0.4, 3.9 + i * 0.4, 6.4 + i * 0.3, 7 + i * 0.3) * (i % 2 ? 1 : 0.6) })
      },
      focus: 0.19, look: [0, 1.5, 0], photo: 6.4, walk: [[0, 0, 24, 1]],
    })
  }

  // ---------- the rock carvings ----------
  {
    // Smooth rock that slopes down to its own little cove. The oldest pictures are at the top.
    const [X, Z] = spots.carvings, site = kit.live(root, X, G - 0.04, Z), slab = kit.live(site, 0, 0, 0), TILT = 0.4, TURN = 0.2, W = 0.92, L = 0.72
    kit.area(slab, '#8e9196', [[-W, -L], [-0.3, -L - 0.08], [0.5, -L - 0.02], [W, -L * 0.8], [W + 0.06, 0.1], [W * 0.8, L], [0.1, L + 0.08], [-W * 0.85, L * 0.9], [-W - 0.05, 0]], { h: 0.3, y: -0.3 }); slab.rotation.x = TILT; slab.position.y = 0.24; site.rotation.y = TURN; site.updateMatrixWorld()
    /** Ground level at a spot beside the rock, in the rock’s own measures. */
    const side = (x: number, z: number) => height(X + x * Math.cos(TURN) + z * Math.sin(TURN), Z - x * Math.sin(TURN) + z * Math.cos(TURN)) - G + 0.04
    kit.area(slab, '#9b9ea2', [[-W * 0.9, -L * 0.6], [0, -L * 0.75], [W * 0.88, -L * 0.6], [W * 0.8, L * 0.5], [0, L * 0.85], [-W * 0.8, L * 0.6]], { h: 0.012, y: 0 })
    // Three knocks for every row of pictures: when, and where the man with the hammer stands.
    const rowAt = [2.3, 4.2, 6.1], KNOCK = 0.4, STAND = [-0.42, 0.05, 0.46]
    const ink = '#b5341f', y = 0.02, bar = (g: T.Object3D, a: V2, b: V2, r = 0.012) => kit.rod(g, ink, [a[0], 0, a[1]], [b[0], 0, b[1]], r)
    type Fig = { g: T.Object3D; row: number; at: number; x: number; z: number; dx: number }
    const figs: Fig[] = [], put = (x: number, z: number, row: number, dx: number, size: number, draw: (g: T.Object3D) => void) => { z = -z; const g = kit.live(slab, x, y, z); g.scale.setScalar(size); draw(g); figs.push({ g, row, at: rowAt[row] + KNOCK * STAND.reduce((m, s, i) => (Math.abs(s - x) < Math.abs(STAND[m] - x) ? i : m), 0), x, z, dx }) }
    const deer = (g: T.Object3D) => { kit.area(g, ink, [[-0.1, -0.03], [0.08, -0.04], [0.09, 0.03], [-0.1, 0.03]], { h: 0.012, soft: false }); for (const u of [-0.08, -0.05, 0.05, 0.08]) bar(g, [u, 0.02], [u + 0.01, 0.12], 0.009); bar(g, [0.08, -0.02], [0.14, -0.09], 0.014); bar(g, [0.13, -0.09], [0.1, -0.18], 0.008); bar(g, [0.13, -0.09], [0.17, -0.18], 0.008); bar(g, [0.11, -0.14], [0.06, -0.17], 0.007); bar(g, [0.16, -0.14], [0.2, -0.15], 0.007) }
    const bear = (g: T.Object3D) => { kit.area(g, ink, [[-0.15, 0.02], [-0.12, -0.08], [0, -0.09], [0.1, -0.06], [0.2, -0.02], [0.19, 0.03], [0.08, 0.05], [-0.13, 0.06]], { h: 0.012 }); for (const u of [-0.12, -0.05, 0.05, 0.1]) bar(g, [u, 0.03], [u, 0.13], 0.016) }
    const boat = (g: T.Object3D) => { bar(g, [-0.24, 0], [0.22, 0], 0.016); bar(g, [0.22, 0], [0.28, -0.13], 0.014); bar(g, [0.28, -0.13], [0.35, -0.1], 0.014); bar(g, [-0.24, 0], [-0.27, -0.08], 0.012); for (const u of [-0.14, -0.02, 0.1]) { bar(g, [u, 0], [u, -0.09], 0.01); kit.disk(g, ink, 0.02, 0.012, u, -0.004, -0.11, 0.02, 8) } }
    const hunter = (g: T.Object3D) => { kit.disk(g, ink, 0.024, 0.012, 0, -0.004, -0.14, 0.024, 8); bar(g, [0, -0.12], [0, 0], 0.013); bar(g, [0, 0], [-0.04, 0.09]); bar(g, [0, 0], [0.04, 0.09]); bar(g, [0, -0.08], [0.09, -0.08]); bar(g, [0.1, -0.15], [0.12, -0.08], 0.007); bar(g, [0.12, -0.08], [0.1, -0.01], 0.007) }
    const skier = (g: T.Object3D) => { hunter(g); bar(g, [-0.15, 0.11], [0.14, 0.09], 0.009) }
    const pen = (g: T.Object3D) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.35, b = ((i + 1) / 16) * TAU + 0.35; if (i === 15) continue; bar(g, [Math.cos(a) * 0.34, Math.sin(a) * 0.21], [Math.cos(b) * 0.34, Math.sin(b) * 0.21], 0.01); bar(g, [Math.cos(a) * 0.31, Math.sin(a) * 0.18], [Math.cos(a) * 0.38, Math.sin(a) * 0.25], 0.008) } }
    put(-0.38, 0.32, 0, 0, 1, pen); put(-0.5, 0.33, 0, 0.05, 0.72, deer); put(-0.3, 0.38, 0, -0.04, 0.62, deer); put(0.16, 0.3, 0, -0.26, 0.85, deer); put(0.5, 0.36, 0, -0.2, 0.95, hunter)
    put(-0.55, -0.1, 1, 0.24, 1, bear); put(-0.2, -0.04, 1, 0.22, 0.62, bear); put(0.42, -0.02, 1, 0.22, 0.95, skier)
    put(-0.42, -0.42, 2, 0.28, 0.95, boat); put(0.32, -0.46, 2, 0.22, 0.8, boat)
    const paws = Array.from({ length: 9 }, (_, i) => { const g = kit.live(slab, -0.78 + i * 0.13, y, -0.1 + (i % 2 ? 0.035 : -0.035)); kit.disk(g, ink, 0.017, 0.008, 0, 0, 0, 0.017, 7); return g })
    // The sea as it stood then: it falls, and leaves clean rock behind.
    const tide = kit.live(site, 0, 0, -0.1), wet = kit.glass('#3f97b5', 0.72); const pool = kit.area(tide, wet, [[-0.98, -0.92], [0, -1.02], [1.02, -0.92], [1.1, 0], [1, 0.9], [0, 1], [-0.95, 0.9], [-1.02, 0]], { h: 0.74, y: -0.72 }); pool.name = 'sea'
    const carver = kit.person(site, 0, 0, 0, { coat: '#8a6243', trousers: '#6b4a35', hair: '#3b2a22', size: 0.72 }), hammer = kit.live(carver.armR, 0.03, -0.17, 0); kit.ball(hammer, '#c9c6bf', 0.05, 0, 0, 0.02, 0.035)
    // A wooden walkway around the rock, as at the museum; it swings wide of the corners.
    const surface = (z: number) => 0.24 + -Math.sin(TILT) * z + 0.03
    for (let i = 0; i < 17; i++) { const a = lerp(-0.3, Math.PI + 0.3, i / 16), out = 1 + (a > Math.PI / 2 ? 0.2 : 0.12) * Math.sin(2 * a) ** 2, x = Math.cos(a) * 1.18 * out, z = -Math.sin(a) * 0.94 * out, h = Math.max(0, side(x, z)); const m = kit.box(site, '#b08a5c', 0.24, 0.03, 0.16, x, h + 0.04, z); m.rotation.y = -a + Math.PI / 2 }
    const viewer = kit.person(site, -1.19, 0, -0.2, { coat: '#d8573c', size: 0.62, turn: 1.4, hat: '#f2f0ea' }); viewer.g.position.y = side(-1.19, -0.2) + 0.07
    const levels = [0.46, 0.27, 0.13, -0.12]
    nap('carvings', [site])
    act('carvings', site, {
      seconds: 12,
      cues: [[0.1, () => sound.hiss({ from: 300, to: 900, dur: 1.4, vol: 0.12 })], ...rowAt.flatMap((a, r): [number, () => void][] => [[a - 0.5, () => sound.hiss({ from: 900, to: 350, dur: 0.7, vol: 0.1 })], ...[0, 1, 2].map((i): [number, () => void] => [a + i * KNOCK, () => { sound.note(74 + r * 3 + (i % 2) * 5, { voice: 'wood', vol: 0.15, dur: 0.15 }); sparks.burst(site.localToWorld(new T.Vector3(STAND[i], surface([-0.32, 0.04, 0.44][r]) + 0.02, [-0.32, 0.04, 0.44][r])), { n: 5, colors: ['#d9d6cf', '#b5341f'], up: 0.8, speed: 0.6, size: 0.022 }) }])]), [8, () => sound.tune('57 60 62 64 62 60 57:2', { bpm: 170, voice: 'wood', vol: 0.15 })], [8, () => sound.tune('45:2 45:2 45:2 45:2', { bpm: 170, voice: 'organ', vol: 0.1 })]],
      play(t) {
        const on = t > 0 && t < 11.9, sea = t < 1.4 ? lerp(-0.12, 0.62, ramp(t, 0, 1.3)) : t < 3.4 ? lerp(0.62, levels[1], ramp(t, 1.6, 2.2)) : t < 5.3 ? lerp(levels[1], levels[2], ramp(t, 3.5, 4.1)) : lerp(levels[2], levels[3], ramp(t, 5.4, 6))
        tide.visible = on && sea > -0.1; tide.position.y = sea
        const dance = hold(t, 7.6, 8.2, 10.8, 11.4)
        for (const f of figs) {
          const k = !on ? 1 : t < 1.2 ? 1 - ramp(t, 0.4, 1.1) : pop(part(t, f.at, f.at + 0.5)), size = f.g.userData.size as number ?? (f.g.userData.size = f.g.scale.x)
          f.g.visible = k > 0.01; f.g.scale.setScalar(Math.max(TINY, k * size))
          // At last they get up, and go about their business.
          f.g.position.set(f.x + f.dx * dance * (0.5 - 0.5 * Math.cos((t - 7.6) * 1.9)), y + (f.dx ? dance * (0.12 * size + 0.05 * Math.abs(Math.sin(t * 7 + f.x * 9))) : 0), f.z); f.g.rotation.x = f.dx ? 1.15 * dance : 0
        }
        paws.forEach((p, i) => show(p, !on ? 1 : t < 1.2 ? 1 - ramp(t, 0.4, 1.1) : part(t, 4.6 + i * 0.09, 4.7 + i * 0.09)))
        const row = t < 3.4 ? 0 : t < 5.3 ? 1 : 2, u = t - rowAt[row], end = ramp(t, 7.2, 7.8), z = lerp([-0.3, 0.06, 0.46][row], -0.22, end), x = lerp(0.17 + lerp(lerp(STAND[0], STAND[1], ramp(u, 0.08, KNOCK - 0.08)), STAND[2], ramp(u, KNOCK + 0.08, 2 * KNOCK - 0.08)), 0.8, end)
        // He bends from the hips over the stone, with his feet where they are.
        const bend = 1.15 * (1 - end), face = -1.6 - 0.8 * end, back = 0.17 * 0.72 * Math.sin(bend)
        carver.g.visible = t > 1.7 && t < 11.6; carver.g.position.set(x - back * Math.sin(face), surface(z) + 0.17 * 0.72 * (1 - Math.cos(bend)) + 0.02 * dance * Math.abs(Math.sin(t * 7)), z - back * Math.cos(face)); carver.g.rotation.set(bend, face, 0, 'YXZ'); carver.legL.rotation.x = carver.legR.rotation.x = -bend; carver.g.scale.setScalar(0.72 * Math.max(TINY, hold(t, 1.7, 2, 11.2, 11.6)))
        const lift = u > -0.4 && u < 2 * KNOCK + 0.01 ? Math.abs(Math.sin((u * Math.PI) / KNOCK)) : 0.25; carver.armR.rotation.x = lerp(-1.1 - 1.2 * lift, -1.6, end) - 1 * dance; carver.armL.rotation.x = -0.7 - 1.9 * dance; hammer.visible = dance < 0.2
        viewer.head.rotation.x = 0.35 * (t === 0 ? 0 : hold(t, 0.5, 1, 11, 11.6)); viewer.armR.rotation.z = 2.4 * dance
      },
      focus: 0.14, look: [0, 0.35, 0.1], photo: 9.4,
    })
    // The museum, a long low building across the road from the rock.
    const [mx, mz] = spots.museum; kit.box(root, '#7d6a55', 0.9, 0.26, 0.36, mx, height(mx, mz) - 0.03, mz); kit.box(root, kit.window, 0.78, 0.12, 0.37, mx, height(mx, mz) + 0.05, mz); kit.box(root, '#5b6068', 0.98, 0.05, 0.44, mx, height(mx, mz) + 0.22, mz)
  }

  // ---------- the Alta river ----------
  {
    const run = new T.CatmullRomCurve3(river.getPoints(200).slice(84, 106)), mid = run.getPointAt(0.45), X = mid.x, Z = mid.z, pit = kit.live(root, X, 0, Z), boat = kit.live(pit), hull = kit.live(boat)
    kit.area(hull, '#7a5236', [[-0.42, 0], [-0.3, -0.07], [0.3, -0.07], [0.46, 0], [0.3, 0.07], [-0.3, 0.07]], { h: 0.08, y: -0.01 }); kit.area(hull, '#b98a58', [[-0.36, 0], [-0.28, -0.05], [0.28, -0.05], [0.38, 0], [0.28, 0.05], [-0.28, 0.05]], { h: 0.012, y: 0.065 })
    const crew = [[-0.29, '#5a6b4a', '#6b5a3a'], [0, '#b9a27a', '#8a7a5a'], [0.29, '#4b5b6b', '#3a4450']].map(([x, coat, hat]) => { const p = kit.person(hull, x as number, 0.02, 0, { coat: coat as string, hair: '#6b4a30', size: 0.55, turn: Math.PI / 2 }); kit.disk(p.head, hat as string, 0.13, 0.015, 0, 0.12, 0); kit.disk(p.head, hat as string, 0.08, 0.06, 0, 0.12, 0, 0.065); return p })
    const rod = kit.live(crew[1].armR, 0.03, -0.14, 0); kit.rod(rod, '#4a3a2c', [0, 0, 0], [0, -0.75, 0.1], 0.01)
    const poles = [0, 2].map((i) => { const g = kit.live(crew[i].armL, -0.03, -0.14, 0); kit.rod(g, '#c9a06a', [0, 0.25, 0], [0, -0.45, 0], 0.012); return g })
    const fish = kit.live(pit); fish.scale.setScalar(1.35); kit.ball(fish, '#aeb9c4', 0.19, 0, 0, 0, 0.07, 0.05); kit.ball(fish, '#e9edf0', 0.16, 0.01, -0.025, 0, 0.05, 0.045); kit.cut(fish, '#8593a3', [[-0.16, 0], [-0.27, 0.09], [-0.24, 0], [-0.27, -0.09]], 0.018); kit.cut(fish, '#8593a3', [[-0.03, 0.05], [0.05, 0.06], [-0.04, 0.12]], 0.014); for (const s of [-1, 1]) kit.ball(fish, '#1d1a22', 0.012, 0.14, 0.015, s * 0.038)
    const cord = kit.live(pit); kit.disk(cord, kit.lit('#ffffff'), 0.006, 1, 0, 0, 0, 0.006, 5)
    const tip = new T.Vector3(), nose = new T.Vector3(), up = new T.Vector3(0, 1, 0), REST = 0.62, leaps = [3.1, 5, 6.9]
    const pose = (k: number) => { ride(boat, run, k, 0.02, true, true); boat.position.x -= X; boat.position.z -= Z }
    /** Hooked: the salmon decides where the boat goes, up through the canyon. Afterwards they let it drift back. Its nose points upstream all the time. */
    const boatAt = (t: number) => lerp(lerp(REST, 0.42, ramp(t, 2.8, 7.2)), REST, ramp(t, 8.9, 11.3)), fishAt = (t: number) => Math.max(0.03, boatAt(Math.min(t, 8.6)) - 0.13 - 0.12 * part(t, 8.3, 9.4)), aim = kit.live(pit)
    nap('canyon', [hull, crew[1].armR])
    act('canyon', pit, {
      seconds: 11.5,
      cues: [[0.3, () => sound.hiss({ from: 700, to: 500, dur: 1.4, vol: 0.06 })], [1.5, () => sound.hiss({ from: 2500, to: 5000, dur: 0.4, vol: 0.07 })], [2.7, () => sound.tune('84 84 84 84 84 84 84 84', { bpm: 900, voice: 'wood', vol: 0.08 })], ...leaps.flatMap((a): [number, () => void][] => { const p = run.getPointAt(fishAt(a)), q = run.getPointAt(fishAt(a + 0.95)); return [[a, () => { sound.glide(300, 900, { dur: 0.35, vol: 0.09 }); splash(p.x, p.z, 16) }], [a + 0.95, () => { sound.hiss({ from: 1600, to: 300, dur: 0.6, vol: 0.18 }); splash(q.x, q.z, 26) }]] }), [9, () => sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 190, voice: 'bell', vol: 0.12 })]],
      idle(t) { pose(REST); hull.rotation.x = 0.03 * Math.sin(t * 1.3); crew[1].armR.rotation.x = -1.3 + 0.35 * Math.sin(t * 0.9) },
      play(t) {
        const k = boatAt(t); pose(k)
        hull.rotation.x = 0.03 * Math.sin(t * 1.3) + 0.12 * Math.sin(t * 9) * hold(t, 2.8, 3, 7.2, 8)
        const f = fishAt(t), p = run.getPointAt(f), d = run.getTangentAt(f), b = run.getPointAt(k); aim.position.set((b.x + p.x) / 2 - X, 0.3, (b.z + p.z) / 2 - Z); let y = -0.12, spin = 0
        for (const a of leaps) { const h = hop(t, a, a + 0.95); if (h > 0) { y = -0.05 + 0.75 * h; spin = lerp(1, -1, part(t, a, a + 0.95)) } }
        // In the end they let it go. Most people do now.
        const free = part(t, 8.3, 9.4); if (free > 0) y = -0.05 + 0.5 * hop(t, 8.6, 9.4)
        fish.visible = t > 2.6 && t < 9.4; fish.position.set(p.x - X, y, p.z - Z); fish.rotation.set(spin ? Math.sin(t * 22) * 0.5 : 0, -Math.atan2(-d.z, -d.x), spin * 0.9)
        const line = t > 1.5 && t < 8.3; crew[1].armR.rotation.x = -1.3 - 0.9 * hop(t, 0.9, 1.7) - 0.5 * hold(t, 2.8, 3.1, 8, 8.5) + 0.12 * Math.sin(t * 16) * hold(t, 2.8, 3, 7.8, 8.2); crew[1].armR.rotation.z = 0
        crew[1].g.rotation.x = -0.25 * hold(t, 2.8, 3.2, 7.8, 8.4)
        for (const i of [0, 2]) { crew[i].armL.rotation.x = -0.9 + 0.5 * Math.sin(t * 5 + i) * hold(t, 0.2, 0.6, 10.8, 11.3); crew[i].armR.rotation.x = -0.9 }
        poles.forEach((g) => { g.rotation.x = 0.5 })
        cord.visible = line
        if (line) { root.updateWorldMatrix(true, false); boat.updateWorldMatrix(true, true); pit.worldToLocal(rod.localToWorld(tip.set(0, -0.75, 0.1))); nose.set(p.x - X, t < 2.7 ? 0.02 : y, p.z - Z); nose.sub(tip); cord.position.copy(tip); cord.scale.y = Math.max(TINY, nose.length()); cord.quaternion.setFromUnitVectors(up, nose.normalize()) } else { cord.position.set(0, 0, 0); cord.scale.y = 1; cord.quaternion.identity() }
      },
      focus: 0.17, look: aim, photo: 3.6, walk: [[0, 42, 46, 0.8]],
    })
  }
}
