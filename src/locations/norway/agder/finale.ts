import * as T from 'three'
import { boing, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { NOISE, mirror, show } from '@/engine/lights'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { V, WHITE, TILE, regatta, sheep, size, skerry, snekke } from './parts'

/** Letters as a boat would write them: no corners it could not get round. */
const WAKE: Record<string, [wide: number, draw: Pen]> = {
  A: [0.74, (p) => [bends(0.06, [0, 0], [0.37, 1.13], [0.74, 0]), p([0.15, 0.33], [0.59, 0.33])]],
  G: [0.76, () => { const p = arc(new T.Path(), 0.38, 0.5, 0.38, 0.5, 48, 325); bends(0.07, [0.691, 0.213], [0.76, 0.46], [0.43, 0.46]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  D: [0.7, () => [arc(bends(0.1, [0, 0], [0, 1], [0.24, 1]), 0.24, 0.5, 0.46, 0.5, 90, -90).lineTo(0, 0) as T.Path]],
  E: [0.56, (p) => [bends(0.1, [0.56, 1], [0, 1], [0, 0], [0.56, 0]), p([0.03, 0.52], [0.48, 0.52])]],
  R: [0.62, (p) => [arc(bends(0.1, [0, 0], [0, 1], [0.3, 1]), 0.3, 0.74, 0.29, 0.26, 90, -90).lineTo(0.06, 0.48) as T.Path, p([0.3, 0.46], [0.62, 0])]],
}
const TALL = 4.5, X0 = 1, Z0 = 18.95, ROW = 22.7, WIDE = 0.082 * TALL
interface Crew { from: [x: number, z: number]; stroke: number; go: number; write: number; wood: string; coat: string; pitch: number; hat?: string; guest?: 'sheep' | 'granny' | 'child' | 'captain' }
// One boat for every stroke, from west to east, and how its engine sounds: every one a little different.
const LAST = 7
const BOATS: Crew[] = [
  { from: [-15.6, 13.6], stroke: 0, go: 0, write: 2.7, wood: '#b9783c', coat: '#d8573c', pitch: 43, guest: 'child' },
  { from: [-12.6, 14.4], stroke: 1, go: 2.6, write: 7.5, wood: '#fffdf6', coat: '#3b7ea1', pitch: 50, guest: 'granny' },
  { from: [-3.6, 15.4], stroke: 2, go: 0.8, write: 4.3, wood: '#a8622f', coat: '#e9b23b', pitch: 47, hat: '#23356b' },
  { from: [-7.4, 14.9], stroke: 3, go: 0.5, write: 5, wood: '#3f7f9f', coat: '#f2efe8', pitch: 45, guest: 'sheep' },
  { from: [3, 15.2], stroke: 4, go: 1.6, write: 5.6, wood: '#c58a4a', coat: '#5b9a78', pitch: 52 },
  { from: [6.4, 13.6], stroke: 5, go: 2.9, write: 8.52, wood: '#c8453a', coat: '#23356b', pitch: 48, guest: 'child' },
  { from: [12.6, 13.6], stroke: 6, go: 1.2, write: 5.6, wood: '#fffdf6', coat: '#8c4fa0', pitch: 42, guest: 'captain' },
  { from: [-11.3, 18], stroke: 7, go: 2.2, write: 10.1, wood: '#b9783c', coat: '#e8402f', pitch: 40, hat: '#f0d9a0' },
]
/** How everybody gets into line without running into each other: how fast, and how wide a turn. Found by trying. */
const PARK = { speed: [2.68, 1.93, 3.58, 2.71, 2.31, 3.69, 3.15], wide: [4.89, 4.24, 4.26, 2.45, 2.83, 4.2, 3.42], over: [1.02, 1.77, 0.52, 0, 1.49, 1.2, 0.56] }
const PACE = 3.3, BEAT = 0.42, TOGETHER = 4.6, STALL = 10.9, ROPES = 12.35, TOW = 13.7, HOME = 17.1, BANG = 17.45, END = 19.9, GAPS = 1.98

/** A smooth bow through the air from `a` over `c` to `b`. */
const bow = (a: T.Vector3, c: T.Vector3, b: T.Vector3, k: number, out: T.Vector3) => { const q = 1 - k; return out.set(a.x * q * q + 2 * c.x * q * k + b.x * k * k, a.y * q * q + 2 * c.y * q * k + b.y * k * k, a.z * q * q + 2 * c.z * q * k + b.z * k * k) }

/** The camera trails its goal a little. For something that moves this aims just so far ahead that it stays in the middle. */
const follow = (f: (t: number) => T.Vector3, from: number, to: number, look: (t: number) => { turn: number; pitch: number; near: number; off?: [number, number, number] }, step = 0.1): Shot[] => {
  const calm = (t: number) => { const v = V(0, 0, 0); for (let i = -3; i <= 3; i++) v.add(f(t + i * 0.08)); return v.divideScalar(7) }, out: Shot[] = []
  for (let t = from; t <= to + 1e-6; t += step) { const a = calm(t), b = calm(t + 0.05), { off = [0, 0, 0], ...rest } = look(t); out.push({ at: t, ...rest, target: b.sub(a).multiplyScalar(0.222 / 0.05).add(a).add(V(...off)).toArray() }) }
  return out
}

/** On an upright phone the wide shots need a little more room than the stage gives them by itself, or the outer letters are cut off. */
const upright = (shots: Shot[]): Shot[] => {
  const more = typeof innerWidth === 'undefined' ? 1 : Math.max(1, (1.38 * innerHeight) / innerWidth) ** 0.28
  return shots.map((s) => ((s.near ?? 0) > 0.28 ? { ...s, near: s.near! * more } : s))
}

export default defineFinale({
  text: 'A small wooden boat with a slow engine is called a snekke, or a sjekte. About 170 little workshops in Norway once made the engines. People are so fond of the sound that you can buy recordings of it.',
  source: 'https://www.woodenboat.com/online-exclusives/snekke',

  // A still summer evening. An old man starts his engine at the third try, and we go along with him while all the others write the name around us. In the very last stroke his engine dies.
  // They come and tow him, all seven in a row. The name is finished, everybody is home, and then it starts.
  show({ kit, root, sound, sparks, perform }) {
    regatta.root = root
    const name = spell('AGDER', { sky: (x, y) => V(x, y, 0), facing: () => 0, reach: 1 }, WAKE), glitter = mirror(root, 25.6), clock = { t: { value: 0 }, gleam: { value: -1 } }
    glitter.color.value.set(1, 0.62, 0.3)
    const lay = (p: { x: number; y: number }) => V(X0 + p.x * TALL, 0, Z0 - p.y * TALL), dir = (w: { x: number; y: number }) => V(w.x, 0, -w.y)

    // ---------- where everybody goes ----------
    const strokeOf = (i: number) => name.strokes[BOATS[i].stroke], legFrom = strokeOf(LAST), legLong = legFrom.long * TALL, tip = lay(legFrom.at(1)), slope = dir(legFrom.way(1))
    // Out of the last stroke, round, and home along a line under the name.
    const home = new T.CurvePath<T.Vector3>(); home.add(new T.CubicBezierCurve3(tip, tip.clone().addScaledVector(slope, 2.6), V(tip.x + 2.9, 0, ROW), V(tip.x - 0.9, 0, ROW))); home.add(new T.LineCurve3(V(tip.x - 0.9, 0, ROW), V(-11, 0, ROW)))
    const HL = home.getLength(), after = (d: number) => (d <= 0 ? tip.clone().addScaledVector(slope, d) : home.getPointAt(Math.min(1, d / HL))), HALF = legLong * 0.5
    /** Where the one who is towed ends up: then the whole row is in the middle under the name. */
    const DONE = HL - (X0 + 11) - GAPS * 3.5, parkAt = (i: number) => (LAST - i) * GAPS - HALF
    const ways = BOATS.map(({ from, go, write }, i) => {
      const s = strokeOf(i), a = lay(s.at(0)), b = lay(s.at(1)), start = V(from[0], 0, from[1]), far = start.distanceTo(a), last = i === LAST
      const come: T.Curve<T.Vector3> = last ? new T.CatmullRomCurve3([start, V(-9.9, 0, 20), V(-6.8, 0, 21.2), V(-1, 0, 21.2), V(4.2, 0, 20.8), V(6.9, 0, 19), V(7.55, 0, 16.6), V(7.7, 0, 14.3), V(8.75, 0, 13.3), V(9.35, 0, 14.6), a.clone().addScaledVector(dir(s.way(0)), -0.9), a]) : new T.CubicBezierCurve3(start, V(start.x + (a.x - start.x) * 0.1, 0, start.z + far * 0.32), a.clone().addScaledVector(dir(s.way(0)), -Math.min(3.6, far * 0.4)), a)
      const park = after(last ? DONE : parkAt(i)), nose = after(parkAt(i) + 0.05).sub(after(parkAt(i) - 0.05)).normalize(), out = b.distanceTo(park)
      const leave: T.Curve<T.Vector3> = last ? home : new T.CubicBezierCurve3(b, b.clone().addScaledVector(dir(s.way(1)), Math.min(2.2, out * 0.5)), park.clone().addScaledVector(nose, -Math.min(PARK.wide[i], out * 0.6)).add(V(0, 0, PARK.over[i])), park)
      const L = come.getLength(), S = s.long * TALL, O = last ? DONE : leave.getLength(), end = write + S / PACE
      const at = (d: number) => (d < L ? come.getPointAt(Math.max(0, d / L)) : d < L + S ? lay(s.at((d - L) / S)) : last ? after(d - L - S) : leave.getPointAt(Math.min(1, Math.max(0, (d - L - S) / O))))
      // Knots of time, way and speed. In between, the speed changes gently.
      const knots: [t: number, d: number, v: number][] = last ? [[go, 0, 0], [3.4, 2.6, 3.3], [write, L, 2.6], [STALL, L + S * 0.5, 0], [TOW, L + S * 0.5, 0], [HOME, L + S + O, 0]] : [[go, 0, 0], [write, L, PACE], [end, L + S, PACE], [Math.min(12.4, end + O / PARK.speed[i] + 0.3), L + S + O, 0]]
      const gone = (t: number) => {
        if (t <= knots[0][0]) return 0
        const k = knots.findIndex((n) => t < n[0]); if (k < 0) return L + S + O
        const [t0, d0, v0] = knots[k - 1], [t1, d1, v1] = knots[k], h = t1 - t0, u = (t - t0) / h
        return d0 + (d1 - d0) * u * u * (3 - 2 * u) + h * (v0 * u * (1 - u) ** 2 - v1 * u * u * (1 - u))
      }
      const table = Array.from({ length: 1200 }, (_, n) => gone((n / 1199) * END)), when = (d: number) => { const n = table.findIndex((x) => x >= d - 1e-4); return n < 0 ? END : (n / 1199) * END }
      return { s, L, S, O, at, gone, when, park }
    })
    /** One bumps into the next, all the way to the front. */
    const bump = (i: number, t: number) => { const s = BANG + 0.06 + (LAST - i) * 0.11; return t < s ? 0 : 0.42 * (1 - Math.exp(-(t - s) * 14)) * Math.exp(-(t - s) * 1.6) }
    const towed = (t: number) => ways[LAST].gone(t) - ways[LAST].L - ways[LAST].S + HALF
    /** Where a boat is, and `k` a bit further along. On the rope everybody follows the same line. */
    const place = (i: number, t: number, k = 0) => (i !== LAST && t >= TOW ? after(parkAt(i) + towed(t) + bump(i, t) + k) : i === LAST ? ways[i].at(ways[i].gone(t) + bump(i, t) + k) : ways[i].at(ways[i].gone(t) + k))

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
      for (const [from, long] of [[0, L], [L + S, O]] as const) strip(120, (k) => { const d = from + k * long, a = at(d - 0.05), b = at(d + 0.05); return { p: at(d), w: b.sub(a).setY(0).normalize(), over: 0, when: when(d), long: d } }, 0.3, 0)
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
      const { g, man, smoke } = snekke(kit, root, wood, coat, { len: LEN }), seat = kit.live(g); g.name = `boat ${i}`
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
    const gap = (i: number) => 0.27 + 0.045 * ((i * 3) % 7), tonk = (n: number, vol: number): void => { sound.note(n, { voice: 'wood', dur: 0.09, vol }); sound.note(n - 12, { voice: 'wood', dur: 0.12, vol: vol * 0.7 }) }
    const COUGH = [0.62, 1.2, 1.42, 1.78, 1.96, 2.1], DYING = [10.98, 11.3], AGAIN = [BANG, BANG + 0.2, BANG + 0.36, BANG + 0.5]
    const strokes: number[][] = BOATS.map(({ go }, i) => { const list: number[] = i === LAST ? [...COUGH] : []; for (let s = go; s < TOGETHER - 0.3; s += gap(i)) list.push(s); for (let s = TOGETHER; s < (i === LAST ? STALL : i < 7 ? 12.3 : 0); s += BEAT / 2) list.push(s); if (i === LAST) list.push(...DYING, ...AGAIN); else for (let s = TOW; s < HOME - 0.2; s += BEAT / 2) list.push(s); for (let s = BANG + 0.7; s < END - 0.5; s += BEAT / 2) list.push(s); return list })
    const hooked = (i: number) => ROPES + (6 - i) * 0.13 // when the rope behind boat i is on
    const cues: Cue[] = [
      ...BOATS.flatMap(({ pitch }, i) => strokes[i].filter((s) => s < TOGETHER - 0.3).map((s): Cue => [s, () => tonk(pitch, i === LAST ? 0.13 : 0.03)])),
      [0.3, () => sound.hiss({ from: 500, to: 900, dur: 0.25, vol: 0.07 })], [0.9, () => sound.hiss({ from: 500, to: 1000, dur: 0.25, vol: 0.08 })], [2.3, () => { sound.glide(1500, 1050, { dur: 0.22, type: 'triangle', vol: 0.04 }); sound.glide(1500, 1000, { dur: 0.26, delay: 0.28, type: 'triangle', vol: 0.04 }) }],
      // One beat, and then a tune on top of it.
      ...Array.from({ length: 30 }, (_, i): Cue => [TOGETHER + i * (BEAT / 2), () => tonk([43, 38, 43, 45][Math.floor(i / 8)] + (i % 2 ? 12 : 0), i % 2 ? 0.07 : 0.12)]),
      [TOGETHER, () => sound.tune('67:.5 71:.5 74:1 72:.5 71:.5 69:1 66:.5 69:.5 72:1 71:.5 69:.5 67:1 71:.5 74:.5 79:1 76:.5 74:.5 72:1 69:.5 72:.5 76:.5 74:.5 78:1', { bpm: 60 / BEAT, voice: 'glass', vol: 0.09 })],
      [TOGETHER + 8 * BEAT, () => sound.tune('59:1 62:1 64:1 60:1 60:1 62:1', { bpm: 60 / BEAT, voice: 'brass', vol: 0.05 })],
      // Tonk … tonk … nothing.
      [DYING[0], () => tonk(36, 0.14)], [DYING[1], () => { tonk(31, 0.13); sound.glide(190, 60, { dur: 0.5, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.12 }) }],
      [11.95, () => { sound.glide(1500, 1050, { dur: 0.22, type: 'triangle', vol: 0.05 }); sound.glide(1500, 1000, { dur: 0.26, delay: 0.28, type: 'triangle', vol: 0.05 }) }],
      // A rope from every boat to the next, up the scale.
      ...[6, 5, 4, 3, 2, 1, 0].map((i, n): Cue => [hooked(i), () => { sound.note([55, 57, 59, 62, 64, 67, 71][n], { voice: 'wood', dur: 0.16, vol: 0.16 }); sound.hiss({ from: 1800, to: 700, dur: 0.12, vol: 0.05 }) }]),
      ...Array.from({ length: 16 }, (_, i): Cue => [TOW + i * (BEAT / 2), () => tonk([43, 45, 47, 50][Math.floor(i / 4)] + (i % 2 ? 12 : 0), i % 2 ? 0.08 : 0.13)]),
      [TOW, () => { sound.tune('67:.5 71:.5 74:1 79:.5 78:.5 76:1 74:.5 76:.5 78:.5 81:.5 79:2', { bpm: 60 / BEAT, voice: 'glass', vol: 0.1 }); sound.tune('55:2 59:2 60:2 62:2', { bpm: 60 / BEAT, voice: 'brass', vol: 0.05 }) }],
      [TOW + 0.5, () => perform()],
      // Of course.
      [BANG, () => { sound.note(30, { voice: 'wood', dur: 0.3, vol: 0.32 }); sound.hiss({ from: 1800, to: 200, dur: 0.4, vol: 0.24 }) }], ...AGAIN.slice(1).map((s): Cue => [s, () => tonk(40, 0.15)]),
      ...[6, 5, 4, 3, 2, 1, 0].map((i, n): Cue => [BANG + 0.06 + (LAST - i) * 0.11, () => sound.note([50, 52, 54, 55, 57, 59, 62][n], { voice: 'wood', dur: 0.1, vol: 0.2 })]),
      ...[18.35, 18.6, 18.95].map((s, i): Cue => [s, () => [0, 1].forEach((k) => sound.glide([392, 494, 587][i] * (k ? 1.5 : 1), [392, 494, 587][i] * (k ? 1.5 : 1) * 1.01, { dur: 0.32, type: 'square', vol: 0.018 }))]),
      [18.35, () => { for (const [i, n] of [43, 55, 59, 62, 67].entries()) sound.note(n, { voice: 'brass', dur: 1.3, vol: 0.06, delay: i * 0.03 }) }], [18.7, () => sound.tune('79:.5 83:.5 86:.5 91:2', { bpm: 60 / BEAT, voice: 'glass', vol: 0.09 })],
    ]

    // ---------- where he lives ----------
    const JETTY = kit.group(root, -12.3, 0, 17.1); skerry(kit, JETTY, 0, 0, 1.25, 0.2, 0.55, 4); kit.house(JETTY, WHITE, -0.25, -0.25, { w: 0.85, d: 0.75, h: 0.55, y: 0.18, roof: TILE, turn: 0.35 })
    kit.box(JETTY, '#a87a4c', 0.34, 0.04, 1.1, 0.62, 0.13, 0.75); for (const z of [0.4, 1.2]) for (const x of [0.48, 0.76]) kit.rod(JETTY, '#6d4c34', [x, -0.1, z], [x, 0.14, z], 0.025); kit.flag(JETTY, -0.75, 0.18, 0.35, { h: 1.3 })
    const wife = kit.person(JETTY, 0.62, 0.17, 1.05, { coat: '#5b9a78', trousers: '#4a4658', hair: '#e4e4e4', size: 0.95, turn: 0.6 }), pack = kit.live(root); kit.box(pack, '#e8d9a8', 0.13, 0.07, 0.09); kit.box(pack, '#d2322c', 0.135, 0.075, 0.02)

    // ---------- ropes ----------
    const PIECES = 7, ropes = Array.from({ length: 7 }, () => Array.from({ length: PIECES }, () => { const g = kit.live(root); kit.box(g, '#f0dcae', 0.034, 0.034, 1, 0, -0.017, 0.5); return g })), hooks = [0, 1, 2].map(() => V(0, 0, 0)), bits = [0, 1].map(() => V(0, 0, 0))
    const him = (t: number) => place(LAST, t), stuck = him(STALL + 1)
    return {
      seconds: END, cues,
      play(t) {
        clock.t.value = t; clock.gleam.value = lerp(X0 - 13, X0 + 14, ramp(t, 17.9, 19.3)); glitter.time.value = t; glitter.power.value = 0.5 * hold(t, 0.5, 4, END - 1.2, END)
        const cheer = hold(t, BANG + 0.75, BANG + 1.05, END - 0.6, END - 0.2), hush = hold(t, STALL + 0.4, STALL + 0.9, TOW, TOW + 0.4), show_ = 1 - ramp(t, END - 0.5, END - 0.05)
        crews.forEach(({ g, seat, skipper, other, ewe, smoke, lamp }, i) => {
          const w = ways[i], last = i === LAST, d = w.gone(t), a = place(i, t, -0.4), b = place(i, t, 0.4), p = place(i, t), rope = t > TOW, still = last ? hold(t, STALL, STALL + 0.3, TOW, TOW + 0.4) + ramp(t, HOME - 0.4, HOME) : rope ? ramp(t, HOME - 0.4, HOME) : ramp(d, w.L + w.S + w.O - 1.2, w.L + w.S + w.O), swing = Math.atan2(-(b.z - a.z), b.x - a.x), line = after(parkAt(i) + 0.3).sub(after(parkAt(i) - 0.3)), into = last || rope ? 0 : ramp(d, w.L + w.S + w.O - 0.9, w.L + w.S + w.O), yaw = swing + into * Math.atan2(Math.sin(Math.atan2(-line.z, line.x) - swing), Math.cos(Math.atan2(-line.z, line.x) - swing))
          size(g, (last ? 1 : pop(part(t, BOATS[i].go - 0.2, BOATS[i].go + 0.3))) * show_); g.position.set(p.x, 0.04 + 0.018 * Math.sin(t * 2.3 + i * 1.3), p.z); g.rotation.set(0.05 * Math.sin(t * 1.9 + i), yaw, 0.03 * Math.sin(t * 2.6 + i * 2) + 0.05 * (1 - Math.min(1, still)) * ramp(d, 0.2, 1))
          // One puff for every stroke of the engine, and a small jump.
          const list = strokes[i], n = list.findLastIndex((s) => s <= t), since = n < 0 ? 9 : t - list[n], next = list[n + 1] ?? t + 1; smoke(Math.min(0.999, since / Math.min(0.45, next - (list[n] ?? 0))), n < 0 ? 0 : 1.5); seat.position.y = 0.02 * Math.exp(-since * 14)
          // Under way they look ahead. When it goes quiet they look at the one who is missing, and at the end at us.
          const ahead = Math.PI / 2, turnTo = (x: number, z: number) => { let v = Math.atan2(x - p.x, z - p.z) - yaw; while (v - ahead > Math.PI) v -= 2 * Math.PI; while (v - ahead < -Math.PI) v += 2 * Math.PI; return v }, us = turnTo(p.x, p.z + 9), there = turnTo(stuck.x, stuck.z), end = ramp(t, BANG + 0.5, BANG + 0.9), look = lerp(lerp(ahead, there, last ? 0 : hush * (d > w.L + w.S ? 1 : 0)), us, end)
          for (const [k, one] of [skipper, other].entries()) if (one) { one.g.rotation.y = look; one.g.position.y = 0.09 + 0.09 * cheer * Math.abs(Math.sin(t * 7 + i + k)); const up = cheer * (2.4 + 0.35 * Math.sin(t * 11 + i * 2 + k)), wave = last ? 0 : k * hold(t, BOATS[i].write + 0.2, BOATS[i].write + 0.5, BOATS[i].write + 2, BOATS[i].write + 2.4) * (2.3 + 0.4 * Math.sin(t * 9 + i)); one.armR.rotation.z = Math.max(up, wave); one.armL.rotation.z = -up * (k || i % 2 ? 1 : 0.1); one.head.rotation.z = 0 }
          if (ewe) { ewe.rotation.y = -Math.PI / 2 * end - 0.6 * hush; ewe.position.y = 0.1 + 0.12 * cheer * Math.abs(Math.sin(t * 6)) }
          size(lamp, ramp(t, 3 + i * 0.3, 4 + i * 0.3))
          if (!last && t > TOW) { g.rotation.z -= 0.08 * hold(t, TOW, TOW + 0.15, TOW + 0.5, TOW + 0.9); g.rotation.z += 0.12 * boing(t, BANG + 0.06 + (LAST - i) * 0.11, 14, 4) }
          if (last) {
            // Cranking: once, twice, and off it goes. The third time it is just as easy, only a little late.
            const crank = hold(t, 0.15, 0.3, 1.9, 2.1), sad = hold(t, STALL + 0.75, STALL + 1.1, hooked(6) - 0.1, hooked(6) + 0.1), poke = hold(t, STALL + 0.45, STALL + 0.55, STALL + 0.7, STALL + 0.85), wave = hold(t, 2.15, 2.4, 3.3, 3.7), glad = hold(t, TOW, TOW + 0.3, HOME - 0.3, HOME), what = hold(t, BANG + 0.1, BANG + 0.25, BANG + 0.8, BANG + 1.05), pull = Math.max(hop(t, 0.3, 0.62), hop(t, 0.88, 1.2), hop(t, 1.35, 1.6))
            skipper.g.position.x = lerp(-0.36, -0.1, crank); skipper.g.rotation.z = 0; skipper.g.rotation.x = 0
            skipper.armR.rotation.x = -1.5 * crank + 1.3 * pull - 1.4 * poke; skipper.armL.rotation.x = -1.3 * crank + 1.1 * pull - 2.3 * sad; skipper.armR.rotation.x -= 2.3 * sad; skipper.head.rotation.x = 0.55 * sad + 0.35 * crank - 0.25 * pull
            skipper.armR.rotation.z += wave * (2.5 + 0.4 * Math.sin(t * 12)) + 2.6 * glad * (0.85 + 0.12 * Math.sin(t * 9)) + 1.5 * what; skipper.armL.rotation.z -= 1.5 * what; skipper.g.rotation.y += -1.2 * wave * (t < 5 ? 1 : 0)
            seat.position.y += 0.03 * pull + 0.1 * hop(t, BANG, BANG + 0.3); g.rotation.x += 0.1 * boing(t, 1.42, 5, 14) + 0.12 * boing(t, STALL + 0.4, 4, 16) + 0.22 * boing(t, BANG, 4, 17); wheel.rotation.z = -5 * pull - (t > 1.42 && t < STALL ? 14 * (t - 1.42) : 0) - (t > BANG ? 20 * (t - BANG) : 0)
            // Smoke of the wrong colour, and a visitor who has seen this before.
            black.forEach((o, k) => { const late = t > BANG - 0.1, s = late ? BANG : STALL + 0.35, f = part(t, s + k * 0.09, s + 1.3 + k * 0.12); size(o, f > 0 && f < 1 ? (late ? 1.5 : 1) * (0.5 + 1.4 * f) * (1 - f) : 0); o.position.set(p.x + 0.2 * Math.sin(k * 2) + (late ? 0.4 : -0.3) * f, 0.5 + 1.3 * f, p.z + 0.15 * Math.cos(k * 3)) })
            const land = ramp(t, 11.1, 11.8), off = ramp(t, TOW, TOW + 1.3), beak = g.localToWorld(V(0.62, 0.7, 0)); root.worldToLocal(beak); size(gull, 0.75 * hold(t, 11, 11.3, TOW + 1, TOW + 1.3)); gull.position.set(beak.x + 4 * (1 - land) + 3.5 * off, beak.y + 2.4 * (1 - land) ** 2 + 2.8 * off, beak.z - 2 * (1 - land) - 2 * off); gull.rotation.y = land < 1 ? Math.PI * 0.85 : off > 0 ? 0.5 : -Math.PI / 2 - 0.6; gull.flap(land < 1 || off > 0 ? t * 14 : 0)
          }
        })
        // She throws him his lunch.
        const f = part(t, 2.35, 2.95), boat = crews[LAST].g.position; size(pack, t < 6 ? 1 : 0); bow(V(-11.55, 0.55, 18.25), V(lerp(-11.55, boat.x, 0.5), 1.7, 18.2), V(boat.x - 0.1, 0.24, boat.z), f, pack.position); pack.rotation.set(f * 6, 0, f * 4 * (f < 1 ? 1 : 0)); if (f >= 1) pack.rotation.set(0, 0.4, 0)
        wife.armR.rotation.x = -1 * (1 - f) - 1.6 * hop(t, 2.2, 2.6); wife.armR.rotation.z = 2.5 * ramp(t, 2.9, 3.2) + 0.4 * Math.sin(t * 10) * ramp(t, 2.9, 3.2)
        // From the stern of the one in front to the bow of the one behind. Slack at first.
        ropes.forEach((bitsOf, i) => {
          const s = hooked(i), k = part(t, s - 0.3, s), on = t > s - 0.3 && t < END - 0.45, tight = ramp(t, TOW - 0.25, TOW + 0.05) * (1 - 0.7 * ramp(t, HOME - 0.2, HOME + 0.2)); bitsOf.forEach((g) => size(g, on ? 1 : 0)); if (!on) return
          const [from, to, end] = hooks; from.set(-0.66, 0.3, 0).applyMatrix4(crews[i].g.matrix); crews[i].g.updateMatrix(); from.set(-0.66, 0.26, 0).applyMatrix4(crews[i].g.matrix); crews[i + 1].g.updateMatrix(); to.set(0.68, 0.3, 0).applyMatrix4(crews[i + 1].g.matrix); end.lerpVectors(from, to, smooth(k)); end.y += 0.9 * hop(k, 0, 1)
          const sag = (u: number, out: T.Vector3) => { out.lerpVectors(from, end, u); out.y = Math.max(0.03, out.y - 0.9 * (1 - tight) * k * u * (1 - u)); return out }
          bitsOf.forEach((g, n) => { const [a, b] = bits; sag(n / PIECES, a); sag((n + 1) / PIECES, b); g.position.copy(a); g.scale.set(1, 1, Math.max(0.01, a.distanceTo(b))); g.rotation.set(-Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)), Math.atan2(b.x - a.x, b.z - a.z), 0, 'YXZ') })
        })
      },
      shots: upright([
        ...follow(him, 0, 8, (t) => { const k = ramp(t, 2.3, 4.6), up = ramp(t, 5.2, 8.6); return { turn: lerp(lerp(24, -16, k), -3, up), pitch: lerp(lerp(15, 17, k), 40, up), near: lerp(lerp(0.075, 0.15, k), 0.42, up), off: [lerp(0, lerp(1.1, -2.5, up), k), 0.35, lerp(0, -0.8 * (1 - up), k)] } }),
        { at: 9.6, turn: 0, pitch: 47, near: 0.42, target: [1.4, 0, 18.6] }, { at: 10.8, turn: 4, pitch: 46, near: 0.4, target: [2, 0, 18.6] },
        { at: 11.6, turn: 14, pitch: 26, near: 0.13, target: [stuck.x, 0.3, stuck.z] }, { at: 12.3, turn: 12, pitch: 27, near: 0.135, target: [stuck.x, 0.3, stuck.z + 0.1] }, { at: 13.5, turn: 6, pitch: 36, near: 0.27, target: [8.6, 0, 20] },
        { at: 15.6, turn: 0, pitch: 47, near: 0.42, target: [X0 + 0.4, 0, 19] }, { at: 16.5, turn: 0, pitch: 46, near: 0.4, target: [X0 + 1, 0, 19.2] }, { at: BANG - 0.15, turn: 8, pitch: 25, near: 0.15, target: [ways[LAST].park.x - 0.8, 0.3, ROW - 0.2] }, { at: BANG + 0.45, turn: 6, pitch: 27, near: 0.17, target: [ways[LAST].park.x - 1.4, 0.3, ROW - 0.2] }, { at: 18.7, turn: 0, pitch: 50, near: 0.405, target: [X0, 0, 19.2] }, { at: END, turn: 0, pitch: 50, near: 0.4, target: [X0, 0, 19.2] },
      ]),
      light: (t) => ({ night: 0.34 * hold(t, 0, 3.5, END - 1.6, END), sky: ['#5d6fae', '#ffb581'], sun: '#ffb478', much: 0.85 * hold(t, 0, 3.5, END - 1.6, END) }),
    }
  },
})
