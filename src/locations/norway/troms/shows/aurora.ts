import * as T from 'three'
import { hold, lerp, part, ramp } from '@/engine/ease'
import { mirror, veil, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, chord, ground } from '@/engine/stagecraft'
import { clear, face, grip, hand, winter, writer } from '../stage'

export const title = 'Do not wave at it'

export default defineFinale({
  text: 'When the northern lights were out, parents in northern Norway told their children to behave, because the lights could be dangerous. So the children ran outside and waved white cloths at them. That was supposed to make them dance.',
  source: 'https://www.bivrost.com/northern-lights-tales-from-the-far-north/',

  // A girl takes a sheet from grandmother's washing line and waves. The northern lights do as she does, and come down on the sea as the name. Then they want to wave too, and there is only one thing left on the line.
  show(stage) {
    const { kit, root, sound, sparks } = stage, TAKE = 1.5, WRITE = 2.9, WRITTEN = 10.2, STEAL = 11.1, WAVE = 12.2, DOOR = 14.4, OUT = 14.9, FALL = 15.4, SHUT = 16.9, END = 19.3
    clear(stage, [-6, 7, 16, 18.6]); const snow = winter(stage, '#dfe8f6')

    // ---------- a rock with a house, and the washing ----------
    const HOME = V(0.2, 0, 15.9), rock = kit.group(root), FLOOR = 0.3
    kit.disk(rock, '#59606c', 2.05, 0.3, HOME.x, -0.08, HOME.z, 1.9, 11).scale.z = 0.62; kit.disk(rock, '#eef3f9', 1.9, 0.09, HOME.x, FLOOR - 0.09, HOME.z, 1.82, 11).scale.z = 0.62
    const house = kit.group(root, HOME.x - 1.02, FLOOR, HOME.z - 0.1); house.rotation.y = 0.5; kit.house(house, '#b8432f', 0, 0, { w: 0.86, d: 0.95, h: 0.62, roof: '#e6edf5', door: false }); kit.box(house, '#fff8ec', 0.31, 0.5, 0.03, 0.12, 0, 0.48); const hall = kit.box(house, kit.lit('#ffc766'), 0.25, 0.46, 0.035, 0.12, 0, 0.482), door = kit.live(house, 0, 0, 0.505); hall.userData.keep = true; kit.box(door, '#3f6b57', 0.25, 0.46, 0.025, 0.125, 0, 0); kit.ball(door, '#e2b04a', 0.016, 0.21, 0.23, 0.02)
    const beam = kit.halo(root, '#ffc766', 1.6, HOME.x - 0.75, FLOOR + 0.35, HOME.z + 0.55, { always: true, strength: 0.6 })
    const A = V(HOME.x - 0.38, FLOOR + 0.86, HOME.z - 0.52), B = V(HOME.x + 1.5, FLOOR + 0.86, HOME.z - 0.42), line = (k: number, out = V()) => out.lerpVectors(A, B, k).setY(A.y - 0.09 * 4 * k * (1 - k)); for (const e of [A, B]) { kit.rod(rock, '#7a5a42', [e.x, FLOOR - 0.05, e.z], [e.x, e.y + 0.04, e.z], 0.022); kit.box(rock, '#7a5a42', 0.03, 0.03, 0.22, e.x, e.y, e.z) } kit.tube(rock, '#d8d2c4', Array.from({ length: 9 }, (_, i) => line(i / 8).toArray() as [number, number, number]), 0.007)
    for (const [k, c] of [[0.1, '#33638c'], [0.18, '#33638c'], [0.88, '#e9b23b']] as const) { const s = kit.live(root); s.position.copy(line(k)); kit.box(s, c, 0.06, 0.16, 0.02, 0, -0.17, 0); kit.box(s, c, 0.11, 0.05, 0.02, 0.025, -0.2, 0) }
    // Red woollen long johns, with a button at the back.
    const johns = kit.live(root), HANG = line(0.7), legs = [-1, 1].map((s) => { const l = kit.live(johns, s * 0.055, -0.15, 0); kit.box(l, '#d8352c', 0.085, 0.27, 0.03, 0, -0.27, 0); kit.box(l, '#f4e9d8', 0.09, 0.035, 0.034, 0, -0.285, 0); return l }); kit.box(johns, '#d8352c', 0.2, 0.16, 0.034, 0, -0.16, 0); kit.box(johns, '#f4e9d8', 0.205, 0.03, 0.038, 0, -0.03, 0); kit.box(johns, '#b8281f', 0.11, 0.075, 0.04, 0, -0.14, 0); kit.ball(johns, '#ffffff', 0.012, 0, -0.085, 0.024)

    // ---------- the two people ----------
    const girl = hand(kit, root, '#f2c230', { trousers: '#33405a', hair: '#c9a25a', hat: '#d8573c' }, 0.86), SPOT = V(HOME.x + 0.62, FLOOR, HOME.z + 0.32), gran = hand(kit, root, '#7a4a6c', { skirt: '#4a4048', scarf: '#f0e6d2' }, 1), STEP = house.localToWorld(V(0.2, 0, 0.72))
    const NX = 9, NY = 7, cloth = new T.PlaneGeometry(1, 1, NX, NY), linen = new T.Mesh(cloth, new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 0.8, emissive: '#9fb8d8', emissiveIntensity: 0.25 })); linen.userData.keep = linen.userData.ghost = true; linen.frustumCulled = false; root.add(linen)

    // ---------- the light ----------
    const name = ground(stage, 'TROMS', { at: [5.9, 0.07, 12.2], wide: 12.2 }), S = name.strokes, pen = writer(S, WRITE, WRITTEN, 0), COLS = 44, curtain = veil(root, S.length + 1, COLS), sea = mirror(root, 18.4), glow = new T.MeshBasicMaterial({ color: '#8cff8a', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), foot = S.map((s) => band(name.group, [s], [0], glow, { half: 0.05, z: 0.004 })), soft = new T.MeshBasicMaterial({ color: '#12a02c', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), rim = S.map((s) => band(name.group, [s], [0], soft, { half: 0.1, z: 0.002 }))
    const total = S.length * COLS, low = V(), high = V(), a = V(), b = V(), c = V(), w = V(), GREEN: Tint = [0.12, 1, 0.22], back = V(0, 0.95, -0.35)
    const hands = (t: number) => { const d = pen.far(t), p = pen.at(d); return { x: p.x * 0.13, y: p.y * 0.3 } }, held = (t: number) => hold(t, TAKE, TAKE + 0.3, DOOR + 0.35, DOOR + 0.5)
    const ether = (t: number) => { const u = t * 1.2; return V(1.5 * Math.sin(u) + 1.15 * Math.sin(t * 4.6), 0.3 * Math.sin(t * 9), 0) }
    const UPTHERE = V(2.6, 2.75, 14.3), mid: [number, number, number] = [5.3, 0.4, 13.3]
    const singing = [62, 69, 74, 76, 81, 78, 83, 86]
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 300, to: 500, dur: 3, vol: 0.05 })], chord(sound, 0.3, [38, 50, 57], { dur: 3, vol: 0.035 }), [TAKE, () => sound.hiss({ from: 900, to: 2000, dur: 0.3, vol: 0.1 })],
        ...Array.from({ length: 21 }, (_, i): Cue => [WRITE - 0.4 + i * 0.37, () => { sound.hiss({ from: 700, to: 1700, dur: 0.25, vol: 0.05 }); sound.glide(300 + 40 * (i % 5), 520 + 60 * (i % 7), { dur: 0.45, vol: 0.03 }) }]),
        ...S.map((s, i): Cue => [pen.when(pen.starts[i]) + 0.1, () => { sound.note(singing[i % 8], { voice: 'glass', dur: 1.2, vol: 0.1 }); sound.note(singing[i % 8] - 12, { voice: 'organ', dur: 0.4 + s.long * 0.5, vol: 0.05 }) }]),
        chord(sound, WRITTEN, [38, 50, 57, 62, 66], { dur: 2.2, vol: 0.05 }), [WRITTEN, () => sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 240, voice: 'bell', vol: 0.09 })],
        [STEAL, () => sound.glide(500, 1500, { dur: 0.9, type: 'triangle', vol: 0.05 })], [STEAL + 0.75, () => sound.note(79, { voice: 'wood', dur: 0.08, vol: 0.2 })], ...[0, 1, 2, 3].map((i): Cue => [WAVE + 0.1 + i * 0.52, () => { sound.glide(i % 2 ? 620 : 420, i % 2 ? 420 : 620, { dur: 0.45, vol: 0.07 }); sound.note([74, 78, 81, 78][i], { voice: 'glass', dur: 0.5, vol: 0.07 }) }]),
        [DOOR, () => { sound.glide(220, 330, { dur: 0.35, type: 'sawtooth', vol: 0.03 }); sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.3 }) }], ...[4, 3, 2, 1, 0].map((_, i): Cue => [OUT + i * 0.07, () => sound.note(81 - i * 5, { voice: 'wood', dur: 0.07, vol: 0.14 })]),
        [FALL, () => sound.glide(900, 300, { dur: 0.6, vol: 0.06 })], [FALL + 0.65, () => { sound.note(41, { voice: 'wood', dur: 0.15, vol: 0.2 }); sound.hiss({ from: 700, to: 300, dur: 0.15, vol: 0.12 }) }], ...[0, 1, 2].map((i): Cue => [16 + i * 0.2, () => sound.note(52, { voice: 'wood', dur: 0.05, vol: 0.12 })]),
        [SHUT, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.4 }); sparks.burst(STEP.clone().setY(FLOOR + 0.9), { n: 12, colors: ['#ffffff'], up: 0.3, speed: 0.5, size: 0.03 }) }], [SHUT + 0.45, () => { sound.tune('74:.5 78:.5 81:.5 86:2.5', { bpm: 300, voice: 'glass', vol: 0.1 }); [38, 50, 57, 62, 66, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.6, vol: 0.05 })) }],
      ],
      shots: [{ at: 0, turn: 6, pitch: 3, near: 0.115, target: [HOME.x + 0.4, 1.55, HOME.z] }, { at: WRITE - 0.4, turn: 6, pitch: 3, near: 0.115, target: [HOME.x + 0.6, 1.55, HOME.z] }, { at: WRITE + 1.6, turn: 0, pitch: 27, near: 0.24, target: [2.4, 0.9, 14] }, { at: 6.6, turn: 0, pitch: 42, near: 0.295, target: mid }, { at: WRITTEN + 0.7, turn: 0, pitch: 43, near: 0.295, target: mid }, { at: WAVE - 0.1, turn: -4, pitch: 18, near: 0.17, target: [1.7, 1.45, 15] }, { at: DOOR - 0.2, turn: -4, pitch: 18, near: 0.17, target: [1.7, 1.45, 15] }, { at: FALL + 0.2, turn: -8, pitch: 13, near: 0.095, target: [HOME.x + 0.1, 0.85, HOME.z] }, { at: SHUT + 0.1, turn: -8, pitch: 13, near: 0.095, target: [HOME.x + 0.1, 0.85, HOME.z] }, { at: SHUT + 1.15, turn: 0, pitch: 43, near: 0.295, target: mid }, { at: END, turn: 0, pitch: 43, near: 0.295, target: mid }],
      light: (t) => ({ night: 0.95, sky: ['#071233', '#1d4a5e'], sun: '#9fd8d0', dim: 0.75, much: 0.9 * hold(t, 0, 1.2, END - 0.8, END) }),
      play(t) {
        snow.value = 0; curtain.time.value = t; const off = (x: number) => 1 - hold(t, OUT + 0.3 * (0.5 - x / 4.6), OUT + 0.12 + 0.3 * (0.5 - x / 4.6), SHUT + 0.4 + 0.12 * (0.5 + x / 4.6), SHUT + 0.6 + 0.12 * (0.5 + x / 4.6)), far = pen.far(t), flash = 1 + 0.8 * Math.max(0, 1 - Math.abs(t - WRITTEN - 0.2) / 0.5) + 0.7 * Math.max(0, 1 - Math.abs(t - SHUT - 0.7) / 0.6)
        // ---------- the curtain: first a bow over the islands, then stroke by stroke down on the water ----------
        const sway = ether(t)
        S.forEach((s, i) => {
          const come = pen.when(pen.starts[i]), done = part(far, pen.starts[i], pen.starts[i] + s.long); foot[i].shown(done * s.long); rim[i].shown(done * s.long)
          for (let j = 0; j <= COLS; j++) {
            const u = j / COLS, g = (i * COLS + j) / total, arrive = part(t, lerp(come, pen.when(pen.starts[i] + s.long), u) - 0.75, lerp(come, pen.when(pen.starts[i] + s.long), u) + 0.12), k = arrive * arrive * (3 - 2 * arrive), p = s.at(u)
            const far2 = 1 - ramp(t, WRITTEN - 1.5, WRITTEN); a.set(lerp(-8, 17, g), 2.7 + 1.3 * Math.sin(g * Math.PI) + 0.3 * Math.sin(g * 21 + t * 1.6), 2.5 + 1.1 * Math.sin(g * 13 + t * 0.9)).add(w.copy(sway).multiplyScalar(ramp(t, WRITE - 1.1, WRITE - 0.4)))
            name.put(p.x + 0.012 * Math.sin(t * 3 + j * 0.5), p.y, 0, b); low.lerpVectors(a, b, k); low.y += 1.5 * k * (1 - k)
            high.copy(low).add(c.set(0.25 * Math.sin(g * 9 + t), 2.4, 0)).lerp(w.copy(low).addScaledVector(back, 0.85 + 0.16 * Math.sin(t * 4 + p.x * 3)), k)
            const mauve = 0.5 + 0.5 * Math.sin(g * 11 + t * 0.7), seen = lerp(0.85 * ramp(t, 0.1, 1.2) * Math.max(far2, 0.001), 0.62 * flash, k) * off(p.x); curtain.put(i * (COLS + 1) + j, low, high, [GREEN[0] + 0.25 * mauve, GREEN[1] - 0.2 * mauve, GREEN[2] + 0.25 * mauve], seen)
          }
        })
        glow.opacity = Math.min(1, 0.72 * flash) * off(0); soft.opacity = 0.75 * off(0)
        // ---------- a finger of light that wants to wave as well ----------
        const go = ramp(t, STEAL, STEAL + 0.75), lifted = ramp(t, STEAL + 0.75, WAVE), wag = Math.sin((t - WAVE) * 6) * hold(t, WAVE, WAVE + 0.25, DOOR, DOOR + 0.25), finger = hold(t, STEAL, STEAL + 0.3, OUT - 0.05, OUT + 0.08), from = name.put(2.05, 0.34)
        const drop = part(t, FALL, FALL + 0.65), head = V(SPOT.x + 0.02, FLOOR + 0.5, SPOT.z + 0.02); johns.position.copy(HANG).lerp(UPTHERE, lifted); johns.position.x += 0.62 * wag; johns.position.y += 0.12 * Math.abs(wag); if (drop > 0) { johns.position.lerpVectors(UPTHERE, head, drop); johns.position.x += 0.35 * Math.sin(drop * 9) * (1 - drop); johns.position.y = lerp(UPTHERE.y, head.y, drop ** 1.6) }
        johns.scale.setScalar(lerp(1.15, 2.5, lifted) * lerp(1, 0.5, drop)); johns.rotation.set(drop >= 1 ? -0.15 : 0, 0, -0.5 * wag + 0.05 * Math.sin(t * 2) + 0.3 * Math.sin(drop * 9) * (1 - drop)); legs.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * 0.12 * lifted - 0.7 * Math.sin((t - WAVE) * 6 - 0.9) * hold(t, WAVE, WAVE + 0.25, DOOR, DOOR + 0.25) + (drop >= 1 ? (i ? 0.5 : -0.5) : 0); l.rotation.x = drop >= 1 ? -0.25 : 0 })
        const tip = go < 1 ? a.lerpVectors(from, HANG, go) : a.copy(johns.position); for (let j = 0; j <= COLS; j++) { const u = j / COLS; b.copy(from).lerp(tip, 0.5); b.y += 1.7; low.copy(from).multiplyScalar((1 - u) ** 2).addScaledVector(b, 2 * u * (1 - u)).addScaledVector(tip, u * u); low.y += 0.08 * Math.sin(u * 14 - t * 6) - 0.05; high.copy(low); high.y += 0.55 * (1 - 0.55 * u); curtain.put(S.length * (COLS + 1) + j, low, high, [0.2, 1, 0.3], 0.95 * finger) }
        curtain.send(); sea.time.value = t; sea.color.value.setRGB(0.15, 1, 0.3); sea.power.value = 0.5 * hold(t, 0.3, 2, END - 0.8, END) * (0.35 + 0.65 * off(0))

        // ---------- the girl conducts ----------
        const h = hands(t), hold2 = held(t), work = hold(t, WRITE - 0.9, WRITE - 0.5, WRITTEN, WRITTEN + 0.6), warm = t < WRITE ? 1 : 0, beat = Math.sin(t * 8.5), hx = (warm * 0.17 * Math.sin(t * 4.6) + (1 - warm) * h.x) * work, hy = (1 - warm) * h.y * work, near = ramp(t, TAKE - 1.2, TAKE - 0.25) * (1 - ramp(t, TAKE + 0.2, WRITE - 0.6)), hide = hold(t, DOOR + 0.1, DOOR + 0.35, SHUT + 0.2, SHUT + 0.5)
        girl.g.position.copy(SPOT).lerp(V(line(0.42).x, FLOOR, line(0.42).z + 0.24), near); girl.g.position.y += 0.07 * Math.max(0, beat) * work + 0.1 * Math.abs(Math.sin(t * 10)) * (hold(t, WRITTEN, WRITTEN + 0.2, STEAL + 0.4, STEAL + 0.7) + hold(t, SHUT + 0.5, SHUT + 0.7, END, END + 1)); girl.g.rotation.set(0, Math.PI - 0.35 + 2.6 * hide - 0.5 * hold(t, STEAL + 0.3, STEAL + 0.7, DOOR, DOOR + 0.2), -0.25 * hx * 3)
        const grab = V(line(0.42).x, line(0.42).y - 0.02, line(0.42).z), up = V(girl.g.position.x + hx * 1.3, girl.g.position.y + 0.62 + hy * 0.5, girl.g.position.z - 0.1), top = t < TAKE ? grab : grab.clone().lerp(up, ramp(t, TAKE, TAKE + 0.5)), wide = lerp(0.5, 0.42, ramp(t, TAKE, TAKE + 0.5)), P = cloth.attributes.position, slow = (d: number) => { const m = hands(t - d); return t - d < WRITE ? 0.17 * Math.sin((t - d) * 4.6) * work * 1.3 : m.x * 1.3 * work }
        for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX - 0.5, v = j / NY, free = ramp(t, TAKE, TAKE + 0.5); P.setXYZ(j * (NX + 1) + i, top.x + u * wide + (slow(v * 0.3) - hx * 1.3) * free * v * 1.4 + 0.05 * v * Math.sin(t * 8.5 - v * 4) * work, top.y - v * 0.52 + 0.14 * v * v * work * (0.5 + 0.5 * Math.sin(t * 8.5 - 1)) - (v < 0.1 ? 0.03 * (1 - 4 * u * u) : 0), top.z + (0.03 + 0.05 * work) * v * Math.sin(u * 11 + t * 6 + v * 3) - 0.16 * v * work) } P.needsUpdate = true; cloth.computeVertexNormals()
        // As soon as the door moves, it is behind her back.
        linen.visible = hold2 > 0.4 || t < TAKE + 0.3; girl.arms.forEach((m, i) => { if (t > TAKE - 0.35 && t < DOOR + 0.35) { m.rotation.set(0, 0, 0); girl.g.updateMatrixWorld(true); w.set(top.x + (i ? -1 : 1) * wide * 0.46, top.y - 0.02, top.z); grip(m, girl.g.worldToLocal(w)) } else { m.quaternion.identity(); m.scale.set(1, 1, 1); m.rotation.set(0.7 * hide - 0.2 - 2.4 * hold(t, SHUT + 0.6, SHUT + 0.8, END, END + 1), 0, 0) } })

        // ---------- and grandmother opens the door ----------
        const open = hold(t, DOOR, DOOR + 0.3, SHUT - 0.12, SHUT), step = hold(t, DOOR + 0.15, DOOR + 0.6, SHUT - 0.5, SHUT - 0.1); door.rotation.y = -1.9 * open; hall.visible = open > 0.02; (beam.material as T.SpriteMaterial).opacity = 0.55 * open
        gran.g.visible = step > 0; gran.g.position.copy(house.localToWorld(V(0.12, 0, 0.3))).lerp(STEP, step); gran.g.position.y = FLOOR; gran.g.scale.setScalar(1.02); const looks = hold(t, DOOR + 0.6, DOOR + 0.9, 15.2, 15.5); if (t < SHUT - 0.5) { face(gran.g, lerp(SPOT.x, SPOT.x + 1.5, looks), lerp(SPOT.z, SPOT.z - 3, looks)) } else gran.g.rotation.y = 0.5 + Math.PI
        gran.g.rotation.x = 0.1 * hold(t, 15.85, 16, 16.4, 16.5); gran.arms.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.set(0.1 - 1.25 * (i ? hold(t, 15.85, 16, 16.35, 16.5) : 0) + 0.25 * (i ? Math.sin(t * 26) * hold(t, 15.95, 16, 16.3, 16.4) : 0), 0, s * 0.75 * (1 - (i ? hold(t, 15.85, 16, 16.35, 16.5) : 0))) })
      },
    }
  },
})
