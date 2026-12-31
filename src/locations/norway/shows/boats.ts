import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { cast, type Who } from '../cast'
import { BLUE, COAST, RED, WHITE, clear, drums, flag, isTall, land, score, sea, seaward, views } from '../stage'

export const title = 'Everything that floats'

/** The way round the country, from Oslo and from Kirkenes. Boats join where they live. */
const SOUTH: [number, number][] = [[-10.9, 15.9], [-11.9, 17.6], [-13.9, 19.3], [-17.6, 20.6], [-20.6, 18.6], [-21.7, 14.6], [-21.2, 10.4], [-19.2, 6]], NORTH: [number, number][] = [[12.8, -18.6], [8.6, -21.6], [4.6, -20.6], [0.4, -17.6], [-2.6, -13.6], [-5.4, -10.6]]
const PORTS: { of: 'south' | 'north'; from: number; at: [number, number] }[] = [{ of: 'south', from: 1, at: [-10.9, 15.7] }, { of: 'south', from: 2, at: [-12.7, 17.2] }, { of: 'south', from: 3, at: [-15.6, 19] }, { of: 'south', from: 5, at: [-20.2, 16.3] }, { of: 'south', from: 6, at: [-20.2, 11.6] }, { of: 'south', from: 7, at: [-18.8, 7] }, { of: 'south', from: 8, at: [-14.6, 2.2] }, { of: 'north', from: 6, at: [-7.8, -4.6] }, { of: 'north', from: 5, at: [-3.8, -11.3] }, { of: 'north', from: 3, at: [0.6, -17.2] }, { of: 'north', from: 2, at: [5.8, -20.9] }, { of: 'north', from: 1, at: [11.9, -18.9] }]
/** Who has which harbour. Those who have no coast bring what they have. */
const LEAD: [Who, number][] = [['oslo', 0], ['akershus', 0], ['ostfold', 0], ['vestfold', 1], ['telemark', 1], ['buskerud', 1], ['agder', 2], ['rogaland', 3], ['vestland', 4], ['innlandet', 5], ['more-romsdal', 5], ['trondelag', 6], ['nordland', 8], ['troms', 9], ['finnmark', 11], ['svalbard', 10]]
const NX = 22, NY = 16, N = NX * NY, S = 0.47

export default defineFinale({
  text: 'Norway got this flag in 1821, but at first it was only safe in the north. South of Cape Finisterre in Spain, ships had to show the Swedish or the union flag, because the pirates of North Africa did not know this one. From 1838 it could go everywhere.',
  source: 'https://en.wikipedia.org/wiki/Flag_of_Norway',

  // A horn in one harbour is answered in the next, and then everything that floats puts to sea: rowing boats, a bathtub with an elk, an ice floe. In the Norwegian Sea they hoist their sails on one stroke of the drum. One of them has misunderstood what the party is about.
  show(stage) {
    const { kit, root, sound, sparks, works } = stage, tall = isTall(), GO = 1.7, THERE = 9.8, UP = 11, SEEN = 12.7, TURN = 15.6, GUNS = 17.4, END = 22.8, { floor } = land(), clock = { t: 0 }
    clear(stage, (x, z) => { const [u, v] = seaward(x, z); return (u > -7.5 && u < 8 && v > 3.3 && v < 13) || (floor(x, z) < 0.05 && (v > 1.5 || z > 16)) }, () => clock.t < END - 0.05)
    const spot = (x: number, y: number) => sea(0.2 + (x - (NX - 1) / 2) * S, 7.9 + (y - (NY - 1) / 2) * S), YAW = (COAST * Math.PI) / 180, HULL = YAW, STEPS = 48, PX = 16, PY = 0
    const course = (port: number, end: T.Vector3, seed: number) => { const { of, from, at } = PORTS[port], r = of === 'south' ? SOUTH : NORTH, w = (dice(seed, 1) - 0.5) * 1.5, c = new T.CatmullRomCurve3([V(at[0], 0, at[1]), ...r.slice(from).map(([x, z]) => V(x + w * 0.5, 0, z + w * 0.7)), end], false, 'centripetal'); const rim = 0.955 - 0.05 * dice(seed, 7)
      // The sea has an edge here, and nobody sails over it.
      return Array.from({ length: STEPS + 1 }, (_, i) => { const p = c.getPointAt(i / STEPS), [u, v] = seaward(p.x, p.z), far = Math.hypot(u / 26, v / 12.48); return far > rim ? sea((u * rim) / far, (v * rim) / far) : p }) }
    const sail = (c: T.Vector3[], k: number, out: T.Vector3) => { const f = Math.min(1, Math.max(0, k)) * STEPS, i = Math.min(STEPS - 1, Math.floor(f)); out.lerpVectors(c[i], c[i + 1], f - i); return Math.atan2(-(c[i + 1].z - c[i].z), c[i + 1].x - c[i].x) }

    // ---------- 352 boats ----------
    const fleet = Array.from({ length: N }, (_, i) => { const x = i % NX, y = Math.floor(i / NX), at = spot(x, y), near = x < NX / 2, port = near ? Math.floor(dice(i, 2) * 7) : 7 + Math.floor(dice(i, 2) * 5); return { x, y, at, line: course(port, at, i), go: GO + 1.7 * dice(i, 3), there: THERE - 1.6 * dice(i, 4), c: flag(x, y) } })
    const wood = mould((g) => { kit.ball(g, '#9a6a3f', 0.24, 0, 0.03, 0, 0.075, 0.085); kit.box(g, '#d9a566', 0.34, 0.02, 0.1, 0, 0.055, 0); for (const s of [-1, 1]) kit.cone(g, '#9a6a3f', 0.03, 0.14, s * 0.22, 0.04, 0, 5); kit.rod(g, '#6b4a35', [0, 0.05, 0], [0, 0.56, 0], 0.012) }), folk = mould((g) => { kit.cone(g, '#ffffff', 0.05, 0.13, 0, 0.06, 0, 6); kit.mesh(g, new T.IcosahedronGeometry(0.036, 1), '#f0c09a', 0, 0.21, 0) }), roll = mould((g) => { kit.rod(g, '#e8dcc0', [-0.2, 0.52, 0], [0.2, 0.52, 0], 0.03) })
    const cut = new T.BoxGeometry(1, 1, 0.02, 6, 1).translate(0, -0.5, 0); { const p = cut.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.13 * (1 - (p.getX(i) * 2) ** 2) * (0.3 + 0.7 * -p.getY(i))); cut.computeVertexNormals() }
    const hulls = crowd(root, wood, N), crew = crowd(root, folk, N), furled = crowd(root, roll, N), sails = crowd(root, cut, N, new T.MeshStandardMaterial({ roughness: 0.8, side: T.DoubleSide })); fleet.forEach((b, i) => { crew.tint(i, ['#c23a2c', '#23365c', '#f2c531', '#3f8f6b', '#e8e2d2'][Math.floor(dice(i, 6) * 5)]); sails.tint(i, [RED, WHITE, BLUE][b.c]) })
    // One of them has a sail with two sides.
    const rogue = kit.live(root), sheet = kit.live(rogue, 0, 0.56, 0), black = kit.live(sheet); kit.box(black, '#17161b', S * 1.02, S * 1.02, 0.02, 0, -S, 0.012); kit.ball(black, '#f4f1ea', 0.075, 0, -S * 0.42, 0.03, 0.068, 0.02); kit.box(black, '#f4f1ea', 0.07, 0.05, 0.02, 0, -S * 0.66, 0.035); for (const s of [-1, 1]) { kit.ball(black, '#17161b', 0.02, s * 0.03, -S * 0.42, 0.05, 0.022, 0.01); kit.rod(black, '#f4f1ea', [-0.12, -S * 0.5 - s * 0.1, 0.022], [0.12, -S * 0.5 + s * 0.1, 0.022], 0.013) } const red = kit.live(sheet); kit.box(red, RED, S * 1.02, S * 1.02, 0.02, 0, -S, -0.012)
    const captain = kit.person(rogue, 0.12, 0.07, 0.07, { coat: '#7a1f2a', trousers: '#22202b', hair: '#1d1b22', size: 0.62 }); kit.disk(captain.head, '#17161b', 0.13, 0.03, 0, 0.08, 0, 0.12, 12); kit.ball(captain.head, '#17161b', 0.1, 0, 0.12, 0, 0.06, 0.07); kit.box(captain.head, '#17161b', 0.045, 0.04, 0.02, 0.033, 0.01, 0.08); const bird = kit.live(captain.g, 0.13, 0.5, 0); kit.ball(bird, '#2f9f5b', 0.04, 0, 0, 0, 0.06, 0.04); kit.ball(bird, '#2f9f5b', 0.032, 0, 0.065, 0.01); kit.cone(bird, '#f2b134', 0.014, 0.04, 0, 0.06, 0.035, 5).rotation.x = Math.PI / 2; const wings = [-1, 1].map((s) => { const w = kit.live(bird, s * 0.03, 0.02, 0); kit.box(w, '#e0452f', 0.07, 0.012, 0.05, s * 0.035, 0, 0); return w })

    // ---------- one from every county, in whatever they have ----------
    const front = cast(kit, root, ...LEAD.map(([w]) => w)), craft = LEAD.map(([w], i) => {
      const g = kit.live(root)
      if (w === 'innlandet') { kit.lathe(g, '#fbf8f0', [[0, -0.02], [0.3, 0], [0.38, 0.26], [0.42, 0.28], [0.36, 0.27], [0.28, 0.05], [0, 0.04]], 0, 0, 0, 20).scale.set(1.5, 1, 0.75); for (let k = 0; k < 7; k++) kit.ball(g, '#ffffff', 0.07, -0.4 + k * 0.13, 0.25, 0.1 * Math.sin(k * 3)); kit.rod(g, '#c9ced2', [0.55, 0.2, 0], [0.55, 0.42, 0], 0.02) }
      else if (w === 'svalbard') kit.disk(g, '#f4fafd', 0.62, 0.1, 0, -0.03, 0, 0.55, 9)
      else if (w === 'vestfold') { kit.ball(g, '#7a4f35', 0.62, 0, 0.06, 0, 0.13, 0.17); for (const s of [-1, 1]) kit.tube(g, '#7a4f35', [[s * 0.55, 0.06, 0], [s * 0.72, 0.24, 0], [s * 0.7, 0.44, 0], [s * 0.62, 0.42, 0]], 0.03); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) kit.disk(g, k % 2 ? '#f2c531' : '#c23a2c', 0.065, 0.02, -0.34 + k * 0.17, 0.14, s * 0.17, 0.065, 12).rotation.x = Math.PI / 2 }
      else if (w !== 'agder') { const c = ['#d8573c', '#fbf8f0', '#3f7fb0', '#f2c531', '#3f8f6b'][i % 5]; kit.ball(g, c, 0.52, 0, 0.05, 0, 0.13, 0.19); kit.box(g, '#d9a566', 0.8, 0.02, 0.27, 0, 0.12, 0); kit.box(g, '#8a6a4c', 0.06, 0.03, 0.3, -0.2, 0.15, 0) }
      return g
    }), ends = LEAD.map((_, i) => sea(i < 10 ? -6.3 + i * 0.86 : 3.9 + (i - 10) * 0.8, i % 2 ? 3.45 : 3.75)), ways = LEAD.map(([, port], i) => course(port, ends[i], 900 + i))
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), size = V(), MID = sea(0.2, 7, 0.2).toArray() as [number, number, number], P = spot(PX, PY), horns = [38, 43, 45, 50, 41, 48], TUNE = ['67:1.5 72:1 76:.5', '74:1.5 72:.5 71:1', '72:1.5 76:1 79:.5', '81:1.5 79:.5 76:1', '77:1.5 76:.5 74:1', '72:1 74:1 71:1']
    return {
      seconds: END,
      cues: [
        ...horns.map((n, i): Cue => [0.2 + i * 0.26, () => { sound.note(n, { voice: 'brass', dur: 0.8, vol: 0.09 - i * 0.008 }); sound.note(n + 7, { voice: 'brass', dur: 0.8, vol: 0.06 - i * 0.006 }) }]), ...Array.from({ length: 8 }, (_, i): Cue => [GO + i, () => sound.hiss({ from: 500, to: 1100, dur: 0.9, vol: 0.05 })]),
        ...score(stage, GO + 0.2, 138, 3, [{ voice: 'brass', vol: 0.065, bars: TUNE }, { voice: 'organ', vol: 0.05, bars: ['60:3|64:3', '59:3|62:3', '60:3|64:3', '60:3|65:3', '57:3|62:3', '55:3|59:3'] }, { voice: 'wood', vol: 0.2, bars: ['36 43 43', '43 50 50', '36 43 43', '41 48 48', '38 45 45', '43 50 43'] }, { voice: 'bell', vol: 0.04, up: 12, bars: ['', '', '', ...TUNE.slice(3)] }]), ...Array.from({ length: 12 }, (_, i): Cue => [UP - 1.05 + i * 0.08, () => sound.hiss({ from: 260, to: 150, dur: 0.07, vol: 0.05 + i * 0.012 })]),
        [UP, () => { sound.hiss({ from: 400, to: 2600, dur: 0.4, vol: 0.32 }); sound.note(24, { voice: 'wood', dur: 0.8, vol: 0.45 }); [36, 48, 55, 60, 64, 67, 72, 76, 79].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.3, vol: 0.06 })) }],
        [SEEN, () => sound.tune('60:.5 59:.5 58:.5 57:2', { bpm: 200, voice: 'brass', vol: 0.08 })], [SEEN + 1.2, () => sound.glide(900, 1500, { dur: 0.12, vol: 0.08 })], [SEEN + 1.4, () => sound.glide(900, 1500, { dur: 0.12, vol: 0.08 })], [TURN - 0.5, () => sound.tune('74:.5', { bpm: 120, voice: 'wood', vol: 0.15 })], [TURN, () => { sound.hiss({ from: 700, to: 1900, dur: 0.18, vol: 0.2 }); sound.tune('76:.5 79:.5 84:1', { bpm: 260, voice: 'bell', vol: 0.09 }) }],
        ...[0, 0.35, 0.7, 0.95, 1.2, 1.4].map((d, i): Cue => [GUNS + d, () => { sound.note(26, { voice: 'wood', dur: 0.7, vol: 0.35 }); sound.hiss({ from: 700, to: 70, dur: 0.6, vol: 0.2 }); works.burst(sea(-7 + ((i * 5) % 14), 11.5, 4.5 + 2 * dice(i)), { n: 90, r: 2.4, colors: [['#ff5a5a', '#ffd0d0'], ['#ffffff', '#fff2c4'], ['#5f8fff', '#cfe0ff']][i % 3] }) }]),
        ...score(stage, GUNS, 138, 3, [{ voice: 'brass', vol: 0.075, bars: ['81:1.5 79:.5 76:1', '77:1 76:.5 74:.5 71:1', '72:3'] }, { voice: 'wood', vol: 0.2, bars: ['41 48 48', '43 50 43', '36:2'] }, { voice: 'organ', vol: 0.055, bars: ['60:3|65:3', '59:3|65:3', '60:3|64:3|67:3'] }]), ...drums(stage, GUNS, 0.217, 'x-o-o-x-o-xxxxxx', 0.1), chord(sound, GUNS + 2.65, [36, 48, 60, 64, 67, 72], { dur: 1.3 }),
      ] as Cue[],
      shots: views(tall, [
        { at: 0, yaw: 10, pitch: 24, near: 0.2, high: 0.198, target: [-12.2, 0.4, 16.6] }, { at: GO + 0.9, yaw: 4, pitch: 26, near: 0.22, high: 0.211, target: [-13.6, 0.4, 17.2] }, { at: GO + 2.8, yaw: -30, pitch: 24, near: 0.22, high: 0.224, target: [-19.2, 0.4, 14.5] }, { at: GO + 4.6, yaw: 10, pitch: 28, near: 0.34, high: 0.33, target: [-15.5, 0.3, 5] }, { at: THERE - 1, yaw: COAST - 8, pitch: 34, near: 0.42, high: 0.396, target: MID },
        { at: UP - 0.3, yaw: COAST, pitch: 43, near: 0.36, high: 0.343, target: MID }, { at: SEEN - 0.2, yaw: COAST, pitch: 43, near: 0.35, high: 0.33, target: MID }, { at: SEEN + 0.9, yaw: COAST - 10, pitch: 36, near: 0.085, high: 0.076, target: P.clone().setY(0.36) }, { at: TURN + 0.8, yaw: COAST - 4, pitch: 36, near: 0.075, high: 0.066, target: P.clone().setY(0.36) },
        { at: GUNS + 0.1, yaw: COAST, pitch: 41, near: 0.37, high: 0.35, target: MID }, { at: END, yaw: COAST + 3, pitch: 38, near: 0.42, high: 0.383, target: MID },
      ]),
      light: (t) => ({ night: 0, sky: ['#5fa8e6', '#ffe9c9'], sun: '#fff0d0', much: 0.65 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        clock.t = t; const off = t > END - 0.05, swell = (x: number, z: number) => 0.035 * Math.sin(t * 1.9 + x * 1.3 + z * 0.7)
        fleet.forEach((b, i) => {
          const k = smooth(part(t, b.go, b.there)) * 0.5 + part(t, b.go, b.there) * 0.5, way = sail(b.line, k, p), last = ramp(k, 0.94, 1), turn = Math.atan2(Math.sin(HULL - way), Math.cos(HULL - way)), own = b.x === PX && b.y === PY; p.y = swell(p.x, p.z) - 0.35 * (1 - part(t, b.go - 0.3, b.go)); const s = off || t < b.go - 0.3 ? 0 : 1
          q.setFromEuler(e.set(0.05 * Math.sin(t * 2 + i), way + turn * last, 0.05 * Math.sin(t * 2.6 + i * 2))); hulls.put(i, p, q, s * 0.98); crew.put(i, p, q, own ? 0 : s); const u = t < UP ? 0 : pop(Math.min(1, (t - UP + 0.03) / (0.17 + 0.1 * dice(i, 8)))); if (own) { rogue.visible = s > 0; rogue.position.copy(p); rogue.rotation.set(0, way + turn * last, 0.03 * Math.sin(t * 2.6)) }
          q.setFromEuler(e.set(0, k > 0.97 ? YAW : way + Math.PI / 2, 0)); furled.put(i, p, q, u > 0 || own ? 0 : s); p.y += 0.56; const wind = 0.75 + 0.35 * Math.sin(t * 3 - b.x * 0.5 + b.y * 0.2); q.setFromEuler(e.set(0, YAW, 0)); sails.put(i, p, q, own || off || !u ? 0 : size.set(S * 1.01, S * 1.12 * u, wind))
        }); hulls.send(); crew.send(); furled.send(); sails.send()
        // ---------- a misunderstanding ----------
        const u = t < UP ? 0.001 : pop(part(t, UP, UP + 0.2)), flip = ramp(t, TURN - 0.12, TURN + 0.12); sheet.visible = t >= UP; sheet.scale.set(1, u, 1); sheet.rotation.y = flip * Math.PI; captain.g.rotation.y = lerp(0.2, 0, flip) + 0.9 * Math.sin((t - SEEN) * 5) * hold(t, SEEN + 0.7, SEEN + 0.9, TURN - 0.8, TURN - 0.6); captain.g.position.y = 0.07 + 0.08 * hop(t, SEEN + 1.2, SEEN + 1.5); const proud = hold(t, UP, UP + 0.2, SEEN + 0.6, SEEN + 0.9); captain.armR.rotation.x = -2.6 * proud - 2.4 * hold(t, TURN + 0.15, TURN + 0.35, 99, 100) + 0.25 * Math.sin(t * 13) * ramp(t, TURN + 0.2, TURN + 0.4); captain.armL.rotation.x = -2.9 * hold(t, TURN - 0.4, TURN - 0.15, TURN + 0.1, TURN + 0.3); bird.position.y = 0.5 + 0.22 * hop(t, SEEN + 1.15, SEEN + 1.75) + 0.12 * hop(t, TURN, TURN + 0.4); wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.2 + 0.9 * Math.sin(t * 34) * Math.max(hold(t, SEEN + 1.1, SEEN + 1.2, SEEN + 1.7, SEEN + 1.8), hold(t, TURN, TURN + 0.05, TURN + 0.35, TURN + 0.4)))))
        // ---------- the ones in front ----------
        front.forEach((c, i) => {
          const from = GO - 1.2 + 0.08 * i, k = smooth(part(t, from, THERE - 0.2)) * 0.4 + part(t, from, THERE - 0.2) * 0.6, way = sail(ways[i], k, p), last = ramp(k, 0.95, 1), y = swell(p.x, p.z), cheer = Math.max(hop(t, UP + 0.1 + dice(i) * 0.15, UP + 0.6 + dice(i) * 0.15), hop(t, GUNS + dice(i) * 0.3, GUNS + 0.5 + dice(i) * 0.3), hop(t, GUNS + 1 + dice(i) * 0.3, GUNS + 1.5 + dice(i) * 0.3)), to = YAW + Math.PI / 2, turn = Math.atan2(Math.sin(to - way), Math.cos(to - way))
          craft[i].visible = c.g.visible = !off; craft[i].position.set(p.x, y, p.z); craft[i].rotation.set(0.05 * Math.sin(t * 2.2 + i), way + turn * last, 0.05 * Math.sin(t * 1.7 + i * 2)); c.g.position.set(p.x, y + (c.who === 'agder' ? -0.1 : 0.12) + 0.18 * cheer, p.z); c.g.rotation.copy(craft[i].rotation); c.go(t * 7 + i, 0.2 + 0.5 * cheer)
        })
        if (t > THERE - 0.6 && t < THERE && Math.floor(t * 20) % 5 === 0) sparks.burst(ends[Math.floor(dice(Math.floor(t * 20)) * 16)], { n: 4, colors: ['#ffffff', '#a9ddec'], up: 0.8, speed: 0.6, size: 0.04 })
      },
    }
  },
})
