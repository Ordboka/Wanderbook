import * as T from 'three'
import { TAU, boing, dice, hold, lerp, part, ramp, smooth } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { V, band, beat, chord, crowd, ground, mould, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { bare, clear, grip, isTall, seen, spelt } from '../stage'

export const title = 'Dust on the cathedral dragon'

export default defineFinale({
  text: 'The masons who built Nidaros Cathedral in Trondheim cut small marks of their own into the stones. In the eight-sided part behind the altar an archaeologist counted 2,228 of them, and could follow the working lives of masons for generations.',
  source: 'https://norwegianscitechnews.com/2017/12/nidaros__cathedral_stones/',

  // Nine masons cut the name into the wall, and the dust hides all of it. An apprentice sweeps it up, right under the nose of a stone dragon. One sneeze, and everybody can read it.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), GO = 0.3, CUT = 7.9, TICKLE = 8.7, SNEEZE = 11.3, STILL = 12.5, WAKE = 14.7, BLOW = 15.9, END = 19.3
    const LONG = tall ? 6 : 10.6, AT = V(tall ? -15.2 : -15.45, 0, 10.4), BASE = 1.72
    clear(stage, [-22, 6, -9.8, 16])
    const site = kit.live(root); site.position.set(AT.x, BASE, AT.z)

    // ---------- the wall ----------
    const FOOT = 0.62, name = ground(stage, spelt(tall), { at: V(AT.x, 0, AT.z), wide: LONG - 0.9, lean: 0 }), S = name.size, HIGH = FOOT + name.tall * S + 0.34; name.group.position.set(AT.x, BASE + FOOT + (name.tall * S) / 2, AT.z + 0.004)
    const STONE = ['#b3b8ad', '#abb1a7', '#b9bdb0', '#a9b0aa', '#b1b5a8'], wall = kit.group(site); kit.box(wall, '#8c928b', LONG - 0.02, HIGH + 1.6, 0.5, 0, -1.6, -0.27)
    for (let r = 0, y = 0; y < HIGH - 0.02; r++) { const h = Math.min(0.31, HIGH - y); for (let x = -LONG / 2 - (r % 2 ? 0.35 : 0), i = 0; x < LONG / 2 - 0.02; i++) { const w = 0.6 + 0.35 * dice(i, r), a = Math.max(x, -LONG / 2), b = Math.min(x + w, LONG / 2); if (b - a > 0.04) kit.box(wall, STONE[Math.floor(dice(i, r + 9) * 5)], b - a - 0.016, h - 0.016, 0.06, (a + b) / 2, y, -0.03); x += w } y += h }
    kit.box(wall, '#9ea59c', LONG + 0.3, 0.16, 0.86, 0, -0.16, -0.14); kit.box(wall, '#939a92', LONG + 0.55, 1.6, 1.1, 0, -1.72, -0.14)
    // Little arches under the cornice, and a pinnacle at both ends.
    kit.box(wall, '#a5aca2', LONG + 0.16, 0.13, 0.72, 0, HIGH, -0.2); kit.box(wall, '#bcc1b5', LONG + 0.3, 0.07, 0.84, 0, HIGH + 0.13, -0.18); const TOP = HIGH + 0.2; for (let i = 0, n = Math.round(LONG / 0.42); i <= n; i++) kit.ball(wall, '#b7bcb0', 0.065, -LONG / 2 + (i * LONG) / n, HIGH - 0.005, 0.05, 0.06, 0.08)
    for (const s of [-1, 1]) { const g = kit.group(wall, s * (LONG / 2 + 0.12), 0, -0.2); kit.box(g, '#a7aea4', 0.46, TOP + 0.1, 0.62, 0, 0, 0); kit.box(g, '#bcc1b5', 0.54, 0.07, 0.7, 0, TOP + 0.1, 0); kit.cone(g, '#a7aea4', 0.27, 0.85, 0, TOP + 0.17, 0, 4).rotation.y = Math.PI / 4; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) kit.ball(g, '#bcc1b5', 0.042, q * (0.17 - i * 0.043), TOP + 0.28 + i * 0.19, 0.05); kit.ball(g, '#bcc1b5', 0.07, 0, TOP + 1.05, 0); kit.cut(g, '#6f7772', [[-0.09, 0], [0.09, 0], [0.09, 0.42], [0, 0.58], [-0.09, 0.42]], 0.02, 0, FOOT, 0.312) }

    // ---------- the letters: a dark cut and its bright edge, both full of dust at first ----------
    const list = [...new Set(name.strokes.map((s) => s.letter))], DUST = new T.Color('#c3c6bb'), DEEP = new T.Color('#233036'), EDGE = new T.Color('#f0f1e6'), edges = kit.live(name.group, 0.016, -0.018, -0.001 / S)
    const letters = list.map((l, i) => { const own = name.strokes.filter((s) => s.letter === l), line = pen(own, 0.12), mats = [0, 1].map(() => new T.MeshStandardMaterial({ roughness: 0.95, side: T.DoubleSide })), cuts = [band(name.group, own, line.starts, mats[0], { half: 0.07, z: 0.004 }), band(edges, own, line.starts, mats[1], { half: 0.072, z: 0.002 })], a = own[0].at(0); return { line, mats, cuts, i, x: a.x * S } })
    const tip = V(), far = (i: number, t: number) => letters[i].line.long * part(t, GO + 0.12 * (i % 4), CUT - 0.12 * ((i * 3) % 5)), nib = (i: number, t: number, out: T.Vector3) => { letters[i].line.at(far(i, t), out); return name.put(out.x, out.y, out.z, out) }

    // ---------- nine masons in nine cradles ----------
    const COATS = ['#c8553d', '#3f6f9a', '#e0b04a', '#5b7a4a', '#8a4a6a', '#d9843a', '#3f8f8a', '#b5432f', '#51607a'], CAPS = ['#2f4a7a', '#7a4a2c', '#3b3a42', '#e2b04a', '#2f6b4a', '#f0ead8', '#d0221e', '#24365c', '#b5432f'], BEAM = 0.42
    const cap = (g: T.Object3D, c: string) => { kit.disk(g, c, 0.1, 0.055, 0, 0, -0.01, 0.085, 12); kit.box(g, c, 0.13, 0.014, 0.09, 0, 0, 0.1) }
    const men = letters.map(({ i }) => {
      const cradle = kit.live(root); kit.box(cradle, '#a5794c', 0.52, 0.03, 0.24, 0, -0.03, 0); kit.box(cradle, '#7d5836', 0.54, 0.02, 0.03, 0, 0.0, 0.11); const man = doll(kit, cradle, COATS[i], { trousers: '#3b3f4a', hair: ['#6d4630', '#d9b36a', '#2b2024', '#a8481f'][i % 4] }), arms = [-1, 1].map((s) => limb(kit, man, COATS[i], s)); man.scale.setScalar(0.82); kit.box(man, '#cdb088', 0.15, 0.2, 0.02, 0, 0.08, 0.105); kit.box(man, '#cdb088', 0.16, 0.022, 0.2, 0, 0.25, 0)
      const chisel = kit.live(root); kit.rod(chisel, '#3b4048', [0, 0, 0], [0, 0, 0.13], 0.011); const mallet = kit.live(arms[1], 0.02, -0.19, 0.02); kit.rod(mallet, '#8a5f38', [0, 0, -0.04], [0, 0, 0.09], 0.01); kit.disk(mallet, '#c79a63', 0.042, 0.1, 0, -0.05, 0.11, 0.05, 10)
      const hat = kit.live(root); cap(hat, CAPS[i]); hat.scale.setScalar(0.82); const ropes = [-1, 1].map(() => { const g = kit.live(root); kit.rod(g, '#8a7350', [0, 0, 0], [0, 1, 0], 0.007); return g }); return { cradle, man, arms, chisel, hat, ropes, i }
    })
    kit.rod(site, '#7d5836', [-LONG / 2 - 0.1, TOP + 0.03, BEAM], [LONG / 2 + 0.1, TOP + 0.03, BEAM], 0.022); for (let i = 0; i <= 5; i++) kit.rod(site, '#7d5836', [lerp(-LONG / 2, LONG / 2, i / 5), TOP + 0.03, -0.4], [lerp(-LONG / 2, LONG / 2, i / 5), TOP + 0.03, BEAM + 0.06], 0.02)

    // ---------- the dragon, who is part of the building ----------
    const DX = tall ? 0.7 : 1.55, beast = kit.live(site, DX, TOP, -0.12), SKIN = '#a9b0a6', LIGHT = '#bcc2b6', DARK = '#7f8780'; beast.scale.setScalar(1.22)
    kit.ball(beast, SKIN, 0.25, 0, 0.23, -0.12, 0.25, 0.27); kit.ball(beast, LIGHT, 0.17, 0, 0.2, 0.03, 0.19, 0.14); for (const s of [-1, 1]) { kit.ball(beast, SKIN, 0.12, s * 0.2, 0.12, 0.02, 0.14, 0.16); for (const x of [-0.05, 0, 0.05]) kit.ball(beast, LIGHT, 0.035, s * 0.2 + x, 0.03, 0.18, 0.03, 0.055); kit.cut(beast, SKIN, ([[0.1, 0.3], [0.62, 0.72], [0.6, 0.42], [0.48, 0.44], [0.46, 0.26], [0.34, 0.3], [0.26, 0.14]] as [number, number][]).map(([x, y]) => [s * x, y]), 0.05, 0, 0, -0.18).rotation.y = -s * 0.25 } kit.tube(beast, SKIN, [[0.1, 0.1, -0.3], [0.45, 0.07, -0.2], [0.62, 0.08, 0.0], [0.72, 0.2, 0.06]], 0.045); kit.cone(beast, SKIN, 0.08, 0.13, 0.735, 0.2, 0.06, 5)
    const neck = kit.live(beast, 0, 0.36, 0.04), head = kit.live(neck, 0, 0.2, 0.14); kit.rod(neck, SKIN, [0, -0.1, -0.06], [0, 0.18, 0.1], 0.12); kit.ball(head, SKIN, 0.19, 0, 0.05, 0, 0.165, 0.18); kit.ball(head, SKIN, 0.13, 0, 0.0, 0.2, 0.09, 0.17); kit.ball(head, LIGHT, 0.075, 0, 0.055, 0.31, 0.06, 0.06)
    const jaw = kit.live(head, 0, -0.05, 0.05); kit.ball(jaw, LIGHT, 0.105, 0, -0.02, 0.14, 0.04, 0.16); for (const s of [-1, 1]) { kit.cone(jaw, '#d9dccf', 0.017, 0.05, s * 0.06, 0.005, 0.24, 6); kit.ball(head, '#3c4442', 0.021, s * 0.036, 0.065, 0.362); for (let i = 0; i < 3; i++) kit.ball(head, SKIN, 0.045 - i * 0.009, s * (0.12 + i * 0.03), 0.18 + i * 0.05, -0.05 - i * 0.015, 0.05); kit.cut(head, SKIN, ([[0.14, 0.04], [0.31, 0.12], [0.18, -0.05]] as [number, number][]).map(([x, y]) => [s * x, y]), 0.03, 0, 0, -0.04) }
    const eyes = [-1, 1].map((s) => { const e = kit.live(head, s * 0.095, 0.115, 0.135); kit.ball(e, '#f6f3e4', 0.055); const pupil = kit.live(e); kit.ball(pupil, '#20252a', 0.024, 0, 0, 0.037); const lid = kit.live(e); kit.ball(lid, LIGHT, 0.068); kit.box(lid, DARK, 0.09, 0.008, 0.012, 0, -0.024, 0.062); const brow = kit.live(head, s * 0.1, 0.185, 0.15); kit.ball(brow, SKIN, 0.055, 0, 0, 0, 0.022, 0.03); return { pupil, lid, brow } })
    // Two colleagues who have seen it before.
    const extras = [-0.36, 0.38].map((k, i) => { const g = kit.live(site, k * LONG, TOP, -0.1), h = kit.live(g, 0, 0.3, 0.05); kit.ball(g, SKIN, 0.16, 0, 0.13, -0.05, 0.17, 0.17); for (const s of [-1, 1]) { kit.ball(g, LIGHT, 0.05, s * 0.09, 0.03, 0.13, 0.035, 0.07); if (i) kit.cone(h, SKIN, 0.045, 0.13, s * 0.1, 0.09, -0.02, 5); else kit.tube(h, SKIN, [[s * 0.07, 0.1, 0], [s * 0.17, 0.13, -0.05], [s * 0.2, 0.02, 0], [s * 0.16, -0.02, 0.05]], 0.03); kit.ball(h, '#5d6662', 0.02, s * 0.052, 0.04, 0.118) } kit.ball(h, LIGHT, 0.135, 0, 0.02, 0, 0.12, 0.13); kit.ball(h, SKIN, 0.065, 0, -0.025, 0.11, 0.045, 0.06); kit.ball(h, '#5d6662', 0.02, 0, 0.0, 0.165); return h })

    // ---------- the apprentice, with a broom ----------
    const lad = doll(kit, root, '#e2723a', { trousers: '#3f5f7a', hair: '#e3b85a' }), hands = [-1, 1].map((s) => limb(kit, lad, '#e2723a', s)), broom = kit.live(root), hanky = kit.live(root); lad.scale.setScalar(0.82); kit.rod(broom, '#a5794c', [0, 0.06, 0], [0, 0.62, 0], 0.012); kit.box(broom, '#7d5836', 0.17, 0.03, 0.05, 0, 0.06, 0); kit.cut(broom, '#d9bf7a', [[-0.1, 0], [0.1, 0], [0.08, 0.07], [-0.08, 0.07]], 0.05)
    { const g = new T.PlaneGeometry(0.28, 0.26, 6, 6), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.03 * Math.sin(a.getX(i) * 22) * (0.5 - a.getY(i))); g.computeVertexNormals(); kit.mesh(hanky, g, new T.MeshStandardMaterial({ color: '#fffdf6', side: T.DoubleSide })); for (let i = 0; i < 4; i++) kit.ball(hanky, '#c8372d', 0.014, -0.1 + 0.07 * i, 0.06 - 0.05 * (i % 2), 0.02) }

    const puffs = crowd(root, mould((g) => { kit.ball(g, '#e4e5da', 0.06); kit.ball(g, '#d6d8cc', 0.045, 0.05, 0.02, 0); kit.ball(g, '#eeefe6', 0.04, -0.04, 0.03, 0.02) }), 230), chips = crowd(root, mould((g) => kit.box(g, '#cfd3c6', 0.03, 0.022, 0.026)), 90)
    const NOSE = V(), q = new T.Quaternion(), e = new T.Euler(), p = V(), a = V(), b = V(), UP = V(0, 1, 0), IN = [TICKLE + 0.6, TICKLE + 1.45], blast = V(AT.x + DX, BASE + TOP + 0.3, AT.z + 0.7), wide: [number, number, number] = [AT.x, BASE + HIGH * 0.56, AT.z], face: [number, number, number] = [AT.x + DX - 0.12, BASE + TOP + 0.62, AT.z + 0.2]
    const grey = ['#7f8a96', '#c9cac4', '#dcdcd6'].map((c) => new T.Color(c)), gold = ['#5f8fcf', '#ffd9a0', '#ffc67e'].map((c) => new T.Color(c)), mix = (i: number, k: number) => `#${grey[i].clone().lerp(gold[i], k).getHexString()}`
    const TAP = 0.3
    return {
      seconds: END,
      cues: [
        ...beat(GO + 0.1, TAP, 25, (i) => { for (let k = 0; k < 3; k++) sound.note([86, 91, 88, 93, 84, 90][(i + k * 2) % 6], { voice: 'glass', dur: 0.05, vol: 0.055, delay: k * 0.07 }); sound.hiss({ from: 3400, to: 2200, dur: 0.06, vol: 0.05 }) }), ...beat(GO + 0.4, 1.2, 6, (i) => [50, 57, 62].forEach((n) => sound.note(n + [0, 0, -2, -2, 3, 0][i], { voice: 'organ', dur: 1.15, vol: 0.028 }))),
        ...beat(CUT + 0.1, 0.28, 11, (i) => sound.hiss({ from: i % 2 ? 1500 : 2100, to: i % 2 ? 2300 : 1300, dur: 0.22, vol: 0.06 })),
        [IN[0], () => sound.glide(240, 420, { dur: 0.42, type: 'triangle', vol: 0.09 })], [IN[1], () => sound.glide(280, 620, { dur: 0.7, type: 'triangle', vol: 0.11 })],
        [SNEEZE, () => { sound.hiss({ from: 3800, to: 260, dur: 1.1, vol: 0.4 }); sound.glide(520, 70, { dur: 0.5, type: 'sawtooth', vol: 0.12 }); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.35 }); sparks.burst(blast, { n: 50, colors: ['#ffffff', '#e4e5da', '#cfd3c6'], up: 0.8, speed: 4.5, gravity: 2.4, size: 0.055, life: 1.2 }) }],
        ...beat(SNEEZE + 0.35, 0.11, 9, (i) => sound.note(62 + [0, 4, 7, 12, 16, 19, 24, 28, 31][i], { voice: 'bell', dur: 0.9, vol: 0.05 })), chord(sound, SNEEZE + 0.7, [50, 57, 62, 66, 69], { dur: 2 }),
        [WAKE - 0.9, () => sound.tune('74:.5 r:.5 74:.5', { bpm: 170, voice: 'wood', vol: 0.12 })], [WAKE, () => sound.note(88, { voice: 'glass', dur: 0.15, vol: 0.09 })],
        ...[0, 0.42].map((d): [number, () => void] => [BLOW + d, () => { sound.glide(d ? 170 : 210, d ? 120 : 165, { dur: d ? 0.6 : 0.3, type: 'sawtooth', vol: 0.15 }); sound.hiss({ from: 500, to: 900, dur: 0.3, vol: 0.1 }) }]),
        [BLOW + 1.3, () => { perform('stiklestad', 'cheese'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'bell', vol: 0.08 }) }], chord(sound, BLOW + 1.3, [38, 50, 57, 62, 66, 69], { dur: 2.2 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 24, pitch: 10, near: 0.055, target: [AT.x - LONG / 2 + 1.2, BASE + FOOT + name.tall * S - 0.5, AT.z + 0.1] }, { at: 1.8, turn: 18, pitch: 8, near: 0.07, target: [AT.x - LONG / 2 + 1.6, BASE + FOOT + name.tall * S - 0.55, AT.z + 0.1] }, { at: 4.4, turn: 0, pitch: 11, near: 0.215, high: 0.22, target: wide }, { at: CUT - 0.3, turn: -4, pitch: 11, near: 0.205, high: 0.22, target: wide },
        { at: TICKLE + 0.3, turn: -16, pitch: 7, near: 0.064, target: face }, { at: SNEEZE - 0.25, turn: -12, pitch: 7, near: 0.066, target: face }, { at: SNEEZE + 0.5, turn: 0, pitch: 11, near: 0.215, high: 0.21, target: wide }, { at: STILL + 1, turn: 2, pitch: 11, near: 0.205, high: 0.21, target: wide },
        { at: WAKE - 0.3, turn: 14, pitch: 8, near: 0.064, target: face }, { at: BLOW + 0.8, turn: 10, pitch: 8, near: 0.062, target: face }, { at: BLOW + 1.9, turn: 0, pitch: 11, near: 0.205, high: 0.21, target: wide }, { at: END, turn: 0, pitch: 11, near: 0.21, high: 0.21, target: wide },
      ]),
      light: (t) => { const k = ramp(t, SNEEZE + 0.1, SNEEZE + 1.3); return { night: 0, sky: [mix(0, k), mix(1, k)], sun: mix(2, k), much: 0.85 * hold(t, 0, 0.6, END - 0.8, END), dim: lerp(0.86, 1.05, k) } },
      play(t) {
        const up = ramp(t, 0, 0.3) * (1 - ramp(t, END - 0.4, END)); site.visible = up > 0
        // The dragon first: everything else happens because of it.
        const itch = hold(t, TICKLE, TICKLE + 0.3, SNEEZE - 0.1, SNEEZE), in1 = hold(t, IN[0], IN[0] + 0.4, IN[0] + 0.45, IN[0] + 0.75), in2 = hold(t, IN[1], IN[1] + 0.75, SNEEZE - 0.06, SNEEZE + 0.08), out = hold(t, SNEEZE - 0.02, SNEEZE + 0.12, SNEEZE + 0.6, STILL - 0.15), peek = ramp(t, WAKE, WAKE + 0.16) * (1 - ramp(t, BLOW + 1.9, BLOW + 2.2)), blow = hold(t, BLOW - 0.35, BLOW - 0.1, BLOW + 1.0, BLOW + 1.3), honk = hold(t, BLOW, BLOW + 0.05, BLOW + 0.25, BLOW + 0.32) + hold(t, BLOW + 0.42, BLOW + 0.47, BLOW + 0.9, BLOW + 1)
        neck.rotation.set(-0.3 * in1 - 0.55 * in2 + 0.85 * out + 0.1 * blow, 0, 0); head.rotation.set(-0.25 * in1 - 0.45 * in2 + 0.15 * out + 0.1 * blow + 0.05 * Math.sin(t * 55) * honk, -0.35 * peek * (1 - 0.6 * blow), 0.06 * Math.sin(t * 38) * itch * (1 - in2) + 0.12 * boing(t, SNEEZE + 0.1, 24, 4)); head.scale.set(1 + 0.06 * honk, 1 + 0.08 * in2 - 0.04 * honk, 1); jaw.rotation.x = 0.35 * in1 + 0.6 * in2 + 0.75 * out; beast.scale.set(1.22 * (1 + 0.05 * in2), 1.22 * (1 + 0.08 * in2 - 0.1 * out), 1.22)
        const wide0 = Math.max(hold(t, TICKLE + 0.1, TICKLE + 0.3, IN[0] + 0.1, IN[0] + 0.3), hold(t, IN[0] + 0.7, IN[0] + 0.8, IN[1] + 0.2, IN[1] + 0.5), hold(t, SNEEZE + 0.45, SNEEZE + 0.6, STILL - 0.15, STILL)); eyes.forEach(({ pupil, lid, brow }, i) => { const open = Math.max(wide0, i ? peek : hold(t, BLOW - 0.5, BLOW - 0.35, BLOW + 1.9, BLOW + 2.1)) * (1 - honk); lid.position.set(0, 0.075 * open, -0.03 * open); lid.scale.set(1, 1 - 0.55 * open, 1); pupil.rotation.set(0.5 * (wide0 > 0.1 && t < SNEEZE ? 1 : 0), t < SNEEZE ? (i ? -0.5 : 0.5) : -0.6 * peek + (t < STILL ? 0.5 * Math.sin(t * 9) : 0), 0); brow.position.y = 0.185 + 0.045 * Math.max(open, in2) })
        extras.forEach((h, i) => (h.rotation.y = (i ? -1 : 1) * 1.0 * hold(t, STILL + 0.7, STILL + 1.3, END - 1, END - 0.5)))
        site.updateMatrixWorld(true); head.localToWorld(NOSE.set(0, 0.06, 0.4))

        // The cut, full of dust until somebody clears it out.
        letters.forEach(({ mats, cuts, i, x }) => { const d = far(i, t), k = ramp(t, SNEEZE + 0.06 + 0.075 * Math.abs(x - DX), SNEEZE + 0.3 + 0.075 * Math.abs(x - DX)); for (const c of cuts) c.shown(t > GO ? Math.max(0.001, d) : 0); mats[0].color.copy(DUST).multiplyScalar(0.8).lerp(DEEP, k); mats[1].color.copy(DUST).lerp(EDGE, k); })
        const swing = t < SNEEZE ? 0 : Math.exp((SNEEZE - t) * 0.75), LOW = BASE + 0.1
        for (const { cradle, man, arms, chisel, hat, ropes, i } of men) {
          nib(i, Math.min(t, CUT), tip); const work = part(t, GO - 0.2, GO) * (1 - ramp(t, CUT, CUT + 0.3)), down = ramp(t, CUT + 0.1, CUT + 1.1), side = i % 2 ? 1 : -1, hx = tip.x - 0.12, sx = 0.34 * swing * Math.sin((t - SNEEZE) * 3.6 + i * 0.25) * (t > SNEEZE ? 1 : 0), top = BASE + TOP + 0.03; let x = lerp(hx, name.group.position.x + (letters[i].x * 0.35 + lerp(-LONG / 2 + 0.6, LONG / 2 - 0.6, tall ? (i % 5) / 4 : i / 8) * 0.65), down), y = lerp(tip.y - 0.27, tall && i < 4 ? LOW : LOW, down)
          if (tall && down > 0) x = lerp(hx, AT.x + lerp(-LONG / 2 + 0.4, LONG / 2 - 0.4, i / 8), down); x += sx; y += 0.1 * Math.abs(sx) + 0.0 * side; y = Math.max(y, LOW); cradle.position.set(x, y, AT.z + BEAM - 0.12); cradle.rotation.z = -sx * 0.35; cradle.updateMatrixWorld(true)
          ropes.forEach((g, k) => { cradle.localToWorld(a.set((k ? 1 : -1) * 0.25, 0, 0)); b.set(a.x - sx * 0.9, top, AT.z + BEAM); g.position.copy(a); p.subVectors(b, a); g.scale.set(1, p.length(), 1); g.quaternion.setFromUnitVectors(UP, p.normalize()) })
          // To the wall while they work, then round to see who is breathing in like that.
          const look = ramp(t, IN[0] + 0.1 + 0.04 * i, IN[0] + 0.5 + 0.04 * i), toward = Math.atan2(AT.x + DX - x, 1.1); man.rotation.set(-0.12 * look * (1 - out), lerp(Math.PI + 0.35, toward, look), 0, 'YXZ'); man.position.set(0, 0.05 * Math.abs(boing(t, SNEEZE + 0.05 + 0.02 * i, 12, 3)), 0); man.updateMatrixWorld(true)
          const hit = Math.abs(((t - GO - 0.1 - 0.07 * (i % 3)) / TAP) % 1); chisel.visible = work > 0.5; chisel.position.copy(tip); chisel.rotation.set(-0.35, -0.5, 0)
          if (work > 0.5) { chisel.updateMatrix(); grip(arms[0], man.worldToLocal(a.set(0, 0, 0.09).applyMatrix4(chisel.matrix))); arms[1].scale.setScalar(1); arms[1].rotation.set(-1.35 - 0.8 * Math.sin(Math.min(1, hit * 1.25) * Math.PI), 0, -0.35) } else { const hey = hold(t, SNEEZE, SNEEZE + 0.1, SNEEZE + 1.3, SNEEZE + 1.8) + hold(t, BLOW + 1.4, BLOW + 1.7, END - 0.6, END - 0.3); arms.forEach((m, k) => { m.scale.setScalar(1); m.rotation.set(0, 0, (k ? 1 : -1) * (0.15 + 2.3 * hey + 0.25 * Math.sin(t * 11 + i) * hey)) }) }
          // Hats go with the wind. One of them finds a horn.
          man.localToWorld(p.set(0, 0.485, 0)); const f = part(t, SNEEZE + 0.12, SNEEZE + 1.5 + 0.2 * dice(i)); if (f > 0) { if (i === 6) { head.localToWorld(b.set(0.2, 0.27, -0.07)) } else b.set(p.x + 1.6 * Math.sign(x - AT.x - DX || 1) * (0.6 + dice(i)), 0, AT.z + 1.2 + 0.4 * dice(i, 2)); if (i !== 6) b.y = bare(b.x, b.z) + 0.07; p.lerp(b, i === 6 ? smooth(f) : f); p.y += (i === 6 ? 1.0 : 0.9) * 4 * f * (1 - f) } hat.position.copy(p); hat.rotation.set(0, f > 0 ? (i === 6 ? lerp(0, TAU * 2 + 0.4, f) : f * 9) : man.rotation.y, i === 6 ? -0.35 * f : f < 1 ? 1.2 * Math.sin(f * 9) * (1 - f) : 0)
        }

        // He sweeps towards the nose. Later on he is very sorry.
        const come = ramp(t, CUT - 1.6, TICKLE), sweep = Math.sin((t - CUT) * 11.2) * (1 - ramp(t, IN[1], IN[1] + 0.2)), LX = lerp(-1.6, -0.52, come), shock = hold(t, IN[1] + 0.1, IN[1] + 0.4, STILL + 0.3, STILL + 0.8), sorry = ramp(t, WAKE + 0.35, WAKE + 0.9) * (1 - ramp(t, BLOW + 1.4, BLOW + 1.8)); lad.position.set(AT.x + DX + LX - 0.18 * shock, BASE + TOP + 0.03 * Math.abs(Math.sin(t * 9)) * (come > 0 && come < 1 ? 1 : 0), AT.z + 0.02); lad.rotation.set(0.1 * sweep - 0.25 * shock, lerp(1.1, 1.25, sorry), 0, 'YXZ'); lad.updateMatrixWorld(true)
        const sweeping = 1 - ramp(t, IN[1] + 0.1, IN[1] + 0.3); broom.position.set(lad.position.x + lerp(0.25 + 0.09 * sweep, 0.02, 1 - sweeping), BASE + TOP + 0.02, AT.z + 0.2); broom.rotation.set(-0.12, 0.5, lerp(0.42 - 0.2 * sweep, 0.0, 1 - sweeping)); broom.updateMatrixWorld(true); hanky.visible = sorry > 0.02 && t < BLOW + 1.9; p.copy(lad.position).add(V(0.17, 0.3, 0.17)); hanky.position.lerpVectors(p, NOSE, sorry); hanky.position.z += 0.03; hanky.position.y -= 0.06; hanky.scale.setScalar(Math.max(0.01, 0.5 + 0.5 * sorry)); hanky.rotation.set(-0.15 + 0.9 * honk * Math.abs(Math.sin(t * 40)), 0.1, 0)
        broom.localToWorld(a.set(0, 0.34, 0)); grip(hands[0], lad.worldToLocal(a)); if (sorry > 0.05) grip(hands[1], lad.worldToLocal(a.copy(hanky.position).add(V(-0.13, 0.02, 0)))); else { broom.localToWorld(a.set(0, 0.48, 0)); grip(hands[1], lad.worldToLocal(a)) }

        // Dust: up from every chisel, along the wall, and into one nostril.
        const clean = t - SNEEZE; for (let i = 0; i < puffs.n; i++) {
          const w = i % 9, born = GO + 0.2 + ((i / puffs.n) ** 0.85) * (IN[1] + 0.2 - GO), k = part(t, born, born + 2.3), late = born > CUT - 0.4; let s = k > 0 && k < 1 ? Math.sin(k * Math.PI) * (0.6 + 0.9 * k) * (0.7 + 0.6 * dice(i)) : 0
          if (late) { a.set(AT.x + DX - 0.42 + 0.25 * dice(i, 1), BASE + TOP + 0.05, AT.z + 0.22 + 0.1 * dice(i, 3)); s *= 0.5 } else { nib(w, Math.min(born, CUT), a); a.z += 0.08 } p.copy(a); p.y += 0.9 * k * (late ? 0.3 : 1); p.x += 0.25 * Math.sin(k * 5 + i); p.z += 0.12 * k; if (born > CUT - 2) p.lerp(NOSE, k ** 2.2)
          if (clean > 0) { const d = dice(i, 5) * TAU, r = 5.6 * (1 - Math.exp(-clean * 2.1)) * (0.35 + 0.65 * dice(i, 6)); p.set(blast.x + Math.cos(d) * r * 1.25, blast.y - 0.6 + Math.sin(d) * r * 0.32 + 0.25 * clean, AT.z + 0.55 + 0.8 * dice(i, 7)); s = 2.6 * Math.exp(-clean * 1.5) * part(clean, 0, 0.08); if (s < 0.12) s = 0 }
          puffs.put(i, p, q.setFromAxisAngle(UP, i), s)
        } puffs.send()
        for (let i = 0; i < chips.n; i++) { const w = i % 9, c = Math.floor((t - GO) / 0.75 + dice(i, 1)), k = ((t - GO) / 0.75 + dice(i, 1)) % 1, born = GO + (c - dice(i, 1)) * 0.75, on = born > GO && born < CUT - 0.4; if (on) { nib(w, born, p); p.x += (dice(i, c) - 0.5) * 0.6 * k; p.y += 0.25 * k - 1.5 * k * k; p.z += 0.05 + 0.35 * k * dice(i, 4) } chips.put(i, p, q.setFromEuler(e.set(k * 9, i, k * 7)), on ? 1 - 0.5 * k : 0) } chips.send()
      },
    }
  },
})
