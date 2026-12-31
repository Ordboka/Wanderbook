import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import { dots } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { clear, footing, isTall, seen, spelt } from '../stage'

export const title = 'She does not like the small one'

/** An eider, 0.3 long, faces +x: she is brown, he is black and white, and both have the long nose of the family. */
function eider(kit: Kit, g: T.Object3D, he = false) {
  const [side, back, neck, cap] = he ? ['#1f2228', '#ffffff', '#ffffff', '#1f2228'] : ['#96683f', '#7a5232', '#a5774a', '#a5774a']
  kit.ball(g, side, 0.13, 0, 0.06, 0, 0.082, 0.085); kit.ball(g, back, 0.115, 0, 0.1, 0, 0.07, 0.085); kit.cone(g, side, 0.045, 0.1, -0.1, 0.08, 0, 5).rotation.z = 1.1
  kit.rod(g, neck, [0.08, 0.09, 0], [0.12, 0.18, 0], 0.042); kit.ball(g, neck, 0.058, 0.13, 0.2, 0, 0.05, 0.048); if (he) kit.ball(g, cap, 0.05, 0.125, 0.225, 0, 0.034, 0.05); kit.cone(g, he ? '#b9b46a' : '#5b5a4c', 0.03, 0.1, 0.165, 0.192, 0, 6).rotation.z = -Math.PI / 2 - 0.12
  for (const s of [-1, 1]) { kit.ball(g, '#1f1a16', 0.01, 0.155, 0.212, s * 0.038); if (!he) kit.ball(g, '#6b4830', 0.07, -0.02, 0.08, s * 0.07, 0.045, 0.018) }
}

export default defineFinale({
  text: 'On the Vega islands the wild eider ducks come first. When some of them nested under one woman’s house, she moved in with her neighbour, so as not to disturb them. Another keeper used to sing to hers. And one lucky duck each year gets an old cauldron.',
  source: 'https://hakaimagazine.com/features/the-eider-keepers/',

  // On the real Vega a keeper has put out small houses, and sings. The eiders come in from the open sea, past Lofoten and Værøy. He stays on the water, and so do all the other he's, in the shape of a name. She goes ashore and moves in. Only the last one has seen something better, and somebody has to pack her suitcase.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), SING = 2.3, GO = 2.9, HOME = 9.3, LOOK = 10.3, NO = 11, UNDER = 12.7, PACK = 13.5, SIT = 15.9, LATE = 16.6, END = 19.3
    clear(stage, [-28, 2.2, 28, 17], 'reef', 'utrost')
    const MID = tall ? [13.4, 7.6] : [13.4, 6.9], name = onLand(stage, spelt(tall), () => 0.005, { at: [MID[0], MID[1]], wide: tall ? 8 : 16.6 }), S = name.size, floor = footing(stage), on = (x: number, z: number) => V(x, Math.max(0, floor(x, z)) + 0.015, z)

    // ---------- Vega: her house, the neighbour's, which has always been there, and five for the ducks ----------
    const HERS = on(17.08, 1.72), hers = kit.live(root, HERS.x, HERS.y + 0.05, HERS.z); kit.house(hers, '#c0392b', 0, 0, { w: 0.42, d: 0.4, h: 0.26, roof: '#4a4f57', turn: 0 }); kit.box(root, '#8f8a83', 0.45, 0.3, 0.43, HERS.x, HERS.y - 0.25, HERS.z)
    const hut = mould((g) => { kit.cut(g, '#f7f2e6', [[-0.115, 0], [0.115, 0], [0.115, 0.13], [0, 0.215], [-0.115, 0.13]], 0.24); kit.cut(g, '#2a211d', [[-0.06, 0], [0.06, 0], [0.06, 0.09], [0.035, 0.125], [-0.035, 0.125], [-0.06, 0.09]], 0.012, 0, 0, 0.12); for (const s of [-1, 1]) kit.box(g, '#f2c14a', 0.17, 0.022, 0.29, s * 0.066, 0.163, 0.005).rotation.z = -s * 0.64 }), PLOTS = [[16.66, 2.3], [16.92, 2.24], [16.62, 1.92], [16.84, 1.98], [17.3, 2.12]].map(([x, z]) => on(x, z)), huts = crowd(root, hut, PLOTS.length + 1), SPARE = on(16.86, 2.42), HUT = 0.72; huts.mesh.castShadow = true
    const maid = kit.person(root, 0, 0, 0, { coat: '#c8553d', trousers: '#4a4658', hair: '#c9c4bb', size: 0.8 }), friend = kit.person(root, 0, 0, 0, { coat: '#4f7f6a', trousers: '#3a4660', hair: '#8a8078', size: 0.8 })
    kit.lathe(maid.g, '#4f5f8a', [[0.155, 0.03], [0.1, 0.2]], 0, 0, 0, 12); kit.ball(maid.head, '#fff6e6', 0.097, 0, 0.085, -0.02, 0.084); kit.lathe(friend.g, '#6b5a78', [[0.155, 0.03], [0.1, 0.2]], 0, 0, 0, 12)
    const bag = kit.live(maid.g, 0.17, 0.16, 0.06); kit.box(bag, '#8a5a38', 0.24, 0.17, 0.09, 0, -0.17, 0); kit.tube(bag, '#5d3a22', [[-0.05, 0, 0], [0, 0.035, 0], [0.05, 0, 0]], 0.008); const duvet = kit.live(root); kit.ball(duvet, '#fffdf6', 0.17, 0, 0, 0, 0.1, 0.1); kit.ball(duvet, '#cfe0ee', 0.13, 0.05, 0.03, 0.03, 0.08, 0.08)
    const notes = [0, 1, 2, 3].map(() => { const n = kit.live(root); kit.ball(n, '#fff6d8', 0.035, 0, 0, 0, 0.028); kit.box(n, '#fff6d8', 0.01, 0.13, 0.01, 0.03, 0, 0); return n })

    // ---------- him, a hundred and more times ----------
    const row = dots(name.strokes, 0.3 / S), him = crowd(root, mould((g) => eider(kit, g, true)), row.length), wake = crowd(root, mould((g) => { for (const s of [-1, 1]) kit.box(g, '#dff2f8', 0.3, 0.008, 0.014, -0.2, 0.004, s * 0.09).rotation.y = s * 0.35 }), row.length); him.mesh.castShadow = true
    const xs = row.map((d) => d.x), low = Math.min(...xs), high = Math.max(...xs), trips = row.map((d, i) => { const end = name.put(d.x, d.y), late = i >= row.length - 3, order = 1 - (d.x - low) / (high - low), start = late ? V(17 + (i % 3) * 0.3, 0, 3.4) : V(-19 + 8 * dice(i, 1), 0, 8.6 + 2 * dice(i, 2)); return { end, start, mid: late ? V(21.6, 0, 5) : V(-1 + 3 * dice(i, 4), 0, 9.6 + 1.4 * dice(i, 3)), go: late ? LATE - 0.3 + (i % 3) * 0.2 : GO + 2.1 * order + 0.6 * dice(i, 5), long: late ? 1.5 : 3.1, turn: d.turn } })
    // ---------- and her ----------
    const her = crowd(root, mould((g) => eider(kit, g)), PLOTS.length), LS = 1.05, lady = kit.live(root); eider(kit, kit.live(lady)); const ladies = PLOTS.map((p, i) => ({ end: p, start: V(-14 + i * 1.3, 0, 9), mid: V(2, 0, 10.4), shore: V(p.x + 0.15 * (i % 3 - 1), 0, 3.1), go: GO + 0.6 + i * 0.28 }))
    const way = (a: T.Vector3, b: T.Vector3, c: T.Vector3, k: number, out: T.Vector3) => { const j = 1 - k; return out.set(j * j * a.x + 2 * j * k * b.x + k * k * c.x, 0, j * j * a.z + 2 * j * k * b.z + k * k * c.z) }
    const STEPS = new T.CatmullRomCurve3([V(17.7, 0, 3.6), V(17.0, 0, 2.95), V(16.98, 0, 2.62), V(17.02, 0, 2.6), V(17.2, 0, 2.42), V(17.12, 0, 2.12), V(17.08, 0, 1.75)], false, 'centripetal'), HALT = 0.42
    const DOOR = on(17.4, 1.95), SEAT = on(16.4, 2.06), CHAT = on(16.2, 2.04), trek = new T.CatmullRomCurve3([DOOR, on(17.02, 2.1), on(16.72, 1.62), on(16.44, 1.86), SEAT], false, 'centripetal')
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), one = V(1, 1, 1)
    const close = { turn: -8, pitch: 23, near: 0.072, high: 0.062, target: [16.75, 0.28, 1.95] as [number, number, number] }, wide = { turn: 0, pitch: tall ? 42 : 36, near: tall ? 0.4 : 0.42, target: [tall ? 13.4 : 12.8, 0, tall ? 4.6 : 3.9] as [number, number, number] }, SONG = '67:1 69:.5 71:.5 74:1.5 71:.5 69:1 67:1'
    return {
      seconds: END,
      cues: [
        ...PLOTS.map((_, i): [number, () => void] => [0.4 + i * 0.27, () => { sound.note([60, 64, 67, 64, 69, 72][i], { voice: 'wood', dur: 0.06, vol: 0.16 }) }]), [SING, () => sound.tune(SONG, { bpm: 150, voice: 'organ', vol: 0.09 })], [SING + 2.8, () => sound.tune(SONG, { bpm: 150, voice: 'glass', vol: 0.05 })],
        ...beat(GO + 0.5, 0.29, 20, (i) => sound.glide(190 + 40 * dice(i, 1), 260 + 60 * dice(i, 2), { dur: 0.2, type: 'triangle', vol: 0.04 })), ...beat(GO + 2.6, 0.14, 25, (i) => sound.note([74, 79, 81, 86, 83, 79][i % 6], { voice: 'glass', dur: 0.35, vol: 0.045 })), [GO + 0.4, () => sound.hiss({ from: 500, to: 900, dur: 5, vol: 0.07 })], chord(sound, HOME - 0.4, [55, 62, 67, 71, 74], { dur: 2, vol: 0.04 }), [HOME - 0.3, () => perform('coastroad')],
        [LOOK + 0.2, () => sound.glide(210, 260, { dur: 0.3, type: 'triangle', vol: 0.09 })], [NO, () => { sound.glide(300, 190, { dur: 0.2, type: 'sawtooth', vol: 0.05 }); sound.glide(280, 170, { dur: 0.25, type: 'sawtooth', vol: 0.05, delay: 0.25 }) }], ...beat(NO + 0.6, 0.14, 8, (i) => sound.note(i % 2 ? 67 : 72, { voice: 'wood', dur: 0.05, vol: 0.14 })), [UNDER - 0.15, () => { sound.glide(120, 260, { dur: 0.3, type: 'sawtooth', vol: 0.07 }) }], [UNDER + 0.3, () => { sound.note(41, { voice: 'wood', dur: 0.25, vol: 0.4 }); sparks.burst(HERS.clone().setY(HERS.y + 0.1), { n: 16, colors: ['#d8cfb8', '#ffffff'], up: 0.5, speed: 0.7, size: 0.03 }) }], [UNDER + 0.55, () => sound.glide(200, 300, { dur: 0.4, type: 'triangle', vol: 0.08 })],
        ...beat(PACK + 0.4, 0.22, 9, (i) => sound.note([55, 59, 62, 59, 57, 60, 64, 60, 62][i], { voice: 'wood', dur: 0.06, vol: 0.13 })), [SIT + 0.2, () => sound.tune('67:.5 71:.5 74:1', { bpm: 200, voice: 'glass', vol: 0.09 })], ...[0, 0.2, 0.4].map((d): [number, () => void] => [LATE + d, () => sound.glide(240, 330, { dur: 0.18, type: 'triangle', vol: 0.07 })]), chord(sound, LATE + 1.4, [55, 62, 67, 71, 74, 79], { dur: 2.2, vol: 0.05 }), [LATE + 1.4, () => sound.complete()],
      ],
      shots: seen(tall, [{ at: 0, ...close }, { at: SING + 0.4, ...close }, { at: 4.6, turn: 2, pitch: 34, near: 0.62, high: 0.6, target: [4.5, 0, 4] }, { at: 5.4, turn: 2, pitch: 35, near: 0.6, high: 0.58, target: [6, 0, 4] }, { at: 7.8, ...wide }, { at: HOME - 0.2, ...wide }, { at: LOOK + 0.1, ...close, turn: -10, near: 0.07 }, { at: UNDER - 0.4, ...close, turn: -8, near: 0.068, target: [16.9, 0.28, 1.95] }, { at: PACK + 0.3, ...close, turn: -6, near: 0.068, target: [16.9, 0.28, 1.95] }, { at: SIT - 0.2, ...close, near: 0.066, target: [16.6, 0.28, 1.95] }, { at: SIT + 0.6, ...close, near: 0.066, target: [16.6, 0.28, 1.95] }, { at: SIT + 2, ...wide }, { at: END, ...wide }]),
      light: (t) => ({ night: 0.12 * hold(t, 0, 1, END - 0.7, END), sky: ['#7f9fd8', '#ffc9a0'], sun: '#ffcf96', much: 0.9 * hold(t, 0, 0.7, END - 0.7, END) }),
      play(t) {
        const gone = 1 - ramp(t, END - 0.25, END)
        PLOTS.forEach((h, i) => { const k = part(t, 0.35 + i * 0.27, 0.6 + i * 0.27); p.copy(h); p.y -= 0.02; huts.put(i, p, q.setFromEuler(e.set(0, 0.5 * (dice(i, 4) - 0.5), 0)), k > 0 ? HUT * pop(k) : 0) }); p.copy(SPARE).y -= 0.02; huts.put(PLOTS.length, p, q.setFromEuler(e.set(0, 0.15, 0)), HUT * pop(part(t, 1.95, 2.2)) || 0); huts.send()
        // ---------- in from the sea ----------
        trips.forEach(({ start, mid, end, go, long, turn }, i) => {
          const k = part(t, go, go + long), s = k * (2 - k), rest = ramp(k, 0.86, 1); way(start, mid, end, s, p); way(start, mid, end, Math.min(1, s + 0.01), a).sub(p); const yaw = Math.atan2(-a.z, a.x), turnTo = yaw + Math.atan2(Math.sin(turn - yaw), Math.cos(turn - yaw)) * rest
          p.y = -0.012 + 0.01 * Math.sin(t * 3 + i); him.put(i, p, q.setFromEuler(e.set(0.05 * Math.sin(t * 4 + i), k < 1 ? turnTo : turn + 0.12 * Math.sin(t * 1.4 + i * 1.7), 0, 'YXZ')), k > 0 ? 1.02 * ramp(k, 0, 0.06) * gone : 0); p.y = 0.004; wake.put(i, p, q.setFromEuler(e.set(0, k < 1 ? turnTo : turn, 0)), k > 0 && k < 1 ? one : 0)
        }); him.send(); wake.send()
        ladies.forEach(({ start, mid, shore, end, go }, i) => {
          const s = part(t, go, go + 3.6), w = part(t, go + 3.6, go + 4.7), inn = part(t, go + 4.7, go + 5), foot = w > 0 && w < 1; if (w <= 0) { way(start, mid, shore, s, p); way(start, mid, shore, Math.min(1, s + 0.01), a).sub(p) } else { p.lerpVectors(shore, end, w * 0.93); a.subVectors(end, shore); p.y = Math.max(0, floor(p.x, p.z)) + 0.02 * Math.abs(Math.sin(t * 17 + i)) * (foot ? 1 : 0) }
          const yaw = Math.atan2(-a.z, a.x || 0.001); her.put(i, p, q.setFromEuler(e.set(foot ? 0.24 * Math.sin(t * 17 + i) : 0, lerp(yaw, yaw - Math.PI, ramp(inn, 0.2, 1)), 0, 'YXZ')), s > 0 ? lerp(0.9, 0.62, w) : 0)
        }); her.send()
        // ---------- all but one ----------
        const come = part(t, HOME - 0.8, LOOK), leave = part(t, NO + 0.5, UNDER + 0.15), shake = hold(t, NO - 0.05, NO + 0.05, NO + 0.4, NO + 0.5), sniff = hold(t, LOOK + 0.1, LOOK + 0.25, NO - 0.15, NO), step = (come > 0 && come < 1) || (leave > 0 && leave < 1), u = HALT * ramp(come, 0, 1) + (1 - HALT) * ramp(leave, 0, 1)
        STEPS.getPointAt(u, p); STEPS.getTangentAt(Math.min(0.99, u), a); const heads = leave > 0 || come < 1 ? Math.atan2(-a.z, a.x) : 2.1; lady.visible = come > 0; p.y = Math.max(0, floor(p.x, p.z)) + 0.02 * Math.abs(Math.sin(t * 19)) * (step ? 1 : 0); lady.position.copy(p); lady.rotation.set(step ? 0.2 * Math.sin(t * 19) : 0, heads + 0.45 * Math.sin(t * 26) * shake, -0.25 * sniff + 0.05 * Math.sin(t * 14) * sniff, 'YXZ'); lady.scale.setScalar(LS)
        // The house gets up for her, and sits down again on top.
        const lift = hold(t, UNDER - 0.2, UNDER, UNDER + 0.15, UNDER + 0.32), nest = ramp(t, UNDER + 0.15, UNDER + 0.32); hers.position.set(HERS.x, HERS.y + 0.05 + 0.24 * lift + 0.15 * nest + 0.02 * boing(t, UNDER + 0.32, 20, 4), HERS.z); hers.rotation.z = 0.1 * nest + 0.06 * boing(t, UNDER + 0.32, 18, 3) - 0.12 * lift; if (leave >= 1) { lady.position.set(HERS.x - 0.02, HERS.y + 0.04, HERS.z + 0.12); lady.rotation.set(0, -Math.PI / 2 + 0.3 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 2.2)) }
        // ---------- somebody has to move out ----------
        const lay = ramp(t, 0.2, 2), sings = hold(t, SING, SING + 0.2, 5, 5.4), shock = hold(t, UNDER - 0.2, UNDER, UNDER + 0.4, UNDER + 0.7), packs = ramp(t, UNDER + 0.55, PACK), k = ramp(part(t, PACK + 0.3, SIT), 0, 1), walks = k > 0 && k < 1, sat = ramp(t, SIT, SIT + 0.3), bed = lay < 1 ? p.set(lerp(16.5, 17.36, lay), 0, lerp(2.3, 2.0, lay)) : p.copy(DOOR); if (k > 0) { trek.getPointAt(k, p); trek.getTangentAt(Math.min(0.99, k), a) }
        maid.g.position.copy(on(bed.x, bed.z)); maid.g.position.y += 0.035 * Math.abs(Math.sin((t - PACK) * 14)) * (walks || lay < 1 ? 1 : 0) + 0.1 * hop(t, UNDER - 0.15, UNDER + 0.2) - 0.05 * sat; maid.g.rotation.y = walks ? Math.atan2(a.x, a.z) : k >= 1 ? 0.1 : lay < 1 ? 1.2 : lerp(0.1, -1.4, ramp(t, NO + 0.6, NO + 0.9)); maid.walk((t - PACK) * 14, walks || lay < 1 ? 0.7 : 0); bag.visible = packs > 0.02; bag.scale.setScalar(Math.max(0.01, pop(packs))); maid.armL.rotation.x = packs > 0.1 ? -1.3 : -2.5 * Math.max(sings, shock); maid.armR.rotation.x = packs > 0.1 ? -0.4 : -2.5 * Math.max(sings, shock); maid.head.rotation.set(-0.25 * sings, 0, 0.14 * Math.sin(t * 5) * sings)
        const wakes = ramp(t, SIT - 1.1, SIT - 0.5); friend.g.visible = wakes > 0; friend.g.position.lerpVectors(on(16.16, 1.26), CHAT, wakes); friend.g.position.y = on(friend.g.position.x, friend.g.position.z).y - 0.05 * sat; friend.g.rotation.y = lerp(1.2, 0.2, sat); friend.armL.rotation.x = -2.5 * hold(t, SIT - 0.8, SIT - 0.5, SIT - 0.1, SIT + 0.1) - 1.2 * sat; friend.armR.rotation.x = -1.2 * sat; friend.head.rotation.z = -0.25 * sat; if (sat > 0) maid.head.rotation.z = 0.25 * sat
        duvet.visible = packs > 0.02; maid.g.updateMatrix(); p.set(0, 0.27, 0.15).applyMatrix4(maid.g.matrix); duvet.position.copy(p).lerp(a.lerpVectors(SEAT, CHAT, 0.5).add(V(0, 0.13, 0.11)), sat); duvet.rotation.y = maid.g.rotation.y * (1 - sat); duvet.scale.setScalar(0.8 * Math.max(0.01, pop(packs))); duvet.scale.x *= 1 + 0.35 * sat; duvet.scale.y *= 1 + 0.2 * sat
        notes.forEach((n, i) => { const c = (t * 0.9 + i / 4) % 1; n.visible = sings > 0.3; n.position.set(maid.g.position.x - 0.1 - 0.7 * c, maid.g.position.y + 0.45 + 0.5 * c + 0.05 * Math.sin(t * 5 + i), maid.g.position.z + 0.5 * c); n.scale.setScalar(Math.sin(c * Math.PI) + 0.01) })
      },
    }
  },
})
