import * as T from 'three'
import { defineScene } from '@/core/types'
import { readBorder } from '@/engine/border'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import * as vehicles from '@/locations/norway/vehicles'
import { doll, face, limb, rowboat, show } from '../more-romsdal/parts'
import border from './border.json'
import { AWAY, HOUSE, LEAN, R, SITES, SQUEEZE, TREK, flows, free, homes, land, own, river, surface, take } from './ground'
import place from './location'
import { canyon, church, crowd, griffin, hourglass, lavvu, longboat, plane, rapids, schooner } from './models'
import { beast, birch, peak, salmon } from './parts'

type Cue = [number, () => void]
/** From the quay at Lyngseidet to the one at Olderdalen: x, z, x, z. */
const FERRY = [-11.56, 3.62, -12.2, 4.06] as const

// September: snow on the tops, the birches are gold. Seen from the open sea in the north-west, islands first, then fjords, then the Alps.
export default defineScene(place, {
  view: { yaw: 0, pitch: 43, distance: 55, target: [0, 0, 0.5], portrait: { yaw: 0, pitch: 56, distance: 72, target: [0, 0, 0] } },
  north: 360 - AWAY,
  sky: { day: ['#6aa3d8', '#f5e4cc'] },
  air: ['wind', 'waves', 'gulls'],
  nearby: { airbase: 'jet', salmon: 'waterfall', mollis: 'waterfall', horse: 'horses', goats: 'goats', schooner: 'snekke', trondenes: 'organ' },
  build({ kit, root, sound, sparks, secret, act, every, locate, beyond }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
    kit.island(root, { r: R, squeeze: SQUEEZE, turn: LEAN, top: kit.water('#1f6290', '#7fc3d8'), soil: '#25607f', rock: '#686c78' })
    const { draw } = readBorder(border, land), { height, at } = land, sites = Object.entries(SITES).filter(([id]) => id !== 'cairn').map(([, [a, b, r]]): [number, number, number] => [...at(a, b), r + 0.2])
    /** How many of eight spots around this one are a neighbour's dry land. */
    const strange = (x: number, z: number, r: number) => { let n = 0; for (let i = 0; i < 8; i++) { const u = x + r * Math.cos(i * 0.785), v = z + r * Math.sin(i * 0.785); if (height(u, v) > 0.02 && !own(u, v)) n++ } return n }
    const skin = surface(land.build(kit, root, (m, steep, wobble, x, z) => {
      const mine = own(x, z)
      if (m > 1000 + wobble * 200) return mine ? '#f7fafc' : '#dcdcd4'
      if (steep > 1.7 && m > 60) return mine ? (wobble > 0.5 ? '#6f7480' : '#80858f') : '#aeb0a8'
      if (m > 760 + wobble * 120) return mine ? (wobble > 0.5 ? '#8a7f78' : '#9a9088') : '#b5b4a8'
      if (m > 470 + wobble * 90) return mine ? (wobble > 0.5 ? '#9c5f40' : '#8b6b48') : '#b9b5a2'
      // Birch woods turn in patches, not leaf by leaf.
      if (m > 45) return mine ? ['#b58a3c', '#cb9a40', '#c2a24a', '#a59e4c', '#8f984c'][Math.max(0, Math.min(4, Math.floor(2.4 + 1.5 * Math.sin(x * 1.1 + 1.7 * Math.sin(z * 0.7)) + 0.9 * Math.sin(z * 1.3 - x * 0.5) + wobble * 0.9 - 0.4)))] : wobble > 0.5 ? '#bdb89c' : '#b6b294'
      return mine ? (wobble > 0.5 ? '#a3b466' : '#96a95c') : '#b8bb9e'
    }, 0.2))
    // Only where there is a neighbour on the other side: this coast has more shore than the map has room for.
    draw(kit, root, { inside: (x, z) => land.out(x, z) < R - 0.2 && height(x, z) > 0.02 && strange(x, z, 0.6) > 2 && strange(x, z, 1.4) > 2 && !sites.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.3) && homes.every((h) => Math.hypot(x - h.x, z - h.z) > 0.45) })
    locate(land.locate); beyond({ own, height })
    const splash = (v: T.Vector3, n = 22) => { sound.hiss({ from: 1700, to: 350, dur: 0.45, vol: 0.14 }); sparks.burst(v, { n, colors: ['#ffffff', '#a9ddec'], up: 1.7, speed: 0.8 }) }
    /** A place to build on, at one of the sites. */
    const site = (id: keyof typeof SITES, scale = 1, dx = 0, dz = 0) => { const [a, b, , y] = SITES[id], [x, z] = at(a, b), g = kit.live(root, x + dx, y, z + dz); g.scale.setScalar(scale); return g }

    // ---------- rivers, towns, farms and birches ----------
    for (const f of flows) river(kit, root, f, kit.water('#1f6290', '#7fc3d8')) // the colour of the sea, so that no line shows where they meet
    const paint = ['#f4efe2', '#b8432f', '#e3bd62', '#f4efe2', '#7fa3b8', '#c98a4a', '#dfe3dc'], roofs = ['#5a4a4a', '#6a5550', '#8a4c3a', '#4f5966']
    homes.forEach(({ x, z, turn, i, lon }, k) => {
      // On the highest spot under it, with a foundation down to the lowest.
      const { w, d } = HOUSE, hs = [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, -0.5, 0, 0.5, 1].map((b) => { const u = (a * w) / 2, v = (b * d) / 2; return skin(x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)) })), y = Math.max(...hs), low = Math.min(...hs)
      const g = kit.house(root, paint[(i + k) % 7], x, z, { ...HOUSE, y, turn, chimney: false, roof: roofs[Math.floor(dice(i, lon) * 4)] }); kit.box(g, '#8f8a83', w + 0.015, y - low + 0.04, d + 0.015, 0, low - y - 0.03, 0)
    })
    const wood = (x: number, z: number, r: number, n: number, seed: number) => { for (let i = 0; i < n; i++) { const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 7)) * r, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d, h = skin(u, v); if (h > 0.13 && h < 0.72 && own(u, v) && land.level(u, v, 0.1, 0.24) && free(u, v, 0.1)) { take(u, v, 0.1); dice(i, seed + 1) > 0.86 ? kit.spruce(root, u, v, 0.34, h - 0.03, { color: '#4a7448' }) : birch(kit, root, u, v, 0.3 + 0.16 * dice(i, seed + 3), h - 0.03) } } }
    for (const [i, [a, b, r, n]] of [[69.08, 18.7, 3, 130], [69.3, 18.9, 2.6, 90], [68.85, 17.9, 2.6, 80], [69.3, 17.6, 1.8, 50], [69.45, 19.2, 2.4, 70], [69.6, 21.2, 2.4, 90], [69.3, 20, 2, 60], [68.75, 16.4, 2, 60], [69.75, 19.3, 2.2, 60], [69.95, 21.8, 2.2, 60], [68.75, 18.6, 1.8, 40], [69.55, 20.6, 1.8, 40], [69.62, 18.6, 1.8, 40], [70.1, 20.2, 2, 36]].entries()) { const [x, z] = at(a, b); wood(x, z, r, n, i + 1) }

    // ---------- the Lyngen Alps ----------
    // The climb goes up the real mountain, from the side we can see.
    const [jx, jz] = at(69.47, 19.86), summit = V(jx, 0, jz)
    for (let u = -1.4; u <= 1.4; u += 0.1) for (let v = -1; v <= 1.4; v += 0.1) { const y = skin(jx + u, jz + v); if (y > summit.y) summit.set(jx + u, y, jz + v) }
    const LONG = 1.4, slope = (a: number) => { let up = 0; for (let k = 0; k <= 1.25; k += 0.05) { const y = skin(summit.x + Math.sin(a) * LONG * k, summit.z + Math.cos(a) * LONG * k); up += y < 0.07 ? 3 : y } return up } /* never from the water */, ways = Array.from({ length: 13 }, (_, i) => -0.9 + i * 0.15), way = ways.reduce((a, b) => (slope(b) < slope(a) ? b : a))
    const alps = kit.live(root, summit.x, summit.y, summit.z), climb = kit.live(alps)
    kit.disk(alps, '#8d9198', 0.07, 0.1, 0.02, -0.02, -0.02, 0.04, 6)
    const ladies = ['#8a3b46', '#5d6650', '#4a5566'].map((c, i) => { const d = doll(kit, climb, c, { hat: i ? '#6b5a42' : '#c9b48a', trousers: '#5a5348', hair: i ? '#6d4630' : '#7a4a2a' }), stick = limb(kit, d, c, 1); kit.rod(stick, '#8a6a4c', [0.02, 0.12, 0.06], [0.02, -0.34, 0.06], 0.012); return { d, stick } })
    const skirt = kit.live(climb), rope = [0, 1].map(() => kit.live(climb)), stone = kit.live(climb), pennant = kit.live(climb, 0.02, 0.05, -0.02), eye = kit.live(alps)
    kit.lathe(skirt, '#8a3b46', [[0, 0], [0.17, 0], [0.12, 0.12], [0.07, 0.2]], 0, 0, 0, 12); kit.ball(stone, '#6d727c', 0.15, 0, 0.05, 0, 0.13, 0.12); rope.forEach((r) => kit.rod(r, '#e9dcc0', [0, 0, 0], [0, 0, 1], 0.012))
    kit.rod(pennant, '#8a6a4c', [0, 0, 0], [0, 0.42, 0], 0.012); kit.cut(pennant, '#c8372d', [[0, 0.25], [0.26, 0.33], [0, 0.41]], 0.012)
    const foot = (k: number, side = 0) => { const d = LONG * (1 - k), a = way + 0.1 * Math.sin(k * 17) * (1 - k), x = Math.sin(a) * d + side, z = Math.cos(a) * d; return V(x, skin(summit.x + x, summit.z + z) - summit.y + 0.01, z) }
    act('lyngen', alps, {
      seconds: 11,
      cues: [[0.3, () => sound.tune('55:.5 60:.5 64:.5 67:.5', { bpm: 170, voice: 'wood', vol: 0.12 })], [1.9, () => sound.glide(300, 900, { dur: 0.25, vol: 0.08 })], [2.3, () => sound.tune('72:.3 76:.3', { bpm: 200, voice: 'glass' })], ...[3.2, 4, 4.8, 5.6, 6.4].map((s, i): Cue => [s, () => sound.note(57 + i * 3, { voice: 'wood', vol: 0.13, dur: 0.2 })]), [7.6, () => { sound.tune('72:.5 76:.5 79:.5 84:2', { bpm: 190, voice: 'brass', vol: 0.09 }); sparks.burst(alps.localToWorld(V(0, 0.5, 0)), { n: 30, colors: ['#ffffff', '#e8f4fb'], up: 1.2 }) }]],
      play(t) {
        // Skirt on, round the rock, skirt off, and up. The camera climbs with them.
        eye.position.copy(foot(0.05)).lerp(V(0, 0, 0), ramp(t, 2.9, 7.4) * (1 - ramp(t, 10.6, 10.99))); eye.position.y += 0.6
        const out = 1 - ramp(t, 10.2, 10.8), size = 0.62 * hold(t, 0.05, 0.4, 10.2, 10.8); climb.visible = t > 0
        const go = 0.16 * ramp(t, 0.3, 1.6) + 0.84 * ramp(t, 2.9, 7.6)
        ladies.forEach(({ d, stick }, i) => { const k = go * 1.02 - i * 0.12, p = foot(Math.min(1, k)), q = foot(Math.min(1, k + 0.05)); d.position.copy(p); if (k > 0.98) d.position.add(V(-0.12, 0, 0.1)); d.position.y += 0.03 * Math.abs(Math.sin(t * 7 + i)) * (t > 2.9 && t < 7.6 ? 1 : 0); show(d, size); if (t < 7.6) face(d, q.x - p.x, q.z - p.z); else d.rotation.y = 0.2; stick.rotation.x = -0.9 + 0.5 * Math.sin(t * 7 + i) * (t < 7.6 ? 1 : 0) - (i ? 0 : 1.6 * ramp(t, 7.6, 8)) })
        const rock = foot(0.17, 0.25), off = part(t, 1.9, 2.4), her = ladies[0].d.position; stone.position.copy(rock); show(stone, size / 0.62)
        skirt.position.copy(her).lerp(rock.clone().add(V(0, 0.16, 0)), off); skirt.position.y += 0.35 * 4 * off * (1 - off); skirt.rotation.set(0, off * 6, 0.25 * off); show(skirt, size); skirt.scale.y *= 1 - 0.35 * off
        rope.forEach((r, i) => { const a = ladies[i].d.position.clone().add(V(0, 0.16, 0)), b = ladies[i + 1].d.position.clone().add(V(0, 0.16, 0)), d = b.clone().sub(a), l = Math.max(0.01, d.length()); r.visible = t > 2.6 && out > 0.05; r.position.copy(a); r.scale.set(1, 1, l); r.quaternion.setFromUnitVectors(V(0, 0, 1), d.divideScalar(l)) })
        show(pennant, hold(t, 7.5, 7.9, 10.2, 10.8)); pennant.rotation.y = 0.3 * Math.sin(t * 6)
      },
      focus: 0.05, look: eye, photo: 8.6,
    })

    // ---------- Trondenes ----------
    const trond = site('church', 0.92), nave = kit.live(trond); nave.rotation.y = at.turn([68.8222, 16.5647], [68.79, 16.75]) // the choir looks east
    const lid = church(kit, nave), inside = kit.live(nave), pews = crowd(kit, inside, [[-0.18, 0.02, -0.55], [0.02, 0.02, -0.55], [0.2, 0.02, -0.53], [-0.2, 0.02, -0.25], [0, 0.02, -0.25], [0.2, 0.02, -0.25], [-0.17, 0.02, 0.02], [0.16, 0.02, 0.02]], 0.4)
    const priest = doll(kit, inside, '#22242e', { skirt: '#22242e', hair: '#d9d5cc' }), hands = [-1, 1].map((s) => limb(kit, priest, '#22242e', s)); priest.position.set(0, 0.12, 0.42); priest.rotation.y = Math.PI; kit.box(inside, '#8a5a34', 0.24, 0.16, 0.16, 0, 0, 0.4)
    const glass = hourglass(kit, trond), zees = Array.from({ length: 5 }, () => { const z = kit.live(trond), c = '#fff6df'; kit.box(z, c, 0.12, 0.025, 0.02, 0, 0.1, 0); kit.box(z, c, 0.12, 0.025, 0.02, 0, 0, 0); kit.rod(z, c, [-0.045, 0.01, 0], [0.045, 0.11, 0], 0.013); return z })
    act('trondenes', trond, {
      seconds: 10.5,
      cues: [[0.2, () => sound.glide(140, 320, { dur: 0.7, type: 'triangle', vol: 0.09 })], [0.9, () => sound.tune('55:2 57:1 55:3', { bpm: 130, voice: 'organ', vol: 0.05 })], ...[3.9, 6.3].map((s): Cue => [s, () => { sound.glide(500, 250, { dur: 0.5, vol: 0.08 }); sound.tune('55:2 53:1 55:3', { bpm: 130, voice: 'organ', vol: 0.05, delay: 0.5 }) }]), ...[2.6, 5.4, 7.4].map((s): Cue => [s, () => sound.hiss({ from: 180, to: 420, dur: 0.9, vol: 0.1 })]), [8.6, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 240, voice: 'bell', vol: 0.12 })], [9.7, () => sound.note(40, { voice: 'wood', vol: 0.2 })]],
      play(t) {
        // The sand runs out. The minister turns the glass over and goes on. And again.
        const open = hold(t, 0.1, 0.9, 9.2, 9.8); lid.position.y = 1.15 * open; lid.rotation.z = 0.14 * open * Math.sin(t * 1.4); inside.visible = t > 0
        const turns = ramp(t, 3.8, 4.4) + ramp(t, 6.2, 6.8), run = t < 3.8 ? part(t, 0.9, 3.7) : t < 6.2 ? part(t, 4.4, 6.1) : part(t, 6.8, 8.4)
        show(glass, hold(t, 0.4, 0.9, 9, 9.5), 0.72); glass.position.set(-1.34, 0.36 + 0.75 * (hop(t, 3.6, 4.6) + hop(t, 6, 7)), 0.3) /* it stands on the grass, and is lifted to be turned */; glass.rotation.z = Math.PI * (turns % 1 === 0 ? 0 : turns); glass.run(turns % 1 === 0 ? run : 1)
        const nap = 1 - ramp(t, 8.4, 8.6), joy = t > 8.6 && t < 9.7 ? Math.abs(Math.sin(t * 11)) : 0
        pews.forEach((d, i) => { const k = ramp(t, 1.6 + 0.6 * dice(i), 3.4 + 2.6 * dice(i, 2)) * nap; d.rotation.x = 0.5 * k + 0.05 * k * Math.sin(t * 2 + i); d.rotation.z = 0.28 * k * (i % 2 ? 1 : -1); d.position.y = 0.02 + 0.12 * joy * (0.6 + 0.4 * dice(i, 3)) })
        show(priest, 1, 0.42); hands.forEach((h, i) => (h.rotation.x = -1.2 - 0.8 * Math.sin(t * 5 + i * 1.7) * nap))
        zees.forEach((z, i) => { const k = ((t * 0.55 + i * 0.2) % 1) * 1; show(z, Math.sin(k * Math.PI) * ramp(t, 2.4, 3.4) * nap, 0.75 + 0.5 * k); z.position.set(-0.3 + 0.16 * i + 0.1 * Math.sin(k * 6), 0.62 + 0.8 * k, 0.42) })
      },
      focus: 0.08, look: [-0.2, 1.8, 0], photo: 5.8,
    })

    // ---------- Målselvfossen ----------
    const fall = site('salmon', 0.85), pools = rapids(kit, fall), run = kit.live(fall), fish = [0, 1, 2, 3].map((i) => salmon(kit, run, 0.34, ['#8796a3', '#7d8f9f', '#93a0a8', '#7f8d9b'][i]))
    const angler = doll(kit, fall, '#c8372d', { hat: '#3f5f4a' }), pole = limb(kit, angler, '#c8372d', 1); kit.rod(pole, '#6b4a35', [0.02, -0.12, 0], [0.04, -0.55, 0.42], 0.01); angler.position.set(1.02, 0.02, 0.92); angler.rotation.y = -1.2; angler.scale.setScalar(0.62); pole.rotation.x = -0.8
    const step = (f: ReturnType<typeof salmon>, t: number, from: number, pace: number) => { // up the stairs, one pool at a time
      const k = (t - from) / pace, i = Math.floor(k), u = part(k - i, 0.35, 1)
      if (k < 0 || i > pools.length - 1) return void (f.visible = false)
      const a = i ? pools[i - 1] : [0.55, 0.02, 1.34], b = pools[i]; f.visible = true
      f.position.set(b[0], lerp(a[1], b[1], u) + 0.3 * 4 * u * (1 - u) - 0.03, lerp(a[2], b[2], u)); f.rotation.set(0, Math.PI / 2, u > 0 && u < 1 ? lerp(1, -0.9, u) : 0, 'YXZ'); f.flick(Math.sin(t * 24))
    }
    act('salmon', fall, {
      seconds: 10.5,
      cues: [[0.1, () => sound.hiss({ from: 500, to: 900, dur: 3, vol: 0.1 })], [1.5, () => splash(fall.localToWorld(V(-0.2, 0.3, 0.8)))], [3.2, () => splash(fall.localToWorld(V(-0.2, 0.3, 1.2)), 34)], ...[0, 1, 2, 3, 4, 5].map((i): Cue => [4.55 + i * 0.75, () => { sound.note(60 + [0, 2, 4, 7, 9, 12][i], { voice: 'glass', vol: 0.12 }); splash(fall.localToWorld(V(...pools[i])), 8) }]), [9.1, () => sound.tune('72:.5 76:.5 79:.5 84:1.5', { bpm: 240, voice: 'bell' })]],
      play(t) {
        // The proud one takes the waterfall. The clever ones take the stairs, and in the end so does he.
        if (!t) fish.forEach((f) => { f.position.set(0, 0, 0); f.rotation.set(0, 0, 0); f.flick(0) })
        run.visible = t > 0; const up = part(t, 0.9, 2.1), down = part(t, 2.1, 3.2), proud = fish[0]
        if (t < 3.3) { proud.visible = t > 0.4; proud.position.set(-0.2 + 0.1 * Math.sin(t * 9), t < 2.1 ? lerp(0.05, 0.62, up) + 0.35 * hop(t, 0.9, 2.1) : lerp(0.62, 0.08, down * down) + 0.15 * hop(t, 2.1, 3.2), t < 2.1 ? lerp(1.5, 0.1, up) : lerp(0.1, 1.4, down)); proud.rotation.set(0, Math.PI / 2, t < 2.1 ? lerp(1, 0.2, up) : 0.3 + down * 9, 'YXZ'); proud.flick(Math.sin(t * 30)) } else step(proud, t, 4.2, 0.75)
        step(fish[1], t, 0.3, 0.8); step(fish[2], t, 1.7, 0.8); step(fish[3], t, 5.6, 0.7)
        pole.rotation.x = -0.8 - 0.5 * hop(t, 4.4, 5.4) + 0.05 * Math.sin(t * 3)
      },
      focus: 0.058, look: [0.15, 0.85, 0.3], walk: [[0, 16, 32]], photo: 6.4,
    })

    // ---------- Bardufoss ----------
    const base = site('airbase', 0.88), E = at.turn([69.0558, 18.4], [69.0558, 18.7]) + Math.PI / 2, strip = kit.live(base); strip.rotation.y = E // the mountain with the hangar at the back
    kit.box(strip, '#4a4e57', 2.5, 0.025, 0.34, 0, 0, 0.1); for (let i = 0; i < 9; i++) kit.box(strip, '#f4f1ea', 0.13, 0.005, 0.02, -1.05 + i * 0.26, 0.025, 0.1); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) kit.ball(strip, kit.glow('#ffd58a', '#fff3d6'), 0.018, -1.1 + i * 0.44, 0.03, 0.1 + s * 0.2)
    peak(kit, strip, -0.62, -0.72, 0.62, 0.85, 4, { tones: ['#b58a3e', '#80858f', '#8f949c'] }); kit.box(strip, '#5c6068', 0.52, 0.3, 0.3, -0.62, 0, -0.36); kit.box(strip, '#22252e', 0.4, 0.24, 0.31, -0.62, 0, -0.355); kit.box(strip, '#4a4e57', 0.34, 0.02, 0.5, -0.62, 0.003, -0.05)
    kit.box(strip, '#d8d5cc', 0.13, 0.42, 0.13, 0.42, 0, -0.32); kit.box(strip, kit.window, 0.2, 0.1, 0.2, 0.42, 0.42, -0.32); kit.box(strip, '#b8432f', 0.22, 0.03, 0.22, 0.42, 0.52, -0.32); kit.house(strip, '#6f7c63', 0.85, -0.58, { w: 0.4, d: 0.4, h: 0.2, roof: '#545e4c', chimney: false })
    const doors = [-1, 1].map((s) => { const d = kit.live(strip, -0.62 + s * 0.1, 0, -0.19); kit.box(d, '#7d8a72', 0.2, 0.24, 0.02); return d }), pupil = plane(kit, strip), jet = plane(kit, strip, true), flame = kit.live(jet, -0.4, 0.06, 0), brass = doll(kit, strip, '#3f5038', { hat: '#3f5038' }), salute = limb(kit, brass, '#3f5038', 1)
    kit.cone(flame, kit.lit('#ff9d3c'), 0.05, 0.3, 0, 0, 0, 8).rotation.z = Math.PI / 2; brass.position.set(0.15, 0.02, -0.2); brass.scale.setScalar(0.5); jet.scale.setScalar(0.62)
    act('airbase', base, {
      seconds: 12.6,
      cues: [[0.2, () => sound.glide(90, 210, { dur: 2, type: 'sawtooth', vol: 0.045 })], [2.6, () => sound.glide(210, 120, { dur: 1.8, type: 'sawtooth', vol: 0.045 })], ...[4.6, 5.15, 5.6].map((s, i): Cue => [s, () => { sound.note(45 - i, { voice: 'wood', vol: 0.18, dur: 0.12 }); sparks.burst(strip.localToWorld(V(-0.6 + i * 0.4, 0.05, 0.1)), { n: 6, colors: ['#d9d5cc'], up: 0.5, speed: 0.4 }) }]), [6.2, () => sound.tune('67:.5 64:1', { bpm: 200, voice: 'brass', vol: 0.08 })], [6.7, () => sound.glide(80, 60, { dur: 0.9, type: 'sawtooth', vol: 0.05 })], [8.2, () => { sound.hiss({ from: 200, to: 2400, dur: 1.9, vol: 0.3 }); sound.glide(70, 400, { dur: 1.9, type: 'sawtooth', vol: 0.07 }) }]],
      play(t) {
        // First flight. It goes well enough. Then the mountain opens.
        const k = part(t, 0.4, 4.6), a = -Math.PI / 2 + k * TAU, roll = part(t, 4.6, 6.3), up = k > 0 && k < 1
        if (up) { pupil.position.set(1.55 * Math.cos(a), 0.05 + 0.65 * Math.sin(k * Math.PI) + 0.07 * Math.sin(t * 5), 0.1 - 0.75 * (1 + Math.sin(a))); pupil.rotation.set(0.35 * Math.sin(k * Math.PI) + 0.14 * Math.sin(t * 6), -a - Math.PI / 2 + Math.PI, 0.3 * Math.cos(k * Math.PI), 'YXZ') }
        else { pupil.position.set(lerp(0, 0.95, t < 1 ? 0 : 1 - (1 - roll) ** 2), 0.03 + (t > 4.5 ? 0.22 * hop(t, 4.6, 5.15) + 0.12 * hop(t, 5.15, 5.6) + 0.05 * hop(t, 5.6, 5.9) : 0), 0.1); pupil.rotation.set(0, 0, 0.3 * hop(t, 4.6, 5.15), 'YXZ') }
        if (t > 10) { pupil.position.x = lerp(0.95, 0, ramp(t, 10.6, 11.8)); pupil.rotation.y = Math.PI * (ramp(t, 10, 10.6) + ramp(t, 11.9, 12.5)) } show(pupil, 1, 0.62); pupil.prop.rotation.x = t * 40
        const open = hold(t, 6.5, 7.2, 9.6, 10.4); doors.forEach((d, i) => (d.position.x = -0.62 + (i ? 1 : -1) * (0.1 + 0.19 * open)))
        const out = ramp(t, 7, 7.8), go = part(t, 8.2, 9.9), fly = go * go; jet.visible = t > 6.6 && go < 1; jet.position.set(-0.62 + 1.5 * fly * 1.6, 0.03 + 3.4 * ramp(go, 0.35, 1) ** 1.5, lerp(-0.4, 0.1, out)); jet.rotation.set(0, lerp(-Math.PI / 2, 0, ramp(t, 7.4, 8.1)), 1.15 * ramp(go, 0.35, 0.7), 'YXZ'); flame.scale.setScalar(go > 0 ? 0.8 + 0.4 * Math.sin(t * 60) : 0.01)
        salute.rotation.x = -2.5 * hold(t, 6.6, 6.9, 10, 10.4); brass.rotation.y = lerp(0.6, -0.8, ramp(t, 6.3, 6.8))
      },
      focus: 0.064, look: [0, 1.05, 0], walk: [[0, (E * 180) / Math.PI, 34]], photo: 9,
    })

    // ---------- the lake with three countries ----------
    const tri = site('cairn', 0.95), mere = kit.live(tri); kit.area(mere, kit.water('#2a7192', '#a6dbe2'), [[-1.1, 0.1], [-0.6, -0.75], [0.35, -0.85], [1.1, -0.3], [0.85, 0.65], [-0.1, 0.9], [-0.85, 0.75]], { h: 0.045 })
    kit.disk(mere, '#7d8088', 0.36, 0.09, 0, 0, 0, 0.3, 14); kit.disk(mere, '#e6d3a0', 0.27, 0.36, 0, 0.08, 0, 0.21, 20); kit.ring(mere, '#a9814f', 0.47, 0.055, 0, 0.09, 0).rotation.x = Math.PI / 2
    // Which way each country lies on this map: Norway towards us, Sweden to the right, Finland to the left behind.
    const lands = ([[20, '#ba1f33', '#ffffff', '#1d3a72'], [115, '#1f5f9e', '#f3c73c', '#f3c73c'], [-125, '#ffffff', '#1c4a94', '#1c4a94']] as const).map(([deg, field, edge, cross]) => { const a = (deg * Math.PI) / 180; const f = kit.flag(mere, Math.sin(a) * 1.02, 0.02, Math.cos(a) * 0.86, { h: 0.75, field, edge, cross }); return { a, f } })
    for (const deg of [47, 175, -72]) { const a = (deg * Math.PI) / 180; for (let i = 0; i < 4; i++) kit.ball(mere, '#e8b23c', 0.03, Math.sin(a) * (0.6 + i * 0.13), 0.05, Math.cos(a) * (0.6 + i * 0.1)) } // buoys on the borders
    const stroll = kit.live(mere), tourist = doll(kit, stroll, '#f08a2e', { hat: '#2f7fc0' }), dial = kit.live(tri, 0, 1.35, 0), hourHand = kit.live(dial, 0, 0, 0.05), minute = kit.live(dial, 0, 0, 0.05)
    { const f = kit.disk(dial, '#fffaf0', 0.34, 0.05, 0, 0, 0); f.rotation.x = Math.PI / 2; const e = kit.disk(dial, '#33405a', 0.38, 0.04, 0, 0, -0.01); e.rotation.x = Math.PI / 2 } for (let i = 0; i < 12; i++) kit.box(dial, '#33405a', 0.02, 0.05, 0.02, Math.sin(i * TAU / 12) * 0.29, Math.cos(i * TAU / 12) * 0.29 - 0.025, 0.05)
    kit.box(hourHand, '#c8372d', 0.05, 0.19, 0.02); kit.box(minute, '#33405a', 0.03, 0.27, 0.02)
    act('cairn', tri, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('60:.5 64:.5', { bpm: 200, voice: 'wood' })], ...[[2.1, '67:.5 71:1'], [3.7, '65:.5 72:1'], [5.6, '64:.5 67:1'], [6.8, '67:.5 71:1'], [7.7, '65:.5 72:1']].map(([s, n]): Cue => [s as number, () => sound.tune(n as string, { bpm: 220, voice: 'glass', vol: 0.12 })]), ...[4, 5.4, 8].map((s): Cue => [s, () => sound.glide(400, 900, { dur: 0.3, vol: 0.06 })]), [8.8, () => sound.tune('72:.5 76:.5 79:1.5', { bpm: 220, voice: 'bell' })]],
      play(t) {
        // Twice round, the second time running. In Finland the clock jumps an hour ahead.
        const k = ramp(t, 0.8, 5.6) + ramp(t, 5.6, 8.6), a = lands[0].a + k * TAU, on = hold(t, 0.1, 0.5, 9.2, 9.7); stroll.visible = t > 0
        tourist.position.set(Math.sin(a) * 0.47, 0.14 + 0.06 * Math.abs(Math.sin(t * (t > 5.6 ? 15 : 8))) * (k > 0 && k < 2 ? 1 : 0), Math.cos(a) * 0.47); tourist.rotation.y = k > 0 && k < 2 ? a + Math.PI / 2 : a; show(tourist, on, 0.72)
        const deg = (((a * 180) / Math.PI) % 360 + 360) % 360, near = (d: number) => Math.max(0, 1 - Math.abs(((deg - d + 540) % 360) - 180) / 62), fin = ramp(near(235), 0, 0.12)
        lands.forEach(({ f }, i) => f.scale.setScalar(1 + 0.45 * ramp(near([20, 115, 235][i]), 0, 0.3) * on))
        show(dial, on); dial.rotation.x = -0.35; hourHand.rotation.z = -TAU * (2 + fin) / 12; minute.rotation.z = -TAU * fin
      },
      focus: 0.072, look: [0, 1.25, 0], walk: [[0, 0, 36]], photo: 4.6,
    })

    // ---------- Mollisfossen ----------
    const gorge = site('mollis', 0.88); canyon(kit, gorge)
    const boat = longboat(kit, gorge), crew = [['#c8372d', '#3a4660'], ['#33638c', '#e9b23b'], ['#6b7a45', '#c8372d']].map(([c, h], i) => { const d = doll(kit, boat, c, { hat: h }); d.position.set(0.24 - i * 0.28, 0.04, 0); d.rotation.y = Math.PI / 2; d.scale.setScalar(0.55); return d }), cup = limb(kit, crew[1], '#33638c', 1), brolly = kit.live(crew[0], 0.05, 0.3, 0.1)
    kit.disk(cup, '#f4f1ea', 0.04, 0.09, 0.02, -0.27, 0.03); kit.rod(brolly, '#5a4636', [0, 0, 0], [0, 0.42, 0], 0.012); kit.cone(brolly, '#c8372d', 0.3, 0.14, 0, 0.36, 0, 10)
    const drift = (t: number) => { const k = (t * 0.03) % 1; boat.position.set(0.6 + 0.1 * Math.sin(k * TAU), 0.07, 0.62); boat.rotation.set(0.03 * Math.sin(t * 2), Math.PI, 0) }
    act('mollis', gorge, {
      seconds: 10,
      idle: drift,
      cues: [[0.2, () => sound.glide(70, 130, { dur: 2.4, type: 'sawtooth', vol: 0.05 })], [1.6, () => sound.hiss({ from: 300, to: 1100, dur: 4.6, vol: 0.2 })], [3.6, () => sparks.burst(gorge.localToWorld(V(0, 0.4, -0.2)), { n: 50, colors: ['#ffffff', '#cfe9f2'], up: 1.5, speed: 1.2 })], [4.6, () => sparks.burst(gorge.localToWorld(V(0, 0.5, -0.1)), { n: 50, colors: ['#ffffff', '#cfe9f2'], up: 1.4, speed: 1.1 })], [5.7, () => sound.tune('76:.4 72:.4 67:1', { bpm: 200, voice: 'wood', vol: 0.14 })], [6.6, () => sound.glide(130, 60, { dur: 2, type: 'sawtooth', vol: 0.05 })]],
      play(t) {
        // Up the river, under the waterfall, and the coffee is full again. It turns out in the pool, where there is room, and backs in to the bank.
        const there = ramp(t, 0.2, 3.4), off = ramp(t, 6.4, 8), home = ramp(t, 8.7, 9.7), wet = hold(t, 3.2, 3.8, 6, 6.8); boat.position.set(lerp(lerp(lerp(0.6, 0, there), 0.2, off), 0.6, home), 0.07 + 0.02 * wet * Math.sin(t * 16), 0.62 - lerp(0.54 * ramp(t, 2, 3.7), 0.3, off) * (1 - home)); boat.rotation.set(0.05 * Math.sin(t * 3) + 0.1 * wet * Math.sin(t * 13), Math.PI + Math.PI * ramp(t, 6.2, 7) * (1 - ramp(t, 7.9, 8.9)), 0)
        show(brolly, hold(t, 2.7, 3.1, 6.2, 6.6)); brolly.rotation.z = 0.25 * wet * Math.sin(t * 17); cup.rotation.x = -2.6 * hold(t, 3.8, 4.4, 5.9, 6.4); crew.forEach((d, i) => (d.position.y = 0.04 + 0.04 * wet * Math.abs(Math.sin(t * 9 + i))))
      },
      focus: 0.078, look: [0.1, 1.35, 0.1], photo: 4.8,
    })

    // ---------- the schooner off Harstad ----------
    const water = V(...((): [number, number, number] => { const [x, z] = at(69.12, 16.35); return [x, 0, z] })()), anna = schooner(kit, root), toy = kit.live(root), skipper = doll(kit, toy, '#f4f1ea', { hat: '#ffffff', trousers: '#33638c' }), smoke = kit.live(toy), tow = kit.live(root)
    const yacht = kit.boat(toy, 0, 0, { len: 0.7, color: '#ffffff', cabin: '#2b3a55' }); kit.box(yacht, '#e2453a', 0.6, 0.02, 0.2, -0.05, 0.03, 0); skipper.position.set(-0.22, 0.1, 0); skipper.scale.setScalar(0.45); for (let i = 0; i < 4; i++) kit.ball(smoke, '#4a4d57', 0.07 + 0.03 * i, -0.3 - i * 0.07, 0.2 + i * 0.12, 0); kit.rod(tow, '#e9dcc0', [0, 0, 0], [0, 0, 1], 0.012); let here = 0, late = 0, gone = 0, busy = false
    const sail = (o: T.Object3D, a: number, r = 1) => { o.position.set(water.x + Math.cos(a) * 1.5 * r, 0.02, water.z + Math.sin(a) * 0.8 * r); o.rotation.y = Math.atan2(-Math.cos(a) * 0.8, -Math.sin(a) * 1.5) }
    secret('schooner', anna, {
      seconds: 9.5,
      idle(t) { if (busy) { busy = false; late = here - t * 0.12 } here = t * 0.12 + late; sail(anna, here); anna.rotation.x = 0.06 * Math.sin(t); toy.visible = tow.visible = false; anna.set(1) },
      cues: [[0.1, () => sound.glide(200, 420, { dur: 1.6, type: 'sawtooth', vol: 0.05 })], [1.9, () => { sound.tune('48:.3 45:.3 40:.8', { bpm: 200, voice: 'wood', vol: 0.18 }); sound.hiss({ from: 500, to: 150, dur: 0.7, vol: 0.14 }) }], [3.4, () => sound.tune('60:.5 67:.5 64:.5 72:1', { bpm: 150, voice: 'brass', vol: 0.07 })], [5.3, () => sound.note(55, { voice: 'wood', vol: 0.16 })], [6, () => sound.tune('67:.5 72:.5 76:.5 79:.5 76:.5 79:1.5', { bpm: 170, voice: 'glass', vol: 0.11 })]],
      play(t, dt) {
        // Somebody new and fast overtakes on the inside. A minute later the old lady gives them a tow. She starts from where she is, and sails on from where she ends.
        busy = true; if (!t && gone) { here = gone; gone = 0 }
        const a = here + 0.22 * t + 0.9 * ramp(t, 3.2, 7.4), race = 1 - (1 - part(t, 0.1, 2.3)) ** 2, tied = ramp(t, 5.4, 6.4); if (dt && t) gone = a
        sail(anna, a); anna.rotation.x = 0.07 * Math.sin(t * 1.6); anna.set(1)
        sail(toy, Math.max(here + lerp(-1, 1, race), a - 0.86), lerp(0.48, 1, tied)); show(toy, hold(t, 0.05, 0.35, 8.9, 9.4)); toy.rotation.z = 0.2 * (1 - race) * (t > 0.1 ? 1 : 0); smoke.visible = t > 1.9 && t < 8.6; smoke.scale.setScalar(0.7 + 0.35 * Math.sin(t * 5)); skipper.rotation.y = t * 3 * (t > 2 && t < 5 ? 1 : 0)
        // From her stern to their bow.
        const end = (o: T.Object3D, x: number, y: number) => V(x, y, 0).applyAxisAngle(V(0, 1, 0), o.rotation.y).add(o.position), p = end(anna, -0.66, 0.16), d = end(toy, 0.33, 0.1).sub(p), l = Math.max(0.01, d.length()); tow.visible = t > 5.4 && t < 8.95; tow.position.copy(p); tow.scale.set(1, 1, l); tow.quaternion.setFromUnitVectors(V(0, 0, 1), d.divideScalar(l))
      },
      focus: 0.075, look: [0, 1.05, 0], photo: 7,
    })

    // ---------- the Lyngen horse ----------
    const field = site('horse', 0.8); for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.52; kit.box(field, '#c9b48a', 0.03, 0.2, 0.03, Math.cos(a) * 1.12, 0, Math.sin(a) * 0.98) } kit.box(field, '#b8d47a', 0.3, 0.02, 0.2, 0.5, 0, 0)
    const steed = (p: T.Object3D, coat: string, mane: string, size: number) => { const b = beast(kit, p, coat, { leg: 0.31, thick: 0.18, neck: 0.2 }); kit.ball(b.g, coat, 0.17, 0.2, 0.43, 0, 0.18, 0.15); kit.ball(b.g, coat, 0.18, -0.2, 0.44, 0, 0.175, 0.16); kit.ball(b.head, coat, 0.115, 0.06, 0.07, 0, 0.19, 0.085).rotation.z = -0.55; for (let i = 0; i < 4; i++) kit.ball(b.head, mane, 0.055, -0.03 + i * 0.045, 0.06 + i * 0.065, 0, 0.07, 0.05); kit.tube(b.g, mane, [[-0.35, 0.46, 0], [-0.46, 0.36, 0], [-0.47, 0.14, 0]], 0.045); b.g.scale.setScalar(size); return b }
    const SIZE = [0.5, 0.56, 0.46, 0.52, 0.42, 0.38], rim = steed(field, '#6e4326', '#efe0b8', 0.85), foals = [['#3a2a26', '#1e1816'], ['#a8683a', '#e9d3a0'], ['#8c8a88', '#55524f'], ['#d9b878', '#f4ead0'], ['#5a3a2a', '#2a1d18'], ['#b4774a', '#6e4326']].map(([c, m], i) => steed(field, c, m, SIZE[i]))
    secret('horse', field, {
      seconds: 9,
      idle(t) { rim.g.position.set(0.1, 0, 0); rim.g.rotation.y = 0; rim.head.rotation.z = -1.15 - 0.12 * Math.sin(t * 2) + 1.1 * hold(t % 9, 5, 5.6, 7, 7.6); foals.forEach((f) => (f.g.visible = false)) },
      cues: [[0.2, () => { sound.glide(900, 600, { dur: 0.5, vol: 0.08, type: 'triangle' }); sound.glide(620, 420, { dur: 0.4, vol: 0.07, type: 'triangle', delay: 0.5 }) }], ...Array.from({ length: 20 }, (_, i): Cue => [1.2 + i * 0.32, () => sound.note(i % 2 ? 50 : 57, { voice: 'wood', vol: 0.09, dur: 0.08 })]), ...[0, 1, 2, 3, 4, 5].map((i): Cue => [2 + i * 0.7, () => sound.note(64 + [0, 3, 5, 7, 10, 12][i], { voice: 'glass', vol: 0.11 })]), [8, () => sound.tune('72:.5 76:.5 79:1', { bpm: 220, voice: 'bell' })]],
      play(t) {
        // Round and round, and every time there is one more behind him.
        const go = part(t, 0.8, 7.8) * TAU * 2.2, trot = (b: typeof rim, a: number, k: number) => { b.g.position.set(Math.cos(a) * 0.9, 0.06 * Math.abs(Math.sin(k)), Math.sin(a) * 0.74); b.g.rotation.y = -a - Math.PI / 2; b.walk(k); b.head.rotation.z = -0.1 + 0.12 * Math.sin(k) }
        const start = V(0.1, 0, 0), in1 = hold(t, 0.4, 1.1, 7.8, 8.6); trot(rim, go, t * 11); rim.g.position.lerp(start, 1 - in1); if (in1 < 0.02) rim.g.rotation.y = 0; if (t > 7.8) rim.walk(0); if (t === 0) { rim.g.position.copy(start); rim.head.rotation.z = -1.15; rim.walk(0) }
        foals.forEach((f, i) => { const k = part(t, 2 + i * 0.7, 2.3 + i * 0.7); trot(f, go - 0.98 - 0.76 * i, t * 13 + i); f.g.visible = k > 0; f.g.scale.setScalar(Math.max(0.01, SIZE[i] * pop(k) * (1 - ramp(t, 8.2, 8.8)))) })
      },
      focus: 0.06, look: [0, 0.75, 0], walk: [[0, 30, 46]], photo: 7,
    })

    // ---------- the griffin of Bjarkøy ----------
    const isle = site('griffin', 0.95); kit.disk(isle, '#8d9198', 0.3, 0.22, 0, 0, 0, 0.24, 8); kit.disk(isle, '#a9adb3', 0.22, 0.12, 0, 0.2, 0, 0.2, 8)
    const shield = kit.group(isle, 0.42, 0, 0.3); shield.rotation.y = 0.2; kit.cut(shield, '#b3202c', [[-0.17, 0.42], [0.17, 0.42], [0.17, 0.2], [0, 0], [-0.17, 0.2]], 0.04); kit.cut(shield, '#f0b93a', [[-0.09, 0.34], [0.09, 0.36], [0.05, 0.2], [0, 0.12], [-0.06, 0.2]], 0.055)
    const bird = griffin(kit, isle), perch = V(0, 0.32, 0); bird.position.copy(perch)
    secret('griffin', isle, {
      seconds: 8.5,
      idle(t) { bird.position.copy(perch); bird.rotation.set(0, -0.5, 0); bird.flap(-0.9 + 0.1 * Math.sin(t * 1.2)); bird.scale.setScalar(1.05) },
      cues: [[0.2, () => sound.tune('48:.5 50:.5', { bpm: 160, voice: 'wood', vol: 0.16 })], [1, () => { sound.glide(1100, 500, { dur: 0.5, type: 'triangle', vol: 0.1 }); sound.note(38, { voice: 'brass', dur: 0.9, vol: 0.1, delay: 0.3 }) }], ...[1.6, 2.2, 2.8, 3.4, 4, 4.6, 5.2, 5.8].map((s): Cue => [s, () => sound.hiss({ from: 700, to: 250, dur: 0.3, vol: 0.1 })]), [6.9, () => sound.tune('60:.5 67:.5 72:1', { bpm: 200, voice: 'brass', vol: 0.09 })]],
      play(t) {
        // It stretches, takes a turn over the island, and is a coat of arms again before anybody from the county has noticed.
        const k = ramp(t, 1.4, 6.6), a = k * TAU, air = hold(t, 1.4, 2.4, 5.6, 6.7), up = V(Math.sin(a) * 1.5, 1.15 + 0.12 * Math.sin(t * 9), 0.9 - Math.cos(a) * 0.9); bird.position.lerpVectors(perch, up, air)
        bird.rotation.set(0, lerp(-0.5, a, hold(t, 1.4, 2, 6, 6.7)), 0.25 * hold(t, 0.6, 1, 1.4, 1.8), 'YXZ'); if (t > 6) bird.rotation.y = lerp(a, TAU - 0.5, ramp(t, 6, 6.7)); if (t === 0) bird.rotation.y = -0.5
        bird.flap(lerp(-0.9, 0.7 * Math.sin(t * 10), hold(t, 0.8, 1.4, 6.5, 7.1))); bird.scale.setScalar(1.05)
      },
      focus: 0.075, look: [0, 1.3, 0.1], photo: 3.6,
    })

    // ---------- the present for Finland ----------
    const [hx, hz] = at(69.312, 21.27), H = skin(hx, hz), halti = kit.live(root, hx, H, hz)
    peak(kit, halti, 0, 0, 0.75, 0.85, 7, { y: -0.12, tones: ['#8f7a5c', '#8a8f97', '#f4f8fa'] }); kit.disk(halti, '#a9adb3', 0.07, 0.13, 0, 0.72, 0, 0.04, 6)
    const post = kit.group(halti, -0.72, skin(hx - 0.72, hz + 0.28) - H - 0.03, 0.28); kit.disk(post, '#e8c13c', 0.08, 0.24, 0, 0, 0, 0.05, 8)
    const wrap = kit.live(halti), giver = doll(kit, wrap, '#ba1f33', { hat: '#1d3a72' }), friend = doll(kit, wrap, '#f4f7fa', { hat: '#1c4a94', trousers: '#1c4a94' }), law = doll(kit, wrap, '#2b2f3a', { hair: '#d9d5cc' }), book = kit.live(law, 0, 0.3, 0.13), bow = kit.live(wrap, 0, 0.86, 0), bands = kit.live(wrap, 0, 0.8, 0), wagArm = limb(kit, law, '#2b2f3a', 1), cakes = kit.live(wrap)
    kit.box(book, '#8a2f2a', 0.2, 0.15, 0.05); kit.box(book, '#f4f1ea', 0.17, 0.15, 0.052, 0, 0.01, 0); kit.box(cakes, '#f4e6d0', 0.2, 0.1, 0.2); kit.box(cakes, '#fdfbf6', 0.22, 0.03, 0.22, 0, 0.1, 0); kit.rod(cakes, '#ffffff', [0, 0.13, 0], [0, 0.22, 0], 0.012); kit.ball(cakes, kit.lit('#ffb347'), 0.02, 0, 0.24, 0)
    for (const s of [-1, 1]) { const l = kit.ring(bow, '#e2453a', 0.15, 0.04, s * 0.15, 0.07, 0); l.scale.y = 0.62; l.rotation.z = s * 0.45; kit.box(bow, '#e2453a', 0.06, 0.26, 0.03, s * 0.07, -0.24, 0.12).rotation.z = s * 0.3 } kit.ball(bow, '#c8372d', 0.07, 0, 0.05, 0)
    for (const a of [0.35, 0.35 + Math.PI / 2, 0.35 + Math.PI, 0.35 - Math.PI / 2]) kit.tube(bands, '#e2453a', [[0, 0, 0], [Math.sin(a) * 0.24, -0.2, Math.cos(a) * 0.24], [Math.sin(a) * 0.52, -0.53, Math.cos(a) * 0.52], [Math.sin(a) * 0.78, -0.8, Math.cos(a) * 0.78]], 0.03)
    const lay = (x: number, z: number) => skin(hx + x, hz + z) - H
    secret('halti', halti, {
      seconds: 10,
      cues: [[0.4, () => sound.tune('60:.5 60:.5 62:1 60:1 65:1 64:1.5', { bpm: 230, voice: 'glass', vol: 0.1 })], [2.2, () => { sound.tune('67:.5 72:1', { bpm: 220, voice: 'bell' }); sparks.burst(halti.localToWorld(V(0, 1.1, 0)), { n: 30 }) }], [4.3, () => sound.glide(1500, 1500, { dur: 0.45, vol: 0.09 })], [4.9, () => sound.tune('52:.5 51:.5 50:1.5', { bpm: 150, voice: 'brass', vol: 0.09 })], [6.2, () => sound.glide(700, 160, { dur: 0.8, vol: 0.09 })], [7.6, () => sound.tune('72:.5 76:.5 79:.5 76:.5 79:1.5', { bpm: 220, voice: 'glass' })]],
      play(t) {
        // One mountain, gift-wrapped. Then a man with the constitution under his arm.
        const on = hold(t, 0.1, 0.5, 9.2, 9.8), tied = hold(t, 0.8, 2, 6, 6.8), nix = hold(t, 4.2, 4.6, 6.4, 6.8); wrap.visible = t > 0
        show(bands, tied); /* from the top down */ show(bow, pop(part(t, 1.8, 2.3)) * (1 - ramp(t, 6, 6.4)), 1.15); bow.rotation.y = 0.2 * Math.sin(t * 5); bow.position.y = 0.86 + 0.6 * ramp(t, 6, 6.4)
        // The cake is carried across, in front of the man with the book.
        const go = part(t, 7.2, 8.4), gx = lerp(0.72, -0.2, go), gz = 0.75 + 0.6 * ramp(go, 0, 0.35), still = go === 0 || go === 1; show(giver, on, 0.72); giver.position.set(gx, lay(gx, gz) + (still ? 0.1 * Math.abs(Math.sin(t * 8)) * hold(t, 2, 2.2, 4, 4.3) : 0.03 * Math.abs(Math.sin(t * 12))), gz); giver.rotation.y = lerp(-0.6, -1.75, ramp(t, 6.9, 7.3))
        show(friend, on, 0.72); friend.position.set(-0.68, lay(-0.68, 0.95) + 0.1 * Math.abs(Math.sin(t * 8 + 1)) * (hold(t, 2.1, 2.3, 4, 4.3) + hold(t, 8.3, 8.5, 9, 9.2)), 0.95); friend.rotation.y = 0.5 + 0.5 * ramp(t, 7, 7.6)
        show(law, hold(t, 3.4, 3.9, 9.2, 9.8), 0.8); law.position.set(0.1, lay(0.1, 0.98), 0.98); law.rotation.y = 0.35 * nix * Math.sin(t * 9); wagArm.rotation.x = -2.7 * nix; wagArm.rotation.z = 0.4 * nix * Math.sin(t * 12)
        show(cakes, hold(t, 7, 7.5, 9.2, 9.8)); cakes.position.set(gx + 0.21 * Math.sin(giver.rotation.y), giver.position.y + 0.13, gz + 0.21 * Math.cos(giver.rotation.y))
      },
      focus: 0.068, look: [0, 1.05, 0.4], photo: 3,
    })

    // ---------- Riddu Riđđu ----------
    const camp = site('riddu', 0.86); lavvu(kit, camp, -0.72, -0.3, 0.95); lavvu(kit, camp, -0.38, -0.62, 0.8, '#e0d2b4'); lavvu(kit, camp, -0.95, 0.2, 0.7, '#cfe0e4')
    kit.box(camp, '#6b4a35', 0.75, 0.12, 0.45, 0.45, 0, -0.42); kit.box(camp, '#2b2f45', 0.75, 0.5, 0.04, 0.45, 0.1, -0.64); for (const s of [-1, 1]) { kit.rod(camp, '#8f949c', [0.45 + s * 0.38, 0, -0.42], [0.45 + s * 0.38, 0.72, -0.42], 0.018); kit.box(camp, '#22242e', 0.11, 0.24, 0.1, 0.45 + s * 0.3, 0.12, -0.3) } kit.box(camp, '#8f949c', 0.8, 0.04, 0.08, 0.45, 0.7, -0.42)
    for (const [i, c] of ['#c8372d', '#33638c', '#e9b23b', '#4d8a55'].entries()) kit.ball(camp, kit.glow(c, c), 0.035, 0.2 + i * 0.17, 0.67, -0.38)
    const bbq = kit.group(camp, -0.12, 0, 0.42); for (let i = 0; i < 7; i++) kit.ball(bbq, '#7d8088', 0.05, Math.cos(i * 0.9) * 0.14, 0.02, Math.sin(i * 0.9) * 0.14); const blaze = kit.live(bbq); kit.cone(blaze, kit.lit('#ff8a2e'), 0.09, 0.22, 0, 0.02, 0, 7); kit.cone(blaze, kit.lit('#ffd45a'), 0.05, 0.14, 0.02, 0.02, 0.03, 6); kit.halo(blaze, '#ff9a3c', 0.9, 0, 0.15, 0)
    const kids = [[-0.36, 0.62], [0.12, 0.66], [-0.42, 0.3], [0.16, 0.3]].map(([x, z], i) => { const c = ['#1f5aa8', '#c8372d', '#2f6b4a', '#1f5aa8'][i], d = doll(kit, camp, c, { hat: ['#c8372d', undefined, '#c8372d', undefined][i], skirt: i % 2 ? c : undefined }); kit.ring(d, '#e9b23b', 0.095, 0.014, 0, 0.17, 0).rotation.x = Math.PI / 2; d.position.set(x, 0, z); d.scale.setScalar(0.58); face(d, -0.12 - x, 0.42 - z); return d })
    const gig = kit.live(camp), singer = doll(kit, gig, '#c8372d', { skirt: '#1f5aa8', hat: '#1f5aa8' }), drum = kit.live(singer, 0, 0.24, 0.13), beat = limb(kit, singer, '#c8372d', 1), fans = Array.from({ length: 14 }, (_, i) => { const d = doll(kit, gig, ['#e9b23b', '#c8372d', '#33638c', '#4d8a55', '#f08a2e', '#8a5a9c'][i % 6], { hair: ['#6d4630', '#22201f', '#c9a25a'][i % 3], skin: ['#f0c09a', '#c98f62', '#8d5a3c'][i % 3] }); return d })
    const dish = kit.disk(drum, '#ead9b4', 0.13, 0.04, 0, 0, 0); dish.rotation.x = Math.PI / 2; singer.position.set(0.45, 0.12, -0.38)
    const sign2 = kit.live(camp, 1.2, 0, -0.2), plate = kit.live(sign2, 0, 0.5, 0); kit.rod(sign2, '#8f949c', [0, 0, 0], [0, 0.62, 0], 0.018); kit.sign(plate, 'Olmmáivággi', 0.13, 0, 0.14, 0.022, { bg: '#1f4f9c', ink: '#ffffff', font: '700 60px Arial, sans-serif' }); kit.sign(plate, 'Manndalen', 0.13, 0, 0, 0.022, { bg: '#1f4f9c', ink: '#ffffff', font: '700 60px Arial, sans-serif' }); kit.box(plate, '#1f4f9c', 0.82, 0.3, 0.02, 0, -0.08, 0); plate.scale.setScalar(0.8)
    const gust = Array.from({ length: 9 }, (_, i) => { const l = kit.live(camp); kit.ball(l, i % 2 ? '#e8b23c' : '#d9782c', 0.045, 0, 0, 0, 0.012, 0.03); return l })
    secret('riddu', camp, {
      seconds: 10.5,
      idle(t) { blaze.scale.set(1, 1 + 0.2 * Math.sin(t * 9), 1); blaze.visible = true; gig.visible = false; gust.forEach((l) => (l.visible = false)) },
      cues: [[0.2, () => sound.hiss({ from: 900, to: 500, dur: 0.8, vol: 0.05 })], ...[0.6, 1.2, 1.8].map((s): Cue => [s, () => sound.note(43, { voice: 'wood', vol: 0.2, dur: 0.2 })]), [2.2, () => sound.hiss({ from: 250, to: 1500, dur: 2.4, vol: 0.2 })], ...Array.from({ length: 12 }, (_, i): Cue => [4.2 + i * 0.4, () => sound.note(i % 4 ? 48 : 41, { voice: 'wood', vol: 0.2, dur: 0.18 })]), [4.2, () => sound.tune('62:1 65:.5 67:1 65:.5 62:1 60:1 62:1.5 67:.5 69:1 67:.5 65:.5 62:2', { bpm: 150, voice: 'organ', vol: 0.09 })]],
      play(t) {
        // Four at a barbecue. A small storm. And then there are a great many, and the sign stands straight again.
        const storm = hold(t, 2.2, 3, 4.2, 5), on = (i: number) => pop(part(t, 3.4 + i * 0.09, 3.8 + i * 0.09)) * (1 - ramp(t, 9.6, 10.1)); gig.visible = t > 0; blaze.scale.set(1 + 0.5 * storm, 1 + 0.9 * storm + 0.2 * Math.sin(t * 9), 1 + 0.5 * storm)
        gust.forEach((l, i) => { const a = i * 0.7 + t * 5, r = 0.3 + 0.75 * dice(i, 4); l.visible = storm > 0.02; l.position.set(Math.cos(a) * r * storm, 0.2 + 0.7 * dice(i, 2) * storm, Math.sin(a) * r * 0.8 * storm); l.rotation.set(t * 5, a, i) })
        kids.forEach((d, i) => (d.position.y = 0.09 * Math.abs(Math.sin(t * 7.8 + i)) * hold(t, 4.2, 4.5, 9.2, 9.6)))
        show(singer, on(0), 0.62); beat.rotation.x = -1.3 + 0.5 * Math.sin(t * 15.7); fans.forEach((d, i) => { show(d, on(i), 0.5); const row = i < 5 ? 0 : i < 10 ? 1 : 2; d.position.set([0.02, 0.12, 0.36][row] + [i, i - 5, i - 10][row] * 0.2 + 0.04 * dice(i, 1), 0.11 * Math.abs(Math.sin(t * 7.85 + dice(i, 6) * 2)) * ramp(t, 4.2, 4.6), -0.07 + row * 0.17); d.rotation.y = Math.PI })
        plate.rotation.z = -0.42 * hold(t, 0.1, 0.4, 5.2, 5.6) + 0.12 * boing(t, 5.6, 16, 3)
      },
      focus: 0.06, look: [0.1, 0.8, 0], photo: 7,
    })

    // ---------- the goats of Karlsøya ----------
    const ey = site('goats', 0.84); kit.house(ey, '#c8553d', -0.62, -0.45, { w: 0.42, d: 0.5, h: 0.3, turn: 0.5 }); for (const [i, c] of ['#e9b23b', '#c8372d', '#4d8a9c', '#8a5a9c'].entries()) kit.box(ey, c, 0.07, 0.11, 0.015, -0.2 + i * 0.13, 0.36 - 0.02 * Math.abs(i - 1.5), -0.5); kit.rod(ey, '#8a6a4c', [-0.32, 0.46, -0.5], [0.28, 0.48, -0.5], 0.008); kit.rod(ey, '#6b4a35', [0.28, 0, -0.5], [0.28, 0.5, -0.5], 0.018)
    const rowan = kit.group(ey, 0.42, 0, 0.12); kit.rod(rowan, '#7a5a42', [0, 0, 0], [0, 0.85, 0], 0.035); for (let i = 0; i < 6; i++) kit.ball(rowan, i % 2 ? '#6f9a4a' : '#86a850', 0.19, Math.cos(i * 1.05) * 0.18, 0.84 + 0.09 * (i % 2), Math.sin(i * 1.05) * 0.18, 0.14); for (let i = 0; i < 8; i++) kit.ball(rowan, '#d8402a', 0.03, Math.cos(i * 0.8) * 0.3, 0.8 + 0.12 * dice(i, 1), Math.sin(i * 0.8) * 0.3)
    const low = Array.from({ length: 5 }, (_, i) => { const l = kit.live(ey, 0.42 + Math.cos(i * 1.26) * 0.17, 0.52, 0.12 + Math.sin(i * 1.26) * 0.17); kit.ball(l, i % 2 ? '#7ba24e' : '#94b45a', 0.15, 0, 0, 0, 0.12); return l })
    const goat = (c: string) => { const b = beast(kit, ey, c, { leg: 0.24, thick: 0.13, neck: 0.18 }); for (const s of [-1, 1]) kit.rod(b.head, '#5a4a3a', [0.18, 0.24, s * 0.03], [0.06, 0.36, s * 0.05], 0.013); kit.cone(b.head, '#f4f1ea', 0.03, 0.1, 0.27, 0.07, 0, 5).rotation.x = Math.PI; b.g.scale.setScalar(0.52); return b }, herd = ['#f4f1ea', '#c9b08a', '#8a7a6c', '#f4f1ea'].map(goat), spot2 = [[-0.05, 0.42, 0.4], [0.7, 0.55, 2.4], [0.1, -0.12, -0.5], [-0.42, 0.25, 3.6]]
    const hippie = doll(kit, ey, '#8a5a9c', { hair: '#a8703a', trousers: '#4d8a9c' }), strum = limb(kit, hippie, '#8a5a9c', 1), guitar = kit.live(hippie, 0.02, 0.22, 0.13); kit.ball(hippie, '#a8703a', 0.1, 0, 0.36, -0.05, 0.12, 0.05); kit.ball(guitar, '#c98a4a', 0.09, -0.06, 0, 0, 0.075, 0.03); kit.box(guitar, '#6b4a35', 0.24, 0.025, 0.02, 0.12, 0, 0); hippie.position.set(-0.42, 0, 0.6); hippie.scale.setScalar(0.6); hippie.rotation.y = 0.3
    const guest = beast(kit, ey, '#5a4232', { leg: 0.5, thick: 0.19, neck: 0.26, legs: '#b8a68c' }); for (const s of [-1, 1]) kit.ball(guest.head, '#c9b48a', 0.12, 0.1, 0.4, s * 0.17, 0.03, 0.09); kit.ball(guest.head, '#4a352a', 0.05, 0.33, 0.24, 0, 0.055, 0.05)
    secret('goats', ey, {
      seconds: 10,
      idle(t) { herd.forEach(({ g, head }, i) => { g.position.set(spot2[i][0], 0, spot2[i][1]); g.rotation.set(0, spot2[i][2], 0); head.rotation.z = -0.9 * hold((t + i * 1.7) % 6, 1, 1.5, 4, 4.5) }); strum.rotation.x = -1.1 + 0.25 * Math.sin(t * 6); guest.g.visible = false; low.forEach((l) => l.scale.setScalar(1)) },
      cues: [[0.1, () => sound.tune('55:.5 62:.5 59:.5 62:.5 57:.5 62:.5 60:.5 62:.5 55:.5 62:.5 59:.5 62:.5 55:2', { bpm: 190, voice: 'wood', vol: 0.12 })], ...[0.9, 2.1, 5.9].map((s, i): Cue => [s, () => { sound.glide(520 + i * 60, 470 + i * 60, { dur: 0.13, type: 'sawtooth', vol: 0.05 }); sound.glide(500 + i * 60, 440 + i * 60, { dur: 0.3, type: 'sawtooth', vol: 0.05, delay: 0.16 }) }]), ...[2.4, 2.9, 3.4, 3.9, 4.4].map((s): Cue => [s, () => sound.hiss({ from: 1800, to: 900, dur: 0.15, vol: 0.1 })]), [6.8, () => sound.tune('43:.6 45:1', { bpm: 150, voice: 'brass', vol: 0.1 })]],
      play(t) {
        // Everything a goat can reach, a goat will eat. Then somebody with longer legs comes swimming.
        const up = hold(t, 1.4, 2.1, 5, 5.6), tree = V(0.42, 0, 0.12)
        herd.forEach(({ g, head, walk }, i) => { const a = [1.9, 0.55, 4.1, 2.95][i], by = V(tree.x + Math.cos(a) * 0.36, 0, tree.z + Math.sin(a) * 0.32), go = hold(t, 0.4, 1.4, 5.6, 6.8); g.position.set(lerp(spot2[i][0], by.x, go), 0.07 * up, lerp(spot2[i][1], by.z, go)); g.rotation.set(0, lerp(spot2[i][2], Math.atan2(-(tree.z - by.z), tree.x - by.x), hold(t, 0.4, 1.2, 6.2, 7)), 1.05 * up, 'YXZ'); walk(t * 14, go > 0 && go < 1 ? 0.6 : 0); head.rotation.z = -0.4 * up + 0.16 * up * Math.sin(t * 13 + i) })
        low.forEach((l, i) => { const k = 1 - part(t, 2.2 + i * 0.5, 2.8 + i * 0.5) + part(t, 9.2, 9.8); l.scale.setScalar(Math.max(0.01, Math.min(1, k))) })
        const come = ramp(t, 5.4, 7.3), gone = ramp(t, 9.1, 9.7); show(guest.g, t > 5 ? 1 - gone : 0, 0.72); guest.g.position.set(lerp(1.02, 0.86, come), -0.75 * (1 - ramp(come, 0.1, 0.46)), lerp(-1.75, 0.06, come)); guest.g.rotation.y = lerp(-1.65, -Math.PI - 0.1, ramp(t, 6.9, 7.5)); guest.walk(t * 9, come > 0 && come < 1 ? 0.4 : 0); guest.head.rotation.z = 0.35 * ramp(t, 7.2, 7.7) + 0.12 * Math.sin(t * 9) * ramp(t, 7.6, 8)
        strum.rotation.x = -1.1 + 0.35 * Math.sin(t * 12); hippie.rotation.z = 0.1 * Math.sin(t * 3.1)
      },
      focus: 0.06, look: [0.1, 0.85, 0], photo: 4,
    })

    // ---------- the valley with the other accent ----------
    const vale = site('settlers', 0.85); const farm = kit.group(vale, -0.55, 0, -0.35); farm.rotation.y = 0.3; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const l = kit.rod(farm, i % 2 ? '#7a5636' : '#6b4a2f', [-0.36, 0.06 + i * 0.09, s * 0.24], [0.36, 0.06 + i * 0.09, s * 0.24], 0.047); l.name = 'log'; kit.rod(farm, i % 2 ? '#6b4a2f' : '#7a5636', [s * 0.3, 0.1 + i * 0.09, -0.3], [s * 0.3, 0.1 + i * 0.09, 0.3], 0.047) }
    kit.box(farm, '#7a5636', 0.6, 0.36, 0.46, 0, 0, 0); for (const s of [-1, 1]) { const r = kit.box(farm, '#7d9a4c', 0.8, 0.07, 0.42, 0, 0.47, s * 0.17); r.rotation.x = s * 0.55 } kit.box(farm, '#3f2d24', 0.14, 0.26, 0.05, 0.05, 0, 0.27); kit.box(farm, kit.window, 0.1, 0.1, 0.05, -0.17, 0.16, 0.27); kit.box(farm, '#8d9198', 0.1, 0.3, 0.1, 0.2, 0.4, 0)
    for (let i = 0; i < 3; i++) kit.path(vale, '#8a6a48', [[0.25, -0.62 + i * 0.12], [0.95, -0.55 + i * 0.12]], 0.05, { y: 0.02 })
    const lane = new T.CatmullRomCurve3(TREK.map(([x, z]) => V(x / 0.85, 0, z / 0.85))), trek = kit.live(vale), family = [['#5a4a3a', '#6d4630'], ['#7a3f3a', '#c9a25a'], ['#4c6b66', '#c9a25a'], ['#a9803c', '#6d4630']].map(([c, h], i) => { const d = doll(kit, trek, c, { hair: h, hat: i ? undefined : '#3a3330', skirt: i === 1 || i === 3 ? '#4a4048' : undefined, scarf: i === 1 ? '#efe6d2' : undefined }); return d }), cow = beast(kit, trek, '#b4653a', { leg: 0.28, thick: 0.19, neck: 0.12 }), clockCase = kit.live(family[0], 0, 0.2, -0.17), sami = doll(kit, vale, '#1f5aa8', { hat: '#c8372d' }), local = doll(kit, vale, '#e9b23b', { hat: '#e9b23b' }), talk = [['#33638c', 1], ['#c8553d', -1], ['#c8553d', -1]].map(([c, s]) => { const b = kit.live(vale); kit.ball(b, '#ffffff', 0.24, 0, 0, 0, 0.17, 0.03); kit.cone(b, '#ffffff', 0.05, 0.14, (s as number) * 0.1, -0.26, 0, 4).rotation.x = Math.PI; for (let i = 0; i < 5; i++) kit.ball(b, c as string, 0.028, -0.14 + i * 0.07, (s as number) * 0.045 * (i - 2), 0.035); return b })
    kit.box(clockCase, '#7a4a2a', 0.13, 0.44, 0.09, 0, -0.1, 0); kit.ball(clockCase, '#f4ead0', 0.05, 0, 0.27, -0.03); sami.position.set(0.9, 0, -0.2); sami.scale.setScalar(0.56); sami.rotation.y = -0.9; const LANE = lane.getLength(), FAR = LANE - 0.46; local.position.set(0.8, 0, 0.48); local.scale.setScalar(0.6); local.rotation.y = -1.2
    secret('settlers', vale, {
      seconds: 10,
      idle() { trek.visible = false; talk.forEach((b) => (b.visible = false)); local.rotation.y = -1.2 },
      cues: [...Array.from({ length: 8 }, (_, i): Cue => [0.4 + i * 0.4, () => sound.note(i % 2 ? 45 : 48, { voice: 'wood', vol: 0.12, dur: 0.1 })]), [1.6, () => sound.note(88, { voice: 'bell', vol: 0.06 })], [4, () => sound.tune('72:.5 74:.5 76:.5 71:.5 67:1', { bpm: 210, voice: 'brass', vol: 0.09 })], [5.7, () => sound.tune('55:.5 57:.5 60:.5 64:.5 69:1', { bpm: 210, voice: 'organ', vol: 0.12 })], [7.4, () => sound.tune('55:.4 57:.4 60:.4 64:.4 69:.8 55:.4 57:.4 60:.4 64:.4 69:1', { bpm: 230, voice: 'organ', vol: 0.12 })], [8.6, () => sound.tune('43:1', { voice: 'brass', vol: 0.08 })]],
      play(t) {
        // He says hello, and every word goes down at the end. They say hello, and every word goes up. It never changed.
        const come = ramp(t, 0.1, 3.8), on = hold(t, 0.05, 0.4, 9.2, 9.7), step = come > 0 && come < 1, walk = (behind: number) => { const u = part(lerp(1.3, FAR, come) - behind, 0, LANE), p = lane.getPointAt(u), d = lane.getTangentAt(u); return new T.Vector4(p.x, 0, p.z, Math.atan2(d.x, d.z)) }; trek.visible = t > 0
        family.forEach((d, i) => { show(d, on, [0.64, 0.6, 0.44, 0.4][i]); const p = walk(i * 0.26); d.position.set(p.x, step ? 0.05 * Math.abs(Math.sin(t * 9 + i)) : 0.07 * Math.abs(Math.sin(t * 10 + i)) * (hold(t, 5.7, 5.9, 6.9, 7.1) + hold(t, 7.4, 7.6, 8.8, 9)), p.z + 0.05 * (i % 2)); d.rotation.y = lerp(p.w, 1, ramp(t, 3.8, 4.2)) })
        show(cow.g, on, 0.62); const q = walk(1.22); cow.g.position.set(q.x, 0, q.z); cow.g.rotation.y = q.w - Math.PI / 2; cow.walk(t * 9, step ? 0.4 : 0); cow.head.rotation.z = 0.15 * Math.sin(t * 2)
        const say = (b: T.Object3D, x: number, y: number, a: number, z: number) => { show(b, pop(part(t, a, a + 0.3)) * (1 - ramp(t, z, z + 0.25)), 1); b.position.set(x, y, 0.55) }; say(talk[0], 0.72, 0.8, 4, 5.4); say(talk[1], 0.16, 0.8, 5.7, 7); say(talk[2], 0, 0.82, 7.4, 9)
        local.rotation.y = -1.2 + 0.25 * Math.sin(t * 9) * hold(t, 4, 4.2, 5, 5.3)
      },
      focus: 0.062, look: [0, 0.8, 0.15], photo: 6.3,
    })

    // ---------- the blue lake ----------
    const tarn = site('lake', 0.82); kit.area(tarn, '#8d9198', [[-0.95, 0.1], [-0.5, -0.5], [0.4, -0.55], [0.95, 0], [0.55, 0.72], [-0.45, 0.75]], { h: 0.035 })
    const milk = new T.MeshStandardMaterial({ color: '#35b4d6', roughness: 0.25, emissive: '#0d6f9e', emissiveIntensity: 0.12 }), pond = kit.live(tarn); kit.area(pond, milk, [[-0.78, 0.12], [-0.4, -0.3], [0.35, -0.34], [0.78, 0.05], [0.42, 0.56], [-0.36, 0.6]], { h: 0.055 })
    peak(kit, tarn, -0.52, -0.62, 0.5, 1.0, 2, { tones: ['#80858f', '#6f7480', '#f7fafc'] }); peak(kit, tarn, 0.52, -0.62, 0.46, 0.85, 5, { tones: ['#80858f', '#6f7480', '#f7fafc'] })
    peak(kit, tarn, 0, -1.02, 0.5, 0.95, 8, { y: -0.12, tones: ['#6f7480', '#dfeaf0', '#f7fafc'] }); const ice = kit.live(tarn, 0, 0, -0.55); for (let i = 0; i < 6; i++) { const b = kit.box(ice, ['#e8f5fa', '#cfe9f3', '#dff0f6'][i % 3], 0.34 + i * 0.025, 0.13, 0.2, 0, 0.42 - i * 0.075, -0.18 + i * 0.09); b.rotation.x = 0.35; b.rotation.y = 0.1 * (dice(i, 2) - 0.5) } for (let i = 0; i < 6; i++) kit.ball(ice, '#6b6f78', 0.045, -0.2 + i * 0.08, 0.04, 0.33 + 0.03 * dice(i, 1))
    const dye = new T.Color('#35b4d6'), dull = new T.Color('#5d6d74'), bather = doll(kit, tarn, '#e9b23b', { hair: '#6d4630', hat: '#c8372d' }), arms = [-1, 1].map((s) => limb(kit, bather, '#e9b23b', s)); for (let i = 0; i < 7; i++) kit.ball(tarn, i % 2 ? '#9a9ea6' : '#82868f', 0.07, Math.cos(0.3 + i * 0.4) * 0.84, 0.03, 0.12 + Math.sin(0.3 + i * 0.4) * 0.62)
    secret('bluelake', tarn, {
      seconds: 10,
      idle() { bather.position.set(0.72, 0.05, 0.5); bather.rotation.set(0, -2.2, 0); bather.scale.setScalar(0.55) },
      cues: [...[0.4, 1.3, 2.2, 3.1].map((s, i): Cue => [s, () => { sound.glide(60 + i * 6, 44, { dur: 0.7, type: 'sawtooth', vol: 0.07 }); sparks.burst(tarn.localToWorld(V(0, 0.12, -0.15)), { n: 14, colors: ['#cfd6da', '#eef3f5'], up: 0.6, speed: 0.8 }) }]), [3.6, () => sound.tune('72:.5 76:.5 79:.5 83:.5 86:2', { bpm: 200, voice: 'glass', vol: 0.12 })], [6.1, () => splash(tarn.localToWorld(V(0.1, 0.15, 0.2)), 40)], [6.6, () => sound.glide(700, 1500, { dur: 0.3, vol: 0.1 })], [7.2, () => sound.tune('84:.25 84:.25 84:.25 84:.25', { bpm: 260, voice: 'wood', vol: 0.12 })]],
      play(t) {
        // The ice pushes and grinds, the grey water turns blue. How cold can it be?
        const grind = hold(t, 0.2, 0.6, 3.4, 4), k = ramp(t, 1.4, 5); ice.position.z = -0.55 + 0.1 * grind * (0.5 + 0.5 * Math.sin(t * 7)); milk.color.copy(dye).lerp(dull, t > 0 ? (1 - k) * ramp(t, 0, 0.4) : 0); milk.emissiveIntensity = t > 0 ? 0.12 * k : 0.12
        const leap = part(t, 5.3, 6.1), back = part(t, 6.5, 7), shiver = t > 7 && t < 9.6 ? 0.03 * Math.sin(t * 50) : 0, bank = V(0.72, 0.05, 0.5), deep = V(0.1, -0.12, 0.2)
        bather.position.copy(leap < 1 ? bank.clone().lerp(deep, leap) : deep.clone().lerp(bank, back)); bather.position.y += 0.6 * 4 * leap * (1 - leap) + 0.5 * 4 * back * (1 - back); bather.position.x += shiver; bather.scale.setScalar(0.55); bather.rotation.set(leap > 0 && leap < 1 ? leap * TAU : 0, -2.2 + 2.4 * ramp(t, 7, 7.3) * (1 - ramp(t, 9.5, 9.9)), 0, 'YXZ'); arms.forEach((a, i) => (a.rotation.x = -2.6 * hold(t, 4.9, 5.3, 6, 6.4) - 1.2 * hold(t, 7, 7.3, 9.3, 9.7) + (i ? 1 : -1) * shiver * 4))
      },
      focus: 0.062, look: [0, 0.85, 0], photo: 5.2,
    })

    // ---------- everyday life ----------
    // The ferry over the Lyngenfjord, the coastal steamer, boats that fish, an eagle, and the reindeer on their way to the winter pastures.
    const [fx, fz, gx, gz] = FERRY, ferry = vehicles.carFerry(kit, kit.live(root), 'torghatten', 0.42), liner = kit.boat(root, 0, 0, { len: 1.25, color: '#22283a' })
    for (const s of [0, 1]) { const q = kit.live(root, s ? gx - 0.4 : fx + 0.4, 0, s ? gz + 0.275 : fz - 0.275); q.rotation.y = Math.atan2(-(gz - fz), gx - fx); kit.box(q, '#8f8a83', 0.36, 0.2, 0.2, 0, -0.14, 0) }
    kit.box(liner, '#c8372d', 0.95, 0.05, 0.36, -0.08, 0.14, 0); kit.box(liner, '#ffffff', 0.7, 0.18, 0.28, -0.12, 0.2, 0); kit.box(liner, kit.window, 0.71, 0.05, 0.285, -0.12, 0.28, 0); kit.disk(liner, '#c8372d', 0.07, 0.17, -0.18, 0.38, 0, 0.06, 10)
    const fairway = new T.CatmullRomCurve3([[17.6, 12.2], [14, 12.9], [9.5, 12.9], [4.5, 13.5], [0.5, 14.5], [-2.2, 15.6], [-2.9, 16.5], [-2, 17.2], [2.5, 17], [8, 16.4], [13, 14.9], [16.8, 13.6], [18.1, 12.9]].map(([x, z]) => V(x, 0, z)), true), smack = rowboat(kit, root, '#c8372d', 0.6), smack2 = kit.boat(root, 0, 0, { len: 0.6, color: '#e9b23b' })
    const eagle = kit.gull(root, 0, 0, 0, 1.7, '#6b5038'), deer = kit.live(root), does = Array.from({ length: 9 }, (_, i) => {
      const d = kit.live(deer), c = ['#a89a88', '#8a7a68', '#c4b8a6'][i % 3]; kit.ball(d, c, 0.12, 0, 0.17, 0, 0.065, 0.055); kit.ball(d, c, 0.05, 0.13, 0.24, 0, 0.04, 0.035); for (const s of [-1, 1]) kit.rod(d, '#5a4a3a', [0.12, 0.27, s * 0.02], [0.05, 0.38, s * 0.06], 0.008)
      return { d, legs: [-1, 1].map((k) => { const l = kit.live(d, 0, 0.15, 0); for (const s of [-1, 1]) { const g = kit.live(d, 0.075 * s, 0.15, 0.03 * s * k); kit.rod(g, '#6a5a4a', [0, 0, 0], [0, -0.15, 0], 0.012); l.add(g); g.position.set(0.075 * s, 0, 0.03 * s * k) } return l.children }) }
    })
    const tread = (a: number, i: number) => { const x = -16.45 + Math.cos(a) * (0.95 + 0.25 * dice(i, 2)), z = -8.7 + Math.sin(a) * (0.7 + 0.2 * dice(i, 3)); return V(x, skin(x, z), z) }
    every((t) => {
      const k = 0.5 - 0.5 * Math.cos(t * 0.16); ferry.position.set(lerp(fx, gx, k), 0, lerp(fz, gz, k)); ferry.rotation.y = Math.atan2(-(gz - fz), gx - fx)
      const u = (t * 0.0065) % 1, d = fairway.getTangentAt(u); liner.position.copy(fairway.getPointAt(u)); liner.rotation.y = Math.atan2(-d.z, d.x)
      smack.position.set(6 + 0.2 * Math.sin(t * 0.3), 0.01 * Math.sin(t * 2), 11.6); smack.rotation.set(0.06 * Math.sin(t * 1.4), 0.6, 0); smack2.position.set(8.3 + 1.2 * Math.cos(t * 0.1), 0, 14.7 + 0.7 * Math.sin(t * 0.1)); smack2.rotation.y = Math.atan2(-0.7 * Math.cos(t * 0.1), -1.2 * Math.sin(t * 0.1))
      // The whale of the finale needs the open sea for itself, until nobody has said so for a few frames.
      const whale = (alps.userData.whale = Math.max(0, (alps.userData.whale ?? 0) - 1)) > 0; for (const o of [liner, smack, smack2]) o.visible = !whale
      eagle.position.set(5 + 3 * Math.cos(t * 0.2), 3 + 0.3 * Math.sin(t * 0.5), 8 + 1.8 * Math.sin(t * 0.2)); eagle.rotation.set(0.2, -t * 0.2 - Math.PI / 2, 0, 'YXZ'); eagle.flap(Math.sin(t * 0.7) > 0.4 ? t * 7 : 0)
      does.forEach(({ d: o, legs }, i) => { const a = t * 0.12 - i * 0.43 - 0.1 * dice(i), p = tread(a, i), q = tread(a + 0.1, i), b = tread(a - 0.1, i); o.position.copy(p).setY((p.y + q.y + b.y) / 3 + 0.01); o.rotation.set(0, Math.atan2(b.z - q.z, q.x - b.x), Math.atan2(q.y - b.y, Math.hypot(q.x - b.x, q.z - b.z)), 'YXZ'); legs.forEach((pair, k) => pair.forEach((l) => (l.rotation.z = 0.45 * Math.sin(t * 5 + i + k * Math.PI)))) })
    })
  },
})
