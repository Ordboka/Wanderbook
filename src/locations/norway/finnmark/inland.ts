// What happens on the high plain: a lake that freezes, a race that goes wrong, a house that grows, and trees on foot.
import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Cue } from '@/engine/party'
import { reindeer } from '../shared'
import type { Stage } from './alta/stage'
import type { Rest } from './nordkapp/rest'

export function inland({ kit, root, sound, sparks, act, secret, nap, show, height, spots }: Stage) {
  const chips = (at: T.Object3D, y = 0.1, n = 8) => sparks.burst(at.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, y, 0)), { n, colors: ['#ffffff', '#cfe8f2'], up: 0.9, speed: 0.6, size: 0.035 })

  // ---------- the lake, and a hole in it ----------
  {
    const [x, z] = spots.vidda, spot = kit.live(root, x, height(x, z), z), rim = (k: number): [number, number][] => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU, r = k * (0.88 + 0.2 * dice(i, 4)); return [Math.cos(a) * 1.35 * r, Math.sin(a) * 0.95 * r] })
    kit.area(spot, '#a89a6c', rim(1.08), { y: -0.02, h: 0.03 }); kit.area(spot, kit.water('#2b7ea6', '#86cfdb'), rim(1), { y: -0.01, h: 0.035 })
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; kit.ball(spot, i % 2 ? '#8d8a82' : '#a09c92', 0.07 + 0.05 * dice(i), Math.cos(a) * 1.42, 0.02, Math.sin(a) * 1.02, 0.05) }
    const ice = kit.live(spot, 0, 0.02, 0); kit.area(ice, '#dceef4', rim(1.02), { h: 0.02 }); kit.area(ice, '#f4fafc', [[-0.8, -0.3], [-0.1, -0.5], [0.4, -0.35], [0.1, -0.05], [-0.6, 0.05]], { y: 0.004, h: 0.02 })
    const hole = kit.live(spot, 0.32, 0.043, 0.12); kit.disk(hole, '#123f58', 0.1, 0.006); kit.ring(hole, '#ffffff', 0.105, 0.012).rotation.x = Math.PI / 2
    const fisher = kit.person(spot, 0, 0, 0, { coat: '#2f5f9a', trousers: '#3a3f4a', hat: '#c8372d', size: 0.95 }), skin = kit.live(spot, -0.12, 0.045, 0.12); kit.ball(skin, '#b99b78', 0.2, 0, 0, 0, 0.025, 0.15); kit.ball(skin, '#e6d9c6', 0.1, 0.1, 0.005, 0, 0.025, 0.09)
    const drill = kit.live(spot); kit.rod(drill, '#d8573c', [0, 0, 0], [0, 0.24, 0], 0.02); kit.rod(drill, '#4a4f58', [0, 0.24, 0], [0.07, 0.24, 0], 0.014); kit.rod(drill, '#4a4f58', [0.07, 0.24, 0], [0.07, 0.35, 0], 0.014); kit.rod(drill, '#4a4f58', [0.07, 0.35, 0], [0, 0.35, 0], 0.014)
    const stick = kit.live(fisher.armR, 0.03, -0.14, 0); kit.rod(stick, '#7a5236', [0, 0, 0], [0.05, -0.2, 0.05], 0.012)
    const tip = new T.Vector3(), up = new T.Vector3(0, 1, 0), cord = kit.live(spot); kit.disk(cord, kit.lit('#ffffff'), 0.006, 1, 0, 0, 0, 0.006, 5)
    // An Arctic char: green back, red belly, white edges on the fins.
    const char = kit.live(spot); kit.ball(char, '#5f7a5a', 0.42, 0, 0, 0, 0.15, 0.11); kit.ball(char, '#e2583a', 0.37, 0.02, -0.05, 0, 0.115, 0.1); kit.cut(char, '#c8482f', [[-0.36, 0], [-0.62, 0.19], [-0.54, 0], [-0.62, -0.19]], 0.03); kit.cut(char, '#5f7a5a', [[-0.08, 0.1], [0.12, 0.12], [-0.1, 0.25]], 0.025); for (const s of [-1, 1]) { kit.ball(char, '#f4f1e6', 0.036, 0.3, 0.035, s * 0.082); kit.ball(char, '#1d1a22', 0.02, 0.315, 0.035, s * 0.105); kit.cut(char, '#f4e9dc', [[0.05, -0.1], [0.16, -0.12], [0.02, -0.22]], 0.02, 0, 0, s * 0.06) }
    nap('vidda', [spot])
    act('vidda', spot, {
      seconds: 12,
      cues: [[0.3, () => sound.tune('84 83 88 86 91', { bpm: 260, voice: 'glass', vol: 0.06 })], ...[2.4, 2.8, 3.2, 3.6].map((a): Cue => [a, () => { sound.hiss({ from: 900, to: 1800, dur: 0.3, vol: 0.12 }); chips(hole) }]), [4.6, () => sound.note(72, { voice: 'glass', dur: 0.3, vol: 0.06 })], [6, () => sound.tune('48 48 r 48 50 52', { bpm: 330, voice: 'wood', vol: 0.18 })], [7.2, () => { sound.note(38, { voice: 'wood', vol: 0.3 }); sound.hiss({ from: 2400, to: 500, dur: 0.6, vol: 0.2 }); chips(hole, 0.1, 40) }], [8.1, () => { sound.note(43, { voice: 'wood', vol: 0.25 }); sound.tune('67:.5 72:.5 76:1.5', { bpm: 210, voice: 'brass', vol: 0.08, delay: 0.2 }) }], [10.5, () => sound.hiss({ from: 500, to: 260, dur: 1, vol: 0.1 })]],
      play(t) {
        const frost = hold(t, 0.2, 1.9, 10.5, 11.6); show(ice, frost); ice.scale.y = Math.max(0.01, Math.min(1, frost * 3)); ice.visible = frost > 0.01
        const here = hold(t, 1.8, 2.1, 10.2, 10.6); show(fisher.g, 0.95 * here); show(skin, hold(t, 4, 4.3, 10.2, 10.6)); show(drill, hold(t, 2, 2.2, 4, 4.2)); drill.position.set(0.32, 0.12 - 0.12 * part(t, 2.3, 3.9), 0.12); drill.rotation.y = -t * 9
        const split = pop(part(t, 7.15, 7.6)); show(hole, hold(t, 2.4, 3.8, 10.4, 10.8)); hole.scale.x = hole.scale.z = Math.max(0.01, hold(t, 2.4, 3.8, 10.4, 10.8) * (1 + 2.6 * (t > 7.15 ? split : 0)))
        const sit = ramp(t, 4, 4.4) * (1 - ramp(t, 7.1, 7.3)), tug = hold(t, 5.9, 6.1, 7.1, 7.2), sleep = hold(t, 4.8, 5.4, 5.8, 5.95), fall = hop(t, 7.15, 7.8), joy = hold(t, 8.3, 8.6, 9.8, 10.1)
        fisher.g.position.set(lerp(0.1, -0.12, ramp(t, 4, 4.4)) + 0.17 * tug * (0.6 + 0.4 * Math.sin(t * 16)) - 0.3 * ramp(t, 7.15, 7.8), 0.045 - 0.13 * sit + 0.35 * fall + 0.1 * joy * Math.abs(Math.sin(t * 8)), 0.12); fisher.g.rotation.set(0, 1.4, 0.0); fisher.g.rotation.x = 0.35 * tug - 0.5 * fall; fisher.legL.rotation.x = fisher.legR.rotation.x = -1.45 * sit; fisher.head.rotation.x = 0.6 * sleep + 0.05 * Math.sin(t * 2) * sleep
        fisher.armR.rotation.x = t < 4 ? -1.2 + 0.25 * Math.sin(t * 9) : lerp(-1.1 - 0.5 * tug, -2.7, joy); fisher.armL.rotation.x = t < 4 ? -1.3 + 0.25 * Math.cos(t * 9) : lerp(-0.6 - tug, -2.7, joy); stick.visible = t > 4.1 && t < 7.2
        const f = part(t, 7.15, 8.1), out = 1 - ramp(t, 10.3, 10.8); char.visible = t > 7.12 && out > 0.02; char.position.set(lerp(0.32, 0.86, f), lerp(-0.25, 0.17, f) + 1.05 * hop(t, 7.15, 8.1), lerp(0.12, 0.3, f) + 0.12 * Math.abs(boing(t, 8.1, 18, 2))); char.rotation.set(f >= 1 ? 1.2 : 0.4, -0.5, lerp(1.4, 0, f) + 0.35 * boing(t, 8.1, 22, 1.1)); char.scale.setScalar(Math.max(0.01, 1.05 * out * Math.min(1, 0.4 + 2 * f)))
        const on = t > 4.3 && t < 7.15; cord.visible = on; cord.position.set(0.32, 0.045, 0.12); if (on) { spot.worldToLocal(stick.localToWorld(tip.set(0.05, -0.2, 0.05))).sub(cord.position); cord.scale.y = Math.max(0.01, tip.length()); cord.quaternion.setFromUnitVectors(up, tip.normalize()) }
      },
      focus: 0.1, look: [0.1, 0.3, 0.1], photo: 8.8, walk: [[0, -8, 36, 1]],
    })
  }

  // ---------- the Easter race ----------
  {
    const [x, z] = spots.kautokeino, spot = kit.live(root, x, height(x, z), z), long = 1.75, lanes = [-0.36, 0, 0.36]
    kit.area(spot, '#eef5f8', [[-long - 0.3, -0.62], [0, -0.7], [long + 0.3, -0.62], [long + 0.45, 0], [long + 0.3, 0.62], [0, 0.7], [-long - 0.3, 0.62], [-long - 0.45, 0]], { y: 0, h: 0.03 })
    for (const s of [-0.18, 0.18]) kit.box(spot, '#c9dde6', long * 2, 0.006, 0.02, 0, 0.03, s)
    for (const s of [-1, 1]) { kit.rod(spot, '#7a5a42', [long - 0.2, 0, s * 0.66], [long - 0.2, 0.95, s * 0.66], 0.025) } kit.box(spot, '#c8372d', 0.04, 0.2, 1.32, long - 0.2, 0.75, 0); for (let i = 0; i < 7; i++) kit.box(spot, i % 2 ? '#ffd24a' : '#2f5fa8', 0.05, 0.09, 0.19, long - 0.2, 0.8, -0.57 + i * 0.19)
    const team = lanes.map((v, i) => {
      const deer = reindeer(kit, spot, 0, 0.03, 0, { coat: ['#8a6549', '#d3c2ac', '#6f4f3a'][i], size: 1.02 }), who = kit.person(spot, 0, 0.03, 0, { coat: ['#c8372d', '#2f5fa8', '#3f8a5a'][i], hat: ['#ffd24a', '#f4f1ea', '#c8372d'][i], trousers: '#2b2f3a', size: 0.86 }), skis = kit.live(who.g)
      for (const s of [-1, 1]) kit.box(skis, '#e0b23c', 0.035, 0.012, 0.62, s * 0.055, 0, 0.06); kit.ring(deer, ['#c8372d', '#2f5fa8', '#3f8a5a'][i], 0.075, 0.014, 0.14, 0.36, 0).rotation.y = Math.PI / 2
      const line = kit.live(spot); kit.disk(line, '#5a4636', 0.008, 1, 0, 0, 0, 0.008, 5); return { deer, who, line, v }
    })
    const crowd = Array.from({ length: 7 }, (_, i) => kit.person(spot, -1.1 + i * 0.36, 0, i % 2 ? -0.92 : -0.86, { coat: ['#2f5fa8', '#c8372d', '#2f5fa8', '#e0b23c', '#3f8a5a', '#2f5fa8', '#c8372d'][i], hat: ['#c8372d', '#2f5fa8', '#ffd24a', '#c8372d', '#c8372d', '#ffd24a', '#2f5fa8'][i], size: 0.8 }))
    const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0), START = -1.0
    nap('kautokeino', ...team.map((m): Rest => [m.deer, m.deer.head]), ...team.map((m): Rest => [m.who.g]), ...crowd.map((p): Rest => [p.g]))
    act('kautokeino', spot, {
      seconds: 11.5,
      cues: [[0.4, () => sound.tune('69 r 69 r 69 r 81:2', { bpm: 330, voice: 'wood', vol: 0.18 })], ...Array.from({ length: 11 }, (_, i): Cue => [1.5 + i * 0.16, () => sound.note(i % 2 ? 43 : 40, { voice: 'wood', dur: 0.08, vol: 0.16 })]), [3.4, () => sound.glide(700, 420, { dur: 0.35, vol: 0.12, type: 'triangle' })], ...Array.from({ length: 12 }, (_, i): Cue => [4.2 + i * 0.15, () => sound.note(i % 2 ? 43 : 40, { voice: 'wood', dur: 0.08, vol: 0.13 })]), [4.6, () => sound.hiss({ from: 2600, to: 1500, dur: 3, vol: 0.05 })], ...[7.2, 7.7, 8.4].map((s, i): Cue => [s, () => { sound.note([72, 69, 67][i], { voice: 'brass', dur: 0.3, vol: 0.08 }) }]), [8.8, () => sound.tune('67:.5 72:.5 76:.5 79:1.5', { bpm: 220, voice: 'brass', vol: 0.08 })]],
      idle(t) { team.forEach(({ deer }, i) => { deer.head.rotation.z = 0.14 * Math.sin(t * 1.4 + i * 2) }) },
      play(t) {
        const back = ramp(t, 10.2, 10.7), again = ramp(t, 10.7, 11.2)
        team.forEach(({ deer, who, line, v }, i) => {
          // The middle one changes its mind. What one reindeer does, all reindeer do.
          const turn = [3.75, 3.3, 3.6][i], go = part(t, 1.5, turn), mid = [0.12, 0.3, 0.2][i], home = part(t, turn + 0.45, turn + 2.7), spin = ramp(t, turn, turn + 0.45), dx = home > 0 ? lerp(mid, START, home) : lerp(START, mid, go * go * (3 - 2 * go)), run = (go > 0 && go < 1) || (home > 0 && home < 1)
          deer.position.set(dx, 0.03 + (run ? 0.07 * Math.abs(Math.sin(t * 15 + i)) : 0), v + (i === 2 ? 0.14 * hold(t, 3.35, 3.6, 3.95, 4.2) : 0)); deer.rotation.set(0, Math.PI * spin * (i === 2 ? -1 : 1) * (1 - ramp(t, 8, 8.6)), run ? 0.12 * Math.sin(t * 15 + i) : 0); deer.trot(t * 15 + i, run ? 0.9 : 0); deer.head.rotation.z = run ? -0.15 : 0
          // The skiers have no such choice. They pass on the outside.
          const goal = [7.7, 7.2, 8.4][i], s0 = START - 0.62, let0 = mid - 0.62, glide = part(t, turn, goal), sx = t < turn ? dx - 0.62 : lerp(let0, long - 0.02 - 0.25 * [0.9, 0, 1.7][i], 1 - (1 - glide) ** 1.8), joy = hold(t, goal, goal + 0.3, 9.8, 10.2)
          who.g.visible = back < 0.98 || t > 10.7; who.g.position.set(t > 10.7 ? s0 : sx, 0.03 + 0.1 * joy * Math.abs(Math.sin(t * 8 + i)), v + [-0.24, 0.16, 0.26][i] * hold(t, turn - 0.15, turn + 0.2, turn + 1.4, turn + 2)); who.g.rotation.set(t > 1.5 && t < turn ? -0.25 : 0, Math.PI / 2 - (t < 10.7 ? 1.3 * joy : 0), 0.18 * Math.sin(t * 7 + i) * part(t, turn, turn + 0.2) * (1 - glide), 'YXZ'); who.g.scale.setScalar(0.86 * Math.max(0.01, t > 10.7 ? again : 1 - back))
          const pull = t < turn; who.armL.rotation.x = who.armR.rotation.x = lerp(pull ? -1.35 : -0.9 + 0.8 * Math.sin(t * 9 + i) * (1 - glide), -2.8, joy); who.legL.rotation.x = who.legR.rotation.x = 0; who.head.rotation.y = 0.9 * hold(t, turn + 0.3, turn + 0.6, turn + 1.4, turn + 1.7) * (i ? 1 : -1)
          line.visible = pull || t > 11.2 || t === 0; a.set((pull ? sx : s0) + 0.13, 0.29, v); b.set((pull ? dx : START) - 0.12, 0.36, v).sub(a); line.position.copy(a); line.scale.y = b.length(); line.quaternion.setFromUnitVectors(up, b.normalize())
        })
        crowd.forEach((p, i) => { const wild = hold(t, 0.8, 1.2, 3.2, 3.5) + hold(t, 7.2, 7.5, 9.8, 10.3), hm = hold(t, 3.6, 3.9, 6.6, 7); p.armL.rotation.z = -2.6 * wild; p.armR.rotation.z = 2.6 * wild; p.g.position.y = 0.1 * wild * Math.abs(Math.sin(t * 8 + i)); p.head.rotation.y = 0.7 * hm * Math.sin(t * 2.2 + i * 0.2) })
      },
      focus: 0.12, look: [0.15, 0.4, 0], photo: 7.6, walk: [[0, -16, 30, 1], [4, -16, 30, 1], [7.4, 14, 27, 0.95]],
    })
  }

  // ---------- the silversmiths ----------
  {
    const [x, z] = spots.silver, spot = kit.live(root, x, height(x, z), z), snow = '#eef4f6', wood = '#7d5a40'
    /** A room with a roof like a drift: higher on one side, blown smooth on the other. */
    const room = (p: T.Object3D, w: number, h: number, d: number, dir = 1) => { const n = 14, top: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [(-0.5 + k) * w * 1.18 * dir, h * (0.2 + 0.95 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5) * (1 - 0.62 * ramp(k, 0.45, 1)))] }); kit.cut(p, snow, [...top, ...top.map(([a, b]): [number, number] => [a, b - 0.07]).reverse()], d * 1.12); kit.cut(p, wood, [...top.slice(1, -1).map(([a, b]): [number, number] => [a * 0.92, b - 0.05]), [w * 0.5 * dir, 0], [-w * 0.45 * dir, 0]], d); return top }
    const main = kit.group(spot, 0, 0, -0.1); room(main, 1.3, 0.85, 0.7); for (const [u, h] of [[-0.12, 0.3], [0.14, 0.3], [0.38, 0.2]]) kit.box(main, kit.window, 0.17, h, 0.02, u, 0.16, 0.35); kit.box(main, '#4a3226', 0.17, 0.34, 0.03, -0.36, 0, 0.35)
    const wing = kit.group(spot, -0.82, 0, 0.05); wing.rotation.y = 0.45; room(wing, 0.75, 0.55, 0.55, -1); kit.box(wing, kit.window, 0.14, 0.18, 0.02, -0.05, 0.13, 0.28); kit.box(spot, '#b7aa92', 0.5, 0.02, 0.36, 0.05, 0, 0.52)
    const drift = kit.live(spot, 0.95, 0, 0), grow = kit.live(spot, 0.95, 0, 0); kit.ball(drift, '#f7fbfd', 0.42, 0, 0, 0, 0.34, 0.36); kit.ball(drift, '#f7fbfd', 0.26, 0.3, 0, 0.08, 0.18, 0.26); room(grow, 0.7, 0.5, 0.5); for (const u of [-0.04, 0.16]) kit.box(grow, kit.window, 0.12, 0.17, 0.02, u, 0.12, 0.255)
    const smith = kit.person(spot, -0.02, 0, 0.55, { coat: '#6a5a4a', trousers: '#3a3f4a', hair: '#d9d4c8', size: 0.9, turn: 0.5 }), hammer = kit.live(smith.armR, 0.03, -0.17, 0.02); kit.ball(smith.head, '#d9d4c8', 0.06, 0, 0.02, 0.05, 0.05); kit.rod(hammer, '#8a5a34', [0, 0, 0], [0, 0, 0.13], 0.011); kit.box(hammer, '#9aa2ab', 0.03, 0.05, 0.03, 0, -0.03, 0.13)
    const block = kit.live(spot, 0.16, 0, 0.72); kit.disk(block, '#8a6243', 0.09, 0.2); kit.box(block, '#6b7078', 0.12, 0.04, 0.08, 0, 0.2, 0)
    // A guest in a blue coat with red and yellow bands.
    const guest = kit.person(spot, 0, 0, 0, { coat: '#2451a0', trousers: '#6a4a3a', hat: '#c8372d', size: 0.92 }); kit.disk(guest.g, '#c8372d', 0.118, 0.03, 0, 0.14, 0, 0.114, 14); kit.disk(guest.g, '#ffd24a', 0.12, 0.012, 0, 0.17, 0, 0.116, 14)
    const brooch = kit.live(spot), silver = new T.MeshStandardMaterial({ color: '#e8eef2', metalness: 0.75, roughness: 0.22, emissive: '#8fa3b5', emissiveIntensity: 0.35 }), halves = [-1, 1].map((s) => { const h = kit.live(brooch); kit.mesh(h, new T.CylinderGeometry(0.19, 0.19, 0.03, 18, 1, false, s > 0 ? 0 : Math.PI, Math.PI).rotateX(Math.PI / 2), silver); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * 0.7 - 1.4, u = s * Math.cos(a) * 0.12, v = Math.sin(a) * 0.12; kit.ball(h, '#ffd76a', 0.024, u, v, 0.02) } for (let i = 0; i < 3; i++) { const u = s * (0.035 + i * 0.06), v = -Math.sqrt(0.035 - u * u); kit.rod(h, '#cfd8de', [u, v, 0], [u, v - 0.07, 0], 0.005); kit.ball(h, silver, 0.02, u, v - 0.09, 0, 0.032, 0.008) } return h }); kit.halo(halves[0], '#fff2c8', 0.8, 0.1, 0, 0.05, { always: true, strength: 0.35 })
    const flakes = Array.from({ length: 3 }, (_, j) => { const g = kit.live(spot); for (let i = 0; i < 26; i++) kit.ball(g, kit.lit('#ffffff'), 0.018, -1.2 + 2.9 * dice(i, j), 1.5 * dice(i, j + 5), -0.5 + 1.3 * dice(i, j + 9)); return g })
    nap('silver', [smith.g])
    secret('silver', spot, {
      seconds: 11.5,
      cues: [[0.3, () => sound.tune('64 67 69', { bpm: 170, voice: 'wood', vol: 0.09 })], [2.1, () => { sound.note(91, { voice: 'glass', vol: 0.08 }); sound.note(86, { voice: 'glass', vol: 0.08, delay: 0.2 }) }], ...[2.9, 3.3, 3.7, 4.1].map((s, i): Cue => [s, () => { sound.note([88, 88, 91, 95][i], { voice: 'bell', dur: 0.3, vol: 0.1 }); chips(block, 0.3, 6) }]), [4.8, () => { sound.tune('88:.5 91:.5 95:.5 100:2', { bpm: 280, voice: 'glass', vol: 0.09 }); sparks.burst([x + 0.16, spot.position.y + 0.8, z + 0.75], { n: 26, colors: ['#ffffff', '#ffe08a', '#cfe4f2'], up: 1.1, speed: 0.8, size: 0.03 }) }], [6.2, () => sound.hiss({ from: 700, to: 400, dur: 2, vol: 0.09 })], [8.5, () => { sound.tune('55 60 64 67', { bpm: 380, voice: 'wood', vol: 0.18 }) }]],
      play(t) {
        const come = ramp(t, 0.2, 2), out = 1 - ramp(t, 10.6, 11.2); guest.g.visible = t > 0.05 && out > 0.02; guest.g.position.set(lerp(1.3, 0.42, come), 0, lerp(1.35, 0.72, come)); guest.g.rotation.y = t < 2 ? -2.2 : lerp(-1.4, 0.3, ramp(t, 8.4, 8.9)); guest.g.scale.setScalar(0.92 * Math.max(0.01, Math.min(ramp(t, 0.05, 0.4), out))); guest.walk(t * 10, come < 1 && t > 0.1 ? 0.6 : 0)
        const whole = ramp(t, 3.9, 4.3), rise = ramp(t, 4.3, 5) * (1 - ramp(t, 5.9, 6.6)), pin = ramp(t, 5.9, 6.6), lay = ramp(t, 2.1, 2.7) * (1 - pin)
        brooch.visible = t > 0.3 && out > 0.02; brooch.position.set(lerp(guest.g.position.x, 0.16, lay), lerp(0.3, 0.33, lay) + 0.55 * rise, lerp(guest.g.position.z, 0.72, lay) + 0.14); brooch.rotation.set(-1.2 * lay * (1 - rise), TAU * 2 * ramp(t, 4.4, 5.9), 0); brooch.scale.setScalar(Math.max(0.01, (0.62 + 0.8 * rise - 0.26 * pin) * out)); halves.forEach((h, i) => { h.position.x = (i ? 1 : -1) * 0.07 * (1 - whole); h.rotation.z = (i ? -1 : 1) * 0.35 * (1 - whole) })
        const hit = t > 2.7 && t < 4.3 ? Math.max(0, Math.cos((t - 2.9) * (TAU / 0.4))) : 0; smith.armR.rotation.x = -0.9 - 1.3 * (t > 2.6 && t < 4.3 ? 1 - hit : 0); smith.armL.rotation.x = -0.8; smith.head.rotation.x = 0.4 * hold(t, 2.5, 2.8, 4.2, 4.5); hammer.visible = t < 4.5 || t > 11; smith.g.rotation.y = lerp(0.5, 1.5, hold(t, 8.2, 8.8, 10.8, 11.3)); smith.armL.rotation.z = -2.4 * hold(t, 8.9, 9.2, 10, 10.4)
        // It snows. The drift is a good shape, so why waste it.
        const fall = hold(t, 5.9, 6.4, 8.2, 8.8); flakes.forEach((f, i) => { show(f, fall > 0.02 ? 1 : 0); f.position.set(0.2 * Math.sin(t * 1.3 + i), 0.5 - ((t * 0.7 + i / 3) % 1) * 1.1, 0) })
        show(drift, ramp(t, 6.2, 8.3) * (1 - ramp(t, 8.5, 8.7))); show(grow, pop(part(t, 8.5, 9)) * (t > 8.5 ? 1 : 0) * (1 - ramp(t, 10.7, 11.3)))
      },
      focus: 0.1, look: [0.1, 0.4, 0.3], photo: 5.3,
    })
  }

  // ---------- the pines ----------
  {
    const [x, z] = spots.pines, spot = kit.live(root, x, height(x, z), z), ground = (u: number, v: number) => height(x + u, z + v) - spot.position.y
    const trees = ([[-0.5, 0.38, 1], [0.08, 0.5, 1.15], [0.66, 0.32, 1.05], [-0.2, -0.12, 1.2], [0.42, -0.24, 1], [-0.78, -0.16, 0.88], [-1.12, 0.55, 0.88]] as const).map(([u, v, s], i) => {
      const g = kit.live(spot, u, 0, v), body = kit.live(g); g.scale.setScalar(s); kit.disk(body, '#9a6242', 0.06, 0.5, 0, 0, 0, 0.042, 7); kit.ball(body, '#3f7350', 0.24, 0, 0.6, 0, 0.18, 0.22); kit.ball(body, '#4a8058', 0.18, 0.05, 0.78, 0.03, 0.15); for (const e of [-1, 1]) { kit.ball(body, '#ffffff', 0.045, e * 0.055, 0.56, 0.205); kit.ball(body, '#1d1a22', 0.022, e * 0.055, 0.56, 0.24) } for (const e of [-1, 1]) kit.box(body, '#7d4d34', 0.05, 0.03, 0.08, e * 0.04, 0, 0.03)
      const scarf = kit.live(body); if (i === 6) { kit.ring(scarf, '#d8573c', 0.06, 0.026, 0, 0.28, 0).rotation.x = Math.PI / 2; kit.box(scarf, '#d8573c', 0.04, 0.14, 0.02, 0.04, 0.14, 0.06) } return { g, body, u, v, i, s }
    })
    const cold = kit.live(spot, -1.12, 0, 0.55); kit.ball(cold, '#f4f9fb', 0.34, 0, 0.0, 0, 0.03, 0.26)
    nap('pines', ...trees.map((q): Rest => [q.g]))
    secret('pines', spot, {
      seconds: 10.5,
      cues: [[0.2, () => sound.tune('60 62 64 67 69', { bpm: 260, voice: 'wood', vol: 0.12 })], ...Array.from({ length: 13 }, (_, i): Cue => [1.4 + i * 0.3, () => sound.note([48, 52, 55, 52][i % 4], { voice: 'wood', dur: 0.12, vol: 0.18 })]), [6, () => sound.hiss({ from: 400, to: 1400, dur: 1.8, vol: 0.12 })], ...Array.from({ length: 10 }, (_, i): Cue => [6.6 + i * 0.09, () => sound.note(84 + (i % 2), { voice: 'wood', dur: 0.05, vol: 0.07 })]), [8.4, () => sound.tune('72:.5 76:.5 79:1', { bpm: 220, voice: 'glass', vol: 0.09 })]],
      play(t) {
        trees.forEach(({ g, body, u, v, i, s }) => {
          // They come from the south, in hops, with their roots in their hands.
          const k = t === 0 || t > 10.3 ? 1 : part(t, 1 + i * 0.12, 5.2 + i * 0.12), n = 9, h = k * n, step = (Math.floor(h) + ramp(h % 1, 0.15, 0.85)) / n, far = 2.6, zz = lerp(v + far, v, k >= 1 ? 1 : step), away = t > 0 && t < 0.9 ? 1 - ramp(t, 0.05, 0.5 + i * 0.04) : ramp(t || 1, 0.8, 1)
          g.position.set(u, ground(u, zz) - 0.03 + (k < 1 && k > 0 ? 0.3 * hop(h % 1, 0.15, 0.85) : 0), t < 0.9 && t > 0 ? v : zz); g.scale.setScalar(s * Math.max(0.01, away))
          const shiver = i === 6 ? hold(t, 6.2, 6.6, 8, 8.5) : 0, wave = i < 6 ? hold(t, 8, 8.3, 9.6, 10) : 0; body.rotation.set(0, 0, 0.07 * shiver * Math.sin(t * 44) + 0.16 * wave * Math.sin(t * 6 + i)); body.scale.y = 1 + 0.12 * (k > 0 && k < 1 ? Math.sin(h * TAU) : 0) - 0.12 * shiver
        })
        show(cold, hold(t, 5.6, 6.6, 9.6, 10.3))
      },
      focus: 0.1, look: [-0.2, 0.35, 0.1], photo: 7, walk: [[0, -12, 30, 1]],
    })
  }
}
