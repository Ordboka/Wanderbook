import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, band, beat, crowd, pace, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { ISLE, ground } from '../ground'
import { bathhouse } from '../models'
import { clear, leap, name, stand, walk } from '../stage'

export const title = 'Hot people, thin ice'

export default defineFinale({
  text: 'The cold bath house in Varberg stands on 383 wooden poles that go down into the sea bed. Salt water, wind and shipworm have been nibbling at it since 1903. Some of the poles were changed in 2010, and about 80 more are waiting for their turn.',
  source: 'https://www.svt.se/nyheter/lokalt/halland/da-stanger-varbergs-kallbadhus-for-renovering',

  // Winter. Seven people come out of the sauna so hot that they melt the name into the ice. They come out of the water with the ice still round their middles, and one of them does not fit through the door.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage, { g, w, to } = stand(stage), land = ground(); clear(stage); away(root, target('bathhouse'))
    const OPEN = 1.5, SINK = 4.5, DONE = 10.4, OUT = 11.0, STUCK = 14.1, CRASH = 16.2, END = 18.8, ICE = 0.045
    // ---------- snow on everything, ice on the sea ----------
    const STEP = 0.24, EDGE = ISLE.r - 0.12, pull = (x: number, z: number) => { const k = Math.min(1, EDGE / land.out(x, z)), u = x * k, v = z * k; return [u, up(u, v), v] }, cells: [number, number, number, boolean][] = [], from = w(-7, 0, 7), up = (x: number, z: number) => (land.height(x, z) <= 0.02 ? ICE - 0.01 : Math.max(land.height(x, z), land.floor(x, z)) + 0.03)
    for (let x = -21; x < 21; x += STEP) for (let z = -21; z < 21; z += STEP) if ([[0, 0], [1, 0], [0, 1], [1, 1]].some(([a, b]) => land.out(x + a * STEP, z + b * STEP) < EDGE)) cells.push([Math.hypot(x - from.x, z - from.z), x, z, land.height(x + STEP / 2, z + STEP / 2) <= 0.02])
    cells.sort((a, b) => a[0] - b[0])
    const pos = new Float32Array(cells.length * 18), hue = new Float32Array(cells.length * 18), c = new T.Color()
    cells.forEach(([, x, z, sea], i) => { pos.set([[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]].flatMap(([a, b]) => pull(x + a * STEP, z + b * STEP)), i * 18); c.set(sea ? '#d3e8f3' : '#f7fafd').multiplyScalar(sea ? 0.97 + 0.05 * Math.sin(x * 1.3 + 2 * Math.sin(z * 0.7)) : 1); for (let k = 0; k < 6; k++) hue.set([c.r, c.g, c.b], i * 18 + k * 3) })
    const geo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('color', new T.BufferAttribute(hue, 3)); geo.computeVertexNormals()
    const white = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })); white.userData.keep = white.userData.ghost = true; white.receiveShadow = true; white.frustumCulled = false; root.add(white)

    // ---------- the bath house, close enough to see the people ----------
    const S = 2.05, AT = [-8.3, 5.75], house = kit.live(g, AT[0], 0, AT[1]); house.scale.setScalar(S); bathhouse(kit, house); const deck = 0.194 * S; kit.box(house, '#c9ae86', 1.96, 0.006, 0.9, 0, 0.188, 0.01)
    for (const s of [-1, 1]) { kit.box(house, '#fbfdff', 0.71, 0.03, 0.31, s * 0.6, 0.405, -0.27); for (const z of [-0.37, 0.4]) kit.ball(house, '#fbfdff', 0.088, s * 0.92, z < 0 ? 0.53 : 0.5, z, 0.055); kit.box(house, '#fbfdff', 0.24, 0.02, 0.035, s * 0.85, 0.295, 0.44) } kit.ball(house, '#fbfdff', 0.08, 0, 0.64, -0.06, 0.05)
    // Two doors that open outwards, with the heat behind them.
    const door = [-1, 1].map((s) => { const x = AT[0] + s * 0.6 * S, z = AT[1] - 0.135 * S; kit.box(g, kit.lit('#ff8a3a'), 0.25, 0.37, 0.02, x, deck, z); const d = kit.live(g, x - s * 0.125, deck, z + 0.02); kit.box(d, '#7a4a2c', 0.25, 0.37, 0.025, s * 0.125, 0, 0); kit.box(d, '#e9b56a', 0.11, 0.11, 0.03, s * 0.125, 0.2, 0); kit.ball(d, '#f2c230', 0.014, s * 0.21, 0.18, 0.022); return { d, x, z, s } })
    const stair = (s: number, out = 0): [number, number] => [AT[0] + s * 0.61 * S, AT[1] + (0.42 + out) * S]

    // ---------- the name: open water, one swimmer to a letter ----------
    const word = name(stage, [1.25, 7.85], 11.9, () => 0), water = new T.MeshStandardMaterial({ color: '#0f4c70', roughness: 0.25 }), slush = new T.MeshStandardMaterial({ color: '#8cc3da', roughness: 0.5 })
    const SKIN = ['#f0c09a', '#e8b088', '#f3cba8', '#b57a50', '#f0c09a', '#d99c74', '#f3cba8'], HAIR = ['#6d4630', '#c9c5bd', '#e2c069', '#2b2430', '#a8623a', '#c9c5bd', '#6d4630']
    const HOT = new T.Color('#f0452c'), COLD = new T.Color('#8fb4e6')
    const team = [...'HALLAND'].map((_, i) => {
      const mine = word.strokes.filter((s) => s.letter === i), way = pen(mine, 0.32), wet = [band(g, mine, way.starts, slush, { half: 0.115, put: (x, y) => word.put(x, y).setY(ICE + 0.004) }), band(g, mine, way.starts, water, { half: 0.082, put: (x, y) => word.put(x, y).setY(ICE + 0.012) })]
      const o = kit.live(g), body = kit.live(o), skin = new T.MeshStandardMaterial({ roughness: 0.8 }), man = doll(kit, body, SKIN[i], { trousers: SKIN[i], skin: SKIN[i], hair: HAIR[i] }); man.traverse((m) => { if (m instanceof T.Mesh && (m.material as T.MeshStandardMaterial).color?.getHexString() === new T.Color(SKIN[i]).getHexString()) m.material = skin })
      const arms = [-1, 1].map((s) => { const a = limb(kit, man, SKIN[i], s, 0.17, SKIN[i]); a.traverse((m) => { if (m instanceof T.Mesh) m.material = skin }); return a })
      if (i % 2) kit.ball(man, HAIR[i], 0.045, 0, 0.55, -0.03) // a bun, for the ladies' side
      const towel = kit.live(man); kit.lathe(towel, ['#3f9fd0', '#f2c230', '#fbf8f0', '#4fae7a', '#d9709a', '#ef8a3a', '#e0503f'][i], [[0, 0.08], [0.12, 0.08], [0.125, 0.2], [0.115, 0.24], [0, 0.25]], 0, 0, 0, 12)
      const block = kit.live(man); kit.box(block, new T.MeshStandardMaterial({ color: '#c3e8f7', roughness: 0.15, transparent: true, opacity: 0.86 }), 0.35, 0.21, 0.3, 0, 0.05, 0); kit.box(block, '#f6fbfe', 0.36, 0.025, 0.31, 0, 0.255, 0); for (const [x, y] of [[-0.1, 0.05], [0.12, 0.16]]) kit.box(block, '#ffffff', 0.04, 0.015, 0.012, x, y, 0.151).rotation.z = 0.7
      const s = i < 3 ? -1 : 1, n = i < 3 ? 2 - i : i - 3
      return { i, o, body, arms, towel, block, skin, tone: new T.Color(SKIN[i]), way, wet, s, go: OPEN + 0.25 + n * 0.24 + (s > 0 ? 0 : 0.12), start: word.put(mine[0].at(0).x, mine[0].at(0).y).setY(ICE), end: word.put(mine.at(-1)!.at(1).x, mine.at(-1)!.at(1).y).setY(ICE) }
    })
    // Who is home first, and who comes last: the one from the D has the longest way.
    const HOME = [0, 1, 2, 3, 4, 5, 6].map((i) => OUT + 1.35 + i * 0.22), puffs = crowd(g, new T.SphereGeometry(1, 8, 6), 90, new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 1, depthWrite: false })), bits = V(), a = V(), b = V(), q = new T.Quaternion()
    const gate = door[1]
    const POLKA = '67:.5 67:.5 72:1 72:.5 74:.5 76:1 72:.5 76:.5 79:.5 77:.5 76:.5 74:.5 77:1 74:.5 74:.5 71:1 71:.5 72:.5 74:1 71:.5 74:.5 77:.5 76:.5 74:.5 71:.5 72:2'
    return {
      seconds: END,
      cues: [
        [0.1, () => sound.hiss({ from: 500, to: 900, dur: 1.4, vol: 0.06 })], ...beat(0.35, 0.3, 3, (i) => sound.note(40 + i, { voice: 'wood', dur: 0.1, vol: 0.12 })),
        [OPEN, () => { sound.hiss({ from: 900, to: 3200, dur: 1.2, vol: 0.2 }); sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.25 }) }], ...team.map(({ go, i }): Cue => [go + 0.5, () => sound.glide(520 + i * 50, 900 + i * 40, { dur: 0.35, vol: 0.05, type: 'triangle' })]),
        ...team.map(({ go, i }): Cue => [go + 1.05, () => { sound.note(52 + i * 2, { voice: 'wood', dur: 0.12, vol: 0.16 }); sound.hiss({ from: 2600, to: 1500, dur: 0.9, vol: 0.035 }) }]),
        [SINK - 0.1, () => { sound.hiss({ from: 5200, to: 1800, dur: 1.5, vol: 0.2 }); sound.glide(500, 160, { dur: 0.6, vol: 0.06 }) }], [SINK + 0.4, () => sound.tune(POLKA, { bpm: 250, voice: 'wood', vol: 0.13 })], ...beat(SINK + 0.4, 0.48, 12, (i) => { sound.note([48, 48, 48, 53, 43, 43, 43, 48, 48, 43, 48, 48][i], { voice: 'brass', dur: 0.18, vol: 0.05 }); sound.hiss({ from: 1700, to: 700, dur: 0.25, vol: 0.04 }) }),
        [DONE + 0.1, () => beat(0, 0.07, 9, () => {}).forEach(([d], i) => sound.note(84 + (i % 2), { delay: d, voice: 'wood', dur: 0.03, vol: 0.09 }))], [OUT, () => { sound.hiss({ from: 1500, to: 500, dur: 0.4, vol: 0.14 }); for (let i = 0; i < 7; i++) sound.note(88 + (i % 3) * 3, { delay: i * 0.04, voice: 'glass', dur: 0.2, vol: 0.05 }) }],
        ...beat(OUT + 0.4, 0.17, 14, (i) => sound.note(60 + (i % 2) * 5, { voice: 'wood', dur: 0.05, vol: 0.1 })),
        [STUCK, () => { sound.note(36, { voice: 'wood', dur: 0.25, vol: 0.3 }); sound.note(91, { voice: 'glass', dur: 0.3, vol: 0.09 }) }], [STUCK + 0.75, () => { sound.note(36, { voice: 'wood', dur: 0.25, vol: 0.3 }); sound.note(92, { voice: 'glass', dur: 0.3, vol: 0.09 }) }], [STUCK + 1.2, () => sound.glide(200, 500, { dur: 0.8, vol: 0.05, type: 'triangle' })],
        [CRASH, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.35 }); for (let i = 0; i < 14; i++) sound.note(79 + ((i * 7) % 24), { delay: i * 0.03, voice: 'glass', dur: 0.35, vol: 0.06 }); sparks.burst(w(gate.x, deck + 0.18, gate.z + 0.1), { n: 60, colors: ['#ffffff', '#c3e8f7', '#9fd6ee'], up: 2.2, speed: 1.7, size: 0.05 }) }],
        [CRASH + 0.4, () => sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.3 })], [CRASH + 0.75, () => { sound.hiss({ from: 700, to: 4200, dur: 1.4, vol: 0.16 }); sound.tune('60:.5 64:.5 67:.5 72:2', { bpm: 200, voice: 'brass', vol: 0.06 }) }],
      ],
      shots: [
        { at: 0, turn: -6, pitch: 26, near: 0.17, target: to(AT[0] + 0.5, 0.3, AT[1] + 0.4) }, { at: OPEN + 0.7, turn: 4, pitch: 22, near: 0.115, target: to(AT[0] + 0.9, 0.35, AT[1] + 0.6) }, { at: 3.5, turn: 4, pitch: 30, near: 0.24, target: to(-5.4, 0.1, 7) },
        { at: SINK + 0.3, turn: 6, pitch: 27, near: 0.12, target: to(-3.4, 0.1, 8.3) }, { at: SINK + 1.9, turn: 4, pitch: 30, near: 0.13, target: to(-3.1, 0.1, 7.9) }, { at: 8.6, turn: 0, pitch: 54, near: 0.49, target: to(0.5, 0, 7) }, { at: OUT, turn: 0, pitch: 56, near: 0.5, target: to(0.6, 0, 7) },
        { at: OUT + 1.8, turn: 0, pitch: 34, near: 0.24, target: to(-5.6, 0.1, 6.9) }, { at: STUCK - 0.1, turn: 6, pitch: 22, near: 0.085, target: to(gate.x, deck + 0.15, gate.z + 0.4) }, { at: CRASH + 0.3, turn: 6, pitch: 22, near: 0.085, target: to(gate.x, deck + 0.15, gate.z + 0.4) }, { at: CRASH + 1.7, turn: 0, pitch: 54, near: 0.5, target: to(-0.3, 0, 6.8) }, { at: END, turn: 0, pitch: 54, near: 0.51, target: to(-0.3, 0, 6.8) },
      ],
      light: (t) => ({ night: 0.22, sky: ['#6f8fc8', '#ffd3c2'], sun: '#ffc7a6', much: 0.9 * hold(t, 0, 0.4, END - 0.5, END) }),
      play(t) {
        geo.setDrawRange(0, Math.round(ramp(t, -0.2, 0.9) * cells.length) * 6)
        const heat = hold(t, OPEN - 0.05, OPEN + 0.15, 3.6, 4) + hold(t, OUT + 0.9, OUT + 1.2, STUCK - 0.4, STUCK - 0.1); door.forEach(({ d, s }) => { const open = s > 0 ? Math.min(1, heat + hold(t, OUT + 0.9, OUT + 1.2, CRASH + 0.25, CRASH + 0.42)) : Math.min(1, heat); d.rotation.y = -s * 2.1 * open }); house.position.y = 0.02 * Math.sin(t * 60) * hold(t, CRASH, CRASH + 0.02, CRASH + 0.1, CRASH + 0.3)
        for (const m of team) {
          const { o, body, arms, towel, block, skin, way, wet, s, go, start, end, i } = m, size = 0.92, row = i < 3 ? 2 - i : i - 3, d = door[s < 0 ? 0 : 1], foot = stair(s), low = stair(s, 0.36)
          o.visible = t > go - 0.2; o.scale.setScalar(size); body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); o.rotation.set(0, 0, 0)
          const swim = pace(t, SINK + 0.35, DONE, 0.06) * way.long, back = t > OUT; wet.forEach((l) => l.shown(t < SINK ? -1 : Math.max(0.02 * ramp(t, SINK, SINK + 0.4), swim))); towel.visible = t < SINK; block.visible = back && !(i === 6 && t > CRASH) && t < END
          // As red as a lobster, then less and less.
          const cold = ramp(t, SINK + 0.5, DONE); skin.color.copy(HOT).lerp(m.tone, ramp(cold, 0, 0.55)).lerp(COLD, 0.75 * ramp(cold, 0.6, 1)); if (i === 6 && t > CRASH) skin.color.lerp(HOT, ramp(t, CRASH + 0.2, CRASH + 1))
          if (t < SINK) { // out of the door, off the stairs, and over the ice on the stomach
            const j = part(t, go + 0.42, go + 1.02), slide = 1 - (1 - part(t, go + 1.0, SINK - 0.15)) ** 2.4
            if (t < go + 0.42) { walk(o, t, [d.x, d.z - 0.05], foot, go, go + 0.42, () => deck, 22, 0.06); arms.forEach((r, k) => r.rotation.set(-2.7, 0, (k ? -1 : 1) * 0.3)) }
            else { a.set(foot[0], deck, foot[1]); b.set(low[0] + (s > 0 ? 0.25 : 0.1), ICE, low[1] + 0.35 + 0.1 * row); if (j < 1) leap(o, j, a, b, 0.34); else o.position.lerpVectors(b, start, slide); const dir = Math.atan2(start.x - b.x, start.z - b.z); o.rotation.y = lerp(0, dir, ramp(j, 0.3, 1)); body.rotation.x = 1.5 * ramp(j, 0.3, 1); body.position.y = 0.1 * ramp(j, 0.5, 1); o.rotation.y += j >= 1 ? 0.25 * Math.sin(t * 5 + i) * (1 - slide) : 0; arms.forEach((r, k) => r.rotation.set(-2.9, 0, (k ? -1 : 1) * lerp(0.3, 1.0, Math.abs(Math.sin(t * 6 + i))))) }
          } else if (!back) { // in, and along the letter
            const k = ramp(t, SINK, SINK + 0.4), p = way.at(swim, bits), over = p.z, dir = way.way(swim, 0.04, a), lift = over > 0.01; word.put(p.x, p.y, 0, o.position); o.position.y = lerp(ICE, -0.2, k) + over * 1.1 + (lift ? 0.1 : 0) + 0.012 * Math.sin(t * 9 + i); body.rotation.x = 1.5 * (1 - k) + (lift ? 1.3 * hop(part(over, 0, 0.3), 0, 2) : 0) + 0.12; o.rotation.y = swim > 0 && t < DONE ? Math.atan2(dir.x, -dir.y) : Math.atan2(dir.x, -dir.y) * (1 - ramp(t, DONE, DONE + 0.3))
            const stroke = t * 11 + i; arms.forEach((r, n) => r.rotation.set(-1.5 - 0.35 * Math.sin(stroke), 0, (n ? 1 : -1) * (0.55 + 0.55 * Math.sin(stroke)))); if (t > DONE) { o.position.x += 0.012 * Math.sin(t * 70 + i); arms.forEach((r, n) => r.rotation.set(-1.9, 0, (n ? -1 : 1) * 0.75)) }
          } else { // out again, with the ice round the middle
            const up = part(t, OUT, OUT + 0.4), leave = OUT + 0.4, home = HOME[i] - (i === 6 ? 0.25 : 0), stop: [number, number] = i === 6 ? [d.x, d.z + 0.19] : [d.x, d.z + 0.02], near = s < 0 ? [low[0] - 0.05, low[1] + 0.35 - 0.0] as [number, number] : [low[0] + 0.25, low[1] + 0.3] as [number, number], step = 18
            arms.forEach((r, n) => r.rotation.set(-1.3 + 0.12 * Math.sin(t * 40 + n * 2), 0, (n ? -1 : 1) * 0.7))
            if (t < leave) { leap(o, up, a.copy(end).setY(-0.2), b.copy(end).add(V(0, 0, end.z > 8.6 ? 0.18 : 0.12)), 0.3) }
            else if (t < home) { walk(o, t, [end.x, end.z + (end.z > 8.6 ? 0.18 : 0.12)], near, leave, home, () => ICE, step, 0.07); body.rotation.z = 0.16 * Math.sin(t * step) }
            else if (t < home + 0.3) { const k = part(t, home, home + 0.3); leap(o, k, a.set(near[0], ICE, near[1]), b.set(foot[0], deck, foot[1]), 0.2); o.rotation.y = Math.PI }
            else if (i !== 6) { walk(o, t, foot, [d.x, d.z - 0.02], home + 0.3, home + 0.62, () => deck, step, 0.05); o.rotation.y = Math.PI; body.rotation.y = 1.5 * ramp(t, home + 0.4, home + 0.58); o.visible = t < home + 0.62 }
            else {
              const bang = STUCK, again = STUCK + 0.75, run = CRASH - 0.28; o.rotation.y = Math.PI
              const z = t < bang ? lerp(foot[1], stop[1], part(t, home + 0.3, bang) ** 1.3) : t < again ? stop[1] + 0.28 * hop(t, bang, again) : t < run ? stop[1] + 0.62 * ramp(t, again, again + 0.5) : lerp(stop[1] + 0.62, d.z - 0.08, part(t, run, CRASH))
              o.position.set(d.x, deck + (t < run && t > again + 0.5 ? 0 : 0.05 * Math.abs(Math.sin(t * step))), z); if (t > again + 0.15 && t < run) { o.rotation.y = Math.PI * (1 - 0.88 * hold(t, again + 0.2, again + 0.42, run - 0.3, run - 0.12)); body.rotation.z = 0.06 * Math.sin(t * 50) } if (t > run) body.rotation.x = 0.35; o.visible = t < CRASH + 0.05
            }
          }
        }
        // Steam: out of the doors, off the heads, and out of the ice.
        for (let i = 0; i < 90; i++) {
          const u = (t * (0.7 + 0.3 * dice(i, 1)) + dice(i, 2)) % 1, side = Math.sin(i * 9.1); let r = 0
          if (i < 34) { const d = door[i % 2], h = Math.min(1, heat + (i % 2 ? hold(t, STUCK - 0.5, STUCK, CRASH, CRASH + 0.5) * 0.6 : 0)) + 0.9 * hold(t, CRASH + 0.7, CRASH + 1, END - 0.4, END) * (i > 14 ? 1 : 0); if (t > CRASH + 0.6) bits.set(AT[0] + (i % 2 ? 1 : -1) * 0.72 * S + 0.12 * side, deck + 0.72 + 1.2 * u, AT[1] - 0.32 * S); else bits.set(d.x + 0.3 * side * (0.3 + u), deck + 0.12 + 0.5 * u + 0.15 * dice(i, 4), d.z + 0.1 + 0.8 * u); r = h * (0.07 + 0.12 * u) * (1 - u) ** 0.4 }
          else { const m = team[i % 7], hot = t < SINK ? hold(t, m.go, m.go + 0.2, SINK, SINK + 1) : hold(t, SINK - 0.1, SINK + 0.1, SINK + 0.9, DONE - 0.5) + 0.35 * hold(t, SINK, SINK + 0.2, 8, DONE); bits.copy(m.o.position).add(V(0.12 * side, (t < SINK + 0.4 ? 0.12 : 0.3) + 0.75 * u, 0.06 * dice(i, 6))); r = Math.min(1.1, hot) * (0.045 + 0.09 * u) * (1 - u) ** 0.5 }
          puffs.put(i, bits, q, r)
        }
        puffs.send()
      },
    }
  },
})
