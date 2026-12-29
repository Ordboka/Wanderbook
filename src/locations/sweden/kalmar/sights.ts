// What the big things on the map do when somebody reads about them. Everything is built towards the camera, which looks in from the south-east.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, limb, show } from '../shared'
import { FACE, ground } from './ground'
import { castle, lighthouse, mill, oak, pumpkin, wall } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
type Spot = Parameters<ReturnType<typeof ground>['spot']>[0]
/** The ground of a find, turned to the audience: +z comes closer, +x is right. `out` is where something in it is on the map. */
export function plot({ kit, root }: Pick<Stage, 'kit' | 'root'>, k: Spot) {
  const s = ground().spot(k), g = kit.live(root, s.x, s.y, s.z); g.rotation.y = FACE
  return { s, g, out: (x: number, y: number, z: number) => { g.updateMatrixWorld(); return g.localToWorld(new T.Vector3(x, y, z)) } }
}
/** A lawn with an edge that nobody drew with a compass. */
export function lawn(kit: Kit, g: T.Object3D, color: string, r: number, seed = 1, z = 0) { kit.area(g, color, Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 13) * TAU, q = r * (0.86 + 0.16 * dice(i, seed)); return [Math.sin(a) * q, z + Math.cos(a) * q] }), { y: -0.02, h: 0.033 }) }
/** Walks from a to b between two moments, and looks where it goes. Returns true while it does. */
export function stroll(o: T.Object3D, t: number, a: [number, number], b: [number, number], t0: number, t1: number, y = 0) {
  const k = part(t, t0, t1), on = k > 0 && k < 1; o.position.set(lerp(a[0], b[0], k), y + (on ? 0.018 * Math.abs(Math.sin(t * 13)) : 0), lerp(a[1], b[1], k)); if (on) o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1])
  return on
}

export function sights(stage: Stage) {
  const { kit, sound, sparks, act } = stage

  // ---------- one king for three countries ----------
  {
    const { g, out } = plot(stage, 'castle')
    lawn(kit, g, '#93b05a', 1.2, 2)
    const keep = kit.group(g, 0, 0, -0.42); kit.box(keep, kit.water('#3a7f9a', '#93cbd2'), 1.72, 0.012, 1.24, 0, 0.012, 0)
    // The rampart is a green bank with a round bastion at each corner.
    kit.box(keep, '#86a552', 1.4, 0.05, 0.94, 0, 0, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) kit.disk(keep, '#86a552', 0.17, 0.055, x * 0.68, 0, z * 0.45, 0.16, 18)
    kit.box(keep, '#cdbf9c', 1.06, 0.055, 0.68, 0, 0, 0); const model = castle(kit, keep, 1.08); model.position.y = 0.054
    kit.box(keep, '#9a7a54', 0.13, 0.05, 0.4, 0, 0.014, 0.6); for (const s of [-1, 1]) kit.box(keep, '#6f573e', 0.012, 0.045, 0.34, s * 0.065, 0.06, 0.6)
    kit.disk(g, '#d8c79c', 0.56, 0.012, 0.0, 0.013, 0.66, 0.54, 28); for (const [x, z, i] of [[-0.98, 0.42, 0], [0.98, 0.42, 1], [-0.86, 0.72, 4]]) oak(kit, g, x, z, 0, 0.34, i)
    // An empty throne, too big for whoever is coming.
    const TX = -0.24, TZ = 0.62; kit.box(g, '#b03a35', 0.36, 0.035, 0.28, TX, 0.02, TZ); kit.box(g, '#8a5a30', 0.17, 0.13, 0.14, TX, 0.055, TZ - 0.02); kit.box(g, '#b03a35', 0.15, 0.014, 0.12, TX, 0.185, TZ - 0.01); kit.box(g, '#8a5a30', 0.18, 0.4, 0.03, TX, 0.055, TZ - 0.1); for (const s of [-1, 1]) { kit.ball(g, '#e2b04a', 0.022, TX + s * 0.085, 0.465, TZ - 0.1); kit.box(g, '#8a5a30', 0.022, 0.07, 0.13, TX + s * 0.085, 0.18, TZ - 0.02) }
    const SIZE = 0.5, DOOR: [number, number] = [0, -0.1], YARD: [number, number] = [0, 0.32]
    // One lot from each country. The colours are ours, and so are the hats.
    const lords = Array.from({ length: 9 }, (_, i) => { const n = Math.floor(i / 3), c = ['#a8362f', '#3d6a9c', '#c79a34'][n], d = doll(kit, g, c, { skirt: c, hair: ['#8a8078', '#6d4630', '#c9a562'][i % 3], hat: ['#5b2420', '#23405f', '#6e5418'][n] }); d.scale.setScalar(SIZE); const a = [[-0.74, 0.86], [-0.6, 0.98], [-0.84, 0.66], [0.02, 1.02], [0.18, 0.98], [-0.14, 1.04], [0.74, 0.86], [0.6, 0.98], [0.86, 0.66]][i] as [number, number]; return { d, a, t: 1.1 + i * 0.16, face: Math.atan2((n === 0 ? TX : n === 2 ? 0.3 : 0) - a[0], 0.5 - a[1]) } })
    const boy = doll(kit, g, '#7a3f8f', { hair: '#e2c069', trousers: '#f1ead9' }), crown = kit.live(g), aunt = doll(kit, g, '#28406b', { skirt: '#28406b', scarf: '#f7f3ea' }), hand = limb(kit, aunt, '#28406b', 1), bishop = doll(kit, g, '#f4ead0', { skirt: '#f4ead0', hair: '#d9d6cf' }), up = [-1, 1].map((s) => limb(kit, bishop, '#f4ead0', s)); kit.cut(bishop, '#f4ead0', [[-0.07, 0], [0.07, 0], [0.075, 0.09], [0, 0.2], [-0.075, 0.09]], 0.06, 0, 0.49, 0); kit.box(bishop, '#c8a03a', 0.02, 0.34, 0.012, 0, 0.12, 0.1)
    boy.scale.setScalar(0.42); aunt.scale.setScalar(0.56); bishop.scale.setScalar(0.54)
    { kit.ring(crown, '#f2c230', 0.056, 0.014, 0, 0.01, 0).rotation.x = Math.PI / 2; kit.disk(crown, '#f2c230', 0.06, 0.04, 0, 0, 0, 0.066, 16); kit.disk(crown, '#8a2f2a', 0.052, 0.006, 0, 0.037, 0, 0.052, 12); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; kit.cone(crown, '#f2c230', 0.016, 0.05, Math.sin(a) * 0.062, 0.035, Math.cos(a) * 0.062, 5); kit.ball(crown, i % 2 ? '#c23b3b' : '#3b72c2', 0.009, Math.sin(a) * 0.066, 0.02, Math.cos(a) * 0.066) } }
    // The agreement, held up by two men, with room for seventeen seals.
    const PX = 0.34, PZ = 0.56, sheet = kit.live(g), paper = kit.live(sheet, 0, 0.5, 0), bearers = [-1, 1].map((s) => { const d = doll(kit, g, '#6f5f4c', { hat: '#4a3f33' }); d.scale.setScalar(0.52); return { d, s } }); kit.rod(sheet, '#8a5a30', [-0.33, 0.5, 0], [0.33, 0.5, 0], 0.013); kit.box(paper, '#fbf3dc', 0.56, 0.42, 0.008, 0, -0.42, 0); for (let i = 0; i < 7; i++) kit.box(paper, '#5a4a3a', [0.44, 0.47, 0.42, 0.46, 0.45, 0.4, 0.24][i], 0.009, 0.004, i === 6 ? -0.1 : 0, -0.05 - i * 0.028, 0.006)
    const seals = Array.from({ length: 17 }, (_, i) => { const x = i < 9 ? (i - 4) * 0.058 : (i - 12.5) * 0.058, y = i < 9 ? -0.29 : -0.36, o = kit.live(paper, x, y, 0.008); kit.ring(paper, '#b9ab8c', 0.02, 0.0025, x, y, 0.006); const w = kit.disk(o, i < 10 ? '#c2281f' : '#c9bda0', i < 10 ? 0.027 : 0.012, 0.012, 0, 0, 0, i < 10 ? 0.022 : 0.012, 12); w.rotation.x = Math.PI / 2; return o })
    const S0 = 7.4, STEP = 0.34, END = S0 + 10 * STEP
    act('castle', g, {
      seconds: 17,
      cues: [[0.5, () => sound.tune('60:.5 60:.25 60:.25 67:1 64:.5 67:1', { bpm: 150, voice: 'brass', vol: 0.12 })], [5.0, () => { sound.tune('72:.25 76:.25 79:1', { bpm: 170, voice: 'brass', vol: 0.12 }); sparks.burst(out(TX, 0.6, TZ), { n: 26, colors: ['#f2c230', '#fff2b8'], up: 1, speed: 0.6 }) }], [5.45, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.2 })], [6.7, () => sound.hiss({ from: 1800, to: 500, dur: 0.4, vol: 0.09 })], ...Array.from({ length: 10 }, (_, i): Cue => [S0 + i * STEP, () => sound.note(48 + (i % 3) * 2, { voice: 'wood', dur: 0.1, vol: 0.22 })]), [END + 0.5, () => sound.tune('67:.5 66:.5 65:.5 64:1.5', { bpm: 130, voice: 'glass', vol: 0.12 })], [13.3, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.2 })]],
      play(t) {
        const all = [...lords.map((l) => l.d), boy, aunt, bishop, ...bearers.map((b) => b.d)]; all.forEach((d) => (d.visible = false)); crown.visible = sheet.visible = false
        /** Out of the gate, over the bridge, to a place on the lawn; and back again. */
        const go = (d: T.Object3D, a: [number, number], t0: number, back: number, look: number, y = 0.02) => { const over = 0.75, on = t < back ? (t < t0 + over ? stroll(d, t, DOOR, YARD, t0, t0 + over, 0.06) : stroll(d, t, YARD, a, t0 + over, t0 + 2, y)) : t < back + 1.1 ? stroll(d, t, a, YARD, back, back + 1.1, y) : stroll(d, t, YARD, DOOR, back + 1.1, back + 1.8, 0.06); d.visible = t > t0 && t < back + 1.8; if (!on) d.rotation.y = look; return on }
        lords.forEach(({ d, a, t: t0, face }, i) => { const on = go(d, a, t0, 13.9 + i * 0.07, face), h = i % 3 === 0 || i === 4 || i === 7 ? hop(t, S0 + ((i * 7) % 10) * STEP - 0.1, S0 + ((i * 7) % 10) * STEP + 0.16) : 0; if (!on) { d.position.y += 0.05 * h + 0.06 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 5, 5.2, 6.1, 6.3); d.rotation.y += (i % 2 ? 1 : -1) * 1.1 * hold(t, END + 0.4 + 0.05 * i, END + 0.8 + 0.05 * i, 12.6, 13) } })
        const lean = go(aunt, [TX - 0.24, TZ + 0.02], 0.5, 13.8, 0.35); if (!lean) aunt.rotation.y = 0.35 + 0.9 * hold(t, 5.6, 6, 6.6, 6.9) + 0.9 * hold(t, 7, 7.3, 12.4, 12.7); hand.rotation.set(-1.9 * hold(t, 5.7, 6, 6.5, 6.8), 0, 0.5 * hold(t, 5.7, 6, 6.5, 6.8))
        go(bishop, [TX, TZ + 0.24], 0.8, 13.9, Math.PI); { const k = ramp(t, 5.3, 6.1) * (1 - ramp(t, 13.2, 13.5)); if (t > 2.8 && t < 13.9) { bishop.position.x = TX + 0.02 - 0.62 * k; bishop.position.z = TZ + 0.24 + 0.05 * Math.sin(k * 3); bishop.rotation.y = Math.PI - k * 2.4 } } for (const a of up) a.rotation.x = -2.7 * hold(t, 3.4, 4, 5, 5.4)
        // The boy has to climb.
        go(boy, [TX, TZ + 0.14], 0.3, 13.9, 0); if (t > 2.3 && t < 13.9) { const k = ramp(t, 2.6, 3.1) * (1 - ramp(t, 13.4, 13.8)); boy.position.set(TX, 0.02 + 0.16 * k + 0.09 * (hop(t, 2.6, 3.1) + hop(t, 13.4, 13.8)), TZ + 0.14 * (1 - k) + 0.01 * k); boy.rotation.y = 0 }
        const held = new T.Vector3(TX, 0.62 - 0.02 * Math.sin(t * 3), TZ + 0.13), drop = ramp(t, 4.6, 5), slip = 0.05 * (ramp(t, 5.35, 5.5) * (1 - ramp(t, 6.0, 6.4)) + ramp(t, 13.2, 13.35)), head = new T.Vector3(boy.position.x, boy.position.y + 0.203 - slip, boy.position.z)
        crown.visible = t > 3.5 && t < 15.7; crown.scale.setScalar(Math.max(0.01, 0.8 * pop(part(t, 3.5, 3.9)))); crown.position.copy(held).lerp(head, drop); crown.rotation.z = 0.16 * boing(t, 5, 16, 4) + 0.12 * ramp(t, 5.35, 5.5) * (1 - ramp(t, 6, 6.4)); if (t > 13.4) crown.position.copy(head)
        // Two men and a very important piece of paper.
        bearers.forEach(({ d, s }) => { go(d, [PX + s * 0.33, PZ], 1.6, 13.9, 0) }); const [l, r] = bearers.map((b) => b.d), open = pop(part(t, 6.6, 7.1)) * (1 - ramp(t, 12.6, 13.2)); sheet.visible = t > 3.6 && t < 13.95; sheet.position.set((l.position.x + r.position.x) / 2, 0.02, PZ + 0.07); paper.scale.y = Math.max(0.03, open)
        seals.forEach((o, i) => { const k = i < 10 ? part(t, S0 + i * STEP, S0 + i * STEP + 0.16) : hold(t, END + 0.4, END + 0.7, 12.4, 12.6) * (0.9 + 0.4 * Math.sin(t * 7 + i)); show(o, i < 10 ? pop(k) * (t < 13 ? 1 : 0) : k) })
      },
      focus: 0.074, look: [0.02, 0.46, 0.5], walk: [[0, 0, 28], [6, 0, 28], [7.2, 0, 26, 0.86], [12.4, 0, 26, 0.86], [13.6, 0, 28]], photo: 10.7,
    })
  }

  // ---------- the wind changes ----------
  {
    const { g } = plot(stage, 'mills'), GAP = 0.53, SZ = 0.6, Z = 0.04, B = 0.87, Q = Math.PI / 2
    lawn(kit, g, '#b3a764', 1.12, 3); kit.box(g, '#cdbb8e', 1.7, 0.012, 0.14, 0, 0.012, 0.66)
    wall(kit, g, [[-1.0, 0.52], [-0.4, 0.5], [0.4, 0.5], [1.0, 0.52]], () => 0.012, 0.055)
    const row = [-2, -1, 0, 1, 2].map((k, i) => { const m = mill(kit, g, { size: SZ, i: [0, 1, 2, 3, 0][i] }); const x = k * GAP * 0.94 - 0.14; m.g.position.set(x, 0.012, Z); return { ...m, x } })
    for (let i = 0; i < 9; i++) pumpkin(kit, g, -0.56 + (i % 3) * 0.09 + (i > 5 ? 0.05 : 0), 0.015 + (i > 5 ? 0.06 : 0), 0.8 + Math.floor((i % 6) / 3) * 0.09 - (i > 5 ? -0.03 : 0), 0.05, i)
    kit.box(g, '#8a6a4c', 0.4, 0.05, 0.02, -0.48, 0.012, 0.75)
    // At rest they face the south-west, as most winds here do.
    // Four farmers for five mills: the last one has two.
    const COATS = ['#3f6fae', '#8a5a3c', '#5f8a5a', '#c9503f'], men = COATS.map((c, i) => { const d = doll(kit, g, c, { hat: ['#d9c48a', '#4a4440', '#d9c48a', '#4a4440'][i], trousers: '#4a4650' }), arms = [-1, 1].map((s) => limb(kit, d, c, s)); d.scale.setScalar(0.66); return { d, arms } })
    // On the wall lies what they came for: a sack of wheat and one of rye.
    for (const [x, c] of [[0.3, '#ecdcae'], [0.8, '#b08c5a']] as const) for (let k = 0; k < 3; k++) { kit.ball(g, c, 0.052, x - 0.05 + (k % 2) * 0.1, 0.05 + (k > 1 ? 0.08 : 0), 0.36, 0.05, 0.042); kit.box(g, '#8a6a4c', 0.02, 0.02, 0.02, x - 0.05 + (k % 2) * 0.1, 0.09 + (k > 1 ? 0.08 : 0), 0.36) }
    const breeze = Array.from({ length: 16 }, (_, i) => { const o = kit.live(g); kit.box(o, kit.glass('#ffffff', 0.8), 0.3 + 0.12 * dice(i, 1), 0.012, 0.012); return o })
    const pole = kit.live(g, -1.22, 0, 0.3); kit.rod(pole, '#f2efe8', [0, 0, 0], [0, 0.98, 0], 0.012); const flag = kit.live(pole, 0, 0.8, 0); kit.box(flag, '#1267a8', 0.3, 0.17, 0.01, 0.16, 0, 0); kit.box(flag, '#fbcb16', 0.3, 0.034, 0.014, 0.16, 0.068, 0); kit.box(flag, '#fbcb16', 0.034, 0.17, 0.014, 0.12, 0, 0)
    /** Which way the wind goes, for something that lies along +x. */
    const blow = (side: number) => Math.atan2(Math.cos(B), Math.sin(B)) - side * Q, T1: [number, number][] = [[3.1, 5.1], [3.4, 5.4], [3.2, 5.0], [3.1, 4.5], [5.0, 6.4]], T2: [number, number][] = [[9.6, 11.5], [9.5, 11.3], [9.9, 11.8], [11.0, 12.4], [9.5, 10.6]], LONG = 0.6 * SZ
    act('mills', g, {
      seconds: 15,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 700, dur: 2.2, vol: 0.07 })], [2.4, () => sound.hiss({ from: 900, to: 260, dur: 1.2, vol: 0.12 })], ...[3.3, 3.9, 4.5, 5.1, 5.7].map((q): Cue => [q, () => sound.glide(90, 130, { dur: 0.35, vol: 0.09 })]), [6.6, () => sound.tune('67:.5 71:.5 74:.5 79:1', { bpm: 160, voice: 'wood', vol: 0.16 })], [8.7, () => sound.hiss({ from: 260, to: 900, dur: 1.2, vol: 0.13 })], [9.2, () => sound.tune('64:.5 63:.5 62:1', { bpm: 140, voice: 'brass', vol: 0.09 })], ...[9.8, 10.4, 11, 11.6].map((q): Cue => [q, () => sound.glide(90, 130, { dur: 0.35, vol: 0.09 })]), [12.7, () => sound.tune('67:.5 71:.5 74:.5 79:1', { bpm: 170, voice: 'wood', vol: 0.16 })]],
      play(t) {
        // From the front, then from behind, and then of course from the front again.
        const side = ramp(t, 2.3, 3) * (1 - ramp(t, 8.6, 9.3)), turn = row.map((_, i) => ramp(t, ...T1[i]) * (1 - ramp(t, ...T2[i])))
        flag.rotation.y = blow(side) + 0.2 * Math.sin(t * 5) + 0.12 * Math.sin(t * 13)
        row.forEach(({ house, sails }, i) => {
          house.rotation.y = -B - turn[i] * Q + 0.012 * Math.sin(t * 22) * (turn[i] > 0 && turn[i] < 1 ? 1 : 0)
          // How far the sails have come: they stop when the wind is wrong and start again when the house has been turned.
          const spin = (from: number, to: number) => { const a = Math.max(0, Math.min(t, to) - from); return a }, on = spin(0.3, 2.6) + spin(T1[i][1] + 0.2, 8.9) + spin(T2[i][1] + 0.2, 14.3); sails.rotation.z = 0.4 + [0, 1, 2, 3, 0][i] * 0.5 - on * 2.1 * (TAU / 4 / (2.1 * (2.3 + 8.7 - T1[i][1] + 14.1 - T2[i][1]))) * 9
        })
        const REST = row.map(({ x }): [number, number] => [x - 0.08, 0.41]), end = (i: number, k: number, more = 0.02): [number, number] => [row[i].x + Math.sin(B + k * Q) * (LONG + more), Z - Math.cos(B + k * Q) * (LONG + more)]
        men.forEach(({ d, arms }, n) => {
          const jobs = n < 3 ? [[n, 1, ...T1[n]], [n, 2, ...T2[n]]] : [[3, 1, ...T1[3]], [4, 1, ...T1[4]], [4, 2, ...T2[4]], [3, 2, ...T2[3]]]
          let at: [number, number] = REST[n === 3 ? 3 : n], free = 2.5, busy = false, moved = false
          for (const [i, dir, a, b] of jobs) {
            const k0 = dir === 1 ? 0 : 1, start = end(i, k0), quick = Math.min(a, Math.max(free, a - 0.6))
            if (t < quick) break
            if (t < a) { stroll(d, t, at, start, quick, a, 0.012); moved = true; break }
            if (t < b) { const k = turn[i], [x, z] = end(i, k); d.position.set(x, 0.012 + 0.014 * Math.abs(Math.sin(t * 9)), z); const q = B + k * Q; d.rotation.set(0.32, Math.atan2(Math.cos(q), Math.sin(q)) + (dir === 2 ? Math.PI : 0), 0, 'YXZ'); busy = moved = true; break }
            at = end(i, 1 - k0); free = b
          }
          if (!moved) { const home = REST[n], last = jobs.filter((j) => j[3] <= t).at(-1), from = last ? last[3] : 99, wait = last && last === jobs[n < 3 ? 0 : 1]; d.rotation.x = 0
            if (last) { const to: [number, number] = wait ? [at[0] + 0.03, 0.42] : home; if (!stroll(d, t, at, to, from, from + 0.7, 0.012)) d.rotation.y = n * 0.3 - 0.4 } else { d.position.set(home[0], 0.012, home[1]); d.rotation.y = n * 0.3 - 0.4 } } else if (!busy) d.rotation.x = 0
          const glum = hold(t, 8.8, 9.1, 9.3, 9.5), glad = hold(t, 6.6, 6.8, 7.8, 8.1) + hold(t, 12.8, 13, 14, 14.4); arms.forEach((a, s) => a.rotation.set(busy ? -1.5 : -2.8 * Math.min(1, glad) - 0.5 * glum, 0, busy ? 0 : (s ? 1 : -1) * (0.3 * Math.min(1, glad) + 0.4 * glum)))
          if (!busy && !moved) d.position.y += 0.05 * Math.abs(Math.sin(t * 9 + n)) * Math.min(1, glad)
        })
        breeze.forEach((o, i) => { const k = (t * 0.55 + dice(i, 3)) % 1, a = (dice(i, 4) - 0.5) * 2.1, y = 0.2 + 0.7 * dice(i, 5), f = B + (side > 0.5 ? Q : 0), u = -Math.sin(f), v = Math.cos(f), w = 1.3 - 2.6 * k; o.visible = t > 0.2 && t < 14.2 && k > 0.02 && !(t > 2.2 && t < 2.9) && !(t > 8.5 && t < 9.2); o.position.set(u * w - v * a * 0.8, y, v * w + u * a * 0.8); o.rotation.y = blow(side > 0.5 ? 1 : 0); o.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI))) })
      },
      idle(t) { flag.rotation.y = blow(0) + 0.2 * Math.sin(t * 1.7); breeze.forEach((o) => (o.visible = false)) },
      focus: 0.078, look: [0, 0.44, 0.2], walk: [[0, 0, 36]], photo: 4.2,
    })
  }

  // ---------- number one million ----------
  {
    const { g, out } = plot(stage, 'birds'), H = 1.2
    lawn(kit, g, '#9db05e', 0.96, 4); const tower = kit.group(g, -0.42, 0.01, -0.34); lighthouse(kit, tower, H, '#26262c')
    wall(kit, g, [[-0.86, 0.12], [-0.5, 0.42], [0.1, 0.62]], () => 0.01, 0.05)
    for (const [x, z, a] of [[0.12, -0.62, 0], [0.56, -0.42, -0.5]]) kit.house(g, '#f4efe2', x, z, { w: 0.24, d: 0.36, h: 0.17, y: 0.01, turn: a + Math.PI / 2, roof: '#a8553c', pitch: 0.42 })
    // The net between two poles in the garden.
    const NX = 0.5, NZ = -0.02; for (const s of [-1, 1]) kit.rod(g, '#5a5048', [NX + s * 0.3, 0, NZ], [NX + s * 0.3, 0.6, NZ], 0.012); const net = kit.live(g, NX, 0.33, NZ), mesh = kit.live(net); for (let i = 0; i <= 12; i++) kit.box(mesh, '#6d7a6a', 0.004, 0.46, 0.004, -0.3 + i * 0.05, -0.23, 0); for (let i = 0; i <= 9; i++) kit.box(mesh, '#6d7a6a', 0.6, 0.004, 0.004, 0, -0.23 + i * 0.051, 0)
    const TX = 0.1, TZ = 0.3; kit.box(g, '#b08a5c', 0.36, 0.02, 0.18, TX, 0.15, TZ); for (const x of [-0.15, 0.15]) for (const z of [-0.06, 0.06]) kit.box(g, '#8a6a4c', 0.018, 0.15, 0.018, TX + x, 0, TZ + z); kit.box(g, '#f7f4ec', 0.09, 0.008, 0.11, TX - 0.11, 0.17, TZ); kit.disk(g, '#c9503f', 0.02, 0.045, TX + 0.13, 0.17, TZ - 0.04, 0.022, 10)
    // The number that everybody has been waiting for is on the other side.
    const BX = -0.36, BZ = 0.34, board = kit.live(g, BX, 0.4, BZ); for (const s of [-1, 1]) kit.rod(g, '#5a5048', [BX + s * 0.29, 0, BZ], [BX + s * 0.29, 0.52, BZ], 0.012); kit.box(board, '#2d4a3a', 0.54, 0.17, 0.02, 0, -0.085, 0); const font = '700 100px "Courier New", monospace'; kit.sign(board, '999 999', 0.12, 0, 0, 0.012, { bg: '#2d4a3a', ink: '#f7f4ec', font }); const back = kit.sign(board, '1 000 000', 0.11, 0, 0, -0.012, { bg: '#2d4a3a', ink: '#ffe25a', font }); back.rotation.x = Math.PI; back.scale.x = 0.9
    const make = (big: number, breast = '#e8742c', coat = '#8a7452') => { const b = kit.live(g), body = kit.live(b); kit.ball(body, coat, 0.1, 0, 0, 0, 0.085, 0.08); kit.ball(body, breast, 0.074, 0.045, -0.005, 0, 0.07, 0.066); kit.ball(body, '#efe6d4', 0.06, 0.0, -0.036, 0, 0.05, 0.06); kit.ball(body, coat, 0.06, 0.07, 0.075, 0, 0.056, 0.056); kit.ball(body, breast, 0.046, 0.092, 0.062, 0, 0.044, 0.046); for (const s of [-1, 1]) { kit.ball(body, '#1d1a1c', 0.011, 0.11, 0.09, s * 0.035); kit.rod(body, '#6a4f3a', [0.0, -0.07, s * 0.025], [0.01, -0.125, s * 0.025], 0.006) } kit.cone(body, '#4a4038', 0.012, 0.045, 0.125, 0.07, 0, 6).rotation.z = -Math.PI / 2; const tail = kit.box(body, coat, 0.1, 0.014, 0.05, -0.12, 0.01, 0); tail.rotation.z = -0.3; const wings = [-1, 1].map((s) => { const w = kit.live(body, 0, 0.03, s * 0.06); kit.ball(w, '#7a6446', 0.055, -0.01, 0, s * 0.075, 0.012, 0.085); return w }); b.scale.setScalar(big); return { b, body, flap(k: number, t: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * (k ? Math.sin(t * 26) * 0.8 * k : 0) + (i ? 1 : -1) * 1.35 * (1 - k))) } } }
    const robin = make(1.3), ring = kit.live(robin.body, 0.01, -0.112, 0.025); const metal = kit.ring(ring, '#e9eef2', 0.018, 0.006); metal.rotation.x = Math.PI / 2; const loose = kit.live(g); kit.ring(loose, '#f4f7fa', 0.03, 0.009); kit.halo(loose, '#ffffff', 0.22, 0, 0, 0, { strength: 0.6, always: true })
    const flock = Array.from({ length: 14 }, (_, i) => make(0.5 + 0.12 * dice(i, 2), ['#d9c48a', '#e9e2d0', '#e8742c', '#c9b98a'][i % 4], ['#6f7a5a', '#8a7452', '#5f6670'][i % 3]))
    const crew = (['#2f6f8f', '#c9503f', '#d9a23a', '#5f8a5a'] as const).map((c, i) => { const d = doll(kit, g, c, { hat: ['#e8792b', '#3a4660', '#8a4f7a', '#e9e2d0'][i], trousers: '#4a4a40' }), arms = [-1, 1].map((s) => limb(kit, d, c, s)); d.scale.setScalar(0.6); return { d, arms } }), CP: [number, number][] = [[TX, TZ - 0.17], [0.6, 0.42], [0.4, 0.62], [-0.02, 0.8]]
    kit.box(g, '#7a5a3a', 0.09, 0.045, 0.09, CP[1][0], 0, CP[1][1] + 0.2)
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), come = new T.CatmullRomCurve3([V(2.2, 1.7, -2.2), V(1.0, 1.2, -1.0), V(-0.3, 1.0, 0.25), V(-0.1, 0.55, 0.62), V(0.3, 0.42, 0.5), V(NX - 0.02, 0.36, NZ + 0.07)]), leave = new T.CatmullRomCurve3([V(TX, 0.36, TZ + 0.02), V(0.35, 0.62, 0.3), V(0.1, 0.85, -0.55), V(-0.75, 0.9, -0.65), V(-0.9, 0.75, 0.05), V(-0.75, 0.6, 0.7), V(-2.2, 0.95, 2.0)])
    act('birds', g, {
      seconds: 15.5,
      cues: [...[0.8, 1.3, 1.9].map((q, i): Cue => [q, () => sound.tune(['88:.2 91:.2 86:.3', '91:.15 89:.15 93:.3', '86:.2 90:.2 88:.3'][i], { bpm: 190, voice: 'glass', vol: 0.1 })]), [2.75, () => { sound.glide(500, 160, { dur: 0.3, vol: 0.14 }); sound.note(76, { voice: 'wood', dur: 0.3, vol: 0.14 }) }], [5.7, () => sound.note(91, { voice: 'bell', dur: 0.8, vol: 0.13 })], [6.7, () => sound.note(96, { voice: 'wood', dur: 0.06, vol: 0.25 })], [7.3, () => sound.hiss({ from: 400, to: 1400, dur: 0.3, vol: 0.1 })], [7.75, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 180, voice: 'brass', vol: 0.13 }); sparks.burst(out(BX, 0.6, BZ), { n: 40, colors: ['#ffe25a', '#e8742c', '#ffffff', '#6fb0d8'], up: 1.6, speed: 0.9 }) }], [10.3, () => sound.hiss({ from: 700, to: 1500, dur: 0.6, vol: 0.09 })], [11.2, () => sound.tune('88:.2 91:.2 93:.4', { bpm: 190, voice: 'glass', vol: 0.11 })], [12.2, () => sound.hiss({ from: 500, to: 1000, dur: 2, vol: 0.08 })]],
      play(t) {
        const { b, body, flap } = robin; b.visible = t > 0.5 && t < 14; const fly = (c: T.CatmullRomCurve3, k: number) => { const p = c.getPointAt(Math.min(1, k)), d = c.getTangentAt(Math.min(0.999, k)); b.position.copy(p); b.rotation.set(0, Math.atan2(-d.z, d.x), Math.asin(d.y) * 0.6, 'YXZ') }
        const tangle = hold(t, 2.8, 2.95, 4, 4.3), carry = ramp(t, 4.3, 5.2); body.rotation.set(0, 0, 0)
        if (t < 2.8) { fly(come, ramp(t, 0.5, 2.8)); flap(1, t) } else if (t < 10.2) { b.position.set(lerp(NX - 0.02, TX, carry), lerp(0.34, 0.345, carry) + 0.1 * Math.sin(carry * Math.PI) + 0.012 * boing(t, 6.7, 22, 5), lerp(NZ + 0.05, TZ + 0.02, carry)); b.rotation.set(0, -0.75, 0); body.rotation.z = 2.7 * tangle; body.rotation.x = 0.25 * Math.sin(t * 11) * tangle; flap(0.5 * tangle * Math.abs(Math.sin(t * 6)), t) } else { fly(leave, ramp(t, 10.2, 13.9)); flap(1, t) }
        const proud = hold(t, 7.5, 7.9, 9.8, 10.1); body.scale.set(1 + 0.12 * proud, 1 + 0.25 * proud, 1 + 0.22 * proud); if (proud > 0) body.rotation.z = 0.22 * proud; ring.visible = t > 6.7
        mesh.rotation.x = -0.32 * boing(t, 2.8, 14, 2.2); mesh.position.z = -0.05 * hold(t, 2.75, 2.85, 4.1, 4.4); loose.visible = t > 5.4 && t < 6.7; { const k = ramp(t, 6, 6.65); loose.position.set(lerp(TX - 0.12, TX + 0.02, k), lerp(0.42, 0.2, k), TZ + 0.1); loose.rotation.y = t * 3 * (1 - k); loose.scale.setScalar(Math.max(0.01, pop(part(t, 5.4, 5.75)))) }
        board.rotation.x = Math.PI * (ramp(t, 7.2, 7.7) + ramp(t, 14.4, 15.1))
        crew.forEach(({ d, arms }, i) => { d.position.set(CP[i][0], 0.012, CP[i][1]); d.rotation.y = [0, -1.5, 2.4, 2.9][i]; let j = hold(t, 7.7 + i * 0.05, 7.9 + i * 0.05, 9.6, 9.9), wave = hold(t, 10.6, 10.9, 13, 13.4); if (!i) { const go: [number, number] = [NX - 0.14, NZ + 0.17]; if (t > 3 && t < 5.3) { if (t < 3.7) stroll(d, t, CP[0], go, 3, 3.7, 0.012); else if (t < 4.3) { d.position.set(go[0], 0.012, go[1]); d.rotation.y = 2.3 } else stroll(d, t, go, CP[0], 4.3, 5.2, 0.012) } const work = hold(t, 3.7, 3.9, 6.8, 7.1); arms.forEach((a) => a.rotation.set(-1.45 * work - 2.7 * j - 2.4 * wave, 0, 0)) } else arms.forEach((a, s) => a.rotation.set(-2.8 * j - (s ? 2.6 * wave : 0), 0, (s ? 1 : -1) * 0.3 * Math.sin(t * 9) * (j + wave))); d.position.y += 0.07 * Math.abs(Math.sin(t * 9 + i)) * j })
        // Now the others dare to go as well.
        flock.forEach((f, i) => { const k = part(t, 10.9 + 0.09 * i, 13.9 + 0.08 * i); f.b.visible = k > 0 && k < 1; f.b.position.set(lerp(2.2, -2.8, k) + (dice(i, 1) - 0.5) * 0.9, 0.48 + 0.5 * dice(i, 3) + 0.06 * Math.sin(k * 9 + i), lerp(-2.6, 2.3, k) + (dice(i, 6) - 0.5) * 0.9); f.b.rotation.y = Math.PI + 0.77; f.flap(1, t + i) })
      },
      idle() { robin.b.visible = loose.visible = false; flock.forEach((f) => (f.b.visible = false)) },
      focus: 0.074, look: [0.02, 0.62, 0.15], walk: [[0, 0, 24], [10, 0, 24], [12, 0, 22, 1.3], [15, 0, 24]], photo: 8.6,
    })
  }
}
