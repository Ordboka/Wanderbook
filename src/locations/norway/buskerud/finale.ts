import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { Paint, P2 } from '@/engine/kit'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { dancer, hat, hatGirl } from './models'
import { doll, limb } from './parts'

const NAME = 'BUSKERUD', WIDE = 0.088 // half a stroke of the brush, in letters
const curve = (...p: P2[]) => { const c = new T.Path(); c.moveTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], ...p[3]); return c }
/** Letters as a painter of roses makes them: a few round pulls of the brush, and no corners. */
const BRUSH: Record<string, [wide: number, draw: Pen]> = {
  B: [0.62, (p) => [p([0.03, 1], [0.03, 0]), arc(p([0.05, 0.97], [0.27, 0.97]), 0.27, 0.755, 0.27, 0.215, 90, -90).lineTo(0.09, 0.54) as T.Path, arc(p([0.2, 0.54], [0.3, 0.54]), 0.3, 0.285, 0.31, 0.255, 90, -90).lineTo(0.05, 0.03) as T.Path]],
  U: [0.68, () => [bends(0.33, [0.02, 1], [0.02, -0.001], [0.67, -0.001], [0.67, 1])]],
  S: [0.6, () => { const c = curve([0.55, 0.83], [0.46, 1.06], [0.02, 1.07], [0.04, 0.75]); c.bezierCurveTo(0.06, 0.45, 0.6, 0.58, 0.58, 0.26); c.bezierCurveTo(0.56, -0.07, 0.08, -0.08, 0.01, 0.2); return [c] }],
  K: [0.64, (p) => [p([0.03, 1], [0.03, 0]), curve([0.58, 1], [0.5, 0.72], [0.34, 0.56], [0.1, 0.48]), curve([0.24, 0.53], [0.42, 0.44], [0.46, 0.08], [0.66, 0.01])]],
  E: [0.56, () => [bends(0.2, [0.55, 0.985], [0.03, 0.985], [0.03, 0.015], [0.57, 0.015]), curve([0.08, 0.51], [0.2, 0.55], [0.32, 0.55], [0.48, 0.5])]],
  R: [0.64, (p) => [p([0.03, 1], [0.03, 0]), arc(p([0.05, 0.97], [0.28, 0.97]), 0.28, 0.735, 0.29, 0.235, 90, -90).lineTo(0.09, 0.5) as T.Path, curve([0.25, 0.49], [0.44, 0.42], [0.46, 0.08], [0.66, 0.01])]],
  D: [0.68, (p) => [p([0.03, 1], [0.03, 0]), arc(p([0.05, 0.97], [0.2, 0.97]), 0.2, 0.5, 0.48, 0.47, 90, -90).lineTo(0.05, 0.03) as T.Path]],
}
/** Everybody with a hat, where they stand on the floor, and what they wear. The dancer's own hat is the first: it hangs on the stick. */
const GUESTS: [x: number, z: number, coat: string, skirt?: string][] = [[-0.32, -0.95, '#2b2f3c'], [-1.02, -0.5, '#a33a2c'], [-1.28, 0.05, '#2f5f73', '#23262f'], [-1.12, 0.6, '#5b7a4a'], [1.05, -0.5, '#d9a43e', '#23262f'], [1.3, 0.04, '#3c5c8a'], [1.12, 0.6, '#8a4a2c', '#3a2f3f']]

export default defineFinale({
  text: 'In 2009 Alexander Rybak won the Eurovision Song Contest for Norway with a fiddle, and with three men behind him who danced the halling. So half of Europe has seen what a good wedding in Hallingdal looks like.',
  source: 'https://en.wikipedia.org/wiki/Fairytale_(Alexander_Rybak_song)',

  // Three kicks, each higher than the last. The third one is so hard that every hat in the valley comes off, and the hats paint the name.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const B = 60 / 132, beat = (n: number) => 0.5 + n * B, K1 = beat(6), K2 = beat(12), K3 = beat(19), WRITE = K3 + 0.75, WRITTEN = beat(29), DOWN = beat(30), CAUGHT = beat(34), DONE = beat(35), GO = DONE + 2.4, END = GO + 1.1
    const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), name = spell(NAME, { sky, facing, reach }, BRUSH), SIZE = 4.3, lit = (c: string) => kit.lit(c), soft = (c: string): Paint => lit(`#${new T.Color(c).multiplyScalar(0.92).getHexString()}`)

    // ---------- the dance floor ----------
    const stage = kit.live(root), floor = kit.group(stage); kit.disk(floor, soft('#c9924f'), 1.6, 0.1, 0, -0.1, 0, 1.62, 40); kit.disk(floor, soft('#8a5a30'), 1.64, 0.05, 0, -0.12, 0, 1.64, 40)
    for (let i = -7; i < 8; i++) kit.box(floor, soft('#a87440'), 0.012, 0.004, 3.1 * Math.sqrt(1 - (i / 8) ** 2), i * 0.2, 0, 0)
    const man = dancer(kit, stage, soft), girl = hatGirl(kit, stage, soft), pole = kit.live(girl.stick); kit.rod(pole, soft('#b98a55'), [0, -0.1, 0], [0, 1, 0], 0.014); girl.g.position.set(0.5, 0, -0.12); girl.g.rotation.y = -1.25
    const guests = GUESTS.map(([x, z, coat, skirt], i) => { const g = doll(kit, stage, coat, { skirt, hair: ['#8a6a4a', '#6d4630', '#d9b05a', '#3b2f2a'][i % 4] }); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, 0.35 - z); return g })
    const fiddler = guests[0], bow = limb(kit, fiddler, '#2b2f3c', 1), left = limb(kit, fiddler, '#2b2f3c', -1); left.rotation.x = -1.2; bow.rotation.x = -1.3; fiddler.scale.setScalar(1.15); kit.ball(fiddler, soft('#b06a34'), 0.055, -0.1, 0.36, 0.12, 0.02, 0.09); kit.rod(bow, soft('#f4efe2'), [-0.18, -0.17, 0.02], [0.16, -0.17, 0.02], 0.007)
    const hats = [null, ...GUESTS].map((_, i) => hat(kit, root, soft(i % 3 === 1 ? '#e9b23b' : i % 3 === 2 ? '#3f8fc4' : '#e2452f'), soft('#343850')))

    // ---------- the painting ----------
    // One flat ribbon for every pull of the brush, thin at both ends, with light on one side of it.
    const sheet = kit.live(root), clock = { t: { value: 0 }, off: { value: 0 } }, letters = [...NAME].map((_, n) => name.strokes.flatMap((s, i) => (s.letter === n ? [i] : [])))
    const HOPS = 0.34 // from one pull to the next, as a length
    const jobs = letters.map((mine, n) => { let sum = 0; const legs = mine.map((i, k) => { if (k) sum += HOPS; const from = sum; sum += name.strokes[i].long; return { i, from } }); const start = WRITE + n * 0.1, over = WRITTEN - (7 - n) * 0.04; return { legs, sum, start, over } })
    const when = (n: number, d: number) => { const { start, over, sum } = jobs[n]; return lerp(start, over, d / sum) }, gone = (n: number, t: number) => jobs[n].sum * part(t, jobs[n].start, jobs[n].over)
    const pos: number[] = [], us: number[] = [], ss: number[] = [], born: number[] = [], ix: number[] = []
    jobs.forEach(({ legs }, n) => legs.forEach(({ i, from }) => {
      const s = name.strokes[i], steps = Math.ceil(s.long / 0.008), first = us.length
      for (let j = 0; j <= steps; j++) {
        const k = j / steps, p = s.at(k), w = s.way(k), d = k * s.long, end = Math.min(1, Math.min(d + 0.012, s.long - d + 0.012) / (WIDE * 0.95)), fat = WIDE * (0.8 + 0.28 * Math.sin(Math.PI * k)) * Math.sqrt(1 - (1 - end) ** 2)
        for (const side of [-1, 1]) { pos.push(p.x - w.y * fat * side, p.y + w.x * fat * side, 0); us.push(side); ss.push(d); born.push(when(n, from + d)) }
        if (j < steps) { const q = first + j * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
      }
    }))
    const strip = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('s', new T.Float32BufferAttribute(ss, 1)).setAttribute('born', new T.Float32BufferAttribute(born, 1)).setIndex(ix), LEAVE = `smoothstep(-.1,0.,off*${(name.wide + 2.4).toFixed(2)}-p.x-${(name.wide / 2 + 1.1).toFixed(2)})`
    show(sheet, new T.Mesh(strip, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,born;varying float a,b,c;varying vec3 p;void main(){a=u;b=s;c=born;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c;varying vec3 p;uniform float t,off;
      void main(){float age=t-c,e=max(fwidth(a),.001),d=abs(a),on=(1.-smoothstep(1.-e*1.5,1.,d))*smoothstep(0.,.03,age)*(1.-${LEAVE});if(on<.01)discard;
        float hair=.5+.5*sin(a*23.+sin(b*3.)*2.);
        vec3 red=mix(vec3(.8,.13,.07),vec3(.98,.33,.13),smoothstep(-.7,.5,a)+.12*hair),c=mix(red,vec3(1.,.74,.3),smoothstep(.12,.72,a));
        c=mix(c,vec3(1.,.95,.82),smoothstep(.66,.8,d));
        gl_FragColor=vec4(c+vec3(1.,.7,.3)*exp(-max(age,0.)*3.)*.6,on);}` })), 2)

    // Leaves and roses: each grows out of its own stalk. Mirrored left and right, as on a proper cupboard.
    const gp: number[] = [], gc: number[] = [], gr: number[] = [], gb: number[] = [], gi: number[] = [], tint = new T.Color(), BLUE = '#4fa3d8', LEAF = '#7fb069', OCHRE = '#f2b646', RED = '#ea5a30', CREAM = '#fff3d6'
    const petal = (points: P2[], wide: number, color: string, at: number, root2: P2 = points[0], fat = 0.6) => {
      const c = new T.SplineCurve(points.map(([x, y]) => new T.Vector2(x, y))), n = points.length * 9, first = gb.length; tint.set(color)
      for (let i = 0; i <= n; i++) { const k = i / n, v = c.getPoint(k), d = c.getTangent(Math.min(0.999, Math.max(0.001, k))), w = (wide / 2) * Math.sin(Math.PI * k ** fat) ** 0.75; for (const s of [-1, 1]) { gp.push(v.x - d.y * w * s, v.y + d.x * w * s, 0); const l = s > 0 ? 1.12 : 0.78; gc.push(tint.r * l, tint.g * l, tint.b * l); gr.push(...root2); gb.push(at) } if (i < n) { const q = first + i * 2; gi.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) } }
    }
    const rose = (x: number, y: number, r: number, at: number, a: string, b: string) => { const o: P2 = [x, y], ray = (n: number, len: number, w: number, c: string, d: number, turn: number) => { for (let i = 0; i < n; i++) { const q = turn + (i / n) * TAU, u = Math.cos(q), v = Math.sin(q); petal([[x + u * len * 0.12, y + v * len * 0.12], [x + u * len * 0.6, y + v * len * 0.6], [x + u * len, y + v * len]], w, c, d, o, 1.5) } }; ray(8, r, r * 0.66, a, at, 0.2); ray(8, r * 0.7, r * 0.4, b, at + 0.12, 0.59); ray(6, r * 0.36, r * 0.34, CREAM, at + 0.24, 0) }
    const W2 = name.wide / 2
    for (const m of [-1, 1]) {
      const P = (...p: P2[]): P2[] => p.map(([x, y]) => [m * x, y]), G = DOWN
      // A big scroll at each end of the name …
      petal(P([W2 + 0.3, -0.62], [W2 + 0.78, -0.42], [W2 + 0.86, 0.1], [W2 + 0.56, 0.36], [W2 + 0.33, 0.16], [W2 + 0.46, 0]), 0.13, BLUE, G + 0.1)
      petal(P([W2 + 0.74, -0.24], [W2 + 1.02, -0.04], [W2 + 1.06, 0.3]), 0.12, LEAF, G + 0.35); petal(P([W2 + 0.8, 0.12], [W2 + 0.84, 0.44], [W2 + 0.62, 0.68]), 0.13, OCHRE, G + 0.42); petal(P([W2 + 0.58, -0.5], [W2 + 0.86, -0.5], [W2 + 1.04, -0.32]), 0.1, RED, G + 0.3); petal(P([W2 + 0.5, 0.37], [W2 + 0.32, 0.5], [W2 + 0.3, 0.72]), 0.09, LEAF, G + 0.5)
      rose(m * (W2 + 0.5), 0.12, 0.15, G + 0.45, RED, OCHRE)
      // … and a long one under it, out from the rose in the middle.
      petal(P([0.12, -0.86], [0.9, -0.68], [1.8, -0.98], [2.75, -0.74], [W2 + 0.3, -0.72]), 0.085, BLUE, G + 0.05)
      ;([[0.55, -0.77, 0.3, 0.2, LEAF], [0.75, -0.78, 0.32, -0.2, OCHRE], [1.35, -0.86, 0.3, 0.2, RED], [1.6, -0.92, 0.32, -0.17, LEAF], [2.15, -0.86, 0.3, 0.17, OCHRE], [2.4, -0.8, 0.3, -0.2, RED], [2.95, -0.72, 0.26, -0.18, LEAF]] as const).forEach(([x, y, l, h, c], i) => petal(P([x, y], [x + l * 0.55, y + h * 0.3], [x + l, y + h]), 0.095, c, G + 0.15 + i * 0.07))
      rose(m * 1.98, -0.93, 0.13, G + 0.4, OCHRE, RED)
    }
    rose(0, -0.86, 0.23, DOWN, RED, OCHRE)
    const garden = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(gp, 3)).setAttribute('color', new T.Float32BufferAttribute(gc, 3)).setAttribute('foot', new T.Float32BufferAttribute(gr, 2)).setAttribute('born', new T.Float32BufferAttribute(gb, 1)).setIndex(gi)
    show(sheet, new T.Mesh(garden, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute vec3 color;attribute vec2 foot;attribute float born;uniform float t;varying vec3 c,p;void main(){float k=clamp((t-born)/.55,0.,1.),g=k<=0.?0.:1.-exp(-6.*k)*cos(k*9.);c=color;p=vec3(foot+(position.xy-foot)*g,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: `varying vec3 c,p;uniform float off;void main(){float on=1.-${LEAVE};if(on<.01)discard;gl_FragColor=vec4(c,on);}` })), 1)

    // ---------- who is where ----------
    const basis = new T.Matrix4(), front = V(), tip = V(), a = V(), e = new T.Euler(), LONG = [0.62, 1.12, 3.3], KX = 0.17
    const long = (t: number) => { const l = lerp(lerp(LONG[0], LONG[1], pop(part(t, K1 + 1.1, K1 + 1.5))), LONG[2], smooth(part(t, K2 + 1.2, K3 - 1.1))); return lerp(l, LONG[0], ramp(t, DOWN + 0.2, DOWN + 1.2)) }
    const crown = (i: number, out: T.Vector3) => (i ? guests[i - 1].localToWorld(out.set(0, 0.455, 0)) : man.head.localToWorld(out.set(0, 0.165, 0))), on = V(), air = V(), from = V()
    /** Where the brush of letter n is on the page. */
    const brush = (n: number, t: number, out: T.Vector3) => {
      const { legs } = jobs[n], d = gone(n, t), k = Math.max(0, legs.findLastIndex((l) => l.from <= d)), { i, from: f } = legs[k], s = name.strokes[i], x = d - f, p = s.at(Math.min(1, x / s.long)); out.set(p.x, p.y, 0.1)
      if (x > s.long && legs[k + 1]) { const u = smooth((x - s.long) / HOPS), next = name.strokes[legs[k + 1].i].at(0); out.set(lerp(p.x, next.x, u), lerp(p.y, next.y, u), 0.1 + 0.35 * hop(u, 0, 1)) }
      return sheet.localToWorld(out)
    }
    const him: [number, number, number] = [0, 0, 0], up: [number, number, number] = [0, 0, 0]

    // ---------- the tune ----------
    // Our own halling: two steps and a hop, over the low strings that never stop.
    const PARTS = ['74:.5 78:.25 81:.25 79:.5 78:.5 76:.5 78:.25 76:.25 74:1', '69:.5 74:.25 76:.25 78:.5 81:.5 79:.25 78:.25 76:.5 74:1', '81:.5 83:.25 81:.25 79:.5 78:.5 79:.5 76:.25 78:.25 79:1', '81:.5 78:.25 74:.25 76:.5 73:.5 74:1.5 r:.5']
    const fiddle = (n: number, i: number, high = 0): Cue => [beat(n), () => { const s = PARTS[i].replace(/(\d+)(?=:)/g, (x) => `${+x + high}`); sound.tune(s, { bpm: 132, voice: 'brass', vol: 0.065 }); sound.tune(s.replace(/(\d+)(?=:)/g, (x) => `${+x - 12}`), { bpm: 132, voice: 'wood', vol: 0.07 }) }]
    const drone = (n: number, beats: number): Cue[] => Array.from({ length: beats }, (_, i): Cue => [beat(n + i), () => { sound.note(50, { voice: 'organ', dur: B * 0.9, vol: 0.05 }); sound.note(57, { voice: 'organ', dur: B * 0.9, vol: 0.04 }); sound.note(i % 2 ? 43 : 38, { voice: 'wood', dur: 0.16, vol: 0.24 }) }])
    const kick = (K: number, n: number): Cue[] => [[K - 0.4, () => sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.34 })], [K, () => { sound.note(64, { voice: 'wood', dur: 0.1, vol: 0.36 }); sound.note(45, { voice: 'brass', dur: 0.2, vol: 0.1 }); sound.glide(420, 1500 + n * 300, { dur: 0.5 + n * 0.15, vol: 0.06 }) }]]
    const hei = (t: number, k = 0): Cue => [t, () => { for (const n of [62, 66, 69, 74]) sound.note(n + k, { voice: 'brass', dur: 0.22, vol: 0.06 }); sound.hiss({ from: 1500, to: 900, dur: 0.16, vol: 0.1 }) }]
    return {
      seconds: END,
      cues: [
        fiddle(0, 0), ...drone(0, 6), ...kick(K1, 0), hei(K1 + B), fiddle(8, 1), ...drone(8, 4), ...kick(K2, 1), hei(K2 + B, 2),
        // The stick is taken out, all of it. Nobody plays. One foot taps.
        [K2 + 1.2, () => sound.glide(260, 1250, { dur: K3 - 2.3 - K2, vol: 0.06, type: 'triangle' })], ...[15.5, 16, 16.5, 17, 17.25, 17.5, 17.75, 18].map((n, i): Cue => [beat(n), () => sound.note(38, { voice: 'wood', dur: 0.1, vol: 0.12 + i * 0.03 })]), [K3 - 0.75, () => { sound.glide(140, 1700, { dur: 0.75, vol: 0.1 }); sound.hiss({ from: 300, to: 3000, dur: 0.75, vol: 0.18 }) }],
        [K3, () => { sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.45 }); sound.note(57, { voice: 'brass', dur: 0.6, vol: 0.12 }); sound.hiss({ from: 3200, to: 400, dur: 0.7, vol: 0.28 }); sparks.burst(tip.toArray(), { n: 90, colors: [OCHRE, RED, CREAM, BLUE], up: 2, speed: 5, gravity: 2.4, life: 1.6, size: 0.12 }) }],
        fiddle(21, 2, 0), fiddle(25, 3, 0), ...drone(21, 8), ...Array.from({ length: 16 }, (_, i): Cue => [beat(21 + i / 2), () => sound.note([86, 90, 93, 98, 91, 88, 93, 95, 90, 86, 93, 98, 91, 97, 93, 98][i], { voice: 'glass', dur: 0.5, vol: 0.045 })]),
        [DOWN - 0.8, () => sound.glide(1500, 160, { dur: 0.8, vol: 0.07 })],
        [DOWN, () => { sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.5 }); sound.hiss({ from: 900, to: 160, dur: 0.5, vol: 0.28 }); sparks.burst(stage.localToWorld(V(-0.1, 0.05, 0.25)).toArray(), { n: 50, colors: ['#e9d2a8', '#c9924f'], up: 1.6, speed: 3.4, gravity: 4, life: 0.9, size: 0.1 }) }],
        ...[74, 78, 81, 86, 90, 93, 98].map((n, i): Cue => [DOWN + 0.12 + i * 0.09, () => sound.note(n, { voice: 'glass', dur: 1.2, vol: 0.09 })]), ...GUESTS.map((_, i): Cue => [CAUGHT - 1.05 + i * 0.1, () => sound.note(62 + [0, 4, 7, 9, 12, 16, 19][i], { voice: 'wood', dur: 0.1, vol: 0.2 })]),
        [CAUGHT, () => sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.4 })],
        [DONE, () => { perform(); for (const n of [38, 50, 57, 62, 66, 69, 74]) sound.note(n, { voice: 'organ', dur: 2.2, vol: 0.05 }); sound.tune('74:.5 78:.5 81:.5 86:3', { bpm: 330, voice: 'brass', vol: 0.09 }); sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.4 }) }], hei(DONE + 3 * B, 12),
      ],
      shots: [{ at: 0, turn: -26, pitch: 11, near: 0.3, target: him }, { at: K1, turn: -10, pitch: 7, near: 0.3, target: him }, { at: K2, turn: 8, pitch: 6, near: 0.34, target: him }, { at: K3 - 1, turn: 10, pitch: 4, near: 0.62, target: up }, { at: K3 + 0.1, turn: 6, pitch: 4, near: 0.66, target: up }, { at: WRITE + 1.4, turn: 0, pitch: 8, near: 0.9, target: up }, { at: DOWN, turn: 0, pitch: 8, near: 0.9, target: up }, { at: END, turn: 0, pitch: 9, near: 0.82, target: up }],
      light: (t) => ({ night: lerp(0.15, 0.5, ramp(t, 1, WRITE)), sky: ['#0e3349', '#4f98a0'], sun: '#ffc48e', much: 0.95 * hold(t, 0, 1.2, END - 1, END) }),
      play(t) {
        const yaw = facing(), z = reach * 0.42; stage.position.set(Math.sin(yaw) * z, reach * 0.075, Math.cos(yaw) * z); stage.rotation.y = yaw; stage.scale.setScalar(SIZE * Math.max(0.01, pop(part(t, 0, 0.5)) * (1 - ramp(t, GO + 0.2, END - 0.1))))
        for (const [k, v] of [stage.position.x, stage.position.y + SIZE * lerp(0.85, 1.05, ramp(t, K1 + 1, K2 - 0.5)), stage.position.z].entries()) him[k] = v; for (const [k, v] of [stage.position.x * 0.7, lerp(stage.position.y + SIZE * 2.05, reach * 0.42, ramp(t, K3, WRITE + 1.4)), stage.position.z * 0.7].entries()) up[k] = v
        name.lay(0.34, 0.165); const size = (name.size = Math.min(reach * 0.205, (sky(1, 0.3).distanceTo(sky(-1, 0.3)) * 0.96) / (name.wide + 2.2))); sheet.position.copy(name.middle); sheet.quaternion.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, front.crossVectors(name.right, name.rise))); sheet.scale.setScalar(size); clock.t.value = t; clock.off.value = part(t, GO, END - 0.1) * 1.05

        // The man. He dances, kicks, kicks higher, and then goes up like a rocket.
        const lap = t < K1 ? ramp(t, 0.3, K1 - 0.9) : t < K2 ? ramp(t, K1 + 0.7, K2 - 0.9) : ramp(t, K2 + 0.7, K3 - 1.6), dance = hold(t, 0.2, 0.6, K3 - 1.8, K3 - 1.5)
        const L = long(t), high = t < K1 + 1 ? 0.43 : 0.95, K = t < K1 + 1 ? K1 : K2
        if (t < K2 + 1.1) man.trick(t, K, high)
        else if (t < K3 + 0.02) { const crouch = ramp(t, K3 - 1.5, K3 - 0.85) * (1 - ramp(t, K3 - 0.78, K3 - 0.66)), k = part(t, K3 - 0.75, K3), lean = ramp(t, K3 - 0.3, K3 - 0.04); man.pose({ low: crouch, lean, kick: ramp(t, K3 - 0.17, K3), up: (LONG[2] + 0.02) * (1 - (1 - k) ** 2), step: t * 11, amount: 0.5 * dance, arms: 0.35 + 0.8 * lean }) }
        else { const k = part(t, K3, DOWN), low = hop(t, DOWN, DOWN + 0.7), look2 = hold(t, DOWN + 0.6, DOWN + 0.9, CAUGHT, CAUGHT + 0.1); man.pose({ low: 0.95 * low + 0.35 * hop(t, CAUGHT, CAUGHT + 0.35), lean: (1 - ramp(t, K3 + 0.05, K3 + 0.5)), kick: 1 - ramp(t, K3 + 0.05, K3 + 0.4), up: k < 1 ? LONG[2] * (1 - k) + reach * 0.34 * hop(k, 0, 1) : 0, arms: 0.4 + 1.9 * (k > 0.05 && k < 1 ? 1 : 0) + 2.1 * hold(t, DONE, DONE + 0.2, GO - 0.3, GO) }); man.head.rotation.x = -0.6 * look2; if (k > 0.05 && k < 1) man.body.rotation.x = -k * TAU * 3 }
        man.g.position.set(lerp(-0.42, KX + 0.12 * ramp(t, K3 - 0.8, K3) * (1 - ramp(t, K3 + 0.2, DOWN)), t < K3 ? hold(t, K - 1, K - 0.4, K + 0.5, K + 1) * (t < K2 + 1.1 ? 1 : 0) + ramp(t, K3 - 1.6, K3 - 0.9) : 1 - 0.5 * ramp(t, K3 + 0.2, DOWN)), 0, 0.22); man.g.rotation.y = t < K3 ? 1.35 + lap * TAU * (t < K2 + 0.7 ? 1 : 2) : lerp(1.35, 0, ramp(t, K3 + 0.3, DOWN)) + 0.1 * Math.sin(t * 9) * hold(t, DONE, DONE + 0.2, GO - 0.4, GO)
        // The girl lets out more stick, and leans back to see the end of it.
        pole.scale.y = L; girl.arm.rotation.x = -0.12 * boing(t, K1, 16, 4) - 0.12 * boing(t, K2, 16, 4); pole.rotation.z = 0.05 * Math.sin(t * 7) * ramp(L, 1.2, 3) * (t < DOWN ? 1 : 0); girl.girl.rotation.x = -0.16 * hold(t, K2 + 1.6, K3 - 1, DOWN - 0.6, DOWN); bow.rotation.y = 0.55 * Math.sin((t * TAU) / (B * 1)) * (hold(t, 0.3, 0.5, K2 - 0.3, K2 - 0.1) + hold(t, WRITE - 0.2, WRITE, WRITTEN, DOWN))
        guests.forEach((g, i) => { const cheer = [K1, K2, DONE].reduce((s, k) => s + hold(t, k + 0.1, k + 0.3, k + 0.9, k + 1.3), 0), jolt = hop(t, DOWN, DOWN + 0.35), step = 0.02 * Math.abs(Math.sin(((t - 0.5) * Math.PI) / B)) * (t < K3 - 2 || t > WRITE ? 1 : 0); g.position.y = step + 0.11 * cheer * Math.abs(Math.sin(t * 9 + i)) + 0.17 * jolt; g.rotation.x = -0.3 * hold(t, K2 + 1.4 + i * 0.05, K3 - 0.7, DOWN - 0.5, DOWN) })
        stage.updateWorldMatrix(true, true); sheet.updateWorldMatrix(true, false)
        pole.localToWorld(tip.set(0, 1, 0))

        // The hats. Off all heads at once, one letter each, and home again.
        hats.forEach((h, i) => {
          const { start } = jobs[i], off = K3 + (i ? 0.06 + i * 0.03 : 0), back = i ? CAUGHT - 1.75 + i * 0.1 : CAUGHT - 1.5, home = i ? back + 0.7 : CAUGHT, big = size * 1.75; let s = SIZE * (i ? 0.92 : 1.02), tilt = 0, spin = 0; crown(i, on)
          if (t < off) {
            a.copy(on)
            if (!i) { // off the stick, over their heads, and back on the stick
              a.copy(tip); const kk = t < K1 + 1.3 ? K1 : K2, k = part(t, kk, kk + 0.95); if (k > 0 && k < 1) { a.y += SIZE * (0.75 + (kk === K2 ? 0.45 : 0)) * hop(k, 0, 1); tilt = k * TAU; spin = k * TAU * 2 }
            }
          } else if (t < start) { const k = smooth(part(t, off, start)); from.copy(i ? on : tip); brush(i, start, air); a.lerpVectors(from, air, k); a.y += SIZE * 0.9 * hop(k, 0, 1); s = lerp(s, big, k); tilt = k * (TAU + 1.05); spin = k * 9 }
          else if (t < back) { brush(i, t, a); s = big; tilt = 1.05 + 0.2 * Math.sin(t * 7 + i); spin = t * 9; const rest = ramp(t, WRITTEN, WRITTEN + 0.5); a.y += size * 0.1 * Math.sin(t * 4 + i) * rest; a.addScaledVector(front, size * 0.15 * rest) }
          else if (t < home) { const k = part(t, back, home); brush(i, WRITTEN + 1, air); a.lerpVectors(air, on, smooth(k)); a.y += SIZE * (i ? 0.7 : 1.6) * hop(k, 0, 1); s = lerp(big, s, k); tilt = lerp(1.05, TAU, smooth(k)); spin = k * 8 }
          else { a.copy(on); a.y += 0.12 * SIZE * hop(t, DONE + 3 * B, DONE + 3 * B + 0.5) }
          h.position.copy(a); h.quaternion.setFromEuler(e.set(tilt, yaw, 0.28 * Math.sin(spin), 'YXZ')); h.scale.setScalar(s * (t < off || t >= home ? stage.scale.x / SIZE : 1) + 0.001)
        })
      },
    }
  },
})
