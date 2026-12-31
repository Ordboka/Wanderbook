import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { muskox } from '../dovrefjell/parts'
import { ground } from '../ground'
import { clear, glade, shot, tops, written, type Look } from '../stage'

export const title = 'A haircut for a musk ox'
/** Seen from the east, over the forests of Østerdalen. Along the name is south to north, and Dovre is at the back on the right. */
const WIDE: Look = { target: [3.6, 0.4, -3.6], side: 90, pitch: 47, near: 0.68 }

/** A musk ox with nothing on but its horns. Faces +x, and the wool is put around it separately. */
function bald(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), body = kit.live(g), skin = '#a98563', dark = '#6b4c36', horn = '#efe2c6'
  for (const u of [-0.25, 0.2]) for (const s of [-1, 1]) { kit.rod(g, '#e6d8ba', [u, 0, s * 0.075], [u, 0.34, s * 0.07], 0.024); kit.box(g, '#3a2f2a', 0.07, 0.045, 0.055, u + 0.008, 0, s * 0.075) }
  kit.ball(body, skin, 0.35, -0.03, 0.42, 0, 0.125, 0.105); kit.ball(body, skin, 0.13, 0.2, 0.47, 0, 0.14, 0.09); kit.rod(body, dark, [-0.37, 0.44, 0], [-0.43, 0.36, 0], 0.018)
  const head = kit.live(g, 0.38, 0.56, 0); kit.rod(head, skin, [-0.16, -0.07, 0], [0.02, 0, 0], 0.075); kit.ball(head, dark, 0.14, 0.06, 0, 0, 0.13, 0.115); kit.ball(head, dark, 0.11, 0.16, -0.08, 0, 0.1, 0.085); kit.ball(head, '#d9ccb4', 0.05, 0.245, -0.1, 0, 0.05, 0.065)
  kit.box(head, horn, 0.13, 0.07, 0.17, 0.05, 0.1, 0); const eyes = kit.live(head)
  for (const s of [-1, 1]) { kit.tube(head, horn, [[0.06, 0.13, s * 0.05], [0.05, 0.08, s * 0.16], [0.08, -0.07, s * 0.2], [0.19, -0.05, s * 0.24]], 0.03); kit.ball(eyes, '#ffffff', 0.036, 0.155, 0.025, s * 0.075); kit.ball(eyes, '#120e10', 0.019, 0.186, 0.028, s * 0.082) }
  return { g, body, head, eyes }
}

export default defineFinale({
  text: 'Under its long coat the musk ox wears a fine wool, said to be the warmest in the world: seven to eight times as warm as that of a sheep. In spring it comes off in big rags. The wild ones in Norway all descend from animals set free on Dovre in 1947.',
  source: 'https://snl.no/moskusfe',

  // A musk ox on Dovre has its wool combed out. The wind takes it over the mountains and down Østerdalen, and it stays hanging in the forest, as the name. What is left is a rather thin animal, who is cold. The hairdresser has kept one basket.
  show(stage) {
    const { kit, root, sound, sparks } = stage, land = ground(), floor = land.floor; clear(stage)
    // The model on the sign for Dovrefjell stands right where they work.
    for (const d of stage.doors) if (d.path.endsWith('dovrefjell')) away(root, d.group)
    const STUCK = 1.2, GO = 2.3, BEAT = 0.46, N = 16, FLY = 1.9, DONE = GO + N * BEAT, BARE = DONE + FLY + 1.5, HAIR = BARE + 1.8, LOOK = HAIR + 0.6, NEXT = LOOK + 0.9, END = NEXT + 2.7
    // It hangs on whatever is there: spruces, roofs, or the bare ground.
    const top = tops(stage, floor), name = written(stage, top, WIDE, { at: [8.1, -3.4], wide: 24.5, tall: 1.2 }), spots = dots(name.strokes, 0.074).map((d) => name.put(d.x, d.y, 0.02))

    // ---------- the salon, on Dovre ----------
    const [ox0, oz0] = glade(-4.6, -13.6, 0.8, top), FACE = 0.5, set = kit.live(root, ox0, floor(ox0, oz0), oz0), OX = V(0, 0, 0), BIG = 1; set.rotation.y = FACE
    /** How high the ground is for something in the salon. */
    const step = (x: number, z: number) => { const v = V(x * Math.cos(FACE) + z * Math.sin(FACE) + ox0, 0, -x * Math.sin(FACE) + z * Math.cos(FACE) + oz0); return floor(v.x, v.z) - set.position.y }
    const ox = bald(kit, set), coat = kit.live(ox.g); ox.g.scale.setScalar(BIG)
    /** Every lump of wool on it, from the back to the front: the comb takes them in that order. */
    const lumps = Array.from({ length: 64 }, (_, i) => { const u = (i + 0.5) / 64, r = Math.sqrt(1 - (2 * u - 1) ** 2) * 0.85 + 0.15, q = i * 2.4; return V(lerp(-0.45, 0.3, u), Math.max(0.17, 0.44 + Math.cos(q) * 0.27 * r), Math.sin(q) * 0.27 * r) }), pelt = crowd(coat, mould((g) => { kit.ball(g, '#5d432d', 0.15, 0, 0, 0, 0.17); kit.ball(g, '#6e5138', 0.09, 0.07, 0.06, 0.05); kit.ball(g, '#4c3524', 0.08, -0.06, -0.09, 0.04, 0.11) }), lumps.length); pelt.mesh.castShadow = true
    const tuft = mould((g) => { kit.ball(g, '#fff3de', 0.105, 0, 0.03, 0, 0.08); for (let i = 0; i < 6; i++) kit.ball(g, i % 2 ? '#f3e4c8' : '#fff9ec', 0.066, Math.cos(i * 1.05) * 0.085, 0.02 + 0.03 * (i % 2), Math.sin(i * 1.05) * 0.085, 0.055) }), wool = crowd(root, tuft, spots.length); wool.mesh.castShadow = true
    const stool = kit.live(set); kit.box(stool, '#b98a58', 0.3, 0.035, 0.22, 0, 0.16, 0); for (const u of [-1, 1]) for (const s of [-1, 1]) kit.box(stool, '#8a6340', 0.03, 0.3, 0.03, u * 0.12, -0.13, s * 0.08)
    const COAT = '#e8a0b4', cutter = doll(kit, set, COAT, { skirt: '#5a4a6e', hair: '#c9552f' }), arms = [-1, 1].map((s) => limb(kit, cutter, COAT, s, 0.2)); kit.ball(cutter, '#c9552f', 0.07, 0, 0.56, -0.03); cutter.scale.setScalar(0.9)
    const comb = kit.live(arms[1], 0.02, -0.22, 0.02); kit.box(comb, '#2f8fb0', 0.035, 0.05, 0.44, 0, 0, 0.12); for (let i = 0; i < 9; i++) kit.box(comb, '#2f8fb0', 0.022, 0.11, 0.018, 0, -0.1, -0.05 + i * 0.042)
    const boy = doll(kit, set, '#f4f1ea', { trousers: '#2f3c55', hair: '#d9b36a' }), grips = [-1, 1].map((s) => limb(kit, boy, '#f4f1ea', s)), glass = kit.live(boy, 0, 0.42, 0.2); kit.disk(glass, '#e2b04a', 0.25, 0.03, 0, 0, 0, 0.25, 28).rotation.x = Math.PI / 2; kit.disk(glass, '#bfe6f4', 0.215, 0.036, 0, 0, 0, 0.215, 28).rotation.x = Math.PI / 2; kit.rod(glass, '#e2b04a', [0, -0.25, 0.015], [0, -0.42, 0.015], 0.025); boy.scale.setScalar(0.8)
    const basket = kit.live(set, -0.75, 0, 0.5); basket.position.y = step(-0.75, 0.5); basket.scale.setScalar(0.62); kit.disk(basket, '#c79a5c', 0.24, 0.26, 0, 0, 0, 0.32); const kept = kit.live(basket, 0, 0.24, 0); for (let i = 0; i < 7; i++) kit.ball(kept, i % 2 ? '#f3e4c8' : '#fff6e4', 0.15, Math.cos(i * 0.9) * 0.15, 0.03 + 0.05 * (i % 3), Math.sin(i * 0.9) * 0.15)
    // The hairdo: as high as wool will go, with a bow.
    const hairdo = kit.live(ox.head, 0.04, 0.12, 0); for (let i = 0; i < 6; i++) { const r = [0.13, 0.155, 0.155, 0.135, 0.105, 0.065][i]; for (let k = 0; k < 7; k++) kit.ball(hairdo, (i + k) % 3 ? '#fff3de' : '#eedcbb', r * 0.62, Math.cos(k * 0.9 + i) * r * 0.62, 0.05 + i * 0.085, Math.sin(k * 0.9 + i) * r * 0.62) } for (const s of [-1, 1]) kit.ball(hairdo, '#e0457b', 0.07, 0.15, 0.17, s * 0.075, 0.05, 0.075).rotation.x = s * 0.4; kit.ball(hairdo, '#c22f63', 0.035, 0.17, 0.17, 0)

    // The rest of the herd, further up. They have been watching.
    const herd = ([[-2.3, -0.9, 0.4], [-1.7, 1.5, -0.3], [1.9, -1.2, Math.PI + 0.3], [2.3, 0.7, Math.PI - 0.2]] as [number, number, number][]).map(([x, z, turn]) => ({ g: muskox(kit, set, x, z, 0.78, turn), x, z, turn }))

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), from = V(), at = (x: number, y: number, z: number) => set.localToWorld(V(x, y, z)).toArray() as [number, number, number]; set.updateMatrixWorld(true)
    const pull = (i: number) => GO + i * BEAT, born = spots.map((_, i) => pull(Math.floor((i / spots.length) * N)) + 0.1 + 0.36 * dice(i, 3)), land1 = born.map((b, i) => b + FLY * (0.85 + 0.3 * dice(i, 8)))
    const TUNE = '67:.5 69:.5 71:1 74:.75 71:.25 69:1 67:1 64:.5 67:.5 69:1 72:.75 69:.25 67:1 r:1 71:.5 72:.5 74:1 79:.75 76:.25 74:1 71:1 69:.5 71:.5 72:.5 69:.5 67:2'
    const CHORDS = [[43, 59, 62, 65], [48, 60, 64, 67], [45, 61, 64, 67], [50, 60, 66, 69]], SIDE = FACE * 57.3
    return {
      seconds: END,
      cues: [
        ...beat(0.4, 0.3, 3, () => sound.hiss({ from: 700, to: 420, dur: 0.16, vol: 0.09 })), [STUCK - 0.1, () => sound.glide(160, 330, { dur: 0.95, vol: 0.09, type: 'triangle' })], [GO - 0.05, () => { sound.note(79, { voice: 'wood', dur: 0.1, vol: 0.2 }); sound.hiss({ from: 900, to: 3000, dur: 0.4, vol: 0.18 }) }],
        [GO + 0.1, () => sound.tune(TUNE, { bpm: 60 / (BEAT * 0.98), voice: 'wood', vol: 0.12 })], ...beat(GO, BEAT * 2, 9, (i) => { for (const n of CHORDS[[0, 0, 1, 0, 2, 3, 0, 1, 0][i]]) sound.note(n, { voice: 'organ', dur: BEAT * 1.6, vol: 0.032 }) }), ...beat(GO, BEAT, N, (i) => { sound.hiss({ from: 1400, to: 3400, dur: 0.26, vol: 0.11 }); if (i % 2) sound.hiss({ from: 6000, to: 5000, dur: 0.05, vol: 0.07, delay: BEAT / 2 }) }), [GO + 1, () => sound.hiss({ from: 500, to: 900, dur: 4, vol: 0.06 })], [GO + 5, () => sound.hiss({ from: 900, to: 400, dur: 4, vol: 0.06 })],
        ...beat(BARE + 0.1, 0.075, 16, (i) => sound.note(91 + (i % 2), { voice: 'wood', dur: 0.03, vol: 0.09 })), [BARE - 0.1, () => sound.glide(520, 300, { dur: 0.5, vol: 0.07 })],
        [HAIR, () => { sound.note(55, { voice: 'wood', dur: 0.2, vol: 0.22 }); sound.glide(300, 1300, { dur: 0.3, vol: 0.06 }); sparks.burst(at(0.42, 0.9, 0), { n: 22, colors: ['#fff3de', '#eedcbb'], up: 0.7, speed: 0.7, gravity: 1.2, size: 0.035 }) }], [LOOK, () => sound.tune('71:.5 74:.5 79:.5 83:2', { bpm: 230, voice: 'glass', vol: 0.11 })], chord(sound, LOOK + 0.35, [43, 55, 59, 62, 67], { dur: 1.4, vol: 0.05 }),
        ...[0, 1, 2, 3].map((i): Cue => [NEXT + 0.1 + i * 0.2, () => { sound.glide(120 - 8 * i, 95, { dur: 0.3, vol: 0.12, type: 'triangle' }) }]), ...beat(NEXT + 0.4, 0.13, 6, (i) => sound.note(38 + (i % 3), { voice: 'wood', dur: 0.08, vol: 0.14 })), chord(sound, NEXT + 1.3, [43, 55, 59, 62, 65, 67], { dur: 1, vol: 0.05 }), [NEXT + 1.4, () => { sound.note(79, { voice: 'wood', dur: 0.1, vol: 0.2 }); sound.note(79, { voice: 'wood', dur: 0.1, vol: 0.2, delay: 0.22 }) }],
      ],
      shots: [
        { at: 0, turn: SIDE + 12, pitch: 22, near: 0.075, target: at(0, 0.4, 0) }, { at: GO + 0.5, turn: SIDE + 14, pitch: 24, near: 0.085, target: at(0, 0.4, 0) }, { at: GO + 1.7, turn: 74, pitch: 34, near: 0.24, target: [-1.6, 1.2, -12] }, shot(GO + 4, WIDE), shot(BARE - 0.9, WIDE),
        { at: BARE + 0.1, turn: SIDE + 14, pitch: 22, near: 0.066, target: at(0.05, 0.42, 0) }, { at: HAIR - 0.4, turn: SIDE + 14, pitch: 21, near: 0.064, target: at(0.1, 0.5, 0) }, { at: LOOK + 0.2, turn: SIDE + 12, pitch: 20, near: 0.075, target: at(0.15, 0.6, 0) }, { at: NEXT + 0.6, turn: SIDE + 12, pitch: 24, near: 0.1, target: at(0.05, 0.45, 0) }, shot(END - 0.9, WIDE), shot(END, WIDE),
      ],
      light: (t) => ({ night: 0, sky: ['#7f9fc4', '#f3dcc0'], sun: '#ffd9a6', much: 0.7 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        const i = Math.floor((t - GO) / BEAT), k = part(t, pull(i), pull(i) + BEAT), busy = t > GO && t < DONE, gone = part(t, GO, DONE), tug = hold(t, STUCK - 0.2, STUCK + 0.1, GO - 0.02, GO + 0.03) * (0.75 + 0.25 * Math.sin(t * 40)), cold = hold(t, BARE - 0.2, BARE, HAIR - 0.1, HAIR), proud = hold(t, LOOK, LOOK + 0.3, END, END + 1), fluff = 0.03 * Math.sin(t * 38) * hold(t, 0.35, 0.45, 1, 1.15)
        ox.g.position.set(-0.08 * tug + 0.008 * Math.sin(t * 75) * cold, 0, 0); ox.g.rotation.y = 0.06 * tug + fluff - 0.32 * hold(t, BARE - 0.6, BARE - 0.2, END, END + 1); ox.g.scale.set(BIG, BIG * (1 - 0.07 * cold + 0.03 * proud), BIG)
        lumps.forEach((o, n) => { const off = 1 - ramp(gone * 1.04, n / lumps.length, n / lumps.length + 0.05), wob = 0.02 * Math.sin(t * 9 + n); pelt.put(n, p.set(o.x - (o.x < 0 ? 0.08 * tug : 0), o.y + wob, o.z), q.setFromEuler(e.set(n, n * 2.1, 0)), off * (1.02 + 0.1 * Math.sin(n * 5))) }); pelt.send()
        ox.head.rotation.set(0.0625 * Math.sin(t * 38) * cold, -0.15 * proud + 0.25 * Math.sin(t * 2.4) * proud, -0.12 + 0.14 * tug - 0.28 * cold + 0.34 * proud - 0.1 * boing(t, HAIR, 18, 5)); ox.eyes.scale.set(1, (t * 0.4) % 1 > 0.95 ? 0.1 : 1 - 0.5 * hold(t, LOOK + 0.6, LOOK + 0.9, NEXT, NEXT + 0.2), 1)
        // She leans back into every stroke, and moves along with the work.
        const reach = busy ? hold(k, 0, 0.1, 0.35, 0.9) : 0, front = ramp(t, DONE + 0.6, BARE - 0.4), stand = front * (1 - part(t, NEXT + 0.9, NEXT + 1)), x = lerp(lerp(-0.82, -0.62, gone), 0.12, front) - 0.07 * reach, z = lerp(0.08, -0.44, ramp(t, DONE + 0.2, DONE + 0.8)); stool.position.set(x, step(x, z), z); stool.rotation.y = 1.4 * (1 - front); cutter.position.set(x, stool.position.y + 0.19 + 0.03 * stand * Math.abs(Math.sin(t * 13)) + 0.07 * hop(t, NEXT + 1.3, NEXT + 1.6), z); cutter.rotation.y = lerp(1.5, 0.35, front) - 0.5 * hold(t, NEXT + 0.5, NEXT + 0.8, END, END + 1); cutter.rotation.x = (1 - front) * (0.2 - 0.3 * tug - 0.3 * reach)
        const lift = hold(t, HAIR - 0.8, HAIR - 0.35, HAIR + 0.05, HAIR + 0.5); arms[1].rotation.x = t < DONE ? -1.5 + 0.55 * reach + 0.1 * tug : -0.5 - 1.5 * lift - 0.9 * hold(t, LOOK + 0.2, LOOK + 0.5, NEXT + 0.5, NEXT + 0.8); arms[0].rotation.x = -0.5 - 0.4 * tug - 1.5 * lift - 1.9 * hold(t, NEXT + 0.7, NEXT + 0.9, END, END + 1); comb.visible = t < HAIR - 0.9
        // The wool goes where the wind wants it: up over the mountains, down the long valley, and into the trees.
        spots.forEach((to, n) => { const f = part(t, born[n], land1[n]), s = 1 - (1 - f) ** 1.5, a = dice(n, 5) - 0.5, b = dice(n, 6); from.set(-0.5 * (1 - gone) + 0.1 * a, 0.6, -0.05).applyAxisAngle(V(0, 1, 0), FACE).add(set.position); p.lerpVectors(from, to, s); const arch = 4 * s * (1 - s); p.y += (1.5 + 1.3 * b) * arch + 0.16 * Math.sin(f * 11 + n) * (1 - f); p.x += (1.6 * arch + 0.35 * Math.sin(f * 9 + b * 6) * (1 - f)) * (0.6 + b); p.z += 0.9 * a * arch; const sway = f >= 1 ? 0.05 * Math.sin(t * 2.2 + to.z * 0.8) : 0; p.x += sway; wool.put(n, p, q.setFromEuler(e.set((1 - f) * 5, n + (1 - f) * 4, 0)), f > 0 ? (f < 1 ? 0.7 + 1.0 * f : 1.95 + 0.35 * hop(t, land1[n], land1[n] + 0.25)) : 0) }); wool.send()
        // One basket was kept.
        const carry = part(t, HAIR - 0.55, HAIR); hairdo.visible = t > HAIR - 0.02; hairdo.scale.set(1 + 0.15 * boing(t, HAIR, 17, 4), Math.max(0.05, pop(part(t, HAIR - 0.02, HAIR + 0.35))) * (1 - 0.12 * boing(t, HAIR + 0.2, 17, 4)), 1 + 0.15 * boing(t, HAIR, 17, 4)); hairdo.rotation.z = -0.1 * boing(t, LOOK, 11, 2)
        kept.visible = t < HAIR; p.set(OX.x + 0.42 - basket.position.x, 0.8 - basket.position.y, -basket.position.z).divideScalar(0.62); kept.position.set(p.x * carry, lerp(0.24, p.y, carry) + 0.9 * hop(carry, 0, 1), p.z * carry); kept.scale.setScalar(Math.max(0.05, ramp(t, GO, DONE)))
        const show = ramp(t, LOOK - 0.45, LOOK); boy.position.set(1.0, step(1.0, 0.28) + 0.08 * hop(t, LOOK + 0.4, LOOK + 0.65) + 0.08 * hop(t, NEXT + 1.3, NEXT + 1.55), 0.28); boy.rotation.y = -1.75; grips.forEach((o) => (o.rotation.x = -0.75 - 0.75 * show)); glass.position.set(0, lerp(0.24, 0.46, show), lerp(0.17, 0.2, show)); glass.rotation.x = -0.35 * (1 - show)
        // Everybody else has made up their mind.
        herd.forEach(({ g, x: x0, z: z0, turn }, n) => { const go = ramp(t, NEXT + 0.1 + 0.12 * n, NEXT + 1.4 + 0.1 * n), walking = go > 0 && go < 1 ? 1 : 0, x1 = lerp(x0, x0 * 0.62, go), z1 = lerp(z0, z0 * 0.8, go), aim = Math.atan2(z1, -x1); g.position.set(x1, step(x1, z1) + 0.04 * Math.abs(Math.sin(t * 12 + n)) * walking + 0.1 * hop(t, NEXT + 1.4 + 0.08 * n, NEXT + 1.7 + 0.08 * n), z1); g.rotation.y = lerp(turn, aim, ramp(t, LOOK + 0.1 * n, LOOK + 0.4 + 0.1 * n)) })
      },
    }
  },
})
