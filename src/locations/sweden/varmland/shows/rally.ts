import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, mould, onLand, pen, steer } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { rallyCar } from '../models'
import { NAME, OPEN_D, along, county, floor, freeze, phone, quiet, reach, repaint, spread, worker } from '../stage'

export const title = 'The rally car and the snowman'
const AT: [number, number] = [-1.75, -6.17], DEEP = 0.02, K = 0.74

export default defineFinale({
  text: 'In 1990 the great winter rally in Värmland had to be called off, because there was no winter. The gravel roads had not frozen, and without frost in the ground they would not have held for the cars. From then on it was driven further north in the county.',
  source: 'https://sv.wikipedia.org/wiki/Svenska_rallyt',

  // Children look at the sky, and winter comes down over the whole county. They have built a snowman by the road, in a very bad place. A car takes off from the crest, comes up the real road through the forest and writes the name with its tyres, until the last bend. Out of the drift comes a car with a carrot for a nose.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, START = 2.7, GO = 5.5, DONE = 12.9, CRASH = 13.3, DIG = 14.0, OUT = 15.6, AWAY = 16.8, END = 19.4, clock = { value: 0 }, snowed = { value: 0 }
    quiet(stage, -5.6, 4.5, -9, -0.4, stage.target('crest'))
    const top = (x: number, z: number) => floor(x, z) + DEEP, name = onLand(stage, NAME, (x, z) => top(x, z) + 0.03, { at: AT, wide: 5.5, own: OPEN_D }), S = name.size, line = pen(name.strokes, 0.42), at = (x: number, y: number) => name.put(x, y, 0, V())
    // ---------- the way there: over Colin’s Crest, up the real road, and off it ----------
    const road = ground().way('e45'), crest = ground().spot('crest'), JUMP = V(crest.x - 0.3, crest.y + 0.24, crest.z), turnoff = [[-0.7, -4.85], [-1.9, -5.12], [-3.4, -5.2], [-4.6, -5.25], [-5.0, -5.75], [-4.85, -6.4]].map(([x, z]) => V(x, 0, z)), bit = (a: number, b: number) => road.pts.filter((p) => p.z < a && p.z > b && p.x < 3).filter((_, i) => i % 6 === 0).map((p) => V(p.x, 0, p.z)), first = at(line.at(0).x, line.at(0).y)
    const route = new T.CatmullRomCurve3([...bit(-3.4, -4.35), ...turnoff, V(first.x - 0.08, 0, first.z - 0.25), first.clone()], false, 'centripetal'), runup = V(crest.x + 1.15, crest.y + 0.05, crest.z), landing = route.getPointAt(0), LEAP = START + 0.55, LANDED = LEAP + 0.6
    const ice = new T.MeshStandardMaterial({ roughness: 0.45 }), BLUE = new T.Color('#2f6a8c'), FROZEN = new T.Color('#a9c9dc'); freeze(stage, ice)
    const flakes = crowd(root, new T.SphereGeometry(0.018, 5, 4), 420, new T.MeshBasicMaterial({ color: '#ffffff' }))

    // ---------- the tracks: two tyres, and what they throw to the side ----------
    const tyre = new T.MeshStandardMaterial({ color: '#33415c', roughness: 0.8, side: T.DoubleSide }), track = band(root, name.strokes, line.starts, tyre, { half: 0.088, z: 0.012, put: (x, y, z) => name.put(x, y, z) })
    const lumps = along(name.strokes, line.starts, 0.05).flatMap((d, i) => [-1, 1].map((o) => { const off = o * (0.145 + 0.025 * dice(i, o + 3)); return { p: at(d.x - Math.sin(d.turn) * off, d.y + Math.cos(d.turn) * off), at: d.at, big: 0.4 + 0.35 * dice(i, o + 7) } })), bank = crowd(root, new T.IcosahedronGeometry(0.052, 0), lumps.length, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }))

    // ---------- the car ----------
    const car = kit.live(root), body = rallyCar(kit, car, '#e8542c', '#ffd23a', '7'), LONG = 0.98; body.scale.setScalar(LONG)
    const cone = new T.ConeGeometry(0.42, 1.5, 20, 6, true).translate(0, -0.75, 0).rotateZ(Math.PI / 2), fade = new Float32Array(cone.attributes.position.count * 3); for (let i = 0; i < fade.length / 3; i++) fade.fill((1 - cone.attributes.position.getX(i) / 1.5) ** 1.4, i * 3, i * 3 + 3); cone.setAttribute('color', new T.BufferAttribute(fade, 3))
    const beam = new T.Mesh(cone, new T.MeshBasicMaterial({ color: '#fff0b8', vertexColors: true, transparent: true, opacity: 0.26, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); beam.position.set(0.14, 0.08, 0); beam.scale.set(0.8, 0.42, 0.8); beam.userData.keep = beam.userData.live = beam.userData.ghost = true; car.add(beam)
    const glare = kit.halo(car, '#fff0b8', 0.7, 0.17, 0.09, 0, { always: true, strength: 0.75 }), red = kit.halo(car, '#ff3b2a', 0.32, -0.17, 0.08, 0, { always: true, strength: 0.8 }), dressed = kit.live(car)

    // ---------- the snowman, who will lend out his things ----------
    const last = at(line.at(line.long).x, line.at(line.long).y), dir = V(-0.62, 0, 0.79), man0 = last.clone().addScaledVector(dir, 0.5); man0.y = top(man0.x, man0.z)
    const man = kit.live(root); man.position.copy(man0); man.scale.setScalar(K); man.rotation.y = 0.15; const lump = [[0.15, 0.12], [0.11, 0.32], [0.08, 0.47]].map(([r, y]) => { const q = kit.live(man, 0, y, 0); kit.ball(q, '#ffffff', r, 0, 0, 0); return q }), bits = kit.live(man); for (const s of [-1, 1]) { kit.ball(bits, '#1d1a20', 0.013, s * 0.03, 0.495, 0.072); kit.rod(bits, '#6b4a35', [s * 0.09, 0.34, 0], [s * 0.27, 0.42, 0.03], 0.011) } for (let i = 0; i < 3; i++) kit.ball(bits, '#1d1a20', 0.012, 0, 0.27 + i * 0.05, 0.108)
    const things = (p: T.Object3D) => { const hat = kit.live(p), nose = kit.live(p), scarf = kit.live(p); kit.disk(hat, '#24262f', 0.105, 0.016); kit.disk(hat, '#24262f', 0.066, 0.12, 0, 0, 0, 0.062); kit.disk(hat, '#d8402f', 0.068, 0.024, 0, 0.018, 0, 0.068); const c = kit.cone(nose, '#f08a2c', 0.022, 0.13, 0, 0, 0, 8); c.rotation.x = Math.PI / 2; const r = kit.ring(scarf, '#3f9a5c', 0.078, 0.022); r.rotation.x = Math.PI / 2; kit.box(scarf, '#3f9a5c', 0.045, 0.16, 0.02, 0.05, -0.15, 0.085); return { hat, nose, scarf } }, his = things(bits), its = things(dressed)
    his.hat.position.set(0, 0.535, 0); his.nose.position.set(0, 0.47, 0.07); his.scarf.position.set(0, 0.405, 0)
    dressed.scale.setScalar(LONG / 1.08); its.hat.position.set(-0.04, 0.165, 0); its.hat.scale.setScalar(1.15); its.hat.rotation.z = 0.12; its.nose.position.set(0.17, 0.07, 0); its.nose.rotation.y = Math.PI / 2; its.nose.scale.setScalar(1.25); its.scarf.position.set(0.05, 0.1, 0); its.scarf.rotation.z = 0.1; its.scarf.scale.set(1.15, 1, 1.2)
    // The forest makes room for the car and for the name.
    const map = county(stage), way = Array.from({ length: 140 }, (_, i): [number, number, number] => { const p = route.getPointAt(i / 139); return [p.x, p.z, 0] }), close = reach([...spread(name.strokes, (x, y) => name.put(x, y), () => 0), ...way.filter((p) => p[1] < -4.4)], 0.7), drive = reach(way, 0.7)
    repaint(stage, map, clock, { everything: true, uniforms: { snowed }, gone: map.aside((x, z) => (close(x, z).far < 0.36 || close(x, z - 0.25).far < 0.2 || Math.hypot(x - man0.x, z - man0.z - 0.25) < 0.75 || drive(x, z).far < 0.16 ? 0.2 : -1)), head: 'uniform float snowed;', color: `
      float k=clamp((snowed*50.-(w.z+22.))*.22+nn(w.xz*.7)*1.4-.7,0.,1.),grain=nn(w.xz*9.+w.y*5.),lies=smoothstep(.06,.62,up+.25*(grain-.5));
      if(kind==1.&&c.r>.4)c=mix(c,vec3(.2,.13,.09),k*.75);
      c=mix(c,vec3(.8,.87,.95)*(.93+.1*grain),k*lies*(kind==4.?.72:.96));` })
    const drift = kit.live(root); drift.position.copy(man0); drift.position.y -= 0.03; const pile = kit.live(drift); pile.scale.setScalar(K); for (const [x, z, r] of [[0, 0, 0.36], [0.26, 0.05, 0.24], [-0.26, 0.09, 0.26], [0.05, 0.24, 0.25], [-0.02, -0.2, 0.22]]) kit.ball(pile, '#f7fafd', r, x, 0, z, r * 0.72)

    // ---------- those who came to watch ----------
    const kids = [['#f2c230', -0.36, 0.12, 0.44], ['#3f8fd0', 0.36, 0.14, 0.38], ['#e2689a', 0.5, -0.12, 0.34]].map(([c, x, z, s]) => { const g = worker(kit, root, c as string, { scarf: ['#c8402f', '#ffffff', '#4f8f3f'][(x as number) < 0 ? 0 : (z as number) > 0 ? 1 : 2] }, (s as number) * 0.95); g.position.set(man0.x + (x as number) * K, 0, man0.z + (z as number) * K); g.position.y = top(g.position.x, g.position.z); return g })
    const COATS = ['#c8402f', '#3f78b5', '#f2c230', '#4f8f5a', '#e07a2c', '#8a5aa8', '#e8e6de', '#2f9aa0'], fans = COATS.map((c, k) => crowd(root, mould((g) => { const d = doll(kit, g, c, { scarf: COATS[(k * 3 + 2) % 8], trousers: '#2b2f3a' }); for (const s of [-1, 1]) limb(kit, d, c, s).rotation.set(-0.5, 0, s * 0.5) }), 8)), seats = Array.from({ length: 8 * 8 }, (_, i) => { const up = i % 7 < 4, x = AT[0] - 2.7 + 5.4 * dice(i, 1), z = AT[1] + (up ? -0.85 - 0.5 * dice(i, 2) : 1.0 + 0.35 * dice(i, 2)); return { p: V(x, top(x, z), z), skip: !up && Math.abs(x - man0.x) < 1.0, size: 0.4 + 0.08 * dice(i, 3), up } })
    const fires = [[-3.5, -0.95], [-0.9, -1.15], [1.7, -1.05], [-2.2, 1.42], [0.6, 1.45], [4.1, 0.1]].map(([dx, dz], i) => { const x = AT[0] + dx * 0.68, z = AT[1] + dz * (dz < 0 ? 0.8 : 0.72), g = kit.live(root, x, top(x, z), z); g.scale.setScalar(K); for (const a of [0, 1.05, 2.1]) kit.rod(g, '#5a4032', [-0.13 * Math.cos(a), 0.02, -0.13 * Math.sin(a)], [0.13 * Math.cos(a), 0.04, 0.13 * Math.sin(a)], 0.022); const f = kit.live(g, 0, 0.03, 0); kit.cone(f, kit.lit('#ff8a2c'), 0.075, 0.24, 0, 0, 0, 7); kit.cone(f, kit.lit('#ffd76a'), 0.045, 0.16, 0.01, 0, 0.03, 7); kit.halo(g, '#ff9a3c', 1.7, 0, 0.16, 0, { always: true, strength: 0.6 }); return { f, i } })
    const crew = ['#e8542c', '#3f78b5', '#4f8f5a', '#f2c230'].map((c, i) => { const g = worker(kit, root, c, { scarf: ['#ffffff', '#c8402f', '#f2c230', '#3f78b5'][i], trousers: '#2b2f3a' }, 0.5), spade = kit.live(g, 0.0, 0.24, 0.15); kit.rod(spade, '#b98a58', [0, 0.22, -0.06], [0, -0.16, 0.1], 0.013); const b = kit.box(spade, '#c9d2d8', 0.12, 0.14, 0.015, 0, -0.28, 0.14); b.rotation.x = -0.35; const a = (i / 4) * Math.PI * 2 + 0.8, home = V(man0.x + Math.cos(a) * 0.55 * K, 0, man0.z + Math.sin(a) * 0.46 * K); home.y = top(home.x, home.z); const from = V(home.x + (Math.cos(a) > 0 ? 0.7 : -1.2), 0, man0.z + 0.35 + Math.sin(a) * 0.4); return { g, spade, home, from, i } })

    const p = V(), q = new T.Quaternion(), w = V(), a = V(), b = V(), UP = V(0, 1, 0)
    /** Slower in the letters, faster through the air, and never still. */
    const far = (t: number) => { const k = part(t, GO, DONE); return line.long * (k < 0.06 ? (k * k) / 0.12 : k - 0.03) / 0.97 }
    const nib = V(), pose = (t: number, o = V()) => {
      if (t < LEAP) return o.lerpVectors(runup, JUMP, part(t, START, LEAP) ** 1.6)
      if (t < LANDED) { const k = part(t, LEAP, LANDED); o.lerpVectors(JUMP, landing, k); o.y = lerp(JUMP.y, top(landing.x, landing.z) + 0.03, k) + 0.55 * hop(k, 0, 1); return o }
      if (t < GO) { route.getPointAt(part(t, LANDED, GO), o); return o.setY(top(o.x, o.z) + 0.03) }
      line.at(far(t), nib); name.put(nib.x, nib.y, 0, o); o.y += nib.z * S * 0.62; return o
    }
    const hops = line.starts.slice(1).flatMap((s, i) => { const from = line.starts[i] + name.strokes[i].long; return s - from > 0.3 ? [{ from, to: s, big: s - from }] : [] }), when = (d: number) => { let t = GO; while (far(t) < d && t < DONE) t += 0.02; return t }, flights = hops.map((h) => ({ t: when(h.from), land: when(h.to), big: h.big }))
    const mid: [number, number, number] = [AT[0] + 0.3, 0.6, AT[1] + 0.9], start: [number, number, number] = [man0.x - 0.2, man0.y + 0.2, man0.z + 0.15], close0: [number, number, number] = [man0.x + 0.05, man0.y + 0.25, man0.z], RIFF = [40, 40, 43, 40, 45, 45, 43, 38, 40, 40, 43, 47, 45, 43, 38, 40]
    return {
      seconds: END,
      cues: [
        [0.05, () => sound.hiss({ from: 500, to: 900, dur: 2.2, vol: 0.05 })], [0.5, () => sound.tune('79:.5 76:.5 79:.5 76:.5 81:.5 79:1', { bpm: 230, voice: 'glass', vol: 0.06 })], [START - 1.1, () => sound.glide(70, 150, { dur: 1.1, type: 'sawtooth', vol: 0.045 })], [LEAP, () => { sound.glide(230, 340, { dur: 0.6, type: 'sawtooth', vol: 0.05 }); sparks.burst(JUMP, { n: 24, colors: ['#ffffff', '#dfeaf6'], up: 1.4, speed: 0.9, size: 0.03 }) }], [LANDED, () => { sound.note(33, { voice: 'wood', dur: 0.2, vol: 0.28 }); sound.hiss({ from: 1800, to: 500, dur: 0.4, vol: 0.14 }) }], [LANDED + 0.1, () => sound.glide(120, 270, { dur: GO - LANDED - 0.2, type: 'sawtooth', vol: 0.045 })], ...beat(0.7, 0.42, 3, (i) => sound.note(60 + i * 4, { voice: 'wood', dur: 0.08, vol: 0.14 })),
        ...flights.flatMap(({ t, land, big }, i): Cue[] => [[t - 0.75, () => sound.glide(95 + (i % 3) * 12, 230 + (i % 3) * 25, { dur: 0.75, type: 'sawtooth', vol: 0.06 })], [t, () => sound.glide(240, 330, { dur: land - t, type: 'sawtooth', vol: 0.03 })], [land, () => { if (big > 0.4) { sound.note(33, { voice: 'wood', dur: 0.2, vol: 0.26 }); sound.hiss({ from: 1800, to: 500, dur: 0.35, vol: 0.13 }) } }]]),
        ...beat(GO, 0.2625, 28, (i) => { sound.note(RIFF[i % 16], { voice: 'brass', dur: 0.2, vol: 0.07 }); if (i % 2) sound.hiss({ from: 5000, to: 3600, dur: 0.07, vol: 0.05 }); if (i % 4 === 2) sound.note(48, { voice: 'wood', dur: 0.08, vol: 0.14 }) }), ...beat(GO + 0.6, 1.05, 7, () => sound.hiss({ from: 1100, to: 1700, dur: 0.6, vol: 0.05 })),
        [DONE - 0.1, () => { sound.glide(1500, 900, { dur: 0.5, type: 'triangle', vol: 0.05 }); sound.glide(260, 420, { dur: 0.4, vol: 0.05 }) }], [CRASH, () => { sound.hiss({ from: 700, to: 180, dur: 0.9, vol: 0.32 }); sound.note(31, { voice: 'wood', dur: 0.5, vol: 0.32 }); sparks.burst(man0.clone().add(V(0, 0.2, 0)), { n: 110, colors: ['#ffffff', '#dfeaf6'], up: 2.4, speed: 1.3, size: 0.032 }) }],
        [CRASH + 0.55, () => sound.note(52, { voice: 'bell', dur: 0.6, vol: 0.06 })], ...beat(DIG, 0.23, 6, (i) => { sound.hiss({ from: 1600, to: 2600, dur: 0.16, vol: 0.12 }); sparks.burst(man0.clone().add(V(i % 2 ? 0.3 : -0.3, 0.25, 0.1)), { n: 9, colors: ['#ffffff', '#dfeaf6'], up: 1.9, speed: 0.8, size: 0.026 }) }),
        [OUT - 0.2, () => sound.glide(80, 260, { dur: 0.6, type: 'sawtooth', vol: 0.07 })], [OUT + 0.5, () => { sound.note(69, { voice: 'brass', dur: 0.12, vol: 0.1 }); sound.note(69, { voice: 'brass', dur: 0.3, vol: 0.1, delay: 0.2 }); sound.note(73, { voice: 'brass', dur: 0.12, vol: 0.08 }); sound.note(73, { voice: 'brass', dur: 0.3, vol: 0.08, delay: 0.2 }) }],
        [OUT + 1.0, () => { perform('crest'); sound.tune('64:.5 68:.5 71:.5 76:1 71:.5 76:2', { bpm: 240, voice: 'brass', vol: 0.085 }); sound.hiss({ from: 1000, to: 1700, dur: 1.4, vol: 0.12 }) }], [AWAY, () => sound.glide(90, 280, { dur: 1.4, type: 'sawtooth', vol: 0.055 })], chord(sound, AWAY + 0.3, [40, 52, 56, 59, 64], { dur: 2.4 }),
      ],
      shots: phone([
        { at: 0, turn: -6, pitch: 32, near: 0.13, target: start }, { at: 1.8, turn: -6, pitch: 33, near: 0.135, target: start }, { at: START + 0.2, turn: -5, pitch: 40, near: 0.22, target: [0.2, 0.6, -4.0] }, { at: LANDED + 0.4, turn: -5, pitch: 44, near: 0.22, target: [-0.6, 0.6, -4.7] },
        { at: 7.0, turn: -4, pitch: 48, near: 0.2, target: mid }, { at: DONE - 0.5, turn: -3, pitch: 48, near: 0.2, target: mid }, { at: CRASH + 0.5, turn: 2, pitch: 31, near: 0.09, target: close0 }, { at: AWAY - 0.1, turn: 5, pitch: 31, near: 0.086, target: close0 }, { at: AWAY + 1.3, turn: -3, pitch: 44, near: 0.24, target: [-1.0, 0.6, -4.7] }, { at: END, turn: -4, pitch: 40, near: 0.36, target: [-0.2, 0.6, -3.2] },
      ]),
      light: (t) => { const k = hold(t, 0, 0.9, END, END + 1); return { night: 0.42 * k * ramp(t, 0.3, 2.4), sky: ['#4a62a0', '#f0b7a8'], sun: '#ffd0b0', much: 0.75 * k } },
      play(t) {
        clock.value = t; snowed.value = ramp(t, 0.15, 3.2); ice.color.lerpColors(BLUE, FROZEN, ramp(t, 0.6, 2.4)); lump.forEach((q, i) => q.scale.setScalar(Math.max(0.01, pop(part(t, 0.7 + i * 0.42, 1.0 + i * 0.42))))); bits.visible = t > 2.0
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.12 + 0.05 * dice(i, 2))) % 1; p.set(-7 + 13 * dice(i, 3) + 0.25 * Math.sin(t + i), 0.6 + 3 * (1 - k), -10 + 11 * dice(i, 4)); flakes.put(i, p, q.identity(), ramp(t, 0.1, 1) * (1 - ramp(t, DONE - 2, DONE))) } flakes.send()
        const d = far(t), written = t < GO ? -1 : t > DONE ? line.long + 1 : d; track.shown(written)
        lumps.forEach(({ p: at0, at: s, big }, i) => { const k = part(t < GO ? -1 : d, s, s + 0.35); p.copy(at0); p.y += 0.16 * hop(k, 0, 1) + 0.01; bank.put(i, p, q.setFromAxisAngle(UP, i), big * pop(k) * (k > 0 ? 1 : 0)) }); bank.send()

        // Along the pen, through the air between the letters, and once too far.
        const dt = 0.05, over = part(t, DONE, CRASH), stuck = t >= CRASH, out = ramp(t, OUT, OUT + 0.35), gone = part(t, AWAY, END)
        pose(Math.min(t, DONE), p); pose(Math.min(t, DONE) - dt, a); w.subVectors(p, a); if (w.lengthSq() < 1e-6) w.copy(dir)
        if (over > 0) { p.lerpVectors(last, man0, over ** 1.2 * 0.9); p.y = top(p.x, p.z) + 0.1 * hop(over, 0, 1); w.copy(dir) }
        if (stuck) { b.copy(man0).addScaledVector(dir, 0.02); b.y = man0.y + 0.15; p.copy(man0).addScaledVector(dir, -0.02); p.y = lerp(b.y, man0.y + 0.05, out) + 0.3 * hop(t, OUT, OUT + 0.5) }
        let slide = 0
        if (t < GO) { a.copy(p); pose(Math.max(START, t - dt), b); w.subVectors(p, b); if (w.lengthSq() < 1e-6) w.set(-1, 0, 0) }
        if (t < DONE && t > GO && a.y - p.y < 0.03) { line.way(d - 0.1, 0.05, a); line.way(d + 0.12, 0.05, b); slide = Math.max(-0.75, Math.min(0.75, (b.x * a.y - b.y * a.x) * 0.9)) }
        steer(car.quaternion, w); if (over > 0 && !stuck) slide = 1.3 * over
        car.rotateY(-slide); if (stuck) { car.quaternion.setFromEuler(new T.Euler(0, lerp(-0.6, -2.55, ramp(t, OUT, OUT + 0.45)), lerp(-1.02, 0, out), 'YXZ')) }
        if (gone > 0) { const run = new T.CatmullRomCurve3([V(man0.x, 0, man0.z), V(man0.x - 0.6, 0, man0.z + 0.04), V(AT[0] - 0.8, 0, AT[1] + 0.68), V(AT[0] - 2.9, 0, AT[1] + 0.66)]), k = gone * gone * 0.6 + gone * 0.4; run.getPoint(k, p); run.getTangent(k, w); p.y = top(p.x, p.z) + 0.03 * Math.abs(Math.sin(t * 9)); steer(q, w); car.quaternion.slerp(q, ramp(gone, 0, 0.12)) }
        car.position.copy(p); car.visible = t > START - 1.2; body.spin((t < GO ? t * 25 : d * 9) + (stuck ? (t < OUT ? Math.max(0, 1.2 - (t - CRASH)) * -30 : t * 20) : 0)); beam.visible = !stuck || out > 0.9; glare.visible = beam.visible; red.visible = true; dressed.visible = t > OUT - 0.1


        // The snowman never knew.
        man.visible = !stuck; man.rotation.z = 0.02 * Math.sin(t * 2); const dug = ramp(t, DIG, OUT + 0.2); drift.visible = stuck && dug < 0.97; drift.scale.set(1 + 0.15 * dug, Math.max(0.02, (0.9 + 0.1 * pop(part(t, CRASH, CRASH + 0.4))) * (1 - 0.8 * dug)), 1 + 0.15 * dug)
        kids.forEach((g, i) => { const flee = ramp(t, DONE - 0.7, CRASH), s = i ? 1 : -1, x = man0.x + [-0.36, 0.36, 0.5][i] * K + s * 0.4 * flee, z = man0.z + [0.12, 0.14, -0.12][i] * K + 0.09 * flee; g.position.set(x, top(x, z) + 0.12 * Math.abs(Math.sin(t * 7 + i * 2)) * (hold(t, 0, 0.1, GO - 0.6, GO) * 0.5 + hold(t, DONE - 0.8, DONE - 0.6, CRASH, CRASH + 0.1) + ramp(t, OUT + 0.6, OUT + 0.9)), z); g.rotation.y = lerp(s * -1.3, s * -1.3 - s * 0.5, flee); const pat = hold(t, 0.7, 0.8, 2.0, 2.3), joy = ramp(t, OUT + 0.6, OUT + 0.9), shock = hold(t, CRASH, CRASH + 0.15, OUT, OUT + 0.4); g.arms.forEach((m, k) => m.rotation.set(-1.4 * pat + 0.35 * pat * Math.sin(t * 13 + k * 2 + i) - 2.5 * joy - 2.3 * shock, 0, (k ? 1 : -1) * (0.15 + 0.3 * joy - 0.35 * shock))) })
        crew.forEach(({ g, home, from, i }) => { const k = ramp(t, CRASH + 0.25 + i * 0.08, DIG - 0.05 + i * 0.08), back = ramp(t, OUT - 0.25, OUT + 0.15), dig = hold(t, DIG, DIG + 0.15, OUT - 0.3, OUT - 0.1); g.visible = t > CRASH + 0.2; p.lerpVectors(from, home, k); const s = p.x > man0.x ? 1 : -1; p.x += s * 0.3 * back; p.z += 0.07 * back; p.y = top(p.x, p.z) + 0.09 * Math.abs(Math.sin(t * 12 + i)) * (1 - ramp(k, 0.95, 1)) + 0.13 * Math.abs(Math.sin(t * 7 + i)) * ramp(t, OUT + 0.5, OUT + 0.8); g.position.copy(p); g.rotation.set(0.45 * dig * (0.5 + 0.5 * Math.sin(t * 13.6 + i * 1.6)), Math.atan2(man0.x - p.x, man0.z - p.z), 0, 'YXZ'); const joy = ramp(t, OUT + 0.4, OUT + 0.7); g.arms.forEach((m, j) => m.rotation.set(-1.05 - 0.3 * dig * Math.sin(t * 13.6 + i * 1.6) - (j ? 0 : 1.5 * joy), 0, (j ? -1 : 1) * 0.35 * (1 - joy))) })
        // Everybody hops when it flies past.
        const here = car.position; seats.forEach(({ p: s, skip, size, up }, i) => { const near = t > GO - 0.5 && t < CRASH ? Math.max(0, 1 - Math.abs(here.x - s.x) / 1.1) : 0, joy = Math.max(near, ramp(t, OUT + 0.5, OUT + 1)); p.copy(s); p.y += 0.12 * joy * Math.abs(Math.sin(t * 8 + i * 1.3)); const look = Math.atan2(here.x - s.x, here.z - s.z); fans[i % 8].put(Math.floor(i / 8), p, q.setFromAxisAngle(UP, t < GO - 0.6 ? (up ? 0 : Math.PI) + dice(i) - 0.5 : look), skip ? 0 : size) }); fans.forEach((f) => f.send())
        fires.forEach(({ f, i }) => { f.scale.set(1 + 0.12 * Math.sin(t * 13 + i), 1 + 0.22 * Math.sin(t * 17 + i * 2), 1); f.rotation.y = t * 2 })
      },
    }
  },
})
