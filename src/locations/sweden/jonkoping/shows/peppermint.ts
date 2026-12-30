import * as T from 'three'
import { TAU, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { beat, chord, follow, onLand, pace, pen } from '@/engine/stagecraft'
import { NAME, ROUND, V, cover, folk, from, site } from '../stage'

export const title = 'One peppermint, please'
const YAW = -50, WIDE = 10.4, RED = '#d8202a', CREAM = '#fff8ec', HALF = 0.076, TWIST = 1.7

/** Red and white around the stick: one broad stripe and two thin ones. */
const stripes = () => { const n = 96, data = new Uint8Array(n * 4), r = new T.Color(RED), w = new T.Color(CREAM); for (let i = 0; i < n; i++) { const k = i / n, c = k < 0.34 || (k > 0.5 && k < 0.58) || (k > 0.76 && k < 0.84) ? r : w; data.set([...c.clone().convertLinearToSRGB().toArray().map((v) => Math.round(v * 255)), 255], i * 4) } const t = new T.DataTexture(data, n, 1); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t }

export default defineFinale({
  text: 'The longest peppermint stick in the world was made in 1989, and measured 287.7 metres. The heaviest, from 2003, weighed more than two tonnes. Both are in the records. How long it took to eat them is not.',
  source: 'https://en.wikipedia.org/wiki/Polkagris',

  // A child would like one peppermint. The whole lump rolls off the counter, unwinds across the country and turns into the name, with the sweet maker behind it. What he catches is exactly one peppermint. So he keeps the rest.
  show(stage) {
    const { kit, sound, sparks, perform } = stage, s = site(stage, 12.75, -9.25, YAW, { deep: 3.4 }), { g, y, aim, out } = s, NUDGE = 1.75, OFF = 2.15, GO = 3.0, DONE = 11.6, CAUGHT = 12.35, GIVEN = 13.7, LOOK = 15.2, SIT = 16.2, BITE = [17.0, 17.6, 18.2], END = 19.2
    const name = onLand(stage, NAME, y, { at: [0, 0], wide: WIDE, own: ROUND }), S = name.size, line = pen(name.strokes, 0.4), W = WIDE / 2, FRONT = 1.3

    // The first frost: it covers the lake as well, and red looks its best on it.
    const rime = cover(s, new T.MeshStandardMaterial({ color: '#c4dbe8', roughness: 0.75 }), { a: 0.3, b: 0.15, wide: 13.6, deep: 3.9, over: 0.03 })

    // ---------- the stick ----------
    const map = stripes(), candy = new T.MeshStandardMaterial({ map, roughness: 0.28 })
    const rope = (st: Stroke, start: number) => {
      const n = Math.ceil(st.long / 0.025), M = 14, pos: number[] = [], uv: number[] = [], ix: number[] = []
      for (let k = 0; k <= n; k++) { const p = st.at(k / n), w = st.way(k / n); for (let e = 0; e <= M; e++) { const a = (e / M) * TAU, c = Math.cos(a) * HALF; pos.push(...name.put(p.x - w.y * c, p.y + w.x * c, HALF * (0.92 + Math.sin(a))).toArray()); uv.push(e / M + (start + (k / n) * st.long) * TWIST, 0.5) } if (k < n) for (let e = 0; e < M; e++) { const q = k * (M + 1) + e; ix.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1) } }
      const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(ix); geo.computeVertexNormals(); const m = new T.Mesh(geo, candy); m.userData.keep = m.userData.ghost = true; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m)
      const knob = (k: number) => { const p = st.at(k), c = new T.Mesh(new T.SphereGeometry(HALF * S * 0.995, 14, 10), candy); c.position.copy(name.put(p.x, p.y, HALF * 0.92)); c.userData.keep = c.userData.ghost = true; g.add(c); return c }, ends = [knob(0), knob(1)], corners = Array.from({ length: n - 1 }, (_, i) => i + 1).filter((k) => st.way((k - 0.5) / n).dot(st.way((k + 0.5) / n)) < 0.9).map((k) => ({ c: knob(k / n), k: k / n }))
      return (d: number) => { const k = part(d, start, start + st.long); m.visible = ends[0].visible = k > 0; ends[1].visible = k >= 1; geo.setDrawRange(0, Math.round(k * n) * M * 6); corners.forEach((q) => (q.c.visible = k > q.k)) }
    }, ropes = name.strokes.map((st, i) => rope(st, line.starts[i]))
    // The lump it all comes from: the same stick, wound up.
    const ball = kit.live(g), skin = (() => { const q = new T.SphereGeometry(1, 40, 28), at = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < at.count; i++) u.setXY(i, Math.atan2(at.getZ(i), at.getX(i)) / TAU * 3 + Math.acos(Math.max(-1, Math.min(1, at.getY(i)))) * 1.3, 0.5); return q })()
    { const m = new T.Mesh(skin, candy); m.castShadow = true; m.userData.keep = true; ball.add(m) } // the seam of the stripes is a whole number of turns

    // ---------- the stall ----------
    const SX = -6.05, SZ = -0.15, sy = y(SX, SZ), stall = kit.live(g, SX, sy, SZ), TOP = 0.42
    kit.box(stall, '#a8845c', 1.7, 0.4, 1.3, 0, -0.39, 0.05); kit.box(stall, '#f3ead6', 1.24, TOP - 0.05, 0.42); kit.box(stall, '#c9a36a', 1.34, 0.05, 0.5, 0, TOP - 0.05, 0); kit.box(stall, '#f3ead6', 1.24, 1.2, 0.04, 0, 0, -0.62); for (const x of [-0.6, 0.6]) kit.box(stall, '#fffaf0', 0.05, 1.3, 0.05, x, 0, 0.2)
    for (let i = 0; i < 9; i++) kit.box(stall, i % 2 ? CREAM : RED, 0.153, 0.03, 1.0, -0.612 + i * 0.153, 1.24, -0.18).rotation.x = 0.2
    kit.sign(stall, 'POLKAGRISAR', 0.14, 0, 0.2, 0.216, { bg: '#fff8ec', ink: '#a81c24' }); const jar = (x: number) => { kit.disk(stall, '#dbeef2', 0.06, 0.13, x, TOP, -0.05); for (let i = 0; i < 4; i++) kit.rod(stall, i % 2 ? RED : CREAM, [x + 0.03 * Math.cos(i * 1.6), TOP + 0.05, -0.05 + 0.03 * Math.sin(i * 1.6)], [x + 0.05 * Math.cos(i * 1.6), TOP + 0.21, -0.05 + 0.05 * Math.sin(i * 1.6)], 0.012) }; jar(-0.5); jar(-0.35)

    // ---------- the sweet maker and the child ----------
    const man = folk(kit, g, '#fffdf6', { hat: RED, trousers: '#33415c', hair: '#8a5a34' }, 0.86); kit.box(man.g, RED, 0.15, 0.2, 0.02, 0, 0.12, 0.1); for (const q of [-1, 1]) { const m = kit.ball(man.g, '#8a5a34', 0.034, q * 0.03, 0.4, 0.088, 0.013, 0.012); m.rotation.z = -q * 0.3 }
    const kid = folk(kit, g, '#3f86c4', { trousers: '#c9973f', scarf: '#f2c230' }, 0.6), coin = kit.live(g); { const c = kit.disk(coin, '#f0c040', 0.045, 0.014, 0, 0, 0.007); c.rotation.x = -Math.PI / 2 } const crumbs = kit.live(g); for (let i = 0; i < 3; i++) kit.box(crumbs, i % 2 ? RED : CREAM, 0.05, 0.03, 0.04, (i - 1) * 0.1, 0, (i % 2) * 0.08)

    const total = line.long, far = (t: number) => total * pace(t, GO, DONE, 0.07), size = (t: number) => { const left = 1 - far(t) / total; return lerp(0.08, 0.34, left ** 0.42) }
    const START = V(SX + 0.36, sy + TOP + 0.34, SZ - 0.02), first = (() => { const v = line.at(0); return name.put(v.x, v.y) })(), CATCH = V(W - 0.05, 0, FRONT + 0.1), hands = V(0, 0.36, 0.27).multiplyScalar(0.86)
    CATCH.y = y(CATCH.x, CATCH.z)
    const p = V(), q = V(), w = V(), axis = V(), spin = (o: T.Object3D, t: number) => { const d = far(t); line.way(Math.min(total - 0.05, d), 0.08, w); axis.set(w.y === 0 ? 0 : -w.y, 0, -w.x).normalize(); o.quaternion.setFromAxisAngle(axis, (t < GO ? (t - OFF) * 7 : d * S * 2.6)) }
    /** Where the lump is: on the counter, on its way down, along the pen, and at last in two hands. */
    const lump = (t: number, o = V()) => {
      const r = size(t)
      if (t < OFF) return o.copy(START).add(V(0.24 * ramp(t, NUDGE, OFF), 0, 0))
      if (t < GO) { const k = part(t, OFF, GO); o.lerpVectors(START, first, k); o.x += 0.24 * (1 - k); o.y = Math.max(y(o.x, o.z) + r + 0.16 * hop(k, 0.42, 0.8), START.y - 2.2 * (k * 1.5) ** 2); return o }
      if (t < DONE) { const v = line.at(far(t)); name.put(v.x, v.y, v.z, o); o.y += r + (line.down(far(t)) ? HALF * S * 0.9 : 0); return o }
      const v = line.at(total), k = part(t, DONE, CAUGHT); name.put(v.x, v.y, 0, q); q.y += r; o.lerpVectors(q, p.copy(CATCH).add(hands).add(V(0, 0.02, -0.55)), k); o.y += 0.75 * hop(k, 0, 1); return o
    }
    // Close to the letters at first: there is a house in the way.
    const runner = (t: number, late: number, b: number, o: T.Vector3) => { const l = lump(Math.min(DONE, t - late)), k = ramp(t, OFF, GO + 0.7); o.set(lerp(SX + 0.95, Math.min(CATCH.x + (b > 1.35 ? -0.95 : 0), l.x), k), 0, lerp(SZ + 0.35, lerp(0.9, b, ramp(o.x, -2.9, -1.7)), k)); return o.setY(y(o.x, o.z)) }
    const JIG = ['67:.5 72:.5 76:.5 72:.5', '74:.5 71:.5 67:1', '65:.5 69:.5 72:.5 69:.5', '71:.5 74:.5 79:1'], crunch = (at: number): Cue => [at, () => { sound.hiss({ from: 3600, to: 900, dur: 0.12, vol: 0.24 }); sound.note(96, { voice: 'wood', dur: 0.04, vol: 0.15 }); const v = line.at(total - 0.1); sparks.burst(out(...name.put(v.x, v.y, 0.25).toArray() as [number, number, number]), { n: 12, colors: [RED, CREAM], size: 0.028, speed: 0.6, up: 1 }) }]
    return {
      seconds: END,
      cues: [
        [0.7, () => sound.tune('84:.5 88:1', { bpm: 260, voice: 'glass', vol: 0.12 })], [NUDGE, () => { sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.25 }) }], [OFF, () => sound.glide(520, 160, { dur: 0.45, vol: 0.12, type: 'triangle' })], [OFF + 0.5, () => { sound.note(36, { voice: 'wood', dur: 0.25, vol: 0.34 }); sparks.burst(out(SX + 0.85, y(SX + 0.85, SZ) + 0.1, SZ), { n: 14, colors: ['#c9d2bb', '#aeb5a2'], up: 1 }) }],
        // A polka, which is where the sweet has its name from.
        ...beat(GO, 0.4, 21, (i) => { sound.note([48, 55, 47, 55, 53, 57, 43, 55][i % 8], { voice: 'wood', dur: 0.12, vol: 0.17 }); sound.note([64, 67, 65, 69][i % 4], { voice: 'wood', dur: 0.06, vol: 0.08, delay: 0.2 }) }), ...beat(GO, 0.8, 10, (i) => sound.tune(JIG[i % 4], { bpm: 150, voice: 'glass', vol: 0.09 })), ...line.starts.slice(1).map((d): Cue => { let t = GO; while (far(t) < d && t < DONE) t += 0.02; return [t, () => sound.note(91, { voice: 'wood', dur: 0.05, vol: 0.13 })] }),
        [DONE, () => sound.glide(420, 900, { dur: 0.5, vol: 0.09, type: 'triangle' })], [CAUGHT, () => sound.tune('72:.25 79:1', { bpm: 200, voice: 'glass', vol: 0.12 })], [GIVEN, () => sound.tune('76:.5 79:.5 84:1', { bpm: 260, voice: 'glass', vol: 0.12 })], [GIVEN + 0.45, () => sound.note(93, { voice: 'bell', dur: 0.4, vol: 0.12 })],
        [LOOK, () => { perform('polkagris', 'oaks'); sound.tune('67:.5 72:.5 76:.5 79:.5 84:2', { bpm: 220, voice: 'glass', vol: 0.1 }) }], chord(sound, LOOK + 0.1, [48, 55, 60, 64], { dur: 1.8 }), ...BITE.map(crunch), chord(sound, BITE[2] + 0.15, [48, 55, 60, 64, 72], { dur: 1 }),
      ],
      shots: [{ at: 0, turn: from(YAW + 12), pitch: 24, near: 0.075, target: aim(SX + 0.4, sy + 0.5, SZ + 0.1) }, { at: OFF, turn: from(YAW + 10), pitch: 25, near: 0.08, target: aim(SX + 0.6, sy + 0.45, SZ + 0.05) },
        ...follow((t) => out(...(lump(t).toArray() as [number, number, number])), GO, 5.6, (t) => ({ turn: from(YAW + lerp(8, 3, part(t, GO, 5.6))), pitch: lerp(32, 48, part(t, GO, 5.6)), near: lerp(0.13, 0.21, part(t, GO, 5.6)), off: [0, 0, 0] })), { at: 8.6, turn: from(YAW), pitch: 58, near: 0.31, target: aim(0, 0.7, 0.2) }, { at: DONE - 0.6, turn: from(YAW), pitch: 58, near: 0.31, target: aim(0, 0.7, 0.2) }, { at: CAUGHT + 0.1, turn: from(YAW - 6), pitch: 27, near: 0.085, target: aim(CATCH.x - 0.3, CATCH.y + 0.38, CATCH.z - 0.1) }, { at: GIVEN + 0.7, turn: from(YAW - 6), pitch: 27, near: 0.085, target: aim(CATCH.x - 0.3, CATCH.y + 0.38, CATCH.z - 0.1) },
        { at: LOOK + 0.5, turn: from(YAW), pitch: 58, near: 0.31, target: aim(0, 0.7, 0.2) }, { at: SIT + 0.2, turn: from(YAW), pitch: 57, near: 0.305, target: aim(0, 0.7, 0.2) }, { at: BITE[0] + 0.3, turn: from(YAW - 12), pitch: 30, near: 0.1, target: aim(W - 0.5, 0.95, 0.35) }, { at: END, turn: from(YAW - 10), pitch: 31, near: 0.105, target: aim(W - 0.5, 0.95, 0.35) }],
      light: (t) => ({ night: 0, sky: ['#7fb2e0', '#f3e6da'], sun: '#fff0d2', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        rime.spread(ramp(t, 0, 0.5)); stall.scale.setScalar(Math.max(0.01, pop(part(t, 0, 0.4)))); const d = t < GO ? 0 : far(t), eaten = 0.075 * BITE.filter((b) => t >= b).length; ropes.forEach((r) => r(d - eaten))
        ball.visible = t < GIVEN + 0.25; lump(t, ball.position); ball.scale.setScalar(size(t)); if (t > OFF) spin(ball, Math.min(t, DONE)); else ball.quaternion.setFromAxisAngle(V(0, 0, 1), -0.6 * ramp(t, NUDGE, OFF) + 0.05 * Math.sin(t * 5))
        // ---------- he bends down for the coin and bumps the counter ----------
        const run = t > OFF + 0.25 && t < DONE, tired = t >= DONE, sit = ramp(t, SIT, SIT + 0.5), bend = hold(t, NUDGE - 0.35, NUDGE, OFF - 0.05, OFF + 0.2)
        if (t < OFF + 0.25) { man.g.position.set(SX - 0.2 + 0.14 * bend, sy + 0.2, SZ - 0.36); man.g.rotation.set(0.35 * bend, 0.5 * bend, 0) } else { runner(t - 0.1, 0.12, FRONT, p); if (t < GO) p.lerp(q.set(SX + 0.75, y(SX + 0.75, SZ - 0.3), SZ - 0.36), 1 - ramp(t, OFF + 0.25, GO)); if (tired) p.lerp(CATCH, ramp(t, DONE, DONE + 0.3)); man.g.position.copy(p); man.g.position.y += run ? 0.05 * Math.abs(Math.sin(t * 14)) : 0; const back = lerp(1.5, lerp(-1.35, 2.7, ramp(t, LOOK - 0.3, LOOK)), ramp(t, CAUGHT + 0.3, CAUGHT + 0.6)); man.g.rotation.set(run ? 0.16 : 0, run ? 1.75 : lerp(1.7, tired && t < CAUGHT + 0.3 ? 2.9 : back, ramp(t, DONE, DONE + 0.25)), 0) }
        if (sit > 0) { const v = line.at(total - 0.62), seat = name.put(v.x + 0.02, v.y - 0.27, HALF * 1.9, w); man.g.position.lerp(seat, sit); man.g.position.y += 0.35 * hop(sit, 0, 1) - 0.06 * sit; man.g.rotation.y = lerp(2.7, 0.15, sit) }
        { const up = run ? 1 : 0, get = hold(t, DONE + 0.05, DONE + 0.35, CAUGHT + 9, CAUGHT + 10) * (1 - ramp(t, GIVEN + 0.3, GIVEN + 0.6)), pay = hold(t, GIVEN + 0.35, GIVEN + 0.6, LOOK + 0.7, SIT), eat = sit * (0.6 + 0.4 * Math.max(...BITE.map((b) => hold(t, b - 0.25, b - 0.03, b + 0.05, b + 0.25)))); man.arms.forEach((a, i) => { a.rotation.x = -2.2 * up - 1.35 * get - (i ? 1.3 * pay : 0) - 1.95 * eat - 0.9 * bend + 0.35 * Math.sin(t * 14 + i * 3) * up; a.rotation.z = (i ? -1 : 1) * (0.3 * eat + 0.2 * get) }) }
        // ---------- one child, one coin ----------
        const hop1 = 0.06 * Math.abs(Math.sin(t * 12)), come = ramp(t, 0.1, 0.8); if (t < OFF + 0.35) { kid.g.position.set(lerp(SX + 1.3, SX + 0.34, come), sy + (come < 1 ? hop1 : 0), SZ + lerp(0.75, 0.46, come)); kid.g.rotation.y = Math.PI + 0.35 + 0.9 * (1 - come) } else { runner(t - 0.25, 0.5, FRONT + 0.22, p); kid.g.position.lerpVectors(V(SX + 0.34, sy, SZ + 0.46), p, ramp(t, OFF + 0.35, GO + 0.6)); kid.g.position.y += t < DONE + 0.4 ? hop1 : 0; kid.g.rotation.y = 1.7 }
        const leave = ramp(t, GIVEN + 0.8, GIVEN + 2.6); kid.g.position.x -= 3.2 * leave; kid.g.position.z += 0.25 * leave; if (leave > 0) { kid.g.position.y = y(kid.g.position.x, kid.g.position.z) + 1.4 * hop1; kid.g.rotation.y = lerp(1.7, -1.5, ramp(t, GIVEN + 0.7, GIVEN + 0.95)) } kid.g.visible = leave < 1
        const show = hold(t, 0.5, 0.8, NUDGE + 0.1, OFF), take = ramp(t, GIVEN - 0.3, GIVEN), yay = hold(t, GIVEN + 0.5, GIVEN + 0.7, END, END + 1); kid.arms[1].rotation.x = -2.0 * show - 1.5 * hold(t, GIVEN + 0.05, GIVEN + 0.25, GIVEN + 0.5, GIVEN + 0.65); kid.arms[0].rotation.x = -1.6 * take - 1.2 * yay
        if (t > GIVEN) { p.set(-0.09, 0.32 + 0.19 * Math.sin(kid.arms[0].rotation.x * -1 - 1.57), 0.2 * Math.max(0, Math.sin(-kid.arms[0].rotation.x))).multiplyScalar(0.6).applyAxisAngle(V(0, 1, 0), kid.g.rotation.y).add(kid.g.position); ball.position.lerp(p, ramp(t, GIVEN, GIVEN + 0.2)); ball.visible = leave < 1 && leave < 0.98 }
        // The coin goes from one hand into the other.
        { const held = V(0.1, 0.52, 0.12).multiplyScalar(0.6).applyAxisAngle(V(0, 1, 0), kid.g.rotation.y).add(kid.g.position), his = V(0.1, 0.35, 0.21).multiplyScalar(0.86).applyAxisAngle(V(0, 1, 0), man.g.rotation.y).add(man.g.position); coin.visible = (t > 0.45 && t < OFF) || (t > GIVEN + 0.1 && t < SIT + 0.1); coin.position.lerpVectors(held, his, ramp(t, GIVEN + 0.3, GIVEN + 0.5)); coin.rotation.y = kid.g.rotation.y + 1.2 * Math.sin(t * 6) }
        crumbs.visible = t > BITE[1]; { const v = line.at(total); name.put(v.x - 0.1, v.y - 0.16, 0.02, crumbs.position) }
      },
    }
  },
})
