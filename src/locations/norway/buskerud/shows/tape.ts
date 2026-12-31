import * as T from 'three'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, follow, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { flyingHill, jumper } from '../models'
import { HOUSE, NAME, TREE, bedding, beside, clear, county, grip, isTall, repaint, route, seen, trace } from '../stage'

export const title = 'He has not come down yet'

/** From the bottom of the real hill, over the river, round by the villa in the Krøderen and the lake Soneren, and back into the forest. */
const TOUR: P2[] = [[15.35, -1.3], [14.4, -1.75], [13.3, -2.35], [12.1, -3.1], [10.9, -3.3], [9.7, -2.45], [8.6, -1.75], [7.1, -1.6], [5.9, -0.9], [5.35, 0.2], [5.45, 1.35], [6.2, 2.2], [7.1, 2.62]]
/** What the runner has to jump over: two rivers, two railways. */
const WET: P2[][] = [[[14.44, 0.15], [14.48, -0.4], [14.55, -1.5], [14.6, -2.4]], [[14.13, -0.95], [14.1, -2.05], [13.93, -2.57]], [[9.5, -3.45], [10.45, -2.97], [11.42, -2.45], [12.11, -1.62]], [[10.05, -3.75], [11.47, -2.91], [12.22, -2.12]]]
const MARKS = ['19.5', '20.0', '20.0', '19.5', '6.0']

/** A moose, 0.95 to the tips of its antlers. Faces +z. The board hangs from its neck. */
function moose(kit: Kit, p: T.Object3D, mark: string) {
  const g = kit.live(p), coat = '#5a4334', dark = '#46342a', pale = '#b3a18b'
  for (const s of [-1, 1]) for (const z of [-0.17, 0.15]) { kit.rod(g, pale, [s * 0.065, 0, z], [s * 0.07, 0.36, z], 0.02); kit.ball(g, '#2a2326', 0.027, s * 0.065, 0.015, z + 0.01, 0.022, 0.03) }
  kit.ball(g, coat, 0.125, 0, 0.43, -0.03, 0.13, 0.25); kit.ball(g, dark, 0.1, 0, 0.5, 0.1, 0.12, 0.13)
  const head = kit.live(g, 0, 0.58, 0.2); kit.rod(g, dark, [0, 0.48, 0.1], [0, 0.6, 0.22], 0.07); kit.ball(head, coat, 0.066, 0, 0.03, 0.04, 0.066, 0.09); const snout = kit.live(head, 0, 0, 0.12); kit.ball(snout, coat, 0.052, 0, 0, 0, 0.05, 0.085); kit.ball(snout, pale, 0.046, 0, -0.015, 0.055, 0.04, 0.04); kit.ball(head, dark, 0.022, 0, -0.1, 0.05, 0.06)
  for (const s of [-1, 1]) {
    kit.ball(head, '#17131a', 0.013, s * 0.052, 0.055, 0.085); kit.ball(snout, '#2a2326', 0.009, s * 0.02, 0, 0.092); const ear = kit.ball(head, coat, 0.05, s * 0.085, 0.075, 0.0, 0.02, 0.018); ear.rotation.z = s * 0.4
    kit.rod(head, '#d3bf9a', [s * 0.03, 0.09, 0.02], [s * 0.13, 0.15, 0], 0.014); kit.ball(head, '#d3bf9a', 0.085, s * 0.2, 0.19, 0, 0.055, 0.016).rotation.z = s * 0.5; for (let i = 0; i < 4; i++) kit.rod(head, '#d3bf9a', [s * (0.14 + i * 0.045), 0.17 + i * 0.02, 0], [s * (0.13 + i * 0.065), 0.27 + i * 0.012, 0.015], 0.009)
  }
  const board = kit.live(g, 0, 0.36, 0.27); kit.sign(board, mark, 0.17, 0, -0.085, 0.012, { bg: '#fbf8ee', ink: mark === '6.0' ? '#c8372d' : '#1d3a72' }); kit.box(board, '#8a5f3a', 0.43, 0.2, 0.016, 0, -0.1, -0.006)
  return { g, head, snout, board }
}

export default defineFinale({
  text: 'At the first competition in Vikersund, in 1936, the longest jump was 85 metres. The hill has been rebuilt again and again since, because the skiers kept running out of it. By 1966 they were at 146, and that was a world record.',
  source: 'https://no.wikipedia.org/wiki/Vikersundbakken',

  // A ski flier leaves the real hill and will not come down. Somebody has to measure it, so she runs after him with the tape, through half the county. Five moose are the judges, and one of them is in a mood.
  show(stage) {
    const { kit, root, sound, sparks, target, perform } = stage, tall = isTall(), JUMP = 1.55, NEAR = 4.7, DONE = 11.6, LAND = 12.4, VOTE = 13.6, SOUR = 14.75, STARE = 15.35, EAT = 15.95, END = 19
    clear(stage, [4.5, -4, 16.4, 7.5]); const land = county(stage), p = V(), q = new T.Quaternion(), a = V(), b = V(), UP = V(0, 1, 0)

    // ---------- the way, and the tape that lies on it ----------
    const YAW = -27, name = onLand(stage, NAME, land.ground, { at: [10.95, 4.3], wide: 6.3, yaw: YAW }), line = pen(name.strokes, 0.3), way = route([...TOUR, ((v) => [v.x, v.z] as P2)(name.put(name.strokes[0].at(0).x - 0.25, name.strokes[0].at(0).y - 0.1))], name, line, { up: (x, z) => 0.34 * Math.max(0, 1 - (Math.min(...WET.map((w) => beside(w, x, z))) / 0.45) ** 2), lift: 0.8 })
    const ink = trace(way.way.filter((s) => s.on && s.d > way.T0).map((s) => [s.x, s.z, s.d]), 0.75), { bed, floor } = bedding(land, ink.near, 0.92, 0.3, 0.72), W = name.wide / 2, END1 = name.put(W + 0.62, -0.02), SIDE = (-72 * Math.PI) / 180, ring = [-1.12, -0.56, 0, 0.56, 1.12].map((x, i) => { const back = 1.02 - 0.16 * x * x, v = V(END1.x + Math.cos(SIDE) * x - Math.sin(SIDE) * back, 0, END1.z - Math.sin(SIDE) * x - Math.cos(SIDE) * back); return { v: v.setY(floor(v.x, v.z)), turn: SIDE - 0.3 * x, i } })
    land.aside((x, z, kind) => { if (kind !== TREE && kind !== HOUSE) return -1; const pad = kind === TREE ? 0 : 0.14; return ink.near(x, z) < 0.3 + pad || Math.hypot(x - END1.x, z - END1.z) < 1 + pad || ring.some((r) => Math.hypot(x - r.v.x, z - r.v.z) < 0.55 + pad) || beside(TOUR, x, z) < 0.16 + pad ? 0 : -1 })
    const there = { value: 0 }; repaint(stage, land, 'buskerud tape', { bed, there }, { head: 'uniform sampler2D bed;uniform float there;', shape: 'vec2 at=home.z==1.||home.z==3.?home.xy:w.xz;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;' })
    const far = (t: number) => (t < NEAR ? way.T0 * (0.97 * pace(t, JUMP + 0.55, NEAR, 0.12) + 0.03 * part(t, NEAR - 0.2, NEAR)) : way.T0 + (way.LONG - way.T0) * pace(t, NEAR, DONE, 0.06)), over = (d: number, out = V(), h = 0.075) => { const s = way.at(d); return out.set(s.x, Math.max(floor(s.x, s.z), 0.12) + s.up + h, s.z) }
    // Yellow, with a black line every now and then and a red one for every tenth.
    const HALF = 0.06, pos: number[] = [], col: number[] = [], count: number[] = [], tone = [new T.Color('#ffd21e'), new T.Color('#1b1820'), new T.Color('#d8352a')], quad = (w: T.Vector3[], c: T.Color) => { for (const k of [0, 1, 2, 1, 3, 2]) { pos.push(...w[k].toArray()); col.push(c.r, c.g, c.b) } }
    way.way.forEach((s, i) => { const n = way.way[i + 1]; if (n && s.on && n.on) { const y = over(s.d, V()).y - 0.012, y2 = over(n.d, V()).y - 0.012, l = Math.hypot(n.x - s.x, n.z - s.z) || 1, dx = (-(n.z - s.z) / l) * HALF, dz = ((n.x - s.x) / l) * HALF, tick = Math.floor(s.d / 0.19) !== Math.floor(n.d / 0.19), big = Math.floor(s.d / 1.9) !== Math.floor(n.d / 1.9)
      quad([V(s.x - dx, y, s.z - dz), V(s.x + dx, y, s.z + dz), V(n.x - dx, y2, n.z - dz), V(n.x + dx, y2, n.z + dz)], tone[big ? 2 : tick ? 1 : 0])
      const o = way.way[i - 1]; if (o?.on && s.d > way.T0) { const m = Math.hypot(s.x - o.x, s.z - o.z) || 1, turn = ((s.x - o.x) * (n.x - s.x) + (s.z - o.z) * (n.z - s.z)) / m / l; if (turn < 0.9) for (let k = 0; k < 10; k++) { const u = (k / 10) * TAU, v = ((k + 1) / 10) * TAU; quad([V(s.x, y - 0.002, s.z), V(s.x + Math.cos(u) * HALF, y - 0.002, s.z + Math.sin(u) * HALF), V(s.x + Math.cos(v) * HALF, y - 0.002, s.z + Math.sin(v) * HALF), V(s.x, y - 0.002, s.z)], tone[0]) } } } count.push(pos.length / 3) })
    const tape = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.5, emissive: '#5a4300', emissiveIntensity: 0.5 })); tape.geometry.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); tape.userData.keep = tape.userData.ghost = true; tape.frustumCulled = false; root.add(tape)

    // ---------- the hill itself, and the three who work there ----------
    const hill = target('vikersund'), { up } = flyingHill(kit, kit.group(new T.Group())), chute = new T.CatmullRomCurve3(up.map(([x, y]) => V(x, y, 0))), on = (x: number, y: number, z = 0, out = V()) => { hill.updateWorldMatrix(true, false); return hill.localToWorld(out.set(x, y, z)) }, flier = jumper(kit, root), stood = kit.person(root, 0, 0, 0, { coat: '#d8372d', trousers: '#2b2f3c', hat: '#ffd24a' }), skis = kit.live(root)
    for (const s of [-1, 1]) kit.box(skis, '#ffd24a', 0.045, 0.014, 0.56, s * 0.05, 0, 0.08); const lip = on(-0.72, 1.21) , first = way.at(0)
    const runner = kit.person(root, 0, 0, 0, { coat: '#2f8fd0', trousers: '#1d3a72', hair: '#d9b05a' }), reel = kit.live(root); kit.disk(reel, '#d8352a', 0.12, 0.06, 0, -0.03, 0, 0.12, 18).rotation.x = Math.PI / 2; for (const z of [0.032, -0.034]) kit.ball(reel, '#ffd21e', 0.05, 0, 0, z, 0.05, 0.012); kit.rod(reel, '#1b1820', [0, 0, 0.03], [0.07, 0.05, 0.05], 0.01)
    const mate = kit.person(root, 0, 0, 0, { coat: '#5b7a4a', trousers: '#2b2f3c', hair: '#8a8a88' }), peg = V(first.x + 0.12, 0, first.z + 0.02); peg.y = floor(peg.x, peg.z); mate.g.position.copy(peg).add(V(0.14, 0, 0.1)); mate.g.rotation.y = -0.9; mate.g.rotation.x = 0.0
    const herd = ring.map(({ v, turn, i }) => { const m = moose(kit, root, MARKS[i]); m.g.position.copy(v); m.g.rotation.y = turn; return m }), crumbs = V(), sour = herd[4]

    // He is a little ahead of the tape, and floats over the corners.
    const calm = (d: number, out: T.Vector3) => { out.set(0, 0, 0); for (let i = -4; i <= 4; i++) { over(d + i * 0.11, a); out.add(a) } return out.divideScalar(9) }, START = JUMP + 0.95
    const glide = (t: number, out: T.Vector3) => { const k = part(t, JUMP, START), d = far(t) + 0.55 + 0.5 * ramp(t, 3, 5); calm(Math.min(way.LONG, d), out); out.y += 0.75 + 0.06 * Math.sin(t * 2.3); if (k < 1) { b.copy(lip).lerp(out, k); b.y = lerp(lip.y, out.y, k * k) + 0.12 * hop(k, 0, 1); out.lerp(b, 1 - k * k * k) } const l = ramp(t, DONE - 0.35, LAND); if (l > 0) { b.copy(END1).setY(floor(END1.x, END1.z) + 0.02); out.lerp(b, l); out.y += 0.35 * hop(l, 0, 1) } return out }
    const wide: [number, number, number] = [11.0, 0.5, 4.1], jury: [number, number, number] = [END1.x + 0.02, END1.y + 0.42, END1.z - 0.05], T1 = YAW - 13
    const FAN = '67:.5 72:.5 76:.5 79:1'
    return {
      seconds: END,
      cues: [
        [0.15, () => sound.hiss({ from: 300, to: 1700, dur: 1.4, vol: 0.17 })], [JUMP, () => { sound.note(48, { voice: 'wood', dur: 0.12, vol: 0.3 }); sound.hiss({ from: 1700, to: 600, dur: 1.8, vol: 0.1 }) }], [JUMP + 0.3, () => sound.glide(320, 560, { dur: 1.6, vol: 0.05 })], [JUMP + 0.75, () => sound.tune('79:.5 r:.25 79:.5', { bpm: 260, voice: 'brass', vol: 0.05 })],
        ...beat(JUMP + 0.7, 0.115, 80, (i) => sound.note(i % 2 ? 91 : 88, { voice: 'wood', dur: 0.03, vol: 0.055 })), ...beat(JUMP + 0.9, 0.46, 20, (i) => { const n = [48, 55, 52, 55, 53, 57, 50, 55][i % 8]; sound.note(n, { voice: 'wood', dur: 0.2, vol: 0.13 }); sound.note(n + 24 + (i % 4 === 3 ? 4 : 0), { voice: 'glass', dur: 0.5, vol: 0.06, delay: 0.23 }) }), ...beat(NEAR, 1.75, 4, (i) => sound.hiss({ from: 700 + 100 * i, to: 1500, dur: 1.2, vol: 0.05 })),
        [LAND, () => { sound.hiss({ from: 1500, to: 300, dur: 0.6, vol: 0.18 }); sound.note(43, { voice: 'wood', dur: 0.3, vol: 0.25 }); sparks.burst(V(END1.x, END1.y + 0.05, END1.z), { n: 20, colors: ['#7fa35a', '#e0b03c', '#6b4a35'], up: 0.8, speed: 0.7, size: 0.035 }) }], [LAND + 0.35, () => sound.glide(700, 180, { dur: 0.6, vol: 0.06 })],
        ...[0, 1, 2, 3].map((i): [number, () => void] => [VOTE + i * 0.22, () => sound.note([67, 72, 76, 79][i], { voice: 'brass', dur: 0.35, vol: 0.09 })]), [SOUR, () => sound.tune('46:.5 45:1.5', { bpm: 150, voice: 'brass', vol: 0.12 })], ...beat(EAT, 0.2, 9, (i) => { sound.hiss({ from: i % 2 ? 2600 : 1800, to: 700, dur: 0.1, vol: 0.13 }); if (i < 6) { sour.board.getWorldPosition(crumbs); sparks.burst(crumbs, { n: 5, colors: ['#fbf8ee', '#c8372d', '#8a5f3a'], up: 0.5, speed: 0.35, size: 0.022, gravity: 2 }) } }), [EAT + 1.75, () => sound.glide(130, 90, { dur: 0.35, type: 'sawtooth', vol: 0.06 })],
        [EAT + 1.35, () => { sound.tune(FAN, { bpm: 230, voice: 'brass', vol: 0.09 }); perform('vikersund') }], chord(sound, EAT + 1.9, [48, 60, 64, 67, 72], { dur: 1.2 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 20, pitch: 22, near: 0.088, high: 0.12, target: [lip.x + 0.7, lip.y + 0.35, lip.z] }, { at: JUMP - 0.1, turn: 12, pitch: 23, near: 0.1, high: 0.13, target: [lip.x - 0.5, lip.y - 0.35, lip.z + 0.1] }, ...follow((t) => glide(t, V()), JUMP + 0.3, NEAR - 0.2, (t) => { const k = ramp(t, JUMP, NEAR); return { turn: lerp(10, T1, k), pitch: lerp(24, 42, k), near: lerp(0.13, 0.25, hold(t, JUMP, 3.4, 9, 10)), off: [0, -0.3, 0] } }),
        { at: NEAR + 1.4, turn: T1, pitch: 46, near: 0.178, high: 0.27, target: wide }, { at: DONE - 0.7, turn: T1, pitch: 46, near: 0.178, high: 0.27, target: wide },
        { at: LAND + 0.5, turn: -85, pitch: 27, near: 0.076, high: 0.092, target: jury }, { at: EAT + 0.9, turn: -85, pitch: 27, near: 0.074, high: 0.092, target: jury }, { at: EAT + 2.3, turn: T1, pitch: 45, near: 0.19, high: 0.27, target: [wide[0] + 0.35, wide[1], wide[2] + 0.2] }, { at: END, turn: T1, pitch: 45, near: 0.19, high: 0.27, target: [wide[0] + 0.35, wide[1], wide[2] + 0.2] },
      ]),
      light: (t) => ({ night: 0, sky: ['#5fa8dc', '#e6f1ee'], sun: '#fff1cf', much: 0.6 * hold(t, 0, 0.6, END - 0.6, END) }),
      play(t) {
        there.value = hold(t, 0, 0.35, END - 0.35, END); const d = far(t); { let i = 0, j = way.way.length - 1; while (j - i > 1) { const m = (i + j) >> 1; if (way.way[m].d <= d) i = m; else j = m } tape.geometry.setDrawRange(0, d > 0.02 ? count[i] : 0) }
        // Down the real slope, off the real edge, and then nothing brings him down.
        const s = part(t, 0.15, JUMP) ** 1.7, fly = t > JUMP; flier.g.visible = t < LAND - 0.12; stood.g.visible = skis.visible = !flier.g.visible
        if (!fly) { chute.getPointAt(s, p); on(p.x, p.y + 0.05, 0, flier.g.position); a.copy(on(...(chute.getPointAt(Math.min(1, s + 0.03)).toArray() as [number, number, number]))).sub(on(p.x, p.y, 0, b)); if (a.length() > 1e-3) steer(flier.g.quaternion, a); flier.b.rotation.z = -0.1; flier.g.scale.setScalar(1.05) }
        else { glide(t, flier.g.position); glide(t + 0.12, a); glide(t - 0.02, b); a.sub(b); a.y = a.y * 0.5 + 0.02; if (a.lengthSq() > 1e-6) steer(flier.g.quaternion, a); flier.g.rotateX(0.12 * Math.sin(t * 3)); flier.g.rotateZ(0.12); flier.b.rotation.z = 0.2 + 0.04 * Math.sin(t * 11); flier.g.scale.setScalar(1.05 + 0.25 * ramp(t, JUMP + 0.8, 3)) }
        // One foot in front of the other, arms out, and then a bow.
        const face = SIDE, bow = hold(t, LAND + 0.75, LAND + 1, LAND + 1.15, LAND + 1.4), knee = 1 - ramp(t, LAND + 0.4, LAND + 0.7), look = hold(t, SOUR + 0.15, SOUR + 0.4, END, END + 1), turn = face + 0.35 + 2.0 * look * (1 - ramp(t, EAT + 1.3, EAT + 1.6)), won = ramp(t, EAT + 1.45, EAT + 1.7), gy = floor(END1.x, END1.z)
        skis.position.set(END1.x, gy + 0.02, END1.z); skis.rotation.y = turn; stood.g.position.set(END1.x, gy + 0.02 - 0.07 * knee + 0.1 * Math.abs(Math.sin(t * 9)) * won, END1.z); stood.g.rotation.set(0, turn, 0); stood.g.rotateX(0.75 * bow); stood.legL.rotation.x = -0.75 * knee; stood.legR.rotation.x = 0.75 * knee; const arms = Math.max(knee, 0.95 * won); stood.armL.rotation.set(0, 0, -1.45 * arms - 1.1 * won); stood.armR.rotation.set(0, 0, 1.45 * arms + 1.1 * won); stood.head.rotation.y = 0

        // She keeps up. Somebody has to.
        const run = hold(t, JUMP + 0.6, JUMP + 0.8, DONE - 0.05, DONE + 0.1), n = way.at(Math.min(way.LONG, d + 0.12)), m = way.at(Math.max(0, d - 0.12)), hx = n.x - m.x, hz = n.z - m.z; over(d, p, 0.02); runner.g.position.copy(p); if (hx || hz) q.setFromAxisAngle(UP, Math.atan2(hx, hz)); if (t < 0.05 || t > DONE) q.setFromAxisAngle(UP, t > DONE ? face - 0.3 : -1.9); runner.g.quaternion.slerp(q, 1); runner.g.position.y += 0.03 * Math.abs(Math.sin(t * 17)) * run
        const flat = ramp(t, LAND + 0.5, LAND + 0.8); runner.walk(t * 17, 1.0 * run); runner.g.rotateX(0.22 * run - (Math.PI / 2) * flat); runner.g.position.y += 0.09 * flat; runner.head.rotation.x = -0.35 * run; for (const l of [runner.legL, runner.legR]) if (flat > 0) l.rotation.x = 0; if (flat > 0) { runner.armL.rotation.set(0, 0, -1.3 * flat); runner.armR.rotation.set(0, 0, 1.3 * flat) } runner.g.updateMatrix()
        reel.scale.setScalar(1); if (flat > 0) reel.position.copy(p).add(V(0.16, 0.12, 0.2)); else { reel.position.set(0, 0.2 + 0.02 * Math.sin(t * 17), 0.19).applyMatrix4(runner.g.matrix); runner.armR.rotation.set(-1.15, 0, -0.35); runner.armL.rotation.set(-1.15, 0, 0.35) } reel.quaternion.setFromAxisAngle(UP, Math.atan2(hx, hz) - Math.PI / 2); reel.rotateZ(-d * 6); if (flat > 0) reel.position.y = floor(reel.position.x, reel.position.z) + 0.13
        // The other one has the easy job. He holds the end.
        mate.g.rotation.z = 0.03 * Math.sin(t * 2); mate.g.updateMatrix(); a.copy(peg).setY(peg.y + 0.06).applyMatrix4(mate.g.matrix.clone().invert()); grip(mate.armL, a); mate.g.rotation.x = 0.35; mate.head.rotation.set(-0.5, 0.6 * Math.sin(t * 0.9), 0); mate.armR.rotation.x = -2.6 * hold(t, JUMP + 0.4, JUMP + 0.6, 4, 4.5)

        // The jury has been standing in the forest all the time.
        herd.forEach(({ g, head, snout, board }, i) => {
          const bad = i === 4, when = bad ? SOUR : VOTE + i * 0.22, k = pop(part(t, when, when + 0.25)), stare = hold(t, STARE + i * 0.09, STARE + 0.25 + i * 0.09, EAT + 1.5, EAT + 1.8), come = ramp(t, DONE - 0.6 + i * 0.1, DONE + 0.5 + i * 0.1), at = ring[i].v; g.visible = come > 0.01; g.position.set(at.x + 0.5 * (1 - come) * (i - 2) * 0.4, at.y - 0.9 * (1 - come) ** 2, at.z - 0.5 * (1 - come)); g.scale.setScalar(1.05); g.position.y += 0.04 * hop(t, when, when + 0.25)
          const eat = bad ? part(t, EAT, EAT + 1.35) : 0, munch = bad ? hold(t, EAT, EAT + 0.1, EAT + 1.7, EAT + 1.9) * Math.sin(t * 24) : 0; board.visible = t > when && eat < 1; board.position.set(0, lerp(0.05, 0.36, Math.min(1, k)) + (bad ? 0.24 * ramp(t, STARE + 0.3, EAT) : 0), lerp(0.2, 0.27, Math.min(1, k)) + (bad ? 0.13 * ramp(t, STARE + 0.3, EAT) : 0)); board.scale.setScalar(Math.max(0.01, 0.95 * k)); board.scale.y *= Math.max(0.05, 1 - Math.floor(eat * 5) / 5); board.rotation.z = 0.06 * boing(t, when + 0.2, 14, 3)
          head.rotation.set(bad ? 0.3 * hold(t, STARE + 0.3, EAT, EAT + 1.3, EAT + 1.5) + 0.05 * munch : 0.05 * Math.sin(t * 2 + i), bad ? -0.55 * hold(t, SOUR + 0.35, SOUR + 0.6, STARE + 0.4, STARE + 0.6) + 0.5 * ramp(t, EAT + 1.5, EAT + 1.8) : 1.15 * stare, bad ? 0 : 0.06 * Math.sin(t * 1.3 + i * 2)); snout.position.y = 0.012 * munch; snout.position.x = 0.012 * munch
        })
      },
    }
  },
})
