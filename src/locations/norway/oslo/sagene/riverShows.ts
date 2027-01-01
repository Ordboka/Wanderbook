import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type place from './location'
import type { World3D } from '@/engine/world'
import type { inhabitants } from './inhabitants'

export function riverShows({ kit, root, sound, sparks, secret, act, every, night }: World3D<keyof typeof place.secrets>, context: ReturnType<typeof inhabitants>) {
  const { gorge, H, bank, tone, low, show, cx, cz, px, pz, sx, sz, ax, H2, az } = context
  // ---------- the saw ----------
  const yard = kit.live(gorge, -2.35, 0, 1.55), wheel = kit.live(yard, 0.85, 0.72, -0.35), wood = '#8a6a4c'
  kit.house(yard, '#8f6a48', -0.35, -0.3, { w: 1, d: 0.9, h: 0.7, roof: '#5b4a3e', door: false, chimney: false })
  for (const z of [-0.12, 0.12]) kit.ring(wheel, wood, 0.66, 0.04, 0, 0, z)
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, p = kit.box(wheel, i % 2 ? '#a07c58' : wood, 0.26, 0.04, 0.3, 0, 0, 0); p.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0); p.rotation.z = a; if (i < 5) kit.rod(wheel, wood, [Math.cos(a) * 0.64, Math.sin(a) * 0.64, 0], [-Math.cos(a) * 0.64, -Math.sin(a) * 0.64, 0], 0.025) }
  const bench = kit.live(yard, -0.35, 0, 0.75); kit.box(bench, wood, 1.3, 0.16, 0.4)
  const blade = kit.live(bench, 0, 0.26, 0); kit.disk(blade, '#d5dce2', 0.27, 0.025, 0, 0, -0.0125, 0.27, 18).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.cone(blade, '#d5dce2', 0.05, 0.09, Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0, 4).rotation.z = a - Math.PI / 2 }
  const log = kit.live(bench, -0.75, 0.29, 0); kit.rod(log, '#7a5236', [-0.4, 0, 0], [0.4, 0, 0], 0.13); for (const x of [-0.4, 0.4]) kit.rod(log, '#e6c08a', [x - 0.006, 0, 0], [x + 0.006, 0, 0], 0.125)
  const planks = Array.from({ length: 5 }, (_, i) => { const p = kit.live(bench, 0.75, 0.2, 0); kit.box(p, i % 2 ? '#e6c08a' : '#dcb277', 0.8, 0.045, 0.24); return p })
  secret('saw', yard, {
    seconds: 6,
    cues: [[0.2, () => sound.glide(70, 190, { dur: 1, type: 'sawtooth', vol: 0.06 })], [1.2, () => { sound.glide(900, 1500, { dur: 1.7, type: 'sawtooth', vol: 0.045 }); sound.hiss({ from: 3000, to: 2200, dur: 1.7, vol: 0.12 }) }], ...Array.from({ length: 8 }, (_, i): [number, () => void] => [1.3 + i * 0.2, () => sparks.burst(bench.localToWorld(new T.Vector3(0, 0.35, 0)), { n: 7, colors: ['#e6c08a', '#f4dcae'], up: 1.6, size: 0.03 })]), ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [3 + i * 0.2, () => sound.note(60 + i * 3, { voice: 'wood', dur: 0.15 })])],
    play(t) {
      wheel.rotation.z = -7 * ramp(t, 0, 6) * 2; blade.rotation.z = -t * 24 * hold(t, 0.2, 1, 4.6, 5.6)
      const k = part(t, 1.2, 2.9), back = t > 5.2
      log.visible = k < 1 || back; log.position.x = back ? -0.75 : lerp(-0.75, 0.2, k); log.scale.setScalar(back ? Math.max(0.01, part(t, 5.2, 5.8)) : 1)
      planks.forEach((p, i) => { const f = part(t, 2.9 + i * 0.2, 3.4 + i * 0.2); p.visible = t > 2.9 + i * 0.2 && t < 5.4; p.position.set(lerp(0.2, 1.1, f), lerp(0.24, i * 0.05, f) + 0.55 * hop(f, 0, 1), 0.02 * i) })
    },
    idle(t) { wheel.rotation.z = -t * 0.5 },
    focus: 0.27, photo: 2.4,
  })

  // ---------- the hens ----------
  const coop = kit.live(gorge, 2.15, 0, -0.15), home = kit.live(coop)
  coop.rotation.y = -0.35
  kit.house(home, '#b03a2c', 0, 0, { w: 0.95, d: 0.85, h: 0.58, roof: '#a85a42', trim: '#fff6df' })
  const lovisa = kit.person(coop, 0.45, 0, 0.75, { coat: '#4f6f8f', hair: '#c9c3b5', size: 1.1 }); kit.cone(lovisa.g, '#4f6f8f', 0.14, 0.26); kit.ball(lovisa.head, '#c8372d', 0.092, 0, 0.09, -0.02, 0.08)
  const hens = Array.from({ length: 9 }, (_, i) => { const g = kit.live(coop), c = ['#fffaf0', '#b5713a', '#fffaf0'][i % 3]; kit.ball(g, c, 0.1, 0, 0.13, 0, 0.09, 0.08); kit.ball(g, c, 0.05, 0.09, 0.23, 0); kit.ball(g, c, 0.05, -0.1, 0.19, 0, 0.07, 0.03); kit.cone(g, '#f0a63a', 0.018, 0.05, 0.13, 0.22, 0, 5).rotation.z = -Math.PI / 2; kit.ball(g, '#d8323f', 0.024, 0.085, 0.285, 0); for (const s of [-1, 1]) kit.rod(g, '#f0a63a', [0, 0, s * 0.03], [0, 0.07, s * 0.03], 0.008); return g })
  const peck = (t: number) => hens.forEach((g, i) => { const out = i < 2; g.visible = out; g.position.set(-0.75 - i * 0.25, 0, 0.55 + i * 0.3); g.rotation.set(0, i * 2 + 0.3 * Math.sin(t + i), -0.7 * Math.max(0, Math.sin(t * 5 + i * 2)) * (Math.sin(t * 0.8 + i) > 0 ? 1 : 0)) })
  secret('hens', coop, {
    seconds: 6.5,
    cues: [...Array.from({ length: 12 }, (_, i): [number, () => void] => [0.5 + i * 0.32, () => { sound.glide(520 + 90 * (i % 3), 760, { dur: 0.09, type: 'square', vol: 0.03 }); if (i % 4 === 3) sound.glide(700, 1100, { dur: 0.25, type: 'square', vol: 0.035 }) }]), [0.8, () => sparks.burst(coop.localToWorld(new T.Vector3(-0.2, 0.5, 0.6)), { n: 40, colors: ['#ffffff', '#fff3dc', '#d9a06a'], up: 1.8, gravity: 1.2, life: 2 })]],
    play(t) {
      if (t === 0) { peck(0); lovisa.g.visible = false; home.scale.set(1, 1, 1); home.rotation.z = 0; return }
      home.rotation.z = 0.05 * Math.sin(t * 40) * hold(t, 0.05, 0.2, 0.7, 0.9); home.scale.y = 1 + 0.1 * boing(t, 0.8, 18, 4)
      hens.forEach((g, i) => { const k = part(t, 0.8 + i * 0.09, 1.7 + i * 0.09), a = 0.7 + i * 0.55 + (t - 1.6) * 1.5 * (i % 2 ? 1 : 0.8), r = 0.95 + 0.4 * dice(i), away = ramp(t, 5.4, 6.3); g.visible = k > 0 && away < 1; g.position.set(lerp(-0.2, Math.cos(a) * r, k) * (1 - away), 0.9 * hop(k, 0, 1) + (k === 1 ? 0.12 * Math.abs(Math.sin(t * 11 + i)) : 0), lerp(0.4, 0.35 + Math.sin(a) * r * 0.75, k) * (1 - away)); g.rotation.set(0, -a - Math.PI / 2, 0) })
      lovisa.g.visible = t > 1.2 && t < 6; lovisa.g.scale.setScalar(Math.max(0.01, 1.1 * pop(part(t, 1.2, 1.6)) * (1 - ramp(t, 5.6, 6)))); lovisa.armL.rotation.z = -2 - 0.6 * Math.sin(t * 14); lovisa.armR.rotation.z = 2 - 0.6 * Math.sin(t * 14); lovisa.g.rotation.y = 0.5 * Math.sin(t * 5)
    },
    idle: peck, focus: 0.23, photo: 2.4,
  })

  // ---------- the factory girls ----------
  // Beierbrua crosses just above the big fall.
  const span = kit.live(gorge, 0, H + 0.12, -1.75)
  for (const s of [-1, 1]) { kit.box(gorge, '#8f8b84', 0.4, 0.36, 0.78, s * 1.58, H, -1.75); kit.box(gorge, '#a39a8c', 0.3, 0.18, 0.7, s * 1.92, H, -1.75) }
  for (let i = 0; i < 15; i++) { const k = (i - 7) / 7; kit.box(span, i % 2 ? '#a07c58' : '#8f6d4c', 0.24, 0.07, 0.75, k * 1.7, 0.28 + 0.22 * (1 - k * k), 0) }
  for (const z of [-0.36, 0.36]) kit.tube(span, '#6e4a36', [-1, -0.5, 0, 0.5, 1].map((k): [number, number, number] => [k * 1.75, 0.68 + 0.22 * (1 - k * k), z]), 0.028)
  const looks = [['#c8553d', '#6d4630'], ['#4f7f9f', '#e0b04a'], ['#e2a63c', '#3b2a26'], ['#6f9e5b', '#a8562e']], metal = '#6f7f72'
  const deckY = (x: number) => 0.35 + 0.22 * (1 - (x / 1.7) ** 2)
  const girls = looks.map(([c, hair], i) => { const x = -0.42 + i * 0.28, g = kit.live(span, x, deckY(x), 0), make = (coat: string, h: string, skin: string) => { const p = kit.person(g, 0, 0, 0, { coat, trousers: coat, hair: h, skin, size: 1.12 }); kit.cone(p.g, coat, 0.14, 0.27); kit.ball(p.head, h, 0.045, 0, 0.17, -0.04); return p }; return { g, x, cold: make(metal, metal, metal), warm: make(c, hair, '#f0c09a') } })
  secret('girls', span, {
    seconds: 7,
    cues: [[0.2, () => { sound.glide(480, 520, { dur: 1.1, type: 'sawtooth', vol: 0.06 }); sound.hiss({ from: 2400, to: 2000, dur: 1.1, vol: 0.1 }) }], [1.2, () => { sound.tune('72 74 76 72 79:2 76:2', { bpm: 330, voice: 'glass' }); sparks.burst(span.localToWorld(new T.Vector3(0, 1, 0)), { n: 30 }) }], ...Array.from({ length: 11 }, (_, i): [number, () => void] => [1.8 + i * 0.36, () => sound.note(i % 2 ? 52 : 55, { voice: 'wood', dur: 0.1 })])],
    play(t) {
      const on = t > 1.2 && t < 6.5
      girls.forEach((g, i) => {
        g.cold.g.visible = !on; g.warm.g.visible = on
        const k = ramp(t, 1.7, 3.5) - ramp(t, 4.4, 6.2), x = g.x + k * 0.85 * Math.sign(3.95 - t)
        const walking = (t > 1.7 && t < 3.5) || (t > 4.4 && t < 6.2)
        g.g.position.set(x, deckY(x) + (walking ? 0.05 * Math.abs(Math.sin(t * 8.7 + i)) : 0), 0)
        g.warm.g.rotation.y = walking ? (t < 4 ? Math.PI / 2 : -Math.PI / 2) : TAU * ramp(t, 3.5, 4.3)
        g.warm.walk(t * 8.7 + i * Math.PI, walking ? 0.7 : 0)
        if (!walking) { g.warm.armL.rotation.z = -1.3; g.warm.armR.rotation.z = 1.3 } else g.warm.armL.rotation.z = g.warm.armR.rotation.z = 0
      })
      if (t > 3.9 && t < 4.4) girls.forEach((g) => (g.g.position.x = g.x + 0.85))
    },
    focus: 0.24, look: [0, 0.6, 0], photo: 1.7,
  })

  // ---------- the salmon ----------
  const pool = kit.live(gorge, 0.25, 0, 0.3), fish = kit.live(pool), fin = kit.live(fish, -0.3, 0, 0)
  kit.ball(fish, '#8fa3ad', 0.32, 0, 0, 0, 0.115, 0.075); kit.ball(fish, '#f2a08a', 0.28, 0.01, -0.035, 0, 0.085, 0.065); kit.cone(fin, '#7c8f9a', 0.12, 0.17, -0.02, -0.08, 0, 4).scale.z = 0.2; kit.cone(fish, '#7c8f9a', 0.05, 0.1, 0, 0.09, 0, 4); for (const s of [-1, 1]) kit.ball(fish, '#1c1b26', 0.016, 0.23, 0.025, s * 0.05)
  const rings = kit.live(pool, 0, 0.05, 0); kit.ring(rings, '#e8f7fa', 0.3, 0.015).rotation.x = Math.PI / 2
  const wet = () => { sound.hiss({ from: 1700, to: 350, dur: 0.45, vol: 0.18 }); sparks.burst(fish.getWorldPosition(new T.Vector3()), { n: 22, colors: ['#ffffff', '#a9ddec'], up: 1.9 }) }
  secret('salmon', pool, {
    seconds: 6.5,
    cues: [[0.4, wet], [1.25, () => sound.note(43, { voice: 'wood', vol: 0.3 })], [1.8, wet], [2.4, wet], [3.6, () => { wet(); sound.tune('67 72 76 84:2', { bpm: 330, voice: 'glass' }) }]],
    play(t) {
      // One try into the rock, and one that works.
      const a = part(t, 0.4, 1.25), drop = part(t, 1.25, 1.8), b = part(t, 2.4, 3.6)
      fish.visible = (t > 0.4 && t < 1.8) || (t > 2.4 && t < 4.6)
      if (t < 2) { fish.position.set(0, lerp(1.2 * Math.sin((a * Math.PI) / 2), 0, drop ** 2), lerp(0, -1, a)); fish.rotation.set(0, Math.PI / 2, drop > 0 ? 1.4 + drop * 5 : 1.1) }
      else { fish.position.set(0, 2.9 * Math.sin(Math.min(1, b) * Math.PI * 0.72) - (t > 3.6 ? 0.65 : 0) + 0.02, lerp(0, -1.45, b) - 1.9 * part(t, 3.6, 4.6)); fish.rotation.set(0, Math.PI / 2, lerp(1.2, -0.5, b)) }
      fin.rotation.y = Math.sin(t * 24) * 0.7
      rings.visible = !fish.visible
    },
    idle(t) { const k = (t * 0.5) % 1; rings.scale.setScalar(0.3 + k * 1.3) },
    focus: 0.24, look: [0, 1.4, 0], photo: 3,
  })

  // ---------- torches ----------
  const route = ([[0.72, 1], [0.6, 1], [0.5, 1], [0.4, 1], [0.38, -1], [0.48, -1], [0.58, -1], [0.7, -1], [0.82, -1], [0.92, 1], [0.93, -1]] as const).map(([u, s]) => bank(u, s * 1.5))
  const [tx, tz] = bank(0.81, 1.5), guide = kit.person(gorge, tx, 0.04, tz, { coat: '#6d4a7e', hat: '#e9b23b', size: 1.05, turn: 0.4 }), flame = (p: T.Object3D, x: number, y: number, z: number) => { kit.rod(p, '#6e523b', [x, y - 0.3, z], [x, y, z], 0.016); const f = kit.live(p, x, y, z); kit.cone(f, kit.lit('#ff9a3c'), 0.045, 0.14); kit.cone(f, kit.lit('#ffe27a'), 0.025, 0.09); kit.halo(f, '#ff9a3c', 1.3, 0, 0.06, 0, { strength: 0.7 }); return f }
  const mine = flame(guide.g, 0.16, 0.42, 0.06); guide.armR.rotation.x = -1.2
  const others = route.map(([x, z], i) => { const g = kit.live(gorge, x, 0.04, z), f = flame(g, 0, 0.42, 0), p = kit.person(g, 0.12, 0, -0.08, { coat: tone[i % 6], hat: ['#c8553d', '#4f7f9f', '#6f9e5b'][i % 3], turn: i, size: 0.95 }); return { g, f, p } })
  every((t) => { mine.visible = night() > 0.4; mine.scale.y = 1 + 0.25 * Math.sin(t * 12) })
  secret('torches', guide.g, {
    seconds: 9, when: 'night', otherwise: '“Come back when it gets dark,” they say. “And bring good shoes.”',
    cues: [...route.map((_, i): [number, () => void] => [0.5 + i * 0.3, () => { sound.hiss({ from: 900, to: 1800, dur: 0.3, vol: 0.08 }); sound.note([60, 62, 64, 67, 69][i % 5] + (i > 4 ? 12 : 0), { voice: 'glass', vol: 0.08 }) }])],
    play(t) {
      others.forEach(({ g, f, p }, i) => { const k = pop(part(t, 0.5 + i * 0.3, 0.9 + i * 0.3)) * (1 - ramp(t, 8, 8.8)); g.visible = k > 0.02; g.scale.setScalar(Math.max(0.01, k)); f.scale.y = 1 + 0.25 * Math.sin(t * 13 + i * 2); p.g.position.y = 0.04 * Math.abs(Math.sin(t * 4 + i)) })
      guide.armR.rotation.z = 0.3 * Math.sin(t * 3) * hold(t, 0.1, 0.5, 8, 8.8)
    },
    idle(t) { guide.head.rotation.y = 0.6 * Math.sin(t * 0.8) },
    focus: 0.37, look: [-0.6, 0.3, -2.6], photo: 5.5,
  })

  // ---------- a strip of cloth or water that follows a line; one draw, colours per corner ----------
  const strip = (p: T.Object3D, line: [x: number, y: number, z: number][], width: number, stripes: number, m: T.Material) => {
    const pos: number[] = [], ix: number[] = []
    for (let j = 0; j < stripes; j++) line.forEach(([x, y, z], i) => {
      const [ax, , az] = line[Math.max(0, i - 1)], [bx, , bz] = line[Math.min(line.length - 1, i + 1)], len = Math.hypot(bx - ax, bz - az) || 1
      for (const e of [j, j + 1]) { const w = (e / stripes - 0.5) * width; pos.push(x + ((bz - az) / len) * w, y, z - ((bx - ax) / len) * w) }
    })
    // Row by row, so that the draw range can roll it out.
    for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < stripes; j++) { const a = (j * line.length + i) * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Array((pos.length / 3) * 4).fill(1), 4)); g.setIndex(ix); g.computeVertexNormals()
    const o = kit.mesh(p, g, m); o.userData.keep = true
    return { o, tint: g.attributes.color as T.BufferAttribute, rows: line.length, each: stripes * 6 }
  }

  // ---------- the mill at work ----------
  // Cotton goes in, blue cloth comes out, and when the whistle blows the cloth is a slide.
  for (const x of [-4.25, -2.8]) { kit.box(gorge, '#e8c9a4', 0.72, 0.74, 0.06, x, H, -2.54); kit.box(gorge, '#3b3436', 0.6, 0.67, 0.08, x, H, -2.54) }
  const works = kit.live(gorge, -4.25, 0, 0)
  const bales = [0, 1, 2].map(() => { const g = kit.live(works); kit.box(g, '#f3ecdc', 0.5, 0.36, 0.36); for (const x of [-0.14, 0.14]) kit.box(g, '#9a7650', 0.04, 0.375, 0.375, x, -0.005, 0); return g })
  const slope: [number, number, number][] = Array.from({ length: 34 }, (_, i) => { const z = lerp(-2.5, 0.95, i / 33), k = part(z, -1.15, 0.7); return [0, lerp(H + 0.09, 0.07, 1 - (1 - k) ** 1.6), z] })
  const cloth = strip(works, slope, 0.8, 9, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }))
  for (let i = 0; i < cloth.tint.count; i++) { const c = new T.Color(Math.floor(i / (cloth.rows * 2)) % 2 ? '#e9f0f5' : '#2f62a8'); cloth.tint.setXYZW(i, c.r, c.g, c.b, 1) }
  const roll = kit.live(works); kit.rod(roll, '#2f62a8', [-0.42, 0, 0], [0.42, 0, 0], 0.13); kit.rod(roll, '#8a6a4c', [-0.52, 0, 0], [0.52, 0, 0], 0.035)
  const onCloth = (z: number) => lerp(H + 0.09, 0.07, 1 - (1 - part(z, -1.15, 0.7)) ** 1.6)
  const shift = [['#c8553d', '#6d4630'], ['#e2a63c', '#3b2a26'], ['#6f9e5b', '#a8562e'], ['#b86a8c', '#e0b04a'], ['#f0d6a2', '#6d4630']].map(([coat, hair], i) => { const p = kit.person(works, 0, 0, 0, { coat, trousers: coat, hair, size: 1.25 }); kit.cone(p.g, coat, 0.14, 0.27); kit.ball(p.head, '#fff6df', 0.093, 0, 0.1, -0.03, 0.07); return { p, end: [[-0.42, 1.85], [0, 1.9], [0.44, 1.4], [-0.44, 1.35], [0.02, 1.38]][i] } })
  let puff = 0
  act('mill', works, {
    seconds: 10,
    cues: [
      ...[0.5, 1, 1.5].map((s): [number, () => void] => [s + 0.35, () => sound.note(40, { voice: 'wood', vol: 0.25, dur: 0.12 })]),
      ...Array.from({ length: 15 }, (_, i): [number, () => void] => [1.7 + i * 0.24, () => { sound.note(i % 2 ? 50 : 45, { voice: 'wood', dur: 0.07, vol: 0.16 }); sound.hiss({ from: 2600, to: 1500, dur: 0.1, vol: 0.05 }) }]),
      [5.3, () => { sound.glide(560, 640, { dur: 0.9, type: 'sawtooth', vol: 0.06 }); sound.hiss({ from: 2600, to: 2200, dur: 0.9, vol: 0.12 }); sparks.burst(gorge.localToWorld(new T.Vector3(-5.75, H + 3.5, -3.6)), { n: 24, colors: ['#ffffff', '#dfe4e8'], up: 1.8, gravity: -0.1, life: 1.6 }) }],
      ...[0, 1, 2, 3, 4].map((i): [number, () => void] => [6.1 + i * 0.35, () => { sound.glide(1000 + i * 90, 380, { dur: 0.6, vol: 0.05 }); sound.note(64 + [0, 3, 5, 8, 12][i], { voice: 'glass', delay: 0.75, vol: 0.09 }) }]),
    ],
    play(t, dt) {
      const on = t > 0 && t < 9.8, out = ramp(t, 2, 5), away = ramp(t, 9, 9.7)
      bales.forEach((b, i) => { const a = 0.5 + i * 0.5, k = part(t, a, a + 0.6); b.visible = t > 0 && k < 1; b.position.set(lerp(1.75 + i * 0.12, 1.45, k), H + 0.05 + 0.5 * hop(k, 0, 1) + (i === 2 && k === 0 ? 0.36 : 0), lerp(i === 1 ? -1.35 : -1.75, -2.55, k)); b.scale.setScalar(1 - 0.35 * k) })
      cloth.o.visible = on && out > 0.02 && away < 1; cloth.o.geometry.setDrawRange(Math.floor(away * (cloth.rows - 1)) * cloth.each, Math.max(0, Math.floor(out * (cloth.rows - 1)) - Math.floor(away * (cloth.rows - 1))) * cloth.each)
      const z = lerp(-2.5, 0.95, out); roll.visible = on && out > 0.02 && away < 1; roll.position.set(0, onCloth(z) + 0.13, z); roll.rotation.x = out * 26
      shift.forEach(({ p, end }, i) => {
        const a = 5.7 + i * 0.35, walk = part(t, a, a + 0.4), s = part(t, a + 0.4, a + 1.15), run = part(t, a + 1.15, a + 1.6), zz = s === 0 ? lerp(-2.4, -1.2, walk) : lerp(-1.2, 0.85, s ** 1.4)
        p.g.visible = on && walk > 0 && away < 1
        p.g.position.set(end[0] * run, onCloth(zz) + 0.3 * hop(run, 0, 1) - (s > 0 && run === 0 ? 0.12 : 0) + (run === 1 ? 0.09 * Math.abs(Math.sin(t * 9 + i)) : 0), lerp(zz, end[1], run)); p.g.scale.setScalar(Math.max(0.01, 1.25 * (1 - away)))
        const sit = s > 0 && run < 0.5
        if (sit) { p.legL.rotation.x = p.legR.rotation.x = -1.3; p.g.rotation.x = -0.35 } else { p.g.rotation.x = 0; p.walk(t * 16, run < 1 ? 0.7 : 0) }
        p.armL.rotation.z = sit || run === 1 ? -2.6 + 0.3 * Math.sin(t * 12 + i) : 0; p.armR.rotation.z = -p.armL.rotation.z
      })
      if (on && t > 1.5 && t < 5.4 && (puff += dt) > 0.13) { puff = 0; sparks.burst(gorge.localToWorld(new T.Vector3(-5.75, H + 3.5, -3.6)), { n: 3, colors: ['#6d6a70', '#8c898e'], up: 1.1, speed: 0.35, gravity: -0.15, life: 1.7, size: 0.13 }) }
    },
    focus: 0.28, look: [0.6, 1.7, -0.9],
  })

  // ---------- the river in the colour of the day ----------
  const dye = kit.live(gorge, 0, 0, -0.7), dyes = ['#2456b8', '#d62f45', '#f2b61c'].map((c) => new T.Color(c))
  const course: [number, number, number][] = [...Array.from({ length: 12 }, (_, i): [number, number, number] => [lerp(0.2, 0, i / 11), H + 0.062, lerp(-3.4, -0.25, i / 11)]), [0, H + 0.06, 0.1], ...Array.from({ length: 7 }, (_, i): [number, number, number] => [0, lerp(H, 0.08, i / 6), 0.115 + i * 0.006])]
  for (let i = 0; i < 30; i++) { const v = low.getPointAt(0.04 + (i / 29) * 0.95); course.push([v.x, 0.055, v.z + 0.7]) }
  const tint = strip(dye, course, 1.68, 1, new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.3, side: T.DoubleSide }))
  const travel = course.map((_, i) => course.slice(1, i + 1).reduce((d, p, k) => d + Math.hypot(...p.map((v, a) => v - course[k][a])), 0))
  const dyer = kit.person(dye, -1.62, H + 0.02, -0.5, { coat: '#4f7f9f', hat: '#e9b23b', size: 1.35, turn: Math.PI / 2 }), vat = kit.live(dye, -1.3, H + 0.35, -0.42), brew = dyes.map((c) => { const g = kit.live(vat); kit.disk(g, `#${c.getHexString()}`, 0.27, 0.05, 0, 0.36, 0); return g })
  kit.disk(vat, '#8a6a4c', 0.24, 0.38, 0, 0, 0, 0.31); for (const y of [0.08, 0.27]) kit.ring(vat, '#4b4a50', 0.265 + y * 0.12, 0.018, 0, y, 0).rotation.x = Math.PI / 2
  const ducks = dyes.map((c) => {
    const g = kit.live(dye), coat = (color: string) => { const b = kit.live(g); kit.ball(b, color, 0.3, 0, 0.12, 0, 0.19, 0.21); kit.ball(b, color, 0.15, 0.22, 0.42, 0); kit.rod(b, color, [0.17, 0.15, 0], [0.21, 0.36, 0], 0.09); kit.cone(b, color, 0.12, 0.24, -0.25, 0.16, 0, 6).rotation.z = 0.9; for (const s of [-1, 1]) kit.ball(b, color, 0.18, -0.04, 0.16, s * 0.19, 0.11, 0.05); return b }
    kit.ball(g, '#f08a24', 0.1, 0.4, 0.4, 0, 0.03, 0.07); for (const s of [-1, 1]) kit.ball(g, '#1c1b26', 0.022, 0.32, 0.47, s * 0.085)
    return { g, clean: coat('#ffffff'), dyed: coat(`#${c.getHexString()}`) }
  })
  const seen = new T.Color(), start = [0.7, 2.7, 4.7], quack = (d = 0) => { sound.glide(420, 250, { dur: 0.13, type: 'sawtooth', vol: 0.07, delay: d }) }
  act('falls', dye, {
    seconds: 11,
    cues: [
      ...start.flatMap((s, i): [number, () => void][] => [[s, () => { sound.hiss({ from: 600, to: 1500, dur: 0.7, vol: 0.14 }); sound.note([60, 64, 67][i], { voice: 'glass' }) }], [s + 1.75, () => { sound.hiss({ from: 1700, to: 350, dur: 0.5, vol: 0.2 }); quack(0.2); sparks.burst(gorge.localToWorld(new T.Vector3(0, 0.3, 0)), { n: 34, colors: [`#${dyes[i].getHexString()}`, '#ffffff'], up: 2.2 }) }]]),
      [7.6, () => { quack(); quack(0.25); quack(0.4) }],
      [8.7, () => { sound.hiss({ from: 900, to: 3000, dur: 0.6, vol: 0.12 }); ducks.forEach(({ g }, i) => sparks.burst(g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0)), { n: 30, colors: [`#${dyes[i].getHexString()}`], up: 2 })); sound.tune('72 76 79', { bpm: 320, voice: 'glass', delay: 0.3 }) }],
    ],
    play(t) {
      const on = t > 0, busy = t < 6.7
      tint.o.visible = on
      // Every stretch of water shows what was poured in upstream a moment ago.
      for (let r = 0; r < tint.rows; r++) {
        const then = t - 0.25 - Math.abs(travel[r] - 2.3) / 3.4 * (travel[r] < 2.3 ? 1.6 : 1), a = travel[r] < 2.3 ? 0 : hold(then, start[0], start[0] + 0.35, 7, 7.7)
        seen.copy(dyes[0]).lerp(dyes[1], ramp(then, start[1], start[1] + 0.4)).lerp(dyes[2], ramp(then, start[2], start[2] + 0.4))
        for (const k of [0, 1]) tint.tint.setXYZW(r * 2 + k, seen.r, seen.g, seen.b, a * 0.86)
      }
      tint.tint.needsUpdate = true
      const tip = Math.max(...start.map((s) => hold(t, s - 0.4, s, s + 0.9, s + 1.4))), pop1 = ramp(t, 0, 0.25) * (1 - ramp(t, 7.4, 7.8))
      show(vat, pop1); show(dyer.g, pop1, 1.35); vat.rotation.z = -1.5 * tip; vat.position.y = H + 0.12 + 0.3 * tip
      brew.forEach((b, i) => (b.visible = busy ? (t < 2.2 ? i === 0 : t < 4.2 ? i === 1 : i === 2) : i === 2))
      dyer.armL.rotation.x = dyer.armR.rotation.x = -1.2 - 0.6 * tip; dyer.g.rotation.x = 0.25 * tip
      ducks.forEach(({ g, clean, dyed }, i) => {
        const a = start[i] + 0.2, swim = part(t, a - 0.9, a + 0.9), fall = part(t, a + 0.9, a + 1.55), off = ramp(t, a + 1.7, a + 2.9), end = [-0.62, 0.08, 0.75][i], shake = hold(t, 8.6, 8.7, 9.1, 9.3), dive = ramp(t, 10.1, 10.7)
        g.visible = (i === 0 || swim > 0) && dive < 1; dyed.visible = t > a + 1.5 && t < 8.9; clean.visible = !dyed.visible
        g.position.set(lerp(lerp(0.2, 0, swim), end, off), fall === 0 ? H : lerp(H, 0, fall ** 2) + 0.12 * Math.abs(boing(t, a + 1.55, 9, 2.5)) + 0.02 * Math.sin(t * 3 + i) - 0.5 * dive, lerp(lerp(-3.4, -0.1, swim), 0.42, part(fall, 0, 0.5)) + off * [1.3, 1.75, 1.25][i])
        const gaze = t > 7.3 && t < 8.6 ? 0.8 * Math.sin((t - 7.3) * 5) * (i === 1 ? 1 : i ? 0.6 : -0.6) : 0
        g.rotation.set(shake * 0.35 * Math.sin(t * 38), -Math.PI / 2 + 0.25 + gaze, fall > 0 && fall < 1 ? -1.1 * Math.sin(fall * Math.PI) : -1.2 * dive); g.scale.setScalar(0.95)
      })
    },
    focus: 0.27, look: [0, 1.9, 0.2],
  })

  // ---------- the church: a big organ, and somebody to feed it with air ----------
  const loft = kit.live(root, cx - 0.4, H, cz + 2.9), oak = '#7a4f35'; loft.rotation.y = -0.26
  kit.box(loft, oak, 1.6, 0.42, 0.42, 0, 0, -0.1); kit.box(loft, '#5a3826', 1.7, 0.06, 0.5, 0, 0.42, -0.1); kit.box(loft, '#fff6df', 0.6, 0.03, 0.14, 0, 0.3, 0.17); kit.box(loft, '#241d2b', 0.6, 0.035, 0.05, 0, 0.3, 0.13)
  for (const x of [-0.82, 0.82]) { kit.box(loft, oak, 0.1, 1.05, 0.3, x, 0.42, -0.1); kit.cone(loft, '#d9a53c', 0.09, 0.22, x, 1.47, -0.1, 4) }
  const pipes = Array.from({ length: 9 }, (_, i) => { const g = kit.live(loft, -0.64 + i * 0.16, 0.48, -0.1), h = 0.75 + 0.16 * Math.abs(i - 4) + (i % 2 ? 0 : 0.05); kit.disk(g, i % 2 ? '#d5dce2' : '#c3ccd4', 0.068, h, 0, 0.12, 0, 0.068, 12); kit.cone(g, '#9aa5b0', 0.068, 0.14, 0, 0.12, 0, 12).rotation.x = Math.PI; kit.box(g, '#3a4048', 0.06, 0.05, 0.02, 0, 0.2, 0.066); return g })
  const bellows = kit.live(loft, -1.25, 0, 0.05), lid = kit.live(bellows, 0, 0.1, 0); kit.box(bellows, oak, 0.5, 0.1, 0.5); kit.box(bellows, '#5a3826', 0.3, 0.08, 0.1, 0.32, 0.1, -0.1); const folds = kit.live(bellows, 0, 0.1, 0); for (let i = 0; i < 4; i++) kit.box(folds, i % 2 ? '#e8c9a4' : '#b98a5c', 0.46 - 0.05 * (i % 2), 0.25, 0.46 - 0.05 * (i % 2), 0, i * 0.25, 0); kit.box(lid, oak, 0.5, 0.06, 0.5)
  const player = kit.person(loft, 0, 0.12, 0.45, { coat: '#2b2a3a', hair: '#e8e4da', size: 1.3, turn: Math.PI }), boy = kit.person(bellows, 0, 0, 0, { coat: '#c8553d', hair: '#e0b04a', hat: '#4f7f9f', size: 1.2 })
  const hymn: [number, number][] = [[65, 1], [65, 0.5], [65, 0.5], [67, 1], [64, 0.5], [65, 1], [69, 1], [69, 0.5], [69, 0.5], [70, 1], [67, 0.5], [69, 1]]
  let when = 1
  const keys = hymn.map(([n, d]) => { const k = { n, at: when, d: d * 0.44 }; when += k.d; return k })
  let flakes = 0
  act('church', loft, {
    seconds: 10.5,
    cues: [
      ...keys.map(({ n, at, d }): [number, () => void] => [at, () => { sound.note(n, { voice: 'organ', dur: d * 1.05, vol: 0.13 }); sound.note(n - 12, { voice: 'organ', dur: d, vol: 0.07 }) }]),
      [when, () => { sound.glide(523, 90, { dur: 1.5, vol: 0.12 }); sound.glide(349, 60, { dur: 1.6, type: 'triangle', vol: 0.1 }) }],
      ...[7.1, 7.4, 7.7].map((s): [number, () => void] => [s, () => { sound.note(38, { voice: 'wood', vol: 0.25 }); sound.hiss({ from: 400, to: 1200, dur: 0.25, vol: 0.12 }) }]),
      [8.1, () => { for (const n of [41, 53, 60, 65, 69, 72, 77]) sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.09 }); sparks.burst(loft.localToWorld(new T.Vector3(0, 1.7, 0)), { n: 60, colors: ['#ffd76a', '#ffffff', '#d5dce2'], up: 3 }) }],
    ],
    play(t, dt) {
      show(loft, t === 0 ? 0 : pop(part(t, 0, 0.5)) * (1 - ramp(t, 10, 10.4)))
      const sad = hold(t, when, when + 1.3, 7.1, 8.05), grand = hold(t, 8.05, 8.25, 9.6, 10)
      const now = keys.find((k) => t >= k.at && t < k.at + k.d)
      pipes.forEach((p, i) => { const mine = now && Math.abs(i - (now.n - 63)) < 1.2; p.position.y = 0.48 + (mine ? 0.2 * Math.sin((Math.PI * (t - now.at)) / now.d) : 0) + grand * (0.24 + 0.05 * Math.sin(t * 40 + i)); p.scale.y = 1 - 0.45 * sad + 0.2 * grand; p.rotation.z = -sad * (i - 4) * 0.13; p.rotation.x = 0.5 * sad })
      // Three jumps, or no music.
      const beat = t < when ? Math.abs(Math.sin(t * 5.5)) * (t > 0.4 ? 1 : 0) : t > 7 && t < 8 ? Math.abs(Math.sin(((t - 7.1) * Math.PI) / 0.3)) : grand * Math.abs(Math.sin(t * 8)), air = t < when ? 0.75 : lerp(0.75, 0.2, sad)
      folds.scale.y = 0.55 * air * (1 - 0.2 * beat); lid.position.y = 0.1 + folds.scale.y; boy.g.position.y = lid.position.y + 0.06 + 0.32 * beat * (1 - sad)
      const tired = hold(t, when + 0.1, when + 0.5, 6.7, 6.95); boy.legL.rotation.x = boy.legR.rotation.x = -1.4 * tired; boy.g.position.y -= 0.17 * tired; boy.head.rotation.x = 0.55 * tired; boy.armL.rotation.z = -2.4 * beat; boy.armR.rotation.z = 2.4 * beat
      const cross = hold(t, when + 0.7, when + 1, 6.9, 7.3); player.g.rotation.y = Math.PI + 1.9 * -cross; player.armL.rotation.x = player.armR.rotation.x = -1.35 - 0.25 * Math.sin(t * 15) * (1 - cross); player.armL.rotation.z = -1.6 * cross; player.armR.rotation.z = 1.2 * cross
      player.g.position.set(0, 0.12 + 0.5 * hop(t, 8.1, 8.6), 0.45 + 0.45 * ramp(t, 8.1, 8.6)); player.g.rotation.x = -0.25 * grand; player.head.rotation.x = 0.2 * Math.sin(t * 7) * (1 - sad)
      if (t > 0 && t < 9.5 && (flakes += dt) > 0.035) { flakes = 0; sparks.burst([cx + (Math.random() - 0.5) * 4.6, H + 4.6, cz + 1.4 + (Math.random() - 0.5) * 4], { n: 2, spread: 0.6, colors: ['#ffffff'], up: 0, speed: 0.25, gravity: 0.28, life: 3.8, size: 0.095 }) }
    },
    focus: 0.27, look: [0.1, 2, 0],
  })

  // ---------- paper from trousers ----------
  const papery = kit.live(root, px, H, pz), hut = kit.live(papery, 0.5, 0, -0.5)
  papery.rotation.y = -0.15
  kit.house(hut, '#d9c39a', 0, 0, { w: 0.95, d: 0.75, h: 0.62, roof: '#7d4a3c', door: false })
  const tub = kit.live(papery, 0.5, 0, 0.35); kit.disk(tub, '#8a6a4c', 0.34, 0.36, 0, 0, 0, 0.38); kit.disk(tub, '#f1ead8', 0.35, 0.02, 0, 0.345, 0); kit.ring(tub, '#4b4a50', 0.375, 0.02, 0, 0.27, 0).rotation.x = Math.PI / 2
  const stamps = [-0.13, 0.13].map((x) => { const g = kit.live(tub, x, 0.55, 0); kit.rod(g, '#8a6a4c', [0, 0, 0], [0, 0.55, 0], 0.035); kit.box(g, '#5b4a3e', 0.2, 0.16, 0.24, 0, -0.08, 0); return g })
  ;['#c8553d', '#e2a63c', '#6f9e5b', '#b86a8c', '#4f7f9f', '#fff6df'].forEach((c, i) => { const b = kit.ball(papery, c, 0.17, 1.1 + 0.16 * (i % 3), 0.09 + 0.13 * (i > 2 ? 1 : 0), 0.35 + 0.13 * (i % 2), 0.1, 0.14); b.rotation.y = i })
  for (const x of [-1.3, -0.15]) kit.rod(papery, '#7a5a42', [x, 0, -0.1], [x, 0.95, -0.1], 0.025); kit.rod(papery, '#fff6df', [-1.3, 0.9, -0.1], [-0.15, 0.9, -0.1], 0.01)
  const slacks = kit.live(papery); kit.box(slacks, '#2f62a8', 0.3, 0.12, 0.09, 0, -0.12, 0); for (const s of [-1, 1]) kit.box(slacks, '#2f62a8', 0.13, 0.4, 0.09, s * 0.085, -0.5, 0); kit.box(slacks, '#e2a63c', 0.31, 0.03, 0.1, 0, -0.03, 0)
  const owner = kit.person(papery, -0.72, 0, 0.35, { coat: '#6f9e5b', trousers: '#f6eee0', hair: '#5a3f34', size: 1.4 }); for (const s of [-1, 1]) for (const y of [-0.06, -0.12]) kit.ball(s < 0 ? owner.legL : owner.legR, '#d8323f', 0.018, 0, y, 0.037)
  const news = kit.live(papery); kit.box(news, '#f6f1e2', 0.92, 0.56, 0.02, 0, -0.28, 0); kit.sign(news, 'MY TROUSERS!', 0.13, 0, 0.18, 0.015, { bg: '#f6f1e2', ink: '#241d2b' }); for (let i = 0; i < 4; i++) for (const x of [-0.3, 0, 0.3]) if (!(x === 0 && i < 3)) kit.box(news, '#9a968c', 0.24, 0.018, 0.024, x, 0.06 - i * 0.07, 0); kit.box(news, '#2f62a8', 0.11, 0.05, 0.026, 0, 0.03, 0); for (const s of [-1, 1]) kit.box(news, '#2f62a8', 0.045, 0.15, 0.026, s * 0.032, -0.12, 0)
  secret('paper', papery, {
    seconds: 9,
    cues: [
      [0.4, () => sound.tune('72 74 77', { bpm: 420, voice: 'wood' })], [1.75, () => { sound.hiss({ from: 1500, to: 400, dur: 0.4, vol: 0.18 }); sparks.burst(tub.localToWorld(new T.Vector3(0, 0.45, 0)), { n: 24, colors: ['#f1ead8', '#2f62a8'], up: 1.8 }) }],
      ...Array.from({ length: 8 }, (_, i): [number, () => void] => [2.15 + i * 0.25, () => { sound.note(i % 2 ? 41 : 38, { voice: 'wood', vol: 0.26, dur: 0.12 }); sparks.burst(tub.localToWorld(new T.Vector3(0, 0.4, 0)), { n: 4, colors: ['#f1ead8'], up: 1.1 }) }]),
      [4.3, () => sound.hiss({ from: 1200, to: 4200, dur: 0.7, vol: 0.12 })], [5.6, () => sound.tune('67:.5 67:.5 67:.5 63:2', { bpm: 260, voice: 'brass', vol: 0.09 })],
    ],
    play(t) {
      const go = part(t, 0.5, 1.75), back = ramp(t, 8.3, 8.8)
      slacks.visible = go < 1 || back > 0; slacks.scale.setScalar(back > 0 ? back : 1)
      // They walk off on their own.
      const free = back > 0 ? 0 : go; slacks.position.set(lerp(-0.72, 0.5, free), 0.9 + 0.85 * hop(free, 0, 1) - 0.1 * free, lerp(-0.1, 0.35, free)); slacks.rotation.set(0, 0, free > 0 && free < 1 ? 0.5 * Math.sin(t * 13) : 0)
      stamps.forEach((s, i) => (s.position.y = 0.55 - 0.18 * Math.max(0, Math.sin((t - 2.02) * 12.5 + i * Math.PI)) * hold(t, 2, 2.1, 4, 4.2)))
      const f = part(t, 4.3, 5.4); news.visible = f > 0 && back < 1; news.position.set(lerp(0.5, -0.72, f), lerp(0.4, 0.38, f) + 0.9 * hop(f, 0, 1), lerp(0.4, 0.62, f)); news.rotation.set(0, TAU * f, 0.1 * Math.sin(t * 9) * (f < 1 ? 1 : 0)); news.scale.setScalar(Math.max(0.01, Math.min(1, f * 2) * (1 - back)) * 1.3)
      const got = f === 1 && back === 0, panic = hold(t, 1.2, 1.4, 4.9, 5.3)
      owner.armL.rotation.set(got ? -1.3 : 0, 0, -2.7 * panic + 0.3 * panic * Math.sin(t * 22)); owner.armR.rotation.set(got ? -1.3 : 0, 0, -owner.armL.rotation.z)
      owner.g.position.y = 0.12 * panic * Math.abs(Math.sin(t * 10)) + (got ? 0.34 * Math.abs(Math.sin((t - 5.4) * 2.6)) * (1 - ramp(t, 8, 8.3)) : 0); owner.g.rotation.y = 0.7 * hold(t, 0.6, 1.2, 4.6, 5.3); owner.head.rotation.y = got ? 0.6 * Math.sin((t - 5.4) * 3) : 0
    },
    idle(t) { slacks.position.set(-0.72, 0.9, -0.1); slacks.rotation.set(0.12 * Math.sin(t * 2), 0, 0.05 * Math.sin(t * 1.4)) },
    focus: 0.18, look: [-0.1, 0.9, 0], photo: 6,
  })

  // ---------- soap ----------
  const boilery = kit.live(root, sx, H, sz), shed = kit.live(boilery, 0.55, 0, -0.55)
  boilery.rotation.y = -0.2
  kit.house(shed, '#e9dfc4', 0, 0, { w: 1.15, d: 0.8, h: 0.75, roof: '#4f7f8f', door: false }); kit.sign(shed, 'SÅPE', 0.21, 0, 0.88, 0.47, { bg: '#4f7f8f', ink: '#ffffff' })
  kit.disk(boilery, '#6b6a70', 0.44, 0.1, -0.35, 0, 0.35); kit.lathe(boilery, '#3b3a42', [[0, 0.06], [0.32, 0.1], [0.45, 0.32], [0.43, 0.52], [0.48, 0.56]], -0.35, 0, 0.35); kit.disk(boilery, '#f4f8f4', 0.43, 0.03, -0.35, 0.48, 0.35)
  ;[0, 1, 2, 3, 4].forEach((i) => kit.box(boilery, ['#f2d98a', '#e9b7c0', '#bfe0c8'][i % 3], 0.24, 0.12, 0.16, 0.95 + 0.27 * (i < 3 ? i - 1 : i - 3.5), i < 3 ? 0 : 0.12, 0.45))
  const boiler = kit.person(boilery, -1.05, 0, 0.3, { coat: '#ffffff', trousers: '#5f7f8f', hair: '#6d4630', size: 1.35, turn: Math.PI / 2 }), paddle = kit.live(boilery, -0.75, 0.62, 0.35); kit.rod(paddle, '#a07c58', [-0.15, 0.3, 0], [0.3, -0.2, 0], 0.03); boiler.armL.rotation.x = boiler.armR.rotation.x = -1.4
  const lather = kit.live(boilery, -0.35, 0.5, 0.35); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 0.4 * Math.sqrt(i / 15); kit.ball(lather, i % 4 ? '#ffffff' : '#e3f3f7', 0.16 + 0.07 * dice(i), Math.cos(a) * q, 0.34 - q * 0.6 + 0.06 * dice(i, 2), Math.sin(a) * q) }
  const drift = [0, 1, 2, 3].map(() => { const b = kit.live(boilery); kit.ball(b, kit.glass('#d9f4ff', 0.5), 0.09); kit.ball(b, '#ffffff', 0.018, -0.03, 0.045, 0.06); return b })
  const globe = kit.live(boilery); kit.ball(globe, kit.glass('#c8efff', 0.34), 0.5); kit.ball(globe, '#ffffff', 0.05, -0.2, 0.26, 0.34, 0.08); kit.ball(globe, '#ffc4e0', 0.03, 0.24, -0.2, 0.37)
  const cat = kit.live(boilery), fur = (c: string, fluff: number) => { const g = kit.live(cat); kit.ball(g, c, 0.17 * fluff, 0, 0.16, 0, 0.11 * fluff, 0.1 * fluff); kit.ball(g, c, 0.1 * fluff, 0.17, 0.27, 0); for (const s of [-1, 1]) { kit.cone(g, c, 0.04, 0.09, 0.17, 0.33 + 0.02 * fluff, s * 0.055, 4); for (const x of [-0.1, 0.1]) kit.rod(g, c, [x, 0, s * 0.05], [x, 0.14, s * 0.05], 0.027); kit.ball(g, c === '#ffffff' ? '#3f8fc0' : '#ffd24a', 0.02, 0.255 + 0.09 * (fluff - 1), 0.29, s * 0.04) } kit.tube(g, c, [[-0.14, 0.18, 0], [-0.26, 0.26, 0], [-0.26, 0.42, 0]], 0.028 * fluff); return g }, sooty = fur('#2b2a30', 1), snowy = fur('#ffffff', 1.3)
  const simmer = (t: number) => { drift.forEach((b, i) => { const k = (t * 0.28 + i * 0.25) % 1; b.position.set(-0.35 + 0.35 * Math.sin(i * 2.3 + k * 3), 0.55 + k * 1.5, 0.35 + 0.25 * Math.cos(i * 4)); b.scale.setScalar(Math.max(0.01, k < 0.92 ? 0.5 + k : 0.01)) }); paddle.rotation.y = 0.35 * Math.sin(t * 2) }
  const rim = new T.Vector3(-0.35, 0.55, 0.35), floor = new T.Vector3(0.35, 0, 0.75)
  secret('soap', boilery, {
    seconds: 9,
    cues: [
      [0.5, () => sound.glide(700, 950, { dur: 0.25, type: 'triangle', vol: 0.08 })], [1.5, () => { sound.hiss({ from: 1500, to: 500, dur: 0.5, vol: 0.18 }); sparks.burst(boilery.localToWorld(rim.clone()), { n: 26, colors: ['#ffffff', '#d9f4ff'], up: 1.8 }) }],
      ...Array.from({ length: 9 }, (_, i): [number, () => void] => [1.8 + i * 0.17, () => sound.glide(300 + i * 60, 500 + i * 90, { dur: 0.1, vol: 0.07 })]),
      [3.4, () => sound.tune('67 71 74 79 78 74', { bpm: 190, voice: 'glass' })], [6, () => { sound.note(88, { voice: 'wood', vol: 0.2, dur: 0.08 }); sparks.burst(boilery.localToWorld(new T.Vector3(-0.15, 2.2, 0.6)), { n: 40, colors: ['#d9f4ff', '#ffc4e0', '#ffffff'], up: 1 }) }],
      [6.7, () => sound.glide(900, 620, { dur: 0.4, type: 'triangle', vol: 0.09 })],
    ],
    play(t) {
      simmer(t)
      const jump = part(t, 0.7, 1.5), up = ramp(t, 3.2, 5.6), drop = part(t, 6, 6.5), done = ramp(t, 8.4, 8.8)
      const grow = hold(t, 1.5, 3.2, 5.6, 7.2); lather.scale.set(0.75 + 0.5 * grow, 0.4 + 0.8 * grow + 0.06 * grow * Math.sin(t * 9), 0.75 + 0.5 * grow)
      globe.visible = t > 3 && t < 6; globe.scale.setScalar(Math.max(0.01, pop(part(t, 3, 3.6))))
      const bx = lerp(-0.35, -0.15, up), by = lerp(0.95, 2.2, up) + 0.05 * Math.sin(t * 3); globe.position.set(bx, by, lerp(0.35, 0.6, up)); globe.rotation.z = 0.2 * Math.sin(t * 2)
      sooty.visible = t < 1.55 || t > 8.6; snowy.visible = !sooty.visible; cat.visible = !(t > 1.5 && t < 3.1)
      if (t < 2) cat.position.copy(floor).lerp(rim, jump).setY(lerp(0, 0.4, jump) + 0.8 * hop(jump, 0, 1))
      else if (t < 6) cat.position.set(bx, by - 0.28, lerp(0.35, 0.6, up))
      else cat.position.set(lerp(-0.15, 0.35, drop), lerp(1.92, 0, drop ** 2), lerp(0.6, 0.75, drop))
      cat.rotation.set(0, t < 1.5 ? Math.PI * jump : t < 6 ? t * 1.2 : lerp(7.2, TAU - 0.7, drop), 0); cat.scale.set(1.3, 1.3 * (1 - 0.35 * boing(t, 6.5, 16, 5)), 1.3)
      if (done > 0 && t > 0) cat.scale.setScalar(1.3 * (1 - hop(done, 0, 1) * 0.9))
      boiler.head.rotation.x = -0.45 * hold(t, 3.2, 4, 6, 6.6); boiler.armL.rotation.z = -1.4 * hold(t, 6.6, 6.8, 8, 8.4); boiler.armR.rotation.z = -boiler.armL.rotation.z
    },
    idle(t) { simmer(t); cat.rotation.y = 0.25 * Math.sin(t * 0.8) },
    focus: 0.24, look: [0, 1.5, 0.3], photo: 5.6,
  })

  // ---------- the garden that came with a magazine ----------
  const plot = kit.live(root, ax, H2 + 0.02, az), page = '#fff8e8'
  plot.rotation.y = -0.2
  // The neighbours' cabins, each with its own patch.
  ;[[-2.7, 0.7], [-2.75, -0.5], [-1.15, -1.6], [0.6, -2.2], [2.5, -1.6], [2.6, 0.2], [4.2, -0.9]].forEach(([x, z], i) => { const g = kit.group(root, ax + x, H2, az + z); g.rotation.y = -0.2 + 0.3 * dice(i); kit.house(g, ['#c8553d', '#fff6df', '#6f9e8b', '#e2b84c', '#8fb0c4'][i % 5], 0, 0, { w: 0.5, d: 0.45, h: 0.32, roof: '#7d4a3c', chimney: false }); kit.box(g, '#7a5a42', 0.4, 0.04, 0.5, 0.52, 0, 0.1); for (let k = 0; k < 4; k++) kit.ball(g, ['#6fae55', '#e86a8a', '#ffc928'][(i + k) % 3], 0.07, 0.42 + 0.2 * (k % 2), 0.08, -0.05 + 0.3 * (k >> 1)) })
  for (let i = 0; i < 9; i++) for (const z of [-1, 0.95]) kit.box(plot, '#ffffff', 0.07, 0.24, 0.03, -1.2 + i * 0.3, 0, z === 0.95 && i > 2 && i < 6 ? -1 : z); kit.box(plot, '#ffffff', 2.5, 0.03, 0.02, 0, 0.13, -1)
  kit.box(plot, page, 1.15, 0.07, 1.5, 0.58, 0, 0); kit.box(plot, '#93c06c', 1.05, 0.02, 1.4, 0.56, 0.065, 0)
  const cover = kit.live(plot, 0, 0.09, 0); kit.box(cover, '#c8372d', 1.17, 0.03, 1.54, 0.58, 0.01, 0); kit.box(cover, page, 1.13, 0.012, 1.48, 0.57, -0.002, 0); kit.box(cover, '#93c06c', 1.05, 0.012, 1.4, 0.55, -0.01, 0); const title = kit.sign(cover, 'HJEMMET', 0.25, 0.58, 0.045, -0.5, { bg: '#c8372d', ink: '#ffffff' }); title.rotation.x = -Math.PI / 2
  kit.box(cover, '#f6e7c0', 0.86, 0.012, 0.8, 0.58, 0.035, 0.2); const picture = kit.cut(cover, '#c8372d', [[-0.22, -0.2], [0.22, -0.2], [0.22, 0.08], [0, 0.3], [-0.22, 0.08]], 0.012, 0.58, 0.05, 0.22); picture.rotation.x = -Math.PI / 2
  const cabin = kit.live(plot, 0.55, 0.09, -0.3); kit.house(cabin, '#e2b84c', 0, 0, { w: 0.72, d: 0.6, h: 0.45, roof: '#a85a42' }); kit.flag(cabin, 0.48, 0, 0.1, { h: 1.05 })
  const blooms = [0, 1, 2, 3].map((i) => { const g = kit.live(plot, -0.98 + i * 0.26, 0.09, -0.5 + 0.08 * (i % 2)); kit.rod(g, '#5b8f45', [0, 0, 0], [0, 0.6, 0], 0.022); kit.disk(g, '#ffc928', 0.15, 0.03, 0, 0.62, 0, 0.15, 9).rotation.x = Math.PI / 2; kit.disk(g, '#6b4428', 0.075, 0.05, 0, 0.62, 0, 0.075, 10).rotation.x = Math.PI / 2; return g })
  const grower = kit.person(plot, -0.05, 0.09, 0.35, { coat: '#4f7f9f', hat: '#f0d6a2', size: 1.25, turn: -Math.PI / 2 }), can = kit.live(grower.g, 0, 0.22, 0.2); kit.disk(can, '#5b9a63', 0.07, 0.12); kit.rod(can, '#5b9a63', [0, 0.04, 0.05], [0, 0.13, 0.16], 0.014); grower.armL.rotation.x = grower.armR.rotation.x = -1.1
  const sprout = kit.live(plot, -0.66, 0.09, 0.3); kit.ball(sprout, '#a9d47c', 0.2, 0, 0.17, 0); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const l = kit.ball(sprout, i % 2 ? '#6fae55' : '#86c166', 0.16, Math.cos(a) * 0.17, 0.13, Math.sin(a) * 0.17, 0.17, 0.05); l.rotation.y = -a + Math.PI / 2 }
  secret('garden', plot, {
    seconds: 9,
    cues: [
      [0.2, () => sound.hiss({ from: 900, to: 2800, dur: 0.6, vol: 0.14 })], ...[1.1, 1.4, 1.55, 1.7, 1.85, 2.1].map((s, i): [number, () => void] => [s, () => sound.note([60, 64, 67, 69, 72, 76][i], { voice: 'wood', vol: 0.2 })]),
      ...[2.8, 3.5, 4.2].map((s, i): [number, () => void] => [s, () => { sound.hiss({ from: 3200, to: 2400, dur: 0.5, vol: 0.08 }); sound.glide(150 + i * 50, 260 + i * 80, { dur: 0.45, type: 'triangle', vol: 0.12, delay: 0.25 }); sparks.burst(plot.localToWorld(new T.Vector3(-0.66, 0.6 + i * 0.2, 0.3)), { n: 12, colors: ['#8fd0ee'], up: 0.5 }) }]),
      [4.9, () => sound.tune('67 72 76 79:2', { bpm: 300, voice: 'brass', vol: 0.08 })], [7.9, () => { sound.hiss({ from: 2600, to: 500, dur: 0.4, vol: 0.18 }); sound.note(36, { voice: 'wood', vol: 0.3, delay: 0.35 }) }],
    ],
    play(t) {
      const fold = 1 - ramp(t, 7.4, 7.9)
      cover.rotation.z = Math.PI * hold(t, 0.2, 1, 7.8, 8.3)
      const rise = (a: number) => Math.max(0.01, (t < a ? 0 : pop(part(t, a, a + 0.45))) * fold)
      const c = rise(1.1); cabin.visible = c > 0.02; cabin.scale.set(1, c, 1); cabin.rotation.x = -1.3 * (1 - Math.min(1, c))
      blooms.forEach((b, i) => { const k = rise(1.4 + i * 0.15); show(b, k); b.rotation.z = 0.1 * Math.sin(t * 3 + i) })
      const g = rise(2.1), shoved = ramp(t, 4.2, 4.8); show(grower.g, g, 1.25); grower.g.position.set(lerp(-0.05, 0.22, shoved), 0.09 + 0.3 * hop(t, 4.4, 4.8), lerp(0.35, 0.75, shoved)); grower.g.rotation.y = lerp(-Math.PI / 2, 0, ramp(t, 4.8, 5.1)); can.visible = t < 4.8; can.rotation.x = 0.5 * Math.abs(Math.sin((t - 2.8) * 4.5)) * hold(t, 2.7, 2.8, 4.6, 4.8)
      const proud = hold(t, 4.9, 5.2, 7, 7.4); grower.armL.rotation.set(-1.1 * (1 - proud), 0, -2.6 * proud + 0.25 * proud * Math.sin(t * 12)); grower.armR.rotation.set(-1.1 * (1 - proud), 0, -grower.armL.rotation.z)
      const s = 0.45 + 0.55 * ramp(t, 3, 3.4) + 0.6 * ramp(t, 3.7, 4.1) + 0.45 * ramp(t, 4.4, 4.8) + 0.08 * boing(t, 4.8, 16, 3); show(sprout, rise(1.85), s)
    },
    focus: 0.21, look: [0, 0.65, 0], photo: 6,
  })
}
