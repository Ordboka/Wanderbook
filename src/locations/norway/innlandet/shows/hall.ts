import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { ground } from '../ground'
import { clear, glade, shot, tops, written, type Look } from '../stage'

export const title = 'Somebody is behind you, Peer'
const WIDE: Look = { target: [-1.6, 0.6, -3.4], side: 0, pitch: 46, near: 0.72 }
/** The way over the heath between Jotunheimen and Gudbrandsdalen, and about where the knoll is. */
const PATH: P2[] = [[-11.6, 0.1], [-10.6, -0.35], [-9.5, -0.6], [-8.5, -0.75], [-7.7, -0.8]], KNOLL: P2 = [-6.4, -0.9]

/** In the Hall of the Mountain King, Edvard Grieg, 1875: first in B minor, then a fifth higher. */
const THEME = [[47, 49, 50, 52, 54, 50, 54], [53, 49, 53], [52, 48, 52], [47, 49, 50, 52, 54, 50, 54, 59], [57, 54, 50, 54, 57]], BEATS = [[0, 0.5, 1, 1.5, 2, 2.5, 3], [4, 4.5, 5], [6, 6.5, 7], [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5], [12, 12.5, 13, 13.5, 14]]
const NOTES = THEME.flatMap((b, i) => b.map((n, k) => ({ n, at: BEATS[i][k] })))

export default defineFinale({
  text: 'Trolls belong to Innlandet: Ibsen’s Peer Gynt comes from Gudbrandsdalen, and meets the king of them all in the play. But what you see on the hills at night are most likely cabins. No other county in Norway has so many: about 89,000 holiday homes.',
  source: 'https://snl.no/Innlandet',

  // Peer walks home over the heath at night. Behind him the mountains open their eyes, a pair for every note, until the whole county is looking at him. Then it gets light, and they are the windows of cabins, with people who offer him coffee. He sits down on a knoll to get over it. The knoll has eyes too.
  show(stage) {
    const { kit, root, sound, perform } = stage, land = ground(), floor = land.floor; clear(stage)
    // Three times round, faster and faster. In between he looks behind him.
    const ONE = 0.8, B1 = 60 / 215, TWO = ONE + 16 * B1 + 0.7, B2 = 60 / 285, THREE = TWO + 16 * B2 + 0.02, B3 = 60 / 390, CRASH = THREE + 16 * B3, LIGHT = CRASH + 0.85, OUT = LIGHT + 0.35, SIT = LIGHT + 2.6, EYE = SIT + 0.75, LIFT = EYE + 0.85, END = LIFT + 2.4
    const TURN = ONE + 16 * B1 + 0.05, name = written(stage, floor, WIDE, { at: [-3, -7.4], wide: 25.5, tall: 1.2 })
    const spots = dots(name.strokes, 0.15).map((d, i) => ({ p: name.put(d.x, d.y), x: d.x, near: false, turn: 0.35 * (dice(i, 9) - 0.5) }))
    // Some more of them, right behind him, or it would be a while before he gets nervous.
    const more = ([[-11.3, -1.2], [-10.2, -1.6], [-9.3, -1.9], [-8.4, -2.0], [-9.75, -2.7], [-10.95, -2.4], [-7.5, -2.1], [-8.5, -3.0]] as P2[]).map(([x, z], i) => ({ p: V(x, floor(x, z), z), x: -9 + i * 0.01, near: true, turn: 0.4 * (dice(i, 2) - 0.5) })), all = [...spots, ...more], n = all.length

    // ---------- cabins, which are eyes as long as it is dark ----------
    const WALL = ['#6b4630', '#54402f', '#7a3a2c', '#4a3a30'], H = 0.135
    const cabin = (g: T.Object3D, c: string, i: number) => { kit.box(g, '#77706c', 0.36, 0.34, 0.25, 0, -0.32, 0); kit.box(g, c, 0.38, 0.2, 0.26); for (let k = 0; k < 3; k++) kit.box(g, '#3a2a20', 0.385, 0.008, 0.265, 0, 0.045 + k * 0.05, 0); kit.box(g, '#2c2220', 0.055, 0.13, 0.01, 0, 0.01, 0.131); for (const s of [-1, 1]) { const r = kit.box(g, i % 2 ? '#f4f7f8' : '#e6edf1', 0.46, 0.035, 0.19, 0, 0.2, s * 0.075); r.rotation.x = s * 0.6; r.position.y = 0.215; kit.box(g, WALL[i % 4], 0.4, 0.06, 0.12, 0, 0.18, 0); kit.box(g, '#f0ead8', 0.105, 0.012, 0.012, s * 0.11, H - 0.052, 0.134) } kit.box(g, '#8a8580', 0.055, 0.13, 0.055, 0.11, 0.24, -0.04) }
    const G = WALL.length, houses = WALL.map((c, i) => crowd(root, mould((g) => cabin(g, c, i)), Math.ceil(n / G))); houses.forEach((h) => (h.mesh.castShadow = true))
    const glow = new T.MeshBasicMaterial({ color: '#ffd23c' }), pair = crowd(root, mould((g) => { for (const s of [-1, 1]) kit.ball(g, '#ffffff', 0.072, s * 0.095, H, 0.15, 0.08, 0.03) }), n, glow), pupils = crowd(root, mould((g) => { for (const s of [-1, 1]) kit.ball(g, '#1d1408', 0.028, s * 0.088, H - 0.004, 0.18, 0.042, 0.012) }), n, new T.MeshBasicMaterial({ color: '#1d1408' })), panes = crowd(root, mould((g) => { for (const s of [-1, 1]) { kit.box(g, '#ffffff', 0.095, 0.095, 0.02, s * 0.11, H - 0.045, 0.128); kit.box(g, '#4a3420', 0.095, 0.012, 0.024, s * 0.11, H - 0.004, 0.128); kit.box(g, '#4a3420', 0.012, 0.095, 0.024, s * 0.11, H - 0.045, 0.128) } }), n, new T.MeshBasicMaterial({ vertexColors: true, color: '#ffd978' }))
    // And who lives there, with a cup.
    const COATS = ['#c8553c', '#3f78b5', '#e2a93a', '#7a5a9a'], folk = COATS.map((c) => crowd(root, mould((g) => { const d = doll(kit, g, c, {}); kit.rod(d, c, [0.085, 0.3, 0], [0.13, 0.5, 0.04], 0.028); kit.ball(d, '#f0c09a', 0.035, 0.13, 0.52, 0.04); kit.disk(d, '#ffffff', 0.03, 0.05, -0.1, 0.24, 0.12); kit.rod(d, c, [-0.085, 0.3, 0], [-0.1, 0.22, 0.1], 0.028) }), Math.ceil(n / G)))

    // ---------- Peer ----------
    const peer = kit.live(root), him = doll(kit, peer, '#b8352c', { trousers: '#c9a45c', hair: '#c08a45' }), arms = [-1, 1].map((s) => limb(kit, him, '#efe8d8', s)); kit.box(him, '#efe8d8', 0.09, 0.15, 0.02, 0, 0.17, 0.085); kit.disk(him, '#2f3f36', 0.1, 0.05, 0, 0.5, -0.01); const lamp = kit.live(arms[1], 0.02, -0.24, 0); kit.box(lamp, '#4a3a2a', 0.075, 0.015, 0.075, 0, 0.05, 0); kit.box(lamp, kit.lit('#ffd890'), 0.055, 0.075, 0.055, 0, -0.03, 0); kit.box(lamp, '#4a3a2a', 0.075, 0.015, 0.075, 0, -0.045, 0); const shine = kit.live(lamp); kit.halo(shine, '#ffb45a', 2.1, 0, 0, 0, { always: true, strength: 0.7 })
    const stout = kit.live(arms[0], -0.02, -0.21, 0.03); kit.disk(stout, '#ffffff', 0.035, 0.06); kit.disk(stout, '#4a2c1a', 0.03, 0.004, 0, 0.06, 0); peer.scale.setScalar(0.95)

    // ---------- the knoll ----------
    const [kx, kz] = glade(...KNOLL, 0.8, tops(stage, floor)), low = floor(kx, kz), knoll = kit.live(root, kx, low, kz), skin = '#a0633c', dark = '#8a5534'; knoll.rotation.y = 0.12
    kit.ball(knoll, skin, 0.62, 0, 0, 0, 0.62, 0.52); kit.ball(knoll, dark, 0.3, 0.42, -0.02, 0.12, 0.3); kit.ball(knoll, '#b0713f', 0.34, -0.38, -0.02, 0.05, 0.34); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.16 + 0.3 * dice(i, 1); kit.cone(knoll, ['#6d7a3a', '#8c8a3e', '#5c6b36'][i % 3], 0.05, 0.17, Math.cos(a) * r, 0.57 - r * r * 1.1, Math.sin(a) * r * 0.8 - 0.05, 4).rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5) }
    const way = new T.CatmullRomCurve3([...PATH, [kx - 0.95, kz + 0.25] as P2].map(([x, z]) => V(x, 0, z)))
    // The host of the nearest cabin.
    const HOST = V(kx - 1.0, 0, kz + 0.85); HOST.y = floor(HOST.x, HOST.z); const host = kit.live(root), she = doll(kit, host, '#4f8a5a', { skirt: '#5a4a6e', hair: '#e6e2dc' }), hands = [-1, 1].map((s) => limb(kit, she, '#4f8a5a', s)), pot = kit.live(hands[1], 0.02, -0.2, 0.02); kit.lathe(pot, '#2f5f8a', [[0, 0], [0.075, 0], [0.05, 0.13], [0, 0.15]], 0, -0.06, 0.05, 10); kit.rod(pot, '#2f5f8a', [0, 0, 0.1], [0, 0.07, 0.17], 0.015); host.scale.setScalar(0.92)
    const nose = kit.live(knoll, 0, 0.2, 0.5); kit.ball(nose, '#b57a4c', 0.12, 0, 0, 0.05, 0.1, 0.17); const balls = kit.live(knoll); for (const s of [-1, 1]) { kit.ball(balls, kit.lit('#ffd23c'), 0.12, s * 0.2, 0.33, 0.39, 0.13, 0.09); kit.ball(balls, '#1d1408', 0.045, s * 0.17, 0.35, 0.475, 0.07, 0.025) } const lids = [-1, 1].map((s) => { const l = kit.live(knoll, s * 0.2, 0.33, 0.39); kit.ball(l, dark, 0.14, 0, 0, 0, 0.15, 0.115); return l }), grin = kit.live(knoll, 0, 0.05, 0.56); kit.ball(grin, '#2c1a12', 0.2, 0, 0, 0, 0.05, 0.04); for (const s of [-1, 1]) kit.box(grin, '#f1e8cf', 0.045, 0.05, 0.02, s * 0.08, -0.005, 0.04)

    // Which note opens whose eyes. While he looks, everybody is a hill.
    const first = NOTES.map((o) => ONE + o.at * B1), second = NOTES.map((o) => TWO + o.at * B2), order = spots.map((s, i) => ({ i, x: s.x })).sort((a, b) => a.x - b.x), opens: number[] = []
    // The first time round it is those nearby and a few far away, the second time the rest of them, from left to right.
    order.forEach(({ i }, k) => (opens[i] = k % 9 === 4 ? first[8 + (Math.floor(k / 9) % 18)] : second[Math.min(second.length - 1, Math.floor((k / order.length) * (second.length - 3)))])); more.forEach((_, i) => (opens[spots.length + i] = first[[2, 6, 9, 12, 15, 17, 20, 23][i]]))
    const reel = (from: number, beat: number, up: number, loud: number): Cue[] => [...NOTES.flatMap(({ n: note, at }): Cue[] => [[from + at * beat, () => { sound.note(note + up, { voice: 'wood', dur: beat * 0.55, vol: 0.14 + loud * 0.12 }); if (loud > 0.3) sound.note(note + up + 12, { voice: loud > 0.6 ? 'brass' : 'wood', dur: beat * 0.5, vol: 0.07 * loud + 0.02 }); if (loud > 0.6) sound.note(note + up + 24, { voice: 'glass', dur: beat * 0.5, vol: 0.05 }) }]]), ...Array.from({ length: 16 }, (_, i): Cue => [from + i * beat, () => { sound.note(up + (i % 2 ? 42 : 35), { voice: 'organ', dur: beat * 0.6, vol: 0.06 + 0.06 * loud }); if (loud > 0.5 && i % 2) sound.hiss({ from: 5000, to: 2500, dur: 0.12, vol: 0.09 * loud }) }])]
    const crash = (at: number, big = 1): Cue => [at, () => { for (const k of [35, 47, 54, 59, 62, 66]) sound.note(k, { voice: 'brass', dur: 0.22 * big, vol: 0.06 }); sound.note(30, { voice: 'wood', dur: 0.3, vol: 0.35 }); sound.hiss({ from: 5000, to: 900, dur: 0.35 * big, vol: 0.18 }) }]
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), s3 = V(), TOP = V(kx, low + 0.6, kz + 0.02)
    return {
      seconds: END,
      cues: [
        ...reel(ONE, B1, 0, 0.1), [TURN, () => sound.glide(700, 340, { dur: 0.22, vol: 0.05 })], ...reel(TWO, B2, 7, 0.45), ...reel(THREE, B3, 12, 1), crash(CRASH), crash(CRASH + 0.4), crash(LIGHT, 2.4),
        [LIGHT + 0.1, () => sound.tune('71:.5 74:.5 78:.5 83:2', { bpm: 220, voice: 'glass', vol: 0.09 })], [OUT + 0.3, () => { sound.note(76, { voice: 'wood', dur: 0.08, vol: 0.12 }); sound.note(79, { voice: 'wood', dur: 0.08, vol: 0.12, delay: 0.13 }) }], [OUT + 0.9, () => sound.glide(500, 900, { dur: 0.45, vol: 0.05 })], [SIT, () => { sound.note(43, { voice: 'wood', dur: 0.25, vol: 0.22 }); sound.glide(420, 260, { dur: 0.4, vol: 0.05 }) }],
        [EYE, () => { sound.note(47, { voice: 'wood', dur: 0.2, vol: 0.22 }); sound.note(49, { voice: 'wood', dur: 0.2, vol: 0.22, delay: 0.16 }); sound.note(50, { voice: 'wood', dur: 0.3, vol: 0.22, delay: 0.32 }) }], [LIFT, () => { sound.glide(70, 130, { dur: 0.7, vol: 0.16, type: 'triangle' }); perform('idol') }], [LIFT + 0.75, () => sound.tune('47:.5 49:.5 50:.5 52:.5 54:.5 50:.5 54:1', { bpm: 420, voice: 'wood', vol: 0.2 })],
      ],
      shots: [
        { at: 0, turn: 4, pitch: 26, near: 0.085, target: [-11.2, floor(-11.2, 0) + 0.35, -0.3] }, { at: ONE + 2.6, turn: 6, pitch: 27, near: 0.1, target: [-10, floor(-10, -0.5) + 0.35, -0.9] }, { at: TURN - 0.3, turn: 8, pitch: 30, near: 0.15, target: [-9, 1.3, -1.4] }, { at: TWO, turn: 8, pitch: 31, near: 0.16, target: [-8.9, 1.3, -1.5] }, shot(THREE - 0.4, WIDE), shot(LIGHT + 0.5, WIDE),
        { at: SIT - 0.45, turn: 6, pitch: 23, near: 0.072, target: [kx - 0.1, low + 0.42, kz + 0.2] }, { at: LIFT + 1.05, turn: 4, pitch: 22, near: 0.07, target: [kx - 0.05, low + 0.5, kz + 0.2] }, shot(END - 0.55, { ...WIDE, near: 0.66 }), shot(END, { ...WIDE, near: 0.66 }),
      ],
      light: (t) => { const on = ramp(t, LIGHT, LIGHT + 0.6); return { night: lerp(1, 0.45, on) * (1 - ramp(t, END - 0.2, END)), sky: t < LIGHT ? ['#070b1c', '#141c36'] : ['#31406e', '#e39a78'], sun: t < LIGHT ? '#6a7cc0' : '#ffc39a', much: hold(t, 0, 0.9, END - 0.2, END), dim: lerp(0.85, 1, on) } },
      play(t) {
        const step = t < ONE ? 0 : t < TWO ? Math.min(16, (t - ONE) / B1) : t < THREE ? 16 + Math.min(16, (t - TWO) / B2) : 32 + Math.min(16, (t - THREE) / B3), up = Math.abs(Math.sin(step * Math.PI)), wild = hold(t, THREE - 0.3, THREE + 0.3, CRASH, CRASH + 0.1), bang = Math.max(hop(t, CRASH, CRASH + 0.28), hop(t, CRASH + 0.4, CRASH + 0.68)), shy = hold(t, TURN, TURN + 0.06, TWO - 0.05, TWO), day = part(t, LIGHT, LIGHT + 0.12), here = ramp(t, 0.02, 0.3)
        // With every step he takes they all hop a little, which cabins do not do.
        all.forEach(({ p: at, turn }, i) => {
          const g = i % G, k = Math.floor(i / G), open = pop(part(t, opens[i], opens[i] + 0.16)) * (1 - shy) * (1 - day), blink = (t * 0.45 + dice(i, 4)) % 1 > 0.965 ? 0.1 : 1, big = all[i].near ? 1 : 1.55, jump = (0.13 * up * wild + 0.2 * bang) * (0.7 + 0.6 * dice(i, 2)), tilt = 0.14 * Math.sin(step * Math.PI + (i % 2) * Math.PI) * wild
          p.copy(at).add(V(0, jump + 0.03, 0)); q.setFromEuler(e.set(0, turn, tilt)); const bulge = (1 + 0.25 * bang) * (all[i].near ? 1 : 1.25)
          pair.put(i, p, q, open > 0.02 ? s3.set(big * bulge, big * bulge * Math.max(0.05, open * blink), big) : 0); pupils.put(i, p, q, open > 0.5 && blink > 0.5 ? s3.set(big * bulge, big * bulge, big * 1.06) : 0)
          houses[g].put(k, at, q.setFromEuler(e.set(0, turn, 0)), day * big * pop(part(t, LIGHT, LIGHT + 0.25))); panes.put(i, at, q, day > 0 ? big * lerp(0.6, 1, day) : 0)
          const come = part(t, OUT + 0.5 * dice(i, 6), OUT + 0.5 + 0.5 * dice(i, 6)); p.set(0.25 * come + 0.02, 0, 0.17 + 0.12 * come).multiplyScalar(big).applyQuaternion(q).add(at); p.y = Math.max(at.y - 0.02, floor(p.x, p.z)) + 0.05 * Math.abs(Math.sin(t * 9 + i)) * (1 - hold(t, SIT, SIT + 0.3, LIFT + 0.4, LIFT + 0.6)); folk[g].put(k, p, q.setFromEuler(e.set(0, turn + 0.3 * Math.sin(t * 5 + i), 0)), come > 0 ? 0.5 * big * pop(come) : 0)
        }); for (const c of [...houses, ...folk, pair, pupils, panes]) c.send()
        // Peer, on the tips of his toes.
        const go = step < 16 ? 0.04 + 0.5 * (step / 16) : step < 32 ? 0.54 + 0.3 * ((step - 16) / 16) : 0.84, look = hold(t, TURN - 0.05, TURN + 0.12, TWO - 0.2, TWO), run = ramp(t, THREE, CRASH), walk = lerp(go, 1, run), scared = wild + hold(t, CRASH - 0.1, CRASH, LIGHT + 0.2, LIGHT + 0.5), climb = part(t, SIT - 0.5, SIT), rise = ramp(t, LIFT, LIFT + 0.6), wake = part(t, EYE + 0.55, EYE + 0.75)
        way.getPoint(walk, p); p.y = floor(p.x, p.z); way.getTangent(walk, s3); const k = ramp(climb, 0, 1); p.lerp(s3.clone().copy(TOP), k); p.y += 0.45 * hop(climb, 0, 1) + 0.2 * rise - 0.06 * boing(t, SIT, 20, 6) + 0.16 * hop(t, LIFT, LIFT + 0.35)
        way.getTangent(walk, s3); const ahead = Math.atan2(s3.x, s3.z); peer.position.copy(p); peer.position.y += (0.04 * up * (t < CRASH ? 1 : 0) + 0.16 * up * wild + 0.2 * bang) * (climb > 0 ? 0 : 1); peer.visible = here > 0; peer.rotation.y = t < LIGHT ? lerp(ahead, -Math.PI * 0.95, look) + wild * Math.sin(t * 9) * 1.4 : lerp(lerp(ahead, 0.9, ramp(t, LIGHT, OUT)), 0.1, k)
        const legs = him.children; legs.slice(0, 2).forEach((o) => { o.rotation.x = -1.5 * k; o.position.z = 0.02 * k; o.position.y = 0.14 * k }); him.position.y = -0.13 * k; him.rotation.x = 0.13 * (t < THREE ? 1 - look : 0) + 0.32 * wake * (1 - 0.4 * rise); him.scale.y = 1 + 0.05 * up * (t < LIGHT ? 1 : 0)
        const sip = hold(t, SIT + 0.15, SIT + 0.35, EYE, EYE + 0.2), given = t > OUT + 0.95; stout.visible = given; arms[1].rotation.x = -1.3 * (1 - k) - 0.8 * look - scared + 0.2 * k; arms[0].rotation.x = -0.5 - 2 * scared - 0.75 * ramp(t, OUT + 0.5, OUT + 0.9) - 0.85 * sip - 0.25 * wake; arms[0].rotation.z = 0.35 * sip; stout.rotation.x = -arms[0].rotation.x - 0.5 * sip; lamp.rotation.x = -arms[1].rotation.x; shine.visible = t < LIGHT + 0.3
        // She has seen him from the window.
        const visit = ramp(t, LIGHT + 0.15, OUT + 0.6); host.visible = t > LIGHT + 0.15; host.position.set(lerp(HOST.x + 1.3, HOST.x, visit), 0, lerp(HOST.z + 0.7, HOST.z, visit)); host.position.y = floor(host.position.x, host.position.z) + 0.04 * Math.abs(Math.sin(t * 13)) * (visit < 1 ? 1 : 0) + 0.15 * hop(t, EYE + 0.6, EYE + 0.85); host.rotation.y = lerp(-1.1, 2.2, ramp(t, SIT - 0.4, SIT)); hands[1].rotation.x = -1.1 - 0.5 * hold(t, OUT + 0.6, OUT + 0.8, OUT + 1.1, OUT + 1.3); hands[0].rotation.x = -0.4 - 2.3 * ramp(t, EYE + 0.6, EYE + 0.8)
        // And then the ground looks up.
        const one = ramp(t, EYE, EYE + 0.18), two = ramp(t, EYE + 0.22, EYE + 0.4), slow = 1 - hold(t, LIFT + 0.75, LIFT + 0.82, LIFT + 0.86, LIFT + 0.93); lids[0].position.y = 0.33 + 0.16 * one * slow; lids[0].scale.y = 1 - 0.45 * one * slow; lids[1].position.y = 0.33 + 0.16 * two * slow; lids[1].scale.y = 1 - 0.45 * two * slow; balls.position.set(0, 0.012 * rise, 0); balls.visible = t > EYE - 0.1; nose.scale.setScalar(Math.max(0.01, ramp(t, EYE + 0.1, EYE + 0.4))); grin.scale.set(Math.max(0.01, ramp(t, LIFT + 0.3, LIFT + 0.6)), 1 + 0.6 * ramp(t, LIFT + 0.4, LIFT + 0.8), 1); grin.visible = t > LIFT + 0.25; knoll.position.y = low + 0.2 * rise + 0.015 * Math.sin(t * 3) * (1 - rise); knoll.scale.setScalar(Math.max(0.01, here)); knoll.rotation.z = 0.05 * boing(t, LIFT, 14, 3)
      },
    }
  },
})
