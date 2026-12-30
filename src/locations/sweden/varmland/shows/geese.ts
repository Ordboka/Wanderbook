import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, follow, ground as sheetOn, pace, pen, steer } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { goose } from '../models'
import { NAME, OPEN_D, floor, quiet } from '../stage'

export const title = 'The goose writes the first line'
const AT: [number, number] = [-6.75, 12.35], INK = '#24405a'

export default defineFinale({
  text: 'The book about the boy and the goose was one of the first in Sweden with modern spelling. The government had only just decided on it, in April 1906, and the first part came out that same year. So children learnt geography from it, and teachers learnt to spell.',
  source: 'https://en.wikipedia.org/wiki/The_Wonderful_Adventures_of_Nils',

  // The author gets no further than crumpled paper, and falls asleep. In her dream a goose lands in the ink, and the boy on its back writes the first word in a book as big as a field. When she wakes up, it is there. So are the footprints.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground()
    const NOD = 2.3, LAND = 3.2, DIP = 3.75, OFF = 4.25, OPEN = 5.1, GO = 6.1, DONE = 12.7, PERCH = 13.3, WAKE = 16, TURN = 17, END = 19.4
    quiet(stage, -11.5, -1.6, 9.5, 19)

    // ---------- the desk in the garden ----------
    const m = land.spot('marbacka'), D = 1.12, desk = kit.live(root, m.x, floor(m.x, m.z + 0.9), m.z + 0.9); desk.scale.setScalar(D)
    kit.box(desk, '#8a5a3a', 1.0, 0.035, 0.44, 0, 0.27, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(desk, '#74492e', 0.045, 0.3, 0.045, a * 0.45, -0.03, b * 0.17); kit.box(desk, '#7c4f33', 0.9, 0.06, 0.36, 0, 0.21, 0); kit.ball(desk, '#d9a94a', 0.014, 0, 0.24, 0.185)
    const TOP = 0.305, WELL = V(0.36, TOP, -0.02); kit.disk(desk, '#3f6f9a', 0.045, 0.05, WELL.x, TOP, WELL.z, 0.03, 12); kit.disk(desk, INK, 0.026, 0.004, WELL.x, TOP + 0.049, WELL.z, 0.026, 12)
    kit.disk(desk, '#f4efe3', 0.035, 0.05, -0.39, TOP, 0.06, 0.042, 12); kit.disk(desk, '#4a2f20', 0.034, 0.004, -0.39, TOP + 0.048, 0.06, 0.034, 12)
    const selma = doll(kit, desk, '#5d3f6b', { skirt: '#5d3f6b', hair: '#b9aca0' }), hands = [-1, 1].map((k) => limb(kit, selma, '#5d3f6b', k)); kit.ball(selma, '#b9aca0', 0.05, 0, 0.55, -0.02); kit.ball(selma, '#fbf6ea', 0.05, 0, 0.34, 0.07, 0.025, 0.03); const nib = kit.rod(hands[0], '#f4efe3', [-0.02, -0.2, 0.0], [-0.06, -0.06, 0.1], 0.008); nib.name = 'pen'
    const spot = kit.live(selma); kit.ball(spot, INK, 0.014, 0.046, 0.402, 0.07, 0.014, 0.01) // what sleeping on wet ink does
    // Her own book, blank until she wakes up, with the same name in it.
    const own = kit.live(desk, 0.0, TOP, 0.05), plate = kit.live(own), small = kit.live(plate); kit.box(plate, '#2f5f86', 0.6, 0.012, 0.27, 0, 0, 0); for (const s of [-1, 1]) kit.box(plate, '#fdf8ea', 0.286, 0.018, 0.25, s * 0.145, 0.006, 0)
    const TINY = 0.074; small.position.set(0, 0.0265, -0.02); small.rotation.x = -Math.PI / 2; small.scale.setScalar(TINY)
    const balls = Array.from({ length: 11 }, (_, i) => { const g = kit.live(root); for (let k = 0; k < 4; k++) kit.box(g, k % 2 ? '#fdf8ea' : '#efe7d3', 0.055, 0.05, 0.05, (dice(i, k) - 0.5) * 0.03, -0.025, (dice(i, k + 4) - 0.5) * 0.03).rotation.set(k * 1.1, i + k, k * 0.7); const x = m.x + (dice(i, 1) - 0.5) * 1.5, z = m.z + (i < 8 ? 1.36 + 0.24 * dice(i, 2) : 0.62), home = V(x, 0, z); home.y = floor(x, z) + 0.025; return { g, home, from: i === 8 ? 0.75 : i === 9 ? 1.45 : -9, i } })
    const zzz = [0, 1, 2].map((i) => { const q = kit.live(root); kit.sign(q, 'z', 0.12 + i * 0.03, 0, 0, 0, { bg: '#00000000', ink: '#ffffff', font: 'italic 900 118px Georgia, serif' }); (q.children[0] as unknown as { material: { transparent: boolean } }).material.transparent = true; return q })

    // ---------- the book as big as a field: it leans on two others ----------
    const low = Math.max(...[-3, -1.5, 0, 1.5, 3].flatMap((x) => [0.4, 0.9, 1.2].map((z) => floor(AT[0] + x, AT[1] + z)))), sheet = sheetOn(stage, NAME, { at: [AT[0], low + 0.72, AT[1]], wide: 5.75, lean: 0.74, own: OPEN_D }), g = sheet.group, line = pen(sheet.strokes, 0.3), HALF = 4.2, TALL = 3.0, LOW = 0.0
    const page = (s: number) => { const q = kit.live(g, 0, LOW, 0), b = (c: string, w: number, h: number, d: number, x: number, z: number) => { const o = kit.box(q, c, w, h, d, s * x, -h / 2, z); return o }; b('#2f5f86', HALF + 0.12, TALL + 0.2, 0.07, HALF / 2 + 0.06, -0.21); b('#e9dfc6', HALF, TALL, 0.12, HALF / 2, -0.115); b('#fdf8ea', HALF - 0.04, TALL - 0.04, 0.03, HALF / 2 - 0.01, -0.05)
      for (let i = 0; i < 3; i++) b('#d8ccb2', HALF - 0.7, 0.014, 0.006, HALF / 2 + 0.03, -0.034).position.y = -0.86 - i * 0.2
      return q }, left = page(-1), cover = kit.live(left); kit.box(cover, '#e2b04a', HALF - 0.5, 0.05, 0.02, -HALF / 2, TALL / 2 - 0.35, -0.265); kit.box(cover, '#e2b04a', HALF - 0.5, 0.05, 0.02, -HALF / 2, -TALL / 2 + 0.25, -0.265)
    { const q = kit.group(cover, -HALF / 2, -0.05, -0.26); kit.ball(q, '#fdf8ea', 0.5, 0, 0, 0, 0.2, 0.03); kit.ball(q, '#fdf8ea', 0.15, -0.72, 0.24, 0, 0.12, 0.03); kit.rod(q, '#fdf8ea', [-0.36, 0.06, 0], [-0.7, 0.22, 0], 0.05); kit.ball(q, '#d8d2c6', 0.2, 0.05, 0.35, 0, 0.42, 0.03) } // a goose in white, on the front
    page(1); kit.box(g, '#24405a', 0.16, TALL + 0.2, 0.07, 0, -TALL / 2 - 0.1 + LOW, -0.215)
    for (const [i, [x, w, c]] of ([[-1.75, 1.5, '#8f4f3c'], [1.65, 1.7, '#4f6f66']] as const).entries()) for (let k = 0; k < 2; k++) { const z = AT[1] - 0.72, y = low - 0.12 + k * 0.42; kit.box(root, k ? '#c99a3f' : c, w, 0.4, 0.75, AT[0] + x + k * 0.12, y, z).rotation.y = 0.08 * (i ? 1 : -1); kit.box(root, '#efe6cf', w - 0.1, 0.32, 0.76, AT[0] + x + k * 0.12, y + 0.04, z + 0.02).rotation.y = 0.08 * (i ? 1 : -1) }
    const ink = band(g, sheet.strokes, line.starts, new T.MeshStandardMaterial({ color: INK, roughness: 0.5, side: T.DoubleSide }), { half: 0.066, z: 0.012 }), copy = band(small, sheet.strokes, line.starts, new T.MeshStandardMaterial({ color: INK, side: T.DoubleSide }), { half: 0.066, z: 0.02 })

    // ---------- the geese, and the boy with the pen ----------
    const white = goose(kit, root, { coat: '#fbfaf6', belly: '#ffffff', wing: '#e4e2dc' }), boy = doll(kit, white, '#3f78b5', { trousers: '#c9a03a', hair: '#e8c463' }), reach = [-1, 1].map((k) => limb(kit, boy, '#3f78b5', k)); boy.position.set(0.02, 0.0, 0); boy.rotation.y = Math.PI / 2; boy.scale.setScalar(0.52); kit.ball(boy, '#c8402f', 0.095, 0, 0.5, -0.01, 0.06); const tip = kit.cone(boy, '#c8402f', 0.07, 0.17, 0, 0.51, -0.02, 8); tip.rotation.x = -0.6
    // The pen is a feather of the goose, and stands on its point.
    const quill = kit.live(root), vane = kit.live(quill); kit.rod(quill, '#fff6df', [0, 0, 0], [0, 0.92, 0], 0.012); kit.cone(quill, INK, 0.016, 0.09, 0, 0, 0, 6).rotation.x = Math.PI; quill.children.at(-1)!.position.y = 0.09; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const b = kit.ball(vane, i % 2 ? '#ffffff' : '#eceae2', 0.075 - Math.abs(i - 4) * 0.007, s * 0.035, 0.42 + i * 0.062, 0, 0.05, 0.01); b.rotation.z = s * -0.7 }
    const flock = Array.from({ length: 8 }, () => goose(kit, root)), feet = Array.from({ length: 9 }, (_, i) => { const q = kit.live(g), f = kit.live(small); for (const p of [q, f]) for (const a of [-0.55, 0, 0.55]) { const t = kit.box(p, INK, 0.035, 0.17, 0.008, 0, 0, 0); t.rotation.z = a } const k = i / 8, x = 3.36 - (i % 2) * 0.05 - k * 3.6, y = -0.84 - 0.13 * (i % 2) - 0.12 * Math.sin(k * 5); for (const p of [q, f]) { p.position.set(x, y, 0.012); p.rotation.z = Math.PI / 2 + 0.25 * Math.sin(i * 2) } return { q, f, k, x, y } })
    const feather = kit.live(root); kit.ball(feather, '#ffffff', 0.09, 0, 0, 0, 0.01, 0.028); kit.rod(feather, '#fff6df', [-0.13, 0, 0], [0.08, 0, 0], 0.004)

    const p = V(), w = V(), q = new T.Quaternion(), out = V(), hand = V(), n = sheet.put(0, 0, 1).sub(sheet.put(0, 0)).normalize(), WELLED = desk.localToWorld.bind(desk), UP = V(0, 1, 0)
    const written = (t: number) => pace(t, GO, DONE, 0.05) * line.long
    /** Where the white one is while it writes: above and to the right of its own pen, as a hand would be. */
    const writing = (t: number, o = V()) => { const v = V(); for (let i = -3; i <= 3; i++) v.add(line.at(written(t + i * 0.05), p)); v.divideScalar(7); return sheet.put(v.x + 0.52, v.y + 0.2, v.z + 0.72, o) }
    desk.updateMatrixWorld(true)
    const well = WELLED(WELL.clone().add(V(0.0, 0.05, 0))), perch = WELLED(V(0.2, TOP + 0.1, -0.02)), start = V(m.x + 3.2, 2.9, m.z - 1.6), path = new T.CatmullRomCurve3([start, V(m.x + 1.3, 1.75, m.z + 0.7), perch]), away = new T.CatmullRomCurve3([perch, V(m.x - 0.9, 1.5, m.z + 1.9), V(m.x - 4.2, 2.6, m.z + 5.6), V(-5.2, 2.7, 10.6), V(-8.4, 2.5, 11.4), writing(GO + 0.15)], false, 'centripetal')
    const DOWN = sheet.put(3.5, -0.78, 0.12), wing = (t: number, i: number): [number, number] => { const k = Math.ceil((i + 1) / 2), s = i % 2 ? 1 : -1; return [-k * 0.52, s * k * 0.42] }
    const seats = flock.map((_, i) => sheet.put(-3.75 + i * 1.07, TALL / 2 + 0.12, 0.02)), honk = (at: number, k = 0, v = 0.06): Cue => [at, () => { sound.glide(430 + k * 45, 300 + k * 20, { dur: 0.2, vol: v, type: 'triangle' }) }]
    const LULL = ['72:1 76:1 79:1', '77:1 81:1 84:1', '76:1 79:1 83:1', '74:1 77:1 81:1', '72:1 76:1 81:1', '74:1 79:1 83:1', '76:1 79:1 84:1', '77:1 83:1 86:1'], BASS = [48, 53, 52, 50, 45, 43, 48, 43], desky: [number, number, number] = [desk.position.x, desk.position.y + 0.42, desk.position.z]
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.17, 4, () => sound.hiss({ from: 5200, to: 3600, dur: 0.12, vol: 0.05 })), [0.72, () => sound.hiss({ from: 2400, to: 3600, dur: 0.22, vol: 0.12 })], ...beat(1.05, 0.13, 3, () => sound.hiss({ from: 5200, to: 3600, dur: 0.1, vol: 0.05 })), [1.42, () => sound.hiss({ from: 2400, to: 3600, dur: 0.22, vol: 0.12 })], [NOD - 0.35, () => sound.glide(330, 190, { dur: 0.7, vol: 0.05 })], [NOD + 0.4, () => sound.note(48, { voice: 'wood', dur: 0.2, vol: 0.16 })],
        honk(2.75, 0), honk(3.0, 1), [LAND, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.18 })], [DIP, () => { sound.glide(500, 1200, { dur: 0.12, vol: 0.09 }); sparks.burst(well, { n: 12, colors: [INK, '#3f6f9a'], up: 1.1, speed: 0.5, size: 0.022, spread: 0.02 }) }], [OFF, () => sound.hiss({ from: 500, to: 1300, dur: 0.6, vol: 0.12 })], honk(OFF + 0.1, 2),
        [OPEN, () => { sound.hiss({ from: 300, to: 900, dur: 0.8, vol: 0.16 }) }], [OPEN + 0.85, () => sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.28 })],
        ...LULL.map((bar, i): Cue => [GO + i * 0.84, () => { sound.tune(bar, { bpm: 214, voice: 'glass', vol: 0.075 }); sound.note(BASS[i], { voice: 'organ', dur: 0.8, vol: 0.06 }) }]), ...line.starts.map((d, i): Cue => { let t = GO; while (written(t) < d && t < DONE) t += 0.02; return [t, () => sound.hiss({ from: 3400, to: 5200, dur: Math.min(0.6, sheet.strokes[i].long * 0.24), vol: 0.045 })] }),
        ...[0, 1, 2, 3, 4, 5].map((i) => honk(12.2 + i * 0.13, i % 3, 0.045)), [DONE + 0.1, () => sound.tune('79:.5 83:.5 84:2', { bpm: 220, voice: 'glass', vol: 0.1 })], chord(sound, DONE + 0.3, [48, 55, 60, 64], { dur: 2.2, vol: 0.04 }), ...beat(PERCH + 0.35, 0.16, 9, (i) => { sound.note(i % 2 ? 62 : 57, { voice: 'wood', dur: 0.07, vol: 0.12 }) }),
        [WAKE, () => sound.glide(200, 420, { dur: 0.35, vol: 0.06 })], [TURN, () => sound.hiss({ from: 1500, to: 700, dur: 0.35, vol: 0.08 })], [TURN + 0.5, () => { perform('raft'); sound.tune('72:.5 76:.5 79:.5 84:.5 83:.5 84:2', { bpm: 230, voice: 'glass', vol: 0.09 }) }], chord(sound, TURN + 0.9, [48, 55, 60, 64, 72], { dur: 1.8 }), honk(END - 0.8, 1, 0.03), honk(END - 0.6, 0, 0.03),
      ],
      shots: [
        { at: 0, turn: -12, pitch: 20, near: 0.063, target: desky }, { at: NOD, turn: -6, pitch: 17, near: 0.066, target: desky }, { at: OFF, turn: 0, pitch: 16, near: 0.08, target: [desky[0] + 0.1, desky[1] + 0.05, desky[2]] }, ...follow((t) => away.getPoint(ramp(t, OFF, GO)), OFF + 0.3, GO - 0.4, (t) => ({ turn: lerp(0, -10, part(t, OFF, GO)), pitch: lerp(18, 34, part(t, OFF, GO)), near: lerp(0.09, 0.19, part(t, OFF, GO)), off: [0.6, -0.5, 0.3] })), { at: GO + 0.1, turn: -10, pitch: 34, near: 0.2, target: [-6.9, 1.2, 12.0] },
        { at: 8.2, turn: -8, pitch: 38, near: 0.19, target: [-7.3, 1.2, 12.2] }, { at: DONE - 0.6, turn: -4, pitch: 42, near: 0.2, target: [-6.5, 1.1, 12.2] }, { at: 14.7, turn: -6, pitch: 40, near: 0.21, target: [-6.6, 1.1, 12.2] }, { at: WAKE + 0.35, turn: 2, pitch: 22, near: 0.063, target: desky }, { at: TURN + 0.6, turn: 0, pitch: 40, near: 0.051, target: [desky[0], desky[1] - 0.06, desky[2] + 0.06] }, { at: END, turn: 3, pitch: 42, near: 0.052, target: [desky[0], desky[1] - 0.05, desky[2] + 0.06] },
      ],
      light: (t) => { const dream = hold(t, NOD, OFF, 14.8, WAKE); return { night: 0.28 * dream, sky: ['#5d5fa8', '#ffc09a'], sun: '#ffc48c', much: 0.4 * hold(t, 0, 1, END - 1, END) + 0.45 * dream } },
      play(t) {
        // Two lines, two paper balls, and then her head goes down.
        const down = ramp(t, NOD, NOD + 0.5) * (1 - ramp(t, WAKE - 0.1, WAKE + 0.3)), yawn = hold(t, NOD - 0.5, NOD - 0.25, NOD, NOD + 0.2), write = (hold(t, 0, 0.05, 0.6, 0.7) + hold(t, 1.0, 1.1, 1.3, 1.4)) * Math.sin(t * 34), fling = hop(t, 0.6, 1.0) + hop(t, 1.3, 1.7), joy = hold(t, TURN + 0.5, TURN + 0.8, END, END + 1)
        selma.position.set(0, 0.1, -0.31 + 0.02 * down); selma.rotation.set(0.95 * down - 0.22 * yawn, 0.15 * Math.sin(t * 1.3) * (1 - down), 0); selma.scale.setScalar(0.92); selma.position.y += 0.006 * Math.sin(t * 2.2) * down + 0.05 * Math.abs(Math.sin(t * 8)) * joy
        hands[1].rotation.set(lerp(-1.1, -2.3, down) - 1.9 * fling, 0, 0.3 - 0.8 * down); hands[0].rotation.set(lerp(-1.15, -2.2, down) - 1.3 * yawn + 0.08 * write, 0.12 * write, -0.2 + 0.8 * down); if (joy > 0) for (const [i, a] of hands.entries()) a.rotation.set(-2.5 * joy, 0, (i ? 1 : -1) * 0.4); spot.visible = t > WAKE
        balls.forEach(({ g, home, from, i }) => { const k = part(t, from, from + 0.7); g.visible = t >= from; p.set(desk.position.x + 0.14, desk.position.y + 0.55, desk.position.z - 0.3); g.position.lerpVectors(p, home, k); g.position.y += from > 0 ? 0.55 * hop(k, 0, 1) : 0; g.rotation.set(k * 9, i, 0) })
        zzz.forEach((z, i) => { const k = ((t - NOD) * 0.55 + i / 3) % 1, on = hold(t, NOD + 0.5, NOD + 0.8, OFF, OFF + 0.4) * hop(k, 0, 1); z.visible = on > 0.02; z.scale.setScalar(Math.max(0.01, on)); z.position.set(desk.position.x - 0.22 + 0.14 * Math.sin(k * 5), desk.position.y + 0.72 + 0.5 * k, desk.position.z - 0.2) })

        // The big book falls open.
        const open = ramp(t, OPEN, OPEN + 0.9), there = t > OFF && t < WAKE - 0.6; g.visible = there; left.rotation.y = Math.PI * 0.995 * (1 - open); left.position.z = 0.02 * (1 - open); cover.visible = open < 1
        const far = written(t); ink.shown(t < GO ? -1 : far)
        const turn = ramp(t, TURN, TURN + 0.45), found = t > OFF + 1; copy.shown(found ? line.long + 1 : -1); own.position.set(0, TOP + 0.09 * hop(t, TURN, TURN + 0.45), 0.06); own.rotation.y = Math.PI * (1 - turn); plate.rotation.x = 0.1 * turn

        // The white one: to the desk, into the ink, off to the book, and a walk over the page when the work is done.
        const steps = part(t, PERCH + 0.3, PERCH + 1.75), sit = hold(t, LAND - 0.1, LAND + 0.1, OFF - 0.12, OFF), rest = ramp(t, PERCH, PERCH + 0.25)
        let size = 0.62
        if (t < LAND) { const k = part(t, NOD - 0.1, LAND); path.getPoint(ramp(k, 0, 1), out); path.getTangent(ramp(k, 0, 1), w) }
        else if (t < OFF) { out.copy(perch); w.set(1, 0, 0.12) }
        else if (t < GO) { const k = ramp(t, OFF, GO); away.getPoint(k, out); away.getTangent(k, w); size = lerp(0.62, 1.15, ramp(k, 0.1, 0.7)) }
        else if (t < DONE) { writing(t, out); line.way(far, 0.35, p); w.set(1, 0.25, 0).lerp(p, 0.35).applyQuaternion(g.quaternion); size = 1.15 }
        else { const k = ramp(t, DONE, PERCH); writing(DONE, p); out.lerpVectors(p, DOWN, k); w.set(1, -0.2, 0).applyQuaternion(g.quaternion); if (steps > 0) { sheet.put(lerp(3.5, -0.35, steps), -0.88 - 0.12 * Math.sin(steps * 5), 0.115 + 0.03 * Math.abs(Math.sin(steps * 14)), out); w.set(-1, 0, 0).applyQuaternion(g.quaternion) } size = lerp(1.15, 0.9, k) }
        white.visible = t > NOD - 0.1 && t < WAKE - 0.6; white.position.copy(out); white.scale.setScalar(size)
        const flat = t > DONE ? n.clone().lerp(UP, 0.25) : UP; if (t > LAND && t < GO) w.y *= 0.6; steer(white.quaternion, w, flat); white.flap(t * 13); white.fold(Math.max(sit, rest))
        // His hand holds the feather, and its point is on the paper.
        boy.rotation.x = 0; quill.visible = white.visible && t < DONE + 0.4; white.updateMatrixWorld(true); hand.set(-0.1, 0.2, 0.05).applyMatrix4(boy.matrixWorld)
        if (t >= GO && t < DONE) { line.at(far, p); sheet.put(p.x, p.y, p.z, quill.position); w.subVectors(hand, quill.position); quill.quaternion.setFromUnitVectors(UP, w.normalize()); quill.scale.setScalar(1.25) }
        else { const dip = t < OFF ? hold(t, DIP - 0.3, DIP, DIP + 0.1, DIP + 0.35) : 0, s = lerp(0.62, 1.25, ramp(t, OFF, GO - 0.5)), k = ramp(t, GO - 0.4, GO); w.set(0.35, 1, 0.1).normalize(); quill.position.copy(hand).addScaledVector(w, -0.35 * s); quill.position.lerp(well, dip); w.lerp(p.subVectors(hand, well).normalize(), dip); if (k > 0 && t < GO) { line.at(0, p); quill.position.lerp(sheet.put(p.x, p.y, 0.02, p), k); w.lerp(p.subVectors(hand, quill.position).normalize(), k) } quill.quaternion.setFromUnitVectors(UP, w.normalize()); quill.scale.setScalar(s) }
        reach[0].rotation.set(-1.5, 0, -0.3); reach[1].rotation.set(-1.1, 0, 0.1)
        feet.forEach(({ q: a, f, k }) => { a.visible = steps > k * 0.92 + 0.02; f.visible = found })

        // The wild ones circle over the book in good order, and then want to see it.
        flock.forEach((b, i) => {
          const [u, v] = wing(t, i), k = part(t, NOD, GO), a = -0.9 + (t - GO) * 0.62, R = 3.6, sitK = ramp(t, 12.1 + i * 0.12, 13.1 + i * 0.12)
          if (t < GO) { away.getPoint(ramp(t, OFF - 0.1, GO), p); if (t < OFF) p.set(lerp(m.x + 3.6, m.x - 0.4, k * 1.9), 2.3, lerp(m.z - 2.2, m.z - 0.7, k * 1.9)); w.set(-1, 0, 0.75).normalize(); p.y += 0.7 } else { p.set(AT[0] + Math.cos(a) * R, 2.6, AT[1] - 3.1 + Math.sin(a) * R * 0.32); w.set(-Math.sin(a), 0, Math.cos(a) * 0.32).normalize() }
          p.addScaledVector(w, u); out.crossVectors(w, UP); p.addScaledVector(out, v); p.y += 0.05 * Math.sin(t * 4 + i)
          p.lerp(seats[i], sitK); p.y += 0.35 * hop(sitK, 0, 1); w.lerp(out.set(i % 2 ? 0.75 : -0.75, 0, 1), sitK)
          b.visible = t > NOD - 0.2 && t < WAKE - 0.6; b.position.copy(p); steer(q, w); b.quaternion.copy(q); b.scale.setScalar(0.8); b.flap(t * 11 + i); b.fold(ramp(sitK, 0.8, 1))
        })
        // One feather, as proof.
        const f = part(t, WAKE + 0.2, END - 0.5); feather.visible = t > WAKE; feather.position.set(desk.position.x - 0.42 + 0.16 * Math.sin(f * 9), desk.position.y + lerp(1.25, 0.41, f), desk.position.z + 0.1); feather.rotation.set(0.3 * Math.sin(f * 9), f * 2, 0.5 * Math.cos(f * 9) * (1 - f))
      },
    }
  },
})
