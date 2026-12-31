import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { dalaHorse } from '../models'
import { hush, nameOn, reach, repaint, shore } from '../stage'

export const title = 'The horses leave the workbench'
/** The real Nusnäs, on the east shore of Siljan. */
const BENCH = [2.62, 1.22], MID: [number, number] = [-2.6, -4.45]

export default defineFinale({
  text: 'In the village of Nusnäs by Lake Siljan, one workshop has made Dala horses since 1928, and every one is still shaped and painted by hand. So no two of them are quite the same. Look closely, and you may find one with a worried face.',
  source: 'https://nilsolsson.se/en/about-us/',

  // One horse is carved on the bench in Nusnäs and shakes itself. The rest of the stock comes running, once around the real lake and up into the forests of the north, where they line up as the name. One is missing, because it has not been painted yet. So the painter has to run after it.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), y = (x: number, z: number) => Math.max(land.floor(x, z), 0.05)
    const CARVED = 1.9, PAINTED = 2.9, FLOWERS = 3.5, LEAP = 4.2, RUN = 4.5, STOOD = 11.7, LATE = 12.3, HOME = 15.2, END = 18.8
    hush(stage)
    const name = nameOn(stage, y, { at: MID, wide: 10.2, deep: 1.55 }), spots = dots(name.strokes, 0.138).map((d) => name.put(d.x, d.y))
    // The hole is at the front foot of the last A, where nobody can miss it.
    spots.push(...spots.splice(spots.reduce((a, p, i) => (p.x + p.z > spots[a].x + spots[a].z ? i : a), 0), 1))
    const SHOP = 1, gap = spots.length - 1, tall = 0.3, last = spots[gap]

    // ---------- the way: along the shore of Siljan, south about, past Mora and up along the river ----------
    // In the south they go through the shallow water, or they would run over the people around the maypole.
    const way0 = new T.CatmullRomCurve3([V(BENCH[0] + 0.5, 0, BENCH[1] + 0.2), ...[-12, 15, 38, 60, 85, 110, 135, 158, 180].map((d) => shore(d, d > 30 && d < 90 ? -0.3 : 0.26)), V(-0.75, 0, 0.5), V(-1.3, 0, -0.9), V(-1.9, 0, -2.4)], false, 'centripetal'), late0 = new T.CatmullRomCurve3([V(BENCH[0] + 0.5, 0, BENCH[1] - 0.05), V(3.1, 0, 0.1), V(2.9, 0, -1.2), V(last.x + 0.15, 0, -2.6), last.clone().setY(0)], false, 'centripetal')
    const track = reach([...way0.getSpacedPoints(160), ...late0.getSpacedPoints(60)].map((p) => [p.x, p.z] as [number, number]))
    const u = repaint(stage, 'herd', {}, {}, (x, z) => { const b = Math.max(Math.abs(x - BENCH[0]) / 1.05, (z < BENCH[1] ? BENCH[1] - z : (z - BENCH[1]) / 1.7) / 0.62); return b < 1 ? 0.01 : track(x, z) < 0.36 || Math.hypot(x + 2.1, z + 2.9) < 0.6 ? 2.6 + 1.2 * dice(x, z) : name.blocks(x, z, 0.36) ? 5 + 2 * dice(x, z) : -1 })

    // ---------- the workbench ----------
    const shop = kit.live(root, BENCH[0], y(BENCH[0], BENCH[1]), BENCH[1]); shop.scale.setScalar(SHOP)
    kit.box(shop, '#b98a58', 1.5, 0.05, 0.5, 0, 0.3, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(shop, '#9a6f45', 0.06, 0.32, 0.06, a * 0.66, -0.02, b * 0.18)
    for (let i = 0; i < 26; i++) { const c = kit.ring(shop, '#ecd2a0', 0.022, 0.007, (dice(i) - 0.5) * 1.3, i % 3 ? 0.36 : 0.02, (dice(i, 2) - 0.5) * (i % 3 ? 0.4 : 0.9)); c.rotation.set(dice(i, 3) * 3, dice(i, 4) * 3, 0) }
    for (const [i, c] of ['#e2521f', '#2a5aa8', '#f2c230', '#ffffff'].entries()) { kit.disk(shop, '#8d969c', 0.045, 0.08, 0.42 + (i % 2) * 0.13, 0.35, -0.12 + Math.floor(i / 2) * 0.14); kit.disk(shop, c, 0.038, 0.006, 0.42 + (i % 2) * 0.13, 0.43, -0.12 + Math.floor(i / 2) * 0.14) }
    const carver = doll(kit, shop, '#33507a', { hat: '#3a3a44', hair: '#c9c2b6' }), painter = doll(kit, shop, '#c8553c', { scarf: '#f4efe3', skirt: '#33415e' }); carver.position.set(-0.36, 0.02, -0.4); painter.position.set(0.3, 0.02, -0.4)
    const cutL = limb(kit, carver, '#33507a', -1), cutR = limb(kit, carver, '#33507a', 1), dabR = limb(kit, painter, '#c8553c', 1); limb(kit, painter, '#c8553c', -1).rotation.x = -0.4
    kit.box(cutR, '#d9dee2', 0.012, 0.13, 0.03, 0.02, -0.3, 0.02); kit.box(dabR, '#8a6a4c', 0.014, 0.15, 0.014, 0.02, -0.31, 0.02); kit.box(dabR, '#e2521f', 0.03, 0.04, 0.02, 0.02, -0.34, 0.02)
    const first = dalaHorse(kit, root, 1, { parts: true }), block = kit.live(shop, 0, 0.35, 0); kit.box(block, '#e6c793', 0.46, 0.44, 0.17)
    const runner = doll(kit, root, '#c8553c', { scarf: '#f4efe3', skirt: '#33415e' }), reachOut = limb(kit, runner, '#c8553c', 1); runner.scale.setScalar(0.72); limb(kit, runner, '#c8553c', -1).rotation.x = -0.6; kit.box(reachOut, '#8a6a4c', 0.014, 0.16, 0.014, 0.02, -0.31, 0.02); kit.box(reachOut, '#e2521f', 0.05, 0.06, 0.03, 0.02, -0.35, 0.02)
    const DABS = V(last.x + 0.3, 0, last.z + 0.12), w = V()
    // The one that nobody had time for.
    const late = dalaHorse(kit, root, 1, { parts: true })

    // ---------- the herd ----------
    const herd = crowd(root, mould((g) => dalaHorse(kit, g, 1)), gap), COLORS = ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#d8c4bc']
    // They come out of the workshop behind the bench, nobody keeps to the middle of the road, and each has its own place to go.
    const runs = spots.slice(0, gap).map((home, i) => {
      const u = i / gap, side = (dice(i, 1) - 0.5) * 0.5, pts = way0.getSpacedPoints(26), curve = new T.CatmullRomCurve3([V(2.75 + 0.5 * dice(i, 2), 0, BENCH[1] - 0.62), V(3.35, 0, BENCH[1] - 0.25 + 0.2 * dice(i, 3)), ...pts.slice(1).map((p, k) => { const a = pts[k], l = Math.hypot(p.x - a.x, p.z - a.z); return V(p.x - ((p.z - a.z) / l) * side, 0, p.z + ((p.x - a.x) / l) * side) }), V(lerp(-2.1, home.x, 0.55), 0, lerp(-2.8, home.z + 0.5, 0.6)), home.clone().setY(0)], false, 'centripetal')
      return { home, curve, go: RUN + u * 2.5 + dice(i, 6) * 0.25, long: 4.1 + 0.3 * dice(i, 7), i }
    }); herd.mesh.castShadow = true
    runs.forEach(({ i }) => herd.tint(i, COLORS[Math.floor(dice(i, 9) * COLORS.length)]))
    const PROUD = V(-2.1, 0, -3.0), q = new T.Quaternion(), e = new T.Euler(), p = V(), way = V(), hoof = (t: number, i: number, s: number) => [Math.abs(Math.sin(t * 11 + i)) * 0.34 * s, Math.sin(t * 11 + i) * 0.22] as const
    const cafe = V(BENCH[0], shop.position.y + 0.35 * SHOP, BENCH[1])
    const trot = (at: number, n: number, v = 0.06): Cue[] => beat(at, 0.143, n, (i) => sound.note(i % 2 ? 79 : 74, { voice: 'wood', dur: 0.05, vol: v * (0.7 + 0.3 * (i % 4 === 0 ? 1 : 0)) }))
    const late1 = (t: number, out = V()) => { late0.getPointAt(ramp(part(t, LATE, HOME - 0.05), -0.12, 1.05), out); return out.setY(y(out.x, out.z)) }
    // A walking tune in the manner of Dalarna, made up for this.
    const TUNE = '69:.5 74:1 76:.5 77:.5 76:.5 74:1 72:.5 74:.5 76:.5 72:.5 69:1.5 69:.5 74:1 76:.5 77:.5 79:.5 81:1 79:.5 77:.5 76:.5 72:.5 74:1.5'
    return {
      seconds: END,
      cues: [
        ...beat(0.3, 0.26, 7, (i) => { sound.hiss({ from: 2600, to: 900, dur: 0.12, vol: 0.09 }); sparks.burst([BENCH[0] + (i % 2 ? 0.2 : -0.2), cafe.y + 0.5, BENCH[1]], { n: 7, colors: ['#ecd2a0', '#e6c793'], up: 1, speed: 0.7, size: 0.035 }) }),
        [PAINTED - 0.7, () => sound.hiss({ from: 500, to: 1100, dur: 0.6, vol: 0.09 })], ...[0, 1, 2, 3, 4, 5].map((i): Cue => [FLOWERS - 0.45 + i * 0.09, () => sound.note([74, 78, 81, 86, 90, 93][i], { voice: 'glass', dur: 0.4, vol: 0.06 })]),
        [LEAP - 0.3, () => sound.tune('86:.3 90:.3 86:.3 81:.6', { bpm: 420, voice: 'brass', vol: 0.05 })],
        [RUN, () => sound.tune(TUNE, { bpm: 168, voice: 'brass', vol: 0.055 })], ...trot(RUN, 46),
        ...beat(RUN, 0.714, 9, (i) => { for (const n of [[50, 57], [50, 57], [48, 55], [45, 52], [50, 57], [53, 60], [48, 55], [45, 52], [50, 57]][i]) sound.note(n, { voice: 'organ', dur: 0.65, vol: 0.035 }) }),
        [STOOD, () => sound.note(50, { voice: 'wood', dur: 0.3, vol: 0.2 })], [LATE - 0.35, () => sound.tune('62:.5 62:.5', { bpm: 200, voice: 'wood', vol: 0.1 })],
        ...trot(LATE, 17, 0.1), [HOME, () => { perform('midsummer', 'dalhalla'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 220, voice: 'brass', vol: 0.08 }); sparks.burst(last.clone().setY(last.y + 0.3), { n: 40, colors: ['#e2521f', '#f2c230', '#2a5aa8', '#ffffff'], up: 2.4, size: 0.06 }) }], chord(sound, HOME, [50, 57, 62, 66, 69, 74], { dur: 2.6 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 27, near: 0.13, target: [BENCH[0] - 0.25, cafe.y + 0.35, BENCH[1] - 0.2] }, { at: LEAP - 0.2, turn: -10, pitch: 25, near: 0.125, target: [BENCH[0] - 0.2, cafe.y + 0.35, BENCH[1] - 0.2] }, { at: RUN + 1.5, turn: -4, pitch: 42, near: 0.27, target: [1.8, 0.4, 1.9] }, { at: RUN + 3, turn: -4, pitch: 42, near: 0.31, target: [0.9, 0.4, 0.4] },
        { at: 9.3, turn: -4, pitch: 48, near: 0.4, target: [-1.8, 0.6, -3.1] }, { at: STOOD + 0.2, turn: -4, pitch: 50, near: 0.38, target: [-1.6, 0.6, -3] }, ...follow((t) => late1(t), LATE + 0.7, HOME - 0.5, (t) => ({ turn: 24, pitch: 32, near: lerp(0.19, 0.16, part(t, LATE + 0.7, HOME)), off: [-0.2, 0.3, 0] })), { at: HOME + 0.1, turn: 24, pitch: 28, near: 0.13, target: [last.x - 0.3, last.y + 0.3, last.z] }, { at: HOME + 0.75, turn: 24, pitch: 28, near: 0.13, target: [last.x - 0.3, last.y + 0.3, last.z] }, { at: HOME + 2.1, turn: -4, pitch: 49, near: 0.39, target: [-1.8, 0.6, -3.2] }, { at: END, turn: -4, pitch: 47, near: 0.44, target: [-1.2, 0.6, -2.2] },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.35 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        u.clock.value = t
        // From a block to a horse.
        const k = part(t, 0.3, CARVED), out = ramp(t, RUN + 1.5, RUN + 2.2); block.visible = k < 0.98; block.scale.set(1 - 0.15 * k, 1 - 0.5 * k, 1 - 0.3 * k)
        first.wood.visible = k > 0.4; first.coat.visible = t > PAINTED - 0.6; first.flowers.visible = t > FLOWERS - 0.4
        first.coat.scale.set(1, Math.max(0.01, ramp(t, PAINTED - 0.7, PAINTED)), 1); first.flowers.scale.set(1, 1, Math.max(0.01, pop(part(t, FLOWERS - 0.45, FLOWERS))))
        const shake = hold(t, FLOWERS, FLOWERS + 0.1, LEAP - 0.35, LEAP - 0.2) * Math.sin(t * 34) * 0.12, j = part(t, LEAP, LEAP + 0.6), g = part(t, LEAP + 0.6, STOOD - 2.4)
        p.copy(cafe); p.x += 0
        if (g > 0) { const k = 0.02 + 0.98 * (0.12 * g + 0.88 * ramp(g, -0.15, 1.05)); way0.getPointAt(Math.min(0.999, k), p); way0.getTangentAt(Math.min(0.999, k), way); p.lerp(PROUD, ramp(g, 0.93, 1)); p.y = y(p.x, p.z) + hoof(t, 0, g < 1 ? tall : 0)[0]; first.rotation.set(0, Math.atan2(-way.z, way.x) * (1 - ramp(g, 0.94, 1)), g < 1 ? hoof(t, 0, 1)[1] : 0, 'YXZ') } else { p.x += 0.6 * j; p.z += 0.16 * j; p.y = lerp(p.y, y(p.x, p.z), j * j) + 0.4 * hop(j, 0, 1); first.rotation.set(shake, 0, 0.5 * Math.sin(j * Math.PI * 2) * 0.6, 'YXZ') }
        first.position.copy(p); first.scale.setScalar(lerp(0.5, 0.36, ramp(t, LEAP + 0.4, LEAP + 1.4)))
        const cut = t < CARVED ? Math.sin(t * 24) : 0; cutL.rotation.x = -1.15; cutR.rotation.x = -1.25 + 0.28 * cut; dabR.rotation.x = -1.2 + 0.3 * hold(t, CARVED, CARVED + 0.2, FLOWERS, FLOWERS + 0.2) * Math.sin(t * 15) - 1.4 * hold(t, LEAP, LEAP + 0.3, RUN + 2, RUN + 2.4)
        painter.position.x = lerp(0.42, 0.14, hold(t, CARVED - 0.2, CARVED + 0.2, FLOWERS, FLOWERS + 0.5)); carver.rotation.y = 0.35 - 0.2 * out; painter.rotation.y = -0.2
        // The rest of the stock.
        for (const { home, curve, go, long, i } of runs) {
          const k = part(t, go, go + long), u = k < 0.6 ? k * 1.12 : 0.672 + 0.328 * (1 - (1 - (k - 0.6) * 2.5) ** 1.4); let turn = 0, tip = 0
          curve.getPointAt(Math.min(1, u), p); p.y = y(p.x, p.z)
          if (k < 1) { curve.getTangentAt(Math.min(1, u), way); const [up, lean] = hoof(t, i * 1.7, tall); p.y += up + 0; tip = lean; turn = lerp(Math.atan2(-way.z, way.x), 0, ramp(k, 0.9, 1)) } else { p.copy(home); p.y += 0.12 * hop(t, HOME + 0.05 + i * 0.006, HOME + 0.4 + i * 0.006) + 0.12 * hop(t, HOME + 1 + i * 0.006, HOME + 1.35 + i * 0.006) }
          const peek = hold(t, STOOD + 0.2, STOOD + 0.4, HOME - 0.3, HOME) * -0.5 * (home.z > MID[1] ? 1 : 0.6)
          herd.put(i, p, q.setFromEuler(e.set(0, turn + peek, tip, 'YXZ')), 0.29 * pop(part(t, go - 0.25, go)))
        }
        herd.send()
        // Bare wood, and in a hurry.
        const l = part(t, LATE, HOME - 0.05), paint = ramp(t, HOME - 0.05, HOME + 0.25); late.visible = t > LATE - 0.5 && t < END; late.wood.visible = paint < 1; late.coat.visible = late.flowers.visible = paint > 0
        late.coat.scale.setScalar(Math.max(0.01, pop(paint))); late.flowers.scale.setScalar(Math.max(0.01, pop(paint)))
        late1(t, p); if (l > 0 && l < 1) late1(t + 0.05, way).sub(p); else way.set(1, 0, 0); const face = l < 1 ? Math.atan2(-way.z, way.x) * (1 - ramp(l, 0.93, 1)) : 0; late.position.copy(p); late.position.y += l > 0 && l < 1 ? hoof(t * 1.3, 0, 0.3)[0] : 0.12 * hop(t, HOME + 1.7, HOME + 2.05); late.rotation.set(0, face, l > 0 && l < 1 ? hoof(t * 1.3, 0, 1)[1] : 0, 'YXZ'); late.scale.setScalar(0.33 * Math.max(0.01, pop(part(t, LATE - 0.5, LATE - 0.2))))
        // She has seen it go, and has the brush with her.
        const chase = t > LATE + 0.15; painter.visible = !chase; runner.visible = chase; if (chase) { const b = Math.min(t, HOME + 0.05) - 0.24; late1(b, w); late1(b + 0.06, way).sub(w); const stop = ramp(t, HOME - 0.3, HOME - 0.05); w.lerp(DABS, stop); runner.position.copy(w).setY(y(w.x, w.z) + 0.05 * Math.abs(Math.sin(t * 15)) * (1 - stop) + 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, HOME + 0.9, HOME + 1, END - 0.4, END)); runner.rotation.y = lerp(Math.atan2(way.x, way.z), -Math.PI / 2 - 0.3, stop); reachOut.rotation.x = -1.5 - 0.5 * Math.sin(t * 24) * hold(t, HOME - 0.25, HOME - 0.1, HOME + 0.3, HOME + 0.4) - 1.1 * ramp(t, HOME + 0.8, HOME + 1) }
      },
    }
  },
})
