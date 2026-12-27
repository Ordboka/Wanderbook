import * as T from 'three'
import { dice, hold, lerp, part, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { along, banner, blend, dust, heaven, mirror, show, type Bands, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'

export const title = 'Forty-nine bells'
const AMBER: Tint = [1, 0.66, 0.25], WHITE: Tint = [1, 0.94, 0.8]
const BANDS: Bands = [[0, [1, 0.55, 0.22]], [0.5, [1, 0.8, 0.4]], [1, [1, 0.5, 0.42]]]
/** Forty-nine notes, one for each bell in the tower. */
const TUNE = [74, 78, 81, 86, 81, 78, 76, 79, 83, 88, 83, 79, 78, 81, 86, 90, 86, 81, 79, 83, 86, 91, 86, 83, 81, 86, 90, 93, 90, 86, 79, 83, 88, 91, 88, 83, 74, 76, 78, 79, 81, 83, 85, 86, 88, 90, 91, 93, 98]
const START = 1.7, STEP = 0.205, RUN = 0.125
const at = (i: number) => START + Math.min(i, 36) * STEP + Math.max(0, i - 36) * RUN

export default defineFinale({
  text: 'All the bells of the City Hall got one note each, and one place in the name. You are welcome to count. On the hour they have to be back in the tower.',
  source: 'https://www.oslo.kommune.no/english/oslo-city-hall/the-carillon-at-oslo-city-hall/',

  // The musical one. The bells leave the tower, one for every note, ring over the city, and hang themselves up as its name.
  show({ kit, root, sound, sky, facing, reach, perform, target }) {
    const LAST = at(48), CHORD = LAST + 0.55, FLY = CHORD + 1.5, DONE = FLY + 2.9, END = DONE + 4.3
    const name = spell('OSLO', { sky, facing, reach }), air = heaven({ sky, facing, reach }), sign = banner(root, name, BANDS, [1, 0.35, 0.3]), sea = mirror(root, 24.6), hall = target('bells'), tower = new T.Vector3(), square = hall.getWorldPosition(new T.Vector3()), v = new T.Vector3(), q = new T.Vector3(), up = new T.Vector3(0, 1, 0)
    // Exactly 49 places on the strokes, shared out by length.
    const total = name.strokes.reduce((n, s) => n + s.long, 0), share = name.strokes.map((s) => Math.floor((s.long / total) * 49))
    while (share.reduce((a, b) => a + b) < 49) share[share.indexOf(Math.min(...share))]++
    const places = name.strokes.flatMap((s, i) => Array.from({ length: share[i] }, (_, k) => s.at(i === 0 || i === 3 ? k / share[i] : k / (share[i] - 1))))
    // Three rows in the sky, like a choir. Whoever stands furthest left in the choir goes furthest left in the name.
    const rows = [14, 16, 19], choir = rows.flatMap((n, row) => Array.from({ length: n }, (_, k) => ({ x: lerp(-0.92, 0.92, n === 1 ? 0.5 : k / (n - 1)) * (0.8 + row * 0.1), y: 0.12 + row * 0.27 + 0.13 * (1 - (2 * (k / (n - 1)) - 1) ** 2), row })))
    const left = choir.map((_, i) => i).sort((a, b) => choir[a].x - choir[b].x), right = places.map((_, i) => i).sort((a, b) => places[a].x - places[b].x), goal = new Map(left.map((c, i) => [c, places[right[i]]]))
    // Low notes to the left, high to the right, so that you can see the melody.
    const byNote = TUNE.map((_, i) => i).sort((a, b) => TUNE[a] - TUNE[b] || a - b), seat = new Map(byNote.map((n, i) => [n, left[i]]))
    const gold = kit.glow('#ffb84a', '#e2ae4a', 0.95), dark = kit.glow('#a8641e', '#8a6420', 0.6)
    const bells = TUNE.map((note, i) => {
      const g = kit.live(root), swing = kit.live(g), clap = kit.live(swing, 0, -0.35, 0)
      kit.lathe(swing, gold, [[0, 0], [0.16, -0.03], [0.25, -0.16], [0.29, -0.45], [0.36, -0.66], [0.5, -0.86], [0.5, -0.92], [0.43, -0.9], [0.27, -0.6], [0, -0.3]], 0, 0.45, 0, 18)
      kit.ring(swing, gold, 0.1, 0.035, 0, 0.53, 0); kit.rod(clap, dark, [0, 0.3, 0], [0, -0.1, 0], 0.03); kit.ball(clap, dark, 0.11, 0, -0.16, 0)
      const c = seat.get(i)!
      return { g, swing, clap, note, i, choir: choir[c], goal: goal.get(c)!, size: lerp(1.5, 0.85, (note - 74) / 24) }
    })
    const halo = dust(root, 49 * 2), tails = dust(root, 49 * 22), motes = dust(root, 1500)
    // Every stroke of a bell sends a ring of light out over the city.
    const WAVES = 14, rings = Array.from({ length: WAVES }, () => new T.Vector2(-1, 0)), wave = { rings: { value: rings }, from: { value: new T.Vector2() }, power: { value: 1 } }
    show(root, new T.Mesh(new T.CircleGeometry(24.8, 64).rotateX(-Math.PI / 2).translate(0, 0.42, 0), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: wave, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p;uniform vec2 rings[${WAVES}];uniform vec2 from;uniform float power;void main(){float r=distance(p,from),a=0.;for(int i=0;i<${WAVES};i++){float d=(r-rings[i].x)/(.35+rings[i].x*.035);a+=rings[i].y*(exp(-d*d)+.25*smoothstep(-5.,0.,d)*step(d,0.));}gl_FragColor=vec4(vec3(1.,.68,.3)*(1.-exp(-a)),power*(1.-smoothstep(23.,24.8,length(p))));}`,
    })))
    const beats = [...TUNE.map((_, i) => ({ s: at(i), loud: i % 6 === 0 || i > 44 ? 0.75 : 0.3 })), { s: CHORD, loud: 1.6 }, { s: CHORD + 0.35, loud: 0.8 }, { s: DONE, loud: 1.3 }, { s: DONE + 1.1, loud: 0.8 }]
    const roofs = Array.from({ length: motes.n }, (_, i) => { const a = dice(i, 1) * 6.283, r = 24 * Math.sqrt(dice(i, 2)); return new T.Vector3(Math.cos(a) * r, 0.5 + 1.1 * dice(i, 3), Math.sin(a) * r) })
    const strike = (n: number, vol: number, dur = 2.2): void => { sound.note(n, { voice: 'bell', dur, vol }); sound.note(n - 12, { voice: 'glass', dur: dur * 0.8, vol: vol * 0.45 }) }
    return {
      seconds: END,
      cues: [
        // The clock strikes, and then they are off.
        [0.3, () => strike(50, 0.16, 3)], [1, () => strike(50, 0.12, 3)],
        ...TUNE.map((n, i): Cue => [at(i), () => strike(n, i % 6 ? 0.075 : 0.1, 1.5)]),
        ...[50, 52, 54, 55, 57, 52].map((n, i): Cue => [at(i * 6), () => { strike(n, 0.12, 2.4); for (const k of [-12, 0, 7]) sound.note(n + k, { voice: 'organ', dur: STEP * 6.3, vol: 0.035 }) }]), [at(36), () => [45, 57, 61, 64].forEach((n) => sound.note(n, { voice: 'organ', dur: 2, vol: 0.045 }))],
        [CHORD, () => { [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((n, i) => { sound.note(n, { voice: 'bell', dur: 3.4, vol: 0.07, delay: i * 0.012 }) }); [38, 50, 57, 62].forEach((n) => sound.note(n, { voice: 'organ', dur: 3, vol: 0.045 })) }],
        [FLY, () => { sound.hiss({ from: 600, to: 2200, dur: 2.6, vol: 0.035 }); [43, 55, 59, 62].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.7, vol: 0.045 })) }], [FLY + 1.5, () => [45, 57, 61, 64].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.5, vol: 0.045 }))],
        ...Array.from({ length: 16 }, (_, i): Cue => [FLY + 0.9 + i * 0.115, () => sound.note([74, 78, 81, 86][i % 4] + 12 * Math.floor(i / 8) - (i % 8 > 3 ? 2 : 0), { voice: 'glass', dur: 0.9, vol: 0.045 })]),
        [DONE, () => { perform(); [38, 50, 57, 62, 66, 69].forEach((n) => sound.note(n, { voice: 'organ', dur: 4, vol: 0.05 })); [62, 69, 74, 78, 81, 86, 90].forEach((n, i) => sound.note(n, { voice: 'bell', dur: 3.2, vol: 0.075, delay: i * 0.05 })) }],
        ...[1.1, 1.5, 1.9, 2.3, 2.7].map((s, i): Cue => [DONE + s, () => strike([86, 81, 78, 81, 74][i], 0.07, 2.4)]),
      ],
      shots: [{ at: 0, turn: -4, pitch: 20, near: 0.2, target: [square.x, 2.4, square.z] }, { at: START, turn: -2, pitch: 18, near: 0.26, target: [square.x, 3.2, square.z] }, { at: START + 2.3, turn: 3, pitch: 11, near: 0.93 }, { at: CHORD, turn: -2, pitch: 9, near: 0.95 }, { at: DONE, pitch: 11, near: 0.97 }, { at: END, pitch: 14 }],
      light: (t) => ({ night: 1, sky: ['#070718', '#33284e'], sun: '#ffd9a0', dim: 0.4 + 0.45 * ramp(t, START, CHORD) + 0.5 * (hold(t, CHORD, CHORD + 0.1, CHORD + 0.2, FLY) + hold(t, DONE, DONE + 0.1, DONE + 0.3, DONE + 2)), much: 0.88 * hold(t, 0.1, 1.2, END - 1.5, END) }),
      play(t) {
        air.aim(); name.lay(0.47, 0.42); sign.lay()
        hall.getWorldPosition(tower); wave.from.value.set(tower.x + 0.4, tower.z - 0.2); tower.x += 0.5; tower.y += 2.5
        const out = 1 - ramp(t, END - 1.6, END - 0.05), yaw = facing()
        // The newest strokes that are still on their way.
        const live = beats.filter(({ s }) => t >= s && t < s + 2.4).slice(-WAVES)
        rings.forEach((r, i) => { const b = live[i]; if (b) { const age = t - b.s; r.set(age * 13, b.loud * (1 - age / 2.4) ** 1.5 * 0.55) } else r.set(-9, 0) })
        wave.power.value = out
        bells.forEach((b, i) => {
          const s = at(i), go = part(t, s - 0.05, s + 1.25), seat = 1 - (1 - go) ** 3, home = FLY + 0.9 * (b.goal.x / name.wide + 0.5) + 0.25 * dice(i, 4), e = ramp(t, home, home + 1.7), visible = go > 0 && out > 0.01
          const pose = (k: number, m: number, to: T.Vector3) => {
            air.put(b.choir.x, b.choir.y, -0.12 + 0.1 * b.choir.row, to); to.lerp(tower, 1 - k).addScaledVector(up, reach * 0.22 * Math.sin(k * Math.PI)).addScaledVector(name.right, reach * 0.1 * Math.sin(k * Math.PI) * (i % 2 ? 1 : -1))
            if (m) to.lerp(name.put(b.goal, q), m).addScaledVector(name.front, reach * 0.16 * Math.sin(m * Math.PI))
            return to
          }
          pose(seat, e, v)
          b.g.visible = visible; if (!visible) { halo.put(i * 2, v, 0, WHITE, 0); halo.put(i * 2 + 1, v, 0, WHITE, 0); for (let n = 0; n < 22; n++) tails.put(i * 22 + n, v, 0, WHITE, 0); return }
          // Rings when it is struck, when everybody does, and when the name is there.
          const hits = [s, CHORD, DONE + 0.05 * (b.goal.x + 1.5), DONE + 1.1], ring = Math.max(...hits.map((h) => (t < h ? 0 : Math.exp((h - t) * 1.5)))), swing = Math.max(...hits.map((h) => (t < h ? 0 : Math.exp((h - t) * 0.8))))
          b.g.position.copy(v); b.g.rotation.y = yaw
          b.g.scale.setScalar(Math.max(0.01, lerp(reach * 0.052 * b.size, name.size * 0.185, e) * Math.min(1, 0.25 + go * 1.5) * Math.min(1, out * 1.6)))
          b.swing.rotation.z = 0.62 * swing * Math.sin((t - s) * 6.4) + 0.05 * Math.sin(t * 1.4 + i); b.clap.rotation.z = -0.7 * swing * Math.sin((t - s) * 6.4 - 0.7)
          halo.put(i * 2, v, lerp(reach * 0.2, name.size * 0.6, e) * b.size ** (1 - e) * (1 + 0.8 * ring), AMBER, (0.13 + 0.5 * ring) * (1 - 0.6 * e) * out); halo.put(i * 2 + 1, v, reach * 0.05 * (1 + ring), WHITE, 0.8 * ring * out)
          for (let n = 0; n < 22; n++) {
            const back = (n / 22) * 0.55, g2 = part(t - back, s - 0.05, s + 1.25), e2 = ramp(t - back, home, home + 1.7), moving = g2 > 0 && (g2 < 1 || (e2 > 0 && e2 < 1))
            if (!moving) { tails.put(i * 22 + n, v, 0, AMBER, 0); continue }
            pose(1 - (1 - g2) ** 3, e2, v).addScaledVector(up, -reach * 0.03 * dice(n, i) * n / 8); tails.put(i * 22 + n, v, 0.34 * (1 - n / 26), blend(WHITE, AMBER, n / 14), (1 - n / 22) * 0.75 * out)
          }
        })
        roofs.forEach((p, i) => { const r = Math.hypot(p.x - wave.from.value.x, p.z - wave.from.value.y); let k = 0; for (const b of live) { const d = t - b.s - r / 13; if (d > 0) k += b.loud * Math.exp(-d * 2.6) } v.copy(p); v.y += 0.5 * k; motes.put(i, v, 0.22 + 0.16 * dice(i, 5), along(BANDS, dice(i, 6)), Math.min(1, k * 0.8) * out) })
        const u = sign.uniforms
        u.time.value = t; u.reveal.value = ramp(t, FLY + 1.5, DONE + 0.3); u.power.value = 0.27 * out ** 1.5 * (1 + 0.5 * hold(t, DONE, DONE + 0.15, DONE + 0.2, DONE + 1.6)); u.far.value = 0.8
        const loud = live.reduce((m, b) => m + b.loud * Math.exp((b.s - t) * 2), 0)
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.setRGB(1, 0.66, 0.3); sea.power.value = (0.2 * ramp(t, 0.5, 2) + 0.3 * Math.min(2, loud) + 0.3 * ramp(t, FLY, DONE)) * out
        halo.send(); tails.send(); motes.send()
      },
    }
  },
})
