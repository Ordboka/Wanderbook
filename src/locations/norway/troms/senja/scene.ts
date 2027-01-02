import * as T from 'three'
import { defineScene } from '@/core/types'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { doll, limb, rowboat, show, trail } from '../../more-romsdal/parts'
import { beast, birch } from '../parts'
import { AWAY, R, SITES, VIEW, beds, land, roads } from './ground'
import place from './location'
import { antlers, castle, crow, halibut, hut, pair, pine, sail, tooth, troll } from './models'
import { road } from './ways'
import * as ships from '../../ships'

type Cue = [number, () => void]

// Late on an evening in June. We are out at sea, and the sun is behind us, in the north, where it stays.
export default defineScene(place, {
  view: { yaw: 0, pitch: 34, distance: 34, target: [-0.6, 0.4, 3.4], portrait: { yaw: 0, pitch: 46, distance: 46, target: [-0.6, 0, 3] } },
  outside: {},
  north: 360 - AWAY,
  sky: { day: ['#6fa6d6', '#ffdcb4'] },
  build({ kit, root, sound, sparks, secret, act, every, locate }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), { height, at } = land
    kit.island(root, { r: R, top: kit.water('#1f7090', '#8fdcd8'), soil: '#25607f', rock: '#686c78' })
    land.build(kit, root, (m, steep, w, x, z) => (m < 60 && land.out(x, z) < R - 1 && height(x, z) < 0.085 ? (w > 0.5 ? '#8b9192' : '#9aa09c') : steep > 1.5 && m > 30 && land.out(x, z) < R - 0.5 ? (w > 0.5 ? '#6d7680' : '#7f8890') : m > 760 + w * 150 ? '#f4f8fa' : m > 480 ? (w > 0.5 ? '#8f9184' : '#a09a88') : m > 260 + w * 60 ? (w > 0.5 ? '#8a9a62' : '#7d9258') : m > 40 ? (w > 0.5 ? '#6fa04f' : '#629247') : w > 0.5 ? '#a3c26b' : '#93b75e'), 0.14)
    locate(land.locate)
    const site = (id: keyof typeof SITES, scale = 0.6) => { const [x, z, , y] = SITES[id], g = kit.live(root, x, y, z); g.scale.setScalar(scale); return g }
    const splash = (v: T.Vector3, n = 20) => { sound.hiss({ from: 1700, to: 350, dur: 0.45, vol: 0.14 }); sparks.burst(v, { n, colors: ['#ffffff', '#a9ddec'], up: 1.4, speed: 0.7, size: 0.05 }) }
    const flash = (v: T.Vector3) => { sound.note(96, { voice: 'glass', dur: 0.1, vol: 0.09 }); sparks.burst(v, { n: 5, colors: ['#ffffff'], up: 0.3, speed: 0.5, size: 0.022, life: 0.3 }) }

    // ---------- villages, woods and roads ----------
    const ways = roads.map((w) => road(kit, root, w, height)), empty = Object.entries(SITES).filter(([id]) => !['finnsnes', 'fjordgard', 'botnhamn'].includes(id))
    const taken: [number, number, number][] = [...empty.map(([, [x, z, r]]): [number, number, number] => [x, z, r + 0.2]), [-6.3, 5.6, 0.95], [-7.1, 5.4, 0.5], [-1.5, 3, 0.6], [-2.75, 7.2, 0.6], [-2.75, 8.6, 0.55], [-2.75, 9.8, 0.55], [5.1, 6.5, 0.6]]
    const free = (x: number, z: number, r: number) => land.out(x, z) < R - 0.6 && taken.every(([a, b, c]) => Math.hypot(x - a, z - b) > c + r) && beds.every((p) => p.in || Math.hypot(p.x - x, p.z - z) > r + 0.12)
    const paint = ['#f4efe2', '#b8432f', '#e3bd62', '#f4efe2', '#7fa3b8', '#c8553d', '#dfe3dc']
    const village = (x: number, z: number, n: number, seed: number) => {
      for (let i = 0, built = 0; i < 160 && built < n; i++) {
        const a = i * 2.4, d = 0.17 * Math.sqrt(i * 1.5), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d
        if (!land.level(u, v, 0.18, 0.13) || height(u, v) > 0.5 || height(u, v) < 0.1 || !free(u, v, 0.2)) continue
        hut(kit, root, paint[(i + built) % 7], u, v, 0.01 + Math.max(...[[0, 0], [0.14, 0.14], [-0.14, 0.14], [0.14, -0.14], [-0.14, -0.14]].map(([p, q]) => height(u + p, v + q))), 0.5 * (dice(i, n) - 0.5) + (dice(i, seed) > 0.6 ? Math.PI / 2 : 0), 0.92); taken.push([u, v, 0.21]); built++
      }
    }
    village(SITES.finnsnes[0], SITES.finnsnes[1], 9, 1); village(SITES.botnhamn[0], SITES.botnhamn[1], 6, 2)
    // Finnsnes on both sides of the bridge, Silsand, Gibostad, Gryllefjord, Torsken, Mefjordvær, Senjahopen, Skaland, Botnhamn, Stonglandet, Fjordgård …
    for (const [a, b, n] of [[69.245, 17.93, 14], [69.352, 18.07, 6], [69.363, 17.0526, 7], [69.345, 17.105, 4], [69.518, 17.44, 6], [69.495, 17.5, 5], [69.455, 17.41, 5], [69.09, 17.2, 4], [69.12, 17.6, 4], [69.3, 17.97, 4], [69.42, 18.0, 4], [69.522, 17.61, 5], [69.23, 17.35, 3], [69.06, 17.35, 3]]) village(...at(a, b), n, a)
    // The coastal ship is in at Finnsnes, just past the bridge.
    { const g = kit.live(root, -1.75, 0.02, -13.2); vehicles.coastalShip(kit, g); g.rotation.y = -1.2; g.scale.setScalar(2.4) }
    const grown: [number, number][] = [], wood = (lat: number, lon: number, r: number, n: number, dark: number, seed: number) => { const [x, z] = at(lat, lon); for (let i = 0; i < n; i++) { const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 7)) * r, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, h = height(u, v); if (h < 0.14 || h > 0.75 || !land.level(u, v, 0.1, 0.22) || !free(u, v, 0.09) || grown.some(([p, q]) => Math.hypot(p - u, q - v) < 0.19)) continue; grown.push([u, v]); dice(i, seed + 1) < dark ? kit.spruce(root, u, v, 0.34 + 0.12 * dice(i, 3), h - 0.03, { color: '#3f6f4c' }) : birch(kit, root, u, v, 0.27 + 0.14 * dice(i, seed + 3), h - 0.03, ['#7fb055', '#8fbf5f', '#6fa04c', '#9cc56a']) } }
    for (const [i, [a, b, r, n, k]] of [[69.2, 17.4, 3.4, 190, 0.6], [69.3, 17.85, 3, 150, 0.25], [69.2, 17.75, 2.4, 100, 0.5], [69.1, 17.4, 2.4, 80, 0.4], [69.4, 17.95, 2.2, 66, 0.2], [69.45, 17.8, 2, 44, 0.1], [69.33, 18.25, 2.4, 66, 0.3], [69.17, 18.05, 2.4, 66, 0.4], [69.41, 17.35, 1.8, 34, 0.1], [69.36, 17.2, 1.8, 30, 0.1]].entries()) wood(a, b, r, n, k, i + 1)

    // ---------- Segla, the sail ----------
    const segla = kit.live(root, -5.35, 0.12, 5.65), rock = sail(kit, segla); segla.rotation.y = -0.35; segla.scale.setScalar(0.92)
    const walkers = ['#e2453a', '#e9b23b', '#2f7f9e'].map((c, i) => { const d = doll(kit, segla, c, { hair: ['#c9a25a', '#22201f', '#7a4a2a'][i] }); kit.ball(d, ['#33638c', '#c8553d', '#4d8a55'][i], 0.09, 0, 0.27, -0.1, 0.11, 0.06); return { d, arms: pair(kit, d, c) } })
    const hy = height(-6.05, 8.1), horse = kit.live(root, -6.05, hy, 8.1), snapper = doll(kit, horse, '#8a5a9c', { hat: '#f4f1ea' }), camera = limb(kit, snapper, '#8a5a9c', 1); kit.box(camera, '#22242e', 0.11, 0.08, 0.06, -0.06, -0.24, 0); camera.rotation.x = -1.7; snapper.scale.setScalar(0.5); snapper.rotation.y = Math.PI - 0.2
    const shot = kit.live(horse, 0.15, 0.95, 0); kit.box(shot, '#ffffff', 1.02, 0.84, 0.03, 0, -0.42, 0); kit.box(shot, '#8fc4e4', 0.9, 0.62, 0.02, 0, -0.24, 0.015); kit.cut(shot, '#6d757e', [[-0.4, -0.24], [0.14, 0.27], [0.24, -0.24]], 0.02, 0, 0, 0.028); kit.cut(shot, '#7fae5a', [[-0.4, -0.24], [0.1, 0.23], [0.02, -0.24]], 0.02, 0, 0, 0.034); kit.box(shot, '#e2453a', 0.018, 0.04, 0.01, 0.13, 0.27, 0.04)
    act('segla', segla, {
      seconds: 11,
      cues: [...Array.from({ length: 13 }, (_, i): Cue => [0.6 + i * 0.36, () => sound.note([48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76][i], { voice: 'wood', vol: 0.12, dur: 0.18 })]), [5.6, () => sound.hiss({ from: 300, to: 900, dur: 2, vol: 0.12 })], [6.3, () => sound.glide(700, 300, { dur: 0.7, vol: 0.06 })], [7.9, () => flash(horse.localToWorld(V(0, 0.3, -0.1)))], [8, () => sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 200, voice: 'bell', vol: 0.09 })]],
      play(t) {
        // Up the kind side, one look over the other side, one step back. And the picture is taken by somebody else.
        const on = hold(t, 0.05, 0.4, 10.2, 10.8)
        walkers.forEach(({ d, arms }, i) => { const k = ramp(t, 0.3 + i * 0.35, 5.1 + i * 0.3) * (1 - i * 0.05) - 0.05 * hop(t, 6.2, 7.4) * (i ? 1.4 : 1), [x, y, z] = rock.slope(Math.min(0.99, k)), go = t < 5.4; d.position.set(x, y + 0.025 * Math.abs(Math.sin(t * 9 + i)) * (go ? 1 : 0), z); show(d, on, 0.44); d.rotation.set(0.5 * hold(t, 5.7, 6.1, 6.2, 6.5) * (i ? 0 : 1), lerp(Math.PI / 2, 0.15, ramp(t, 7, 7.5)), 0, 'YXZ'); arms.forEach((m, s) => (m.rotation.x = go ? 0.6 * Math.sin(t * 9 + i + s * Math.PI) : -2.7 * hold(t, 7.3, 7.6, 9.6, 10) + (s ? 0.25 : -0.25) * Math.sin(t * 10) * hold(t, 7.6, 7.8, 9.6, 10))) })
        show(shot, pop(part(t, 8.1, 8.6)) * (1 - ramp(t, 10.2, 10.7)), 0.95); shot.position.y = 0.55 + 0.45 * ramp(t, 8.1, 8.7); shot.rotation.set(-0.25, 0.05 * Math.sin(t * 2), 0.05); snapper.rotation.x = 0.16 * hop(t, 7.7, 8.1)
      },
      focus: 0.18, look: [-0.5, 1.9, 0.3], walk: [[0, -14, 24], [5, 22, 20], [8, 6, 26, 1.15]], photo: 6.8,
    })

    // ---------- the Devil's Teeth ----------
    const jaw = kit.live(root, -2.75, 0, 8.75), rows = Array.from({ length: 8 }, (_, i) => ({ x: 0.06 * Math.sin(i * 2), z: -1.45 + i * 0.4, r: 0.46 - 0.03 * Math.abs(i - 3) - 0.1 * dice(i, 6), h: 1.8 - 0.13 * Math.abs(i - 3) - 0.5 * dice(i, 3) })), enamel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: '#ff7f66', emissiveIntensity: 0 })
    { const pos: number[] = [], col: number[] = []; rows.forEach(({ x, z, r, h }, i) => { const [p, c] = tooth(r, h, i * 1.7); for (let k = 0; k < p.length; k += 3) pos.push(p[k] + x, p[k + 1], p[k + 2] + z); col.push(...c) }); const m = kit.mesh(jaw, kit.colored(pos, col), enamel); m.userData.keep = true; m.castShadow = m.receiveShadow = true }
    const brush = kit.live(jaw), foam = Array.from({ length: 12 }, (_, i) => { const f = kit.live(jaw); for (let k = 0; k < 4; k++) kit.ball(f, k % 2 ? '#f1fbff' : '#ffffff', 0.05 + 0.04 * dice(i, k), 0.03 * dice(k, i), 0.1 * (dice(i, k + 5) - 0.5), 0.17 * (dice(i, k + 9) - 0.5)); return f }), ting = kit.live(jaw, 0.1, 1.95, -0.25), sun = kit.live(root, -7, 2.2, 14.5); kit.rod(brush, '#e2453a', [0, 0, -0.5], [0, 0.1, 1.6], 0.07); kit.box(brush, '#f7f4ec', 0.2, 0.1, 0.75, 0, -0.03, -0.3); for (let i = 0; i < 12; i++) kit.box(brush, i % 3 ? '#ffffff' : '#7fc4e4', 0.07, 0.22, 0.09, i % 2 ? 0.055 : -0.055, -0.24, -0.6 + Math.floor(i / 2) * 0.12)
    for (const a of [0, Math.PI / 2]) { const s = kit.cut(ting, kit.lit('#ffffff'), [[-0.3, 0], [0, 0.045], [0.3, 0], [0, -0.045]], 0.02); s.rotation.z = a } kit.ball(sun, kit.lit('#ffd38a'), 0.62); kit.halo(sun, '#ffb070', 4, 0, 0, 0, { always: true })
    const walkway = site('view', 1), planks = (a: [number, number], b: [number, number]) => { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05); for (let i = 0; i <= n; i++) kit.box(walkway, i % 2 ? '#b08a5e' : '#a37d53', 0.045, 0.02, 0.15, lerp(a[0], b[0], i / n), 0.025, lerp(a[1], b[1], i / n)).rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0]) }
    planks([0.1, 0.22], [-0.33, 0.06]); planks([-0.36, 0.07], [-0.68, 0.24]); for (const [x, z] of [[-0.42, 0.03], [-0.36, 0.14], [-0.64, 0.14], [-0.56, 0.26]]) kit.rod(walkway, '#8a6a4c', [x, -0.4, z], [x, 0.03, z], 0.014)
    kit.tube(walkway, '#8a6a4c', [[-0.4, 0.13, 0.01], [-0.55, 0.13, 0.09], [-0.7, 0.13, 0.17], [-0.71, 0.13, 0.31]], 0.008); for (const [x, z] of [[-0.4, 0.01], [-0.55, 0.09], [-0.7, 0.17], [-0.71, 0.31]]) kit.rod(walkway, '#8a6a4c', [x, 0.03, z], [x, 0.13, z], 0.008)
    const night = [['#e9b23b', '#c8372d'], ['#33638c', undefined], ['#c8553d', '#f4f1ea']].map(([c, h], i) => { const d = doll(kit, walkway, c!, { hat: h }), a = limb(kit, d, c!, 1); kit.disk(a, '#f4f1ea', 0.03, 0.06, 0.02, -0.24, 0.03); d.position.set(-0.3 - i * 0.14, 0.04, 0.1 + i * 0.05); d.scale.setScalar(0.42); d.rotation.y = -1.2 - i * 0.15; return { d, a } })
    act('teeth', jaw, {
      seconds: 11,
      idle(t) { night.forEach(({ a }, i) => (a.rotation.x = -0.9 - 0.9 * hold((t + i * 2.3) % 7, 1, 1.6, 2.4, 3))) },
      cues: [[0.2, () => sound.tune('57:2 64:2 62:1 60:1 64:3', { bpm: 120, voice: 'organ', vol: 0.07 })], ...Array.from({ length: 9 }, (_, i): Cue => [3 + i * 0.42, () => sound.hiss({ from: i % 2 ? 1500 : 2300, to: i % 2 ? 2300 : 1500, dur: 0.32, vol: 0.12 })]), [3.1, () => sound.tune('72:1 74:.5 76:1 72:.5 79:1 76:.5 74:1 71:.5 72:2', { bpm: 210, voice: 'glass', vol: 0.09 })], [7.5, () => splash(jaw.localToWorld(V(0.5, 0.2, 0.3)), 26)], [8.2, () => sound.tune('96:.4 103:2', { bpm: 200, voice: 'bell', vol: 0.12 })]],
      play(t) {
        // Midnight. The sun comes low over the sea and the jaw turns pink. Bedtime, so: teeth.
        const pink = hold(t, 0.3, 2.4, 9.4, 10.6), at = hold(t, 2.3, 3, 6.9, 7.5), rub = Math.sin((t - 3) * 7.5) * at; enamel.emissiveIntensity = 0.3 * pink
        show(sun, hold(t, 0, 0.8, 10, 10.8)); sun.position.set(lerp(-9, -4.5, part(t, 0, 11)), 2.3 - 0.7 * Math.sin(part(t, 0, 11) * Math.PI), 14.3)
        show(brush, at); const z = lerp(-0.9, 0.7, 0.5 - 0.5 * Math.cos(part(t, 3, 6.9) * TAU)); const head = z + 0.28 * rub - 0.3, tip = Math.max(...rows.map((r) => r.h * (1 - 0.5 * Math.min(1.6, Math.abs(r.z - head) / 0.4) ** 2))); brush.position.set(0.12, tip + 0.14 + 1.2 * (1 - at), head + 0.3); brush.rotation.x = 0.08 * rub
        foam.forEach((f, i) => { const k = hold(t, 3.2 + i * 0.25, 3.7 + i * 0.25, 7.3, 7.7), r = rows[i % 8]; f.position.set(r.x + 0.17 + 0.14 * (dice(i, 2) - 0.5), r.h * (0.62 + 0.25 * dice(i, 5)) - 0.9 * ramp(t, 7.2, 7.8), r.z + 0.1 * Math.sin(i * 3)); show(f, k * (0.7 + 0.6 * dice(i, 7))) })
        show(ting, hop(t, 8.1, 9.2)); ting.rotation.z = (t - 8.1) * 1.6; night.forEach(({ a, d }, i) => { a.rotation.x = -0.9 - 1 * hold(t, 0.8 + i * 0.3, 1.3 + i * 0.3, 2, 2.4) - 1.7 * hold(t, 8.3, 8.6, 9.6, 10); d.position.y = 0.04 + 0.03 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 8.3, 8.6, 9.6, 10) })
      },
      focus: 0.17, look: [0.1, 1.75, -0.1], walk: [[0, 50, 22], [11, 32, 26]], photo: 5,
    })

    // ---------- Bergsbotn: the platform ----------
    const bend0 = roads[0].reduce((a, b) => (Math.hypot(b.x - VIEW[0], b.z - VIEW[1]) < Math.hypot(a.x - VIEW[0], a.z - VIEW[1]) ? b : a)), turnout = kit.live(root, bend0.x, bend0.y, bend0.z), DECK = 1.5; turnout.rotation.y = Math.atan2(bend0.dx, bend0.dz)
    // A lay-by beside the road, on a wall of stone. Its +x is out over the fjord.
    kit.box(turnout, '#7d8084', 0.34, 0.6, 1.8, 0.25, -0.598, 0); kit.box(turnout, '#6d7177', 0.33, 0.01, 1.78, 0.25, -0.006, 0); for (let i = 0; i < 9; i++) if (i !== 4) kit.box(turnout, '#d6d3ca', 0.03, 0.05, 0.15, 0.405, 0, -0.8 + i * 0.2)
    const pier = kit.group(turnout, 0.42, 0.005, 0), deck = kit.live(pier); pier.rotation.y = -0.15; const wave = (k: number): number => 0.12 * Math.sin(k * 5.4) + 0.12 * k * k, bend = (k: number): number => 0.26 * Math.sin(k * 3.2)
    for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26, b = kit.box(deck, i % 2 ? '#c99a63' : '#b98a55', 0.056, 0.03, 0.26, k * DECK, wave(k), bend(k)); b.rotation.z = Math.atan((wave(k + 0.02) - wave(k - 0.02)) / (0.04 * DECK)) } for (const s of [-1, 1]) { kit.tube(deck, '#8f979e', Array.from({ length: 11 }, (_, i): [number, number, number] => [(i / 10) * DECK, wave(i / 10) + 0.17, bend(i / 10) + s * 0.13]), 0.01); for (let i = 0; i < 11; i++) kit.rod(deck, '#8f979e', [(i / 10) * DECK, wave(i / 10), bend(i / 10) + s * 0.13], [(i / 10) * DECK, wave(i / 10) + 0.17, bend(i / 10) + s * 0.13], 0.006) } kit.rod(deck, '#8f979e', [DECK, wave(1) + 0.17, bend(1) - 0.13], [DECK, wave(1) + 0.17, bend(1) + 0.13], 0.01)
    for (const k of [0.3, 0.62]) kit.rod(pier, '#7d858c', [k * DECK - 0.08, -1.2, bend(k)], [k * DECK, wave(k), bend(k)], 0.022)
    for (const [c, z] of [['#e2453a', 0.66], ['#f4efe2', 0.34], ['#2f7f9e', -0.44]] as const) { const g = kit.car(turnout, c, 0.27, 0.004, z); g.scale.setScalar(0.5); g.rotation.y = Math.PI / 2 }
    const lookers = ['#e9b23b', '#c8553d', '#4d8a55', '#8a5a9c', '#33638c', '#f4a6b8'].map((c, i) => { const d = doll(kit, deck, c, { hair: ['#c9a25a', '#22201f', '#6d4630'][i % 3], hat: i === 4 ? '#e2453a' : undefined }); return { d, arms: pair(kit, d, c) } }), hat = kit.live(deck); kit.disk(hat, '#f4e2b0', 0.05, 0.05); kit.disk(hat, '#f4e2b0', 0.09, 0.012)
    act('bergsbotn', turnout, {
      seconds: 11,
      idle(t) { deck.rotation.z = 0.012 * Math.sin(t * 1.3); lookers.forEach(({ d }) => (d.visible = false)); hat.visible = false },
      cues: [[0.3, () => sound.glide(170, 90, { dur: 1, type: 'sawtooth', vol: 0.05 })], ...[1.2, 1.4, 1.6].map((s, i): Cue => [s, () => sound.note(43 + i * 2, { voice: 'wood', vol: 0.16, dur: 0.1 })]), ...Array.from({ length: 9 }, (_, i): Cue => [2 + i * 0.25, () => sound.note(60 + (i % 3) * 4, { voice: 'wood', vol: 0.08, dur: 0.08 })]), [4.6, () => sound.tune('60:2 67:2 72:3', { bpm: 150, voice: 'organ', vol: 0.09 })], [5.8, () => sound.hiss({ from: 300, to: 1400, dur: 2.2, vol: 0.18 })], [6.2, () => sound.glide(420, 260, { dur: 0.8, vol: 0.06 })], [7, () => sound.glide(260, 430, { dur: 0.8, vol: 0.06 })], ...[8.4, 8.7, 8.9, 9.2].map((s, i): Cue => [s, () => flash(deck.localToWorld(V(DECK * (0.9 - i * 0.1), wave(0.9) + 0.35, bend(0.9))))])],
      play(t) {
        // Everybody was only going to stop for a minute. Then the wind joins in.
        const gust = hold(t, 5.8, 6.4, 7.6, 8.4); deck.rotation.set(0.05 * gust * Math.sin(t * 6), 0.03 * gust * Math.sin(t * 5), 0.012 * Math.sin(t * 1.3) + 0.075 * gust * Math.sin(t * 7))
        lookers.forEach(({ d, arms }, i) => { const s = 1.4 + i * 0.22, k = ramp(t, s + 0.2, s + 2.6) * (0.96 - i * 0.135) * (1 - ramp(t, 9.4, 10.6)), dx = i % 2 ? 0.05 : -0.05; show(d, hold(t, s, s + 0.3, 10.2, 10.7), 0.34); d.position.set(k * DECK - 0.12 * (1 - ramp(k, 0, 0.1)), wave(k) + 0.03 * ramp(k, 0, 0.1) + 0.005 + 0.03 * Math.abs(Math.sin(t * 9 + i)) * (t < s + 2.6 ? 1 : 0), bend(k) + dx); d.rotation.set(0, t < 9.4 ? Math.PI / 2 : -Math.PI / 2, -0.35 * gust * Math.sin(t * 6.5 + i), 'YXZ'); arms.forEach((m, a) => (m.rotation.x = -2.6 * hold(t, 4.4 + i * 0.1, 4.8 + i * 0.1, 5.5, 5.9) - 1.4 * gust - 1.5 * hold(t, 8.2, 8.5, 9.2, 9.5) * a)) })
        const off = part(t, 6.2, 8.6); show(hat, hold(t, 6.1, 6.2, 8.2, 8.7)); hat.position.set(DECK + off * 1.3, wave(1) + 0.25 + Math.sin(off * 7) * 0.2 + off * 0.5, bend(1) - off * 0.8); hat.rotation.set(t * 5, t * 3, 0)
      },
      focus: 0.12, look: [0.5, 0.3, 0], walk: [[0, 24, 40], [5, 12, 36], [11, -6, 38]], photo: 4.9,
    })

    // ---------- Husøy: houses on a leash ----------
    const isle = site('husoy', 0.68), pegs: { h: T.Group; x: number; z: number; w: T.Object3D[]; i: number }[] = []
    // Three streets of houses. Every other one is on a leash.
    for (const [i, [x, z, tied]] of ([[-0.62, -0.74], [0.62, -0.74], [-0.94, -0.28], [-0.47, -0.28, 1], [0, -0.28], [0.47, -0.28, 1], [0.94, -0.28], [-1.02, 0.2], [-0.56, 0.2, 1], [-0.1, 0.2], [0.36, 0.2, 1], [-0.2, 0.68, 1]] as [number, number, number?][]).entries()) {
      const c = paint[(i * 3 + 1) % 7], turn = 0.16 * (dice(i, 1) - 0.5); if (!tied) { hut(kit, isle, c, x, z, 0.01, turn); continue }
      const h = kit.live(isle, x, 0, z), home = hut(kit, h, c, 0, 0, 0.01, turn); home.remove(home.children.at(-1)!); pegs.push({ h, x, z, i, w: [-1, 1].map((s) => { const w = kit.live(isle, x + s * 0.2, 0.01, z + 0.22); kit.rod(w, '#3f444c', [0, 0, 0], [0, 1, 0], 0.009); return w }) })
    }
    kit.box(isle, '#eef0ee', 0.56, 0.21, 0.34, 0.86, 0, 0.5); kit.box(isle, '#3f7fa8', 0.57, 0.05, 0.35, 0.86, 0.19, 0.5); kit.box(isle, '#8a7a68', 0.7, 0.3, 0.2, 1.0, -0.26, 0.78)
    // The chapel, with its tower at the front.
    const chapel = kit.house(isle, '#ffffff', -0.72, 0.66, { w: 0.62, d: 1.0, h: 0.7, y: 0.01, roof: '#4f5966', chimney: false, door: false }); chapel.scale.setScalar(0.36); kit.box(chapel, '#ffffff', 0.3, 1.25, 0.3, 0, 0, 0.62); kit.cone(chapel, '#4f5966', 0.24, 0.7, 0, 1.25, 0.62, 4).rotation.y = Math.PI / 4; kit.box(chapel, '#7a3f35', 0.16, 0.36, 0.02, 0, 0, 0.775)
    for (let i = 0; i < 12; i++) kit.ball(isle, i % 2 ? '#7d8288' : '#8f949a', 0.1, 1.52 + 0.12 * Math.sin(i * 0.4), -0.06, 0.35 + i * 0.12, 0.09)
    const tramp = kit.live(isle), bin = kit.live(isle), hanger = doll(kit, isle, '#e9b23b', { hat: '#e9b23b', trousers: '#e9b23b' }), grip = pair(kit, hanger, '#e9b23b'), pole = kit.group(isle, -0.34, 0, 1.06), rain = Array.from({ length: 26 }, () => { const r = kit.live(isle); kit.rod(r, '#cfe4ee', [0, 0, 0], [-0.32, -0.06, 0.03], 0.007); return r }), knit = doll(kit, isle, '#c8553d', { hair: '#d8d4cc', skirt: '#4a5566' })
    kit.disk(tramp, '#2b3348', 0.2, 0.02, 0, 0.11, 0); kit.ring(tramp, '#3f8fc0', 0.2, 0.025, 0, 0.12, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) kit.rod(tramp, '#8f979e', [Math.cos(i * 1.05) * 0.2, 0, Math.sin(i * 1.05) * 0.2], [Math.cos(i * 1.05) * 0.2, 0.12, Math.sin(i * 1.05) * 0.2], 0.01); kit.box(bin, '#4d8a55', 0.12, 0.18, 0.12); kit.box(bin, '#3a6b42', 0.14, 0.03, 0.14, 0, 0.18, 0); kit.rod(pole, '#f4f1ea', [0, 0, 0], [0, 0.85, 0], 0.014); kit.ball(pole, '#e9b23b', 0.025, 0, 0.87, 0); knit.scale.setScalar(0.42); knit.position.set(-0.66, 0, 1.08)
    act('husoy', isle, {
      seconds: 11,
      cues: [[0.2, () => sound.hiss({ from: 250, to: 500, dur: 1.4, vol: 0.12 })], [1.5, () => sound.hiss({ from: 350, to: 1500, dur: 5.6, vol: 0.26 })], ...pegs.map((_, i): Cue => [2.2 + i * 0.42, () => sound.glide(110 + i * 26, 170 + i * 34, { dur: 0.4, type: 'triangle', vol: 0.11 })]), [3.4, () => sound.glide(300, 900, { dur: 1.3, vol: 0.06 })], [4.3, () => sound.note(50, { voice: 'brass', vol: 0.06, dur: 0.6 })], ...pegs.map((_, i): Cue => [7.1 + i * 0.17, () => { sound.note(36 + i * 3, { voice: 'wood', vol: 0.24, dur: 0.18 }) }]), [8.6, () => sound.tune('67:.5 64:.5 60:1.5', { bpm: 170, voice: 'wood', vol: 0.13 })]],
      play(t) {
        // The wind takes hold. The houses would like to go. The wires say no.
        const blow = hold(t, 1.4, 2.6, 6.2, 7.2)
        pegs.forEach(({ h, x, z, w, i }, n) => { const up = 0.52 * hold(t, 2 + n * 0.42, 2.7 + n * 0.42, 6.7 + n * 0.17, 7.1 + n * 0.17) * (1 + 0.12 * Math.sin(t * 6 + n)), dx = -0.55 * up; h.position.set(x + dx, up, z + 0.04 * Math.sin(t * 5 + i) * up); h.rotation.set(0.12 * up * Math.sin(t * 7 + n), 0, 0.5 * up + 0.12 * up * Math.sin(t * 5 + n) + 0.08 * boing(t, 7.1 + n * 0.17)); w.forEach((o, s) => { const ex = x + dx + (s ? 1 : -1) * 0.13, ey = 0.2 + up, ez = z + 0.16, q = o.position, v = V(ex - q.x, ey - q.y, ez - q.z), l = v.length(); o.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); o.scale.set(1, l, 1) }) })
        const fly = part(t, 3.3, 5.2); show(tramp, t < 3.3 ? 1 : fly < 1 ? 1 : ramp(t, 9.6, 10.2)); const off = fly > 0 && fly < 1; tramp.position.set(off ? 0.34 - 3.4 * fly : 0.34, off ? 1.5 * Math.sin(Math.min(1.5, fly * 5)) * (1 - 0.3 * fly) : 0.04 * blow * Math.abs(Math.sin(t * 13)), 1.06 + (off ? 0.3 * fly : 0)); tramp.rotation.set(0, 0, fly > 0 && fly < 1 ? 11 * fly : 0)
        const roll = part(t, 4.4, 6.2); bin.position.set(roll > 0 && roll < 1 ? 0.02 - 1.9 * roll : 0.02, roll > 0 && roll < 1 ? 0.09 : 0, 1.26); bin.rotation.z = roll > 0 && roll < 1 ? 12 * roll : 0; show(bin, roll < 1 ? 1 : ramp(t, 9.6, 10.2))
        hanger.scale.setScalar(0.45); hanger.position.set(-0.39 - 0.12 * blow, lerp(0, 0.5, blow), 1.06); hanger.rotation.set(0, 0.2, 1.45 * blow + 0.08 * blow * Math.sin(t * 11)); grip.forEach((m) => (m.rotation.x = -2.9 * ramp(t, 1, 1.5) * (1 - ramp(t, 7.4, 7.9)))); knit.rotation.y = 0.2 + 0.1 * Math.sin(t * 2)
        rain.forEach((r, i) => { const k = (t * (1.1 + 0.4 * dice(i, 2)) + dice(i, 3)) % 1; r.position.set(1.8 - 3.6 * k, 0.15 + 1.3 * dice(i, 4) - 0.2 * k, -1 + 2.3 * dice(i, 5)); r.visible = blow > 0.05; r.scale.setScalar(Math.max(0.01, blow)) })
      },
      focus: 0.1, look: [0, 0.4, 0.2], photo: 4.6,
    })

    // ---------- Hamn: eight lamps ----------
    const hamn = site('hamn', 0.68); for (const [x, z, t, s, c] of [[-0.8, -0.42, 0.25, 1.25, '#b8432f'], [-0.26, -0.55, 0, 1.45, '#a93a2a'], [0.95, -0.3, -0.35, 1.25, '#b8432f'], [-0.98, 0.16, 1.2, 1.05, '#c04a34']] as const) hut(kit, hamn, c, x, z, 0.01, t, s)
    kit.area(hamn, '#b8946a', [[-0.75, 0.62], [0.75, 0.62], [0.75, 1.42], [-0.75, 1.42]], { y: 0, h: 0.05, soft: false }); for (let i = 0; i < 6; i++) for (const z of [1.1, 1.38]) kit.rod(hamn, '#7a5f45', [-0.7 + i * 0.28, -0.3, z], [-0.7 + i * 0.28, 0.03, z], 0.025)
    const mill = kit.group(hamn, 0.26, 0, -0.5), wheel = kit.live(mill, 0.24, 0.17, 0.1); kit.box(mill, '#8a5a3a', 0.32, 0.3, 0.3); const cap = kit.cut(mill, '#5a4a4a', [[-0.22, 0], [0.22, 0], [0, 0.16]], 0.38, 0, 0.3, 0); cap.name = 'cap'; kit.ring(wheel, '#6b4a35', 0.17, 0.018).rotation.y = Math.PI / 2; for (let i = 0; i < 8; i++) { const b = kit.box(wheel, '#8a6a4c', 0.09, 0.02, 0.09, 0, Math.sin(i * 0.785) * 0.16, Math.cos(i * 0.785) * 0.16); b.rotation.x = -i * 0.785 }
    // The stream comes down the hill, over the wheel and out beside the quay.
    { const m = trail(kit, root, kit.water('#7fc4dc', '#ffffff'), ([[0.72, -1.2], [0.6, -0.95], [0.52, -0.7], [0.5, -0.4], [0.58, 0], [0.8, 0.35], [1.05, 0.6], [1.3, 0.85]] as const).map(([x, z]): [number, number] => [SITES.hamn[0] + x * 0.68, SITES.hamn[1] + z * 0.68]), 0.075, (x, z) => (height(x, z) > 0 ? height(x, z) : -0.012), 0.018); m.userData.way = undefined }
    const lamps = Array.from({ length: 8 }, (_, i) => { const x = -0.84 + i * 0.175, z = 0.52 - 0.1 * Math.sin((i / 7) * Math.PI), g = kit.live(hamn, x, 0, z); kit.rod(g, '#4a4a52', [0, 0, 0], [0, 0.42, 0], 0.014); kit.ball(g, '#cfd6d8', 0.04, 0, 0.45, 0); const on = kit.live(g, 0, 0.45, 0); kit.ball(on, kit.lit('#ffe9a0'), 0.06); kit.halo(on, '#ffd070', 0.8, 0, 0, 0, { always: true, strength: 0.75 }); return on })
    const guest = rowboat(kit, hamn, '#4d6f8a', 0.7), rower = doll(kit, guest, '#6b5a42', { hat: '#3a3330' }), oars = pair(kit, rower, '#6b5a42'), moon = kit.live(hamn), blades = [-1, 1].map((s) => { const o = kit.live(guest, -0.02, 0.1, s * 0.1); kit.rod(o, '#c9a26a', [0, 0.05, -s * 0.06], [0, -0.09, s * 0.3], 0.01); kit.box(o, '#c9a26a', 0.05, 0.012, 0.12, 0, -0.11, s * 0.34).rotation.x = s * 0.35; return o }), smith = doll(kit, hamn, '#33404f', { hat: '#22242e', tall: true }); smith.scale.setScalar(0.5); smith.position.set(0.1, 0, -0.12); rower.scale.setScalar(0.62); rower.position.set(-0.05, -0.02, 0); kit.ball(moon, '#eef0e2', 0.23); for (const [x, y, r] of [[-0.08, 0.08, 0.05], [0.09, -0.02, 0.04], [-0.02, -0.12, 0.035]]) kit.ball(moon, '#cfd2c2', r, x, y, 0.2, r, 0.02); const eyes = kit.live(moon); for (const s of [-1, 1]) kit.ball(eyes, '#33404f', 0.022, s * 0.07, 0.03, 0.225)
    act('hamn', hamn, {
      seconds: 11,
      idle(t) { wheel.rotation.x = t * 0.8; lamps.forEach((l) => (l.visible = false)); moon.visible = false; guest.position.set(0.35, 0, 1.66); guest.rotation.set(0.04 * Math.sin(t * 1.4), Math.PI + 0.1, 0); rower.rotation.set(0, Math.PI, 0); rower.position.y = -0.02; blades.forEach((o, i) => o.rotation.set(0, i ? -1.35 : 1.35, 0)); oars.forEach((m) => (m.rotation.x = -0.6)) },
      cues: [[0.2, () => sound.hiss({ from: 700, to: 1100, dur: 2.4, vol: 0.09 })], [1.6, () => sound.glide(60, 160, { dur: 1.2, type: 'sawtooth', vol: 0.05 })], ...[60, 64, 67, 71, 72, 76, 79, 84].map((n, i): Cue => [2.6 + i * 0.3, () => sound.note(n, { voice: 'glass', dur: 0.9, vol: 0.11 })]), [5.4, () => sound.tune('72:.5 76:.5 79:2', { bpm: 170, voice: 'bell', vol: 0.09 })], [6.4, () => sound.glide(500, 640, { dur: 0.5, vol: 0.06 })], [8, () => sound.glide(520, 260, { dur: 0.8, vol: 0.07 })]],
      play(t) {
        // The stream turns the wheel, the wheel lights eight lamps, and the moon has something to think about.
        const spin = t * 0.8 + 9 * ramp(t, 0.4, 3) * Math.min(1, t / 3) + 2.4 * Math.max(0, t - 3) * 0.8 * (1 - ramp(t, 9.5, 11)); wheel.rotation.x = spin
        lamps.forEach((l, i) => show(l, pop(part(t, 2.6 + i * 0.3, 2.9 + i * 0.3)) * (1 - ramp(t, 9.8 + i * 0.07, 10.1 + i * 0.07)) * (1 + 0.06 * Math.sin(t * 13 + i))))
        const come = ramp(t, 0.1, 4.6); guest.position.set(lerp(2.1, 0.35, come), 0.015 * Math.sin(t * 3), lerp(2.12, 1.66, ramp(t, 3.5, 4.6))); guest.rotation.set(0.04 * Math.sin(t * 1.4) + 0.1 * hop(t, 5, 5.8), lerp(Math.PI - 0.3, Math.PI + 0.1, come), 0); rower.rotation.y = lerp(-Math.PI / 2, Math.PI, ramp(t, 4.7, 5.3)); rower.position.y = -0.02 + 0.1 * hold(t, 4.8, 5.3, 9.4, 10); oars.forEach((m) => (m.rotation.x = lerp(lerp(-1 + 0.35 * Math.sin(t * 5), -0.6, ramp(t, 4.3, 4.6)), -2.8, hold(t, 5, 5.4, 9.4, 10)))); blades.forEach((o, i) => { const row = 1 - ramp(t, 3.3, 3.8); o.rotation.set(0.2 * Math.cos(t * 5) * row * (i ? -1 : 1), lerp(i ? -1.35 : 1.35, 0.5 * Math.sin(t * 5) * (i ? 1 : -1), row * ramp(t, 0, 0.1)), 0) })
        const up = hold(t, 5.6, 6.6, 7.9, 9); show(moon, hold(t, 5.6, 5.8, 8.9, 9.1)); moon.position.set(-0.25, -0.1 + 1.2 * up, -1.2); moon.rotation.set(0.5 * hold(t, 6.7, 7, 8, 8.3), 0.35 * Math.sin(t * 2.4) * hold(t, 6.7, 7, 8, 8.3), 0)
      },
      focus: 0.12, look: [0, 0.95, 0.15], photo: 7.2,
    })

    // ---------- Ånderdalen: old pines and an old taxi ----------
    const vale = site('pines', 0.86); for (const [x, z, h] of [[-1.25, -0.5, 0.75], [-0.95, -0.95, 0.9], [-0.55, -1.15, 0.7], [-0.15, -1, 0.95], [0.3, -1.2, 0.8], [0.75, -0.95, 0.9], [1.15, -0.55, 0.75], [1.35, 0.05, 0.6], [-1.4, 0.15, 0.65], [-1.3, 0.7, 0.5], [-0.75, -0.6, 0.6], [1.1, -1, 0.55], [-1.66, 0.12, 0.7], [-1.22, 0.24, 0.62]]) pine(kit, vale, x, z, h)
    kit.area(vale, kit.water('#4a7f94', '#a6d4dc'), [[-1.05, 0.35], [-0.6, 0.2], [-0.3, 0.5], [-0.5, 0.9], [-1, 0.85]], { y: 0, h: 0.03 }); for (let i = 0; i < 12; i++) { const x = -1.1 + dice(i, 1) * 0.95, z = 1.0 + 0.16 * dice(i, 2); kit.rod(vale, '#7d9a4c', [x, 0, z], [x, 0.08, z], 0.005); kit.ball(vale, '#f7f7f2', 0.022, x, 0.09, z) } const turf = kit.group(vale, 0.42, 0, -0.42); kit.ball(turf, '#7d9a4c', 0.42, 0, 0.04, 0, 0.4, 0.38); kit.box(turf, '#6b4a35', 0.2, 0.28, 0.2, 0, 0, 0.32); kit.box(turf, '#3f2d24', 0.13, 0.22, 0.02, 0, 0, 0.425); kit.rod(turf, '#8f949c', [0.1, 0.38, -0.05], [0.1, 0.56, -0.05], 0.025); for (let i = 0; i < 5; i++) kit.ball(turf, '#f2d95a', 0.02, 0.25 * Math.cos(i * 2), 0.38, 0.2 * Math.sin(i * 2))
    kit.path(vale, '#a08a68', [[1.55, 0.62], [0.9, 0.36], [0.2, 0.28], [-0.2, 0.05], [-0.9, -0.1], [-1.6, -0.2]], 0.2, { y: 0.02 }); const taxi = kit.live(vale), body = kit.live(taxi); kit.box(body, '#22242e', 0.62, 0.13, 0.27, 0, 0.09, 0); kit.box(body, '#22242e', 0.3, 0.17, 0.25, -0.1, 0.2, 0); kit.box(body, '#9fc4d4', 0.31, 0.08, 0.2, -0.1, 0.26, 0); for (const s of [-1, 1]) { kit.ball(body, '#f7efc8', 0.04, 0.31, 0.17, s * 0.1); kit.box(body, '#3a3d4a', 0.5, 0.02, 0.05, 0.02, 0.1, s * 0.15) } kit.sign(body, 'TAXI', 0.09, -0.1, 0.42, 0, { bg: '#ffd45a', ink: '#22242e' }); for (const x of [-0.2, 0.2]) for (const z of [-0.13, 0.13]) { const w = kit.disk(taxi, '#1a1a20', 0.075, 0.04, x, 0.075, z - 0.02); w.rotation.x = Math.PI / 2 }
    const elk = beast(kit, vale, '#5a4232', { leg: 0.5, thick: 0.19, neck: 0.26, legs: '#b8a68c' }); antlers(kit, elk.head); const nikolai = doll(kit, vale, '#33404f', { hat: '#22242e' }), hail = limb(kit, nikolai, '#33404f', 1), rider = kit.live(taxi, -0.12, 0.34, 0), mug = kit.live(rider); kit.ball(mug, '#5a4232', 0.13, 0.05, 0.08, 0, 0.075, 0.07); antlers(kit, kit.live(mug, -0.12, -0.16, 0)); kit.rod(rider, '#5a4232', [-0.08, -0.1, 0], [0, 0.07, 0], 0.07)
    act('pines', vale, {
      seconds: 11,
      idle(t) { taxi.position.set(0.86, 0.02, 0.35); taxi.rotation.y = Math.PI + 0.1; body.position.y = 0; show(nikolai, 1, 0.56); nikolai.position.set(0.45, 0, 0.12); nikolai.rotation.y = 0.3; hail.rotation.x = 0; rider.visible = false; elk.g.visible = true; elk.g.scale.setScalar(0.72); elk.g.position.set(-0.72, 0, 0.06); elk.g.rotation.y = -1.9; elk.head.rotation.z = -1.05 + 0.1 * Math.sin(t * 2); elk.walk(0, 0) },
      cues: [...[0.8, 1.5, 2.2].map((s): Cue => [s, () => sound.note(38, { voice: 'wood', vol: 0.2, dur: 0.14 })]), [2.6, () => sound.tune('46:.5 43:1', { bpm: 150, voice: 'brass', vol: 0.1 })], [3.4, () => sound.tune('67:.4 67:.4', { bpm: 170, voice: 'brass', vol: 0.09 })], [4.9, () => sound.hiss({ from: 900, to: 300, dur: 0.25, vol: 0.12 })], [5.5, () => sound.note(36, { voice: 'wood', vol: 0.25, dur: 0.2 })], ...Array.from({ length: 14 }, (_, i): Cue => [6 + i * 0.25, () => sound.note(i % 2 ? 41 : 36, { voice: 'wood', vol: 0.11, dur: 0.1 })]), [6.1, () => sound.tune('60:.5 64:.5 67:1 69:.5 67:.5 64:1 65:.5 62:.5 60:2', { bpm: 170, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // It is a long way between the trout lakes. Lucky for the elk that there is a taxi.
        const walk = ramp(t, 0.3, 3), inn = ramp(t, 4.4, 5.2), away = part(t, 5.9, 9.2), back = ramp(t, 9.8, 10.6), p = (k: number) => V(lerp(0.86, -1.75, k), 0.02, 0.35 - 0.62 * ramp(k, 0.2, 0.7)), q = p(smooth(away)), n = p(Math.min(1, smooth(away) + 0.02)), gone = t > 9.2
        taxi.position.copy(gone ? V(0.86, 0.02, 0.35) : q); taxi.rotation.y = away > 0 && away < 0.98 ? Math.atan2(-(n.z - q.z), n.x - q.x) : Math.PI + 0.1; taxi.scale.setScalar(Math.max(0.01, gone ? back : 1 - ramp(t, 8.8, 9.2))); body.position.y = -0.03 * hold(t, 5.1, 5.4, 9.2, 9.3) + 0.012 * Math.sin(t * 24) * (away > 0 && away < 1 ? 1 : 0); body.rotation.x = 0.05 * boing(t, 5.4)
        elk.g.position.set(lerp(-0.72, 0.1, walk) + 0.72 * inn, 0.4 * hop(t, 4.4, 5.2), lerp(lerp(0.06, 0.62, ramp(t, 1.4, 3)), 0.38, inn)); elk.g.rotation.y = lerp(-1.9, 0.35, ramp(t, 0.1, 1)) - 0.1 * walk; elk.walk(t * 8, walk > 0 && walk < 1 ? 0.45 : 0); elk.head.rotation.z = -1.05 * (1 - ramp(t, 0, 0.7)) + 0.25 * hop(t, 2.5, 3.2); show(elk.g, (1 - ramp(t, 4.95, 5.2)) * (t < 9 ? 1 : 0) + ramp(t, 10, 10.6), 0.72); if (t > 9) { elk.g.position.set(-0.72, 0, 0.06); elk.g.rotation.y = -1.9; elk.head.rotation.z = -1.05 }
        show(nikolai, (1 - ramp(t, 5, 5.4)) + ramp(t, 10, 10.6), 0.56); nikolai.position.set(0.45 + 0.2 * hold(t, 3.2, 4, 9.5, 9.6), 0, 0.12); nikolai.rotation.y = 0.3; hail.rotation.x = -2.6 * hold(t, 3, 3.4, 4.6, 5); show(rider, pop(part(t, 5.1, 5.6)) * (t < 9.3 ? 1 : 0)); mug.rotation.y = 0.6 * Math.sin(t * 1.7) * ramp(t, 6, 6.5)
      },
      focus: 0.12, look: [0, 0.4, 0], walk: [[0, 0, 44, 0.9]], photo: 6.6,
    })

    // ---------- the empty chair ----------
    const yard = site('troll', 0.66), chair = kit.group(yard, -0.1, 0, -0.25); kit.box(chair, '#8d8a86', 1.6, 0.24, 0.62, 0, 0, 0); kit.box(chair, '#7d7a77', 1.6, 0.85, 0.16, 0, 0.2, -0.36); for (const s of [-1, 1]) kit.box(chair, '#9a9792', 0.14, 0.4, 0.62, s * 0.84, 0, 0); for (let i = 0; i < 9; i++) kit.ball(chair, '#7d9a4c', 0.09, -0.72 + i * 0.18, 1.05, -0.36, 0.04); for (const s of [-1, 1]) kit.rod(yard, '#6b4a35', [0.95 + s * 0.13, 0, 0.5], [0.95 + s * 0.13, 0.3, 0.5], 0.014); kit.box(yard, '#8a5a3a', 0.42, 0.14, 0.02, 0.95, 0.21, 0.52); kit.sign(yard, 'LEDIG', 0.12, 0.95, 0.28, 0.532, { bg: '#8a5a3a', ink: '#fff2d8' })
    const stage = kit.live(yard), him = troll(kit, stage), her = troll(kit, stage, { wife: true, skin: '#c49a78', hair: '#c98a3a' }), crane = kit.live(stage, 1.12, 0, -0.5), cable = kit.live(stage), priest = doll(kit, stage, '#22242e', { trousers: '#22242e', hair: '#8f8f8f' }), bless = limb(kit, priest, '#22242e', 1), brood = Array.from({ length: 6 }, (_, i) => troll(kit, stage, { skin: ['#c49a78', '#b98d68'][i % 2], hair: ['#7a5a3a', '#c98a3a', '#a8483c'][i % 3] })); kit.ring(priest, '#ffffff', 0.09, 0.03, 0, 0.35, 0).rotation.x = Math.PI / 2
    kit.box(crane, '#e9b23b', 0.34, 0.2, 0.3); kit.rod(crane, '#e9b23b', [0, 0.15, 0], [-0.4, 2.45, 0.22], 0.045); kit.rod(crane, '#e9b23b', [-0.4, 2.45, 0.22], [-0.8, 2.42, 0.36], 0.03); kit.rod(cable, '#33363c', [0, 0, 0], [0, 1, 0], 0.012)
    secret('troll', yard, {
      seconds: 12,
      cues: [[0.3, () => { sound.glide(50, 95, { dur: 0.9, type: 'sawtooth', vol: 0.09 }); sparks.burst(yard.localToWorld(V(-0.1, 0.5, 0)), { n: 26, colors: ['#ffe9b0', '#b98d68', '#7d9a4c'], up: 1.2, size: 0.05 }) }], [1.2, () => sound.tune('41:1 45:1', { bpm: 130, voice: 'brass', vol: 0.1 })], [2, () => sound.glide(320, 180, { dur: 2, type: 'triangle', vol: 0.05 })], [4.1, () => sound.note(33, { voice: 'wood', vol: 0.32, dur: 0.35 })], [4.8, () => sound.tune('60:1 60:.7 60:.3 60:2 60:1 67:.7 65:.3 64:2', { bpm: 190, voice: 'organ', vol: 0.11 })], ...[7.4, 7.65, 7.9, 8.15, 8.4, 8.65].map((s, i): Cue => [s, () => { sound.glide(300 + i * 60, 520 + i * 70, { dur: 0.16, vol: 0.1 }) }]), [9.2, () => sound.tune('41:.5 53:.5 57:.5 60:.5 65:2', { bpm: 180, voice: 'brass', vol: 0.1 })], [10.9, () => sound.glide(200, 90, { dur: 0.6, vol: 0.06 })]],
      play(t) {
        // The best years: a husband, a wife by crane, and six at once. Then the chair is empty again.
        const off = 1 - ramp(t, 10.8, 11.4), low = ramp(t, 2, 4.1), yes = hold(t, 5.6, 6, 7, 7.4); stage.visible = t > 0
        show(him.g, pop(part(t, 0.2, 0.9)) * off, 0.95); him.g.position.set(-0.48, 0.12, -0.16); him.g.rotation.z = 0.03 * Math.sin(t * 3); him.head.rotation.set(-0.5 * hold(t, 1.9, 2.3, 3.2, 4.1), 0.75 * ramp(t, 3.8, 4.4) - 0.75 * ramp(t, 8.8, 9.2), 0); him.arms[1].rotation.x = -0.5 * yes; him.arms[0].rotation.x = -2.2 * hold(t, 9.2, 9.5, 10.4, 10.8) - 0.3 * Math.sin(t * 9) * hold(t, 9.2, 9.5, 10.4, 10.8)
        show(her.g, hold(t, 1.7, 1.9, 10.8, 11.4), 0.86); her.g.position.set(0.32, lerp(1.35, 0.12, low) + 0.05 * Math.abs(boing(t, 4.1)), -0.14); her.g.rotation.set(0, 0.3 * Math.sin(t * 2.2) * (1 - low), 0.1 * Math.sin(t * 2.7) * (1 - low)); her.head.rotation.y = -0.75 * ramp(t, 4.2, 4.7) + 0.75 * ramp(t, 8.8, 9.2)
        show(crane, hold(t, 1.4, 1.8, 5, 5.5)); const top = V(0.32, 2.42, -0.14), y = her.g.position.y + 1.25; show(cable, hold(t, 1.7, 1.8, 4.2, 4.3)); cable.position.set(0.32, y, her.g.position.z); cable.scale.y = Math.max(0.05, top.y - y)
        show(priest, hold(t, 4.3, 4.7, 7.1, 7.5), 0.62); priest.position.set(-0.08, 0, 0.68); priest.rotation.y = Math.PI; bless.rotation.x = -2.5 * hold(t, 5, 5.4, 6.8, 7.2)
        brood.forEach(({ g, arms }, i) => { const s = 7.4 + i * 0.25; show(g, pop(part(t, s, s + 0.4)) * off, 0.3); g.position.set(-0.8 + i * 0.29, 0.12 * Math.abs(Math.sin(t * 7 + i)) * part(t, s + 0.3, s + 0.6) + 0.3 * hop(t, s, s + 0.4), 0.74 + 0.1 * (i % 2)); g.rotation.y = 0.3 * Math.sin(t * 3 + i); arms.forEach((m) => (m.rotation.x = -1.6 - 0.6 * Math.sin(t * 9 + i))) })
      },
      focus: 0.12, look: [0, 1.25, 0.1], photo: 9.8,
    })

    // ---------- the golden toilet ----------
    const beach = site('toilet', 0.7); kit.area(beach, '#f1e8d2', [[-0.85, 0.1], [-0.2, 0.3], [0.6, 0.25], [0.95, 0.5], [0.7, 0.98], [-0.3, 1.02], [-0.85, 0.7]], { y: 0, h: 0.03 }); kit.area(beach, '#a8a294', [[-0.8, -0.75], [0.75, -0.75], [0.75, 0.12], [-0.8, 0.08]], { y: 0, h: 0.02, soft: false })
    const GOLD = new T.MeshStandardMaterial({ color: '#f0b832', metalness: 0.45, roughness: 0.28, emissive: '#7a4a00', emissiveIntensity: 0.35 }), loo = kit.group(beach, -0.22, 0, -0.3); const prism = kit.cut(loo, GOLD, [[-0.46, 0], [0.42, 0], [0.12, 0.78]], 0.5); prism.name = 'gold'; for (let i = 1; i < 6; i++) kit.rod(loo, '#c98f1e', [-0.46 + i * 0.1, i * 0.128, 0.255], [0.42 - i * 0.05, i * 0.128, 0.255], 0.005); kit.box(loo, '#5a3d10', 0.2, 0.36, 0.02, 0, 0, 0.25)
    const inside = kit.live(loo, 0, 0, 0.262); kit.box(inside, kit.lit('#fff2b0'), 0.18, 0.34, 0.01); kit.halo(inside, '#ffd45a', 1.3, 0, 0.2, 0.1, { always: true, strength: 0.7 }); const door = kit.live(loo, -0.1, 0, 0.27); kit.box(door, '#d89a22', 0.2, 0.36, 0.015, 0.1, 0, 0); kit.ball(door, '#7a4a00', 0.012, 0.17, 0.17, 0.015); const rays = kit.live(loo, 0, 0.35, -0.3); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, r = kit.box(rays, kit.lit('#ffe28a'), 0.05, 0.45, 0.01, Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0); r.rotation.z = a - Math.PI / 2; r.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0) }
    const queue = ['#e2453a', '#33638c', '#4d8a55', '#e9b23b', '#8a5a9c', '#f4a6b8', '#c8553d'].map((c, i) => { const d = doll(kit, beach, c, { hair: ['#c9a25a', '#22201f', '#6d4630', '#d8d4cc'][i % 4], hat: i === 3 ? '#f4e2b0' : undefined }); return { d, arms: pair(kit, d, c) } })
    secret('toilet', beach, {
      seconds: 11,
      idle(t) { inside.visible = rays.visible = false; door.rotation.y = 0; queue.forEach(({ d, arms }, i) => { show(d, 1, 0.5); d.position.set(0.16 + i * 0.13, 0.02 + 0.02 * Math.abs(Math.sin(t * 5 + i * 2)) * (i === 1 || i === 4 ? 1 : 0), 0.16 + 0.05 * Math.sin(i * 1.3)); d.rotation.set(0, -1.3, i === 1 || i === 4 ? 0.07 * Math.sin(t * 5) : 0); arms.forEach((m) => (m.rotation.x = 0)) }) },
      cues: [...Array.from({ length: 6 }, (_, i): Cue => [0.3 + i * 0.3, () => sound.note(i % 2 ? 60 : 64, { voice: 'wood', vol: 0.1, dur: 0.08 })]), [2.2, () => { sound.tune('60:4', { bpm: 90, voice: 'organ', vol: 0.09 }); sound.tune('67:4', { bpm: 90, voice: 'organ', vol: 0.08 }); sound.tune('76:4', { bpm: 90, voice: 'organ', vol: 0.08 }) }], [4.4, () => sound.hiss({ from: 2200, to: 260, dur: 1.4, vol: 0.2 })], [5.9, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 190, voice: 'brass', vol: 0.1 })], ...[6.3, 6.6, 6.8, 7.1, 7.5].map((s, i): Cue => [s, () => flash(beach.localToWorld(V(0.3 + i * 0.13, 0.35, 0.3)))]), [8.6, () => sound.tune('64:.4 60:.4', { bpm: 200, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // The door opens. Light falls out. Somebody has been waiting since Finnsnes.
        const open = hold(t, 2, 2.6, 3.7, 4.1) + hold(t, 5.6, 5.9, 8, 8.4), glory = hold(t, 5.7, 6.3, 8, 8.6); door.rotation.y = -1.9 * open; show(inside, open > 0.05 ? 1 : 0); show(rays, glory); rays.rotation.z = 0.12 * Math.sin(t * 2)
        queue.forEach(({ d, arms }, i) => {
          const base = V(0.16 + i * 0.13, 0.02, 0.16 + 0.05 * Math.sin(i * 1.3)), fidget = (i === 1 || i === 4 ? 1 : 0.2) * (1 - glory); let x = base.x, z = base.z, on = 1, yaw = -1.3
          if (i === 0) { const go = ramp(t, 2.6, 3.7), out = ramp(t, 5.8, 6.4), home = ramp(t, 8.8, 10.4); x = lerp(lerp(lerp(base.x, -0.22, go), -0.22, out), base.x, home); z = lerp(lerp(lerp(base.z, -0.16, go), 0.14, out), base.z, home) ; on = 1 - hold(t, 3.6, 3.8, 5.7, 5.8); yaw = lerp(lerp(-1.3, Math.PI, hold(t, 2.4, 2.7, 4, 4.2)), 0, hold(t, 5, 5.2, 8.4, 8.8)) } else yaw = lerp(-1.3, -1.7, glory)
          show(d, on, 0.5); d.position.set(x, 0.02 + (0.05 * Math.abs(Math.sin(t * 9 + i * 2)) * fidget * (t > 0.2 && t < 10.6 ? 1 : 0)) + (i ? 0.05 * Math.abs(Math.sin(t * 8 + i)) * glory : 0), z); d.rotation.set(0, yaw, 0.09 * Math.sin(t * 9 + i) * fidget * (t < 10.6 ? 1 : 0)); arms.forEach((m, s) => (m.rotation.x = i ? -1.7 * glory * (s ? 1 : 0.8) : -2.8 * glory))
        })
      },
      focus: 0.11, look: [0.1, 0.5, 0.1], walk: [[0, 24, 42]], photo: 7,
    })

    // ---------- the fish with no name ----------
    const spot = kit.live(root, 5.4, 0, 11.2), smack = kit.boat(spot, 0, 0, { len: 1.25, color: '#3f7f6a', cabin: '' }); smack.rotation.y = 0.15; kit.box(smack, '#f4f1ea', 0.26, 0.26, 0.24, -0.42, 0.12, 0); kit.box(smack, kit.window, 0.27, 0.09, 0.25, -0.42, 0.25, 0)
    const men = [['#e9b23b', '#e9b23b', 0.02], ['#33638c', '#c8372d', 0.34]].map(([c, h, x]) => { const d = doll(kit, smack, c as string, { hat: h as string, hair: '#8f8f8f' }); d.position.set(x as number, 0.13, 0.02); d.scale.setScalar(0.72); return { d, arms: pair(kit, d, c as string) } }), line = kit.live(smack); kit.rod(line, '#8a6a4c', [0.5, 0.15, 0.07], [0.78, 0.6, 0.3], 0.01); kit.disk(line, '#33394a', 0.022, 0.1, 0.51, 0.13, 0.075); kit.rod(line, '#e9ecec', [0.78, 0.6, 0.3], [0.8, -0.05, 0.36], 0.004)
    const giant = halibut(kit, spot), word = kit.live(smack), dots = kit.live(smack); giant.g.scale.setScalar(1.7); for (const b of [word, dots]) { kit.ball(b, '#ffffff', 0.26, 0, 0, 0, 0.17, 0.03); const tail = kit.cone(b, '#ffffff', 0.05, 0.16, -0.05, -0.12, 0, 4); tail.rotation.x = Math.PI; tail.scale.z = 0.5 } const tiny = halibut(kit, word); tiny.g.scale.setScalar(0.36); tiny.g.position.z = 0.035; tiny.g.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) kit.ball(dots, '#33404f', 0.026, -0.09 + i * 0.09, 0, 0.03)
    secret('halibut', spot, {
      seconds: 11,
      idle(t) { smack.position.y = 0.015 * Math.sin(t * 1.6); smack.rotation.z = 0.02 * Math.sin(t * 1.3); word.visible = dots.visible = giant.g.visible = false; men.forEach(({ d, arms }) => { d.rotation.y = 0.5; arms.forEach((m) => (m.rotation.x = -0.7)) }) },
      cues: [[0.4, () => sound.note(48, { voice: 'wood', vol: 0.12, dur: 0.15 })], [1.8, () => { sound.glide(55, 80, { dur: 1.4, type: 'triangle', vol: 0.12 }); splash(spot.localToWorld(V(0.55, 0.05, 0.75)), 14) }], [3.4, () => sound.tune('67:.4 71:.4', { bpm: 190, voice: 'glass', vol: 0.1 })], [4.3, () => sound.note(40, { voice: 'wood', vol: 0.26, dur: 0.14 })], [4.6, () => sound.hiss({ from: 3000, to: 2400, dur: 0.7, vol: 0.1 })], [6.2, () => sound.glide(130, 180, { dur: 0.4, vol: 0.1 })], [7.2, () => sound.tune('60:.4 62:.4 64:.4', { bpm: 170, voice: 'glass', vol: 0.1 })], [8.1, () => { splash(spot.localToWorld(V(0.75, 0.05, 0.75)), 30); sound.glide(200, 70, { dur: 0.6, vol: 0.09 }) }], [9, () => sound.tune('55:.7 51:1.4', { bpm: 130, voice: 'wood', vol: 0.13 })]],
      play(t) {
        // It listens. He nearly says it, and a hand comes just in time. Then he thinks it, a little too loudly.
        const up = hold(t, 1.6, 2.7, 8, 8.6), hear = hold(t, 2.8, 3.2, 7.9, 8.1); show(giant.g, up > 0.01 ? 1 : 0, 1.7); giant.g.position.set(lerp(0.2, 0.62, up) + 1.2 * ramp(t, 8, 8.7), lerp(-0.4, 0.04, up) + 0.02 * Math.sin(t * 2), 0.8); giant.g.rotation.set(-0.35 * hear, 0.9 - 0.35 * hear - 1.1 * ramp(t, 7.8, 8.3), 0.3 * up * hear, 'YXZ'); giant.tail.rotation.y = (t > 7.8 ? 0.35 : 0.2) * Math.sin(t * (t > 7.8 ? 18 : 3))
        smack.position.y = 0.015 * Math.sin(t * 1.6) + 0.05 * Math.abs(boing(t, 8.1, 9, 2)); smack.rotation.z = 0.02 * Math.sin(t * 1.3) + 0.09 * boing(t, 8.1, 9, 2)
        const say = hold(t, 3.2, 3.5, 4.25, 4.4), think = hold(t, 6.9, 7.3, 8.1, 8.4); show(word, Math.max(say, think)); word.position.set(0.1, 1, 0.05); show(dots, hold(t, 5.2, 5.6, 6.4, 6.7) + hold(t, 9, 9.4, 10.3, 10.7)); dots.position.set(0.5, 1, 0.05)
        const gag = hold(t, 4.15, 4.35, 5.3, 5.7), sad = hold(t, 8.6, 9, 10.3, 10.8); men.forEach(({ d, arms }, i) => { d.rotation.y = lerp(0.5, i ? -1.4 : 1.4, hold(t, 3, 3.4, 5.6, 6) + sad * 0.7); d.position.x = (i ? 0.34 - 0.12 * gag : 0.02); arms[0].rotation.x = -0.7 + (i ? -0.9 * gag : 0) - 1.3 * sad * i; arms[1].rotation.x = -0.7 - (i ? 0.9 * gag : 0.9 * say) })
      },
      focus: 0.11, look: [0.35, 0.75, 0.4], photo: 4.9,
    })

    // ---------- the mountain full of pencils ----------
    const mine = site('mine', 0.68); const front = kit.group(mine, -0.1, 0, -0.42); for (let i = 0; i < 9; i++) kit.ball(front, i % 2 ? '#5f656e' : '#737a83', 0.3, Math.cos((i / 8) * Math.PI) * 0.52, 0.12 + Math.sin((i / 8) * Math.PI) * 0.48, -0.12 + 0.05 * dice(i, 2), 0.26, 0.24); kit.box(front, '#14151a', 0.62, 0.62, 0.1, 0, 0, -0.02); for (const s of [-1, 1]) kit.box(front, '#8a6a4c', 0.07, 0.62, 0.08, s * 0.33, 0, 0.04); kit.box(front, '#8a6a4c', 0.78, 0.08, 0.1, 0, 0.6, 0.04); for (const s of [-1, 1]) kit.rod(mine, '#8f979e', [-0.1 + s * 0.09, 0.02, -0.35], [-0.1 + s * 0.09, 0.02, 0.35], 0.012)
    const tub = kit.live(mine, -0.1, 0.02, 0.18); kit.box(tub, '#a8562e', 0.26, 0.15, 0.34, 0, 0.05, 0); for (let i = 0; i < 5; i++) kit.ball(tub, '#2b2d34', 0.07, -0.07 + (i % 3) * 0.07, 0.21, -0.1 + i * 0.05); const easel = kit.group(mine, 0.72, 0, 0.1), paper = kit.group(easel, 0, 0.12, 0); easel.rotation.y = -0.25; kit.box(paper, '#fbf8ee', 0.84, 0.66, 0.02); for (const s of [-1, 1]) kit.rod(easel, '#8a6a4c', [s * 0.3, 0, -0.03], [s * 0.22, 0.86, -0.03], 0.018); kit.rod(easel, '#8a6a4c', [0, 0, -0.3], [0, 0.8, -0.03], 0.016); kit.box(easel, '#8a6a4c', 0.7, 0.03, 0.07, 0, 0.09, 0.01)
    const art: [number, number][] = [...Array.from({ length: 26 }, (_, i): [number, number] => { const a = (i / 25) * TAU * 0.94 + 0.19; return [0.23 * Math.cos(a) + 0.04, 0.33 + 0.14 * Math.sin(a)] }), [-0.21, 0.28], [-0.26, 0.23], [-0.31, 0.2], [-0.29, 0.28], [-0.28, 0.33], [-0.29, 0.38], [-0.31, 0.46], [-0.26, 0.43], [-0.21, 0.38], [0.15, 0.38], [0.24, 0.3], [0.2, 0.27], [0.15, 0.26]], ink = art.map(([x, y]) => { const d = kit.live(paper, x, y, 0.014); kit.ball(d, '#33343c', 0.017, 0, 0, 0, 0.017, 0.006); return d })
    const pencil = kit.live(mine), miners = [['#e9782c', -0.55, 0.42], ['#e9782c', -0.72, 0.1]].map(([c, x, z]) => { const d = doll(kit, mine, c as string, { hat: '#f4f1ea', trousers: '#33404f' }); d.position.set(x as number, 0, z as number); d.scale.setScalar(0.55); return { d, arms: pair(kit, d, c as string) } }); { const a = kit.disk(pencil, '#e9b23b', 0.075, 1.0, 0, 0.2, 0, 0.075, 6); a.name = 'wood'; kit.disk(pencil, '#e8cfa0', 0.03, 0.14, 0, 0.06, 0, 0.075, 6); kit.cone(pencil, '#26272e', 0.03, 0.07, 0, 0, 0, 6).rotation.x = Math.PI; pencil.children[2].position.y = 0.07; kit.disk(pencil, '#c9ced2', 0.078, 0.08, 0, 1.2, 0); kit.disk(pencil, '#e58a8a', 0.072, 0.1, 0, 1.28, 0) }
    secret('graphite', mine, {
      seconds: 11,
      idle() { pencil.visible = false; ink.forEach((d) => (d.visible = false)); tub.position.z = 0.18; miners.forEach(({ d, arms }) => { d.rotation.y = 0.5; arms.forEach((m) => (m.rotation.x = 0)) }) },
      cues: [[0.2, () => sound.glide(45, 70, { dur: 1.6, type: 'sawtooth', vol: 0.08 })], [1.8, () => sound.note(76, { voice: 'glass', vol: 0.1 })], ...Array.from({ length: 14 }, (_, i): Cue => [3.1 + i * 0.3, () => sound.hiss({ from: 2600 + (i % 3) * 500, to: 1900 + (i % 2) * 600, dur: 0.24, vol: 0.075 })]), [7.5, () => sound.tune('67:.4 72:.4 76:.4 79:1', { bpm: 190, voice: 'wood', vol: 0.13 })], [8.6, () => sound.hiss({ from: 900, to: 400, dur: 0.5, vol: 0.12 })], [9.5, () => sound.glide(90, 45, { dur: 0.9, type: 'sawtooth', vol: 0.06 })]],
      play(t) {
        // What a mountain full of pencil lead would do, if it could.
        const n = part(t, 3.1, 7.2) * art.length, i = Math.min(art.length - 1, Math.floor(n)), j = Math.min(art.length - 1, i + 1), f = n - Math.floor(n), tip = V(lerp(art[i][0], art[j][0], f), lerp(art[i][1], art[j][1], f) + 0.12, 0.03).applyEuler(easel.rotation).add(easel.position), out = ramp(t, 0.6, 1.8), go = ramp(t, 1.9, 3.1), end = ramp(t, 7.4, 8), back = ramp(t, 9, 9.9)
        pencil.visible = t > 0.3 && t < 10; const den = V(-0.1, 0.42, lerp(-1.3, 0.05, out - back)), over = tip.clone().lerp(V(0.05, 0.12, 0.62), end); pencil.position.copy(den.lerp(over, go * (1 - ramp(t, 8.4, 9)))); pencil.position.y += 0.4 * hop(t, 8.2, 9.2); const q = go * (1 - ramp(t, 8.4, 9)); pencil.rotation.set(lerp(Math.PI / 2, 0.75, q) + 0.1 * Math.sin(t * 15) * hold(t, 3.1, 3.3, 7, 7.2), 0, lerp(0, -0.35, q)); pencil.scale.setScalar(Math.max(0.01, hold(t, 0.3, 0.5, 9.8, 10)))
        ink.forEach((d, k) => { d.visible = k < n && t > 3.1 && t < 10.4; d.scale.setScalar(Math.max(0.01, 1 - ramp(t, 10, 10.4))) }); tub.position.z = 0.18 + 0.25 * hold(t, 0.4, 1, 9.6, 10.4)
        miners.forEach(({ d, arms }, k) => { d.rotation.y = lerp(0.5, 1.35, hold(t, 1.9, 2.4, 9, 9.6)); arms.forEach((m) => (m.rotation.x = -2.3 * hold(t, 7.5, 7.8, 8.6, 9) * (1 + 0.15 * Math.sin(t * 16 + k)))); d.position.y = 0.05 * Math.abs(Math.sin(t * 8 + k)) * hold(t, 7.5, 7.8, 8.6, 9) })
      },
      focus: 0.1, look: [0.2, 0.4, 0], photo: 7.6,
    })

    // ---------- the Crow Castle ----------
    const reef = site('crows', 0.68); for (let i = 0; i < 9; i++) kit.ball(reef, i % 2 ? '#7d8288' : '#6d737b', 0.18, -0.7 + i * 0.17, -0.06, 0.55 + 0.1 * Math.sin(i * 2), 0.12, 0.2); const house = kit.group(reef, 0, 0.05, -0.05); castle(kit, house)
    const maestro = crow(kit, reef), fiddle = kit.live(maestro.g, 0.13, 0.2, 0.1), bow = kit.live(fiddle); kit.ball(fiddle, '#b8622e', 0.06, 0, 0, 0, 0.045, 0.02); kit.ball(fiddle, '#b8622e', 0.045, 0.07, 0.01, 0, 0.034, 0.018); kit.rod(fiddle, '#3a2a22', [0.08, 0.01, 0.01], [0.19, 0.04, 0.01], 0.01); kit.rod(bow, '#f4f1ea', [0, -0.12, 0.03], [0.02, 0.15, 0.03], 0.007); maestro.g.position.set(-0.3, 0.98, -0.08); maestro.g.rotation.y = -0.9
    const flock = Array.from({ length: 8 }, () => crow(kit, reef)), listeners = [['#c8553d', 0.5], ['#33638c', -1], ['#e9b23b', 0.3]].map(([c], i) => { const d = doll(kit, reef, c as string, { hair: ['#d8d4cc', '#7a4a2a', '#22201f'][i], skirt: i === 1 ? '#33638c' : undefined }); d.scale.setScalar(0.5); d.position.set(-0.55 + i * 0.17, 0.3, 0.42); d.rotation.y = Math.PI * 0.95; return { d, arms: pair(kit, d, c as string) } })
    /** On the ridge, beside the fiddler, or on the deck. */
    const rest = (i: number) => { const low = i === 1 ? 3 : i - 5; return low < 0 ? V(-0.62 + i * 0.29, 0.98, -0.08) : V(0.56 - low * 0.19, 0.3, 0.44) }
    secret('crows', reef, {
      seconds: 11,
      idle(t) { flock.forEach(({ g, wings }, i) => { g.visible = i > 1 && i < 6; g.scale.setScalar(0.72); g.position.copy(rest(i)); g.rotation.set(0, -1.2 + 0.7 * Math.sin(i * 3 + Math.floor(t * 0.5 + i * 0.3) * 1.7), 0); wings.forEach((w) => (w.rotation.x = 0)) }); bow.rotation.z = 0; maestro.g.rotation.z = 0; listeners.forEach(({ d, arms }) => { d.position.y = 0.3; arms.forEach((m) => (m.rotation.x = 0)) }) },
      cues: [[0.3, () => sound.glide(700, 420, { dur: 0.2, type: 'sawtooth', vol: 0.05 })], [0.65, () => sound.glide(680, 400, { dur: 0.22, type: 'sawtooth', vol: 0.05 })], [1.4, () => sound.tune('69:.5 71:.5 73:.5 69:.5 73:.5 76:1 73:.5 74:.5 73:.5 71:.5 73:.5 69:1 64:1 69:.5 71:.5 73:.5 69:.5 73:.5 76:1 78:.5 76:.5 73:.5 71:.5 71:.5 69:2', { bpm: 205, voice: 'brass', vol: 0.075 })], ...Array.from({ length: 13 }, (_, i): Cue => [1.4 + i * 0.585, () => sound.note(i % 2 ? 52 : 45, { voice: 'wood', vol: 0.16, dur: 0.12 })]), [9.3, () => { for (let i = 0; i < 3; i++) sound.glide(640 - i * 60, 400, { dur: 0.2, type: 'sawtooth', vol: 0.04, delay: i * 0.12 }) }]],
      play(t) {
        // Of course it is the crows.
        const on = hold(t, 1.2, 1.7, 9, 9.4), beat = Math.abs(Math.sin((t - 1.4) * 5.37)); bow.rotation.z = 0.7 * Math.sin(t * 13) * on; bow.position.y = 0.05 * Math.sin(t * 13) * on; maestro.g.rotation.z = 0.16 * Math.sin(t * 5.37) * on
        flock.forEach(({ g, wings }, i) => { const here = i > 1 && i < 6 ? 1 : hold(t, 0.2 + i * 0.06, 0.5 + i * 0.06, 10.3, 10.9), a = (i / 8) * TAU + (t - 2) * 1.15, fly = hold(t, 1.7 + i * 0.12, 2.7 + i * 0.12, 8.6 + i * 0.06, 9.7), p = rest(i), r = V(0.72 * Math.cos(a), 1.66 + 0.14 * Math.sin(a * 2 + i) + 0.09 * beat, 0.1 + 0.52 * Math.sin(a)); show(g, here, 0.72); g.position.copy(p).lerp(r, fly); g.position.y = lerp(p.y, r.y, 1 - (1 - fly) ** 4); g.rotation.set(0, lerp(-1.2, -a - Math.PI / 2, fly), 0.35 * fly * Math.sin(t * 5.37), 'YXZ'); wings.forEach((w, s) => (w.rotation.x = (s ? -1 : 1) * fly * (1.1 + 0.7 * Math.sin(t * 15 + i)))) })
        listeners.forEach(({ d, arms }, i) => { d.position.y = 0.3 + 0.06 * beat * on; arms.forEach((m, s) => (m.rotation.x = -2.3 * on * (0.7 + 0.3 * Math.sin(t * 10.7 + i + s)))) })
      },
      focus: 0.1, look: [0, 1.5, 0], photo: 5.3,
    })

    // ---------- the dog at her feet ----------
    const dig = site('dog', 0.76); kit.area(dig, '#7a5a40', [[-0.95, -0.42], [0.95, -0.42], [0.95, 0.42], [-0.95, 0.42]], { y: 0, h: 0.03, soft: false }); for (const z of [-0.46, 0.46]) kit.rod(dig, '#f4f1ea', [-0.98, 0.09, z], [0.98, 0.09, z], 0.006); for (const x of [-0.98, 0.98]) { kit.rod(dig, '#f4f1ea', [x, 0.09, -0.46], [x, 0.09, 0.46], 0.006); for (const z of [-0.46, 0.46]) kit.rod(dig, '#c98a4a', [x, 0, z], [x, 0.14, z], 0.014) } kit.ball(dig, '#8a6a4c', 0.26, 0.72, 0, -0.84, 0.15, 0.2); const tent = kit.cut(dig, '#eef0ee', [[-0.42, 0], [0.42, 0], [0, 0.6]], 0.6, -0.72, 0, -0.98); tent.rotation.y = 0.5
    const keel = Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * TAU, x = 0.8 * Math.cos(a), z = 0.27 * Math.sin(a) * (1 - 0.3 * Math.abs(Math.cos(a)) ** 3), d = kit.live(dig, x, 0.034, z); kit.ball(d, '#33241c', 0.055, 0, 0, 0, 0.007, 0.03); return { d, a } }), digger = doll(kit, dig, '#e9782c', { hair: '#c9a25a', trousers: '#4a5566' }), sweep = limb(kit, digger, '#e9782c', 1), second = doll(kit, dig, '#4d8a55', { hat: '#f4e2b0', trousers: '#4a5566' }), sweep2 = limb(kit, second, '#4d8a55', 1); for (const s of [sweep, sweep2]) kit.rod(s, '#c98a4a', [0.02, -0.16, 0.02], [0.02, -0.32, 0.05], 0.014)
    const past = kit.live(dig, 0, 0.03, 0), lady = doll(kit, past, '#3f6f8a', { hair: '#c9a25a', skirt: '#3f6f8a', scarf: '#efe6d2' }), pup = kit.live(past), wag = kit.live(pup, -0.12, 0.17, 0), snout = kit.live(pup, 0.11, 0.19, 0), shine = [-1, 1].map((s) => { const b = kit.live(lady, s * 0.05, 0.3, 0.09); kit.ball(b, kit.lit('#ffe9a8'), 0.022, 0, 0, 0, 0.028, 0.012); return b }), oval: [number, number, number][] = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return [0.8 * Math.cos(a), 0.13 + 0.16 * Math.abs(Math.cos(a)) ** 4, 0.27 * Math.sin(a) * (1 - 0.3 * Math.abs(Math.cos(a)) ** 3)] }); for (let i = 0; i < 3; i++) kit.tube(past, '#b98a5a', oval.map(([x, y, z]) => [x * (0.84 + i * 0.08), y * (0.35 + i * 0.32), z * (0.7 + i * 0.15)]), 0.022)
    kit.ball(pup, '#f1ece0', 0.13, 0, 0.12, 0, 0.065, 0.06); for (const s of [-1, 1]) for (const x of [-0.07, 0.08]) kit.rod(pup, '#f1ece0', [x, 0.1, s * 0.035], [x, 0, s * 0.035], 0.016); kit.rod(wag, '#f1ece0', [0, 0, 0], [-0.06, 0.1, 0], 0.016); kit.ball(snout, '#f1ece0', 0.06, 0, 0.03, 0); kit.ball(snout, '#d9b98a', 0.035, 0.05, 0.015, 0, 0.025, 0.025); kit.ball(snout, '#241d2b', 0.013, 0.085, 0.022, 0); for (const s of [-1, 1]) { kit.cone(snout, '#c98a4a', 0.024, 0.06, -0.01, 0.07, s * 0.035, 4); kit.ball(snout, '#241d2b', 0.009, 0.045, 0.045, s * 0.028) }
    secret('dog', dig, {
      solo: true,
      seconds: 12,
      idle(t) { past.visible = false; keel.forEach(({ d }, i) => { d.visible = i < 9; d.scale.setScalar(1) }); digger.scale.setScalar(0.56); second.scale.setScalar(0.56); digger.position.set(0.42, 0, 0.6); digger.rotation.set(0.35, Math.PI, 0, 'YXZ'); second.position.set(0.12, 0, -0.62); second.rotation.set(0.35, 0, 0, 'YXZ'); sweep.rotation.set(-0.8, 0, 0.35 * Math.sin(t * 4)); sweep2.rotation.set(-0.8, 0, 0.35 * Math.sin(t * 3.6)) },
      cues: [...Array.from({ length: 7 }, (_, i): Cue => [0.3 + i * 0.45, () => sound.hiss({ from: 3200, to: 2400, dur: 0.22, vol: 0.05 })]), [3.6, () => sound.tune('57:2 64:1 62:1 60:2 57:3', { bpm: 100, voice: 'organ', vol: 0.07 })], [6.6, () => sound.tune('76:1 72:1 69:2', { bpm: 110, voice: 'glass', vol: 0.09 })], [8.9, () => sound.tune('57:1 60:1 64:3', { bpm: 95, voice: 'organ', vol: 0.06 })]],
      play(t) {
        // A dark line in the soil becomes a boat. For a moment they are both there. The dog looks up, as dogs do.
        const seen = hold(t, 3.4, 4.8, 9.8, 11), still = hold(t, 3.2, 3.8, 10, 10.8); keel.forEach(({ d }, i) => { const k = i < 9 ? 1 : hold(t, 0.4 + (i - 9) * 0.11, 0.7 + (i - 9) * 0.11, 11, 11.7); show(d, k) }); show(past, seen); past.position.y = 0.03 + 0.05 * seen
        lady.scale.setScalar(0.66); lady.position.set(-0.2, 0.04, 0); lady.rotation.set(0.12 * hold(t, 6.4, 7, 9, 9.6), Math.PI / 2 - 0.35, 0, 'YXZ'); shine.forEach((b) => b.scale.setScalar(0.9 + 0.35 * hop(t, 5, 5.8))); pup.scale.setScalar(0.95); pup.position.set(0.24, 0.05, 0.02); pup.rotation.y = Math.PI * hold(t, 6, 6.8, 9.4, 10) - 0.2; wag.rotation.x = 0.7 * Math.sin(t * 17) * hold(t, 6.6, 7, 9.4, 9.8); snout.rotation.z = 0.45 * hold(t, 6.6, 7.1, 9.2, 9.7)
        for (const [o, a, b, turn] of [[digger, 0.42, 0.6, Math.PI], [second, 0.12, -0.62, 0]] as const) { o.scale.setScalar(0.56); o.position.set(a, 0, b); o.rotation.set(0.35 * (1 - still), turn, 0, 'YXZ') } sweep.rotation.set(-0.8 * (1 - still), 0, 0.35 * Math.sin(t * 7) * (1 - still)); sweep2.rotation.set(-0.8 * (1 - still), 0, 0.35 * Math.sin(t * 6.4) * (1 - still))
      },
      focus: 0.1, look: [0, 0.25, 0], walk: [[0, 0, 50], [11, 24, 42]], photo: 7.6,
    })

    // ---------- everyday life ----------
    // The ferry to Andøya, boats coming home with the cod, the bus and a few cars on the roads, gulls, and an eagle that has seen it all.
    const ferry = ships.carFerry(kit, kit.live(root), 'Andenes–Gryllefjord', 1.2), boats = [kit.boat(root, 0, 0, { len: 0.7, color: '#c8372d' }), kit.boat(root, 0, 0, { len: 0.6, color: '#e9b23b' }), kit.boat(root, 0, 0, { len: 0.65, color: '#4d8a55' })], bus = vehicles.bus(kit, kit.live(root), 'svipper', { len: 0.8, h: 0.27, w: 0.23, to: '370 Mefjordvær' }), gulls = Array.from({ length: 5 }, (_, i) => kit.gull(root, 0, 0, 0, 0.6 + 0.15 * dice(i))), eagle = kit.gull(root, 0, 0, 0, 1.1, '#6b5038'); bus.scale.setScalar(0.33)
    const cars = ([['#c8372d', 0, 0.2], ['#f4efe2', 0, 0.42], ['#2f7f9e', 0, 0.62], ['#4d5560', 0, 0.82], ['#e9b23b', 1, 0.1], ['#33638c', 1, 0.6], ['#f4efe2', 2, 0.3], ['#8c3a34', 2, 0.8]] as const).map(([c, w, at]) => { const g = kit.car(root, c); g.scale.setScalar(0.34); return { g, way: ways[w], at } })
    // Out of the fjord, round at sea and in again: a ferry does not turn on the spot.
    const sea = new T.CatmullRomCurve3([[10.35, 7.2], [10.75, 6.95], [11.1, 7.4], [11.15, 9], [10.9, 11], [10.5, 12.4], [10, 12.75], [9.7, 12.2], [10.1, 10.6], [10.4, 9]].map(([x, z]) => V(x, 0, z)), true)
    every((t) => {
      const k = (t * 0.014) % 1, p = sea.getPointAt(k), d = sea.getTangentAt(k); ferry.position.copy(p); ferry.rotation.y = Math.atan2(-d.z, d.x)
      boats.forEach((b, i) => { const [x, z, r, w] = [[-7, 13.6, 1.5, 0.12], [-0.6, 14.4, 1.7, -0.1], [5.6, 14.6, 1.2, 0.14]][i], a = t * w + i * 2; b.position.set(x + Math.cos(a) * r, 0.012 * Math.sin(t * 2 + i), z + Math.sin(a) * r * 0.6); b.rotation.set(0.05 * Math.sin(t * 1.5 + i), Math.atan2(-Math.cos(a) * 0.6 * w, -Math.sin(a) * w), 0, 'YXZ') })
      ways[0].at((t * 0.42) / ways[0].length, bus); cars.forEach(({ g, way, at }) => way.at((t * 0.42) / way.length + at, g))
      gulls.forEach((g, i) => { const b = boats[i % 3].position, a = t * (0.7 + 0.1 * i) + i * 2; g.position.set(b.x + Math.cos(a) * 0.7, 0.75 + 0.2 * Math.sin(t + i), b.z + Math.sin(a) * 0.6); g.rotation.set(0.25, -a - Math.PI / 2, 0, 'YXZ'); g.flap(t * 7 + i) })
      eagle.position.set(-3.6 + 2.4 * Math.cos(t * 0.17), 3.9 + 0.3 * Math.sin(t * 0.4), 6.4 + 1.6 * Math.sin(t * 0.17)); eagle.rotation.set(0.2, -t * 0.17 - Math.PI / 2, 0, 'YXZ'); eagle.flap(Math.sin(t * 0.6) > 0.5 ? t * 7 : 0)
    })
  },
})
