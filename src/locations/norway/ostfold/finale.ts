import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, spell, type Pen } from '@/engine/letters'
import { show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'

const H = 0.092, D = 0.09 // half the width of a plank, and how thick it is, in letters
/** Letters for a carpenter: straight planks butt against each other, and round ones are built up of short pieces. */
const TIMBER: Record<string, [wide: number, draw: Pen]> = {
  Ø: [0.82, (p) => [arc(p(), 0.41, 0.5, 0.41 - H, 0.5 - H, 90, 450)]],
  S: [0.62, (p) => [arc(arc(p(), 0.31, 0.305, 0.31 - H, 0.305 - H, 196, 450), 0.31, 0.713, 0.295 - H, 0.195, 270, 22)]],
  T: [0.68, (p) => [p([0, 1 - H], [0.68, 1 - H]), p([0.34, 1 - 2 * H], [0.34, 0])]],
  F: [0.56, (p) => [p([H, 0], [H, 1]), p([2 * H, 1 - H], [0.56, 1 - H]), p([2 * H, 0.5], [0.48, 0.5])]],
  O: [0.82, (p) => [arc(p(), 0.41, 0.5, 0.41 - H, 0.5 - H, 90, 450)]],
  L: [0.54, (p) => [p([H, 0], [H, 1]), p([2 * H, H], [0.54, H])]],
  D: [0.74, (p) => [p([H, 0], [H, 1]), arc(p([2 * H, 1 - H], [0.32, 1 - H]), 0.32, 0.5, 0.42 - H, 0.5 - H, 90, -90).lineTo(2 * H, H) as T.Path]],
}
const SLASH = { long: 1.58, x: 0.41, y: 0.5, turn: 0.98 } // the log through the Ø
const BPM = 180, STEP = 15 / BPM // one plank on every sixteenth
/** A reel of our own, for planks. */
const REEL = '67 71 74 71 76 74 71 74 67 71 74 71 69 66 62 66 67 71 74 71 76 74 71 74 79 78 76 74 71 69 67 69 72 76 79 76 81 79 76 79 71 74 79 74 76 74 71 69 67 71 74 79 78 74 69 66 67 69 71 74 76 74 71 74'.split(' ').map(Number)

export default defineFinale({
  text: 'In 1860 anyone was at last allowed to run a sawmill, and steam saws sprang up all along the end of the Glomma. Fredrikstad is still called Plankebyen, “the plank town”. The leftovers, we like to think, became cabins.',
  source: 'https://no.wikipedia.org/wiki/Fredrikstad',

  // A log jam comes loose, the saw at Sarpsfossen sings, and seven carpenters on flying planks nail a name together, to a reel. One stroke is missing: the log driver brings it himself. Afterwards every letter becomes a cabin by the sea.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const FREE = 1.95, CUT = 2.9, FLY = 1, FIRST = CUT + FLY, V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), name = spell('ØSTFOLD', { sky, facing, reach }, TIMBER), sheet = kit.live(root), SAW = V(3.5, 0.32, -6.62)

    // ---------- the planks ----------
    const wood = new T.ShaderMaterial({
      side: T.DoubleSide, vertexShader: 'attribute vec4 k;attribute float seed,shade;varying vec4 q;varying float s,l;void main(){q=k;s=seed;l=shade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec4 q;varying float s,l; // q: along, across, how long, and if it is the front
        float h(float n){return fract(sin(n*91.7)*43758.5453);}
        void main(){float a=q.y+.12*sin(q.x*5.+s*40.)+.05*sin(q.x*13.+s*9.),ring=.5+.5*sin(a*(9.+5.*h(s))+s*30.),fine=.5+.5*sin(a*41.+q.x*3.);
          vec3 c=mix(vec3(1.,.83,.55),vec3(.86,.6,.33),ring*.55+fine*.16+.3*(h(s+3.)-.35));
          float dot=q.z<.3?length(vec2(q.x,q.y*${H.toFixed(3)})):length(vec2(abs(abs(q.x)-q.z*.5+.06),(abs(q.y)-.5)*${H.toFixed(3)}));
          if(q.w>.5){c=mix(vec3(.25,.2,.22),c,smoothstep(.011,.017,dot));float rim=min((1.-abs(q.y))*${H.toFixed(3)},q.z*.5-abs(q.x));c*=mix(.62,1.,smoothstep(0.,.012,rim));}
          gl_FragColor=vec4(c*l,1.);}`,
    })
    /** One plank between two cuts, made around its own middle. */
    const plank = (a: T.Vector2, b: T.Vector2, ca: T.Vector2, cb: T.Vector2, seed: number, letter: number) => {
      const mid = a.clone().add(b).multiplyScalar(0.5), long = a.distanceTo(b), quad = [a.clone().add(ca), b.clone().add(cb), b.clone().sub(cb), a.clone().sub(ca)].map((v) => v.sub(mid)), pos: number[] = [], k: number[] = [], shade: number[] = [], ix: number[] = []
      const face = (v: [T.Vector2, number, number, number][], light: number, front: number) => { const n = pos.length / 3; for (const [p, z, s, u] of v) { pos.push(p.x, p.y, z); k.push(s, u, long, front); shade.push(light) } ix.push(n, n + 1, n + 2, n, n + 2, n + 3) }
      const s = [-long / 2, long / 2, long / 2, -long / 2], u = [1, 1, -1, -1]
      face(quad.map((p, i) => [p, D / 2, s[i], u[i]]), 1.04, 1); face(quad.map((p, i) => [p, -D / 2, s[i], u[i]]), 0.7, 0)
      quad.forEach((p, i) => { const j = (i + 1) % 4, q = quad[j], w = q.clone().sub(p).normalize(); face([[p, D / 2, s[i], u[i]], [q, D / 2, s[j], u[j]], [q, -D / 2, s[j], u[j] * 0.7], [p, -D / 2, s[i], u[i] * 0.7]], 0.66 + 0.26 * (w.x * 0.9 + w.y * -0.35) * -1, 0) })
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('k', new T.Float32BufferAttribute(k, 4)).setAttribute('shade', new T.Float32BufferAttribute(shade, 1)).setAttribute('seed', new T.Float32BufferAttribute(pos.filter((_, i) => i % 3 === 0).map(() => seed), 1)).setIndex(ix)
      return { g: show(sheet, new T.Mesh(g, wood)), home: V(mid.x, mid.y, 0), letter }
    }
    const planks = name.strokes.flatMap((s, m) => {
      const straight = s.at(0.5).distanceTo(s.at(0).add(s.at(1)).multiplyScalar(0.5)) < 0.01, closed = s.at(0).distanceTo(s.at(1)) < 0.01, n = straight ? 1 : Math.round(s.long / (closed ? 0.165 : 0.135)), at = Array.from({ length: n + 1 }, (_, i) => s.at(i / n))
      const way = (i: number) => at[(i + 1) % (n + 1)].clone().sub(at[i]).normalize(), cut = (i: number) => {
        const next = i < n ? way(i) : closed ? way(0) : way(n - 1), last = i > 0 ? way(i - 1) : closed ? way(n - 1) : next, side = V2(-(last.y + next.y), last.x + next.x).normalize()
        return side.multiplyScalar(H / Math.max(0.5, side.dot(V2(-next.y, next.x))))
      }
      return Array.from({ length: n }, (_, i) => plank(at[i], at[i + 1], cut(i), cut(i + 1), m * 7.3 + i * 1.7, s.letter))
    })
    const N = planks.length, BUILT = FIRST + N * STEP, SLIP = BUILT + 1.2, DOWN = SLIP + 0.62, HIT = DOWN + 1.05, FALL = HIT + 2.45, HOME = FALL + 1.75, END = HOME + 3.65
    const land = (i: number) => FIRST + i * STEP, turnOf = Array.from({ length: 7 }, (_, l) => { const mine = planks.flatMap((q, i) => (q.letter === l ? [i] : [])); return { from: mine[0], to: mine[mine.length - 1] } }), left = [0, 1, 2, 3, 4, 5, 6].map((l) => Math.min(...planks.filter((q) => q.letter === l).map((q) => q.home.x)))
    /** Where there is room to stand on top of each letter. */
    const TOP = [0, 0.31, 0.34, 0.3, 0.41, 0.0, 0.24].map((x, l) => ([0, 1, 4].includes(l) ? planks.filter((q) => q.letter === l).reduce((v, q, _, all) => v + q.home.x / all.length, 0) : left[l] + (l === 2 ? 0 : x)))

    // ---------- logs, a saw and a log driver ----------
    const RIVER = new T.CatmullRomCurve3([V(8.6, 1.56, -24.6), V(7.8, 1.56, -21), V(6.6, 1.56, -17), V(6.4, 1.56, -13.5), V(5.65, 1.56, -10.6), V(5.75, 1.54, -8.6)]), UP = RIVER.getLength()
    const trunk = (p: T.Object3D, long: number, r = 0.085) => { const g = kit.live(p); kit.rod(g, '#8d5f3b', [-long / 2, 0, 0], [long / 2, 0, 0], r); for (const s of [-1, 1]) { kit.rod(g, '#ecca92', [s * (long / 2 - 0.01), 0, 0], [s * (long / 2 + 0.012), 0, 0], r * 0.88); kit.rod(g, '#c08d55', [s * (long / 2), 0, 0], [s * (long / 2 + 0.016), 0, 0], r * 0.4) } for (let i = 0; i < 7; i++) { const a = i * 2.4; kit.rod(g, i % 2 ? '#74492c' : '#a37248', [-long * 0.42 + i * long * 0.11, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93], [-long * 0.42 + i * long * 0.11 + long * 0.16, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93], r * 0.14) } return g }
    const LOGS = Math.ceil((N * STEP) / 0.6), logs = Array.from({ length: LOGS }, (_, i) => trunk(root, 1.35 + 0.2 * dice(i, 2), 0.1))
    const saw = kit.live(root, SAW.x, 0, SAW.z), blade = kit.live(saw, 0, 1.12, 0)
    saw.rotation.y = 0.18
    { const teeth = 26, s = new T.Shape(); for (let i = 0; i < teeth; i++) { const a = (i / teeth) * Math.PI * 2, b = ((i + 0.72) / teeth) * Math.PI * 2; i ? s.lineTo(Math.cos(a) * 0.98, Math.sin(a) * 0.98) : s.moveTo(0.98, 0); s.lineTo(Math.cos(b) * 1.12, Math.sin(b) * 1.12) } s.closePath(); kit.mesh(blade, new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(0, 0, -0.02), '#e4ebee'); kit.ring(blade, '#b3bec4', 0.72, 0.03); for (let i = 0; i < 5; i++) { const a = i * 1.257; kit.box(blade, '#93a0a8', 0.09, 0.26, 0.07, Math.cos(a) * 0.45, Math.sin(a) * 0.45 - 0.13, 0) } const hub = kit.disk(blade, '#c8372d', 0.2, 0.12, 0, 0, -0.06); hub.rotation.x = Math.PI / 2; hub.position.z = -0.06 }
    for (const z of [-0.24, 0.24]) { for (const s of [-1, 1]) kit.rod(saw, '#8a5a3a', [s * 0.75, -0.1, z], [0, 1.16, z], 0.06); kit.rod(saw, '#8a5a3a', [-1, 0.16, z], [1, 0.16, z], 0.05) }
    // The jam: logs on top of each other, across the river, right on the brink.
    const JAM = 11, jam = Array.from({ length: JAM }, (_, i) => { const g = trunk(root, 1.05 + 0.4 * dice(i, 2), 0.095), layer = i < 5 ? 0 : i < 9 ? 1 : 2, rest = V(5.55 + 0.35 * (dice(i, 3) - 0.5), 1.66 + layer * 0.17, -8.75 - 0.3 * (i < 5 ? i : i < 9 ? i - 4.5 : i - 8.2)); return { g, rest, yaw: (dice(i, 4) - 0.5) * 1.1, tip: (dice(i, 5) - 0.5) * 0.3, go: FREE + 0.07 * i } })
    const last = trunk(root, SLASH.long, 0.068), man = kit.person(last, 0, 0, 0, { coat: '#d23b2f', trousers: '#2f4468', hair: '#d9a441', hat: '#2f6b4a', size: 0.7 }), pole = kit.live(man.armR, 0.03, -0.14, 0.02)
    kit.rod(pole, '#d9b27a', [0, -0.42, 0], [0, 0.55, 0], 0.016); kit.cone(pole, '#5b646b', 0.022, 0.1, 0, -0.52, 0, 6); kit.box(man.g, '#f4f1e8', 0.05, 0.12, 0.02, 0, 0.22, 0.085)

    // ---------- the carpenters ----------
    // Each has a letter of their own, and a plank to stand on that flies as well as the others.
    const crew = ['#e2b04a', '#3b7ea1', '#a8433a', '#6b7a55', '#f2efe6', '#8a5a9c', '#d9772e'].map((coat, l) => {
      const g = kit.live(root), who = kit.person(g, 0, 0, 0, { coat, trousers: '#3a4660', hair: ['#6d4630', '#e0b04a', '#2f2622', '#a8552f', '#d8d2c6', '#6d4630', '#e0b04a'][l], hat: l % 3 === 1 ? '#c8372d' : undefined, size: 0.62 }), tool = kit.live(who.armR, 0.028, -0.15, 0.02), deck = kit.live(g)
      kit.rod(tool, '#d9b27a', [0, 0, -0.04], [0, 0, 0.17], 0.013); kit.box(tool, '#5b646b', 0.04, 0.11, 0.05, 0, -0.055, 0.17); kit.box(who.g, '#8a5a3a', 0.15, 0.035, 0.15, 0, 0.17, 0); kit.box(deck, '#ecc58a', 0.42, 0.03, 0.15, 0, -0.03, 0); for (const x of [-0.16, 0.16]) kit.box(deck, '#8d5f3b', 0.03, 0.012, 0.15, x, -0.004, 0)
      return { g, who, deck }
    })

    // ---------- seven cabins ----------
    const SITES = Array.from({ length: 7 }, (_, l) => V(-8.7 + 2.06 * l, 0, l % 2 ? 24.1 : 25.5)), SEAT = V(SITES[3].x, 0.11, SITES[3].z + 1.55), PAINT = ['#b8402f', '#f4f0e4', '#e9bd4f', '#7f9fb0', '#b8402f', '#e3b877', '#6f8f72']
    const plots = SITES.map((at, l) => {
      const rock = kit.live(root, at.x, 0, at.z), ringOf = (k: number, z = 0): [number, number][] => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, r = k * (0.88 + 0.24 * dice(i, 5 + l)); return [Math.cos(a) * r, Math.sin(a) * r * 0.86 + z] })
      kit.area(rock, '#c19c8b', ringOf(1.02), { y: -0.05, h: 0.15 }); kit.area(rock, '#d9b7a4', ringOf(0.9), { h: 0.24 }); kit.area(rock, '#8fae66', ringOf(0.55, -0.2), { h: 0.27 })
      const cabin = kit.live(rock, 0.1, 0.25, -0.16), turn = -0.28 + 0.12 * (dice(l, 3) - 0.5) - 0.05 * (l - 3); kit.house(cabin, PAINT[l], 0, 0, { w: 0.78, d: 0.74, h: 0.46, roof: l % 3 === 1 ? '#54525c' : '#c4573d', trim: PAINT[l] === '#f4f0e4' ? '#3b5a72' : '#fffdf6', turn, pitch: 0.52 }); for (let i = 0; i < 2; i++) { const b = kit.box(cabin, '#c08d55', 0.7, 0.03, 0.12, Math.sin(turn) * (0.43 + i * 0.13), -0.03, Math.cos(turn) * (0.43 + i * 0.13)); b.rotation.y = turn }
      const pole = kit.live(rock, l % 2 ? -0.66 : 0.72, 0.2, -0.05); l % 2 ? kit.spruce(pole, 0, -0.2, 0.75) : kit.flag(pole, 0, 0, 0, { h: 1.25 })
      return { rock, cabin, pole, down: FALL + 0.13 * l }
    }), DROP = 0.95, up7 = (l: number) => plots[l].down + DROP

    // The rod is stuck in the log he sits on, and leans out over the water.
    const BITE = HOME + 1.75, rod = kit.live(last, -0.1, 0.05, 0.06), line = kit.live(rod, -0.5, 0.42, 0.4), caught = kit.live(line, 0, -0.5, 0); kit.rod(rod, '#b98352', [0, 0, 0], [-0.5, 0.42, 0.4], 0.012); kit.rod(line, '#fffdf6', [0, 0, 0], [0, -0.5, 0], 0.005); kit.box(caught, '#f0c98c', 0.24, 0.035, 0.08, 0, -0.03, 0); for (const x of [-0.09, 0.09]) kit.ball(caught, '#4a4446', 0.01, x, 0.006, 0)

    const m4 = new T.Matrix4(), out = V(0, 0, 0), q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), flat = new T.Quaternion(), Z = V(0, 0, 1), a = V(0, 0, 0), b = V(0, 0, 0), tilt = V(0, 0, 0), work: [number, number, number] = [0, 0, 0], rider: [number, number, number] = [0, 0, 0], spot = V(0, 0, 0)
    /** Something that points along +x, turned to where it is going. */
    const aim = (q: T.Quaternion, way: T.Vector3) => { const x = way.clone().normalize(), z = x.clone().cross(tilt.set(0, 1, 0)).normalize(); return q.setFromRotationMatrix(m4.makeBasis(x, z.clone().cross(x), z)) }
    /** A log on its way: `s` is seconds until it meets the saw, below zero. */
    const ride = (s: number, lane: number, g: T.Object3D) => {
      if (s < -0.9) { const u = Math.max(0, 1 + ((s + 0.9) * 1.75) / UP), d = RIVER.getTangentAt(u); g.position.copy(RIVER.getPointAt(u)); g.position.x += lane * 0.34 * (1 - ramp(s, -2, -0.9) * 0.6); aim(g.quaternion, d) } else {
        const f = part(s, -0.9, -0.45), k = part(s, -0.45, 0); a.set(5.75 + lane * 0.14, 1.54, -8.6); b.set(5.35, 0.2, -7.2); g.position.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f * f), lerp(a.z, b.z, f)); aim(q0, tilt.set(-0.1, -2.6 * hop(f, 0, 1), 1)); aim(q1, tilt.set(-1, 0, 0.3)); g.quaternion.slerpQuaternions(q0, q1, smooth(part(s, -0.62, -0.25)))
        if (k > 0) g.position.lerp(tilt.set(SAW.x + 0.75, SAW.y, SAW.z), k)
      }
    }
    const spray = (at: T.Vector3 | [number, number, number], n: number, big = 1) => sparks.burst(at, { n, colors: ['#ffffff', '#bfeaf5', '#e8f7fb'], up: 2 * big, speed: 0.9 * big, gravity: 5, size: 0.06 * big, life: 0.8 }), dust = (at: T.Vector3, n: number, big = 1) => sparks.burst(at, { n, colors: ['#ffe2a8', '#e9bd77', '#fff3d2'], up: 1.6 * big, speed: 1.2 * big, gravity: 2.4 * big, size: 0.05 * big, life: 0.9 })
    const home = (i: number) => sheet.localToWorld(planks[i].home.clone()), chord = (ks: number[], voice: 'organ' | 'brass', dur: number, vol: number) => ks.forEach((k) => sound.note(k, { voice, dur, vol }))
    const fallAt = (i: number) => plots[planks[i].letter].down + 0.3 * dice(i, 6)

    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 380, to: 620, dur: 3, vol: 0.13 })],
        // Poke, poke, poke.
        ...[0.6, 1.05, 1.55].map((s, i): Cue => [s, () => { sound.note(52 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.2 }); spray([5.7, 1.9, -8.7], 7, 0.5) }]),
        [FREE, () => { sound.glide(90, 40, { dur: 0.7, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 300, to: 1500, dur: 1.6, vol: 0.2 }) }],
        [FREE + 0.3, () => sound.glide(140, 620, { dur: 0.8, type: 'triangle', vol: 0.09 })], ...jam.map(({ go }, i): Cue => [go + 0.55, () => { sound.note(33 + (i % 4) * 3, { voice: 'wood', dur: 0.25, vol: 0.17 }); spray([5.2 + 0.7 * dice(i, 7), 0.25, -7], 9, 1.3) }]),
        ...logs.flatMap((_, i): Cue[] => [[CUT + i * 0.6 - 0.46, () => { sound.note(38 + (i % 3) * 2, { voice: 'wood', dur: 0.2, vol: 0.12 }); spray([5.4, 0.25, -7.2], 14) }], [CUT + i * 0.6, () => { sound.glide(620 + (i % 4) * 80, 930 + (i % 4) * 120, { dur: 0.42, vol: 0.035, type: 'triangle' }); sound.hiss({ from: 3800, to: 5200, dur: 0.3, vol: 0.035 }); dust(SAW.clone().setY(0.5), 20) }]]),
        ...planks.map((_, i): Cue => [FIRST + i * STEP, () => { sound.note(i === N - 1 ? 79 : REEL[i % REEL.length], { voice: 'wood', dur: 0.16, vol: 0.19 }); sound.hiss({ from: 3000, to: 1200, dur: 0.03, vol: 0.05 }); if (i % 2 === 0) dust(home(i), 4, 1.7) }]),
        ...Array.from({ length: Math.ceil(N / 4) }, (_, i): Cue => [FIRST + i * 4 * STEP, () => { const k = [43, 50, 43, 50, 43, 50, 50, 43, 48, 55, 43, 50, 43, 50, 43, 50][i % 16]; sound.note(k, { voice: 'wood', dur: 0.3, vol: 0.2 }); if (i % 2) chord([k + 12, k + 16, k + 19], 'brass', 0.09, 0.022) }]),
        // Something is missing. Somebody is slipping.
        [BUILT + 0.12, () => sound.tune('74:.5 73:1.3 r:.3 67:.5 66:1', { voice: 'wood', bpm: 230, vol: 0.12 })], [SLIP, () => sound.glide(420, 1250, { dur: 0.6, vol: 0.07, type: 'triangle' })], [DOWN, () => { sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.2 }); spray([5.4, 0.25, -7.2], 46, 1.4); sound.glide(260, 1500, { dur: 0.9, vol: 0.07, type: 'triangle' }) }],
        [HIT, () => { for (const k of [31, 43, 38]) sound.note(k, { voice: 'wood', dur: 0.6, vol: 0.32 }); sound.hiss({ from: 900, to: 120, dur: 0.5, vol: 0.25 }); dust(sheet.localToWorld(V(-name.wide / 2 + SLASH.x, 0, 0.1)), 70, 5); perform('steamer', 'ferry', 'vanilla', 'radar', 'raincoat', 'treaty', 'traveller', 'reactor', 'block', 'canal', 'oldtown', 'falls', 'carvings') }], // not the whale, the corals or the thunder: the cabins want peace,
        [HIT + 0.35, () => { chord([43, 55, 59, 62, 67], 'organ', 2, 0.055); sound.tune('67:.5 71:.5 74:.5 79:1 76:.5 79:2', { voice: 'brass', bpm: 250, vol: 0.085 }) }],
        // The letters dance, one after the other, and then all at once.
        ...Array.from({ length: 16 }, (_, i): Cue => [HIT + 0.75 + i * STEP * 1.25, () => { sound.note([79, 76, 74, 76, 79, 83, 81, 79, 76, 74, 71, 74, 76, 78, 79, 83][i], { voice: 'wood', dur: 0.14, vol: 0.18 }); if (i % 2 === 0) { sound.note([43, 50, 48, 55, 43, 50, 50, 43][i / 2], { voice: 'wood', dur: 0.3, vol: 0.2 }); chord([59, 62, 67], 'brass', 0.09, 0.022) } }]),
        [FALL, () => { sound.glide(700, 140, { dur: 1.4, vol: 0.05, type: 'triangle' }) }],
        ...plots.flatMap((_, l): Cue[] => [0, 1, 2].map((k): Cue => [up7(l) - 0.32 + k * 0.13, () => sound.note([67, 71, 74, 76, 79, 83, 86][l] - 12 + [0, 4, 12][k], { voice: 'wood', dur: 0.14, vol: 0.15 })])),
        ...plots.map(({ rock }, l): Cue => [up7(l), () => { dust(rock.localToWorld(V(0.1, 0.3, 0.3)), 14); sound.note([67, 71, 74, 76, 79, 83, 86][l], { voice: 'glass', dur: 0.7, vol: 0.07 }) }]),
        [HOME, () => { spray(SEAT, 24); sound.hiss({ from: 1300, to: 400, dur: 0.5, vol: 0.13 }) }], [HOME + 0.55, () => sound.tune('67:1 71:.5 74:.5 76:1 74:2', { voice: 'glass', bpm: 170, vol: 0.09 })], [HOME + 0.55, () => chord([43, 55, 59, 62], 'organ', 2.8, 0.035)],
        ...[0.7, 1.3, 1.9, 2.5, 3.1].map((d, i): Cue => [HOME + d, () => { for (const l of [i % 7, (i + 3) % 7]) sparks.burst(plots[l].rock.localToWorld(V(0.2, 1.05, -0.25)), { n: 3, colors: ['#ffffff', '#f3e6dc'], up: 0.45, speed: 0.08, gravity: -0.1, size: 0.07, life: 1.6, spread: 0.03 }) }]),
        // He has a bite. It is a plank.
        [BITE, () => { sound.note(88, { voice: 'wood', dur: 0.08, vol: 0.16 }); spray([SEAT.x - 0.8, 0.05, SEAT.z + 0.62], 8, 0.4) }], [BITE + 0.45, () => { sound.glide(300, 800, { dur: 0.2, vol: 0.07, type: 'triangle' }); spray([SEAT.x - 0.8, 0.05, SEAT.z + 0.62], 16, 0.6) }], [BITE + 0.8, () => sound.tune('74:.5 79:1', { voice: 'wood', bpm: 200, vol: 0.14 })],
      ],
      shots: [
        { at: 0, turn: 20, pitch: 17, near: 0.062, target: [5.85, 1.6, -9.1] }, { at: FREE - 0.1, turn: 12, pitch: 17, near: 0.07, target: [5.8, 1.45, -8.9] }, { at: FREE + 0.55, turn: 4, pitch: 14, near: 0.105, target: [5, 1, -7.9] }, { at: CUT + 0.35, turn: -6, pitch: 9, near: 0.09, target: [3.9, 1.15, -6.7] },
        { at: FIRST + 0.5, turn: 0, pitch: 5, near: 0.42, target: work }, { at: BUILT - 0.5, turn: 0, pitch: 5, near: 0.42, target: work }, { at: BUILT + 0.2, turn: 0, pitch: 8, near: 0.95 }, { at: BUILT + 0.45, turn: 1, pitch: 8, near: 0.95 },
        { at: SLIP - 0.15, turn: 8, pitch: 15, near: 0.085, target: rider }, { at: SLIP + 0.45, turn: 8, pitch: 14, near: 0.1, target: rider }, { at: DOWN + 0.3, turn: 4, pitch: 9, near: 0.3, target: rider }, { at: HIT - 0.05, turn: 0, pitch: 7, near: 0.55, target: rider }, { at: HIT + 0.65, turn: 0, pitch: 8, near: 1 }, { at: FALL + 0.1, turn: 3, pitch: 8, near: 1 },
        { at: FALL + 1.2, turn: 0, pitch: 17, near: 0.29, target: [-3.4, 1.7, 24.6] }, { at: HOME + 0.5, turn: 4, pitch: 14, near: 0.23, target: [-2.5, 1.25, 24.7] }, { at: BITE - 0.1, turn: 7, pitch: 12, near: 0.085, target: [SEAT.x - 0.1, 0.65, SEAT.z - 0.5] }, { at: END, turn: 10, pitch: 11, near: 0.075, target: [SEAT.x - 0.1, 0.6, SEAT.z - 0.4] },
      ],
      light: (t) => ({ night: 0.62 * ramp(t, FALL, HOME + 0.6), sky: t < FALL ? ['#3f8fd2', '#cfe9f2'] : ['#5b7fc4', '#ffc38c'], sun: '#ffd9a0', much: t < FALL ? 0.6 * hold(t, 0, 1, FALL - 0.7, FALL) : 0.85 * hold(t, FALL, FALL + 1, END - 0.6, END) }),
      play(t) {
        name.lay(0.4, 0.37); sheet.position.copy(name.middle).addScaledVector(name.right, name.size * 0.012 * boing(t, HIT, 38, 5)); m4.makeBasis(name.right, name.rise, b.crossVectors(name.right, name.rise)); sheet.quaternion.setFromRotationMatrix(m4); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        const from = sheet.worldToLocal(a.copy(SAW).setY(0.6)).clone(), into = SITES.map((p) => sheet.worldToLocal(b.set(p.x + 0.1, 0.55, p.z - 0.1)).clone()), small = 1.1 / name.size
        /** How high a letter jumps: they take turns, and end together. */
        const dance = (l: number) => 0.13 * (hop(t, HIT + 0.75 + l * 0.12, HIT + 1.1 + l * 0.12) + hop(t, HIT + 1.95, HIT + 2.3)) + 0.05 * hop(t, HIT + 0.04 * l, HIT + 0.25 + 0.04 * l)

        planks.forEach(({ g, home, letter }, i) => {
          const at = land(i), to = into[letter], k = part(t, at - FLY, at), gone = part(t, fallAt(i), fallAt(i) + 0.85); g.visible = k > 0 && gone < 1
          const e = 1 - (1 - k) ** 1.7, s = lerp(small * 0.6, 1, e)
          if (!gone) { g.position.lerpVectors(from, home, e); g.position.y += 0.5 * hop(k, 0, 1); g.position.z += 0.75 * hop(e, 0, 1) + 0.05 * boing(t, at, 30, 9) + 0.035 * boing(t, HIT + 0.05 * Math.abs(home.x + name.wide / 2), 34, 6); g.position.y += dance(letter); q0.setFromAxisAngle(out.set(dice(i, 1) - 0.5, dice(i, 2) - 0.5, 0.9).normalize(), (1 - e) * (i % 2 ? 9 : -9)); g.quaternion.copy(q0); g.scale.setScalar(s) } else {
            const f = gone * gone * (3 - 2 * gone); g.position.lerpVectors(home, to, f); g.position.x += 0.35 * (dice(i, 4) - 0.5) * hop(gone, 0, 1); g.position.y += 0.22 * hop(gone, 0, 0.6); g.position.z += 0.5 * hop(gone, 0, 1); g.quaternion.setFromAxisAngle(out.set(dice(i, 1) - 0.5, dice(i, 2) - 0.5, 0.9).normalize(), f * (i % 2 ? 8 : -8)); g.scale.setScalar(lerp(1, small * 0.5, f))
          }
        })

        const flow = Math.max(t, FREE) + 0.05 * Math.sin(t * 9) * (t < FREE ? 1 : 0)
        logs.forEach((g, i) => { const s = flow - (CUT + i * 0.6), gone = part(s, 0, 0.42); g.visible = gone < 1; ride(s, i % 2 ? -1 : 1, g); if (s < -0.9) g.position.y += 0.025 * Math.sin(t * 3 + i * 2); g.position.x -= 0.6 * gone; g.scale.set(Math.max(0.01, 1 - gone), 1, 1) })
        const run = hold(t, 2.7, 3.3, BUILT - 0.6, BUILT + 0.3); saw.visible = run > 0.01; saw.position.y = lerp(-2.4, 0, run); blade.rotation.z = -t * 17

        // The log driver works from a log of his own, until it has other plans.
        const poke = [0.6, 1.05, 1.55, ...logs.map((_, i) => CUT + i * 0.6 - 1.1)].reduce((v, s) => v + hop(t, s - 0.16, s + 0.2), 0), slip = part(t, SLIP, SLIP + 0.3), fall = part(t, SLIP + 0.26, DOWN), fly = part(t, DOWN, HIT), leave = ramp(t, FALL + 0.1, HOME)
        const perch = V(6.32, 1.6 + 0.02 * Math.sin(t * 2.6), -9.35), size = name.size, slash = sheet.localToWorld(V(-name.wide / 2 + SLASH.x, 0, D * 0.5 + 0.075))
        aim(q0, V(-0.12, 0, 1)); q1.copy(sheet.quaternion).multiply(q2.setFromAxisAngle(Z, SLASH.turn)); flat.setFromAxisAngle(tilt.set(0, 1, 0), facing() - 0.12)
        let s = 1.05
        if (!fly) { last.position.set(lerp(perch.x, 5.75, ramp(t, SLIP, SLIP + 0.3)) - 0.3 * fall, lerp(perch.y, 0.25, fall * fall), lerp(perch.z, -8.6, slip * slip) + 1.4 * fall); last.quaternion.copy(q0).multiply(q2.setFromAxisAngle(Z, -1.1 * hop(fall, 0, 1))) } else if (!leave) {
          const e = fly ** 1.35; last.position.set(5.45, 0.25, -7.2).lerp(slash, e); last.position.y += 3.5 * hop(e, 0, 1); last.quaternion.slerpQuaternions(q0, q1, smooth(fly)); last.rotateX(6.283 * smooth(fly)); s = lerp(1.05, size, e)
        } else { last.position.copy(slash).lerp(SEAT, leave); last.position.y += 3 * hop(leave, 0, 1) + 0.02 * Math.sin(t * 2.4) * leave; last.quaternion.slerpQuaternions(q1, flat, leave); s = lerp(size, 1.35, leave) }
        last.scale.setScalar(s); if (!leave) last.position.y += dance(0) * size
        // The camera looks a little ahead of him, or it would never keep up.
        const soon = part(t + 0.28, DOWN, HIT) ** 1.35; if (soon && !leave) { spot.set(5.45, 0.25, -7.2).lerp(slash, soon); spot.y += 3.5 * hop(soon, 0, 1) } else spot.copy(last.position); [rider[0], rider[1], rider[2]] = [spot.x, spot.y + 0.3 * (1 - soon) - 0.5 * fall * (1 - soon), spot.z]
        const top = smooth(part(t, HIT - 0.25, HIT)) * (1 - ramp(t, FALL + 0.1, FALL + 0.7)), on = SLASH.long / 2, sit = ramp(t, HOME - 0.3, HOME)
        man.g.position.set(lerp(lerp(0, 0.1, sit), on + 0.01, top), lerp(lerp(0.06, -0.035, sit), 0.02, top), 0.04 * sit); man.g.rotation.set(0, lerp(lerp(-Math.PI / 2 - 0.3, 0, ramp(t, DOWN, HIT)), 0, sit), -SLASH.turn * top + 0.35 * boing(t, HIT, 13, 2.6) + 0.35 * Math.sin(t * 16) * hold(t, SLIP - 0.25, SLIP, DOWN, HIT - 0.2))
        const wave = hold(t, HIT + 0.7, HIT + 1, FALL - 0.2, FALL) 
        man.armR.rotation.set(-0.9 * Math.min(1, poke) - 0.35 * (1 - sit), 0, 0.25); man.armL.rotation.set(-1.15 * sit, 0, -(2.5 + 0.4 * Math.sin(t * 11)) * Math.min(1, wave + hold(t, SLIP, SLIP + 0.1, HIT - 0.1, HIT + 0.3)))
        man.head.rotation.set(0.35 * (1 - ramp(t, BUILT - 0.6, BUILT)) * (1 - sit), 0, 0); man.legL.rotation.x = -1.35 * sit + 0.25 * Math.sin(t * 4) * sit; man.legR.rotation.x = -1.35 * sit - 0.25 * Math.sin(t * 4) * sit
        pole.visible = t < SLIP + 0.1

        // One log more was one too many.
        const tremble = [0.6, 1.05, 1.55].reduce((v, s) => v + boing(t, s, 38, 7), 0) + 0.5 * Math.sin(t * 40) * hold(t, FREE - 0.35, FREE - 0.05, FREE, FREE + 0.1)
        jam.forEach(({ g, rest, yaw, tip, go }, i) => {
          const k = part(t, go, go + 0.55), off = part(t, go + 0.55, go + 1.7); g.visible = off < 1
          g.position.set(rest.x + 0.03 * tremble * (i % 2 ? 1 : -1), lerp(rest.y, 0.2, k * k) + 0.45 * hop(k, 0, 0.7) + 0.03 * tremble, lerp(rest.z, -7.15 + 0.4 * dice(i, 8), smooth(k))); g.rotation.set(0, yaw + k * (dice(i, 9) - 0.5) * 2, tip + 0.05 * tremble + 5 * k * (i % 2 ? 1 : -1) * (1 - 0.35 * dice(i, 1)))
          if (off) { g.position.x -= 2.6 * off; g.position.z += 0.7 * off; g.position.y = 0.2 + 0.1 * boing(t, go + 0.55, 9, 2); g.rotation.set(0, lerp(yaw, 0.2, off), 0); g.scale.setScalar(Math.max(0.01, 1 - off ** 5)) } else g.scale.setScalar(1)
        })

        // Whoever has the hammer has the best view.
        const busy = T.MathUtils.clamp((t - FIRST) / STEP, 0, N - 1), now = planks[Math.floor(busy)], next = planks[Math.min(N - 1, Math.floor(busy) + 1)], front = V(0, 0, 0)
        crew.forEach(({ g, who, deck }, l) => {
          const { from: i0, to: i1 } = turnOf[l], start = land(i0), done = land(i1) + 0.12, come = part(t, start - FLY - 0.05, start - 0.02), climb = part(t, done, done + 0.38), fall = part(t, plots[l].down, up7(l)), e = 1 - (1 - come) ** 1.6
          g.visible = come > 0 && t < END; const j = T.MathUtils.clamp((t - FIRST) / STEP, i0, i1), p = planks[Math.floor(j)].home, q = planks[Math.min(i1, Math.floor(j) + 1)].home, f = smooth(j % 1)
          // On their own plank, just below the one that lands. Then one step up, onto the letter.
          front.set(lerp(p.x, q.x, f) - 0.05, lerp(p.y, q.y, f) - 0.3, 0.2); if (climb) { front.lerp(b.set(TOP[l], 0.505, 0), smooth(climb)); front.y += 0.2 * hop(climb, 0, 1) + dance(l) + 0.05 * Math.abs(Math.sin((t - HIT) * 11 + l)) * hold(t, HIT + 0.3, HIT + 0.5, FALL - 0.2, FALL) }
          sheet.localToWorld(spot.lerpVectors(from, front, e)); let k = lerp(1.1, size, e)
          if (!climb) spot.y += 0.05 * size * Math.sin(t * 6 + l) * (1 - 0.6 * e)
          const door = V(SITES[l].x - 0.52, 0.24, SITES[l].z + 0.42); if (fall) { spot.lerp(door, smooth(fall)); spot.y += 2.2 * hop(fall, 0, 1); k = lerp(size, 1.05, smooth(fall)) }
          g.position.copy(spot); g.scale.setScalar(k); g.quaternion.copy(q1.setFromAxisAngle(tilt.set(0, 1, 0), facing())); if (come < 1) g.rotateZ(0.25 * Math.sin(t * 7 + l)); if (fall && fall < 1) g.rotateZ((l % 2 ? 1 : -1) * 6.283 * smooth(fall))
          const hit = hold(t, start - 0.1, start, done - 0.05, done), swing = Math.sin((t - FIRST) * (Math.PI / STEP)), free = climb * (1 - ramp(t, plots[l].down, plots[l].down + 0.2)), glad = hold(t, HIT + 0.1, HIT + 0.3, FALL - 0.1, FALL), look = hold(t, BUILT + 0.15, BUILT + 0.4, HIT - 0.1, HIT + 0.1), hi = hold(t, up7(l) + 0.25, up7(l) + 0.5, END - 0.3, END)
          deck.visible = climb < 0.5; who.g.rotation.y = -0.45 * hit - (l ? 0.9 : 0) * look; who.armR.rotation.set(-1.9 * hit - 0.75 * hit * swing, 0, 0.35 * free + 2.1 * glad); who.armL.rotation.set(0, 0, -0.35 * free - 1.3 * (1 - come) - 2.1 * glad - (2.3 + 0.4 * Math.sin(t * 9 + l)) * hi * (l % 2 ? 1 : 0.9) - 0.2 * look); who.head.rotation.set(0.25 * hit, 0.35 * Math.sin(t * 5 + l) * free * (1 - look) * (1 - glad), 0); who.walk(0, 0); who.armR.rotation.x = -1.9 * hit - 0.75 * hit * swing; who.armL.rotation.x = 0
        })
        front.set(lerp(now.home.x, next.home.x, busy % 1), 0, 0); const slow = lerp(-name.wide / 2 + 0.55, name.wide / 2 - 0.45, busy / (N - 1)); front.set(lerp(slow, front.x, 0.35), 0.0, 0); sheet.localToWorld(front); [work[0], work[1], work[2]] = [front.x, front.y, front.z]

        // What is left becomes cabins. It always does.
        plots.forEach(({ rock, cabin, pole }, l) => {
          const base = ramp(t, HIT + 0.2, HIT + 1.2), done = up7(l), rise = Math.floor(part(t, done - 0.4, done) * 4) / 4, step = done - 0.4 + rise * 0.4; rock.visible = t > HIT + 0.2; rock.position.y = -0.8 * (1 - base)
          cabin.visible = rise > 0; cabin.scale.set(1 + 0.06 * boing(t, done, 22, 6), Math.max(0.01, rise * (0.9 + 0.1 * pop(part(t, step, step + 0.12))) * (1 - 0.1 * boing(t, done, 22, 6))), 1); pole.visible = t > done + 0.1; pole.scale.setScalar(Math.max(0.01, pop(part(t, done + 0.1, done + 0.45))))
        })
        // Peace at last, and a line in the water.
        const cast = pop(part(t, HOME + 0.35, HOME + 0.75)), tug = boing(t, BITE, 26, 4), pull = ramp(t, BITE + 0.4, BITE + 0.75); rod.visible = t > HOME + 0.35; rod.scale.setScalar(Math.max(0.01, cast)); rod.rotation.x = -0.1 * tug - 0.35 * pull; rod.rotation.z = 0.12 * tug - 0.3 * pull; line.scale.y = Math.max(0.05, 1 - 0.1 * pull); line.rotation.z = 0.3 * pull; line.rotation.x = 0.35 * pull + 0.12 * Math.sin(t * 6) * pull; caught.visible = pull > 0.02; caught.rotation.z = 0.3 * Math.sin(t * 5)
      },
    }
  },
})
function V2(x: number, y: number) { return new T.Vector2(x, y) }
