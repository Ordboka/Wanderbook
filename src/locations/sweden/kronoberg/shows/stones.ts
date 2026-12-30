import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd, onLand } from '@/engine/stagecraft'
import { GROWN, NAME, field, folk, from, hush, level } from '../stage'

export const title = 'The last stone is a heavy one'
const AT: [number, number] = [-8.5, -9.1], LOOK = -150, WIDE = 11.2

export default defineFinale({
  text: 'At Sävsjö manor, in the east of the county, there is a stone wall half a kilometre long and between four and ten metres wide. Every stone in it was moved by hand. Nobody needs a wall as wide as that. But they had to put the stones somewhere.',
  source: 'https://www.naturkartan.se/en/kronobergs-lan/stenmur-savsjo-sateri',

  // Six people clear a field, and what they throw out becomes a wall that says where this is. One stone is left, and it will not move until it opens its eyes. Then it goes and lies down in the gap.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage; hush(stage, -17, 0, -15, -4)
    const CLONK = [0.45, 0.95, 1.45], FED = 1.75, GO = 2.4, CLEAR = 10.4, HEAVE = [11.5, 12.15], EYES = 12.8, STAND = 13.35, WALK = 14.5, THERE = 15.9, CURL = 16.15, SNORE = [17.1, 18.2], END = 19.4
    const floor = level(), sheet = onLand(stage, NAME, floor, { at: AT, wide: WIDE, yaw: LOOK, own: GROWN }), { put, size } = sheet, ry = (LOOK * Math.PI) / 180, side = V(Math.cos(ry), 0, -Math.sin(ry)), out = V(Math.sin(ry), 0, Math.cos(ry)), aim = (x: number, y: number, up = 0): [number, number, number] => { const v = put(x, y); return [v.x, v.y + up, v.z] }
    field(root, put, new T.MeshStandardMaterial({ color: '#7c9f4a', roughness: 1 }), [-4.35, 4.45, -1.78, 0.84], 0.075); field(root, put, new T.MeshStandardMaterial({ color: '#7a5a40', roughness: 1 }), [-4.15, 4.2, -1.66, -0.7], 0.092)
    // Furrows, so that it looks like something that people hope to grow oats on.
    { const dark = new T.MeshStandardMaterial({ color: '#694b34', roughness: 1 }); for (let i = 0; i < 6; i++) field(root, put, dark, [-4, 4.05, -1.6 + i * 0.15, -1.555 + i * 0.15], 0.1, 0.16) }

    // ---------- every stone, where it lay and where it ends up ----------
    const gee = sheet.strokes.filter((s) => s.letter === 8)[0], bar = [0, 0.05, 0.1, 0.14].map((k) => gee.at(k)), home = V((bar[0].x + bar[2].x) / 2 + 0.03, bar[0].y), GREY = ['#d3cfc4', '#b9b6ae', '#e2ddd0', '#c6c4bd', '#a9b09c', '#ece6d8']
    const wall = [0, 1].flatMap((up) => dots(sheet.strokes, up ? 0.15 : 0.088).map((d) => ({ ...d, up }))).filter((d) => !(d.letter === 8 && d.x > home.x - 0.2 && Math.abs(d.y - home.y) < 0.075))
    const heap = crowd(root, new T.DodecahedronGeometry(1, 0), wall.length, new T.MeshStandardMaterial({ roughness: 0.95, flatShading: true })); heap.mesh.castShadow = true
    const p = V(), q = new T.Quaternion(), e = new T.Euler(), s3 = V(), SPAN = 4.02, half = (x: number) => (x < 0 ? 0 : 1), when = (x: number) => GO + 0.35 + (part(x, half(x) ? 0 : -SPAN, half(x) ? SPAN : 0)) * (CLEAR - GO - 0.6)
    const stones = wall.map((d, i) => { const r = (d.up ? 0.05 : 0.066) * (0.82 + 0.42 * dice(i, 1)) * size, sx = Math.max(-3.95, Math.min(3.45, d.x + (dice(i, 2) - 0.5) * 0.5)), sy = -0.79 - 0.8 * dice(i, 3), a = put(sx, sy), b = put(d.x + 0.02 * (dice(i, 4) - 0.5), d.y + 0.02 * (dice(i, 5) - 0.5)); a.y += r * 0.45 + 0.085; b.y += r * 0.55 + (d.up ? 0.17 : 0.07); return { d, r, a, b, sx, sy, at: when(sx) + 0.1 * dice(i, 6) + (d.up ? 0.12 : 0), spin: dice(i, 7) * 6, i } })
    stones.forEach((s, i) => heap.tint(i, s.d.up && i % 4 === 0 ? '#7f9a5a' : GREY[Math.floor(dice(i, 8) * GREY.length)]))
    // The one that he hits with his hoe, three times over.
    const FIRST = put(-3.75, -1.2)

    // ---------- the people ----------
    const COATS = ['#c8503f', '#4a6f9a', '#e0b050', '#5f8a6a', '#b0608a', '#d8843f'], team = COATS.map((c, i) => folk(kit, root, c, { hair: ['#8a5a34', '#d9b25a', '#c9c5bd', '#3a2c26'][i % 4], trousers: '#4a4640', ...(i % 2 ? { skirt: '#4a4f66', scarf: ['#f4efe3', '#e8b84a', '#a8c8d8'][(i - 1) / 2] } : { hat: ['#6a5038', '#c9a868', '#4a4038'][i / 2] }) }, [1, 0.96, 0.78, 1, 0.94, 0.74][i])), hoe = kit.live(root); kit.rod(hoe, '#a87a4c', [0, 0, 0], [0, 0, 0.6], 0.014); kit.box(hoe, '#7f8a92', 0.13, 0.12, 0.02, 0, -0.12, 0.59)
    const lever = kit.live(root); kit.rod(lever, '#8a6844', [0, 0, 0], [0, 0, 1], 0.022)

    // ---------- the last stone ----------
    const troll = kit.live(root), skin = '#b9b6aa', body = kit.live(troll), moss = '#6f9a4a'; const lump = kit.mesh(body, new T.DodecahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: skin, roughness: 0.95, flatShading: true })); lump.scale.set(0.42, 0.34, 0.36); lump.position.y = 0.3
    const cap = kit.mesh(body, new T.DodecahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: moss, roughness: 1, flatShading: true })); cap.scale.set(0.35, 0.2, 0.3); cap.position.set(-0.02, 0.5, -0.03); kit.spruce(body, -0.1, -0.05, 0.34, 0.66, { color: '#33764f' }); for (const [x, y, z] of [[0.16, 0.66, 0.04], [0.06, 0.7, -0.08], [0.22, 0.6, -0.08]]) kit.ball(body, '#d8202c', 0.022, x, y, z)
    const head = kit.live(troll), face = '#c9bfa8'; kit.ball(head, face, 0.21, 0, 0, 0, 0.18, 0.19); const nose = kit.ball(head, '#c99a86', 0.065, 0, -0.03, 0.22, 0.06, 0.12); nose.rotation.x = 0.35; for (const s of [-1, 1]) { const ear = kit.cone(head, face, 0.055, 0.2, s * 0.17, 0.02, 0, 6); ear.rotation.z = -s * 1.15; kit.ball(head, moss, 0.09, s * 0.09, 0.15, -0.04, 0.07, 0.11) } kit.ball(head, moss, 0.12, 0, 0.16, -0.05, 0.08, 0.12); kit.box(head, '#6a4a40', 0.13, 0.014, 0.02, 0, -0.105, 0.155)
    const eyes = [-1, 1].map((s) => { const o = kit.live(head, s * 0.078, 0.045, 0.165); kit.ball(o, '#fdf6d8', 0.042, 0, 0, 0, 0.042, 0.03); kit.ball(o, '#241d2b', 0.018, 0, -0.004, 0.028); return o }), lids = [-1, 1].map((s) => { const o = kit.live(head, s * 0.078, 0.045, 0.168); kit.ball(o, '#b0a58e', 0.046, 0, 0, 0, 0.046, 0.034); return o })
    const legs = [-1, 1].map((s) => { const l = kit.live(troll, s * 0.17, 0.3, 0); kit.rod(l, skin, [0, 0, 0], [0, -0.24, 0], 0.085); kit.ball(l, skin, 0.12, 0, -0.25, 0.05, 0.06, 0.16); return l }), arms = [-1, 1].map((s) => { const a = kit.live(troll, s * 0.36, 0.6, 0.02); kit.rod(a, skin, [0, 0, 0], [s * 0.07, -0.34, 0.03], 0.065); kit.ball(a, face, 0.09, s * 0.075, -0.39, 0.04); return a }), tail = kit.live(troll, 0, 0.32, -0.3); kit.tube(tail, skin, [[0, 0, 0], [0.1, -0.12, -0.16], [0.26, -0.14, -0.2], [0.36, 0, -0.18]], 0.026); kit.ball(tail, moss, 0.06, 0.37, 0.03, -0.18)
    const LIES = V(3.8, -1.12), BIG = 0.86, bed = home, zs = [0, 1, 2].map(() => { const g = kit.live(root); for (const [a, b] of [[[-0.5, 0.5, 0], [0.5, 0.5, 0]], [[0.5, 0.5, 0], [-0.5, -0.5, 0]], [[-0.5, -0.5, 0], [0.5, -0.5, 0]]] as [[number, number, number], [number, number, number]][]) kit.rod(g, kit.lit('#fdfaf0'), a, b, 0.12); return g })

    const mid = aim(0.05, -0.32, 0.6), WORK = '55:.5 55:.5 59:.5 62:.5 60:.5 59:.5 57:1 54:.5 54:.5 57:.5 60:.5 59:.5 57:.5 55:1 55:.5 59:.5 62:.5 67:.5 66:.5 64:.5 62:1 60:.5 59:.5 57:.5 54:.5 55:2'
    const knock = (i: number): Cue => [CLONK[i], () => { sound.note(88 + i * 3, { voice: 'glass', dur: 0.3, vol: 0.12 }); sound.note(52, { voice: 'wood', dur: 0.08, vol: 0.3 }); sparks.burst(FIRST.clone().addScaledVector(side, i * 0.15).setY(FIRST.y + 0.1), { n: 7, colors: ['#ffe9a0', '#ffffff'], up: 1.1, speed: 0.9, size: 0.022 }) }]
    return {
      seconds: END,
      cues: [
        ...[0, 1, 2].map(knock), [FED, () => sound.tune('55:.5 51:1', { bpm: 190, voice: 'brass', vol: 0.05 })], [GO + 0.1, () => sound.tune(WORK, { bpm: 200, voice: 'wood', vol: 0.15 })], ...beat(GO + 0.4, 0.1, 79, (i) => sound.note(38 + ((i * 7) % 11), { voice: 'wood', dur: 0.05, vol: 0.1 + 0.07 * (i % 3 === 0 ? 1 : 0) })), ...beat(GO + 0.1, 1.2, 6, (i) => { for (const n of [[43, 50, 59], [42, 50, 57], [43, 50, 59], [40, 47, 55], [45, 52, 60], [42, 50, 57]][i]) sound.note(n, { voice: 'organ', dur: 1.1, vol: 0.025 }) }),
        ...HEAVE.map((h, i): Cue => [h, () => { sound.glide(120 + i * 20, 190 + i * 30, { dur: 0.45, type: 'sawtooth', vol: 0.05 }); sound.note(31, { voice: 'wood', dur: 0.2, vol: 0.25 }) }]), [EYES, () => { sound.note(74, { voice: 'wood', dur: 0.06, vol: 0.18 }); sound.note(74, { voice: 'wood', dur: 0.06, vol: 0.18, delay: 0.16 }) }], [STAND, () => { sound.glide(60, 110, { dur: 0.8, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 300, to: 700, dur: 0.7, vol: 0.14 }); sparks.burst(put(LIES.x, LIES.y, 0.1), { n: 22, colors: ['#7a5a40', '#694b34'], up: 1.3, speed: 1, size: 0.04 }) }], [STAND + 0.1, () => sound.tune('79:.2 84:.2 79:.3', { bpm: 330, voice: 'glass', vol: 0.06 })],
        ...beat(WALK + 0.12, 0.35, 4, (i) => { sound.note(29 + (i % 2) * 3, { voice: 'wood', dur: 0.25, vol: 0.35 }) }), [CURL + 0.4, () => { sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.hiss({ from: 700, to: 250, dur: 0.6, vol: 0.12 }) }], ...SNORE.map((s): Cue => [s - 0.35, () => { sound.glide(70, 98, { dur: 0.55, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 900, to: 350, dur: 0.6, vol: 0.09, delay: 0.55 }) }]), [SNORE[0] + 0.1, () => { perform('vaxjo'); sound.tune('67:.5 71:.5 74:.5 79:2', { bpm: 200, voice: 'glass', vol: 0.09 }) }], chord(sound, SNORE[0] + 0.1, [43, 50, 55, 59, 62], { dur: 2 }),
      ],
      shots: [
        { at: 0, turn: from(LOOK) + 8, pitch: 15, near: 0.058, target: aim(-3.62, -1.15, 0.36) }, { at: GO - 0.2, turn: from(LOOK) + 4, pitch: 18, near: 0.066, target: aim(-3.5, -1.05, 0.36) }, { at: GO + 1.7, turn: from(LOOK), pitch: 30, near: 0.17, target: aim(-2.6, -0.6, 0.4) }, { at: 7.2, turn: from(LOOK), pitch: 42, near: 0.305, target: mid }, { at: CLEAR, turn: from(LOOK), pitch: 44, near: 0.305, target: mid },
        { at: HEAVE[0] - 0.2, turn: from(LOOK) - 4, pitch: 14, near: 0.08, target: aim(3.7, -1.05, 0.42) }, { at: STAND, turn: from(LOOK) - 4, pitch: 14, near: 0.078, target: aim(3.7, -1.05, 0.45) }, { at: WALK, turn: from(LOOK) - 3, pitch: 17, near: 0.1, target: aim(3.7, -0.8, 0.55) }, { at: CURL + 0.4, turn: from(LOOK), pitch: 24, near: 0.105, target: aim(3.6, -0.35, 0.4) }, { at: SNORE[0] + 0.25, turn: from(LOOK), pitch: 42, near: 0.3, target: mid }, { at: END, turn: from(LOOK), pitch: 41, near: 0.305, target: mid },
      ],
      light: (t) => ({ night: 0.12 * hold(t, 0, 0.8, 8, 12), sky: ['#8fa6b4', '#f3e3bd'], sun: '#ffe6b0', much: 0.85 * hold(t, 0, 0.8, END - 0.8, END) }),
      play(t) {
        // ---------- off the field, into the wall ----------
        stones.forEach(({ d, r, a, b, at, spin, i }) => {
          const k = part(t, at, at + 0.55); p.lerpVectors(a, b, k); p.y += (0.75 + 0.25 * dice(i, 9)) * hop(k, 0, 1); if (k >= 1) p.y += 0.04 * boing(t, at + 0.55, 26, 9) + SNORE.reduce((m, s) => m + 0.16 * hop(t, s + (4 - d.x) * 0.045, s + 0.3 + (4 - d.x) * 0.045), 0)
          heap.put(i, p, q.setFromEuler(e.set(spin + k * 5, spin * 2, k * 4)), s3.set(r * 1.18, r * 0.85, r))
        }); heap.send()

        // ---------- six people in two rows ----------
        const front = [0, 1].map((h) => lerp(h ? 0.02 : -SPAN, h ? 3.5 : 0, part(t, GO, CLEAR - 0.15)))
        team.forEach((f, i) => {
          const h = i < 3 ? 0 : 1, row = [-1.5, -1.18, -0.86][i % 3], working = t > GO && t < CLEAR ? 1 : 0, me = i === 0; let x = front[h] - 0.12 + 0.05 * Math.sin(i * 2), y = row, a = ry + 1.2, lean = 0, up = 0
          if (me && t < GO) { x = -3.98; y = -1.2; a = ry + 1.35 } else if (me) y = lerp(-1.2, row, ramp(t, GO, GO + 0.8)); if (h === 0 && !me) x -= 0.12 * (1 - ramp(t, GO, GO + 0.5))
          const beat0 = t * 8.4 + i * 1.9, stoop = working * (0.5 + 0.5 * Math.sin(beat0)); lean = 0.75 * stoop; up = working * 0.03 * Math.abs(Math.sin(beat0))
          // All of them against one stone.
          const posts = [[3.3, -1.3], [3.36, -0.98], [3.28, -1.12], [3.44, -1.42], [3.5, -0.88], [3.42, -1.2]][i], come = ramp(t, CLEAR - 0.1, HEAVE[0] - 0.25), push = HEAVE.reduce((m, q0) => m + hold(t, q0 - 0.12, q0 + 0.12, q0 + 0.35, q0 + 0.5), 0), flee = ramp(t, STAND - 0.2, STAND + 0.25), look = ramp(t, WALK, WALK + 0.8)
          if (come > 0) { x = lerp(x, posts[0], come); y = lerp(y, posts[1], come); up = 0.04 * Math.abs(Math.sin(t * 16 + i)) * (come < 1 ? 1 : 0); a = ry + 1.55; lean = 0.32 * come + 0.18 * push; x += 0.025 * push } if (flee > 0) { x = lerp(x, posts[0] - 0.72 + 0.2 * (i % 2), flee); y = lerp(y, posts[1] + (posts[1] > -1.15 ? 0.03 : -0.06), flee); up = 0.26 * hop(flee, 0, 1); lean = lerp(lean, -0.12, flee); a = ry + lerp(1.55, 2.15, look) - 1.6 * ramp(t, SNORE[0] - 0.3, SNORE[0] + 0.1) } const glad = hold(t, SNORE[0] + 0.2, SNORE[0] + 0.5, END - 0.4, END)
          p.copy(put(x, y)); f.g.position.copy(p); f.g.position.y += 0.1 + up + 0.06 * glad * Math.abs(Math.sin(t * 8 + i)); f.g.rotation.set(lean, a, 0, 'YXZ')
          const dig = me && t < FED ? 1 : 0, swing = CLONK.reduce((m, c) => m + hold(t, c - 0.36, c - 0.16, c - 0.1, c), 0), gone = me ? ramp(t, FED, FED + 0.3) * (1 - ramp(t, GO, GO + 0.2)) : 0; f.arms.forEach((m, s) => m.rotation.set(dig ? -1.0 - 1.1 * swing : come > 0 ? lerp(-1.5, -2.5, flee * (1 - look)) * come * (1 - 0.8 * look) - 2.4 * glad : working ? -1.1 - 1.7 * (1 - stoop) : -0.2 - 0.9 * gone, 0, dig ? (s ? -0.25 : 0.25) : 0))
          if (me) { f.g.updateMatrix(); const fly = part(t, FED, FED + 0.55); p.set(0.02, 0.2 + 0.24 * swing, 0.12).applyMatrix4(f.g.matrix); hoe.visible = t < GO + 0.4; hoe.position.copy(p); hoe.rotation.set(0.26 - 1.35 * swing, a, 0, 'YXZ'); if (fly > 0) { hoe.position.addScaledVector(side, -0.9 * fly).addScaledVector(out, 0.35 * fly); hoe.position.y = lerp(p.y, put(-4.3, -1.4).y + 0.06, fly) + 0.6 * hop(fly, 0, 1); hoe.rotation.x = 0.26 + 6.28 * fly - 0.24 * fly } }
        })
        const pry = hold(t, HEAVE[0] - 0.4, HEAVE[0] - 0.2, STAND - 0.15, STAND + 0.1), heave = HEAVE.reduce((m, h) => m + hold(t, h - 0.12, h + 0.12, h + 0.35, h + 0.5), 0); lever.visible = pry > 0.02; lever.position.copy(put(3.15, -1.24)); lever.position.y += 0.47 - 0.12 * heave; lever.rotation.set(0.42 - 0.12 * heave, ry + Math.PI / 2, 0, 'YXZ'); lever.scale.set(1, 1, 0.72 * Math.max(0.01, pry))

        // ---------- and then it opens its eyes ----------
        const rise = ramp(t, STAND, STAND + 0.55) * (1 - ramp(t, CURL, CURL + 0.6)), go = part(t, WALK, THERE), step = go > 0 && go < 1 ? 1 : 0, sleep = ramp(t, CURL + 0.35, CURL + 0.6), u = ramp(go, 0, 1), via = V(4.62, 0.1), sx = (1 - u) ** 2 * LIES.x + 2 * u * (1 - u) * via.x + u * u * bed.x, sy = (1 - u) ** 2 * LIES.y + 2 * u * (1 - u) * via.y + u * u * bed.y, dx = 2 * (1 - u) * (via.x - LIES.x) + 2 * u * (bed.x - via.x), dy = 2 * (1 - u) * (via.y - LIES.y) + 2 * u * (bed.y - via.y)
        const breath = SNORE.reduce((m, s) => m + hold(t, s - 0.4, s + 0.05, s + 0.15, s + 0.6), 0), size1 = BIG * lerp(1, 0.74, ramp(go, 0.4, 1)); put(sx, sy, 0, p); troll.position.copy(p); troll.position.y += 0.08 + 0.05 * step * Math.abs(Math.sin(go * Math.PI * 4)) - 0.06 * (1 - rise); const heading = ry + Math.atan2(dx, -dy); let turn = ry + 0.25 - 0.75 * hold(t, STAND + 0.2, STAND + 0.6, WALK - 0.1, WALK); if (go > 0) turn = lerp(turn, heading, hold(go, 0, 0.12, 2, 3)); if (go > 0.86) turn = lerp(heading, ry + (heading - ry > Math.PI ? Math.PI * 2 : heading - ry < -Math.PI ? -Math.PI * 2 : 0) - 0.1, ramp(t, THERE - 0.2, CURL + 0.1))
        troll.rotation.set(0.05 * heave * (t < EYES ? 1 : 0) + 0.02 * Math.sin(t * 40) * heave, turn, 0.09 * step * Math.sin(go * Math.PI * 4), 'YXZ'); troll.scale.set(size1 * (1 + 0.05 * breath), size1 * (1 + 0.1 * breath), size1 * (1 + 0.05 * breath))
        body.position.y = 0.26 * rise; head.position.set(0, lerp(0.24, 0.66, rise), lerp(0.19, 0.33, rise)); head.rotation.set(lerp(0.3, 0.05, rise), 0.7 * (hold(t, STAND + 0.65, STAND + 0.85, STAND + 1.0, STAND + 1.15) - 0.6 * hold(t, EYES + 0.15, EYES + 0.25, EYES + 0.4, EYES + 0.5)), 0); const awake = ramp(t, EYES - 0.35, EYES - 0.1); head.scale.setScalar(Math.max(0.01, awake)); head.visible = awake > 0.02
        const shut = 1 - ramp(t, EYES, EYES + 0.08) * (1 - sleep) + hold(t, EYES + 0.2, EYES + 0.25, EYES + 0.29, EYES + 0.35); lids.forEach((l) => l.scale.set(1, Math.max(0.01, Math.min(1, shut)), 1)); eyes.forEach((o) => o.scale.setScalar(1.05))
        legs.forEach((l, i) => { l.visible = rise > 0.05; l.scale.setScalar(Math.max(0.05, rise)); l.rotation.x = 0.6 * step * Math.sin(go * Math.PI * 4 + i * Math.PI) }); arms.forEach((m, i) => { m.visible = rise > 0.05; m.scale.setScalar(Math.max(0.05, rise)); m.rotation.set(-0.5 * step * Math.sin(go * Math.PI * 4 + i * Math.PI) - 2.4 * hold(t, STAND + 0.35, STAND + 0.55, STAND + 0.65, STAND + 0.85), 0, 0) }); tail.scale.setScalar(Math.max(0.05, rise)); tail.visible = rise > 0.05; tail.rotation.y = 0.4 * Math.sin(t * 5)
        zs.forEach((z, i) => { const k = part(t, SNORE[0] - 0.1 + i * 0.35, SNORE[0] + 1.7 + i * 0.35); z.visible = k > 0 && k < 1; z.position.copy(put(bed.x, bed.y)).addScaledVector(side, 0.15 + 0.5 * k); z.position.y += 0.6 + 1.1 * k; z.rotation.set(0, ry, 0.25 * Math.sin(k * 8)); z.scale.setScalar(Math.max(0.01, (0.12 + 0.14 * k) * pop(part(k, 0, 0.15)) * (1 - part(k, 0.85, 1)))) })
      },
    }
  },
})
