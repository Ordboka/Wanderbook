import { carries } from '@/core/voyage'
import { onRails } from '@/engine/lane'
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import type place from './location'
import type { World3D } from '@/engine/world'
import type { buildings, Road } from './buildings'

export function inhabitants({ kit, root, sound, sparks, act, every, waters }: World3D<keyof typeof place.secrets>, context: ReturnType<typeof buildings>) {
  const { mx, H, mz, folk, millX, millZ, show, STEP, vogts, maridalsveien, uelands, hegermanns, strolls } = context
  // ---------- Myraløkka on a warm day ----------
  const meadow = kit.group(root, mx - 0.5, H + 0.02, mz - 0.75)
  ;[[0.4, 0.75, '#c8553d'], [1.15, 0.35, '#3b7ea1'], [-0.35, 1.5, '#e9b23b']].forEach(([x, z, c], i) => { const g = kit.group(meadow, x as number, 0, z as number); g.rotation.y = i * 0.7; kit.box(g, c as string, 0.56, 0.012, 0.42); kit.box(g, '#fff6e6', 0.56, 0.014, 0.07); folk(g, -0.17, 0.01, 0, i * 2 + 1, 1, true); folk(g, 0.18, 0.01, 0.05, i * 2 + 2, -1.2, true); kit.box(g, '#a07c58', 0.13, 0.09, 0.1, 0, 0.01, -0.12) })

  // ---------- Bjølsen: grain in, flour out, and what a Norwegian does with flour ----------
  const grind = kit.live(root, millX, H + 1.95, millZ), steel = '#b9c0c8', corn = '#e9b740'
  grind.rotation.y = 0.2
  const rolls = [-1, 1].map((s) => { const g = kit.live(grind, 0, 0.42, s * 0.31); kit.disk(g, steel, 0.29, 1.1, -0.55, 0, 0).rotation.z = -Math.PI / 2; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(g, '#8b939d', 1.1, 0.03, 0.05, 0, Math.sin(a) * 0.29 - 0.015, Math.cos(a) * 0.29) } return g })
  const sheaf = kit.live(grind); for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 0.12 * Math.sqrt(i / 3), x = Math.cos(a) * q, z = Math.sin(a) * q; kit.rod(sheaf, '#d9a63a', [x * 0.5, 0.75, z * 0.5], [x * 1.6, 0, z * 1.6], 0.018); kit.ball(sheaf, i % 2 ? corn : '#f2cf6a', 0.065, x * 1.8, -0.12, z * 1.8, 0.16) } kit.disk(sheaf, '#c8372d', 0.13, 0.07, 0, 0.42, 0)
  const grains = Array.from({ length: 16 }, () => { const g = kit.live(grind); kit.ball(g, corn, 0.05, 0, 0, 0, 0.075); return g }), dust = Array.from({ length: 16 }, () => { const g = kit.live(grind); kit.ball(g, '#fffdf6', 0.1); return g })
  const waffle = kit.live(grind), bake = '#d99a4a'; for (let i = 0; i < 5; i++) {
    const leaf = kit.live(waffle); leaf.rotation.z = (i / 5) * TAU
    kit.cut(leaf, bake, [[0, 0.03], [0.2, 0.3], [0.25, 0.46], [0.19, 0.58], [0.08, 0.6], [0, 0.52], [-0.08, 0.6], [-0.19, 0.58], [-0.25, 0.46], [-0.2, 0.3]], 0.1)
    for (const x of [-0.12, 0, 0.12]) kit.box(leaf, '#b97733', 0.022, x ? 0.26 : 0.38, 0.12, x, x ? 0.26 : 0.12, 0); for (const y of [0.24, 0.37, 0.49]) kit.box(leaf, '#b97733', y < 0.3 ? 0.26 : 0.38, 0.022, 0.12, 0, y, 0)
  }
  const jam = kit.live(waffle, 0, 0, 0.08); kit.ball(jam, '#c8233a', 0.2, 0, -0.02, 0, 0.17, 0.07); kit.ball(jam, '#fffdf6', 0.12, 0.05, 0.07, 0.05, 0.1, 0.06)
  act('flour', grind, {
    seconds: 10,
    cues: [[0.2, () => sound.glide(160, 320, { dur: 0.6, type: 'triangle', vol: 0.1 })], [1.3, () => sound.hiss({ from: 3600, to: 2600, dur: 3, vol: 0.12 })], ...Array.from({ length: 14 }, (_, i): [number, () => void] => [1.4 + i * 0.24, () => sound.note(i % 2 ? 43 : 36, { voice: 'wood', dur: 0.1, vol: 0.2 })]), [2, () => sound.hiss({ from: 700, to: 1100, dur: 2.9, vol: 0.12 })], [5.2, () => { sound.hiss({ from: 900, to: 3600, dur: 1.1, vol: 0.16 }); sparks.burst(grind.localToWorld(new T.Vector3(0, 0.8, 0.4)), { n: 44, colors: ['#ffffff', '#fff6df'], up: 1.4 }) }], [6.1, () => sound.tune('67 71 74 79:3', { bpm: 330, voice: 'brass', vol: 0.09 })], [7, () => { sound.glide(500, 220, { dur: 0.25, vol: 0.14 }); sparks.burst(grind.localToWorld(new T.Vector3(0, 1.1, 0.4)), { n: 18, colors: ['#c8233a', '#ffffff'], up: 0.9 }) }]],
    play(t) {
      const run = hold(t, 0.3, 1, 5, 5.5), feed = hold(t, 1.2, 1.5, 4.4, 4.7), out = ramp(t, 9, 9.6)
      rolls.forEach((g, i) => { show(g, run); g.rotation.x = (i ? -1 : 1) * t * 4.5; g.position.y = lerp(-0.2, 0.42, run) + 0.012 * Math.sin(t * 50 + i) * feed })
      show(sheaf, hold(t, 0.4, 1, 4.6, 5.1), 1.3); sheaf.position.set(0.08 * Math.sin(t * 9) * feed, 1.75, 0); sheaf.rotation.z = 0.12 * Math.sin(t * 13) * feed
      grains.forEach((g, i) => { const k = (t * 1.5 + i / 16) % 1; g.visible = feed > 0.5; g.position.set(0.7 * (dice(i) - 0.5), lerp(1.5, 0.5, k * k), 0.12 * (dice(i, 2) - 0.5)) })
      // Flour pours over the front edge of the roof.
      dust.forEach((g, i) => { const k = (t * 0.9 + i / 16) % 1; show(g, t > 2 && t < 5.2 ? Math.sin(k * Math.PI) : 0, 0.8 + 0.8 * dice(i)); g.position.set(0.9 * (dice(i, 4) - 0.5) + 0.1 * Math.sin(t * 3 + i), 0.25 - 0.9 * k * k, 0.4 + 0.45 * Math.sqrt(k)) })
      const born = t < 5.2 ? 0 : pop(part(t, 5.2, 5.9)) * (1 - out); show(waffle, born, 1.55); waffle.position.set(0, 0.95 + 0.06 * Math.sin(t * 3), 0.3); waffle.rotation.set(-0.45, 0, 0.12 * Math.sin(t * 1.6) + TAU * (1 - ramp(t, 5.2, 6.4)))
      const plop = part(t, 6.6, 7); jam.visible = t > 6.6; jam.position.set(0, 0.9 * (1 - plop ** 2), 0.08); jam.scale.set(1 + 0.3 * boing(t, 7, 14, 4), 1 - 0.3 * boing(t, 7, 14, 4), 1)
    },
    focus: 0.22, look: [0, 1.15, 0], photo: 7.9,
  })

  // ---------- an afternoon by the lower river ----------
  const swings = kit.group(root, 0.2, 0, 8.2); swings.rotation.y = 0.25
  kit.disk(swings, '#ecd9a8', 1.05, 0.03, 0, 0, 0, 1.05, 18); for (const x of [-0.75, 0.05]) for (const z of [-0.2, 0.2]) kit.rod(swings, '#c8372d', [x, 0, -0.35 + z], [x, 0.75, -0.35], 0.022); kit.rod(swings, '#c8372d', [-0.75, 0.75, -0.35], [0.05, 0.75, -0.35], 0.022)
  const seats = [-0.52, -0.18].map((x, i) => { const g = kit.live(swings, x, 0.75, -0.35); for (const s of [-0.07, 0.07]) kit.rod(g, '#6b6a70', [s, 0, 0], [s, -0.5, 0], 0.007); kit.box(g, '#3b7ea1', 0.18, 0.02, 0.1, 0, -0.52, 0); folk(g, 0, -0.5, 0, i + 2, 0, true).scale.setScalar(0.85); return g })
  kit.box(swings, '#e9b23b', 0.2, 0.03, 0.78, 0.6, 0.27, 0.05).rotation.x = 0.68; kit.box(swings, '#3b7ea1', 0.24, 0.52, 0.2, 0.6, 0, -0.35); folk(swings, 0.6, 0.52, -0.33, 5); folk(swings, -0.35, 0, 0.55, 3, 2.9); folk(swings, 0.15, 0.03, 0.4, 6, 1.2, true)
  // The disposable grill: a tin tray, eight sausages and half the class.
  const smoke = ([[-0.6, 12.1, 0], [-2.4, 14.6, 1.2]] as const).map(([x, z, turn], n) => {
    const g = kit.group(root, x, 0.03, z); g.rotation.y = turn; for (const [u, v, i] of [[-0.6, 0.1, 1], [0.6, 0, 0], [0, -0.62, 4]].slice(0, 3 - n)) { const m = kit.group(g, u, 0, v); m.rotation.y = i; kit.box(m, ['#c8553d', '#3b7ea1', '#e9b23b', '#8a5a9e', '#5b9a63'][i], 0.5, 0.014, 0.4); folk(m, -0.13, 0.01, 0, i * 2 + n, -i + (u < 0 ? 1.4 : -1.4), true); folk(m, 0.14, 0.01, 0.05, i * 2 + 3 + n, -i + (u < 0 ? 1.7 : -1.7), true) }
    kit.box(g, '#c9ced4', 0.3, 0.05, 0.22, 0, 0, 0.02); kit.box(g, '#3a3a40', 0.26, 0.012, 0.18, 0, 0.045, 0.02); for (let i = 0; i < 4; i++) kit.rod(g, '#b5533a', [-0.09 + i * 0.06, 0.07, -0.04], [-0.09 + i * 0.06, 0.07, 0.08], 0.016)
    return [0, 1, 2].map((i) => { const p = kit.live(g, 0, 0.1, 0); kit.ball(p, '#eef0f0', 0.07); return { p, i } })
  }).flat()
  // Somebody throws a stick. Somebody else thinks this is the best day so far.
  const games = kit.group(root, -14.4, 0, 3.2); folk(games, -0.8, 0, 0.2, 7, Math.PI / 2); const rex = kit.live(games); kit.ball(rex, '#a8703f', 0.11, 0, 0.19, 0, 0.085, 0.075); kit.ball(rex, '#a8703f', 0.07, 0.14, 0.27, 0); for (const s of [-1, 1]) { kit.ball(rex, '#6b4428', 0.03, 0.13, 0.28, s * 0.06, 0.05); for (const x of [-0.07, 0.07]) kit.rod(rex, '#a8703f', [x, 0, s * 0.04], [x, 0.16, s * 0.04], 0.02) } kit.rod(rex, '#a8703f', [-0.1, 0.22, 0], [-0.2, 0.36, 0], 0.018)
  const stick = kit.live(games); kit.rod(stick, '#7a5a42', [0, 0, -0.13], [0, 0, 0.13], 0.018)
  every((t) => {
    seats.forEach((g, i) => (g.rotation.x = 0.55 * Math.sin(t * 2.3 + i * 1.3)))
    smoke.forEach(({ p, i }) => { const k = (t * 0.3 + i / 3) % 1; p.position.set(0.1 * Math.sin(k * 5 + i), 0.12 + k * 0.9, 0); p.scale.setScalar(Math.max(0.01, 1.2 * Math.sin(k * Math.PI))) })
    const u = (t * 0.28) % 1, go = part(u, 0.12, 0.45), home = part(u, 0.5, 0.88), x = lerp(-0.5, 0.95, go - home), fly = part(u, 0.05, 0.35)
    rex.position.set(x, 0.07 * Math.abs(Math.sin(t * 13)) * (go > 0 && home < 1 && (go < 1 || home > 0) ? 1 : 0), 0.15); rex.rotation.y = home > 0 && home < 1 ? Math.PI : 0
    if (go < 1) { stick.position.set(lerp(-0.6, 1.1, fly), 0.1 + 0.75 * hop(fly, 0, 1) + 0.2 * (1 - fly), 0.15); stick.rotation.y = fly * 12 } else { stick.position.set(x + (home > 0 && home < 1 ? -0.2 : 0.2), 0.26, 0.15); stick.rotation.y = 0 }
  })

  // ---------- traffic and passers-by ----------
  const ride = (o: T.Object3D, r: Road, s: number, off: number, back: boolean, size = 1) => {
    const u = Math.min(r.length - 0.001, Math.max(0, back ? r.length - s : s)) / STEP, i = Math.floor(u), a = r.line[i], b = r.line[i + 1], n = r.side[i], d = back ? -1 : 1
    o.position.lerpVectors(a, b, u - i); o.position.x += n.x * off * d; o.position.z += n.z * off * d; o.position.y += 0.045
    o.rotation.set(0, Math.atan2(-(b.z - a.z) * d, (b.x - a.x) * d), Math.atan2((b.y - a.y) * d, STEP))
    const edge = Math.min(s, r.length - s); o.visible = edge > 0.05; o.scale.setScalar(size * Math.min(1, Math.max(0.01, edge * 1.6)))
  }
  waters('tram-oslo', { lane: onRails([[{ long: vogts.length, at(d) { const u = Math.min(vogts.length - 0.001, d) / STEP, i = Math.floor(u), { x, y, z } = new T.Vector3().lerpVectors(vogts.line[i], vogts.line[i + 1], u - i); return { x, y: y + 0.05, z } } }, [0.9, 17.4], [12, -14.8]]], [[3.75, 1.8, 'Torshov']]), size: 1.55, far: 2, across: true })
  const trams = [0, 1].map((i) => ({ i, line: carries(kit.live(root), 'tram-oslo') })).map(({ i, line }) => ({ i, cars: [0, 1, 2].map((k) => { const g = vehicles.railcar(kit, kit.live(line), 'oslotram', { len: 0.64, h: 0.36, w: 0.27, nose: k === 0 ? 1 : k === 2 ? -1 : 0, to: i ? '12 Majorstuen' : '12 Kjelsås' }); if (k === 1) kit.rod(g, '#33394a', [0.15, 0.44, 0], [-0.05, 0.64, 0], 0.012); return g }) }))
  const bus = vehicles.bus(kit, kit.live(root), 'oslo', { len: 0.95, h: 0.36, w: 0.27, to: '34 Ekeberg hageby' })
  const cars = ([['#e9b23b', maridalsveien, 0.7, 0], ['#3b7ea1', maridalsveien, 0.7, 0.5], ['#f4f1ea', uelands, 0.45, 0.3], ['#5b9a63', hegermanns, 0.4, 0.6]] as const).map(([c, r, v, start], i) => ({ g: kit.car(root, c), r, v, start, back: i % 2 === 1 }))
  const strollers = strolls.map((o, i) => { const g = kit.live(root); folk(g, 0, 0, 0, i * 3 + 1, Math.PI / 2); return { ...o, g, i } })
  every((t) => {
    for (const { i, cars } of trams) cars.forEach((g, k) => ride(g, vogts, (t * 0.95 + i * 5) % (vogts.length + 4) - k * 0.66, 0.17, i === 1))
    ride(bus, maridalsveien, (t * 0.7 + 9) % (maridalsveien.length + 2), 0.1, false)
    for (const { g, r, v, start, back } of cars) ride(g, r, (t * v + start * r.length) % (r.length + 2), 0.13, back, 0.85)
    for (const { g, r, side, from, span, i } of strollers) { const u = (t * (0.2 + 0.05 * (i % 3)) + i * 1.7) % (span * 2), back = u > span; ride(g, r, back ? r.length - from - (span * 2 - u) : from + u, (r.width / 2 + 0.1) * side * (back ? -1 : 1), back); g.position.y += 0.025 * Math.abs(Math.sin(t * 6 + i)) - 0.03; g.rotation.z = 0 }
  })
  return { ...context, trams, cars, bus }
}
