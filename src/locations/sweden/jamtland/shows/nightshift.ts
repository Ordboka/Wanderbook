import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { clearSky, dotted, hill, ribbon } from '../stage'

export const title = 'The night shift in Åre'
const MID: [number, number] = [-6.6, -11.6]

export default defineFinale({
  text: 'The stripes on a freshly made ski slope are not just for show. They give the snow a bigger surface, so that the cold night air can freeze it harder. The people who make them drive up and down while everybody else sleeps, and only when the slopes are closed.',
  source: 'https://www.skistar.com/en/inspiration/preparation-of-slopes/',

  // Two snow groomers write the name in the dark, each from its own end. The sun comes up, the lift starts, the drivers take the very first run, and fall asleep where they stop.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(); clearSky(stage)
    const GO = 1.9, DONE = 11.6, FIRST = 12.7, STOP = 15.5, END = 19.2
    // The mountain faces the audience, so that all of the name can be read.
    const snow = new T.MeshStandardMaterial({ color: '#f1f6fd', roughness: 0.85 }), slope = hill(root, snow, land.floor, { at: MID, wide: 12.6, deep: 7.4, edge: 0.78, top: (x, z) => 1.75 + 0.52 * (MID[1] + 2.9 - z) + 0.04 * Math.sin(x * 1.3 + z) }), floor = (x: number, z: number) => slope.floor(x, z) + 0.02
    const name = onLand(stage, 'JÄMTLAND', floor, { at: [MID[0] - 0.12, MID[1] + 0.25], wide: 8.7, own: { Ä: [0.7, (p) => [p([0, 0], [0.35, 1], [0.7, 0]), p([0.17, 0.34], [0.53, 0.34]), ...[0.12, 0.58].map((x) => p([x - 0.07, 1.2], [x + 0.07, 1.2]))]] } }), { lines, dots } = dotted(name.strokes), S = name.size, put = (x: number, y: number, z: number) => name.put(x, y, z)
    const DARK = '#2f5fa8', PALE = '#a9c8ee', lanes = Array.from({ length: 9 }, (_, i): [number, number, string] => [-0.112 + i * 0.0249, -0.112 + (i + 1) * 0.0249, i % 2 ? PALE : DARK])
    // Each machine has four letters, and the dots are the last thing the first one does.
    const crews = [[...lines.filter((s) => s.letter < 4), ...dots], lines.filter((s) => s.letter > 3)].map((own, i) => {
      const line = pen(own, 0), g = kit.live(root), RED = ['#d8402f', '#e8a02c'][i]
      kit.box(g, '#23262e', 0.44, 0.09, 0.09, 0, 0, 0.14); kit.box(g, '#23262e', 0.44, 0.09, 0.09, 0, 0, -0.14); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const w = kit.disk(g, '#8d95a0', 0.036, 0.01, -0.15 + k * 0.1, 0.045, s * 0.19, 0.036, 10); w.rotation.x = Math.PI / 2 }
      kit.box(g, RED, 0.4, 0.1, 0.24, 0, 0.09, 0); kit.box(g, RED, 0.19, 0.03, 0.23, 0.06, 0.35, 0); kit.box(g, kit.glow('#ffe2a0', '#8fb6d0'), 0.17, 0.16, 0.21, 0.06, 0.19, 0); kit.box(g, '#4a4f58', 0.12, 0.05, 0.2, -0.13, 0.19, 0)
      const blade = kit.box(g, '#e9edf2', 0.03, 0.13, 0.46, 0.3, 0.005, 0); blade.rotation.z = -0.2; kit.rod(g, '#4a4f58', [0.18, 0.07, 0], [0.29, 0.07, 0], 0.02); kit.box(g, '#23262e', 0.13, 0.05, 0.42, -0.3, 0.015, 0); kit.rod(g, '#4a4f58', [-0.18, 0.08, 0], [-0.3, 0.05, 0], 0.02)
      const lamp = kit.live(g, 0.06, 0.39, 0); kit.ball(lamp, kit.lit('#ffb52e'), 0.032); const flash = kit.live(lamp); kit.halo(flash, '#ffa52e', 1.1, 0, 0.05, 0, { always: true, strength: 0.75 })
      const beams = kit.live(g); for (const s of [-1, 1]) { kit.ball(g, kit.lit('#fff6d0'), 0.026, 0.2, 0.17, s * 0.085); kit.halo(beams, '#fff0bd', 0.8, 0.42, 0.1, s * 0.12, { always: true, strength: 0.7 }) } kit.halo(beams, '#fff0bd', 1.7, 0.8, 0.08, 0, { always: true, strength: 0.45 })
      return { line, g, flash, beams, track: ribbon(root, own, line.starts, lanes, put, 0.012), i }
    })
    const flakes = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.05)), 70)

    // ---------- spruces with snow on them, and the lift along the side ----------
    const wood = kit.live(root); for (let i = 0; i < 46; i++) { const a = -0.25 + (i / 46) * TAU, r = 0.86 + 0.1 * dice(i, 1), x = MID[0] + Math.cos(a) * r * 6.3, z = MID[1] + Math.sin(a) * r * 3.7; if (z > MID[1] + 2 && Math.abs(x - MID[0]) < 3.6) continue; const h = 0.42 + 0.25 * dice(i, 2), y = floor(x, z) - 0.04; kit.spruce(wood, x, z, h, y, { color: ['#2c5a50', '#37695a'][i % 2] }); kit.cone(wood, '#f4f8fd', h * 0.2, h * 0.34, x, y + h * 0.78, z, 8); kit.cone(wood, '#f4f8fd', h * 0.29, h * 0.2, x, y + h * 0.5, z, 8) }
    const L0 = V(-1.3, 0, -9.6), L1 = V(-1.85, 0, -13), masts = [0, 1, 2, 3].map((k) => { const p = L0.clone().lerp(L1, k / 3); return p.setY(floor(p.x, p.z)) }), UPY = 0.92, lift = kit.live(root)
    masts.forEach((p, k) => { kit.rod(lift, '#8a93a0', [p.x, p.y - 0.1, p.z], [p.x, p.y + UPY, p.z], 0.032); kit.rod(lift, '#8a93a0', [p.x - 0.24, p.y + UPY, p.z], [p.x + 0.24, p.y + UPY, p.z], 0.024); if (k) for (const s of [-1, 1]) kit.rod(lift, '#33373f', [masts[k - 1].x + s * 0.23, masts[k - 1].y + UPY + 0.02, masts[k - 1].z], [p.x + s * 0.23, p.y + UPY + 0.02, p.z], 0.01) })
    { const p = masts[0]; const hut = kit.house(lift, '#9b3a2c', p.x + 0.05, p.z + 0.62, { w: 0.62, d: 0.5, h: 0.34, y: floor(p.x + 0.05, p.z + 0.62) - 0.04, turn: 0, roof: '#f4f8fd', trim: '#f8f4ea', pitch: 0.42 }); kit.sign(hut, 'ÅRE', 0.15, 0, 0.43, 0.3, { bg: '#1c4f86', ink: '#ffffff' }) }
    const SUITS = ['#e2453a', '#2a8fc0', '#f2c230', '#7a4fa8', '#2f8f5f'], rider = SUITS.map((c) => crowd(root, mould((g) => { kit.rod(g, '#33373f', [0, 0, 0], [0, -0.32, -0.05], 0.012); kit.box(g, '#4a4f58', 0.3, 0.03, 0.14, 0, -0.52, 0.02); kit.box(g, '#4a4f58', 0.3, 0.2, 0.025, 0, -0.5, -0.05); for (const s of [-1, 1]) { const d = doll(kit, g, c, { hat: s > 0 ? c : '#33415e' }); d.scale.setScalar(0.62); d.position.set(s * 0.075, -0.56, 0.03) } }), 3))
    // The queue at the top. Everybody wants to be the first.
    const skier = (g: T.Object3D, c: string) => { const d = doll(kit, g, c, { trousers: '#23283a', hat: c }); d.position.y = 0.03; for (const s of [-1, 1]) { kit.box(g, '#f2c230', 0.035, 0.014, 0.6, s * 0.05, 0.005, 0.05); const a = limb(kit, d, c, s); a.rotation.x = -0.9; kit.rod(a, '#3a3f4c', [s * 0.03, -0.17, 0], [s * 0.06, -0.3, -0.24], 0.009) } }
    const queue = SUITS.map((c) => crowd(root, mould((g) => skier(g, c)), 4)), TOP = MID[1] - 2.35
    // ---------- the drivers ----------
    const team = crews.map((_, i) => { const g = kit.live(root), c = ['#d8402f', '#e8a02c'][i], lean = kit.live(g), d = doll(kit, lean, c, { trousers: '#3b414c', hat: '#2b3350' }), arms = [-1, 1].map((s) => limb(kit, d, c, s)); d.position.y = 0.03; const skis = kit.live(g); for (const s of [-1, 1]) kit.box(skis, '#2a6fc0', 0.04, 0.016, 0.66, s * 0.055, 0.006, 0.05); kit.box(d, '#e9f05a', 0.16, 0.03, 0.17, 0, 0.22, 0); const lids = kit.live(d); for (const s of [-1, 1]) kit.ball(lids, '#e2ac86', 0.018, s * 0.034, 0.437, 0.081); return { g, lean, arms, lids } })
    const X0 = MID[0] - 0.1, Z0 = TOP + 0.35, Z1 = MID[1] + 2.75, W = 4.25, run = (k: number, i: number, out = V()) => { const s = i ? 1 : -1, u = Math.min(1, k), x = X0 + s * (0.12 + (W + 0.45) * Math.sin(Math.min(1, u * 3.3) * Math.PI / 2) * (1 - ramp(u, 0.68, 1))) + 0.16 * Math.sin(u * 34) * hold(u, 0.05, 0.15, 0.8, 0.95), z = lerp(Z0, Z1, u); return out.set(x, floor(x, z), z) }
    const line2 = [0, 1].map((i) => { const pts = Array.from({ length: 121 }, (_, k) => run(k / 120, i)), g = new T.BufferGeometry(), pos: number[] = [], ix: number[] = []; pts.forEach((p, k) => { const a = pts[Math.min(120, k + 1)], b = pts[Math.max(0, k - 1)], dx = a.x - b.x, dz = a.z - b.z, l = Math.hypot(dx, dz) || 1; for (const o of [-0.055, -0.03, 0.03, 0.055]) pos.push(p.x - (dz / l) * o, p.y + 0.012, p.z + (dx / l) * o); if (k) for (const j of [0, 2]) { const q = (k - 1) * 4 + j; ix.push(q, q + 4, q + 1, q + 1, q + 4, q + 5) } }); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#7f9fd0', side: T.DoubleSide })); m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; root.add(m); return m })
    const zs = [0, 1, 2].map(() => { const g = kit.live(root); for (const [a, b] of [[[-0.5, 0.5], [0.5, 0.5]], [[0.5, 0.5], [-0.5, -0.5]], [[-0.5, -0.5], [0.5, -0.5]]]) kit.rod(g, '#2b4f8a', [a[0] * 0.2, a[1] * 0.2, 0], [b[0] * 0.2, b[1] * 0.2, 0], 0.026); return g })

    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), o = V(), up = V(), far = (t: number, i: number) => pace(t, GO, DONE, 0.08) * crews[i].line.long, spot = (t: number, i: number, out = V()) => { crews[i].line.at(far(t, i) + 0.12 * 0, out); return name.put(out.x, out.y, 0.012, out) }
    const sun = (t: number) => ramp(t, DONE - 1.2, FIRST), gone = (t: number) => part(t, FIRST, STOP) ** 1.15
    const lull = [57, 64, 61, 64, 59, 66, 62, 66]
    return {
      seconds: END,
      cues: [
        [0.3, () => sound.glide(40, 95, { dur: 1.2, vol: 0.14, type: 'sawtooth' })], [1.1, () => sound.tune('81 81', { bpm: 340, voice: 'brass', vol: 0.05 })], ...beat(GO, 0.6, 16, (i) => { sound.glide(62 + (i % 3) * 5, 58, { dur: 0.6, vol: 0.055, type: 'sawtooth' }); sound.hiss({ from: 600, to: 420, dur: 0.5, vol: 0.05 }) }),
        // The radio in the cab.
        ...beat(GO + 0.4, 0.3, 30, (i) => sound.note(lull[i % 8] + (i > 15 ? 12 : 0), { voice: 'glass', dur: 0.5, vol: 0.05 })), ...beat(GO + 0.4, 1.2, 8, (i) => [[45, 52], [47, 54]][i % 2].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.1, vol: 0.03 }))),
        [DONE, () => sound.hiss({ from: 900, to: 200, dur: 0.7, vol: 0.16 })], chord(sound, DONE + 0.2, [45, 57, 61, 64], { dur: 2.4 }), [DONE + 0.3, () => sound.tune('69:.5 73:.5 76:.5 81:1.5', { bpm: 170, voice: 'brass', vol: 0.06 })],
        ...beat(FIRST, 0.28, 10, (i): void => { sound.hiss({ from: i % 2 ? 2800 : 2100, to: 3600, dur: 0.24, vol: 0.09 }); sound.note([69, 73, 76, 78, 81, 78, 76, 73, 71, 69][i], { voice: 'wood', dur: 0.12, vol: 0.12 }) }),
        [STOP - 0.1, () => { sound.hiss({ from: 3400, to: 500, dur: 0.5, vol: 0.24 }); for (const i of [0, 1]) sparks.burst(run(1, i), { n: 26, colors: ['#ffffff', '#dfeef8'], up: 1.6, speed: 1.3, size: 0.05 }) }],
        ...beat(STOP + 0.75, 1.15, 3, (): void => { sound.glide(75, 130, { dur: 0.45, vol: 0.1, type: 'sawtooth' }); sound.glide(520, 300, { dur: 0.4, vol: 0.04, delay: 0.5 }) }), [STOP + 1, () => sound.tune('81:1 76:1 73:1 69:3', { bpm: 130, voice: 'glass', vol: 0.08 })],
      ],
      shots: [
        { at: 0, turn: 6, pitch: 20, near: 0.11, target: spot(0, 0).add(V(0.2, 0.2, 0)).toArray() }, { at: GO, turn: 0, pitch: 17, near: 0.07, target: spot(GO, 0).add(V(0.1, 0.15, 0)).toArray() },
        ...follow((t) => spot(t, 0), GO + 0.3, 5.2, (t) => ({ turn: -5, pitch: lerp(18, 26, part(t, GO, 5.2)), near: lerp(0.1, 0.2, part(t, GO, 5.2)), off: [0.2, 0.1, 0.2] })),
        { at: 7.4, turn: -6, pitch: 30, near: 0.33, target: [-6.4, 2.9, -11.5] }, { at: FIRST - 0.4, turn: -6, pitch: 28, near: 0.33, target: [-6.4, 2.9, -11.5] }, { at: STOP - 0.6, turn: -6, pitch: 28, near: 0.31, target: [-6.4, 2.7, -11.3] }, { at: STOP + 0.4, turn: -4, pitch: 16, near: 0.075, target: [X0, 2.15, Z1] }, { at: STOP + 1.7, turn: -4, pitch: 16, near: 0.075, target: [X0, 2.15, Z1] }, { at: STOP + 2.8, turn: -6, pitch: 28, near: 0.32, target: [-6.4, 2.7, -11.3] }, { at: END, turn: -6, pitch: 28, near: 0.33, target: [-6.4, 2.8, -11.3] },
      ],
      light: (t) => ({ night: 0.88 * hold(t, 0, 0.7, DONE - 1.4, FIRST), sky: t < DONE - 0.6 ? ['#101c44', '#3b5694'] : ['#6f9fdc', '#ffcfae'], sun: t < DONE - 0.6 ? '#9db8ff' : '#ffd2a8', much: t < DONE - 0.6 ? 0.8 * hold(t, 0, 0.7, DONE - 1.3, DONE - 0.6) : 0.8 * hold(t, DONE - 0.6, FIRST, END - 1, END) }),
      play(t) {
        slope.spread(t > 0 && t < END ? 1 : 0); let n = 0
        crews.forEach(({ line, g, flash, beams, track }, i) => {
          const d = far(t, i); track.shown(t > GO ? d : -1); spot(t, i, p)
          line.way(Math.min(line.long - 0.02, d), 0.07, o); name.put(line.at(d, w).x + o.x * 0.1, w.y + o.y * 0.1, 0.012, up).sub(p); w.set(0, 1, 0.5).normalize(); steer(g.quaternion, up.lengthSq() > 1e-7 ? up : up.set(1, 0, 0), w)
          // When they are done they roll down off the name, and stand there.
          const park = ramp(t, DONE + 0.1, FIRST + 0.2); if (park > 0) { const x = MID[0] + (i ? 2.3 : -2.5), z = MID[1] + 1.6; w.set(x, floor(x, z), z); p.lerp(w, park); p.y = floor(p.x, p.z); up.set(i ? 0.6 : -0.6, 0, 1); steer(o2.setFromAxisAngle(YUP, 0), up); g.quaternion.slerp(o2, Math.min(1, park * 3)) }
          g.position.copy(p); g.position.y += 0.004 * Math.sin(t * 40); g.scale.setScalar(S * 0.62); g.visible = t < END; flash.visible = Math.sin(t * 9 + i * 2) > 0 && sun(t) < 0.7; beams.visible = sun(t) < 0.6
          for (let k = 0; k < 35; k++, n++) { const life = (t * 1.9 + dice(k, i)) % 1, on = t > GO && t < DONE; w.set(-0.42 - 0.25 * life, 0.05 + 0.3 * life * (1 - life) * 4 * dice(k, 3), (dice(k, 4) - 0.5) * 0.5).multiplyScalar(S * 0.62).applyQuaternion(g.quaternion).add(p); flakes.put(n, w, q.identity(), on ? (1 - life) * 0.8 : 0) }
        }); flakes.send()
        const dawn = sun(t), ride = t > FIRST - 0.6 ? (t - FIRST + 0.6) * 0.09 : 0
        rider.forEach((c, k) => { for (let i = 0; i < c.n; i++) { const u = ((k + i * 5) / 15 + ride) % 1, a = u * 2, back = a > 1, v = back ? 2 - a : a; p.lerpVectors(masts[0], masts[3], v); let j = Math.min(2, Math.floor(v * 3)); const f = v * 3 - j; p.y = lerp(masts[j].y, masts[j + 1].y, f) + UPY + 0.02; p.x += back ? -0.23 : 0.23; j = 0; c.put(i, p, q.setFromEuler(e.set(0, back ? 0 : Math.PI, 0.05 * Math.sin(t * 2 + k + i))), dawn > 0.4 ? 0.85 : 0) } c.send() })
        queue.forEach((c, k) => { for (let i = 0; i < c.n; i++) { const m = k + i * 5, side = m % 2 ? 1 : -1, x = MID[0] + side * (0.75 + 0.27 * Math.floor(m / 2)), z = TOP + 0.12 * Math.sin(m * 2), late = STOP + 0.9 + 0.12 * Math.floor(m / 2), go = part(t, late, late + 3.4), pop0 = ramp(t, DONE - 0.4 + 0.05 * m, DONE + 0.05 * m)
          // Behind the drivers the others may start, down the two sides and never over the letters.
          const gx = MID[0] + side * lerp(Math.abs(x - MID[0]), 4.85 - 0.02 * m, ramp(go, 0, 0.26)) + 0.12 * Math.sin(go * 40 + m) * hold(go, 0.02, 0.1, 0.9, 1), gz = lerp(z, MID[1] + 2.2, go); p.set(gx, floor(gx, gz) + 0.07 * Math.abs(Math.sin(t * 8 + m)) * hold(t, FIRST - 0.6, FIRST - 0.3, STOP - 0.6, STOP), gz); c.put(i, p, q.setFromEuler(e.set(go > 0 && go < 1 ? 0.35 : 0.1, go > 0 && go < 1 ? side * lerp(1.1, 0.1, ramp(go, 0.2, 0.4)) + 0.5 * Math.cos(go * 40 + m) : 0, 0)), pop0 * 0.62) } c.send() })
        // The first run of the day belongs to those who made it.
        const k = gone(t), tired = ramp(t, STOP + 0.35, STOP + 1)
        team.forEach(({ g, lean, arms, lids }, i) => { g.visible = t > DONE + 0.3 && t < END; run(k, i, p); run(Math.min(1, k + 0.01), i, w).sub(p); g.position.copy(p); g.rotation.set(0, k > 0 && k < 0.985 ? Math.atan2(w.x, w.z) : 0, 0); g.scale.setScalar(0.72 * ramp(t, DONE + 0.3, DONE + 0.7) + 0.001); lean.rotation.set(k > 0 && k < 1 ? 0.35 : 0.06 * tired, 0, (i ? 1 : -1) * (0.3 * tired - 0.05 * hop(t, STOP, STOP + 0.4)) + (k < 1 ? 0.25 * Math.cos(k * 34) * hold(k, 0.03, 0.1, 0.85, 1) : 0) + 0.02 * tired * Math.sin(t * 2.7)); arms.forEach((a, s) => { a.rotation.x = k > 0 && k < 1 ? -0.9 : -2.7 * hold(t, STOP, STOP + 0.15, STOP + 0.4, STOP + 0.7); a.rotation.z = (s ? 1 : -1) * (k > 0 && k < 1 ? 0.5 : 0.05) }); lids.visible = tired > 0.7 })
        line2.forEach((m) => { m.visible = k > 0; m.geometry.setDrawRange(0, Math.round(k * 120) * 12) })
        zs.forEach((z, i) => { const u = ((t - STOP - 0.9) * 0.45 + i / 3) % 1; z.visible = t > STOP + 0.9 + i * 0.35 && t < END; z.position.set(X0 + 0.1 + 0.35 * u + 0.05 * Math.sin(t * 3 + i), floor(X0, Z1) + 0.55 + 0.75 * u, Z1); z.scale.setScalar(0.25 + 0.7 * Math.sin(u * Math.PI)) })
      },
    }
  },
})
const o2 = new T.Quaternion(), YUP = V(0, 1, 0)
