import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, mould, onLand } from '@/engine/stagecraft'
import { elk } from '@/locations/norway/innlandet/models'
import { NAME, county, floor, fog, phone, quiet, reach, repaint, worker } from '../stage'

export const title = 'The white elk behind you'
const AT: [number, number] = [-2.55, -1.42], WHITE = { coat: '#fdfbf4', dark: '#efeae0', leg: '#f6f2e8', antler: '#fffdf6' }

export default defineFinale({
  text: 'Elk do not live in herds. A calf stays with its mother, and otherwise every elk keeps to itself. A whole hillside of them, and all of them white, is something nobody has seen. Nobody would believe the photographs either.',
  source: 'https://en.wikipedia.org/wiki/Moose',

  // Four people sit by the bog where the white elk has been seen. They look the wrong way. Behind them one eats their sandwich and another holds their coat, and up on the hill all the others walk out of the forest and stand still, letter by letter. All they get is one photograph.
  show(stage) {
    const { kit, root, sound, perform } = stage, HANG = 1.1, BITE = 3.5, LIFT = 5.9, CLEAR = 10.4, SMELL = 12.2, LOOK = 13.2, FLASH = 14.9, LEAVE = 15.9, END = 19.4
    const bog = stage.target('elk'), clock = { value: 0 }; quiet(stage, -7, 0.2, -4.5, 3.4, bog)
    const top = floor, name = onLand(stage, NAME, top, { at: AT, wide: 4.05, own: { Ä: [0.7, (p) => [p([0, 0], [0.35, 1], [0.7, 0]), p([0.17, 0.34], [0.53, 0.34]), ...[0.06, 0.64].map((x) => p([x - 0.03, 1.26], [x + 0.03, 1.26]))]] } }), mid: [number, number, number] = [AT[0] - 0.45, 0.6, AT[1] + 0.95]

    // The man who sits here for three years has gone home for a sandwich of his own.
    for (const o of bog.children) if (o.userData.live && o.position.x > 0.3 && o.position.z > 0.3) away(root, o)

    // ---------- all the white elk there are ----------
    const big = (bull: boolean) => mould((g) => elk(kit, g, { ...WHITE, bull, size: 0.205 })), herds = [crowd(root, big(true), 110), crowd(root, big(false), 110)]; herds.forEach((h) => (h.mesh.castShadow = true))
    const stand = name.strokes.flatMap((s) => (s.long < 0.1 ? [{ ...dots([s], 1)[0], calf: true }] : dots([s], 0.215).map((d) => ({ ...d, calf: false })))).map((d, i) => { let turn = d.turn; if (Math.cos(turn) < -0.05 || (Math.abs(Math.cos(turn)) < 0.35 && Math.sin(turn) > 0)) turn += Math.PI; return { p: name.put(d.x, d.y), turn: turn + (dice(i) - 0.5) * 0.24, calf: d.calf, bull: !d.calf && dice(i, 2) < 0.14, x: d.x, i } }).map((e) => { const at = LIFT + (CLEAR - LIFT - 0.7) * ((e.p.x - AT[0]) / 4.05 + 0.5) + 0.5 * dice(e.i, 4), from = V(e.p.x + 1.0 * (dice(e.i, 5) - 0.5), 0, e.p.z - 1.0 - 0.9 * dice(e.i, 6)); return { ...e, at, from, long: 1.7 + 0.7 * dice(e.i, 7) } })
    const near = reach([...stand.map((e): [number, number, number] => [e.p.x, e.p.z, e.at - 1.0]), ...[0.2, 0.6, 1, 1.4].map((x): [number, number, number] => [-3.8 + x, 1.15, 0.2])]), map = county(stage); repaint(stage, map, clock, { gone: map.aside((x, z) => { const { far, at } = near(x, z), low = near(x, z - 0.2); return far < 0.26 ? at : low.far < 0.2 ? low.at : -1 }) })
    // Two that have come closer. One of them is very useful for hanging a coat on.
    const L = V(-4.5, 0, 1.42), guest = elk(kit, root, { ...WHITE, size: 0.52 }), thief = elk(kit, root, { ...WHITE, size: 0.52, bull: false }), G0 = V(L.x + 0.86, 0, L.z - 0.28), H0 = V(L.x - 0.33, 0, L.z - 0.5); for (const v of [L, G0, H0]) v.y = top(v.x, v.z); L.y = Math.max(...[-0.6, -0.3, 0, 0.3, 0.6].map((o) => top(L.x + o, L.z))) - 0.015

    // ---------- the outing ----------
    const seat = kit.live(root); seat.position.copy(L); const trunk = kit.disk(seat, '#7d6a52', 0.075, 1.25, 0.625, 0.07, 0, 0.07, 10); trunk.rotation.z = Math.PI / 2; for (const s of [-1, 1]) kit.disk(seat, '#d9c39a', 0.066, 0.012, s * 0.63 + 0.006, 0.07, 0, 0.066, 10).rotation.z = Math.PI / 2
    const LOOKS = [['#e8b63e', { scarf: '#c8402f' }], ['#4f7f9a', { hat: '#6b7a4a', hair: '#b9aca0' }], ['#7a9a4f', { scarf: '#f4efe3' }], ['#c8553c', { hair: '#5a3a26' }]] as const, us = LOOKS.map(([c, dress], i) => { const g = worker(kit, root, c, { ...dress, trousers: '#33415e' }, 0.68); g.position.set(L.x - 0.48 + i * 0.32, L.y + (i === 3 ? 0 : 0.04), L.z + (i === 3 ? 0.02 : 0.05)); return g })
    const glasses = [0, 1].map((i) => { const g = kit.live(us[i]); for (const s of [-1, 1]) { const b = kit.disk(g, '#22242c', 0.03, 0.1, s * 0.034, 0, 0, 0.022, 10); b.rotation.x = Math.PI / 2 } kit.box(g, '#22242c', 0.03, 0.02, 0.05, 0, -0.01, 0.04); return g })
    const lunch = kit.live(root), bread = kit.live(lunch), rest = kit.live(lunch); kit.box(bread, '#d9a860', 0.085, 0.022, 0.09, 0.0, 0, 0); kit.box(bread, '#f6e08a', 0.09, 0.01, 0.094, 0, 0.022, 0); kit.box(bread, '#d9a860', 0.085, 0.022, 0.09, 0, 0.032, 0); kit.box(rest, '#d9a860', 0.03, 0.05, 0.085, -0.03, 0, 0)
    const flask = kit.live(root, L.x - 0.72, top(L.x - 0.72, L.z + 0.2), L.z + 0.2); kit.disk(flask, '#c8402f', 0.036, 0.14, 0, 0, 0, 0.036, 12); kit.disk(flask, '#d9dee2', 0.03, 0.04, 0, 0.14, 0, 0.028, 12)
    const coat = kit.live(root), RED = '#2f6fae'; { const m = kit.lathe(coat, RED, [[0.018, 0.0], [0.05, -0.02], [0.085, -0.12], [0.1, -0.27], [0.085, -0.272], [0.06, -0.1]], 0, 0, 0, 12); m.scale.z = 0.55; for (const s of [-1, 1]) kit.rod(coat, RED, [s * 0.045, -0.035, 0], [s * 0.115, -0.2, 0.01], 0.026); kit.box(coat, '#f2c230', 0.17, 0.022, 0.115, 0, -0.2, 0) }
    const cap = kit.live(root); kit.ball(cap, '#f2c230', 0.085, 0, 0, 0, 0.065); kit.ball(cap, '#ffffff', 0.024, 0, 0.07, 0)
    const camera = kit.live(us[2]), flash = kit.halo(root, '#ffffff', 2.4, L.x + 0.16, L.y + 0.45, L.z - 0.1, { always: true, strength: 1 }); flash.material.depthTest = false; kit.box(camera, '#22242c', 0.1, 0.065, 0.04); kit.disk(camera, '#3a3d48', 0.026, 0.05, 0, 0.032, 0.02, 0.024, 12).rotation.x = Math.PI / 2; kit.box(camera, '#e6e9ec', 0.03, 0.02, 0.02, 0.02, 0.065, 0)
    const photo = kit.live(root), front = kit.live(photo); kit.box(front, '#ffffff', 0.34, 0.38, 0.012, 0, -0.19, 0); kit.box(front, '#a8552c', 0.29, 0.27, 0.014, 0, -0.11, 0.001); { const e = kit.group(front, -0.01, -0.16, 0.016); e.scale.set(0.5, 0.5, 0.06); elk(kit, e, { ...WHITE, size: 0.62 }) }

    // ---------- a little morning fog on the hill, and it goes when they come ----------
    const mist = Array.from({ length: 22 }, (_, i) => { const x = AT[0] - 2.1 + (4.2 * i) / 21, z = AT[1] - 0.5 + 1.1 * dice(i, 1); return { f: fog(root, 1.0 + 0.5 * dice(i, 2), '#f4f1ea'), x, z, y: top(x, z), u: i / 21, i } })

    const p = V(), q = new T.Quaternion(), e = new T.Euler(), a = V(), b = V(), lifted = (u: number) => lerp(LIFT, CLEAR - 0.7, u)
    const HANGER = V(), antler = (o = V()) => o.set(0.02, 0.36, 0.2).applyMatrix4(guest.head.matrixWorld)
    const CHILL = [57, 60, 64, 69], WAKE = [57, 62, 66, 69, 64, 71, 74, 76]
    return {
      seconds: END,
      cues: [
        chord(sound, 0.1, [45, 52, 57], { dur: 3.2, vol: 0.04 }), ...beat(0.4, 0.75, 7, (i) => sound.note(CHILL[i % 4] + 12, { voice: 'glass', dur: 0.9, vol: 0.05 })), [HANG + 0.25, () => sound.hiss({ from: 900, to: 500, dur: 0.22, vol: 0.1 })], [HANG + 0.75, () => sound.note(88, { voice: 'wood', dur: 0.05, vol: 0.05 })],
        [BITE, () => { sound.hiss({ from: 2500, to: 1500, dur: 0.12, vol: 0.14 }); sound.note(52, { voice: 'wood', dur: 0.08, vol: 0.12 }) }], ...beat(BITE + 0.45, 0.26, 5, () => sound.hiss({ from: 1900, to: 1300, dur: 0.09, vol: 0.075 })), [BITE + 0.95, () => sound.tune('62:.5 61:1', { bpm: 170, voice: 'wood', vol: 0.09 })],
        [LIFT, () => sound.hiss({ from: 260, to: 700, dur: CLEAR - LIFT + 0.5, vol: 0.13 })], ...WAKE.map((n, i): Cue => [lifted((i + 0.3) / 8) + 0.55, () => { sound.note(n, { voice: 'organ', dur: 2.0, vol: 0.055 }); sound.note(n + 12, { voice: 'glass', dur: 1.6, vol: 0.075 }) }]), chord(sound, CLEAR + 0.2, [50, 57, 62, 66, 69], { dur: 2, vol: 0.035 }),
        [SMELL, () => sound.hiss({ from: 700, to: 300, dur: 0.4, vol: 0.13 })], [LOOK, () => sound.glide(220, 180, { dur: 0.5, vol: 0.05 })], [LOOK + 0.75, () => sound.note(43, { voice: 'wood', dur: 0.25, vol: 0.24 })], [LOOK + 0.8, () => sound.glide(420, 900, { dur: 0.35, vol: 0.06 })],
        [FLASH, () => { sound.note(93, { voice: 'wood', dur: 0.04, vol: 0.16 }); sound.hiss({ from: 5000, to: 1800, dur: 0.25, vol: 0.14 }) }], ...beat(FLASH + 0.3, 0.09, 8, (i) => sound.note(45 + (i % 3) * 3, { voice: 'wood', dur: 0.06, vol: 0.1 })), ...beat(LEAVE + 0.1, 0.24, 10, (i) => sound.note(i % 2 ? 48 : 43, { voice: 'wood', dur: 0.07, vol: 0.1 })),
        [LEAVE + 0.7, () => { perform('raft'); sound.tune('69:1 66:.5 69:.5 74:1 73:.5 74:2', { bpm: 190, voice: 'glass', vol: 0.09 }) }], chord(sound, LEAVE + 2.0, [38, 50, 57, 62, 66], { dur: 1.5 }),
      ],
      shots: phone([
        { at: 0, turn: -8, pitch: 26, near: 0.1, target: [L.x + 0.25, L.y + 0.32, L.z - 0.4] }, { at: LIFT - 0.7, turn: -4, pitch: 29, near: 0.092, target: [L.x + 0.3, L.y + 0.34, L.z - 0.45] }, { at: LIFT + 1.2, turn: -3, pitch: 47, near: 0.165, target: mid }, { at: CLEAR + 1.0, turn: -3, pitch: 49, near: 0.165, target: mid },
        { at: LOOK - 0.1, turn: -10, pitch: 33, near: 0.11, target: [L.x + 0.55, L.y + 0.32, L.z - 0.75] }, { at: LEAVE + 0.5, turn: -8, pitch: 33, near: 0.12, target: [L.x + 0.65, L.y + 0.32, L.z - 0.8] }, { at: LEAVE + 2.0, turn: -4, pitch: 46, near: 0.19, target: mid }, { at: END, turn: -4, pitch: 44, near: 0.23, target: [AT[0] - 0.1, 0.6, AT[1] + 1.1] },
      ]),
      light: (t) => { const f = 1 - ramp(t, LIFT, CLEAR); return { night: 0, sky: [f > 0.5 ? '#c3cbd0' : '#a9c4d6', '#ffe9cf'], sun: '#ffe2b8', much: (0.55 + 0.3 * f) * hold(t, 0, 0.8, END - 0.8, END) } },
      play(t) {
        clock.value = t
        // Out of the forest, and then nobody moves, apart from an ear. Then the flash.
        const n = [0, 0]; for (const { p: home, turn, calf, bull, x, i, at, from, long } of stand) {
          const go = part(t, at - long, at), step = go > 0 && go < 1 ? 1 : 0, face = Math.atan2(-(home.z - from.z), home.x - from.x), swing = turn - face - Math.round((turn - face) / (2 * Math.PI)) * 2 * Math.PI
          const k = bull ? 0 : 1, start = hop(t, FLASH + 0.12 + 0.05 * Math.abs(x), FLASH + 0.5 + 0.05 * Math.abs(x)), nod = 0.035 * Math.sin(t * 1.1 + i * 2.1), chew = 0.018 * Math.sin(t * 5 + i); p.lerpVectors(from, home, go); p.y = top(p.x, p.z) + 0.012 * step * Math.abs(Math.sin(t * 9 + i)) + 0.12 * start
          herds[k].put(n[k]++, p, q.setFromEuler(e.set(0, face + swing * ramp(go, 0.82, 1) + nod, chew * 0.6 + 0.12 * start + 0.05 * step * Math.sin(t * 9 + i), 'YXZ')), (calf ? 0.95 : 1) * part(go, 0, 0.08))
        }
        for (const k of [0, 1]) { while (n[k] < 110) herds[k].put(n[k]++, p, q, 0); herds[k].send() }
        mist.forEach(({ f, x, z, y, u, i }) => { const at = lifted(u) - 0.6, k = part(t, at, at + 1.6); f.s.position.set(x + 0.2 * Math.sin(t * 0.35 + i) + 0.8 * k * k, y + 0.25 + 0.5 * k * k, z); f.show(0.5 * ramp(t, 0, 0.7) * (1 - k)) })

        // The branch in the fog, and what grows under it.
        const go = ramp(t, LEAVE, END), walk = go > 0 && go < 1 ? Math.sin(t * 13) : 0; p.copy(G0); p.x += 1.3 * go; p.z += 0.12 * Math.sin(go * 2.4); p.y = top(p.x, p.z) + 0.012 * Math.abs(walk); guest.g.position.copy(p); guest.g.rotation.y = lerp(-2.5, -0.15, ramp(t, LEAVE - 0.35, LEAVE + 0.35)); guest.head.rotation.z = 0.05 * Math.sin(t * 1.7) + 0.1 * hop(t, HANG + 0.4, HANG + 0.8) + 0.12 * hold(t, LOOK, LOOK + 0.4, LEAVE - 0.4, LEAVE)
        guest.legs.forEach((l, i) => (l.rotation.z = 0.45 * walk * (i === 0 || i === 3 ? 1 : -1))); guest.g.updateMatrixWorld(true); antler(HANGER)
        const hung = ramp(t, HANG, HANG + 0.4), four = us[3]; a.copy(four.position).add(V(0.14, 0.36, 0.08)); b.copy(HANGER); coat.position.lerpVectors(a, b, hung); coat.position.y += 0.15 * hop(hung, 0, 1); coat.rotation.set(0.1 * Math.sin(t * 2.2), 0.3, 0.1 * Math.sin(t * 3) + 0.22 * walk); coat.visible = t > 0.02
        const capped = ramp(t, HANG + 0.55, HANG + 0.85); a.copy(four.position).add(V(0, 0.36, 0)); b.set(0.02, 0.35, -0.2).applyMatrix4(guest.head.matrixWorld); cap.position.lerpVectors(a, b, capped); cap.position.y += 0.18 * hop(capped, 0, 1); cap.rotation.z = 0.25 * capped

        // The other one is only here for the sandwich.
        const reach = hold(t, BITE - 1.0, BITE - 0.05, BITE + 0.15, BITE + 0.9), back = ramp(t, SMELL - 0.5, SMELL), chew = hold(t, BITE + 0.4, BITE + 0.5, BITE + 1.8, BITE + 2) * Math.sin(t * 24); thief.g.position.set(H0.x - 0.02, H0.y, H0.z - 0.12 + 0.12 * reach + 0.06 * back); thief.g.rotation.y = -Math.PI / 2 + 0.12; thief.head.rotation.z = -0.3 - 0.85 * reach - 0.18 * back + 0.05 * chew; thief.g.visible = guest.g.visible = t > 0
        const held = us[1], bite = t >= BITE; held.updateMatrixWorld(true); a.set(0.12, 0.235, 0.17).applyMatrix4(held.matrixWorld); const lift2 = hold(t, BITE - 1.6, BITE - 0.6, BITE + 1.9, BITE + 2.5)
        p.set(H0.x + 0.11, L.y + 0.4, L.z + 0.0); lunch.position.lerpVectors(a, p, lift2); lunch.rotation.set(0, 0.3, 0); bread.visible = !bite; rest.visible = bite && t < LOOK + 0.8

        // They look, very carefully, in the wrong direction.
        const turning = [0.55, 0.3, 0, 0.42].map((d) => ramp(t, LOOK + d, LOOK + d + 0.55)), jump = (i: number) => 0.13 * hop(t, LOOK + 0.75 + i * 0.05, LOOK + 1.1 + i * 0.05)
        us.forEach((g, i) => {
          const k = turning[i], y0 = L.y + (i === 3 ? 0 : 0.04), side = i < 2 ? -1 : 1; g.position.set(L.x - 0.48 + i * 0.32, y0 + jump(i), L.z + 0.05); g.rotation.set(0, (i === 3 ? 0.35 * hold(t, 0, 0.1, HANG + 0.9, HANG + 1.3) : 0.32 * Math.sin(t * 0.9 + i * 1.7)) * (1 - k) + side * 2.75 * k, 0)
          const scan = i < 2 && !(i === 1 && t > BITE - 1.8 && t < BITE + 2.6) ? 1 - ramp(t, LOOK + 0.4, LOOK + 0.8) : 0; for (const [j, m] of g.arms.entries()) m.rotation.set(-0.5 - 1.75 * scan, 0, (j ? -1 : 1) * 0.55 * scan)
          if (i < 2) { glasses[i].position.set(0, lerp(0.27, 0.44, scan), lerp(0.13, 0.12, scan)); glasses[i].rotation.x = 0.7 * (1 - scan) }
        })
        // The coat goes on the branch, the hat on the other one.
        us[3].arms[1].rotation.set(-1.1 - 0.9 * hold(t, HANG - 0.3, HANG + 0.2, HANG + 0.9, HANG + 1.2), 0, 1.25 * hold(t, HANG - 0.2, HANG + 0.1, HANG + 0.9, HANG + 1.2)); us[1].arms[1].rotation.x = lerp(us[1].arms[1].rotation.x, -2.3, lift2); us[1].arms[1].rotation.z = 0.35 * lift2
        const puzzled = hold(t, BITE + 0.9, BITE + 1.1, BITE + 2.1, BITE + 2.5); us[1].rotation.y = lerp(us[1].rotation.y, -1.2, puzzled); us[0].rotation.y = lerp(us[0].rotation.y, 0.7, 0.6 * puzzled)
        const aim = hold(t, FLASH - 0.6, FLASH - 0.25, FLASH + 0.5, FLASH + 0.9); camera.position.set(0, lerp(0.24, 0.43, aim), 0.14); for (const [j, m] of us[2].arms.entries()) m.rotation.set(-1.15 - 1.0 * aim, 0, (j ? -1 : 1) * 0.5)
        flash.visible = t > FLASH && t < FLASH + 0.35; flash.scale.setScalar(0.1 + 2.6 * (1 - part(t, FLASH, FLASH + 0.35)))
        // He wants his coat back. The others have their picture.
        const run = ramp(t, LEAVE + 0.45, END), f = us[3]; if (run > 0) { p.set(lerp(f.position.x, G0.x + 0.85, run), 0, lerp(f.position.z, G0.z + 0.16, run)); p.y = top(p.x, p.z) + 0.05 * Math.abs(Math.sin(t * 13)); f.position.copy(p); f.rotation.y = lerp(f.rotation.y, 1.5, ramp(run, 0, 0.1)); for (const m of f.arms) m.rotation.x = -1.9 + 0.3 * Math.sin(t * 13) }
        const show = ramp(t, LEAVE + 0.6, LEAVE + 1.0); photo.visible = show > 0; photo.position.set(us[2].position.x - 0.02, us[2].position.y + lerp(0.3, 0.68, show), us[2].position.z + 0.12); photo.scale.setScalar(Math.max(0.01, show)); photo.rotation.z = 0.06 * Math.sin(t * 5); if (show > 0) { us[2].rotation.y = lerp(us[2].rotation.y, 0, show); for (const [j, m] of us[2].arms.entries()) m.rotation.set(lerp(-1.15, -2.8, show), 0, (j ? -1 : 1) * 0.1); camera.position.y = 0.24; for (const i of [0, 1]) { us[i].rotation.y = lerp(us[i].rotation.y, i ? 0.7 : 0.9, show); us[i].position.y += 0.09 * show * Math.abs(Math.sin(t * 8 + i)) } }
      },
    }
  },
})
