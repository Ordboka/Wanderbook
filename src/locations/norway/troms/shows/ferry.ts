import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, crowd, follow, ground, mould, pen } from '@/engine/stagecraft'
import { bedding, clear, county, hand, reachOf, repaint } from '../stage'

export const title = 'Is there no boat?'

export default defineFinale({
  text: 'Reindeer are excellent swimmers, but some of their summer pastures in Troms and Finnmark lie on islands. So every year herders take about 10,000 of them across in old landing craft from the Norwegian navy. Nobody checks the tickets.',
  source: 'https://www.thelocal.com/20140509/video-reindeers-take-boat-to-summer-island-home',

  // The herds come down from the mountains through every valley at once, over the hills, across the fjords and out to sea, where they swim the name. The R has only one leg. The one who should have been there stands on the shore, has put one hoof in the water, and waits for the boat.
  show(stage) {
    const { kit, root, sound, sparks } = stage, SWIM = 5.6, WRITTEN = 9.3, DIP = 10.5, BOARD = 11.9, SAIL = 12.5, MOOR = 15.6, DROP = 16.3, SPLASH = 17.05, END = 19.4
    clear(stage, [-6, 10.4, 13.4, 18.7]); const land = county(stage), wet = (x: number, z: number) => land.ground(x, z) < 0.03

    // ---------- five valleys, five herds, one letter each ----------
    const name = ground(stage, 'TROMS', { at: [5.6, 0.04, 14.05], wide: 11.8 }), S = name.size, LEG = 3, GAP = 0.33, BEACH = 1.15
    const ROUTES: P2[][] = [[[-10.6, -6.4], [-8.8, -3.4], [-6.6, 0.6], [-5.4, 4.6], [-2.2, 8], [-1.4, 11.4]], [[-3.6, -7.2], [-2.6, -3.4], [-1.6, 1], [-0.6, 5.4], [0.9, 9], [2.2, 11.4]], [[1, -8.4], [0.2, -4.8], [0.4, 0.6], [1.8, 5.4], [3.2, 9.4], [4.6, 11.6]], [[8.6, -7.4], [8.6, -4.6], [8.1, -1.4], [6.2, 2.4], [5.2, 6.4], [5.6, 10.4]], [[13.4, -4.6], [12.2, -1.8], [10.9, 2], [10.2, 5.6], [10.6, 9.4], [12, 11.8]]]
    const foam = new T.MeshBasicMaterial({ color: '#e4f6fb', transparent: true, opacity: 0.9 })
    const herds = ROUTES.map((stops, l) => {
      const strokes = name.strokes.filter((s, i) => s.letter === l && i !== LEG), p = pen(strokes, 0), a = p.at(0), from = name.put(a.x, a.y), way = new T.CatmullRomCurve3([...stops.map(([x, z]) => V(x, 0, z)), from], false, 'centripetal'), long = way.getLength(), slots: number[] = []
      strokes.forEach((s, i) => { const n = Math.max(2, Math.round((s.long * S) / GAP)); for (let k = 0; k < n; k++) slots.push(long + (p.starts[i] + (s.long * (k + 0.5)) / n) * S) })
      const full = long + p.long * S; slots.reverse()
      return { slots, long, full, way, p, wake: band(name.group, strokes, p.starts, foam, { half: 0.075, z: 0.002 }), at(d: number, out: T.Vector3) { if (d < long) return way.getPointAt(Math.min(1, Math.max(0, d / long)), out); const q = p.at((d - long) / S, out); return name.put(q.x, q.y, 0, out) } }
    })
    const near = reachOf(herds.flatMap(({ way }) => way.getSpacedPoints(130).map((p): [number, number] => [p.x, p.z]))), soft = bedding(land.ground, near, 0.8, 0.25, 0.75), u = repaint(stage, land, 'troms ferry', { bed: soft.bed }); land.aside((x, z) => near(x, z) < 0.34)

    const deer = (g: T.Object3D, legs = true) => {
      kit.ball(g, '#ffffff', 0.12, 0, 0.17, 0, 0.065, 0.058); kit.ball(g, '#f3e9da', 0.07, 0.08, 0.17, 0, 0.07, 0.055); kit.rod(g, '#f3e9da', [0.09, 0.18, 0], [0.155, 0.26, 0], 0.032); kit.ball(g, '#cdbba6', 0.05, 0.185, 0.27, 0, 0.034, 0.03); kit.ball(g, '#4a3a30', 0.014, 0.232, 0.265, 0); kit.ball(g, '#ffffff', 0.03, -0.12, 0.19, 0)
      for (const s of [-1, 1]) { kit.tube(g, '#6a5240', [[0.155, 0.29, s * 0.02], [0.1, 0.37, s * 0.075], [0.13, 0.46, s * 0.085], [0.18, 0.5, s * 0.06]], 0.01); kit.rod(g, '#6a5240', [0.108, 0.38, s * 0.076], [0.17, 0.4, s * 0.075], 0.008); if (legs) for (const x of [-0.075, 0.08]) kit.rod(g, '#8a7462', [x, 0.14, s * 0.035], [x + (x > 0 ? 0.03 : -0.03), 0, s * 0.035], 0.014) }
    }
    const all = herds.flatMap((h, l) => h.slots.map((to, i) => ({ h, l, to, i, side: 0.3 * (dice(i, l) - 0.5) }))), herd = crowd(root, mould(deer), all.length), rings = crowd(root, mould((g) => { kit.disk(g, '#ffffff', 0.15, 0.004, 0, 0, 0, 0.15, 12) }), all.length, foam), COAT = ['#bfa58c', '#a08468', '#dccdb9', '#cdb79e', '#f4eee2']
    herd.mesh.castShadow = true; all.forEach((_, i) => herd.tint(i, COAT[Math.floor(dice(i, 9) * 5)]))
    const SIZE = 1.35, START = 0.2, head = (h: (typeof herds)[number], t: number) => { const a = part(t, START, SWIM), b = part(t, SWIM, WRITTEN); return t < SWIM ? lerp(2.2, h.long, 0.35 * a * a + 0.65 * a) : h.long + (h.full - h.long) * b }

    // ---------- the one who waits, and the boat ----------
    const SHORE = (() => { let z = 12.6; while (z > 6 && wet(BEACH, z)) z -= 0.02; return V(BEACH, Math.max(0.03, land.ground(BEACH, z - 0.14)), z - 0.14) })(), calf = kit.live(root), hoof = kit.live(calf, 0.09, 0.16, 0.035); deer(calf, false); for (const [x, s] of [[-0.075, -1], [-0.075, 1], [0.08, -1]]) kit.rod(calf, '#8a7462', [x, 0.14, s * 0.035], [x, 0, s * 0.035], 0.015); kit.rod(hoof, '#8a7462', [0, 0, 0], [0, -0.16, 0], 0.015); kit.ball(hoof, '#4a3a30', 0.018, 0, -0.155, 0)
    for (const s of [-1, 1]) { kit.ball(calf, '#ffffff', 0.016, 0.19, 0.29, s * 0.022); kit.ball(calf, '#1b1720', 0.009, 0.2, 0.292, s * 0.03) }
    const leg = name.strokes[LEG], wake = band(name.group, [{ ...leg, at: (k) => leg.at(1 - k), way: (k) => leg.way(1 - k).negate() }], [0], foam, { half: 0.07, z: 0.002 }), top = name.put(leg.at(0).x, leg.at(0).y), low = name.put(leg.at(1).x, leg.at(1).y), up = top.clone().sub(low).normalize(), BERTH = top.clone().addScaledVector(up, -0.42)
    const boat = kit.live(root), GREY = '#7f8c94', L = 1.05, W = 0.42; kit.area(boat, GREY, [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]], { y: -0.06, h: 0.15, soft: false }); kit.box(boat, '#59646c', L * 0.94, 0.012, W * 0.86, 0, 0.09, 0); for (const s of [-1, 1]) { kit.box(boat, GREY, L, 0.13, 0.03, 0, 0.09, s * (W / 2 - 0.015)); kit.box(boat, '#c9d0d4', L, 0.018, 0.034, 0, 0.21, s * (W / 2 - 0.015)); for (let i = 0; i < 4; i++) kit.disk(boat, '#22262e', 0.035, 0.03, -0.3 + i * 0.19, 0.1, s * (W / 2 + 0.012)).rotation.x = Math.PI / 2 }
    kit.box(boat, GREY, 0.2, 0.3, W * 0.8, -0.4, 0.09, 0); kit.box(boat, '#cfd6da', 0.24, 0.02, W * 0.86, -0.4, 0.52, 0); for (const s of [-1, 1]) kit.rod(boat, '#cfd6da', [-0.31, 0.38, s * 0.15], [-0.31, 0.52, s * 0.15], 0.01); kit.rod(boat, '#cfd6da', [-0.5, 0.53, 0], [-0.5, 0.75, 0], 0.008)
    const ramp3 = kit.live(boat, L / 2, 0.08, 0); kit.box(ramp3, GREY, 0.025, 0.24, W * 0.96, 0, 0, 0); for (let i = 0; i < 3; i++) kit.box(ramp3, '#59646c', 0.012, 0.012, W * 0.9, -0.016, 0.05 + i * 0.07, 0)
    const skipper = hand(kit, boat, '#f07a2a', { hat: '#2b3142', trousers: '#2b3142' }, 0.52); skipper.g.position.set(-0.27, 0.1, 0); skipper.g.rotation.y = Math.PI / 2
    // Out from behind the headland to the shore, round the T, and up to where a leg is missing.
    const PICK = V(SHORE.x - 0.1, 0, SHORE.z + 0.8), course = new T.CatmullRomCurve3([PICK, V(-0.6, 0, SHORE.z + 0.9), V(-1.7, 0, 13.6), V(-0.4, 0, 16), V(2, 0, 16.7), V(low.x + 0.25, 0, 16.4), low.clone(), BERTH].map((v) => v.setY(0)), false, 'centripetal'), from = V(-3.2, 0, 13.2), legAt = (() => { let k = 0.6; while (k < 1 && course.getPointAt(k).distanceTo(low) > 0.12) k += 0.004; return k })()
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), b = V(), hooves = (t: number, v: number): Cue => [t, () => sound.note(41 + Math.floor(dice(t * 9) * 5), { voice: 'wood', dur: 0.05, vol: v })], moo = (t: number, n = 1): Cue => [t, () => { for (let i = 0; i < n; i++) sound.glide(150 - i * 14, 115 - i * 14, { dur: 0.2, type: 'sawtooth', vol: 0.05, delay: i * 0.24 }) }]
    const spot = V(), mid: [number, number, number] = [5.5, 0, 10.4], shore3: [number, number, number] = [SHORE.x, 0.25, SHORE.z + 0.25], bow = BERTH.clone().addScaledVector(up, 0.9)
    return {
      seconds: END,
      cues: [
        ...Array.from({ length: 62 }, (_, i) => hooves(0.15 + i * 0.075 + 0.03 * dice(i), 0.05 + 0.09 * Math.min(1, i / 20))), moo(0.4), moo(2.2, 2), chord(sound, 0.3, [43, 50, 55], { dur: 2.6, vol: 0.035 }), chord(sound, 3, [48, 55, 60], { dur: 2.6, vol: 0.04 }),
        ...[1.4, 2.6, 3.4, 4.3].map((t): Cue => [t, () => sound.hiss({ from: 1500, to: 500, dur: 0.6, vol: 0.08 })]), ...herds.map((h, l): Cue => [SWIM - 0.9 + l * 0.12, () => { sound.hiss({ from: 1900, to: 400, dur: 0.6, vol: 0.12 }); sparks.burst(h.way.getPointAt(0.86).setY(0.1), { n: 16, colors: ['#ffffff', '#cfe6f2'], up: 1.2, speed: 1, size: 0.05 }) }]),
        // A tune for people with cold feet, made up for this.
        [SWIM, () => sound.tune('67:.5 71:.5 74:1 72:.5 71:.5 69:1 71:.5 72:.5 74:.5 79:.5 76:1 74:1 72:.5 71:.5 69:.5 66:.5 67:2', { bpm: 196, voice: 'organ', vol: 0.055 })], ...beat(SWIM, 0.31, 12, (i) => { sound.note([43, 50, 47, 50][i % 4], { voice: 'wood', dur: 0.14, vol: 0.11 }); sound.hiss({ from: 700, to: 1100, dur: 0.25, vol: 0.05 }) }),
        [WRITTEN + 0.1, () => { sound.tune('67:.5 71:.5 74:.5', { bpm: 230, voice: 'brass', vol: 0.06 }) }], [WRITTEN + 0.75, () => sound.note(66, { voice: 'brass', dur: 0.5, vol: 0.05 })],
        [DIP, () => { sound.note(84, { voice: 'glass', dur: 0.15, vol: 0.12 }); sparks.burst(SHORE.clone().add(V(0.12, 0.05, 0.2)), { n: 5, colors: ['#ffffff'], up: 0.4, speed: 0.3, size: 0.02 }) }], [DIP + 0.18, () => sound.tune('88:.2 87:.2 88:.2 87:.2', { bpm: 260, voice: 'wood', vol: 0.09 })], [BOARD - 0.6, () => { [50, 57].forEach((n) => sound.note(n, { voice: 'brass', dur: 0.45, vol: 0.09 })) }], ...[0, 0.12, 0.24, 0.36].map((d) => hooves(BOARD + 0.12 + d, 0.18)),
        ...beat(SAIL, 0.16, 19, (i) => sound.note(i % 2 ? 36 : 38, { voice: 'wood', dur: 0.07, vol: 0.12 })), [SAIL + 0.2, () => sound.tune('74:1 79:1 78:.5 76:.5 74:1 76:.5 78:.5 79:1.5', { bpm: 150, voice: 'glass', vol: 0.08 })], chord(sound, MOOR, [43, 50, 55, 59, 62, 67], { dur: 1, vol: 0.05 }), [MOOR, () => sound.tune('79:.5 83:.5 86:1', { bpm: 230, voice: 'bell', vol: 0.09 })],
        [DROP, () => sound.glide(900, 300, { dur: 0.3, type: 'sawtooth', vol: 0.05 })], [DROP + 0.3, () => { sound.note(38, { voice: 'wood', dur: 0.25, vol: 0.28 }); sound.glide(700, 260, { dur: 0.45, vol: 0.09 }) }],
        [SPLASH, () => { sound.hiss({ from: 1700, to: 300, dur: 0.8, vol: 0.26 }); sparks.burst(spot.copy(bow).setY(0.1), { n: 46, colors: ['#ffffff', '#cfe6f2'], up: 2, speed: 1, gravity: 4, size: 0.05 }) }], moo(SPLASH + 0.75, 2), [SPLASH + 1.1, () => sound.tune('67:.5 71:.5 74:.5 79:1.5', { bpm: 240, voice: 'brass', vol: 0.07 })],
      ],
      shots: [...follow((t) => herds[3].at(Math.max(0, head(herds[3], t) - 1.6), V()).setY(0.6), 0, 3.4, (t) => ({ turn: lerp(10, 2, t / 3.4), pitch: lerp(33, 37, t / 3.4), near: lerp(0.15, 0.27, ramp(t, 0.6, 3.4)), off: [lerp(0, -1, t / 3.4), 0, 0] })), { at: SWIM + 0.8, turn: 0, pitch: 43, near: 0.46, target: mid }, { at: WRITTEN + 0.5, turn: 0, pitch: 44, near: 0.46, target: mid }, { at: DIP - 0.15, turn: -14, pitch: 24, near: 0.09, target: shore3 }, { at: BOARD + 0.4, turn: -12, pitch: 25, near: 0.095, target: shore3 }, { at: SAIL + 1.4, turn: 0, pitch: 43, near: 0.45, target: mid }, { at: MOOR, turn: 0, pitch: 43, near: 0.44, target: mid }, { at: DROP + 0.05, turn: 16, pitch: 40, near: 0.1, target: [BERTH.x - 0.1, 0.1, BERTH.z - 0.4] }, { at: SPLASH + 0.75, turn: 14, pitch: 40, near: 0.1, target: [BERTH.x - 0.1, 0.1, BERTH.z - 0.4] }, { at: SPLASH + 1.6, turn: 0, pitch: 44, near: 0.45, target: mid }, { at: END, turn: 0, pitch: 44, near: 0.46, target: mid }],
      light: (t) => ({ night: 0, sky: ['#6f9fd6', '#ffd9a8'], sun: '#ffdfae', much: 0.8 * hold(t, 0, 1.2, END - 0.9, END) }),
      play(t) {
        u.there.value = hold(t, 0, 0.3, END - 0.3, END); u.apart.value = u.there.value; const joy = hold(t, SPLASH + 0.9, SPLASH + 1.1, END, END + 1)
        herds.forEach((h) => h.wake.shown(t < SWIM ? -1 : (head(h, t) - h.long) / S))
        all.forEach(({ h, to, i, side, l }, n) => {
          const far = head(h, t), d = Math.min(to, far - i * GAP * 0.98), show = d > 0 ? 1 : 0; h.at(Math.max(0, d), p); h.at(Math.max(0, d) - 0.12, a); h.at(Math.max(0, d) + 0.12, b); b.sub(a)
          const off = side * (1 - part(d, h.long - 1.5, h.long)), len = Math.max(1e-4, Math.hypot(b.x, b.z)); p.x += (-b.z / len) * off; p.z += (b.x / len) * off
          const y = soft.floor(p.x, p.z), ya = soft.floor(p.x - (b.x / len) * 0.16, p.z - (b.z / len) * 0.16), yb = soft.floor(p.x + (b.x / len) * 0.16, p.z + (b.z / len) * 0.16), swims = y < 0.03, run = d < to - 0.02 ? 1 : 0, k = t * 15 + i * 2.1 + l
          p.y = swims ? -0.17 + 0.012 * Math.sin(t * 5 + i) + 0.05 * joy * Math.abs(Math.sin(t * 9 + i)) : Math.max(y, (ya + yb) / 2) + 0.07 * Math.abs(Math.sin(k)) * run
          q.setFromEuler(e.set(0, Math.atan2(-b.z, b.x), (swims ? 0.1 : Math.atan2(yb - ya, 0.32) * 0.8) + (swims ? 0.03 : 0.16) * Math.cos(k) * run, 'YXZ')); herd.put(n, p, q, SIZE * show); p.y = 0.045; rings.put(n, p, q.setFromEuler(e.set(0, Math.atan2(-b.z, b.x), 0)), swims ? show * (1.1 + 0.15 * Math.sin(t * 6 + i)) : 0)
        }); herd.send(); rings.send()

        // ---------- the boat ----------
        const come = ramp(t, WRITTEN + 0.9, BOARD - 0.1), k = ramp(t, SAIL, MOOR) * 0.55 + part(t, SAIL, MOOR) * 0.45
        course.getPointAt(k, p); if (t < SAIL) p.lerpVectors(from, PICK, come); boat.visible = t > WRITTEN + 0.8
        const pickYaw = Math.atan2(-(SHORE.z - PICK.z), SHORE.x - PICK.x), arrive = Math.atan2(-(PICK.z - from.z), PICK.x - from.x), tail = course.getTangentAt(Math.min(1, Math.max(0, k))), yaw = Math.atan2(-tail.z, tail.x), berth = Math.atan2(-up.z, up.x)
        const near2 = (u2: number, v: number, m: number) => u2 + Math.atan2(Math.sin(v - u2), Math.cos(v - u2)) * m
        boat.position.copy(p).setY(0.03 + 0.012 * Math.sin(t * 2.6)); boat.rotation.set(0.02 * Math.sin(t * 2), t < SAIL ? near2(arrive, pickYaw, ramp(t, BOARD - 0.9, BOARD - 0.1)) : near2(near2(pickYaw, yaw, ramp(t, SAIL, SAIL + 0.7)), berth, ramp(k, 0.93, 1)), 0.05 * boing(t, DROP + 0.3, 14, 4) - 0.03 * hold(t, SAIL, SAIL + 0.4, MOOR - 0.3, MOOR), 'YXZ')
        wake.shown(k > legAt ? part(k, legAt, 1) * leg.long : -1)
        ramp3.rotation.z = -1.75 * (hold(t, BOARD - 0.35, BOARD - 0.05, SAIL - 0.2, SAIL + 0.1) + ramp(t, DROP, DROP + 0.3) ** 2)
        skipper.arms.forEach((m, i) => m.rotation.set(-1.1 - 1.4 * (i ? hold(t, BOARD - 0.8, BOARD - 0.6, BOARD, BOARD + 0.3) : 0) - 1.6 * hold(t, DROP + 0.35, DROP + 0.5, SPLASH + 1.2, SPLASH + 1.6), 0, (i ? 0.3 * Math.sin(t * 13) : 0) * hold(t, BOARD - 0.8, BOARD - 0.6, BOARD, BOARD + 0.3)))

        // ---------- and its only passenger ----------
        const dip = hold(t, DIP - 0.3, DIP, DIP + 0.02, DIP + 0.16), brr = hold(t, DIP + 0.16, DIP + 0.24, DIP + 0.75, DIP + 0.95), on = ramp(t, BOARD, BOARD + 0.55), slide = part(t, DROP + 0.32, SPLASH), swim = ramp(t, SPLASH + 0.3, SPLASH + 0.7), aboard = boat.localToWorld(a.set(lerp(0.17, 0.5, slide), 0.105, 0))
        calf.visible = true; calf.scale.setScalar(SIZE); hoof.rotation.z = 0.9 * dip - 0.5 * brr + 0.3 * brr * Math.sin(t * 40)
        const facing = Math.atan2(-(PICK.z - SHORE.z), PICK.x - SHORE.x)
        if (t < BOARD) { calf.position.copy(SHORE); calf.rotation.set(0.12 * brr * Math.sin(t * 46), -0.95 + (facing + 0.95) * ramp(t, DIP + 0.9, BOARD - 0.4), -0.14 * dip, 'YXZ'); calf.position.x += 0.012 * brr * Math.sin(t * 50) }
        else if (slide <= 0) { calf.position.lerpVectors(SHORE, aboard, on); calf.position.y += 0.1 * Math.abs(Math.sin(on * Math.PI * 2)); calf.rotation.set(0, near2(facing, boat.rotation.y, ramp(t, SAIL, SAIL + 0.6)), 0, 'YXZ') }
        else if (slide < 1) { calf.position.copy(aboard).addScaledVector(up, 0.42 * slide * slide); calf.position.y = lerp(0.135, -0.1, slide ** 2); calf.rotation.set(0, boat.rotation.y, -0.42 * Math.min(1, slide * 3), 'YXZ') }
        else { calf.position.copy(bow).setY(lerp(-0.62, -0.16, swim) + 0.05 * hop(swim, 0.4, 1) + 0.012 * Math.sin(t * 5) + 0.05 * joy * Math.abs(Math.sin(t * 9))); calf.rotation.set(0.1 * Math.sin(t * 30) * hold(t, SPLASH + 0.6, SPLASH + 0.7, SPLASH + 0.9, SPLASH + 1.1), berth + 0.6 * swim, 0.1, 'YXZ') }
      },
    }
  },
})
