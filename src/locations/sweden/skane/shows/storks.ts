import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, ground as sheet, mould } from '@/engine/stagecraft'
import { ground } from '../ground'
import { stork } from '../models'
import { RING, WIDER, folk, span, stand } from '../stage'

export const title = 'The storks do the building'

export default defineFinale({
  text: 'Storks use the same nest year after year. A big one is two metres deep and weighs 250 kilos, as much as three grown-ups. There is room for more: sparrows and starlings often build their own nests inside it, and live downstairs.',
  source: 'https://en.wikipedia.org/wiki/White_stork',

  // At dawn the village raises a frame, as people here put up a wheel on a pole. The storks bring the sticks and do the rest. The last one comes late, and it is not carrying a stick.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.02, land.floor(x, z))
    const UP = 2.5, BUILD = 3.1, BUILT = 10.6, LATE = 11.5, LANDED = 13.7, OPEN = 14.9, CHORUS = 16.2, END = 19.2, FOOT = V(-0.4, 0.12, 12.1), LEAN = 0.16
    const name = sheet(stage, 'SKÅNE', { at: FOOT, wide: 11.2, lean: LEAN, own: WIDER }), { size, group } = name, LIFT = 2.65 + size / 2, tilt = (lean: number) => { group.rotation.x = (-lean * Math.PI) / 2; group.position.set(FOOT.x, FOOT.y + LIFT * Math.cos((lean * Math.PI) / 2), FOOT.z - LIFT * Math.sin((lean * Math.PI) / 2)) }
    tilt(LEAN)

    // ---------- the frame: battens, and legs down to the ground ----------
    const wood = kit.paint('#b98f5e') as T.Material; band(group, name.strokes, name.strokes.map(() => 0), wood, { half: 0.016, round: 6, step: 0.05 }).shown(99)
    const feet = name.strokes.flatMap((s) => [s.at(0), s.at(1)]).filter((p) => p.y < -0.42).map((p) => p.x), left = Math.min(...name.strokes.filter((s) => !s.letter).flatMap((s) => [0.2, 0.3, 0.4].map((k) => s.at(k).x))); const legs = [...feet, left + 0.12, name.wide / 2 - 0.5].map((x) => Math.round(x * 50) / 50).filter((x, i, a) => a.findIndex((b) => Math.abs(b - x) < 0.1) === i)
    for (const x of legs) { const q = name.put(x, -0.5), z = q.z + 0.05; kit.rod(group, '#8a6a48', [x, -0.44, -0.03], [x, (floor(q.x, z) - 0.05 - FOOT.y - LIFT) / size, -0.03], 0.022) }

    // ---------- the village ----------
    const COATS = ['#c8553c', '#3f78b5', '#e2a93a', '#5f8a5a', '#8a5fa8', '#e8e2d4'], crew = Array.from({ length: 10 }, (_, i) => { const x = FOOT.x + (Math.floor(i / 2) - 2) * 2.35 + (i % 2 ? 0.34 : -0.34), z = FOOT.z - 0.75 - (i % 2) * 0.2, f = folk(kit, root, COATS[i % 6], { hat: i % 3 ? undefined : '#d8b45a', hair: ['#c9c2b6', '#6d4630', '#e2c069'][i % 3], ...(i % 2 ? { skirt: ['#3f5f8a', '#7a3a3a'][i % 4 > 1 ? 1 : 0] } : {}) }), fork = kit.live(root); kit.rod(fork, '#a98a60', [0, 0, 0], [0, 1, 0], 0.02); return { ...f, x, z, fork } })

    // ---------- sticks ----------
    const starts: number[] = [], long: number[] = [0, 0, 0, 0, 0]; name.strokes.forEach((s) => { starts.push(long[s.letter]); long[s.letter] += s.long }); const when = (letter: number, d: number) => BUILD + letter * 0.75 + (d / long[letter]) * (BUILT - BUILD - 3.2)
    const rods = name.strokes.flatMap((s, i) => { const n = Math.round(s.long / 0.0085); return Array.from({ length: n }, (_, k) => { const u = (k + dice(k, i)) / n, p = s.at(Math.min(1, u)), w = s.way(Math.min(1, u)), a = dice(k, i + 9) * 6.28, r = 0.062 * Math.sqrt(dice(k, i + 20)), turn = Math.atan2(w.y, w.x) + (dice(k, i + 30) - 0.5) * 1.5, slim = i === RINGS(name) ? 0.72 : 1; return { p: V(p.x - w.y * Math.cos(a) * r * slim, p.y + w.x * Math.cos(a) * r * slim, 0.03 + Math.sin(a) * r * 0.9), at: when(s.letter, starts[i] + u * s.long), q: new T.Quaternion().setFromEuler(new T.Euler((dice(k, i + 40) - 0.5) * 0.7, (dice(k, i + 50) - 0.5) * 0.7, turn)), long: (0.13 + 0.1 * dice(k, i + 60)) * slim, hue: Math.floor(dice(k, i + 70) * 5) } }) })
    const sticks = crowd(group, new T.CylinderGeometry(0.0062, 0.0082, 1, 5).rotateZ(Math.PI / 2), rods.length, new T.MeshStandardMaterial({ roughness: 0.9 })); rods.forEach((r, i) => sticks.tint(i, ['#a3835a', '#7d6143', '#c2a271', '#8f7350', '#d6bb8a'][r.hue])); sticks.mesh.castShadow = true

    // ---------- storks: the flying ones are three shapes each, those that stand have three poses ----------
    const N = 25, part3 = (which: number) => mould((g) => { const s = stork(kit, g), wings = s.children.slice(-2); s.spread(1); if (which === 2) return wings.forEach((w) => w.removeFromParent()); const w = wings[which]; s.removeFromParent(); w.position.set(0, 0, 0); w.rotation.set(0, 0, 0); w.scale.setScalar(1); g.add(w) })
    const body = crowd(root, part3(2), N), wing = [0, 1].map((k) => crowd(root, part3(k), N)), load = crowd(root, mould((g) => { kit.rod(g, '#a3835a', [0, 0, -0.22], [0, 0.02, 0.22], 0.012); kit.rod(g, '#7d6143', [0.01, 0.01, -0.02], [0.05, 0.05, 0.12], 0.008) }), N), still = [0, 1, 2].map((k) => crowd(root, mould((g) => { const s = stork(kit, g); s.spread(0); if (k) s.clatter(1, k === 1 ? 0 : 0.0462) }), N))
    const tops = ([[0, 0.36], [1, 0], [1, 0.62], [3, 0.02], [3, 0.68], [4, 0.1], [4, 0.48]] as const).map(([l, x]) => { const s = name.strokes.filter((q) => q.letter === l), x0 = Math.min(...s.flatMap((q) => [0, 0.5, 1].map((k) => q.at(k).x))) - (l === 0 ? 0.02 : 0); return V(x0 + x, 0.56, 0.02) })
    const spots = name.strokes.flatMap((s, i) => Array.from({ length: 24 }, (_, k) => ({ l: s.letter, at: when(s.letter, starts[i] + (k / 23) * s.long), p: s.at(k / 23) })))
    /** Where the pile grows on this letter at this second. */
    const top = (l: number, t: number, out: T.Vector3) => { let best = spots[0], d = 1e9; for (const s of spots) if (s.l === l && Math.abs(s.at - t) < d) { d = Math.abs(s.at - t); best = s } return name.put(best.p.x, best.p.y, 0.13, out) }
    const birds = Array.from({ length: N }, (_, i) => {
      const l = i % 5, begin = BUILD + l * 0.75 - 0.05 + Math.floor(i / 5) * 0.32, gap = 1.6, visits = Array.from({ length: 3 }, (_, v) => begin + v * gap), stops = visits.map((t) => top(l, t, V())), side = i % 2 ? 1 : -1, from = V(FOOT.x + side * (6 + 5 * dice(i, 1)), 4.2 + 1.8 * dice(i, 2), FOOT.z + 4.2 + dice(i, 3) * 1.2), seat = i < tops.length ? name.put(tops[i].x, tops[i].y, tops[i].z) : undefined, a = V(), b = V()
      const place = (t: number, out: T.Vector3) => { // in from the sea, three times to the nest, and then up on it or away
        const first = visits[0] - 1.9, end = visits[2]; if (t < visits[0]) { const k = part(t, first, visits[0]); return out.lerpVectors(from, stops[0], k).setY(lerp(from.y, stops[0].y, k * k * k) + 0.5 * Math.sin(k * 3.1)) }
        if (t < end) { const v = Math.min(1, Math.floor((t - visits[0]) / gap)), k = (t - visits[v]) / gap, c = Math.sin(k * Math.PI); return out.lerpVectors(stops[v], stops[v + 1], ramp(k, 0, 1)).add(a.set(Math.sin(k * 6.28) * 1.5 * side, 0.7 * c, 2.3 * c)) }
        if (seat) { const k = part(t, end, BUILT + i * 0.08); return out.lerpVectors(stops[2], seat, ramp(k, 0, 1)).add(b.set(Math.sin(k * 6.28) * 1.6 * side, 1.3 * Math.sin(k * 3.14), 2.2 * Math.sin(k * 3.14))) }
        const k = (t - end) * 0.55, r = 2 + dice(i, 7) * 3.2, w = dice(i, 8) * 6; return out.lerpVectors(stops[2], a.set(FOOT.x + Math.cos(k + w) * (r + 2.5), 6.9 + dice(i, 9) * 1.2, FOOT.z - 6.5 + Math.sin(k + w) * r * 0.7), ramp(t, end, end + 1.6))
      }
      return { place, first: visits[0] - 1.9, seat, land: BUILT + i * 0.08, visits }
    })

    // ---------- the last one ----------
    const late = stork(kit, root, 1.5), neck = late.children[3], ringAt = name.put(name.strokes[RINGS(name)].at(0).x, RING.y - 0.5), rest = name.put(name.strokes[RINGS(name)].at(0).x, RING.y - 0.5 + RING.r + 0.035, 0.03), nestling = name.put(name.strokes[RINGS(name)].at(0).x, RING.y - 0.5 - RING.r + 0.075, 0.05)
    const bundle = kit.live(root), knot = kit.live(bundle); kit.ball(bundle, '#fdfbf4', 0.15, 0, -0.2, 0, 0.13, 0.13); kit.cone(bundle, '#fdfbf4', 0.09, 0.17, 0, -0.14, 0, 9); for (const s of [-1, 1]) { const e = kit.cone(knot, '#fdfbf4', 0.035, 0.11, 0, 0, 0, 7); e.rotation.z = s * 1.1 } for (let i = 0; i < 9; i++) kit.ball(bundle, '#7fb2e0', 0.018, Math.cos(i * 2.4) * 0.12, -0.2 + ((i % 3) - 1) * 0.05, Math.abs(Math.sin(i * 2.4)) * 0.1)
    const chick = kit.live(root), beak = kit.live(chick, 0, 0.2, 0.06); kit.ball(chick, '#f7f5ee', 0.1, 0, 0.05, 0, 0.1, 0.09); kit.ball(chick, '#ffffff', 0.068, 0, 0.19, 0.02); for (const s of [-1, 1]) { kit.ball(chick, '#23232b', 0.013, s * 0.032, 0.205, 0.078); kit.ball(chick, '#f1eee4', 0.035, s * 0.09, 0.06, 0, 0.06) } for (let i = 0; i < 3; i++) kit.rod(chick, '#ffffff', [0, 0.25, 0], [(i - 1) * 0.03, 0.3, -0.01], 0.007)
    const jaw = [1, -1].map((k) => { const b = kit.live(beak), c = kit.cone(b, '#2e2c33', 0.018, 0.1, 0, 0.006 * k, 0, 6); c.rotation.x = Math.PI / 2; return b }), rag = kit.live(root); kit.disk(rag, '#fdfbf4', 0.2, 0.02, 0, 0, 0, 0.23, 12); for (let i = 0; i < 8; i++) kit.ball(rag, '#7fb2e0', 0.016, Math.cos(i) * 0.17, 0.02, Math.sin(i) * 0.17, 0.006)

    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), z = V(), one = V(1, 1, 1)
    const klapper = (at: number, n: number, v: number, high = 76): Cue[] => beat(at, 0.052, n, (i) => { const k = Math.sin((Math.PI * (i + 0.5)) / n); sound.note(high + (i % 2) * 2, { voice: 'wood', dur: 0.025, vol: v * (0.4 + 0.6 * k) }); sound.hiss({ from: 2600, to: 1900, dur: 0.02, vol: v * 0.35 * k }) })
    const wide = { turn: -9, pitch: 4, near: 0.37, target: [FOOT.x, 3.7, FOOT.z] as [number, number, number] }
    return {
      seconds: END,
      cues: [
        ...[0.35, 1.05, 1.75].map((at, i): Cue => [at, () => { sound.glide(140 + i * 20, 220 + i * 30, { dur: 0.45, type: 'sawtooth', vol: 0.05 }); sound.note(42 + i * 2, { voice: 'wood', dur: 0.35, vol: 0.2 }) }]), [UP, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.3 }) }],
        ...beat(BUILD - 0.4, 1.6, 5, (i) => { for (const n of [[48, 55, 64], [45, 52, 60], [41, 53, 57], [43, 55, 59], [48, 55, 64]][i]) sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.04 }); sound.tune(['67:1 72:.5 76:1 74:.5 72:1', '69:1 72:.5 76:1 79:.5 76:1', '77:1 76:.5 74:1 72:.5 69:1', '71:1 74:.5 79:1 77:.5 74:1', '76:1.5 72:.5 67:2'][i], { bpm: 160, voice: 'glass', vol: 0.06 }) }),
        // Every stick makes a small dry click.
        ...beat(BUILD, 0.085, 82, (i) => sound.note(62 + Math.floor(dice(i, 1) * 5) * 3, { voice: 'wood', dur: 0.03, vol: 0.05 + 0.05 * dice(i, 2) })), ...beat(BUILD, 0.6, 12, (i) => sound.hiss({ from: 500, to: 900 + (i % 3) * 100, dur: 0.35, vol: 0.03 })),
        ...klapper(BUILT, 15, 0.12), ...beat(LATE + 0.2, 0.42, 5, () => sound.hiss({ from: 420, to: 800, dur: 0.3, vol: 0.07 })), [LANDED, () => sound.note(50, { voice: 'wood', dur: 0.15, vol: 0.15 })],
        [LANDED + 0.75, () => sound.glide(420, 300, { dur: 0.22, vol: 0.05 })], [LANDED + 0.98, () => sound.note(55, { voice: 'wood', dur: 0.1, vol: 0.12 })], [OPEN, () => { sound.tune('84:.3 88:.3 91:.8', { bpm: 260, voice: 'glass', vol: 0.09 }); sparks.burst(nestling.clone().add(V(0, 0.15, 0.1)), { n: 14, colors: ['#ffffff', '#cfe4f7'], up: 0.9, speed: 0.6, size: 0.02 }) }], ...klapper(OPEN + 0.5, 9, 0.07, 93),
        ...klapper(CHORUS, 22, 0.17), ...klapper(CHORUS + 0.02, 20, 0.12, 71), [CHORUS + 0.1, () => { perform('stork', 'quarter', 'lund'); sound.tune('72:.5 76:.5 79:.5 84:2.5', { bpm: 200, voice: 'brass', vol: 0.08 }) }], chord(sound, CHORUS + 1.1, [48, 55, 60, 64, 67], { dur: 1.9 }),
      ],
      shots: [{ at: 0, turn: -22, pitch: 10, near: 0.12, target: [-2.6, 0.75, FOOT.z - 0.4] }, { at: 1.4, turn: -18, pitch: 8, near: 0.15, target: [-2.8, 1.3, FOOT.z] }, { at: UP + 0.3, turn: -14, pitch: 4, near: 0.24, target: [-2.6, 2.9, FOOT.z] }, { at: 4.4, turn: -12, pitch: 4, near: 0.2, target: [-3.4, 3.4, FOOT.z] }, { at: 7.6, ...wide }, { at: LATE + 0.7, ...wide }, { at: LANDED - 0.2, turn: 4, pitch: 5, near: 0.085, target: [ringAt.x, ringAt.y + 0.5, ringAt.z] }, { at: CHORUS - 0.1, turn: 4, pitch: 5, near: 0.08, target: [ringAt.x, ringAt.y + 0.46, ringAt.z] }, { at: CHORUS + 1.3, ...wide }, { at: END, ...wide, near: 0.4 }],
      light: (t) => ({ night: 0.25 * (1 - ramp(t, 1.5, 6)) * ramp(t, 0, 0.6), ...SUNRISE, much: 0.75 * hold(t, 0, 0.8, END - 1, END) }),
      play(t) {
        // Three heaves, and it stands.
        const up = (ramp(t, 0.35, 0.85) + ramp(t, 1.05, 1.55) + ramp(t, 1.75, UP)) / 3; tilt(lerp(0.92, LEAN, up) + 0.012 * Math.sin((t - UP) * 14) * Math.exp(-Math.max(0, t - UP) * 4) * (t > UP ? 1 : 0)); const heave = Math.sin(part(t, 0.35, UP) * Math.PI * 6) * 0.15, joy = hold(t, CHORUS, CHORUS + 0.2, END, END + 1)
        crew.forEach(({ g, l, r, x, z, fork }, i) => {
          const back = ramp(t, UP + 0.1, UP + 1), gx = x, gz = lerp(z + 0.25 * up, FOOT.z + 0.65 + (i % 2) * 0.12, back) , side = Math.sin(back * Math.PI) * 0.0; stand(g, gx + side, floor(gx, gz) + 0.09 * Math.abs(Math.sin(t * 9 + i)) * joy, gz); g.scale.setScalar(1.05); g.rotation.set(0, lerp(0, Math.PI, back), 0); const look = back > 0.9 ? -0.18 : 0; g.rotation.x = look
          l.rotation.x = r.rotation.x = lerp(-2.3 - heave, -2.7 * joy - 0.3 * Math.sin(t * 16 + i) * joy, back); group.updateMatrix(); name.put(legs.reduce((a, b) => (Math.abs(b * size + FOOT.x - x) < Math.abs(a * size + FOOT.x - x) ? b : a)), -1.0, -0.03, p); fork.visible = back < 0.05 && t > 0.02; w.set(gx, g.position.y + 0.52, gz + 0.1); span(fork, w, p)
        })
        rods.forEach((r, i) => { const k = part(t, r.at, r.at + 0.22); p.copy(r.p); p.z += (1 - k) * 0.14; sticks.put(i, p, r.q, k > 0 ? w.set(r.long * pop(k), 1, 1) : 0) }); sticks.send()

        // ---------- the flock ----------
        const chorus = (x: number) => { const a = t - CHORUS - Math.abs(x - ringAt.x) * 0.08; return hold(a, 0, 0.12, 1.1, 1.3) + hold(a, 1.8, 1.95, 2.6, 2.8) }, hello = hold(t, BUILT, BUILT + 0.1, BUILT + 0.75, BUILT + 0.9)
        birds.forEach((b, i) => {
          const up = t > b.first, sit = !!b.seat && t >= b.land; b.place(t, p); b.place(t + 0.06, w).sub(p); const S = 1.15
          if (up && !sit) {
            const turn = Math.atan2(-w.z, w.x), climb = Math.max(-0.5, Math.min(0.5, w.y * 4)), slow = part(w.length(), 0.24, 0.05), flap = Math.sin(t * 13 + i * 1.7) * lerp(0.45, 0.9, slow); q.setFromEuler(e.set(0, turn, climb, 'YZX')); z.set(0, -0.3, 0).applyQuaternion(q).multiplyScalar(S); p.add(z); const grow = ramp(t, b.first, b.first + 0.35); body.put(i, p, q, S * grow)
            for (const k of [0, 1]) { z.set(0, 0.34, k ? 0.045 : -0.045).applyQuaternion(q).multiplyScalar(S).add(p); wing[k].put(i, z, new T.Quaternion().setFromEuler(e.set(0, turn, climb, 'YZX')).multiply(new T.Quaternion().setFromAxisAngle(w.set(1, 0, 0), (k ? -1 : 1) * flap * 0.7)), S * grow) }
            const v = b.visits.findIndex((a) => a > t); z.set(0.37, 0.32, 0).applyQuaternion(q).multiplyScalar(S).add(p); load.put(i, z, q, v >= 0 && (v === 0 || t > b.visits[v - 1] + 0.75) ? S : 0)
          } else { body.put(i, p, q, 0); load.put(i, p, q, 0); for (const k of [0, 1]) wing[k].put(i, p, q, 0) }
          const c = b.seat ? chorus(b.seat.x) + hello : 0, pose = c > 0.5 ? 1 + (Math.floor(t * 19 + i) % 2) : 0; still.forEach((s, k) => s.put(i, b.seat ?? p, q.setFromAxisAngle(z.set(0, 1, 0), i % 2 ? 0.5 : 2.6), sit && k === pose ? S * (0.6 + 0.4 * pop(part(t, b.land, b.land + 0.25))) : 0))
        }); [body, load, ...wing, ...still].forEach((c) => c.send())

        // ---------- somebody who is late, with something else ----------
        const k = part(t, LATE, LANDED), s = ramp(k, 0, 1), fold = ramp(t, LANDED - 0.05, LANDED + 0.35), bow = hold(t, LANDED + 0.4, LANDED + 0.8, OPEN + 1, OPEN + 1.3); late.visible = t > LATE; p.lerpVectors(z.set(ringAt.x + 9, 6, FOOT.z + 3.4), rest, s); p.y += 0.7 * hop(k, 0.2, 1) - 0.4 * (1 - fold) * ramp(k, 0, 0.1); late.position.copy(p); late.rotation.set(0, lerp(2.8, 3.5, ramp(k, 0.8, 1)), 0.12 * Math.sin(t * 4) * (1 - fold)); late.spread(1 - fold, t * 11)
        const clap = chorus(ringAt.x + 0.6); if (clap > 0.02) late.clatter(clap, t); else if (fold > 0) neck.rotation.z = -0.95 * (1 - fold) - 1.75 * bow
        // The bundle hangs from the bill until it lies in the ring.
        late.updateMatrixWorld(true); z.set(0.24, 0.19, 0).applyMatrix4(neck.matrixWorld); root.worldToLocal(z); const down = part(t, LANDED + 0.75, LANDED + 0.98) ** 2, open = part(t, OPEN - 0.05, OPEN + 0.25); bundle.visible = t > LATE && open < 1; bundle.position.copy(z).lerp(w.copy(nestling).add(one.set(0, 0.32, 0.06)), down); bundle.rotation.z = 0.25 * Math.sin(t * 5) * (1 - down) + 0.18 * Math.sin(t * 26) * hold(t, OPEN - 0.5, OPEN - 0.4, OPEN - 0.05, OPEN); bundle.scale.setScalar(1 - 0.85 * open)
        chick.visible = rag.visible = t > OPEN; const born = pop(part(t, OPEN, OPEN + 0.35)), tiny = hold(t, OPEN + 0.5, OPEN + 0.6, OPEN + 0.95, OPEN + 1.05) + chorus(ringAt.x); chick.position.copy(nestling).setY(nestling.y + 0.03); chick.scale.setScalar(Math.max(0.01, 1.15 * born)); chick.rotation.set(-0.5 * tiny, 0.2 * Math.sin(t * 2.2), 0); jaw.forEach((b, i) => { b.rotation.x = (i ? 1 : -1) * 0.3 * tiny * Math.abs(Math.sin(t * 34)) }); rag.position.copy(nestling).setY(nestling.y + 0.01); rag.scale.set(born || 0.01, 1, (born || 0.01) * 0.8)
      },
    }
  },
})
/** Which stroke is the ring. */
const RINGS = ({ strokes }: { strokes: { letter: number }[] }) => strokes.findLastIndex((s) => s.letter === 2)
