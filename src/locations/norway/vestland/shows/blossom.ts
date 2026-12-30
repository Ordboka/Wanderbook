import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, pace, pen, steer } from '@/engine/stagecraft'
import { dots, spell } from '@/engine/letters'
import { ISLANDS, clear, isTall, rise, seen, spelt, tops } from '../stage'

export const title = 'Too cold for the bees'

export default defineFinale({
  text: 'Fruit trees need visitors, or there will be no fruit. In a Norwegian study of apple and pear orchards, bumblebees turned out to be quicker than honeybees: less time at each flower, less time looking for the next one. So they got more done on every trip.',
  source: 'https://agris.fao.org/search/en/records/6748df907625988a372156b8',

  // Snow on the mountain and bare trees by the fjord. The honeybees put their noses out and go in again. A bumblebee does the whole orchard, and is asleep when the others come to work.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), OPEN = 1, SHUT = 2.2, FLY = 2.9, DONE = 10.4, FRUIT = 12.2, OUT = 14, LOOK = 15.1, END = 18.8
    clear(stage, ...ISLANDS)

    // ---------- a steep farm by the fjord ----------
    const name = spell(spelt(tall), stage), W = tall ? 8.6 : 16.6, size = W / name.wide, HX = W / 2 + 1.75, Z0 = tall ? 10.3 : 11.5, Z1 = tall ? 18.5 : 17.7, mid = tall ? 15.1 : 15.35, deep = tall ? 0.88 : 0.98
    const floor = (x: number, z: number) => {
      const k = (Z1 - z) / (Z1 - Z0), side = ramp(HX - Math.abs(x) + 0.25 * Math.sin(z * 2.1), 0, 0.8), front = ramp(Z1 - z + 0.18 * Math.sin(x * 1.3) + 0.1 * Math.sin(x * 3.1), 0, 0.3), back = ramp(z - Z0, -0.4, 0.5)
      const up = part(k, tall ? 0.8 : 0.76, tall ? 0.92 : 0.9), down = 1 - ramp(k, 0.9, 1.02)
      return -0.3 + side * front * back * (0.5 + 2.7 * Math.min(k, 0.8) + 0.05 * Math.sin(x * 1.1) * Math.sin(z * 1.7) + (up * (0.7 + 2.1 * tops(x + 0.5 * (k - 0.85), 3)) + 0.5 * up * (dice(Math.round(x * 4), Math.round(z * 4)) - 0.5)) * down)
    }
    const farm = kit.live(root)
    rise(kit, farm, { x: [-HX - 0.3, HX + 0.3], z: [Z0 - 0.6, Z1 + 0.5], height: floor, color: (y, steep, _x, z, i) => { const k = (Z1 - z) / (Z1 - Z0), pick = (...c: string[]) => c[Math.floor(dice(i, 5) * c.length)]; return k > 0.76 && y > 3.7 + 0.3 * dice(i) ? pick('#ffffff', '#eef5fa', '#f6fafd') : k > 0.79 || steep > 1.5 ? pick('#7d858b', '#8b9297', '#747c84') : y < 0.12 ? pick('#b9b2a0', '#a9a496') : Math.floor(z / 0.5) % 2 ? pick('#79b356', '#80ba5c') : pick('#86c062', '#8cc567') } })
    const put = (x: number, y: number, z = 0, out = V()) => { const u = x * size, v = mid - y * size * deep; return out.set(u, floor(u, v) + z, v) }
    { const x = HX - 1.05, z = Z1 - 0.62; kit.house(farm, '#fbf8ef', x, z, { w: 0.42, d: 0.5, h: 0.36, y: floor(x, z) - 0.06, roof: '#5f6b78', turn: 0.1 }); kit.house(farm, '#b5452f', x - 0.9, z + 0.05, { w: 0.4, d: 0.55, h: 0.34, y: floor(x - 0.9, z) - 0.06, turn: 1.6, chimney: false }); kit.box(farm, '#9a6f45', 0.2, 0.05, 0.8, x + 0.1, 0.06, Z1 + 0.05) }

    // ---------- trees: bare, then white, then full of apples ----------
    const line = pen(name.strokes, 0.25), spots = name.strokes.flatMap((s, i) => dots([s], 0.105).map((d, k, all) => ({ p: put(d.x, d.y), at: line.starts[i] + ((k + 0.5) / all.length) * s.long, big: 0.88 + 0.24 * dice(i, k), turn: dice(k, i) * TAU, letter: d.letter }))), N = spots.length
    const twigs = crowd(root, mould((g) => { kit.rod(g, '#6f5644', [0, -0.06, 0], [0, 0.22, 0], 0.022); for (let i = 0; i < 6; i++) { const a = i * 1.05; kit.rod(g, '#7d6350', [0, 0.14 + 0.02 * i, 0], [Math.cos(a) * 0.12, 0.31 + 0.03 * (i % 3), Math.sin(a) * 0.12], 0.009) } }), N)
    const puffs = [[0, 0.33, 0, 0.115], [0.09, 0.27, 0.03, 0.085], [-0.09, 0.28, 0.02, 0.088], [0.01, 0.28, 0.1, 0.082], [0, 0.29, -0.09, 0.08]]
    const white = crowd(root, mould((g) => { puffs.forEach(([x, y, z, r], i) => kit.ball(g, i % 2 ? '#fff4f6' : '#ffffff', r, x, y, z)); for (let i = 0; i < 9; i++) { const [x, y, z, r] = puffs[i % 5], a = i * 2.4; kit.ball(g, '#f6a9c0', 0.02, x + Math.cos(a) * r * 0.8, y + r * 0.55, z + Math.sin(a) * r * 0.8) } }), N)
    const green = crowd(root, mould((g) => { puffs.forEach(([x, y, z, r], i) => kit.ball(g, i % 2 ? '#2f7a3c' : '#27692f', r, x, y, z)); for (let i = 0; i < 12; i++) { const [x, y, z, r] = puffs[i % 5], a = i * 2.4; kit.ball(g, i % 4 ? '#e5261f' : '#ff5a3c', 0.034, x + Math.cos(a) * r * 0.8, y + r * 0.62, z + Math.sin(a) * r * 0.8) } }), N)
    const petals = crowd(root, new T.CircleGeometry(0.03, 5).rotateX(-Math.PI / 2), 900, new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 1 })); for (const c of [white, green]) c.mesh.castShadow = true

    // ---------- those who have a warm house ----------
    const first = spots[0].p, HX0 = first.x - 0.5, hives = ['#f2b632', '#5fa3cf', '#e2614a'].map((c, i) => {
      const x = HX0 - 0.1 * i, z = first.z - 0.1 + i * 0.42, g = kit.live(root, x, floor(x, z) - 0.02, z); g.rotation.y = 0.3; g.scale.setScalar(1.15); for (const a of [-1, 1]) kit.box(g, '#8a6a4c', 0.03, 0.12, 0.2, a * 0.09, -0.06, 0); kit.box(g, c, 0.26, 0.13, 0.24, 0, 0.06, 0); kit.box(g, c, 0.26, 0.12, 0.24, 0, 0.2, 0); kit.box(g, '#fff8ec', 0.27, 0.012, 0.25, 0, 0.19, 0); kit.box(g, '#8d969c', 0.3, 0.03, 0.28, 0, 0.32, 0); kit.box(g, '#f8fbfd', 0.27, 0.035, 0.25, 0, 0.35, 0); kit.box(g, '#2b211b', 0.12, 0.065, 0.01, 0, 0.09, 0.121); kit.box(g, '#e6d3a8', 0.18, 0.012, 0.09, 0, 0.07, 0.16)
      const door = kit.live(g, 0, 0.09, 0.13); kit.box(door, '#fff8ec', 0.13, 0.07, 0.014); return { g, door }
    })
    const insect = (r: number, bands: string[], fluffy: boolean) => { // Faces +x.
      const g = kit.live(root), body = kit.live(g); bands.forEach((c, i) => { const k = i / (bands.length - 1), w = r * Math.sin(Math.PI * (0.22 + 0.62 * k)); kit.ball(body, c, w * (fluffy ? 0.62 : 0.5), lerp(-1.05, 0.7, k) * r, 0, 0, w, w) })
      const head = kit.live(body, r * 1.15, 0.02, 0); kit.ball(head, '#2a2320', r * 0.52, 0, 0, 0); for (const s of [-1, 1]) { kit.ball(head, '#ffffff', r * 0.2, r * 0.32, r * 0.16, s * r * 0.26); kit.ball(head, '#17120f', r * 0.11, r * 0.48, r * 0.18, s * r * 0.27); kit.rod(head, '#17120f', [r * 0.1, r * 0.4, s * r * 0.15], [r * 0.6, r * 0.95, s * r * 0.35], r * 0.05); for (const x of [-0.4, 0, 0.4]) kit.rod(body, '#17120f', [x * r, -r * 0.6, s * r * 0.4], [x * r * 1.2, -r * 1.2, s * r * 0.75], r * 0.07) }
      const lids = kit.live(head); for (const s of [-1, 1]) kit.ball(lids, '#4a3a30', r * 0.225, r * 0.34, r * 0.18, s * r * 0.27)
      const wings = [-1, 1].map((s) => { const w = kit.live(body, 0, r * 0.75, s * r * 0.2), m = kit.ball(w, kit.glass('#eaf6ff', 0.72), r * 0.5, -r * 0.2, 0, s * r * 0.85, r * 0.05, r * 0.95); m.userData.ghost = true; return w })
      return { g, body, head, lids, wings, buzz: (t: number, on: number) => wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(-s * (0.25 + 0.75 * Math.sin(t * 71)) * on, s * 0.9 * (1 - on), 0) }) }
    }
    const queen = insect(0.15, ['#fbf8ef', '#241d1a', '#241d1a', '#f2b81f', '#241d1a', '#f2b81f'], true), honey = hives.flatMap((h) => [0, 1].map((k) => ({ ...insect(0.055, ['#3a2a1c', '#e0962a', '#3a2a1c', '#e0962a', '#8a6134'], false), h, k })))
    const sleepy = kit.live(root), zs = [0, 1, 2].map(() => { const g = kit.live(sleepy); for (const [a, b] of [[[0.05, 0.12], [-0.05, 0.12]], [[0.05, 0.12], [-0.05, 0]], [[-0.05, 0], [0.05, 0]]]) kit.rod(g, '#ffffff', [a[0], a[1], 0], [b[0], b[1], 0], 0.012); return g })
    const apple = kit.live(root); kit.ball(apple, '#e5261f', 0.075, 0, 0.075, 0, 0.07); kit.rod(apple, '#5c4636', [0, 0.13, 0], [0.015, 0.18, 0], 0.008)

    // She crawls out of a hole in the grass, and does not stop before the last tree.
    const hole = V(first.x + 0.06, 0, first.z + 0.98); hole.y = floor(hole.x, hole.z); kit.disk(farm, '#4a3828', 0.12, 0.012, hole.x, hole.y + 0.01, hole.z); for (let i = 0; i < 7; i++) kit.ball(farm, '#8a6a4c', 0.04, hole.x + Math.cos(i * 0.9) * 0.14, hole.y + 0.01, hole.z + Math.sin(i * 0.9) * 0.14, 0.025)
    const far = (t: number) => pace(t, FLY, DONE, 0.16) * line.long, q = new T.Quaternion(), p = V(), w = V(), UP = V(0, 1, 0), flat = V(1, 0, 0), last = spots[N - 1].p, bed = last.clone().add(V(0.0, 0.5, 0.06)), s3 = V()
    const over = (d: number, out = V()) => { line.at(d, w); put(w.x, w.y, 0, out); out.y += 0.62 + w.z * 1.4 + 0.07 * Math.sin(d * 9); return out }
    const she = (t: number, out = V()) => { if (t < FLY) { over(0, out); const k = ramp(t, FLY - 0.55, FLY + 0.02); return out.multiplyScalar(k).addScaledVector(hole, 1 - k).add(s3.set(0, 0.12 * ramp(t, FLY - 1.3, FLY - 0.9) - 0.28 * (1 - ramp(t, FLY - 1.4, FLY - 0.9)) + 0.35 * hop(k, 0, 1), 0)) } over(far(t), out); return out.lerp(bed, ramp(t, DONE, DONE + 0.6)) }
    const wide: [number, number, number] = [0, 1.2, tall ? 14.9 : 14.8], shed: [number, number, number] = [HX0 + 0.12, hives[1].g.position.y + 0.3, first.z + 0.4]
    const hum = (at: number, n: number, dur: number, vol = 0.03): Cue => [at, () => { sound.glide(n, n * 1.06, { dur, type: 'sawtooth', vol }); sound.glide(n * 1.5, n * 1.58, { dur, type: 'triangle', vol }) }], HUM = [147, 165, 185, 196, 220, 196, 185, 220, 247, 262, 294, 262, 247, 220, 196, 294]
    return {
      seconds: END,
      cues: [
        [0.05, () => sound.hiss({ from: 500, to: 900, dur: 1.6, vol: 0.12 })], [OPEN, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.14 })], [OPEN + 0.4, () => sound.tune('91:.3 90:.3 91:.3 88:.5', { bpm: 260, voice: 'glass', vol: 0.05 })], ...[0, 1, 2].map((i): Cue => [SHUT - 0.05 + i * 0.09, () => sound.note(64 - i * 3, { voice: 'wood', dur: 0.08, vol: 0.2 })]),
        hum(SHUT + 0.15, 98, 0.7, 0.05), ...HUM.map((n, i) => hum(FLY + i * 0.468, n * 0.5, 0.5)), ...beat(FLY + 0.15, 0.117, 64, (i) => sound.note([74, 78, 81, 83, 86, 83, 81, 78][i % 8] + [0, 0, 5, 5, 7, 7, 0, 12][i >> 3], { voice: 'glass', dur: 0.35, vol: 0.05 })), ...beat(FLY + 0.15, 0.937, 8, (i) => [50, 57].forEach((n) => sound.note(n + [0, 0, 5, 5, 7, 7, 0, 0][i], { voice: 'organ', dur: 0.95, vol: 0.035 }))),
        [DONE + 0.5, () => { sound.glide(150, 60, { dur: 0.6, type: 'sawtooth', vol: 0.05 }); sound.note(79, { voice: 'bell', dur: 0.8, vol: 0.05 }) }], [DONE + 1.1, () => sound.hiss({ from: 900, to: 1600, dur: 1.8, vol: 0.09 })],
        ...beat(FRUIT, 0.09, 18, (i) => sound.note(62 + [0, 2, 4, 7, 9, 12][i % 6] + 12 * Math.floor(i / 6), { voice: 'wood', dur: 0.08, vol: 0.09 })), [OUT, () => [0, 1, 2].forEach((i) => sound.note(64 + i * 3, { voice: 'wood', dur: 0.06, vol: 0.13, delay: i * 0.09 }))], ...[0.35, 0.6, 0.85].map((d) => hum(OUT + d, 330, 0.24, 0.02)),
        [LOOK, () => sound.tune('74:.5 r:.5 73:.5 r:.5 71:1', { bpm: 200, voice: 'brass', vol: 0.06 })], [LOOK + 1.35, () => { sound.note(45, { voice: 'wood', dur: 0.2, vol: 0.26 }); sparks.burst(V(bed.x, bed.y + 0.2, bed.z), { n: 14, colors: ['#ffffff', '#f6c3d0', '#57a046'], up: 1.2, speed: 0.7, size: 0.035 }) }],
        [LOOK + 1.7, () => { perform('heath', 'astrup'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'glass', vol: 0.09 }) }], chord(sound, LOOK + 1.7, [50, 57, 62, 66, 69], { dur: 1.9 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 6, pitch: 16, near: 0.05, target: shed }, { at: SHUT + 0.4, turn: 0, pitch: 18, near: 0.055, target: [HX0 + 0.3, shed[1], shed[2] + 0.1] }, ...follow(she, FLY, FLY + 1.4, (t) => ({ turn: -2, pitch: lerp(20, 34, part(t, FLY, FLY + 1.4)), near: lerp(0.09, 0.2, part(t, FLY, FLY + 1.4)) })),
        { at: 6.4, turn: -6, pitch: 40, near: 0.36, high: 0.35, target: [tall ? 0 : -1.5, 1.3, 14.9] }, { at: DONE, turn: 0, pitch: 43, near: 0.42, high: 0.35, target: wide }, { at: FRUIT + 1.1, turn: 0, pitch: 43, near: 0.42, high: 0.35, target: wide },
        { at: OUT + 0.5, turn: 4, pitch: 22, near: 0.075, target: [shed[0] + 0.45, shed[1] + 0.15, shed[2]] }, { at: LOOK + 0.45, turn: 4, pitch: 24, near: 0.075, target: [shed[0] + 0.45, shed[1] + 0.15, shed[2]] }, { at: LOOK + 1.15, turn: 0, pitch: 28, near: 0.1, target: [bed.x - 0.2, bed.y + 0.1, bed.z] }, { at: LOOK + 1.7, turn: 0, pitch: 28, near: 0.1, target: [bed.x - 0.2, bed.y + 0.1, bed.z] }, { at: END - 0.9, turn: 0, pitch: 43, near: 0.42, high: 0.35, target: wide },
      ]),
      light: (t) => ({ night: 0, ...SUNRISE, sky: ['#7fa9d6', '#ffe3cf'], much: 0.6 * hold(t, 0, 0.6, END - 0.8, END), dim: lerp(0.9, 1, ramp(t, FLY, DONE)) }),
      play(t) {
        farm.position.y = 0
        // Noses out, noses in.
        const peek = hold(t, OPEN, OPEN + 0.25, SHUT - 0.35, SHUT - 0.05), late = ramp(t, OUT, OUT + 0.2); hives.forEach(({ door }, i) => { const k = Math.max(hold(t, OPEN - 0.15 + i * 0.09, OPEN + i * 0.09, SHUT - 0.05 + i * 0.09, SHUT + 0.02 + i * 0.09), ramp(t, OUT - 0.05 + i * 0.09, OUT + 0.1 + i * 0.09)); door.position.y = 0.09 + 0.085 * k })
        honey.forEach(({ g, head, lids, buzz, h, k }, i) => {
          lids.visible = false; const o = h.g.position, turn = h.g.rotation.y - Math.PI / 2, side = (k - 0.5) * 0.11, come = ramp(t, OUT + 0.15 + i * 0.05, OUT + 0.75 + i * 0.05), shiver = peek * 0.012 * Math.sin(t * 60 + i); p.set(side + shiver, 0.135, 0.06 + 0.1 * peek).applyAxisAngle(UP, h.g.rotation.y).multiplyScalar(1.15).add(o)
          if (late > 0) { s3.set(o.x + 0.24 + side * 1.6 + 0.04 * Math.sin(t * 2 + i), o.y + 0.5 + 0.14 * k + 0.04 * Math.sin(t * 5 + i * 2), o.z + 0.3); p.lerp(s3, come) }
          g.position.copy(p); g.visible = peek > 0.02 || late > 0; g.scale.setScalar(1.15); g.rotation.set(0, turn + come * (1.35 + 0.7 * Math.sin(Math.floor((t - LOOK) * 2.6 + i) * 2.1) * (t > LOOK && t < LOOK + 1.3 ? 1 : 0)), 0); head.rotation.z = 0.25 * peek * Math.sin(t * 9 + i); buzz(t + i, Math.max(come, peek * 0.15))
        })
        // One of them works.
        she(t, queen.g.position); const air = hold(t, FLY - 0.85, FLY - 0.6, DONE + 0.5, DONE + 0.7), nap = ramp(t, DONE + 0.7, DONE + 1.2), bump = LOOK + 1.35
        if (t > FLY && t < DONE + 0.4) { she(t - 0.05, p); she(t + 0.05, w).sub(p); w.y *= 0.4; if (w.lengthSq() > 1e-6) steer(queen.g.quaternion, w) } else { q.setFromAxisAngle(UP, t < FLY ? lerp(-1.2, 0.2, ramp(t, FLY - 0.7, FLY)) : -0.9); queen.g.quaternion.copy(q) }
        queen.g.visible = t > FLY - 1.45; queen.g.scale.setScalar(1.25); queen.buzz(t, air); queen.lids.visible = nap > 0.5 && !(t > bump && t < bump + 0.5); queen.body.rotation.z = -0.12 * nap; queen.body.position.y = 0.02 * Math.sin(t * 2.4) * nap + 0.12 * hop(t, bump, bump + 0.3); queen.body.scale.set(1, 1 + 0.06 * Math.sin(t * 2.4) * nap, 1)
        zs.forEach((z, i) => { const k = ((t - DONE - 1) * 0.55 + i / 3) % 1, on = nap >= 1 && (t < bump || t > bump + 0.6); z.visible = on; z.position.set(bed.x + 0.12 + 0.2 * k + 0.04 * Math.sin(k * 7), bed.y + 0.25 + 0.55 * k, bed.z); z.scale.setScalar(Math.max(0.01, 1.1 * Math.sin(k * Math.PI))) })
        { const k = part(t, bump - 0.28, bump), r = part(t, bump, bump + 0.55); apple.visible = t > bump - 0.3; const x = bed.x + 0.42 * r, z = bed.z + 0.36 * r; apple.position.set(x, lerp(bed.y + 0.2 + 0.9 * (1 - k * k), floor(x, z), r * r) + 0.3 * hop(r, 0, 1), z); apple.rotation.z = -r * 6.1 }

        const d = t < FLY ? -1 : far(t)
        spots.forEach(({ p: o, at, big, turn, letter }, i) => {
          const b = part(d - at, -0.02, 0.32), f = FRUIT + letter * 0.17 + dice(i, 3) * 0.35, g = part(t, f, f + 0.4), sway = 0.05 * Math.sin(t * 2 + o.x) + 0.25 * boing(t, FLY + (at / line.long) * (DONE - FLY), 16, 5); q.setFromAxisAngle(UP, turn); twigs.put(i, o, q, big * 1.15)
          q.setFromEuler(e.set(sway, turn, sway)); white.put(i, o, q, b > 0 && g < 1 ? 1.2 * big * pop(b) * (1 - smooth(g) * 0.99) : 0); green.put(i, o, q, g > 0 ? 1.2 * big * pop(g) : 0)
        }); twigs.send(); white.send(); green.send()
        // White under the trees, where it stays.
        for (let i = 0; i < 900; i++) { const s = spots[(i * 7) % N], a = dice(i, 1) * TAU, r = 0.1 + 0.2 * dice(i, 2), go = DONE + 0.9 + 1.6 * dice(i, 4), k = part(t, go, go + 1.1); p.set(s.p.x + Math.cos(a) * r + 0.12 * Math.sin(k * 6 + i) * (1 - k), 0, s.p.z + Math.sin(a) * r); p.y = lerp(s.p.y + 0.4, floor(p.x, p.z) + 0.02, k); petals.put(i, p, q.setFromAxisAngle(flat, k < 1 ? k * 9 + i : 0.45), k > 0 ? 1 : 0) } petals.send()
      },
    }
  },
})
const e = new T.Euler()
