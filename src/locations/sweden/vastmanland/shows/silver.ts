import * as T from 'three'
import { hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord } from '@/engine/stagecraft'
import { ground } from '../ground'
import { horse } from '../models'
import { NAME, folk, from, hush, nameOn, repaint, site } from '../stage'

export const title = 'Is there a bathroom up here?'

export default defineFinale({
  text: 'Whoever spends a night deep down in the Sala silver mine in winter is not alone. A couple of thousand bats live there at that time of the year. They sleep upside down until spring, and it is best to let them.',
  source: 'https://www.salasilvergruva.se/historia-och-fakta/',

  // A guest of the deep hotel room comes up in his nightshirt, because he has to go. He tiptoes through the dark forest from Sala to the west, and the silver under it lights up behind his lantern. The bathroom is taken, and there is a queue. Seen from the north, so that the name begins where the mine is, with the lights of the plain and Lake Mälaren behind it.
  show(stage) {
    const { kit, root, sound } = stage; hush(stage)
    const OUT = 0.7, WALK = 1.7, THERE = 9.9, OPEN = 10.6, AWAKE = 11.6, SHUT = 12.25, LOCK = 12.65, TURN = 14.1, END = 19.2, MID: [number, number] = [-2.7, -5.9], at = site(stage, MID, 180), { g, on } = at, word = nameOn(stage, { at: MID, wide: 15.6, deep: 1.28, yaw: 180 })
    const PIT = ground().spot('sala'), DOOR = V(MID[0] - PIT.x + 0.08, 0, MID[1] - PIT.z + 0.35), STAND = 7.86, LOO = V(8.45, 0, 1.12), lane = (u: number) => lerp(2.78, 1.24, ramp(u, -9.2, -7.8)) - 0.24 * hold(u, -1.7, -1, 2, 2.9)
    const walkTo = (t: number) => { const k = part(t, WALK, THERE), a = 0.1; return lerp(DOOR.x, STAND, k < a ? (k * k) / (2 * a) / (1 - a) : k > 1 - a ? 1 - (1 - k) ** 2 / (2 * a) / (1 - a) : (k - a / 2) / (1 - a)) }, passed = (u: number) => { let t = WALK; while (walkTo(t) < u && t < THERE) t += 0.03; return t }
    const lit = [...NAME].map((_, l) => { const xs = word.strokes.filter((s) => s.letter === l).flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)); return passed(((Math.min(...xs) + Math.max(...xs)) / 2) * word.size) })

    // The forest makes way for him, and what his lantern has touched goes on shining.
    const u = repaint(stage, 'silver', { page: word.map, walk: { value: -20 }, lx: { value: 0 }, lz: { value: 0 }, shine: { value: 0 } }, { map: `${word.glsl('page')}
      float d=length(w.xz-vec2(lx,lz)),k=smoothstep(-.1,.7,walk-(${MID[0].toFixed(2)}-w.x)),by=exp(-d*d*1.1)*shine;
      if(kind<.5){vec2 q=floor(w.xz*12.);float r=hh(q),m=(1.-smoothstep(.052,.075,I.r+(n-.5)*.02))*k,edge=(1.-smoothstep(.05,.2,I.r))*k,v=1.-smoothstep(.0,.045,abs(nn(w.xz*2.6)*.6+nn(w.xz*7.)*.4-.5));
        c=mix(c,vec3(.12,.13,.2),max(edge*.55,by*.3));m=max(m,v*by*.8);c=mix(c,mix(vec3(.55,.62,.75),vec3(.95,.98,1.),r),m);glow+=m*(vec3(.2,.25,.36)+vec3(.5,.55,.62)*pow(max(0.,sin(clock*(2.+3.*r)+r*40.)),8.));}
      glow+=c*vec3(1.25,.72,.3)*exp(-d*d*2.6)*shine;` }, (x, z, house) => {
      const a = MID[0] - x, v = MID[1] - z, q = word.blocks(x, z, house ? 0.5 : 0.3); if (q) return Math.max(0.3, passed(a) - 0.7)
      return (a > -10 && a < 8 && v > lane(a) - 0.22 && v < lane(a) + 0.62) || (a > 5.9 && a < 9.4 && v > lane(a) - 0.3 && v < 3.1) || Math.hypot(a - LOO.x, v - LOO.z) < 0.7 || (Math.abs(a - DOOR.x) < 0.8 && v > 2.1 && v < 4) ? 0 : -1
    })

    // ---------- the door under the tower of the shaft, and the smallest room of the county ----------
    on(DOOR.x, DOOR.z, 0, DOOR); const gate = kit.live(g, DOOR.x, DOOR.y, DOOR.z - 0.035); kit.box(gate, kit.lit('#ffca7a'), 0.17, 0.3, 0.012, 0, 0.02, 0); for (const s of [-1, 1]) kit.box(gate, '#f8f4ea', 0.025, 0.33, 0.02, s * 0.095, 0.01, 0); kit.box(gate, '#f8f4ea', 0.215, 0.025, 0.02, 0, 0.32, 0); const glow = kit.halo(gate, '#ffb867', 1.1, 0, 0.2, 0.1, { always: true, strength: 0.6 })
    const loo = kit.live(g); on(LOO.x, LOO.z, -0.02, loo.position); loo.scale.setScalar(0.78)
    const hut = kit.group(loo), WALL = '#9b3a2c'; kit.box(hut, '#77706c', 0.64, 0.14, 0.58, 0, -0.12, 0); for (const s of [-1, 1]) kit.box(hut, WALL, 0.03, 0.86, 0.52, s * 0.29, 0, 0); kit.box(hut, '#241d26', 0.58, 0.86, 0.03, 0, 0, -0.25); kit.box(hut, '#5b3a30', 0.58, 0.03, 0.5, 0, 0, 0); kit.box(hut, '#5b3a30', 0.56, 0.24, 0.24, 0, 0, -0.12); kit.box(hut, WALL, 0.6, 0.07, 0.03, 0, 0.8, 0.25); const lid = kit.box(hut, '#3b3a42', 0.74, 0.04, 0.68, 0, 0.88, 0.02); lid.rotation.x = 0.1; kit.rod(hut, '#8a6a4c', [-0.27, 0.77, 0.06], [0.27, 0.77, 0.06], 0.012)
    const door = kit.live(loo, 0.275, 0, 0.27); kit.box(door, '#b5483a', 0.55, 0.79, 0.03, -0.275, 0.015, 0); for (const x of [-0.18, -0.37]) kit.box(door, '#8f3528', 0.008, 0.79, 0.032, x, 0.015, 0); { const h = new T.Shape(); h.moveTo(0, -0.075); h.bezierCurveTo(-0.13, 0.01, -0.07, 0.1, 0, 0.045); h.bezierCurveTo(0.07, 0.1, 0.13, 0.01, 0, -0.075); kit.mesh(door, new T.ExtrudeGeometry(h, { depth: 0.036, bevelEnabled: false }), '#1b161d', -0.275, 0.6, -0.017) } kit.ball(door, '#e2b04a', 0.02, -0.49, 0.38, 0.03)
    const lock = kit.live(door, -0.45, 0.46, 0.02), free = kit.live(lock), taken = kit.live(lock); for (const [o, c] of [[free, '#5fd07a'], [taken, '#ff4a34']] as const) { const d = kit.disk(o, kit.lit(c), 0.03, 0.008, 0, 0, 0, 0.03, 16); d.rotation.x = Math.PI / 2 }
    const peep = [-1, 1].map((s) => { const o = kit.live(door, -0.275 + s * 0.028, 0.615, 0.021); kit.ball(o, kit.lit('#fff6dc'), 0.017); kit.ball(o, '#17131a', 0.008, 0, 0, 0.013); return o })
    const bats = Array.from({ length: 4 }, (_, i) => { const o = kit.live(loo, -0.19 + i * 0.127, 0.755, 0.06 + 0.02 * (i % 2)), c = ['#c09a80', '#b08a76', '#cba488', '#b89482'][i]; o.scale.setScalar(1.15); kit.ball(o, c, 0.048, 0, -0.09, 0, 0.075, 0.042); for (const s of [-1, 1]) { kit.ball(o, '#7a5f60', 0.022, s * 0.034, -0.085, 0.022, 0.078, 0.026); kit.cone(o, c, 0.017, 0.045, s * 0.026, -0.2, 0.01, 6).rotation.x = Math.PI; kit.rod(o, '#4a3a3c', [s * 0.015, -0.02, 0], [s * 0.015, 0.018, 0], 0.005) } kit.ball(o, c, 0.04, 0, -0.17, 0.014); kit.ball(o, '#e8a0a0', 0.009, 0, -0.166, 0.054); const eyes = kit.live(o, 0, -0.178, 0.045); for (const s of [-1, 1]) { kit.ball(eyes, kit.lit('#fff6dc'), 0.015, s * 0.018, 0, 0); kit.ball(eyes, '#17131a', 0.007, s * 0.018, 0, 0.012) } return { o, eyes } })
    const wing = kit.live(loo, -0.19, 0.6, 0.12); kit.cut(wing, '#6b5250', [[0, 0.03], [-0.16, 0.05], [-0.3, 0.01], [-0.22, -0.01], [-0.17, -0.06], [-0.1, -0.02], [-0.04, -0.06]], 0.01)

    // ---------- everybody who has to go ----------
    const robe = (c: string, look: Parameters<typeof folk>[3], cap: string, size: number) => { const f = folk(kit, g, c, { skirt: c, ...look }, size); for (let i = 0; i < 3; i++) kit.box(f.g, '#8fa9cf', 0.012, 0.17, 0.01, -0.05 + i * 0.05, 0.015, 0.147 - 0.01 * Math.abs(i - 1)).rotation.x = -0.29; if (cap) { kit.cone(f.g, cap, 0.098, 0.17, 0, 0.475, -0.01, 12); kit.rod(f.g, cap, [0, 0.62, -0.01], [0.09, 0.6, -0.01], 0.02); kit.ball(f.g, '#ffffff', 0.028, 0.105, 0.585, -0.01) } for (const s of [-1, 1]) kit.ball(f.g, '#a4523c', 0.035, s * 0.05, 0.01, 0.08, 0.02, 0.06); return f }
    const he = robe('#e9eef6', { hair: '#6d4630' }, '#c8402f', 0.72), wife = robe('#f3d9e2', { hair: '#c9983f' }, '', 0.7), king = robe('#f4eeda', { hair: '#23202a' }, '', 0.74), pony = horse(kit, g, '#8a6a4c', '#2f2622'); pony.scale.setScalar(0.92)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kit.ball(king.g, '#23202a', 0.042, s * 0.09, 0.42 - i * 0.05, -0.02); kit.disk(king.g, '#f2c230', 0.075, 0.05, 0, 0.51, -0.01, 0.085, 12); for (let i = 0; i < 6; i++) kit.cone(king.g, '#f2c230', 0.02, 0.05, Math.cos(i * 1.047) * 0.078, 0.555, Math.sin(i * 1.047) * 0.078 - 0.01, 5); kit.box(king.g, '#ffffff', 0.12, 0.14, 0.012, 0, 0.2, 0.105)
    const lamp = kit.live(he.arms[1], 0.015, -0.2, 0.02); kit.ring(lamp, '#b98a3f', 0.03, 0.006, 0, -0.03, 0); kit.disk(lamp, '#b98a3f', 0.036, 0.015, 0, -0.075, 0, 0.026); kit.disk(lamp, kit.lit('#ffe2a0'), 0.03, 0.065, 0, -0.14, 0, 0.03, 10); kit.disk(lamp, '#b98a3f', 0.04, 0.015, 0, -0.155, 0)
    const spark = kit.halo(g, '#ffc877', 1, 0, 0.5, 0.2, { always: true, strength: 0.75 }), p = V()

    const SCALE = [69, 72, 76, 79, 77, 76, 72, 74, 76, 81, 84]
    // A small tune for tiptoes, made up for this.
    const TIP = [57, 0, 64, 0, 60, 0, 64, 0, 55, 0, 62, 0, 59, 0, 62, 0], step = (THERE - WALK) / 30, JIG = '69:.5 72:.5 76:.5 72:.5 69:.5 72:.5 77:1 67:.5 71:.5 74:.5 71:.5 67:.5 71:.5 76:1'
    return {
      seconds: END,
      cues: [
        [0.3, () => sound.glide(260, 480, { dur: 0.4, vol: 0.05, type: 'sawtooth' })], [OUT + 0.2, () => sound.hiss({ from: 3000, to: 5000, dur: 0.2, vol: 0.08 })],
        ...beat(WALK + 0.15, step, 30, (i) => { sound.note(TIP[(i * 2) % 16], { voice: 'wood', dur: 0.12, vol: 0.13 }); sound.hiss({ from: 900, to: 600, dur: 0.05, vol: 0.04 }) }), ...lit.map((t, i): Cue => [t, () => [0, 7, 12].forEach((o, k) => sound.note(SCALE[i] + o, { voice: 'glass', dur: 1.3, vol: 0.05, delay: k * 0.06 }))]),
        [THERE + 0.1, () => sound.tune('76:.5 81:1', { bpm: 240, voice: 'glass', vol: 0.08 })], [OPEN, () => sound.glide(240, 520, { dur: 0.55, vol: 0.05, type: 'sawtooth' })], ...[0, 1, 2, 3].map((i): Cue => [AWAKE + i * 0.09, () => sound.note(93 + i * 2, { voice: 'wood', dur: 0.05, vol: 0.1 })]), [SHUT, () => sound.glide(520, 240, { dur: 0.25, vol: 0.05, type: 'sawtooth' })], [SHUT + 0.27, () => sound.note(38, { voice: 'wood', dur: 0.2, vol: 0.3 })], [LOCK, () => sound.note(70, { voice: 'wood', dur: 0.04, vol: 0.2 })],
        ...beat(LOCK + 0.5, 0.24, 5, (i) => sound.note(i % 2 ? 57 : 60, { voice: 'wood', dur: 0.06, vol: 0.1 })), [TURN + 0.3, () => sound.tune('64:.6 60:.6 57:1', { bpm: 190, voice: 'brass', vol: 0.045 })], [TURN + 1.3, () => { sound.tune(JIG, { bpm: 250, voice: 'glass', vol: 0.09 }) }], ...beat(TURN + 1.3, 0.24, 12, (i) => sound.note([45, 52, 45, 52, 45, 52, 43, 50, 43, 50, 43, 50][i], { voice: 'wood', dur: 0.1, vol: 0.16 })), chord(sound, END - 1.2, [45, 57, 64, 69, 72, 76], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: from(188), pitch: 30, near: 0.085, target: at.aim(DOOR.x + 0.2, 0.25, 2.5) }, { at: WALK, turn: from(186), pitch: 32, near: 0.1, target: at.aim(DOOR.x + 0.4, 0.2, 2.3) }, { at: 3.6, turn: from(183), pitch: 38, near: 0.24, target: at.aim(-4.9, 0, 0.6) }, { at: 7.6, turn: from(178), pitch: 40, near: 0.3, target: at.aim(3.6, 0, 0.3) }, { at: THERE - 0.1, turn: from(172), pitch: 26, near: 0.1, target: at.aim(8.0, 0.2, 1) },
        { at: OPEN + 0.3, turn: from(168), pitch: 17, near: 0.06, target: at.aim(8.22, 0.3, 1.1) }, { at: TURN - 0.4, turn: from(170), pitch: 17, near: 0.06, target: at.aim(8.18, 0.3, 1.1) }, { at: TURN + 0.7, turn: from(176), pitch: 22, near: 0.085, target: at.aim(7.4, 0.25, 1.1) }, { at: TURN + 1.6, turn: from(176), pitch: 22, near: 0.09, target: at.aim(7.35, 0.25, 1.1) }, { at: TURN + 2.9, turn: from(180), pitch: 42, near: 0.43, target: at.aim(0.1, 0, -0.7) }, { at: END, turn: from(180), pitch: 40, near: 0.47, target: at.aim(0.1, 0, -1.2) },
      ],
      light: (t) => ({ night: 0.82 * hold(t, 0, 0.5, END - 0.8, END), sky: ['#141a3a', '#4a4f86'], sun: '#a9b8ff', much: 0.92 * hold(t, 0, 0.5, END - 0.8, END) }),
      play(t) {
        const x = walkTo(t), out = ramp(t, OUT - 0.1, OUT + 0.5), tip = hold(t, WALK, WALK + 0.2, THERE - 0.3, THERE), stepping = ((t - WALK) / step) * Math.PI, wait = hold(t, LOCK + 0.1, LOCK + 0.4, END, END + 1), need = (k: number) => Math.sin(t * 13 + k), look = hold(t, TURN + 0.05, TURN + 0.25, TURN + 1.3, TURN + 1.6), fright = hop(t, AWAKE + 0.05, AWAKE + 0.45), back = ramp(t, AWAKE + 0.1, SHUT + 0.2)
        gate.visible = t > 0.15; glow.scale.setScalar(1.1 * Math.max(0.01, ramp(t, 0.15, 0.6) * (1 - ramp(t, WALK + 0.6, WALK + 1.4))))
        // Out of the door, left, right, and off he goes.
        const near = V(DOOR.x, 0, lerp(DOOR.z + 0.02, lane(DOOR.x), out)); if (t > WALK) near.set(x - 0.13 * back, 0, lane(x)); on(near.x, near.z, 0.045 * tip * Math.abs(Math.sin(stepping)) + 0.11 * fright + 0.02 * wait * Math.abs(need(0)), he.g.position); he.g.visible = t > OUT - 0.3
        const seek = 0.7 * Math.sin((t - OUT - 0.4) * 7) * hold(t, OUT + 0.4, OUT + 0.5, WALK - 0.1, WALK)
        he.g.rotation.set(0.1 * tip, lerp(lerp(seek, 1.35, ramp(t, WALK - 0.1, WALK + 0.15)), -1.2, look), 0.07 * tip * Math.sin(stepping) + 0.11 * wait * need(0))
        he.arms[1].rotation.set(-1.25 + 0.1 * tip * Math.sin(stepping), 0, 0); he.arms[0].rotation.set(-0.3 * tip - 1.2 * hold(t, OPEN - 0.3, OPEN, OPEN + 0.4, OPEN + 0.7) - 0.9 * wait, 0, 0.5 * wait); lamp.rotation.x = -he.arms[1].rotation.x
        he.g.updateMatrixWorld(true); at.into(root.worldToLocal(lamp.localToWorld(p.set(0, -0.1, 0)))); const burn = ramp(t, OUT - 0.2, OUT + 0.1) * (0.92 + 0.08 * Math.sin(t * 17) * Math.sin(t * 7)); spark.position.copy(p); spark.scale.setScalar(1.05 * Math.max(0.01, burn)); at.out(p)
        u.lx.value = p.x; u.lz.value = p.z; u.shine.value = burn; u.walk.value = t < WALK ? -20 : t > THERE ? lerp(STAND, 12, ramp(t, THERE, THERE + 0.4)) : x; u.clock.value = t
        // Taken.
        const swing = ramp(t, OPEN, OPEN + 0.55) * (1 - ramp(t, SHUT, SHUT + 0.27)); door.rotation.y = 1.9 * swing + 0.03 * hold(t, SHUT + 0.27, SHUT + 0.29, SHUT + 0.31, SHUT + 0.36); bats.forEach(({ o, eyes }, i) => { const w = part(t, AWAKE + i * 0.09, AWAKE + 0.14 + i * 0.09); eyes.scale.setScalar(Math.max(0.01, pop(w))); o.rotation.z = 0.05 * Math.sin(t * 1.8 + i) * (1 - w); o.visible = t > OPEN - 0.1 && t < SHUT + 0.4 }); wing.visible = t > SHUT - 0.2 && t < SHUT + 0.3; wing.scale.setScalar(Math.max(0.01, 1.5 * ramp(t, SHUT - 0.2, SHUT))); wing.rotation.set(0, lerp(1.2, 0.1, ramp(t, SHUT, SHUT + 0.25)), 0)
        const locked = t > LOCK; free.visible = !locked; taken.visible = locked; lock.scale.setScalar(1 + 0.8 * hop(t, LOCK, LOCK + 0.25)); peep.forEach((o) => { o.visible = t > LOCK + 0.5; o.scale.set(1, Math.max(0.05, 1 - hold(t, LOCK + 1.1, LOCK + 1.16, LOCK + 1.2, LOCK + 1.26)), 1) })
        // One does not push in.
        ;[{ o: wife.g, i: 0 }, { o: pony, i: 1 }, { o: king.g, i: 2 }].forEach(({ o, i }) => { const k = ramp(t, LOCK - 0.6 + i * 0.25, TURN + 0.1 + i * 0.25), to = [7.38, 6.88, 6.36][i], bob = hold(k, 0, 0.05, 0.95, 1), stay = ramp(t, TURN + 0.3 + i * 0.25, TURN + 0.6 + i * 0.25), a = lerp(to - 2.6, to, k); o.visible = t > LOCK - 0.6 + i * 0.25; on(a, lane(a), 0.03 * bob * Math.abs(Math.sin(t * 11 + i)) + 0.02 * stay * Math.abs(need(i + 1)), o.position); o.rotation.set(0, i === 1 ? 0.08 : 1.2, (i === 1 ? 0.03 : 0.11) * stay * need(i + 1)); if (i === 1) { pony.trot(0.4 * bob, t); pony.nod(0.3 * Math.sin(t * 3)) } })
        for (const f of [wife, king]) f.arms.forEach((a, k) => a.rotation.set(-0.75, 0, k ? -0.5 : 0.5))
      },
    }
  },
})
