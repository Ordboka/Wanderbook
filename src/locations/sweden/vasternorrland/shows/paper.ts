import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, onLand, pace, pen } from '@/engine/stagecraft'
import { FALU, WHITE } from '../../shared'
import { logs } from '../models'
import { NAME, PAIRS, YAW, folk, hush, letters, paved, plot, umlaut } from '../stage'

export const title = 'Somebody is out of paper'

export default defineFinale({
  text: 'The Östrand mill, just north of Sundsvall, can make 900,000 tonnes of pulp a year out of softwood from the forests. It becomes paper, cardboard and hygiene products. That last word is a polite one. Some of the forest ends up in a very small room.',
  source: 'https://sv.wikipedia.org/wiki/%C3%96strands_massafabrik',

  // A hand comes out of an outhouse: there is no paper. So a spruce is felled, the mill gets to work, and seven people unroll a great deal of it. What is left over at the end is just enough.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, -19, 1, -8, 9)
    const HELP = 0.7, CHOP = 1.8, FALL = 3, EAT = 3.8, OUT = 4.7, GO = 5.5, WRITTEN = 12.2, WALK = 13.2, KNOCK = 14.9, GIVE = 15.6, SIGH = 16.5, END = 19.4
    const { rough, smooth } = paved()
    const name = onLand(stage, NAME, smooth, { at: [-8.7, -0.9], wide: 10.4, yaw: YAW }), size = name.size, put = (x: number, y: number, z: number) => name.put(x, y, z)

    // ---------- a small room, a mill, and a yard ----------
    const at = name.put(-1.1, -2.72), FLAT = Array.from({ length: 25 }, (_, i) => -3 + i * 0.25).reduce((m, x) => Math.max(m, ...[-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((z) => rough(at.x + x, at.z + z - 0.24 * x))), 0) + 0.03; at.y = FLAT
    const yard = plot(stage, at), { g, aim, out } = yard, oval = (a: number, b: number, s: number) => Array.from({ length: 20 }, (_, i): [number, number] => { const u = (i / 20) * Math.PI * 2, k = 0.94 + 0.12 * dice(i, s); return [Math.sign(Math.cos(u)) * Math.abs(Math.cos(u)) ** 0.7 * a * k, Math.sign(Math.sin(u)) * Math.abs(Math.sin(u)) ** 0.7 * b * k] })
    kit.area(g, '#7d8a6a', oval(2.8, 1.05, 1), { y: -0.9, h: 0.88 }); kit.area(g, '#8c9b70', oval(2.68, 0.95, 2), { y: -0.9, h: 0.9 })
    const hut = kit.live(g, -1.75, 0, 0.1); kit.cut(hut, FALU, [[-0.21, 0], [0.21, 0], [0.21, 0.52], [0, 0.7], [-0.21, 0.52]], 0.42); for (const s of [-1, 1]) { const o = kit.box(hut, '#5b5560', 0.31, 0.025, 0.52, s * 0.125, 0.6, 0); o.rotation.z = -s * 0.71; for (const z of [-0.21, 0.21]) kit.box(hut, WHITE, 0.035, 0.52, 0.035, s * 0.21, 0, z) } kit.box(hut, WHITE, 0.3, 0.46, 0.012, 0, 0, 0.21); kit.box(hut, kit.lit('#6b4a30'), 0.25, 0.42, 0.014, 0, 0.01, 0.212); kit.halo(hut, '#ffc766', 0.9, 0, 0.3, 0.3, { always: true, strength: 0.35 })
    const door = kit.live(hut, -0.125, 0.01, 0.225); kit.box(door, '#e8e0cc', 0.25, 0.42, 0.02, 0.125, 0, 0); const heart = kit.cut(door, kit.lit('#ffd27a'), Array.from({ length: 26 }, (_, i): [number, number] => { const u = (i / 26) * Math.PI * 2; return [0.0036 * 16 * Math.sin(u) ** 3, 0.0036 * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u))] }), 0.012, 0.125, 0.29, 0.012); heart.name = 'heart'; kit.rod(door, '#4a4f57', [0.22, 0.2, 0.012], [0.22, 0.2, 0.035], 0.008)
    const arm = kit.live(hut, -0.02, 0.25, 0.12); kit.rod(arm, '#3f78b5', [0, 0, 0], [0, 0, 0.22], 0.032); kit.ball(arm, '#f0c09a', 0.04, 0, 0, 0.25); const empty = kit.live(arm, 0, 0.03, 0.27); kit.disk(empty, '#b98a58', 0.035, 0.1, 0, -0.03, 0, 0.035, 12); kit.disk(empty, '#5a4028', 0.022, 0.002, 0, 0.07, 0, 0.022, 10)
    const mill = kit.live(g, 1.35, 0, -0.3); kit.box(mill, '#d7dcdc', 0.85, 0.62, 0.55); kit.box(mill, '#b9c2c4', 0.42, 0.86, 0.5, 0.5, 0, -0.04); kit.box(mill, '#8f9da2', 0.88, 0.03, 0.58, 0, 0.62, 0); for (const y of [0.2, 0.42]) kit.box(mill, kit.window, 0.5, 0.07, 0.56, 0.06, y, 0); kit.box(mill, '#3a3f49', 0.34, 0.34, 0.02, -0.18, 0, 0.275); kit.box(mill, '#c8402f', 0.4, 0.04, 0.05, -0.18, 0.35, 0.28)
    const mouth = kit.live(mill, -0.46, 0, 0); kit.box(mouth, '#4a4f57', 0.1, 0.34, 0.36, 0, 0.02, 0); kit.box(mouth, '#23262f', 0.06, 0.22, 0.26, -0.03, 0.08, 0); const wheel = [0.1, 0.31].map((y) => { const w = kit.live(mill, -0.52, y, 0); kit.disk(w, '#8b9096', 0.035, 0.3, 0, -0.15, 0, 0.035, 6); w.rotation.x = Math.PI / 2; return w })
    const chimneys = [[0.4, 0.86], [0.62, 0.86]].map(([x, y], i) => { kit.disk(mill, '#dcd6ca', 0.06, 0.62 - i * 0.12, x, y, -0.1, 0.045, 12); kit.disk(mill, '#c8402f', 0.052, 0.06, x, y + 0.5 - i * 0.12, -0.1, 0.05, 12); return V(1.35 + x, y + 0.62 - i * 0.12, -0.4) }), puffs = chimneys.flatMap((c, k) => Array.from({ length: 6 }, (_, i) => { const q = kit.live(g); kit.ball(q, '#f4f2f6', 0.12); return { q, c, k: (i + k * 0.5) / 6 } }))
    logs(kit, g, 2.25, 0, 0.35, 4, 0.55, 0.05)

    // ---------- the spruce, and who fells it ----------
    const TREE = V(-0.55, 0, -0.1), spruce = kit.live(g, TREE.x, 0.09, TREE.z), crown = kit.live(spruce); for (let i = 0; i < 4; i++) kit.cone(crown, ['#2c5f48', '#326a4e', '#387355', '#3f7d5d'][i], 0.3 - i * 0.055, 0.42, 0, 0.24 + i * 0.22, 0, 9); kit.disk(spruce, '#8a6242', 0.055, 1.05, 0, 0, 0, 0.02, 9); kit.disk(spruce, '#ecd2a2', 0.05, 0.006, 0, -0.004, 0, 0.05, 9); kit.disk(g, '#8a6242', 0.06, 0.09, TREE.x, 0, TREE.z, 0.057, 9); kit.disk(g, '#ecd2a2', 0.052, 0.006, TREE.x, 0.088, TREE.z, 0.052, 9)
    const jack = folk(kit, g, '#c8402f', { hat: '#e0a93a', trousers: '#3a4660', hair: '#8a5a34' }, 0.86), axe = kit.live(jack.arms[1], 0.02, -0.18, 0); kit.rod(axe, '#c9975c', [0, 0.03, -0.05], [0, -0.05, 0.27], 0.013); kit.box(axe, '#b7bfc6', 0.02, 0.11, 0.075, 0, -0.1, 0.25)

    // ---------- seven rolls and seven people ----------
    const white = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#dfe6f4', emissiveIntensity: 0.22, roughness: 0.9, side: T.DoubleSide }), perf = new T.MeshStandardMaterial({ color: '#aebace', roughness: 1, side: T.DoubleSide }), WIDE = 0.24
    const COATS = ['#e0a93a', '#c8402f', '#3f78b5', '#5f8f58', '#a45f8f', '#e07a3a', '#3f9a9a'], roller = (r: number) => { const o = kit.live(root), turn = kit.live(o); const a = kit.disk(turn, white, 1, WIDE, 0, -WIDE / 2, 0, 1, 26); a.rotation.x = 0; for (const s of [-1, 1]) { kit.disk(turn, '#d5dbe6', 0.72, 0.004, 0, s * (WIDE / 2 + 0.001) - 0.002, 0, 0.72, 22); kit.disk(turn, '#b98a58', 0.3, 0.006, 0, s * (WIDE / 2 + 0.003) - 0.003, 0, 0.3, 16); kit.box(turn, '#c4ccd9', 0.7, 0.003, 0.05, 0.4, s * (WIDE / 2 + 0.005) - 0.0015, 0) } void r; return { o, turn } }
    const team = PAIRS.map(([a, b], i) => {
      const strokes = letters(name.strokes, a, b), line = pen(strokes, 0.3), f = folk(kit, root, COATS[i], { hat: i % 2 ? '#f4efe3' : '#e0a93a', trousers: '#3f4654', hair: ['#6d4630', '#d9b05a', '#3a2c26'][i % 3] }, 0.8)
      // The dotted line where you may tear it off.
      const marks: T.Vector3[][] = strokes.flatMap((s) => { const n = Math.floor(s.long / 0.24); return Array.from({ length: Math.max(0, n) }, (_, k) => { const u = (k + 0.7) / (n + 0.4), p = s.at(u), w = s.way(u); return [name.put(p.x - w.y * 0.082, p.y + w.x * 0.082, 0.016), name.put(p.x + w.y * 0.082, p.y - w.x * 0.082, 0.016)] }) }), ats = strokes.flatMap((s, k) => { const n = Math.floor(s.long / 0.24); return Array.from({ length: Math.max(0, n) }, (_, j) => line.starts[k] + ((j + 0.7) / (n + 0.4)) * s.long) })
      const pos: number[] = []; for (const [u, v] of marks) { const d = V().subVectors(v, u).cross(V(0, 1, 0)).normalize().multiplyScalar(0.009); pos.push(...[u.clone().sub(d), v.clone().sub(d), u.clone().add(d), u.clone().add(d), v.clone().sub(d), v.clone().add(d)].flatMap((q) => q.toArray())) } const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); const dash = new T.Mesh(geo, perf); dash.userData.keep = dash.userData.ghost = true; dash.frustumCulled = false; root.add(dash)
      return { f, line, i, roll: roller(1), sheet: band(root, strokes, line.starts, white, { half: WIDE / 2 / size, z: 0.012, put, step: 0.015 }), dash, ats, from: GO + 0.45 + 0.17 * i, to: WRITTEN - 0.5 * dice(i, 3) }
    }), lastOne = team[3]
    const dip = umlaut(name.strokes), squares = dip.map((d) => { const o = kit.live(root); const m = kit.box(o, white, WIDE * 0.95, 0.012, WIDE * 0.95); m.userData.keep = true; return { o, home: name.put(d.x + Math.sign(d.x + 1.2) * 0.02, d.y + 0.03, 0.02) } }), small = kit.live(root); { const c = kit.disk(small, white, 0.075, 0.11, 0, -0.055, 0, 0.075, 18); c.userData.keep = true; for (const s of [-1, 1]) kit.disk(small, '#b98a58', 0.028, 0.004, 0, s * 0.056 - 0.002, 0, 0.028, 12) }
    const tail = kit.live(small); kit.box(tail, white, 0.004, 0.12, 0.1, 0.075, -0.05, 0)

    const p = V(), w = V(), q = V(), DOOR = out(-0.88, 0, -0.28), mid: [number, number, number] = [-8.6, 0.7, 0.5], far = (n: (typeof team)[number], t: number) => pace(t, n.from + 1.1, n.to, 0.06) * n.line.long, R0 = 0.31, radius = (k: number) => Math.sqrt(lerp(R0 ** 2, 0.1 ** 2, k))
    const firsts = team.map((n) => { n.line.at(0, p); return name.put(p.x, p.y) }), hutDoor = out(-1.36, 0, 0.5), FACE = (YAW * Math.PI) / 180 - 2.05
    const saw = (i: number): Cue => [CHOP + i * 0.3, () => { sound.note(62 + i, { voice: 'wood', dur: 0.09, vol: 0.28 }); sparks.burst(out(TREE.x, 0.14, TREE.z), { n: 7, colors: ['#ecd2a2', '#d9b07a'], up: 1.1, speed: 0.7, size: 0.026 }) }], WORK = '60:.5 64:.5 67:.5 72:.5 71:.5 67:.5 69:1 65:.5 69:.5 72:.5 77:.5 76:.5 72:.5 74:1 67:.5 71:.5 74:.5 79:.5 77:.5 74:.5 76:1 72:.5 76:.5 74:.5 71:.5 72:1.5'
    return {
      seconds: END,
      cues: [
        [HELP - 0.1, () => sound.glide(700, 420, { dur: 0.25, type: 'triangle', vol: 0.05 })], [HELP + 0.25, () => sound.tune('67:.5 63:1', { bpm: 170, voice: 'brass', vol: 0.05 })], ...[0, 1, 2, 3].map(saw), [FALL, () => { sound.glide(260, 90, { dur: 0.7, type: 'sawtooth', vol: 0.05 }) }], [FALL + 0.62, () => { sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.4 }); sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.2 }); sparks.burst(out(0.2, 0.08, -0.2), { n: 26, colors: ['#8c9b70', '#326a4e'], up: 1, speed: 1.2, size: 0.03 }) }],
        [EAT, () => { sound.glide(60, 180, { dur: 0.9, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 1200, to: 3800, dur: 0.9, vol: 0.13 }) }], ...beat(OUT, 0.24, 7, (i) => { sound.note(48 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.17 }); sound.hiss({ from: 500, to: 900, dur: 0.1, vol: 0.08 }) }), [OUT + 0.1, () => sound.glide(520, 540, { dur: 0.5, type: 'square', vol: 0.03 })],
        [GO + 0.7, () => sound.tune(WORK, { bpm: 226, voice: 'glass', vol: 0.075 })], ...beat(GO + 0.7, 0.265, 23, (i) => { sound.note([36, 48, 43, 48, 41, 48, 43, 50][i % 8], { voice: 'wood', dur: 0.13, vol: 0.15 }); if (i % 2) sound.hiss({ from: 2600, to: 3800, dur: 0.12, vol: 0.035 }) }), ...beat(GO + 1, 0.9, 6, () => sound.hiss({ from: 700, to: 1100, dur: 0.9, vol: 0.05 })),
        ...[0, 1].map((i): Cue => [WRITTEN + 0.1 + i * 0.2, () => { sound.hiss({ from: 4200, to: 2400, dur: 0.1, vol: 0.14 }); sound.note(79 + i * 5, { voice: 'glass', dur: 0.5, vol: 0.09 }) }]), chord(sound, WRITTEN + 0.35, [48, 55, 60, 64, 67], { dur: 1 }),
        ...beat(WALK + 0.2, 0.2, 8, (i) => sound.note(i % 2 ? 50 : 53, { voice: 'wood', dur: 0.05, vol: 0.09 })), [KNOCK, () => sound.tune('60:.5 60:.5 60:.5', { bpm: 230, voice: 'wood', vol: 0.25 })], [GIVE - 0.2, () => sound.glide(420, 640, { dur: 0.3, type: 'triangle', vol: 0.05 })], [GIVE + 0.4, () => sound.hiss({ from: 3000, to: 1800, dur: 0.12, vol: 0.12 })], [SIGH - 0.25, () => sound.note(45, { voice: 'wood', dur: 0.12, vol: 0.25 })],
        [SIGH + 0.1, () => { sound.glide(520, 260, { dur: 0.8, type: 'triangle', vol: 0.07 }); sound.hiss({ from: 900, to: 400, dur: 0.8, vol: 0.06 }) }], [SIGH + 0.9, () => { perform('stone'); sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 210, voice: 'brass', vol: 0.065 }) }], chord(sound, SIGH + 0.9, [48, 55, 60, 64, 67], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: 8, pitch: 14, near: 0.05, target: aim(-1.6, 0.38, 0.2) }, { at: 1.3, turn: 6, pitch: 15, near: 0.05, target: aim(-1.5, 0.38, 0.1) }, { at: 2.3, turn: 2, pitch: 18, near: 0.085, target: aim(-0.5, 0.45, 0) }, { at: 4.1, turn: 0, pitch: 20, near: 0.1, target: aim(0.4, 0.45, 0) }, { at: GO + 0.4, turn: -2, pitch: 26, near: 0.14, target: aim(0.6, 0.4, -0.6) }, { at: 8, turn: 0, pitch: 46, near: 0.35, target: mid }, { at: WRITTEN + 0.6, turn: 0, pitch: 50, near: 0.35, target: mid },
        { at: KNOCK - 0.4, turn: 8, pitch: 15, near: 0.056, target: aim(-1.55, 0.4, 0.3) }, { at: SIGH + 0.5, turn: 6, pitch: 15, near: 0.054, target: aim(-1.55, 0.4, 0.3) }, { at: SIGH + 1.9, turn: 0, pitch: 47, near: 0.35, target: mid }, { at: END, turn: 0, pitch: 46, near: 0.355, target: mid },
      ],
      light: (t) => ({ night: 0.52 * hold(t, 0, 0.8, END - 0.35, END), sky: ['#34508c', '#c79bb4'], sun: '#b9c4ff', much: 0.85 * hold(t, 0, 0.8, END - 0.9, END) }),
      play(t) {
        // ---------- the small room ----------
        const open = hold(t, HELP - 0.2, HELP + 0.1, 5, 5.6) * (1 - 0.55 * hold(t, 2, 2.3, 9, 9.1)) + hold(t, KNOCK + 0.45, KNOCK + 0.7, SIGH - 0.4, SIGH - 0.24), reach = hold(t, HELP + 0.05, HELP + 0.4, 2.3, 2.7) + hold(t, KNOCK + 0.55, KNOCK + 0.85, GIVE + 0.35, SIGH - 0.45), want = t > 8
        door.rotation.y = -1.9 * open; arm.visible = reach > 0.02; arm.position.z = -0.12 + 0.24 * reach; arm.rotation.set(want ? -0.15 : -0.35, 0.25 + (want ? 0 : 0.35 * Math.sin(t * 13) * hold(t, HELP + 0.4, HELP + 0.5, 2.1, 2.3)), 0); empty.visible = !want; hut.position.y = 0.02 * hop(t, SIGH + 0.1, SIGH + 0.5); hut.rotation.z = 0.03 * boing(t, SIGH - 0.24, 24, 6)

        // ---------- from the forest into the mill ----------
        const chop = t > CHOP - 0.25 && t < CHOP + 1 ? ((t - CHOP + 0.3) % 0.3) / 0.3 : 0, fell = part(t, FALL - 0.05, FALL + 0.6) ** 2, slide = part(t, EAT, EAT + 1); jack.g.position.set(TREE.x - 0.06, 0, TREE.z + 0.33); jack.g.rotation.y = lerp(Math.PI - 0.15, 0.4, ramp(t, FALL + 0.2, FALL + 0.6)); const swing = hold(t, CHOP - 0.3, CHOP - 0.05, CHOP + 0.95, CHOP + 1.2) * Math.cos(chop * Math.PI * 2); jack.arms.forEach((a, i) => { a.rotation.x = t < FALL ? -1.25 + 0.55 * -swing : lerp(-1.25, i ? -0.2 : -2.4 * hold(t, FALL + 0.5, FALL + 0.8, 5, 5.4), ramp(t, FALL, FALL + 0.4)); a.rotation.y = i ? 0 : -0.5 * (t < FALL ? 1 : 0) })
        spruce.visible = slide < 1; spruce.position.set(TREE.x + 1.15 * slide, 0.09 + 0.05 * fell + 0.03 * boing(t, FALL + 0.6, 26, 6), lerp(TREE.z, -0.3, fell)); spruce.rotation.z = -Math.PI / 2 * fell; spruce.rotation.x = 0.02 * Math.sin(t * 60) * hold(slide, 0, 0.05, 0.95, 1); crown.scale.set(1 - 0.45 * slide, 1, 1 - 0.45 * slide); spruce.scale.y = 1 - 0.75 * part(slide, 0.35, 1)
        wheel.forEach((o, i) => (o.rotation.z = (i ? -1 : 1) * 14 * Math.max(0, Math.min(t, 5.6) - EAT))); const busy = hold(t, EAT, EAT + 0.3, WRITTEN - 1, WRITTEN); mill.scale.set(1 - 0.03 * busy * Math.sin(t * 22), 1 + 0.045 * busy * Math.sin(t * 22), 1)
        for (const { q: o, c, k } of puffs) { const u = (t * 0.55 + k) % 1; o.position.set(c.x + 0.5 * u, c.y + 0.95 * u, c.z - 0.1 * u); o.scale.setScalar(Math.max(0.01, (0.35 + 1.5 * u) * (1 - part(u, 0.75, 1)) * (0.16 + 0.84 * busy))) }

        // ---------- out it comes ----------
        for (const n of team) {
          const { f, line, roll, sheet, dash, ats, i } = n, d = far(n, t), born = OUT + i * 0.24, k = part(t, born, n.from + 1.1), done = t > n.to, frac = d / line.long, r = radius(frac), torn = !line.down(d) && d > 0 && !done
          sheet.shown(t > n.from + 1.1 ? d : -1); dash.geometry.setDrawRange(0, ats.filter((a) => a < d - 0.1).length * 6)
          line.at(d, p); line.way(Math.min(line.long, Math.max(0, d)), 0.12, w); const lift = p.z; name.put(p.x, p.y, 0.012 + lift * 0.6, q); const v = name.put(p.x + w.x, p.y + w.y).sub(name.put(p.x, p.y)).setY(0).normalize()
          if (k < 1) { const s = out(1.17, 0, 0.1), e = firsts[i], m = out(0.9 - i * 0.28, 0, -0.95), u = k; q.set((1 - u) ** 2 * s.x + 2 * u * (1 - u) * m.x + u * u * e.x, 0, (1 - u) ** 2 * s.z + 2 * u * (1 - u) * m.z + u * u * e.z); const x2 = 2 * (1 - u) * (m.x - s.x) + 2 * u * (e.x - m.x), z2 = 2 * (1 - u) * (m.z - s.z) + 2 * u * (e.z - m.z), go = V(x2, 0, z2).normalize(); v.lerp(go, 1 - ramp(k, 0.8, 1)).normalize(); const local = yard.into(q); q.y = lerp(FLAT, smooth(q.x, q.z), ramp(Math.max(Math.abs(local.x) - 2.4, Math.abs(local.z) - 0.75), 0, 0.3)) + 0.012 + 0.1 * hop((k * 3) % 1, 0, 1) * (1 - k) }
          const grown = pop(part(t, born, born + 0.25)); roll.o.visible = k > 0 && !(done && n === lastOne && t > WALK); roll.o.position.copy(q); roll.o.position.y += r * grown; roll.o.rotation.set(0, Math.atan2(-v.z, v.x), 0); roll.turn.rotation.set(Math.PI / 2, 0, 0); roll.turn.rotation.z = 0; roll.turn.rotation.order = 'ZXY'; roll.turn.rotation.z = -(k < 1 ? k * 9 : 9 + (d * size) / Math.max(0.12, r * 1.3)); roll.turn.scale.set(r * grown, grown, r * grown)
          // Behind it, with both hands on it.
          const step = done ? 0 : 1, behind = r * 0.75 + 0.2; f.g.visible = t > born + 0.1; const fp = q.clone().addScaledVector(v, -behind); const local = yard.into(fp); fp.y = (Math.abs(local.x) < 2.6 && Math.abs(local.z) < 0.9 ? FLAT : smooth(fp.x, fp.z)) + 0.02 + 0.035 * Math.abs(Math.sin(t * 13 + i)) * step + (torn ? lift * 0.5 : 0); f.g.position.copy(fp); f.g.rotation.set(0.14 * step, Math.atan2(v.x, v.z), 0, 'YXZ')
          const cheer = hold(t, n.to + 0.1, n.to + 0.4, WALK, WALK + 0.3) + (n === lastOne ? 0 : hold(t, SIGH + 0.7, SIGH + 1, END - 0.4, END)); f.arms.forEach((a, s) => (a.rotation.x = lerp(done ? -0.2 : -1.35 + 0.15 * Math.sin(t * 13 + s * 3), -2.7 + 0.3 * Math.sin(t * 12 + s), cheer))); if (done) { f.g.rotation.y = lerp(Math.atan2(v.x, v.z), 0.25, ramp(t, n.to, n.to + 0.4)); f.g.position.y += 0.05 * Math.abs(Math.sin(t * 9 + i)) * cheer }
          if (n === lastOne) {
            const go = part(t, WALK, KNOCK - 0.1), back = ramp(t, GIVE + 0.5, GIVE + 0.9), from = fp.clone(), via = DOOR.clone(); small.visible = t > WALK - 0.3 && t < SIGH - 0.3
            if (go > 0) { const u = go, a = from.clone().lerp(via, u), b = via.clone().lerp(hutDoor, u); a.lerp(b, u); const l = yard.into(a); a.y = lerp(FLAT, smooth(a.x, a.z), ramp(Math.max(Math.abs(l.x) - 2.4, Math.abs(l.z) - 0.75), 0, 0.3)) + 0.035 * Math.abs(Math.sin(t * 14)) * (go < 1 ? 1 : 0); const dir = b.clone().sub(a); f.g.position.copy(a); f.g.rotation.set(0, go < 1 && dir.length() > 0.02 ? Math.atan2(dir.x, dir.z) : FACE, 0); if (go > 0.92) f.g.rotation.y = lerp(f.g.rotation.y, FACE, ramp(go, 0.92, 1)); if (back > 0) f.g.rotation.y = lerp(FACE, (YAW * Math.PI) / 180 + 0.2, back) }
            const knock = hold(t, KNOCK - 0.12, KNOCK - 0.03, KNOCK + 0.4, KNOCK + 0.5), give = hold(t, KNOCK + 0.7, GIVE, GIVE + 0.3, GIVE + 0.6), carry = go > 0 && t < GIVE + 0.3 ? 1 : 0, salute = hold(t, SIGH + 0.1, SIGH + 0.4, END - 0.4, END); if (go > 0) { f.arms[1].rotation.x = -1.0 * carry - 0.45 * give; f.arms[0].rotation.x = -1.55 * knock + 0.2 * Math.sin(t * 24) * knock - 2.6 * salute }
            f.g.updateMatrix(); const palm = V(0.12, 0.33 + 0.08 * give, 0.24).applyMatrix4(f.g.matrix); root.updateMatrixWorld(); if (t < GIVE + 0.25) small.position.copy(palm); else { hut.updateMatrix(); const tip2 = V(0.03, 0.02, 0.3).applyMatrix4(arm.matrix.compose(arm.position, arm.quaternion, arm.scale)).applyMatrix4(hut.matrix); small.position.copy(palm).lerp(out(tip2.x, tip2.y, tip2.z), ramp(t, GIVE + 0.25, GIVE + 0.4)) } small.rotation.set(0, (YAW * Math.PI) / 180, 0)
          }
        }
        squares.forEach(({ o, home: h }, i) => { const from = name.put(dip[i].x + 0.3, dip[i].y - 0.5, 0.5), k = part(t, WRITTEN - 0.75 + i * 0.2, WRITTEN + 0.1 + i * 0.2); o.visible = k > 0; o.position.lerpVectors(from, h, k); o.position.y += 0.7 * hop(k, 0, 1); o.rotation.set(0.7 * Math.sin(k * 9) * (1 - k), (YAW * Math.PI) / 180 + (1 - k) * 2, 0.6 * Math.cos(k * 8) * (1 - k)) })
      },
    }
  },
})
