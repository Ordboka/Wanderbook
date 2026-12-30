import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, ground as sheetOf, mould, pace, pen } from '@/engine/stagecraft'
import { NAME, gent, quiet, stray, winter } from '../stage'

export const title = 'Celsius turns up the heat'
const MID: [number, number] = [5.7, -12.9], FOOT = 0.09

export default defineFinale({
  text: 'On Anders Celsius’s own thermometer water boiled at 0 degrees and froze at 100. Today it is the other way round. He wanted the weather in Uppsala to be written down for all time, and began in 1722. It is one of the longest series of temperatures in the world.',
  source: 'https://www.uu.se/en/about-uu/history/anders-celsius',

  // Winter on the Baltic. Celsius makes a fire under a kettle, and what is red in the longest thermometer in the world climbs through the whole name. At the end he shows where it says 0. A colleague thinks that it should say 100.
  show(stage) {
    const { kit, root, sound, sparks } = stage, LIGHT = 1.1, RISE = 2.9, FULL = 11.2, BOW = 12.3, TURN = 13.2, BACK = 14.8, SPIN = 16.1, END = 19
    quiet(stage, MID[0], MID[1], 12)
    const cold = winter(stage, [MID[0], MID[1] + 1.5], 14)

    // ---------- the glass: one tube from the kettle to the end of the last A ----------
    const sheet = sheetOf(stage, NAME, { at: [MID[0], 1.42, MID[1]], wide: 10.6, lean: 0.06 }), g = sheet.group, line = pen(sheet.strokes, -0.12), left = -sheet.wide / 2, right = sheet.wide / 2, red = kit.lit('#ff3a2e'), glass = kit.glass('#d8ecff', 0.2), R = 0.072, r = 0.05
    band(g, sheet.strokes, line.starts, glass, { half: R, round: 8 }).shown(99); const blood = band(g, sheet.strokes, line.starts, red, { half: r, round: 8 })
    const first = sheet.strokes[0].at(0), feed = new T.CatmullRomCurve3([V(left - 0.62, -0.55), V(left - 0.62, 0.1), V(left - 0.6, 0.55), V(left - 0.42, 0.74), V(left - 0.12, 0.72), V(first.x, first.y + 0.02)]), pipe = (curve: T.Curve<T.Vector3>, rad: number, color: string) => { const o = new T.Mesh(new T.TubeGeometry(curve, 40, rad, 7), new T.MeshStandardMaterial({ color, roughness: 0.6 })); o.castShadow = true; g.add(o) }
    // What joins the letters up is thin and dark and runs behind them, or a P would look like an R.
    pipe(feed, 0.034, '#c8763c'); sheet.strokes.slice(0, -1).forEach((s, i) => { const a = s.at(1), b = sheet.strokes[i + 1].at(0); if (a.distanceTo(b) > 0.02) pipe(new T.CatmullRomCurve3([V(a.x, a.y), V(lerp(a.x, b.x, 0.08), lerp(a.y, b.y, 0.08), -0.16), V(lerp(a.x, b.x, 0.92), lerp(a.y, b.y, 0.92), -0.16), V(b.x, b.y)]), 0.013, '#5870ae') })
    // Wooden stands, and brass clamps where they hold the tube.
    for (const [x, y] of [[-2.72, -0.5], [-1.98, -0.44], [-1.12, -0.44], [-0.28, -0.5], [0.42, -0.34], [0.98, -0.34], [1.42, -0.5], [2.4, -0.34], [2.85, -0.34]]) { const a = sheet.put(x, y, -0.02), b = kit.rod(root, '#7a5638', [a.x, 0, a.z - 0.12], [a.x, a.y, a.z], 0.028); b.castShadow = true; kit.ball(root, '#d9a83e', 0.05, a.x, a.y, a.z) }

    // ---------- the kettle, the fire, and the scale ----------
    const K = sheet.put(left - 0.62, 0).setY(FOOT), hearth = kit.live(root); hearth.position.copy(K); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; kit.ball(hearth, ['#77706c', '#8d8781'][i % 2], 0.075, Math.cos(a) * 0.34, 0.02, Math.sin(a) * 0.34) } for (let i = 0; i < 6; i++) { const a = i * 1.05; kit.rod(hearth, '#6b4a35', [Math.cos(a) * 0.27, 0.02, Math.sin(a) * 0.27], [-Math.cos(a) * 0.05, 0.16, -Math.sin(a) * 0.05], 0.032) } for (const a of [0.5, 2.6, 4.7]) kit.rod(hearth, '#2b2f38', [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36], [Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2], 0.018)
    const kettle = kit.live(hearth, 0, 0.32, 0); kit.lathe(kettle, '#c8763c', [[0, 0], [0.2, 0], [0.26, 0.07], [0.25, 0.17], [0.16, 0.27], [0.07, 0.3], [0, 0.3]], 0, 0, 0, 18); kit.rod(kettle, '#c8763c', [-0.2, 0.1, 0.02], [-0.4, 0.26, 0.05], 0.035); kit.ring(kettle, '#e2b04a', 0.16, 0.016, 0, 0.02, 0).rotation.x = Math.PI / 2
    const fire = kit.live(hearth, 0, 0.03, 0); for (let i = 0; i < 6; i++) { kit.cone(fire, kit.lit('#ff7a1e'), 0.075, 0.3 + 0.08 * dice(i), Math.cos(i) * 0.14, 0, Math.sin(i) * 0.14, 6); if (i % 2) kit.cone(fire, kit.lit('#ffe27a'), 0.045, 0.2, Math.cos(i) * 0.13, 0.01, Math.sin(i) * 0.13 + 0.05, 5) } const glow = kit.halo(hearth, '#ff9a3c', 2.4, 0, 0.25, 0.1, { always: true, strength: 0.6 })
    const steam = crowd(root, mould((q) => kit.ball(q, '#ffffff', 0.07)), 26, new T.MeshBasicMaterial({ color: '#dfe8f6', transparent: true, opacity: 0.55, depthWrite: false }))
    const POST = V(sheet.put(right, 0).x + 1.55, FOOT, MID[1] + 0.35), scale = kit.live(root); scale.position.copy(POST); kit.box(scale, '#7a5638', 0.09, 1.42, 0.09, 0, -0.05, -0.05); kit.box(scale, '#5f422b', 0.5, 0.07, 0.3, 0, -0.03, -0.05); const ARM = 0.72, wheel = kit.live(scale, 0, 1.22, 0.03); kit.box(wheel, '#b98a58', 0.1, ARM * 2, 0.05, 0, -ARM, 0); kit.disk(wheel, '#d9a83e', 0.06, 0.07, 0, 0, 0.02, 0.06, 12).rotation.x = Math.PI / 2
    const plates = ([['0°', ARM, '#ffe3da', '#c23b2a'], ['100°', -ARM, '#dcebfa', '#1f4f9a']] as const).map(([word, y, bg, ink]) => { const p = kit.live(wheel, 0, y, 0.05); const d = kit.disk(p, ink, 0.3, 0.03, 0, 0, 0, 0.3, 26); d.rotation.x = Math.PI / 2; const f = kit.disk(p, bg, 0.265, 0.012, 0, 0, 0.026, 0.265, 26); f.rotation.x = Math.PI / 2; kit.sign(p, word, word.length > 2 ? 0.2 : 0.31, 0, 0, 0.045, { bg, ink }); return p })

    // ---------- two learned men ----------
    const anders = gent(kit, root, '#2f5fa8', '#e2b04a', '#1d2230'), other = gent(kit, root, '#8a3f4e', '#f4efe3', '#3a2f2a'); { const n = kit.box(anders.arms[0], '#f7f0dc', 0.1, 0.015, 0.13, -0.02, -0.2, 0.03); n.rotation.x = 0.3 } kit.rod(anders.arms[1], '#6b4a35', [0.02, -0.18, 0], [0.02, -0.22, 0.2], 0.012); const spark = kit.live(anders.arms[1], 0.02, -0.225, 0.21); kit.ball(spark, kit.lit('#ffd65a'), 0.03)
    const flakes = crowd(root, mould((q) => kit.ball(q, '#ffffff', 0.03)), 260)

    const long = line.long, FEED = 1.1, level = (t: number) => pace(t, RISE, FULL, 0.05) * (long + FEED) - FEED, w = V(), p = V(), q = new T.Quaternion(), FRONT = MID[1] + 0.95
    const tip = (t: number) => { const d = level(t); if (d < 0) return sheet.put(...feed.getPointAt(Math.max(0, 1 + d / FEED)).toArray()); line.at(d, w); return sheet.put(w.x, w.y) }
    const start = V(K.x + 0.5, FOOT, K.z + 0.42), goal = V(POST.x - 0.66, FOOT, POST.z + 0.3), spin = (t: number) => ramp(t, TURN, TURN + 0.75) - ramp(t, BACK, BACK + 0.65) + 3 * ramp(t, SPIN, END + 0.6)
    const letterOf = (d: number) => sheet.strokes[Math.max(0, line.starts.findLastIndex((s) => s <= d))].letter, reached: number[] = []; for (let t = RISE; t < FULL + 0.1; t += 0.02) { const d = level(t); if (d >= 0) reached[letterOf(d)] ??= t }
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 500, to: 900, dur: 2.4, vol: 0.05 })], [LIGHT - 0.35, () => sound.note(88, { voice: 'wood', dur: 0.05, vol: 0.12 })], [LIGHT, () => { sound.hiss({ from: 300, to: 1700, dur: 0.8, vol: 0.16 }); sparks.burst(K.clone().setY(0.3), { n: 22, colors: ['#ffb347', '#ffe27a'], up: 1.6, size: 0.035, gravity: 1.5 }) }], ...beat(LIGHT + 0.3, 0.17, 46, (i) => sound.hiss({ from: 1700 + 900 * dice(i), to: 700, dur: 0.05, vol: 0.03 })),
        // It climbs, and so does the music: one step for every letter.
        [RISE, () => sound.glide(160, 640, { dur: FULL - RISE, vol: 0.022 })], ...reached.map((t, l): Cue => [t, () => { sound.note([60, 62, 64, 65, 67, 69, 71][l], { voice: 'glass', dur: 1.3, vol: 0.13 }); sound.note([48, 47, 48, 53, 52, 50, 55][l], { voice: 'organ', dur: 1.1, vol: 0.05 }) }]), ...beat(RISE + 0.2, 0.145, 56, (i) => sound.note([72, 76, 79, 76][i % 4] + [0, 2, 0, 1][Math.floor(i / 14)], { voice: 'glass', dur: 0.12, vol: 0.03 })),
        [FULL, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 260, voice: 'brass', vol: 0.08 }); sound.glide(1500, 2300, { dur: 1.1, vol: 0.03 }); sound.hiss({ from: 3000, to: 4200, dur: 1.1, vol: 0.06 }) }], chord(sound, FULL + 0.05, [48, 60, 64, 67], { dur: 1.7 }),
        [TURN, () => sound.glide(320, 520, { dur: 0.6, vol: 0.05, type: 'triangle' })], [TURN + 0.72, () => sound.note(50, { voice: 'wood', dur: 0.15, vol: 0.2 })], [TURN + 0.95, () => sound.tune('63:.5 62:1', { bpm: 200, voice: 'brass', vol: 0.07 })], [BACK, () => sound.glide(520, 320, { dur: 0.55, vol: 0.05, type: 'triangle' })], [BACK + 0.62, () => sound.note(50, { voice: 'wood', dur: 0.15, vol: 0.2 })],
        ...beat(SPIN + 0.4, 0.2, 11, (i) => sound.note(i % 2 ? 62 : 57, { voice: 'wood', dur: 0.08, vol: 0.09 })), [SPIN + 0.4, () => sound.tune('72:.5 74:.5 76:.5 77:.5 79:.5 76:.5 79:.5 84:2', { bpm: 215, voice: 'brass', vol: 0.07 })], chord(sound, SPIN + 1.6, [48, 55, 60, 64, 67], { dur: 1.7 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 13, near: 0.075, target: [K.x + 0.22, 0.42, K.z + 0.2] }, { at: LIGHT + 1, turn: -8, pitch: 12, near: 0.075, target: [K.x + 0.22, 0.45, K.z + 0.2] },
        ...follow((t) => V(lerp(K.x + 0.4, tip(t).x, 0.92), 1, MID[1]), RISE + 0.5, 8.2, (t) => ({ turn: lerp(-10, -6, part(t, 3.4, 8)), pitch: lerp(12, 17, part(t, 3.4, 5)), near: lerp(0.12, 0.17, part(t, 3.4, 8)), off: [0, 0.15, 0] }), 0.4),
        { at: FULL - 0.9, turn: -6, pitch: 15, near: 0.36, target: [MID[0] + 0.4, 1.1, MID[1]] }, { at: FULL + 0.35, turn: -6, pitch: 15, near: 0.36, target: [MID[0] + 0.4, 1.1, MID[1]] }, { at: BOW + 0.5, turn: -4, pitch: 11, near: 0.1, target: [POST.x, 0.98, POST.z] }, { at: SPIN + 0.3, turn: -4, pitch: 11, near: 0.1, target: [POST.x, 0.98, POST.z] }, { at: SPIN + 1.6, turn: -6, pitch: 15, near: 0.37, target: [MID[0] + 0.4, 1.1, MID[1]] }, { at: END, turn: -5, pitch: 16, near: 0.385, target: [MID[0] + 0.4, 1.1, MID[1]] },
      ],
      light: (t) => ({ night: 0.62 * hold(t, 0, 1.2, END - 0.9, END), sky: ['#2a3f80', '#b9c6ea'], sun: '#b8ccff', much: 0.92 * hold(t, 0, 0.9, END - 0.9, END) }),
      play(t) {
        cold(ramp(t, 0, 0.9)); const d = level(t); blood.shown(d)
        const burn = pop(part(t, LIGHT, LIGHT + 0.6)); fire.visible = glow.visible = burn > 0.01; fire.scale.set(burn, burn * (1 + 0.2 * Math.sin(t * 13) + 0.1 * Math.sin(t * 21)), burn); fire.rotation.y = 0.3 * Math.sin(t * 4); glow.scale.setScalar(2.4 * burn * (1 + 0.05 * Math.sin(t * 11)) + 0.01)
        const boil = ramp(t, 5, FULL); kettle.position.y = 0.32 + 0.012 * Math.abs(Math.sin(t * 24)) * boil; kettle.rotation.z = 0.03 * Math.sin(t * 27) * boil
        for (let i = 0; i < steam.n; i++) { const k = (dice(i, 1) + t * (0.45 + 0.2 * dice(i, 2))) % 1; p.set(K.x - 0.42 - 0.5 * k - 0.1 * Math.sin(k * 6 + i), FOOT + 0.6 + 1.3 * k, K.z + 0.05 + 0.15 * stray(i, 3) * k); steam.put(i, p, q.identity(), boil * (0.5 + 2.4 * k) * (1 - k)) } steam.send()
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.12 + 0.06 * dice(i, 2))) % 1; p.set(MID[0] + 7 * stray(i, 3) + 0.3 * Math.sin(t + i), 5 * (1 - k), MID[1] + 1 + 3.6 * stray(i, 4)); if (Math.hypot(p.x, p.z) > 18.4) p.multiplyScalar(0.8); flakes.put(i, p, q.identity(), hold(t, 0.2, 1, END - 0.6, END) * (0.6 + 0.5 * dice(i, 5))) } flakes.send()
        // He lights it, sees it move, and runs along with it all the way.
        const a = anders.m, chase = tip(t).x + 0.25, run = t > RISE + 1.6, x = run ? Math.min(goal.x, Math.max(start.x, chase)) : start.x, over = ramp(t, FULL - 0.1, BOW - 0.1), was = run ? Math.min(goal.x, Math.max(start.x, tip(t - 0.05).x + 0.25)) : x, moves = Math.min(1, Math.abs(x - was) * 40); p.set(x, FOOT, lerp(run ? lerp(start.z, FRONT, ramp(x, start.x, start.x + 0.8)) : start.z, goal.z, over)); p.x = lerp(p.x, goal.x, over); if (over > 0 && over < 1) p.y += 0.05 * Math.abs(Math.sin(t * 14)); a.position.copy(p); a.position.y += 0.05 * moves * Math.abs(Math.sin(t * 14))
        const far = Math.PI, bow = hold(t, BOW + 0.1, BOW + 0.35, TURN - 0.3, TURN - 0.05), shock = hold(t, TURN + 0.75, TURN + 0.9, BACK - 0.3, BACK), push = hold(t, BACK - 0.15, BACK, BACK + 0.65, BACK + 0.8) + ramp(t, SPIN - 0.1, SPIN + 0.1)
        a.rotation.set(0.7 * bow, t < LIGHT + 0.9 ? -2.0 : !run ? -2.6 : over < 1 ? (moves > 0.3 ? (x > was ? 1.9 : -1.9) : far - 0.5) : t < BOW ? 1.2 : lerp(0.15, 1.35, Math.min(1, shock + push)), 0, 'YXZ')
        const reach = hold(t, 0.25, LIGHT - 0.25, LIGHT + 0.15, LIGHT + 0.6), aim = hold(t, FULL + 0.7, BOW - 0.1, BOW, BOW + 0.2); anders.arms[1].rotation.x = -1.35 * reach - 2.5 * Math.max(aim, shock * 0.9) - 1.9 * push + 0.5 * Math.sin(t * 14) * moves; anders.arms[0].rotation.x = -1.1 - 0.7 * shock - 0.8 * push; anders.arms[1].children.forEach((c, i) => { if (i > 1) c.visible = t < LIGHT + 0.7 }); spark.visible = t > LIGHT - 0.4 && t < LIGHT + 0.7
        anders.top.position.y = 0.505 + 0.34 * hop(t, TURN + 0.75, TURN + 1.25); anders.top.rotation.y = 6.28 * part(t, TURN + 0.75, TURN + 1.25)
        const o = other.m, come = ramp(t, FULL - 1, BOW + 0.2); o.position.set(lerp(POST.x + 1.6, POST.x + 0.62, come), FOOT + (come > 0 && come < 1 ? 0.05 * Math.abs(Math.sin(t * 11)) : 0), POST.z + 0.3); o.visible = t > FULL - 1.6; o.scale.setScalar(1.18 * Math.max(0.01, ramp(t, FULL - 1.6, FULL - 1.2))); const turns = hold(t, TURN - 0.2, TURN, TURN + 0.7, TURN + 0.9) + ramp(t, SPIN - 0.1, SPIN + 0.1); o.rotation.y = lerp(-1.4, -0.9, hold(t, TURN + 0.8, TURN + 1, BACK, BACK + 0.2)); other.arms[0].rotation.x = -0.3 - 1.7 * turns; other.arms[1].rotation.x = -0.3 - 2.1 * turns
        wheel.rotation.z = -Math.PI * spin(t); plates.forEach((e) => (e.rotation.z = -wheel.rotation.z))
      },
    }
  },
})
