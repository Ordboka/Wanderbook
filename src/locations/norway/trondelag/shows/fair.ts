import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { arc, type spell } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, blanket, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { bare, clear, grip, horse, isTall, route, seen, spelt } from '../stage'

export const title = 'The last one to the fair'

/** A G that is driven from the inside out, so that the horse never has to turn round in it, and an Ø with room for stalls. */
const OUTWARD: NonNullable<Parameters<typeof spell>[2]> = { G: [0.72, (p) => [arc(p([0.44, 0.46], [0.72, 0.46]), 0.38, 0.5, 0.38, 0.5, 325, 50)]], Ø: [0.86, (p) => [arc(p(), 0.43, 0.5, 0.43, 0.5, -90, 270), p([-0.08, -0.13], [0.94, 1.13])]] }

export default defineFinale({
  text: 'A royal decree of 1853 says when the winter fair in Røros begins: on the next-to-last Tuesday in February. It still does. In its second year a couple of thousand people came, to buy horses, hides, fish and linen, and soldiers had to keep order.',
  source: 'https://en.wikipedia.org/wiki/R%C3%B8rosmartnan',

  // Nine sledges trot in over the snow and leave a street of market stalls behind each of them. Everybody has parked when the last one arrives: the farmer pulls, and the horse has the seat.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, DEEP = 0.46 /* so that it covers the woods */, tall = isTall(), GO = 0.5, DONE = 10.6, JOKE = 11.9, SEEN = 15.5, END = 19.4, MID = V(8.7, 0, tall ? 9.1 : 8.5)
    clear(stage, [-0.6, 5.6, 18, 15], 'jamtland')
    const floor = (x: number, z: number) => bare(x, z) + DEEP + 0.01, name = onLand(stage, spelt(tall), floor, { at: [MID.x, MID.z], wide: tall ? 6.4 : 12.2, own: OUTWARD }), S = name.size, W = name.wide / 2, H = name.tall / 2
    const snow = blanket(root, new T.MeshStandardMaterial({ color: '#f3f6fc', roughness: 0.75 }), bare, { at: [MID.x + 0.2, 10], wide: 17.6, deep: 10.2, over: DEEP }), flakes = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.032)), 150)

    // ---------- nine ways through nine letters ----------
    const NEAR = -H - 0.36, PARK = -H - 0.62, FAR = -H - 1.62, LEFT = -W - 0.42, letters = [...new Set(name.strokes.map((s) => s.letter))], GAP = 0.68, bow = Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 - (i / 8) * Math.PI, r = (NEAR - FAR) / 2; return { x: LEFT + Math.cos(a) * r, y: (NEAR + FAR) / 2 + Math.sin(a) * r } })
    const ways = letters.map((l, i) => {
      const own = name.strokes.filter((s) => s.letter === l), row = tall && i < 4 ? 0.68 : tall ? -0.68 : 0, up = tall && i < 4, all = own.flatMap((s) => Array.from({ length: 41 }, (_, k) => s.at(k / 40))), x0 = Math.min(...all.map((p) => p.x)), x1 = Math.max(...all.map((p) => p.x)), a = all[0], b = all[all.length - 1], c = spelt(false)[i], lane = up ? 0 : NEAR, park = lerp(-W + 0.12, W - 0.12, i / 8)
      const pts: { x: number; y: number }[] = [{ x: W + 6, y: FAR }, ...bow]; if (up) pts.push({ x: LEFT, y: NEAR + 0.2 }, { x: LEFT, y: -0.1 }, { x: LEFT + 0.12, y: 0 })
      const side = a.x < (x0 + x1) / 2 ? x0 - 0.14 : x1 + 0.13; if (a.y > row - 0.2) pts.push({ x: side - 0.1, y: lane }, { x: side, y: lane + 0.12 }, { x: side, y: c === 'G' ? row + 0.18 : a.y - 0.06 }, ...(c === 'G' ? [{ x: a.x + 0.06, y: row + 0.16 }] : [])); else pts.push({ x: a.x - 0.12, y: lane }, { x: a.x, y: lane + 0.1 })
      const from = pts.length; pts.push(...all); if (c === 'A') pts.push({ x: (x0 + x1) / 2 + 0.05, y: row - 0.25 }); else if (b.y > row - 0.2) pts.push({ x: x1 + 0.13, y: b.y - 0.05 })
      const out = pts[pts.length - 1].x; pts.push({ x: out, y: lane + 0.2 }); if (up) pts.push({ x: out + 0.1, y: 0 }, { x: W + 0.32, y: 0 }, { x: W + 0.36, y: -0.1 }, { x: W + 0.36, y: -H - 0.05 }); pts.push({ x: park, y: -H - 0.2 }, { x: park, y: PARK })
      const way = route(pts), start = way.far[1] - (8 - i) * GAP + 0.1; return { way, start, i, from: way.far[from], need: way.long - start }
    }), most = 1.6 + Math.max(...ways.map((w) => w.need)), far = (t: number, w: (typeof ways)[number]) => { const d = w.start + most * lerp(part(t, GO, DONE), ramp(t, GO, DONE), 0.15), u = d - w.way.long + 0.4; return u < 0 ? d : w.way.long - 0.4 + 0.4 * (1 - Math.exp(-u / 0.4)) }

    // ---------- the stalls ----------
    const p = { x: 0, y: 0 }, stalls: { at: T.Vector3; turn: number; w: (typeof ways)[number]; open: number; kind: number; u: number; v: number }[] = []
    letters.forEach((l, i) => { for (const s of name.strokes.filter((q) => q.letter === l)) { const n = Math.max(2, Math.round(s.long / 0.158)); for (let k = 0; k < n; k++) {
      const a = s.at((k + 0.5) / n), d = s.way((k + 0.5) / n); if (stalls.some((o) => o.w === ways[i] && Math.hypot(o.u - a.x, o.v - a.y) < 0.1)) continue
      // Nobody opens before the last sledge has got through.
      let open = 0; const { way, from } = ways[i]; for (let q = from; q < way.long - 0.3; q += 0.03) { way.at(q, p); if (Math.hypot(p.x - a.x, p.y - a.y) < 0.13) open = q } stalls.push({ at: name.put(a.x, a.y), turn: Math.atan2(d.y, d.x), w: ways[i], open: open + 0.5, kind: i % 2, u: a.x, v: a.y })
    } } })
    const PAINT = ['#c4231f', '#1b4a94'], tents = PAINT.map((c, k) => crowd(root, mould((g) => {
      kit.box(g, '#9a6b42', 0.24, 0.11, 0.17); for (let i = 0; i < 5; i++) kit.ball(g, [['#f2c230', '#e8842c', '#8a5a34'], ['#e9ddc6', '#8f98a3', '#c8553d'], ['#7a4a2c', '#f4f1ea', '#5f8f4a']][k][i % 3], 0.027, -0.09 + i * 0.045, 0.12, 0.075)
      for (const x of [-0.115, 0.115]) for (const z of [-0.09, 0.09]) kit.rod(g, '#6d4b34', [x, 0, z], [x, 0.29, z], 0.008)
      for (const s of [-1, 1]) { kit.box(g, c, 0.25, 0.014, 0.155, 0, 0.31, s * 0.063).rotation.x = s * 0.62; for (let i = 0; i < 5; i++) kit.box(g, i % 2 ? '#fff3e0' : c, 0.05, 0.035, 0.01, (i - 2) * 0.05, 0.232, s * 0.128) }
      kit.box(g, c, 0.265, 0.02, 0.03, 0, 0.352, 0)
    }), stalls.length))
    const COATS: [string, string, string][] = [['#6b4a35', '#3a2c26', '#c9b28c'], ['#2f5f8a', '#23283a', '#c8372d'], ['#b5432f', '#2b2d36', '#f4efe3'], ['#3f6b4a', '#4a3a30', '#e2b04a']], guests = Array.from({ length: 108 }, (_, i) => { const s = stalls[(i * 13) % stalls.length], side = i % 2 ? 1 : -1, x = s.u + side * 0.15 * Math.sin(s.turn), y = s.v - side * 0.15 * Math.cos(s.turn); return { s, to: name.put(x + 0.04 * (dice(i) - 0.5), y), turn: dice(i, 3) * 6.3, i } })
    const folk = COATS.map(([coat, trousers, hat]) => crowd(root, mould((g) => { const d = doll(kit, g, coat, { trousers, hat }); for (const s of [-1, 1]) limb(kit, d, coat, s) }), 27)); for (const c of [...tents, ...folk]) c.mesh.castShadow = true

    // ---------- sledges ----------
    const sledge = (load: number) => { const g = kit.live(root); for (const s of [-1, 1]) { kit.tube(g, '#5b4030', [[s * 0.11, 0.02, -0.27], [s * 0.11, 0.02, 0.2], [s * 0.11, 0.07, 0.29], [s * 0.11, 0.16, 0.3]], 0.014); for (const z of [-0.18, 0.12]) kit.rod(g, '#5b4030', [s * 0.11, 0.02, z], [s * 0.1, 0.12, z], 0.012) } kit.box(g, '#8a5f3c', 0.27, 0.03, 0.52, 0, 0.11, 0)
      if (load === 0) for (const [x, z] of [[-0.06, -0.15], [0.07, -0.13], [0, 0.0]]) { kit.disk(g, '#a5733f', 0.06, 0.15, x, 0.14, z, 0.06, 12); kit.ring(g, '#3b3a42', 0.061, 0.007, x, 0.25, z).rotation.x = Math.PI / 2 }
      if (load === 1) for (let i = 0; i < 7; i++) kit.ball(g, ['#8f7a66', '#d9cdb8', '#6b4c34'][i % 3], 0.1, 0.05 * (i % 2 ? 1 : -1), 0.15 + i * 0.022, -0.1 + 0.02 * (i % 3), 0.035, 0.15)
      if (load === 2) for (let i = 0; i < 6; i++) kit.ball(g, i % 2 ? '#e6dcc2' : '#d2c29c', 0.075, (i % 2 ? 1 : -1) * 0.055, 0.18 + 0.08 * Math.floor(i / 4), -0.17 + 0.1 * (i % 3), 0.055, 0.07)
      if (load === 3) { for (const [x, y, z] of [[-0.05, 0.14, -0.13], [0.06, 0.14, 0], [0, 0.26, -0.1]]) kit.box(g, '#c79a63', 0.14, 0.11, 0.13, x, y, z); for (let i = 0; i < 4; i++) kit.ball(g, '#b9c3cb', 0.02, -0.05 + i * 0.03, 0.385, -0.1, 0.014, 0.06) } return g }
    const HIDE = ['#5a3a28', '#2b2527', '#7a4e30', '#3f2c24', '#a9764a', '#2b2527', '#5a3a28', '#8a5a36', '#33262a'], FUR = ['#7a5a42', '#4a3a34', '#8f7a66'], teams = ways.map((w, i) => {
      const h = horse(kit, root, HIDE[i], i % 3 === 1 ? '#e8d9bc' : '#1f1b1c'), s = sledge(i % 4), man = doll(kit, root, FUR[i % 3], { skirt: FUR[i % 3], hat: ['#2b2527', '#6b4a35'][i % 2], hair: '#6d4630' }), arms = [-1, 1].map((q) => limb(kit, man, FUR[i % 3], q)); kit.ring(h.body, '#8a2b22', 0.115, 0.022, 0, 0.38, 0.16).rotation.x = 0.3; for (const q of [-1, 1]) { kit.rod(s, '#6d4b34', [q * 0.1, 0.13, 0.24], [q * 0.15, 0.33, 0.66], 0.011); kit.ball(h.body, '#f2c94a', 0.024, q * 0.12, 0.42, 0.2) } return { w, h, s, man, arms, i }
    })
    // And one team that has changed places.
    const jokeSled = sledge(9), seat = horse(kit, root, '#8a5a36', '#e8d9bc'), farmer = doll(kit, root, '#7a5a42', { hat: '#6b4a35', hair: '#c9cacc', trousers: '#33405a' }), pull = [-1, 1].map((q) => limb(kit, farmer, '#7a5a42', q)); for (let i = 0; i < 9; i++) kit.ball(jokeSled, i % 2 ? '#e3c264' : '#d4ae4e', 0.09, -0.08 + 0.08 * (i % 3), 0.15, -0.16 + 0.13 * Math.floor(i / 3), 0.045, 0.08)
    { const b = seat.body; kit.ball(b, '#c8231f', 0.14, 0, 0.36, -0.06, 0.142, 0.19); for (const z of [-0.14, -0.02]) kit.ball(b, '#fff3e0', 0.146, 0, 0.36, z, 0.148, 0.02); kit.ball(seat.head, '#1d4f9a', 0.062, 0, 0.085, 0, 0.05, 0.06); kit.ring(seat.head, '#fff3e0', 0.056, 0.015, 0, 0.07, 0).rotation.x = Math.PI / 2; kit.ball(seat.head, '#fff3e0', 0.027, 0, 0.145, 0) }
    const ropes = [-1, 1].map(() => { const g = kit.live(root); kit.rod(g, '#d9c59a', [0, 0, 0], [0, 1, 0], 0.008); return g }), UP = V(0, 1, 0)

    const q = new T.Quaternion(), a = V(), b = V(), c = V(), size = 0.92, spot = (w: (typeof ways)[number], d: number, out: T.Vector3) => { w.way.at(Math.max(0.01, d), p); return name.put(p.x, p.y, 0, out) }
    const place = (o: T.Object3D, w: (typeof ways)[number], d: number) => { spot(w, d - 0.09, a); spot(w, d + 0.09, b); spot(w, d, c); o.position.copy(c); if (a.distanceTo(b) > 0.05) o.rotation.set(-Math.atan2(b.y - a.y, a.distanceTo(b)), Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ') }
    const LANE = MID.z - FAR * S - 0.35, CX = MID.x + (tall ? -0.2 : 0.4), jx = (t: number) => t < JOKE ? CX + lerp(7.6, 2.6, part(t, 9, JOKE)) : CX + lerp(2.6, -1.75, part(t, JOKE, SEEN + 1.2)), wide: [number, number, number] = [MID.x, 1.1, MID.z + 0.7], lead = (t: number) => { const w = ways[8]; w.way.at(far(t, w) - 0.1, p); return name.put(p.x, p.y).add(V(0, 0.35, 0)).toArray() as [number, number, number] }
    const bells = (at: number, step: number, n: number, vol: number) => beat(at, step, n, (i) => { sound.note(i % 2 ? 93 : 98, { voice: 'glass', dur: 0.12, vol }); sound.note(i % 2 ? 100 : 96, { voice: 'glass', dur: 0.1, vol: vol * 0.7 }) }), TUNE = ['69:.5 74:.5 78:.5 76:.5 74:1', '71:.5 74:.5 79:.5 78:.5 76:1', '73:.5 76:.5 81:.5 79:.5 76:1', '78:.5 76:.5 74:.5 73:.5 74:1']
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 900, to: 1700, dur: 1.4, vol: 0.05 })], ...bells(GO, 0.18, 54, 0.028), ...beat(GO + 0.1, 0.24, 41, (i) => sound.note(i % 2 ? 43 : 46, { voice: 'wood', dur: 0.06, vol: 0.09 })), ...beat(GO + 0.4, 1.2, 8, (i) => { sound.tune(TUNE[i % 4], { bpm: 150, voice: 'brass', vol: 0.05 }); [50, 57].forEach((n) => sound.note(n + [0, 5, 7, 0][i % 4], { voice: 'organ', dur: 1.1, vol: 0.035 })) }),
        ...beat(3.2, 0.11, 66, (i) => sound.note(64 + [0, 2, 5, 7, 9][i % 5] + (i > 40 ? 5 : 0), { voice: 'wood', dur: 0.05, vol: 0.06 })), ...beat(0.4, 0.5, 9, () => sparks.burst(teams[8].h.g.localToWorld(V(0, 0.52, 0.55)), { n: 4, colors: ['#ffffff', '#f6ecf0'], up: 0.25, speed: 0.12, gravity: -0.3, size: 0.035, life: 0.8 })),
        [DONE, () => sound.tune('74:.5 78:.5 81:.5 86:1.5', { bpm: 240, voice: 'brass', vol: 0.08 })], chord(sound, DONE, [50, 57, 62, 66], { dur: 1.2 }),
        ...beat(JOKE + 0.1, 0.52, 9, (i) => { sound.hiss({ from: 1100, to: 700, dur: 0.3, vol: 0.06 }); sound.note(i % 2 ? 41 : 38, { voice: 'brass', dur: 0.22, vol: 0.06 }) }), ...beat(JOKE + 0.2, 0.52, 9, (i) => sound.note(i % 2 ? 93 : 98, { voice: 'glass', dur: 0.25, vol: 0.04 })),
        [SEEN, () => sound.tune('66:.5 r:.5 65:1.5', { bpm: 200, voice: 'wood', vol: 0.14 })], [SEEN + 0.75, () => { sound.glide(900, 420, { dur: 0.55, type: 'sawtooth', vol: 0.05 }); sound.glide(760, 380, { dur: 0.6, type: 'triangle', vol: 0.06, delay: 0.06 }) }], [SEEN + 1.4, () => { perform('karsk', 'mitten'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, SEEN + 1.4, [50, 57, 62, 66, 69], { dur: 2 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 8, pitch: 15, near: 0.075, target: lead(1) }, { at: 1, turn: 4, pitch: 17, near: 0.09, target: lead(1.7) }, { at: 2.4, turn: 0, pitch: 25, near: 0.17, target: lead(3.2) }, { at: 5, turn: -4, pitch: 42, near: 0.32, high: 0.32, target: wide }, { at: DONE, turn: -2, pitch: 46, near: 0.3, high: 0.3, target: wide }, { at: JOKE - 0.4, turn: -2, pitch: 46, near: 0.3, high: 0.3, target: wide },
        { at: JOKE + 0.9, turn: 10, pitch: 15, near: 0.088, high: 0.085, target: [jx(JOKE + 1.4), 1.6, LANE - 0.35] }, { at: SEEN, turn: 4, pitch: 15, near: 0.088, high: 0.085, target: [jx(SEEN) - 0.1, 1.6, LANE - 0.45] }, { at: SEEN + 0.95, turn: 3, pitch: 15, near: 0.088, high: 0.085, target: [jx(SEEN) - 0.3, 1.6, LANE - 0.6] }, { at: SEEN + 2.4, turn: 0, pitch: 47, near: 0.3, high: 0.3, target: wide }, { at: END, turn: 0, pitch: 47, near: 0.3, high: 0.3, target: wide },
      ]),
      light: (t) => ({ night: 0.12 * (1 - ramp(t, 3, 9)), sky: ['#8d9fd6', '#ffc3b4'], sun: '#ffb58f', much: 0.85 * hold(t, 0, 0.6, END - 0.8, END) }),
      play(t) {
        snow.spread(ramp(t, -0.6, 0.7) * (1 - ramp(t, END - 0.4, END)))
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.05 + 0.05 * dice(i, 2))) % 1; a.set(MID.x - 8 + 16 * dice(i, 3) + 0.2 * Math.sin(t + i), 0.9 + 4 * (1 - k), 5.6 + 8.6 * dice(i, 4)); flakes.put(i, a, q.identity(), Math.abs(Math.sin(t * 3 + i)) * hold(t, 0, 0.6, END - 0.6, END)) } flakes.send()
        const j = jx(t), here = hold(t, JOKE - 0.1, JOKE + 0.4, SEEN + 0.1, SEEN + 0.4), blame = hold(t, SEEN + 0.1, SEEN + 0.4, END - 0.7, END - 0.3)
        for (const { w, h, s, man, arms, i } of teams) {
          const d = far(t, w), slow = part(w.way.long - d, 0.01, 0.35) * part(t, GO, GO + 0.3), stop = ramp(d, w.way.long - 0.02, w.way.long - 0.003); place(h.g, w, d); h.g.scale.setScalar(size); h.trot(t * 13 + i, slow); place(s, w, d - 0.37); s.scale.setScalar(size)
          const x = h.g.position.x; h.look(lerp(lerp(0.12 * Math.sin(t * 0.9 + i), Math.max(-1, Math.min(1, (j - x) * 0.7)), here), 1, blame), 0.06 * Math.sin(t * 1.7 + i) * (1 - slow))
          // On the load while it goes, and beside the horse when it stands.
          man.scale.setScalar(size); a.set(0, 0.13 + 0.015 * Math.abs(Math.sin(t * 13 + i)) * slow, 0.13).multiplyScalar(size).applyQuaternion(s.quaternion).add(s.position); b.copy(h.g.position).add(c.set(0.36, 0, 0.08)); b.y = floor(b.x, b.z); man.position.lerpVectors(a, b, stop); man.position.y += 0.16 * hop(stop, 0, 1); man.rotation.set(0, lerp(s.rotation.y, lerp(0, -1.1, blame), stop), 0)
          arms.forEach((m, k) => { m.rotation.set(lerp(-1.25 + 0.1 * Math.sin(t * 13), 0, stop), 0, (k ? 1 : -1) * 1.1 * blame * stop) })
        }
        const counts = [0, 0]; for (const { at, turn, w, open, kind } of stalls) { const k = part(far(t, w) - open, 0, 0.45); tents[kind].put(counts[kind]++, at, q.setFromAxisAngle(UP, turn), k > 0 ? 1.04 * pop(k) : 0) }
        tents.forEach((m, k) => { for (let i = counts[k]; i < m.n; i++) m.put(i, UP, q, 0); m.send() })
        guests.forEach(({ s, to, turn, i }) => { const k = ramp(far(t, s.w) - s.open, 0.5, 1.3), cheer = hold(t, DONE, DONE + 0.2, DONE + 1, DONE + 1.3); a.lerpVectors(s.at, to, k); a.y += 0.05 * Math.abs(Math.sin(t * 9 + i)) * (k < 1 ? 1 : 0.15 + cheer); folk[i % 4].put(i >> 2, a, q.setFromAxisAngle(UP, k < 1 ? s.turn + (i % 2 ? 0 : Math.PI) : turn + 0.5 * Math.sin(t * 0.8 + i)), k > 0 ? 0.62 : 0) }); folk.forEach((m) => m.send())

        const on = t > 9, step = t * 6, y = floor(j, LANE), sit = -1.0; for (const o of [jokeSled, seat.g, farmer, ...ropes]) o.visible = on
        const [y0, y1] = [j + 0.22, j + 0.82].map((x) => Math.max(floor(x, LANE), floor(x, LANE + 0.13), floor(x, LANE - 0.13))); jokeSled.position.set(j + 0.52, Math.max((y0 + y1) / 2, floor(j + 0.52, LANE)), LANE); jokeSled.rotation.set(Math.atan2(y1 - y0, 0.6), -Math.PI / 2, 0, 'YXZ'); jokeSled.scale.setScalar(1.15); farmer.position.set(j - 0.35, y + 0.03 * Math.abs(Math.sin(step)), LANE); farmer.rotation.set(0.42 + 0.08 * Math.sin(step * 2), -Math.PI / 2, 0, 'YXZ')
        const hey = hold(t, SEEN + 0.5, SEEN + 0.75, END, END + 1); seat.g.position.set(j + 0.68, jokeSled.position.y + 0.12, LANE); seat.g.rotation.set(0, -Math.PI / 2, 0); seat.g.scale.setScalar(size); seat.body.rotation.x = sit; seat.body.position.set(0, 0.1, 0.16); seat.neck.rotation.set(0.75, 0, 0); seat.head.rotation.set(0.12 - 0.35 * hey, 1.15 * hold(t, JOKE + 1.4, JOKE + 1.9, END, END + 1), 0.1 * Math.sin(t * 2.4)); seat.feet.forEach((l, i) => { const front = i % 2; l.position.set((i < 2 ? -1 : 1) * 0.075, front ? 0.4 : 0.17, front ? 0.03 : -0.2); l.rotation.x = front ? -0.75 + 0.1 * Math.sin(t * 5 + i) : -1.35 })
        pull.forEach((m, i) => { grip(m, a.set((i ? 1 : -1) * 0.12, 0.24, -0.06)); farmer.updateMatrix(); a.applyMatrix4(farmer.matrix); b.set(j + 0.18, jokeSled.position.y + 0.18, LANE + (i ? -0.12 : 0.12)); const g = ropes[i]; g.position.copy(a); c.subVectors(b, a); g.scale.set(1, c.length(), 1); g.quaternion.setFromUnitVectors(UP, c.normalize()) })
      },
    }
  },
})
