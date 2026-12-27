import * as T from 'three'
import { TAU, dice, hold, lerp, ramp } from '@/engine/ease'
import { dots, spell } from '@/engine/letters'
import { banner, blend, dust, heaven, mirror, show, type Bands, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'

export const title = 'A thousand torches'
const FLAME: Tint = [1, 0.55, 0.16], WARM: Tint = [1, 0.82, 0.5], WHITE: Tint = [0.92, 0.96, 1]
const BANDS: Bands = [[0, [1, 0.8, 0.5]], [0.5, [0.85, 0.93, 1]], [1, [1, 0.8, 0.5]]]
const TORCHES = 1300, BIRDS = 270, WRITERS = 160

export default defineFinale({
  text: 'The torches come every December, for the [Nobel Peace Prize](nobel). The doves were new. Nobody had invited them, but nobody could think of a reason to say no either.',
  source: 'https://www.visitnorway.com/typically-norwegian/peace/',

  // The gentle one. Small lights from every part of the city find each other, and take off.
  show({ root, sound, sky, facing, reach, doors, perform, target }) {
    const START = 0.7, MEET = 6, RISE = 6.7, FLOCK = 8, WRITE = 11.8, DONE = 14.8, END = 19.7
    const name = spell('OSLO', { sky, facing, reach }), air = heaven({ sky, facing, reach }), sign = banner(root, name, BANDS, [0.5, 0.62, 1]), sea = mirror(root, 24.6), torch = dust(root, TORCHES * 2), glitter = dust(root, BIRDS * 5), square = new T.Vector3(), up = new T.Vector3(0, 1, 0)
    target('bells').getWorldPosition(square); square.y = 0.5
    // A stream from every part of town to the City Hall.
    const streams = doors.map(({ group: { position: d } }, i) => { const a = new T.Vector3(d.x, 0.55, d.z), side = new T.Vector3(square.z - d.z, 0, d.x - square.x).multiplyScalar((dice(i, 1) - 0.5) * 0.5); return new T.CatmullRomCurve3([a, a.clone().lerp(square, 0.35).add(side), a.clone().lerp(square, 0.7).addScaledVector(side, -0.4), square.clone()]) }), lengths = streams.map((s) => s.getLength()), most = Math.max(...lengths)
    const people = Array.from({ length: TORCHES }, (_, i) => { const s = i % streams.length; return { s, from: START + 1.7 * dice(i, 2) + 1.6 * (1 - lengths[s] / most), a: dice(i, 3) * TAU, r: 1 + 1.9 * Math.sqrt(dice(i, 4)), wide: (dice(i, 5) - 0.5) * 0.55, bird: i < BIRDS } })

    // ---------- the doves: two wings and a tail, all in one draw ----------
    const wing = (s: number) => [[0.16, 0, 0], [0.02, 0, s * 0.42], [-0.16, 0, 0], [0.02, 0, s * 0.42], [-0.2, 0, s * 0.86], [-0.16, 0, 0]], shape = [...wing(1), ...wing(-1), [0.42, 0.02, 0], [-0.05, 0.03, 0.085], [-0.05, 0.03, -0.085], [-0.05, 0.03, 0.085], [-0.5, 0, 0.15], [-0.05, 0.03, -0.085], [-0.5, 0, 0.15], [-0.5, 0, -0.15], [-0.05, 0.03, -0.085]].flat()
    const flap = new T.InstancedBufferAttribute(new Float32Array(BIRDS * 2), 2).setUsage(T.DynamicDrawUsage), geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(shape, 3)).setAttribute('flap', flap)
    const flock = show(root, new T.InstancedMesh(geo, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'attribute vec2 flap;varying float a;varying float w;void main(){float s=abs(position.z);vec3 p=position;float r=flap.x*(.55+s*.6);p.y+=sin(r)*s;p.z*=cos(r);w=s;a=flap.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}',
      fragmentShader: 'varying float a;varying float w;void main(){gl_FragColor=vec4(mix(vec3(1.,.97,.9),vec3(.68,.8,1.),smoothstep(.1,.85,w)),a*.9);}',
    }), BIRDS), 2)
    const spots = dots(name.strokes, name.strokes.reduce((n, s) => n + s.long, 0) / WRITERS), birds = Array.from({ length: BIRDS }, (_, i) => ({ home: spots[Math.floor((i % WRITERS) / WRITERS * spots.length)], free: i >= WRITERS, a: dice(i, 6) * TAU, b: dice(i, 7), c: dice(i, 8), speed: 0.8 + 0.4 * dice(i, 9), from: RISE + 1.5 * dice(i, 10) }))
    /** One mind, many wings: the flock turns inside itself while it crosses the sky. */
    const middle = new T.Vector3(), fly = (i: number, t: number, to: T.Vector3) => {
      const b = birds[i], q = t - RISE, wheel = b.a + q * 1.15 * b.speed, x = 0.62 * Math.sin(q * 0.72 - 0.5), y = 0.5 + 0.2 * Math.sin(q * 1.2 + 0.4), squeeze = 0.6 + 0.4 * Math.sin(q * 1.5 + b.b * 2), r = Math.sqrt(b.b)
      air.put(x, y, 0, middle)
      return to.copy(middle).addScaledVector(name.right, reach * 0.62 * r * Math.cos(wheel) * (1.25 - 0.4 * squeeze)).addScaledVector(up, reach * (0.2 * r * Math.sin(wheel + 0.8 * Math.sin(q * 0.9)) * squeeze + 0.1 * (b.c - 0.5) + 0.05 * Math.sin(wheel * 2 + b.c * 6))).addScaledVector(air.front, reach * 0.42 * r * Math.sin(wheel))
    }
    const place = (i: number, t: number, to: T.Vector3) => {
      const b = birds[i], me = people[i], rise = ramp(t, b.from, b.from + 2.3), w = WRITE + 1.2 * (b.home.x / name.wide + 0.5) + 0.4 * b.c - 0.6, land = ramp(t, w, w + 1.9)
      to.set(square.x + Math.cos(me.a) * me.r, square.y + 0.2, square.z + Math.sin(me.a) * me.r)
      if (rise) { fly(i, t, tmp); to.lerp(tmp, rise); to.y += reach * 0.1 * Math.sin(rise * Math.PI) }
      // The ones that did not get a place go for a round about the name.
      const round = b.a + t * 0.55 * b.speed, far = 0.62 + 0.1 * b.b
      if (land) to.lerp(b.free ? name.put({ x: name.wide * far * Math.cos(round), y: (0.72 + 0.3 * b.c) * Math.sin(round) }, tmp).addScaledVector(name.front, -reach * 0.12 * Math.sin(round)) : name.put({ x: b.home.x, y: b.home.y + 0.012 * Math.sin(t * 1.6 + i) }, tmp), land).addScaledVector(name.front, reach * 0.14 * Math.sin(land * Math.PI))
      if (t > END - 2.2) { const go = ramp(t, END - 2.2 + 0.5 * b.c, END + 0.3); to.addScaledVector(up, reach * 0.9 * go * go).addScaledVector(name.right, reach * (b.home.x / name.wide) * 0.9 * go) }
      return land
    }
    const tmp = new T.Vector3(), p = new T.Vector3(), q = new T.Vector3(), m = new T.Matrix4(), x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3()
    const pad = (s: number, dur: number, ...n: number[]): Cue => [s, () => n.forEach((k) => sound.note(k, { voice: 'organ', dur, vol: 0.045 }))], sing = (s: number, tune: string, vol = 0.07): Cue => [s, () => sound.tune(tune, { bpm: 100, voice: 'glass', vol })], wings = (s: number, vol: number): Cue => [s, () => { for (let i = 0; i < 9; i++) sound.hiss({ from: 900 + 300 * dice(i, 11), to: 500, dur: 0.12, vol: vol * (1 - i / 12), delay: i * 0.085 + 0.03 * dice(i, 12) }) }]
    return {
      seconds: END,
      cues: [
        // A quiet song for walking. More people join in with every line.
        pad(0.2, 2.6, 41, 53), sing(0.6, '65:1 67:1 69:1.5 67:.5'), pad(2.6, 2.6, 46, 53, 58), sing(3, '70:1 69:1 67:2'), pad(5, 2, 48, 55, 60, 64), sing(5.4, '67:1 69:1 72:2'),
        ...Array.from({ length: 11 }, (_, i): Cue => [1 + i * 0.5, () => sound.note(i % 2 ? 48 : 41, { voice: 'wood', dur: 0.12, vol: 0.05 + 0.004 * i })]),
        wings(RISE, 0.12), wings(RISE + 0.7, 0.13), wings(RISE + 1.5, 0.09), pad(RISE + 0.3, 2.4, 41, 53, 60, 65, 69), sing(RISE + 0.6, '77:1 79:1 81:1.5 79:.5 77:1 74:1 72:2', 0.08), pad(RISE + 2.7, 2.4, 38, 50, 57, 62, 65), pad(WRITE - 0.2, 2, 46, 53, 58, 62, 70), sing(WRITE, '74:1 77:1 82:2', 0.08), pad(WRITE + 1.6, 1.6, 48, 55, 60, 64, 72), sing(WRITE + 1.9, '81:.5 79:.5 77:.5 79:.5', 0.08),
        [DONE, () => { perform(); [41, 53, 60, 65, 69, 72, 77].forEach((n) => sound.note(n, { voice: 'organ', dur: 4, vol: 0.055 })); sound.tune('77:.5 81:.5 84:.5 89:3', { bpm: 170, voice: 'bell', vol: 0.09 }) }], wings(END - 2.1, 0.11),
      ],
      shots: [{ at: 0, turn: -6, pitch: 40, near: 0.72, target: [-1, 0, 0] }, { at: 4, turn: 0, pitch: 34, near: 0.52, target: [square.x, 0.8, square.z] }, { at: RISE, turn: 4, pitch: 22, near: 0.42, target: [square.x, 2.4, square.z] }, { at: FLOCK + 1, turn: 2, pitch: 9, near: 0.95 }, { at: WRITE, turn: -2, pitch: 8, near: 0.97 }, { at: DONE, pitch: 10, near: 0.98 }, { at: END, pitch: 14 }],
      light: (t) => ({ night: 1, sky: ['#060b20', '#2a3563'], sun: '#ffd2a0', dim: 0.28 + 0.2 * ramp(t, START, MEET) + 0.3 * ramp(t, FLOCK, DONE), much: 0.9 * hold(t, 0.1, 1.2, END - 1.5, END) }),
      play(t) {
        air.aim(); name.lay(0.47, 0.42); sign.lay()
        const out = 1 - ramp(t, END - 1.7, END - 0.05)
        people.forEach((me, i) => {
          const k = ramp(t, me.from, me.from + 4.1), on = ramp(t, me.from - 0.6, me.from), gone = me.bird ? ramp(t, birds[i].from + 0.2, birds[i].from + 1.1) : 0
          streams[me.s].getPoint(k, p); streams[me.s].getTangent(k, q); const ring = ramp(k, 0.72, 1)
          p.x += -q.z / (q.length() || 1) * me.wide * 2 * (1 - ring) + Math.cos(me.a) * me.r * ring; p.z += q.x / (q.length() || 1) * me.wide * 2 * (1 - ring) + Math.sin(me.a) * me.r * ring; p.y += 0.05 * Math.abs(Math.sin(t * 6 + i))
          const flicker = 0.8 + 0.2 * Math.sin(t * 13 + i * 2.3) * Math.sin(t * 7.1 + i), glow = on * (1 - gone) * flicker * (1 - ramp(t, END - 2, END - 0.3))
          torch.put(i * 2, p, 0.24, WARM, glow * (1 - 0.35 * ring)); torch.put(i * 2 + 1, p, 0.9, FLAME, glow * (0.09 - 0.055 * ring))
        })
        birds.forEach((b, i) => {
          const land = place(i, t, p); place(i, t + 0.06, q); x.copy(q).sub(p); const speed = x.length()
          // In the name they hover, and look at each other.
          x.normalize().lerp(tmp.copy(name.right).multiplyScalar(i % 2 ? 1 : -1).addScaledVector(up, 0.35), b.free ? 0 : speed < 1e-4 ? 1 : land ** 4 * (1 - ramp(t, END - 2.2, END - 1.6))).normalize()
          y.copy(up).addScaledVector(name.front, 0.75 * land + 0.35).addScaledVector(x, 0); z.crossVectors(x, y).normalize(); y.crossVectors(z, x)
          const seen = ramp(t, b.from + 0.1, b.from + 0.8) * out, size = lerp(reach * 0.04, name.size * (b.free ? 0.1 : 0.15), land) * (0.85 + 0.3 * b.c) * Math.max(0.001, seen)
          m.makeBasis(x, y, z).scale(tmp.setScalar(size)).setPosition(p); flock.setMatrixAt(i, m)
          flap.setXY(i, lerp(0.95, 0.5, land) * Math.sin(t * lerp(15, 7.5, land) * b.speed + b.a) + 0.18, seen)
          for (let n = 0; n < 5; n++) { const late = t - 0.07 * (n + 1), k = seen * (1 - n / 5) * (1 - 0.75 * land); if (k < 0.01) { glitter.put(i * 5 + n, p, 0, WHITE, 0); continue } place(i, late, q); q.y -= 0.1 * n; glitter.put(i * 5 + n, q, 0.3, blend(WARM, WHITE, Math.min(1, (t - b.from) / 3)), 0.5 * k) }
        })
        flock.instanceMatrix.needsUpdate = flap.needsUpdate = true
        const u = sign.uniforms
        u.time.value = t; u.reveal.value = ramp(t, WRITE + 0.7, DONE + 0.4); u.power.value = 0.2 * out ** 1.5 * (1 + 0.6 * hold(t, DONE, DONE + 0.2, DONE + 0.3, DONE + 2)); u.far.value = 0.85
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.setRGB(1, lerp(0.6, 0.85, ramp(t, RISE, WRITE)), lerp(0.25, 0.85, ramp(t, RISE, WRITE))); sea.power.value = (0.5 * ramp(t, 2, MEET) + 0.15 * ramp(t, WRITE, DONE)) * out
        torch.send(); glitter.send()
      },
    }
  },
})
