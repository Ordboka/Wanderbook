import * as T from 'three'
import { dice, hold, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, pace, steer } from '@/engine/stagecraft'
import { BARS, bedOf, blocks, floor, folk, from, makeRoom, nameOn, quiet, reach, squeak, trail } from '../stage'

export const title = 'The rods go for a walk'
const GAP = 0.27, TALL = 0.31

export default defineFinale({
  text: 'The longest rows of rods carried the force of a water wheel as far as four kilometres. A quarter of it, or even half, was lost in the joints on the way. So it took extra people to walk along the row, look after every joint and mend what was worn.',
  source: 'https://en.wikipedia.org/wiki/Flatrod_system',

  // The rods of Pershyttan squeak so badly that the man with the oil can holds his ears. One drop, and they walk off, and so do all the others that stood in the woods of Bergslagen. When he has caught up with them they are the name, up in the iron country, and he oils that as well. Then it is quiet, until he moves his knee.
  show(stage) {
    const { kit, root, sound, sparks } = stage
    const DROP = 2.0, GO = 2.7, STOOD = 9.6, OIL = 11.3, CALM = 12.9, KNEE = 14.1, FIX = 15.2, END = 18.4
    quiet(stage, -7, 4.5, -12, -2)
    const name = nameOn(stage, { at: [-1.4, -9.3], wide: 7.6, own: BARS })

    // ---------- every stroke is a row of its own: it waits in the forest, walks out, and stops when it is a letter ----------
    const rows = name.strokes.map((s, i) => {
      const line = name.row(0.06, [s]).map((d) => d.p), long = line.length * 0.06, n = Math.max(2, Math.round(long / GAP) + 1), last = i === 10, a = name.put(s.at(0).x, s.at(0).y), w0 = s.way(0), b = name.put(s.at(0).x - w0.x * 0.4, s.at(0).y - w0.y * 0.4)
      // The last O is the row of Pershyttan itself. The others stood in the woods between there and here.
      const x = lerp(-4.9, 1.7, i / 10) + 0.3 * (dice(i, 4) - 0.5), z = -7.1 + 0.4 * dice(i, 5), start = last ? V(-1.75, 0, -1.6) : V(x, 0, z + long), lane = last ? V(-1.75 - long, 0, -1.6) : V(x, 0, z), mid = last ? V(-3.2, 0, -5.2) : V(lerp(x, b.x, 0.5), 0, lerp(z, b.z, 0.6))
      const walk = new T.CatmullRomCurve3(last ? [start, lane, V(-4.5, 0, -2.9), mid, V(0.4, 0, -7.6), b.setY(0), a.clone().setY(0)] : [start, lane, mid, b.setY(0), a.clone().setY(0)], false, 'centripetal'), way = walk.getLength()
      return { s, n, long, way, i, tracks: walk.getSpacedPoints(Math.ceil(way / 0.12)).map((p) => [p.x, p.z] as [number, number]), go: GO + (last ? 0 : 0.1 * (10 - i)), end: last ? STOOD - 0.15 : STOOD - 1.1 - (10 - i) * 0.1, step: long / (n - 1), at(d: number, out: T.Vector3) { if (d <= way) walk.getPointAt(Math.max(0, d / way), out); else { const f = Math.min(1, (d - way) / long) * (line.length - 1), k = Math.min(line.length - 2, Math.floor(f)); out.lerpVectors(line[Math.max(0, k)], line[Math.max(0, k) + 1] ?? line[0], line.length > 1 ? f - k : 0) } return out.setY(floor(out.x, out.z)) } }
    }), total = rows.reduce((m, r) => m + r.n, 0)
    const wood = '#b0622a', leg = mould((g) => { kit.box(g, '#a08a70', 0.04, TALL, 0.05, 0, -TALL, 0); kit.box(g, '#3e3a44', 0.06, 0.03, 0.065, 0, -TALL, 0) }), legs = crowd(root, leg, total * 2), beam = crowd(root, mould((g) => { kit.box(g, wood, 1, 0.07, 0.13, 0, -0.01, 0); kit.box(g, '#e8a85a', 1, 0.012, 0.1, 0, 0.065, 0) }), total), pin = crowd(root, mould((g) => { const d = kit.disk(g, '#2f2c36', 0.038, 0.2, 0, 0, -0.1, 0.038, 10); d.rotation.x = Math.PI / 2; d.position.z = -0.1 }), total)
    for (const c of [legs, beam, pin]) c.mesh.castShadow = true

    // ---------- the man with the can ----------
    const man = folk(kit, root, '#46608a', { trousers: '#4a4038', hat: '#2f2c36', hair: '#e8e4da' }, 0.92); kit.box(man, '#8a5c3c', 0.14, 0.17, 0.02, 0, 0.16, 0.105); kit.ball(man, '#e8e4da', 0.05, 0, 0.385, 0.07, 0.035, 0.03)
    const can = kit.live(man.arms[1], 0.02, -0.21, 0.02); kit.disk(can, '#c8962f', 0.05, 0.06, 0, -0.03, 0, 0.04, 12); kit.cone(can, '#c8962f', 0.042, 0.05, 0, 0.03, 0); kit.rod(can, '#c8962f', [0, 0.06, 0], [0, -0.05, 0.2], 0.008); can.rotation.x = 1.1
    const drop = kit.live(root); kit.ball(drop, '#ffcf3a', 0.022, 0, 0, 0, 0.03)
    const FACE = 0, kneeAt = V(0.05, 0.09, 0.12), ouch = squeak(kit, root); ouch.rotation.y = FACE
    const noise = Array.from({ length: 26 }, (_, i) => { const g = squeak(kit, root, i % 3 ? '#fff3d0' : '#ff7a4a'); g.rotation.y = FACE; const s = name.strokes[Math.floor(dice(i, 1) * name.strokes.length)], q = s.at(dice(i, 2)); return { g, p: name.put(q.x, q.y).add(V(0, TALL + 0.06, 0)), i } }), first = [0, 1, 2].map((i) => { const g = squeak(kit, root, '#fff3d0'); g.rotation.y = -1.05; return { g, x: -2.05 - i * 0.6 } })
    const lastO = name.put(name.strokes[10].at(0).x, name.strokes[10].at(0).y), JOINT = lastO.clone().setY(lastO.y + TALL + 0.07), STAND = V(lastO.x + 0.06, 0, lastO.z + 0.4), run = trail([-2.35, -1.22], [-3.1, -2.6], [-2.6, -5.4], [-0.6, -7.5], [STAND.x, STAND.z]), HOME: [number, number][] = Array.from({ length: 28 }, (_, i) => [STAND.x - i * 0.12, STAND.z])
    // The forest makes room where they stand and where they walk.
    const path = reach([...rows.flatMap((r) => r.tracks), ...run.points, ...HOME]), room = makeRoom(stage, 'rods', { bed: bedOf(name.near, 0.1, 0.3), soil: '#56703a', gone: (x, z) => (path(x, z) < 0.17 || (z < -5 && z > STAND.z - 0.3 && Math.abs(x - STAND.x) < 0.6 && z < STAND.z + 1.7) ? 0.01 : blocks(name.near, x, z) ? GO + 1.6 : -1) })

    const p = V(), q = new T.Quaternion(), a = V(), b = V(), w = V(), tilt = new T.Quaternion(), zed = V(0, 0, 1)
    const creak = (at: number, hi: number, vol = 0.07): Cue => [at, () => { sound.glide(hi, hi * 1.5, { dur: 0.17, type: 'sawtooth', vol: vol * 0.55 }); sound.glide(hi * 1.45, hi * 0.9, { dur: 0.2, type: 'triangle', vol, delay: 0.2 }) }]
    return {
      seconds: END,
      cues: [
        ...beat(0.15, 0.6, 4, () => sound.note(41, { voice: 'wood', dur: 0.14, vol: 0.16 })), ...[0.15, 0.75, 1.35].map((c, i) => creak(c, [620, 700, 660][i], 0.09)), [DROP, () => sound.note(79, { voice: 'glass', dur: 0.25, vol: 0.1 })],
        // A march on wooden feet, with a squeak on every other one.
        ...beat(GO, 0.27, 26, (i) => { sound.note([41, 48, 41, 48, 46, 53, 48, 52][i % 8], { voice: 'wood', dur: 0.12, vol: 0.17 }); sound.note([65, 69, 72, 69, 70, 74, 72, 67][i % 8], { voice: 'wood', dur: 0.1, vol: 0.07 }) }), ...beat(GO + 0.13, 0.54, 13, (i) => sound.glide(560 + 60 * (i % 3), 800 + 50 * (i % 4), { dur: 0.12, type: 'sawtooth', vol: 0.025 })), ...beat(GO + 0.3, 0.27, 9, () => sound.note(76, { voice: 'wood', dur: 0.04, vol: 0.04 })),
        [STOOD, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.25 }); for (const r of rows) { const s = r.s.at(0); sparks.burst(name.put(s.x, s.y, 0.05), { n: 5, colors: ['#c9bfae', '#a89c86'], up: 0.6, speed: 0.6, size: 0.05 }) } }], ...[STOOD + 0.15, STOOD + 0.55, STOOD + 0.95, STOOD + 1.35, STOOD + 1.75].flatMap((c, i) => [creak(c, 600 + 70 * (i % 3), i > 3 ? 0.04 : 0.1), creak(c + 0.09, 880 - 60 * (i % 2), i > 3 ? 0.02 : 0.06)]),
        [OIL, () => sound.note(79, { voice: 'glass', dur: 0.25, vol: 0.12 })], ...[0, 1, 2, 3, 4, 5].map((i): Cue => [OIL + 0.4 + i * 0.22, () => sound.note([89, 86, 84, 81, 77, 72][i], { voice: 'glass', dur: 0.5, vol: 0.05 })]), [CALM + 0.35, () => { sound.glide(2500, 3100, { dur: 0.1, vol: 0.03 }); sound.glide(2900, 2300, { dur: 0.12, vol: 0.03, delay: 0.16 }) }],
        creak(KNEE, 520, 0.17), [FIX, () => sound.note(79, { voice: 'glass', dur: 0.25, vol: 0.12 })], ...beat(FIX + 0.7, 0.27, 6, (i) => sound.note([65, 69, 72, 77, 74, 72][i], { voice: 'wood', dur: 0.12, vol: 0.12 })), chord(sound, END - 1.05, [41, 53, 60, 69], { dur: 1 }), [END - 1.05, () => sound.note(77, { voice: 'wood', dur: 0.2, vol: 0.12 })],
      ],
      shots: [
        { at: 0, turn: from(-62), pitch: 20, near: 0.075, target: [-2.4, 0.75, -1.45] }, { at: GO - 0.2, turn: from(-64), pitch: 20, near: 0.078, target: [-2.5, 0.75, -1.45] }, { at: GO + 1.9, turn: from(-26), pitch: 38, near: 0.22, target: [-1.9, 0.5, -5.2] },
        { at: 7.4, turn: from(-6), pitch: 52, near: 0.29, target: [-1.4, 0.3, -8.5] }, { at: STOOD + 0.4, turn: from(-6), pitch: 54, near: 0.28, target: [-1.4, 0.3, -8.6] }, { at: OIL - 0.1, turn: from(8), pitch: 28, near: 0.12, target: [STAND.x - 0.6, 0.6, STAND.z - 0.4] }, { at: CALM, turn: from(8), pitch: 28, near: 0.12, target: [STAND.x - 0.6, 0.6, STAND.z - 0.4] },
        { at: KNEE - 0.15, turn: from(4), pitch: 20, near: 0.068, target: [STAND.x, 0.62, STAND.z] }, { at: FIX + 0.5, turn: from(2), pitch: 20, near: 0.07, target: [STAND.x, 0.62, STAND.z] }, { at: END - 0.7, turn: from(-6), pitch: 52, near: 0.3, target: [-1.4, 0.3, -8.4] }, { at: END, turn: from(-6), pitch: 52, near: 0.3, target: [-1.4, 0.3, -8.4] },
      ],
      light: (t) => ({ night: 0.1 * hold(t, 0, 1, END - 1, END), sky: ['#4c639c', '#ffcf9a'], sun: '#ffc487', much: 0.7 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        room.clock.value = t; room.front.value = lerp(-7, 5, part(t, GO + 1.5, STOOD - 2))
        // The rows. A foot stands still while the rod above it goes on.
        let n = 0; const rock = Math.sin(t * 10.5) * (t < DROP ? 1 : 1 - ramp(t, DROP, DROP + 0.4) + ramp(t, STOOD, STOOD + 0.3))
        for (const r of rows) {
          const k = pace(t, r.go, r.end, 0.1), moved = k * r.way, on = hold(t, r.go, r.go + 0.25, r.end - 0.2, r.end)
          for (let j = 0; j < r.n; j++, n++) {
            const d = j * r.step + moved; r.at(d, p); r.at(d + 0.12, b); r.at(d - 0.12, a); w.subVectors(b, a).setY(0); if (w.lengthSq() < 1e-6) w.set(1, 0, 0); steer(q, w)
            const swing = on ? Math.sin(d * 11 + (j % 2) * Math.PI) * 0.6 * on : 0.17 * rock, up = 0.03 * Math.abs(Math.cos(d * 11)) * on; p.y += TALL + up
            for (const s of [0, 1]) { tilt.setFromAxisAngle(zed, (s ? 1 : -1) * swing + (on ? 0 : (s ? 1 : -1) * 0.2)); a.set(0, 0, s ? 0.06 : -0.06).applyQuaternion(q).add(p); tilt.premultiply(q); legs.put(n * 2 + s, a, tilt) }
            pin.put(n, p, q)
            if (j < r.n - 1) { const d1 = d + r.step; r.at(d1, b); b.y += TALL + 0.03 * Math.abs(Math.cos(d1 * 11)) * on; w.subVectors(b, p); const long = w.length(); a.addVectors(p, b).multiplyScalar(0.5); steer(q, w); if (!on) a.addScaledVector(w.normalize(), 0.035 * rock * (j % 2 ? 1 : -1)); beam.put(n, a.setY(a.y + 0.045), q, V(long * (r.n < 3 ? 1.5 : 1.12), 1, r.n < 3 ? 1.7 : 1)) } else beam.put(n, p.set(0, -9, 0), q, 0)
          }
        } legs.send(); beam.send(); pin.send()
        const jerk = (o: { g: T.Group }, i: number, on: number) => { const f = (t * 1.75 + dice(i, 7)) % 1; o.g.visible = on > 0.02 && f < 0.55; o.g.scale.setScalar(Math.max(0.01, on * pop(Math.min(1, f * 5)) * 1.1)) }
        first.forEach((o, i) => { o.g.position.set(o.x, floor(o.x, -1.6) + TALL + 0.16, -1.6); jerk(o, i, t < DROP ? 1.1 : 0) }); noise.forEach((o) => { o.g.position.copy(o.p); const near = Math.hypot(o.p.x - JOINT.x, o.p.z - JOINT.z) / 8; jerk(o, o.i, t > STOOD && t < CALM && part(t, OIL + 0.35, CALM) < near ? 1.5 : 0) })

        // Him: hands on his ears, one drop, and after them.
        const k = ramp(t, GO + 0.5, OIL - 0.45), ears = hold(t, 0, 0.15, 1.2, 1.5); let step = k > 0 && k < 1 ? 1 : 0
        run.at(k, man.position); const off = part(t, FIX + 0.75, END + 0.3); if (off > 0) { man.position.x -= 3 * off; step = 1 } man.position.y = floor(man.position.x, man.position.z)
        run.way(k, w); const course = Math.atan2(w.x, w.z), face = FACE + 0.1
        man.rotation.set(0, k <= 0 ? lerp(-1.2, -2.7, ramp(t, 1.3, 1.6)) : k < 1 ? course : t < CALM + 0.2 ? 2.5 : off > 0 ? -Math.PI / 2 : lerp(2.5, face, ramp(t, CALM + 0.2, CALM + 0.6)), 0); if (t > OIL - 0.5 && t < OIL - 0.1) man.rotation.y = lerp(course, 2.5, ramp(t, OIL - 0.5, OIL - 0.1))
        man.position.y += 0.05 * Math.abs(Math.sin(t * 12)) * step; man.rotation.z = 0.06 * Math.sin(t * 12) * step; const stoop = hold(t, FIX - 0.55, FIX - 0.25, FIX + 0.3, FIX + 0.6), jump = 0.06 * Math.max(0, Math.sin((t - KNEE) * 12)) * hold(t, KNEE, KNEE + 0.02, KNEE + 0.2, KNEE + 0.26); man.rotation.x = 0.5 * stoop + 0.12 * step; man.position.y += jump
        const pour = Math.max(hold(t, 1.5, 1.75, DROP + 0.2, DROP + 0.5), hold(t, OIL - 0.4, OIL - 0.15, OIL + 0.35, OIL + 0.6)), content = hold(t, CALM + 0.4, CALM + 0.7, KNEE - 0.1, KNEE)
        man.arms[0].rotation.set(-2.75 * ears - 2.3 * hold(t, GO + 0.2, GO + 0.5, GO + 2, GO + 2.4) - 0.5 * Math.sin(t * 12) * step, 0, 0.45 * ears); man.arms[1].rotation.set(-2.75 * ears - 1.75 * pour - 0.55 * stoop + 0.5 * Math.sin(t * 12) * step * (k < 1 ? 1 : 0.6) - 0.25 * content, 0, -0.45 * ears); can.rotation.x = 1.1 + 0.9 * pour - 0.5 * stoop
        const fall = (c: number, x: number, y: number, z: number) => { const f = part(t, c - 0.12, c + 0.12); if (f > 0 && f < 1) { drop.visible = true; drop.position.set(x, y + 0.16 * (1 - f * f), z) } }; drop.visible = false; fall(DROP, -2.15, floor(-2.15, -1.6) + TALL + 0.07, -1.55); fall(OIL, JOINT.x, JOINT.y, JOINT.z + 0.02)
        man.updateMatrix(); p.copy(kneeAt).applyMatrix4(man.matrix); fall(FIX, p.x, p.y, p.z)
        ouch.position.copy(p); ouch.rotation.z = -1.1 - 0.15 * Math.sin(t * 30); const h = part(t, KNEE, KNEE + 0.9); ouch.visible = h > 0 && h < 1; ouch.scale.setScalar(Math.max(0.01, 1.35 * pop(Math.min(1, h * 5)) * (1 - ramp(h, 0.8, 1))))
      },
    }
  },
})
