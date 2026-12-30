import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { NAME, clear, shelf } from '../stage'

export const title = 'Has anybody seen my other ski?'
/** Seen from the west, with Jotunheimen behind it. Along the name is north to south, and the ice slopes down towards the audience. */
const YAW = -90, FIELD: [number, number] = [-19.9, -1.3]

export default defineFinale({
  text: 'In 2014 archaeologists found a ski in melting ice on the mountain Digervarden. It was 1,300 years old, and alone. They kept an eye on the ice for seven years. In 2021 the other one came out, five metres away.',
  source: 'https://www.livescience.com/iron-age-ski-discovered-norway',

  // Three archaeologists melt lost things out of the ice with hairdryers, and find everything except the other ski. The last lump of ice has somebody in it who knows where it is: on his foot.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; clear(stage)
    const FOUND = 1.3, GO = 2.7, DONE = 11.2, ALL = 12.3, AWAKE = 14.4, TAKE = 16, AWAY = 16.9, END = 19.5
    const level = (x: number) => 2.7 + (x + 19.6) * 0.2, patch = shelf(root, ['#eef6fb', '#e3eff7', '#d8e8f3'], level, { at: FIELD, wide: 16.6, deep: 5.2, bank: 1.1, yaw: YAW }), up = V(-0.2, 1, 0).normalize()
    const name = onLand(stage, NAME, level, { at: [FIELD[0] + 0.45, FIELD[1] - 0.35], wide: 13, yaw: YAW }), S = name.strokes, put = (z: number) => (x: number, y: number, h: number) => name.put(x, y, h + z)
    // Each of them does three letters: the bare ground, with a wet edge, and what lies on it.
    const TEAMS = [[0, 2], [3, 5], [6, 8]].map(([a, b]) => { const mine = S.filter((s) => s.letter >= a && s.letter <= b), line = pen(mine, 0.05); return { mine, line, wet: band(root, mine, line.starts, new T.MeshStandardMaterial({ color: '#8fc3de', roughness: 0.25, side: T.DoubleSide }), { half: 0.135, z: 0.008, put: put(0) }), bare: band(root, mine, line.starts, new T.MeshStandardMaterial({ color: '#4b4740', roughness: 1, side: T.DoubleSide }), { half: 0.108, z: 0.014, put: put(0) }), finds: mine.flatMap((s, i) => { const n = Math.max(2, Math.round(s.long / 0.21)); return dots([s], s.long / n).map((d, k) => ({ x: d.x, y: d.y, turn: d.turn, at: line.starts[i] + ((k + 0.5) / n) * s.long })) }) } })
    const long = Math.max(...TEAMS.map((o) => o.line.long))

    // ---------- what people lost on the way over the mountain ----------
    const wood = '#e3b878', things = [
      mould((g) => { kit.rod(g, wood, [-0.19, 0.03, 0], [0.19, 0.03, 0.01], 0.022); kit.ball(g, '#c89a5c', 0.03, 0.19, 0.03, 0.01) }), // a staff
      mould((g) => { kit.ball(g, '#e2604a', 0.085, -0.03, 0.035, 0, 0.035, 0.06); kit.ball(g, '#e2604a', 0.035, 0.01, 0.035, 0.075, 0.028, 0.04); kit.box(g, '#f4e3c0', 0.07, 0.06, 0.11, 0.075, 0.005, 0) }), // a mitten
      mould((g) => { kit.rod(g, wood, [-0.17, 0.03, 0], [0.14, 0.03, 0], 0.013); kit.cone(g, '#dfe6ea', 0.03, 0.08, 0.14, 0.03, 0, 4).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.box(g, '#f4f1e6', 0.08, 0.008, 0.035, -0.13, 0.028, s * 0.02) }), // an arrow
      mould((g) => { for (let i = 0; i < 9; i++) { const a = -2.3 + (i / 8) * 4.6; kit.ball(g, '#b9c2c9', 0.026, Math.cos(a) * 0.085, 0.022, Math.sin(a) * 0.075, 0.018) } }), // a horseshoe
      mould((g) => { kit.ball(g, '#c98a4e', 0.12, 0, 0.03, 0, 0.04, 0.055); kit.ball(g, '#c98a4e', 0.055, -0.065, 0.06, 0, 0.055, 0.045); kit.ball(g, '#5a3a24', 0.035, -0.065, 0.1, 0, 0.02, 0.03) }), // a shoe
      mould((g) => { kit.rod(g, wood, [-0.15, 0.03, 0], [0.05, 0.03, 0], 0.014); kit.ball(g, wood, 0.06, 0.1, 0.03, 0, 0.022, 0.042) }), // a spoon
    ], bag = TEAMS.flatMap((o) => o.finds.map((f) => ({ ...f, o }))), kinds = bag.map((_, i) => [0, 1, 0, 3, 0, 4, 2, 1, 0, 5][i % 10]), piles = things.map((g, k) => crowd(root, g, Math.max(1, kinds.filter((o) => o === k).length))); piles.forEach((o) => (o.mesh.castShadow = true))

    // ---------- the archaeologists ----------
    const COATS = ['#f08a2c', '#2f8fb0', '#d8455a'], dryers = COATS.map((c, i) => { const g = kit.live(root), body = doll(kit, g, c, { trousers: '#33384a', hat: undefined, hair: ['#6d4630', '#d9b36a', '#3a2f2a'][i] }); kit.ball(body, ['#f4f1ea', '#c8372d', '#f2c230'][i], 0.1, 0, 0.49, -0.01, 0.07); kit.ball(body, ['#f4f1ea', '#c8372d', '#f2c230'][i], 0.035, 0, 0.57, -0.01); const arm = limb(kit, body, c, 1), other = limb(kit, body, c, -1), tool = kit.live(arm, 0.02, -0.19, 0); kit.rod(tool, '#ff6fa8', [0, 0, -0.04], [0, -0.17, -0.04], 0.052); kit.rod(tool, '#c94a82', [0, -0.17, -0.04], [0, -0.22, -0.04], 0.04); kit.rod(tool, '#ff6fa8', [0, -0.03, -0.02], [0, -0.03, 0.1], 0.024); kit.box(body, '#4a5266', 0.15, 0.17, 0.09, 0, 0.17, -0.12); g.scale.setScalar(1.15); return { g, body, arm, other } })
    const steam = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.09)), 42)
    // One ski: broad, with a raised place for the foot and a bend in front.
    const plank = (g: T.Object3D) => { kit.box(g, '#d9a868', 0.09, 0.022, 0.78, 0, 0, 0); kit.box(g, '#d9a868', 0.09, 0.022, 0.16, 0, 0.026, 0.45).rotation.x = -0.4; kit.box(g, '#b98548', 0.085, 0.03, 0.17, 0, 0.02, -0.02); kit.ring(g, '#7a5230', 0.045, 0.011, 0, 0.055, 0.03).rotation.x = 0.3 }
    const ski = kit.live(root); plank(ski)
    const boss = kit.live(root), her = doll(kit, boss, '#4f8a5a', { trousers: '#33384a', hair: '#a5623a' }), holds = [-1, 1].map((s) => limb(kit, her, '#4f8a5a', s)); kit.ball(her, '#e9d9b0', 0.1, 0, 0.49, -0.01, 0.07); boss.scale.setScalar(1.2)
    const HERS = V(-21.1, 0, -7.6), MEET = V(-21.45, 0, 4.0), LUMP = V(-21.05, 0, 5.45); for (const o of [HERS, MEET, LUMP]) o.y = level(o.x)

    // ---------- and the owner ----------
    const lump = kit.live(root); lump.position.copy(LUMP); const clear2 = kit.glass('#a9dcf2', 0.62), ice = kit.live(lump); { const m = kit.lathe(ice, clear2, [[0, 0], [0.46, 0], [0.43, 0.36], [0.35, 0.78], [0.18, 1.0], [0, 1.03]], 0, -0.05, 0, 7); m.userData.keep = true } const white = kit.live(ice); kit.ball(white, '#f4fafd', 0.22, 0.02, 0.96, 0, 0.1); for (let i = 0; i < 6; i++) kit.ball(white, '#f4fafd', 0.17, Math.cos(i * 1.05) * 0.42, 0, Math.sin(i * 1.05) * 0.42, 0.09)
    const owner = kit.live(root), he = doll(kit, owner, '#8a4f34', { trousers: '#6b5a3a', hair: '#c9763a' }), mitts = [-1, 1].map((s) => { const a = limb(kit, he, '#8a4f34', s); kit.ball(a, '#5a7a9a', 0.045, s * 0.02, -0.19, 0); return a }); kit.lathe(he, '#8d7a62', [[0.115, 0], [0.13, 0.1], [0.09, 0.2], [0, 0.22]], 0, 0.15, -0.02, 9); kit.cone(he, '#c9763a', 0.075, 0.17, 0, 0.42, 0.055, 7).rotation.x = Math.PI - 0.2; kit.ball(he, '#c9763a', 0.07, 0, 0.395, 0.06, 0.035, 0.04); kit.lathe(he, '#7a6248', [[0.112, 0], [0.108, 0.05], [0.06, 0.13], [0, 0.17]], 0, 0.47, -0.01, 9); kit.ring(he, '#e9e2d2', 0.108, 0.022, 0, 0.48, -0.01).rotation.x = Math.PI / 2
    const frost = kit.live(he); for (let i = 0; i < 6; i++) kit.cone(frost, '#dff2fb', 0.016, 0.09, -0.075 + i * 0.03, 0.4 - 0.05 * (i % 2), 0.12, 5).rotation.x = Math.PI; kit.ball(frost, '#f4fafd', 0.09, 0, 0.63, -0.01, 0.035)
    const lids = kit.live(he); for (const s of [-1, 1]) kit.ball(lids, '#eab58c', 0.021, s * 0.034, 0.437, 0.082); const left = kit.live(owner, -0.055, 0, 0.06), right = kit.live(owner, 0.055, 0, 0.06); plank(left); plank(right); owner.scale.setScalar(1.35); he.position.y = 0.035

    const p = V(), v = V(), w = V(), q = new T.Quaternion(), m = new T.Matrix4(), flat = (dir: T.Vector3) => { v.copy(dir).addScaledVector(up, -dir.dot(up)).normalize(); return q.setFromRotationMatrix(m.makeBasis(v, up, w.crossVectors(v, up))) }
    const speed = long / (DONE - GO), far = (k: number, t: number) => pace(t, GO, GO + TEAMS[k].line.long / speed, 0.06) * TEAMS[k].line.long, mid: [number, number, number] = [-19.9, 2.7, -1.1], LIFT = V(-0.02, 0.62, 0)
    const PLAY = '64:.5 67:.5 71:1 69:.5 67:.5 66:1 62:.5 66:.5 69:1 67:.5 66:.5 64:1 71:.5 74:.5 76:1 74:.5 71:.5 69:1 67:.5 66:.5 64:.5 62:.5 64:2'
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 380, to: 620, dur: 2.4, vol: 0.08 })], [FOUND, () => { sound.note(52, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.tune('76:.4 83:1', { bpm: 220, voice: 'glass', vol: 0.09 }) }],
        [GO - 0.25, () => { for (const d of [0, 0.12, 0.24]) sound.note(86, { voice: 'wood', dur: 0.04, vol: 0.12, delay: d }) }], ...beat(GO, 1.05, 9, () => sound.hiss({ from: 1500, to: 1650, dur: 1.3, vol: 0.085 })), [GO, () => sound.glide(120, 236, { dur: 0.6, vol: 0.05, type: 'triangle' })],
        [GO + 0.4, () => sound.tune(PLAY, { bpm: 178, voice: 'glass', vol: 0.08 })], ...beat(GO + 0.4, 0.674, 12, (i) => sound.note([40, 47, 38, 45][Math.floor(i / 2) % 4], { voice: 'wood', dur: 0.2, vol: 0.12 })), ...beat(GO + 0.5, 0.21, 38, (i) => sound.note(88 + [0, 3, 7, 10, 12][Math.floor(dice(i) * 5)], { voice: 'glass', dur: 0.12, vol: 0.03 })),
        [DONE + 0.15, () => sound.glide(236, 90, { dur: 0.5, vol: 0.05, type: 'triangle' })], [ALL, () => sound.hiss({ from: 1500, to: 1800, dur: AWAKE - ALL + 0.2, vol: 0.13 })], ...beat(ALL + 0.3, 0.16, 11, (i) => sound.note(93 - i, { voice: 'glass', dur: 0.1, vol: 0.05 })),
        [AWAKE, () => { sound.hiss({ from: 2600, to: 1200, dur: 0.35, vol: 0.2 }); sound.note(90, { voice: 'glass', dur: 0.5, vol: 0.08 }); sparks.burst(LUMP.clone().setY(LUMP.y + 0.6), { n: 40, colors: ['#c9ecfa', '#ffffff', '#9fd4ee'], up: 1.8, speed: 1.4 }) }], [AWAKE + 0.7, () => { sound.glide(260, 420, { dur: 0.22, vol: 0.09, type: 'triangle' }); sound.hiss({ from: 3000, to: 700, dur: 0.3, vol: 0.2, delay: 0.24 }) }], // a sneeze
        [TAKE, () => { sound.note(57, { voice: 'wood', dur: 0.12, vol: 0.2 }); sound.note(64, { voice: 'wood', dur: 0.2, vol: 0.2, delay: 0.42 }) }], [AWAY, () => { sound.hiss({ from: 1200, to: 3200, dur: 2.2, vol: 0.12 }); sound.tune('64:.5 71:.5 76:.5 79:.5 83:2', { bpm: 230, voice: 'brass', vol: 0.08 }); perform('dry') }], chord(sound, AWAY + 0.5, [40, 52, 59, 64, 67, 71], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: -84, pitch: 18, near: 0.075, target: [-21, 3.05, -7.3] }, { at: GO - 0.3, turn: -82, pitch: 20, near: 0.09, target: [-20.8, 3.00, -7] }, { at: GO + 1.4, turn: -80, pitch: 30, near: 0.16, target: [-20.3, 2.80, -5.6] }, { at: GO + 3.6, turn: -80, pitch: 38, near: 0.27, target: [-20.1, 2.80, -3.4] }, { at: 8.6, turn: -82, pitch: 44, near: 0.335, target: mid }, { at: ALL - 0.5, turn: -82, pitch: 45, near: 0.335, target: mid },
        { at: ALL + 0.7, turn: -76, pitch: 17, near: 0.085, target: [-21, 3.00, 5] }, { at: AWAY, turn: -80, pitch: 17, near: 0.078, target: [-21.1, 3.00, 5] }, { at: AWAY + 1.3, turn: -82, pitch: 40, near: 0.34, target: mid }, { at: END, turn: -82, pitch: 42, near: 0.335, target: mid },
      ],
      light: (t) => ({ night: 0, sky: t < 1 ? ['#5d7fae', '#c9d8e8'] : ['#6fa9d8', '#eaf1f4'], sun: t < GO ? '#a9c4ea' : '#fff0d0', much: 0.8 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        patch.rise(ramp(t, 0, 0.4)); const here = t > 0.38; let n = 0; const seen = things.map(() => 0)
        TEAMS.forEach(({ line, wet, bare }, k) => {
          const d = far(k, t), o = dryers[k]; wet.shown(d); bare.shown(d - 0.08)
          // They walk beside their work, a step to the south of it, and point.
          line.at(d, p); const spot = name.put(p.x, p.y).clone(), home = V(-21.4, 0, -6.4 + k * 0.45), work = hold(t, GO - 0.35, GO, DONE + 0.3, DONE + 0.9), help = V([-20.75, -20.35, -20.45][k], 0, [4.55, 5.1, 6.1][k]), came = ramp(t, DONE + 0.1, ALL + 0.05), side = V(-0.42, 0, 0.1)
          const from = t < DONE ? home.lerp(spot.clone().add(side), ramp(t, GO - 1.1, GO)) : spot.clone().add(side).lerp(help, came); from.y = level(from.x) + 0.05 * Math.abs(Math.sin(t * 13 + k)) * ((t > GO - 1.1 && t < DONE) || (came > 0 && came < 1) ? 1 : 0) + 0.12 * hop(t, AWAKE + 0.9, AWAKE + 1.2); o.g.visible = here; o.g.position.copy(from)
          const aim = t < DONE + 0.2 ? (t < GO - 1.1 ? HERS : spot) : t < AWAY ? LUMP : V(-23, 0, 2); o.g.rotation.y = Math.atan2(aim.x - from.x, aim.z - from.z); const blow = Math.max(work * (t < DONE + 0.3 ? 1 : 0), hold(t, ALL - 0.1, ALL + 0.1, AWAKE, AWAKE + 0.2)); o.arm.rotation.x = -0.3 - (t < DONE + 0.5 ? 0.55 : 1.1) * blow + 0.12 * Math.sin(t * 17 + k) * blow; o.other.rotation.x = -0.3 - 2.3 * (hold(t, AWAKE + 0.9, AWAKE + 1.05, AWAKE + 1.6, AWAKE + 1.9) + hold(t, AWAY + 0.2, AWAY + 0.4, END, END + 1)) + 0.3 * Math.sin(t * 11 + k) * ramp(t, AWAY + 0.2, AWAY + 0.4)
          for (let i = 0; i < 14; i++) { const a = (t * 1.3 + i / 14) % 1, on = (work * (t < DONE ? 1 : 0) + hold(t, ALL, ALL + 0.2, AWAKE - 0.1, AWAKE + 0.2)) * (1 - ramp(a, 0.5, 1)), at = t < DONE + 0.4 ? spot : LUMP; steam.put(n++, p.set(at.x + (dice(i, k) - 0.5) * 0.3 + 0.25 * a, at.y + 0.1 + a * 0.9 + (t > DONE + 0.4 ? 0.5 * dice(i, 3) : 0), at.z + (dice(i, k + 4) - 0.5) * 0.35 - 0.2 * a), new T.Quaternion(), on * (0.35 + 0.9 * a)) }
        }); steam.send()
        bag.forEach((f, i) => { const k = part(far(TEAMS.indexOf(f.o), t), f.at + 0.1, f.at + 0.42), kind = kinds[i], c = Math.cos(f.turn + (kind === 0 ? 0.1 * (dice(i) - 0.5) : 0.7 * (dice(i) - 0.5))), s = Math.sin(f.turn + (kind === 0 ? 0.1 * (dice(i) - 0.5) : 0.7 * (dice(i) - 0.5))); name.put(f.x, f.y, 0.012, p); p.y += 0.16 * hop(k, 0, 1); piles[kind].put(seen[kind]++, p, flat(name.put(f.x + c * 0.1, f.y + s * 0.1).sub(name.put(f.x, f.y))), k > 0 ? (kind === 0 ? 0.98 : 1.12) * pop(k) : 0) }); piles.forEach((o) => o.send())

        // She has one ski, and holds it up for the rest of the show.
        const pull = ramp(t, FOUND - 0.5, FOUND), walk = ramp(t, DONE - 0.3, ALL + 0.1), given = part(t, TAKE - 0.15, TAKE + 0.35), sigh = hold(t, FOUND + 0.7, FOUND + 0.9, GO - 0.2, GO); boss.visible = ski.visible = here; boss.position.lerpVectors(HERS, MEET, walk); boss.position.y = level(boss.position.x) + 0.05 * Math.abs(Math.sin(t * 13)) * (walk > 0 && walk < 1 ? 1 : 0) + 0.1 * hop(t, FOUND, FOUND + 0.3); boss.rotation.y = t < DONE - 0.3 ? lerp(-0.75, 0.35, ramp(t, GO, GO + 0.6)) + 0.5 * Math.sin(t * 9) * sigh : lerp(0, lerp(0.3, -2.3, ramp(t, AWAY + 0.3, AWAY + 0.9)), part(t, DONE - 0.3, DONE)); her.rotation.x = -0.25 * hold(t, 0.4, FOUND - 0.4, FOUND - 0.1, FOUND)
        holds.forEach((o, i) => (o.rotation.x = given > 0.2 ? -0.35 - (i ? 2.2 : 0) * hold(t, AWAY + 0.4, AWAY + 0.7, END, END + 1) + 0.3 * Math.sin(t * 12) * i * ramp(t, AWAY + 0.4, AWAY + 0.7) : -1.5 - 0.35 * pull)); boss.updateMatrixWorld(true)
        // The lump, and who comes out of it.
        const melt = ramp(t, ALL + 0.1, AWAKE), open = t > AWAKE + 0.45, down = part(t, AWAY, END - 0.2), sneeze = hop(t, AWAKE + 0.85, AWAKE + 1.05), shake = hold(t, AWAKE, AWAKE + 0.05, AWAKE + 0.5, AWAKE + 0.7)
        lump.visible = here && t < AWAKE + 0.05; ice.scale.set(1.12 - 0.3 * melt, 1.12 - 0.22 * melt, 1.12 - 0.3 * melt); white.scale.setScalar(Math.max(0.01, 1 - melt)); owner.visible = here; const y = LUMP.y
        owner.position.set(LUMP.x - 0.05 - 1.35 * ramp(down, 0, 0.35) + 0.28 * Math.sin(down * 14) * hold(down, 0.15, 0.4, 0.95, 1.1), 0, LUMP.z - 0.02 - 13 * down * down); owner.position.y = (down > 0 ? patch.y(owner.position.x, owner.position.z) : y) + 0.02 + 0.06 * hop(t, TAKE + 0.35, TAKE + 0.6); const drift = Math.atan2(-1.6 * (1 - ramp(down, 0.1, 0.5)) + 1.6 * Math.cos(down * 14) * hold(down, 0.15, 0.4, 0.95, 1.1), -13 * down * 2 - 0.4)
        owner.rotation.set(0, down > 0 ? drift : -2.55 + 0.05 * Math.sin(t * 60) * shake + 0.25 * hold(t, TAKE + 0.2, TAKE + 0.4, TAKE + 0.7, AWAY), 0); he.rotation.set(0.5 * sneeze - 0.22 * hold(t, AWAKE + 0.72, AWAKE + 0.84, AWAKE + 0.86, AWAKE + 0.95) + 0.3 * hold(t, AWAKE + 1.15, AWAKE + 1.3, AWAKE + 1.45, AWAKE + 1.55) + 0.32 * hold(down, 0, 0.08, 0.9, 1), 0, 0.1 * Math.sin(down * 14) * (down > 0 ? 1 : 0)); lids.visible = !open; frost.visible = t < AWAKE + 0.9; frost.scale.setScalar(1)
        mitts.forEach((o, i) => (o.rotation.x = t < AWAKE + 1.3 ? -0.9 : i === 0 ? -0.9 + (-0.75 * hold(t, TAKE - 0.4, TAKE - 0.15, TAKE + 0.1, TAKE + 0.35)) + 0.5 * (down > 0 ? 1 : 0) : -0.5 - 2.2 * hold(t, AWAY - 0.5, AWAY - 0.3, AWAY + 1.6, AWAY + 2) + 0.35 * Math.sin(t * 12) * hold(t, AWAY - 0.5, AWAY - 0.3, AWAY + 1.6, AWAY + 2))); left.visible = given >= 1
        // The ski itself: out of the ice, into her hands, onto his foot.
        owner.updateMatrixWorld(true); const hers = boss.localToWorld(p.set(0, 0.3 + 0.12 * pull, 0.24)).clone(), his = owner.localToWorld(v.set(-0.055, 0.02, 0.06)).clone(), turned = boss.rotation.y; ski.visible = here && given < 1; ski.scale.setScalar(1.35)
        if (t < FOUND) { ski.position.copy(hers).add(V(-0.02, -0.35 * (1 - pull), 0)); ski.rotation.set(-Math.PI / 2 + 0.25, turned, 0, 'YXZ') } else { ski.position.lerpVectors(hers, his, ramp(given, 0, 1)).add(LIFT.clone().multiplyScalar(0.5 * hop(given, 0, 1))); ski.rotation.set(lerp(-Math.PI / 2 + 0.25 + 0.1 * boing(t, FOUND, 14, 4), 0, given), lerp(turned, owner.rotation.y, given), 0, 'YXZ') }
      },
    }
  },
})
