import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, steer } from '@/engine/stagecraft'
import { clear, footing, isTall, seen } from '../stage'

export const title = 'Seven sisters and a hat'

/** Where the face is, in letters from the bottom left. */
const FACE: Record<string, [x: number, y: number]> = { N: [0.0, 0.8], R: [0.02, 0.76], D: [0.02, 0.74], L: [0.0, 0.74], A: [0.35, 0.8] }
const STONE = new T.Color('#b9b2ad'), HAIR = ['#c8553d', '#e6b34a', '#6d4630', '#d98a3a', '#3a3040', '#c9c2b6', '#8c3a34', '#e6b34a'], SKIN = ['#9dbf7a', '#8fb58c', '#b3b86e', '#86b07a', '#a8b98a', '#94bd6e', '#8db39a', '#a9bd74']

/** Boulders along a line, as one lump with edges. */
function lump(points: T.Vector3[], r: number, seed: number) {
  const all = points.map((p, i) => {
    const g = new T.IcosahedronGeometry(r * (0.93 + 0.16 * dice(i, seed)), 1), at = g.attributes.position, hue = new Float32Array(at.count * 3), v = V()
    for (let k = 0; k < at.count; k++) { v.fromBufferAttribute(at, k); const j = 1 + 0.16 * (dice(Math.round(v.x * 900) + i, Math.round(v.y * 900) + Math.round(v.z * 700)) - 0.5); at.setXYZ(k, v.x * j + p.x, v.y * j + p.y, v.z * j * 1.1 + p.z) }
    for (let k = 0; k < at.count; k += 3) { const c = 0.86 + 0.2 * dice(k, i + seed); hue.fill(c, k * 3, k * 3 + 9) }
    g.deleteAttribute('uv'); return g.setAttribute('color', new T.BufferAttribute(hue, 3))
  })
  const g = mergeGeometries(all); g.computeVertexNormals(); return g
}
const rough = (color: string) => new T.MeshStandardMaterial({ color, vertexColors: true, roughness: 0.95, flatShading: true })
/** Paint that can turn to stone. */
const skin = (color: string) => { const m = new T.MeshStandardMaterial({ color, roughness: 0.9 }), own = new T.Color(color); return { m, stone: (k: number, grey = STONE) => m.color.copy(own).lerp(grey, k) } }

/** The horseman, points along +x, about 2 tall. */
function horseman(kit: Kit, root: T.Object3D) {
  const g = kit.live(root), coat = skin('#4d4a5c'), dark = skin('#2c2a38'), red = skin('#a8372d'), face = skin('#c9b48a'), body = kit.live(g, 0, 0.78, 0), all = [coat, dark, red, face]
  kit.ball(body, coat.m, 0.52, 0, 0, 0, 0.27, 0.24); const neck = kit.live(body, 0.36, 0.1, 0); kit.rod(neck, coat.m, [0, 0, 0], [0.3, 0.42, 0], 0.13); kit.ball(neck, coat.m, 0.22, 0.42, 0.46, 0, 0.11, 0.1).rotation.z = -0.5; for (const s of [-1, 1]) kit.cone(neck, coat.m, 0.04, 0.13, 0.3, 0.54, s * 0.06, 5)
  for (let i = 0; i < 6; i++) kit.ball(neck, dark.m, 0.1, -0.08 + i * 0.065, 0.1 + i * 0.085, 0, 0.09, 0.05); kit.tube(body, dark.m, [[-0.48, 0.08, 0], [-0.72, 0.05, 0], [-0.86, -0.3, 0]], 0.06)
  const legs = [[-0.32, -1], [-0.32, 1], [0.3, -1], [0.3, 1]].map(([x, s]) => { const l = kit.live(body, x, -0.08, s * 0.13); kit.rod(l, coat.m, [0, 0, 0], [0.02, -0.66, 0], 0.065); kit.ball(l, dark.m, 0.08, 0.03, -0.68, 0, 0.06, 0.07); return l })
  const man = kit.live(body, -0.05, 0.2, 0); kit.lathe(man, red.m, [[0, 0], [0.22, 0], [0.2, 0.2], [0.13, 0.42], [0, 0.46]]); kit.ball(man, face.m, 0.15, 0.02, 0.56, 0); kit.ball(man, dark.m, 0.13, 0.08, 0.44, 0, 0.15, 0.12); kit.lathe(man, dark.m, [[0.17, 0], [0.15, 0.09], [0, 0.22]], 0, 0.6, 0, 10); kit.ball(man, face.m, 0.045, 0.17, 0.56, 0)
  for (const s of [-1, 1]) kit.rod(man, dark.m, [0.02, 0.08, s * 0.18], [0.14, -0.35, s * 0.27], 0.07)
  const cape = kit.live(man, -0.1, 0.4, 0); kit.cut(cape, red.m, [[0, 0.02], [-0.1, 0], [-0.55, -0.42], [-0.12, -0.52]], 0.34)
  const bow = kit.live(man, 0.36, 0.34, 0); kit.tube(bow, dark.m, [[-0.1, 0.42, 0], [0.06, 0.2, 0], [0.09, 0, 0], [0.06, -0.2, 0], [-0.1, -0.42, 0]], 0.022); kit.rod(man, red.m, [0, 0.34, -0.14], [0.42, 0.34, -0.02], 0.05); const pull = kit.live(man, 0, 0.34, 0.14); kit.rod(pull, red.m, [0, 0, 0], [0.14, 0, -0.1], 0.05); kit.ball(pull, face.m, 0.05, 0.16, 0, -0.12)
  return { g, body, neck, legs, cape, bow, pull, stone: (k: number) => all.forEach((s) => s.stone(k)) }
}

export default defineFinale({
  text: 'The horseman has a father, and he is a mountain too: Vågakallen in Lofoten, 943 metres tall. His son never did as he was told. He saw seven sisters having a bath in the Vestfjord, and chased them until the sun came up. That was the end of it.',
  source: 'https://no.wikipedia.org/wiki/V%C3%A5gakallen',

  // Seven troll sisters are having a bath in the Vestfjord when the horseman comes out from Lofoten, where his father is a mountain and does not like what he sees. They run south along the whole coast, past Bodø and the Arctic Circle, to where the real Seven Sisters stand today, he shoots, and their father throws his hat in between: it becomes the O. Then the sun comes up, and nobody moves any more. Nearly nobody.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), LOOK = 2.7, RUN = 4.3, STAND = 7.6, THROW = 8.05, SHOT = 8.55, LAND = 9.05, HIT = 9.2, SUN = 10.7, BEAT = 0.24, DONE = SUN + 8 * BEAT, BOAT = 13.1, PERCH = 14.7, WINK = 15.5, PUFF = 16.1, END = 19
    clear(stage, [-13, 0.4, 26, 17], 'boat', 'utrost')
    const rows = tall ? ['NORD', 'LAND'] : ['NORDLAND'], MID = 12.9, SIZE = tall ? 1.6 : 1.5, APART = tall ? 1.05 : 1.24, Z = tall ? [3.4, 7] : [3.7]
    const letters = rows.flatMap((word, row) => { const name = spell(word, stage); return [...word].map((c, i) => { const mine = name.strokes.filter((s) => s.letter === i), xs = mine.flatMap((s) => Array.from({ length: 21 }, (_, k) => s.at(k / 20).x)), left = Math.min(...xs), right = Math.max(...xs); return { c, row, mine, left, mid: (left + right) / 2, wide: right - left } }) }).map((l, i) => ({ ...l, i, home: V(MID + l.mid * SIZE * APART, 0, Z[l.row]) }))

    // ---------- the sisters ----------
    const trolls = letters.map(({ mine, left, mid, c, i, home, wide }) => {
      const g = kit.live(root), pts = mine.flatMap((s) => { const n = Math.max(2, Math.ceil(s.long / 0.075)); return Array.from({ length: n + 1 }, (_, k) => { const p = s.at(k / n); return V(p.x - mid, p.y + 0.5, 0) }) }), hat = c === 'O'
      const m = rough(hat ? '#8a5a38' : SKIN[i]), own = m.color.clone(), limb = skin(SKIN[i]), body = new T.Mesh(lump(pts, 0.128, i + 1), m); body.userData.keep = true; body.castShadow = body.receiveShadow = true; g.add(body)
      const face = kit.live(g), hair = skin(HAIR[i]), white = skin('#fffaf0'), black = skin('#241d2b'), nose = skin(hat ? '#8a5a38' : '#d99a7a'), lids: T.Object3D[] = [], eyes: T.Object3D[] = [], arms: T.Object3D[] = []
      if (!hat) {
        const [fx, fy] = FACE[c]; face.position.set(fx + left - mid, fy, 0.13)
        for (const s of [-1, 1]) { kit.ball(face, white.m, 0.062, s * 0.066, 0.05, 0.01, 0.066, 0.045); const e = kit.live(face, s * 0.066, 0.05, 0.05); kit.ball(e, black.m, 0.026, 0, 0, 0, 0.03, 0.014); eyes.push(e); const l = kit.live(face, s * 0.066, 0.05, 0.012); kit.ball(l, limb.m, 0.068, 0, 0, 0, 0.072, 0.056); lids.push(l) }
        kit.ball(face, nose.m, 0.045, 0, -0.03, 0.06, 0.075, 0.06); kit.ball(face, black.m, 0.045, 0, -0.14, 0.012, 0.016, 0.02)
        const top = kit.live(g, fx + left - mid, c === 'A' ? 1.06 : 1.03, 0); for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.5; kit.cone(top, hair.m, 0.045, 0.24 + 0.08 * dice(k, i), 0.08 * Math.sin(a), 0.02, 0.05 * Math.cos(k * 3), 5).rotation.z = -a * 0.75 } for (const s of [-1, 1]) kit.tube(g, hair.m, [[face.position.x + s * 0.1, 1.05, 0.04], [face.position.x + s * 0.2, 0.93, 0.1], [face.position.x + s * 0.19, 0.72, 0.13]], 0.035)
        for (const s of [-1, 1]) { const a = kit.live(g, s < 0 ? -wide / 2 : wide / 2, 0.42, 0.05); kit.tube(a, limb.m, [[0, 0, 0], [s * 0.16, 0.06, 0.03], [s * 0.2, 0.24, 0.05]], 0.045); kit.ball(a, limb.m, 0.065, s * 0.2, 0.28, 0.05); arms.push(a) }
      }
      const foam = kit.live(root); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; kit.ball(foam, '#e6f6fa', 0.05 + 0.03 * dice(k, i), Math.cos(a) * (wide * SIZE * 0.5 + 0.2), 0.01, Math.sin(a) * 0.34, 0.025) }
      return { g, foam, face, lids, eyes, arms, hat, i, home, wide, start: V(-6.4 + i * 0.95, 0, 2.5 + (i % 2 ? 0.75 : -0.6)), stone(k: number, eye = 0) { m.color.copy(own).lerp(hat ? HATSTONE : STONE, k); limb.stone(k); hair.stone(k, MOSS); white.stone(k * (1 - eye)); black.stone(k * (0.75 - 0.75 * eye)); nose.stone(k) } }
    }), hat = trolls[1], last = trolls[7]
    // The hat: a crown with a wide brim. The arrow takes the middle out, and that is how it becomes a letter.
    const felt = skin('#7a4a2c'), band = skin('#c8372d'), plug = kit.live(root), brim = kit.live(hat.g); kit.ball(plug, felt.m, 0.3 * SIZE, 0, 0, 0, 0.43 * SIZE, 0.1 * SIZE); kit.lathe(brim, felt.m, [[0.3, 0.03], [0.56, 0], [0.66, 0.04], [0.56, 0.055], [0.3, 0.09]]).scale.z = 0.62; for (const s of [-1, 1]) kit.tube(brim, band.m, [[-0.47, 0.2, s * 0.02], [-0.3, 0.17, s * 0.15], [0, 0.155, s * 0.17], [0.3, 0.17, s * 0.15], [0.47, 0.2, s * 0.02]], 0.032)

    // ---------- the king, who will miss his hat ----------
    const king = kit.live(root, tall ? MID + 3.2 : last.home.x + 1.9, 0, tall ? 1.6 : 2.7), kskin = skin('#a5a778'), beard = skin('#e9e6dc'), robe = skin('#5b4a6b'), kdark = skin('#241d2b'), kwhite = skin('#fffaf0'), kparts = [kskin, beard, robe, kdark, kwhite]
    kit.lathe(king, robe.m, [[0.8, -0.1], [0.78, 0.4], [0.62, 1.0], [0.36, 1.35], [0, 1.45]], 0, 0, 0, 12); const khead = kit.live(king, 0, 1.6, 0.08); kit.ball(khead, kskin.m, 0.42, 0, 0.1, 0, 0.45, 0.4); kit.ball(khead, kskin.m, 0.12, 0, 0, 0.42, 0.17, 0.16); kit.lathe(khead, beard.m, [[0, -0.95], [0.16, -0.75], [0.33, -0.3], [0.36, -0.02], [0.2, 0.02]], 0, 0, 0.12, 12); for (const s of [-1, 1]) { kit.ball(khead, kwhite.m, 0.09, s * 0.15, 0.17, 0.34, 0.09, 0.07); kit.ball(khead, kdark.m, 0.04, s * 0.14, 0.17, 0.405, 0.045, 0.02); kit.ball(khead, kskin.m, 0.13, s * 0.42, 0.08, 0, 0.16, 0.06); kit.tube(khead, beard.m, [[s * 0.05, 0.3, 0.36], [s * 0.17, 0.35, 0.36], [s * 0.27, 0.27, 0.32]], 0.04) } for (let k = 0; k < 3; k++) kit.tube(khead, beard.m, [[(k - 1) * 0.07, 0.53, 0], [(k - 1) * 0.12, 0.68, 0], [(k - 1) * 0.25 + 0.05, 0.72, 0]], 0.014)
    const karms = [-1, 1].map((s) => { const a = kit.live(king, s * 0.42, 1.15, 0.12); kit.rod(a, robe.m, [0, 0, 0], [s * 0.18, -0.6, 0.12], 0.14); kit.ball(a, kskin.m, 0.15, s * 0.2, -0.68, 0.14); return a })

    // ---------- the horseman, his arrow, and what comes afterwards ----------
    const rider = horseman(kit, root), SPOT = V(hat.home.x - (tall ? 1.2 : 2.9), 0, hat.home.z + (tall ? 5.8 : 2.9)), arrow = kit.live(root); rider.g.scale.setScalar(0.74)
    kit.rod(arrow, '#e9d9b0', [-0.8, 0, 0], [0.2, 0, 0], 0.03); kit.cone(arrow, '#dfe6ea', 0.08, 0.2, 0.2, 0, 0, 6).rotation.z = -Math.PI / 2; for (const a of [0, 2.1, 4.2]) { const f = kit.box(arrow, '#c8372d', 0.22, 0.12, 0.012, -0.7, 0, 0); f.rotation.x = a }
    const tour = kit.boat(root, 0, 0, { len: 1.7, color: '#f4efe2' }); tour.scale.setScalar(0.62); const folk = ['#e2453a', '#e9b23b', '#2f7fc0', '#5b9a4a'].map((c, i) => kit.person(tour, 0.05 + i * 0.17, 0.17, 0.04, { coat: c, hat: i % 2 ? '#2f7fc0' : undefined, size: 0.8, turn: Math.PI })), flash = kit.halo(tour, '#ffffff', 1.6, 0.25, 0.55, 0, { always: true, strength: 0.9 })
    // His father, the mountain Vågakallen in Lofoten: a face where the real one is, that wakes up when there is noise.
    const dad = kit.live(root), brows = kit.live(dad), dadLids = [-1, 1].map((s) => { kit.ball(dad, '#fffaf0', 0.15, s * 0.19, 0.1, 0.1, 0.15, 0.1); kit.ball(dad, '#241d2b', 0.062, s * 0.17, 0.09, 0.2, 0.07, 0.03); kit.ball(brows, '#c9d2d0', 0.17, s * 0.2, 0.3, 0.16, 0.05, 0.08).rotation.z = -s * 0.25; const l = kit.live(dad, s * 0.19, 0.1, 0.105); kit.ball(l, '#7f8689', 0.16, 0, 0, 0, 0.16, 0.105); return l }); kit.ball(dad, '#8f9488', 0.12, 0, -0.06, 0.24, 0.19, 0.15); kit.lathe(dad, '#c9d2d0', [[0, -0.62], [0.12, -0.5], [0.3, -0.2], [0.24, -0.12], [0, -0.1]], 0, 0, 0.12, 9).scale.z = 0.5
    dad.position.set(-13, footing(stage)(-13, 2.7) + 0.62, 2.75)
    const gull = kit.gull(root, 0, 0, 0, 1.5), sun = kit.live(root); kit.ball(sun, kit.lit('#fff0c0'), 1.2); kit.halo(sun, '#ffb35c', 17, 0, 0, 0.5, { always: true, strength: 0.75 })
    const nosed = last.home.clone().add(V((FACE.D[0] - last.wide / 2) * SIZE + 0.02, FACE.D[1] * SIZE - 0.13, 0.52)), p = V(), q = V(), way = V(), centre = hat.home.clone().setY(SIZE * 0.52), bow = V(), from = V(), TUNE = [57, 60, 64, 69, 72, 76, 81, 84]
    const steps = (i: number) => RUN + 0.1 + (7 - i) * 0.1, there = (i: number) => (i ? 6.6 + 0.08 * (7 - i) : STAND)
    const splash = (at: T.Vector3, n = 16) => sparks.burst(at.clone().setY(0.1), { n, colors: ['#ffffff', '#a9ddec'], up: 2.2, speed: 1.4, size: 0.07 })
    const wide = { turn: 0, pitch: tall ? 30 : 17, near: tall ? 0.3 : 0.38, target: [tall ? MID : MID - 0.4, tall ? 0.8 : 0.9, tall ? 4.6 : 2.4] as [number, number, number] }
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 300, to: 700, dur: 2.4, vol: 0.09 })], ...[0.4, 0.9, 1.3, 1.9].map((s, i): Cue => [s, () => { sound.tune(['76:.3 79:.3 83:.5', '79:.3 83:.3 86:.5', '74:.3 78:.3 81:.5', '81:.3 86:.3 90:.5'][i], { bpm: 260, voice: 'wood', vol: 0.1 }); splash(trolls[[2, 4, 3, 5][i]].start, 14) }]),
        ...beat(LOOK, 0.17, 11, (i) => sound.note(i % 3 ? 38 : 43, { voice: 'wood', dur: 0.07, vol: 0.12 + i * 0.01 })), [LOOK + 0.35, () => { sound.glide(900, 420, { dur: 0.5, type: 'sawtooth', vol: 0.05 }) }], [RUN, () => { sound.glide(500, 1250, { dur: 0.45, vol: 0.09 }); sound.glide(420, 1000, { dur: 0.5, vol: 0.07, delay: 0.08 }) }],
        ...beat(RUN + 0.2, 0.2, 16, (i) => { sound.note([45, 52, 48, 52][i % 4], { voice: 'wood', dur: 0.1, vol: 0.18 }); sound.hiss({ from: 1500, to: 600, dur: 0.12, vol: 0.07 }); const o = trolls[[7, 4, 2, 5, 0, 3, 6][i % 7]]; splash(o.g.position, 9) }),
        [STAND, () => sound.glide(90, 190, { dur: 0.85, type: 'sawtooth', vol: 0.05 })], [THROW, () => { sound.glide(140, 90, { dur: 0.3, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 400, to: 1600, dur: 0.8, vol: 0.14 }) }], [SHOT, () => { sound.note(62, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.glide(1400, 700, { dur: 0.6, vol: 0.07 }) }],
        [LAND, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.4 }); splash(hat.home, 40) }], [HIT, () => { sound.note(79, { voice: 'wood', dur: 0.1, vol: 0.3 }); sound.glide(200, 1300, { dur: 0.22, vol: 0.13 }); sparks.burst(centre, { n: 26, colors: ['#7a4a2c', '#8a5a38', '#c8372d'], up: 1.6, speed: 1.8 }) }],
        [SUN - 0.9, () => sound.tune('79:.4 84:.3 84:.3 83:.2 84:1.2', { bpm: 210, voice: 'brass', vol: 0.05 })],
        ...TUNE.map((n, i): Cue => [SUN + i * BEAT, () => { sound.note(n, { voice: 'bell', dur: 1.8, vol: 0.12 }); sound.note(n - 24, { voice: 'wood', dur: 0.12, vol: 0.3 }) }]), chord(sound, DONE, [45, 57, 64, 69, 73, 76], { dur: 3.4, vol: 0.05 }), [DONE, () => sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 })], [DONE + 0.2, () => perform('coastroad')],
        [BOAT + 0.4, () => sound.tune('60:.6 60:1', { bpm: 190, voice: 'brass', vol: 0.06 })], ...[0, 0.3, 0.75].map((d): Cue => [PERCH - 0.5 + d, () => sound.note(98, { voice: 'wood', dur: 0.04, vol: 0.16 })]), [PERCH, () => sound.tune('86:.3 84:.4', { bpm: 280, voice: 'brass', vol: 0.03 })],
        [WINK, () => sound.note(91, { voice: 'glass', dur: 0.3, vol: 0.12 })], [PUFF, () => { sound.hiss({ from: 700, to: 1900, dur: 0.4, vol: 0.2 }); sparks.burst(nosed, { n: 20, colors: ['#ffffff', '#dfe6ea'], up: 1, speed: 1.4, gravity: 0.5 }) }], [PUFF + 0.15, () => sound.tune('88:.2 91:.2 88:.4', { bpm: 320, voice: 'brass', vol: 0.04 })], [PUFF + 0.9, () => sound.note(43, { voice: 'wood', vol: 0.2 })], [PUFF + 1.2, () => sound.complete()],
      ],
      shots: seen(tall, [
        { at: 0, turn: 10, pitch: 15, near: 0.19, high: 0.17, target: [-3.4, 0.9, 2.2] }, { at: LOOK - 0.3, turn: 8, pitch: 15, near: 0.21, high: 0.19, target: [-4, 0.9, 2.2] },
        { at: LOOK + 0.8, turn: 4, pitch: 20, near: 0.29, high: 0.26, target: [-8.8, 0.5, 2.6] }, { at: RUN + 0.2, turn: 2, pitch: 19, near: 0.34, high: 0.28, target: [-1.5, 0.6, 2.6] }, { at: 5.8, turn: 0, pitch: 19, near: 0.4, high: 0.3, target: [7.5, 0.7, 2.6] }, { at: STAND - 0.3, ...wide }, { at: THROW + 0.15, ...wide }, { at: HIT, turn: -3, pitch: 15, near: 0.27, high: 0.28, target: [hat.home.x + 0.6, 1, hat.home.z] }, { at: HIT + 0.8, turn: -2, pitch: 15, near: 0.26, high: 0.28, target: [hat.home.x + 0.6, 1, hat.home.z] },
        { at: SUN - 0.1, ...wide }, { at: PERCH - 0.6, ...wide }, { at: WINK, turn: 6, pitch: 13, near: 0.14, high: 0.13, target: [last.home.x - 0.3, 0.95, last.home.z] }, { at: PUFF + 0.7, turn: 6, pitch: 13, near: 0.145, high: 0.13, target: [last.home.x - 0.3, 0.95, last.home.z] }, { at: PUFF + 2.1, ...wide }, { at: END, ...wide },
      ]),
      light(t) { const d = ramp(t, SUN - 0.8, DONE); return { night: 0.62 * (1 - d) * ramp(t, 0, 0.5), sky: d > 0.3 ? ['#6f8fd0', '#ffc48c'] : ['#2f3f7c', '#8a83b8'], sun: d > 0.3 ? '#ffc48a' : '#a9b8ff', much: hold(t, 0, 0.6, END - 0.8, END) * 0.85 } },
      play(t) {
        for (const o of trolls) {
          const { i, g, foam, home, start, face, lids, eyes, arms } = o, turned = ramp(t, SUN + i * BEAT, SUN + i * BEAT + 0.35), alive = 1 - turned
          const peek = i === 7 ? hold(t, WINK, WINK + 0.12, PUFF + 0.75, PUFF + 0.9) : 0; o.stone(turned, peek)
          if (o.hat) continue
          const a = steps(i), b = there(i), k = ramp(t, a, b), going = hold(t, a, a + 0.2, b - 0.15, b + 0.1), pace = t * 15 + i * 1.7, bath = 1 - ramp(t, LOOK, LOOK + 0.4), scared = ramp(t, LOOK + 0.3, LOOK + 0.6) * alive
          g.position.set(lerp(start.x, home.x, k), 0, lerp(start.z, home.z, k)); g.position.y = -0.42 * bath * (0.6 + 0.4 * Math.sin(t * 2.4 + i * 1.9)) * SIZE * 0.5 - 0.12 * (1 - k) + 0.2 * Math.abs(Math.sin(pace)) * going - 0.05 + 0.3 * hop(t, LOOK + 0.35 + i * 0.03, LOOK + 0.75 + i * 0.03)
          const shiver = scared * (1 - going) * 0.018 * Math.sin(t * 38 + i), lift = 1 + 0.08 * boing(t, b, 16, 5) * alive
          g.rotation.set(0, 0.35 * going + 0.25 * bath * Math.sin(t * 1.5 + i), -0.16 * going + 0.1 * Math.sin(pace) * going + 0.09 * bath * Math.sin(t * 2.6 + i * 2) + shiver, 'YXZ'); g.scale.set(SIZE, SIZE * lift * (1 - 0.05 * hop(t, SUN + i * BEAT, SUN + i * BEAT + 0.35)), SIZE)
          // They look where the trouble is. The last one looks at the gull.
          const lx = t < LOOK ? 0.6 * Math.sin(t * 2 + i) : t < THROW ? -1 : t < SUN - 0.4 ? (home.x > hat.home.x ? -1 : 1) : 0.4 * (1 - turned); eyes.forEach((e, j) => { e.position.x = (j ? 1 : -1) * 0.066 + 0.026 * lx * (i === 7 && t > WINK ? 0 : 1); e.position.y = 0.05 + (i === 7 && peek ? -0.012 : 0) })
          const blink = Math.max(0, Math.sin(t * 1.3 + i * 2.2)) ** 40; lids.forEach((l, j) => { const shut = Math.max(alive * blink, turned) * (j === 1 ? 1 - peek : 1); l.visible = shut > 0.05; l.position.y = 0.05 + 0.05 * (1 - shut) }); face.scale.setScalar(1 + 0.12 * scared)
          arms.forEach((m, j) => { const s = j ? 1 : -1; m.visible = alive > 0.02; m.scale.setScalar(Math.max(0.01, alive * (i > 0 && t > b ? 0.9 : 1))); m.rotation.z = s * (-0.4 + 0.5 * Math.sin(t * 7 + j + i) * bath) + s * 0.5 * Math.sin(pace + j) * going + s * 0.35 * scared })
          foam.position.set(g.position.x, 0.01, g.position.z); foam.scale.setScalar(1 + 0.12 * Math.sin(t * 3 + i) + 0.25 * going)
        }
        // The hat flies from the head of the king to the empty place.
        const fly = part(t, THROW, LAND), on = t < THROW, thump = boing(t, LAND, 22, 6); khead.updateWorldMatrix(true, false); const head = king.position.clone().add(V(0, 2.05, 0.05).multiplyScalar(king.scale.x))
        hat.g.position.lerpVectors(head, hat.home, fly); hat.g.position.y += 1.7 * hop(fly, 0, 1) + (t < LAND ? 0 : -0.04); hat.g.rotation.set(0, 0, on ? 0.06 * Math.sin(t * 2) : -TAU * ramp(fly, 0, 1)); hat.g.scale.set(1, 1, 1).multiplyScalar(lerp(0.9, SIZE, fly)); hat.g.scale.y *= 1 - 0.16 * thump; hat.foam.visible = t > LAND; hat.foam.position.copy(hat.home).setY(0.01); hat.foam.scale.setScalar(pop(part(t, LAND, LAND + 0.4)) || 0.01)
        const out = part(t, HIT, HIT + 0.9), hs = hat.g.scale.x / SIZE; plug.visible = out < 1; plug.position.set(0, 0.52 * hat.g.scale.y, 0).applyEuler(hat.g.rotation).add(hat.g.position); plug.rotation.set(-7 * out, 0, hat.g.rotation.z); plug.position.z -= 5.5 * out; plug.position.y += 1.6 * hop(out, 0, 1) - 1.2 * out * out; plug.scale.setScalar(hs * (1 - 0.35 * out)); const hk = ramp(t, SUN + BEAT, SUN + BEAT + 0.35); felt.stone(hk, HATSTONE); band.stone(hk)
        // The king: first a grip on the brim, then the throw, then a hand on his bare head.
        const grab = hold(t, STAND - 0.3, STAND + 0.1, THROW - 0.05, THROW + 0.1), cast = hold(t, THROW - 0.02, THROW + 0.12, THROW + 0.5, THROW + 0.9), bald = ramp(t, HIT + 0.3, HIT + 0.8), ks = ramp(t, SUN - 0.1, SUN + 0.3); karms[0].rotation.set(0, 0, -2.5 * grab - 1.5 * cast); karms[1].rotation.set(0, 0, 2.95 * bald); khead.rotation.set(0, -0.6 * ramp(t, STAND - 0.6, STAND) + 0.3 * bald, 0.06 * Math.sin(t * 2) * (1 - ks)); kparts.forEach((s) => s.stone(ks)); king.position.y = lerp(-2.9, 0, ramp(t, RUN + 1.4, STAND - 0.5)); king.scale.setScalar(0.95)
        // The horseman comes in from the open sea, pulls up, draws, and shoots.
        const come = part(t, LOOK, STAND - 0.5), k = 1 - (1 - come) ** 1.7, run = hold(t, LOOK, LOOK + 0.1, STAND - 0.9, STAND - 0.4), froze = ramp(t, DONE, DONE + 0.3), rear = ramp(t, SUN + 0.6, DONE), wild = t * 17; from.set(-7.2, 0, 4.2); rider.g.visible = come > 0; rider.g.position.lerpVectors(from, SPOT, k); rider.g.position.y = 0.16 * Math.abs(Math.sin(wild / 2)) * run - 0.1; way.subVectors(SPOT, from); q.subVectors(centre, SPOT)
        const yaw = lerp(Math.atan2(-way.z, way.x), Math.atan2(-q.z, q.x), ramp(t, STAND - 1, STAND - 0.3)); rider.g.rotation.y = yaw; rider.body.rotation.z = 0.12 * Math.sin(wild / 2) * run + 0.62 * rear; rider.body.position.y = 0.78 + 0.16 * rear; rider.neck.rotation.z = 0.12 * Math.sin(wild / 2 + 1) * run + 0.25 * rear; rider.legs.forEach((l, j) => { l.rotation.z = (j < 2 ? 0.75 * Math.sin(wild / 2) : 0.75 * Math.sin(wild / 2 + 2.2)) * run + rear * (j < 2 ? -0.55 : 1.1 + (j - 2) * 0.35) }); rider.cape.rotation.z = -0.35 * run + 0.1 * Math.sin(t * 9) * (1 - froze); rider.pull.position.x = -0.18 * hold(t, STAND, SHOT - 0.1, SHOT - 0.01, SHOT + 0.04); rider.stone(froze)
        rider.g.updateMatrixWorld(true); bow.set(0.1, 0, 0); rider.bow.localToWorld(bow); root.worldToLocal(bow); const a = part(t, SHOT, HIT), past = part(t, HIT, HIT + 0.8), aim = p.subVectors(centre, bow); arrow.visible = t > STAND && past < 1; arrow.position.copy(bow).addScaledVector(aim, a + past * 1.6); if (a === 0) arrow.position.addScaledVector(way.copy(aim).normalize(), -0.18 * ramp(t, STAND, SHOT - 0.1)); arrow.position.y += 0.5 * hop(a, 0, 1); steer(arrow.quaternion, way.copy(aim).setY(aim.y + (a > 0 && a < 1 ? (1 - 2 * a) * 2 : 0)))
        const woke = ramp(t, LOOK - 0.5, LOOK - 0.2) * (1 - ramp(t, SUN + 0.2, SUN + 0.7)), no = hold(t, LOOK + 0.5, LOOK + 0.7, RUN + 0.6, RUN + 0.9); dadLids.forEach((l) => { l.visible = woke < 0.98; l.position.y = 0.1 + 0.14 * woke }); dad.rotation.y = 0.45 * no * Math.sin(t * 9) + 0.1; brows.position.y = -0.05 * no; dad.scale.setScalar(1.75)
        // Afterwards: a boat full of visitors, and a gull that finds the wrong nose.
        const s = part(t, BOAT, END + 0.5), x0 = tall ? 5 : 3.6; tour.visible = t > BOAT; tour.position.set(lerp(x0, x0 + (tall ? 9 : 14), s), 0.02 * Math.sin(t * 2), Z[Z.length - 1] + 1.7); folk.forEach((f, i) => { f.armR.rotation.x = f.armL.rotation.x = -1.5 * hold(t, BOAT + 0.6 + i * 0.1, BOAT + 1 + i * 0.1, PUFF + 2, PUFF + 2.4) }); const snap = [BOAT + 0.9, BOAT + 1.2, BOAT + 1.65, PUFF + 1.9, PUFF + 2.3].some((a) => t > a && t < a + 0.08); flash.visible = snap
        const come2 = ramp(t, PERCH - 1.6, PERCH), gone = part(t, PUFF, PUFF + 1.4); gull.visible = t > PERCH - 1.6 && gone < 1; gull.position.copy(nosed).add(V(0.04 + 4 * (1 - come2) + 3.4 * gone, 0.05 + 1.8 * (1 - come2) + 2.4 * gone, 0.03 + 1.6 * (1 - come2) + 1.5 * gone)); gull.rotation.set(0, gone > 0 ? 0 : Math.PI + 0.35, gone * -9 * (1 - gone)); gull.flap(come2 < 1 || gone > 0 ? t * 24 : 0.35)
        const up = ramp(t, SUN - 0.7, DONE + 1); sun.visible = t > SUN - 0.9; sun.position.set(MID + (tall ? 1 : 3), lerp(-3, tall ? 7 : 4.4, up), -27)
      },
    }
  },
})
const HATSTONE = new T.Color('#a08d80'), MOSS = new T.Color('#7f8f5a')
