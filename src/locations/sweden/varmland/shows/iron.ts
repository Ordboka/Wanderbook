import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, blanket, chord, onLand } from '@/engine/stagecraft'
import { NAME, floor, fog, quiet, worker } from '../stage'

export const title = 'The iron and the pancakes'
const AT: [number, number] = [11.25, -2.3], WIDE = 7.6

export default defineFinale({
  text: 'The men who burned charcoal for the ironworks lived in huts in the forest, where milk and eggs did not keep. So they made a pancake without either: flour, water, salt and plenty of pork. It is called kolbulle, a charcoal bun, and people still fry it over open fires.',
  source: 'https://sv.wikipedia.org/wiki/Kolbulle',

  // Night in the ironmaking forest. The charcoal burner stamps on his smoking stack, the charcoal goes into the furnace, and out comes the name. It would be a pity to waste all that heat.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, TIP = 3.1, TAP = 4.2, RUN = 4.5, FULL = 9.9, DOTS = 10.1, FRY = 11.9, FLIP = 14.2, CAUGHT = 15.05, END = 19.2
    quiet(stage, 8.9, 15, -9, 8)
    // The casting floor is raked level, or the iron would run the wrong way. Towards its edge it comes down to the ground.
    const CX = 11.55, CZ = 0.2, W = 4.2, D0 = 17.2, SAND = 0.03, known = new Map<string, number>(), knot = (i: number, j: number) => { const id = `${i},${j}`; let y = known.get(id); if (y === undefined) { let sum = 0, n = 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (a * a + b * b < 18) { sum += floor(i * 0.25 + a * 0.2, j * 0.25 + b * 0.2); n++ } known.set(id, (y = sum / n + 0.09)) } return y }
    const raked = (x: number, z: number) => { const i = Math.floor(x * 4), j = Math.floor(z * 4), u = x * 4 - i, v = z * 4 - j; return lerp(lerp(knot(i, j), knot(i + 1, j), u), lerp(knot(i, j + 1), knot(i + 1, j + 1), u), v) }, bed = (x: number, z: number) => { const e = Math.hypot((x - CX) / (W / 2), (z - CZ) / (D0 / 2)); return e > 1 ? floor(x, z) : Math.max(floor(x, z) - 0.01, lerp(raked(x, z), floor(x, z), ramp(e, 0.82, 1))) }
    const top = (x: number, z: number) => bed(x, z) + SAND, own = {
      // Iron comes in at the foot of a letter and has to find its way up.
      V: [0.7, (p: (...q: [number, number][]) => T.Path) => [p([0.35, 0], [0, 1]), p([0.35, 0], [0.7, 1])]], L: [0.52, (p: (...q: [number, number][]) => T.Path) => [p([0, 0], [0, 1]), p([0, 0], [0.52, 0])]],
    } as never, name = onLand(stage, NAME, top, { at: AT, wide: WIDE, yaw: 90, own }), S = name.size, put = (x: number, y: number, z = 0) => name.put(x, y, z)
    const sand = new T.MeshStandardMaterial({ color: '#4b4038', roughness: 1 }); blanket(root, sand, bed, { at: [CX, CZ], wide: W, deep: D0, over: SAND, rim: 18.6 }).spread(1)

    // ---------- the main channel under the name, and a side channel to every letter ----------
    const X0 = -name.wide / 2 - 0.62, X1 = name.wide / 2 - 0.05, LOW = -0.78, dots = name.strokes.filter((s) => s.long < 0.1), lines = name.strokes.filter((s) => s.long > 0.1)
    const straight = (a: [number, number], b: [number, number]): Stroke => { const c = new T.LineCurve(new T.Vector2(...a), new T.Vector2(...b)); return { letter: 0, long: c.getLength(), at: (k: number) => c.getPoint(k), way: () => c.getTangent(0) } }, at = (x: number) => lerp(RUN, FULL - 1.5, part(x, X0, X1))
    const glow = () => { const m = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }); return m }, mould = (color: string) => new T.MeshStandardMaterial({ color, roughness: 1, side: T.DoubleSide })
    const main = straight([X0, LOW], [X1, LOW]), groove = mould('#2b2420'), feet = new Map<number, number>(); for (const s of lines) { const p = s.at(0); if (!feet.has(s.letter) && p.y < -0.45) feet.set(s.letter, p.x) }
    const flows: { b: ReturnType<typeof band>; m: T.MeshBasicMaterial; t0: number; long: number; speed: number; name: boolean }[] = [], flow = (s: Stroke, t0: number, speed: number, half: number, named: boolean) => { band(root, [s], [0], groove, { half: half + 0.028, z: 0.012, put }).shown(9e9); const m = glow(); flows.push({ b: band(root, [s], [0], m, { half, z: 0.022, put }), m, t0, long: s.long, speed, name: named }) }
    flow(main, RUN, main.long / (FULL - 1.5 - RUN), 0.05, false)
    for (const [, x] of feet) flow(straight([x, LOW], [x, -0.5]), at(x), 1.3, 0.04, false)
    const seen = new Map<number, number>(); for (const s of lines) { const x = feet.get(s.letter)!, first = at(x) + 0.22, n = seen.get(s.letter) ?? 0, foot = s.at(0).y < -0.45; seen.set(s.letter, n + 1); flow(s, foot ? first : first + 0.75 + 0.2 * n, 2.1, 0.078, true) }
    const drops = dots.map((s, i) => { const { x, y } = s.at(0.5), m = glow(), c = new T.Mesh(new T.CircleGeometry(0.1 * S, 20).rotateX(-Math.PI / 2), m), rim = new T.Mesh(new T.CircleGeometry(0.13 * S, 20).rotateX(-Math.PI / 2), groove); for (const [o, z] of [[c, 0.03], [rim, 0.018]] as const) { o.position.copy(put(x, y, z)); o.userData.keep = o.userData.live = o.userData.ghost = true; root.add(o) } return { c, m, p: put(x, y, 0.02), t: DOTS + 0.35 + i * 0.6 } })
    const fires = Array.from({ length: 9 }, (_, i) => kit.halo(root, '#ff8a2c', 2.0, ...put(lerp(-3.4, 3.4, i / 8), 0, 0.35).toArray() as [number, number, number], { always: true, strength: 1 }))
    // A glow has no edge, also where the ground is higher than it is.
    const bare = (h: T.Sprite) => { h.material.depthTest = false; return h }; fires.forEach(bare)
    const HOT = new T.Color('#fff3b0'), WARM = new T.Color('#ff9a24'), RED = new T.Color('#e2481c'), tone = (m: T.MeshBasicMaterial, age: number, breath: number) => { if (age < 1.2) m.color.lerpColors(HOT, WARM, ramp(age, 0, 1.2)); else m.color.lerpColors(WARM, RED, 0.75 * ramp(age, 1.2, 8)); m.color.multiplyScalar(1 + 0.05 * breath) }

    // ---------- the furnace ----------
    const F = V(12.15, 0, 2.75); F.y = top(F.x, F.z) - 0.03; const mill = kit.group(root, F.x, F.y, F.z)
    kit.disk(mill, '#8a7f74', 0.72, 1.05, 0, 0, 0, 0.6, 4).rotation.y = Math.PI / 4; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, y = 0.06 + 0.17 * Math.floor(i / 4), w = 0.5 - 0.075 * y; kit.box(mill, ['#9c9185', '#776d64', '#a89c8e'][i % 3], 0.05, 0.12, 0.2, s * (w - 0.01), y, ((i % 4 < 2 ? -1 : 1) * (0.12 + 0.1 * dice(i)))) }
    kit.box(mill, '#7a3f2e', 0.72, 0.5, 0.72, 0, 1.05, 0); kit.box(mill, '#4d3a30', 0.82, 0.05, 0.82, 0, 1.05, 0); kit.disk(mill, '#8f5a48', 0.27, 0.5, 0, 1.5, 0, 0.22, 14); kit.disk(mill, '#2a2024', 0.2, 0.01, 0, 2.0, 0, 0.2, 14)
    kit.box(mill, '#231a18', 0.34, 0.4, 0.06, 0, 0.0, -0.5); kit.cut(mill, '#b3a698', [[-0.23, 0], [-0.17, 0], [-0.17, 0.4], [0.17, 0.4], [0.17, 0], [0.23, 0], [0.23, 0.48], [-0.23, 0.48]], 0.1, 0, 0, -0.5)
    const mouth = kit.live(root, F.x, F.y + 0.12, F.z - 0.545); kit.box(mouth, kit.lit('#ffb03a'), 0.2, 0.16, 0.02, 0, -0.1, 0); bare(kit.halo(mouth, '#ff8a2c', 1.6, 0, 0.05, -0.15, { always: true, strength: 0.9 }))
    const flame = kit.live(root, F.x, F.y + 1.98, F.z); for (const [c, r, h] of [['#ff7a22', 0.19, 0.62], ['#ffc04a', 0.12, 0.44], ['#fff0b0', 0.06, 0.26]] as const) kit.cone(flame, kit.lit(c), r, h, 0, 0, 0, 9); const shine = kit.halo(root, '#ff9a3c', 3, F.x, F.y + 2.3, F.z, { always: true, strength: 0.8 })
    // A ramp from the ground to the hatch, for the barrow.
    const HATCH = V(F.x, F.y + 1.1, F.z + 0.47), FOOT = V(F.x + 0.1, 0, F.z + 2.05); FOOT.y = top(FOOT.x, FOOT.z); { const long = Math.hypot(HATCH.z - FOOT.z, HATCH.y - FOOT.y), b = kit.box(root, '#8a6646', 0.36, 0.035, long, (HATCH.x + FOOT.x) / 2, (HATCH.y + FOOT.y) / 2 - 0.03, (HATCH.z + FOOT.z) / 2); b.rotation.x = Math.atan2(HATCH.y - FOOT.y, FOOT.z - HATCH.z); for (const k of [0.35, 0.7]) for (const s of [-1, 1]) { const x = lerp(FOOT.x, HATCH.x, k) + s * 0.15, z = lerp(FOOT.z, HATCH.z, k), y = lerp(FOOT.y, HATCH.y, k); kit.rod(root, '#6b4a35', [x, top(x, z) - 0.05, z], [x, y, z], 0.022) } }

    // ---------- the charcoal stack ----------
    const M = V(12.3, 0, 6.05); M.y = top(M.x, M.z) - 0.03; const stack = kit.live(root); stack.position.copy(M); kit.lathe(stack, '#3a302b', [[0, 0.74], [0.16, 0.72], [0.36, 0.6], [0.58, 0.34], [0.72, 0]], 0, 0, 0, 18); for (let i = 0; i < 30; i++) { const a = i * 2.4, k = dice(i), r = lerp(0.3, 0.7, k), y = 0.74 * (1 - (r / 0.74) ** 1.9); kit.ball(stack, ['#4a3d33', '#2c2522', '#55604a'][i % 3], 0.07, Math.cos(a) * r, y, Math.sin(a) * r, 0.035) }
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; kit.ball(stack, kit.lit('#ff7a22'), 0.022, Math.cos(a) * 0.69, 0.1, Math.sin(a) * 0.69) } const ember = bare(kit.halo(root, '#ff7a22', 1.7, M.x + 0.4, M.y + 0.25, M.z, { always: true, strength: 0.6 }))
    const smoke = Array.from({ length: 10 }, (_, i) => ({ f: fog(root, 0.7, '#8b8f9c'), i }))

    // ---------- the men ----------
    const burner = worker(kit, root, '#5a4636', { hat: '#2b2a30', hair: '#b9aca0', trousers: '#33302f' }, 0.72), club = kit.live(burner.arms[1]); kit.rod(club, '#b98a58', [0, -0.05, 0], [0, -0.42, 0.02], 0.016); kit.box(club, '#8a6646', 0.13, 0.08, 0.1, 0, -0.5, 0.02)
    const mate = worker(kit, root, '#6b5a3a', { hair: '#8a4a2a', trousers: '#33302f' }, 0.68), spade = kit.live(mate.arms[1]); kit.rod(spade, '#b98a58', [0, -0.02, 0], [-0.04, -0.4, 0.05], 0.014); kit.box(spade, '#aab2ba', 0.11, 0.14, 0.014, -0.04, -0.52, 0.06)
    const carter = worker(kit, root, '#40566e', { hat: '#5b4636', trousers: '#33302f' }, 0.68), barrow = kit.live(root), tray = kit.live(barrow, 0, 0.13, 0); kit.box(tray, '#8a6646', 0.24, 0.1, 0.3); const coal = kit.live(tray, 0, 0.1, 0); for (let i = 0; i < 9; i++) kit.ball(coal, '#17161a', 0.05, (dice(i) - 0.5) * 0.17, 0.01, (dice(i, 1) - 0.5) * 0.22, 0.04); const wheel = kit.disk(barrow, '#4d3a30', 0.065, 0.03, 0.015, 0.065, -0.2, 0.065, 12); wheel.rotation.z = Math.PI / 2; for (const s of [-1, 1]) kit.rod(barrow, '#6b4a35', [s * 0.09, 0.08, -0.18], [s * 0.09, 0.2, 0.34], 0.012)
    const smith = worker(kit, root, '#e9dfc6', { hair: '#3a2a22', trousers: '#33302f' }, 0.76), bar = kit.live(root); kit.box(smith, '#6b4630', 0.17, 0.26, 0.02, 0, 0.08, 0.1); kit.rod(bar, '#9aa2aa', [0, 0, 0], [0, 1.0, 0], 0.013)
    const ladler = worker(kit, root, '#e9dfc6', { hat: '#5b4636', trousers: '#33302f' }, 0.7), ladle = kit.live(root); kit.rod(ladle, '#5a5f68', [0, 0, 0], [-0.62, 0.05, 0], 0.012); const cup = kit.live(ladle); kit.lathe(cup, '#3c3f46', [[0, -0.05], [0.05, -0.045], [0.07, 0], [0.072, 0.03]], 0, 0, 0, 12); const gold = kit.disk(cup, kit.lit('#ffd76a'), 0.062, 0.01, 0, 0.012, 0, 0.062, 12); gold.name = 'iron'; const stream = kit.live(root); kit.disk(stream, kit.lit('#ffe08a'), 0.014, 1, 0, 0, 0, 0.018, 8)
    // The cooks stand around the D, which is the last to be hot and the best to fry on.
    const D = lines.filter((s) => s.letter === 7), dx = D[0].at(0).x, cooks = ([[dx + 1.28, 0.4, 0.92, 0.36], [dx + 1.3, -0.2, 0.9, -0.14], [dx + 0.3, 1.18, 0.34, 0.72]] as const).map(([x, y, px, py], i) => {
      const feetAt = put(x, y), panAt = put(px + dx - 0.24, py - 0.02), g = worker(kit, root, ['#5a4636', '#6b5a3a', '#40566e'][i], { hat: ['#2b2a30', undefined, '#5b4636'][i], hair: ['#b9aca0', '#8a4a2a', '#6d4630'][i], trousers: '#33302f' }, 0.74), pan = kit.live(root), cake = kit.live(root); kit.disk(pan, '#1f2026', 0.13, 0.03, 0, 0, 0, 0.145, 18); kit.rod(pan, '#1f2026', [0, 0.02, 0.13], [0, 0.07, 0.48], 0.013); kit.disk(cake, '#e0a850', 0.115, 0.022, 0, -0.011, 0, 0.115, 18); kit.disk(cake, '#c07a34', 0.09, 0.026, 0, -0.013, 0, 0.09, 16); for (let k = 0; k < 6; k++) kit.box(cake, '#e58a7a', 0.03, 0.034, 0.022, 0.06 * Math.cos(k * 2.4) * (0.5 + dice(k)), -0.017, 0.06 * Math.sin(k * 2.4) * (0.5 + dice(k, 1))); return { g, pan, cake, feetAt, panAt, i, from: put(x + 1.2 + i * 0.25, y - 0.5) }
    })

    const p = V(), a = V(), b = V(), w = V(), Y = V(0, 1, 0), turnTo = (g: T.Object3D, to: T.Vector3) => { g.rotation.y = Math.atan2(to.x - g.position.x, to.z - g.position.z) }, tapAt = put(X0, LOW, 0.05), smithAt = V(tapAt.x + 0.52, 0, tapAt.z + 0.0); smithAt.y = top(smithAt.x, smithAt.z)
    const ladleFrom = V(F.x - 0.9, 0, F.z - 0.7), ladleAt = V(drops[0].p.x - 0.62, 0, (drops[0].p.z + drops[1].p.z) / 2), mid: [number, number, number] = [11.35, 0.7, -2.1], NOTES = [50, 53, 57, 58, 62, 65, 64, 69]
    const stomp = (t: number) => Math.abs(Math.sin(t * 6.2))
    return {
      seconds: END,
      cues: [
        ...beat(0.02, 0.5067, 5, (i) => { sound.note(41 + (i % 2) * 2, { voice: 'wood', dur: 0.12, vol: 0.22 }); sound.hiss({ from: 600, to: 250, dur: 0.18, vol: 0.09 }) }), ...beat(0.3, 0.5067, 4, () => sound.hiss({ from: 1500, to: 900, dur: 0.12, vol: 0.07 })), ...beat(1.2, 0.21, 8, (i) => sound.note(74 + (i % 2) * 3, { voice: 'wood', dur: 0.03, vol: 0.035 })),
        [TIP, () => { sound.hiss({ from: 1300, to: 400, dur: 0.6, vol: 0.18 }); sparks.burst(V(F.x, F.y + 2.05, F.z), { n: 40, colors: ['#ffd76a', '#ff8f3b', '#fff0b0'], up: 2.4, speed: 0.6, size: 0.03, gravity: 1.5, life: 1.5 }) }], [TIP + 0.15, () => sound.hiss({ from: 220, to: 520, dur: 1.6, vol: 0.2 })],
        [TAP - 0.3, () => sound.note(76, { voice: 'bell', dur: 0.3, vol: 0.12 })], [TAP, () => { sound.note(71, { voice: 'bell', dur: 0.8, vol: 0.16 }); sparks.burst(tapAt.clone().add(V(0, 0.1, 0.25)), { n: 50, colors: ['#fff0b0', '#ffb03a', '#ff7a22'], up: 1.8, speed: 1.2, size: 0.03 }) }], [RUN, () => sound.hiss({ from: 380, to: 300, dur: FULL - RUN + 0.6, vol: 0.12 })],
        ...[...feet.values()].map((x, i): Cue => [at(x) + 0.2, () => { sound.note(NOTES[i], { voice: 'organ', dur: 1.7, vol: 0.075 }); sound.note(NOTES[i] + 12, { voice: 'glass', dur: 1.2, vol: 0.06, delay: 0.1 }); sound.note(38, { voice: 'organ', dur: 0.7, vol: 0.05 }); sparks.burst(put(x, -0.45, 0.06), { n: 12, colors: ['#fff0b0', '#ffb03a'], up: 1.1, speed: 0.6, size: 0.022 }) }]),
        ...drops.map((d, i): Cue => [d.t + 0.12, () => { sound.note(81 + i * 5, { voice: 'bell', dur: 1, vol: 0.12 }); sound.hiss({ from: 2600, to: 900, dur: 0.35, vol: 0.09 }); sparks.burst(d.p.clone().setY(d.p.y + 0.05), { n: 16, colors: ['#fff0b0', '#ffb03a', '#ff7a22'], up: 1.4, speed: 0.8, size: 0.024 }) }]), chord(sound, DOTS + 1.15, [50, 57, 62, 66, 69], { dur: 1.6 }),
        ...beat(FRY + 0.5, 0.3, 6, (i) => sound.hiss({ from: 4200 + (i % 2) * 900, to: 3400, dur: 0.36, vol: 0.075 })), [FLIP - 0.75, () => sound.tune('62:.5 62:.5', { bpm: 150, voice: 'wood', vol: 0.12 })], [FLIP, () => { sound.glide(320, 980, { dur: 0.42, vol: 0.08 }) }], [FLIP + 0.42, () => sound.glide(980, 340, { dur: 0.42, vol: 0.06 })],
        [CAUGHT, () => { sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.2 }); sound.note(54, { voice: 'wood', dur: 0.12, vol: 0.2, delay: 0.06 }) }], [CAUGHT + 0.32, () => { sound.hiss({ from: 700, to: 300, dur: 0.16, vol: 0.22 }); sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.2 }) }], [CAUGHT + 0.95, () => sound.tune('69:.5 68:.5 67:.5 66:1.5', { bpm: 190, voice: 'brass', vol: 0.055 })],
        [16.7, () => { perform('raft'); sound.tune('62:.5 66:.5 69:.5 74:1 69:.5 74:2', { bpm: 210, voice: 'brass', vol: 0.075 }) }], chord(sound, 17.8, [38, 50, 57, 62, 66], { dur: 1.4 }),
      ],
      shots: [
        { at: 0, turn: 66, pitch: 15, near: 0.058, target: [M.x, M.y + 0.72, M.z - 0.1] }, { at: 1.5, turn: 74, pitch: 16, near: 0.064, target: [M.x, M.y + 0.72, M.z - 0.35] }, { at: TIP + 0.1, turn: 84, pitch: 17, near: 0.1, target: [F.x, F.y + 1.15, F.z + 0.5] }, { at: TAP + 0.3, turn: 92, pitch: 24, near: 0.07, target: [F.x, F.y + 0.35, F.z - 0.8] },
        { at: 6.6, turn: 88, pitch: 40, near: 0.165, target: [11.5, 0.7, -0.6] }, { at: 9.4, turn: 84, pitch: 46, near: 0.232, target: mid }, { at: FRY, turn: 84, pitch: 46, near: 0.226, target: mid }, { at: FRY + 1.4, turn: 74, pitch: 26, near: 0.06, target: [cooks[0].panAt.x - 0.15, 1.2, cooks[0].panAt.z - 0.3] }, { at: CAUGHT + 1.0, turn: 72, pitch: 24, near: 0.058, target: [cooks[0].panAt.x - 0.15, 1.2, cooks[0].panAt.z - 0.3] },
        { at: 17.6, turn: 84, pitch: 46, near: 0.232, target: mid }, { at: END, turn: 84, pitch: 46, near: 0.24, target: mid },
      ],
      light: (t) => { const k = hold(t, 0, 0.8, END, END + 1); return { night: 0.72 * k, sky: ['#141a3a', '#6a4450'], sun: '#ffb27a', much: 0.7 * k } },
      play(t) {
        // The stack must smoulder and never burn, so somebody walks on it day and night.
        const jump = 0.13 * stomp(t) * (1 - ramp(t, 2.4, 2.8)); burner.position.set(M.x + 0.05, M.y + 0.72 + jump, M.z - 0.02); burner.rotation.set(0.12, Math.PI / 2 - 0.35 + 0.5 * Math.sin(t * 1.55), 0, 'YXZ'); burner.arms[1].rotation.x = -0.9 - 0.5 * stomp(t); burner.arms[0].rotation.set(-0.8 - 0.5 * stomp(t), 0, 0.2); stack.scale.set(1 + 0.02 * (1 - stomp(t)), 1 - 0.02 * (1 - stomp(t)), 1 + 0.02 * (1 - stomp(t)))
        p.set(M.x + 0.8, 0, M.z + 0.42); p.y = top(p.x, p.z); mate.position.copy(p); turnTo(mate, M); mate.arms[1].rotation.x = -0.75 - 0.35 * Math.sin(t * 12.4); mate.arms[0].rotation.x = -0.9 - 0.2 * Math.sin(t * 12.4)
        ember.scale.setScalar(1.6 + 0.2 * Math.sin(t * 9)); smoke.forEach(({ f, i }) => { const k = (t * 0.28 + i / 10) % 1; f.s.position.set(M.x - 0.25 + 0.5 * dice(i) - 0.9 * k * k, M.y + 0.5 + 1.9 * k, M.z + 0.5 * (dice(i, 2) - 0.5) + 0.3 * k); f.s.scale.set(0.4 + 1.1 * k, 0.35 + 0.9 * k, 1); f.show(0.5 * Math.min(1, k * 5) * (1 - k)) })
        // Charcoal in at the top.
        const go = ramp(t, 0.6, TIP - 0.15), back = ramp(t, TIP + 1, TIP + 3), k = go - 0.96 * back, tip = hold(t, TIP - 0.15, TIP + 0.1, TIP + 0.7, TIP + 1); a.set(M.x + 0.28, 0, M.z - 0.86); a.y = top(a.x, a.z)
        if (k < 0.24) { p.lerpVectors(a, FOOT, k / 0.24); p.y = top(p.x, p.z) } else p.lerpVectors(FOOT, HATCH, (k - 0.24) / 0.76 * 0.86)
        const slope = k > 0.24 ? Math.atan2(HATCH.y - FOOT.y, FOOT.z - HATCH.z) : 0; barrow.position.copy(p); barrow.rotation.set(slope, 0, 0); tray.rotation.x = -0.95 * tip; coal.visible = t < TIP + 0.15; w.set(0, 0.0, 0.42); carter.position.copy(p).add(w); carter.position.y = k > 0.24 + 0.2 ? p.y - 0.42 * Math.tan(slope) + 0.02 : Math.max(top(carter.position.x, carter.position.z), p.y - 0.42 * Math.tan(slope)); carter.position.y += 0.02 * Math.abs(Math.sin(t * 10)) * (1 - tip); carter.rotation.y = Math.PI; for (const m of carter.arms) m.rotation.x = -0.85 - 0.5 * tip
        const roar = hold(t, TIP + 0.1, TIP + 0.4, FULL, FULL + 1.5), flick = 1 + 0.13 * Math.sin(t * 23) + 0.08 * Math.sin(t * 37); flame.scale.set(0.6 + 0.5 * roar, (0.4 + 1.0 * roar) * flick, 0.6 + 0.5 * roar); shine.scale.setScalar(1.6 + 1.9 * roar + 0.15 * Math.sin(t * 21)); mouth.visible = t > TAP - 0.02
        // Iron out at the bottom, and along the sand.
        flows.forEach(({ b: line, m, t0, long, speed, name: named }) => { const d = t < t0 ? -1 : Math.min(long + 0.01, (t - t0) * speed); line.shown(d); tone(m, t - t0 - (long / speed) * 0.5, Math.sin(t * 3 + t0 * 4)); if (!named && t > FULL) m.color.lerp(RED, 0.5 * ramp(t, FULL, FULL + 2)).multiplyScalar(1 - 0.72 * ramp(t, FULL, FULL + 2.4)) })
        drops.forEach(({ c, m, t: at0 }) => { const u = ramp(t, at0, at0 + 0.35); c.visible = u > 0; c.scale.setScalar(Math.max(0.01, u)); tone(m, t - at0, Math.sin(t * 3)) })
        fires.forEach((f, i) => { const x = lerp(-3.4, 3.4, i / 8), on = ramp(t, at(x) + 0.2, at(x) + 1.4); f.visible = on > 0.01; f.scale.setScalar(Math.max(0.01, on * lerp(2.3, 1.7, ramp(t, 11, 18)) * (1 + 0.04 * Math.sin(t * 5 + i)))) })
        // The smith opens the tap with a long bar, and then leans on it.
        smith.position.copy(smithAt); smith.position.x += 0.28 * ramp(t, RUN + 0.3, RUN + 1); smith.position.y = top(smith.position.x, smith.position.z); const stab = hold(t, TAP - 0.75, TAP - 0.5, TAP - 0.12, TAP), poke = ramp(t, TAP - 0.12, TAP) * (1 - ramp(t, RUN + 0.2, RUN + 0.8)); a.set(F.x + 0.02, F.y + 0.1, F.z - 0.58); b.copy(smith.position).add(V(-0.1, 0.33, 0.08)); w.subVectors(b, a).normalize(); a.addScaledVector(w, 0.28 * stab + 0.12 * (1 - poke) + 0.02); const rest = ramp(t, RUN + 0.3, RUN + 1); p.set(smith.position.x - 0.13, smith.position.y, smith.position.z - 0.12); bar.position.lerpVectors(a, p, rest); w.lerp(V(0, 1, 0), rest).normalize(); bar.quaternion.setFromUnitVectors(Y, w); turnTo(smith, t < RUN + 0.6 ? mouth.position : put(0, 0)); smith.arms.forEach((m, i) => m.rotation.set(-1.15 - 0.2 * stab + 0.25 * rest, 0, (i ? -1 : 1) * 0.35))
        // Two drops for the Ä, by hand.
        const walk = ramp(t, 7.6, DOTS), leave = ramp(t, DOTS + 1.4, DOTS + 3.4), on = ramp(t, DOTS + 0.55, DOTS + 0.85), pour = hold(t, drops[0].t - 0.12, drops[0].t, drops[0].t + 0.22, drops[0].t + 0.32) + hold(t, drops[1].t - 0.12, drops[1].t, drops[1].t + 0.22, drops[1].t + 0.32); p.lerpVectors(ladleFrom, ladleAt, walk); p.lerp(ladleFrom, leave); p.y = top(p.x, p.z) + 0.03 * Math.abs(Math.sin(t * 9)) * (walk > 0 && walk < 1 || leave > 0 && leave < 1 ? 1 : 0); ladler.position.copy(p); ladler.visible = t > 7.4 && t < DOTS + 3.4; ladle.visible = ladler.visible
        a.lerpVectors(drops[0].p, drops[1].p, on); b.set(p.x + 0.58, p.y + 0.3, p.z - 0.12); b.lerp(a.setY(a.y + 0.26), hold(t, DOTS - 0.2, DOTS + 0.1, DOTS + 1.3, DOTS + 1.7)); ladle.position.copy(b); w.subVectors(p, b).setY(0).normalize(); ladle.rotation.set(0, Math.atan2(w.z, -w.x), 0); cup.rotation.x = 1.1 * pour; ladler.rotation.y = Math.atan2(b.x - p.x, b.z - p.z); for (const m of ladler.arms) m.rotation.x = -1.2; gold.visible = t < drops[1].t + 0.35; stream.visible = pour > 0.3; stream.position.copy(b).setY(b.y - 0.24); stream.scale.set(1, 0.24, 1)

        // Three pans over the D. Two are caught.
        cooks.forEach(({ g, pan, cake, feetAt, panAt, i, from }) => {
          const come = ramp(t, FRY - 1.4 + i * 0.12, FRY + 0.25 + i * 0.12), toss = hold(t, FLIP - 0.28, FLIP - 0.12, FLIP - 0.02, FLIP + 0.12), up = hop(t, FLIP - 0.12, FLIP + 0.12), fly = part(t, FLIP, CAUGHT + (i === 1 ? 0.32 : i * 0.03)), glad = ramp(t, CAUGHT + 0.5, CAUGHT + 0.8)
          g.visible = pan.visible = cake.visible = t > FRY - 1.4; p.lerpVectors(from, feetAt, come); p.y = top(p.x, p.z) + 0.03 * Math.abs(Math.sin(t * 10 + i)) * (come < 1 ? 1 : 0) + (i !== 1 ? 0.07 * Math.abs(Math.sin(t * 9 + i)) * glad : 0); g.position.copy(p)
          b.copy(panAt); b.y = panAt.y + 0.13; w.subVectors(b, p).setY(0).normalize(); a.copy(p).addScaledVector(w, Math.min(0.62, feetAt.distanceTo(panAt))); a.y = p.y + 0.2; b.lerpVectors(a, b, come); b.y += -0.07 * toss + 0.17 * up + 0.012 * Math.sin(t * 15 + i) * hold(t, FRY + 0.4, FRY + 0.7, FLIP - 0.5, FLIP - 0.3); pan.position.copy(b); turnTo(g, b); pan.rotation.set(0.12 * toss, Math.atan2(p.x - b.x, p.z - b.z), 0, 'YXZ')
          for (const [j, m] of g.arms.entries()) m.rotation.set(-1.25 + 0.3 * toss - 0.4 * up - (i !== 1 && j === 0 ? 1.4 * glad : 0) , 0, j ? -0.25 : 0.25)
          // The one in the middle looks for his pancake everywhere but on his head.
          cake.position.copy(b); cake.position.y += 0.045; cake.rotation.set(0, i, 0)
          if (fly > 0) { cake.position.y = lerp(panAt.y + 0.2, b.y + 0.045, fly) + 0.95 * hop(fly, 0, 1) * (1 + 0.12 * i); cake.rotation.x = Math.PI * 3 * Math.min(1, fly * 1.04); if (i === 1) { a.set(p.x, p.y + 0.56 * 0.74 * 1.06 - 0.035, p.z); cake.position.x = lerp(b.x, a.x, fly); cake.position.z = lerp(b.z, a.z, fly); cake.position.y = lerp(b.y + 0.05, a.y, fly) + 1.05 * hop(fly, 0, 1); if (fly >= 1) cake.position.y -= 0.02 * Math.exp((CAUGHT + 0.32 - t) * 5) } }
          if (i === 1) { const seek = hold(t, CAUGHT + 0.6, CAUGHT + 0.8, 17.6, 17.9); g.rotation.y += 0.75 * Math.sin((t - CAUGHT) * 3.4) * seek }
        })
      },
    }
  },
})
