// What the big things on the map do when somebody reads about them.
import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { FALU, WHITE, doll, face, limb, show } from '../shared'
import { ground } from './ground'
import { castle, mushroom, shower, toadstool, wheel } from './models'

export type Cue = [number, () => void]
export type Stage = Pick<World3D, 'kit' | 'root' | 'sound' | 'sparks' | 'act' | 'secret'>
export const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
/** Steps, for people on their way. */
export const step = (t: number, on: number, i = 0) => 0.028 * Math.abs(Math.sin(t * 9 + i)) * on

export function sights({ kit, root, sound, sparks, act }: Stage) {
  const { spot } = ground()

  // ---------- the castle, and the man with the toothpick case ----------
  {
    const s = spot('castle'), g = kit.live(root, s.x, s.y, s.z), G = 0.07
    kit.disk(g, kit.water('#3f7f9c', '#9fd2dc'), 1.27, 0.02, 0, 0, 0, 1.27, 40); kit.disk(g, '#8d8474', 1.04, G - 0.01, 0, 0, 0.02, 1.0, 36); kit.disk(g, '#7cc04e', 0.99, G, 0, 0, 0.02, 0.97, 36)
    castle(kit, g, 1.14).position.set(0, G - 0.01, -0.33)
    kit.box(g, '#d8c9a4', 0.17, 0.012, 0.56, 0, G - 0.008, 0.5); kit.box(g, '#d8c9a4', 0.98, 0.012, 0.15, 0.5, G - 0.009, 0.62); kit.box(g, '#a89f90', 0.4, 0.045, 0.19, 1.1, G - 0.045, 0.62).rotation.z = -0.06
    for (const [x, z] of [[-0.75, 0.42], [-0.86, 0.1], [0.84, 0.22], [0.8, -0.3], [-0.84, -0.32]]) { kit.disk(g, '#6b5444', 0.018, 0.14, x, G, z, 0.014, 6); kit.ball(g, '#b4d65a', 0.1, x, G + 0.2, z, 0.12) }
    const cast = kit.live(g), old = doll(kit, cast, '#7a2f4a', { trousers: '#f0ead8', hair: '#efece4' }); for (const y of [0.3]) kit.box(old, '#f0ead8', 0.05, 0.2, 0.02, 0, y - 0.14, 0.09)
    const crownOn = (d: T.Object3D, y = 0.5) => { const c = kit.live(d, 0, y, -0.01); kit.disk(c, '#f2c230', 0.075, 0.045, 0, 0, 0, 0.085, 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.cone(c, '#f2c230', 0.025, 0.075, Math.cos(a) * 0.072, 0.04, Math.sin(a) * 0.072, 4) } kit.ball(c, '#c8372d', 0.02, 0, 0.02, 0.083); return c }
    crownOn(old)
    // Four estates: a nobleman, a priest, a burgher and a farmer.
    const LOOK = [['#3f5f9a', '#f4efe3', '#2b2f3a'], ['#26262e', '#26262e', undefined], ['#8a5a34', '#4a4650', '#3a2a22'], ['#8f8a7c', '#d9b35a', '#b8322c']] as const, estates = LOOK.map(([coat, trousers, hat], i) => { const d = doll(kit, cast, coat, { trousers, hat, hair: ['#efece4', '#6d4630', '#4a3526', '#d9b05a'][i] }); if (i === 1) kit.box(d, WHITE, 0.05, 0.07, 0.02, 0, 0.27, 0.08); return { d, arm: limb(kit, d, coat, i < 2 ? 1 : -1) } })
    const stand = kit.live(cast, 0, G, 0.6); kit.disk(stand, '#8a6238', 0.07, 0.2, 0, 0, 0, 0.05, 10); kit.box(stand, '#a02f3c', 0.2, 0.05, 0.17, 0, 0.2, 0); const prize = crownOn(cast)
    const man = doll(kit, cast, '#4f7a5a', { trousers: '#e6d7b0', hat: '#5b4636', tall: true, hair: '#3a2a22' }), mans = [-1, 1].map((k) => limb(kit, man, '#4f7a5a', k)), tiny = kit.live(man, 0, 0.24, 0.17); kit.box(tiny, '#e2b04a', 0.11, 0.04, 0.06)
    const marshal = doll(kit, cast, '#1f3260', { trousers: '#f4efe3', hair: '#1c1719' }), cocked = kit.live(marshal, 0, 0.49, -0.01); kit.cut(cocked, '#17171d', [[-0.17, 0], [0.17, 0], [0.09, 0.09], [0, 0.13], [-0.09, 0.09]], 0.07); kit.ball(cocked, '#ffffff', 0.022, 0.05, 0.09, 0.04); kit.box(marshal, '#e2b04a', 0.17, 0.02, 0.1, 0, 0.32, 0); kit.rod(marshal, '#e2b04a', [-0.06, 0.32, 0.08], [0.06, 0.16, 0.11], 0.012); const wave = limb(kit, marshal, '#1f3260', 1)
    // The case, as big as it was important.
    const box = kit.live(cast), lid = kit.live(box, 0, 0.09, -0.08); kit.box(box, '#c8962f', 0.56, 0.09, 0.17); kit.box(box, '#7a2432', 0.52, 0.012, 0.13, 0, 0.083, 0); kit.box(lid, '#e2b04a', 0.56, 0.035, 0.17, 0, 0, 0.08); kit.box(lid, '#c8962f', 0.4, 0.012, 0.09, 0, 0.034, 0.08)
    const picks = [-1, 0, 1].map((i) => { const q = kit.live(box, i * 0.07, 0.06, 0); kit.rod(q, '#f6ead0', [0, 0, 0], [0, 0.24, 0], 0.012); kit.cone(q, '#f6ead0', 0.012, 0.04, 0, 0.24, 0, 6); return q })
    const portraits = [0, 1].map((i) => {
      const q = kit.live(box); const rim = kit.disk(q, '#e2b04a', 0.19, 0.03, 0, 0, 0, 0.19, 26); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.2, -0.02); rim.scale.z = 1.18; const back = kit.disk(q, i ? '#9cc4d6' : '#d9c3a0', 0.16, 0.034, 0, 0.2, -0.015, 0.16, 26); back.rotation.x = Math.PI / 2; back.scale.z = 1.18
      kit.ball(q, i ? '#2f4f8a' : '#f4efe3', 0.1, 0, 0.09, 0.02, 0.07, 0.03); kit.ball(q, i ? '#4a3021' : '#2a1d1a', 0.084, 0, 0.245, 0.012, 0.086, 0.03); kit.ball(q, '#f3c7a2', 0.068, 0, 0.228, 0.03, 0.074, 0.03); for (const k of [-1, 1]) kit.ball(q, '#241d2b', 0.009, k * 0.024, 0.238, 0.061); if (i) { kit.rod(q, '#e8ecef', [0.09, 0.07, 0.05], [0.13, 0.27, 0.05], 0.009); kit.rod(q, '#e2b04a', [0.066, 0.1, 0.05], [0.12, 0.088, 0.05], 0.009) } else for (const k of [-1, 1]) kit.ball(q, '#2a1d1a', 0.022, k * 0.07, 0.2, 0.02, 0.035); return q
    })
    const AT = [[-0.66, 0.48], [-0.42, 0.62], [-0.2, 0.86], [-0.58, 0.82]], VOTE = [7.3, 7.65, 8.0, 8.35]
    act('castle', g, {
      seconds: 14.5,
      cues: [[1.3, () => sound.glide(330, 260, { dur: 0.35, vol: 0.05 })], ...[2, 2.35, 2.7, 3.05].map((q): Cue => [q, () => sound.note(45, { voice: 'wood', dur: 0.07, vol: 0.12 })]), [4.1, () => sound.note(84, { voice: 'glass', dur: 0.4, vol: 0.1 })], [4.7, () => { sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 230, voice: 'glass', vol: 0.12 }); sparks.burst(V(s.x, s.y + 0.95, s.z + 0.5), { n: 22, colors: ['#ffe08a', '#fff6dd'], up: 0.9, speed: 0.8 }) }], ...VOTE.map((q, i): Cue => [q, () => sound.note([60, 64, 67, 72][i], { voice: 'wood', dur: 0.15, vol: 0.17 })]), [9, () => sound.tune('67:.5 67:.25 67:.25 72:.5 72:.5 74:.5 74:.5 79:1', { bpm: 200, voice: 'brass', vol: 0.1 })], [11.35, () => { sound.note(48, { voice: 'organ', dur: 1.2, vol: 0.12 }); sound.tune('72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.12 }); sparks.burst(V(s.x, s.y + 1.0, s.z + 0.3), { n: 36, colors: ['#1267a8', '#fbcb16', '#ffffff'], up: 1.4, speed: 1 }) }]],
      play(t) {
        // A crown and nobody to wear it. Then a stranger opens a very small box, and hands go up.
        cast.visible = t > 0; const out = hold(t, 0.2, 0.7, 13.3, 14.1)
        show(old, out, 0.6); old.position.set(0.22, G + 0.03 * hop(t, 7.0, 7.3), 0.38); old.rotation.y = 0.25 * Math.sin(t * 2.4) * hold(t, 0.9, 1.1, 2, 2.4)
        show(stand, out); show(prize, out, 0.75); const on = ramp(t, 10.5, 11.3); prize.position.set(0, lerp(G + 0.245, G + 0.335, on) + 0.35 * hop(t, 10.5, 11.35), lerp(0.6, 0.76, on)); prize.rotation.y = t * 1.2 * (1 - ramp(t, 10.5, 11.2))
        estates.forEach(({ d, arm }, i) => { show(d, hold(t, 0.25 + i * 0.1, 0.7 + i * 0.1, 13.2, 14), 0.6); const cheer = Math.abs(Math.sin((t - 11.4) * 7 + i)) * hold(t, 11.4, 11.6, 13, 13.2); d.position.set(AT[i][0], G + 0.05 * cheer, AT[i][1]); face(d, lerp(-AT[i][0], 0.1, hold(t, 4.4, 4.8, 9, 9.6)), lerp(0.75 - AT[i][1], 0.5, 0.6)); d.rotation.z = 0.12 * Math.sin(t * 5 + i) * hold(t, 1, 1.2, 2, 2.3); arm.rotation.x = -2.9 * hold(t, VOTE[i], VOTE[i] + 0.2, 9.3, 9.7) - 2.9 * hold(t, 11.4, 11.6, 13, 13.3) })
        const k = ramp(t, 1.7, 3.4), off = ramp(t, 9.2, 10.4); show(man, hold(t, 1.6, 1.9, 10, 10.5), 0.6); man.position.set(lerp(1.22, 0.56, k) + 0.6 * off, G + step(t, k > 0 && k < 1 || (off > 0 && off < 1) ? 1 : 0), 0.64); face(man, lerp(-1, off > 0 ? 1 : -0.5, k), off > 0 ? 0 : k * 0.8); man.rotation.x = 0.45 * hold(t, 3.4, 3.6, 3.8, 4)
        mans.forEach((a, i) => { a.rotation.set(-1.2 - 0.9 * hold(t, 4.5, 4.8, 8.6, 9), 0, i ? -0.25 : 0.25) }); show(tiny, 1 - hold(t, 3.8, 4.1, 8.9, 9.2))
        const big = hold(t, 3.8, 4.5, 8.7, 9.2), open = hold(t, 4.6, 5.1, 8.2, 8.7); show(box, big, 1.05); box.position.set(lerp(0.5, 0.03, big), G + lerp(0.2, 0.62, big) + 0.015 * Math.sin(t * 3), 0.62); box.rotation.x = 0.22; lid.rotation.x = -1.9 * open
        picks.forEach((q, i) => { q.position.y = -0.17 + 0.23 * open; q.rotation.z = -0.35 * (i - 1) + 0.12 * Math.sin(t * 6 + i) * open }); portraits.forEach((q, i) => { const up = hold(t, 5 + i * 0.4, 5.6 + i * 0.4, 8, 8.5); show(q, up, 1.12); q.position.set((i ? 1 : -1) * 0.2 * (0.6 + 0.4 * up), 0.12 + 0.14 * up, 0.03); q.rotation.z = (i ? -1 : 1) * 0.14 + 0.05 * Math.sin(t * 3 + i * 2) })
        const m = ramp(t, 9, 10.4); show(marshal, hold(t, 8.9, 9.2, 13.3, 14.1), 0.68); marshal.position.set(lerp(1.22, 0, m), G + step(t, m > 0 && m < 1 ? 1 : 0) + 0.05 * hop(t, 11.8, 12.1), lerp(0.64, 0.76, m)); face(marshal, 1 - ramp(t, 10, 10.6) > 0 ? -(1 - ramp(t, 10, 10.6)) : 0, 0.3 + m); show(cocked, 1 - ramp(t, 10.3, 10.7)); wave.rotation.set(-2.7 * hold(t, 11.7, 12, 13, 13.3), 0, 0.35 * Math.sin(t * 9) * hold(t, 11.9, 12, 13, 13.2))
      },
      focus: 0.082, look: [0, 0.6, 0.35], walk: [[0, 0, 31]], photo: 6.4,
    })
  }

  // ---------- the Mushroom ----------
  {
    const s = spot('svampen'), g = kit.live(root, s.x, s.y, s.z), DOWN = 1.3
    kit.disk(g, '#79bd4c', 0.98, 0.02, 0, -0.01, 0, 0.97, 32); kit.disk(g, '#c9bfae', 0.4, 0.02, 0, 0.0, 0, 0.39, 24)
    const tower = mushroom(kit, g, 2), small = ([[0.62, 0.62, 0.2, '#d0402e'], [0.78, 0.48, 0.13, '#d0402e'], [-0.7, 0.55, 0.16, '#c98a4a'], [-0.55, 0.74, 0.11, '#c98a4a'], [0.1, 0.88, 0.12, '#d0402e']] as const).map(([x, z, h, c]) => ({ q: toadstool(kit, g, x, z, h, c), h }))
    const cast = kit.live(g), form = kit.live(cast), rain = shower(kit, cast, { size: 0.62, tall: 2.6, n: 40 })
    // The mould of planks that the hat was cast in, with a scaffold around it.
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; kit.box(form, ['#c49a5c', '#b58a4e', '#d0a86a'][i % 3], 0.2, 0.3, 0.02, Math.sin(a) * 0.84, 0, Math.cos(a) * 0.84).rotation.y = a }
    const jacks = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, q = kit.live(cast, Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32); kit.rod(q, i % 2 ? '#e0672c' : '#8f969c', [0, 0, 0], [0, 1, 0], 0.014); return q })
    const crew = [-0.95, -0.55, 0.5, 0.9].map((x, i) => { const d = doll(kit, cast, ['#3f6fa8', '#c25b35', '#5b7f4c', '#3f6fa8'][i], { trousers: '#3f5478', hat: '#f2c230' }), arms = [-1, 1].map((k) => limb(kit, d, '#e9dcc0', k)), pump = kit.live(cast); kit.box(pump, '#c8372d', 0.1, 0.1, 0.1); const bar = kit.live(pump, 0, 0.1, 0); kit.rod(bar, '#4a4650', [0, 0, -0.02], [0, 0.05, 0.2], 0.012); return { d, arms, pump, bar, x, z: [0.42, 0.72, 0.76, 0.45][i] } })
    const guests = ['#d8402f', '#f2c230', '#2f7fc6', '#e58ab0', '#5a9a4c'].map((c, i) => { const d = doll(kit, cast, c, { hair: ['#6d4630', '#e2c069', '#3a2a22'][i % 3] }); return { d, arm: limb(kit, d, c, 1), a: 0.35 + i * 0.6 } })
    const HEAVE = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5], up = (t: number) => HEAVE.reduce((m, q) => m + ramp(t, q, q + 0.65) / HEAVE.length, 0)
    act('svampen', g, {
      seconds: 13,
      cues: [[0.3, () => sound.glide(300, 90, { dur: 0.9, vol: 0.08 })], [1, () => sound.hiss({ from: 2600, to: 2200, dur: 1.6, vol: 0.06 })], ...HEAVE.map((q, i): Cue => [q, () => { sound.note(40 + i * 2, { voice: 'wood', dur: 0.3, vol: 0.22 }); sound.glide(150 + i * 30, 210 + i * 40, { dur: 0.6, vol: 0.07 }); sound.note(72 + i * 2, { voice: 'glass', dur: 0.3, vol: 0.07, delay: 0.5 }) }]), [8.3, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.2 }); sparks.burst(V(s.x, s.y + 1.95, s.z), { n: 26, colors: ['#ffffff', '#f2c230', '#1267a8'], up: 1, speed: 1.1 }) }], [9.6, () => sound.tune('72:.5 74:.5 76:.5 79:1 76:.5 79:1.5', { bpm: 220, voice: 'wood', vol: 0.13 })]],
      play(t) {
        // Down into its mould, a little rain on it, and then up, one heave at a time.
        cast.visible = t > 0; const k = t < 1.4 ? 1 - ramp(t, 0.25, 1.2) : up(t), low = DOWN * (1 - k); tower.position.y = -low + 0.012 * boing(t, 8.15, 24, 5); tower.rotation.z = 0.004 * Math.sin(t * 40) * HEAVE.reduce((m, q) => m + hold(t, q, q + 0.1, q + 0.5, q + 0.65), 0)
        show(form, hold(t, 0.7, 1.2, 2.5, 3.1)); form.position.y = -0.3 * ramp(t, 2.5, 3.1); show(rain, hold(t, 0.5, 1, 2.8, 3.5)); rain.position.set(-0.25 + 0.5 * part(t, 0.5, 3.5), 1.75, 0.05); rain.fall(t)
        jacks.forEach((q) => { const top = 1.2 - low; q.visible = top > 0.06 && t > 1.4 && t < 9.1; q.scale.set(1, Math.max(0.02, top * (1 - ramp(t, 8.4, 9))), 1) })
        crew.forEach(({ d, arms, pump, bar, x, z }, i) => { const v = hold(t, 0.9 + i * 0.1, 1.4 + i * 0.1, 11.9, 12.6), h = HEAVE.reduce((m, q) => m + hop(t, q - 0.1, q + 0.6), 0), glad = hold(t, 8.4, 8.6, 11.6, 11.9), side = x < 0 ? 1 : -1; show(d, v, 0.6); d.position.set(x, 0.04 * Math.abs(Math.sin(t * 7 + i)) * glad, z); face(d, side * (1 - glad), 0.35 + glad); show(pump, v); pump.position.set(x + side * 0.24, 0, z + 0.03); pump.rotation.y = -side * Math.PI / 2; bar.rotation.x = -0.5 + 0.8 * h; arms.forEach((a, j) => a.rotation.set(-1.75 + 0.75 * h - 1.2 * glad, 0, (j ? 1 : -1) * 0.12)) })
        small.forEach(({ q, h }, i) => { const n = t < 1.2 ? 1 - ramp(t, 0.2, 0.7) : pop(part(t, HEAVE[i] + 0.3, HEAVE[i] + 0.9)); show(q, Math.max(0.02, n), h) })
        guests.forEach(({ d, arm, a }, i) => { const o = ramp(t, 9.2 + i * 0.12, 9.9 + i * 0.12) * (1 - ramp(t, 11.7, 12.4)), r = lerp(0.36, 0.64, o); show(d, hold(t, 9.1 + i * 0.12, 9.3 + i * 0.12, 12.1, 12.5), 0.5); d.position.set(Math.cos(a) * r, 1.725 + 0.03 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 10, 10.2, 11.5, 11.7), Math.sin(a) * r); face(d, Math.cos(a) * 0.5, 1); arm.rotation.set(-2.8, 0, 0.5 * Math.sin(t * 8 + i)) })
      },
      focus: 0.132, look: [0, 1.2, 0.1], walk: [[0, 26, 27]], photo: 5.4,
    })
  }

  // ---------- the wheel and its walking rods ----------
  {
    const s = spot('rods'), g = kit.live(root, s.x, s.y, s.z), wood = '#9a7446', dark = '#6b4c30', wet = kit.water('#3a7fa6', '#a8dcea'), WX = -0.72, WY = 0.47, R = 0.42, MX = 0.88
    kit.disk(g, '#8f9a4e', 1.17, 0.02, 0, -0.012, 0, 1.16, 36)
    // The house of the wheel, cut open towards us, and the brook in its wooden trough.
    kit.box(g, FALU, 1.0, 0.86, 0.06, WX + 0.02, 0, -0.3); kit.box(g, FALU, 0.06, 0.62, 0.24, WX + 0.49, 0, -0.2); for (const x of [-0.48, 0.52]) kit.box(g, WHITE, 0.035, 0.86, 0.07, WX + x, 0, -0.298)
    const roof = kit.cut(g, '#5b5560', [[-0.24, 0], [0.2, 0.06], [0.2, 0.09], [-0.24, 0.24], [-0.26, 0.2]], 1.08, WX + 0.02, 0.84, -0.32); roof.rotation.y = Math.PI / 2
    const trough = kit.group(g, WX - 0.28, 0.96, -0.02); kit.box(trough, wood, 0.52, 0.015, 0.15); for (const k of [-1, 1]) kit.box(trough, dark, 0.52, 0.06, 0.018, 0, 0, k * 0.07); kit.box(trough, wet, 0.52, 0.01, 0.12, 0, 0.03, 0); for (const x of [-0.42, -0.2]) kit.rod(g, dark, [WX - 0.05 + x, 0, 0.05], [WX - 0.05 + x, 0.96, 0.05], 0.02)
    const gate = kit.live(g, WX - 0.03, 0.96, -0.02); kit.box(gate, '#7a5530', 0.02, 0.14, 0.16)
    kit.area(g, wet, [[-1.05, 0.02], [-0.72, -0.12], [-0.32, 0.0], [-0.34, 0.2], [-0.5, 0.42], [-0.42, 0.72], [-0.36, 1.0], [-0.54, 1.0], [-0.66, 0.7], [-0.72, 0.36], [-1.0, 0.24]], { y: 0.0, h: 0.016 })
    const w = wheel(kit, g, R, 0.2); w.position.set(WX, WY, 0.04); for (const z of [-0.2, 0.2]) { kit.rod(g, dark, [WX - 0.12, 0, 0.04 + z], [WX, WY, 0.04 + z], 0.022); kit.rod(g, dark, [WX + 0.12, 0, 0.04 + z], [WX, WY, 0.04 + z], 0.022) }
    const spill = kit.live(g), arc: P3[] = Array.from({ length: 7 }, (_, i) => { const a = 1.62 - i * 0.29; return [WX + Math.cos(a) * (R + 0.03), WY + Math.sin(a) * (R + 0.05), 0.04] }); for (const z of [-0.06, 0, 0.06]) kit.tube(spill, i3(z), arc.map(([x, y, q]): P3 => [x, y, q + z]), 0.028)
    function i3(z: number) { return z ? '#bfe6f2' : '#e6f7fb' }
    // A crank on the axle, and a row of rockers with a rod above and a rod below. When one goes east the other goes west.
    const crank = kit.live(w, 0, 0, 0.27); kit.box(crank, '#3e4350', 0.04, 0.12, 0.03, 0, -0.02, 0); const pin = 0.085, Z = 0.34, Y = 0.3, ROCK = [-0.2, 0.08, 0.36, 0.64]
    const rockers = ROCK.map((x) => { for (const k of [-1, 1]) kit.rod(g, dark, [x + k * 0.075, 0, Z], [x, Y, Z - 0.03], 0.017); const q = kit.live(g, x, Y, Z); kit.rod(q, wood, [0, -0.17, 0], [0, 0.17, 0], 0.02); kit.ball(q, '#3e4350', 0.024, 0, 0, 0.02); return q })
    const above = kit.live(g), below = kit.live(g); kit.rod(above, '#c79b5e', [ROCK[0], Y + 0.16, Z + 0.025], [ROCK[3] + 0.02, Y + 0.16, Z + 0.025], 0.021); kit.rod(below, '#b58a4e', [ROCK[0], Y - 0.16, Z + 0.025], [ROCK[3], Y - 0.16, Z + 0.025], 0.021)
    const link = kit.live(g); kit.rod(link, '#c79b5e', [0, 0, 0], [1, 0, 0], 0.018)
    // At the other end: a shaft, a bell crank that turns sideways into up and down, and the pump.
    kit.box(g, '#8d857a', 0.44, 0.05, 0.4, MX, 0, 0.12); kit.box(g, '#17151b', 0.3, 0.012, 0.27, MX, 0.045, 0.12); for (const k of [-1, 1]) { kit.box(g, dark, 0.03, 0.62, 0.03, MX + k * 0.2, 0, -0.06); kit.box(g, dark, 0.44, 0.035, 0.035, MX, 0.05, 0.12 + k * 0.17) } kit.box(g, dark, 0.48, 0.035, 0.04, MX, 0.6, -0.06); const cap = kit.cut(g, '#5b5560', [[-0.3, 0], [0.3, 0], [0, 0.17]], 0.34, MX, 0.62, -0.04); cap.name = 'cap'
    const bell = kit.live(g, MX - 0.12, Y + 0.06, Z - 0.02); kit.rod(bell, wood, [0, 0, 0], [0, 0.14, 0], 0.02); kit.rod(bell, wood, [0, 0, 0], [0.15, 0, 0], 0.02); kit.rod(g, dark, [MX - 0.12, 0, Z - 0.05], [MX - 0.12, Y + 0.07, Z - 0.05], 0.018); const last = kit.live(g); kit.rod(last, '#c79b5e', [0, 0, 0], [1, 0, 0], 0.018)
    const plunger = kit.live(g, MX + 0.03, 0, Z - 0.02); kit.rod(plunger, '#c9a26e', [0, 0.1, 0], [0, Y + 0.06, 0], 0.014); kit.disk(g, wood, 0.05, 0.2, MX + 0.03, 0, Z - 0.02, 0.045, 10); kit.rod(g, wood, [MX + 0.05, 0.15, Z], [MX + 0.09, 0.12, Z + 0.15], 0.02); kit.area(g, wet, [[MX - 0.02, 0.52], [MX + 0.14, 0.48], [MX + 0.2, 0.62], [MX + 0.04, 0.72], [MX - 0.1, 0.66]], { y: 0.0, h: 0.016 })
    for (const [x, z, h] of [[-0.02, -0.32, 0.8], [0.26, -0.55, 0.95], [0.5, -0.28, 0.7], [-0.3, -0.72, 0.9], [0.75, -0.62, 0.85], [-0.85, -0.62, 0.9]]) kit.spruce(g, x, z, h, 0, { color: ['#2f5f48', '#386b4c'][Math.round(h * 20) % 2] })
    const cast = kit.live(g), flood = kit.live(cast, MX, 0, 0.12); kit.box(flood, wet, 0.29, 0.012, 0.26); const boss = doll(kit, cast, '#7a5a3c', { trousers: '#3f3a38', hat: '#2f2a2a' }), pull = limb(kit, boss, '#7a5a3c', 1), miner = doll(kit, cast, '#5f6d86', { trousers: '#4a4650', hat: '#c9a25a' }), lift = [-1, 1].map((k) => limb(kit, miner, '#5f6d86', k)), ore = kit.live(miner, 0, 0.68, 0); kit.ball(ore, '#7f4a3c', 0.09, 0, 0, 0, 0.07, 0.07); kit.ball(ore, '#a8705a', 0.05, 0.05, 0.03, 0.03); for (let i = 0; i < 3; i++) kit.ball(ore, kit.lit('#fff0c0'), 0.012, -0.04 + i * 0.045, 0.045 - 0.02 * (i % 2), 0.055)
    const pose = (a: number, flow: number) => {
      w.rotation.z = -a; const px = WX + Math.sin(a) * -pin, py = WY - Math.cos(a) * pin, tilt = 0.42 * Math.sin(a), tx = ROCK[0] - Math.sin(tilt) * -0.16 * -1, ty = Y + 0.16
      rockers.forEach((q) => { q.rotation.z = tilt }); const d = -Math.sin(tilt) * 0.16; above.position.x = d; below.position.x = -d
      const bar = (o: T.Object3D, x0: number, y0: number, x1: number, y1: number, z: number) => { o.position.set(x0, y0, z); o.scale.set(Math.hypot(x1 - x0, y1 - y0), 1, 1); o.rotation.z = Math.atan2(y1 - y0, x1 - x0) }
      bar(link, px, py, tx, ty, Z + 0.02); bell.rotation.z = tilt; bar(last, ROCK[3] + d, Y + 0.16, MX - 0.12 - Math.sin(tilt) * 0.14, Y + 0.06 + Math.cos(tilt) * 0.14, Z); plunger.position.y = Math.sin(tilt) * 0.15
      spill.visible = flow > 0.02; spill.scale.set(1, 1, Math.max(0.01, flow))
    }
    const turn = (t: number) => { const u = part(t, 1.6, 12.6); return 5 * TAU * (u < 0.1 ? (u * u) / 0.18 : u < 0.9 ? (u - 0.05) / 0.9 : 1 - ((1 - u) ** 2) / 0.18) }, STROKE = [2.6, 4.7, 6.7, 8.7, 10.7]
    act('rods', g, {
      seconds: 13.2,
      cues: [[1.2, () => sound.glide(260, 180, { dur: 0.3, vol: 0.08 })], [1.5, () => sound.hiss({ from: 900, to: 1100, dur: 9.5, vol: 0.05 })], ...Array.from({ length: 11 }, (_, i): Cue => [2.6 + i * 0.99, () => { sound.glide(i % 2 ? 210 : 160, i % 2 ? 150 : 230, { dur: 0.4, vol: 0.06, type: 'triangle' }); sound.note(i % 2 ? 43 : 48, { voice: 'wood', dur: 0.12, vol: 0.15 }) }]), ...STROKE.map((q): Cue => [q + 0.35, () => { sound.hiss({ from: 1600, to: 500, dur: 0.4, vol: 0.12 }); sparks.burst(V(s.x + MX + 0.1, s.y + 0.12, s.z + Z + 0.2), { n: 14, colors: ['#bfe6f2', '#7fc0dc', '#ffffff'], up: 0.7, speed: 0.5, life: 0.7 }) }]), [9.9, () => { sound.tune('67:.5 72:.5 76:1', { bpm: 220, voice: 'wood', vol: 0.16 }); sparks.burst(V(s.x + MX, s.y + 0.75, s.z + 0.15), { n: 12, colors: ['#ffe08a', '#fff6dd'], up: 0.7, speed: 0.5 }) }]],
      play(t) {
        // Somebody lets the brook in. A long way off, a mine runs dry.
        cast.visible = t > 0; const flow = hold(t, 1.3, 1.8, 12, 12.6); pose(turn(t), t > 0 ? flow : 1); gate.position.y = 0.96 + 0.12 * (t > 0 ? hold(t, 1.1, 1.4, 12, 12.4) : 1)
        show(boss, hold(t, 0.2, 0.6, 11.9, 12.6), 0.62); boss.position.set(WX - 0.32, 0, 0.42); boss.rotation.y = lerp(2.7, 0.9, ramp(t, 1.7, 2.3)); pull.rotation.x = -2.9 + 1.4 * hold(t, 1.0, 1.4, 1.7, 2.2) + 2.3 * ramp(t, 2.2, 2.6)
        // It stands to the brim, and every stroke takes some of it away.
        const down = STROKE.reduce((m, q) => m + 0.2 * ramp(t, q, q + 0.8), 0); show(flood, hold(t, 0.1, 0.4, 13, 13.1)); flood.visible = t > 0.1 && down < 0.7; flood.position.y = 0.052 - 0.02 * down; flood.scale.set(1 - 0.9 * down, 1, 1 - 0.9 * down)
        const out = ramp(t, 8.5, 9.5), leave = ramp(t, 11.8, 12.6); show(miner, hold(t, 0.5, 0.9, 12.2, 12.7), 0.62); miner.position.set(MX + 0.0, lerp(-0.17, 0.055, out) + 0.04 * hop(t, 10, 10.35) - 0.22 * leave, 0.13); miner.rotation.y = -0.3 + 0.2 * Math.sin(t * 2) * (1 - out)
        lift.forEach((a, i) => a.rotation.set(-2.95 * hold(t, 9.5, 9.9, 11.6, 11.9) - 1.0 * (1 - out), 0, (i ? -1 : 1) * 0.12)); show(ore, hold(t, 9.3, 9.8, 11.5, 11.9), 1.1)
      },
      idle: (t) => { pose(t * 0.9, 1) }, focus: 0.092, look: [0.05, 0.66, 0.15], walk: [[0, 0, 27]], photo: 10.3,
    })
  }
}
