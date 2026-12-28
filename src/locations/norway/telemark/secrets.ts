// The small things on the map of Telemark: a flame, a serpent, a dream, a whetstone, a fiddler and a volcano.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { doll, face, limb, rowboat, show, trail } from '../more-romsdal/parts'
import { fire } from '../shared'

type Cue = [number, () => void]
type Height = (x: number, z: number) => number
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** Morgedal: the cottage with the fireplace, and five skiers with one torch. `ground` is the height around the cottage, seen from the group. */
export function morgedal({ kit, root, sound, sparks, secret }: World3D, at: P3, height: Height) {
  const S = 0.6, hearth = kit.live(root, ...at), ground = (x: number, z: number) => (height(at[0] + x * S, at[2] + z * S) - at[1]) / S; hearth.scale.setScalar(S)
  const cottage = kit.group(hearth, 0, 0, 0); cottage.rotation.y = 0.4
  kit.box(cottage, '#6b6764', 1.05, 0.5, 0.95, 0, -0.42, 0); kit.house(cottage, '#6e4a33', 0, 0, { w: 0.95, d: 0.85, h: 0.42, y: 0.06, roof: '#86a856', trim: '#8a5a36', pitch: 0.5, chimney: false }); kit.box(cottage, '#8b8f9c', 0.2, 0.42, 0.2, 0.18, 0.62, -0.1)
  const ember = kit.live(cottage, -0.23, 0.08, 0.46); kit.box(ember, kit.lit('#ff9a3d'), 0.2, 0.28, 0.02); kit.halo(ember, '#ff9a3d', 1.5, 0, 0.2, 0.2, { always: true, strength: 0.6 })
  // Last winter's snow, saved for the occasion.
  const track: P2[] = [[0.35, 0.85], [0.95, 0.85], [1.35, 1.4], [1.95, 1.35], [2.4, 1.95], [3, 1.95], [3.4, 2.45]]
  trail(kit, hearth, '#f3f8fb', track, 0.62, ground, 0.045)
  const run = new T.CatmullRomCurve3(track.map(([x, z]) => V(x, 0, z))), on = (u: number) => { const v = run.getPointAt(u); v.y = Math.max(ground(v.x, v.z), ground(v.x + 0.2, v.z), ground(v.x - 0.2, v.z)) + 0.07; return v }
  const flames = [0, 1, 2, 3, 4].map((i) => {
    const k = 0.05 + i * 0.22, v = on(k), p = kit.person(hearth, v.x, v.y, v.z, { coat: ['#c8372d', '#f2efe8', '#2f6fb0', '#c8372d', '#f2efe8'][i], trousers: '#24304a', hat: ['#24304a', '#c8372d', '#f2efe8', '#24304a', '#2f6fb0'][i], size: 1.35, turn: 0.9 })
    for (const q of [-1, 1]) kit.box(p.g, '#d9a35c', 0.05, 0.02, 0.72, q * 0.05, 0.01, 0.05)
    kit.rod(p.armR, '#8a5a36', [0.03, -0.14, 0], [0.03, -0.14, 0.26], 0.018); const f = kit.live(p.armR, 0.03, -0.14, 0.28); f.rotation.x = Math.PI / 2
    return { p, k, f: fire(kit, f, 0, 0, 0, 0.32, 0.6) }
  })
  const torch = kit.live(hearth)
  secret('flame', hearth, {
    seconds: 10.5,
    cues: [[0.3, () => sound.hiss({ from: 500, to: 1200, dur: 0.9, vol: 0.12 })], ...[1.4, 3.1, 4.8, 6.5].map((s, i): Cue => [s, () => { sound.hiss({ from: 2600, to: 1400, dur: 1.2, vol: 0.08 }); sound.note(60 + [0, 4, 7, 12][i], { voice: 'brass', dur: 0.5, vol: 0.08 }) }]), [8.3, () => { sound.tune('60 64 67 72:3', { bpm: 210, voice: 'brass', vol: 0.09 }); sparks.burst(hearth.localToWorld(on(0.93).add(V(0, 1, 0))), { n: 34, colors: ['#ffd24a', '#ff8a2a', '#ffffff'], up: 2 }) }]],
    play(t) {
      ember.visible = t > 0.2 && t < 9.8
      flames.forEach(({ p, k, f }, i) => {
        // Each one skis down to the next, and hands the fire over.
        const s = 1.2 + i * 1.7, go = i < 4 ? ramp(t, s, s + 1.6) : 0, back = ramp(t, 9.7, 10.3), next = i < 4 ? flames[i + 1].k - 0.05 : k, u = lerp(lerp(k, next, go), k, back), v = on(u), d = run.getTangentAt(u), moving = go > 0 && go < 1
        p.g.position.copy(v); p.g.rotation.set(0, moving ? Math.atan2(d.x, d.z) : 0.7, moving ? 0.18 * Math.sin(t * 5) : 0)
        // One foot ahead, one knee down: that is the turn that is named after the place.
        p.legL.rotation.x = moving ? -0.7 : 0; p.legR.rotation.x = moving ? 0.8 : 0; if (moving) p.g.position.y -= 0.03
        const has = t > (i ? s - 0.1 : 0.7) && t < (i < 4 ? s + 1.65 : 9.6), all = t > 8.2 && t < 9.6
        p.armR.rotation.x = has || all ? -2.3 : -0.5; p.armL.rotation.z = all ? -2.4 : 0; f.grow(has || all ? 1 : 0, t)
      })
      torch.position.set(1.7, 0.6, 1.2).lerp(on(0.95 * part(t, 1.6, 7.6)), hold(t, 0.4, 1.7, 7.4, 8.6))
    },
    idle(t) { ember.visible = true; ember.scale.setScalar(1 + 0.06 * Math.sin(t * 9)) },
    focus: 0.1, look: torch, photo: 5.4,
  })
}

/** The serpent of Seljord. `way` runs along the lake, at the level of the water. */
export function serpent({ kit, root, sound, sparks, secret }: World3D, at: P3, along: number, tower: P3) {
  const lake = kit.live(root, ...at); lake.rotation.y = along; lake.scale.setScalar(0.85)
  const green = '#3f8a5c', pale = '#c9d78a', fin = '#e2b04a'
  const humps = Array.from({ length: 5 }, (_, i) => { const g = kit.live(lake), r = [0.15, 0.2, 0.19, 0.15, 0.1][i]; kit.ring(g, green, r, 0.075 - i * 0.008, 0, 0, 0); kit.cone(g, fin, 0.045, 0.1, 0, r + 0.04, 0, 5); return g })
  const neck = kit.live(lake); kit.tube(neck, green, [[-0.18, -0.35, 0], [-0.1, 0.05, 0], [0.02, 0.3, 0], [0.12, 0.46, 0]], 0.075); for (let i = 0; i < 4; i++) kit.cone(neck, fin, 0.04, 0.1, -0.17 + i * 0.05, 0.02 + i * 0.12, 0, 5).rotation.z = 0.9
  const head = kit.live(neck, 0.13, 0.5, 0); kit.ball(head, green, 0.12, 0.03, 0.02, 0, 0.1, 0.1); kit.ball(head, green, 0.09, 0.14, -0.02, 0, 0.06, 0.075); kit.ball(head, pale, 0.08, 0.13, -0.05, 0, 0.03, 0.06)
  for (const s of [-1, 1]) { kit.ball(head, '#ffffff', 0.035, 0.06, 0.09, s * 0.055); kit.ball(head, '#1f1a22', 0.018, 0.088, 0.095, s * 0.06); kit.cone(head, fin, 0.022, 0.1, -0.03, 0.09, s * 0.05, 5) }
  const boat = rowboat(kit, lake, '#8a5a36', 0.5), man = doll(kit, boat, '#c8553d', { hat: '#5b4a3a' }), oars = [-1, 1].map((s) => limb(kit, man, '#c8553d', s)); man.rotation.y = -Math.PI / 2; man.scale.setScalar(0.62); man.position.y = 0.04
  for (const [i, o] of oars.entries()) kit.rod(o, '#e6d3a4', [0, -0.18, 0], [i ? 0.5 : -0.5, -0.3, 0.1], 0.015)
  // The watchtower, with somebody who has waited since June.
  const post = kit.group(root, ...tower); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.rod(post, '#a87b4f', [a * 0.17, -0.1, b * 0.17], [a * 0.12, 0.72, b * 0.12], 0.02); for (let i = 0; i < 4; i++) kit.box(post, '#c79a68', 0.4 - i * 0.02, 0.05, 0.02, 0, 0.1 + i * 0.15, 0.17); kit.box(post, '#c79a68', 0.42, 0.04, 0.42, 0, 0.7, 0); kit.box(post, '#c79a68', 0.42, 0.1, 0.03, 0, 0.74, 0.2); kit.cone(post, '#7a4e36', 0.36, 0.2, 0, 1.15, 0, 4).rotation.y = Math.PI / 4; for (const a of [-1, 1]) for (const b of [-1, 1]) kit.rod(post, '#a87b4f', [a * 0.17, 0.7, b * 0.17], [a * 0.17, 1.16, b * 0.17], 0.014)
  const watcher = doll(kit, root, '#3f7fc0', { hat: '#ffd24a' }); watcher.position.set(tower[0], tower[1] + 0.74, tower[2]); watcher.scale.setScalar(0.7); face(watcher, at[0] - tower[0], at[2] - tower[2])
  const swim = (g: T.Object3D, a: number, r: number) => { g.position.set(Math.cos(a) * r * 1.5, g.position.y, Math.sin(a) * r * 0.42); g.rotation.y = -Math.atan2(Math.cos(a) * 0.42, -Math.sin(a) * 1.5) }
  const under = (t: number) => { neck.visible = false; humps.forEach((h, i) => { h.position.y = -0.33 + 0.24 * Math.max(0, Math.sin(t * 0.9 - i * 0.45)); swim(h, t * 0.22 - i * 0.24, 0.72) }) }
  secret('selma', lake, {
    seconds: 10,
    cues: [[0.3, () => sound.note(43, { voice: 'wood', dur: 0.4, vol: 0.14 })], ...Array.from({ length: 9 }, (_, i): Cue => [1 + i * 0.55, () => { sound.glide(150 + 30 * (i % 3), 260 + 30 * (i % 3), { dur: 0.35, vol: 0.09 }); sound.hiss({ from: 900, to: 400, dur: 0.25, vol: 0.06 }) }]), [6.1, () => { sound.glide(140, 420, { dur: 0.6, type: 'triangle', vol: 0.14 }); sparks.burst(lake.localToWorld(V(0.65, 0.1, 0)), { n: 34, colors: ['#ffffff', '#a9ddec'], up: 2, speed: 1 }) }], [7.4, () => sound.tune('64:.5 60:1', { bpm: 200, voice: 'wood', vol: 0.14 })], [9, () => { sound.hiss({ from: 1200, to: 300, dur: 0.5, vol: 0.12 }) }]],
    play(t) {
      // Once around the boat, and once more. Then it would like to say hello.
      boat.visible = t > 0; const here = hold(t, 0, 0.5, 9.4, 9.9); show(boat, here); boat.position.set(0, 0.03 + 0.03 * Math.sin(t * 4) * here, 0); boat.rotation.y = 0.3 * Math.sin(t * 0.7) - 0.4 * boing(t, 6.2, 12, 2)
      oars.forEach((o) => (o.rotation.x = -0.9 + 0.4 * Math.sin(t * (t > 7.4 ? 22 : 4)) * (t > 6 && t < 7.4 ? 0 : 1)))
      if (t === 0) { under(1.2); return }
      const stop = ramp(t, 5.6, 6.4), a = Math.min(t, 6) * 1.75
      humps.forEach((h, i) => { swim(h, a - 0.45 - i * 0.36, 0.62); h.position.y = -0.2 + 0.16 * Math.sin(t * 5 - i * 1.1) * (1 - 0.7 * stop) - 0.35 * ramp(t, 8.8, 9.5) - 0.2 * (1 - ramp(t, 0.2, 0.9)) })
      swim(neck, a, 0.62); const peep = 0.35 * hold(t, 0.8, 1.3, 5.3, 5.8), up = Math.max(peep, hold(t, 5.9, 6.4, 8.7, 9.3)); neck.visible = up > 0.01; neck.position.y = -0.62 + 0.62 * up
      if (stop > 0) neck.rotation.y += 1.9 * stop
      head.rotation.set(0.25 * Math.sin(t * 5) * stop, 0, -0.35 * hold(t, 6.6, 6.9, 8.4, 8.7)); head.position.y = 0.5 + 0.03 * Math.sin(t * 6) * stop
      watcher.position.y = tower[1] + 0.74 + (t > 6.2 && t < 9.2 ? 0.1 * Math.abs(Math.sin(t * 9)) : 0)
    },
    idle: under,
    focus: 0.075, look: [0, 0.2, 0], photo: 6.9,
  })
}

/** Olav, who slept from Christmas Eve to Epiphany, and the bed he did it in. */
export function dreamer({ kit, root, sound, sparks, secret }: World3D, at: P3) {
  const yard = kit.live(root, ...at); yard.scale.setScalar(0.62)
  kit.box(yard, '#f3efe4', 0.75, 0.7, 1.15, -0.85, -0.1, -0.35); kit.cut(yard, '#f3efe4', [[-0.37, 0], [0.37, 0], [0, 0.52]], 1.15, -0.85, 0.6, -0.35); for (const s of [-1, 1]) { const r = kit.box(yard, '#7a4e3a', 0.72, 0.05, 1.3, -0.85 + s * 0.2, 0.84, -0.35); r.rotation.z = -s * 0.95 }
  kit.box(yard, '#e9e2d2', 0.36, 1.15, 0.36, -0.85, 0, -0.75); kit.cone(yard, '#7a4e3a', 0.34, 0.8, -0.85, 1.15, -0.75, 4).rotation.y = Math.PI / 4; kit.box(yard, '#5b3f2c', 0.22, 0.36, 0.03, -0.85, 0, 0.235); kit.ball(yard, '#e2b04a', 0.035, -0.85, 1.98, -0.75)
  for (const [x, z] of [[-0.2, -0.75], [0.1, -0.6], [-0.15, -0.35], [0.35, -0.8]]) kit.box(yard, '#a9a59b', 0.09, 0.2, 0.04, x, -0.03, z)
  const bed = kit.live(yard, 0.55, 0, 0.35), wood = '#a8683c'; kit.box(bed, wood, 0.98, 0.14, 0.5, 0, 0.12, 0); kit.box(bed, wood, 0.06, 0.55, 0.54, -0.48, 0, 0); kit.box(bed, wood, 0.06, 0.4, 0.54, 0.48, 0, 0); kit.ball(bed, '#d8372d', 0.07, -0.52, 0.42, 0, 0.07, 0.02); kit.box(bed, '#ffffff', 0.24, 0.1, 0.4, -0.32, 0.26, 0)
  const quilt = kit.live(bed, 0.1, 0.24, 0); kit.ball(quilt, '#3f6fa8', 0.4, 0, 0.02, 0, 0.13, 0.27); for (let i = 0; i < 6; i++) kit.ball(quilt, '#f0b13a', 0.05, -0.2 + (i % 3) * 0.2, 0.125 - 0.02 * Math.abs((i % 3) - 1), i < 3 ? 0.1 : -0.1, 0.02)
  const olav = kit.live(bed, -0.22, 0.32, 0); kit.ball(olav, '#f0c09a', 0.12, -0.06, 0.06, 0); kit.ball(olav, '#c98a4a', 0.085, 0.04, 0.02, 0, 0.07, 0.09); kit.cone(olav, '#c8372d', 0.12, 0.3, -0.12, 0.08, 0, 10).rotation.z = 1.1; kit.ball(olav, '#ffffff', 0.05, -0.37, 0.24, 0)
  const eyes = kit.live(olav); for (const s of [-1, 1]) kit.ball(eyes, '#241d2b', 0.02, -0.02, 0.15, s * 0.045)
  const nights = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - i / 12), g = kit.live(yard, 0.1 + Math.cos(a) * 1.55, 0.9 + Math.sin(a) * 1.25, -0.2); kit.ball(g, kit.lit('#ffe9a8'), 0.065); for (let j = 0; j < 4; j++) kit.box(g, kit.lit('#ffd05a'), 0.02, 0.24, 0.02, 0, -0.12, 0).rotation.z = 0; kit.box(g, kit.lit('#ffd05a'), 0.24, 0.02, 0.02, 0, -0.01, 0); return g })
  const arch = Array.from({ length: 11 }, (_, i) => { const k = i / 10, g = kit.live(yard, lerp(1.35, -0.75, k), 0.15 + 1.05 * Math.sin(k * Math.PI), 0.5); kit.box(g, kit.lit(i % 2 ? '#bfe3ff' : '#e6f3ff'), 0.25, 0.05, 0.4); g.rotation.z = -Math.atan2(1.05 * Math.PI * Math.cos(k * Math.PI), 2.1) * -1 * -1; return g })
  const flock = ['#8c3a34', '#2f4a6e', '#5b7a4a'].map((c, i) => doll(kit, yard, c, { skirt: i % 2 ? '#2f2c3e' : undefined, hat: i % 2 ? undefined : '#33302e' })), zed = kit.live(yard); kit.sign(zed, 'z', 0.2, 0, 0, 0, { bg: '#ffffff', ink: '#5b7fa8' })
  const rest = V(0.55, 0, 0.35), door = V(-0.35, 0, 0.8), notes = [57, 60, 62, 64, 65, 64, 62, 60, 62, 64, 65, 67, 69]
  secret('dream', yard, {
    seconds: 10.5,
    cues: [[0.2, () => sound.glide(120, 70, { dur: 0.9, type: 'triangle', vol: 0.1 })], ...notes.map((n, i): Cue => [0.9 + i * 0.34, () => sound.note(n, { voice: 'glass', dur: 0.9, vol: 0.08 })]), [5.7, () => { sound.tune('69:.5 69:.5 74:1.5', { bpm: 260, voice: 'brass', vol: 0.08 }) }], ...Array.from({ length: 8 }, (_, i): Cue => [6.2 + i * 0.22, () => sound.note(i % 2 ? 50 : 45, { voice: 'wood', dur: 0.08, vol: 0.15 })]), [8.1, () => { sound.note(67, { voice: 'bell', dur: 1.6, vol: 0.12 }); sparks.burst(yard.localToWorld(V(-0.6, 0.9, 0.7)), { n: 18, colors: ['#ffe9a8', '#ffffff'], up: 1.2 }) }]],
    play(t) {
      const out = 1 - ramp(t, 9.5, 10.1), wake = hold(t, 5.5, 5.8, 9.2, 9.8), fly = part(t, 1.4, 5.3)
      nights.forEach((g, i) => { show(g, pop(part(t, 0.9 + i * 0.34, 1.2 + i * 0.34)) * (1 - ramp(t, 5.4, 5.9))); g.rotation.z = 0.4 * Math.sin(t * 2 + i) })
      arch.forEach((g, i) => show(g, pop(part(t, 1 + i * 0.12, 1.4 + i * 0.12)) * (1 - ramp(t, 5.1 + i * 0.03, 5.5 + i * 0.03))))
      if (t < 5.4) { // over the bridge between here and there, and back again
        const k = 0.5 - 0.5 * Math.cos(fly * TAU), on = ramp(t, 1, 1.6) * (1 - ramp(t, 4.9, 5.3)), x = lerp(0.95, -0.55, k); bed.position.copy(rest).lerp(V(x, 0.24 + 1.05 * Math.sin(((1.35 - x) / 2.1) * Math.PI), 0.5), on); bed.rotation.set(0, 0, on * 0.12 * Math.sin(t * 3))
      } else { // the horse was asleep too
        const k = ramp(t, 6, 7.8) * out; bed.position.copy(rest).lerp(door, k); const trot = k > 0.01 && k < 0.99 ? 1 : 0; bed.position.y = trot * 0.2 * Math.abs(Math.sin(t * 7)); bed.rotation.set(0, 0, trot * 0.22 * Math.sin(t * 14))
      }
      olav.rotation.z = -1.25 * wake; olav.position.y = 0.32 + 0.1 * wake; eyes.visible = wake > 0.3; quilt.scale.y = 1 + (t < 5.5 ? 0.12 * Math.sin(t * 2.4) * part(t, 0, 0.5) : 0); zed.visible = t === 0 || (t < 5.3 && t % 1.2 < 0.8); zed.position.set(0.3, 0.75 + (t % 1.2) * 0.25, 0.4)
      flock.forEach((f, i) => { const k = ramp(t, 7.6 + i * 0.15, 8.3 + i * 0.15) * out; show(f, k, 0.95); f.position.set(-0.95 + i * 0.32, 0, lerp(0.3, 1.25 - 0.1 * i, k)); f.rotation.y = 1.4 - i * 0.5; f.position.y = t > 8.3 && t < 9.4 ? 0.05 * Math.abs(Math.sin(t * 7 + i)) : 0 })
    },
    idle(t) { quilt.scale.y = 1 + 0.12 * Math.sin(t * 1.7); const k = (t * 0.45) % 1; zed.visible = k < 0.8; zed.position.set(0.25 + 0.15 * k, 0.6 + 0.6 * k, 0.4); zed.scale.setScalar(0.6 + 0.5 * k) },
    focus: 0.08, look: [0.05, 0.75, 0.2], photo: 4.2,
  })
}

/** Eidsborg: the church with scales, and a Viking with an edge. */
export function whetstone({ kit, root, sound, sparks, secret }: World3D, at: P3) {
  const yard = kit.live(root, ...at), tar = '#8a5f3c', dark = '#5f4636'; yard.scale.setScalar(0.62)
  const kirk = kit.group(yard, -0.55, 0, -0.3); kit.box(kirk, '#8b8f9c', 0.95, 0.1, 0.8, 0, -0.06, 0); kit.box(kirk, tar, 0.82, 0.62, 0.66, 0, 0, 0); for (let r = 0; r < 4; r++) kit.box(kirk, dark, 0.84, 0.018, 0.68, 0, 0.13 + r * 0.14, 0)
  kit.cut(kirk, tar, [[-0.41, 0], [0.41, 0], [0, 0.66]], 0.62, 0, 0.62, 0); for (const s of [-1, 1]) { const r = kit.box(kirk, dark, 0.86, 0.05, 0.78, s * 0.225, 0.93, 0); r.rotation.z = -s * 1.02 } kit.box(kirk, tar, 0.2, 0.42, 0.2, 0, 1.12, 0); kit.cone(kirk, dark, 0.2, 0.42, 0, 1.52, 0, 4).rotation.y = Math.PI / 4; kit.box(kirk, '#33231a', 0.2, 0.38, 0.02, 0, 0, 0.345)
  for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) kit.box(kirk, tar, 0.18, 0.3, 0.05, s * 0.3, 0, z)
  // The quarry: slabs that split like the pages of a book.
  for (let i = 0; i < 9; i++) { const b = kit.box(yard, ['#8d97a3', '#79838f', '#a3adb7'][i % 3], 0.5 - 0.03 * i, 0.09, 0.4, 0.95 + 0.05 * dice(i), i * 0.075 - 0.05, -0.5 + 0.06 * dice(i, 2)); b.rotation.y = 0.3 * (dice(i, 5) - 0.5) } for (let i = 0; i < 7; i++) { const b = kit.box(yard, '#9aa5b0', 0.07, 0.06, 0.4, 0.55 + 0.1 * (i % 4), 0.06 * Math.floor(i / 4), 0.65); b.rotation.y = 0.2 }
  const viking = kit.live(yard, 0.2, 0, 0.5), body = doll(kit, viking, '#5b7a8a', { hair: '#d9873a', trousers: '#6b4a35' }); body.scale.setScalar(1.35); kit.ball(body, '#d9873a', 0.075, 0, 0.36, 0.06, 0.1, 0.05); kit.ball(body, '#9aa3ad', 0.1, 0, 0.485, -0.01, 0.07); const arms = [-1, 1].map((s) => limb(kit, body, '#5b7a8a', s))
  const axe = kit.live(viking), blade = kit.live(axe, 0, 0.42, 0); kit.rod(axe, '#a8743f', [0, -0.25, 0], [0, 0.5, 0], 0.025); kit.cut(blade, '#8f98a3', [[0, -0.05], [0.13, -0.13], [0.17, 0.02], [0.13, 0.14], [0, 0.05]], 0.03); const edge = kit.live(blade); kit.cut(edge, kit.lit('#ffffff'), [[0.12, -0.14], [0.18, 0.02], [0.12, 0.15], [0.15, 0.02]], 0.04)
  const block = kit.live(yard); kit.disk(block, '#8a5a36', 0.16, 0.26, 0.75, 0, 0.35, 0.16, 10); const top = kit.live(yard, 0.75, 0.26, 0.35), halves = [-1, 1].map((s) => { const h = kit.live(top); kit.box(h, '#a9713f', 0.09, 0.3, 0.18, s * 0.046, 0, 0); kit.box(h, '#efd6a8', 0.012, 0.28, 0.16, s * 0.006, 0.01, 0); return h })
  const feather = kit.live(yard), vanes = [-1, 1].map((s) => { const g = kit.live(feather); kit.ball(g, '#ffffff', 0.055, 0, 0, s * 0.03, 0.012, 0.03); kit.ball(g, '#dfe6ec', 0.05, -0.08, 0, s * 0.025, 0.01, 0.02); return g })
  secret('whetstone', yard, {
    seconds: 9.5,
    cues: [...Array.from({ length: 6 }, (_, i): Cue => [0.5 + i * 0.42, () => { sound.hiss({ from: 2600 + (i % 2) * 900, to: 3800, dur: 0.3, vol: 0.09 }); sparks.burst(viking.localToWorld(V(0.3, 0.5, 0.15)), { n: 9, colors: ['#ffe25a', '#ffffff', '#ffb347'], up: 0.9, speed: 0.9, size: 0.025 }) }]), [3.2, () => sound.note(96, { voice: 'glass', dur: 1.2, vol: 0.1 })], [5, () => sound.tune('88:.4 93:1', { bpm: 260, voice: 'glass', vol: 0.09 })], [6.75, () => { sound.note(40, { voice: 'wood', vol: 0.25 }); sparks.burst(top.getWorldPosition(V(0, 0, 0)), { n: 14, colors: ['#efd6a8', '#a9713f'], up: 1 }) }], [7.4, () => sound.tune('60 64 67:2', { bpm: 280, voice: 'brass', vol: 0.08 })]],
    play(t) {
      const grind = hold(t, 0.2, 0.5, 2.8, 3.1), up = hold(t, 3.1, 3.5, 5.7, 6), lift = hold(t, 6, 6.4, 6.6, 6.75), hit = hold(t, 6.65, 6.78, 7.1, 7.5), end = ramp(t, 8.6, 9.2), sharp = t > 2.9 && t < 9
      edge.visible = sharp; edge.scale.setScalar(1 + 0.12 * Math.sin(t * 9))
      viking.rotation.y = lerp(0.25, 1.15, hold(t, 5.6, 6.1, 7.4, 8)); axe.position.set(lerp(0.2, 0.05, lift) + 0.08 * grind * Math.sin(t * 15), 0.42 + 0.32 * up + 0.5 * lift - 0.05 * hit, 0.2 + 0.2 * hit); axe.rotation.set(1.5 * hit - 0.9 * lift, 0, lerp(-0.25, -0.9, grind))
      arms.forEach((a, i) => { a.rotation.x = -1.1 - 0.9 * up - 1.6 * lift + 0.25 * grind * Math.sin(t * 15 + i) })
      // A feather lands on the edge. That was the test.
      const f = part(t, 3.7, 5), cut = ramp(t, 5, 5.9); feather.visible = t > 3.6 && t < 6; feather.position.set(0.42 + 0.2 * Math.sin(f * 9) * (1 - f), lerp(1.9, 1.15, f) - 0.5 * cut, 0.72); feather.rotation.set(0, 0.5, 0.3 * Math.sin(f * 9) * (1 - f)); vanes.forEach((v, i) => (v.position.z = (i ? 1 : -1) * 0.22 * cut))
      const split = hold(t, 6.72, 7, 8.8, 9.2); halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.16 * split; h.rotation.z = (i ? -1 : 1) * 1.1 * split })
      viking.position.y = 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 7.4, 7.6, 8.4, 8.6) * (1 - end)
    },
    idle(t) { axe.position.x = 0.2 + 0.05 * Math.sin(t * 5); arms.forEach((a, i) => (a.rotation.x = -1.1 + 0.15 * Math.sin(t * 5 + i))) },
    focus: 0.07, look: [0.25, 0.6, 0.35], photo: 5.3,
  })
}

/** The miller's boy, his fiddle, and the one who is said to have taught him. */
export function fiddler({ kit, root, sound, sparks, secret }: World3D, at: P3) {
  const glen = kit.live(root, ...at); glen.scale.setScalar(0.68)
  for (const [x, z, r, h] of [[0.75, -0.55, 0.62, 1.15], [0.2, -0.75, 0.55, 0.85], [1.25, -0.35, 0.45, 0.75]]) { kit.ball(glen, '#838b86', r, x, 0, z, h, r * 0.8); kit.ball(glen, '#8f9a5a', r * 0.7, x, h * 0.62, z - 0.05, h * 0.42, r * 0.55) }
  const water = kit.water('#8fcde0', '#ffffff'); kit.box(glen, water, 0.3, 0.98, 0.07, 0.72, 0, 0.02); kit.box(glen, water, 0.3, 0.05, 0.4, 0.72, 0.95, -0.2); kit.disk(glen, kit.water('#3f8fae', '#bfe8f0'), 0.45, 0.04, 0.72, 0.01, 0.35, 0.45, 20)
  const mill = kit.group(glen, -0.35, 0, -0.25); kit.house(mill, '#7a5238', 0, 0, { w: 0.62, d: 0.7, h: 0.48, roof: '#8fae5a', trim: '#a8743f', chimney: false }); const wheel = kit.live(glen, 0.2, 0.34, 0.05); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.box(wheel, '#6b4a35', 0.11, 0.05, 0.14, Math.cos(a) * 0.28, Math.sin(a) * 0.28 - 0.025, 0).rotation.z = a; if (i < 4) kit.box(wheel, '#8a6244', 0.56, 0.03, 0.03, 0, -0.015, 0).rotation.z = a } kit.ring(wheel, '#6b4a35', 0.27, 0.022)
  const fiddle = (p: T.Object3D) => { const g = kit.live(p); kit.ball(g, '#a8572a', 0.075, 0, 0, 0, 0.03, 0.06); kit.ball(g, '#a8572a', 0.06, 0.09, 0, 0, 0.028, 0.05); kit.rod(g, '#2b2024', [0.1, 0.02, 0], [0.27, 0.03, 0], 0.013); kit.box(g, '#f4ead6', 0.2, 0.01, 0.012, 0.1, 0.03, 0); return g }
  const player = (p: T.Object3D, coat: string, hair: string, hat?: string) => { const g = kit.live(p), d = doll(kit, g, coat, { hair, hat, trousers: '#33302e' }), l = limb(kit, d, coat, 1), r = limb(kit, d, coat, -1), f = fiddle(d); f.position.set(0.05, 0.37, 0.1); f.rotation.y = -1.1; l.rotation.set(-1.7, 0, 0.5); const bow = kit.live(r, -0.02, -0.18, 0); kit.rod(bow, '#e6d3a4', [-0.16, 0, 0.02], [0.22, 0, 0.02], 0.009); r.rotation.x = -1.5; return { g, r, d } }
  const boy = player(glen, '#3f5f8a', '#6d4630', '#5b3a2a'); boy.g.position.set(0.02, 0, 0.62); boy.g.scale.setScalar(1.35); boy.g.rotation.y = 0.35
  const grim = player(glen, '#5f9a8a', '#3f6f5a'); grim.g.scale.setScalar(1.3); kit.ball(grim.d, '#7fae92', 0.085, 0, 0.33, 0.07, 0.13, 0.04)
  const drops = Array.from({ length: 9 }, (_, i) => { const g = kit.live(glen); kit.ball(g, '#ffffff', 0.045); return { g, x: 0.6 + 0.24 * dice(i, 3), at: i / 9 } })
  const sheep = [[-0.65, 0.65], [-0.3, 1], [0.55, 1.05]].map(([x, z], i) => { const g = kit.live(glen, x, 0, z); kit.ball(g, '#f4efe4', 0.16, 0, 0.2, 0, 0.13, 0.12); kit.ball(g, i === 1 ? '#4a4048' : '#d9cbb8', 0.065, 0.16, 0.26, 0, 0.06, 0.05); for (const u of [-0.07, 0.07]) for (const v of [-0.05, 0.05]) kit.box(g, '#4a4048', 0.03, 0.12, 0.03, u, 0, v); g.rotation.y = 0.6 + i * 0.7; return { g, x, z } })
  let flow = 0
  const pour = () => drops.forEach(({ g, x, at }) => { const k = (flow + at) % 1; g.position.set(x, 0.98 * (1 - k * k), 0.08 + 0.12 * k) })
  secret('miller', glen, {
    seconds: 10.5,
    // A tune in three-time, in the strange scale that the fiddles up here like.
    cues: [[0.2, () => sound.hiss({ from: 900, to: 700, dur: 1.4, vol: 0.08 })], ...['74:.67 76:.33 78:.5 80:.5 78:.67 76:.33', '78:.5 81:.5 80:.5 78:.5 76:1', '74:.67 76:.33 78:.5 80:.5 81:.67 83:.33', '85:.5 83:.5 80:.5 78:.5 81:1', '86:.67 85:.33 83:.5 80:.5 78:.67 76:.33', '78:.5 76:.5 74:2'].map((bar, i): Cue => [0.7 + i * 1.35, () => { sound.tune(bar, { bpm: 134, voice: 'brass', vol: 0.055 }); sound.note(50, { voice: 'organ', dur: 1.4, vol: 0.035 }); sound.note(57, { voice: 'organ', dur: 1.4, vol: 0.03 }); for (const b of [0, 0.45, 0.9]) sound.note(38, { voice: 'wood', dur: 0.08, vol: 0.12, delay: b }) }]), [4.5, () => sparks.burst(glen.localToWorld(V(0.72, 0.5, 0.3)), { n: 24, colors: ['#ffffff', '#a9ddec'], up: 1.2 })], [9.1, () => { sound.hiss({ from: 500, to: 1100, dur: 1.2, vol: 0.12 }) }]],
    play(t, dt) {
      if (t === 0) flow = 0
      const plays = hold(t, 0.5, 0.8, 8.9, 9.2), held = hold(t, 2, 3, 8.8, 9.3); flow += dt * 0.9 * (1 - held); pour(); drops.forEach(({ g }, i) => (g.position.y += held * 0.05 * Math.sin(t * 9 + i)))
      wheel.rotation.z -= dt * 2.4 * (1 - held); if (t === 0) wheel.rotation.z = 0
      boy.r.rotation.set(-1.5, 0, 0.45 * plays * Math.sin(t * 14)); boy.g.position.y = 0.04 * plays * Math.abs(Math.sin(t * 7)); boy.d.rotation.z = 0.1 * plays * Math.sin(t * 3.5)
      const out = hold(t, 4.3, 5, 8.8, 9.4); grim.g.visible = out > 0.01; grim.g.position.set(0.74, -0.62 + 0.66 * out, 0.33); grim.g.rotation.y = -0.5; grim.r.rotation.set(-1.5, 0, 0.45 * Math.sin(t * 14 + 1.5)); grim.d.rotation.z = -0.1 * Math.sin(t * 3.5)
      sheep.forEach(({ g, x, z }, i) => { const d = hold(t, 3 + i * 0.4, 3.4 + i * 0.4, 8.8, 9.2); g.position.set(x, 0.16 * d * Math.abs(Math.sin(t * 7 + i * 0.4)), z); g.rotation.y = 0.6 + i * 0.7 + d * Math.sin(t * 3.5) * 0.7 })
    },
    idle(t, dt) { flow += dt * 0.9; pour(); wheel.rotation.z -= dt * 2.4; boy.r.rotation.z = 0.12 * Math.sin(t * 2) },
    focus: 0.075, look: [0.25, 0.6, 0.3], photo: 6.4,
  })
}

/** Fen: the root of a volcano, and what is in it. */
export function volcano({ kit, root, sound, sparks, secret }: World3D, at: P3) {
  const field = kit.live(root, ...at), red = ['#a34a38', '#b85a42', '#8c3d33']; field.scale.setScalar(0.62)
  const hillock = kit.live(field); kit.lathe(hillock, red[0], [[0.85, -0.1], [0.62, 0.2], [0.36, 0.5], [0.2, 0.56], [0.12, 0.45], [0, 0.42]], 0, 0, 0, 11); for (let i = 0; i < 8; i++) { const a = i * 0.8 + 0.3, r = 0.6 + 0.2 * dice(i); kit.ball(hillock, red[i % 3], 0.13 + 0.06 * dice(i, 4), Math.cos(a) * r, 0.05, Math.sin(a) * r, 0.1) }
  const spruces: P2[] = [[-1, -0.4], [-0.8, -0.75], [0.95, -0.55]]; spruces.forEach(([x, z]) => kit.spruce(field, x, z, 0.8, -0.05))
  const geo = kit.live(field, 0.98, 0, 0.5), who = doll(kit, geo, '#ff9a3c', { hat: '#ffd24a', trousers: '#4a5a6a' }); who.scale.setScalar(1.2); const arm = limb(kit, who, '#ff9a3c', -1), other = limb(kit, who, '#ff9a3c', 1); kit.rod(arm, '#8a5a36', [-0.02, -0.18, 0], [-0.02, -0.18, 0.2], 0.014); kit.box(arm, '#5b6475', 0.035, 0.13, 0.05, -0.02, -0.24, 0.2); geo.rotation.y = -2.1
  const things = [0, 1, 2, 3, 4].map((i) => {
    const g = kit.live(field)
    if (i === 0 || i === 3) { kit.box(g, '#2b2f3c', 0.2, 0.36, 0.035, 0, -0.18, 0); kit.box(g, kit.lit('#8fd8ff'), 0.17, 0.3, 0.04, 0, -0.14, 0) }
    if (i === 1) { for (const s of [-1, 1]) { kit.box(g, '#d8372d', 0.08, 0.2, 0.09, s * 0.12, -0.12, 0); kit.box(g, '#e9edf2', 0.08, 0.08, 0.09, s * 0.12, -0.2, 0) } kit.box(g, '#d8372d', 0.32, 0.09, 0.09, 0, 0.06, 0) }
    if (i === 2) kit.car(g, '#3fa9e0', 0, -0.1, 0)
    if (i === 4) { kit.rod(g, '#f4f6f8', [0, -0.3, 0], [0, 0.1, 0], 0.025); for (let j = 0; j < 3; j++) { const a = (j / 3) * TAU + 0.5; kit.rod(g, '#f4f6f8', [0, 0.1, 0.04], [Math.cos(a) * 0.24, 0.1 + Math.sin(a) * 0.24, 0.04], 0.02) } }
    return g
  })
  const glow = kit.halo(field, '#ff8a3c', 1.8, 0, 0.6, 0, { always: true, strength: 0.7 })
  secret('volcano', field, {
    seconds: 9.5,
    cues: [...[0.5, 0.9, 1.3].map((s): Cue => [s, () => { sound.note(84, { voice: 'wood', dur: 0.08, vol: 0.16 }) }]), [1.8, () => { sound.glide(42, 70, { dur: 1.3, type: 'sawtooth', vol: 0.12 }) }], [3.1, () => { sound.hiss({ from: 400, to: 1400, dur: 0.7, vol: 0.2 }); sparks.burst(field.localToWorld(V(0, 0.7, 0)), { n: 40, colors: ['#ff8a3c', '#ffd24a', '#a34a38'], up: 2.6, speed: 1 }) }], ...things.map((_, i): Cue => [3.2 + i * 0.35, () => sound.glide(300 + i * 80, 900 + i * 90, { dur: 0.3, vol: 0.08 })]), ...[6.4, 6.6, 6.8, 7.2, 7.4, 7.6].map((s, i): Cue => [s, () => sound.note(i % 2 ? 88 : 91, { voice: 'glass', dur: 0.09, vol: 0.09 })])],
    play(t) {
      // Three polite knocks. Somebody is at home after all.
      const rumble = hold(t, 1.7, 2.6, 3, 3.3); hillock.position.set(0.02 * rumble * Math.sin(t * 60), 0, 0.02 * rumble * Math.cos(t * 53)); hillock.scale.y = 1 + 0.12 * rumble + 0.14 * boing(t, 3.1, 18, 4)
      glow.material.opacity = 0.7 * hold(t, 2, 3, 4.6, 6); arm.rotation.x = -1.3 - 0.7 * (t > 0.2 && t < 1.5 ? Math.abs(Math.sin((t - 0.1) * 7.85)) : 0); geo.position.set(0.98 + 0.25 * hold(t, 2, 2.6, 8.6, 9.2), 0.25 * hop(t, 3.05, 3.5), 0.5)
      things.forEach((g, i) => { const s = 3.1 + i * 0.35, k = part(t, s, s + 1.1), a = -0.5 + i * 0.62; show(g, t > s ? 1.15 * (1 - ramp(t, 8.6, 9.1)) : 0); g.position.set(Math.cos(a) * 0.98 * k, lerp(0.5, 0.33, k) + 1.4 * hop(k, 0, 1), 0.05 + Math.sin(a) * 0.9 * k); g.rotation.set(0, i === 2 ? 0.4 : 0.15, (1 - k) * 7) })
      // It is for you.
      const ring = t > 6.3 && t < 7.7 ? Math.sin(t * 50) * 0.12 : 0; things[0].rotation.z += ring; other.rotation.x = -2.6 * hold(t, 7.2, 7.5, 8.6, 9)
    },
    idle(t) { arm.rotation.x = -1.3 - 0.35 * Math.max(0, Math.sin(t * 2.6)) },
    focus: 0.075, look: [0.15, 0.65, 0.2], photo: 4.6,
  })
}
