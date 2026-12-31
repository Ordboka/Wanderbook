import * as T from 'three'
import { TAU, boing, dice, hold, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, crowd, ground as sheetOf } from '@/engine/stagecraft'
import { dots } from '@/engine/letters'
import { ground } from '../ground'
import { NAME, county, hand, hush, over, repaint } from '../stage'
import { WARM } from '../models'

export const title = 'Out of steam'

/** Prins August, 1856: a tall chimney, two big wheels on each side and a small one, and hardly anything to stand behind when it rains. Looks along +x. */
function engine(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), green = '#2f6b4a', dark = '#23262e', brass = '#e0b04a', red = '#b8372c'
  kit.box(g, red, 0.86, 0.045, 0.2, 0.02, 0.17, 0); kit.box(g, dark, 0.8, 0.02, 0.27, 0, 0.21, 0); kit.box(g, red, 0.03, 0.07, 0.3, 0.46, 0.15, 0); for (const s of [-1, 1]) kit.ball(g, dark, 0.032, 0.49, 0.185, s * 0.1)
  const boiler = kit.disk(g, green, 0.115, 0.56, -0.16, 0.345, 0, 0.115, 20); boiler.rotation.z = -Math.PI / 2; const box = kit.disk(g, dark, 0.12, 0.12, 0.33, 0.345, 0, 0.12, 20); box.rotation.z = -Math.PI / 2; kit.ball(g, dark, 0.1, 0.45, 0.345, 0, 0.1, 0.1).scale.x *= 0.25
  for (const x of [-0.14, 0.02, 0.18, 0.32]) { const r = kit.ring(g, brass, 0.117, 0.008, x, 0.345, 0); r.rotation.y = Math.PI / 2 }
  kit.box(g, green, 0.2, 0.26, 0.25, -0.24, 0.2, 0); kit.disk(g, brass, 0.07, 0.1, -0.24, 0.45, 0, 0.06, 16); kit.ball(g, brass, 0.06, -0.24, 0.55, 0, 0.045)
  kit.disk(g, dark, 0.045, 0.3, 0.38, 0.45, 0, 0.05, 14); kit.disk(g, brass, 0.062, 0.03, 0.38, 0.74, 0, 0.066, 14); kit.disk(g, brass, 0.03, 0.05, 0.08, 0.45, 0, 0.025, 10)
  kit.ball(g, kit.lit('#ffe9a8'), 0.032, 0.47, 0.25, 0); kit.box(g, green, 0.02, 0.2, 0.27, -0.36, 0.42, 0); for (const s of [-1, 1]) { kit.disk(g, '#aacfe0', 0.04, 0.024, -0.348, 0.53, s * 0.07, 0.04, 14).rotation.z = Math.PI / 2; kit.box(g, green, 0.14, 0.12, 0.012, -0.44, 0.2, s * 0.13) }
  const fire = kit.box(g, kit.lit('#ff8a2e'), 0.014, 0.1, 0.1, -0.353, 0.27, 0)
  const wheels: T.Group[] = [], rods: T.Group[] = []
  for (const s of [-1, 1]) { for (const [x, r] of [[0.33, 0.09], [0.06, 0.14], [-0.22, 0.14]] as const) { const w = kit.live(g, x, r + 0.005, s * 0.125); kit.ring(w, red, r - 0.014, 0.014); kit.ball(w, brass, 0.022, 0, 0, s * 0.01); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; kit.rod(w, red, [0, 0, 0], [Math.cos(a) * (r - 0.014), Math.sin(a) * (r - 0.014), 0], 0.007) } wheels.push(w) } const rod = kit.live(g, 0, 0, s * 0.155); kit.box(rod, '#c9ced6', 0.32, 0.02, 0.012, 0, -0.01, 0); rods.push(rod) }
  // The coal comes along behind.
  const t = kit.live(g, -0.84, 0, 0); kit.box(t, red, 0.46, 0.045, 0.2, 0, 0.15, 0); kit.box(t, green, 0.44, 0.17, 0.26, -0.01, 0.19, 0); kit.box(t, brass, 0.445, 0.012, 0.265, -0.01, 0.35, 0); for (let i = 0; i < 12; i++) kit.ball(t, i % 3 ? '#23232b' : '#34343f', 0.045, -0.17 + dice(i) * 0.3, 0.37, (dice(i, 2) - 0.5) * 0.17); for (const x of [-0.14, 0.13]) for (const s of [-1, 1]) { const w = kit.live(t, x, 0.085, s * 0.125); kit.ring(w, red, 0.07, 0.014); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(w, red, [0, 0, 0], [Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0], 0.007) } wheels.push(w) }
  kit.box(g, dark, 0.26, 0.02, 0.22, -0.5, 0.19, 0)
  return Object.assign(g, { wheels, rods, fire, mouth: V(0.38, 0.8, 0) })
}
/** The kind of carriage people had in those days: three doors on each side, and a light in it. */
function carriage(kit: Kit, p: T.Object3D) {
  const g = kit.live(p); kit.box(g, '#2a2730', 0.84, 0.04, 0.2, 0, 0.14, 0); kit.box(g, '#8a5a34', 0.84, 0.13, 0.27, 0, 0.18, 0); kit.box(g, '#e4c67c', 0.84, 0.15, 0.27, 0, 0.31, 0); const roof = kit.disk(g, '#dbe6f6', 0.15, 0.88, -0.44, 0.455, 0, 0.15, 16); roof.rotation.z = -Math.PI / 2; roof.scale.set(0.35, 1, 1)
  for (let i = 0; i < 6; i++) kit.box(g, kit.lit(WARM), 0.085, 0.1, 0.276, -0.35 + i * 0.14, 0.335, 0); for (const x of [-0.14, 0.14]) kit.box(g, '#5e3d24', 0.01, 0.28, 0.276, x, 0.18, 0)
  const wheels = [-0.27, 0.27].flatMap((x) => [-1, 1].map((s) => { const w = kit.live(g, x, 0.085, s * 0.125); kit.ring(w, '#4a3a34', 0.07, 0.014); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.rod(w, '#4a3a34', [0, 0, 0], [Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0], 0.007) } return w })); return Object.assign(g, { wheels })
}

export default defineFinale({
  text: 'The engine Prins August came from England in 1856 and stopped work fifty years later. For its hundredth birthday it was mended, and it is now one of the oldest engines in the world that can still run. The railway museum in Gävle lets it out now and then.',
  source: 'https://sv.wikipedia.org/wiki/Prins_August_(lok)',

  // The oldest engine of the museum steams out of Gävle and along the real coast to Hudiksvall, and leaves a long cloud over the shore. The wind from the land rolls the cloud out on the dark sea, and there it lies down as the name. But the engine is not young: there is steam for all letters but one, and for that the driver has to help.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, land = ground(), way = land.way('kust'); hush(stage); const foot = over()
    const GO = 2.7, DRY = 8.6, ROLL = 7.9, PIPE = 12.1, WHOLE = 14.2, END = 17.8, BIG = 1.12, WIDE = 10
    // Out of Gävle and up along the coast, seen from the sea. What comes in from there with snow has the evening off.
    const track = (d: number) => { const a = way.at(d); return V(a.x, a.y + 0.045, a.z) }, FROM = 2.3, TO = 13.6; for (const o of stage.target('snow').children) if (o.position.x > 1.3) away(root, o)
    // Letters of steam on the water outside the coast.
    const MIDZ = 0.2, sheet = sheetOf(stage, NAME, { at: [8.35, 0.16, MIDZ], wide: WIDE, lean: 1, yaw: 90 }), last = NAME.length - 1
    // The real line, with rails that carry an engine of this size.
    const line: T.Vector3[] = []; for (let d = 0.1; d < TO + 0.9; d += 0.14) { const p = track(d), n = track(d + 0.14), w = n.clone().sub(p).normalize(), tie = kit.box(root, '#5b4a45', 0.05, 0.02, 0.36, p.x, p.y - 0.022, p.z); line.push(p); tie.rotation.y = Math.atan2(-w.z, w.x); for (const s of [-0.13, 0.13]) kit.rod(root, '#9aa3b8', [p.x - w.z * s, p.y - 0.004, p.z + w.x * s], [n.x - w.z * s, n.y - 0.004, n.z + w.x * s], 0.011) }
    const c = county(stage), stops = [FROM - 0.4, TO - 0.2].map(track); c.aside(({ x, z }) => (line.some((p) => Math.hypot(p.x - x, p.z - z) < 0.42) || stops.some((p) => x > p.x && x < p.x + 1.6 && Math.abs(z - p.z) < 1.5) ? 0.3 : -1)); const u0 = repaint(stage, c, 'gavleborg steam', {}, {})
    const loco = engine(kit, root), wagon = carriage(kit, root); for (const o of [loco, wagon]) o.scale.setScalar(BIG)
    const crewOf = kit.live(loco, 0, 0.21, 0), driver = hand(kit, crewOf, 6, '#2f3f66'), stoker = hand(kit, crewOf, 3, '#8a4a3a'); driver.scale.setScalar(0.7); stoker.scale.setScalar(0.62)
    const shovel = kit.live(stoker.r, 0.0, -0.17, 0); kit.rod(shovel, '#8a6a4c', [0, 0.1, 0], [0, -0.2, 0], 0.012); kit.box(shovel, '#6d7480', 0.11, 0.12, 0.02, 0, -0.3, 0); const coal = kit.live(shovel, 0, -0.27, 0.03); for (let i = 0; i < 4; i++) kit.ball(coal, '#23232b', 0.032, (i % 2 - 0.5) * 0.05, (i >> 1) * 0.045 - 0.02, 0.01)
    const pipe = kit.live(driver.r, -0.02, -0.19, 0.0); kit.tube(pipe, '#5a3422', [[0, 0, 0.0], [0, -0.05, 0.03], [0, -0.1, 0.02]], 0.014); kit.disk(pipe, '#5a3422', 0.036, 0.06, 0, -0.02, -0.03, 0.034, 10).rotation.x = Math.PI / 2; const ember = kit.ball(pipe, kit.lit('#ff9a3a'), 0.022, 0, -0.02, 0.025); void ember
    // On the platform they have been waiting for a while.
    const guests = [0, 1, 2, 3].map((i) => { const at = track(TO - 0.2 + i * 0.24), d = hand(kit, root, i + 1, ['#b8433a', '#d99a35', '#4c7d62', '#7d5a93', '#3f6fa3'][i]); d.scale.setScalar(i === 2 ? 0.55 : 0.72); d.position.set(at.x + 0.5, foot(at.x + 0.5, at.z), at.z); return d })

    // How far it is, and when. It runs well, then not so well, then not at all.
    const run = (t: number) => FROM + (TO - FROM) * (() => { const k = part(t, GO, DRY); return k < 0.12 ? (k * k) / 0.24 / 0.86 : k < 0.84 ? (k - 0.06) / 0.86 : (0.78 + (k - 0.84) - ((k - 0.84) ** 2) / 0.32) / 0.86 })(), chimney = (t: number) => { const p = track(run(t)); return V(p.x, p.y + 0.8 * BIG, p.z - 0.4 * BIG) }
    const puffs = dots(sheet.strokes, 0.052).map((d, i) => { const to = sheet.put(d.x, d.y), big = d.letter === last, letterAt = d.letter; return { to, letterAt, i, big, r: 0.105 + 0.04 * dice(i, 2), off: V((dice(i, 3) - 0.5) * 0.07, (dice(i, 4) - 0.5) * 0.05, (dice(i, 5) - 0.5) * 0.07) } })
    // A puff leaves the chimney just where the engine passes its place in the name, so that the wind can take all of them straight out at once.
    const lag = puffs.filter((p) => p.big).length, born = (() => { let n = 0; return puffs.map((p) => { if (p.big) return PIPE + 0.35 + (n++ / lag) * 1.15; let s = GO + 0.15; while (s < DRY - 1 && chimney(s).z > p.to.z) s += 0.03; return s + 0.25 * dice(p.i, 7) }) })()
    const steam = crowd(root, new T.IcosahedronGeometry(1, 2), puffs.length, new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#b9a3b6', emissiveIntensity: 0.42, roughness: 1 })), wisps = crowd(root, new T.IcosahedronGeometry(1, 1), 40, new T.MeshStandardMaterial({ color: '#f4eef4', emissive: '#a08fa8', emissiveIntensity: 0.3, roughness: 1, transparent: true, opacity: 0.75, depthWrite: false })), q = new T.Quaternion(), p = V(), w = V(), mouth = V()
    /** Beats of the engine: one for every quarter turn of the wheels. */
    const chuffs: number[] = []; for (let t = GO, d = 0; t < DRY; t += 0.01) { const x = run(t) - FROM; if (x > d) { chuffs.push(t); d += 0.29 } }
    const off = (d: number, back: number, up: number): [number, number, number] => { const a = track(d); return [a.x, a.y + up, a.z + back] }
    const SEA: [number, number, number] = [7.1, 0.2, MIDZ - 0.6]
    return {
      seconds: END,
      cues: [
        ...[0.4, 1.1, 1.8].map((t): Cue => [t + 0.3, () => { sound.hiss({ from: 1900, to: 700, dur: 0.16, vol: 0.14 }); sound.note(40, { voice: 'wood', dur: 0.1, vol: 0.12 }) }]), [GO - 0.5, () => { for (const n of [76, 79, 83]) sound.note(n, { voice: 'organ', dur: 0.55, vol: 0.07 }); sound.hiss({ from: 2600, to: 3200, dur: 0.6, vol: 0.12 }) }],
        ...chuffs.map((t, i): Cue => [t, () => { sound.hiss({ from: i % 4 ? 520 : 760, to: 210, dur: 0.16, vol: i % 4 ? 0.13 : 0.22 }) }]),
        ...[[48, 64], [52, 67], [55, 72], [53, 69], [57, 72], [60, 76]].map((c, i): Cue => [GO + 0.25 + i * 0.86, () => { for (const n of c) sound.note(n, { voice: 'organ', dur: 0.8, vol: 0.065 }) }]),
        [ROLL, () => { sound.hiss({ from: 300, to: 1500, dur: 1.5, vol: 0.2 }); for (const [k, n] of [59, 62, 67, 71, 74, 79].entries()) sound.note(n, { voice: 'organ', dur: 1.6 - k * 0.1, vol: 0.05, delay: k * 0.12 }) }],
        [DRY - 0.5, () => sound.glide(340, 120, { dur: 1.1, vol: 0.07 })], [DRY + 0.3, () => { sound.hiss({ from: 1400, to: 300, dur: 0.5, vol: 0.13 }) }], [DRY + 2.15, () => sound.tune('55:.5 54:1', { bpm: 160, voice: 'brass', vol: 0.06 })], [PIPE - 0.1, () => sound.hiss({ from: 700, to: 1600, dur: 0.4, vol: 0.07 })],
        [PIPE + 0.35, () => { sound.glide(150, 420, { dur: 1.2, vol: 0.06 }); sound.hiss({ from: 400, to: 1500, dur: 1.4, vol: 0.2 }) }], [WHOLE, () => { perform('staffan', 'bandy'); for (const d of [0, 0.32]) for (const n of [76, 79, 83, 88]) sound.note(n, { voice: 'organ', dur: d ? 0.9 : 0.2, vol: 0.06, delay: d }); sparks.burst(track(TO).add(V(0, 0.7, -0.1)), { n: 16, colors: ['#ffffff'], up: 1.2, speed: 0.5, size: 0.05 }) }], chord(sound, WHOLE + 0.35, [48, 55, 60, 64, 67, 72], { dur: 2.6 }),
      ],
      shots: [
        { at: 0, turn: 74, pitch: 17, near: 0.1, target: off(FROM, 0.35, 0.42) }, { at: GO - 0.2, turn: 78, pitch: 15, near: 0.11, target: off(FROM, 0.2, 0.45) }, { at: GO + 1.6, turn: 80, pitch: 24, near: 0.26, target: [6, 0.6, 2.4] }, { at: ROLL - 0.6, turn: 82, pitch: 37, near: 0.35, target: SEA }, { at: DRY + 1.4, turn: 82, pitch: 41, near: 0.35, target: SEA },
        { at: DRY + 2.3, turn: 94, pitch: 24, near: 0.09, target: off(TO, 0.3, 0.42) }, { at: PIPE - 0.3, turn: 98, pitch: 20, near: 0.06, target: off(TO, 0.36, 0.55) }, { at: PIPE + 0.6, turn: 96, pitch: 20, near: 0.065, target: off(TO, 0.36, 0.62) }, { at: WHOLE + 0.2, turn: 82, pitch: 41, near: 0.35, target: SEA }, { at: END, turn: 82, pitch: 39, near: 0.4, target: SEA },
      ],
      light: (t) => ({ night: 0.62 * hold(t, 0, 0.5, END - 0.7, END), sky: ['#1c2350', '#d9735f'], sun: '#ff9d74', much: hold(t, 0, 0.5, END - 0.7, END) }),
      play(t) {
        u0.now.value = t; u0.there.value = hold(t, 0, 0.3, END - 0.3, END); const d = run(t), roll = d - FROM, at = (o: T.Object3D, dist: number) => { p.copy(track(dist)); w.copy(track(dist + 0.12)).sub(track(dist - 0.12)); o.position.copy(p); o.rotation.set(0, Math.atan2(-w.z, w.x), Math.atan2(w.y, Math.hypot(w.x, w.z)), 'YXZ') }
        at(loco, d); at(wagon, d - 1.68 * BIG); const work = t > GO && t < DRY ? 1 : 0; loco.position.y += 0.006 * Math.sin(roll * 22) * work
        loco.wheels.forEach((o, i) => { const r = [0.09, 0.14, 0.14][i % 3] ?? 0.07; o.rotation.z = -roll / BIG / (i < 6 ? r : 0.07) }); wagon.wheels.forEach((o) => (o.rotation.z = -roll / BIG / 0.07))
        loco.rods.forEach((o, i) => { const u = -roll / BIG / 0.14 + i * 1.57; o.position.set(-0.08 + Math.cos(u) * 0.075, 0.145 + Math.sin(u) * 0.075, o.position.z) }); const shiver = 0.012 * boing(t, DRY + 0.3, 30, 5); loco.rotation.z += shiver
        // Coal for as long as there is any, then a look into the firebox, then the pipe.
        const shift = part(t % 0.7, 0, 0.7), busy = 1 - ramp(t, DRY - 0.4, DRY), toss = Math.sin(shift * TAU) * busy; stoker.position.set(-0.57, 0, -0.055); stoker.rotation.y = lerp(1.57 + (toss > 0 ? 0 : 2.4 * -toss), 0.55, 1 - busy); stoker.r.rotation.x = -0.9 - 0.45 * toss; stoker.l.rotation.x = -0.8 - 0.35 * toss - 1.9 * hold(t, WHOLE, WHOLE + 0.2, END - 0.8, END - 0.4) * Math.abs(Math.sin(t * 7)); coal.visible = shift > 0.55 && busy > 0.5
        const light = ramp(t, PIPE - 0.7, PIPE - 0.2), blow = hold(t, PIPE + 0.2, PIPE + 0.35, WHOLE - 0.2, WHOLE), shrug = hold(t, DRY + 2, DRY + 2.15, DRY + 2.45, DRY + 2.65)
        driver.position.set(-0.45, 0.02 * blow, 0.075); driver.rotation.set(-0.35 * blow, lerp(1.57, 0.35, ramp(t, DRY + 0.3, DRY + 0.7)), 0, 'YXZ'); pipe.visible = t > PIPE - 0.75; driver.r.rotation.x = -0.5 * (1 - light) - 2.25 * light + 0.35 * blow; driver.r.rotation.z = -0.42 * light + 0.9 * shrug; driver.l.rotation.x = -0.7 * (1 - light); driver.l.rotation.z = -0.9 * shrug
        loco.fire.visible = t < DRY - 0.2 && Math.sin(t * 23) > -0.8
        loco.updateMatrixWorld(true); crewOf.localToWorld(mouth.set(-0.43, 0.32, 0.18)); const inv = root.matrixWorld.clone().invert(); mouth.applyMatrix4(inv)
        // Up from the chimney, along the shore as a cloud, and out: low over the ice at the edge and then flat on the water.
        puffs.forEach(({ to, r, off: jit, i, big }, k) => {
          const s = born[k], u = part(t, s, s + (big ? 1.0 : 0.9)); if (u <= 0) return steam.put(k, to, q, 0)
          p.copy(big ? mouth : chimney(s)); const e = 1 - (1 - u) ** 2.2, live = 0.02 * Math.sin(t * 1.7 + i * 0.9)
          if (big) p.set(lerp(p.x, to.x, smooth(u)), lerp(p.y, to.y, smooth(u)) + 0.7 * Math.sin(u * Math.PI), lerp(p.z, to.z, e))
          else { const o = smooth(part(t, ROLL + 0.35 * dice(i, 8), ROLL + 1.35 + 0.35 * dice(i, 9))); p.x += (dice(i, 11) - 0.35) * 0.55 * e; p.y += (0.25 + 0.5 * dice(i, 12)) * e; p.z += (dice(i, 13) - 0.3) * 0.5 * e; p.set(lerp(p.x, to.x, o), lerp(p.y, to.y, o ** 1.6), lerp(p.z, to.z, o)) }
          steam.put(k, p.set(p.x + jit.x, p.y + jit.y + live, p.z + jit.z), q, r * lerp(big ? 0.22 : 0.3, 1, u) * (1 + 0.09 * Math.sin(t * 2.1 + i * 1.3)) * pop(Math.min(1, u * 5 + 0.3)))
        }); steam.send()
        // And a little that belongs to no letter.
        for (let i = 0; i < wisps.n; i++) {
          const sad = i > 35, every = 1.15, s = sad ? DRY + 0.25 + (i - 36) * 0.12 : Math.floor((t - (i / 36) * every) / every) * every + (i / 36) * every, age = t - s, u = age / (sad ? 0.9 : every), from = sad ? s : Math.min(s, DRY)
          if (s < 0 || u < 0 || u > 1 || (!sad && s > DRY)) { wisps.put(i, V(0, -5, 0), q, 0); continue }
          const low = i % 3 === 0 && !sad, c = chimney(from); if (low) c.y -= 0.72 * BIG; p.set(c.x + (low ? (i % 2 ? 0.45 : -0.4) * u : 0), c.y + (low ? 0.05 : sad ? 0.3 : 0.55) * u, c.z + (sad ? 0 : 0.25) * u + (dice(i, 1) - 0.5) * 0.15 * u); wisps.put(i, p, q, (sad ? 0.05 : 0.035 + 0.07 * u) * Math.sin(Math.min(1, u * 1.1) * Math.PI) * 1.5)
        } wisps.send()
        guests.forEach((g, i) => { const joy = hold(t, WHOLE, WHOLE + 0.2, END - 0.7, END - 0.3); g.rotation.y = Math.PI / 2 + lerp(-2.3, 0.3, ramp(t, WHOLE - 0.2, WHOLE + 0.2)); g.r.rotation.x = -2.8 * joy - 0.3; g.r.rotation.z = 0.4 * Math.sin(t * 11 + i) * joy; g.position.y = foot(g.position.x, g.position.z) + 0.07 * joy * Math.abs(Math.sin(t * 8 + i)) })
      },
    }
  },
})
