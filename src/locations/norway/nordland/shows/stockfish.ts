import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { clear, coast, holm, isTall, seen, spelt } from '../stage'

export const title = 'One of these is not a fish'

/** Five fish wide and seven high: the letters of a rack. */
const RACK: Record<string, string[]> = {
  N: ['#...#', '##..#', '###.#', '#.#.#', '#.###', '#..##', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'], L: ['#...', '#...', '#...', '#...', '#...', '#...', '####'], A: ['..#..', '.#.#.', '.#.#.', '#...#', '#####', '#...#', '#...#'],
}
const WET = new T.Color('#e9f3f8'), DRY = new T.Color('#ffd070'), COL = 0.275, GAP = 1.6, ROW = 0.385, FOOT = 0.62

/** A cat, sits up or hangs, faces +z. */
function cat(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), c = '#e08a3c', w = '#fff6e6', body = kit.live(g); kit.ball(body, c, 0.12, 0, 0, 0, 0.21, 0.1); kit.ball(body, w, 0.08, 0, 0.0, 0.045, 0.15, 0.07); for (const y of [-0.06, 0.02, 0.1]) kit.ball(body, '#b8641f', 0.123, 0, y, -0.012, 0.014, 0.1)
  const head = kit.live(g, 0, 0.27, 0.03); kit.ball(head, c, 0.115, 0, 0, 0, 0.1, 0.1); kit.ball(head, w, 0.055, 0, -0.035, 0.075, 0.04, 0.04); kit.ball(head, '#d9607a', 0.014, 0, -0.018, 0.115); for (const s of [-1, 1]) { kit.cone(head, c, 0.042, 0.09, s * 0.065, 0.065, 0, 4); kit.ball(head, '#fff2b0', 0.026, s * 0.045, 0.022, 0.082); kit.ball(head, '#1f1a22', 0.012, s * 0.045, 0.022, 0.104, 0.022); kit.rod(head, w, [s * 0.04, -0.03, 0.1], [s * 0.15, -0.02, 0.09], 0.004) }
  const paws = [-1, 1].map((s) => { const a = kit.live(g, s * 0.075, 0.14, 0.03); kit.rod(a, c, [0, 0, 0], [0, 0.24, 0], 0.03); kit.ball(a, w, 0.036, 0, 0.25, 0); return a }), feet = [-1, 1].map((s) => { const a = kit.live(g, s * 0.06, -0.15, 0.02); kit.rod(a, c, [0, 0, 0], [0, -0.12, 0.02], 0.033); kit.ball(a, w, 0.04, 0, -0.13, 0.04); return a })
  const tail = kit.live(g, 0, -0.16, -0.06); kit.tube(tail, c, [[0, 0, 0], [0.09, -0.1, -0.02], [0.05, -0.24, 0], [0.13, -0.32, 0]], 0.025)
  return { g, body, head, paws, feet, tail }
}

export default defineFinale({
  text: 'The cod hangs on the racks from February to May, in wind, sun and rain. Then somebody has to judge it. A sorter looks at every fish, feels it and smells it, and puts it in one of more than 20 classes. It is a job for a good nose.',
  source: 'https://www.stockfish-norway.com/our-services',

  // The cod goes up on the racks, two and two, tied by the tails. Snow and sun go over it and it turns to gold. Then the sorter knocks on every letter to hear if it is dry, and the last one says miaow.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), HANG = 1.0, HUNG = 8.2, SNOW = 8.3, GOLD = 11, KNOCK = 11.5, BEAT = 0.42, HUH = KNOCK + 7 * BEAT, DROP = 15.7, LAND = 16.15, END = 19.4
    clear(stage, [-13, 1.9, 20, 17], 'reef', 'utrost', 'whisky', 'lundehund', 'boat', 'coastroad')
    const rows = spelt(tall).split('\n'), wide = Math.max(...rows.map((w) => [...w].reduce((n, c) => n + RACK[c][0].length + GAP, -GAP))), MID = tall ? 2 : 0.6, Z = 9.6, high = rows.length * 8.4 - 1.4, TOP = FOOT + high * ROW, isle = holm(kit, root, wide * COL + (tall ? 2.2 : 2.6), 4.6, { h: 0.16, top: '#a9b98a', seed: 4 }); isle.position.set(MID, 0, Z + 0.95); const G = 0.16, X = (c: number) => MID + (c - (wide - 1) / 2) * COL, Y = (r: number) => G + TOP - r * ROW
    const spots: { at: T.Vector3; letter: number; col: number }[] = [], lefts: number[] = [], lines: number[] = []; let n = 0
    rows.forEach((word, w) => { let x = (wide - [...word].reduce((k, c) => k + RACK[c][0].length + GAP, -GAP)) / 2; for (let r = 0; r < 7; r++) lines.push(w * 8.4 + r); for (const c of word) { lefts.push(X(x + (RACK[c][0].length - 1) / 2)); RACK[c].forEach((line, r) => [...line].forEach((k, j) => { if (k === '#') for (const s of [-1, 1]) spots.push({ at: V(X(x + j) + s * 0.069, Y(w * 8.4 + r), Z + s * 0.012), letter: n, col: x + j + w * 99 }) })); x += RACK[c][0].length + GAP; n++ } })
    spots.sort((a, b) => a.letter - b.letter || a.col - b.col || b.at.y - a.at.y)

    // ---------- the rack ----------
    const frame = kit.group(root), WOOD = '#74614b', half = (wide * COL) / 2 + 0.3, posts = tall ? 3 : 6
    for (let i = 0; i <= posts; i++) { const x = MID - half + (2 * half * i) / posts; for (const back of [0, 1.7]) kit.rod(frame, WOOD, [x, G - 0.1, Z - 0.09 - back], [x, G + TOP + 0.22, Z - 0.09], 0.03) }
    for (const r of lines) kit.rod(frame, '#7d6a52', [MID - half - 0.12, Y(r), Z - 0.03], [MID + half + 0.12, Y(r), Z - 0.03], 0.017)

    // ---------- fish ----------
    const cods = crowd(root, mould((g) => { kit.cut(g, '#ffffff', [[0, -0.075], [-0.03, -0.085], [-0.056, -0.16], [-0.057, -0.22], [-0.04, -0.285], [0, -0.31], [0.04, -0.285], [0.057, -0.22], [0.056, -0.16], [0.03, -0.085]], 0.045); kit.cut(g, '#e6e4dc', [[-0.05, 0.025], [0, 0], [0.05, 0.025], [0.026, -0.045], [0.022, -0.1], [-0.022, -0.1], [-0.026, -0.045]], 0.025); kit.box(g, '#b9b4a8', 0.008, 0.17, 0.052, 0, -0.27, 0); for (const s of [-1, 1]) kit.ball(g, '#5a5650', 0.009, s * 0.026, -0.28, 0.024) }), spots.length); cods.mesh.castShadow = true
    const TUBS = tall ? [-1.3, 1.3] : [-4.2, 0, 4.2], tubs = TUBS.map((x) => V(MID + x, G, Z + 2.0)); for (const v of tubs) { const b = kit.group(root, v.x, v.y, v.z); kit.box(b, '#2f6f9e', 0.85, 0.3, 0.55); kit.box(b, '#20577f', 0.75, 0.02, 0.45, 0, 0.295, 0); for (let i = 0; i < 9; i++) { const f = kit.ball(b, i % 2 ? '#dfeaf0' : '#b9c9cf', 0.15, (dice(i, 1) - 0.5) * 0.5, 0.31, (dice(i, 2) - 0.5) * 0.28, 0.05, 0.06); f.rotation.y = dice(i, 3) * 3 } }
    const crew = tubs.flatMap((v, i) => [-1, 1].map((s) => { const oil = [['#e9b23b', '#c98f1f'], ['#e2643a', '#3a4660'], ['#5fa08a', '#2f4f48']][(i + (s > 0 ? 1 : 0)) % 3], g = kit.person(root, v.x + s * 0.68, G, v.z - 0.05, { coat: oil[0], trousers: oil[1], hat: ['#c8372d', '#2f7fc0', '#f4efe2'][(i * 2 + (s > 0 ? 1 : 0)) % 3], size: 1.25, turn: Math.PI - s * 0.5 }); return { ...g, s, i } }))
    const throws = spots.map(({ at }, i) => { const go = lerp(HANG, HUNG - 0.75, i / spots.length), tub = tubs.reduce((a, b) => (Math.abs(b.x - at.x) < Math.abs(a.x - at.x) ? b : a)); return { at, go, from: V(tub.x + (i % 4 < 2 ? 0.45 : -0.45), G + 0.62, tub.z - 0.15), i } })

    // ---------- the sorter, with a white coat, a mallet and a nose ----------
    const judge = kit.person(root, 0, G, Z + 0.75, { coat: '#f7f4ec', trousers: '#3a4660', hair: '#c9c4bb', size: 1.7 }), mallet = kit.live(judge.armR, 0.028, -0.15, 0); kit.rod(mallet, '#8a5a38', [0, -0.05, 0], [0, -0.62, 0.02], 0.014); kit.disk(mallet, '#c79a63', 0.045, 0.14, 0, 0, 0).rotation.x = 0; mallet.children[1].position.set(-0.07, -0.64, 0.02); mallet.children[1].rotation.z = -Math.PI / 2; kit.ball(judge.head, '#e8a488', 0.028, 0, 0.052, 0.1, 0.026, 0.05); kit.disk(judge.head, '#f7f4ec', 0.088, 0.05, 0, 0.12, -0.01, 0.092, 14); kit.disk(judge.head, '#33405a', 0.075, 0.01, 0, 0.12, 0.05, 0.075, 14)
    for (const s of [-1, 1]) kit.ring(judge.head, '#33405a', 0.024, 0.005, s * 0.034, 0.072, 0.092)
    // The one that is not a fish hangs in the hole of the last D, by its paws, and hopes for the best.
    const D = lefts[lefts.length - 1], DR = (rows.length - 1) * 8.4 + 1, puss = cat(kit, root), hook = V(D, Y(DR) - 0.005, Z + 0.07), prize = kit.live(puss.g, 0, 0.25, 0.14); prize.rotation.z = Math.PI / 2; kit.ball(prize, '#f0c878', 0.21, 0, 0, 0, 0.07, 0.05); kit.cone(prize, '#e0b060', 0.08, 0.12, -0.27, 0, 0, 4).rotation.z = -Math.PI / 2
    const flakes = crowd(root, new T.SphereGeometry(0.035, 5, 4), 260, new T.MeshBasicMaterial({ color: '#ffffff' })), snowed = kit.live(root); for (const r of lines.filter((r) => r % 8.4 === 0)) for (let i = 0; i < 40; i++) kit.ball(snowed, '#ffffff', 0.09, MID - half + (2 * half * i) / 39, Y(r) + 0.03, Z - 0.03, 0.035, 0.05); const white = kit.area(snowed, '#f4f8fb', coast(wide * COL + (tall ? 2.2 : 2.6), 4.6, 6, 26, 0.07), { h: 0.02, y: G }); white.position.set(MID, G + 0.004, Z + 0.95)

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), tint = new T.Color(), stand = (i: number) => lefts[i] - 0.38, floorZ = tall ? Z + 0.95 : Z + 0.85, SCALE = [57, 60, 62, 64, 67, 69, 72]
    const front = { turn: 0, pitch: tall ? 26 : 25, near: tall ? 0.26 : 0.275, target: [MID, tall ? 3.1 : 1.6, Z] as [number, number, number] }, end = { ...front, near: tall ? 0.27 : 0.285 }
    return {
      seconds: END,
      cues: [
        ...beat(HANG + 0.3, 0.1125, 60, (i) => sound.note([62, 64, 67, 69, 72, 69, 67, 64][Math.floor(i / 2) % 8] - (i % 2 ? 12 : 0), { voice: 'wood', dur: 0.06, vol: 0.09 })), ...beat(0.4, 0.45, 17, (i) => sound.note([38, 45, 43, 45][i % 4], { voice: 'organ', dur: 0.35, vol: 0.05 })),
        ...beat(HANG, 0.6, 12, (i) => { sound.hiss({ from: 700, to: 1500, dur: 0.18, vol: 0.05 }); const v = tubs[i % tubs.length]; sparks.burst([v.x, G + 0.5, v.z], { n: 6, colors: ['#ffffff', '#cfe6ef'], up: 1, speed: 0.6 }) }),
        [SNOW, () => sound.hiss({ from: 260, to: 900, dur: 2.2, vol: 0.2 })], [GOLD - 0.7, () => sound.tune('76:.5 79:.5 83:.5 88:2', { bpm: 260, voice: 'glass', vol: 0.09 })],
        ...SCALE.map((k, i): Cue => [KNOCK + i * BEAT, () => { sound.note(k, { voice: 'wood', dur: 0.35, vol: 0.4 }); sound.note(k + 12, { voice: 'glass', dur: 0.6, vol: 0.06 }); sparks.burst([lefts[i], G + 1, Z + 0.1], { n: 7, colors: ['#e3bd74', '#fff0c8'], up: 0.8, speed: 0.6, size: 0.03 }) }]),
        [HUH, () => { sound.glide(520, 900, { dur: 0.22, type: 'sawtooth', vol: 0.06 }); sound.glide(900, 480, { dur: 0.5, type: 'sawtooth', vol: 0.06, delay: 0.22 }) }], [HUH + 0.95, () => sound.hiss({ from: 1200, to: 2200, dur: 0.18, vol: 0.12 })], [HUH + 1.2, () => sound.hiss({ from: 1200, to: 2400, dur: 0.18, vol: 0.12 })],
        [DROP, () => sound.glide(900, 300, { dur: 0.4, vol: 0.1 })], [LAND, () => { sound.note(50, { voice: 'wood', vol: 0.2 }); perform('boat') }], ...beat(LAND + 0.35, 0.13, 14, (i) => sound.note(i % 2 ? 74 : 79, { voice: 'wood', dur: 0.05, vol: 0.12 })), chord(sound, LAND + 0.6, [48, 55, 60, 64, 67, 72], { dur: 2.6, vol: 0.05 }), [LAND + 0.7, () => sound.complete()],
      ],
      shots: seen(tall, [
        { at: 0, turn: -14, pitch: 13, near: 0.1, target: [tubs[0].x + 0.1, 0.95, tubs[0].z - 0.6] }, { at: 2.4, turn: -14, pitch: 11, near: 0.12, target: [tubs[0].x + 0.3, 1.3, Z + 0.8] }, { at: 5.4, ...front }, { at: GOLD - 0.1, ...front }, { at: KNOCK, turn: 8, pitch: 16, near: 0.165, high: 0.13, target: [lefts[0] + 1, 1.5, Z] },
        { at: KNOCK + 2.2, turn: -4, pitch: 16, near: 0.2, high: 0.16, target: [tall ? MID : lefts[5] - 0.3, 1.5, Z] }, { at: HUH - 0.05, turn: -8, pitch: 6, near: 0.1, high: 0.09, target: [D - 0.1, 1.55, Z + 0.4] }, { at: DROP - 0.1, turn: -8, pitch: 6, near: 0.1, high: 0.09, target: [D - 0.1, 1.5, Z + 0.4] }, { at: LAND + 1.4, ...end }, { at: END, ...end },
      ]),
      light(t) { const s = hold(t, SNOW, SNOW + 0.7, GOLD - 1, GOLD), g = ramp(t, GOLD - 1, GOLD); return { night: 0.12 * s, sky: s > 0.5 ? ['#8fa0b4', '#d9e2e8'] : g > 0.5 ? ['#5f9fdc', '#fff0d0'] : ['#8fb4d4', '#e9eef0'], sun: g > 0.5 ? '#ffe6b0' : '#eef4ff', much: hold(t, 0, 0.6, END - 0.8, END), dim: 1 - 0.25 * s } },
      play(t) {
        const dry = ramp(t, SNOW + 0.8, GOLD), wind = hold(t, SNOW, SNOW + 0.5, GOLD - 0.9, GOLD)
        // Up they go. The tail finds the pole, and the fish swings until it has calmed down.
        for (const { at, go, from, i } of throws) {
          const k = part(t, go, go + 0.7), letter = spots[i].letter, hit = KNOCK + letter * BEAT, swing = 0.5 * boing(t, go + 0.7, 13, 3.2) + 0.28 * wind * Math.sin(t * 9 + at.x * 1.4 + at.y) + (letter < 7 ? 0.42 * boing(t, hit, 24, 4) * Math.exp(-Math.abs(at.y - G - 1.1) * 0.5) : 0)
          p.lerpVectors(from, at, k); p.y += 1.1 * hop(k, 0, 1); p.z += k < 1 ? 0.2 : 0.02 * (i % 2)
          cods.put(i, p, q.setFromEuler(e.set(k < 1 ? 0 : 0.25 * swing, k < 1 ? 0 : 0.5 * Math.sin(i * 2.3) * (0.4 + 0.6 * wind), k < 1 ? (1 - k) * 7 : swing)), t < go ? 0.001 : (1.22 - 0.05 * dry) * Math.min(1, 0.6 + k)); cods.tint(i, tint.copy(WET).lerp(DRY, dry * (0.94 + 0.1 * dice(i, 6))))
        }
        cods.send()
        const home = ramp(t, SNOW - 0.3, SNOW + 0.6)
        for (const c of crew) { const k = (t * 1.6667 + c.i * 0.3 + (c.s > 0 ? 0.5 : 0)) % 1, busy = hold(t, 0, 0.1, HUNG - 0.5, HUNG), up = hold(k, 0.45, 0.62, 0.8, 1); c.armL.rotation.x = c.armR.rotation.x = -(0.7 + 2.0 * up) * busy; c.g.rotation.x = 0.35 * (1 - up) * busy; c.g.position.y = G + 0.07 * hop(k, 0.5, 0.8) * busy; const out = V(c.i < tubs.length / 2 && !(tubs.length === 3 && c.i === 1 && c.s > 0) ? -1 : 1, 0, 0); c.g.visible = home < 1; c.g.position.x = tubs[c.i].x + c.s * 0.68 + out.x * home * 3; c.g.scale.setScalar(1.25 * (1 - ramp(home, 0.75, 1)) || 0.01); if (home > 0) c.g.rotation.y = (out.x * Math.PI) / 2; c.walk(t * 16, home > 0 && home < 1 ? 0.7 : 0); if (home <= 0) c.armL.rotation.x = c.armR.rotation.x = -(0.7 + 2.0 * up) * busy }
        const sn = hold(t, SNOW, SNOW + 0.6, GOLD - 1.3, GOLD - 0.4); for (let i = 0; i < flakes.n; i++) { const f = (dice(i, 1) + t * 0.42) % 1; p.set(MID + (dice(i, 2) - 0.5) * (2 * half + 6) + 1.6 * f * 1.5 + 0.2 * Math.sin(t * 3 + i), (1 - f) * (TOP + 2.4), Z - 1.6 + 5 * dice(i, 3)); flakes.put(i, p, q.identity(), sn > dice(i, 4) ? 1 : 0.001) } flakes.send(); const lies = hold(t, SNOW + 0.7, SNOW + 1.5, GOLD - 0.7, GOLD + 0.1); snowed.visible = lies > 0.02; snowed.position.y = -0.09 * (1 - lies)

        // ---------- knock, knock ----------
        const beats = (t - KNOCK) / BEAT, i = Math.max(0, Math.min(7, Math.floor(beats + 0.5))), last = HUH - 0.02; let x = stand(i); if (t < KNOCK - 0.1) x = lerp(MID - half - 1.4, stand(0), ramp(t, GOLD - 0.9, KNOCK - 0.1)); else if (i) x = lerp(stand(i - 1), stand(i), ramp(beats, i - 0.5, i - 0.12))
        const walking = t < last && t > GOLD - 0.9 ? 1 : 0, sniff = hold(t, HUH + 0.75, HUH + 0.95, DROP - 0.3, DROP - 0.1), shock = ramp(t, HUH + 0.1, HUH + 0.2), away = ramp(t, LAND + 0.5, LAND + 2.4), chase = t > LAND + 0.5
        judge.g.visible = t > GOLD - 0.95; judge.g.position.set(chase ? lerp(stand(7), MID + half + 0.4, away) : x - 0.1 * shock * (1 - sniff) + 0.14 * sniff, G + 0.14 * hop(t, HUH + 0.08, HUH + 0.32), floorZ - 0.12 * sniff + 0.5 * hop(away, 0, 1)); judge.g.rotation.y = chase ? 1.4 : t < KNOCK - 0.15 ? 1.4 : Math.PI - 0.62; judge.walk(t * 17, walking * (Math.abs(beats - Math.round(beats)) > 0.15 || t < KNOCK - 0.1 ? 0.6 : 0) + (chase && away < 1 ? 0.9 : 0))
        const near = t > KNOCK - BEAT / 2 && t < HUH + BEAT / 2 ? 1 - Math.min(1, Math.abs(beats - Math.round(beats)) * 3.4) : 0; judge.armR.rotation.x = chase ? -2.6 + 0.3 * Math.sin(t * 18) : -1.25 - 0.55 * (1 - near) * (t > KNOCK - 0.3 && t < HUH + 0.3 ? 1 : 0) + 0.9 * sniff; judge.armL.rotation.x = chase ? -2.2 + 0.4 * Math.cos(t * 18) : 0; judge.head.rotation.set(-0.42 * sniff - 0.2 * shock * (1 - away) + 0.07 * sniff * Math.sin(t * 26), 0, 0); judge.g.rotation.x = 0; judge.g.updateMatrix()
        // ---------- the cat ----------
        const fall = part(t, DROP, LAND), run = part(t, LAND + 0.3, LAND + 2.7), stare = t > HUH; puss.g.visible = t > GOLD - 0.4 && run < 1; const sway = 0.05 * Math.sin(t * 2.1) + 0.3 * boing(t, HUH - 0.02, 14, 2.5); puss.g.scale.setScalar(1.18)
        if (fall <= 0) { puss.g.rotation.set(0, 0, sway); puss.g.position.set(hook.x + Math.sin(sway) * 0.46, hook.y - 0.46, hook.z) } else if (run <= 0) { puss.g.position.set(hook.x + 0.25 * fall, lerp(hook.y - 0.46, G + 0.33, fall * fall), lerp(hook.z, Z + 0.7, fall)); puss.g.rotation.set(0, 0.5 * fall, 0) } else { const k = run; puss.g.position.set(lerp(hook.x + 0.25, MID + half + (tall ? 0.7 : 1.1), k), G + 0.24 + 0.12 * Math.abs(Math.sin(t * 15)) - 0.5 * ramp(k, 0.88, 1), Z + 0.7 + 0.8 * hop(k, 0, 1) + 0.3 * k); puss.g.rotation.set(0.85, 1.35, 0, 'YXZ') }
        prize.visible = true; prize.position.set(0, fall > 0 ? 0.25 : -0.02, fall > 0 ? 0.17 : 0.13); prize.rotation.set(0, 0, fall > 0 ? 0 : 1.75); puss.paws.forEach((a, j) => { a.rotation.x = fall > 0 ? 1.9 + (run > 0 ? 0.8 * Math.sin(t * 30 + j) : 0) : 0; a.rotation.z = fall > 0 ? 0 : (j ? -1 : 1) * 0.05 }); puss.feet.forEach((a, j) => (a.rotation.x = run > 0 ? 0.9 * Math.sin(t * 30 + j + 1.5) : 0.15 * Math.sin(t * 3 + j))); puss.tail.rotation.z = 0.5 * Math.sin(t * (stare ? 9 : 3)); puss.head.rotation.set(run > 0 ? -0.75 : 0.1 * sniff, stare && fall <= 0 ? -0.45 * hold(t, HUH + 0.5, HUH + 0.7, DROP - 0.4, DROP) + 0.35 * hold(t, HUH, HUH + 0.1, HUH + 0.4, HUH + 0.6) : 0, 0)
      },
    }
  },
})
