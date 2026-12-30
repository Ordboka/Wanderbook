import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { Stroke } from '@/engine/letters'
import { SUNRISE, defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { limb } from '../../shared'
import { ground } from '../ground'
import { birch, moose } from '../models'
import { clearSky, dotted, hill } from '../stage'

export const title = 'A moose has its portrait made'
const MID: [number, number] = [2, -6.2], LEVEL = 1.95, ART: [number, number] = [2.2, -4.6]

/** Somebody from the Stone Age, in a plain hide coat. Kneels, faces +z. */
function carver(kit: Kit, p: T.Object3D, coat: string, hair: string) {
  const g = kit.live(p), skin = '#d9a37c'
  for (const s of [-1, 1]) { kit.rod(g, coat, [s * 0.05, 0.05, 0.02], [s * 0.06, 0.04, 0.13], 0.045); kit.rod(g, skin, [s * 0.06, 0.03, 0.12], [s * 0.06, 0.02, -0.03], 0.03) }
  const top = kit.live(g, 0, 0.05, 0); kit.lathe(top, coat, [[0, 0], [0.12, 0], [0.105, 0.1], [0.075, 0.2], [0, 0.23]], 0, 0, 0, 10); kit.ring(top, '#7d5a3a', 0.085, 0.022, 0, 0.19, 0).rotation.x = Math.PI / 2
  const head = kit.live(top, 0, 0.29, 0); kit.ball(head, skin, 0.09); kit.ball(head, hair, 0.1, 0, 0.022, -0.025, 0.085); kit.ball(head, hair, 0.06, 0, -0.05, -0.05, 0.08); for (const s of [-1, 1]) kit.ball(head, '#241d2b', 0.012, s * 0.034, 0.01, 0.084)
  const arms = [-1, 1].map((s) => { const a = limb(kit, top, coat, s, 0.17, skin); a.position.y = 0.175; return a }); kit.ball(arms[1], '#5b5f66', 0.045, 0.02, -0.215, 0.015, 0.04, 0.055)
  return Object.assign(g, { top, head, arms })
}
/** Lines through points, as strokes that a band can follow. */
const strokes = (lines: [number, number][][]): Stroke[] => lines.map((pts, letter) => { const c = new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))); return { letter, long: c.getLength(), at: (k) => c.getPointAt(k), way: (k) => c.getTangentAt(k) } })
// In the manner of the old ones: a line for the animal, and what may be its insides.
const LOOKS = strokes([
  [[-0.95, 0.42], [-0.72, 0.52], [-0.3, 0.5], [0.1, 0.66], [0.38, 0.66], [0.56, 0.74], [0.68, 0.72], [0.98, 0.5], [1.0, 0.38], [0.84, 0.38], [0.64, 0.44], [0.52, 0.36], [0.46, 0.12], [0.4, -0.02]],
  [[0.4, -0.02], [0.44, -0.4], [0.4, -0.75]], [[0.22, -0.06], [0.24, -0.4], [0.2, -0.75]], [[0.22, -0.06], [-0.1, -0.1], [-0.46, -0.02]], [[-0.46, -0.02], [-0.44, -0.4], [-0.52, -0.75]], [[-0.66, 0.02], [-0.68, -0.38], [-0.76, -0.75]], [[-0.66, 0.02], [-0.86, 0.18], [-0.95, 0.42]], [[0.56, 0.74], [0.5, 0.92], [0.42, 1.0]], [[0.66, 0.74], [0.66, 0.94], [0.6, 1.04]],
]), INSIDE = strokes([[[0.84, 0.46], [0.5, 0.52], [0.24, 0.36]], [[0.24, 0.36], [0.12, 0.44], [0.0, 0.3], [0.12, 0.14], [0.24, 0.24], [0.24, 0.36]], [[0.0, 0.3], [-0.2, 0.38], [-0.3, 0.12], [-0.46, 0.34], [-0.58, 0.14]]])

export default defineFinale({
  text: 'At Glösa, on flat rock beside a stream, people carved about 45 moose and other hoofed animals some 5,000 years ago. Many have lines inside them, which may be their insides. The first person to write about them did so in 1685, so the artists waited a while for a review.',
  source: 'https://sv.wikipedia.org/wiki/Gl%C3%B6sa',

  // A moose sits for its portrait. The workshop is so pleased that it goes on with the name, eight letters at once, tap by tap. Then the paint comes, and the model comes to see what they have made of it.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(); clearSky(stage)
    const DRAWN = 3.6, GO = 4.4, DONE = 10.6, RED = 11.1, WET = 13.2, LOOK = 14.6, FEE = 16.9, END = 19.3
    const rock = hill(root, new T.MeshStandardMaterial({ color: '#a7a2a3', roughness: 0.8, flatShading: true }), land.floor, { at: MID, wide: 12, deep: 6.4, edge: 0.82, top: (x, z) => LEVEL + 0.16 * (MID[1] - z) * 0.5 + 0.05 * Math.sin(x * 0.9 + 1) + 0.03 * Math.sin(z * 2.2 + x) }), floor = (x: number, z: number) => rock.floor(x, z) + 0.02
    const name = onLand(stage, 'JÄMTLAND', floor, { at: [MID[0], MID[1] - 0.75], wide: 9 }), put = (x: number, y: number, z: number) => name.put(x, y, z), A = 0.72, art = (x: number, y: number, z = 0, out = V()) => { out.set(ART[0] + x * A, 0, ART[1] - y * A); return out.setY(floor(out.x, out.z) + z) }
    // Fresh dust in the groove first, paint later.
    const dust = new T.MeshStandardMaterial({ color: '#ece6dc', side: T.DoubleSide }), paint = new T.MeshStandardMaterial({ color: '#b3261a', roughness: 0.55, side: T.DoubleSide }), { lines, dots } = dotted(name.strokes)
    const groups = Array.from({ length: 8 }, (_, i) => { const own = [...lines, ...dots].filter((s) => s.letter === i); let sum = 0; const starts = own.map((s) => { const a = sum; sum += s.long; return a }); return { own, starts, long: sum, pale: band(root, own, starts, dust, { half: 0.06, z: 0.008, put }), red: band(root, own, starts, paint, { half: 0.072, z: 0.016, put }) } })
    const all = [...LOOKS, ...INSIDE]; let sum = 0; const from = all.map((s) => { const a = sum; sum += s.long; return a }), flat = (x: number, y: number, z: number) => art(x, y, z), ART_LONG = sum, sketch = band(root, all, from, dust, { half: 0.03, z: 0.012, put: flat }), fill = band(root, all, from, paint, { half: 0.036, z: 0.02, put: flat })

    const COATS = ['#a9815a', '#8c6a4a', '#b8956a', '#7a5c44'], HAIR = ['#3b2a22', '#6d4630', '#a8763f', '#2a2226'], master = carver(kit, root, '#c09a6a', '#8d8a86'), beard = kit.ball(master.head, '#b9b4ac', 0.065, 0, -0.06, 0.055, 0.075); beard.name = 'beard'
    const team = groups.map((_, i) => { const g = carver(kit, root, COATS[i % 4], HAIR[(i * 3) % 4]); return g })
    const model = moose(kit, root, 1.12), stick = kit.live(root); { const b = birch(kit, stick, 0, 0, 0, 0.4, 1); b.rotation.x = 0.9 }
    // Two with the paint, in troughs of wood.
    const pots = [0, 1].map((i) => { const g = kit.live(root), d = carver(kit, g, ['#9a7450', '#b08a5e'][i], HAIR[i * 2]); for (const s of [-1, 1]) kit.rod(g, '#d9a37c', [s * 0.05, 0.06, 0], [s * 0.05, -0.16, 0], 0.036); const b = kit.live(g, 0, 0.16, 0.24); kit.lathe(b, '#6e4b33', [[0, 0], [0.1, 0], [0.14, 0.12], [0.12, 0.12], [0.09, 0.03]], 0, 0, 0, 14); const lid = kit.disk(b, '#b3261a', 0.115, 0.01, 0, 0.09, 0, 0.115, 14); return { g, d, b, lid } })
    const chips = crowd(root, mould((g) => kit.box(g, '#e6dfd4', 0.045, 0.03, 0.035)), 72), splash = crowd(root, mould((g) => kit.ball(g, '#b3261a', 0.045)), 60)
    // The stream, and what grows around the rock.
    const wood = kit.live(root); for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, r = 0.95 + 0.05 * dice(i, 1), x = MID[0] + Math.cos(a) * r * 6, z = MID[1] + Math.sin(a) * r * 3.2; if (z > MID[1] + 1 && Math.abs(x - MID[0]) < 4) continue; if (i % 3) kit.spruce(wood, x, z, 0.46 + 0.2 * dice(i, 2), floor(x, z) - 0.05, { color: ['#2a5a45', '#336449'][i % 2] }); else birch(kit, wood, x, floor(x, z) - 0.05, z, 0.5 + 0.12 * dice(i, 3), i) }
    for (let i = 0; i < 26; i++) { const a = dice(i, 7) * TAU, r = 0.76 + 0.07 * dice(i, 8), x = MID[0] + Math.cos(a) * r * 6, z = MID[1] + Math.sin(a) * r * 3.2; kit.ball(wood, ['#99a088', '#b9b39c', '#8d957f'][i % 3], 0.08 + 0.09 * dice(i, 9), x, floor(x, z) - 0.005, z, 0.02) }

    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), at = (own: Stroke[], starts: number[], d: number, out: T.Vector3) => { let i = starts.length - 1; while (i > 0 && starts[i] > d) i--; const v = own[i].at(Math.min(1, (d - starts[i]) / own[i].long)); return out.set(v.x, v.y, 0) }
    const hitAt = (t: number, i: number) => t * (2.6 + 0.35 * (i % 3)) + i * 0.37, knock = (t: number, i: number) => { const k = hitAt(t, i) % 1; return k < 0.7 ? Math.sin((k / 0.7) * Math.PI * 0.5) : 1 - (k - 0.7) / 0.3 }, share = (t: number, i: number) => part(t, GO + 0.1 * i, DONE - 0.5 + 0.06 * i), done = (t: number) => part(t, 0.3, DRAWN - 0.25) * ART_LONG
    // Everybody has a stone of a different size, so that together they play something.
    const STONES = [57, 60, 64, 67, 69, 72, 76, 79], taps: Cue[] = STONES.flatMap((n, i): Cue[] => { const out: Cue[] = [], v = 2.6 + 0.35 * (i % 3); for (let k = Math.ceil(hitAt(GO, i)); ; k++) { const t = (k - i * 0.37) / v; if (t > DONE - 0.45 + 0.06 * i) break; out.push([t, () => sound.note(n, { voice: 'wood', dur: 0.09, vol: 0.075 })]) } return out })
    const POSE = V(ART[0] + 2.0, 0, ART[1] - 0.05), SEE = V(ART[0] + 1.62, 0, ART[1] + 0.05), HOME = V(ART[0] - 0.95, 0, ART[1] + 0.35), sit = (v: T.Vector3) => v.setY(floor(v.x, v.z)); [POSE, SEE, HOME].forEach(sit)
    return {
      seconds: END,
      cues: [
        ...beat(0.35, 0.26, 12, (i) => sound.note([64, 64, 67, 64, 69, 64, 67, 72, 64, 67, 69, 76][i], { voice: 'wood', dur: 0.1, vol: 0.15 })), [DRAWN, () => sound.tune('69:.5 76:1', { bpm: 210, voice: 'wood', vol: 0.12 })], ...taps, ...beat(GO, 1.6, 4, (i) => [[45, 52], [43, 50], [48, 55], [45, 52]][i].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.6, vol: 0.035 }))),
        [DONE + 0.2, () => sound.note(45, { voice: 'wood', dur: 0.4, vol: 0.3 })],
        [RED, () => { sound.hiss({ from: 1200, to: 350, dur: WET - RED, vol: 0.2 }); sound.glide(150, 420, { dur: WET - RED, vol: 0.05 }) }], ...beat(RED + 0.1, 0.24, 8, (i) => sound.note(STONES[i], { voice: 'glass', dur: 0.8, vol: 0.09 })), chord(sound, WET, [45, 57, 60, 64, 69], { dur: 1.6 }),
        ...beat(WET + 0.35, 0.3, 4, () => sound.note(40, { voice: 'wood', dur: 0.12, vol: 0.18 })), [LOOK + 0.3, () => sound.glide(190, 260, { dur: 0.35, vol: 0.09, type: 'sawtooth' })], [LOOK + 1.15, () => sound.tune('57:1 56:1', { bpm: 150, voice: 'brass', vol: 0.07 })], [LOOK + 1.95, () => { sound.hiss({ from: 700, to: 250, dur: 0.45, vol: 0.24 }); sound.glide(120, 65, { dur: 0.5, vol: 0.14, type: 'sawtooth' }) }],
        ...beat(FEE + 0.55, 0.2, 5, () => sound.hiss({ from: 2000, to: 1300, dur: 0.09, vol: 0.11 })), [FEE + 0.6, () => sound.tune('69:.5 72:.5 76:.5 81:2', { bpm: 210, voice: 'wood', vol: 0.12 })], chord(sound, FEE + 1.1, [45, 57, 61, 64, 69], { dur: 1.8 }),
      ],
      shots: [
        { at: 0, turn: 4, pitch: 26, near: 0.085, target: [ART[0] + 0.75, LEVEL + 0.35, ART[1]] }, { at: DRAWN, turn: -2, pitch: 30, near: 0.08, target: [ART[0] + 0.75, LEVEL + 0.3, ART[1]] }, { at: GO + 0.9, turn: -14, pitch: 28, near: 0.115, target: [-0.6, LEVEL + 0.2, -6.4] }, { at: 7.4, turn: -8, pitch: 34, near: 0.15, target: [2.4, LEVEL + 0.1, -6.5] }, { at: DONE - 0.7, turn: -6, pitch: 47, near: 0.29, target: [2.1, 1.7, -6] }, { at: WET + 0.3, turn: -6, pitch: 47, near: 0.29, target: [2.1, 1.7, -6] },
        { at: LOOK, turn: 0, pitch: 27, near: 0.085, target: [ART[0] + 0.65, LEVEL + 0.35, ART[1]] }, { at: FEE + 0.6, turn: -3, pitch: 27, near: 0.08, target: [ART[0] + 0.55, LEVEL + 0.35, ART[1]] }, { at: FEE + 1.7, turn: -6, pitch: 47, near: 0.29, target: [2.1, 1.7, -5.9] }, { at: END, turn: -6, pitch: 46, near: 0.29, target: [2.1, 1.7, -5.9] },
      ],
      light: (t) => ({ night: 0, ...SUNRISE, much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        rock.spread(t > 0 && t < END ? 1 : 0); const d = done(t), wash = lerp(-5.2, 5.2, part(t, RED + 0.2, WET)), low = (own: Stroke[]) => own[0].at(0.5).x * name.size
        sketch.shown(t > 0.3 ? d : -1); fill.shown(part(t, RED + 0.7, WET) * ART_LONG * (t > RED + 0.7 ? 1 : 0) - (t > RED + 0.7 ? 0 : 1))
        groups.forEach(({ own, starts, long, pale, red }, i) => {
          const k = share(t, i), g = team[i], x = Math.min(long, k * long); pale.shown(k > 0 ? x : -1); const r = part(wash, low(own) - 0.5, low(own) + 0.7); red.shown(r > 0 ? r * long : -1)
          // Each kneels below the point where the stone comes down. Finished, they step back and look.
          at(own, starts, x, p); name.put(p.x, p.y, 0, w); const back = ramp(t, DONE - 0.4 + 0.06 * i, DONE + 0.4 + 0.06 * i), mid = own.reduce((s, o) => s + o.at(0.5).x, 0) / own.length
          p.set(w.x - 0.05, 0, w.z + 0.27); if (k <= 0) p.set(name.put(own[0].at(0).x, own[0].at(0).y, 0, w).x - 0.05, 0, w.z + 0.27); name.put(mid, -0.5, 0, w); p.lerp(w.setZ(w.z + 0.34).setY(0), back); g.position.set(p.x, floor(p.x, p.z), p.z); g.visible = t > 0 && t < END; g.scale.setScalar(0.92)
          const work = k > 0 && k < 1, h = work ? knock(t, i) : 0, joy = hold(t, WET, WET + 0.25, WET + 1, WET + 1.3) + hold(t, FEE + 1.1, FEE + 1.4, END, END + 1); g.rotation.y = Math.PI + 0.12 * Math.sin(i * 3 + t * 0.6) + (back > 0.9 ? 0 : 0); g.top.rotation.x = work ? 0.42 - 0.12 * h : 0.05; g.arms[1].rotation.x = work ? -0.75 - 1.2 * h : -0.3 - 2.4 * joy; g.arms[0].rotation.x = work ? -0.9 : -0.3 - 2.4 * joy; g.position.y += 0.07 * joy * Math.abs(Math.sin(t * 9 + i))
          for (let c = 0; c < 9; c++) { const n = i * 9 + c, f = ((hitAt(t, i) % 1) + c * 0.02) % 1; at(own, starts, x, p); name.put(p.x, p.y, 0.02, w); const a = c * 2.4 + i; w.x += Math.cos(a) * 0.34 * f; w.z += Math.sin(a) * 0.26 * f; w.y += 0.9 * f * (1 - f) * (0.5 + 0.5 * dice(c, i)); chips.put(n, w, q.setFromEuler(e.set(f * 7 + c, f * 5, 0)), work ? 1 - f : 0) }
        }); chips.send()

        // ---------- the master and his model ----------
        const busy = t < DRAWN - 0.25, tip = at(all, from, busy ? Math.max(0, d) : ART_LONG, p), hand = art(tip.x, tip.y, 0, w), rest = ramp(t, DRAWN - 0.25, DRAWN + 0.35); master.visible = t > 0 && t < END
        master.position.set(lerp(hand.x - 0.08, HOME.x, rest), 0, lerp(hand.z + 0.3, HOME.z, rest)); master.position.y = floor(master.position.x, master.position.z); const measure = hold(t, 1.2, 1.35, 1.75, 1.9), proud = hold(t, DRAWN, DRAWN + 0.3, GO + 0.6, GO + 1), offer = hold(t, FEE - 0.3, FEE, FEE + 1.5, FEE + 1.8), shrug = hold(t, LOOK + 2, LOOK + 2.2, FEE - 0.35, FEE - 0.1)
        master.rotation.y = lerp(Math.PI - 0.1, 1.45, Math.max(rest, measure)); master.top.rotation.x = busy ? 0.42 * (1 - measure) : 0; master.arms[1].rotation.x = busy && measure < 0.5 ? -0.75 - 1.1 * Math.abs(Math.sin(t * 12)) : -1.55 * measure - 2.6 * proud - 0.4 - 1.1 * offer; master.arms[0].rotation.x = -0.5 - 2.2 * proud * 0.6; master.arms.forEach((a, s) => { a.rotation.z = (s ? 1 : -1) * 0.9 * shrug }); master.top.position.y = 0.05 + 0.03 * shrug; master.head.rotation.z = 0.25 * shrug
        const walk = ramp(t, WET + 0.3, LOOK), closer = ramp(t, FEE + 0.1, FEE + 0.55), belly = hold(t, LOOK + 0.95, LOOK + 1.25, LOOK + 1.7, LOOK + 1.95), glare = hold(t, LOOK + 1.95, LOOK + 2.1, FEE + 0.1, FEE + 0.4), eat = ramp(t, FEE + 0.4, FEE + 0.6)
        p.lerpVectors(POSE, SEE, walk); p.y = floor(p.x, p.z) + 0.03 * Math.abs(Math.sin(t * 10)) * (walk > 0 && walk < 1 ? 1 : 0); model.visible = t > 0 && t < END; model.position.copy(p)
        // It stands sideways as a model should, nose in the air. Afterwards it looks down at the work, back at its own belly, and up at the artist.
        const seen = ramp(t, LOOK - 0.3, LOOK + 0.1); model.rotation.y = lerp(0, Math.PI + 0.05, ramp(t, WET + 0.1, WET + 0.7)); model.head.rotation.set(0, 2.1 * belly, 0.28 * (1 - ramp(t, WET, WET + 0.4)) + 0.03 * Math.sin(t * 2) - 0.85 * seen * (1 - glare) * (1 - belly) * (1 - eat) - 0.35 * belly + 0.12 * eat * Math.sin(t * 16) - 0.2 * eat * 0 + 0.12 * boing(t, LOOK + 1.95, 24, 5)); void closer
        const bite = ramp(t, FEE + 0.35, FEE + 0.65); stick.visible = t > FEE - 0.35 && t < END; w.copy(master.position).add(V(0.2, 0.34, 0.03)); p.set(SEE.x - 0.52, floor(SEE.x, SEE.z) + 0.66, SEE.z); stick.position.lerpVectors(w, p, bite); stick.position.y += 0.2 * hop(bite, 0, 1); stick.rotation.set(0.12 * Math.sin(t * 16) * bite, 1.2 * bite, -0.5 + 0.9 * bite); stick.scale.setScalar(pop(part(t, FEE - 0.35, FEE - 0.05)) * (1 - 0.35 * ramp(t, FEE + 0.9, FEE + 2)) + 0.001)

        // ---------- the paint goes over everything, and stays only where they carved ----------
        pots.forEach(({ g, d, b, lid }, i) => { const x = MID[0] - 5 + (wash + 5.2) * 0.95 + (i ? -0.55 : 0), z = MID[1] - (i ? 2 : 1.95) + (i ? 0.15 : 0), on = ramp(t, RED - 0.7, RED - 0.3) * (1 - ramp(t, WET + 0.6, WET + 0.9)); g.visible = on > 0.02; g.position.set(x, floor(x, z) + 0.16, z); g.rotation.set(0, 0.25, 0); g.scale.setScalar(on * 0.95 + 0.001); g.position.y += 0.04 * Math.abs(Math.sin(t * 12 + i)) * (t > RED && t < WET ? 1 : 0); d.arms.forEach((a) => (a.rotation.x = -1.35)); b.rotation.x = 1.0 * hold(t, RED, RED + 0.3, WET - 0.1, WET + 0.2); lid.visible = t < WET })
        for (let i = 0; i < splash.n; i++) { const k = (t * 1.6 + dice(i, 1)) % 1, x = MID[0] + wash + (dice(i, 2) - 0.5) * 0.9, z = MID[1] - 1.75 + 2.2 * k; p.set(x, floor(x, z) + 0.05 + 0.5 * (1 - k) ** 3, z); splash.put(i, p, q.identity(), t > RED + 0.1 && t < WET ? (1 - k) * (0.6 + dice(i, 4)) : 0) } splash.send(); void sparks
      },
    }
  },
})
