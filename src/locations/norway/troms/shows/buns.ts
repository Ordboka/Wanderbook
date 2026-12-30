import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, blanket, chord, crowd, ground, mould } from '@/engine/stagecraft'
import { bare, clear, face, grip, hand, winter } from '../stage'

export const title = 'The sun has not eaten since November'

export default defineFinale({
  text: 'The bakers in Tromsø have a bun for the dark as well. While the sun is away they sell mørketidsboller, “dark-time buns”: vanilla cream inside, dark chocolate all over. When the sun is back, so is the yellow kind.',
  source: 'https://no.wikipedia.org/wiki/Solboller',

  // Noon in January, and dark. The name lies on a long table, in buns with dark chocolate. Then the sun looks over the edge of the world for a few minutes, and the chocolate melts. Somebody small thinks that the sun looks hungry.
  show(stage) {
    const { kit, root, sound, sparks } = stage, AT = V(-5, 0, -13), GROUND = 1.22, TOP = GROUND + 0.44, LAID = 2.1, RISE = 4.6, MELT = 6.6, GOLD = 9.6, BITE = 10.8, THROW = 13.1, GULP = 14.1, DOWN = 14.9, AGAIN = 16.3, END = 18.6
    clear(stage, [-14.5, -18.5, 4.5, -5]); const snow = winter(stage, '#e6eefb')
    const floor = (x: number, z: number) => { const u = Math.max(0, Math.abs(x - AT.x) - 8.4) / 1.4, v = Math.max(0, Math.abs(z + 12.5) - 2.6) / 1.2, k = 1 - ramp(Math.hypot(u, v), 0, 1); return Math.max(bare(x, z) + 0.05, lerp(bare(x, z), GROUND, k)) }
    blanket(root, new T.MeshStandardMaterial({ color: '#eaf1fb', roughness: 0.85 }), floor, { at: [AT.x, -12.5], wide: 20, deep: 9.4, over: 0.012 })

    // ---------- the table, and the name on it ----------
    const sheet = ground(stage, 'TROMS', { at: [AT.x, TOP + 0.02, AT.z], wide: 11.6 }), table = kit.group(root)
    kit.box(table, '#a8714a', 13.4, 0.09, 3.5, AT.x, TOP - 0.11, AT.z); kit.box(table, '#e4e7ea', 13, 0.02, 3.15, AT.x, TOP - 0.02, AT.z); for (const s of [-1, 1]) { kit.box(table, '#c9ced3', 13.06, 0.07, 0.05, AT.x, TOP - 0.02, AT.z + s * 1.58); kit.box(table, '#c9ced3', 0.05, 0.07, 3.2, AT.x + s * 6.5, TOP - 0.02, AT.z) }
    for (let i = 0; i < 6; i++) for (const z of [-1.5, 1.5]) kit.box(table, '#8a5a3a', 0.12, 0.5, 0.12, AT.x - 6.2 + i * 2.48, GROUND - 0.12, AT.z + z)
    const spots = dots(sheet.strokes, 0.142), n = spots.length, R = 0.185, bunShape = mould((g) => { kit.ball(g, '#e9a84a', 1, 0, 0.62, 0, 0.66); kit.ball(g, '#f6d79a', 0.985, 0, 0.5, 0, 0.42); kit.ball(g, '#ffd91f', 0.56, 0, 1.17, 0, 0.2) })
    const choc = mould((g) => { kit.ball(g, '#3a1d12', 1.05, 0, 0.7, 0, 0.67); for (let i = 0; i < 6; i++) kit.ball(g, '#3a1d12', 0.2, Math.cos(i * 1.05 + 0.3) * 0.96, 0.42 - 0.12 * (i % 2), Math.sin(i * 1.05 + 0.3) * 0.96, 0.32) }), glow = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: '#c26a10', emissiveIntensity: 0 })
    const buns = crowd(root, bunShape, n, glow), coats = crowd(root, choc, n, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 })); buns.mesh.castShadow = coats.mesh.castShadow = true
    const lie = spots.map((s) => sheet.put(s.x, s.y)), last = n - 1, warm = lie.map((p, i) => MELT + 0.85 * Math.abs(p.x - AT.x) / 6 + 1.25 * (p.z - (AT.z - 1.3)) / 2.6 + 0.25 * dice(i, 2)), loose = kit.live(root), looseCoat = kit.live(loose)
    { const b = new T.Mesh(bunShape, glow), c = new T.Mesh(choc, coats.mesh.material); b.userData.keep = c.userData.keep = true; loose.add(b); looseCoat.add(c); loose.scale.setScalar(R) }

    // ---------- the sun, a lot closer than people think ----------
    const sun = kit.live(root), SUN = V(AT.x, 0, -24.5), disc = kit.lit('#ffd23c')
    kit.mesh(sun, new T.SphereGeometry(4.1, 48, 32), disc)
    const shine = kit.halo(sun, '#ffb347', 19, 0, 0, 0, { always: true, strength: 0.6 }), lamps = [-6.95, -2.35, 2.35, 6.95].map((x) => { const l = kit.live(root, AT.x + x, GROUND, AT.z - 1.98); kit.rod(l, '#33394a', [0, 0, 0], [0, 1.25, 0], 0.025); kit.ball(l, kit.lit('#ffe2a0'), 0.085, 0, 1.28, 0); return { l, h: kit.halo(l, '#ffb85c', 2.1, 0, 1.28, 0, { always: true, strength: 0.6 }) } })

    // ---------- the baker and everybody else ----------
    const end = lie[last], baker = hand(kit, root, '#f7f5ef', { trousers: '#59606c', hat: '#ffffff', tall: true }, 1.7), FRONT = AT.z + 2.12, BAKER = V(end.x + 1.02, GROUND, FRONT - 0.02)
    const kid = hand(kit, root, '#f2c230', { trousers: '#c8372d', hat: '#c8372d' }, 1.15), KID = V(BAKER.x + 0.7, 0, FRONT + 0.2)
    KID.y = Math.max(...[-0.2, 0, 0.2].flatMap((a) => [-0.2, 0, 0.2].map((b) => floor(KID.x + a, KID.z + b))))
    const COLORS = ['#c8372d', '#3f78b5', '#4f8a5a', '#8a5a9c', '#e07a2a', '#2f6f7a'], folk = Array.from({ length: 13 }, (_, i) => { const h = hand(kit, root, COLORS[i % 6], { hat: ['#f4f1ea', '#e9b23b', '#33638c', '#c8372d'][(i * 3) % 4], trousers: '#2f3648' }, 1.25 + 0.4 * dice(i, 4)), x = AT.x - 6.2 + i * 0.88 + 0.2 * (dice(i, 6) - 0.5); h.g.position.set(x, GROUND, FRONT + 0.22 + 0.5 * (i % 2)); return { ...h, x, z: h.g.position.z } })
    const treats = crowd(root, bunShape, folk.length + 1, glow), HIPS = 0.33, p = V(), q = new T.Quaternion(), s3 = V(), UP = V(0, 1, 0), tmp = V()
    const at = (h: { g: T.Object3D }, x: number, y: number, z: number, out = V()) => { h.g.updateMatrixWorld(true); return h.g.localToWorld(out.set(x, y, z)) }
    const high = (t: number) => -5.8 + 5.9 * ramp(t, RISE, GOLD) + 0.35 * boing(t, GULP, 9, 3) - 6.2 * ramp(t, DOWN, DOWN + 1.2) + 4.1 * hold(t, AGAIN, AGAIN + 0.35, 17.5, 18.3)
    const wide: [number, number, number] = [AT.x, 1.6, AT.z - 0.4]
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 260, to: 400, dur: 4, vol: 0.05 })], [0.5, () => sound.tune('57:2 60:2', { bpm: 120, voice: 'glass', vol: 0.05 })], [LAID, () => sound.note(48, { voice: 'wood', dur: 0.15, vol: 0.2 })], [2.75, () => { sound.note(70, { voice: 'wood', dur: 0.06, vol: 0.2 }); sound.glide(620, 420, { dur: 0.25, vol: 0.06, delay: 0.1 }) }],
        chord(sound, RISE - 0.4, [38, 45], { dur: 3, vol: 0.05 }), chord(sound, RISE + 1.4, [38, 50, 57, 62], { dur: 3, vol: 0.045 }), chord(sound, MELT + 1.2, [43, 50, 59, 67], { dur: 2.5, vol: 0.045 }),
        ...spots.flatMap((_, i): Cue[] => (i % 3 ? [] : [[warm[i] + 0.2, () => { sound.note(62 + [0, 2, 4, 7, 9, 12, 14, 16][i % 8] + (warm[i] > MELT + 1.2 ? 12 : 0), { voice: 'glass', dur: 0.5, vol: 0.045 }); if (i % 9 === 0) sound.glide(500, 180, { dur: 0.18, vol: 0.04 }) }]])),
        [GOLD, () => { sound.tune('74:.5 78:.5 81:.5 86:2.5', { bpm: 230, voice: 'brass', vol: 0.09 }); sound.tune('86:.5 90:.5 93:.5 98:2', { bpm: 230, voice: 'bell', vol: 0.06 }) }], chord(sound, GOLD, [38, 50, 57, 62, 66], { dur: 2, vol: 0.045 }),
        ...[0, 1, 2, 3, 4, 5].map((i): Cue => [BITE + 0.35 + i * 0.09, () => sound.hiss({ from: 900, to: 300, dur: 0.12, vol: 0.09 })]), [THROW, () => sound.glide(300, 900, { dur: 0.5, vol: 0.08 })],
        [GULP, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.35 }); sound.glide(380, 80, { dur: 0.3, vol: 0.12 }); sparks.burst(V(SUN.x + 0.4, 3, -20.2), { n: 22, colors: ['#e9a84a', '#ffd91f'], up: 1.5, speed: 1.6, size: 0.09, gravity: 3 }) }],
        [DOWN, () => sound.tune('69:2 66:2 62:3', { bpm: 190, voice: 'organ', vol: 0.05 })], [AGAIN, () => { sound.glide(180, 620, { dur: 0.3, type: 'triangle', vol: 0.12 }); sound.tune('81:.5 86:.5 90:2', { bpm: 260, voice: 'bell', vol: 0.09, delay: 0.25 }) }], [AGAIN + 0.7, () => sound.glide(92, 62, { dur: 0.45, type: 'sawtooth', vol: 0.06 })],
      ],
      shots: [{ at: 0, turn: -8, pitch: 20, near: 0.11, target: [end.x + 0.6, TOP + 0.25, end.z + 0.8] }, { at: 3, turn: -8, pitch: 20, near: 0.1, target: [end.x + 0.8, TOP + 0.25, end.z + 0.8] }, { at: RISE + 0.6, turn: -2, pitch: 34, near: 0.31, target: wide }, { at: GOLD, turn: 0, pitch: 31, near: 0.31, target: wide }, { at: BITE + 0.8, turn: 0, pitch: 30, near: 0.31, target: wide }, { at: THROW - 0.1, turn: -10, pitch: 13, near: 0.15, target: [KID.x - 1, 2.3, FRONT - 1] }, { at: THROW + 0.2, turn: -9, pitch: 14, near: 0.17, target: [KID.x - 1.5, 2.3, FRONT - 1] }, { at: GULP + 0.4, turn: -3, pitch: 27, near: 0.31, target: wide }, { at: END, turn: 0, pitch: 29, near: 0.31, target: wide }],
      light: (t) => { const day = hold(t, RISE, GOLD, DOWN, DOWN + 1.2) + 0.55 * hold(t, AGAIN, AGAIN + 0.4, 17.5, 18.3); return { night: 0.82 - 0.8 * Math.min(1, day), sky: day > 0.35 ? ['#5f7fcf', '#ffc878'] : ['#1c2f6e', '#b98aa8'], sun: day > 0.35 ? '#ffc061' : '#a9b8ff', much: 0.92 * hold(t, 0, 1.2, END - 0.9, END) } },
      play(t) {
        snow.value = 0; const y = high(t), day = part(y, -4, -0.3); sun.position.set(SUN.x, y, SUN.z); sun.rotation.z = 0.05 * Math.sin(t * 2) * day; (shine.material as T.SpriteMaterial).opacity = 0.62 * part(y, -5.4, -1); sun.scale.set(1 - 0.03 * boing(t, GULP, 16, 3), 1 + 0.05 * boing(t, GULP, 16, 3), 1); lamps.forEach(({ h }) => ((h.material as T.SpriteMaterial).opacity = 0.6 * (1 - 0.85 * day)))
        glow.emissiveIntensity = 0.13 * day
        for (let i = 0; i < n; i++) {
          const k = part(t, warm[i], warm[i] + 0.75), hopped = 0.12 * hop(t, warm[i] + 0.45, warm[i] + 0.8); p.copy(lie[i]); p.y += hopped; q.setFromAxisAngle(UP, dice(i, 7) * 6); const on = i < last || t > LAID ? 1 : 0
          buns.put(i, p, q, R * (0.96 + 0.1 * pop(k)) * on); const slump = k * k; coats.put(i, p, q, k < 1 && on ? s3.set(R * (1 + 0.28 * slump), R * Math.max(0.05, 1 - 1.05 * slump), R * (1 + 0.28 * slump)) : 0)
        }
        buns.send(); coats.send()

        // ---------- the last one goes on the table. No, not yet ----------
        const put = ramp(t, 0.9, LAID), no = hold(t, 2.55, 2.75, 3.2, 3.6), eat = hold(t, BITE, BITE + 0.35, 12.6, 13.1), glad = hold(t, GOLD - 0.5, GOLD, BITE - 0.2, BITE + 0.1), wow = hold(t, AGAIN + 0.1, AGAIN + 0.4, END, END + 1)
        baker.g.position.copy(BAKER); baker.g.rotation.set(0, lerp(lerp(-2.25, 1.5, no * 0.62), -2.9, ramp(t, 4, 4.6)), 0); loose.visible = t < LAID || (t > BITE && t < GULP)
        if (t < LAID) { loose.position.lerpVectors(at(baker, 0.02, 0.36, 0.27), tmp.copy(lie[last]), put); loose.position.y += 0.35 * hop(put, 0, 1); looseCoat.visible = true; baker.arms.forEach((a, i) => { p.copy(loose.position); baker.g.worldToLocal(p); grip(a, p.add(tmp.set((i ? 1 : -1) * 0.09, 0, 0))) }) }
        else baker.arms.forEach((a, i) => { a.scale.set(1, 1, 1); a.rotation.set(-0.35 - (i ? 0.75 : 0) * no - 0.35 * no * (i ? Math.sin(t * 15) : 0) - 2.3 * glad - 2 * wow, 0, 0) })
        const small = t > 12.6, throwing = part(t, THROW - 0.25, THROW + 0.12), reach = hold(t, 2, 2.6, 2.75, 2.95); kid.g.position.copy(KID); kid.g.position.y += 0.1 * Math.min(1, glad + wow) * Math.abs(Math.sin(t * 10)); kid.g.rotation.set(0, lerp(-2.2, -2.75, ramp(t, 3.4, 4)), 0)
        kid.arms.forEach((a, i) => a.rotation.set(-0.3 - 1.4 * reach * i - 2.2 * glad - 2.2 * wow - (i ? 1.1 * eat : 0) - (small && i ? 1.2 * hold(t, 12.6, 12.9, THROW + 0.2, THROW + 0.7) + 1.1 * hop(throwing, 0, 1) : 0), 0, 0))
        if (t > BITE && t < GULP) { looseCoat.visible = false; const fly = part(t, THROW, GULP); at(kid, 0.09, 0.52 + 0.1 * part(t, 12.6, 12.9), 0.17, p); loose.position.lerpVectors(p, tmp.set(SUN.x + 0.4, Math.max(1.5, y + 2.6), -20.6), fly); loose.position.y += 2.1 * hop(fly, 0, 1); loose.rotation.x = -fly * 9 } else loose.rotation.x = 0

        // ---------- everybody waits, everybody shines, everybody chews ----------
        folk.forEach(({ g, arms, x, z }, i) => {
          const cold = hold(t, 0, 0.5, RISE + 1, RISE + 2.5), up = Math.min(1, glad + wow); g.position.set(x, GROUND + 0.05 * cold * Math.max(0, Math.sin(t * 8 + i * 2)) + 0.14 * up * Math.abs(Math.sin(t * 9 + i)), z); face(g, lerp(x, SUN.x, 0.35), SUN.z); g.rotation.z = 0.05 * cold * Math.sin(t * 4 + i)
          arms.forEach((a, k) => a.rotation.set(-0.35 - 2.4 * up - (k ? 1.65 * eat : 0.3 * eat) - 0.5 * cold, 0, cold * (k ? -0.5 : 0.5))); if (eat > 0) { at({ g }, 0.06, HIPS + 0.13 * eat, 0.18, p); q.identity(); treats.put(i, p, q, R * 0.9 * (t < BITE + 0.6 ? pop(part(t, BITE, BITE + 0.25)) : Math.max(0, 1 - Math.floor(part(t, BITE + 0.5, 12.8) * 4) / 4))) } else treats.put(i, p, q, 0)
        })
        treats.put(folk.length, p, q, 0); treats.send()
      },
    }
  },
})
