import * as T from 'three'
import { hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, follow, mould, onLand, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../shared'
import { nearest } from '../../land'
import { ground } from '../ground'
import { kirunaChurch, trailers } from '../models'
import { HOUSE, county, floor, hush, lay, reach, repaint, ribbon, spread, track } from '../stage'

export const title = 'The church goes for a drive'
const AT: [number, number] = [-9.1, 12.4], YAW = -35, WIDE = 13.4

export default defineFinale({
  text: 'In 2001 the people of Sweden were asked for their favourite building from before 1950. They could have taken a castle or a cathedral. They chose the wooden church of Kiruna, which borrows its shape from the huts of the Sámi and the stave churches of Norway.',
  source: 'https://en.wikipedia.org/wiki/Kiruna_Church',

  // The man with the joystick puts it down for a cup of coffee, and a girl picks it up. The real church leaves the real Kiruna, takes the E10 and the E45 through the whole county and turns right at Arvidsjaur, and its wheels write the name on the pale land beyond the border. The bell tower was forgotten. It comes after, on foot, and finds that the second half has been left for it.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage, GO = 2.5, WRITE = 7, HALF = 9.6, DONE = 13, HOME = 14.7, END = 18.8, SC = 0.66
    hush(stage); const land = ground(), S0 = land.spot('church')
    // Only the church itself leaves. The mine and the town hall stay.
    const site = target('church'), real = site.children.find((o) => !(o instanceof T.Mesh) && o.visible && o.position.x > 0.3); if (real) away(root, real)
    const up = (x: number, z: number) => floor(x, z) + 0.05, name = onLand(stage, 'NORRBOTTEN', up, { at: AT, wide: WIDE, yaw: YAW }), S = name.size, rad = (YAW * Math.PI) / 180, FACE = rad

    // ---------- the way there ----------
    const e10 = land.way('e10'), e45 = land.way('e45'), r95 = land.way('r95'), part2 = (w: typeof e10, a: number, b: number) => { const n = Math.round(Math.abs(b - a) / 0.1); return Array.from({ length: n + 1 }, (_, i) => { const p = w.at(lerp(a, b, i / n)); return V(p.x, Math.max(p.y + 0.045, floor(p.x, p.z) + 0.04), p.z) }) }
    const cross = nearest(e10, { x: 0.55, z: -1.5 }), cross2 = nearest(e45, e10.at(cross)), arv = nearest(e45, { x: -3.9, z: 9.2 }), arv2 = nearest(r95, e45.at(arv + 1.8)), west = nearest(r95, { x: -12.6, z: 5.2 }), on = nearest(e10, { x: -0.5, z: -7.2 }), START = V(S0.x + 0.6, S0.y + 0.03, S0.z - 0.02), pts: T.Vector3[] = [], join = (list: T.Vector3[]) => { const a = pts[pts.length - 1]; if (a) { const d = a.distanceTo(list[0]); for (let i = 1; i * 0.1 < d; i++) pts.push(V().lerpVectors(a, list[0], (i * 0.1) / d)) } pts.push(...list) }
    const letters = (from: number, to: number) => name.strokes.filter((s) => s.letter >= from && s.letter <= to), first = (s: Stroke[]) => { const p = s[0].at(0); return name.put(p.x, p.y) }, N1 = letters(0, 3), N2 = letters(4, 9), a1 = first(N1), a2 = first(N2)
    join([START, V(START.x + 0.7, START.y, START.z)]); join(part2(e10, on, cross)); join(part2(e45, cross2, arv + 1.2)); join(part2(r95, arv2, west))
    const smooth = (p: T.Vector3[]) => { let q = p; for (let n = 0; n < 5; n++) q = q.map((v, i) => (i && i < q.length - 1 ? V().addVectors(q[i - 1], q[i + 1]).multiplyScalar(0.25).addScaledVector(v, 0.5) : v)); return q }
    const edge = pts[pts.length - 1], shared = pts.length, one = lay([[edge.x, edge.z], [-14.2, 6.2], [-14.9, 7.8], [a1.x - 0.1, a1.z + 0.35], [a1.x, a1.z]], up).slice(1)
    const write = (strokes: Stroke[], into: T.Vector3[]) => { const line = pen(strokes, 0.28), hid: boolean[] = []; for (let d = 0.04; d < line.long; d += 0.04) { const p = line.at(d); into.push(name.put(p.x, p.y, p.z)); hid.push(!line.down(d)) } return hid }
    const mine = smooth([...pts, ...one]), n1 = mine.length, h1 = write(N1, mine), last1 = mine[mine.length - 1], REST = name.put(name.wide / 2 + 0.42, -0.32); const REST2 = name.put(name.wide / 2 + 0.95, -0.2)
    // The church takes four letters and then goes round behind the others, to where the story ends.
    const over = [0.1, 1.2, 2.6, 4].map((k) => { const p = name.put(lerp(N1[N1.length - 1].at(1).x, name.wide / 2 + 0.3, k / 4), -0.95); return [p.x, p.z] as [number, number] }); mine.push(...lay([[last1.x, last1.z], ...over, [REST.x, REST.z]], up).slice(1))
    const theirs = smooth([...pts, ...one]).map((p) => p.clone()), dip = name.put(-name.wide / 2 - 0.1, 0.95), top = name.put(N2[0].at(0).x - 0.35, 0.95); theirs.splice(shared); theirs.push(...lay([[edge.x, edge.z], [-14, 6.3], [dip.x, dip.z], [top.x, top.z], [a2.x, a2.z]], up).slice(1)); const n2 = theirs.length, h2 = write(N2, theirs), last2 = theirs[theirs.length - 1]; theirs.push(...lay([[last2.x, last2.z], ...[[0.3, 0.62], [0.85, 0.35]].map(([a, b]) => { const p = name.put(name.wide / 2 + a, b); return [p.x, p.z] as [number, number] }), [REST2.x, REST2.z]], up).slice(1))
    const A = track(mine), B = track(theirs), a0 = A.far[n1], a9 = A.far[n1 + h1.length - 1], b0 = B.far[n2], b9 = B.far[n2 + h2.length - 1]
    const farA = (t: number) => (t < WRITE ? lerp(0, a0, part(t, GO, WRITE) ** 1.35) : t < HALF + 0.6 ? lerp(a0, a9, part(t, WRITE, HALF + 0.6)) : lerp(a9, A.long, ramp(t, HALF + 0.6, DONE - 0.6))), farB = (t: number) => (t < 8.6 ? lerp(0, b0, part(t, 4, 8.6) ** 1.1) : t < DONE ? lerp(b0, b9, part(t, 8.6, DONE)) : lerp(b9, B.long, ramp(t, DONE, HOME))), when = (f: (t: number) => number, d: number) => { let lo = 0, hi = END; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (f(m) < d) lo = m; else hi = m } return lo }

    // ---------- what the wheels leave behind ----------
    const dark = new T.MeshStandardMaterial({ color: '#5a4636', roughness: 1, side: T.DoubleSide }), light = new T.MeshStandardMaterial({ color: '#f4f7f8', roughness: 0.9, side: T.DoubleSide }), ruts = [[A, n1, h1, farA], [B, n2, h2, farB]].map(([w, n, h, f]) => { const way = w as typeof A, from = n as number, hid = h as boolean[], skip = (i: number) => i - from >= hid.length || !!hid[i - from], start = way.far[from]; return { f: f as typeof farA, all: [ribbon(root, way, 0.088 * S, light, { from: start, skip, over: 0.004 }), ribbon(root, way, 0.052 * S, dark, { from: start, skip, over: 0.012 })] } })
    // Whoever stands in the way jumps aside.
    const map = county(stage), clock = { value: 0 }, close = reach([...A.pts.filter((_, i) => i % 3 === 0).map((p, i): [number, number, number] => [p.x, p.z, when(farA, A.far[i * 3])]), ...spread(N2, name.put, (i) => when(farB, b0 + (i / N2.length) * (b9 - b0)))])
    repaint(stage, map, clock, {}, { gone: map.aside((x, z, kind) => { const { far, at } = close(x, z); return far < (kind === HOUSE ? 0.52 : 0.36) ? Math.max(0, at - 0.8) : -1 }) })

    // ---------- the church on its wheels, and the tower ----------
    const rig = kit.live(root), church = kirunaChurch(kit, rig, 1), wheels = trailers(kit, rig); kit.box(wheels, '#f0b428', 0.3, 0.04, 0.34, 0.6, 0.1, 0); for (const z of [-0.15, 0.15]) kit.rod(wheels, '#d8362e', [0.73, 0.12, z], [0.73, 0.34, z], 0.016); kit.rod(wheels, '#d8362e', [0.73, 0.34, -0.15], [0.73, 0.34, 0.15], 0.016)
    const tower = kit.live(root), RED = '#94392c'; { const t = tower; const legs = kit.disk(t, RED, 0.21, 0.42, 0, 0.09, 0, 0.12, 4); legs.rotation.y = Math.PI / 4; const w = kit.disk(t, '#a2473a', 0.21, 0.12, 0, 0.5, 0, 0.12, 4); w.rotation.y = Math.PI / 4; kit.box(t, RED, 0.17, 0.12, 0.17, 0, 0.6, 0); for (const s of [-1, 1]) { kit.box(t, '#f8f4ea', 0.1, 0.07, 0.012, 0, 0.625, s * 0.086); kit.box(t, '#3a2a2c', 0.075, 0.055, 0.014, 0, 0.632, s * 0.088) } const r = kit.cone(t, '#a2473a', 0.18, 0.16, 0, 0.71, 0, 4); r.rotation.y = Math.PI / 4; kit.cone(t, '#4f8f7a', 0.035, 0.14, 0, 0.84, 0, 8); kit.ball(t, '#e8b63e', 0.018, 0, 0.99, 0) }
    const feet = [-1, 1].map((s) => { const f = kit.live(tower, 0, 0.1, s * 0.09); kit.box(f, '#5a221c', 0.07, 0.12, 0.07, 0, -0.09, 0); kit.box(f, '#2b2024', 0.13, 0.04, 0.08, 0.03, -0.1, 0); return f }), bell = kit.live(tower, 0, 0.685, 0.1); kit.cone(bell, '#e8b63e', 0.03, 0.055, 0, -0.06, 0, 8)
    const WAIT = V(S0.x - 0.25, S0.y + 0.03, S0.z + 0.42)

    // ---------- people ----------
    const man = kit.live(root), m0 = doll(kit, man, '#f2d21f', { hat: '#ffffff', trousers: '#2b3a5a' }), arms = [-1, 1].map((s) => limb(kit, m0, '#f2d21f', s)); kit.box(m0, '#e9ecee', 0.19, 0.025, 0.19, 0, 0.24, 0); man.scale.setScalar(0.62)
    const girl = kit.live(root), g0 = doll(kit, girl, '#d8402f', { trousers: '#2f5a86', scarf: '#f0b428', hair: '#e2c069' }), grip = [-1, 1].map((s) => limb(kit, g0, '#d8402f', s)); kit.ball(g0, '#ffffff', 0.036, 0, 0.55, -0.03); girl.scale.setScalar(0.46)
    const box = kit.live(root); kit.box(box, '#23222a', 0.2, 0.07, 0.12); kit.box(box, '#f0b428', 0.21, 0.02, 0.13, 0, 0.02, 0); const stick = kit.live(box, 0, 0.07, 0); kit.rod(stick, '#c9cdd0', [0, 0, 0], [0, 0.08, 0], 0.012); kit.ball(stick, '#e2392f', 0.03, 0, 0.095, 0); box.scale.setScalar(0.5)
    const cup = kit.live(root); kit.disk(cup, '#ffffff', 0.03, 0.055, 0, 0, 0, 0.036, 10); kit.disk(cup, '#5b3a26', 0.031, 0.004, 0, 0.054, 0, 0.031, 10); const HOST = V(START.x + 0.36, S0.y + 0.03, START.z + 0.62), lady = doll(kit, root, '#2f6fae', { scarf: '#ffffff', skirt: '#3a4660' }), give = limb(kit, lady, '#2f6fae', 1); lady.position.copy(HOST); lady.scale.setScalar(0.62); lady.rotation.y = 1.7
    // Along the way they come out and wave.
    const folk = land.homes.map((h) => { const c = reach(A.pts.filter((_, i) => i < n1 && i % 2 === 0).map((p, i): [number, number, number] => [p.x, p.z, A.far[i * 2]]), 1.4)(h.x, h.z); return { h, ...c } }).filter((o) => o.far > 0.42 && o.far < 1.3 && o.at > 1).map(({ h, at }) => { const p = A.at(at), d = V(p.x - h.x, 0, p.z - h.z).normalize(), x = h.x + d.x * 0.3, z = h.z + d.z * 0.3; return { p: V(x, floor(x, z), z), turn: Math.atan2(d.x, d.z), at: when(farA, at) } }), wavers = ['#e8b63e', '#3f7a5c', '#d8402f'].map((c) => crowd(root, mould((g) => { const d = doll(kit, g, c, { trousers: '#2b2f3a' }); for (const s of [-1, 1]) limb(kit, d, c, s).rotation.x = -2.6 }), Math.max(1, Math.ceil(folk.length / 3))))

    const p = V(), w = V(), q = new T.Quaternion(), UP = V(0, 1, 0), mid: [number, number, number] = [AT[0] + 1.2, 0.3, AT[1] - 1.6], CLOSE: [number, number, number] = [START.x + 0.55, START.y + 0.22, START.z + 0.25], yard: [number, number, number] = [REST.x + 0.25, REST.y + 0.25, REST.z + 0.1]
    const PSALM = ['65:1 65:.5 65:.5 67:.5 64:.5 65:1', '69:1 69:.5 69:.5 70:.5 67:.5 69:1', '72:1 77:1 76:.5 74:.5 72:1', '70:1 69:1 67:2']
    const puff = (at: number, v: () => T.Vector3): Cue => [at, () => sparks.burst(v(), { n: 10, colors: ['#ffffff', '#dfeaf6'], up: 1, speed: 0.8, size: 0.05 })]
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.tune(PSALM[0], { bpm: 96, voice: 'organ', vol: 0.05 })], [0.9, () => sound.tune('84:.5 88:.5', { bpm: 300, voice: 'glass', vol: 0.07 })], [GO - 0.35, () => sound.tune('84:.5 88:.5', { bpm: 320, voice: 'glass', vol: 0.09 })], [GO, () => { sound.glide(60, 240, { dur: 0.8, type: 'sawtooth', vol: 0.07 }); sound.hiss({ from: 400, to: 1800, dur: 0.6, vol: 0.16 }); sparks.burst(START, { n: 24, colors: ['#ffffff', '#dfeaf6'], up: 1.2, speed: 1.2 }) }],
        ...beat(GO + 0.15, 1.28, 8, (i) => { sound.tune(PSALM[i % 4], { bpm: 190, voice: 'organ', vol: 0.07 }); sound.tune(['53:1 57:1 60:1 57:1', '53:1 57:1 60:1 57:1', '57:1 60:1 53:1 60:1', '58:1 60:1 52:1 48:1'][i % 4], { bpm: 190, voice: 'wood', vol: 0.09 }) }), ...beat(GO + 0.2, 0.6, 16, () => sound.hiss({ from: 260, to: 180, dur: 0.6, vol: 0.11 })), ...[3.2, 4.1, 4.9, 5.6, 6.3].map((t) => puff(t, () => A.at(farA(t)))),
        ...beat(4, 0.17, 63, (i) => sound.note(i % 2 ? 67 : 72, { voice: 'wood', dur: 0.05, vol: 0.05 })), [DONE - 0.7, () => sound.hiss({ from: 2600, to: 500, dur: 0.6, vol: 0.17 })],
        [HOME, () => { sound.note(36, { voice: 'wood', dur: 0.2, vol: 0.25 }) }], ...beat(HOME + 0.5, 0.62, 6, (i) => sound.note(i % 2 ? 65 : 72, { voice: 'bell', dur: 1.5, vol: 0.14 })), chord(sound, HOME + 0.5, [41, 53, 57, 60, 65], { dur: 3 }),
      ],
      shots: [
        { at: 0, turn: 0, pitch: 25, near: 0.1, target: CLOSE }, { at: GO, turn: 0, pitch: 25, near: 0.1, target: CLOSE },
        ...follow((t) => A.at(farA(t)), GO + 0.8, WRITE - 0.4, (t) => ({ turn: lerp(0, YAW, part(t, 5, WRITE)), pitch: lerp(30, 42, part(t, GO, 5)), near: lerp(0.18, 0.34, part(t, GO, 5)), off: [0, 0, 0] })), { at: 8.4, turn: YAW, pitch: 46, near: 0.46, target: mid }, { at: DONE - 0.2, turn: YAW, pitch: 45, near: 0.46, target: mid },
        { at: HOME, turn: YAW - 8, pitch: 25, near: 0.13, target: yard }, { at: HOME + 1.6, turn: YAW - 8, pitch: 25, near: 0.13, target: yard }, { at: END - 0.9, turn: YAW, pitch: 45, near: 0.47, target: mid }, { at: END, turn: YAW, pitch: 45, near: 0.47, target: mid },
      ],
      light: (t) => ({ night: 0, sky: ['#86aee0', '#ffd9c4'], sun: '#ffd9b8', much: 0.75 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        clock.value = t; ruts.forEach(({ f, all }) => all.forEach((r) => r.shown(f(t))))
        const d = farA(t), size = lerp(0.9, SC, ramp(t, GO, GO + 1.2)), up2 = part(t, 0.1, 0.8), go = t > GO && t < DONE - 0.6, near = ramp(t, DONE - 1.6, DONE - 0.7); A.at(d, rig.position); rig.scale.setScalar(size); rig.position.y += go ? 0.012 * Math.abs(Math.sin(t * 21)) : 0
        const away2 = A.turn(d, 0.25); rig.rotation.set(go ? 0.05 * Math.sin(t * 9) : 0, lerp(away2, away2 + Math.atan2(Math.sin(FACE - away2), Math.cos(FACE - away2)), near), go ? A.tilt(d, 0.3) + 0.03 * Math.sin(t * 13) : 0, 'YXZ'); church.position.y = 0.02 + 0.13 * up2; wheels.visible = up2 > 0; wheels.roll(d / size)
        // His hands, the platform, her hands.
        rig.updateMatrix(); const seat = V(0.6, 0.15, 0.02).applyMatrix4(rig.matrix), lap = V(0.66, 0.24, 0).applyMatrix4(rig.matrix), rest = V(0.62, 0.15, 0.1).applyMatrix4(rig.matrix), MAN = V(START.x + 0.62, S0.y + 0.03, START.z + 0.42), KID = V(START.x + 0.98, S0.y + 0.03, START.z + 0.18), sees = part(t, 1.75, 2.1), ride = t < HOME - 0.6
        const chase = t > GO + 0.2, x = Math.max(0, farA(t - 0.5) - 0.35), arrive = ramp(t, DONE - 0.9, DONE - 0.1), END_MAN = V(REST.x - 0.2, 0, REST.z + 0.55); END_MAN.y = floor(END_MAN.x, END_MAN.z)
        if (!chase) { man.position.copy(MAN); man.rotation.y = lerp(-0.5, 1.1, ramp(t, 1.2, 1.6)) } else { A.at(x, p); man.position.lerpVectors(MAN, p, ramp(t, GO + 0.2, GO + 0.7)).lerp(END_MAN, arrive); man.position.y += 0.05 * Math.abs(Math.sin(t * 16)) * (1 - arrive); man.rotation.y = arrive > 0.95 ? lerp(FACE + 0.6, FACE + 1.9, ramp(t, HOME - 0.6, HOME - 0.2)) : A.turn(x) + Math.PI / 2 }
        const pant = hold(t, DONE, DONE + 0.2, HOME + 0.1, HOME + 0.4), wild = chase && arrive < 1; m0.rotation.x = 0.55 * pant + 0.05 * pant * Math.sin(t * 11); arms.forEach((a, i) => (a.rotation.x = wild ? -2.7 + 0.5 * Math.sin(t * 19 + i * 2) : t < 1.25 ? -1.25 : i && !chase ? -1.7 : -0.3 - 0.5 * pant))
        if (sees < 1) { girl.position.lerpVectors(KID, seat, sees); girl.position.y += 0.14 * hop(sees, 0, 1); girl.rotation.y = lerp(-1.4, Math.PI / 2, sees) } else { const off = part(t, HOME - 0.6, HOME - 0.3), to = V(REST.x + 0.42, 0, REST.z + 0.52); to.y = floor(to.x, to.z); girl.position.lerpVectors(seat, to, off); girl.position.y += 0.12 * hop(off, 0, 1) + 0.05 * Math.abs(Math.sin(t * 8)) * hold(t, HOME + 0.4, HOME + 0.6, END, END + 1); girl.rotation.y = lerp(rig.rotation.y + Math.PI / 2, FACE + 0.1, off) }
        grip.forEach((a, i) => (a.rotation.x = t < 2 ? -0.3 : ride ? (i && go ? -2.8 + 0.3 * Math.sin(t * 16) : -1.35) : -2.5 * hold(t, HOME + 0.4, HOME + 0.6, END, END + 1) - 0.4))
        p.set(0, 0.21, 0.19).multiplyScalar(0.62).applyAxisAngle(UP, man.rotation.y).add(man.position); box.position.copy(p).lerp(rest, ramp(t, 1.3, 1.6)); if (t > 2.05) box.position.lerpVectors(rest, lap, part(t, 2.05, 2.2)); box.rotation.y = t < 1.3 ? man.rotation.y : rig.rotation.y + Math.PI / 2; stick.rotation.x = 0.75 * hold(t, GO - 0.12, GO, DONE - 1, DONE - 0.7)
        const spill = part(t, GO + 0.2, GO + 0.7); give.rotation.x = t < 1.9 ? -1.4 : -0.3; cup.visible = t < GO + 0.75; w.set(0.02, 0.2, 0.2).multiplyScalar(0.62).applyAxisAngle(UP, lady.rotation.y).add(HOST); p.set(-0.02, 0.24, 0.2).multiplyScalar(0.62).applyAxisAngle(UP, 1.1).add(MAN); cup.position.copy(w).lerp(p, ramp(t, 1.7, 2)); cup.position.add(V(0.2 * spill, 0.3 * hop(spill, 0, 1) - 0.14 * spill, 0.15 * spill)); cup.rotation.z = spill * 5; cup.scale.setScalar(0.62)
        folk.forEach(({ p: at, turn, at: when2 }, i) => { const joy = hold(t, when2 - 0.7, when2 - 0.4, when2 + 1.2, when2 + 1.6); w.copy(at); w.y += 0.06 * Math.abs(Math.sin(t * 10 + i)) * joy; wavers[i % 3].put(Math.floor(i / 3), w, q.setFromAxisAngle(UP, turn), 0.55 * joy) }); wavers.forEach((c, k) => { for (let i = Math.ceil((folk.length - k) / 3); i < c.n; i++) c.put(i, w, q, 0); c.send() })
        // Wait for me.
        const e = farB(t), run = t > 4 && t < HOME, turnB = B.turn(e), calm = ramp(t, HOME - 0.3, HOME); if (t < 4) { const k = ramp(t, 3.1, 4); tower.position.lerpVectors(WAIT, B.pts[0], k); tower.rotation.y = lerp(0, 0.4, k) } else { B.at(e, tower.position); tower.rotation.y = lerp(turnB, turnB + Math.atan2(Math.sin(FACE - turnB), Math.cos(FACE - turnB)), calm) } const step = run || (t > 3.1 && t <= 4)
        tower.position.y += step ? 0.05 * Math.abs(Math.sin(t * 16)) : 0; tower.rotation.x = step ? 0.14 * Math.sin(t * 16) : -0.1 * hop(t, HOME, HOME + 0.3); tower.scale.setScalar(0.72); feet.forEach((f, i) => { f.rotation.z = step ? 0.9 * Math.sin(t * 16 + i * Math.PI) : 0; f.visible = t > 2.9 }); bell.rotation.x = 0.8 * Math.sin(t * 10.1) * Math.max(hold(t, HOME + 0.4, HOME + 0.6, END - 0.3, END), hold(t, 3, 3.1, 3.5, 3.8))
      },
    }
  },
})
