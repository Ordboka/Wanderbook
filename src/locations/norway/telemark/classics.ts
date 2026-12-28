// The old favourites of Telemark: the church that a troll built, the rose painter and the staircase for boats.
import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P3 } from '@/engine/kit'
import type { World3D } from '@/engine/world'
import { LOCKS, SEA, UP, type Way } from './land'

const v3 = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** Heddal stave church, and the stranger who built it. */
export function heddalChurch({ kit, root, sound, sparks, act }: World3D, at: P3) {
  const heddal = kit.live(root, ...at); heddal.rotation.y = 0.3; heddal.scale.setScalar(0.72)
  const tar = '#94603a', shingle = '#5f4133', gable = (p: T.Object3D, w: number, d: number, h: number, y: number, rise: number, x = 0, z = 0) => { kit.box(p, tar, w, h, d, x, y, z); kit.cut(p, tar, [[-d / 2, 0], [d / 2, 0], [0, rise]], w, x, y + h, z).rotation.y = Math.PI / 2; const a = Math.atan2(rise, d / 2), l = Math.hypot(rise, d / 2) + 0.12; for (const s of [-1, 1]) { const r = kit.box(p, shingle, w + 0.14, 0.05, l, x, y + h + rise / 2, z + (s * d) / 4 + s * 0.03); r.rotation.x = s * a } }
  const pillar = kit.live(heddal, -0.75, 0, 1.12); kit.disk(pillar, '#8a5a36', 0.085, 0.95, 0, 0, 0, 0.075, 10); kit.disk(pillar, shingle, 0.12, 0.07, 0, 0.95, 0)
  const floors = [0, 1, 2].map(() => kit.live(heddal))
  { const [a, b, c] = floors
    kit.box(a, '#8b8f9c', 2.5, 0.08, 1.7); gable(a, 2.35, 1.55, 0.5, 0.06, 0.3); gable(a, 0.5, 0.75, 0.6, 0.06, 0.4, 1.3); kit.box(a, '#2b1c16', 0.03, 0.42, 0.24, 1.56, 0.08, 0); for (let i = 0; i < 6; i++) kit.box(a, '#3b261b', 0.05, 0.36, 0.03, -0.9 + i * 0.36, 0.12, 0.78)
    gable(b, 1.75, 0.95, 0.5, 0.72, 0.55); kit.disk(b, tar, 0.34, 0.55, -1.12, 0.6, 0, 0.34, 10); kit.cone(b, shingle, 0.42, 0.45, -1.12, 1.15, 0, 10)
    for (const [x, y, s] of [[0, 1.6, 1.15], [0.62, 1.45, 0.75], [-0.85, 1.4, 0.75]]) { kit.box(c, tar, 0.42 * s, 0.42 * s, 0.42 * s, x, y, 0); const r = kit.cone(c, shingle, 0.38 * s, 0.38 * s, x, y + 0.42 * s, 0, 4); r.rotation.y = Math.PI / 4; kit.box(c, tar, 0.24 * s, 0.28 * s, 0.24 * s, x, y + 0.68 * s, 0); kit.cone(c, shingle, 0.24 * s, 0.7 * s, x, y + 0.95 * s, 0, 8); kit.ball(c, '#e2b04a', 0.035, x, y + 1.68 * s, 0) }
    for (const s of [-1, 1]) kit.tube(c, shingle, [[s * 0.8, 1.7, 0], [s * 1.02, 1.9, 0], [s * 1.12, 2.08, 0], [s * 1.02, 2.12, 0]], 0.035) }
  kit.halo(heddal, '#ffc766', 2.6, 1.4, 0.5, 0.3, { strength: 0.4 })
  const troll = kit.live(heddal), moss = '#7d8b6e', inner = kit.live(troll); kit.ball(inner, moss, 0.5, 0, 0.62, 0, 0.55, 0.42); kit.ball(inner, '#8d6a4a', 0.44, 0, 0.45, 0.06, 0.3, 0.4)
  const mug = kit.live(inner, 0, 1.15, 0.05); kit.ball(mug, moss, 0.38, 0, 0.2, 0, 0.36, 0.33); kit.ball(mug, '#97a583', 0.13, 0, 0.14, 0.42, 0.12, 0.2); for (const s of [-1, 1]) { kit.ball(mug, '#fff6d8', 0.085, s * 0.15, 0.3, 0.27); kit.ball(mug, '#241d2b', 0.04, s * 0.15, 0.3, 0.345); kit.ball(mug, moss, 0.13, s * 0.42, 0.22, 0, 0.17, 0.05); kit.ball(inner, moss, 0.17, s * 0.22, 0.1, 0.12, 0.13, 0.24) } for (let i = 0; i < 5; i++) kit.cone(mug, '#4d5a40', 0.07, 0.25, -0.2 + i * 0.1, 0.48, -0.03, 5).rotation.z = (2 - i) * 0.25; kit.rod(mug, '#3b2a26', [-0.13, 0, 0.32], [0.13, 0, 0.32], 0.022)
  const paws = [-1, 1].map((s) => { const a = kit.live(inner, s * 0.42, 0.95, 0.05); kit.rod(a, moss, [0, 0, 0], [s * 0.14, -0.5, 0.12], 0.11); kit.ball(a, moss, 0.14, s * 0.15, -0.54, 0.14); return a })
  const raud = kit.person(heddal, -1.28, 0, 1.02, { coat: '#c8372d', hat: '#33405a', size: 1.45, turn: 0.9 }), cry = kit.live(heddal, -1.22, 1.35, 1.05); { const b = kit.sign(cry, 'FINN!', 0.42); b.rotation.y = -0.4; kit.sign(cry, 'FINN!', 0.42, 0, 0, -0.02).rotation.y = -0.4 + Math.PI }
  const hide = v3(-1.8, 0, -0.55), work = v3(0.2, 0, 1.45), post = v3(0.15, 0, 1.4)
  act('finn', heddal, {
    seconds: 10.5,
    cues: [[0.3, () => sound.glide(70, 100, { dur: 0.6, type: 'sawtooth', vol: 0.12 })], ...[1.9, 2.9, 3.9].map((s, i): [number, () => void] => [s, () => { sound.note(38 + i * 5, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 400, to: 150, dur: 0.3, vol: 0.2 }); sparks.burst(heddal.localToWorld(v3(0, 0.3 + i * 0.6, 0.6)), { n: 18, colors: ['#c98a4a', '#8a5a36', '#ffffff'] }) }]), [5.9, () => { sound.tune('72 79:2', { bpm: 260, voice: 'brass', vol: 0.12 }) }], [6.5, () => sound.glide(150, 60, { dur: 0.9, type: 'sawtooth', vol: 0.16 })], ...[7, 7.6, 8.2, 8.8].map((s): [number, () => void] => [s, () => sound.note(67, { dur: 1, vol: 0.14 })])],
    play(t) {
      // Three days, three floors.
      floors.forEach((f, i) => { const a = 1.5 + i, k = part(t, a, a + 0.4), gone = t > 0.2 && t < a; f.visible = !gone; f.position.y = t > 0.2 && k < 1 ? 2.4 * (1 - k * k) : 0; f.scale.y = 1 - 0.12 * Math.max(0, boing(t, a + 0.4, 18, 6)) })
      const out = ramp(t, 0.2, 1), side = ramp(t, 4.4, 4.9), flee = ramp(t, 7, 8.7)
      troll.position.copy(hide).lerp(work, out).lerp(post, side); troll.visible = t < 8.7 || t > 9.7
      if (flee > 0) { troll.position.lerpVectors(post, v3(1.75, 0, 1.0), Math.min(1, flee)); }
      if (t > 9.7) { troll.position.copy(hide) }
      troll.scale.setScalar(t > 9.7 ? ramp(t, 9.7, 10.3) || 0.01 : 1 - 0.75 * ramp(t, 7.8, 8.7)); troll.rotation.y = lerp(0.3, lerp(0, -0.6, side), out) + (t < 9.7 ? 1 : 0) * 2 * ramp(t, 6.9, 7.2)
      const heave = [2, 3, 4].reduce((s, a) => s + hold(t, a - 0.7, a - 0.3, a - 0.1, a + 0.2), 0), ears = hold(t, 6.7, 7, 8.6, 8.7), push = hold(t, 4.8, 5.1, 6, 6.3)
      paws.forEach((p, i) => { p.rotation.x = -2.7 * heave - 1.4 * push; p.rotation.z = (i ? 1 : -1) * 2.7 * ears }); inner.position.y = 0.1 * heave + 0.12 * (flee > 0 && flee < 1 ? Math.abs(Math.sin(t * 12)) : 0); mug.rotation.y = -0.9 * hold(t, 6, 6.2, 6.7, 6.9); mug.rotation.z = 0.1 * Math.sin(t * 30) * hold(t, 6.4, 6.5, 6.9, 7)
      pillar.visible = !(t > 0.2 && t < 1.9); pillar.rotation.z = 0.3 * hold(t, 1.9, 2, 8.8, 9)
      raud.g.visible = t > 4.6 && t < 10.1; raud.armR.rotation.x = -1.6 * hold(t, 5.4, 5.7, 6.9, 7.2); const joy = hold(t, 7.3, 7.6, 9.6, 10); raud.armL.rotation.z = -2.6 * joy; raud.armR.rotation.z = 2.6 * joy; raud.g.position.y = 0.15 * joy * Math.abs(Math.sin(t * 9))
      cry.visible = t > 5.8 && t < 7.4; cry.scale.setScalar(Math.max(0.01, pop(part(t, 5.8, 6.1)) * 1.1))
    },
    idle(t) { troll.position.copy(hide); troll.position.x -= 0.22 * Math.max(0, Math.sin(t * 0.8)); inner.rotation.z = 0.2 * Math.max(0, Math.sin(t * 0.8)) },
    focus: 0.11, look: [-0.2, 1.2, 0.8], photo: 6.2,
  })
}

/** A rose painter who does not know when to stop. */
export function rosePainter({ kit, root, sound, sparks, secret }: World3D, at: P3) {
  const farm = kit.live(root, ...at); farm.rotation.y = 0.15; farm.scale.setScalar(0.62)
  for (const x of [-0.5, 0.5]) for (const z of [-0.35, 0.35]) kit.cone(farm, '#8b8f9c', 0.11, 0.26, x, 0, z, 8)
  kit.box(farm, '#8a5a36', 1.25, 0.6, 0.95, 0, 0.24, 0); kit.box(farm, '#7a4e2f', 1.6, 0.5, 1.2, 0, 0.84, 0); kit.cut(farm, '#7a4e2f', [[-0.8, 0], [0.8, 0], [0, 0.55]], 1.2, 0, 1.34, 0)
  for (const s of [-1, 1]) { const r = kit.box(farm, '#8fae5a', 1.12, 0.09, 1.42, s * 0.44, 1.6, 0); r.rotation.z = -s * 0.6 }
  kit.box(farm, '#2f5f7a', 0.36, 0.5, 0.05, 0, 0.27, 0.47)
  const rose = (p: T.Object3D, x: number, y: number, z: number, s: number, c: string) => { const g = kit.live(p, x, y, z); for (let i = 0; i < 6; i++) kit.ball(g, c, 0.085 * s, Math.cos((i / 6) * TAU) * 0.1 * s, Math.sin((i / 6) * TAU) * 0.1 * s, 0, 0.085 * s, 0.03); kit.ball(g, '#ffd24a', 0.07 * s, 0, 0, 0.025, 0.07 * s, 0.03); for (const k of [-1, 1]) kit.tube(g, '#6fbf8a', [[k * 0.14 * s, -0.04 * s, 0], [k * 0.27 * s, -0.12 * s, 0.01], [k * 0.33 * s, 0.03 * s, 0.01], [k * 0.24 * s, 0.08 * s, 0.01]], 0.022 * s); return g }
  rose(farm, 0, 0.52, 0.51, 0.75, '#d8372d') // the one that was ordered
  const blooms = ([[-0.5, 1.08, 0.62, 1, '#d8372d', 1.1], [0.02, 1.1, 0.62, 1.15, '#f0b13a', 1.7], [0.53, 1.08, 0.62, 1, '#5aa0d8', 2.3], [0, 1.56, 0.62, 1, '#e87fa3', 2.9], [-0.42, 0.52, 0.5, 0.8, '#f0b13a', 3.4], [0.42, 0.52, 0.5, 0.8, '#d8372d', 3.8]] as [number, number, number, number, string, number][]).map(([x, y, z, s, c, a]) => ({ g: rose(farm, x, y, z, s, c), a, x, y }))
  const artist = kit.person(farm, 0.62, 0, 0.95, { coat: '#3f5f8a', trousers: '#5b4a44', hat: '#c8372d', size: 1.35, turn: Math.PI + 0.5 }); { const b = kit.live(artist.armR); kit.rod(b, '#e6d3a4', [0.02, -0.14, 0], [0.02, -0.34, 0.03], 0.014); kit.ball(b, '#d8372d', 0.028, 0.02, -0.35, 0.03, 0.045) } kit.disk(farm, '#c98a4a', 0.1, 0.13, 0.9, 0, 1.15)
  const cow = kit.live(farm, -0.75, 0, 1.45), hide2 = '#a4522d'; kit.ball(cow, hide2, 0.4, 0, 0.55, 0, 0.25, 0.23); for (const x of [-0.24, 0.24]) for (const z of [-0.12, 0.12]) kit.rod(cow, hide2, [x, 0.45, z], [x, 0, z], 0.05); kit.ball(cow, '#f0a9a0', 0.11, -0.12, 0.33, 0, 0.09); kit.ball(cow, '#fbf5ea', 0.2, 0.05, 0.56, 0, 0.19, 0.238); kit.tube(cow, hide2, [[-0.38, 0.65, 0], [-0.5, 0.5, 0], [-0.48, 0.25, 0]], 0.022); kit.ball(cow, '#fbf5ea', 0.05, -0.48, 0.22, 0)
  const muzzle = kit.live(cow, 0.42, 0.72, 0); kit.ball(muzzle, hide2, 0.17, 0.05, 0.02, 0, 0.13, 0.12); kit.ball(muzzle, '#f0a9a0', 0.085, 0.2, -0.03, 0, 0.07, 0.09); for (const s of [-1, 1]) { kit.ball(muzzle, '#241d2b', 0.022, 0.12, 0.06, s * 0.1); kit.cone(muzzle, '#d9c9a3', 0.028, 0.13, 0, 0.12, s * 0.08, 6).rotation.x = s * 0.5; kit.ball(muzzle, hide2, 0.05, -0.05, 0.06, s * 0.16, 0.03, 0.08) }
  const spots = [[-0.17, 0.6, 1.1, '#d8372d'], [0.18, 0.56, 1, '#5aa0d8']].map(([x, y, s, c], i) => { const g = rose(cow, +x, +y, 0.235, +s, String(c)); return { g, a: 5.6 + i * 0.7 } })
  secret('rose', farm, {
    seconds: 10,
    cues: [...blooms.map(({ a }, i): [number, () => void] => [a, () => { sound.hiss({ from: 1600, to: 2400, dur: 0.16, vol: 0.07 }); sound.note([67, 71, 74, 79, 74, 79][i], { voice: 'wood', dur: 0.25, vol: 0.14 }) }]), [4.6, () => sound.tune('79:.5 78:.5 79:2', { bpm: 260, voice: 'glass', vol: 0.06 })], [5.6, () => sound.note(71, { voice: 'wood' })], [6.3, () => sound.note(76, { voice: 'wood' })], [7.1, () => { sound.glide(230, 150, { dur: 0.9, type: 'sawtooth', vol: 0.09 }) }], [7.6, () => sparks.burst(cow.getWorldPosition(v3(0, 0, 0)).add(v3(0, 1, 0)), { n: 24, colors: ['#d8372d', '#f0b13a', '#5aa0d8', '#e87fa3'] })]],
    play(t) {
      const show = 1 - ramp(t, 9.3, 9.9), pick = blooms.reduce((n, b, i) => (t >= b.a - 0.35 ? i : n), -1), toCow = ramp(t, 4.7, 5.4) * show
      blooms.forEach(({ g, a }) => { const s = pop(part(t, a, a + 0.4)) * show; g.visible = t > a; g.scale.setScalar(Math.max(0.01, s)); g.rotation.z = 1.4 * (1 - ramp(t, a, a + 0.45)) })
      spots.forEach(({ g, a }) => { g.visible = t > a; g.scale.setScalar(Math.max(0.01, pop(part(t, a, a + 0.4)) * show)); g.rotation.z = 1.4 * (1 - ramp(t, a, a + 0.45)) })
      const side = pick < 0 ? 0.62 : t > 9.3 ? 0.62 : lerp(0.62, blooms[pick].x + 0.32, 0.9), busyNow = hold(t, 0.6, 0.9, 4.2, 4.5) + hold(t, 5.4, 5.5, 6.8, 7)
      artist.g.position.set(lerp(lerp(0.62, side, ramp(t, 0.6, 0.9) * show), 0.05, toCow), pick >= 0 && pick < 4 ? 0.16 * hold(t, 0.8, 1, 3.1, 3.4) : 0, lerp(0.95, 1.95, toCow)); artist.g.rotation.y = lerp(Math.PI + 0.5, Math.PI + 1.1, toCow) + 2.4 * hold(t, 7.2, 7.6, 8.9, 9.3)
      artist.armR.rotation.x = -(2.2 + 0.5 * Math.sin(t * 13)) * Math.min(1, busyNow) - 0.3; artist.armL.rotation.z = -1.2 * hold(t, 7.3, 7.6, 8.8, 9.2)
      // The cow has noticed. The cow is, on reflection, rather pleased.
      muzzle.rotation.y = -0.9 * hold(t, 5.8, 6.1, 7.2, 7.5); muzzle.rotation.z = 0.35 * hold(t, 7.4, 7.7, 9, 9.4); cow.position.y = 0.14 * hop(t, 7.5, 7.9) + 0.14 * hop(t, 7.9, 8.3)
    },
    focus: 0.085, look: [-0.05, 0.95, 0.9], photo: 6.8,
  })
}

/** The locks at Vrangfoss, dug into the hillside between the lake and the upper canal. The lowest gate is at 0, and the boat climbs towards +x. */
export function canalStairs({ kit, root, sound, sparks, act }: World3D, canal: Way) {
  const { x: X, z: Z, turn, scale: S, room: CW, rooms: N } = LOCKS, base = kit.group(root, X, 0, Z), CD = 0.95, blue = '#4f9fc0', stone = '#a8a29a', cope = '#c9c3b8', stairs = kit.live(base), long = CW * N
  base.rotation.y = turn; base.scale.setScalar(S); base.updateMatrixWorld(true)
  const lev = Array.from({ length: N + 1 }, (_, i) => lerp(SEA, UP + 0.02, i / N) / S), here = (x: number, z: number, y = 0) => base.worldToLocal(v3(x, y, z))
  for (const q of [-1, 1]) {
    for (let i = 0; i < N; i++) { const top = lev[i + 1] + 0.09; kit.box(base, stone, CW + 0.02, top, 0.17, CW * (i + 0.5), 0, q * (CD / 2 + 0.085)); kit.box(base, cope, CW + 0.04, 0.035, 0.21, CW * (i + 0.5), top, q * (CD / 2 + 0.085)) }
    // The stone ends a little way out in the lake, and lets go of the canal gently at the top.
    kit.box(base, stone, 0.42, lev[0] + 0.13, 0.17, -0.21, 0, q * (CD / 2 + 0.085)); kit.box(base, cope, 0.46, 0.035, 0.21, -0.21, lev[0] + 0.13, q * (CD / 2 + 0.085)); kit.box(base, stone, 0.3, lev[N] + 0.09, 0.17, long + 0.15, 0, q * (CD / 2 + 0.085)); kit.box(base, cope, 0.3, 0.035, 0.21, long + 0.15, lev[N] + 0.09, q * (CD / 2 + 0.085))
  }
  kit.box(base, blue, 0.32, 0.05, CD, long + 0.18, lev[N] - 0.05, 0)
  const basins = Array.from({ length: N }, (_, i) => { const w = kit.live(stairs, CW * (i + 0.5), 0, 0); kit.box(w, blue, CW - 0.02, 1, CD - 0.02); return w })
  // Two leaves to every gate. They meet in the middle and lean against the water above them.
  const gates = Array.from({ length: N + 1 }, (_, i) => [-1, 1].map((q) => { const g = kit.live(stairs, CW * i, 0, (q * CD) / 2), h = lev[Math.min(N, i + 1)] + 0.05; kit.box(g, '#5b3f2c', 0.07, h, CD / 2 + 0.03, 0, 0, -q * (CD / 4 + 0.01)); kit.box(g, '#e2b04a', 0.09, 0.05, CD / 2 + 0.03, 0, h, -q * (CD / 4 + 0.01)); return { g, q } }))
  const victoria = kit.live(stairs), hull = kit.boat(victoria, 0, 0, { color: '#f7f4ec', len: 0.95, cabin: '#f7f4ec' }); kit.box(hull, '#c98a4a', 0.68, 0.03, 0.25, -0.08, 0.105, 0); kit.disk(hull, '#e2b04a', 0.052, 0.3, -0.12, 0.24, 0); kit.disk(hull, '#2b2430', 0.055, 0.065, -0.12, 0.5, 0); kit.rod(hull, '#c98a4a', [0.29, 0.1, 0], [0.29, 0.46, 0], 0.014); { const f = kit.flag(hull, -0.44, 0.05, 0, { h: 0.4 }); f.scale.setScalar(0.75); f.rotation.y = Math.PI }
  const captain = kit.person(hull, 0.18, 0.12, 0, { coat: '#24304a', hat: '#ffffff', size: 0.72, turn: 1.4 })
  const keeper = kit.person(stairs, 0.24, lev[1] + 0.125, CD / 2 + 0.085, { coat: '#d8573c', hat: '#24304a', size: 1, turn: Math.PI })
  // Out on the lake, round to the gate, up the stairs, and along the canal until the trees.
  const wait = here(X + 0.52, Z + 0.72), away = [0.25, 0.75].map((d) => canal.at(d + 0.1)).map((p) => here(p.x, p.z)), route = new T.CatmullRomCurve3([wait, here(X + 0.56, Z + 0.4), v3(-0.62, 0, 0), v3(-0.1, 0, 0), v3(CW / 2, 0, 0)].map((p) => p.setY(0)), false, 'centripetal'), out = new T.CatmullRomCurve3([v3(CW * (N - 0.5), 0, 0), v3(long + 0.1, 0, 0), ...away.map((p) => p.setY(0))], false, 'centripetal')
  const pose = (c: T.Curve<T.Vector3>, k: number, y: number) => { const p = c.getPointAt(k), d = c.getTangentAt(k); hull.position.set(p.x, y, p.z); hull.rotation.y = Math.atan2(-d.z, d.x) }, STEP = 2.8, LAST = 0.4 + N * STEP, DIP = 0.02
  const keep = (x: number, y: number) => keeper.g.position.set(x, y + 0.125, CD / 2 + 0.085)
  act('locks', stairs, {
    seconds: 11.6,
    cues: [[0.2, () => { sound.note(57, { voice: 'brass', dur: 0.5, vol: 0.12 }); sound.note(64, { voice: 'brass', dur: 0.5, vol: 0.1 }) }], ...[0, 1, 2].flatMap((i): [number, () => void][] => [[0.5 + i * STEP, () => sound.glide(130, 90, { dur: 0.4, type: 'sawtooth', vol: 0.06 })], [2 + i * STEP, () => { sound.hiss({ from: 500, to: 1300, dur: 1, vol: 0.14 }); sound.glide(220 + i * 80, 420 + i * 120, { dur: 1, vol: 0.06 }) }]]), [LAST + 0.7, () => { sound.tune('57:.6 r:.2 64:1.2', { bpm: 160, voice: 'brass', vol: 0.14 }); sparks.burst(base.localToWorld(v3(long, 1.6, 0)), { n: 30 }) }]],
    play(t) {
      const step = Math.min(N - 1, Math.floor(Math.max(0, t - 0.4) / STEP)), s = t - 0.4 - step * STEP, back = t > 11.15, rise = ramp(s, 1.6, 2.5)
      if (t < 0.4 || back) pose(route, 0, lev[0] - DIP); else if (t > LAST) pose(out, ramp(t, LAST + 0.3, 11), lev[N] - DIP); else if (!step) pose(route, ramp(s, 0.1, 1.35), lerp(lev[0], lev[1], rise) - DIP); else { hull.position.set(CW * (step - 0.5 + ramp(s, 0.3, 1.25)), lerp(lev[step], lev[step + 1], rise) - DIP, 0); hull.rotation.y = 0 }
      hull.position.y += 0.01 * Math.sin(t * 3); hull.scale.setScalar(Math.max(0.01, back ? ramp(t, 11.2, 11.55) : 1 - ramp(t, 10.75, 11.1))); captain.armR.rotation.z = 2.5 * hold(t, LAST + 0.5, LAST + 0.8, 10.6, 10.9)
      basins.forEach((w, i) => { const a = 0.4 + i * STEP; w.scale.y = lerp(lev[i], lev[i + 1], ramp(t, a + 1.6, a + 2.5) * (1 - ramp(t, 10.9, 11.5))) })
      gates.forEach((leaves, i) => { const a = 0.4 + i * STEP, open = i < N ? hold(t, a, a + 0.35, a + 1.2, a + 1.55) : hold(t, LAST, LAST + 0.35, 10.2, 10.55); leaves.forEach(({ g, q }) => (g.rotation.y = q * (0.14 + 1.36 * open))) })
      // The lock keeper walks along on the wall, one room at a time, and turns the crank.
      const kx = 0.4 + step * STEP, up = t < 0.4 || t > 11.1 ? 0 : step ? lerp(step - 1, step, ramp(t, kx, kx + 0.6)) : 0, home = 1 - ramp(t, 10.4, 11.1), at = up * home; keep(0.24 + CW * at, lev[Math.min(N, Math.floor(at + 0.2) + 1)])
      const crank = hold(s, 1.5, 1.7, 2.4, 2.6) * (t > 0.4 && t < LAST ? 1 : 0); keeper.armL.rotation.x = keeper.armR.rotation.x = -1.4 * crank + 0.5 * crank * Math.sin(t * 14); keeper.walk(t * 9, Math.abs(at % 1) > 0.02 && Math.abs(at % 1) < 0.98 ? 0.5 : 0); if (crank) keeper.armL.rotation.x = keeper.armR.rotation.x = -1.4 * crank + 0.5 * crank * Math.sin(t * 14)
    },
    idle(t) { pose(route, 0, lev[0] - DIP + 0.01 * Math.sin(t * 1.6)) },
    focus: 0.1, look: [CW * 1.4, 0.7, 0], photo: 5.6,
  })
}
