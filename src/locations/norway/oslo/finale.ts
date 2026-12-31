import * as T from 'three'
import { dice, hold, lerp, part, ramp, smooth } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { NOISE, heaven, mirror, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { RIM } from './edge'
import { canvas, screamer } from './munch'

export default defineFinale({
  text: 'First The Scream, then The Sun, both by [Edvard Munch](munch). The blue came straight out of the fjord. The last O was already there. It has been saying it since 1893.',
  source: 'https://en.wikipedia.org/wiki/The_Sun_(Munch)',

  // A brush that nobody holds. It dabs a sun on The Scream, fetches blue in the fjord, and writes. The last O is already there: it only needs a ring around it.
  show({ kit, root, sound, sky, facing, reach, perform }) {
    const RED = 0.8, SCREAM = 3.9, HUSH = 5.4, COME = 5.5, DAB = 6.9, DIP = 8.75, WRITE = 9.7, DONE = 15.3, END = 19.8, HOP = 0.26
    const name = spell('OSLO', { sky, facing, reach }), air = heaven({ sky, facing, reach }), sea = mirror(root, RIM - 0.4), heart = new T.Vector3(), uniforms = canvas(root, heart)
    // The one who screams is going to be the last O.
    const LAST = name.strokes.at(-1)!, foot = new T.Vector3(), top = new T.Vector3(), eye = new T.Vector3(), scream = screamer(root, uniforms, foot, top, eye)

    // ---------- when it paints what ----------
    const ink = name.strokes.reduce((n, s) => n + s.long, 0), pace = (DONE - WRITE - HOP * (name.strokes.length - 1)) / ink
    let clock = WRITE, used = 0
    const strokes = name.strokes.map((s) => { const from = clock, before = used; clock += s.long * pace + HOP; used += s.long + 0.6; return { s, from, to: from + s.long * pace, before } })
    const along = (k: number) => lerp(k, smooth(k), 0.55)

    // ---------- the paint: a ribbon along every stroke, with the marks of the bristles in it ----------
    const COLUMNS = 96, WIDE = 0.108, CAP = 0.075, n = strokes.length * (COLUMNS + 1) * 2, spots = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage), run = new Float32Array(n * 4), index: number[] = []
    const edge = strokes.flatMap(({ s, before }, i) => Array.from({ length: COLUMNS + 1 }, (_, c) => {
      const d = lerp(-CAP, s.long + CAP, c / COLUMNS), k = Math.min(1, Math.max(0, d / s.long)), w = s.way(k), p = s.at(k).addScaledVector(w, d - k * s.long), a = s.at(Math.max(0, k - 0.035)), b = s.at(Math.min(1, k + 0.035)), side = b.sub(a).normalize(), v = (i * (COLUMNS + 1) + c) * 2
      for (const e of [0, 1]) run.set([d, e * 2 - 1, before, s.long], (v + e) * 4)
      if (c < COLUMNS) index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2)
      return [new T.Vector2(p.x + side.y * WIDE, p.y - side.x * WIDE), new T.Vector2(p.x - side.y * WIDE, p.y + side.x * WIDE)]
    })).flat()
    const wet = { pen: { value: 0 }, power: { value: 1 } }
    show(root, new T.Mesh(new T.BufferGeometry().setAttribute('position', spots).setAttribute('run', new T.BufferAttribute(run, 4)).setIndex(index), new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: wet, vertexShader: 'attribute vec4 run;varying vec4 r;void main(){r=run;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `${NOISE}
        varying vec4 r;uniform float pen,power;
        void main(){
          float d=r.x,v=r.y,seed=r.z*7.3,age=pen-r.z-d;
          // Every bristle draws its own line, and they do not all let go at the same time.
          float hair=cloud(vec2(d*2.2+seed,v*7.+seed)),fine=cloud(vec2(d*3.+seed,v*15.+seed)),h=hair*.6+fine*.4;
          float tip=age+.05-.07*v*v-.05*h,start=d+${CAP.toFixed(3)}-.06*v*v-.05*h,stop=r.w+${CAP.toFixed(3)}-d-.05*v*v-.09*fine;
          float on=smoothstep(0.,.018,tip)*smoothstep(0.,.018,start)*smoothstep(0.,.018,stop);
          float wide=abs(v)+.24*(cloud(vec2(d*6.+seed,sign(v)*3.+seed))-.35)+.1*(fine-.5),body=1.-smoothstep(.84,.92,wide);
          // Towards the end of a stroke there is less paint left on the brush.
          float dry=smoothstep(.45,1.,d/r.w)*.42;body*=smoothstep(dry-.07,dry+.05,h+.06);
          float ridge=cloud(vec2(d*3.+seed,v*15.+seed+.55))-fine;
          vec3 c=mix(vec3(.03,.07,.3),vec3(.1,.27,.68),smoothstep(.25,.75,h));
          c=mix(c,vec3(.2,.55,.72),smoothstep(.66,.8,hair)*.6);c+=ridge*vec3(.3,.34,.4);
          // Where it is still wet, the sun shines in it.
          float fresh=exp(-max(age,0.)*1.1);c+=vec3(1.,.85,.55)*smoothstep(.14,.42,ridge+.1*(1.-abs(v-.3)))*(.16+.5*fresh);
          float rim=(1.-smoothstep(.9,1.,wide))*(1.-body)*.5;
          gl_FragColor=vec4(mix(vec3(1.,.95,.72),c,body),max(body,rim)*on*power);
        }`,
    })), 1)

    // ---------- the brush: 1 is as tall as a letter, and the tip is at 0 ----------
    const brush = kit.live(root), bristles = kit.live(brush), body = kit.live(brush), TOP = 0.42
    const oil = new T.MeshStandardMaterial({ color: '#ffd23e', roughness: 0.22, emissive: '#ffb31a', emissiveIntensity: 0 }), YELLOW = new T.Color('#ffd23e'), BLUE = new T.Color('#12339c')
    const shape = (thick: number, upTo: number): [number, number][] => Array.from({ length: 13 }, (_, i) => { const k = (i / 12) * upTo; return [i ? 0.112 * thick * Math.sin(Math.min(1, k * 1.25) ** 0.62 * 1.5708) * (1 - 0.3 * Math.max(0, k - 0.55) / 0.45) : 0, k * TOP] })
    const hairs = [kit.lathe(bristles, '#c99a5b', shape(1, 1), 0, 0, 0, 22), kit.lathe(bristles, oil, shape(1.07, 0.62), 0, 0, 0, 22)].map((m) => ({ m, still: Float32Array.from(m.geometry.attributes.position.array) }))
    kit.lathe(body, '#d9dde3', [[0.078, 0], [0.086, 0.02], [0.08, 0.05], [0.08, 0.13], [0.087, 0.15], [0.078, 0.18], [0.066, 0.25], [0, 0.25]], 0, TOP - 0.01, 0, 22)
    kit.lathe(body, '#a8321f', [[0.06, 0], [0.085, 0.14], [0.088, 0.24], [0.062, 0.5], [0.04, 0.85], [0.034, 1.0], [0, 1.0]], 0, TOP + 0.22, 0, 22)
    kit.lathe(body, '#f3e3bd', [[0.034, 0], [0.036, 0.06], [0.026, 0.12], [0, 0.135]], 0, TOP + 1.21, 0, 16)

    // ---------- where the tip is ----------
    const fjord = new T.Vector3(-11.5, 0, 11.5), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0)
    const spot = (x: number, y: number, near: number, to: T.Vector3) => name.put({ x, y }, to).addScaledVector(name.front, near * name.size)
    /** Goes from one place to the next in an arc towards the audience. */
    const go = (k: number, to: T.Vector3, bow: number) => to.copy(a).lerp(b, k).addScaledVector(name.front, bow * name.size * 4 * k * (1 - k))
    const tip = (t: number, to: T.Vector3) => {
      const first = strokes[0].s.at(0)
      if (t < DAB) { spot(1.9, 1.5, 0.9, a); b.copy(heart).addScaledVector(name.front, name.size * 0.02); return go(ramp(t, COME, DAB), to, 0.25) }
      if (t < DIP) { a.copy(heart).addScaledVector(name.front, name.size * 0.02); b.copy(fjord); b.y = -0.12 * name.size; return go(ramp(t, DAB + 0.45, DIP), to, 0.15) }
      if (t < WRITE) { a.copy(fjord); a.y = -0.12 * name.size; spot(first.x, first.y, 0, b); return go(ramp(t, DIP + 0.12, WRITE), to, 0.12) }
      for (let i = 0; i < strokes.length; i++) {
        const { s, from, to: until } = strokes[i], next = strokes[i + 1]
        if (t <= until) { const p = s.at(along(part(t, from, until))); return spot(p.x, p.y, 0, to) }
        if (next && t < next.from) { const p = s.at(1), q = next.s.at(0); spot(p.x, p.y, 0, a); spot(q.x, q.y, 0, b); return go(ramp(t, until, next.from), to, 0.16) }
      }
      // One proud look at it, and off.
      const p = strokes.at(-1)!.s.at(1), k = ramp(t, DONE, DONE + 0.9), off = part(t, DONE + 1.5, DONE + 2.7) ** 2
      spot(p.x, p.y, 0, a); spot(name.wide / 2 - 0.42, -0.86, 0.25, b); go(k, to, 0.1)
      return to.addScaledVector(name.right, 1.6 * off * name.size).addScaledVector(up, 2.4 * off * name.size)
    }
    const at = new T.Vector3(), then = new T.Vector3(), handle = new T.Vector3(), x = new T.Vector3(), z = new T.Vector3(), lag = new T.Vector3(), m = new T.Matrix4()
    const DROPS = 34, blue = kit.lit('#1b46b8'), yellow = kit.lit('#ffd23e'), drops = Array.from({ length: DROPS }, (_, i) => { const g = kit.live(root); kit.ball(g, i < 22 ? blue : yellow, 0.2 + 0.24 * dice(i, 1)); return g })

    // ---------- what you hear: the brush sings higher the higher it is ----------
    const SCALE = [66, 69, 71, 74, 76, 78, 81, 83, 86, 88, 90], song: Cue[] = strokes.flatMap(({ s, from, to }) => Array.from({ length: Math.round((to - from) / 0.165) }, (_, i): Cue => { const at = from + i * 0.165, y = s.at(along(part(at, from, to))).y; return [at, () => sound.note(SCALE[Math.round((y + 0.5) * 10)], { voice: 'glass', dur: 0.6, vol: i % 4 ? 0.05 : 0.07 })] }))
    const pad = (at: number, dur: number, vol: number, ...n: number[]): Cue => [at, () => n.forEach((k) => sound.note(k, { voice: 'organ', dur, vol }))]
    const warm = new T.Color(1, 0.36, 0.12), gold = new T.Color(1, 0.84, 0.45)
    return {
      seconds: END,
      cues: [
        pad(0.1, 2, 0.05, 38, 45), pad(1.8, 1.4, 0.055, 38, 45, 53), pad(2.9, 1.2, 0.06, 37, 44, 53, 56), ...[[0.8, 74], [1.3, 77], [1.8, 76], [2.3, 73], [2.7, 74], [3, 80], [3.3, 79], [3.55, 82]].map(([s, n]): Cue => [s, () => sound.note(n, { voice: 'glass', dur: 0.9, vol: 0.06 })]),
        [SCREAM - 1.1, () => sound.hiss({ from: 200, to: 1600, dur: 1.3, vol: 0.09 })],
        [SCREAM, () => { for (const [a, b, c] of [[620, 1180, 1130], [655, 1240, 1190], [585, 1110, 1010]]) { sound.glide(a, b, { dur: 0.6, vol: 0.05 }); sound.glide(b, c, { dur: 1, vol: 0.045, delay: 0.45 }) } [37, 38, 43, 44].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.4, vol: 0.06 })) }],
        // The brush sails in, and says dab.
        [COME + 0.4, () => sound.hiss({ from: 500, to: 1100, dur: 0.9, vol: 0.04 })], [DAB, () => { sound.note(50, { voice: 'wood', dur: 0.3, vol: 0.2 }); sound.tune('62:.5 66:.5 69:.5 74:.5 78:.5 81:2', { bpm: 330, voice: 'glass', vol: 0.09 }); sound.hiss({ from: 300, to: 2400, dur: 1.4, vol: 0.05 }) }], pad(DAB, 2.4, 0.055, 38, 50, 57, 62, 66),
        [DIP - 0.06, () => { sound.hiss({ from: 1500, to: 260, dur: 0.6, vol: 0.17 }); sound.glide(190, 620, { dur: 0.18, vol: 0.07, delay: 0.12 }); sound.glide(260, 840, { dur: 0.14, vol: 0.05, delay: 0.3 }) }],
        ...song, ...strokes.map(({ s, from, to }): Cue => [from, () => sound.hiss({ from: 1900, to: s.long > 2 ? 1000 : 1300, dur: to - from, vol: 0.055 })]),
        ...strokes.map(({ from, to }, i): Cue => pad(from, to - from + 0.35, 0.045, ...[[43, 50, 59, 62], [47, 54, 62, 66], [40, 52, 59, 67], [45, 52, 57, 64]][i])),
        [DONE, () => { perform(); [38, 50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 4.3, vol: 0.065 })); sound.tune('74:.5 78:.5 81:.5 86:3', { bpm: 220, voice: 'bell', vol: 0.11 }) }], [DONE + 1.5, () => sound.hiss({ from: 700, to: 2000, dur: 0.9, vol: 0.05 })],
      ],
      shots: [{ at: 0, turn: -7, pitch: 24, near: 0.72, target: [2, 1, 4] }, { at: 2.6, turn: -3, pitch: 11, near: 0.92 }, { at: SCREAM + 0.4, turn: 0, pitch: 7, near: 0.86 }, { at: DAB, turn: 2, pitch: 9, near: 0.97 }, { at: WRITE, turn: 0, pitch: 10, near: 0.98 }, { at: DONE, pitch: 9, near: 0.98 }, { at: END, pitch: 13 }],
      light(t) {
        const day = ramp(t, DAB, DAB + 2.2)
        return { night: lerp(0.85, 0.12, day), sky: day < 0.5 ? ['#5a1620', '#c8542a'] : ['#6fb0d0', '#ffe6a8'], sun: day < 0.5 ? '#ff6a3a' : '#ffd98a', dim: lerp(lerp(0.4, 0.75, ramp(t, RED, 3)) + 0.4 * hold(t, SCREAM, SCREAM + 0.2, HUSH - 0.5, HUSH), 1.1, day), much: 0.88 * hold(t, 0.3, 2.2, END - 1.6, END) * (1 - 0.75 * hold(t, HUSH, DAB, DAB, DAB + 1)) }
      },
      play(t) {
        air.aim(); name.lay(0.46, 0.4); name.put({ x: 0, y: -0.56 }, heart); name.put(LAST.at(0), foot); name.put(LAST.at(0.5), top)
        const out = 1 - ramp(t, END - 1.6, END - 0.05), day = ramp(t, DAB, DAB + 3)
        uniforms.time.value = t * 0.9 + 1.4 * ramp(t, SCREAM - 0.4, HUSH); uniforms.power.value = ramp(t, RED - 0.6, 3.1); uniforms.fade.value = out; uniforms.storm.value = hold(t, SCREAM - 1.2, SCREAM + 0.3, HUSH - 0.6, DAB)
        uniforms.sun.value = part(t, DAB, DAB + 3.8) ** 1.4; uniforms.figure.value = ramp(t, 1.5, 3.2); scream.figure.value = uniforms.figure.value; scream.hands.value = ramp(t, 2.9, SCREAM - 0.1)
        const paint = strokes.at(-1)!, joy = ramp(t, DONE + 1.1, DONE + 1.5)
        scream.gape.value = 0.72 * ramp(t, SCREAM - 0.45, SCREAM + 0.15) + 0.28 * (hold(t, SCREAM - 0.45, SCREAM + 0.15, HUSH - 0.2, HUSH + 0.5) + hold(t, paint.from, DONE - 0.2, DONE + 0.8, DONE + 1.2)); scream.smile.value = joy
        scream.gone.value = part(t, DAB + 0.6, DAB + 2.5); scream.ring.value = ramp(t, paint.from - 0.3, paint.to - 0.3); scream.day.value = ramp(t, DAB, DAB + 1.5); scream.stare.value = hold(t, COME + 0.2, COME + 0.7, DONE + 0.9, DONE + 1.2)
        uniforms.glow.value = hold(t, DONE - 0.2, DONE + 0.2, DONE + 0.4, DONE + 2.4)
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.copy(warm).lerp(gold, day); sea.power.value = (0.95 * ramp(t, RED, 3) - 0.35 * hold(t, HUSH, DAB, DAB + 0.4, DAB + 2)) * out

        edge.forEach((e, i) => { name.put(e, a); spots.setXYZ(i, a.x, a.y, a.z) }); spots.needsUpdate = true
        wet.power.value = out ** 1.5; wet.pen.value = strokes.reduce((far, { s, from, to, before }) => (t < from ? far : before + s.long * along(part(t, from, to)) + (t >= to ? 0.2 : 0)), -1)

        // The handle leans to the right and towards us, and a bit ahead of the tip. The bristles come after.
        brush.visible = t > COME && t < DONE + 2.75
        tip(t, at); eye.copy(at); tip(t - 0.12, then); lag.copy(at).sub(then).multiplyScalar(1 / (0.12 * name.size)); if (lag.length() > 3) lag.setLength(3)
        const steep = hold(t, DAB + 0.6, DIP - 0.15, DIP + 0.1, WRITE - 0.1), press = Math.max(hold(t, DAB - 0.08, DAB + 0.05, DAB + 0.2, DAB + 0.45), ...strokes.map(({ from, to }) => hold(t, from - 0.08, from + 0.12, to - 0.1, to + 0.08)))
        handle.copy(name.right).multiplyScalar(lerp(0.62, 0.22, steep)).addScaledVector(up, lerp(0.72, 1.4, steep)).addScaledVector(name.front, lerp(0.62, 0.1, steep)).addScaledVector(lag, 0.09).normalize()
        x.crossVectors(handle, name.front).normalize(); z.crossVectors(x, handle)
        brush.position.copy(at); brush.quaternion.setFromRotationMatrix(m.makeBasis(x, handle, z)); brush.scale.setScalar(name.size)
        const bx = 0.05 * press * lag.dot(x), bz = 0.05 * press * lag.dot(z), squash = 1 - 0.12 * press
        for (const { m: hair, still } of hairs) {
          const p = hair.geometry.attributes.position as T.BufferAttribute
          for (let i = 0; i < p.count; i++) { const h = still[i * 3 + 1] / TOP, k = 1 - (1 - h) ** 2, fat = 1 + 0.35 * press * (1 - h); p.setXYZ(i, still[i * 3] * fat + bx * k, still[i * 3 + 1] * squash, still[i * 3 + 2] * fat + bz * k) }
          p.needsUpdate = true
        }
        body.position.set(bx, TOP * (squash - 1), bz)
        const dipped = ramp(t, DIP - 0.05, DIP + 0.08); oil.color.copy(YELLOW).lerp(BLUE, dipped); oil.emissiveIntensity = 0.7 * (1 - dipped)

        // Splash in the fjord, and a few drops of sun.
        drops.forEach((g, i) => {
          const sea = i < 22, age = t - (sea ? DIP - 0.08 + 0.25 * dice(i, 2) : DAB), turn = dice(i, 3) * 6.283, v = 1.5 + 3.5 * dice(i, 4), y = (sea ? 6 + 7 * dice(i, 5) : 2 + 5 * dice(i, 5)) * age - 9 * age * age
          g.visible = age > 0 && age < 1.6 && (!sea || y > -0.2); if (!g.visible) return
          if (sea) g.position.set(fjord.x + Math.cos(turn) * (0.8 + v * age), y, fjord.z + Math.sin(turn) * (0.8 + v * age))
          else g.position.copy(heart).addScaledVector(name.right, Math.cos(turn) * v * 1.3 * age).addScaledVector(up, y).addScaledVector(name.front, (1 + v) * age)
          g.scale.setScalar(Math.min(1, (1.6 - age) * 2))
        })
      },
    }
  },
})
