import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, pace, pen } from '@/engine/stagecraft'
import { elk } from '../../../norway/innlandet/models'
import { PAIRS, along, atSea, folk, hush, letters, plot, turnTo, umlaut } from '../stage'

export const title = 'He only went to get the coffee'

export default defineFinale({
  text: 'The hairs in an elk’s coat are hollow and full of air, which helps it to float. When something tasty grows at the bottom it can dive as well, more than five metres down. It has never been in a hurry to be on television.',
  source: 'https://en.wikipedia.org/wiki/Moose',

  // A sofa by the sea, a screen, and nothing on it. The man who has waited longest gets up to make coffee. Behind his back seven elk write the name, and the one that has finished first takes his seat.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, 3, 19, 3, 19)
    const LEAVE = 1.5, STOVE = 2.7, GO = 3.6, WRITTEN = 11.2, ASHORE = 12.2, SEATED = 14, TURN = 15, END = 19.2, SIZE = 0.52
    const name = atSea(stage), foam = new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffe9dc', emissiveIntensity: 0.25, roughness: 0.7, side: T.DoubleSide }), wash = new T.MeshStandardMaterial({ color: '#86c4d2', roughness: 0.5, side: T.DoubleSide }), put = (x: number, y: number, z: number) => name.put(x, y, z)
    const camp = plot(stage, name.put(-1.75, -2.12)), { g, aim } = camp

    // ---------- a rock in the sea with a living room on it ----------
    const edge = (a: number, b: number, seed: number) => Array.from({ length: 16 }, (_, i): [number, number] => { const u = (i / 16) * Math.PI * 2, k = 0.92 + 0.16 * dice(i, seed); return [Math.sign(Math.cos(u)) * Math.abs(Math.cos(u)) ** 0.7 * a * k, Math.sign(Math.sin(u)) * Math.abs(Math.sin(u)) ** 0.7 * b * k] })
    kit.area(g, '#dff1f2', edge(1.62, 0.98, 1), { y: 0, h: 0.012 }); kit.area(g, '#8f5546', edge(1.5, 0.88, 2), { y: -0.05, h: 0.11 }); kit.area(g, '#c07e68', edge(1.4, 0.78, 3), { y: 0, h: 0.12 }); const Y = 0.12
    kit.area(g, '#b5493c', [[-0.72, -0.5], [0.5, -0.5], [0.5, 0.4], [-0.72, 0.4]], { y: Y, h: 0.012, soft: false }); kit.area(g, '#e8c98a', [[-0.65, -0.43], [0.43, -0.43], [0.43, 0.33], [-0.65, 0.33]], { y: Y, h: 0.016, soft: false })
    const set = kit.group(g, -0.11, Y + 0.012, -0.46); kit.box(set, '#7a5236', 0.62, 0.13, 0.16); kit.box(set, '#23262f', 0.66, 0.36, 0.04, 0, 0.15, 0); kit.box(set, kit.lit('#f0c3a8'), 0.6, 0.12, 0.01, 0, 0.365, 0.018); kit.box(set, kit.lit('#4f7f58'), 0.6, 0.07, 0.012, 0, 0.3, 0.018); kit.box(set, kit.lit('#3f86a0'), 0.6, 0.11, 0.012, 0, 0.195, 0.018); kit.box(set, kit.lit('#7f9a56'), 0.6, 0.025, 0.013, 0, 0.175, 0.018)
    for (let i = 0; i < 8; i++) kit.cone(set, kit.lit('#2f5a42'), 0.034, 0.1, -0.26 + i * 0.075, 0.33, 0.018, 3).scale.z = 0.25
    const tiny = [0, 1, 2].map((i) => { const q = kit.live(set, 0, 0.25, 0.03), c = kit.lit('#4a3529'); kit.box(q, c, 0.07, 0.03, 0.006); kit.box(q, c, 0.034, 0.028, 0.006, 0.048, 0.02, 0); kit.box(q, kit.lit('#e9f4f6'), 0.09, 0.006, 0.007, -0.03, -0.004, 0); q.scale.setScalar(i ? 0.8 : 1); return q })
    const sofa = kit.live(g, -0.11, Y + 0.016, 0.16); kit.box(sofa, '#4a6f94', 0.98, 0.11, 0.3, 0, 0.035, 0); kit.box(sofa, '#3f6186', 1.02, 0.25, 0.075, 0, 0.035, 0.15); for (const x of [-0.51, 0.51]) kit.box(sofa, '#3f6186', 0.075, 0.2, 0.34, x, 0.035, 0.01); for (const x of [-0.45, 0.45]) for (const z of [-0.12, 0.15]) kit.box(sofa, '#6b4a35', 0.035, 0.035, 0.035, x, 0, z); for (const [x, c] of [[-0.31, '#e0a93a'], [0.02, '#c8503f']] as const) kit.box(sofa, c, 0.2, 0.13, 0.04, x, 0.15, 0.1)
    kit.lamp(g, -0.86, -0.1, Y, 0.62)
    // Coffee over a camp stove, on a box, with the whole sea behind it.
    const hob = kit.group(g, 0.98, Y, 0.42); kit.box(hob, '#a9835a', 0.42, 0.17, 0.22); kit.box(hob, '#8a6a4c', 0.44, 0.02, 0.24, 0, 0.17, 0); kit.disk(hob, '#3a3f49', 0.06, 0.035, 0.1, 0.19, 0); kit.ball(hob, kit.lit('#ff9a4a'), 0.03, 0.1, 0.225, 0, 0.018)
    const pot = kit.live(g), cups = [0, 1, 2].map(() => { const c = kit.live(g); kit.disk(c, '#f7f3e8', 0.032, 0.055, 0, 0, 0, 0.038, 12); kit.disk(c, '#4a2c1c', 0.032, 0.004, 0, 0.05, 0, 0.032, 12); return c }), tray = kit.live(g); kit.box(tray, '#c8503f', 0.36, 0.014, 0.17); kit.lathe(pot, '#2f5f9a', [[0.055, 0], [0.06, 0.02], [0.045, 0.1], [0.03, 0.12]], 0, 0, 0, 14); kit.ball(pot, '#23262f', 0.012, 0, 0.13, 0); kit.rod(pot, '#2f5f9a', [-0.04, 0.05, 0], [-0.1, 0.105, 0], 0.012); kit.rod(pot, '#23262f', [0.05, 0.09, 0], [0.095, 0.045, 0], 0.01)
    const steam = Array.from({ length: 5 }, () => { const q = kit.live(g); kit.ball(q, '#ffffff', 0.03); return q })
    const dad = folk(kit, g, '#5f8f58', { hair: '#8a5a34', hat: '#e0a93a' }, 0.86), gran = folk(kit, g, '#a45f8f', { hair: '#d9d4cc', skirt: '#6d4a7a' }, 0.8), kid = folk(kit, g, '#e0a93a', { hair: '#e2c069', trousers: '#3f78b5' }, 0.62)
    const zs = [0, 1, 2].map((i) => { const q = kit.live(g), w = 0.035 + i * 0.01; for (const [a, b] of [[[-w, w], [w, w]], [[w, w], [-w, -w]], [[-w, -w], [w, -w]]] as const) kit.rod(q, '#ffffff', [a[0], a[1], 0], [b[0], b[1], 0], 0.008); return q })

    // ---------- seven that write, and two calves for the dots ----------
    const COATS = ['#5f4535', '#6a4c39', '#57402f', '#6f5340', '#5f4535', '#64483a', '#5a4231'], herd = PAIRS.map(([a, b], i) => {
      const strokes = letters(name.strokes, a, b), line = pen(strokes, 0.02), e = elk(kit, root, { bull: i === 0 || i === 3 || i === 5, size: SIZE, coat: COATS[i] })
      return { e, line, i, start: GO + 0.13 * i, end: WRITTEN - (i === 3 ? 0.6 : 0.4 * dice(i, 4)), wide: band(root, strokes, line.starts, wash, { half: 0.1, z: 0.012, put, step: 0.015 }), white: band(root, strokes, line.starts, foam, { half: 0.052, z: 0.02, put, step: 0.015 }), specks: along(strokes, line.starts, 0.05) }
    }), sitter = herd[3]
    const dip = umlaut(name.strokes).map((d) => name.put(d.x + Math.sign(d.x + 1.2) * 0.03, d.y + 0.02)), calves = dip.map((d, i) => { const c = elk(kit, root, { bull: false, size: 0.4, coat: i ? '#9a6f4c' : '#8f6545' }), r = kit.live(root); r.position.copy(d); for (const [m, w, y] of [[wash, 0.2, 0.012], [foam, 0.14, 0.02]] as const) { const q = new T.Mesh(new T.CircleGeometry(w, 26).rotateX(-Math.PI / 2), m); q.position.y = y; q.userData.keep = true; r.add(q) } return { c, r, d, at: WRITTEN - 1.1 + i * 0.45 } })
    const bits = herd.flatMap((h) => h.specks.flatMap((d, i) => [-1, 1].map((k) => { const o = k * (0.055 + 0.055 * dice(i + h.i * 90, k)); return { p: name.put(d.x - Math.sin(d.turn) * o, d.y + Math.cos(d.turn) * o, 0.012), at: d.at, h, big: 0.3 + 0.6 * dice(i, k + 5) ** 2 } }))), froth = crowd(root, mould((q) => kit.ball(q, '#ffffff', 0.05, 0, 0, 0, 0.012)), bits.length)

    const p = V(), w = V(), q = new T.Quaternion(), far = (h: (typeof herd)[number], t: number) => pace(t, h.start + 0.4, h.end, 0.06) * h.line.long
    const soft = (h: (typeof herd)[number], d: number) => { let n = 0; for (const o of [-0.1, -0.05, 0, 0.05, 0.1]) n += h.line.down(Math.min(h.line.long, Math.max(0, d + o))) ? 0.2 : 0; return n }
    const mid: [number, number, number] = [8.6, 0.1, 9.9], splash = (at: T.Vector3, n = 26): void => sparks.burst(at, { n, colors: ['#ffffff', '#dff4f7', '#9fdbe4'], up: 1.3, speed: 0.6, size: 0.026, gravity: 5 })
    // From the end of the O to the seat. In the directions of the rock.
    const o1 = camp.into(name.put(...sitter.line.at(sitter.line.long).toArray().slice(0, 2) as [number, number])), SEAT = V(0.17, Y + 0.17, 0.16), route = new T.CatmullRomCurve3([o1, V(0.75, 0, -1.25), V(0.8, Y, -0.55), V(0.52, Y, -0.28), V(SEAT.x, Y, -0.16)], false, 'centripetal')
    const TUNE = '64:1 67:.5 69:1.5 67:1 64:.5 62:1.5 64:1 67:.5 72:1.5 71:1 69:.5 67:1.5 69:1 71:.5 72:1.5 74:1 71:.5 67:1.5', land = (h: (typeof herd)[number], k: number) => { h.line.at(k * h.line.long, p); return name.put(p.x, p.y).setY(0.06) }
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.5, 7, (i) => sound.note(i % 2 ? 91 : 96, { voice: 'wood', dur: 0.03, vol: 0.05 })), [0.4, () => sound.glide(75, 115, { dur: 0.8, type: 'sawtooth', vol: 0.03 })], [2.3, () => sound.glide(75, 115, { dur: 0.8, type: 'sawtooth', vol: 0.03 })], ...beat(LEAVE + 0.15, 0.2, 6, () => sound.note(48, { voice: 'wood', dur: 0.05, vol: 0.07 })),
        ...herd.map((h): Cue => [h.start + 0.02, () => { sound.hiss({ from: 1300, to: 300, dur: 0.4, vol: h.i ? 0.09 : 0.2 }); splash(land(h, 0), h.i ? 20 : 34) }]), [GO + 0.35, () => sound.glide(330, 620, { dur: 0.22, vol: 0.07 })],
        // He whistles, and hears nothing.
        [GO + 0.5, () => sound.tune(TUNE, { bpm: 176, voice: 'glass', vol: 0.075 })], ...beat(GO + 0.5, 0.68, 11, (i) => { sound.hiss({ from: 420, to: 700, dur: 0.5, vol: 0.05 }); [[40, 52], [45, 52], [43, 50], [40, 47]][i % 4].forEach((n) => sound.note(n, { voice: 'organ', dur: 0.7, vol: 0.04 })) }),
        ...calves.map(({ d, at }, i): Cue => [at, () => { splash(d.clone().setY(0.08), 30); sound.hiss({ from: 1600, to: 400, dur: 0.3, vol: 0.13 }); sound.note(79 + i * 5, { voice: 'glass', dur: 0.5, vol: 0.09 }) }]), chord(sound, WRITTEN, [40, 52, 59, 64, 67], { dur: 1.4 }),
        ...beat(ASHORE + 0.15, 0.21, 7, () => { sound.note(41, { voice: 'wood', dur: 0.08, vol: 0.12 }); sound.hiss({ from: 700, to: 300, dur: 0.1, vol: 0.06 }) }), [SEATED - 0.05, () => { sound.glide(170, 70, { dur: 0.35, type: 'triangle', vol: 0.14 }); sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.25 }); splash(camp.out(SEAT.x, SEAT.y + 0.2, SEAT.z), 24) }], [SEATED + 0.55, () => sound.glide(120, 85, { dur: 0.6, type: 'sawtooth', vol: 0.05 })],
        [TURN + 0.6, () => sound.note(52, { voice: 'wood', dur: 0.1, vol: 0.1 })], [TURN + 0.95, () => sound.note(47, { voice: 'wood', dur: 0.2, vol: 0.12 })], [TURN + 1.75, () => { sound.hiss({ from: 900, to: 2000, dur: 0.6, vol: 0.07 }) }],
        [TURN + 2.1, () => { perform('elk'); sound.tune('64:.5 67:.5 71:.5 76:2', { bpm: 190, voice: 'brass', vol: 0.06 }) }], chord(sound, TURN + 2.1, [40, 52, 59, 64, 68], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 21, near: 0.062, target: aim(0, 0.36, 0) }, { at: LEAVE, turn: -12, pitch: 21, near: 0.064, target: aim(0.1, 0.36, 0) }, { at: GO - 0.2, turn: -4, pitch: 17, near: 0.075, target: aim(0.4, 0.36, 0) }, { at: GO + 1.1, turn: -3, pitch: 21, near: 0.095, target: aim(0.4, 0.4, -0.5) }, { at: 7.2, turn: 0, pitch: 46, near: 0.31, target: mid }, { at: ASHORE - 0.3, turn: 0, pitch: 50, near: 0.3, target: mid },
        { at: ASHORE + 1, turn: 10, pitch: 24, near: 0.075, target: aim(0.3, 0.35, -0.1) }, { at: TURN + 0.2, turn: 6, pitch: 20, near: 0.068, target: aim(0.35, 0.4, 0.1) }, { at: TURN + 1.7, turn: 6, pitch: 20, near: 0.066, target: aim(0.35, 0.4, 0.1) }, { at: TURN + 3, turn: 0, pitch: 47, near: 0.31, target: mid }, { at: END, turn: 0, pitch: 46, near: 0.32, target: mid },
      ],
      light: (t) => ({ night: 0.34 * (1 - ramp(t, 3, 10)) * hold(t, 0, 0.8, END - 1, END), sky: ['#8fa6cf', '#ffc9b0'], sun: '#ffc79a', much: 0.85 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        for (const h of herd) {
          const { e, line } = h, d = far(h, t), s = soft(h, d); h.wide.shown(t > h.start ? d : -1); h.white.shown(t > h.start ? d : -1)
          line.at(d, p); line.way(d, 0.09, w); name.put(p.x, p.y, 0, e.g.position); const v = name.put(p.x + w.x, p.y + w.y).sub(e.g.position), done = t > h.end
          const gone = h === sitter ? 0 : ramp(t, h.end + 0.35, h.end + 0.85); e.g.visible = t > h.start - 0.3 && gone < 1; e.g.rotation.set(0, Math.atan2(-v.z, v.x), 0); const up = pop(part(t, h.start - 0.05, h.start + 0.45)); e.g.position.y = -0.29 - 0.42 * (1 - up) - 0.42 * (1 - s) * (t > h.start + 0.4 && !done ? 1 : 0)  - 0.5 * gone + 0.012 * Math.sin(t * 4 + h.i); e.head.rotation.set(0, 0, 0.12 * Math.sin(t * 5 + h.i)); e.legs.forEach((l, i) => (l.rotation.z = 0.5 * Math.sin(t * 9 + i * 2))); e.body.rotation.z = 0
          if (h === sitter && t > ASHORE - 0.7) {
            const k = part(t, ASHORE - 0.7, SEATED - 0.45), sit = ramp(t, SEATED - 0.45, SEATED), u = Math.min(1, k); route.getPoint(u, p); route.getTangent(Math.min(0.999, u), w); const dry = ramp(p.y, 0.02, Y - 0.02), yaw = turnTo(Math.atan2(-w.z, w.x), Math.PI / 2, ramp(u, 0.9, 1)) + (14 * Math.PI) / 180
            const seat = camp.out(SEAT.x, 0, lerp(-0.16, SEAT.z - 0.3, sit)); e.g.position.copy(camp.out(p.x, 0, p.z)); if (sit > 0) e.g.position.copy(seat)
            e.g.position.y = lerp(-0.29, Y, dry) + 0.02 * dry * Math.abs(Math.sin(t * 14)) * (1 - sit) + 0.17 * sit + 0.16 * hop(t, SEATED - 0.4, SEATED) - 0.05 * boing(t, SEATED, 16, 5)
            const shake = hold(t, ASHORE + 0.75, ASHORE + 0.85, ASHORE + 1.1, ASHORE + 1.2); e.g.rotation.set(0.2 * shake * Math.sin(t * 60), yaw, 1.02 * sit, 'YXZ'); e.legs.forEach((l, i) => (l.rotation.z = lerp(Math.sin(t * 14 + (i % 3 ? 0 : Math.PI)) * 0.45, i < 2 ? -0.55 : 0.35, sit)))
            e.head.rotation.set(0, lerp(0, -1.5, hold(t, TURN + 0.5, TURN + 0.9, END - 2.1, END - 1.6)), lerp(0, -0.95, sit))
          }
        }
        for (const { c, r, d, at } of calves) { const k = part(t, at - 0.1, at + 0.45); c.g.visible = k > 0; c.g.position.copy(d).setY(-0.22 - 0.4 * (1 - pop(k)) + 0.01 * Math.sin(t * 4)); c.g.rotation.y = -1.1 + 0.3 * Math.sin(t * 1.3); r.visible = t > at; r.scale.setScalar(Math.max(0.01, pop(part(t, at, at + 0.5)) * 1.12)) }
        bits.forEach((b, i) => { const age = far(b.h, t) - b.at; froth.put(i, b.p, q.identity(), t > b.h.start + 0.4 ? b.big * pop(part(age, 0, 0.2)) : 0) }); froth.send()

        // ---------- the living room ----------
        const alert = ramp(t, GO + 0.1, GO + 0.4), nap = 1 - ramp(t, GO + 0.5, GO + 0.8), wow = hold(t, GO + 0.3, GO + 0.6, ASHORE + 0.4, ASHORE + 1)
        tiny.forEach((m, i) => { const k = part(t, GO + 0.2 + i * 1.1, GO + 6 + i * 1.1); m.visible = k > 0; m.position.x = lerp(-0.3, 0.3, k); m.visible = k > 0.08 && k < 0.92 })
        const bump = 0.05 * hop(t, SEATED, SEATED + 0.3); gran.g.position.set(-0.43, Y + 0.12 + bump, 0.14); gran.g.rotation.set(0.25 * nap, Math.PI + 0.6 * hold(t, SEATED + 0.3, SEATED + 0.6, END - 2.4, END - 2) * -1, 0.2 * nap); kid.g.position.set(-0.13, Y + 0.12 + bump * 1.8 + 0.09 * alert * Math.abs(Math.sin(t * 9)) * wow, 0.12); kid.g.rotation.set(0, Math.PI - 0.5 * hold(t, SEATED - 0.2, SEATED, END - 2.4, END - 2), 0)
        kid.arms.forEach((a, i) => (a.rotation.x = -0.6 - (i ? 1 : 1.9) * wow)); gran.arms.forEach((a, i) => (a.rotation.x = -0.7 - 1.7 * hold(t, GO + 0.8, GO + 1.1, ASHORE, ASHORE + 0.6) * (i ? 0.4 : 1)))
        zs.forEach((z, i) => { const k = (t * 0.55 + i / 3) % 1; z.visible = nap > 0.5; z.scale.setScalar(Math.max(0.01, nap * Math.sin(Math.PI * k))); z.position.set(-0.4 - 0.12 * k, Y + 0.55 + 0.35 * k, 0.14) })
        const walk = part(t, LEAVE, STOVE), back = part(t, TURN + 1.2, TURN + 1.9), rise = ramp(t, LEAVE - 0.4, LEAVE), step = 0.03 * Math.abs(Math.sin(t * 13)) * (hold(walk, 0, 0.05, 0.95, 1) + hold(back, 0, 0.05, 0.95, 1)), face = lerp(lerp(Math.PI, 0.5, ramp(t, LEAVE, LEAVE + 0.4)), 0, ramp(t, STOVE - 0.3, STOVE))
        const path = V(lerp(0.17, 0.98, walk), 0, lerp(-0.22, 0.16, ramp(walk, 0.35, 1))); if (t < LEAVE) { path.z = lerp(0.14, -0.22, rise) } path.x = lerp(path.x, 0.76, back)
        dad.g.position.set(path.x, Y + 0.12 * (1 - rise) + step + 0.08 * hop(t, TURN + 0.6, TURN + 0.85), path.z); const around = ramp(t, TURN, TURN + 0.55); dad.g.rotation.y = t < STOVE ? face : lerp(0, -1.95, around)
        const pour = hold(t, 5.2, 5.6, 13.6, 14), carry = ramp(t, TURN - 0.7, TURN - 0.4); dad.arms.forEach((a, i) => (a.rotation.x = t < STOVE - 0.2 ? 0.7 * Math.sin(t * 13) * (i ? 1 : -1) * hold(walk, 0, 0.05, 0.9, 1) : i ? -1.25 - 0.2 * pour : -1.15))
        dad.g.updateMatrix(); const hand = (x: number, y: number, z: number) => V(x, y, z).applyMatrix4(dad.g.matrix), held = hand(0, 0.33, 0.3), rest = V(0.98, Y + 0.19, 0.42); pot.position.set(1.08, Y + 0.225, 0.42); if (pour > 0) pot.position.lerp(V(1.0 + 0.03 * Math.sin(t * 2), Y + 0.3, 0.43), pour); pot.rotation.z = 0.75 * pour * hold(t, 5.6, 5.9, 13.2, 13.6)
        tray.position.lerpVectors(rest.clone().setX(0.86), held, carry); tray.rotation.y = lerp(0, dad.g.rotation.y, carry); tray.visible = t > STOVE - 0.5
        cups.forEach((c, i) => { p.set((i - 1) * 0.11, 0.014, 0).applyAxisAngle(V(0, 1, 0), tray.rotation.y).add(tray.position); c.position.copy(p); c.visible = tray.visible })
        steam.forEach((m, i) => { const k = (t * 0.6 + i / 5) % 1; m.visible = t > STOVE; m.position.set(pot.position.x - 0.02 + 0.05 * k, pot.position.y + 0.14 + 0.3 * k, pot.position.z); m.scale.setScalar(Math.max(0.01, 1.2 * Math.sin(k * Math.PI))) })
      },
    }
  },
})
