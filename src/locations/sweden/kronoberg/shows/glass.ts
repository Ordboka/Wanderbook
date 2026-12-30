import * as T from 'three'
import { boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, pen } from '@/engine/stagecraft'
import { GLASS } from '../models'
import { GROWN, filled, folk, from, hush, plot, upright } from '../stage'

export const title = 'The apprentice takes a deep breath'
const AT: [number, number] = [14.9, 2.6], LOOK = 78, WIDE = 12.2, BOY = 4

export default defineFinale({
  text: 'The first glassblowers at Kosta came from other parts of Europe, and they kept their secrets to themselves. It took several decades before Swedes had learned how to blow glass too. The furnaces have been lit since 26 July 1742, so there has been time to practise.',
  source: 'https://kostaboda.com/history',

  // Eight masters blow one letter each, straight out of the pipe. The ninth is an apprentice. His first bubble bursts, and the second one is so big that it takes off with him.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, 12, 21, -7, 10)
    const FIRST = 2.9, EACH = 0.82, LONG = 1.75, TRY = 10.7, POP = 11.75, AGAIN = 12.3, OFF = 13.6, GRAB = 15, DOWN = 15.75, HIC = [16.7, 17.5], END = 19.3
    const floor = filled(), { letters, size, put } = upright(stage, floor, { at: AT, wide: WIDE, yaw: LOOK, own: GROWN }), HOT = new T.Color('#ff8a1e'), WHITE = new T.Color('#ffe2a0'), hue = new T.Color()
    const COLORS = [4, 0, 2, 3, 1, 6, 4, 0, 2].map((i) => GLASS[i]), order = letters.map((_, i) => i).filter((i) => i !== BOY)
    const COATS = ['#e8e4d8', '#6f8fb0', '#c9b48a', '#8a5f4a', '#f0c33a', '#5f8a6a', '#b8503f', '#dcd6c8', '#4f6486']

    // ---------- the furnace, out in the open ----------
    const o = letters[BOY].foot, yard = plot(stage, o.x, o.y, o.z, LOOK), fire = yard.out(3, 0, 2.6), oven = plot(stage, fire.x, floor(fire.x, fire.z) - 0.03, fire.z, LOOK - 8), brick = '#b0644a'
    kit.disk(oven.g, '#8d8478', 0.5, 0.3, 0, -0.27, 0, 0.47, 28); kit.disk(oven.g, brick, 0.36, 0.42, 0, 0.03, 0, 0.33, 20); kit.ball(oven.g, brick, 0.33, 0, 0.45, 0, 0.17); kit.disk(oven.g, brick, 0.1, 0.5, 0, 0.5, -0.1, 0.075, 14); kit.disk(oven.g, '#e8e2d4', 0.085, 0.05, 0, 0.98, -0.1, 0.08, 14); kit.disk(oven.g, '#6a5a52', 0.385, 0.035, 0, 0.14, 0, 0.385, 20)
    for (const a of [-1, 1]) { const m = kit.group(oven.g, Math.sin(a) * 0.335, 0.29, Math.cos(a) * 0.335); m.rotation.y = a; for (const [c, r, d] of [['#5a4038', 0.115, 0.02], ['#ff9a34', 0.09, 0.03], ['#ffe9a0', 0.05, 0.034]] as const) kit.disk(m, r > 0.1 ? c : kit.lit(c), r, d, 0, 0, -0.008, r, 18).rotation.x = Math.PI / 2 } const glow = kit.halo(oven.g, '#ff9a34', 1.7, 0, 0.35, 0.5, { always: true, strength: 0.4 })

    // ---------- nine people, nine pipes ----------
    const crew = letters.map((l, i) => {
      const boy = i === BOY, f = folk(kit, root, COATS[i], { trousers: '#3b4252', hair: ['#8a5a34', '#d9b25a', '#c9c5bd', '#3a2c26'][i % 4], ...(boy ? { hat: '#c8402f' } : i % 3 === 1 ? { scarf: '#f4efe3' } : {}) }, boy ? 0.72 : 1.05)
      const cheeks = [-1, 1].map((s) => { const c = kit.live(f.g, s * 0.055, 0.408, 0.066); kit.ball(c, '#ee9a86', 0.036); return c })
      const pipe = kit.live(root); kit.rod(pipe, '#aab2ba', [0, 0, 0], [0, 0, 1], 0.014); kit.rod(pipe, '#5a4038', [0, 0, 0.05], [0, 0, 0.3], 0.02)
      const blob = kit.live(root), hot = new T.MeshBasicMaterial({ color: '#ffb347' }); const b = kit.ball(blob, hot, 1); b.userData.keep = true
      const paint = new T.MeshStandardMaterial({ color: COLORS[i], emissive: COLORS[i], emissiveIntensity: 0.4, roughness: 0.06, metalness: 0.05, transparent: true, opacity: 0.9 }), line = pen(l.strokes, 0), glass = boy ? null : band(l.g, l.strokes, line.starts, paint, { half: 0.068, round: 14, z: 0 })
      // The low sun comes through the glass from behind and paints the ground.
      const light = new T.MeshBasicMaterial({ color: COLORS[i], transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), cast = boy ? null : band(root, l.strokes, line.starts, light, { half: 0.062, z: 0, step: 0.04, put: (x, y) => put(l.mid + x + y * 0.12, -0.56 - y * 0.8, 0.02) })
      const at = l.strokes[0].at(0), tip = V(at.x, at.y, 0).multiplyScalar(size).applyAxisAngle(V(0, 1, 0), (LOOK * Math.PI) / 180).add(l.foot)
      return { l, f, cheeks, pipe, blob, hot, paint, glass, light, cast, line, tip, i, boy, go: boy ? TRY : FIRST + order.indexOf(i) * EACH }
    }), lad = crew[BOY], O = letters[BOY], R = 0.46 * size, YELLOW = GLASS[1]
    const bubble = kit.live(root), skin = new T.MeshStandardMaterial({ color: YELLOW, emissive: YELLOW, emissiveIntensity: 0.35, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }), rim = new T.MeshStandardMaterial({ color: YELLOW, emissive: YELLOW, emissiveIntensity: 0.4, transparent: true, opacity: 0.92, roughness: 0.06 })
    { const a = kit.ball(bubble, skin, 0.98, 0, 0, 0, 0.98, 0.6), b = kit.ring(bubble, rim, 0.92, 0.13), c = kit.ball(bubble, '#fff8e6', 0.1, -0.42, 0.46, 0.5, 0.16, 0.03); c.rotation.z = -0.7; for (const m of [a, b, c]) m.userData.keep = true }
    const hics = HIC.map((_, i) => { const q = kit.live(root); kit.ball(q, new T.MeshStandardMaterial({ color: GLASS[4 - i], emissive: GLASS[4 - i], emissiveIntensity: 0.5, transparent: true, opacity: 0.75 }), 0.085).userData.keep = true; return q })
    const lightO = new T.MeshBasicMaterial({ color: YELLOW, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), castO = band(root, O.strokes, [0], lightO, { half: 0.062, step: 0.04, put: (x, y) => put(O.mid + x + y * 0.12, -0.56 - y * 0.8, 0.02) }); castO.shown(9)

    // Out of the back of the letter, towards the audience, is where everybody stands.
    const back = V(0, 0, -1).applyAxisAngle(V(0, 1, 0), (LOOK * Math.PI) / 180), side = V(1, 0, 0).applyAxisAngle(V(0, 1, 0), (LOOK * Math.PI) / 180), SPOT = (c: (typeof crew)[number], far = 0.62) => { const p = c.tip.clone().addScaledVector(back, far); return p.setY(floor(p.x, p.z)) }, spots = crew.map((c) => SPOT(c, c.boy ? 0.5 : 0.66)), FACE = (LOOK * Math.PI) / 180
    const NOTES = [60, 64, 67, 72, 0, 76, 79, 84, 88], mouth = V(), end = V(), dir = V(), q = new T.Quaternion(), aim = V(0, 0, 1), rest = O.foot.clone().setY(O.foot.y + 0.5 * size)
    const mid: [number, number, number] = [AT[0] - 0.3, 1.05, AT[1]], near: [number, number, number] = [O.foot.x - 0.2, O.foot.y + 0.75, O.foot.z]
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.hiss({ from: 200, to: 420, dur: 1.8, vol: 0.12 })], [1.1, () => sound.hiss({ from: 900, to: 2200, dur: 0.3, vol: 0.07 })], ...beat(1.5, 0.22, 6, (i) => sound.note(i % 2 ? 48 : 52, { voice: 'wood', dur: 0.05, vol: 0.09 })),
        ...order.flatMap((i): Cue[] => { const g = crew[i].go; return [[g, () => sound.hiss({ from: 380, to: 1300, dur: LONG * 0.8, vol: 0.1 })], [g + 0.25, () => sound.glide(130 * 2 ** ((NOTES[i] - 60) / 12), 262 * 2 ** ((NOTES[i] - 60) / 12), { dur: LONG - 0.35, vol: 0.05 })], [g + LONG, () => { sound.note(NOTES[i], { voice: 'glass', dur: 1.6, vol: 0.12 }); sound.note(NOTES[i] + 12, { voice: 'glass', dur: 1.2, vol: 0.05 }) }]] }),
        [TRY - 0.2, () => sound.hiss({ from: 1500, to: 500, dur: 0.35, vol: 0.08 })], [TRY + 0.2, () => sound.glide(300, 620, { dur: 0.85, vol: 0.06 })], [POP, () => { sound.hiss({ from: 5000, to: 3000, dur: 0.12, vol: 0.2 }); sound.tune('96:.2 91:.2 99:.2 88:.3', { bpm: 420, voice: 'glass', vol: 0.09 }); sparks.burst(rest.clone().setY(O.foot.y + 0.35), { n: 26, colors: [YELLOW, '#ffd76a', '#ffffff'], up: 1.4, speed: 1.3, size: 0.035 }) }],
        [AGAIN - 0.45, () => sound.hiss({ from: 2200, to: 400, dur: 0.55, vol: 0.14 })], [AGAIN, () => sound.glide(110, 520, { dur: OFF - AGAIN + 0.5, vol: 0.09 })], [OFF, () => sound.glide(420, 880, { dur: 1.2, type: 'triangle', vol: 0.05 })], [GRAB, () => sound.note(50, { voice: 'wood', dur: 0.12, vol: 0.25 })], [GRAB + 0.1, () => sound.glide(880, 330, { dur: DOWN - GRAB - 0.1, type: 'triangle', vol: 0.06 })],
        [DOWN, () => { sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.3 }); [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => sound.note(n, { voice: 'glass', dur: 2.6, vol: 0.09, delay: i * 0.05 })); perform('glass') }], chord(sound, DOWN + 0.1, [48, 55, 60, 64], { dur: 2.2 }), ...HIC.map((h, i): Cue => [h, () => { sound.glide(500, 900, { dur: 0.09, vol: 0.12 }); sound.note(91 + i * 5, { voice: 'glass', dur: 1.2, vol: 0.1, delay: 0.1 }) }]),
      ],
      shots: [
        { at: 0, turn: from(LOOK) - 12, pitch: 17, near: 0.075, target: oven.aim(-0.1, 0.42, 0.2) }, { at: 1.5, turn: from(LOOK) - 6, pitch: 18, near: 0.085, target: oven.aim(0, 0.42, 0) }, { at: 3.4, turn: from(LOOK) - 4, pitch: 14, near: 0.15, target: yard.aim(-4, 0.6, 0) }, { at: 5.2, turn: from(LOOK), pitch: 16, near: 0.22, target: yard.aim(-3, 0.6, 0) }, { at: 8.4, turn: from(LOOK), pitch: 22, near: 0.4, target: mid }, { at: 9.8, turn: from(LOOK), pitch: 22, near: 0.4, target: mid },
        { at: TRY + 0.3, turn: from(LOOK) + 4, pitch: 12, near: 0.095, target: near }, { at: OFF, turn: from(LOOK) + 4, pitch: 12, near: 0.105, target: near }, { at: OFF + 1, turn: from(LOOK), pitch: 12, near: 0.15, target: [near[0], near[1] + 0.55, near[2]] }, { at: DOWN, turn: from(LOOK), pitch: 14, near: 0.13, target: [near[0], near[1] + 0.1, near[2]] }, { at: HIC[0] + 0.5, turn: from(LOOK), pitch: 14, near: 0.12, target: [near[0], near[1] + 0.1, near[2]] }, { at: HIC[1] + 0.7, turn: from(LOOK), pitch: 22, near: 0.38, target: mid }, { at: END, turn: from(LOOK), pitch: 22, near: 0.385, target: mid },
      ],
      light: (t) => ({ night: 0.36 * hold(t, 0, 0.8, END - 0.4, END), sky: ['#3d4a8c', '#ff9d6b'], sun: '#ffb27a', much: 0.9 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        glow.scale.setScalar(1.7 + 0.12 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23))
        const lift = 0.62 * ramp(t, OFF, GRAB - 0.1) * (1 - ramp(t, GRAB + 0.12, DOWN)), sway = Math.sin(t * 3.1) * 0.12 * hold(t, OFF, OFF + 0.6, GRAB, DOWN), all = hold(t, DOWN + 0.05, DOWN + 0.3, END - 0.5, END - 0.1)
        for (const c of crew) {
          const { l, f, cheeks, pipe, blob, hot, paint, glass, light, cast, line, tip, i, boy, go } = c, k = part(t, go, go + LONG), age = t - go - LONG, puff = boy ? hold(t, TRY + 0.1, TRY + 0.3, POP - 0.15, POP) + hold(t, AGAIN - 0.1, AGAIN + 0.15, OFF, OFF + 0.3) : hold(t, go - 0.1, go + 0.15, go + LONG - 0.15, go + LONG), breath = boy ? hold(t, AGAIN - 0.5, AGAIN - 0.12, AGAIN - 0.1, AGAIN + 0.2) : hold(t, go - 0.45, go - 0.12, go - 0.1, go + 0.2)
          // At the furnace, and round to where the letter will be.
          const walk = boy || i === 0 ? ramp(t, i === 0 ? 1.25 : 1.7, i === 0 ? FIRST - 0.2 : 3.6) : 1, hearth = oven.out(i === 0 ? -0.72 : 0.6, 0.03, 0.6), p = spots[i].clone(); hearth.y = floor(hearth.x, hearth.z); if (walk < 1) { const m = yard.out(i === 0 ? -3 : 0.2, 0, i === 0 ? 1.8 : 2.4), u = walk; p.set((1 - u) ** 2 * hearth.x + 2 * u * (1 - u) * m.x + u * u * p.x, 0, (1 - u) ** 2 * hearth.z + 2 * u * (1 - u) * m.z + u * u * p.z); p.y = lerp(hearth.y, floor(p.x, p.z), ramp(u, 0, 0.3)) + 0.03 * Math.abs(Math.sin(t * 14)) * (u > 0.01 ? 1 : 0) }
          // Two masters run to the rescue.
          const help = i === BOY - 1 || i === BOY + 1 ? ramp(t, OFF + 0.5, GRAB) : 0, s = i < BOY ? 1 : -1; if (help) { p.lerp(spots[BOY].clone().addScaledVector(side, -s * 0.2), help); p.y = floor(p.x, p.z) + 0.04 * Math.abs(Math.sin(t * 15)) * (help < 1 ? 1 : 0) }
          let turn = FACE + (walk < 1 ? (walk > 0.01 ? -1.7 * (1 - walk) * (i ? -1 : 1) + Math.PI * hold(walk, 0, 0.12, 0.75, 1) : (i ? -2.5 : 2.5)) : 0); if (help) turn = FACE + s * 1.3 * help
          if (boy) { p.y += lift; p.addScaledVector(side, sway) }
          f.g.position.copy(p); f.g.rotation.set(boy ? 0.35 * Math.sin(t * 11) * hold(t, OFF + 0.2, OFF + 0.4, GRAB, DOWN) : -0.16 * breath + 0.14 * puff, turn, 0, 'YXZ'); f.g.position.y += 0.09 * all * Math.abs(Math.sin(t * 8.5 + i * 0.6)) * (boy ? 0 : 1) + (boy ? 0.12 * HIC.reduce((a, h) => a + hop(t, h, h + 0.25), 0) : 0)
          const own = boy ? 0.72 : 1.05; f.g.scale.set(own * (1 + 0.12 * breath), own * (1 + 0.04 * breath), own * (1 + 0.14 * breath)); cheeks.forEach((x) => x.scale.setScalar(Math.max(0.2, puff * (boy ? 1.7 : 1.35) * (1 + 0.1 * Math.sin(t * 24)))))
          const free = boy ? 0 : ramp(t, go + LONG, go + LONG + 0.35), wave = boy ? 0 : all; f.arms.forEach((a, j) => a.rotation.set(help ? lerp(-1.4, -2.75 + 1.3 * ramp(t, GRAB + 0.1, DOWN), help) * (1 - ramp(t, DOWN + 0.05, DOWN + 0.2)) - 2.7 * wave : lerp(-1.35 - 0.12 * j, -0.15, free) - 2.6 * wave + 0.3 * wave * Math.sin(t * 11 + j), 0, (j ? -1 : 1) * 0.3 * (1 - free)))

          // The pipe, from the mouth to the glass.
          f.g.updateMatrix(); mouth.set(0, 0.405, 0.1).applyMatrix4(f.g.matrix); const flat = walk < 1; end.copy(tip); if (flat) { end.set(0, 0.36, 0.95 - (boy ? 0.1 : 0)).applyMatrix4(f.g.matrix); if (walk < 0.01) end.lerp(oven.out(i === 0 ? -0.26 : 0.26, 0.3, 0.2), 1 - 0.0 * t); if (walk > 0) end.lerp(tip, ramp(walk, 0.8, 1)) } if (boy && walk === 1) { end.copy(O.foot); end.y += 0.05 + lift + 0.35 * hold(t, OFF, OFF + 0.8, GRAB, DOWN); end.addScaledVector(side, sway) }
          dir.subVectors(end, mouth); const long = dir.length(); pipe.visible = !(free > 0.5); pipe.position.copy(mouth); pipe.quaternion.copy(q.setFromUnitVectors(aim, dir.normalize())); pipe.scale.set(1, 1, long); if (free > 0 && free <= 0.5) pipe.position.y -= 0.4 * free

          // Hot glass runs out of it. It is orange until it has cooled down.
          if (glass && cast) {
            const d = k * line.long, cool = ramp(age, -0.1, 1.1); glass.shown(k > 0 ? d : -1); cast.shown(k > 0 ? d : -1); hue.set(COLORS[i]); paint.color.copy(HOT).lerp(hue, cool); paint.emissive.copy(WHITE).lerp(HOT, 0.6).lerp(hue, cool); paint.emissiveIntensity = lerp(1.1, 0.42, cool) + 0.5 * hop(t, DOWN + i * 0.03, DOWN + 0.6 + i * 0.03); light.opacity = 0.34 * cool; l.g.rotation.z = 0.02 * boing(t, DOWN, 18, 4)
            if (k > 0) { const v = line.at(d); blob.position.set(v.x, v.y, 0).multiplyScalar(size).applyAxisAngle(V(0, 1, 0), FACE).add(l.foot) } else blob.position.copy(end)
            blob.visible = t < go + LONG + 0.3; blob.scale.setScalar(Math.max(0.01, (k > 0 ? 0.15 + 0.02 * Math.sin(t * 20) : lerp(0.075, 0.13, ramp(t, go - 0.7, go))) * (1 - ramp(age, 0, 0.3)) * (i === 0 && t < 0.9 ? 0.6 : 1)))
          } else { blob.visible = t < TRY + 0.3; blob.position.copy(end); blob.scale.setScalar(0.06) } hot.color.set(t < go ? '#ffb347' : '#ffd98a')
        }

        // His first one bursts. The second is a good deal bigger.
        const one = 0.26 * ramp(t, TRY + 0.15, POP - 0.05) * (1 + 0.05 * Math.sin(t * 30)), two = R * ramp(t, AGAIN, OFF + 0.15), r = t < POP ? one : t < AGAIN ? 0 : two; bubble.visible = r > 0.01; bubble.scale.setScalar(Math.max(0.01, r)); bubble.position.copy(O.foot).addScaledVector(side, sway); bubble.position.y += r * 1.02 + 0.03 + lift + 0.35 * hold(t, OFF, OFF + 0.8, GRAB, DOWN); const squash = boing(t, DOWN, 20, 5); bubble.scale.y *= 1 - 0.12 * squash; bubble.scale.x *= 1 + 0.1 * squash; bubble.rotation.set(0, FACE, sway * 0.8)
        const cold = ramp(t, OFF + 0.3, DOWN); rim.color.copy(HOT).lerp(hue.set(YELLOW), cold); rim.emissiveIntensity = lerp(1.1, 0.4, cold); lightO.opacity = 0.34 * ramp(t, DOWN, DOWN + 0.4)
        hics.forEach((h, i) => { const k = part(t, HIC[i] + 0.05, HIC[i] + 2.2); h.visible = k > 0 && k < 1; mouth.set(0, 0.42, 0.14).applyMatrix4(lad.f.g.matrix); h.position.copy(mouth).addScaledVector(back, -0.55 * ramp(k, 0, 0.3)).addScaledVector(side, 0.45 * (i ? 1 : -1) * k + 0.05 * Math.sin(k * 14)); h.position.y = spots[BOY].y + 0.35 + 1.7 * k; h.scale.setScalar(Math.max(0.01, pop(part(k, 0, 0.15)) * 1.2)) })
      },
    }
  },
})
