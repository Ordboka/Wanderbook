import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { paint } from '@/engine/bake'
import { mirror, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { doll, limb } from '../../more-romsdal/parts'
import { herring, humpback } from '../parts'

/** Letters for a shoal: fish do not turn sharp corners, and every stroke starts where the one before it is not far away. */
const SHOAL: Record<string, [wide: number, draw: Pen]> = {
  T: [0.72, (p) => [p([0, 0.97], [0.72, 0.97]), p([0.36, 0.86], [0.36, 0])]],
  R: [0.6, () => { const p = bends(0.1, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.04, [0.3, 0.48], [0.05, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  O: [0.96, (p) => [arc(p(), 0.48, 0.5, 0.48, 0.5, -90, 270)]],
  M: [0.86, () => [bends(0.06, [0, 0], [0, 1.2], [0.43, 0.2], [0.86, 1.2], [0.86, 0])]],
}
const HOLE = 2 // the letter that looks like something to jump through
const COUNT = 1900, LENGTH = 14 // herring, and how long the whale is

export const title = 'There is a hole in the O'

export default defineFinale({
  text: 'A herring is not really silver. Under its scales lie thousands of tiny clear crystals that send back whatever light there is, so it nearly disappears in open water. In a shoal it glitters all the same. Somebody always notices.',
  source: 'https://bristol.ac.uk/news/2012/8865.html',

  // Noon in the polar night. A shoal of herring rises out of the sea and becomes the name. A humpback takes the O for a hoop, and for lunch, and has to give it back.
  show({ kit, root, sound, sparks, sky, facing, reach, perform, target }) {
    const RISE = 2.6, WRITTEN = 8.4, BREACH = 10, GULP = 10.95, SPLASH = 12.35, UP = 13.5, BLOW = 14.1, WHOLE = 15.7, SLAP = 18.1, END = 19.6
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), name = spell('TROMS', { sky, facing, reach }, SHOAL), sea = mirror(root, 18.4), front = V(0, 0, 1), shore = target('lyngen').userData
    /** The name hangs over the open sea in front of the islands. */
    const lay = () => { name.lay(0, 0.27); front.crossVectors(name.right, name.rise); name.middle.addScaledVector(front, 11.5).setY(3 + name.size * 0.62) }

    // ---------- the shoal ----------
    const shape = herring(), skin = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), fish = show(root, new T.InstancedMesh(shape, skin, COUNT)), white = new T.Color(), all = name.strokes.reduce((a, s) => a + s.long, 0)
    fish.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < COUNT; i++) fish.setColorAt(i, white)
    let run = 0; const starts = name.strokes.map((s) => { const a = run; run += s.long; return a })
    const herd = Array.from({ length: COUNT }, (_, i) => {
      const far = ((i + dice(i, 1)) / COUNT) * all, n = Math.max(0, starts.findLastIndex((a) => a <= far)), s = name.strokes[n], k = Math.min(1, (far - starts[n]) / s.long), p = s.at(k), w = s.way(k), off = (dice(i, 2) + dice(i, 3) - 1) * 0.085
      return { u: i / COUNT, x: p.x - w.y * off, y: p.y + w.x * off, way: Math.atan2(w.y, w.x), deep: (dice(i, 4) - 0.5) * 0.12, big: 0.75 + 0.5 * dice(i, 5), hole: s.letter === HOLE, a: dice(i, 6) * Math.PI * 2, r: Math.sqrt(dice(i, 7)), d: dice(i, 8), e: dice(i, 9) }
    })
    const mouth = V(0, 0, 0), hole = V(0, 0, 0), blowhole = V(0, 0, 0)

    // ---------- the whale ----------
    // What is under water cannot be seen, not even from the side of the island.
    const whale = humpback(kit, root); whale.g.scale.setScalar(LENGTH)
    const wetted = new Map<T.Material, T.Material>(); whale.g.traverse((o) => { if (!(o instanceof T.Mesh)) return; o.userData.keep = true; const old = (o.geometry.attributes.color ? paint : o.material) as T.MeshStandardMaterial; if (!wetted.has(old)) { const m = old.clone(); m.userData = {}; m.roughness = 0.35; m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHigh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHigh=(modelMatrix*vec4(position,1.)).y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHigh;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vHigh<.02)discard;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=diffuseColor.rgb*vec3(.3,.34,.42);') }; wetted.set(old, m) } o.material = wetted.get(old)! })
    const basis = new T.Matrix4(), ex = V(0, 0, 0), ey = V(0, 0, 0), ez = V(0, 0, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion(), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), one = V(1, 1, 1), SKY = V(0, 1, 0)
    /** Head towards `way`, back towards `up`. */
    const steer = (q: T.Quaternion, way: T.Vector3, up: T.Vector3) => { ex.copy(way).normalize(); ez.crossVectors(ex, up).normalize(); ey.crossVectors(ez, ex); return q.setFromRotationMatrix(basis.makeBasis(ex, ey, ez)) }

    // ---------- the audience ----------
    const tub = kit.live(root), hull = kit.boat(tub, 0, 0, { len: 1.7, color: '#e2453a', cabin: '' }); kit.box(hull, '#f4f1ea', 1.25, 0.03, 0.5, -0.12, 0.2, 0); kit.box(tub, '#ffffff', 0.3, 0.42, 0.34, -0.55, 0.2, 0); kit.box(tub, kit.window, 0.31, 0.14, 0.35, -0.55, 0.42, 0); kit.halo(tub, '#ffc97a', 1.6, -0.5, 0.6, 0.2, { strength: 0.5 }); kit.flag(tub, -0.82, 0.2, 0, { h: 0.55 }).scale.setScalar(0.7)
    const guests = [[-0.25, 0.1], [-0.05, -0.12], [0.12, 0.12], [0.3, -0.08], [0.48, 0.06]].map(([x, z], i) => { const coat = ['#f07a2a', '#f07a2a', '#e9b23b', '#f07a2a', '#e9b23b'][i], d = doll(kit, tub, coat, { trousers: coat, hat: ['#c8372d', '#33638c', '#ffffff', '#4d8a55', '#8a5a9c'][i] }), arms = [-1, 1].map((s) => limb(kit, d, coat, s)); if (i % 2 === 0) kit.box(arms[1], '#1d2230', 0.07, 0.12, 0.015, 0.02, -0.27, 0.02); d.position.set(x, 0.22, z); return { d, arms } })
    const lunch = Array.from({ length: 1 }, () => { const g = kit.live(guests[2].d, 0.06, 0.6, 0), m = new T.Mesh(shape, skin); m.scale.setScalar(0.34); g.add(m); return g }) // one of them lands on a hat

    const song = (at: number, from: number, to: number, dur: number, vol = 0.07): Cue => [at, () => { sound.glide(from, to, { dur, vol }); sound.glide(from * 1.5, to * 1.51, { dur, vol: vol * 0.35 }) }]
    const chord = (at: number, dur: number, ...n: number[]): Cue => [at, () => n.forEach((k) => sound.note(k, { voice: 'organ', dur, vol: 0.035 }))], glitter = [69, 74, 76, 81, 78, 76, 74, 81, 83, 78, 76, 86]
    const splash = (at: number, n: number, where: () => T.Vector3, up = 4): Cue => [at, () => { sound.hiss({ from: 1400, to: 160, dur: 1.3, vol: 0.3 }); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.3 }); sparks.burst(where(), { n, colors: ['#ffffff', '#cfe6f2', '#9cc7de'], up, speed: 3.4, gravity: 5.5, life: 1.5, size: 0.15, spread: 1.6 }) }]
    const middle = V(0, 6.2, 11.5), low = V(0, 0, 0)
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.hiss({ from: 260, to: 480, dur: 3, vol: 0.07 })], song(0.6, 190, 130, 1.5), chord(0.4, 3.4, 38, 50, 57), chord(3.6, 2.6, 43, 50, 59), chord(6, 2.5, 45, 52, 61), chord(8.4, 2, 38, 50, 57, 66),
        // Every bit of the shoal that arrives is a drop of glass.
        ...Array.from({ length: 44 }, (_, i): Cue => [1 + i * 0.17, () => sound.note(glitter[i % 12] + (i > 28 ? 12 : 0) - (i < 9 ? 12 : 0), { voice: 'glass', dur: 0.7, vol: 0.022 + 0.034 * ramp(i, 4, 30) })]),
        [RISE, () => sound.hiss({ from: 300, to: 2600, dur: 1.6, vol: 0.1 })],
        [WRITTEN, () => { sound.tune('86:.5 90:.5 93:.5 98:2', { bpm: 300, voice: 'bell', vol: 0.09 }); sound.hiss({ from: 5000, to: 7000, dur: 0.9, vol: 0.05 }) }],
        song(9.1, 95, 140, 0.8, 0.12), [BREACH, () => { sound.glide(60, 330, { dur: 1, type: 'triangle', vol: 0.12 }); sound.hiss({ from: 300, to: 1500, dur: 1.1, vol: 0.3 }); sparks.burst(low.clone().setY(0.3), { n: 90, colors: ['#ffffff', '#cfe6f2'], up: 4.2, speed: 2.4, gravity: 5, life: 1.4, size: 0.14, spread: 1.5 }) }],
        [GULP + 0.18, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.4 }); sound.glide(420, 90, { dur: 0.25, vol: 0.12 }) }],
        splash(SPLASH, 130, () => low.clone().addScaledVector(front, 4.5).setY(0.3)),
        // Silence. Everybody looks at the hole. The whale thinks it over.
        [13, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.08 })], [13.35, () => sound.note(62, { voice: 'wood', dur: 0.1, vol: 0.08 })], [UP + 0.1, () => sound.glide(88, 58, { dur: 0.45, type: 'sawtooth', vol: 0.09 })],
        [BLOW, () => { sound.hiss({ from: 700, to: 3400, dur: 1.3, vol: 0.3 }); sparks.burst(blowhole.clone(), { n: 70, colors: ['#ffffff', '#dfeef6'], up: 6, speed: 0.9, gravity: 5, life: 1.3, size: 0.12, spread: 0.3 }) }],
        ...Array.from({ length: 13 }, (_, i): Cue => [BLOW + 0.15 + i * 0.1, () => sound.note([62, 66, 69, 74, 78, 81, 86, 90, 93, 98, 93, 98, 102][i], { voice: 'glass', dur: 0.6, vol: 0.07 })]),
        [WHOLE, () => { perform(); [38, 50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.3, vol: 0.05 })); sound.tune('74:.5 78:.5 81:.5 86:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.08 }); sound.tune('86:.5 90:.5 93:.5 98:2', { bpm: 230, voice: 'bell', vol: 0.08 }) }], song(16.7, 130, 210, 0.9, 0.09),
        splash(SLAP, 110, () => low.clone().addScaledVector(name.right, name.size * 1.75).addScaledVector(front, 3.6).setY(0.3), 3), ...[0, 1, 2, 3, 4].map((i): Cue => [SLAP + 0.35 + i * 0.07, () => sound.hiss({ from: 2200, to: 500, dur: 0.4, vol: 0.09 })]), [SLAP + 0.9, () => sound.tune('74:1 62:2', { bpm: 200, voice: 'glass', vol: 0.09 })],
      ],
      shots: [{ at: 0, turn: -14, pitch: 24, near: 0.42, target: [1.5, 0.5, 13.5] }, { at: RISE, turn: -6, pitch: 15, near: 0.5, target: [1.5, 2, 13] }, { at: 6, turn: 2, pitch: 8, near: 0.8, target: middle.toArray() }, { at: WRITTEN, turn: 0, pitch: 7, near: 0.86, target: middle.toArray() }, { at: 9.4, turn: 0, pitch: 7, near: 0.86, target: middle.toArray() }, { at: BREACH + 0.3, turn: -5, pitch: 5, near: 0.76, target: [-1.2, 6.2, 11.5] }, { at: SPLASH - 0.3, turn: -7, pitch: 6, near: 0.76, target: [-1.2, 6.2, 11.5] }, { at: UP, turn: -3, pitch: 7, near: 0.8, target: middle.toArray() }, { at: WHOLE, turn: 0, pitch: 7, near: 0.86, target: middle.toArray() }, { at: SLAP, turn: 2, pitch: 8, near: 0.84, target: middle.toArray() }, { at: END, turn: 0, pitch: 16, near: 0.98 }],
      light: (t) => ({ night: 0.8, sky: ['#14235a', '#d995ad'], sun: '#ffc3cc', dim: 0.72, much: 0.94 * hold(t, 0, 1.2, END - 1, END) }),
      play(t) {
        shore.whale = 4 // the boats keep away, until nobody has said so for a few frames
        lay(); const s = name.size, letter = name.strokes.filter((o) => o.letter === HOLE)[0], foot = letter.at(0), roof = letter.at(0.5)
        name.put({ x: (foot.x + roof.x) / 2, y: (foot.y + roof.y) / 2 }, hole); low.copy(hole).setY(0)
        const fits = Math.min(1, s / 7) // on a phone everything is smaller, whale included
        const L = LENGTH * fits, right = name.right

        // The whale: up through the O, over, and down in front of it. Then flat in the water, thinking. Then a wave goodbye with the tail.
        const rise = part(t, BREACH, GULP + 0.35), over = part(t, GULP + 0.25, SPLASH + 0.35), flat = ramp(t, UP - 0.3, UP + 0.4), bye = ramp(t, 16.2, 17.1), slap = part(t, SLAP - 0.32, SLAP)
        whale.g.visible = (t > BREACH - 0.05 && t < SPLASH + 0.4) || (t > UP - 0.3 && t < SLAP + 0.35); whale.g.scale.setScalar(L)
        if (t < UP - 0.35) {
          const head = lerp(-0.5, hole.y + s * 0.62, 1 - (1 - rise) ** 2) - over * over * (hole.y + s * 0.9), tip = smooth(part(over, 0, 0.85)) * 1.95; a.copy(SKY).multiplyScalar(Math.cos(tip)).addScaledVector(front, Math.sin(tip)); b.copy(front).multiplyScalar(-Math.cos(tip)).addScaledVector(SKY, Math.sin(tip))
          whale.g.position.copy(low).addScaledVector(front, 5 * over).setY(head).addScaledVector(a, -L * 0.5); steer(whale.g.quaternion, a, b); whale.g.rotateX(0.35 * (1 - rise) + 0.25 * over)
          whale.jaw(hold(t, BREACH + 0.35, BREACH + 0.7, GULP + 0.08, GULP + 0.24)); whale.beat(0.7 * Math.sin(t * 9) * (1 - over)); whale.wave(0.5 + 0.8 * over)
        } else {
          c.copy(low).addScaledVector(right, lerp(0, s * 1.75, ramp(t, 15.6, 16.8))).addScaledVector(front, 3.6); a.copy(right); b.copy(SKY); steer(q1, a, b); a.copy(SKY).multiplyScalar(-1).addScaledVector(right, 0.1); b.copy(front).multiplyScalar(-1); steer(q2, a, b)
          whale.g.quaternion.slerpQuaternions(q1, q2, bye); whale.g.position.copy(c).setY(lerp(lerp(-L * 0.2, L * 0.02 + 0.12 * Math.sin(t * 2), flat), -L * 0.1, bye) - L * 0.24 * slap * slap - L * 0.4 * part(t, SLAP, SLAP + 0.4)).addScaledVector(right, L * 0.12 * (1 - bye)); 
          whale.jaw(0.1 * hold(t, UP, UP + 0.15, UP + 0.4, UP + 0.6)); whale.wave(0.3); whale.beat(lerp(0.35 * Math.sin(t * 2.4), 0.9 * Math.sin((t - 17) * 6.5) * (1 - slap) + 1.6 * slap, bye))
        }
        whale.g.updateMatrixWorld(true); mouth.set(0.36, -0.03, 0).applyMatrix4(whale.g.matrixWorld); blowhole.set(0.17, 0.115, 0).applyMatrix4(whale.g.matrixWorld)

        // The shoal: first it boils at the surface, then it climbs in one long stream and every fish finds its place.
        const size = 0.115 * s, wind = V(1.5, 0, 13.4)
        for (let i = 0; i < COUNT; i++) {
          const f = herd[i], off = RISE + f.u * 3.7 + 0.35 * f.d, k = part(t, off, off + 1.75 + 0.35 * f.e); let turn = f.way, flash = 0.4, big = size * f.big, lift = 0
          const ring = (0.4 + 3.6 * f.r) * lerp(1.5, 1, ramp(t, 0, RISE)), angle = f.a + t * (1.7 - 0.25 * f.r) + 0.5 * f.r
          name.put({ x: f.x + 0.012 * Math.sin(t * 2.6 + i), y: f.y + 0.012 * Math.cos(t * 2.1 + i * 1.7) }, c).addScaledVector(name.right, 0).addScaledVector(front, f.deep * s)
          if (k < 1) {
            a.copy(wind).add(b.set(Math.cos(angle) * ring, 0.06 + 0.22 * f.e + 0.5 * hop((t * 0.7 + f.d * 3) % 1, 0, 0.35) * (f.e > 0.86 ? 1 : 0), Math.sin(angle) * ring * 0.62)) // now and then one jumps
            const e = smooth(k), swirl = (1 - e) * hop(k, 0, 1) * 1.7
            if (k > 0) { b.copy(wind).setY(4.5 + 4 * f.d); const u = 1 - e; a.set(u * u * a.x + 2 * u * e * b.x + e * e * c.x, u * u * a.y + 2 * u * e * b.y + e * e * c.y, u * u * a.z + 2 * u * e * b.z + e * e * c.z); a.x += Math.cos(angle * 2.6) * swirl; a.z += Math.sin(angle * 2.6) * swirl * 0.6; turn = lerp(1.35, f.way, ramp(k, 0.55, 1)) } else turn = 0
            flash = 0.3 + 0.7 * Math.max(0, Math.sin(angle * 2 + t * 3)) ** 6 + 0.6 * hop(k, 0, 1); c.copy(a); if (k <= 0) { q1.setFromAxisAngle(SKY, -angle - Math.PI / 2); big *= ramp(t, 0, 0.7) }
          }
          if (f.hole && t > BREACH + 0.4 && t < WHOLE + 0.4) {
            const swallowed = part(t, GULP - 0.42 + 0.3 * f.d, GULP - 0.05 + 0.25 * f.d), out = part(t, BLOW + 0.85 * f.d, BLOW + 0.75 + 0.85 * f.d)
            if (t < BLOW) { c.lerp(mouth, swallowed * swallowed); turn += swallowed * 4; if (swallowed >= 1) big = 0 }
            else if (out <= 0) big = 0
            else if (out < 1) { b.copy(blowhole).lerp(c, smooth(out)); b.y += s * 0.75 * hop(out, 0, 1); b.addScaledVector(name.right, Math.sin(f.a) * s * 0.3 * hop(out, 0, 1)); c.copy(b); turn = f.way + (1 - out) * 7; flash = 1 }
          }
          // Light runs through them all when they are done, twice: once before lunch and once after.
          for (const [at, much] of [[WRITTEN, 1.1], [WRITTEN + 0.8, 0.6], [WHOLE, 1.3], [WHOLE + 0.8, 0.9], [WHOLE + 1.6, 0.6]]) flash += much * Math.exp(-(((t - at) * 7 - (f.x + 2.4)) ** 2) * 1.6)
          if (k >= 1) flash += 0.16 * Math.sin(t * 3 + f.x * 4 + i * 0.7)
          // The tail comes down, and the whole word loses its grip.
          const drop = part(t, SLAP + 0.02 + 0.14 * Math.abs(f.x - 1.15) + 0.12 * f.d, SLAP + 1.2); if (drop > 0) { const g = Math.max(0, t - (SLAP + 0.02 + 0.14 * Math.abs(f.x - 1.15) + 0.12 * f.d)); lift = -15 * g * g; turn = lerp(turn, -Math.PI / 2, Math.min(1, g * 3)); c.y += lift; if (c.y < 0) big = 0 }
          if (k > 0) { q1.setFromAxisAngle(front, turn + 0.16 * Math.sin(t * 11 + i)); q1.premultiply(q2.setFromAxisAngle(SKY, name.yaw)); q1.multiply(q2.setFromAxisAngle(ex.set(1, 0, 0), 0.5 * Math.sin(t * 2.2 + i))) }
          fish.setMatrixAt(i, basis.compose(c, q1, one.setScalar(Math.max(0.0001, big)))); const v = 0.42 + 0.62 * flash; fish.setColorAt(i, white.setRGB(v * 0.84, v * 0.94, v * 1.06))
        }
        fish.instanceMatrix.needsUpdate = true; if (fish.instanceColor) fish.instanceColor.needsUpdate = true

        // The people in the boat have paid for this.
        const wow = hold(t, WRITTEN - 0.4, WRITTEN, 9.4, 9.8) + hold(t, BREACH + 0.1, BREACH + 0.4, SPLASH, SPLASH + 0.3) + hold(t, WHOLE - 0.4, WHOLE, SLAP + 0.6, END), wave = 1.1 * Math.max(0, 1 - Math.abs(t - SPLASH - 0.55) / 0.9) * Math.sin((t - SPLASH) * 7)
        tub.position.copy(low).addScaledVector(right, -s * 1.55).addScaledVector(front, 4.6); tub.position.y = 0.05 + 0.5 * Math.abs(wave) + 0.05 * Math.sin(t * 1.7); tub.rotation.set(0.35 * wave, name.yaw + 0.35, 0.3 * wave + 0.03 * Math.sin(t * 1.3), 'YXZ'); tub.scale.setScalar(2.5 * fits)
        guests.forEach(({ d, arms }, i) => { d.position.y = 0.22 + 0.09 * wow * Math.abs(Math.sin(t * 8 + i)); d.rotation.y = 0.9 + Math.PI * 0.5 * hold(t, 13, 13.2, 13.6, 13.9) * (i % 2 ? 1 : -1) * 0.5; arms.forEach((m, k) => (m.rotation.x = -0.4 - 2.3 * Math.min(1, wow) * (k || i % 2 ? 1 : 0.3) - 0.3 * Math.sin(t * 9 + i + k) * wow)) })
        lunch.forEach((g) => { g.visible = t > WHOLE - 0.3; const k = part(t, WHOLE - 0.3, WHOLE + 0.2); g.position.set(0.02, 0.58 + 1.6 * (1 - k * k), 0); g.rotation.set(0, 0.6, 0.3 * Math.sin(t * 22) * k); g.scale.setScalar(pop(1)) })
        sea.time.value = t; sea.front.value.set(front.x, front.z); sea.color.value.setRGB(0.85, 0.72, 0.9); sea.power.value = 0.55 * hold(t, 0.3, 2, SLAP + 0.4, END)
      },
    }
  },
})
