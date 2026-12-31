import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, ground, mould } from '@/engine/stagecraft'
import { cast, type Who } from '../cast'
import { COAST, TAU, chase, clear, drums, isTall, land, score, sea, trek, views } from '../stage'

export const title = 'Hang on'

/** From Østfold round the south and all the way up. */
const ROAD: [number, number][] = [[59.35, 11.3], [59.95, 11], [60.2, 9.7], [59.5, 9.7], [59.1, 8.6], [58.6, 7.6], [58.95, 6.4], [60.3, 6.5], [61.4, 7.6], [62.4, 8], [63.2, 10], [64.6, 12.1], [66, 13.6], [67.4, 15.3], [68.6, 17.6], [69.3, 20.2], [69.7, 23], [70.3, 25], [70.9, 25.7]]
const STUCK: [Who, number][] = [['ostfold', 0.02], ['akershus', 0.07], ['oslo', 0.1], ['buskerud', 0.15], ['vestfold', 0.19], ['telemark', 0.24], ['agder', 0.29], ['rogaland', 0.34], ['vestland', 0.4], ['innlandet', 0.46], ['more-romsdal', 0.52], ['trondelag', 0.59], ['nordland', 0.72], ['troms', 0.84], ['finnmark', 0.93]]
const GOLD = ['#ffc933', '#ffd95e', '#f2ae1c', '#ffe58a']

export default defineFinale({
  text: 'In the folk tale of Taper Tom, a princess cannot laugh. Whoever changes that gets her and half the kingdom. Tom carries a golden goose, and everybody who touches it hangs on until the whole party comes to the castle. She laughs so much that her father has to hold her.',
  source: 'https://surlalunefairytales.com/a-g/golden-goose/stories/tapertom.html',

  // Tom walks from Østfold to the North Cape with the goose under his arm, and one from every county gets stuck behind the one before. At the end of the country sits a princess who has never laughed. Nobody asked the goose.
  show(stage) {
    const { kit, root, sound, sparks } = stage, tall = isTall(), { floor } = land(), GO = 1.8, THERE = 11.4, LOOK = 12.3, HA = 13.1, BANG = 14.6, WORD = 15.7, BARE = 18, END = 22.4, road = trek(ROAD), GAP = 0.78 / road.long
    clear(stage, (x, z) => { const s = sea(6, 8); return Math.hypot(x - s.x, z - s.z) < 8 && floor(x, z) < 0.2 || Math.hypot(x - CAPE.x, (z - CAPE.z - 1) * 0.8) < 2.6 }, () => clock.t > THERE - 1.5 && clock.t < END - 0.05)
    const clock = { t: 0 }, CAPE = road.at(1).clone(), lead = (t: number) => lerp(0.02, 0.975, part(t, GO, THERE) * 0.75 + 0.25 * smooth(part(t, GO, THERE))), when = (k: number) => { let a = GO, b = THERE; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (lead(m) < k) a = m; else b = m } return a }
    const crew = cast(kit, root, ...STUCK.map(([w]) => w)), caught = STUCK.map(([, k], i) => when(Math.min(0.97, k + (i + 1) * GAP))), pling = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91, 93, 95, 98, 100]

    // ---------- Tom, the goose, and the family at the North Cape ----------
    const tom = kit.person(root, 0, 0, 0, { coat: '#6a8f4a', trousers: '#7a5a3c', hair: '#e2b45a', size: 1.3 }); kit.cone(tom.head, '#c23a2c', 0.095, 0.2, 0, 0.07, -0.02, 10); for (const x of [-0.05, 0.05]) kit.box(tom.g, '#c98a4a', 0.05, 0.05, 0.01, x, 0.2, 0.085)
    const goose = kit.live(root), shiny = new T.MeshStandardMaterial({ color: '#ffc933', roughness: 0.25, metalness: 0.45, emissive: '#c47a00', emissiveIntensity: 0.55 }), dressed = kit.live(goose), nude = kit.live(goose), build = (p: T.Object3D, c: string, gold: boolean) => {
      kit.ball(p, c, 0.2, 0, 0.18, 0, 0.15, 0.14); const neck = kit.live(p, 0.14, 0.24, 0); kit.tube(neck, c, [[0, 0, 0], [0.07, 0.1, 0], [0.05, 0.22, 0]], 0.042); kit.ball(neck, c, 0.066, 0.07, 0.26, 0, 0.058, 0.055); for (const s of [-1, 1]) kit.ball(neck, '#1c1b26', 0.013, 0.105, 0.28, s * 0.045)
      if (gold) { const tail = kit.cone(p, c, 0.1, 0.18, -0.19, 0.2, 0, 7); tail.rotation.z = 1.1; for (const s of [-1, 1]) kit.ball(p, c, 0.15, -0.03, 0.21, s * 0.12, 0.08, 0.04); p.traverse((o) => { if (o instanceof T.Mesh && (o.material as T.MeshStandardMaterial).color.getHexString() !== '1c1b26') o.material = shiny }) } else for (let i = 0; i < 12; i++) kit.ball(p, '#e39a8a', 0.012, 0.16 * Math.cos(i * 2.4), 0.26 - 0.015 * (i % 4), 0.1 * Math.sin(i * 2.4))
      const beak = kit.cone(neck, '#ef7f2c', 0.03, 0.09, 0.12, 0.26, 0, 6); beak.rotation.z = -Math.PI / 2; const legs = [-1, 1].map((s) => { const l = kit.live(p, 0, 0.08, s * 0.06); kit.rod(l, '#ef7f2c', [0, 0, 0], [0, -0.1, 0], 0.014); kit.box(l, '#ef7f2c', 0.08, 0.012, 0.06, 0.02, -0.115, 0); return l }); return { neck, legs }
    }, bird = build(dressed, '#ffc933', true), bald = build(nude, '#f3bfae', false)
    const throne = kit.live(root, CAPE.x + 0.35, floor(CAPE.x + 0.35, CAPE.z - 0.1), CAPE.z - 0.1), lady = kit.person(throne, 0, 0, 0, { coat: '#e58fb0', trousers: '#e58fb0', hair: '#f2cf6a', size: 1.45 }), king = kit.person(throne, 0.62, 0, -0.15, { coat: '#a32a3a', trousers: '#4a2a3a', hair: '#efeae0', size: 1.6 })
    kit.cone(lady.g, '#e58fb0', 0.17, 0.3, 0, 0, 0, 14); kit.ball(lady.head, '#f2cf6a', 0.09, 0, 0, -0.06, 0.14, 0.05); kit.ball(king.head, '#efeae0', 0.075, 0, -0.03, 0.05, 0.1, 0.05); kit.cone(king.g, '#a32a3a', 0.18, 0.3, 0, 0, 0, 14)
    const crown = (p: T.Object3D, r: number) => { const g = kit.live(p); kit.disk(g, '#f2c230', r, 0.035, 0, 0, 0, r, 14); for (let i = 0; i < 6; i++) kit.cone(g, '#f2c230', r * 0.32, 0.06, r * 0.82 * Math.cos((i / 6) * TAU), 0.03, r * 0.82 * Math.sin((i / 6) * TAU), 4); return g }; crown(king.head, 0.085).position.y = 0.09; const tiara = crown(lady.head, 0.06); tiara.position.y = 0.1; const lost = crown(bald.neck, 0.065); lost.position.set(0.07, 0.31, 0)

    // ---------- every feather it had ----------
    const word = ground(stage, 'NORGE', { at: sea(6, 8, 0.1), wide: tall ? 11 : 12, lean: 1, yaw: COAST }), spots = dots(word.strokes, 0.034).flatMap((d, i) => [-1, 0, 1].map((r) => ({ p: word.put(d.x - Math.sin(d.turn) * r * 0.052, d.y + Math.cos(d.turn) * r * 0.052, 0.02 + 0.012 * dice(i, r + 3)), turn: d.turn + (COAST * Math.PI) / 180 + (dice(i, r) - 0.5) * 0.9 }))), N = spots.length
    const plume = mould((g) => { kit.ball(g, '#ffffff', 0.15, 0, 0, 0, 0.014, 0.05) }), down = crowd(root, plume, N, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.25, emissive: '#a86400', emissiveIntensity: 0.5 })); spots.forEach((_, i) => down.tint(i, GOLD[i % 4]))
    const seats = crew.map((_, i) => { const l = word.strokes.filter((s) => s.letter === i % 5), s = l[0], k = [0.12, 0.5, 0.88][Math.floor(i / 5)], p = s.at(k); return word.put(p.x, p.y, 0.05) }), from = crew.map(() => V())
    const p = V(), a = V(), q = new T.Quaternion(), e = new T.Euler(), NEST = V(CAPE.x - 0.9, 0, CAPE.z + 0.25); NEST.y = floor(NEST.x, NEST.z)
    const start = road.at(0.03).clone(), MID = sea(6.4, 7, 0.2)
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.tune('79:.5 r:.25 79:.25 77:.5', { bpm: 200, voice: 'wood', vol: 0.14 })],
        ...score(stage, GO, 150, 4, [{ voice: 'wood', vol: 0.17, bars: Array.from({ length: 6 }, (_, i) => ['43 55:.5 55:.5 50 55:.5 55:.5', '48 55:.5 55:.5 50 54:.5 54:.5'][i % 2]) }, { voice: 'brass', vol: 0.055, bars: ['67:.5 71:.5 74:.5 71:.5 67:1 74:1', '76:.5 74:.5 72:.5 71:.5 69:2', '67:.5 71:.5 74:.5 71:.5 79:1 74:1', '76:.5 78:.5 79:.5 76:.5 74:2', '67:.5 71:.5 74:.5 71:.5 67:1 74:1', '76:.5 74:.5 72:.5 71:.5 74:2'] }]), ...drums(stage, GO, 0.2, 'x-o-x-oo'.repeat(6), 0.08),
        ...caught.map((s, i): Cue => [s, () => { sound.note(pling[i], { voice: 'glass', dur: 0.4, vol: 0.13 }); sound.hiss({ from: 1800, to: 900, dur: 0.07, vol: 0.12 }) }]),
        [THERE, () => { for (let i = 0; i < 6; i++) sound.note(43 - i % 3, { voice: 'wood', dur: 0.12, vol: 0.2, delay: i * 0.055 }) }], [LOOK, () => sound.tune('60:.5 59:.5', { bpm: 90, voice: 'wood', vol: 0.1 })],
        ...[0, 0.17, 0.34, 0.6, 0.74, 0.88, 1.02, 1.16, 1.28].map((d, i): Cue => [HA + d, () => { const n = [79, 77, 76, 84, 83, 81, 79, 88, 91][i]; sound.glide(440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 73) / 12), { dur: 0.13, vol: 0.13 }) }]),
        [BANG, () => { sound.hiss({ from: 2600, to: 200, dur: 0.7, vol: 0.3 }); [31, 43, 55].forEach((n) => sound.note(n, { voice: 'brass', dur: 0.6, vol: 0.1 })); sound.glide(900, 250, { dur: 0.4, type: 'sawtooth', vol: 0.07 }); sparks.burst(CAPE.clone().setY(CAPE.y + 0.5), { n: 140, colors: GOLD, up: 4, speed: 4, size: 0.08, life: 1.4 }) }], [BANG + 0.05, () => sound.glide(300, 1500, { dur: 0.9, vol: 0.06 })],
        [WORD, () => { sound.hiss({ from: 900, to: 3000, dur: 0.3, vol: 0.2 }); [43, 55, 59, 62, 67, 71, 74, 79].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.8, vol: 0.055 })); [91, 95, 98, 103].forEach((n, i) => sound.note(n, { voice: 'glass', dur: 1.2, vol: 0.08, delay: i * 0.05 })) }],
        ...crew.map((_, i): Cue => [WORD + 0.12 + i * 0.05, () => { sound.note(50 + (i * 5) % 12, { voice: 'wood', dur: 0.15, vol: 0.14 }); sparks.burst(seats[i], { n: 14, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1.2, size: 0.05 }) }]),
        [BARE + 0.55, () => { sound.glide(620, 400, { dur: 0.16, type: 'sawtooth', vol: 0.07 }) }], [BARE + 0.85, () => { sound.glide(560, 330, { dur: 0.3, type: 'sawtooth', vol: 0.07 }) }], [BARE + 1.35, () => sound.note(96, { voice: 'glass', dur: 0.6, vol: 0.1 })],
        ...score(stage, BARE + 2.1, 150, 4, [{ voice: 'brass', vol: 0.07, bars: ['79:.5 78:.5 76:.5 74:.5 79:2'] }, { voice: 'wood', vol: 0.18, bars: ['43 50 43:2'] }]), chord(sound, BARE + 2.9, [43, 55, 62, 67, 71, 79], { dur: 1.3 }),
      ] as Cue[],
      shots: views(tall, [
        { at: 0, yaw: 18, pitch: 24, near: 0.085, target: start.clone().setY(start.y + 0.35) }, { at: GO, yaw: 18, pitch: 24, near: 0.085, target: start.clone().setY(start.y + 0.35) },
        ...chase((t) => road.at(Math.max(0.02, lead(t) - 0.06 * part(t, GO + 1, THERE - 1))), GO + 0.4, THERE - 0.6, (t) => ({ yaw: lerp(18, 34, ramp(t, GO, THERE)), pitch: lerp(30, 34, ramp(t, GO, THERE)), near: lerp(0.12, 0.19, ramp(t, GO, THERE - 3)) }), { up: 0.4 }),
        { at: LOOK - 0.2, yaw: 12, pitch: 14, near: 0.085, target: V(CAPE.x + 0.15, throne.position.y + 0.42, CAPE.z) }, { at: BANG - 0.05, yaw: 10, pitch: 14, near: 0.08, target: V(CAPE.x + 0.15, throne.position.y + 0.42, CAPE.z) },
        { at: BANG + 0.75, yaw: COAST - 4, pitch: 46, near: 0.46, high: 0.409, target: MID }, { at: BARE - 0.1, yaw: COAST, pitch: 48, near: 0.39, high: 0.343, target: MID },
        { at: BARE + 0.75, yaw: 14, pitch: 12, near: 0.07, high: 0.066, target: V(NEST.x + 0.35, NEST.y + 0.42, NEST.z - 0.1) }, { at: BARE + 2.1, yaw: 12, pitch: 12, near: 0.066, high: 0.063, target: V(NEST.x + 0.35, NEST.y + 0.42, NEST.z - 0.1) }, { at: BARE + 3.2, yaw: COAST, pitch: 47, near: 0.46, high: 0.409, target: MID }, { at: END, yaw: COAST + 2, pitch: 46, near: 0.48, high: 0.422, target: MID },
      ]),
      light: (t) => ({ night: 0, sky: ['#6fb1ea', '#fbe9c4'], sun: '#fff0cc', much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        clock.t = t; const f = lead(t), flown = t >= BANG, off = t > END - 0.05, step = t * 13
        // ---------- Tom ----------
        road.at(f, p); tom.g.visible = !off; tom.g.position.copy(p); tom.g.rotation.y = road.way(f) + Math.PI / 2; const goes = t > GO && t < THERE ? 1 : 0; tom.walk(step, 0.75 * goes); tom.armR.rotation.x = -1.25; tom.armL.rotation.x = flown ? -2.8 : goes ? tom.armL.rotation.x : 0; tom.g.position.y += 0.05 * Math.abs(Math.sin(step)) * goes + 0.12 * hop(t, BANG, BANG + 0.5)
        // ---------- the goose ----------
        const settled = t > BANG + 0.25; dressed.visible = !flown; nude.visible = flown && !off; goose.visible = !off
        if (!settled) { const w = road.way(f); goose.position.set(p.x + 0.2 * Math.cos(w) + 0.16 * Math.sin(w), tom.g.position.y + 0.26, p.z - 0.2 * Math.sin(w) + 0.16 * Math.cos(w)); goose.rotation.set(0, w, 0.06 * Math.sin(step)); goose.scale.setScalar(1.15) } else { goose.position.copy(NEST); goose.position.x += 0.012 * Math.sin(t * 46) * (t > BARE ? 1 : 0); goose.rotation.set(0, -0.75, 0); goose.scale.setScalar(1.75) }
        for (const b of [bird, bald]) b.neck.rotation.set(0, 0.4 * Math.sin(t * 3), 0.12 * Math.sin(t * 7)); if (flown) { bald.neck.rotation.y = lerp(-0.9, 0.7, ramp(t, BARE + 0.4, BARE + 0.7)) - 0.7 * ramp(t, BARE + 1.1, BARE + 1.35); bald.legs.forEach((l) => (l.rotation.z = 0)) } lost.visible = t > BARE + 1.3; lost.position.y = 0.31 + 0.5 * (1 - pop(part(t, BARE + 1.3, BARE + 1.5)))
        // ---------- whoever touches it ----------
        crew.forEach((c, i) => {
          const own = STUCK[i][1], k = f - (i + 1) * GAP, on = t > caught[i], kk = on ? k : own; c.g.visible = !off; c.g.scale.setScalar(1.12)
          if (!flown) {
            road.at(kk, a); const w = road.way(kk), wag = on ? Math.sin(t * 6 - i * 0.8) * 0.13 : 0.4 * (1 - ramp(t, caught[i] - 0.25, caught[i])); c.g.position.set(a.x + Math.sin(w) * wag, a.y + 0.22 * hop(t, caught[i], caught[i] + 0.3) + (on && goes ? 0.05 * Math.abs(Math.sin(step + i)) : 0), a.z + Math.cos(w) * wag); c.g.rotation.set(0, on ? w : lerp(w + 2.2, w, ramp(t, caught[i] - 0.2, caught[i])), on ? 0.1 * Math.sin(step + i) : 0); if (t > THERE) { c.g.position.x += 0.3 * GAP * road.long * Math.cos(w) * ((i + 1) / 15) * hold(t, THERE, THERE + 0.2, THERE + 0.3, THERE + 0.6) } c.go(step + i, on ? goes : 0.35); from[i].copy(c.g.position)
            if (on && c.armL && c.armR && c.who !== 'nordland' && c.who !== 'vestland') c.armL.rotation.x = c.armR.rotation.x = -1.5
          } else {
            // The laughing breaks the spell, all at once.
            const s = part(t, BANG + 0.02 * i, WORD + 0.12 + i * 0.05), land1 = s >= 1; c.g.position.lerpVectors(from[i], seats[i], s); c.g.position.y += (4.2 + 2 * dice(i)) * 4 * s * (1 - s) * 0.8 + (land1 ? 0.14 * Math.abs(boing(t, WORD + 0.12 + i * 0.05, 12, 5)) + 0.22 * hop((t * 1.4 + dice(i)) % 1, 0, 0.5) * ramp(t, BARE + 2.2, BARE + 2.6) : 0); c.g.rotation.set((1 - s) * s * 9 * (dice(i, 1) - 0.5), (COAST - 90) * (Math.PI / 180) + (1 - s) * 7, land1 ? 0 : (1 - s) * 12 * (dice(i, 2) - 0.5)); c.go(t * 14 + i, land1 ? 0.4 : 1)
          }
        })
        // ---------- half the kingdom, and somebody who has been bored for years ----------
        throne.visible = !off; throne.rotation.y = 0; const bored = 1 - ramp(t, HA - 0.1, HA + 0.1), laugh = hold(t, HA, HA + 0.1, BARE - 0.5, BARE + 3) * Math.abs(Math.sin(t * 17)); lady.head.rotation.set(lerp(-0.5 * laugh, 0.35, bored), -0.7 * hold(t, LOOK, LOOK + 0.2, BANG, BANG + 0.3), 0.3 * bored); lady.g.position.y = 0.1 * laugh; lady.g.rotation.set(0.25 * laugh, -0.35, 0.15 * Math.sin(t * 13) * (1 - bored)); lady.armL.rotation.x = lerp(-1.6 - laugh, -0.2, bored); lady.armR.rotation.x = lerp(-1.1, -2.3, bored); king.g.position.x = lerp(0.62, 0.34, ramp(t, HA + 0.5, HA + 0.8)); king.g.rotation.y = -0.4 - 0.7 * ramp(t, HA + 0.5, HA + 0.8); king.armL.rotation.x = king.armR.rotation.x = -1.45 * ramp(t, HA + 0.5, HA + 0.8); tiara.visible = t < BARE + 1.3
        // ---------- gold ----------
        const up = part(t, BANG, WORD - 0.12), fall = part(t, WORD - 0.12, WORD + 0.04); down.mesh.visible = flown && !off
        if (flown) spots.forEach((s, i) => { const u = 1 - (1 - up) ** 3, h = 3.2 + 1.8 * dice(i, 4); p.set(lerp(CAPE.x, s.p.x, u) + (dice(i, 5) - 0.5) * 2.4 * u * (1 - fall), lerp(CAPE.y + 0.5, h, u), lerp(CAPE.z, s.p.z, u) + (dice(i, 6) - 0.5) * 2.4 * u * (1 - fall)); if (fall > 0) p.y = lerp(p.y, s.p.y, fall * fall); p.y += fall >= 1 ? 0.03 * Math.sin(t * 2.4 + s.p.x) : 0; q.setFromEuler(e.set((1 - fall) * (t * 7 + i), s.turn, (1 - fall) * (t * 5 + i * 2))); down.put(i, p, q, 1.25) }); down.send()
      },
    }
  },
})
