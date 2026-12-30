import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, blanket, chord, crowd, follow, mould, onLand, pace, pen } from '@/engine/stagecraft'
import { ground } from '../ground'
import { WIDER, folk, stand, tractor } from '../stage'

export const title = 'A field sown in letters'
const MID: [number, number] = [-1.2, -13.5], WIDE = 10

export default defineFinale({
  text: 'The yellow of Skåne in May is rape, which began as an accident: a turnip and a cabbage crossed by themselves. The oil from its little black seeds once burned in lamps. Now it goes into the frying pan, and into buses.',
  source: 'https://sv.wikipedia.org/wiki/Raps',

  // August: a farmer sows the grey land next door, in a hurry. It snows. In May the name comes out in yellow, and the farmer turns out to have hay fever.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.1, land.floor(x, z)) + 0.12
    const GO = 1, SOWN = 7.4, WHITE = 8, MELT = 9.2, MAY = 10.4, OPEN = 12, ITCH = 12.9, SNEEZE = [13.7, 14.5, 15.6], END = 19
    const name = onLand(stage, 'SKÅNE', floor, { at: MID, wide: WIDE, own: WIDER }), line = pen(name.strokes, 0), first = name.strokes[0].at(0)

    // ---------- the field ----------
    const soil = new T.MeshStandardMaterial({ color: '#86603f', roughness: 0.95 }), field = blanket(root, soil, floor, { at: [MID[0], MID[1] - 0.05], wide: 13.6, deep: 5.7, over: 0, rim: 17.7 })
    const BROWN = new T.Color('#86603f'), GREEN = new T.Color('#5c9a45'), SNOW = new T.Color('#f4f8fb')

    // ---------- the farmer, the tractor, and the one with the handkerchief ----------
    const rig = tractor(kit, root), driver = folk(kit, rig, '#3f6fa8', { hat: '#d8b45a' }), HOME = V(-4.3, 0, -11.25), farmer = folk(kit, root, '#3f6fa8', { hair: '#c9c2b6' }), wife = folk(kit, root, '#e0679a', { skirt: '#3f5f8a', scarf: '#ffffff' })
    rig.scale.setScalar(1.15); driver.g.position.set(-0.07, 0.12, 0); driver.g.rotation.y = Math.PI / 2; driver.g.scale.setScalar(0.62); driver.l.rotation.x = driver.r.rotation.x = -1.2
    const cap = kit.live(root); kit.disk(cap, '#d8b45a', 0.085, 0.08, 0, 0, 0); kit.disk(cap, '#d8b45a', 0.15, 0.018, 0, 0, 0); kit.disk(cap, '#a8352a', 0.088, 0.025, 0, 0.015, 0)
    const nose = kit.live(farmer.g, 0, 0.42, 0.095); kit.ball(nose, '#e2604a', 0.03); const cloth = kit.live(wife.r, 0.02, -0.24, 0.02); kit.box(cloth, '#ffffff', 0.15, 0.13, 0.012, 0, -0.08, 0); kit.box(cloth, '#d23a2a', 0.15, 0.015, 0.014, 0, -0.06, 0)
    const cup = kit.live(farmer.r, 0.02, -0.21, 0.03); kit.disk(cup, '#f4efe3', 0.035, 0.07)

    // ---------- what comes up ----------
    const rows = name.strokes.flatMap((s, i) => dots([s], 0.05).map((d, k, all) => ({ d, at: line.starts[i] + ((k + 0.5) / all.length) * s.long }))), plants = rows.flatMap(({ d, at }, i) => [-1.5, -0.5, 0.5, 1.5].map((n, k) => { const o = n * 0.036 + (dice(i, k) - 0.5) * 0.02; return { p: name.put(d.x - Math.sin(d.turn) * o, d.y + Math.cos(d.turn) * o), at, turn: dice(i, k + 5) * 6, big: 0.8 + 0.4 * dice(i, k + 9) } }))
    const leaf = crowd(root, mould((g) => { kit.rod(g, '#6fae4a', [0, 0, 0], [0, 0.17, 0], 0.016); for (let i = 0; i < 4; i++) { const b = kit.ball(g, i % 2 ? '#79b94f' : '#5fa045', 0.055, Math.cos(i * 1.6) * 0.045, 0.05 + i * 0.03, Math.sin(i * 1.6) * 0.045, 0.014, 0.03); b.rotation.y = -i * 1.6 } }), plants.length)
    const bloom = crowd(root, mould((g) => { for (let i = 0; i < 6; i++) kit.ball(g, i % 2 ? '#ffe02e' : '#f6cf12', 0.042, Math.cos(i * 1.05) * 0.045, 0.19 + (i % 3) * 0.018, Math.sin(i * 1.05) * 0.045, 0.034); kit.ball(g, '#ffe95a', 0.045, 0, 0.245, 0) }), plants.length)
    leaf.mesh.castShadow = true
    const flakes = crowd(root, new T.IcosahedronGeometry(1, 0), 260, new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.3 })), pollen = crowd(root, new T.IcosahedronGeometry(1, 0), 220, new T.MeshStandardMaterial({ color: '#ffe02e', emissive: '#ffd800', emissiveIntensity: 0.25 }))
    const bees = Array.from({ length: 9 }, () => { const b = kit.live(root); kit.ball(b, '#f0b429', 0.05, 0, 0, 0, 0.038, 0.038); kit.box(b, '#2a2420', 0.02, 0.078, 0.078, 0, -0.039, 0); for (const s of [-1, 1]) kit.ball(b, '#ffffff', 0.03, 0, 0.04, s * 0.04, 0.008, 0.045); return b })

    const q = new T.Quaternion(), e = new T.Euler(), p = V(), w = V(), z = V(), far = (t: number) => -1.3 + pace(t, GO, SOWN, 0.08) * (line.long + 1.3 + 1.2), enter = V(-6.9, 0, -13.2)
    const spot = (d: number, out = V()) => { if (d < 0) { name.put(first.x, first.y, 0, z); out.lerpVectors(z, enter, Math.min(1, -d / 1.3)) } else { line.at(Math.min(d, line.long), w); name.put(w.x, w.y, 0, out); if (d > line.long) out.x += (d - line.long) * name.size } return out.setY(floor(out.x, out.z)) }
    const face = V(HOME.x, floor(HOME.x, HOME.z) + 0.35, HOME.z), mid: [number, number, number] = [MID[0], 0.3, MID[1] + 0.15], close = { turn: 4, pitch: 20, near: 0.07 }
    const achoo = (at: number, i: number): Cue[] => [[at - 0.55, () => sound.glide(300, 620 + i * 90, { dur: 0.5, vol: 0.05, type: 'triangle' })], [at, () => { sound.hiss({ from: 3600, to: 500, dur: 0.45, vol: 0.2 + i * 0.05 }); sound.glide(500, 150, { dur: 0.25, type: 'sawtooth', vol: 0.07 }); sparks.burst([HOME.x, face.y + 0.12, HOME.z - 0.15], { n: 10 + i * 10, colors: ['#ffe02e', '#fff3a0'], up: 0.9, speed: 1.4, size: 0.03 }) }], [at + 0.2, () => { for (let k = 0; k < 9; k++) sound.note(74 + ((k * 5) % 12) + i * 2, { voice: 'glass', dur: 0.3, vol: 0.03, delay: k * 0.07 }) }]]
    return {
      seconds: END,
      cues: [
        [0.2, () => { for (let i = 0; i < 6; i++) sound.note(33, { voice: 'wood', dur: 0.08, vol: 0.2, delay: i * (0.14 - i * 0.008) }) }], ...beat(GO, 0.2, 32, (i) => { sound.note(i % 2 ? 36 : 40, { voice: 'wood', dur: 0.07, vol: 0.15 }); if (i % 2) sound.hiss({ from: 900, to: 600, dur: 0.1, vol: 0.04 }) }),
        // A busy little tune for a busy farmer, made up for this.
        ...beat(GO, 1.6, 4, (i) => sound.tune(['67:.5 67:.5 71:.5 74:.5 72:.5 71:.5 69:1', '66:.5 66:.5 69:.5 74:.5 72:.5 69:.5 67:1', '64:.5 64:.5 67:.5 72:.5 71:.5 67:.5 69:1', '66:.5 69:.5 72:.5 74:.5 71:.5 69:.5 67:1'][i], { bpm: 150, voice: 'brass', vol: 0.05 })),
        [SOWN, () => sound.glide(120, 50, { dur: 0.5, type: 'sawtooth', vol: 0.05 })], [WHITE - 0.4, () => sound.hiss({ from: 500, to: 900, dur: 2.2, vol: 0.05 })], ...beat(WHITE - 0.3, 0.25, 7, (i) => sound.note([91, 86, 88, 83, 86, 79, 81][i], { voice: 'glass', dur: 0.9, vol: 0.035 })),
        ...beat(MELT, 0.11, 9, (i) => sound.note(80 + ((i * 7) % 11), { voice: 'wood', dur: 0.04, vol: 0.06 })), ...beat(MAY, 0.16, 10, (i) => sound.note([67, 71, 74, 79, 78, 74, 79, 83, 86, 91][i], { voice: 'bell', dur: 0.6, vol: 0.055 })), chord(sound, MAY, [43, 55, 62], { dur: 2.2 }), chord(sound, OPEN, [48, 60, 64, 67], { dur: 1.4 }),
        ...beat(OPEN, 0.3, 5, () => sound.glide(215, 235, { dur: 0.3, type: 'sawtooth', vol: 0.012 })), ...SNEEZE.flatMap(achoo),
        [SNEEZE[2] + 0.5, () => { perform(); sound.tune('67:.5 71:.5 74:.5 79:1 78:.5 79:2.5', { bpm: 220, voice: 'brass', vol: 0.08 }) }], chord(sound, SNEEZE[2] + 1.3, [43, 55, 59, 62, 67], { dur: 2 }),
      ],
      shots: [{ at: 0, turn: -4, pitch: 26, near: 0.15, target: [-6.3, 0.4, -13] }, ...follow((t) => spot(far(t)), GO + 0.5, 4, (t) => ({ turn: -4, pitch: lerp(28, 40, part(t, 2, 4)), near: lerp(0.15, 0.22, part(t, 2, 4)), off: [0.2, 0.2, 0.2] })), { at: 6.2, turn: -5, pitch: 58, near: 0.36, target: mid }, { at: OPEN, turn: -5, pitch: 58, near: 0.36, target: mid }, { at: ITCH, ...close, target: [face.x + 0.15, face.y, face.z] }, { at: SNEEZE[1] + 0.05, ...close, target: [face.x + 0.15, face.y, face.z] }, { at: SNEEZE[2] - 0.15, turn: 0, pitch: 28, near: 0.15, target: [face.x + 0.7, face.y, face.z - 0.6] }, { at: SNEEZE[2] + 1.3, turn: -5, pitch: 56, near: 0.36, target: mid }, { at: END, turn: -5, pitch: 54, near: 0.38, target: mid }],
      light(t) { const snow = hold(t, SOWN, WHITE, MELT, MELT + 0.8), may = ramp(t, MELT, MAY); return { night: 0.12 * snow, sky: snow > 0.5 ? ['#a9b8c8', '#e6ecf1'] : may > 0 ? ['#6fb4ee', '#fdf3cf'] : ['#7fa8d0', '#ffd9a0'], sun: snow > 0.5 ? '#dfe8f5' : may > 0 ? '#fff6d8' : '#ffcf8a', much: 0.85 * hold(t, 0, 0.8, END - 1, END) * (1 - 0.8 * hold(t, SOWN + 0.25, WHITE - 0.1, WHITE - 0.1, WHITE + 0.2) - 0.8 * hold(t, MELT + 0.1, MELT + 0.35, MELT + 0.45, MELT + 0.8)) } },
      play(t) {
        field.spread(ramp(t, 0, 0.7)); const snow = hold(t, WHITE - 0.4, WHITE + 0.4, MELT, MAY - 0.3), may = ramp(t, MELT, MAY); soil.color.copy(BROWN).lerp(GREEN, may).lerp(SNOW, snow)
        // Sowing: the drill is lifted from one stroke to the next, as it should be.
        const d = far(t), gone = pace(t, SOWN, SOWN + 1.2); spot(d, p); spot(d + 0.09, w).sub(p); spot(d - 0.09, z); z.subVectors(p, z).add(w); const on = d >= 0 && d < line.long && line.down(d); p.x += gone * 3.2; p.z += gone * 0.6; if (t >= SOWN) p.y = floor(p.x, p.z)
        rig.visible = t > 0.02 && t < SOWN + 1.1; rig.position.copy(p); rig.position.y += 0.012 * Math.sin(t * 40); if (z.lengthSq() > 1e-6) rig.rotation.set(0, Math.atan2(-z.z, z.x), 0.02 * Math.sin(t * 31)); rig.roll(d * name.size, on ? 0 : 1); if (t > SOWN - 0.1) rig.rotation.y = 0; rig.scale.setScalar(1.15 * Math.max(0.01, ramp(t, 0, 0.3) * (1 - ramp(t, SOWN + 0.8, SOWN + 1.1))))
        // Leaves behind the drill, flowers in May, and a wave through all of it at every sneeze.
        plants.forEach(({ p: at, at: from, turn, big }, i) => {
          const up = d - from > 0.12 ? 0.42 * pop(part(d - from, 0.12, 0.7)) : 0, x = part(at.x, MID[0] - WIDE / 2, MID[0] + WIDE / 2), grow = ramp(t, MELT + 0.3 + x * 0.4, MAY + x * 0.6), out = part(t, MAY + x * 1.1 + 0.2 * dice(i, 3), MAY + 0.4 + x * 1.1 + 0.2 * dice(i, 3)), dist = Math.hypot(at.x - HOME.x, at.z - HOME.z)
          let bend = 0.06 * Math.sin(t * 2.4 + at.x * 1.4 + at.z); SNEEZE.forEach((s, n) => { const a = t - s - dist * 0.09; if (a > 0) bend += (0.45 + 0.25 * n) * Math.exp(-a * 3.2) * Math.sin(a * 11) })
          const s = big * (up + grow * 0.62) * (1 - 0.65 * snow); q.setFromEuler(e.set(-bend * may, turn, bend * 0.5 * may)); leaf.put(i, at, q, s); bloom.put(i, at, q, out > 0 ? s * 1.05 * Math.max(0.01, pop(out)) : 0)
        }); leaf.send(); bloom.send()
        for (let i = 0; i < flakes.n; i++) { const a = dice(i, 1), y = 5 * (1 - ((dice(i, 3) + t * 0.55) % 1)), on = hold(t, WHITE - 0.8, WHITE - 0.2, MELT - 0.3, MELT + 0.2); p.set(MID[0] + (a - 0.5) * 12.6 + 0.3 * Math.sin(t * 2 + i), y + 0.3, MID[1] + (dice(i, 2) - 0.5) * 5); flakes.put(i, p, q, Math.hypot(p.x, p.z) < 17.7 ? 0.045 * on : 0) } flakes.send()
        // The last one carries pollen across the whole field.
        for (let i = 0; i < pollen.n; i++) { const a = t - SNEEZE[2] - dice(i, 2) * 0.5, s = plants[Math.floor(dice(i, 4) * plants.length)].p, k = part(a - Math.hypot(s.x - HOME.x, s.z - HOME.z) * 0.09, 0, 1.8); p.copy(s); p.y += 0.25 + 1.1 * Math.sin(k * 2.2) + 0.1 * Math.sin(t * 5 + i); p.x += k * 0.9; pollen.put(i, p, q, k > 0 && k < 1 && t > SNEEZE[2] ? 0.032 * Math.sin(k * Math.PI) : 0) } pollen.send()
        bees.forEach((b, i) => { const k = hold(t, MAY + 0.4 + i * 0.1, MAY + 0.9 + i * 0.1, END - 0.5, END), a = t * (1.3 + i * 0.1) + i * 2, home = plants[Math.floor((i + 0.5) / 9 * plants.length)].p; b.visible = k > 0.01; b.scale.setScalar(Math.max(0.01, 1.3 * k)); b.position.set(home.x + Math.cos(a) * 0.45, home.y + 0.5 + 0.1 * Math.sin(t * 9 + i), home.z + Math.sin(a * 1.3) * 0.4); b.rotation.y = -a - 1.57 })

        // ---------- the farmer admires the work ----------
        const here = ramp(t, SOWN + 1.2, SOWN + 1.5), y = floor(HOME.x, HOME.z); for (const f of [farmer, wife]) { f.g.visible = here > 0.01; f.g.scale.setScalar(Math.max(0.01, here)) }
        let ah = 0, blow = 0; SNEEZE.forEach((s) => { ah += hold(t, s - 0.55, s - 0.08, s - 0.05, s); blow += hold(t, s - 0.03, s + 0.04, s + 0.22, s + 0.5) })
        stand(farmer.g, HOME.x, y + 0.12 * hop(t, SNEEZE[2], SNEEZE[2] + 0.35), HOME.z); farmer.g.rotation.set(-0.38 * ah + 0.75 * blow, lerp(2.7, 0.35, ramp(t, OPEN - 0.2, OPEN + 0.5)), 0, 'YXZ'); farmer.l.rotation.x = -0.3 - 2 * ah * 0.6 - 1.5 * ramp(t, SNEEZE[2] + 0.7, SNEEZE[2] + 1.1); farmer.r.rotation.set(-1.2 - 0.5 * hold(t, OPEN + 0.2, OPEN + 0.5, ITCH, ITCH + 0.2), 0, 0); nose.scale.setScalar(0.9 + 0.35 * ah + 0.3 * ramp(t, SNEEZE[0], SNEEZE[2])); nose.visible = t > ITCH - 0.6
        const fly = part(t, SNEEZE[2], SNEEZE[2] + 1.3); farmer.g.updateMatrix(); p.set(0, 0.48, -0.005).applyMatrix4(farmer.g.matrix); if (fly > 0) { p.x += fly * 1.7; p.z -= fly * 1.5; p.y = lerp(p.y, floor(p.x, p.z), fly) + 1.5 * hop(fly, 0, 1) } cap.position.copy(p); cap.rotation.set(farmer.g.rotation.x * (1 - fly) + fly * 12.6, farmer.g.rotation.y, 0, 'YXZ'); cap.visible = farmer.g.visible; cap.scale.setScalar(Math.max(0.01, here))
        const lend = ramp(t, SNEEZE[1] + 0.35, SNEEZE[1] + 0.7), start = hold(t, SNEEZE[0], SNEEZE[0] + 0.08, SNEEZE[0] + 0.25, SNEEZE[0] + 0.5) + hold(t, SNEEZE[1], SNEEZE[1] + 0.08, SNEEZE[1] + 0.25, SNEEZE[1] + 0.5); stand(wife.g, HOME.x + 0.42, floor(HOME.x + 0.42, HOME.z) + 0.05 * start, HOME.z + 0.03); wife.g.rotation.y = lerp(lerp(2.9, -0.2, ramp(t, OPEN - 0.1, OPEN + 0.6)), -1.1, Math.min(1, lend + start * 0.6)); wife.r.rotation.x = -1.5 * lend; wife.l.rotation.x = -0.3 - 0.5 * start; cloth.visible = lend > 0.05; cloth.rotation.x = 1.4 * lend + 0.1 * Math.sin(t * 9)
      },
    }
  },
})
