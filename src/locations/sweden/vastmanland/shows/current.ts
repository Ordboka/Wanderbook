import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, pen } from '@/engine/stagecraft'
import type { Kit } from '@/engine/kit'
import { ground } from '../ground'
import { cyclist } from '../models'
import { NAME, floor, from, hush, nameOn, repaint } from '../stage'

export const title = 'Somebody is not pedalling'
const LAST = 10, SIZE = 1.35, LOOKS = [['#4f7ab0', '#3b4a5c'], ['#c0553c', '#5b5148'], ['#7f9a52', '#e0bd62'], ['#e0a93f', '#3b3440'], ['#3f8f8a', '#7a3f35'], ['#a55a88', '#e2c9a0'], ['#5a72b0', '#2f3a4a'], ['#d0653f', '#4f5f50'], ['#5d9a5a', '#6d4630'], ['#a9b4c0', '#a34f3c'], ['#f0c03c', '#4a5a7a']]

/** Somebody who takes a break on his bicycle: he leans back with his feet on the handlebars, until he has to. Rides along +x like the others. */
function lazy(kit: Kit, p: T.Object3D) {
  const [coat, cap] = LOOKS[LAST], g = cyclist(kit, p, coat, { cap }), rider = g.children.filter((o) => !(o instanceof T.Mesh) || o.position.y > 0.23)
  const work = kit.live(g), rest = kit.live(g); rider.forEach((o) => work.add(o))
  const body = kit.live(rest, -0.04, 0.19, 0); body.rotation.z = 0.5; kit.lathe(body, coat, [[0, 0], [0.048, 0], [0.056, 0.085], [0.028, 0.12], [0, 0.125]], 0, 0, 0, 9); const head = kit.live(body, 0.005, 0.162, 0); kit.ball(head, '#f0c09a', 0.042); kit.ball(head, cap, 0.044, -0.008, 0.014, 0, 0.032); for (const s of [-1, 1]) kit.ball(head, '#241d2b', 0.006, 0.039, 0.006, s * 0.016); const cheek = kit.live(head, 0.03, -0.014, 0.014); kit.ball(cheek, '#f0c09a', 0.018)
  for (const s of [-1, 1]) { kit.rod(rest, '#3a3f4c', [-0.02, 0.205, s * 0.024], [0.055, 0.25, s * 0.03], 0.017); kit.rod(rest, '#3a3f4c', [0.055, 0.25, s * 0.03], [0.105, 0.225, s * 0.03], 0.014); kit.box(rest, '#26262c', 0.02, 0.045, 0.024, 0.115, 0.215, s * 0.03) }
  kit.rod(rest, coat, [-0.085, 0.29, -0.05], [-0.11, 0.2, -0.06], 0.014)
  const arm = kit.live(g, -0.075, 0.285, 0.052); kit.rod(arm, coat, [0, 0, 0], [0.085, 0, 0], 0.014); kit.ball(arm, '#f0c09a', 0.016, 0.092, 0, 0); const bread = kit.live(arm, 0.105, 0.012, 0); kit.box(bread, '#d9a25e', 0.045, 0.012, 0.05, 0, -0.008, 0); kit.box(bread, '#6db554', 0.05, 0.007, 0.055, 0, 0.004, 0); kit.box(bread, '#e7b36f', 0.045, 0.012, 0.05, 0, 0.011, 0)
  return { g, work, rest, head, cheek, arm }
}

export default defineFinale({
  text: 'No town in Sweden has more cycle paths than Västerås: about 340 kilometres in all. There are special maps for cyclists, which show the main routes. It takes a while to try them all, and pedalling is not optional.',
  source: 'https://sv.wikipedia.org/wiki/V%C3%A4ster%C3%A5s',

  // It is evening, and the county is dark. Eleven workers leave the electrical works in Västerås on bicycles with a dynamo, and wherever they come the villages light up. Each of them rides one glowing letter, all but the last one, who has his feet up and a sandwich. Everybody looks at him. He pedals, and the rest of the county lights up as well, until he takes one more bite.
  show(stage) {
    const { kit, root, sound } = stage; hush(stage)
    const GO = 1.5, STARE = 9, CLOSE = 10.4, SEES = 11.8, HELPS = 12.5, LIT = 14.1, BITE = 16.1, END = 18.8, MID: [number, number] = [-1.35, -3.75], LANE = -2.35
    const word = nameOn(stage, { at: MID, wide: 16.4, deep: 1.16 }), M = word.size, START = V(4.5, 0, -1.72), letters = [...NAME].map((_, l) => { const strokes = word.strokes.filter((s) => s.letter === l); return { strokes, line: pen(strokes, 0.02), a: word.put(strokes[0].at(0).x, strokes[0].at(0).y) } })
    // Out of town, along a path below the letters, and up to where each one begins. The first letter has the longest way, so its rider goes first.
    const riders = letters.map(({ line, a }, l) => { const d = new T.CatmullRomCurve3([V(START.x + 0.27 * l, 0, START.z + 0.26 * (l % 2)), V(START.x + 0.27 * l - 0.35, 0, START.z + 0.13 * (l % 2)), ...(a.x < 4 ? [V(4, 0, LANE + 0.35)] : []), ...(a.x < 2.5 ? [V(3, 0, LANE), V((a.x + 3) / 2, 0, LANE)] : []), V(a.x + 0.05, 0, LANE - 0.12), a.clone().setY(0)], false, 'centripetal'); d.arcLengthDivisions = 400; const far = d.getLength(), go = GO + 0.13 * l, there = go + far / 3.9 + 0.3, long = line.long * M, done = l === LAST ? 99 : there + long / 2.35; return { l, line, way: d, far, go, there, long, done } })
    const TOWN = V(5.5, 0, 0.5), first = (x: number, z: number) => { let best = 99; for (const r of riders) for (let i = 0; i <= 24; i++) { const p = r.way.getPointAt(i / 24), d = Math.hypot(p.x - x, p.z - z); if (d < 1.9) best = Math.min(best, r.go + (i / 24) * (r.far / 3.9) + d * 0.35) } return Math.min(best, 1.2 + Math.hypot(x - TOWN.x, z - TOWN.z) * 0.72) }
    // Whatever lies north and west of the name waits for the last letter.
    const wakes = (x: number, z: number) => (z < -5.4 || x < -9.5 ? LIT + 0.1 * Math.hypot(x - 6.5, z + 4) : Math.min(8.8, first(x, z)))
    const page = word.map, glow = { value: 0 }, dim = { value: 1 }, u = repaint(stage, 'current', { page, pen: { value: 0 }, last: glow, dim, ...Object.fromEntries(riders.slice(0, LAST).map((r) => [`r${r.l}`, { value: 0 }])) }, {
      map: `${word.glsl('page')}
        float on=0.;${riders.slice(0, LAST).map((r) => { const s0 = word.strokes.findIndex((s) => s.letter === r.l), from = word.line.starts[s0]; return `{float a=${from.toFixed(4)};if(I.g>=a-.001)on=smoothstep(0.,.08,r${r.l}-(I.g-a));}` }).join('')}if(I.g>=${word.line.starts[word.strokes.findIndex((s) => s.letter === LAST)].toFixed(4)}-.001)on=last;
        if(kind<.5){float core=1.-smoothstep(.035,.06,I.r),halo=exp(-I.r*I.r*90.)*step(I.r,.5);c=mix(c,vec3(1.,.86,.5),core*on);glow+=vec3(1.,.62,.2)*(core*1.15+halo*.42)*on;}
        if(kind>1.5&&kind<2.5&&when>=0.){float k=smoothstep(0.,.25,clock-when)*(when>${(LIT - 0.2).toFixed(2)}?dim:1.);glow+=c*vec3(1.,.62,.28)*.32*k;}`,
      panes: `lamp=when<0.?smoothstep(1.,1.6,clock):smoothstep(0.,.12,clock-when)*(when>${(LIT - 0.2).toFixed(2)}?dim:1.)*(1.-.7*step(clock,when+.35)*step(.5,fract(clock*9.+when*3.)));glow+=vec3(1.,.66,.26)*lamp*.55;`, when: (x, z) => wakes(x, z),
    }, (x, z, house) => { const q = word.blocks(x, z, house ? 0.46 : 0.31); if (q) return 0.5 + 0.9 * dice(x, z); const near = riders.some((r) => { for (let i = 2; i <= 40; i++) { const p = r.way.getPointAt(i / 40); if (Math.hypot(p.x - x, p.z - z) < 0.24 + (house ? 0.12 : 0)) return true } return false }); return near || (Math.abs(x - 6.9) < 1.5 && z > -3.6 && z < -1.3) || (x > 3.8 && x < 7.7 && z > -2.3 && z < -1.05) ? 0.05 : -1 })

    // ---------- the riders, and a lamp each ----------
    const crew = riders.map((r) => { const o = r.l === LAST ? lazy(kit, root) : { g: cyclist(kit, root, LOOKS[r.l][0], { cap: LOOKS[r.l][1], skirt: r.l % 4 === 2 ? '#7a5a8a' : '' }) }; o.g.scale.setScalar(SIZE); const lamp = kit.live(o.g, 0.105, 0.185, 0); kit.ball(lamp, kit.lit('#fff3cf'), 0.018); kit.halo(lamp, '#ffd98a', 0.62, 0.02, 0, 0, { always: true, strength: 0.6 }); return { ...r, o, g: o.g, lamp } }), idler = crew[LAST].o as ReturnType<typeof lazy>
    // A pool of light around every house that has some.
    const spot = (() => { const n = 32, data = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const d = Math.hypot((i % n) - 15.5, Math.floor(i / n) - 15.5) / 15.5; data.set([255, 176, 84, Math.round(255 * Math.max(0, 1 - d) ** 2)], i * 4) } const m = new T.DataTexture(data, n, n); m.colorSpace = T.SRGBColorSpace; m.magFilter = T.LinearFilter; m.needsUpdate = true; return m })(), homes = ground().homes.map((h) => ({ at: V(h.x, h.y + 0.12, h.z), when: wakes(h.x, h.z), off: word.near(h.x, h.z).far < 0.5 })), pools = crowd(root, new T.PlaneGeometry(1.9, 1.9).rotateX(-Math.PI / 2), homes.length, new T.MeshBasicMaterial({ map: spot, transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthTest: false, depthWrite: false }))
    const p = V(), a = V(), b = V(), w = V(), q = new T.Quaternion(), hue = new T.Color(), DUTY = letters[LAST].a, dRun = (t: number) => part(t, HELPS + 0.15, LIT)
    const SCALE = [55, 59, 62, 67, 66, 62, 64, 67, 71, 74], bell = (t: number, n: number, v = 0.07): Cue[] => beat(t, 0.09, 3, () => sound.note(n, { voice: 'bell', dur: 0.12, vol: v })), ALL: [number, number, number] = [-1.1, 0, -3.2], HIS: [number, number, number] = [DUTY.x + 0.05, DUTY.y + 0.27, DUTY.z]
    return {
      seconds: END,
      cues: [
        [0.3, () => sound.tune('69:.6 69:.6 69:1', { bpm: 170, voice: 'bell', vol: 0.06 })], ...bell(1.2, 91), ...bell(1.5, 88), ...beat(GO, 1.2, 14, (i) => sound.note(31, { voice: 'organ', dur: 1.4, vol: 0.02 + 0.006 * Math.min(6, i) })), ...beat(GO + 0.2, 0.15, 46, (i) => sound.note(i % 2 ? 90 : 86, { voice: 'wood', dur: 0.02, vol: 0.022 })),
        ...riders.slice(0, LAST).flatMap((r): Cue[] => [[r.there, () => sound.hiss({ from: 6000, to: 3000, dur: 0.12, vol: 0.05 })], [r.there + 0.25, () => { sound.note(SCALE[r.l], { voice: 'glass', dur: 1, vol: 0.1 }); sound.note(SCALE[r.l] - 12, { voice: 'organ', dur: 0.6, vol: 0.045 }) }]]),
        [STARE - 0.4, () => sound.tune('54:.5 53:1', { bpm: 200, voice: 'brass', vol: 0.05 })], ...[0, 1, 2, 3, 4].flatMap((i) => bell(STARE + 0.3 + i * 0.22, [88, 91, 86, 93, 95][i], 0.05)), ...beat(CLOSE + 0.3, 0.24, 5, () => sound.hiss({ from: 1500, to: 900, dur: 0.07, vol: 0.13 })), [SEES + 0.1, () => sound.glide(300, 150, { dur: 0.35, vol: 0.09 })],
        [HELPS - 0.1, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.2 })], ...beat(HELPS + 0.3, 0.11, 14, (i) => sound.hiss({ from: 5000, to: 2500, dur: 0.05, vol: 0.03 + 0.03 * dice(i) })), [LIT, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 260, voice: 'glass', vol: 0.1 })], chord(sound, LIT + 0.25, [43, 55, 59, 62, 67, 71], { dur: 1.8 }), ...beat(LIT + 0.1, 0.12, 12, (i) => sound.note(74 + ((i * 5) % 12), { voice: 'glass', dur: 0.3, vol: 0.035 })),
        [BITE, () => sound.glide(260, 120, { dur: 0.6, vol: 0.07, type: 'triangle' })], ...[0, 1, 2, 3].flatMap((i) => bell(BITE + 0.4 + i * 0.07, 88 + i * 3, 0.06)), [BITE + 1, () => sound.note(79, { voice: 'glass', dur: 1.2, vol: 0.12 })], chord(sound, BITE + 1, [43, 55, 62, 67, 71, 74], { dur: 1.6 }),
      ],
      shots: [
        { at: 0, turn: from(16), pitch: 42, near: 0.075, target: [5.7, 0.25, -1.3] }, { at: GO, turn: from(14), pitch: 43, near: 0.085, target: [5.5, 0.2, -1.3] }, { at: 3.6, turn: from(10), pitch: 40, near: 0.26, target: [1.6, 0, -2] }, { at: 5.6, turn: from(8), pitch: 45, near: 0.42, target: ALL }, { at: STARE + 0.2, turn: from(8), pitch: 45, near: 0.43, target: ALL }, { at: STARE + 0.8, turn: from(10), pitch: 38, near: 0.22, target: [4.4, 0, -3.4] },
        { at: CLOSE + 0.4, turn: from(6), pitch: 20, near: 0.05, target: HIS }, { at: HELPS + 0.1, turn: from(6), pitch: 20, near: 0.052, target: HIS }, { at: HELPS + 0.9, turn: from(8), pitch: 32, near: 0.11, target: [DUTY.x + 0.2, 0.2, MID[1]] }, { at: LIT + 1.2, turn: from(8), pitch: 44, near: 0.5, target: [-0.9, 0, -4.2] }, { at: END, turn: from(8), pitch: 44, near: 0.53, target: [-0.9, 0, -4.4] },
      ],
      light: (t) => ({ night: 0.86 * hold(t, 0, 0.6, END - 0.7, END), sky: ['#1f2a5e', '#8a5a78'], sun: '#a9a4ff', much: 0.88 * hold(t, 0, 0.6, END - 0.7, END) }),
      play(t) {
        u.clock.value = t; const again = hold(t, BITE - 0.25, BITE + 0.05, BITE + 0.6, BITE + 0.85), bad = hold(t, BITE, BITE + 0.12, BITE + 0.75, BITE + 0.95) * (dice(Math.floor(t * 14)) < 0.65 ? 1 : 0.35), wake = ramp(t, SEES, SEES + 0.15), work = t > HELPS ? 1 : 0, run = dRun(t)
        // It flickers as long as he only half means it.
        glow.value = run > 0 ? (run < 1 ? run * (0.25 + 0.75 * +(dice(Math.floor(t * 16)) < 0.3 + run * 0.6)) : 1) * (1 - 0.92 * bad) : 0; dim.value = 1 - 0.95 * bad
        for (const { l, line, way, far, go, there, done, g, lamp } of crew) {
          const x = Math.max(0, t - go), d = Math.min(far, 3.9 * (x < 0.6 ? (x * x) / 1.2 : x - 0.3)), on = l === LAST ? 0 : part(t, there, done), along = on * line.long; if (l < LAST) (u as unknown as Record<string, { value: number }>)[`r${l}`].value = t > there ? along + (on >= 1 ? 1 : 0) : -1
          if (on <= 0) { way.getPointAt(d / far, p); way.getPointAt(Math.min(1, (d + 0.1) / far), a); way.getPointAt(Math.max(0, (d - 0.1) / far), b); a.sub(b) } else { line.at(along, w); word.put(w.x, w.y, 0, p); line.at(Math.min(line.long, along + 0.06), w); word.put(w.x, w.y, 0, a); line.at(Math.max(0, along - 0.06), w); a.sub(word.put(w.x, w.y, 0, b)) }
          g.position.set(p.x, floor(p.x, p.z) + 0.012, p.z); let turn = Math.atan2(-a.z, a.x), lean = 0
          // Who has finished turns round to see who has not.
          if (l < LAST && on >= 1) { const k = ramp(t, Math.max(done, STARE - 0.3 + l * 0.05), Math.max(done, STARE - 0.3 + l * 0.05) + 0.4), to = Math.atan2(-(DUTY.z - p.z), DUTY.x - p.x); let e = to - turn; e -= Math.round(e / (Math.PI * 2)) * Math.PI * 2; turn += e * k; g.position.y += 0.05 * hop(t, STARE + 0.4 + l * 0.05, STARE + 0.65 + l * 0.05) + 0.05 * Math.abs(Math.sin(t * 8 + l)) * hold(t, LIT + 0.4, LIT + 0.6, BITE - 0.2, BITE) }
          if (l === LAST && d >= far) { turn = lerp(turn, -0.12, ramp(t, there - 0.3, there)); lean = 0 }
          if (l === LAST && t > HELPS) g.position.y += 0.012 * Math.abs(Math.sin(t * 19)) * (1 - again)
          g.rotation.set(0, turn, lean, 'YXZ'); g.pedal(l === LAST ? (t > HELPS ? t * 17 : 0) : t > go ? t * 12 + l : 0); lamp.scale.setScalar(Math.max(0.01, l === LAST ? (d < far && t > go ? 0.4 : run * (1 - 0.8 * bad)) : ramp(t, go, go + 0.4)))
        }
        homes.forEach((h, i) => { const k = h.off ? 0 : ramp(t, h.when, h.when + 0.35) * (h.when > LIT - 0.2 ? 1 - 0.95 * bad : 1); pools.put(i, h.at, q, 1); pools.tint(i, hue.setScalar(k)) }); pools.send()
        // The last one coasts along with his feet up, chews, sees them all, and gets to work.
        const { rest, work: busy, head, cheek, arm } = idler, eat = Math.max((0.5 + 0.5 * Math.sin(t * 5)) * (1 - wake), again); rest.visible = !work; busy.visible = !!work; head.rotation.set(0, 0.9 * Math.sin((t - SEES) * 5) * hold(t, SEES, SEES + 0.12, HELPS - 0.15, HELPS), 0.12 * wake - 0.45); cheek.scale.setScalar(0.7 + 0.45 * Math.abs(Math.sin(t * 9)) * (1 - wake)); arm.rotation.z = work ? lerp(-0.5, 1.0, again) : lerp(0.1, 0.95, eat); arm.position.set(work ? 0 : -0.075, work ? 0.29 : 0.285, 0.052)
      },
    }
  },
})
