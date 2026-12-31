// Four stories on the cliffs: the Pulpit Rock and the ice that made it, the boulder in the crack, a cinema on the edge, and a very long staircase.
import * as T from 'three'
import type P from './location'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { inside as at, show } from '../parts'

/** How high the two plateaus are in their own drawings: behind the Pulpit and at Kjerag, and the Pulpit itself. */
export const KH = 4.3
const PH = 4.8
export interface Site { to: P2; turn: number; size: number }

/** `F` turns the camera distances of the drawings into those of this map. */
export function rocks({ kit, root, sound, sparks, secret, act }: World3D<keyof typeof P.secrets>, F: number, sites: { pulpit: Site; kjerag: Site; stairs: Site }) {
    /** A piece of the scene with its own drawing: `from` on the drawing lands on `to` on the map, turned and scaled about the water. */
    const frame = (from: P2, { to, turn, size }: Site) => { const g = kit.group(root, to[0], 0, to[1]); g.rotation.y = turn; g.scale.setScalar(size); return kit.group(g, -from[0], 0, -from[1]) }
    /** A person who only has to stand there: all in one piece, so a whole queue costs a single draw. */
    const statue = (...a: Parameters<typeof kit.person>) => { const p = kit.person(...a); for (const o of [p.g, p.head, p.armL, p.armR, p.legL, p.legR]) o.userData.live = false; return p }
    /** Moves the point the camera looks at from stop to stop. The last stop is the first one again: after a show the camera stays, and nothing may jump. */
    const pan = (o: T.Object3D, t: number, stops: [at: number, x: number, y: number, z: number][]) => { const i = stops.findIndex(([at]) => at > t), [b, ...q] = stops[i < 0 ? stops.length - 1 : i], [a, ...p] = stops[i < 1 ? (i < 0 ? stops.length - 1 : 0) : i - 1], k = ramp(t, a, Math.max(b, a + 0.01)); o.position.set(lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)) }
    const PULPIT = frame([5.65, -4], sites.pulpit), CRAGS = frame([19.5, 1], sites.kjerag), KJERAG = kit.group(CRAGS, 19.5, 0, 1); KJERAG.rotation.y = -1.15; const MID = kit.group(KJERAG, 0.2, 0, 5.3)
    /** A block of granite with steep, streaky sides. The outline runs clockwise seen from above, or the other way: both work. */
    const crag = (p: T.Object3D, outline: P2[], h: number, { y = -0.1, rough = 0.3, tones = ['#a39b93', '#8b8480', '#b9b0a5', '#97908c'], top = '#c4bba9', lid = 0.05 } = {}) => {
      const pts: P2[] = [], area = outline.reduce((s, [x, z], i) => { const [u, v] = outline[(i + 1) % outline.length]; return s + x * v - u * z }, 0)
      const line = area > 0 ? outline : [...outline].reverse()
      line.forEach(([x, z], i) => {
        const [u, v] = line[(i + 1) % line.length], n = Math.max(1, Math.round(Math.hypot(u - x, v - z) / 0.42))
        for (let k = 0; k < n; k++) { pts.push([lerp(x, u, k / n), lerp(z, v, k / n)]) }
      })
      const N = pts.length, levels = 7, pos: number[] = [], col: number[] = [], c = new T.Color()
      const cx = pts.reduce((s, q) => s + q[0], 0) / N, cz = pts.reduce((s, q) => s + q[1], 0) / N
      const v = (i: number, j: number): number[] => {
        j = (j + N) % N
        const [x, z] = pts[j], d = Math.hypot(x - cx, z - cz) || 1, push = i === levels ? 0 : (dice(j, 5) - 0.6) * rough + (dice(i, j) - 0.5) * rough * 0.5 + 0.12 * rough * (levels - i)
        return [x + ((x - cx) / d) * push, y + ((h - y) * i) / levels, z + ((z - cz) / d) * push]
      }
      for (let i = 0; i < levels; i++)
        for (let j = 0; j < N; j++) {
          const A = v(i, j), B = v(i, j + 1), C = v(i + 1, j), D = v(i + 1, j + 1)
          for (const [k, tri] of [[A, C, B], [B, C, D]].entries()) {
            c.set(tones[Math.floor(dice(j, 11) * tones.length)]).multiplyScalar(0.86 + 0.2 * dice(j * 2 + k, i) + 0.05 * (i / levels))
            for (const q of tri) { pos.push(...q); col.push(c.r, c.g, c.b) }
          }
        }
      kit.mesh(p, kit.colored(pos, col), '#ffffff')
      kit.area(p, top, pts, { y: h - 0.01, h: lid, soft: false })
    }
    // Kjerag, and the crack that runs through it.
    crag(CRAGS, [[19.3, 0.57], [18, -1.8], [18.5, -4.4], [20.4, -6], [23.6, -5.4], [24.8, -1.88]], KH, { top: '#b0b094' }); crag(CRAGS, [[19.7, 1.43], [18.8, 3.6], [19.4, 6], [21.4, 7.4], [23.4, 6.6], [24.8, 3], [24.8, -0.83]], KH, { top: '#b0b094' })
    const pulpit = kit.live(PULPIT)
    crag(pulpit, [[4.45, -5.5], [4.45, -2.5], [6.85, -2.5], [6.85, -5.5]], PH, { rough: 0.12, top: '#eae2d0', lid: 0.07, tones: ['#c9beb0', '#b3a99d', '#d8cdbd', '#bfb4a6'] })
    kit.path(pulpit, '#7b746d', [[4.5, -4.95], [5.3, -5.05], [6.1, -4.9], [6.8, -5]], 0.05, { y: PH + 0.075 }) // the crack across the top
    crag(PULPIT, [[4, -7.7], [4.1, -5.3], [7.2, -5.3], [7.3, -7.5]], KH, { rough: 0.3, top: '#b3b396' })

    // ---------- the Pulpit Rock: what the ice did ----------
    const ice = kit.live(pulpit)
    crag(ice, [[4.1, -5.2], [4.0, -2], [5.2, -0.6], [7.4, -0.5], [8.5, -1.6], [8.8, -4.4], [8.3, -5.6]], 4.9, { rough: 0.7, tones: ['#dff1f7', '#bfe0ec', '#eef8fb', '#a9d3e4'], top: '#f4fafc', lid: 0.1 })
    const chunks = [[3.75, -3.8, 1.25, 2.4], [4.95, -1.85, 1.15, 1.2], [6.27, -1.85, 1.35, 1.2], [7.5, -3.8, 1.2, 2.4]].flatMap(([x, z, w, d], i) => [0, 1, 2].map((k) => { const g = kit.live(pulpit, x, 0.8 + k * 1.6, z); crag(g, [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0.78, { y: -0.8, rough: 0.05, top: '#cabfb0', lid: 0.02, tones: ['#bcb1a4', '#cabfb0', '#a89e93', '#b3a99d'] }); return { g, x, y: 0.8 + k * 1.6, z, i, k, start: 4.6 + [0, 0.75, 1.05, 1.8][i] + k * 0.13 } }))
    const hiker = kit.person(pulpit, 5.65, PH + 0.06, -4.6, { coat: '#e8402f', size: 1.35, hat: '#f2c23a' })
    const sitter = statue(pulpit, 5.2, PH - 0.14, -2.48, { coat: '#e8402f', size: 1.35, hat: '#f2c23a' }); sitter.legL.rotation.x = sitter.legR.rotation.x = -1.1; sitter.g.userData.live = true
    const brink = kit.live(pulpit), cinema = kit.live(PULPIT, 5.65, KH, -6.1), gear = kit.live(cinema)
    act('pulpit', pulpit, {
      seconds: 12.6,
      cues: [[0.2, () => sound.hiss({ from: 300, to: 1500, dur: 1.2, vol: 0.12 })], [2.3, () => sound.glide(240, 90, { dur: 1.2, type: 'triangle', vol: 0.06 })], ...[4.6, 5.35, 5.65, 6.4].flatMap((s, i): [number, () => void][] => [[s, () => { sound.note(35, { voice: 'wood', vol: 0.3, dur: 0.6 }); sound.hiss({ from: 500, to: 120, dur: 0.9, vol: 0.22 }) }], [s + 1, () => { sound.hiss({ from: 1600, to: 400, dur: 0.7, vol: 0.18 }); sparks.burst(at(PULPIT, [3.75, 4.9, 6.25, 7.5][i], 0.3, [-3, -1.3, -1.3, -3][i]), { n: 26, colors: ['#ffffff', '#bfe6ee'], up: 3, speed: 1.6, size: 0.09, spread: 0.5 }) }]]), [10.4, () => sound.tune('67 72 76:2', { bpm: 200, voice: 'glass' })]],
      idle() { gear.visible = true; gear.scale.setScalar(1) },
      play(t, dt) {
        if (dt) show(gear, 1 - ramp(t, 0.5, 0.8) + ramp(t, 11.6, 12)) // no film screens in the Ice Age
        const up = ramp(t, 0, 1.2) * (1 - ramp(t, 2.4, 4.4))
        ice.visible = up > 0.01; ice.scale.y = Math.max(0.01, up)
        for (const { g, x, y, z, i, start } of chunks) {
          const f = Math.max(0, t - start), low = Math.max(-0.5, y - 5.5 * f * f), out = Math.min(1, f) * 0.7
          g.visible = t > 1.1 && low > -0.5
          g.position.set(x + (i === 0 ? -out : i === 3 ? out : 0), low, z + (i === 1 || i === 2 ? out : 0.2 * out))
          g.scale.setScalar(low < 0.7 ? Math.max(0.05, (low + 0.5) / 1.2) : 1)
          g.rotation.set(f * 0.7, 0, (i === 0 ? 1 : -1) * f * 0.5)
        }
        // Somebody small walks out to try the new balcony.
        hiker.g.visible = t > 8.1; sitter.g.visible = t === 0
        const go = t === 0 ? 1 : ramp(t, 8.2, 10), sit = t === 0 ? 1 : ramp(t, 10.1, 10.5)
        hiker.g.position.set(5.2, PH + 0.06 - 0.2 * sit, lerp(-5.6, -2.58, go) + 0.1 * sit)
        hiker.walk(go < 1 ? t * 11 : 0, go < 1 && t > 0 ? 0.7 : 0)
        if (sit > 0) { const w = t ? 0.25 * Math.sin(t * 5) : 0; hiker.legL.rotation.x = -1.1 * sit + w; hiker.legR.rotation.x = -1.1 * sit - w }
        hiker.armL.rotation.z = -2.4 * hold(t, 10.7, 11, 12, 12.4); hiker.armR.rotation.z = -hiker.armL.rotation.z
        pan(brink, t, [[0, 5.5, 4.9, -2.7], [0.4, 5.5, 4.9, -2.7], [1.5, 5.7, 3.7, -2.7], [7.3, 5.7, 3.7, -2.7], [9.8, 5.5, 4.9, -2.7]])
      },
      // Low on the water while the cliff comes down, then up and over the edge: the other way round from Kjerag next door.
      focus: 0.5 * F, look: brink, walk: [[0, 26, 26, 0.8], [0.4, 26, 26, 0.8], [1.9, 40, 23, 0.62], [7.3, 40, 22, 0.62], [9.8, 32, 58, 0.42]], photo: 6,
    })

    // ---------- Kjerag ----------
    const stuck = kit.live(MID, -0.2, KH, -5.75)
    { // An egg of granite, worn flat where everybody stands.
      const a = new T.IcosahedronGeometry(1, 2).attributes.position, pos: number[] = [], col: number[] = [], c = new T.Color()
      for (let i = 0; i < a.count; i++) {
        const [x, y, z] = [a.getX(i), a.getY(i), a.getZ(i)], n = 1 + 0.16 * (dice(Math.round(x * 50) + Math.round(y * 50) * 3, Math.round(z * 50)) - 0.5)
        pos.push(x * n * 0.6 + 0.05 * y, Math.min(0.05, y * n * 0.62 - 0.46), z * n * 0.52)
        if (i % 3 === 0) c.set(['#cfc6b8', '#bdb3a6', '#c6bcae', '#b1a89c'][Math.floor(dice(i, 7) * 4)])
        col.push(c.r, c.g, c.b)
      }
      kit.mesh(stuck, kit.colored(pos, col), '#ffffff')
    }
    const line = ['#e8402f', '#f2c23a', '#3f8fae', '#7a5aa0', '#5b9a63'].map((coat, i) => kit.person(stuck, -0.95 - i * 0.48, 0.05, 0, { coat, size: 1.2, turn: Math.PI / 2, hat: i % 2 ? '#ffffff' : undefined, hair: ['#e0b04a', '#4a2f22', '#8a5a2c'][i % 3] }))
    const snapper = kit.person(stuck, 1.5, 0.05, 0.05, { coat: '#33405a', size: 1.2, turn: -Math.PI / 2 }); kit.box(snapper.head, '#1f1f26', 0.13, 0.09, 0.09, 0, 0.03, 0.12); snapper.armL.rotation.x = snapper.armR.rotation.x = -1.9
    const waiting = kit.live(stuck); for (const [i, coat] of [[2, '#3f8fae'], [3, '#7a5aa0'], [4, '#5b9a63']] as const) statue(waiting, -0.95 - i * 0.48, 0.05, 0, { coat, size: 1.2, turn: Math.PI / 2, hat: i % 2 ? '#ffffff' : undefined, hair: ['#e0b04a', '#4a2f22', '#8a5a2c'][i % 3] })
    { const s = statue(waiting, 1.5, 0.05, 0.05, { coat: '#33405a', size: 1.2, turn: -Math.PI / 2 }); kit.box(s.head, '#1f1f26', 0.13, 0.09, 0.09, 0, 0.03, 0.12); s.armL.rotation.x = s.armR.rotation.x = -1.9 }
    const flash = kit.halo(stuck, '#ffffff', 2.2, 1.25, 0.55, 0.05, { always: true, strength: 1 })
    const lunch = kit.live(line[2].g, 0.1, 0.2, 0.17); kit.box(lunch, '#c98d4e', 0.13, 0.06, 0.1); kit.box(lunch, '#e2b04a', 0.12, 0.025, 0.09, 0, 0.06, 0)
    const turns = [0.5, 3], bird = kit.gull(stuck, 0, 0, 0, 0.9)
    const snaps = [1.75, 4.2, 6.7]
    act('boulder', stuck, {
      seconds: 10,
      cues: [...snaps.map((s): [number, () => void] => [s, () => { sound.note(96, { voice: 'wood', dur: 0.05, vol: 0.12 }); sound.hiss({ from: 5000, to: 3000, dur: 0.12, vol: 0.08 }) }]), [7.6, () => sound.tune('55:.5 55:.5 55', { bpm: 200, voice: 'wood' })], [8.6, () => sound.tune('60:.5 58:.5 55', { bpm: 170, voice: 'brass', vol: 0.05 })]],
      idle(t) { line[0].g.rotation.x = 0; line[0].head.rotation.x = 0.35 + 0.25 * Math.sin(t * 2); line[1].head.rotation.y = 0.5 * Math.sin(t); stuck.position.y = KH },
      play(t) {
        waiting.visible = t === 0; snapper.g.visible = t > 0; line.forEach((p, i) => (p.g.visible = t > 0 || i < 2)); lunch.visible = false
        flash.visible = snaps.some((s) => t > s && t < s + 0.14)
        line.forEach((p, i) => {
          const place = (n: number) => -0.95 - n * 0.48
          // Everybody moves up one when somebody steps out.
          let x = place(i), moving = false
          for (const [k, s] of [...turns, 5.5].entries()) if (k < i) { x += 0.48 * ramp(t, s + 0.1, s + 0.7); moving ||= t > s + 0.1 && t < s + 0.7 }
          let turn = Math.PI / 2
          p.head.rotation.set(0, 0, 0); p.g.rotation.z = 0; p.armL.rotation.z = p.armR.rotation.z = 0
          if (i < 3) {
            const s = [...turns, 5.5][i], posed = hold(t, s + 0.8, s + 1, s + 1.6, s + 1.8)
            x = lerp(x, 0, ramp(t, s, s + 0.8)); moving ||= t > s && t < s + 0.8
            if (i < 2) { x += (1 + i * 0.05 + (i ? 1.2 : 1.7)) * ramp(t, s + 1.8, s + 2.7); moving ||= t > s + 1.8 && t < s + 2.7 }
            turn -= (Math.PI / 2) * (i < 2 ? posed : ramp(t, s + 0.8, s + 1))
            p.walk(moving ? t * 13 : 0, moving ? 0.6 : 0)
            if (i === 0) { p.armL.rotation.z = -2.5 * posed; p.armR.rotation.z = 2.5 * posed }
            if (i === 1) { p.armL.rotation.z = -1.5 * posed; p.armR.rotation.z = 1.5 * posed; p.legR.rotation.z = 1.35 * posed; p.g.rotation.z = 0.1 * Math.sin(t * 9) * posed }
            if (i === 2) { const sit = ramp(t, 7, 7.3); p.legL.rotation.x = p.legR.rotation.x = -1.5 * sit; p.armR.rotation.x = -1.7 * sit * (0.75 + 0.25 * Math.sin(t * 5)); p.g.position.y = 0.05 - 0.17 * sit; lunch.visible = sit > 0.5 }
          } else {
            p.walk(moving ? t * 13 : 0, moving ? 0.6 : 0)
            const cross = hold(t, 7.7, 8, 9.6, 9.9); p.armL.rotation.z = -2.3 * cross * Math.abs(Math.sin(t * 6 + i)); p.armR.rotation.z = 2.3 * cross * Math.abs(Math.sin(t * 6 + i)); p.g.position.y = 0.05 + 0.08 * cross * Math.abs(Math.sin(t * 9 + i * 2))
          }
          p.g.position.x = x; p.g.position.z = -0.42 * hold(x, 0.75, 1.2, 1.75, 2.2); p.g.rotation.y = turn // behind the photographer's back
        })
        // A gull takes the way underneath. There is room.
        const fly = part(t, 5, 7.4); bird.visible = fly > 0 && fly < 1; bird.position.set(-0.9 * fly ** 3, -1.5 - 0.3 * Math.sin(fly * 3), lerp(-3.2, 3.6, fly)); bird.rotation.set(0, -Math.PI / 2, 0); bird.flap(t * 11)
      },
      // The queue from above. Then down into the crack: this is what they stand on.
      focus: 0.33 * F, look: [0, -0.5, 0.2], walk: [[0, -20, 36], [1.9, -22, 35], [2.9, -36, 26, 0.6], [3.9, -48, 18, 0.55], [10, -52, 16, 0.55]], photo: 4.3,
    })

    // ---------- the cinema on the cliff ----------
    const SW = 1.8, SH = 1.45, SX = 0.24 // there is room to walk past the screen on the left
    const sheet = kit.live(cinema, SX, 0.5, 0.8); kit.box(sheet, '#e9ecef', SW, SH, 0.04, 0, 0.5, 0); for (const s of [-1, 1]) kit.rod(sheet, '#3b3f4c', [s * 0.94, 0, 0], [s * 0.94, 2.05, 0], 0.04)
    const roll = kit.live(gear, SX, 0, 0.8); kit.rod(roll, '#f4f5f6', [-0.9, 0, 0], [0.9, 0, 0], 0.1); kit.rod(roll, '#3b3f4c', [-0.97, 0, 0], [0.97, 0, 0], 0.05)
    // The projector stands behind the audience, on three legs, and its reels turn in line with the film.
    const PX = 0.98, PZ = 2.95; kit.box(gear, '#4b4f5a', 0.16, 0.2, 0.32, PX, 0.92, PZ); kit.ball(gear, kit.glow('#dff0ff', '#9fb0c0'), 0.07, PX, 1.03, PZ - 0.17); for (const s of [-1, 1]) kit.ring(gear, '#2b2e38', 0.1, 0.03, PX, 1.2, PZ + s * 0.12).rotation.y = Math.PI / 2; for (const [a, b] of [[-0.14, -0.12], [0.14, -0.12], [0, 0.16]]) kit.rod(gear, '#2b2e38', [PX, 0.94, PZ], [PX + a, 0.56, PZ + b], 0.016)
    kit.halo(gear, '#bcd8ff', 1.4, PX, 1.03, PZ - 0.25, { strength: 0.5 })
    const film = kit.live(cinema, SX, 1, 0.83)
    kit.box(film, kit.lit('#9fd0f0'), SW - 0.1, SH - 0.1, 0.01, 0, 0.05, 0); kit.box(film, kit.lit('#d9ecf5'), 0.6, 0.12, 0.012, -0.5, 1, 0); kit.cut(film, kit.lit('#6b5a55'), [[0.05, 0.05], [0.84, 0.05], [0.84, 1.18], [-0.02, 1.18], [0.12, 0.7]], 0.014)
    kit.halo(film, '#bfe0ff', 4.6, 0, 0.7, 0.4, { strength: 0.4, always: true })
    const hero = (p: T.Object3D, c: string) => { const g = kit.live(p); kit.ball(g, c, 0.06, 0, 0, 0, 0.11); kit.ball(g, c, 0.05, 0, 0.15, 0); for (const [x, y, u, v] of [[-0.03, 0.07, -0.13, 0.2], [0.03, 0.07, 0.12, 0.16], [-0.03, -0.07, -0.1, -0.2], [0.03, -0.07, 0.09, -0.19]]) kit.rod(g, c, [x, y, 0], [u, v, 0], 0.022); return g }
    const star = hero(film, '#22202b')
    const fans = Array.from({ length: 9 }, (_, i) => { const g = kit.live(cinema); kit.lathe(g, ['#d8573c', '#3b7ea1', '#e9b23b', '#6f9e5b', '#8a5a9e'][i % 5], [[0, 0], [0.17, 0], [0.13, 0.25], [0, 0.32]], 0, 0, 0, 10); kit.ball(g, ['#f2c23a', '#e8402f', '#ffffff'][i % 3], 0.11, 0, 0.42, 0); kit.ball(g, kit.lit('#fff4c8'), 0.028, 0, 0.45, 0.1); return g })
    const actor = kit.person(cinema, 0.3, 0, 3.55, { coat: '#22202b', trousers: '#22202b', hair: '#3a2a20', size: 1.6, turn: Math.PI })
    const seats = fans.map((_, i): P2 => [-0.85 + (i % 5) * 0.42 + (i > 4 ? 0.21 : 0), i > 4 ? 2.6 : 2.0])
    secret('cinema', cinema, {
      seconds: 11, solo: true, when: 'night', otherwise: 'A film screen, up here? The show starts after dark.', // sits on Preikestolen while the ice carves it
      cues: [[0.4, () => sound.hiss({ from: 700, to: 500, dur: 2, vol: 0.05 })], [3, () => sound.tune('43:.75 43:.75 46:.5 48:.5 43:.75 43:.75 41:.5 42:.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [5.6, () => sound.tune('55:.75 55:.75 58:.5 60:.5', { bpm: 190, voice: 'brass', vol: 0.07 })], [6.6, () => sound.glide(900, 160, { dur: 0.8 })], [8.6, () => sound.tune('60 64 67 72:2', { bpm: 260, voice: 'brass', vol: 0.08 })], [8.7, () => sparks.burst(at(cinema, 0, 1, 2.1), { n: 50, colors: ['#fff3c4', '#ffffff', '#ffdf8a'], up: 2.6, speed: 1.3, size: 0.07, spread: 0.9 })]],
      play(t) {
        const rise = ramp(t, 1.2, 2.2) * (1 - ramp(t, 10.6, 11)); sheet.visible = rise > 0.02; sheet.scale.y = Math.max(0.01, rise); roll.position.y = 0.66 + 1.84 * rise
        film.visible = t > 2.8 && t < 10.5
        fans.forEach((g, i) => {
          const s = 0.2 + i * 0.2, k = part(t, s, s + 1.9), cheer = hold(t, 8.5, 8.7, 10, 10.4), [x, z] = seats[i]
          // From the path at the back, past the screen, and to a seat.
          const past = part(k, 0, 0.55), down = part(k, 0.55, 1)
          g.position.set(lerp(lerp(-1.35, -0.98, past), x, down), lerp(0.05, 0.57, ramp(past, 0.72, 0.85)) + 0.05 * Math.abs(Math.sin(t * 12)) * (k < 1 ? 1 : 0) + 0.2 * cheer * Math.abs(Math.sin(t * 8 + i)), lerp(lerp(-1.3, 1.3, past), z, down)); show(g, hold(t, s, s + 0.2, 10.5, 10.8))
          g.rotation.y = lerp(k < 1 ? 0.6 : Math.PI, Math.PI, down) + Math.PI * hold(t, 8.2 + i * 0.03, 8.5, 20, 21)
        })
        // On the screen he climbs, slips, and drops out of the picture …
        star.position.set(0.02 + 0.02 * Math.sin(t * 8), 0.3 + 0.6 * ramp(t, 3, 6.3) + 0.04 * Math.abs(Math.sin(t * 5)) - 2 * part(t, 6.5, 7.2) ** 2, 0.03); star.rotation.z = 0.2 * Math.sin(t * 6) + 5 * part(t, 6.5, 7.2)
        star.visible = t < 6.95
        // … and comes up over the real edge.
        actor.g.visible = t > 7 && t < 10.7
        const up = ramp(t, 7.1, 8.3)
        actor.g.position.set(0.3, lerp(-0.85, 0.57, up) + 0.3 * hop(t, 8.3, 8.8), lerp(3.95, 3.3, ramp(t, 8, 8.5)))
        actor.armL.rotation.x = actor.armR.rotation.x = -2.7 * (1 - ramp(t, 8.3, 8.6)) + 0.3 * Math.sin(t * 9) * (1 - up)
        actor.armR.rotation.z = 2.6 * hold(t, 8.6, 8.9, 10.3, 10.6); actor.g.rotation.y = Math.PI * (1 - ramp(t, 8.8, 9.2))
      },
      focus: 0.27 * F, look: [0, 1.85, 1.7], photo: 5.5,
    })


    // ---------- Flørli: 4,444 steps ----------
    const cliff = kit.live(frame([0, 0], sites.stairs), 0, 0, 0), TOP = KH + 0.05, LONG = 2.8
    { // A rib of rock that carries the stairs down to the water.
      const pos: number[] = [], col: number[] = [], c = new T.Color(), rows = 13, xs = [-1.25, -0.95, -0.72, -0.3, 0.3, 0.72, 0.95, 1.25]
      const v = (i: number, j: number) => { const side = j < 2 || j > 5, y = i ? lerp(0.12, TOP - 0.03, (i - 1) / (rows - 2)) : -0.1, z = i ? lerp(LONG + 0.08, 0.03, Math.min(1, (i - 1) / (rows - 2))) : LONG + 0.22, low = j === 0 || j === 7 ? 1.1 : side ? 0.4 : 0; return i === rows ? [xs[j], TOP - 0.03 - low * 0.4, -0.7] : [xs[j] + (side ? 0.16 * (dice(i, j) - 0.5) : 0), Math.max(-0.1, y - low - (side ? 0.2 * dice(j, i) : 0)), z - (side ? 0.12 * dice(i, j + 9) : 0) ] }
      for (let i = 0; i < rows; i++) for (let j = 0; j < 7; j++) for (const [n, tri] of [[[i, j], [i, j + 1], [i + 1, j]], [[i, j + 1], [i + 1, j + 1], [i + 1, j]]].entries()) { c.set(['#b1a79b', '#a39a90', '#bdb0a2', '#a59d93'][Math.floor(dice(i * 2 + n, j) * 4)]); for (const [a, b] of tri) { pos.push(...v(a, b)); col.push(c.r, c.g, c.b) } }
      kit.mesh(cliff, kit.colored(pos, col), '#ffffff')
    }
    const STEPS = 30, step = (k: number): [number, number] => [lerp(0.16, TOP + 0.02, k), lerp(LONG, 0, k)]
    for (let i = 0; i < STEPS; i++) { const [y, z] = step(i / (STEPS - 1)); kit.box(cliff, i % 2 ? '#d9b27a' : '#c99b5f', 0.56, 0.05, 0.13, 0, y - 0.03, z); if (i % 5 === 0) kit.rod(cliff, '#a87a4c', [0.29, y - 0.05, z], [0.29, y + 0.28, z], 0.014) }
    { const [y0, z0] = step(0), [y1, z1] = step(1); kit.rod(cliff, '#5b6e5a', [-0.42, y0 + 0.08, z0], [-0.42, y1 + 0.04, z1], 0.075); kit.rod(cliff, '#a87a4c', [0.29, y0 + 0.28, z0], [0.29, y1 + 0.28, z1], 0.016); for (const s of [-0.22, 0.22]) kit.rod(cliff, '#8a6238', [s, y0 - 0.07, z0], [s, y1 - 0.07, z1], 0.03) }
    for (const [k, x, h] of [[0.12, 0.5, 0.5], [0.3, -0.6, 0.4], [0.45, 0.55, 0.45], [0.66, 0.5, 0.4], [0.8, -0.6, 0.4]]) { const [y, z] = step(k); kit.tree(cliff, x, z, h, y - 0.12, '#7fae55') }
    kit.area(cliff, '#a59d93', [[-1.2, 2.5], [1.6, 2.5], [1.7, 4.3], [-1.1, 4.2]], { h: 0.16 }); kit.house(cliff, '#f4efe2', 0.72, 3.5, { w: 0.75, d: 1, h: 0.6, floors: 2, pitch: 0.4, y: 0.16, roof: '#6d6a6a', chimney: false })
    const climber = kit.person(cliff, 0, 0, 0, { coat: '#e8402f', hat: '#f2c23a', size: 1.2 }), local = kit.person(cliff, 0, 0, 0, { coat: '#c04f8a', trousers: '#2b2f3a', hair: '#e4e2dc', size: 1.15, turn: Math.PI })
    const marks = ['1', '1000', '2500', '4443', '4444'].map((s) => { const g = kit.live(cliff); kit.sign(g, s, 0.4); g.rotation.y = 0.5; return g }), when = [0.5, 1.9, 3.9, 6.9, 8.2]
    const upTo = (t: number) => 0.06 + 0.3 * part(t, 0.5, 2) + 0.27 * part(t, 2.5, 4.2) + 0.33 * part(t, 5, 7) + 0.04 * part(t, 7.9, 8.2)
    secret('stairs', cliff, {
      seconds: 11,
      cues: [...Array.from({ length: 9 }, (_, i): [number, () => void] => [0.5 + i * 0.18, () => sound.note(55 + i, { voice: 'wood', dur: 0.1, vol: 0.14 })]), ...Array.from({ length: 6 }, (_, i): [number, () => void] => [2.6 + i * 0.3, () => sound.note(64 + i, { voice: 'wood', dur: 0.1, vol: 0.12 })]), ...Array.from({ length: 5 }, (_, i): [number, () => void] => [5.1 + i * 0.42, () => sound.note(70 + i, { voice: 'wood', dur: 0.12, vol: 0.1 })]), [4.3, () => sound.hiss({ from: 900, to: 400, dur: 0.5, vol: 0.1 })], [4.7, () => sound.tune('79:.5 81:.5 83', { bpm: 280, voice: 'glass' })], [8.3, () => { sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 190, voice: 'brass' }); sparks.burst(at(cliff, 0, TOP + 0.6, 0), { n: 30, colors: ['#ffd23f', '#ffffff', '#e8402f'] }) }]],
      idle(t) { climber.head.rotation.x = -0.35 + 0.15 * Math.sin(t * 0.8) },
      play(t) {
        const on = t > 0 && t < 10.6, k = on ? upTo(t) : 0.06, [y, z] = step(k), moving = (t > 0.5 && t < 2) || (t > 2.5 && t < 4.2) || (t > 5 && t < 7) || (t > 7.9 && t < 8.2), puffed = hold(t, 4.2, 4.4, 4.8, 5) + hold(t, 7, 7.2, 7.7, 7.9), top = ramp(t, 8.2, 8.6), sit = on ? 1 - ramp(t, 0, 0.25) : 1
        climber.g.position.set(-0.14, y - 0.13 * sit + (moving ? 0.05 * Math.abs(Math.sin(t * 12)) : 0), z - 0.35 * top - 0.03 * sit); climber.g.rotation.y = on ? Math.PI * hold(t, 0.2, 0.5, 8.6, 8.9) : 0; climber.g.rotation.x = 0.55 * puffed; climber.walk(t * 12, moving ? 0.8 : 0); if (sit) climber.legL.rotation.x = climber.legR.rotation.x = -1.35 * sit
        const joy = hold(t, 8.8, 9, 10.1, 10.4); climber.armL.rotation.z = -2.6 * joy; climber.armR.rotation.z = 2.6 * joy; climber.head.rotation.x = on ? 0 : -0.35
        // Somebody who does this before breakfast.
        const quick = part(t, 3.2, 6), [ly, lz] = step(quick); local.g.visible = t > 3.1 && t < 10.6; local.g.position.set(lerp(0.15, 0.42, ramp(t, 6, 6.5)), ly + 0.05 * Math.abs(Math.sin(t * 16)) * (quick < 1 ? 1 : 0), lz - 0.4 * ramp(t, 6, 6.5)); local.walk(t * 16, quick > 0 && quick < 1 ? 0.8 : 0); local.g.rotation.y = Math.PI * (1 - ramp(t, 6.4, 6.8)); local.armR.rotation.z = 2.4 * hold(t, 7, 7.2, 10, 10.3) * (0.9 + 0.1 * Math.sin(t * 10))
        marks.forEach((g, i) => { const s = when[i], e = i < 4 ? when[i + 1] - 0.1 : 10.3; show(g, t > s && t < e ? pop(part(t, s, s + 0.3)) : 0); g.position.set(-0.75, y + 0.85, z + 0.1) })
        climber.g.scale.setScalar(1.2 * (t > 10.6 ? 1 - hold(t, 10.6, 10.7, 10.8, 11) : 1) + 0.001)
      },
      focus: 0.29 * F, look: [0, 3.7, 1.2], photo: 8.9, walk: [[0, -20, 34], [11, -34, 26]],
    })

}
