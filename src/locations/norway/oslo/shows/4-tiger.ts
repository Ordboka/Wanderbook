import * as T from 'three'
import { TAU, dice, hold, lerp, part, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { banner, blend, dust, heaven, mirror, type Bands, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'

export const title = 'The tiger made of city lights'
const FUR: Tint = [1, 0.5, 0.12], PALE: Tint = [1, 0.86, 0.6], EYE: Tint = [0.45, 1, 0.5], LAMP: Tint = [1, 0.8, 0.45]
const BANDS: Bands = [[0, [1, 0.62, 0.2]], [0.5, [1, 0.45, 0.12]], [1, [1, 0.68, 0.25]]]
type P2 = [x: number, y: number]
const N = 5600, STRAY = 900, EYES = 520

/** Where every joint of a tiger is, one unit long, standing on y 0 and looking along +x. */
function joints(step: number, walk: number, gape: number, tail: number, crouch: number) {
  const leg = (hip: P2, phase: number, back: boolean): P2[] => {
    const a = walk * 0.52 * Math.sin(step + phase), lift = walk * Math.max(0, Math.cos(step + phase)), [u, l] = back ? [0.19, 0.175] : [0.185, 0.165]
    const thigh = a + (back ? 0.22 : -0.1) - crouch * (back ? -0.7 : 0.5), shin = a - (back ? 0.32 + 0.75 * lift : -0.06 + 0.95 * lift) + crouch * (back ? -0.8 : 0.4)
    const knee: P2 = [hip[0] + Math.sin(thigh) * u, hip[1] - Math.cos(thigh) * u], foot: P2 = [knee[0] + Math.sin(shin) * l, knee[1] - Math.cos(shin) * l]
    return [hip, knee, foot, [foot[0] + 0.05, foot[1] - 0.004]]
  }
  const sway = 0.012 * walk * Math.sin(step * 2), low = crouch * 0.09, hips: P2 = [-0.33, 0.385 + sway - low], belly: P2 = [-0.02, 0.36 - low], chest: P2 = [0.25, 0.375 - sway - low], nape: P2 = [0.37, 0.45 - sway * 2 - low], head: P2 = [0.475, 0.485 - sway * 2 - low + gape * 0.03], jaw = -0.12 - gape * 0.75
  const rump: P2 = [-0.4, 0.4 + sway - low], t = Array.from({ length: 6 }, (_, i): P2 => { const k = i / 5; return [rump[0] - 0.34 * k - 0.05 * Math.sin(k * 3), rump[1] - 0.24 * k * (1 - k) * 2.2 + 0.2 * k * k + 0.05 * k * Math.sin(tail - k * 3)] })
  return { hips, belly, chest, nape, head, snout: [head[0] + 0.115, head[1] - 0.012 + gape * 0.035] as P2, chin: [head[0] + 0.02 + 0.095 * Math.cos(jaw), head[1] - 0.04 + 0.095 * Math.sin(jaw)] as P2, legs: [leg([0.255, 0.315 - sway - low], 0, false), leg([0.255, 0.315 - sway - low], Math.PI, false), leg([-0.32, 0.33 + sway - low], Math.PI * 0.6, true), leg([-0.32, 0.33 + sway - low], Math.PI * 1.6, true)], tail: t }
}
type Pose = ReturnType<typeof joints>
/** The parts it is made of: from which joint to which, how thick, how far to the side, and how many of the lights. */
interface Limb { from(j: Pose): P2; to(j: Pose): P2; ra: number; rb: number; z: number; share: number; stripes: number; ball?: boolean; pale?: boolean }
const LIMBS: Limb[] = [
  { from: (j) => j.hips, to: (j) => j.belly, ra: 0.118, rb: 0.108, z: 0, share: 19, stripes: 1 }, { from: (j) => j.belly, to: (j) => j.chest, ra: 0.108, rb: 0.132, z: 0, share: 18, stripes: 1 }, { from: (j) => [j.hips[0] - 0.1, j.hips[1]], to: (j) => j.hips, ra: 0.05, rb: 0.118, z: 0, share: 5, stripes: 1 },
  { from: (j) => j.chest, to: (j) => j.nape, ra: 0.13, rb: 0.092, z: 0, share: 9, stripes: 1 }, { from: (j) => j.nape, to: (j) => j.head, ra: 0.092, rb: 0.085, z: 0, share: 4, stripes: 0.6 },
  { from: (j) => [j.head[0] - 0.09, j.head[1] + 0.012], to: (j) => [j.head[0] + 0.09, j.head[1] + 0.012], ra: 0.095, rb: 0.095, z: 0, share: 11, stripes: 0.5, ball: true }, { from: (j) => j.head, to: (j) => j.snout, ra: 0.052, rb: 0.04, z: 0, share: 3.5, stripes: 0, pale: true }, { from: (j) => [j.head[0] + 0.02, j.head[1] - 0.04], to: (j) => j.chin, ra: 0.036, rb: 0.024, z: 0, share: 2, stripes: 0, pale: true },
  ...[-1, 1].map((s): Limb => ({ from: (j) => [j.head[0] - 0.045, j.head[1] + 0.075], to: (j) => [j.head[0] - 0.06, j.head[1] + 0.125], ra: 0.034, rb: 0.012, z: s * 0.058, share: 1.3, stripes: 0 })),
  ...[0, 1, 2, 3].flatMap((i): Limb[] => { const z = i % 2 ? 0.075 : -0.075, back = i > 1; return [{ from: (j) => j.legs[i][0], to: (j) => j.legs[i][1], ra: back ? 0.078 : 0.066, rb: 0.042, z, share: 4.2, stripes: 0.8 }, { from: (j) => j.legs[i][1], to: (j) => j.legs[i][2], ra: 0.042, rb: 0.028, z, share: 2.8, stripes: 0.8 }, { from: (j) => j.legs[i][2], to: (j) => j.legs[i][3], ra: 0.03, rb: 0.026, z, share: 1.1, stripes: 0, pale: true }] }),
  ...[0, 1, 2, 3, 4].map((i): Limb => ({ from: (j) => j.tail[i], to: (j) => j.tail[i + 1], ra: 0.025 - i * 0.002, rb: 0.023 - i * 0.002, z: 0, share: 1.3, stripes: 0.9 })),
]

export default defineFinale({
  text: 'So this is what the Tiger City looks like when all the windows let go at once. The roar was a happy one. You can tell by the purring.',

  // The big one. The lights of the city go up into the sky, and something with stripes stretches its legs.
  show({ root, sound, sky, facing, reach, perform }) {
    const GATHER = 1.2, WALK = 5, STOP = 9, ROAR = 9.6, LEAP = 11.4, WRITE = 12.1, DONE = 14.6, WINK = 16.6, END = 19.7
    const name = spell('OSLO', { sky, facing, reach }), air = heaven({ sky, facing, reach }), sign = banner(root, name, BANDS, [0.9, 0.25, 0.1]), sea = mirror(root, 24.6), fur = dust(root, N), stray = dust(root, STRAY), eyes = dust(root, 2 * EYES), up = new T.Vector3(0, 1, 0)
    const all = LIMBS.reduce((n, l) => n + l.share, 0), hairs: { limb: number; k: number; a: number; tint: Tint; glow: number; size: number }[] = []
    LIMBS.forEach((l, limb) => {
      const want = Math.floor((l.share / all) * (N - 40))
      for (let i = 0, tries = 0; i < want && tries < want * 6; tries++) {
        const k = dice(tries, limb + 1), a = dice(tries, limb + 40) * TAU, top = Math.cos(a)
        // The stripes are the lights that are missing.
        const bend = limb < 5 ? 1.1 * Math.abs(Math.sin(a)) : 0.3, wave = Math.sin(k * (limb < 4 ? 15 : limb < 8 ? 20 : 17) + limb * 1.9 + bend * 1.6 + 0.6 * Math.sin(a * 3 + limb))
        if (l.stripes && wave > 1.12 - l.stripes * 0.75 && top > -0.62) continue
        i++
        hairs.push({ limb, k, a, tint: l.pale || top < -0.68 ? PALE : blend(FUR, PALE, 0.35 * dice(tries, 7) + (wave > -0.1 && l.stripes ? 0.3 : 0)), glow: (l.pale || top < -0.68 ? 0.32 : 0.55) + 0.35 * dice(tries, 8), size: 0.7 + 0.7 * dice(tries, 9) })
      }
    })
    // They come from the windows, and they go to the name. Those in front go to the front.
    const town = Array.from({ length: N }, (_, i) => { const a = dice(i, 11) * TAU, r = 19 * dice(i, 12) ** 0.6; return new T.Vector3(2 + Math.cos(a) * r, 0.6 + 1.2 * dice(i, 13), -2 + Math.sin(a) * r * 0.85) })
    const still = joints(0, 0, 0, 0, 0), where = hairs.map((h) => lerp(LIMBS[h.limb].from(still)[0], LIMBS[h.limb].to(still)[0], h.k)), order = hairs.map((_, i) => i).sort((a, b) => where[a] - where[b])
    const long = name.strokes.reduce((n, s) => n + s.long, 0), dotsOf = name.strokes.flatMap((s) => Array.from({ length: Math.round((s.long / long) * hairs.length) + 1 }, (_, i, { length } = { length: Math.round((s.long / long) * hairs.length) + 1 }) => s.at(i / length))).sort((a, b) => a.x - b.x), home = hairs.map(() => new T.Vector2())
    order.forEach((h, i) => home[h].copy(dotsOf[Math.min(dotsOf.length - 1, Math.floor((i / order.length) * dotsOf.length))]))
    const p = new T.Vector3(), q = new T.Vector3(), centre = new T.Vector3(), ahead = new T.Vector3(), over = new T.Vector3()
    const drum = (s: number, vol = 0.2): Cue => [s, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol }); sound.hiss({ from: 140, to: 60, dur: 0.25, vol: vol * 0.5 }) }], pad = (s: number, dur: number, ...n: number[]): Cue => [s, () => n.forEach((k) => sound.note(k, { voice: 'organ', dur, vol: 0.05 }))]
    const PACE = 5.2, growl = (vol: number, dur: number) => { for (const [a, b, c] of [[95, 150, 62], [71, 118, 50], [142, 226, 96]]) { sound.glide(a, b, { dur: dur * 0.3, type: 'sawtooth', vol: vol * 0.7 }); sound.glide(b, c, { dur: dur * 0.8, type: 'sawtooth', vol: vol * 0.7, delay: dur * 0.25 }) } sound.hiss({ from: 700, to: 180, dur, vol: vol * 1.5 }) }
    return {
      seconds: END,
      cues: [
        pad(0.2, 3, 33, 40), pad(2.8, 2.6, 33, 45, 48, 52), ...Array.from({ length: 10 }, (_, i): Cue => [GATHER + 0.2 + i * 0.36, () => sound.note([69, 72, 76, 79, 81, 84, 81, 84, 88, 93][i], { voice: 'glass', dur: 1.1, vol: 0.055 })]),
        // Soft paws, on the beat.
        ...Array.from({ length: 7 }, (_, i): Cue => drum(WALK + 0.2 + i * (Math.PI / PACE), i % 2 ? 0.14 : 0.22)), ...['45:1 48:.5 50:1 48:.5 45:1', '45:1 48:.5 52:1 50:.5 48:1 45:1'].map((tune, i): Cue => [WALK + 0.2 + i * 2.4, () => { sound.tune(tune, { bpm: 150, voice: 'brass', vol: 0.05 }) }]), pad(WALK, 2.3, 33, 45, 52), pad(WALK + 2.3, 2, 29, 41, 48),
        pad(STOP, 0.8, 28, 40), [ROAR, () => { growl(0.13, 1.7); [28, 33, 40].forEach((n) => sound.note(n, { voice: 'organ', dur: 2, vol: 0.07 })) }],
        [LEAP, () => { sound.hiss({ from: 300, to: 2600, dur: 1, vol: 0.12 }); sound.tune('57:.5 64:.5 69:.5 76:.5 81:.5 88:1', { bpm: 420, voice: 'glass', vol: 0.09 }) }],
        pad(WRITE, 1.5, 41, 48, 57, 60), pad(WRITE + 1.4, 1.3, 43, 50, 59, 62), ...[0, 1, 2, 3].map((i): Cue => [WRITE + 0.8 + i * 0.42, () => sound.note([69, 76, 81, 88][i], { voice: 'bell', dur: 1.6, vol: 0.11 })]),
        [DONE, () => { perform(); [33, 45, 52, 57, 61, 64, 69].forEach((n) => sound.note(n, { voice: 'organ', dur: 4, vol: 0.055 })) }],
        // It purrs.
        ...Array.from({ length: 26 }, (_, i): Cue => [WINK - 0.6 + i * 0.085, () => sound.hiss({ from: 170 + 40 * (Math.floor(i / 9) % 2), to: 110, dur: 0.075, vol: 0.13 })]), [WINK + 0.25, () => sound.tune('88:.5 93:1', { bpm: 260, voice: 'glass', vol: 0.07 })],
      ],
      shots: [{ at: 0, turn: -8, pitch: 30, near: 0.62, target: [2, 1, -1] }, { at: GATHER + 1, turn: -5, pitch: 24, near: 0.86, target: [2, 3, -1] }, { at: WALK - 0.9, turn: -3, pitch: 9, near: 1 }, { at: ROAR + 0.2, turn: 2, pitch: 6, near: 0.97 }, { at: WRITE, pitch: 8, near: 1 }, { at: DONE, pitch: 10, near: 0.98 }, { at: END, pitch: 13 }],
      light: (t) => ({ night: 1, sky: ['#05060f', '#241a35'], sun: '#ffc58a', dim: lerp(0.6, 0.28, ramp(t, GATHER, WALK)) + 0.35 * ramp(t, WRITE, DONE) + 0.7 * hold(t, ROAR, ROAR + 0.15, ROAR + 0.9, LEAP), much: 0.9 * hold(t, 0.1, 1.2, END - 1.5, END) }),
      play(t) {
        air.aim(); name.lay(0.44, 0.42); sign.lay()
        const out = 1 - ramp(t, END - 1.7, END - 0.05), roar = hold(t, ROAR - 0.15, ROAR + 0.2, ROAR + 1.1, ROAR + 1.5), walk = hold(t, WALK - 0.2, WALK + 0.5, STOP - 0.5, STOP), leap = part(t, LEAP, WRITE + 1.2), crouch = hold(t, LEAP - 0.6, LEAP - 0.12, LEAP - 0.05, LEAP + 0.3) + 0.5 * roar
        const pace = part(t, WALK, STOP), body = joints(Math.max(0, Math.min(t, STOP) - WALK) * PACE, Math.max(walk, leap > 0 ? 0.0 : 0), roar, t * 2.6, Math.min(1, crouch)), L = reach * 1.02, x = lerp(-0.4, 0, pace) + leap * 0.36, y = -0.1 + 0.14 * Math.sin(Math.min(1, leap * 1.1) * Math.PI * 0.55), rear = 0.3 * Math.sin(Math.min(1, leap * 1.6) * Math.PI) * (leap > 0 ? 1 : 0), turn = -0.55 * hold(t, STOP - 0.3, ROAR - 0.1, LEAP - 0.7, LEAP - 0.2)
        air.put(x, y, 0, centre); ahead.copy(name.right).multiplyScalar(Math.cos(turn)).addScaledVector(air.front, -Math.sin(turn)); over.crossVectors(ahead, up)
        const shake = roar * 0.006 * Math.sin(t * 70), cr = Math.cos(rear), sr = Math.sin(rear)
        const place = (px: number, py: number, pz: number, to: T.Vector3) => to.copy(centre).addScaledVector(ahead, (px * cr - (py - 0.3) * sr) * L).addScaledVector(up, (px * sr + (py - 0.3) * cr + 0.3) * L).addScaledVector(over, pz * L)
        const ends = LIMBS.map((l) => { const a = l.from(body), b = l.to(body), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return { a, dx, dy, nx: -dy / d, ny: dx / d } })
        hairs.forEach((h, i) => {
          const l = LIMBS[h.limb], e = ends[h.limb], r = l.ball ? l.ra * 2 * Math.sqrt(h.k * (1 - h.k)) : lerp(l.ra, l.rb, h.k), c = Math.cos(h.a) * r, flip = e.nx * 0 + e.ny < 0 ? -1 : 1
          place(e.a[0] + e.dx * h.k + e.nx * c * flip, e.a[1] + e.dy * h.k + e.ny * c * flip + shake, l.z + Math.sin(h.a) * r * (h.limb < 4 ? 0.82 : 1), p)
          const begin = GATHER + 1.6 * dice(i, 14) + 0.5 * (1 - (where[i] + 0.75) / 1.4), come = ramp(t, begin, begin + 1.9)
          let size = 0.34 * h.size, k = h.glow * (0.85 + 0.15 * Math.sin(t * 5 * (0.5 + dice(i, 15)) + i)) * (1 + 0.5 * roar), tint = h.tint
          if (come < 1) { q.copy(town[i]); const rise = come * (1 - come) * 4; p.lerp(q, 1 - come); p.y += reach * 0.12 * rise; p.x += Math.sin(i + come * 5) * 1.6 * rise; p.z += Math.cos(i * 1.7 + come * 5) * 1.6 * rise; tint = blend(LAMP, h.tint, come); k *= ramp(t, begin - 0.9, begin); size = lerp(0.2, size, come) }
          // In the middle of the leap it runs out of tiger, and into letters.
          const w = WRITE + 0.9 * (1 - (home[i].x / name.wide + 0.5)) * 0.55 + 0.35 * dice(i, 16), go = ramp(t, w - 0.35, w + 1.25)
          if (go) { name.put({ x: home[i].x + 0.075 * (dice(i, 17) - 0.5), y: home[i].y + 0.075 * (dice(i, 18) - 0.5) + 0.01 * Math.sin(t * 1.5 + i) }, q); p.lerp(q, go).addScaledVector(name.front, reach * 0.1 * Math.sin(go * Math.PI)).addScaledVector(up, reach * 0.06 * Math.sin(go * Math.PI) * Math.sin(i)); size = lerp(size, 0.3 * h.size, go); k = lerp(k, 0.55, go) }
          p.addScaledVector(up, (1 - out) * reach * 0.35 * dice(i, 19))
          fur.put(i, p, size, tint, k * out)
        })
        // Eyes and nose are the last lights. When the name is there, somebody looks out through the two Os.
        for (let i = hairs.length; i < N; i++) {
          const n = N - 1 - i, seen = ramp(t, WALK - 1.6, WALK - 0.8) * (1 - ramp(t, LEAP + 0.3, WRITE + 0.3)), [hx, hy] = body.head
          if (n < 2) { place(hx + 0.058, hy + 0.036 + shake, (n ? 1 : -1) * 0.052 + (n ? 0.02 : -0.02), p); fur.put(i, p, 1.25 + 0.4 * roar, EYE, seen * (Math.sin(t * 1.9) > 0.985 ? 0 : 1.1)) }
          else if (n === 2) { place(body.snout[0] + 0.036, body.snout[1] + 0.016, 0, p); fur.put(i, p, 0.7, [1, 0.5, 0.5], seen) } else fur.put(i, p, 0, FUR, 0)
        }
        const open = ramp(t, DONE + 0.5, DONE + 1.1) * out, blink = Math.max(hold(t, WINK - 0.75, WINK - 0.66, WINK - 0.64, WINK - 0.52), 0), look = 0.07 * (hold(t, DONE + 1.2, DONE + 1.4, WINK - 1, WINK - 0.8) - hold(t, WINK + 1, WINK + 1.2, WINK + 2, WINK + 2.3))
        for (let i = 0; i < 2 * EYES; i++) {
          const right = i >= EYES, stroke = name.strokes[right ? 3 : 0], m = stroke.at(0), o = stroke.at(0.5), j = i % EYES, wink = right ? hold(t, WINK, WINK + 0.12, WINK + 0.45, WINK + 0.62) : 0, lid = open * (1 - Math.max(blink, wink)), rim = j < 150, ex = rim ? (j / 149 - 0.5) * 0.52 : (dice(j, 21) - 0.5) * 0.5, high = 0.2 * Math.max(0, 1 - (ex / 0.26) ** 2), ey = rim ? (j % 2 ? high : -high) : (dice(j, 22) * 2 - 1) * high, r = Math.hypot(ex, ey)
          // A slit for a pupil.
          const slit = !rim && Math.abs(ex - look * 0.8) < 0.05 * (1 - Math.abs(ey) / 0.24)
          name.put({ x: (m.x + o.x) / 2 + ex, y: (m.y + o.y) / 2 + ey * Math.max(0.04, lid) }, p); eyes.put(i, p, rim ? 0.4 : 0.5 + 0.3 * dice(j, 23), blend([1, 0.95, 0.35], EYE, r * 4), slit ? 0 : 0.8 * open * (0.35 + 0.65 * Math.min(1, lid * 2)))
        }
        // The roar blows a ring of sparks out over the city.
        for (let i = 0; i < STRAY; i++) {
          const age = t - ROAR - 0.1 - 0.7 * dice(i, 24), a = dice(i, 25) * TAU, v = 0.35 + 0.65 * dice(i, 26), wide = v * 0.42 * Math.sqrt(-Math.log(1 - 0.97 * dice(i, 27))) * 0.7
          if (age < 0 || age > 1.7) { stray.put(i, p, 0, LAMP, 0); continue }
          place(body.snout[0] + 0.05, body.snout[1] - 0.03, 0, p); p.addScaledVector(ahead, reach * 0.95 * v * (1 - Math.exp(-age * 2))).addScaledVector(up, Math.sin(a) * reach * wide * (1 - Math.exp(-age * 1.8)) - age * age * 0.6).addScaledVector(over, Math.cos(a) * reach * wide * (1 - Math.exp(-age * 1.8)))
          stray.put(i, p, 0.42, blend(PALE, FUR, age), (1 - age / 1.7) * 0.8)
        }
        const u = sign.uniforms
        u.time.value = t; u.reveal.value = ramp(t, WRITE + 0.9, DONE + 0.3); u.power.value = 0.6 * out ** 1.5; u.far.value = 0.75
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.setRGB(1, 0.55, 0.2); sea.power.value = (0.75 * ramp(t, GATHER + 1, WALK) + 0.6 * roar) * out
        fur.send(); stray.send(); eyes.send()
      },
    }
  },
})
