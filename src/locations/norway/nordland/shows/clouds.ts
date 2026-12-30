import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import { dots } from '@/engine/letters'
import { dust, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, ground } from '@/engine/stagecraft'
import { critter } from '../models'
import { clear, isTall, seen, spelt } from '../stage'

export const title = 'Visitors? At this hour?'

const TINTS: Tint[] = [[0.25, 1, 0.75], [0.35, 0.65, 1], [0.8, 0.45, 1], [1, 0.5, 0.7], [1, 0.72, 0.3], [0.45, 1, 0.5], [0.3, 0.85, 1], [0.95, 0.5, 1]]

export default defineFinale({
  text: 'In April 2019 two rockets from Andøya let out clouds of coloured gas high above the sea, to show researchers how the wind blows up there. They hung in the night sky and glowed. A man who filmed them said it looked like an alien attack.',
  source: 'https://www.1news.co.nz/2019/04/09/nasa-funded-experiment-perplexes-norway-locals-one-said-it-looked-like-an-alien-attack',

  // On Myken, far out at sea, a man lets the dog out at night. A rocket goes up from Andøya, over Vesterålen and Lofoten, and it lets out eight small charges that open as glowing clouds. The sea and the islands are lit up in all colours. He hides behind the copper still, comes out with a colander on his head and offers the visitors a waffle.
  show(stage) {
    const { kit, root, sound, sparks, perform } = stage, tall = isTall(), FIRE = 2.3, TOP = 5.6, OPEN = 6.0, STEP = 0.36, NAMED = OPEN + 8 * STEP + 0.8, HIDE = 6.3, OUT = 10.6, CHUTE = 10.4, DOWN = 14.0, OFFER = 14.7, SNAP = 16.5, END = 19.4
    clear(stage, [-28, 1.9, 24, 17], 'utrost', 'reef'); for (const o of stage.target('whisky').children) away(root, o, () => o.position.z > 0.1) // his neighbours are asleep, and so is the forklift
    const YAW = 36, turn = (YAW * Math.PI) / 180, HOME = V(2.2, 0, 4.5), right = V(Math.cos(turn), 0, -Math.sin(turn)), back = V(-Math.sin(turn), 0, -Math.cos(turn)), from = (r: number, y: number, b: number) => HOME.clone().addScaledVector(right, r).addScaledVector(back, b).setY(y), at = (x: number, y: number, z: number) => HOME.clone().add(V(x, y, z)).toArray() as [number, number, number]
    const name = ground(stage, spelt(tall), { at: from(tall ? 0.2 : -0.6, tall ? 8 : 6.5, 9), wide: tall ? 9.5 : 18.5, lean: 0, yaw: YAW }), PAD = stage.locate(69.29, 16.02)

    // ---------- the island, his lamp and his dog ----------
    const isle = kit.live(root, HOME.x, 0, HOME.z), G = 0.115, STILL = V(0.22, 0, -0.28)
    const lamp = kit.live(isle, 0.42, G, 0.02); kit.rod(lamp, '#5d4636', [0, 0, 0], [0, 0.52, 0], 0.014); kit.ball(lamp, kit.lit('#ffe0a0'), 0.035, 0, 0.54, 0); kit.halo(lamp, '#ffb85c', 1.3, 0, 0.54, 0.06, { always: true, strength: 0.55 })
    const man = kit.person(isle, 0.5, G, 0.17, { coat: '#6f8fc4', trousers: '#f2ead8', hair: '#c9c4bb', size: 0.92 }), bare = '#6f8fc4'; kit.lathe(man.g, bare, [[0.112, 0.1], [0.12, 0.02], [0.108, 0.14]]); kit.box(man.g, '#fffaf0', 0.05, 0.16, 0.02, 0, 0.2, 0.088); kit.box(man.g, '#c8372d', 0.2, 0.022, 0.2, 0, 0.22, 0)
    const colander = kit.live(man.head, 0, 0.11, -0.005); kit.lathe(colander, '#c9d2d6', [[0.108, 0], [0.104, 0.03], [0.08, 0.085], [0.04, 0.112], [0, 0.116]], 0, 0, 0, 16); kit.ring(colander, '#e8eef0', 0.108, 0.01).rotation.x = Math.PI / 2; for (const s of [-1, 1]) kit.ring(colander, '#e8eef0', 0.026, 0.007, s * 0.128, 0, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.05 + 0.045 * ((i % 3) / 2); kit.ball(colander, '#3a424c', 0.007, Math.cos(a) * r, 0.112 - r * 0.55, Math.sin(a) * r) }
    const plate = kit.live(isle); plate.scale.setScalar(0.66); kit.disk(plate, '#f7f4ec', 0.12, 0.015, 0, 0, 0, 0.15, 18); const waffle = kit.live(plate, 0, 0.03, 0); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.ball(waffle, '#dca048', 0.055, Math.cos(a) * 0.055, 0, Math.sin(a) * 0.055, 0.018) } kit.ball(waffle, '#c8372d', 0.045, 0, 0.018, 0, 0.016); kit.ball(waffle, '#fffaf0', 0.026, 0.02, 0.035, 0.01)
    const dog = critter(kit, isle, { coat: '#c9a070', pale: '#fffaf0', size: 0.72, bushy: true })

    // ---------- the rocket, and what is left of it afterwards ----------
    const rocket = kit.live(root); kit.lathe(rocket, '#f7f4ec', [[0.09, 0], [0.09, 1.0], [0.07, 1.2], [0, 1.42]], 0, 0, 0, 14); kit.disk(rocket, '#c8372d', 0.093, 0.12, 0, 0.75, 0); kit.disk(rocket, '#2f4f8f', 0.093, 0.05, 0, 0.92, 0); for (let i = 0; i < 4; i++) { const f = kit.group(rocket); f.rotation.y = (i * Math.PI) / 2; kit.cut(f, '#c8372d', [[0.08, 0.36], [0.24, 0.02], [0.24, -0.08], [0.08, 0]], 0.02) } const flame = kit.live(rocket); kit.cone(flame, kit.lit('#ffb43a'), 0.09, 0.7).rotation.x = Math.PI; kit.cone(flame, kit.lit('#fff6d0'), 0.05, 0.42).rotation.x = Math.PI; kit.halo(flame, '#ff9a3c', 3.4, 0, -0.2, 0, { always: true, strength: 0.85 })
    const trail = dust(root, 170), charges = dust(root, 8 * 7), PATH = new T.CatmullRomCurve3([PAD, PAD.clone().add(V(0.3, 3, -0.4)), PAD.clone().lerp(from(0, 9, 9), 0.4).setY(8.2), from(tall ? 0.2 : -0.6, tall ? 12.6 : 11.4, 9), from(5, 13.6, 12)], false, 'centripetal')
    const pod = kit.live(root); pod.scale.setScalar(0.58); kit.lathe(pod, '#dfe6ea', [[0.0, 0], [0.24, 0.0], [0.27, 0.07], [0.24, 0.3], [0.13, 0.62], [0, 0.72]], 0, 0.12, 0, 16); kit.disk(pod, '#c8372d', 0.268, 0.05, 0, 0.2, 0, 0.262, 16); for (const s of [-1, 1]) { kit.ball(pod, '#33394a', 0.06, s * 0.09, 0.5, 0.165, 0.06, 0.03); kit.ball(pod, kit.lit('#9dffb0'), 0.042, s * 0.09, 0.5, 0.185, 0.042, 0.02) } for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; kit.rod(pod, '#8a939c', [Math.cos(a) * 0.2, 0.16, Math.sin(a) * 0.2], [Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], 0.018) } kit.rod(pod, '#8a939c', [0, 0.8, 0], [0, 1.02, 0], 0.01); const blink = kit.live(pod, 0, 1.03, 0); kit.ball(blink, kit.lit('#ff5a4a'), 0.035); kit.halo(blink, '#ff5a4a', 0.9, 0, 0, 0.05, { always: true, strength: 0.8 }); kit.halo(pod, '#9dffb0', 1.5, 0, 0.5, 0.3, { always: true, strength: 0.35 })
    const chute = kit.live(pod, 0, 0.85, 0); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, g = kit.group(chute); g.rotation.y = a; const pie = new T.SphereGeometry(0.85, 5, 7, -Math.PI / 10, Math.PI / 5, 0, 1.25); kit.mesh(g, pie, new T.MeshStandardMaterial({ color: i % 2 ? '#ffffff' : '#ff7a3a', roughness: 0.8, side: T.DoubleSide, emissive: i % 2 ? '#4a4a55' : '#5a2a14' }), 0, 0.55, 0); kit.rod(chute, '#dfe6ea', [0, 0, 0], [Math.cos(a) * 0.8, 0.82, Math.sin(a) * 0.8], 0.005) }

    // ---------- the clouds ----------
    const dot = dots(name.strokes, 0.05), core = puffs(root, dot.length), haze = puffs(root, Math.ceil(dot.length / 2)), hearts = Array.from({ length: 8 }, (_, i) => { const d = dot.filter((q) => q.letter === (tall && i > 3 ? i + 1 : i)); return V((Math.min(...d.map((q) => q.x)) + Math.max(...d.map((q) => q.x))) / 2, d.reduce((s, q) => s + q.y, 0) / d.length) }), which = (n: number) => (tall && n > 4 ? n - 1 : n)
    const p = V(), q = V(), a = V(), opened = (i: number) => OPEN + i * STEP + 0.55, S = name.size, NOTES = [57, 64, 69, 71, 73, 76, 81, 85], land = V(0.9, 0.12, 0.2)
const face = { turn: YAW, pitch: 11, near: 0.075, high: 0.068, target: at(0.2, 0.42, 0) }, sky = { turn: YAW, pitch: 5, near: tall ? 0.36 : 0.33, target: from(tall ? 0.2 : -0.6, tall ? 5.2 : 3.9, 0).toArray() as [number, number, number] }
    // The clouds shine on the sea below them.
    const shine = puffs(root, 8), flat = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, turn)), pool = V()
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.hiss({ from: 260, to: 420, dur: 2, vol: 0.06 })], ...[1.4, 1.7].map((s): Cue => [s, () => sound.glide(330, 200, { dur: 0.12, type: 'sawtooth', vol: 0.09 })]),
        [FIRE, () => { sound.hiss({ from: 90, to: 500, dur: 3.2, vol: 0.32 }); sound.glide(45, 90, { dur: 2.6, type: 'sawtooth', vol: 0.12 }); sparks.burst(PAD.clone(), { n: 40, colors: ['#ffd27a', '#ff9a3c', '#ffffff'], up: 1, speed: 2 }) }], [TOP, () => sound.note(88, { voice: 'glass', dur: 0.6, vol: 0.12 })],
        ...NOTES.map((n, i): Cue => [opened(i), () => { sound.note(n, { voice: 'glass', dur: 2.6, vol: 0.12 }); sound.note(n - 12, { voice: 'organ', dur: 2.2, vol: 0.045 }); sound.hiss({ from: 300, to: 900, dur: 0.5, vol: 0.05 }) }]), chord(sound, NAMED, [45, 57, 64, 69, 73, 76, 81], { dur: 3.6, vol: 0.035 }),
        [HIDE + 0.5, () => { sound.note(41, { voice: 'wood', dur: 0.12, vol: 0.2 }); sound.note(70, { voice: 'bell', dur: 0.8, vol: 0.1 }) }], ...beat(CHUTE + 0.3, 0.5, 7, () => sound.note(93, { voice: 'glass', dur: 0.08, vol: 0.06 })), [DOWN, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.35 }); sound.note(74, { voice: 'bell', dur: 0.7, vol: 0.1 }) }],
        [DOWN + 0.35, () => sound.tune('91:.3 86:.3 93:.5', { bpm: 330, voice: 'glass', vol: 0.09 })], [OFFER + 0.3, () => sound.tune('60:.5 64:.8', { bpm: 170, voice: 'wood', vol: 0.12 })], [OFFER + 1.1, () => sound.tune('91:.3 91:.3', { bpm: 330, voice: 'glass', vol: 0.08 })],
        [SNAP, () => { sound.note(55, { voice: 'wood', dur: 0.08, vol: 0.35 }); perform('head') }], ...beat(SNAP + 0.35, 0.16, 5, () => sound.hiss({ from: 900, to: 400, dur: 0.07, vol: 0.12 })), [SNAP + 1.2, () => sound.complete()],
      ],
      shots: seen(tall, [
        { at: 0, ...face }, { at: FIRE - 0.7, ...face }, { at: FIRE + 0.5, turn: YAW + 12, pitch: 11, near: 0.42, high: 0.5, target: from(-8.5, 1.6, 5).toArray() }, { at: FIRE + 1.5, turn: YAW + 12, pitch: 9, near: 0.42, high: 0.5, target: from(-8, 3, 5).toArray() }, { at: TOP - 0.2, ...sky }, { at: NAMED + 0.3, ...sky }, { at: OUT + 0.6, turn: YAW, pitch: 8, near: 0.12, high: 0.1, target: at(0.35, 0.95, 0) }, { at: DOWN - 0.3, turn: YAW - 6, pitch: 11, near: 0.07, high: 0.062, target: at(0.45, 0.42, 0.05) },
        { at: SNAP + 0.5, turn: YAW - 8, pitch: 12, near: 0.06, high: 0.054, target: at(0.5, 0.38, 0.08) }, { at: SNAP + 1.9, ...sky }, { at: END, ...sky },
      ]),
      light: (t) => ({ night: 0.72, sky: ['#0d1535', '#2b3a6b'], sun: '#8fa0e0', much: hold(t, 0, 0.8, END - 0.7, END) }),
      play(t) {
        // ---------- up ----------
        const k = smooth(part(t, FIRE, TOP + 0.9)) ** 0.9 * 0.94, burn = hold(t, FIRE - 0.15, FIRE + 0.1, TOP - 0.3, TOP), gone = part(t, TOP + 0.4, TOP + 1.1); PATH.getPointAt(Math.min(1, k), p); PATH.getTangentAt(Math.min(1, k), q); rocket.visible = gone < 1 && t < 14; rocket.position.copy(p); rocket.quaternion.setFromUnitVectors(UP, q.normalize()); rocket.scale.setScalar(0.95 * (1 - gone) + 0.001); flame.visible = burn > 0.02; flame.scale.set(1, burn * (1 + 0.25 * Math.sin(t * 60)), 1)
        for (let i = 0; i < trail.n; i++) { const u = i / trail.n, on = u * 0.94 < k && t > FIRE, age = on ? part(t, FIRE + 3.9 * u ** 0.8, FIRE + 3.9 * u ** 0.8 + 3) : 0; PATH.getPointAt(u * 0.94, a); a.x += (dice(i, 1) - 0.5) * (0.1 + 0.7 * age); a.y += (dice(i, 2) - 0.5) * 0.2; a.z += (dice(i, 3) - 0.5) * (0.1 + 0.7 * age); trail.put(i, a, 0.28 + 0.8 * age, [1, 0.78, 0.55], on ? 0.42 * (1 - age) ** 1.5 : 0) } trail.send()
        // ---------- eight small charges, and then the clouds open, letter by letter ----------
        PATH.getPointAt(0.8, q); for (let i = 0; i < 8; i++) { const go = part(t, opened(i) - 0.75, opened(i)); for (let j = 0; j < 7; j++) { const g = Math.max(0, go - j * 0.03); name.put(hearts[i].x, hearts[i].y, 0, a); a.lerpVectors(q, a, g); a.y += 1.2 * hop(g, 0, 1); charges.put(i * 7 + j, a, (0.5 - j * 0.05), [1, 0.95, 0.8], go > 0 && go < 1 ? 1 - j * 0.13 : 0) } } charges.send()
        const fade = 1 - ramp(t, END - 0.5, END); dot.forEach((d, n) => { const i = which(d.letter), o = opened(i), g = part(t, o, o + 1.15), out = 1 - (1 - g) ** 3, h = hearts[i], flash = Math.exp(-Math.max(0, t - o) * 2.6), w = 0.014 * Math.sin(t * 0.9 + d.x * 2.1 + d.y * 3) + 0.05 * (dice(n, 1) - 0.5), v = 0.016 * Math.sin(t * 0.7 + d.x * 3 + 1) + 0.05 * (dice(n, 2) - 0.5), curl = (1 - out) * 1.8, cx = (d.x - h.x) * out, cy = (d.y - h.y) * out; name.put(h.x + cx * Math.cos(curl) - cy * Math.sin(curl) + w, h.y + cx * Math.sin(curl) + cy * Math.cos(curl) + v, 0, a); const on = t > o ? fade * (0.55 + 1.1 * flash) : 0
          const c = TINTS[i]; const far = 0.5 + 0.5 * out; core.put(n, a, name.group.quaternion, S * far * (0.2 + 0.13 * dice(n, 5) + 0.012 * Math.sin(t * 1.3 + n))); core.tint(n, tint.setRGB(...c).lerp(WHITE, 0.18 * dice(n, 6) + 0.5 * flash).multiplyScalar(on * (0.33 + 0.24 * dice(n, 7)))); if (n % 2 === 0) { haze.put(n / 2, a, name.group.quaternion, S * far * (0.55 + 0.3 * dice(n, 8))); haze.tint(n / 2, tint.setRGB(...c).multiplyScalar(on * 0.075)) } }); core.send(); haze.send(); hearts.forEach((h, i) => { const o = opened(i), g = ramp(t, o, o + 0.8), c = TINTS[i]; name.put(h.x, h.y, 0, pool); pool.addScaledVector(back, tall && i > 3 ? -8 : -6).setY(0.05); shine.put(i, pool, flat, V(4.6, 9, 1)); shine.tint(i, tint.setRGB(...c).multiplyScalar(fade * g * (0.2 + 0.3 * Math.exp(-Math.max(0, t - o) * 2)))) }); shine.send()

        // ---------- the man, the colander and the waffle ----------
        const flee = ramp(t, HIDE, HIDE + 0.55), out = ramp(t, OUT, OUT + 0.7), go = ramp(t, DOWN + 0.2, OFFER + 0.2), armed = t > HIDE + 0.6, fright = hold(t, DOWN - 0.02, DOWN + 0.08, DOWN + 0.2, DOWN + 0.4), HIDDEN = p.copy(STILL).addScaledVector(back, 0.27), wary = hold(t, HIDE + 1, HIDE + 1.3, OUT - 0.3, OUT)
        a.set(0.5, 0, 0.17).lerp(HIDDEN, flee).lerp(q.set(0.12, 0, 0.12), out).lerp(q.set(0.6, 0, 0.17), go); if (flee > 0 && flee < 1) a.x -= 0.1 * hop(flee, 0, 1); if (out > 0 && out < 1) a.x -= 0.28 * hop(out, 0, 1); a.addScaledVector(right, -0.17 * wary); man.g.position.copy(a).setY(G + 0.08 * fright); const steps = hold(t, DOWN + 0.2, DOWN + 0.35, OFFER, OFFER + 0.2) + hold(t, HIDE, HIDE + 0.1, HIDE + 0.45, HIDE + 0.55) + hold(t, OUT, OUT + 0.1, OUT + 0.6, OUT + 0.7); man.walk(t * 17, 0.6 * steps)
        const up = ramp(t, FIRE + 0.3, FIRE + 0.7) * (1 - ramp(t, HIDE - 0.1, HIDE + 0.1)) + hold(t, OUT + 0.6, OUT + 1, DOWN - 0.4, DOWN), nod = hold(t, SNAP + 0.4, SNAP + 0.7, END, END + 1)
        man.g.rotation.y = lerp(lerp(lerp(lerp(0.5, -0.9, ramp(t, FIRE, FIRE + 0.4)), -2.4, hold(t, HIDE - 0.1, HIDE + 0.05, HIDE + 0.5, HIDE + 0.8)), 0.45, ramp(t, HIDE + 0.5, HIDE + 0.8)), 1.4, ramp(t, DOWN, DOWN + 0.3)); man.head.rotation.set(-0.45 * up + 0.4 * nod, (t < FIRE ? 0.3 * Math.sin(t * 2) : 0) + 0.4 * hold(t, CHUTE + 0.7, CHUTE + 1.2, DOWN - 0.3, DOWN), 0); colander.visible = armed
        const give = hold(t, OFFER, OFFER + 0.3, SNAP + 0.5, SNAP + 0.9), holds = t > OUT - 0.1; man.armR.rotation.x = holds ? -1.2 - 0.35 * give : -2.4 * hold(t, FIRE + 0.5, FIRE + 0.8, HIDE - 0.2, HIDE); man.armL.rotation.x = holds ? -1.2 - 0.35 * give : -1.6 * hold(t, 0.4, 0.8, FIRE, FIRE + 0.3); man.g.updateMatrix(); p.set(0, 0.32 + 0.06 * give, 0.18 + 0.05 * give).applyMatrix4(man.g.matrix); plate.visible = holds; plate.position.copy(p); plate.position.y += 0.008 * Math.sin(t * 40) * hold(t, OFFER, OFFER + 0.1, SNAP - 0.1, SNAP); waffle.visible = t < SNAP
        // ---------- the dog, who has been hungry all the time ----------
        const bark = Math.max(0, hop(t, 1.35, 1.5) + hop(t, 1.65, 1.8)), near = ramp(t, OFFER + 0.2, OFFER + 0.9), leap = part(t, SNAP - 0.28, SNAP + 0.22), chew = hold(t, SNAP + 0.2, SNAP + 0.3, END, END + 1), sit = ramp(t, HIDE + 0.2, HIDE + 0.6); dog.position.set(lerp(0.2, 0.74, near), G + 0.03 * bark + 0.2 * hop(leap, 0, 1), lerp(0.24, 0.42, near) - 0.12 * hop(leap, 0, 1)); dog.rotation.set(0, lerp(lerp(lerp(lerp(1.2, 2.7, ramp(t, 1.0, 1.3)), 1.7, sit), -0.3, ramp(t, DOWN, DOWN + 0.4)), 1.45, ramp(t, OFFER + 0.75, OFFER + 1)), 0.25 * bark + 0.7 * hop(leap, 0, 1), 'YXZ'); dog.trot(t * 20, 0.7 * hold(t, OFFER + 0.2, OFFER + 0.3, OFFER + 0.8, OFFER + 0.9)); dog.tail.rotation.y = 0.6 * Math.sin(t * 15) * (0.3 + chew + near * 0.5); dog.head.rotation.z = 0.3 * up + 0.35 * hold(t, OFFER + 1, OFFER + 1.2, SNAP - 0.3, SNAP) + 0.14 * Math.sin(t * 26) * chew * (1 - ramp(t, SNAP + 1.2, SNAP + 1.4))
        // ---------- something comes down on the jetty ----------
        const fall = part(t, CHUTE, DOWN), swing = (1 - fall) * 0.22 * Math.sin(t * 1.9), limp = ramp(t, DOWN, DOWN + 1.1); p.copy(land).add(HOME); pod.visible = t > CHUTE; pod.position.set(p.x, land.y + (tall ? 7.5 : 6.5) * (1 - fall), p.z).addScaledVector(right, (1 - fall) * 2.2 + swing); pod.rotation.set(0, turn - Math.PI / 2 * 0.45, swing * 0.8 + 0.12 * boing(t, DOWN, 18, 4), 'YXZ'); chute.scale.set(1, lerp(1, 0.02, limp), 1); chute.position.set(0, lerp(0.85, 0.1, limp), -0.85 * limp); chute.rotation.x = -0.35 * hop(limp, 0, 1); chute.visible = limp < 0.98; blink.visible = t % 0.5 < 0.2
      },
    }
  },
})
const UP = V(0, 1, 0), WHITE = new T.Color('#ffffff'), tint = new T.Color()
/** Soft round puffs of light, as large as they like on every screen. */
function puffs(root: T.Object3D, n: number) {
  const W = 64, data = new Uint8Array(W * W * 4); for (let i = 0; i < W * W; i++) { const d = Math.hypot((i % W) - 31.5, Math.floor(i / W) - 31.5) / 31.5, v = 255 * Math.max(0, Math.exp(-d * d * 3.6) * (1 - smooth(part(d, 0.7, 1)))); data.set([v, v, v, 255], i * 4) }
  const map = new T.DataTexture(data, W, W); map.magFilter = T.LinearFilter; map.needsUpdate = true
  return crowd(root, new T.PlaneGeometry(1, 1), n, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }))
}
