import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { P3 } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { clear, grip, isTall, seen, spelt } from '../stage'

export const title = 'No carrots in the pot'

export default defineFinale({
  text: 'Sodd is what people in Trøndelag eat at weddings and confirmations: mutton in a clear broth, with meatballs that usually taste of ginger and nutmeg. Carrots and potatoes belong to it, but the proper way is to boil them on their own and let them in at the table.',
  source: 'https://en.wikipedia.org/wiki/Sodd',

  // A whole parish rolls meatballs, grandmother stirs, and the soup spells. Then a small boy means well with a carrot.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), TIP = 1.9, STIR = 3.3, DONE = 9.7, RUN = 10.7, PLOP = 12.3, SCOOP = 13.7, OUTSIDE = 15.4, CHEER = 16.0, END = 19.3
    const C = V(15.1, 1.62, 3.7), R = tall ? 2.75 : 3.45, D = R + 1.45, RIM = 0.46, SOUP = 0.36, STEP = 0.2; clear(stage, [C.x - D, C.z - D, C.x + D, C.z + D - 0.6])
    const feast = kit.live(root); feast.position.copy(C)

    // ---------- a floor of planks, and a pot that is nearly as big ----------
    kit.disk(feast, '#7d5836', D, 0.5, 0, -0.56, 0, D, 48); kit.disk(feast, '#5b4030', D - 0.12, 1.6, 0, -2.1, 0, D - 0.12, 32); for (let i = 0; i < 24; i++) { const z = -D + (i + 0.5) * ((2 * D) / 24), w = Math.sqrt(Math.max(0, (D - 0.03) ** 2 - z * z)); kit.box(feast, ['#b98a5a', '#ad7f50', '#c29463'][i % 3], w * 2, 0.06, (2 * D) / 24 - 0.025, 0, -0.06, z) }
    kit.lathe(feast, '#2e3036', [[R - 0.12, -0.02], [R + 0.1, 0.02], [R + 0.14, 0.2], [R + 0.05, RIM - 0.06], [R + 0.13, RIM], [R + 0.02, RIM + 0.03], [R - 0.06, RIM - 0.02], [R - 0.1, 0.1]], 0, 0, 0, 72)
    // The rim is chest high on a farmer, so everybody has a step to stand on.
    kit.lathe(feast, '#a5794c', [[R + 0.78, 0], [R + 0.78, STEP], [R + 0.16, STEP], [R + 0.16, 0]], 0, 0, 0, 72)
    const broth = new T.MeshStandardMaterial({ color: '#e0a02e', roughness: 0.18, metalness: 0.05, emissive: '#7a4408', emissiveIntensity: 0.35 }); kit.disk(feast, broth, R - 0.03, 0.05, 0, SOUP - 0.05, 0, R - 0.03, 60)
    // Lamps on strings, behind the pot where they are in nobody's way.
    const POLES = 7, pole = (i: number): P3 => { const a = Math.PI * (1.04 + (0.92 * i) / (POLES - 1)); return [Math.cos(a) * (D - 0.15), 1.75, Math.sin(a) * (D - 0.15)] }; for (let i = 0; i < POLES; i++) { const [x, y, z] = pole(i); kit.rod(feast, '#f2efe8', [x, 0, z], [x, y, z], 0.02); if (i < POLES - 1) { const [u, , w] = pole(i + 1), line = Array.from({ length: 9 }, (_, k): P3 => [lerp(x, u, k / 8), y - 0.32 * Math.sin((k / 8) * Math.PI), lerp(z, w, k / 8)]); kit.tube(feast, '#5b4030', line, 0.007); line.slice(1, 8).forEach((p, k) => { kit.ball(feast, kit.lit(['#ffd27a', '#fff0c0'][k % 2]), 0.032, p[0], p[1] - 0.03, p[2]); if (k % 2) kit.halo(feast, '#ffc36a', 0.5, p[0], p[1] - 0.03, p[2], { strength: 0.5 }) }) } }

    // ---------- the parish ----------
    const COATS = ['#c8553d', '#3f6f9a', '#e0b04a', '#5b7a4a', '#8a4a6a', '#3f8f8a', '#f4efe3', '#b5432f'], P = tall ? 15 : 19, people = Array.from({ length: P }, (_, i) => {
      const a = lerp(-0.86, 3.14 + 0.86 - 0.35, i / (P - 1)), g = doll(kit, feast, COATS[(i * 3) % 8], { skirt: i % 2 ? ['#24365c', '#7a2f2a', '#2f5f4a'][i % 3] : undefined, trousers: '#33405a', scarf: i % 4 === 1 ? '#f4efe3' : undefined, hair: ['#6d4630', '#d9b36a', '#2b2024', '#a8481f', '#c9cacc'][i % 5] }), arms = [-1, 1].map((s) => limb(kit, g, COATS[(i * 3) % 8], s)); if (i % 2) kit.box(g, '#fbf8ef', 0.13, 0.15, 0.02, 0, 0.04, 0.12); g.scale.setScalar(1.12); g.position.set(Math.cos(a) * (R + 0.42), STEP, Math.sin(a) * (R + 0.42))
      const tray = kit.live(g, 0, 0.28, 0.2); kit.box(tray, '#c79a63', 0.24, 0.015, 0.15); for (const s of [-1, 1]) kit.box(tray, '#a5794c', 0.24, 0.03, 0.012, 0, 0, s * 0.072); return { g, arms, tray, a, i, face: Math.atan2(-Math.cos(a), -Math.sin(a)) }
    })
    const gran = doll(kit, feast, '#7a2f2a', { skirt: '#24365c', scarf: '#f4efe3', hair: '#c9cacc' }), big = 1.75, grips = [-1, 1].map((s) => limb(kit, gran, '#7a2f2a', s)); kit.box(gran, '#fbf8ef', 0.17, 0.2, 0.02, 0, 0.03, 0.13); kit.ball(gran, '#e2b04a', 0.018, 0, 0.32, 0.075); for (const s of [-1, 1]) kit.ring(gran, '#3a3f4c', 0.026, 0.005, s * 0.034, 0.435, 0.092); gran.scale.setScalar(big); const GZ = -R - 0.55; gran.position.set(-0.35, STEP, GZ); const brows = [-1, 1].map((s) => { const b = kit.live(gran, s * 0.036, 0.472, 0.088); kit.box(b, '#a9aaa8', 0.036, 0.008, 0.012); return b })
    const ladle = kit.live(feast); kit.rod(ladle, '#b98a5a', [0, 0, 0.1], [0, 0, 4.6], 0.03); kit.mesh(ladle, new T.SphereGeometry(0.23, 18, 9, 0, TAU, Math.PI / 2, Math.PI / 2), new T.MeshStandardMaterial({ color: '#a5733f', roughness: 0.8, side: T.DoubleSide }), 0, 0.06, 0)

    // ---------- the vegetables have a pot of their own ----------
    const root0 = (g: T.Object3D) => { const c = kit.cone(g, '#f07a1e', 0.075, 0.36, 0, 0, 0, 10); c.rotation.x = Math.PI; for (let i = 0; i < 3; i++) kit.ring(g, '#d8641a', 0.06 - i * 0.015, 0.004, 0, -0.07 - i * 0.075, 0).rotation.x = Math.PI / 2; for (const [x, z] of [[0, 0], [0.03, 0.01], [-0.03, 0.01], [0, -0.03]]) kit.rod(g, '#4f9a3a', [x * 0.4, 0, z * 0.4], [x * 2.2, 0.15, z * 2.2], 0.011) }
    const OWN = V(1.45, 0, GZ - 0.02), side = kit.group(feast, OWN.x, STEP, OWN.z); kit.lathe(side, '#2e3036', [[0, 0.16], [0.2, 0.16], [0.25, 0.26], [0.23, 0.42], [0.26, 0.44], [0.22, 0.44], [0.2, 0.3], [0, 0.3]], 0, 0, 0, 24); kit.disk(side, '#bcd9d2', 0.215, 0.02, 0, 0.37, 0); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; kit.rod(side, '#2e3036', [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], [Math.cos(a) * 0.17, 0.2, Math.sin(a) * 0.17], 0.02) } for (const [x, z] of [[-0.09, 0.05], [0.05, -0.1]]) kit.ball(side, '#e6cf8a', 0.07, x, 0.4, z, 0.055)
    { const g = kit.group(side, -0.1, 0.47, -0.08); g.rotation.set(0.5, 0, 0.5); root0(g) } const flame = kit.live(side); for (let i = 0; i < 4; i++) kit.cone(flame, kit.lit(i % 2 ? '#ffb02e' : '#ff7a2a'), 0.045, 0.14, Math.cos(i * 1.6) * 0.07, 0, Math.sin(i * 1.6) * 0.07, 6)
    const carrot = kit.live(feast); root0(carrot); const boy = kit.person(feast, 0, 0, 0, { coat: '#4f9fd0', trousers: '#7a4a2c', hair: '#e3b85a', size: 0.95 })

    // ---------- meatballs ----------
    const name = onLand(stage, spelt(tall), () => C.y + SOUP, { at: [C.x, C.z + 0.12], wide: tall ? 3.75 : 5.95 }), left = -name.wide / 2, balls = dots(name.strokes, tall ? 0.118 : 0.132).map((d, i) => ({ to: name.put(d.x, d.y).sub(C), k: (d.x - left) / name.wide, i, r: (R - 0.35) * Math.sqrt(0.06 + 0.94 * dice(i, 1)), a: dice(i, 2) * TAU, who: people[i % P] })), N = balls.length
    const meat = crowd(root, new T.IcosahedronGeometry(tall ? 0.066 : 0.064, 2), N, new T.MeshStandardMaterial({ roughness: 0.75 })); balls.forEach((_, i) => meat.tint(i, ['#5d3019', '#6b3a1f', '#54290f'][i % 3])); meat.mesh.castShadow = true
    const FAT = 70, fat = crowd(root, new T.CircleGeometry(0.075, 16).rotateX(-Math.PI / 2), FAT, new T.MeshBasicMaterial({ color: '#ffd873', transparent: true, opacity: 0.35, depthWrite: false })), herbs = crowd(root, mould((g) => kit.box(g, '#4f8f2f', 0.035, 0.008, 0.02)), 60), steam = crowd(root, new T.SphereGeometry(0.2, 22, 14), 16, new T.MeshBasicMaterial({ color: '#fff6e4', transparent: true, opacity: 0.055, depthWrite: false }))
    const bowls = crowd(root, mould((g) => { kit.lathe(g, '#fbf8ef', [[0, 0], [0.05, 0], [0.085, 0.055], [0.078, 0.055], [0, 0.04]], 0, 0, 0, 14); kit.disk(g, '#e0a02e', 0.075, 0.004, 0, 0.045, 0); for (let i = 0; i < 3; i++) kit.ball(g, '#5d3019', 0.018, Math.cos(i * 2.1) * 0.035, 0.05, Math.sin(i * 2.1) * 0.035); kit.box(g, '#f07a1e', 0.03, 0.012, 0.018, 0.0, 0.052, 0.0) }), P)

    /** How far the soup has turned. */
    const turned = (t: number) => { const x = Math.max(0, t - STIR), l = DONE - STIR; return 2.7 * (x < 1 ? (x * x) / 2 : x - 0.5) - (x > 1 ? 2.35 * (Math.min(x, l) - 1) ** 2 / (2 * (l - 1)) + Math.max(0, x - l) * 2.35 : 0) - Math.max(0, x - l) * 0.35 }
    const p = V(), q = new T.Quaternion(), a = V(), b = V(), UP = V(0, 1, 0), hands = V(-0.35, STEP + 0.36 * big, GZ + 0.3), FALL = V(1.05, SOUP, -R + 0.62), blade = V(), mat = new T.Matrix4(), start = V(R + 0.35, 0, -0.9)
    const wide: [number, number, number] = [C.x, C.y + 0.35, C.z + 0.25], scene: [number, number, number] = [C.x + 0.65, C.y + 0.62, C.z - R + 0.1], maker = people[P - 3], at0 = maker.g.position.clone().add(C)
    const WALTZ = ['67:1 71:1 74:1', '76:1 74:.5 71:.5 67:1', '69:1 72:1 76:1', '74:1.5 72:.5 69:1']
    return {
      seconds: END,
      cues: [
        ...beat(0.25, 0.24, 7, (i) => sound.note(i % 2 ? 57 : 60, { voice: 'wood', dur: 0.06, vol: 0.12 })), [TIP, () => sound.hiss({ from: 1400, to: 700, dur: 0.6, vol: 0.09 })], ...beat(TIP + 0.4, 0.045, 26, (i) => sound.glide(300 + 50 * (i % 5), 620 + 60 * (i % 4), { dur: 0.06, vol: 0.05 })),
        ...beat(STIR, 0.9, 7, (i) => { sound.tune(WALTZ[i % 4], { bpm: 200, voice: 'brass', vol: 0.045 }); [43, 50, 59].forEach((n) => sound.note(n + [0, 0, 2, 2][i % 4], { voice: 'organ', dur: 0.85, vol: 0.032 })) }), ...beat(STIR, 0.45, 14, (i) => sound.hiss({ from: i % 2 ? 380 : 520, to: i % 2 ? 560 : 340, dur: 0.42, vol: 0.075 })), ...beat(6.1, 0.12, 29, (i) => sound.note(67 + [0, 4, 7, 12, 7, 4][i % 6] + (i > 14 ? 5 : 0), { voice: 'glass', dur: 0.12, vol: 0.04 })),
        [DONE, () => sound.tune('74:.5 79:.5 83:1.5', { bpm: 230, voice: 'glass', vol: 0.08 })], chord(sound, DONE, [43, 55, 59, 62, 67], { dur: 1.3 }), ...beat(RUN + 0.1, 0.13, 11, (i) => sound.note(i % 2 ? 76 : 79, { voice: 'wood', dur: 0.04, vol: 0.08 })),
        [PLOP, () => { sound.glide(500, 130, { dur: 0.16, vol: 0.16 }); sound.hiss({ from: 900, to: 400, dur: 0.3, vol: 0.12 }); sparks.burst(FALL.clone().add(C), { n: 16, colors: ['#f0b84a', '#ffd873', '#e0a02e'], up: 1.5, speed: 0.7, size: 0.04 }) }], [PLOP + 0.35, () => { for (const n of [58, 61, 64]) sound.note(n, { voice: 'organ', dur: 0.7, vol: 0.06 }); sound.hiss({ from: 700, to: 2600, dur: 0.4, vol: 0.1 }) }],
        [SCOOP - 0.1, () => sound.tune('55:1 54:1 53:1.5', { bpm: 190, voice: 'wood', vol: 0.12 })], [SCOOP + 0.6, () => sound.hiss({ from: 600, to: 1200, dur: 0.4, vol: 0.08 })], [OUTSIDE, () => { sound.glide(420, 180, { dur: 0.12, vol: 0.13 }); sound.note(79, { voice: 'bell', dur: 0.6, vol: 0.07, delay: 0.12 }) }],
        [CHEER + 0.3, () => { perform('golden', 'bola'); sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.085 }) }], chord(sound, CHEER + 0.3, [43, 55, 59, 62, 67, 71], { dur: 2.4 }), ...beat(CHEER + 0.4, 0.1, 10, (i) => sound.note(93 + (i * 5) % 7, { voice: 'glass', dur: 0.1, vol: 0.05 })),
      ],
      shots: seen(tall, [
        { at: 0, turn: 34, pitch: 25, near: 0.05, target: [at0.x + 0.15, at0.y + 0.33, at0.z] }, { at: TIP - 0.2, turn: 30, pitch: 27, near: 0.062, target: [at0.x + 0.3, at0.y + 0.3, at0.z] }, { at: TIP + 1.3, turn: 10, pitch: 40, near: 0.2, high: 0.19, target: wide }, { at: 6, turn: 0, pitch: 50, near: 0.195, high: 0.19, target: wide }, { at: DONE, turn: 0, pitch: 54, near: 0.18, high: 0.175, target: wide }, { at: RUN + 0.2, turn: 0, pitch: 54, near: 0.17, high: 0.175, target: wide },
        { at: PLOP - 0.2, turn: 8, pitch: 30, near: 0.088, target: scene }, { at: SCOOP, turn: 6, pitch: 29, near: 0.078, target: scene }, { at: OUTSIDE + 0.35, turn: 4, pitch: 28, near: 0.078, target: scene }, { at: CHEER + 1.5, turn: 0, pitch: 52, near: 0.178, high: 0.18, target: wide }, { at: END, turn: 0, pitch: 51, near: 0.185, high: 0.185, target: wide },
      ]),
      light: (t) => ({ night: 0.52 * hold(t, 0, 1, END - 0.8, END), sky: ['#4f6fb0', '#ffbf86'], sun: '#ffb268', much: 0.85 * hold(t, 0, 0.7, END - 0.8, END) }),
      play(t) {
        feast.visible = true; const gasp = hold(t, PLOP + 0.15, PLOP + 0.35, SCOOP + 0.2, SCOOP + 0.6), cheer = hold(t, CHEER, CHEER + 0.25, END - 0.6, END - 0.2), spin = -turned(t)
        people.forEach(({ g, arms, tray, i, face }) => {
          const tip = hold(t, TIP + 0.02 * i, TIP + 0.3 + 0.02 * i, TIP + 1.1, TIP + 1.4), roll = 1 - ramp(t, TIP - 0.2, TIP), holds = 1 - ramp(t, TIP + 1.4, TIP + 1.8), sway = 0.09 * Math.sin((t - STIR) * 3.5 + i * 0.4) * hold(t, STIR, STIR + 0.6, DONE, DONE + 0.4)
          g.rotation.set(0.16 * tip - 0.22 * gasp, lerp(face, Math.atan2(FALL.x - g.position.x, FALL.z - g.position.z), hold(t, PLOP, PLOP + 0.3, OUTSIDE, CHEER)), sway, 'YXZ'); g.position.y = STEP + 0.05 * Math.abs(Math.sin(t * 7 + i)) * cheer + 0.07 * hop(t, PLOP + 0.15, PLOP + 0.4)
          tray.visible = holds > 0.02; tray.scale.setScalar(Math.max(0.01, holds)); tray.rotation.x = 0.95 * tip; arms.forEach((m, k) => { m.scale.setScalar(1); m.rotation.set(-1.25 * holds + 0.22 * Math.sin(t * 19 + k * Math.PI) * roll * holds - 2.3 * gasp - 1.9 * cheer - 0.1 * Math.sin(t * 8 + i) * cheer, 0, (k ? 1 : -1) * (0.05 + 0.35 * gasp - 0.2 * holds)) })
        })
        for (let i = 0; i < P; i++) { const { g } = people[i]; g.updateMatrix(); p.set(0, 0.43 + 0.05 * Math.sin(t * 8 + i), 0.24).applyMatrix4(g.matrix).add(C); bowls.put(i, p, q.identity(), 1.15 * pop(part(t, CHEER + 0.02 * i, CHEER + 0.3 + 0.02 * i)) * (t > CHEER ? 1 : 0)) } bowls.send()

        // Every ball has been on somebody's tray, has gone round with the others, and finds its place when the soup calms down.
        for (const { to, k, i, r, a: a0, who } of balls) {
          const born = TIP + 0.3 + 0.5 * dice(i, 5), f = part(t, born, born + 0.4), home = STIR + 2.4 + 3.0 * k + 0.35 * dice(i, 6), h = smooth(part(t, home, home + 0.95)), w = a0 + spin * (1.15 - 0.1 * r); a.set(Math.cos(w) * r, SOUP, Math.sin(w) * r)
          if (f < 1) { who.g.updateMatrix(); b.set(0.09 * ((i % 7) / 3 - 1), 0.33, 0.2 + 0.05 * ((i % 3) - 1)).applyMatrix4(who.g.matrix); p.lerpVectors(b, a, f); p.y += 0.55 * hop(f, 0, 1) } else { p.lerpVectors(a, to, h); p.y = SOUP + 0.012 + 0.012 * Math.sin(t * 3 + i * 1.7) + 0.05 * Math.exp(-Math.max(0, t - PLOP) * 2) * (t > PLOP ? Math.sin((t - PLOP) * 13 - p.distanceTo(FALL) * 4) : 0) }
          meat.put(i, p.add(C), q.setFromAxisAngle(UP, i), 1)
        } meat.send()
        for (let i = 0; i < FAT; i++) { const r = (R - 0.2) * Math.sqrt(dice(i, 11)), w = dice(i, 12) * TAU + spin * (1.2 - 0.12 * r); p.set(Math.cos(w) * r, SOUP + 0.004, Math.sin(w) * r).add(C); fat.put(i, p, q.identity(), 0.4 + 1.1 * dice(i, 13)) } fat.send()
        for (let i = 0; i < herbs.n; i++) { const r = (R - 0.2) * Math.sqrt(dice(i, 21)), w = dice(i, 22) * TAU + spin * (1.2 - 0.12 * r); p.set(Math.cos(w) * r, SOUP + 0.01, Math.sin(w) * r).add(C); herbs.put(i, p, q.setFromAxisAngle(UP, i + w), 1) } herbs.send()
        for (let i = 0; i < steam.n; i++) { const k = (t * 0.22 + dice(i, 31)) % 1; p.set((dice(i, 32) - 0.5) * R * 1.5 + 0.2 * Math.sin(k * 5 + i), SOUP + 0.1 + 1.7 * k, (dice(i, 33) - 0.5) * R * 1.3 - 0.4).add(C); steam.put(i, p, q.identity(), Math.sin(k * Math.PI) * (0.8 + 1.4 * k)) } steam.send()

        // Grandmother has one ladle for everything.
        const stir = hold(t, STIR - 0.5, STIR, DONE - 0.9, DONE - 0.2), w = -1.2 + spin, dip = ramp(t, SCOOP, SCOOP + 0.5), lift = ramp(t, SCOOP + 0.55, SCOOP + 0.95), carry = ramp(t, SCOOP + 0.85, OUTSIDE - 0.3), back = ramp(t, OUTSIDE + 0.15, OUTSIDE + 0.75); blade.set(-1.0, 0.95, -R + 1.0); a.set(Math.cos(w) * 1.15, SOUP - 0.02, Math.sin(w) * 0.75 - 0.5); blade.lerp(a, stir); a.copy(FALL).add(V(0, 0.02, 0)); blade.lerp(a, dip); blade.y += 0.62 * lift; a.set(OWN.x, 1.16, OWN.z + 0.1); blade.lerp(a, carry); blade.lerp(b.set(-1.0, 0.95, -R + 1.0), back)
        const turn = lerp(0.35 * Math.sin(w) * stir, Math.atan2(blade.x - gran.position.x, 1.5), dip); gran.rotation.set(0.12 * stir * Math.sin(w) + 0.06, turn, 0, 'YXZ'); gran.position.y = STEP + 0.1 * hop(t, PLOP + 0.2, PLOP + 0.45); brows.forEach((e, i) => { const cross = hold(t, PLOP + 0.4, PLOP + 0.6, OUTSIDE, OUTSIDE + 0.4); e.rotation.z = (i ? 1 : -1) * (0.5 * cross - 0.12); e.position.y = 0.472 - 0.006 * cross }); gran.updateMatrix()
        hands.set(0.02, 0.3, 0.2).applyMatrix4(gran.matrix); a.subVectors(hands, blade); ladle.position.copy(blade); mat.lookAt(hands, blade, UP); ladle.quaternion.setFromRotationMatrix(mat); const pour = hold(t, OUTSIDE - 0.25, OUTSIDE - 0.02, OUTSIDE + 0.1, OUTSIDE + 0.4); ladle.rotateZ(1.6 * pour)
        const inv = gran.matrix.clone().invert(); grips.forEach((m, i) => { b.copy(blade).addScaledVector(a, i ? 0.93 : 1.03).applyMatrix4(inv); grip(m, b) })

        // He only wanted to help.
        const run = part(t, RUN, PLOP - 0.35), ang = lerp(-0.42, -1.13, run), rr = R + 0.48; boy.g.position.set(Math.cos(ang) * rr, STEP + 0.12 * hop(t, PLOP - 0.3, PLOP), Math.sin(ang) * rr); boy.g.visible = t > RUN - 0.4; if (run === 0) boy.g.position.lerp(start.set(D - 0.1, 0, -1.0), 1 - ramp(t, RUN - 0.4, RUN)); boy.g.rotation.y = lerp(Math.PI + 0.5, Math.atan2(FALL.x - boy.g.position.x, FALL.z - boy.g.position.z), ramp(run, 0.85, 1)); boy.walk(t * 17, run > 0 && run < 1 ? 0.8 : 0); if (t > PLOP - 0.4) { const sorry = hold(t, PLOP + 0.4, PLOP + 0.7, CHEER, CHEER + 0.3); boy.armL.rotation.x = boy.armR.rotation.x = -2.5 * hold(t, PLOP - 0.4, PLOP - 0.15, PLOP + 0.05, PLOP + 0.4) - 2.6 * cheer; boy.armL.rotation.z = -1.9 * sorry; boy.armR.rotation.z = 1.9 * sorry; boy.head.rotation.x = 0.35 * sorry } else boy.armR.rotation.x = -1.5
        const drop = part(t, PLOP - 0.22, PLOP), into = part(t, OUTSIDE - 0.05, OUTSIDE + 0.12); carrot.visible = t > RUN - 0.4; boy.g.updateMatrix()
        if (drop <= 0) { carrot.position.set(0.1, 0.42 + 0.25 * hold(t, PLOP - 0.4, PLOP - 0.22, END, END + 1), 0.16).applyMatrix4(boy.g.matrix); carrot.rotation.set(0.5, boy.g.rotation.y, 0) } else if (t < SCOOP + 0.52) { a.set(0.1, 0.6, 0.2).applyMatrix4(boy.g.matrix); carrot.position.lerpVectors(a, FALL, drop); carrot.position.y += 0.25 * hop(drop, 0, 1) + (drop >= 1 ? 0.07 * boing(t, PLOP, 11, 1.6) + 0.02 : 0); carrot.rotation.set(1.25 * drop, 0.6 + 0.25 * Math.sin(t * 1.6), 1.1 * drop + 0.12 * Math.sin(t * 4) * drop) } else { a.copy(blade).add(V(0, 0.14, 0)); b.set(OWN.x + 0.07, 0.7, OWN.z + 0.05); carrot.position.lerpVectors(a, b, into); carrot.rotation.set(lerp(1.25, 0.25, into), 0.6, lerp(1.1, -0.35, into)); if (into >= 1) carrot.position.y += 0.02 * Math.sin(t * 5) + 0.1 * boing(t, OUTSIDE + 0.12, 14, 5) }
        flame.scale.set(1, 1 + 0.25 * Math.sin(t * 17), 1)
        const up = ramp(t, -0.01, 0.01) * (1 - ramp(t, END - 0.35, END)); for (const m of [meat, fat, herbs, steam, bowls]) m.mesh.visible = up > 0
      },
    }
  },
})
