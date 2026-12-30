import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, band, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { dots } from '@/engine/letters'
import { doll, limb } from '../../shared'
import { kirunaChurch, trailers } from '../models'
import { beside, cover, floor, turnTo } from '../stage'

export const title = 'The church goes for a drive'
const AT: [number, number] = [-9, 12.5], YAW = -35, WIDE = 13

export default defineFinale({
  text: 'In 2001 the people of Sweden were asked for their favourite building from before 1950. They could have taken a castle or a cathedral. They chose the wooden church of Kiruna, which borrows its shape from the huts of the Sámi and the stave churches of Norway.',
  source: 'https://en.wikipedia.org/wiki/Kiruna_Church',

  // A man with a joystick moves the church very carefully. Then he puts the joystick down for a cup of coffee, and a girl picks it up. The bell tower was forgotten, and comes after them.
  show(stage) {
    const { kit, root, sound, sparks, perform, target } = stage, GO = 2.7, DONE = 13.1, TOWER = 14, HOME = 16.3, END = 19.3, SC = 0.6
    away(root, target('church'))
    const snowy = (x: number, z: number) => floor(x, z) + 0.11, b = beside(AT, YAW, snowy), name = onLand(stage, 'NORRBOTTEN', snowy, { at: AT, wide: WIDE, yaw: YAW }), line = pen(name.strokes, 0.3), S = name.size
    const snow = cover(root, new T.MeshStandardMaterial({ color: '#f3f7fc', roughness: 0.85 }), { at: b.at(0, 0.15).toArray().filter((_, i) => i !== 1) as [number, number], wide: 17.4, deep: 4.3, yaw: YAW, over: 0.11 })
    const put = (x: number, y: number, z: number) => name.put(x, y, z), rut = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#6f97bf', roughness: 0.8, side: T.DoubleSide }), { half: 0.1, z: 0.03, put }), tread = name.strokes.flatMap((s, i) => dots([s], 0.05).map((d, k, all) => ({ d, at: line.starts[i] + ((k + 0.5) / all.length) * s.long }))).flatMap(({ d, at }) => [-1, 1].map((o) => ({ p: name.put(d.x - Math.sin(d.turn) * 0.056 * o, d.y + Math.cos(d.turn) * 0.056 * o, 0.034), at, turn: d.turn + b.rad })))
    const bars = crowd(root, mould((g) => kit.box(g, '#3f6a98', 0.04, 0.012, 0.095)), tread.length)

    // ---------- the church, on its wheels ----------
    const START = [-7.2, 0.6] as const, SITE = [7.45, -0.1] as const, rig = kit.live(root), church = kirunaChurch(kit, rig, 1), wheels = trailers(kit, rig), pads = [START, SITE].map(([u, v]) => { const g = kit.live(root); g.position.copy(b.at(u, v, 0.012)); g.rotation.y = b.rad; kit.box(g, '#b9b4ab', 0.66, 0.02, 0.62); kit.box(g, '#9a958c', 0.56, 0.026, 0.52); return g }); rig.scale.setScalar(SC)
    kit.box(wheels, '#f0b428', 0.3, 0.04, 0.34, 0.6, 0.1, 0); kit.rod(wheels, '#d8362e', [0.73, 0.12, -0.15], [0.73, 0.34, -0.15], 0.016); kit.rod(wheels, '#d8362e', [0.73, 0.12, 0.15], [0.73, 0.34, 0.15], 0.016); kit.rod(wheels, '#d8362e', [0.73, 0.34, -0.15], [0.73, 0.34, 0.15], 0.016)

    // ---------- the tower that nobody thought of ----------
    const tower = kit.live(root), RED = '#94392c'; { const t = tower; kit.box(t, '#d8362e', 0.4, 0.03, 0.3, 0, 0.06, 0); for (const x of [-0.13, 0, 0.13]) for (const z of [-0.13, 0.13]) kit.disk(t, '#23222a', 0.036, 0.05, x, 0.036, z - 0.025, 0.036, 9).rotation.x = Math.PI / 2; const legs = kit.disk(t, RED, 0.21, 0.42, 0, 0.09, 0, 0.12, 4); legs.rotation.y = Math.PI / 4; const w = kit.disk(t, '#a2473a', 0.21, 0.12, 0, 0.5, 0, 0.12, 4); w.rotation.y = Math.PI / 4; kit.box(t, RED, 0.17, 0.12, 0.17, 0, 0.6, 0); for (const s of [-1, 1]) { kit.box(t, '#f8f4ea', 0.1, 0.07, 0.012, 0, 0.625, s * 0.086); kit.box(t, '#3a2a2c', 0.075, 0.055, 0.014, 0, 0.632, s * 0.088) } const r = kit.cone(t, '#a2473a', 0.18, 0.16, 0, 0.71, 0, 4); r.rotation.y = Math.PI / 4; kit.cone(t, '#4f8f7a', 0.035, 0.14, 0, 0.84, 0, 8); kit.ball(t, '#e8b63e', 0.018, 0, 0.99, 0) }
    const bell = kit.live(tower, 0, 0.685, 0.1); kit.cone(bell, '#e8b63e', 0.03, 0.055, 0, -0.06, 0, 8)

    // ---------- the one who should drive, and the one who does ----------
    const man = kit.live(root), m0 = doll(kit, man, '#f2d21f', { hat: '#ffffff', trousers: '#2b3a5a' }), arms = [-1, 1].map((s) => limb(kit, m0, '#f2d21f', s)); kit.box(m0, '#e9ecee', 0.19, 0.025, 0.19, 0, 0.24, 0); kit.box(m0, '#e9ecee', 0.21, 0.025, 0.21, 0, 0.18, 0); man.scale.setScalar(0.78)
    const girl = kit.live(root), g0 = doll(kit, girl, '#d8402f', { trousers: '#2f5a86', scarf: '#f0b428', hair: '#e2c069' }), grip = [-1, 1].map((s) => limb(kit, g0, '#d8402f', s)); kit.ball(g0, '#ffffff', 0.036, 0, 0.55, -0.03); girl.scale.setScalar(0.56)
    const box = kit.live(root); kit.box(box, '#23222a', 0.2, 0.07, 0.12); kit.box(box, '#f0b428', 0.21, 0.02, 0.13, 0, 0.02, 0); const stick = kit.live(box, 0, 0.07, 0); kit.rod(stick, '#c9cdd0', [0, 0, 0], [0, 0.08, 0], 0.012); kit.ball(stick, '#e2392f', 0.03, 0, 0.095, 0)
    const cup = kit.live(root); kit.disk(cup, '#ffffff', 0.03, 0.055, 0, 0, 0, 0.036, 10); kit.disk(cup, '#5b3a26', 0.031, 0.004, 0, 0.054, 0, 0.031, 10)
    const wives = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const c = ['#2f6fae', '#d8402f', '#3f7a5c', '#7a4a94', '#e8b63e', '#c96a3c'][i % 6], d = doll(kit, root, c, { hat: i % 3 === 1 ? '#3a4660' : undefined, scarf: i % 3 === 1 ? undefined : ['#ffffff', '#e0679a'][i % 2], skirt: i % 2 ? '#3a4660' : undefined }), a = limb(kit, d, c, i % 2 ? -1 : 1), left = i < 4, at = left ? b.at(-8.05 + i * 0.36, -0.42 - 0.1 * (i % 2)) : b.at(i < 6 ? 5.55 + (i - 4) * 0.36 : 8.05 + (i - 6) * 0.1, i < 6 ? 1.85 : 0.85 - (i - 6) * 0.4); d.position.copy(at); d.scale.setScalar(0.72); return { d, a, at, left } })
    const host = wives[3], tray = b.at(-6.42, 0.86)
    host.at.copy(tray); host.d.position.copy(tray)

    const w = V(), p = V(), q = new T.Quaternion(), UP = V(0, 1, 0), s0 = b.at(...START), s1 = b.at(...SITE), f0 = line.at(0), a0 = name.put(f0.x, f0.y), e = line.at(line.long, V()), a1 = name.put(e.x, e.y), IN = 0.8, OUT = 1.1
    const spot = (d: number, out = V()) => { if (d < 0) { out.lerpVectors(s0, a0, Math.max(0, 1 + d / IN)) } else if (d > line.long) { const k = Math.min(1, (d - line.long) / OUT); out.lerpVectors(a1, s1, k) } else { line.at(d, w); return name.put(w.x, w.y, w.z, out) } return out.setY(snowy(out.x, out.z)) }
    const far = (t: number) => t < GO ? -IN + 0.22 * ramp(t, 1, 2) : lerp(-IN + 0.22, line.long + OUT, pace(t, GO, DONE, 0.07)), aim = (d: number) => { spot(Math.max(-IN, d - 0.13), p); spot(Math.min(line.long + OUT, d + 0.13), w); return p.distanceTo(w) < 0.02 ? b.rad : Math.atan2(-(w.z - p.z), w.x - p.x) }
    const PSALM = ['65:1 65:.5 65:.5 67:.5 64:.5 65:1', '69:1 69:.5 69:.5 70:.5 67:.5 69:1', '72:1 77:1 76:.5 74:.5 72:1', '70:1 69:1 67:2'], mid = b.at(0, 0.3).toArray(), thud: Cue[] = line.starts.slice(1).filter((x, i) => x - line.starts[i] - name.strokes[i].long > 0.05).map((x) => { let lo = GO, hi = DONE; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (far(m) < x) lo = m; else hi = m } return [lo, () => { sound.note(31, { voice: 'wood', dur: 0.25, vol: 0.3 }); sparks.burst(spot(x), { n: 12, colors: ['#ffffff', '#dfeaf6'], up: 1.1, speed: 1, size: 0.05 }) }] as Cue })
    const after = (t: number) => far(t - 0.55)
    return {
      seconds: END,
      cues: [
        [0.25, () => sound.glide(120, 210, { dur: 0.8, type: 'triangle', vol: 0.12 })], ...beat(1, 0.34, 4, () => sound.note(88, { voice: 'glass', dur: 0.12, vol: 0.05 })), [0.3, () => sound.tune(PSALM[0], { bpm: 84, voice: 'organ', vol: 0.05 })],
        [2.35, () => sound.tune('84:.5 88:.5', { bpm: 300, voice: 'glass', vol: 0.08 })], [GO, () => { sound.glide(60, 240, { dur: 0.8, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 400, to: 1800, dur: 0.6, vol: 0.16 }) }],
        ...beat(GO + 0.15, 1.28, 8, (i) => { sound.tune(PSALM[i % 4], { bpm: 190, voice: 'organ', vol: 0.07 }); sound.tune(['53:1 57:1 60:1 57:1', '53:1 57:1 60:1 57:1', '57:1 60:1 53:1 60:1', '58:1 60:1 52:1 48:1'][i % 4], { bpm: 190, voice: 'wood', vol: 0.09 }) }), ...beat(GO + 0.2, 0.6, 17, () => sound.hiss({ from: 260, to: 180, dur: 0.6, vol: 0.12 })), ...thud,
        [DONE - 0.55, () => sound.hiss({ from: 2600, to: 500, dur: 0.6, vol: 0.2 })], [DONE, () => { sparks.burst(s1.clone().add(V(0.3, 0.15, 0)), { n: 40, colors: ['#ffffff', '#dfeaf6'], up: 1.5, speed: 1.7 }); sound.note(29, { voice: 'organ', dur: 0.7, vol: 0.2 }) }],
        [TOWER - 0.35, () => sound.tune('76:.5 72:1', { bpm: 150, voice: 'bell', vol: 0.09 })], ...beat(TOWER, 0.17, 13, (i) => sound.note(i % 2 ? 67 : 72, { voice: 'wood', dur: 0.08, vol: 0.1 })), [HOME, () => { perform(); sound.note(36, { voice: 'wood', dur: 0.2, vol: 0.25 }) }], ...beat(HOME + 0.15, 0.62, 4, (i) => sound.note(i % 2 ? 65 : 72, { voice: 'bell', dur: 1.5, vol: 0.15 })), chord(sound, HOME + 0.15, [41, 53, 57, 60, 65], { dur: 2.6 }),
      ],
      shots: [
        { at: 0, turn: YAW - 4, pitch: 19, near: 0.075, target: b.at(-7, 0.62, 0.3).toArray() }, { at: GO - 0.2, turn: YAW + 6, pitch: 20, near: 0.075, target: b.at(-6.85, 0.62, 0.3).toArray() },
        ...follow((t) => spot(Math.max(-IN, far(t))), GO + 0.7, 6, (t) => ({ turn: YAW, pitch: lerp(27, 38, part(t, 4, 6)), near: lerp(0.14, 0.24, part(t, 3.4, 6)), off: [0, 0.1, 0] })), { at: 8.6, turn: YAW + 2, pitch: 46, near: 0.4, target: mid }, { at: DONE - 0.9, turn: YAW, pitch: 48, near: 0.42, target: mid },
        { at: DONE + 0.6, turn: YAW + 8, pitch: 22, near: 0.12, target: b.at(7.05, 0.3, 0.22).toArray() }, { at: TOWER + 0.5, turn: YAW + 8, pitch: 23, near: 0.15, target: b.at(6.3, 0.35, 0.2).toArray() }, { at: HOME + 0.2, turn: YAW + 6, pitch: 22, near: 0.115, target: b.at(7.0, 0.35, 0.22).toArray() }, { at: HOME + 1.5, turn: YAW, pitch: 47, near: 0.42, target: mid }, { at: END, turn: YAW, pitch: 46, near: 0.44, target: mid },
      ],
      light: (t) => ({ night: 0.55 * ramp(t, DONE - 1.5, TOWER + 1) * (1 - ramp(t, END - 0.5, END)), sky: t < DONE ? ['#86aee0', '#ffd9c4'] : ['#24356f', '#c79ab8'], sun: t < DONE ? '#ffd9b8' : '#a9b8ff', much: 0.75 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        snow.spread(ramp(t, 0, 0.7))
        const d = far(t), up = part(t, 0.25, 1), moving = t > GO && t < DONE, turn = aim(d); rut.shown(d); tread.forEach((x, i) => bars.put(i, x.p, q.setFromAxisAngle(UP, x.turn), x.at < d ? 1 : 0)); bars.send()
        spot(d, rig.position); rig.position.y += 0.01 + (moving ? 0.012 * Math.abs(Math.sin(t * 21)) : 0); rig.rotation.set(moving ? 0.05 * Math.sin(t * 9) : 0, d > line.long ? turnTo(turn, b.rad, ramp(d, line.long + 0.35, line.long + OUT)) : d < 0 ? turnTo(b.rad, aim(0.1), ramp(d, -0.5, 0)) : turn, moving ? 0.03 * Math.sin(t * 13) : 0.1 * -hop(t, DONE - 0.15, DONE + 0.3), 'YXZ')
        church.position.y = 0.02 + 0.13 * up; wheels.roll(d * S / SC); pads[1].visible = t > 1
        // The box goes from his hands to the platform, and into hers.
        const drop = ramp(t, 1.75, 2.05), sees = part(t, 2.05, 2.4), run = t > GO + 0.25
        if (!run) { man.position.copy(b.at(-6.62, 0.98)); man.rotation.y = lerp(b.rad - 2.4, b.rad + 0.7, ramp(t, 1.6, 2)) } else { const x = after(t), k = ramp(t, GO + 0.25, GO + 0.9); spot(Math.max(-IN, x), p); const end = b.at(6.62, 0.62), z = ramp(t, DONE - 0.1, DONE + 0.6); man.position.lerpVectors(b.at(-6.62, 0.98), p, k).lerp(end, z); man.position.y += 0.07 * Math.abs(Math.sin(t * 15)) * (1 - ramp(t, DONE + 0.3, DONE + 0.7)); man.rotation.y = z > 0.9 ? lerp(b.rad + 0.7, b.rad - 1, ramp(t, TOWER + 0.4, TOWER + 0.8)) : aim(x) + Math.PI / 2 }
        const pant = hold(t, DONE + 0.7, DONE + 0.9, TOWER + 0.2, TOWER + 0.5), wild = run && t < DONE + 0.5; m0.rotation.x = 0.55 * pant + 0.05 * pant * Math.sin(t * 11); arms.forEach((a, i) => { a.rotation.x = wild ? -2.7 + 0.5 * Math.sin(t * 19 + i * 2) : pant > 0.1 ? -0.7 : t < 1.75 ? -1.25 : i && t > 1.95 && !run ? -1.7 : t > HOME ? -2.5 * hold(t, HOME + 0.1, HOME + 0.4, END, END + 1) + 0.3 * Math.sin(t * 12 + i) : -0.2 })
        rig.updateMatrix(); const seat = V(0.6, 0.15, 0.02).applyMatrix4(rig.matrix), lap = V(0.66, 0.26, 0).applyMatrix4(rig.matrix), rest = V(0.6, 0.14, 0.1).applyMatrix4(rig.matrix), ride = t < DONE + 0.7
        if (t < 2.35) { const wait = b.at(-6.24, 0.45); girl.position.lerpVectors(wait, seat, sees); girl.position.y += 0.16 * hop(sees, 0, 1); girl.rotation.y = lerp(b.rad - 1.3, rig.rotation.y + Math.PI / 2, sees) } else if (ride) { girl.position.copy(seat); girl.rotation.y = rig.rotation.y + Math.PI / 2 } else { const k = part(t, DONE + 0.7, DONE + 1.1), to = b.at(7.2, 0.62); girl.position.lerpVectors(seat, to, k); girl.position.y += 0.15 * hop(k, 0, 1) + 0.07 * Math.abs(Math.sin(t * 8)) * hold(t, HOME, HOME + 0.2, END, END + 1); girl.rotation.y = lerp(rig.rotation.y + Math.PI / 2, b.rad + 0.1, k) }
        grip.forEach((a, i) => { a.rotation.x = t < 2.3 ? -0.3 : ride ? (i && moving ? -2.8 + 0.3 * Math.sin(t * 16) : -1.35) : -2.6 * hold(t, HOME, HOME + 0.3, END, END + 1) - 0.4 })
        const hands = V(0, 0.21, 0.19).applyAxisAngle(UP, man.rotation.y).add(man.position); box.position.copy(hands).lerp(rest, drop); if (t >= 2.3) box.position.lerpVectors(rest, lap, part(t, 2.3, 2.45)); box.rotation.y = t < 1.75 ? man.rotation.y : rig.rotation.y + Math.PI / 2; box.scale.setScalar(0.66); stick.rotation.x = t < 1.7 ? 0.35 * ramp(t, 0.9, 1.1) : 0.75 * hold(t, GO - 0.15, GO, DONE - 0.7, DONE - 0.5) - 0.5 * hold(t, DONE - 0.6, DONE - 0.5, DONE, DONE + 0.1)
        // The coffee does not survive it.
        const fly = part(t, GO + 0.2, GO + 0.75), given = V(0.12, 0.3, 0.17).applyAxisAngle(UP, man.rotation.y).add(b.at(-6.62, 0.98)); cup.visible = t < GO + 0.8; cup.position.copy(host.at).add(V(0.02, 0.2, 0.12)).lerp(given, ramp(t, 2.0, 2.3)).add(V(-0.3 * fly, 0.35 * hop(fly, 0, 1) - 0.25 * fly, 0.2 * fly)); cup.rotation.z = fly * 5
        wives.forEach(({ d, a, at, left }, i) => { const joy = left ? hold(t, GO, GO + 0.2, 5, 6) : hold(t, DONE - 0.6, DONE, DONE + 0.6, DONE + 1) + hold(t, HOME, HOME + 0.3, END, END + 1), see = left ? rig : t > TOWER + 0.2 ? tower : rig; d.position.y = at.y + 0.09 * Math.abs(Math.sin(t * 9 + i)) * joy; d.rotation.y = Math.atan2(see.position.x - at.x, see.position.z - at.z); a.rotation.x = i === 3 && t < 2.2 ? -1.3 : -0.2 - 2.5 * joy + 0.3 * joy * Math.sin(t * 13 + i) })
        // Wait for me.
        const k = pace(t, TOWER, HOME, 0.15); b.at(lerp(-7.95, 6.82, k), lerp(0.62, 1.3, ramp(k, 0, 0.1)) - 1.22 * ramp(k, 0.9, 1), 0, tower.position); const go = t > TOWER && t < HOME
        tower.position.y = snowy(tower.position.x, tower.position.z) + 0.01 + (go ? 0.05 * Math.abs(Math.sin(t * 18)) : 0); tower.rotation.set(go ? 0.06 * Math.sin(t * 18) : 0, b.rad, go ? 0.09 * Math.sin(t * 9) : -0.14 * hop(t, HOME, HOME + 0.3)); tower.scale.setScalar(0.62); bell.rotation.x = 0.8 * Math.sin(t * 10.1) * Math.max(hold(t, HOME, HOME + 0.2, END - 0.3, END), hold(t, TOWER - 0.5, TOWER - 0.3, TOWER, TOWER + 0.4))
      },
    }
  },
})
