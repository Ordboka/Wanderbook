// What happens along the coast and the river: trolls, a chimney, a choir, a bridge, a cape and a very small plane.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Cue } from '@/engine/party'
import { reindeer } from '../shared'
import type { Stage } from './alta/stage'
import type { Rest } from './nordkapp/rest'
import { smallCar } from './shared'
import { TANA } from './ways'

export function coast({ kit, root, sound, sparks, act, secret, nap, show, height, spots }: Stage) {
  const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

  // ---------- the trolls of Trollholmsund ----------
  {
    const [x, z] = spots.trolls, spot = kit.live(root, x, height(x, z), z), pale = '#e3dac4', shade = '#cfc4aa'
    const seats = [[-0.62, 0.05], [0.02, 0.18], [0.6, -0.02]] as const, SIZE = [1, 1.25, 0.85]
    /** The same troll twice: once alive, once as the rock it became. */
    const shape = (g: T.Object3D, i: number, stone: boolean) => {
      const c = stone ? pale : ['#6b5a44', '#5a6348', '#75563f'][i], d = stone ? shade : ['#57482f', '#48503a', '#5f4532'][i]
      kit.ball(g, c, 0.2, 0, 0.3, 0, 0.27, 0.17); kit.ball(g, d, 0.09, -0.09, 0.05, 0.02, 0.1, 0.11); kit.ball(g, d, 0.09, 0.09, 0.05, 0.02, 0.1, 0.11); kit.ball(g, c, 0.15, 0, 0.62, 0.03, 0.14, 0.14); kit.ball(g, d, 0.05, 0.01, 0.6, 0.18, 0.045, 0.09)
      for (const s of [-1, 1]) { kit.ball(g, d, 0.045, s * 0.15, 0.66, 0.02, 0.06, 0.02); if (!stone) { kit.ball(g, '#fffbe8', 0.036, s * 0.06, 0.68, 0.14); kit.ball(g, '#1d1a22', 0.018, s * 0.06, 0.68, 0.172) } }
      for (let j = 0; j < 5; j++) kit.cone(g, stone ? shade : ['#3a2f22', '#7a3f22', '#2f2a26'][i], 0.04, 0.16, -0.09 + j * 0.045, 0.72, -0.02, 5).rotation.z = 0.5 - j * 0.25
      if (stone) for (const y of [0.18, 0.38, 0.54]) kit.disk(g, shade, 0.205 - y * 0.08, 0.02, 0, y, 0, 0.2 - y * 0.08, 11)
    }
    const rocks = seats.map(([u, v], i) => { const g = kit.live(spot, u, 0, v); g.scale.setScalar(SIZE[i]); g.rotation.y = 0.3 - i * 0.3; shape(g, i, true); for (const s of [-1, 1]) kit.ball(g, i === 1 ? shade : pale, 0.055, s * 0.21, 0.3, 0.05, 0.16).rotation.z = s * 0.3; return g })
    const trolls = seats.map((_, i) => { const g = kit.live(spot), arms = [-1, 1].map((s) => { const a = kit.live(g, s * 0.19, 0.44, 0.02); kit.ball(a, ['#6b5a44', '#5a6348', '#75563f'][i], 0.055, s * 0.03, -0.13, 0, 0.17); kit.ball(a, ['#57482f', '#48503a', '#5f4532'][i], 0.06, s * 0.05, -0.29, 0.02); return a }); shape(g, i, false); return { g, arms } })
    const chest = kit.live(spot); kit.box(chest, '#7a4a2a', 0.34, 0.18, 0.22); const lid = kit.live(chest, 0, 0.18, -0.11); kit.disk(lid, '#8a5632', 0.11, 0.34, 0, 0, 0.11, 0.11, 14).rotation.z = Math.PI / 2; lid.children[0].position.set(0.17, 0, 0.11); for (const u of [-0.11, 0.11]) kit.box(chest, '#e2b04a', 0.03, 0.185, 0.225, u, 0, 0); kit.ball(chest, '#ffd76a', 0.06, 0.05, 0.19, 0.02, 0.04); kit.box(chest, '#e2b04a', 0.05, 0.06, 0.02, 0, 0.11, 0.11)
    const pit = kit.live(spot, 0.25, 0.012, 0.62); kit.disk(pit, '#3a2c20', 0.16, 0.012); for (let i = 0; i < 6; i++) kit.ball(pit, '#7a5a3c', 0.06, Math.cos(i) * 0.2, 0.01, Math.sin(i) * 0.17, 0.04)
    const sun = kit.live(spot); kit.ball(sun, kit.lit('#ffe08a'), 0.24); kit.halo(sun, '#ffb84a', 2.6, 0, 0, 0, { always: true, strength: 0.8 })
    secret('trolls', spot, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('40 43 40 45 40 43 38', { bpm: 170, voice: 'brass', vol: 0.09 })], [3.3, () => { sound.hiss({ from: 1500, to: 600, dur: 0.3, vol: 0.12 }); sound.glide(180, 330, { dur: 0.3, vol: 0.14, type: 'sawtooth' }) }], ...[4.2, 4.6, 5, 5.4].map((s): Cue => [s, () => { sound.hiss({ from: 500, to: 250, dur: 0.2, vol: 0.2 }); const p = spot.localToWorld(V(0.25, 0.1, 0.62)); sparks.burst(p, { n: 9, colors: ['#7a5a3c', '#5a4430'], up: 1.4, speed: 0.6, size: 0.05 }) }]), [6.2, () => sound.glide(200, 90, { dur: 0.6, vol: 0.14, type: 'sawtooth' })], [7, () => sound.tune('60 64 67 72:2', { bpm: 190, voice: 'organ', vol: 0.08 })], ...[8.1, 8.35, 8.6].map((s, i): Cue => [s, () => { sound.note(38 + i * 3, { voice: 'wood', vol: 0.3 }); sparks.burst(spot.localToWorld(V(seats[i][0], 0.5, seats[i][1])), { n: 14, colors: [pale, '#ffffff'], up: 0.8, speed: 0.7, size: 0.045 }) }])],
      play(t) {
        const on = t > 0.05 && t < 8.7
        rocks.forEach((g, i) => { const k = t === 0 ? 1 : Math.max(1 - ramp(t, 0.05, 0.5), t > 8 + i * 0.25 ? 0.8 + 0.2 * pop(part(t, 8 + i * 0.25, 8.4 + i * 0.25)) : 0); g.visible = k > 0.02; g.scale.setScalar(SIZE[i] * Math.max(0.01, k)) })
        trolls.forEach(({ g, arms }, i) => {
          const come = part(t, 0.3, 3 + i * 0.05), [u, v] = seats[i], shore = [-0.35, 0.15, 0.62][i], dig = hold(t, 3.9, 4.1, 5.5, 5.7), dread = ramp(t, 7.3, 7.7), inPit = i === 2 ? hold(t, 5.9, 6.3, 7.1, 7.4) : 0, back = ramp(t, 7.2, 7.95), stand = [[-0.18, 0.62], [0.25, 0.22], [0.67, 0.6]][i]
          const x0 = lerp(-2 + i * 0.5, shore, come), z0 = lerp(0.1, 0.35, come), w = ramp(t, 3.4, 3.95); let px = lerp(lerp(x0, stand[0], w), u, back), pz = lerp(lerp(z0, stand[1], w), v, back); px = lerp(px, 0.25, inPit); pz = lerp(pz, 0.62, inPit)
          g.visible = on && t < 8 + i * 0.25; const ground = Math.max(-0.02, height(x + px, z + pz) - spot.position.y), step = (come > 0 && come < 1) || (back > 0 && back < 1)
          g.position.set(px, ground + (step ? 0.05 * Math.abs(Math.sin(t * 7 + i * 1.4)) : 0) - 0.2 * inPit + 0.06 * dig * Math.abs(Math.sin(t * 7.8 + i * 2)), pz); g.rotation.set(0.35 * dig, step && come < 1 ? 1.4 : lerp([1.0, 0, -1.0][i], 0.3 - i * 0.3, Math.max(back, inPit)), step ? 0.09 * Math.sin(t * 7 + i) : 0, 'YXZ'); g.scale.setScalar(SIZE[i] * Math.max(0.01, ramp(t, 0.05, 0.4)))
          arms.forEach((a, j) => { a.rotation.x = come < 1 && i < 2 ? -1.1 : -1.6 * dig * (0.6 + 0.4 * Math.sin(t * 7.8 + j * 3)) - 2.4 * dread; a.rotation.z = (j ? 1 : -1) * (0.5 * dread + 1.2 * inPit) })
        })
        const sunk = ramp(t, 6.6, 7.2), c = part(t, 0.3, 3.03); chest.visible = on && sunk < 0.98; chest.position.set(lerp(-1.55, 0.1, c) - 0.55 * ramp(t, 3.5, 4), (c < 1 ? 0.34 : 0.02) - 0.34 * sunk, lerp(0.12, 0.36, c) + 0.2 * ramp(t, 3.5, 4)); chest.position.y += c < 1 ? 0.03 * Math.sin(t * 14) : 0; lid.rotation.x = -0.15; chest.scale.setScalar(Math.max(0.01, ramp(t, 0.05, 0.4)))
        show(pit, hold(t, 4.1, 5.3, 10.8, 11.6)); const up = part(t, 6.8, 9.4); show(sun, hold(t, 6.8, 7.1, 9.6, 10.6)); sun.position.set(lerp(1.9, 0.9, up), lerp(-0.1, 1.65, Math.sin(up * Math.PI * 0.5)), -1.2)
      },
      focus: 0.105, look: [0, 0.45, 0.2], photo: 7.8,
    })
  }

  // ---------- the whaling station at Mehamn ----------
  {
    const [x, z] = spots.whales, spot = kit.live(root, x, height(x, z), z)
    kit.box(spot, '#a8845d', 1.2, 0.05, 0.34, 0.1, -0.02, -0.52); for (const u of [-0.4, 0.1, 0.6]) kit.rod(spot, '#5d4636', [u, -0.3, -0.62], [u, 0.03, -0.62], 0.03)
    const hall = kit.live(spot, -0.05, 0, 0), planks = kit.live(spot, -0.05, 0, 0); kit.house(hall, '#a8402f', 0, 0, { w: 0.62, d: 0.9, h: 0.42, turn: Math.PI / 2, roof: '#5b5f66', chimney: false }); kit.house(hall, '#b8583f', -0.74, 0.1, { w: 0.4, d: 0.5, h: 0.26, roof: '#6a5a50', chimney: false })
    for (let i = 0; i < 16; i++) { const b = kit.box(planks, i % 3 ? '#a8402f' : '#7a5a42', 0.4, 0.03, 0.07, -0.45 + 0.9 * dice(i), 0.03 * (i % 4), -0.25 + 0.5 * dice(i, 3)); b.rotation.y = i * 1.3; b.rotation.z = 0.2 * Math.sin(i * 3) }
    const stack = kit.live(spot, 0.62, 0, 0.06), top = kit.live(stack, 0, 0.35, 0); kit.disk(stack, '#9a5a44', 0.15, 0.36, 0, 0, 0, 0.13, 14); kit.disk(top, '#a5634b', 0.13, 0.85, 0, 0, 0, 0.085, 14); kit.disk(top, '#7d4636', 0.105, 0.07, 0, 0.83, 0); for (const y of [0.2, 0.45]) kit.disk(top, '#c9b8a4', 0.13 - y * 0.05, 0.03, 0, y, 0)
    const men = Array.from({ length: 7 }, (_, i) => kit.person(spot, 0, 0, 0, { coat: ['#4b5b6b', '#6a4a3a', '#e0b23c', '#3f5a4b', '#7a6a55', '#4b5b6b', '#c8553d'][i], hat: i % 2 ? '#3a3f4a' : '#e0b23c', trousers: '#33302a', size: 0.74 })), ropes = [0, 1].map(() => { const g = kit.live(spot); kit.disk(g, '#d9c49a', 0.012, 1, 0, 0, 0, 0.012, 5); return g })
    const whale = kit.live(spot), tail = kit.live(whale, -0.62, 0.05, 0), jet = kit.live(whale, 0.3, 0.26, 0); kit.ball(whale, '#33475a', 0.68, 0, 0, 0, 0.27, 0.26); kit.ball(whale, '#c9d3d8', 0.6, 0.06, -0.09, 0, 0.21, 0.23); kit.ball(tail, '#33475a', 0.24, -0.08, 0.02, 0, 0.08, 0.08); for (const s of [-1, 1]) { kit.ball(tail, '#33475a', 0.13, -0.3, 0.04, s * 0.14, 0.035, 0.19).rotation.y = s * 0.5; kit.ball(whale, '#ffffff', 0.035, 0.42, 0.03, s * 0.2); kit.ball(whale, '#1d1a22', 0.019, 0.44, 0.032, s * 0.222) }
    const fin = kit.live(whale, 0.12, -0.02, 0.22); kit.ball(fin, '#33475a', 0.09, 0, 0, 0.15, 0.03, 0.2); for (let i = 0; i < 18; i++) { const k = i / 17, a = i * 2.4; kit.ball(jet, kit.lit('#eaf6fa'), 0.025 + 0.035 * k, Math.cos(a) * 0.13 * k * k, 0.55 * k, Math.sin(a) * 0.13 * k * k) }
    const a = V(0, 0, 0), b = V(0, 0, 0), up = V(0, 1, 0)
    nap('whales', [spot])
    secret('whales', spot, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('45 45 48 45 43 40', { bpm: 230, voice: 'brass', vol: 0.09 })], ...[2, 2.8, 3.6].map((s, i): Cue => [s, () => { sound.note(38 + i * 2, { voice: 'organ', dur: 0.6, vol: 0.16 }); sound.glide(120, 90, { dur: 0.4, vol: 0.1, type: 'sawtooth' }) }]), [4.5, () => sound.glide(700, 140, { dur: 0.9, vol: 0.12 })], [5.3, () => { sound.hiss({ from: 1400, to: 200, dur: 1.2, vol: 0.32 }); sparks.burst(spot.localToWorld(V(0.75, 0.1, -1.2)), { n: 50, colors: ['#ffffff', '#a9ddec'], up: 3, speed: 1.4, size: 0.06 }) }], [5.9, () => { sound.hiss({ from: 700, to: 150, dur: 0.7, vol: 0.28 }); sparks.burst(spot.localToWorld(V(-0.1, 0.3, 0)), { n: 30, colors: ['#a8402f', '#cdbfa8'], up: 1.4, speed: 1.2, size: 0.07 }) }], [7.4, () => { sound.glide(110, 260, { dur: 1.1, vol: 0.16 }); sound.glide(260, 170, { dur: 1, vol: 0.14, delay: 1.1 }) }], [8.2, () => sound.hiss({ from: 3000, to: 900, dur: 0.8, vol: 0.14 })], [9.2, () => sound.tune('60:.5 64:.5 67:1.5', { bpm: 200, voice: 'brass', vol: 0.09 })]],
      play(t) {
        const heave = [2, 2.8, 3.6].reduce((s, q) => s + hop(t, q, q + 0.6), 0), fall = part(t, 4.3, 5.25) ** 2, back = pop(part(t, 10.8, 11.6)), again = t > 10.8
        top.rotation.set(-(0.06 * heave + 2.2 * fall), 0, 0); top.visible = t < 5.35 || again; if (again) top.rotation.set(0, 0, 0); top.scale.setScalar(again ? Math.max(0.01, back) : 1)
        const crash = ramp(t, 5.7, 6.1); hall.visible = crash < 0.98 || again; hall.scale.set(1 + 0.2 * (again ? 0 : crash), Math.max(0.01, again ? back : 1 - crash), 1); hall.rotation.z = again ? 0 : 0.03 * heave; show(planks, hold(t, 5.8, 6.1, 10.6, 11))
        men.forEach((p, i) => { const k = hold(t, 0.1 + i * 0.06, 0.6 + i * 0.06, 10.2, 10.7), v = i / 6, joy = hold(t, 8.6, 8.9, 10, 10.3), px = lerp(-0.72, 0.98, v), pz = -0.02 + 0.95 - 0.3 * Math.abs(v - 0.5) + 0.12 * heave + 0.25 * hop(t, 4.4, 5); show(p.g, 0.74 * k); p.g.position.set(px, height(x + px, z + pz) - spot.position.y + 0.1 * joy * Math.abs(Math.sin(t * 8 + i)), pz); const down = hop(t, 4.4, 5.6), foot = p.g.position.y; p.g.position.y += 0.07 * down; p.g.rotation.set(-0.2 * heave - (1.3 - Math.atan2(height(x + px, z + pz + 0.35) - spot.position.y - foot, 0.35)) * down, Math.PI, 0, 'YXZ'); p.armL.rotation.x = p.armR.rotation.x = lerp(t < 4.4 ? -1.5 : -0.2, -2.8, joy) })
        ropes.forEach((r, i) => { const m = men[i ? 5 : 2].g.position, on = t > 0.8 && t < 4.6; r.visible = on; stack.updateMatrix(); top.updateMatrix(); a.set(0, 0.82, 0).applyMatrix4(top.matrix).applyMatrix4(stack.matrix); b.set(m.x, m.y + 0.22, m.z - 0.1).sub(a); r.position.copy(a); r.scale.y = on ? Math.max(0.01, b.length()) : 1; r.quaternion.setFromUnitVectors(up, on ? b.normalize() : up) })
        const rise = ramp(t, 6.8, 7.8) * (1 - ramp(t, 10, 11)); whale.visible = rise > 0.01; whale.position.set(0.35, -0.55 + 0.6 * rise - spot.position.y, -1.45); whale.rotation.set(0, -0.45, 0.28 * rise + 0.04 * Math.sin(t * 2)); fin.rotation.x = -0.9 * hold(t, 8.8, 9.1, 9.8, 10.1) * (1 + 0.4 * Math.sin(t * 10)); tail.rotation.z = 0.35 * Math.sin(t * 2.4); show(jet, hold(t, 8.1, 8.3, 8.6, 9.2))
      },
      focus: 0.105, look: [0.3, 0.4, -0.3], photo: 8.5, walk: [[0, -28, 30, 1]],
    })
  }

  // ---------- the end of the mainland ----------
  {
    const [x, z] = spots.kinnarodden, spot = kit.live(root, x, height(x, z), z), y = (u: number, v: number) => Math.max(0, height(x + u, z + v)) - spot.position.y
    for (let i = 0; i < 6; i++) kit.ball(spot, i % 2 ? '#8d8a82' : '#a19c92', 0.13 - i * 0.017, 0.02 * (i % 2), 0.05 + i * 0.085, -0.1, 0.055)
    const deer = reindeer(kit, spot, 0.42, y(0.42, -0.02), -0.02, { size: 0.95, coat: '#a98a6a' }), hiker = kit.person(spot, 0, 0, 0, { coat: '#e2453a', hat: '#ffd24a', trousers: '#3a4a3f', size: 0.92 }), pack = kit.group(hiker.g, 0, 0.16, -0.12); kit.box(pack, '#2f6fa8', 0.17, 0.22, 0.1); kit.disk(pack, '#e0b23c', 0.045, 0.22, 0.11, 0.25, 0, 0.045, 10).rotation.z = Math.PI / 2
    const poles = [hiker.armL, hiker.armR].map((a, i) => { const g = kit.live(a, (i ? 1 : -1) * 0.03, -0.15, 0.02); kit.rod(g, '#33394a', [0, 0.05, 0], [0, -0.24, 0.06], 0.008); return g })
    const camera = kit.live(spot, -0.22, y(-0.22, 0.75), 0.75); for (let i = 0; i < 3; i++) { const a = i * 2.1; kit.rod(camera, '#33394a', [0, 0.3, 0], [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], 0.01) } kit.box(camera, '#22242e', 0.12, 0.08, 0.07, 0, 0.29, 0); kit.disk(camera, '#6d86a8', 0.03, 0.05, 0, 0.33, -0.035, 0.03, 12).rotation.x = -Math.PI / 2; const flash = kit.live(camera, 0, 0.4, -0.06); kit.halo(flash, '#ffffff', 1.2, 0, 0, 0, { always: true, strength: 0.8 })
    nap('kinnarodden', [deer, deer.head])
    const deerY = deer.position.y
    act('kinnarodden', spot, {
      seconds: 11,
      cues: [...Array.from({ length: 10 }, (_, i): Cue => [0.4 + i * 0.28, () => sound.note(i % 2 ? 50 : 47, { voice: 'wood', vol: 0.1, dur: 0.1 })]), [3.5, () => sound.tune('67:.5 72:.5 76:1', { bpm: 190, voice: 'brass', vol: 0.08 })], ...[5, 5.4, 5.8].map((s): Cue => [s, () => sound.note(91, { voice: 'wood', vol: 0.1, dur: 0.08 })]), [6.2, () => { sound.hiss({ from: 6000, to: 3000, dur: 0.12, vol: 0.16 }); sound.note(96, { voice: 'glass', vol: 0.1 }) }], [7.4, () => sound.glide(260, 200, { dur: 0.35, vol: 0.13, type: 'sawtooth' })], [8.5, () => { sound.hiss({ from: 6000, to: 3000, dur: 0.12, vol: 0.16 }); sound.tune('76:.5 79:.5 84:1', { bpm: 260, voice: 'glass', vol: 0.09 }) }]],
      idle(t) { deer.head.rotation.z = 0.12 * Math.sin(t * 0.8); deer.head.rotation.y = 0.5 * Math.sin(t * 0.35) },
      play(t) {
        const go = part(t, 0.2, 3.2), out = 1 - ramp(t, 10, 10.6), px = lerp(-0.95, 0.12, go), pz = lerp(1.35, 0.24, go), joy = hold(t, 3.3, 3.6, 4.4, 4.7), pose = hold(t, 5.2, 5.5, 6.6, 7), same = hold(t, 7.8, 8.2, 9.4, 9.9), look = hold(t, 6.8, 7.1, 7.6, 7.9)
        hiker.g.visible = t > 0.05 && out > 0.02; hiker.g.position.set(px, y(px, pz) + (go < 1 ? 0.03 * Math.abs(Math.sin(t * 9)) : 0) + 0.12 * joy * Math.abs(Math.sin(t * 8)), pz); hiker.g.rotation.y = lerp(lerp(2.45, 0.1, ramp(t, 3.2, 3.7)), 1.9, look); hiker.g.scale.setScalar(0.92 * Math.max(0.01, Math.min(ramp(t, 0.05, 0.4), out))); hiker.walk(t * 9, go > 0 && go < 1 ? 0.6 : 0)
        if (t > 3.2) { hiker.armL.rotation.set(-0.2, 0, -2.6 * joy - 0.9 * pose - 2.5 * same); hiker.armR.rotation.set(-0.2 - 1.2 * hold(t, 4.8, 5, 5.2, 5.4), 0, 2.6 * joy + 2.4 * pose + 2.5 * same) } else { hiker.armL.rotation.z = hiker.armR.rotation.z = 0 } poles.forEach((p) => (p.visible = t < 3.4)); hiker.head.rotation.x = 0
        show(camera, hold(t, 4.5, 4.9, 9.8, 10.3)); flash.visible = (t > 6.2 && t < 6.38) || (t > 8.5 && t < 8.68)
        // It was here first, it has always been here, and it knows where the camera is.
        const lean = hold(t, 5.7, 6.05, 6.7, 7) + hold(t, 8, 8.3, 9.4, 9.9); deer.position.set(0.42 - 0.02 * lean, deerY + 0.02 * lean, -0.02 + 0.06 * lean); deer.rotation.y = -1.45 * lean - 0.15; deer.head.rotation.set(0, 0, 0.35 * lean - 0.5 * hold(t, 6.9, 7, 7.6, 7.8)); deer.head.rotation.y = 0
      },
      focus: 0.088, look: [0.1, 0.35, 0.2], photo: 6.3, walk: [[0, -14, 24, 1]],
    })
  }

  // ---------- the choir on the breakwater ----------
  {
    const [x, z] = spots.berlevag, spot = kit.live(root, x, 0, z), concrete = ['#b9b6ae', '#aaa79f', '#c4c1b8']
    /** Four legs, all the same: whichever way it falls, it stands. */
    const tetra = (u: number, v: number, w: number, s: number, i: number) => { const g = kit.group(spot, u, v, w); g.scale.setScalar(s); g.rotation.set(i * 1.3, i * 2.1, i * 0.7); for (const [a, b, c] of [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]) { const m = kit.disk(g, concrete[i % 3], 0.075, 0.2, 0, 0, 0, 0.052, 9); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(a, b, c).normalize()) } }
    for (let i = 0; i < 38; i++) { const k = (i % 19) / 18, row = i < 19 ? 0 : 1; tetra(-1.15 + k * 2.3, 0.05 + 0.1 * row + 0.04 * dice(i), -0.44 + 0.24 * row + 0.1 * dice(i, 2) + 0.3 * (k - 0.5) ** 2, 1.05, i) }
    kit.box(spot, '#c9c5ba', 2.35, 0.24, 0.44, 0, -0.1, 0.06); kit.box(spot, '#b3afa4', 2.35, 0.12, 0.36, 0, -0.1, 0.42); kit.disk(spot, '#c8372d', 0.075, 0.42, 1.05, 0.14, 0.05, 0.06, 12); kit.ball(spot, kit.glow('#ff9a6a', '#f4d8c4'), 0.06, 1.05, 0.6, 0.05)
    const men = Array.from({ length: 9 }, (_, i) => { const back = i > 4, u = back ? -0.6 + (i - 5) * 0.36 : -0.78 + i * 0.36, p = kit.person(spot, u, back ? 0.14 : 0.02, back ? 0 : 0.38, { coat: '#27304a', trousers: '#20242e', hair: ['#e6e2da', '#cfcac0', '#8a7a6a'][i % 3], size: 0.92 }); kit.ring(p.g, '#f4f1ea', 0.065, 0.02, 0, 0.335, 0).rotation.x = Math.PI / 2; kit.disk(p.head, '#1d2438', 0.1, 0.03, 0, 0.115, 0.01, 0.09); kit.ball(p.head, '#1d2438', 0.092, 0, 0.12, -0.01, 0.05); const mouth = kit.live(p.head, 0, 0.032, 0.076), snow = kit.live(p.g, 0, 0, 0); kit.ball(mouth, '#6b2430', 0.021, 0, 0, 0, 0.026, 0.014); kit.ball(snow, '#ffffff', 0.105, 0, 0.545, 0, 0.055, 0.1); for (const s of [-1, 1]) kit.ball(snow, '#ffffff', 0.05, s * 0.085, 0.36, 0, 0.026, 0.05); return { p, mouth, snow, u, y: p.g.position.y } })
    const boss = kit.person(spot, -0.08, 0.02, 0.98, { coat: '#27304a', trousers: '#20242e', hair: '#e6e2da', size: 0.92, turn: Math.PI }), wand = kit.live(boss.armR, 0.03, -0.15, 0), cod = kit.live(boss.armR, 0.03, -0.15, 0); kit.rod(wand, '#ffffff', [0, 0, 0], [0, -0.2, 0.02], 0.008); kit.ball(cod, '#8d9a6b', 0.055, 0, -0.17, 0, 0.17, 0.035); kit.ball(cod, '#f2ecd2', 0.04, 0, -0.16, 0.018, 0.14, 0.03); kit.cone(cod, '#7c8a5c', 0.07, 0.09, 0, -0.03, 0, 4)
    kit.box(spot, '#a8845d', 0.42, 0.06, 0.34, -0.08, -0.04, 0.98); for (const s of [-1, 1]) kit.rod(spot, '#5d4636', [-0.08 + s * 0.17, -0.3, 0.98], [-0.08 + s * 0.17, 0, 0.98], 0.022)
    const wave = kit.live(spot); for (const [u, r, h] of [[-0.95, 0.36, 0.45], [-0.45, 0.45, 0.72], [0.08, 0.5, 0.9], [0.6, 0.42, 0.7], [1, 0.34, 0.42]]) { kit.ball(wave, '#2f86ad', r, u, 0, 0, h, 0.36); kit.ball(wave, '#4fa5c4', r * 0.8, u, h * 0.16, 0.12, h * 0.85, 0.3) } for (let i = 0; i < 24; i++) { const u = lerp(-1.1, 1.15, i / 23), h = 0.88 * Math.cos((u - 0.05) * 1.15); kit.ball(wave, i % 3 ? '#ffffff' : '#dff1f6', 0.07 + 0.06 * dice(i, 3), u, h, 0.1 + 0.26 * dice(i, 2)) }
    const storm = Array.from({ length: 4 }, (_, j) => { const g = kit.live(spot); for (let i = 0; i < 34; i++) kit.ball(g, kit.lit('#ffffff'), 0.02, -1.6 + 3.2 * dice(i, j), 1.3 * dice(i, j + 4), -0.7 + 2 * dice(i, j + 8), 0.014, 0.014); return g })
    const B = 0.42, song = [57, 57, 60, 64, 62, 60, 62, 57, 65, 64, 62, 60, 59, 60, 57, 57] // our own small hymn for bad weather
    nap('berlevag', ...men.map((m): Rest => [m.p.g]), [boss.g])
    act('berlevag', spot, {
      seconds: 12,
      cues: [...song.map((n, i): Cue => [0.8 + i * B * 1.45, () => { for (const [d, v] of [[0, 0.075], [-12, 0.09], [i % 4 === 3 ? 7 : 3, 0.045]]) sound.note(n + d, { voice: 'organ', dur: 0.58, vol: v * (i > 7 ? 1.25 : 1) }) }]), [2, () => sound.hiss({ from: 400, to: 1300, dur: 5, vol: 0.12 })], [5.7, () => { sound.hiss({ from: 1500, to: 220, dur: 1.4, vol: 0.32 }); sparks.burst(spot.localToWorld(V(0, 0.8, -0.1)), { n: 90, colors: ['#ffffff', '#a9ddec', '#dff1f6'], up: 2.8, speed: 1.5, size: 0.055 }) }], [10.4, () => { for (const d of [45, 57, 60, 64, 69]) sound.note(d, { voice: 'organ', dur: 1.3, vol: 0.07 }) }]],
      play(t) {
        const on = t > 0.6 && t < 11.2, gust = hold(t, 1.8, 2.6, 8.4, 9.6), hit = part(t, 5.6, 6.2), white = ramp(t, 2.6, 5.4) * (1 - ramp(t, 10.8, 11.6))
        men.forEach(({ p, mouth, snow, u, y }, i) => { const beat = Math.sin(((t - 0.8) / (B * 1.45)) * Math.PI); mouth.scale.setScalar(on ? 0.35 + 0.9 * Math.abs(beat) : 0.3); p.g.position.set(u, y, p.g.position.z); p.g.rotation.set(-0.12 * gust + 0.25 * hop(t, 5.6, 6.3), 0, (on ? 0.07 * Math.sin(t * 2.17 + i * 0.1) : 0) + 0.1 * gust * Math.sin(t * 9 + i)); p.head.rotation.x = on ? -0.18 * Math.abs(beat) : 0; show(snow, Math.min(1.15, white)); p.armL.rotation.x = p.armR.rotation.x = -0.25 })
        boss.armR.rotation.x = on ? -1.9 + 0.7 * Math.cos(((t - 0.8) / (B * 1.45)) * TAU) : -0.2; boss.armL.rotation.x = on ? -1.9 + 0.7 * Math.cos(((t - 0.8) / (B * 1.45)) * TAU + 0.4) : -0.2; boss.g.rotation.x = 0.15 * gust
        // The sea takes the baton, and leaves something else to conduct with.
        wand.visible = t < 6 || t > 11.4; cod.visible = !wand.visible; cod.rotation.z = 0.4 * Math.sin(t * 19) * (1 - ramp(t, 8, 9.5))
        const swell = ramp(t, 4.4, 5.7) * (1 - ramp(t, 5.8, 6.7)); wave.visible = swell > 0.01; wave.position.set(0, -1 + 1.12 * swell, lerp(-1.35, -0.5, ramp(t, 4.4, 5.9))); wave.rotation.x = 0.35 * hit
        storm.forEach((g, i) => { show(g, gust > 0.02 ? 1 : 0); const k = (t * 1.1 + i / 4) % 1; g.position.set(lerp(-1.1, 1.1, k), 0.35 - 0.5 * k, 0) })
      },
      focus: 0.105, look: [0, 0.3, 0.3], photo: 7, walk: [[0, -6, 32, 1]],
    })
  }

  // ---------- the bridge at Tana ----------
  {
    const [x, z] = spots.tana, y0 = TANA.y, spot = kit.live(root, x, y0, z); spot.rotation.y = TANA.turn
    const ramps = kit.live(spot); for (const s of [-1, 1]) kit.cut(ramps, '#6b6970', [[s * 0.62, -0.14], [s * 1.1, -0.14], [s * 1.1, TANA.foot - 0.008], [s * 0.62, 0.174]], 0.25)
    const grand = kit.live(spot), wood = kit.live(spot), white = '#f2f3f0'; kit.box(grand, '#6b6970', 1.28, 0.045, 0.26, 0, 0.13, 0); kit.box(grand, white, 1.28, 0.02, 0.3, 0, 0.12, 0)
    const bulbs: T.MeshBasicMaterial[] = []; for (const s of [-1, 1]) { const px = s * 0.36; for (const w of [-1, 1]) { kit.rod(grand, white, [px, -0.1, w * 0.21], [px, 1.05, w * 0.03], 0.022); for (let i = 1; i < 5; i++) for (const e of [-1, 1]) { const u = px + e * i * 0.095; if (Math.abs(u) < 0.83) kit.rod(grand, white, [px, 1.02 - i * 0.05, w * 0.035], [u, 0.15, w * 0.147], 0.006) } } const m = new T.MeshBasicMaterial({ color: '#ffffff' }); bulbs.push(m); const l = kit.live(grand, px, 1.07, 0); kit.ball(l, m, 0.045); const row = kit.live(grand); for (let i = 0; i < 6; i++) for (const w of [-1, 1]) kit.ball(row, m, 0.018, s * (0.06 + i * 0.13), 0.15, w * 0.152) }
    const boards = Array.from({ length: 11 }, (_, i) => { const g = kit.live(wood, -0.7 + i * 0.14, 0.12, 0); kit.box(g, i % 2 ? '#a87d50' : '#9a7046', 0.13, 0.03, 0.26); return g }), legs = kit.live(wood); for (const u of [-0.45, 0, 0.45]) for (const w of [-1, 1]) kit.rod(legs, '#7a5a42', [u, -0.12, w * 0.1], [u, 0.12, w * 0.1], 0.024); for (const w of [-1, 1]) kit.rod(legs, '#8a6243', [-0.75, 0.1, w * 0.1], [0.75, 0.1, w * 0.1], 0.018)
    const ice = kit.live(spot, 0, 0.028, 0), floes = Array.from({ length: 9 }, (_, i) => { const g = kit.live(spot); kit.disk(g, '#e6f2f6', 0.17 + 0.07 * dice(i), 0.035, 0, 0, 0, 0.17, 6); return g }); kit.area(ice, '#dceaf0', [[-0.42, -0.72], [0.42, -0.72], [0.47, 0], [0.42, 0.72], [-0.42, 0.72], [-0.47, 0]], { h: 0.014 }); kit.box(ice, '#c3d6df', 0.92, 0.018, 0.2, 0, 0, 0)
    const car = smallCar(kit, spot, '#d8573c', 0.62), man = kit.person(spot, 0, 0, 0, { coat: '#5a6b4a', hat: '#c8372d', size: 0.8 }), pile = (i: number) => V(-1.02 + 0.03 * (i % 2), 0.0 + Math.floor(i / 2) * 0.032, 0.42 + 0.14 * (i % 2)), colors = ['#4fb0ff', '#b45ac0', '#53f0a0', '#ffc93c']
    const hue = new T.Color()
    nap('tana', [grand])
    act('tana', spot, {
      seconds: 13,
      cues: [[0.3, () => sound.glide(300, 120, { dur: 0.6, vol: 0.08 })], ...boards.map((_, i): Cue => [1.1 + i * 0.17, () => sound.note(76 - i, { voice: 'wood', vol: 0.15, dur: 0.1 })]), [3.3, () => sound.tune('91 88 86 93', { bpm: 330, voice: 'glass', vol: 0.06 })], [4.3, () => sound.glide(90, 170, { dur: 1.2, vol: 0.05, type: 'sawtooth' })], [5.9, () => { sound.note(35, { voice: 'wood', vol: 0.32 }); sound.hiss({ from: 900, to: 200, dur: 1.6, vol: 0.24 }); sparks.burst(spot.localToWorld(V(0, 0.1, 0)), { n: 36, colors: ['#ffffff', '#bfe0ea'], up: 1.6, speed: 1, size: 0.05 }) }], ...boards.map((_, i): Cue => [7.4 + i * 0.1, () => sound.note(66 + i, { voice: 'wood', vol: 0.13, dur: 0.08 })]), [9.3, () => sound.tune('55:.5 62:.5 67:.5 71:.5 74:3', { bpm: 230, voice: 'organ', vol: 0.09 })], ...[10.1, 10.6, 11.1, 11.6].map((s, i): Cue => [s, () => sound.note([79, 83, 86, 91][i], { voice: 'glass', vol: 0.1 })])],
      play(t) {
        const now = t === 0 ? 1 : Math.max(1 - ramp(t, 0.1, 0.8), pop(part(t, 9.2, 10)) * (t > 9.2 ? 1 : 0)), old = t > 0.4 && t < 9.3; grand.visible = now > 0.02; grand.scale.y = Math.max(0.01, now); grand.position.y = -0.1 * (1 - Math.min(1, now))
        wood.visible = old; boards.forEach((b, i) => { const off = ramp(t, 1.1 + i * 0.17, 1.6 + i * 0.17), on = ramp(t, 7.3 + i * 0.1, 7.7 + i * 0.1), k = off * (1 - on), q = pile(i); b.position.set(lerp(-0.7 + i * 0.14, q.x, k), lerp(0.12, q.y, k) + 0.5 * k * (1 - k) * 4 * 0.6, lerp(0, q.z, k)); b.rotation.y = 1.57 * k; b.scale.setScalar(Math.max(0.01, ramp(t, 0.4, 0.8) * (1 - ramp(t, 9, 9.3)))) }); show(legs, ramp(t, 0.4, 0.8) * (t < 5 ? 1 - ramp(t, 2.9, 3.3) : ramp(t, 7.1, 7.5) * (1 - ramp(t, 9, 9.3))))
        // Taken away in autumn, put back in spring. In between, the river is a road.
        show(man.g, 0.8 * hold(t, 0.6, 0.9, 8.8, 9.2)); const mx = t < 3.2 ? lerp(-0.75, 0.6, part(t, 1, 3)) : -0.85, busy = (t > 1 && t < 3) || (t > 7.2 && t < 8.6); man.g.position.set(t < 3.2 ? mx : lerp(0.6, -0.86, ramp(t, 3.3, 4.1)), t < 3.2 ? 0.15 : 0.03, t < 3.2 ? 0.02 : 0.42 - 0.1 * ramp(t, 3.3, 4)); man.g.rotation.y = t < 3.2 ? -1.5 : 1.2; man.walk(t * 10, busy ? 0.4 : 0); man.armL.rotation.x = man.armR.rotation.x = busy ? -1.3 - 0.6 * Math.abs(Math.sin(t * 9)) : -2.6 * hold(t, 4.6, 4.9, 5.4, 5.7)
        const frost = hold(t, 3.2, 4.1, 5.85, 5.95); show(ice, frost > 0.01 ? 1 : 0); ice.scale.set(Math.max(0.01, frost), 1, Math.max(0.01, frost))
        const drift = part(t, 5.85, 8); floes.forEach((f, i) => { f.visible = drift > 0 && drift < 1; f.position.set(-0.36 + 0.34 * (i % 3) + 0.05 * Math.sin(t * 2 + i), 0.02, 0.7 - 0.55 * Math.floor(i / 3) - 1.6 * drift * (0.6 + 0.5 * dice(i))); f.rotation.set(0.12 * Math.sin(t * 5 + i), t * (dice(i) - 0.5) * 2, 0.12 * Math.cos(t * 4 + i)); f.scale.setScalar(Math.max(0.01, 1 - ramp(-f.position.z, 0.75, 1.1))) })
        // On the ice first, and in the end over the new bridge. Every other day the ordinary traffic does that.
        const over = part(t, 4.2, 5.75), later = part(t, 10, 12.7), fresh = t > 9, cx = fresh ? lerp(-1.25, 1.45, later) : lerp(-1.1, 1.1, over), up = (q: number) => lerp(TANA.deck, TANA.foot, part(Math.abs(q), 0.62, 1.07)); car.visible = fresh ? later > 0 && later < 1 : t > 4.1 && t < 6.1
        car.position.set(cx, fresh ? up(cx) : lerp(0.05, TANA.foot, ramp(Math.abs(cx), 0.55, 0.95)), 0); car.rotation.set(0, 0, fresh ? Math.atan2(up(cx + 0.1) - up(cx - 0.1), 0.2) : 0); car.scale.setScalar(Math.max(0.01, fresh ? hold(later, 0, 0.08, 0.93, 1) : hold(t, 4.1, 4.3, 5.8, 6.1)))
        ramps.scale.y = Math.max(0.05, now, hold(t, 0.4, 0.8, 2.9, 3.3), hold(t, 7.1, 7.5, 9, 9.3))
        const glow = hold(t, 9.9, 10.2, 12.2, 12.9), c = Math.max(0, (t - 10.1) / 0.5); bulbs.forEach((m, i) => m.color.set('#f4f4f0').lerp(hue.set(colors[(Math.floor(c) + i) % 4]), glow))
      },
      focus: 0.1, look: [0, 0.35, 0], photo: 10.7, walk: [[0, -18, 28, 1]],
    })
  }

  // ---------- the plane that is a bus ----------
  {
    const [x, z] = spots.plane, spot = kit.live(root, x, height(x, z), z), L = 1.0; spot.rotation.y = 0.35
    kit.box(spot, '#5b5e66', L * 2.3, 0.02, 0.3, 0, 0, 0); for (let i = 0; i < 8; i++) kit.box(spot, '#ffffff', 0.13, 0.024, 0.025, -0.95 + i * 0.27, 0, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) kit.box(spot, '#ffffff', 0.09, 0.024, 0.022, s * (L + 0.02), 0, -0.1 + i * 0.066)
    kit.box(spot, '#f2efe6', 0.5, 0.2, 0.26, -0.5, 0, -0.64); kit.box(spot, kit.window, 0.4, 0.08, 0.27, -0.5, 0.07, -0.64); kit.box(spot, '#3f8a5a', 0.54, 0.04, 0.3, -0.5, 0.2, -0.64); kit.box(spot, '#f2efe6', 0.15, 0.42, 0.15, -0.13, 0, -0.64); kit.box(spot, kit.window, 0.19, 0.09, 0.19, -0.13, 0.42, -0.64); kit.box(spot, '#3f8a5a', 0.21, 0.03, 0.21, -0.13, 0.51, -0.64)
    kit.rod(spot, '#f2efe8', [0.42, 0, -0.64], [0.42, 0.4, -0.64], 0.012); const sock = kit.live(spot, 0.42, 0.38, -0.64); kit.cone(sock, '#ff8a3c', 0.05, 0.24, 0, 0, 0, 8).rotation.z = -Math.PI / 2
    const bird = kit.live(spot), body = kit.live(bird); kit.ball(body, '#f7f7f3', 0.42, 0, 0.14, 0, 0.085, 0.085); kit.box(body, '#3f8a5a', 0.6, 0.025, 0.172, 0, 0.125, 0); for (let i = 0; i < 5; i++) kit.box(body, '#33405a', 0.05, 0.035, 0.166, -0.18 + i * 0.09, 0.155, 0); kit.box(body, '#33405a', 0.07, 0.04, 0.11, 0.28, 0.16, 0); kit.box(body, '#f7f7f3', 0.17, 0.02, 1.02, 0.03, 0.215, 0); kit.box(body, '#3f8a5a', 0.13, 0.2, 0.025, -0.36, 0.15, 0); kit.box(body, '#3f8a5a', 0.1, 0.02, 0.36, -0.38, 0.33, 0)
    const props = [-1, 1].map((s) => { kit.ball(body, '#3f8a5a', 0.13, 0.08, 0.185, s * 0.24, 0.045, 0.045); const g = kit.live(body, 0.215, 0.185, s * 0.24); kit.box(g, '#22242e', 0.012, 0.22, 0.02, 0, -0.11, 0); kit.box(g, '#22242e', 0.012, 0.02, 0.22, 0, -0.01, 0); return g }); for (const [u, w] of [[0.24, 0], [-0.02, 0.1], [-0.02, -0.1]]) { kit.rod(body, '#6b7078', [u, 0.1, w], [u, 0.04, w], 0.01); kit.disk(body, '#22202b', 0.032, 0.025, u, 0.032, w - 0.012, 0.032, 10).rotation.x = Math.PI / 2 }
    const folk = [['#c8372d', '#ffd24a'], ['#2f6fa8', undefined], ['#8a5aa0', '#f4f1ea'], ['#e0b23c', '#2f5fa8']].map(([coat, hat], i) => { const p = kit.person(spot, 0, 0, 0, { coat: coat as string, hat, size: 0.62 }), bag = kit.live(p.armR, 0.03, -0.2, 0); if (i === 1) kit.ball(bag, '#ffffff', 0.05); else if (i === 2) { kit.disk(bag, '#f4e2c4', 0.075, 0.05); kit.disk(bag, '#e2583a', 0.05, 0.02, 0, 0.05, 0) } else kit.box(bag, i ? '#7a5236' : '#4f7a4a', 0.12, 0.09, 0.05, 0, -0.06, 0); return p })
    // Round the bay and back. It stops where the runway does.
    const STOP = -0.35, air = new T.CatmullRomCurve3([[STOP, 0.01, 0], [0.4, 0.02, 0], [0.95, 0.16, 0], [1.9, 0.68, -0.25], [2.4, 0.95, -1.1], [1.35, 1.15, -1.8], [-0.85, 1.1, -1.65], [-2.4, 0.9, -1.0], [-2.25, 0.62, -0.15], [-1.55, 0.3, 0], [-0.95, 0.01, 0], [-0.3, 0.01, 0], [0.4, 0.01, 0], [1.0, 0.01, 0]].map((p) => V(...(p as [number, number, number]))), false, 'centripetal')
    nap('plane', [spot, ...props])
    secret('plane', spot, {
      seconds: 12,
      cues: [[0.2, () => sound.tune('84:.5 79:.5', { bpm: 170, voice: 'bell', vol: 0.09 })], [2, () => sound.glide(90, 190, { dur: 1.8, vol: 0.07, type: 'sawtooth' })], [3.8, () => sound.glide(190, 150, { dur: 3.4, vol: 0.045, type: 'sawtooth' })], [7.6, () => { sound.glide(1800, 1300, { dur: 0.25, vol: 0.09 }); sound.hiss({ from: 1800, to: 400, dur: 1.1, vol: 0.14 }) }], [8.9, () => { sound.glide(220, 330, { dur: 0.3, vol: 0.1, type: 'triangle' }); sound.note(50, { voice: 'wood', vol: 0.2 }) }], [10, () => sound.tune('79:.5 84:1', { bpm: 190, voice: 'bell', vol: 0.1 })]],
      idle(t) { props.forEach((p) => (p.rotation.x = t * 9)); sock.rotation.y = 0.3 * Math.sin(t * 1.3); sock.scale.x = 1 },
      play(t) {
        const k = t < 2 ? 0 : t < 9 ? 0.5 * (part(t, 2, 9) + ramp(t, 2, 9)) : 1, p = air.getPointAt(Math.min(1, k)), d = air.getTangentAt(Math.min(0.999, Math.max(0.001, k))), taxi = ramp(t, 11, 11.9), fly = k > 0.02 && k < 0.98
        bird.position.copy(p); bird.rotation.set(fly ? -0.35 * hold(k, 0.18, 0.28, 0.66, 0.76) : 0, -Math.atan2(d.z, d.x), fly ? Math.asin(d.y) : 0, 'YXZ'); if (k >= 1) { bird.position.x = lerp(1, STOP, taxi); bird.rotation.y = 0 }
        body.rotation.z = -0.16 * boing(t, 8.9, 9, 1.6) - 0.05 * hold(t, 8.7, 8.9, 9.4, 9.8); props.forEach((q) => (q.rotation.x = t * (t > 1.4 && t < 9.6 ? 34 : 9))); sock.rotation.y = 0.5 * Math.sin(t * 3)
        folk.forEach((q, i) => {
          // Two get off and two get on, and then the other way round.
          const off = i < 2, door: [number, number] = [STOP - (off ? 0.24 : 0.14), -0.15], hall: [number, number] = [-0.72 + i * 0.13, -0.46], w = part(t, [0.1, 0.4, 0.8, 1.1][i], [0.85, 1.15, 1.55, 1.85][i]), a = off ? w : 1 - w, land = i === 2 || i === 3 ? part(t, 9.5 + (i - 2) * 0.3, 10.6 + (i - 2) * 0.2) : 0
          const px = land > 0 ? lerp(0.85, 0.46 - (i - 2) * 0.22, land) : lerp(door[0], hall[0], a), pz = land > 0 ? lerp(0.12, 0.42, land) : lerp(door[1], hall[1], a), seen = (w > 0.02 && w < 0.98) || (land > 0 && t < 11.7)
          q.g.visible = seen; q.g.position.set(px, 0.02, pz); q.g.rotation.y = land > 0 ? (land < 1 ? -0.8 : 0.2) : Math.atan2(hall[0] - door[0], hall[1] - door[1]) + (off ? 0 : Math.PI); q.walk(t * 12 + i, w < 1 || (land > 0 && land < 1) ? 0.6 : 0); q.armL.rotation.z = -2.5 * hold(t, 10.7, 10.9, 11.3, 11.6) * (land > 0 ? 1 : 0); q.g.scale.setScalar(0.62 * (land > 0 ? Math.max(0.01, 1 - ramp(t, 11.3, 11.7)) : 1))
        })
      },
      focus: 0.13, look: [0, 0.45, -0.4], photo: 5.5, walk: [[0, 4, 32, 1], [2.2, 4, 32, 1], [3.7, 4, 30, 1.35], [6.6, 4, 30, 1.35], [8.4, 4, 32, 1]],
    })
  }
}
