import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, dots, spell, type Pen } from '@/engine/letters'
import { heaven, mirror, show as light } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { V, doll, limb, platform, show } from './parts'

/** Letters for something that flows: every one in as few goes as it can, and no corners. */
const FLOW: Record<string, [wide: number, draw: Pen]> = {
  R: [0.6, () => { const p = bends(0.12, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.05, [0.3, 0.48], [0.03, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  G: [0.76, () => { const p = arc(new T.Path(), 0.38, 0.5, 0.38, 0.5, 48, 340); p.quadraticCurveTo(0.775, 0.47, 0.66, 0.47); p.lineTo(0.43, 0.47); return [p] }],
  A: [0.7, (p) => [bends(0.05, [0, 0], [0.35, 1.11], [0.7, 0]), p([0.14, 0.34], [0.56, 0.34])]],
  L: [0.52, () => [bends(0.14, [0, 1], [0, 0], [0.52, 0])]],
  N: [0.66, () => [bends(0.05, [0, 0], [0, 1.15], [0.66, -0.15], [0.66, 1])]],
  D: [0.68, () => { const p = bends(0.12, [0, 0.5], [0, 1], [0.24, 1]); arc(p, 0.24, 0.5, 0.44, 0.5, 90, -90); bends(0.12, [0.24, 0], [0, 0], [0, 0.5]).curves.forEach((c) => p.curves.push(c)); return [p] }],
}
const FAT = 0.088 // half a pipe, in letters
class Line extends T.Curve<T.Vector3> { constructor(private f: (k: number) => T.Vector2) { super() } getPoint(k: number, out = new T.Vector3()) { const p = this.f(k); return out.set(p.x, p.y, 0) } getPointAt(k: number, out = new T.Vector3()) { return this.getPoint(k, out) } }

/** Many of the same thing in one draw. They never count as scenery. */
function many(parent: T.Object3D, shape: T.BufferGeometry, material: T.Material, count: number) {
  const mesh = new T.InstancedMesh(shape, material, count); mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true; mesh.frustumCulled = false; parent.add(mesh); return mesh
}

export default defineFinale({
  text: 'The first oil money went into a savings account for the whole country in 1996. Today it owns almost 1.5 per cent of all shares in the world’s listed companies. Politicians may spend about 3 per cent a year. They have asked the pig.',
  source: 'https://www.nbim.no/en/the-fund/about-the-fund/',

  // The platform stands up, puts its boots in the sea, walks out and drills. What comes up writes the name, turns to gold, and ends in a pig.
  show({ kit, root, sound, sparks, sky, facing, reach, target, perform }) {
    const B = 0.42, UP = 0.3, WALK = 1.5, STOP = WALK + 7 * B, DRILL = 5, GUSH = 6.3, PEN = 7.1, WRITTEN = 12, DONE = 13.1, FALL = 14.4, FULL = 16.7, TUG = 17.3, GIFT = 18.2, HOME = 19.3, END = 19.95
    const name = spell('ROGALAND', { sky, facing, reach }, FLOW), air = heaven({ sky, facing, reach }), sea = mirror(root, 20), old = target('rig'), from = root.worldToLocal(old.getWorldPosition(V())).setY(0), to = V(-2.7, 0, 13.4)

    // ---------- the platform ----------
    const LONG = 1, FLOOR = -0.14, rig = platform(kit, root, { boots: true, long: LONG }), SIZE = 0.82, crew = [[0.12, 0.5, '#ff8a2e', '#ffffff'], [0.66, 0.05, '#ff8a2e', '#f2c23a'], [-0.55, 0.55, '#3f8fbf', '#ffffff']].map(([x, z, c, h]) => { const d = doll(kit, rig.deck, c as string, { trousers: c as string, hat: h as string }); d.position.set(x as number, 0.2, z as number); return { d, x: x as number, z: z as number, arms: [-1, 1].map((s) => limb(kit, d, c as string, s)) } })
    const him: [number, number, number] = [from.x, 1.5, from.z], away = Math.atan2(to.x - from.x, to.z - from.z)
    /** Bends the legs, and says how high the hips are when the lowest boot stands on the bottom. */
    const pose = (bend: (leg: number) => [hip: number, knee: number]) => Math.max(...rig.legs.map(({ hip, knee }, i) => { const [a, b] = bend(i); hip.rotation.x = a; knee.rotation.x = b; return LONG * (Math.cos(a) + Math.cos(a + b)) }))

    // ---------- the name, in oil ----------
    // One pen, one speed. Between two strokes the jet flies on in a curve.
    const sheet = kit.live(root), strokes = name.strokes, gaps = strokes.map((s, i) => (i ? s.at(0).distanceTo(strokes[i - 1].at(1)) * 0.55 : 0)), total = strokes.reduce((a, s, i) => a + s.long + gaps[i], 0), PACE = total / (WRITTEN - PEN)
    let d0 = 0; const runs = strokes.map((s, i) => { d0 += gaps[i]; const start = PEN + d0 / PACE; d0 += s.long; return { s, start, end: PEN + d0 / PACE } })
    const pen = (t: number): T.Vector3 => { const i = runs.findIndex((r) => t <= r.end), n = i < 0 ? runs.length - 1 : i, { s, start, end } = runs[n]; if (t >= start || !n) { const p = s.at(Math.min(1, Math.max(0, (t - start) / (end - start)))); return V(p.x, p.y, 0) } const b = runs[n - 1], k = (t - b.end) / (start - b.end), p = b.s.at(1), q = s.at(0); return V(lerp(p.x, q.x, smooth(k)), lerp(p.y, q.y, smooth(k)), 0.28 * Math.sin(Math.PI * k)) }
    const clock = { t: { value: 0 }, off: { value: 0 }, sweep: { value: -9 } }, liquid = new T.ShaderMaterial({
      uniforms: clock, vertexShader: 'attribute float born;varying vec3 n;varying float b;varying vec2 p;void main(){n=normalize(normalMatrix*normal);b=born;p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 n;varying float b;varying vec2 p;uniform float t,off,sweep;void main(){
        float age=t-b;if(age<0.||p.x+.12*sin(p.y*23.+p.x*31.)<off)discard;
        vec3 m=normalize(n),L=normalize(vec3(-.45,.75,.55));float d=dot(m,L)*.5+.5,h=pow(max(dot(m,normalize(L+vec3(0.,0.,1.))),0.),46.),r=1.-max(m.z,0.);
        vec3 oil=vec3(.035,.025,.035)+vec3(.2,.17,.26)*d*d*d+vec3(1.)*h*.95+(.5+.5*cos(6.3*(r*1.3+vec3(0.,.33,.67))))*r*r*.3;
        vec3 gold=mix(vec3(.52,.24,.03),vec3(1.,.76,.2),smoothstep(.1,.95,d))+vec3(1.,.93,.66)*h+vec3(.5,.25,.05)*r*r;
        float g=smoothstep(.75,1.35,age),w=p.x+p.y*.35-sweep;
        vec3 c=mix(oil,gold,g)+vec3(1.,.55,.12)*exp(-pow((age-1.05)*4.5,2.))*.7+vec3(1.,.95,.75)*exp(-w*w*26.)*.75*g;
        gl_FragColor=vec4(c,1.);}`,
    })
    const born = (g: T.BufferGeometry, f: (i: number) => number) => g.setAttribute('born', new T.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, (_, i) => f(i)), 1))
    for (const { s, start, end } of runs) {
      const pipe = new T.TubeGeometry(new Line((k) => s.at(k)), Math.ceil(s.long / 0.022), FAT, 14), uv = pipe.attributes.uv; light(sheet, new T.Mesh(born(pipe, (i) => lerp(start, end, uv.getX(i))), liquid), 2)
      for (const k of [0, 1]) { const p = s.at(k); light(sheet, new T.Mesh(born(new T.SphereGeometry(FAT, 14, 10).translate(p.x, p.y, 0), () => lerp(start, end, k)), liquid), 2) }
    }
    const DROPS = 230, jet = many(root, new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: '#17101a', roughness: 0.18, metalness: 0.2, emissive: '#1b1220' }), DROPS), curve = new T.CubicBezierCurve3(V(), V(), V(), V()), spout = V()

    // ---------- the pig ----------
    const pig = kit.live(root), pink = '#f58fb0', deep = '#e4708f', PIG = V(1.9, -0.3, 13.5), body = kit.live(pig)
    kit.ball(body, pink, 0.5, 0, 0.52, -0.05, 0.43, 0.6); kit.ball(body, pink, 0.34, 0, 0.62, 0.42, 0.31, 0.3); kit.disk(body, deep, 0.15, 0.13, 0, 0.56, 0.66, 0.14, 20).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { kit.ball(body, '#8c2f4d', 0.035, s * 0.055, 0.56, 0.79, 0.045, 0.02); const ear = kit.cone(body, deep, 0.12, 0.24, s * 0.2, 0.84, 0.38, 4); ear.rotation.z = -s * 0.5; ear.rotation.x = 0.35; for (const z of [-0.36, 0.26]) kit.disk(body, deep, 0.11, 0.24, s * 0.26, 0, z, 0.13, 12); kit.ball(body, '#ffc2d3', 0.07, s * 0.23, 0.56, 0.64, 0.05, 0.04) }
    for (const [x, y, z] of [[0.42, 0.62, -0.05], [-0.43, 0.6, -0.1], [0.36, 0.42, -0.4], [-0.38, 0.45, -0.42]]) { const f = kit.group(body, x, y, z); for (let i = 0; i < 5; i++) kit.ball(f, '#ffffff', 0.045, 0, 0.06 * Math.cos(i * 1.257), 0.06 * Math.sin(i * 1.257), 0.045, 0.045); kit.ball(f, '#ffd23f', 0.045, Math.sign(x) * 0.025, 0, 0) } // painted flowers, as on every proper piggy bank
    kit.tube(body, deep, [[0, 0.62, -0.62], [0.09, 0.7, -0.7], [0, 0.78, -0.74], [-0.07, 0.7, -0.78], [0.02, 0.64, -0.84]], 0.03); kit.box(body, '#5a1f33', 0.3, 0.02, 0.055, 0, 0.945, -0.05)
    const eyes = kit.live(body, 0, 0.72, 0.66); for (const s of [-1, 1]) { kit.ball(eyes, '#ffffff', 0.055, s * 0.12, 0, 0, 0.065, 0.03); kit.ball(eyes, '#22202b', 0.03, s * 0.115, -0.005, 0.026, 0.04, 0.012) }
    const spots = dots(strokes, 0.125), order = spots.map(({ x }, i) => FALL + ((x + name.wide / 2) / name.wide) * 1.25 + 0.12 * dice(i, 4)), AIR = 0.95, coins = many(root, new T.CylinderGeometry(1, 1, 0.22, 18), new T.MeshStandardMaterial({ color: '#ffc531', roughness: 0.28, metalness: 0.35, emissive: '#9a5a08' }), spots.length), landed = order.map((s) => s + AIR).sort((a, b) => a - b)
    const mouth = V(), here = V(), there = V(), ctrl = V(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), size = V(), none = new T.Matrix4().makeScale(0.0001, 0.0001, 0.0001)

    // ---------- the politician ----------
    const he = kit.live(root), man = doll(kit, he, '#2b3350', { trousers: '#2b3350', hair: '#8a8278' }), hands = [-1, 1].map((s) => limb(kit, man, '#2b3350', s)); kit.box(man, '#ffffff', 0.05, 0.12, 0.012, 0, 0.22, 0.09); kit.box(man, '#e8402f', 0.024, 0.13, 0.014, 0, 0.2, 0.098); const rod = kit.live(hands[0], -0.02, -0.18, 0); kit.rod(rod, '#a87a4c', [0, 0, 0], [-0.05, 0.02, 1.05], 0.014); const twine = kit.live(root); kit.rod(twine, '#ffffff', [0, 0, 0], [0, -1, 0], 0.012); const magnet = kit.live(root); kit.tube(magnet, '#e8402f', [[-0.1, -0.16, 0], [-0.1, 0, 0], [0, 0.09, 0], [0.1, 0, 0], [0.1, -0.16, 0]], 0.045); for (const s of [-1, 1]) kit.box(magnet, '#f4f5f6', 0.095, 0.07, 0.095, s * 0.1, -0.22, 0)
    const dinghy = kit.boat(he, 0, 0, { len: 1.05, color: '#ffffff' }); dinghy.rotation.y = -Math.PI / 2; man.position.y = 0.12
    const gift = kit.live(root); const face = kit.disk(gift, kit.lit('#ffcf3a'), 0.16, 0.045, 0, 0, 0, 0.16, 20); face.rotation.x = Math.PI / 2; kit.disk(gift, kit.lit('#e09a1c'), 0.11, 0.05, 0, 0, -0.002, 0.11, 18).rotation.x = Math.PI / 2

    // ---------- the music ----------
    const step = (i: number): Cue => [WALK + i * B, () => { sound.note(i % 2 ? 31 : 28, { voice: 'wood', dur: 0.4, vol: 0.34 }); sound.note(i % 2 ? 43 : 40, { voice: 'brass', dur: 0.22, vol: 0.09 }); sound.hiss({ from: 900, to: 250, dur: 0.35, vol: 0.13 }); sparks.burst(rig.g.position.clone().add(V((i % 2 ? 0.6 : -0.6) * 0.8, 0.05, 0.5)), { n: 22, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1.1, size: 0.05 }) }]
    const tune = ['64:.5 67:.5 72:1 71:.5 72:.5 74:1', '76:.5 74:.5 72:1 69:.5 72:.5 67:1', '65:.5 69:.5 74:1 72:.5 74:.5 76:1', '79:.5 77:.5 74:1 76:1.5'], bar = (WRITTEN - PEN) / 4, oink = (at: number, k = 1): Cue => [at, () => { sound.glide(300 * k, 390 * k, { dur: 0.12, type: 'sawtooth', vol: 0.06 }); sound.glide(330 * k, 220 * k, { dur: 0.22, type: 'sawtooth', vol: 0.06, delay: 0.14 }) }]
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.glide(38, 90, { dur: 1.3, type: 'sawtooth', vol: 0.08 })], [0.5, () => sound.hiss({ from: 300, to: 1100, dur: 1, vol: 0.2 })], [0.9, () => { sound.note(41, { voice: 'brass', dur: 0.5, vol: 0.12 }); sparks.burst(from.clone().setY(0.1), { n: 60, colors: ['#ffffff', '#a9ddec'], up: 2.4, speed: 1.8, size: 0.05 }) }],
        ...Array.from({ length: 7 }, (_, i) => step(i)), ...[0, 2, 4].map((i): Cue => [WALK + i * B, () => sound.tune(['55:.5 r:.5 58:.5 55:.5', '53:.5 r:.5 57:.5 53:.5', '51:.5 50:.5 48:1'][i / 2], { bpm: 60 / B, voice: 'brass', vol: 0.07 })]),
        [STOP + 0.1, () => { sound.note(26, { voice: 'wood', dur: 0.8, vol: 0.35 }); sound.hiss({ from: 700, to: 200, dur: 0.7, vol: 0.16 }) }], ...Array.from({ length: 10 }, (_, i): Cue => [DRILL + i * 0.12, () => sound.note(40 + i, { voice: 'wood', dur: 0.07, vol: 0.13 + i * 0.012 })]), [DRILL, () => sound.glide(60, 240, { dur: GUSH - DRILL, type: 'sawtooth', vol: 0.05 })],
        [GUSH, () => { sound.note(24, { voice: 'wood', dur: 1.2, vol: 0.4 }); sound.hiss({ from: 260, to: 1000, dur: WRITTEN - GUSH, vol: 0.1 }); sound.glide(160, 900, { dur: 0.75, vol: 0.09 }); sparks.burst(spout, { n: 40, colors: ['#17101a', '#33242e'], up: 2.4, speed: 1.2, size: 0.07 }) }],
        ...tune.map((s, i): Cue => [PEN + i * bar, () => { sound.tune(s, { bpm: (60 * 4) / bar, voice: 'brass', vol: 0.075 }) }]), ...Array.from({ length: 16 }, (_, i): Cue => [PEN + (i * bar) / 4, () => { sound.note([36, 43, 36, 43, 33, 40, 33, 40, 38, 45, 38, 45, 43, 43, 43, 43][i], { voice: 'wood', dur: 0.16, vol: 0.17 }) }]), ...runs.map(({ start }, i): Cue => [start + 1, () => sound.note([72, 76, 79, 84, 88, 91, 84, 88, 91, 96][i % 10], { voice: 'glass', dur: 0.5, vol: 0.07 })]),
        [DONE, () => { perform(); [36, 48, 55, 60, 64, 67, 72].forEach((k) => sound.note(k, { voice: 'organ', dur: 1.5, vol: 0.045 })); sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 230, voice: 'brass', vol: 0.09 }) }], oink(12.75, 1.3),
        ...landed.filter((_, i) => i % 4 === 0).map((s, i): Cue => [s, () => { sound.note([84, 88, 91, 93, 96, 100, 103][(i * 3) % 7], { voice: 'glass', dur: 0.12, vol: 0.075 }); if (i % 3 === 0) sparks.burst(mouth, { n: 5, colors: ['#ffd23f', '#fff1b0'], up: 1.6, speed: 0.8, size: 0.05 }) }]),
        [FULL, () => { sound.note(31, { voice: 'wood', dur: 0.7, vol: 0.32 }); sound.note(43, { voice: 'brass', dur: 0.5, vol: 0.11 }) }], ...[TUG - 0.3, TUG].map((s): Cue => [s, () => sound.note(55, { voice: 'wood', dur: 0.12, vol: 0.14 })]), oink(TUG + 0.25, 0.8), [GIFT, () => { sound.glide(300, 900, { dur: 0.15, vol: 0.1 }); sound.note(96, { voice: 'bell', dur: 0.8, vol: 0.14, delay: 0.45 }) }], [GIFT + 0.5, () => sound.tune('67:.5 72:.5 71:.5 72:1', { bpm: 230, voice: 'wood', vol: 0.13 })], oink(HOME - 0.2, 1),
      ],
      shots: [{ at: 0, turn: 16, pitch: 9, near: 0.2, target: him }, { at: WALK, turn: 12, pitch: 8, near: 0.24, target: him }, { at: STOP, turn: -10, pitch: 7, near: 0.28, target: him }, { at: GUSH - 0.1, turn: -6, pitch: 7, near: 0.3, target: him }, { at: PEN + 0.9, turn: 0, pitch: 9, near: 1.03 }, { at: FALL + 1, turn: 0, pitch: 9, near: 1.03 }, { at: FULL, turn: -8, pitch: 11, near: 0.34, target: [PIG.x + 1.5, 2.5, PIG.z] }, { at: END, turn: -4, pitch: 11, near: 0.34, target: [PIG.x + 1.5, 2.5, PIG.z] }],
      light: (t) => ({ night: lerp(0.15, 0.42, ramp(t, 3, PEN)), sky: ['#41549a', '#ffb780'], sun: '#ffbe85', much: 0.9 * hold(t, 0, 1.4, END - 1, END) }),
      play(t) {
        air.aim(); name.lay(0.3, 0.3); sheet.position.copy(name.middle); sheet.quaternion.setFromRotationMatrix(m.makeBasis(name.right, name.rise, here.crossVectors(name.right, name.rise))); sheet.scale.setScalar(name.size * (1 + 0.03 * boing(t, DONE, 14, 4))); sheet.updateWorldMatrix(true, false)
        clock.t.value = t; clock.off.value = lerp(-name.wide / 2 - 0.5, name.wide / 2 + 0.5, part(t, FALL, FALL + 1.35)); clock.sweep.value = lerp(-name.wide / 2 - 1, name.wide / 2 + 1.5, part(t, DONE - 0.1, DONE + 0.9))

        // Up on its legs, out to sea in seven steps, and down on its haunches.
        old.userData.away = t >= END - 0.02 || t <= 0 ? 0 : 2; const up = ramp(t, UP, 1.35), k = part(t, WALK, STOP), go = t > WALK && t < STOP, sit = ramp(t, STOP + 0.1, STOP + 0.45), big = lerp(SIZE, 1.4, k), shake = t > DRILL && t < PEN ? 0.02 : 0
        const hips = pose((i) => { const f = ((t - WALK) / B) * Math.PI + (i === 0 || i === 3 ? 0 : Math.PI), w = go ? hold(t, WALK, WALK + 0.15, STOP - 0.15, STOP) : 0, a = -0.5 * Math.sin(f) * w - 0.62 * sit, b = 1.15 * Math.max(0, Math.cos(f)) * w + 1.24 * sit; return [a, b] })
        rig.g.visible = t > 0 && t < END - 0.02; rig.g.position.lerpVectors(from, to, k); rig.g.scale.setScalar(big); rig.g.rotation.y = lerp(lerp(-0.35, away, ramp(t, UP + 0.5, WALK)), 0.15, ramp(t, STOP - 0.4, STOP + 0.2)); rig.deck.position.y = lerp(0.95, FLOOR / big + hips, up) + shake * Math.sin(t * 70); rig.deck.rotation.set(go ? 0.05 * Math.sin(((t - WALK) / B) * Math.PI * 2) : 0, 0, (go ? 0.09 * Math.sin(((t - WALK) / B) * Math.PI) : 0) + 0.07 * Math.sin(t * 24) * hold(t, 1, 1.1, 1.3, WALK))
        rig.flame.scale.set(1, 1 + 0.25 * Math.sin(t * 17), 1); rig.drill.rotation.y = t > DRILL ? (t - DRILL) * 26 : 0; rig.drill.position.y = 0.2 - 0.7 * ramp(t, DRILL, GUSH)
        crew.forEach(({ d, x, z, arms }, i) => { const fun = t > GUSH ? hold(t, GUSH, GUSH + 0.2, FULL, FULL + 0.5) : 0, slide = go ? 0.12 * Math.sin(((t - WALK) / B) * Math.PI + i) : 0; d.position.set(x + slide, 0.2 + 0.1 * fun * Math.abs(Math.sin(t * 8 + i)) + (go ? 0.08 * Math.abs(Math.sin(((t - WALK) / B) * Math.PI)) : 0), z); d.rotation.set(0, 0.3 * Math.sin(t * 2 + i), go ? -0.3 * Math.sin(((t - WALK) / B) * Math.PI) : 0); arms.forEach((a, s) => (a.rotation.z = (s ? 1 : -1) * (go ? 1.7 + 0.5 * Math.sin(t * 19 + s) : 2.6 * fun + 0.1))) })
        him[0] = rig.g.position.x; him[1] = lerp(1.6, 2, up) + 0.5 * k + (t > GUSH ? 1.2 * ramp(t, GUSH, PEN) : 0); him[2] = rig.g.position.z

        // The jet goes from the top of the derrick to the point of the pen, wherever that is.
        rig.g.updateWorldMatrix(true, true); root.worldToLocal(rig.deck.localToWorld(spout.copy(rig.top))); const tip = ramp(t, GUSH, PEN), tail = part(t, WRITTEN, WRITTEN + 0.5), flows = t > GUSH && tail < 1; jet.visible = flows
        if (flows) {
          root.worldToLocal(sheet.localToWorld(there.copy(pen(t)))); curve.v0.copy(spout); curve.v3.copy(there); curve.v1.copy(spout).add(V(0, 2.6, 0)); curve.v2.copy(there).addScaledVector(name.rise, -name.size * 0.8).addScaledVector(name.right, -name.size * 0.25)
          for (let i = 0; i < DROPS; i++) { const s = (i / DROPS + t * 1.7) % 1, on = s <= tip && s >= tail; if (!on) { jet.setMatrixAt(i, none); continue } curve.getPoint(s, here); const r = lerp(0.085, FAT * name.size * 0.8, s) * (1 + 0.13 * Math.sin(s * 60 - t * 21) + 0.08 * Math.sin(i * 2.4)) * hold(s, tail - 0.02, tail + 0.05, 1.5, 2); here.x += 0.05 * Math.sin(s * 19 - t * 16); jet.setMatrixAt(i, m.compose(here, q.identity(), size.set(r, r * 1.5, r))) }
          jet.instanceMatrix.needsUpdate = true
        }

        // The pig comes to see what is falling from the sky, and is just the right shape for it.
        let inn = 0, last = -9; for (const s of landed) if (t > s) { inn++; last = s } const full = inn / landed.length, trot = ramp(t, 11.6, 12.7), fat = lerp(1.7, 4.2, smooth(full)) * (1 - 0.99 * ramp(t, HOME + 0.1, END - 0.05)), no = hold(t, TUG + 0.1, TUG + 0.2, TUG + 0.75, TUG + 0.85), gulp = Math.exp(-Math.max(0, t - last) * 14) * (inn < landed.length ? 1 : 0.4)
        pig.visible = t > 11.5 && t < END - 0.05; pig.position.set(lerp(1.3, PIG.x, trot), lerp(0.15, PIG.y, trot) + 0.14 * Math.abs(Math.sin(t * 13)) * (trot < 1 ? 1 : 0) + 0.35 * hop(t, 12.75, 13.05) + 0.12 * hop(t, FULL, FULL + 0.3), lerp(9.6, PIG.z, trot)); pig.scale.setScalar(Math.max(0.01, fat * ramp(t, 11.5, 11.75))); pig.rotation.y = lerp(0.1, 0.16, ramp(t, 12.4, 12.8)) + 0.24 * Math.sin((t - TUG) * 17) * no
        body.scale.set(1 + 0.07 * gulp * full + 0.1 * full, 1 - 0.05 * gulp, 1 + 0.04 * gulp); body.rotation.x = -0.12 * hold(t, FALL - 0.2, FALL + 0.2, FULL - 0.4, FULL) - 0.25 * hop(t, GIFT - 0.1, GIFT + 0.25); eyes.scale.y = t % 2.7 < 0.13 ? 0.1 : 1; eyes.position.x = 0.02 * hold(t, FULL + 0.3, FULL + 0.5, TUG + 1.5, TUG + 1.7)
        pig.updateWorldMatrix(true, true); root.worldToLocal(body.localToWorld(mouth.set(0, 0.96, -0.05)))
        coins.visible = t > FALL - 0.05 && t < FULL + 0.4
        if (coins.visible) {
          spots.forEach((c, i) => {
            const u = part(t, order[i], order[i] + AIR); if (u <= 0 || u >= 1) { coins.setMatrixAt(i, none); return }
            root.worldToLocal(sheet.localToWorld(here.set(c.x, c.y, 0))); ctrl.lerpVectors(here, mouth, 0.35).add(V(0, 2.6 + 1.6 * dice(i, 1), 1.5)); const a = (1 - u) ** 2, b = 2 * u * (1 - u), w = u * u; here.multiplyScalar(a).addScaledVector(ctrl, b).addScaledVector(mouth, w)
            q.setFromEuler(e.set(Math.PI / 2 + t * (7 + 5 * dice(i, 2)), t * 3 + i, 0)); const r = lerp(name.size * 0.075, 0.13, u) * Math.min(1, u * 12); coins.setMatrixAt(i, m.compose(here, q, size.setScalar(r)))
          }); coins.instanceMatrix.needsUpdate = true
        }

        // Somebody in a tie has an idea about all that money.
        const come = ramp(t, FULL - 0.5, FULL + 0.25), joy = hold(t, GIFT + 0.5, GIFT + 0.65, HOME, HOME + 0.3), leave = 1 - ramp(t, HOME + 0.1, END - 0.05); show(he, t > FULL - 0.55 ? leave * Math.min(1, come * 5) : 0, 2.3); he.position.set(PIG.x + lerp(6.5, 3.5, come), 0.03 * Math.sin(t * 3), PIG.z + 0.9); man.position.y = 0.12 + 0.1 * joy * Math.abs(Math.sin(t * 9)); he.rotation.y = -1.68 + 0.75 * joy
        const cast = hold(t, FULL + 0.2, FULL + 0.45, GIFT - 0.1, GIFT + 0.1), tug = t > TUG - 0.35 && t < TUG + 0.1 ? Math.abs(Math.sin((t - TUG + 0.35) * 10.5)) : 0; rod.visible = t < GIFT + 0.1; hands[0].rotation.x = -1.5 * Math.max(cast, 0.3) - 0.35 * tug - (t > GIFT + 0.1 ? 1.2 * joy : 0); hands[1].rotation.x = -1.3 * cast - 2.5 * joy; rod.rotation.x = -hands[0].rotation.x - 0.86 - 0.05 * tug; rod.scale.z = 2
        he.updateWorldMatrix(true, true); root.worldToLocal(rod.localToWorld(here.set(-0.05, 0.02, 1.05))); twine.visible = magnet.visible = cast > 0.3 && rod.visible; const drop = Math.max(0.2, here.y - mouth.y - 0.42 - 0.3 * tug); twine.position.copy(here); twine.scale.set(1, drop, 1); magnet.position.copy(here).add(V(0, -drop, 0)); magnet.scale.setScalar(2 * Math.max(0.01, cast)); magnet.rotation.y = -0.4 + 0.3 * Math.sin(t * 5)
        // The answer is no. But here is one for the bus.
        const fly = part(t, GIFT, GIFT + 0.5); gift.visible = t > GIFT && t < END - 0.1; root.worldToLocal(pig.localToWorld(here.set(0, 0.56, 0.85))); there.copy(he.position).add(V(0.1, 1.2 + 0.75 * joy, 0.5)); gift.position.lerpVectors(here, there, fly); gift.position.y += 1.1 * hop(fly, 0, 1); gift.rotation.set(0, fly < 1 ? t * 15 : 0.5 * Math.sin(t * 4), 0); gift.scale.setScalar(Math.max(0.01, 1.35 * leave * Math.min(1, fly * 6)))
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.setRGB(1, 0.66, 0.36); sea.power.value = 0.45 * hold(t, 0.3, 2, END - 1.2, END); void pop
      },
    }
  },
})
