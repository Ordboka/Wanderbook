import * as T from 'three'
import { boing, hold, lerp, part, pop, ramp } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { NOISE, mirror, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { V, regatta, sheep, size, snekke } from './parts'

/** Letters as a boat would write them: no corners it could not get round. */
const WAKE: Record<string, [wide: number, draw: Pen]> = {
  A: [0.74, (p) => [bends(0.06, [0, 0], [0.37, 1.13], [0.74, 0]), p([0.15, 0.33], [0.59, 0.33])]],
  G: [0.76, () => { const p = arc(new T.Path(), 0.38, 0.5, 0.38, 0.5, 48, 325); bends(0.07, [0.691, 0.213], [0.76, 0.46], [0.43, 0.46]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  D: [0.7, () => [arc(bends(0.1, [0, 0], [0, 1], [0.24, 1]), 0.24, 0.5, 0.46, 0.5, 90, -90).lineTo(0, 0) as T.Path]],
  E: [0.56, (p) => [bends(0.1, [0.56, 1], [0, 1], [0, 0], [0.56, 0]), p([0.03, 0.52], [0.48, 0.52])]],
  R: [0.62, (p) => [arc(bends(0.1, [0, 0], [0, 1], [0.3, 1]), 0.3, 0.74, 0.29, 0.26, 90, -90).lineTo(0.06, 0.48) as T.Path, p([0.3, 0.46], [0.62, 0])]],
}
const TALL = 4.5, X0 = 1, Z0 = 18.95, ROW = 23.1, WIDE = 0.082 * TALL
interface Crew { from: [x: number, z: number]; stroke: number; go: number; write: number; wood: string; coat: string; pitch: number; hat?: string; guest?: 'sheep' | 'granny' | 'child' | 'captain' }
// One boat for every stroke, from west to east, and how its engine sounds: every one a little different.
const LAST = 7
const BOATS: Crew[] = [
  { from: [-16.8, 12.8], stroke: 0, go: 0.5, write: 6.2, wood: '#b9783c', coat: '#d8573c', pitch: 43, guest: 'child' },
  { from: [-13.2, 14], stroke: 1, go: 1.6, write: 9.5, wood: '#fffdf6', coat: '#3b7ea1', pitch: 50, guest: 'granny' },
  { from: [-4.4, 16], stroke: 2, go: 1, write: 6.7, wood: '#a8622f', coat: '#e9b23b', pitch: 47, hat: '#23356b' },
  { from: [-8.6, 15.6], stroke: 3, go: 1.3, write: 7.2, wood: '#3f7f9f', coat: '#f2efe8', pitch: 45, guest: 'sheep' },
  { from: [3, 16.2], stroke: 4, go: 2, write: 7.9, wood: '#c58a4a', coat: '#5b9a78', pitch: 52 },
  { from: [6.4, 15.6], stroke: 5, go: 2.4, write: 10.9, wood: '#c8453a', coat: '#23356b', pitch: 48, guest: 'child' },
  { from: [10, 15], stroke: 6, go: 2.2, write: 8.2, wood: '#fffdf6', coat: '#8c4fa0', pitch: 42, guest: 'captain' },
  { from: [16, 11.4], stroke: 7, go: 2.8, write: 11.5, wood: '#b9783c', coat: '#e8402f', pitch: 40, hat: '#f0d9a0' },
]
const PACE = 3, BEAT = 0.42, TOGETHER = 5.78, STALL = 12.15, AGAIN = 14.15, WRITTEN = 15.2, END = 19.4

export default defineFinale({
  text: 'A small wooden boat with a slow engine is called a snekke, or a sjekte. About 170 little workshops in Norway once made the engines. People are so fond of the sound that you can buy recordings of it.',
  source: 'https://www.woodenboat.com/online-exclusives/snekke',

  // A still summer evening. Boats leave the harbours one by one, all tonking at their own speed, find a common beat, and write the name in the water. One engine stops.
  show({ kit, root, sound, sparks, perform }) {
    regatta.root = root
    const name = spell('AGDER', { sky: (x, y) => V(x, y, 0), facing: () => 0, reach: 1 }, WAKE), glitter = mirror(root, 25.6), clock = { t: { value: 0 }, gleam: { value: -1 } }
    glitter.color.value.set(1, 0.62, 0.3)
    const lay = (p: { x: number; y: number }) => V(X0 + p.x * TALL, 0, Z0 - p.y * TALL), dir = (w: { x: number; y: number }) => V(w.x, 0, -w.y)

    // ---------- where everybody goes ----------
    const ways = BOATS.map(({ from, stroke, go, write }, i) => {
      const s = name.strokes[stroke], a = lay(s.at(0)), b = lay(s.at(1)), start = V(from[0], 0, from[1]), park = V(X0 + (i - 3.5) * 2.15, 0, ROW), far = start.distanceTo(a)
      const come = new T.CubicBezierCurve3(start, V(start.x + (a.x - start.x) * 0.1, 0, start.z + far * 0.32), a.clone().addScaledVector(dir(s.way(0)), -Math.min(4.5, far * 0.4)), a)
      const out = b.distanceTo(park), leave = new T.CubicBezierCurve3(b, b.clone().addScaledVector(dir(s.way(1)), Math.min(1.7, out * 0.5)), V(park.x - Math.min(2.2, out * 0.6), 0, ROW), park)
      const L = come.getLength(), S = s.long * TALL, O = leave.getLength(), end = write + S / PACE
      const at = (d: number) => (d < L ? come.getPointAt(Math.max(0, d / L)) : d < L + S ? lay(s.at((d - L) / S)) : leave.getPointAt(Math.min(1, Math.max(0, (d - L - S) / O))))
      // Knots of time, way and speed. In between, the speed changes gently.
      const knots: [t: number, d: number, v: number][] = i === LAST ? [[go, 0, 0], [write, L, PACE * 0.9], [STALL, L + S * 0.5, 0], [AGAIN, L + S * 0.5, 0], [WRITTEN, L + S, 2], [17.2, L + S + O, 0]] : [[go, 0, 0], [write, L, PACE], [end, L + S, PACE], [end + O / 1.7 + 0.2, L + S + O, 0]]
      const gone = (t: number) => {
        if (t <= knots[0][0]) return 0
        const k = knots.findIndex((n) => t < n[0]); if (k < 0) return L + S + O
        const [t0, d0, v0] = knots[k - 1], [t1, d1, v1] = knots[k], h = t1 - t0, u = (t - t0) / h
        return d0 + (d1 - d0) * u * u * (3 - 2 * u) + h * (v0 * u * (1 - u) ** 2 - v1 * u * u * (1 - u))
      }
      const table = Array.from({ length: 1200 }, (_, n) => gone((n / 1199) * END)), when = (d: number) => { const n = table.findIndex((x) => x >= d - 1e-4); return n < 0 ? END : (n / 1199) * END }
      return { s, L, S, O, at, gone, when, park }
    })

    // ---------- what they leave behind ----------
    // Foam. In the letters it stays. On the way there and back it is gone after a moment.
    const pos: number[] = [], us: number[] = [], past: number[] = [], born: number[] = [], stay: number[] = [], index: number[] = [], strip = (n: number, spotAt: (k: number) => { p: T.Vector3; w: T.Vector3; over: number; when: number; long: number }, half: number, keep: number) => {
      const first = us.length
      for (let j = 0; j <= n; j++) {
        const { p, w, over, when, long } = spotAt(j / n)
        for (const side of [-1, 1]) { pos.push(p.x + w.x * over + w.z * half * side, 0.052 + 0.001 * keep, p.z + w.z * over - w.x * half * side); us.push(side); past.push(over / half); born.push(when); stay.push(keep, long) }
        if (j < n) { const q = first + j * 2; index.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
      }
    }
    ways.forEach(({ s, L, S, O, at, when }) => {
      const half = WIDE * 1.12
      strip(Math.ceil(S * 22), (k) => { const d = -half + k * (S + 2 * half), u = Math.min(1, Math.max(0, d / S)), over = d - u * S; return { p: lay(s.at(u)), w: dir(s.way(u)), over, when: when(L + u * S) + Math.max(0, over) * 0.25, long: d } }, half, 1)
      for (const [from, long] of [[0, L], [L + S, O]] as const) strip(90, (k) => { const d = from + k * long, a = at(d - 0.05), b = at(d + 0.05); return { p: at(d), w: b.sub(a).setY(0).normalize(), over: 0, when: when(d), long: d } }, 0.3, 0)
    })
    const strips = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('past', new T.Float32BufferAttribute(past, 1)).setAttribute('born', new T.Float32BufferAttribute(born, 1)).setAttribute('stay', new T.Float32BufferAttribute(stay, 2)).setIndex(index)
    // Drawn twice: first the white crests, then the churned water between them. So where two strokes meet, the crests open by themselves.
    for (const inside of [0, 1]) show(root, new T.Mesh(strips, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock,
      vertexShader: 'attribute float u,past,born;attribute vec2 stay;varying float a,b,c,k,l;varying vec2 q;void main(){a=u;b=past;c=born;k=stay.x;l=stay.y;q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float a,b,c,k,l;varying vec2 q;uniform float t,gleam;${NOISE}
        void main(){
          float age=t-c;if(age<0.)discard;
          // It opens behind the boat, and closes round at both ends.
          float grow=k>.5?mix(.4,.92,smoothstep(0.,.6,age)):mix(.25,1.,smoothstep(0.,1.2,age)),d=length(vec2(a,b)),lap=.05*(cloud(q*2.6+t*.5)-.5);
          float soft=max(fwidth(d),.02),rim=grow+lap-${inside ? '.2*smoothstep(.1,.9,age)' : '0.'},on=1.-smoothstep(rim-soft,rim+soft,d);
          float bubbles=cloud(q*7.+vec2(t*.25,-t*.2))*.5+cloud(q*17.-t*.3)*.5,shine=exp(-pow((q.x-gleam)/1.4,2.));
          vec3 foam=${inside ? 'mix(vec3(.8,.92,.94),vec3(1.,.96,.88),smoothstep(.2,.75,bubbles+.25*exp(-age*1.5)))' : 'vec3(1.,.99,.95)'};
          foam=mix(foam,vec3(1.,.7,.32),.8*shine);
          float alpha=k>.5?on*${inside ? '.95' : '1.'}:${inside ? '0.' : 'on*(.12+.5*smoothstep(grow-.32,grow-.12,d))*(1.-smoothstep(.3,2.,age))'};
          alpha*=1.-smoothstep(${(END - 0.9).toFixed(1)},${(END - 0.15).toFixed(2)},t);if(alpha<.01)discard;gl_FragColor=vec4(foam,alpha);
        }`,
    })), 2 + inside)

    // ---------- the boats ----------
    const LEN = 1.45, crews = BOATS.map(({ wood, coat, hat, guest }, i) => {
      const { g, man, smoke } = snekke(kit, root, wood, coat, { len: LEN }), seat = kit.live(g)
      man.visible = false; size(man, 0)
      const skipper = kit.person(seat, -0.36, 0.09, 0, { coat, trousers: '#3a4660', hair: ['#6d4630', '#e0b04a', '#2b2024', '#d8d8d8'][i % 4], size: 0.92 })
      if (hat) { kit.disk(skipper.head, hat, 0.15, 0.02, 0, 0.07, 0); kit.disk(skipper.head, hat, 0.085, 0.07, 0, 0.08, 0) }
      const other = guest === 'sheep' ? null : guest && kit.person(seat, 0.36, 0.09, 0, { coat: { child: '#ffd23f', granny: '#7a4d8c', captain: '#23356b' }[guest], trousers: '#4a4658', hair: { child: '#b5642f', granny: '#e4e4e4', captain: '#d8d8d8' }[guest], size: guest === 'child' ? 0.7 : 0.88 })
      if (guest === 'captain' && other) { kit.disk(other.head, '#ffffff', 0.1, 0.05, 0, 0.09, 0); kit.disk(other.head, '#23262e', 0.105, 0.02, 0, 0.08, 0.02) }
      const ewe = guest === 'sheep' ? sheep(kit, seat) : null; ewe?.position.set(0.36, 0.1, 0)
      kit.rod(g, '#8a5a34', [0.62, 0.2, 0], [0.62, 0.62, 0], 0.014); const lamp = kit.live(g, 0.62, 0.65, 0); kit.ball(lamp, kit.lit('#ffd98a'), 0.045); kit.halo(lamp, '#ffcf80', 0.8, 0, 0, 0)
      return { g, seat, skipper, other, ewe, smoke, lamp }
    })
    const black = [0, 1, 2, 3, 4].map(() => { const b = kit.live(root); kit.ball(b, '#6a646e', 0.19); return b }), gull = kit.gull(root, 0, 0, 0, 0.75), wheel = kit.live(crews[LAST].g, 0.2, 0.24, 0); kit.disk(wheel, '#3a3d46', 0.12, 0.04, 0, -0.02, 0, 0.12, 14).rotation.x = Math.PI / 2; kit.box(wheel, '#d2322c', 0.2, 0.03, 0.05, 0, -0.015, 0.03)

    // ---------- the engines ----------
    const LEG = ways[LAST], gap = (i: number) => 0.27 + 0.045 * ((i * 3) % 7), tonk = (n: number, vol: number): void => { sound.note(n, { voice: 'wood', dur: 0.09, vol }); sound.note(n - 12, { voice: 'wood', dur: 0.12, vol: vol * 0.7 }) }
    const strokes: number[][] = BOATS.map(({ go }, i) => { const list: number[] = []; for (let s = go; s < TOGETHER - 0.3; s += gap(i)) list.push(s); for (let s = TOGETHER; s < (i === LAST ? 11.6 : STALL - 0.1); s += BEAT / 2) list.push(s); if (i === LAST) list.push(11.72, 11.98, 13.45, 14.05, 14.35, 14.58, 14.76, 14.91, 15.04, 15.16); for (let s = WRITTEN + 0.2; s < END - 0.6; s += BEAT) list.push(s); return list })
    const cues: Cue[] = [
      ...BOATS.flatMap(({ pitch }, i) => strokes[i].filter((s) => s < TOGETHER - 0.3).map((s): Cue => [s, () => tonk(pitch, 0.05)])),
      // One beat, and then a tune on top of it.
      ...Array.from({ length: 30 }, (_, i): Cue => [TOGETHER + i * (BEAT / 2), () => tonk([43, 38, 43, 45][Math.floor(i / 8)] + (i % 2 ? 12 : 0), i % 2 ? 0.07 : 0.12)]),
      [TOGETHER, () => sound.tune('67:.5 71:.5 74:1 72:.5 71:.5 69:1 66:.5 69:.5 72:1 71:.5 69:.5 67:1 71:.5 74:.5 79:1 76:.5 74:.5 72:1 69:.5 72:.5 76:.5 74:.5 78:1', { bpm: 60 / BEAT, voice: 'glass', vol: 0.09 })],
      [TOGETHER + 8 * BEAT, () => sound.tune('59:1 62:1 64:1 60:1 60:1 62:1 66:1', { bpm: 60 / BEAT, voice: 'brass', vol: 0.05 })],
      // Tonk. Tonk … tonk … nothing.
      [11.72, () => tonk(36, 0.14)], [11.98, () => tonk(33, 0.13)], [STALL, () => { sound.glide(190, 60, { dur: 0.5, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.12 }) }],
      [12.75, () => { sound.glide(1500, 1050, { dur: 0.22, type: 'triangle', vol: 0.05 }); sound.glide(1500, 1000, { dur: 0.26, delay: 0.28, type: 'triangle', vol: 0.05 }) }],
      [13.4, () => { sound.note(30, { voice: 'wood', dur: 0.2, vol: 0.25 }); sound.hiss({ from: 2500, to: 900, dur: 0.12, vol: 0.12 }) }], [13.45, () => tonk(38, 0.12)],
      ...[14.05, 14.35, 14.58, 14.76, 14.91, 15.04, 15.16].map((s, i): Cue => [s, () => tonk(40 + (i > 2 ? 3 : 0), 0.13)]),
      // There.
      [WRITTEN, () => { for (const [i, n] of [43, 55, 59, 62, 67].entries()) sound.note(n, { voice: 'brass', dur: 1.5, vol: 0.06, delay: i * 0.03 }); sound.tune('79:1 83:.5 86:.5 91:3', { bpm: 60 / BEAT, voice: 'glass', vol: 0.1 }); perform(); sparks.burst(V(X0 + 9.2, 0.4, 21.2), { n: 26, colors: ['#ffffff', '#ffe2a8'], up: 1.6, speed: 0.9, gravity: 4, size: 0.05 }) }],
      ...[15.9, 16.15, 16.5].map((s, i): Cue => [s, () => [0, 1].forEach((k) => sound.glide([392, 494, 587][i] * (k ? 1.5 : 1), [392, 494, 587][i] * (k ? 1.5 : 1) * 1.01, { dur: 0.32, type: 'square', vol: 0.018 }))]),
      ...Array.from({ length: 8 }, (_, i): Cue => [WRITTEN + 0.2 + i * BEAT, () => tonk(i % 2 ? 50 : 43, 0.09 * (1 - i / 9))]),
      [17.6, () => sound.tune('74:.5 71:.5 67:2', { bpm: 100, voice: 'glass', vol: 0.09 })],
    ]
    const leg = LEG.at(LEG.L + LEG.S * 0.5)
    return {
      seconds: END, cues,
      play(t) {
        clock.t.value = t; clock.gleam.value = lerp(X0 - 13, X0 + 14, ramp(t, WRITTEN + 0.2, 17.4)); glitter.time.value = t; glitter.power.value = 0.5 * hold(t, 0.5, 4, END - 1.2, END)
        const cheer = hold(t, WRITTEN, WRITTEN + 0.35, 18.3, 18.8), hush = hold(t, STALL + 0.2, STALL + 0.6, 14.4, 14.9)
        crews.forEach(({ g, seat, skipper, other, ewe, smoke, lamp }, i) => {
          const w = ways[i], d = w.gone(t), a = w.at(d - 0.4), b = w.at(d + 0.4), p = w.at(d), total = w.L + w.S + w.O, calm = ramp(d, total - 1.2, total), yaw = Math.atan2(-(b.z - a.z), b.x - a.x), come = part(t, BOATS[i].go - 0.5, BOATS[i].go), fade = ramp(t, END - 0.5, END - 0.05)
          size(g, pop(come) * (1 - fade)); g.position.set(p.x, 0.04 + 0.018 * Math.sin(t * 2.3 + i * 1.3), p.z); g.rotation.set(0.05 * Math.sin(t * 1.9 + i), d >= total ? 0 : yaw, 0.03 * Math.sin(t * 2.6 + i * 2) + 0.05 * (1 - calm) * hold(d, 0.2, 1, total - 1, total))
          // One puff for every stroke of the engine, and a small jump.
          const list = strokes[i], n = list.findLastIndex((s) => s <= t), since = n < 0 ? 9 : t - list[n], next = list[n + 1] ?? t + 1; smoke(Math.min(0.999, since / Math.min(0.45, next - (list[n] ?? 0))), n < 0 ? 0 : 1.5); seat.position.y = 0.02 * Math.exp(-since * 14)
          // Sitting they look ahead. In the row they look at us, and when it goes quiet, at the one who is not there.
          const ahead = Math.PI / 2, there = Math.atan2(leg.x - p.x, leg.z - p.z), look = lerp(lerp(ahead, 0, calm), there, i === LAST ? 0 : hush * calm)
          for (const [k, one] of [skipper, other].entries()) if (one) { one.g.rotation.y = look; one.g.position.y = 0.09 + 0.09 * cheer * Math.abs(Math.sin(t * 7 + i + k)); const up = cheer * (2.4 + 0.35 * Math.sin(t * 11 + i * 2 + k)); one.armR.rotation.z = up; one.armL.rotation.z = -up * (k || i % 2 ? 1 : 0.1); one.head.rotation.z = 0 }
          if (ewe) { ewe.rotation.y = lerp(0, -Math.PI / 2, calm) * (1 - cheer); ewe.position.y = 0.1 + 0.12 * cheer * Math.abs(Math.sin(t * 6)) }
          size(lamp, ramp(t, 2 + i * 0.3, 3 + i * 0.3))
          if (i === LAST) {
            const worry = hold(t, STALL + 0.15, STALL + 0.4, AGAIN, AGAIN + 0.3), kick = hold(t, 13.2, 13.36, 13.42, 13.6), lean = hold(t, 12.4, 12.7, 13, 13.2), spin = hold(t, 13.75, 13.95, 14.6, 14.9)
            skipper.g.position.x = lerp(-0.36, -0.02, worry); skipper.g.rotation.y = lerp(skipper.g.rotation.y, Math.PI / 2, worry); skipper.g.rotation.z = 0
            skipper.head.rotation.z = 0.3 * lean; skipper.head.rotation.x = 0.5 * lean; skipper.legR.rotation.x = -1.5 * kick; skipper.armR.rotation.x = -1.1 * lean - 1.2 * spin - 0.5 * Math.sin(t * 16) * spin; skipper.armL.rotation.z -= 1.9 * hold(t, 12.95, 13.1, 13.35, 13.5)
            g.rotation.x += 0.16 * boing(t, 13.4, 5, 14) + 0.1 * boing(t, STALL, 4, 16); wheel.rotation.z = -5 * ramp(t, 13.4, 13.8) - 26 * Math.max(0, t - 14) ** 1.3 * (t < WRITTEN + 2 ? 1 : 0)
            // Smoke of the wrong colour, and a visitor who has seen this before.
            black.forEach((o, k) => { const f = part(t, STALL + k * 0.09, STALL + 1.3 + k * 0.12); size(o, f > 0 && f < 1 ? (0.5 + 1.4 * f) * (1 - f) : 0); o.position.set(p.x + 0.2 * Math.sin(k * 2) - 0.3 * f, 0.5 + 1.3 * f, p.z + 0.15 * Math.cos(k * 3)) })
            const land = ramp(t, 11.7, 12.6), off = ramp(t, 13.4, 14.8), bow = g.localToWorld(V(0.62, 0.7, 0)); root.worldToLocal(bow); size(gull, 0.75 * hold(t, 11.6, 11.9, 14.5, 14.8)); gull.position.set(bow.x + 4 * (1 - land) + 3.5 * off, bow.y + 2.4 * (1 - land) ** 2 + 2.8 * off, bow.z - 2 * (1 - land) - 2 * off); gull.rotation.y = land < 1 ? Math.PI * 0.85 : off > 0 ? 0.5 : -Math.PI / 2 - 0.6; gull.flap(land < 1 || off > 0 ? t * 14 : 0)
          }
        })
      },
      shots: [
        { at: 0, turn: 0, pitch: 40, near: 0.72, target: [0, 0, 12] }, { at: 3.4, turn: -14, pitch: 32, near: 0.52, target: [-1, 0, 16.5] }, { at: 6.4, turn: -6, pitch: 42, near: 0.45, target: [-0.5, 0, 18.6] }, { at: 11.3, turn: 4, pitch: 48, near: 0.43, target: [1.4, 0, 19] },
        { at: 12.5, turn: 16, pitch: 30, near: 0.17, target: [leg.x - 0.2, 0.2, leg.z] }, { at: 13.9, turn: 12, pitch: 29, near: 0.155, target: [leg.x - 0.1, 0.2, leg.z] }, { at: 15.7, turn: 0, pitch: 54, near: 0.43, target: [X0, 0, 19.9] }, { at: END, turn: 0, pitch: 52, near: 0.415, target: [X0, 0, 19.9] },
      ],
      light: (t) => ({ night: 0.34 * hold(t, 0, 3.5, END - 1.6, END), sky: ['#5d6fae', '#ffb581'], sun: '#ffb478', much: 0.85 * hold(t, 0, 3.5, END - 1.6, END) }),
    }
  },
})
