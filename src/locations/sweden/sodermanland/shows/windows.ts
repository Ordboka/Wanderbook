import * as T from 'three'
import { hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd } from '@/engine/stagecraft'
import { doll, face, limb } from '../../shared'
import { NAME, clear, corner, hurry, lapels } from '../stage'

export const title = 'A window for every neighbour to see'
/** The letters as windows, seven floors high. */
const PANES: Record<string, string> = {
  S: '.### #... #... .##. ...# ...# ###.', Ö: '.##. #..# #..# #..# #..# #..# .##.', D: '###. #..# #..# #..# #..# #..# ###.', E: '#### #... #... ###. #... #... ####', R: '###. #..# #..# ###. #.#. #..# #..#',
  M: '#...# ##.## #.#.# #.#.# #...# #...# #...#', A: '.##. #..# #..# #### #..# #..# #..#', N: '#..# ##.# ##.# #.## #.## #..# #..#', L: '#... #... #... #... #... #... ####',
}
const YAW = -72, W = 0.218, H = 0.245, LOW = 0.34, HIGH = LOW + 7 * H + 0.1

export default defineFinale({
  text: 'From 1743 until about 1810, Sweden had a tax on windows. The more of them your house had, the more you paid. In a county full of manors, that must have made for some long evenings with a candle and a pencil.',
  source: 'https://sv.wikipedia.org/wiki/F%C3%B6nsterskatt',

  // A count wants a bigger house than his neighbour, and gets one. All the windows are lit, and then somebody comes to count them.
  show(stage) {
    const { kit, sound, sparks } = stage, C = corner(stage, YAW, 13.5), { g, floor } = C, END = 19.4
    clear(stage, C.x, C.z, 8)
    const GROW = 1.9, CLAP = 5.2, LIT = 5.6, FULL = 10.7, TAX = 12, OUT = 13.5, LEAVE = 15.7, AGAIN = 16.5, CAUGHT = 17.4, LAST = 18.2
    let base = 0; for (let x = -7; x <= 7; x += 0.4) for (const z of [-0.8, -0.4, 0, 0.3]) base = Math.max(base, floor(x, z)); base += 0.02

    // ---------- the house, one bay for each letter ----------
    const letters = [...NAME], wide = letters.map((c) => PANES[c].indexOf(' ')), cols = wide.reduce((a, b) => a + b + 1, -1), dim = '#26314f', gold = '#ffd27a'
    let at = -cols / 2; const bays = letters.map((c, i) => {
      const n = wide[i], x = (at + n / 2) * W, w = (n + 1) * W, o = kit.live(g, x, base, 0), big = i === 5, left = at; at += n + 1
      kit.box(o, '#b8aa94', w + 0.004, 0.5, 0.86, 0, -0.42, -0.4); kit.box(o, i % 2 ? '#e6bd66' : '#ecc877', w, HIGH, 0.8, 0, 0, -0.4); kit.box(o, '#fbf6e8', w + 0.03, 0.05, 0.88, 0, HIGH - 0.03, -0.4); kit.box(o, '#fbf6e8', w + 0.002, 0.026, 0.82, 0, LOW - 0.05, -0.4)
      for (const s of [-1, 1]) kit.box(o, '#fbf6e8', 0.045, HIGH, 0.02, (s * w) / 2, 0, 0.008)
      const r = kit.cut(o, '#3d3f46', [[-0.45, 0], [0.45, 0], [0.31, 0.44], [-0.31, 0.44]], w, 0, HIGH + 0.02, -0.4); r.rotation.y = Math.PI / 2
      if (big || i === 0 || i === 11) { kit.disk(o, '#5f8a7c', w * 0.36, 0.2, 0, HIGH + 0.44, -0.4, w * 0.24, 8); kit.cone(o, '#5f8a7c', w * 0.24, 0.5, 0, HIGH + 0.64, -0.4, 8); kit.ball(o, '#e2b04a', 0.035, 0, HIGH + 1.16, -0.4) } else for (const s of [-1, 1]) kit.box(o, '#b06a52', 0.09, 0.24, 0.12, s * w * 0.3, HIGH + 0.4, -0.5)
      for (const s of [-1, 1]) { kit.box(o, '#d9c9a4', 0.17, 0.2, 0.2, s * W, HIGH + 0.06, 0.0); kit.box(o, '#3d3f46', 0.21, 0.035, 0.24, s * W, HIGH + 0.25, 0.0) }
      if (big) { kit.box(o, '#7a5230', 0.17, 0.27, 0.02, 0, 0, 0.006); for (let k = 0; k < 4; k++) kit.box(o, '#d8cdb6', 0.3 + k * 0.05, 0.4, 0.07, 0, -0.42 - k * 0.055, 0.06 + k * 0.065) }
      return { o, x, i, left, up: GROW + (Math.abs(i - 5) - (i > 5 ? 0.5 : 0)) * 0.46 }
    })
    type Pane = { x: number; y: number; z?: number; bay: number; on: boolean; when: number }
    const panes: Pane[] = []
    // Four candles, three letters each, and through a letter column by column.
    letters.forEach((c, i) => { const rows = PANES[c].split(' '), { left } = bays[i], crew = i % 3, mine: Pane[] = []
      for (let u = 0; u < wide[i]; u++) for (let k = 0; k < 7; k++) { const v = u % 2 ? k : 6 - k, p = { x: (left + u + 0.5) * W, y: LOW + (6 - v) * H + 0.02, bay: i, on: rows[v][u] === '#', when: 0 }; panes.push(p); if (p.on) mine.push(p) }
      for (const s of [-1, 1]) { const p = { x: bays[i].x + s * W, y: HIGH + 0.085, z: 0.1, bay: i, on: c === 'Ö', when: 0 }; panes.push(p); if (p.on) mine.push(p) }
      for (let u = 0; u < wide[i]; u++) if (i !== 5 || Math.abs(u - 2) > 0.5) panes.push({ x: (left + u + 0.5) * W, y: 0.08, bay: i, on: false, when: 0 })
      mine.forEach((p, k) => (p.when = LIT + ((crew + k / mine.length) / 3) * (FULL - LIT)))
    })
    const box = new T.BoxGeometry(0.118, 0.17, 0.02).translate(0, 0.085, 0.012), frames = crowd(g, new T.BoxGeometry(0.15, 0.2, 0.014).translate(0, 0.085, 0.006), panes.length, new T.MeshStandardMaterial({ roughness: 0.9 })), glass = crowd(g, box, panes.length, new T.MeshBasicMaterial())
    const flames = [0, 1, 2, 3].map((k) => ({ k, h: kit.halo(g, '#ffc46a', 1.1, 0, 0, 0.16, { always: true, strength: 0.75 }), way: panes.filter((p) => p.on && Math.floor(p.bay / 3) === k).sort((a, b) => a.when - b.when) }))
    // The light that falls on the ground in front.
    const pool = Array.from({ length: 8 }, (_, i) => kit.halo(g, '#ffb55c', 2.6, -5.6 + i * 1.6, base + 0.1, 0.5, { always: true, strength: 0.2 }))

    // ---------- the count, the architect, the man from the tax office, and somebody with a book ----------
    const S = 0.66, wig = '#f4f0e6', count = doll(kit, g, '#a8323e', { hair: wig, trousers: '#f4efe2' }), build = doll(kit, g, '#5c7a5a', { hair: '#5a3a2a', trousers: '#4a4650', hat: '#3a3a44' }), tax = doll(kit, g, '#2b2f3e', { hair: '#4a4038', trousers: '#2b2f3e', hat: '#1f222c', tall: true })
    lapels(kit, count, '#f2c23a'); for (const [x, y, r] of [[0, 0.56, 0.075], [0, 0.64, 0.05], [-0.09, 0.42, 0.04], [0.09, 0.42, 0.04]]) kit.ball(count, wig, r, x, y, -0.02)
    const cl = limb(kit, count, '#a8323e', -1), cr = limb(kit, count, '#a8323e', 1), bl = limb(kit, build, '#5c7a5a', -1), br = limb(kit, build, '#5c7a5a', 1), tl = limb(kit, tax, '#2b2f3e', -1), tr = limb(kit, tax, '#2b2f3e', 1), plan = kit.live(build, 0, 0.25, 0.16), book = kit.live(tl, -0.02, -0.19, 0.03)
    kit.box(plan, '#dfe8f2', 0.24, 0.16, 0.008); for (const y of [0.04, 0.08, 0.12]) kit.box(plan, '#3f6fa8', 0.18, 0.008, 0.012, 0, y, 0); kit.box(book, '#7a3b30', 0.1, 0.02, 0.14); kit.box(book, '#fbf6e8', 0.085, 0.01, 0.125, 0, 0.018, 0)
    const lamp = kit.live(tr, 0.02, -0.24, 0.02); kit.box(lamp, '#33394a', 0.05, 0.012, 0.05, 0, 0.05, 0); kit.box(lamp, kit.lit('#ffe2a0'), 0.036, 0.05, 0.036); kit.halo(lamp, '#ffc46a', 0.9, 0, 0.02, 0, { always: true, strength: 0.7 })
    const coin = kit.live(g); kit.disk(coin, '#f2c23a', 0.03, 0.01).rotation.x = Math.PI / 2
    // Her window is on the first floor, right above them. It is not part of a letter, or it would have been lit already.
    const HERS = panes.findIndex((p) => p.bay === 7 && !p.on && Math.abs(p.y - LOW - 0.02) < 0.01), her = panes[HERS], maid = doll(kit, g, '#7f9fc0', { hair: '#d8a85a', scarf: '#ffffff' }), wave = limb(kit, maid, '#7f9fc0', 1), candle = kit.halo(g, '#ffc46a', 0.7, her.x, base + her.y + 0.12, 0.2, { always: true, strength: 0.6 }); maid.scale.setScalar(0.42); kit.box(g, '#7a5230', 0.17, 0.075, 0.1, her.x, base + her.y - 0.085, 0.06); for (let i = 0; i < 5; i++) kit.ball(g, i % 2 ? '#e0555f' : '#f4b8c4', 0.022, her.x - 0.066 + i * 0.033, base + her.y - 0.005, 0.085)
    const CX = her.x + 0.34, CZ = 0.86, TX = her.x + 0.86, still = new T.Quaternion(), p = V(), size = V(), col = new T.Color(), lit = new T.Color(gold), dark = new T.Color(dim), START: [number, number] = [bays[5].x - 0.3, 0.74]
    const shine = (t: number, q: Pane) => { if (!q.on || t < q.when) return 0; if (t < OUT) return 1; const off = OUT + (6.8 - q.x) * 0.045; if (t < off) return 1; if (t < AGAIN) return 0; return t < CAUGHT || t > LAST ? 1 : 0 }
    const [ax, , az] = C.point(-1.4, 0, 0), look = (x: number, y: number, z = 0) => C.point(x, y, z), wideShot = { turn: YAW - 8, pitch: 17, near: 0.405, target: look(0, 1.15) }; void ax; void az
    return {
      seconds: END,
      cues: [
        [0.5, () => sound.tune('72:.5 71:.5 72:.5 76:1', { bpm: 230, voice: 'brass', vol: 0.06 })], [1.3, () => sound.tune('55:.5 55:.5', { bpm: 230, voice: 'wood', vol: 0.12 })],
        ...bays.map(({ up, i, x }): Cue => [up, () => { sound.note(38 + (Math.abs(i - 5) % 6) * 2, { voice: 'wood', dur: 0.3, vol: 0.22 }); sound.note(60 + [0, 2, 4, 5, 7, 9, 11][Math.abs(i - 5)], { voice: 'brass', dur: 0.2, vol: 0.05 }); if (i !== 5) sparks.burst(C.point(x, base, 0.3), { n: 9, colors: ['#d9cba6', '#efe6d0'], up: 0.9, speed: 1, size: 0.05 }) }]),
        [CLAP, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.2 })], [CLAP + 0.22, () => sound.note(76, { voice: 'wood', dur: 0.06, vol: 0.2 })],
        ...panes.filter((q) => q.on && q.bay % 3 >= 0).sort((a, b) => a.when - b.when).filter((_, i) => i % 5 === 0).map((q, i): Cue => [q.when, () => sound.note([60, 64, 67, 71, 72, 76, 79, 83][i % 8] + (i > 24 ? 5 : 0), { voice: 'glass', dur: 0.4, vol: 0.05 })]),
        chord(sound, FULL, [48, 55, 60, 64, 67, 72], { dur: 1.6 }), ...beat(TAX - 0.1, 0.24, 6, (i) => sound.note(i % 2 ? 43 : 45, { voice: 'wood', dur: 0.08, vol: 0.18 })),
        [OUT - 0.55, () => sound.glide(500, 1100, { dur: 0.18, vol: 0.07 })], [OUT, () => { sound.hiss({ from: 2400, to: 300, dur: 0.7, vol: 0.16 }); sound.glide(640, 90, { dur: 0.8, vol: 0.07 }) }],
        [14.35, () => sound.note(84, { voice: 'glass', dur: 0.7, vol: 0.12 })], [14.8, () => sound.note(72, { voice: 'wood', dur: 0.1, vol: 0.15 })], [15.35, () => sound.tune('96:.5 100:1', { bpm: 400, voice: 'glass', vol: 0.08 })], ...beat(LEAVE, 0.24, 7, (i) => sound.note(i % 2 ? 43 : 45, { voice: 'wood', dur: 0.08, vol: 0.13 })),
        chord(sound, AGAIN, [60, 64, 67, 72, 76], { dur: 0.6, voice: 'glass', vol: 0.06 }), [CAUGHT, () => sound.hiss({ from: 2400, to: 300, dur: 0.22, vol: 0.18 })], [CAUGHT + 0.12, () => sound.note(41, { voice: 'wood', dur: 0.2, vol: 0.2 })], chord(sound, LAST, [48, 60, 64, 67, 72, 76, 84], { dur: 1.8, voice: 'glass', vol: 0.06 }),
      ],
      shots: [
        { at: 0, turn: YAW - 2, pitch: 12, near: 0.078, target: look(START[0] + 0.3, base + 0.42, 0.5) }, { at: 1.6, turn: YAW - 6, pitch: 12, near: 0.078, target: look(START[0] + 0.3, base + 0.42, 0.5) }, { at: 5, ...wideShot }, { at: FULL + 0.9, ...wideShot },
        { at: TAX + 0.75, turn: YAW - 14, pitch: 12, near: 0.075, target: look(CX + 0.16, base + 0.42, 0.6) }, { at: LEAVE - 0.05, turn: YAW - 12, pitch: 12, near: 0.07, target: look(CX + 0.12, base + 0.42, 0.6) }, { at: AGAIN + 0.35, ...wideShot }, { at: END, ...wideShot, near: 0.39 },
      ],
      light: (t) => ({ night: hold(t, 3, 5.6, END - 0.5, END + 0.4) }),
      play(t) {
        const up = bays.map((b) => (b.i === 5 ? 1 : pop(part(t, b.up, b.up + 0.4))))
        bays.forEach(({ o, up: at }, i) => { o.visible = i === 5 || t > at; o.scale.set(1, Math.max(0.01, up[i]), 1) })
        panes.forEach((q, i) => {
          const k = Math.max(0.001, up[q.bay]), on = i === HERS ? (t > 14.3 && t < CAUGHT + 0.0 ? 1 : 0) : shine(t, q), fresh = q.on && t < OUT ? 1 + 0.35 * hop(t, q.when, q.when + 0.4) : 1; p.set(q.x, base + q.y * k, q.z ?? 0)
          frames.put(i, p, still, k < 0.02 ? 0.0001 : size.set(1, k, 1)); glass.put(i, p, still, k < 0.02 ? 0.0001 : size.set(fresh, k * fresh, 1)); glass.tint(i, col.copy(t < 4 ? dark.clone().lerp(new T.Color('#7f93ab'), 1 - part(t, 2.8, 4)) : dark).lerp(lit, on))
        }); frames.send(); glass.send()
        flames.forEach(({ h, way }) => { const n = way.findIndex((q) => q.when > t), a = way[Math.max(0, n - 1)], b = way[Math.max(0, n)]; h.visible = t > LIT - 0.1 && n >= 0; if (n >= 0) { const k = part(t, a.when, b.when); h.position.set(lerp(a.x, b.x, k), base + lerp(a.y, b.y, k) + 0.1, 0.16) } })
        const bright = panes.reduce((s, q) => s + shine(t, q), 0) / panes.filter((q) => q.on).length; pool.forEach((h) => { h.visible = bright > 0.02; (h.material as T.SpriteMaterial).opacity = 0.2 * bright })
        // The count: more. And more. Then he hears steps.
        const fright = hold(t, OUT - 0.55, OUT - 0.4, OUT + 0.4, OUT + 0.8), caught = hold(t, CAUGHT - 0.05, CAUGHT + 0.05, LAST - 0.1, LAST)
        for (const d of [count, build, tax]) d.scale.setScalar(S)
        if (!hurry(count, t, 10.2, 11.6, START, [CX, CZ], floor)) face(count, t < 0.5 ? 0.3 : t < 1.7 ? 1 : t < 4 ? -0.2 : t < OUT - 0.5 ? 0.3 : t < OUT + 0.3 ? 0.2 : 1, t < 1.7 ? 0.5 : t > OUT - 0.5 && t < OUT + 0.3 ? -1 : t > LEAVE + 0.4 ? 1 : 0.35)
        count.position.y += 0.09 * hop(t, OUT - 0.6, OUT - 0.35) + 0.05 * hop(t, CAUGHT, CAUGHT + 0.2); const clap = hold(t, CLAP - 0.25, CLAP - 0.1, CLAP + 0.3, CLAP + 0.5)
        cr.rotation.set(-1.7 * hold(t, 0.4, 0.7, 1.7, 2) - 1.4 * clap - 2.9 * fright - 1.4 * hold(t, 15.1, 15.3, 15.6, 15.8) - 2.7 * hold(t, AGAIN, AGAIN + 0.2, CAUGHT - 0.1, CAUGHT) - 2.8 * hold(t, LAST + 0.1, LAST + 0.3, END, END + 1), 0, (0.4 * Math.abs(Math.cos((t - CLAP) * 14.3)) - 0.5) * clap + 0.3 * fright * Math.sin(t * 24)); cl.rotation.set(-1.4 * clap - 2.9 * fright - 2.8 * hold(t, LAST + 0.1, LAST + 0.3, END, END + 1), 0, -(0.4 * Math.abs(Math.cos((t - CLAP) * 14.3)) - 0.5) * clap - 0.3 * fright * Math.sin(t * 24)); void caught
        // The architect knows better than to ask.
        const away = hurry(build, t, 4.4, 6.4, [START[0] + 0.62, 0.8], [-6.2, 1.0], floor); if (!away) face(build, -1, 0.5); build.visible = t < 6.4; build.rotation.x = 0.5 * hop(t, 1.2, 1.7); bl.rotation.x = br.rotation.x = -1.1; bl.rotation.z = 0.25; br.rotation.z = -0.25; plan.visible = true
        // The man from the tax office counts to one.
        const goes = t > LEAVE; tax.visible = t > TAX - 0.6; const moves = goes ? hurry(tax, Math.min(t, CAUGHT - 0.1), LEAVE, LEAVE + 2.6, [TX, CZ], [6, 2.4], floor) : hurry(tax, t, TAX - 0.6, TAX + 1.4, [5.9, 2.3], [TX, CZ], floor)
        if (goes && t > CAUGHT - 0.1) face(tax, t < LAST - 0.25 ? -0.9 : 1, t < LAST - 0.25 ? -0.5 : 0.3); else if (!moves && !goes) face(tax, t < 14.4 ? -0.5 : t < 15 ? -0.55 : -1, t < 14.4 ? (t < 13.9 ? -0.75 : 0.6) : t < 15 ? -0.5 : 0.2)
        tax.rotation.x = -0.18 * hold(t, 13.5, 13.7, 14.6, 14.9); tl.rotation.x = -1.35; tr.rotation.x = -0.5 - 1.6 * hold(t, 14.55, 14.75, 15.1, 15.3) - 1.3 * hold(t, CAUGHT - 0.1, CAUGHT, LAST - 0.3, LAST - 0.2)
        const pay = part(t, 15.3, 15.6); coin.visible = t > 15.15 && pay < 1; coin.position.set(lerp(CX + 0.1, TX - 0.1, pay), floor(CX, CZ) + 0.24 + 0.16 * hop(pay, 0, 1), CZ + 0.06); coin.rotation.y = t * 12
        // Somebody has just got to the exciting part of her book.
        const out = ramp(t, 14.25, 14.5) * (1 - ramp(t, CAUGHT - 0.1, CAUGHT)); maid.visible = candle.visible = out > 0.05; maid.position.set(her.x, base + her.y - 0.09, -0.05 + 0.1 * out); wave.rotation.x = -2.6 + 0.3 * Math.sin(t * 9); wave.rotation.z = 0.35 * Math.sin(t * 9)
      },
    }
  },
})
