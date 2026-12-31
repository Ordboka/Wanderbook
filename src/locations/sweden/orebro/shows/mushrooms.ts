import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, band, beat, chord, crowd, mould, pace, pen } from '@/engine/stagecraft'
import { mushroom, rainbow, toadstool } from '../models'
import { ground } from '../ground'
import { along, bedOf, blocks, floor, folk, from, makeRoom, nameOn, quiet, reach, trail } from '../stage'

export const title = 'Mushrooms like water'

export default defineFinale({
  text: 'There is a café on top of Svampen, and there are toilets. Both stood right above the town’s drinking water, and the Swedish water industry was never sure that it liked the idea. Örebro has built another reservoir since. The Mushroom stays, for the view.',
  source: 'https://www.svt.se/nyheter/lokalt/orebro/nya-vattentornet',

  // An empty basket, and a mushroom full of water. He opens the tap, she aims the hose from the roof, and where it lands, over in the woods of Kilsbergen, they come up. Then he goes home past the biggest one of all, and takes out his knife.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage, land = ground(), s = land.spot('svampen')
    const TURN = 0.9, ON = 2.1, LAND = 3.5, DONE = 9.6, OFF = 9.9, PICK = 10.1, WALK = 12.1, KNIFE = 13.7, SINK = 14.5, CUP = 16.2, UP = 17.5, END = 19.4
    quiet(stage, -5.2, 1.6, -1.5, 2.4); away(root, target('svampen'))

    // ---------- the tower, which can go down as well as up ----------
    const lawn = kit.live(root, s.x, s.y, s.z); kit.disk(lawn, '#79bd4c', 0.98, 0.02, 0, -0.01, 0, 0.97, 32); kit.disk(lawn, '#c9bfae', 0.4, 0.02, 0, 0, 0, 0.39, 24)
    const tower = mushroom(kit, root, 2), YAW = 0.6, at = (r: number, a = 0) => [s.x + Math.sin(YAW + a) * r, s.z + Math.cos(YAW + a) * r] as const; tower.position.set(s.x, s.y, s.z); tower.rotation.y = YAW // from the south-east: the castle is in the way in the south
    const valve = kit.live(root, at(0.29, 0.35)[0], s.y + 0.3, at(0.29, 0.35)[1]), hand = kit.live(valve, 0, 0, 0.05); kit.rod(valve, '#6f747c', [0, 0, -0.1], [0, 0, 0.05], 0.02); kit.ring(hand, '#d0302a', 0.1, 0.018, 0, 0, 0); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; kit.rod(hand, '#d0302a', [0, 0, 0], [Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0], 0.012) }
    const cook = folk(kit, tower, '#f4f1e8', { hair: '#c98a3c', skirt: '#3f6fa8' }, 0.62); cook.position.set(0.16, 1.725, 0.6)
    const nozzle = kit.live(cook, 0, 0.27, 0.12); kit.rod(nozzle, '#c8372d', [0, 0, -0.12], [0, 0.02, 0.1], 0.026); kit.disk(nozzle, '#e2b04a', 0.036, 0.08, 0, 0.012, 0.1, 0.022, 10).rotation.x = Math.PI / 2; kit.tube(tower, '#c8372d', [[0.16, 1.88, 0.57], [0.22, 1.8, 0.45], [0.36, 1.75, 0.36], [0.2, 1.8, 0.3], [0.06, 1.86, 0.3]], 0.02)
    const guest = folk(kit, tower, '#d8402f', { hair: '#3a2a22' }, 0.56); guest.position.set(-0.28, 1.725, 0.58)

    // ---------- he who has not found one all day ----------
    const man = folk(kit, root, '#4f7a4a', { trousers: '#6b4d3a', hat: '#7a5a34', hair: '#e8e4da' }, 0.72), basket = kit.live(man, 0.2, 0.0, 0.06); kit.disk(basket, '#c49a5c', 0.09, 0.1, 0, 0, 0, 0.12, 12); kit.disk(basket, '#6b4c30', 0.105, 0.006, 0, 0.097, 0, 0.105, 12); const arch = kit.ring(basket, '#a87c44', 0.11, 0.011, 0, 0.1, 0); arch.scale.y = 1.35
    const full = kit.live(basket); for (const [i, c] of ['#d0402e', '#f2a81e', '#8a5530', '#f2a81e', '#d0402e'].entries()) { const q = toadstool(kit, full, 0.055 * Math.cos(i * 1.26), 0.055 * Math.sin(i * 1.26), 0.13, c); q.position.y = 0.07 }
    const knife = kit.live(man.arms[0], 0.02, -0.19, 0); kit.box(knife, '#6b4230', 0.018, 0.06, 0.018, 0, -0.04, 0); kit.box(knife, '#e4e9ec', 0.008, 0.1, 0.024, 0, -0.14, 0)
    valve.rotation.y = YAW; knife.scale.setScalar(1.7); const cup = kit.live(root); kit.disk(cup, '#ffffff', 0.024, 0.04, 0, 0, 0, 0.032, 12); kit.disk(cup, '#5a3a24', 0.027, 0.004, 0, 0.037, 0, 0.027, 12); kit.disk(cup, '#ffffff', 0.05, 0.006, 0, -0.005, 0, 0.05, 14)

    // ---------- the name: moss where the water lands, and then what grows in it ----------
    const name = nameOn(stage, { at: [-2.2, 0.35], wide: 5.3 }), line = pen(name.strokes, 0.02), moss = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#4f7f35', roughness: 1 }), { half: 0.105, z: 0.02, put: name.put })
    const cap = (g: T.Group, c: string) => { toadstool(kit, g, 0, 0, 1, c) }, kinds = ['#dc3524', '#ffae14', '#f6ead2'].map((c) => mould((g) => cap(g, c)))
    const all = along(name.strokes, line.starts, 0.098).map((d, i) => ({ p: name.put(d.x + 0.02 * (dice(i, 1) - 0.5), d.y + 0.02 * (dice(i, 2) - 0.5)), at: d.at, kind: d.letter % 3, big: 0.19 + 0.06 * dice(i, 3), i })), beds = kinds.map((g, k) => crowd(root, g, all.filter((m) => m.kind === k).length)); beds.forEach((b) => (b.mesh.castShadow = true))
    const PICKED = [0.12, 0.38, 0.64].map((l) => name.put(l - name.wide / 2, -0.5)).map((q) => all.reduce((a, m, i) => (m.p.distanceTo(q) < all[a].p.distanceTo(q) ? i : a), 0)), FEET = name.put(0, -0.5).z + 0.36

    // ---------- the jet ----------
    const N = 170, FLY = LAND - ON - 0.2, jet = crowd(root, new T.SphereGeometry(1, 7, 5), N, new T.MeshStandardMaterial({ color: '#d5f1ff', roughness: 0.2, emissive: '#4aa3d0', emissiveIntensity: 0.25 })), splash = crowd(root, new T.SphereGeometry(1, 6, 4), 60, new T.MeshBasicMaterial({ color: '#ffffff' }))
    const mouth = V(at(0.76, 0.2)[0], s.y + 1.725 + 0.24, at(0.76, 0.2)[1]), far = (t: number) => pace(t, LAND, DONE, 0.05) * line.long, p = V(), a = V(), b = V(), q = new T.Quaternion(), e = new T.Euler()
    const aim = (t: number, out: T.Vector3) => { line.at(far(t), a); return name.put(a.x, a.y, 0.05, out) }
    const bow = rainbow(kit, root, 3.4, 0.55); bow.position.set(-1.7, 0.2, -2.2)
    const FROM = all[PICKED[2]].p.x - 0.05, path = trail([FROM, FEET], [-2.2, FEET + 0.12], [-0.4, FEET + 0.1], [1.3, 1.5], [at(0.98, -0.55)[0], at(0.98, -0.55)[1]])
    // The trees make room for what grows faster.
    const steps = reach([...path.points, ...Array.from({ length: 16 }, (_, i): [number, number] => [FROM - i * 0.12, FEET])]), room = makeRoom(stage, 'mushrooms', { bed: bedOf(name.near, 0.12, 0.32), gone: (x, z) => (steps(x, z) < 0.2 || (Math.abs(x - FROM + 0.3) < 0.8 && z > FEET && z < FEET + 0.9) ? LAND : blocks(name.near, x, z, 0.24) ? LAND - 0.5 + 0.9 * (x + 5) : -1) })
    const WALTZ = [[53, 65, 69], [48, 64, 70], [53, 65, 72], [46, 65, 74]]
    return {
      seconds: END,
      cues: [
        ...[TURN, TURN + 0.4, TURN + 0.8].map((c, i): Cue => [c, () => sound.glide(420 + i * 60, 250, { dur: 0.32, type: 'triangle', vol: 0.09 })]), [ON - 0.35, () => sound.glide(50, 130, { dur: 0.6, type: 'sawtooth', vol: 0.09 })],
        [ON, () => sound.hiss({ from: 900, to: 2400, dur: 1.6, vol: 0.14 })], ...beat(LAND, 0.5, 13, (i) => { sound.hiss({ from: 2400, to: 1700, dur: 0.6, vol: 0.09 }); for (const [k, n] of WALTZ[Math.floor(i / 3) % 4].entries()) if (!k || i % 3) sound.note(k ? n : n - 12 * (i % 3 ? 1 : 0), { voice: 'wood', dur: 0.14, vol: 0.09 }) }),
        // Every one of them says pop.
        ...beat(LAND + 0.3, 0.125, 50, (i) => sound.glide(260 + 90 * [0, 2, 4, 5, 7, 9, 7, 4][i % 8], 520 + 130 * [0, 2, 4, 5, 7, 9, 7, 4][i % 8], { dur: 0.07, vol: 0.06 })),
        [OFF, () => sound.glide(900, 240, { dur: 0.5, vol: 0.06 })], ...PICKED.map((_, i): Cue => [PICK + 0.35 + i * 0.5, () => sound.glide(300, 700 + i * 150, { dur: 0.09, vol: 0.12 })]), ...beat(WALK, 0.26, 7, (i) => sound.note(i % 2 ? 60 : 65, { voice: 'wood', dur: 0.08, vol: 0.1 })),
        [KNIFE, () => { sound.glide(2200, 3600, { dur: 0.25, vol: 0.04 }); sound.note(91, { voice: 'glass', dur: 0.5, vol: 0.07 }) }], [KNIFE + 0.35, () => sound.tune('53:1 52:1', { bpm: 170, voice: 'brass', vol: 0.05 })], [SINK, () => { sound.glide(240, 60, { dur: 0.7, type: 'triangle', vol: 0.16 }); sound.hiss({ from: 500, to: 160, dur: 0.7, vol: 0.18 }); sparks.burst(V(s.x, s.y + 0.1, s.z + 0.4), { n: 26, colors: ['#c9bfae', '#8a6b4c', '#79bd4c'], up: 0.9, speed: 1 }) }], [SINK + 0.7, () => sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.24 })],
        [CUP, () => { sound.note(84, { voice: 'glass', dur: 0.4, vol: 0.09 }); sound.note(89, { voice: 'glass', dur: 0.5, vol: 0.07, delay: 0.1 }) }], [UP, () => { sound.glide(80, 260, { dur: 0.8, type: 'triangle', vol: 0.13 }); sound.tune('65:.5 69:.5 72:.5 77:2', { bpm: 230, voice: 'brass', vol: 0.09, delay: 0.25 }) }], chord(sound, UP + 0.7, [41, 53, 60, 65, 69], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: from(36), pitch: 14, near: 0.066, target: [at(0.5)[0], 0.6, at(0.5)[1]] }, { at: ON - 0.3, turn: from(34), pitch: 14, near: 0.066, target: [at(0.5)[0], 0.64, at(0.5)[1]] }, { at: ON + 0.6, turn: from(26), pitch: 18, near: 0.12, target: [s.x + 0.5, 1.8, s.z + 1.4] },
        { at: LAND + 0.8, turn: from(-4), pitch: 38, near: 0.29, target: [-0.8, 0.5, 0.5] }, { at: 7, turn: from(0), pitch: 48, near: 0.27, target: [-1.1, 0.4, 0.5] }, { at: PICK, turn: from(0), pitch: 48, near: 0.27, target: [-1.1, 0.4, 0.5] },
        { at: PICK + 0.9, turn: from(-6), pitch: 26, near: 0.12, target: [FROM + 0.3, 0.6, FEET - 0.2] }, { at: WALK, turn: from(-6), pitch: 26, near: 0.14, target: [FROM + 0.7, 0.6, FEET - 0.2] }, { at: KNIFE - 0.2, turn: from(48), pitch: 12, near: 0.085, target: [at(0.5)[0], 0.85, at(0.5)[1]] }, { at: SINK + 0.6, turn: from(50), pitch: 15, near: 0.07, target: [at(0.5)[0], 0.55, at(0.5)[1]] }, { at: UP, turn: from(48), pitch: 16, near: 0.07, target: [at(0.5)[0], 0.58, at(0.5)[1]] }, { at: END - 0.3, turn: from(2), pitch: 44, near: 0.3, target: [-0.7, 0.6, 0.5] }, { at: END, turn: from(2), pitch: 44, near: 0.3, target: [-0.7, 0.6, 0.5] },
      ],
      light: (t) => t < 7 ? { night: 0.12, sky: ['#6d7f95', '#c5ccd0'], sun: '#cfd8e2', much: 0.7 * hold(t, 0, 0.8, 5, 7) } : { night: 0, sky: ['#5fa4e0', '#fdf0c4'], sun: '#ffe2a0', much: 0.7 * hold(t, 7, 8.5, END - 1, END) },
      play(t) {
        room.clock.value = t; room.front.value = lerp(-6, 3, part(t, LAND - 0.6, DONE - 0.6))
        // The tower shivers when the water starts, and again when it sees the knife.
        const down = ramp(t, SINK, SINK + 0.7) * (1 - ramp(t, UP, UP + 1)), fear = hold(t, KNIFE + 0.3, KNIFE + 0.4, SINK, SINK + 0.1); tower.position.set(s.x + 0.012 * Math.sin(t * 55) * fear, s.y - 1.42 * down + 0.03 * boing(t, SINK + 0.7, 22, 6) + 0.03 * boing(t, UP + 1, 18, 5), s.z); tower.scale.set(1, 1 + 0.03 * boing(t, ON - 0.1, 26, 3), 1)
        hand.rotation.z = -TAU * 1.5 * (ramp(t, TURN, TURN + 0.35) + ramp(t, TURN + 0.4, TURN + 0.75) + ramp(t, TURN + 0.8, TURN + 1.15)) / 3; valve.visible = t < 11
        const spray = hold(t, ON - 0.1, ON + 0.1, OFF - 0.1, OFF + 0.1); aim(t + 0.6, b); cook.rotation.y = (Math.atan2(b.x - mouth.x, b.z - mouth.z) - YAW) * (1 - ramp(t, 11, 12)); cook.rotation.x = -0.12 * spray + 0.02 * Math.sin(t * 40) * spray; nozzle.rotation.x = -0.75 * (1 - ramp(t, 11, 12)); nozzle.visible = t < 11.5
        const give = hold(t, CUP - 0.5, CUP, UP - 0.1, UP + 0.2); cook.arms.forEach((o, i) => o.rotation.set(t < 11.5 ? -1.5 : i ? -0.2 : -0.2 - 1.3 * give, 0, t < 11.5 ? (i ? -0.35 : 0.35) : 0)); if (t > 11.5) { cook.position.set(lerp(0.16, -0.02, ramp(t, SINK + 0.8, CUP - 0.3)), 1.725, lerp(0.6, 0.64, ramp(t, SINK + 0.8, CUP - 0.3))); cook.rotation.y = -0.5 * ramp(t, SINK + 0.8, CUP - 0.3) } else cook.position.set(0.16, 1.725, 0.6)
        guest.arms.forEach((o, i) => o.rotation.set(-0.3 - 2.5 * Math.max(hold(t, ON, ON + 0.3, ON + 1.6, ON + 2), hold(t, KNIFE + 0.4, KNIFE + 0.6, SINK + 0.9, SINK + 1.3)), 0, (i ? 1 : -1) * 0.2)); guest.position.y = 1.725 + 0.05 * Math.abs(Math.sin(t * 9)) * hold(t, ON, ON + 0.2, ON + 1.5, ON + 1.8)

        man.visible = true
        // Him: at the tap, then among the letters, and home again.
        const home = part(t, WALK, KNIFE - 0.1), pick = t > 5 && t < WALK; let step = 0
        if (t < 5) { man.position.set(at(0.55, -0.05)[0], s.y + 0.02, at(0.55, -0.05)[1]); man.rotation.y = YAW + lerp(0.5, 2.7, ramp(t, 0.35, 0.75)) - 1.9 * ramp(t, ON + 0.3, ON + 0.8) }
        else if (pick) { const k = Math.min(2.99, Math.max(0, (t - PICK) / 0.5)), i = Math.floor(k), f = k - i, m = all[PICKED[i]].p, n = all[PICKED[Math.max(0, i - 1)]].p, u = ramp(f, 0, 0.35); man.position.set(lerp(n.x, m.x, u) - 0.05, 0, FEET); man.position.x -= 1.2 * (1 - part(t, 7.6, PICK)); man.position.y = floor(man.position.x, FEET); man.rotation.y = Math.PI - 0.1 - 1.5 * (1 - ramp(t, PICK - 0.3, PICK + 0.2)); step = t < PICK ? +(t > 7.6) : 1 - u; man.visible = t > 7.6 }
        else { path.at(ramp(home, 0, 1), man.position); man.position.y = floor(man.position.x, man.position.z); path.way(ramp(home, 0, 1), p); man.rotation.y = lerp(Math.atan2(p.x, p.z), YAW + 1.75, ramp(home, 0.9, 1)); step = home < 1 ? 1 : 0; if (Math.hypot(man.position.x - s.x, man.position.z - s.z) < 1) man.position.y = s.y + 0.015 }
        man.position.y += 0.035 * Math.abs(Math.sin(t * 13)) * step; const bend = pick && t > PICK ? hop(((t - PICK) % 0.5) / 0.5, 0.3, 1) : 0; man.rotation.x = 0.5 * bend; man.rotation.z = 0.05 * Math.sin(t * 13) * step
        const look = hold(t, KNIFE - 0.05, KNIFE + 0.15, SINK, SINK + 0.4); if (look) man.rotation.x = -0.22 * look
        const crank = hold(t, 0.6, 0.85, ON, ON + 0.3), take = hold(t, CUP - 0.2, CUP + 0.1, END, END + 1), cut = hold(t, KNIFE - 0.1, KNIFE + 0.1, SINK + 0.8, SINK + 1.2)
        man.arms[0].rotation.set(-1.5 * crank + 0.4 * Math.sin(t * 16) * crank - 1.3 * bend - 1.95 * cut - 1.5 * take - 2.6 * hold(t, ON + 0.5, ON + 0.8, 4, 4.5), 0, 0.15 * cut); man.arms[1].rotation.set(-1.5 * crank - 0.3 * Math.sin(t * 16) * crank, 0, 0)
        knife.visible = t > KNIFE - 0.15 && t < SINK + 1.1; basket.position.set(0.2, t < 5 ? 0 : 0.12, 0.06); basket.visible = true; full.visible = t > PICK; full.scale.setScalar(Math.max(0.01, 0.4 + 0.6 * part(t, PICK + 0.4, PICK + 1.6))); if (t > KNIFE) basket.position.y = 0.12 * (1 - ramp(t, KNIFE - 0.05, KNIFE + 0.2))
        cup.visible = give > 0.2; const c = ramp(t, CUP, CUP + 0.35); cook.updateMatrixWorld(true); man.updateMatrixWorld(true); p.set(-0.1, 0.33, 0.24).applyMatrix4(cook.matrixWorld); a.set(-0.1, 0.36, 0.22).applyMatrix4(man.matrixWorld); cup.position.lerpVectors(p, a, c)

        // The jet: every drop is aimed at where the pen will be when it lands.
        const wet = far(t); moss.shown(t > LAND ? wet : -1)
        for (let i = 0; i < N; i++) { const k = ((t - ON) / FLY + i / N) % 1, left = t - k * FLY; if (left < ON || left > OFF - FLY * 0.75 || t < ON) { jet.put(i, p.set(0, -9, 0), q, 0); continue } aim(left + FLY, b); p.lerpVectors(mouth, b, k); p.y = lerp(mouth.y, b.y, k) + 3.6 * 4 * k * (1 - k) * 0.62; const w = 0.02 + 0.16 * k; p.x += (dice(i, 1) - 0.5) * w; p.y += (dice(i, 2) - 0.5) * w; p.z += (dice(i, 3) - 0.5) * w; jet.put(i, p, q, 0.035 + 0.035 * dice(i, 4)) } jet.send()
        aim(t, b); for (let i = 0; i < 60; i++) { const k = (t * 2.4 + i / 60) % 1, g = dice(i, 5) * TAU, r = 0.35 * k * (0.4 + dice(i, 6)); splash.put(i, p.set(b.x + Math.cos(g) * r, b.y + 0.3 * hop(k, 0, 1) * (0.4 + dice(i, 7)), b.z + Math.sin(g) * r), q, t > LAND && t < DONE + 0.1 ? 0.02 : 0) } splash.send()
        bow.set(1.5 * hold(t, 5.5, 7.5, PICK, PICK + 0.8)); if (t > UP) bow.set(1.5 * ramp(t, UP + 0.4, END - 0.4))
        const used = [0, 0, 0]; for (const m of all) { const k = part(wet - m.at, 0.12, 0.75), n = PICKED.indexOf(m.i), gone = n >= 0 && t > PICK + 0.35 + n * 0.5; beds[m.kind].put(used[m.kind]++, m.p, q.setFromEuler(e.set(0.12 * Math.sin(m.i * 3), m.i, 0.12 * Math.cos(m.i * 5) + 0.25 * boing(wet - m.at, 0.4, 14, 5))), k > 0 && !gone && t > LAND ? m.big * pop(k) : 0) } beds.forEach((o) => o.send())
      },
    }
  },
})
