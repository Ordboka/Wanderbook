import * as T from 'three'
import { dice, hold, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { FALU, WHITE, doll, limb } from '../../shared'
import { ground } from '../ground'
import { hush, nameOn, repaint } from '../stage'

export const title = 'Every house wants to be red'
const GREY = '#a7a49b', DARK = '#7f7c75', TILE = '#b4452e'

export default defineFinale({
  text: 'In 1573 King Johan III had the roofs of Stockholm Castle painted with “mine bran” from Falun, mixed with tar, linseed oil or whale oil. The idea was that from below it would pass for copper, which cost more.',
  source: 'https://sv.wikipedia.org/wiki/R%C3%B6df%C3%A4rg',

  // Every house in Dalarna is grey. Seven painters climb out of the mine in Falun with red in their buckets, and paint the nearest one. The others have seen it, and come hopping from their villages to stand in line. The line is the name. Last comes a barn, and in front of the barn stands a cow.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z)), mine = land.spot('mine'), PIT = V(mine.x - 0.2, mine.y, mine.z + 0.14), river = land.ways.find((w) => w.name === 'osterdal')!.pts
    const DAB = 1.35, SEEN = 2.4, PAINT = 6.1, DONE = 10.5, SMEAR = 11.3, SWEPT = 12.4, LEAVE = 13.1, GONE = 14.2, CHEER = 15.7, END = 18.4, HOUSE = 0.35
    hush(stage)
    // Houses do not stand in bends, so here even a D has corners.
    const own: Parameters<typeof spell>[2] = { D: [0.68, (p) => [p([0, 0], [0, 1], [0.4, 1], [0.68, 0.7], [0.68, 0.3], [0.4, 0], [0, 0])]], R: [0.62, (p) => [p([0, 0], [0, 1], [0.42, 1], [0.6, 0.84], [0.6, 0.62], [0.42, 0.46], [0, 0.46]), p([0.3, 0.46], [0.62, 0])]], A: [0.74, (p) => [p([0, 0], [0.37, 1], [0.74, 0]), p([0.19, 0.36], [0.55, 0.36])]] }
    const name = nameOn(stage, floor, { at: [3.75, 9.95], wide: 10.9, deep: 1.3, own })

    // ---------- a plot for each, and the real house that comes to stand there ----------
    interface Plot { p: T.Vector3; turn: number; letter: number; from: { x: number; z: number; turn: number }; go: number; there: number; red: number }
    const plots: Plot[] = []
    for (const s of name.strokes) { const n = Math.ceil(s.long / 0.01), line = Array.from({ length: n + 1 }, (_, k) => { const a = s.at(k / n); return name.put(a.x, a.y) }), far = [0]; for (let i = 1; i <= n; i++) far.push(far[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].z - line[i - 1].z)); const many = Math.max(1, Math.round(far[n] / HOUSE)); for (let k = 0; k <= many; k++) { const i = Math.max(0, far.findIndex((f) => f >= (k / many) * far[n] - 1e-6)), a = line[Math.max(0, i - 6)], b = line[Math.min(n, i + 6)]; if (plots.every((o) => o.p.distanceTo(line[i]) > HOUSE * 0.8)) plots.push({ p: line[i].clone(), turn: Math.atan2(b.x - a.x, b.z - a.z), letter: s.letter, from: { x: 0, z: 0, turn: 0 }, go: 0, there: 0, red: 0 }) } }
    const HERO = land.homes.reduce((a, b) => (Math.hypot(b.x - mine.x - 0.9, b.z - mine.z - 1.8) < Math.hypot(a.x - mine.x - 0.9, a.z - mine.z - 1.8) ? b : a)), free = land.homes.filter((h) => h !== HERO).sort((a, b) => Math.hypot(a.x - 3.7, a.z - 9.5) - Math.hypot(b.x - 3.7, b.z - 9.5)).slice(0, plots.length + 1), left = new Map<string, number>(), id = (h: { x: number; z: number }) => `${h.x.toFixed(3)},${h.z.toFixed(3)}`
    // The barn wakes up last, and does not fit into any letter.
    const BARN = V(6.7, 0, 12.05); BARN.y = floor(BARN.x, BARN.z) + 0.02; const old = free.splice(free.reduce((m, h, i) => (Math.hypot(h.x - BARN.x, h.z - BARN.z) < Math.hypot(free[m].x - BARN.x, free[m].z - BARN.z) ? i : m), 0), 1)[0]; left.set(id(old), 8.6)
    // Whoever has the longest way chooses first, or somebody has to cross the whole county.
    for (const h of [...free].sort((a, b) => Math.hypot(b.x - 3.7, b.z - 9.5) - Math.hypot(a.x - 3.7, a.z - 9.5))) { const o = plots.filter((q) => !q.go).reduce((a, b) => (Math.hypot(b.p.x - h.x, b.p.z - h.z) < Math.hypot(a.p.x - h.x, a.p.z - h.z) ? b : a)), far = Math.hypot(o.p.x - h.x, o.p.z - h.z); o.from = h; o.go = SEEN + 0.25 + 0.7 * dice(h.x, h.z); o.there = Math.min(PAINT - 0.05, o.go + 0.9 + far * 0.3); left.set(id(h), o.go) }
    const letters = [0, 1, 2, 3, 4, 5, 6].map((i) => plots.filter((o) => o.letter === i)); letters.forEach((list, i) => list.forEach((o, k) => (o.red = lerp(PAINT + 0.1 + i * 0.05, DONE - (6 - i) * 0.12, (k + 0.5) / list.length))))
    const u = repaint(stage, 'falured', { wave: { value: 0 }, first: { value: 0 } }, { map: `if(kind==2.){float done=max(step(distance(home,vec2(${mine.x.toFixed(2)},${mine.z.toFixed(2)})),wave),first*step(distance(home,vec2(${HERO.x.toFixed(3)},${HERO.z.toFixed(3)})),.05)),l=dot(was,vec3(.3,.6,.1));bool wall=was.r>was.g*2.;vec3 old=wall?mix(vec3(.36,.35,.32),vec3(.20,.195,.18),step(.5,up)):l>.35?vec3(.42,.40,.36):vec3(.17,.165,.155);c=mix(old,was,done);}` },
      (x, z, house) => house ? left.get(id({ x, z })) ?? -1 : name.blocks(x, z, 0.34) || (Math.abs(x - BARN.x - 0.1) < 1 && Math.abs(z - BARN.z - 0.8) < 1.3) ? 3.4 + 1.2 * dice(x, z) : Math.hypot(x - HERO.x, z - HERO.z - 0.35) < 0.6 ? 0.01 : -1, 0.02)
    const cottage = (g: T.Object3D, wall: string, roof: string, trim: string) => { const h = kit.house(g, wall, 0, 0, { w: 0.24, d: 0.33, h: 0.19, roof, trim, pitch: 0.42, chimney: false, y: -0.03 }); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(h, trim, 0.026, 0.19, 0.026, a * 0.12, 0, b * 0.165) }
    const greys = crowd(root, mould((g) => cottage(g, GREY, DARK, '#b7b3a8')), plots.length), reds = crowd(root, mould((g) => cottage(g, FALU, TILE, WHITE)), plots.length); for (const c of [greys, reds]) c.mesh.castShadow = true

    // ---------- the barn ----------
    const LONG = 0.96, W = 0.46, H = 0.5, barn = kit.live(root), shell = (wall: string, roof: string, trim: string) => { const g = kit.live(barn), b = kit.group(g, 0, 0, 0); b.rotation.y = Math.PI / 2; kit.cut(b, wall, [[-W / 2, -0.06], [W / 2, -0.06], [W / 2, H], [0, H + 0.2], [-W / 2, H]], LONG); for (const s of [-1, 1]) { const r = kit.box(b, roof, 0.36, 0.035, LONG + 0.12, s * 0.13, H + 0.085, 0); r.rotation.z = -s * 0.72; for (const e of [-1, 1]) kit.box(b, trim, 0.045, H + 0.03, 0.045, (s * W) / 2, -0.03, (e * LONG) / 2) } return g }
    const raw = shell(GREY, DARK, '#b7b3a8'), fine = shell(FALU, TILE, WHITE), coat = kit.live(barn, -LONG / 2, 0, W / 2 + 0.004); kit.box(coat, FALU, LONG, H - 0.02, 0.01, LONG / 2, 0, 0)
    // What the painter did not see, because there was a cow in front of it.
    const C = 0.72, ghost = kit.live(barn, 0.02, 0, W / 2 + 0.014), blot = (pts: [number, number][]) => kit.cut(ghost, GREY, pts.map(([x, y]): [number, number] => [x * C, y * C - 0.01]), 0.008)
    blot([[-0.36, 0.3], [-0.34, 0.52], [-0.2, 0.56], [0.2, 0.55], [0.3, 0.52], [0.3, 0.3]]); for (const x of [-0.3, -0.19, 0.12, 0.23]) blot([[x - 0.045, 0.02], [x + 0.045, 0.02], [x + 0.045, 0.34], [x - 0.045, 0.34]]); blot([[0.22, 0.52], [0.36, 0.64], [0.52, 0.59], [0.55, 0.47], [0.42, 0.46], [0.3, 0.36]]); blot([[-0.35, 0.52], [-0.4, 0.5], [-0.42, 0.22], [-0.37, 0.22]])

    // ---------- the painters ----------
    const men = [0, 1, 2, 3, 4, 5, 6].map((i) => { const d = doll(kit, root, '#ece5d4', { trousers: '#ece5d4', hat: '#f8f4ea', hair: ['#8a5a34', '#d9b05a', '#5b4030'][i % 3] }), arms = [-1, 1].map((s) => limb(kit, d, '#ece5d4', s)), pail = kit.live(arms[0], -0.02, -0.21, 0); kit.disk(pail, '#8d969c', 0.06, 0.1, 0, -0.14, 0, 0.07, 12); kit.disk(pail, '#c23a22', 0.062, 0.01, 0, -0.045, 0); kit.rod(arms[1], '#c08a4e', [0.02, -0.16, 0], [0.02, -0.46, 0], 0.014); kit.box(arms[1], '#c23a22', 0.15, 0.08, 0.05, 0.02, -0.52, 0); for (let k = 0; k < 6; k++) kit.ball(d, FALU, 0.013 + 0.006 * (k % 3), Math.sin(k * 2.3 + i) * 0.07, 0.18 + 0.026 * k, 0.085, 0.012, 0.006); d.scale.setScalar(0.64); return { d, arms } })
    // Up from the top ledge of the pit (its shape is in falun/landmark.ts), over the railing, down the green side, between two houses to the first grey one, and away.
    const SIDE = [[0.387, 0.226], [0.44, 0.3], [0.493, 0.3], [0.638, 0.14], [0.792, -0.08]], hill = (r: number) => { const k = SIDE.findIndex(([q]) => r < q); return k < 0 ? -1 : k ? lerp(SIDE[k - 1][1], SIDE[k][1], (r - SIDE[k - 1][0]) / (SIDE[k][0] - SIDE[k - 1][0])) : SIDE[0][1] }
    const stand = (x: number, z: number) => { const r = Math.hypot(x - PIT.x, z - PIT.z); return Math.max(floor(x, z), PIT.y + hill(r)) + 0.1 * Math.max(0, 1 - Math.abs(r - 0.466) / 0.08) }
    /** Nobody gets wet feet: they jump over the river. */
    const leap = (x: number, z: number) => { let d = 1; for (const q of river) d = Math.min(d, Math.hypot(q.x - x, q.z - z)); return 0.2 * Math.max(0, 1 - (d / 0.34) ** 2) }
    const ledge = (i: number, r: number, wide = 0.17) => { const a = 0.13 + (6 - i) * wide; return V(PIT.x + Math.cos(a) * r, 0, PIT.z + Math.sin(a) * r) }, wait = (i: number) => (i === 6 ? V(HERO.x - 0.02, 0, HERO.z + 0.33) : V(HERO.x + 0.42 + 0.22 * (i % 3) - (i % 2) * 0.05, 0, HERO.z - 0.42 + 0.26 * Math.floor(i / 3) + 0.12 * (i % 3))), front = (o: Plot) => V(o.p.x + 0.03, 0, o.p.z + 0.27)
    const outs = letters.map((_, i) => new T.CatmullRomCurve3([ledge(i, 0.36, 0.38), ledge(i, 0.72), V(HERO.x + 0.1 - 0.045 * i, 0, HERO.z - 0.78 + 0.03 * i), ...(i === 6 ? [V(HERO.x + 0.36, 0, HERO.z - 0.2), V(HERO.x + 0.34, 0, HERO.z + 0.3)] : []), wait(i)], false, 'centripetal'))
    const runs = letters.map((list, i) => new T.CatmullRomCurve3([wait(i), V(9.1 - 0.05 * i, 0, 7.6), V(Math.max(list[0].p.x, 7.6), 0, 8.5), ...(list[0].p.x < 6.6 ? [V(list[0].p.x + 0.6, 0, 8.75)] : []), front(list[0])], false, 'centripetal'))

    // ---------- the cow ----------
    const cow = kit.live(root), hide = [0, 1, 2, 3].map(() => new T.MeshStandardMaterial({ color: '#c9c5bb', roughness: 0.9 })), PINK = '#e2a89c'; cow.scale.setScalar(C)
    for (const [k, o] of ([[[0.001, 0.29], [0.07, 0.28], [0.115, 0.24], [0.14, 0.16], [0.146, 0.09]], [[0.146, 0.09], [0.158, 0], [0.156, -0.1]], [[0.156, -0.1], [0.15, -0.2], [0.13, -0.29], [0.08, -0.34], [0.001, -0.355]]] as [number, number][][]).entries()) { const b = kit.lathe(cow, hide[k + 1], [...o].reverse(), 0, 0.41, 0, 24); b.rotation.z = -Math.PI / 2; b.scale.set(1.06, 1, 0.94) } kit.ball(cow, PINK, 0.075, -0.15, 0.26, 0, 0.05)
    const neck = kit.live(cow, 0.24, 0.46, 0); kit.rod(neck, hide[0], [-0.05, -0.03, 0], [0.13, 0.1, 0], 0.085); kit.ball(neck, hide[0], 0.095, 0.17, 0.12, 0, 0.09, 0.08); kit.box(neck, hide[0], 0.14, 0.095, 0.1, 0.25, 0.03, 0); const jaw = kit.live(neck, 0.32, 0.03, 0); kit.box(jaw, PINK, 0.055, 0.085, 0.11, 0, 0, 0); for (const s of [-1, 1]) { kit.ball(jaw, '#8a5248', 0.013, 0.027, 0.055, s * 0.028); kit.ball(neck, '#ffffff', 0.026, 0.215, 0.135, s * 0.062); kit.ball(neck, '#241d2b', 0.017, 0.232, 0.135, s * 0.072); const ear = kit.ball(neck, hide[0], 0.03, 0.13, 0.15, s * 0.115, 0.022, 0.06); ear.rotation.x = s * 0.3 } kit.rod(neck, '#3a6fb0', [0.0, 0.1, 0.0], [0.09, -0.02, 0], 0.09); kit.lathe(neck, '#e2b04a', [[0, 0.06], [0.025, 0.055], [0.04, 0], [0, 0]], 0.09, -0.12, 0)
    const legs = [[0.17, 1], [0.17, -1], [-0.24, 1], [-0.24, -1]].map(([x, s]) => { const l = kit.live(cow, x, 0.32, s * 0.08); kit.box(l, hide[x > 0 ? 1 : 3], 0.075, 0.28, 0.075, 0, -0.28, 0); kit.box(l, '#3a322e', 0.085, 0.05, 0.085, 0, -0.32, 0); return l })
    const tail = kit.live(cow, -0.35, 0.48, 0); kit.rod(tail, hide[3], [0, 0, 0], [-0.04, -0.26, 0], 0.016); kit.ball(tail, WHITE, 0.035, -0.045, -0.29, 0, 0.06)
    const SPOT = V(BARN.x + 0.02, 0, BARN.z + W / 2 + 0.17), come = new T.CatmullRomCurve3([V(4.6, 0, 11.75), V(5.2, 0, 12.2), V(SPOT.x - 0.45, 0, SPOT.z + 0.06), SPOT]), away = new T.CatmullRomCurve3([SPOT, V(SPOT.x + 0.5, 0, SPOT.z + 0.02), V(SPOT.x + 0.86, 0, SPOT.z + 0.22), V(SPOT.x + 0.72, 0, SPOT.z + 0.5)]), pale = new T.Color('#c9c5bb'), red = new T.Color('#b03a28')

    /** Nobody hops through the mine, or through the house that is being painted. */
    const round = (o: T.Vector3) => { for (const [c, r] of [[mine, 1.15], [HERO, 0.52]] as const) { const x = o.x - c.x, z = o.z - c.z, d = Math.hypot(x, z) || 1; if (d < r) { o.x = c.x + (x / d) * r; o.z = c.z + (z / d) * r } } }
    const p = V(), w = V(), q = new T.Quaternion(), UP = V(0, 1, 0), mid: [number, number, number] = [4.4, 0.4, 9.2], end: [number, number, number] = [BARN.x + 0.05, BARN.y + 0.42, BARN.z - 0.2], clop = (at: number, n: number, v: number): Cue[] => beat(at, 0.13, n, (i) => sound.note([43, 48, 45, 50, 41][(i * 3) % 5], { voice: 'wood', dur: 0.09, vol: v }))
    const swish = (t: number, i: number) => hold(t, DAB, DAB + 0.1, DAB + 0.85, DAB + 0.95) * (i === 6 ? 1 : 0)
    // A schottische for people with paint on their hands, made up for this.
    const TUNE = '62:.75 66:.25 69:.75 66:.25 71:1 69:1 67:.75 64:.25 67:.75 71:.25 69:1 66:1 62:.75 66:.25 69:.75 74:.25 73:.5 71:.5 69:1 67:.5 66:.5 64:.5 61:.5 62:2'
    return {
      seconds: END,
      cues: [
        ...beat(0.35, 0.16, 9, (i) => sound.note(i % 2 ? 50 : 45, { voice: 'wood', dur: 0.06, vol: 0.1 })), ...beat(DAB, 0.22, 4, (i) => sound.hiss({ from: i % 2 ? 1500 : 800, to: i % 2 ? 700 : 1700, dur: 0.2, vol: 0.1 })), [DAB + 0.85, () => { sound.tune('74:.5 78:.5 81:1', { bpm: 280, voice: 'glass', vol: 0.09 }); sparks.burst([HERO.x, HERO.y + 0.3, HERO.z], { n: 14, colors: ['#c23a22', '#ffffff'], up: 0.8, size: 0.03 }) }],
        [SEEN, () => sound.tune('57:.25 60:.25 63:.5', { bpm: 200, voice: 'wood', vol: 0.14 })], ...clop(SEEN + 0.3, 27, 0.1),
        [PAINT, () => sound.tune(TUNE, { bpm: 226, voice: 'brass', vol: 0.055 })], ...beat(PAINT, 0.53, 8, (i) => { sound.note([38, 43, 40, 38, 38, 45, 45, 38][i], { voice: 'organ', dur: 0.5, vol: 0.05 }); sound.note(57, { voice: 'wood', dur: 0.06, vol: 0.06, delay: 0.265 }) }), ...beat(PAINT, 0.3, 14, (i) => sound.hiss({ from: i % 2 ? 1500 : 800, to: i % 2 ? 700 : 1700, dur: 0.25, vol: 0.05 })),
        ...beat(8.65, 0.4, 4, () => sound.note(33, { voice: 'wood', dur: 0.25, vol: 0.12 })), ...beat(8.6, 0.4, 5, (i) => sound.note(i % 2 ? 81 : 78, { voice: 'bell', dur: 0.3, vol: 0.035 })),
        ...beat(SMEAR, 0.22, 5, (i) => sound.hiss({ from: i % 2 ? 1800 : 900, to: i % 2 ? 700 : 1800, dur: 0.22, vol: 0.12 })), [SWEPT + 0.05, () => sound.tune('74:.5 78:.5', { bpm: 280, voice: 'glass', vol: 0.09 })], ...beat(LEAVE, 0.3, 4, (i) => sound.note(i % 2 ? 81 : 78, { voice: 'bell', dur: 0.3, vol: 0.04 })), [LEAVE + 0.55, () => sound.tune('57:.4 56:.4 55:1', { bpm: 170, voice: 'brass', vol: 0.07 })],
        [GONE + 0.15, () => { sound.glide(165, 120, { dur: 0.8, type: 'sawtooth', vol: 0.075 }); sound.glide(330, 235, { dur: 0.8, type: 'triangle', vol: 0.04 }) }], [CHEER, () => { perform('paint', 'midsummer'); sound.tune('69:.5 74:.5 78:.5 81:2', { bpm: 200, voice: 'brass', vol: 0.07 }) }], chord(sound, CHEER, [38, 50, 57, 62, 66], { dur: 2.4 }), ...clop(CHEER, 10, 0.07),
      ],
      shots: [
        { at: 0, turn: -6, pitch: 30, near: 0.125, target: [HERO.x - 0.4, 0.5, HERO.z - 0.65] }, { at: SEEN, turn: -6, pitch: 30, near: 0.12, target: [HERO.x - 0.2, 0.5, HERO.z - 0.4] }, { at: SEEN + 1.7, turn: -4, pitch: 38, near: 0.42, target: [4.8, 0.4, 7.4] }, { at: PAINT - 0.3, turn: -5, pitch: 44, near: 0.43, target: mid }, { at: PAINT + 1.2, turn: -5, pitch: 38, near: 0.27, target: [2.4, 0.4, 9.6] }, { at: DONE - 1.4, turn: -5, pitch: 47, near: 0.41, target: mid },
        { at: DONE - 0.3, turn: -5, pitch: 47, near: 0.41, target: mid }, { at: SMEAR, turn: -4, pitch: 21, near: 0.125, target: end }, { at: GONE + 0.7, turn: 0, pitch: 20, near: 0.12, target: end }, { at: CHEER + 0.7, turn: -5, pitch: 46, near: 0.42, target: mid }, { at: END, turn: -4, pitch: 43, near: 0.48, target: [4.2, 0.4, 8] },
      ],
      light: (t) => ({ night: 0, sky: ['#86b7dd', '#f4ead0'], sun: '#fff0cf', much: 0.6 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        u.clock.value = t; u.wave.value = 17 * part(t, PAINT, DONE); u.first.value = t > DAB + 0.85 ? 1 : 0; const party = hold(t, CHEER, CHEER + 0.2, END - 0.5, END - 0.2)
        plots.forEach((o, i) => {
          const k = part(t, o.go, o.there), e = ramp(k, 0, 1), hops = Math.max(3, Math.round((o.there - o.go) / 0.3)), up = k > 0 && k < 1 ? Math.abs(Math.sin(k * hops * Math.PI)) : 0, done = t >= o.red, wow = pop(part(t, o.red, o.red + 0.3)), turn = lerp(o.from.turn, o.from.turn + Math.atan2(Math.sin(2 * (o.turn - o.from.turn)), Math.cos(2 * (o.turn - o.from.turn))) / 2, e)
          p.set(lerp(o.from.x, o.p.x, e), 0, lerp(o.from.z, o.p.z, e)); if (e > 0) round(p); p.y = floor(p.x, p.z) + 0.02 + 0.26 * up + 0.1 * party * Math.abs(Math.sin(t * 8 + o.p.x * 0.8)); w.set(1 - 0.12 * up, 1 + 0.22 * up - (k > 0 && k < 1 ? 0.08 : 0), 1 - 0.12 * up).multiplyScalar(done ? 0.8 + 0.2 * wow : 1)
          q.setFromAxisAngle(UP, turn); greys.put(i, p, q, t >= o.go && !done ? w : 0); reds.put(i, p, q, done ? w : 0)
        }); greys.send(); reds.send()
        men.forEach(({ d, arms }, i) => {
          const list = letters[i], out = ramp(t, 0.86 - 0.09 * i, 1.8 - 0.09 * i), run = ramp(t, SEEN + 0.1 + 0.06 * i, PAINT - 0.1), work = t > PAINT; let turn = 0, busy = swish(t, i)
          if (run <= 0) { outs[i].getPointAt(out, p); outs[i].getTangentAt(Math.min(0.999, out), w); turn = out < 1 ? Math.atan2(w.x, w.z) : i === 6 && t < SEEN ? Math.PI : -1.1 } else if (!work) { runs[i].getPoint(run, p); runs[i].getTangent(Math.min(0.999, run), w); turn = run < 0.97 ? Math.atan2(w.x, w.z) : Math.PI } else {
            const j = Math.max(0, list.findLastIndex((o) => o.red - 0.12 <= t)), a = list[j], b = list[j + 1]; p.copy(front(a)); turn = Math.PI; busy = 1; if (b) { p.lerp(front(b), ramp(t, lerp(a.red, b.red, 0.35) - 0.1, b.red - 0.12)) } else { busy = 1 - ramp(t, a.red, a.red + 0.2); turn = lerp(Math.PI, 0.1, ramp(t, a.red + 0.1, a.red + 0.4)) }
            // The last one has a barn to do as well, and looks only at the wall.
            if (i === 6 && t > DONE) { const k = ramp(t, DONE, SMEAR - 0.05), s = part(t, SMEAR, SWEPT), doubt = ramp(t, LEAVE + 0.4, LEAVE + 0.7); w.set(lerp(BARN.x - 0.42, BARN.x + 0.34, s) - 0.85 * ramp(t, SWEPT, LEAVE), 0, SPOT.z + 0.34); p.lerp(w, k); busy = hold(t, SMEAR - 0.1, SMEAR, SWEPT, SWEPT + 0.1); turn = k < 1 ? 1.2 : lerp(Math.PI, Math.PI - 0.75, doubt) - 2 * ramp(t, CHEER, CHEER + 0.3) }
          }
          p.y = stand(p.x, p.z) + (run > 0 && !work ? leap(p.x, p.z) : 0) + ((run > 0 && !work) || out < 1 ? 0.05 * Math.abs(Math.sin(t * 13 + i)) : 0.07 * party * Math.abs(Math.sin(t * 9 + i))); d.position.copy(p); d.rotation.y = turn
          const oops = i === 6 ? hold(t, LEAVE + 0.5, LEAVE + 0.75, CHEER - 0.2, CHEER) : 0; arms[1].rotation.x = -0.4 - busy * (1.4 + 0.6 * Math.sin(t * 19 + i)) - 2.4 * party; arms[0].rotation.x = -0.25 - 2.2 * oops
        })
        // The barn comes last and lands heavily.
        const b = part(t, 8.6, 10.2), up = b > 0 && b < 1 ? Math.abs(Math.sin(b * 4 * Math.PI)) : 0; barn.visible = b > 0; p.set(lerp(old.x, BARN.x, b), 0, lerp(old.z, BARN.z, b)); barn.position.set(p.x, floor(p.x, p.z) + 0.02 + 0.18 * up + 0.08 * party * Math.abs(Math.sin(t * 8)), p.z); barn.scale.set(1 - 0.06 * up, 1 + 0.12 * up, 1 - 0.06 * up)
        const s = part(t, SMEAR, SWEPT); raw.visible = t < SWEPT + 0.02; fine.visible = !raw.visible; coat.visible = s > 0 && raw.visible; coat.scale.x = Math.max(0.01, s); ghost.visible = t > SWEPT
        const c1 = part(t, 7.2, 10.6), c2 = part(t, LEAVE, GONE); if (c2 > 0) { away.getPointAt(ramp(c2, 0, 1), p); away.getTangentAt(ramp(c2, 0, 1), w) } else { come.getPointAt(c1, p); come.getTangentAt(c1, w) } cow.position.set(p.x, floor(p.x, p.z), p.z); cow.rotation.y = Math.atan2(-w.z, w.x); cow.visible = t > 7.2
        const goes = c1 < 1 || (c2 > 0 && c2 < 1), moo = hold(t, GONE + 0.1, GONE + 0.3, GONE + 0.9, GONE + 1.1); legs.forEach((l, i) => (l.rotation.z = goes ? 0.45 * Math.sin(t * 9 + [0, 3.14, 3.6, 0.5][i]) : 0)); tail.rotation.set(0.5 * Math.sin(t * 3.1), 0, -0.15 + 0.1 * Math.sin(t * 2)); jaw.position.z = goes ? 0 : 0.014 * Math.sin(t * 9); jaw.position.y = 0.03 - 0.035 * moo; neck.rotation.z = -0.15 + 0.5 * moo + (goes ? 0.05 * Math.sin(t * 9) : 0); neck.rotation.y = -0.7 * hold(t, SWEPT, SWEPT + 0.2, LEAVE - 0.2, LEAVE)
        hide.forEach((m, i) => m.color.lerpColors(pale, red, ramp(s, [0.62, 0.55, 0.45, 0.2][i], [0.8, 0.7, 0.6, 0.4][i])));
      },
    }
  },
})
