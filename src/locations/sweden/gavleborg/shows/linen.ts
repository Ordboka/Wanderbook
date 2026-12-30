import * as T from 'three'
import { hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, onLand, pace, pen } from '@/engine/stagecraft'
import { ground } from '../ground'
import { NAME, TREE, county, draped, hand, hush, over, reachOf, repaint, step } from '../stage'

export const title = 'The linen got away'
const BLUE = '#2c589e', LINEN = '#fffaf0'

/** Everybody's dog, .3 long, looking along +x. */
function hound(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), coat = '#e9e2d2', dark = '#4a3a34'; kit.ball(g, coat, 0.12, 0, 0.13, 0, 0.055, 0.055); kit.ball(g, dark, 0.06, -0.04, 0.155, 0, 0.04, 0.05); kit.ball(g, coat, 0.052, 0.13, 0.21, 0); kit.ball(g, coat, 0.035, 0.18, 0.195, 0, 0.024, 0.026); kit.ball(g, '#1f1b22', 0.012, 0.213, 0.2, 0); for (const s of [-1, 1]) { kit.ball(g, dark, 0.03, 0.115, 0.215, s * 0.045, 0.04, 0.014); kit.ball(g, '#1f1b22', 0.008, 0.172, 0.228, s * 0.024) }
  const legs = [[0.07, 0.035], [0.07, -0.035], [-0.08, 0.035], [-0.08, -0.035]].map(([x, z]) => { const l = kit.live(g, x, 0.11, z); kit.rod(l, coat, [0, 0, 0], [0, -0.11, 0], 0.015); return l }), tail = kit.live(g, -0.11, 0.16, 0); kit.rod(tail, coat, [0, 0, 0], [-0.05, 0.1, 0], 0.013); return Object.assign(g, { legs, tail })
}

export default defineFinale({
  text: 'In the 1700s a linen mill at Flor, near Söderhamn, wove damask tablecloths and napkins for most of the courts of Europe. Flax made the farmers of Hälsingland rich. The dots over the Ä are not from the mill.',
  source: 'https://vaxbolin.se/en/linets-historia-i-halsingland',

  // Summer comes to the county and the flax is in flower. A weaver wants to lay her linen out in the sun, and drops the bolt. It rolls off over the real fields, the railway and the river, and is the name when it is empty. Two dots are missing, but then it is time for coffee.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), soft = draped(over()), foot = over(false); hush(stage, (o) => o.position.y > 1.2)
    const SPRING = 0.3, DROP = 2.5, WRITE = 3.7, DONE = 10.3, SEE = 11.2, CLOTH = 12.7, SIP = 14.3, END = 18.4, AT: [number, number] = [-0.25, -0.3], WIDE = 10.9
    const sheet = onLand(stage, NAME, soft, { at: AT, wide: WIDE }), S = sheet.size, put = (x: number, y: number, z = 0, out = V()) => sheet.put(x, y, z, out), strokes = sheet.strokes.filter((s) => s.long > 0.1), dots = sheet.strokes.filter((s) => s.long <= 0.1).map((s) => { const p = s.at(0.5); return put(p.x, p.y + 0.07, 0.02) }), way = pen(strokes, 0.4)
    const cloth = new T.MeshStandardMaterial({ color: LINEN, roughness: 0.95, side: T.DoubleSide, emissive: '#fff6e0', emissiveIntensity: 0.12 }), edge = new T.MeshStandardMaterial({ color: BLUE, roughness: 0.95, side: T.DoubleSide }), hem = band(root, strokes, way.starts, edge, { half: 0.104, z: 0.022, put }), sheetOf = band(root, strokes, way.starts, cloth, { half: 0.084, z: 0.04, put })

    // ---------- the way there, and whatever stands in it ----------
    const farm = land.spot('farm'), YARD = V(farm.x - 0.25, farm.y + 0.03, farm.z + 0.9), first = way.at(0), G0 = put(first.x, first.y), run = new T.CatmullRomCurve3([YARD.clone().add(V(-0.3, 0, 0.12)), V(-1.5, 0, -1.75), V(-3, 0, -1.55), V(G0.x + 0.6, 0, G0.z - 0.35), G0.clone()].map((p) => p.setY(0)))
    const lane = (x: number) => AT[1] + S * 0.5 + 0.42 + 0.95 * hold(x, 1.7, 2.5, 4.5, 5.2), track = run.getSpacedPoints(50), far = reachOf(strokes, (x, y) => put(x, y)), c = county(stage)
    c.aside(({ x, z, kind }) => (far(x, z) < (kind === TREE ? 0.34 : 0.56) || track.some((p) => Math.hypot(p.x - x, p.z - z) < 0.3) || dots.some((d) => Math.hypot(d.x - x, d.z - z) < 0.7) || (x > -6 && x < 5.8 && Math.abs(z - lane(x)) < 0.3) || (z > lane(x) && z < lane(x) + 0.75 && Math.abs(x) < 5.8 && kind === TREE) ? 0.5 + 0.12 * Math.abs(x + 0.5) : -1))
    const f = (v: number) => v.toFixed(2), u = repaint(stage, c, 'gavleborg linen', { spring: { value: 0 } }, { head: 'uniform float spring;', warm: `smoothstep(0.,1.6,spring-distance(w.xz,vec2(${f(farm.x)},${f(farm.z)}))+.5*sin(w.x*1.7+w.z*2.3))` })

    // ---------- the bolt ----------
    const roll = kit.live(root), bale = kit.live(roll), tube = kit.disk(bale, LINEN, 1, 0.26, 0, 0, 0, 1, 20); tube.rotation.x = Math.PI / 2; tube.position.z = -0.13; for (const s of [-1, 1]) { for (const r of [0.3, 0.55, 0.8]) kit.ring(bale, '#cfc5ae', r, 0.035, 0, 0, s * 0.132).scale.z = 0.1; const m = kit.disk(bale, BLUE, 1.01, 0.02, 0, 0, 0, 1.01, 20); m.rotation.x = Math.PI / 2; m.position.z = s * 0.105 - 0.01 } kit.rod(roll, '#8a6a4c', [0, 0, -0.19], [0, 0, 0.19], 0.022)
    const lead = (t: number) => way.long * pace(t, WRITE, DONE, 0.1), fat = (d: number) => Math.sqrt(lerp(0.17 ** 2, 0.03 ** 2, d / way.long))

    // ---------- she, the children and the dog ----------
    const weaver = hand(kit, root, 1, '#2f7f74'); kit.lathe(weaver, '#33415e', [[0, 0], [0.16, 0], [0.11, 0.17], [0, 0.2]], 0, 0.01, 0, 12); kit.box(weaver, '#f4efe3', 0.11, 0.14, 0.02, 0, 0.06, 0.125); weaver.scale.setScalar(0.92)
    const kids = ['#d99a35', '#c2473c'].map((k, i) => { const d = hand(kit, root, i + 3, k); d.scale.setScalar(0.62); return d }), dog = hound(kit, root)
    // Two cloths that are round, with everything that belongs on them.
    const LOOK = [['#b8433a', '#3f6fa3', '#d99a35'], ['#4c7d62', '#7d5a93', '#c96f43']], picnic = dots.map((at, i) => {
      const g = kit.live(root, at.x, at.y + 0.025, at.z), r = 0.19; kit.disk(g, BLUE, r * 1.16, 0.008, 0, -0.002, 0, r * 1.16, 26); kit.disk(g, LINEN, r, 0.008, 0, 0.004, 0, r, 26); const meal = kit.live(g, 0, 0.012, 0)
      kit.lathe(meal, '#b8683a', [[0, 0], [0.034, 0], [0.036, 0.03], [0.018, 0.06], [0.02, 0.072], [0, 0.076]], 0.03, 0, -0.03, 12); kit.rod(meal, '#b8683a', [0.055, 0.03, -0.03], [0.085, 0.06, -0.03], 0.007); for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.8; kit.disk(meal, '#ffffff', 0.016, 0.022, Math.cos(a) * 0.095, 0, Math.sin(a) * 0.095, 0.02, 10); kit.disk(meal, '#4a2a16', 0.016, 0.003, Math.cos(a) * 0.095, 0.021, Math.sin(a) * 0.095, 0.016, 10) } for (let k = 0; k < 4; k++) kit.ball(meal, '#d9903a', 0.016, -0.045 + (k % 2) * 0.024, 0.01, 0.0 + (k >> 1) * 0.024, 0.011)
      const guests = LOOK[i].map((k, n) => { const d = hand(kit, root, n + i * 3, k), a = [[-3.0, -2.3, -1.6], [-1.6, -0.9, -0.15]][i][n]; d.scale.setScalar(n === 1 ? 0.46 : 0.6); const cup = kit.live(d.r, 0.02, -0.2, 0.02); kit.disk(cup, '#ffffff', 0.03, 0.05, 0, -0.02, 0, 0.038, 12); return { d, cup, a } }); return { g, meal, guests, at, i }
    })
    const A = (dots[0].x + dots[1].x) / 2, WAIT = V(A - 0.05, 0, lane(A) - 0.02), p = V(), q = V(), w = V(), beats = beat(WRITE, 0.316, 21, (i) => sound.note([38, 45, 50, 45, 43, 50, 55, 50][i % 8], { voice: 'wood', dur: 0.12, vol: 0.12 }))
    const home: [number, number, number] = [YARD.x - 0.1, YARD.y + 0.3, YARD.z], wide = { turn: -8, pitch: 47, near: 0.37, target: [-0.1, 0.3, -1.2] as [number, number, number] }
    return {
      seconds: END,
      cues: [
        [0.1, () => { sound.hiss({ from: 500, to: 1900, dur: 2, vol: 0.07 }); sound.tune('69:.5 74:.5 78:.5 81:1', { bpm: 170, voice: 'glass', vol: 0.06 }) }], ...beat(0.9, 0.35, 4, (i) => sound.note([88, 93, 90, 95][i], { voice: 'glass', dur: 0.1, vol: 0.035 })), [DROP - 0.1, () => sound.glide(640, 300, { dur: 0.3, vol: 0.07 })], [DROP + 0.25, () => { sound.note(41, { voice: 'wood', dur: 0.2, vol: 0.26 }); sparks.burst(YARD.clone().add(V(-0.3, 0.05, 0.12)), { n: 10, colors: ['#8cb45a', '#fffaf0'], up: 0.6, speed: 0.5, size: 0.025 }) }], [DROP + 0.4, () => sound.hiss({ from: 300, to: 800, dur: 7, vol: 0.09 })],
        [WRITE, () => sound.tune('62:.67 66:.33 69:.67 74:.33 73:.67 71:.33 69:1 67:.67 71:.33 74:.67 71:.33 69:.67 66:.33 62:1 62:.67 66:.33 69:.67 74:.33 76:.67 73:.33 69:1 71:.67 67:.33 64:.67 61:.33 62:1.5', { bpm: 190, voice: 'brass', vol: 0.055 })], ...beats, ...beat(WRITE + 0.6, 1.3, 5, (i) => { sound.glide(520 + i * 20, 380, { dur: 0.09, vol: 0.06, type: 'square' }); sound.glide(560, 390, { dur: 0.09, delay: 0.16, vol: 0.06, type: 'square' }) }),
        [DONE + 0.05, () => { sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.2 }); sound.tune('74:.5 78:.5 81:1', { bpm: 260, voice: 'glass', vol: 0.08 }) }], [SEE + 0.35, () => { for (const n of [59, 60, 66]) sound.note(n, { voice: 'organ', dur: 0.9, vol: 0.06 }) }],
        ...[0, 1].flatMap((i): Cue[] => [[CLOTH + i * 0.5, () => { sound.hiss({ from: 700, to: 1700, dur: 0.3, vol: 0.12 }); sound.note(50 + i * 7, { voice: 'wood', dur: 0.2, vol: 0.2 }) }], [CLOTH + 0.45 + i * 0.5, () => sound.note(86 + i * 5, { voice: 'glass', dur: 0.5, vol: 0.12 })]]), [SIP, () => { perform('staffan'); sound.tune('69:.5 74:.5 78:.5 81:.5 78:.5 81:1.5', { bpm: 230, voice: 'brass', vol: 0.07 }) }], chord(sound, SIP + 1.1, [38, 50, 57, 62, 66, 69], { dur: 2.6 }), ...[0, 1, 2].map((i): Cue => [SIP + 0.5 + i * 0.33, () => sound.note(91 + i * 2, { voice: 'glass', dur: 0.3, vol: 0.07 })]),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 21, near: 0.13, target: home }, { at: DROP - 0.2, turn: -10, pitch: 24, near: 0.15, target: home }, { at: WRITE + 0.1, turn: -8, pitch: 38, near: 0.25, target: [-2.8, 0.5, -1.2] }, { at: WRITE + 2.2, ...wide }, { at: DONE + 0.3, ...wide }, { at: SEE + 0.4, turn: -8, pitch: 40, near: 0.16, target: [A + 0.1, 0.6, AT[1] - 0.15] }, { at: SIP + 0.5, turn: -4, pitch: 38, near: 0.15, target: [A + 0.1, 0.6, AT[1] - 0.25] }, { at: SIP + 2.2, ...wide, near: 0.35 }, { at: END, ...wide, near: 0.36 },
      ],
      light: (t) => ({ night: 0, sky: ['#4a90dc', '#e4f3ff'], sun: '#fff0cc', much: hold(t, 0, 1.4, END - 0.7, END) }),
      play(t) {
        const back = ramp(t, END - 0.8, END); u.now.value = t; u.there.value = 1 - back; u.spring.value = 24 * ramp(t, SPRING, SPRING + 2.1) * (1 - back)
        const d = lead(t), r = fat(d), at = way.at(d, p), off = part(t, DROP + 0.25, WRITE), yaw = V(); hem.shown(t < WRITE ? -1 : d); sheetOf.shown(t < WRITE ? -1 : d)
        // Out of her arms, down the hill, and off.
        if (t < DROP + 0.25) { q.set(YARD.x - 0.3, YARD.y + r, YARD.z + 0.12); yaw.set(-1, 0, 0) } else if (off < 1) { const k = off * off * (1.6 - 0.6 * off); run.getPointAt(k, q); run.getTangentAt(k, yaw); q.y = soft(q.x, q.z) + r + 0.13 * hop(off, 0.2, 0.42) + 0.09 * hop(off, 0.5, 0.7) } else { put(at.x, at.y, at.z, q); q.y += r + 0.02; const v = way.way(d, 0.08, w); yaw.set(v.x, 0, -v.y) }
        const rest = ramp(t, DONE, DONE + 0.5); roll.position.copy(q); roll.position.x += 0.25 * rest; roll.rotation.y = Math.atan2(-yaw.z, yaw.x); bale.scale.set(r, r, 1); bale.rotation.z = -(off * 5 + d * S) / 0.12
        // Too late, and too slow, and it goes on like that.
        const runner = (lag: number, out: T.Vector3) => { const a = way.at(lead(t - lag), w), x = put(a.x, 0).x - 0.2, k = ramp(t, DROP + 0.3 + lag * 0.3, WRITE + 0.9 + lag * 0.3); run.getPointAt(Math.min(0.93, k * 0.95), out); return out.lerp(w.set(x, 0, lane(x)), ramp(k, 0.55, 1)) }
        const busy = hold(t, DROP + 0.3, DROP + 0.5, DONE + 0.1, DONE + 0.5), back2 = ramp(t, DONE + 0.2, SEE + 0.3); runner(0.35, q); if (t < DROP + 0.3) q.set(YARD.x, 0, YARD.z); q.lerp(w.copy(WAIT), back2); weaver.position.set(q.x, t < DROP + 0.35 ? YARD.y : foot(q.x, q.z), q.z); weaver.position.y += step(t, 0, 0.05) * Math.max(busy, hold(t, DONE + 0.2, DONE + 0.4, SEE + 0.1, SEE + 0.3)) + 0.02 * Math.abs(Math.sin(t * 7)) * (t < DROP ? 1 : 0)
        const woe = hold(t, SEE + 0.3, SEE + 0.5, CLOTH + 0.2, CLOTH + 0.6), glad = ramp(t, CLOTH + 0.6, CLOTH + 1), west = t > DONE + 0.2 && t < SEE + 0.3; weaver.rotation.y = t < DROP + 0.3 ? lerp(-1.1, 0.9, hold(t, DROP - 0.7, DROP - 0.4, DROP, DROP + 0.25)) : west ? -Math.PI / 2 : t > SEE + 0.2 ? lerp(0.15, Math.PI * 0.93, hold(t, SEE + 0.2, SEE + 0.4, END, END + 1)) : t < WRITE + 0.6 ? -1.6 : Math.PI / 2
        const arms = t < DROP - 0.6 ? -0.95 : lerp(lerp(-2.3 - 0.3 * Math.sin(t * 15), -0.2, ramp(t, DONE, DONE + 0.5)), -2.75, Math.max(woe, glad * Math.abs(Math.sin(t * 5)))); weaver.l.rotation.x = arms; weaver.r.rotation.x = arms; weaver.l.rotation.z = -0.35 * woe; weaver.r.rotation.z = 0.35 * woe
        kids.forEach((k, i) => { runner(0.75 + i * 0.35, q); q.z += 0.16 + 0.1 * i; const start = V(YARD.x + 0.5 + i * 0.32, 0, YARD.z - 0.05 + i * 0.12), go = ramp(t, DROP + 0.3, DROP + 0.8); q.lerpVectors(start, w.copy(q), go); q.lerp(w.set(A - 0.45 + i * 0.85, 0, lane(A) + 0.1), ramp(t, DONE + 0.4, SEE + 0.5)); k.position.set(q.x, t < DROP + 0.4 ? YARD.y : foot(q.x, q.z), q.z); k.position.y += step(t, i + 1, 0.05) * (t < SEE + 0.5 || t > SIP ? 1 : 0); k.rotation.y = t < DROP + 0.4 ? -1.1 : t < WRITE + 0.8 ? -1.6 : t < DONE + 0.4 ? Math.PI / 2 : t < SEE + 0.5 ? -Math.PI / 2 : Math.PI; k.l.rotation.x = k.r.rotation.x = -1.5 - 1.2 * Math.abs(Math.sin(t * 8 + i)) })
        { runner(0.12, q); q.x += 0.35 * ramp(t, WRITE, WRITE + 1); q.z += 0.1; const nap = ramp(t, DONE + 0.2, DONE + 1); if (t < DROP + 0.3) q.set(YARD.x + 0.25, 0, YARD.z + 0.36); const end = put(way.at(way.long).x, way.at(way.long).y); q.lerp(w.set(end.x - 0.1, 0, end.z + 0.09), nap); dog.position.set(q.x, t < DROP + 0.35 ? YARD.y : nap > 0.5 ? soft(q.x, q.z) + 0.02 - 0.05 * ramp(t, DONE + 1, DONE + 1.4) : foot(q.x, q.z), q.z); dog.position.y += 0.07 * Math.abs(Math.sin(t * 13)) * busy; dog.rotation.y = t < DROP + 0.3 ? 2.2 : t < WRITE + 0.7 ? Math.PI : 0; dog.scale.setScalar(1.05); dog.tail.rotation.x = 0.7 * Math.sin(t * 22); dog.legs.forEach((l, i) => { l.rotation.z = 0.9 * Math.sin(t * 20 + (i % 3 ? 0 : Math.PI)) * busy + (i < 2 ? 1.3 : -1.3) * ramp(t, DONE + 1, DONE + 1.4) }) }
        // Coffee, wherever there is room.
        picnic.forEach(({ g, meal, guests, at: spot, i }) => { const c0 = CLOTH + i * 0.5, k = part(t, c0 - 0.3, c0 + 0.12), laid = part(t, c0 + 0.35, c0 + 0.6); g.visible = k > 0; g.position.set(spot.x, spot.y + 0.025 + 0.42 * (1 - k * k), spot.z); g.scale.set(Math.max(0.01, pop(k)), 1, Math.max(0.01, pop(k))); g.rotation.x = 0.7 * (1 - k); meal.visible = laid > 0; meal.scale.setScalar(Math.max(0.01, pop(laid)))
          guests.forEach(({ d: who, cup, a }, n) => { const come = ramp(t, CLOTH - 1.7 + i * 0.4 + n * 0.1, c0 - 0.3 + n * 0.12), sit = ramp(t, c0 + 0.3 + n * 0.08, c0 + 0.65 + n * 0.08), R = lerp(0.4, 0.33, sit), x = lerp(spot.x + (i ? 1.5 : -1.1) + n * 0.2, spot.x + Math.cos(a) * R, come), z = lerp(spot.z - 1.15 - 0.1 * n, spot.z + Math.sin(a) * R, come); who.visible = t > CLOTH - 1.7; who.position.set(x, foot(x, z) + step(t, n + i, 0.045) * (come > 0 && come < 1 ? 1 : 0) - 0.085 * sit, z); who.rotation.y = come < 0.95 ? (i ? -0.8 : 0.8) : Math.atan2(spot.x - x, spot.z - z) + 0.0; const sip = Math.max(0, Math.sin((t - SIP) * 2.6 - n * 0.7 - i)) * ramp(t, SIP, SIP + 0.4); cup.visible = sit > 0.9; who.l.rotation.x = n === 0 && k < 1 ? -1.5 : -0.5; who.r.rotation.x = lerp(n === 0 && k < 1 ? -1.5 : -0.9, -2.2, sip * sit) }) })
      },
    }
  },
})
