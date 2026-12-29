// Finds about the whole country. Each stands in a county that has a page, and waits until it does.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { World3D } from '@/engine/world'
import { FALU, WHITE, doll, home, limb, show } from './shared'

type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'secret' | 'act'>
export interface Site { x: number; y: number; z: number }

/** 13 December, a quarter to seven, and somebody is still in bed. */
export function lucia({ kit, root, sound, sparks, secret }: Stage, s: Site) {
  const g = kit.live(root, s.x, s.y + 0.02, s.z), snow = '#f3f7f9'
  kit.disk(g, snow, 0.86, 0.04, 0, -0.02, 0, 0.82, 28); kit.box(g, '#a9805a', 1.2, 0.05, 0.72, 0.02, 0.01, -0.05); for (let i = 0; i < 6; i++) kit.box(g, '#8f6a48', 1.2, 0.004, 0.012, 0.02, 0.058, -0.36 + i * 0.13)
  // One wall of a bedroom, with an Advent star in the window.
  kit.box(g, '#5f86a3', 1.2, 0.58, 0.04, 0.02, 0.05, -0.42); kit.box(g, WHITE, 1.24, 0.03, 0.07, 0.02, 0.63, -0.42); kit.box(g, WHITE, 0.32, 0.32, 0.03, -0.18, 0.22, -0.4); kit.box(g, '#16233f', 0.26, 0.26, 0.035, -0.18, 0.25, -0.398); kit.box(g, WHITE, 0.018, 0.26, 0.04, -0.18, 0.25, -0.397)
  const star = kit.live(g, -0.18, 0.4, -0.35), glow = kit.lit('#ffb84a'); for (let i = 0; i < 6; i++) { const c = kit.cone(star, glow, 0.028, 0.09, 0, 0, 0, 4); c.rotation.z = (i / 6) * TAU }
  const bed = kit.group(g, 0.36, 0.06, -0.12); kit.box(bed, '#c9a26e', 0.34, 0.12, 0.54, 0, 0, 0); kit.box(bed, '#b98f5a', 0.36, 0.3, 0.03, 0, 0, -0.27); kit.box(bed, '#fff', 0.3, 0.05, 0.14, 0, 0.12, -0.17)
  const head = kit.live(bed, 0, 0.2, -0.16); kit.ball(head, '#f0c09a', 0.07); kit.ball(head, '#c9a25a', 0.075, 0, 0.02, -0.022, 0.062); for (const k of [-1, 1]) kit.box(head, '#6b4a35', 0.026, 0.006, 0.01, k * 0.03, 0.012, 0.064)
  const eyes = kit.live(head); for (const k of [-1, 1]) kit.ball(eyes, '#241d2b', 0.014, k * 0.03, 0.012, 0.066)
  const quilt = kit.live(bed, 0, 0.12, 0.08); kit.ball(quilt, '#c8402f', 0.17, 0, 0.02, 0, 0.1, 0.21); for (const [x, z] of [[-0.07, -0.05], [0.07, 0.03], [-0.03, 0.1]]) kit.ball(quilt, WHITE, 0.02, x, 0.108, z, 0.012)
  const cast = kit.live(g), flame = kit.lit('#ffd66b')
  const who = [0, 1, 2, 3, 4].map((i) => {
    const boy = i === 3, bun = i === 4, d = doll(kit, cast, bun ? '#a8703c' : WHITE, bun ? { trousers: '#a8703c', hair: '#a8703c', skin: '#b9824c' } : { skirt: WHITE, hair: ['#e2c069', '#6d4630', '#d9b05a', '#c9a25a'][i] }), arms = [-1, 1].map((k) => limb(kit, d, bun ? '#a8703c' : WHITE, k)), lights: T.Object3D[] = []
    const candle = (p: T.Object3D, x: number, y: number, z: number) => { kit.rod(p, '#fff', [x, y, z], [x, y + 0.055, z], 0.009); const f = kit.live(p, x, y + 0.072, z); kit.ball(f, flame, 0.014, 0, 0, 0, 0.022); lights.push(f) }
    if (!i) { const w = kit.ring(d, '#3f7a3a', 0.085, 0.018, 0, 0.51, -0.01); w.rotation.x = Math.PI / 2; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + 0.3; candle(d, Math.cos(a) * 0.08, 0.52, Math.sin(a) * 0.08 - 0.01) } kit.halo(d, '#ffd98a', 0.75, 0, 0.6, 0, { always: true, strength: 0.4 }) }
    if (i === 1 || i === 2) candle(d, 0, 0.27, 0.15)
    if (!bun && !boy) kit.box(d, '#c8282e', 0.2, 0.026, 0.2, 0, 0.17, 0)
    if (boy) { kit.cone(d, WHITE, 0.09, 0.26, 0, 0.5, 0, 12); kit.ball(d, '#f2c230', 0.02, 0, 0.62, 0.05); kit.rod(d, '#c9a26e', [0.12, 0.1, 0.1], [0.12, 0.62, 0.1], 0.009); for (let k = 0; k < 5; k++) { const c = kit.cone(d, '#f2c230', 0.022, 0.07, 0.12, 0.65, 0.1, 4); c.rotation.z = (k / 5) * TAU } }
    if (bun) for (const y of [0.2, 0.26]) kit.ball(d, '#fff', 0.014, 0, y, 0.1)
    return { d, arms, lights }
  })
  // Coffee, and saffron buns rolled into an S.
  const tray = kit.live(cast); kit.disk(tray, '#e9dcc0', 0.12, 0.012, 0, 0, 0, 0.12, 16); kit.disk(tray, '#fff', 0.03, 0.045, 0.045, 0.012, 0, 0.036, 12); kit.disk(tray, '#4a2a1c', 0.03, 0.004, 0.045, 0.054, 0, 0.03, 12)
  for (const [x, z] of [[-0.045, 0.03], [-0.04, -0.045]]) for (const k of [-1, 1]) { const r = kit.ring(tray, '#eeb02c', 0.02, 0.012, x + k * 0.018, 0.024, z); r.rotation.x = Math.PI / 2; kit.ball(tray, '#3a1f18', 0.007, x + k * 0.018, 0.034, z) }
  secret('lucia', g, {
    seconds: 13.5,
    cues: [[0.8, () => sound.tune('55:.75 55:.25 60:1.5 60:.5 59:.75 59:.25 59:1 r:.5 53:.75 53:.25 59:1.5 59:.5 57:.75 57:.25 57:1.5', { bpm: 112, voice: 'glass', vol: 0.13 })], [0.8, () => sound.tune('48:3 55:3 50:3 53:3', { bpm: 112, voice: 'organ', vol: 0.05 })], [6.6, () => sound.glide(260, 420, { dur: 0.35, vol: 0.06 })], [8.4, () => { sound.tune('72:.5 76:.5 79:1.5', { bpm: 190, voice: 'bell', vol: 0.1 }); sparks.burst(new T.Vector3(s.x + 0.35, s.y + 0.55, s.z), { n: 18, colors: ['#ffd66b', '#fff3cf', '#eeb02c'], up: 0.5, speed: 0.4 }) }]],
    play(t) {
      cast.visible = t > 0
      who.forEach(({ d, arms, lights }, i) => {
        const late = i * 0.5, k = ramp(t, 0.7 + late, 4.8 + late * 0.75), off = ramp(t, 10.6 + late * 0.2, 12.7), x = lerp(-0.95, 0.08 - i * 0.21, k) - 0.95 * off * 1, z = lerp(0.62, 0.16 + 0.05 * i, k) + 0.4 * off
        show(d, hold(t, 0.5 + late, 1 + late, 12.1, 12.8), 0.68); d.position.set(x, 0.055 + 0.012 * Math.abs(Math.sin(t * 5 + i)) * ((k > 0 && k < 1) || off > 0 ? 1 : 0), z); d.rotation.y = lerp(1.7, 0.75 + 0.1 * i, ramp(t, 4.4 + late * 0.7, 5.1 + late * 0.7)) - 2.6 * ramp(t, 10.3, 10.9)
        arms.forEach((a, j) => { a.rotation.set(i === 1 || i === 2 ? -1.15 : i === 0 ? -0.95 * (1 - ramp(t, 8, 8.4)) - 0.2 : -0.3, 0, (j ? -1 : 1) * (i < 3 ? 0.35 : 0)) }); lights.forEach((f, j) => { f.scale.setScalar(0.9 + 0.2 * Math.sin(t * 13 + j * 2 + i)) })
      })
      // The tray goes from her hands to the bed.
      const give = ramp(t, 7.4, 8.2), from = who[0].d; show(tray, hold(t, 0.6, 1, 11.6, 12.2)); const a = from.rotation.y; tray.position.set(lerp(from.position.x + Math.sin(a) * 0.17, 0.38, give), lerp(from.position.y + 0.15, 0.3, give) + 0.05 * hop(t, 7.4, 8.2), lerp(from.position.z + Math.cos(a) * 0.17, 0.02, give))
      const up = hold(t, 6.4, 7, 12.2, 13.2); head.rotation.x = -0.55 * (1 - up) + 0.15 * up; head.position.set(0, 0.2 + 0.12 * up, -0.16 + 0.03 * up); show(eyes, up > 0.4 ? pop(part(t, 6.6, 7)) * (1 - ramp(t, 12.2, 12.6)) : 0); quilt.scale.y = 1 + 0.1 * up; star.rotation.z = 0
    },
    idle(t) { quilt.scale.y = 1 + 0.07 * Math.sin(t * 1.7); head.rotation.x = -0.55; show(eyes, 0); star.rotation.z = 0.05 * Math.sin(t) },
    focus: 0.115, look: [0, 0.3, 0], walk: [[0, 0, 33]], photo: 8.9,
  })
}

/** Somebody has to count them: a rowing boat with a clerk in it, and islands that will not stop coming up. */
export function islands({ kit, root, sound, sparks, act }: Stage, s: Site) {
  const g = kit.live(root, s.x, 0, s.z), rock = ['#a9a39b', '#b8aea4', '#9d9890'], isle = (o: T.Object3D, r: number, i: number) => { kit.ball(o, rock[i % 3], r, 0, 0, 0, r * 0.45, r * (0.7 + 0.4 * dice(i, 1))); if (i % 4 !== 1) kit.ball(o, '#7f9f5a', r * 0.7, 0, r * 0.2, 0, r * 0.32, r * 0.55) }
  // The one that is always there, with a cottage, a jetty and a flag.
  isle(kit.group(g, 0, 0, 0), 0.4, 0); home(kit, g, 'falu', -0.05, -0.03, { w: 0.17, d: 0.24, h: 0.14, y: 0.17, turn: 0.4 }); kit.spruce(g, 0.17, -0.12, 0.3, 0.14); kit.spruce(g, -0.24, -0.1, 0.24, 0.1); kit.box(g, '#a98a68', 0.08, 0.02, 0.3, 0.1, 0.05, 0.42); kit.flag(g, 0.2, 0.12, 0.08, { h: 0.3, field: '#1267a8', edge: '#fbcb16', cross: '#fbcb16' })
  const cast = kit.live(g), more = Array.from({ length: 46 }, (_, i) => { const o = kit.live(cast), a = i * 2.4, d = 0.62 + 0.2 * Math.sqrt(i), r = 0.07 + 0.09 * dice(i, 2); isle(o, r, i); if (i % 5 === 0) home(kit, o, 'falu', 0, 0, { w: 0.08, d: 0.11, h: 0.07, y: r * 0.42, turn: i }); else if (i % 3 === 0) kit.spruce(o, 0, 0, 0.17, r * 0.4); return { o, x: Math.cos(a) * d, z: Math.sin(a) * d * 0.9, at: 1.6 + 6.6 * Math.sqrt(1 - ((46 - i) / 46) ** 2) } })
  const boat = kit.live(g), hull = kit.boat(boat, 0, 0, { color: FALU, len: 0.42, cabin: '' }), clerk = doll(kit, boat, '#2f4a6a', { hat: '#e9dcc0' }), arm = limb(kit, clerk, '#2f4a6a', 1); hull.name = 'hull'; clerk.scale.setScalar(0.5); clerk.position.set(-0.02, 0.05, 0); clerk.rotation.y = 0.9; kit.box(clerk, '#f4efe2', 0.13, 0.16, 0.014, -0.04, 0.2, 0.13)
  const board = kit.live(cast), counts = ['1', '12', '365', '984', '8 093', '267 570'].map((n) => { const o = kit.live(board); kit.sign(o, n, 0.2, 0, 0, 0.02, { bg: '#fbf8ef', ink: '#1b4f86', font: '800 96px system-ui, sans-serif' }); return o })
  act('islands', g, {
    seconds: 13,
    cues: [...Array.from({ length: 16 }, (_, i): [number, () => void] => [1.6 + 6.6 * Math.sqrt(1 - (1 - i / 16) ** 2), () => { sound.note(60 + [0, 2, 4, 7, 9, 12, 14, 16][i % 8], { voice: 'wood', dur: 0.12, vol: 0.13 }); sound.glide(200, 420, { dur: 0.12, vol: 0.05 }) }]), [9, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 190, voice: 'brass', vol: 0.11 }); sparks.burst(new T.Vector3(s.x, 0.7, s.z), { n: 26, colors: ['#fbcb16', '#1267a8', '#ffffff'], up: 1, speed: 0.9 }) }], [10.9, () => sound.glide(420, 140, { dur: 0.9, vol: 0.06 })]],
    play(t) {
      cast.visible = t > 0; more.forEach(({ o, x, z, at }, i) => { const k = pop(part(t, at, at + 0.45)) * (1 - ramp(t, 11 + (i % 7) * 0.1, 12.3 + (i % 7) * 0.08)); show(o, k); o.position.set(x, -0.06 * (1 - Math.min(1, k)), z) })
      const step = [1.2, 2.2, 3.6, 5.2, 6.8, 8.6], n = step.filter((q) => q <= t).length; counts.forEach((c, i) => show(c, i === n - 1 ? 1 + 0.35 * hop(t, step[i], step[i] + 0.35) : 0)); show(board, hold(t, 1.1, 1.4, 11.2, 11.8)); board.position.set(0, 0.78, 0.1)
      arm.rotation.x = -1.3 - 1.1 * Math.abs(Math.sin(t * 4.5)) * hold(t, 1.4, 1.7, 8.8, 9.1) - 1.4 * hold(t, 9, 9.3, 10.6, 11); boat.position.set(-0.32, 0.01 * Math.sin(t * 3), 0.56); boat.rotation.y = -0.15
    },
    idle(t) { arm.rotation.x = -1.3; boat.position.set(-0.32, 0.012 * Math.sin(t * 1.6), 0.56); boat.rotation.set(0.04 * Math.sin(t * 1.3), -0.15, 0) },
    focus: 0.15, look: [0, 0.2, 0.1], walk: [[0, 0, 40]], photo: 9.6,
  })
}
