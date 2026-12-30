import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, blanket, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { ground } from '../ground'
import { birch } from '../models'
import { hush, local, woolly } from '../stage'

export const title = 'A year with a rake'
const MID: [number, number] = [-4.75, 11.5], WIDE = 18.6, DEEP = 7.4
/** The ground there has roads and ditches. A garden is softer, and lies on top of all that. */
function garden(floor: (x: number, z: number) => number) {
  const STEP = 0.3, X = -15.5, Z = 6.5, NX = 74, NZ = 36, raw = Array.from({ length: NX * NZ }, (_, i) => Math.max(0.06, floor(X + (i % NX) * STEP, Z + Math.floor(i / NX) * STEP))), box = (a: number[], r: number, f: (v: number[]) => number) => a.map((_, i) => { const v: number[] = [], x = i % NX, z = Math.floor(i / NX); for (let u = -r; u <= r; u++) for (let w = -r; w <= r; w++) v.push(a[Math.min(NZ - 1, Math.max(0, z + w)) * NX + Math.min(NX - 1, Math.max(0, x + u))]); return f(v) })
  const soft = box(box(raw, 1, (v) => Math.max(...v)), 2, (v) => v.reduce((s, n) => s + n, 0) / v.length)
  return (x: number, z: number) => { const u = Math.min(NX - 1.001, Math.max(0, (x - X) / STEP)), w = Math.min(NZ - 1.001, Math.max(0, (z - Z) / STEP)), i = Math.floor(u), j = Math.floor(w), a = j * NX + i, h = lerp(lerp(soft[a], soft[a + 1], u - i), lerp(soft[a + NX], soft[a + NX + 1], u - i), w - j), edge = Math.hypot((x - MID[0]) / (WIDE / 2), (z - 11.6) / (DEEP / 2)); return lerp(h + 0.16, Math.max(0.06, floor(x, z)) - 0.05, ramp(edge, 0.86, 1.02)) }
}

export default defineFinale({
  text: 'Where a forest has burnt, the silver birch is one of the first trees to come up again, all by itself. So the people of Umeå, after their fire, chose the right tree. In early autumn it turns yellow, and then somebody has to find the rake.',
  source: 'https://en.wikipedia.org/wiki/Betula_pendula',

  // Seven gardeners plant the name in birches. It turns green, and then gold, and one of them rakes up the first leaves into a neat little heap. One leaf is missing. It lands on his nose.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), y = garden(land.floor)
    const PLANT = 1.5, DONE = 7.2, CLAP = 7.7, GOLD = 10, RAKE = 10.9, NOSE = 13.7, SNEEZE = 14.55, END = 19.4
    hush(stage)
    const earth = new T.MeshStandardMaterial({ roughness: 0.95 }), field = blanket(root, earth, y, { at: [MID[0], 11.6], wide: WIDE, deep: DEEP, over: 0, rim: 18.7 })
    const name = onLand(stage, 'VÄSTERBOTTEN', y, { at: MID, wide: 14.7 }), GAP = 0.15
    // Each gardener has a stretch of the word, and works through it tree by tree.
    const TEAMS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10], [11]], trees = dots(name.strokes, GAP).map((d, i) => ({ p: name.put(d.x, d.y), letter: d.letter, i, u: d.x / name.wide + 0.5, at: 0 }))
    const crews = TEAMS.map((l, c) => { const own = trees.filter((t) => l.includes(t.letter)), from = c ? PLANT + 0.5 + 0.14 * c : 0.95; own.forEach((t, k) => (t.at = c || k > 1 ? lerp(c ? from : PLANT + 0.7, DONE - 0.4 * dice(c, 2), (k - (c ? 0 : 2)) / (own.length - 2)) : from + 0.75 * k)); return own })
    const N = trees.length, H = 0.5, wood = crowd(root, mould((g) => { birch(kit, g, 0, 0, 1, 0, 0, false).rotation.y = 0 }), N), crowns = crowd(root, mould((g) => { for (const [u, v, w, r] of [[0, 0.74, 0, 0.21], [0.13, 0.6, 0.06, 0.15], [-0.13, 0.62, -0.05, 0.15], [0.02, 0.6, -0.13, 0.12], [-0.02, 0.58, 0.13, 0.13], [0.01, 0.95, 0, 0.12]] as const) kit.mesh(g, new T.IcosahedronGeometry(r, 0), '#ffffff', u, v, w).scale.y = 1.15 }), N); wood.mesh.castShadow = crowns.mesh.castShadow = true
    const PER = 10, leaves = crowd(root, new T.CircleGeometry(0.052, 5).rotateX(-Math.PI / 2).scale(1.35, 1, 0.8), N * PER, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.8 })), GOLDS = ['#ffc928', '#f7b01e', '#ffdc55', '#ee9a22']; for (let i = 0; i < leaves.n; i++) leaves.tint(i, GOLDS[i % 4])

    // ---------- the gardeners ----------
    const COATS = ['#2f6f8f', '#c8553c', '#7a4fa8', '#e0a12c', '#3f7a4f', '#b0446a', '#3f6fd0'], S = 1.1, folk = COATS.map((c, i) => { const d = local(kit, root, c, { trousers: '#4a4238', hair: ['#c9c2b6', '#6d4630', '#d8a24a', '#3a2f2c'][i % 4], hat: i % 2 ? '#e8cf96' : undefined }); d.g.scale.setScalar(S); const spade = kit.live(d.arms[1], 0.02, -0.19, 0.02); spade.rotation.x = 1.15; kit.rod(spade, '#a87b49', [0, 0.14, 0], [0, -0.16, 0], 0.012); kit.box(spade, '#aab4bb', 0.075, 0.1, 0.012, 0, -0.25, 0); return { ...d, spade } })
    const boss = folk[0]; { const h = woolly(kit, boss.g, '#e2342e', '#ffd23f'); h.position.set(0, 0.47, -0.01) } const rake = kit.live(boss.g, 0.05, 0.24, 0.17); kit.rod(rake, '#a87b49', [0, 0.16, -0.1], [0, -0.22, 0.24], 0.012); kit.box(rake, '#a87b49', 0.22, 0.02, 0.02, 0, -0.22, 0.24); for (let i = 0; i < 7; i++) kit.box(rake, '#a87b49', 0.012, 0.035, 0.012, -0.09 + i * 0.03, -0.245, 0.24)
    kit.ball(boss.g, '#efb08c', 0.024, 0, 0.415, 0.093)
    // The neat little heap, and what is on top of it.
    const HEAP = V(MID[0] - 1.1, 0, 13.72).setY(y(MID[0] - 1.1, 13.72)), heap = kit.live(root); heap.position.copy(HEAP); for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt(dice(i, 1)), m = kit.mesh(heap, new T.CircleGeometry(0.05, 5).rotateX(-Math.PI / 2), GOLDS[i % 4], Math.cos(a) * r, 0.02 + 0.26 * (1 - r / 0.3) + 0.02 * dice(i, 2), Math.sin(a) * r); m.rotation.set((dice(i, 3) - 0.5) * 1.6, a, (dice(i, 4) - 0.5) * 1.6) } kit.cone(heap, '#e8a622', 0.27, 0.25, 0, 0, 0, 9)
    const one = kit.live(root); { const m = kit.mesh(one, new T.CircleGeometry(0.048, 6).rotateX(-Math.PI / 2), '#ffd23f'); m.scale.x = 1.35; (m.material as T.MeshStandardMaterial) = new T.MeshStandardMaterial({ color: '#ffd23f', side: T.DoubleSide }) ; m.userData.keep = true }
    // What comes down in the end is too much for one man.
    const mound = kit.live(root); mound.position.copy(HEAP); kit.ball(mound, '#f2ab20', 0.5, 0, 0, 0, 0.42, 0.45); for (let i = 0; i < 260; i++) { const a = i * 2.4, f = Math.sqrt(dice(i, 5)), m = kit.mesh(mound, new T.CircleGeometry(0.075, 5).rotateX(-Math.PI / 2), GOLDS[i % 4], Math.cos(a) * f * 0.52, 0.44 * Math.sqrt(Math.max(0, 1 - f * f)) + 0.012, Math.sin(a) * f * 0.47); m.rotation.set((dice(i, 6) - 0.5) * 1.3, a, (dice(i, 7) - 0.5) * 1.3) }

    const p = V(), w = V(), v = V(), q = new T.Quaternion(), e = new T.Euler(), sz = V(), c = new T.Color(), SPRING = new T.Color('#a8dc4a'), SUMMER = new T.Color('#3f9a3c'), AUTUMN = new T.Color('#ffc322'), RED = new T.Color('#f0922a'), soil = [new T.Color('#f3eef8'), new T.Color('#a98a68'), new T.Color('#86b95a'), new T.Color('#a5b45c')], STAND = V(HEAP.x + 0.62, 0, HEAP.z - 0.1)
    const first = crews[0], near: [number, number, number] = [first[0].p.x - 0.2, first[0].p.y + 0.35, first[0].p.z], mid: [number, number, number] = [MID[0], 0.9, 11.6], low: [number, number, number] = [HEAP.x + 0.35, HEAP.y + 0.42, HEAP.z - 0.1]
    const SEASON: Cue[] = beat(PLANT + 0.6, 0.3, 19, (i) => sound.note([60, 67, 64, 67, 62, 69, 65, 69, 59, 67, 62, 67, 60, 67, 64, 72, 71, 69, 67][i], { voice: 'wood', dur: 0.18, vol: 0.09 }))
    return {
      seconds: END,
      cues: [
        ...[0.35, 0.7].map((at): Cue => [at, () => sound.hiss({ from: 700, to: 250, dur: 0.16, vol: 0.16 })]), [crews[0][0].at, () => { sound.note(55, { voice: 'wood', dur: 0.2, vol: 0.2 }); sparks.burst(first[0].p, { n: 12, colors: ['#8a6a4c', '#a98a68'], up: 0.9, speed: 0.6, size: 0.03 }) }], ...SEASON, ...beat(PLANT + 0.6, 0.15, 37, (i) => sound.hiss({ from: 600 + 90 * (i % 4), to: 260, dur: 0.07, vol: 0.05 })),
        [CLAP, () => sound.hiss({ from: 2600, to: 900, dur: 0.07, vol: 0.25 })], [CLAP + 0.25, () => sound.hiss({ from: 2600, to: 900, dur: 0.07, vol: 0.25 })], ...beat(CLAP + 0.35, 0.09, 14, (i) => sound.note([60, 64, 67, 72, 76, 79, 84, 79, 84, 88, 91, 88, 91, 96][i], { voice: 'glass', dur: 0.6, vol: 0.055 })), ...beat(8.9, 0.9, 1, () => sound.tune('79:.5 75:1', { bpm: 130, voice: 'glass', vol: 0.09 })), [9.5, () => sound.tune('79:.5 75:1', { bpm: 130, voice: 'glass', vol: 0.05 })],
        [GOLD - 0.1, () => sound.hiss({ from: 400, to: 1300, dur: 1.5, vol: 0.09 })], chord(sound, GOLD, [45, 52, 57, 60, 64], { dur: 2.2, vol: 0.035 }), ...beat(RAKE + 0.35, 0.36, 5, () => sound.hiss({ from: 1500, to: 3200, dur: 0.24, vol: 0.09 })), ...beat(RAKE + 0.35, 0.36, 7, (i) => sound.note([69, 72, 71, 69, 67, 69, 64][i], { voice: 'wood', dur: 0.2, vol: 0.09 })),
        [NOSE - 0.55, () => sound.glide(1100, 420, { dur: 0.6, vol: 0.03 })], [NOSE + 0.15, () => sound.glide(260, 420, { dur: 0.3, vol: 0.06, type: 'triangle' })], [NOSE + 0.5, () => sound.glide(320, 620, { dur: 0.32, vol: 0.08, type: 'triangle' })],
        [SNEEZE, () => { sound.hiss({ from: 3200, to: 500, dur: 0.3, vol: 0.38 }); sound.glide(700, 180, { dur: 0.2, vol: 0.12, type: 'triangle' }) }], [SNEEZE + 0.15, () => sound.hiss({ from: 1800, to: 500, dur: 2, vol: 0.2 })], ...beat(SNEEZE + 0.2, 0.07, 18, (i) => sound.note(96 - i * 2, { voice: 'glass', dur: 0.4, vol: 0.035 })),
        [SNEEZE + 2.35, () => sound.note(76, { voice: 'wood', dur: 0.15, vol: 0.13 })], [SNEEZE + 2.65, () => sound.tune('67:.5 72:.5 76:.5 79:.5 76:.5 84:2', { bpm: 250, voice: 'wood', vol: 0.12 })], chord(sound, SNEEZE + 3.2, [48, 55, 60, 64, 67], { dur: 1.3 }),
      ],
      shots: [
        { at: 0, turn: 12, pitch: 17, near: 0.06, target: near }, { at: PLANT + 0.4, turn: 8, pitch: 20, near: 0.065, target: near }, { at: 4.2, turn: 2, pitch: 32, near: 0.26, target: [-8, 0.9, 11.4] }, { at: 6.7, turn: 0, pitch: 60, near: 0.4, target: mid }, { at: GOLD + 0.7, turn: 0, pitch: 60, near: 0.4, target: mid },
        { at: RAKE + 1, turn: 6, pitch: 15, near: 0.115, target: low }, { at: NOSE - 0.3, turn: 2, pitch: 12, near: 0.058, target: low }, { at: SNEEZE + 0.1, turn: 0, pitch: 12, near: 0.058, target: low }, { at: SNEEZE + 1.2, turn: -2, pitch: 40, near: 0.26, target: [HEAP.x, 1, 12.2] }, { at: SNEEZE + 2.2, turn: 2, pitch: 16, near: 0.095, target: [HEAP.x, HEAP.y + 0.5, HEAP.z] }, { at: SNEEZE + 3.2, turn: 0, pitch: 16, near: 0.095, target: [HEAP.x, HEAP.y + 0.5, HEAP.z] }, { at: END - 0.7, turn: 0, pitch: 60, near: 0.4, target: mid }, { at: END, turn: 0, pitch: 60, near: 0.4, target: mid },
      ],
      // Low winter light, a clear spring, high summer, and a yellow afternoon.
      light: (t) => { const warm = ramp(t, GOLD - 0.4, GOLD + 0.8); return { night: 0, sky: warm > 0.5 ? ['#6f8fc8', '#ffd9a0'] : ['#5fa8e0', '#dff2f4'], sun: warm > 0.5 ? '#ffd08a' : '#fff2d8', much: ramp(t, 1.4, 3) * (1 - ramp(t, END - 0.8, END)) * (1 - 0.8 * hop(t, GOLD - 0.4, GOLD + 0.8)) } },
      play(t) {
        field.spread(ramp(t, -0.6, 0.7)); earth.color.copy(soil[0]).lerp(soil[1], ramp(t, 0.5, 1.6)).lerp(soil[2], ramp(t, CLAP + 0.2, CLAP + 1.6)).lerp(soil[3], ramp(t, GOLD, GOLD + 1.2))
        trees.forEach(({ p: at, i, u, at: planted }) => {
          const k = part(t, planted, planted + 0.35), green = part(t, CLAP + 0.3 + u * 1.1, CLAP + 0.75 + u * 1.1), gold = ramp(t, GOLD + u * 0.9 + 0.3 * dice(i, 1), GOLD + 0.6 + u * 0.9 + 0.3 * dice(i, 1)), far = Math.hypot(at.x - HEAP.x, at.z - HEAP.z), drop = part(t, SNEEZE + 0.1 + far * 0.07, SNEEZE + 0.3 + far * 0.07), blow = SNEEZE + 0.1 + far * 0.07
          const sway = 0.05 * Math.sin(t * 2.2 + at.x * 1.4) * k + 0.22 * hold(t, blow - 0.1, blow + 0.05, blow + 0.1, blow + 0.9) * Math.sin((t - blow) * 16), size = H * (0.9 + 0.2 * dice(i, 2)); q.setFromEuler(e.set(sway * 0.4, dice(i, 3) * 6.28, sway)); wood.put(i, at, q, size * pop(k) * (k > 0 ? 1 : 0))
          crowns.put(i, at, q, green > 0 && drop < 1 ? sz.set(size, size * (0.3 + 0.7 * pop(green)), size).multiplyScalar(pop(green) * (1 - drop * drop)) : 0); c.copy(SPRING).lerp(SUMMER, ramp(t, CLAP + 1, GOLD - 0.4)).lerp(dice(i, 4) > 0.8 ? RED : AUTUMN, gold).multiplyScalar(0.92 + 0.16 * dice(i, 5)); crowns.mesh.setColorAt(i, c)
          for (let n = 0; n < PER; n++) {
            const id = i * PER + n, a = dice(id, 1) * 6.283, r = 0.24 * Math.sqrt(dice(id, 2)) * 0.6, early = id % 23 === 0, go = early ? GOLD + 0.8 + dice(id, 3) * 2.4 : blow + 0.1 * dice(id, 3), f = part(t, go, go + 1.1 + 0.7 * dice(id, 4)); if (f <= 0) { leaves.put(id, at, q, 0); continue }
            p.set(at.x + Math.cos(a) * r, 0, at.z + Math.sin(a) * r); const low2 = y(p.x, p.z) + 0.012 + 0.004 * n; p.y = lerp(at.y + size * (0.55 + 0.35 * dice(id, 5)), low2, f * (0.6 + 0.4 * f)); p.x += 0.14 * Math.sin(t * 5 + id) * (1 - f) * Math.min(1, f * 5); q.setFromEuler(e.set(f < 1 ? t * 5 + id : 0.14 * Math.sin(id), id, f < 1 ? t * 4 : 0)); leaves.put(id, p, q, 1)
          }
        }); wood.send(); crowns.send(); leaves.send()
        folk.forEach(({ g, arms, spade, gape }, i) => {
          const own = crews[i], n = own.findIndex((o) => o.at > t), cur = n < 0 ? own.length - 1 : n, b = own[cur], a = own[Math.max(0, cur - 1)], span = cur ? part(t, a.at, b.at) : 1, side = i % 2 ? 0.27 : -0.27, digs = t < DONE && (i > 0 ? t > own[0].at - 0.4 : true)
          p.lerpVectors(a.p, b.p, ramp(span, 0, 0.6)); p.x += side; p.z += 0.14; const quick = b.at - a.at, dig = i === 0 && t < PLANT + 0.5 ? Math.sin(t * 17) * hold(t, 0.1, 0.25, 0.85, 0.95) : Math.sin((span * 2 - 0.5) * Math.PI)
          // Afterwards they come round to the front and look at it.
          const off = ramp(t, DONE + 0.05, DONE + 0.85), rest = w.set(MID[0] + [0, -5.9, -4.6, 1.5, 2.8, 4.1, 5.4][i], 0, 13.05 + 0.12 * (i % 2)); if (i === 0) rest.set(HEAP.x + 1.1, 0, 13.4)
          p.lerp(rest, off); let turn = side > 0 ? -1.3 : 1.3, walk = digs ? 0.03 * Math.abs(Math.sin(t * 14 + i)) : off > 0 && off < 1 ? 0.05 * Math.abs(Math.sin(t * 13)) : 0; turn = lerp(turn, Math.PI * (i % 2 ? 1 : -1) * 0.9, off)
          let tilt = 0.12 * Math.max(0, dig) * (digs ? 1 : 0); spade.visible = t < DONE + 0.5; arms.forEach((m, s) => (m.rotation.x = digs ? -0.95 + 0.3 * dig * (quick < 0.6 ? 0.8 : 1) : -0.2 - 2.4 * hold(t, CLAP + 0.6 + i * 0.1, CLAP + 0.9 + i * 0.1, 9.2, 9.6) * (s ? 1 : 0)))
          if (i === 0) {
            const clap = hold(t, CLAP - 0.35, CLAP - 0.1, CLAP + 0.4, CLAP + 0.6); arms.forEach((m, s) => { m.rotation.x -= 1.2 * clap; m.rotation.z = (s ? 1 : -1) * clap * (-0.32 + 0.4 * Math.abs(Math.sin((t - CLAP) * Math.PI * 4))) })
            // The rake.
            const to = ramp(t, RAKE - 0.5, RAKE + 0.2), pull = hold(t, RAKE + 0.2, RAKE + 0.35, NOSE - 1.1, NOSE - 0.9), proud = ramp(t, NOSE - 0.95, NOSE - 0.65), tickle = hold(t, NOSE + 0.1, NOSE + 0.7, SNEEZE - 0.08, SNEEZE), achoo = hold(t, SNEEZE - 0.06, SNEEZE + 0.03, SNEEZE + 0.3, SNEEZE + 0.6); rake.visible = t > RAKE - 0.5; rake.position.z = 0.17 + 0.09 * Math.sin((t - RAKE) * 17.4) * pull; rake.rotation.x = 0.73 * proud; rake.position.x = 0.05 + 0.09 * proud; rake.position.y = 0.24 + 0.06 * proud; rake.position.z -= 0.03 * proud
            p.lerp(STAND, to); turn = lerp(turn, -Math.PI / 2 - 0.1, to); turn = lerp(turn, -0.12, proud); walk = to > 0 && to < 1 ? 0.04 * Math.abs(Math.sin(t * 13)) : 0; tilt = to > 0 ? 0.22 * pull - 0.34 * tickle + 0.5 * achoo : tilt; if (to > 0) arms.forEach((m, s) => { m.rotation.x = -1 + 0.25 * Math.sin((t - RAKE) * 17.4) * pull + (s ? 0.1 : 0.8) * proud; m.rotation.z = 0 }); gape(0.22 + 0.9 * tickle + 0.5 * achoo)
            const dug = part(t, SNEEZE + 2.3, SNEEZE + 2.6), under = part(t, SNEEZE + 0.6, SNEEZE + 1.1); if (under > 0) { p.lerp(HEAP, 1); turn = -0.05 + 0.35 * Math.sin((t - SNEEZE - 2.6) * 5) * dug; p.y = 0; arms[1].rotation.x = -2.7 * dug; arms[1].rotation.z = 0.4 * Math.sin(t * 10) * dug; rake.visible = false; tilt = 0 }
            g.visible = under <= 0 || dug > 0; g.userData.sink = under > 0 ? lerp(-0.5, 0.3, pop(dug)) : 0
          } else { gape(0.22 + 0.6 * hold(t, SNEEZE, SNEEZE + 0.3, END - 1, END)); if (t > SNEEZE + 2.4) { walk = 0.09 * Math.abs(Math.sin(t * 8 + i)); arms.forEach((m) => (m.rotation.x = -2.6)) } g.visible = t > own[0].at - 0.9; if (t < own[0].at) p.z += 1.2 * (1 - part(t, own[0].at - 0.9, own[0].at)) }
          p.y = y(p.x, p.z) + walk + (g.userData.sink ?? 0); g.position.copy(p); g.rotation.set(tilt, turn, 0, 'YXZ')
        })
        heap.visible = t > RAKE + 0.3; heap.scale.setScalar(Math.max(0.01, 0.35 + 0.65 * ramp(t, RAKE + 0.3, NOSE - 0.9)) * (t > RAKE + 0.3 ? 1 : 0.01)); const full = part(t, SNEEZE + 0.45, SNEEZE + 1.2); mound.visible = full > 0; mound.scale.setScalar(Math.max(0.01, 1.25 * ramp(full, 0, 1))); mound.rotation.y = 0.05 * Math.sin(t * 22) * hold(t, SNEEZE + 1.9, SNEEZE + 2.1, SNEEZE + 2.5, SNEEZE + 2.7)
        // One more leaf.
        const f = part(t, NOSE - 1.2, NOSE), n = boss.g.position, blown = part(t, SNEEZE, SNEEZE + 0.5); v.set(0, 0.415, 0.122).multiplyScalar(S).applyEuler(boss.g.rotation).add(n); p.copy(v).add(w.set(0.32 * Math.sin(f * 9) * (1 - f), 0.95 * (1 - f), 0.1 * (1 - f))); one.visible = f > 0 && blown < 1; one.position.copy(p).add(w.set(0.3 * blown, 0.5 * hop(blown, 0, 1), 1.2 * blown)); one.quaternion.setFromEuler(e.set(f < 1 ? 0.7 * Math.sin(f * 11) : 0.5 + boss.g.rotation.x, 0.3, (1 - f) * Math.cos(f * 9) + 8 * blown)); one.scale.setScalar(1)
      },
    }
  },
})
