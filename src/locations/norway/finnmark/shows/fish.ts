import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, follow, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { NAME, clear, ground, shelf } from '../stage'

export const title = 'It was this big'
/** A lake on the high plain, frozen, in the light of April. */
const ICE = 1.72, X = -7.3, Z = 7.1, HOLE = V(-10.6, ICE, 9.95), LAST = V(X, ICE, 9.95)

export default defineFinale({
  text: 'The municipality of Porsanger has 4,000 fishing lakes, so you may well get one to yourself. Late in the winter, when the sun is back, you go out by snowmobile or on skis and drill a hole. How big the fish was is up to you.',
  source: 'https://nordnorge.com/en/artikkel/there-are-four-thousand-fishing-lakes-in-porsanger/',

  // A fish bites and pulls the fisherman all over the lake, sledge and coffee and all. When it is out at last it is as long as a finger. That is not how he tells it.
  show(stage) {
    const { kit, root, sound, sparks } = stage; clear(stage, (p) => p.x > -17 && p.x < 2.5 && p.z > 2 && p.z < 13)
    const BITE = 1.35, GO = 2.35, WRITE = 3.2, DONE = 10.7, STOP = 11.5, OUT = 13.35, TELL = 14.75, WIDE = 15.5, END = 19.2
    const floor = ground(stage), lake = shelf(root, floor, () => ICE, { at: [X, 7.5], wide: 17.2, deep: 7.4, bank: 2, colors: ['#2c7391', '#2a6e8d', '#30799a', '#296a88'], edge: ['#f6fafc', '#eaf2f7', '#dfeaf2'], rough: 0.3 })
    const name = onLand(stage, NAME, () => ICE, { at: [X, Z], wide: 14.6 }), S = name.strokes, line = pen(S, 0.1), put = (x: number, y: number, z: number) => name.put(x, y, z)
    const snow = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#9fc4d8', emissiveIntensity: 0.25, side: T.DoubleSide }), track = band(root, S, line.starts, snow, { half: 0.082, z: 0.012, put })
    // Old cracks, and snow that the wind has left lying around.
    const pale = new T.MeshStandardMaterial({ color: '#5fa3bb', roughness: 0.6 }), over = kit.live(root); for (let i = 0; i < 26; i++) { let x = X + (dice(i) - 0.5) * 13.5, z = 7.5 + (dice(i, 1) - 0.5) * 5.6, a = dice(i, 2) * 6.3; for (let k = 0; k < 4; k++) { const l = 0.3 + 0.5 * dice(i, k + 5); if (Math.hypot((x - X) / 7.6, (z - 7.5) / 3.1) > 1) break; const b = kit.box(over, pale, l, 0.006, 0.018, x + Math.cos(a) * l / 2, ICE, z - Math.sin(a) * l / 2); b.rotation.y = a; x += Math.cos(a) * l; z -= Math.sin(a) * l; a += (dice(i, k) - 0.5) * 1.6 } }
    for (let i = 0; i < 84; i++) { const a = (i / 84) * 6.283, r = 0.22 + 0.3 * dice(i, 4), c = Math.cos(a), s = Math.sin(a), e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6; kit.ball(over, '#f4f9fc', r, X + e(c) * (8.5 + 0.35 * dice(i, 7)), ICE - 0.05, 7.5 + e(s) * (3.65 + 0.3 * dice(i, 8)), 0.11 + 0.12 * dice(i, 6), r * 0.8) }

    // ---------- the fishermen ----------
    const hole = (p: T.Vector3) => { const g = kit.live(root, p.x, p.y, p.z); kit.disk(g, '#0f3346', 0.17, 0.008); const r = kit.ring(g, '#eef6fa', 0.19, 0.035, 0, 0.012, 0); r.rotation.x = Math.PI / 2; return g }; hole(HOLE); hole(LAST.clone().add(V(0, 0, 0.85)))
    const sled = kit.live(root); kit.area(sled, '#d9573c', [[-0.3, -0.52], [0.3, -0.52], [0.3, 0.38], [0, 0.72], [-0.3, 0.38]], { y: 0.02, h: 0.12 }); kit.ball(sled, '#c9b196', 0.29, 0, 0.16, -0.04, 0.05, 0.4); kit.ball(sled, '#efe3d0', 0.12, 0, 0.175, -0.35, 0.05, 0.12)
    const man = kit.person(sled, 0, 0.02, -0.12, { coat: '#d8362e', trousers: '#2f3a52', hat: '#ffd24a', size: 1.5 }), beard = kit.ball(man.head, '#c98a4a', 0.062, 0, 0.022, 0.045, 0.05, 0.05); beard.name = 'beard'; for (const a of [man.armL, man.armR]) kit.ball(a, '#ffd24a', 0.036, a === man.armL ? -0.028 : 0.028, -0.147, 0)
    const cup = kit.live(sled, 0.27, 0.15, 0.12); kit.disk(cup, '#3f8a5a', 0.05, 0.2); kit.disk(cup, '#e9ece8', 0.042, 0.05, 0, 0.2, 0)
    const rod = kit.live(root), wire = kit.live(root), tip = V(), hand = V(); kit.rod(rod, '#6b4a30', [-0.16, 0, 0], [0.12, 0, 0], 0.028); kit.rod(rod, '#e8c26a', [0.1, 0, 0], [0.62, 0, 0], 0.013); const unit = kit.mesh(wire, new T.CylinderGeometry(0.008, 0.008, 1, 5).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), '#f3f6f7'); unit.castShadow = false
    // Two who have seen this before, on their buckets.
    const pals = [[-1.25, 0.32, '#2f7fa8', '#f4f1ea'], [1.25, 0.32, '#5d8f4a', '#d8573c']].map(([dx, dz, coat, hat], i) => { const p = kit.person(root, X + (dx as number), ICE + 0.11, LAST.z + (dz as number), { coat: coat as string, hat: hat as string, hair: '#c8c2b8', size: 1.5 }); p.legL.rotation.x = p.legR.rotation.x = -1.4; kit.disk(root, i ? '#e2a32e' : '#8a949c', 0.15, 0.32, X + (dx as number), ICE, LAST.z + (dz as number), 0.17); p.armL.rotation.x = p.armR.rotation.x = -0.9; const own = hole(V(X + (dx as number) * 1.35, ICE, LAST.z + (dz as number) + 0.62)); own.scale.setScalar(0.8); kit.rod(p.armR, '#6b4a30', [0.028, -0.14, 0], [0.03, -0.28, 0.24], 0.012); return p })

    // ---------- the fish, as it seems, and as it is ----------
    const shape = (p: T.Object3D, c: string | T.Material, k: number, flat = 1) => { kit.ball(p, c, 0.5 * k, 0, 0, 0, 0.17 * k * flat, 0.2 * k); const t = kit.mesh(p, new T.ConeGeometry(0.2 * k, 0.3 * k, 4).rotateZ(-Math.PI / 2).scale(1, flat * 0.3, 1), c, -0.58 * k, 0, 0); return t }
    const shadow = kit.live(root); { const m = new T.MeshBasicMaterial({ color: '#0b2c3d', transparent: true, opacity: 0.62, depthWrite: false }); kit.mesh(shadow, new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2).scale(0.8, 1, 0.24), m); kit.mesh(shadow, new T.CircleGeometry(0.34, 3).rotateX(-Math.PI / 2), m, -0.92, 0, 0); for (const s of [-1, 1]) kit.mesh(shadow, new T.CircleGeometry(0.2, 3).rotateX(-Math.PI / 2), m, 0.15, 0, s * 0.25) }
    const tiny = kit.live(root); shape(tiny, '#dfe9f0', 0.2); for (const s of [-1, 1]) kit.ball(tiny, '#1d1a24', 0.011, 0.055, 0.012, s * 0.028)
    // His arms, once he gets going.
    const story = kit.live(root), sleeves = [-1, 1].map((s) => { const g = kit.live(story), r = kit.live(g), h = kit.live(g); kit.mesh(r, new T.CylinderGeometry(0.062, 0.062, 1, 10).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), '#d8362e'); kit.ball(h, '#ffd24a', 0.1, 0, 0, 0, 0.12, 0.05); kit.ball(h, '#ffd24a', 0.04, -0.05 * s, 0.09, 0.02, 0.07); kit.ring(h, '#f4f1ea', 0.066, 0.02, -s * 0.09, 0, 0).rotation.y = Math.PI / 2; return { g, r, h, s } })

    const p = V(), w = V(), q = V(), at0 = HOLE.clone().add(V(-0.1, 0, -0.75)), a0 = put(...(line.at(0).toArray() as [number, number, number])), a1 = put(...(line.at(line.long).toArray() as [number, number, number])), halt = LAST.clone()
    const far = (t: number) => pace(t, WRITE, DONE, 0.05) * line.long
    /** Where the sledge is. It is pulled, so it can't choose. */
    const sledge = (t: number, out = V()) => { if (t < WRITE) { const k = part(t, GO, WRITE); return out.lerpVectors(at0, a0, k * k * (1.6 - 0.6 * k)) } if (t < DONE) { const v = line.at(far(t)); return name.put(v.x, v.y, v.z, out) } const k = 1 - (1 - part(t, DONE, STOP)) ** 2; return out.lerpVectors(a1, halt, k).add(V(0.9 * Math.sin(k * Math.PI), 0, 0.25 * Math.sin(k * Math.PI))) }
    const course = (t: number) => { if (t < GO) return 0; if (t < WRITE) { p.subVectors(a0, at0); return Math.atan2(p.x, p.z) } if (t < DONE) { const v = line.way(far(t), 0.09); return Math.atan2(v.x, -v.y) } p.copy(sledge(Math.min(STOP, t + 0.04))).sub(sledge(Math.min(STOP - 0.04, t))); return Math.atan2(p.x, p.z) }
    const bait = (t: number, out = V()) => t < GO ? out.copy(HOLE) : t < DONE ? (sledge(Math.min(DONE, t + 0.17), out), out.setY(ICE)) : out.copy(LAST).add(V(0, 0, 0.85)).lerp(a1, 1 - ramp(t, DONE, STOP - 0.2)).setY(ICE)
    const ride = Array.from({ length: Math.floor((DONE - WRITE) / 0.24) }, (_, i): Cue => [WRITE + i * 0.24, () => { sledge(WRITE + i * 0.24, p); sparks.burst([p.x, ICE + 0.05, p.z], { n: 7, colors: ['#ffffff', '#dff0f7'], up: 0.9, speed: 0.9, size: 0.05, life: 0.6 }) }])
    const POLKA = '69:.5 73:.5 76:.5 73:.5 81:.5 78:.5 76:1 74:.5 78:.5 81:.5 78:.5 76:.5 73:.5 71:1 69:.5 73:.5 76:.5 81:.5 85:.5 83:.5 81:1 80:.5 78:.5 76:.5 74:.5 73:.5 71:.5 69:1'
    const mid: [number, number, number] = [X, ICE, 7.95]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 500, to: 800, dur: 1.6, vol: 0.05 })], ...[0.25, 0.75].map((d): Cue => [d, () => sound.note(76, { voice: 'wood', dur: 0.05, vol: 0.06 })]),
        [BITE, () => { sound.note(88, { voice: 'bell', dur: 0.3, vol: 0.1 }); sound.note(88, { voice: 'bell', dur: 0.3, vol: 0.1, delay: 0.22 }) }], [BITE + 0.55, () => { sound.note(91, { voice: 'bell', dur: 0.4, vol: 0.12 }); sound.glide(180, 420, { dur: 0.5, vol: 0.07, type: 'sawtooth' }) }],
        [GO, () => { sound.glide(500, 1500, { dur: 0.5, vol: 0.1 }); sound.hiss({ from: 700, to: 2600, dur: 0.8, vol: 0.2 }); sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.3 }) }],
        [WRITE, () => sound.tune(POLKA, { bpm: 236, voice: 'wood', vol: 0.13 })], ...beat(WRITE, 0.254, 29, (i) => sound.note(i % 2 ? 57 : [45, 45, 50, 50, 52, 52, 45][Math.floor(i / 4) % 7], { voice: i % 2 ? 'glass' : 'wood', dur: 0.14, vol: i % 2 ? 0.05 : 0.2 })), ...beat(WRITE, 0.62, 12, (i) => sound.hiss({ from: 2200 + 600 * (i % 2), to: 1500, dur: 0.6, vol: 0.09 })), ...ride,
        [DONE, () => { sound.glide(1500, 300, { dur: 0.8, vol: 0.08 }); sound.hiss({ from: 2600, to: 500, dur: 0.8, vol: 0.2 }) }], [STOP, () => { sound.note(45, { voice: 'wood', dur: 0.4, vol: 0.35 }); sparks.burst(halt, { n: 26, colors: ['#ffffff', '#dff0f7'], up: 1.6, speed: 1.5, size: 0.06 }) }],
        ...beat(STOP + 0.45, 0.3, 4, (i) => sound.glide(150 + 40 * i, 230 + 60 * i, { dur: 0.24, vol: 0.08, type: 'sawtooth' })), [OUT, () => { sound.glide(500, 1700, { dur: 0.12, vol: 0.14 }); sparks.burst(LAST.clone().add(V(0, 0.1, 0.85)), { n: 12, colors: ['#bfe4f0', '#ffffff'], up: 1.3, speed: 0.5, size: 0.035 }) }], [OUT + 0.55, () => sound.tune('91:.5 90:1', { bpm: 170, voice: 'glass', vol: 0.09 })],
        [TELL, () => sound.glide(170, 260, { dur: 0.35, vol: 0.09, type: 'triangle' })], [WIDE - 0.1, () => { sound.glide(220, 1300, { dur: 1.6, vol: 0.1, type: 'triangle' }) }], [WIDE + 1.55, () => { sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.35 }); sound.tune('69:.5 73:.5 76:.5 81:2', { bpm: 230, voice: 'brass', vol: 0.09 }) }], chord(sound, WIDE + 1.7, [45, 57, 61, 64, 69], { dur: 1.9 }),
      ],
      shots: [
        { at: 0, turn: 24, pitch: 17, near: 0.07, target: [HOLE.x, ICE + 0.35, HOLE.z - 0.4] }, { at: GO - 0.15, turn: 14, pitch: 19, near: 0.074, target: [HOLE.x, ICE + 0.35, HOLE.z - 0.4] }, { at: WRITE + 0.1, turn: 4, pitch: 34, near: 0.17, target: [-12, ICE, 7.8] },
        ...follow((t) => sledge(t).lerp(V(X, ICE, Z + 0.2), 0.3 + 0.4 * ramp(t, 6, 9)), WRITE + 0.6, 9.3, (t) => ({ turn: 0, pitch: lerp(36, 50, ramp(t, 4, 9)), near: lerp(0.18, 0.33, ramp(t, 4, 9)) }), 0.5),
        { at: DONE, turn: 0, pitch: 54, near: 0.36, target: mid }, { at: STOP + 0.2, turn: 0, pitch: 50, near: 0.33, target: mid }, { at: STOP + 1.3, turn: -7, pitch: 15, near: 0.068, target: [X, ICE + 0.42, 10.1] }, { at: TELL + 0.2, turn: 5, pitch: 14, near: 0.066, target: [X, ICE + 0.45, 10.1] }, { at: WIDE + 1.5, turn: 0, pitch: 48, near: 0.36, target: [X, ICE, 8.2] }, { at: END, turn: 0, pitch: 49, near: 0.35, target: [X, ICE, 8.2] },
      ],
      light: (t) => ({ night: 0, sky: ['#4f93cc', '#eaf4f8'], sun: '#fff1cf', much: 0.8 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        lake.rise(1); track.shown(far(t))
        const out = t > OUT, moving = t > GO && t < STOP, up = ramp(t, STOP + 0.15, STOP + 0.5), tug = hold(t, BITE, BITE + 0.1, GO, GO + 0.1), telling = ramp(t, TELL, TELL + 0.3)
        sledge(t, p); sled.position.copy(p).setY(Math.max(ICE, p.y) + 0.02 * Math.sin(t * 40) * (moving ? 1 : 0)); sled.rotation.set(0, course(t), (moving ? 0.1 : 0) * Math.sin(t * 9), 'YXZ'); if (t >= STOP) sled.rotation.y = lerp(course(STOP - 0.05), 0, ramp(t, STOP - 0.05, STOP + 0.3))
        // Sitting, then hanging on for dear life, then on his feet.
        man.g.position.set(0, lerp(-0.1, 0.12, up), lerp(-0.14, 0.02, up)); man.legL.rotation.x = man.legR.rotation.x = -1.45 * (1 - up); man.g.rotation.x = -0.42 * hold(t, GO, GO + 0.15, STOP - 0.1, STOP + 0.1) + 0.5 * hop(t, STOP, STOP + 0.35) - 0.28 * hold(t, STOP + 0.45, STOP + 0.6, OUT - 0.05, OUT + 0.1) * (0.7 + 0.3 * Math.sin(t * 11)); man.armL.rotation.x = man.armR.rotation.x = lerp(-1.25 - 0.3 * tug, -0.5, 0)
        man.head.rotation.set(0.45 * hold(t, OUT + 0.25, OUT + 0.45, TELL - 0.2, TELL) + 0.35 * hold(t, 0, 0.1, BITE, BITE + 0.1), 0.7 * Math.sin((t - TELL) * 5) * hold(t, TELL - 0.5, TELL - 0.3, TELL - 0.1, TELL + 0.2), 0); man.armL.visible = man.armR.visible = telling < 0.02; cup.rotation.z = -0.25 * Math.sin(t * 17) * (moving ? 1 : 0); cup.position.y = 0.15 + 0.12 * Math.abs(Math.sin(t * 9)) * (moving ? 1 : 0)
        sled.updateMatrixWorld(true); hand.set(0, 0.2, 0.17).applyMatrix4(man.g.matrixWorld); root.worldToLocal(hand)
        bait(t, q); const bend = tug * (0.35 + 0.1 * Math.sin(t * 30)) + (moving ? 0.1 : 0); w.copy(q).sub(hand).setY(0).normalize(); if (out) w.set(0.25, 0, 1).normalize(); w.y = out ? 0.62 : moving ? 0.35 - bend : 0.55 - bend * 1.5; rod.position.copy(hand); steer(rod.quaternion, w); rod.visible = telling < 0.9; tip.copy(w).normalize().multiplyScalar(0.62).add(hand)
        const down = out ? tip.clone().add(V(0.05 * Math.sin(t * 7), -0.3 + 0.05 * boing(t, OUT, 14, 3), 0)) : q; wire.visible = rod.visible; wire.position.copy(tip); w.copy(down).sub(tip); wire.scale.set(w.length(), 1, 1); steer(wire.quaternion, w)
        // From above it looks like a monster. The ice makes things bigger.
        const real = part(t, STOP - 0.1, STOP + 0.5); bait(Math.max(GO, t) + 0.02, w).sub(q); shadow.visible = t > BITE - 0.7 && t < STOP + 0.5; shadow.position.copy(q).setY(ICE + 0.009); if (t < GO) { const a = t * 5; shadow.position.add(V(Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.4)); shadow.rotation.y = a + Math.PI / 2 } else shadow.rotation.y = (t < DONE ? course(t + 0.12) : 0) - Math.PI / 2 + 0.25 * Math.sin(t * 22); shadow.scale.setScalar(Math.max(0.001, ramp(t, BITE - 0.7, BITE) * (1 - 0.95 * real) * 0.85))
        tiny.visible = out; tiny.scale.setScalar(1.25); if (telling < 0.5) tiny.position.copy(down).add(V(0, -0.09, 0)); else tiny.position.set(X, ICE + 0.62 + 0.03 * Math.sin(t * 5), 10.32); tiny.rotation.set(0, 0, telling < 0.5 ? Math.PI / 2 + 0.4 * Math.sin(t * 24) * (1 - ramp(t, OUT + 0.6, OUT + 1.2)) : 0.15 * Math.sin(t * 6))
        story.visible = telling > 0.02; const long = 0.12 + 0.3 * telling + 0.45 * pop(part(t, TELL + 0.35, TELL + 0.7)) + 6.6 * ramp(t, WIDE - 0.15, WIDE + 1.5) + 0.12 * boing(t, WIDE + 1.5, 16, 3); for (const { r, h, s } of sleeves) { r.position.set(X + s * 0.1, ICE + 0.62, 10.0 + 0.02); r.rotation.y = s > 0 ? 0 : Math.PI; r.rotation.z = 0; r.scale.set(long, 1, 1); h.position.set(X + s * (0.1 + long), ICE + 0.62, 10.02) }
        pals.forEach((o, i) => { const look = t < GO ? 0 : Math.atan2(sled.position.x - o.g.position.x, sled.position.z - o.g.position.z); o.head.rotation.set(-0.15 * telling, t < STOP ? Math.max(-1.6, Math.min(1.6, look > 1.6 || look < -1.6 ? (i ? -1.5 : 1.5) * (sled.position.x > o.g.position.x ? (i ? -1 : 1) : i ? 1 : -1) : look)) : (i ? -1 : 1) * lerp(0.9, 0.5, ramp(t, WIDE, WIDE + 1)), 0); o.g.position.y = ICE + 0.11 + 0.12 * hop(t, WIDE + 0.35, WIDE + 0.75) })
      },
    }
  },
})
