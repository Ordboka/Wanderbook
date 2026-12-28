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
const BPM = 150, STEP = 15 / BPM // one plank on every sixteenth
/** A reel of our own, for planks. */
const REEL = '67 71 74 71 76 74 71 74 67 71 74 71 69 66 62 66 67 71 74 71 76 74 71 74 79 78 76 74 71 69 67 69 72 76 79 76 81 79 76 79 71 74 79 74 76 74 71 69 67 71 74 79 78 74 69 66 67 69 71 74 76 74 71 74'.split(' ').map(Number)

export default defineFinale({
  text: 'In 1860 anyone was at last allowed to run a sawmill, and steam saws sprang up all along the end of the Glomma. Fredrikstad is still called Plankebyen, “the plank town”. The leftovers, we like to think, became cabins.',
  source: 'https://no.wikipedia.org/wiki/Fredrikstad',

  // A log jam comes loose, the saw at Sarpsfossen sings, and the planks play a reel as they nail themselves into a name. One stroke is missing: the log driver brings it himself.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const FREE = 2.3, CUT = 3.7, FLY = 1.15, FIRST = CUT + FLY, V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), name = spell('ØSTFOLD', { sky, facing, reach }, TIMBER), sheet = kit.live(root), SAW = V(3.5, 0.32, -6.62)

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
    const plank = (a: T.Vector2, b: T.Vector2, ca: T.Vector2, cb: T.Vector2, seed: number) => {
      const mid = a.clone().add(b).multiplyScalar(0.5), long = a.distanceTo(b), quad = [a.clone().add(ca), b.clone().add(cb), b.clone().sub(cb), a.clone().sub(ca)].map((v) => v.sub(mid)), pos: number[] = [], k: number[] = [], shade: number[] = [], ix: number[] = []
      const face = (v: [T.Vector2, number, number, number][], light: number, front: number) => { const n = pos.length / 3; for (const [p, z, s, u] of v) { pos.push(p.x, p.y, z); k.push(s, u, long, front); shade.push(light) } ix.push(n, n + 1, n + 2, n, n + 2, n + 3) }
      const s = [-long / 2, long / 2, long / 2, -long / 2], u = [1, 1, -1, -1]
      face(quad.map((p, i) => [p, D / 2, s[i], u[i]]), 1.04, 1); face(quad.map((p, i) => [p, -D / 2, s[i], u[i]]), 0.7, 0)
      quad.forEach((p, i) => { const j = (i + 1) % 4, q = quad[j], w = q.clone().sub(p).normalize(); face([[p, D / 2, s[i], u[i]], [q, D / 2, s[j], u[j]], [q, -D / 2, s[j], u[j] * 0.7], [p, -D / 2, s[i], u[i] * 0.7]], 0.66 + 0.26 * (w.x * 0.9 + w.y * -0.35) * -1, 0) })
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('k', new T.Float32BufferAttribute(k, 4)).setAttribute('shade', new T.Float32BufferAttribute(shade, 1)).setAttribute('seed', new T.Float32BufferAttribute(pos.filter((_, i) => i % 3 === 0).map(() => seed), 1)).setIndex(ix)
      return { g: show(sheet, new T.Mesh(g, wood)), home: V(mid.x, mid.y, 0) }
    }
    const planks = name.strokes.flatMap((s, m) => {
      const straight = s.at(0.5).distanceTo(s.at(0).add(s.at(1)).multiplyScalar(0.5)) < 0.01, closed = s.at(0).distanceTo(s.at(1)) < 0.01, n = straight ? 1 : Math.round(s.long / (closed ? 0.165 : 0.135)), at = Array.from({ length: n + 1 }, (_, i) => s.at(i / n))
      const way = (i: number) => at[(i + 1) % (n + 1)].clone().sub(at[i]).normalize(), cut = (i: number) => {
        const next = i < n ? way(i) : closed ? way(0) : way(n - 1), last = i > 0 ? way(i - 1) : closed ? way(n - 1) : next, side = V2(-(last.y + next.y), last.x + next.x).normalize()
        return side.multiplyScalar(H / Math.max(0.5, side.dot(V2(-next.y, next.x))))
      }
      return Array.from({ length: n }, (_, i) => plank(at[i], at[i + 1], cut(i), cut(i + 1), m * 7.3 + i * 1.7))
    })
    const N = planks.length, BUILT = FIRST + N * STEP, SLIP = BUILT + 0.55, DOWN = SLIP + 0.62, HIT = DOWN + 0.72, FALL = HIT + 2.75, HOME = FALL + 1.35, END = HOME + 2.35

    // ---------- logs, a saw and a log driver ----------
    const RIVER = new T.CatmullRomCurve3([V(8.6, 1.56, -24.6), V(7.8, 1.56, -21), V(6.6, 1.56, -17), V(6.4, 1.56, -13.5), V(5.65, 1.56, -10.6), V(5.75, 1.54, -8.6)]), UP = RIVER.getLength()
    const trunk = (p: T.Object3D, long: number, r = 0.085) => { const g = kit.live(p); kit.rod(g, '#8d5f3b', [-long / 2, 0, 0], [long / 2, 0, 0], r); for (const s of [-1, 1]) { kit.rod(g, '#ecca92', [s * (long / 2 - 0.01), 0, 0], [s * (long / 2 + 0.012), 0, 0], r * 0.88); kit.rod(g, '#c08d55', [s * (long / 2), 0, 0], [s * (long / 2 + 0.016), 0, 0], r * 0.4) } for (let i = 0; i < 7; i++) { const a = i * 2.4; kit.rod(g, i % 2 ? '#74492c' : '#a37248', [-long * 0.42 + i * long * 0.11, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93], [-long * 0.42 + i * long * 0.11 + long * 0.16, Math.sin(a) * r * 0.93, Math.cos(a) * r * 0.93], r * 0.14) } return g }
    const LOGS = Math.ceil((N * STEP) / 0.6), logs = Array.from({ length: LOGS }, (_, i) => trunk(root, 1.35 + 0.2 * dice(i, 2), 0.1))
    const saw = kit.live(root, SAW.x, 0, SAW.z), blade = kit.live(saw, 0, 1.12, 0)
    saw.rotation.y = 0.18
    { const teeth = 26, s = new T.Shape(); for (let i = 0; i < teeth; i++) { const a = (i / teeth) * Math.PI * 2, b = ((i + 0.72) / teeth) * Math.PI * 2; i ? s.lineTo(Math.cos(a) * 0.98, Math.sin(a) * 0.98) : s.moveTo(0.98, 0); s.lineTo(Math.cos(b) * 1.12, Math.sin(b) * 1.12) } s.closePath(); kit.mesh(blade, new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(0, 0, -0.02), '#e4ebee'); kit.ring(blade, '#b3bec4', 0.72, 0.03); for (let i = 0; i < 5; i++) { const a = i * 1.257; kit.box(blade, '#93a0a8', 0.09, 0.26, 0.07, Math.cos(a) * 0.45, Math.sin(a) * 0.45 - 0.13, 0) } const hub = kit.disk(blade, '#c8372d', 0.2, 0.12, 0, 0, -0.06); hub.rotation.x = Math.PI / 2; hub.position.z = -0.06 }
    for (const z of [-0.24, 0.24]) { for (const s of [-1, 1]) kit.rod(saw, '#8a5a3a', [s * 0.75, -0.1, z], [0, 1.16, z], 0.06); kit.rod(saw, '#8a5a3a', [-1, 0.16, z], [1, 0.16, z], 0.05) }
    const last = trunk(root, SLASH.long, 0.068), man = kit.person(last, 0, 0, 0, { coat: '#d23b2f', trousers: '#2f4468', hair: '#d9a441', hat: '#2f6b4a', size: 0.7 }), pole = kit.live(man.armR, 0.03, -0.14, 0.02)
    kit.rod(pole, '#d9b27a', [0, -0.42, 0], [0, 0.55, 0], 0.016); kit.cone(pole, '#5b646b', 0.022, 0.1, 0, -0.52, 0, 6); kit.box(man.g, '#f4f1e8', 0.05, 0.12, 0.02, 0, 0.22, 0.085)

    // ---------- the cabin ----------
    const SPOT = V(-6.6, 0, 20.6), rock = kit.live(root, SPOT.x, 0, SPOT.z), cabin = kit.live(rock, 0.15, 0.34, -0.25)
    { const ringOf = (k: number, z = 0): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = k * (0.88 + 0.24 * dice(i, 5)); return [Math.cos(a) * r * 1.35, Math.sin(a) * r + z] }); kit.area(rock, '#c19c8b', ringOf(1.62), { y: -0.05, h: 0.18 }); kit.area(rock, '#d9b7a4', ringOf(1.42), { h: 0.3 }); kit.area(rock, '#8fae66', ringOf(0.85, -0.4), { h: 0.34 }) }
    const walls = kit.live(cabin); kit.house(walls, '#e3b877', 0, 0, { w: 1.05, d: 0.95, h: 0.62, roof: '#c4573d', trim: '#fffdf6', turn: 0.42 - 0.7, pitch: 0.5 }); for (let i = 0; i < 4; i++) kit.box(walls, '#c08d55', 0.9 - i * 0.02, 0.03, 0.05, 0.02, -0.02 + i * 0.001, 0.62 + i * 0.06)
    const pine = kit.live(rock, -1.05, 0.28, -0.55); kit.rod(pine, '#8a5a3a', [0, 0, 0], [0.14, 0.75, 0], 0.045); for (const [x, y, z, r] of [[0.16, 0.86, 0, 0.32], [0.42, 0.74, 0.1, 0.22], [-0.08, 0.72, -0.08, 0.22]]) kit.ball(pine, '#3f7a4d', r, x, y, z, r * 0.55)
    const flag = kit.flag(kit.live(rock, 1.2, 0.28, -0.1), 0, 0, 0, { h: 1.7 }).parent!

    const m4 = new T.Matrix4(), out = V(0, 0, 0), q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), flat = new T.Quaternion(), Z = V(0, 0, 1), X = V(1, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), tilt = V(0, 0, 0)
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
    const fallAt = (i: number) => FALL + 0.1 + ((i * 17) % N) * (0.55 / N)

    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 380, to: 620, dur: 3, vol: 0.13 })],
        // Poke, poke, poke.
        ...[0.55, 1.1, 1.75].map((s, i): Cue => [s, () => { sound.note(52 + i * 3, { voice: 'wood', dur: 0.12, vol: 0.2 }); spray([5.9, 1.65, -8.9], 5, 0.5) }]),
        [FREE, () => { sound.glide(90, 40, { dur: 0.7, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 300, to: 1500, dur: 1.6, vol: 0.2 }) }],
        [2.9, () => sound.glide(140, 620, { dur: 0.8, type: 'triangle', vol: 0.09 })],
        ...logs.flatMap((_, i): Cue[] => [[CUT + i * 0.6 - 0.46, () => { sound.note(38 + (i % 3) * 2, { voice: 'wood', dur: 0.2, vol: 0.12 }); spray([5.4, 0.25, -7.2], 14) }], [CUT + i * 0.6, () => { sound.glide(620 + (i % 4) * 80, 930 + (i % 4) * 120, { dur: 0.42, vol: 0.035, type: 'triangle' }); sound.hiss({ from: 3800, to: 5200, dur: 0.3, vol: 0.035 }); dust(SAW.clone().setY(0.5), 20) }]]),
        ...planks.map((_, i): Cue => [FIRST + i * STEP, () => { sound.note(i === N - 1 ? 79 : REEL[i % REEL.length], { voice: 'wood', dur: 0.16, vol: 0.19 }); sound.hiss({ from: 3000, to: 1200, dur: 0.03, vol: 0.05 }); if (i % 3 === 0) dust(home(i), 4, 2) }]),
        ...Array.from({ length: Math.ceil(N / 4) }, (_, i): Cue => [FIRST + i * 4 * STEP, () => { const k = [43, 50, 43, 50, 43, 50, 50, 43, 48, 55, 43, 50, 43, 50, 43, 50][i % 16]; sound.note(k, { voice: 'wood', dur: 0.3, vol: 0.2 }); if (i % 2) chord([k + 12, k + 16, k + 19], 'brass', 0.09, 0.022) }]),
        // Something is missing. Somebody is slipping.
        [BUILT + 0.12, () => sound.tune('74:.5 73:1', { voice: 'wood', bpm: 190, vol: 0.12 })], [SLIP, () => sound.glide(420, 1250, { dur: 0.6, vol: 0.07, type: 'triangle' })], [DOWN, () => { sound.hiss({ from: 1500, to: 300, dur: 0.5, vol: 0.2 }); spray([5.4, 0.25, -7.2], 46, 1.4); sound.glide(260, 1500, { dur: 0.68, vol: 0.07, type: 'triangle' }) }],
        [HIT, () => { for (const k of [31, 43, 38]) sound.note(k, { voice: 'wood', dur: 0.6, vol: 0.32 }); sound.hiss({ from: 900, to: 120, dur: 0.5, vol: 0.25 }); dust(sheet.localToWorld(V(-name.wide / 2 + SLASH.x, 0, 0.1)), 60, 5); perform() }],
        [HIT + 0.35, () => { chord([43, 55, 59, 62, 67], 'organ', 2, 0.055); sound.tune('67:.5 71:.5 74:.5 79:1 76:.5 79:2', { voice: 'brass', bpm: 250, vol: 0.085 }) }],
        [FALL, () => { sound.glide(700, 140, { dur: 1.1, vol: 0.05, type: 'triangle' }) }], ...Array.from({ length: 9 }, (_, i): Cue => [FALL + 0.75 + i * STEP, () => sound.note([79, 76, 74, 71, 74, 71, 69, 67, 62][i], { voice: 'wood', dur: 0.12, vol: 0.17 })]),
        [HOME, () => { sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.22 }); dust(rock.localToWorld(V(0.2, 0.4, 0.4)), 26); spray(rock.localToWorld(V(0.2, 0.1, 1.5)), 22) }], [HOME + 0.45, () => sound.tune('67:1 71:.5 74:.5 76:1 74:3', { voice: 'glass', bpm: 170, vol: 0.09 })], [HOME + 0.45, () => chord([43, 55, 59, 62], 'organ', 2, 0.035)],
      ],
      shots: [{ at: 0, turn: 16, pitch: 19, near: 0.105, target: [5.9, 1.45, -9.2] }, { at: 2.2, turn: 8, pitch: 19, near: 0.12, target: [5.8, 1.35, -9] }, { at: 3.9, turn: 0, pitch: 16, near: 0.24, target: [4.4, 1.6, -7.2] }, { at: 5.6, turn: 0, pitch: 8, near: 1.04 }, { at: SLIP - 0.5, turn: 2, pitch: 8, near: 1 }, { at: FALL, turn: 5, pitch: 8, near: 1 }, { at: HOME + 0.1, turn: 6, pitch: 13, near: 0.17, target: [SPOT.x, 0.8, SPOT.z] }, { at: END, turn: 14, pitch: 14, near: 0.145, target: [SPOT.x, 0.75, SPOT.z] }],
      light: (t) => ({ night: 0.12 * ramp(t, FALL, HOME), sky: t < FALL ? ['#3f8fd2', '#cfe9f2'] : ['#5b7fc4', '#ffc38c'], sun: '#ffd9a0', much: t < FALL ? 0.6 * hold(t, 0, 1, FALL - 0.7, FALL) : 0.85 * hold(t, FALL, FALL + 1, END - 0.6, END) }),
      play(t) {
        name.lay(0.4, 0.37); sheet.position.copy(name.middle).addScaledVector(name.right, name.size * 0.012 * boing(t, HIT, 38, 5)); m4.makeBasis(name.right, name.rise, b.crossVectors(name.right, name.rise)); sheet.quaternion.setFromRotationMatrix(m4); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        const from = sheet.worldToLocal(a.copy(SAW).setY(0.6)).clone(), to = sheet.worldToLocal(rock.localToWorld(b.set(0.15, 0.7, -0.2))).clone(), small = 1.1 / name.size

        planks.forEach(({ g, home }, i) => {
          const land = FIRST + i * STEP, k = part(t, land - FLY, land), gone = part(t, fallAt(i), fallAt(i) + 0.85); g.visible = k > 0 && gone < 1
          const e = 1 - (1 - k) ** 1.7, s = lerp(small * 0.6, 1, e)
          if (!gone) { g.position.lerpVectors(from, home, e); g.position.y += 0.5 * hop(k, 0, 1); g.position.z += 0.75 * hop(e, 0, 1) + 0.05 * boing(t, land, 30, 9) + 0.035 * boing(t, HIT + 0.05 * Math.abs(home.x + name.wide / 2), 34, 6); q0.setFromAxisAngle(out.set(dice(i, 1) - 0.5, dice(i, 2) - 0.5, 0.9).normalize(), (1 - e) * (i % 2 ? 9 : -9)); g.quaternion.copy(q0); g.scale.setScalar(s) } else {
            const f = gone * gone * (3 - 2 * gone); g.position.lerpVectors(home, to, f); g.position.x += 0.35 * (dice(i, 4) - 0.5) * hop(gone, 0, 1); g.position.y += 0.22 * hop(gone, 0, 0.6); g.position.z += 0.5 * hop(gone, 0, 1); g.quaternion.setFromAxisAngle(out.set(dice(i, 1) - 0.5, dice(i, 2) - 0.5, 0.9).normalize(), f * (i % 2 ? 8 : -8)); g.scale.setScalar(lerp(1, small * 0.5, f))
          }
        })

        const flow = Math.max(t, FREE) + 0.05 * Math.sin(t * 9) * (t < FREE ? 1 : 0)
        logs.forEach((g, i) => { const s = flow - (CUT + i * 0.6), gone = part(s, 0, 0.42); g.visible = gone < 1; ride(s, i % 2 ? -1 : 1, g); if (s < -0.9) g.position.y += 0.025 * Math.sin(t * 3 + i * 2); g.position.x -= 0.6 * gone; g.scale.set(Math.max(0.01, 1 - gone), 1, 1) })
        const run = hold(t, 2.7, 3.3, BUILT - 0.6, BUILT + 0.3); saw.visible = run > 0.01; saw.position.y = lerp(-2.4, 0, run); blade.rotation.z = -t * 17

        // The log driver works from a log of his own, until it has other plans.
        const poke = [0.55, 1.1, 1.75, ...logs.map((_, i) => CUT + i * 0.6 - 1.1)].reduce((v, s) => v + hop(t, s - 0.16, s + 0.2), 0), slip = part(t, SLIP, SLIP + 0.3), fall = part(t, SLIP + 0.26, DOWN), fly = part(t, DOWN, HIT), leave = ramp(t, FALL + 0.1, HOME)
        const perch = V(6.32, 1.6 + 0.02 * Math.sin(t * 2.6), -9.35), size = name.size, slash = sheet.localToWorld(V(-name.wide / 2 + SLASH.x, 0, D * 0.5 + 0.075))
        aim(q0, V(-0.12, 0, 1)); q1.copy(sheet.quaternion).multiply(q2.setFromAxisAngle(Z, SLASH.turn)); flat.setFromAxisAngle(tilt.set(0, 1, 0), facing() - 0.12)
        let s = 1.05
        if (!fly) { last.position.set(lerp(perch.x, 5.75, ramp(t, SLIP, SLIP + 0.3)) - 0.3 * fall, lerp(perch.y, 0.25, fall * fall), lerp(perch.z, -8.6, slip * slip) + 1.4 * fall); last.quaternion.copy(q0).multiply(q2.setFromAxisAngle(Z, -1.1 * hop(fall, 0, 1))) } else if (!leave) {
          const e = fly ** 1.35; last.position.set(5.45, 0.25, -7.2).lerp(slash, e); last.position.y += 3.5 * hop(e, 0, 1); last.quaternion.slerpQuaternions(q0, q1, smooth(fly)); last.rotateX(6.283 * smooth(fly)); s = lerp(1.05, size, e)
        } else { last.position.copy(slash).lerp(rock.localToWorld(V(0.1, 0.14, 1.52)), leave); last.position.y += 2 * hop(leave, 0, 1); last.quaternion.slerpQuaternions(q1, flat, leave); s = lerp(size, 1.5, leave) }
        last.scale.setScalar(s)
        const top = smooth(part(t, HIT - 0.25, HIT)) * (1 - ramp(t, FALL + 0.1, FALL + 0.7)), on = SLASH.long / 2, sit = ramp(t, HOME - 0.3, HOME)
        man.g.position.set(lerp(lerp(0, 0.1, sit), on + 0.01, top), lerp(lerp(0.06, -0.035, sit), 0.02, top), 0.04 * sit); man.g.rotation.set(0, lerp(lerp(-Math.PI / 2 - 0.3, 0, ramp(t, DOWN, HIT)), 0, sit), -SLASH.turn * top + 0.35 * boing(t, HIT, 13, 2.6) + 0.35 * Math.sin(t * 16) * hold(t, SLIP - 0.25, SLIP, DOWN, HIT - 0.2))
        const wave = hold(t, HIT + 0.7, HIT + 1, FALL - 0.2, FALL) + hold(t, HOME + 0.7, HOME + 1, END - 0.4, END)
        man.armR.rotation.set(-0.9 * Math.min(1, poke) - 0.35 * (1 - sit), 0, 0.25); man.armL.rotation.set(-0.3 * sit, 0, -(2.5 + 0.4 * Math.sin(t * 11)) * Math.min(1, wave + hold(t, SLIP, SLIP + 0.1, HIT - 0.1, HIT + 0.3)))
        man.head.rotation.set(0.35 * (1 - ramp(t, BUILT - 0.6, BUILT)) * (1 - sit), 0, 0); man.legL.rotation.x = -1.35 * sit + 0.25 * Math.sin(t * 4) * sit; man.legR.rotation.x = -1.35 * sit - 0.25 * Math.sin(t * 4) * sit
        pole.visible = t < SLIP + 0.1

        // What is left becomes a cabin. It always does.
        const base = ramp(t, HIT, HIT + 0.8); rock.visible = t > HIT; rock.position.y = -1 + base
        const rise = Math.floor(part(t, FALL + 0.75, HOME - 0.05) * 5) / 5, last2 = pop(part(t, FALL + 0.75 + rise * 0.55, FALL + 0.95 + rise * 0.55)); walls.visible = rise > 0; walls.scale.set(1, Math.max(0.01, rise * (0.92 + 0.08 * last2)), 1)
        flag.visible = t > HOME; flag.scale.setScalar(Math.max(0.01, pop(part(t, HOME, HOME + 0.35)))); X.set(1, 0, 0)
      },
    }
  },
})
function V2(x: number, y: number) { return new T.Vector2(x, y) }
