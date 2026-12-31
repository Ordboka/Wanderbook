import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { SPOT } from '../land'
import { TREE, WIDE, clear, county, repaint, sheet } from '../stage'

export const title = 'Apple blues'

export default defineFinale({
  text: 'Around Gvarv, in the middle of Telemark, they grow apples, sweet cherries and sour cherries, and even grapes for wine, which is unusual this far north. Not far away, at Notodden, they grow blues. One of the two is ripe in September.',
  source: 'https://en.wikipedia.org/wiki/Gvarv',

  // When the band at Notodden plays loud enough, the apples fall off the trees. They want to dance, and lie down in a new pattern at every chord: an apple, of course, and a guitar, and then the name, but backwards.
  // A string breaks. He tunes, he takes his time, and then comes the right chord.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; clear(stage, [-8, -2, 9, 10])
    const BEAT = 0.5, ONE = 3, TWO = 5, THREE = 7, SNAP = 8.75, NAME = 11, CLOSE = 13.4, WORM = 14.6, FAR = 16.7, END = 19.2
    const land = county(stage), floor = land.ground, name = sheet(stage, land), town = V(SPOT.notodden.x, 0, SPOT.notodden.z); town.y = floor(town.x, town.z)
    const TREES = Array.from({ length: 34 }, (_, i) => { const x = lerp(-6.6, 8.4, ((i % 17) + 0.5 + 0.6 * (dice(i, 1) - 0.5)) / 17), z = (i < 17 ? 5.95 : 6.75) + 0.35 * (dice(i, 2) - 0.5); return { x, z, y: floor(x, z), s: 0.85 + 0.35 * dice(i, 3), i } }).filter(({ x, z }) => !(x > 2.4 && x < 7.2 && z > 6.2) && !(x > 5.6))
    land.aside((x, z, kind) => (name.near(x, z) < 0.45 || (kind === TREE && x > -7.4 && x < 8.8 && z > 0.2 && z < 5.6) ? 1 : TREES.some((o) => Math.hypot(o.x - x, o.z - z) < 0.42) ? 2 : -1))
    const u = { gone: { value: 0 } }; repaint(stage, land, 'telemark apples', u, { head: 'uniform float gone;', shape: 'if(home.w==1.)w.y-=1.7*gone;if(home.w==2.)w.y-=1.7;' })

    // ---------- where an apple can lie ----------
    const pairs = name.strokes.flatMap((s) => { const n = Math.max(2, Math.round((s.long * name.size) / 0.175)); return Array.from({ length: n + 1 }, (_, k) => { const a = s.at(k / n), w = s.way(k / n); return [-1, 1].map((e) => ({ x: a.x - w.y * 0.052 * e, y: a.y + w.x * 0.052 * e, letter: s.letter })) }).flat() }), N = pairs.length, UPP = 0.07
    // The same letters, from the wrong end.
    const box = Array.from({ length: 8 }, (_, l) => { const xs = pairs.filter((p) => p.letter === l).map((p) => p.x); return [Math.min(...xs), Math.max(...xs)] }), gap = box.slice(1).reduce((s, b, i) => s + b[0] - box[i][1], 0) / 7, off: number[] = []; { let x = box[0][0]; for (let l = 7; l >= 0; l--) { off[l] = x - box[l][0]; x += box[l][1] - box[l][0] + gap } }
    const outline = (lines: [number, number][][]) => { const ps = lines.map((pts) => new T.CatmullRomCurve3(pts.map(([x, y]) => V(x, y)), false, 'centripetal')), longs = ps.map((c) => c.getLength()), all = longs.reduce((a, b) => a + b), out: T.Vector3[] = []; for (let i = 0; i < N; i++) { let d = ((i + 0.5) / N) * all, j = 0; while (d > longs[j] && j < ps.length - 1) d -= longs[j++]; const v = ps[j].getPointAt(Math.min(1, d / longs[j])), w = ps[j].getTangentAt(Math.min(1, d / longs[j])), e = (i % 2 ? 1 : -1) * 0.055; out.push(name.put(v.x - w.y * e, v.y + w.x * e, UPP)) } return out }
    const c = pairs.reduce((m, p) => m + p.x, 0) / N, ring = (x: number, y: number, r: number, h = r, n = 14): [number, number][] => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * h])
    const apple = outline([[[c, 0.82], [c + 0.28, 0.98], [c + 0.72, 0.9], [c + 0.9, 0.45], [c + 0.66, -0.12], [c + 0.3, -0.36], [c, -0.26], [c - 0.3, -0.36], [c - 0.66, -0.12], [c - 0.9, 0.45], [c - 0.72, 0.9], [c - 0.28, 0.98], [c, 0.82]], [[c, 0.82], [c + 0.03, 1.05], [c + 0.14, 1.3]], [[c + 0.12, 1.12], [c + 0.35, 1.36], [c + 0.68, 1.34], [c + 0.46, 1.12], [c + 0.12, 1.12]]])
    const guitar = outline([[[c - 0.35, 0.6], [c - 0.45, 0.95], [c - 0.85, 1.05], [c - 1.25, 0.8], [c - 1.65, 1.12], [c - 2.25, 1.15], [c - 2.6, 0.5], [c - 2.25, -0.15], [c - 1.65, -0.12], [c - 1.25, 0.2], [c - 0.85, -0.05], [c - 0.45, 0.05], [c - 0.35, 0.4]], ring(c - 1.05, 0.5, 0.17, 0.14, 8), [[c - 2.05, 0.25], [c - 2.05, 0.75]], [[c - 0.35, 0.57], [c + 2, 0.57]], [[c - 0.35, 0.43], [c + 2, 0.43]], [[c + 2, 0.6], [c + 2.15, 0.78], [c + 2.6, 0.72], [c + 2.6, 0.28], [c + 2.15, 0.22], [c + 2, 0.4]]])
    const sorted = pairs.map((p, i) => ({ p, i })).sort((a, b) => a.p.x - b.p.x), wrong: T.Vector3[] = [], right: T.Vector3[] = []; sorted.forEach(({ p }, i) => { right[i] = name.put(p.x, p.y, UPP); wrong[i] = name.put(p.x + off[p.letter], p.y, UPP) })
    const hang = Array.from({ length: N }, (_, i) => { const o = TREES[(i * 7) % TREES.length], a = i * 2.4, h = dice(i, 5) * 2 - 0.7, r = Math.sqrt(Math.max(0.05, 1 - Math.min(1, h * h))) * 0.27 * o.s; return { p: V(o.x + Math.cos(a) * r, o.y + (0.6 + 0.2 * h) * o.s, o.z + Math.sin(a) * r), tree: o.i } }), fell = hang.map(({ p }, i) => { const x = p.x + (dice(i, 6) - 0.5) * 0.6, z = p.z + (dice(i, 7) - 0.3) * 0.5; return V(x, floor(x, z) + UPP, z) })

    // ---------- apples, trees and somebody who lives there ----------
    const fruit = crowd(root, mould((g) => { kit.ball(g, '#ffffff', 0.108, 0, 0, 0, 0.098); kit.rod(g, '#5b4030', [0, 0.08, 0], [0.012, 0.15, 0], 0.01) }), N); for (let i = 0; i < N; i++) fruit.tint(i, ['#e0202c', '#d3182a', '#ee3a34', '#e0202c', '#f25a3a'][i % 5])
    const wood = crowd(root, mould((g) => { kit.rod(g, '#6b4a35', [0, 0, 0], [0, 0.45, 0], 0.04); kit.mesh(g, new T.IcosahedronGeometry(0.26, 1), '#4f8f3f', 0, 0.6, 0); kit.mesh(g, new T.IcosahedronGeometry(0.17, 1), '#5fa04a', 0.17, 0.52, 0.06); kit.mesh(g, new T.IcosahedronGeometry(0.16, 1), '#5fa04a', -0.16, 0.54, -0.04) }), TREES.length)
    const last = name.strokes.filter((s) => s.letter === 7).at(-1)!, tip = last.at(1), home = name.put(tip.x + 0.2, tip.y + 0.02), big = kit.live(root, home.x, home.y, home.z); kit.ball(big, '#e0202c', 0.24, 0, 0.21, 0, 0.215); kit.rod(big, '#5b4030', [0, 0.38, 0], [0.03, 0.52, 0], 0.017); { const l = kit.ball(big, '#5fa04a', 0.09, 0.1, 0.49, 0, 0.02, 0.045); l.rotation.z = 0.4 } kit.ball(big, '#3a1418', 0.07, -0.07, 0.29, 0.185, 0.06, 0.04)
    const worm = kit.live(big), bits = Array.from({ length: 9 }, (_, i) => { const g = kit.live(worm); kit.ball(g, i % 2 ? '#a8d65a' : '#8fc648', 0.058); return g }), face = kit.live(worm); kit.ball(face, '#b6e06a', 0.085); kit.box(face, '#17141c', 0.15, 0.045, 0.03, 0, 0.005, 0.068); kit.ball(face, '#17141c', 0.03, -0.045, 0.02, 0.07); kit.ball(face, '#17141c', 0.03, 0.045, 0.02, 0.07); kit.disk(face, '#22202b', 0.095, 0.01, 0, 0.066, -0.01); kit.disk(face, '#22202b', 0.06, 0.06, 0, 0.07, -0.01); const harp = kit.live(worm); kit.box(harp, '#d9dde6', 0.095, 0.022, 0.03)
    const curl = kit.live(root, town.x + 0.12, town.y + 0.36, town.z + 0.3); kit.tube(curl, kit.lit('#fff3c0'), Array.from({ length: 22 }, (_, i) => [0.05 * Math.cos(i * 0.9) * (1 + i * 0.03), i * 0.028, 0.05 * Math.sin(i * 0.9) * (1 + i * 0.03)] as [number, number, number]), 0.008)

    // ---------- a slow shuffle of our own ----------
    const RIFF = ['57:.67 60:.33 62:.67 63:.33', '64:.67 62:.33 60:.67 57:.33', '62:.67 65:.33 66:.67 69:.33', '64:.67 67:.33 68:.67 71:.33'], ROOT = [33, 33, 38, 40], shuffle = (from: number, to: number): Cue[] => beat(from, BEAT * 2, Math.round((to - from) / (BEAT * 2)), (i) => { const r = ROOT[i % 4]; sound.tune(RIFF[i % 4], { bpm: 60 / BEAT, voice: 'brass', vol: 0.09 }); for (const k of [0, 1]) { sound.note(r + (k ? 7 : 0), { voice: 'wood', dur: 0.3, vol: 0.3, delay: k * BEAT }); sound.note(r + 24 + (k ? 9 : 7), { voice: 'organ', dur: 0.2, vol: 0.055, delay: k * BEAT }); sound.note(r + 24 + (k ? 9 : 7), { voice: 'organ', dur: 0.1, vol: 0.045, delay: (k + 0.67) * BEAT }); sound.hiss({ from: 5000, to: 3000, dur: 0.06, vol: 0.06, delay: (k + 0.67) * BEAT }) } sound.hiss({ from: 2600, to: 1400, dur: 0.12, vol: 0.15, delay: BEAT }) })
    const strum = (at: number, notes: number[], vol = 0.075): Cue => [at, () => { notes.forEach((n, i) => { sound.note(n, { voice: 'brass', dur: 1, vol, delay: i * 0.018 }); sound.note(n + 12, { voice: 'glass', dur: 0.8, vol: vol * 0.5, delay: i * 0.018 }) }); sound.note(29, { voice: 'wood', dur: 0.3, vol: 0.34 }) }], thump = (at: number): Cue => [at, () => { for (let i = 0; i < 6; i++) sound.note(48 + ((i * 5) % 9), { voice: 'wood', dur: 0.05, vol: 0.12, delay: i * 0.03 }) }]
    const p = V(), q = V(), quat = new T.Quaternion(), euler = new T.Euler(), size = V(), stand: [number, number, number] = [town.x, town.y + 0.35, town.z], pip: [number, number, number] = [home.x + 0.02, home.y + 0.38, home.z], stops: [number, T.Vector3[]][] = [[ONE, apple], [TWO, guitar], [THREE, wrong], [NAME, right]], HOP = 0.62, mid: [number, number, number] = [1.6, 0.3, 3]
    return {
      seconds: END,
      cues: [
        [0, () => perform('notodden')], [10, () => perform('notodden')], ...shuffle(1, ONE - 0.01), thump(ONE - 0.95), strum(ONE - 0.02, [45, 52, 57, 60, 64]), ...shuffle(ONE, TWO), strum(TWO - 0.02, [50, 57, 62, 65, 69]), ...shuffle(TWO, THREE), strum(THREE - 0.02, [52, 59, 64, 67, 70]), ...shuffle(THREE, THREE + 2 * BEAT + 0.4), ...[ONE, TWO, THREE, NAME].map((t) => thump(t + 0.5)),
        [SNAP, () => { sound.glide(620, 2400, { dur: 0.12, vol: 0.13, type: 'triangle' }); sound.glide(240, 60, { dur: 0.6, vol: 0.12, type: 'sawtooth', delay: 0.05 }) }], [SNAP + 0.2, () => { for (let i = 0; i < 14; i++) sound.note(43 + ((i * 5) % 12), { voice: 'wood', dur: 0.05, vol: 0.13, delay: i * 0.045 }) }],
        // Taking his time.
        ...[[9.5, 62], [9.8, 63], [10.1, 63.6], [10.4, 64]].map(([t, n]): Cue => [t, () => sound.note(n, { voice: 'glass', dur: 0.35, vol: 0.11 })]), strum(NAME - 0.02, [45, 52, 57, 61, 64, 67, 69, 73], 0.085), [NAME + 0.42, () => { for (const k of [-5, -1, 3, 7]) sparks.burst([k + 0.5, 1.2, 3], { n: 14, colors: ['#ffd24a', '#5fa04a', '#ff6a5a'], up: 1.8, speed: 1.2 }) }], ...shuffle(NAME, FAR + 1.2),
        ...[[WORM + 0.1, 76], [WORM + 0.35, 79], [WORM + 0.6, 81], [WORM + 0.85, 79], [WORM + 1.1, 84]].map(([t, n]): Cue => [t, () => { sound.note(n, { voice: 'organ', dur: 0.24, vol: 0.09 }); sound.note(n - 5, { voice: 'organ', dur: 0.24, vol: 0.06 }) }]), chord(sound, FAR + 1.35, [33, 45, 52, 57, 61, 64, 67, 69], { dur: 1.1 }),
      ],
      shots: [
        { at: 0, turn: 6, pitch: 20, near: 0.066, target: stand }, { at: 1, turn: 4, pitch: 21, near: 0.066, target: stand }, { at: 1.75, turn: 2, pitch: 30, near: 0.1, target: [-0.6, 0.6, 6.2] }, { at: ONE - 0.35, turn: 0, pitch: 32, near: 0.105, target: [-0.6, 0.6, 6.1] }, { at: ONE + 0.3, ...WIDE, target: mid, near: 0.41 }, { at: SNAP - 0.35, ...WIDE, target: mid, near: 0.41 }, { at: SNAP + 0.35, turn: 4, pitch: 22, near: 0.06, target: stand }, { at: NAME - 0.85, turn: 2, pitch: 22, near: 0.06, target: stand }, { at: NAME + 0.05, ...WIDE, near: 0.41 },
        { at: CLOSE - 0.4, ...WIDE }, { at: CLOSE + 0.5, turn: 0, pitch: 34, near: 0.15, target: [2.4, 0.6, 3.3] }, { at: WORM, turn: 0, pitch: 22, near: 0.042, target: pip }, { at: FAR - 0.4, turn: -2, pitch: 22, near: 0.039, target: pip }, { at: FAR + 0.7, ...WIDE }, { at: END, ...WIDE, near: 0.4 },
      ],
      light: (t) => ({ night: 0, sky: ['#6fa3d8', '#ffe3a8'], sun: '#ffd48a', much: 0.85 * hold(t, 0, 0.7, END - 0.4, END + 0.3) }),
      play(t) {
        const out = 1 - ramp(t, END - 0.35, END), playing = t > 1 && t < SNAP || t > NAME; u.gone.value = ramp(t, ONE - 0.5, ONE + 0.1) * out; const now = t / BEAT, throb = playing ? (1 - (now % 1)) ** 2 : 0
        TREES.forEach((o, j) => { const jump = playing && t < NAME ? throb : 0, k = 1 + 0.12 * jump; p.set(o.x, o.y - 0.03 + 0.1 * hop(now % 1, 0, 0.6) * (t > 1.4 && t < SNAP ? 1 : 0.4 * (t > NAME ? 1 : 0)), o.z); wood.put(j, p, quat.setFromEuler(euler.set(0, j, 0.13 * Math.sin((now * Math.PI) / 2 + j) * (playing ? 1 : 0))), size.set(o.s / k, o.s * k, o.s / k).multiplyScalar(out)) }); wood.send()
        for (let i = 0; i < N; i++) {
          const drop = ONE - 1 + 0.5 * dice(i, 8), f = part(t, drop, drop + 0.3); p.lerpVectors(hang[i].p, fell[i], f).setY(lerp(hang[i].p.y, fell[i].y, f * f)); let from = fell[i], spin = 0, wild = 0
          for (const [at, to] of stops) { const a = at - 0.02 + 0.12 * dice(i, 9 + at), k = part(t, a, a + HOP); if (k <= 0) break; q.copy(to[i]); if (at === THREE && t > SNAP) { const s = part(t, SNAP + 0.25 * dice(i, 11), SNAP + 0.5 + 0.35 * dice(i, 11)), x = q.x + (dice(i, 12) - 0.5) * 2.4, z = q.z + (dice(i, 13) - 0.2) * 1.6; q.lerp(V(x, floor(x, z) + UPP, z), 1 - (1 - s) ** 2); q.y += 0.5 * hop(s, 0, 0.7); wild = s } p.lerpVectors(from, q, k * k * (3 - 2 * k)); p.y += (1.1 + 0.9 * dice(i, 10)) * hop(k, 0, 1); spin = k * 6.28 + wild * 5; from = at === THREE && t > NAME - 0.1 ? q.clone() : to[i] }
          // Once they lie right they keep the beat, a letter at a time.
          if (t > NAME + HOP + 0.15) p.y += 0.2 * hop((now + 0.0) % 2, (sorted[i].p.letter % 2), (sorted[i].p.letter % 2) + 0.7) * (1 - ramp(t, END - 0.8, END - 0.5)); else if (t > ONE + HOP && t < SNAP) p.y += 0.07 * throb
          fruit.put(i, p, quat.setFromEuler(euler.set(spin, i, 0.4 * Math.sin(i))), out * (t > 1.4 && t < drop ? 1 + 0.15 * throb : 1))
        } fruit.send()
        curl.visible = t > SNAP && t < NAME - 0.4; curl.scale.setScalar(Math.max(0.01, pop(part(t, SNAP, SNAP + 0.2)))); curl.rotation.set(0.3, 0, -0.5 + 0.5 * boing(t, SNAP, 24, 2.5))

        // The best seat in the house.
        const got = pop(part(t, NAME + 0.3, NAME + 0.65)), peek = pop(part(t, WORM - 0.35, WORM + 0.1)), blow = hold(t, WORM + 0.05, WORM + 0.12, WORM + 1.3, WORM + 1.4), sway = Math.sin((now * Math.PI) / 2); big.visible = got > 0; big.scale.setScalar(Math.max(0.01, got * out)); big.rotation.z = 0.07 * sway; worm.visible = peek > 0.02
        const head = p.set(-0.07 + 0.05 * sway, lerp(0.27, 0.49, peek), lerp(0.14, 0.33, peek)); bits.forEach((g, i) => { const k = i / 8; g.position.set(lerp(-0.07, head.x, k * k), lerp(0.27, head.y - 0.03, k ** 1.5), lerp(0.16, head.z - 0.01, Math.sin((k * Math.PI) / 2))) }); face.position.copy(head); face.rotation.set(0.12 * throb, 0.15, -0.2 * sway); harp.position.set(head.x + 0.01, head.y - 0.055, head.z + 0.085); harp.rotation.set(0, 0.15, -0.2 * sway); harp.visible = blow > 0.01; harp.position.x += 0.02 * Math.sin(t * 9)
      },
    }
  },
})
