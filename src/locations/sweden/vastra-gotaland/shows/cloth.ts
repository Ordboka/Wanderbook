import * as T from 'three'
import { dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, chord } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ground } from '../ground'
import { NAME, quiet } from '../stage'

export const title = 'The cloth that hides the pedlars'

export default defineFinale({
  text: 'Pedlars from these parts sold their goods all over Sweden, and paid no duty on any of it. In 1620 the king gave them a choice: stop, or found a town, where he could tax them. The town is Borås. People still call it the textile town.',
  source: 'https://sv.wikipedia.org/wiki/Bor%C3%A5s',

  // Two weavers throw a shuttle to each other, and the name comes out of the loom while the pedlars walk off with it. Then the taxman comes. What pedlars? There is only a cloth here.
  show(stage) {
    const { kit, root, sound } = stage, land = ground(), floor = (x: number, z: number) => Math.max(0.06, land.floor(x, z))
    const GO = 1.5, WOVEN = 10.8, CUT = 11.5, COMES = 11.9, HIDE = 12.9, COIN = 16.7, END = 19.2, X = 14.75, Z = 8.45, LONG = 7.9, WIDE = 3.2, Y = 0.62, G = floor(X + 0.6, Z), SB = 0.31, mid: [number, number, number] = [10.9, 0.8, 8.6]

    // ---------- the cloth, thread by thread ----------
    const PX = 0.02, w = Math.round(LONG / PX), h = Math.round(WIDE / PX), data = new Uint8Array(w * h * 4), name = spell(NAME, stage), size = (LONG - 0.5) / name.wide, ink = new Uint8Array(w * h), R = 0.082 * size / PX
    for (const s of name.strokes) for (let i = 0, n = Math.ceil((s.long * size) / PX) * 2; i <= n; i++) { const p = s.at(i / n), cx = w / 2 + (p.x * size) / PX, cy = h / 2 + ((p.y - 0.06) * size) / PX; for (let a = Math.floor(cx - R); a <= cx + R; a++) for (let b = Math.floor(cy - R); b <= cy + R; b++) if (Math.hypot(a - cx, b - cy) < R && a >= 0 && b >= 0 && a < w && b < h) ink[b * w + a] = 1 }
    const PAINTS = ['#a5302b', '#fff3da', '#24487c', '#e0a92e'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(y, h - 1 - y), k = ink[y * w + x] ? 1 : e < 3 ? 2 : e < 5 ? 1 : e < 11 ? ((x + e) % 8 < 4 ? 3 : 2) : e < 13 ? 1 : 0, thread = 0.9 + 0.1 * ((x + y) % 2) + 0.05 * (dice(x) - 0.5); for (let c = 0; c < 3; c++) data[(y * w + x) * 4 + c] = Math.min(255, PAINTS[k][c] * thread); data[(y * w + x) * 4 + 3] = 255 }
    const map = new T.DataTexture(data, w, h); map.colorSpace = T.SRGBColorSpace; map.magFilter = T.LinearFilter; map.minFilter = T.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true
    const NX = 110, NZ = 20, geo = new T.PlaneGeometry(1, 1, NX, NZ), pos = geo.attributes.position as T.BufferAttribute, cloth = new T.Mesh(geo, new T.MeshStandardMaterial({ map, roughness: 0.95, side: T.DoubleSide })); cloth.userData.keep = true; cloth.frustumCulled = false; cloth.castShadow = cloth.receiveShadow = true; root.add(cloth)

    // ---------- the loom, so wide that it takes two ----------
    const loom = kit.live(root, X, G, Z), wood = '#a9764a', dark = '#7d5434', D = WIDE / 2 + 0.2; for (const x of [0.0, 1.35]) for (const s of [-1, 1]) { kit.box(loom, wood, 0.11, 1.45, 0.11, x, -0.1, s * D); kit.box(loom, dark, 0.2, 0.06, 0.2, x, -0.04, s * D) } for (const s of [-1, 1]) { kit.box(loom, wood, 1.46, 0.09, 0.09, 0.67, 1.28, s * D); kit.box(loom, wood, 1.46, 0.09, 0.09, 0.67, 0.18, s * D) } for (const x of [0.0, 0.62, 1.35]) kit.box(loom, wood, 0.09, 0.09, D * 2, x, 1.33, 0)
    kit.rod(loom, dark, [0.02, Y - 0.05, -D], [0.02, Y - 0.05, D], 0.05); kit.rod(loom, dark, [1.35, Y, -D], [1.35, Y, D], 0.085); kit.rod(loom, '#a5302b', [1.35, Y, -D + 0.12], [1.35, Y, D - 0.12], 0.11)
    const warps = [0, 1].map((k) => { const g = kit.live(loom); for (let i = k; i < 54; i += 2) { const z = -WIDE / 2 + 0.04 + (i / 53) * (WIDE - 0.08), c = i < 5 || i > 48 ? '#24487c' : i % 5 ? '#c4514a' : '#fff3da'; kit.rod(g, c, [0.36, 0, z], [0.72, 0.09, z], 0.006); kit.rod(g, c, [0.72, 0.09, z], [1.3, 0.0, z], 0.006) } return g }), frames = [0, 1].map((k) => { const g = kit.live(loom, 0.69 + k * 0.08, 0, 0); for (const y of [-0.16, 0.22]) kit.box(g, wood, 0.03, 0.035, WIDE + 0.1, 0, Y + y, 0); for (let i = 0; i < 26; i++) kit.rod(g, '#f4efe3', [0, Y - 0.15, -WIDE / 2 + 0.06 + (i * (WIDE - 0.12)) / 25], [0, Y + 0.23, -WIDE / 2 + 0.06 + (i * (WIDE - 0.12)) / 25], 0.004); for (const s of [-1, 1]) kit.rod(g, '#d9c59a', [0, Y + 0.24, s * 1.1], [0, 1.4, s * 1.1], 0.007); return g })
    const beater = kit.live(loom, 0.4, 1.36, 0); for (const s of [-1, 1]) kit.box(beater, wood, 0.05, 0.9, 0.06, 0, -0.88, s * (WIDE / 2 + 0.05)); kit.box(beater, dark, 0.07, 0.09, WIDE + 0.2, 0, -0.9, 0); kit.box(beater, dark, 0.06, 0.06, WIDE + 0.2, 0, -0.58, 0); for (let i = 0; i < 40; i++) kit.box(beater, '#d9c59a', 0.012, 0.28, 0.012, 0, -0.84, -WIDE / 2 + 0.05 + i * 0.079)
    const shuttle = kit.live(root); { const m = kit.ball(shuttle, '#e0b06a', 0.04, 0, 0, 0, 0.03, 0.15); m.name = 'shuttle'; kit.ball(shuttle, '#fff3da', 0.026, 0, 0.018, 0, 0.022, 0.075) } const thread = kit.live(root); kit.box(thread, '#fff3da', 0.012, 0.012, 1, 0, 0, 0.5)
    const weavers = [1, -1].map((s) => { const g = doll(kit, root, s > 0 ? '#2f6f78' : '#c98a2e', { skirt: s > 0 ? '#24487c' : '#7a3f34', scarf: s > 0 ? '#f4efe3' : '#c8402f' }), a = [-1, 1].map((k) => limb(kit, g, s > 0 ? '#2f6f78' : '#c98a2e', k, 0.19)); g.scale.setScalar(1.15); kit.box(g, '#f4efe3', 0.15, 0.17, 0.02, 0, 0.05, 0.115); return { g, a, s } })
    const shears = kit.live(root), blades = [-1, 1].map((s) => { const b = kit.live(shears); kit.box(b, '#c9ced1', 0.32, 0.012, 0.05, -0.16, 0, s * 0.01); const r = kit.ring(b, '#33394a', 0.05, 0.012, 0.09, 0, s * 0.05); r.rotation.x = Math.PI / 2; return b }); kit.ball(shears, '#33394a', 0.02)

    // ---------- the pedlars, each with a pack ----------
    const COATS = ['#3f4a5f', '#5f4632', '#4f5a3c', '#6a3a3a', '#38505a'], men = [0, 1, 2, 3, 4].flatMap((k) => [1, -1].map((s) => { const i = k * 2 + (s > 0 ? 0 : 1), c = COATS[(k + (s > 0 ? 0 : 2)) % 5], g = doll(kit, root, c, { trousers: '#d9c59a', hat: '#2b2622', hair: ['#6d4630', '#c9a04a', '#3f2f26'][i % 3] }), a = [-1, 1].map((q) => limb(kit, g, c, q, 0.19)); kit.ball(g, '#c9a46a', 0.1, 0, 0.27, -0.14, 0.11, 0.075); for (const u of [-0.05, 0.05]) kit.box(g, i % 2 ? '#24487c' : '#a5302b', 0.022, 0.2, 0.15, u, 0.17, -0.145); return { g, a, s, k, i, u: 0.35 + k * 1.78 } }))
    // ---------- and the one with the book ----------
    const tax = doll(kit, root, '#26242b', { trousers: '#f4efe3', hat: '#26242b', tall: true, hair: '#e8e4da' }), hands = [-1, 1].map((s) => limb(kit, tax, '#26242b', s, 0.18)); for (const s of [-1, 1]) kit.ball(tax, '#e8e4da', 0.04, s * 0.085, 0.4, -0.01, 0.055); kit.box(tax, '#e0b23c', 0.03, 0.2, 0.215, 0, 0.15, 0).rotation.z = 0.5; kit.cone(tax, '#e0b23c', 0.03, 0.035, 0, 0.55, 0.09, 5); const book = kit.live(hands[0], -0.02, -0.2, 0.05); kit.box(book, '#7a2f27', 0.19, 0.02, 0.24); kit.box(book, '#fbf6e6', 0.17, 0.018, 0.22, 0, 0.014, 0)
    const helper = kit.live(root); kit.rod(helper, '#5f7fb8', [0, 0, 0], [0, 0.33, 0], 0.034); kit.ball(helper, '#f0c09a', 0.036, 0, 0.35, 0); const coin = kit.live(root), face2 = kit.disk(coin, '#f5c93a', 0.055, 0.016, 0, 0, 0, 0.055, 16); face2.rotation.x = Math.PI / 2; kit.halo(coin, '#ffe9a0', 0.5, 0, 0, 0.02, { always: true, strength: 0.6 })

    let cleared = false
    const p = V(), far = (t: number) => { const k = part(t, GO, WOVEN) * ((WOVEN - GO) / SB), i = Math.floor(k); return ((i + ramp(k - i, 0.35, 0.95)) / ((WOVEN - GO) / SB)) * LONG }, slide = (t: number) => -0.32 * ramp(t, CUT + 0.1, CUT + 0.6) - 0.5 * ramp(t, 14, 14.65) + 0.55 * ramp(t, 15.55, 16.15), STAND = V(9.7, 0, 10.72)
    const under = (t: number) => ramp(t, HIDE, HIDE + 0.5), sneak = (t: number) => hold(t, 13.85, 14, 14.65, 14.75) + hold(t, 15.4, 15.55, 16.15, 16.25), spots = men.map((m) => ({ m, x: 0, z: 0 })), left = (t: number) => X - far(t) + slide(t)
    // A slow walk for a loom, made up for this. The beat is the loom itself.
    const TUNE = ['57:1 60:1', '64:1 62:1', '60:.5 62:.5 64:1', '59:1 57:1'], N = Math.floor((WOVEN - GO) / SB)
    return {
      seconds: END,
      cues: [
        ...beat(0.35, 0.4, 3, (i) => sound.note(i % 2 ? 52 : 48, { voice: 'wood', dur: 0.1, vol: 0.12 })), ...beat(GO, SB, N, (i) => { sound.hiss({ from: i % 2 ? 1400 : 2100, to: i % 2 ? 2300 : 1200, dur: 0.12, vol: 0.07 }); sound.note(i % 2 ? 43 : 38, { voice: 'wood', dur: 0.09, vol: 0.24, delay: 0.2 }); sound.note(79, { voice: 'wood', dur: 0.03, vol: 0.06, delay: 0.21 }) }),
        ...beat(GO + 0.2, SB * 4, 7, (i) => { sound.tune(TUNE[i % 4], { bpm: 97, voice: 'brass', vol: 0.055 }); sound.note([45, 40, 41, 45][i % 4], { voice: 'organ', dur: 1.2, vol: 0.06 }) }), [CUT - 0.12, () => sound.hiss({ from: 5200, to: 2200, dur: 0.2, vol: 0.16 })], [CUT, () => { sound.note(88, { voice: 'glass', dur: 0.3, vol: 0.08 }); sound.tune('69:.5 72:.5 76:1', { bpm: 260, voice: 'brass', vol: 0.08 }) }],
        // Heavy steps, and then very light ones.
        ...beat(COMES, 0.27, 5, (i) => sound.note(i % 2 ? 36 : 33, { voice: 'brass', dur: 0.2, vol: 0.11 })), [HIDE, () => { sound.glide(700, 180, { dur: 0.35, vol: 0.09 }); sound.hiss({ from: 900, to: 250, dur: 0.5, vol: 0.14 }) }], ...[13.95, 15.5].flatMap((a) => beat(a, 0.1, 7, (i) => sound.note(i % 2 ? 76 : 73, { voice: 'wood', dur: 0.03, vol: 0.09 }))), [14.95, () => sound.tune('45:.5 50:1', { bpm: 200, voice: 'brass', vol: 0.09 })], ...beat(15.1, 0.2, 2, () => sound.hiss({ from: 300, to: 250, dur: 0.15, vol: 0.03 })),
        [COIN - 0.35, () => sound.glide(400, 800, { dur: 0.3, vol: 0.06 })], [COIN + 0.35, () => { sound.note(93, { voice: 'glass', dur: 0.9, vol: 0.16 }); sound.note(98, { voice: 'glass', dur: 0.9, vol: 0.12, delay: 0.09 }) }], [COIN + 0.75, () => sound.tune('64:.5 69:.5 73:.5 76:2', { bpm: 210, voice: 'brass', vol: 0.09 })], chord(sound, COIN + 1.2, [45, 57, 61, 64, 69], { dur: 1.3 }),
      ],
      shots: [
        { at: 0, turn: 24, pitch: 24, near: 0.1, target: [X + 0.4, G + 0.7, Z + 1.35] }, { at: GO + 1.2, turn: 12, pitch: 27, near: 0.11, target: [X + 0.2, G + 0.7, Z + 1.1] }, { at: 4.4, turn: -10, pitch: 34, near: 0.2, target: [13.2, 0.9, 8.8] }, { at: 8.6, turn: -8, pitch: 48, near: 0.285, target: mid }, { at: COMES, turn: -8, pitch: 48, near: 0.28, target: mid },
        { at: HIDE - 0.1, turn: -6, pitch: 26, near: 0.17, target: [10.6, 0.8, 9.6] }, { at: 13.9, turn: -6, pitch: 30, near: 0.18, target: [10.2, 0.75, 9.6] }, { at: 16.1, turn: -6, pitch: 30, near: 0.175, target: [10.2, 0.75, 9.6] }, { at: COIN, turn: -4, pitch: 20, near: 0.095, target: [STAND.x + 0.1, 0.95, STAND.z] }, { at: COIN + 0.6, turn: -4, pitch: 20, near: 0.095, target: [STAND.x + 0.1, 0.95, STAND.z] }, { at: COIN + 1.7, turn: -8, pitch: 48, near: 0.28, target: mid }, { at: END, turn: -8, pitch: 47, near: 0.27, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#6fb0e0', '#fff0cf'], sun: '#fff0cc', much: 0.6 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        if (!cleared) cleared = quiet(stage, 11.4, 8.4, 5.2)
        // ---------- weaving ----------
        const k = (t - GO) / SB, i = Math.floor(k), f = k - i, on = k >= 0 && t < WOVEN, throwNow = on ? ramp(f, 0, 0.5) : 0, side = on ? (i % 2 ? lerp(-1, 1, throwNow) : lerp(1, -1, throwNow)) : N % 2 && t >= WOVEN ? -1 : 1, hit = on ? hold(f, 0.5, 0.72, 0.78, 1) : 0, shed = on ? (i % 2 ? 1 : -1) * hold(f, 0, 0.1, 0.62, 0.85) : 0.15
        beater.rotation.z = -0.36 * hit + 0.12 * (1 - hit); warps.forEach((o, q) => { o.position.y = Y - 0.02; o.scale.y = 1.2 * shed * (q ? 1 : -1) || 0.01 }); frames.forEach((o, q) => (o.position.y = 0.07 * shed * (q ? 1 : -1))); shuttle.position.set(X + 0.54, G + Y + 0.03 + 0.03 * hop(throwNow, 0, 1), Z + side * (WIDE / 2 + 0.22)); thread.visible = on && f < 0.7; thread.position.set(X + 0.5, G + Y + 0.01, Z + (i % 2 ? -1 : 1) * WIDE / 2); thread.scale.z = Math.max(0.01, Math.abs(side - (i % 2 ? -1 : 1)) * WIDE / 2) * (i % 2 ? 1 : -1)
        weavers.forEach(({ g, a, s }) => { const mine = on ? hold((i % 2 ? -1 : 1) === s ? f : 9, -0.1, 0.05, 0.25, 0.5) : 0, catching = on && (i % 2 ? 1 : -1) === s ? ramp(f, 0.2, 0.5) : 0, snip = s > 0 ? hold(t, WOVEN + 0.15, WOVEN + 0.4, CUT + 0.1, CUT + 0.5) : 0, cheer = hold(t, CUT + 0.1, CUT + 0.3, HIDE - 0.3, HIDE); p.set(X + lerp(0.5, 0.02, snip), 0, Z + s * (D + 0.33)); g.position.set(p.x, floor(p.x, p.z) + 0.05 * Math.abs(Math.sin(t * 10)) * cheer, p.z); g.rotation.set(0.12 * mine, s > 0 ? Math.PI + 0.15 : -0.1, 0); a.forEach((m, q) => m.rotation.set(-1.25 - 0.45 * mine - 0.25 * catching - 1.3 * cheer - 0.2 * snip + (t < GO ? 0.15 * Math.sin(t * 5 + q) : 0), 0, (q ? 1 : -1) * (0.08 + 0.3 * cheer) - (q ? 1 : -1) * 0.22 * mine)) })
        const cutting = part(t, WOVEN + 0.25, CUT); shears.visible = t > WOVEN && t < CUT + 0.35; shears.position.set(X + 0.1, G + Y + 0.08, Z + lerp(WIDE / 2 + 0.1, -WIDE / 2 + 0.2, cutting)); shears.rotation.y = -Math.PI / 2; blades.forEach((b, q) => (b.rotation.y = (q ? 1 : -1) * (0.16 + 0.16 * Math.sin(t * 34)))); shears.scale.setScalar(1.5)
        // ---------- who carries what ----------
        const e = far(t), low = under(t), move = sneak(t), L = left(t)
        spots.forEach((o) => { const { m } = o, held = e > m.u, wait = held ? 1 : ramp(e, m.u - 0.7, m.u), out = WIDE / 2 + lerp(0.72, 0.1, wait), x = held ? L + m.u : X - lerp(0.5 + 0.36 * (m.k - Math.min(4, spots.filter((q) => q.m.s === m.s && e > q.m.u).length)), 0.15, wait), z = Z + m.s * lerp(out, WIDE / 2 - 0.45 - 0.35 * (m.k % 2), low); o.x = x; o.z = z; const crouch = low, walk = Math.sin(t * 13 + m.i * 1.8), going = held && t < WOVEN ? 1 : 0
          m.g.position.set(x, floor(x, z) + 0.035 * Math.abs(walk) * Math.max(going, move), z); m.g.scale.set(1, lerp(1, 0.58, crouch), 1); m.g.rotation.set(0, lerp(held ? (going ? -Math.PI / 2 - m.s * 0.5 : m.s > 0 ? Math.PI : 0) : -m.s * 0.6 - Math.PI / 2, -Math.PI / 2, crouch), 0.05 * walk * going); const startle = hold(t, COMES + 0.5, COMES + 0.6, HIDE - 0.05, HIDE + 0.1); m.g.position.y += 0.1 * hop(t, COMES + 0.5, COMES + 0.75); if (startle > 0) m.g.rotation.y = lerp(m.g.rotation.y, m.s > 0 ? 0.5 : 0.6, startle * (1 - crouch)); m.a.forEach((a, q) => a.rotation.set(held ? -2.3 : -0.3, 0, (q ? 1 : -1) * 0.12)) })
        // ---------- the cloth ----------
        const cols = Math.max(0, Math.min(NX, Math.ceil((e / LONG) * NX))); cloth.visible = cols > 0; const free = ramp(t, CUT - 0.05, CUT + 0.5), foot = lerp(0.075, 0.18, move), breeze = 1 - low
        for (let c = 0; c <= NX; c++) { const s = Math.min(e, (c / NX) * LONG), x = L + s, near = part(X - x, 0, 1.2) * (1 - free) + free; for (let r = 0; r <= NZ; r++) {
          const v = 1 - r / NZ, z = Z + (0.5 - v) * WIDE, edge = Math.abs(v - 0.5) * 2, carried = lerp(G + Y - floor(x, z), 0.5 - 0.09 * (1 - edge ** 2) + 0.022 * Math.sin(x * 3.1 + t * 3) * breeze, near)
          let tent = foot + 0.02 * Math.sin(x * 4 + z * 3); if (low > 0) for (const o of spots) { const q = ((x - o.x) ** 2 + (z - o.z) ** 2) / 0.1; if (q < 5) tent = Math.max(tent, foot * 0.5 + 0.335 * Math.exp(-q * 0.62) + 0.015 * Math.sin(t * 13 + o.m.i * 1.8) * move) }
          pos.setXYZ(r * (NX + 1) + c, x, floor(x, z) + lerp(carried, tent, low) + 0.02, z)
        } }
        pos.needsUpdate = true; for (let c = 0; c <= NX; c++) { const s = Math.min(e, (c / NX) * LONG) / LONG; for (let r = 0; r <= NZ; r++) (geo.attributes.uv as T.BufferAttribute).setX(r * (NX + 1) + c, s) } geo.attributes.uv.needsUpdate = true; geo.computeVertexNormals()
        // ---------- the taxman ----------
        const c = ramp(t, COMES, HIDE + 0.2), turned = hold(t, 14.75, 15.05, 15.3, 15.5), pleased = ramp(t, COIN + 0.3, COIN + 0.6); STAND.y = floor(STAND.x, STAND.z); tax.visible = t > COMES - 0.1; tax.position.set(lerp(14.6, STAND.x, c), 0, lerp(11.0, STAND.z, c)); tax.position.y = floor(tax.position.x, tax.position.z) + 0.05 * Math.abs(Math.sin(t * 11.6)) * (c < 1 ? 1 : 0) + 0.12 * Math.abs(Math.sin((t - COIN) * 8)) * pleased; tax.scale.setScalar(1.25 * pop(part(t, COMES - 0.1, COMES + 0.2))); tax.rotation.y = lerp(lerp(-Math.PI / 2, 0, ramp(t, HIDE, HIDE + 0.4)), Math.PI, turned) + 0.35 * Math.sin(t * 2.6) * hold(t, 13.5, 13.8, 14.6, 14.75) + 0.5 * hold(t, COIN - 0.1, COIN + 0.1, COIN + 0.5, COIN + 0.8)
        const ask = Math.max(hold(t, HIDE + 0.3, HIDE + 0.6, 14.7, 14.9), hold(t, 15.5, 15.8, END, END + 1)); hands[0].rotation.set(-1.15, 0, 0.1); hands[1].rotation.set(-1.3 * ask - 2.4 * turned * 0.9 - 0.8 * pleased, 0, 0.45 * ask - 0.5 * turned)
        // One arm comes out from under the cloth, and pays.
        const reach = hold(t, COIN - 0.4, COIN, COIN + 0.45, COIN + 0.8), palm = V(0.02, -0.2, 0.03); tax.updateMatrixWorld(true); hands[1].localToWorld(palm); helper.position.set(palm.x + 0.08, floor(palm.x, Z + WIDE / 2) + 0.08, Z + WIDE / 2 - 0.1); p.copy(palm).add(V(0, 0.13, 0)).sub(helper.position); const long = p.length(); helper.quaternion.setFromUnitVectors(UP, p.normalize()); helper.scale.set(1, Math.max(0.01, (long / 0.35) * reach), 1); helper.visible = reach > 0.02
        coin.visible = t > COIN - 0.3; const given = ramp(t, COIN + 0.15, COIN + 0.35); p.multiplyScalar(long * reach).add(helper.position); p.y += 0.06; coin.position.lerpVectors(p, palm.setY(palm.y + 0.07), given); coin.rotation.y = 0.3 + 5 * given
      },
    }
  },
})
const UP = V(0, 1, 0)
