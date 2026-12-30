import * as T from 'three'
import { hold, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { band, beat, chord, crowd, mould, pace, pen } from '@/engine/stagecraft'
import type { Kit } from '@/engine/kit'
import { show } from '../../shared'
import { V, filled, hush, letters, patch, person, site } from '../stage'

export const title = 'Once round the lake, by night'
const BLACK = '#23252d'
/** A racing bicycle that points along +x, .46 long, and its rider without legs. */
function bicycle(kit: Kit, g: T.Object3D, frame: string) {
  for (const x of [-0.15, 0.15]) { kit.ring(g, BLACK, 0.085, 0.009, x, 0.092, 0); kit.ring(g, '#aeb4ba', 0.012, 0.007, x, 0.092, 0); for (let i = 0; i < 4; i++) { const a = i * 0.785; kit.rod(g, '#aeb4ba', [x - Math.cos(a) * 0.08, 0.092 - Math.sin(a) * 0.08, 0], [x + Math.cos(a) * 0.08, 0.092 + Math.sin(a) * 0.08, 0], 0.0025) } }
  const rod = (a: [number, number], b: [number, number]) => kit.rod(g, frame, [...a, 0], [...b, 0], 0.01); rod([-0.15, 0.092], [-0.01, 0.092]); rod([-0.15, 0.092], [-0.055, 0.225]); rod([-0.01, 0.092], [-0.065, 0.25]); rod([-0.055, 0.215], [0.105, 0.225]); rod([-0.01, 0.092], [0.108, 0.205]); rod([0.15, 0.092], [0.1, 0.25]); kit.box(g, BLACK, 0.09, 0.016, 0.035, -0.07, 0.25, 0); kit.rod(g, BLACK, [0.115, 0.255, -0.06], [0.115, 0.255, 0.06], 0.009); kit.disk(g, BLACK, 0.028, 0.008, -0.01, 0.092, 0.012, 0.028, 12).rotation.x = Math.PI / 2
}
const HIP = V(-0.065, 0.285, 0)
function rider(kit: Kit, g: T.Object3D, shirt: string) {
  kit.rod(g, shirt, [-0.065, 0.3, 0], [0.055, 0.42, 0], 0.052); kit.ball(g, shirt, 0.054, 0.055, 0.415, 0); kit.ball(g, BLACK, 0.056, -0.066, 0.295, 0); kit.ball(g, '#f0c09a', 0.05, 0.11, 0.485, 0); kit.ball(g, '#ffffff', 0.057, 0.1, 0.505, 0, 0.042, 0.05); for (const s of [-1, 1]) { kit.rod(g, shirt, [0.05, 0.4, s * 0.05], [0.115, 0.265, s * 0.05], 0.017); kit.ball(g, '#f0c09a', 0.018, 0.117, 0.265, s * 0.05) }
}

export default defineFinale({
  text: 'Vätternrundan is a bicycle ride round the whole of Lake Vättern, 315 kilometres, from Motala to Motala. The first riders set off on Friday evening, a new group follows every two minutes, until about six in the morning. In 1966, 334 people got all the way round.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4tternrundan',

  // Four groups ride through the light night, and their rear lights stay behind like in a photograph. Then the sun comes up, and one of them cannot stop.
  show(stage) {
    const { kit, root, sound } = stage; hush(stage)
    const GO = 2.3, HOME = 11.3, LIFT = 13.2, CARRY = 14.2, AWAY = 16.1, END = 18.8, at = site(stage, { at: [0.2, -15.9], wide: 12.3, yaw: 180, level: filled }), put = (x: number, y: number, z: number) => at.put(x, y, z), K = 0.92
    const red = kit.lit('#ff4a2c'), haze = new T.MeshBasicMaterial({ color: '#ff5a34', transparent: true, opacity: 0.3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), lane = new T.MeshStandardMaterial({ color: '#2c2f3c', roughness: 1, side: T.DoubleSide }); (red as T.Material).side = T.DoubleSide
    const teams = [0, 1, 2, 3].map((i) => { const strokes = letters(at.strokes, i * 3, i * 3 + 2), line = pen(strokes, 0.02); return { i, line, road: band(root, strokes, line.starts, lane, { half: 0.105, z: 0.075, put }), glow: band(root, strokes, line.starts, haze, { half: 0.16, z: 0.082, put }), light: band(root, strokes, line.starts, red as T.Material, { half: 0.058, z: 0.09, put }) } })

    // A lawn for the feast. There is a lake below it otherwise.
    patch(root, at, new T.MeshStandardMaterial({ color: '#8fa86c', roughness: 1 }), 14.6, 3.7, 0.05)

    // ---------- twelve of them ----------
    const SHIRTS = ['#f2c230', '#2f7fd0', '#e8563c', '#3fae6a'], N = 12, packs = SHIRTS.map((c) => crowd(root, mould((g) => { bicycle(kit, g, '#f4f4f0'); rider(kit, g, c) }), 3)), legs = crowd(root, mould((g) => { kit.rod(g, BLACK, [0, 0, 0], [0.012, -0.1, 0], 0.026); kit.rod(g, '#f0c09a', [0.012, -0.1, 0], [-0.005, -0.185, 0], 0.017); kit.box(g, '#ffffff', 0.05, 0.018, 0.026, 0.008, -0.2, 0) }), N * 2)
    const beams = crowd(root, new T.CircleGeometry(0.85, 12, -0.27, 0.54).rotateX(-Math.PI / 2).translate(0.14, 0.022, 0), N, new T.MeshBasicMaterial({ color: '#fff2c4', transparent: true, opacity: 0.34, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })), lamps = crowd(root, mould((g) => { kit.ball(g, '#fff8dc', 0.018, 0.135, 0.265, 0); kit.ball(g, '#ff3a24', 0.02, -0.125, 0.245, 0) }), N, new T.MeshBasicMaterial({ vertexColors: true }))

    // ---------- the start: a lantern, a flag, and buns ----------
    const p0 = teams[0].line.at(0), first = at.put(p0.x, p0.y), post = person(kit, root, '#f2c230', { trousers: '#2f3a4a', hat: '#2f7fd0', hair: '#c9a25a' }, 0.62), flag = kit.live(post.arms[1], 0.02, -0.19, 0); kit.rod(flag, '#8a6a4c', [0, 0, 0], [0, -0.3, 0], 0.01); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) kit.box(flag, (i + j) % 2 ? '#ffffff' : BLACK, 0.05, 0.05, 0.008, 0.03 + i * 0.05, -0.3 + j * 0.05, 0)
    for (const u of [-6.95, 6.9]) { const o = kit.live(root); at.on(u, 0.75, 0, o.position); kit.rod(o, '#3a3f4c', [0, 0, 0], [0, 0.62, 0], 0.014); kit.ball(o, kit.lit('#ffe2a0'), 0.05, 0, 0.64, 0); kit.halo(o, '#ffc766', 1.3, 0, 0.64, 0, { always: true, strength: 0.5 }) }
    const fans = Array.from({ length: 16 }, (_, i) => { const d = person(kit, root, ['#e8563c', '#2f7fd0', '#f2ead8', '#3fae6a', '#8a5fa8', '#e2a93a'][i % 6], { hair: ['#e2c069', '#6d4630', '#23232b', '#d9d6cf'][i % 4], skin: i % 5 === 2 ? '#a8703f' : '#f0c09a', skirt: i % 3 === 1 ? '#4a5a7a' : undefined }, 0.5 + 0.05 * (i % 3)), u = -4.6 + i * 0.64; at.on(u, 1.02 + 0.12 * (i % 2), 0.05, d.g.position); return { ...d, u, y: d.g.position.y } }), bells = fans.filter((_, i) => i % 3 === 0).map((f) => { const c = kit.live(f.arms[1], 0.02, -0.24, 0); kit.lathe(c, '#d9b45a', [[0.045, -0.07], [0.032, 0], [0, 0.015]], 0, 0, 0, 10); return c })

    // ---------- the one who cannot stop ----------
    const bike = kit.live(root), hero = kit.live(root), torso = kit.group(hero), knees = [-1, 1].map((s) => { const l = kit.live(hero, HIP.x, HIP.y, s * 0.036); kit.rod(l, BLACK, [0, 0, 0], [0.012, -0.1, 0], 0.026); kit.rod(l, '#f0c09a', [0.012, -0.1, 0], [-0.005, -0.185, 0], 0.017); kit.box(l, '#ffffff', 0.05, 0.018, 0.026, 0.008, -0.21, 0); return l }); bicycle(kit, bike, '#f4f4f0'); rider(kit, torso, SHIRTS[3]); for (const s of [-1, 1]) { kit.ball(torso, '#241d2b', 0.007, 0.155, 0.492, s * 0.018) }
    const medal = kit.live(hero, 0.1, 0.38, 0); kit.disk(medal, '#f2c230', 0.034, 0.012, 0.03, -0.06, 0, 0.034, 14).rotation.z = Math.PI / 2; for (const s of [-1, 1]) kit.rod(medal, '#2f7fd0', [0.0, 0.04, s * 0.03], [0.032, -0.03, 0], 0.007)
    const helpers = ['#f2c230', '#f2c230'].map((c, i) => person(kit, root, c, { trousers: '#2f3a4a', hair: i ? '#6d4630' : '#e2c069', hat: i ? undefined : '#2f7fd0' }, 0.68))

    /** Where somebody is who has come `s` letters, also before the line and after it: they roll out to the front, off the letters. */
    const ride = (line: (typeof teams)[number]['line'], s: number, o: T.Vector3, i = 3) => { const c = Math.min(line.long, Math.max(0, s)), v = line.way(c, 0.12), over = s - c; line.at(c, o); o.x += (v.x - (over > 0 ? [1, 0, 1.9, 0][i] : 0)) * over; o.y = lerp(o.y + v.y * Math.min(over, 0.3), -0.76, ramp(over, 0, 0.9)); return o }
    const p = V(), w = V(), e = new T.Euler(), q = new T.Quaternion(), a = V(), mid = at.on(0, -0.05).toArray(), FINISH = V(at.wide / 2 - 0.35, -0.92), done = at.put(FINISH.x, FINISH.y), spin = (d: number) => d * 7.2, tail = teams[3].line, OUT = 1.7, z0 = ride(tail, tail.long + OUT, V())
    const RIDE = '62:.5 69:.5 66:.5 69:.5 62:.5 69:.5 66:.5 69:.5 64:.5 71:.5 67:.5 71:.5 64:.5 71:.5 67:.5 71:.5 66:.5 73:.5 69:.5 73:.5 66:.5 74:.5 69:.5 74:.5 67:.5 74:.5 71:.5 74:.5 69:.5 76:.5 73:.5 76:.5 74:1'
    return {
      seconds: END,
      cues: [
        ...beat(0.5, 0.6, 3, () => sound.note(69, { voice: 'bell', dur: 0.2, vol: 0.1 })), [GO, () => { sound.note(81, { voice: 'bell', dur: 0.8, vol: 0.14 }); sound.tune(RIDE, { bpm: 113, voice: 'glass', vol: 0.06 }) }], ...beat(GO + 0.3, 0.09, 96, (i) => sound.note(98 + (i % 3), { voice: 'wood', dur: 0.015, vol: 0.022 })), ...beat(GO, 1.06, 8, (i) => [[38, 50], [38, 50], [40, 52], [40, 52], [42, 54], [42, 54], [43, 55], [45, 57]][i].forEach((n) => sound.note(n, { voice: 'organ', dur: 1, vol: 0.04 }))),
        ...beat(HOME - 1.3, 0.11, 22, (i) => sound.note(i % 2 ? 79 : 83, { voice: 'bell', dur: 0.09, vol: 0.055 })), [HOME, () => sound.tune('74:.5 78:.5 81:1.5', { bpm: 200, voice: 'brass', vol: 0.07 })],
        [LIFT, () => sound.glide(260, 520, { dur: 0.5, vol: 0.08, type: 'triangle' })], ...beat(LIFT + 0.3, 0.2, 15, (i) => sound.note([74, 78, 81, 78][i % 4], { voice: 'wood', dur: 0.05, vol: 0.12 })), [CARRY + 0.15, () => { sound.note(50, { voice: 'wood', dur: 0.1, vol: 0.2 }); sound.note(93, { voice: 'bell', dur: 0.5, vol: 0.08 }) }], [AWAY + 0.4, () => sound.tune('69:.5 74:.5 78:.5 81:2', { bpm: 200, voice: 'brass', vol: 0.08 })], chord(sound, AWAY + 1.15, [50, 57, 62, 66, 69], { dur: 1.5 }),
      ],
      shots: [
        { at: 0, turn: at.turn - 26, pitch: 14, near: 0.05, target: first.clone().setY(first.y + 0.26).toArray() }, { at: GO - 0.1, turn: at.turn - 18, pitch: 17, near: 0.055, target: first.clone().setY(first.y + 0.26).toArray() }, { at: 3.8, turn: at.turn - 6, pitch: 28, near: 0.15, target: at.on(-4.9, 0, 0.1).toArray() }, { at: 6.6, turn: at.turn, pitch: 46, near: 0.39, target: mid }, { at: HOME + 0.2, turn: at.turn, pitch: 52, near: 0.39, target: mid },
        { at: LIFT - 0.2, turn: at.turn + 6, pitch: 18, near: 0.05, target: done.clone().setY(done.y + 0.32).toArray() }, { at: CARRY + 0.6, turn: at.turn + 2, pitch: 18, near: 0.052, target: done.clone().setY(done.y + 0.34).toArray() }, { at: AWAY, turn: at.turn - 2, pitch: 22, near: 0.075, target: at.on(3.9, 1.2, 0.3).toArray() }, { at: AWAY + 1.4, turn: at.turn, pitch: 48, near: 0.38, target: mid }, { at: END, turn: at.turn, pitch: 48, near: 0.39, target: mid },
      ],
      light: (t) => { const dawn = ramp(t, HOME - 1, CARRY); haze.opacity = 0.3 * (1 - 0.8 * dawn); return { night: lerp(0.86, 0.12, dawn) * hold(t, 0, 0.4, END - 0.5, END), sky: dawn > 0.5 ? ['#6f86c8', '#ffc08a'] : ['#1c2a5c', '#6f6fa8'], sun: '#ffb884', much: 0.9 * hold(t, 0, 0.4, END - 0.8, END) } },
      play(t) {
        teams.forEach(({ i, line, road, glow, light }) => {
          const go = GO + 0.22 * i, run = pace(t, go, HOME - 0.2 * ((i * 3) % 4), 0.06), far = line.long + OUT; const d = run * far; for (const b of [road, glow, light]) b.shown(run > 0.004 ? Math.min(line.long, d - 0.16) : -1)
          for (let k = 0; k < 3; k++) {
            // In a row behind each other, and at the end they roll out of the letter and stop.
            const n = i * 3 + k, s = d - k * 0.42; ride(line, s - 0.08, w, i); ride(line, s + 0.02, p, i); w.subVectors(p, w).normalize(); const gone = i === 3 && k === 0 && t > HOME - 0.5 ? 0 : 1, lie = run >= 1 ? 1 : 0
            at.put(p.x, p.y, 0.085, a); const lean = 0.1 * Math.sin(t * 5 + n) * (1 - lie); packs[i].put(k, a, q.setFromEuler(e.set(lean, at.along(w.x, w.y), 0, 'YXZ')), K * gone); lamps.put(n, a, q, K * gone); beams.put(n, a, q, K * gone * (1 - ramp(t, HOME - 0.6, HOME + 0.8))); const turn = spin(s)
            for (const [j, side] of [[0, -1], [1, 1]] as const) { const h = V(HIP.x, HIP.y, side * 0.036).multiplyScalar(K).applyQuaternion(q).add(a), r = new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0.38 + 0.5 * Math.sin(turn + j * Math.PI))); legs.put(n * 2 + j, h, r.premultiply(q), K * gone) }
          }
          packs[i].send()
        }); legs.send(); lamps.send(); beams.send()
        // Off they go, every two minutes.
        at.put(p0.x + 0.05, p0.y + 0.48, 0.05, post.g.position); post.g.rotation.y = at.rad + 0.9; post.arms[1].rotation.x = lerp(-2.9, -1.0, ramp(t, GO - 0.15, GO + 0.1)) + 0.05 * Math.sin(t * 6); flag.rotation.y = 0.3 * Math.sin(t * 5); post.g.visible = t < 13
        const joy = 0.25 + 0.75 * hold(t, HOME - 1.4, HOME - 1, HOME + 1, HOME + 1.6) + 0.6 * hold(t, AWAY - 0.4, AWAY, END - 0.4, END); fans.forEach(({ g, arms, u, y }, i) => { const v = lerp(-5, 5, part(t, GO, HOME)); g.position.y = y + 0.06 * joy * Math.abs(Math.sin(t * 8 + i * 1.3)); g.rotation.y = at.rad + Math.PI + 0.5 * Math.sign(u - v) * Math.min(1, Math.abs(u - v)) * -1; arms.forEach((o, k) => (o.rotation.x = -0.4 - 1.9 * Math.min(1, joy) * (0.6 + 0.4 * Math.sin(t * 13 + i + k * 2)))); g.visible = u < 4.2 || t < HOME }); bells.forEach((b, i) => (b.rotation.z = 0.6 * Math.sin(t * 26 + i)))
        // Two friends take hold. The bicycle stays. The legs do not know yet.
        const roll = ramp(t, HOME - 0.55, LIFT - 0.7), up = ramp(t, LIFT, LIFT + 0.6), off = ramp(t, CARRY + 0.3, AWAY + 1.2), seen = t > HOME - 0.5; const x = lerp(z0.x, FINISH.x, roll), y = lerp(z0.y, FINISH.y, Math.sin((roll * Math.PI) / 2)), dir = at.along(1, -0.35 * (1 - roll)) + Math.PI * 1.0 * ramp(t, HOME - 0.5, LIFT - 0.8)
        at.put(x, y, 0.05, a); bike.position.copy(a); bike.visible = hero.visible = seen; bike.scale.setScalar(K * 1.12); hero.scale.setScalar(K * 1.12); bike.rotation.set(1.35 * ramp(t, CARRY - 0.1, CARRY + 0.15) + 0.06 * boingy(t, CARRY + 0.15), dir, 0, 'YXZ'); hero.position.copy(a); at.on(lerp(x * at.size, 1.9, off), lerp(-y * at.size, 1.5, ramp(off, 0, 0.35)), 0.05, w); hero.position.set(w.x, lerp(a.y, w.y, off) + 0.15 * up + 0.02 * Math.abs(Math.sin(t * 9)) * hold(t, CARRY, CARRY + 0.3, END, END + 1), w.z); hero.rotation.set(0, dir, 0.32 * up)
        knees.forEach((l, i) => { const v = t < LIFT - 0.7 ? spin(roll * 2.4 + 3) : (t - LIFT) * 11; l.rotation.z = 0.38 + 0.5 * Math.sin(v + i * Math.PI) * (t > LIFT - 0.7 && t < LIFT ? 0.25 : 1) })
        show(medal, pop(part(t, CARRY - 0.55, CARRY - 0.25)))
        helpers.forEach(({ g, arms }, i) => { const s = i ? 1 : -1, near = ramp(t, HOME + 0.2, LIFT - 0.2); at.on(lerp(x * at.size, 1.9, off) + s * lerp(1.1, 0.27, near), lerp(-y * at.size, 1.5, ramp(off, 0, 0.35)) - 0.06, 0.05, g.position); g.position.y += 0.03 * Math.abs(Math.sin(t * 9 + i)) * (hold(t, HOME + 0.2, HOME + 0.4, LIFT - 0.3, LIFT - 0.2) + hold(t, CARRY + 0.3, CARRY + 0.4, END, END + 1)); g.rotation.y = lerp(at.face(-s, 0), at.face(-1, 0), ramp(off, 0, 0.12)); arms.forEach((o, k) => (o.rotation.x = -0.4 - 1.5 * near + 0.1 * k)); g.visible = t > HOME - 0.5 })
      },
    }
  },
})
const boingy = (t: number, a: number) => (t < a ? 0 : Math.exp((a - t) * 6) * Math.sin((t - a) * 26))
