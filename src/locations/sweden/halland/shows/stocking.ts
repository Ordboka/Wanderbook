import * as T from 'three'
import { TAU, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, pace } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { NAME, clear, hush, leap, stand, walk } from '../stage'

export const title = 'One stocking for the regiment'
const RED = '#b5242e', BLUE = '#23407e', WOOL = '#f6efdf'

export default defineFinale({
  text: 'Between 1759 and 1762 one merchant in Laholm sent the Swedish army about 49,500 pairs of stockings. All of them were knitted at home in the south of Halland. A knitter could finish one stocking in a day. One, not a pair.',
  source: 'https://lup.lub.lu.se/search/files/61426374/Gods_kvinnor_och_stickning_Per_G_ran_Johansson.pdf',

  // An officer needs a stocking for his regiment. Three women in Halland knit exactly that, with the name on it. It fits: everybody gets in. Seen from inland, with the sea behind.
  show(stage) {
    const { kit, sound, sparks } = stage, { g, w, to, floor } = stand(stage, true); clear(stage); { const m = w(6, 0, 9); hush(stage, m.x, m.z, 9) }
    const KNIT = 2.0, TOE = 9.1, IN = 11.3, CRAWL = 13.7, POP = 16.0, END = 19.3, N = 10
    // ---------- the shape of it: a leg to the right, and a foot towards us ----------
    const X0 = -0.6, Z0 = 8.0, way = new T.CatmullRomCurve3([V(X0, 0, Z0), V(X0 + 2, 0, Z0), V(X0 + 4, 0, Z0), V(X0 + 6, 0, Z0), V(X0 + 8, 0, Z0), V(X0 + 10, 0, Z0), V(X0 + 11.4, 0, Z0 + 0.1), V(X0 + 12.35, 0, Z0 + 0.95), V(X0 + 12.6, 0, Z0 + 2.3)], false, 'centripetal'), long = way.getLength()
    const ROWS = 168, SIDES = 18, spine = Array.from({ length: ROWS + 1 }, (_, i) => { const s = i / ROWS, p = way.getPointAt(s), d = way.getTangentAt(s), hw = lerp(1.18, 0.98, ramp(s, 0, 0.75)) * lerp(1, 0.78, ramp(s, 0.76, 0.9)) * Math.sqrt(Math.max(0, 1 - ramp(s, 0.93, 1) ** 2)); return { s, p, d, hw, y: 0 } })
    { const raw = spine.map(({ p }) => Math.max(...[-0.9, -0.45, 0, 0.45, 0.9].flatMap((a) => [-0.4, 0, 0.4].map((b) => floor(p.x + b, p.z + a))))); spine.forEach((q, i) => { let s = 0, n = 0; for (let k = -9; k <= 9; k++) { s += raw[Math.min(ROWS, Math.max(0, i + k))]; n++ } q.y = s / n + 0.03 }) }
    // ---------- the knitting: every stitch is a V, and has one colour ----------
    const PX = 8, NX = 208, NY = 34, STITCH = long / NX, name = spell(NAME, stage), size = 9.7 / name.wide, mid = X0 + 5.65, ink = name.strokes.flatMap((s) => Array.from({ length: Math.ceil(s.long / 0.03) + 1 }, (_, i) => s.at(i / Math.ceil(s.long / 0.03))))
    const star = (x: number, y: number) => { const a = Math.abs(x), b = Math.abs(y), m = Math.max(a, b), n = Math.min(a, b); return m <= 6 && n >= 1 && m - n > 1 && m - n <= 5 && m + n <= 9 }
    const color = (i: number, j: number) => { // i along the leg, j across, 0 at the top of the picture
      if (i < 13) return i % 6 < 3 ? BLUE : WOOL
      if (i > NX - 15) return BLUE
      if (i > 163 && i < 180 && j < 15 - Math.abs(i - 171) * 0.8) return BLUE // the heel
      const e = Math.min(j, NY - 1 - j); if (e === 3 || (e === 4 && i % 4 < 2) || (e === 2 && i % 4 > 1)) return BLUE
      const x = (X0 + (i + 0.5) * STITCH - mid) / size, y = ((NY - 1) / 2 - j) * ((2.16 / NY) / size)
      if (Math.abs(x) < name.wide / 2 + 0.12) return Math.abs(y) < 0.62 && ink.some((p) => Math.abs(p.x - x) < 0.13 && Math.hypot(p.x - x, p.y - y) < 0.082) ? RED : WOOL
      for (const c of [160, 188]) if (star(i - c, j - (NY - 1) / 2)) return RED
      return i > 165 && (i + j) % 6 === 0 ? RED : WOOL
    }
    const cells = Array.from({ length: NX }, (_, i) => Array.from({ length: NY }, (_, j) => { const c = new T.Color(color(i, j)).convertLinearToSRGB(); return [c.r, c.g, c.b] })), data = new Uint8Array(NX * PX * NY * PX * 4)
    for (let v = 0; v < NY * PX; v++) for (let u = 0; u < NX * PX; u++) { const j = Math.floor(v / PX), a = Math.abs((v % PX) + 0.5 - PX / 2) / (PX / 2), k = u / PX - a * 0.55 + 0.3, i = Math.min(NX - 1, Math.max(0, Math.floor(k))), f = k - Math.floor(k), shade = (f < 0.16 ? 0.72 : 1) * (a > 0.8 ? 0.8 : a < 0.16 ? 0.84 : 1), c = cells[i][j], o = (v * NX * PX + u) * 4; data.set([c[0] * 255 * shade, c[1] * 255 * shade, c[2] * 255 * shade, 255], o) }
    const map = new T.DataTexture(data, NX * PX, NY * PX); map.colorSpace = T.SRGBColorSpace; map.magFilter = T.LinearFilter; map.minFilter = T.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 8; map.needsUpdate = true
    const pos = new Float32Array((ROWS + 1) * (SIDES + 1) * 3), uv: number[] = [], ix: number[] = []
    for (let i = 0; i <= ROWS; i++) for (let k = 0; k <= SIDES; k++) { uv.push(i / ROWS, (1 - Math.cos((k / SIDES) * Math.PI)) / 2); if (i < ROWS && k < SIDES) { const q = i * (SIDES + 1) + k; ix.push(q, q + 1, q + SIDES + 1, q + 1, q + SIDES + 2, q + SIDES + 1) } }
    const geo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(ix), sock = new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: 0.95, side: T.DoubleSide })); sock.userData.keep = sock.userData.ghost = sock.userData.live = true; sock.castShadow = sock.receiveShadow = true; sock.frustumCulled = false; g.add(sock)
    // There is a small lake just where they start.
    for (let i = 0; i < 9; i++) kit.box(g, i % 2 ? '#a98a64' : '#9a7c58', 0.2, 0.035, 0.5, -0.25 + i * 0.205, 0.545, 8.86)
    const at = (s: number) => spine[Math.min(ROWS, Math.max(0, Math.round(s * ROWS)))]

    // ---------- the regiment, with one foot bare ----------
    const G = (o: T.Object3D, x: number, z: number, up = 0) => o.position.set(x, floor(x, z) + up, z)
    const troop = Array.from({ length: N }, (_, i) => { const o = kit.live(g), m = kit.live(o), d = doll(kit, m, '#2a4f94', { trousers: '#f1dfa4', hair: ['#e2c069', '#6d4630', '#a8623a', '#2b2430'][i % 4] }), arms = [-1, 1].map((s) => limb(kit, d, '#2a4f94', s)); kit.disk(d, '#20232c', 0.15, 0.02, 0, 0.485, 0, 0.15, 3).rotation.y = Math.PI; kit.disk(d, '#20232c', 0.09, 0.07, 0, 0.49, 0, 0.075); kit.box(d, '#f2c230', 0.012, 0.17, 0.012, 0, 0.15, 0.1); kit.box(d, '#20232c', 0.075, 0.05, 0.11, -0.045, 0, 0.012); const bare = kit.live(d, 0.045, 0.06, 0); kit.box(bare, '#f3b795', 0.07, 0.1, 0.085, 0, 0, 0); kit.box(bare, '#f3b795', 0.072, 0.035, 0.14, 0, -0.03, 0.03); return { o, m, arms, bare, x: -1.35 - Math.floor(i / 2) * 0.46, z: 8.3 + (i % 2) * 0.52 } })
    const boss = kit.live(g), him = doll(kit, boss, '#b5402f', { trousers: '#f4efe3', hair: '#efece4' }), hand = [-1, 1].map((s) => limb(kit, him, '#b5402f', s)); kit.disk(him, '#20232c', 0.18, 0.02, 0, 0.485, 0, 0.18, 3).rotation.y = Math.PI; kit.disk(him, '#20232c', 0.1, 0.09, 0, 0.49, 0, 0.085); kit.ball(him, '#f7f4ec', 0.035, 0, 0.6, 0.03, 0.07); for (const s of [-1, 1]) { kit.ball(him, '#efece4', 0.03, s * 0.028, 0.395, 0.09, 0.013, 0.016); kit.box(him, '#f2c230', 0.07, 0.02, 0.09, s * 0.1, 0.335, 0) } boss.scale.setScalar(1.18)
    // His order is a drawing: one stocking.
    const order = kit.live(hand[1], 0.02, -0.2, 0.03); order.rotation.x = 1.35; kit.box(order, '#fffdf2', 0.27, 0.34, 0.01, 0, -0.02, 0); kit.cut(order, RED, [[-0.07, 0.28], [0.02, 0.28], [0.02, 0.12], [0.1, 0.08], [0.1, 0.02], [-0.04, 0.02], [-0.07, 0.08]], 0.008, 0, 0, 0.004); kit.box(order, BLUE, 0.09, 0.03, 0.012, -0.025, 0.245, 0.006)
    // ---------- three women who never stop ----------
    const women = [['#3f6f8a', '#f4efe3'], ['#8a3040', '#e8c766'], ['#4f7a4a', '#dfe6ee']].map(([coat, scarf], i) => { const o = kit.live(g), d = doll(kit, o, coat, { scarf, skirt: ['#33415e', '#5a4a3c', '#6b3038'][i], hair: '#c9c5bd' }), arms = [-1, 1].map((s) => limb(kit, d, coat, s)), pins = arms.map((a, k) => { const p = kit.live(a, 0, -0.17, 0.02); kit.rod(p, '#c9a062', [0, 0, -0.12], [0, 0, 0.55], 0.016); kit.ball(p, k ? RED : '#c9a062', 0.03, 0, 0, -0.13); return p }); o.scale.setScalar(1.3); const wool = kit.live(g), c = [BLUE, RED, WOOL][i]; kit.ball(wool, c, 0.3); for (let k = 0; k < 7; k++) { const r = kit.ring(wool, i === 2 ? '#ded3ba' : i ? '#d23c46' : '#3a5ca6', 0.29, 0.022); r.rotation.set(k * 1.1, k * 0.8, 0) } const yarn = kit.live(g); kit.rod(yarn, c, [0, 0, 0], [1, 0, 0], 0.014); return { o, d, arms, pins, wool, yarn, side: (i - 1) * 0.72 } })
    // Whoever got in first is at the toe, and that is where stockings wear out.
    const face = kit.live(g), head = doll(kit, face, '#2a4f94', { hair: '#e2c069' }); const frill = kit.live(g); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; kit.tube(frill, BLUE, [[Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.05], [Math.cos(a + 0.3) * 0.2, Math.sin(a + 0.3) * 0.2, 0.03]], 0.014) }
    const enter = (i: number) => IN + i * 0.2, seat = (i: number) => 0.955 - i * 0.1, a = V(), b = V(), X = V(1, 0, 0), toe = spine[ROWS]
    const MARCH = '67:.5 67:.25 67:.25 72:1 72:.5 74:.5 76:.5 72:.5 79:1 76:.5 77:.25 76:.25 74:.5 71:.5 67:1 67:1 67:.5 67:.25 67:.25 72:1 76:.5 74:.5 72:.5 74:.5 76:1 72:2'
    return {
      seconds: END,
      cues: [
        ...beat(0.15, 0.27, 6, (i) => sound.note(48 + (i % 2) * 4, { voice: 'wood', dur: 0.06, vol: 0.1 })), [0.7, () => sound.tune('60:.5 60:.5 65:1', { bpm: 230, voice: 'brass', vol: 0.06 })], [1.35, () => { for (let i = 0; i < 3; i++) sound.glide(620 + i * 70, 520 + i * 70, { dur: 0.22, vol: 0.05, delay: i * 0.07, type: 'triangle' }) }],
        ...beat(KNIT, 0.12, 59, (i) => sound.note(i % 2 ? 98 : 93, { voice: 'wood', dur: 0.03, vol: 0.07 })), [KNIT, () => sound.tune('62:.5 67:.5 67:.5 71:.5 69:.5 67:.5 69:1 66:.5 62:1 62:.5 69:.5 69:.5 72:.5 71:.5 69:.5 71:1 67:1 62:.5 67:.5 67:.5 71:.5 69:.5 67:.5 74:1 71:.5 69:1 71:.5 69:.5 66:.5 62:.5 66:.5 69:.5 67:2', { bpm: 252, voice: 'glass', vol: 0.09 })],
        ...beat(KNIT, 0.95, 8, (i) => { for (const n of [[43, 59], [43, 59], [50, 57], [50, 60], [43, 59], [43, 59], [50, 57], [43, 59]][i]) sound.note(n, { voice: 'organ', dur: 0.85, vol: 0.035 }) }), [TOE, () => { sound.tune('67:.5 71:.5 74:1.5', { bpm: 240, voice: 'glass', vol: 0.11 }) }],
        [IN - 0.75, () => sound.glide(500, 330, { dur: 0.35, vol: 0.05, type: 'triangle' })], [IN - 0.35, () => sound.tune('79:.25 79:.25 84:.75', { bpm: 220, voice: 'brass', vol: 0.07 })], ...Array.from({ length: N }, (_, i): Cue => [enter(i) + 0.45, () => { sound.note(50 + i, { voice: 'wood', dur: 0.1, vol: 0.2 }); sound.hiss({ from: 500, to: 900, dur: 0.25, vol: 0.09 }) }]),
        [CRAWL, () => sound.tune(MARCH, { bpm: 176, voice: 'brass', vol: 0.06 })], ...beat(CRAWL, 0.341, 13, (i) => { sound.note(i % 2 ? 45 : 38, { voice: 'wood', dur: 0.12, vol: 0.2 }); sound.hiss({ from: 400, to: 250, dur: 0.12, vol: 0.09 }) }),
        [POP - 0.35, () => sound.glide(180, 700, { dur: 0.35, vol: 0.06, type: 'triangle' })], [POP, () => { sound.note(84, { voice: 'wood', dur: 0.08, vol: 0.3 }); const p = toe.p; sparks.burst(w(p.x, toe.y + 0.45, p.z + 0.1), { n: 16, colors: [BLUE, '#3a5ca6'], up: 1, speed: 0.7, size: 0.03 }) }], [POP + 0.75, () => sound.glide(420, 260, { dur: 0.5, vol: 0.06, type: 'triangle' })],
        [END - 1.3, () => { sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 230, voice: 'brass', vol: 0.07 }); for (const n of [43, 55, 59, 62]) sound.note(n, { voice: 'organ', dur: 1.3, vol: 0.035 }) }],
      ],
      shots: [
        { at: 0, turn: 176, pitch: 20, near: 0.075, target: to(-1.4, 0.85, 9.1) }, { at: 1.4, turn: 180, pitch: 18, near: 0.06, target: to(-0.75, 0.85, 9.1) }, { at: 2.9, turn: 182, pitch: 28, near: 0.14, target: to(1.2, 0.7, 8.4) }, { at: 5.2, turn: 182, pitch: 36, near: 0.26, target: to(4.6, 0.6, 8.4) }, { at: TOE - 1, turn: 180, pitch: 50, near: 0.47, target: to(6.2, 0.4, 8.3) }, { at: TOE + 0.9, turn: 180, pitch: 50, near: 0.5, target: to(5.8, 0.4, 8.3) },
        { at: IN - 0.5, turn: 172, pitch: 24, near: 0.13, target: to(-0.4, 0.8, 8.7) }, { at: IN + 1.2, turn: 174, pitch: 26, near: 0.16, target: to(0.3, 0.7, 8.6) }, { at: CRAWL + 0.4, turn: 180, pitch: 44, near: 0.45, target: to(6, 0.5, 8.4) }, { at: CRAWL + 1.5, turn: 180, pitch: 44, near: 0.45, target: to(6.2, 0.5, 8.4) },
        { at: POP - 0.1, turn: 172, pitch: 20, near: 0.07, target: to(toe.p.x - 0.2, toe.y + 0.35, toe.p.z) }, { at: POP + 1.5, turn: 172, pitch: 20, near: 0.07, target: to(toe.p.x - 0.2, toe.y + 0.35, toe.p.z) }, { at: END - 0.6, turn: 180, pitch: 48, near: 0.5, target: to(6, 0.4, 8.3) }, { at: END, turn: 180, pitch: 48, near: 0.5, target: to(6, 0.4, 8.3) },
      ],
      light: (t) => ({ night: 0, sky: ['#86b7dd', '#fdeccb'], sun: '#ffe2ae', much: 0.8 * hold(t, 0, 0.6, END - 0.6, END) }),
      play(t) {
        const made = t < KNIT ? 0.012 : lerp(0.012, 1, pace(t, KNIT, TOE, 0.05)), crawl = hold(t, CRAWL - 0.1, CRAWL + 0.3, POP - 0.5, POP - 0.2) + 0.55 * hold(t, POP + 1.6, POP + 2, END, END + 1), open = hold(t, IN - 0.5, IN - 0.1, IN + 2.5, IN + 2.9)
        const inside = Array.from({ length: N }, (_, i) => { const k = part(t, enter(i) + 0.42, enter(i) + 0.42 + 2.2 * (1 - i * 0.05)); return k > 0 ? { s: lerp(0.01, seat(i), 1 - (1 - k) ** 1.5), i, k } : undefined }).filter((v) => !!v)
        // Cloth on the ground, with whoever is inside.
        for (let i = 0; i <= ROWS; i++) {
          const { s, p, d, hw, y } = spine[i]; let h = 0.24 + 0.5 * open * Math.exp(-s * 16) + 0.03 * Math.sin(s * 60) * (1 - ramp(s, 0.9, 1)), lift = 0
          for (const m of inside) { const e = Math.exp(-(((s - m.s) * long) ** 2) / 0.17); h += e * (0.3 + 0.05 * Math.abs(Math.sin(t * 11 + m.i)) * (m.k < 1 ? 1 : 0)); lift += e * crawl * 0.3 * Math.max(0, Math.sin(t * 9.2 + m.i * 1.35)) } h *= ramp(s, 1.003, 0.93) * 0.55 + 0.45
          const sway = crawl * 0.07 * Math.sin(t * 9.2 - s * 30), tight = 1 - 0.14 * ramp(inside.length, 0, N)
          for (let k = 0; k <= SIDES; k++) { const c = Math.cos((k / SIDES) * Math.PI), q = Math.sin((k / SIDES) * Math.PI) ** 0.75, o = (i * (SIDES + 1) + k) * 3, r = hw * tight; pos[o] = p.x + d.z * c * r + d.x * sway; pos[o + 1] = y - 0.12 + (h + lift + 0.12) * q; pos[o + 2] = p.z - d.x * c * r + d.z * sway + 0.4 * sway }
        }
        geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.setDrawRange(0, Math.round(made * ROWS) * SIDES * 6)
        // The women walk ahead of their work, each with a ball of wool that rolls before her.
        const edge = at(made), run = t > KNIT && t < TOE
        women.forEach(({ o, arms, pins, wool, yarn, side }, i) => {
          const off = ramp(t, TOE, TOE + 0.7), fwd = 0.42, x = edge.p.x + edge.d.x * fwd - edge.d.z * side * (made > 0.95 ? 1 - 0.3 * ramp(made, 0.95, 1) : 1), z = edge.p.z + edge.d.z * fwd + edge.d.x * side, tx = [10.2, 10.75, 11.3][i], tz = 10.0 + (i % 2) * 0.12
          const fixed = t > POP + 0.55 && i === 2 ? ramp(t, POP + 0.55, POP + 0.95) : 0, px = lerp(lerp(x, tx, off), toe.p.x - 0.62, fixed), pz = lerp(lerp(z, tz, off), toe.p.z + 0.1, fixed); G(o, px, pz, (px > -0.35 && px < 1.5 && pz > 8.5 ? Math.max(0, 0.58 - floor(px, pz)) : 0) + ( run || (off > 0 && off < 1) || (fixed > 0 && fixed < 1) ? 0.035 * Math.abs(Math.sin(t * 14 + i)) : 0))
          const back = Math.atan2(-edge.d.x, -edge.d.z); o.rotation.y = lerp(back + 0.45, i === 2 ? 1.2 : 0.15, off) + (t < KNIT ? 0.8 * (1 - ramp(t, KNIT - 0.4, KNIT)) : 0); if (fixed) o.rotation.y = 1.3
          const c = Math.sin(t * 26 + i * 2) * (run || (t > IN && t < POP) ? 1 : 0); arms.forEach((r, s) => { r.rotation.set(-1.15 + 0.12 * c * (s ? 1 : -1) - 0.9 * hold(t, POP + 0.95, POP + 1.1, END, END + 1) * (i === 2 && s ? 1 : 0), 0, (s ? -1 : 1) * 0.3); pins[s].rotation.set(1.25 + 0.1 * c, (s ? -1 : 1) * (0.35 + 0.12 * c), 0) })
          const u = Math.min(1, made + 0.12), r = lerp(0.95, 0.25, made), e = at(Math.min(1, u)), over = Math.max(0, made + 0.12 - 1) * long, bx = lerp(e.p.x + e.d.x * (over + 0.2) - e.d.z * side * 1.15, tx + 0.3, off), bz = lerp(e.p.z + e.d.z * (over + 0.2) + e.d.x * side * 1.15, tz + 0.28, off); wool.scale.setScalar(r); G(wool, bx, bz, 0.28 * r); wool.rotation.z = -made * 40; wool.visible = t < END
          o.updateMatrixWorld(); a.set(0, 0.3, 0.2).applyMatrix4(o.matrix); b.copy(wool.position).sub(a); yarn.position.copy(a); yarn.quaternion.setFromUnitVectors(X, b.clone().normalize()); yarn.scale.set(b.length(), 1, 1); yarn.visible = t < TOE + 0.1
        })
        // An order, a look at the result, and a decision.
        const show = hold(t, 0.35, 0.65, 1.5, 1.8), puzzled = hold(t, IN - 1.0, IN - 0.8, IN - 0.5, IN - 0.35), point = hold(t, IN - 0.4, IN - 0.2, IN + 2.3, IN + 2.6), cheer = hold(t, CRAWL + 0.2, CRAWL + 0.4, END, END + 1); G(boss, -1.0, 9.6, 0.05 * hop(t, IN - 0.4, IN - 0.1))
        boss.rotation.y = lerp(0.5, 0.25, show) + 0.5 * Math.sin((t - IN) * 9) * puzzled - 0.9 * point + 0.9 * cheer; hand[1].rotation.set(-1.5 * Math.max(show, 0.25 * (t < KNIT ? 1 : 0)) - 1.3 * point, 0, 0.35 * show + 0.6 * point); hand[0].rotation.set(-2.5 * puzzled - 2.3 * cheer, 0, -0.35 * puzzled + 0.35 * cheer); order.visible = t < KNIT + 1.5
        troop.forEach(({ o, m, arms, bare, x, z }, i) => {
          const go = enter(i), cold = t < go - 0.3 ? 1 : 0, mouth: [number, number] = [X0 - 0.45, Z0 + 0.1], run = go + 0.18 - 0.3; o.visible = t < go + 0.62; o.scale.setScalar(1.08); m.rotation.set(0, 0, 0);
          if (t < run - 0.42 + 0.3) { G(o, x, z, 0.07 * Math.abs(Math.sin(t * 8 + i * 1.3)) * cold); o.rotation.y = 0.35; m.rotation.z = -0.1; bare.position.set(0.05, 0.12, 0.05) } else if (t < go + 0.18) { walk(o, t, [x, z], mouth, run - 0.12, go + 0.18, floor, 24, 0.09); bare.position.set(0.045, 0.06, 0) }
          else { const k = part(t, go + 0.18, go + 0.6); leap(o, k, a.set(mouth[0], floor(...mouth), mouth[1]), b.set(X0 + 0.75, spine[0].y + 0.12, Z0), 0.3); o.rotation.y = Math.PI / 2; m.rotation.x = 1.45 * ramp(k, 0, 0.6) }
          arms.forEach((r, s) => r.rotation.set(t > go + 0.1 ? -2.9 : -0.5 - 0.3 * Math.abs(Math.sin(t * 9 + i)), 0, (s ? 1 : -1) * 0.25))
        })
        // The first hole.
        const k = part(t, POP, POP + 0.25), out = Math.min(1, k * 1.2); face.visible = frill.visible = t > POP; const y = toe.y + 0.2; const shy = hold(t, POP + 1.2, POP + 1.3, POP + 1.75, POP + 1.9); face.position.set(toe.p.x + 0.02, toe.y - 0.42 + 0.36 * out - 0.24 * shy, toe.p.z - 0.42); face.rotation.set(0.3, 0, 0); face.scale.setScalar(1.15); head.rotation.y = 0.6 * Math.sin((t - POP) * 5) * hold(t, POP + 0.3, POP + 0.4, POP + 1.6, POP + 1.8); frill.position.set(toe.p.x + 0.02, y + 0.13, toe.p.z - 0.31); frill.rotation.x = -1.2; frill.scale.setScalar(1.1)
      },
    }
  },
})
