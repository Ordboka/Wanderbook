import * as T from 'three'
import { dice, hold, hop, part, pop, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away as hide, beat, chord, crowd, mould, onLand, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { figure } from '../models'
import { NAME, along, bonfires, county, quiet, reachOf, stray } from '../stage'

export const title = 'Somebody lives in the last bonfire'
const MID: [number, number] = [-7.65, 10.45], WIDE = 8.5

export default defineFinale({
  text: 'The last of April has been called the most dangerous day of the year for a hedgehog. It likes to spend a cold spring night in a heap of twigs, and when it is frightened it does not run, it rolls up. So the heap for the bonfire should be built as late as possible.',
  source: 'https://www.svt.se/nyheter/inrikes/sa-raddar-du-livet-pa-igelkottarna-under-valborg',

  // The first fire is lit by the sea at Öregrund, and from there it goes from hill to hill over the whole county, as far as the plain in the south-west. Seven scouts write the name there, and a choir sings to the spring. In the last heap somebody is asleep. Everybody waits, also the choir, until the whole family has moved out. Then it burns, and they have the best seats.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.1, land.floor(x, z)), stand = (p: T.Vector3) => p.setY(floor(p.x, p.z))
    const FIRST = 1.25, LIGHT = 3.4, STOP = 9.2, NOSE = 10, WALK = 10.8, OUT = 13.3, BURN = 13.8, END = 19
    const sheet = onLand(stage, NAME, floor, { at: MID, wide: WIDE }), S = sheet.size, near = reachOf(sheet.strokes, sheet.put), parts = [...NAME].map((_, l) => { const strokes = sheet.strokes.filter((s) => s.letter === l); return { strokes, line: pen(strokes, 0.02) } })
    // They all run equally fast, so a short letter is done first. The bar of the last A is one heap, and it is taken.
    const bar = parts[6].strokes[1], HOME = sheet.put(bar.at(0.5).x, bar.at(0.5).y), far = (l: number) => (l === 6 ? parts[6].line.starts[1] : parts[l].line.long), LONG = Math.max(...parts.map((_, l) => far(l))), SPEED = LONG / (STOP - LIGHT), late = (l: number) => (l === 6 ? LONG - far(6) : 0.08 * l * (LONG - far(l))), run = (l: number, t: number) => Math.min(far(l), Math.max(0, (t - LIGHT) * SPEED - late(l))), when = (l: number, d: number) => LIGHT + (d + late(l)) / SPEED + 0.12
    quiet(stage, (x, z) => near(x, z) < 0.45)
    hide(root, stage.target('spanner')) // the workshop in Enköping stands where the name burns
    const SEA = land.spot('oregrund'), burn: number[] = [], now = { value: 0 }, fires = bonfires(stage, (i) => clock > burn[i]); let clock = 0
    const start = fires.reduce((a, b) => (Math.hypot(b.x - SEA.x, b.z - SEA.z) < Math.hypot(a.x - SEA.x, a.z - SEA.z) ? b : a)), away = fires.map((f) => Math.hypot(f.x - start.x, f.z - start.z)), most = Math.max(...away); away.forEach((d, i) => burn.push(FIRST + (d ? 0.9 + 3.3 * (d / most) : 0)))

    // ---------- heaps of twigs along the strokes, and their light on the field ----------
    const heaps = parts.flatMap(({ strokes, line }, l) => along(l === 6 ? strokes.slice(0, 1) : strokes, line.starts, 0.148).map((d) => ({ p: sheet.put(d.x, d.y), lit: when(l, d.at), size: 0.86 }))), last = [-0.62, 0, 0.62].map((k, i) => ({ p: sheet.put(bar.at(0.5 + k * 0.5).x, bar.at(0.5).y), lit: BURN + 0.1 * Math.abs(i - 1), size: i === 1 ? 1.25 : 0.9 })), all = [...heaps, ...last]
    const order = parts.map(() => 0), page = ink(sheet.strokes, sheet.strokes.map((s) => (s === bar ? 90 : late(s.letter) + parts[s.letter].line.starts[order[s.letter]++])), sheet.wide, 1)
    const u = county(stage, 'fires', { page: { value: page.map }, now, end: { value: 0 } }, {
      ground: `vec2 q=${page.uv(`(w.x-(${MID[0].toFixed(3)}))/${S.toFixed(4)}`, `(${MID[1].toFixed(3)}-w.z)/${S.toFixed(4)}`)};if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 k=texture2D(page,q).rg;float n=(1.-smoothstep(.02,.23,k.r))*(k.g>50.?end:step(k.g,now));c=mix(c,vec3(1.9,.62,.12),n*.75);}`,
    }, (x, z) => (Math.min(near(x, z), near(x, z - 0.25), near(x, z - 0.45) + 0.08) < 0.34 || (Math.abs(x - HOME.x) < 0.95 && z > HOME.z - 0.4 && z < HOME.z + 2.7) || (Math.abs(x - start.x + 0.1) < 0.75 && z > start.z + 0.35 && z < start.z + 1.7) || (Math.abs(x - MID[0]) < 2.3 && Math.abs(z - MID[1] + 1.45) < 0.4) ? (x > 0 ? 0 : 0.5 + 0.8 * dice(x, z)) : -1))
    const wood = crowd(root, mould((g) => { for (let i = 0; i < 8; i++) { const a = i * 0.785; kit.rod(g, ['#6b4a35', '#54392a', '#7d5a40', '#8a7a55'][i % 4], [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], [-Math.cos(a) * 0.03, 0.17 + 0.05 * dice(i), -Math.sin(a) * 0.03], 0.018) } }), all.length), hot = new T.MeshBasicMaterial({ vertexColors: true })
    const flames = crowd(root, mould((g) => { for (let i = 0; i < 4; i++) kit.cone(g, '#ff7a1e', 0.066, 0.26 + 0.07 * dice(i), Math.cos(i * 1.57) * 0.07, 0, Math.sin(i * 1.57) * 0.07, 5); kit.cone(g, '#ff8d28', 0.09, 0.42, 0, 0, 0, 6) }), all.length, hot), cores = crowd(root, mould((g) => { for (let i = 0; i < 3; i++) kit.cone(g, '#ffe27a', 0.05, 0.24, Math.cos(i * 2.1 + 0.4) * 0.05, 0.02, Math.sin(i * 2.1 + 0.4) * 0.05, 5) }), all.length, hot), embers = crowd(root, mould((g) => kit.box(g, '#ffb347', 0.028, 0.028, 0.028)), 170, hot)
    const glows = all.filter((_, i) => i % 4 === 1 || i >= heaps.length).map((h) => ({ h, s: kit.halo(kit.live(root), '#ff8a35', 1, h.p.x, h.p.y + 0.16, h.p.z, { always: true, strength: 0.36 }) }))

    // ---------- a scout by the sea, seven on the plain, and a choir ----------
    const SHIRT = '#4f7fb8', scouts = [...parts, 0].map((_, l) => { const g = doll(kit, root, SHIRT, { hair: ['#6d4630', '#e2c069', '#2a2428', '#b06a3a'][l % 4], trousers: '#33415e', skirt: l % 2 ? undefined : '#33415e' }), left = limb(kit, g, SHIRT, -1), arm = limb(kit, g, SHIRT, 1); kit.disk(g, '#f2c230', 0.085, 0.03, 0, 0.335, 0, 0.06, 10); kit.rod(arm, '#8a6a4c', [0.02, -0.17, -0.08], [0.02, -0.19, 0.16], 0.014); const f = kit.live(arm, 0.02, -0.19, 0.17); f.rotation.x = Math.PI / 2; kit.cone(f, kit.lit('#ff8a2a'), 0.045, 0.15, 0, -0.02, 0, 7); kit.cone(f, kit.lit('#ffe27a'), 0.025, 0.09, 0, -0.01, 0.02, 6); kit.halo(f, '#ff9a3c', 0.9, 0, 0.05, 0, { always: true, strength: 0.6 }); g.scale.setScalar(0.5); return { g, arm, left, f } })
    const singers = Array.from({ length: 17 }, (_, i) => { const row = i < 8 ? 0 : 1, g = kit.live(root); figure(kit, g, 0, 0, 0, i, { white: true, coat: ['#23262d', '#2f3748'][i % 2], size: 0.55 }); const mouth = kit.live(g); kit.ball(mouth, '#7a2f2a', 0.016, 0, 0.22, 0.048, 0.016, 0.01); stand(g.position.set(MID[0] + (i - (row ? 12 : 3.5)) * 0.25, 0, MID[1] - 1.36 - row * 0.24)); g.position.y += row * 0.05; return { g, mouth, y: g.position.y } })

    // ---------- the family ----------
    const pig = (k: number) => { const g = kit.live(root), n = 46; kit.ball(g, '#6b5238', 0.1, 0, 0.085, 0, 0.075, 0.13); kit.ball(g, '#d9b98c', 0.055, 0, 0.065, 0.105, 0.05, 0.07); kit.ball(g, '#1f1a1c', 0.016, 0, 0.07, 0.18); for (const s of [-1, 1]) { kit.ball(g, '#1f1a1c', 0.009, s * 0.032, 0.092, 0.145); kit.ball(g, '#b8946a', 0.018, s * 0.045, 0.115, 0.095) } for (let i = 0; i < n; i++) { const y = 0.05 + 0.95 * (i / n), r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, d = V(Math.cos(a) * r, y, Math.sin(a) * r); if (d.z > 0.72) continue; kit.rod(g, i % 3 ? '#4a3828' : '#cdb08a', [d.x * 0.09, 0.085 + d.y * 0.065, d.z * 0.115 - 0.01], [d.x * 0.125, 0.085 + d.y * 0.115, d.z * 0.15 - 0.035], 0.006) } const feet = [-1, 1].map((s) => { const f = kit.live(g, s * 0.05, 0.012, 0.03); kit.ball(f, '#b8946a', 0.02, 0, 0, 0, 0.013, 0.028); return f }); return { g, feet, size: k ? 0.62 : 1.05, k } }
    const family = [0, 1, 2, 3].map(pig), SEAT = V(HOME.x, 0, HOME.z + 0.95), p = V(), w = V(), q = new T.Quaternion(), e = new T.Euler(), size = V()
    const sing = (t: number) => hold(t, 2.6, 2.9, NOSE - 0.1, NOSE) + hold(t, BURN + 0.5, BURN + 0.7, END - 0.4, END)
    // A slow song in four parts, made up for this.
    const SONG: [number, number[]][] = [[2.7, [50, 57, 62, 66]], [3.9, [55, 59, 62, 67]], [5.1, [57, 61, 64, 69]], [6.3, [47, 54, 62, 71]], [7.5, [52, 55, 64, 73]], [8.8, [57, 62, 64, 74]]]
    const HALF = V(-2.2, 0, 3.6).toArray(), CLOSE = V(HOME.x, HOME.y + 0.1, HOME.z + 0.3).toArray(), PLAIN: [number, number, number] = [MID[0] + 0.2, 0, MID[1] - 0.3]
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.4, 3, (i) => sound.hiss({ from: 500, to: 260, dur: 0.5, vol: 0.05 + 0.01 * i })),
        // Every hill answers a little higher than the one before.
        ...[...burn].sort((a, b) => a - b).flatMap((at, i): Cue[] => [[at, () => { sound.hiss({ from: 260, to: 1700, dur: 0.6, vol: i ? 0.06 : 0.16 }); sound.note([50, 54, 57, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90, 93][Math.min(16, i)], { voice: 'glass', dur: 0.9, vol: 0.07 }) }]]),
        ...SONG.map(([a, n], i) => chord(sound, a, n, { dur: i === 5 ? 1.1 : 1.35, vol: 0.05 })), ...beat(LIGHT, 0.17, 36, (i) => sound.hiss({ from: 1800 + 900 * dice(i), to: 700, dur: 0.05, vol: 0.04 })),
        // Quiet, somebody is coming out.
        [NOSE, () => sound.tune('96:.3 98:.3', { bpm: 200, voice: 'glass', vol: 0.05 })], ...beat(WALK, 0.13, 18, (i) => sound.note(i % 2 ? 86 : 83, { voice: 'wood', dur: 0.03, vol: 0.045 })), [WALK + 1.6, () => sound.tune('100:.3 103:.3', { bpm: 220, voice: 'glass', vol: 0.05 })],
        [BURN, () => { sound.hiss({ from: 200, to: 1900, dur: 1.1, vol: 0.2 }); sparks.burst(HOME.clone().setY(HOME.y + 0.25), { n: 36, colors: ['#ffb347', '#ffe27a', '#ff7a1e'], up: 2, size: 0.016, gravity: 1.6 }) }], chord(sound, BURN + 0.55, [50, 57, 62, 66, 69], { dur: 1.5, vol: 0.05 }), chord(sound, BURN + 1.95, [55, 59, 62, 67, 71], { dur: 1.1, vol: 0.05 }), chord(sound, BURN + 3, [50, 57, 62, 66, 74, 78], { dur: 2.2, vol: 0.05 }),
        ...beat(BURN + 0.8, 0.17, 25, (i) => sound.hiss({ from: 1800 + 900 * dice(i), to: 700, dur: 0.05, vol: 0.04 })),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 27, near: 0.075, target: [start.x - 0.15, start.y + 0.25, start.z] }, { at: FIRST + 0.5, turn: -14, pitch: 28, near: 0.08, target: [start.x - 0.15, start.y + 0.25, start.z] }, { at: 3.2, turn: -6, pitch: 40, near: 0.52, target: HALF }, { at: 4.7, turn: -6, pitch: 41, near: 0.52, target: HALF },
        { at: 6.6, turn: -6, pitch: 47, near: 0.31, target: PLAIN }, { at: STOP - 0.3, turn: -6, pitch: 48, near: 0.3, target: PLAIN }, { at: NOSE - 0.1, turn: -10, pitch: 21, near: 0.056, target: CLOSE }, { at: WALK + 0.6, turn: -10, pitch: 21, near: 0.058, target: CLOSE }, { at: OUT, turn: -12, pitch: 19, near: 0.07, target: [HOME.x, HOME.y + 0.15, HOME.z + 0.5] }, { at: BURN + 1.1, turn: -12, pitch: 16, near: 0.074, target: [HOME.x, HOME.y + 0.18, HOME.z + 0.45] },
        { at: BURN + 3, turn: -6, pitch: 47, near: 0.31, target: PLAIN }, { at: END, turn: -6, pitch: 44, near: 0.36, target: [PLAIN[0] + 0.5, 0, PLAIN[2] - 0.8] },
      ],
      light: (t) => ({ night: 0.84 * hold(t, 0, 1, END - 0.9, END), sky: ['#2b2f63', '#f08a5a'], sun: '#ff9a6a', much: 0.9 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        clock = u.clock.value = t; now.value = (t - LIGHT) * SPEED; u.end.value = ramp(t, BURN, BURN + 0.5)
        const s = sing(t), live = (h: { lit: number }) => pop(part(t, h.lit, h.lit + 0.7))
        all.forEach((h, i) => {
          const k = live(h), f = 0.62 + 0.4 * dice(i, 9) + 0.2 * Math.sin(t * 11 + i * 2.1) + 0.12 * Math.sin(t * 17 + i), stir = i === all.length - 2 ? 0.08 * Math.sin(t * 30) * (hold(t, NOSE - 0.35, NOSE - 0.25, NOSE, NOSE + 0.1) + hold(t, WALK + 0.2, WALK + 0.3, WALK + 1.4, WALK + 1.5)) : 0
          wood.put(i, h.p, q.setFromEuler(e.set(stir, i * 1.9, stir)), h.size * ramp(t, 0.8 + dice(i), 1.4 + dice(i))); size.set(1, f, 1).multiplyScalar(Math.max(0.001, k * h.size * 0.96)); q.setFromEuler(e.set(0.08 * Math.sin(t * 5 + i), i * 1.3 + 0.4 * Math.sin(t * 3 + i), 0.08 * Math.cos(t * 4 + i))); p.copy(h.p).setY(h.p.y + 0.05); flames.put(i, p, q, size); size.y *= 1 + 0.2 * Math.sin(t * 13 + i); cores.put(i, p, q, size)
        }); wood.send(); flames.send(); cores.send()
        glows.forEach(({ h, s: g }, i) => { const k = live(h); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k * h.size * (1.1 + 0.12 * Math.sin(t * 9 + i * 2)))) })
        for (let i = 0; i < embers.n; i++) { const h = all[(i * 37) % all.length], k = (dice(i, 1) + t * (0.35 + 0.2 * dice(i, 2))) % 1; p.set(h.p.x + 0.12 * stray(i, 3) + 0.18 * Math.sin(k * 5 + i) * k, h.p.y + 0.3 + 0.8 * k, h.p.z + 0.12 * stray(i, 4)); embers.put(i, p, q.identity(), t > h.lit + 0.8 ? 0.8 * (1 - k) : 0) } embers.send()
        scouts.forEach(({ g, arm, left, f }, l) => {
          f.scale.setScalar(1 + 0.15 * Math.sin(t * 15 + l * 2))
          // The one by the sea lights the first fire, and jumps.
          if (l === 7) { const by = ramp(t, 0.1, 0.8), dip = hold(t, FIRST - 0.4, FIRST - 0.05, FIRST + 0.1, FIRST + 0.4); stand(g.position.set(start.x - 0.95 + 0.55 * by - 0.12 * ramp(t, FIRST, FIRST + 0.3), 0, start.z + 0.12)); g.position.y += 0.03 * Math.abs(Math.sin(t * 12)) * +(by > 0 && by < 1) + 0.12 * hop(t, FIRST + 0.35, FIRST + 0.7) + 0.12 * hop(t, FIRST + 0.8, FIRST + 1.15); g.rotation.y = 1.4; arm.rotation.x = -1.9 + 0.7 * dip - 0.7 * ramp(t, FIRST + 0.2, FIRST + 0.5); left.rotation.x = -2.6 * ramp(t, FIRST + 0.2, FIRST + 0.5); return }
          const { line } = parts[l], d = run(l, t), done = when(l, far(l)) - 0.12, begin = LIGHT + late(l) / SPEED, runs = t > begin && t < done, back = ramp(t, done + 0.1, done + 1), end = l === 6
          line.at(d, w); sheet.put(w.x, w.y, 0, p); p.z += 0.2; g.position.copy(p); line.at(d + 0.04, w); sheet.put(w.x, w.y, 0, w); w.z += 0.2; w.sub(p); let turn = runs ? Math.atan2(w.x, w.z) : 0
          // When it is lit they step back. The last one goes to the bar, and stays there.
          if (end && t > done) { const k = ramp(t, done, NOSE - 0.1); g.position.lerp(V(HOME.x + 0.3, 0, HOME.z + 0.66), k); turn = k < 1 ? -1.6 : -2.55 } else if (t > done) { g.position.z += 0.3 * back; turn = back < 1 ? 0 : Math.PI }
          stand(g.position); if (runs || (back > 0 && back < 1)) g.position.y += 0.03 * Math.abs(Math.sin(t * 12 + l)); g.rotation.y = turn
          const reach = end ? hold(t, BURN - 0.35, BURN - 0.05, BURN + 0.4, BURN + 0.8) : 0, stop = end ? hold(t, NOSE + 0.05, NOSE + 0.25, OUT, OUT + 0.3) : 0
          arm.rotation.x = -1.75 - 0.2 * Math.sin(t * 6 + l) * +runs + 0.65 * reach - 0.5 * stop; left.rotation.x = -2.9 * stop - (runs ? 0.5 * Math.sin(t * 12 + l) : 0); if (reach) g.position.addScaledVector(V(HOME.x - g.position.x, 0, HOME.z - g.position.z), 0.35 * reach)
        })
        singers.forEach(({ g, mouth, y }, i) => { mouth.scale.set(1, s > 0.5 ? 1.02 + 0.03 * Math.sin(t * 5.2 + i * 0.2) : 0.98, 1); g.position.y = y - 0.6 * (1 - ramp(t, 1 + 0.05 * i, 1.5 + 0.05 * i)) + 0.012 * Math.sin(t * 2.6 + i * 0.1) * s; g.rotation.z = 0.06 * Math.sin(t * 2.6) * s })
        // One nose, then everybody, in order of size.
        family.forEach(({ g, feet, size: big, k }) => {
          const go = WALK + k * 0.42, m = part(t, go, go + 1.75), sit = w.set(SEAT.x + [-0.42, -0.17, -0.02, 0.13][k], 0, SEAT.z), from = V(HOME.x, 0, HOME.z + (k ? 0 : 0.13 * ramp(t, NOSE - 0.05, NOSE + 0.15))), round = ramp(t, go + 1.8, go + 2.3), walks = m > 0 && m < 1
          p.lerpVectors(from, sit, m); p.x += 0.06 * Math.sin(m * 7 + k) * (1 - m); g.position.copy(stand(p)); g.visible = t > NOSE - 0.1 && (k === 0 || t > go - 0.05); g.scale.setScalar(big)
          g.rotation.set(0, Math.atan2(sit.x - from.x, sit.z - from.z) + 0.12 * Math.sin(t * 9 + k) * +walks + (k ? 0 : 0.5 * Math.sin((t - NOSE) * 5) * hold(t, NOSE, NOSE + 0.1, WALK - 0.1, WALK)) + (Math.PI + 0.35 * (k - 1.4)) * round, 0.08 * Math.sin(t * 14 + k) * +walks); g.position.y += 0.05 * hop(t, BURN + 0.05, BURN + 0.3); feet.forEach((f, i) => (f.position.z = 0.03 + (walks ? 0.03 * Math.sin(t * 22 + i * Math.PI) : 0)))
        })
      },
    }
  },
})
