// The outer end: a windy lighthouse, a surf beach, a bridge with perfect pitch, a stone mushroom and a holy island.
import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2, P3 } from '@/engine/kit'
import { HODD, KRAAK, MALOY, SELJA, at, height } from './land'
import { kraakenes } from './models'
import { doll, limb, loft, rowboat, show } from './parts'
import { FRONT, type Nordfjord } from './scene'

type Cue = [number, () => void]

export function coast({ kit, root, sound, sparks, secret, act, every }: Nordfjord) {
  const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
  const W = (o: T.Object3D, x = 0, y = 0, z = 0) => o.localToWorld(V(x, y, z))
  const splash = (p: T.Vector3 | P3, n = 20, up = 1.7) => { sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.13 }); sparks.burst(p, { n, colors: ['#ffffff', '#cfeaf4'], up, speed: 0.9, size: 0.045 }) }

  // ---------- Kråkenes ----------
  const rock = kit.live(root, KRAAK[0], height(...KRAAK), KRAAK[1]); rock.rotation.y = FRONT
  const light = kraakenes(kit, rock), beam = kit.live(rock, 0.28, 0.91, 0)
  for (const s of [-1, 1]) { const c = kit.mesh(beam, new T.ConeGeometry(0.22, 1.7, 12, 1, true).rotateZ(s * Math.PI / 2).translate(s * 0.85, 0, 0), new T.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })); c.userData.live = true }
  const mast = kit.live(rock, -0.6, 0, 0.33); kit.rod(mast, '#dfe5e8', [0, 0, 0], [0, 0.72, 0], 0.012)
  const cups = kit.live(mast, 0, 0.74, 0); for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3; kit.rod(cups, '#33394a', [0, 0, 0], [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], 0.008); kit.ball(cups, '#33394a', 0.032, Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12) }
  const guest = doll(kit, rock, '#8fb7d6', { trousers: '#8fb7d6', hat: '#f4efe2' }), arm = limb(kit, guest, '#8fb7d6', 1), mug = kit.live(arm, 0.02, -0.2, 0); kit.disk(mug, '#d8433a', 0.035, 0.07); guest.position.set(0.02, 0.03, 0.42); guest.scale.setScalar(0.55)
  const dark = [[-0.75, 1.62, -0.45, 0.9], [0.3, 1.78, -0.3, 1.1], [1.25, 1.6, -0.6, 0.85]].map(([x, y, z, s]) => ({ g: kit.cloud(rock, x, y, z, s, '#6d7a88'), x, s }))
  const flying = ['#d8433a', '#ffffff', '#e8b23a', '#3f7fb5'].map((c, i) => { const g = kit.live(rock); if (i % 2) { kit.box(g, c, 0.2, 0.02, 0.14); kit.box(g, c, 0.05, 0.02, 0.24, 0.1, 0, 0) } else { kit.cone(g, c, 0.17, 0.1, 0, 0, 0, 8); kit.rod(g, '#5b463a', [0, 0.05, 0], [0, -0.17, 0], 0.01) } return g })
  const sea = [0, 1, 2].map((i) => { const g = kit.live(rock); for (let k = 0; k < 13; k++) { const a = (k / 13) * TAU * 3 + i, lean = 0.05 + 0.02 * k, c = kit.group(g); c.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean); const h = (1.25 - 0.05 * k) * (0.8 + 0.4 * dice(k, i + 4)); kit.cone(c, k % 3 ? '#f4fafc' : '#cfe9f3', 0.17, h, 0, 0, 0, 7); kit.ball(c, '#ffffff', 0.022, 0.03, h * 1.04, 0); kit.ball(c, '#ffffff', 0.014, -0.03, h * 1.12, 0.02) } return { g, x: -0.98 + i * 0.1, z: -0.4 + i * 0.6 } })
  const gale = [0, 1, 2, 3, 4].map(() => { const g = kit.live(rock); kit.tube(g, kit.lit('#eef8fc'), [[-0.5, 0, 0], [-0.2, 0.04, 0.03], [0.1, -0.02, 0], [0.4, 0.03, 0.02]], 0.01); return g })
  act('krakenes', rock, {
    seconds: 10,
    cues: [[0.2, () => sound.hiss({ from: 300, to: 900, dur: 4, vol: 0.2 })], [3.5, () => sound.hiss({ from: 900, to: 1400, dur: 3.5, vol: 0.26 })], ...[1.8, 3.4, 5, 6.4].map((s, i): Cue => [s, () => { const w = sea[i % 3]; splash(W(rock, w.x + 0.1, 0, w.z), 30, 2.6) }]), ...[3, 4.1, 5.2, 6.1].map((s): Cue => [s, () => sound.glide(300, 900, { dur: 0.5, vol: 0.05 })]), [8.6, () => sound.tune('72:.5 76:.5 79:1', { bpm: 170, voice: 'glass' })]],
    play(t) {
      const storm = hold(t, 0.2, 2.2, 7.2, 8.6), blow = storm * storm
      dark.forEach(({ g, x, s }, i) => { show(g, hold(t, 0.1 + i * 0.2, 1 + i * 0.2, 7.4, 8.6), s); g.position.x = x - 1.5 * (1 - ramp(t, 0, 2)) + 1.4 * ramp(t, 7.2, 9) })
      cups.rotation.y = t * 1.5 + 11 * ramp(t, 1, 7) * t
      mast.rotation.z = -0.3 * blow + 0.04 * blow * Math.sin(t * 40)
      beam.visible = t > 0; beam.rotation.y = t * 1.4; beam.scale.setScalar(Math.max(0.01, hold(t, 0.5, 1.2, 9, 9.8)))
      guest.rotation.set(0, 0.2, -0.75 * blow + 0.05 * blow * Math.sin(t * 21)); arm.rotation.x = -1.3 * hold(t, 7.9, 8.3, 9.3, 9.8) - 0.5 * storm
      flying.forEach((g, i) => { const k = part(t, 2.8 + i * 1, 4.1 + i * 1); g.visible = k > 0 && k < 1; g.position.set(lerp(-1.8, 2.8, k), 0.5 + 0.35 * i % 0.8 + 0.6 * hop(k, 0, 1), 0.5 - 0.12 * i); g.rotation.set(t * 6 + i, t * 4, t * 9) })
      sea.forEach(({ g, x, z }, i) => { const u = (t - 1.2 + i * 0.5) % 1.6, up = storm * Math.max(0, Math.sin((u / 1.6) * Math.PI)); g.visible = up > 0.02; g.position.set(x, -1.35, z); g.scale.set(0.6 + 0.6 * up, Math.max(0.01, 1.55 * up), 0.6 + 0.6 * up) }) // up from the foot of the cliff and over the edge
      gale.forEach((g, i) => { const k = (t * 0.9 + i * 0.23) % 1; g.visible = storm > 0.05; g.position.set(lerp(-1.7, 1.9, k), 0.42 + 0.21 * i, 0.55 - 0.05 * i); g.scale.setScalar(Math.max(0.01, storm * hop(k, 0, 1))) })
    },
    focus: 0.1, look: [0, 0.86, 0], photo: 5.3, walk: [[0, -12, 16], [10, 14, 20]],
  })
  void light

  // ---------- Hoddevik ----------
  // u runs along the beach, out is towards the open sea in the west.
  const bay = kit.live(root, HODD[0], 0, HODD[1])
  let shore = 0; while (shore < 3 && height(HODD[0] - shore, HODD[1]) > 0.01) shore += 0.03
  for (const [d, h, c] of [[0.34, 0.02, '#dccba0'], [0.2, 0.05, '#eadcb4'], [0.06, 0.085, '#f5ead0'], [-0.06, 0.138, '#fbf3df']] as [number, number, string][]) kit.area(bay, c, [[-shore - d - 0.14, -0.7], [-shore - d + 0.03, 0], [-shore - d - 0.1, 0.7], [-shore + 0.3, 0.66], [-shore + 0.44, 0], [-shore + 0.3, -0.66]], { y: 0, h })
  for (const [x, z, c] of [[-0.45, -0.42, '#fbf7ec'], [0.12, -0.36, '#c8553d'], [-0.2, 0.19, '#fbf7ec'], [0.46, 0.16, '#e8c56a']] as [number, number, string][]) kit.house(bay, c, x, z, { w: 0.23, d: 0.3, h: 0.2, y: height(HODD[0] + x, HODD[1] + z) - 0.03, roof: ['#75808a', '#9a5f4c', '#5a6068'][Math.floor(dice(x, z) * 3)], turn: -Math.PI / 2 + 0.3, chimney: false })
  const van = kit.car(bay, '#3f9bb5', -shore + 0.55, 0.13, 0.36, 'plain'); van.scale.setScalar(0.62); van.rotation.y = 1.2; kit.box(van, '#f6f2e6', 0.42, 0.1, 0.2, -0.02, 0.2, 0); kit.box(van, '#ff9a5c', 0.5, 0.025, 0.1, 0, 0.32, 0)
  for (const [z, c] of [[-0.3, '#ffd24a'], [-0.22, '#e4553d']] as [number, string][]) { const b = kit.ball(bay, c, 0.05, -shore + 0.3, 0.3, z, 0.2, 0.015); b.rotation.y = 0.4 }
  /** A wave: a steep glassy face, a long back and a white lip that curls over. It lies along z and moves towards +x. */
  const waves = [0, 1, 2].map(() => { const g = kit.live(bay), c = kit.group(g); const along = Array.from({ length: 13 }, (_, j): [number, number, number] => { const u = j / 6 - 1; return [u * 0.85, Math.max(0.03, (1 - u * u) ** 0.6), -0.16 * u * u] })
    loft(kit, c, '#3f9bb0', [[-0.5, -0.05], [0.42, -0.05], [0.24, 0.03], [0.13, 0.11], [0.09, 0.2], [0.12, 0.25], [0.02, 0.3], [-0.14, 0.22], [-0.32, 0.08]], along); const foam = kit.live(c); loft(kit, foam, '#f4fbfd', [[0.1, 0.24], [0.17, 0.19], [0.215, 0.22], [0.17, 0.29], [0.07, 0.325], [0.0, 0.31], [0.06, 0.27]], along.slice(2, -2)); return Object.assign(g, { foam }) })
  const swell = (t: number) => waves.forEach((g, i) => { const k = (t / 4.2 + i / 3) % 1; const e = hop(k, 0, 1); g.visible = e > 0.02; g.position.set(-shore - 1.95 + 1.6 * k, -0.02, 0); g.scale.set(0.5 + 0.35 * e, 0.05 + 0.55 * e, 1); g.foam.visible = e > 0.8 })
  let riding = false
  const crew = [['#22262e', '#ffd24a', -0.42], ['#2b4a6f', '#e4553d', 0], ['#22262e', '#7fd6c2', 0.42]].map(([suit, board, z], i) => { const g = kit.live(bay), b = kit.live(g), lie = kit.live(b), d = doll(kit, lie, suit as string, { trousers: suit as string, hair: suit as string }), arms = [-1, 1].map((s) => { const a = limb(kit, d, suit as string, s); a.rotation.z = s * 1.2; return a }); const s = kit.ball(b, board as string, 0.3, 0, 0, 0, 0.022, 0.075); s.rotation.y = 0; d.position.y = 0.02; d.rotation.y = Math.PI / 2; g.scale.setScalar(0.62); return { g, b, lie, d, arms, z: z as number, i } })
  /** Flat on the board, paddling (0), or on their feet (1). */
  const stance = ({ lie, d, arms, i }: (typeof crew)[number], t: number, up: number) => {
    lie.rotation.z = -1.42 * (1 - up); lie.position.set(-0.24 * (1 - up), 0.1 * (1 - up), 0); d.scale.y = 1 - 0.28 * up; d.rotation.y = Math.PI / 2 - 0.9 * up
    arms.forEach((a, j) => { a.rotation.x = -1.6 * (1 - up) + 0.9 * (1 - up) * Math.sin(t * 5 + i + j * Math.PI); a.rotation.z = (j ? 1 : -1) * lerp(0.25, 1.2 + 0.5 * Math.sin(t * 7 + i), up) })
  }
  // Waiting out there, they rise and sink with the swell that goes under them.
  const rest = -shore - 0.8, lift = (x: number) => Math.max(0, ...waves.map((g) => g.visible ? 0.27 * g.scale.y * Math.max(0, 1 - Math.abs(x - g.position.x + 0.05) / 0.4) : 0))
  every((t) => { if (riding) return; swell(t); crew.forEach((c) => { c.g.position.set(rest, 0.03 + lift(rest), c.z); stance(c, t, 0) }) })
  act('hoddevik', bay, {
    seconds: 10.4,
    cues: [[0.2, () => sound.hiss({ from: 400, to: 900, dur: 2, vol: 0.13 })], [2.2, () => sound.hiss({ from: 600, to: 1500, dur: 2.6, vol: 0.17 })], [2.4, () => sound.tune('64:.5 64:.25 67:.25 69:.5 67:.5 64:.5 62:.5 64:1 r:.5 64:.5 67:.5 69:.5 71:.5 69:.5 67:1', { bpm: 200, voice: 'wood', vol: 0.11 })], [6.1, () => { const c = crew[1]; splash(W(c.g, 0, 0.1, 0), 34, 2.2); sound.glide(700, 180, { dur: 0.5, vol: 0.08 }) }], [8.4, () => sound.tune('72:.5 76:.5 79:1', { bpm: 240, voice: 'glass' })]],
    play(t) {
      riding = t > 0
      const roll = part(t, 1.2, 7.4), far = -shore - 2, x = lerp(far, -shore - 0.45, roll), big = hold(t, 1.4, 2.6, 6.9, 7.7)
      if (t > 0) { waves[0].visible = big > 0.01; waves[0].foam.visible = big > 0.5; waves[0].position.set(x, -0.02, 0); waves[0].scale.set(0.7 + 0.6 * big, 0.05 + 1.35 * big, 1.05); waves.slice(1).forEach((w, i) => { const k = (t / 3.4 + i / 2) % 1, e = hop(k, 0, 1) * (1 - ramp(t, 8.6, 9.6)); w.visible = e > 0.02 && lerp(far - 0.7, far + 0.1, k) < x - 0.5; w.position.set(lerp(far - 0.7, far + 0.1, k), -0.02, 0); w.scale.set(0.7, 0.05 + 0.4 * e, 1); w.foam.visible = false }) } else swell(0)
      crew.forEach((c) => {
        const { g, b, z, i } = c
        const up = ramp(t, 2 + i * 0.25, 2.5 + i * 0.25) * (1 - ramp(t, 7.4, 8)), fall = i === 1 ? hold(t, 5.6, 6.1, 7.6, 8.2) : 0, home = ramp(t, 8.5, 10.1), turn = ramp(t, 8.1, 8.6) + ramp(t, 9.9, 10.35)
        g.position.set(lerp(lerp(rest, x + 0.31, ramp(t, 1.6, 2.6)), rest, home), 0.03 + 0.07 * big * (1 - fall) - 0.1 * fall, z + 0.12 * Math.sin(t * 1.3 + i) * up * (1 - fall))
        stance(c, t, up)
        b.rotation.set(0.25 * up * Math.sin(t * 2.2 + i), 0.35 * up * Math.sin(t * 1.3 + i) + Math.PI * turn, -0.12 * up - fall * 5.4 * (t < 7 ? ramp(t, 5.6, 6.3) : 1) * (t < 7.4 ? 1 : 1 - ramp(t, 7.4, 8.2)))
      })
    },
    focus: 0.072, look: [-shore - 0.75, 0.2, 0], photo: 4.6, walk: [[0, 40, 28], [10, 58, 30]],
  })

  // ---------- Måløy and its bridge ----------
  const [mx, mz] = MALOY
  // Quayside: warehouses with their feet in the water, and the houses climbing behind.
  for (const [x, z, c, w] of [[0.44, -0.9, '#c8553d', 0.18], [0.44, -0.46, '#fbf7ec', 0.18], [0.42, -0.02, '#e8b23a', 0.18]] as [number, number, string, number][]) { kit.house(root, c, mx + x - 0.03, mz + z, { w, d: 0.32, h: 0.26, y: Math.max(0.1, height(mx + x - 0.03, mz + z) - 0.05), roof: '#5a6068', turn: Math.PI / 2, chimney: false, door: false }); for (const s of [-0.1, 0.1]) kit.rod(root, '#5b463a', [mx + x + 0.14, -0.05, mz + z + s], [mx + x + 0.14, 0.14, mz + z + s], 0.015) }
  for (let i = 0; i < 9; i++) { const x = mx - 0.08 - Math.floor(i / 3) * 0.44, z = mz - 0.94 + (i % 3) * 0.42 + 0.03 * dice(i, 41); if (height(x - 0.16, z) > 0.1 && height(x, z + 0.14) > 0.1 && height(x, z) < 0.24) kit.house(root, ['#fbf7ec', '#c8553d', '#e8c56a', '#f4efe2', '#dfe5e2'][i % 5], x, z, { w: 0.15, d: 0.23, h: 0.19, roof: ['#75808a', '#9a5f4c', '#5a6068'][i % 3], y: height(x, z) - 0.03, turn: Math.PI / 2, chimney: false }) }
  // From the south end of the town to the mainland, where the road takes over.
  const S = (k: number, y: number, side = 0) => V(lerp(mx + 0.22, -15.62, k), y, lerp(mz + 0.32, -0.6, k) + side), span = new T.CatmullRomCurve3([S(0, 0.17), S(0.2, 0.36, 0.09), S(0.5, 0.46, 0.03), S(0.8, 0.38, -0.06), S(1, 0.23)]), mid = S(0.5, 0)
  const bridge = kit.live(root), parts = Array.from({ length: 18 }, (_, i) => {
    const a = span.getPointAt(i / 18), b = span.getPointAt((i + 1) / 18), g = kit.live(bridge, a.x, a.y, a.z), d = b.sub(a), m = kit.group(g); m.rotation.y = Math.atan2(-d.z, d.x); const tilt = kit.group(m); tilt.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z))
    kit.box(tilt, '#e6e4dc', d.length() + 0.015, 0.035, 0.13, d.length() / 2, 0, 0); kit.box(tilt, '#5e6066', d.length() + 0.015, 0.006, 0.095, d.length() / 2, 0.034, 0)
    if (i % 2 && i < 17) { for (const s of [-1, 1]) kit.rod(m, '#d9d6cc', [0, 0.01, s * 0.035], [0, -a.y - 0.15, s * 0.035], 0.012) }
    return { g, y: a.y }
  })
  const singer = doll(kit, bridge, '#2f3d5c', { hat: '#1b1a22' }), wing = [-1, 1].map((s) => limb(kit, singer, '#2f3d5c', s)); singer.position.set(mx, 0.2, mz + 0.84); singer.position.y = 0.16; singer.scale.setScalar(0.6); singer.rotation.y = FRONT
  // A small quay for him, from the shore and out.
  kit.box(root, '#9a7b57', 0.28, 0.035, 0.7, singer.position.x, singer.position.y - 0.035, singer.position.z - 0.2); for (const [a, b] of [[-0.12, 0.1], [0.12, 0.1], [-0.12, -0.16], [0.12, -0.16]]) kit.rod(root, '#5b463a', [singer.position.x + a, -0.08, singer.position.z + b], [singer.position.x + a, singer.position.y + 0.05, singer.position.z + b], 0.02)
  const seals = [0, 1, 2].map((i) => { const g = kit.live(bridge, mid.x - 0.25 + i * 0.22, -0.3, mid.z + 0.3 + i * 0.08); g.scale.setScalar(0.6); kit.ball(g, '#6d7885', 0.075, 0, 0.08, 0, 0.12, 0.07); kit.ball(g, '#6d7885', 0.06, 0.02, 0.2, 0.02); for (const s of [-1, 1]) kit.ball(g, '#1b1a22', 0.012, 0.02 + s * 0.025, 0.22, 0.07); kit.ball(g, '#1b1a22', 0.014, 0.02, 0.19, 0.08); g.rotation.y = FRONT; return g })
  const notes = Array.from({ length: 7 }, (_, i) => { const g = kit.live(bridge); kit.ball(g, ['#ffd24a', '#ff8f6b', '#7fd6c2'][i % 3], 0.06, 0, 0, 0, 0.045, 0.045); kit.rod(g, '#33394a', [0.05, 0, 0], [0.05, 0.22, 0], 0.012); kit.box(g, '#33394a', 0.09, 0.03, 0.012, 0.09, 0.19, 0); g.rotation.y = FRONT; return g })
  const gusts = [0, 1, 2, 3, 4].map(() => { const g = kit.live(bridge); kit.tube(g, kit.lit('#eef8fc'), [[-0.5, 0, 0], [-0.2, 0.04, 0.03], [0.1, -0.02, 0], [0.4, 0.03, 0.02]], 0.012); return g })
  secret('bridge', bridge, {
    seconds: 9,
    cues: [[0.2, () => sound.hiss({ from: 350, to: 800, dur: 3, vol: 0.16 })], [1.6, () => sound.note(60, { voice: 'organ', dur: 6, vol: 0.13 })], [3.2, () => sound.note(60, { voice: 'brass', dur: 1.4, vol: 0.05 })], [4.6, () => sound.note(64, { voice: 'organ', dur: 3.2, vol: 0.09 })], [5.2, () => sound.note(67, { voice: 'organ', dur: 2.6, vol: 0.09 })], [5.8, () => sound.note(72, { voice: 'organ', dur: 2, vol: 0.09 })]],
    play(t) {
      const hum = hold(t, 1.3, 2, 7.2, 7.9)
      parts.forEach(({ g, y }, i) => { g.position.y = y + hum * 0.035 * Math.sin(i * 0.9) * Math.sin(t * 24) * Math.sin((i / 17) * Math.PI) })
      gusts.forEach((g, i) => { const k = ((t * 0.55 + i * 0.21) % 1); g.visible = t > 0.1 && t < 7.8; g.position.set(mid.x + lerp(-1.3, 1.3, k), 0.45 + 0.13 * i, mid.z + lerp(0.9, -0.9, k) - 0.1 * i); g.rotation.y = 0.55; g.scale.setScalar(Math.max(0.01, hop(k, 0, 1))) })
      wing.forEach((a, i) => { a.rotation.x = -hold(t, 2.6, 3, 7.4, 8) * (1.9 + 0.5 * Math.sin(t * 5 + i * 0.4)) }); singer.rotation.x = -0.18 * hold(t, 3, 3.3, 7.4, 8)
      seals.forEach((g, i) => { const k = hold(t, 4.4 + i * 0.6, 4.8 + i * 0.6, 7.6, 8.2); g.position.y = lerp(-0.42, -0.02, k) + 0.015 * k * Math.sin(t * 6 + i); g.visible = k > 0 })
      notes.forEach((g, i) => { const k = part(t, 1.9 + i * 0.7, 4 + i * 0.7), p = span.getPointAt(0.12 + 0.12 * i); g.visible = k > 0 && k < 1; g.position.set(p.x + 0.12 * Math.sin(k * 9 + i), p.y + 0.15 + 1.1 * k, p.z); g.scale.setScalar(Math.max(0.01, 0.9 * Math.min(1, k * 5) * (1 - ramp(k, 0.75, 1)))) })
    },
    focus: 0.088, look: [mid.x - 0.25, 0.62, mid.z], photo: 5.8, walk: [[0, 4, 30]],
  })

  // ---------- Kannesteinen ----------
  const [kx, kz] = at(61.9702, 5.0679); let e = 0; while (e < 2 && height(kx - e, kz) > 0.02) e += 0.03
  const foot = kit.live(root, kx - e - 0.02, 0, kz); foot.scale.setScalar(0.82); kit.ball(foot, '#6f757a', 0.55, 0.12, -0.02, 0, 0.1, 0.45); kit.ball(foot, '#7b828a', 0.3, 0.45, 0, 0.3, 0.12, 0.25)
  /** The same stone at four ages: a lump, a barrel, an apple core, a mushroom. */
  const ages: [number, number][][] = [[[0, 0], [0.4, 0], [0.42, 0.3], [0.4, 0.55], [0.25, 0.7], [0, 0.72]], [[0, 0], [0.32, 0], [0.3, 0.2], [0.38, 0.45], [0.36, 0.6], [0.22, 0.69], [0, 0.71]], [[0, 0], [0.26, 0], [0.19, 0.16], [0.26, 0.34], [0.37, 0.5], [0.34, 0.62], [0.2, 0.69], [0, 0.7]], [[0, 0], [0.2, 0], [0.1, 0.12], [0.12, 0.24], [0.3, 0.4], [0.38, 0.52], [0.33, 0.62], [0.18, 0.68], [0, 0.69]]]
  const stones = ages.map((o, i) => { const g = kit.live(foot, 0, 0.05, 0), m = kit.lathe(g, '#858c92', o, 0, 0, 0, 11); m.scale.z = 0.82; m.rotation.y = i * 0.4; kit.lathe(g, '#9aa0a2', o.slice(-3).map(([r, y]) => [r * 0.96, y + 0.012]), 0, 0, 0, 11).scale.z = 0.82; return g })
  const surf = [-1, 1].map((s) => { const g = kit.live(foot, 0, 0, 0); kit.ball(g, '#e9f6fb', 0.2, 0, 0.03, 0, 0.09, 0.3); kit.ball(g, '#8fcbdc', 0.24, s * 0.1, 0, 0, 0.08, 0.34); return { g, s } })
  const bird = kit.gull(foot, 0, 0.79, 0, 0.75), sculptor = doll(kit, foot, '#7a5aa6', { hat: '#33394a', trousers: '#5a463a' }), nod = limb(kit, sculptor, '#7a5aa6', 1); sculptor.position.set(-0.42, 0.08, -0.42); sculptor.rotation.y = -1.1; kit.ball(foot, '#6f757a', 0.24, -0.42, 0, -0.42, 0.09, 0.2); sculptor.scale.setScalar(0.62)
  const tide = [1.4, 2.2, 3, 3.7, 4.4, 5.1]
  secret('mushroom', foot, {
    seconds: 8.6,
    cues: [[0.3, () => sound.glide(500, 120, { dur: 0.6, vol: 0.07 })], ...tide.map((s, i): Cue => [s, () => splash(W(foot, i % 2 ? 0.3 : -0.3, 0.12, 0.1), 16, 1.5)]), ...[2.4, 3.8, 5.2].map((s, i): Cue => [s, () => sound.note(55 + i * 5, { voice: 'wood', vol: 0.16 })]), [6, () => sound.tune('72:.5 76:.5 79:.5 84:1', { bpm: 230, voice: 'glass' })], [6.8, () => sound.tune('90:.25 86:.25 90:.5', { bpm: 200, voice: 'wood', vol: 0.05 })]],
    play(t) {
      const now = t <= 0.3 || t >= 5.2 ? 3 : t < 2.4 ? 0 : t < 3.8 ? 1 : 2
      stones.forEach((g, i) => { g.visible = i === now; const since = [0.3, 2.4, 3.8, 5.2][i], k = t > 0.3 ? 0.9 + 0.1 * pop(part(t, since, since + 0.35)) : 1; g.scale.set(k, k, k) })
      surf.forEach(({ g, s }) => { const w = hold(t, 0.9, 1.3, 5.2, 5.8), k = 0.5 + 0.5 * Math.sin(t * 4.2 + (s > 0 ? 0 : Math.PI)); g.visible = w > 0.01; g.position.set(s * lerp(0.75, 0.3, k), -0.06 + 0.08 * k, 0.05); g.scale.setScalar(Math.max(0.01, w * (0.6 + 0.7 * k))) })
      const off = ramp(t, 0.2, 0.8) * (1 - ramp(t, 5.9, 6.7)); bird.position.set(-0.9 * off, 0.79 + (t < 1 || t > 5.8 ? 0.7 : 0.7) * off, -0.5 * off); bird.flap(off > 0.01 ? t * 16 : 0)
      show(sculptor, hold(t, 5.8, 6.2, 8, 8.4), 0.62); nod.rotation.z = 1.75 * hold(t, 6.4, 6.8, 7.6, 8)
    },
    focus: 0.066, look: [0.05, 0.42, 0.1], photo: 7, walk: [[0, -48, 16]],
  })

  // ---------- Selja ----------
  const [sx, sz] = SELJA, isle = kit.live(root, sx, height(sx, sz), sz), stone = '#9a978c'
  isle.rotation.y = FRONT
  kit.box(isle, stone, 0.2, 0.62, 0.2, 0.2, -0.05, 0); kit.box(isle, '#7f7c72', 0.21, 0.03, 0.21, 0.2, 0.55, 0); kit.box(isle, '#3f3d3a', 0.05, 0.1, 0.21, 0.2, 0.33, 0); for (const [x, z, w, d, h] of [[-0.1, -0.12, 0.42, 0.05, 0.16], [-0.1, 0.12, 0.42, 0.05, 0.1], [-0.3, 0, 0.05, 0.28, 0.2]]) kit.box(isle, stone, w, h + 0.05, d, x, -0.05, z)
  const glow = kit.live(isle, -0.1, 0.35, -0.3), ray = kit.mesh(glow, new T.CylinderGeometry(0.32, 0.12, 2.4, 20, 1, true).translate(0, 1.2, 0), new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); ray.userData.live = true
  kit.halo(glow, '#ffe9a0', 1.3, 0, 0.25, 0, { always: true, strength: 0.6 })
  // The way they row: from the south, where the water is.
  let gap = 0; const dir: P2 = [-0.83, 0.56]; while (gap < 3 && height(sx + dir[0] * gap, sz + dir[1] * gap) > 0) gap += 0.03
  const boat = rowboat(kit, isle, '#8c5a34', 0.62), men = ['#7a4a35', '#4f6b52'].map((c, i) => { const d = doll(kit, boat, c, { hat: i ? '#3a2f2a' : undefined, trousers: '#4a3f38' }); d.scale.setScalar(0.6); d.position.set(-0.12 + i * 0.24, 0.06, 0); d.rotation.y = Math.PI / 2; const a = limb(kit, d, c, 1); return { d, a } })
  const oars = [-1, 1].map((s) => { const o = kit.live(boat, 0.04, 0.12, s * 0.1); kit.rod(o, '#d8b682', [-0.02, 0.05, -s * 0.09], [0, -0.1, s * 0.24], 0.01); return { o, s } })
  const local = (x: number, z: number): P2 => { const p = isle.worldToLocal(V(x, 0, z)); return [p.x, p.z] }
  isle.updateMatrixWorld(true); const from = local(sx + dir[0] * (gap + 1.1) - 0.5, sz + dir[1] * (gap + 1.1)), to = local(sx + dir[0] * (gap + 0.42), sz + dir[1] * (gap + 0.42))
  secret('light', isle, {
    seconds: 8.4,
    cues: [[0.2, () => sound.tune('57:1 60:1 62:1', { bpm: 110, voice: 'wood', vol: 0.1 })], [2.4, () => sound.tune('69:1 72:1 76:1 81:3', { bpm: 130, voice: 'glass', vol: 0.12 })], [3, () => { sound.note(57, { voice: 'organ', dur: 3.6, vol: 0.09 }); sound.note(64, { voice: 'organ', dur: 3.6, vol: 0.07 }) }], [4.2, () => sparks.burst(W(glow, 0, 0.5, 0), { n: 26, colors: ['#fff3c4', '#ffe08a'], speed: 0.5, up: 0.9, gravity: 0.2, life: 2, size: 0.03 })]],
    play(t) {
      const k = ramp(t, 0.2, 2.6), on = hold(t, 2.3, 3.6, 7, 8.1)
      boat.visible = t > 0; boat.scale.setScalar(Math.max(0.01, hold(t, 0, 0.4, 7.8, 8.3))); boat.position.set(lerp(from[0], to[0], k), 0.01 * Math.sin(t * 3) - isle.position.y + 0.02, lerp(from[1], to[1], k)); boat.rotation.y = Math.atan2(-(to[1] - from[1]), to[0] - from[0])
      men.forEach(({ d, a }, i) => { d.rotation.y = Math.PI / 2; d.rotation.z = 0; d.position.y = -0.02 + 0.09 * hold(t, 2.9 + i * 0.3, 3.2 + i * 0.3, 7, 7.6); a.rotation.x = t < 2.6 ? -0.8 + 0.5 * Math.sin(t * 5) : -2 * hold(t, 2.7 + i * 0.4, 3.1 + i * 0.4, 7, 7.6) })
      const pull = 1 - ramp(t, 2.4, 2.8); oars.forEach(({ o, s }) => o.rotation.set(s * 0.25 * pull * Math.max(0, Math.cos(t * 5)), s * 0.45 * pull * Math.sin(t * 5), 0))
      glow.visible = on > 0.01; glow.scale.set(Math.max(0.01, on), Math.max(0.01, on * (1 + 0.04 * Math.sin(t * 5))), Math.max(0.01, on))
    },
    focus: 0.09, look: [-0.1, 0.4, 0.35], photo: 5, walk: [[0, -4, 26]],
  })
}
