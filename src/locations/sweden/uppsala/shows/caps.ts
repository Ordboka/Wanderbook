import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, follow, mould, onLand, pen } from '@/engine/stagecraft'
import { doll, limb, rowboat } from '../../shared'
import { ground } from '../ground'
import { cap } from '../models'
import { NAME, along, people, quiet, stray } from '../stage'

export const title = 'Who took the rector’s cap?'
const R = 0.125

export default defineFinale({
  text: 'In 1845 the singing students of Uppsala were off to Copenhagen and needed something to know each other by. One of them had a cap made, threw it on the table and said: “That is what it must look like!” It had black stripes, until it rained.',
  source: 'https://sv.wikipedia.org/wiki/Studentm%C3%B6ssa',

  // On the bridge in Uppsala the rector raises a white cap, everybody throws theirs, and the wind takes the lot. They fly over the whole county like geese, past the lighthouse, and come down in the Baltic. One bar is missing. The rector has rowed out for his own cap, and the one who wears it now does not mean to give it back. He gets a herring for it.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), town = land.spot('rafts'), RAISE = 0.9, THROW = 2, LAND = 6.9, LANDED = 10.1, SEAL = 11.7, FISH = 14.1, HAT = 14.75, CHEER = 15.6, END = 19
    const sheet = onLand(stage, NAME, () => 0.035, { at: [6, -13.25], wide: 10.8 }), line = pen(sheet.strokes, 0.02), last = sheet.strokes.length - 1, bar = sheet.strokes[last]
    quiet(stage, (x, z) => z < -9.5 || Math.hypot(x + 0.5, z - 8) < 2.4)
    for (const o of stage.target('rafts').children) if (o.userData.live) away(root, o)

    // ---------- everybody, along the river and on the bridge ----------
    const bank = new T.CatmullRomCurve3([V(0.19, 0, -1.36), V(0.12, 0, -0.85), V(0.1, 0, -0.3), V(0.26, 0, 0.2), V(0.44, 0, 0.7), V(0.56, 0, 1.26)]), up = V(town.x, town.y, town.z), at = (u: number, off: number, y: number) => { const p = bank.getPointAt(u), d = bank.getTangentAt(u); return V(p.x - d.z * off, y, p.z + d.x * off).add(up) }
    const BRIDGE = at(0.945, 0, 0.462), across = (k: number, out = 0) => { const d = bank.getTangentAt(0.945); return BRIDGE.clone().add(V(-d.z * k + d.x * out, 0, d.x * k + d.z * out)) }
    const N = 58, crew = people(kit, root, N), kids = Array.from({ length: N }, (_, i) => i < 8 ? { p: across((i - 3.5) * 0.115 + (i > 3 ? 0.06 : -0.06), i % 2 ? -0.09 : -0.02), size: 0.42 } : { p: at(0.12 + 0.72 * (((i - 8) >> 2) / 12), (i % 2 ? 1 : -1) * (i % 4 > 1 ? 0.35 : 0.45), 0.035 + 0.035 + 0.15 * (1 - ramp(0.12 + 0.72 * (((i - 8) >> 2) / 12), 0.43, 0.51))), size: 0.4 })
    const rector = doll(kit, root, '#23262d', { hair: '#d8d4cc' }), arms = [-1, 1].map((s) => limb(kit, rector, '#23262d', s)), BIG = 0.8; { const c = kit.ring(rector, '#e2b04a', 0.075, 0.009, 0, 0.29, 0.055); c.rotation.x = -0.35; c.scale.z = 0.6 }
    const boat = rowboat(kit, root, '#c9503f', 0.62), oars = [-1, 1].map((s) => { const o = kit.live(boat, 0, 0.09, s * 0.1); kit.rod(o, '#b98a58', [0, 0, -s * 0.06], [0, -0.05, s * 0.3], 0.009); kit.box(o, '#f4efe3', 0.05, 0.012, 0.09, 0, -0.06, s * 0.32); return o })

    // ---------- the caps, and where the wind takes them ----------
    const homes = along(sheet.strokes.slice(0, -1), line.starts, 0.118).map((d) => ({ p: sheet.put(d.x, d.y), when: lerp(LAND, LANDED, d.at / line.starts[last]) })), fm = land.spot('forsmark'), or = land.spot('orskar')
    // Four that did not get all the way: on the chimneys of Forsmark, and on the lighthouse.
    const lost = [...[[-0.2, -0.1], [0.02, -0.1], [0.24, 0.06]].map(([x, z]) => V(fm.x + x + 0.06, fm.y + 0.36, fm.z + z - 0.06)), V(or.x, or.y + 0.54, or.z)].map((p, i) => ({ p, when: 5.7 + i * 0.3 }))
    const all = [...homes, ...lost], caps = crowd(root, mould((g) => cap(kit, g, R)), all.length + 3); caps.mesh.castShadow = true
    const way = new T.CatmullRomCurve3([V(-0.4, 0.8, 7.8), V(0.4, 1.7, 6.6), V(2.4, 2.1, 3.6), V(4.6, 2, 0.2), V(6.6, 1.9, -4), V(7.1, 1.9, -8), V(6.4, 1.7, -11.4)], false, 'centripetal'), fly = (t: number) => way.getPointAt(ramp(t, THROW + 0.1, LAND + 0.4) * 0.5 + part(t, THROW + 0.1, LAND + 0.4) * 0.5)

    // ---------- three seals ----------
    const seal = (big: number) => { const g = kit.live(root), head = kit.live(g, 0, 0.2, 0.02), GREY = '#7d858c'; kit.ball(g, GREY, 0.13, 0, 0.02, -0.02, 0.2, 0.12); kit.ball(g, '#b9bfc2', 0.1, 0, 0.02, 0.05, 0.16, 0.08); kit.ball(head, GREY, 0.105, 0, 0, 0, 0.095, 0.105); for (const s of [-1, 1]) { kit.ball(head, '#a4abb0', 0.042, s * 0.032, -0.025, 0.085, 0.034, 0.036); kit.ball(head, '#16141c', 0.021, s * 0.048, 0.022, 0.082); kit.ball(head, '#ffffff', 0.006, s * 0.044, 0.03, 0.101); for (const k of [-0.5, 0, 0.5]) kit.rod(head, '#eef0f0', [s * 0.05, -0.02, 0.1], [s * 0.13, -0.02 + k * 0.05, 0.1], 0.003) } kit.ball(head, '#2a2a30', 0.018, 0, -0.005, 0.118, 0.013); const flap = [-1, 1].map((s) => { const f = kit.live(g, s * 0.11, 0.06, 0.06); kit.ball(f, '#6d757c', 0.045, s * 0.04, 0, 0.02, 0.018, 0.03); return f }); g.scale.setScalar(big); return { g, head, flap, big } }
    const seals = [seal(1.3), seal(0.85), seal(0.85)], SPOTS = [0.5, 0.06, 0.94].map((k) => sheet.put(bar.at(k).x, bar.at(k).y)), POPS = [SEAL, SEAL + 0.75, SEAL + 1.05]
    const herring = kit.live(root); kit.ball(herring, '#9fb8cc', 0.12, 0, 0, 0, 0.034, 0.028); kit.ball(herring, '#e8f1f4', 0.1, 0.005, -0.008, 0, 0.026, 0.025); kit.cone(herring, '#7f9cb5', 0.04, 0.06, -0.145, 0, 0, 4).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) kit.ball(herring, '#16141c', 0.007, 0.088, 0.006, s * 0.02)

    const A = sheet.put(bar.at(0.5).x, -0.5), row = new T.CatmullRomCurve3([V(6.9, 0.02, -7.9), V(7, 0.02, -9.8), V(7.6, 0.02, -11.2), V(9.2, 0.02, -11.9), V(A.x + 0.3, 0.02, A.z + 0.5), V(A.x + 0.86, 0.02, A.z + 0.02)], false, 'centripetal'), ROW = 7.6, THERE = SEAL - 0.1
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), w = V(), hand = V(), ALL: [number, number, number] = [5.6, 0, -9.6], SEE: [number, number, number] = [A.x - 1.05, 0.1, A.z + 1.15]
    const SONG: [string, number][] = [['67:.5 67:.5 72:1 72:.5 74:.5 76:1', 2.6], ['74:.5 76:.5 77:1 76:.5 74:.5 72:1', 4.35], ['76:.5 77:.5 79:1 81:.5 79:.5 77:1', 6.1], ['76:.5 74:.5 72:1 71:.5 74:.5 72:1', 7.85]]
    return {
      seconds: END,
      cues: [
        [RAISE, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 330, voice: 'brass', vol: 0.08 })], [THROW, () => { sound.hiss({ from: 500, to: 2400, dur: 1.2, vol: 0.16 }); sound.glide(300, 900, { dur: 0.7, vol: 0.05 }) }], chord(sound, THROW, [48, 60, 64, 67], { dur: 1.2, voice: 'brass', vol: 0.03 }), ...beat(THROW + 0.8, 0.9, 6, (i) => sound.hiss({ from: 380 + 80 * (i % 2), to: 900, dur: 1, vol: 0.07 })),
        // A marching song, made up for this.
        ...SONG.map(([s, a]): Cue => [a, () => sound.tune(s, { bpm: 172, voice: 'glass', vol: 0.07 })]), ...lost.map(({ when }, i): Cue => [when, () => sound.note(88 + i * 2, { voice: 'wood', dur: 0.08, vol: 0.1 })]),
        ...beat(LAND, (LANDED - LAND) / 25, 26, (i) => { sound.note([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88][i >> 1], { voice: 'wood', dur: 0.1, vol: 0.1 }); sound.hiss({ from: 1500, to: 600, dur: 0.07, vol: 0.05 }) }), ...beat(ROW + 0.3, 0.62, 7, () => { sound.glide(170, 230, { dur: 0.12, vol: 0.03, type: 'sawtooth' }); sound.hiss({ from: 700, to: 300, dur: 0.3, vol: 0.06, delay: 0.15 }) }),
        ...POPS.map((s, i): Cue => [s, () => { sound.glide(180 + i * 120, 620 + i * 160, { dur: 0.16, vol: 0.11 }); sound.hiss({ from: 1700, to: 500, dur: 0.3, vol: 0.1 }); sparks.burst(SPOTS[i].clone().setY(0.1), { n: 12, colors: ['#ffffff', '#bfe4f2'], up: 1, speed: 0.6, size: 0.035 }) }]), [SEAL + 1.25, () => sound.tune('72:.5 71:.5 69:1', { bpm: 200, voice: 'brass', vol: 0.06 })], ...[0, 0.2, 0.4].map((d): Cue => [FISH - 0.75 + d, () => sound.hiss({ from: 1900, to: 900, dur: 0.06, vol: 0.14 })]),
        [FISH, () => sound.glide(420, 900, { dur: 0.3, vol: 0.07 })], [HAT, () => { sound.hiss({ from: 900, to: 260, dur: 0.12, vol: 0.2 }); sound.note(45, { voice: 'wood', dur: 0.14, vol: 0.2 }) }], [CHEER, () => sound.tune('67:.5 72:.5 76:.5 79:1 81:.5 79:2.5', { bpm: 200, voice: 'brass', vol: 0.08 })], chord(sound, CHEER + 0.1, [48, 55, 60, 64, 67, 72], { dur: 2.7 }),
      ],
      shots: [
        { at: 0, turn: -8, pitch: 25, near: 0.09, target: [BRIDGE.x - 0.1, 0.75, BRIDGE.z - 0.3] }, { at: RAISE + 0.6, turn: -8, pitch: 25, near: 0.085, target: [BRIDGE.x - 0.1, 0.75, BRIDGE.z - 0.3] },
        ...follow(fly, THROW + 0.5, LAND - 0.7, (t) => ({ turn: lerp(-8, -6, part(t, 2, 4)), pitch: lerp(28, 38, part(t, 2, 4)), near: lerp(0.13, 0.3, ramp(t, THROW, 5)), off: [-0.2, -1.4, 0] })),
        { at: LAND + 1.1, turn: -7, pitch: 41, near: 0.41, target: ALL }, { at: LANDED + 0.4, turn: -7, pitch: 41, near: 0.41, target: ALL }, { at: SEAL - 0.1, turn: -7, pitch: 33, near: 0.142, target: SEE }, { at: CHEER + 0.3, turn: -7, pitch: 33, near: 0.138, target: SEE }, { at: CHEER + 1.7, turn: -7, pitch: 41, near: 0.41, target: ALL }, { at: END, turn: -7, pitch: 40, near: 0.42, target: ALL },
      ],
      light: (t) => ({ night: 0, sky: ['#6fa9e6', '#f3ead6'], sun: '#fff0cf', much: 0.9 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        const joy = (i: number) => 0.05 * Math.abs(Math.sin(t * 9 + i * 1.3)) * hold(t, THROW - 0.1, THROW, 4, 4.4)
        kids.forEach(({ p: s, size }, i) => crew.put(i, p.copy(s).setY(s.y + joy(i)), 0.1 + 0.5 * stray(i, 3), size, t > THROW - 0.15)); crew.send()

        // The rector: on the bridge, and a little later in a rowing boat.
        const sea = t > ROW - 0.4, k = ramp(t, ROW, THERE) * 0.4 + part(t, ROW, THERE) * 0.6, stroke = Math.sin((t - ROW) * 10.1), there = k >= 1, reach = hold(t, SEAL + 0.5, SEAL + 0.9, FISH - 0.1, FISH + 0.1), salute = hold(t, CHEER, CHEER + 0.3, END, END + 1)
        row.getPointAt(k, boat.position); row.getTangentAt(k, w); boat.visible = sea; boat.position.y = 0.02 + 0.012 * Math.sin(t * 2.6); boat.rotation.set(0.05 * Math.sin(t * 2.1) + 0.12 * hop(t, HAT, HAT + 0.5), Math.atan2(-w.z, w.x) , 0); oars.forEach((o, s) => { o.rotation.y = there ? 0 : (s ? 1 : -1) * 0.5 * stroke; o.rotation.x = there ? 0 : (s ? 1 : -1) * 0.16 * Math.cos((t - ROW) * 10.1) })
        const wave = hold(t, RAISE, RAISE + 0.25, 3.4, 3.8); if (sea) { rector.position.copy(boat.position); rector.position.y += 0.04 + 0.03 * salute * Math.abs(Math.sin(t * 8)); rector.rotation.set(there ? 0.25 * reach : 0.2 * stroke, there ? lerp(Math.atan2(SPOTS[0].x - boat.position.x, SPOTS[0].z - boat.position.z), -0.35, hold(t, HAT + 0.35, HAT + 0.6, END, END + 1)) : boat.rotation.y - Math.PI / 2, 0, 'YXZ') } else { rector.position.copy(across(0, 0.02)); rector.position.y += joy(3) * 0.7; rector.rotation.set(0, 0.1, 0) } rector.scale.setScalar(sea ? BIG * 0.9 : BIG * 0.72)
        arms.forEach((a, s) => { a.rotation.x = sea ? (there ? -0.3 - 1.4 * reach - 0.35 * reach * Math.sin(t * 13 + s) - 2.6 * salute * s - 2.3 * (1 - s) * hold(t, HAT + 0.15, HAT + 0.35, CHEER - 0.2, CHEER) : -1.2 + 0.35 * stroke) : s ? -3 * wave - 0.3 : -2.7 * hold(t, THROW, THROW + 0.2, 3.6, 4) - 0.3; a.rotation.z = 0 })
        hand.set(0.105, -0.21, 0).applyEuler(arms[1].rotation).add(p.set(0.085, 0.325, 0)).multiplyScalar(rector.scale.x).applyEuler(rector.rotation).add(rector.position)

        // Up, off over the county as a flock, and down.
        const flight = (i: number, start: T.Vector3, home: T.Vector3, when: number, size: number) => {
          const go = THROW + 0.12 * dice(i, 1), back = 0.75 * dice(i, 2), up2 = part(t, go, go + 0.7), down = part(t, when - 0.9, when)
          fly(t - back).add(w.set(0.85 * stray(i, 3) + 0.12 * Math.sin(t * 3 + i), 0.5 * stray(i, 4) + 0.1 * Math.sin(t * 4 + i * 2), 0.85 * stray(i, 5))); p.copy(start).lerp(fly(t - back).add(w), up2 ** 1.4).lerp(home, down * down * (3 - 2 * down)); p.y += 0.35 * hop(up2, 0, 1)
          const spin = ramp(t, go, go + 0.4) * (1 - ramp(down, 0.6, 1)), wet = t > when && home.y < 0.1; if (wet) p.y += 0.012 * Math.sin(t * 2.4 + home.x * 1.6) + 0.05 * hop(t, when, when + 0.3)
          caps.put(i, p, q.setFromEuler(e.set(0.5 * spin * Math.sin(t * 5 + i) + (wet ? 0.07 * Math.sin(t * 2 + i) : 0), 0.25 * stray(i, 6) + spin * t * 4, 0.45 * spin * Math.cos(t * 4 + i), 'YXZ')), size)
        }
        all.forEach(({ p: home, when }, i) => {
          const kid = kids[i % N], top = 0.485 * kid.size, h = w.copy(kid.p).setY(kid.p.y + top + joy(i)).clone(), small = 0.036 / R
          flight(i, h, home, when, i < N ? lerp(small, 1, ramp(t, THROW + 0.6, 5)) : ramp(t, THROW + 0.5, 5))
        })
        // His own, on somebody else's head. Two smaller ones have found something nice as well.
        seals.forEach(({ g, head, flap, big }, i) => {
          const up2 = pop(part(t, POPS[i], POPS[i] + 0.4)), clap = i ? 0 : hold(t, FISH - 0.85, FISH - 0.7, FISH - 0.2, FISH), tip = i ? 0.15 * Math.sin(t * 2.3 + i) : 0.3 * hold(t, SEAL + 0.9, SEAL + 1.2, FISH - 1, FISH - 0.8), throws = i ? 0 : hold(t, FISH - 0.2, FISH - 0.05, FISH + 0.05, FISH + 0.25)
          g.visible = t > POPS[i] - 0.02; g.position.copy(SPOTS[i]).setY(0.02 - 0.42 * big * (1 - up2) + 0.012 * Math.sin(t * 2.2 + i) + 0.05 * hold(t, CHEER, CHEER + 0.3, END, END + 1) * Math.abs(Math.sin(t * 8 + i))); g.rotation.y = lerp(0, 0.6, hold(t, SEAL + 0.5, SEAL + 0.8, CHEER, CHEER + 0.4)); head.rotation.set(-0.5 * throws, 0, tip); flap.forEach((f, s) => (f.rotation.y = (s ? -1 : 1) * 0.9 * clap * Math.abs(Math.sin(t * 15))))
          g.updateMatrix(); head.updateMatrix(); p.set(0, 0.068, -0.01).applyMatrix4(head.matrix).applyMatrix4(g.matrix); q.setFromEuler(e.set(head.rotation.x - 0.1, g.rotation.y, head.rotation.z, 'YXZ'))
          if (t > POPS[i] - 0.02) caps.put(all.length + i, p, q, i ? 0.92 : 1.2); else if (i) caps.put(all.length + i, p, q, 0)
          else if (t < THROW) caps.put(all.length, hand, q.setFromEuler(e.set(0, 0.1, 0.3 * wave * Math.sin(t * 15))), 0.55); else flight(all.length, hand.clone(), V(SPOTS[0].x + 0.1, -0.5, SPOTS[0].z), LANDED - 0.3, t > LANDED - 0.3 ? 0 : lerp(0.55, 1, ramp(t, THROW, 5)))
        }); caps.send()
        // Fair is fair.
        const f = part(t, FISH, HAT), crown = V(0, 0.55, 0).multiplyScalar(rector.scale.x).add(rector.position), lift = ramp(t, CHEER, CHEER + 0.3); herring.visible = t > FISH - 0.05; seals[0].head.getWorldPosition(w); w.x += 0.1; w.z += 0.08; herring.position.lerpVectors(w, crown, f).lerp(hand, lift); herring.position.y += 0.5 * hop(f, 0, 1); herring.rotation.set(0, lerp(0.4, 0.15, f), TAU * f + 0.25 * lift * Math.sin(t * 9)); herring.scale.setScalar(1.6)
      },
    }
  },
})
