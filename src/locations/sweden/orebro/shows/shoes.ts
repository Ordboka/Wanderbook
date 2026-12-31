import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { BARS, bedOf, blocks, floor, folk, from, makeRoom, nameOn, quiet, reach, squeak, trail } from '../stage'

export const title = 'The shoemaker has no shoes'

/** A shoe, 0.17 long, with its toe towards +z. White, so that it can be dyed. */
function shoe(kit: Kit, g: T.Object3D, high: boolean) {
  const s = kit.disk(g, '#4a4448', 0.5, 0.016, 0, 0, 0.012, 0.5, 14); s.scale.set(0.078, 1, 0.176); kit.box(g, '#4a4448', 0.052, 0.022, 0.05, 0, 0, -0.052)
  kit.ball(g, '#ffffff', 0.038, 0, 0.032, 0.05, 0.03, 0.05); kit.ball(g, '#ffffff', 0.034, 0, 0.044, 0.005, 0.036, 0.055); kit.disk(g, '#ffffff', 0.034, high ? 0.12 : 0.05, 0, 0.02, -0.042, 0.032, 10); kit.disk(g, '#2a2226', 0.026, 0.004, 0, high ? 0.139 : 0.069, -0.042, 0.026, 10)
  for (const z of [0.0, 0.022]) kit.box(g, high ? '#c9c0b4' : '#8f8890', 0.044, 0.006, 0.008, 0, 0.076 - z * 0.5, z)
}

export default defineFinale({
  text: '“In Kumla there are more shoemakers than people,” they used to say. It was not far off. Around 1950 about half of all the shoe factories in Sweden were in Örebro county, and over the years Kumla alone has had more than 130 shoemaking firms.',
  source: 'https://sv.wikipedia.org/wiki/Kumla',

  // The shoemaker of Kumla and his apprentice have made shoes for everybody but themselves. The door opens and the shoes walk out, past Hallsberg and into the woods, and line up as the name. Two pairs would fit. But they are the dots, and without them this is another town.
  show(stage) {
    const { kit, root, sound, sparks } = stage
    const OFF = 1.9, DONE = 9.4, COME = 9.0, IN = 11.7, LEAVE = 12.5, STAMP = 13.7, TURN = 14.5, BACK = 15.7, SNEAK = 16.9, AGAIN = 17.4, END = 19
    quiet(stage, -14, 14, 5.8, 14)
    const name = nameOn(stage, { at: [0.35, 10.35], wide: 7.3, deep: 1.12, own: BARS }), SHOP = V(-0.1, 0, 6.45), DOOR = V(SHOP.x + 0.02, 0, SHOP.z + 0.34); SHOP.y = floor(SHOP.x, SHOP.z)

    // ---------- the workshop, one of 130, with a boot over the door ----------
    const shop = kit.group(root, SHOP.x, SHOP.y - 0.02, SHOP.z); kit.box(shop, '#a9543c', 0.92, 0.42, 0.44); kit.box(shop, '#8a4230', 0.94, 0.05, 0.46); kit.cut(shop, '#5b5560', [[-0.28, 0], [0.28, 0], [0, 0.2]], 1.0, 0, 0.42, 0).rotation.y = Math.PI / 2; kit.box(shop, '#a9543c', 0.09, 0.3, 0.09, -0.3, 0.45, -0.08)
    for (const x of [-0.33, -0.17, 0.2, 0.36]) { kit.box(shop, '#f4efe3', 0.12, 0.17, 0.012, x, 0.16, 0.22); kit.box(shop, kit.window, 0.095, 0.145, 0.018, x, 0.172, 0.22) } kit.box(shop, '#f4efe3', 0.2, 0.31, 0.012, 0.02, 0, 0.22); kit.box(shop, '#2a1d1a', 0.16, 0.28, 0.018, 0.02, 0, 0.22)
    const leaf = kit.live(shop, 0.1, 0.02, 0.235); kit.box(leaf, '#3f6f5a', 0.16, 0.27, 0.014, -0.08, 0, 0); const sign = kit.live(shop, 0.02, 0.36, 0.3); shoe(kit, sign, true); sign.scale.setScalar(1.15); sign.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = true }); kit.rod(shop, '#3a3a44', [0.02, 0.4, 0.2], [0.02, 0.4, 0.33], 0.008)

    // ---------- every shoe of the name, two by two ----------
    const HUE = ['#d2322d', '#f2ead8', '#f2b61e', '#4f8fe0', '#e2743a', '#f28ab0'], letters = name.strokes.filter((s) => !(s.letter === 0 && s.long < 0.2)), dots = name.strokes.filter((s) => s.letter === 0 && s.long < 0.2).map((s) => { const q = s.at(0.5); return name.put(q.x, q.y) })
    const spots = name.row(0.165, letters), all = [...spots, ...dots.map((p, i) => ({ p, letter: 0, i: spots.length + i, at: 1, turn: 0 }))], n = all.length, order = [...all.keys()].sort((a, b) => Number(b >= spots.length) * 9 - Number(a >= spots.length) * 9 || all[b].p.z - all[a].p.z + 0.3 * (dice(b, 1) - dice(a, 1)))
    const road = trail([DOOR.x, DOOR.z - 0.2], [DOOR.x + 0.02, DOOR.z + 0.4], [-0.35, 8.0], [-0.2, 8.85]), rank = new Map(order.map((k, i) => [k, i / n]))
    const pairs = all.map((s, i) => { const own = i >= spots.length, r = own ? 1.02 : rank.get(i)!, end = road.at(1), far = Math.hypot(s.p.x - end.x, s.p.z - end.z), go = OFF + 4.2 * r; return { ...s, own, go, stop: Math.min(DONE, go + 1.7 + far * 0.3), far, side: ((i % 3) - 1) * 0.15, big: own ? 1.3 : 1 } })
    const low = crowd(root, mould((g) => shoe(kit, g, false)), n * 2), high = crowd(root, mould((g) => shoe(kit, g, true)), n * 2); for (const c of [low, high]) c.mesh.castShadow = true
    pairs.forEach((s, i) => { const c = new T.Color(s.own ? '#d2322d' : HUE[s.letter]).multiplyScalar(0.94 + 0.12 * dice(i, 6)); for (const e of [0, 1]) { low.tint(i * 2 + e, c); high.tint(i * 2 + e, c) } })

    // ---------- and two who have none ----------
    const sock = (p: T.Object3D) => { for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) kit.disk(p, i % 2 ? '#f4efe3' : '#c8402f', 0.043, 0.022, s * 0.045, 0.02 + i * 0.022, 0, 0.043, 12); kit.ball(p, '#c8402f', 0.036, s * 0.045, 0.022, 0.045, 0.024, 0.06) } }
    const man = folk(kit, root, '#f1ead8', { trousers: '#4a5a76', hair: '#8d8880' }, 0.92), girl = folk(kit, root, '#3f8a7a', { trousers: '#4a4650', hair: '#d9a441' }, 0.8), who = [man, girl]; kit.box(man, '#8a5a38', 0.15, 0.19, 0.02, 0, 0.12, 0.105); kit.box(girl, '#8a5a38', 0.13, 0.17, 0.02, 0, 0.13, 0.1); for (const s of [-1, 1]) kit.ball(man, '#8d8880', 0.034, s * 0.028, 0.4, 0.085, 0.015, 0.018); kit.ball(girl, '#d9a441', 0.05, 0, 0.52, -0.05); who.forEach(sock)
    const walks = who.map((_, i) => trail([DOOR.x - 0.42 + i * 0.95, DOOR.z + 0.12], [-1.05 + i * 0.35, 7.7], [dots[i].x + 0.15, dots[i].z - 1.0], [dots[i].x, dots[i].z - 0.24])), puff = squeak(kit, root, '#fff3d0')

    const tracks = reach([...road.points, ...walks.flatMap((w) => w.points)]), room = makeRoom(stage, 'shoes', { bed: bedOf(name.near, 0.18, 0.38), soil: '#416c34', gone: (x, z) => (Math.hypot(x - SHOP.x, z - SHOP.z) < 1.0 || (Math.abs(x - SHOP.x) < 0.75 && z > SHOP.z && z < SHOP.z + 2) || tracks(x, z) < 0.3 ? 0.01 : blocks(name.near, x, z, 0.28) ? OFF + 0.9 : Math.min(...dots.map((d) => Math.hypot(x - d.x, z - d.z + 0.4))) < 0.75 ? OFF + 0.9 : -1) })
    const p = V(), q = new T.Quaternion(), w = V(), a = V(), UPW = V(0, 1, 0)
    const POLKA = [65, 69, 72, 69, 70, 74, 72, 67, 69, 72, 77, 72, 76, 74, 72, 67], BEAT = 0.2, stamp = (at: number): Cue => [at, () => { sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.28 }); sound.hiss({ from: 700, to: 200, dur: 0.25, vol: 0.2 }); for (let i = 0; i < n; i += 9) sparks.burst(pairs[i].p, { n: 2, colors: ['#c9bfae', '#a89c86'], up: 0.5, speed: 0.4, size: 0.04 }) }]
    return {
      seconds: END,
      cues: [
        ...[0.3, 0.6, 0.9, 1.05].map((c): Cue => [c, () => { sound.note(74, { voice: 'wood', dur: 0.06, vol: 0.14 }); sound.note(93, { voice: 'glass', dur: 0.12, vol: 0.05 }) }]), [OFF - 0.35, () => sound.glide(300, 520, { dur: 0.3, type: 'sawtooth', vol: 0.05 })],
        ...beat(OFF, BEAT, 35, (i) => { sound.note(POLKA[i % 16], { voice: 'wood', dur: 0.09, vol: 0.13 }); if (i % 2 === 0) sound.note([41, 48, 46, 48][(i / 2) % 4], { voice: 'organ', dur: 0.15, vol: 0.06 }); else sound.hiss({ from: 3000, to: 2200, dur: 0.05, vol: 0.05 }) }), ...beat(OFF, BEAT / 2, 70, (i) => sound.note(80 + (i % 3), { voice: 'wood', dur: 0.02, vol: 0.035 })), stamp(DONE), chord(sound, DONE + 0.05, [41, 53, 65, 69, 72], { dur: 0.7 }),
        ...beat(COME + 0.9, 0.2, 9, (i) => sound.note(i % 2 ? 84 : 81, { voice: 'glass', dur: 0.05, vol: 0.045 })), ...[0, 0.14].map((c): Cue => [IN + c, () => sound.note(55 + c * 30, { voice: 'wood', dur: 0.1, vol: 0.2 })]), [IN + 0.3, () => sound.tune('77:.5 81:.5 84:1', { bpm: 240, voice: 'glass', vol: 0.08 })], ...beat(LEAVE, 0.2, 6, (i) => sound.note(POLKA[i] + 5, { voice: 'wood', dur: 0.1, vol: 0.14 })),
        stamp(STAMP), [STAMP + 0.35, () => sound.tune('53:1 52:1 51:2', { bpm: 230, voice: 'brass', vol: 0.05 })], ...beat(TURN + 0.1, 0.2, 6, (i) => sound.note([72, 70, 69, 67, 65, 65][i], { voice: 'wood', dur: 0.1, vol: 0.12 })), chord(sound, BACK + 0.05, [41, 53, 60, 65, 69], { dur: 0.9 }), [SNEAK, () => sound.glide(420, 560, { dur: 0.3, vol: 0.05 })], stamp(AGAIN), chord(sound, AGAIN + 0.45, [46, 58, 65, 70, 74], { dur: 0.3, voice: 'wood', vol: 0.1 }), chord(sound, AGAIN + 0.8, [41, 53, 65, 69, 77], { dur: 0.7, voice: 'wood', vol: 0.12 }),
      ],
      shots: [
        { at: 0, turn: from(-10), pitch: 20, near: 0.085, target: [SHOP.x, 0.66, SHOP.z + 0.3] }, { at: OFF + 0.7, turn: from(-12), pitch: 24, near: 0.1, target: [SHOP.x - 0.05, 0.62, SHOP.z + 0.6] }, { at: OFF + 3, turn: from(-8), pitch: 40, near: 0.23, target: [0.1, 0.4, 8.4] },
        { at: 7.4, turn: from(-6), pitch: 50, near: 0.29, target: [0.3, 0.3, 9.6] }, { at: DONE + 0.3, turn: from(-6), pitch: 50, near: 0.28, target: [0.3, 0.3, 9.6] }, { at: IN - 0.6, turn: from(-4), pitch: 34, near: 0.115, target: [-1.9, 0.5, 9.2] }, { at: LEAVE, turn: from(-4), pitch: 34, near: 0.115, target: [-1.9, 0.5, 9.1] },
        { at: STAMP - 0.2, turn: from(-4), pitch: 38, near: 0.15, target: [-1.5, 0.5, 9.1] }, { at: BACK, turn: from(-4), pitch: 36, near: 0.14, target: [-1.6, 0.5, 9.2] }, { at: SNEAK, turn: from(-5), pitch: 42, near: 0.19, target: [-0.9, 0.4, 9.4] }, { at: END - 0.6, turn: from(-6), pitch: 49, near: 0.29, target: [0.3, 0.3, 9.5] }, { at: END, turn: from(-6), pitch: 49, near: 0.29, target: [0.3, 0.3, 9.5] },
      ],
      light: (t) => ({ night: 0, sky: ['#5fa4e0', '#fdf0c4'], sun: '#ffe9b8', much: 0.6 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        room.clock.value = t; room.front.value = lerp(-5, 6, part(t, OFF + 0.8, 7)); leaf.rotation.y = 1.9 * ramp(t, OFF - 0.4, OFF)
        // Where the dots are now: they come along when somebody is standing in them.
        const gone = (i: number) => hold(t, LEAVE + i * 0.08, STAMP - 0.05, TURN + i * 0.1, BACK), step = (t > LEAVE && t < STAMP) || (t > TURN && t < BACK + 0.1) ? 1 : 0, turned = hold(t, LEAVE - 0.05, LEAVE + 0.2, TURN + 0.05, TURN + 0.3), slip = hold(t, SNEAK, SNEAK + 0.3, AGAIN + 0.05, AGAIN + 0.25)
        const jump = (0.09 * hop(t, STAMP - 0.2, STAMP) + 0.05 * hop(t, AGAIN - 0.16, AGAIN) + 0.06 * hop(t, DONE - 0.2, DONE)) * (t > DONE - 0.3 ? 1 : 0)
        pairs.forEach((s, i) => {
          const k = part(t, s.go, s.stop), cut = road.long / (road.long + s.far); let face = 0, walk = k > 0 && k < 1 ? 1 : 0; const c = s.letter % 2 ? high : low, other = s.letter % 2 ? low : high
          if (k < cut) { road.at(k / cut, p); road.way(k / cut, w) } else { road.at(1, p); const f = (k - cut) / (1 - cut); w.set(s.p.x - p.x, 0, s.p.z - p.z).normalize(); p.lerp(s.p, f) } face = Math.atan2(w.x, w.z) * (1 - ramp(k, 0.94, 1)); p.x += s.side * hold(k, 0.06, 0.2, 0.7, 0.98) * w.z; p.z -= s.side * hold(k, 0.06, 0.2, 0.7, 0.98) * w.x
          if (s.own) { const j = i - spots.length, g = gone(j); p.z -= 0.55 * g; if (t > LEAVE) { face = Math.PI * turned * (j ? 1 : -1); walk = step } }
          for (const e of [0, 1]) { const beatAt = Math.sin(t * 15 + i * 1.3 + e * Math.PI), sx = (e ? 1 : -1) * 0.047 * s.big; a.set(sx, 0, beatAt * 0.045 * walk).applyAxisAngle(UPW, face).add(p); if (s.own && i > spots.length && e) a.x += 0.13 * slip; a.y = floor(a.x, a.z) + 0.005 + 0.05 * Math.max(0, Math.cos(t * 15 + i * 1.3 + e * Math.PI)) * walk + (s.own ? 0 : jump * (0.7 + 0.6 * dice(i, 8))); q.setFromAxisAngle(UPW, face); c.put(i * 2 + e, a, q, k > 0 ? s.big * Math.min(1, k * 14) : 0); other.put(i * 2 + e, a, q, 0) }
        }); low.send(); high.send()
        // The two of them, first beside the door and then on tiptoe.
        who.forEach((o, i) => {
          const r = walks[i], k = ramp(t, COME + i * 0.15, IN - 0.35), on = ramp(t, IN - 0.2 + i * 0.14, IN + 0.14 + i * 0.14), going = k > 0 && k < 1 ? 1 : 0, up = 0.06 * on + 0.12 * hop(t, IN - 0.2 + i * 0.14, IN + 0.14 + i * 0.14), stuck = hold(t, STAMP, STAMP + 0.12, TURN, TURN + 0.2), cross = ramp(t, BACK + 0.2, BACK + 0.6) * (1 - 0.8 * (i ? slip : 0)), wave = hold(t, OFF + 0.2, OFF + 0.5, OFF + 2.6, OFF + 3)
          r.at(k, o.position); r.way(k, w); const g = gone(i); if (on > 0) { o.position.x = lerp(o.position.x, dots[i].x, on); o.position.z = lerp(o.position.z, dots[i].z - 0.045, on) - 0.55 * g } o.position.y = floor(o.position.x, o.position.z) + up + 0.03 * Math.abs(Math.sin(t * 15 + i)) * (going + step) + 0.05 * hop(t, STAMP, STAMP + 0.25)
          const idle = (i ? -0.5 : 0.5) + (i ? -0.5 : 0.5) * ramp(t, OFF - 0.3, OFF), line = Math.atan2(w.x, w.z); o.rotation.set(0.12 * hold(t, IN - 0.5, IN - 0.3, IN - 0.1, IN) + 0.2 * going, k <= 0 ? idle : on > 0 ? Math.PI * turned * (i ? 1 : -1) * (1 - 0.35 * stuck) : line, 0.07 * Math.sin(t * 15 + i) * (going + step) + (i ? -0.14 * slip : 0), 'YXZ')
          o.arms.forEach((arm, e) => { const s = e ? 1 : -1; arm.rotation.set(-0.15 - 0.4 * going + 0.5 * Math.sin(t * 15) * s * step - 2.4 * wave * (e === (i ? 0 : 1) ? 1 : 0.1) - 2.2 * hold(t, IN + 0.3, IN + 0.5, LEAVE - 0.2, LEAVE) - 1.15 * cross, 0, s * (0.9 * going + 0.9 * stuck) - s * 0.75 * cross + 0.4 * Math.sin(t * 13) * wave) })
        })
        const cry = Math.max(hold(t, STAMP, STAMP + 0.06, STAMP + 0.5, STAMP + 0.6), hold(t, AGAIN, AGAIN + 0.06, AGAIN + 0.4, AGAIN + 0.5)); puff.visible = cry > 0.02; puff.position.copy(name.put(-name.wide / 2 + 0.38, 0.62)); puff.scale.setScalar(Math.max(0.01, 1.7 * pop(Math.min(1, cry))))
      },
    }
  },
})
