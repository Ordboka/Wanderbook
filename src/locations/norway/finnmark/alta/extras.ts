import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { reindeer } from '../../shared'
import { stiff } from '../nordkapp/rest'
import type { Stage } from './stage'

type Cue = [number, () => void]
const TINY = 0.001

/** The winter market, the slate quarry and the battleship. */
export function extras({ kit, root, sound, sparks, secret, act, sight, height, show, spots, past }: Stage) {
  // ---------- the market in Bossekop ----------
  {
    const [X, Z] = spots.market, y0 = height(X, Z), square = kit.live(root, X, y0, Z), y = (x: number, z: number) => Math.max(0, height(X + x, Z + z) - y0) + 0.035
    kit.disk(square, '#f1f5f8', 0.86, 0.035, 0, 0, 0, 0.8, 22)
    // Stalls with striped roofs, open towards the fjord.
    for (const [x, z, turn, c] of [[-0.55, -0.36, 0.5, '#c8372d'], [0, -0.55, 0, '#2f6fa8'], [0.55, -0.36, -0.5, '#e0a53a']] as [number, number, number, string][]) {
      const s = kit.group(square, x, y(x, z), z); s.rotation.y = turn; kit.box(s, '#a8764a', 0.42, 0.13, 0.13, 0, 0, 0.05)
      for (const u of [-0.2, 0.2]) kit.rod(s, '#7a5a42', [u, 0, -0.08], [u, 0.44, -0.08], 0.013)
      for (let i = 0; i < 5; i++) { const b = kit.box(s, i % 2 ? '#f6f1e4' : c, 0.094, 0.018, 0.34, -0.188 + i * 0.094, 0.42, 0.03); b.rotation.x = 0.35 }
      for (let i = 0; i < 4; i++) kit.ball(s, ['#d9b05a', '#8a5a3a', '#f0ede6', '#b5492f'][i], 0.035, -0.14 + i * 0.09, 0.155, 0.06)
    }
    const sleigh = kit.group(square, -0.6, y(-0.6, 0.41), 0.41), deer = stiff(reindeer(kit, square, -0.24, y(-0.24, 0.61), 0.61, { size: 0.62, coat: '#c9b49a' })); sleigh.rotation.y = -0.5; kit.area(sleigh, '#8a5a34', [[-0.22, -0.07], [0.18, -0.06], [0.26, 0], [0.18, 0.06], [-0.22, 0.07]], { h: 0.08 }); kit.box(sleigh, '#b9a184', 0.24, 0.06, 0.1, -0.06, 0.07, 0); deer.rotation.y = -0.5; for (const s of [-1, 1]) kit.rod(sleigh, '#5a3a28', [0.18, 0.07, s * 0.05], [0.5, 0.12, s * 0.045], 0.007)
    // A herder from the plateau, a Kven farmer, a merchant from the south, a fisherman from the coast.
    const who = [['#2f5f9a', '#c8372d', 0.1], ['#6b5a48', '#8a4a3a', 1], ['#2b2b33', '', 2], ['#e0a53a', '#4f7fa8', 3]] as const, ring = who.map((_, i) => { const a = i * TAU / 4 + 0.5; return new T.Vector3(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3 + 0.12) })
    const folk = who.map(([coat, hat], i) => { const p = kit.person(square, ring[i].x, y(ring[i].x, ring[i].z), ring[i].z, { coat, hat: hat || undefined, size: 0.66, turn: i * TAU / 4 + 0.5 + Math.PI }); if (i === 0) { kit.box(p.g, '#c8372d', 0.2, 0.022, 0.2, 0, 0.16, 0); kit.box(p.g, '#e8c34a', 0.19, 0.012, 0.19, 0, 0.19, 0) } if (!hat) { kit.disk(p.head, '#1f1f26', 0.11, 0.014, 0, 0.12, 0); kit.disk(p.head, '#1f1f26', 0.072, 0.12, 0, 0.12, 0) } return p })
    const goods = [0, 1, 2, 3].map((i) => { const g = kit.live(square); if (i === 0) { kit.ball(g, '#f4f2ec', 0.06, 0, 0, 0, 0.045, 0.045); kit.ball(g, '#f4f2ec', 0.025, 0.06, 0.03, 0); kit.ball(g, '#b5492f', 0.012, 0.065, 0.055, 0) } else if (i === 1) { kit.ball(g, '#f0e6cf', 0.062, 0, 0, 0, 0.075); kit.ring(g, '#8a5a3a', 0.03, 0.008, 0, 0.06, 0).rotation.x = Math.PI / 2 } else if (i === 2) { kit.disk(g, '#6b3f26', 0.05, 0.09, 0, -0.045, 0, 0.05, 12); kit.disk(g, '#e8c34a', 0.052, 0.02, 0, -0.01, 0, 0.052, 12) } else { kit.ball(g, '#9fb0bd', 0.1, 0, 0, 0, 0.034, 0.022); kit.cone(g, '#9fb0bd', 0.035, 0.06, -0.12, -0.03, 0, 4) } return g })
    const pot = kit.live(square, 0.02, 0.035, 0.12); kit.disk(pot, '#33313a', 0.06, 0.09, 0, 0.05, 0, 0.045, 12); kit.rod(pot, '#33313a', [0.05, 0.1, 0], [0.1, 0.14, 0], 0.01); kit.cone(pot, kit.lit('#ffb43a'), 0.05, 0.07, 0, 0, 0, 6)
    const cups = folk.map((p) => { const c = kit.live(p.armR, 0.03, -0.15, 0.03); kit.disk(c, '#c9925a', 0.03, 0.045); return c })
    // Every swap is one hop to the next person. The hops get faster, and in the end everybody has what somebody else had too much of.
    const HOPS = [1, 1.75, 2.45, 3.1, 3.65, 4.15, 4.6, 5], AIR = 0.42
    const held = (i: number, t: number, out: T.Vector3) => { let n = 0; while (n < HOPS.length && t > HOPS[n] + AIR) n++; const a = ring[(i + n) % 4], b = ring[(i + n + 1) % 4], k = n < HOPS.length ? part(t, HOPS[n], HOPS[n] + AIR) : 0; out.set(lerp(a.x, b.x, k) * 0.62, 0.3 + 0.32 * 4 * k * (1 - k), 0.12 + (lerp(a.z, b.z, k) - 0.12) * 0.62); return k }
    secret('market', square, {
      seconds: 9,
      cues: [[0.2, () => sound.hiss({ from: 700, to: 500, dur: 1.2, vol: 0.05 })], ...HOPS.map((s, i): Cue => [s, () => { sound.note([60, 64, 67, 69, 72, 74, 76, 79][i], { voice: 'wood', vol: 0.18, dur: 0.14 }); sound.note([48, 52][i % 2], { voice: 'wood', vol: 0.1, dur: 0.1 }) }]), [5.7, () => sound.hiss({ from: 2600, to: 900, dur: 0.8, vol: 0.08 })], [6.6, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 210, voice: 'bell', vol: 0.1 })]],
      idle(t) { deer.head.rotation.z = -0.5 * hold(Math.sin(t * 0.6), 0, 0.3, 2, 3); folk.forEach((p, i) => { p.head.rotation.y = 0.35 * Math.sin(t * 0.9 + i * 2); p.armL.rotation.x = -1; p.armR.rotation.x = -1 }) },
      play(t) {
        const up = hold(t, 6, 6.5, 7.8, 8.4)
        goods.forEach((g, i) => { const k = held(i, t, g.position); g.rotation.y = i * 1.4 + 5 * k; g.scale.setScalar(Math.max(TINY, 1.15 * (1 - ramp(t, 5.4, 5.8) + (t > 8.4 ? ramp(t, 8.4, 8.9) : 0)))) })
        show(pot, hold(t, 5.4, 5.8, 8.2, 8.7)); cups.forEach((c) => show(c, up))
        folk.forEach((p, i) => { const busy = HOPS.reduce((m, s) => Math.max(m, hop(t, s - 0.12, s + 0.35)), 0); p.g.position.y = y(ring[i].x, ring[i].z) + 0.05 * busy + 0.04 * up * Math.abs(Math.sin(t * 7 + i)); p.armL.rotation.x = -1 - 0.6 * busy; p.armR.rotation.x = -1 - 0.6 * busy - 1.1 * up; p.head.rotation.y = 0; p.head.rotation.x = 0.25 * (1 - up) * (t > 0 ? 1 : 0) })
      },
      focus: 0.075, look: [0, 0.3, 0.05], photo: 6.9,
    })
  }

  // ---------- slate ----------
  {
    const [X, Z] = spots.slate, y0 = height(X, Z), yard = kit.live(root, X, y0, Z), grey = ['#5f6a72', '#6d7a80', '#56646b', '#74817f']
    // The quarry steps up behind the hut, and the leftovers lie about.
    for (let i = 0; i < 5; i++) for (let j = 0; j < 7 - i; j++) kit.box(yard, grey[(i + j * 2) % 4], 0.3, 0.13, 0.32, -1 + (j + i * 0.5) * 0.31, i * 0.12 - 0.04, -0.72 - i * 0.2 + 0.05 * dice(i, j)).rotation.y = 0.2 * (dice(j, i) - 0.5)
    for (let i = 0; i < 26; i++) { const a = dice(i, 2) * TAU, r = 0.55 + 0.55 * dice(i, 4); if (Math.sin(a) > -0.5) kit.box(yard, grey[i % 4], 0.13, 0.02, 0.09, Math.cos(a) * r, height(X + Math.cos(a) * r, Z + Math.sin(a) * r) - y0, Math.sin(a) * r).rotation.y = i }
    for (let i = 0; i < 6; i++) kit.box(yard, grey[i % 4], 0.32, 0.028, 0.24, -0.9, i * 0.032, 0.25).rotation.y = 0.05 * (i % 3)
    const hut = kit.group(yard, 0.6, 0, -0.05), W = 0.72, tilt = 0.62, rows = 4, cols = 5; kit.box(hut, '#a8402f', W - 0.06, 0.3, 0.42); kit.box(hut, '#f4efe2', 0.13, 0.21, 0.02, -0.16, 0, 0.215); kit.box(hut, kit.window, 0.13, 0.11, 0.02, 0.13, 0.12, 0.215)
    kit.cut(hut, '#a8402f', [[-0.21, 0.3], [0.21, 0.3], [0, 0.45]], W - 0.06).rotation.y = Math.PI / 2
    for (const s of [-1, 1]) { const b = kit.box(hut, '#c9a06a', W, 0.02, 0.33, 0, 0.36, s * 0.135); b.rotation.x = s * tilt }
    const tiles = Array.from({ length: rows * cols }, (_, i) => { const r = Math.floor(i / cols), c = i % cols, g = kit.live(yard), d = 0.27 - r * 0.075; kit.box(g, grey[(i * 3 + r) % 4], W / cols + 0.015, 0.02, 0.105); return { g, home: new T.Vector3(0.6 - W / 2 + ((c + 0.5 * (r % 2 ? 0.7 : 1.3)) * W) / cols - 0.0, 0.3 + (0.29 - d) * Math.tan(tilt) * 0.86 + 0.035, -0.05 + d), at: 3.4 + i * 0.13 } })
    const block = kit.live(yard, -0.25, 0, 0.28), leaves = Array.from({ length: 7 }, (_, i) => { const l = kit.live(block, -0.15, 0.028 + i * 0.026, 0); kit.box(l, grey[i % 4], 0.3, 0.024, 0.22, 0.15, 0, 0); return l }); kit.box(block, '#7a5a42', 0.4, 0.03, 0.3, 0, -0.005, 0)
    const smith = kit.person(yard, -0.55, 0.01, 0.3, { coat: '#4f6f8a', trousers: '#4a4438', hat: '#e0a53a', size: 0.72, turn: Math.PI / 2 }), hammer = kit.live(smith.armR, 0.03, -0.15, 0); kit.box(hammer, '#7a5a42', 0.02, 0.02, 0.15, 0, 0, 0.03); kit.box(hammer, '#8f989f', 0.09, 0.05, 0.05, 0, -0.012, 0.1)
    const rain = Array.from({ length: 16 }, () => { const g = kit.live(yard); kit.box(g, kit.lit('#a9d8ea'), 0.01, 0.09, 0.01); return g }), cloud = kit.cloud(yard, 0.55, 1.35, 0, 0.42, '#8793a0'), child = kit.person(yard, 0.44, 0, 0.27, { coat: '#e9b23b', hat: '#c8372d', size: 0.45 })
    secret('slate', yard, {
      seconds: 10,
      cues: [...[0.6, 1.1, 1.6].map((s, i): Cue => [s, () => { sound.note(88 + i * 2, { voice: 'glass', vol: 0.13, dur: 0.12 }); sound.note(60, { voice: 'wood', vol: 0.14, dur: 0.08 }) }]), [2, () => sound.hiss({ from: 900, to: 2600, dur: 0.6, vol: 0.12 })], ...tiles.map(({ at }, i): Cue => [at + 0.35, () => sound.note(67 + [0, 2, 4, 7, 9][i % 5] + 12 * (Math.floor(i / 10) % 2), { voice: 'wood', vol: 0.1, dur: 0.09 })]), [6.6, () => sound.hiss({ from: 2400, to: 3000, dur: 2.2, vol: 0.09 })], [7.4, () => sound.tune('76:.5 79:.5 84:1.5', { bpm: 210, voice: 'glass', vol: 0.1 })]],
      play(t) {
        // One good knock in the right place, and the stone opens like a book.
        const knock = [0.6, 1.1, 1.6].reduce((m, s) => Math.max(m, hop(t, s - 0.3, s + 0.12)), 0), open = ramp(t, 1.75, 2.5) * (1 - ramp(t, 8.9, 9.6))
        smith.armR.rotation.x = -0.9 - 1.3 * knock; smith.armL.rotation.x = -0.8; smith.g.rotation.x = 0; smith.head.rotation.x = 0.35 * (1 - ramp(t, 3.4, 4)) + 0.05
        leaves.forEach((l, i) => { l.rotation.z = open * i * 0.24 + 0.02 * boing(t, 1.6, 30, 5) * i; l.visible = !(i > 0 && t > 3.4 + i * 0.35 && t < 9.2) })
        tiles.forEach(({ g, home, at }) => { const k = part(t, at, at + 0.38), off = t > 9.2 ? 1 - ramp(t, 9.2, 9.7) : 1; g.visible = k > 0 && off > 0.02; g.position.set(lerp(-0.2, home.x, k), lerp(0.2, home.y, k) + 0.75 * 4 * k * (1 - k), lerp(0.28, home.z, k)); g.rotation.set(tilt * ramp(k, 0.7, 1), 0, TAU * (1 - k)); g.scale.setScalar(Math.max(TINY, off)) })
        const wet = hold(t, 6.4, 6.9, 8.6, 9.2); show(cloud, 0.42 * wet); rain.forEach((d, i) => { const k = (t * 1.9 + dice(i, 1)) % 1, x = 0.22 + 0.76 * dice(i, 5), z = -0.3 + 0.62 * dice(i, 9), low = Math.abs(z + 0.05) < 0.3 && x < 1 ? 0.48 : 0.02; d.visible = wet > 0.6; d.position.set(x, lerp(1.25, low, k), z) })
        show(child.g, 0.45 * hold(t, 6.6, 7, 9, 9.5)); child.armR.rotation.z = 2.4 * hold(t, 7.3, 7.6, 8.6, 9); child.g.position.z = 0.27 + 0.03 * Math.sin(t * 6)
      },
      focus: 0.1, look: [0.15, 0.35, 0], photo: 7.6,
    })
  }

  // ---------- Tirpitz in Kåfjord ----------
  {
    const [X, Z] = spots.tirpitz, [mx, mz] = spots.warmuseum, BERTH = 0.15, fjord = kit.live(root, X, 0, Z), y = height(mx, mz) - 0.02
    // The museum: a timber house with an anchor in front.
    const house = kit.house(root, '#b8894f', mx, mz, { w: 0.42, d: 0.66, h: 0.32, y, roof: '#4c4f56', turn: 0.4 }); house.scale.setScalar(0.9); sight('tirpitz', house)
    { const a = kit.group(root, mx - 0.34, height(mx - 0.34, mz + 0.28), mz + 0.28); kit.rod(a, '#3b4149', [0, 0.03, 0], [0, 0.26, 0], 0.018); kit.rod(a, '#3b4149', [-0.09, 0.22, 0], [0.09, 0.22, 0], 0.014); const c = kit.mesh(a, new T.TorusGeometry(0.1, 0.02, 6, 14, Math.PI), '#3b4149', 0, 0.13, 0); c.rotation.z = Math.PI; kit.ring(a, '#3b4149', 0.03, 0.01, 0, 0.29, 0) }
    const ship = kit.live(fjord), hull = kit.live(ship), steel = '#7f8a94', dark = '#5b656f'; ship.rotation.y = BERTH
    const deckLine: [number, number][] = [[-0.72, -0.1], [-0.3, -0.14], [0.3, -0.13], [0.82, 0], [0.3, 0.13], [-0.3, 0.14], [-0.72, 0.1]]
    kit.area(hull, dark, deckLine, { h: 0.17, y: -0.05 }); kit.area(hull, '#a8977a', deckLine.map(([a, b]) => [a * 0.96, b * 0.86]), { h: 0.012, y: 0.12 })
    for (const [x, s] of [[0.46, 1], [0.27, 1], [-0.3, -1], [-0.49, -1]]) { const up = Math.abs(x) < 0.35 ? 0.05 : 0; kit.disk(hull, steel, 0.065, 0.06 + up, x, 0.13, 0, 0.055, 12); for (const q of [-0.02, 0.02]) kit.rod(hull, dark, [x + s * 0.04, 0.17 + up, q], [x + s * 0.2, 0.185 + up, q], 0.009) }
    kit.box(hull, steel, 0.34, 0.1, 0.17, -0.02, 0.13, 0); kit.box(hull, steel, 0.12, 0.26, 0.11, 0.1, 0.13, 0); kit.box(hull, steel, 0.2, 0.03, 0.05, 0.1, 0.36, 0); kit.disk(hull, dark, 0.055, 0.17, -0.06, 0.22, 0, 0.05, 12); kit.rod(hull, dark, [-0.14, 0.2, 0], [-0.14, 0.56, 0], 0.01); kit.rod(hull, dark, [0.1, 0.36, 0], [0.1, 0.56, 0], 0.012)
    // The net around it, held up by floats.
    const net = kit.live(fjord); for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, c = Math.cos(ship.rotation.y), s = Math.sin(ship.rotation.y), u = Math.cos(a) * 1.02, v = Math.sin(a) * 0.36; kit.ball(net, '#d8803a', 0.028, u * c + v * s, 0.02, -u * s + v * c) }
    const subs = [-1, 1].map((s) => { const g = kit.live(fjord); kit.ball(g, '#33413d', 0.15, 0, 0, 0, 0.045, 0.042); kit.box(g, '#33413d', 0.05, 0.05, 0.035, 0, 0.03, 0); kit.rod(g, '#c9d2d0', [0.02, 0.07, 0], [0.02, 0.17, 0], 0.006); return { g, s } })
    const pings = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ color: '#c9f0e6', transparent: true, opacity: 0, depthWrite: false }), g = kit.live(fjord, 0, 0.03, 0); kit.ring(g, m, 0.2, 0.008).rotation.x = Math.PI / 2; return { g, m } })
    const crew = [-1, 1].map((s) => { const p = kit.person(hull, -0.62, 0.13, s * 0.045, { coat: '#3b4a5c', trousers: '#2b3340', size: 0.3, turn: Math.PI / 2, hat: '#6b5a48' }); return p }), c = Math.cos(ship.rotation.y), s0 = Math.sin(ship.rotation.y)
    act('tirpitz', fjord, {
      seconds: 11, solo: true, // the war
      cues: [[0.3, () => sound.note(33, { voice: 'organ', dur: 3, vol: 0.14 })], ...[1.4, 2.6, 3.8].map((a): Cue => [a, () => { sound.note(86, { voice: 'glass', vol: 0.13, dur: 0.9 }); sound.note(86, { voice: 'glass', vol: 0.05, dur: 0.9, delay: 0.3 }) }]), [5, () => sound.tune('45:1 45:1 45:1 45:1', { bpm: 150, voice: 'wood', vol: 0.12 })], [6.7, () => { sound.note(28, { voice: 'wood', vol: 0.4, dur: 1.2 }); sound.hiss({ from: 260, to: 80, dur: 1.6, vol: 0.3 }); sparks.burst([X, 0.1, Z], { n: 60, colors: ['#ffffff', '#c9e2ea', '#8fb6c4'], up: 2.4, speed: 1.1, gravity: 5, size: 0.05, spread: 0.5 }) }], [8.4, () => sound.tune('57:1 60:1 64:2', { bpm: 110, voice: 'organ', vol: 0.08 })]],
      idle() { past.forEach((f) => f(false)) },
      play(t, dt) {
        if (dt) past.forEach((f) => f(t > 0 && t < 10.9))
        const here = hold(t, 0.1, 1.1, 10, 10.8), hit = Math.max(0, t - 6.7); ship.visible = net.visible = here > 0.01; ship.scale.setScalar(Math.max(TINY, here)); net.scale.setScalar(Math.max(TINY, here))
        hull.position.y = 0.012 * Math.sin(t * 1.6) + 0.17 * hop(t, 6.7, 7.4); hull.rotation.x = 0.16 * ramp(hit, 0.5, 1.4) + 0.05 * boing(t, 6.7, 14, 2); hull.rotation.z = 0.05 * boing(t, 6.7, 11, 2)
        // Two of the small boats get under the net. The four charges go off after the crews have been taken on board.
        subs.forEach(({ g, s }, i) => { const k = part(t, 0.6 + i * 0.5, 5.2 + i * 0.3), u = lerp(-1.75, -0.1 + i * 0.3, k), v = s * lerp(0.4, 0.1, ramp(k, 0.2, 0.9)), deep = -0.02 - 0.1 * ramp(k, 0.55, 0.75) + 0.02 * Math.sin(t * 3 + i); g.visible = t > 0.6 && t < 6; g.position.set(u * c + v * s0, deep, -u * s0 + v * c); g.rotation.y = ship.rotation.y; g.scale.setScalar(Math.max(TINY, hold(t, 0.6, 1, 5.5, 6))) })
        pings.forEach(({ g, m }, i) => { const k = part(t, 1.4 + i * 1.2, 2.9 + i * 1.2); g.visible = k > 0 && k < 1; g.scale.setScalar(1 + 5 * k); m.opacity = 0.7 * (1 - k) })
        crew.forEach((p, i) => { show(p.g, 0.3 * hold(t, 5.6 + i * 0.2, 5.9 + i * 0.2, 10, 10.6)); p.armL.rotation.z = -2.7; p.armR.rotation.z = 2.7 })
      },
      focus: 0.11, look: [0, 0.25, 0], photo: 4.4, walk: [[0, -20, 34, 1]],
    })
  }
}
