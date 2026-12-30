import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { within } from '@/engine/border'
import { coat } from '@/engine/landscape'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { ground } from '../ground'
import { NAME, clear, shot, timing, toss, written, type Look } from '../stage'

export const title = 'The paddle steamer whips the cream'
const WIDE: Look = { target: [-3.2, 0, 9.6], side: 0, pitch: 50, near: 0.66 }

export default defineFinale({
  text: 'What do you order on board the old paddle steamer Skibladner? Salmon, and strawberries. The dining saloon on Lake Mjøsa has kept up that tradition for well over a hundred years. The cream is usually whipped in the kitchen.',
  source: 'https://www.skibladner.no/',

  // Two farmers tip their cream into Mjøsa, and the paddle wheels do what a whisk does. A lake with a narrow end is a piping bag, so a cook puts a nozzle on it and squirts the name over the hills in the south. Then come the strawberries, and one of them goes down the funnel.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = land.floor; clear(stage, true)
    const POUR = 0.7, WHIP = 1.9, GO = 4.3, DONE = 11.4, STUCK = 13.7, BANG = 15.3, DOWN = 16.6, END = 19.4
    const lake = land.lakes[0], LEVEL = lake.y + 0.02, POOL = V(4.75, LEVEL, 7.78), name = written(stage, floor, WIDE, { at: [-4.4, 16.9], wide: 18.4, tall: 1.12 }), { far } = timing(name.line.long, GO, DONE)
    // Without a shadow and some juice around them, white letters on pale hills are hard to read.
    const u = { page: name.page, far: { value: 0 }, juice: { value: 0 } }
    coat(stage, u, `${name.glsl}float on=step(k.g,far),wet=smoothstep(-.1,.1,juice*${(name.wide + 1).toFixed(2)}-.2-(l.x+${(name.wide / 2).toFixed(2)})),edge=.17+.05*ns(at.xz*3.);c.rgb=mix(vec3(.36,.4,.3),vec3(.85,.2,.27),wet);c.a=on*(1.-smoothstep(edge-.045,edge,k.r))*mix(.4,.92,wet);`, (x, z) => z > 11 && Math.hypot(x + 4, z - 17) < 14)

    // ---------- cream: one squeeze of a piping bag after the other ----------
    const swirl = mould((g) => { for (let i = 0; i < 4; i++) { const r = 0.115 - i * 0.03; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + i * 0.5; kit.ball(g, i > 1 ? '#fffaf0' : '#fff1d6', r * 0.62, Math.cos(a) * r * 0.62, 0.03 + i * 0.05, Math.sin(a) * r * 0.62) } } kit.cone(g, '#fffaf0', 0.035, 0.08, 0, 0.19, 0, 8) })
    const whipped = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), blobs = dots(name.strokes, 0.088).map((d) => ({ p: name.put(d.x, d.y), at: 0 })); { let i = 0; name.strokes.forEach((s, j) => { const n = Math.max(1, Math.round(s.long / 0.088)); for (let k = 0; k < n; k++) blobs[i++].at = name.line.starts[j] + ((k + 0.5) / n) * s.long }) }
    const cream = crowd(root, swirl, blobs.length, whipped); cream.mesh.castShadow = true
    /** The lake turns white from where the ship is, and swells. */
    const S = 0.17, bath = Array.from({ length: 1500 }, (_, i) => V((i % 50) * S - 0.5 + 0.06 * dice(i), LEVEL, Math.floor(i / 50) * S * 2 + 2.6)).flatMap((p) => [p, p.clone().add(V(S / 2, 0, S))]).filter((p) => within(lake.ring as P2[], p.x, p.z)), tub = crowd(root, swirl, bath.length, whipped)
    const jet = crowd(root, mould((g) => kit.ball(g, '#fff6e2', 0.1)), 110, whipped); jet.mesh.castShadow = true

    // ---------- the steamer ----------
    const ship = kit.live(root), hull = kit.live(ship)
    const deck: [number, number][] = [[-1.6, 0], [-1.45, -0.24], [-0.8, -0.32], [0.6, -0.32], [1.35, -0.14], [1.75, 0], [1.35, 0.14], [0.6, 0.32], [-0.8, 0.32], [-1.45, 0.24]]
    kit.area(hull, '#f7f7f2', deck, { y: 0.06, h: 0.24 }); kit.area(hull, '#b23a2c', deck, { y: -0.1, h: 0.17 }); kit.box(hull, '#c99a62', 2.4, 0.03, 0.5, -0.1, 0.28, 0); kit.box(hull, '#fbfaf4', 1.7, 0.26, 0.42, -0.35, 0.3, 0); kit.box(hull, '#c99a62', 1.85, 0.035, 0.56, -0.35, 0.56, 0)
    for (let i = 0; i < 7; i++) kit.box(hull, kit.window, 0.13, 0.11, 0.44, -1.05 + i * 0.235, 0.39, 0)
    const pipe = kit.live(hull, 0.12, 0.56, 0); kit.disk(pipe, '#efe3c2', 0.1, 0.58, 0, 0, 0); kit.disk(pipe, '#22242e', 0.105, 0.16, 0, 0.58, 0)
    for (const x of [-1.1, 1.15]) kit.rod(hull, '#c99a62', [x, 0.28, 0], [x, 1.2, 0], 0.018); kit.flag(hull, -1.5, 0.25, 0, { h: 0.55 })
    for (const s of [-1, 1]) { kit.disk(hull, '#f2c94c', 0.42, 0.05, 0.05, 0.14, s * 0.35 - 0.025, 0.42, 20).rotation.x = Math.PI / 2 }
    const wheels = [-1, 1].map((s) => { const w = kit.live(hull, 0.05, 0.14, s * 0.46); for (let i = 0; i < 4; i++) { const h = kit.live(w); h.rotation.z = (i * Math.PI) / 4; kit.box(h, '#b23a2c', 0.64, 0.05, 0.05, 0, -0.025, 0) } kit.ring(w, '#d5dde2', 0.27, 0.02); kit.ball(w, '#fbfaf4', 0.06); return w })
    const guests = [-1.05, -0.72, -0.4, 0.95].map((x, i) => { const d = doll(kit, hull, ['#c8553c', '#3f78b5', '#e2a93a', '#7a5a9a'][i], { hat: i % 2 ? '#f4f1ea' : undefined, skirt: i === 2 ? '#8a4a6a' : undefined }), a = limb(kit, d, ['#c8553c', '#3f78b5', '#e2a93a', '#7a5a9a'][i], 1); d.position.set(x, i === 3 ? 0.3 : 0.59, 0.08); d.scale.setScalar(0.72); kit.rod(a, '#dfe5ea', [0.02, -0.17, 0], [0.02, -0.42, 0.04], 0.012); kit.ball(a, '#dfe5ea', 0.045, 0.02, -0.45, 0.045, 0.06, 0.02); return { d, a } })
    const captain = doll(kit, hull, '#22315e', { trousers: '#22315e' }), arms = [-1, 1].map((s) => limb(kit, captain, '#22315e', s)), cap = kit.live(hull); captain.position.set(0.52, 0.34, 0); captain.scale.setScalar(0.95); kit.box(hull, '#fbfaf4', 0.3, 0.06, 0.4, 0.52, 0.29, 0); kit.disk(cap, '#ffffff', 0.1, 0.06, 0, 0, 0, 0.125); kit.disk(cap, '#22315e', 0.098, 0.03, 0, -0.015, 0); kit.box(cap, '#22315e', 0.12, 0.012, 0.07, 0, -0.01, 0.11)
    const smoke = crowd(root, mould((g) => kit.ball(g, '#eef1f2', 0.13)), 9), SIZE = 0.42

    // ---------- the cook, at the narrow end ----------
    const TIP = V(6.3, 0, 12.55), nozzle = kit.live(root, TIP.x, 0.3, TIP.z), spout = kit.live(nozzle); kit.lathe(spout, '#c3cdd4', [[0.34, 0], [0.36, 0.05], [0.3, 0.12], [0.12, 0.8], [0.09, 0.8]], 0, 0, 0, 10); kit.ring(spout, '#94a0a8', 0.335, 0.03, 0, 0.06, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) kit.cone(spout, '#dfe6ea', 0.035, 0.14, Math.cos(i * 0.785) * 0.1, 0.76, Math.sin(i * 0.785) * 0.1, 4)
    const cook = doll(kit, root, '#ffffff', { trousers: '#3a4660' }), fists = [-1, 1].map((s) => limb(kit, cook, '#ffffff', s, 0.2)); kit.disk(cook, '#ffffff', 0.08, 0.1, 0, 0.5, -0.01); kit.ball(cook, '#ffffff', 0.12, 0, 0.62, -0.01, 0.07); kit.box(cook, '#e05a6a', 0.12, 0.04, 0.03, 0, 0.34, 0.075); cook.scale.setScalar(1.05)

    // ---------- strawberries ----------
    const berry = (g: T.Object3D) => { kit.lathe(g, '#d9262e', [[0, 0], [0.09, 0.03], [0.19, 0.16], [0.22, 0.28], [0.15, 0.37], [0, 0.38]], 0, 0, 0, 14); for (let i = 0; i < 22; i++) { const a = i * 2.4, h = 0.06 + 0.27 * dice(i), r = h < 0.16 ? lerp(0.1, 0.19, (h - 0.03) / 0.13) : lerp(0.19, 0.215, (h - 0.16) / 0.12); kit.ball(g, '#ffd98a', 0.012, Math.cos(a) * r, h, Math.sin(a) * r) } for (let i = 0; i < 6; i++) { const l = kit.cone(g, '#4f9a3f', 0.05, 0.17, 0, 0.37, 0, 4); l.rotation.set(0, i * 1.05, 1.75, 'YXZ') } kit.rod(g, '#4f9a3f', [0, 0.36, 0], [0.03, 0.47, 0], 0.016) }
    const letters = [...NAME].map((_, i) => { const on = blobs.filter((b) => name.strokes[name.line.starts.findLastIndex((s) => s <= b.at)].letter === i).map((b) => b.p), high = Math.min(...on.map((p) => p.z)), mid = on.reduce((s, p) => s + p.x, 0) / on.length; return on.filter((p) => p.z < high + 0.25).reduce((a, b) => (Math.abs(b.x - mid) < Math.abs(a.x - mid) ? b : a)).clone().add(V(0, 0.16, 0)) })
    const berries = crowd(root, mould(berry), 9), last = kit.live(root); berry(last); berries.mesh.castShadow = true
    // Children on three farms around the lake.
    const kids = ([[2.35, 7.75], [3.55, 6.55], [6.25, 8.15]] as P2[]).map(([x, z], i) => { const y = floor(x, z), g = doll(kit, root, ['#e2a93a', '#c8553c', '#4f8a5a'][i], { hair: ['#d9b36a', '#6d4630', '#a5623a'][i], skirt: i === 1 ? '#3f5f9a' : undefined }), a = [-1, 1].map((s) => limb(kit, g, ['#e2a93a', '#c8553c', '#4f8a5a'][i], s)), b = kit.live(root, x + 0.36, y, z + 0.05); g.position.set(x, y, z); g.rotation.y = i === 0 ? 0.6 : -0.5; g.scale.setScalar(0.95); kit.disk(b, '#c79a5c', 0.16, 0.16, 0, 0, 0, 0.21); for (let k = 0; k < 6; k++) kit.ball(b, '#d9262e', 0.075, Math.cos(k * 1.05) * 0.1, 0.18, Math.sin(k * 1.05) * 0.1); return { g, a, x, y, z } })

    // ---------- the two farmers and their churns ----------
    const farm = [0, 1].map((i) => { const x = 3.75 + i * 0.62, z = 6.86 + i * 0.03, y = floor(x, z), g = doll(kit, root, i ? '#b34a35' : '#4a6fa0', { hat: i ? '#c9a94e' : undefined, scarf: i ? undefined : '#e9d9b0', skirt: i ? undefined : '#5a4a3a' }), a = [-1, 1].map((s) => limb(kit, g, i ? '#b34a35' : '#4a6fa0', s)); g.position.set(x, y, z); g.scale.setScalar(0.95); const churn = kit.live(root, x, y, z + 0.26); churn.scale.setScalar(0.8); kit.lathe(churn, '#b9c3c9', [[0, 0], [0.17, 0], [0.17, 0.36], [0.1, 0.45], [0.13, 0.54], [0.1, 0.54], [0, 0.5]], 0, 0, 0, 16); kit.disk(churn, '#fff4dc', 0.1, 0.01, 0, 0.535, 0); const flow = kit.live(root, x, 0, z + 0.26); kit.tube(flow, '#fff4dc', [[0, y + 0.25, 0.42], [0, y + 0.22, 0.6], [0, LEVEL, 0.7]], 0.06); return { g, a, churn, flow, y } })

    const p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), funnel = V(), end = V(), UP = V(0, 1, 0), mouth = V()
    /** Where the pen is, on the ground. */
    const spot = (t: number, out = V()) => { name.line.at(far(t), w); return name.put(w.x, w.y, 0, out) }
    // She comes from Lillehammer, and then goes round and round, as a whisk does.
    const way = new T.CatmullRomCurve3(([[2.5, 5.5], [2.62, 6.3], [2.95, 7.05], [3.6, 7.45], [4.3, 7.66], [4.75, 7.78]] as P2[]).map(([x, z]) => V(x, LEVEL, z))), spin = (t: number) => 9.5 * (Math.max(0, t - WHIP) - 0.35 * (1 - Math.exp(-Math.max(0, t - WHIP) / 0.35))) ; const turned = (t: number) => spin(Math.min(t, DONE)) + (t > DONE ? 2.2 * (1 - Math.exp(-(t - DONE) / 0.23)) : 0), REST = Math.ceil((turned(20) - 0.35) / TAU) * TAU + 0.35 - turned(20)
    const thrown = (i: number) => DONE - 0.1 + i * 0.15, FLY = 0.95, AIR = 0.85
    const WALTZ = '67:1 72:.5 76:.5 79:1 76:1 74:.5 77:.5 81:1 77:1 79:.5 76:.5 72:1 74:1 71:.5 74:.5 79:1 77:1 76:1 72:.5 76:.5 84:1 79:1 77:.5 81:.5 79:.5 77:.5 76:1 74:1 72:2'
    const near: [number, number, number] = [POOL.x, 0.42, POOL.z - 0.15]
    return {
      seconds: END,
      cues: [
        [POUR, () => { sound.hiss({ from: 700, to: 420, dur: 1.2, vol: 0.13 }); sound.glide(300, 760, { dur: 1.2, vol: 0.05 }) }], [0.2, () => { sound.note(62, { voice: 'brass', dur: 0.4, vol: 0.12 }); sound.note(69, { voice: 'brass', dur: 0.4, vol: 0.1 }) }],
        ...beat(WHIP, 0.174, 54, (i) => { sound.hiss({ from: 900 + 25 * i, to: 2100 + 25 * i, dur: 0.13, vol: 0.05 }); if (i % 2 === 0) sound.note(i % 6 ? 55 : 48, { voice: 'wood', dur: 0.1, vol: i % 6 ? 0.07 : 0.16 }) }), [WHIP, () => sound.tune(WALTZ, { bpm: 172, voice: 'glass', vol: 0.09 })], [GO - 0.35, () => sound.glide(120, 700, { dur: 0.4, vol: 0.1, type: 'triangle' })], [GO, () => sound.hiss({ from: 1800, to: 3200, dur: DONE - GO, vol: 0.07 })],
        ...letters.map((_, i): Cue => [thrown(i) + FLY, () => { sound.note([72, 74, 76, 77, 79, 81, 83, 84, 88][i], { voice: 'wood', dur: 0.2, vol: 0.16 }); sound.hiss({ from: 700, to: 300, dur: 0.12, vol: 0.07 }) }]),
        [STUCK - 0.75, () => sound.glide(500, 1100, { dur: 0.7, vol: 0.05 })], [STUCK, () => { sound.note(41, { voice: 'wood', dur: 0.3, vol: 0.32 }); sound.note(48, { voice: 'brass', dur: 0.25, vol: 0.1 }) }], [STUCK + 0.4, () => { sound.glide(140, 620, { dur: BANG - STUCK - 0.4, vol: 0.09, type: 'triangle' }); sound.hiss({ from: 300, to: 2600, dur: BANG - STUCK - 0.4, vol: 0.09 }) }],
        [BANG, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.hiss({ from: 2400, to: 300, dur: 0.6, vol: 0.25 }); sound.glide(420, 1500, { dur: 0.55, vol: 0.06 }); sound.glide(1500, 380, { dur: 0.6, vol: 0.06, delay: 0.6 }); sparks.burst(V(POOL.x, LEVEL + 0.45, POOL.z), { n: 40, colors: ['#ffffff', '#e4e8ea', '#c9d0d4'], up: 1.6, speed: 0.6, size: 0.06, gravity: 1.2 }) }],
        [DOWN, () => { sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.tune('79:.5 84:.5 88:.5 91:2', { bpm: 230, voice: 'glass', vol: 0.11 }); perform('sisterchurch', 'crisps') }], chord(sound, DOWN + 0.1, [48, 60, 64, 67, 72], { dur: 2, vol: 0.05 }), [DOWN + 1, () => { sound.note(62, { voice: 'brass', dur: 0.6, vol: 0.12 }); sound.note(69, { voice: 'brass', dur: 0.6, vol: 0.1 }) }],
      ],
      shots: [
        { at: 0, turn: 4, pitch: 30, near: 0.085, target: [4, 0.5, 7.2] }, { at: POUR + 0.9, turn: 6, pitch: 32, near: 0.09, target: [4.15, 0.45, 7.3] }, { at: GO - 1.1, turn: 6, pitch: 40, near: 0.15, target: [4.9, 0.4, 8.2] }, { at: GO - 0.2, turn: 4, pitch: 36, near: 0.16, target: [5.7, 0.5, 11] }, { at: GO + 0.5, turn: 4, pitch: 36, near: 0.17, target: [5.4, 0.7, 11.4] }, shot(GO + 2.2, WIDE), shot(STUCK - 1.2, WIDE),
        { at: STUCK - 0.1, turn: 14, pitch: 40, near: 0.082, target: near }, { at: BANG - 0.1, turn: 12, pitch: 38, near: 0.07, target: near }, { at: BANG + 0.5, turn: 12, pitch: 36, near: 0.08, target: [POOL.x, 0.62, POOL.z] }, { at: DOWN + 0.65, turn: 14, pitch: 38, near: 0.07, target: near }, shot(END - 1.1, WIDE), shot(END, WIDE),
      ],
      light: (t) => ({ night: 0, sky: ['#5fa8dc', '#f6efdc'], sun: '#fff3d8', much: 0.7 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        const d = far(t), full = ramp(t, WHIP, GO), run = hold(t, WHIP - 0.2, WHIP + 0.3, DONE, DONE + 0.8), there = ramp(t, 0, 0.3), leave = 1 - ramp(t, END - 0.12, END)
        u.far.value = d; u.juice.value = part(t, thrown(0) + FLY, thrown(8) + FLY + 0.4)
        blobs.forEach((o, i) => { const k = part(d, o.at + 0.02, o.at + 0.3); cream.put(i, o.p, q.setFromAxisAngle(UP, i * 1.7), 2.05 * leave * (k > 0 ? pop(k) : 0)) }); cream.send()
        // First a splash of cream, and then more and more of it.
        bath.forEach((o, i) => { const r = Math.hypot(o.x - POOL.x, o.z - POOL.z), k = part(t, WHIP - 0.3 + r * 0.42 + 0.2 * dice(i, 3), WHIP + 0.25 + r * 0.42 + 0.2 * dice(i, 3)); tub.put(i, p.copy(o).add(V(0, -0.04 + 0.05 * full * (0.6 + 0.4 * Math.sin(t * 9 - r * 7)) * run, 0)), q.setFromAxisAngle(UP, i), leave * pop(k) * (0.75 + 0.45 * ramp(Math.hypot(o.x - POOL.x, (o.z - POOL.z) * 1.6), 0.5, 1.1))) }); tub.send()

        // The jet: every drop flies to where the pen will be when it comes down.
        const aim = spot(Math.min(DONE, Math.max(GO, t + AIR)), end).clone(), dx = aim.x - TIP.x, dz = aim.z - TIP.z, turn = Math.atan2(dx, dz), lean = 0.62; nozzle.visible = t > GO - 1.6; nozzle.scale.setScalar(Math.max(0.01, pop(part(t, GO - 1.6, GO - 1.2)) * leave) * (1 + 0.06 * Math.sin(t * 40) * hold(t, GO - 0.4, GO - 0.3, DONE - AIR, DONE - AIR + 0.2))); nozzle.rotation.set(0, turn, 0); spout.rotation.x = lean
        mouth.set(TIP.x + Math.sin(turn) * 0.8 * Math.sin(lean), 0.3 + 0.8 * Math.cos(lean), TIP.z + Math.cos(turn) * 0.8 * Math.sin(lean))
        for (let i = 0; i < jet.n; i++) { const k = (t / AIR + i / jet.n) % 1, s = t + (1 - k) * AIR; if (s < GO || s > DONE) { jet.put(i, p, q, 0); continue } spot(s, end); toss(mouth, end, k, 3.2, p); jet.put(i, p, q.identity(), 0.75 + 0.6 * k) } jet.send()
        cook.position.set(TIP.x + 0.62 * Math.sin(turn + 2.5), 0, TIP.z + 0.62 * Math.cos(turn + 2.5)); cook.position.y = floor(cook.position.x, cook.position.z) + 0.1 * hop(t, DOWN + 0.2, DOWN + 0.5); cook.rotation.y = turn - 0.5; cook.rotation.x = -0.16 * hold(t, GO - 0.4, GO, DONE - AIR, DONE); fists.forEach((o, i) => (o.rotation.x = -1.35 + 0.08 * Math.sin(t * 40 + i) * hold(t, GO - 0.3, GO, DONE - AIR, DONE) - 1.3 * hold(t, DONE, DONE + 0.3, STUCK, STUCK + 0.3))); cook.visible = there > 0

        // The cream before it is cream.
        const flows = hold(t, POUR + 0.1, POUR + 0.3, WHIP - 0.2, WHIP + 0.1); farm.forEach(({ g, a: hands, churn, flow, y }, i) => { const tip = hold(t, POUR - 0.25, POUR + 0.2, WHIP + 0.1, WHIP + 0.5), wow = hold(t, WHIP + 0.7, WHIP + 1, DONE, DONE + 0.5); churn.rotation.x = 1.75 * tip; churn.position.y = y + 0.27 * tip; hands.forEach((h) => (h.rotation.x = -1.35 - 0.2 * tip - 1.3 * wow)); g.rotation.x = 0.12 * tip; g.position.y = y + 0.06 * wow * Math.abs(Math.sin(t * 8 + i)); flow.visible = flows > 0.02; flow.scale.set(flows * (0.85 + 0.15 * Math.sin(t * 30 + i)), 1, 1) })
        // The ship.
        const swell = ramp(t, STUCK + 0.3, BANG - 0.05) * (t < BANG ? 1 : 0), jolt = boing(t, STUCK, 24, 5) + 1.4 * boing(t, BANG, 22, 4) + boing(t, DOWN, 20, 5), go = ramp(t, -0.6, WHIP + 0.15), k = Math.min(1, go); way.getPointAt(k, p); way.getTangentAt(k, w); const whirl = turned(t) + REST * ramp(t, WHIP, DONE + 1), orbit = 0.2 * run
        ship.position.set(p.x + orbit * Math.cos(whirl * 0.5), LEVEL + 0.03 + 0.09 * full + 0.012 * Math.sin(t * 5) - 0.02 * jolt, p.z + orbit * 0.5 * Math.sin(whirl * 0.5)); ship.rotation.set(0, Math.atan2(-w.z, w.x) * (1 - ramp(t, WHIP - 0.2, WHIP + 0.6)) + whirl, 0.05 * Math.sin(t * 14) * run + 0.05 * jolt); ship.scale.setScalar(SIZE * there * Math.max(0.01, leave)); hull.scale.set(1 - 0.05 * swell, 1 + 0.08 * swell, 1 + 0.3 * swell); hull.position.x = swell * 0.03 * Math.sin(t * 60); pipe.scale.set(1 + 0.55 * swell, 1 - 0.1 * swell, 1 + 0.55 * swell)
        wheels.forEach((o) => (o.rotation.z = -Math.min(t, DONE + 0.5) * 16)); ship.updateWorldMatrix(true, true); pipe.localToWorld(funnel.set(0, 0.72, 0)).clone(); const top = funnel.clone()
        for (let i = 0; i < smoke.n; i++) { const m = (t * 0.75 + i / smoke.n) % 1, born = t - m / 0.75, on = born > 0.2 && (born < STUCK - 0.1 || born > BANG) ? 1 : 0; smoke.put(i, p.set(top.x + 0.05 + 0.3 * m * m, top.y + 0.7 * m, top.z), q.identity(), on * (0.2 + 0.6 * m) * (1 - ramp(m, 0.6, 1))) } smoke.send()
        // Everybody on board wants some.
        guests.forEach(({ d: g, a: arm }, i) => { g.rotation.y = -ship.rotation.y + 0.3 * Math.sin(t * 1.5 + i); arm.rotation.x = -2.6 + 0.4 * Math.sin(t * 6 + i * 2) - 0.2 * swell; g.position.y = (i === 3 ? 0.3 : 0.59) + 0.12 * Math.abs(Math.sin(t * 9 + i)) * (hold(t, DOWN, DOWN + 0.2, END, END + 1) + hold(t, DONE, DONE + 0.2, STUCK - 0.3, STUCK)) })
        const under = part(t, DOWN - 0.06, DOWN + 0.05), look = hold(t, STUCK - 0.3, STUCK, BANG, BANG + 0.2); captain.rotation.y = -ship.rotation.y - 0.9 * look; captain.scale.set(0.95, 0.95 * (1 - 0.8 * under), 0.95); arms.forEach((h, i) => (h.rotation.x = -0.3 - 2.3 * (look + hold(t, BANG, BANG + 0.2, DOWN, DOWN + 0.1)) + 0.2 * Math.sin(t * 20 + i) * look))
        // The berries: nine that land where they should, and one that does not.
        letters.forEach((to, i) => { const kid = kids[i % 3], f = part(t, thrown(i), thrown(i) + FLY); toss(V(kid.x, kid.y + 0.5, kid.z), to, f, 3, w); if (f >= 1) w.y -= 0.02 + 0.05 * boing(t, thrown(i) + FLY, 26, 7); berries.put(i, w, q.setFromEuler(e.set(f < 1 ? -f * 6.28 : 0.15, i, f < 1 ? 0 : 0.2 * (dice(i) - 0.5))), f > 0 ? leave * lerp(0.45, 1.75, f) : 0) }); berries.send()
        hull.localToWorld(end.set(0.52, 0.34, 0)); const f = part(t, STUCK - 0.8, STUCK), g = part(t, BANG, DOWN), kid = kids[1]
        last.visible = f > 0; if (t < STUCK) toss(V(kid.x, kid.y + 0.5, kid.z), top, f, 0.8, last.position); else if (t < BANG) last.position.copy(top).add(V(0, 0.02 * swell * Math.sin(t * 70), 0)); else toss(top, end, g, 0.75, last.position)
        last.rotation.set(f < 1 ? f * 12.56 : 0, 0, g < 1 ? g * 12.56 : 0); last.scale.set(1, 1 - 0.25 * Math.max(0, boing(t, DOWN, 24, 6)), 1).multiplyScalar(0.5 * Math.max(0.01, leave))
        cap.position.set(0.52, lerp(0.34 + 0.49, 0.34 + 1.12, under) + 0.12 * Math.max(0, boing(t, DOWN, 12, 4)) + 0.7 * hop(t, DOWN - 0.1, DOWN + 0.35), 0); cap.rotation.y = captain.rotation.y; cap.rotation.z = 0.16 * under
        kids.forEach(({ g: c, a: hands, y }, i) => { const mine = [0, 1, 2].map((n) => thrown(i + n * 3)).concat(i === 1 ? [STUCK - 0.8] : []), throwing = Math.max(...mine.map((m) => hold(t, m - 0.12, m, m + 0.05, m + 0.18))), joy = hold(t, DOWN + 0.1, DOWN + 0.3, END - 0.2, END); hands[0].rotation.x = -0.6 - 2 * joy; hands[1].rotation.x = -2.9 * Math.max(throwing, joy) - 0.5 + 0.3 * joy * Math.sin(t * 13 + i); c.position.y = y + 0.1 * joy * Math.abs(Math.sin(t * 9 + i)) })
      },
    }
  },
})
