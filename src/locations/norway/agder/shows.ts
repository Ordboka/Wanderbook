// The stories of the county that are not about the outer coast. Each is built in a frame of its own: ground or sea at y = 0, facing +z.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import type place from './location'
import { TILE, V, WHITE, curve, doll, sail, sheep, ship, size, skerry, spot, statue, type Cue, type Ground } from './parts'

type W = World3D<keyof typeof place.secrets>
const DARK = '#54525c'

/** Sirdal. `foot` says how high the ground is, seen from the frame. */
export function sirdal({ kit, sound, sparks, secret }: W, F: T.Object3D, foot: Ground) {
  const g = kit.live(F), N = 24, PEN: P2 = [1.7, 2], WIDE = 1.42, GATE = -2.29, by = (r: number, side = 0): P2 => [PEN[0] + Math.cos(GATE) * r - Math.sin(GATE) * side, PEN[1] + Math.sin(GATE) * r + Math.cos(GATE) * side]
  const herd = Array.from({ length: N }, (_, i) => {
    const last = i === N - 1, a = i * 2.4, d = 1.9 * Math.sqrt((i + 0.5) / N), s = last ? sheep(kit, g, '#4a4350', '#2b2630') : sheep(kit, g, i % 5 ? '#f7f3e8' : '#e9dfcc'), x = last ? 0.95 : -1.3 + Math.cos(a) * d * 0.95, z = last ? -2.7 : -1.2 + Math.sin(a) * d * 0.8
    return { s, x, z, turn: dice(i, 9) * TAU, far: Math.hypot(x - by(1.8)[0], z - by(1.8)[1]), way: curve([[x, z], by(2.3), by(1.7), by(1.36)]), go: 7.1, for: 1.8 }
  })
  const gate = by(1.4), room = Array.from({ length: N - 1 }, (_, i): P2 => { const r = 1.12 * Math.sqrt((i + 0.5) / (N - 1)); return [PEN[0] + Math.cos(i * 2.4) * r, PEN[1] + Math.sin(i * 2.4) * r] }).sort((a, b) => Math.hypot(b[0] - gate[0], b[1] - gate[1]) - Math.hypot(a[0] - gate[0], a[1] - gate[1]))
  // Down to the gate two by two, all at the same speed, and through it: the first ones in go furthest.
  herd.slice(0, -1).sort((a, b) => a.far - b.far).forEach((h, i) => { const side = (i % 2 ? 1 : -1) * 0.17, to = room[i]; h.way = curve([[h.x, h.z], by(2, side), by(1.4, side), to]); const long = h.way.getLength(), inside = Math.hypot(to[0] - gate[0], to[1] - gate[1]); h.for = long / 2.3; h.go = 2.4 + i * 0.13 - (long - inside) / 2.3 })
  // The pen, with its gate to the mountain, and the ones who count.
  const post = (a: number): [number, number] => [PEN[0] + Math.cos(a) * WIDE, PEN[1] + Math.sin(a) * WIDE]
  for (let i = 0; i < 18; i++) { const [x, z] = post(-1.97 + (i / 17) * 5.64), [u, v] = post(-1.97 + ((i + 1) / 17) * 5.64), y = foot(x, z), w = foot(u, v); kit.rod(g, '#8a6a4a', [x, y - 0.1, z], [x, y + 0.34, z], 0.025); if (i < 17) for (const h of [0.14, 0.28]) kit.rod(g, '#b08a5c', [x, y + h, z], [u, w + h, v], 0.016) }
  const barn = foot(3.8, 0.9); kit.box(g, '#a39d93', 0.82, 0.4, 1.02, 3.8, barn - 0.36, 0.9).rotation.y = -0.5; kit.house(g, '#a8402f', 3.8, 0.9, { w: 0.8, d: 1, h: 0.55, y: barn + 0.04, turn: -0.5, roof: '#6d8a5a' })
  const farmer = kit.person(g, -0.08, foot(-0.08, 2.3), 2.3, { coat: '#3f6f8f', trousers: '#4b4438', hair: '#d8d8d8', size: 1.25, turn: -2.2 }), staff = kit.live(farmer.armL, -0.03, -0.14, 0); kit.rod(staff, '#a87a4c', [0, -0.25, 0], [0, 0.32, 0], 0.014)
  kit.ball(farmer.head, '#7a3f35', 0.095, 0, 0.1, -0.005, 0.07)
  const caller = kit.person(g, -3.7, foot(-3.7, -0.4), -0.4, { coat: '#e2453a', trousers: '#3a4660', hair: '#e0b04a', size: 1.2, turn: 1.6 })
  const dog = kit.live(g); kit.ball(dog, '#2b2630', 0.15, 0, 0.17, 0, 0.08, 0.07); kit.ball(dog, '#2b2630', 0.07, 0.17, 0.26, 0); kit.ball(dog, '#ffffff', 0.045, 0.22, 0.24, 0); kit.ball(dog, '#ffffff', 0.07, 0.07, 0.15, 0, 0.07, 0.06); kit.rod(dog, '#2b2630', [-0.13, 0.2, 0], [-0.27, 0.3, 0], 0.02); for (const s of [-1, 1]) for (const x of [-0.08, 0.09]) kit.rod(dog, '#ffffff', [x, 0, s * 0.04], [x, 0.12, s * 0.04], 0.018)
  const DOG = curve([[-3.15, 0.3], [-3.3, -1.4], [-2.9, -2.8], [-0.9, -3.1], [-0.3, -2.2], [-0.9, -0.6], [-1.1, 0.8], [-0.8, 2.1]])
  const put = (o: T.Object3D, x: number, z: number, up = 0) => o.position.set(x, foot(x, z) + up, z)
  const stand = (t: number) => herd.forEach(({ s, x, z, turn }, i) => { const u = x + 0.09 * Math.sin(t * 0.23 + i * 2), v = z + 0.09 * Math.cos(t * 0.19 + i); put(s, u, v); s.rotation.y = turn + 0.4 * Math.sin(t * 0.21 + i); s.rotation.z = -0.16 * Math.max(0, Math.sin(t * 0.7 + i * 1.7)) })
  const baa = (s: number, k: number): Cue => [s, () => { sound.glide(330 * k, 260 * k, { dur: 0.42, type: 'sawtooth', vol: 0.035 }); sound.glide(345 * k, 250 * k, { dur: 0.42, type: 'square', vol: 0.012 }) }]
  secret('sheep', g, {
    seconds: 11,
    cues: [[0.3, () => sound.tune('76:.5 72:.5 76:.5 79', { voice: 'glass', bpm: 170, vol: 0.09 })], baa(1.1, 1), baa(1.5, 1.25), baa(2.3, 0.85), baa(3.2, 1.1), baa(4.1, 0.95), ...Array.from({ length: 12 }, (_, i): Cue => [2.6 + i * 0.27, () => sound.note(79 + (i % 3) * 2, { voice: 'bell', dur: 0.2, vol: 0.035 })]),
      ...[5.4, 5.7, 6, 6.3].map((s, i): Cue => [s, () => sound.note(60 + i * 2, { voice: 'wood', dur: 0.15, vol: 0.14 })]), [6.65, () => sound.glide(420, 620, { dur: 0.35, type: 'triangle' })], baa(7.1, 0.7), [8.95, () => { sound.tune('67:.5 72:.5 76', { voice: 'glass', bpm: 180 }); sparks.burst(spot(g, PEN[0], 0.5, PEN[1]), { n: 18, colors: ['#ffffff', '#9cc777'], up: 0.9, speed: 0.5, size: 0.03 }) }]],
    idle: stand,
    play(t) {
      if (t <= 0) stand(0)
      else herd.forEach((one, i) => {
        const { s, x, z, turn, way, go, for: f } = one
        const k = part(t, go, go + f), back = part(t, 10.3, 10.9), late = i === N - 1, run = k > 0 && k < 1, { x: px, z: pz } = way.getPointAt(k), d = way.getTangentAt(k)
        put(s, px, pz, run ? 0.09 * Math.abs(Math.sin(t * 13 + i)) : late && t > 9 ? 0.12 * Math.abs(Math.sin(t * 8)) * (1 - part(t, 9.8, 10)) : 0)
        s.rotation.set(0, k > 0 ? Math.atan2(-d.z, d.x) : turn, run ? 0.12 * Math.sin(t * 13 + i) : 0); s.scale.setScalar(Math.max(0.01, back > 0 ? Math.abs(1 - 2 * back) : 1)); if (back > 0.5) { put(s, x, z); s.rotation.y = turn }
      })
      const call = hold(t, 0.2, 0.5, 2, 2.4), oops = hold(t, 6.5, 6.8, 7.8, 8.1), count = hold(t, 5.2, 5.4, 6.4, 6.6), glad = hold(t, 8.9, 9.1, 10, 10.3)
      caller.armL.rotation.z = -2.6 * call + 0.3 * Math.sin(t * 14) * call; caller.armR.rotation.z = 2.6 * call - 0.3 * Math.sin(t * 14) * call
      farmer.armR.rotation.x = -1.5 * count + 0.35 * Math.sin(t * 21) * count - 1.8 * oops; farmer.g.rotation.y = -2.2 + 4 * hold(t, 4.6, 5.1, 6.4, 6.8); farmer.head.rotation.z = 0.35 * oops; farmer.armR.rotation.z = 2.5 * glad
      const k = ramp(t, 1.1, 5.6), home = part(t, 10.2, 10.8), d = DOG.getTangentAt(Math.min(0.999, k)), p = DOG.getPointAt(k > 0 && home < 0.5 ? k : 0); put(dog, p.x, p.z, t > 1.1 && t < 5.6 ? 0.08 * Math.abs(Math.sin(t * 15)) : 0); dog.rotation.y = t > 1.1 && t < 5.6 ? Math.atan2(-d.z, d.x) : t >= 5.6 && home < 0.5 ? -0.1 : 0.4; dog.scale.setScalar(Math.max(0.01, home > 0 ? Math.abs(1 - 2 * home) : 1))
    },
    focus: 0.115, look: [0, foot(0, 0) + 0.5, 0.2], photo: 5,
  })
}

/** Vanse on Lista: a car comes home from Brooklyn, with everything in the boot. */
export function lista({ kit, sound, secret }: W, F: T.Object3D) {
  const g = kit.live(F)
  kit.area(g, '#cfc9bd', [[-2.6, -0.2], [2.7, -0.2], [2.7, 1.5], [-2.6, 1.5]], { soft: false, h: 0.03 })
  kit.house(g, WHITE, -1.75, -0.95, { w: 0.95, d: 1, h: 0.62, roof: TILE }); kit.house(g, '#f3dfa6', 1.95, -1, { w: 0.9, d: 1, h: 0.6, roof: DARK })
  // The diner, all chrome and stripes, which would look at home on the real Eighth Avenue.
  const pink = '#f2718c', diner = kit.group(g, 0.1, 0.02, -0.85)
  kit.box(diner, '#e8edf0', 1.9, 0.62, 0.95); kit.box(diner, '#c8303c', 1.93, 0.1, 0.98, 0, 0.12, 0); kit.box(diner, '#5fb8b0', 2, 0.09, 1.05, 0, 0.62, 0); kit.box(diner, kit.glow('#ffd98a', '#a9cbd6'), 1.3, 0.24, 0.02, 0.22, 0.28, 0.48); kit.box(diner, '#c8303c', 0.26, 0.46, 0.03, -0.68, 0.02, 0.48)
  for (let i = 0; i < 7; i++) kit.box(diner, i % 2 ? '#ffffff' : '#c8303c', 0.2, 0.03, 0.26, -0.38 + i * 0.2, 0.56, 0.58)
  const board = kit.live(diner, 0.1, 0.72, 0.36); kit.box(board, '#23263a', 1.5, 0.36, 0.07); kit.sign(board, '8TH AVENUE', 0.25, 0, 0.18, 0.045, { bg: '#23263a', ink: '#ff9ab0', font: '700 92px sans-serif' })
  const bulbs = [0, 1].map((k) => { const b = kit.live(board); for (let i = k; i < 16; i += 2) kit.ball(b, kit.lit(k ? '#ffe27a' : '#ff7a8c'), 0.032, -0.75 + i * 0.1, 0.37, 0.03); return b })
  const caddy = kit.live(g), body = kit.live(caddy)
  { // long, low, and pink, with fins
    kit.box(body, pink, 1.6, 0.17, 0.56, 0, 0.11, 0); kit.box(body, pink, 0.62, 0.05, 0.54, 0.46, 0.27, 0); for (const s of [-1, 1]) { kit.cut(body, pink, [[-0.8, 0.26], [-0.1, 0.26], [-0.84, 0.42]], 0.05, 0, 0, s * 0.255); kit.ball(body, '#e8402f', 0.03, -0.83, 0.33, s * 0.255); kit.ball(body, kit.glow('#fff2b8', '#fff7dd'), 0.045, 0.8, 0.22, s * 0.19) }
    kit.box(body, '#fff3ea', 0.5, 0.03, 0.44, -0.12, 0.27, 0); kit.box(body, '#c8303c', 0.09, 0.12, 0.42, -0.36, 0.27, 0); kit.box(body, '#c8303c', 0.09, 0.1, 0.42, 0, 0.26, 0)
    const pane = kit.box(body, kit.glass('#cfe8f2', 0.55), 0.02, 0.17, 0.46, 0.18, 0.28, 0); pane.rotation.z = 0.35; for (const x of [-0.82, 0.81]) kit.box(body, '#dfe6ea', 0.05, 0.07, 0.6, x, 0.1, 0)
    for (const x of [-0.5, 0.5]) for (const s of [-1, 1]) { const w = kit.disk(body, '#23222c', 0.12, 0.06, x, 0.12, s * 0.27 - 0.03, 0.12, 14); w.rotation.x = Math.PI / 2; const h = kit.disk(body, '#ffffff', 0.075, 0.065, x, 0.12, s * 0.27 - 0.032, 0.075, 12); h.rotation.x = Math.PI / 2 }
  }
  const lid = kit.live(body, -0.42, 0.28, 0); kit.box(lid, '#f58aa1', 0.38, 0.035, 0.46, -0.19, 0, 0)
  const him = doll(kit, body, '#3b7ea1', { hair: '#2b2024' }), her = doll(kit, body, '#ffd23f', { hair: '#e0b04a', skirt: '#ffd23f' }); him.position.set(-0.13, 0.16, 0.14); her.position.set(-0.13, 0.16, -0.14); him.rotation.y = her.rotation.y = Math.PI / 2
  const things = [kit.live(g), kit.live(g), kit.live(g)]
  kit.box(things[0], '#bfe6df', 0.3, 0.62, 0.28); kit.box(things[0], '#dfe6ea', 0.02, 0.2, 0.03, 0.1, 0.32, 0.15); kit.box(things[0], '#8fc4bb', 0.31, 0.015, 0.29, 0, 0.42, 0) // a fridge
  kit.box(things[1], '#a8502c', 0.34, 0.38, 0.22); kit.disk(things[1], '#a8502c', 0.17, 0.22, 0, 0.38, -0.11, 0.17, 20).rotation.x = Math.PI / 2; kit.disk(things[1], '#ffd76a', 0.12, 0.225, 0, 0.38, -0.108, 0.12, 20).rotation.x = Math.PI / 2; kit.box(things[1], '#5fb8b0', 0.2, 0.18, 0.23, 0, 0.08, 0) // a jukebox
  { const s = kit.live(things[2]); kit.lathe(s, '#8fc4ae', [[0.12, 0], [0.07, 0.3], [0.06, 0.42], [0, 0.43]], 0, 0.12, 0, 12); kit.box(s, '#b9a58a', 0.26, 0.12, 0.26); kit.ball(s, '#8fc4ae', 0.055, 0, 0.59, 0); for (let i = 0; i < 5; i++) kit.rod(s, '#8fc4ae', [0, 0.62, 0], [0.09 * Math.cos(0.5 + i * 0.54), 0.63 + 0.06 * Math.sin(0.5 + i * 0.54), 0], 0.008); kit.rod(s, '#8fc4ae', [0.06, 0.5, 0], [0.12, 0.76, 0], 0.018); kit.cone(s, '#e2b04a', 0.035, 0.07, 0.12, 0.76, 0) } // a very small statue
  const at: P2[] = [[-1.55, 0.35], [-0.95, 0.55], [2.05, 0.5]], pairs = [0, 1].map((i) => kit.person(g, 0, 0, 0, { coat: i ? '#ffd23f' : '#3b7ea1', hair: i ? '#e0b04a' : '#2b2024', trousers: i ? '#c8303c' : '#2f3a5c', size: 1.35 }))
  const aunt = kit.person(g, -2.35, 0.02, 0.1, { coat: '#7a4d8c', trousers: '#3b3530', hair: '#e8e6e0', size: 1.2, turn: 0.6 })
  secret('brooklyn', g, {
    seconds: 11,
    cues: [[0.3, () => { sound.note(58, { voice: 'brass', dur: 0.2 }); sound.note(62, { voice: 'brass', dur: 0.2 }); sound.note(58, { voice: 'brass', dur: 0.45, delay: 0.3 }); sound.note(62, { voice: 'brass', dur: 0.45, delay: 0.3 }) }], [2.7, () => sound.glide(200, 320, { dur: 0.25, type: 'triangle' })], ...[3, 3.6, 4.2].flatMap((s, i): Cue[] => [[s, () => sound.glide(300, 700, { dur: 0.4, type: 'triangle', vol: 0.07 })], [s + 0.6, () => sound.note([43, 48, 55][i], { voice: 'wood', vol: 0.2 })]]),
      // Own rock and roll: a walking bass and a few cheerful chords.
      ...Array.from({ length: 16 }, (_, i): Cue => [5.3 + i * 0.3, () => { sound.note([36, 40, 43, 45, 46, 45, 43, 40, 41, 45, 48, 50, 43, 47, 36, 36][i] + 12, { voice: 'wood', dur: 0.2, vol: 0.18 }); if (i % 2) { for (const n of [64, 67, 70]) sound.note(n + (i > 7 && i < 12 ? 1 : 0), { voice: 'brass', dur: 0.1, vol: 0.045 }); sound.hiss({ from: 3200, to: 1600, dur: 0.07, vol: 0.05 }) } }])],
    idle(t) { const k = Math.floor(t * 1.4) % 2; bulbs.forEach((b, i) => (b.visible = i === k)); caddy.visible = false; aunt.head.rotation.y = 0.5 * Math.sin(t * 0.6) },
    play(t) {
      const on = Math.floor(t * (t > 5.2 ? 6.6 : 1.4)) % 2; bulbs.forEach((b, i) => (b.visible = i === on || t <= 0))
      const come = ramp(t, 0, 2.4), go = ramp(t, 9.9, 10.9); caddy.visible = t > 0; caddy.position.set(lerp(3.6, 0.5, come) - 4.2 * go, 0.03, 0.72); caddy.rotation.y = Math.PI; caddy.scale.setScalar(Math.max(0.01, 1.15 * hold(t, 0, 0.35, 10.5, 10.9)))
      body.rotation.z = 0.05 * boing(t, 2.35, 11, 2.5) + (t > 5.3 && t < 9.8 ? 0.03 * Math.sin(t * 10.5) : 0); lid.rotation.z = -1.1 * hold(t, 2.6, 2.9, 4.6, 5)
      things.forEach((o, i) => { const s = 3 + i * 0.6, k = part(t, s, s + 0.6), from = V(1.15, 0.35, 0.72); o.position.lerpVectors(from, V(at[i][0], 0.03, at[i][1]), k); o.position.y += 1.1 * hop(k, 0, 1); o.rotation.set(0, 0, (1 - k) * 5 + (t > 5.3 && t < 9.7 ? 0.08 * Math.sin(t * 10.5 + i) : 0)); size(o, t > s && t < 10.4 ? Math.min(1, 0.3 + k) * 1.1 * (1 - ramp(t, 9.5, 9.85)) : 0) })
      const out = t > 4.7 && t < 9.9; him.visible = her.visible = !out
      pairs.forEach((p, i) => {
        const s = i ? 1 : -1, beat = (t - 5.3) * 10.47, dance = hold(t, 5.2, 5.4, 9.5, 9.7), spin = i ? TAU * ramp(t, 7.4, 8.2) : 0
        size(p.g, out ? 1.35 * pop(part(t, 4.7, 5)) * (1 - ramp(t, 9.65, 9.9)) : 0); p.g.position.set(0.3 + s * 0.27 + 0.1 * Math.sin(beat / 4) * dance, 0.03 + 0.06 * Math.abs(Math.sin(beat / 2)) * dance, 1.32); p.g.rotation.y = -s * 1.2 + spin
        p.armL.rotation.x = -1.4 * dance + 0.5 * Math.sin(beat / 2) * dance; p.armR.rotation.x = -1.4 * dance - 0.5 * Math.sin(beat / 2) * dance; p.legL.rotation.x = 0.6 * Math.sin(beat / 2) * dance; p.legR.rotation.x = -p.legL.rotation.x
      })
      const wow = hold(t, 2, 2.3, 4.8, 5.1), tap = hold(t, 5.8, 6, 9.5, 9.8); aunt.armL.rotation.z = -2.4 * wow; aunt.armR.rotation.z = 2.4 * wow; aunt.g.position.y = 0.02 + 0.07 * Math.abs(Math.sin((t - 5.3) * 5.2)) * tap; aunt.head.rotation.y = 0
    },
    focus: 0.1, look: [0.1, 1, 0.5], photo: 7.8,
  })
}

/** Loshavn: small boats, one large guest, and a piece of paper. */
export function loshavn({ kit, sound, sparks, secret }: W, F: T.Object3D) {
  const g = kit.live(F)
  skerry(kit, g, -1.5, -0.9, 1.7, 0.3, 0.5, 71); skerry(kit, g, 0.75, 0.95, 0.55, 0.42, 0.3, 72)
  for (const [x, z, a, r] of [[-2.5, -1, 0.3, TILE], [-1.55, -0.4, 0, TILE], [-0.6, -1, -0.3, DARK], [-1.55, -1.6, 0.1, TILE]] as const) kit.house(g, WHITE, x, z, { w: 0.62, d: 0.72, h: 0.42, y: 0.28, turn: a, roof: r })
  kit.box(g, '#a88560', 1.5, 0.08, 0.3, -1.2, 0.12, 0.35); kit.flag(g, -0.55, 0.28, -0.25, { h: 0.95, field: '#c8102e', cross: '#ffffff' })
  const guest = ship(kit, g, '#5a3a2c', '#fff3d6', 2.3, 1), ensign = kit.live(guest, -1.1, 0.55, 0); kit.rod(ensign, '#7a5238', [0, -0.2, 0], [0, 0.45, 0], 0.015); kit.box(ensign, '#fffdf6', 0.36, 0.24, 0.02, -0.2, 0.2, 0); kit.box(ensign, '#c8202f', 0.36, 0.05, 0.025, -0.2, 0.295, 0); kit.box(ensign, '#c8202f', 0.05, 0.24, 0.025, -0.2, 0.2, 0)
  const crew = ['#23356b', '#c8202f'].map((c, i) => { const p = kit.person(guest, -0.05 + i * 0.42, 0.24, -0.2, { coat: c, trousers: '#f4efe2', size: 1.05 }); if (i) { kit.disk(p.head, '#23263a', 0.13, 0.03, 0, 0.13, 0); kit.disk(p.head, '#23263a', 0.08, 0.08, 0, 0.15, 0) } return p })
  const boats = [0, 1].map((i) => { const b = kit.boat(g, 0, 0, { color: i ? '#3f6f5a' : '#8a5a34', len: 1.15, cabin: '' }); for (const [x, c] of [[-0.36, '#5b6e3f'], [0.24, '#4c5b7c']] as const) if (!(i === 0 && x > 0.2)) statue(kit, b, x, 0.04, 0, { coat: c, hair: ['#6d4630', '#e0b04a', '#2b2024'][i + (x > 0.1 ? 1 : 0)], size: 1.05, turn: Math.PI / 2 }); const rower = kit.person(b, 0.02, 0.04, 0, { coat: '#8a4a35', trousers: '#3b3530', hair: '#4a3626', size: 1.05, turn: -Math.PI / 2 }); rower.armL.rotation.x = rower.armR.rotation.x = -1.25 // sits with the back to where they are going, as one does
    const oars = [-1, 1].map((s) => { const o = kit.live(b, -0.16, 0.17, s * 0.19); kit.rod(o, '#e0c08a', [0, 0.14, -s * 0.09], [0, -0.2, s * 0.42], 0.018); return { o, s } }); return { b, oars, rower } })
  const boss = kit.person(boats[0].b, 0.27, 0.05, 0, { coat: '#a8202c', trousers: '#3b3530', hair: '#4a3626', size: 1.2, turn: Math.PI / 2 }), letter = kit.live(boss.armR, 0.03, -0.17, 0.03); kit.box(letter, '#fff3d0', 0.02, 0.34, 0.25, 0, -0.32, 0); for (let i = 0; i < 4; i++) kit.box(letter, '#6b5a48', 0.024, 0.015, 0.17, 0, -0.08 - i * 0.05, 0); kit.ball(letter, '#c8202f', 0.045, 0, -0.29, 0.05, 0.045, 0.045)
  const lane = curve([[-8.4, 3.9], [-6.4, 3.7], [-4.4, 3.2]]), home = curve([[-4.4, 3.2], [-3.8, 2.5], [-3.2, 2], [-2.5, 1.85]]), ways = [curve([[-2.6, 1.2], [-3, 1.8], [-3.6, 2.2]]), curve([[-0.9, 1.2], [-1.1, 2.3], [-2, 3.1]])] // all on the open side: there is land to the east
  const folk = ['#e9b23b', '#3b7ea1', '#7a4d8c'].map((c, i) => { const d = doll(kit, g, c, { skirt: ['#a8433a', '#23356b', '#4a4658'][i], hair: ['#e0b04a', '#6d4630', '#d8d8d8'][i] }); d.position.set(-1.8 + i * 0.4, 0.2, 0.35); return d })
  secret('privateers', g, {
    seconds: 11.5,
    cues: [[0.3, () => sound.tune('67:.5 69:.5 71:.5 74 71:.5', { voice: 'glass', bpm: 150, vol: 0.08 })], [2.3, () => sound.tune('43:.5 43:.5 46', { voice: 'wood', bpm: 200, vol: 0.2 })], ...Array.from({ length: 5 }, (_, i): Cue => [2.8 + i * 0.35, () => sound.hiss({ from: 700, to: 300, dur: 0.25, vol: 0.08 })]), [4.6, () => { sound.tune('60:.5 60:.25 60:.25 67', { voice: 'brass', bpm: 160, vol: 0.09 }) }], [5.7, () => sound.glide(700, 330, { dur: 0.6, type: 'triangle' })], [7, () => sound.tune('60:.5 64:.5 67:.5 72:.5 67:.5 72', { voice: 'brass', bpm: 170, vol: 0.09 })], [9.4, () => { for (let i = 0; i < 6; i++) sound.note(84 + (i % 3) * 4, { voice: 'bell', delay: i * 0.09, dur: 0.2, vol: 0.05 }); sparks.burst(spot(g, -1.4, 0.9, 0.7), { n: 26, colors: ['#ffd76a', '#e2b04a'], up: 1, speed: 0.5, size: 0.025 }) }]],
    play(t) {
      const a = ramp(t, 0, 3.4), b = ramp(t, 6.4, 9.2), gone = 1 - ramp(t, 10.7, 11.3)
      if (b > 0) sail(guest, home, b); else sail(guest, lane, a); guest.position.y = -0.02 + 0.02 * Math.sin(t * 3); size(guest, t > 0 ? part(t, 0, 0.4) * gone : 0)
      const row = hold(t, 2.5, 2.7, 4.3, 4.6) + hold(t, 6.3, 6.6, 8.8, 9.1)
      boats.forEach(({ b: o, oars, rower }, i) => {
        const k = ramp(t, 2.4 + i * 0.2, 4.4 + i * 0.2)
        if (b > 0 && t < 10.9) { const d = home.getTangentAt(Math.min(1, b)), p = guest.position, s = i ? 1 : -1, l = Math.hypot(d.x, d.z); o.position.set(p.x + (d.x / l) * 1.75 - (d.z / l) * 0.56 * s, 0, p.z + (d.z / l) * 1.75 + (d.x / l) * 0.56 * s); const f = ways[i].getPointAt(1); o.position.lerp(f, 1 - ramp(t, 6.1, 7)); o.rotation.y = Math.atan2(-d.z, d.x) }
        else sail(o, ways[i], t > 10.9 ? 0 : k)
        size(o, t > 10.6 ? Math.max(1 - part(t, 10.6, 10.85), part(t, 11.1, 11.4)) : 1); if (t > 10.9) sail(o, ways[i], 0)
        oars.forEach(({ o: q, s }) => { q.rotation.y = s * 0.4 * Math.sin(t * 7) * row; q.rotation.x = -s * 0.16 * Math.cos(t * 7) * row }); rower.g.rotation.x = -0.12 * Math.sin(t * 7) * row
      })
      const show = hold(t, 4.4, 4.7, 6, 6.3), won = hold(t, 9.3, 9.6, 10.4, 10.6), ouch = hold(t, 5.5, 5.8, 9.6, 10); boss.armR.rotation.x = Math.PI * -0.86 * show; boss.armR.rotation.z = 2.5 * won; letter.visible = show > 0.05; boss.g.rotation.y = Math.PI / 2 - 1.3 * show
      crew.forEach((c, i) => { c.armL.rotation.z = -2.7 * ouch; c.armR.rotation.z = 2.7 * ouch; c.head.rotation.x = 0.3 * hold(t, 4.8, 5, 5.4, 5.6); c.g.rotation.y = Math.PI + 0.2 - i * 0.3 })
      folk.forEach((f, i) => { size(f, t > 0 ? 1.05 * part(t, 7 + i * 0.2, 7.3 + i * 0.2) * (1 - ramp(t, 10.8, 11.2)) : 0); f.position.y = 0.2 + 0.12 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 8.8, 9, 10.4, 10.7) })
    },
    solo: true, focus: 0.13, look: [-1.6, 0.9, 1.4], photo: 5,
  })
}

/** Ny-Hellesund: a poet, three signs, and room for a fourth. */
export function hellesund({ kit, sound, sparks, secret }: W, F: T.Object3D) {
  const g = kit.live(F)
  skerry(kit, g, 0, 0, 1.6, 0.34, 0.45, 81); skerry(kit, g, -2.7, -0.6, 1, 0.24, 0.5, 83); skerry(kit, g, 2.4, 0.9, 0.5, 0.15, 0, 85)
  for (const [x, z, a, y] of [[-3.1, -0.8, 0.3, 0.25], [-2.3, -0.4, -0.2, 0.25], [-0.75, -0.55, 0.2, 0.35]] as const) kit.house(g, WHITE, x, z, { w: 0.52, d: 0.62, h: 0.36, y, turn: a, roof: TILE })
  kit.box(g, '#a88560', 0.8, 0.07, 0.26, -2.45, 0.1, 0.35)
  const post = kit.group(g, 0.45, 0.34, 0); kit.rod(post, '#8a6a4a', [0, 0, 0], [0, 1.75, 0], 0.045)
  const arm = (p: T.Object3D, text: string, y: number, s: number, turn: number, bg = '#fffdf6', ink = '#2b3a5c') => { const b = kit.live(p, 0, y, 0.06); b.rotation.y = turn; const w = 1.02; kit.cut(b, bg, s > 0 ? [[-0.12, 0], [w, 0], [w + 0.14, 0.13], [w, 0.26], [-0.12, 0.26]] : [[0.12, 0], [-w, 0], [-w - 0.14, 0.13], [-w, 0.26], [0.12, 0.26]], 0.04); const t = kit.sign(b, text, 0.17, s * 0.5, 0.13, 0.026, { bg, ink, font: '700 84px Georgia, serif' }); t.scale.x = 0.92 / (0.17 * (0.7 + text.length * 0.5)); return b }
  arm(post, 'NORDLAND', 1.42, 1, 0.15); arm(post, 'ØSTLAND', 1.12, 1, -0.12); arm(post, 'VESTLAND', 1.27, -1, 0.1)
  const fresh = arm(post, 'SØRLAND', 0.76, -1, -0.08, '#ffd76a', '#a8202c')
  const krag = kit.person(g, -0.35, 0.36, 0.62, { coat: '#f4ead2', trousers: '#d9cba8', hair: '#6d4630', size: 1.6, turn: 0.5 }); kit.disk(krag.head, '#ecd28a', 0.16, 0.02, 0, 0.115, 0); kit.disk(krag.head, '#ecd28a', 0.09, 0.075, 0, 0.125, 0); kit.disk(krag.head, '#23263a', 0.093, 0.025, 0, 0.13, 0); kit.ball(krag.head, '#6d4630', 0.03, 0, 0.035, 0.08, 0.012, 0.02)
  const book = kit.live(krag.armL, -0.03, -0.17, 0.05); kit.box(book, '#a8433a', 0.15, 0.02, 0.2, 0, 0, 0); kit.box(book, '#ffffff', 0.13, 0.022, 0.18, 0, 0.004, 0); const pen = kit.live(krag.armR, 0.03, -0.16, 0.02); kit.rod(pen, '#ffffff', [0, 0, 0], [0.02, 0.14, -0.05], 0.012)
  const hammer = kit.live(krag.armR, 0.03, -0.16, 0); kit.rod(hammer, '#a87a4c', [0, 0, -0.03], [0, 0, 0.22], 0.016); kit.box(hammer, '#50545e', 0.07, 0.14, 0.07, 0, -0.07, 0.22)
  const locals = ['#3b7ea1', '#d8573c', '#5b9a78'].map((c, i) => doll(kit, g, c, { hair: ['#d8d8d8', '#e0b04a', '#6d4630'][i], skirt: i === 1 ? '#8c4fa0' : undefined, hat: i ? undefined : '#23356b' })), gull = kit.gull(g, 0, 0, 0, 1.2)
  const NAILS = [5.1, 5.5, 5.9]
  secret('krag', g, {
    seconds: 10.5,
    cues: [...[0.5, 1, 1.5].map((s, i): Cue => [s, () => sound.note([64, 67, 62][i], { voice: 'glass', dur: 0.4, vol: 0.09 })]), [2, () => sound.glide(420, 300, { dur: 0.4, type: 'triangle' })], [3.3, () => sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 220 })], ...Array.from({ length: 5 }, (_, i): Cue => [3.8 + i * 0.14, () => sound.hiss({ from: 3000, to: 2400, dur: 0.07, vol: 0.05 })]), ...NAILS.map((s): Cue => [s + 0.1, () => { sound.note(57, { voice: 'wood', vol: 0.25, dur: 0.15 }); sparks.burst(spot(post, 0.05, 0.89, 0.12), { n: 6, colors: ['#ffd76a'], up: 0.5, speed: 0.3, size: 0.02 }) }]), [6.7, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { voice: 'brass', bpm: 170, vol: 0.09 })], [8.2, () => sound.glide(1200, 850, { dur: 0.3, type: 'sawtooth', vol: 0.03 })]],
    idle(t) { krag.head.rotation.y = -0.4 + 0.5 * Math.sin(t * 0.5); krag.armL.rotation.x = -1.2; krag.armR.rotation.x = -1.2 + 0.12 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.8)) },
    play(t) {
      // North, east, west … and nothing. He looks, thinks, writes, and helps himself to a hammer.
      const look = hold(t, 0.2, 0.5, 1.9, 2.2), think = hold(t, 2, 2.3, 3.1, 3.4), write = hold(t, 3.5, 3.7, 4.4, 4.6), nail = t > 4.6 && t < 6.2, go = ramp(t, 4.4, 4.95) * (1 - ramp(t, 6.2, 6.75)), joy = hold(t, 6.6, 6.9, 9, 9.4)
      krag.g.position.set(lerp(-0.35, 0.83, go), 0.36 + 0.16 * hop(t, 3.2, 3.6) + 0.05 * Math.abs(Math.sin(go * 9.42)), lerp(0.62, 0.34, go)); krag.g.rotation.y = lerp(0.5, 3.81, go); krag.head.rotation.set(-0.35 * look, 0.9 * look + 0.25 * Math.sin(t * 6) * look, 0.35 * think)
      krag.armL.rotation.x = -1.2 * (1 - joy); krag.armR.rotation.x = nail ? -1.4 : -1.2 * (1 - joy) + 0.2 * Math.sin(t * 26) * write - 0.9 * think; if (nail) for (const s of NAILS) krag.armR.rotation.x -= 1.1 * hop(t, s - 0.28, s + 0.1)
      krag.armL.rotation.z = -2.5 * joy; krag.armR.rotation.z = 2.5 * joy; hammer.visible = nail; pen.visible = !nail && joy < 0.5; book.visible = joy < 0.5 && !nail
      size(fresh, t > 4.6 ? pop(part(t, 4.6, 4.95)) * (1 - ramp(t, 9.8, 10.2)) : 0); fresh.rotation.z = -0.45 * (1 - ramp(t, 5.6, 5.95)) + 0.06 * boing(t, 5.95, 20, 4)
      locals.forEach((d, i) => { const k = ramp(t, 6 + i * 0.15, 7 + i * 0.15); size(d, t > 0 ? 1.3 * part(t, 6 + i * 0.15, 6.3 + i * 0.15) * (1 - ramp(t, 9.5, 9.9)) : 0); d.position.set(lerp(1.35, 0.68 + i * 0.33, k), 0.35 + 0.1 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 7, 7.2, 8.8, 9.2), lerp(-0.3, 0.3 + (i % 2) * 0.38, k)); d.rotation.y = -0.6 })
      const fly = ramp(t, 7, 8.2), off = ramp(t, 9.2, 10.2); gull.visible = t > 6.9 && t < 10.25; gull.position.set(lerp(3, 0.45, fly) - 3 * off, lerp(2.6, 2.18, fly) + 0.5 * off, 0); gull.rotation.y = Math.PI; gull.flap(t * (fly > 0.98 && off < 0.02 ? 0 : 16))
    },
    focus: 0.1, look: [-0.05, 1.45, 0.3], photo: 8,
  })
}

/** Åmli: the pond, the house with the front door under water, and two who go abroad. */
export function amli({ kit, sound, sparks, secret }: W, F: T.Object3D) {
  const g = kit.live(F), brown = '#7d5534', pond = Array.from({ length: 12 }, (_, i): P2 => { const a = (i / 12) * TAU, q = 1.5 * (0.88 + 0.22 * dice(i, 6)); return [-0.45 + Math.cos(a) * q * 1.1, -0.1 + Math.sin(a) * q * 0.75] })
  kit.area(g, '#6f8f56', pond.map(([x, z]): P2 => [(x + 0.45) * 1.13 - 0.45, (z + 0.1) * 1.16 - 0.1]), { h: 0.08 }); kit.area(g, kit.water('#3c7f92', '#93c9c6'), pond, { h: 0.1 })
  const stick = (p: T.Object3D, x: number, y: number, z: number, a: number, len: number, i: number) => { const s = kit.rod(p, ['#8a6a4a', '#a3805a', '#6e5238'][i % 3], [-len / 2, 0, 0], [len / 2, 0.05 * (dice(i, 2) - 0.5), 0], 0.028); const q = kit.group(p, x, y, z); q.rotation.y = a; q.add(s); return q }
  for (let i = 0; i < 30; i++) { const k = i / 29; stick(g, lerp(0.55, 1.25, k) + 0.12 * (dice(i, 1) - 0.5), 0.06 + 0.17 * dice(i, 4), lerp(0.95, -0.75, k), 1.2 + 0.9 * (dice(i, 3) - 0.5), 0.55, i) } // the dam
  const lodge = kit.group(g, -1.1, 0.04, -0.35); kit.ball(lodge, '#8a6a4a', 0.5, 0, 0, 0, 0.42); for (let i = 0; i < 26; i++) { const a = dice(i, 7) * TAU, r = 0.46 * Math.sqrt(dice(i, 8)); stick(lodge, Math.cos(a) * r, 0.42 * Math.sqrt(1 - (r / 0.52) ** 2) + 0.01, Math.sin(a) * r, dice(i, 9) * 3, 0.42, i) }
  const beaver = (s = 1) => {
    const b = kit.live(g), body = kit.live(b); kit.ball(body, brown, 0.17, 0, 0.18, 0, 0.17, 0.13); kit.ball(body, '#96693f', 0.12, 0.06, 0.15, 0, 0.13, 0.1)
    const head = kit.live(body, 0.15, 0.32, 0); kit.ball(head, brown, 0.11, 0, 0, 0, 0.095, 0.095); kit.ball(head, '#96693f', 0.06, 0.08, -0.025, 0, 0.05, 0.06); kit.ball(head, '#2b2024', 0.022, 0.135, 0, 0); kit.box(head, '#ff9d3c', 0.015, 0.05, 0.045, 0.125, -0.09, 0); for (const k of [-1, 1]) { kit.ball(head, '#1f181a', 0.014, 0.075, 0.04, k * 0.06); kit.ball(head, '#6b4628', 0.03, -0.03, 0.09, k * 0.07) }
    const tail = kit.live(body, -0.15, 0.08, 0); kit.ball(tail, '#4a3a34', 0.15, -0.13, 0, 0, 0.02, 0.085); const arm = kit.live(body, 0.1, 0.24, 0.1); kit.rod(arm, brown, [0, 0, 0], [0.09, -0.05, 0.01], 0.03)
    b.scale.setScalar(s); return { b, body, head, tail, arm, s }
  }
  const pair = [beaver(1.35), beaver(1.25)], kids = [beaver(0.75), beaver(0.7)]
  // A birch that has been worked on for some time.
  kit.cone(g, '#efe2c4', 0.11, 0.16, 0.45, 0.02, -1.15, 9); kit.disk(g, '#e9e4d8', 0.1, 0.12, 0.45, 0, -1.15, 0.1, 9)
  const birch = kit.live(g, 0.45, 0.17, -1.15); { const c = kit.cone(birch, '#efe2c4', 0.1, 0.14, 0, 0, 0, 9); c.rotation.x = Math.PI; c.position.y = 0.13 } kit.disk(birch, '#f2eee4', 0.095, 1.5, 0, 0.12, 0, 0.05, 9); for (const [y, s] of [[0.4, 1], [0.7, -1], [1, 1]]) kit.box(birch, '#4a4642', 0.07, 0.03, 0.03, s * 0.05, y, 0.05); for (const [x, y, z, r] of [[0, 1.75, 0, 0.36], [0.22, 1.5, 0.1, 0.25], [-0.22, 1.45, -0.05, 0.26]]) kit.ball(birch, '#8fbf5a', r, x, y, z)
  const wagon = kit.live(g), door = kit.live(wagon, 0, 0.12, -0.27); // the side towards the pond is let down
  for (const x of [-0.56, 0.56]) kit.box(wagon, '#a8502c', 0.04, 0.5, 0.5, x, 0.12, 0); kit.box(wagon, '#5b4334', 1.2, 0.05, 0.54, 0, 0.09, 0); kit.box(wagon, '#e6dfcc', 1.24, 0.04, 0.6, 0, 0.98, 0); for (const x of [-0.54, 0.54]) for (const z of [-0.23, 0.23]) kit.rod(wagon, '#5b4334', [x, 0.1, z], [x, 1, z], 0.022)
  kit.box(door, '#a8502c', 1.15, 0.27, 0.03); kit.box(wagon, '#a8502c', 1.15, 0.27, 0.03, 0, 0.12, 0.27); kit.sign(wagon, 'SVERIGE', 0.2, 0, 0.255, 0.29, { bg: '#ffd23f', ink: '#1d5a9c', font: '700 90px sans-serif' }); for (const x of [-0.36, 0.36]) for (const z of [-0.2, 0.2]) kit.disk(wagon, '#2b2d36', 0.09, 0.04, x, 0.07, z - 0.02, 0.09, 12).rotation.x = Math.PI / 2
  for (const z of [1.42, 1.82]) kit.rod(g, '#6a6d75', [-2.6, 0.035, z], [2.6, 0.035, z], 0.018); for (let i = 0; i < 14; i++) kit.box(g, '#7a5f4a', 0.1, 0.03, 0.6, -2.5 + i * 0.385, 0, 1.62)
  const pack = kit.live(g); kit.box(pack, '#b5703a', 0.24, 0.17, 0.12); kit.box(pack, '#7a4a2c', 0.25, 0.02, 0.125, 0, 0.1, 0); kit.rod(pack, '#7a4a2c', [-0.04, 0.2, 0], [0.04, 0.2, 0], 0.012)
  const swim = (t: number, i: number): [number, number, number] => { const a = t * 0.35 + i * 3.1; return [-0.35 + Math.cos(a) * 0.72, 0.16 + Math.sin(a) * 0.55, a] }
  const float = ({ b, s }: typeof kids[0], x: number, z: number, a: number, t: number) => { b.position.set(x, -0.1 * s + 0.01 + 0.01 * Math.sin(t * 3), z); b.rotation.set(0, a, 0); b.scale.setScalar(s) }
  const rest = (t: number) => { pair.forEach((p, i) => (i ? 0 : (p.b.position.set(0.12, 0.08, -1.05), p.b.rotation.set(0, 0.3, 0), p.b.scale.setScalar(p.s), p.head.rotation.set(0, 0.2 * Math.sin(t * 22), 0.1 * Math.sin(t * 15) * Math.max(0, Math.sin(t * 0.9)))))); const [x, z, a] = swim(t, 0); float(pair[1], x, z, -a - Math.PI / 2, t); kids.forEach((k, i) => { const [u, v, b] = swim(t * 1.2, i * 0.35 + 1.2); float(k, u * 0.9, v * 0.8, -b - Math.PI / 2, t) }) }
  secret('beaver', g, {
    seconds: 12,
    cues: [...Array.from({ length: 8 }, (_, i): Cue => [0.3 + i * 0.17, () => sound.hiss({ from: 2600, to: 1800, dur: 0.07, vol: 0.07 })]), [1.8, () => sound.glide(300, 160, { dur: 0.7, type: 'triangle', vol: 0.09 })], [2.6, () => { sound.note(36, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 1600, to: 300, dur: 0.6, vol: 0.18 }); sparks.burst(spot(g, -0.3, 0.3, -0.2), { n: 26, colors: ['#ffffff', '#93c9c6', '#8fbf5a'], up: 1.1, speed: 0.6, size: 0.03 }) }], [3.7, () => { sound.glide(880, 940, { dur: 0.35, vol: 0.07 }); sound.glide(1100, 1170, { dur: 0.35, vol: 0.06 }) }], [5.6, () => sound.tune('60:.5 64:.5 67', { voice: 'wood', bpm: 170, vol: 0.14 })], [7.4, () => { sound.glide(880, 940, { dur: 0.5, vol: 0.07 }); sound.glide(1100, 1170, { dur: 0.5, vol: 0.06 }) }], ...Array.from({ length: 9 }, (_, i): Cue => [7.9 + i * 0.26, () => sound.hiss({ from: 600, to: 280, dur: 0.14, vol: 0.09 })]), [8.4, () => sound.tune('72:.5 71:.5 67:1 69:.5 67:.5 64:1.5', { voice: 'glass', bpm: 150, vol: 0.09 })]],
    idle: rest,
    play(t) {
      const again = part(t, 11.3, 11.8)
      birch.rotation.set(-0.0, 0, 0); birch.rotation.x = lerp(0, 1.42, ramp(t, 1.7, 2.6) ** 2) + 0.05 * boing(t, 2.6, 16, 5); birch.rotation.y = -0.55; size(birch, t > 3.4 ? Math.max(1 - ramp(t, 3.4, 4), again) : 1); if (t > 11) birch.rotation.x = 0
      if (t <= 0) return void (rest(0), size(wagon, 0), size(pack, 0), (door.rotation.x = 0), [...pair, ...kids].forEach((b) => { b.arm.rotation.z = 0; b.body.rotation.z = 0; b.tail.rotation.z = 0 }))
      const arrive = ramp(t, 3.3, 4.6), leave = part(t, 7.8, 10.8) ** 1.7, wx = lerp(-2.4, 0.3, arrive) + 2.6 * leave; size(wagon, part(t, 3.2, 3.5) * (1 - ramp(t, 10.2, 10.8))); wagon.position.set(wx, 0.04, 1.62); door.rotation.x = -1.6 * hold(t, 4.7, 5, 6.9, 7.3)
      pair.forEach((p, i) => {
        const [sx, sz] = i ? [-0.35, 0.65] : [0.12, -1.05], hopIn = part(t, 6.1 + i * 0.3, 6.6 + i * 0.3), walk = ramp(t, 4.3 + i * 0.3, 6 + i * 0.3), X = wx + (i * 0.5 - 0.26) * wagon.scale.x, y = 0.08 + 0.1 * ramp(walk, 0.75, 1)
        if (t > 11) { const k = part(t, 11.4, 11.9); if (i) { const [x, z, a] = swim(0, 0); float(p, x, z, -a - Math.PI / 2, 0) } else { p.b.position.set(0.12, 0.08, -1.05); p.b.rotation.y = 0.3 } p.b.scale.setScalar(Math.max(0.01, p.s * k)); p.arm.rotation.z = p.tail.rotation.z = p.body.rotation.z = 0; return }
        const road: [number, number] = i ? [lerp(sx, 0.42, walk), lerp(sz, 1.18, walk)] : [lerp(sx, 1.62, Math.sin(walk * Math.PI / 2) * (1 - walk)) * (1 - walk) + -0.05 * walk + 1.35 * hop(walk, 0, 1), lerp(sz, 1.18, walk)]
        p.b.position.set(lerp(road[0], X, hopIn), lerp(y, 0.16, hopIn) + 0.08 * hop(hopIn, 0, 1) + (walk > 0 && walk < 1 ? 0.05 * Math.abs(Math.sin(t * 11 + i)) : 0), lerp(road[1], 1.66, hopIn)); p.b.scale.setScalar(Math.max(0.01, p.s * (1 - ramp(t, 10.2, 10.8))))
        const chew = i ? 0 : 1 - part(t, 1.6, 1.8); p.b.rotation.set(0, walk <= 0 ? (i ? 0 : 0.3 - 1.2 * ramp(t, 1.7, 2)) : lerp(-1.4, -0.9 - i * 0.9, hopIn), 0); p.head.rotation.set(0, 0.25 * Math.sin(t * 24) * chew, 0.12 * Math.sin(t * 17) * chew); p.arm.rotation.z = (2 + 0.5 * Math.sin(t * 12 + i)) * hold(t, 7.3, 7.6, 10.2, 10.6); p.body.rotation.z = 0.06 * Math.sin(t * 6) * part(t, 7.3, 7.6); p.tail.rotation.z = 0.7 * hop(t, 2.8, 3.1)
      })
      // The children stay, and keep the pond.
      kids.forEach((k, i) => { const up = ramp(t, 6.4, 7.2) * (1 - ramp(t, 10.6, 11.3)), [u, v, b] = swim(0, i * 0.35 + 1.2), x = lerp(u * 0.9, -0.75 + i * 0.4, up), z = lerp(v * 0.8, 1.12, up); if (up < 0.02) float(k, u * 0.9, v * 0.8, -b - Math.PI / 2, 0); else { k.b.position.set(x, lerp(-0.1 * k.s + 0.01, 0.07, up) + 0.08 * Math.abs(Math.sin(t * 9 + i)) * hold(t, 8, 8.2, 10, 10.4), z); k.b.rotation.y = lerp(-b - Math.PI / 2, -0.7, up) } k.arm.rotation.z = (2 + 0.6 * Math.sin(t * 13 + i)) * hold(t, 7.6, 7.9, 10, 10.4) })
      size(pack, part(t, 4.6, 4.9) * (1 - ramp(t, 10.2, 10.7))); const p = pair[0].b.position; pack.position.set(p.x + 0.12, p.y + 0.02, p.z + 0.26 - 0.1 * ramp(t, 6.2, 6.7)); const up = ramp(t, 6.65, 7.2); if (up > 0) pack.position.lerp(V(wx + 0.08, 0.04 + 1.03 * wagon.scale.y, 1.62), up).add(V(0, 0.25 * hop(up, 0, 1), 0.55 * hop(up, 0, 1)))
    },
    focus: 0.1, look: [-0.05, 0.9, 0.5], photo: 9,
  })
}

/** Mandal: the river mouth with the town, the long beach, and the right way to get into the water. */
export function mandal({ kit, sound, sparks, act }: W, F: T.Object3D, foot: Ground) {
  const g = kit.live(F), sand: P2[] = [[-2.7, -0.5], [-1.4, -0.75], [0.2, -0.75], [1.7, -0.6], [2.5, -0.1], [1.8, 0.35], [0.4, 0.62], [-1.2, 0.6], [-2.4, 0.3]]
  kit.area(g, '#e9d6a0', sand.map(([x, z]): P2 => [x * 1.04, z > 0 ? z + 0.22 : z]), { y: -0.05, h: 0.075 }); kit.area(g, '#f4e4b6', sand, { h: 0.1 })
  for (let i = 0; i < 26; i++) { const x = -2.5 + (i / 25) * 4.7, z = -0.95 - 0.55 * dice(i, 3), y = foot(x, z) - 0.05, h = y + 0.75 + 0.35 * dice(i, 4); kit.rod(g, '#a5704a', [x, y, z], [x, h - 0.15, z], 0.028); kit.ball(g, i % 2 ? '#4f7f4e' : '#5b8a55', 0.2, x, h - 0.1, z, 0.13); kit.ball(g, '#477647', 0.15, x + 0.1, h - 0.2, z + 0.06, 0.09) } // pines
  for (const [x, z, a, c] of [[3.3, -0.65, 0.1, WHITE], [4.2, -0.35, -0.1, '#f3dfa6'], [3.5, -1.75, 0.2, WHITE], [4.4, -1.4, -0.2, WHITE], [5.2, -0.85, 0, '#fdf6e6']] as const) kit.house(g, c, x, z, { w: 0.6, d: 0.7, h: 0.45, y: foot(x, z) - 0.04, turn: a, roof: a > 0.15 ? DARK : TILE })
  for (const [x, z, c] of [[-1.9, 0, '#e8402f'], [-0.9, -0.2, '#3fa9d8'], [0.4, -0.3, '#ffd23f'], [1.6, -0.1, '#5b9a78']] as const) { kit.rod(g, '#ffffff', [x, 0.1, z], [x, 0.62, z], 0.015); kit.cone(g, c, 0.33, 0.15, x, 0.55, z, 9); kit.box(g, '#ffffff', 0.17, 0.02, 0.4, x + 0.2, 0.1, z + 0.15); kit.box(g, c, 0.175, 0.022, 0.1, x + 0.2, 0.1, z + 0.1) }
  const people = [['#e8402f', '#6d4630'], ['#2f7f9f', '#e0b04a'], ['#8c4fa0', '#d8d8d8'], ['#3f9a6a', '#2b2024']].map(([c, hair], i) => kit.person(g, 0, 0, 0, { coat: i % 2 ? c : '#f3c39c', trousers: c, hair, size: 1.35 })), START: P2[] = [[-1.45, 0.3], [-0.45, 0.35], [0.55, 0.32], [1.4, 0.2]]
  const child = kit.person(g, 0, 0, 0, { coat: '#ffd23f', trousers: '#ff7a5c', hair: '#e0b04a', size: 0.95 }), ring = kit.live(child.g, 0, 0.2, 0); { const r = kit.ring(ring, '#ff7a5c', 0.14, 0.045); r.rotation.x = Math.PI / 2 }
  const DIP = 6.6, wet = (x: number, z: number) => spot(g, x, 0.05, z), splash = (x: number, z: number, n: number) => { sound.hiss({ from: 1700, to: 400, dur: 0.45, vol: 0.15 }); sparks.burst(wet(x, z), { n, colors: ['#ffffff', '#bfeaf5'], up: 1.1, speed: 0.5, gravity: 4, size: 0.03 }) }
  act('mandal', g, {
    seconds: 11,
    cues: [[0.2, () => sound.tune('67 69:.5 71:.5 74', { voice: 'glass', bpm: 150, vol: 0.08 })], [1.5, () => { sound.glide(500, 1000, { dur: 0.5, type: 'triangle', vol: 0.09 }) }], [2, () => splash(0.05, 1.9, 34)], ...[2.6, 4.4].map((s): Cue => [s, () => [0, 1, 2, 3].forEach((i) => sound.glide(520 + i * 60, 700 + i * 90, { dur: 0.22, delay: i * 0.09, type: 'triangle', vol: 0.06 }))]), [DIP - 0.7, () => sound.tune('60:.5 62:.5 64:.5', { voice: 'wood', bpm: 180, vol: 0.15 })], [DIP, () => [-1.45, -0.45, 0.55, 1.4].forEach((x, i) => splash(x, 1.85 + 0.1 * (i % 2), 16))], [DIP + 0.75, () => { [0, 1, 2, 3].forEach((i) => sound.glide(500 + i * 70, 1100 + i * 120, { dur: 0.4, delay: i * 0.05, type: 'triangle', vol: 0.06 })) }], [8.2, () => sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 190 })]],
    idle(t) { people.forEach((p, i) => { p.head.rotation.y = 0.5 * Math.sin(t * 0.6 + i * 2) }) },
    play(t) {
      people.forEach((p, i) => {
        // To the knees. To the waist. A short speech. Under.
        const [x, z] = START[i], a = ramp(t, 1.2 + i * 0.15, 2.5 + i * 0.1), b = ramp(t, 3.3 + i * 0.1, 4.3 + i * 0.1), back = ramp(t, 8.6, 10.4), k = (a * 0.55 + b * 0.45) * (1 - back), cold = hold(t, 2.5, 2.7, 3.2, 3.4) + hold(t, 4.3, 4.5, 5.6, 5.8), under = hold(t, DIP - 0.12, DIP + 0.05, DIP + 0.45, DIP + 0.8), happy = hold(t, DIP + 0.7, DIP + 1, 8.6, 9)
        p.g.position.set(x, 0.1 - 0.36 * k - 0.62 * under + 0.1 * happy * Math.abs(Math.sin(t * 8 + i)), lerp(z, 1.95, k)); p.g.rotation.y = back > 0.02 && back < 0.98 ? Math.PI : 0.12 * Math.sin(t * 30 + i) * cold
        p.walk(t * 8 + i, 0.5 * (hold(t, 1.2, 1.4, 2.3, 2.5) + hold(t, 3.3, 3.4, 4.2, 4.3) + hold(t, 8.6, 8.8, 10.2, 10.4)))
        p.armL.rotation.z = -1.3 * cold - 2.6 * happy - 2.9 * hold(t, DIP - 0.7, DIP - 0.4, DIP, DIP + 0.1); p.armR.rotation.z = -p.armL.rotation.z; p.head.rotation.set(-0.3 * cold, 0, 0)
      })
      const run = part(t, 1.3, 2), out = ramp(t, 9, 10.4); child.g.position.set(0.05, t < 2 ? 0.1 + 0.1 * Math.abs(Math.sin(t * 16)) * hold(run, 0, 0.1, 0.8, 1) : lerp(-0.17 + 0.03 * Math.sin(t * 4), 0.1, out), lerp(lerp(-0.45, 1.9, run), -0.45, out)); child.walk(t * 18, 0.8 * hold(t, 1.3, 1.4, 1.9, 2)); child.g.rotation.y = t > 2.1 && t < 9 ? 0.6 * Math.sin(t * 1.2) + 2.8 * hold(t, 3.4, 3.9, 6.2, 6.6) : out > 0.02 && out < 0.98 ? Math.PI : 0
      child.armL.rotation.z = -2.4 * hold(t, 1.2, 1.4, 1.9, 2.2) - 1.8 * hold(t, 3.8, 4.1, 6.1, 6.4) * (0.7 + 0.3 * Math.sin(t * 10)); child.armR.rotation.z = -child.armL.rotation.z
    },
    focus: 0.12, look: [0, 0.8, 0.9], photo: DIP + 1.2,
  })
}

/** Blindleia: Brekkestø in the days when the winter fleet was a bridge. */
export function blindleia({ kit, sound, sparks, act }: W, F: T.Object3D) {
  const g = kit.live(F)
  // The island outside and the shore inside, with the sound between them.
  skerry(kit, g, 0.2, 2.5, 1.5, 0.3, 0.6, 91); skerry(kit, g, -2.6, 2.6, 0.95, 0.26, 0.5, 92); skerry(kit, g, 2.8, 2.5, 0.75, 0.22, 0.4, 93); skerry(kit, g, 0.1, -2.75, 1.7, 0.3, 0.7, 94)
  for (const [x, z, a, c] of [[-0.65, 2.25, 0.2, WHITE], [0.2, 2.95, -0.1, WHITE], [1.05, 2.2, -0.3, '#f3dfa6'], [-0.8, -2.75, 0.1, WHITE], [0.05, -3.05, 0, WHITE], [0.9, -2.7, -0.2, '#d8937a'], [-2.6, 2.6, 0.3, WHITE]] as const) kit.house(g, c, x, z, { w: 0.55, d: 0.65, h: 0.4, y: 0.29, turn: a, roof: TILE })
  kit.box(g, '#a88560', 1.2, 0.08, 0.34, 0.1, 0.14, 1.13); kit.box(g, '#a88560', 1.2, 0.08, 0.34, 0.05, 0.14, -1.13)
  const fleet = [0, 1, 2, 3].map((i) => ship(kit, g, ['#4a3a34', '#2f3a44', '#6b3a2c', '#3a4a40'][i], '#f4ead2', 1.4 - 0.06 * (i % 2), 1.2, true)), SLOT = [-0.7, -0.23, 0.24, 0.7]
  const walker = kit.person(g, 0, 0, 0, { coat: '#d8573c', trousers: '#3b3530', hair: '#e0b04a', size: 1.2 }), basket = kit.live(walker.armL, -0.03, -0.18, 0); kit.ball(basket, '#b5803f', 0.075, 0, -0.03, 0, 0.055); kit.ball(basket, '#f6e7c0', 0.05, 0, 0.01, 0, 0.03)
  const skipper = kit.person(g, 0, 0, 0, { coat: '#23356b', trousers: '#23262e', hair: '#d8d8d8', size: 1.2 }), wife = kit.person(g, 0.3, 0.22, 1.12, { coat: '#7a4d8c', trousers: '#4a4658', hair: '#6d4630', size: 1.15, turn: 2.8 })
  const snow = Array.from({ length: 22 }, () => { const s = kit.live(g); kit.ball(s, '#ffffff', 0.03); return s })
  const ZS = [-1.1, -0.7, -0.23, 0.24, 0.7, 1.12], STEP = 0.62, GO = 4.4
  act('blindleia', g, {
    seconds: 11.5,
    cues: [[0.2, () => sound.hiss({ from: 300, to: 700, dur: 1.8, vol: 0.1 })], ...[1.5, 2.1, 2.7, 3.3].map((s, i): Cue => [s, () => { sound.note(43 + i * 2, { voice: 'wood', vol: 0.18 }); sound.note(79 + i * 2, { voice: 'bell', vol: 0.05 }) }]), ...Array.from({ length: 5 }, (_, i): Cue => [GO + (i + 1) * STEP, () => sound.note([60, 64, 62, 65, 67][i], { voice: 'wood', dur: 0.18, vol: 0.2 })]), [8, () => { sound.tune('72:.5 76:.5 79', { voice: 'glass', bpm: 170 }); sparks.burst(spot(g, 0, 0.9, 1.1), { n: 14, colors: ['#ffd76a', '#ffffff'], up: 0.7, speed: 0.3, size: 0.025 }) }], [9.6, () => sound.hiss({ from: 700, to: 300, dur: 1.4, vol: 0.1 })]],
    play(t) {
      const cold = hold(t, 0.4, 1.4, 9.6, 10.6)
      fleet.forEach((s, i) => { const a = 0.2 + i * 0.6, k = ramp(t, a, a + 1.5), out = ramp(t, 9.4 + i * 0.1, 10.9 + i * 0.1), side = i % 2 ? 1 : -1; s.position.set(side * (4 * (1 - k)) - side * 4 * out + 0.05 * side, 0.05 + 0.01 * Math.sin(t * 2 + i), SLOT[i]); s.rotation.y = side > 0 ? Math.PI : 0; size(s, t > 0 ? hold(t, a, a + 0.4, 10.3 + i * 0.1, 10.9 + i * 0.1) : 0) })
      const step = Math.min(5, Math.max(0, (t - GO) / STEP)), i = Math.min(4, Math.floor(step)), f = Math.min(1, (step - i) * 1.35), deck = (n: number) => (n === 0 || n === 5 ? 0.22 : 0.2)
      walker.g.position.set(-0.2, lerp(deck(i), deck(i + 1), f) + 0.24 * hop(f, 0, 1), lerp(ZS[i] - (i ? 0 : 0.15), ZS[i + 1], f)); size(walker.g, t > 0 ? 1.2 * part(t, 3.6, 3.9) * (1 - ramp(t, 9.3, 9.7)) : 0); walker.g.rotation.y = 0.4 * hold(t, 7.7, 7.9, 9.2, 9.4); walker.armR.rotation.z = 1.4 * hop(f, 0, 1) + 2.4 * hold(t, 7.8, 8, 9, 9.3); walker.armL.rotation.x = -1.1 * hold(t, 7.7, 8, 9, 9.3)
      skipper.g.position.set(0.18, 0.2, -0.23); skipper.g.rotation.y = -0.6; size(skipper.g, t > 0 ? 1.2 * part(t, 3.4, 3.7) * (1 - ramp(t, 9.2, 9.5)) : 0); skipper.armR.rotation.z = (2.4 + 0.4 * Math.sin(t * 12)) * hold(t, 5, 5.3, 6.6, 7)
      wife.armR.rotation.z = (2.3 + 0.4 * Math.sin(t * 11)) * hold(t, 4.6, 4.9, 7.6, 8); size(wife.g, t > 0 ? 1.15 * part(t, 3.8, 4.1) * (1 - ramp(t, 9.3, 9.7)) : 0)
      snow.forEach((s, j) => { const k = (t * 0.32 + j / 22) % 1; size(s, cold * (k < 0.95 ? 1 : 0)); s.position.set(-2.2 + 4.4 * dice(j, 2) + 0.2 * Math.sin(t + j), 2.3 * (1 - k), -1.6 + 3 * dice(j, 3)) })
    },
    focus: 0.115, look: [0, 0.8, 0.1], photo: 7.2, walk: [[0, 24, 50], [4, 28, 46], [8, 38, 40]],
  })
}

/** Flekkefjord: a lake, a hole in the mountain, and a family of three with two pairs of legs at work. */
export function railbike({ kit, sound, act }: W, F: T.Object3D) {
  const g = kit.live(F)
  kit.area(g, '#7f9d62', [[-3.4, -1.2], [3.3, -1.2], [3.4, 1.1], [1, 1.5], [-3.2, 1.3]], { h: 0.05, y: -0.02 }); kit.area(g, kit.water('#2f7fa0', '#8fd0dc'), [[-3, 0.75], [-1, 0.6], [1.2, 0.65], [2.9, 0.75], [2.4, 1.35], [0, 1.6], [-2.6, 1.35]], { h: 0.05 })
  const z0 = 0.1, IN = -0.95, OUT = 1.15
  // The mountain is open at both ends. Its front is cut away while somebody is inside.
  const front = kit.live(g), COLS = 9, HALL = 1.06 // how high the tunnel is inside
  const RIDGE: P2[] = [[-1.5, 0], [-1.3, 0.5], [-0.95, 0.95], [-0.6, 1.6], [-0.15, 1.95], [0.25, 1.7], [0.5, 1.35], [0.72, 0.7], [0.9, 0]], CUT = 5 // in cross-section: [towards the lake, up]
  const rock = (i: number, j: number): [number, number, number] => { const k = 0.72 + 0.34 * Math.sin((i / COLS) * Math.PI) ** 0.7, end = i === 0 || i === COLS, [u, y] = RIDGE[j], low = Math.abs(u) < 0.62 ? HALL + 0.16 : 0; return [lerp(IN, OUT, i / COLS) + (end ? 0 : 0.12 * (dice(i, j) - 0.5)), Math.max(low, y * k + (y && !end ? 0.16 * (dice(j, i + 4) - 0.5) : 0)), z0 + u + (y ? 0.12 * (dice(i + 3, j) - 0.5) : 0)] }
  const shell = (p: T.Object3D, from: number, to: number) => {
    const pos: number[] = [], col: number[] = [], c = new T.Color(), tri = (a: number[], b: number[], d: number[], tone: string, shade: number) => { c.set(tone).multiplyScalar(shade); for (const v of [a, b, d]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
    for (let i = 0; i < COLS; i++) for (let j = from; j < to; j++) { const a = rock(i, j), b = rock(i + 1, j), d = rock(i, j + 1), e = rock(i + 1, j + 1), flat = Math.abs(a[1] - d[1]) < 0.34, tone = flat ? '#7f9d62' : '#969a98'; tri(a, d, b, tone, 0.9 + 0.16 * dice(i, j)); tri(b, d, e, dice(j, i) > 0.7 ? '#7f9d62' : '#8b908e', 0.9 + 0.16 * dice(j, i)) }
    // The two ends, with the hole left open.
    for (const i of [0, COLS]) for (let j = from; j < to; j++) { const a = rock(i, j), b = rock(i, j + 1), hole = ([, y, z]: number[]) => { const u = z - z0; return [a[0], u < -0.36 || u > 0.36 ? Math.min(y, HALL) : HALL, z0 + Math.max(-0.36, Math.min(0.36, u))] }, p0 = hole(a), p1 = hole(b); for (const [q, r, s] of i ? [[a, b, p0], [b, p1, p0]] : [[a, p0, b], [b, p0, p1]]) tri(q, r, s, '#8b908e', 0.95) }
    kit.mesh(p, kit.colored(pos, col), '#ffffff')
  }
  { const pos: number[] = [], col: number[] = [], c = new T.Color('#74797a'); for (let i = 0; i < COLS; i++) { const a = rock(i, CUT), b = rock(i + 1, CUT), d = [a[0], HALL, z0 + 0.25], e = [b[0], HALL, z0 + 0.25]; for (const v of [d, b, a, d, e, b]) { pos.push(...v); col.push(c.r, c.g, c.b) } } kit.mesh(g, kit.colored(pos, col), '#ffffff') } // the rock, where it is cut
  shell(g, 0, CUT); shell(front, CUT, RIDGE.length - 1)
  kit.box(g, '#6f7371', OUT - IN - 0.04, HALL, 0.05, (IN + OUT) / 2, 0, z0 - 0.39); kit.box(g, '#5f6362', OUT - IN - 0.04, 0.05, 0.62, (IN + OUT) / 2, HALL, z0 - 0.06)
  for (const [x, z, h] of [[-0.5, -1.05, 0.6], [0.35, -1.1, 0.7], [0.75, -0.95, 0.55], [0, -0.75, 0.5]] as const) kit.spruce(g, x, z, h, 0.72 + (z + 1.1) * 1.2)
  for (const x of [IN, OUT]) { const s = x < 0 ? -1 : 1; for (const z of [-0.4, 0.36]) kit.box(g, '#c9c4b8', 0.1, HALL, 0.1, x + s * 0.02, 0, z0 + z); kit.box(g, '#c9c4b8', 0.1, 0.12, 0.9, x + s * 0.02, HALL - 0.04, z0 - 0.02) }
  for (const z of [-0.13, 0.13]) kit.rod(g, '#7a5a48', [-3.3, 0.075, z0 + z], [3.3, 0.075, z0 + z], 0.02); for (let i = 0; i < 24; i++) kit.box(g, '#6b5344', 0.09, 0.03, 0.44, -3.2 + i * 0.278, 0.03, z0)
  for (const [x, z, h] of [[-3.2, -0.8, 0.9], [-1.65, -0.9, 1.1], [1.9, -0.85, 1]] as const) kit.spruce(g, x, z, h, 0)
  kit.house(g, '#d9a441', -2.45, -0.62, { w: 0.6, d: 0.7, h: 0.42, turn: Math.PI / 2, roof: DARK })
  const bike = kit.live(g); kit.box(bike, '#e8b23a', 0.9, 0.05, 0.34, 0, 0.12, 0); for (const x of [-0.36, 0.36]) for (const z of [-0.14, 0.14]) kit.disk(bike, '#3a3d46', 0.08, 0.03, x, 0.08, z - 0.015, 0.08, 12).rotation.x = Math.PI / 2; kit.box(bike, '#a8703f', 0.1, 0.05, 0.36, -0.34, 0.2, 0); for (const z of [-0.1, 0.1]) { kit.rod(bike, '#c8303c', [0.02, 0.14, z], [0.02, 0.34, z], 0.018); kit.ball(bike, '#23262e', 0.045, 0.02, 0.35, z, 0.02); kit.rod(bike, '#c8303c', [0.34, 0.14, z], [0.27, 0.46, z], 0.016) }
  const beam = new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.4, depthWrite: false, blending: T.AdditiveBlending }), lamp = kit.live(bike, 0.46, 0.3, 0); kit.ball(lamp, kit.lit('#fff3c4'), 0.04); { const c = kit.cone(lamp, beam, 0.2, 0.8, 0.8, 0, 0, 12); c.rotation.z = Math.PI / 2 }
  const riders = [['#e2453a', '#6d4630', 0.13], ['#3b7ea1', '#e0b04a', -0.13]].map(([c, hair, z]) => { const p = kit.person(bike, 0.03, 0.17, z as number, { coat: c as string, hair: hair as string, size: 1, turn: Math.PI / 2 }), wool = kit.live(p.g); kit.lathe(wool, '#f4efe2', [[0, 0], [0.115, 0], [0.112, 0.1], [0.085, 0.2], [0, 0.22]], 0, 0.14, 0, 12); kit.disk(wool, c as string, 0.114, 0.035, 0, 0.21, 0, 0.108, 12); kit.ball(wool, c as string, 0.1, 0, 0.47, -0.005, 0.075); kit.ball(wool, '#ffffff', 0.03, 0, 0.56, 0); return { ...p, wool } })
  const kid = kit.person(bike, -0.34, 0.2, 0, { coat: '#ffd23f', hair: '#b5642f', size: 0.85, turn: Math.PI / 2 }), kidWool = kit.live(kid.g); kit.ball(kidWool, '#5b9a78', 0.1, 0, 0.47, 0, 0.075); kit.ball(kidWool, '#ffffff', 0.03, 0, 0.56, 0); kit.box(kidWool, '#5b9a78', 0.17, 0.05, 0.17, 0, 0.32, 0)
  const bats = [0, 1, 2].map(() => { const b = kit.live(g); kit.ball(b, '#3a3440', 0.04); for (const s of [-1, 1]) kit.cut(b, '#3a3440', [[0, 0], [s * 0.13, 0.05], [s * 0.1, -0.03], [s * 0.04, -0.02]], 0.01); return b })
  const X = (t: number) => -2.5 + 1.75 * ramp(t, 0.2, 2.4) + 1.1 * part(t, 2, 6.2) + 2 * ramp(t, 5.8, 8.6), REST = -2.5
  act('railbike', g, {
    seconds: 10.5,
    cues: [...Array.from({ length: 16 }, (_, i): Cue => [0.4 + i * 0.5, () => { sound.note(50 + (i % 2) * 5, { voice: 'wood', dur: 0.1, vol: 0.1 }); sound.note(50 + (i % 2) * 5, { voice: 'wood', dur: 0.1, vol: 0.07, delay: 0.12 }) }]), [0.3, () => sound.note(84, { voice: 'bell', vol: 0.1 })], [2.6, () => sound.hiss({ from: 500, to: 250, dur: 2.6, vol: 0.09 })], [3.3, () => [0, 1, 2].forEach((i) => sound.glide(1800 + i * 200, 2400, { dur: 0.08, delay: i * 0.16, vol: 0.03 }))], [4.1, () => { sound.glide(400, 750, { dur: 0.4, type: 'triangle', vol: 0.08 }); sound.glide(400, 750, { dur: 0.4, type: 'triangle', vol: 0.03, delay: 0.45 }) }], [6.9, () => sound.tune('72:.5 76:.5 79:.5 84', { voice: 'glass', bpm: 180 })]],
    play(t) {
      const gone = part(t, 9.6, 9.9), back = part(t, 10.05, 10.4), x = t > 0 && back <= 0 ? X(t) : REST, moving = hold(t, 0.2, 0.6, 8.2, 8.6), inside = hold(t, 2.2, 2.7, 6, 6.5), chill = ramp(t, 3.6, 4.2)
      bike.position.set(x, 0.02 + 0.008 * Math.abs(Math.sin(t * 13)) * moving, z0); bike.scale.setScalar(Math.max(0.01, 1.25 * (back > 0 ? back : 1 - gone)))
      front.position.set(0, -2.6 * inside, 0.05 * inside); lamp.visible = inside > 0.3
      riders.forEach((p, i) => { p.legL.rotation.x = -0.8 + 0.6 * Math.sin(t * 8 + i) * moving; p.legR.rotation.x = -0.8 - 0.6 * Math.sin(t * 8 + i) * moving; p.armL.rotation.x = p.armR.rotation.x = -1.2 * (1 - hold(t, 6.8, 7.1, 8.2, 8.6)) ; const y = 2.4 * hold(t, 6.8, 7.1, 8.2, 8.6); p.armL.rotation.z = -y; p.armR.rotation.z = y; size(p.wool, back > 0 ? 0 : t > 3.5 ? pop(Math.min(1, chill)) : 0); p.g.rotation.z = 0; p.head.rotation.y = 0.5 * Math.sin(t * 3 + i * 2) * inside })
      size(kidWool, back > 0 ? 0 : t > 3.8 ? pop(ramp(t, 3.8, 4.3)) : 0); kid.armL.rotation.z = -2.5 * hold(t, 3.9, 4.2, 8.4, 8.8) * (0.8 + 0.2 * Math.sin(t * 9)); kid.armR.rotation.z = -kid.armL.rotation.z; kid.legL.rotation.x = kid.legR.rotation.x = -1.4
      bats.forEach((b, i) => { const k = part(t, 3 + i * 0.15, 4.6 + i * 0.15); size(b, k > 0 && k < 1 ? 1 : 0); b.position.set(lerp(0.9, -0.7, k), 0.6 + 0.05 * Math.sin(t * 9 + i), z0 + 0.1 * Math.sin(t * 7 + i * 2)); b.rotation.x = 0.4 * Math.sin(t * 30 + i); b.rotation.y = 0.4 })
    },
    focus: 0.1, look: [0, 0.75, 0.2], photo: 7.4,
  })
}
