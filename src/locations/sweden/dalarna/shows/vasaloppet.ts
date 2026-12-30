import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, blanket, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { ROUND_D } from '../stage'

export const title = 'Skiers draw the tracks'

export default defineFinale({
  text: 'Just before the finish of Vasaloppet somebody in local costume waits with a wreath, and has to hang it around the neck of the winner at full speed. She is the kranskulla, and it is she who decides whether to try. For the women’s race there is a kransmas.',
  source: 'https://sv.wikipedia.org/wiki/Kranskulla',

  // Snow falls on the grey land. A field of skiers draws the name, the wreath lands on the winner, and long after dark the last one comes in, to the same applause.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), bare = (x: number, z: number) => Math.max(0.06, land.floor(x, z)), floor = (x: number, z: number) => bare(x, z) + 0.07
    const GO = 1.7, WON = 11.4, LAST = 13, IN = 16.6, END = 19.3, name = onLand(stage, 'DALARNA', floor, { at: [-8.6, 10.6], wide: 12, own: ROUND_D }), line = pen(name.strokes, 0.02), N = 24 // more of them, and the first meet the last in every A
    const snow = blanket(root, new T.MeshStandardMaterial({ color: '#f4f8fc', roughness: 0.8 }), bare, { at: [-7.2, 11.9], wide: 19.6, deep: 11.8, over: 0.07, rim: 18.7 })
    const groove = new T.MeshStandardMaterial({ color: '#5f94c8', roughness: 0.7, side: T.DoubleSide }), track = band(root, name.strokes, line.starts, groove, { half: 0.085, z: 0.012, put: (x, y, z) => name.put(x, y, z) }), ridge = band(root, name.strokes, line.starts, new T.MeshStandardMaterial({ color: '#eaf3fb', side: T.DoubleSide }), { half: 0.03, z: 0.02, put: (x, y, z) => name.put(x, y, z) })
    const flakes = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.05)), 260)

    // ---------- skiers: one pose for each half of a double pole ----------
    const SUITS = ['#2a6fc0', '#e2453a', '#f2c230', '#2f8f5f', '#7a4fa8', '#f07a2a']
    const skier = (g: T.Object3D, c: string, bend: number, live = false) => { const d = doll(kit, g, c, { trousers: '#23283a', hat: c }); d.rotation.x = bend * 0.55; d.position.y = 0.03; for (const s of [-1, 1]) { kit.box(g, '#f2f2f2', 0.035, 0.015, 0.72, s * 0.05, 0.005, 0.05); const a = limb(kit, d, c, s); a.rotation.x = lerp(-1.9, 0.5, bend); kit.rod(a, '#3a3f4c', [s * 0.03, -0.17, 0], [s * 0.04, -0.2 + lerp(-0.1, -0.05, bend), lerp(-0.42, -0.42, bend)], 0.009) } if (!live) return; return d }
    const poses = [0, 1].map((k) => SUITS.map((c) => crowd(root, mould((g) => skier(g, c, k)), Math.ceil(N / 6)))), last = kit.live(root); skier(last, '#f07a2a', 0.45); kit.halo(last, '#fff0b8', 1.5, 0, 0.55, 0.25, { always: true, strength: 0.75 }); kit.ball(last, kit.lit('#fffbe0'), 0.03, 0, 0.56, 0.14)
    poses.flat().forEach((c) => (c.mesh.castShadow = true))

    // ---------- the finish ----------
    const e = line.at(line.long, V()), fin = name.put(e.x, e.y), GATE = V(fin.x + 0.9, 0, fin.z + 2.9).setY(floor(fin.x + 0.9, fin.z + 2.9)), arch = kit.live(root); arch.position.copy(GATE); arch.rotation.y = 0.15
    for (const s of [-1, 1]) kit.box(arch, '#8f3a2c', 0.12, 1.15, 0.12, s * 0.75, -0.1, 0); kit.box(arch, '#8f3a2c', 1.85, 0.3, 0.1, 0, 1, 0); kit.sign(arch, 'MORA', 0.24, 0, 1.15, 0.06, { bg: '#8f3a2c', ink: '#fff6df' }); kit.cut(arch, '#5b3a30', [[-1, 0], [1, 0], [0, 0.28]], 0.2, 0, 1.3, 0)
    const girl = kit.live(root), g0 = doll(kit, girl, '#f4efe3', { skirt: '#22315e', scarf: '#c8372d' }), hands = [-1, 1].map((s) => limb(kit, g0, '#f4efe3', s)); kit.box(g0, '#d8402f', 0.1, 0.14, 0.02, 0, 0.04, 0.12); girl.position.copy(GATE).add(V(-0.5, 0, -0.55)); girl.rotation.y = 2.6; girl.scale.setScalar(1.1)
    const wreath = kit.live(root); { const r = kit.ring(wreath, '#3f7a3a', 0.15, 0.042); r.rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) kit.ball(wreath, i % 3 ? '#5fa04a' : '#d8402f', 0.034, Math.cos(i * 0.7) * 0.15, 0.025, Math.sin(i * 0.7) * 0.15); kit.box(wreath, '#1267a8', 0.05, 0.16, 0.01, 0, -0.16, 0.175); kit.box(wreath, '#fbcb16', 0.02, 0.16, 0.012, 0, -0.16, 0.175) }
    const fans = Array.from({ length: 12 }, (_, i) => { const d = doll(kit, root, ['#c8553c', '#3f78b5', '#e2a93a', '#4f8a5a'][i % 4], { hat: ['#f4f1ea', '#c8372d', '#1267a8'][i % 3] }), a = limb(kit, d, '#c8553c', i % 2 ? 1 : -1); d.position.set(GATE.x + (i % 2 ? 1.25 : -1.3) - (i % 2 ? -1 : 1) * 0.12 * Math.floor(i / 6), 0, GATE.z - 0.9 + (Math.floor(i / 2) % 6) * 0.34); d.position.y = floor(d.position.x, d.position.z); d.rotation.y = i % 2 ? -1.7 : 1.7; return { d, a, y: d.position.y } })
    const table = kit.live(root); table.position.set(GATE.x + 0.75, floor(GATE.x + 0.75, GATE.z + 0.9), GATE.z + 0.9); kit.box(table, '#e6d6b8', 0.6, 0.3, 0.26); for (let i = 0; i < 4; i++) { kit.disk(table, '#ffffff', 0.035, 0.07, -0.2 + i * 0.13, 0.3, 0); kit.disk(table, '#4a3a86', 0.03, 0.005, -0.2 + i * 0.13, 0.37, 0) }

    const w = V(), p = V(), q = new T.Quaternion(), UP = V(0, 1, 0), first = name.strokes[0].at(0), START = V(-10.6, 0, 14.9).setY(floor(-10.6, 14.9))
    const OUT = GATE.distanceTo(fin) / name.size, spot = (d: number, side = 0, out = V()) => { if (d < 0) { name.put(first.x, first.y, 0, out).lerp(START, Math.min(1.3, -d / 2)); out.x += side * 6 * Math.min(1, -d) } else if (d <= line.long) { line.at(d, w); name.put(w.x + side * 0.4, w.y, 0, out) } else out.lerpVectors(fin, GATE, (d - line.long) / OUT); return out.setY(floor(out.x, out.z)) }
    const lead = (t: number) => -1.6 + pace(t, GO, WON, 0.08) * (line.long + OUT + 1.6) + Math.max(0, t - WON) * 2.2, slow = (t: number) => line.long * 0.93 + pace(t, LAST - 0.6, IN, 0.1) * (line.long * 0.07 + OUT), mid: [number, number, number] = [-8.6, 0.5, 11.6]
    const SIDE = V(GATE.x - 0.42, 0, GATE.z + 0.95), cheer = (t: number) => hold(t, WON - 0.9, WON - 0.3, WON + 0.9, WON + 1.4) + hold(t, IN - 0.7, IN, END - 0.3, END), clap = (at: number, n: number): Cue[] => beat(at, 0.09, n, () => sound.hiss({ from: 2400, to: 1500, dur: 0.07, vol: 0.05 }))
    const cow = (at: number, n: number): Cue[] => beat(at, 0.17, n, (i) => sound.note(i % 2 ? 80 : 77, { voice: 'bell', dur: 0.14, vol: 0.05 }))
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 700, to: 1100, dur: 2.2, vol: 0.05 })], [GO - 0.05, () => { sound.note(40, { voice: 'wood', dur: 0.4, vol: 0.35 }); sound.hiss({ from: 3000, to: 300, dur: 0.4, vol: 0.2 }) }],
        ...beat(GO + 0.3, 0.4, 24, (i) => { sound.hiss({ from: 1800, to: 3600, dur: 0.3, vol: 0.05 }); sound.note([45, 45, 52, 45, 43, 43, 50, 43][i % 8], { voice: 'wood', dur: 0.2, vol: 0.13 }) }), ...beat(GO + 0.3, 1.6, 6, (i) => sound.tune(['69:1 72:.5 76:1.5 74:1', '71:1 74:.5 79:1.5 76:1', '72:1 76:.5 81:1.5 79:1'][i % 3], { bpm: 150, voice: 'brass', vol: 0.05 })),
        ...cow(WON - 1, 11), [WON - 0.05, () => { sound.tune('76:.5 81:.5 85:.5 88:2', { bpm: 250, voice: 'brass', vol: 0.09 }); sparks.burst(GATE.clone().setY(GATE.y + 0.6), { n: 34, colors: ['#ffffff', '#dfeef6'], up: 1.6 }) }], chord(sound, WON, [45, 57, 61, 64], { dur: 1.6 }),
        // Everybody has gone home, almost.
        [LAST, () => sound.tune('57:2 64:2 61:3', { bpm: 130, voice: 'organ', vol: 0.05 })], ...beat(LAST + 0.1, 0.55, 6, () => sound.hiss({ from: 1500, to: 2600, dur: 0.4, vol: 0.05 })), ...cow(IN - 0.8, 15), ...clap(IN - 0.4, 16),
        [IN, () => { perform(); sound.tune('69:.5 73:.5 76:.5 81:2.5', { bpm: 210, voice: 'brass', vol: 0.09 }) }], chord(sound, IN, [45, 57, 61, 64, 69], { dur: 2.5 }),
      ],
      shots: [{ at: 0, turn: -10, pitch: 30, near: 0.42, target: [-9, 0.5, 12.4] }, { at: GO, turn: -6, pitch: 18, near: 0.16, target: START.clone().setY(START.y + 0.4).toArray() }, ...follow((t) => spot(lead(t)), GO + 0.9, 5.4, (t) => ({ turn: -6, pitch: lerp(22, 32, part(t, 3, 5.4)), near: lerp(0.15, 0.22, part(t, 3, 5.4)), off: [0, 0.2, 0.3] })), { at: 8, turn: -6, pitch: 46, near: 0.42, target: mid }, { at: WON - 1.3, turn: -7, pitch: 48, near: 0.42, target: mid }, { at: WON - 0.35, turn: 6, pitch: 17, near: 0.105, target: [GATE.x - 0.1, GATE.y + 0.5, GATE.z] }, { at: LAST - 0.4, turn: 8, pitch: 17, near: 0.115, target: [GATE.x - 0.05, GATE.y + 0.5, GATE.z] }, { at: LAST + 1.1, turn: 0, pitch: 26, near: 0.2, target: [GATE.x - 0.6, GATE.y + 0.4, GATE.z - 1.4] }, { at: IN + 0.3, turn: 4, pitch: 20, near: 0.15, target: [GATE.x, GATE.y + 0.55, GATE.z - 0.2] }, { at: IN + 1.7, turn: -7, pitch: 48, near: 0.44, target: mid }, { at: END, turn: -7, pitch: 47, near: 0.45, target: mid }],
      light: (t) => ({ night: 0.92 * ramp(t, WON + 0.9, LAST + 0.6) * (1 - ramp(t, END - 0.8, END)), sky: t > WON + 0.8 ? ['#16224d', '#5a6fa8'] : ['#8fc0e6', '#eef4f8'], sun: t > WON + 0.8 ? '#9db8ff' : '#fff4e0', much: 0.8 * hold(t, 0, 1, END - 0.9, END) }),
      play(t) {
        snow.spread(ramp(t, 0.1, 1.5))
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.16 + 0.08 * dice(i, 2))) % 1; p.set(-16.5 + 16.5 * dice(i, 3) + 0.3 * Math.sin(t + i), 6.5 * (1 - k), 6.5 + 10.5 * dice(i, 4)); flakes.put(i, p, q.identity(), hold(t, 0, 0.4, END - 0.6, END) * (0.5 + 0.5 * dice(i, 5))) } flakes.send()
        const d0 = lead(t); track.shown(d0); ridge.shown(d0)
        for (let i = 0; i < N; i++) {
          const row = Math.floor(i / 3), far = i === 0 ? d0 : d0 - 1.15 * ramp(t, 8.6, WON - 0.3) + 1.6 * Math.max(0, t - WON) - 0.22 - row * 0.19 * (1 + 0.25 * part(t, GO, 6)) - 0.12 * dice(i, 1), side = i === 0 ? 0 : ((i % 3) - 1) * 0.12 * (d0 < 0.2 ? 1 : 0.55), beatNow = Math.sin(t * 7.8 - i * 0.7) > 0 ? 1 : 0, gone = far - line.long - OUT, on = i < N && (i ? gone < 1.4 && t < LAST + 0.1 : t < WON + 1.7) ? pop(part(t, 0.7 + dice(i, 3) * 0.5, 1.1 + dice(i, 3) * 0.5)) * (i ? 1 - ramp(gone, 1.1, 1.4) : 1) : 0
          spot(far, side, p); const at = p.clone(); spot(far + 0.09, side, p).sub(at); if (i === 0 && t > WON) { at.lerpVectors(GATE, SIDE, 1 - Math.exp((WON - t) * 3)); at.z += 9 * part(t, WON + 1, WON + 2) ** 1.5; at.y = floor(at.x, at.z) + 0.1 * Math.abs(Math.sin((t - WON) * 9)) * hold(t, WON + 0.35, WON + 0.45, WON + 0.9, WON + 1); p.set(t < WON + 0.3 ? -0.3 : 0.05, 0, 1) } else if (gone > 0) { at.addScaledVector(V(0.1, 0, 1), gone * name.size); at.y = floor(at.x, at.z); p.set(0.1, 0, 1) }
          q.setFromAxisAngle(UP, Math.atan2(p.x, p.z)); for (const k of [0, 1]) poses[k][i % 6].put(Math.floor(i / 6), at, q, k === (t < GO || (i === 0 && t > WON - 0.1) ? 0 : beatNow) ? on * 0.74 : 0)
          if (i === 0) { const thrown = part(t, WON - 0.3, WON); if (thrown <= 0) wreath.position.copy(girl.position).add(V(0.16, 0.62 + 0.03 * Math.sin(t * 6), -0.12)); else wreath.position.lerpVectors(girl.position.clone().add(V(0.16, 0.62, -0.12)), at.clone().add(V(0, 0.27, 0.03)), thrown).add(V(0, 0.4 * hop(thrown, 0, 1), 0)); wreath.rotation.x = 0.42 * thrown; wreath.visible = on > 0.05 && t > GO }
        }
        poses.flat().forEach((c) => c.send())
        const s = slow(t); last.visible = t > LAST - 0.6; spot(s, 0, p); last.position.copy(p); if (t < IN) { spot(s + 0.08, 0, w); last.rotation.y = Math.atan2(w.x - p.x, w.z - p.z) } last.rotation.x = 0.1 * Math.sin(t * 5.7) * (1 - part(t, IN - 0.1, IN + 0.2)); last.position.y += 0.18 * Math.abs(Math.sin((t - IN) * 8)) * hold(t, IN + 0.1, IN + 0.2, IN + 1.4, IN + 1.6); last.scale.setScalar(0.8)
        const c = cheer(t); fans.forEach(({ d, a, y }, i) => { d.position.y = y + 0.12 * Math.min(1, c) * Math.abs(Math.sin(t * 9 + i)); a.rotation.x = -2.8 * Math.min(1, c) + 0.4 * Math.sin(t * 14 + i) * c }); hands.forEach((h) => (h.rotation.x = t < WON ? -2.1 - 0.7 * part(t, WON - 0.4, WON - 0.1) : -2.4 * Math.min(1, c)))
        for (const o of [arch, girl, table]) { const k = pop(part(t, 0.9, 1.4)); o.visible = k > 0.01; o.scale.setScalar(Math.max(0.01, k * (o === girl ? 1.1 : 1))) } for (const { d } of fans) d.visible = t > 1.2
      },
    }
  },
})
