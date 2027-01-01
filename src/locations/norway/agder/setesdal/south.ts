// The lower valley: the silversmith at Rysstad, the jumper at Ose, the lake with its steamboat and its small salmon, and the stones of Evje.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { doll, face, limb, show } from '../../more-romsdal/parts'
import { bubble, size, splasher, spot } from '../arendal/models'
import { LAKE, LIP, POOL, SURFACE, beside, floor, lakeWidth, spots } from './land'
import { FAR, black, imp, silver, stage, stone, thump, type Cue, type World } from './models'
import { LOCK, traffic } from './nature'

export function south(world: World) { smith(world); jumper(world); steamer(world); bleke(world); geode(world) }

// ---------- Rysstad: a bride in silver ----------
function smith({ kit, root, sound, sparks, act }: World) {
  const g = stage(kit, root, spots.silver, 0.62), hut = kit.group(g, -0.62, 0, -0.5)
  // The workshop, with its front wall taken off so that you can look in.
  kit.box(hut, '#8f633d', 1.1, 0.05, 0.8); kit.box(hut, '#8f633d', 1.1, 0.62, 0.06, 0, 0, -0.38); for (const s of [-1, 1]) kit.box(hut, '#7d5534', 0.06, 0.62, 0.8, s * 0.55, 0, 0)
  { const r = kit.group(hut, 0, 0.6, 0); for (const s of [-1, 1]) { const m = kit.box(r, '#7fae5f', 0.72, 0.07, 1.0, s * 0.3, 0.13, 0); m.rotation.z = -s * 0.42 } kit.cut(r, '#8f633d', [[-0.55, 0], [0.55, 0], [0, 0.25]], 0.05, 0, 0, -0.38); kit.cut(r, '#8f633d', [[-0.55, 0], [0.55, 0], [0, 0.25]], 0.05, 0, 0, 0.36) }
  kit.sign(hut, 'SØLV', 0.13, 0, 0.7, 0.4, { bg: '#2b2430', ink: '#e8eef4' }); kit.box(hut, kit.window, 0.26, 0.2, 0.02, 0.2, 0.28, -0.34)
  for (let i = 0; i < 4; i++) kit.ball(hut, silver, 0.035, -0.42 + i * 0.12, 0.42, -0.34, 0.045, 0.02); kit.box(hut, '#5a4a4a', 0.2, 0.3, 0.2, -0.38, 0, -0.2); kit.box(hut, kit.glow('#ff8a3a', '#ff9a4a', 2), 0.14, 0.05, 0.02, -0.38, 0.2, -0.09)
  const ANVIL: [number, number, number] = [-0.18, 0, 0.12]; kit.disk(g, '#8d6a42', 0.1, 0.16, ...ANVIL, 0.09, 10); kit.box(g, '#4a4f58', 0.24, 0.07, 0.1, ANVIL[0], 0.16, ANVIL[2]); kit.cone(g, '#4a4f58', 0.05, 0.12, ANVIL[0] + 0.12, 0.2, ANVIL[2], 8).rotation.z = -Math.PI / 2
  const maker = doll(kit, g, '#f1ead9', { hair: '#b9b2a6', trousers: black }), hit = limb(kit, maker, '#f1ead9', 1), rest = limb(kit, maker, '#f1ead9', -1); kit.box(maker, '#8a5a34', 0.15, 0.17, 0.03, 0, 0.12, 0.085); kit.box(maker, '#b9b2a6', 0.09, 0.05, 0.03, 0, 0.385, 0.075); { const h = kit.live(hit, 0.02, -0.18, 0); kit.rod(h, '#8a6a4a', [0, 0, 0], [0, 0, 0.2], 0.012); kit.box(h, '#59626b', 0.06, 0.1, 0.05, 0, -0.05, 0.19) }
  const hammer = hit.children.at(-1)!; hammer.rotation.x = 0.69; maker.scale.setScalar(0.95)
  const bride = kit.live(g), lean = kit.live(bride), her = doll(kit, lean, black, { hair: '#d9a95a', skirt: black }), arms = [-1, 1].map((s) => limb(kit, her, '#ffffff', s)); kit.disk(her, '#c8202f', 0.152, 0.022, 0, 0.03, 0, 0.145, 16); kit.disk(her, '#3f8f5b', 0.142, 0.02, 0, 0.062, 0, 0.136, 16); kit.box(her, '#c8202f', 0.1, 0.12, 0.02, 0, 0.14, 0.09); bride.scale.setScalar(1.15)
  // What she wears in the end: brooches on her front, a chain of discs, and a crown.
  const bits = Array.from({ length: 14 }, (_, i) => { const o = kit.live(her), n = i < 7 ? i : i - 7; if (i < 6) { o.position.set((i % 2 ? 1 : -1) * 0.042, 0.33 - Math.floor(i / 2) * 0.065, 0.078 + Math.floor(i / 2) * 0.017); kit.ball(o, silver, 0.036, 0, 0, 0, 0.036, 0.014); kit.ball(o, '#ffd98a', 0.013, 0, 0, 0.014) } else if (i < 10) { const a = ((i - 6) / 3 - 0.5) * 1.7; o.position.set(Math.sin(a) * 0.125, 0.15, Math.cos(a) * 0.125); for (const k of [-1, 0, 1]) kit.ball(o, silver, 0.021, k * 0.026, -0.03 - 0.012 * (1 - Math.abs(k)), 0, 0.026, 0.008) } else { const a = ((i - 10) / 4) * TAU; o.position.set(Math.sin(a) * 0.062, 0.53, Math.cos(a) * 0.062 - 0.01); kit.cone(o, silver, 0.045, 0.13, 0, 0, 0, 5); kit.ball(o, '#ffd98a', 0.02, 0, 0.14, 0) } void n; return o })
  const discs = bits.map(() => { const d = kit.live(g); kit.disk(d, silver, 0.055, 0.016, 0, 0, 0, 0.055, 14); return d })
  const strokes = bits.map((_, i) => 0.8 + i * 0.28), FULL = strokes[13] + 0.6
  const lurk = [[0.75, -0.84, '#7d8a72'], [1.12, -1.0, '#8a7d6a'], [0.35, -0.95, '#6f8478']].map(([x, z, c]) => { stone(kit, g, x as number, (z as number) + 0.16, 0.17); const o = imp(kit, g, c as string); return { o, x: x as number, z: z as number } })
  const cart = kit.live(g), tray = kit.live(cart); kit.box(tray, '#a87a4c', 0.44, 0.05, 0.34, 0, 0.16, 0); for (const s of [-1, 1]) { kit.box(tray, '#8f633d', 0.44, 0.1, 0.03, 0, 0.18, s * 0.17); kit.rod(tray, '#7d5534', [-0.2, 0.19, s * 0.13], [-0.55, 0.28, s * 0.13], 0.016) } const wheel = kit.live(cart, 0.24, 0.1, 0); kit.ring(wheel, '#4a3a30', 0.085, 0.018); kit.rod(wheel, '#4a3a30', [0, -0.08, 0], [0, 0.08, 0], 0.008); kit.rod(wheel, '#4a3a30', [-0.08, 0, 0], [0.08, 0, 0], 0.008)
  const jingle = (vol: number) => [88, 91, 95, 100, 93].forEach((n, i) => sound.note(n, { voice: 'bell', vol, delay: i * 0.045, dur: 0.3 }))
  act('silver', g, {
    seconds: 12.5,
    cues: [...strokes.map((s, i): Cue => [s, () => { sound.note(76 + [0, 3, 7, 5][i % 4], { voice: 'glass', vol: 0.12, dur: 0.15 }); sparks.burst(spot(g, ANVIL[0], 0.27, ANVIL[2]), { n: 6, colors: ['#ffd98a', '#ffffff'], up: 0.7, speed: 0.6, size: 0.02 }) }]), [FULL + 0.2, () => { jingle(0.09); sparks.burst(spot(bride, 0, 0.35, 0.1), { n: 26, colors: ['#ffffff', '#dfe7ee'], up: 0.7, speed: 0.8, size: 0.025 }) }], [FULL + 0.4, () => sound.glide(900, 1700, { dur: 0.25, type: 'triangle', vol: 0.07 })], [FULL + 0.9, () => jingle(0.05)], [7.5, () => { sound.glide(500, 130, { dur: 0.4, type: 'triangle', vol: 0.07 }) }], [7.95, () => { jingle(0.1); thump(sound, 0.14) }], [9, () => { jingle(0.05); sound.tune('62:.5 65:.5 69 67:.5 65:.5 62', { voice: 'organ', bpm: 170, vol: 0.09 }) }], [10, () => jingle(0.05)], [10.8, () => jingle(0.03)]],
    play(t) {
      const back = ramp(t, 11.9, 12.4), away = t < 11.9, blow = strokes.reduce((v, s) => v + hop(t, s - 0.26, s), 0), load = ramp(t, 7.5, 7.95), go = part(t, 9, 11.7) ** 1.5
      // He fetches the barrow, puts it behind her, and wheels her off along the road.
      const fetch = ramp(t, 6.9, 7.4), push = t > 6.8 && away, yaw = 0.66 * ramp(t, 8.2, 9), cx = lerp(-0.3, 0, fetch) + 1.25 * go, cz = 0.55 - 0.97 * go
      maker.position.set(-0.5, 0, 0.1); maker.rotation.y = 1.3
      if (push) { maker.position.set(cx - 0.62 * Math.cos(yaw), 0.03 * Math.abs(Math.sin(t * 9)) * (go > 0 || fetch < 1 ? 1 : 0), cz + 0.62 * Math.sin(yaw)); maker.rotation.y = Math.PI / 2 + yaw }
      hit.rotation.x = push ? -1.3 : -1.05 - 1.2 * blow; rest.rotation.x = push ? -1.3 : -0.8; hammer.visible = !push
      cart.position.set(cx, 0, cz); cart.rotation.y = yaw; wheel.rotation.z = -(cx + go * 0.35) * 9; show(cart, t > 6.6 ? pop(part(t, 6.6, 6.9)) * (1 - part(t, 11.6, 11.9)) : 0)
      const step = hold(t, FULL + 0.1, FULL + 0.2, 7, 7.2)
      bride.position.set(lerp(0.42, cx, load), lerp(0, 0.21, load) + 0.14 * hop(t, 7.5, 7.95), lerp(0.2, cz, load)); bride.rotation.y = 0.05; lean.rotation.z = 0.08 * Math.sin(t * 15) * step + 0.3 * ramp(t, 7.1, 7.6) + 0.12 * hop(t, 7.95, 8.3)
      show(bride, away ? 1 - part(t, 11.6, 11.9) : back, 1.15); if (t <= 0) show(bride, 1, 1.15); show(maker, away ? 1 - part(t, 11.6, 11.9) : back, 0.95); if (t <= 0) show(maker, 1, 0.95)
      arms.forEach((a, i) => (a.rotation.z = (i ? 1 : -1) * (0.35 + 1.3 * hold(t, 7.15, 7.4, 7.9, 8.2) + 1.6 * hold(t, 9.2, 9.6, 11.6, 11.9) + 0.25 * Math.sin(t * 13) * step)))
      bits.forEach((b, i) => size(b, t > 0 && away ? pop(part(t, strokes[i] + 0.45, strokes[i] + 0.65)) : 0))
      discs.forEach((d, i) => { const k = part(t, strokes[i], strokes[i] + 0.48); d.visible = k > 0 && k < 1; if (!d.visible) return; const e = her.localToWorld(bits[i].position.clone()); g.worldToLocal(e); d.position.set(lerp(ANVIL[0], e.x, k), lerp(0.25, e.y, k) + 0.4 * hop(k, 0, 1), lerp(ANVIL[2], e.z, k)); d.rotation.set(k * 9, 0, k * 5) })
      lurk.forEach(({ o, x, z }, i) => { const see = ramp(t, 1.6 + i * 0.7, 2.2 + i * 0.7), run = part(t, FULL + 0.35 + i * 0.08, 7.6 + i * 0.1); o.position.set(x + run * (x > 0.5 ? 1.0 : -0.3), lerp(-0.12, 0.1, see) * (1 - run) + 0.22 * Math.abs(Math.sin(run * 14)) * (run > 0 && run < 1 ? 1 : 0), z - run * 0.75); o.rotation.y = run > 0 ? (x > 0.5 ? 2.2 : 3.4) : -0.3 + 0.2 * Math.sin(t * 3 + i); size(o, t > 0 ? see * (1 - part(run, 0.8, 1)) : 0) })
    },
    idle(t) { hit.rotation.x = -1.05 - 0.9 * Math.max(0, Math.sin(t * 3)) },
    focus: 3.5 / FAR, look: [0.12, 0.72, 0.05], walk: [[0, -6, 24]], photo: 6.2,
  })
}

// ---------- Ose: lice that will not behave ----------
function jumper({ kit, root, sound, sparks, secret }: World) {
  const g = stage(kit, root, spots.lice, 0.6), me = kit.live(g, 0, 0, -0.1), BIG = 2
  // One big person: white below the waist line, black above, bright at the neck.
  const body = kit.live(me); body.scale.setScalar(BIG)
  for (const s of [-1, 1]) kit.box(body, '#4a5a7a', 0.075, 0.18, 0.085, s * 0.05, 0, 0)
  const R0: [number, number][] = [[0.12, 0.14], [0.122, 0.2], [0.116, 0.27], [0.1, 0.33], [0.055, 0.375]]
  kit.lathe(body, '#f4f1ea', [[0, 0.135], [0.121, 0.135], [0.123, 0.165], [0, 0.165]], 0, 0, 0, 18); kit.lathe(body, '#1d1d24', [[0.123, 0.165], ...R0.slice(1), [0, 0.38]], 0, 0, 0, 18)
  kit.lathe(body, '#c8202f', [[0.082, 0.352], [0.06, 0.38], [0, 0.382]], 0, 0.001, 0, 18); kit.ring(body, '#3f8f5b', 0.079, 0.007, 0, 0.356, 0).rotation.x = Math.PI / 2; kit.ring(body, '#f4f1ea', 0.122, 0.004, 0, 0.18, 0).rotation.x = Math.PI / 2
  const rad = (y: number) => { for (let i = 1; i < R0.length; i++) if (y <= R0[i][1]) return lerp(R0[i - 1][0], R0[i][0], (y - R0[i - 1][1]) / (R0[i][1] - R0[i - 1][1])); return 0.05 }
  const head = kit.live(body, 0, 0.37, 0); kit.ball(head, '#f0c09a', 0.09, 0, 0.075, 0); kit.ball(head, '#c98a3f', 0.095, 0, 0.1, -0.024, 0.08); for (const s of [-1, 1]) kit.ball(head, '#241d2b', 0.011, s * 0.034, 0.08, 0.084); kit.ball(head, '#e8a884', 0.016, 0, 0.06, 0.09)
  const arms = [-1, 1].map((s) => { const a = kit.live(body, s * 0.093, 0.325, 0); kit.rod(a, '#1d1d24', [0, 0, 0], [s * 0.02, -0.16, 0], 0.034); kit.disk(a, '#c8202f', 0.036, 0.025, s * 0.019, -0.165, 0, 0.036, 12); kit.ball(a, '#f0c09a', 0.032, s * 0.021, -0.185, 0); return a })
  const whistle = kit.live(head, 0, 0.045, 0.1); kit.ball(whistle, '#e2b04a', 0.022); kit.box(whistle, '#e2b04a', 0.02, 0.014, 0.04, 0, 0, -0.015)
  // The lice, row by row, every second row half a step aside.
  const lice = Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 6), n = i % 6, y = 0.192 + row * 0.033, a = (n - 2.5 + (row % 2 ? 0.25 : -0.25)) * 0.42, r = rad(y) + 0.004, o = kit.live(g), legs = kit.live(o); kit.ball(o, '#ffffff', 0.02, 0, 0, 0, 0.017); for (const s of [-1, 0, 1]) kit.box(legs, '#2b2430', 0.055, 0.006, 0.006, 0, -0.008, s * 0.011); for (const s of [-1, 1]) kit.ball(legs, '#2b2430', 0.005, s * 0.008, 0.008, 0.017); return { o, legs, at: new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), a, row, n, i } })
  // Granny keeps knitting, and a sheep wonders what is going on.
  const gran = doll(kit, g, '#8a5fae', { hair: '#e8e6e0', skirt: '#4a3a5a' }), hands = [-1, 1].map((s) => { const a = limb(kit, gran, '#8a5fae', s); kit.rod(a, '#dfe7ee', [0, -0.16, 0], [-s * 0.08, -0.16, 0.16], 0.007); return a }); gran.position.set(-0.85, 0.16, -0.15); gran.rotation.y = 0.6; gran.scale.setScalar(0.95); kit.box(g, '#a87a4c', 0.32, 0.16, 0.26, -0.87, 0, -0.18); kit.box(g, '#a87a4c', 0.32, 0.42, 0.04, -0.96, 0, -0.31).rotation.y = 0.6; kit.box(gran, '#1d1d24', 0.13, 0.12, 0.02, 0, 0.12, 0.17); kit.ball(g, '#1d1d24', 0.085, -0.6, 0.07, 0.2)
  kit.tube(g, '#1d1d24', [[-0.6, 0.02, 0.22], [-0.7, 0.01, 0.28], [-0.74, 0.08, 0.1]], 0.008)
  const sheep = kit.live(g, 0.92, 0, -0.1); kit.ball(sheep, '#f6f1e4', 0.2, 0, 0.27, 0, 0.16, 0.15); for (const u of [-0.1, 0.1]) for (const v of [-0.06, 0.06]) kit.box(sheep, '#3a3236', 0.035, 0.16, 0.035, u, 0, v); const nose = kit.live(sheep, -0.19, 0.35, 0); kit.ball(nose, '#3a3236', 0.075, -0.03, 0, 0, 0.065, 0.055); kit.ball(nose, '#f6f1e4', 0.05, 0.01, 0.055, 0); for (const s of [-1, 1]) kit.ball(nose, '#ffffff', 0.014, -0.075, 0.03, s * 0.03)
  const oi = bubble(kit, g, '#ffd23f', 'IN LINE!', 0.34); oi.position.set(0.52, 1.0, 0.05)
  const PIPE = 5.4, LAST = 29, ground = (i: number, t: number) => { const row = Math.floor(i / 6), n = i % 6, w = t * (1.5 + 0.8 * dice(i, 2)) * (i % 2 ? 1 : -1) + i * 2.4, r = 0.42 + 0.3 * dice(i, 3), mess = new T.Vector3(Math.cos(w) * r, 0.02, 0.32 + Math.sin(w) * r * 0.5), line = new T.Vector3((n - 2.5) * 0.12, 0.02, 0.3 + row * 0.09); return mess.lerp(line, ramp(t, PIPE + 0.2, PIPE + 0.9)) }
  secret('lice', g, {
    seconds: 11,
    cues: [...Array.from({ length: 10 }, (_, i): Cue => [0.5 + i * 0.2, () => sound.note(84 + ((i * 5) % 9), { voice: 'glass', vol: 0.09, dur: 0.08 })]), [2.6, () => sound.tune('64:.5 67:.5 65:.5 68:.5 66:.5 69:.5 67:.5 70:.5', { bpm: 210, voice: 'wood', vol: 0.12 })], [PIPE - 0.1, () => { sound.glide(2300, 2500, { dur: 0.4, type: 'square', vol: 0.03 }); sound.glide(2300, 2700, { dur: 0.35, type: 'square', vol: 0.03, delay: 0.45 }) }], ...[0, 1, 2, 3, 4].map((r): Cue => [6.7 + r * 0.32, () => sound.tune('72:.25 76:.25', { bpm: 200, voice: 'wood', vol: 0.14 })]), [8.65, () => sound.note(90, { voice: 'glass', vol: 0.12, dur: 0.1 })], [9.6, () => { sound.glide(500, 1400, { dur: 0.15, type: 'triangle' }); sound.note(79, { voice: 'bell', delay: 0.35, vol: 0.1 }) }], [10, () => sparks.burst(spot(me, 0, 0.6, 0.3), { n: 16, colors: ['#ffffff'], up: 0.8, speed: 0.6, size: 0.02 })]],
    play(t) {
      const panic = hold(t, 1.6, 2, PIPE - 0.6, PIPE - 0.2), strict = hold(t, PIPE - 0.3, PIPE, 9, 9.3)
      me.position.x = 0.03 * Math.sin(t * 9) * panic; me.rotation.y = 0.25 * Math.sin(t * 4) * panic; head.rotation.x = 0.35 * hold(t, 0.7, 1, 1.6, 1.9) + 0.3 * panic + 0.2 * hold(t, 5.8, 6, 8.2, 8.5); head.rotation.y = 0.6 * Math.sin(t * 5) * panic
      arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (0.18 + 2.35 * panic); a.rotation.x = i ? -2.3 * hold(t, PIPE - 0.3, PIPE - 0.05, 6.3, 6.6) - 2.45 * hold(t, 9.2, 9.5, 9.7, 10) : 0; if (!i) a.rotation.z -= 1.5 * hold(t, 5.6, 5.9, 8.3, 8.6) }); size(whistle, strict * (t < 6.8 ? 1 : 0))
      body.updateWorldMatrix(true, false); g.updateWorldMatrix(true, false)
      const local = (v: T.Vector3) => g.worldToLocal(body.localToWorld(v.clone()))
      lice.forEach(({ o, legs, at, a, row, n, i }) => {
        const off = 0.4 + 2.1 * dice(i, 9), k = part(t, off, off + 0.5), stray = i === LAST, on = 6.7 + row * 0.32 + n * 0.035, b = stray ? part(t, 8.2, 8.65) : part(t, on, on + 0.42), home = local(at), nose = local(new T.Vector3(0, 0.445, 0.108)), flick = stray ? part(t, 9.6, 9.95) : 1
        const free = ground(i, t); o.position.copy(home)
        if (k > 0 && b < 1) { o.position.lerpVectors(home, free, k); o.position.y += 0.3 * hop(k, 0, 1); if (k >= 1) o.position.y += 0.05 * Math.abs(Math.sin(t * 13 + i)) * (1 - ramp(t, 5.6, 6.3)) }
        if (b > 0 && b < 1) { o.position.lerpVectors(free, stray ? nose : home, b); o.position.y += 0.35 * hop(b, 0, 1) }
        if (stray && b >= 1 && flick < 1) { o.position.lerpVectors(nose, home, flick); o.position.z += 0.3 * hop(flick, 0, 1) }
        const loose = k > 0 && (b < 1 || flick < 1); legs.visible = loose; o.rotation.y = loose && k >= 1 ? (t < PIPE + 0.5 ? t * 4 + i : 0) : a + me.rotation.y; o.scale.setScalar(BIG * (loose ? 1.25 : 0.95) * 0.62)
      })
      show(oi, pop(part(t, PIPE + 0.1, PIPE + 0.4)) * (1 - ramp(t, 7.2, 7.5))); hands.forEach((h, i) => { h.rotation.x = -1.3 + 0.15 * Math.sin(t * 12 + i * 3) }); nose.rotation.y = 0.5 * Math.sin(t * 3) * hold(t, 1, 1.4, 5, 5.4); sheep.position.y = 0.12 * hop(t, 3, 3.3) + 0.12 * hop(t, 3.4, 3.7)
    },
    idle(t) { const k = t % 5; for (const i of [15, 8]) { const l = lice[i], v = l.at; l.o.position.copy(g.worldToLocal(body.localToWorld(v.clone()))); l.o.position.y += 0.05 * hop(k, i / 10, i / 10 + 0.35) }; hands.forEach((h, i) => (h.rotation.x = -1.3 + 0.12 * Math.sin(t * 7 + i * 3))) },
    focus: 3.1 / FAR, look: [0.02, 0.85, 0], walk: [[0, 0, 26]], photo: 4,
  })
}

// ---------- The lake: Bjoren, who has been to the bottom and back ----------
function steamer({ kit, root, sound, sparks, act }: World) {
  const splash = splasher({ sound, sparks }), S = 0.62, FROM = 18.8, DOWN = 17.95, TO = 15.6
  const [mx, mz] = beside(LOCK, 0), [nx, nz] = beside(LOCK - 0.2, 0) // straight through the lock
  const way = new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const k = lerp(FROM, TO, i / 39), [x, z] = beside(k, 0), q = (LOCK - k) / 0.2, w = hold(k, 16.3, 16.85, 17.65, 17.8); return new T.Vector3(lerp(x, mx + (nx - mx) * q, w), SURFACE, lerp(z, mz + (nz - mz) * q, w)) })), sunk = (FROM - DOWN) / (FROM - TO)
  // The quay, with firewood.
  const q = spots.quay, [qx, qz] = beside(FROM, lakeWidth(FROM) - 0.02), quay = kit.group(root, qx, SURFACE, qz); quay.rotation.y = -0.05; kit.box(quay, '#a88560', 0.34, 0.05, 1, 0, 0.03, 0); for (const z of [-0.4, 0, 0.4]) kit.disk(quay, '#7d5f42', 0.03, 0.16, -0.14, -0.08, z, 0.03, 8)
  const pile = kit.group(quay, 0, 0.08, 0.42); pile.rotation.y = Math.PI / 2; pile.scale.setScalar(0.8); for (let i = 0; i < 12; i++) { const m = kit.disk(pile, i % 3 ? '#c9965c' : '#e0b880', 0.04, 0.34, (i % 5) * 0.085 - (i > 4 ? -0.04 : 0) - (i > 9 ? 0.2 : 0), 0.04 + (i > 9 ? 0.14 : i > 4 ? 0.07 : 0), -0.17, 0.04, 8); m.rotation.x = Math.PI / 2 }
  kit.house(root, '#e8c25a', q.x + 0.52, q.z + 0.05, { w: 0.34, d: 0.5, h: 0.25, y: q.y - 0.01, turn: 0.9, roof: '#5a4a4a' })
  // The lock at Storstraumen: two gates, and the road over it on a low bridge that lifts for the boat.
  const [lx, lz] = beside(LOCK, 0), [ex, ez] = beside(LOCK - 0.2, 0), turn = Math.atan2(-(ez - lz), ex - lx), lock = kit.group(root, lx, SURFACE, lz); lock.rotation.y = turn
  for (const s of [-1, 1]) { kit.box(lock, '#9a958c', 0.62, 0.13, 0.12, 0, -0.03, s * 0.27); kit.box(lock, '#8f8a84', 0.14, 0.16, 0.2, 0.26, -0.03, s * 0.3) }
  const gates = [-1, 1].map((s) => { const d = kit.live(lock, 0.2, 0, s * 0.21); kit.box(d, '#7d5534', 0.045, 0.13, 0.215, 0, -0.03, -s * 0.105); kit.box(d, '#f4f1ea', 0.05, 0.02, 0.215, 0, 0.09, -s * 0.105); return d })
  const span = [-1, 1].map((s) => { const d = kit.live(lock, -0.16, 0.12, s * 0.24); kit.box(d, '#6a6d74', 0.2, 0.025, 0.25, 0, 0, -s * 0.12); for (const u of [-0.105, 0.105]) kit.box(d, '#c8372d', 0.012, 0.05, 0.25, u, 0.01, -s * 0.12); return d })
  // The boat: black hull, white house, a tall funnel, and an awning at the stern.
  const boat = kit.live(root), b = kit.live(boat); boat.scale.setScalar(S)
  kit.cut(b, '#1f2229', [[-0.82, 0.02], [-0.72, -0.1], [0.72, -0.1], [0.88, 0.16], [-0.82, 0.13]], 0.24); kit.cut(b, '#c8372d', [[-0.78, -0.03], [-0.72, -0.12], [0.72, -0.12], [0.79, -0.03]], 0.25); kit.box(b, '#f4f1ea', 1.5, 0.02, 0.27, -0.03, 0.12, 0); kit.box(b, '#c9965c', 1.42, 0.012, 0.22, -0.03, 0.137, 0)
  kit.box(b, '#fffdf6', 0.62, 0.17, 0.19, -0.02, 0.14, 0); kit.box(b, kit.window, 0.54, 0.065, 0.2, -0.02, 0.2, 0); kit.box(b, '#8a5a34', 0.68, 0.02, 0.23, -0.02, 0.31, 0); kit.box(b, '#fffdf6', 0.15, 0.13, 0.17, 0.2, 0.33, 0); kit.box(b, kit.window, 0.155, 0.055, 0.15, 0.2, 0.375, 0); kit.box(b, '#8a5a34', 0.19, 0.015, 0.2, 0.2, 0.46, 0)
  for (const x of [-0.72, -0.42]) for (const s of [-1, 1]) kit.rod(b, '#f4f1ea', [x, 0.13, s * 0.1], [x, 0.33, s * 0.1], 0.009); kit.box(b, '#f4efe0', 0.36, 0.015, 0.24, -0.57, 0.33, 0); kit.rod(b, '#8a6a4a', [0.55, 0.13, 0], [0.55, 0.62, 0], 0.012); { const f = kit.flag(b, -0.8, 0.12, 0, { h: 0.42 }); f.scale.set(-0.55, 0.8, 0.8) }
  const funnel = kit.live(b, 0, 0.32, 0); kit.disk(funnel, '#23232b', 0.05, 0.34, 0, 0, 0, 0.046, 14); kit.disk(funnel, '#e2b04a', 0.052, 0.045, 0, 0.23, 0, 0.052, 14); kit.disk(funnel, '#23232b', 0.058, 0.03, 0, 0.33, 0, 0.058, 14)
  const stoker = doll(kit, b, '#3f6fa8', { hat: '#17171c' }), toss = limb(kit, stoker, '#3f6fa8', 1); stoker.position.set(0.42, 0.14, 0.02); stoker.scale.setScalar(0.36)
  const weed = [0, 1, 2, 3, 4].map((i) => { const w = kit.live(b, -0.6 + i * 0.3, 0.14 + (i % 2) * 0.18, 0.1); kit.tube(w, '#4f8a4a', [[0, 0.04, 0], [0.03, -0.06, 0.05], [-0.02, -0.18, 0.04]], 0.022); return w })
  const helper = doll(kit, root, '#c8553d', { hat: '#4b4438' }), fling = limb(kit, helper, '#c8553d', 1); helper.scale.setScalar(0.42); helper.position.set(qx + 0.06, SURFACE + 0.08, qz - 0.1); face(helper, -1, 0.2)
  const sticks = Array.from({ length: 6 }, () => { const l = kit.live(root); kit.disk(l, '#d9a566', 0.03, 0.18, 0, -0.09, 0, 0.03, 8); return l })
  const puffs = Array.from({ length: 12 }, () => { const p = kit.live(root); kit.ball(p, '#f7f7f5', 0.11); return p }), rings = Array.from({ length: 8 }, () => { const p = kit.live(root); kit.ball(p, '#dff3fa', 0.045); return p })
  const bus = vehicles.bus(kit, kit.live(root), 'agder', { len: 0.36, h: 0.12, w: 0.095, y: 0.025, to: '170 Hovden' })
  const beep = bubble(kit, bus, '#ffd23f', 'BEEP!', 0.3); beep.position.y = 0.24
  const [sx, sz] = beside(DOWN, 0), crew = Array.from({ length: 8 }, (_, i) => { const s = i % 2 ? 1 : -1, n = Math.floor(i / 2), [x, z] = beside(DOWN + 0.05, s * (lakeWidth(DOWN) + 0.12 + n * 0.14)), d = doll(kit, root, ['#e9b23b', '#2f7fc0', '#5b9a63', '#e2453a', '#8a5fae', '#f4efe2', '#c8553d', '#3b7ea1'][i], { hair: ['#6d4630', '#e0b04a', '#2b2024', '#b5642f'][i % 4] }), a = [-1, 1].map((q) => { const l = limb(kit, d, '#f0c09a', q); l.rotation.x = -1.4; return l }); void a; face(d, sx - x, sz - z); return { d, x, z, s, n } })
  const ropes = [-1, 1].map((s) => { const [x, z] = beside(DOWN + 0.05, s * (lakeWidth(DOWN) + 0.62)), r = kit.live(root); const m = kit.disk(r, '#d9c39a', 0.011, 1, 0, 0, 0, 0.011, 6); m.rotation.x = Math.PI / 2; return { r, from: new T.Vector3(x, SURFACE + 0.2, z) } })
  const pulls = [8, 8.8, 9.6], deep = (t: number) => ramp(t, 5.5, 7.2) - pulls.reduce((v, p) => v + ramp(t, p, p + 0.5) / 3, 0)
  const eye = new T.Object3D(), [B0, B1] = [traffic.at(20.3), traffic.at(16)], SHUT: [number, number] = [traffic.at(16.95), traffic.at(18.5)]; root.add(eye)
  act('bjoren', boat, {
    seconds: 16,
    cues: [[0.2, () => { sound.note(67, { voice: 'organ', dur: 0.7, vol: 0.1 }); sound.note(71, { voice: 'organ', dur: 0.7, vol: 0.08 }); sound.hiss({ from: 2500, to: 1800, dur: 0.7, vol: 0.05 }) }], ...sticks.map((_, i): Cue => [0.95 + i * 0.22, () => sound.note(48 + (i % 3) * 3, { voice: 'wood', vol: 0.16, dur: 0.08 })]), ...Array.from({ length: 13 }, (_, i): Cue => [1.8 + i * 0.26, () => sound.hiss({ from: 700, to: 350, dur: 0.12, vol: 0.06 })]), [4.3, () => sound.tune('76:.4 76:.6', { bpm: 170, voice: 'brass', vol: 0.09 })], [5.3, () => sound.glide(420, 90, { dur: 1.7, type: 'triangle', vol: 0.1 })], [6.6, () => splash(new T.Vector3(sx, SURFACE, sz), 34)], ...[7.2, 7.4, 7.65].map((s, i): Cue => [s, () => sound.glide(200 + i * 60, 500 + i * 90, { dur: 0.12, vol: 0.08 })]), ...pulls.map((s, i): Cue => [s, () => { sound.tune(['50:.5 55:1', '52:.5 57:1', '55:.5 62:1.5'][i], { bpm: 200, voice: 'brass', vol: 0.09 }); splash(new T.Vector3(sx, SURFACE, sz), 12 + i * 8) }]), [10.4, () => { sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'glass' }); sparks.burst(boat.getWorldPosition(new T.Vector3()).setY(SURFACE + 0.3), { n: 40, colors: ['#ffffff', '#ffd98a'], up: 1.3, speed: 1, size: 0.035 }) }], [11, () => { sound.note(67, { voice: 'organ', dur: 0.9, vol: 0.1 }); sound.note(71, { voice: 'organ', dur: 0.9, vol: 0.08 }); sound.hiss({ from: 2500, to: 1800, dur: 0.9, vol: 0.05 }) }], [11.3, () => sound.note(40, { voice: 'wood', vol: 0.2 })], ...Array.from({ length: 12 }, (_, i): Cue => [11.8 + i * 0.26, () => sound.hiss({ from: 700, to: 350, dur: 0.12, vol: 0.06 })])],
    play(t, dt) {
      if (dt) traffic.shut = t > 4 && t < 14.6 ? SHUT : null // cars wait for the people with the ropes, and for the bridge
      const k = t < 11 ? sunk * ramp(t, 1.6, 5.3) : lerp(sunk, 1, ramp(t, 11.2, 15.3)), under = Math.max(0, deep(t)), home = t >= 15.6, p = way.getPointAt(home ? 0 : Math.min(1, k)), d = way.getTangentAt(home ? 0 : Math.min(1, k))
      boat.position.copy(p); boat.position.y = SURFACE + 0.05 - 0.62 * under + 0.006 * Math.sin(t * 2.4); boat.rotation.set(0, Math.atan2(-d.z, d.x), 0); boat.scale.setScalar(S * Math.max(0.02, home ? part(t, 15.6, 15.95) : 1 - part(t, 15.3, 15.6)))
      b.rotation.z = -0.35 * hold(t, 5.6, 6.3, 7.4, 9.6); b.rotation.x = 0.05 * Math.sin(t * 3) * (1 - under); funnel.rotation.z = 0.5 * hold(t, 4.7, 5.2, 9.8, 10.2) + (t > 9.8 ? 0.2 * Math.exp((9.8 - t) * 3) * Math.sin(t * 22) : 0); weed.forEach((w) => size(w, t > 7 ? 1 - ramp(t, 10.2, 10.5) : 0))
      stoker.visible = t < 5.4 || t > 10.6; toss.rotation.x = -1 - 0.8 * Math.sin(t * 9) * hold(t, 0.8, 1, 5, 5.2)
      fling.rotation.x = -1.4 + 1.3 * Math.sin(t * 28) * hold(t, 0.7, 0.8, 2.2, 2.3)
      sticks.forEach((l, i) => { const q = part(t, 0.75 + i * 0.22, 1.2 + i * 0.22), a = helper.position, e = boat.localToWorld(new T.Vector3(0.05, 0.36, 0)); boat.updateWorldMatrix(true, false); l.visible = q > 0 && q < 1; l.position.lerpVectors(new T.Vector3(a.x, a.y + 0.15, a.z), root.worldToLocal(e), q); l.position.y += 0.3 * hop(q, 0, 1); l.rotation.set(q * 9, 1, q * 4) })
      const smoke = hold(t, 0.3, 0.8, 4.8, 5.3) + hold(t, 10.8, 11.2, 15, 15.4)
      puffs.forEach((o, i) => { const age = (t * 0.55 + i / 12) % 1, back = home ? 0 : Math.max(0, k - age * 0.1), w = way.getPointAt(Math.min(1, back)); o.position.set(w.x + 0.1 * Math.sin(i * 2 + t), SURFACE + 0.48 + age * 0.75, w.z + 0.1 * age); size(o, smoke * (0.35 + 1.3 * age) * (1 - age ** 3)) })
      rings.forEach((o, i) => { const age = (t * 1.1 + i / 8) % 1; o.position.set(sx + 0.3 * (dice(i, 1) - 0.5), SURFACE + 0.03 + 0.12 * age, sz + 0.5 * (dice(i, 2) - 0.5)); size(o, hold(t, 6.6, 6.9, 9.4, 9.8) * Math.sin(age * Math.PI) * 1.4) })
      traffic.drive(bus, lerp(B0, B1, part(t, 2.4, 6.9)), -1); show(bus, t > 2.4 ? part(t, 2.4, 2.7) * (1 - part(t, 6.6, 6.9)) : 0); show(beep, pop(part(t, 4.2, 4.5)) * (1 - ramp(t, 5.3, 5.5))); beep.rotation.y = -bus.rotation.y + 0.9
      const heave = pulls.reduce((v, s) => v + hold(t, s, s + 0.25, s + 0.35, s + 0.65), 0)
      crew.forEach(({ d, x, z, s, n }, i) => { const out = heave * 0.09, [u, v] = [x - sx, z - sz], l = Math.hypot(u, v); d.position.set(x + (u / l) * out, Math.max(SURFACE + 0.02, q.y - 0.01) + 0.05 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 10.3, 10.5, 11.6, 11.9), z + (v / l) * out); d.rotation.x = -0.45 * heave; show(d, t > 6.9 ? pop(part(t, 7 + n * 0.12, 7.3 + n * 0.12)) * (1 - part(t, 11.9 + n * 0.1, 12.2 + n * 0.1)) : 0, 0.42); void s })
      ropes.forEach(({ r: o, from }, i) => { const to = new T.Vector3(sx, Math.max(SURFACE - 0.1, boat.position.y + 0.08), sz + (i ? 0.03 : -0.03)); o.visible = t > 7.5 && t < 10.4; o.position.copy(from); o.lookAt(root.localToWorld(to)); o.scale.set(1, 1, from.distanceTo(to)) })
      const pass = hold(t, 11.2, 11.8, 13.7, 14.4); gates.forEach((g, i) => (g.rotation.y = (i ? 1 : -1) * 1.45 * pass)); span.forEach((g, i) => (g.rotation.x = (i ? 1 : -1) * 1.5 * pass))
      eye.position.copy(way.getPointAt(Math.min(0.93, 0.12 + k * 0.86))).add(new T.Vector3(0, 0.6, 0))
    },
    idle() { traffic.shut = null },
    focus: 5.2 / FAR, look: eye, walk: [[0, 0, 34], [6.5, 0, 34], [8, 0, 32, 0.86], [11, 0, 34], [16, 0, 34]], photo: 9.9,
  })
}

// ---------- The end of the lake: a salmon and its suitcase ----------
function bleke({ kit, root, sound, sparks, secret }: World) {
  const splash = splasher({ sound, sparks }), [ex, ez] = beside(LAKE[1] - 0.12, 0), [lx, lz] = beside(LIP - 0.04, 0), [fx, fz] = beside(POOL, 0), g = kit.live(root, ex, SURFACE, ez), drop = SURFACE - floor(21) + 0.03, DIR = Math.atan2(fx - lx, fz - lz), out = Math.hypot(fx - lx, fz - lz)
  // The fall: rocks on both sides, white water between them.
  const edge = kit.group(g, lx - ex, 0, lz - ez); edge.rotation.y = DIR; for (const [x, z, r, y] of [[-0.27, 0.0, 0.13, 0], [0.28, 0.02, 0.12, 0], [-0.25, 0.17, 0.13, -0.5], [0.27, 0.18, 0.12, -0.5], [-0.23, 0.33, 0.1, -0.85], [0.24, 0.35, 0.09, -0.85], [0.03, 0.33, 0.05, -0.97]]) stone(kit, edge, x, z, r, '#9aa0a4').position.y = drop * y
  const foam = Array.from({ length: 9 }, (_, i) => { const f = kit.live(edge); kit.ball(f, '#ffffff', 0.055, 0, 0, 0, 0.035); return { f, i } })
  { const sheet = new T.PlaneGeometry(0.34, 1, 4, 10), p = sheet.attributes.position; for (let i = 0; i < p.count; i++) { const q = 0.5 - p.getY(i); p.setXYZ(i, p.getX(i), 0.006 - drop * q ** 2, q * out * 0.95 + 0.012 * Math.cos(p.getX(i) * 40) * q) } sheet.computeVertexNormals(); kit.mesh(edge, sheet, kit.water('#a9dcec', '#ffffff')) }
  const post = kit.live(g, -Math.cos(DIR) * 0.5, 0.06, Math.sin(DIR) * 0.5); kit.rod(post, '#8a6a4a', [0, -0.1, 0], [0, 0.4, 0], 0.016); { const s = kit.live(post, 0, 0.36, 0.02); s.rotation.y = 0.9; kit.sign(s, 'SEA ↓', 0.15, 0, 0, 0.015, { bg: '#fff6df' }); kit.box(s, '#a87a4c', 0.5, 0.17, 0.02, 0, -0.085, 0) }
  const fish = kit.live(g), body = kit.live(fish), tail = kit.live(body, -0.17, 0, 0); kit.ball(body, '#c6d3d8', 0.19, 0, 0, 0, 0.085, 0.06); kit.ball(body, '#7f979c', 0.17, 0, 0.022, 0, 0.074, 0.055); kit.cut(tail, '#8fa6ab', [[0.02, 0], [-0.1, 0.09], [-0.07, 0], [-0.1, -0.09]], 0.012); kit.cut(body, '#8fa6ab', [[-0.04, 0.07], [0.05, 0.07], [-0.03, 0.14]], 0.012); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) kit.ball(body, i % 2 ? '#c8554a' : '#4a5a5e', 0.011, -0.1 + i * 0.035, 0.015 + 0.012 * (i % 2), s * 0.058, 0.011, 0.006)
  for (const s of [-1, 1]) { kit.ball(body, '#ffffff', 0.024, 0.13, 0.028, s * 0.038); kit.ball(body, '#1b1a22', 0.013, 0.139, 0.03, s * 0.055) } const fin = kit.live(body, 0.02, -0.01, 0.055); kit.ball(fin, '#8fa6ab', 0.035, 0, -0.03, 0.01, 0.045, 0.01)
  const cool = kit.live(body, 0.14, 0.032, 0); for (const s of [-1, 1]) kit.ball(cool, '#17171c', 0.031, 0, 0, s * 0.045, 0.026, 0.02); kit.box(cool, '#17171c', 0.03, 0.01, 0.1, 0.018, 0.005, 0)
  const bag = kit.live(g); kit.box(bag, '#b0622d', 0.17, 0.12, 0.08); kit.box(bag, '#e2b04a', 0.02, 0.125, 0.085, -0.045, 0, 0); kit.box(bag, '#e2b04a', 0.02, 0.125, 0.085, 0.045, 0, 0); kit.tube(bag, '#6d3f1e', [[-0.03, 0.12, 0], [0, 0.155, 0], [0.03, 0.12, 0]], 0.008)
  const [hx, hz] = beside(LAKE[1] - 0.5, -0.27), isle = kit.live(g, hx - ex, 0, hz - ez); stone(kit, isle, 0, 0, 0.27, '#a7a39c'); kit.ball(isle, '#9cc777', 0.13, 0, 0.17, 0, 0.026, 0.1)
  const shade = kit.live(isle, 0.02, 0.18, -0.02), cover = kit.live(shade, 0, 0.42, 0); kit.rod(shade, '#f4f1ea', [0, 0, 0], [0, 0.44, 0], 0.012); for (let i = 0; i < 8; i++) { const w = kit.live(cover); w.rotation.y = (i / 8) * TAU; kit.cut(w, i % 2 ? '#e2453a' : '#fffdf6', [[-0.11, -0.06], [0.11, -0.06], [0, 0.05]], 0.012, 0, 0, 0).geometry.rotateX(-0.98).translate(0, 0, 0.135) } kit.cone(cover, '#e2453a', 0.26, 0.09, 0, -0.02, 0, 16)
  const board = kit.live(g), signs = ['1 YEAR', '900 YEARS', '9,000 YEARS'].map((s) => { const b = bubble(kit, board, '#ffffff', s, 0.36); return b }), no = bubble(kit, board, '#ffd23f', 'NO THANKS', 0.36)
  const at = (s: number, off = 0): [number, number] => { const [x, z] = beside(LAKE[1] - s, off); return [x - ex, z - ez] }, FACE = Math.PI * 52 / 180
  const flips = [3.6, 4.5, 5.4], REST = 0.42
  secret('bleka', g, {
    seconds: 12.5,
    cues: [[0.2, () => sound.tune('67:.5 71:.5 74:.5 71:.5 67:.5 71:.5 74', { bpm: 190, voice: 'wood', vol: 0.14 })], ...[0.7, 1.4, 2.1].map((s): Cue => [s, () => sound.hiss({ from: 1100, to: 500, dur: 0.2, vol: 0.06 })]), [2.7, () => sound.glide(900, 200, { dur: 0.7, type: 'triangle', vol: 0.09 })], ...flips.map((s, i): Cue => [s, () => { sound.note(60 - i * 3, { voice: 'wood', vol: 0.2, dur: 0.1 }); sound.note(48 - i * 3, { voice: 'organ', dur: 0.6, vol: 0.07 }) }]), [6.6, () => sound.tune('64:.5 60:1', { bpm: 190, voice: 'brass', vol: 0.08 })], [7.6, () => sound.tune('67:.5 71:.5 74:.5 79', { bpm: 210, voice: 'wood', vol: 0.14 })], [8.9, () => splash(spot(isle, 0, 0.1, 0), 18, 0.03)], [9.4, () => { sound.glide(400, 1300, { dur: 0.2, type: 'triangle' }); sparks.burst(spot(isle, 0, 0.6, 0), { n: 18, colors: ['#e2453a', '#ffffff', '#ffd23f'], up: 0.8, speed: 0.7, size: 0.03 }) }], [9.9, () => sound.tune('79:.5 83:.5 86:.5 91:1.5', { bpm: 210, voice: 'glass', vol: 0.09 })]],
    play(t) {
      const go = ramp(t, 0.3, 2.6), back = ramp(t, 7.4, 8.7), up = part(t, 8.6, 9), s = lerp(lerp(REST, -0.08, go), 0.42, back), [x, z] = at(s, 0.1 * (1 - go) + 0.12 * back + 0.02), swim = t < 2.6 || (t > 7.4 && t < 8.7), q = ramp(t, 11.8, 12.4)
      fish.position.set(x, 0.04 + 0.05 * Math.abs(Math.sin(t * 5)) * (swim ? 1 : 0), z); if (up > 0) fish.position.set(lerp(x, hx - ex - 0.02, up), lerp(0.04, 0.28, up) + 0.3 * hop(up, 0, 1), lerp(z, hz - ez + 0.04, up))
      const south = DIR - Math.PI / 2, north = south + Math.PI; fish.rotation.y = up > 0 ? lerp(north, FACE - Math.PI / 2 + 0.55, up) : lerp(south, north, ramp(t, 6.9, 7.5)); body.rotation.set(0, 0.8 * Math.sin(t * 13) * hold(t, 6.1, 6.3, 6.8, 7), up > 0 ? 0.75 * up : -0.45 * hold(t, 2.6, 3, 5.9, 6.2) + 0.2 * Math.sin(t * 9) * (swim ? 1 : 0))
      tail.rotation.y = 0.5 * Math.sin(t * (swim ? 22 : 6)); fin.rotation.x = -0.4 + 0.4 * Math.sin(t * 6); const all = t >= 11.8 ? 1 - q : 1; show(fish, t > 0 ? (t < 12.4 ? all : 1) : 1, 1.1); if (t >= 12.4 || t <= 0) { const [u, v] = at(REST, 0.12); fish.position.set(u, 0.04, v); fish.rotation.y = south; body.rotation.set(0, 0, 0) }
      size(cool, pop(part(t, 9.7, 9.95)) * (1 - q))
      const [bx, bz] = at(s + 0.14 * go * (1 - back), lerp(0.3, 0.15, go) + 0.17 * back); bag.position.set(bx, -0.04 + 0.02 * Math.sin(t * 7), bz); bag.rotation.y = FACE + 0.1 * Math.sin(t * 3); bag.rotation.z = 0.1 * Math.sin(t * 5); if (t <= 0 || t >= 12.4) { const [u, v] = at(REST, 0.3); bag.position.set(u, -0.04, v) } show(bag, t > 0 && t < 12.4 ? 1 - part(t, 9, 9.3) : 1, 1.2)
      size(shade, t > 0 ? pop(part(t, 9.1, 9.4)) * (1 - q) : 0); cover.scale.set(lerp(0.15, 1, pop(part(t, 9.35, 9.65))), lerp(3, 1, part(t, 9.35, 9.6)), lerp(0.15, 1, pop(part(t, 9.35, 9.65)))); cover.rotation.y = t * 0.3
      board.position.set(0.17, 0.5, -0.2); board.rotation.y = FACE; signs.forEach((b, i) => show(b, (t > flips[i] && t < (flips[i + 1] ?? 6.2) ? pop(part(t, flips[i], flips[i] + 0.25)) : 0), 1 + i * 0.12)); show(no, pop(part(t, 6.4, 6.7)) * (1 - ramp(t, 7.6, 7.9)))
      wash(t)
    },
    idle(t) { fish.position.y = 0.04 + 0.03 * Math.sin(t * 1.8); tail.rotation.y = 0.35 * Math.sin(t * 5); bag.position.y = -0.04 + 0.012 * Math.sin(t * 1.8 + 1); wash(t) },
    focus: 3.1 / FAR, look: [-0.05, 0.5, -0.25], walk: [[0, 4, 30]], photo: 10.6,
  })
  function wash(t: number) { foam.forEach(({ f, i }) => { const k = (t * 1.1 + i / 9) % 1; f.position.set((dice(i, 4) - 0.5) * 0.36, -drop + 0.02 + 0.03 * Math.sin(k * Math.PI), out * 0.9 + k * 0.28); f.scale.setScalar(0.4 + 1.1 * Math.sin(k * Math.PI)) }) }
  wash(0)
}

// ---------- Evje: the patience of stones ----------
function geode({ kit, root, sound, sparks, secret }: World) {
  const g = stage(kit, root, spots.gems, 0.62)
  // The old quarry: a step of pale rock, heaps, a tub on rails.
  for (const [x, z, r] of [[-0.95, -0.75, 0.4], [-0.45, -0.95, 0.46], [0.15, -1, 0.42], [0.7, -0.9, 0.38], [1.05, -0.62, 0.28]]) stone(kit, g, x, z, r, '#c9b8ac')
  for (let i = 0; i < 26; i++) stone(kit, g, -1.1 + 2.3 * dice(i, 41), -0.6 + 1.3 * dice(i, 42) ** 2, 0.035 + 0.045 * dice(i, 43), ['#d8c6ba', '#a9b0b3', '#7fc9ae'][i % 3])
  for (const s of [-1, 1]) kit.rod(g, '#6a6d74', [-1.25, 0.03, 0.02 + s * 0.08], [-0.6, 0.03, -0.3 + s * 0.08], 0.013)
  { const c = kit.group(g, -0.95, 0.05, -0.12); c.rotation.y = 0.46; kit.box(c, '#6b4a35', 0.32, 0.17, 0.2, 0, 0.05, 0); for (const u of [-0.09, 0.09]) for (const v of [-0.09, 0.09]) { const w = kit.disk(c, '#33302f', 0.045, 0.02, u, 0.03, v, 0.045, 10); w.rotation.x = Math.PI / 2 } kit.ball(c, '#d8c6ba', 0.13, 0, 0.2, 0, 0.08, 0.09) }
  const rock = kit.live(g, 0, 0, -0.18), halves = [-1, 1].map((s) => {
    const h = kit.live(rock), shell = new T.SphereGeometry(0.42, 18, 14, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), pos = shell.attributes.position
    for (let i = 0; i < pos.count; i++) { const v = new T.Vector3().fromBufferAttribute(pos, i), k = 1 + 0.07 * Math.sin(v.y * 17) * Math.cos(v.z * 13); pos.setXYZ(i, -v.x * k * 0.98, Math.max(-0.3, v.y * k * 0.95), v.z * k) } const ix = shell.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a) } shell.computeVertexNormals()
    kit.mesh(h, shell, '#8f8a88', 0, 0.28, 0)
    const inner = kit.live(h, 0, 0.28, 0), face = kit.disk(inner, '#3f9d86', 0.37, 0.02, 0, 0, 0, 0.37, 24); face.rotation.z = Math.PI / 2; face.position.x = s * 0.015; const band = kit.ring(inner, '#e9f6ef', 0.35, 0.022, 0, 0, 0); band.rotation.y = Math.PI / 2
    for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt((i + 0.5) / 17), c = kit.cone(inner, kit.glow(['#4ff0c0', '#8dffe0', '#39c9a4'][i % 3], ['#4fd6b0', '#a5f2dc', '#35b394'][i % 3], 1.6), 0.042 + 0.02 * dice(i, 6), 0.13 + 0.1 * dice(i, 7), 0, r * Math.cos(a), r * Math.sin(a), 6); c.rotation.z = s * (Math.PI / 2) + 0.4 * (dice(i, 8) - 0.5) }
    return { h, inner, s }
  }), shine = kit.halo(rock, '#6dffd0', 1.7, 0, 0.4, 0.1, { strength: 0.75, always: true })
  const kids = [['#e9b23b', '#e0b04a', -0.57, 0.15], ['#e2453a', '#2b2024', 0.57, 0.15], ['#3f7fc0', '#b5642f', 0.02, 0.48]].map(([c, hair, x, z], i) => { const d = doll(kit, g, c as string, { hair: hair as string, skin: i === 1 ? '#8d5a3b' : undefined }), a = limb(kit, d, c as string, 1), b = limb(kit, d, c as string, -1); kit.ball(d, '#ffd23f', 0.102, 0, 0.475, -0.008, 0.07); kit.disk(d, '#ffd23f', 0.118, 0.014, 0, 0.475, 0.006); const h = kit.live(a, 0.02, -0.18, 0); kit.rod(h, '#8a6a4a', [0, 0, -0.02], [0, 0, 0.17], 0.012); kit.box(h, '#59626b', 0.04, 0.12, 0.04, 0, -0.06, 0.16); h.rotation.x = 0.9; d.position.set(x as number, 0, z as number); d.scale.setScalar(0.82); face(d, -(x as number), -0.18 - (z as number)); return { d, a, b, h, x: x as number, z: z as number, turn: d.rotation.y } })
  const dog = kit.live(g), hound = kit.live(dog); kit.ball(hound, '#c98a4a', 0.15, 0, 0.17, 0, 0.09, 0.085); kit.ball(hound, '#fff6e6', 0.08, 0.07, 0.15, 0, 0.075, 0.075); for (const u of [-0.08, 0.09]) for (const v of [-0.05, 0.05]) kit.box(hound, '#c98a4a', 0.035, 0.13, 0.035, u, 0, v); const snout = kit.live(hound, 0.15, 0.27, 0); kit.ball(snout, '#c98a4a', 0.075, 0, 0, 0); kit.ball(snout, '#fff6e6', 0.045, 0.06, -0.018, 0, 0.034); kit.ball(snout, '#1b1a22', 0.016, 0.1, 0, 0); for (const s of [-1, 1]) { kit.ball(snout, '#8a5a34', 0.03, -0.02, 0.02, s * 0.07, 0.06, 0.018); kit.ball(snout, '#1b1a22', 0.01, 0.055, 0.03, s * 0.032) } const wag = kit.live(hound, -0.14, 0.21, 0); kit.rod(wag, '#c98a4a', [0, 0, 0], [-0.1, 0.12, 0], 0.018)
  const prize = kit.live(g), gem = kit.glow('#4ff0c0', '#4fd6b0', 1.8); for (const [x, y, z, r, h, a] of [[0, 0, 0, 0.12, 0.6, 0], [0.1, 0, 0.02, 0.08, 0.42, -0.45], [-0.1, 0, 0, 0.085, 0.45, 0.45], [0.02, 0, 0.09, 0.07, 0.35, 0.1]]) { const m = kit.lathe(prize, gem, [[0, 0], [r, 0], [r * 0.9, h * 0.72], [0, h]], x, y, z, 6); m.rotation.z = a } kit.ball(prize, '#8f8a88', 0.17, 0, 0.0, 0, 0.09, 0.13)
  const PIT: [number, number] = [1.16, 0.46]; kit.disk(g, '#6d5340', 0.17, 0.015, PIT[0], 0, PIT[1]); kit.ball(g, '#8a6a48', 0.13, PIT[0] + 0.2, 0, PIT[1] - 0.12, 0.09)
  const ooh = bubble(kit, g, '#ffffff', 'OOH!', 0.34), what = bubble(kit, g, '#ffd23f', '!?', 0.34), taps = Array.from({ length: 12 }, (_, i) => 0.4 + i * 0.25), CRACK = 3.7
  secret('gems', g, {
    seconds: 11.5,
    cues: [...taps.map((s, i): Cue => [s, () => { sound.note([79, 76, 83][i % 3], { voice: 'wood', vol: 0.2, dur: 0.06 }); const k = kids[i % 3]; sparks.burst(spot(g, k.x * 0.64, 0.3, -0.18 + (k.z + 0.18) * 0.64), { n: 4, colors: ['#fff3c0', '#d8c6ba'], up: 0.5, speed: 0.5, size: 0.018 }) }]), [CRACK, () => { thump(sound, 0.22); sound.note(55, { voice: 'glass', vol: 0.15 }) }], [4, () => { sound.tune('67:.5 71:.5 74:.5 79:.5 83:2', { bpm: 230, voice: 'glass', vol: 0.12 }); sparks.burst(spot(rock, 0, 0.45, 0.2), { n: 34, colors: ['#8dffe0', '#ffffff', '#4fd6b0'], up: 1.2, speed: 0.9, size: 0.03 }) }], ...[5.6, 5.8, 6, 6.2, 6.4, 6.6].map((s): Cue => [s, () => { sound.hiss({ from: 700, to: 300, dur: 0.1, vol: 0.09 }); sparks.burst(spot(g, PIT[0] + 0.1, 0.05, PIT[1]), { n: 5, colors: ['#8a6a48', '#6d5340'], up: 1, speed: 0.5, size: 0.03 }) }]), [7, () => { sound.tune('55:.25 62:.25 67:.25 74:.25 79:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sparks.burst(spot(g, PIT[0], 0.5, PIT[1]), { n: 30, colors: ['#8dffe0', '#ffffff'], up: 1.3, speed: 0.8, size: 0.03 }) }], [7.5, () => sound.tune('74:.2 r:.3 74:.2', { bpm: 150, voice: 'brass', vol: 0.09 })], ...Array.from({ length: 7 }, (_, i): Cue => [8.6 + i * 0.22, () => sound.note(62 + (i % 2) * 5, { voice: 'wood', vol: 0.12, dur: 0.05 })])],
    play(t) {
      const wide = ramp(t, CRACK + 0.1, CRACK + 0.9) * (1 - ramp(t, 10.3, 11.1)), tap = (i: number) => taps.reduce((v, s, j) => v + (j % 3 === i ? hop(t, s - 0.28, s) : 0), 0), awe = hold(t, 4, 4.4, 6.9, 7.1), gone = part(t, 8.5, 10), end = ramp(t, 10.5, 11.2)
      rock.position.x = 0.012 * Math.sin(t * 70) * hold(t, 2.8, 3, CRACK, CRACK + 0.1)
      halves.forEach(({ h, inner, s }) => { h.position.set(s * 0.2 * wide, 0, 0.05 * wide); h.rotation.y = s * 1.12 * wide; inner.visible = wide > 0.01 }); shine.visible = wide > 0.02; shine.scale.setScalar(0.1 + 1.5 * wide * (0.9 + 0.1 * Math.sin(t * 5)))
      kids.forEach(({ d, a, b, h, x, z, turn }, i) => { const late = [0.3, 0, 0.15][i], chase = part(t, 8.7 + late, 9.95 + late), step = ramp(t, CRACK, CRACK + 0.35) * (1 - end); d.position.set(x * (1 + 0.38 * step) + (i ? 1.2 : 2) * chase, (0.06 * Math.abs(Math.sin(t * 9 + i)) * awe + 0.05 * Math.abs(Math.sin(t * 15 + i)) * (chase > 0 && chase < 1 ? 1 : 0)), z + (z > 0.3 ? 0.12 : 0.1) * step - 0.7 * chase + (i ? 0 : 0.5) * hop(chase, 0, 1)); const look = ramp(t, 7, 7.3) * (1 - end); d.rotation.y = lerp(turn, turn < -2 || turn > 2 ? (turn > 0 ? 1.45 : 1.45 - TAU) : 1.45, look); if (i === 1) d.rotation.y = lerp(turn, 1.3, look); a.rotation.x = -1.1 - 1.2 * tap(i) - 1.4 * awe * (i ? 1 : 0.8); b.rotation.x = -2.4 * awe - 0.4; h.visible = t < CRACK || t > 10.6; show(d, chase > 0.9 && t < 10.5 ? 1 - part(chase, 0.9, 1) : t >= 10.5 ? Math.max(0.02, pop(part(t, 10.7, 11.1))) : 1, 0.82); if (t >= 10.5) { d.position.set(x, 0, z); d.rotation.y = turn } })
      const dig = hold(t, 5.4, 5.6, 6.8, 6.9), sniff = ramp(t, 0.5, 5.2), pull = ramp(t, 6.9, 7.2); dog.position.set(lerp(1.3, 0.98, sniff) - 0.18 * pull * (1 - gone) + 1.15 * gone, 0.05 * Math.abs(Math.sin(t * 15)) * (gone > 0 && gone < 1 ? 1 : 0), lerp(0.66, 0.56, sniff) - 0.9 * gone); dog.rotation.y = -0.1 + 0.76 * ramp(t, 8.3, 8.7); hound.rotation.z = -0.28 * dig + 0.05 * Math.sin(t * 34) * dig; snout.rotation.z = -0.5 * hold(t, 1, 1.4, 5.2, 5.4) + 0.3 * pull * (1 - end); wag.rotation.x = 0.7 * Math.sin(t * 17) * (0.35 + 0.65 * pull); show(dog, gone > 0.9 && t < 10.5 ? 1 - part(gone, 0.9, 1) : t >= 10.5 ? Math.max(0.02, pop(part(t, 10.8, 11.2))) : 1); if (t >= 10.5 || t <= 0) { dog.position.set(1.3, 0, 0.66); dog.rotation.y = -0.1 }
      // Out of the hole, and then crosswise in its mouth like a stick.
      const carry = ramp(t, 8.1, 8.5), mouth = new T.Vector3(0.25, 0.26, -0.22).applyAxisAngle(new T.Vector3(0, 1, 0), dog.rotation.y).add(dog.position); prize.position.set(lerp(PIT[0], mouth.x, carry), lerp(lerp(-0.6, 0, pull) + 0.16 * hop(t, 6.95, 7.4), mouth.y, carry), lerp(PIT[1], mouth.z, carry)); prize.rotation.set(1.57 * carry, (t < 8.1 ? t * 0.8 : 6.48) * (1 - carry), dog.rotation.y * -carry); show(prize, t > 6.85 && t < 10.2 ? 1 - part(gone, 0.9, 1) : 0, 1 - 0.25 * carry)
      ooh.position.set(-0.05, 0.92, 0); show(ooh, pop(part(t, 4.6, 4.9)) * (1 - ramp(t, 6.3, 6.6))); what.position.set(0.1, 0.92, 0.1); show(what, pop(part(t, 7.4, 7.7)) * (1 - ramp(t, 8.8, 9.1)))
    },
    idle(t) { kids.forEach(({ a }, i) => (a.rotation.x = -1.1 - 0.7 * Math.max(0, Math.sin(t * 2.6 + i * 2.1)))); wag.rotation.x = 0.5 * Math.sin(t * 9) },
    focus: 3.6 / FAR, look: [0.12, 0.7, 0.08], walk: [[0, 0, 27]], photo: 7.8,
  })
}
