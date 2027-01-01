import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, band, beat, chord, crowd, mould, onLand, pen } from '@/engine/stagecraft'
import { ground } from '../ground'
import { dragon, stoneTown } from '../models'
import { NAME, along, folk, hush, letters, paved, plot, turnTo, umlaut } from '../stage'

export const title = 'The night watchman needs a light'
/** The border runs a little downhill here, and so does the name. */
const SLANT = -14, APART = 0.52

export default defineFinale({
  text: 'The dragon became the sign of Sundsvall after the great fire, to protect the town. In summer children are allowed to climb about on the ones in the streets. Whether anybody has asked the dragons is not known.',
  source: 'https://sv.wikipedia.org/wiki/Sundsvall',

  // On the square of the real Stone Town the lantern of the night watchman goes out, and he walks off in the dark. Then fourteen dragons who have been standing very still fly out over the river, all at once, and burn the name in one breath on the first land outside the town. When he comes back they are all in their places. He holds up his lantern all the same.
  show(stage) {
    const { kit, root, sound } = stage, town = ground().spot('sundsvall'), streets = kit.live(root, town.x, town.y, town.z); hush(stage); stoneTown(kit, streets)
    for (const d of stage.doors) if (d.path.endsWith('/sundsvall')) away(root, d.group)
    const GUST = 1.6, GONE = 2.9, WAKE = 3.1, GO = 5.1, EACH = 0.05, BLOW = 1.05, READY = GO + 13 * EACH + BLOW, BACK = 9, STOP = 10.6, LIGHT = 11.4, AWAY = 12.7, END = 15.9
    const smooth = paved(), name = onLand(stage, NAME, (x, z) => smooth(x, z) + 0.05, { at: [-3.95, 13.95], wide: 8.4, yaw: SLANT })
    // More room between the lines: half of the dragons stand there.
    for (const s of name.strokes) { const { at } = s, up = s.letter > 6 ? -APART / 2 : APART / 2; s.at = (k) => { const v = at(k); v.y += up; return v } }
    const put = (x: number, y: number, z: number) => name.put(x, y, z), rad = (SLANT * Math.PI) / 180, face = (v: T.Vector3) => Math.atan2(v.x, v.z)

    // ---------- fourteen dragons in the streets, each painted by somebody else ----------
    /** Where they stand: three on the stones in the square, the others wherever there was room. */
    const HOMES = [[0.36, 0.7], [0.02, 0.92], [0.3, 0.42], [-0.3, 0.42], [0.72, 0.8], [0.22, 0.06], [0, 0.1], [-0.42, 0.05], [0.44, 0.05], [-0.42, -0.46], [0.44, -0.46], [0, -0.46], [0, 0.66], [-0.34, 0.68]] as const
    const PAINT = [['#3f8fd0', '#bfe3f2', '#f2a93a'], ['#d8437f', '#f7d3df', '#7a4fb0'], ['#4fae52', '#e6f0a8', '#2f6fae'], ['#f2c230', '#fff3c4', '#d8402f'], ['#7a5fc0', '#dcd0f2', '#4fc0b0'], ['#e8703a', '#ffe0b8', '#3f5fa8'], ['#3fb0a8', '#d4f2ea', '#e2559a']], IDS = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14].filter((i) => name.strokes.some((s) => s.letter === i))
    const ember = new T.MeshBasicMaterial({ color: '#ff8a2a', side: T.DoubleSide }), core = new T.MeshBasicMaterial({ color: '#fff0b0', side: T.DoubleSide }), soot = new T.MeshStandardMaterial({ color: '#4a4640', roughness: 1, side: T.DoubleSide }), SCALE = 0.6
    const all = IDS.map((id, i) => {
      const strokes = letters(name.strokes, id), line = pen(strokes, 0.02); let a = 9, b = -9, top = -9; for (const s of strokes) for (let k = 0; k <= 12; k++) { const p = s.at(k / 12); a = Math.min(a, p.x); b = Math.max(b, p.x); top = Math.max(top, p.y) }
      const at = name.put((a + b) / 2, top + (id === 1 ? 0.5 : id > 6 ? 0.42 : 0.34)), c = PAINT[(i * 3) % 7], d = dragon(kit, root, c[0], c[1], c[2]), berth = V(town.x + HOMES[i][0], town.y + (i < 2 || i === 13 ? 0.045 : 0.02), town.z + HOMES[i][1])
      const lid = kit.live(d.head); for (const s of [-1, 1]) kit.ball(lid, c[0], 0.029, s * 0.038, 0.069, 0.056, 0.029); at.y += 0.02; d.scale.setScalar(SCALE); d.position.copy(at)
      return { id, i, d, at, berth, lid, strokes, line, start: GO + i * EACH, burnt: band(root, strokes, line.starts, soot, { half: 0.082, z: 0.012, put, step: 0.015 }), hot: band(root, strokes, line.starts, ember, { half: 0.06, z: 0.02, put, step: 0.015 }), heart: band(root, strokes, line.starts, core, { half: 0.026, z: 0.028, put, step: 0.015 }), licks: along(strokes, line.starts, 0.085) }
    }), last = all[all.length - 1], dot = umlaut(name.strokes).map((d) => ({ p: name.put(d.x + Math.sign(d.x + 1.2) * 0.02, d.y, 0.02), d })), glows = name.strokes.filter((s) => s.long < 0.1).map((s) => ([[soot, 0.115, 0.014], [ember, 0.088, 0.022], [core, 0.042, 0.03]] as const).map(([m, half, z]) => band(root, [s], [0], m, { half, z, put }))), DOTS = [all[1].start + BLOW + 0.12, all[1].start + BLOW + 0.4]
    const lick = mould((g) => { kit.cone(g, '#ff9a30', 0.03, 0.13, 0, 0, 0, 5); kit.cone(g, '#fff0a0', 0.016, 0.085, 0, 0, 0.012, 5) }), blaze = new T.MeshBasicMaterial({ vertexColors: true }), flames = crowd(root, lick, all.reduce((n, a) => n + a.licks.length, 0) + 2, blaze), PUFF = 20, breath = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.05)), all.length * PUFF, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })), FIRE = ['#fff6c0', '#ffd860', '#ffae3a', '#ff7a24']
    for (let i = 0; i < breath.n; i++) breath.tint(i, FIRE[Math.min(3, Math.floor(((i % PUFF) / PUFF) * 4))])

    // ---------- the night watchman ----------
    const place = plot(stage, V(last.berth.x, town.y + 0.02, last.berth.z), 0), { aim } = place, man = folk(kit, root, '#4a68b0', { hat: '#22283a', trousers: '#2a2f3d', hair: '#c9c2b6' }, 0.66), lamp = kit.live(root), L = 0.8, flame = kit.live(lamp)
    kit.box(lamp, '#3a3f49', 0.075, 0.014, 0.075, 0, -0.13, 0); kit.box(lamp, '#3a3f49', 0.075, 0.014, 0.075, 0, -0.03, 0); kit.cone(lamp, '#3a3f49', 0.055, 0.035, 0, -0.016, 0, 4).rotation.y = Math.PI / 4; for (const x of [-1, 1]) for (const z of [-1, 1]) kit.box(lamp, '#3a3f49', 0.008, 0.1, 0.008, x * 0.032, -0.13, z * 0.032); kit.ring(lamp, '#3a3f49', 0.022, 0.005, 0, 0.03, 0); kit.ball(lamp, '#e9e2cc', 0.013, 0, -0.105, 0, 0.018)
    kit.ball(flame, kit.lit('#fff0b0'), 0.021, 0, -0.075, 0, 0.034); kit.ball(flame, kit.lit('#ffb040'), 0.028, 0, -0.082, 0, 0.032); const shine = kit.halo(flame, '#ffb85c', 0.95, 0, -0.07, 0, { always: true, strength: 0.7 }), smoke = Array.from({ length: 5 }, () => { const q = kit.live(root); kit.ball(q, '#c9ccd6', 0.022); return q }); shine.userData.live = true
    const moustache = kit.group(man.g, 0, 0.405, 0.09); for (const s of [-1, 1]) kit.ball(moustache, '#c9c2b6', 0.03, s * 0.024, 0, 0, 0.012, 0.014)

    const p = V(), w = V(), m = V(), q = new T.Quaternion(), e = new T.Euler(), UP = V(0, 1, 0), walkers = (u: number) => place.out(u, 0, 0.2 - 0.1 * Math.exp(-(((u - 0.36) / 0.15) ** 2))), HERE = -0.46
    const how = (t: number) => (t < GUST + 0.75 ? lerp(-0.95, -0.32, part(t, 0, GUST)) : t < 8 ? lerp(-0.32, 1.5, part(t, GUST + 0.75, GONE + 0.3)) : t < AWAY ? lerp(1.5, HERE, part(t, BACK, STOP)) : lerp(HERE, -1.3, part(t, AWAY, AWAY + 2))), steps = (t: number) => (t < GUST || (t > GUST + 0.75 && t < GONE + 0.3) || (t > BACK && t < STOP) || t > AWAY ? 1 : 0);
    const SONG = [57, 60, 64, 69, 67, 64, 65, 69, 72, 74, 72, 71, 74, 76], mid: [number, number, number] = [-2.2, 0.5, 11.4], ALL = AWAY + 1.15
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.24, 7, (i) => sound.note(i % 2 ? 45 : 48, { voice: 'wood', dur: 0.05, vol: 0.1 })), [0.15, () => [57, 64].forEach((n) => sound.note(n, { voice: 'bell', dur: 1.4, vol: 0.06 }))], [GUST - 0.35, () => sound.hiss({ from: 500, to: 1900, dur: 0.8, vol: 0.2 })], [GUST + 0.1, () => sound.glide(420, 200, { dur: 0.35, type: 'triangle', vol: 0.06 })], ...beat(GUST + 0.8, 0.2, 6, () => sound.note(46, { voice: 'wood', dur: 0.05, vol: 0.07 })),
        [WAKE + 0.1, () => sound.note(88, { voice: 'glass', dur: 0.3, vol: 0.06 })], [WAKE + 0.35, () => sound.note(91, { voice: 'glass', dur: 0.3, vol: 0.06 })], ...beat(WAKE + 0.55, 0.07, 12, (i) => sound.note(80 + ((i * 5) % 12), { voice: 'glass', dur: 0.15, vol: 0.035 })), [GO - 0.65, () => sound.hiss({ from: 400, to: 2600, dur: 0.6, vol: 0.13 })],
        ...all.map((a, i): Cue => [a.start, () => { if (i % 5 === 0) sound.hiss({ from: 900, to: 2400, dur: BLOW, vol: 0.16 }); if (i % 4 === 0) sound.note([57, 61, 64, 69][i / 4], { voice: 'organ', dur: 1.3, vol: 0.08 }); sound.note(SONG[i] + 12, { voice: 'glass', dur: 0.9, vol: 0.035 }); if (i % 7 === 0) sound.note([33, 33, 41, 41, 36, 36, 38, 38, 45, 45, 40, 40, 40, 33][i], { voice: 'wood', dur: 0.3, vol: 0.2 }) }]), ...DOTS.map((at, i): Cue => [at, () => { sound.hiss({ from: 2200, to: 900, dur: 0.12, vol: 0.13 }); sound.note(81 + i * 3, { voice: 'glass', dur: 0.4, vol: 0.08 }) }]), chord(sound, READY - 0.1, [45, 57, 61, 64, 69], { dur: 1.3 }),
        // Footsteps. Nobody moves.
        [GO - 1, () => sound.hiss({ from: 700, to: 300, dur: 0.8, vol: 0.12 })], [BACK - 0.35, () => sound.note(93, { voice: 'glass', dur: 0.15, vol: 0.07 })], ...beat(BACK + 0.1, 0.24, 8, (i) => sound.note(i % 2 ? 45 : 48, { voice: 'wood', dur: 0.06, vol: 0.13 })), [LIGHT - 0.45, () => sound.tune('69:.25 69:.25', { bpm: 130, voice: 'wood', vol: 0.09 })], [LIGHT, () => { sound.hiss({ from: 2600, to: 1000, dur: 0.18, vol: 0.22 }); sound.note(81, { voice: 'glass', dur: 0.9, vol: 0.1 }) }], [LIGHT + 0.6, () => { sound.note(55, { voice: 'wood', dur: 0.08, vol: 0.12 }); sound.note(55, { voice: 'wood', dur: 0.08, vol: 0.12, delay: 0.2 }) }],
        ...beat(AWAY + 0.1, 0.24, 7, (i) => sound.note(i % 2 ? 45 : 48, { voice: 'wood', dur: 0.05, vol: 0.09 })), [ALL, () => { sound.hiss({ from: 900, to: 3000, dur: 0.5, vol: 0.2 }); sound.tune('69:.5 73:.5 76:.5 81:2', { bpm: 210, voice: 'brass', vol: 0.065 }) }], chord(sound, ALL, [45, 57, 61, 64, 69, 73], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: -32, pitch: 19, near: 0.07, target: aim(-0.05, 0.24, 0) }, { at: GUST, turn: -32, pitch: 19, near: 0.066, target: aim(0, 0.24, 0) }, { at: WAKE + 0.4, turn: -32, pitch: 21, near: 0.075, target: aim(0.3, 0.25, -0.1) }, { at: GO - 0.7, turn: -20, pitch: 33, near: 0.28, target: [-1.6, 0.5, 10.8] }, { at: GO + 0.5, turn: -25, pitch: 40, near: 0.4, target: mid }, { at: BACK - 0.7, turn: -25, pitch: 40, near: 0.41, target: mid },
        { at: BACK + 0.6, turn: -32, pitch: 19, near: 0.072, target: aim(-0.05, 0.24, 0) }, { at: AWAY, turn: -32, pitch: 18, near: 0.055, target: aim(-0.15, 0.22, 0.05) }, { at: AWAY + 0.35, turn: -32, pitch: 19, near: 0.056, target: aim(-0.12, 0.23, 0.05) }, { at: AWAY + 1.7, turn: -24, pitch: 39, near: 0.41, target: mid }, { at: END, turn: -24, pitch: 38, near: 0.415, target: mid },
      ],
      light: (t) => ({ night: 0.86 * hold(t, 0, 0.7, END - 0.7, END), sky: ['#141d45', '#4a5690'], sun: '#a9bcff', much: 0.85 * hold(t, 0, 0.7, END - 0.7, END) }),
      play(t) {
        const frozen = ramp(t, BACK - 0.35, BACK - 0.25) * (1 - ramp(t, AWAY + 0.2, AWAY + 0.4)); let f = 0
        all.forEach((a) => {
          const { d, i, id, start, line, at: perch, berth, lid } = a, out = ramp(t, start - 1.15, start - 0.12), back = ramp(t, start + BLOW + (id === 1 ? 0.6 : 0.1), start + BLOW + (id === 1 ? 1.6 : 1.1)), air = 4 * out * (1 - out) + 4 * back * (1 - back), at = V().lerpVectors(berth, perch, out - back); at.y += 1.1 * air; const flying = air > 0.001 ? 1 : 0, there = out - back, k = part(t, start, start + BLOW), reach = k * line.long, wake = WAKE + (i === last.i ? 0 : 0.5 + dice(i, 1) * 0.45), up = t > wake ? 1 - frozen : 0, blowing = t > start && t < start + BLOW, mine = a === last
          a.burnt.shown(k > 0 ? reach : -1); a.hot.shown(k > 0 ? reach : -1); a.heart.shown(k > 0 ? reach - 0.02 : -1)
          const inhale = hold(t, start - 0.5, start - 0.08, start, start + 0.15) + hold(t, ALL - 0.4, ALL - 0.1, ALL, ALL + 0.1), puff = mine ? hold(t, LIGHT - 0.12, LIGHT - 0.02, LIGHT + 0.1, LIGHT + 0.2) : 0, high = hold(t, ALL, ALL + 0.12, ALL + 1.1, ALL + 1.35)
          line.at(reach, p); name.put(p.x, p.y, 0.04, w); const dots = id === 1 ? DOTS.findIndex((x) => t > x - 0.1 && t < x + 0.12) : -1; if (dots >= 0) w.copy(dot[dots].p)
          const turning = Math.max(hold(t, start - 0.2, start, start + BLOW, start + BLOW + 0.3), dots >= 0 ? 1 : 0), aimAt = face(m.copy(w).sub(at)), look = 0.35 * Math.sin(t * 1.7 + i * 2) * up, go = face(V().subVectors(back > 0 ? berth : perch, back > 0 ? perch : berth)), rest = lerp(0.25 * Math.sin(i * 2.4), rad, there)
          const rad1 = turnTo(rest, go, Math.min(1, air * 3)); d.position.copy(at); d.position.y += 0.05 * hop(t, wake + 0.1, wake + 0.4) + 0.03 * Math.abs(Math.sin(t * 8 + i)) * hold(t, READY + 0.1, READY + 0.3, BACK - 0.5, BACK - 0.35); d.rotation.set(-0.16 * inhale + 0.1 * turning, rad1 + (turning > 0 && !flying ? (((aimAt - rad + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.6 * turning : 0), 0, 'YXZ'); d.rotation.x += 0.75 * Math.min(1, air * 2); const big = SCALE * (1 + 0.8 * Math.max(there, Math.min(1, air))); d.scale.set(big * (1 + 0.13 * inhale), big * (1 + 0.05 * inhale), big * (1 + 0.13 * inhale))
          d.head.rotation.set(-0.35 * inhale + 0.42 * turning - 0.75 * high, look * (1 - turning) + (mine ? 0.75 * hold(t, LIGHT - 0.3, LIGHT - 0.1, LIGHT + 0.25, LIGHT + 0.5) * -1 : 0), 0.12 * Math.sin(t * 2.3 + i) * up * (1 - turning)); if (mine) d.position.y -= 0.02 * (hop(t, LIGHT + 0.6, LIGHT + 0.75) + hop(t, LIGHT + 0.8, LIGHT + 0.95))
          d.wings.forEach((g, s) => (g.rotation.y = (s ? 1 : -1) * (0.45 - (0.5 + 0.7 * flying) * Math.abs(Math.sin(t * (15 + 7 * flying) + i)) * Math.max(blowing ? 0.5 : 0, flying, hold(t, wake + 0.1, wake + 0.2, wake + 0.5, wake + 0.7), high))))
          // Asleep, or very good at it. One of them winks.
          const shut = mine && t > LIGHT + 1 && t < LIGHT + 1.3 ? 1 : t < wake ? 1 : 0; lid.visible = shut > 0
          // Fire, from the mouth to where it burns.
          root.updateMatrixWorld(); const mouth = V(0, 0.005, 0.16).applyMatrix4(d.head.matrix.compose(d.head.position, d.head.quaternion, d.head.scale)); d.updateMatrix(); mouth.applyMatrix4(d.matrix); const goal = high > 0 ? V(mouth.x, mouth.y + 0.55, mouth.z + 0.12) : puff > 0 ? lamp.position.clone().add(V(0, -0.08, 0)) : w, on = blowing || dots >= 0 ? 1 : Math.max(puff, high)
          for (let n = 0; n < PUFF; n++) { const u = (n / PUFF + t * 3.2) % 1, s = on > 0 ? on * (0.35 + 1.0 * u) * (1 - part(u, 0.85, 1)) * (puff > 0 ? 0.5 : 1) : 0; p.lerpVectors(mouth, goal, u); p.x += 0.045 * u * Math.sin(n * 2.4 + t * 30); p.y += 0.05 * Math.sin(u * Math.PI) + 0.03 * u * Math.cos(n * 1.7); breath.put(i * PUFF + n, p, q.identity(), s); breath.tint(i * PUFF + n, FIRE[Math.min(3, Math.floor(u * 4))]) }
          for (const s of a.licks) { const g = pop(part(reach - s.at, 0, 0.3)); name.put(s.x, s.y, 0.012, p); const z = 0.75 + 0.3 * Math.sin(t * 13 + f * 2.1) + 0.18 * Math.sin(t * 23 + f); q.setFromEuler(e.set(0.12 * Math.sin(t * 9 + f), f, 0.12 * Math.cos(t * 7 + f))); flames.put(f++, p, q, k > 0 && g > 0 ? w.set(g, g * z, g) : 0) }
        })
        dot.forEach(({ p: g }, i) => { const k = pop(part(t, DOTS[i], DOTS[i] + 0.25)); glows[i].forEach((b) => b.shown(t > DOTS[i] ? 1 : -1)); flames.put(f++, g, q.setFromAxisAngle(UP, i), k > 0 ? w.set(1.4 * k, (1.2 + 0.3 * Math.sin(t * 13 + i)) * k, 1.4 * k) : 0) }); flames.send(); breath.send()

        // ---------- his round ----------
        const u = how(t), at = walkers(u), on = steps(t), dir = t < 8 ? 1 : -1, halt = hold(t, STOP - 0.05, STOP + 0.25, AWAY - 0.15, AWAY + 0.1), puzzled = hold(t, GUST + 0.05, GUST + 0.25, GUST + 0.65, GUST + 0.85); man.g.visible = t < GO || t > BACK - 0.3; man.g.position.copy(at); man.g.position.y += 0.03 * Math.abs(Math.sin(t * 13)) * on
        man.g.rotation.y = (dir * Math.PI) / 2 * (1 - 0.75 * puzzled) * (1 - 0.72 * halt)
        const lift = hold(t, LIGHT - 0.5, LIGHT - 0.2, LIGHT + 0.35, LIGHT + 0.6), pat = hold(t, LIGHT + 0.4, LIGHT + 0.58, LIGHT + 1, LIGHT + 1.15); man.arms[0].rotation.set(-0.95 - 0.55 * puzzled - 0.65 * lift, 0, 0); man.arms[0].rotation.z = 0.95 * lift; man.arms[1].rotation.set(0.5 * Math.sin(t * 13) * on, 0, 0); man.arms[0].position.x = -0.085
        man.arms[1].rotation.x += -1.6 * pat; man.arms[1].rotation.z = 0
        // The hand with the lantern is the one next to the dragon.
        const side = t > 8 ? 1 : 0, holding = man.arms[side], other = man.arms[1 - side]; if (side) { holding.rotation.set(-0.95 - 0.35 * lift, 0, 0.8 * lift + 0.3 * halt); other.rotation.set(0.5 * Math.sin(t * 13) * on, 0, 0) ; if (pat > 0) { holding.rotation.z = 0.5; other.rotation.set(-1.9 * pat, 0.0, 0.75 * pat) } }
        man.g.updateMatrix(); const hand = V(side ? 0.02 : -0.02, -0.19, 0).applyMatrix4(holding.matrix.compose(holding.position, holding.quaternion, holding.scale)).applyMatrix4(man.g.matrix); lamp.visible = man.g.visible; lamp.position.copy(hand).add(V(0, -0.035, 0)); lamp.scale.setScalar(L); lamp.rotation.set(0.18 * Math.sin(t * 6.5) * on + 0.3 * Math.sin(t * 30) * puzzled, 0, 0.2 * boing(t, GUST - 0.2, 14, 3))
        const lit = t < GUST ? 1 - 0.6 * hold(t, GUST - 0.4, GUST - 0.2, GUST - 0.1, GUST) * Math.abs(Math.sin(t * 40)) : pop(part(t, LIGHT, LIGHT + 0.25)); flame.visible = lit > 0.02; flame.scale.setScalar(Math.max(0.01, lit * (1 + 0.06 * Math.sin(t * 21)))); shine.scale.setScalar(0.95 * Math.max(0.01, lit))
        smoke.forEach((g, i) => { const k = part(t, GUST + i * 0.09, GUST + 0.9 + i * 0.09); g.visible = k > 0 && k < 1; g.position.copy(lamp.position).add(V(0.12 * k + 0.03 * Math.sin(k * 8 + i), 0.05 + 0.4 * k, 0)); g.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI) * 1.3)) });
      },
    }
  },
})
