// The upper valley: skiing at Hovden, the tune at Bykle, Evil Åsmund's storehouse, and an argument in Valle.
import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { doll, face, limb, show } from '../../more-romsdal/parts'
import { bubble, size, spot } from '../arendal/models'
import { height, slope, spots } from './land'
import { FAR, black, imp, loft, log, reach, silver, stage, stone, thump, type Cue, type World } from './models'

export function north(world: World) { hovden(world); fiddle(world); rygnestad(world); stev(world) }

// ---------- Hovden: how to win a race ----------
function hovden({ kit, root, sound, sparks, act, every }: World) {
  const { foot: [ax, az], top: [bx, bz] } = slope, len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, SHY = Math.atan2(-dx, -dz)
  /** A point on the hill: `u` from foot to top, `v` to the left as you look up. */
  const P = (u: number, v: number, up = 0) => { const x = ax + dx * u * len + dz * v, z = az + dz * u * len - dx * v; return new T.Vector3(x, height(x, z) + up, z) }
  const hill = kit.live(root)
  // The lift, which runs all day.
  const LIFT = 0.92, posts = [0.02, 0.35, 0.68, 1.0]
  for (const u of posts) { const p = P(u, LIFT); kit.rod(hill, '#59626b', [p.x, p.y - 0.05, p.z], [p.x, p.y + 0.42, p.z], 0.018); const [a, b] = [P(u, LIFT - 0.1), P(u, LIFT + 0.1)]; kit.rod(hill, '#59626b', [a.x, p.y + 0.42, a.z], [b.x, p.y + 0.42, b.z], 0.014) }
  for (const s of [-1, 1]) for (let i = 1; i < posts.length; i++) { const a = P(posts[i - 1], LIFT + s * 0.1), b = P(posts[i], LIFT + s * 0.1); kit.rod(hill, '#2b2f38', [a.x, P(posts[i - 1], LIFT).y + 0.42, a.z], [b.x, P(posts[i], LIFT).y + 0.42, b.z], 0.006) }
  const wire = (u: number, v: number) => { const i = Math.max(1, posts.findIndex((q) => q >= u)), a = posts[i - 1], b = posts[i], k = (u - a) / (b - a), p = P(u, LIFT + v); p.y = lerp(P(a, LIFT).y, P(b, LIFT).y, k) + 0.42; return p }
  const chairs = Array.from({ length: 10 }, (_, i) => { const g = kit.live(hill); g.rotation.y = SHY + Math.PI; kit.rod(g, '#2b2f38', [0, 0, 0], [0, -0.13, 0], 0.007); kit.box(g, '#c8372d', 0.13, 0.015, 0.05, 0, -0.145, 0.02); kit.box(g, '#c8372d', 0.13, 0.06, 0.012, 0, -0.145, -0.01); const riders = kit.live(g); for (const s of [-1, 1]) { const d = doll(kit, riders, ['#2f7fc0', '#e9b23b', '#e2453a', '#5b9a63'][(i + s + 4) % 4], { hair: '#f4efe2' }); d.scale.setScalar(0.26); d.position.set(s * 0.032, -0.17, 0.02) } return { g, riders } })
  const run = (t: number) => chairs.forEach(({ g, riders }, i) => { const k = (t * 0.03 + i / 10) % 1, up = k < 0.5, u = lerp(0.03, 0.99, up ? k * 2 : 2 - k * 2), side = k < 0.25 ? ramp(k, -0.015, 0.015) : k < 0.75 ? 1 - ramp(k, 0.485, 0.515) : ramp(k, 0.985, 1.015); g.position.copy(wire(u, lerp(-0.1, 0.1, side))); g.rotation.y = SHY + Math.PI * side; riders.visible = up && i % 3 > 0 })
  run(0); every(run)
  // Start hut, gates, and a finish with a banner.
  { const p = P(1.05, 0.62), g = kit.group(hill, p.x, p.y - 0.03, p.z); kit.house(g, '#6b4a35', 0, 0, { w: 0.36, d: 0.24, h: 0.17, roof: '#f4f8fa', turn: SHY, chimney: false }) }
  const LINE = (u: number, s = 1) => 0.36 * Math.sin(u * 17) * s * Math.min(1, u * 5), gates = [0.2, 0.34, 0.48, 0.62, 0.76].map((u, i) => { const q = kit.live(hill), p = P(u, i % 2 ? 0.17 : -0.17); q.position.copy(p); q.rotation.y = SHY; kit.rod(q, i % 2 ? '#2f6fb8' : '#d8332f', [0, 0, 0], [0, 0.27, 0], 0.011); kit.box(q, i % 2 ? '#2f6fb8' : '#d8332f', 0.12, 0.075, 0.01, i % 2 ? 0.06 : -0.06, 0.18, 0); return { q, u } })
  { const p = P(0.02, 0), g = kit.group(hill, p.x, p.y, p.z); g.rotation.y = SHY; for (const s of [-1, 1]) kit.rod(g, '#d8332f', [s * 0.45, -0.04, 0], [s * 0.45, 0.52, 0], 0.016); kit.box(g, '#d8332f', 0.92, 0.13, 0.02, 0, 0.42, 0); kit.sign(g, 'HOVDEN', 0.105, 0, 0.485, 0.013, { bg: '#d8332f', ink: '#ffffff' }) }
  const racer = (c: string, hat: string, k: number, skis = '#26232b') => { const g = kit.live(hill), body = kit.live(g), d = doll(kit, body, c, { hair: hat, trousers: '#2f3446' }); d.scale.setScalar(k); const pair = [-1, 1].map((s) => { const q = kit.live(body, s * 0.045 * k * 1.6, 0.008, 0.03); kit.box(q, skis, 0.032 * k * 1.6, 0.012, 0.5 * k * 1.3); return q }); for (const s of [-1, 1]) { const a = limb(kit, d, c, s, 0.14); a.rotation.x = -0.9; kit.rod(a, '#59626b', [s * 0.03, -0.14, 0], [s * 0.05, -0.2, -0.32], 0.01) } return { g, body, d, pair } }
  const pros = [['#2f6fb8', '#f4efe2'], ['#e9b23b', '#d8332f'], ['#5b9a63', '#ffffff']].map(([a, b]) => racer(a, b, 0.5)), kid = racer('#ff5fa2', '#ffd23f', 0.42, '#ffd23f')
  const boule = kit.live(hill), roll = kit.live(boule); kit.ball(roll, '#ffffff', 0.3); for (let i = 0; i < 7; i++) kit.ball(roll, '#e3edf3', 0.09, 0.24 * Math.sin(i * 2.4), 0.24 * Math.cos(i * 1.7) * 0.8, 0.24 * Math.cos(i * 2.4)); for (const [a, c] of [[0.4, '#26232b'], [2.4, '#26232b'], [4.2, '#2f6fb8']] as [number, string][]) kit.box(roll, c, 0.03, 0.02, 0.46, 0.28 * Math.cos(a), 0.2 * Math.sin(a), 0.1)
  const medal = kit.live(kid.d, 0, 0.22, 0.12); kit.disk(medal, '#e2b04a', 0.075, 0.02).rotation.x = Math.PI / 2
  const yay = bubble(kit, hill, '#ffd23f', '1', 0.3)
  const start = [1, 1.7, 2.4], CRASH = 4.7, HOME = 6.6
  const kidU = (t: number) => lerp(0.95, -0.07, ramp(t, 2.3, HOME) * 0.35 + part(t, 2.3, HOME) * 0.65)
  act('hovden', hill, {
    seconds: 11,
    cues: [...[0.2, 0.5, 0.8].map((s, i): Cue => [s, () => sound.note(i === 2 ? 84 : 72, { voice: 'glass', dur: i === 2 ? 0.5 : 0.15, vol: 0.12 })]), ...start.map((s): Cue => [s, () => sound.hiss({ from: 700, to: 2200, dur: 1.4, vol: 0.06 })]), [2.3, () => sound.tune('72:.5 72:.5 74:.5 76:.5 74:.5 72:.5 74:.5 76:.5', { bpm: 150, voice: 'wood', vol: 0.13 })], ...gates.map(({ u }): Cue => [2.3 + (0.95 - u) / 1.02 * (HOME - 2.3), () => { const p = P(u, 0, 0.1); sound.note(50, { voice: 'wood', vol: 0.18, dur: 0.08 }); sparks.burst(p, { n: 9, colors: ['#ffffff'], up: 0.7, speed: 0.6, size: 0.03 }) }]), [CRASH, () => { thump(sound, 0.12); sparks.burst(P(0.45, 0, 0.15), { n: 40, colors: ['#ffffff', '#dbe9f1'], up: 1.5, speed: 1.2, size: 0.05 }) }], [CRASH + 0.2, () => sound.glide(700, 160, { dur: 2, type: 'triangle', vol: 0.08 })], [7.1, () => { thump(sound, 0.1); sparks.burst(P(0.04, -0.98, 0.2), { n: 50, colors: ['#ffffff', '#dbe9f1'], up: 1.7, speed: 1.4, size: 0.06 }) }], [7.7, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 210, voice: 'brass', vol: 0.09 })], [8, () => sparks.burst(P(-0.07, 0, 0.5), { n: 30, colors: ['#ffd23f', '#ff5fa2', '#ffffff'], up: 1.6, speed: 0.9 })]],
    play(t) {
      pros.forEach(({ g, body, d, pair }, i) => {
        const k = part(t, start[i], start[i] + 5.6 - i * 0.55), u = lerp(0.97, 0.36, k), v = LINE(u) + i * lerp(0.24, 0.12, ramp(k, 0, 0.2)) - 0.1 * (1 - ramp(k, 0, 0.2)), crash = t > CRASH + i * 0.06, sit = t > 7.1
        if (sit) { g.position.copy(P(-0.01 - i * 0.012, -0.72 - i * 0.24, 0.02)); g.rotation.y = SHY; body.rotation.set(-0.35, 0, 0); body.position.y = -0.07 + 0.25 * hop(t, 7.1, 7.5); d.rotation.set(0, 0, 0.12 * Math.sin(t * 9 + i) * hold(t, 7.9, 8.2, 10, 10.4)); pair.forEach((q, j) => (q.rotation.y = (j ? -1 : 1) * 0.6)) }
        else { g.position.copy(P(u, v, 0.012)); g.rotation.y = SHY + 0.75 * Math.cos(u * 17) * (k > 0 ? 1 : 0); body.rotation.set(-0.22, 0, -0.4 * Math.sin(u * 17)); body.position.y = 0; d.rotation.set(0, 0, 0); pair.forEach((q) => (q.rotation.y = 0)) }
        size(g, (crash && !sit ? 0 : sit ? 1 : t > 0 ? pop(part(t, 0.05 + i * 0.1, 0.4 + i * 0.1)) : 0) * (1 - part(t, 10.3, 10.7)))
      })
      const u = kidU(t), done = t > HOME; size(kid.g, t > 0 ? pop(part(t, 0.3, 0.6)) * (1 - part(t, 10.3, 10.7)) : 0); kid.g.position.copy(P(u, 0.03 * Math.sin(t * 5) * (done ? 0 : 1) - 0.62 * ramp(u, 0.62, 0.95), 0.012)); kid.g.rotation.y = SHY; kid.body.rotation.x = done ? 0 : -0.15
      kid.pair.forEach((q, j) => (q.rotation.y = (j ? -1 : 1) * 0.36 * (1 - ramp(t, 7.3, 7.6)))); kid.body.position.y = 0.09 * Math.abs(Math.sin(t * 8)) * hold(t, 7.7, 7.9, 9.8, 10.1); show(medal, pop(part(t, 7.6, 7.9)) * (t < 10.5 ? 1 : 0))
      gates.forEach(({ q, u: at }) => { const hit = 2.3 + (0.95 - at) / 1.02 * (HOME - 2.3); q.rotation.z = 1.25 * hold(t, hit - 0.05, hit + 0.08, hit + 0.3, hit + 1) + 0.4 * boing(t, hit + 0.6, 14, 3) })
      const r = part(t, CRASH, 7.1), bu = lerp(0.46, 0.04, r * r), bv = lerp(-0.05, -0.98, r), bs = lerp(0.35, 1.05, r); boule.position.copy(P(bu, bv, 0.25 * bs)); boule.rotation.y = SHY; roll.rotation.x = r * 14; size(boule, t > CRASH && t < 7.12 ? bs : 0)
      yay.position.copy(P(u, 0, 0.27)); yay.rotation.y = SHY; show(yay, pop(part(t, 7.8, 8.1)) * (1 - ramp(t, 10, 10.3)))
    },
    focus: 4.9 / FAR, look: [ax + dx * 1.2, spots.hovden.y + 1.25, az + dz * 1.2], walk: [[0, 12, 27]], photo: 8.6,
  })
}

// ---------- Bykle: the tune that would not stop ----------
function fiddle({ kit, root, sound, sparks, secret }: World) {
  const g = stage(kit, root, spots.bykle, 0.66), hut = kit.group(g, -1.02, 0, -0.07); hut.scale.setScalar(0.62); hut.rotation.y = 0.35; loft(kit, hut)
  kit.disk(g, '#b98d5c', 0.15, 0.2, 0, 0, -0.42, 0.14, 12); kit.disk(g, '#8d6a42', 0.155, 0.05, 0, 0, -0.42)
  for (const [x, z] of [[0.95, -0.45], [1.1, 0.2], [-0.95, 0.75]]) stone(kit, g, x, z, 0.12)
  const player = doll(kit, g, black, { hair: '#8a5a34', hat: '#17171c', trousers: black }); player.position.set(0, 0.24, -0.42); kit.box(player, '#c8202f', 0.1, 0.11, 0.02, 0, 0.145, 0.09)
  const bowArm = limb(kit, player, black, -1, 0.21), left = limb(kit, player, black, 1, 0.21)
  const violin = kit.live(g), wood = kit.live(violin); for (const [x, r] of [[0.06, 0.055], [-0.03, 0.068]]) { const b = kit.disk(wood, '#b0622d', r, 0.03, x, 0, 0, r, 14); void b } kit.disk(wood, '#1b1a22', 0.02, 0.034, 0.02, 0, 0, 0.02, 8); kit.box(wood, '#1b1a22', 0.2, 0.012, 0.016, 0.14, 0.03, 0); kit.ball(wood, '#7a3f1e', 0.02, 0.25, 0.03, 0); for (const k of [-1, 1]) kit.box(wood, '#f1e6cf', 0.24, 0.004, 0.003, 0.09, 0.043, k * 0.006)
  const bow = kit.live(violin); kit.rod(bow, '#5a3c25', [0, 0.06, -0.17], [0, 0.06, 0.2], 0.007); kit.box(bow, '#f7f3e6', 0.006, 0.006, 0.36, 0, 0.046, 0.015)
  // The body of the fiddle rests on his shoulder; one hand is on the neck, the other holds the end of the bow.
  const OWN = [0.045, 0.345, 0.09], YAW = -0.75, on = (x: number, y: number, z: number) => [OWN[0] + 1.15 * (x * Math.cos(YAW) + z * Math.sin(YAW)), OWN[1] + 1.15 * y, OWN[2] + 1.15 * (z * Math.cos(YAW) - x * Math.sin(YAW))] as const
  const fiddling = () => { reach(left, 1, ...on(0.19, 0, 0), 0.21); reach(bowArm, -1, ...on(0, 0.06, 0.2 + bow.position.z), 0.21) }
  const steam = [0, 1, 2].map(() => { const s = kit.live(g); kit.ball(s, '#ffffff', 0.05); return s })
  const folk = [['#23232b', '#e0b04a', 1], ['#c8202f', '#6d4630', 0], ['#2f3440', '#b5642f', 1], ['#3f7d5b', '#2b2024', 0], ['#3a4a7a', '#8b8794', 1], ['#7a3f5b', '#d9a95a', 0]].map(([c, hair, skirt], i) => { const d = doll(kit, g, c as string, { hair: hair as string, skirt: skirt ? black : undefined }); if (skirt) { kit.disk(d, '#c8202f', 0.152, 0.02, 0, 0.02, 0, 0.146, 12); kit.disk(d, '#3f8f5b', 0.142, 0.018, 0, 0.05, 0, 0.136, 12) } const arms = [-1, 1].map((s) => { const a = limb(kit, d, c as string, s, 0.13); return a }); return { d, arms, i } })
  const aunt = doll(kit, g, '#7a4d8c', { hair: '#e8e6e0', skirt: '#4a3a5a', scarf: '#d8433a' }), grab = limb(kit, aunt, '#7a4d8c', 1), hat = kit.live(g); kit.disk(hat, '#8b98a8', 0.15, 0.26, 0, 0, 0, 0.17, 16); kit.disk(hat, '#aab4c0', 0.18, 0.03, 0, 0, 0)
  const TIRED = 6.2, TAKE = 7.3, tune = ['62:.5 69:.5 66:.5', '69:.5 71:.5 69:.5', '66:.5 64:.5 62:.5', '64:.5 66:.5 62:.5'], beats: Cue[] = []
  for (let s = 0.3, i = 0, bpm = 112; s < TAKE - 0.3; i++, bpm *= 1.115) { const b = bpm, k = i; beats.push([s, () => { sound.tune(tune[k % 4], { bpm: b, voice: 'organ', vol: 0.1 }); sound.note(50, { voice: 'organ', dur: 0.4, vol: 0.05 }) }]); s += 90 / bpm }
  const spin = (t: number) => 0.5 * t + 0.115 * t * t
  secret('fiddle', g, {
    seconds: 12.5,
    cues: [...beats, ...folk.map((_, i): Cue => [TIRED + i * 0.14, () => sound.note(43 - i, { voice: 'wood', vol: 0.18, dur: 0.12 })]), [TAKE, () => sound.glide(500, 1400, { dur: 0.18, type: 'sawtooth', vol: 0.05 })], ...[8.7, 9.25, 9.8, 10.35].map((s, i): Cue => [s, () => sound.tune(tune[i % 4], { bpm: 165, voice: 'organ', vol: i > 2 ? 0.03 : 0.1 })]), [8.6, () => sparks.burst(spot(violin), { n: 14, colors: ['#ffd98a', '#c9a0ff'], up: 0.8, speed: 0.5, size: 0.03 })], [10.3, () => { sound.note(40, { voice: 'bell', vol: 0.12 }); sound.note(44, { voice: 'wood', vol: 0.25 }) }], [11, () => sound.tune('66:.25 69:.25 66:.25 69:.25', { bpm: 150, voice: 'organ', vol: 0.02 })]],
    play(t) {
      const music = hold(t, 0.2, 0.4, TAKE - 0.05, TAKE), rush = 1 + 1.7 * part(t, 0, TAKE), a = spin(Math.min(t, TIRED)), end = ramp(t, 11.7, 12.4)
      folk.forEach(({ d, arms, i }) => {
        const w = a + (i / 6) * TAU + (t > 0 ? 0 : 0), down = ramp(t, TIRED + i * 0.14, TIRED + 0.3 + i * 0.14) * (1 - ramp(t, 8.8 + i * 0.07, 9.2 + i * 0.07)), r = 0.58, home = lerp(w, (Math.round(w / TAU * 6) / 6) * TAU, end)
        const jump = (t < TIRED ? 0.05 + 0.24 * part(t, 1.5, 5.5) : 0) * Math.abs(Math.sin(t * 3.4 * rush + (i % 2) * 1.5)) * music
        d.position.set(0.06 + Math.cos(home) * r, jump + 0.05 * down, 0.42 + Math.sin(home) * r * 0.75); d.rotation.set(0, 0, 0); d.rotation.order = 'YXZ'; d.scale.setScalar(0.78)
        d.rotation.y = lerp(-home + (music > 0.5 && t < TIRED ? Math.PI : 0) * part(t, 0.2, 0.5), 0, end) + (t >= TIRED ? 0 : 0); d.rotation.x = -1.45 * down
        if (t > 9.2) face(d, 0 - d.position.x, -0.1 - d.position.z)
        if (t <= 0 || end > 0.99) face(d, 0.06 - d.position.x, 0.42 - d.position.z)
        arms.forEach((q, j) => (q.rotation.z = (j ? 1 : -1) * (t < TIRED ? 2.2 * part(t, 1.5, 4) * music : 1.3 * down)))
      })
      player.rotation.z = 0.09 * Math.sin(t * 5 * rush) * music; player.rotation.x = 0.5 * hold(t, TAKE + 0.1, TAKE + 0.5, 8.5, 8.8); player.rotation.y = 0.5 * hold(t, 8.6, 8.9, 11, 11.6)
      const come = ramp(t, 6.3, TAKE), off = ramp(t, 11.5, 12.1); aunt.position.set(lerp(1.5, 0.42, come), 0.04 * Math.abs(Math.sin(t * 11)) * (come < 1 ? 1 : 0), lerp(-0.3, -0.3, come)); aunt.rotation.y = lerp(-1.4, 0.25, ramp(t, TAKE, TAKE + 0.4)) - 1.1 * hold(t, 8.7, 8.9, 11.4, 11.6); show(aunt, t > 6.2 ? pop(part(t, 6.2, 6.5)) * (1 - off) : 0); grab.rotation.x = -1.7 * hold(t, TAKE - 0.3, TAKE - 0.05, 8.9, 9.1) - 2 * hold(t, 9.9, 10.1, 10.35, 10.6)
      // Under the chin, into her hand, up in the air on its own, and into the milk churn.
      const own = [OWN[0], 0.24 + OWN[1], OWN[2] - 0.42], hand = [0.46, 0.36, -0.08], air = [0.1, 1.05 + 0.05 * Math.sin(t * 6), 0.3], can = [0.06, 0.12, 0.42], k1 = ramp(t, TAKE, TAKE + 0.25), k2 = ramp(t, 8.5, 9), k3 = ramp(t, 9.95, 10.35), k4 = ramp(t, 11.6, 12.1)
      const q = [0, 1, 2].map((i) => lerp(lerp(lerp(lerp(own[i], hand[i], k1), air[i], k2), can[i], k3), own[i], k4)); violin.position.set(q[0], q[1], q[2]); violin.rotation.set(0.3 * k2 * (1 - k3), YAW + 0.6 * k2 * Math.sin(t * 2) * (1 - k3), 0.2 * k2 * (1 - k3)); violin.scale.setScalar(1.15 + 0.75 * k2 * (1 - k3)); violin.visible = !(t > 10.36 && t < 11.6)
      bow.visible = true; bow.position.z = 0.1 * Math.sin(t * 9 * rush) * music + 0.12 * Math.sin(t * 17) * hold(t, 8.6, 8.8, 10.2, 10.3) + 0.02
      if (t < TAKE || t > 12) fiddling(); else for (const a of [left, bowArm]) { a.rotation.set(-0.25, 0, 0); a.scale.setScalar(1) }
      hat.position.set(0.06, lerp(1.5, 0, k3) + 0.05 * Math.abs(Math.sin(t * 14)) * hold(t, 10.6, 10.7, 11.4, 11.6), 0.42); hat.rotation.set(0, 0, Math.PI * 0 + 0.09 * Math.sin(t * 23) * hold(t, 10.6, 10.7, 11.4, 11.6)); size(hat, t > 9.6 ? pop(part(t, 9.6, 9.9)) * (1 - ramp(t, 11.5, 11.8)) : 0)
      steam.forEach((s, i) => { const k = (t * 1.3 + i / 3) % 1; s.position.set(0.12 * Math.sin(i * 3 + t), 0.85 + 0.35 * k, -0.42); size(s, t > 4 && t < 8 ? (0.5 + k) * (1 - k) * 1.8 : 0) })
    },
    idle(t) { bow.position.z = 0.02 + 0.06 * Math.sin(t * 2.2); fiddling(); folk.forEach(({ d, i }) => (d.position.y = 0.02 * Math.abs(Math.sin(t * 2.2 + i)))) },
    focus: 4.0 / FAR, look: [0, 0.95, 0.05], walk: [[0, 0, 31], [6.5, 0, 31], [8.5, 0, 25, 0.88], [12.5, 0, 28]], photo: 9.4,
  })
}

// ---------- Rygnestad: Evil Åsmund has visitors ----------
function rygnestad({ kit, root, sound, sparks, act }: World) {
  const g = stage(kit, root, spots.rygnestad, 0.6, 24), H = kit.group(g, -0.15, 0, -0.55); loft(kit, H, { floors: 3, w: 1.05, d: 0.85, open: true })
  // Dark openings: the door, the gallery, and three on top.
  kit.box(H, '#1b1517', 0.34, 0.46, 0.03, 0, 0.2, 0.425); kit.box(H, '#1b1517', 0.62, 0.24, 0.03, 0, 0.87, 0.515); for (const x of [-0.36, 0, 0.36]) kit.box(H, '#1b1517', 0.2, 0.2, 0.03, x, 1.32, 0.515)
  // Two balconies, so that whoever looks out has something to stand on.
  for (const [y, w] of [[0.72, 0.72], [1.16, 1.08]]) { kit.box(H, '#6d4a2e', w, 0.03, 0.2, 0, y, 0.61); kit.box(H, log[1], w, 0.15, 0.025, 0, y + 0.03, 0.7); for (const s of [-1, 1]) kit.box(H, log[0], 0.03, 0.18, 0.2, (s * w) / 2, y, 0.61) }
  const door = kit.live(H, 0.17, 0.2, 0.45); kit.box(door, '#a87a4c', 0.34, 0.46, 0.035, -0.17, 0, 0); for (const y of [0.1, 0.32]) kit.box(door, '#33302f', 0.3, 0.035, 0.045, -0.16, y, 0)
  const bolt = kit.live(H, 0, 0.42, 0.53); { const m = kit.disk(bolt, '#c08a55', 0.05, 0.74, 0, 0, 0, 0.05, 10); m.rotation.z = Math.PI / 2; m.position.x = 0.37 }
  kit.box(g, '#8f8a84', 0.4, 0.1, 0.2, -0.15, 0, 0.02)
  for (const [x, z, h] of [[-1.3, -0.72, 0.9], [-1.62, -0.25, 0.75], [-1.05, -1.1, 1.05]]) kit.spruce(g, x, z, h)
  const lid = kit.live(g, -1.09, 0.02, 0.1); { const l = kit.group(lid, -0.16, 0, 0); kit.disk(l, '#6d9a4c', 0.19, 0.05, 0, 0, 0); kit.cone(l, '#93c06c', 0.05, 0.12, 0.04, 0.04, 0.03, 5); kit.ball(l, '#e8433a', 0.03, -0.06, 0.07, 0.05) } kit.disk(g, '#2a211c', 0.17, 0.02, -1.25, 0.005, 0.1)
  const band = [['#7a2f2f', -0.28], ['#38506e', 0.0], ['#5f5a35', 0.28]].map(([c, x], i) => { const d = doll(kit, g, c as string, { hat: '#9aa5b1', hair: '#6d4630', trousers: '#4a4038' }), arm = limb(kit, d, c as string, 1), spear = kit.live(arm, 0.02, -0.18, 0); kit.rod(spear, '#8a6a4a', [0, -0.32, 0], [0, 0.42, 0], 0.013); kit.cone(spear, '#cfd8e0', 0.035, 0.13, 0, 0.42, 0, 4); return { d, arm, spear, x: x as number, i } })
  const evil = doll(kit, g, '#7c1f2a', { hair: '#2b2024', trousers: '#2b2430', hat: '#2b2024' }), wave = limb(kit, evil, '#7c1f2a', 1), other = limb(kit, evil, '#7c1f2a', -1); kit.cone(evil, '#2b2024', 0.05, -0.12, 0, 0.42, 0.075, 8); for (const s of [-1, 1]) { const b = kit.box(evil, '#2b2024', 0.05, 0.014, 0.02, s * 0.036, 0.455, 0.085); b.rotation.z = s * 0.45 }
  const open = bubble(kit, g, '#ffffff', 'OPEN!', 0.36), nobody = bubble(kit, g, '#ffd23f', 'NOBODY HOME', 0.36), huh = [-0.36, 0, 0.36].map((x) => { const b = bubble(kit, g, '#ffffff', '?', 0.26); b.position.set(x - 0.15, 1.74, 0.2); return b })
  const humps = Array.from({ length: 7 }, (_, i) => { const h = kit.live(g, lerp(-0.78, -1.12, i / 6), 0, lerp(-0.1, 0.07, i / 6) + 0.05 * Math.sin(i)); kit.ball(h, '#8a6a48', 0.09, 0, 0, 0, 0.09); return h })
  const knocks = [0.6, 0.95, 1.3, 1.9, 2.15, 2.4], LAUGH = 9.6
  act('rygnestad', g, {
    seconds: 12.5,
    cues: [...knocks.map((s): Cue => [s, () => { sound.note(40, { voice: 'wood', vol: 0.3, dur: 0.12 }); sparks.burst(spot(H, 0, 0.45, 0.5), { n: 4, colors: ['#c9a06a'], up: 0.4, speed: 0.4, size: 0.02 }) }]), [3, () => sound.tune('57:.5 56:.5 55:1', { bpm: 150, voice: 'wood', vol: 0.16 })], [4.7, () => { thump(sound, 0.12); sound.glide(180, 90, { dur: 0.5, type: 'sawtooth', vol: 0.06 }) }], ...humps.map((_, i): Cue => [5.1 + i * 0.2, () => sound.note(45 + i, { voice: 'wood', vol: 0.12, dur: 0.06 })]), [6.7, () => { sound.glide(300, 900, { dur: 0.2, type: 'triangle' }); sparks.burst(spot(g, -1.25, 0.1, 0.1), { n: 14, colors: ['#8a6a48', '#93c06c'], up: 1.2, speed: 0.6, size: 0.035 }) }], [7.1, () => sound.tune('60:.5 63:.5 66:1', { bpm: 170, voice: 'glass' })], [8.45, () => thump(sound, 0.12)], [8.9, () => { sound.note(36, { voice: 'wood', vol: 0.35 }); sound.note(43, { voice: 'wood', vol: 0.3 }) }], [LAUGH, () => sound.tune('55:.25 58:.25 55:.25 58:.25 55:.25 51:1', { bpm: 130, voice: 'brass', vol: 0.09 })]],
    play(t) {
      const bang = knocks.reduce((v, s) => v + hop(t, s - 0.14, s + 0.12), 0), broke = ramp(t, 4.6, 4.8) * (1 - ramp(t, 8.2, 8.5))
      door.rotation.y = 1.9 * broke; door.rotation.z = 0.02 * Math.sin(t * 60) * bang
      const front = t > 0 ? pop(part(t, 0.05, 0.4)) : 0
      band.forEach(({ d, arm, spear, x, i }) => {
        const go = part(t, 4.75 + i * 0.28, 5.3 + i * 0.28), up = part(t, 6.9 + i * 0.12, 7.2 + i * 0.12), aloft = t > 6.8
        if (!aloft) { d.position.set(lerp(x - 0.15, -0.15, Math.min(1, go * 1.7)), 0.12 * ramp(go, 0.2, 0.6) + 0.03 * Math.abs(Math.sin(t * 16)) * (go > 0 && go < 1 ? 1 : 0), lerp(0.36 + Math.abs(x) * 0.25, -0.35, go) - 0.05 * bang * (i === 1 ? 1 : 0)); d.rotation.set(0, Math.PI + 0.25 * x * 4 * (1 - go), 0); d.scale.setScalar(0.85 * Math.max(0.02, front)); d.visible = t > 0 && go < 0.98 }
        else { d.position.set([-0.36, 0, 0.36][i] - 0.15, lerp(1.0, 1.19, up), 0.05); d.rotation.set(0.35 * hold(t, 8.9, 9.2, 11.6, 12), 0.7 * Math.sin(t * 2.4 + i) * (1 - part(t, 8.6, 8.9)), 0); d.scale.setScalar(0.72 * Math.max(0.02, up * (1 - part(t, 11.9, 12.3)))); d.visible = up > 0.02 && t < 12.3 }
        arm.rotation.x = aloft ? 0 : -1.3 - 0.9 * bang * (i % 2 ? 1 : 0.7); spear.visible = !aloft; spear.rotation.x = 1.3
      })
      show(open, pop(part(t, 1.1, 1.4)) * (1 - ramp(t, 2.6, 2.8))); open.position.set(0.45, 0.4, 0.45)
      const peek = hold(t, 2.7, 3, 4.4, 4.6), out = part(t, 6.7, 7), walk = ramp(t, 7.4, 8.3), sit = ramp(t, 9.1, 9.5), bye = part(t, 11.9, 12.3)
      if (t < 6) { evil.position.set(-0.15, lerp(0.6, 0.75, peek), 0.05); evil.rotation.set(0.2, 0.15 * Math.sin(t * 3), 0); evil.scale.setScalar(0.72 * Math.max(0.02, peek)); evil.visible = peek > 0.02 }
      else { evil.position.set(lerp(-1.25, -0.52, walk), lerp(-0.4, 0, out) + 0.22 * hop(t, 6.7, 7.1) + 0.03 * Math.abs(Math.sin(t * 13)) * (walk > 0 && walk < 1 ? 1 : 0) + 0.11 * sit, lerp(0.1, 0.2, walk)); evil.rotation.set(0, lerp(lerp(0, 1.25, ramp(t, 7.2, 7.5)), 0, ramp(t, 9, 9.3)), 0.07 * Math.sin(t * 16) * hold(t, LAUGH, LAUGH + 0.2, 10.8, 11)); evil.scale.setScalar(0.88 * Math.max(0.02, out * (1 - bye))); evil.visible = out > 0.01 && bye < 0.98 }
      wave.rotation.x = -2.5 * hold(t, 8.4, 8.7, 9, 9.2) - 1.5 * (t < 6 ? peek : 0); wave.rotation.z = 2.5 * hold(t, 10.2, 10.5, 11.6, 11.9) + 0.35 * Math.sin(t * 12) * hold(t, 10.3, 10.5, 11.5, 11.8); other.rotation.x = -1.2 * hold(t, 8.4, 8.7, 9, 9.2)
      show(nobody, pop(part(t, 3, 3.3)) * (1 - ramp(t, 4.3, 4.5))); nobody.position.set(-0.1, 1.2, 0.35)
      bolt.position.set(0, lerp(0.6, 0.42, ramp(t, 8.6, 8.9)), 0.53); show(bolt, t > 8.4 ? pop(part(t, 8.4, 8.6)) * (1 - bye) : 0)
      lid.rotation.z = -1.9 * hold(t, 6.65, 6.8, 7.4, 7.7); humps.forEach((h, i) => size(h, hold(t, 5.1 + i * 0.2, 5.25 + i * 0.2, 5.9 + i * 0.2, 6.3 + i * 0.2)))
      huh.forEach((b, i) => show(b, pop(part(t, 7.5 + i * 0.15, 7.8 + i * 0.15)) * (1 - ramp(t, 8.6, 8.8))))
    },
    focus: 3.9 / FAR, look: [0.2, 1.5, 0], walk: [[0, -36, 18]], photo: 10.4,
  })
}

// ---------- Valle: an argument, verse by verse ----------
function stev({ kit, root, sound, sparks, secret }: World) {
  const farm = stage(kit, root, spots.valle, 0.56)
  { const l = kit.group(farm, 0.1, 0, -0.75); loft(kit, l) }
  kit.box(farm, '#a87a4c', 1.5, 0.05, 0.28, 0, 0.22, 0.02); for (const x of [-0.6, 0.6]) kit.box(farm, '#7d5534', 0.08, 0.22, 0.24, x, 0, 0.02)
  const gem = kit.paint('#c5d0da')
  const pair = [-1, 1].map((s) => {
    const p = kit.person(farm, s * 0.62, 0, 0.42, { coat: s < 0 ? black : '#2f3440', trousers: black, hair: s < 0 ? '#d9a95a' : '#5a3d28', size: 1.55, turn: -s * 0.45 })
    if (s < 0) { kit.lathe(p.g, black, [[0, 0], [0.17, 0], [0.15, 0.03], [0.09, 0.2], [0, 0.22]], 0, 0.02, 0, 12); kit.disk(p.g, '#c8202f', 0.172, 0.022, 0, 0.03, 0, 0.165, 16); kit.disk(p.g, '#3f8f5b', 0.158, 0.02, 0, 0.065, 0, 0.152, 16); kit.ball(p.head, '#c8202f', 0.094, 0, 0.1, -0.025, 0.078) }
    else { kit.disk(p.head, '#17171c', 0.13, 0.018, 0, 0.12, 0); kit.disk(p.head, '#17171c', 0.085, 0.07, 0, 0.13, 0); kit.box(p.g, '#ffffff', 0.1, 0.12, 0.02, 0, 0.23, 0.09) }
    kit.ball(p.g, silver, 0.028, 0, 0.3, 0.085, 0.028, 0.014); kit.ball(p.g, silver, 0.02, 0, 0.245, 0.1, 0.02, 0.012)
    return p
  })
  const brooch = kit.live(farm, 0, 1.75, 0.45), front = kit.live(brooch), pieces: { g: T.Group; verse: number }[] = []
  const piece = (verse: number, make: (g: T.Group) => void) => { const g = kit.live(front); make(g); pieces.push({ g, verse }) }
  piece(0, (g) => { kit.disk(g, silver, 0.3, 0.05).rotation.x = Math.PI / 2; kit.ball(g, gem, 0.13, 0, 0, 0.05, 0.13, 0.08); kit.ring(g, gem, 0.24, 0.022, 0, 0, 0.05) })
  piece(1, (g) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.ball(g, i % 2 ? silver : gem, 0.085, Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.02, 0.085, 0.045) } })
  piece(2, (g) => { kit.ring(g, silver, 0.49, 0.028, 0, 0, 0); for (let i = 0; i < 10; i++) { const a = ((i + 0.5) / 10) * TAU; kit.ball(g, '#ffd98a', 0.035, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.03) } })
  piece(3, (g) => { for (let i = 0; i < 7; i++) { const a = Math.PI + ((i + 0.5) / 7) * Math.PI, x = Math.cos(a) * 0.52, y = Math.sin(a) * 0.52; kit.rod(g, gem, [x, y, 0], [x, y - 0.12, 0], 0.012); kit.ball(g, silver, 0.075, x, y - 0.19, 0.01, 0.095, 0.025) } })
  const shy = imp(kit, farm), lines = [0.4, 2, 3.6, 5.2]
  secret('stev', farm, {
    seconds: 10,
    cues: [
      ...lines.map((s, i): Cue => [s, () => sound.tune(['62:.5 65:.5 69 67:.5 65', '69:.5 67:.5 65 64:.5 62', '62:.5 65:.5 69 72:.5 69', '70:.5 69:.5 67 64:.5 62'][i], { voice: i % 2 ? 'organ' : 'glass', bpm: 170, vol: i % 2 ? 0.12 : 0.13 })]),
      ...lines.map((s): Cue => [s + 1.35, () => { sound.note(91, { voice: 'bell', vol: 0.07 }); sparks.burst(spot(brooch), { n: 12, colors: ['#ffffff', '#dfe7ee'], size: 0.025 }) }]),
      [8, () => { sound.tune('84:.25 88:.25 91:.25 96', { voice: 'bell', bpm: 200, vol: 0.08 }); sparks.burst(spot(brooch), { n: 40, colors: ['#ffffff', '#dfe7ee', '#ffd98a'], speed: 1.2, size: 0.035 }) }],
      [8.15, () => sound.glide(700, 1300, { dur: 0.2, type: 'triangle' })],
    ],
    play(t) {
      const end = 1 - ramp(t, 9.4, 9.9)
      pieces.forEach(({ g, verse }) => {
        const s = lines[verse] + 0.7, k = ramp(t, s, s + 0.7), who = verse % 2 ? 0.62 : -0.62
        g.position.set(lerp(who, 0, k), lerp(-0.95, 0, k) + 0.25 * hop(k, 0, 1), lerp(0.1, 0, k)); size(g, t > 0 ? lerp(0.12, 1.15, k) * part(t, s, s + 0.1) * end : 0); g.rotation.z = (1 - k) * 4
      })
      front.rotation.y = TAU * ramp(t, 7.2, 8.2) + 0.12 * Math.sin(t * 2) * end * part(t, 0, 1)
      pair.forEach((p, i) => { const sing = [0, 1, 2, 3].reduce((v, j) => v + (j % 2 === i ? hold(t, lines[j], lines[j] + 0.2, lines[j] + 1.2, lines[j] + 1.4) : 0), 0), s = i ? 1 : -1; p.head.rotation.x = -0.25 * sing; p.head.rotation.z = s * 0.25 * hold(t, 0, 0.3, 7, 7.3) * (1 - sing); (i ? p.armL : p.armR).rotation.z = -s * 1.5 * sing * (0.8 + 0.2 * Math.sin(t * 7)); p.g.position.y = 0.04 * sing * Math.abs(Math.sin(t * 7)) })
      const peek = hold(t, 5.4, 6.2, 8.1, 8.25); size(shy, peek * 1.7); shy.position.set(1.02 + 0.05 * Math.sin(t * 20) * hold(t, 7.9, 8, 8.1, 8.2), 0, -0.45)
    },
    focus: 4.0 / FAR, look: [0, 1.5, 0.2], walk: [[0, 0, 28]], photo: 7.4,
  })
}
