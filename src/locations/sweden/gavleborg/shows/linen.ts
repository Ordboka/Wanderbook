import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, chord, crowd, mould } from '@/engine/stagecraft'
import { spell } from '@/engine/letters'
import { NAME, hand, hush, step, yard } from '../stage'
import { STRAW, folk } from '../models'

export const title = 'The tablecloth has a mistake'
const LONG = 12.2, DEEP = 2.5, CELL = 0.0325, BLUE = [44, 88, 158], COFFEE = '#4f2a12'

/** Linen with the name in it, thread by thread. The weaver has forgotten something. Comes with where that belongs. */
function damask(stage: Parameters<typeof spell>[1]) {
  const name = spell(NAME, stage), size = 10.9 / name.wide, W = Math.round(LONG / CELL), H = Math.round(DEEP / CELL), data = new Uint8Array(W * H * 4), ink = name.strokes.filter((s) => s.long > 0.1).flatMap((s) => Array.from({ length: 90 }, (_, i) => s.at(i / 89)))
  const near = new Uint8Array(W * H), R = 0.085 * size
  for (const p of ink) { const x = p.x * size + LONG / 2, y = (p.y - 0.06) * size + DEEP / 2; for (let j = Math.floor((y - R) / CELL); j <= (y + R) / CELL; j++) for (let i = Math.floor((x - R) / CELL); i <= (x + R) / CELL; i++) if (Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - y) < R) near[j * W + i] = 1 }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    // A border of small diamonds, and a thread that is a little lighter wherever it goes over another one.
    const e = Math.min(j, H - 1 - j), f = Math.min(i, W - 1 - i), d = Math.min(e, f), along = e <= f ? i : j, blue = near[j * W + i] || d === 2 || d === 10 || (d > 3 && d < 9 && Math.abs(((along + 4) % 8) - 4) + Math.abs(d - 6) < 2.4), over = (i + j) % 2 ? 1 : 0.93, c = blue ? BLUE : [244, 238, 224]
    data.set([...c.map((v) => v * (blue ? (over > 0.95 ? 1.12 : 0.92) : over)), 255], (j * W + i) * 4)
  }
  const map = new T.DataTexture(data, W, H); map.colorSpace = T.SRGBColorSpace; map.magFilter = T.LinearFilter; map.minFilter = T.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true
  return { map, dots: name.strokes.filter((s) => s.long < 0.1).map((s) => { const p = s.at(0.5); return { x: p.x * size, z: -(p.y - 0.06 - 0.02) * size } }) }
}

export default defineFinale({
  text: 'In the 1700s a linen mill at Flor, near Söderhamn, wove damask tablecloths and napkins for most of the royal courts of Europe. Flax made the farmers of Hälsingland rich. The dots over the Ä are not from the mill.',
  source: 'https://vaxbolin.se/en/linets-historia-i-halsingland',

  // The longest tablecloth in the province comes off the loom and is rolled out for a party in the snow. Then the weaver sees what is missing. Two guests who have seen nothing put down their coffee.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, TOP = 1.02, C = V(-7, TOP, 5), UP = 0.24; hush(stage); yard(stage, { at: [-7.4, 5.2], wide: 18.6, deep: 8.6, top: TOP, color: '#eef4fb' })
    const CUT = 2.3, ROLL = 3.2, LAID = 8.2, SEE = 9, PUT = 11, LIFT = 12.4, END = 18, LEFT = C.x - LONG / 2, y = TOP + UP, { map, dots } = damask(stage)

    // ---------- the table ----------
    for (let i = 0; i < 5; i++) kit.box(root, ['#c99a62', '#d3a56c', '#c08f58'][i % 3], LONG + 0.1, 0.045, DEEP / 5 - 0.015, C.x, y - 0.055, C.z + (i - 2) * (DEEP / 5)); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) kit.box(root, '#a87a48', 0.07, UP - 0.03, 0.07, C.x - LONG / 2 + 0.25 + (i * (LONG - 0.5)) / 9, TOP - 0.02, C.z + s * (DEEP / 2 - 0.16))
    const N = 240, pos: number[] = [], uv: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const u = i / N, x = LEFT + u * LONG; for (const [z, h, v] of [[-DEEP / 2 - 0.02, y - 0.12, 1], [-DEEP / 2 - 0.02, y + 0.004, 0.955], [DEEP / 2 + 0.02, y + 0.004, 0.045], [DEEP / 2 + 0.02, y - 0.12, 0]] as const) { pos.push(x, h, C.z + z); uv.push(u, v) } if (i < N) for (let e = 0; e < 3; e++) { const q = i * 4 + e; ix.push(q, q + 1, q + 4, q + 1, q + 5, q + 4) } }
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(ix); g.computeVertexNormals()
    const cloth = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: 0.95, side: T.DoubleSide })); cloth.userData.keep = cloth.userData.ghost = true; cloth.receiveShadow = true; cloth.frustumCulled = false; root.add(cloth)
    const roll = kit.live(root), bale = kit.live(roll), tube = kit.disk(bale, '#efe8d6', 1, DEEP + 0.03, 0, 0, 0, 1, 24); tube.rotation.x = Math.PI / 2; tube.position.z = -DEEP / 2 - 0.015; for (const s of [-1, 1]) for (const r of [0.3, 0.55, 0.8]) { const m = kit.ring(bale, '#c9bfa8', r, 0.03, 0, 0, s * (DEEP / 2 + 0.018)); m.scale.z = 0.1 } for (let i = 0; i < 3; i++) kit.box(bale, '#2c589e', 0.05, 0.02, DEEP + 0.03, 0, 0.985, 0)
    kit.rod(roll, '#8a6a4c', [0, 0, -DEEP / 2 - 0.42], [0, 0, DEEP / 2 + 0.42], 0.03)

    // ---------- the loom ----------
    const loom = kit.live(root, LEFT - 0.75, TOP, C.z), wood = '#a8713e'; { for (const x of [-0.34, 0.34]) for (const s of [-1, 1]) kit.box(loom, wood, 0.07, x < 0 ? 0.62 : 1.05, 0.07, x, 0, s * 0.62); for (const s of [-1, 1]) { kit.box(loom, wood, 0.78, 0.06, 0.06, 0, 0.1, s * 0.62); kit.box(loom, wood, 0.78, 0.06, 0.06, 0, 0.56, s * 0.62) } kit.rod(loom, '#8a5a30', [0.34, 1.02, -0.66], [0.34, 1.02, 0.66], 0.05); kit.rod(loom, '#8a5a30', [-0.34, 0.5, -0.66], [-0.34, 0.5, 0.66], 0.045)
      for (let i = 0; i < 34; i++) { const z = -0.5 + (i / 33); kit.rod(loom, i % 2 ? '#f6f0e0' : '#e3dac4', [0.34, 1.02, z], [-0.02, 0.56, z], 0.005) } }
    const made = kit.live(loom), piece = kit.box(made, '#f4eee0', 0.36, 0.012, 1.02, -0.18, 0.548, 0); void piece; for (const z of [-0.42, 0.42]) kit.box(made, '#2c589e', 0.36, 0.013, 0.03, -0.18, 0.549, z); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.box(made, '#2c589e', 0.05, 0.013, 0.05, -0.3 + i * 0.08, 0.549, s * 0.24).rotation.y = Math.PI / 4
    const reed = kit.live(loom, 0.1, 0.95, 0); kit.box(reed, '#7d5230', 0.045, 0.05, 1.16, 0, -0.5, 0); kit.box(reed, '#7d5230', 0.045, 0.04, 1.16, 0, -0.27, 0); for (let i = 0; i < 20; i++) kit.box(reed, '#d9c9a0', 0.01, 0.2, 0.008, 0, -0.47, -0.5 + i / 19); for (const s of [-1, 1]) kit.rod(reed, '#7d5230', [0, -0.3, s * 0.55], [0, 0.05, s * 0.55], 0.014)
    const shuttle = kit.live(loom, 0, 0.59, 0); kit.ball(shuttle, '#c2703a', 0.04, 0, 0, 0, 0.022, 0.11); kit.box(shuttle, '#2c589e', 0.03, 0.02, 0.09, 0, 0.012, 0)
    const weaver = hand(kit, root, 1, '#2f7f74'); kit.lathe(weaver, '#33415e', [[0, 0], [0.16, 0], [0.11, 0.17], [0, 0.2]], 0, 0.01, 0, 12); kit.box(weaver, '#f4efe3', 0.11, 0.14, 0.02, 0, 0.06, 0.125); const scissors = kit.live(weaver.r, 0.02, -0.2, 0.02), blades = [-1, 1].map((s) => { const b = kit.live(scissors); kit.rod(b, '#d5dae0', [0, 0, 0], [0, -0.15, 0], 0.01); kit.ring(b, '#c2473c', 0.025, 0.008, s * 0.02, 0.03, 0); return { b, s } })

    // ---------- those who carry, and those who are hungry ----------
    const carriers = [-1, 1].map((s) => ({ s, d: hand(kit, root, s + 3, s < 0 ? '#c96f43' : '#39506e') })), SIDE = 13, kinds = [0, 1, 2, 3].map((k) => crowd(root, mould((q) => { const d = folk(kit, q, k, ['#b8433a', '#3f6fa3', '#d99a35', '#7d5a93'][k]); kit.box(d, '#ffffff', 0.1, 0.1, 0.012, 0, 0.19, 0.1) }), Math.ceil((SIDE * 2) / 4) + 1)); kinds.forEach((k) => (k.mesh.castShadow = true))
    const seats = Array.from({ length: SIDE * 2 }, (_, i) => { const s = i % 2 ? 1 : -1, x = C.x + (Math.floor(i / 2) - (SIDE - 1) / 2) * 0.92; return { x, s, i } }).filter(({ x, s }) => s > 0 || ![...dots, { x: (dots[0].x + dots[1].x) / 2 - 1.12 }].some((d) => Math.abs(C.x + d.x - x) < 0.4))
    const DISH = [
      (q: T.Group) => { kit.disk(q, '#ffffff', 0.13, 0.02); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; kit.ball(q, '#d9903a', 0.045, Math.cos(a) * 0.065, 0.045, Math.sin(a) * 0.065, 0.035) } kit.ball(q, '#d9903a', 0.045, 0, 0.09, 0, 0.035) },
      (q: T.Group) => { kit.disk(q, '#d9b35a', 0.05, 0.02); kit.rod(q, '#d9b35a', [0, 0, 0], [0, 0.12, 0], 0.014); kit.disk(q, '#fbf6ea', 0.02, 0.13, 0, 0.12, 0); kit.ball(q, kit.lit('#ffd36a'), 0.022, 0, 0.275, 0, 0.034) },
      (q: T.Group) => { kit.disk(q, '#e9e4da', 0.11, 0.05, 0, 0, 0, 0.14); kit.disk(q, STRAW, 0.12, 0.05, 0, 0.03, 0, 0.1); kit.ball(q, '#b8433a', 0.03, 0, 0.09, 0) },
    ].map((f) => crowd(root, mould(f), 12))

    // ---------- two cups ----------
    const pair = dots.map((d, i) => { const at = V(C.x + d.x, y + 0.006, C.z + d.z), who = hand(kit, root, i ? 2 : 6, i ? '#b8433a' : '#4c7d62'), cup = kit.live(root); cup.scale.setScalar(1.12); kit.lathe(cup, '#ffffff', [[0, 0], [0.085, 0], [0.105, 0.04], [0.112, 0.14], [0.1, 0.14], [0.094, 0.04]], 0, 0, 0, 20); kit.disk(cup, '#4a2a16', 0.1, 0.004, 0, 0.115, 0); kit.ring(cup, '#ffffff', 0.04, 0.012, i ? 0.14 : -0.14, 0.075, 0); const b = kit.ring(cup, '#2c589e', 0.112, 0.005, 0, 0.11, 0); b.rotation.x = Math.PI / 2
      const mark = kit.live(root, at.x, at.y, at.z); kit.disk(mark, '#a8713c', 0.13, 0.002); const r = kit.ring(mark, COFFEE, 0.125, 0.034, 0, 0.002, 0); r.rotation.x = Math.PI / 2; r.scale.z = 0.12; kit.disk(mark, COFFEE, 0.016, 0.003, 0.2, 0, 0.05); kit.disk(mark, COFFEE, 0.011, 0.003, -0.17, 0, 0.12); return { at, who, cup, mark, i } })
    const A = C.x + (dots[0].x + dots[1].x) / 2, q = new T.Quaternion(), WX = A - 1.12, e = new T.Euler(), p = V(), beats = [0.35, 0.85, 1.35, 1.85]
    const front = (t: number) => LEFT + LONG * ramp(t, ROLL, LAID)
    return {
      seconds: END,
      cues: [
        ...beats.flatMap((t, i): Cue[] => [[t, () => { sound.note(43 + (i % 2) * 5, { voice: 'wood', dur: 0.12, vol: 0.26 }); sound.note(67, { voice: 'wood', dur: 0.05, vol: 0.08 }) }], [t + 0.2, () => sound.hiss({ from: 1300, to: 2600, dur: 0.16, vol: 0.07 })]]), [CUT, () => { sound.note(96, { voice: 'glass', dur: 0.08, vol: 0.1 }); sound.hiss({ from: 5200, to: 3200, dur: 0.12, vol: 0.2 }) }],
        [ROLL, () => { sound.hiss({ from: 420, to: 900, dur: 5, vol: 0.1 }); sound.tune('62:.67 66:.33 69:.67 74:.33 73:.67 71:.33 69:1 67:.67 71:.33 74:.67 71:.33 69:.67 66:.33 62:1 62:.67 66:.33 69:.67 74:.33 76:.67 73:.33 69:1 71:.67 67:.33 64:.67 61:.33 62:1.5', { bpm: 190, voice: 'brass', vol: 0.055 }) }], ...Array.from({ length: 16 }, (_, i): Cue => [ROLL + i * 0.316, () => sound.note(38 + (i % 2) * 7, { voice: 'wood', dur: 0.1, vol: 0.12 })]),
        [LAID + 0.25, () => { sound.note(50, { voice: 'wood', dur: 0.2, vol: 0.2 }); sound.tune('74:.5 78:.5 81:1', { bpm: 260, voice: 'glass', vol: 0.08 }) }],
        [SEE + 0.55, () => { for (const n of [59, 60, 66]) sound.note(n, { voice: 'organ', dur: 1.1, vol: 0.06 }) }], [SEE + 1.25, () => sound.tune('57:.5 56:.5 55:1', { bpm: 190, voice: 'brass', vol: 0.05 })],
        ...[0, 1].flatMap((i): Cue[] => [[PUT + i * 0.45, () => { sound.note(88 + i * 3, { voice: 'glass', dur: 0.5, vol: 0.14 }); sound.note(45, { voice: 'wood', dur: 0.1, vol: 0.22 }); sparks.burst(pair[i].at.clone().setY(y + 0.12), { n: 12, colors: ['#4a2a16', '#6d4122'], up: 1.1, speed: 0.4, size: 0.02 }) }], [LIFT + i * 0.3, () => sound.note(76 + i * 5, { voice: 'glass', dur: 0.7, vol: 0.12 })]]), [LIFT + 0.75, () => sound.hiss({ from: 700, to: 1500, dur: 0.35, vol: 0.09 })],
        [LIFT + 1.2, () => { perform('bandy', 'staffan'); sound.tune('69:.5 74:.5 78:.5 81:.5 78:.5 81:1.5', { bpm: 250, voice: 'brass', vol: 0.07 }) }], chord(sound, LIFT + 1.9, [38, 50, 57, 62, 66, 69], { dur: 2.6 }),
      ],
      shots: [
        { at: 0, turn: -24, pitch: 22, near: 0.105, target: [loom.position.x - 0.1, TOP + 0.42, C.z] }, { at: CUT + 0.2, turn: -18, pitch: 22, near: 0.115, target: [loom.position.x + 0.15, TOP + 0.4, C.z] }, { at: ROLL + 1.6, turn: -9, pitch: 34, near: 0.22, target: [LEFT + 3, y, C.z] }, { at: LAID - 0.6, turn: -8, pitch: 50, near: 0.36, target: [C.x, y - 0.2, C.z] }, { at: SEE - 0.1, turn: -8, pitch: 52, near: 0.36, target: [C.x, y - 0.2, C.z] },
        { at: SEE + 1.2, turn: -10, pitch: 36, near: 0.125, target: [A - 0.3, y + 0.1, C.z + 0.25] }, { at: LIFT + 0.9, turn: -5, pitch: 38, near: 0.105, target: [A - 0.2, y + 0.1, C.z - 0.3] }, { at: LIFT + 2.2, turn: -8, pitch: 54, near: 0.34, target: [C.x, y - 0.2, C.z] }, { at: END, turn: -8, pitch: 52, near: 0.35, target: [C.x, y - 0.2, C.z] },
      ],
      light: (t) => ({ night: 0, sky: ['#3f86d6', '#dcefff'], sun: '#fff3d8', much: hold(t, 0, 0.4, END - 0.7, END) }),
      play(t) {
        // Thump, thump, thump, snip.
        const beat = beats.reduce((k, b) => k + Math.exp(-(((t - b) / 0.09) ** 2)), 0), throwAt = beats.findLast((b) => b <= t) ?? 0, n = beats.indexOf(throwAt), fly = part(t, throwAt + 0.16, throwAt + 0.38), weaving = t < 2.1
        reed.rotation.z = weaving ? -0.34 * beat : 0; shuttle.position.z = (n % 2 ? 1 : -1) * lerp(0.62, -0.62, fly); shuttle.position.x = 0.0
        const far = front(t), up = ramp(t, CUT + 0.15, ROLL), r = Math.sqrt(lerp(0.2 ** 2, 0.045 ** 2, part(far, LEFT, LEFT + LONG))), rx = lerp(loom.position.x + 0.1, LEFT + 0.02, up), done = part(t, LAID, LAID + 0.6)
        made.visible = t < CUT + 0.15; roll.visible = t > CUT - 5 && done < 1; roll.position.set(t < ROLL ? rx : far, t < ROLL ? lerp(TOP + 0.26, y + r, up) + 0.55 * hop(up, 0, 1) : y + r, C.z); bale.scale.set(r, r, 1); bale.rotation.z = -(far - LEFT) / 0.13; roll.scale.z = t < ROLL ? lerp(0.42, 1, up) : 1
        if (done > 0) { roll.position.x += 0.9 * done; roll.position.y -= 0.05 * done }
        g.setDrawRange(0, Math.round(((far - LEFT) / LONG) * N) * 18); cloth.visible = t > ROLL
        // The weaver: at work, proud, and then not.
        const walk = ramp(t, ROLL + 0.8, SEE - 0.4), shock = hold(t, SEE + 0.5, SEE + 0.65, LIFT + 0.3, LIFT + 0.6), glad = hold(t, LIFT + 0.7, LIFT + 0.9, END - 0.6, END - 0.2), stand = C.z - DEEP / 2 - 0.27, z0 = C.z, wx = lerp(loom.position.x - 0.58, WX, Math.max(0, (walk - 0.12) / 0.88)), wz = lerp(z0, stand, Math.min(1, walk / 0.12))
        weaver.position.set(wx, TOP + (weaving ? 0.13 : 0) + step(t) * (walk > 0 && walk < 1 ? 1 : 0) + 0.13 * glad * Math.abs(Math.sin(t * 8.5)), wz); weaver.rotation.y = walk < 0.1 ? Math.PI / 2 : walk < 1 ? Math.PI / 2 : 0.25 + shock * 0.45 * Math.sin(t * 3); const snip = hold(t, 2.05, 2.15, CUT + 0.2, CUT + 0.4)
        const work = weaving ? 1 : 0; weaver.r.rotation.x = -1.25 * work - 0.5 * beat * work - 1.45 * snip - 2.35 * shock - 2.7 * glad; weaver.l.rotation.x = -1.25 * work + 0.3 * beat * work - 0.4 * snip - 2.35 * shock - 2.7 * glad; weaver.r.rotation.z = -0.55 * shock; weaver.l.rotation.z = 0.55 * shock; scissors.visible = snip > 0; blades.forEach(({ b, s }) => (b.rotation.z = s * 0.4 * Math.abs(Math.cos(part(t, 2.1, CUT) * Math.PI * 1.5))))
        carriers.forEach(({ s, d }) => { const hold2 = C.z + s * (DEEP / 2 + 0.36) * (t < ROLL ? lerp(0.62, 1, up) : 1), go = t > CUT && t < LAID ? 1 : 0, off = ramp(t, LAID + 0.5, LAID + 1.2); d.position.set(roll.position.x - 0.12 + (done >= 1 ? 0 : 0) + 0.1 * off, TOP + step(t, s, 0.035) * go, hold2 + s * 0.05); d.rotation.y = Math.PI / 2; d.l.rotation.x = d.r.rotation.x = -1.15 * (1 - off) - 2.6 * glad * Math.abs(Math.sin(t * 6 + s)); if (off > 0) d.rotation.y = lerp(Math.PI / 2, s < 0 ? 0.3 : Math.PI - 0.3, off) })
        // The guests close in as soon as there is something to put a plate on.
        const used = [0, 0, 0, 0], dish = [0, 0, 0]
        seats.forEach(({ x, s, i }, k) => {
          const pass = ROLL + (LAID - ROLL) * (0.5 - Math.sin(Math.asin(1 - 2 * part(x, LEFT, LEFT + LONG)) / 3)), u = ramp(t, pass + 0.35, pass + 1), z = C.z + s * lerp(DEEP / 2 + 1.25, DEEP / 2 + 0.24, u), kind = (i * 3 + (i >> 2)) % 4, joy = hold(t, LIFT + 1, LIFT + 1.2, END - 0.6, END - 0.2)
          p.set(x, TOP + step(t, i) * (u > 0 && u < 1 ? 1 : 0) + 0.11 * joy * Math.abs(Math.sin(t * 8 + i * 1.7)), z); kinds[kind].put(used[kind]++, p, q.setFromEuler(e.set(0, (s > 0 ? Math.PI : 0) + 0.18 * Math.sin(t * 1.3 + i), 0)), 0.92 + 0.08 * dice(i))
          if (k % 2 || dots.some((d) => Math.abs(C.x + d.x - x) < 0.6 && s < 0)) return; const v = part(t, pass + 0.85, pass + 1.2), what = (k >> 1) % 3
          p.set(x + 0.32, y + 0.008 + 0.25 * hop(v, 0, 1), C.z + s * lerp(DEEP / 2 + 0.1, DEEP / 2 - 0.17, v)); DISH[what].put(dish[what]++, p, q.identity(), v > 0 ? pop(Math.min(1, v * 2)) * 0.95 : 0)
        }); kinds.forEach((k, i) => { for (let j = used[i]; j < k.n; j++) k.put(j, p, q, 0); k.send() }); DISH.forEach((k, i) => { for (let j = dish[i]; j < k.n; j++) k.put(j, p, q, 0); k.send() })
        // Clink, clink. They have not noticed anything, and never will.
        pair.forEach(({ at, who, cup, mark, i }) => {
          const put = part(t, PUT - 0.3 + i * 0.45, PUT + i * 0.45), lift = ramp(t, LIFT + i * 0.3, LIFT + 0.45 + i * 0.3), come = ramp(t, SEE - 0.4 + i * 0.2, SEE + 0.9 + i * 0.2), s = i ? 1 : -1, wz2 = C.z - lerp(DEEP / 2 + 1.7, DEEP / 2 + 0.17, come), wx2 = at.x + s * 0.1; who.position.set(wx2, TOP + step(t, i) * (come > 0 && come < 1 ? 1 : 0) + 0.1 * glad * Math.abs(Math.sin(t * 8 + i)) * part(t, LIFT + 1.4, LIFT + 1.6), wz2); who.rotation.y = -s * (0.15 + 0.35 * hold(t, PUT + 0.5, PUT + 0.7, LIFT - 0.3, LIFT)); who.visible = t > LAID - 0.4
          const held = V(wx2 + s * 0.02, TOP + 0.33 + 0.1 * lift + who.position.y - TOP, wz2 + 0.2); cup.visible = who.visible; const k = put * put * (1 - lift); cup.position.lerpVectors(held, at, k); cup.rotation.x = -0.45 * hold(t, LIFT + 0.75, LIFT + 1, LIFT + 1.7, LIFT + 1.9)
          const reach = lerp(-1.35, -1.05, k) - 0.35 * lift; who.r.rotation.x = who.l.rotation.x = reach; who.r.rotation.z = -0.3; who.l.rotation.z = 0.3; who.rotation.x = 0.16 * k; mark.visible = t > PUT + i * 0.45
        })
      },
    }
  },
})
