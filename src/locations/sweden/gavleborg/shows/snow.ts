import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { ground } from '../ground'
import { NAME, hand, hush, inside, step } from '../stage'

export const title = 'The plough comes back'

/** A lorry with a plough in front, 0.62 long, looking along +x. */
function lorry(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), orange = '#f08a24', dark = '#2a2730'
  kit.box(g, dark, 0.56, 0.045, 0.13, -0.03, 0.045, 0); kit.box(g, orange, 0.16, 0.17, 0.17, 0.14, 0.08, 0); kit.box(g, '#2c3a55', 0.02, 0.07, 0.15, 0.215, 0.155, 0); for (const s of [-1, 1]) kit.box(g, '#2c3a55', 0.08, 0.06, 0.01, 0.15, 0.16, s * 0.083)
  kit.cut(g, orange, [[-0.31, 0.09], [0.04, 0.09], [0.04, 0.2], [-0.34, 0.2]], 0.17); kit.box(g, '#b98a58', 0.3, 0.02, 0.13, -0.145, 0.195, 0)
  for (const x of [0.15, -0.12, -0.23]) for (const s of [-1, 1]) { const w = kit.disk(g, dark, 0.05, 0.04, x, 0.05, s * 0.07 - 0.02, 0.05, 12); w.rotation.x = Math.PI / 2 }
  for (const s of [-1, 1]) { kit.ball(g, kit.lit('#fff3c8'), 0.018, 0.228, 0.1, s * 0.06); kit.rod(g, '#e8e4da', [0.225, 0.12, s * 0.088], [0.26, 0.24, s * 0.1], 0.006) }
  const blade = kit.live(g, 0.31, 0.03, 0), curve = kit.cut(blade, '#ffc23c', [[0.0, 0], [0.02, 0], [0.015, 0.05], [0.045, 0.13], [0.025, 0.135], [-0.005, 0.06]], 0.32); void curve; kit.box(blade, dark, 0.025, 0.014, 0.32, 0.005, -0.004, 0); kit.rod(g, dark, [0.2, 0.06, 0], [0.31, 0.08, 0], 0.02)
  const lamp = kit.live(g, 0.12, 0.27, 0); kit.box(lamp, kit.lit('#ffae2a'), 0.05, 0.03, 0.13); const glow = kit.halo(g, '#ff9a20', 1.1, 0.12, 0.3, 0, { strength: 0.9, always: true }), beam = kit.halo(g, '#ffe9ae', 0.9, 0.5, 0.08, 0, { strength: 0.5, always: true })
  return Object.assign(g, { blade, lamp, glow, beam })
}

export default defineFinale({
  text: 'The snow around Gävle in December 1998 was one of the worst falls ever recorded in Sweden: 131 centimetres deep in the town, and 132 in Hedesunda, to the south. At the same moment parts of the coast farther north had bare ground.',
  source: 'https://www.smhi.se/kunskapsbanken/meteorologi/omfattande-snofall/snofallet-i-gavle-4-7-december-1998',

  // Everything is under the snow. One man digs out his car, three ploughs clear the name, and just as he has finished one of them comes round the corner.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(); hush(stage)
    const GO = 3.4, NAMED = 11.6, FREE = 12.6, HIT = 14, END = 18.4, AT: [number, number] = [-3.6, 1.2], WIDE = 16.4
    // ---------- a metre and a bit, on everything ----------
    const deep = (x: number, z: number) => { let h = 0, dry = 0; for (let i = 0; i < 9; i++) { const u = x + ((i % 3) - 1) * 0.9, v = z + (Math.floor(i / 3) - 1) * 0.9, f = land.floor(u, v); h += Math.max(0, f); dry += land.out(u, v) > land.rim || f > -0.05 ? 1 : 0 } return (h / 9 + 0.62) * smooth(part(dry / 9, 0.1, 0.75)) - 0.12 }
    const STEP = 0.42, N = Math.ceil(19 / STEP), cache = new Map<string, number>(), H = (x: number, z: number) => { const k = `${x.toFixed(2)},${z.toFixed(2)}`; let v = cache.get(k); if (v === undefined) cache.set(k, (v = deep(x, z))); return v }
    /** The snow as it is drawn: two triangles to a square. */
    const top = (x: number, z: number) => { const i = Math.floor(x / STEP), j = Math.floor(z / STEP), a = x / STEP - i, b = z / STEP - j, h = (u: number, v: number) => H((i + u) * STEP, (j + v) * STEP); return a + b < 1 ? h(0, 0) + a * (h(1, 0) - h(0, 0)) + b * (h(0, 1) - h(0, 0)) : h(1, 1) + (1 - a) * (h(0, 1) - h(1, 1)) + (1 - b) * (h(1, 0) - h(1, 1)) }
    const cake = kit.live(root); {
      const pos: number[] = [], ix: number[] = [], id = new Map<string, number>(), vert = (i: number, j: number) => { const k = `${i},${j}`; let n = id.get(k); if (n === undefined) { const x = i * STEP, z = j * STEP, q = inside(x, z); n = pos.length / 3; pos.push(x * q, H(x * q, z * q), z * q); id.set(k, n) } return n }
      for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) if ([0, 1].some((u) => [0, 1].some((v) => inside((i + u) * STEP, (j + v) * STEP) === 1))) { const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1); ix.push(a, c, b, b, c, d) }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); g.computeVertexNormals()
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#dfe9f8', roughness: 0.92 })); m.userData.keep = m.userData.ghost = true; m.receiveShadow = true; m.frustumCulled = false; cake.add(m)
      const n = 120, side: number[] = [], sx: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * 18.85 * 0.82, z = Math.sin(a) * 18.85; side.push(x, H(x, z), z, x, -0.3, z); if (i < n) sx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3) }
      const w = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(side, 3)).setIndex(sx); w.computeVertexNormals(); const wall = new T.Mesh(w, new T.MeshStandardMaterial({ color: '#c3d3ea', side: T.DoubleSide })); wall.userData.keep = wall.userData.ghost = true; cake.add(wall)
    }

    // ---------- the name, down to the tarmac ----------
    const sheet = onLand(stage, NAME, top, { at: AT, wide: WIDE }), S = sheet.size, put = (x: number, y: number, z = 0, out = V()) => sheet.put(x, y, z, out), long = (s: { long: number }) => s.long > 0.1
    // One plough takes GÄV, one LEB, one ORG. The dots of the Ä are too small for a lorry.
    const teams = [[0, 1, 2], [3, 4, 5], [6, 7, 8]].map((own, i) => { const strokes = sheet.strokes.filter((s) => own.includes(s.letter) && long(s)), way = pen(strokes, 0), white = band(root, strokes, way.starts, new T.MeshStandardMaterial({ color: '#f7fbff', roughness: 0.9 }), { half: 0.135, z: 0.022, put, step: 0.04 }), road = band(root, strokes, way.starts, new T.MeshStandardMaterial({ color: '#39435a', roughness: 0.75 }), { half: 0.092, z: 0.034, put, step: 0.04 }); return { way, white, road, truck: lorry(kit, root), i } })
    // Banks on both sides, lumpy as they are.
    const lumps = teams.flatMap(({ way, i }) => { const n = Math.floor(way.long / 0.045); return Array.from({ length: n * 2 }, (_, k) => { const d = (Math.floor(k / 2) + 0.5) * 0.045, s = k % 2 ? 1 : -1; if (!way.down(d)) return null; const p = way.at(d), w = way.way(d), c = V(p.x - w.y * 0.13 * s, p.y + w.x * 0.13 * s, 0); if (sheet.strokes.some((q) => { for (let u = 0; u <= 30; u++) { const e = q.at(u / 30); if (Math.hypot(e.x - c.x, e.y - c.y) < 0.105) return true } return false })) return null; return { p: put(c.x, c.y, 0.01), d, i, r: 0.075 + 0.05 * dice(k, i) } }).filter((l) => !!l) })
    const bank = crowd(root, new T.IcosahedronGeometry(1, 1), lumps.length, new T.MeshStandardMaterial({ color: '#f2f7ff', roughness: 0.95 })), dotLumps = sheet.strokes.filter((s) => !long(s)).map((s) => s.at(0.5))
    const diggers = dotLumps.map((d, i) => { const at = put(d.x, d.y, 0.03), hole = kit.live(root, at.x, at.y, at.z), m = kit.disk(hole, '#39435a', 0.092 * S, 0.012, 0, 0.0, 0, 0.092 * S, 20), rimmed = kit.live(hole); m.userData.keep = true; for (let k = 0; k < 13; k++) { const a = (k / 13) * Math.PI * 2; kit.ball(rimmed, '#f2f7ff', 0.075 + 0.03 * dice(k, i), Math.cos(a) * 0.13 * S, 0, Math.sin(a) * 0.13 * S) } const d2 = hand(kit, root, i ? 5 : 2, i ? '#c96f43' : '#4c7d62'); spade(d2); d2.scale.setScalar(0.85); return { hole, d: d2, at } })
    function spade(d: ReturnType<typeof hand>) { kit.rod(d.r, '#8a6a4c', [0, 0.1, 0.02], [0, -0.26, 0.02], 0.012); kit.box(d.r, '#c8402f', 0.13, 0.14, 0.018, 0, -0.38, 0.02) }

    // ---------- the man and his car, in the crook of the last G ----------
    const G = sheet.strokes.at(-1)!, tongue = G.at(1), car = put(tongue.x - 0.17, tongue.y - 0.02, 0), auto = kit.live(root, car.x, car.y, car.z), shell = kit.live(auto); { const c = kit.car(shell, '#d8402f'); c.scale.setScalar(1.05); kit.rod(shell, '#2a2730', [-0.18, 0.2, 0.09], [-0.26, 0.42, 0.09], 0.006); kit.ball(shell, '#ffd23c', 0.022, -0.26, 0.43, 0.09) }
    const heap = kit.live(auto), HEAP: [number, number, number, number][] = Array.from({ length: 34 }, (_, i) => [(dice(i, 1) - 0.5) * 0.56, 0.02 + 0.26 * dice(i, 2) * (1 - Math.abs(dice(i, 1) - 0.5)), (dice(i, 3) - 0.5) * 0.36, 0.09 + 0.06 * dice(i, 4)]), clods = HEAP.map(([x, y, z, r]) => { const b = kit.live(heap, x, y, z); kit.ball(b, '#f4f8ff', r, 0, 0, 0, r * 0.85); return b })
    const man = hand(kit, root, 0, '#2f6fb5'); spade(man); man.scale.setScalar(1.05); const flying = Array.from({ length: 5 }, (_, i) => { const b = kit.live(root); kit.ball(b, '#ffffff', 0.05 + 0.02 * (i % 2)); return b })
    const flakes = crowd(root, new T.IcosahedronGeometry(0.032, 0), 420, new T.MeshBasicMaterial({ color: '#ffffff' })), q0 = new T.Quaternion(), q = new T.Quaternion(), p = V(), w = V()
    const LAST = teams[2].way.long, drive = (i: number, t: number) => { const { way } = teams[i], a = GO + 0.5 * i; return i < 2 ? way.long * pace(t, a, NAMED - 0.5 + 0.3 * i) : (LAST - 0.36) * pace(t, a, NAMED + 0.3) + 0.36 * ramp(t, HIT - 0.55, HIT + 0.1) }
    const DIG = 0.62, digs = [...Array.from({ length: 5 }, (_, i) => 0.35 + i * DIG), ...Array.from({ length: 4 }, (_, i) => NAMED - 1.6 + i * 0.6)]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 380, to: 620, dur: 4, vol: 0.09 })], ...digs.map((t): Cue => [t + 0.2, () => { sound.hiss({ from: 1500, to: 700, dur: 0.18, vol: 0.16 }) }]), ...beat(GO - 1.2, 0.5, 18, (i) => sound.note(i % 2 ? 76 : 81, { voice: 'glass', dur: 0.12, vol: 0.022 })),
        ...[0, 1, 2].map((i): Cue => [GO + 0.5 * i - 0.4, () => { sound.glide(58 + i * 8, 92 + i * 8, { dur: 1.6, vol: 0.09, type: 'sawtooth' }); sound.hiss({ from: 300, to: 900, dur: 7, vol: 0.07 }) }]),
        ...beat(GO + 0.2, 0.5, 16, (i) => { sound.note([43, 50, 55, 50, 41, 48, 53, 48][i % 8], { voice: 'organ', dur: 0.42, vol: 0.075 }); if (i % 2) sound.note([67, 71, 74, 79, 65, 69, 72, 77][(i >> 1) % 8], { voice: 'wood', dur: 0.2, vol: 0.09 }) }),
        ...beat(GO + 0.3, 0.3, 26, (i) => { const { way, truck } = teams[i % 3]; if (way.down(drive(i % 3, GO + 0.3 + i * 0.3))) sparks.burst(truck.localToWorld(V(0.34, 0.1, i % 2 ? 0.16 : -0.16)), { n: 8, colors: ['#ffffff', '#dbe6f6'], up: 1.1, speed: 0.8, size: 0.045 }) }),
        [FREE, () => sound.tune('72:.5 76:.5 79:1', { bpm: 230, voice: 'wood', vol: 0.15 })], [FREE + 0.5, () => { sound.note(77, { voice: 'brass', dur: 0.12, vol: 0.06 }); sound.note(77, { voice: 'brass', dur: 0.25, vol: 0.06, delay: 0.18 }) }], [HIT - 0.7, () => sound.glide(60, 110, { dur: 0.7, vol: 0.12, type: 'sawtooth' })],
        [HIT - 0.1, () => { sound.hiss({ from: 900, to: 260, dur: 0.8, vol: 0.4 }); sound.note(36, { voice: 'wood', dur: 0.5, vol: 0.3 }); sparks.burst(car.clone().setY(car.y + 0.2), { n: 70, colors: ['#ffffff', '#e6eefb'], up: 2.1, speed: 1.5, size: 0.06 }) }], [HIT + 0.8, () => sound.tune('55:.5 54:.5 53:.5 52:1.5', { bpm: 170, voice: 'brass', vol: 0.065 })], [HIT + 1.9, () => sound.hiss({ from: 1500, to: 700, dur: 0.18, vol: 0.14 })], [HIT + 2.5, () => sound.hiss({ from: 1500, to: 700, dur: 0.18, vol: 0.14 })], chord(sound, HIT + 2.6, [43, 55, 59, 62, 67], { dur: 1.7 }),
      ],
      shots: [
        { at: 0, turn: 12, pitch: 20, near: 0.1, target: [car.x - 0.1, car.y + 0.2, car.z] }, { at: 2.7, turn: 6, pitch: 18, near: 0.105, target: [car.x - 0.1, car.y + 0.25, car.z] }, { at: GO + 1.7, turn: -6, pitch: 40, near: 0.4, target: [AT[0], 1, AT[1]] }, { at: NAMED - 2.2, turn: -7, pitch: 52, near: 0.5, target: [AT[0], 0.8, AT[1]] }, { at: NAMED - 0.7, turn: -7, pitch: 54, near: 0.5, target: [AT[0], 0.8, AT[1]] },
        { at: FREE - 0.2, turn: -14, pitch: 24, near: 0.115, target: [car.x + 0.15, car.y + 0.2, car.z] }, { at: HIT + 1.3, turn: -8, pitch: 23, near: 0.11, target: [car.x + 0.15, car.y + 0.2, car.z] }, { at: HIT + 2.9, turn: -7, pitch: 54, near: 0.48, target: [AT[0], 0.8, AT[1] + 0.4] }, { at: END, turn: -7, pitch: 53, near: 0.49, target: [AT[0], 0.8, AT[1]] },
      ],
      light: (t) => ({ night: 0.5 * hold(t, 0, 0.5, END - 0.7, END), sky: ['#2a3550', '#8794b4'], sun: '#b9c6e6', much: hold(t, 0, 0.5, END - 0.7, END) }),
      play(t) {
        for (const { way, white, road, truck, i } of teams) {
          const d = drive(i, t), down = way.down(d), moving = t > GO + 0.5 * i && t < NAMED + 0.5; white.shown(d); road.shown(d)
          const nose = Math.max(0, d - 0.17); way.at(d, p); way.at(nose, w); const a = put(p.x, p.y, 0.035), b = put(w.x, w.y, 0.035)
          // They come in from the west side of their first letter, over the snow.
          const come = 1 - ramp(t, GO - 1.5 + 0.5 * i, GO + 0.5 * i), dir = d < 0.17 ? way.way(0.02) : V(a.x - b.x, 0, -(a.z - b.z)); if (d < 0.17) dir.set(dir.x, dir.y, 0)
          const at = d < 0.17 ? put(p.x - dir.x * 0.15, p.y - dir.y * 0.15, 0.035) : a.clone().lerp(b, 0.75), look = V(d < 0.17 ? dir.x : a.x - b.x, 0, d < 0.17 ? -dir.y : a.z - b.z).normalize()
          at.addScaledVector(look, -come * 2.6); if (come > 0) at.y = top(at.x, at.z) + 0.04
          // Two of them are finished, and get out of the way.
          const off = i < 2 ? ramp(t, NAMED - 0.5 + 0.3 * i, NAMED + 1.5) : 0; if (off > 0) { const to = i ? V(-0.35, 0, 1) : V(0.5, 0, -1); look.lerp(to.normalize(), Math.min(1, off * 2.2)).normalize(); at.addScaledVector(look, off * (i ? 2.5 : 1.9)); at.y = top(at.x, at.z) + 0.04 + 0.12 * hop(off, 0.05, 0.3) }
          const ahead = top(at.x + look.x * 0.2, at.z + look.z * 0.2) - top(at.x - look.x * 0.2, at.z - look.z * 0.2); truck.position.copy(at); steer(truck.quaternion, look.setY(ahead / 0.4)); truck.scale.setScalar(1.32); truck.visible = t > GO - 1.5 + 0.5 * i
          truck.blade.position.y = lerp(0.1, 0.02, down && come <= 0 ? 1 : 0); truck.blade.rotation.y = 0.3 * (i % 2 ? -1 : 1); truck.lamp.rotation.y = t * 9; truck.glow.material.opacity = 0.35 + 0.6 * Math.max(0, Math.sin(t * 9 + i * 2)); truck.beam.material.opacity = 0.35; truck.position.y += moving ? 0.008 * Math.sin(t * 31 + i) : 0
        }
        lumps.forEach(({ p: at, d, i, r }, k) => { const u = part(drive(i, t), d, d + 0.12); bank.put(k, at, q0, r * 1.5 * (u > 0 ? pop(u) : 0)) }); bank.send()
        diggers.forEach(({ hole, d, at }, i) => { const s = i ? 1 : -1, k = ramp(t, GO + 1.6, NAMED - 1); hole.visible = k > 0.01; hole.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); d.position.set(at.x + s * 0.46, top(at.x + s * 0.46, at.z) + 0.0, at.z); d.rotation.y = -s * Math.PI / 2; const busy = 1 - ramp(t, NAMED - 1, NAMED - 0.7); d.r.rotation.x = d.l.rotation.x = -0.75 - 0.6 * Math.sin(t * 9 + i) * busy - 1.6 * (1 - busy) * Math.abs(Math.sin(t * 6 + i)) * hold(t, NAMED - 0.7, NAMED - 0.4, END - 1, END) })
        // Shovel by shovel, until it is all gone. And then all of it at once.
        const freed = lerp(0.42 * part(t, 0.4, 3.4), 1, part(t, GO + 1, FREE - 0.4)), again = t > HIT - 0.12
        clods.forEach((b, i) => { const [x, y, z] = HEAP[i], order = (1 - y / 0.28) * 0.75 + 0.25 * dice(i, 7); if (!again) { b.position.set(x, y, z); b.scale.setScalar(Math.max(0.01, 1 - part(freed, order * 0.85, order * 0.85 + 0.15))) } else { const k = part(t, HIT - 0.12, HIT + 0.18 + 0.25 * dice(i, 5)); b.position.set(lerp(0.85, x * 1.25, k), y * 1.25 + 0.45 * hop(k, 0, 1), z * 1.2); b.scale.setScalar(1.35 * Math.max(0.01, Math.min(1, k * 4))) } })
        shell.rotation.z = again ? 0.05 * boing(t, HIT, 22, 5) : 0
        const proud = hold(t, FREE - 0.1, FREE + 0.2, HIT - 0.3, HIT), stare = hold(t, HIT, HIT + 0.1, HIT + 1.5, HIT + 1.8), dig = digs.concat([HIT + 1.7, HIT + 2.3, HIT + 2.9, HIT + 3.5]).findLast((d) => d <= t) ?? -9, u = part(t, dig, dig + 0.58), scoop = u > 0 && u < 1 ? Math.sin(u * Math.PI * 2) : 0
        man.position.set(car.x - 0.5, car.y - 0.01 + 0.12 * Math.abs(Math.sin(t * 9)) * hold(t, FREE, FREE + 0.1, FREE + 0.7, FREE + 0.8), car.z + 0.06); man.position.y = top(man.position.x, man.position.z) + (man.position.y - car.y); man.rotation.y = lerp(1.3, 0.35, proud) * (1 - stare) + stare * 0.1; man.rotation.x = 0
        man.r.rotation.x = lerp(-0.7 - 0.7 * scoop, -2.7, proud) * (1 - stare) - 0.15 * stare; man.l.rotation.x = lerp(-0.8 - 0.6 * scoop, -0.2, proud) * (1 - stare) - 0.15 * stare; man.position.y += step(t, 0, 0)
        flying.forEach((b, i) => { const k = part(t, dig + 0.22, dig + 0.75 + 0.05 * i); b.visible = k > 0 && k < 1; b.position.set(man.position.x - 0.1 - k * (0.65 + 0.1 * i), man.position.y + 0.25 + 0.4 * hop(k, 0, 1) - 0.2 * k, man.position.z + 0.12 * (i - 2) * k + 0.25 * k) })
        for (let i = 0; i < flakes.n; i++) { const near = i < 150, k = (t * (0.13 + 0.05 * dice(i, 4)) + dice(i, 1)) % 1, a = near ? 3.4 : 32; p.set((dice(i, 2) - 0.5) * a - k * (near ? 0.8 : 3) + (near ? car.x : 0), near ? car.y + 2.4 * (1 - k) : 1 + 7 * (1 - k), (dice(i, 3) - 0.5) * a + (near ? car.z : 2)); flakes.put(i, p, q, (near ? 0.45 : 1.5) * Math.min(1, k * 8, (1 - k) * 8)) } flakes.send()
      },
    }
  },
})
