import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { eyeOf, seen as sighted } from '@/engine/landscape'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { clear, county, isTall, reachOf, repaint, seen, spelt } from '../stage'

export const title = 'One of these is not a fish'

/** A cat, sits up or hangs, faces +z. */
function cat(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), c = '#e08a3c', w = '#fff6e6', body = kit.live(g); kit.ball(body, c, 0.12, 0, 0, 0, 0.21, 0.1); kit.ball(body, w, 0.08, 0, 0.0, 0.045, 0.15, 0.07); for (const y of [-0.06, 0.02, 0.1]) kit.ball(body, '#b8641f', 0.123, 0, y, -0.012, 0.014, 0.1)
  const head = kit.live(g, 0, 0.27, 0.03); kit.ball(head, c, 0.115, 0, 0, 0, 0.1, 0.1); kit.ball(head, w, 0.055, 0, -0.035, 0.075, 0.04, 0.04); kit.ball(head, '#d9607a', 0.014, 0, -0.018, 0.115); for (const s of [-1, 1]) { kit.cone(head, c, 0.042, 0.09, s * 0.065, 0.065, 0, 4); kit.ball(head, '#fff2b0', 0.026, s * 0.045, 0.022, 0.082); kit.ball(head, '#1f1a22', 0.012, s * 0.045, 0.022, 0.104, 0.022); kit.rod(head, w, [s * 0.04, -0.03, 0.1], [s * 0.15, -0.02, 0.09], 0.004) }
  const paws = [-1, 1].map((s) => { const a = kit.live(g, s * 0.075, 0.14, 0.03); kit.rod(a, c, [0, 0, 0], [0, 0.24, 0], 0.03); kit.ball(a, w, 0.036, 0, 0.25, 0); return a }), feet = [-1, 1].map((s) => { const a = kit.live(g, s * 0.06, -0.15, 0.02); kit.rod(a, c, [0, 0, 0], [0, -0.12, 0.02], 0.033); kit.ball(a, w, 0.04, 0, -0.13, 0.04); return a })
  const tail = kit.live(g, 0, -0.16, -0.06); kit.tube(tail, c, [[0, 0, 0], [0.09, -0.1, -0.02], [0.05, -0.24, 0], [0.13, -0.32, 0]], 0.025)
  return { g, body, head, paws, feet, tail }
}

export default defineFinale({
  text: 'The cod hangs on the racks from February to May, in wind, sun and rain. Then somebody has to judge it. A sorter looks at every fish, feels it and smells it, and puts it in one of more than 20 classes. It is a job for a good nose.',
  source: 'https://www.stockfish-norway.com/our-services',

  // The Nordland boat fishes in the Vestfjord, and its catch flies ashore. Racks go up over the real hills from Bodø to Helgeland, with cod on them. Winter comes and goes over the whole county and turns it to gold. Then the sorter knocks on the last letter to hear if it is dry, and one of the fish says miaow.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), HANG = 2.9, HUNG = 8.3, SNOW = 8.5, GOLD = 11, KNOCK = 12.8, BEAT = 0.55, HUH = KNOCK + 3 * BEAT, DROP = 15.5, LAND = 15.85, END = 19.3
    clear(stage, [-10, -12, 28, 17], 'utrost', 'reef'); const land = county(stage), AIM: [number, number, number] = tall ? [8, 0, -2.4] : [6.6, 0, -0.9], PITCH = tall ? 50 : 44, NEAR = tall ? 0.5 : 0.54
    // Written so that it can be read from the sea, over hill and dale.
    const name = onLand(stage, spelt(tall), () => 0, { at: tall ? [8, -3.7] : [7.2, -2.9], wide: tall ? 13.5 : 28.5 }), S = name.size, look = sighted(land.ground, eyeOf(AIM, PITCH, NEAR)), put = (x: number, y: number, out = V()) => { name.put(x, y, 0, out); return look(out.x, out.z, out) }

    // ---------- the racks ----------
    const row = dots(name.strokes, 0.4 / S), racks = row.map((d, i) => { const at = put(d.x, d.y), a = put(d.x - Math.cos(d.turn) * 0.04, d.y - Math.sin(d.turn) * 0.04), b = put(d.x + Math.cos(d.turn) * 0.04, d.y + Math.sin(d.turn) * 0.04); return { at, turn: Math.atan2(a.z - b.z, b.x - a.x), when: HANG + ((HUNG - HANG - 0.9) * i) / row.length } }), starts = name.strokes.map((_, i) => name.strokes.slice(0, i).reduce((n, s) => n + s.long, 0)), total = name.strokes.reduce((n, s) => n + s.long, 0), reach = reachOf(name.strokes, starts, (x, y) => put(x, y))
    for (const { at } of racks) at.y = Math.max(0.02, Math.min(land.ground(at.x - 0.12, at.z), land.ground(at.x + 0.12, at.z), land.ground(at.x, at.z - 0.12), land.ground(at.x, at.z + 0.12), at.y))
    const frames = crowd(root, mould((g) => { for (const x of [-0.19, 0.19]) for (const s of [-1, 1]) kit.rod(g, '#8a745a', [x, -0.12, s * 0.24], [x, 0.46, -s * 0.03], 0.013); for (const [y, z] of ROWS) for (const s of [-1, 1]) kit.rod(g, '#947e62', [-0.21, y, s * z], [0.21, y, s * z], 0.009) }), racks.length), fish = crowd(root, mould((g) => { for (const [y, z] of ROWS) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = kit.mesh(g, new T.OctahedronGeometry(1, 0), '#ffffff', -0.16 + i * 0.08, y - 0.085, s * (z + 0.012)); f.scale.set(0.044, 0.1, 0.045) } }), racks.length); const shiny = fish.mesh.material as T.MeshStandardMaterial; shiny.emissive.set('#ffffff'); frames.mesh.castShadow = fish.mesh.castShadow = true
    // Trees and houses in the way step aside, and so does what has a sign.
    land.aside((x, z) => { const r = reach(x, z); return r.far < 0.42 ? Math.max(0, r.at / total) : -1 }); for (const o of [...stage.doors.map((d) => d.group), ...['lefse', 'coastroad'].map(stage.target)]) if (reach(o.position.x, o.position.z).far < 1.1) away(root, o)
    const u = { pen: { value: 0 }, snow: { value: 0 } }; repaint(stage, land, 'nordland stockfish', u, 'uniform float pen,snow;float grain(vec2 a){return fract(sin(dot(floor(a),vec2(12.99,78.23)))*43758.55);}', 'vec3 n=normalize(cross(dFdx(w),dFdy(w)));float k=smoothstep(.0,.12,snow*1.5-.3-.35*grain(w.xz*2.3)-.4*(1.-clamp(w.y*.8,0.,1.)))*smoothstep(.35,.6,abs(n.y));c=mix(c,vec3(.93,.96,1.),k*.95);')

    // ---------- fish from the boat ----------
    const BOAT = stage.target('boat').position.clone().add(V(0.3, 0.5, 0)), flying = crowd(root, mould((g) => { kit.ball(g, '#cfdadd', 0.17, 0, 0, 0, 0.05, 0.045); kit.cone(g, '#b9c6ca', 0.06, 0.1, -0.16, -0.05, 0, 4).rotation.z = -Math.PI / 2 }), racks.length)

    // ---------- the sorter, with a white coat, a mallet and a nose, and the one that is not a fish ----------
    const last = name.strokes[name.strokes.length - 1], foot = (k: number) => last.at(k), D0 = 1 - 0.02 / last.long, along = (x: number) => { const p = foot(D0); return put(p.x + x / S, p.y) }, SPOTS = [0.42, 0.85, 1.28].map((x) => { const v = along(x); v.y = land.ground(v.x, v.z + 0.42) + 0.01; v.z += 0.42; return v }), HOOK = along(1.62); HOOK.y = land.ground(HOOK.x, HOOK.z) + 0.44; HOOK.z += 0.2; const LOW = V(HOOK.x + 0.1, 0, HOOK.z + 0.35); LOW.y = land.ground(LOW.x, LOW.z) + 0.02
    const judge = kit.person(root, 0, 0, 0, { coat: '#f7f4ec', trousers: '#3a4660', hair: '#c9c4bb', size: 0.95 }), mallet = kit.live(judge.armR, 0.028, -0.15, 0); kit.rod(mallet, '#8a5a38', [0, 0.05, 0], [0, -0.3, 0.02], 0.014); kit.rod(mallet, '#c79a63', [0, -0.3, -0.06], [0, -0.3, 0.1], 0.045); kit.ball(judge.head, '#e8a488', 0.028, 0, 0.052, 0.1, 0.026, 0.05); kit.disk(judge.head, '#f7f4ec', 0.088, 0.05, 0, 0.12, -0.01, 0.092, 14); for (const s of [-1, 1]) kit.ring(judge.head, '#33405a', 0.024, 0.005, s * 0.034, 0.072, 0.092)
    const puss = cat(kit, root), prize = kit.live(puss.g, 0, 0.25, 0.14), CAT = 0.6; prize.rotation.z = Math.PI / 2; kit.ball(prize, '#f0c878', 0.21, 0, 0, 0, 0.07, 0.05); kit.cone(prize, '#e0b060', 0.08, 0.12, -0.27, 0, 0, 4).rotation.z = -Math.PI / 2
    const flakes = crowd(root, new T.SphereGeometry(0.05, 5, 4), 500, new T.MeshBasicMaterial({ color: '#ffffff' })), RUNS = (() => { const v = [LOW.clone()]; for (let i = 1; i < 12; i++) v.push(V(LOW.x - i * 0.62, 0, LOW.z + 0.12 * Math.sin(i))); return new T.CatmullRomCurve3(v) })()

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), tint = new T.Color(), up = V(0, 1, 0), GOLDEN = new T.Color('#ffbe3c'), SILVER = new T.Color('#f6fbff'), FROST = new T.Color('#6f8598')
    const wide = { turn: 0, pitch: PITCH, near: NEAR, target: AIM }, near = (x: number, y: number) => V(HOOK.x - 0.3 + x, HOOK.y - 0.1 + y, HOOK.z + 0.2).toArray() as [number, number, number]
    return {
      seconds: END,
      cues: [
        [0.1, () => perform('boat')], ...[0.4, 1.2, 2].map((s): Cue => [s, () => sound.hiss({ from: 900, to: 500, dur: 0.3, vol: 0.08 })]), ...beat(HANG, 0.1125, 48, (i) => sound.note([62, 64, 67, 69, 72, 69, 67, 64][Math.floor(i / 2) % 8] - (i % 2 ? 12 : 0), { voice: 'wood', dur: 0.06, vol: 0.09 })), ...beat(HANG, 0.45, 12, (i) => { sound.note([38, 45, 43, 45][i % 4], { voice: 'organ', dur: 0.35, vol: 0.05 }); sound.hiss({ from: 700, to: 1500, dur: 0.18, vol: 0.05 }) }), chord(sound, HUNG, [50, 57, 62, 66, 69], { dur: 1.2, vol: 0.04 }),
        [SNOW, () => sound.hiss({ from: 260, to: 900, dur: 2.2, vol: 0.2 })], [GOLD - 0.7, () => sound.tune('76:.5 79:.5 83:.5 88:2', { bpm: 260, voice: 'glass', vol: 0.09 })],
        ...SPOTS.map((v, i): Cue => [KNOCK + i * BEAT, () => { sound.note([57, 60, 64][i], { voice: 'wood', dur: 0.35, vol: 0.4 }); sound.note([69, 72, 76][i], { voice: 'glass', dur: 0.6, vol: 0.06 }); sparks.burst([v.x + 0.14, v.y + 0.3, v.z - 0.3], { n: 7, colors: ['#e3bd74', '#fff0c8'], up: 0.6, speed: 0.4, size: 0.02 }) }]),
        [HUH, () => { sound.glide(520, 900, { dur: 0.22, type: 'sawtooth', vol: 0.06 }); sound.glide(900, 480, { dur: 0.5, type: 'sawtooth', vol: 0.06, delay: 0.22 }) }], [HUH + 0.75, () => sound.hiss({ from: 1200, to: 2200, dur: 0.18, vol: 0.12 })], [DROP, () => sound.glide(900, 300, { dur: 0.3, vol: 0.1 })], [LAND, () => sound.note(50, { voice: 'wood', vol: 0.2 })], ...beat(LAND + 0.3, 0.13, 16, (i) => sound.note(i % 2 ? 74 : 79, { voice: 'wood', dur: 0.05, vol: 0.12 })), chord(sound, LAND + 1.2, [48, 55, 60, 64, 67, 72], { dur: 2.6, vol: 0.05 }), [LAND + 1.3, () => sound.complete()],
      ],
      shots: seen(tall, [{ at: 0, turn: -6, pitch: 22, near: 0.13, high: 0.11, target: [BOAT.x, 0.8, BOAT.z + 0.2] }, { at: 2.6, turn: -4, pitch: 24, near: 0.15, high: 0.13, target: [BOAT.x + 0.3, 0.8, BOAT.z] }, { at: 4.4, turn: 0, pitch: 34, near: 0.4, high: 0.44, target: [-1, 0, -0.6] }, { at: 6.4, ...wide }, { at: KNOCK - 1.5, ...wide }, { at: KNOCK - 0.1, turn: 4, pitch: 28, near: 0.095, high: 0.08, target: near(-0.5, 0) }, { at: HUH + 0.2, turn: 6, pitch: 27, near: 0.09, high: 0.075, target: near(-0.1, 0) }, { at: LAND + 0.2, turn: 4, pitch: 28, near: 0.1, high: 0.085, target: near(-0.3, 0) }, { at: LAND + 2.1, ...wide }, { at: END, ...wide }]),
      light(t) { const w = hold(t, SNOW, SNOW + 0.7, GOLD - 1, GOLD); return { night: 0.18 * w, sky: w > 0.4 ? ['#8fa3b8', '#dfe6ec'] : ['#5fa4dc', '#ffe6c0'], sun: w > 0.4 ? '#dfe8f4' : '#ffe2a8', much: 0.8 * hold(t, 0, 0.6, END - 0.8, END) } },
      play(t) {
        const gone = 1 - ramp(t, END - 0.25, END), k = part(t, HANG, HUNG - 0.9), gold = ramp(t, GOLD - 0.9, GOLD); u.pen.value = t < HANG - 0.4 ? -1 : lerp(-0.03, 1.05, k); u.snow.value = hold(t, SNOW, SNOW + 1.3, GOLD - 1, GOLD - 0.1)
        shiny.emissive.setRGB(lerp(0.2, 0.3, gold), lerp(0.23, 0.16, gold), lerp(0.26, 0.01, gold)).multiplyScalar(1 - 0.75 * u.snow.value * (1 - gold))
        racks.forEach(({ at, turn, when }, i) => {
          const f = part(t, when - 0.3, when), full = part(t, when + 0.75, when + 0.95), jolt = 0.05 * boing(t, when + 0.95, 22, 7); q.setFromAxisAngle(up, turn); frames.put(i, at, q, f > 0 ? pop(f) * gone : 0); p.copy(at).setY(at.y + jolt); fish.put(i, p, q, full > 0 ? pop(full) * gone : 0); fish.tint(i, tint.copy(SILVER).lerp(FROST, u.snow.value).lerp(GOLDEN, Math.min(1, gold * 1.4 * (0.7 + 0.3 * dice(i)))).multiplyScalar(0.9 + 0.16 * dice(i, 3)))
          const j = part(t, when - 0.2, when + 0.8); p.lerpVectors(BOAT, at, j); p.y += (1.4 + at.distanceTo(BOAT) * 0.1) * 4 * j * (1 - j) + 0.25 * j; a.subVectors(at, BOAT); flying.put(i, p, q.setFromEuler(e.set(0, Math.atan2(-a.z, a.x), 1.1 - 2.2 * j, 'YXZ')), j > 0 && j < 1 ? 1.15 : 0)
        }); frames.send(); fish.send(); flying.send()
        const fall = hold(t, SNOW, SNOW + 0.3, GOLD - 1.2, GOLD - 0.8); for (let i = 0; i < flakes.n; i++) { const s = (t * 0.55 + dice(i, 1)) % 1; p.set(lerp(-14, 26, dice(i, 2)) + Math.sin(t * 2 + i) * 0.3, 7 * (1 - s), lerp(-10, 10, dice(i, 3))); flakes.put(i, p, q, fall * (0.7 + 0.6 * dice(i, 4))) } flakes.send()
        // ---------- tock, tock, tock ----------
        const i = Math.min(2, Math.max(0, Math.floor((t - KNOCK + 0.3) / BEAT))), moved = ramp(t, KNOCK + i * BEAT - 0.3, KNOCK + i * BEAT - 0.1), from = SPOTS[Math.max(0, i - 1)], hit = SPOTS.reduce((s, _, n) => s + hold(t, KNOCK + n * BEAT - 0.14, KNOCK + n * BEAT - 0.06, KNOCK + n * BEAT, KNOCK + n * BEAT + 0.05), 0), listens = hold(t, HUH - 0.4, HUH - 0.2, HUH + 0.1, HUH + 0.2), shock = hold(t, HUH + 0.1, HUH + 0.2, LAND, LAND + 0.3), chase = part(t, LAND + 0.45, END + 0.6)
        judge.g.visible = t > GOLD; judge.g.position.lerpVectors(from, SPOTS[i], moved); if (chase > 0) { RUNS.getPoint(chase * 0.8, p); judge.g.position.lerp(p, ramp(chase, 0, 0.1)).setY(land.ground(judge.g.position.x, judge.g.position.z) + 0.01) } judge.g.position.y += 0.1 * hop(t, HUH + 0.1, HUH + 0.35) + (chase > 0 ? 0.03 * Math.abs(Math.sin(t * 16)) : 0); judge.g.rotation.set(0.25 * listens, chase > 0 ? -Math.PI / 2 : lerp(2.9, 2.2, ramp(t, HUH - 0.3, HUH)), 0, 'YXZ'); judge.walk(t * 16, chase > 0 || (moved > 0 && moved < 1) ? 0.8 : 0); judge.armR.rotation.x = chase > 0 ? -2.4 + 0.4 * Math.sin(t * 16) : -1.5 * hit - 0.7 - 1.2 * shock; judge.armL.rotation.x = chase > 0 ? -1.3 : -1.6 * listens - 2 * shock; judge.head.rotation.z = 0.35 * listens
        const drop = part(t, DROP, LAND), run = part(t, LAND + 0.2, END + 0.35), sway = 0.12 * Math.sin(t * 3) * (1 - drop) + 0.25 * boing(t, HUH, 14, 3), paws = 1 - drop; puss.g.scale.setScalar(CAT); puss.g.visible = t > GOLD - 0.4
        if (run > 0) { RUNS.getPoint(run * 0.95, p); p.y = land.ground(p.x, p.z) + 0.17 + 0.07 * Math.abs(Math.sin(t * 13)); puss.g.position.copy(p); puss.g.rotation.set(1.15, -Math.PI / 2, 0, 'YXZ') } else { puss.g.position.copy(HOOK).setY(HOOK.y - 0.24 * CAT); p.copy(LOW).setY(LOW.y + 0.16); puss.g.position.lerp(p, drop * drop); puss.g.position.y += 0.1 * hop(drop, 0, 1); puss.g.rotation.set(0, 0.2 * hold(t, HUH, HUH + 0.2, DROP - 0.3, DROP), sway) }
        puss.paws.forEach((m, n) => { m.rotation.x = run > 0 ? 1 + 0.8 * Math.sin(t * 26 + n) : 0.9 * (1 - paws) }); puss.feet.forEach((m, n) => { m.rotation.x = run > 0 ? 0.9 * Math.sin(t * 26 + n + 1.6) : 0.3 * Math.sin(t * 5 + n * 2) * paws }); puss.tail.rotation.z = 0.5 * Math.sin(t * 6); puss.head.rotation.set(0, lerp(0, -0.5, hold(t, HUH, HUH + 0.2, DROP, LAND)), 0.2 * Math.sin(t * 2.5)); prize.visible = drop > 0
      },
    }
  },
})
/** The poles of a rack: how high, and how far from the middle. */
const ROWS = [[0.2, 0.15], [0.33, 0.085], [0.45, 0.025]] as const
