import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { band, beat, chord, crowd, mould, pace, pen } from '@/engine/stagecraft'
import { show } from '../../shared'
import { combine } from '../models'
import { ground } from '../ground'
import { V, filled, hush, letters, patch, person, site } from '../stage'

export const title = 'The last field before the thunder'

export default defineFinale({
  text: 'Östergötland has a song of its own, about how splendid it looks in summer. It counts a good hundred white church towers standing guard on the plain. In fine weather you can check, for there is not much in the way.',
  source: 'https://sv.wikipedia.org/wiki/S%C3%A5_grant_st%C3%A5r_%C3%96stergyllen',

  // Thunder is coming over the plain, and one field is left. Four combines take it, and write while they are at it. Then there is coffee, and then there is rain, and one umbrella.
  show(stage) {
    const { kit, root, sound } = stage; hush(stage)
    const GO = 2.1, CUT = 10.6, FIKA = 13, DROP = 13.7, RAIN = 14.5, END = 18.8, at = site(stage, { at: [-11.75, 11.2], wide: 10.8, yaw: -49, level: filled }), put = (x: number, y: number, z: number) => at.put(x, y, z), S = at.size, land = ground(), /** On the field, or beside it. */ stand = (u: number, v: number, o: T.Vector3) => { at.on(u, v, 0.06, o); return v < 1.46 ? o : o.setY(land.floor(o.x, o.z) + 0.02) }, WIDE = 12.6, DEEP = 2.9

    // ---------- the field ----------
    patch(root, at, new T.MeshStandardMaterial({ color: '#c98f2c', roughness: 1 }), WIDE, DEEP, 0.06)
    const pale = new T.MeshStandardMaterial({ color: '#fff1c4', roughness: 1, emissive: '#fff1c4', emissiveIntensity: 0.12, side: T.DoubleSide }), HALF = 0.105
    const teams = [0, 1, 2, 3].map((i) => { const strokes = letters(at.strokes, i * 3, i * 3 + 2), line = pen(strokes, 0.02), pts = Array.from({ length: Math.ceil(line.long / 0.03) }, (_, k) => { const d = k * 0.03; return { d, p: line.at(d), down: line.down(d) } }).filter((q) => q.down); return { i, line, pts, stubble: band(root, strokes, line.starts, pale, { half: HALF, z: 0.075, put }) } })
    const straws: { p: T.Vector3; size: number; turn: number; d: number; team: number; i: number }[] = []; for (let i = 0; i < 6200; i++) { const u = (dice(i, 1) - 0.5) * WIDE, v = (dice(i, 2) - 0.5) * DEEP; if ((u / WIDE) ** 2 + (v / DEEP) ** 2 > 0.235) continue; const p = at.on(u, v, 0.055), x = u / S, y = -v / S; if (Math.hypot(p.x, p.z) > 18.1) continue; let d = -1, team = 0, best = HALF + 0.012; for (const t of teams) for (const q of t.pts) { const r = Math.hypot(q.p.x - x, q.p.y - y); if (r < best) { best = r; d = q.d; team = t.i } } straws.push({ p, size: 0.8 + 0.45 * dice(i, 3), turn: dice(i, 4) * 6, d, team, i }) }
    const wheat = crowd(root, mould((g) => { for (let k = 0; k < 4; k++) { const a = k * 1.7, x = Math.cos(a) * 0.022, z = Math.sin(a) * 0.022, s = kit.mesh(g, new T.ConeGeometry(0.02, 0.15, 4), '#ffffff', x, 0.075, z); s.rotation.set(z * 5, 0, -x * 5) } }), straws.length); straws.forEach((s, i) => wheat.tint(i, ['#e8a92c', '#f2bd3c', '#dc9a22', '#f6c94e'][s.i % 4]))

    // ---------- the combines and who drives them ----------
    const RED = ['#d9402f', '#4f9a45', '#d9402f', '#3f78b5'], machines = RED.map((c) => { const m = combine(kit, root, c); m.g.scale.setScalar(0.95); return m }), drivers = ['#4f7a5a', '#c8553c', '#3f6f9f', '#e2a93a'].map((c, i) => person(kit, root, c, { hat: i % 2 ? '#d9402f' : '#4f9a45', hair: ['#e2c069', '#6d4630', '#d9d6cf', '#8a5a34'][i], trousers: '#3a4a66' }, 0.62)), chaff = crowd(root, mould((g) => kit.box(g, '#ffe9a8', 0.03, 0.008, 0.01)), 64)

    // ---------- coffee, with seven kinds of something ----------
    const TU = 0.4, TV = 1.68, table = kit.live(root); stand(TU, TV, table.position); table.rotation.y = at.rad; const top = 0.27; kit.box(table, '#c99a63', 0.7, 0.025, 0.34, 0, top - 0.025, 0); for (const a of [-1, 1]) { kit.rod(table, '#a87a4c', [a * 0.27, -0.06, -0.14], [a * 0.27, top - 0.02, 0.14], 0.013); kit.rod(table, '#a87a4c', [a * 0.27, -0.06, 0.14], [a * 0.27, top - 0.02, -0.14], 0.013) } kit.box(table, '#ffffff', 0.5, 0.006, 0.35, 0, top, 0); for (const x of [-0.2, 0, 0.2]) kit.box(table, '#d9402f', 0.03, 0.008, 0.352, x, top, 0)
    kit.disk(table, '#e8eef2', 0.09, 0.012, 0.08, top + 0.006, 0, 0.095, 16); for (let i = 0; i < 7; i++) { const a = i * 1.05, b = kit.ring(table, '#c07a34', 0.018, 0.013, 0.08 + (i < 6 ? Math.cos(a) * 0.055 : 0), top + (i < 6 ? 0.03 : 0.052), i < 6 ? Math.sin(a) * 0.055 : 0); b.rotation.x = Math.PI / 2; kit.ball(table, '#fff6e6', 0.007, 0.08 + (i < 6 ? Math.cos(a) * 0.055 : 0), top + (i < 6 ? 0.044 : 0.066), i < 6 ? Math.sin(a) * 0.055 : 0) }
    const pot = kit.live(table, -0.14, top + 0.008, 0.02); kit.lathe(pot, '#c8402f', [[0, 0], [0.05, 0], [0.052, 0.05], [0.032, 0.1], [0, 0.11]], 0, 0, 0, 12); kit.rod(pot, '#c8402f', [0.045, 0.05, 0], [0.085, 0.095, 0], 0.01); kit.ball(pot, '#23232b', 0.011, 0, 0.115, 0); kit.ring(pot, '#23232b', 0.026, 0.007, -0.055, 0.055, 0)
    const cup = kit.live(table, -0.03, top + 0.008, 0.12); kit.lathe(cup, '#ffffff', [[0, 0], [0.024, 0], [0.036, 0.045], [0.031, 0.045]], 0, 0, 0, 14); kit.disk(cup, '#4a2c1c', 0.031, 0.003, 0, 0.034, 0, 0.031, 14); kit.disk(cup, '#ffffff', 0.052, 0.006, 0, -0.003, 0, 0.055, 14); const splash = kit.live(cup, 0, 0.045, 0); for (let i = 0; i < 6; i++) kit.ball(splash, '#6b4028', 0.008, Math.cos(i) * 0.022, 0.012 * (i % 3), Math.sin(i) * 0.022); kit.ball(splash, '#6b4028', 0.01, 0, 0.045, 0, 0.02)
    const baker = person(kit, root, '#5f86b5', { skirt: '#33415e', scarf: '#d9402f', hair: '#e2c069' }, 0.66), bead = kit.live(root); kit.ball(bead, kit.lit('#bfe6fa'), 0.017, 0, 0, 0, 0.026)
    // Yellow and blue would be too much. It is red, and big enough for the buns.
    const brolly = kit.live(root), dome = kit.live(brolly, -0.04, 0.84, 0.13); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU, R = 0.52, g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0.17, 0, Math.cos(b) * R * 0.6, 0.12, Math.sin(b) * R * 0.6, Math.cos(a) * R * 0.6, 0.12, Math.sin(a) * R * 0.6, Math.cos(a) * R * 0.6, 0.12, Math.sin(a) * R * 0.6, Math.cos(b) * R * 0.6, 0.12, Math.sin(b) * R * 0.6, Math.cos(a) * R, 0, Math.sin(a) * R, Math.cos(b) * R * 0.6, 0.12, Math.sin(b) * R * 0.6, Math.cos(b) * R, 0, Math.sin(b) * R, Math.cos(a) * R, 0, Math.sin(a) * R], 3)); g.computeVertexNormals(); kit.mesh(dome, g, new T.MeshStandardMaterial({ color: i % 2 ? '#ffffff' : '#e0342c', roughness: 0.7, side: T.DoubleSide })) } kit.rod(brolly, '#4a4650', [0, 0, 0], [-0.04, 1.02, 0.13], 0.011)

    // ---------- the weather ----------
    const storm = kit.live(root); storm.rotation.y = at.rad; for (const [x, y, z, r] of [[0, 0, 0, 1.3], [1.6, -0.1, 0.1, 1.1], [-1.6, -0.05, 0, 1.15], [3.2, -0.1, -0.2, 1.0], [-3.2, -0.15, 0.1, 1.05], [4.7, -0.2, 0, 0.8], [-4.7, -0.2, 0, 0.8], [0.7, 0.95, -0.2, 1.1], [-1.1, 0.85, 0, 1.0], [2.4, 0.7, 0, 0.9], [-2.7, 0.65, -0.1, 0.9]]) kit.ball(storm, y > 0.5 ? '#6d7189' : '#4b4f66', r, x, y, z, r * 0.62, r * 0.75)
    const bolts = [-3, 1.2, 3.6].map((x) => { const b = kit.live(storm, x, -4.1, 0); kit.cut(b, kit.lit('#fff3a8'), [[0.3, 3.8], [-0.3, 2.7], [-0.02, 2.75], [-0.5, 1.5], [-0.12, 1.65], [-0.45, 0.2], [0.18, 2.0], [-0.12, 1.92], [0.36, 3.0], [0.06, 2.95], [0.6, 3.8]], 0.03); return b }), FLASH = [1.1, 4.6, 7.4, 9.9, 15.6]
    const wetMat = new T.MeshBasicMaterial({ color: '#cfe4f4', transparent: true, opacity: 0.6, depthWrite: false }), rain = crowd(root, mould((g) => kit.box(g, '#ffffff', 0.007, 0.22, 0.007)), 520, wetMat)

    const p = V(), w = V(), e = new T.Euler(), q = new T.Quaternion(), a = V(), b = V(), mid = at.on(0, 0.1).toArray(), tea = table.position.clone(), SEATS = [[-0.62, 0.02], [-0.68, -0.4], [0.76, -0.4], [0.66, 0.0]], TUNE = '57:.5 60:.5 64:.5 69:.5 67:.5 64:.5 60:.5 62:.5 64:1 57:1 57:.5 60:.5 64:.5 69:.5 72:.5 71:.5 67:.5 64:.5 69:2'
    const thunder = (far: number): void => { sound.hiss({ from: 260, to: 60, dur: 1.5, vol: 0.34 - far }); sound.note(28, { voice: 'organ', dur: 1, vol: 0.12 - far * 0.3 }) }
    return {
      seconds: END,
      cues: [
        [0.35, () => sound.hiss({ from: 1300, to: 1700, dur: 0.6, vol: 0.05 })], ...FLASH.map((f, i): Cue => [f + 0.35 - i * 0.06, () => thunder(0.2 - i * 0.045)]), ...beat(1.6, 0.16, 4, (i) => sound.note(33 + i, { voice: 'organ', dur: 0.15, vol: 0.09 })),
        ...beat(GO, 0.21, 40, (i) => { sound.note(i % 2 ? 33 : 40, { voice: 'organ', dur: 0.12, vol: 0.05 }); sound.hiss({ from: 1500, to: 1100, dur: 0.16, vol: 0.045 }) }), [GO + 0.2, () => sound.tune(TUNE, { bpm: 142, voice: 'brass', vol: 0.055 })],
        [CUT, () => sound.glide(130, 60, { dur: 0.7, vol: 0.08, type: 'triangle' })], [CUT + 0.4, () => sound.tune('76:.5 72:.5 76:.5 79:1', { bpm: 210, voice: 'bell', vol: 0.08 })],
        [DROP, () => { sound.glide(900, 1700, { dur: 0.09, vol: 0.14 }); sound.note(84, { voice: 'glass', dur: 0.4, vol: 0.12 }) }], ...[0.3, 0.45, 0.56, 0.64, 0.7].map((d, i): Cue => [DROP + d, () => sound.glide(1000 + i * 90, 1700, { dur: 0.06, vol: 0.06 })]),
        [RAIN, () => sound.hiss({ from: 2600, to: 2200, dur: 4.2, vol: 0.13 })], [RAIN + 0.35, () => { sound.hiss({ from: 400, to: 1600, dur: 0.14, vol: 0.25 }); sound.note(45, { voice: 'wood', dur: 0.1, vol: 0.25 }) }], [RAIN + 0.9, () => sound.tune('69:.5 73:.5 76:.5 81:2', { bpm: 190, voice: 'brass', vol: 0.07 })], chord(sound, RAIN + 1.7, [45, 57, 61, 64, 69], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: at.turn - 8, pitch: 15, near: 0.055, target: tea.clone().setY(tea.y + 0.36).toArray() }, { at: 1.8, turn: at.turn - 4, pitch: 17, near: 0.06, target: tea.clone().setY(tea.y + 0.36).toArray() }, { at: 3.6, turn: at.turn - 4, pitch: 28, near: 0.17, target: at.on(-3, 0.2, 0.2).toArray() }, { at: 6.6, turn: at.turn, pitch: 42, near: 0.34, target: mid }, { at: CUT + 0.6, turn: at.turn, pitch: 48, near: 0.34, target: mid },
        { at: FIKA + 0.1, turn: at.turn + 4, pitch: 20, near: 0.046, target: tea.clone().setY(tea.y + 0.34).toArray() }, { at: DROP + 0.4, turn: at.turn + 4, pitch: 21, near: 0.042, target: tea.clone().setY(tea.y + 0.36).toArray() }, { at: RAIN + 1.4, turn: at.turn + 2, pitch: 20, near: 0.068, target: tea.clone().setY(tea.y + 0.52).toArray() }, { at: 17.4, turn: at.turn, pitch: 45, near: 0.34, target: mid }, { at: END, turn: at.turn, pitch: 45, near: 0.35, target: mid },
      ],
      light: (t) => { const bang = FLASH.some((f) => (t > f && t < f + 0.09) || (t > f + 0.18 && t < f + 0.3)) ? 1 : 0, dark = hold(t, 1, 14, END - 0.8, END); return { night: bang ? 0 : 0.46 * dark, sky: bang ? ['#aeb6d6', '#fff6d8'] : ['#4a5578', '#f0b45c'], sun: '#ffc766', much: 0.9 * hold(t, 0, 1, END - 0.8, END) } },
      play(t) {
        const ds = teams.map(({ i, line, stubble }) => {
          const { g, reel } = machines[i], run = pace(t, GO + 0.12 * i, CUT - 0.25 * ((i * 3) % 4), 0.07), d = run * line.long; stubble.shown(run > 0 ? d : -1); line.at(d, p); line.way(d, 0.14, w)
          if (run >= 1) { p.x += w.x * 0.2; p.y += w.y * 0.2 } at.put(p.x - w.x * 0.1, p.y - w.y * 0.1, 0.075, g.position); g.position.y += 0.004 * Math.sin(t * 40 + i) * (t > 1.6 && run < 1 ? 1 : 0); g.rotation.y = at.along(w.x, w.y); reel.rotation.z = -t * 9 * (run > 0 && run < 1 ? 1 : 0)
          for (let k = 0; k < 16; k++) { const u = (t * 1.3 + k / 16) % 1, n = i * 16 + k, live = run > 0.01 && run < 1; at.put(p.x - w.x * (0.28 + 0.3 * u) + (dice(n, 1) - 0.5) * 0.2 * u, p.y - w.y * (0.28 + 0.3 * u) + (dice(n, 2) - 0.5) * 0.2 * u, 0, a); a.y += 0.13 + 0.16 * hop(u, 0, 1) - 0.1 * u; chaff.put(n, a, q.setFromEuler(e.set(u * 9, n, u * 5)), live ? 1 - u * 0.5 : 0) }
          return run > 0 ? d : -1
        }); chaff.send()
        const gust = ramp(t, 6, 13); straws.forEach(({ p: s, size, turn, d, team }, i) => { const cut = d >= 0 ? part(ds[team] - d, -0.06, 0.02) : 0; wheat.put(i, s, q.setFromEuler(e.set((0.05 + 0.12 * gust) * Math.sin(t * 2.6 - s.x * 1.5 + s.z), turn, 0.08 * gust)), cut > 0.98 ? 0 : V(size, size * (1 - 0.8 * cut), size)) }); wheat.send()
        // The drivers climb down where the machines stopped, and run.
        const cheer = hold(t, RAIN + 0.9, RAIN + 1.2, END - 0.4, END)
        drivers.forEach(({ g, arms: [l, r] }, i) => { const k = part(t, CUT + 0.1 + 0.05 * i, FIKA - 0.15 + 0.08 * i), [u, v] = SEATS[i]; a.copy(machines[i].g.position); stand(TU + u, TV + v, b); p.lerpVectors(a, b, k); p.y = lerp(at.floor(p.x, p.z) + 0.06, b.y, ramp(k, 0.75, 1)) + 0.045 * (k > 0 && k < 1 ? Math.abs(Math.sin(t * 14 + i)) : 0) + 0.05 * cheer * Math.abs(Math.sin(t * 8 + i)); g.position.copy(p); show(g, pop(part(t, CUT - 0.1 + 0.05 * i, CUT + 0.15 + 0.05 * i)), 0.62); g.rotation.set(-0.3 * hold(t, DROP + 0.25, DROP + 0.45, RAIN + 0.3, RAIN + 0.6), k < 1 ? Math.atan2(b.x - a.x, b.z - a.z) : at.rad + Math.atan2(-u, -v + 0.25), 0); const go = k > 0 && k < 1 ? 1 : 0; l.rotation.x = -0.3 - 0.9 * go * Math.sin(t * 14) - 2.3 * cheer * (i % 2); r.rotation.x = -0.9 + 0.9 * go * Math.sin(t * 14) - 1.6 * cheer * ((i + 1) % 2) })
        // She has seen it coming all day.
        const open = part(t, RAIN + 0.3, RAIN + 0.55), wave = hold(t, 1.2, 1.4, 2.3, 2.6) + hold(t, CUT + 0.3, CUT + 0.5, FIKA - 0.6, FIKA - 0.3), pour = hold(t, 0.2, 0.4, 0.9, 1.1); stand(TU - 0.04, TV - 0.34, p); baker.g.position.copy(p); baker.g.rotation.set(-0.3 * hold(t, DROP + 0.25, DROP + 0.45, RAIN, RAIN + 0.2), at.rad + (Math.PI * 0.9) * hold(t, 1.1, 1.4, CUT + 0.6, CUT + 1.4), 0); baker.arms[1].rotation.set(-0.5 - 1.1 * pour - 1.3 * ramp(t, RAIN + 0.1, RAIN + 0.3), 0, 0); baker.arms[0].rotation.set(-0.5 - 2.1 * wave * (0.8 + 0.2 * Math.sin(t * 14)), 0, 0)
        pot.position.y = top + 0.008 + 0.09 * pour; pot.rotation.z = -0.7 * pour; pot.position.x = -0.14 + 0.02 * pour; pot.position.z = 0.02 + 0.1 * pour
        const fall = part(t, DROP - 0.55, DROP); at.on(TU - 0.03, TV + 0.12, 0, bead.position); bead.position.y = table.position.y + top + 0.05 + 0.9 * (1 - fall * fall); bead.visible = fall > 0 && fall < 1; show(splash, hop(t, DROP, DROP + 0.4) > 0 ? 1 : 0); splash.position.y = 0.045 + 0.1 * hop(t, DROP, DROP + 0.4)
        brolly.visible = t > RAIN + 0.1; at.on(TU + 0.16, TV - 0.24, 0, brolly.position); brolly.position.y = table.position.y + 0.03 + 0.1 * (1 - ramp(t, RAIN + 0.1, RAIN + 0.3)); brolly.rotation.y = at.rad; const o = Math.max(0.08, pop(open)); dome.scale.set(o, lerp(1.7, 1, part(o, 0, 1)), o); dome.position.y = 0.84
        at.on(0, lerp(-13, -3.6, part(t, 0, 10)), 0, storm.position); storm.position.y = lerp(4.4, 2.9, part(t, 0, 10)); storm.scale.setScalar(0.66); bolts.forEach((o, i) => { const f = FLASH.findIndex((g) => (t > g && t < g + 0.12) || (t > g + 0.2 && t < g + 0.42)); o.visible = f >= 0 && f % 3 === i })
        const wet = hold(t, RAIN - 0.1, RAIN + 0.5, END - 0.6, END); for (let i = 0; i < 520; i++) { const u = (t * 2.2 + dice(i, 1)) % 1, close = i < 130, x = close ? TU + (dice(i, 2) - 0.5) * 2.6 : (dice(i, 2) - 0.5) * 13, z = close ? TV + (dice(i, 3) - 0.5) * 1.7 : lerp(-4.2, 1.9, dice(i, 3)); at.on(x, z, 0, p); const roof = Math.hypot(x - TU, z - TV) < 0.5 ? 0.92 : 0; p.y += roof + (close ? 1.7 : 3.6) * (1 - u); rain.put(i, p, q.identity(), dice(i, 5) < wet && Math.hypot(p.x, p.z) < 18.4 ? 1 : 0) } rain.send()
      },
    }
  },
})
