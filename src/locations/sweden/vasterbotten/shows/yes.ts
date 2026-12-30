import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, onLand } from '@/engine/stagecraft'
import { ground } from '../ground'
import { bubble, heart, mark } from '../models'
import { HATS, hush, local, woolly } from '../stage'

export const title = 'Everybody breathes in'
const MID: [number, number] = [13.95, 9.75], YAW = 54

export default defineFinale({
  text: 'Saying yes on the way in is not only a northern habit. The oldest report we know of is in a book about Greenland from 1765: the women there said yes like that too. In the north of Sweden the breath alone will do. Please hold on to your hat.',
  source: 'https://en.wikipedia.org/wiki/Ingressive_sound',

  // A visitor asks where this is. Twelve people breathe in a yes, one after the other, and the snow on the sea ice goes with it. Then the visitor tries it too, and is much too good at it.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), y = (x: number, z: number) => Math.max(land.floor(x, z), 0.06)
    const S = 1.35, name = onLand(stage, 'VÄSTERBOTTEN', y, { at: MID, wide: 11.6, yaw: YAW }), q = new T.Quaternion(), e = new T.Euler(), p = V(), a = V(), face = (YAW * Math.PI) / 180
    hush(stage, (x, z) => { const v = V(x - MID[0], 0, z - MID[1]).applyAxisAngle(V(0, 1, 0), -face); return Math.abs(v.x) < 6.6 && v.z > -1.6 && land.height(x, z) < 0.05 })
    // ---------- the sea has frozen, and it has snowed on it ----------
    const cover = (r: number, c: string, over: number) => { const pos: number[] = [], ix: number[] = [], N = 60; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { let u = 3 + (i / N) * 16.5, v = -6 + (j / N) * 25; const k = Math.min(1, r / Math.hypot(u, v)); u *= k; v *= k; pos.push(u, over, v); if (i < N && j < N) { const o = i * (N + 1) + j; ix.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1) } } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.receiveShadow = true; m.userData.keep = m.userData.ghost = true; root.add(m) }
    cover(18.95, '#f4eef8', 0.055)
    // One pen for each letter, so that each breath uncovers its own.
    const deep = new T.MeshStandardMaterial({ color: '#1b3f96', roughness: 0.2, side: T.DoubleSide }), shine = new T.MeshStandardMaterial({ color: '#3f7fd6', roughness: 0.15, side: T.DoubleSide }), put = (u: number, v: number, z: number) => name.put(u, v, z)
    const LETTERS = Array.from({ length: 12 }, (_, i) => { const own = name.strokes.filter((s) => s.letter === i), starts: number[] = []; let long = 0; for (const s of own) { starts.push(long); long += s.long } const xs = own.flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)); return { own, long, mid: (Math.min(...xs) + Math.max(...xs)) / 2, ice: band(root, own, starts, deep, { half: 0.105, z: 0.012, put }), core: band(root, own, starts, shine, { half: 0.055, z: 0.018, put }), bits: own.flatMap((s, k) => dots([s], 0.075).map((d, n, all) => ({ ...d, at: (starts[k] + ((n + 0.5) / all.length) * s.long) / long }))) } })
    const START = [1.7, 3.5, ...Array.from({ length: 10 }, (_, i) => 5.1 + i * 0.44)], LONG = 0.62, TRY = 12.2, PLOP = 13.9, LAST = 15.7, END = 18.4
    const flakes = crowd(root, new T.IcosahedronGeometry(0.062, 0), LETTERS.reduce((s, l) => s + l.bits.length, 0) + 260, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }))
    flakes.mesh.castShadow = true

    // ---------- the twelve, and one from somewhere else ----------
    const COATS = ['#8a3b52', '#2f6f8f', '#c8553c', '#3f7a4f', '#5a4fa0', '#d08a2f', '#2f3f8f', '#b0446a', '#4f8f8a', '#9a5a3a', '#6f5fb0', '#33606f'], back = 1.02
    const folk = COATS.map((c, i) => { const d = local(kit, root, c, i % 3 === 1 ? { skirt: '#3a3f5c', hair: '#d9c08a' } : { hair: ['#6d4630', '#c9c2b6', '#d8a24a', '#3a2f2c'][i % 4] }), at = name.put(LETTERS[i].mid - (i ? 0 : 0.05), back + 0.05 * (i % 2)); d.g.position.copy(at); d.g.rotation.y = face; d.g.scale.setScalar(S * (0.94 + 0.12 * dice(i, 4))); return { ...d, at } })
    const guest = local(kit, root, '#ff7a2a', { trousers: '#2f3a55', hair: '#4a3024' }), stand = name.put(-5.78, back - 0.12); guest.g.position.copy(stand); guest.g.scale.setScalar(S)
    kit.box(guest.g, '#2f8fb0', 0.17, 0.2, 0.1, 0, 0.15, -0.13); kit.box(guest.g, '#1f6f8c', 0.13, 0.08, 0.05, 0, 0.17, -0.19); kit.rod(guest.g, '#ffd23f', [-0.1, 0.38, -0.13], [0.1, 0.38, -0.13], 0.03)
    const map = kit.live(guest.g, 0, 0.27, 0.2); map.rotation.x = -0.9; kit.box(map, '#fffdf4', 0.22, 0.004, 0.15); kit.box(map, '#9ccf8f', 0.09, 0.006, 0.12, -0.04, 0, 0); kit.box(map, '#7fb8e0', 0.07, 0.006, 0.12, 0.055, 0, 0); kit.box(map, '#e2342e', 0.02, 0.009, 0.02, -0.03, 0, 0.01)
    const cap = woolly(kit, root, '#ffffff', '#1267a8'), hats = folk.map((_, i) => woolly(kit, root, ...HATS[i % HATS.length])), ask = bubble(kit, root, mark(kit, '#c22f4b')), love = kit.live(root); { const h = heart(kit, love, 0.09, '#f0486a'); h.position.y = 0.1 } ask.rotation.y = love.rotation.y = face
    // What a very good yes looks like from outside.
    const man = kit.live(root); man.position.copy(stand); man.rotation.y = face; man.scale.setScalar(S); const body = kit.live(man), head = kit.live(man, 0, 0.44, 0); kit.ball(body, '#ffffff', 0.215, 0, 0.15, 0, 0.19); kit.ball(body, '#f6f3fb', 0.165, 0, 0.275, 0, 0.105)
    const mask = kit.live(head); kit.ball(mask, '#ffffff', 0.128, 0, 0, 0.004); for (const s of [-1, 1]) kit.ball(mask, '#2a2230', 0.016, s * 0.042, 0.03, 0.12); kit.cone(mask, '#ff8a2a', 0.02, 0.13, 0, 0, 0.12, 8).rotation.x = Math.PI / 2; const scarf = kit.ring(body, '#ff7a2a', 0.11, 0.03, 0, 0.352, 0); scarf.rotation.x = Math.PI / 2
    const sayYes = (at: number, i: number, vol = 0.16): Cue[] => [[at, () => sound.hiss({ from: 500 + 40 * i, to: 3600, dur: LONG * 0.8, vol })], [at + LONG * 0.78, () => sound.note(50 + [0, 3, 5, 7, 10, 12][i % 6] + (i > 5 ? 2 : 0), { voice: 'wood', dur: 0.12, vol: 0.13 })]]
    const mouthOf = (i: number, out: T.Vector3) => out.set(0, 0.4, 0.11).multiplyScalar(S).applyAxisAngle(V(0, 1, 0), face).add(folk[i].at), gulp = V(0, 0.42, 0.11).multiplyScalar(S).applyAxisAngle(V(0, 1, 0), face).add(stand)
    const near = name.put(-5.25, 0.86).setY(0.42).toArray(), mid = name.put(0, 0.2).setY(0.2).toArray(), left = name.put(-4.9, 0.72).setY(0.62).toArray(), tower = name.put(-5.1, 0.72).setY(0.85).toArray()
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.glide(300, 520, { dur: 0.28, vol: 0.07, type: 'triangle' })], [0.8, () => sound.glide(330, 640, { dur: 0.3, vol: 0.07, type: 'triangle' })], ...START.flatMap((at, i) => sayYes(at, i)),
        [START[0] + LONG, () => sound.note(84, { voice: 'glass', vol: 0.05 })], [2.9, () => sound.glide(420, 800, { dur: 0.32, vol: 0.08, type: 'triangle' })],
        ...beat(5.1, 0.88, 6, (i) => { for (const n of [[45, 52], [41, 48], [48, 55], [43, 50], [45, 52], [43, 50]][i]) sound.note(n, { voice: 'organ', dur: 0.85, vol: 0.035 }) }), ...beat(5.1, 0.44, 11, (i) => sound.note([69, 72, 76, 72, 77, 76, 72, 71, 74, 76, 79][i], { voice: 'glass', dur: 0.5, vol: 0.06 })),
        chord(sound, 10.2, [48, 55, 60, 64, 67], { dur: 1.5 }), [11.2, () => sound.glide(300, 560, { dur: 0.3, vol: 0.07, type: 'triangle' })],
        [TRY, () => sound.hiss({ from: 260, to: 4200, dur: PLOP - TRY, vol: 0.34 })], [TRY, () => sound.glide(110, 700, { dur: PLOP - TRY, vol: 0.05 })],
        [PLOP, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.hiss({ from: 900, to: 200, dur: 0.4, vol: 0.2 }); sparks.burst(gulp, { n: 46, colors: ['#ffffff', '#eef2ff'], up: 1.5, speed: 1.6, size: 0.05 }) }], ...beat(PLOP + 0.5, 0.17, 4, (i) => sound.note(79 - i * 3, { voice: 'wood', dur: 0.1, vol: 0.07 })),
        ...sayYes(LAST, 2, 0.26), [LAST + 0.55, () => { sparks.burst(gulp, { n: 20, colors: ['#ffffff'], up: 0.7, speed: 1, size: 0.035 }); sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'glass', vol: 0.1 }) }], chord(sound, LAST + 0.6, [48, 60, 64, 67, 72], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: YAW + 6, pitch: 15, near: 0.1, target: near }, { at: 2.6, turn: YAW + 2, pitch: 24, near: 0.115, target: name.put(-5.2, 0.45).setY(0.3).toArray() }, { at: 4.4, turn: YAW, pitch: 28, near: 0.145, target: name.put(-4.7, 0.4).setY(0.3).toArray() }, { at: 6.6, turn: YAW - 4, pitch: 38, near: 0.3, target: name.put(-1.8, 0.2).setY(0.2).toArray() }, { at: 9.6, turn: YAW, pitch: 46, near: 0.35, target: mid }, { at: 10.7, turn: YAW, pitch: 46, near: 0.35, target: mid },
        { at: TRY - 0.1, turn: YAW + 4, pitch: 22, near: 0.16, target: left }, { at: PLOP - 0.5, turn: YAW - 2, pitch: 24, near: 0.17, target: left }, { at: PLOP + 0.4, turn: YAW + 2, pitch: 14, near: 0.135, target: tower }, { at: LAST + 0.9, turn: YAW + 5, pitch: 13, near: 0.125, target: tower }, { at: END - 0.5, turn: YAW, pitch: 45, near: 0.35, target: mid }, { at: END, turn: YAW, pitch: 45, near: 0.35, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#5b74d0', '#ffc2c0'], sun: '#ffe0cc', much: 0.6 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        let n = 0
        LETTERS.forEach((l, i) => {
          const at = START[i], k = part(t, at + 0.12, at + LONG * 0.85); l.ice.shown(k * l.long); l.core.shown(k * l.long); mouthOf(i, a)
          for (const b of l.bits) { const go = at + 0.12 + b.at * (LONG * 0.73), f = part(t, go - 0.05, go + 0.26); if (f > 0 && f < 1) { name.put(b.x + (dice(n, 1) - 0.5) * 0.2, b.y + (dice(n, 2) - 0.5) * 0.2, 0, p).lerp(a, f * f); p.y += 0.22 * hop(f, 0, 1) } flakes.put(n++, p, q.setFromEuler(e.set(n, t * 9, 0)), f > 0 && f < 1 ? (1.5 - f) * (0.7 + 0.7 * dice(n, 3)) : 0) }
        })
        // Everything loose for miles around.
        for (let i = 0; i < 260; i++) { const go = TRY + 0.15 + 1.1 * dice(i, 1), f = part(t, go, go + 0.5); if (f > 0 && f < 1) { name.put(-5.8 + 6 * dice(i, 2) ** 1.4 + 0.4, 0.9 - 2.2 * dice(i, 3), 0, p).lerp(gulp, f * f); p.y += 0.5 * hop(f, 0, 1) } flakes.put(n++, p, q.setFromEuler(e.set(i, t * 9, 0)), f > 0 && f < 1 ? (1.6 - f) * (0.6 + 0.9 * dice(i, 4)) : 0) }
        flakes.send()
        folk.forEach(({ g, arms, gape, at }, i) => {
          const b = hold(t, START[i], START[i] + 0.18, START[i] + LONG * 0.8, START[i] + LONG) + 0.85 * hold(t, LAST, LAST + 0.16, LAST + LONG * 0.8, LAST + LONG), late = t > PLOP, pull = hold(t, TRY + 0.2, TRY + 0.7, PLOP - 0.1, PLOP + 0.2), cheer = hold(t, LAST + 0.7, LAST + 0.9, END - 0.4, END)
          g.rotation.set(-0.34 * b, face - (i < 2 || (t > 10.8 && t < LAST) ? 1 : 0) * lerp(0, i ? 0.75 : 1.05, i < 2 ? hold(t, 0, 0.2, START[i], START[i] + 0.25) + hold(t, 10.8, 11.2, LAST - 0.2, LAST) : hold(t, 10.8, 11.2, LAST - 0.2, LAST)), 0.22 * pull + 0.03 * Math.sin(t * 2 + i), 'YXZ'); g.position.copy(at); g.position.y += 0.05 * b + 0.1 * cheer * Math.abs(Math.sin(t * 8 + i)); g.scale.set(S * (1 + 0.1 * b), S, S * (1 + 0.22 * b))
          gape(b > 0.05 ? b : late && t < LAST ? 0.55 : 0.18); arms.forEach((m, s) => (m.rotation.x = late && t < LAST - 0.2 ? -2.7 : -0.5 * b - 2.4 * cheer * (s ? 1 : 0.4)))
          // The hat stays until somebody breathes in harder than its owner can hold it.
          const go = TRY + 0.35 + 0.075 * i, f = part(t, go, go + 0.65), h = hats[i]; a.set(0, 0.47, -0.01).multiplyScalar(S).applyEuler(g.rotation).add(g.position)
          p.copy(stand); p.y += (0.58 + 0.07 * i) * S; p.x += 0.05 * Math.sin(i * 1.7) * (1 + 0.1 * i); p.z += 0.03 * Math.cos(i * 2.3); p.x += 0.006 * i * i * 0.5 * Math.sin(t * 2.2) * ramp(t, PLOP, PLOP + 0.5) * 0.4
          h.position.lerpVectors(a, p, f * f * (3 - 2 * f)); h.position.y += (0.4 + 0.1 * (i % 3)) * hop(f, 0, 1); h.rotation.set(f > 0 && f < 1 ? f * 12 : 0, face, f >= 1 ? 0.12 * Math.sin(i * 2) : f * 6 * (f < 1 ? 1 : 0)); h.scale.setScalar(S)
        })
        const big = ramp(t, TRY - 0.25, TRY + 0.3) * (1 - part(t, PLOP - 0.05, PLOP + 0.1)), startle = hop(t, START[0] + 0.5, START[0] + 0.85) + hop(t, START[1] + 0.5, START[1] + 0.85), snowed = part(t, PLOP - 0.12, PLOP + 0.15), free = ramp(t, LAST + 0.3, LAST + 0.55)
        guest.g.rotation.set(-0.42 * big + 0.14 * hold(t, 0.2, 0.5, START[0], START[0] + 0.2), face + lerp(0.95, 0.15, ramp(t, 4.9, 5.6)) * (1 - ramp(t, TRY - 0.4, TRY)) + 0.5 * Math.sin((t - 5.6) * 1.2) * hold(t, 5.6, 6.2, 10, 11), 0, 'YXZ'); guest.g.position.copy(stand); guest.g.position.y += 0.16 * startle; guest.g.scale.set(S * (1 + 0.2 * big), S, S * (1 + 0.35 * big)); guest.gape(big > 0.05 ? 0.4 + big : startle > 0 ? 0.8 : t > PLOP ? 0.6 : 0.25)
        guest.arms.forEach((m, s) => { m.rotation.x = -1.25 + 0.9 * big; if (t > LAST + 0.4 && s) m.rotation.x = -2.6; m.rotation.z = (s ? 1 : -1) * 0.8 * big }); map.visible = t < TRY - 0.1
        cap.position.set(0, 0.47, -0.01).multiplyScalar(S).applyEuler(guest.g.rotation).add(guest.g.position); cap.position.y += 0.12 * startle; cap.rotation.y = guest.g.rotation.y; cap.scale.setScalar(S)
        man.visible = snowed > 0; body.scale.setScalar(Math.max(0.01, pop(snowed))); mask.visible = free < 0.98; mask.scale.setScalar(Math.max(0.01, pop(snowed) * (1 - free))); mask.position.z = 0.3 * free
        const asks = hold(t, 0.35, 0.55, START[0] - 0.05, START[0] + 0.1) + hold(t, 2.75, 2.95, START[1] - 0.05, START[1] + 0.1), back2 = hold(t, 11, 11.2, TRY - 0.2, TRY - 0.05); ask.position.copy(back2 > 0 ? folk[0].at : stand); ask.position.y += 0.78 * S; ask.visible = asks + back2 > 0.02; ask.scale.setScalar(Math.max(0.01, 1.5 * pop(asks + back2)))
        const l = hold(t, LAST + 0.8, LAST + 1.1, END - 0.3, END); love.visible = l > 0.02; love.position.copy(folk[0].at); love.position.y += 0.72 * S; love.scale.setScalar(Math.max(0.01, 1.2 * l * (1 + 0.1 * Math.sin(t * 9))))
      },
    }
  },
})
