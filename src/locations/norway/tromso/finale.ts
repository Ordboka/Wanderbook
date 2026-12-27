import * as T from 'three'
import { dice, hold, lerp, part, ramp, smooth } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { GOLD, ICE, banner, blend, dust, heaven, mirror, veil } from '@/engine/lights'
import { BANDS, resident, spectrum } from './magic'

const COLUMNS = 40, START = 1.5, BEAT = 0.315, FLY = 0.75
/** Morning Mood, by Grieg: note and length, in eighths. */
const TUNE: [number, number][] = [[83, 1], [80, 1], [78, 1], [76, 1], [78, 1], [80, 1], [83, 1], [80, 1], [78, 1], [76, 1], [78, 0.5], [80, 0.5], [78, 0.5], [80, 0.5], [83, 1], [80, 1], [83, 1], [85, 1], [80, 1], [85, 1], [83, 1], [80, 1], [78, 1], [76, 3]]
interface Key { at: number; note: number; dur: number; loud: number }

export default defineFinale({
  text: 'The tune was Morning Mood by [Edvard Grieg](grieg). It is about the sunrise, and in Tromsø you wait for that from late November to the middle of January. So the northern lights played it instead.',
  source: 'https://en.wikipedia.org/wiki/Morning_Mood',

  // The musical one. The cathedral plays, and every note becomes a pillar of light. In the last chord the pillars bend, and become the name.
  show({ root, sound, sky, facing, reach, perform, target }) {
    const keys: Key[] = []
    let beat = 0
    for (const [note, long] of TUNE) { const at = START + beat * BEAT, late = beat >= 12; keys.push({ at, note, dur: long * BEAT, loud: 1 }); keys.push({ at, note: note - 12, dur: long * BEAT, loud: 0.55 }); if (late) keys.push({ at, note: note + 12, dur: long * BEAT, loud: 0.7 }); beat += long }
    // Then the whole keyboard, from the lowest pipe to the highest, twice, and the last chord.
    const CLIMB = START + beat * BEAT, sweep = [64, 68, 71, 73, 76, 78, 80, 83, 85, 88, 90, 92, 95, 97, 100]
    sweep.forEach((note, i) => keys.push({ at: CLIMB + i * 0.115, note, dur: 0.5, loud: 0.8 })); [...sweep].reverse().forEach((note, i) => keys.push({ at: CLIMB + 1.8 + i * 0.075, note, dur: 0.4, loud: 0.8 }))
    const CHORD = CLIMB + 3.15, WRITE = CHORD + 0.7, BEND = 2.5, LATER = 0.17, DONE = WRITE + BEND + 5 * LATER + 0.2, END = DONE + 3.5
    sweep.forEach((note) => keys.push({ at: CHORD, note, dur: 3.4, loud: 1.25 }))
    const name = spell('TROMSØ', { sky, facing, reach }), sign = banner(root, name, BANDS), sea = mirror(root), air = heaven({ sky, facing, reach })
    // Every stroke of the name is a piece of the keyboard first, in the same order. So nobody has far to go, and nobody gets in the way.
    const strokes = name.strokes.map((s) => { const back = s.at(0).x > s.at(1).x; let pen = Array.from({ length: COLUMNS + 1 }, (_, c) => s.at(back ? 1 - c / COLUMNS : c / COLUMNS))
      for (let i = 0; i < 4; i++) pen = pen.map((p, c) => (c && c < COLUMNS ? p.clone().multiplyScalar(2).add(pen[c - 1]).add(pen[c + 1]).divideScalar(4) : p)) // light does not turn sharp corners
      return { letter: s.letter, pen } })
    const pipes = veil(root, strokes.length, COLUMNS), glow = veil(root, strokes.length, COLUMNS, true), feet = Array.from({ length: COLUMNS + 1 }, () => new T.Vector3()), along = new T.Vector3(), PER = 26, motes = dust(root, keys.length * PER), lamp = dust(root, 3), church = target('cathedral'), door = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), up = new T.Vector3(0, 1, 0)
    const side = (note: number) => (note - 82) / 19.5, colour = (note: number) => spectrum((note - 64) / 36)
    const ground = (x: number) => 0.0 + 0.2 * (1 - x * x)
    const pad = (at: number, dur: number, ...n: number[]): Cue => [at, () => n.forEach((k) => sound.note(k, { voice: 'organ', dur, vol: 0.045 }))], BAR = BEAT * 6
    return {
      seconds: END,
      cues: [
        ...keys.filter((k) => k.at < CHORD).map((k): Cue => [k.at, () => { sound.note(k.note, { voice: k.at < CLIMB ? 'organ' : 'glass', dur: Math.max(0.36, k.dur * 1.15), vol: 0.075 * k.loud }); if (k.loud === 1) sound.note(k.note, { voice: 'glass', dur: 0.9, vol: 0.05 }) }]),
        pad(START, BAR * 2, 40, 52, 56, 59), pad(START + BAR * 2, BAR, 40, 52, 59, 64), pad(START + BAR * 3, BAR, 45, 52, 57, 61), pad(CLIMB, 1.8, 42, 49, 54, 61), pad(CLIMB + 1.8, 1.3, 35, 47, 54, 59),
        [CHORD, () => { [28, 40, 47, 52, 56, 59, 64, 68, 71, 76].forEach((n) => sound.note(n, { voice: 'organ', dur: 4.2, vol: 0.06 })); sound.hiss({ from: 500, to: 1500, dur: 3.6, vol: 0.035 }); sound.tune('88 92 95 100:3', { bpm: 300, voice: 'bell', vol: 0.1 }) }],
        // A bell for every letter that falls into place.
        ...[...'TROMSØ'].map((_, i): Cue => [WRITE + BEND * 0.8 + i * LATER * 1.6, () => sound.note([76, 80, 83, 88, 92, 95][i], { voice: 'glass', dur: 1.5, vol: 0.08 })]),
        [DONE + 0.2, () => { perform(); [40, 52, 59, 64, 68].forEach((n) => sound.note(n, { voice: 'organ', dur: 3.8, vol: 0.05 })); sound.tune('95:1 92:1 90:1 88:1 90:1 92:1 95:3', { bpm: 190, voice: 'glass', vol: 0.07 }) }],
      ],
      shots: [{ at: 0, turn: 0, pitch: 17, near: 0.27, target: [10.3, 1.7, 1] }, { at: START + 0.2, turn: 2, pitch: 15, near: 0.3, target: [10.3, 2, 1] }, { at: START + BAR * 1.7, turn: -3, pitch: 10, near: 0.95 }, { at: CLIMB, turn: 3, pitch: 7, near: 0.95 }, { at: DONE, pitch: 9, near: 0.98 }, { at: END, pitch: 12 }],
      light: (t) => ({ night: 1, sky: ['#030412', '#1a2350'], sun: '#a8f5e0', dim: lerp(0.28, 0.6, ramp(t, START, CLIMB)) + 0.6 * hold(t, CHORD - 0.05, CHORD + 0.1, CHORD + 0.4, DONE), much: 0.88 * hold(t, 0.1, 1, END - 1.6, END) }),
      play(t) {
        resident.hidden = hold(t, 0, 1, END - 1.4, END)
        air.aim(); name.lay(0.56, 0.37); sign.lay()
        church.getWorldPosition(door); door.y += 2.7
        const out = 1 - ramp(t, END - 1.7, END - 0.05), hush = 1 - 0.8 * ramp(t, WRITE, DONE)
        // How loud every pipe is right now, and what stays in the air of it.
        const tints = keys.map((k) => colour(k.note)), loud = keys.map((k) => { const age = t - k.at; return age < 0 ? 0 : k.loud * Math.min(1, age / 0.07) * (0.8 * Math.exp(-Math.max(0, age - k.dur * 0.6) * 2.4) + 0.2 * Math.exp(-age * 0.32)) })
        const u = sign.uniforms
        u.reveal.value = part(t, WRITE + BEND * 0.72, DONE + 0.5)
        strokes.forEach(({ letter, pen }, n) => {
          const begin = WRITE + letter * LATER, look: { tint: ReturnType<typeof spectrum>; on: number; e: number; tall: number }[] = []
          for (let c = 0; c <= COLUMNS; c++) {
            const k = c / COLUMNS, x = lerp(-1.05, 1.05, (n + k) / strokes.length); let sum = 0, r = 0, g = 0, bl = 0
            keys.forEach((key, j) => { if (loud[j] < 0.004) return; const d = (x - side(key.note)) / 0.05, w = loud[j] * Math.exp(-d * d), h = tints[j]; sum += w; r += h[0] * w; g += h[1] * w; bl += h[2] * w })
            const s = Math.max(sum, 1e-4), on = 1.7 * (1 - Math.exp(-sum * 1.1)), e = smooth(part(t, begin + 0.3 * k, begin + BEND - 0.3 + 0.3 * k)), foot = feet[c]
            air.put(x, ground(x) + 0.012 * Math.sin(x * 9 + t * 1.3), -0.25 - 0.25 * (1 - x * x), foot)
            // The foot of the pillar swings into the letter, and the light sinks down after it.
            foot.lerp(name.put(pen[c], b), e).addScaledVector(up, -reach * 0.05 * Math.sin(e * Math.PI)).addScaledVector(name.front, reach * 0.12 * Math.sin(e * Math.PI))
            look.push({ tint: blend([r / s, g / s, bl / s], spectrum(pen[c].x / name.wide + 0.5), sum < 0.02 ? 1 : ramp(e, 0, 0.6)), on: lerp(on, 0.75, ramp(e, 0, 0.7)), e, tall: lerp(reach * (0.4 + 0.6 * on), name.size * 0.6, e) })
          }
          // Where the curtain comes apart, the edges are soft.
          const torn = ramp(t, begin - 0.35, begin + 0.7), hem = (k: number, wide: number) => lerp(1, ramp(k, 0, wide) * (1 - ramp(k, 1 - wide, 1)), torn)
          look.forEach(({ tint, on, e, tall }, c) => {
            const i = n * (COLUMNS + 1) + c, foot = feet[c], hand = 1 - sign.shown(pen[c].x) // the written name takes over, exactly where it appears
            pipes.put(i, foot, b.copy(foot).addScaledVector(up, tall).addScaledVector(air.front, -reach * 0.12 * (1 - e)), tint, on * hem(c / COLUMNS, 0.24) * hand * out)
            const next = feet[Math.min(COLUMNS, c + 1)], last = feet[Math.max(0, c - 1)], bend = along.copy(next).sub(last).length() / Math.max(1e-6, next.distanceTo(foot) + foot.distanceTo(last)) // thinner in a sharp corner
            a.crossVectors(name.front, along).normalize().multiplyScalar(name.size * lerp(0.05, 0.13, e) * bend ** 2)
            glow.put(i, b.copy(foot).sub(a), a.add(foot), tint, ramp(e, 0.05, 0.85) * hem(c / COLUMNS, 0.07) * hand * out)
          })
        })
        pipes.time.value = t
        // The notes fly up from the cathedral, and arrive exactly in time.
        let lit = 0
        keys.forEach((k, j) => {
          lit = Math.max(lit, Math.exp(-Math.abs(t - k.at + FLY) * 7) * k.loud)
          air.put(side(k.note), ground(side(k.note)), -0.4, c)
          for (let i = 0; i < PER; i++) {
            const n = j * PER + i, e = part(t, k.at - FLY + i * 0.012, k.at + i * 0.012), f = i / PER, later = t - k.at - 0.1
            if (e <= 0 || later > 1.4) { motes.put(n, door, 0, ICE, 0); continue }
            a.lerpVectors(door, c, 1 - (1 - e) ** 1.6); a.addScaledVector(up, reach * 0.16 * Math.sin(e * Math.PI))
            if (e >= 1) { const w = dice(n, 1) * 6.28; a.addScaledVector(name.right, Math.cos(w) * reach * 0.09 * later * dice(n, 2)).addScaledVector(up, reach * (0.05 + 0.5 * dice(n, 3)) * later) }
            motes.put(n, a, (0.42 - 0.3 * f) * (0.8 + 0.4 * dice(n, 4)), blend(colour(k.note), GOLD, 0.6 * (1 - e)), (e < 1 ? 0.95 - 0.7 * f : 0.7 * (1 - later / 1.4)) * out)
          }
        })
        lamp.put(0, a.copy(door).addScaledVector(up, -1.6), 5, GOLD, (0.16 * ramp(t, 0.2, 1) + 0.4 * lit) * out * (1 - 0.6 * ramp(t, CHORD, DONE))); lamp.put(1, door, 1.6, ICE, lit * out); lamp.put(2, door, 0, ICE, 0)
        const total = Math.min(1.4, loud.reduce((m, v) => m + v, 0) * 0.16)
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.power.value = (0.12 + total) * hush ** 0.4 * out * ramp(t, 0.5, 2); sea.color.value.setRGB(0.35, 0.95, 0.75)
        u.time.value = t; u.power.value = out ** 1.5 * (1 + 0.35 * hold(t, DONE - 0.2, DONE + 0.1, DONE + 0.1, DONE + 1.6)); u.far.value = 0.95
        pipes.send(); glow.send(); motes.send(); lamp.send()
      },
    }
  },
})
