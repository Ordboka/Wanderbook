import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { NAME, clear, shelf, toss } from '../stage'

export const title = 'The paddle steamer whips the cream'
const LAKE: [number, number] = [0.9, 18.3], LEVEL = 1.12, SIZE = 0.47

export default defineFinale({
  text: 'What do you order on board the old paddle steamer Skibladner? Salmon, and strawberries. The dining saloon on Lake Mjøsa has kept up that tradition for well over a hundred years. The cream is usually whipped in the kitchen.',
  source: 'https://www.skibladner.no/',

  // Two farmers tip their cream into the lake, and the paddle wheels do what a whisk does. Then come the strawberries, and one of them goes down the funnel.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; clear(stage)
    const POUR = 0.7, GO = 2.4, DONE = 11.6, STUCK = 13.9, BANG = 15.7, DOWN = 17, END = 19.2
    const bay = shelf(root, ['#a9bd82', '#b3c48c', '#9fb57a'], () => LEVEL, { at: LAKE, wide: 16, deep: 6.6, bank: 1.1 }), sea = kit.live(root); { const w = kit.area(sea, kit.water('#1f6699', '#5fb0cc'), bay.edge(0.45), { y: LEVEL, h: 0.03, soft: false }); w.userData.keep = w.userData.ghost = true; w.receiveShadow = true }
    const TOP = LEVEL + 0.03, name = onLand(stage, NAME, () => TOP, { at: [LAKE[0], LAKE[1] - 0.05], wide: 13.2 }), line = pen(name.strokes, 0), put = (x: number, y: number, z: number) => name.put(x, y, z)
    const white = new T.MeshStandardMaterial({ color: '#fff4dc', roughness: 0.55, side: T.DoubleSide }), foam = band(root, name.strokes, line.starts, white, { half: 0.085, z: 0.02, put })
    // The cream itself: one squeeze of a piping bag after the other.
    const swirl = mould((g) => { for (let i = 0; i < 4; i++) { const r = 0.115 - i * 0.03; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + i * 0.5; kit.ball(g, i > 1 ? '#fffaf0' : '#fff1d6', r * 0.62, Math.cos(a) * r * 0.62, 0.03 + i * 0.05, Math.sin(a) * r * 0.62) } } kit.cone(g, '#fffaf0', 0.035, 0.08, 0, 0.19, 0, 8) })
    const blobs = name.strokes.flatMap((s, i) => { const n = Math.max(2, Math.round(s.long / 0.088)); return Array.from({ length: n + 1 }, (_, k) => { const p = s.at(k / n); return { p: name.put(p.x, p.y), at: line.starts[i] + (k / n) * s.long } }) }), cream = crowd(root, swirl, blobs.length, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); cream.mesh.castShadow = true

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
    const smoke = crowd(root, mould((g) => kit.ball(g, '#eef1f2', 0.13)), 9)

    // ---------- strawberries ----------
    const berry = (g: T.Object3D) => { kit.lathe(g, '#d9262e', [[0, 0], [0.09, 0.03], [0.19, 0.16], [0.22, 0.28], [0.15, 0.37], [0, 0.38]], 0, 0, 0, 14); for (let i = 0; i < 22; i++) { const a = i * 2.4, h = 0.06 + 0.27 * dice(i), r = h < 0.16 ? lerp(0.1, 0.19, (h - 0.03) / 0.13) : lerp(0.19, 0.215, (h - 0.16) / 0.12); kit.ball(g, '#ffd98a', 0.012, Math.cos(a) * r, h, Math.sin(a) * r) } for (let i = 0; i < 6; i++) { const l = kit.cone(g, '#4f9a3f', 0.05, 0.17, 0, 0.37, 0, 4); l.rotation.set(0, i * 1.05, 1.75, 'YXZ') } kit.rod(g, '#4f9a3f', [0, 0.36, 0], [0.03, 0.47, 0], 0.016) }
    const letters = [...NAME].map((_, i) => { const on = blobs.filter((b, k) => name.strokes[line.starts.findLastIndex((s) => s <= b.at + 1e-6)].letter === i && k >= 0); const high = Math.min(...on.map((b) => b.p.z)), mid = on.reduce((s, b) => s + b.p.x, 0) / on.length; return on.filter((b) => b.p.z < high + 0.02).reduce((a, b) => (Math.abs(b.p.x - mid) < Math.abs(a.p.x - mid) - 0.01 ? b : a)).p.clone().setY(TOP + 0.13) })
    const berries = crowd(root, mould(berry), 9), last = kit.live(root); berry(last); berries.mesh.castShadow = true
    const kids = [-4.4, 0, 4.2].map((x, i) => { const z = LAKE[1] + 3.2, g = doll(kit, root, ['#e2a93a', '#c8553c', '#4f8a5a'][i], { hair: ['#d9b36a', '#6d4630', '#a5623a'][i], skirt: i === 1 ? '#3f5f9a' : undefined }), a = [-1, 1].map((s) => limb(kit, g, ['#e2a93a', '#c8553c', '#4f8a5a'][i], s)); g.position.set(LAKE[0] + x, bay.y(LAKE[0] + x, z), z); g.rotation.y = Math.PI; g.scale.setScalar(1.25); const b = kit.live(root, LAKE[0] + x + 0.4, 0, z + 0.05); b.position.y = g.position.y; kit.disk(b, '#c79a5c', 0.2, 0.2, 0, 0, 0, 0.27); for (let k = 0; k < 6; k++) kit.ball(b, '#d9262e', 0.09, Math.cos(k * 1.05) * 0.13, 0.22, Math.sin(k * 1.05) * 0.13); return { g, a, b, x: LAKE[0] + x, y: g.position.y, z } })

    // ---------- the two farmers and their churns ----------
    const first = name.strokes[0].at(0), DOCK = V(-6.2, TOP, 17.35), BEGIN = name.put(first.x, first.y), REST = V(7, TOP, 20.2), stop = line.at(line.long, V()), LAST = name.put(stop.x, stop.y)
    const farm = [0, 1].map((i) => { const x = -5.5 + i * 1.15, z = 15.15, y = bay.y(x, z), g = doll(kit, root, i ? '#b34a35' : '#4a6fa0', { hat: i ? '#c9a94e' : undefined, scarf: i ? undefined : '#e9d9b0', skirt: i ? undefined : '#5a4a3a' }), a = [-1, 1].map((s) => limb(kit, g, i ? '#b34a35' : '#4a6fa0', s)); g.position.set(x, y, z); g.scale.setScalar(1.2); const churn = kit.live(root, x, y, z + 0.32); kit.lathe(churn, '#b9c3c9', [[0, 0], [0.17, 0], [0.17, 0.36], [0.1, 0.45], [0.13, 0.54], [0.1, 0.54], [0, 0.5]], 0, 0, 0, 16); kit.ring(churn, '#94a0a8', 0.172, 0.014, 0, 0.1, 0).rotation.x = Math.PI / 2; kit.ring(churn, '#94a0a8', 0.172, 0.014, 0, 0.32, 0).rotation.x = Math.PI / 2; kit.disk(churn, '#fff4dc', 0.1, 0.01, 0, 0.535, 0); const jet = kit.live(root, x, 0, z + 0.32); kit.tube(jet, '#fff4dc', [[0, y + 0.32, 0.55], [0, y + 0.3, 0.8], [0, TOP, 0.95]], 0.075); return { g, a, churn, jet } })
    const puddle = kit.live(root, -4.9, TOP, 16.7); { const p = kit.area(puddle, '#fff4dc', [[-1.4, -0.35], [-0.6, -0.6], [0.4, -0.45], [1.3, -0.5], [1.5, 0.1], [0.7, 0.55], [-0.5, 0.5], [-1.5, 0.4]], { y: 0.002, h: 0.012 }); p.userData.keep = p.userData.ghost = true }

    // ---------- where she goes ----------
    const IN = 1.2, OUT = 1.5, long = line.long + IN + OUT, w = V(), a = V(), b = V(), q = new T.Quaternion(), at = (d: number, out = V()) => { // `d` counts from the start of the name
      if (d < 0) { const k = 1 + d / IN; return out.copy(DOCK).multiplyScalar((1 - k) ** 2).addScaledVector(V(-5.9, TOP, 20.6), 2 * k * (1 - k)).addScaledVector(BEGIN, k * k).setY(TOP) }
      if (d > line.long) { const k = Math.min(1, (d - line.long) / OUT); return out.copy(LAST).multiplyScalar((1 - k) ** 2).addScaledVector(V(5.9, TOP, 20.4), 2 * k * (1 - k)).addScaledVector(REST, k * k).setY(TOP) }
      line.at(d, w); return name.put(w.x, w.y, 0, out)
    }
    const far = (t: number) => -IN + pace(t, GO, DONE + 0.7, 0.07) * long, spot = (t: number) => at(far(t), V()), funnel = V(), end = V(), mid: [number, number, number] = [LAKE[0], 1, 18.4]
    const thrown = (i: number) => DONE - 0.1 + i * 0.17, FLY = 0.75
    const WALTZ = '67:1 72:.5 76:.5 79:1 76:1 74:.5 77:.5 81:1 77:1 79:.5 76:.5 72:1 74:1 71:.5 74:.5 79:1 77:1 76:1 72:.5 76:.5 84:1 79:1 77:.5 81:.5 79:.5 77:.5 76:1 74:1 72:2'
    return {
      seconds: END,
      cues: [
        [POUR, () => { sound.hiss({ from: 700, to: 420, dur: 1.5, vol: 0.13 }); sound.glide(300, 760, { dur: 1.4, vol: 0.05 }) }], [GO - 0.5, () => { sound.note(62, { voice: 'brass', dur: 0.4, vol: 0.12 }); sound.note(69, { voice: 'brass', dur: 0.4, vol: 0.1 }) }],
        [GO, () => sound.tune(WALTZ, { bpm: 172, voice: 'glass', vol: 0.09 })], ...beat(GO, 0.174, 53, (i) => { sound.hiss({ from: 900 + 25 * i, to: 2100 + 25 * i, dur: 0.13, vol: 0.055 }); if (i % 2 === 0) sound.note(i % 6 ? 55 : 48, { voice: 'wood', dur: 0.1, vol: i % 6 ? 0.07 : 0.16 }) }),
        ...letters.map((_, i): Cue => [thrown(i) + FLY, () => { sound.note([72, 74, 76, 77, 79, 81, 83, 84, 88][i], { voice: 'wood', dur: 0.2, vol: 0.16 }); sound.hiss({ from: 700, to: 300, dur: 0.12, vol: 0.07 }) }]),
        [STUCK - 0.75, () => sound.glide(500, 1100, { dur: 0.7, vol: 0.05 })], [STUCK, () => { sound.note(41, { voice: 'wood', dur: 0.3, vol: 0.32 }); sound.note(48, { voice: 'brass', dur: 0.25, vol: 0.1 }) }], [STUCK + 0.4, () => { sound.glide(140, 620, { dur: BANG - STUCK - 0.4, vol: 0.09, type: 'triangle' }); sound.hiss({ from: 300, to: 2600, dur: BANG - STUCK - 0.4, vol: 0.09 }) }],
        [BANG, () => { at(line.long + OUT, funnel); sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.hiss({ from: 2400, to: 300, dur: 0.6, vol: 0.25 }); sound.glide(420, 1500, { dur: 0.55, vol: 0.06 }); sound.glide(1500, 380, { dur: 0.6, vol: 0.06, delay: 0.6 }); sparks.burst(V(REST.x, TOP + 0.7, REST.z), { n: 50, colors: ['#ffffff', '#e4e8ea', '#c9d0d4'], up: 2.4, speed: 0.8, size: 0.09, gravity: 1.2 }) }],
        [DOWN, () => { sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.tune('79:.5 84:.5 88:.5 91:2', { bpm: 230, voice: 'glass', vol: 0.11 }); perform('sisterchurch', 'crisps') }], chord(sound, DOWN + 0.1, [48, 60, 64, 67, 72], { dur: 2, vol: 0.05 }), [DOWN + 1, () => { sound.note(62, { voice: 'brass', dur: 0.6, vol: 0.12 }); sound.note(69, { voice: 'brass', dur: 0.6, vol: 0.1 }) }],
      ],
      shots: [
        { at: 0, turn: 0, pitch: 24, near: 0.1, target: [-5.2, 1.5, 16.4] }, { at: GO - 0.3, turn: 4, pitch: 26, near: 0.11, target: [-5.4, 1.45, 16.9] }, ...follow(spot, GO + 0.6, 5.6, (t) => ({ turn: lerp(8, 6, part(t, 3, 5.6)), pitch: lerp(30, 44, part(t, 3, 5.6)), near: lerp(0.13, 0.24, part(t, 3, 5.6)), off: [0.3 * part(t, 3, 5), 0.1, 0] })),
        { at: 8.4, turn: 8, pitch: 56, near: 0.42, target: mid }, { at: STUCK - 1.5, turn: 8, pitch: 56, near: 0.41, target: mid }, { at: STUCK - 0.1, turn: 6, pitch: 22, near: 0.075, target: [REST.x - 0.1, TOP + 0.5, REST.z] }, { at: BANG - 0.1, turn: 0, pitch: 20, near: 0.062, target: [REST.x - 0.05, TOP + 0.5, REST.z] }, { at: DOWN + 0.6, turn: 4, pitch: 22, near: 0.066, target: [REST.x, TOP + 0.45, REST.z] }, { at: END - 0.3, turn: 8, pitch: 54, near: 0.42, target: mid }, { at: END, turn: 8, pitch: 54, near: 0.42, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#5fa8dc', '#f6efdc'], sun: '#fff3d8', much: 0.7 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        const up = ramp(t, 0, 0.45); bay.rise(up); sea.position.y = -2.6 * (1 - up); const there = t > 0.4
        const d = far(t), run = hold(t, GO - 0.2, GO + 0.3, DONE + 0.3, DONE + 0.8); foam.shown(d - 0.1)
        blobs.forEach((o, i) => { const k = part(d, o.at + 0.12, o.at + 0.55); cream.put(i, o.p, q.setFromAxisAngle(V(0, 1, 0), i * 1.7), 1.36 * (k > 0 ? pop(k) : 0)) }); cream.send()
        // The cream before it is cream.
        const flow = hold(t, POUR + 0.2, POUR + 0.5, GO - 0.5, GO - 0.2); farm.forEach(({ g, a: hands, churn, jet }, i) => { g.visible = churn.visible = there; const tip = hold(t, POUR - 0.2, POUR + 0.4, GO + 0.1, GO + 0.6); churn.rotation.x = 1.75 * tip; churn.position.y = bay.y(churn.position.x, 15.4) + 0.34 * tip; hands.forEach((h) => (h.rotation.x = -1.35 - 0.2 * tip - 1.3 * hold(t, GO + 0.7, GO + 1, 6, 6.5))); g.rotation.x = 0.12 * tip; jet.visible = flow > 0.02; jet.scale.set(flow * (0.85 + 0.15 * Math.sin(t * 30 + i)), 1, 1) })
        const pool = ramp(t, POUR + 0.4, GO) * (1 - ramp(t, GO + 0.3, GO + 1.6)); puddle.visible = pool > 0.01; puddle.scale.set(Math.max(0.01, pool), 1, Math.max(0.01, pool))
        // The ship leans into her bends.
        at(d, a); at(Math.min(line.long + OUT, d + 0.16), b); at(Math.max(-IN, d - 0.16), end); const way = b.sub(end); if (way.lengthSq() < 1e-6) way.copy(V(1, 0, 0.1))
        const swell = ramp(t, STUCK + 0.3, BANG - 0.05) * (t < BANG ? 1 : 0), jolt = boing(t, STUCK, 24, 5) + 1.4 * boing(t, BANG, 22, 4) + boing(t, DOWN, 20, 5)
        ship.visible = there; ship.position.copy(a).add(V(0, 0.02 + 0.012 * Math.sin(t * 5) - 0.03 * jolt, 0)); ship.rotation.set(0, Math.atan2(-way.z, way.x), 0.03 * Math.sin(t * 14) * run + 0.05 * jolt); ship.scale.setScalar(SIZE * pop(part(t, 0.3, 0.7))); hull.scale.set(1 - 0.05 * swell, 1 + 0.08 * swell, 1 + 0.3 * swell); hull.position.x = swell * 0.03 * Math.sin(t * 60); pipe.scale.set(1 + 0.55 * swell, 1 - 0.1 * swell, 1 + 0.55 * swell)
        wheels.forEach((o) => (o.rotation.z = -d * 9 - Math.max(0, t - GO + 0.5) * 3 * (t < DONE + 0.7 ? 1 : 0)))
        ship.updateWorldMatrix(true, true)
        for (let i = 0; i < smoke.n; i++) { const k = (t * 0.75 + i / smoke.n) % 1, born = t - k / 0.75, on = born > 0.6 && (born < STUCK - 0.1 || born > BANG) ? 1 : 0; at(far(Math.max(0, born)), funnel); smoke.put(i, w.set(funnel.x + 0.1 + 0.5 * k * k, funnel.y + 0.62 + 1.1 * k, funnel.z), q.identity(), on * (0.35 + 1.1 * k) * (1 - ramp(k, 0.6, 1))) } smoke.send()
        // Everybody on board wants some.
        guests.forEach(({ d: g, a: arm }, i) => { g.rotation.y = -ship.rotation.y + 0.3 * Math.sin(t * 1.5 + i); arm.rotation.x = -2.6 + 0.4 * Math.sin(t * 6 + i * 2) - 0.2 * swell; g.position.y = (i === 3 ? 0.3 : 0.59) + 0.12 * Math.abs(Math.sin(t * 9 + i)) * (hold(t, DOWN, DOWN + 0.2, END, END + 1) + hold(t, DONE, DONE + 0.2, STUCK - 0.3, STUCK)) })
        const under = part(t, DOWN - 0.06, DOWN + 0.05), look = hold(t, STUCK - 0.3, STUCK, BANG, BANG + 0.2); captain.rotation.y = -ship.rotation.y - 0.9 * look; captain.scale.set(0.95, 0.95 * (1 - 0.8 * under), 0.95); arms.forEach((h, i) => (h.rotation.x = -0.3 - 2.3 * (look + hold(t, BANG, BANG + 0.2, DOWN, DOWN + 0.1)) + 0.2 * Math.sin(t * 20 + i) * look))
        // The berries: nine that land where they should, and one that does not.
        letters.forEach((p, i) => { const kid = kids[i % 3], k = part(t, thrown(i), thrown(i) + FLY); toss(V(kid.x - 0.05, kid.y + 0.7, kid.z), p, k, 1.6, w); if (k >= 1) w.y -= 0.02 + 0.05 * boing(t, thrown(i) + FLY, 26, 7); berries.put(i, w, q.setFromEuler(new T.Euler(k < 1 ? -k * 6.28 : 0.15, i, k < 1 ? 0 : 0.2 * (dice(i) - 0.5))), k > 0 ? 1.08 * Math.min(1, 0.5 + k * 3) : 0) }); berries.send()
        pipe.localToWorld(funnel.set(0, 0.72, 0)); hull.localToWorld(end.set(0.52, 0.34, 0)); const f = part(t, STUCK - 0.8, STUCK), g = part(t, BANG, DOWN), kid = kids[2]
        last.visible = f > 0; if (t < STUCK) toss(V(kid.x, kid.y + 0.7, kid.z), funnel, f, 1.7, last.position); else if (t < BANG) last.position.copy(funnel).add(V(0, 0.03 * swell * Math.sin(t * 70), 0)); else toss(funnel, end, g, 2.1, last.position); last.position.y -= g > 0 || t < STUCK ? 0 : 0.02
        last.rotation.set(f < 1 ? f * 12.56 : 0, 0, g < 1 ? g * 12.56 : 0); last.scale.set(1, 1 - 0.25 * Math.max(0, boing(t, DOWN, 24, 6)), 1).multiplyScalar(t < DOWN ? 1 : 1.05)
        cap.position.set(0.52, lerp(0.34 + 0.49, 0.34 + 1.02, under) + 0.12 * Math.max(0, boing(t, DOWN, 12, 4)) + 0.7 * hop(t, DOWN - 0.1, DOWN + 0.35), 0); cap.rotation.y = captain.rotation.y; cap.rotation.z = 0.16 * under
        kids.forEach(({ g: k, a: hands, b: basket, y }, i) => { k.visible = basket.visible = there; const mine = [0, 1, 2].map((n) => thrown(i + n * 3)).concat(i === 2 ? [STUCK - 0.8] : []), throwing = Math.max(...mine.map((m) => hold(t, m - 0.12, m, m + 0.05, m + 0.18))), joy = hold(t, DOWN + 0.1, DOWN + 0.3, END - 0.2, END); hands[0].rotation.x = -0.6 - 2 * joy; hands[1].rotation.x = -2.9 * Math.max(throwing, joy) - 0.5 + 0.3 * joy * Math.sin(t * 13 + i); k.position.y = y + 0.1 * joy * Math.abs(Math.sin(t * 9 + i)) })
      },
    }
  },
})
