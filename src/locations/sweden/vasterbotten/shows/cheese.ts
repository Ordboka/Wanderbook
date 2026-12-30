import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, ground as sheetOn, pace, pen, steer } from '@/engine/stagecraft'
import { ground } from '../ground'
import { hush, local } from '../stage'

export const title = 'Six mice and a stamp'
const AT = [-7, 10.4], R = 4.45

/** A mouse of about 1 long, nose towards +x. */
function mouse(kit: Kit, p: T.Object3D, fur: string) {
  const g = kit.live(p), b = kit.live(g, 0, 0.19, 0), head = kit.live(b, 0.27, 0.04, 0)
  kit.ball(b, fur, 0.32, -0.05, 0, 0, 0.19, 0.2); kit.ball(b, '#efe6e2', 0.22, 0, -0.06, 0, 0.13, 0.15); kit.ball(head, fur, 0.18, 0.02, 0, 0, 0.14, 0.14); kit.cone(head, fur, 0.1, 0.17, 0.12, -0.01, 0, 9).rotation.z = -Math.PI / 2; kit.ball(head, '#ff9fae', 0.034, 0.29, -0.01, 0)
  for (const s of [-1, 1]) { const e = kit.ball(head, fur, 0.115, -0.05, 0.15, s * 0.12, 0.115, 0.03); e.rotation.y = s * -0.5 + Math.PI / 2; const i = kit.ball(head, '#ffb3bd', 0.08, -0.03, 0.15, s * 0.12, 0.08, 0.03); i.rotation.y = e.rotation.y; kit.ball(head, '#1d1722', 0.026, 0.13, 0.055, s * 0.088) }
  const tail = kit.live(b, -0.34, -0.06, 0); kit.tube(tail, '#e8a0a6', [[0, 0, 0], [-0.14, -0.03, 0.05], [-0.28, -0.02, -0.05], [-0.42, 0.03, 0.03]], 0.02)
  const feet = [-1, 1].flatMap((s) => [-0.18, 0.14].map((x) => { const f = kit.live(g, x, 0.03, s * 0.11); kit.ball(f, '#ffb3bd', 0.045, 0.02, 0, 0, 0.03); return f }))
  return { g, b, head, tail, feet }
}

export default defineFinale({
  text: 'After three days in salt water, a Västerbotten cheese lies and rests for eighteen days, and every day somebody comes and turns it. More than a year later it is judged by smell, taste, texture and looks. Only a cheese that passes may carry the name.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4sterbottensost',

  // The cheese master blows out the lantern and nods off, and six mice eat the name into the biggest cheese of all. When he wakes up, two of them pretend to be the dots of the Ä. He looks for a long time. Then he gets out the stamp.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), TOP = 2.15, LOW = 1.22
    const DARK = 2.35, PEEK = 2.8, EAT = 3.9, FULL = 10.2, WAKE = 10.9, READ = 12.1, STAMP = 15, END = 18.6
    hush(stage)
    const sheet = sheetOn(stage, 'VÄSTER\nBOTTEN', { at: [AT[0], TOP + 0.004, AT[1] - 0.12], wide: 6.55 }), { size, put } = sheet
    // ---------- a cheese on a board of spruce ----------
    const board = kit.live(root, AT[0], 0, AT[1]); kit.disk(board, '#c99a63', R + 0.35, 0.16, 0, LOW - 0.16, 0, R + 0.35, 56); for (let i = -4; i <= 4; i++) kit.box(board, '#a87b49', 2 * Math.sqrt((R + 0.3) ** 2 - (i * 1.02) ** 2), 0.162, 0.025, 0, LOW - 0.16, i * 1.02)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = Math.cos(a) * (R - 0.1), z = Math.sin(a) * (R - 0.1), b = land.floor(AT[0] + x, AT[1] + z) - 0.05; if (b < LOW - 0.16) kit.disk(board, '#8f6540', 0.13, LOW - 0.16 - b, x, b, z) }
    kit.lathe(board, '#e9a93a', [[0, LOW], [R - 0.12, LOW], [R, LOW + 0.1], [R, TOP - 0.12], [R - 0.05, TOP - 0.03], [R - 0.16, TOP], [R - 0.19, TOP - 0.02]], 0, 0, 0, 80); kit.disk(board, '#fbe08c', R - 0.17, 0.05, 0, TOP - 0.05, 0, R - 0.17, 80)
    for (let i = 0; i < 230; i++) { const a = dice(i, 1) * 6.283, d = (R - 0.3) * Math.sqrt(dice(i, 2)); const m = kit.mesh(board, new T.CircleGeometry(0.018 + 0.025 * dice(i, 3), 7).rotateX(-Math.PI / 2), '#e3b754', Math.cos(a) * d, TOP + 0.002, Math.sin(a) * d); m.scale.x = 1 + dice(i, 4) }
    // The master's corner: a shelf with cheeses of the usual size, and one that has been tried.
    const nook = kit.live(root, AT[0] + R + 0.98, TOP, AT[1] + 0.2), deep = land.floor(AT[0] + R + 0.98, AT[1]) - TOP - 0.1; kit.box(nook, '#c99a63', 1.45, 0.1, 2.9, 0, -0.1, 0); for (const a of [-0.62, 0.62]) for (const b of [-1.32, 1.32]) kit.box(nook, '#8f6540', 0.1, -deep + 1.5 * (b < 0 ? 1 : 0), 0.1, a, deep, b); kit.box(nook, '#c99a63', 1.45, 0.07, 0.8, 0, 0.8, -1); kit.box(nook, '#a87b49', 1.45, 1.4, 0.05, 0, 0, -1.4)
    const round = (x: number, y: number, z: number, cut = 0) => { const g = new T.CylinderGeometry(0.3, 0.3, 0.2, 26, 1, false, 0, Math.PI * 2 - cut).translate(0, 0.1, 0), m = kit.mesh(nook, g, '#e9a93a', x, y, z); m.rotation.y = 2.2; kit.mesh(nook, new T.CylinderGeometry(0.275, 0.275, 0.204, 26, 1, false, 0, Math.PI * 2 - cut).translate(0, 0.1, 0), '#fbe08c', x, y, z).rotation.y = 2.2; if (cut) for (const a of [0, -cut]) { const f = kit.box(nook, '#fbe08c', 0.004, 0.2, 0.3, x, y, z); f.geometry = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0.5); f.rotation.y = 2.2 + a } }
    round(-0.34, 0, -1); round(0.36, 0, -1.02); round(-0.34, 0.2, -1); round(0.36, 0.2, -1.02); round(-0.3, 0.87, -1, 1); round(0.4, 0.87, -1.02)
    kit.disk(nook, '#8f6540', 0.2, 0.3, 0.1, 0, 0.35, 0.22, 12); kit.disk(nook, '#d9534a', 0.21, 0.05, 0.1, 0.3, 0.35)
    const lamp = kit.live(root); kit.disk(lamp, '#3b3540', 0.1, 0.03); kit.disk(lamp, '#3b3540', 0.09, 0.03, 0, 0.23, 0, 0.03); kit.ring(lamp, '#3b3540', 0.07, 0.009, 0, 0.31, 0); for (let i = 0; i < 4; i++) kit.rod(lamp, '#3b3540', [Math.cos(i * 1.57) * 0.08, 0.02, Math.sin(i * 1.57) * 0.08], [Math.cos(i * 1.57) * 0.08, 0.24, Math.sin(i * 1.57) * 0.08], 0.008); const flame = kit.live(lamp); kit.cone(flame, kit.lit('#ffd75a'), 0.045, 0.15, 0, 0.04, 0, 8); kit.halo(flame, '#ffb84a', 0.75, 0, 0.12, 0, { always: true, strength: 0.7 }); for (const [r, o] of [[0.32, 0.16], [0.6, 0.13], [0.95, 0.1], [1.35, 0.07]]) kit.mesh(flame, new T.CircleGeometry(r, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb02a', transparent: true, opacity: o, depthWrite: false }), 0, 0.012, 0)

    // ---------- the master ----------
    const K = 2.1, man = local(kit, root, '#fdfcf8', { trousers: '#e8eef4', hair: '#8a6a4c' }), g = man.g; g.scale.setScalar(K); kit.lathe(g, '#fdfcf8', [[0.1, 0], [0.105, 0.03], [0.085, 0.06], [0.1, 0.13], [0.06, 0.17], [0, 0.175]], 0, 0.475, -0.01, 12); kit.ball(g, '#8a6a4c', 0.055, 0, 0.392, 0.078, 0.018, 0.02); kit.box(g, '#4f86c6', 0.15, 0.17, 0.012, 0, 0.15, 0.103)
    const brush = kit.live(man.arms[1], 0.02, -0.2, 0.02); kit.box(brush, '#a87b49', 0.05, 0.03, 0.13); kit.box(brush, '#f4efe3', 0.04, 0.035, 0.12, 0, -0.035, 0)
    const stamp = kit.live(root); kit.disk(stamp, '#5b3a2c', 0.36, 0.13, 0, 0, 0, 0.33, 26); kit.disk(stamp, '#7a4f3a', 0.06, 0.38, 0, 0.13, 0); kit.ball(stamp, '#7a4f3a', 0.11, 0, 0.55, 0)
    const seal = kit.live(sheet.group), red = '#b8322c', SX = 0.32, SY = -1.86; seal.position.set(SX - 0.06, SY, 0.006); seal.scale.setScalar(1.25); kit.ring(seal, red, 0.235, 0.017).scale.z = 0.2; kit.ring(seal, red, 0.19, 0.008).scale.z = 0.2; for (const [a, b] of [[[-0.105, 0.005], [-0.03, -0.075]], [[-0.03, -0.075], [0.11, 0.095]]]) { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), m = kit.mesh(seal, new T.PlaneGeometry(n + 0.03, 0.045), red, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.004); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) }

    // ---------- six mice, two letters each ----------
    const cut = new T.MeshStandardMaterial({ color: '#a8691a', roughness: 0.9, side: T.DoubleSide }), base = new T.MeshStandardMaterial({ color: '#d99a30', roughness: 0.9, side: T.DoubleSide }), line = sheet.strokes, DOTS = line.filter((s) => s.letter === 1 && s.long < 0.1)
    const crew = Array.from({ length: 6 }, (_, i) => {
      const letters = [[0, 1], [2, 3], [4, 5], [7, 8], [9, 10], [11, 12]][i], own = line.filter((s) => letters.includes(s.letter) && s.long > 0.1), pn = pen(own, 0.16), m = mouse(kit, root, ['#8f8790', '#a98f78', '#77707e', '#b3a29a', '#8a7a6c', '#9a92a4'][i]), a = own[0].at(0), z = own[own.length - 1].at(1)
      const wall = band(sheet.group, own, pn.starts, cut, { half: 0.105, z: 0.003 }), floor = band(sheet.group, own.map((s) => ({ ...s, at: (k: number) => { const v = s.at(k); v.x += 0.018; v.y -= 0.024; return v } })), pn.starts, base, { half: 0.075, z: 0.014 })
      const rim = [[-2.75, 1.65], [-0.45, 3.2], [2.9, 1.3], [-3.15, -0.7], [1.2, -2.95], [3.15, -0.6]][i], home = i < 2 ? DOTS[i].at(0.5) : i === 2 ? { x: 2.35, y: 2.2 } : i === 3 ? { x: -2.55, y: -2 } : i === 4 ? { x: 1.7, y: -2.75 } : { x: 3.1, y: -0.75 }
      return { m, pn, wall, floor, a, z, rim, home, i, from: EAT + 0.12 * i, to: FULL - 0.5 * dice(i, 4) }
    })
    // Under the dots: what the two of them left behind.
    const bites = DOTS.map((d) => { const c = kit.live(sheet.group), p = d.at(0.5); c.position.set(p.x, p.y, 0); for (const [r, m, z, o] of [[0.13, cut, 0.003, 0], [0.098, base, 0.014, 0.02]] as const) kit.mesh(c, new T.CircleGeometry(r, 18), m, o, -o, z); return c })

    const w = V(), v = V(), u = V(), to = V(), q = new T.Quaternion(), corner = put(2.05, -1.92, 0), seat = V(AT[0] + R + 0.98 + 0.1, TOP, AT[1] + 0.55), read = put(1.32, -1.95, 0), work = put(SX + 0.36, SY + 0.02, 0)
    const MUNCH: Cue[] = beat(EAT + 0.2, 0.115, 52, (i) => sound.hiss({ from: 2600 + 500 * (i % 3), to: 1500, dur: 0.06, vol: 0.055 })), step = (at: number, n: number): Cue[] => beat(at, 0.24, n, (i) => sound.note(i % 2 ? 45 : 48, { voice: 'wood', dur: 0.07, vol: 0.08 }))
    const dotsAt = put(-1.35, 1.0, 0.1).toArray(), full: [number, number, number] = [AT[0] + 0.35, TOP - 0.2, AT[1] + 0.1]
    return {
      seconds: END,
      cues: [
        ...beat(0.15, 0.28, 5, () => sound.hiss({ from: 1700, to: 900, dur: 0.18, vol: 0.06 })), [DARK, () => sound.hiss({ from: 700, to: 300, dur: 0.35, vol: 0.13 })], ...beat(DARK + 0.55, 2.1, 4, () => { sound.glide(75, 95, { dur: 0.75, vol: 0.05, type: 'sawtooth' }); sound.glide(420, 260, { dur: 0.7, vol: 0.015, delay: 0.9 }) }),
        ...beat(PEEK, 0.13, 6, (i) => sound.note([88, 91, 86, 93, 90, 95][i], { voice: 'wood', dur: 0.05, vol: 0.05 })), ...MUNCH, ...beat(EAT + 0.2, 0.3, 21, (i) => sound.note([64, 71, 67, 71, 65, 72, 69, 72, 62, 69, 65, 69, 64, 71, 67, 71, 76, 74, 72, 71, 67][i], { voice: 'wood', dur: 0.12, vol: 0.07 })), ...beat(EAT + 0.2, 0.6, 10, (i) => sound.note([40, 47, 41, 48, 38, 45, 40, 47, 43, 47][i], { voice: 'wood', dur: 0.2, vol: 0.1 })),
        ...beat(EAT + 0.25, 0.23, 26, (i) => { const c = crew[i % 6], d = c.pn.at(pace(EAT + 0.25 + i * 0.23, c.from, c.to, 0.06) * c.pn.long, V()); sparks.burst(put(d.x, d.y, 0.12), { n: 7, colors: ['#fbe08c', '#f3c95c'], up: 1.1, speed: 0.7, size: 0.032, life: 0.7 }) }),
        [WAKE, () => { sound.glide(180, 420, { dur: 0.25, vol: 0.09, type: 'triangle' }); sound.hiss({ from: 900, to: 3000, dur: 0.25, vol: 0.1 }) }], ...step(WAKE + 0.45, 5), chord(sound, READ, [52, 58, 64], { dur: 1.4, vol: 0.022 }), [READ + 1.2, () => sound.glide(240, 330, { dur: 0.4, vol: 0.06, type: 'triangle' })], [READ + 1.75, () => sound.note(98, { voice: 'glass', dur: 0.2, vol: 0.05 })],
        [STAMP, () => { sound.note(29, { voice: 'wood', dur: 0.7, vol: 0.55 }); sound.hiss({ from: 500, to: 120, dur: 0.35, vol: 0.25 }); sparks.burst(put(SX, SY, 0.05), { n: 26, colors: ['#fbe08c', '#fff3c4'], up: 1.2, speed: 1.9, size: 0.035 }) }], ...beat(STAMP + 0.15, 0.06, 6, (i) => sound.glide(1500 + 180 * i, 2300 + 180 * i, { dur: 0.09, vol: 0.035 })), [STAMP + 0.8, () => sound.tune('72:.5 71:.5 72:.5 76:.5 79:.5 84:2', { bpm: 260, voice: 'wood', vol: 0.13 })], chord(sound, STAMP + 1.95, [48, 55, 60, 64, 67], { dur: 1.6 }),
      ],
      shots: [
        { at: 0, turn: 14, pitch: 22, near: 0.13, target: corner.clone().add(V(0.4, 0.45, 0)).toArray() }, { at: DARK - 0.4, turn: 10, pitch: 22, near: 0.14, target: seat.clone().add(V(-0.45, 0.45, 0)).toArray() }, { at: PEEK + 0.1, turn: 4, pitch: 26, near: 0.15, target: put(1.7, 0.9, 0.2).toArray() }, { at: EAT + 0.5, turn: -4, pitch: 30, near: 0.13, target: put(-1.5, 0.6, 0.1).toArray() }, { at: EAT + 2.2, turn: -6, pitch: 36, near: 0.16, target: put(-1.2, 0.3, 0).toArray() }, { at: EAT + 4.4, turn: 0, pitch: 52, near: 0.28, target: full }, { at: WAKE + 0.3, turn: 2, pitch: 50, near: 0.28, target: full },
        { at: READ + 0.1, turn: 4, pitch: 30, near: 0.17, target: put(0.4, -0.5, 0.3).toArray() }, { at: READ + 1.2, turn: -5, pitch: 30, near: 0.095, target: dotsAt }, { at: READ + 1.95, turn: -5, pitch: 30, near: 0.095, target: dotsAt }, { at: STAMP - 0.1, turn: 2, pitch: 36, near: 0.2, target: put(0.2, -0.9, 0.2).toArray() }, { at: STAMP + 1.6, turn: 0, pitch: 53, near: 0.28, target: full }, { at: END, turn: 0, pitch: 52, near: 0.29, target: full },
      ],
      light: (t) => ({ night: hold(t, 0, 0.6, END - 0.6, END) * (0.5 + 0.28 * hold(t, DARK, DARK + 0.4, WAKE, WAKE + 0.3)) - 0.12 * hold(t, STAMP + 0.4, STAMP + 1.4, END - 0.6, END), sky: ['#2a2350', '#8a5a6a'], much: 0.5 * hold(t, 0, 0.6, END - 0.6, END) }),
      play(t) {
        // The master: brushes, sits down, wakes up, reads, thinks, stamps.
        const go = ramp(t, 1.35, 2.15), up = ramp(t, WAKE + 0.4, WAKE + 1.5), over = ramp(t, STAMP - 1.25, STAMP - 0.75), sit = hold(t, 2, 2.3, WAKE + 0.1, WAKE + 0.4), asleep = hold(t, DARK + 0.3, DARK + 0.7, WAKE - 0.08, WAKE), walk = (go > 0 && go < 1) || (up > 0 && up < 1) || (over > 0 && over < 1), hit = part(t, STAMP - 0.12, STAMP), raise = hold(t, STAMP - 0.75, STAMP - 0.3, STAMP - 0.12, STAMP), bump = hop(t, STAMP, STAMP + 0.3), nod = hold(t, STAMP + 1, STAMP + 1.2, END - 0.3, END)
        g.position.copy(corner).lerp(seat, go * (1 - up)); if (up > 0) g.position.lerpVectors(seat, read, up).lerp(work, over); g.position.y = TOP + 0.05 * Math.abs(Math.sin(t * 13)) * (walk ? 1 : 0) + 0.3 * sit; g.position.z -= 0.12 * sit
        g.rotation.set(0.3 * hold(t, 0, 0.2, 1.2, 1.4) + 0.25 * asleep + 0.32 * hold(t, READ + 0.1, READ + 0.4, READ + 1.6, READ + 1.9) - 0.12 * raise + 0.35 * hold(t, STAMP - 0.1, STAMP, STAMP + 0.35, STAMP + 0.6), t < 1.35 ? -0.9 : t < 2.05 ? 1.4 : up <= 0 ? -0.35 * (1 - asleep) - 0.2 : lerp(lerp(-1.6, -2.55, ramp(t, READ - 0.2, READ + 0.2)), -1.45, over) + 1.1 * ramp(t, STAMP + 0.7, STAMP + 1), 0.12 * asleep + 0.1 * Math.sin(t * 5) * hold(t, READ + 0.3, READ + 0.5, READ + 1.4, READ + 1.6), 'YXZ')
        const legs = 0.9 * raise; man.arms[1].rotation.x = t < 1.35 ? -0.95 + 0.25 * Math.sin(t * 22) : -0.3 - 2.3 * hold(t, READ + 0.35, READ + 0.6, READ + 1.5, READ + 1.7) - (over > 0 && t < STAMP + 0.6 ? 1.15 + legs : 0) - 2.5 * nod; man.arms[0].rotation.x = -0.9 * hold(t, 1.2, 1.4, DARK + 0.2, DARK + 0.5) - (over > 0 && t < STAMP + 0.6 ? 1.15 + legs : 0) - 0.7 * (1 - over) * up; brush.visible = t < 2.1; man.gape(asleep > 0.5 ? 0.6 + 0.4 * Math.sin(t * 3) : 0.25 + 0.6 * hold(t, READ + 0.1, READ + 0.3, READ + 1.4, READ + 1.6)); man.mouth.position.y = 0.374
        const lit = t < DARK || t > WAKE + 0.15; flame.visible = lit; flame.scale.setScalar(1 + 0.08 * Math.sin(t * 17)); lamp.position.set(AT[0] + R + 0.45, TOP, AT[1] + 1.05); if (t > WAKE + 0.4 && t < STAMP - 1.2) lamp.position.set(0, 0.32, 0.14).add(V(-0.07, -0.13, 0.09)).multiplyScalar(K).applyEuler(g.rotation).add(g.position); else if (t >= STAMP - 1.2) lamp.position.copy(read).add(V(0.75, 0, 0.25)); lamp.scale.setScalar(1.35)
        // The stamp is as tall as his chest.
        stamp.visible = t > READ + 1.5; v.copy(put(SX, SY, 0)); const ready = ramp(t, STAMP - 0.75, STAMP - 0.55); stamp.position.copy(v); stamp.position.y = TOP + 0.02 + (0.55 * raise + 0.22 * (1 - ready)) * (1 - hit); if (ready < 1) stamp.position.lerpVectors(w.set(0, 0.2, 0.3).multiplyScalar(K).applyEuler(g.rotation).add(g.position).setY(TOP + 0.28), V(v.x, TOP + 0.5, v.z), ready); if (t > STAMP + 0.55) { const o = ramp(t, STAMP + 0.55, STAMP + 0.95); stamp.position.lerpVectors(v, put(1.42, -1.9, 0), o); stamp.position.y = TOP + 0.02 + 0.5 * hop(o, 0, 1) } if (t > READ + 1.5 && t < STAMP - 1.2) stamp.position.copy(read).add(V(-0.42, 0.02, 0.2)); seal.visible = t > STAMP - 0.02
        board.position.y = -0.025 * bump
        for (const { m, pn, wall, floor, a, z, rim, home, i, from, to: done } of crew) {
          const k = pace(t, from, done, 0.06), d = k * pn.long, peek = part(t, PEEK + 0.06 * i, from), shock = hop(t, STAMP, STAMP + 0.42), flee = part(t, STAMP + 0.4 + 0.05 * i, STAMP + 1.05 + 0.05 * i); wall.shown(k > 0 ? d : -1); floor.shown(k > 0 ? d : -1)
          let lift = 0, busy = 0; const pose = (now: number, out: T.Vector3) => { if (now < from) { const p2 = part(now, PEEK + 0.06 * i, from), r = Math.max(0, (p2 - 0.45) / 0.55); return out.set(lerp(rim[0], a.x, r), lerp(rim[1], a.y, r), 0) } const n = pace(now, from, done, 0.06) * pn.long; if (now <= done) return pn.at(n, out); const h = part(now, Math.max(done, WAKE - 0.55), WAKE + 0.12); return out.set(lerp(z.x, home.x, h), lerp(z.y, home.y, h), 0) }
          pose(t, u); pose(Math.min(t + 0.07, WAKE + 0.12), to); if (to.distanceTo(u) < 0.004) pose(t - 0.07, v), to.copy(u).multiplyScalar(2).sub(v)
          if (flee > 0) { const s = i % 2 ? 1 : -1, ex = [-3.1, -0.9, 2.6, -2.9, 2.2, 3.3][i], ey = [1.5, 3.2, 2, -1.7, -2.6, 1][i]; to.set(ex, ey, 0); u.set(lerp(home.x, ex, flee) + 0.1 * s * hop(flee, 0, 1), lerp(home.y, ey, flee), 0) }
          lift = u.z * size * 0.6; busy = t > from && t < done && pn.down(d) ? 1 : 0; w.copy(put(u.x, u.y, 0)); v.copy(put(to.x, to.y, 0)).sub(w).setY(0)
          // Curled up tight, and not breathing.
          const curl = i < 2 ? hold(t, WAKE, WAKE + 0.15, STAMP - 0.02, STAMP + 0.06) : 0, still = t > WAKE + 0.12 && t < STAMP, run = !still && !busy && (peek > 0.45 || t > done) && flee < 1, twitch = i === 0 ? hold(t, READ + 1.72, READ + 1.76, READ + 1.86, READ + 1.9) : 0, down = peek < 0.45 ? 1 - ramp(peek, 0, 0.3) : 0
          m.g.position.copy(w); m.g.position.y += lift + 0.55 * shock - 0.55 * down + (run ? 0.04 * Math.abs(Math.sin(t * 26 + i)) : 0) - 0.03 * bump
          if (still && i >= 2) v.set(i === 3 ? 1 : -1, 0, 0.4); if (curl > 0) v.set(i ? -1 : 1, 0, 0.5); if (v.lengthSq() > 1e-7) m.g.quaternion.copy(steer(q, v)); m.g.scale.setScalar(0.62); m.g.visible = t > PEEK - 0.1
          m.b.scale.set(1 - 0.32 * curl, 1 + 0.12 * curl + (busy ? 0.05 * Math.sin(t * 40 + i) : 0), 1 + 0.3 * curl); m.b.position.y = 0.19 - 0.02 * curl; m.head.position.set(0.27 - 0.1 * curl, 0.04 - 0.05 * curl + (peek < 0.45 ? 0.03 * Math.sin(t * 20 + i) : 0), 0); m.head.rotation.z = busy ? -0.55 + 0.3 * Math.sin(t * 34 + i * 2) : -0.4 * curl; m.head.rotation.x = 0.5 * twitch; m.tail.rotation.y = curl ? 1.5 * curl + twitch : 0.4 * Math.sin(t * 9 + i); m.tail.scale.setScalar(1 - 0.35 * curl); m.feet.forEach((f, n) => (f.position.x = [-0.18, 0.14, -0.18, 0.14][n] + (run ? 0.09 * Math.sin(t * 30 + n * 1.7) : 0)))
        }
        bites.forEach((b) => (b.visible = t > WAKE + 0.1))
      },
    }
  },
})
