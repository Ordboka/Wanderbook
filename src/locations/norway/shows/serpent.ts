import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, ground, mould } from '@/engine/stagecraft'
import type { Kit } from '@/engine/kit'
import { cast, type Who } from '../cast'
import { COAST, TAU, banner, clear, drums, isTall, land, score, sea, seaward, views } from '../stage'

export const title = 'What does a sea serpent eat?'

/** Who stands on the shore, in units along the coast, with what they brought. */
const MENU: [Who, (kit: Kit, g: T.Group) => void][] = [
  ['agder', (k, g) => { for (let i = 0; i < 5; i++) k.ball(g, '#e0322f', 0.1, 0.13 * Math.cos(i * 1.3), 0.1 * (i % 2), 0.13 * Math.sin(i * 1.3)); k.cone(g, '#3f8f4a', 0.06, 0.06, 0, 0.18, 0, 5) }],
  ['rogaland', (k, g) => { k.ball(g, '#d8432f', 0.15); for (const s of [-1, 1]) k.ball(g, '#d8432f', 0.08, 0.1, 0, s * 0.2, 0.05) }],
  ['telemark', (k, g) => { k.disk(g, '#fbf8f0', 0.2, 0.05, 0, 0, 0, 0.22, 16); for (let i = 0; i < 6; i++) k.ball(g, '#c98a4a', 0.05, 0.1 * Math.cos(i), 0.07, 0.1 * Math.sin(i)) }],
  ['vestfold', (k, g) => { k.cone(g, '#d9a05a', 0.11, 0.26, 0, -0.1, 0, 8).rotation.x = Math.PI; k.ball(g, '#fff6e6', 0.12, 0, 0.18, 0); k.ball(g, '#f2a0b8', 0.09, 0, 0.29, 0) }],
  ['ostfold', (k, g) => { k.disk(g, '#c98a4a', 0.24, 0.07, 0, 0, 0, 0.22, 14); k.disk(g, '#f2c94a', 0.18, 0.02, 0, 0.07, 0, 0.18, 14) }],
  ['vestland', (k, g) => { for (let i = 0; i < 6; i++) k.ball(g, '#d9a05a', 0.09, 0.12 * Math.cos(i), 0.03, 0.12 * Math.sin(i)); k.ball(g, '#7a4a26', 0.08, 0, 0.07, 0) }],
  ['oslo', (k, g) => { k.ball(g, '#e8c98a', 0.22, 0, 0, 0, 0.07, 0.11); k.ball(g, '#b8442f', 0.26, 0, 0.05, 0, 0.05, 0.05) }],
  ['akershus', (k, g) => { for (let i = 0; i < 4; i++) k.ball(g, '#d9b46a', 0.11, 0.12 * Math.cos(i * 1.6), 0.05 * (i % 2), 0.12 * Math.sin(i * 1.6), 0.08) }],
  ['buskerud', (k, g) => { for (let i = 0; i < 5; i++) k.disk(g, '#e8c98a', 0.2 - i * 0.005, 0.025, 0, i * 0.032, 0, 0.2, 14) }],
  ['more-romsdal', (k, g) => { k.cut(g, '#f0e2b8', [[-0.3, 0], [0, 0.17], [0.28, 0.05], [0.28, -0.05], [0, -0.17]], 0.03) }],
  ['innlandet', (k, g) => { k.box(g, '#b5733a', 0.34, 0.17, 0.2); k.box(g, '#c23a2c', 0.345, 0.07, 0.205, 0, 0.05, 0) }],
  ['trondelag', (k, g) => { k.ball(g, '#f28a6a', 0.3, 0, 0, 0, 0.1, 0.07); k.cone(g, '#f28a6a', 0.1, 0.13, -0.34, 0, 0, 4).rotation.z = -Math.PI / 2 }],
  ['nordland', (k, g) => { k.ball(g, '#8d9a6b', 0.32, 0, 0, 0, 0.13, 0.1); k.cone(g, '#8d9a6b', 0.12, 0.16, -0.36, 0, 0, 4).rotation.z = -Math.PI / 2 }],
  ['troms', (k, g) => { k.disk(g, '#f4f8fa', 0.26, 0.03, 0, 0, 0, 0.26, 16); k.box(g, '#e6e9d8', 0.24, 0.12, 0.17, 0, 0.03, 0); k.box(g, '#dfe4c8', 0.13, 0.08, 0.12, 0.03, 0.14, 0.01) }],
  ['finnmark', (k, g) => { k.ball(g, '#c9472f', 0.16, 0, 0, 0, 0.09, 0.12); for (let i = 0; i < 6; i++) k.rod(g, '#e0623f', [0.08, 0, 0], [0.34 * Math.cos(i * 1.05), 0.04, 0.34 * Math.sin(i * 1.05)], 0.025) }],
]
const BAD = 13, UPS = [-7.6, -6.7, -5.9, -5.1, -4.3, -3.5, -2.7, -1.9, -1.1, -0.3, 0.5, 1.4, 3.6, 9.6, 6.6], SKIN = '#2f8f7a', DARK = '#1f6a60', BELLY = '#f0d98a'

export default defineFinale({
  text: 'The Midgard Serpent lies in the sea around the whole world and bites its own tail. The god Thor once had it on the hook, with the head of an ox as bait, but the giant in his boat was afraid and cut the line. So it is still out there, and probably hungry.',
  source: 'https://norse-mythology.org/tales/thor-fishing-for-jormungand/',

  // It comes up behind the ferry and is hungry. Every county throws it the best it has, and it swallows everything, until somebody serves lutefisk. That comes back. It is very polite about it: first a burp that ruffles the whole coast, and then a thank-you with its own body, all at once.
  show(stage) {
    const { kit, root, sound, sparks } = stage, tall = isTall(), { floor } = land(), RISE = 1.5, FEED = 4, STEP = 0.43, HMM = FEED + 14 * STEP + 0.5, SPIT = HMM + 1.75, BURP = SPIT + 1.6, DIVE = BURP + 1.3, WORD = DIVE + 1.55, FLAG = WORD + 1, END = FLAG + 5.4, clock = { t: 0 }
    clear(stage, (x, z) => { const [u, v] = seaward(x, z); return v > 1.6 && u > -9.5 && u < 13 && floor(x, z) < 0.6 }, () => clock.t < END - 0.05)
    const HOME = sea(tall ? 1.5 : 2.4, 8.6), YAW = (COAST * Math.PI) / 180, splash = (p: T.Vector3, n = 30, up = 3) => sparks.burst(p, { n, colors: ['#ffffff', '#a9ddec', '#dff4f8'], up, speed: 2.2, size: 0.1, spread: 0.5 })

    // ---------- the serpent: a neck that sways, a head with a mouth, and some of the rest ----------
    const RINGS = 40, SIDES = 14, tube = new T.BufferGeometry(), pos = new Float32Array((RINGS + 1) * (SIDES + 1) * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), ix: number[] = [], c1 = new T.Color(SKIN), c2 = new T.Color(DARK), c3 = new T.Color(BELLY), c4 = new T.Color('#46b08f')
    for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) { const a = (j / SIDES) * TAU; (Math.cos(a) > 0.55 ? c3 : (i + j) % 2 ? c1 : c2).toArray(col, (i * (SIDES + 1) + j) * 3); if (i < RINGS && j < SIDES) { const q = i * (SIDES + 1) + j; ix.push(q, q + 1, q + SIDES + 1, q + 1, q + SIDES + 2, q + SIDES + 1) } }
    tube.setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('normal', new T.BufferAttribute(nor, 3)).setAttribute('color', new T.BufferAttribute(col, 3)).setIndex(ix); const skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: T.DoubleSide }), beast = kit.live(root, HOME.x, 0, HOME.z); beast.rotation.y = YAW; const neck = new T.Mesh(tube, skin); neck.userData.keep = true; neck.castShadow = true; neck.frustumCulled = false; beast.add(neck)
    const head = kit.live(beast), jaw = kit.live(head, 0, -0.12, 0.1); kit.ball(head, SKIN, 0.72, 0, 0.12, 0.15, 0.5, 0.8); kit.ball(head, SKIN, 0.5, 0, 0.08, 0.85, 0.3, 0.55); kit.ball(jaw, BELLY, 0.5, 0, -0.1, 0.62, 0.16, 0.7); kit.ball(jaw, '#d9485a', 0.3, 0, 0.0, 0.62, 0.06, 0.5); for (let i = 0; i < 7; i++) { const a = lerp(-1.2, 1.2, i / 6); kit.cone(head, '#fffaf0', 0.05, 0.16, Math.sin(a) * 0.42, 0.02, 0.85 + 0.44 * Math.cos(a), 5).rotation.x = Math.PI }
    const eyes = [-1, 1].map((s) => { const g = kit.live(head, s * 0.36, 0.5, 0.42); kit.ball(g, '#fffdf4', 0.21); const w = kit.live(g); kit.ball(w, '#1b1820', 0.1, 0, 0.01, 0.14, 0.12, 0.08); const lid = kit.live(g); kit.ball(lid, DARK, 0.225, 0, 0.02, -0.01); return { w, lid } }); for (const s of [-1, 1]) { kit.ball(head, '#1b1820', 0.045, s * 0.13, 0.27, 1.3); kit.cone(head, BELLY, 0.1, 0.5, s * 0.42, 0.5, -0.12, 7).rotation.set(-0.5, 0, -s * 0.35); const fin = kit.cut(head, '#e0703a', [[0, -0.25], [0.55, 0.05], [0.42, 0.18], [0.6, 0.4], [0.3, 0.38], [0.2, 0.55], [0, 0.35]], 0.05, s * 0.6, 0.05, -0.1); fin.scale.x = s; fin.rotation.y = -s * 0.5 }
    for (let i = 0; i < 5; i++) kit.cone(head, '#e0703a', 0.1, 0.34 - i * 0.03, 0, 0.55 - i * 0.05, 0.1 - i * 0.18, 4).rotation.x = -0.4
    const humps = [[-3.4, 0.9, 1], [-5.6, 1.1, 0.75], [3.3, 0.6, 0.9], [5.4, 1.3, 0.62]].map(([u, v, r]) => { const g = kit.live(beast, u, 0, -v); kit.mesh(g, new T.TorusGeometry(1.15, 0.42, 12, 26, Math.PI), SKIN).scale.setScalar(r); for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI, f = kit.cone(g, '#e0703a', 0.13 * r, 0.32 * r, Math.cos(a) * 1.52 * r, Math.sin(a) * 1.52 * r, 0, 4); f.rotation.z = a - Math.PI / 2 } return g })

    // ---------- dinner ----------
    const guests = cast(kit, root, ...MENU.map(([w]) => w)), shore = UPS.map((u) => { let v = 3.6; for (; v > -1; v -= 0.1) { const p = sea(u, v); if (floor(p.x, p.z) > 0.16) break } const p = sea(u, v - 0.12); return p.setY(floor(p.x, p.z)) }), food = MENU.map(([, make]) => { const g = kit.live(root); make(kit, g); return g }), eat = MENU.map((_, i) => (i === BAD ? HMM : FEED + (i > BAD ? i - 1 : i) * STEP))
    const word = ground(stage, 'NORGE', { at: sea(tall ? 0.2 : 0.6, 7.7, 0), wide: tall ? 11.4 : 14, lean: 1, yaw: COAST }), size = word.size, body = kit.live(root)
    // Its body as letters: thick, round, checked, and with the same fins.
    word.strokes.forEach((s) => { const n = Math.max(6, Math.ceil(s.long / 0.05)), sides = 12, P: number[] = [], C: number[] = [], I: number[] = [], up = V(0, 1, 0), d = V(), w = V(), o = V(), at = (k: number) => { const p = s.at(k); return word.put(p.x, p.y, 0) }
      for (let i = 0; i <= n; i++) { const k = i / n, thick = size * 0.095 * (0.5 + 0.5 * Math.min(1, Math.min(k, 1 - k) * 9 + 0.35)); at(k); d.subVectors(at(Math.min(1, k + 0.02)), at(Math.max(0, k - 0.02))).normalize(); w.crossVectors(up, d); const mid = at(k); for (let j = 0; j <= sides; j++) { const a = (j / sides) * TAU; o.copy(mid).addScaledVector(w, Math.cos(a) * thick).addScaledVector(up, Math.sin(a) * thick); P.push(o.x, o.y, o.z); C.push(...(Math.sin(a) > 0.9 ? c3 : (i + j) % 2 ? c4 : c1).toArray()); if (i < n && j < sides) { const q = i * (sides + 1) + j; I.push(q, q + 1, q + sides + 1, q + 1, q + sides + 2, q + sides + 1) } } if (i % 4 === 2) { const f = kit.cone(body, '#e0703a', 0.09, 0.26, mid.x, thick * 0.9, mid.z, 4); f.rotation.y = Math.atan2(-d.z, d.x) } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('color', new T.Float32BufferAttribute(C, 3)).setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, skin); m.userData.keep = true; m.castShadow = true; body.add(m) })
    const pole = kit.live(head, 0, 0, 1.0); kit.rod(pole, '#fbf8f0', [-0.9, -0.02, 0], [1.1, -0.02, 0], 0.055); const up = kit.live(pole, 1.1, 0, 0); kit.rod(up, '#fbf8f0', [0, -0.3, 0], [0, 2.8, 0], 0.05); kit.ball(up, '#e2b04a', 0.1, 0, 2.86, 0); const cloth = banner(up, 2.9); cloth.m.position.set(0.05, 1.7, 0)
    const rings = [0, 1, 2].map(() => { const m = kit.mesh(root, new T.TorusGeometry(1, 0.06, 8, 60), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); m.userData.live = true; return m }), drops = crowd(root, mould((g) => { kit.mesh(g, new T.IcosahedronGeometry(0.09, 0), '#ffffff') }), 90, new T.MeshStandardMaterial({ color: '#e9f8fb', transparent: true, opacity: 0.85 }))
    const NEAR: [number, number, number] = [HOME.x, 3.6, HOME.z], ALL3 = sea(tall ? 0.2 : 0.8, 6.4, 0.4), mouth = V(), p = V(), a = V(), b = V(), t1 = V(), t2 = V(), q = new T.Quaternion(), e = new T.Euler(), curve = new T.CubicBezierCurve3(V(), V(), V(), V()), LAKE = sea(5, -9.5, 0.1)
    const plan = MENU.map((_, i) => ({ go: eat[i] - 0.62, hit: eat[i] }))
    return {
      seconds: END,
      cues: [
        [0.3, () => sound.glide(48, 62, { dur: 1.4, type: 'sawtooth', vol: 0.06 })], [0.7, () => { sound.note(31, { voice: 'brass', dur: 0.7, vol: 0.09 }) }], [1.1, () => { sound.note(32, { voice: 'brass', dur: 0.7, vol: 0.1 }) }], [RISE, () => { sound.hiss({ from: 300, to: 1800, dur: 0.9, vol: 0.35 }); [32, 38, 44, 50].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.3, vol: 0.085 })); splash(HOME, 110, 7); splash(p.copy(HOME).add(V(0.8, 0, 0.8)), 60, 5) }], [RISE + 1.3, () => { sound.glide(130, 60, { dur: 0.9, type: 'sawtooth', vol: 0.1 }); sound.hiss({ from: 600, to: 120, dur: 0.9, vol: 0.16 }) }],
        // A tune for the table: one note thrown, one swallowed.
        ...drums(stage, FEED - 0.43, STEP / 2, 'x-o-'.repeat(7), 0.09), ...plan.filter((_, i) => i !== BAD).flatMap(({ go, hit }, i): Cue[] => [[go, () => sound.glide(380 + i * 26, 620 + i * 34, { dur: 0.2, vol: 0.05 })], [hit, () => { sound.note([48, 52, 55, 60, 55, 52, 48, 53, 57, 60, 57, 53, 55, 59][i], { voice: 'wood', dur: 0.25, vol: 0.26 }); sound.note([72, 76, 79, 84, 79, 76, 72, 77, 81, 84, 81, 77, 79, 83][i], { voice: 'brass', dur: 0.2, vol: 0.055 }); sound.glide(260, 110, { dur: 0.16, vol: 0.12, delay: 0.1 }) }]]),
        [HMM, () => sound.note(55, { voice: 'wood', dur: 0.3, vol: 0.2 })], [HMM + 0.55, () => sound.tune('63:.5 62:.5 61:.5 60:1', { bpm: 190, voice: 'brass', vol: 0.07 })], [SPIT, () => { sound.hiss({ from: 3200, to: 600, dur: 0.3, vol: 0.3 }); sound.glide(200, 700, { dur: 0.2, type: 'sawtooth', vol: 0.09 }) }], [SPIT + 0.95, () => { sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.25 }); sound.hiss({ from: 500, to: 150, dur: 0.3, vol: 0.14 }); splash(LAKE, 26, 2) }],
        [BURP, () => { sound.glide(95, 48, { dur: 0.95, type: 'sawtooth', vol: 0.2 }); sound.glide(70, 40, { dur: 0.95, type: 'square', vol: 0.08 }); sound.hiss({ from: 260, to: 90, dur: 0.9, vol: 0.2 }) }], [DIVE, () => sound.tune('72:.5 67:.5', { bpm: 200, voice: 'bell', vol: 0.09 })], [DIVE + 0.62, () => { sound.hiss({ from: 1600, to: 200, dur: 0.8, vol: 0.32 }); splash(HOME, 90, 5) }],
        [WORD, () => { sound.hiss({ from: 300, to: 2600, dur: 0.6, vol: 0.34 }); sound.note(24, { voice: 'wood', dur: 1, vol: 0.45 }); [36, 48, 55, 60, 64, 67, 72, 76, 79].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.6, vol: 0.06 })); word.strokes.forEach((s) => { for (const k of [0.15, 0.5, 0.85]) { const v = s.at(k); splash(word.put(v.x, v.y, 0), 12, 3) } }) }],
        [FLAG, () => { sound.hiss({ from: 700, to: 2200, dur: 0.4, vol: 0.25 }); [84, 88, 91, 96].forEach((n, i) => sound.note(n, { voice: 'glass', dur: 0.8, vol: 0.09, delay: i * 0.06 })) }], ...score(stage, FLAG + 0.7, 140, 4, [{ voice: 'brass', vol: 0.07, bars: ['79:1 76:.5 79:.5 84:1.5 79:.5', '81:.5 83:.5 84:2'] }, { voice: 'wood', vol: 0.2, bars: ['48 43 48 43', '41 43 36'] }, { voice: 'organ', vol: 0.05, bars: ['60:4|64:4|67:4', '60:1|65:1|69:1 60:2|64:2|67:2'] }]), chord(sound, FLAG + 3.3, [36, 48, 60, 64, 67, 72], { dur: 1.3 }),
      ] as Cue[],
      shots: views(tall, [
        { at: 0, yaw: COAST - 14, pitch: 20, near: 0.3, high: 0.256, target: sea(1, 6, 0.6) }, { at: RISE + 0.6, yaw: COAST - 10, pitch: 13, near: 0.3, high: 0.256, target: V(NEAR[0], 2.7, NEAR[2]) }, { at: FEED, yaw: COAST - 2, pitch: 17, near: 0.36, high: 0.304, target: sea(0.4, 6, 2) }, { at: HMM - 0.3, yaw: COAST + 4, pitch: 16, near: 0.34, high: 0.292, target: sea(1, 6, 2.2) },
        { at: HMM + 0.5, yaw: COAST + 6, pitch: 9, near: 0.15, high: 0.128, target: V(HOME.x, 4.7, HOME.z) }, { at: SPIT - 0.1, yaw: COAST + 6, pitch: 9, near: 0.14, high: 0.122, target: V(HOME.x, 4.7, HOME.z) }, { at: SPIT + 0.8, yaw: COAST + 2, pitch: 26, near: 0.42, high: 0.353, target: sea(1.4, 3.2, 1.4) }, { at: BURP + 0.6, yaw: COAST, pitch: 20, near: 0.38, high: 0.317, target: sea(1, 5.6, 1.8) }, { at: DIVE + 0.7, yaw: COAST, pitch: 34, near: 0.42, high: 0.353, target: ALL3 },
        { at: WORD + 0.3, yaw: COAST, pitch: 44, near: 0.4, high: 0.329, target: ALL3 }, { at: FLAG + 1, yaw: COAST - 2, pitch: 40, near: 0.44, high: 0.353, target: ALL3.clone().add(V(0, 0.6, 0)) }, { at: END, yaw: COAST - 6, pitch: 36, near: 0.48, high: 0.378, target: ALL3.clone().add(V(0, 0.7, 0)) },
      ]),
      light: (t) => { const calm = ramp(t, FEED - 0.6, FEED + 1); return { night: 0.35 * (1 - calm) * hold(t, 0, 0.8, 99, 100), sky: ['#4f86b8', '#d9ecec'], sun: '#fff0d4', much: 0.7 * hold(t, 0, 1, END - 1, END) } },
      play(t) {
        clock.t = t; const off = t > END - 0.05, second = t > WORD - 0.2, out = second ? pop(part(t, FLAG - 0.25, FLAG + 0.3)) : pop(part(t, RISE, RISE + 0.75)) * (1 - ramp(t, DIVE + 0.15, DIVE + 0.85)), bite = Math.max(...plan.map(({ hit }, i) => (i === BAD ? hold(t, hit - 0.3, hit - 0.12, hit, hit + 0.08) : hold(t, hit - 0.2, hit - 0.07, hit, hit + 0.08))), hold(t, RISE + 1.2, RISE + 1.45, RISE + 2, RISE + 2.2) * 0.9, hold(t, SPIT - 0.12, SPIT - 0.02, SPIT + 0.2, SPIT + 0.4) * 0.8, hold(t, BURP - 0.1, BURP + 0.05, BURP + 0.8, BURP + 1))
        // ---------- where the head is ----------
        const chew = hold(t, HMM + 0.15, HMM + 0.25, HMM + 0.9, HMM + 1), sick = hold(t, HMM + 0.7, HMM + 1, SPIT - 0.15, SPIT - 0.02), next = plan.findIndex(({ hit }) => hit > t - 0.05), who = shore[next < 0 ? 7 : next], look = second ? 0 : Math.max(-0.7, Math.min(0.7, ((seaward(who.x, who.z)[0] - seaward(HOME.x, HOME.z)[0]) / 9))) * hold(t, FEED - 0.8, FEED - 0.3, HMM + 0.2, HMM + 0.5), sway = 0.35 * Math.sin(t * 1.7), high = second ? 1.7 : 4.7
        beast.position.copy(second ? sea(tall ? 6.4 : 8.6, 6.4, 0, p) : HOME); const X = sway * 0.8 + look * 1.6, Y = lerp(-2.4, high, out) + 0.12 * Math.sin(t * 2.1) + 0.5 * hold(t, BURP - 0.3, BURP - 0.05, BURP, BURP + 0.2) + 0.7 * hold(t, DIVE, DIVE + 0.2, DIVE + 0.3, DIVE + 0.6), Z = 0.7 + 0.5 * hold(t, SPIT - 0.05, SPIT + 0.05, SPIT + 0.2, SPIT + 0.6) - 0.6 * sick + 0.35 * bite + 1.3 * ramp(t, DIVE + 0.3, DIVE + 0.7) * (second ? 0 : 1)
        head.position.set(X, Y, Z); head.rotation.set(0.12 - 0.5 * bite * (t > BURP - 0.2 && t < DIVE ? 1 : 0.35) + 0.9 * ramp(t, DIVE + 0.25, DIVE + 0.6) * (second ? 0 : 1) + 0.18 * chew * Math.sin(t * 22), look * 0.9, 0.12 * Math.sin(t * 1.3) + 0.28 * sick); head.scale.setScalar(second ? 0.8 : 1.12); jaw.rotation.x = 0.06 + 0.62 * bite + 0.1 * chew * (1 + Math.sin(t * 22)) + (second ? 0.1 : 0); beast.visible = out > 0.01 && !off
        curve.v0.set(0, -1.5, -1.1); curve.v1.set(-sway, Y * 0.35, -1.9); curve.v2.set(X, Y - 0.4, -1.8); curve.v3.set(X, Y - 0.02, Z - 0.15)
        for (let i = 0; i <= RINGS; i++) {
          const k = i / RINGS; curve.getPoint(k, a); curve.getTangent(k, b).normalize(); t1.set(1, 0, 0); t2.crossVectors(t1, b).normalize(); t1.crossVectors(b, t2)
          // What has just been swallowed is on its way down.
          let r = lerp(0.62, 0.46, k) * (second ? 0.8 : 1); for (let j = 0; j < plan.length; j++) { if (j === BAD) continue; const g = 1 - (t - plan[j].hit - 0.08) / 0.8; if (g > 0 && g < 1) r += 0.26 * Math.exp(-(((k - g) * 9) ** 2)) } r += 0.25 * hold(t, BURP - 0.35, BURP - 0.1, BURP, BURP + 0.15) * Math.exp(-(((k - 0.8) * 5) ** 2))
          for (let j = 0; j <= SIDES; j++) { const w = (j / SIDES) * TAU, x = Math.sin(w), y = -Math.cos(w), o = (i * (SIDES + 1) + j) * 3; for (let m = 0; m < 3; m++) { const n = t1.getComponent(m) * x + t2.getComponent(m) * y; nor[o + m] = n; pos[o + m] = a.getComponent(m) + n * r } }
        } tube.attributes.position.needsUpdate = tube.attributes.normal.needsUpdate = true
        const blink = hold((t * 0.6) % 1, 0.94, 0.96, 0.98, 1); eyes.forEach(({ w, lid }, i) => { lid.rotation.x = lerp(-0.95, 0.25, Math.max(blink, 0.75 * sick, second ? 0.1 : 0, hold(t, BURP + 0.1, BURP + 0.2, BURP + 0.7, BURP + 0.9))); w.rotation.set(0.35 * (t > FEED - 0.5 && !second ? 1 : 0.2) - 0.7 * sick, look * 0.5 + (i ? -0.5 : 0.5) * sick, 0) })
        humps.forEach((h, i) => { const k = second ? 0 : pop(part(t, RISE + 0.25 + i * 0.15, RISE + 0.9 + i * 0.15)) * (1 - ramp(t, DIVE + 0.35 + i * 0.08, DIVE + 0.9 + i * 0.08)); h.position.y = lerp(-2.2, -0.15, k) + 0.1 * Math.sin(t * 2 + i * 1.4); h.visible = k > 0.01 })

        // ---------- dinner is served ----------
        beast.updateMatrixWorld(); mouth.set(0, -0.12, 1.0).applyMatrix4(head.matrixWorld); root.worldToLocal(mouth); const puff = hold(t, BURP, BURP + 0.15, BURP + 0.75, BURP + 1.1)
        guests.forEach((c, i) => { const s = shore[i], { go } = plan[i], throwing = hold(t, go - 0.15, go, go + 0.1, go + 0.35), glad = Math.max(hop(t, WORD + dice(i) * 0.2, WORD + 0.5 + dice(i) * 0.2), hop(t, FLAG + 0.8 + dice(i) * 0.4, FLAG + 1.3 + dice(i) * 0.4), hop(t, FLAG + 1.9 + dice(i) * 0.4, FLAG + 2.4 + dice(i) * 0.4)), shame = i === BAD ? hold(t, SPIT, SPIT + 0.3, BURP + 0.8, DIVE + 0.5) : 0; c.g.visible = !off; c.g.position.copy(s); c.g.position.y += 0.25 * throwing + 0.3 * glad - 0.12 * shame; c.g.scale.setScalar(1.25); c.g.rotation.set(0, YAW + Math.PI / 2 + 0.2 * (dice(i) - 0.5) + (i === BAD ? shame * 2.6 : 0), 0.55 * puff); c.go(t * 9 + i, 0.2 + 0.6 * puff + 0.4 * throwing); if (c.armR && throwing > 0) c.armR.rotation.x = -2.8 * throwing })
        food.forEach((g, i) => {
          const { go, hit } = plan[i], s = shore[i], k = part(t, go, hit), bad = i === BAD; g.visible = !off && t > FEED - 1.2 + i * 0.05 && (bad ? t < BURP + 0.5 && !(t > hit + 0.02 && t < SPIT) : t < hit + 0.02); g.scale.setScalar(lerp(1.15, bad ? 2.1 : 1.75, k)); if (!g.visible) return
          if (bad && t >= SPIT) { const f = part(t, SPIT, SPIT + 0.95); g.position.lerpVectors(mouth, LAKE, f); g.position.y += 5.5 * 4 * f * (1 - f) * 0.5 - 0.5 * ramp(t, SPIT + 0.95, SPIT + 1.4); g.rotation.set(f * 9, f * 5, 0) } else { g.position.set(s.x, s.y + 0.85, s.z).lerp(mouth, k); g.position.y += 2.4 * 4 * k * (1 - k) * 0.6; g.rotation.set(k * 6, YAW + k * 3, 0) }
        })
        // ---------- manners ----------
        rings.forEach((m, i) => { const k = part(t, BURP + i * 0.16, BURP + 0.8 + i * 0.16); m.visible = k > 0 && k < 1 && !off; if (!m.visible) return; m.position.copy(mouth).lerp(p.set(mouth.x, 0.8, mouth.z).add(sea(0, -6, 0, a).sub(sea(0, 0, 0, b))), k); m.rotation.set(0.35, YAW, 0, 'YXZ'); m.scale.setScalar(0.5 + 4.6 * k); (m.material as T.MeshBasicMaterial).opacity = 0.9 * (1 - k) })
        // ---------- and its thanks ----------
        const w = part(t, WORD - 0.14, WORD + 0.12), land1 = pop(w); body.visible = w > 0 && !off; body.position.y = lerp(-1.1, 0.06, land1) + 0.05 * boing(t, WORD + 0.1, 12, 3) + 0.03 * Math.sin(t * 1.8); pole.visible = second; if (second) { up.rotation.z = -head.rotation.z; cloth.blow(t, 1, pop(part(t, FLAG, FLAG + 0.4)) || 0.05) }
        const wet = t - WORD; drops.mesh.visible = wet > 0 && wet < 1.4; if (drops.mesh.visible) { for (let i = 0; i < drops.n; i++) { const s = word.strokes[i % word.strokes.length], v = s.at(dice(i, 1)); word.put(v.x, v.y, 0, a); a.y = Math.max(-0.2, wet * (4 + 3 * dice(i, 2)) - 6.5 * wet * wet); a.x += (dice(i, 3) - 0.5) * wet; a.z += (dice(i, 4) - 0.5) * wet; drops.put(i, a, q.setFromEuler(e.set(wet * 5, i, 0)), a.y < 0 ? 0 : 1) } drops.send() }
      },
    }
  },
})
