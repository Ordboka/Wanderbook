import * as T from 'three'
import { boing, dice, hold, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { flag, home } from '../../shared'
import { UP, atSea, folk, hush, plot } from '../stage'

export const title = 'Four boathouses and one rising coast'

export default defineFinale({
  text: 'The High Coast and the Finnish islands across the water are where people first noticed, and then worked out, that land can rise. Since the last Ice Age it has come up 800 metres in all. Anybody with a boathouse could have told them.',
  source: 'https://whc.unesco.org/en/list/898/',

  // A man builds a boathouse by the sea. The land rises, and his son has to build a new one further down, and so does his. The name comes up as mountains with a cap, one old beach after the other. The fourth has understood something.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, 2, 19, 3, 19)
    /** When it rises, and how far it is under the water before and after. */
    const LIFTS = [[0.25, 1.15], [3.4, 4.5], [6.4, 7.6], [9.6, 11], [15.3, 16.4]] as const, LOW = [-1.42, -0.98, -0.62, -0.29, 0, 0.07], END = 19.4
    const level = (t: number) => LIFTS.reduce((y, [a, b], i) => y + (LOW[i + 1] - LOW[i]) * ramp(t, a, b), LOW[0])
    const name = atSea(stage, 10.2, [8.75, 8.5]), hill = plot(stage, name.put(-1.75, -2.32)), { g } = hill, K = 0.78, aim = (x: number, y: number, z: number) => hill.aim(x * K, y * K, z * K)

    // ---------- the land, all of it in one piece that goes up ----------
    /** Terraces on the hill, from the top down: one for every boathouse. Each is [how far out it begins, how far out it ends, how high]. */
    const STEPS = [[0, 0.62, 1.06], [0.78, 1.18, 0.68], [1.34, 1.74, 0.35], [1.9, 2.34, 0.05]] as const, FRONT = 2.34
    const slope = (r: number) => { for (let i = 0; i < STEPS.length; i++) { const [a, b, h] = STEPS[i]; if (r <= b) { if (r >= a || !i) return h; const p = STEPS[i - 1]; return lerp(p[2], h, smooth(part(r, p[1], a))) } } return 0.05 - 1.2 * (r - FRONT) }
    const lines = name.strokes.map((s) => { const n = Math.max(2, Math.ceil(s.long / 0.03)), long = s.long < 0.1; return Array.from({ length: n + 1 }, (_, i) => s.at(i / n)).map((p) => ({ x: p.x, y: p.y, fat: long ? 1.45 : 1 })) }).flat()
    const dirt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), tone = new T.Color(), RED = ['#b4705c', '#c07e68', '#a5695a'], pick = (a: string[], i: number) => a[Math.floor(dice(i, 7) * a.length) % a.length]
    const paint = (h: number, i: number, cap: number) => (h > cap ? pick(['#5f8f4a', '#6b9c50', '#74a656'], i) : h < 0.035 ? pick(['#ecd9b0', '#e6cfa2'], i) : [0.13, 0.24, 0.42, 0.76].some((b) => Math.abs(h - b) < 0.02) ? '#e4c9ae' : pick(RED, i))
    const relief = (parent: T.Object3D, nx: number, nz: number, at: (i: number, j: number) => [number, number, number], cap: number) => {
      const pos: number[] = [], col: number[] = []; let n = 0
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]; if (c.every((v) => v[1] < -0.25)) continue; for (const f of [[0, 1, 2], [2, 1, 3]]) { const h = (c[f[0]][1] + c[f[1]][1] + c[f[2]][1]) / 3; tone.set(paint(h, n++, cap)); for (const k of f) { pos.push(...c[k]); col.push(tone.r, tone.g, tone.b) } } }
      const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, dirt); m.userData.keep = m.userData.ghost = true; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m
    }
    g.scale.setScalar(K); const isle = kit.live(root), words = kit.live(isle), base = kit.live(g), W = name.wide / 2 + 0.3, H = 1.55, Q = 0.036
    // Buckets, or it takes a second to find out how far everything is from the nearest stroke.
    const box = new Map<string, typeof lines>(), key = (x: number, y: number) => `${Math.floor(x / 0.3)},${Math.floor(y / 0.3)}`; for (const p of lines) { const k = key(p.x, p.y); box.set(k, [...(box.get(k) ?? []), p]) }
    const peak = (x: number, y: number) => { let d = 9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of box.get(key(x + a * 0.3, y + b * 0.3)) ?? []) d = Math.min(d, Math.hypot(p.x - x, p.y - y) / p.fat); return d }
    const tall = (x: number, y: number) => { const d = peak(x, y), k = d + 0.012 * (dice(Math.round(x * 40), Math.round(y * 40)) - 0.5); return k < 0.045 ? 0.25 : k < 0.115 ? lerp(0.25, 0, (k - 0.045) / 0.07) : -4 * (k - 0.115) }
    relief(words, Math.ceil((2 * W) / Q), Math.ceil((2 * H) / Q), (i, j) => { const x = -W + i * Q, y = H - j * Q, p = name.put(x, y); return [p.x, tall(x, y), p.z] }, 0.19)
    const edge = (a: number) => 1 + 0.06 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9), rock = (x: number, z: number) => { const side = Math.abs(x) / (0.95 + 0.12 * Math.max(0, z)), r = z > 0 ? Math.max(z, 0) + 0.25 * side ** 2 : -z * 1.7, a = Math.atan2(z, x); return Math.min(slope(z > 0 ? r : 0), 1.06 - 1.7 * Math.max(0, side - 0.72 * edge(a)) * 1.5, 1.06 - 1.8 * Math.max(0, -z - 0.45 * edge(a))) }
    relief(base, 74, 190, (i, j) => { const x = -1.7 + i * 0.046, z = -1.15 + j * 0.0193; return [x, rock(x, z), z] }, 0.95)

    // ---------- trees on the caps, where the waves never came ----------
    const tree = mould((q) => { kit.disk(q, '#6b4a35', 0.05, 0.2, 0, 0, 0, 0.05, 6); for (let i = 0; i < 3; i++) kit.cone(q, ['#2c5f48', '#326a4e', '#3b7657'][i], 0.26 - i * 0.06, 0.4, 0, 0.14 + i * 0.22, 0, 7) }), spots = name.strokes.flatMap((s, k) => { const n = s.long < 0.1 ? 1 : Math.round(s.long / 0.15); return Array.from({ length: n }, (_, i) => { const p = s.at(n === 1 ? 0.5 : (i + 0.5) / n); return { p: name.put(p.x + 0.02 * (dice(i, k) - 0.5), p.y).setY(0.23), h: 0.13 + 0.05 * dice(i, k + 9), at: 8 + ((p.x + name.wide / 2) / name.wide) * 4.2 + 0.4 * dice(i, k + 3) } }) }), wood = crowd(isle, tree, spots.length)
    const top = [[-0.5, -0.2], [-0.32, -0.32], [-0.1, -0.35], [0.14, -0.33], [0.36, -0.24], [0.5, -0.05], [-0.55, 0.05]].map(([x, z], i) => { const s = kit.spruce(base, x, z, 0.4 + 0.12 * dice(i, 2), 1.03, { color: ['#2c5f48', '#356a48'][i % 2] }); return s })

    // ---------- four men with the same nose, four boats, and four boathouses ----------
    const CREW = [['#7a6a58', '#e6e2da'], ['#3f6f9a', '#a9a29a'], ['#5f8f58', '#6d4630'], ['#e0a93a', '#e2c069']] as const, BOATS = ['#8a5a34', '#f4efe3', '#3f78b5', '#c8402f'], HX = [-0.12, 0.2, -0.2, 0.1]
    const house = (p: T.Object3D) => { const h = home(kit, p, 'falu', 0, 0, { w: 0.34, d: 0.34, h: 0.24, i: 0 }); kit.box(p, '#3a2a26', 0.2, 0.19, 0.02, 0, 0, 0.171); for (const s of [-1, 1]) { const d = kit.box(p, '#7d2c22', 0.1, 0.19, 0.012, s * 0.15, 0, 0.2); d.rotation.y = s * -0.5 } return h }
    const lots = CREW.map(([coat, hair], i) => {
      const own = i < 3 ? base : g, h = kit.live(own), b = kit.live(own), man = folk(kit, own, coat, { hair, hat: ['#4a4a44', '#2f3f5f', '#7a5236', '#c8402f'][i], trousers: '#3f4654' }, 0.62), [a, z1, y] = STEPS[i]; house(h); const hull = kit.boat(b, 0, 0, { color: BOATS[i], len: 0.42, cabin: '' }); hull.rotation.y = -Math.PI / 2; kit.box(b, '#c9975c', 0.1, 0.012, 0.05, 0, 0.045, 0)
      const mallet = kit.live(man.arms[1], 0.02, -0.18, 0); kit.rod(mallet, '#8a6a4c', [0, 0, 0], [0, -0.02, 0.17], 0.012); kit.box(mallet, '#4a4f57', 0.045, 0.09, 0.05, 0, -0.06, 0.17)
      const z = i ? (a + z1) / 2 - 0.03 : 0.2; return { h, b, man, mallet, i, x: HX[i], y, z, built: [1.75, 4.7, 7.8, 11.3][i], born: [1.15, 4.4, 7.4, 11][i] }
    }), raft = kit.live(g)
    // The fourth one's idea.
    for (let i = 0; i < 6; i++) { const r = kit.disk(raft, ['#a9794c', '#96683f', '#b58a5a'][i % 3], 0.055, 0.86, -0.275 + i * 0.11, 0.02, 0, 0.055, 9); r.rotation.x = Math.PI / 2; r.position.z = -0.43 } kit.box(raft, '#c9975c', 0.68, 0.025, 0.72, 0, 0.065, 0); flag(kit, raft, 0.29, 0.08, -0.36, 0.62); for (const s of [-1, 1]) kit.disk(raft, '#d8402f', 0.05, 0.12, s * 0.38, 0.0, -0.2)

    const q = new T.Quaternion(), RAFT = V(0.12, 0, 2.95), mid: [number, number, number] = [8.75, 0.1, 10.5], knock = (at: number, n: number): Cue[] => beat(at, 0.17, n, (i) => sound.note(i % 2 ? 72 : 69, { voice: 'wood', dur: 0.06, vol: 0.14 }))
    const rumble = ([a, b]: readonly [number, number], i: number): Cue[] => [[a, () => { sound.glide(38, 72 + i * 5, { dur: b - a + 0.3, type: 'sawtooth', vol: 0.1 }); sound.hiss({ from: 180, to: 700, dur: b - a + 0.5, vol: 0.2 }); sparks.burst(hill.out(0, 0.05, K * (0.9 + i * 0.45)), { n: 34, colors: ['#ffffff', '#dff4f7'], up: 1, speed: 1.1, size: 0.035 }) }], [b - 0.1, () => sound.note(31 + i * 2, { voice: 'organ', dur: 1.2, vol: 0.12 })]]
    return {
      seconds: END,
      cues: [
        ...LIFTS.slice(0, 4).flatMap(rumble), ...lots.slice(0, 4).flatMap(({ built }) => knock(built, 7)),
        // The same tune for every generation, a little higher each time.
        ...[1.7, 4.8, 7.9].map((at, i): Cue => [at, () => sound.tune(['60:.5 64:.5 67:1 65:.5 64:.5 62:1', '62:.5 65:.5 69:1 67:.5 65:.5 64:1', '64:.5 67:.5 71:1 69:.5 67:.5 65:1'][i], { bpm: 190, voice: 'brass', vol: 0.055 })]),
        ...lots.slice(1).map(({ born }): Cue => [born - 0.5, () => sound.tune('58:.5 57:1', { bpm: 200, voice: 'brass', vol: 0.05 })]), ...beat(8, 0.2, 21, (i) => sound.note([72, 76, 79, 84][i % 4] + [0, 2, 4, 5, 7, 9][Math.floor(i / 4)], { voice: 'glass', dur: 0.3, vol: 0.045 })),
        [11.3, () => sound.tune('65:.5 69:.5 72:1 71:.5 69:.5 67:1 72:1.5', { bpm: 190, voice: 'brass', vol: 0.06 })], [13.5, () => { sound.hiss({ from: 900, to: 300, dur: 0.7, vol: 0.16 }); sparks.burst(hill.out(RAFT.x * K, 0.06, (RAFT.z + 0.7) * K), { n: 30, colors: ['#ffffff', '#dff4f7'], up: 1.1, speed: 0.9, size: 0.03 }) }],
        ...rumble(LIFTS[4], 4), [16.5, () => { perform('bridge'); sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 210, voice: 'brass', vol: 0.07 }) }], chord(sound, 16.5, [48, 55, 60, 64, 67], { dur: 2.4 }),
      ],
      shots: [
        { at: 0, turn: 6, pitch: 20, near: 0.06, target: aim(0, 0.2, 0.4) }, { at: 3.3, turn: 4, pitch: 20, near: 0.062, target: aim(0, 0.32, 0.5) }, { at: 6.3, turn: 2, pitch: 24, near: 0.08, target: aim(0.1, 0.4, 0.7) }, { at: 8.8, turn: 1, pitch: 36, near: 0.2, target: aim(1.5, 0.3, -1) }, { at: 11.2, turn: 0, pitch: 54, near: 0.34, target: mid }, { at: 12.1, turn: 0, pitch: 54, near: 0.34, target: mid },
        { at: 13.4, turn: 8, pitch: 21, near: 0.083, target: aim(0, 0.3, 2.3) }, { at: 16.4, turn: 6, pitch: 21, near: 0.085, target: aim(0, 0.3, 2.3) }, { at: 17.9, turn: 0, pitch: 53, near: 0.34, target: mid }, { at: END, turn: 0, pitch: 52, near: 0.345, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#5fa8dc', '#e4f3f8'], sun: '#fff1d2', much: 0.7 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        const y = level(t), shake = LIFTS.reduce((m, [a, b]) => m + hold(t, a, a + 0.15, b - 0.2, b), 0) * 0.008 * Math.sin(t * 55); isle.position.set(shake, y * 0.68, 0); base.position.set(shake, y, 0)
        spots.forEach((s, i) => wood.put(i, s.p, q.setFromAxisAngle(UP, i), s.h * pop(part(t, s.at, s.at + 0.5)) * 1.5)); wood.send(); top.forEach((s, i) => (s.visible = t > 0.6 + i * 0.1))
        for (const { h, b, man, mallet, i, x, y: at, z, built, born } of lots) {
          const up = pop(part(t, built, built + 1.1)), free = i === 3, off = free ? ramp(t, 12.9, 14) : 0, lift = i < 3 ? LIFTS[i + 1][0] : 99, hammer = hold(t, built - 0.1, built, built + 1.15, built + 1.3), seen = pop(part(t, born, born + 0.35)), high = i < 3 ? 0 : y
          h.position.set(x, at + high, z); h.visible = up > 0.01; h.scale.set(1, Math.max(0.01, up), 1); b.visible = seen > 0.01; b.scale.setScalar(Math.max(0.01, seen))
          // His own boat lies in the water, until there is no water.
          const wet = STEPS[i][1] + 0.3, dry = i < 3 ? ramp(STEPS[i + 1][2] + y, 0, 0.12) : 0; b.position.set(x - 0.36, i < 3 ? Math.max(-y + 0.012 * Math.sin(t * 3 + i), STEPS[i + 1][2] + 0.03) : 0, wet - 0.02); b.rotation.set(0, 0.15 * Math.sin(i * 3), 0.32 * dry)
          man.g.visible = seen > 0.01; man.g.scale.setScalar(Math.max(0.01, 0.62 * seen)); const busy = V(x + 0.3, at + high, z + 0.16), home1 = V(x + 0.29, at + high, z + 0.12), look = ramp(t, lift + 0.2, lift + 0.6)
          man.g.position.copy(busy).lerp(home1, look); man.g.position.y += 0.05 * Math.abs(Math.sin(t * 12)) * hold(t, lift + 0.5, lift + 0.6, lift + 1, lift + 1.1); man.g.rotation.y = lerp(-1.6, 0.05 + 0.25 * Math.sin(t * 0.8 + i), Math.max(look, ramp(t, built + 1.2, built + 1.5))); mallet.visible = t < built + 1.35
          man.arms[1].rotation.x = -1.2 - 0.7 * hammer * Math.max(0, Math.sin((t - built) * 18.5)) + 1.1 * ramp(t, built + 1.3, built + 1.6) - 2.3 * hold(t, lift + 0.3, lift + 0.6, lift + 1.7, lift + 2); man.arms[0].rotation.x = -0.1 - 2.5 * hold(t, 17, 17.3, END - 0.4, END)
          if (free) {
            // House, boat and man on a raft. Let it rise.
            const rx = lerp(x, RAFT.x, off), rz = lerp(z, RAFT.z, off), ry = lerp(at + y, 0.02, ramp(off, 0.55, 0.85)) + 0.012 * Math.sin(t * 2.4) * off + 0.05 * boing(t, 13.6, 9, 2.4), roll = 0.05 * Math.sin(t * 1.9) * off + 0.09 * boing(t, 15.5, 8, 2); raft.visible = up > 0.01 && t > 12; const on = pop(part(t, 12, 12.6)); raft.position.set(rx, ry + 0.02, rz + 0.06); raft.rotation.set(0, 0, roll); raft.scale.setScalar(Math.max(0.01, on))
            h.position.set(rx, ry + 0.11 * on, rz); h.rotation.z = roll; man.g.position.set(rx + 0.27, ry + 0.11 * on, rz + 0.28); if (t < 12) man.g.position.copy(busy); b.position.set(rx - 0.56, off > 0.85 ? 0 : lerp(0, 0, off), lerp(wet, rz + 0.1, off)); b.rotation.set(0, 0, roll)
          }
        }
      },
    }
  },
})
