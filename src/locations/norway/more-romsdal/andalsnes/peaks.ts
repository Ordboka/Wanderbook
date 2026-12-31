// The shows up in the mountains: the Troll Wall, the horn, the ridge, the hairpin road, the Little Man and the troll wedding.
import * as T from 'three'
import type { LocationInfo } from '@/core/types'
import type { World3D } from '@/engine/world'
import type { P2 } from '@/engine/kit'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { doll, face as turnTo, limb, show } from '../parts'
import type place from './location'
import { at, bend, brink, camp, face, horn, ladder, park, ridge, turns, until } from './land'
import { bus as makeBus, camper, troll, type TrollLook } from './models'
import { way, type Floor, type Way } from './ways'

type Ids = typeof place extends LocationInfo<infer K> ? K : never
type Cue = [number, () => void]

/** How far up the valley road the hotel is. */
export const HOTEL = 2
export function peaks({ kit, root, sound, sparks, secret, act, every }: World3D<Ids>, height: Floor, valley: Way, yard: P2) {
  const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), on = ([x, z]: P2, up = 0) => V(x, height(x, z) + up, z)

  // ---------- Trollveggen ----------
  // Two teams, two routes. Red is Norway, blue is Britain.
  const wall = kit.live(root), front = brink(0.5), out = Math.atan2(front.nx, front.nz)
  const teams = ([[0.37, ['#d9342b', '#f4f1ea', '#d9342b', '#e8a33a']], [0.2, ['#2f63b0', '#f4f1ea', '#2f63b0']]] as [number, string[]][]).map(([k, coats]) => {
    const b = brink(k), rim = V(b.x - b.nx * 0.16, height(b.x - b.nx * 0.16, b.z - b.nz * 0.16) + 0.02, b.z - b.nz * 0.16), low = 2.7
    const route = Array.from({ length: 41 }, (_, i) => { const y = lerp(low, rim.y - 0.12, i / 40), p = face(k + 0.022 * Math.sin(i * 0.55), y); return V(...p) })
    const spot = (v: number) => { const c = Math.min(39.999, Math.max(0, v * 40)), i = Math.floor(c); return route[i].clone().lerp(route[i + 1], c - i) }
    const people = coats.map((c) => { const d = doll(kit, wall, c, { hat: '#f2c230', trousers: '#4a4238' }); return { d, arms: [-1, 1].map((s) => limb(kit, d, c, s)) } })
    const rope = kit.live(wall), links = people.slice(1).map(() => { const l = kit.live(rope); kit.box(l, '#ffe9a8', 0.022, 1, 0.022); return l })
    const tent = kit.live(wall); kit.box(tent, '#3f4650', 0.5, 0.035, 0.36); kit.cone(tent, coats[0], 0.3, 0.34, 0, 0.035, 0, 4).rotation.y = Math.PI / 4; kit.box(tent, kit.lit('#ffe08a'), 0.09, 0.15, 0.02, 0, 0.05, 0.165).rotation.x = -0.5; kit.halo(tent, '#ffd06a', 0.7, 0, 0.12, 0.25, { always: true, strength: 0.35 }) // a tent on a shelf, hung from the wall
    for (const s of [-1, 1]) kit.rod(tent, '#ffe9a8', [s * 0.24, 0.03, 0.16], [0, 0.62, -0.16], 0.009)
    const ledge = spot(k > 0.3 ? 0.6 : 0.42); tent.position.copy(ledge).add(V(b.nx * 0.1, 0.1, b.nz * 0.1)); tent.rotation.y = out
    const flag = kit.live(wall)
    if (k < 0.5) kit.flag(flag, 0, 0, 0, { h: 0.95 })
    else { kit.rod(flag, '#f2efe8', [0, 0, 0], [0, 0.95, 0], 0.014); kit.box(flag, '#23408e', 0.44, 0.3, 0.012, 0.235, 0.62, 0); for (const s of [-1, 1]) kit.box(flag, '#ffffff', 0.48, 0.05, 0.016, 0.235, 0.745, 0).rotation.z = s * 0.58; kit.box(flag, '#ffffff', 0.44, 0.1, 0.018, 0.235, 0.72, 0); kit.box(flag, '#ffffff', 0.1, 0.3, 0.018, 0.235, 0.62, 0); kit.box(flag, '#c8242f', 0.44, 0.05, 0.022, 0.235, 0.745, 0); kit.box(flag, '#c8242f', 0.05, 0.3, 0.022, 0.235, 0.62, 0) }
    flag.position.copy(rim).add(V(-b.nx * 0.2 + b.nz * 0.13, 0, -b.nz * 0.2 - b.nx * 0.13))
    return { b, rim, spot, people, links, tent, flag }
  })
  const progress = [(t: number) => 0.62 * part(t, 0.3, 3.8) + 0.58 * part(t, 5.4, 8), (t: number) => 0.56 * part(t, 0.3, 3.8) + 0.62 * part(t, 5.6, 9.4)]
  const aim = kit.live(root)
  act('trollwall', wall, {
    seconds: 13,
    cues: [...Array.from({ length: 9 }, (_, i): Cue => [0.5 + i * 0.4, () => sound.note(i % 2 ? 84 : 81, { voice: 'glass', vol: 0.09, dur: 0.12 })]), [4, () => sound.tune('60:1 55:1.5', { bpm: 110, vol: 0.07 })], ...Array.from({ length: 7 }, (_, i): Cue => [5.6 + i * 0.36, () => sound.note(i % 2 ? 86 : 83, { voice: 'glass', vol: 0.09, dur: 0.12 })]),
      [8.2, () => { sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.09 }); sparks.burst(teams[0].rim.clone().add(V(0, 0.7, 0)), { n: 20, colors: ['#d9342b', '#ffffff', '#1d3a72'] }) }], [9.9, () => { sound.tune('67:.5 71:.5 74:1.5', { bpm: 200, voice: 'brass', vol: 0.08 }); sparks.burst(teams[1].rim.clone().add(V(0, 0.7, 0)), { n: 20, colors: ['#c8242f', '#ffffff', '#23408e'] }) }], [11, () => sound.tune('76:.5 76:.5 79', { bpm: 220, vol: 0.1 })]],
    play(t) {
      aim.position.set(brink(0.27).x, lerp(4.9, 7.1, ramp(t, 5.2, 8.6)), brink(0.27).z)
      teams.forEach(({ b, rim, spot, people, links, tent, flag }, n) => {
        const go = progress[n](t), night = hold(t, 3.9, 4.3, 5.1, 5.5), gone = 1 - ramp(t, 12.3, 12.8), size = 1.05
        show(tent, night)
        people.forEach(({ d, arms }, i) => {
          const k = go - i * 0.1, top = part(k, 1 - i * 0.005, 1.02), v = spot(Math.min(1, Math.max(0, k)))
          // At the top they step over the edge and stand side by side.
          const row = (i - (people.length - 1) / 2) * 0.27, end = V(rim.x + b.nz * row, 0, rim.z - b.nx * row); end.y = height(end.x, end.z) + 0.02
          const up = Math.max(top, ramp(t, (n ? 9.3 : 7.8) + i * 0.12, (n ? 9.8 : 8.3) + i * 0.12))
          d.position.lerpVectors(v, end, up); d.position.y += 0.1 * hop(up, 0, 1) + (up >= 1 ? 0.07 * Math.abs(Math.sin(t * 8 + i)) * (1 - ramp(t, 11.4, 11.8)) : 0)
          d.rotation.y = lerp(out + Math.PI, out, up)
          show(d, t > 0 ? Math.min(ramp(k, 0, 0.05), gone) * (1 - 0.99 * night) : 0, size)
          arms.forEach((a, s) => (a.rotation.x = up >= 1 ? -2.6 + 0.3 * Math.sin(t * 9 + s) : -2.5 + 0.6 * Math.sin(t * 9 + i + s * Math.PI)))
        })
        links.forEach((l, i) => { const a = people[i].d.position, c = people[i + 1].d.position, d = a.clone().sub(c); l.visible = t > 0.2 && gone > 0.5 && night < 0.1; l.position.copy(c).setY(c.y + 0.22); l.scale.y = Math.max(0.01, d.length()); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.lengthSq() ? d.normalize() : V(0, 1, 0)) })
        show(flag, pop(part(t, n ? 9.8 : 8.1, n ? 10.2 : 8.5)) * gone)
      })
    },
    focus: 0.17, look: aim, walk: [[0, -34, 26]], photo: 10.6,
  })

  // ---------- the wedding on top of it ----------
  const looks: [k: number, h: number, look: TrollLook][] = [[0.52, 0.8, { dress: '#7a3f35', fiddle: true, hair: '#c8702e' }], [0.61, 1.15, { dress: '#f4efe2', veil: true, flowers: true, skin: '#a3b07a', hair: '#e0b04a' }], [0.7, 1.3, { dress: '#23212c', hat: true, hair: '#2b2024' }], [0.79, 0.9, { dress: '#c86f8f', flowers: true, hair: '#8c5a34' }], [0.875, 0.7, { dress: '#c86f8f', flowers: true, hair: '#d9c79a', skin: '#9aa88a' }]]
  const party = kit.live(root), needle = (p: T.Object3D, h: number, i: number) => { const g = kit.live(p); kit.cone(g, i % 2 ? '#6c7580' : '#5f6873', 0.24 + 0.05 * dice(i), h, 0, -0.2, 0, 5).rotation.y = i; kit.cone(g, '#79828c', 0.15, h * 0.62, 0.15, -0.2, 0.05, 5).rotation.y = i * 2; return g }
  const guests = looks.map(([k, h, look], i) => { const b = brink(k), at = on([b.x - b.nx * 0.33, b.z - b.nz * 0.33]), g = kit.live(party, at.x, at.y, at.z); g.rotation.y = out; return { g, h, stone: needle(g, h + 0.2, i), troll: troll(kit, g, look) } })
  // A few more needles that nobody has ever seen dance.
  for (const [k, h] of [[0.05, 0.5], [0.095, 0.75], [0.27, 0.6], [0.46, 0.5]]) { const b = brink(k), n = needle(root, h + 0.2, Math.round(k * 50)); n.position.copy(on([b.x - b.nx * 0.42, b.z - b.nz * 0.42])); n.userData.live = false }
  const lamps = kit.live(party), dawn = kit.live(party), heart = guests[2].g.position
  // Lanterns on sticks, between the dancers and the edge.
  for (const k of [0.475, 0.565, 0.655, 0.745, 0.835, 0.915]) { const b = brink(k), q = on([b.x - b.nx * 0.1, b.z - b.nz * 0.1]); kit.rod(lamps, '#5a4632', [q.x, q.y - 0.1, q.z], [q.x, q.y + 0.42, q.z], 0.015); kit.ball(lamps, kit.lit('#ffd24a'), 0.05, q.x, q.y + 0.46, q.z); kit.halo(lamps, '#ffb04a', 0.9, q.x, q.y + 0.46, q.z, { always: true, strength: 0.4 }) }
  dawn.position.set(heart.x - front.nx * 1.6 - 1.6, heart.y - 0.4, heart.z - front.nz * 1.6); kit.ball(dawn, kit.lit('#ffd873'), 0.42); kit.halo(dawn, '#ffb45a', 5, 0, 0, 0, { always: true, strength: 0.75 })
  secret('wedding', party, {
    seconds: 11, when: 'night', otherwise: 'Only stone. They are waiting for the dark.',
    cues: [[0.4, () => sound.glide(70, 110, { dur: 0.9, type: 'triangle', vol: 0.12 })], ...guests.map((_, i): Cue => [0.7 + i * 0.15, () => sound.note(43 + i * 2, { voice: 'wood', vol: 0.16 })]), [1.6, () => sound.tune('62:.5 66:.5 69:.5 74:.5 73:.5 69:.5 66:.5 69:.5 67:.5 71:.5 74:.5 79:.5 78:.5 74:.5 71:.5 74:.5 62:.5 66:.5 69:.5 74:.5 76:.5 78:.5 79:.5 81:.5', { bpm: 330, voice: 'wood', vol: 0.12 })], [7.4, () => sound.tune('72:1 76:1 79:2', { bpm: 150, voice: 'glass', vol: 0.1 })], [8.5, () => { sound.hiss({ from: 500, to: 120, dur: 0.6, vol: 0.2 }); sound.note(36, { voice: 'wood', vol: 0.2 }) }]],
    play(t) {
      const wake = (i: number) => part(t, 0.7 + i * 0.15, 1.15 + i * 0.15), stiff = part(t, 8.35, 8.6), beat = hold(t, 1.4, 1.8, 7.4, 7.9)
      guests.forEach(({ stone, troll: who }, i) => {
        const k = pop(wake(i)) * (1 - stiff)
        show(who, t > 0.6 ? k : 0, [0.95, 1.05, 1.2, 0.95, 0.85][i])
        const s = Math.max(0.01, t < 5 ? 1 - ramp(wake(i), 0, 0.6) : pop(part(t, 8.4 + i * 0.05, 8.8 + i * 0.05))); stone.visible = s > 0.02; stone.scale.set(1, s, 1)
        stone.rotation.z = 0.08 * Math.sin(t * 34) * hold(t, 0.2, 0.4, 0.7, 1.2)
        who.position.y = 0.16 * Math.abs(Math.sin(t * 5.5 + i * 0.4)) * beat; who.position.x = 0.12 * Math.sin(t * 2.75 + i * 0.3) * beat; who.rotation.y = (i === 0 ? 0.25 * Math.sin(t * 11) : (i % 2 ? 1 : -1) * 0.9 * Math.sin(t * 2.75)) * beat + (i === 0 ? 0.6 : 0) + 0.9 * (i < 2 ? -1 : 1) * hold(t, 7.7, 8.1, 8.6, 8.7); who.rotation.z = 0.14 * Math.sin(t * 5.5 + i) * beat
      })
      lamps.visible = t > 1.2 && t < 8.3
      show(dawn, ramp(t, 7.2, 8) * (1 - ramp(t, 10.3, 10.9))); dawn.position.y = heart.y - 0.6 + 2.6 * part(t, 7.2, 10.9)
    },
    focus: 0.13, walk: [[0, -44, 24]], look: [heart.x, heart.y + 0.35, heart.z], photo: 5,
  })

  // ---------- Romsdalshorn ----------
  const peak = kit.live(root), H = height(...horn), cairn = kit.group(peak, horn[0], H - 0.03, horn[1] - 0.05)
  for (let i = 0; i < 6; i++) { const r = 0.2 - i * 0.026; kit.disk(cairn, ['#8d9290', '#a5a9a4', '#7b828a'][i % 3], r, 0.12, 0.012 * (i % 2 ? 1 : -1), i * 0.115, 0, r * 0.93, 7).rotation.y = i * 0.9 }
  const start = until([horn[0] + 0.5, horn[1] + 1.35], [horn[0] + 0.62, horn[1] + 1.6], -9), trek = Array.from({ length: 21 }, (_, i) => { const k = i / 20; return on([lerp(start[0], horn[0] + 0.1, k) + 0.07 * Math.sin(k * 9), lerp(start[1], horn[1] + 0.27, k)], 0.02) })
  const onWay = (k: number) => { const c = Math.min(19.999, Math.max(0, k * 20)), i = Math.floor(c); return trek[i].clone().lerp(trek[i + 1], c - i) }
  const hall = doll(kit, peak, '#3b4a6b', { hat: '#5a4632', trousers: '#5a5348' }), arms = [-1, 1].map((s) => limb(kit, hall, '#3b4a6b', s)), guides = ['#8a6a4c', '#5b6b4f'].map((c) => doll(kit, peak, c, { hat: '#33313a' }))
  const locals = ['#a5483a', '#4f6f8f'].map((c, i) => { const d = doll(kit, peak, c, { hair: i ? '#e0b04a' : '#8c5a34', hat: '#2f2b33' }); return { d, arm: limb(kit, d, c, i ? 1 : -1, 0.19) } })
  const plate = kit.live(peak), board = kit.sign(plate, '1828', 0.34, 0, 0, 0, { bg: '#e9d9b0', ink: '#5a3a2c' }); board.rotation.x = -0.15; kit.box(plate, '#7a5a42', 0.98, 0.4, 0.03, 0, -0.2, -0.03)
  act('horn', peak, {
    seconds: 11,
    cues: [...Array.from({ length: 8 }, (_, i): Cue => [0.4 + i * 0.42, () => sound.note(55 + i, { voice: 'wood', vol: 0.12, dur: 0.12 })]), [2, () => sound.hiss({ from: 900, to: 300, dur: 0.4, vol: 0.12 })], [4.3, () => sound.tune('67:.5 72:.5 76:.5 79:1', { bpm: 210, voice: 'brass', vol: 0.09 })], [5.9, () => sound.tune('64:.7 58:1.4', { bpm: 170, voice: 'brass', vol: 0.09 })], [6.6, () => { sound.tune('72:.4 76:.4 72:.4 79:.8', { bpm: 250, voice: 'wood', vol: 0.13 }); sparks.burst(V(horn[0], H + 1.1, horn[1]), { n: 18, colors: ['#e9d9b0', '#ffd24a', '#ffffff'] }) }], [8.8, () => sound.tune('60:.5 67:.5 72', { bpm: 220, vol: 0.1 })]],
    play(t) {
      const gone = 1 - ramp(t, 10.2, 10.7), k = 0.42 * part(t, 0.3, 1.8) - 0.1 * ramp(t, 1.9, 2.3) + 0.68 * part(t, 2.7, 4.2)
      show(hall, t > 0 ? Math.min(gone, part(t, 0, 0.3)) : 0, 1.05); hall.position.copy(onWay(k)); hall.position.y += t < 4.2 ? 0.025 * Math.abs(Math.sin(t * 11)) : 0.14 * Math.abs(Math.sin((t - 4.2) * 7)) * hold(t, 4.2, 4.4, 5.3, 5.5)
      // Up: his back to us. Then a bow of triumph to the audience, and then he turns round and sees it.
      hall.rotation.y = Math.PI - Math.PI * hold(t, 4.2, 4.5, 5.4, 5.8) + 0.35 * Math.sin(t * 22) * hold(t, 5.9, 6, 6.2, 6.5); hall.rotation.x = -0.35 * hold(t, 1.9, 2.1, 2.3, 2.7) - 0.3 * hold(t, 5.8, 6, 7.4, 8)
      arms.forEach((a, i) => (a.rotation.x = t < 4.2 ? -2.2 + 0.6 * Math.sin(t * 10 + i * Math.PI) : -2.9 * hold(t, 4.2, 4.5, 5.4, 5.7) - (i ? 1.9 : 0) * hold(t, 8.4, 8.8, 9.9, 10.2)))
      guides.forEach((g, i) => { show(g, t > 0 ? Math.min(gone, part(t, 0, 0.3)) : 0, 1.05); const q = onWay(Math.min(0.86 - i * 0.12, k - 0.14 - i * 0.12)); g.position.copy(q).setX(q.x + (i ? 0.16 : -0.14)); g.rotation.y = Math.PI; g.rotation.z = 0.12 * Math.sin(t * 16) * hold(t, 6.3, 6.6, 7.8, 8.2) })
      locals.forEach(({ d, arm }, i) => { show(d, pop(part(t, 6.4 + i * 0.2, 6.8 + i * 0.2)) * gone, 1.05); d.position.set(horn[0] + (i ? 0.3 : -0.3), height(horn[0] + (i ? 0.3 : -0.3), horn[1] - 0.06) + 0.05 * Math.abs(Math.sin(t * 7 + i)), horn[1] - 0.06); d.rotation.y = i ? -0.25 : 0.25; arm.rotation.x = -2.7 + 0.45 * Math.sin(t * 11 + i) })
      show(plate, pop(part(t, 6.6, 7)) * gone); plate.position.set(horn[0], H + 1.05, horn[1] - 0.05)
    },
    focus: 0.13, walk: [[0, 24, 34]], look: [horn[0] + 0.1, H + 0.45, horn[1] + 0.3], photo: 7.6,
  })

  // ---------- Romsdalseggen ----------
  const edgeLine = new T.CatmullRomCurve3(ridge.map(([x, z]) => V(x, 0, z))), onEdge = (k: number, up = 0) => { const v = edgeLine.getPointAt(Math.min(1, Math.max(0, k))); v.y = height(v.x, v.z) + 0.05 + up; return v }
  const walk = kit.live(root), coats = ['#e2453a', '#ffd24a', '#2f7fc0', '#ff8f3a', '#7a5aa0', '#4f9f6a', '#e86f9a', '#2fa39a']
  const hikers = coats.map((c, i) => { const d = doll(kit, walk, c, { hat: i % 3 === 1 ? '#f4f1ea' : undefined, hair: ['#e0b04a', '#6d4630', '#2b2024'][i % 3] }); kit.box(d, ['#3a4660', '#8c3a34', '#4b6a4a'][i % 3], 0.14, 0.17, 0.09, 0, 0.19, -0.11); return d })
  const dog = kit.live(walk); kit.ball(dog, '#d9a860', 0.1, 0, 0.13, 0, 0.055, 0.05); kit.ball(dog, '#d9a860', 0.05, 0.11, 0.19, 0); for (const u of [-0.06, 0.06]) for (const v of [-0.025, 0.025]) kit.box(dog, '#c08f4a', 0.02, 0.1, 0.02, u, 0, v); kit.rod(dog, '#d9a860', [-0.09, 0.16, 0], [-0.17, 0.24, 0], 0.012)
  const K = [0.3, 0.72] // the stretch the show is about: narrow, with a valley on both sides
  const step = (d: T.Object3D, k: number, bob: number) => { const v = onEdge(k), n = onEdge(k + 0.012); d.position.copy(v); d.position.y += bob; turnTo(d, n.x - v.x, n.z - v.z) }
  act('ridge', walk, {
    seconds: 11,
    cues: [[0.3, () => sound.tune('60:.5 64:.5 67:.5 64:.5 60:.5 64:.5 67:1 65:.5 69:.5 72:.5 69:.5 65:.5 69:.5 72:1 67:.5 71:.5 74:.5 77:.5 76:.5 74:.5 72:1', { bpm: 210, voice: 'wood', vol: 0.12 })], [5.2, () => sound.glide(700, 420, { dur: 0.6, vol: 0.06 })], [7, () => sound.tune('79:.3 79:.3', { bpm: 260, voice: 'wood', vol: 0.12 })], [9.6, () => sound.tune('72:.5 76:.5 79', { bpm: 230, voice: 'glass', vol: 0.09 })]],
    play(t) {
      // Everyday life: they are spread out along the whole ridge. In the show they come over the narrow part, one behind the other.
      const live = t > 0
      hikers.forEach((d, i) => {
        const scared = i === 5, k = live ? K[0] + (K[1] - K[0]) * (part(t, 0, 11) * 1.25 - i * 0.075 - (i > 4 ? 0.04 : 0) - (i > 5 ? 0.04 : 0)) : 0.1 + i * 0.105, shown = live ? Math.min(part(k, K[0] - 0.02, K[0] + 0.02), 1 - ramp(t, 10.3, 10.8)) : 1
        show(d, shown, 1.05); step(d, k, live ? 0.03 * Math.abs(Math.sin(t * 8 + i)) : 0)
        // One of them would rather do this part sitting down.
        if (scared && live) { d.position.y -= 0.1 * hold(t, 3.5, 4, 8, 8.6); d.rotation.order = 'YXZ'; d.rotation.x = 0.9 * hold(t, 3.5, 4, 8, 8.6) } else d.rotation.x = 0
        if (live && i % 3 === 0) d.rotation.y += 1.4 * hold(t, 4.5 + i * 0.3, 4.9 + i * 0.3, 5.8 + i * 0.3, 6.3 + i * 0.3)
      })
      show(dog, live ? hold(t, 0.4, 0.7, 10.3, 10.8) : 1, 1.1); const run = live ? K[0] + (K[1] - K[0]) * (part(t, 0, 11) * 1.15 - 0.03 + 0.12 * Math.sin(t * 1.7)) : 0.9, v = onEdge(run), n = onEdge(run + 0.01), back = Math.cos(t * 1.7) < -0.5 && live ? Math.PI : 0
      const dx = n.x - v.x, dz = n.z - v.z, f = Math.hypot(dx, dz) || 1; v.x -= (dz / f) * 0.2; v.z += (dx / f) * 0.2 // beside the others, not through them
      dog.position.set(v.x, height(v.x, v.z) + 0.02 + (live ? 0.07 * Math.abs(Math.sin(t * 12)) : 0), v.z); dog.rotation.y = Math.atan2(-dz, dx) + back
    },
    focus: 0.17, look: onEdge(0.52, 0.3).toArray(), photo: 6,
  })
  way(kit, root, height, '#dccb9f', ridge, 0.09, { over: 0.025, calm: 2 })

  // ---------- Trollstigen ----------
  const road = way(kit, root, height, '#474a52', ladder, 0.19, { over: 0.055, sides: '#cfc7b4', calm: 3, lifts: [{ at: bend(0.466, 0), up: 0.07, open: 0.17, slope: 0.5 }] })
  // Stigfossen comes out of a tarn on the top, falls between the two halves of the ladder, under the bridge, and into the river.
  const silver = kit.lit('#f2fafd'), pale = kit.lit('#cfeaf4'), fresh = kit.water('#3a92b4', '#9fdbe6'), wave = (u: number): P2 => bend(u, 0.06 * Math.sin(u * 15) * Math.min(1, u * 5)), tarn = bend(1.22, -0.12), pool = bend(0, 0)
  const fall = way(kit, root, height, silver, Array.from({ length: 17 }, (_, i) => wave(lerp(1.16, 0, i / 16))), 0.13, { over: 0.02, calm: 1 }); for (const s of [-1, 1]) fall.strip(pale, 0.05, s * 0.085, -0.004)
  kit.disk(root, fresh, 0.36, 0.04, tarn[0], height(...tarn) - 0.012, tarn[1], 0.36, 18).scale.z = 0.75; kit.disk(root, fresh, 0.26, 0.05, pool[0], height(...pool) - 0.01, pool[1], 0.26, 16)
  { const [s] = road.spans; for (const v of [-1, 1]) road.strip('#a8a498', 0.03, v * 0.1, 0.07, '#a8a498', s.s - 0.36, s.s + 0.36); for (const v of [-0.19, 0.19]) { const b = kit.group(root); road.put(b, s.s + v); b.rotation.z = 0; kit.box(b, '#8f8b80', 0.06, 0.3, 0.19, 0, -0.32, 0) } }
  for (const [i, [u, v]] of turns.entries()) if (Math.abs(v) > 1) { const [x, z] = bend(u, v + 0.42 * Math.sign(v)); kit.spruce(root, x, z, 0.3, height(x, z) - 0.03, { color: i % 2 ? '#2f6b4a' : '#4d8a4f' }) } // outside the bend, clear of the road
  // Where they turn round at the top, and a wider spot half-way, for those who have to let a bus pass.
  const lot = on(park); kit.disk(root, '#474a52', 0.46, 0.06, lot.x, lot.y - 0.005, lot.z, 0.46, 22)
  // On the edge at the top: the visitor centre, all angles, and a viewpoint with nothing under it.
  const lodge = on(bend(1.14, -1.2)), centre = kit.group(root, lodge.x, lodge.y - 0.04, lodge.z); centre.rotation.y = 0.35
  kit.cut(centre, '#565b62', [[-0.55, 0], [0.5, 0], [0.62, 0.2], [0.2, 0.42], [-0.15, 0.24], [-0.6, 0.36]], 0.42); kit.box(centre, kit.window, 0.85, 0.14, 0.44, -0.02, 0.04, 0)
  const lip = on(bend(0.97, -0.62)), deck = kit.group(root, lip.x, lip.y, lip.z); kit.box(deck, '#8a4b2f', 0.34, 0.03, 0.85, 0, 0.02, 0.12); for (const s of [-1, 1]) kit.box(deck, '#a45a36', 0.02, 0.12, 0.85, s * 0.17, 0.04, 0.12); kit.box(deck, kit.glass('#cfeaf4', 0.6), 0.34, 0.13, 0.02, 0, 0.04, 0.55)
  for (const [x, z, c] of [[-0.07, 0.42, '#e2453a'], [0.08, 0.35, '#2f7fc0']] as [number, number, string][]) { const d = doll(kit, deck, c); d.userData.live = false; d.position.set(x, 0.05, z); d.scale.setScalar(0.8) }
  const sign = on(bend(-0.06, 0.62)), warn = kit.group(root, sign.x, sign.y, sign.z)
  kit.rod(warn, '#8d929c', [0, 0, 0], [0, 0.5, 0], 0.02); kit.cut(warn, '#c8372d', [[-0.24, 0.4], [0.24, 0.4], [0, 0.82]], 0.03); kit.cut(warn, '#fff6df', [[-0.16, 0.445], [0.16, 0.445], [0, 0.73]], 0.04); kit.ball(warn, '#22202b', 0.045, 0, 0.52, 0.02, 0.07, 0.012); kit.ball(warn, '#22202b', 0.03, 0.04, 0.575, 0.02, 0.03, 0.012)
  const drive = kit.live(root), gaze = kit.live(root), bus = makeBus(kit, drive), van = camper(kit, drive), riders = ['#e2453a', '#2f7fc0', '#5b9a63'].map((c) => doll(kit, drive, c))
  const L = road.len, middle = road.spans[0].s, put = (o: T.Object3D, s: number, dir: 1 | -1, off = 0) => (s < 0.1 ? valley.put(o, valley.len + s - 0.1, dir, off, 0, 0.2) : road.put(o, Math.min(L - 0.1, s), dir, off, 0, 0.2))
  road.strip('#474a52', 0.38, 0.25, -0.006, '#cfc7b4', middle + 0.5, middle + 1.32)
  const heights = bend(0.5, 0)
  act('trollstigen', drive, {
    seconds: 12,
    cues: [[0.2, () => sound.glide(90, 150, { dur: 2.6, type: 'sawtooth', vol: 0.05 })], [1.5, () => sound.tune('67:.5 72:.5 64', { bpm: 210, voice: 'brass', vol: 0.09 })], [3.2, () => { sound.tune('70:.4 70:.4', { bpm: 240, voice: 'brass', vol: 0.1 }); sound.hiss({ from: 2200, to: 900, dur: 0.4, vol: 0.12 }) }], ...[4, 4.5, 5, 5.5].map((s): Cue => [s, () => sound.note(88, { voice: 'glass', vol: 0.12, dur: 0.15 })]), [6.1, () => sound.glide(100, 190, { dur: 3, type: 'sawtooth', vol: 0.05 })], [10.1, () => { sound.tune('67:.5 72:.5 76:.5 79', { bpm: 220, voice: 'brass', vol: 0.08 }); sparks.burst(lot.clone().add(V(0, 0.6, 0)), { n: 12, colors: ['#ffffff'], up: 0.8 }) }]],
    play(t) {
      drive.visible = t > 0; gaze.position.set(heights[0], 2.1, heights[1] + 0.2).lerp(V(lot.x - 0.3, lot.y + 0.1, lot.z + 0.6), ramp(t, 6.8, 9.4))
      // Nose to nose in a bend. The camper has to back all the way up to a wider spot.
      const b = lerp(1, middle - 0.74, ramp(t, 0.1, 3.1)) + 0.3 * ramp(t, 4.4, 5.6) + (L - 0.4 - middle + 0.44) * ramp(t, 6, 10), v = lerp(L - 1.2, middle - 0.08, ramp(t, 0.1, 3.1)) + 1.02 * ramp(t, 3.9, 5.6) - (middle + 3.5) * ramp(t, 7.1, 11.6)
      put(bus, b, 1); put(van, v, -1, 0.33 * hold(t, 4.9, 5.6, 7.2, 7.9))
      bus.position.y += t < 3.1 || t > 6.1 ? 0.008 * Math.abs(Math.sin(t * 17)) : 0; bus.rotation.z += 0.12 * boing(t, 3.1, 22, 5); van.rotation.z += 0.12 * boing(t, 3.1, 22, 5)
      const s = 0.92 * (1 - 0.99 * ramp(t, 11.6, 11.9)); bus.scale.setScalar(s); van.scale.setScalar(s)
      riders.forEach((r, i) => { const [x, z] = bend(...([[1.09, 0.56], [1.09, 0.3], [1.15, 0.42]] as P2[])[i]); show(r, pop(part(t, 9.9 + i * 0.12, 10.3 + i * 0.12)) * (1 - ramp(t, 11.5, 11.9)), 0.9); r.position.set(x, height(x, z) + 0.05 + 0.1 * Math.abs(Math.sin(t * 9 + i)) * (1 - ramp(t, 11.3, 11.5)), z) })
    },
    focus: 0.16, look: gaze, photo: 3.5,
  })
  // Everyday life: two small groups of cars go from the hotel to the top and back, half a round apart. So they meet in the valley, where there is room, and never in the bends.
  const bulb = (m: P2, r: number, [x, z]: P2) => { const a = Math.atan2(z - m[1], x - m[0]); return Array.from({ length: 9 }, (_, i) => { const b = a + 0.75 + (i / 8) * (Math.PI * 2 - 1.5); return V(m[0] + r * Math.cos(b), height(m[0], m[1]) + 0.055, m[1] + r * Math.sin(b)) }) }
  const gate = valley.spot(HOTEL)
  const spots = (w: Way, from: number, to: number, off: number) => { const n = Math.ceil(Math.abs(to - from) / 0.12); return Array.from({ length: n + 1 }, (_, i) => w.spot(lerp(from, to, i / n), off)) }
  const lap = new T.CatmullRomCurve3([...spots(valley, HOTEL + 0.3, valley.len - 0.4, 0.06), ...spots(road, 0.3, L - 0.5, 0), ...bulb(park, 0.26, bend(1.07, 0.98)).reverse(), ...spots(road, L - 0.5, 0.3, 0), ...spots(valley, valley.len - 0.4, HOTEL + 0.3, -0.06), ...bulb(yard, 0.2, [gate.x, gate.z])], true)
  lap.arcLengthDivisions = 2500; const far = lap.getLength()
  const traffic = [0, 0.018, 0.5, 0.518].map((from, i) => { const o = kit.car(root, ['#c8372d', '#f4f1ea', '#3f7fae', '#e9b23b'][i]); o.scale.setScalar(0.5); return { o, from } })
  every((s) => traffic.forEach(({ o, from }) => { const k = ((s * 0.42) / far + from) % 1, at = lap.getPointAt(k), d = lap.getPointAt((k + 0.0016) % 1).sub(lap.getPointAt((k + 0.9984) % 1)); o.position.copy(at); o.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'YXZ'); o.visible = !drive.visible || at.z > -11 }))

  // ---------- the Little Man ----------
  const from = at(62.4558, 7.7725), perch = until(from, camp, 3), base = until(from, camp, 1.15), little = kit.live(root), away = V(camp[0] - from[0], 0, camp[1] - from[1]).normalize(), aside = V(-away.z, 0, away.x)
  const slab = kit.live(little, perch[0], height(...perch), perch[1]); slab.rotation.y = Math.atan2(away.x, away.z)
  for (const [x, y, z, r, c] of [[0, 0.15, 0, 0.42, '#5a626c'], [0.3, 0.05, 0.1, 0.3, '#6c7580'], [-0.3, 0.1, 0.08, 0.32, '#4f5761'], [0.05, 0.42, 0, 0.27, '#6c7580']] as [number, number, number, number, string][]) kit.mesh(slab, new T.DodecahedronGeometry(r, 0), c, x, y, z).rotation.set(x * 5, y * 7, z)
  for (const s of [-1, 1]) kit.ball(slab, '#f4f1ea', 0.03, s * 0.1, 0.45, 0.24)
  const rubble = Array.from({ length: 11 }, (_, i) => { const m = kit.live(little); kit.mesh(m, new T.DodecahedronGeometry(0.09 + 0.12 * dice(i, 3), 0), i % 2 ? '#5a626c' : '#6c7580'); return m })
  const flat = camp, families = ([['#e2453a', -0.62], ['#ffd24a', -0.22], ['#4fb0c6', 0.2], ['#7a5aa0', 0.6]] as [string, number][]).map(([c, s], i) => {
    const x = flat[0] + aside.x * s, z = flat[1] + aside.z * s, g = kit.live(little, x, height(x, z), z), who = doll(kit, g, c, { hair: ['#e8e4dc', '#8c5a34', '#e0b04a', '#2b2024'][i] }), bag = kit.live(who, 0.17, 0.02, 0); kit.box(bag, ['#8c5a34', '#3f5a78', '#c86f8f', '#5b6b4f'][i], 0.07, 0.15, 0.2)
    const chair = kit.group(g); chair.rotation.y = Math.atan2(-away.x, -away.z); kit.box(chair, ['#2f7fc0', '#e2453a', '#5b9a63', '#e9b23b'][i], 0.22, 0.03, 0.2, 0, 0.12, 0); kit.box(chair, ['#2f7fc0', '#e2453a', '#5b9a63', '#e9b23b'][i], 0.22, 0.2, 0.025, 0, 0.13, -0.11); for (const u of [-0.09, 0.09]) kit.box(chair, '#8d929c', 0.018, 0.13, 0.2, u, 0, 0)
    return { g, who, bag }
  })
  const watch = Math.atan2(-away.x, -away.z), scores = ['1', '9', '16'].map((n) => { const s = kit.live(little); kit.sign(s, n, 0.5, 0, 0, 0, { bg: '#fff6df', ink: '#c8372d', font: '800 96px system-ui, sans-serif' }); return s })
  const cam = kit.live(little, flat[0] + aside.x * 1.02, height(flat[0] + aside.x * 1.02, flat[1] + aside.z * 1.02), flat[1] + aside.z * 1.02); cam.rotation.y = watch; kit.box(cam, '#2b2a33', 0.1, 0.12, 0.2, 0, 0.36, 0); kit.disk(cam, '#4a4a55', 0.035, 0.07, 0, 0.42, 0.1).rotation.x = Math.PI / 2; for (const a of [0, 2.1, 4.2]) kit.rod(cam, '#4a4a55', [0, 0.36, 0], [Math.sin(a) * 0.13, 0, Math.cos(a) * 0.13], 0.012)
  const alarms = [0.4, 2, 3.4] // each time everybody packs up and runs, and each time it stays where it is
  secret('littleman', little, { // a rockfall, but nobody was hurt, and the neighbours were glad to see him go
    seconds: 11.5,
    idle(t) { slab.rotation.z = 0.02 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.8)) },
    cues: [...alarms.flatMap((a, i): Cue[] => [[a, () => { sound.tune('76:.4 71:.4 76:.4 71:.4', { bpm: 300, voice: 'brass', vol: 0.07 }); sound.hiss({ from: 300, to: 150, dur: 0.6, vol: 0.15 }) }], [a + 0.9, () => sound.note([55, 53, 50][i], { voice: 'wood', vol: 0.15 })]]), [5.4, () => sound.glide(200, 150, { dur: 1.2, vol: 0.06 })], [6.9, () => sound.note(84, { voice: 'glass', vol: 0.1 })], [7.3, () => { sound.hiss({ from: 700, to: 90, dur: 2, vol: 0.3 }); sound.note(31, { voice: 'wood', vol: 0.25 }) }], [8.3, () => sparks.burst(on(base, 0.3), { n: 40, colors: ['#b9b2a2', '#d3cab8', '#8d9290'], up: 1.4, speed: 1.3, gravity: 1.2, size: 0.13, life: 1.8 })], [9.4, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 200, vol: 0.12 })]],
    play(t) {
      const shake = Math.max(...alarms.map((a) => hold(t, a, a + 0.1, a + 0.7, a + 0.9)), hold(t, 6.9, 7.1, 7.3, 7.4)), fall = t < 10.5 ? part(t, 7.3, 7.9) : 0
      slab.rotation.z = 0.1 * Math.sin(t * 40) * shake; slab.rotation.x = 0.9 * fall ** 2; slab.position.set(perch[0] + away.x * 0.7 * fall ** 2, height(...perch) - 0.7 * fall ** 2, perch[1] + away.z * 0.7 * fall ** 2); show(slab, (1 - ramp(t, 7.75, 8.05)) + pop(part(t, 10.9, 11.4)))
      rubble.forEach((m, i) => { const k = part(t, 7.7 + 0.05 * i, 8.6 + 0.07 * i), s = (dice(i, 7) - 0.5) * 1.7, x = lerp(perch[0], base[0], k) + aside.x * s * (0.4 + 0.6 * k) + away.x * 0.3 * dice(i) * k, z = lerp(perch[1], base[1], k) + aside.z * s * (0.4 + 0.6 * k) + away.z * 0.3 * dice(i) * k; show(m, t > 7.7 ? 1 - ramp(t, 10.7, 11.2) : 0); m.position.set(x, height(x, z) + 0.06 + 0.3 * Math.abs(Math.sin(k * 11 + i)) * (1 - k), z); m.rotation.set(k * 9 + i, i, k * 7) })
      const flee = Math.max(...alarms.map((a) => hold(t, a + 0.25, a + 0.6, a + 0.85, a + 1.35)))
      families.forEach(({ who, bag }, i) => {
        const cheer = hold(t, 9, 9.3, 10.6, 11), bored = hold(t, 5, 5.4, 6.8, 7), up = Math.max(flee, cheer)
        const run = 0.34 * flee, stand = 0.03 + 0.14 * up // up from the chair, towards the mountain; or away from it, with a suitcase
        who.position.set(-away.x * stand + away.x * run, 0.03 * (1 - up) + 0.09 * Math.abs(Math.sin(t * 14 + i)) * up, -away.z * stand + away.z * run); who.rotation.y = watch + Math.PI * ramp(flee, 0.1, 0.6) + (i % 2 ? 0.5 : -0.5) * bored; who.rotation.x = 0.3 * bored * (i > 1 ? 1 : 0); bag.visible = flee > 0.05
      })
      scores.forEach((s, i) => { show(s, pop(part(t, alarms[i] + 0.75, alarms[i] + 1)) * (1 - ramp(t, i < 2 ? alarms[i + 1] + 0.1 : 6.6, i < 2 ? alarms[i + 1] + 0.3 : 6.9))); s.position.set(flat[0] + aside.x * 0.1, height(...flat) + 1.15, flat[1] + aside.z * 0.1) })
    },
    focus: 0.15, walk: [[0, 14, 50]], look: V((perch[0] + flat[0]) / 2, 2.5, (perch[1] + flat[1]) / 2).toArray(), photo: 8,
  })
}
