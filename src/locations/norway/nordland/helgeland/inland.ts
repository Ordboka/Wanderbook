import * as T from 'three'
import { TAU, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { P3 } from '@/engine/kit'
import { reindeer } from '../../shared'
import { AWAY, SPOT, at, height } from './land'
import { pierced } from './models'
import type { Tools } from './tools'

const bold = '800 84px system-ui, sans-serif'
const paint = ['#c8553d', '#f1ead8', '#d9a441', '#7d9b9a', '#e8e1cf', '#b8432f'], bare = ['#7f9c5b', '#828d74', '#858b94', '#8e949e']

/** The laboratory under the ice. */
export function svartisen({ kit, root, sound, sparks, act, over, seen }: Tools) {
  const [ix, iz] = SPOT.lab, ice = kit.live(root, ix, 0.11, iz); ice.scale.setScalar(1.15)
  pierced(kit, ice, { w: 1.15, h: 1.55, d: 0.5, hole: [0, 0.55, 0.56, 0.56], back: true, inside: ['#7cc3df', '#4f9fc4'], seed: 12, colors: ['#8fcfe8', '#a9dcef', '#c6e8f4', '#e6f5fa', '#ffffff'] })
  kit.box(ice, '#d3ebf4', 0.8, 0.09, 1.2, 0, 0, 0.05)
  const squeeze = kit.live(ice, 0, 0.55, -0.4); { const d = kit.disk(squeeze, '#a9dcef', 0.6, 1, 0, 0, 0, 0.6, 16); d.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) kit.ball(squeeze, i % 2 ? '#e6f5fa' : '#8fcfe8', 0.17, 0.33 * Math.cos(i * 1.26), 0.33 * Math.sin(i * 1.26), 0.98, 0.15, 0.07) }
  const melters = [0, 1].map((i) => { const p = kit.person(ice, 0, 0, 0, { coat: i ? '#ff8a2b' : '#e4573d', trousers: '#33405a', hat: '#f2c230', size: 1.35 }); kit.ball(p.head, kit.glow('#fff3c0', '#fff8e0'), 0.026, 0, 0.1, 0.085); return p })
  const nozzle = kit.live(melters[0].g, 0.04, 0.27, 0.14); kit.rod(nozzle, '#4a4f58', [0, 0, -0.06], [0, 0, 0.12], 0.026)
  const spout = kit.live(ice); kit.rod(spout, '#ffffff', [0, 0, 0], [0, 0, 1], 0.035)
  const probe = kit.live(melters[1].g, 0, 0.27, 0.17); kit.box(probe, '#f1ead8', 0.17, 0.13, 0.03); kit.box(probe, '#2f8fd0', 0.12, 0.03, 0.035, 0, 0.05, 0)
  const deep = kit.live(ice, 0, 2, 0.3); kit.sign(deep, '200 m OF ICE', 0.27, 0, 0, 0, { bg: '#1f5f86', ink: '#ffffff', font: bold })
  act('svartisen', ice, {
    seconds: 11,
    cues: [...[0.4, 0.7, 1].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2200, to: 1300, dur: 0.12, vol: 0.07 })]), [1.5, () => sound.hiss({ from: 900, to: 2600, dur: 2.4, vol: 0.16 })], ...[1.8, 2.4, 3, 3.6].map((s): [number, () => void] => [s, () => sparks.burst(over(ice, 0, 0.55, 0.5), { n: 14, colors: ['#ffffff', '#d3ebf4', '#a9dcef'], up: 1.2, speed: 0.7, gravity: 0.2, life: 1.1, size: 0.08, spread: 0.3 })]), [5.3, () => sound.tune('84 88', { bpm: 300, voice: 'glass', vol: 0.08 })], [6, () => sound.glide(120, 60, { dur: 1.6, type: 'sawtooth', vol: 0.07 })], [6.7, () => sound.tune('76 79', { bpm: 420, voice: 'wood', vol: 0.12 })], [8.35, () => { sound.note(33, { voice: 'wood', dur: 0.3, vol: 0.3 }); sparks.burst(over(ice, 0, 0.5, 0.75), { n: 22, colors: ['#ffffff', '#c6e8f4'], up: 1.4, speed: 0.9, size: 0.07 }) }], [8.9, () => sound.tune('60 64 67:2', { bpm: 260, voice: 'brass', vol: 0.07 })]],
    play(t) {
      const on = t > 0, melt = ramp(t, 1.6, 4), shut = ramp(t, 5.8, 8.4), full = on ? 1 - melt * (1 - shut) : 1
      // The ice fills the hole, melts back, and then grows out again faster than anybody likes.
      squeeze.scale.set(1, 1, lerp(0.12, 1.02, full)); squeeze.visible = true
      melters.forEach((p, i) => {
        const s = i ? 1 : -1, come = ramp(t, 0.2, 1.3), go = ramp(t, 4.2 + i * 0.2, 5 + i * 0.2), run = ramp(t, 6.8 + i * 0.25, 7.9 + i * 0.2), inn = go * (1 - run)
        seen(p.g, on ? hold(t, 0.1, 0.4, 10.2, 10.7) : 0, 1.35)
        p.g.position.set(lerp(lerp(s * 0.62, s * 0.34, come), s * 0.2, inn) + s * 0.12 * run, 0.05 + 0.03 * inn + 0.14 * Math.abs(Math.sin(t * 8 + i)) * hold(t, 8.8, 9, 9.9, 10.2), lerp(1.35, 0.32, inn) + 0.1 * run)
        p.g.rotation.y = lerp(lerp(-s * 1.4, Math.PI - s * -0.18, ramp(t, 1, 1.4)), i ? -0.7 : 0.5, ramp(t, 5, 5.4)) * (1 - ramp(t, 8, 8.4)); p.walk(t * (run > 0 ? 20 : 11), (come > 0 && come < 1) || (go > 0 && go < 1) || (run > 0 && run < 1) ? 0.8 : 0)
        p.head.rotation.x = -0.4 * hold(t, 5.9, 6.2, 6.7, 6.9); p.armR.rotation.z = 2.6 * hold(t, 8.7, 9, 9.9, 10.2) + 2.2 * hold(t, 6.7, 6.9, 7.8, 8.1); p.armL.rotation.z = -2.2 * hold(t, 6.7, 6.9, 7.8, 8.1)
      })
      const spray = hold(t, 1.5, 1.7, 3.8, 4.1); melters[0].armR.rotation.x = melters[0].armL.rotation.x = -1.35 * hold(t, 1.2, 1.4, 4, 4.3)
      nozzle.visible = t > 0.3 && t < 5; spout.visible = spray > 0.02; spout.position.set(-0.3, 0.42, 1.1); spout.rotation.set(0.12 * Math.sin(t * 9), Math.PI - 0.3 + 0.16 * Math.sin(t * 6), 0); spout.scale.set(Math.max(0.01, spray), Math.max(0.01, spray), Math.max(0.01, spray * lerp(0.7, 1.3, melt)))
      probe.visible = t > 5 && t < 6.9; melters[1].armL.rotation.x = melters[1].armR.rotation.x = -1.2 * hold(t, 4.9, 5.2, 6.5, 6.8)
      seen(deep, on ? pop(part(t, 5.1, 5.5)) * (1 - ramp(t, 7, 7.4)) : 0)
    },
    focus: 0.17, look: [0, 2.2, 0.3], photo: 5.7,
  })
}

/** Saltfjellet: a circle that will not stand still. */
export function circle({ kit, root, sound, act, seen }: Tools) {
  const [px, pz0] = SPOT.circle, G = height(px, pz0) + 0.03, NORTH = Math.atan2(-Math.sin((AWAY * Math.PI) / 180), -Math.cos((AWAY * Math.PI) / 180))
  const pass = kit.live(root, px, G, pz0); pass.rotation.y = NORTH // so +z is north
  /** Things that face the camera, whatever the mountain does. */
  const front = kit.live(pass); front.rotation.y = -NORTH
  kit.area(root, '#a9ad86', [[-2.3, 0.2], [-1.6, -1.5], [0.4, -2.1], [2.1, -1.3], [2.45, -0.2], [2, 0.42], [1.35, 1.05], [0.2, 1.45], [-1, 1.4], [-1.75, 0.95]].map(([x, z]): [number, number] => [px + x, pz0 + z]), { y: G - 0.17, h: 0.16 })
  for (const [x, z, a] of [[-1.9, 0.75, 0.13], [2.1, -1.2, 0.16], [1.4, -1.55, 0.1]]) kit.ball(root, '#a9aaa8', a, px + x, G + 0.01, pz0 + z, a * 0.7)
  { // the visitor centre: people say it looks like a flying saucer
    const g = kit.group(root, px + 1.75, G - 0.02, pz0 - 0.3); kit.disk(g, '#b9b2a4', 0.74, 0.18, 0, -0.15, 0); kit.disk(g, '#c9a878', 0.5, 0.14, 0, 0.02, 0, 0.5); kit.disk(g, kit.window, 0.49, 0.16, 0, 0.16, 0, 0.49); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; kit.box(g, '#c9a878', 0.03, 0.18, 0.03, Math.sin(a) * 0.49, 0.15, Math.cos(a) * 0.49) }
    kit.disk(g, '#7d8a86', 0.64, 0.05, 0, 0.31, 0, 0.66); kit.disk(g, '#93a09b', 0.66, 0.13, 0, 0.36, 0, 0.27); kit.disk(g, kit.window, 0.25, 0.1, 0, 0.48, 0, 0.25); kit.disk(g, '#7d8a86', 0.3, 0.09, 0, 0.57, 0, 0.06); kit.box(g, '#7a4a30', 0.16, 0.2, 0.05, -0.12, 0.03, 0.48)
  }
  const polar = kit.live(pass); for (let i = 1; i < 10; i++) kit.box(polar, i % 2 ? '#ffffff' : '#e0442f', 0.36, 0.05, 0.13, -2.4 + i * 0.38, 0.01, 0)
  const stone = kit.live(pass, 0.85, 0, 0); kit.cone(stone, '#c9c4b8', 0.36, 0.85, 0, 0, 0, 4).rotation.y = Math.PI / 4; kit.ring(stone, '#e2b04a', 0.14, 0.025, 0, 0.95, 0); kit.rod(stone, '#e2b04a', [0, 0.8, 0], [0, 0.84, 0], 0.03)
  const warden = kit.person(pass, 0, 0, 0, { coat: '#2f6b4a', trousers: '#4a4038', hat: '#c8372d', size: 1.45 })
  const herd = [0, 1].map((i) => reindeer(kit, pass, 0, 0, 0, { size: i ? 0.62 : 0.8 }))
  const midnight = kit.live(front); kit.ball(midnight, kit.lit('#ffb84a'), 0.42); kit.halo(midnight, '#ff9a3a', 3, 0, 0, 0, { strength: 0.7, always: true })
  const drift = kit.live(front, 0.1, 2.3, 0.3); kit.sign(drift, '14.5 m A YEAR', 0.36, 0, 0, 0, { font: bold })
  const jumps = [2.4, 4.4, 6.4], north0 = (t: number, late: number) => jumps.reduce((v, j) => v + 0.42 * ramp(t, j + late, j + late + (late ? 0.8 : 0.3)), 0)
  act('circle', pass, {
    seconds: 12,
    cues: [[0.2, () => sound.tune('79:2 76:2 72:3', { bpm: 170, voice: 'glass', vol: 0.06 })], ...jumps.flatMap((j, i): [number, () => void][] => [[j, () => sound.glide(300 + i * 60, 620 + i * 60, { dur: 0.25, type: 'triangle', vol: 0.09 })], [j + 0.55, () => sound.hiss({ from: 500, to: 260, dur: 0.6, vol: 0.13 })]]), [7.6, () => sound.tune('60 59 58 57:3', { bpm: 230, voice: 'brass', vol: 0.07 })], [9, () => sound.tune('72 76 79:3', { bpm: 230, voice: 'glass', vol: 0.07 })]],
    play(t) {
      const on = t > 0, gone = ramp(t, 10.4, 10.9), back = ramp(t, 11, 11.6), size = t > 0 ? 1 - gone + back : 1, home = t > 10.95
      // The line hops north. The pyramid has to be pushed after it.
      const z = home ? 0 : north0(t, 0), pz = home ? 0 : north0(t, 0.5), push = jumps.some((j) => t > j + 0.5 && t < j + 1.3)
      polar.position.set(0, 0.12 * jumps.reduce((v, j) => v + hop(t, j, j + 0.3), 0), z); polar.scale.set(Math.max(0.01, size), 1, 1)
      stone.position.z = pz; stone.scale.setScalar(Math.max(0.01, size)); stone.rotation.z = push ? 0.05 * Math.sin(t * 22) : 0
      const tired = hold(t, 7.7, 8, 10, 10.3); seen(warden.g, on ? hold(t, 0.4, 0.8, 10.3, 10.8) : 0, 1.45); warden.g.position.set(0.85 - 0.75 * tired, 0, pz - 0.42 + 0.82 * tired); warden.g.rotation.y = 0.6 * hold(t, 0.6, 0.9, 1.9, 2.3) - 0.1 * tired
      warden.walk(t * 12, push ? 0.7 : 0); warden.armL.rotation.x = warden.armR.rotation.x = -1.4 * hold(t, 2.5, 2.8, 7.4, 7.7); warden.g.rotation.x = push ? 0.22 : 0; warden.armR.rotation.z = 2.4 * tired * (0.85 + 0.15 * Math.sin(t * 9)); warden.head.rotation.z = 0.25 * Math.sin(t * 3) * tired
      herd.forEach((g, i) => { const w = ramp(t, 5.6 + i * 0.5, 9.6 + i * 0.4); seen(g, on ? hold(t, 5.4 + i * 0.5, 5.8 + i * 0.5, 9.5 + i * 0.4, 9.9 + i * 0.4) : 0, i ? 0.62 : 0.8); g.position.set(lerp(-2.2, -0.3, w), 0.04 * Math.abs(Math.sin(t * 7 + i)), -0.75 - i * 0.4) })
      // Midnight: the sun comes down, thinks better of it, and goes up again.
      const d = part(t, 0.2, 10.2); midnight.visible = on && d < 1; midnight.position.set(lerp(2.9, -2.9, d), 0.55 + 2.7 * (2 * d - 1) ** 2, -1.7); midnight.scale.setScalar(Math.max(0.01, hold(t, 0.2, 0.6, 9.8, 10.2)))
      seen(drift, on ? pop(part(t, 7.7, 8.1)) * (1 - ramp(t, 10, 10.3)) : 0)
    },
    focus: 0.18, look: [0, 1.5, 0.5], photo: 8.8,
  })
}

/** Mo i Rana: the mountain that remembers. */
export function vault({ kit, root, sound, secret, seen }: Tools) {
  const [mx, mz] = SPOT.mo, mo = kit.group(root, mx, height(mx, mz) - 0.01, mz); mo.scale.setScalar(1.1)
  const rise = (x: number, z: number) => Math.max(0, (height(mx + x * 1.1, mz + z * 1.1) - height(mx, mz)) / 1.1 - 0.05)
  for (const [i, [x, z, w, h]] of ([[1.8, 1.25, 0.6, 0.7], [-0.62, 3.12, 0.6, 0.6], [2.05, 0.5, 0.6, 0.6]] as const).entries()) kit.block(mo, ['#e9d9a8', '#a9c3c9', '#d98f6c'][i], w, h, 0.5, x, z, { roof: '#7b7f86', y: rise(x, z) })
  for (const [i, [x, z]] of [[-1.25, 3.5], [-1.4, 2.75], [0.04, 3.3]].entries()) kit.house(mo, paint[i + 1], x, z, { w: 0.46, d: 0.54, h: 0.4, y: rise(x, z), roof: '#565b63', turn: 0.2 - i * 0.2 })
  { // the steelworks
    const g = kit.group(mo, -2.4, 0, 0); g.rotation.y = 0.25; for (let i = 0; i < 3; i++) kit.cut(g, i % 2 ? '#7f8a92' : '#8d979e', [[-0.24, 0], [0.24, 0], [0.24, 0.42], [-0.24, 0.66]], 0.8, -0.48 + i * 0.48, 0, 0)
    for (const [x, h] of [[-0.35, 1.5], [0.1, 1.25]]) { kit.disk(g, '#b86b52', 0.09, h, x, 0, -0.55, 0.07, 12); kit.disk(g, '#f1ead8', 0.083, 0.12, x, h - 0.22, -0.55, 0.08, 12) }
    kit.box(g, kit.glow('#ff8a3c', '#5a4a44', 0.9), 0.3, 0.24, 0.02, 0, 0, 0.41)
  }
  // Havmannen, up to his knees in the fjord with his back to the town
  { const g = kit.group(root, ...((([x, z]) => [x, 0, z]) (at(66.265, 13.93)) as [number, number, number])), c = '#a7a5a0'; g.scale.setScalar(0.9); for (const s of [-1, 1]) { kit.box(g, c, 0.1, 0.36, 0.13, s * 0.075, 0, 0); kit.box(g, c, 0.07, 0.36, 0.1, s * 0.185, 0.36, 0) } kit.box(g, c, 0.29, 0.42, 0.17, 0, 0.34, 0); kit.ball(g, c, 0.095, 0, 0.86, 0, 0.11); kit.disk(g, '#8fdbe0', 0.24, 0.02, 0, 0, 0) }
  const vault = kit.live(mo)
  kit.hill(mo, -1.05, -0.75, 1.15, 1.7, { colors: bare, peak: 1.1, rough: 0.28, seed: 4 }); kit.hill(mo, 1.1, -0.8, 1.2, 1.35, { colors: bare, peak: 1.1, rough: 0.28, seed: 9 })
  pierced(kit, vault, { w: 1.7, h: 2.6, d: 0.6, hole: [0, 0.98, 1, 0.98], back: true, inside: ['#8d857c', '#6b645e'], seed: 21, colors: ['#87a55c', '#80857f', '#8c9095', '#9da1a5', '#aeb2b6'] })
  const cell = (c: number, l: number): P3 => [-0.62 + c * 0.31, 0.24 + l * 0.3, 0.32], tray = (p: T.Object3D, c: string) => { kit.box(p, c, 0.26, 0.19, 0.3); kit.box(p, '#ffffff', 0.1, 0.06, 0.01, 0, 0.07, 0.152); return p }
  const wanted: [number, number][] = [[4, 2], [1, 3], [3, 0], [0, 1]]
  for (let l = 0; l < 5; l++) kit.box(vault, '#ef9a3a', 1.62, 0.025, 0.3, 0, 0.21 + l * 0.3, 0.32)
  for (let c = 0; c < 6; c++) kit.box(vault, '#ef9a3a', 0.025, 1.25, 0.3, -0.775 + c * 0.31, 0.2, 0.32)
  const rest = Array.from({ length: 20 }, (_, i): [number, number] => [i % 5, Math.floor(i / 5)]).filter(([c, l]) => !wanted.some(([a, b]) => a === c && b === l)).map(([c, l]) => { const g = kit.live(vault, ...cell(c, l)); tray(g, ['#9fb0ba', '#b4c2ca', '#8b9ca8'][(c * 2 + l) % 3]); return { g, c, l } })
  const incoming = wanted.map((_, i) => tray(kit.live(vault), ['#4f9fc4', '#e4735a', '#6fae6a', '#c78bd0'][i]))
  kit.halo(vault, '#ffd79a', 1.8, 0, 0.9, 0.35, { strength: 0.35 })
  const mast = kit.live(vault, 0, 0, 0.62); kit.box(mast, '#f2c230', 0.05, 1.4, 0.05, 0, 0.12, 0); const fork = kit.live(mast); kit.box(fork, '#33394a', 0.3, 0.04, 0.3, 0, -0.03, 0.02); kit.ball(fork, kit.lit('#7dffb0'), 0.03, 0, -0.06, 0.18)
  const shutter = kit.live(vault, 0, 1.97, 0.97); { const d = kit.disk(shutter, '#6d757d', 1.03, 0.06, 0, -0.99, 0, 1.03, 28); d.rotation.x = Math.PI / 2; d.scale.z = 0.98; for (let i = 0; i < 7; i++) { const y = -0.24 - i * 0.25, w = 2 * Math.sqrt(Math.max(0, 1 - ((y + 0.99) / 1) ** 2)); kit.box(shutter, '#565d65', w, 0.03, 0.02, 0, y, 0.065) } }
  const archivist = kit.person(vault, 0, 0, 0, { coat: '#7a4a7d', trousers: '#33405a', hair: '#d9d2c4', size: 1.4 }); for (const s of [-1, 1]) kit.ring(archivist.head, '#22202b', 0.026, 0.006, s * 0.033, 0.07, 0.085)
  // Something to keep: a book, a newspaper, a radio and a record. The law does not care which.
  const finds = [0, 1, 2, 3].map(() => kit.live(vault))
  kit.box(finds[0], '#b5342a', 0.26, 0.34, 0.08); kit.box(finds[0], '#f7efdc', 0.24, 0.31, 0.085, 0.015, 0.015, 0)
  kit.box(finds[1], '#f4f1e8', 0.3, 0.36, 0.03); for (let i = 0; i < 4; i++) kit.box(finds[1], '#4a4f58', i ? 0.22 : 0.25, i ? 0.018 : 0.05, 0.035, 0, 0.27 - i * 0.07, 0)
  kit.box(finds[2], '#8a5a34', 0.36, 0.24, 0.14); kit.disk(finds[2], '#e8d5a8', 0.08, 0.02, -0.08, 0.12, 0.07, 0.08).rotation.x = Math.PI / 2; kit.ball(finds[2], '#f5cf5a', 0.03, 0.1, 0.12, 0.08); kit.rod(finds[2], '#b9bec4', [0.14, 0.24, 0], [0.24, 0.46, 0], 0.01)
  { const d = kit.disk(finds[3], '#22202b', 0.19, 0.03, 0, 0.19, 0, 0.19); d.rotation.x = Math.PI / 2; const e = kit.disk(finds[3], '#e4573d', 0.07, 0.036, 0, 0.19, 0, 0.07); e.rotation.x = Math.PI / 2 }
  const START = 1.3, EACH = 1.75
  secret('vault', vault, {
    seconds: 12.5,
    cues: [[0.2, () => sound.glide(90, 160, { dur: 0.9, type: 'sawtooth', vol: 0.05 })], ...wanted.flatMap((_, i): [number, () => void][] => [[START + i * EACH + 0.4, () => sound.note(60 + i * 4, { voice: 'wood', dur: 0.12, vol: 0.18 })], [START + i * EACH + 0.6, () => sound.glide(240, 520, { dur: 0.7, type: 'triangle', vol: 0.05 })], [START + i * EACH + 1.6, () => sound.note(48, { voice: 'wood', dur: 0.08, vol: 0.2 })]]), [8.6, () => sound.tune('72 67 74 69 76 71', { bpm: 420, voice: 'wood', vol: 0.11 })], [10, () => sound.tune('67 72 76:2', { bpm: 240, voice: 'glass', vol: 0.09 })], [11, () => sound.glide(160, 80, { dur: 0.9, type: 'sawtooth', vol: 0.05 })]],
    play(t) {
      const on = t > 0, open = on ? hold(t, 0.2, 1.1, 11, 12) : 0
      shutter.scale.set(lerp(1, 0.55, open), lerp(1, 0.04, open), 1); shutter.visible = open < 0.95
      const n = Math.min(3, Math.max(0, Math.floor((t - START) / EACH))), u = t - START - n * EACH, busy = t > START && t < START + 4 * EACH
      const door: P3 = [0, 0.24, 0.68]
      let fx = 0, fy = 0.24
      incoming.forEach((g, i) => {
        const v = t - START - i * EACH, [cx, cy, cz] = cell(...wanted[i]), go = ramp(v, 0.6, 1.35), slot = ramp(v, 1.35, 1.6)
        g.visible = v > 0 && open > 0.02; g.position.set(lerp(door[0], cx, go), lerp(door[1], cy, go), lerp(door[2], cz, slot))
        if (busy && i === n) { const away = ramp(v, 1.6, EACH); fx = lerp(lerp(0, cx, go), 0, away); fy = lerp(lerp(0.24, cy, go), 0.24, away) }
        // Whatever it is, into the box with it.
        const k = part(v, -0.25, 0.4), f = finds[i]; f.visible = on && k > 0 && k < 1; f.position.set(lerp(0.75, 0, k), lerp(0.35, 0.36, k) + 0.75 * hop(k, 0, 1), lerp(1.35, 0.72, k)); f.rotation.set(0, 0, -TAU * k); f.scale.setScalar(1.25 * (1 - 0.55 * ramp(k, 0.6, 1)))
      })
      // No box has a place of its own. Only the machine knows, and it is happy to show off.
      const mix = hold(t, 8.5, 9, 9.6, 10.1), turn = part(t, 8.5, 10.1)
      rest.forEach(({ g, c, l }, i) => { const [x, y, z] = cell(c, l), out = i % 3 === 0 ? mix : 0; g.position.set(x, y, z + 0.09 * out + (out ? 0.03 * Math.sin(turn * 30 + i) : 0)) })
      if (mix > 0) { fx = 0.6 * Math.sin(turn * 14) * mix; fy = lerp(0.24, 0.7 + 0.45 * Math.sin(turn * 21), mix) }
      mast.position.x = fx; fork.position.y = fy
      archivist.g.position.set(1, 0.02 + 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 10, 10.1, 10.8, 10.9), 1.3); archivist.g.rotation.y = -0.5 - 0.5 * hold(t, 1, 1.3, 8, 8.4) + 0.45 * hold(t, 9.8, 10.1, 11, 11.3)
      archivist.armR.rotation.x = busy ? -1.5 * hop(u, -0.1, 0.5) - (u > EACH - 0.3 ? 1.5 * hop(u - EACH, -0.35, 0.3) : 0) : 0; archivist.armR.rotation.z = 2.5 * hold(t, 9.9, 10.1, 10.8, 11.1); archivist.armL.rotation.z = -1.1 * hold(t, 8.6, 8.9, 9.6, 9.9); archivist.head.rotation.z = 0.25 * hold(t, 8.6, 8.9, 9.6, 9.9)
    },
    idle: (t) => { shutter.visible = true; archivist.head.rotation.y = 0.5 * Math.sin(t * 0.8); shutter.scale.y = 1 - 0.07 * Math.max(0, Math.sin(t * 0.7)) ** 6 },
    focus: 0.17, look: [0.1, 2.0, 0.4], photo: 7.6,
  })
}

/** Mosjøen: the street that was going to be a car park. */
export function mosjoen({ kit, root, sound, sparks, act, over, seen, mini }: Tools) {
  const [x0, z0] = SPOT.mosjoen, street = kit.live(root, x0, height(x0, z0), z0)
  kit.area(street, '#b9b2a4', [[-2.15, 0.18], [2.15, 0.18], [2.15, 0.98], [-2.15, 0.98]], { y: 0, h: 0.022, soft: false })
  // Boathouses with their feet in the river.
  for (const [i, x] of [-1.85, -1.27, 1.27, 1.85].entries()) { kit.box(street, '#6d563f', 0.36, 0.1, 0.5, x, 0, 1.3); for (const s of [-1, 1]) kit.box(street, '#5a4634', 0.05, 0.3, 0.05, x + s * 0.13, -0.28, 1.5); kit.house(street, ['#a8442f', '#8a5a40', '#b8553d'][i % 3], x, 1.26, { w: 0.38, d: 0.46, h: 0.26, y: 0.05, roof: '#5f6b58', chimney: false, door: false }) }
  { // Dolstad church, with eight walls
    const g = kit.group(street, 2.5, 0, -0.3); kit.disk(g, '#f4efe2', 0.42, 0.42, 0, 0, 0, 0.42, 8); kit.disk(g, '#565b63', 0.5, 0.34, 0, 0.42, 0, 0.12, 8); kit.disk(g, '#f4efe2', 0.12, 0.2, 0, 0.74, 0, 0.12, 8); kit.cone(g, '#565b63', 0.17, 0.4, 0, 0.94, 0, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; const w = kit.box(g, kit.window, 0.09, 0.2, 0.03, Math.sin(a) * 0.39, 0.12, Math.cos(a) * 0.39); w.rotation.y = a }
  }
  const FRESH = ['#d9a441', '#c8553d', '#f1ead8', '#7fa3b8', '#e3b9a0', '#8fae7a', '#c98a5a'], at0 = (i: number) => -1.74 + i * 0.58
  const row = (tired: boolean) => FRESH.map((c, i) => { const g = kit.live(street, at0(i), 0, -0.12); kit.house(g, tired ? ['#a39c8f', '#8f8a80', '#b0a99b'][i % 3] : c, 0, 0, { w: 0.42, d: 0.6, h: 0.46 + 0.12 * (i % 3 === 1 ? 1 : 0), floors: i % 3 === 1 ? 2 : 1, roof: tired ? '#6d6a66' : ['#5a4a44', '#565b63', '#8a4c3a'][i % 3], trim: tired ? '#8a857b' : '#fff8ec' }); return g })
  const painted = row(false), grey = row(true)
  const digger = kit.live(street); kit.box(digger, '#f2b01e', 0.42, 0.2, 0.3, 0, 0.12, 0); kit.box(digger, kit.window, 0.18, 0.2, 0.24, -0.06, 0.32, 0); kit.box(digger, '#f2b01e', 0.2, 0.03, 0.26, -0.06, 0.52, 0); for (const s of [-1, 1]) kit.box(digger, '#22202b', 0.46, 0.13, 0.08, 0, 0, s * 0.14); const blade = kit.live(digger, 0.3, 0.02, 0); kit.box(blade, '#8b93a0', 0.05, 0.26, 0.42)
  const plan = kit.live(street, -0.1, 1.5, 0.2); kit.sign(plan, 'CAR PARK', 0.34, 0, 0, 0, { bg: '#2f6fb0', ink: '#ffffff', font: bold })
  const people = Array.from({ length: 12 }, (_, i) => mini(street, ['#e4573d', '#2f8fd0', '#f2c230', '#7a4a7d', '#5b9a63', '#d98fb0'][i % 6], { hat: ['#6d4630', '#e2b45a', '#22202b', '#d9d2c4'][i % 4], size: 0.95 }))
  const cafe = kit.live(street, 0, 0, 0); for (const [i, x] of [-1.16, 0, 1.16].entries()) { kit.disk(cafe, '#ffffff', 0.09, 0.02, x, 0.16, 0.42); kit.rod(cafe, '#8b93a0', [x, 0, 0.42], [x, 0.16, 0.42], 0.012); kit.lathe(cafe, ['#e4573d', '#2f7a6a', '#f2c230'][i], [[0.2, 0.42], [0.1, 0.5], [0, 0.53]], x, 0, 0.42, 8); kit.rod(cafe, '#8b93a0', [x, 0.16, 0.42], [x, 0.5, 0.42], 0.01) }
  const BRUSH = (i: number) => 6 + i * 0.3
  act('mosjoen', street, {
    seconds: 12,
    cues: [[0.3, () => sound.glide(420, 300, { dur: 1, type: 'triangle', vol: 0.06 })], [1.2, () => sound.tune('60 60', { bpm: 260, voice: 'wood', vol: 0.15 })], [1.8, () => sound.glide(60, 110, { dur: 1.8, type: 'sawtooth', vol: 0.06 })], [3.4, () => sound.tune('55 60 64 67:2', { bpm: 260, voice: 'brass', vol: 0.09 })], [4.6, () => sound.tune('52 51 50:2', { bpm: 240, voice: 'brass', vol: 0.07 })], [4.9, () => sound.glide(110, 60, { dur: 1.2, type: 'sawtooth', vol: 0.05 })], ...FRESH.map((_, i): [number, () => void] => [BRUSH(i) + 0.15, () => { sound.note([60, 62, 64, 67, 69, 72, 76][i], { voice: 'glass', dur: 0.3, vol: 0.09 }); sparks.burst(over(street, at0(i), 0.6, 0.3), { n: 9, colors: [FRESH[i], '#ffffff'], up: 1, speed: 0.6, size: 0.06 }) }]), [8.6, () => sound.tune('67:.5 71:.5 74:.5 79:1 74:.5 79:2', { bpm: 230, voice: 'wood', vol: 0.12 })]],
    play(t) {
      const old = t > 0, fear = hold(t, 1.9, 2.3, 3.6, 4)
      painted.forEach((g, i) => { const k = part(t, BRUSH(i), BRUSH(i) + 0.4); g.visible = !old || k > 0; g.scale.set(1, old && k > 0 ? pop(k) : 1, 1) })
      grey.forEach((g, i) => { g.visible = old && t < BRUSH(i); const near = fear * Math.max(0, 1 - i / 5); g.scale.y = 1 - 0.28 * near - 0.06 * ramp(t, 0, 0.4) * (i % 2); g.rotation.z = (-0.1 * near + 0.03 * Math.sin(t * 34 + i) * near) - 0.04 * (i % 2 ? 1 : -1) })
      seen(plan, old ? pop(part(t, 1.1, 1.5)) * (1 - ramp(t, 4.6, 4.9)) : 0); plan.rotation.z = 0.5 * ramp(t, 4.5, 4.9)
      // It comes up the street. A hundred people are standing in it.
      const come = ramp(t, 1.7, 3.5), go = ramp(t, 4.7, 6.1); digger.visible = old && t > 1.5 && go < 1; digger.position.set(lerp(-2.35, -1.45, come) - 1.1 * go, 0.02, 0.56); digger.scale.setScalar(Math.max(0.01, hold(t, 1.5, 1.8, 5.8, 6.1))); digger.rotation.z = 0.02 * Math.sin(t * 40); blade.position.y = 0.02 + 0.18 * hold(t, 3.4, 3.8, 6, 6.2)
      people.forEach((g, i) => { const k = ramp(t, 2.6 + i * 0.08, 3.4 + i * 0.08), glad = hold(t, 8.6, 8.9, 10.6, 11); seen(g, old ? hold(t, 2.5 + i * 0.08, 2.8 + i * 0.08, 10.9, 11.4) : 0, 0.95); g.position.set(lerp(lerp(2, -0.86 + 0.25 * Math.floor(i / 3), k), -1.76 + i * 0.32, ramp(t, 5.6, 6.6)), 0.02 + 0.05 * Math.abs(Math.sin(t * 12 + i)) * (k < 1 ? 1 : 0) + 0.12 * Math.abs(Math.sin(t * 8 + i)) * glad, lerp(0.36 + 0.2 * (i % 3), 0.74 + 0.14 * (i % 2), ramp(t, 5.6, 6.6))); g.rotation.y = lerp(-Math.PI / 2, 0, ramp(t, 5.8, 6.6)) })
      const open = old ? ramp(t, 8.3, 8.8) * (1 - ramp(t, 11, 11.5)) + ramp(t, 11.5, 11.9) : 1; seen(cafe, open)
    },
    focus: 0.13, look: [0, 1.2, 0.3], photo: 9.4, walk: [[0, 0, 44]],
  })
}
