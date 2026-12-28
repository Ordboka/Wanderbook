// The inner end: the cable car, the glacier and its green lake, the burnt ship, the horses and the deepest lake in Europe.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import { BRIKS, EID, HOVEN, LOEN, WRECK, hornindal, height, level, lovatnet } from './land'
import { cabin, eiffel, fjordhorse, hall, icefall, longship, steamer, trollcar } from './models'
import { doll, face, limb, rowboat, show } from './parts'
import { FRONT, type Nordfjord } from './scene'

type Cue = [number, () => void]
type Village = (x: number, z: number, n: number, r: number, seed: number, clear?: [number, number, number][]) => void

export function inland({ kit, root, sound, sparks, secret, act, every }: Nordfjord, village: Village) {
  const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
  const W = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(V(x, y, z))
  const up = (x: number, z: number, lift = 0): P3 => [x, height(x, z) + lift, z]

  // ---------- Loen, and the lift to Hoven ----------
  const base: P2 = [LOEN[0] - 0.66, LOEN[1] - 0.2], [hx, hz] = HOVEN, hy = height(hx, hz), lift = kit.live(root)
  kit.box(lift, '#5b636e', 0.42, 0.3, 0.36, base[0], 0.14, base[1]).rotation.y = FRONT; kit.box(lift, '#c79a63', 0.46, 0.04, 0.4, base[0], 0.44, base[1]).rotation.y = FRONT
  // The station at the top leans out over the edge, glass all along the front.
  const crown = kit.live(lift, hx, hy, hz); crown.rotation.y = FRONT
  kit.box(crown, '#8d8a80', 0.95, 0.1, 0.6, 0, -0.08, 0); kit.box(crown, '#3f464f', 0.88, 0.05, 0.5, 0, 0.27, -0.02); kit.box(crown, kit.window, 0.84, 0.2, 0.44, 0, 0.05, -0.02); for (let i = 0; i < 8; i++) kit.box(crown, '#c79a63', 0.02, 0.2, 0.45, -0.42 + i * 0.12, 0.05, -0.02)
  kit.flag(crown, 0.52, 0.02, -0.1, { h: 0.62 }); for (const x of [-0.45, 0.45]) kit.rod(crown, '#cfd6da', [x, 0.02, 0.28], [x, 0.12, 0.28], 0.01); kit.rod(crown, '#cfd6da', [-0.45, 0.12, 0.28], [0.45, 0.12, 0.28], 0.008)
  const low = V(base[0], 0.72, base[1]), high = V(hx, hy + 0.42, hz).add(V(Math.sin(FRONT) * 0.3, 0, Math.cos(FRONT) * 0.3))
  for (const s of [-0.03, 0.03]) kit.tube(lift, '#2b2f38', Array.from({ length: 9 }, (_, i): P3 => { const k = i / 8, p = low.clone().lerp(high, k); return [p.x + s, p.y - 0.12 * hop(k, 0, 1), p.z] }), 0.01)
  kit.rod(lift, '#5b636e', [low.x, 0.4, low.z], [low.x, 0.78, low.z], 0.025)
  const car = cabin(kit, lift), hang = (k: number) => { car.position.copy(low).lerp(high, k); car.position.y -= 0.12 * hop(k, 0, 1) }; car.rotation.y = FRONT
  let away = false; every((t) => { if (away) return; const k = (t / 13) % 2, u = k > 1 ? 2 - k : k; hang(ramp(u, 0.08, 0.92)); car.rotation.z = 0.03 * Math.sin(t * 2) })
  // The footbridge of the via ferrata, between two shoulders of the mountain.
  const A = V(...up(hx - 0.72, hz + 0.42, 0.16)), B = V(...up(hx - 0.05, hz + 0.92, 0.16)); A.y = B.y = Math.max(A.y, B.y, hy * 0.42)
  const sag = (k: number, y = 0) => { const p = A.clone().lerp(B, k); return V(p.x + 0.16 * Math.sin(FRONT) * hop(k, 0, 1), p.y - 0.1 * hop(k, 0, 1) + y, p.z + 0.16 * Math.cos(FRONT) * hop(k, 0, 1)) }
  for (const y of [0, 0.09]) kit.tube(lift, y ? '#e8e4da' : '#8a6a4c', Array.from({ length: 7 }, (_, i) => sag(i / 6, y).toArray() as P3), y ? 0.007 : 0.018)
  for (const p of [A, B]) { kit.rod(lift, '#5b636e', [p.x, Math.min(p.y, height(p.x, p.z)) - 0.05, p.z], [p.x, p.y + 0.14, p.z], 0.018) }
  const brave = ['#e4553d', '#ffd24a', '#3f9bb5'].map((c) => { const d = doll(kit, lift, c, { hat: '#ffffff' }), a = [-1, 1].map((s) => limb(kit, d, c, s)); return { d, a } })
  const queen = doll(kit, crown, '#c8372d', { skirt: '#c8372d', hair: '#e9e2d2' }), wave = limb(kit, queen, '#c8372d', 1); kit.cone(queen, '#e2b04a', 0.07, 0.07, 0, 0.52, 0, 6)
  const cheer = ['#3f7fb5', '#4c9a72', '#e8b23a'].map((c, i) => { const d = doll(kit, crown, c, { hair: ['#e0b04a', '#6d4630', '#2b2024'][i] }); d.position.set(-0.34 + i * 0.14, 0.02, 0.2); d.scale.setScalar(0.42); return d })
  const ribbon = [-1, 1].map((s) => { const g = kit.live(crown, s * 0.13 + 0.24, 0.1, 0.27); kit.box(g, '#d8433a', 0.13, 0.03, 0.01, -s * 0.065, 0, 0); return g })
  act('skylift', lift, {
    seconds: 10,
    cues: [[0.2, () => sound.note(76, { voice: 'glass' })], [0.5, () => sound.glide(140, 420, { dur: 4.4, vol: 0.05, type: 'triangle' })], ...[1.4, 2.2, 3, 3.8].map((s, i): Cue => [s, () => sound.note(60 + i * 4, { voice: 'wood', vol: 0.1, dur: 0.15 })]), [5.1, () => sound.note(88, { voice: 'glass' })], [6.6, () => { sound.hiss({ from: 4000, to: 2000, dur: 0.12, vol: 0.16 }); sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 210, voice: 'brass', vol: 0.09 }); sparks.burst(W(crown, 0.24, 0.35, 0.3), { n: 40, colors: ['#ba1f33', '#ffffff', '#1d3a72', '#ffd24a'], up: 1.6, speed: 0.9, size: 0.03 }) }]],
    play(t) {
      away = t > 0
      if (away) { hang(ramp(t, 0.4, 5) * (1 - ramp(t, 8.8, 9.95))); car.rotation.z = 0.05 * Math.sin(t * 3) } else { hang(0); car.rotation.z = 0 }
      show(queen, hold(t, 5.1, 5.5, 9.2, 9.7), 0.5); queen.position.set(lerp(0.05, 0.24, ramp(t, 5.4, 6)), 0.02, lerp(0.05, 0.19, ramp(t, 5.4, 6))); wave.rotation.x = t < 6.8 ? -1.2 * hold(t, 6.1, 6.4, 6.6, 6.8) : -2.6 + 0.4 * Math.sin(t * 9)
      ribbon.forEach((r, i) => { r.visible = t > 5 && t < 9.6; r.rotation.z = (i ? -1 : 1) * 1.3 * ramp(t, 6.6, 6.9) })
      cheer.forEach((d, i) => { d.position.y = 0.02 + (t > 6.6 && t < 9 ? 0.06 * Math.abs(Math.sin(t * 9 + i)) : 0) })
      brave.forEach(({ d, a }, i) => { const k = part(t, 0.3 + i * 0.9, 7.2 + i * 0.9); d.visible = t > 0.2 && t < 9.7; d.position.copy(sag(k)); d.scale.setScalar(0.4); face(d, B.x - A.x, B.z - A.z); d.rotation.z = 0.12 * Math.sin(t * 5 + i); a.forEach((l, j) => { l.rotation.x = -1.5; l.rotation.z = (j ? 1 : -1) * 0.7 }) })
    },
    focus: 0.17, look: [hx - 0.1, hy * 0.78, hz + 0.4], photo: 7, walk: [[0, -14, 20], [5, 4, 22], [10, 12, 24]],
  })
  const alex = kit.group(root, LOEN[0] + 0.28, height(...LOEN) - 0.02, LOEN[1] + 0.02); alex.rotation.y = FRONT // the big hotel by the fjord
  kit.block(alex, '#f4efe2', 0.95, 0.36, 0.3, 0, 0, { roof: '#6a5a58', floors: 3, bays: 7 }); kit.block(alex, '#e9e2d0', 0.3, 0.5, 0.32, -0.45, 0.02, { roof: '#6a5a58', floors: 4 })
  village(LOEN[0] + 0.1, LOEN[1] + 0.1, 7, 0.95, 31, [[LOEN[0] + 0.28, LOEN[1], 0.6], [...base, 0.5]])

  // ---------- Briksdalsbreen ----------
  // The ice comes down from the plateau in the east. Its last stretch slides over the little lake and back.
  const [bx, bz] = BRIKS, by = height(bx, bz), ice = kit.live(root)
  for (let i = 0; i < 11; i++) for (let j = -2; j <= 2; j++) { const x = bx + 0.62 + i * 0.17, z = bz + j * 0.17 * (1 + i * 0.05) - 0.1 * Math.sin(i * 0.5), a = dice(i, j + 9), h = 0.22 + 0.16 * a, m = kit.box(ice, ['#eef7fb', '#d6ecf6', '#b9deef', '#f7fbfd', '#97cde6'][Math.floor(a * 5)], 0.22, h + 0.2, 0.2, x, height(x, z) - 0.2, z); m.rotation.set((a - 0.5) * 0.4, a * 6, 0.2 - a * 0.3) }
  kit.disk(ice, kit.water('#5fb3bd', '#c4ece6'), 0.44, 0.02, bx - 0.02, by, bz, 0.44, 20); for (const [x, z, s] of [[-0.18, 0.12, 0.05], [0.12, -0.2, 0.07], [0.02, 0.2, 0.04]]) kit.ball(ice, '#e4f3fa', s, bx + x, by + 0.03, bz + z)
  const front = icefall(kit, ice, 1.05, 0.62, 0.26, 4); front.position.set(bx + 0.55, by, bz)
  const boards = ['1967', '1997', '2007'].map((y) => { const g = kit.live(ice, bx + 0.02, height(bx + 0.02, bz + 0.74) - 0.02, bz + 0.74); g.rotation.y = FRONT; for (const s of [-0.2, 0.2]) kit.rod(g, '#6b4a35', [s, 0, 0], [s, 0.36, 0], 0.016); kit.box(g, '#6b4a35', 0.56, 0.24, 0.03, 0, 0.26, 0); kit.sign(g, y, 0.2, 0, 0.38, 0.02, { font: '800 100px system-ui, sans-serif' }); return g })
  const family = [['#d8433a', '#e0b04a'], ['#3f7fb5', '#6d4630']].map(([c, h], i) => { const g = kit.live(ice), d = doll(kit, g, c, { hair: h }), chair = kit.live(g, 0, 0, -0.05); for (const s of [-1, 1]) kit.rod(chair, '#6b4a35', [s * 0.09, 0, 0.1], [s * 0.09, 0.3, -0.12], 0.014); kit.box(chair, ['#ffd24a', '#7fd6c2'][i], 0.2, 0.02, 0.16, 0, 0.14, 0); g.scale.setScalar(0.5); return { g, d } })
  const troll = trollcar(kit, ice); troll.scale.setScalar(0.72)
  const climb = (k: number) => { const x = lerp(bx - 0.75, bx - 0.42, k), z = lerp(bz - 1.5, bz - 0.45, k); troll.position.set(x, height(x, z) + 0.01, z); troll.rotation.y = Math.atan2(-1.05, 0.33) }
  act('briksdal', ice, {
    seconds: 11,
    cues: [[0.2, () => sound.note(67, { voice: 'wood' })], [1.2, () => sound.hiss({ from: 180, to: 320, dur: 3.6, vol: 0.2 })], ...[1.8, 2.7, 3.5, 4.3].map((s): Cue => [s, () => { sound.hiss({ from: 900, to: 150, dur: 0.35, vol: 0.18 }); sound.glide(120, 60, { dur: 0.4, vol: 0.09 }) }]), [4.9, () => sound.note(72, { voice: 'wood' })], ...[6.4, 7.1, 7.7].map((s): Cue => [s, () => { sound.hiss({ from: 1600, to: 500, dur: 0.4, vol: 0.11 }); sparks.burst(W(front, 0.02, 0.15, 0), { n: 12, colors: ['#e9f5fa', '#8fc8e4'], up: 1, speed: 0.6 }) }]), [8.4, () => sound.tune('72:.5 67:1', { bpm: 170, voice: 'wood' })]],
    play(t) {
      const out = ramp(t, 1.2, 4.8) - ramp(t, 6, 8.4), lip = bx + 0.55 - 0.98 * out
      front.position.x = lip; front.position.y = by + 0.012 * Math.sin(t * 34) * (out > 0.02 && out < 0.98 ? 1 : 0) + 0.02 * out; front.scale.set(1, 1 + 0.35 * out, 1 + 0.15 * out)
      boards.forEach((b, i) => { b.visible = t <= 0 || t > 10.7 ? i === 2 : i === (t < 4.7 ? 0 : t < 8.3 ? 1 : 2); b.rotation.z = t > 0 ? 0.06 * boing(t, [0, 4.7, 8.3][i], 16, 4) : 0 })
      family.forEach(({ g, d }, i) => { const x = Math.min(bx + 0.02 + i * 0.05, lip - 0.24 - 0.02 * i), run = out > 0.05 && out < 0.95 && t < 5; g.visible = t > 0.1 && t < 10.8; g.scale.setScalar(0.5 * Math.max(0.02, hold(t, 0.1, 0.5, 10.2, 10.7))); g.position.set(x - 0.1, by + 0.02 + (run ? 0.05 * Math.abs(Math.sin(t * 11 + i * 2)) : 0), bz - 0.12 + i * 0.26); g.rotation.y = 1.2; d.rotation.x = run ? -0.35 : 0 })
      climb(t > 0 ? 1 - 0.99 * ramp(t, 0.1, 0.6) * (1 - ramp(t, 5, 9.4)) : 1)
    },
    focus: 0.12, look: [bx + 0.15, by + 0.2, bz + 0.1], photo: 5, walk: [[0, -22, 36], [11, -4, 34]],
  })

  // ---------- Lovatnet: the colour comes from the mill at the far end ----------
  const lake = kit.live(root), n = 17, line = new T.CatmullRomCurve3(lovatnet.map(([x, z]) => V(x, 0, z)))
  const pools = Array.from({ length: n }, (_, i) => { const p = line.getPointAt(i / (n - 1)), g = kit.live(lake, p.x, 0, p.z); kit.disk(g, kit.water('#35b0a0', '#a6ecd6'), 0.5, 0.02, 0, 0, 0, 0.5, 18); return g })
  const end = line.getPointAt(1), flour = Array.from({ length: 9 }, (_, i) => { const g = kit.live(lake); kit.ball(g, '#f4f9f8', 0.13, 0, 0, 0, 0.03, 0.09); return { g, i } })
  const post = steamer(kit, lake, { hull: '#fbf7ec', funnel: '#2f8f6a' }); post.scale.setScalar(0.5)
  const at = new T.Vector3(), dir = new T.Vector3(), cruise = (k: number, back = false) => { const u = 0.08 + 0.8 * Math.min(1, Math.max(0, k)); line.getPointAt(u, at); line.getTangentAt(u, dir); post.position.set(at.x, 0.05, at.z); post.rotation.y = Math.atan2(-dir.z, dir.x) + (back ? Math.PI : 0) }
  // A miller made of rock, up where the ice starts.
  const mill = kit.live(lake, end.x + 0.05, Math.max(0.12, height(end.x + 0.05, end.z + 0.5)) + 0.02, end.z + 0.52), wheel = kit.live(mill, 0, 0.18, 0.18); mill.rotation.y = FRONT
  kit.ball(mill, '#8fa7b3', 0.17, 0, 0.2, 0, 0.21, 0.14); kit.ball(mill, '#a9c0ca', 0.12, 0, 0.47, 0.02); kit.cone(mill, '#ffffff', 0.13, 0.12, 0, 0.55, 0, 9); for (const s of [-1, 1]) { kit.ball(mill, '#1b1a22', 0.016, s * 0.045, 0.49, 0.13); kit.rod(mill, '#8fa7b3', [s * 0.15, 0.3, 0.02], [s * 0.12, 0.2, 0.2], 0.04) } kit.ball(mill, '#7d95a2', 0.035, 0, 0.45, 0.14); kit.disk(wheel, '#6f757a', 0.16, 0.07, 0, -0.06, 0, 0.16, 12); kit.box(wheel, '#d8dee0', 0.26, 0.02, 0.03); kit.rod(wheel, '#6b4a35', [0.1, 0, 0], [0.1, 0.12, 0], 0.015)
  act('lovatnet', lake, {
    seconds: 10.4,
    cues: [[0.2, () => sound.glide(500, 200, { dur: 1, vol: 0.05 })], ...[1.8, 2.5, 3.2, 3.9, 4.6].map((s): Cue => [s, () => { sound.hiss({ from: 500, to: 260, dur: 0.5, vol: 0.14 }); sound.note(43, { voice: 'wood', vol: 0.14 }); sparks.burst(W(mill, 0, 0.15, 0.25), { n: 14, colors: ['#ffffff', '#eef4f2'], up: 0.8, speed: 0.6, gravity: 1, size: 0.035 }) }]), [3.4, () => sound.tune('60:.5 64:.5 67:.5 69:.5 71:.5 72:.5 76:.5 79:2', { bpm: 130, voice: 'glass', vol: 0.12 })], [8, () => sound.glide(260, 250, { dur: 0.6, vol: 0.08, type: 'triangle' })]],
    play(t) {
      const grey = ramp(t, 0.1, 1.3)
      pools.forEach((g, i) => { const k = t > 0 ? Math.max(1 - grey, pop(part(t, 2.6 + (n - 1 - i) * 0.2, 3.3 + (n - 1 - i) * 0.2))) : 1; g.visible = k > 0.02; g.scale.set(Math.max(0.02, k), 1, Math.max(0.02, k)); g.position.y = 0.002 * i })
      flour.forEach(({ g, i }) => { const k = part(t, 2 + i * 0.35, 4.4 + i * 0.35); g.visible = k > 0 && k < 1; line.getPointAt(1 - 0.9 * k, at); g.position.set(at.x + 0.14 * Math.sin(i * 2 + k * 5), 0.045, at.z); g.scale.setScalar(Math.max(0.01, hop(k, 0, 1) * 1.3)) })
      show(mill, pop(part(t, 1, 1.5)) * (1 - ramp(t, 9.6, 10.2))); wheel.rotation.y = 7 * ramp(t, 1.5, 8) * TAU / 2
      if (t < 5.4) cruise(0.35 * ramp(t, 0, 2) * 0); else cruise(ramp(t, 5.4, 7.6) * 0.75 * (1 - ramp(t, 8.6, 10.2)), t > 8.6)
    },
    focus: 0.19, look: [line.getPointAt(0.55).x, 0.3, line.getPointAt(0.55).z], photo: 6.6, walk: [[0, -22, 50], [10, -14, 46]],
  })

  // ---------- the boat in the wood: quiet, and not for a party ----------
  const wood = kit.live(root, ...up(...WRECK)), hulk = kit.live(wood)
  for (const [x, z, h] of [[-0.42, -0.2, 0.62], [0.45, -0.25, 0.7], [0.1, -0.42, 0.6], [-0.55, 0.15, 0.5], [0.6, 0.12, 0.55]]) if (height(WRECK[0] + x, WRECK[1] + z) > 0.1) kit.tree(wood, x, z, h * 0.85, Math.min(0, height(WRECK[0] + x, WRECK[1] + z) - height(...WRECK)), '#8fb56a')
  kit.area(hulk, '#6a4a3c', [[-0.36, -0.1], [0.22, -0.1], [0.4, 0], [0.22, 0.1], [-0.36, 0.1]], { y: -0.03, h: 0.12, soft: false }); kit.box(hulk, '#7a5545', 0.2, 0.09, 0.13, -0.1, 0.08, 0); kit.disk(hulk, '#5a3f35', 0.035, 0.18, -0.08, 0.12, 0).rotation.z = 0.5; hulk.rotation.set(0.28, FRONT + 0.3, 0.06)
  const lamps = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU + 0.3, g = kit.live(wood, 0.38 * Math.cos(a), 0.02, 0.06 + 0.24 * Math.sin(a)); kit.disk(g, '#fbf7ec', 0.022, 0.07, 0, 0, 0); kit.ball(g, kit.lit('#ffd27a'), 0.02, 0, 0.095, 0, 0.032); kit.halo(g, '#ffb85c', 0.34, 0, 0.1, 0, { always: true, strength: 0.6 }); return g })
  const once = steamer(kit, wood), veil = new T.MeshBasicMaterial({ color: '#dcebf0', transparent: true, opacity: 0.4, depthWrite: false }); once.traverse((o) => { if (o instanceof T.Mesh) o.material = veil })
  secret('lodalen', wood, {
    seconds: 9, solo: true,
    cues: [[0.4, () => sound.tune('57:2 60:1 59:2 57:1 52:3', { bpm: 76, voice: 'organ', vol: 0.06 })], [4.6, () => sound.tune('64:1 69:1 67:3', { bpm: 76, voice: 'glass', vol: 0.07 })]],
    play(t) {
      const k = hold(t, 0.4, 1.6, 4, 5.4); show(once, Math.min(1, k * 4), 0.75); veil.opacity = 0.42 * k; once.position.set(0.05, 0.34 + 0.03 * Math.sin(t * 1.4), 0.02); once.rotation.set(0, FRONT + 0.3, 0.03 * Math.sin(t))
      lamps.forEach((g, i) => show(g, hold(t, 3.4 + i * 0.22, 3.8 + i * 0.22, 8, 8.8)))
    },
    focus: 0.1, look: [0, 0.22, 0.05], photo: 6.5, walk: [[0, -34, 32]],
  })

  // ---------- Nordfjordeid: the ship that was burnt ----------
  const [ex, ez] = EID; let d = 0; while (d < 3 && height(ex - d, ez + d * 0.35) > 0.02) d += 0.02
  const quay = kit.live(root, ex - d + 0.72, 0.1, ez + (d - 0.72) * 0.35), W2 = -Math.PI + 0.34; quay.rotation.y = W2 // +x is out over the water
  const big = 0.62, shed = hall(kit, quay); shed.scale.setScalar(big); shed.open(1); shed.position.set(-0.1, 0.04, 0)
  kit.box(quay, '#b9b4a8', 0.5, 0.03, 0.34, 0.64, -0.02, 0).rotation.z = -0.16
  const ship = longship(kit, quay); ship.scale.setScalar(big)
  const pullers = Array.from({ length: 6 }, (_, i) => { const c = ['#8c4a34', '#4f6b52', '#c79a4a', '#5a6a8a', '#7a5aa6', '#b5532e'][i], p = doll(kit, quay, c, { hair: ['#e0b04a', '#b5532e', '#6d4630'][i % 3], trousers: '#5b463a' }), a = [-1, 1].map((s) => limb(kit, p, c, s)); a.forEach((l) => (l.rotation.x = -1.3)); return { p, a, i } })
  const sail = kit.live(ship); kit.rod(sail, '#8a5f38', [0, 0.08, 0], [0, 1.05, 0], 0.022); kit.rod(sail, '#8a5f38', [0, 0.98, -0.36], [0, 0.98, 0.36], 0.016); for (let i = 0; i < 6; i++) kit.box(sail, i % 2 ? '#fbf1da' : '#b8372d', 0.02, 0.62, 0.115, 0.02, 0.35, -0.29 + i * 0.115)
  const blaze = Array.from({ length: 7 }, (_, i) => { const g = kit.live(ship, -0.45 + i * 0.15, 0.1, 0.05 * (i % 2 ? 1 : -1)); kit.cone(g, kit.lit('#ff7a2a'), 0.11, 0.42, 0, 0, 0, 7); kit.cone(g, kit.lit('#ffc64a'), 0.065, 0.28, 0, 0, 0.03, 7); return g })
  act('sagastad', quay, {
    seconds: 12,
    cues: [[0.3, () => sound.tune('45:1 45:1 48:1 45:1', { bpm: 130, voice: 'brass', vol: 0.09 })], [0.8, () => sound.hiss({ from: 300, to: 700, dur: 2, vol: 0.14 })], [2.6, () => { sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.18 }); sparks.burst(W(quay, 1.15, 0.05, 0), { n: 34, colors: ['#ffffff', '#cfeaf4'], up: 1.5, speed: 1, size: 0.04 }) }], ...[3.4, 4.2, 5, 5.8].map((s): Cue => [s, () => { sound.note(40, { voice: 'wood', vol: 0.2 }); sound.hiss({ from: 700, to: 300, dur: 0.35, vol: 0.09 }) }]), [6.4, () => { sound.hiss({ from: 500, to: 1500, dur: 2.4, vol: 0.17 }); sound.tune('57:1 60:1 62:1 64:2', { bpm: 120, voice: 'brass', vol: 0.09 }) }], [9.3, () => sound.tune('64:.5 69:.5 72:1', { bpm: 170, voice: 'glass' })]],
    play(t) {
      const slide = ramp(t, 0.8, 2.8), row = ramp(t, 3.2, 6), home = ramp(t, 9.6, 11.6), out = (0.95 * slide + 0.42 * row) * (1 - home)
      ship.position.set(-0.1 + out, 0.09 - 0.1 * ramp(out, 0.5, 0.95) + 0.012 * Math.sin(t * 3) * slide * (1 - home), 0); ship.rotation.z = -0.1 * hop(out, 0.3, 0.95); ship.row(t * 7.8, hold(t, 3, 3.4, 6, 6.6))
      show(sail, pop(part(t, 3.2, 3.8)) * (1 - ramp(t, 8.6, 9.2)))
      // For a moment it burns, as it did then. Nobody is on board, and nobody is hurt.
      const hot = hold(t, 6.4, 7, 8.4, 9.2); blaze.forEach((g, i) => { g.visible = hot > 0.02; g.scale.set(hot, Math.max(0.02, hot * (1 + 0.3 * Math.sin(t * 13 + i * 2))), hot) })
      pullers.forEach(({ p, a, i }) => { const s = i % 2 ? 1 : -1, k = hold(t, 0.1, 0.5, 11.2, 11.8); show(p, k, 0.44); const x = lerp(-0.45, 0.42, slide) + Math.floor(i / 2) * 0.2 - 0.2; p.position.set(x, x > 0.45 ? 0.04 : 0.05, s * 0.24); p.position.y += t > 4 && t < 9 ? 0.05 * Math.abs(Math.sin(t * 6 + i)) : 0; p.rotation.y = Math.PI / 2; a.forEach((l) => (l.rotation.x = t > 3.4 && t < 9.2 ? -2.7 : -1.3)) })
    },
    focus: 0.15, look: [0.6, 0.25, 0], photo: 5.6, walk: [[0, -18, 26], [12, 8, 24]],
  })
  village(ex + 0.35, ez - 0.05, 15, 1.05, 37, [[quay.position.x - 0.1, quay.position.z, 0.78], [ex + 0.62, ez + 0.52, 0.78], [ex + 0.2, ez + 0.75, 0.6]])

  // ---------- fjord horses ----------
  const ring = kit.live(root, ex + 0.62, height(ex + 0.62, ez + 0.52), ez + 0.52), post2 = '#f4efe2'
  kit.disk(ring, '#dcc79a', 0.5, 0.03, 0, -0.01, 0, 0.5, 26); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, b = ((i + 1) / 14) * TAU; kit.rod(ring, post2, [0.52 * Math.cos(a), 0, 0.52 * Math.sin(a)], [0.52 * Math.cos(a), 0.14, 0.52 * Math.sin(a)], 0.01); kit.rod(ring, post2, [0.52 * Math.cos(a), 0.12, 0.52 * Math.sin(a)], [0.52 * Math.cos(b), 0.12, 0.52 * Math.sin(b)], 0.008) }
  const star = fjordhorse(kit, ring), stand: P2 = [-0.05, 0.05]; star.scale.setScalar(0.72)
  const tufts = Array.from({ length: 7 }, (_, i) => { const g = kit.live(star.neck), k = i / 6; for (const s of [-1, 1]) kit.ball(g, ['#f0dcb4', '#e6cd9c'][i % 2], 0.05, lerp(0.12, -0.11, k), lerp(0.24, 0.02, k), s * 0.055, 0.12, 0.03); return g })
  const barber = doll(kit, ring, '#ffffff', { hair: '#b5532e', trousers: '#33394a' }), clip = limb(kit, barber, '#ffffff', 1), blades = [-1, 1].map((s) => { const g = kit.live(clip, 0.02, -0.2, 0); kit.rod(g, '#cfd6da', [0, 0, 0], [s * 0.02, -0.17, 0], 0.012); return g })
  const jury = ['#3f7fb5', '#d8433a', '#4c9a72'].map((c, i) => { const p = doll(kit, ring, c, { hat: '#5b463a' }), g = kit.live(p, 0.1, 0.34, 0.12); kit.box(g, '#fffaf0', 0.24, 0.2, 0.015); kit.sign(g, '10', 0.17, 0, 0.1, 0.012, { font: '800 100px system-ui, sans-serif' }); p.position.set(-0.3 + i * 0.2, 0, -0.62); p.scale.setScalar(0.52); return { p, g } })
  const field: P2[] = []; for (let i = 0; i < 400 && field.length < 3; i++) { const a = dice(i, 51) * TAU, r = 0.72 + dice(i, 52) * 1.1, x = ring.position.x + Math.cos(a) * r, z = ring.position.z + Math.sin(a) * r; if (level(x, z, 0.16, 0.13) && Math.hypot(x - quay.position.x, z - quay.position.z) > 1 && z - x < ring.position.z - ring.position.x + 0.3 && Math.hypot(x - ex - 0.35, z - ez + 0.05) > 0.8 && !field.some(([u, v]) => Math.hypot(u - x, v - z) < 0.35)) field.push([x, z]) }
  const mates = field.map(([px, pz], i) => { const r = [0.5, 2.4, -0.7][i], c = ['#e6cf9f', '#c9a06a', '#dcb981'][i], h = fjordhorse(kit, root, c); h.position.set(px, height(px, pz), pz); h.rotation.y = r; h.scale.setScalar(0.5); return { h, i } })
  every((t) => mates.forEach(({ h, i }) => { h.neck.rotation.z = -1.1 * hold((t + i * 3) % 9, 1, 2, 6, 7); h.tail.rotation.x = 0.4 * Math.sin(t * 3 + i) }))
  const snips = [1.5, 2, 2.5, 3, 3.5, 4, 4.5]
  secret('horse', ring, {
    seconds: 10,
    cues: [[0.2, () => sound.glide(300, 900, { dur: 0.5, vol: 0.07 })], ...snips.map((s): Cue => [s, () => { sound.hiss({ from: 5000, to: 3000, dur: 0.08, vol: 0.14 }); sound.note(96, { voice: 'wood', vol: 0.05, dur: 0.05 }) }]), [4.9, () => { sound.glide(900, 500, { dur: 0.35, vol: 0.09, type: 'sawtooth' }); sound.glide(620, 780, { dur: 0.3, vol: 0.06, delay: 0.3, type: 'sawtooth' }) }], ...Array.from({ length: 10 }, (_, i): Cue => [5.6 + i * 0.24, () => sound.note(i % 2 ? 62 : 58, { voice: 'wood', vol: 0.13, dur: 0.07 })]), [8.2, () => { sound.tune('67:.5 67:.5 72:1.5', { bpm: 220, voice: 'brass', vol: 0.09 }); sparks.burst(W(ring, 0, 0.7, 0), { n: 34, colors: ['#ffd24a', '#d8433a', '#ffffff', '#3f7fb5'], size: 0.03 }) }]],
    idle(t) { star.tail.rotation.x = 0.35 * Math.sin(t * 2.6); star.neck.rotation.z = 0.07 * Math.sin(t * 1.3) },
    play(t) {
      const grown = ramp(t, 0.15, 0.9)
      tufts.forEach((g, i) => { const cut = snips[i], f = part(t, cut, cut + 0.5); g.visible = t > 0.1 && f < 1; g.scale.set(1, Math.max(0.02, grown), Math.max(0.02, grown)); g.position.set(0.05 * f, -0.38 * f * f, 0.12 * f) })
      star.mane.scale.y = 1; star.mane.visible = t < 0.15 || t > 1.5
      const run = ramp(t, 5.5, 8), a = Math.atan2(stand[1], -0.3 - 0.02) + run * TAU, r = 0.29, go = hold(t, 5.4, 5.9, 7.9, 8.4)
      star.position.set(lerp(stand[0], r * Math.cos(a), go), 0.02 + 0.035 * go * Math.abs(Math.sin(t * 13)), lerp(stand[1], r * Math.sin(a), go)); star.rotation.y = FRONT * 0.6 + go * 0 + (t > 5.4 && t < 8.4 ? -(run * TAU) : 0); star.trot(t * 13, go * 0.6)
      star.neck.rotation.z = 0.12 * hold(t, 1, 1.3, 4.6, 4.9); star.neck.rotation.x = 0.5 * boing(t, 4.8, 24, 3); star.tail.rotation.x = 0.7 * go * Math.sin(t * 9)
      show(barber, hold(t, 0.4, 0.8, 5.2, 5.6), 0.62); barber.position.set(0.2, 0.02, 0.3); barber.rotation.y = -2.7; const nip = Math.sin(t * TAU * 2) * hold(t, 1.2, 1.4, 4.6, 4.8); clip.rotation.x = -2.1; blades.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (0.15 + 0.18 * nip) })
      jury.forEach(({ g, p }, i) => { const k = hold(t, 8 + i * 0.12, 8.3 + i * 0.12, 9.4, 9.8); g.position.y = 0.28 + 0.3 * k; g.visible = k > 0.02; p.position.y = 0.04 * k * Math.abs(Math.sin(t * 9 + i)) })
    },
    focus: 0.085, look: [0, 0.3, 0], photo: 8.7, walk: [[0, 4, 24]],
  })

  // ---------- the deepest lake ----------
  const [lx, lz] = hornindal[3], deep = kit.live(root, lx, 0.02, lz), skiff = rowboat(kit, deep, '#c8553d', 0.6), angler = doll(kit, skiff, '#4f7f5a', { hat: '#8a6a4c' }), hold1 = limb(kit, angler, '#4f7f5a', 1); angler.scale.setScalar(0.62); angler.position.set(-0.06, 0.05, 0); angler.rotation.y = 0.35; skiff.position.set(-0.52, 0, 0.12); skiff.rotation.y = 0.25
  hold1.rotation.x = -1.2; kit.rod(hold1, '#5b463a', [0.02, -0.17, 0], [0.02, -0.5, -0.12], 0.012); const string = kit.live(skiff, 0.12, 0, 0.36); kit.rod(string, '#eef4f5', [0, 0, 0], [0, 0.32, 0], 0.005); kit.ball(string, '#d8433a', 0.025, 0, 0.02, 0)
  const tower = eiffel(kit, deep), circles = [0, 1, 2].map(() => { const g = kit.live(deep, 0.2, 0.012, 0), m = kit.ring(g, '#dff2f5', 0.4, 0.014); m.rotation.x = Math.PI / 2; return g })
  const fish = kit.live(deep); kit.ball(fish, '#f7f9f7', 0.11, 0, 0, 0, 0.05, 0.035); kit.cone(fish, '#f7f9f7', 0.05, 0.09, -0.14, 0, 0, 6).rotation.z = -Math.PI / 2; kit.ball(fish, '#1b1a22', 0.014, 0.07, 0.015, 0.03)
  const sign = kit.live(deep, 0.2, 0, 0.1); sign.rotation.y = FRONT; kit.disk(sign, '#e4553d', 0.09, 0.09, 0, 0, 0, 0.06); kit.rod(sign, '#dfe5e8', [0, 0, 0], [0, 0.42, 0], 0.014); kit.box(sign, '#fff6df', 0.62, 0.22, 0.02, 0, 0.32, 0); kit.sign(sign, '514 m', 0.19, 0, 0.43, 0.014, { font: '800 92px system-ui, sans-serif' })
  secret('deep', deep, {
    seconds: 9.4,
    cues: [[0.3, () => sound.glide(1200, 500, { dur: 0.9, vol: 0.06 })], [1.5, () => { sound.hiss({ from: 1500, to: 300, dur: 0.8, vol: 0.2 }); sparks.burst(W(deep, 0.2, 0.05, 0), { n: 44, colors: ['#ffffff', '#cfeaf4'], up: 2.2, speed: 1.3 }) }], [1.8, () => sound.glide(420, 60, { dur: 3.2, vol: 0.09, type: 'triangle' })], ...[5, 5.35, 5.65, 5.9].map((s, i): Cue => [s, () => { sound.glide(300 + i * 60, 620 + i * 80, { dur: 0.12, vol: 0.09 }); sparks.burst(W(deep, 0.2, 0.03, 0), { n: 5, colors: ['#ffffff'], up: 0.6, speed: 0.2, size: 0.04 }) }]), [6.3, () => sound.note(79, { voice: 'glass' })], [7.2, () => { sound.glide(400, 1100, { dur: 0.3, vol: 0.07 }); sparks.burst(W(deep, -0.02, 0.05, 0.3), { n: 14, colors: ['#ffffff'], up: 1.2, speed: 0.5 }) }], [8, () => sound.note(55, { voice: 'wood', vol: 0.16 })]],
    idle(t) { skiff.position.y = 0.012 * Math.sin(t * 1.6); string.position.y = 0.015 * Math.sin(t * 2.3) },
    play(t) {
      skiff.position.y = 0.05 * boing(t, 1.5, 7, 0.9); skiff.rotation.z = 0.2 * boing(t, 1.5, 6, 0.8); string.position.y = 0
      const fall = part(t, 0.4, 1.5), sink = ramp(t, 1.5, 4.9)
      tower.visible = t > 0.3 && t < 5; tower.position.set(0.2, lerp(3.2, 0, fall * fall) - 2.35 * sink, 0); tower.scale.setScalar(0.9); tower.rotation.y = 0.3 + 0.25 * sink
      circles.forEach((g, i) => { const k = ((t - 1.5) / 1.5 + i / 3) % 1; g.visible = t > 1.5 && t < 5.6; g.scale.setScalar(t > 1.5 ? 0.3 + 1 * k : 0.3) })
      angler.rotation.x = 0.3 * hold(t, 4, 4.5, 6.8, 7.2); angler.rotation.y = 0.35 + 0.9 * hold(t, 1.2, 1.6, 8.6, 9.2)
      show(sign, pop(part(t, 6.2, 6.6)) * (1 - ramp(t, 8.8, 9.2))); sign.position.y = 0.02 * Math.sin(t * 4)
      const j = part(t, 7.2, 8); fish.visible = j > 0 && j < 1; fish.position.set(lerp(0.05, -0.42, j), 0.62 * hop(j, 0, 1) - 0.03 + 0.1 * j, 0.32); fish.rotation.set(0, Math.PI, lerp(1, -1, j))
    },
    focus: 0.14, look: [0, 0.6, 0], photo: 3, walk: [[0, 2, 44]],
  })
}
