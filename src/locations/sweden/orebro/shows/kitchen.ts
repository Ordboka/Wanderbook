import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould, steer } from '@/engine/stagecraft'
import { ground } from '../ground'
import { castle, puff } from '../models'
import { BARS, bedOf, blocks, floor, folk, from, makeRoom, nameOn, quiet, trail } from '../stage'

export const title = 'You take what you have'

export default defineFinale({
  text: 'Every Swede can quote Cajsa Warg, who was born in Örebro in 1703 and wrote the cookbook of her century: “You take what you have.” She never wrote it. What her book does say is “you take, if you can get it”, and that is not quite as helpful.',
  source: 'https://sv.wikipedia.org/wiki/Cajsa_Warg',

  // A hungry guest at the castle, and an empty basket. Cajsa Warg calls, and the county sends what it has: berries from the woods, carrots from the plain, fish up the river from Hjälmaren, buns from Nora and sausages from Kumla. There is no last letter, only one pea. She throws it into the moat. And what do you eat soup from? You take what you have.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), s = land.spot('orebro')
    const CALL = 1.5, GO = 2.2, EACH = 1.15, FULL = 9.3, PEA = 10.6, PLOP = 11.5, ROUND = 13.0, SCOOP = 14.7, SIP = 15.6, HAT = 16.9, END = 19
    quiet(stage, -6, 3.5, 0.5, 4.1); for (const d of stage.doors) if (d.path.endsWith('/orebro')) away(root, d.group)
    // The castle as big as the letters. The small one that leads to the town steps aside.
    { const g = kit.live(root, s.x, s.y, s.z), up = 0.07; kit.disk(g, kit.water('#3f7f9c', '#9fd2dc'), 1.27, 0.02, 0, 0, 0, 1.27, 40); kit.disk(g, '#8d8474', 1.04, up - 0.01, 0, 0, 0.02, 1.0, 36); kit.disk(g, '#7cc04e', 0.99, up, 0, 0, 0.02, 0.97, 36); castle(kit, g, 1.14).position.set(0, up - 0.01, -0.33); kit.box(g, '#d8c9a4', 0.17, 0.012, 0.56, 0, up - 0.008, 0.5); kit.box(g, '#d8c9a4', 0.98, 0.012, 0.15, 0.5, up - 0.009, 0.62); kit.box(g, '#a89f90', 0.4, 0.045, 0.19, 1.1, up - 0.045, 0.62).rotation.z = -0.06; for (const [x, z] of [[-0.75, 0.42], [-0.86, 0.1], [0.84, 0.22], [0.8, -0.3], [-0.84, -0.32]]) { kit.disk(g, '#6b5444', 0.018, 0.14, x, up, z, 0.014, 6); kit.ball(g, '#b4d65a', 0.1, x, up + 0.2, z, 0.12) } }

    // ---------- the last O is there already: the river runs around the castle ----------
    const R = 1.155, SX = 1.42, name = nameOn(stage, { at: [s.x - R - 0.5 - 2.085 * SX, s.z + 0.02], wide: 4.17 * SX, deep: (2 * R - 0.24) / SX, word: 'ÖREBR', own: BARS })
    const G = s.y + 0.07, on = (a: number, r: number, y = 0) => V(s.x + Math.sin(a) * r, s.y + y, s.z + Math.cos(a) * r)
    const SPLASH = -0.42, N = 60, soups = [-1, 1].map((side) => { const pos: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) for (const r of [1.035, 1.265]) { const q = on(SPLASH + (side * i * Math.PI) / N, r, 0.0245); pos.push(q.x, q.y, q.z) } for (let i = 0; i < N; i++) { const q = i * 2; ix.push(...(side > 0 ? [q, q + 1, q + 2, q + 1, q + 3, q + 2] : [q, q + 2, q + 1, q + 1, q + 2, q + 3])) } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix), up = new Float32Array(pos.length); for (let i = 1; i < up.length; i += 3) up[i] = 1; g.setAttribute('normal', new T.BufferAttribute(up, 3)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#c3d63a', roughness: 0.55, side: T.DoubleSide, emissive: '#6f8a10', emissiveIntensity: 0.25 })); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); return m })
    const peas = crowd(root, new T.SphereGeometry(1, 9, 7), 90, new T.MeshStandardMaterial({ color: '#7fb02a', roughness: 0.6 })), steam = Array.from({ length: 14 }, () => puff(kit, root, 0.42, 0.5))

    // ---------- what there is, and the way it comes ----------
    const fish = (g: T.Object3D) => { kit.ball(g, '#5f9cc6', 0.12, 0, 0.042, 0, 0.042, 0.05); kit.ball(g, '#eef6fa', 0.108, 0, 0.034, 0.014, 0.036, 0.05); kit.ball(g, '#1d2430', 0.011, 0.085, 0.066, 0.03); for (const k of [-1, 1]) kit.box(g, '#5f9cc6', 0.06, 0.012, 0.028, -0.13, 0.036, k * 0.022).rotation.y = k * 0.6 }
    const river = land.way('svartan').pts.map((p): [number, number] => [p.x, p.z]).reverse(), upTo = river.findIndex(([x]) => x < -1.4), cut = river.slice(0, upTo).filter((_, i) => i % 6 === 0)
    const FOOD: { gap: number; size: number; road: [number, number][]; make(g: T.Object3D): void }[] = [
      { gap: 0.15, size: 1, road: [[-5.0, -6.2], [-5.1, -4], [-4.75, -2.2], [-4.75, -0.3]], make: (g) => { for (const [x, z, y] of [[-0.05, 0.03, 0], [0.05, 0.035, 0], [0, -0.05, 0], [0, 0.01, 0.07]]) kit.ball(g, y ? '#f0453a' : '#d3202a', 0.058, x, 0.05 + y, z); kit.ball(g, '#4f9a3c', 0.04, 0.03, 0.15, 0, 0.01, 0.022) } },
      { gap: 0.2, size: 1.2, road: [[-2.6, 8.3], [-3.0, 6.8], [-3.6, 4.4]], make: (g) => { const c = kit.cone(g, '#ff8420', 0.07, 0.24, 0, 0.062, 0, 10); c.rotation.z = -Math.PI / 2; c.position.x = -0.1; for (const k of [-1, 0, 1]) kit.ball(g, '#6fc04a', 0.05, -0.13, 0.075, k * 0.03, 0.022, 0.018).rotation.y = k * 0.6 } },
      { gap: 0.215, size: 1.25, road: [[9, 3.7], [7, 3.5], ...cut], make: (g) => { const f = kit.group(g); f.scale.set(1, 1.1, 1.5); fish(f) } },
      { gap: 0.165, size: 1.12, road: [[0.2, -3.9], [-1.9, -3.7], [-2.1, -1.8], [-1.6, 0]], make: (g) => { kit.ball(g, '#e09a3e', 0.1, 0, 0.058, 0, 0.066); kit.ball(g, '#b5681f', 0.052, 0, 0.104, 0, 0.022); for (const [x, z] of [[0.02, 0.01], [-0.02, 0.015], [0, -0.02]]) kit.ball(g, '#fff4dc', 0.014, x, 0.124, z) } },
      { gap: 0.19, size: 1.12, road: [[1.2, 7.1], [0.5, 6.3], [-0.1, 4.4]], make: (g) => { kit.ball(g, '#c4452c', 0.11, 0, 0.07, 0, 0.066, 0.07); kit.ball(g, '#ee8a6a', 0.066, 0, 0.112, 0.012, 0.028, 0.024); for (const k of [-1, 1]) kit.ball(g, '#7f2a1e', 0.02, k * 0.11, 0.066, 0) } },
    ]
    const TOP = name.put(0, 0.6).z, beds = FOOD.map(({ gap, size, road, make }, l) => {
      const at = name.row(gap, name.strokes.filter((q) => q.letter === l)), mid = at.reduce((m, d) => m.add(d.p), V()).divideScalar(at.length), last = road[road.length - 1], way = trail(...road, [lerp(last[0], mid.x, 0.5), lerp(last[1], mid.z, 0.5)]), c = crowd(root, mould((g) => make(g)), at.length), go = GO + l * EACH; c.mesh.castShadow = true
      return { c, way, size, l, at: at.map((d, i) => ({ ...d, go: go + (i / at.length) * 0.95, side: 0.2 * (dice(i, l) - 0.5) })) }
    })
    const all = beds.flatMap((b) => b.way.points), room = makeRoom(stage, 'kitchen', { bed: bedOf(name.near, 0.19, 0.36), soil: '#3b6a33', gone: (x, z) => (blocks(name.near, x, z, 0.36) ? GO - 0.6 + 0.9 * Math.max(0, x + 5.6) : all.some(([a, b]) => Math.hypot(a - x, b - z) < 0.13) ? 0.4 : -1) })

    // ---------- the cook, the guest and the pea ----------
    const cook = folk(kit, root, '#7a3f5a', { skirt: '#5a2f46', hair: '#8a6a4a' }, 0.78); kit.box(cook, '#fbf6ea', 0.13, 0.17, 0.02, 0, 0.12, 0.108); kit.ball(cook, '#fbf6ea', 0.1, 0, 0.485, -0.03, 0.075); kit.ring(cook, '#fbf6ea', 0.093, 0.02, 0, 0.465, -0.018).rotation.x = Math.PI / 2 - 0.25
    const guest = folk(kit, root, '#3f5fa0', { trousers: '#f0ead8', hair: '#f4f2ec' }, 0.78); for (const k of [-1, 1]) for (const y of [0.4, 0.44]) kit.ball(guest, '#f4f2ec', 0.032, k * 0.093, y, 0); kit.box(guest, '#ffffff', 0.09, 0.11, 0.02, 0, 0.26, 0.082).rotation.x = -0.3; const drip = kit.live(guest); for (const [x, y, z, h] of [[-0.05, 0.47, 0.08, 0.05], [0.03, 0.44, 0.092, 0.08], [0.085, 0.45, 0.03, 0.07], [-0.09, 0.43, 0.02, 0.09], [0, 0.51, 0.05, 0.03]]) kit.ball(drip, '#a8c42a', 0.024, x, y, z, h)
    const hat = kit.live(root); kit.disk(hat, '#26262e', 0.15, 0.014, 0, 0, 0, 0.15, 18); kit.lathe(hat, '#26262e', [[0.09, 0], [0.085, 0.1], [0, 0.105]], 0, 0, 0, 16); kit.disk(hat, '#e2b04a', 0.092, 0.018, 0, 0.012, 0, 0.091, 16); const fill = kit.live(hat); kit.disk(fill, '#a8c42a', 0.083, 0.01, 0, -0.008, 0, 0.083, 16); hat.scale.setScalar(0.8)
    const basket = kit.live(root); kit.lathe(basket, '#b98a4c', [[0, 0], [0.1, 0], [0.135, 0.1], [0.125, 0.1], [0.09, 0.012], [0, 0.012]], 0, 0, 0, 16); const arch = kit.ring(basket, '#8f6432', 0.125, 0.01, 0, 0.1, 0); arch.scale.y = 1.1
    const pea = kit.live(root); kit.ball(pea, '#8fd13a', 0.052)
    const COOK = V(s.x - 0.3, G, s.z + 0.62), GUEST = V(s.x + 0.2, G, s.z + 0.8), DROP = on(SPLASH, R, 0.03)
    const p = V(), q = new T.Quaternion(), a = V(), w = V(), tip = new T.Quaternion(), X = V(1, 0, 0)
    const TUNE = [62, 66, 69, 74, 73, 69, 66, 69, 67, 71, 74, 71, 69, 66, 64, 61], NOTE = [74, 50, 0, 62, 45]
    return {
      seconds: END,
      cues: [
        ...[0.25, 0.55].map((c): Cue => [c, () => sound.glide(90, 62, { dur: 0.28, type: 'sawtooth', vol: 0.07 })]), [CALL, () => sound.tune('69:.5 74:1', { bpm: 200, voice: 'brass', vol: 0.09 })],
        ...beat(GO, EACH / 8, 44, (i) => { sound.note(TUNE[i % 16], { voice: 'glass', dur: 0.14, vol: 0.075 }); if (i % 4 === 0) sound.note([38, 45, 43, 45][(i / 4) % 4], { voice: 'organ', dur: 0.4, vol: 0.06 }) }), ...beds.flatMap((b) => b.at.filter((_, i) => i % 3 === 0).map((d): Cue => [d.go + 1.5, () => (NOTE[b.l] ? sound.note(NOTE[b.l], { voice: 'wood', dur: 0.05, vol: 0.09 }) : sound.hiss({ from: 900, to: 500, dur: 0.06, vol: 0.09 }))])), chord(sound, FULL - 0.2, [38, 50, 57, 62, 66], { dur: 0.9 }),
        ...[0, 0.18, 0.36].map((c): Cue => [FULL + 0.45 + c, () => sound.hiss({ from: 700, to: 500, dur: 0.1, vol: 0.1 })]), [FULL + 1.0, () => sound.note(88, { voice: 'glass', dur: 0.3, vol: 0.12 })], [PEA + 0.1, () => sound.glide(420, 900, { dur: 0.35, vol: 0.05 })], [PLOP, () => { sound.glide(300, 900, { dur: 0.1, vol: 0.16 }); sparks.burst(DROP, { n: 14, colors: ['#bfe4ef', '#c3d63a'], up: 1, speed: 0.4, size: 0.04 }) }],
        ...beat(PLOP + 0.15, 0.13, 12, (i) => sound.note([50, 54, 57, 62, 66, 69, 74, 78, 81, 86, 90, 93][i], { voice: 'glass', dur: 0.5, vol: 0.06 })), [ROUND, () => { for (const k of [38, 50, 57, 62, 66, 69]) sound.note(k, { voice: 'organ', dur: 1.2, vol: 0.05 }) }], ...beat(ROUND, 0.21, 24, (i) => sound.glide(160 + 90 * dice(i, 1), 330 + 120 * dice(i, 2), { dur: 0.07, vol: 0.035 })),
        [SCOOP, () => sound.hiss({ from: 900, to: 400, dur: 0.3, vol: 0.12 })], ...beat(SIP, 0.2, 4, (i) => sound.glide(240 + i * 40, 420 + i * 60, { dur: 0.12, type: 'triangle', vol: 0.07 })), [SIP + 0.85, () => sound.tune('74:.5 78:1', { bpm: 220, voice: 'glass', vol: 0.08 })], [HAT, () => { sound.hiss({ from: 700, to: 200, dur: 0.35, vol: 0.18 }); sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.2 }) }], [HAT + 0.55, () => sound.tune('69:.5 74:.5 78:.5 81:2', { bpm: 230, voice: 'glass', vol: 0.09 })], chord(sound, HAT + 1.0, [38, 50, 57, 62, 66], { dur: 1 }),
      ],
      shots: [
        { at: 0, turn: from(-24), pitch: 22, near: 0.078, target: [s.x - 0.05, 0.62, s.z + 0.6] }, { at: CALL + 0.4, turn: from(-24), pitch: 24, near: 0.085, target: [s.x - 0.1, 0.62, s.z + 0.55] }, { at: GO + 2, turn: from(-10), pitch: 46, near: 0.3, target: [-1.7, 0.3, 1.7] },
        { at: 6, turn: from(-6), pitch: 52, near: 0.31, target: [-1.2, 0.3, 2.3] }, { at: FULL - 0.1, turn: from(-6), pitch: 52, near: 0.29, target: [-1.2, 0.3, 2.3] }, { at: PEA - 0.2, turn: from(-20), pitch: 28, near: 0.1, target: [s.x - 0.1, 0.5, s.z + 0.65] }, { at: PLOP + 0.1, turn: from(-16), pitch: 34, near: 0.11, target: [s.x - 0.1, 0.4, s.z + 0.7] },
        { at: ROUND + 0.2, turn: from(-6), pitch: 53, near: 0.29, target: [-1.2, 0.3, 2.4] }, { at: ROUND + 0.7, turn: from(-6), pitch: 53, near: 0.29, target: [-1.2, 0.3, 2.4] }, { at: SCOOP + 0.3, turn: from(-14), pitch: 27, near: 0.09, target: [s.x + 0.05, 0.5, s.z + 0.75] }, { at: HAT + 0.5, turn: from(-12), pitch: 26, near: 0.085, target: [s.x + 0.08, 0.52, s.z + 0.75] }, { at: END - 0.4, turn: from(-6), pitch: 52, near: 0.29, target: [-1.2, 0.3, 2.4] }, { at: END, turn: from(-6), pitch: 52, near: 0.29, target: [-1.2, 0.3, 2.4] },
      ],
      light: (t) => ({ night: 0, sky: ['#5f97cf', '#ffe6bd'], sun: '#ffdca6', much: 0.65 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        room.clock.value = t; room.front.value = lerp(-7, 2, part(t, GO - 0.5, GO + 4.5))
        // Everything hops the whole way, along the forest, the fields and the river.
        for (const b of beds) { for (const d of b.at) { const k = part(t, d.go, d.go + 1.75), c = Math.min(1, k / 0.75), f = part(k, 0.75, 1); b.way.at(c, p); b.way.way(c, w); p.x += d.side * w.z; p.z -= d.side * w.x; p.lerp(d.p, f); const beatAt = d.go * 3 + k * 7, up = k > 0 && k < 1 ? Math.abs(Math.sin(beatAt * Math.PI)) : 0; p.y = lerp(p.y, floor(p.x, p.z), 1 - f) + 0.01 + (b.l === 2 ? 0.34 : 0.24) * up; steer(q, a.set(lerp(w.x, Math.cos(d.turn), f), 0, lerp(w.z, -Math.sin(d.turn), f)).lengthSq() < 0.01 ? X : a); if (up) q.multiply(tip.setFromAxisAngle(a.set(0, 0, 1), 0.7 * Math.cos(beatAt * Math.PI))); b.c.put(d.i, p, q, k > 0 ? b.size * (b.l === 0 && d.p.z < TOP ? 1.45 : 1) * Math.min(1, k * 12) * (1 + 0.12 * (1 - k)) : 0) } b.c.send() }
        // One pea, and it goes round both ways.
        const far = part(t, PLOP + 0.05, ROUND); soups.forEach((m) => { m.visible = far > 0; m.geometry.setDrawRange(0, Math.round(far * N) * 6) })
        for (let i = 0; i < peas.n; i++) { const side = i % 2 ? 1 : -1, k = (Math.floor(i / 2) + 0.5) / 45, r = 1.065 + 0.17 * dice(i, 1), born = part(far, k, k + 0.04); peas.put(i, on(SPLASH + side * k * Math.PI, r, 0.026 + 0.01 * Math.sin(t * 5 + i * 2)), q.identity(), 0.027 * pop(born) * (born > 0 ? 1 : 0)) } peas.send()
        steam.forEach((o, i) => { const k = (t * 0.45 + i * 0.37) % 1, g = (i / 14) * TAU; o.position.copy(on(g, R, 0.1 + 0.55 * k)); const e = Math.abs(Math.atan2(Math.sin(g - SPLASH), Math.cos(g - SPLASH))) / Math.PI; o.visible = far > e; o.scale.setScalar(Math.max(0.01, Math.min(1, k * 5) * (0.5 + 0.7 * k) * Math.min(1, 3 * (1 - k)))) })

        const call = hold(t, CALL - 0.2, CALL, GO + 1.2, GO + 1.6), look = hold(t, FULL + 0.3, FULL + 0.55, PEA - 0.35, PEA - 0.2), swing = hold(t, PEA - 0.2, PEA, PEA + 0.15, PEA + 0.5), glad = hold(t, SIP + 0.7, SIP + 0.9, END, END + 1), shake = hold(t, FULL + 0.4, FULL + 0.5, FULL + 0.9, FULL + 1), oops = ramp(t, HAT + 0.1, HAT + 0.3)
        cook.position.copy(COOK); cook.position.y += 0.05 * Math.abs(Math.sin(t * 9)) * hold(t, CALL, CALL + 0.1, CALL + 0.7, CALL + 0.8) + 0.025 * Math.abs(Math.sin(t * 8)) * glad; cook.rotation.set(0.25 * look, lerp(lerp(0.9, -0.3, ramp(t, CALL - 0.5, CALL - 0.2)), 0.85, ramp(t, SCOOP - 0.3, SCOOP)), 0)
        cook.arms[0].rotation.set(-0.3 - 2.3 * call - 0.6 * look, 0, -0.35 * call); cook.arms[1].rotation.set(-0.8 - 1.9 * call - 1.2 * swing + 1.9 * ramp(t, PEA - 0.05, PEA + 0.12) * swing - 1.4 * hold(t, HAT + 0.2, HAT + 0.4, END, END + 1), 0, 0.35 * call)
        basket.position.set(COOK.x - 0.2, G + 0.0 + 0.2 * look, COOK.z + 0.12 + 0.06 * look); basket.rotation.set(0.5 * look, 0, 0.35 * Math.sin(t * 22) * shake)
        const fly = part(t, PEA, PLOP), hand = V(COOK.x + 0.02, G + 0.36, COOK.z + 0.14); pea.visible = t > FULL + 0.85 && t < PLOP; pea.position.lerpVectors(hand, DROP, fly); pea.position.y += 0.75 * hop(fly, 0, 1); if (t < PEA) pea.position.set(hand.x, lerp(G + 0.2, hand.y, ramp(t, FULL + 0.85, FULL + 1.1)), hand.z)
        // He has no bowl. But he is wearing one.
        const rub = hold(t, 0.1, 0.3, CALL - 0.1, CALL + 0.2), off = ramp(t, SCOOP - 0.55, SCOOP - 0.25), dip = hold(t, SCOOP - 0.25, SCOOP, SCOOP + 0.2, SCOOP + 0.5), drink = hold(t, SIP - 0.25, SIP, SIP + 0.8, SIP + 1), back = ramp(t, HAT - 0.35, HAT)
        guest.position.copy(GUEST); guest.position.z += 0.1 * ramp(t, SCOOP - 0.9, SCOOP - 0.4); guest.rotation.set(0.95 * dip - 0.22 * drink, lerp(lerp(-0.9, 0.05, ramp(t, CALL + 0.2, CALL + 0.6)), -0.35, ramp(t, SIP - 0.3, SIP)), 0.05 * Math.sin(t * 14) * rub, 'YXZ'); guest.arms.forEach((o, i) => { const k = i ? 1 : -1; o.rotation.set(-0.9 * rub - 2.9 * hold(t, SCOOP - 0.7, SCOOP - 0.5, SCOOP - 0.4, SCOOP - 0.2) - 1.35 * hold(t, SCOOP - 0.4, SCOOP - 0.2, HAT - 0.4, HAT - 0.2) - 0.55 * drink - 2.9 * hold(t, HAT - 0.35, HAT - 0.1, HAT + 0.1, HAT + 0.35), 0, -k * 0.25 * hold(t, SCOOP - 0.7, SCOOP - 0.5, HAT, HAT + 0.3) + k * 0.8 * oops) })
        guest.updateMatrixWorld(true); const head = a.set(0, 0.5, -0.01).applyMatrix4(guest.matrix), held = w.set(0, 0.235 + 0.12 * drink, 0.23).applyMatrix4(guest.matrix), carried = off * (1 - back); hat.position.lerpVectors(head, held, carried); hat.position.y += 0.12 * (hop(off, 0, 1) + hop(back, 0, 1)); hat.rotation.set(guest.rotation.x * (1 - carried) + Math.PI * carried - 0.7 * drink, guest.rotation.y, 0, 'YXZ'); fill.visible = t > SCOOP && t < HAT - 0.1; drip.visible = t > HAT; drip.scale.set(1, 0.6 + 0.4 * ramp(t, HAT, HAT + 0.6), 1)
      },
    }
  },
})
