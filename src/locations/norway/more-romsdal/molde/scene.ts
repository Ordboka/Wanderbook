import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { doll, face, limb, show } from '../parts'
import { AWAY, R, at, build, height, main, peaks, site, varden } from './land'
import place from './location'
import { cathedral, krona, loghouse, plassen, sail, stadium, townhall } from './models'
import { bus, coastalShip } from '../../vehicles'
import { PEOPLE, ferry, reach, rosy, secrets } from './secrets'
import { pine, rosebush, shrub, town } from './town'

type Cue = [number, () => void]

export default defineScene(place, {
  // The view from Varden, the hill above the town: the roofs, the islands, and the peaks on the other side of the fjord.
  // South is therefore away from the camera, or 167 degrees to be exact, so that the shore lies level.
  view: { yaw: 0, pitch: 36, distance: 44, target: [0, 0.4, 0.6], portrait: { yaw: 0, pitch: 44, distance: 56, target: [1, 0, 0] } },
  outside: {},
  north: -AWAY,
  sky: { day: ['#5fa9d6', '#e3f0f2'] },
  build(world) {
    const { kit, root, sound, sparks, act, every } = world
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, top: kit.water('#256f97', '#7cc6d6'), soil: '#2c6d92', rock: '#69707c' })
    build(kit, root)

    // ---------- squares and quays ----------
    const paved = '#cfc8ba', quay = '#a9a59b'
    { const s = site.torget; kit.box(root, paved, s.w * 2, 0.035, s.d * 2 - 0.24, s.x, s.y - 0.005, s.z - 0.04); kit.box(root, quay, s.w * 2 + 0.06, 0.4, 0.1, s.x, -0.1, s.z - s.d); for (let i = 0; i < 9; i++) kit.rod(root, '#6e523b', [s.x - 1.5 + i * 0.37, -0.1, s.z - s.d - 0.07], [s.x - 1.5 + i * 0.37, 0.4, s.z - s.d - 0.07], 0.025) }
    { const s = site.ferry; kit.box(root, '#9b9fa3', s.w * 2, 0.035, s.d * 2, s.x, s.y - 0.005, s.z); kit.box(root, quay, s.w * 2 + 0.06, 0.4, 0.1, s.x, -0.1, s.z - s.d); for (let i = 0; i < 5; i++) kit.box(root, '#f4f1ea', 0.02, 0.012, 0.6, s.x - 0.1 + i * 0.26, s.y + 0.028, s.z + 0.02)
      for (const [i, c] of ['#d8483a', '#f4f1ea', '#4d86b8', '#f0c64f', '#59626b', '#f4f1ea'].entries()) { const [u, v] = [s.x + 0.03 + (i % 4) * 0.26, s.z + 0.2 - Math.floor(i / 4) * 0.34]; kit.box(root, c, 0.12, 0.06, 0.25, u, s.y + 0.05, v); kit.box(root, '#33405a', 0.11, 0.055, 0.13, u, s.y + 0.11, v + 0.01) } }
    { const s = site.townhall; kit.box(root, paved, 2.35, 0.25, 1.11, s.x + 0.42, s.y - 0.23, s.z + 0.045) }
    { const s = site.church; kit.box(root, paved, s.w * 2, 0.05, 0.86, s.x, s.y - 0.03, s.z) }
    { const s = site.stadium; kit.box(root, '#b9b6ae', s.w * 2, 0.05, s.d * 2, s.x, s.y - 0.02, s.z); kit.box(root, quay, s.w * 2 + 0.06, 0.4, 0.1, s.x, -0.1, s.z - s.d) }
    { const s = site.hotel; kit.box(root, '#b9b6ae', s.w * 2, 0.05, s.d * 2, s.x, s.y - 0.02, s.z); kit.box(root, '#e8e4da', 0.66, 0.34, 0.6, s.x - 0.42, s.y, s.z + 0.16); kit.box(root, kit.window, 0.67, 0.14, 0.61, s.x - 0.42, s.y + 0.1, s.z + 0.16); kit.box(root, '#59626b', 0.7, 0.04, 0.64, s.x - 0.42, s.y + 0.34, s.z + 0.16)
      // The deck on piles in the fjord that the hotel stands on.
      const deck = kit.group(root, s.x + 0.4, 0, s.z - 0.28); deck.rotation.y = 0.62; kit.box(deck, '#cfccc3', 0.6, 0.08, 1.24, 0, s.y - 0.055, -0.08); for (const u of [-0.24, 0.24]) for (const v of [-0.62, -0.38, -0.14, 0.1]) kit.rod(deck, '#8d929c', [u, -0.3, v], [u, s.y - 0.04, v], 0.032) }

    // ---------- the town ----------
    const hall = at(62.73617, 7.15523), house = V(hall[0] + 0.45, 0.3, hall[1] + 0.02)
    plassen(kit, kit.group(root, house.x, Math.max(0.24, height(house.x, house.z)), house.z))
    kit.box(root, paved, 2, 0.05, 1, house.x - 0.3, Math.max(0.24, height(house.x, house.z)) - 0.04, house.z)
    const { built, open } = town(kit, root, [[house.x - 0.55, house.z, 0.65], [house.x + 0.3, house.z, 0.7], [site.townhall.x + 1.13, site.townhall.z - 0.12, 0.55], [site.townhall.x + 1.2, site.townhall.z + 0.75, 0.45],
      // Nothing tall between the camera and these.
      [site.garden.x, site.garden.z + 1.2, 0.9], [site.garden.x, site.garden.z + 2.4, 0.7], ...[0.9, 1.6, 2.4, 3.2, 4, 4.8].map((d): [number, number, number] => [site.birch.x + 0.57 * d, site.birch.z + 0.82 * d, 0.6]), [site.birch.x + 0.8, site.birch.z - 0.95, 0.42], [site.birch.x + 0.85, site.birch.z, 0.35], [site.birch.x + 1.3, site.birch.z, 0.3],
      [site.museum.x + 1.65, site.museum.z + 0.25, 0.35], [3.5, 3.8, 0.05], [site.garden.x, site.garden.z, 0.75], [site.varden.x - 0.5, site.varden.z - 0.9, 0.5], [site.varden.x + 1.05, site.varden.z - 0.2, 0.35], [site.varden.x, site.varden.z + 0.9, 0.7], [site.varden.x + 0.5, site.varden.z + 2, 0.7], [site.varden.x - 0.8, site.varden.z + 0.5, 0.5], [site.beach.x - 0.45, site.beach.z + 0.75, 0.4], [site.ferry.x - 0.5, site.ferry.z + 0.95, 0.6], [site.ferry.x + 0.35, site.ferry.z + 1, 0.5]])

    // ---------- the cathedral ----------
    const church = kit.live(root, site.church.x, site.church.y, site.church.z); cathedral(kit, church)
    {
      const bells = Array.from({ length: 13 }, (_, i) => { const b = kit.live(church); kit.lathe(b, i % 2 ? '#e2b04a' : '#d39a34', [[0, 0.1], [0.03, 0.095], [0.045, 0.04], [0.07, 0], [0, 0.01]], 0, -0.04, 0, 10); return b })
      const crew = [-1, 1].map((s) => { const d = doll(kit, church, s < 0 ? '#3a4660' : '#7a4a3a', { hat: '#5a4636' }); for (const k of [-1, 1]) limb(kit, d, s < 0 ? '#3a4660' : '#7a4a3a', k).rotation.x = s * 1.3; return d }), art = kit.live(church)
      kit.box(art, '#d9a33a', 0.05, 0.42, 0.34, 0, 0, 0); kit.box(art, '#e9d9b0', 0.056, 0.34, 0.26, 0, 0.04, 0); for (const [z, c] of [[-0.07, '#3f6fb0'], [0, '#c9554a'], [0.06, '#8a6aa8']] as [number, string][]) { kit.box(art, c, 0.064, 0.15, 0.055, 0, 0.05, z); kit.ball(art, '#f0c09a', 0.032, 0, 0.225, z, 0.028) } kit.ball(art, '#fff2b8', 0.05, 0.005, 0.31, 0.09, 0.05, 0.05)
      // Along the street, past the long wall, and round the corner to the doors.
      const home = new T.CatmullRomCurve3([[-1.5, 0.8], [-0.5, 0.8], [0.5, 0.82], [0.92, 0.66], [0.98, 0.3], [0.96, 0.1]].map(([a, b]) => V(a, 0, b)))
      const floor = (x: number, z: number) => Math.max(height(site.church.x + x, site.church.z + z) - site.church.y + 0.05, z < 0.44 ? 0.02 : -9)
      const tune = [72, 76, 79, 76, 74, 77, 81, 79, 76, 72, 74, 71, 72]
      act('cathedral', church, {
        seconds: 9.5,
        cues: [...tune.map((n, i): Cue => [0.6 + i * 0.42, () => sound.note(n, { dur: 1.2, vol: 0.12 })]), [7.2, () => sound.tune('60:2 64:2 67:3', { bpm: 190, voice: 'organ', vol: 0.05 })]],
        play(t) {
          // The bells come out to play, and the painting comes home.
          bells.forEach((b, i) => { const s = 0.6 + i * 0.42, k = pop(part(t, s - 0.25, s + 0.15)) * (1 - ramp(t, 7, 7.8)), a = i * 0.483 + t * 0.7; b.position.set(1 + Math.cos(a) * 0.55 * k, 1.55 + 0.35 * k + 0.12 * Math.sin(i * 2.1), -0.27 + Math.sin(a) * 0.55 * k); b.rotation.z = 0.7 * boing(t, s, 14, 2.2); show(b, k * hold(t, 0.1, 0.4, 7, 7.8), 1.15) })
          const go = part(t, 1.4, 7.4), on = hold(t, 0.8, 1.4, 7, 7.5), p = home.getPointAt(go), way = home.getTangentAt(go); art.position.set(p.x, floor(p.x, p.z) + 0.06 + 0.012 * Math.abs(Math.sin(t * 7)), p.z); face(art, way.x, way.z); show(art, on)
          crew.forEach((d, i) => { const s = i ? 0.255 : -0.255, x = p.x + way.x * s, z = p.z + way.z * s; d.position.set(x, floor(x, z) + 0.02 * Math.abs(Math.sin(t * 7 + i)), z); face(d, way.x, way.z); show(d, on, PEOPLE) })
        },
        focus: 0.13, look: [0.3, 1.3, 0.1], walk: [[0, 6, 34], [9.5, 30, 30]], photo: 5,
      })
    }

    // ---------- the roses on the town hall ----------
    {
      const g = kit.live(root, site.townhall.x, site.townhall.y, site.townhall.z); townhall(kit, g)
      const bloom = (p: T.Object3D, x: number, y: number, z: number, r: number, c: string) => { const m = kit.mesh(p, new T.IcosahedronGeometry(r, 0), c, x, y, z); m.rotation.set(x * 9, z * 9, 0) }
      const rows = [-0.27, 0, 0.27].flatMap((z, j) => [0, 1, 2, 3].map((i) => { const b = kit.live(g, -0.5 + i * 0.16, 0.44, z); for (let k = 0; k < 5; k++) bloom(b, (dice(k, i + j) - 0.5) * 0.15, 0.03 + 0.03 * dice(k, 3), (dice(k, i + 9) - 0.5) * 0.12, 0.034, rosy[(i + j + k) % 5]); return b }))
      // Then the whole town: roses as big as chimneys come up behind the houses.
      const wild = Array.from({ length: 12 }, (_, h) => h / 2).map((half) => { const n = Math.floor(half), w = kit.live(g); for (const [i, [x, z]] of built.entries()) { const far = Math.hypot(x - g.position.x, z - g.position.z); if (i % 4 || far > 9 || Math.floor(far / 1.5) !== n || x > g.position.x !== half > n) continue;
        // In the garden beside the house, on the side with most room.
        const [, a, b] = Array.from({ length: 12 }, (_, k) => { const a = x + 0.4 * Math.cos(k * TAU / 12), b = z + 0.4 * Math.sin(k * TAU / 12); return [Math.min(...built.map(([p, q], j) => (j === i ? 9 : Math.hypot(p - a, q - b)))), a, b] }).sort((p, q) => q[0] - p[0])[0]
        const y = height(a, b) - g.position.y + 0.62, u = a - g.position.x, v = b - g.position.z, c = rosy[i % 5]; kit.rod(w, '#4f8f4a', [u, y - 0.62, v], [u, y, v], 0.02); for (let k = 0; k < 5; k++) bloom(w, u + Math.cos(k * 1.257) * 0.075, y + 0.02, v + Math.sin(k * 1.257) * 0.075, 0.085, c); bloom(w, u, y + 0.06, v, 0.06, '#ffffff') } return w })
      const keeper = doll(kit, g, '#5a9a6a', { hat: '#e9cf8f', trousers: '#3f5f8a' }), hand = limb(kit, keeper, '#5a9a6a', 1), can = kit.live(hand, 0.02, -0.2, 0), drops = [0, 1, 2, 3].map(() => { const d = kit.live(keeper); kit.ball(d, '#bfe4f2', 0.018); return d }); keeper.scale.setScalar(PEOPLE * 0.8); kit.disk(can, '#4d86b8', 0.06, 0.1, 0, -0.1, 0.05); kit.rod(can, '#4d86b8', [0, -0.04, 0.1], [0, 0.02, 0.2], 0.014)
      act('roses', g, {
        seconds: 8.5,
        cues: [...Array.from({ length: 12 }, (_, i): Cue => [0.8 + i * 0.2, () => sound.note([60, 64, 67, 72, 62, 65, 69, 74, 64, 67, 71, 76][i], { voice: 'glass', dur: 0.4, vol: 0.09 })]), ...[0, 1, 2, 3, 4, 5].map((n): Cue => [3.6 + n * 0.28, () => sound.note(67 + n * 2, { voice: 'wood', dur: 0.3, vol: 0.14 })]), [5.6, () => { sound.tune('72:1 76:1 79:1 84:3', { bpm: 220, voice: 'brass', vol: 0.07 }); sparks.burst(g.localToWorld(V(-0.2, 0.9, 0)), { n: 60, colors: rosy, up: 2.2, speed: 1.6, gravity: 1.4, life: 2, size: 0.05 }) }]],
        play(t) {
          const end = 1 - ramp(t, 7.4, 8.2)
          rows.forEach((b, i) => { const s = 0.8 + (i % 4) * 0.65 + Math.floor(i / 4) * 0.12, k = pop(part(t, s, s + 0.5)) * end; b.scale.setScalar(t === 0 ? 0.9 : lerp(0.9, 1.75, k)) })
          wild.forEach((w, h) => { const n = Math.floor(h / 2), k = pop(part(t, 3.5 + n * 0.28, 4.2 + n * 0.28)) * end; w.position.y = -0.95 * (1 - k); w.visible = k > 0.02 })
          const pour = hold(t, 0.5, 0.8, 3.2, 3.5); keeper.position.set(lerp(-0.58, 0.02, part(t, 0.6, 3.4) - ramp(t, 6.2, 8.2)), 0.41, 0.135); keeper.rotation.y = 0.25 * Math.sin(t * 3) * pour; hand.rotation.x = -1.2; can.rotation.x = 1.2 + 0.45 * pour
          drops.forEach((d, i) => { const k = (t * 2.2 + i / 4) % 1; d.position.set(0.11, 0.17 - 0.12 * k * k, 0.38 + 0.05 * k); show(d, pour) })
        },
        focus: 0.19, look: [0, 0.35, 0.1], walk: [[0, 4, 42, 0.55], [3, -4, 42, 0.55], [4.4, 0, 40, 1.15]], photo: 5.6,
      })
    }

    // ---------- the stadium by the fjord ----------
    {
      const g = kit.live(root, site.stadium.x, site.stadium.y, site.stadium.z); stadium(kit, g)
      // The crowd, in eight sections that can stand up one after the other.
      const crowd = Array.from({ length: 8 }, (_, n) => { const c = kit.live(g), side = n < 4 ? -1 : 1, x0 = side * (-0.66 + (n % 4) * 0.44); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) if (dice(n * 9 + i, r) > 0.15) { const x = x0 - 0.18 + i * 0.07, y = 0.2 + r * 0.09, z = side * (0.55 + r * 0.085); kit.ball(c, ['#2c5fb0', '#f4f6f8', '#4d86d8'][(i + r + n) % 3], 0.028, x, y, z, 0.036); kit.ball(c, '#f0c09a', 0.02, x, y + 0.045, z) } return c })
      const player = (x: number, z: number, c: string) => { const d = doll(kit, g, c, { trousers: '#f4f6f8' }); d.scale.setScalar(0.42); d.position.set(x, 0.045, z); return d }
      const team = [player(0.02, 0.1, '#2c5fb0'), player(0.26, -0.26, '#2c5fb0'), player(-0.35, -0.12, '#2c5fb0'), player(0.52, -0.17, '#d8483a'), player(0.54, -0.04, '#d8483a')], keeper = player(0.73, 0, '#f0c64f'), ball = kit.live(g); kit.ball(ball, '#ffffff', 0.028); kit.ball(ball, '#26323c', 0.013, 0.012, 0.018, 0.01)
      const home0 = team.map((p) => p.position.clone())
      act('stadium', g, {
        seconds: 9,
        cues: [[0.3, () => sound.note(98, { voice: 'glass', dur: 0.4, vol: 0.08 })], [0.4, () => sound.hiss({ from: 500, to: 800, dur: 3, vol: 0.06 })], [3.1, () => sound.note(48, { voice: 'wood', dur: 0.1, vol: 0.25 })], [4.0, () => { sound.hiss({ from: 700, to: 1800, dur: 3, vol: 0.17 }); sparks.burst(g.localToWorld(V(0.5, 0.7, 0)), { n: 60, colors: ['#2c5fb0', '#ffffff', '#6fa6ea'], up: 2, speed: 1.3, gravity: 2, life: 1.8, size: 0.045 }) }], [4.4, () => sound.tune('60:1 60:.5 60:.5 64:1 67:1 72:3', { bpm: 220, voice: 'brass', vol: 0.1 })], [5.6, () => sound.note(43, { voice: 'organ', dur: 1.4, vol: 0.1 })]],
        play(t) {
          // A pass, a shot that bends round the wall, and then the wave goes round the stands.
          const pts = [V(0.09, 0.073, 0.08), V(0.33, 0.073, -0.26), V(0.795, 0.09, -0.06)], a = ramp(t, 1.2, 2.2), b = part(t, 3.1, 3.95), back = ramp(t, 8, 8.8)
          ball.position.copy(pts[0]).lerp(pts[1], a); if (b > 0) { ball.position.copy(pts[1]).lerp(pts[2], b); ball.position.y += 0.22 * hop(b, 0, 1); ball.position.z -= 0.16 * hop(b, 0, 1) } if (back > 0) ball.position.copy(pts[2]).lerp(pts[0], back); ball.position.y += 0.3 * hop(t, 8, 8.8)
          const joy = hold(t, 4, 4.3, 7.4, 8)
          team.forEach((p, i) => { const own = i < 3, k = own ? ramp(t, 4.3, 5.3) * (1 - ramp(t, 7.4, 8.6)) : 0; // To the corner flag, all three.
            p.position.set(lerp(home0[i].x, 0.68 - 0.13 * ((i + 1) % 3), k), 0.045 + (own ? 0.07 * Math.abs(Math.sin(t * 9 + i)) * joy : 0), lerp(home0[i].z, -0.36, k)); if (own) p.rotation.y = lerp([2.5, 1.35, 1.7][i], 0.4 * Math.sin(t * 5 + i), joy); else p.rotation.set(0.25 * joy, lerp(-1.6, 0.6, joy), 0) })
          keeper.position.z = 0.1 * hold(t, 3.4, 3.8, 5, 6); keeper.rotation.x = 1.2 * hold(t, 3.5, 3.8, 5, 6); keeper.rotation.y = -Math.PI / 2
          crowd.forEach((c, i) => (c.position.y = 0.09 * Math.max(0, Math.sin((t - 4) * 5 - i * 0.78)) * joy + 0.02 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 0.4, 1, 7.8, 8.4)))
        },
        idle(t) { team.forEach((p, i) => (p.rotation.y = [2.5, 1.35, 1.7, -1.6, -1.6][i] + 0.2 * Math.sin(t * 0.7 + i * 2))); crowd.forEach((c, i) => (c.position.y = 0.012 * Math.max(0, Math.sin(t * 2 + i)))) },
        focus: 0.105, look: [0.1, 0.1, -0.05], walk: [[0, -12, 70], [3.2, 0, 72, 0.88], [9, 12, 70]], photo: 4.8,
      })
    }

    // ---------- the hotel that would like to sail ----------
    {
      const g = kit.live(root, site.hotel.x + 0.4, site.hotel.y + 0.02, site.hotel.z - 0.28); g.rotation.y = 0.62
      const boat = kit.live(g); sail(kit, boat)
      const hull = kit.live(boat, 0, 0, 0); kit.area(hull, '#8a4f36', [[-0.26, 0.55], [0.26, 0.55], [0.3, 0], [0.18, -0.6], [0, -0.95], [-0.18, -0.6], [-0.3, 0]], { y: -0.2, h: 0.2, soft: false }); kit.area(hull, '#f4f6f8', [[-0.27, 0.56], [0.27, 0.56], [0.31, 0], [0.19, -0.61], [0, -0.97], [-0.19, -0.61], [-0.31, 0]], { y: -0.03, h: 0.04, soft: false }); kit.rod(hull, '#c9a06a', [0, 0.02, -0.9], [0, 0.12, -1.25], 0.02)
      const jib = kit.live(boat); kit.cut(jib, '#ffffff', [[0.62, 0.08], [1.15, 0.12], [0.1, 1.9]], 0.02).rotation.y = Math.PI / 2
      const guest = doll(kit, root, '#e79a86', { hat: '#e9cf8f', skirt: '#e79a86' }), arm = limb(kit, guest, '#e79a86', 1), bag = kit.group(guest, 0.2, 0, 0); kit.box(bag, '#3f6fb0', 0.12, 0.17, 0.08); guest.scale.setScalar(PEOPLE * 0.8); guest.position.set(site.hotel.x - 0.55, site.hotel.y + 0.03, site.hotel.z - 0.36); const gz = guest.position.z
      const wake = Array.from({ length: 6 }, () => { const w = kit.live(root); kit.ball(w, '#eaf6fa', 0.14, 0, 0, 0, 0.03); return w })
      const base = g.position.clone(), line = new T.CatmullRomCurve3([base, base.clone().add(V(-0.3, -0.12, -1.4)), base.clone().add(V(0.4, -0.12, -3)), base.clone().add(V(2.1, -0.12, -3.1)), base.clone().add(V(2.5, -0.12, -2)), base.clone().add(V(1.1, -0.12, -1.9)), base.clone().add(V(0.15, -0.12, -1.2)), base])
      const course = (k: number) => line.getPointAt(Math.min(1, Math.max(0, k)))
      act('seilet', g, {
        seconds: 12,
        cues: [[0.5, () => sound.hiss({ from: 300, to: 900, dur: 1.6, vol: 0.12 })], [1.2, () => sound.tune('55:1 60:1 64:1 67:2', { bpm: 200, voice: 'brass', vol: 0.09 })], [3.8, () => { sound.hiss({ from: 1600, to: 400, dur: 0.9, vol: 0.14 }); sparks.burst(course(0.15).setY(0.1), { n: 30, colors: ['#eaf6fa', '#bfe4f2'], size: 0.05 }) }], ...[3, 4.2, 5.4, 6.6, 7.8].map((s, i): Cue => [s, () => sound.note([72, 76, 79, 76, 74][i], { voice: 'glass', dur: 0.7, vol: 0.09 })]), [10.8, () => sound.note(48, { voice: 'wood', dur: 0.4, vol: 0.2 })], [11, () => sound.tune('67:1 60:2', { bpm: 200, voice: 'brass', vol: 0.08 })]],
        play(t) {
          const k = smooth(part(t, 1.6, 10.8)), p = course(k), q = course(k + 0.02)
          g.position.copy(p); // Up from its deck first, and down on the water when there is water below.
          const sea = hold(k, 0.09, 0.16, 0.86, 0.92); g.position.y = lerp(base.y + 0.22 * hold(t, 0.7, 1.5, 10.8, 11.5), 0.14, sea) + 0.03 * Math.sin(t * 3) * sea
          // The bow is at -z. Turn it along the course, and back into place stern first.
          const want = Math.atan2(-(q.x - p.x), -(q.z - p.z)), swing = hold(t, 1.6, 2.8, 7.6, 9.2); let d = want - 0.62; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y = 0.62 + (Number.isFinite(d) ? d : 0) * swing
          boat.rotation.z = 0.13 * Math.sin(t * 0.9 + 0.5) * swing + 0.03 * Math.sin(t * 9) * hold(t, 0.4, 0.8, 1.4, 1.8); show(hull, ramp(t, 0.6, 1.4) * (1 - ramp(t, 10.8, 11.5))); show(jib, ramp(t, 1, 1.9) * (1 - ramp(t, 10, 10.7)))
          arm.rotation.x = -2.6 * hold(t, 2, 2.5, 10, 10.6) + 0.4 * Math.sin(t * 9) * hold(t, 2.4, 2.8, 9.6, 10); guest.position.z = gz + 0.0; guest.rotation.y = Math.PI - 0.6 * hold(t, 3, 5, 8, 10)
          wake.forEach((w, i) => { const b = course(k - 0.045 * (i + 1)); w.position.set(b.x, 0.02, b.z); show(w, k > 0.05 * (i + 1) ? swing * (1 - i * 0.12) * (0.8 + 0.2 * Math.sin(t * 6 + i)) : 0) })
        },
        focus: 0.27, look: [0.3, 0.8, -1.2], walk: [[0, 10, 40], [12, -8, 38]], photo: 5,
      })
    }

    // ---------- the museum on the hill ----------
    {
      const s = site.museum, y = s.y
      krona(kit, kit.group(root, s.x - 0.92, y, s.z + 0.42))
      loghouse(kit, root, s.x + 1.27, y, s.z + 0.3, -0.12); loghouse(kit, root, s.x + 1.12, y, s.z - 0.54, Math.PI / 2, 0.36, 0.5, '#7a5238')
      { const st = kit.group(root, s.x + 0.52, y, s.z - 0.56); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.rod(st, '#59412f', [a * 0.13, -0.05, b * 0.13], [a * 0.12, 0.14, b * 0.12], 0.025); loghouse(kit, st, 0, 0.13, 0, 0, 0.36, 0.38, '#6d4830') } // a storehouse on legs, against mice
      // The street with the old town houses: white fences, and roses.
      for (const [i, c] of ['#f6efdc', '#f3d98a', '#b9c8c9'].entries()) { kit.house(root, c, s.x - 1.2 + i * 0.5, s.z - 0.56, { w: 0.32, d: 0.36, h: 0.28, y, turn: 0, chimney: false }); rosebush(kit, root, s.x + [-1.1, -0.6, -0.37][i], s.z - 0.28, 0.13, rosy[i % 2], y) }
      const g = kit.live(root, s.x + 0.12, y, s.z + 0.08), wood = ['#a8744a', '#94643f', '#b5825a'], logs: { o: T.Group; home: T.Vector3; turn: number; pile: T.Vector3 }[] = [], n = 5
      kit.box(g, '#8f8b84', 0.56, 0.08, 0.66, 0, -0.05, 0)
      for (let r = 0; r < n; r++) for (let k = 0; k < 4; k++) {
        const o = kit.live(g), side = k < 2, sgn = k % 2 ? 1 : -1, i = logs.length; kit.rod(o, wood[i % 3], [side ? 0 : -0.31, 0, side ? -0.36 : 0], [side ? 0 : 0.31, 0, side ? 0.36 : 0], 0.036)
        // The number that tells you where it belongs.
        kit.box(o, '#f6f1e2', side ? 0.012 : 0.06, 0.05, side ? 0.06 : 0.012, side ? 0.036 : 0.2, -0.025, side ? 0.2 : 0.036)
        const layer = Math.floor((19 - i) / 5), col = (19 - i) % 5
        logs.push({ o, home: V(side ? sgn * 0.25 : 0, 0.06 + r * 0.075 + (side ? 0 : 0.036), side ? 0 : sgn * 0.3), turn: side ? Math.PI / 2 : 0, pile: V(-0.2, 0.05 + layer * 0.072, 0.62 + (col - 2) * 0.078) })
      }
      const lid = [-1, 1].map((k) => { const o = kit.live(g); const b = kit.box(o, '#7fa652', 0.4, 0.06, 0.84); b.rotation.z = -k * 0.62; kit.box(o, '#6d4830', 0.4, 0.02, 0.86, 0, -0.02, 0).rotation.z = -k * 0.62; return o })
      const crew = [['#8c3a34', '#f0c64f'], ['#3f6fb0', '#e2bd6b'], ['#5a9a6a', '#2a2320'], ['#c8372d', '#6d4630']].map(([c, hair], i) => { const d = doll(kit, g, c, { hair, skirt: i % 2 ? c : undefined, hat: i % 2 ? undefined : '#22242e' }); d.scale.setScalar(PEOPLE * 0.85); d.userData.arms = [-1, 1].map((k) => limb(kit, d, c, k)); return d })
      const fiddler = doll(kit, g, '#22242e', { hat: '#c8372d', trousers: '#e9cf8f' }), arm = limb(kit, fiddler, '#22242e', 1), bow = kit.live(fiddler, 0, 0.395, 0.17); reach(limb(kit, fiddler, '#22242e', -1), -0.075, 0.34, 0.2); kit.ball(fiddler, '#a4552e', 0.055, -0.05, 0.36, 0.14, 0.03, 0.08); kit.rod(fiddler, '#3b2a26', [-0.052, 0.37, 0.17], [-0.075, 0.375, 0.28], 0.012); kit.rod(bow, '#e8dcc0', [-0.2, 0, 0], [0.12, 0, 0], 0.007); fiddler.scale.setScalar(PEOPLE * 0.85); fiddler.position.set(-0.44, 0, 0.26); fiddler.rotation.y = 0.5
      const jig = '67:.5 71:.5 74:.5 71:.5 76:.5 74:.5 71:1 69:.5 72:.5 76:.5 72:.5 74:.5 71:.5 67:1'
      act('museum', g, {
        seconds: 12,
        cues: [[0.5, () => sound.hiss({ from: 500, to: 900, dur: 0.5, vol: 0.08 })], ...Array.from({ length: 10 }, (_, i): Cue => [1.1 + i * 0.22, () => sound.note(64 - i, { voice: 'wood', dur: 0.12, vol: 0.18 })]), ...Array.from({ length: 10 }, (_, i): Cue => [4.8 + i * 0.22, () => sound.note(55 + i, { voice: 'wood', dur: 0.12, vol: 0.18 })]), [7.5, () => sound.note(48, { voice: 'wood', dur: 0.3, vol: 0.25 })], [7.9, () => sound.tune(jig, { bpm: 250, voice: 'glass', vol: 0.09 })], [9.8, () => sound.tune(jig, { bpm: 280, voice: 'glass', vol: 0.09 })]],
        play(t) {
          logs.forEach(({ o, home, turn, pile }, i) => {
            // The top log comes off first and goes on last.
            const down = ramp(t, 1 + (19 - i) * 0.11, 1.7 + (19 - i) * 0.11), up = ramp(t, 4.7 + i * 0.11, 5.4 + i * 0.11), k = down * (1 - up); o.position.copy(home).lerp(pile, k); o.position.y += 0.75 * hop(k, 0, 1); o.rotation.y = -turn * k; o.rotation.z = 0
            if (k > 0 && k < 1) o.rotation.z = 0.25 * Math.sin(k * TAU)
          })
          const off = ramp(t, 0.3, 1.1) * (1 - ramp(t, 6.8, 7.5)); lid.forEach((o, i) => { const s = i ? 1 : -1; o.position.set(lerp(s * 0.155, 0.66, off), lerp(0.55, 0.06 + 0.09 * i, off) + 0.7 * hop(off, 0, 1), lerp(0, 0.05, off)); o.rotation.z = s * 0.62 * off })
          const dance = hold(t, 7.7, 8.1, 11.2, 11.8), a0 = t * 2.6 * dance
          crew.forEach((d, i) => { const w = i * (Math.PI / 2) + 0.5, busy = hold(t, 0.4, 1, 6.8, 7.4), u = V(0.04 + 0.52 * (1 - dance) + (0.24 + 0.1 * dance) * Math.cos(w + a0), 0.05 * Math.abs(Math.sin(t * 8 + (i % 2) * 1.5)) * dance, 0.76 + (0.12 + 0.12 * dance) * Math.sin(w + a0)); d.position.copy(u); d.userData.arms.forEach((a: T.Object3D, k: number) => (a.rotation.x = -2.3 * busy - 1.3 * dance + 0.3 * Math.sin(t * 5 + i + k) * busy)); d.position.y += 0.02 * Math.abs(Math.sin(t * 6 + i)) * busy; d.rotation.y = lerp(Math.PI + 0.5 * (i - 1.5), -a0 - w, dance) })
          bow.position.x = 0.05 * Math.sin(t * 20) * dance; reach(arm, bow.position.x + 0.12, 0.395, 0.17); fiddler.rotation.z = 0.1 * Math.sin(t * 8) * dance
        },
        focus: 0.085, look: [-0.12, 0.35, 0.2], walk: [[0, -16, 46], [12, 18, 43]], photo: 3.4,
      })
    }

    // ---------- Varden, with a table for the peaks ----------
    {
      const [x, z] = varden, y = site.varden.y, g = kit.live(root, x, y, z)
      kit.box(g, '#8a5f3f', 0.62, 0.3, 0.36, 0.64, -0.06, 0.12); kit.box(g, kit.window, 0.5, 0.13, 0.37, 0.64, 0.07, 0.12); for (const s of [-1, 1]) kit.box(g, '#4c545f', 0.72, 0.04, 0.26, 0.64, 0.28, 0.12 + s * 0.1).rotation.x = s * 0.35
      kit.box(g, '#c9a878', 0.95, 0.05, 0.42, -0.12, -0.03, -0.22); for (let i = 0; i < 6; i++) kit.rod(g, '#6b4a35', [-0.56 + i * 0.176, 0, -0.42], [-0.56 + i * 0.176, 0.14, -0.42], 0.01); kit.rod(g, '#6b4a35', [-0.58, 0.14, -0.42], [0.33, 0.14, -0.42], 0.012); kit.flag(g, 1.04, -0.05, -0.05, { h: 0.95 })
      const crew = [['#d8573c', -0.35], ['#3f6fb0', -0.12], ['#f0c64f', 0.12]].map(([c, u], i) => { const d = doll(kit, g, c as string, { hat: i === 1 ? '#e9cf8f' : undefined, hair: i ? '#e2bd6b' : '#6d4630' }); d.position.set(u as number, 0.02, -0.27); d.scale.setScalar(PEOPLE * 0.9); d.rotation.y = Math.PI; return d }), point = limb(kit, crew[1], '#3f6fb0', 1)
      // One golden pin for each peak that is on the table, from east to west.
      const pins = peaks.map((p) => { const o = kit.live(root, p.x, height(p.x, p.z) - 0.05, p.z); kit.cone(o, '#ffcf4a', 0.13, 0.5, 0, 0.14, 0, 8).rotation.x = Math.PI; o.children[0].position.y = 0.62; kit.ball(o, '#ffcf4a', 0.2, 0, 0.72, 0); kit.ball(o, '#fffbe8', 0.09, 0, 0.74, 0.13); for (const c of o.children) c.scale.multiplyScalar(1.3); return o })
      const when = (i: number) => 1 + i * 0.19
      act('varden', g, {
        seconds: 9.5,
        cues: [...peaks.map((_, i): Cue => [when(i), () => sound.note(55 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 9), { voice: 'glass', dur: 0.35, vol: 0.09 })]), [6.2, () => sound.tune('72:1 76:1 79:1 84:3', { bpm: 200, voice: 'brass', vol: 0.09 })]],
        play(t) {
          pins.forEach((o, i) => { const k = pop(part(t, when(i), when(i) + 0.45)) * (1 - ramp(t, 8.3 + i * 0.015, 8.9 + i * 0.015)); show(o, k); o.rotation.y = 0; o.position.y = height(peaks[i].x, peaks[i].z) - 0.05 + 0.22 * hop(t, 6.2 + i * 0.03, 6.7 + i * 0.03) })
          const k = part(t, 1, 5.8), on = hold(t, 0.5, 1, 7.8, 8.6); point.rotation.x = -1.6 * on; crew.forEach((d, i) => { d.rotation.y = Math.PI + (0.9 - 1.8 * k) * on; d.position.y = 0.02 + 0.08 * hop(t, 6.2 + i * 0.1, 6.7 + i * 0.1) })
        },
        focus: 0.1, look: [0, 0.5, -0.6], walk: [[0, 8, 13], [9.5, 1, 13]], photo: 6.4,
      })
    }

    secrets(world)

    // ---------- the islands and the far side ----------
    for (let i = 0; i < 900; i++) {
      const x = (dice(i, 51) * 2 - 1) * 20, z = 2.4 - dice(i, 52) * 22, y = height(x, z)
      if (y < 0.22 || Math.hypot(x, z) > R - 0.8 || Math.hypot(x - site.hut.x, z - site.hut.z) < 1.15) continue
      if (z > -7 ? open(x, z, 0.15) && dice(i, 53) > 0.35 : y < 1.15 && y > 0.32 && Math.hypot(x - site.vestnes.x, z - site.vestnes.z) > 0.95) dice(i, 54) > (z > -7 ? 0.55 : 0.2) ? pine(kit, root, x, z, 0.32 + 0.26 * dice(i, 55)) : shrub(kit, root, x, z, 0.2 + 0.14 * dice(i, 56))
    }
    // A farm moves a little to find level ground, away from the water.
    const farm = (c: string, x0: number, z0: number, turn: number) => {
      for (let k = 0; k < 60; k++) {
        const x = x0 + 0.018 * k * Math.cos(k * 2.4), z = z0 + 0.018 * k * Math.sin(k * 2.4), hs = [[0.27, 0.27], [-0.27, 0.27], [0.27, -0.27], [-0.27, -0.27]].map(([a, b]) => height(x + a, z + b)), low = Math.min(...hs)
        if (low < 0.17 || Math.max(...hs, height(x, z)) - low > 0.16) continue
        kit.box(root, '#a7a39b', 0.34, 0.3, 0.42, x, low - 0.27, z).rotation.y = turn; kit.house(root, c, x, z, { w: 0.36, d: 0.44, h: 0.28, y: low + 0.02, turn, chimney: false }); return
      }
    }
    for (const [i, [a, d]] of ([[-0.95, 14.75], [-0.88, 14.7], [-0.6, 14.9], [-0.42, 14.7], [-0.2, 14.9], [-0.12, 14.8], [0.1, 15], [0.52, 14.7], [0.6, 14.75], [0.68, 14.7], [0.85, 14.9]] as P2[]).entries()) farm(['#c9554a', '#fbf7ec', '#f3d98a'][i % 3], Math.sin(a) * d, -Math.cos(a) * d, -a)
    // The fishing museum lies on the same island as the hut.
    for (const [i, x] of [2.95, 3.65, 6.5].entries()) farm(['#c9554a', '#a34a40', '#fbf7ec'][i], x, -3.35, 0.1)

    // ---------- traffic ----------
    // The road lies at the height of its highest edge, so the cars do too.
    const deck = (x: number, z: number) => Math.max(...[[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12], [0.2, 0], [-0.2, 0]].map(([a, b]) => height(x + a, z + b))) + 0.05
    const road = new T.CatmullRomCurve3(main.storgata.map(([a, b]) => V(a, 0, b)))
    const cars = ['#d8483a', '#f4f1ea', '#4d86b8', '#f0c64f'].map((c, i) => { const g = i === 2 ? kit.live(root) : kit.car(root, c); if (i === 2) bus(kit, g, 'fram', { len: 0.8, h: 0.27, w: 0.23, to: '701 Kvam' }); return g })
    const quays: P2[] = [[-4.3, 2.72], [-4.3, 1.9], [-3.6, 0.2], [-1.6, -2.4], [0.4, -5.4], [2.6, -8.7], [4.2, -11.2], [4.3, -12.24]], lane = new T.CatmullRomCurve3(quays.map(([a, b]) => V(a, 0, b))), shuttle = ferry({ kit }, root)
    { const s = site.vestnes; kit.box(root, '#9b9fa3', s.w * 2, 0.035, s.d * 2, s.x, s.y - 0.005, s.z); kit.box(root, quay, s.w * 2 + 0.06, 0.4, 0.1, s.x, -0.1, s.z + s.d) }
    const sails = [['#ffffff', -9, 0.6], ['#f3d98a', 6, 0.4], ['#e79a86', -8.5, -6.4]].map(([c, x, z]) => { const b = kit.boat(root, x as number, z as number, { color: '#f7f5ee', len: 0.6, cabin: '' }); kit.rod(b, '#8a6a4c', [0, 0, 0], [0, 0.72, 0], 0.012); kit.cut(b, c as string, [[-0.24, 0.12], [-0.02, 0.12], [-0.02, 0.7]], 0.012); kit.cut(b, '#ffffff', [[0.02, 0.14], [0.22, 0.12], [0.02, 0.62]], 0.012); return b })
    // A cruise ship lies at anchor, as they have since the 1880s.
    { const s = kit.group(root, -8.2, 0, -3.6 + 5.4); s.rotation.y = 0.15; kit.area(s, '#22344e', [[-1.5, -0.24], [1.1, -0.24], [1.7, 0], [1.1, 0.24], [-1.5, 0.24]], { y: -0.06, h: 0.28, soft: false }); for (let i = 0; i < 4; i++) { kit.box(s, '#f7f8f8', 2.4 - i * 0.24, 0.13, 0.42 - i * 0.04, -0.18 - i * 0.05, 0.22 + i * 0.13, 0); kit.box(s, kit.window, 2.3 - i * 0.24, 0.05, 0.43 - i * 0.04, -0.18 - i * 0.05, 0.26 + i * 0.13, 0) } kit.box(s, '#c8372d', 0.3, 0.26, 0.2, -0.7, 0.74, 0); kit.rod(s, '#dfe6ea', [0.6, 0.7, 0], [0.6, 1.1, 0], 0.014) }
    // The coastal ship is on her way in. At the quay itself she would lie hidden behind the cathedral.
    { const g = kit.live(root, 1.3, 0.02, 0.7); coastalShip(kit, g); g.rotation.y = 3.5; g.scale.setScalar(3.6) }
    // The marina at Reknes, in the lee of the stadium.
    { const [x, z] = [3.2, 2.8]; kit.box(root, '#8a6a4c', 0.09, 0.05, 1.1, x, 0.03, z); for (let i = 0; i < 8; i++) { const b = kit.group(root, x + (i % 2 ? 0.24 : -0.24), 0.02, z - 0.42 + Math.floor(i / 2) * 0.27); b.rotation.y = i % 2 ? 0 : Math.PI; const h = kit.cut(b, ['#f7f5ee', '#c8553d', '#4d86b8', '#f7f5ee'][i % 4], [[-0.14, -0.045], [0.07, -0.045], [0.16, 0], [0.07, 0.045], [-0.14, 0.045]], 0.07); h.rotation.x = Math.PI / 2; h.position.y = 0.02; if (i % 3) kit.rod(b, '#dfe6ea', [0, 0, 0], [0, 0.4, 0], 0.008); else kit.box(b, '#ffffff', 0.09, 0.06, 0.06, -0.02, 0.05, 0) } }
    // People on the square, and lamps along the water.
    for (const [i, [x, z]] of ([[-0.85, -0.02], [-1.2, 0.2], [-1.38, 0.42], [-1.35, -0.12], [-1, 0.36]] as P2[]).entries()) { const d = doll(kit, root, ['#c9554a', '#4d86b8', '#f0c64f', '#5a9a6a', '#8a6aa8'][i], { hair: i % 2 ? '#e2bd6b' : '#3a2c26' }); d.userData.live = false; d.scale.setScalar(PEOPLE * 0.8); d.position.set(site.torget.x + x, site.torget.y + 0.03, site.torget.z + z); face(d, Math.sin(i * 2), Math.cos(i * 2)) }
    for (const [i, [u, c]] of ([[-1.35, '#c8372d'], [-1.05, '#f4f1ea'], [-0.75, '#e0a53a']] as [number, string][]).entries()) { const s = kit.group(root, site.torget.x + u, site.torget.y + 0.03, site.torget.z - 0.35 + 0.04 * i); kit.box(s, '#8a6a4c', 0.2, 0.12, 0.14); for (const k of [-1, 1]) kit.rod(s, '#dfe6ea', [k * 0.1, 0, 0], [k * 0.1, 0.3, 0], 0.007); kit.box(s, c, 0.27, 0.03, 0.22, 0, 0.29, 0); for (let k = 0; k < 4; k++) kit.ball(s, rosy[k], 0.026, -0.07 + k * 0.046, 0.14, 0.02) }
    for (let i = 0; i < 22; i++) { const p = road.getPointAt(0.16 + i * 0.034), d = road.getTangentAt(0.16 + i * 0.034), spot = [1, -1].map((s): P2 => [p.x + d.z * 0.19 * s, p.z - d.x * 0.19 * s]).find(([x, z]) => Math.hypot(x - site.beach.x, z - site.beach.z) > 1 && !(z > 5 && x > (z > 5.9 ? -1 : 0.9) && x < 2.3) && built.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + 0.13)); if (spot) kit.lamp(root, ...spot, height(...spot), 0.3) }

    const gulls = [0, 1, 2, 3].map((i) => kit.gull(root, 0, 0, 0, 0.55 + 0.1 * (i % 2))), clouds = [[-12, 8.6, -8, 1.5], [9, 9.2, -13, 1.8], [15, 7.6, 4, 1.2]].map(([x, y, z, s]) => kit.cloud(root, x, y, z, s))
    every((t) => {
      cars.forEach((g, i) => { const way = i % 2 ? 1 : -1, k = (((t * 0.0115 * way + i * 0.27) % 1) + 1) % 1, p = road.getPointAt(k), d = road.getTangentAt(k); g.position.set(p.x - d.z * 0.066 * way, deck(p.x, p.z), p.z + d.x * 0.066 * way); g.rotation.y = Math.atan2(-d.z * way, d.x * way); g.scale.setScalar(0.5 * ramp(k, 0, 0.03) * (1 - ramp(k, 0.97, 1)) + 0.001) })
      const w = ((t / 40) % 1) * 2, k = smooth(part(w < 1 ? w : 2 - w, 0.1, 0.9)), p = lane.getPointAt(k), d = lane.getTangentAt(k); shuttle.position.set(p.x, 0.05, p.z); shuttle.rotation.y = Math.atan2(-d.z, d.x)
      sails.forEach((b, i) => { b.position.y = 0.05; b.rotation.y = 0.5 * Math.sin(t * 0.1 + i * 2) + i * 2; b.rotation.x = 0.08 * Math.sin(t * 1.1 + i) })
      gulls.forEach((g, i) => { const a = t * (0.22 + 0.04 * i) + i * 1.7, r = 2.4 + i * 0.8; g.position.set(-1 + i * 1.6 + Math.cos(a) * r, 2.6 + 0.4 * i + 0.2 * Math.sin(t + i), 1.5 - i + Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; g.flap(t * 7 + i) })
      clouds.forEach((c, i) => (c.position.x = [-12, 9, 15][i] + 1.5 * Math.sin(t * 0.03 + i)))
    })
  },
})
