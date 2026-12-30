import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, ground as sheet, mould, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { sheep, yellowFerry } from '../models'
import { clear, coast, holm } from '../stage'

export const title = 'Seven sheep eat a meadow'
const AT = V(7.4, 0, 0.6), YAW = 66, LONG = 11.4, DEEP = 4.3, H = 0.13, WIDE = 9.3

export default defineFinale({
  text: 'On Gotland a sheep is called a lamb, however old it is. The little ones then need another name, so they are “lammungar”, the young of a lamb. Anybody who asks for a sheep is clearly from the mainland.',
  source: 'https://sv.wikipedia.org/wiki/Gotlandsf%C3%A5r',

  // The yellow ferry brings seven hungry sheep to a small island full of flowers. Each of them eats one letter. The shepherd stands and admires it, and does not notice what the smallest one is having.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, LAND = 1.9, OFF = 2.2, EAT = 4.3, FULL = 11.2, LATE = 12.6, GONE = 15.6, END = 18.8
    clear(stage); const g = kit.live(root); g.position.copy(AT); g.rotation.y = (YAW * Math.PI) / 180; g.updateMatrixWorld(true); const own = g.matrixWorld.clone(), aim = (x: number, y: number, z: number) => V(x, y, z).applyMatrix4(own).toArray() as [number, number, number]
    holm(kit, g, LONG, DEEP, { h: H, seed: 14 }); kit.area(g, '#6f9a4a', coast(LONG - 0.7, DEEP - 0.7, 16, 22, 0.05), { y: H - 0.02, h: 0.03 }).userData.keep = true
    const name = sheet(stage, 'GOTLAND', { at: [0, 0, 0], wide: WIDE }), S = name.size, MID = -0.25; g.add(name.group); name.group.position.set(0, H + 0.022, MID)

    // ---------- who eats what ----------
    const lines = [0, 1, 2, 3, 4, 5, 6].map((n) => { const strokes = name.strokes.filter((s) => s.letter === n), p = pen(strokes, 0); return { strokes, p, go: EAT + n * 0.16, end: FULL - 1.5 + 0.1 * ((n * 3) % 7), first: strokes[0].at(0), last: strokes[strokes.length - 1].at(1) } }), lawn = new T.MeshStandardMaterial({ color: '#c9dd7c', roughness: 0.95 }), cut = lines.map(({ strokes, p }) => { const starts: number[] = []; let i = 0; for (const s of strokes) { while (i < p.starts.length - 1 && p.starts.length !== strokes.length) i++; starts.push(p.starts[strokes.indexOf(s)]) } return band(name.group, strokes, starts, lawn, { half: 0.1 }) })
    const far = (n: number, t: number) => { const l = lines[n], k = part(t, l.go, l.end); return l.p.long * (k + 0.012 * Math.sin(k * 40)) }

    // ---------- the meadow: viper's bugloss, poppies and oxeye daisies ----------
    const inside = (x: number, z: number) => (Math.abs(x) / (LONG / 2 - 0.5)) ** 3.2 + (Math.abs(z) / (DEEP / 2 - 0.45)) ** 3.2 < 1, tuft = (q: T.Group, c: string) => { for (let i = 0; i < 3; i++) { const b = kit.cone(q, ['#5f8f42', '#79a64e', '#4f8040'][i], 0.022, 0.13, 0.03 * Math.cos(i * 2.1), 0, 0.03 * Math.sin(i * 2.1), 4); b.rotation.set(0.25 * Math.sin(i * 2.1), 0, -0.25 * Math.cos(i * 2.1)) } if (c === 'blue') { for (let i = 0; i < 3; i++) kit.ball(q, ['#4354c4', '#5a63d8', '#7d6fdc'][i], 0.03 - i * 0.006, 0, 0.09 + i * 0.042, 0, 0.03) } else if (c === 'red') { kit.ball(q, '#e2382c', 0.046, 0.01, 0.15, 0, 0.026); kit.ball(q, '#2b2230', 0.014, 0.01, 0.172, 0, 0.01) } else { kit.ball(q, '#ffffff', 0.036, 0, 0.14, 0, 0.012); kit.ball(q, '#f4c531', 0.016, 0, 0.15, 0, 0.012) } }
    const all: { p: T.Vector3; kind: number; size: number; at: number; turn: number }[] = [], near = lines.map(({ p }) => Array.from({ length: Math.ceil(p.long / 0.03) }, (_, i) => { const v = p.at(i * 0.03), down = p.down(i * 0.03); return { x: v.x * S, z: -v.y * S + MID, d: i * 0.03, down } }))
    for (let i = 0; i < 5200; i++) { const x = (((i * 0.61803) % 1) - 0.5) * LONG, z = (((i * 0.41421 * 1.7) % 1) - 0.5) * DEEP + (dice(i) - 0.5) * 0.05; if (!inside(x, z)) continue; let at = 99; near.forEach((l, n) => { let hit = -1; for (const v of l) if (v.down && Math.hypot(v.x - x, v.z - z) < 0.108 * S) { hit = v.d; break } if (hit >= 0) at = Math.min(at, lerp(lines[n].go, lines[n].end, hit / lines[n].p.long)) }); const patch = Math.sin(x * 1.3 + 1) * Math.sin(z * 1.9 + x * 0.4); all.push({ p: V(x, H, z), kind: dice(i, 3) < 0.82 + patch * 0.14 ? 0 : dice(i, 4) < 0.6 ? 1 : 2, size: 0.95 + 0.45 * dice(i, 5), at, turn: dice(i, 6) * TAU }) }
    const beds = ['blue', 'red', 'white'].map((c, k) => { const of = all.filter((a) => a.kind === k), m = crowd(g, mould((q) => tuft(q, c)), of.length); m.mesh.receiveShadow = true; return { of, m, last: -1 } })

    // ---------- the ferry, its passengers, the shepherd ----------
    const boat = yellowFerry(kit, g, 2.5); boat.children[0].children.filter((o) => o.position.z === 0.04).forEach((o) => o.removeFromParent()) // no cars today
    const DOCK = V(-LONG / 2 - 1.0, 0, 0.55), flock = [0, 1, 2, 3, 4, 5, 6].map((i) => sheep(kit, g, 1.55 * (0.94 + 0.12 * dice(i, 1)), i)), small = sheep(kit, g, 0.95, 2), man = doll(kit, g, '#3f6f8f', { trousers: '#6b5a48', hair: '#b9b2a6' }), arms = [limb(kit, man, '#3f6f8f', -1), limb(kit, man, '#3f6f8f', 1)]; man.scale.setScalar(1.75)
    kit.rod(arms[1], '#8a6a4c', [0.03, -0.42, 0.02], [0.03, 0.3, 0.02], 0.012); kit.tube(arms[1], '#8a6a4c', [[0.03, 0.3, 0.02], [0.03, 0.37, 0.03], [0.03, 0.39, 0.08], [0.03, 0.33, 0.1]], 0.012)
    // A straw hat in three bites.
    const hat = kit.live(man, 0, 0.485, -0.005), slices = [0, 1, 2, 3].map((i) => { const o = kit.live(hat), s = new T.CylinderGeometry(0.2, 0.2, 0.02, 7, 1, false, i * (TAU / 4), TAU / 4); kit.mesh(o, s, '#e8cf83', 0, 0.01, 0); kit.mesh(o, new T.CylinderGeometry(0.085, 0.1, 0.1, 7, 1, false, i * (TAU / 4), TAU / 4), '#dfc170', 0, 0.06, 0); kit.mesh(o, new T.CylinderGeometry(0.104, 0.104, 0.028, 7, 1, false, i * (TAU / 4), TAU / 4), '#c8402f', 0, 0.032, 0); return o }), daisy = kit.live(hat, 0.05, 0.06, 0.1); kit.ball(daisy, '#ffffff', 0.032, 0, 0, 0, 0.032, 0.01); kit.ball(daisy, '#f4c531', 0.014, 0, 0, 0.01)
    const SPOT = V(-3.9, H, DEEP / 2 - 0.36), rockAt = V(SPOT.x - 0.5, H, SPOT.z - 0.06); for (const [r, x, y, z] of [[0.34, -0.03, 0.12, 0], [0.24, -0.26, 0.05, 0.06], [0.27, 0, 0.32, -0.02], [0.2, 0.01, 0.46, 0]]) kit.ball(g, ['#d8cfb8', '#c4b99f', '#ebe5d4'][Math.floor(y * 10) % 3], r, rockAt.x + x, H + y, rockAt.z + z, r * 0.72); const PERCH = H + 0.585, BITES = [LATE + 1.0, LATE + 1.65, LATE + 2.3]

    const p = V(), q = new T.Quaternion(), UP = V(0, 1, 0), a = V(), b = V(), w = V()
    const put = (n: number, t: number, out: T.Vector3) => { lines[n].p.at(far(n, t), out); return out.set(out.x * S, H + 0.03, -out.y * S + MID) }
    const TUNE = ['67:1 71:.5 74:1 71:.5', '72:1 76:.5 74:1.5', '71:1 74:.5 79:1 74:.5', '76:.5 74:.5 72:.5 71:1.5']
    return {
      seconds: END,
      cues: [
        [0, () => { sound.glide(70, 90, { dur: 1.8, type: 'triangle', vol: 0.1 }); sound.hiss({ from: 500, to: 800, dur: 1.8, vol: 0.07 }) }], [0.7, () => { sound.note(43, { voice: 'brass', dur: 0.6, vol: 0.1 }); sound.note(47, { voice: 'brass', dur: 0.6, vol: 0.08 }) }], [LAND, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.hiss({ from: 700, to: 200, dur: 0.4, vol: 0.12 }) }],
        ...[0.2, 0.75, 1.2, 1.9].map((d, i): Cue => [OFF + d, () => { for (const k of [0, 0.13, 0.25]) sound.glide([330, 260, 380, 300][i] - k * 120, [250, 190, 300, 220][i], { dur: 0.13, vol: 0.07, delay: k, type: 'triangle' }) }]), ...beat(OFF, 0.12, 20, (i) => sound.note(72 + (i % 3) * 3, { voice: 'wood', dur: 0.03, vol: 0.06 })),
        // Munch, munch, in time with the tune.
        ...beat(EAT, 0.25, 27, (i) => { sound.hiss({ from: i % 2 ? 2600 : 1900, to: 900, dur: 0.1, vol: 0.075 }); if (i % 4 === 0) sound.note([43, 48, 43, 50][(i / 4) % 4], { voice: 'wood', dur: 0.2, vol: 0.14 }) }), ...beat(EAT, 1, 7, (i) => sound.tune(TUNE[i % 4], { bpm: 180, voice: 'glass', vol: 0.08 })),
        [FULL, () => { perform(); sound.tune('74:.5 79:.5 83:.5 86:2', { bpm: 210, voice: 'glass', vol: 0.12 }) }], chord(sound, FULL, [43, 55, 59, 62, 67], { dur: 2.2 }), ...[0.5, 0.95, 1.3].map((d): Cue => [FULL + d, () => sound.glide(110, 62, { dur: 0.22, type: 'sawtooth', vol: 0.05 })]),
        [LATE, () => sound.tune('74:1 71:1 74:1', { bpm: 170, voice: 'wood', vol: 0.09 })], ...BITES.map((at, i): Cue => [at, () => { sound.hiss({ from: 3600, to: 1300, dur: 0.16, vol: 0.18 }); sound.note(60 - i * 3, { voice: 'wood', dur: 0.08, vol: 0.16 }); sparks.burst(aim(SPOT.x - 0.3, H + 0.9, SPOT.z), { n: 9, colors: ['#e8cf83', '#dfc170'], up: 0.7, speed: 0.4, size: 0.022 }) }]),
        [GONE, () => sound.tune('67:.5 66:.5 65:.5 64:1', { bpm: 200, voice: 'brass', vol: 0.07 })], [GONE + 0.75, () => { for (const k of [0, 0.12, 0.22]) sound.glide(620 - k * 200, 480, { dur: 0.12, vol: 0.09, delay: k, type: 'triangle' }) }], [GONE + 1.3, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 220, voice: 'glass', vol: 0.11 })],
      ],
      shots: [{ at: 0, turn: YAW - 20, pitch: 17, near: 0.17, target: aim(-6.6, 0.4, 0.5) }, { at: LAND + 0.2, turn: YAW - 14, pitch: 19, near: 0.15, target: aim(-5.8, 0.45, 0.5) }, { at: EAT - 0.6, turn: YAW - 4, pitch: 26, near: 0.15, target: aim(-4, 0.4, 0.1) }, { at: EAT + 0.7, turn: YAW + 4, pitch: 34, near: 0.09, target: aim(-3.3, 0.2, -0.2) }, { at: EAT + 2.8, turn: YAW + 8, pitch: 38, near: 0.1, target: aim(-2.6, 0.2, -0.1) }, { at: FULL - 1.3, turn: YAW + 6, pitch: 58, near: 0.29, target: aim(0, 0.2, 0.2) }, { at: LATE - 0.2, turn: YAW + 6, pitch: 60, near: 0.28, target: aim(0, 0.2, 0.2) }, { at: LATE + 0.9, turn: YAW - 4, pitch: 13, near: 0.062, target: aim(SPOT.x - 0.12, 0.72, SPOT.z) }, { at: GONE + 0.6, turn: YAW - 4, pitch: 13, near: 0.058, target: aim(SPOT.x - 0.12, 0.74, SPOT.z) }, { at: GONE + 2, turn: YAW + 6, pitch: 59, near: 0.28, target: aim(0, 0.2, 0.2) }, { at: END, turn: YAW + 6, pitch: 58, near: 0.29, target: aim(0, 0.2, 0.2) }],
      light: (t) => ({ night: 0, sky: ['#69aee0', '#eef6ee'], sun: '#fff8e6', much: 0.7 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        g.position.y = -0.55 * (1 - ramp(t, 0, 0.35)) - 0.6 * ramp(t, END - 0.35, END)
        lines.forEach((_, n) => cut[n].shown(t > lines[n].go ? far(n, t) - 0.03 : 0))
        // Only what stands where they eat ever changes.
        for (const bed of beds) { const step = Math.floor(t * 30); if (step === bed.last) continue; const fresh = bed.last < 0; bed.last = step; bed.of.forEach((f, i) => { if (!fresh && f.at > 90) return; const k = part(t, f.at - 0.04, f.at + 0.12); bed.m.put(i, f.p, q.setFromAxisAngle(UP, f.turn), f.size * (1 - k)) }); bed.m.send() }
        const sail = 1 - (1 - part(t, 0, LAND)) ** 1.8, leave = ramp(t, EAT + 4.4, FULL + 1); boat.position.set(DOCK.x - 3.0 * (1 - sail) - 2.6 * leave, 0.02 + 0.012 * Math.sin(t * 3), DOCK.z + 1.1 * (1 - sail) + 1.2 * leave); boat.rotation.set(0.015 * Math.sin(t * 2.3), 0.3 * (1 - sail) + 0.2 * leave, 0)
        const deck = (n: number, out: T.Vector3) => out.set(boat.position.x + 0.75 - n * 0.27, 0.22, boat.position.z + (n % 2 ? 0.2 : -0.06) + 0.05)
        flock.forEach((o, n) => {
          const l = lines[n], off = OFF + n * 0.12, k = part(t, off, l.go - 0.02), eating = t > l.go && t < l.end, home = V(l.first.x * S, H + 0.03, -l.first.y * S + MID)
          if (k <= 0) { deck(n, o.position); o.position.y += 0.03 * Math.abs(Math.sin(t * 5 + n * 2)); o.rotation.set(0, 0.25 * Math.sin(n * 3), 0) } else if (k < 1) {
            deck(n, a); b.set(-LONG / 2 + 0.55, H + 0.03, 0.5); const u = ramp(k, 0, 1), first = Math.min(1, u / 0.28), then = Math.max(0, (u - 0.28) / 0.72); if (then <= 0) p.lerpVectors(a, b, first); else { p.lerpVectors(b, home, then); p.z += Math.sin(then * Math.PI) * (0.35 - n * 0.1) } w.subVectors(then > 0 ? home : b, then > 0 ? b : a); o.position.copy(p); o.position.y += 0.13 * Math.abs(Math.sin(t * 12 + n)) + 0.1 * hop(first, 0, 1); o.rotation.set(0, Math.atan2(-w.z, w.x), 0.12 * Math.sin(t * 12 + n))
          } else { put(n, t, o.position); const dir = l.p.way(Math.max(0.02, Math.min(l.p.long - 0.02, far(n, t))), 0.09, w); o.position.y += eating ? 0.012 * Math.abs(Math.sin(t * 9 + n)) : 0; const turn = Math.atan2(dir.y, dir.x), out = part(t, l.end + 0.1, l.end + 1.1), rest = ramp(t, l.end + 1, l.end + 1.4); o.rotation.set(0, turn, 0); if (out > 0) { a.copy(o.position); b.set((l.first.x * 0.4 + l.last.x * 0.6) * S + 0.15, H + 0.03, MID + S * 0.5 + 0.52); w.subVectors(b, a); o.position.lerp(b, out); o.position.y += out < 1 ? 0.09 * Math.abs(Math.sin(t * 13 + n)) : 0; o.rotation.y = lerp(Math.atan2(-w.z, w.x), [0.3, -0.4, 3.4, 0.1, -0.3, 3.0, 3.5][n], ramp(out, 0.85, 1)) } o.position.y -= 0.13 * rest; o.position.y += 0.1 * hop(t, GONE + 1.3 + n * 0.05, GONE + 1.6 + n * 0.05) }
          // Full: rounder than they came.
          const fat = 1.55 * (0.94 + 0.12 * dice(n, 1)), full = part(t, l.go, l.end); o.scale.set(fat * (1 + 0.06 * full), fat * (1 + 0.1 * full), fat * (1 + 0.32 * full)); o.head.rotation.z = k < 1 ? 0.1 * Math.sin(t * 6 + n) : eating ? -1.15 + 0.22 * Math.sin(t * 25 + n) : lerp(-1.1, 0.2, ramp(t, l.end, l.end + 0.2)) + 0.05 * Math.sin(t * 2 + n)
        })
        // He arrives behind them, and stands where he can see it all.
        const come = ramp(t, EAT + 2.6, FULL - 1), look = hold(t, FULL, FULL + 0.4, GONE - 0.1, GONE + 0.2), miss = ramp(t, GONE - 0.1, GONE + 0.2); if (come <= 0) { deck(6, man.position); man.position.x -= 0.35; man.position.z += 0.1; man.rotation.y = Math.PI / 2 } else { man.position.set(lerp(boat.position.x + 0.1, SPOT.x, come), lerp(0.22, H + 0.02, ramp(come, 0, 0.2)) + (come < 1 ? 0.06 * Math.abs(Math.sin(t * 7)) : 0), lerp(DOCK.z + 0.5, SPOT.z, ramp(come, 0, 0.4))); man.rotation.y = come < 1 ? Math.PI / 2 : lerp(Math.PI / 2 + 0.3, 0.2, ramp(t, GONE + 0.35, GONE + 0.7)) } man.visible = small.visible = true
        arms[1].rotation.set(-0.25, 0, 0.12); arms[0].rotation.set(-0.5 * look - 2.75 * miss * (1 - ramp(t, GONE + 1.2, GONE + 1.6)) + 0.12 * Math.sin(t * 16) * miss, 0, 0.55 * miss - 0.3 * look)
        // The smallest one had no letter. It climbs on a stone.
        const up = part(t, LATE - 0.1, LATE + 0.55), bite = BITES.reduce((m, at) => m + hold(t, at - 0.22, at - 0.02, at + 0.02, at + 0.22), 0), way = ramp(t, EAT + 2.8, FULL - 0.6); p.set(lerp(boat.position.x - 0.1, rockAt.x - 0.75, way), way <= 0 ? 0.22 : H + 0.02, lerp(DOCK.z + 0.32, rockAt.z + 0.06, way)); p.y += way > 0 && way < 1 ? 0.12 * Math.abs(Math.sin(t * 13)) : 0; if (way <= 0) p.y = 0.22; a.set(rockAt.x + 0.02, PERCH, rockAt.z + 0.02); if (up > 0) { p.lerpVectors(w.set(rockAt.x - 0.75, H + 0.02, rockAt.z + 0.06), a, ramp(up, 0, 1)); p.y += 0.22 * hop(up, 0, 1) }
        small.position.copy(p); small.position.x += 0.1 * bite; small.rotation.set(0, up >= 1 ? lerp(0, -1.1, ramp(t, GONE + 0.75, GONE + 1)) : 0.1, 0.16 * bite); small.head.rotation.z = 0.35 * up + 0.2 * bite + (t > BITES[0] ? 0.18 * Math.sin(t * 26) * (1 - ramp(t, GONE + 0.2, GONE + 0.5)) : 0)
        const ate = BITES.filter((at) => t >= at).length; slices.forEach((o, i) => { o.visible = [1, 2, 0, 3].indexOf(i) >= ate + (ate > 2 ? 1 : 0) }); daisy.visible = ate < 3
        hat.rotation.z = 0.05 * bite
      },
    }
  },
})
