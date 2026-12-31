import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { limb, doll } from '../../more-romsdal/parts'
import { clear, grip, isTall, seen, spelt } from '../stage'

export const title = 'A cup of coffee for one'

export default defineFinale({
  text: 'The lighthouse on Halten, beyond the last islands of the county, is second-hand. It stood at Lista in the far south of Norway until 1873, as one of three in a row. They took it down, shipped the stones north, and lit it again out here in 1875.',
  source: 'https://snl.no/Halten_fyr',

  // The keeper lays the table for one and lights his lamp. Every fishing boat on the ocean sees it and comes to anchor beside him, and now he needs more cups.
  show(stage) {
    const { kit, root, sound, perform } = stage, tall = isTall(), POUR = 0.7, LIT = 2.9, IN = 10.6, TOOT = 11.2, DOOR = 13.2, OUT = 14.5, END = 19.4, K = 0.68 // as big as the other houses out here
    clear(stage, [-6.6, -17.5, 14, -9.6])
    const MID = tall ? V(2.6, 0, -12.6) : V(3.3, 0, -12.75), ROCK = V(tall ? -2.9 : -4.35, 0, -11.9), name = onLand(stage, spelt(tall), () => 0, { at: [MID.x, MID.z], wide: tall ? 6.2 : 11.5 })

    // ---------- the rock, the tower with its two black rings, and the house ----------
    const isle = kit.live(root); isle.position.copy(ROCK); kit.area(isle, '#5f6469', [[-1.75, 0.1], [-1.2, -0.75], [0.1, -0.95], [1.05, -0.6], [1.25, 0.35], [0.7, 1.05], [-0.5, 1.15], [-1.5, 0.8]], { h: 0.3, y: -0.12 }); kit.area(isle, '#7d8671', [[-1.4, 0.1], [-0.95, -0.55], [0.05, -0.72], [0.8, -0.42], [0.95, 0.3], [0.5, 0.82], [-0.45, 0.9], [-1.2, 0.62]], { h: 0.1, y: 0.12 })
    for (const [x, z, r] of [[1.35, 0.1, 0.2], [-1.75, 0.55, 0.22], [0.9, 1.05, 0.17], [-0.6, -1.0, 0.24], [1.6, 0.6, 0.12]]) kit.ball(isle, '#565b61', r, x, 0.02, z, r * 0.7)
    const G = 0.22, tower = kit.group(isle, -0.55, G, -0.3), R = (y: number) => lerp(0.32, 0.215, y / 2.3); for (const [a, b, c] of [[0, 0.85, '#f4f2ea'], [0.85, 1.08, '#23242b'], [1.08, 1.5, '#f4f2ea'], [1.5, 1.73, '#23242b'], [1.73, 2.3, '#f4f2ea']] as const) kit.disk(tower, c, R(a), b - a, 0, a, 0, R(b), 20)
    kit.disk(tower, '#d9d6cb', 0.3, 0.05, 0, 2.3, 0, 0.3, 20); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.rod(tower, '#33394a', [Math.cos(a) * 0.28, 2.35, Math.sin(a) * 0.28], [Math.cos(a) * 0.28, 2.47, Math.sin(a) * 0.28], 0.007) } kit.ring(tower, '#33394a', 0.28, 0.009, 0, 2.47, 0).rotation.x = Math.PI / 2
    const pane = new T.MeshBasicMaterial({ color: '#30343f' }), PANE = [new T.Color('#30343f'), new T.Color('#fff0b4')]; kit.disk(tower, pane, 0.15, 0.27, 0, 2.35, 0, 0.15, 10); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; kit.rod(tower, '#23242b', [Math.cos(a) * 0.155, 2.35, Math.sin(a) * 0.155], [Math.cos(a) * 0.155, 2.62, Math.sin(a) * 0.155], 0.01) } kit.lathe(tower, '#23242b', [[0.2, 0], [0.17, 0.05], [0.08, 0.15], [0, 0.17]], 0, 2.62, 0); kit.ball(tower, '#23242b', 0.03, 0, 2.81, 0); for (const y of [0.55, 1.3, 1.95]) kit.box(tower, kit.window, 0.06, 0.09, 0.03, 0, y, R(y) - 0.01)
    const home = kit.group(isle, 0.35, G, -0.38); kit.house(home, '#f4f2ea', 0, 0, { w: 0.5, d: 0.86, h: 0.36, roof: '#5a4a48', turn: Math.PI / 2, trim: '#fffaf0' })
    const lamp = kit.live(isle, -0.55, G + 2.48, -0.3), flare = kit.halo(lamp, '#ffe7a0', 2.6, 0, 0.05, 0.4, { always: true, strength: 0.8 }), rays = new T.MeshBasicMaterial({ color: '#ffe9a8', vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), beams = kit.live(lamp)
    for (const s of [0, 1]) { const g = new T.ConeGeometry(0.75, 9, 20, 8, true).translate(0, -4.5, 0), y = g.attributes.position, c = new Float32Array(y.count * 3); for (let i = 0; i < y.count; i++) c.fill((1 + y.getY(i) / 9) ** 1.5, i * 3, i * 3 + 3); g.setAttribute('color', new T.BufferAttribute(c, 3)).rotateZ(Math.PI / 2 + s * Math.PI); kit.mesh(beams, g, rays).userData.keep = true }

    // ---------- a table for one ----------
    const TX = 0.55, TZ = 0.42, table = kit.group(isle, TX, G, TZ); kit.disk(table, '#7a5238', 0.17, 0.022, 0, 0.2, 0, 0.17, 18); kit.disk(table, '#fbf8ef', 0.15, 0.004, 0, 0.222, 0, 0.15, 18); kit.rod(table, '#5b4030', [0, 0, 0], [0, 0.2, 0], 0.025); kit.box(isle, '#7a5238', 0.17, 0.13, 0.17, TX - 0.33, G, TZ - 0.02)
    const china = (g: T.Object3D, y = 0) => { kit.disk(g, kit.lit('#e6e2d8'), 0.036, 0.055, 0, y, 0, 0.05, 12); kit.ring(g, kit.lit('#3f6fb8'), 0.049, 0.005, 0, y + 0.048, 0).rotation.x = Math.PI / 2; kit.ring(g, kit.lit('#cfcabd'), 0.014, 0.005, 0.05, y + 0.028, 0) }, cup = kit.live(isle, TX + 0.03, G + 0.225, TZ + 0.06); china(cup); kit.disk(cup, '#3a2116', 0.044, 0.004, 0, 0.044, 0)
    const kettle = kit.live(isle); kit.lathe(kettle, '#3a4a6b', [[0, 0], [0.065, 0], [0.07, 0.03], [0.045, 0.11], [0, 0.125]]); kit.rod(kettle, '#3a4a6b', [0.05, 0.04, 0], [0.11, 0.105, 0], 0.012); kit.tube(kettle, '#23242b', [[-0.05, 0.1, 0], [-0.1, 0.08, 0], [-0.065, 0.02, 0]], 0.008); kit.ball(kettle, '#e2b04a', 0.012, 0, 0.13, 0)
    const lantern = kit.live(isle, TX - 0.08, G + 0.225, TZ - 0.09); kit.disk(lantern, '#23242b', 0.03, 0.015); kit.disk(lantern, kit.lit('#ffd27a'), 0.022, 0.05, 0, 0.015); kit.cone(lantern, '#23242b', 0.032, 0.03, 0, 0.065); kit.halo(lantern, '#ffb85c', 1.2, 0, 0.05, 0.04, { always: true, strength: 0.62 })
    const keeper = doll(kit, isle, '#24365c', { hat: '#1d2438', hair: '#c9cacc', trousers: '#2b2d36' }), arms = [-1, 1].map((s) => limb(kit, keeper, '#24365c', s)); kit.ball(keeper, '#d9d9d6', 0.07, 0, 0.385, 0.045, 0.06, 0.05); keeper.scale.setScalar(0.92)
    const steam = [0, 1, 2, 3].map(() => { const g = kit.live(isle); kit.ball(g, kit.glass('#ffffff', 0.35), 0.025); return g })
    /** Every cup he has. He holds the lowest one. */
    const pile = Array.from({ length: 27 }, () => { const g = kit.live(isle); china(g); return g })

    // ---------- the fleet ----------
    const spots = dots(name.strokes, 0.142).map((d, i) => ({ to: name.put(d.x, d.y), letter: d.letter, i, y: d.y })), N = spots.length, order = [...spots].sort((a, b) => (a.to.x - b.to.x) * 0.9 - (a.to.z - b.to.z) * 0.55), HULL = ['#c8553d', '#f4f1ea', '#3f7fb0', '#e0a93a']
    const hulls = HULL.map((c) => crowd(root, mould((g) => { const o = kit.group(g); const sh: [number, number][] = [[-0.15, -0.055], [0.06, -0.06], [0.17, 0], [0.06, 0.06], [-0.15, 0.055]]; kit.area(o, c, sh, { h: 0.06, soft: false, y: -0.01 }); kit.area(o, '#8a6a4c', sh.map(([x, z]): [number, number] => [x * 0.82, z * 0.8]), { h: 0.006, soft: false, y: 0.05 }); kit.box(o, '#ffffff', 0.08, 0.06, 0.07, -0.07, 0.05, 0); kit.rod(o, '#5b4030', [0.02, 0.05, 0], [0.02, 0.22, 0], 0.005) }), Math.ceil(N / 4)))
    const bulbs = crowd(root, new T.SphereGeometry(0.034, 8, 6), N, new T.MeshBasicMaterial({ color: '#fff3c4' })), glowing = (r: number, color: string, opacity: number) => { const n = 18, pos = [0, 0, 0], col = [1, 1, 1], ix: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); col.push(0, 0, 0); if (i) ix.push(0, i + 1, i) } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)).setIndex(ix); return crowd(root, g, N, new T.MeshBasicMaterial({ color, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })) }, pools = glowing(0.36, '#ffb347', 0.85)
    const fleet = order.map(({ to, i }, n) => { const at = LIT + 1.1 + 5.4 * (n / N), from = V(to.x + 5 * (dice(i, 1) - 0.35), 0, -17.1 - 0.4 * dice(i, 2)); const m = Math.hypot(from.x / 27, from.z / 17.2); if (m > 1) from.multiplyScalar(1 / m); return { from, to, at, long: 1.5 + 0.5 * dice(i, 3), i, turn: (dice(i, 4) - 0.5) * 0.7, n } })

    const p = V(), q = new T.Quaternion(), d = V(), UP = V(0, 1, 0), O = V(), wide: [number, number, number] = tall ? [1.0, 0.2, -12.2] : [2.1, 0.3, -12.3], close: [number, number, number] = [ROCK.x + 0.3, 0.36, ROCK.z + 0.27], drip = POUR + 0.95
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 260, to: 480, dur: 3, vol: 0.1 })], [POUR + 0.1, () => sound.hiss({ from: 700, to: 1500, dur: 0.7, vol: 0.09 })], [drip, () => sound.note(84, { voice: 'glass', dur: 0.2, vol: 0.09 })], [drip + 0.35, () => sound.tune('57:1 53:2', { bpm: 170, voice: 'organ', vol: 0.05 })],
        [LIT - 0.12, () => sound.note(48, { voice: 'wood', dur: 0.08, vol: 0.3 })], [LIT, () => { sound.glide(110, 330, { dur: 0.9, vol: 0.08, type: 'triangle' }); [57, 64, 69, 76].forEach((n, i) => sound.note(n, { voice: 'organ', dur: 2.4, vol: 0.04, delay: i * 0.08 })) }],
        ...beat(LIT + 0.7, 0.25, 27, (i) => { sound.note(i % 2 ? 40 : 45, { voice: 'wood', dur: 0.05, vol: 0.13 }); sound.hiss({ from: 500, to: 320, dur: 0.12, vol: 0.035 }) }), ...beat(LIT + 2.4, 0.1, 54, (i) => sound.note([69, 72, 76, 79, 81, 84, 88][(i * 3) % 7] + (i > 36 ? 2 : 0), { voice: 'glass', dur: 0.35, vol: 0.026 })), ...beat(LIT + 1.2, 1.3, 5, (i) => [45, 52, 57].forEach((n) => sound.note(n + [0, 5, -2, 3, 0][i], { voice: 'organ', dur: 1.25, vol: 0.03 }))),
        ...[45, 52, 49, 57, 40, 61, 47, 54].map((n, i): [number, () => void] => [TOOT + i * 0.13, () => sound.note(n, { voice: 'brass', dur: 0.75, vol: 0.055 })]),
        [TOOT + 1.05, () => sound.tune('76:.5 r:.5 76:1', { bpm: 240, voice: 'wood', vol: 0.12 })], [DOOR, () => sound.note(43, { voice: 'wood', dur: 0.12, vol: 0.25 })], ...beat(DOOR + 0.25, 0.07, 14, (i) => sound.note(88 + ((i * 5) % 9), { voice: 'glass', dur: 0.08, vol: 0.05 })), ...beat(OUT, 0.17, 10, (i) => sound.note(91 + (i % 3) * 2, { voice: 'glass', dur: 0.1, vol: 0.055 })),
        [OUT + 1.75, () => sound.tune('81:.5 80:.5 79:.5 80:.5 81:1', { bpm: 330, voice: 'glass', vol: 0.06 })], [OUT + 2.5, () => { perform('hell', 'thamshavn'); sound.tune('69:.5 73:.5 76:.5 81:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, OUT + 2.5, [45, 57, 61, 64, 69], { dur: 2.2 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 80, pitch: 21, near: 0.066, target: close }, { at: LIT - 0.6, turn: 74, pitch: 20, near: 0.07, target: close }, { at: LIT + 0.7, turn: 62, pitch: 20, near: 0.12, target: [ROCK.x + 0.2, 0.95, ROCK.z] }, { at: LIT + 1.5, turn: 44, pitch: 24, near: 0.18, target: [ROCK.x + 0.8, 0.8, ROCK.z] }, { at: 7.2, turn: -5, pitch: 35, near: 0.34, high: 0.3, target: wide }, { at: IN, turn: -2, pitch: 40, near: 0.3, high: 0.29, target: wide }, { at: TOOT + 0.7, turn: -2, pitch: 40, near: 0.3, high: 0.29, target: wide },
        { at: DOOR - 0.2, turn: -10, pitch: 30, near: 0.075, target: [ROCK.x + (tall ? 0.45 : 0.9), 0.3, ROCK.z + 0.1] }, { at: OUT + 0.3, turn: -12, pitch: 29, near: 0.078, target: [ROCK.x + (tall ? 0.45 : 0.9), 0.4, ROCK.z + 0.1] }, { at: OUT + 2, turn: -14, pitch: 28, near: 0.082, target: [ROCK.x + (tall ? 0.45 : 0.9), 0.4, ROCK.z + 0.1] }, { at: OUT + 3.4, turn: -2, pitch: 40, near: 0.3, high: 0.29, target: wide }, { at: END, turn: -2, pitch: 40, near: 0.3, high: 0.29, target: wide },
      ]),
      light: (t) => ({ night: lerp(0.45, 0.7, ramp(t, 0.5, LIT + 3)) * (1 - ramp(t, END - 0.5, END)), sky: ['#33427f', '#f0a07c'], sun: '#ffc4a0', much: 0.9 * hold(t, 0, 0.5, END - 0.6, END) }),
      play(t) {
        const there = ramp(t, 0, 0.35) * (1 - ramp(t, END - 0.35, END)); isle.position.y = -1.2 * (1 - there) * (t < 1 ? 0 : 1); isle.scale.setScalar(K * Math.max(0.01, t < 1 ? 1 : there))
        // Coffee, and then the lamp.
        const on = ramp(t, LIT, LIT + 0.35); pane.color.lerpColors(PANE[0], PANE[1], on); flare.scale.setScalar(Math.max(0.01, (2.4 + 0.3 * Math.sin(t * 5)) * on)); rays.opacity = 0.42 * on; const sweep = t - LIT; beams.rotation.y = lerp(1.9, -0.1, ramp(sweep, 0, 1.6)) - 0.75 * Math.max(0, sweep - 0.8); beams.rotation.z = 0
        const pour = hold(t, POUR, POUR + 0.2, POUR + 0.75, POUR + 0.95), pull = hold(t, LIT - 0.45, LIT - 0.15, LIT + 0.05, LIT + 0.4), inside = hold(t, DOOR, DOOR + 0.35, OUT - 0.35, OUT), away = ramp(t, TOOT + 1.5, DOOR), back = ramp(t, OUT - 0.1, OUT + 1.5), stand = ramp(t, LIT - 0.9, LIT - 0.5), gone = away > 0.99 && back < 0.01
        const seat = p.set(TX - 0.33, G + 0.02, TZ - 0.02), up = V(TX - 0.28, G, TZ + 0.12), door = V(0.35, G, -0.11), end = V(TX - 0.3, G, TZ + 0.2); keeper.position.lerpVectors(seat, up, stand).lerp(door, away).lerp(end, back); const walk = (away > 0 && away < 1) || (back > 0 && back < 1); keeper.position.y += 0.03 * Math.abs(Math.sin(t * (back > 0 ? 9 : 14))) * (walk ? 1 : 0) + 0.09 * hop(t, TOOT + 1.02, TOOT + 1.25); keeper.visible = !(gone && inside > 0.5)
        keeper.rotation.set(0.1 * hold(t, drip, drip + 0.4, LIT - 1, LIT - 0.7), away > 0 && back <= 0 ? Math.PI - 0.2 : back > 0 ? lerp(-0.1, 1.05, back) : lerp(1.45, lerp(1.45, lerp(2.7, 1.5, ramp(t, LIT + 0.3, LIT + 1.4)), stand), 1), back > 0 ? 0.05 * Math.sin(t * 6) : 0)
        const jug = kettle.position.set(TX - 0.0, G + 0.225, TZ - 0.02); jug.lerp(V(TX - 0.1, G + 0.35, TZ + 0.06), pour); kettle.rotation.z = -0.75 * hold(t, POUR + 0.1, POUR + 0.25, POUR + 0.7, POUR + 0.85); keeper.updateMatrix(); isle.updateMatrix()
        const hand = (m: T.Object3D, to: T.Vector3) => grip(m, to.applyMatrix4(keeper.matrix.clone().invert())), rest = (m: T.Object3D, x: number, z: number) => { m.scale.setScalar(1); m.rotation.set(x, 0, z) }
        if (pour > 0.05) { hand(arms[1], jug.clone().add(V(-0.08, 0.06, 0))) } else rest(arms[1], -0.35 * (1 - stand) - 2.9 * pull, 0.1); rest(arms[0], -0.35 * (1 - stand), -0.1 - 2.4 * hold(t, TOOT, TOOT + 0.2, TOOT + 1.2, TOOT + 1.5) + 0.3 * Math.sin(t * 13) * hold(t, TOOT, TOOT + 0.2, TOOT + 1.2, TOOT + 1.5))
        steam.forEach((g, i) => { const k = (t * 0.6 + i / 4) % 1; g.visible = t > drip - 0.2; g.position.set(cup.position.x + 0.02 * Math.sin(k * 7 + i), cup.position.y + 0.06 + 0.22 * k, cup.position.z); g.scale.setScalar(Math.max(0.01, 1.4 * Math.sin(k * Math.PI))) })
        // Twenty-seven cups, one pair of hands.
        const carry = back > 0 && t > OUT - 0.1; if (carry) { p.set(0, 0.2, 0.16); arms.forEach((m, i) => grip(m, d.set((i ? 1 : -1) * 0.045, 0.2, 0.16))) }
        const bend = 0.045 * Math.sin(t * 3.1) + 0.035 * Math.sin(t * 5.3) + 0.09 * hop(t, OUT + 1.6, OUT + 2.6); d.set(0, 0.17, 0.16).applyMatrix4(keeper.matrix); let x = d.x, y = d.y, z = d.z; pile.forEach((g, i) => { g.visible = carry; g.position.set(x, y, z); const a = bend * (i / 9); g.rotation.set(0, i * 0.9, 0); g.rotation.z = -a * Math.cos(i * 0.9); x += Math.sin(a) * 0.036; y += Math.cos(a) * 0.036 })

        // Here they come.
        const blink = (i: number) => 1 + 0.16 * Math.sin(t * 3 + i * 2.1) + 0.9 * hop(t, TOOT + (i % 8) * 0.13, TOOT + (i % 8) * 0.13 + 0.4) + 0.5 * hop(t, OUT + 2.5 + (i % 5) * 0.1, OUT + 3.1 + (i % 5) * 0.1)
        for (const { from, to, at, long, i, turn, n } of fleet) {
          const k = part(t, at, at + long), s = 1 - (1 - k) ** 1.8, sail = k > 0 && k < 1, side = 0.35 * Math.sin(s * Math.PI) * (i % 2 ? 1 : -1); p.lerpVectors(from, to, s); p.x += side; d.subVectors(to, from); const head = Math.atan2(-d.z, d.x + side * 2 * Math.cos(s * Math.PI)), show = k > 0 ? Math.min(1, k * 12) * (1 - ramp(t, END - 0.4, END)) : 0
          q.setFromAxisAngle(UP, lerp(head, turn + 0.12 * Math.sin(t * 0.8 + i), ramp(k, 0.7, 1))); p.y = 0.012 * Math.sin(t * 2.2 + i) + 0.012; hulls[n % 4].put(n >> 2, p, q, show * 0.95); p.y += 0.225; bulbs.put(n, p, q, show * blink(i)); p.y = 0.035; pools.put(n, p, q.identity(), show * (sail ? 0.8 : 1) * (0.9 + 0.1 * blink(i)))
        }
        for (let n = N; n < hulls[0].n * 4; n++) hulls[n % 4].put(n >> 2, O, q, 0); hulls.forEach((h) => h.send()); bulbs.send(); pools.send()
      },
    }
  },
})
