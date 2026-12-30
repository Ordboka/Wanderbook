import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { band, beat, blanket, chord, crowd, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { NAME, V, WIDER, filled, folk, from, hush, turnY } from '../stage'

export const title = 'One seed, well watered'
const YAW = 84, FACE = (YAW * Math.PI) / 180, MID: [number, number] = [-10.65, 3.5], WIDE = 12

/** A ribbed pumpkin, 1 in radius, flat enough to stay where it is put. */
const RIBBED = () => { const g = new T.SphereGeometry(1, 40, 16), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), a = Math.atan2(z, x), k = 1 - 0.13 * (1 - Math.abs(Math.sin(a * 4))) ** 1.6; at.setXYZ(i, x * k, (y - 0.12 * (1 - Math.hypot(x, z)) ** 2 * Math.sign(y)) * 0.8 + 0.78, z * k) } g.computeVertexNormals(); return g }
/** What is cut out of one, on the side that looks at the audience. */
const cutOut = (...rings: [number, number][][]) => { const g = new T.ShapeGeometry(rings.map((r) => new T.Shape(r.map(([x, y]) => new T.Vector2(x, y))))), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i); at.setXYZ(i, x, y, Math.sqrt(Math.max(0.05, 1 - x * x - y * y)) * 1.0) } return g }
const GRIN: [number, number][][] = [[[-0.48, 0.12], [-0.12, 0.14], [-0.28, 0.46]], [[0.48, 0.12], [0.12, 0.14], [0.28, 0.46]], [[-0.62, -0.1], [-0.36, -0.2], [-0.24, -0.08], [-0.1, -0.24], [0.1, -0.24], [0.24, -0.08], [0.36, -0.2], [0.62, -0.1], [0.36, -0.46], [0, -0.54], [-0.36, -0.46]]]
const round = (x: number, y: number, rx: number, ry = rx, n = 14): [number, number][] => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * TAU), y + ry * Math.sin((i / n) * TAU)])
/** One edge of a moustache that somebody is proud of. */
const tash = (side: number) => Array.from({ length: 21 }, (_, i): [number, number] => { const u = i / 10 - 1, a = Math.abs(u); return [0.64 * u, 0.03 - 0.1 * Math.sin(Math.PI * a) + 0.17 * a ** 3 + side * (0.045 + 0.05 * Math.sin(Math.PI * Math.min(1, a * 1.25))) * (1 - a ** 6)] })
const HIM: [number, number][][] = [round(-0.27, 0.3, 0.1, 0.12), round(0.27, 0.3, 0.1, 0.12), [...tash(1), ...tash(-1).reverse()], [[-0.24, -0.25], [0, -0.3], [0.24, -0.25], [0.12, -0.4], [-0.12, -0.4]]]
const can = (kit: Kit, p: T.Object3D) => { const g = kit.live(p); kit.disk(g, '#5f8fa8', 0.07, 0.12, 0, 0, 0, 0.06, 14); kit.rod(g, '#5f8fa8', [0.05, 0.03, 0], [0.18, 0.14, 0], 0.013); kit.disk(g, '#4f7f98', 0.022, 0.02, 0.18, 0.13, 0, 0.034, 10); kit.tube(g, '#4f7f98', [[-0.05, 0.02, 0], [-0.13, 0.06, 0], [-0.1, 0.14, 0], [0, 0.15, 0], [0.05, 0.12, 0]], 0.01); return g }

export default defineFinale({
  text: 'Öland had its first harvest festival in 1997, after a journalist and a cook had been to a food festival on Jersey and thought: why not here? On the Friday night artists keep their doors open until late, and torches and pumpkins light the roads between them.',
  source: 'https://www.festival.se/festival/olands-skordefest',

  // A farmer plants one seed and is generous with the water. The plant runs off and he runs after it. By the time it stops he has the best seat in the house, and after dark he sees who he is sitting on.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, y = filled(), POP = 2.0, GO = 2.7, GROWN = 9.0, SWELL = 9.35, UPON = 10.6, CARVE = 11.3, FUSE = 12.7, RUN = 15.5, BIG = 16.5, END = 19.4
    hush(stage)
    const soil = blanket(root, new T.MeshStandardMaterial({ color: '#6b4632', roughness: 1 }), y, { at: [MID[0] - 0.1, MID[1] - 0.5], wide: 4.9, deep: 17, over: 0.06, rim: 20.2 }), floor = (x: number, z: number) => y(x, z) + 0.06
    const name = onLand(stage, NAME, floor, { at: MID, wide: WIDE, yaw: YAW, own: WIDER }), S = name.size, line = pen(name.strokes, 0.12), far = (t: number) => line.long * pace(t, GO, GROWN, 0.06), W = name.wide / 2
    const right = V(Math.cos(FACE), 0, -Math.sin(FACE)), front = V(Math.sin(FACE), 0, Math.cos(FACE)), at = (x: number, dy: number, up = 0) => name.put(x, dy).add(V(0, up, 0))
    /** When the plant gets to a spot. */
    const times = Array.from({ length: 400 }, (_, i) => { const t = lerp(GO, GROWN, i / 399); return [t, far(t)] }), when = (d: number) => times.find((q) => q[1] >= d)?.[0] ?? GROWN

    // ---------- the plant ----------
    const vine = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#5f9a3c', roughness: 0.8 }), { half: 0.014, z: 0.012, round: 6, put: name.put }), wick = band(root, name.strokes, line.starts, new T.MeshBasicMaterial({ color: '#ffb33c' }), { half: 0.017, z: 0.014, round: 6, put: name.put })
    const spots = name.strokes.flatMap((s, i) => dots([s], 0.158).map((d, k, all) => { const d0 = line.starts[i] + ((k + 0.5) / all.length) * s.long; return { p: name.put(d.x, d.y), d: d0, at: when(d0) } })), n = spots.length
    const leafy = name.strokes.flatMap((s, i) => dots([s], 0.075).map((d, k, all) => { const side = k % 2 ? 1 : -1, off = side * (0.075 + 0.03 * dice(k, i)); return { p: name.put(d.x - Math.sin(d.turn) * off, d.y + Math.cos(d.turn) * off, 0.012), at: when(line.starts[i] + ((k + 0.5) / all.length) * s.long), turn: dice(k, i + 5) * TAU, size: 0.1 + 0.05 * dice(k, i + 9) } }))
    const leaves = crowd(root, (() => { const g = new T.CircleGeometry(1, 15), a = g.attributes.position; for (let i = 1; i < a.count; i++) { const q = Math.atan2(a.getY(i), a.getX(i)), k = 0.72 + 0.28 * Math.abs(Math.cos(q * 2.5)); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, 0.18) } return g.rotateX(-Math.PI / 2).toNonIndexed() })(), leafy.length, new T.MeshStandardMaterial({ color: '#5a9440', roughness: 0.85, side: T.DoubleSide, flatShading: true })); leaves.mesh.receiveShadow = true
    const fruit = crowd(root, mould((g) => { kit.mesh(g, RIBBED(), '#ef8424'); kit.rod(g, '#6f8a3c', [0, 1.36, 0], [0.1, 1.72, 0.04], 0.13) }), n, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); fruit.mesh.castShadow = true
    const grins = crowd(root, cutOut(...GRIN), n, new T.MeshBasicMaterial({ color: '#ffe27a', side: T.DoubleSide })), pools = crowd(root, new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), n, new T.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false }))
    const tip = kit.live(root); for (const [r, a] of [[0.5, 0.5], [0.3, -0.7]]) { kit.rod(tip, '#7dbb4a', [0, 0, 0], [0.1, 0.12, a * 0.08], 0.013); kit.ball(tip, '#7dbb4a', 0.05, 0.12, 0.15, a * 0.12, 0.016, 0.034).rotation.z = r } kit.tube(tip, '#7dbb4a', [[0, 0, 0], [0.1, 0.05, 0], [0.17, 0.03, 0.03], [0.17, 0.08, 0.05], [0.13, 0.06, 0.03]], 0.008)
    // The last one has had most of the water.
    const SEEN = FACE - 0.42, HUGE = at(W + 0.36, -0.26), R = 0.78, giant = kit.live(root, HUGE.x, HUGE.y - 0.03, HUGE.z); giant.rotation.y = SEEN; const skin = new T.MeshStandardMaterial({ color: '#ef8424', roughness: 0.6, emissive: '#ff7a1e', emissiveIntensity: 0 }), body = kit.mesh(giant, RIBBED(), skin); body.castShadow = true; const him = kit.live(giant), face = new T.Mesh(cutOut(...HIM), new T.MeshBasicMaterial({ color: '#ffe27a', side: T.DoubleSide })); face.position.y = 0.78; face.scale.set(1, 0.86, 1.0); face.rotation.x = -0.1; him.add(face); const shine = kit.halo(giant, '#ff9a3c', 4, 0, 0.8, 0.4, { strength: 0.55, always: true })

    // ---------- the farmer, and the girl with the taper ----------
    const man = folk(kit, root, '#3f6fae', { hat: '#e3cf92', trousers: '#5a5048', hair: '#7a6a5c' }, 0.82); for (const s of [-1, 1]) { const m = kit.ball(man.g, '#7a6a5c', 0.034, s * 0.03, 0.4, 0.086, 0.014, 0.012); m.rotation.z = -s * 0.35 }
    const jug = can(kit, root), drops = Array.from({ length: 7 }, () => kit.ball(root, '#8fd0ea', 0.012)); drops.forEach((d) => (d.userData.live = true))
    const girl = folk(kit, root, '#c8453a', { scarf: '#f3ead2', skirt: '#33507a' }, 0.7), taper = kit.live(girl.arms[1], 0.02, -0.19, 0); kit.rod(taper, '#f7f1df', [0, 0, 0], [0, -0.02, 0.2], 0.01); const flame = kit.live(taper, 0, -0.01, 0.22); kit.ball(flame, kit.lit('#ffe08a'), 0.018, 0, 0.01, 0, 0.032); kit.halo(flame, '#ffb04a', 0.6, 0, 0.02, 0, { strength: 0.8, always: true })
    const SEED = at(-W, -0.5), STAND = SEED.clone().addScaledVector(right, -0.36).addScaledVector(front, 0.16), LAST = HUGE.clone()
    /** He runs below the letters, where nothing grows. */
    const runner = (t: number, o = V()) => { const v = line.at(far(t)), k = ramp(t, GO + 0.15, GO + 0.9), x = lerp(-W - 0.12, lerp(v.x, W + 0.36, ramp(t, GROWN - 1, GROWN + 0.1)), k); return name.put(x, lerp(-0.56, -0.72, k) + 0.2 * ramp(t, GROWN - 0.5, GROWN + 0.1), 0, o) }
    const p = V(), w = V(), q = new T.Quaternion(), tilt = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.38), glowing = new T.Color(2.5, 1.55, 0.95), plain = new T.Color(1, 1, 1), mix = new T.Color(), lit = (d: number) => FUSE + (RUN - FUSE) * (d / line.long)
    const TUNE = ['67:.5 71:.5 74:.5 71:.5', '72:.5 76:.5 74:1', '69:.5 72:.5 76:.5 72:.5', '74:.5 78:.5 81:1']
    return {
      seconds: END,
      cues: [
        [0.25, () => sound.note(48, { voice: 'wood', dur: 0.1, vol: 0.2 })], ...[0.7, 1.05, 1.4].map((a): Cue => [a, () => sound.hiss({ from: 2200, to: 3000, dur: 0.36, vol: 0.07 })]), [POP, () => { sound.glide(260, 900, { dur: 0.14, vol: 0.14, type: 'triangle' }); sparks.burst(SEED.clone().add(V(0, 0.05, 0)), { n: 14, colors: ['#6b4632', '#8a5c40'], up: 1.1, speed: 0.5, size: 0.03 }) }], [GO, () => sound.glide(200, 620, { dur: 0.6, vol: 0.09, type: 'triangle' })],
        // Pumpkins arrive one by one, and in tune.
        ...spots.filter((_, i) => i % 3 === 0).map((s, i): Cue => [s.at + 0.2, () => sound.note([48, 52, 55, 60, 55, 52][i % 6], { voice: 'wood', dur: 0.09, vol: 0.12 })]), ...beat(GO + 0.2, 1, 7, (i) => sound.tune(TUNE[i % 4], { bpm: 120, voice: 'glass', vol: 0.08 })), ...beat(GO + 0.5, 0.17, 37, (i) => sound.hiss({ from: i % 2 ? 420 : 520, to: 250, dur: 0.06, vol: 0.07 })),
        [SWELL, () => sound.glide(90, 320, { dur: 1.1, vol: 0.14, type: 'triangle' })], [UPON, () => sound.tune('72:.25 76:.25 79:1', { bpm: 200, voice: 'glass', vol: 0.11 })], ...[0.1, 0.45, 0.8].map((d): Cue => [CARVE + d, () => sound.hiss({ from: 900, to: 1500, dur: 0.18, vol: 0.09 })]), [FUSE - 0.05, () => sound.hiss({ from: 2500, to: 5000, dur: 0.3, vol: 0.1 })],
        ...beat(FUSE, (RUN - FUSE) / 24, 24, (i) => { sound.note(60 + [0, 4, 7, 12][i % 4] + 2 * Math.floor(i / 6), { voice: 'glass', dur: 0.35, vol: 0.09 }) }), [FUSE, () => sound.hiss({ from: 1800, to: 4200, dur: RUN - FUSE, vol: 0.045 })], chord(sound, RUN, [43, 55, 59, 62, 67], { dur: 1.8 }), [RUN, () => perform('castle')],
        [BIG, () => { sound.hiss({ from: 300, to: 1500, dur: 0.5, vol: 0.15 }); [43, 55, 62, 67, 71].forEach((m) => sound.note(m, { voice: 'organ', dur: 1.6, vol: 0.05 })) }], [BIG + 0.75, () => sound.glide(380, 700, { dur: 0.18, vol: 0.12, type: 'triangle' })], [BIG + 1.35, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 220, voice: 'glass', vol: 0.13 })],
      ],
      shots: [{ at: 0, turn: from(YAW - 20), pitch: 33, near: 0.062, target: at(-W + 0.02, -0.5, 0.26).toArray() }, { at: GO - 0.1, turn: from(YAW - 14), pitch: 33, near: 0.07, target: at(-W + 0.06, -0.42, 0.24).toArray() }, { at: GO + 1.5, turn: from(YAW - 6), pitch: 38, near: 0.16, target: at(-W + 1.0, -0.1, 0.1).toArray() }, { at: GROWN - 2.6, turn: from(YAW - 2), pitch: 45, near: 0.35, target: at(0.1, -0.05).toArray() }, { at: GROWN - 0.3, turn: from(YAW), pitch: 44, near: 0.35, target: at(0.2, -0.05).toArray() }, { at: UPON - 0.4, turn: from(YAW - 10), pitch: 24, near: 0.13, target: at(W + 0.05, -0.2, 0.5).toArray() }, { at: CARVE - 0.3, turn: from(YAW - 6), pitch: 36, near: 0.12, target: at(-W + 0.4, -0.3, 0.2).toArray() }, { at: FUSE, turn: from(YAW - 16), pitch: 32, near: 0.062, target: at(-W + 0.03, -0.46, 0.2).toArray() },
        { at: RUN - 0.9, turn: from(YAW), pitch: 47, near: 0.35, target: at(0.14, -0.02).toArray() }, { at: RUN + 0.5, turn: from(YAW), pitch: 47, near: 0.35, target: at(0.14, -0.02).toArray() }, { at: BIG + 0.35, turn: from(YAW - 40), pitch: 13, near: 0.1, target: at(W + 0.24, -0.26, 0.8).toArray() }, { at: END, turn: from(YAW - 34), pitch: 12, near: 0.088, target: at(W + 0.3, -0.26, 0.82).toArray() }],
      light: (t) => { const dusk = ramp(t, SWELL - 0.8, CARVE + 0.4); return { night: 0.95 * dusk * (1 - ramp(t, END - 0.6, END)), sky: dusk < 0.5 ? ['#86a5d6', '#ffcf94'] : ['#22305e', '#d98a6a'], sun: dusk < 0.5 ? '#ffc98a' : '#c9b0d8', much: 0.8 * hold(t, 0, 1, END - 0.9, END) } },
      play(t) {
        soil.spread(ramp(t, 0, 0.5)); const d = t < GO ? 0 : far(t); vine.shown(d); wick.shown(t < FUSE ? 0 : line.long * part(t, FUSE, RUN))
        leafy.forEach((l, i) => leaves.put(i, l.p, turnY(q, l.turn + 0.1 * Math.sin(t * 2 + i)), t > l.at ? l.size * S * 0.72 * pop(part(t, l.at + 0.05, l.at + 0.5)) : 0)); leaves.send()
        spots.forEach((s, i) => {
          const size = 0.178 * (0.88 + 0.26 * dice(i, 3)) * pop(part(t, s.at + 0.1, s.at + 0.75)) * (t > s.at + 0.1 ? 1 : 0), on = t > lit(s.d) || (i === 0 && t > FUSE - 0.1), glow = on ? ramp(t, lit(s.d) - 0.05, lit(s.d) + 0.12) : 0, first = i === 0 && t > CARVE + 0.2, laugh = on ? 0.06 * Math.abs(Math.sin((t - lit(s.d)) * 9)) * (1 - ramp(t, lit(s.d) + 0.5, lit(s.d) + 1.2)) : 0
          turnY(q, FACE + (dice(i, 4) - 0.5) * 0.5 - 0.1); p.copy(s.p); p.y -= 0.015; p.y += laugh; fruit.put(i, p, q, size); fruit.tint(i, mix.copy(plain).multiplyScalar(0.88 + 0.2 * dice(i, 7)).lerp(glowing, glow * (0.86 + 0.14 * Math.sin(t * 7 + i * 2))))
          p.y += 0.78 * size; q.multiply(tilt); const cut = first ? Math.max(glow, part(t, CARVE + 0.2, CARVE + 1)) : on ? pop(part(t, lit(s.d), lit(s.d) + 0.2)) : 0; grins.put(i, p, q, w.set(size * 1.02, size * 0.9 * Math.max(0.0001, cut), size * 1.0)); grins.tint(i, glow > 0 ? '#ffffff' : '#3a1a08'); pools.put(i, p.copy(s.p).setY(s.p.y + 0.012), q.identity(), glow * 0.42)
        }); fruit.send(); grins.send(); pools.send()
        // ---------- the tip of the plant ----------
        { const v = line.at(d); name.put(v.x, v.y, v.z + 0.01, tip.position); const a = line.way(d), b = name.put(v.x + a.x, v.y + a.y).sub(name.put(v.x, v.y)).setY(0); tip.rotation.y = t < GO ? 0 : Math.atan2(-b.z, b.x) + 0.3 * Math.sin(t * 17); const k = pop(part(t, POP, POP + 0.4)) * (1 - ramp(t, GROWN, GROWN + 0.3)); tip.visible = t > POP && k > 0.01; tip.scale.setScalar(Math.max(0.01, 1.35 * k)) }
        // ---------- the farmer ----------
        { const grow = t < SWELL ? 0.16 * pop(part(t, GROWN - 0.5, GROWN)) * (t > GROWN - 0.5 ? 1 : 0) : lerp(0.16, R, 1 - (1 - part(t, SWELL, UPON)) ** 2) * (1 + 0.05 * Math.sin((t - SWELL) * 16) * hold(t, SWELL, SWELL + 0.1, UPON - 0.2, UPON + 0.5)); giant.visible = grow > 0.005; giant.scale.setScalar(Math.max(0.01, grow)); const top = HUGE.y - 0.03 + grow * 1.5, sit = ramp(t, SWELL - 0.35, SWELL - 0.05), glow = ramp(t, BIG, BIG + 0.35), jump = hop(t, BIG + 0.7, BIG + 1.05)
          if (t < GO + 0.1) { man.g.position.copy(STAND); man.g.rotation.y = FACE + 1.15 } else { runner(t, p); runner(t + 0.05, w).sub(p); man.g.position.copy(p); if (sit < 1) man.g.rotation.y = w.lengthSq() > 1e-5 ? Math.atan2(w.x, w.z) : FACE; man.g.position.y += 0.05 * Math.abs(Math.sin(t * 13)) * (t < GROWN ? 1 : 0) } if (sit > 0) { man.g.position.lerp(p.copy(LAST).addScaledVector(front, 0.05).setY(top - 0.17), sit); man.g.position.y += 0.1 * hop(sit, 0, 1) + 0.2 * jump; man.g.rotation.y = lerp(FACE + 1.4, SEEN, sit) }
          man.g.rotation.x = t < POP ? 0.3 * hold(t, 0.4, 0.6, 1.6, 1.8) : sit >= 1 ? 0.5 * hold(t, BIG + 1.05, BIG + 1.3, BIG + 1.9, BIG + 2.1) : 0; man.g.position.y += t < GO ? 0.07 * hop(t, POP, POP + 0.35) : 0
          const water = hold(t, 0.4, 0.6, 1.6, 1.8), run = t > GO && t < GROWN ? 1 : 0, wow = hold(t, SWELL, SWELL + 0.2, UPON, UPON + 0.4) + hold(t, BIG + 1.9, BIG + 2.1, END, END + 1) + hold(t, POP, POP + 0.1, GO, GO + 0.4) * 0.6; man.arms.forEach((a, s) => { a.rotation.x = -1.4 * water - 2.7 * Math.min(1, wow) + run * (-1.7 + 0.5 * Math.sin(t * 13 + s * 3)) - 0.25; a.rotation.z = (s ? 1 : -1) * 0.35 * Math.min(1, wow) })
          skin.emissiveIntensity = 0.62 * glow * (0.92 + 0.08 * Math.sin(t * 9)); him.visible = glow > 0.02; him.scale.set(1, 1, 1); face.scale.y = 0.86 * Math.max(0.01, pop(part(t, BIG, BIG + 0.35))); shine.visible = glow > 0.02; shine.material.opacity = 0.5 * glow
          // The can stays behind. It has done enough.
          const held = V(0, 0.2, 0.3).applyMatrix4((man.g.updateMatrix(), man.g.matrix)), low = ramp(t, POP, POP + 0.25); jug.position.copy(held); jug.rotation.set(0, man.g.rotation.y - Math.PI / 2, -0.75 * water, 'YXZ'); if (low > 0) { jug.position.copy(STAND).addScaledVector(right, -0.3).add(V(0, 0.02 + 0.2 * (1 - low), 0)); jug.rotation.set(0, FACE + 0.4, 1.5 * low, 'YXZ') }
          drops.forEach((o, i) => { const k = (t * 2.4 + i / 7) % 1; o.visible = water > 0.9; const from = V(0.19, 0.13, 0).applyEuler(jug.rotation).add(jug.position); o.position.lerpVectors(from, p.copy(SEED), k); o.position.y = from.y - (from.y - SEED.y) * k * k }) }
        // ---------- the girl ----------
        { const come = ramp(t, UPON - 0.4, CARVE), near = spots[0].p.clone().addScaledVector(right, -0.34).addScaledVector(front, 0.16); girl.g.visible = t > UPON - 0.5; girl.g.position.copy(near).addScaledVector(right, -1.3 * (1 - come)).addScaledVector(front, 0.5 * (1 - come)); girl.g.position.setY(floor(girl.g.position.x, girl.g.position.z) + 0.03 * Math.abs(Math.sin(t * 11)) * (come < 1 ? 1 : 0)); const yay = hold(t, FUSE + 0.4, FUSE + 0.7, END, END + 1), work = hold(t, CARVE, CARVE + 0.15, CARVE + 1, CARVE + 1.15), light = hold(t, CARVE + 1.05, FUSE - 0.1, FUSE + 0.1, FUSE + 0.4); girl.g.rotation.y = FACE + lerp(1.7, 1.95, come) - 0.9 * yay; girl.g.position.y += 0.07 * Math.abs(Math.sin(t * 8)) * yay
          girl.arms[0].rotation.x = -0.9 * work - 2.7 * yay + 0.3 * Math.sin(t * 22) * work; girl.arms[1].rotation.x = -0.7 * (1 - yay) - 0.45 * light - 2.4 * yay; girl.g.rotation.x = 0.22 * Math.max(work, light); flame.scale.setScalar(1 + 0.12 * Math.sin(t * 19)) }
      },
    }
  },
})
