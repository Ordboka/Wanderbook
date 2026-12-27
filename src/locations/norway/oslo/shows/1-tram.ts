import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { along, blend, dust, heaven, mirror, veil, type Bands, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { route, scribble } from '../finale'

export const title = 'The night tram, with real light'

const LIGHTS = ['#ffd23f', '#ff6b5e', '#7dffb0', '#ff9be0', '#8fd8ff', '#ffb347', '#b79bff', '#fff3c4', '#5fe0d8', '#ff8a4d', '#c9ff8f', '#ffffff']
/** Open water in the fjord, and where the judges have dropped anchor. */
const SPLASH = new T.Vector3(-7.3, 0, 10), JUDGES = new T.Vector3(-15.5, 0, 14.2)
const SCORES = ['20', '20', '19.5', '20', '20'] // there is always one
const tint = (hex: string): Tint => { const c = new T.Color(hex).convertLinearToSRGB(); return [c.r, c.g, c.b] }
const BANDS: Bands = LIGHTS.map((c, i) => [i / (LIGHTS.length - 1), blend(tint(c), [1, 1, 1], -0.4)])

export default defineFinale({
  text: 'You have been to every corner of Oslo, so the night tram made one last round. It picked up a light in each part of the city, took the ski jump, and spent them all on one word. The real trams prefer rails.',

  // The daredevil: a tram, a ski jump, a signature, and five judges.
  show(stage) {
    const { kit, root, sound, sparks, works, facing, perform } = stage, { way, stops, at, top, lip } = route(stage), long = way.getLength()
    const blue = '#2c6fc4', CAR = 2.3
    const cars = [0, 1, 2].map((i) => {
      const g = kit.live(root)
      kit.box(g, '#2a2f3c', CAR * 0.8, 0.16, 0.6, 0, 0, 0)
      kit.box(g, blue, CAR - 0.12, 0.42, 0.86, 0, 0.12, 0)
      kit.box(g, '#f4f1e6', CAR - 0.1, 0.07, 0.88, 0, 0.5, 0)
      kit.box(g, blue, CAR - 0.14, 0.48, 0.82, 0, 0.55, 0)
      kit.box(g, '#dfe8f0', CAR - 0.05, 0.1, 0.9, 0, 1.03, 0)
      for (let k = 0; k < 4; k++) kit.box(g, kit.window, 0.38, 0.32, 0.88, -0.8 + k * 0.53, 0.62, 0)
      if (i < 2) kit.box(g, '#2a2f3c', 0.4, 0.5, 0.5, -CAR / 2, 0.2, 0)
      if (!i) {
        kit.box(g, kit.window, 0.05, 0.34, 0.66, CAR / 2 - 0.05, 0.62, 0)
        for (const s of [-1, 1]) kit.ball(g, kit.lit('#fff6d8'), 0.09, CAR / 2 - 0.05, 0.3, s * 0.28)
        kit.halo(g, '#fff0c0', 2.6, CAR / 2 + 0.15, 0.35, 0, { always: true, strength: 0.7 })
      }
      return g
    })
    // One lamp on the roof for every part of the city.
    const lamps = LIGHTS.map((c, i) => { const l = kit.live(cars[Math.floor(i / 4)], 0.82 - (i % 4) * 0.55, 1.2, 0); kit.ball(l, kit.lit(c), 0.17); kit.halo(l, c, 1.3, 0, 0, 0, { always: true, strength: 0.6 }); return l })

    // The jury, each on a raft of their own.
    const across = new T.Vector3(0.89, 0, -0.45), jury = SCORES.map((score, i) => {
      const g = kit.live(root)
      kit.disk(g, '#b98a5a', 0.7, 0.16, 0, 0, 0, 0.7, 14); kit.ring(g, ['#e8394a', '#ffffff'][i % 2], 0.68, 0.12, 0, 0.08, 0).rotation.x = Math.PI / 2
      const who = kit.person(g, 0, 0.16, 0, { coat: ['#2f5f9a', '#b8323a', '#3f7a4a', '#e0a02a', '#6a4a8a'][i], hat: ['#e8394a', '#2c6fc4', '#ffffff', '#4fae6a', '#ffd23f'][i], size: 2.5 }), card = kit.live(g, 0, 1.75, 0.12)
      const paper = kit.sign(card, score, score === '20' ? 0.9 : 0.72, 0, 0.4, 0.02, { bg: '#ffffff', ink: score === '20' ? '#1d2b4a' : '#c22f2f' }).material as T.MeshStandardMaterial
      if (paper.map) { paper.emissive.set('#ffffff'); paper.emissiveMap = paper.map; paper.emissiveIntensity = 0.75 } // readable in the dark
      kit.rod(card, '#8a6a4a', [0, -0.5, 0], [0, 0.1, 0], 0.04)
      return { g, who, card, at: JUDGES.clone().addScaledVector(across, (i - 2) * 1.75) }
    })

    // The line it writes: light in the colours of the lamps, white-hot where the wheels have just been, with rays that rise from it.
    const name = spell('OSLO', stage), COLUMNS = 90, air = heaven(stage), sea = mirror(root, 24.6), line = veil(root, 4, COLUMNS, true), rays = veil(root, 4, COLUMNS), trail = dust(root, 1500), ink = name.strokes.reduce((n, s) => n + s.long, 0)
    let used = 0
    const letters = name.strokes.map((s) => { const begin = used; used += s.long; return Array.from({ length: COLUMNS + 1 }, (_, c) => ({ p: s.at(c / COLUMNS), tint: along(BANDS, (begin + (s.long * c) / COLUMNS) / ink) })) })
    const spots = Array.from({ length: COLUMNS + 1 }, () => new T.Vector3()), q = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(0, 1, 0)

    const ROUND = 4.7, OFF = 4.95, LEAP = 6, DOWN = 12.2, BOB = DOWN + 0.6, VOTE = DOWN + 1.35, END = 18.4
    const said = (i: number) => VOTE + (i < 2 ? i : i > 2 ? i - 1 : 5.4) * 0.24 // the strict one takes a little longer
    let sheet: ReturnType<typeof scribble> | undefined
    /** How far it has come at second `t`: a steady round, a pause at the top, down the hill, and then at one speed until it is wet. */
    const speed = () => (sheet ? sheet.wet / (DOWN - LEAP) : 25), hill = 1 - top
    const gone = (t: number) => (t < ROUND ? top * long * (1 - (1 - part(t, 0, ROUND)) ** 1.12) : t < LEAP ? long * (top + hill * part(t, OFF, LEAP) ** Math.min(3, Math.max(1.2, (speed() * (LEAP - OFF)) / (hill * long)))) : long + speed() * (t - LEAP))
    const when = (k: number) => { let a = 0, b = LEAP; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; gone(m) < k * long ? (a = m) : (b = m) } return b }
    const times = at.map(when), leap = when(lip), splash = DOWN, v = new T.Vector3(), p = new T.Vector3(), scale = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86]
    /** Where the tram is after `s`, and which way it goes. */
    const find = (s: number) => { const [c, k] = s < long || !sheet ? [way, Math.min(1, s / long)] : [sheet.line, Math.min(1, (s - long) / sheet.long)]; c.getPointAt(Math.max(0, k), p); c.getTangentAt(Math.max(0, k), v) }
    const tilt = new T.Quaternion(), basis = new T.Matrix4(), above = new T.Vector3()
    const bass: Cue[] = [48, 45, 41, 43].map((n, i) => [0.1 + i * 1.2, () => { sound.tune(`${n}:1 ${n + 7}:.5 ${n + 12}:.5 ${n + 7}:1 ${n + 12}:1`, { bpm: 200, voice: 'wood', vol: 0.16 }); sound.note(n, { voice: 'organ', dur: 1.3, vol: 0.08 }) }])
    const song: Cue[] = [48, 53, 55, 57, 53, 55].map((n, i) => [LEAP + 0.3 + i * 0.95, () => { sound.tune(`${n}:1 ${n + 7}:1 ${n + 12}:1 ${n + 7}:1`, { bpm: 252, voice: 'wood', vol: 0.15 }); for (const m of [12, 16, 19]) sound.note(n + m - (n === 57 && m === 16 ? 1 : 0), { voice: 'organ', dur: 1, vol: 0.05 }) }])
    return {
      seconds: END,
      cues: [
        ...bass,
        [0.3, () => sound.tune('88:.5 88:.5', { bpm: 240, voice: 'bell', vol: 0.09 })], // ding ding: mind the step
        ...times.map((s, i): Cue => [Math.max(0, s - 0.3), () => {
          const p = way.getPointAt(at[i])
          works.rocket(stops[i].clone().setY(stops[i].y + 1), p.setY(p.y + 1), { rise: 0.3, color: LIGHTS[i], size: 0.26 })
          works.burst(stops[i].clone().setY(stops[i].y + 1), { n: 34, r: 1.7, colors: [LIGHTS[i], '#ffffff'], size: 0.2, life: 1.3 })
          sound.note(scale[i], { voice: 'bell', vol: 0.13, dur: 0.8, delay: 0.3 })
        }]),
        [ROUND - 0.3, () => sound.tune('55:.25 55:.25 55:.25 55:.25', { bpm: 120, voice: 'wood', vol: 0.18 })],
        [OFF, () => sound.hiss({ from: 400, to: 2600, dur: LEAP - OFF, vol: 0.15 })],
        [leap, () => sound.tune('88:.5 88:.5', { bpm: 260, voice: 'bell', vol: 0.12 })],
        ...song, ...[0, 1, 2, 3].map((i): Cue => [LEAP + 0.9 + i * 1.2, () => sound.tune(['72:.5 76:.5 79:1', '77:.5 81:.5 84:1', '79:.5 83:.5 86:1', '84:.5 88:.5 91:1.5'][i], { bpm: 250, voice: 'glass', vol: 0.1 })]),
        [DOWN - 0.9, () => sound.glide(1300, 240, { dur: 0.9, vol: 0.05 })],
        [splash, () => {
          sound.hiss({ from: 2200, to: 180, dur: 1.7, vol: 0.3 }); sound.hiss({ from: 160, to: 40, dur: 0.8, vol: 0.32 })
          sparks.burst([SPLASH.x, 0.3, SPLASH.z], { n: 250, colors: ['#ffffff', '#bfe8f5', '#8fd0ea'], up: 11, speed: 4.5, gravity: 12, size: 0.17, life: 2, spread: 0.8 })
        }],
        [BOB, () => { sound.tune('43:.25 50:.25 55:.5', { bpm: 170, voice: 'wood', vol: 0.2 }); sound.tune('88:.5 88:.5', { bpm: 240, voice: 'bell', vol: 0.12, delay: 0.35 }) }],
        ...SCORES.map((score, i): Cue => [said(i), () => (score === '20' ? sound.note([67, 71, 0, 74, 79][i], { voice: 'brass', dur: 0.3, vol: 0.12 }) : sound.tune('62:.5 61:1', { bpm: 230, voice: 'brass', vol: 0.09 }))]),
        [said(2) + 0.5, () => {
          perform()
          for (const s of name.strokes) for (let i = 0; i < 9; i++) works.burst(name.put(s.at(i / 8)), { n: 12, r: name.size * 0.22, colors: LIGHTS, size: 0.24, life: 1.6, delay: s.letter * 0.12 + i * 0.02 })
          sound.tune('67:.5 67:.5 67:.5 72:1.5 67:.5 72:.5 76:.5 79:3', { bpm: 220, voice: 'brass', vol: 0.1 })
          for (const { at: p } of jury) sparks.burst([p.x, 2.6, p.z], { n: 22, colors: LIGHTS, up: 5, speed: 2.4, size: 0.11, gravity: 5, life: 1.8 })
        }],
        [END - 1.3, () => sound.tune('88:.5 88:.5', { bpm: 240, voice: 'bell', vol: 0.09 })],
      ],
      shots: [
        { at: 0, turn: -8, pitch: 34, near: 0.72, target: [1, 1, 1] }, { at: 3.4, turn: 4, pitch: 32, near: 0.7, target: [-3, 2, -2] },
        { at: ROUND, turn: 0, pitch: 20, near: 0.44, target: [-9, 5, -13] }, { at: OFF + 0.2, turn: 0, pitch: 19, near: 0.44, target: [-9, 5, -13] },
        { at: LEAP + 0.8, pitch: 12, near: 0.97 }, { at: DOWN - 1.2, pitch: 13 }, { at: DOWN + 0.1, pitch: 18, near: 0.5, target: [-10, 2.4, 10.5] },
        { at: VOTE - 0.1, pitch: 18, near: 0.29, target: [-15, 1.2, 14] }, { at: said(2) + 0.45, turn: 3, pitch: 16, near: 0.27, target: [-15.1, 1.4, 14] },
        { at: said(2) + 1.7, pitch: 14, near: 0.98 }, { at: END, pitch: 15 },
      ],
      light: (t) => ({ night: 1, sky: ['#04071a', '#232c5c'], sun: '#a9b8ff', dim: 0.5 + 0.35 * hold(t, said(2) + 0.5, said(2) + 0.8, said(2) + 1, END), much: 0.9 * hold(t, 0, 1.2, END - 1.4, END) }),
      play(t) {
        // The page is the sky as it looks from here, when the tram takes off.
        if (t < OFF) sheet = undefined
        else if (!sheet) { name.lay(0.5, 0.42); sheet = scribble(name, way) }
        const head = gone(t), face = facing(), s0 = head - long
        air.aim()
        const out = 1 - ramp(t, END - 1.5, END - 0.05), proud = said(2) + 0.5, flash = hold(t, proud, proud + 0.25, proud + 0.4, proud + 2)
        letters.forEach((columns, i) => {
          const [a, b] = sheet?.letters[i] ?? [1e9, 2e9], done = (s0 - a) / (b - a), speed = (b - a) / name.size
          columns.forEach(({ p: at }, c) => { if (sheet) name.put({ x: at.x, y: at.y + 0.012 * Math.sin(t * 1.3 + at.x * 4) }, spots[c]) })
          columns.forEach(({ tint }, c) => {
            const k = c / COLUMNS, since = (done - k) * speed, on = ramp(since, 0, 0.12) * out, hot = Math.exp(-Math.max(0, since) * 1.4), n = i * (COLUMNS + 1) + c, foot = spots[c]
            side.copy(spots[Math.min(COLUMNS, c + 5)]).sub(spots[Math.max(0, c - 5)]).cross(name.front).normalize().multiplyScalar(-name.size * (0.13 + 0.05 * hot + 0.04 * flash))
            line.put(n, q.copy(foot).sub(side), p.copy(foot).add(side), blend(tint, [1, 1, 1], 0.12 + 0.6 * hot), on * (0.65 + 0.3 * hot + 0.25 * flash))
            rays.put(n, foot, p.copy(foot).addScaledVector(up, name.size * (0.35 + 0.35 * ramp(since, 0, 4) + 0.35 * flash + 0.7 * (1 - out))), tint, on * (0.55 + 0.3 * flash))
          })
        })
        // Behind the wheels hangs the light of every lamp it has picked up.
        for (let i = 0; i < trail.n; i++) {
          const born = 0.3 + (i / trail.n) * (DOWN - 0.4), age = t - born, life = born < LEAP ? 1.6 + 1.9 * dice(i, 1) : 0.8 + 0.8 * dice(i, 1), s = gone(born) - CAR * 3 * dice(i, 6)
          if (age < 0 || age > life || s < 0 || (born > LEAP && !sheet)) { trail.put(i, q, 0, BANDS[0][1], 0); continue }
          find(s); q.copy(p); q.y += 0.2 - 0.25 * age * age * dice(i, 2); q.x += (dice(i, 3) - 0.5) * (0.6 + 0.8 * age); q.z += (dice(i, 4) - 0.5) * (0.6 + 0.8 * age)
          trail.put(i, q, 0.24 + 0.4 * dice(i, 5) ** 3, BANDS[Math.floor(dice(i, 7) * Math.max(1, Math.min(12, times.filter((s) => s < born).length + 1)))][1], (1 - age / life) * (0.8 + 0.2 * Math.sin(t * 17 + i)))
        }
        line.time.value = rays.time.value = sea.time.value = t
        sea.front.value.set(air.front.x, air.front.z); sea.color.value.setRGB(1, 0.72, 0.45); sea.power.value = (0.25 * ramp(t, 0.3, ROUND) + 0.45 * ramp(t, LEAP + 0.6, DOWN) + 0.3 * flash) * out
        line.send(); rays.send(); trail.send()
        const [written, last] = sheet ? [part(s0, sheet.letters[0][0], sheet.letters[3][1]), sheet.letters[3][1]] : [0, 0]
        cars.forEach((g, i) => {
          const s = head - i * (CAR + 0.12) - CAR / 2, up = part(t, BOB + i * 0.12, BOB + 0.6 + i * 0.12)
          g.visible = up > 0 || (s > 0 && t < DOWN + 0.5)
          if (!g.visible) return
          if (up > 0) {
            // Trams float, as everybody knows.
            const sail = Math.max(0, t - said(2) - 0.5) ** 1.5 * 0.4
            g.position.copy(SPLASH).addScaledVector(across, (1 - i) * (CAR + 0.15) + sail).setY(lerp(-2, -0.12, pop(up)) + 0.09 * Math.sin(t * 2.6 + i))
            g.rotation.set(0.05 * Math.sin(t * 2 + i), Math.atan2(-across.z, across.x), 0.05 * Math.sin(t * 2.3 + i * 0.9), 'YZX')
            g.scale.setScalar(1)
            return
          }
          find(s)
          g.position.copy(p)
          g.position.y += 0.05 * Math.sin(t * 9 + i * 1.3)
          g.rotation.set(0.05 * Math.sin(t * 5 + i), Math.atan2(-v.z, v.x), Math.asin(T.MathUtils.clamp(v.y, -1, 1)), 'YZX')
          // While it writes, the wheels stay on the line, loops and all.
          const on = sheet ? ramp(s - long, 3, sheet.letters[0][0]) * (1 - ramp(s - long, last, last + name.size)) : 0
          if (on) {
            above.crossVectors(name.front, v).normalize()
            g.quaternion.slerp(tilt.setFromRotationMatrix(basis.makeBasis(v, above, p.crossVectors(v, above).normalize())), on)
            g.position.addScaledVector(above, 0.03 * name.size * on)
          }
          g.scale.setScalar(Math.max(0.01, ramp(s, 0, 3)) * lerp(1, Math.min(1, name.size / 7), on))
        })
        // Twelve lamps to write with. They come back for the last picture.
        lamps.forEach((l, i) => { const k = pop(part(t, times[i], times[i] + 0.35)) * Math.max(1 - part(written * 12, 11 - i, 12 - i), part(t, said(2) + 0.5, said(2) + 0.9)); l.visible = k > 0.02; l.scale.setScalar(Math.max(0.01, k * (1 + 0.5 * hold(t, OFF - 0.4, OFF, splash - 0.4, splash)))) })
        jury.forEach(({ g, who, card, at: p }, i) => {
          const wave = hold(t, splash, splash + 0.25, splash + 0.9, splash + 1.5), show = pop(part(t, said(i), said(i) + 0.25)), glad = part(t, said(2) + 0.5, said(2) + 0.8)
          g.position.copy(p).setY(-0.03 + 0.06 * Math.sin(t * 2 + i) + 0.45 * Math.sin(t * 7 - i * 1.1) * wave)
          g.rotation.set(0.12 * Math.sin(t * 6 - i) * wave, face, 0.12 * Math.sin(t * 5 - i) * wave)
          who.g.position.y = 0.16 + (i === 2 ? 0 : 0.35 * glad * hop((t * 2 + i * 0.37) % 1, 0, 1))
          who.head.rotation.set(-0.5 * hold(t, leap, leap + 0.5, splash - 0.6, splash), i === 2 ? 0.5 * Math.sin(t * 9) * hold(t, said(4), said(4) + 0.2, said(2), said(2) + 0.2) : 0, 0)
          card.visible = show > 0.02
          card.scale.set(Math.max(0.01, show), Math.max(0.01, show), 1)
          card.position.y = 1.55 + who.g.position.y
          who.armL.rotation.z = -2.9 * Math.min(1, show)
          who.armR.rotation.z = 2.9 * Math.min(1, show)
        })
      },
    }
  },
})
