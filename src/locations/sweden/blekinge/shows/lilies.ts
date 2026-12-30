import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { beat, chord, crowd, onLand, pen } from '@/engine/stagecraft'
import { ground } from '../ground'
import { beech, oak } from '../models'
import { NAME, UP, V, along, hush } from '../stage'

export const title = 'That was not a stone'

/** One thing after the other in a flat list of corners, with a colour each: petals are thin, and there are thousands. */
function lily() {
  const pos: number[] = [], hue: number[] = [], tri = (c: T.Color, ...v: number[][]) => v.forEach((p) => { pos.push(...p); hue.push(c.r, c.g, c.b) })
  for (const [n, long, wide, rise, y, c, tip, off] of [[9, 0.15, 0.036, 0.35, 0.012, '#b01838', '#e4607c', 0], [8, 0.115, 0.032, 0.8, 0.018, '#c42448', '#ec7a92', 0.35], [6, 0.075, 0.025, 1.4, 0.022, '#d83a5e', '#f6a8b6', 0.1]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * TAU + off, at = (r: number, s: number, h: number) => [Math.cos(a) * r - Math.sin(a) * s, y + h, Math.sin(a) * r + Math.cos(a) * s], h = long * rise, root = [0, y, 0], l = at(long * 0.55, wide, h * 0.45), r = at(long * 0.55, -wide, h * 0.45), m = at(long * 0.55, 0, h * 0.28), e = at(long, 0, h), dark = new T.Color(c), pale = new T.Color(tip); tri(dark, root, m, l); tri(dark, root, r, m); tri(pale, l, m, e); tri(pale, m, r, e) }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(hue, 3)); g.computeVertexNormals(); return g
}
/** A frog that faces +z, about .3 long. Its legs fold and unfold, and its throat can blow up. */
function frog(kit: Kit, p: T.Object3D, c: string) {
  const g = kit.live(p); kit.ball(g, c, 0.085, 0, 0.075, 0, 0.066, 0.11); kit.ball(g, '#e9edb8', 0.07, 0, 0.056, 0.03, 0.048, 0.085); kit.ball(g, c, 0.074, 0, 0.105, 0.08, 0.05, 0.062); for (const s of [-1, 1]) { kit.ball(g, c, 0.031, s * 0.045, 0.15, 0.085); kit.ball(g, '#f4e27a', 0.021, s * 0.051, 0.157, 0.1); kit.ball(g, '#14161a', 0.012, s * 0.055, 0.16, 0.115); kit.rod(g, c, [s * 0.06, 0.07, 0.06], [s * 0.09, 0.005, 0.1], 0.016); kit.ball(g, c, 0.026, s * 0.094, 0.006, 0.112, 0.007, 0.03) } kit.box(g, '#4d6a2a', 0.08, 0.005, 0.01, 0, 0.09, 0.138)
  const legs = [-1, 1].map((s) => { const l = kit.live(g, s * 0.07, 0.055, -0.06); kit.ball(l, c, 0.032, s * 0.018, 0.0, 0.01, 0.035, 0.06); kit.rod(l, c, [s * 0.02, 0.01, 0.05], [s * 0.035, -0.045, -0.04], 0.015); kit.ball(l, c, 0.024, s * 0.045, -0.05, 0.0, 0.007, 0.042); return l }), throat = kit.live(g, 0, 0.07, 0.115); kit.ball(throat, '#f4f2cf', 0.05, 0, 0, 0)
  return { g, legs, throat }
}
/** The front half of a bison, which is most of it. It looks along +z. */
function bison(kit: Kit, p: T.Object3D, s = 1) {
  const g = kit.live(p), fur = '#5e3d28', dark = '#3d271b', pale = '#7a5236'; kit.ball(g, fur, 0.5, 0, 0.1, -0.5, 0.52, 0.55); kit.ball(g, pale, 0.33, 0, 0.42, -0.42, 0.26, 0.36); kit.ball(g, fur, 0.34, 0, 0.12, -0.85, 0.36, 0.5)
  const head = kit.live(g, 0, 0.2, -0.02); kit.ball(head, dark, 0.25, 0, 0.05, -0.05, 0.26, 0.22); kit.ball(head, fur, 0.19, 0, -0.06, 0.13, 0.17, 0.2); kit.ball(head, pale, 0.2, 0, 0.21, 0.0, 0.11, 0.15); kit.ball(head, '#2a1c16', 0.115, 0, -0.1, 0.27, 0.09, 0.07); for (const e of [-1, 1]) { kit.ball(head, '#120d0b', 0.022, e * 0.05, -0.085, 0.332, 0.018, 0.012); kit.ball(head, '#f3ead8', 0.034, e * 0.165, 0.07, 0.145); kit.ball(head, '#17110f', 0.022, e * 0.172, 0.072, 0.17); const ear = kit.ball(head, fur, 0.085, e * 0.29, 0.06, -0.03, 0.035, 0.045); ear.rotation.z = e * -0.35; kit.tube(head, '#e8dcc4', [[e * 0.2, 0.17, -0.02], [e * 0.31, 0.22, 0], [e * 0.33, 0.33, 0.02], [e * 0.27, 0.41, 0.03]], 0.03) }
  const jaw = kit.live(head, 0, -0.15, 0.12); kit.ball(jaw, dark, 0.12, 0, -0.01, 0.06, 0.06, 0.14); kit.cone(jaw, dark, 0.11, 0.26, 0, -0.04, 0, 8).rotation.x = Math.PI; g.scale.setScalar(s); return { g, head, jaw }
}

export default defineFinale({
  text: 'The red water lilies at Eriksberg come from a lake much further north. They were planted here in the 1940s as a spare, in case something happened to the first ones. Bison live around the lake. They weigh up to 900 kilos, and move surprisingly quietly.',
  source: 'https://eriksberg.se/en/animals-and-flora/',

  // Frogs hop from leaf to leaf, and where they land a red lily opens. The last one jumps onto a brown stone, and the stone gets up. Seen from the north, over a lake that is only there for this.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(); hush(stage, true)
    const Y = 0.92, CX = 1, CZ = -10.05, name = onLand(stage, NAME, () => Y + 0.012, { at: [CX, CZ - 0.2], wide: 13.3, yaw: 180 }), line = pen(name.strokes, 0.1)
    const SOLO = [1.5, 2.15, 2.7], GO = 3.3, RISE = 11.5, EAT = 13.5, CROAK = 14.35, BLOOM = 15.3, CALVES = 16.1, END = 19

    // ---------- the lake ----------
    const shore = (wide: number, deep: number, seed: number): P2[] => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU, e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55, k = 1 + 0.03 * (dice(i, seed) - 0.5); return [CX + (e(Math.cos(a)) * wide * (1 + (k - 1) * 0.5)) / 2, CZ + (e(Math.sin(a)) * deep * k) / 2] })
    kit.area(root, '#8f9a70', shore(16.4, 4.1, 1), { y: 0.05, h: 0.62 }); kit.area(root, '#86b850', shore(16.1, 3.95, 2), { y: 0.05, h: Y - 0.085 }); kit.area(root, '#c9b98a', shore(15.75, 3.68, 3), { y: 0.05, h: Y - 0.065 }); kit.area(root, kit.water('#23566a', '#5f9a96'), shore(15.6, 3.56, 4), { y: 0.3, h: Y - 0.3 })
    // A few trees of the map stand in the water. They get a tussock each.
    const TUSSOCKS = [[5.30, -8.46], [4.72, -8.36], [4.16, -8.60], [3.46, -8.42], [3.63, -8.74], [6.45, -8.65], [7.19, -8.65]]; TUSSOCKS.forEach(([x, z], i) => { kit.ball(root, ['#86b850', '#7aa84a'][i % 2], 0.17 + 0.05 * dice(i, 2), x, Y, z, 0.055, 0.13); for (let j = 0; j < 4; j++) kit.rod(root, '#5f8f3e', [x + 0.12 * Math.cos(j * 1.7), Y, z + 0.09 * Math.sin(j * 1.7)], [x + 0.15 * Math.cos(j * 1.7), Y + 0.15 + 0.03 * j, z + 0.1 * Math.sin(j * 1.7)], 0.009) })
    const edge = shore(15.9, 3.82, 2); edge.forEach(([x, z], i) => { for (let j = 0; j < 5; j++) { const [x2, z2] = edge[(i + 1) % 30], k = (j + dice(i, j)) / 5, a = lerp(x, x2, k), b = lerp(z, z2, k), h = 0.13 + 0.16 * dice(i, j + 5); kit.rod(root, ['#5f8f3e', '#7aa84a', '#4f7f3a'][j % 3], [a, Y - 0.04, b], [a + 0.05 * (dice(i, j + 9) - 0.5), Y + h, b], 0.009); if (dice(i, j + 3) > 0.72) kit.rod(root, '#6b4429', [a, Y + h - 0.03, b], [a, Y + h + 0.05, b], 0.018) } })
    for (const [x, z, h, i] of [[-6.95, -9.3, 0.5, 0], [-6.95, -10.4, 0.42, 1], [8.98, -9.3, 0.5, 2], [8.95, -10.2, 0.42, 3]] as const) (i % 2 ? beech : oak)(kit, root, x, z, Math.max(land.floor(x, z), 0.4), h, i)

    // ---------- leaves: those of the name, and all the others ----------
    const marks = along(name.strokes, line.starts, 0.088).map((m, i) => ({ ...m, p: name.put(m.x + 0.012 * (dice(i, 1) - 0.5), m.y + 0.012 * (dice(i, 2) - 0.5)) })), free: T.Vector3[] = []
    for (let i = 0; i < 2600 && free.length < 330; i++) { const p = V(CX + (dice(i, 1) - 0.5) * 14.9, Y + 0.01, CZ + (dice(i, 2) - 0.5) * 3.2); if ((Math.abs(p.x - CX) / 7.65) ** 3.6 + (Math.abs(p.z - CZ) / 1.63) ** 3.6 > 1 || TUSSOCKS.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 0.32) || marks.some((m) => m.p.distanceTo(p) < 0.27) || free.some((f) => f.distanceTo(p) < 0.27)) continue; free.push(p) }
    const leaf = new T.CircleGeometry(1, 14, 0.22, TAU - 0.44).rotateX(-Math.PI / 2), pads = crowd(root, leaf, marks.length + free.length, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, side: T.DoubleSide })), flowers = crowd(root, lily(), marks.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide, emissive: '#5a0a1c', emissiveIntensity: 0.35 })); pads.mesh.receiveShadow = true
    marks.forEach((_, i) => pads.tint(i, ['#5f9a48', '#6fa84e', '#548c44'][i % 3])); free.forEach((_, i) => pads.tint(marks.length + i, ['#5f9a48', '#6fa84e', '#548c44', '#8a8f4a', '#7d5a48'][Math.floor(dice(i, 6) * 5)]))
    const petal = lily(), crown = [0, 1, 2].map(() => { const g = kit.live(root), m = new T.Mesh(petal, flowers.mesh.material as T.Material), l = new T.Mesh(leaf, new T.MeshStandardMaterial({ color: '#6fa84e', roughness: 0.6, side: T.DoubleSide })); m.userData.keep = l.userData.keep = true; l.scale.setScalar(0.17); g.add(m, l); return { g, m } })

    // ---------- eight frogs, one for each letter. They land on every third leaf or so ----------
    const COLORS = ['#6fb03a', '#8abf3f', '#5a9e44', '#a3b83a', '#6fb03a', '#4f9a56', '#8abf3f', '#5fa83a'], frogs = COLORS.map((c) => frog(kit, root, c)), SIZE = 1.25, routes = COLORS.map((_, l) => { const own = marks.map((m, i) => ({ m, i })).filter((e) => e.m.letter === l), stops: { p: T.Vector3; t: number; i: number }[] = []; let k = 0; while (k < own.length) { stops.push({ p: own[k].m.p, t: 0, i: own[k].i }); if (k === own.length - 1) break; const next = Math.min(own.length - 1, k + 3); k = own[next].m.stroke !== own[k].m.stroke ? own.findIndex((e) => e.m.stroke === own[k].m.stroke + 1) : next } const t0 = l ? GO + 0.35 + l * 0.17 : GO, t1 = 9.9 + l * 0.14; stops.forEach((s, j) => { s.t = l ? lerp(t0, t1, j / (stops.length - 1)) : j < 3 ? SOLO[j] : lerp(t0 + 0.2, t1, (j - 3) / (stops.length - 4)) }); return stops })
    const opened = marks.map(() => 99), HOP = 0.3; routes.forEach((r) => r.forEach((s, j) => { for (let i = s.i; i < (r[j + 1]?.i ?? s.i + 1); i++) opened[i] = s.t + (i - s.i) * 0.09 }))
    // A bank to come from: the one closest to where they start.
    const BANK = routes.map((r) => V(r[0].p.x + 0.4, Y + 0.02, CZ - 1.98)), first = routes[0][0].p, LASTP = routes[7][routes[7].length - 1], STONE = V(LASTP.p.x - 0.62, Y, LASTP.p.z + 0.02)
    const BANK0 = V(first.x + 0.42, Y + 0.02, first.z - 0.42), mother = bison(kit, root, 1.15), twins = [0, 1].map(() => bison(kit, root, 0.58)), TW = [V(STONE.x - 0.3, 0, STONE.z - 0.92), V(STONE.x + 0.95, 0, STONE.z - 0.42)]
    const ringG = new T.RingGeometry(0.86, 1, 30).rotateX(-Math.PI / 2), rings = crowd(root, ringG, 40, new T.MeshBasicMaterial({ color: '#cfe8e4', transparent: true, opacity: 0.55, depthWrite: false })), drops = crowd(root, new T.IcosahedronGeometry(1, 0), 40, new T.MeshStandardMaterial({ color: '#d5eff0', roughness: 0.2 }))
    const q = new T.Quaternion(), tilt = new T.Quaternion(), p = V(), v = V(), bud = new T.Color('#4c5c26'), on = new T.Color('#ffffff'), c = new T.Color(), NOTES = [62, 64, 67, 69, 71, 74, 76, 79, 81, 83]
    const croak = (at: number, f = 1, vol = 1): Cue => [at, () => { for (const d of [0, 0.13]) { sound.glide(170 * f, 120 * f, { dur: 0.1, vol: 0.075 * vol, type: 'sawtooth', delay: d }) } }]
    const mid: [number, number, number] = [CX, Y, CZ - 0.1], north = 180
    return {
      seconds: END,
      cues: [
        croak(0.45), croak(1.0, 1.05), ...SOLO.map((t, i): Cue => [t, () => { sound.note([67, 71, 74][i], { voice: 'glass', dur: 0.8, vol: 0.12 }); sound.note([43, 47, 50][i], { voice: 'wood', dur: 0.1, vol: 0.14 }) }]), ...[0, 1, 2, 3, 4, 5].map((i) => croak(2.95 + i * 0.07, 0.8 + 0.12 * i, 0.5)),
        ...routes.flatMap((r, l) => r.filter((_, j) => !(l === 0 && j < 3) && j % 2 === l % 2).map((s, j): Cue => [s.t, () => sound.note(NOTES[(l + j * 2) % 10], { voice: j % 2 ? 'glass' : 'wood', dur: 0.35, vol: 0.055 })])), ...beat(GO + 0.1, 0.46, 15, (i) => sound.note([43, 50, 47, 50, 45, 52, 48, 50][i % 8], { voice: 'wood', dur: 0.16, vol: 0.13 })), chord(sound, 10.95, [55, 62, 67, 71], { dur: 0.9, vol: 0.03 }),
        [RISE - 0.1, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.2 })], [RISE + 0.3, () => { sound.glide(62, 88, { dur: 1.2, vol: 0.18, type: 'triangle' }); sound.hiss({ from: 300, to: 1200, dur: 1.1, vol: 0.16 }) }], [RISE + 1.5, () => sound.glide(130, 70, { dur: 0.7, vol: 0.1, type: 'sawtooth' })],
        [EAT + 0.12, () => sound.note(86, { voice: 'wood', dur: 0.05, vol: 0.16 })], ...beat(EAT + 0.3, 0.22, 4, () => sound.hiss({ from: 1500, to: 800, dur: 0.09, vol: 0.1 })), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => croak(CROAK + (i % 4) * 0.05, 0.75 + 0.1 * i, 0.8)), [CROAK + 0.55, () => sound.glide(90, 60, { dur: 0.25, vol: 0.1, type: 'triangle' })],
        [BLOOM, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'glass', vol: 0.12 }) }], ...[0, 1].map((i): Cue => [CALVES + i * 0.35, () => { sound.glide(150 + i * 40, 230 + i * 50, { dur: 0.3, vol: 0.07, type: 'triangle' }); sound.hiss({ from: 500, to: 1600, dur: 0.4, vol: 0.09 }); sparks.burst([TW[i].x, Y + 0.05, TW[i].z], { n: 14, colors: ['#ffffff', '#bfe0de'], up: 1.1, speed: 0.5, size: 0.035 }) }]), ...beat(17.0, 0.4, 4, (i) => { sound.glide(170 * [1, 1.12, 1.26, 1][i], 125 * [1, 1.12, 1.26, 1][i], { dur: 0.12, vol: 0.06, type: 'sawtooth' }); sound.note([67, 71, 74, 79][i], { voice: 'glass', dur: 0.6, vol: 0.08 }); sound.note([43, 47, 50, 43][i], { voice: 'wood', dur: 0.2, vol: 0.14 }) }), chord(sound, 18.2, [43, 55, 62, 67, 71], { dur: 0.75, vol: 0.035 }),
      ],
      shots: [{ at: 0, turn: north - 14, pitch: 24, near: 0.06, target: [first.x - 0.1, Y + 0.08, first.z - 0.1] }, { at: 2.9, turn: north - 8, pitch: 26, near: 0.065, target: [first.x - 0.1, Y + 0.05, first.z + 0.35] }, { at: 4.6, turn: north - 4, pitch: 32, near: 0.13, target: [first.x - 1.2, Y, CZ - 0.3] }, { at: 7.6, turn: north, pitch: 46, near: 0.36, target: [2.2, Y, CZ] }, { at: 9.4, turn: north, pitch: 49, near: 0.42, target: mid }, { at: 10.6, turn: north, pitch: 49, near: 0.42, target: mid }, { at: RISE + 0.1, turn: north + 6, pitch: 26, near: 0.1, target: [STONE.x + 0.3, Y + 0.25, STONE.z - 0.1] }, { at: EAT + 0.2, turn: north + 5, pitch: 22, near: 0.085, target: [STONE.x + 0.2, Y + 0.36, STONE.z - 0.2] }, { at: CALVES - 0.1, turn: north + 4, pitch: 23, near: 0.085, target: [STONE.x + 0.15, Y + 0.38, STONE.z - 0.2] }, { at: CALVES + 0.75, turn: north + 3, pitch: 27, near: 0.12, target: [STONE.x + 0.3, Y + 0.25, STONE.z - 0.2] }, { at: 18.0, turn: north, pitch: 47, near: 0.41, target: [CX - 0.2, Y, CZ - 0.1] }, { at: END, turn: north, pitch: 47, near: 0.42, target: [CX - 0.2, Y, CZ - 0.1] }],
      light: (t) => ({ night: 0, sky: ['#7fb4d8', '#ffe2b0'], sun: '#ffd08a', much: 0.7 * hold(t, 0, 0.8, END - 0.6, END) }),
      play(t) {
        // ---------- leaves and flowers ----------
        const heave = (a: T.Vector3) => { const r = Math.hypot(a.x - STONE.x, a.z - STONE.z), k = t - RISE - 0.5 - r * 0.28; return k > 0 && k < 2 ? 0.05 * Math.sin(k * 9) * Math.exp(-k * 2) * Math.exp(-r * 0.22) : 0 }
        marks.forEach((m, i) => { const k = part(t, opened[i], opened[i] + 0.5), press = -0.02 * Math.exp(-Math.abs(t - opened[i]) * 7); p.copy(m.p); p.y += heave(m.p); const y = p.y + press; q.setFromAxisAngle(UP, dice(i, 4) * TAU); p.y = y; pads.put(i, p, q, 0.115 + 0.02 * dice(i, 5))
          const eaten = i === LASTP.i ? ramp(t, EAT, EAT + 0.2) : 0, open = pop(k), wide = lerp(0.28, 1.12 * open, Math.min(1, k * 4)), tall = lerp(0.75, 1.15, k); p.y += 0.006; if (eaten) p.lerp(v.set(STONE.x + 0.2, Y + 0.24, STONE.z - 0.45), eaten); flowers.put(i, p, q, eaten >= 1 ? 0 : v.set(wide, tall, wide)); flowers.mesh.setColorAt(i, c.copy(bud).lerp(on, Math.min(1, k * 3))) })
        free.forEach((f, i) => { p.copy(f); p.y += heave(f) + 0.003 * Math.sin(t * 1.6 + f.x * 3); q.setFromAxisAngle(UP, dice(i, 7) * TAU); const near = Math.hypot(f.x - STONE.x, f.z - STONE.z - 0.35), gone = near < 0.75 ? ramp(t, RISE + 0.2, RISE + 0.6) : 0; pads.put(marks.length + i, p, q, (0.1 + 0.06 * dice(i, 8)) * (1 - gone)) }); pads.send(); flowers.send()

        // ---------- the mother ----------
        const up = ramp(t, RISE + 0.15, RISE + 1.35), low = Y - 0.545, chew = hold(t, EAT + 0.25, EAT + 0.3, CROAK + 0.1, CROAK + 0.15) + hold(t, CROAK + 0.9, CROAK + 1.0, END, END + 1) * 0.6, dip = hold(t, EAT - 0.35, EAT + 0.02, EAT + 0.08, EAT + 0.45), stop = hold(t, CROAK, CROAK + 0.15, CROAK + 0.8, CROAK + 1.1)
        mother.g.visible = true; mother.g.position.set(STONE.x, lerp(low, Y - 0.05, up) + (up > 0.9 ? 0.012 * Math.sin(t * 2) : 0), STONE.z + 0.12); mother.g.rotation.set(0, Math.PI - 0.12, 0); mother.head.rotation.set(0.1 + 0.42 * dip - 0.12 * stop, -0.55 * dip + 0.35 * hold(t, CALVES + 0.2, CALVES + 0.5, END - 1.2, END - 0.8), 0.12 * hold(t, RISE + 1.4, RISE + 1.6, EAT - 0.4, EAT - 0.2) + 0.03 * Math.sin(t * 14) * chew); mother.jaw.position.set(0.035 * Math.sin(t * 14) * chew, -0.15 - 0.02 * Math.abs(Math.cos(t * 14)) * chew - 0.05 * dip, 0.12)
        mother.g.updateMatrixWorld(true); const top = v.set(0, 0.315, 0.02).applyMatrix4(mother.head.matrixWorld).clone()
        const wear = crown[0], bloom = ramp(t, BLOOM, BLOOM + 0.1) * pop(part(t, BLOOM, BLOOM + 0.45)); wear.g.position.copy(mother.head.localToWorld(v.set(0, 0.31, -0.06))); wear.g.rotation.set(-0.1, Math.PI, 0.12 * boing(t, BLOOM, 14, 4)); wear.g.scale.setScalar(1.35); wear.g.visible = up > 0.1; wear.m.scale.set(0.3 + 1.05 * bloom, 0.8 + 0.4 * bloom, 0.3 + 1.05 * bloom)
        twins.forEach((b, i) => { const k = pop(part(t, CALVES + i * 0.35, CALVES + 0.55 + i * 0.35)), k2 = part(t, CALVES + i * 0.35, CALVES + 0.3 + i * 0.35); b.g.visible = k2 > 0; b.g.position.set(TW[i].x, lerp(Y - 0.45, Y - 0.03, k) + 0.01 * Math.sin(t * 2.4 + i), TW[i].z + 0.1); b.g.rotation.set(0, Math.PI + (i ? -0.35 : 0.35), 0); b.head.rotation.set(0, 0.3 * Math.sin(t * 2.2 + i * 2), 0.1 * Math.sin(t * 3 + i)); b.jaw.position.y = -0.15; b.g.updateMatrixWorld(true); const w = crown[i + 1]; w.g.visible = k2 > 0; w.g.position.copy(b.head.localToWorld(v.set(0, 0.32, 0))); w.g.rotation.set(0, 1 + i, (i ? -1 : 1) * 0.2); w.g.scale.setScalar(0.95); w.m.scale.setScalar(1) })

        // ---------- the frogs ----------
        let ring = 0; const all = hold(t, CROAK, CROAK + 0.08, CROAK + 0.3, CROAK + 0.45)
        frogs.forEach((f, l) => {
          const r = routes[l], arrive = l ? r[0].t : -1; let air = 0, from: T.Vector3, to: T.Vector3, k = 1; const j = r.findLastIndex((s) => s.t <= t)
          if (j < 0 && !l) { from = BANK0; to = first; k = part(t, SOLO[0] - 0.35, SOLO[0]); air = 0.3 } else if (j < 0) { from = BANK[l]; to = r[0].p; k = part(t, arrive - 0.55, arrive); air = 0.55 }
          else if (j < r.length - 1) { from = r[j].p; to = r[j + 1].p; const gap = r[j + 1].t - r[j].t, d = Math.min(HOP, gap * 0.8); k = part(t, r[j + 1].t - d, r[j + 1].t); air = 0.13 + 0.12 * from.distanceTo(to) }
          else if (l === 7) { from = r[j].p; to = top; k = part(t, RISE - 0.35, RISE - 0.02); air = 0.3 } else { from = to = r[j].p; k = 1 }
          p.lerpVectors(from, to, k); if (l === 7 && k >= 1) p.copy(top); p.y += air * hop(k, 0, 1) + (k <= 0 || k >= 1 ? 0.012 : 0) + (j >= 0 && l !== 7 ? heave(p) : 0); f.g.position.copy(p); const jump = k > 0 && k < 1
          const cheer = t > 17 ? Math.max(0, hop((t - 17) % 0.4, 0, 0.3)) * 0.13 : 0; f.g.position.y += l === 7 ? cheer * 0.6 : cheer
          let yaw = Math.PI + (l - 3.5) * 0.02; if (jump || (j >= 0 && j < r.length - 1 && from !== to)) yaw = Math.atan2(to.x - from.x, to.z - from.z); else if (j < 0 && !l) yaw = Math.PI - 0.5; if (t > RISE + 0.5 && l < 7) yaw = lerp(yaw, Math.atan2(STONE.x - p.x, STONE.z - p.z) , ramp(t, RISE + 0.6, RISE + 0.9) * (1 - ramp(t, 16.6, 16.9))); if (l === 7 && k >= 1) yaw = Math.PI - 0.12
          f.g.rotation.set(jump ? lerp(-0.6, 0.45, k) : 0, yaw, 0, 'YXZ'); const s = SIZE * (1 + 0.05 * Math.sin(t * 5 + l)); f.g.scale.set(s, SIZE, s); f.legs.forEach((g) => (g.rotation.x = jump ? 1.1 * Math.sin(k * Math.PI) : 0))
          const sing = Math.max(!l ? hold(t, 0.42, 0.5, 0.62, 0.75) + hold(t, 0.97, 1.05, 1.17, 1.3) : 0, all, hold(t, 2.9 + l * 0.07, 2.98 + l * 0.07, 3.1 + l * 0.07, 3.2 + l * 0.07), t > 17 ? hop((t - 17) % 0.4, 0.05, 0.38) : 0); f.throat.visible = sing > 0.03; f.throat.scale.setScalar(Math.max(0.05, sing * 1.25))
          // A ring on the water for every landing.
          if (j >= 0) for (let b = 0; b < 3 && j - b >= 0; b++) { const age = t - r[j - b].t; if (age < 0.9 && ring < 34) rings.put(ring++, v.copy(r[j - b].p).setY(Y + 0.006), q.identity(), 0.14 + 0.5 * age) }
        })
        for (let i = 0; i < 4 && ring < 39; i++) { const age = t - RISE - 0.4 - i * 0.4; if (age > 0 && age < 2) rings.put(ring++, v.set(STONE.x, Y + 0.007, STONE.z + 0.2), q.identity(), 0.45 + 0.36 * age) } while (ring < 40) rings.put(ring++, STONE, q, 0); rings.send()
        // Water runs off her.
        tilt.identity(); for (let i = 0; i < 40; i++) { const age = ((t - RISE) * 1.5 + dice(i, 1)) % 1, wet = hold(t, RISE + 0.4, RISE + 0.7, RISE + 1.5, RISE + 2.4), a = Math.PI + (dice(i, 2) - 0.5) * 3.6, r = 0.36 + 0.2 * dice(i, 3); drops.put(i, p.set(STONE.x + Math.sin(a) * r, Math.max(Y, lerp(mother.g.position.y + 0.45, Y, age * age)), STONE.z + 0.1 + Math.cos(a) * r * 0.9), tilt, wet * (age < 0.95 ? 0.022 : 0)) } drops.send()
      },
    }
  },
})
