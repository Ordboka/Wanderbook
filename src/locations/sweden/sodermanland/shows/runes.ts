import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import { arc, dots, spell, type Stroke } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, band, beat, chord, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, face, limb } from '../../shared'
import { NAME, clear, corner } from '../stage'

export const title = 'The two best rune carvers in the world'
const YAW = 100, RED = '#c2371f', GREY = '#a9aaa6'

export default defineFinale({
  text: 'A thousand years ago two brothers, Håsten and Holmsten, had a boulder at Fyrby carved with runes. The text says, among other things, that nobody on earth knew more about runes than Håsten and Holmsten.',
  source: 'https://en.wikipedia.org/wiki/Fyrby_Runestone',

  // Two boastful brothers carve the name from both ends and meet in the middle. A girl who paints the dragon under it notices something.
  show(stage) {
    const { kit, root, sound, sparks } = stage, C = corner(stage, YAW, 14.35), END = 18.8, CUT = 2.6, MEET = 9.4, SEEN = 11.9, FIX = 14.1, FIXED = 15.6
    clear(stage, C.x, C.z, 9)
    // A flat rock, smoothed by the ice, as high as the highest ground under it.
    const [mx, mz] = [C.x, C.z], a0 = (YAW * Math.PI) / 180, near = (x: number, z: number) => { const dx = x - mx, dz = z - mz, u = dx * Math.cos(a0) - dz * Math.sin(a0), v = dx * Math.sin(a0) + dz * Math.cos(a0); return [u, v] }
    const rock = (x: number, z: number) => { const [u, v] = near(x, z), e = ((u / 7.95) ** 4 + ((v + 0.05) / 2) ** 4) ** 0.25 * (1 + 0.035 * Math.sin(u * 2.3) + 0.03 * Math.sin(u * 5.1 + v)); return 0.33 + 0.02 * Math.sin(u * 0.9) - 0.75 * Math.max(ramp(e, 0.95, 1.16), ramp(Math.hypot(x, z), 16.8, 17.35)) }
    const N = 110, M = 26, spot = (i: number, j: number) => { const [x, z] = C.map((i / N - 0.5) * 18, (j / M - 0.5) * 4.7); return V(x, rock(x, z), z) }, tri: number[] = []
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const [p, q, r, u] = [spot(i, j), spot(i + 1, j), spot(i, j + 1), spot(i + 1, j + 1)]; for (const f of [[p, r, q], [q, r, u]]) if (f.some((v) => v.y > -0.2)) tri.push(...f.flatMap((v) => v.toArray())) }
    const slab = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tri, 3)); slab.computeVertexNormals(); kit.mesh(root, slab, GREY).receiveShadow = true
    const top = (x: number, z: number) => rock(x, z), own: Parameters<typeof spell>[2] = {
      D: [0.68, (p) => [arc(p([0, 0], [0, 1], [0.24, 1]), 0.24, 0.5, 0.44, 0.5, 90, -90).lineTo(0, 0) as T.Path]],
      // Three cuts, so that the middle one can go wrong.
      N: [0.66, (p) => [p([0, 0], [0, 1]), p([0, 1], [0.66, 0]), p([0.66, 0], [0.66, 1])]],
    }
    const name = onLand(stage, NAME, top, { at: [mx - Math.sin(a0) * 0.35, mz - Math.cos(a0) * 0.35], wide: 13.2, yaw: YAW, own }), { strokes, put } = name, WRONG = 7
    const middle = (s: Stroke) => s.at(0.5).x, wrong = strokes.filter((s) => s.letter === WRONG)[1], mx1 = middle(wrong), flip: Stroke = { ...wrong, at: (k) => { const v = wrong.at(1 - k); v.x = 2 * mx1 - v.x; return v }, way: (k) => { const v = wrong.way(1 - k); v.y = -v.y; return v } }
    const left = strokes.filter((s) => s.letter < 6), right: Stroke[] = []; for (let l = 11; l > 5; l--) right.push(...strokes.filter((s) => s.letter === l).reverse().map((s) => (s === wrong ? flip : s)).map((s): Stroke => ({ ...s, at: (k) => s.at(1 - k), way: (k) => s.way(1 - k).negate() })))
    const paint = new T.MeshStandardMaterial({ color: RED, roughness: 0.75 }), wet = new T.MeshStandardMaterial({ color: '#e0472a', roughness: 0.45 }), edge = new T.MeshStandardMaterial({ color: '#6d6a64', roughness: 1 }), over = new T.MeshStandardMaterial({ color: GREY, roughness: 1 })
    const flat = (x: number, y: number, z = 0) => put(x, y, z), one = pen(left, 0.3), two = pen(right, 0.3), bad = right.findIndex((s) => s.letter === WRONG && Math.abs(s.at(0).x - s.at(1).x) > 0.3), lines = [one, two].map((p, i) => ({ p, groove: band(root, [left, right][i], p.starts, edge, { half: 0.086, z: 0.006, put: flat }), red: band(root, [left, right][i], p.starts, paint, { half: 0.062, z: 0.012, put: flat }) }))
    const badGone = band(root, [right[bad]], [0], over, { half: 0.094, z: 0.017, put: flat }), good = pen([wrong]), goodRed = band(root, [wrong], [0], wet, { half: 0.062, z: 0.022, put: flat }), goodEdge = band(root, [wrong], [0], edge, { half: 0.086, z: 0.019, put: flat }), legs = band(root, strokes.filter((s) => s.letter === WRONG && s !== wrong), [0, 0], edge, { half: 0.086, z: 0.0185, put: flat }), posts = band(root, strokes.filter((s) => s.letter === WRONG && s !== wrong), [0, 0], paint, { half: 0.062, z: 0.0235, put: flat })

    // ---------- the dragon under the name, with a row of runes in it ----------
    const HALF = name.wide / 2, DY = -0.96, dragon: Stroke = (() => { const c = new T.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => V(-HALF + 0.35 + (i / 40) * (name.wide - 0.55), DY + 0.1 * Math.sin(i * 0.94)))); c.arcLengthDivisions = 400; const long = c.getLength(); return { letter: 0, long, at: (k) => { const v = c.getPointAt(k); return new T.Vector2(v.x, v.y) }, way: (k) => { const v = c.getTangentAt(k); return new T.Vector2(v.x, v.y) } } })()
    const skin = band(root, [dragon], [0], paint, { half: 0.12, z: 0.008, step: 0.05, put: flat }), belly = band(root, [dragon], [0], new T.MeshStandardMaterial({ color: '#d8d3c6', roughness: 1 }), { half: 0.088, z: 0.013, step: 0.05, put: flat })
    // Made-up strokes that look like runes from a distance. They do not say anything.
    const marks = dots([dragon], 0.17).map((d, i) => { const n = V(-Math.sin(d.turn), Math.cos(d.turn)), t = V(Math.cos(d.turn), Math.sin(d.turn)), o = kit.live(root), line = (a: [number, number], b: [number, number]) => { const [p, q] = [a, b].map(([u, v]) => put(d.x + t.x * u + n.x * v, d.y + t.y * u + n.y * v, 0.02)); kit.rod(o, RED, p.toArray(), q.toArray(), 0.011) }; line([0, -0.06], [0, 0.06]); const k = i % 5; if (k !== 2) line([0, k > 2 ? 0.055 : 0.01], [k % 2 ? 0.045 : -0.045, k > 2 ? 0.015 : 0.045]); if (k === 1 || k === 4) line([0, -0.05], [0.045, -0.015]); return { o, x: d.x } })
    const headAt = dragon.at(0), head = kit.live(root), hp = (pts: [number, number][], c: string, z: number) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), g = new T.ShapeGeometry(s), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const v = put(headAt.x + at.getX(i), headAt.y + at.getY(i), z); at.setXYZ(i, v.x, v.y, v.z) } g.computeVertexNormals(); const m = kit.mesh(head, g, new T.MeshStandardMaterial({ color: c, roughness: 0.8, side: T.DoubleSide })); return m }
    hp([[0.06, 0.12], [-0.12, 0.2], [-0.3, 0.16], [-0.46, 0.04], [-0.44, -0.02], [-0.26, 0.0], [-0.44, -0.1], [-0.38, -0.16], [-0.16, -0.12], [0.06, -0.12]], RED, 0.024); hp([[-0.04, 0.17], [0.12, 0.34], [0.05, 0.13]], RED, 0.022); hp(Array.from({ length: 12 }, (_, i) => [-0.17 + 0.045 * Math.cos(i * 0.52), 0.075 + 0.045 * Math.sin(i * 0.52)]), '#f4efe2', 0.03); hp(Array.from({ length: 10 }, (_, i) => [-0.18 + 0.02 * Math.cos(i * 0.63), 0.075 + 0.02 * Math.sin(i * 0.63)]), '#241d2b', 0.034)

    // ---------- the brothers, and the girl with the paint ----------
    const S = 0.66, tunic = ['#3f6a8f', '#c49a3c'], men = tunic.map((c, i) => { const d = doll(kit, root, c, { hair: i ? '#8a4a2a' : '#d9a94e', trousers: ['#6b5a44', '#4a4650'][i] }), arms = [-1, 1].map((s) => limb(kit, d, c, s)); kit.ball(d, i ? '#8a4a2a' : '#d9a94e', 0.062, 0, 0.375, 0.055, 0.085, 0.045); kit.box(d, '#5a3a2a', 0.2, 0.025, 0.17, 0, 0.17, 0); kit.box(arms[0], '#8d969c', 0.018, 0.13, 0.018, -0.02, -0.3, 0); const m = kit.live(arms[1], 0.02, -0.19, 0); kit.rod(m, '#8a6a4c', [0, 0, -0.03], [0, 0, 0.13], 0.011); kit.box(m, '#6f747c', 0.05, 0.05, 0.08, 0, -0.025, 0.13); return { d, arms } })
    const girl = doll(kit, root, '#5f9a6a', { hair: '#e8cf80', skirt: '#5f9a6a' }), ga = [-1, 1].map((s) => limb(kit, girl, '#5f9a6a', s)), G = 0.5; for (const s of [-1, 1]) kit.ball(girl, '#e8cf80', 0.026, s * 0.085, 0.37, -0.02, 0.07)
    const brush = kit.live(ga[1], 0.02, -0.19, 0); kit.rod(brush, '#8a6a4c', [0, 0, 0], [0, -0.16, 0], 0.01); kit.box(brush, RED, 0.035, 0.05, 0.03, 0, -0.2, 0); const pot = kit.live(ga[0], -0.02, -0.27, 0); kit.disk(pot, '#6b4a35', 0.045, 0.07); kit.disk(pot, RED, 0.038, 0.006, 0, 0.068, 0)
    const c0 = wrong.at(0.5), START = left[0].at(0), w = V(), b = V(), a = V(), turn = (d: T.Object3D, x: number, y: number) => { const u = put(x, y, 0, b).sub(put(0, 0, 0, a)); face(d, u.x, u.z) }, stand = (d: T.Object3D, x: number, y: number, up = 0) => { put(x, y, 0, d.position); d.position.y += up }
    // Where they end up: back to back, just under the middle, with their arms folded.
    const mid = (strokes.filter((s) => s.letter === 5).reduce((m, s) => Math.max(m, s.at(1).x), -9) + 0.13), POSE = [V(mid - 0.2, -0.66), V(mid + 0.17, -0.66)], endOf = [one.at(one.long), two.at(two.long)], k0 = (t: number) => pace(t, CUT, MEET, 0.05)
    const heart = put(mid + 0.4, -0.2), wide = { turn: YAW - 8, pitch: 48, near: 0.43, target: C.point(0, 0.2, 0.15) }, start = put(START.x + 0.35, START.y + 0.15), GIRL0 = -HALF + 0.35, GIRL1 = HALF - 0.2
    return {
      seconds: END,
      cues: [
        [0.4, () => sound.tune('48:.5 55:.5 60:1.5', { bpm: 200, voice: 'brass', vol: 0.09 })], [1.35, () => sound.tune('50:.5 57:.5 62:1.5', { bpm: 200, voice: 'brass', vol: 0.09 })],
        // Two hammers that never quite agree.
        ...beat(CUT, 0.17, 40, (i) => { sound.note([79, 79, 84, 79][i % 4], { voice: 'bell', dur: 0.05, vol: 0.05 }); sound.note([76, 74, 76, 72][i % 4], { voice: 'bell', dur: 0.05, vol: 0.045, delay: 0.085 }) }), ...beat(CUT, 0.34, 20, (i) => sound.note([38, 45, 43, 45][i % 4], { voice: 'wood', dur: 0.2, vol: 0.14 })), ...beat(CUT, 0.25, 27, (i) => { const t = CUT + i * 0.25; for (const { p: l } of lines) sparks.burst(l.at(k0(t) * l.long, V()).x ? put(l.at(k0(t) * l.long).x, l.at(k0(t) * l.long).y, 0.05) : heart, { n: 3, colors: ['#c9cac6', '#8d8e8a'], up: 1.2, speed: 0.8, size: 0.03 }) }),
        [MEET + 0.05, () => sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.3 })], [MEET + 0.7, () => sound.tune('60:.5 60:.25 60:.25 67:2', { bpm: 190, voice: 'brass', vol: 0.1 })], chord(sound, MEET + 1.3, [48, 55, 60, 64], { dur: 1 }),
        [SEEN, () => sound.tune('79:.5 78:1', { bpm: 200, voice: 'glass', vol: 0.12 })], [SEEN + 0.9, () => sound.glide(330, 200, { dur: 0.6, vol: 0.08 })], [SEEN + 1.5, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.25 })],
        [FIX - 0.35, () => sound.hiss({ from: 900, to: 400, dur: 0.35, vol: 0.09 })], ...beat(FIX + 0.1, 0.19, 7, (i) => { sound.note([79, 79, 84, 79, 79, 84, 91][i], { voice: 'bell', dur: 0.08, vol: 0.09 }); const v = wrong.at(part(i, 0, 7)); sparks.burst(put(v.x, v.y, 0.05), { n: 4, colors: ['#c9cac6', '#e0472a'], up: 1.2, speed: 0.6, size: 0.026 }) }), [FIXED + 0.2, () => sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 230, voice: 'brass', vol: 0.09 })], chord(sound, FIXED + 0.9, [48, 55, 60, 64, 67, 72], { dur: 2.2 }),
      ],
      shots: [
        { at: 0, turn: YAW - 4, pitch: 22, near: 0.085, target: [start.x, 0.62, start.z] }, { at: 2.7, turn: YAW - 8, pitch: 24, near: 0.085, target: [start.x, 0.62, start.z] }, { at: 4.7, ...wide }, { at: MEET + 0.9, ...wide }, { at: SEEN - 0.35, turn: YAW - 6, pitch: 33, near: 0.1, target: [heart.x, 0.5, heart.z] }, { at: FIXED + 0.5, turn: YAW - 10, pitch: 30, near: 0.1, target: [heart.x, 0.5, heart.z] }, { at: END - 1.2, ...wide, near: 0.42 }, { at: END, ...wide, near: 0.42 },
      ],
      light: (t) => ({ night: 0.12, sky: ['#7d86c8', '#ffc896'], sun: '#ffb878', much: 0.9 * hold(t, 0, 1, END - 0.6, END) }),
      play(t) {
        const k = k0(t); lines.forEach(({ p: l, groove, red }) => { groove.shown(k * l.long); red.shown(k * l.long - 0.04) })
        men.forEach(({ d, arms }, i) => {
          const l = lines[i].p, side = i ? 1 : -1, busy = t > CUT && t < MEET, far = k * l.long, on = l.down(far), gone = ramp(t, MEET + 0.1, MEET + 0.6)
          if (t <= MEET) { l.at(far, w); stand(d, w.x + (i ? 0.13 : -0.13), w.y + 0.02, busy && !on ? 0.05 : busy ? 0.015 * Math.abs(Math.sin(t * 18)) : 0); if (t < CUT) { const m = part(t, CUT - 0.5, CUT); stand(d, i ? w.x + 0.13 : lerp(START.x - 0.05, w.x - 0.13, m), i ? w.y : w.y + 0.02) } } else stand(d, lerp(endOf[i].x + (i ? 0.13 : -0.13), POSE[i].x, gone), lerp(endOf[i].y, POSE[i].y, gone), 0.1 * hop(t, MEET + 0.1, MEET + 0.6))
          // The other one is far away at first, so his brother introduces both of them. He starts beside him and runs over.
          if (i && t < CUT) { const m = part(t, 1.9, CUT + 0.05); stand(d, lerp(START.x + 0.5, l.at(0).x, m), lerp(START.y + 0.02, l.at(0).y - 0.3 * hop(m, 0, 1), m), 0.05 * Math.abs(Math.sin(t * 16)) * (m > 0 ? 1 : 0)) }
          d.scale.setScalar(S); d.rotation.x = busy ? 0.42 : 0; d.rotation.order = 'YXZ'; if (busy) turn(d, i ? -0.8 : 0.8, -0.55); else if (t < CUT) (i && t > 1.9 ? turn(d, 1, 0) : turn(d, i ? -0.25 : 0.25, -1)); else { const look = i ? hold(t, SEEN + 0.35, SEEN + 0.6, FIXED + 0.6, FIXED + 0.9) : hold(t, SEEN + 0.7, SEEN + 0.95, FIXED + 0.6, FIXED + 0.9); turn(d, lerp(side * 0.55, 0.62, look), lerp(-1, i ? 1.1 : 0.55, look)) }
          const boast = i ? hold(t, 1.2, 1.4, 1.85, 2) : hold(t, 0.4, 0.6, 1.2, 1.4), fold = hold(t, MEET + 0.6, MEET + 0.9, SEEN + (i ? 0.9 : 1.4), SEEN + (i ? 1.1 : 1.7)), tap = busy && on ? Math.abs(Math.sin(t * 18.5 + i)) : 0, slap = i ? hold(t, SEEN + 1.3, SEEN + 1.5, FIX + 0.4, FIX + 0.7) : 0, cheer = hold(t, FIXED + 0.6, FIXED + 0.85, END, END + 1)
          arms[0].rotation.set(busy ? -0.75 : -1.25 * fold - 2.7 * cheer, 0, 0.35 * fold); arms[1].rotation.set(busy ? -1.5 + 0.75 * tap : -2.8 * boast - 1.35 * fold - 2.75 * slap - 2.7 * cheer, 0, -0.35 * fold - 0.3 * slap); if (cheer) d.position.y += 0.07 * Math.abs(Math.sin(t * 9 + i)); if (slap) d.rotation.x = 0.2 * slap
        })
        // She paints the whole dragon while they do the letters, and walks back to look.
        const run = ramp(t, CUT + 0.4, MEET + 0.3), gx = lerp(GIRL0, GIRL1, run), back = ramp(t, MEET + 0.5, SEEN - 0.35), drawn = part(gx, GIRL0, GIRL1); skin.shown(drawn * dragon.long); belly.shown(drawn * dragon.long - 0.06); marks.forEach(({ o, x }) => { o.visible = x < gx - 0.06 && t > CUT }); head.visible = t > CUT + 0.3
        const at0 = [c0.x + 0.6, -0.62], fix = part(t, FIX, FIXED), busy = t > FIX && t < FIXED, go = ramp(t, SEEN + 1.6, FIX - 0.45), gs = wrong.at(fix)
        if (t < MEET + 0.5) stand(girl, gx + 0.1, DY + 0.24, run > 0 && run < 1 ? 0.03 * Math.abs(Math.sin(t * 15)) : 0); else if (t < SEEN + 1.6) stand(girl, lerp(GIRL1 + 0.1, at0[0], back), lerp(DY + 0.24, at0[1], back), back < 1 ? 0.03 * Math.abs(Math.sin(t * 15)) : 0.07 * hop(t, SEEN, SEEN + 0.25)); else if (t < FIX) stand(girl, lerp(at0[0], c0.x - 0.12, go), lerp(at0[1], 0.4, go), 0.03 * Math.abs(Math.sin(t * 15))); else if (t < FIXED + 0.05) stand(girl, gs.x - 0.15, gs.y + 0.02); else { const h = ramp(t, FIXED + 0.05, FIXED + 0.6); stand(girl, lerp(gs.x - 0.15, c0.x + 0.0, h), lerp(gs.y, -0.66, h), 0.06 * hop(h, 0, 1)) }
        girl.scale.setScalar(G); if (t < MEET + 0.5) turn(girl, 1, -0.5); else if (t < SEEN - 0.35) turn(girl, -1, 0.05); else if (t < SEEN + 1.6) turn(girl, -0.75, t < SEEN + 0.2 ? 0.9 : 0.75); else if (t < FIX) turn(girl, -0.5, 1); else if (busy) turn(girl, 0.7, -0.7); else turn(girl, 0, -1)
        // She has seen how it is done: arms folded, chin up.
        const point = hold(t, SEEN, SEEN + 0.2, SEEN + 1.5, SEEN + 1.7), proud = ramp(t, FIXED + 0.5, FIXED + 0.8), work = run > 0 && run < 1 ? 1 : 0; ga[1].rotation.set(-0.9 * work + 0.2 * work * Math.sin(t * 15) - 1.75 * point - (busy ? 1.2 - 0.6 * Math.abs(Math.sin(t * 16.5)) : 0) - 1.3 * proud, 0, -0.35 * proud); ga[0].rotation.set(-0.3 - 1.0 * proud - (busy ? 0.5 : 0), 0, 0.35 * proud); girl.rotation.x = busy ? 0.3 : -0.1 * proud; pot.visible = brush.visible = proud < 0.5
        const wipe = part(t, FIX - 0.4, FIX); badGone.shown(wipe * wrong.long); posts.shown(wipe > 0 ? 9 : 0); legs.shown(wipe > 0 ? 9 : 0); goodEdge.shown(fix * good.long); goodRed.shown(fix * good.long - 0.03)
      },
    }
  },
})
