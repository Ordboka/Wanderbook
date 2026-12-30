import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { bare, clear, hand, show, winter, writer } from '../stage'

export const title = 'It must be here somewhere'

export default defineFinale({
  text: 'The record for snow in Tromsø is 240 centimetres, on 29 April 1997. That is more than most people can see over, and late for it as well: three weeks later the sun stopped going down.',
  source: 'https://en.wikipedia.org/wiki/Troms%C3%B8',

  // The morning after. Five neighbours dig for their cars, and what they dig is the name. Four of them find one. The fifth finds nothing, presses his key, and hears it: under everything that he has shovelled away.
  show(stage) {
    const { kit, root, sound, } = stage, MX = 5.6, MZ = -3.7, TOP = 2.42, DEPTH = 0.86, DIG = 3, DUG = 10.6, KEY = 12.7, REPLY = 13.5, AGAIN = 16.4, END = 18.8
    clear(stage, [-4.5, -9.5, 15, 2]); const snow = winter(stage, '#e9f0f9')

    // ---------- all that snow, and the letters that are dug out of it ----------
    const W = 8.6, D = 3.05, name = onLand(stage, 'TROMS', () => TOP, { at: [MX - 0.55, MZ], wide: 12.4 }), size = name.size, writers = [0, 1, 2, 3, 4].map((l) => ({ ...writer(name.strokes.filter((s) => s.letter === l), DIG + 0.15 * l, DUG - 0.9 + 0.2 * l, 0) }))
    const HALF = 0.092 * size, CELL = 0.062, nx = Math.round((W * 2 + 2.4) / CELL), nz = Math.round((D * 2 + 1.8) / CELL), x0 = MX - W - 1.2, z0 = MZ - D - 0.9
    const surface = (x: number, z: number) => { const u = Math.max(0, Math.abs(x - MX) - W + 0.7) / 1.5, v = Math.max(0, Math.abs(z - MZ) - D + 0.6) / 1.35, k = Math.hypot(u, v); return Math.max(-0.2, lerp(TOP + 0.03 * Math.sin(x * 1.7 + z) * Math.sin(z * 1.3), bare(x, z) - 0.25, k < 1 ? 1 - Math.sqrt(1 - k * k) : 1)) }
    const pts = name.strokes.flatMap((s) => { const w = writers[s.letter], mine = name.strokes.filter((o) => o.letter === s.letter), start = w.starts[mine.indexOf(s)], n = Math.ceil(s.long / 0.012); return Array.from({ length: n + 1 }, (_, i) => { const p = s.at(i / n), q = name.put(p.x, p.y); return { x: q.x, z: q.z, d: start + (i / n) * s.long, l: s.letter } }) }), bins = new Map<string, typeof pts>(), B = 0.4; for (const p of pts) { const key = `${Math.floor(p.x / B)} ${Math.floor(p.z / B)}`; if (!bins.has(key)) bins.set(key, []); bins.get(key)!.push(p) }
    const pos = new Float32Array((nx + 1) * (nz + 1) * 3), info = new Float32Array((nx + 1) * (nz + 1) * 3), ix: number[] = [] // how deep, when, whose
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, x = x0 + i * CELL, z = z0 + j * CELL; let best = 9, hit = pts[0]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of bins.get(`${Math.floor(x / B) + a} ${Math.floor(z / B) + b}`) ?? []) { const e = Math.hypot(p.x - x, p.z - z); if (e < best - 1e-4) { best = e; hit = p } } pos.set([x, surface(x, z), z], k * 3); info.set([DEPTH * (1 - ramp(best, HALF - 0.035, HALF + 0.035)), hit.d, hit.l], k * 3); if (i < nx && j < nz) ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2) }
    const far = { value: [0, 0, 0, 0, 0] }, stuff = new T.MeshStandardMaterial({ color: '#f3f7fc', roughness: 0.9, flatShading: true }); stuff.onBeforeCompile = (s) => {
      s.uniforms.far = far
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 info;uniform float far[5];varying float vDeep;').replace('#include <begin_vertex>', '#include <begin_vertex>\nint who=int(info.z+.5);float got=who==0?far[0]:who==1?far[1]:who==2?far[2]:who==3?far[3]:far[4];vDeep=info.x*smoothstep(-.01,.05,got-info.y);transformed.y-=vDeep;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vec3(.2,.32,.55),smoothstep(0.,${DEPTH.toFixed(2)},vDeep));`)
    }
    const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('info', new T.BufferAttribute(info, 3)).setIndex(ix); g.computeVertexNormals(); const drift = new T.Mesh(g, stuff); drift.userData.keep = drift.userData.ghost = true; drift.frustumCulled = false; drift.receiveShadow = true; root.add(drift)
    const LOW = TOP - DEPTH, flakes = crowd(root, mould((o) => kit.ball(o, '#ffffff', 0.045)), 240)

    // ---------- five neighbours, five shovels, four cars ----------
    const COATS = ['#e2453a', '#2f8f5f', '#e9b23b', '#7a4fa8', '#f07a2a'], HATS = ['#f4f1ea', '#c8372d', '#33638c', '#e9b23b', '#2a6fc0'], CARS = ['#3f78b5', '#c8372d', '#e8e2d2', '#4f8a5a'], SIZE = 1.25
    const people = COATS.map((c, i) => { const h = hand(kit, root, c, { trousers: '#2f3648', hat: HATS[i] }, SIZE), spade = kit.live(h.g, 0, 0.27, 0.16); kit.rod(spade, '#8a5a34', [0, 0.22, -0.16], [0, -0.16, 0.16], 0.014); kit.box(spade, '#c8372d', 0.17, 0.02, 0.17, 0, -0.2, 0.23).rotation.x = 0.35; const load = kit.live(spade); kit.ball(load, '#f7fafd', 0.09, 0, -0.14, 0.24, 0.06); return { ...h, spade, load } })
    // The cars stand where the walls do not hide them: a lump of snow first, until its owner has time for it. The S has none.
    const cars = CARS.map((c, l) => { const w = writers[l], where = [w.long - 0.5, w.long - 0.3, w.long * 0.25, w.long - 0.52][l], car = kit.car(root, c), at = w.at(where), a = name.put(at.x, at.y), d = w.way(where); car.position.copy(a).setY(LOW + 0.005); car.rotation.y = Math.atan2(d.y, d.x); car.scale.setScalar(1.12); const cap = kit.live(car); kit.ball(cap, '#f7fafd', 0.31, 0, 0.1, 0, 0.23, 0.17); return { car, cap, a, where } })
    // ---------- what the fifth has thrown over his shoulder ----------
    const e = writers[4].at(writers[4].long), stop = name.put(e.x, e.y), HEAP = V(stop.x + 1.35, TOP - 0.06, MZ + 0.35), heap = kit.live(root); heap.position.copy(HEAP); kit.hill(heap, 0, 0, 1, 1.05, { colors: ['#eef3fa', '#f7fafd'], rough: 0.1, seed: 3, stretch: 0.86 })
    const blink = [-1, 1].map((s) => kit.halo(root, '#ff9d1f', 1.5, HEAP.x + 0.12, HEAP.y + 0.35, HEAP.z + 0.35 + s * 0.42, { always: true, strength: 0.95 })), aerial = kit.live(root); kit.rod(aerial, '#2b2f3a', [0, 0, 0], [0.05, 0.4, 0], 0.012); kit.ball(aerial, '#e2453a', 0.045, 0.05, 0.42, 0); aerial.position.set(HEAP.x, HEAP.y + 0.78, HEAP.z)
    const fob = kit.live(people[4].arms[1]); kit.box(fob, '#20242e', 0.05, 0.03, 0.08, 0.02, -0.2, 0.03); kit.ball(fob, kit.lit('#ff5a4a'), 0.012, 0.02, -0.165, 0.05)
    for (const [x, z] of [[-7.9, -2.9], [-2.7, -3.1], [2.9, -3.1], [8.05, -2.9]]) { const l = kit.live(root, MX + x, TOP - 0.05, MZ + z); kit.rod(l, '#33394a', [0, 0, 0], [0, 0.95, 0], 0.03); kit.ball(l, kit.lit('#ffe2a0'), 0.09, 0, 0.98, 0); kit.halo(l, '#ffb85c', 2.6, 0, 0.98, 0, { always: true, strength: 0.55 }) }

    // What still looks out: two roofs, and the top of a bus stop.
    for (const [x, z, c, turn] of [[-8.1, 2.1, '#b8432f', 0.4], [7.6, 2.2, '#e3bd62', -0.5]] as const) kit.house(root, c, MX + x, MZ + z, { w: 0.9, d: 1.1, h: 0.7, y: TOP - 0.86, roof: '#eef3fa', turn, door: false })
    kit.rod(root, '#8d939c', [MX - 5.6, TOP - 0.3, MZ + 2.25], [MX - 5.55, TOP + 0.34, MZ + 2.25], 0.018); kit.box(root, '#2a6fc0', 0.3, 0.3, 0.03, MX - 5.55, TOP + 0.24, MZ + 2.27); kit.box(root, '#ffffff', 0.19, 0.1, 0.04, MX - 5.55, TOP + 0.36, MZ + 2.27)
    const p = V(), q = new T.Quaternion(), a = V(), lump = crowd(root, mould((o) => void kit.mesh(o, new T.IcosahedronGeometry(1, 0), '#f7fafd')), 5 * 7), STEP = 0.5, toss = (l: number, t: number) => (t + l * 0.11) / STEP
    /** Where somebody stands in the trench: a little behind the edge that is being dug. */
    const stand = (l: number, t: number, out = V()) => { const w = writers[l], d = Math.max(0.02, w.far(t) - 0.09); w.at(d, a); return name.put(a.x, a.y, 0, out).setY(LOW + 0.01) }
    const FIRST = stand(4, 0).clone(), mid: [number, number, number] = [MX + 0.1, TOP - 0.3, MZ + 0.1], beep = (at: number): Cue[] => [0, 0.17].map((d) => [at + d, () => sound.note(88, { voice: 'glass', dur: 0.09, vol: 0.16 })])
    const near: [number, number, number] = [stop.x + 0.6, TOP + 0.15, MZ - 0.4]
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 300, to: 420, dur: 4, vol: 0.05 })], ...[1, 1.35, 1.6, 1.8, 2].map((s, i): Cue => [s, () => { sound.hiss({ from: 1200, to: 500, dur: 0.2, vol: 0.13 }); sound.note(55 + [0, 4, 7, 12, 16][i], { voice: 'wood', dur: 0.1, vol: 0.15 }) }]),
        ...beat(DIG, 0.25, Math.floor((DUG - DIG) / 0.25), (i) => { sound.hiss({ from: i % 2 ? 2300 : 900, to: i % 2 ? 1300 : 1700, dur: 0.16, vol: 0.085 }); sound.note([45, 57, 52, 57, 43, 55, 50, 55, 48, 60, 55, 60, 50, 57, 54, 57][i % 16], { voice: 'wood', dur: 0.12, vol: 0.1 }) }), ...beat(DIG + 0.5, 1, 7, (i) => sound.note([69, 72, 74, 76, 74, 79, 81][i], { voice: 'glass', dur: 0.8, vol: 0.06 })),
        ...cars.map((_, l): Cue => [DUG - 0.1 + 0.2 * l, () => { sound.note(74 + [0, 4, 7, 12][l], { voice: 'bell', dur: 0.5, vol: 0.1 }) }]), chord(sound, DUG, [38, 50, 57, 62, 66], { dur: 1.3, vol: 0.045 }), [DUG + 0.1, () => { sound.note(62, { voice: 'brass', dur: 0.12, vol: 0.05 }); sound.note(66, { voice: 'brass', dur: 0.12, vol: 0.05 }) }],
        [KEY, () => sound.note(76, { voice: 'wood', dur: 0.04, vol: 0.16 })], ...beep(REPLY), ...beep(REPLY + 0.75), [REPLY + 1.55, () => sound.tune('57:1 56:1 55:1 54:3', { bpm: 230, voice: 'brass', vol: 0.06 })], ...beat(AGAIN, 0.5, 4, (i) => sound.hiss({ from: 900, to: 1700, dur: 0.2, vol: 0.09 + 0.01 * i })), ...beep(AGAIN + 1.4), chord(sound, AGAIN + 1.4, [38, 50, 57, 62], { dur: 1, vol: 0.05 }),
      ],
      shots: [{ at: 0, turn: 8, pitch: 24, near: 0.09, target: [FIRST.x - 0.25, TOP + 0.3, FIRST.z] }, { at: DIG, turn: 6, pitch: 32, near: 0.1, target: [FIRST.x - 0.2, TOP + 0.1, FIRST.z] }, { at: DIG + 1.6, turn: 3, pitch: 44, near: 0.21, target: [MX + 3.4, TOP - 0.2, MZ] }, { at: 7.4, turn: 0, pitch: 54, near: 0.335, target: mid }, { at: DUG + 0.8, turn: 0, pitch: 54, near: 0.33, target: mid }, { at: KEY - 0.2, turn: -8, pitch: 34, near: 0.125, target: near }, { at: AGAIN - 0.2, turn: -8, pitch: 34, near: 0.125, target: near }, { at: AGAIN + 1.3, turn: 0, pitch: 54, near: 0.33, target: mid }, { at: END, turn: 0, pitch: 54, near: 0.335, target: mid }],
      light: (t) => ({ night: 0.55, sky: ['#2f4577', '#a8b4cc'], sun: '#cfdcff', much: 0.9 * hold(t, 0, 1.2, END - 0.9, END) }),
      play(t) {
        snow.value = 0; far.value = writers.map((w) => w.far(t) + (t < DIG ? -0.1 : 0))
        for (let i = 0; i < flakes.n; i++) { const k = (dice(i, 1) + t * (0.14 + 0.07 * dice(i, 2))) % 1; p.set(MX - 10 + 20 * dice(i, 3) + 0.4 * Math.sin(t + i), TOP + 5.5 * (1 - k), MZ - 6 + 9 * dice(i, 4)); flakes.put(i, p, q.identity(), hold(t, 0, 0.5, END - 0.6, END) * (0.5 + 0.5 * dice(i, 5))) } flakes.send()
        const heapNow = ramp(t, DIG + 1, DUG - 0.3), shake = Math.max(0, Math.sin((t - REPLY) * 18)) * (hold(t, REPLY, REPLY + 0.02, REPLY + 0.3, REPLY + 0.34) + hold(t, REPLY + 0.75, REPLY + 0.77, REPLY + 1.05, REPLY + 1.09) + hold(t, AGAIN + 1.4, AGAIN + 1.42, AGAIN + 1.7, AGAIN + 1.74)); show(heap, Math.sqrt(heapNow), 1); heap.scale.y *= heapNow; blink.forEach((b) => ((b.material as T.SpriteMaterial).opacity = 0.95 * shake)); aerial.visible = t > REPLY; aerial.position.y = HEAP.y + 0.35 + 0.55 * pop(part(t, REPLY, REPLY + 0.3)); aerial.rotation.z = 0.5 * Math.exp(-2.2 * Math.max(0, t - REPLY)) * Math.sin(t * 24)
        people.forEach(({ g, arms, spade, load }, l) => {
          const w = writers[l], pops = [1.6, 1.35, 1.8, 2, 1][l], up = part(t, pops - 0.15, pops + 0.2), dig = hold(t, DIG - 0.2, DIG, DUG - 0.9 + 0.2 * l, DUG - 0.7 + 0.2 * l), k = toss(l, t) % 1, swing = k < 0.45 ? -0.35 * Math.sin((k / 0.45) * Math.PI * 0.5) : lerp(-0.35, 1.5, ramp(k, 0.45, 0.7)) * (1 - ramp(k, 0.75, 1)), found = t > DUG - 0.7 + 0.2 * l
          stand(l, t, g.position); const sink = ramp(w.far(t), 0.02, 0.16); g.position.y = lerp(TOP - 0.68 * (1 - pop(up)) - 0.02, LOW + 0.01, sink) - (up <= 0 ? 1 : 0); g.visible = up > 0
          w.way(Math.min(w.long - 0.05, w.far(t) + 0.04), 0.06, a); const turn = Math.atan2(a.x, -a.y); g.rotation.set(0.3 * dig * (k < 0.45 ? 1 : 0.2), t < DIG - 0.3 ? lerp(-0.5, 0.6, 0.5 + 0.5 * Math.sin(t * 2.4 + l * 2)) : turn, 0, 'YXZ')
          spade.rotation.set(-swing, 0.9 * Math.max(0, swing), 0); spade.position.y = 0.27 + 0.12 * Math.max(0, swing); load.visible = dig > 0.5 && k > 0.2 && k < 0.62; arms.forEach((m, i) => m.rotation.set(-0.95 - 0.55 * Math.max(0, swing), 0, (i ? -1 : 1) * 0.35))
          if (l < 4 && found) { const joy = hold(t, DUG - 0.7 + 0.2 * l, DUG - 0.5 + 0.2 * l, DUG + 1.3, DUG + 1.6), laugh = hold(t, AGAIN + 1.4, AGAIN + 1.6, END, END + 1); g.position.lerp(p.copy(cars[l].a).setY(TOP - 0.02).add(V(HALF + (l === 1 ? 0.3 : 0.17), 0, 0.1)), ramp(t, DUG - 0.8 + 0.2 * l, DUG - 0.3 + 0.2 * l)); g.position.y += 0.12 * Math.max(joy, laugh) * Math.abs(Math.sin(t * 9 + l)); g.rotation.set(0, lerp(-1, 0.9, ramp(t, DUG + 1.3, DUG + 1.8)), 0); arms.forEach((m, i) => m.rotation.set(-0.4 - 2.2 * Math.max(joy, laugh), 0, (i ? 1 : -1) * 0.2)) }
          if (l === 4) {
            // He is at the end of his letter and there is nothing there. Scratches his hat, takes out the key.
            const out = ramp(t, DUG + 0.3, DUG + 0.9), press = hold(t, KEY - 0.6, KEY - 0.3, REPLY + 1.3, REPLY + 1.7), hear = ramp(t, REPLY + 0.2, REPLY + 0.5), sad = hold(t, REPLY + 1.4, REPLY + 1.9, AGAIN - 0.3, AGAIN), again = ramp(t, AGAIN - 0.2, AGAIN), k2 = ((t - AGAIN) / 0.5 + 10) % 1, w2 = again * (k2 < 0.45 ? -0.35 * Math.sin((k2 / 0.45) * Math.PI * 0.5) : lerp(-0.35, 1.5, ramp(k2, 0.45, 0.7)) * (1 - ramp(k2, 0.75, 1)))
            if (out > 0) { g.position.lerpVectors(stand(4, t), p.set(HEAP.x - 0.98, TOP - 0.02, HEAP.z + 0.35), out); g.position.y += 0.5 * hop(out, 0, 1); g.rotation.set(0.35 * sad + 0.3 * again * (k2 < 0.45 ? 1 : 0.2), lerp(lerp(-0.3, 0.1 + 0.7 * Math.sin(t * 5) * hold(t, DUG + 1, DUG + 1.2, KEY - 0.7, KEY - 0.4), 1), 1.5, hear), 0, 'YXZ'); arms.forEach((m, i) => m.rotation.set(i ? -0.3 - 1.25 * press : -0.35 - 2.2 * hold(t, DUG + 1, DUG + 1.3, KEY - 0.6, KEY - 0.3), 0, 0)); if (again > 0) arms.forEach((m, i) => m.rotation.set(-0.95 - 0.55 * Math.max(0, w2), 0, (i ? -1 : 1) * 0.35)); spade.visible = again > 0; spade.rotation.set(-w2, 0.9 * Math.max(0, w2), 0); spade.position.y = 0.27 + 0.12 * Math.max(0, w2); load.visible = again > 0.5 && k2 > 0.2 && k2 < 0.62 } else spade.visible = true
            fob.visible = press > 0.3
          } else spade.visible = !found
        })
        cars.forEach(({ car, cap, where }, l) => { car.visible = writers[l].far(t) > where + 0.1; show(cap, 1 - ramp(t, DUG - 0.3 + 0.2 * l, DUG + 0.1 + 0.2 * l)) })
        // What is on the shovel lands on the edge, except his: that goes on the heap.
        for (let l = 0; l < 5; l++) for (let j = 0; j < 7; j++) { const now = Math.floor(toss(l, t)) - (j % 3), at = (now + 0.62) * STEP - l * 0.11, fly = part(t, at, at + 0.6), live = at > DIG && at < DUG - 0.9 + 0.2 * l && fly > 0 && fly < 1; if (live) { stand(l, at, p); a.copy(l === 4 ? HEAP : p.clone().add(V(dice(now, l) - 0.5, 0, -0.75))).setY(TOP + (l === 4 ? 0.5 * heapNow : 0)); p.y += 0.75; p.lerp(a, fly); p.y += (l === 4 ? 1.1 : 0.55) * hop(fly, 0, 1); p.x += 0.12 * (j - 3) * fly * 0.4; p.z += 0.1 * (dice(j, 3) - 0.5) } lump.put(l * 7 + j, p, q.setFromAxisAngle(V(1, 0, 0), t * 9 + j), live ? 0.1 + 0.05 * dice(j, 2) : 0) } lump.send()
      },
    }
  },
})
