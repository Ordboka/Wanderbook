import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { eyeOf, seen } from '@/engine/landscape'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, crowd, mould } from '@/engine/stagecraft'
import { clear, drums, flag, isTall, land, score, views } from '../stage'

export const title = 'Everybody to the cabin'

/** Where they come from, how many of a hundred, and which way. */
const TOWNS: { at: [number, number]; share: number; via: [number, number][] }[] = [
  { at: [59.91, 10.75], share: 34, via: [[60.15, 10.2], [60.35, 9.5]] }, { at: [60.39, 5.32], share: 14, via: [[60.5, 6.2], [60.4, 7.1]] }, { at: [58.97, 5.73], share: 11, via: [[59.3, 6.4], [59.7, 6.9]] }, { at: [58.15, 8], share: 8, via: [[58.8, 7.8], [59.5, 8]] },
  { at: [63.43, 10.4], share: 11, via: [[62.9, 10], [62.2, 9.5]] }, { at: [62.47, 6.15], share: 6, via: [[62.3, 7.4], [61.9, 8]] }, { at: [59.2, 10.95], share: 8, via: [[59.6, 10.6], [60, 9.6]] }, { at: [59.2, 9.6], share: 8, via: [[59.6, 9], [60, 8.7]] },
]
const NX = 44, NY = 32, N = NX * NY, S = 0.2225, STEPS = 40, TAIL = '#ff1226', FRONT = '#fffaf0', BLUE = '#1c4dff'

export default defineFinale({
  text: 'In Europe, new coffee machines have had to switch themselves off since 2015: after five minutes if the jug keeps the coffee warm, and after 40 on a hot plate. So when half of Norway sits in the queue to the mountains and somebody asks that question: relax.',
  source: 'https://www.umweltbundesamt.de/en/press/pressinformation/coffee-machines-it-devices-to-use-electricity-more',

  // Friday, four o'clock. All towns empty at once, and in the mountains everybody stands in the same queue: tail lights red, headlights white. Then one person asks if the coffee machine is off. Everybody turns round. It was off.
  show(stage) {
    const { kit, root, sound } = stage, tall = isTall(), { floor, locate } = land(), GO = 1.5, JAM = 10.4, LIT = 10.9, ASK = 12.5, BACK = 15.1, HOME = 16.6, CLICK = 18.4, AGAIN = 20, END = 23.8, clock = { t: 0 }
    const MID: [number, number, number] = [-13.1, 0.4, 10.5], on = seen(floor, eyeOf(MID, 58, tall ? 0.374 : 0.37, 0, 48)); clear(stage, (x, z) => (x > -18.8 && x < -7.7 && z > 6 && z < 17.2 && floor(x, z) > -0.02) || Math.hypot(x + 12, z - 16) < 1.6 || Math.hypot(x - KITCHEN.x, z - KITCHEN.z) < 1.6, () => clock.t > JAM - 2.4 && clock.t < END - 0.05); away(root, stage.target('slowtv'), () => clock.t > JAM - 2.4 && clock.t < END - 0.05)
    const KITCHEN = locate(59.9, 10.9).add(V(1.8, 0, 1.6)); KITCHEN.y = floor(KITCHEN.x, KITCHEN.z)

    // ---------- 1,408 cars ----------
    const sum = TOWNS.reduce((s, c) => s + c.share, 0), cars = Array.from({ length: N }, (_, i) => {
      const x = i % NX, y = Math.floor(i / NX), spot = on(MID[0] + (x + 0.5 - NX / 2) * S, MID[2] - (y + 0.5 - NY / 2) * S), c = flag((x + 0.5) / 2, (y + 0.5) / 2)
      let r = dice(i, 1) * sum, town = 0; while (r > TOWNS[town].share) r -= TOWNS[town++].share
      const { at, via } = TOWNS[town], a = locate(...at), w = (dice(i, 2) - 0.5) * 0.24, line = new T.CatmullRomCurve3([a, ...via.map(([la, lo]) => locate(la, lo)), spot].map((v, j) => V(v.x + (j && j < 3 ? w : 0), 0, v.z + (j && j < 3 ? w : 0))), false, 'centripetal'), dots = line.getSpacedPoints(STEPS)
      dots.forEach((d) => (d.y = Math.max(0.03, floor(d.x, d.z)) + 0.03)); dots[STEPS].copy(spot).setY(spot.y + 0.03); return { x, y, c, dots, go: GO + 4.4 * dice(i, 3), there: JAM - 1.6 * dice(i, 4), hue: Math.floor(dice(i, 5) * 6) }
    })
    const shell = mould((g) => { kit.box(g, '#ffffff', 0.17, 0.05, 0.09, 0, 0.012, 0); kit.box(g, '#ffffff', 0.1, 0.04, 0.08, -0.01, 0.062, 0); kit.box(g, '#8a6a4c', 0.13, 0.012, 0.05, -0.01, 0.105, 0) }), bodies = crowd(root, shell, N), eyes = crowd(root, new T.BoxGeometry(0.022, 0.03, 0.085), N, new T.MeshBasicMaterial({ color: FRONT })), rears = crowd(root, new T.BoxGeometry(0.02, 0.03, 0.09), N, new T.MeshBasicMaterial({ color: TAIL })), glow = crowd(root, new T.PlaneGeometry(S * 0.92, S * 0.92).rotateX(-Math.PI / 2 + 0.55), N, new T.MeshBasicMaterial()); cars.forEach((c, i) => bodies.tint(i, ['#b9bec4', '#f1f0ea', '#3a4660', '#8a2f2f', '#2f5f58', '#22242e'][c.hue]))
    const soft = crowd(root, new T.PlaneGeometry(0.5, 0.34).rotateX(-Math.PI / 2).translate(0.32, 0.02, 0), N, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float k=(1.-v.x)*smoothstep(0.,.12,v.x)*(1.-abs(v.y*2.-1.));gl_FragColor=vec4(vec3(1.,.9,.62)*k*.55,1.);}' }))

    // ---------- the family that asks ----------
    const LEAD = V(-13.2, 0, 15.5); LEAD.y = Math.max(floor(LEAD.x, LEAD.z), floor(LEAD.x + 0.5, LEAD.z), floor(LEAD.x - 0.5, LEAD.z)) + 0.02; const car = kit.live(root, LEAD.x, LEAD.y, LEAD.z), wreck = kit.live(car); kit.box(wreck, '#c23a2c', 1.5, 0.32, 0.72, 0, 0.14, 0); kit.box(wreck, '#c23a2c', 0.95, 0.06, 0.66, -0.12, 0.76, 0); for (const [x, z] of [[-0.58, 0.32], [-0.58, -0.32], [0.33, 0.32], [0.33, -0.32]]) kit.box(wreck, '#c23a2c', 0.05, 0.32, 0.05, x, 0.45, z)
    const wheels = [[-0.45, 0.36], [-0.45, -0.36], [0.47, 0.36], [0.47, -0.36]].map(([x, z]) => { const w = kit.live(wreck, x, 0.15, z); const d = kit.disk(w, '#22202b', 0.16, 0.1, 0, 0, 0, 0.16, 14); d.rotation.x = Math.PI / 2; kit.box(w, '#c9ced2', 0.16, 0.05, 0.12, 0, -0.025, 0); return w }); for (const s of [-1, 1]) { kit.box(wreck, kit.lit(FRONT), 0.03, 0.1, 0.14, 0.76, 0.27, s * 0.24); kit.box(wreck, kit.lit(TAIL), 0.03, 0.1, 0.14, -0.76, 0.27, s * 0.24) }
    // Skis, a sofa cushion, a sledge and whatever else had to come along.
    kit.box(wreck, '#7a5236', 0.8, 0.13, 0.5, -0.12, 0.82, 0); kit.box(wreck, '#f2c531', 0.5, 0.15, 0.34, -0.2, 0.95, 0.04); kit.ball(wreck, '#3f8f6b', 0.2, 0.12, 1.02, -0.08, 0.13); for (const s of [-1, 1]) { kit.box(wreck, s > 0 ? '#3f7fb0' : '#f4f1ea', 1.5, 0.02, 0.06, -0.1, 1.13, s * 0.1) } kit.ball(wreck, '#c9a26a', 0.12, 0.42, 0.93, 0.05, 0.12)
    const driver = kit.person(wreck, 0.12, 0.2, 0.17, { coat: '#23365c', hair: '#6d4630', turn: Math.PI / 2, size: 0.86 }), mate = kit.person(wreck, 0.12, 0.2, -0.17, { coat: '#e0a030', hair: '#e2b45a', turn: Math.PI / 2, size: 0.86 }), child = kit.person(wreck, -0.33, 0.24, 0.02, { coat: '#58a06a', hair: '#c23a2c', turn: Math.PI / 2, size: 0.72 })
    const bubble = kit.live(car, 0.25, 1.95, 0.1); kit.ball(bubble, kit.lit('#f4f6fa'), 0.52, 0, 0, 0, 0.4, 0.06); kit.ball(bubble, kit.lit('#f4f6fa'), 0.09, -0.2, -0.5, 0, 0.09, 0.05); kit.ball(bubble, kit.lit('#f4f6fa'), 0.05, -0.27, -0.68, 0, 0.05, 0.04)

    // ---------- the coffee machine ----------
    const brew = (parent: T.Object3D) => { const g = kit.live(parent), light = kit.live(g), steam = kit.live(g); kit.box(g, '#d8452f', 0.7, 0.09, 0.5, 0, 0, 0); kit.box(g, '#d8452f', 0.24, 0.95, 0.5, -0.23, 0.09, 0); kit.box(g, '#d8452f', 0.7, 0.24, 0.5, 0, 0.95, 0); kit.box(g, '#c9ced2', 0.72, 0.03, 0.52, 0, 1.18, 0); kit.lathe(g, '#7a4a2a', [[0, 0], [0.17, 0], [0.2, 0.18], [0.19, 0.3], [0, 0.3]], 0.12, 0.1, 0, 16); kit.lathe(g, '#dfe9ee', [[0.19, 0.3], [0.14, 0.46], [0.16, 0.5]], 0.12, 0.1, 0, 16); kit.tube(g, '#22242e', [[0.3, 0.5, 0], [0.45, 0.45, 0], [0.42, 0.22, 0], [0.31, 0.2, 0]], 0.025); kit.cone(g, '#22242e', 0.14, 0.17, 0.12, 0.78, 0, 12); kit.box(light, kit.lit('#ff3b2a'), 0.1, 0.1, 0.02, -0.22, 0.99, 0.255); for (let i = 0; i < 3; i++) kit.ball(steam, '#ffffff', 0.05, 0.05 + i * 0.07, 0, 0); return { g, light, steam } }
    const small = brew(bubble); small.g.scale.setScalar(0.46); small.g.position.set(0.02, -0.25, 0.07); const big = brew(root); big.g.position.copy(KITCHEN); big.g.scale.setScalar(2.1); const table = kit.live(root, KITCHEN.x, KITCHEN.y, KITCHEN.z); kit.disk(table, '#a8703f', 1.3, 0.12, 0, 0.0, 0, 1.3, 24); kit.disk(big.g, '#fbf8f0', 0.1, 0.13, 0.5, 0.06, 0.3, 0.12, 12); kit.halo(table, '#ffd9a0', 4.5, 0.3, 1.6, -0.9, { strength: 0.35 }); const red = kit.live(big.g, -0.22, 1.04, 0.3); kit.halo(red, '#ff3b2a', 0.9, 0, 0, 0, { always: true, strength: 0.9 })
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), tilt = new T.Color(), wide: [number, number, number] = [-12.6, 0.6, 9]
    const spread = (i: number) => dice(i, 7) * 0.12, paint = (on1: boolean, turned: boolean) => cars.forEach((c, i) => glow.tint(i, !on1 ? '#000000' : c.c === 2 ? BLUE : (c.c === 0) !== turned ? tilt.set(TAIL).multiplyScalar(0.72 + 0.28 * dice(i, 8)) : tilt.set(FRONT).multiplyScalar(0.8 + 0.2 * dice(i, 8)))); let painted = -1
    const honk = (at: number, n: number, vol = 0.05): Cue => [at, () => { sound.note(n, { voice: 'brass', dur: 0.16, vol }); sound.note(n + 4, { voice: 'brass', dur: 0.16, vol }) }]
    return {
      seconds: END,
      cues: [
        ...[0.2, 0.55, 0.9, 1.2].map((s, i): Cue => [s, () => sound.glide(60 + i * 6, 110 + i * 9, { dur: 0.35, type: 'sawtooth', vol: 0.05 })]), [0.1, () => { for (let i = 0; i < 4; i++) sound.note(76, { voice: 'bell', dur: 1, vol: 0.1, delay: i * 0.32 }) }],
        ...score(stage, GO, 148, 4, [{ voice: 'wood', vol: 0.2, bars: ['40 47 40 47', '40 47 40 47', '45 52 45 52', '40 47 40 47', '47 54 45 52'] }, { voice: 'brass', vol: 0.06, bars: ['71:.5 71:.5 74:.5 71:.5 76:1 74:1', '71:.5 71:.5 74:.5 71:.5 69:1 67:1', '76:.5 76:.5 79:.5 76:.5 81:1 79:1', '71:.5 71:.5 74:.5 71:.5 76:1 71:1', '78:.5 76:.5 74:.5 73:.5 76:.5 74:.5 71:1'] }, { voice: 'organ', vol: 0.03, bars: ['59:4|64:4|68:4', '59:4|64:4|68:4', '61:4|64:4|69:4', '59:4|64:4|68:4', '59:2|63:2|66:2 57:2|61:2|64:2'] }]), ...drums(stage, GO, 0.203, 'x-o-x-oox-o-xxo-'.repeat(2) + 'x-o-x-o', 0.09),
        ...[0, 0.12, 0.3, 0.36].map((d, i) => honk(JAM - 0.35 + d, [62, 66, 59, 69][i])), [LIT, () => { sound.note(28, { voice: 'wood', dur: 0.7, vol: 0.4 }); sound.hiss({ from: 2200, to: 400, dur: 0.25, vol: 0.2 }); [40, 52, 59, 64, 68, 71, 76, 80].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.2, vol: 0.055 })) }],
        [ASK + 0.6, () => sound.tune('64:.25 66:.25 68:.25 66:.25 71:.75', { bpm: 130, voice: 'wood', vol: 0.18 })], [ASK + 1.75, () => { sound.note(47, { voice: 'brass', dur: 0.5, vol: 0.08 }); sound.note(53, { voice: 'brass', dur: 0.5, vol: 0.08 }) }], [BACK, () => { sound.glide(900, 2100, { dur: 0.35, type: 'sawtooth', vol: 0.08 }); sound.hiss({ from: 2600, to: 900, dur: 0.4, vol: 0.28 }); sound.note(30, { voice: 'wood', dur: 0.5, vol: 0.4 }) }], ...[0.3, 0.42, 0.6, 0.75, 0.82, 1].map((d, i) => honk(BACK + d, [62, 58, 66, 61, 69, 64][i], 0.055)),
        [HOME + 0.2, () => sound.hiss({ from: 500, to: 700, dur: 1.4, vol: 0.05 })], ...[0.4, 0.75, 1.1, 1.45].map((d): Cue => [HOME + d, () => sound.note(88, { voice: 'wood', dur: 0.04, vol: 0.08 })]), [CLICK, () => { sound.note(74, { voice: 'wood', dur: 0.06, vol: 0.32 }); sound.hiss({ from: 5000, to: 3000, dur: 0.03, vol: 0.2 }) }], [CLICK + 0.6, () => sound.tune('71:.5 68:.5 64:1', { bpm: 170, voice: 'brass', vol: 0.05 })],
        [AGAIN, () => { sound.note(28, { voice: 'wood', dur: 0.7, vol: 0.42 }); sound.hiss({ from: 2600, to: 500, dur: 0.3, vol: 0.22 }); [40, 52, 59, 64, 68, 71, 76, 80, 83].forEach((n) => sound.note(n, { voice: 'brass', dur: 1, vol: 0.058 })) }], ...score(stage, AGAIN + 0.65, 148, 4, [{ voice: 'brass', vol: 0.07, bars: ['76:.5 76:.5 79:.5 76:.5 83:1 80:1', '88:2'] }, { voice: 'wood', vol: 0.2, bars: ['40 47 47 47', '40:2'] }]), chord(sound, AGAIN + 2.27, [40, 52, 59, 64, 68, 76], { dur: 1.2 }),
      ] as Cue[],
      shots: views(tall, [
        { at: 0, yaw: 12, pitch: 30, near: 0.24, high: 0.25, target: [-10.9, 0.4, 13] }, { at: GO + 1.4, yaw: 14, pitch: 30, near: 0.24, high: 0.265, target: [-11.4, 0.4, 12.6] }, { at: GO + 4.2, yaw: 24, pitch: 36, near: 0.4, high: 0.39, target: [-13, 0.4, 9.5] }, { at: JAM - 1.4, yaw: 12, pitch: 46, near: 0.44, high: 0.421, target: wide }, { at: LIT - 0.05, pitch: 57, near: 0.38, high: 0.382, target: MID }, { at: ASK - 0.1, pitch: 58, near: 0.37, high: 0.374, target: MID },
        { at: ASK + 0.65, yaw: 14, pitch: 13, near: 0.095, high: 0.101, target: [LEAD.x + 0.15, LEAD.y + 1.05, LEAD.z] }, { at: BACK - 0.35, yaw: 12, pitch: 13, near: 0.09, high: 0.098, target: [LEAD.x + 0.15, LEAD.y + 1.05, LEAD.z] }, { at: BACK + 0.5, pitch: 57, near: 0.38, high: 0.382, target: MID }, { at: HOME - 0.1, pitch: 56, near: 0.38, high: 0.382, target: MID },
        { at: HOME + 0.7, yaw: 8, pitch: 14, near: 0.11, high: 0.117, target: [KITCHEN.x + 0.1, KITCHEN.y + 1.35, KITCHEN.z] }, { at: AGAIN - 0.65, yaw: 6, pitch: 14, near: 0.1, high: 0.109, target: [KITCHEN.x + 0.1, KITCHEN.y + 1.35, KITCHEN.z] }, { at: AGAIN + 0.35, pitch: 57, near: 0.38, high: 0.382, target: MID }, { at: END, yaw: 8, pitch: 52, near: 0.46, high: 0.437, target: [-12.6, 0.4, 10] },
      ]),
      light: (t) => ({ night: lerp(0.35, 0.96, ramp(t, 0, JAM - 2)), sky: ['#3f4a8a', '#f0a070'], sun: '#ffb07a', much: 0.9 * (1 - ramp(t, 3, JAM - 1)) }),
      play(t) {
        clock.t = t; const off = t > END - 0.05, turned = t >= BACK && t < AGAIN, state = t < LIT ? 0 : turned ? 2 : 1; if (state !== painted) { painted = state; paint(state > 0, state === 2) }
        const spin = ramp(t, BACK - 0.05, BACK + 0.25) - ramp(t, AGAIN - 0.05, AGAIN + 0.2)
        cars.forEach((c, i) => {
          const k = smooth(part(t, c.go, c.there)) * 0.35 + part(t, c.go, c.there) * 0.65, f = k * STEPS, j = Math.min(STEPS - 1, Math.floor(f)), a = c.dots[j], b = c.dots[j + 1]; p.lerpVectors(a, b, f - j); const way = Math.atan2(-(b.z - a.z), b.x - a.x), still = ramp(k, 0.96, 1), to = Math.PI / 2 + Math.PI * spin, d = Math.atan2(Math.sin(Math.PI / 2 - way), Math.cos(Math.PI / 2 - way)), size = off || t < c.go - 0.1 || k <= 0 ? 0 : 1.1
          q.setFromEuler(e.set(0, k >= 1 ? to : way + d * still, 0)); p.y += 0.04 * hop(t, BACK, BACK + 0.25); bodies.put(i, p, q, size); const dark = t < LIT || t > END - 0.05 ? size : 0
          const X = Math.cos(e.y), Z = -Math.sin(e.y), h = 0.045 * 1.1; if (dark) { const y = p.y; p.set(p.x + X * 0.095, y + h, p.z + Z * 0.095); eyes.put(i, p, q, size); soft.put(i, p, q, k < 1 ? size : size * 0.5); p.set(p.x - X * 0.19, y + h, p.z - Z * 0.19); rears.put(i, p, q, size) } else { eyes.put(i, p, q, 0); soft.put(i, p, q, 0); rears.put(i, p, q, 0) }
          const lit = t < LIT || off ? 0 : pop(part(t, LIT + spread(i), LIT + 0.12 + spread(i))) * (1 - 0.55 * hold(t, BACK - 0.05, BACK, BACK + 0.02, BACK + 0.2)); p.copy(c.dots[STEPS]); p.y += 0.17; glow.put(i, p, q.identity(), lit * (0.97 + 0.05 * Math.sin(t * 6 + i * 1.7)))
        }); for (const m of [bodies, eyes, rears, soft, glow]) m.send(); glow.mesh.visible = t >= LIT
        // ---------- a question ----------
        const near = t > JAM - 0.6 && !off, say = pop(part(t, ASK + 0.75, ASK + 1)) * (1 - ramp(t, BACK, BACK + 0.15)), shock = hold(t, ASK + 1.7, ASK + 1.82, BACK + 0.3, BACK + 0.6); car.visible = near; car.position.x = LEAD.x - 2.4 * (1 - ramp(t, JAM - 0.6, JAM)); wreck.rotation.y = Math.PI * spin; wreck.position.y = 0.012 * Math.sin(t * 34) + 0.2 * hop(t, ASK + 1.72, ASK + 2); wheels.forEach((w) => (w.rotation.z = -t * 9 * (1 - ramp(t, JAM - 0.2, JAM)))); bubble.visible = say > 0.02; bubble.scale.setScalar(Math.max(0.01, say)); bubble.rotation.y = 0.15; small.light.visible = Math.sin(t * 13) > -0.3; small.steam.visible = false
        for (const w of [driver, mate, child]) w.legL.rotation.x = w.legR.rotation.x = -1.45; mate.head.rotation.y = 1.0 * hold(t, ASK + 0.4, ASK + 0.6, BACK + 0.2, BACK + 0.5) * -1; driver.head.rotation.set(-0.3 * shock, 0.9 * hold(t, ASK + 0.9, ASK + 1.1, ASK + 1.7, ASK + 1.4), 0); driver.armL.rotation.x = driver.armR.rotation.x = lerp(-1.4, -2.9, shock); child.armL.rotation.x = child.armR.rotation.x = -2.6 * shock; child.head.rotation.x = 0.3 * (1 - shock)
        // ---------- at home ----------
        const here = t > HOME - 0.4 && t < AGAIN + 0.25, live = t < CLICK; big.g.visible = table.visible = here; big.light.visible = live; red.visible = live; red.scale.setScalar(0.8 + 0.25 * Math.sin(t * 6)); big.steam.visible = live; big.steam.children.forEach((s, i) => { const k = (t * 0.7 + i / 3) % 1; s.position.set(0.08 + i * 0.05 + 0.06 * Math.sin(t * 3 + i), 1.25 + 0.7 * k, 0); s.scale.setScalar(Math.max(0.01, 1.6 * k * (1 - k) * 4 * 0.5)) }); big.g.rotation.y = -0.15; big.g.scale.setScalar(2.1 * (1 - 0.03 * hop(t, CLICK, CLICK + 0.15)))
      },
    }
  },
})
