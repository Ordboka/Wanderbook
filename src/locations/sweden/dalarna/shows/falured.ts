import * as T from 'three'
import { hold, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, pace, pen } from '@/engine/stagecraft'
import { WHITE, doll, limb } from '../../shared'
import { ground } from '../ground'

export const title = 'Red paint, white corners'
const GREY = '#a7a49b', DARK = '#7f7c75', RED = '#b03a28', DEEP = '#8d2c20'

export default defineFinale({
  text: 'In 1573 King Johan III had the roofs of Stockholm Castle painted with “mine bran” from Falun, mixed with tar, linseed oil or whale oil. The idea was that from below it would pass for copper, which cost more.',
  source: 'https://sv.wikipedia.org/wiki/R%C3%B6df%C3%A4rg',

  // Seven grey frames are nailed together on the ground and pushed up like the walls of a barn. The painters do not look where they are going, and a grey cow does not either. In the evening somebody is at home in the letters, and so is the cow.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z))
    const UP = 2.5, STEP = 0.32, LONG = 0.95, PAINT = 5.7, DONE = 10, COW = 8.2, SMEAR = 10.2, WHITES = 12, WALK = 13.1, HOME = 15.6, END = 19.4
    const CX = -0.5, CZ = 14.95, WIDE = 11.5
    // Carpenters do not bend boards, so here even a D has corners.
    const own: Parameters<typeof spell>[2] = {
      D: [0.68, (p) => [p([0, 0], [0, 1], [0.42, 1], [0.68, 0.72], [0.68, 0.28], [0.42, 0], [0, 0])]],
      R: [0.6, (p) => [p([0, 0], [0, 1], [0.42, 1], [0.6, 0.84], [0.6, 0.62], [0.42, 0.46], [0, 0.46]), p([0.26, 0.46], [0.6, 0])]],
      A: [0.74, (p) => [p([0, 0], [0.37, 1], [0.74, 0]), p([0.17, 0.46], [0.57, 0.46])]],
    }
    const name = spell('DALARNA', stage, own), size = WIDE / name.wide, letters = [0, 1, 2, 3, 4, 5, 6].map((n) => name.strokes.filter((s) => s.letter === n))
    const boxes = letters.map((ss) => { const xs = ss.flatMap((s) => [0, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1].map((k) => s.at(k).x)); return [Math.min(...xs), Math.max(...xs)] as const })
    const W = 0.17, line = pen(name.strokes, 0.15), BASE = letters.map((_, i) => { const x = (a: number) => CX + a * size; return Math.max(floor(x(boxes[i][0]), CZ), floor(x(boxes[i][1]), CZ)) })

    // ---------- the frames ----------
    /** A board from a to b, in letters, that can be drawn out of its first end. */
    const board = (g: T.Object3D, a: T.Vector2, b: T.Vector2, main: string, seam: string, fat: number, deep: number, joint = false) => { const o = kit.live(g, a.x * size, (a.y + 0.5) * size, 0), l = a.distanceTo(b) * size; o.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); kit.box(o, main, l, fat, deep, l / 2, -fat / 2, 0); if (joint) kit.disk(o, main, fat / 2, deep, 0, 0, -deep / 2, fat / 2, 16).rotation.x = Math.PI / 2; for (const k of [-0.17, 0.17]) for (const s of [-1, 1]) kit.box(o, seam, l * 0.996, 0.014, 0.004, l / 2, k * fat - 0.007, (s * deep) / 2); return o }
    const corners = (ss: typeof name.strokes) => ss.map((s) => { const out = [s.at(0)]; let way = s.way(0.001); for (let k = 0.004; k <= 1.0001; k += 0.004) { const w = s.way(Math.min(0.999, k)); if (w.dot(way) < 0.99) { const v = s.at(Math.max(0, k - 0.004)); out.push(v); way = w } } out.push(s.at(1)); return out })
    const frames = letters.map((ss, i) => {
      const g = kit.live(root, CX, BASE[i] - 0.02, CZ), reds: { o: T.Object3D; from: number; long: number }[] = [], posts: T.Object3D[] = [], poly = corners(ss)
      poly.forEach((v, j) => { let far = line.starts[name.strokes.indexOf(ss[j])]; const closed = v[0].distanceTo(v[v.length - 1]) < 0.01; for (let k = 1; k < v.length; k++) { const l = v[k - 1].distanceTo(v[k]), deep = 0.13 + (j ? -0.02 : 0) + (k % 2) * 0.006; board(g, v[k - 1], v[k], GREY, DARK, W * size, deep, k > 1 || closed); reds.push({ o: board(g, v[k - 1], v[k], RED, DEEP, W * size + 0.012, deep + 0.014, k > 1 || closed), from: far, long: l }); far += l } })
      // White corners: at the feet and at the tops, as on a house. More of them and nobody can read it.
      poly.forEach((v, j) => v.forEach((c, k) => { if ((k && c.distanceTo(v[0]) < 0.01) || Math.abs(c.y) < 0.49 || ((i === 0 || i === 4) && c.x > boxes[i][0] + 0.05 && !j)) return; const o = kit.live(g, c.x * size, (c.y + 0.5) * size, 0), h = W * size + 0.06; kit.box(o, WHITE, h, h * 0.94, 0.22, 0, c.y > 0 ? -h * 0.42 : -h * 0.6, 0); posts.push(o) }))
      for (const e of boxes[i]) { kit.ball(root, '#8d8b84', 0.17, CX + e * size, BASE[i] - 0.1, CZ + 0.03, 0.1, 0.15) }
      return { g, reds, posts, mid: ((boxes[i][0] + boxes[i][1]) / 2) * size + CX }
    })
    // Where there is a hole in a letter, somebody hangs a window in it.
    const windows = [[0, 0.33, 0.5, 0.28, 0.42], [1, 0.37, 0.58, 0.11, 0.13], [3, 0.37, 0.58, 0.11, 0.13], [4, 0.29, 0.73, 0.22, 0.26], [6, 0.37, 0.58, 0.11, 0.13]].map(([i, x, y, w, h]) => {
      const o = kit.live(frames[i].g, (boxes[i][0] + x) * size, y * size, 0), glass = new T.MeshStandardMaterial({ color: '#5d7389', emissive: '#ffb648', emissiveIntensity: 0, roughness: 0.35 }), u = w * size, v = h * size
      kit.box(o, WHITE, u + 0.09, v + 0.09, 0.07, 0, -v / 2 - 0.045, 0); kit.box(o, glass, u, v, 0.09, 0, -v / 2, 0); kit.box(o, WHITE, 0.03, v, 0.11, 0, -v / 2, 0); kit.box(o, WHITE, u, 0.03, 0.11, 0, -0.015, 0)
      const halo = kit.halo(o, '#ffc36a', 1.1 + v, 0, 0, 0.12, { always: true, strength: 0.5 }); return { o, glass, halo }
    })

    // ---------- the carpenters: one for each letter ----------
    const SHIRTS = ['#3f6f9f', '#d9c9a0', '#5a7d4a', '#e9e2d0', '#3f6f9f', '#c98a3a', '#5a7d4a'], HATS = ['#3a3a44', '#6a4a30', '#3a3a44']
    const men = frames.map((_, i) => { const d = doll(kit, root, SHIRTS[i], { trousers: i % 2 ? '#4a3f38' : '#37415a', hat: HATS[i % 3], hair: ['#8a5a34', '#d9b05a', '#5b4030'][i % 3] }), arms = [-1, 1].map((s) => limb(kit, d, SHIRTS[i], s)), hammer = kit.live(arms[1], 0.02, -0.19, 0); kit.rod(hammer, '#b98a58', [0, 0, -0.03], [0, 0, 0.2], 0.013); kit.box(hammer, '#6f777d', 0.04, 0.09, 0.045, 0, -0.05, 0.19); d.scale.setScalar(1.12); return { d, arms, hammer } })

    // ---------- the painters: a long brush, a bucket, and eyes only for the wall ----------
    const JOBS = [[0, 1], [2, 3], [4, 5], [6]], span = JOBS.map((js) => { const a = line.starts[name.strokes.indexOf(letters[js[0]][0])], end = letters[js[js.length - 1]], z = end[end.length - 1]; return [a, line.starts[name.strokes.indexOf(z)] + z.long] as const })
    const crew = JOBS.map((_, i) => { const d = doll(kit, root, '#ece5d4', { trousers: '#ece5d4', hat: '#f8f4ea', hair: '#8a5a34' }), arms = [-1, 1].map((s) => limb(kit, d, '#ece5d4', s)), pail = kit.live(arms[0], -0.02, -0.21, 0); kit.disk(pail, '#8d969c', 0.055, 0.1, 0, -0.14, 0, 0.065, 12); kit.disk(pail, RED, 0.058, 0.01, 0, -0.045, 0); kit.rod(pail, '#6f777d', [-0.055, -0.04, 0], [0, 0.01, 0], 0.006); kit.rod(pail, '#6f777d', [0.055, -0.04, 0], [0, 0.01, 0], 0.006)
      for (let k = 0; k < 7; k++) kit.ball(d, RED, 0.012 + 0.008 * (k % 3), Math.sin(k * 2.3 + i) * 0.075, 0.18 + 0.026 * k, 0.085, 0.012, 0.006); d.scale.setScalar(1.12)
      const pole = kit.live(root), stick = kit.live(pole); kit.rod(stick, '#c08a4e', [0, 0, 0], [0, 1, 0], 0.017); const head = kit.live(pole); kit.box(head, '#6a4a30', 0.24, 0.05, 0.07, 0, 0, 0); const wet = kit.live(head); kit.box(wet, RED, 0.25, 0.1, 0.075, 0, 0.045, 0); const white = kit.live(head); kit.box(white, '#ffffff', 0.25, 0.1, 0.075, 0, 0.045, 0); return { d, arms, pole, stick, head, wet, white } })

    // ---------- the cow ----------
    const cow = kit.live(root), hide = [0, 1, 2, 3].map(() => new T.MeshStandardMaterial({ color: '#b4b0a7', roughness: 0.9 })), PINK = '#e2a89c'; cow.scale.setScalar(1.2)
    for (const [k, o] of ([[[0.001, 0.29], [0.07, 0.28], [0.115, 0.24], [0.14, 0.16], [0.146, 0.09]], [[0.146, 0.09], [0.158, 0], [0.156, -0.1]], [[0.156, -0.1], [0.15, -0.2], [0.13, -0.29], [0.08, -0.34], [0.001, -0.355]]] as [number, number][][]).entries()) { const b = kit.lathe(cow, hide[k + 1], [...o].reverse(), 0, 0.41, 0, 24); b.rotation.z = -Math.PI / 2; b.scale.set(1.06, 1, 0.94) } kit.ball(cow, PINK, 0.075, -0.15, 0.26, 0, 0.05); for (const s of [-1, 1]) kit.rod(cow, PINK, [-0.14, 0.24, s * 0.03], [-0.14, 0.19, s * 0.03], 0.013)
    const neck = kit.live(cow, 0.24, 0.46, 0); kit.rod(neck, hide[0], [-0.05, -0.03, 0], [0.13, 0.1, 0], 0.085); kit.ball(neck, hide[0], 0.095, 0.17, 0.12, 0, 0.09, 0.08); kit.box(neck, hide[0], 0.14, 0.095, 0.1, 0.25, 0.03, 0); const jaw = kit.live(neck, 0.32, 0.03, 0); kit.box(jaw, PINK, 0.055, 0.085, 0.11, 0, 0, 0); for (const s of [-1, 1]) { kit.ball(jaw, '#8a5248', 0.013, 0.027, 0.055, s * 0.028); kit.ball(neck, '#ffffff', 0.026, 0.215, 0.135, s * 0.062); kit.ball(neck, '#241d2b', 0.017, 0.232, 0.135, s * 0.072); const ear = kit.ball(neck, hide[0], 0.03, 0.13, 0.15, s * 0.115, 0.022, 0.06); ear.rotation.x = s * 0.3 } kit.rod(neck, '#b8322c', [0.0, 0.1, 0.0], [0.09, -0.02, 0], 0.09); kit.lathe(neck, '#e2b04a', [[0, 0.06], [0.025, 0.055], [0.04, 0], [0, 0]], 0.09, -0.12, 0)
    const legs = [[0.17, 1], [0.17, -1], [-0.24, 1], [-0.24, -1]].map(([x, s]) => { const l = kit.live(cow, x, 0.32, s * 0.08); kit.box(l, hide[x > 0 ? 1 : 3], 0.075, 0.28, 0.075, 0, -0.28, 0); kit.box(l, '#3a322e', 0.085, 0.05, 0.085, 0, -0.32, 0); const sock = kit.live(l, 0, -0.27, 0); kit.box(sock, WHITE, 0.093, 0.2, 0.093, 0, 0, 0); return { l, sock } })
    const tail = kit.live(cow, -0.35, 0.48, 0); kit.rod(tail, hide[3], [0, 0, 0], [-0.04, -0.26, 0], 0.016); kit.ball(tail, WHITE, 0.035, -0.045, -0.29, 0, 0.06)

    const last = frames[6], SPOT = V(last.mid + 0.42, 0, CZ + 0.42), DOOR = V(last.mid, 0, CZ + 0.12), grey = new T.Color('#b4b0a7'), red = new T.Color(RED), p = V(), w = V(), u = V(), up = V(0, 1, 0)
    // From the right along the wall. Later a turn, and then backwards into the last letter, as into any other cowshed.
    const come = new T.CatmullRomCurve3([V(8.9, 0, 13.9), V(8.2, 0, CZ + 0.3), SPOT]), leave = new T.CubicBezierCurve3(SPOT, V(SPOT.x - 0.5, 0, SPOT.z), V(DOOR.x, 0, SPOT.z + 0.2), V(DOOR.x, 0, CZ + 1.05)), PARK = WALK + 1.35
    const wall = (d: number, z = 0.12, o = V()) => { line.at(d, w); return o.set(CX + w.x * size, 0.5 * size + w.y * size, CZ + z) }, brushAt = (i: number, t: number) => lerp(span[i][0], span[i][1], i < 3 ? pace(t, PAINT + i * 0.12, DONE - 0.5 + i * 0.12, 0.05) : pace(t, PAINT + 1.7, DONE, 0.05))
    const near = [last.mid - 0.1, 1.25, CZ + 0.3] as [number, number, number], mid: [number, number, number] = [CX, 1.15, CZ - 0.1], thud = (i: number): Cue => [UP + i * STEP + LONG - 0.05, () => { sound.note(36 + (i % 3) * 2, { voice: 'wood', dur: 0.35, vol: 0.32 }); sound.note([50, 54, 57, 62, 57, 62, 66][i], { voice: 'brass', dur: 0.3, vol: 0.05 }); sparks.burst([frames[i].mid, BASE[i] + 0.05, CZ], { n: 12, colors: ['#c9c2ad', '#ded8c6'], up: 0.7, speed: 1.2 }) }]
    // A schottische for people with paint on their hands, made up for this.
    const TUNE = '62:.75 66:.25 69:.75 66:.25 71:1 69:1 67:.75 64:.25 67:.75 71:.25 69:1 66:1 62:.75 66:.25 69:.75 74:.25 73:.5 71:.5 69:1 67:.5 66:.5 64:.5 61:.5 62:2'
    return {
      seconds: END,
      cues: [
        ...beat(0.25, 0.14, 15, (i) => { sound.note([67, 62, 64, 62][i % 4] + (i % 3), { voice: 'wood', dur: 0.06, vol: i % 2 ? 0.07 : 0.14 }); if (i % 2) sparks.burst([frames[0].mid + 0.5, BASE[0] + 0.35, CZ - 0.2], { n: 2, colors: ['#d8c090'], up: 0.8, size: 0.03 }) }),
        [UP - 0.05, () => sound.glide(120, 210, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], ...letters.map((_, i) => thud(i)),
        [PAINT, () => sound.tune(TUNE, { bpm: 210, voice: 'brass', vol: 0.055 })], ...beat(PAINT, 0.5714, 8, (i) => { sound.note([38, 43, 40, 38, 38, 45, 45, 38][i], { voice: 'organ', dur: 0.5, vol: 0.05 }); sound.note(57, { voice: 'wood', dur: 0.06, vol: 0.06, delay: 0.286 }) }), ...beat(PAINT, 0.36, 12, (i) => sound.hiss({ from: i % 2 ? 1500 : 800, to: i % 2 ? 700 : 1700, dur: 0.3, vol: 0.05 })),
        ...beat(COW + 0.2, 0.4, 5, (i) => sound.note(i % 2 ? 81 : 78, { voice: 'bell', dur: 0.3, vol: 0.035 })),
        [SMEAR, () => sound.hiss({ from: 900, to: 1800, dur: 0.4, vol: 0.12 })], [SMEAR + 0.5, () => sound.hiss({ from: 1800, to: 700, dur: 0.4, vol: 0.12 })], [SMEAR + 1.05, () => { sound.glide(165, 120, { dur: 0.7, type: 'sawtooth', vol: 0.075 }); sound.glide(330, 235, { dur: 0.7, type: 'triangle', vol: 0.04 }) }],
        ...beat(WHITES, 0.24, 4, (i) => { sound.note(74 + i * 4, { voice: 'glass', dur: 0.5, vol: 0.08 }); sound.hiss({ from: 2400, to: 1200, dur: 0.14, vol: 0.07 }) }), ...beat(WALK + 0.1, 0.42, 6, (i) => sound.note(i % 2 ? 81 : 78, { voice: 'bell', dur: 0.3, vol: 0.035 })),
        ...windows.map((_, i): Cue => [HOME + 0.75 + i * 0.16, () => sound.note([74, 78, 81, 86, 90][i], { voice: 'glass', dur: 1, vol: 0.07 })]),
        [HOME + 0.1, () => { sound.glide(150, 112, { dur: 0.9, type: 'sawtooth', vol: 0.08 }); sound.glide(300, 224, { dur: 0.9, type: 'triangle', vol: 0.05 }) }], [HOME + 1.55, () => { perform('paint', 'horse', 'midsummer', 'toilet'); sound.tune('69:.5 74:.5 78:.5 81:2', { bpm: 200, voice: 'brass', vol: 0.07 }) }], chord(sound, HOME + 1.55, [38, 50, 57, 62, 66], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: -18, pitch: 17, near: 0.085, target: [frames[0].mid + 0.7, BASE[0] + 0.35, CZ - 0.7] }, { at: UP - 0.5, turn: -14, pitch: 18, near: 0.095, target: [frames[0].mid + 0.7, BASE[0] + 0.4, CZ - 0.7] }, { at: UP + 0.6, turn: -10, pitch: 22, near: 0.17, target: [frames[0].mid + 0.7, BASE[0] + 0.6, CZ - 0.6] }, { at: UP + 2.4, turn: -6, pitch: 20, near: 0.36, target: mid }, { at: PAINT + 0.3, turn: -8, pitch: 17, near: 0.2, target: [frames[1].mid, 1.3, CZ] }, { at: PAINT + 1.7, turn: -8, pitch: 17, near: 0.23, target: [frames[2].mid, 1.3, CZ] },
        { at: DONE - 1.9, turn: -5, pitch: 18, near: 0.37, target: mid }, { at: DONE - 0.9, turn: -5, pitch: 18, near: 0.36, target: mid }, { at: SMEAR + 0.1, turn: -14, pitch: 13, near: 0.14, target: near }, { at: WALK + 0.2, turn: -14, pitch: 13, near: 0.13, target: near }, { at: HOME - 0.3, turn: -10, pitch: 12, near: 0.14, target: near }, { at: HOME + 0.6, turn: -10, pitch: 12, near: 0.135, target: near }, { at: HOME + 2.2, turn: -7, pitch: 17, near: 0.38, target: mid }, { at: END, turn: -7, pitch: 17, near: 0.39, target: mid },
      ],
      light: (t) => { const dusk = ramp(t, WALK - 0.6, HOME + 1); return { night: 0.62 * dusk * (1 - ramp(t, END - 0.7, END)), sky: dusk > 0 ? ['#4a5a94', '#ff9d6b'] : ['#86b7dd', '#fbe6c0'], sun: dusk > 0 ? '#ffa46a' : '#ffe6b8', much: lerp(0.5, 0.75, dusk) * hold(t, 0, 0.8, END - 0.9, END) } },
      play(t) {
        const party = hold(t, HOME + 1.5, HOME + 1.7, END - 0.4, END)
        frames.forEach(({ g, reds, posts, mid: x }, i) => {
          const at = UP + i * STEP, k = part(t, at, at + LONG), lie = 1 - k * k * (1.6 - 0.6 * k), j = JOBS.findIndex((js) => js.includes(i)), d = brushAt(j, t); g.rotation.x = -1.4 * lie + 0.05 * Math.sin((t - at - LONG) * 17) * Math.exp(-Math.max(0, t - at - LONG) * 6) * (t > at + LONG ? 1 : 0)
          for (const { o, from, long } of reds) { const r = part(d, from, from + long); o.visible = r > 0.001; o.scale.x = Math.max(0.001, r) }
          posts.forEach((o, n) => { const s = pop(part(t, WHITES + i * 0.1 + n * 0.05, WHITES + 0.3 + i * 0.1 + n * 0.05)); o.visible = s > 0.01; o.scale.setScalar(Math.max(0.01, s)) })
          // On his knees with the hammer, then behind the frame with both hands on it, and at last at the side to have a look.
          const { d: man, arms, hammer } = men[i], push = ramp(t, at - 0.35, at), rest = ramp(t, at + LONG + 0.1, at + LONG + 0.9), a = -g.rotation.x, side = boxes[i][1] * size + CX + 0.27, tall = 0.62 * size
          p.set(side, 0, CZ - 0.75); u.set(x, 0, CZ - Math.sin(a) * tall - 0.24); p.lerp(u, push); u.set(i === 5 ? side - 0.85 : side - 0.02, 0, CZ - (i === 5 ? 0.6 : 0.42)); p.lerp(u, rest); p.y = floor(p.x, p.z); man.position.copy(p); man.position.y += 0.12 * party * Math.abs(Math.sin(t * 8 + i)); man.scale.y = 1.12 * (1 - 0.22 * (1 - push))
          man.rotation.y = lerp(lerp(-Math.PI / 2, 0, push), 0.1, rest); const hit = Math.abs(Math.sin(t * 11.2 + i * 1.1)); arms[0].rotation.x = lerp(lerp(-0.7, -1.9 - 0.5 * lie, push), -2.7 * party, rest); arms[1].rotation.x = lerp(lerp(-0.55 - 1.1 * hit, -1.9 - 0.5 * lie, push), -2.7 * party, rest); hammer.visible = push < 0.5
        })
        // Paint goes on from the ground, with a long arm.
        const walk = part(t, COW, SMEAR - 0.15), off = part(t, WALK, HOME), smear = part(t, SMEAR, SMEAR + 0.9)
        if (off > 0) { const k = Math.min(0.999, ramp(t, WALK, PARK)); leave.getPointAt(k, p); leave.getTangentAt(k, w); p.lerp(DOOR, ramp(t, PARK, HOME)) } else { come.getPointAt(walk, p); come.getTangentAt(walk, w) } cow.position.set(p.x, floor(p.x, p.z), p.z); cow.rotation.y = Math.atan2(-w.z, w.x)
        const goes = walk < 1 || (off > 0 && off < 1); legs.forEach(({ l, sock }, i) => { l.rotation.z = goes ? 0.45 * Math.sin(t * 9 + [0, 3.14, 3.6, 0.5][i]) : 0; const s = pop(part(t, WHITES + 0.02 + i * 0.24, WHITES + 0.2 + i * 0.24)); sock.visible = s > 0.01; sock.scale.setScalar(Math.max(0.01, s)) })
        cow.position.y += goes ? 0.015 * Math.abs(Math.sin(t * 9)) : 0; tail.rotation.set(0.5 * Math.sin(t * 3.1), 0, -0.15 + 0.1 * Math.sin(t * 2)); jaw.position.z = goes ? 0 : 0.014 * Math.sin(t * 9); const moo = hold(t, SMEAR + 1, SMEAR + 1.15, SMEAR + 1.6, SMEAR + 1.8) + hold(t, HOME + 0.05, HOME + 0.25, HOME + 0.9, HOME + 1.1); jaw.position.y = 0.03 - 0.035 * moo; neck.rotation.z = -0.25 + 0.5 * moo + (goes ? 0.05 * Math.sin(t * 9) : 0); neck.rotation.y = -0.75 * hold(t, SMEAR + 0.85, SMEAR + 1.05, WHITES + 0.7, WALK)
        hide.forEach((m, i) => m.color.lerpColors(grey, red, smear >= 1 ? 1 : ramp(smear * 1.3, i * 0.25, i * 0.25 + 0.28)))
        crew.forEach(({ d: man, arms, pole, stick, head, wet, white }, i) => {
          const start = PAINT + (i < 3 ? i * 0.12 : 1.7), end = i < 3 ? DONE - 0.5 + i * 0.12 : DONE, x0 = 8.6 + i * 0.5, d = brushAt(i, t), tip = wall(d, 0.13, V()); tip.y += BASE[JOBS[i][0]]
          const arrive = ramp(t, PAINT - 1.5 + (i === 3 ? 1.6 : 0) - (i < 2 ? 0.8 - i * 0.4 : 0), start), sweep = i === 3 && t > DONE + 0.05
          let x = tip.x + 0.1, z = CZ + 0.72 + 0.12 * Math.sin(d * 1.7)
          if (i < 3 && t > end) { const k = ramp(t, end + 0.1, end + 0.8); x = lerp(x, boxes[JOBS[i][1]][1] * size + CX + 0.2, k); z = lerp(z, CZ + 0.7, k) }
          if (sweep) { const k = ramp(t, DONE + 0.05, SMEAR); x = lerp(x, SPOT.x + 0.1, k); z = lerp(z, CZ + 1.28, k); const b = V(lerp(SPOT.x + 0.5, SPOT.x - 0.5, smear), floor(SPOT.x, SPOT.z) + 0.5 + 0.16 * Math.sin(smear * 19), SPOT.z + 0.24), s = part(t, WHITES, WHITES + 0.96); if (s > 0) { const n = Math.min(3, Math.floor(s * 4)); b.set(SPOT.x + [0.23, 0.23, -0.32, -0.32][n], floor(SPOT.x, SPOT.z) + 0.16 + 0.07 * Math.sin(t * 26), SPOT.z + 0.2) } tip.lerp(b, ramp(t, DONE + 0.05, SMEAR)) }
          man.position.set(lerp(x0, x, arrive), 0, lerp(CZ - 0.2, z, arrive)); const back = i === 3 ? ramp(t, WALK - 0.1, WALK + 0.8) : 0; man.position.x += 1.15 * back; man.position.z -= 0.35 * back; man.position.y = floor(man.position.x, man.position.z) + (arrive < 1 ? 0.05 * Math.abs(Math.sin(t * 10 + i)) : 0.12 * party * Math.abs(Math.sin(t * 8 + i)))
          const work = arrive >= 1 && t < (i === 3 ? WALK - 0.1 : end + 0.1), hands = man.position.clone().setY(man.position.y + 0.5), carry = u.set(0.12, 1, 0.1).normalize().clone(); hands.x += 0.1; hands.z += work ? -0.16 : 0.12
          // A step back when he sees what he has done, and then: well, now that we are here.
          const doubt = i === 3 ? hold(t, SMEAR + 0.95, SMEAR + 1.05, WHITES - 0.25, WHITES - 0.05) : 0; man.position.z += 0.22 * doubt; hands.z += 0.22 * doubt
          man.rotation.y = arrive < 1 ? -Math.PI / 2 : work ? Math.PI : lerp(Math.PI, i === 3 ? -0.5 : 0.1, i === 3 ? back : ramp(t, end + 0.1, end + 0.7))
          const goal = tip.clone().sub(hands), l = Math.max(0.35, goal.length()), k = work ? 1 - doubt : 0; goal.normalize(); goal.lerp(carry, 1 - k).normalize(); pole.position.copy(hands).addScaledVector(goal, -0.3); pole.quaternion.setFromUnitVectors(up, goal); const reach = lerp(1.1, l, k) + 0.3; stick.scale.y = reach - 0.06; head.position.y = reach - 0.09
          const pale = i === 3 && t > WHITES - 0.3; wet.visible = !pale; white.visible = pale; for (const o of [man, pole]) o.visible = arrive > 0 && t > PAINT - 2.2
          arms[1].rotation.x = work ? -1.75 : -1.5; arms[0].rotation.x = work ? -0.3 : -0.1 - 0.1 * Math.sin(t * 6); arms[1].rotation.z = 0
        })
        // Home.
        windows.forEach(({ o, glass, halo }, n) => { const s = pop(part(t, WHITES + 0.5 + n * 0.1, WHITES + 0.85 + n * 0.1)), lit = ramp(t, HOME + 0.75 + n * 0.16, HOME + 0.95 + n * 0.16); o.visible = s > 0.01; o.scale.setScalar(Math.max(0.01, s)); glass.emissiveIntensity = 1.15 * lit; halo.material.opacity = 0.5 * lit; halo.visible = lit > 0.01 })
      },
    }
  },
})
