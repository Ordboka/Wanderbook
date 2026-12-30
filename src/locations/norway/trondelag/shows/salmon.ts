import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { arc } from '@/engine/letters'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, follow, mould, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { rowboat } from '../../more-romsdal/parts'
import { salmon } from '../namdalen/parts'
import { HOUSE, TREE, bedding, clear, county, isTall, repaint, seen, spelt, trace } from '../stage'

export const title = 'This big'

/** Where the railway lies between the river and the name. A boat can only jump over that. */
const RAIL: P2[] = [[8.4, -0.45], [9.2, -0.12], [9.95, 0.5], [10.65, 1.05], [11.35, 1.18], [11.95, 0.7], [12.5, 0]]
/** The other salmon rivers, and the Namsen itself. */
const RIVERS: P2[] = [[20.4, -2.7], [17.4, -2.3], [14.8, -2.2], [13.0, -2.85], [11.05, -4.28], [-10.5, 7.2], [-11.05, 3.9], [-9.3, 1.2], [-13.3, 1.75], [-11.8, 0.1], [0, 6.1], [-1.95, 2.75], [2.15, 2.7]]

/** A G from the inside out, so that he does not end up in the middle of it. */
const OUTWARD: Parameters<typeof onLand>[3]['own'] = { G: [0.72, (p) => [arc(p([0.44, 0.46], [0.72, 0.46]), 0.38, 0.5, 0.38, 0.5, 325, 50)]] }

export default defineFinale({
  text: 'The Norwegian encyclopedia lists five rivers that have been among the best in the country for salmon. Three of them run through Trøndelag: the Gaula, the Orkla and the Namsen. Large fish are caught every year. Exactly how large depends on who was there.',
  source: 'https://snl.no/laksefiske',

  // Something in the Namsen takes the bait, and tows a man in a boat over the railway and through the hills. The river comes after them, and that is the name. Then he sees what he has caught.
  show(stage) {
    const { kit, root, sound, perform } = stage, tall = isTall(), BITE = 2.1, NAME = 4.7, DONE = 11.6, LIFT = 12.5, BACK = 14.2, TELL = 14.9, JUMP = 15.7, END = 19.3
    clear(stage, [6.4, -3.2, 21.5, 7]); const land = county(stage)

    // ---------- the way: down the river, over the rails, and through all the letters ----------
    const name = onLand(stage, spelt(tall), land.ground, tall ? { at: [13.6, 4.1], wide: 6.4, own: OUTWARD } : { at: [13.9, 3.75], wide: 12.8, own: OUTWARD }), S = name.size, line = pen(name.strokes, 0.3), p = V(), q = new T.Quaternion(), HALF = 0.1 * S, first = name.put(name.strokes[0].at(0).x, name.strokes[0].at(0).y)
    const run = new T.CatmullRomCurve3([[16.6, -2.26], [15.6, -2.22], [14.8, -2.2], [13.9, -2.1], [12.9, -1.6], [11.6, -0.75], [10.75, 0.1], [10.2, 0.75], [9.7, 1.5], ...(tall ? [[10.0, 2.0]] : [[8.9, 2.1], [8.0, 2.35]]), [first.x - 0.3, first.z - 0.08], [first.x, first.z]].map(([x, z]) => V(x, 0, z)), false, 'centripetal'), near = (x: number, z: number) => Math.min(...RAIL.slice(1).map((b, i) => { const a = RAIL[i], dx = b[0] - a[0], dz = b[1] - a[1], k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz) }))
    interface Step { x: number; z: number; up: number; wet: boolean; d: number }
    const way: Step[] = [], add = (x: number, z: number, up: number, wet: boolean) => { const l = way[way.length - 1]; way.push({ x, z, up, wet, d: l ? l.d + Math.hypot(x - l.x, z - l.z, (up - l.up) * 0.5) : 0 }) }
    for (let i = 0, n = 320; i <= n; i++) { const v = run.getPointAt(i / n), r = near(v.x, v.z); add(v.x, v.z, 0.42 * Math.max(0, 1 - (r / 0.55) ** 2), r > 0.24) } const T0 = way[way.length - 1].d
    for (let i = 1, n = Math.round(line.long / 0.02); i <= n; i++) { const d = (i / n) * line.long; line.at(d, p); const z = p.z; name.put(p.x, p.y, 0, p); add(p.x, p.z, z * S * 0.9, line.down(d)) } const LONG = way[way.length - 1].d
    const at = (d: number): Step => { let lo = 0, hi = way.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (way[m].d <= d) lo = m; else hi = m } const a = way[lo], b = way[hi], k = Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d || 1))); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k), up: lerp(a.up, b.up, k), wet: a.wet, d } }
    // The river that was there already starts further upstream than he does.
    const wet = way.filter((s) => s.wet && (s.d > T0 || s.z > -2.05)), ink = trace(wet.map((s) => [s.x, s.z, s.d]), 0.75), { bed, floor } = bedding(land, (x, z) => ink.near(x, z) + 1.6 * Math.max(0, -1.45 - z), 0.85, 0.26, 0.72)
    const far = (t: number) => t < NAME ? T0 * pace(t, BITE + 0.25, NAME, 0.12) * 0.985 + T0 * 0.015 * part(t, NAME - 0.2, NAME) : T0 + (LONG - T0) * pace(t, NAME, DONE, 0.06), spot = (d: number, out = V()) => { const s = at(d); return out.set(s.x, floor(s.x, s.z) + s.up + 0.075, s.z) }
    const last = spot(LONG), COW = V(last.x + (tall ? 0.85 : 1.1), 0, last.z + 0.68); COW.y = floor(COW.x, COW.z)
    land.aside((x, z, kind) => (kind === TREE ? ink.near(x, z) < 0.3 : kind === HOUSE ? ink.near(x, z) < 0.42 : false) || Math.hypot(x - last.x, z - last.z - 0.6) < 1.1 ? 0 : -1)
    const u = { ink: ink.map, box: ink.box, bed, now: { value: 0 }, head: { value: 0 }, there: { value: 0 }, halfW: { value: HALF } }
    repaint(stage, land, 'trondelag salmon', u, {
      head: 'uniform sampler2D ink,bed;uniform vec4 box;uniform float now,head,there,halfW;',
      shape: 'vec2 at=home.z==1.||home.z==3.?home.xy:w.xz;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;',
      color: `if(home.z==0.){vec2 r=rd(ink,box,w.xz);if(r.x<.7){float e=halfW*(1.+.22*(ns(w.xz*5.)-.5)),got=smoothstep(0.,.35,head-r.y)*there,wet=(1.-smoothstep(e-.02,e+.015,r.x))*got,sand=(1.-smoothstep(e+.02,e+.075,r.x))*got;
        c=mix(c,vec3(.80,.72,.50),sand*.45);float n=ns(vec2(r.x*14.,r.y*3.-now*5.)),m=ns(w.xz*7.+now*.8);vec3 blue=mix(vec3(.045,.23,.40),vec3(.14,.43,.62),smoothstep(.35,.8,n*.6+m*.4));
        blue=mix(blue,vec3(.93,.98,1.),clamp(smoothstep(.76,.9,n)*.5+exp(-(head-r.y)*1.5)*step(.3,m)+.3*smoothstep(e-.05,e,r.x)*step(.5,m),0.,1.));c=mix(c,blue,wet);}}`,
    })

    // ---------- a man, a boat and a rod ----------
    const K = 1.25, craft = kit.live(root), hull = rowboat(kit, craft, '#a8362b', 0.95); craft.scale.setScalar(K); kit.box(hull, '#fbf7ec', 0.6, 0.018, 0.325, -0.14, 0.075, 0); kit.box(hull, '#7d5c3e', 0.55, 0.02, 0.26, -0.15, 0.09, 0); kit.box(hull, '#8a6a4c', 0.09, 0.04, 0.3, -0.12, 0.11, 0)
    const he = kit.person(craft, -0.12, 0.01, 0, { coat: '#5f6b3c', trousers: '#4a5a3a', hair: '#c9cacc' }), hat = kit.live(he.head); he.g.rotation.y = Math.PI / 2; for (const l of [he.legL, he.legR]) l.rotation.x = -1.35; kit.disk(hat, '#7d7a55', 0.082, 0.07, 0, 0.12, -0.005, 0.07, 14); kit.disk(hat, '#7d7a55', 0.135, 0.014, 0, 0.115, 0); for (let i = 0; i < 4; i++) kit.ball(hat, ['#e2453a', '#f2c230', '#3f8fd0', '#ffffff'][i], 0.013, 0.082 * Math.cos(i * 0.9), 0.145, 0.082 * Math.sin(i * 0.9)); kit.ball(he.head, '#d9d9d6', 0.045, 0, 0.035, 0.062, 0.035, 0.035)
    const rod = kit.live(craft, 0.06, 0.27, 0); kit.rod(rod, '#5b4030', [-0.1, 0, 0], [0.12, 0, 0], 0.013); kit.rod(rod, '#e2b04a', [0.1, 0, 0], [0.78, 0, 0], 0.007); kit.disk(rod, '#2b2d36', 0.032, 0.03, 0.0, -0.045, -0.015, 0.032, 12).rotation.x = Math.PI / 2
    const thread = kit.live(root); kit.rod(thread, '#ffffff', [0, 0, 0], [0, 1, 0], 0.006); const tiny = salmon(kit, root, { spots: 4 }), tip = V(), hook = V(), a = V(), b = V(), UP = V(0, 1, 0)
    const spray = crowd(root, mould((g) => kit.ball(g, '#f4fbff', 0.05)), 90), wake = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.045)), 60)

    // One of the old local cows, white with dark sides. She has heard it all before.
    const cow = kit.live(root, COW.x, COW.y, COW.z), HIDE = '#fbf8f0', DARK = '#2b2527'; cow.scale.setScalar(0.85); cow.rotation.y = -1.9
    for (const s of [-1, 1]) for (const z of [-0.17, 0.15]) { kit.rod(cow, HIDE, [s * 0.075, 0.25, z], [s * 0.075, 0.03, z], 0.03); kit.disk(cow, DARK, 0.032, 0.04, s * 0.075, 0, z) } kit.ball(cow, HIDE, 0.15, 0, 0.35, 0, 0.14, 0.27); for (const s of [-1, 1]) for (const [y, z, r] of [[0.35, 0.05, 0.12], [0.36, -0.12, 0.1]]) kit.ball(cow, DARK, 0.06, s * 0.1, y, z, r * 0.8, r); kit.ball(cow, '#eab0a8', 0.055, 0, 0.23, -0.12, 0.045); kit.rod(cow, HIDE, [0, 0.4, -0.26], [0.03, 0.16, -0.31], 0.012); kit.ball(cow, DARK, 0.026, 0.03, 0.14, -0.31)
    const face = kit.live(cow, 0, 0.45, 0.27); kit.rod(cow, HIDE, [0, 0.38, 0.17], [0, 0.45, 0.27], 0.07); kit.ball(face, HIDE, 0.085, 0, 0.02, 0.02, 0.085, 0.1); kit.ball(face, '#eab0a8', 0.062, 0, -0.03, 0.115, 0.045, 0.05); for (const s of [-1, 1]) { kit.ball(face, DARK, 0.05, s * 0.115, 0.035, -0.01, 0.022, 0.028); kit.ball(face, '#17131a', 0.015, s * 0.05, 0.045, 0.098); kit.ball(face, '#7a5a55', 0.01, s * 0.024, -0.025, 0.162) }

    // ---------- and all the fish he did not see ----------
    const HOPS = [...name.strokes.flatMap((s) => [0.25, 0.7].map((k) => { const c = s.at(k), w = s.way(k); return { p: name.put(c.x, c.y), way: V(w.x, 0, -w.y), big: 0.8 } })), ...RIVERS.map(([x, z], i) => ({ p: V(x, Math.max(0, land.ground(x, z)), z), way: V(Math.cos(i * 2), 0, Math.sin(i * 2)), big: 0.65 }))].map((h, i) => ({ ...h, from: JUMP + 0.75 + 0.95 * dice(i, 3), i })), shoal = crowd(root, mould((g) => { salmon(kit, g, { spots: 5 }) }), HOPS.length * 2 + 3)
    for (const h of HOPS) h.p.y = floor(h.p.x, h.p.z); const SHOW = [[-0.55, -0.32, 0.0, 1.15], [0.35, -0.5, 0.45, 1.4], [-0.1, -0.62, 1.0, 1.7]]

    const wide: [number, number, number] = tall ? [13.4, 0.4, 3.2] : [13.4, 0.4, 3.0], start: [number, number, number] = [15.35, 0.62, -2.2], end: [number, number, number] = [last.x + 0.1, last.y + 0.42, last.z + 0.12], REEL = [62, 65, 69, 74, 77, 74, 69, 65]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 380, to: 620, dur: 2.2, vol: 0.06 })], ...[0.5, 1.25].map((d): [number, () => void] => [d, () => { sound.glide(95, 125, { dur: 0.35, type: 'sawtooth', vol: 0.04 }); sound.hiss({ from: 500, to: 300, dur: 0.3, vol: 0.05, delay: 0.38 }) }]), ...beat(BITE - 0.25, 0.09, 3, () => sound.note(88, { voice: 'bell', dur: 0.12, vol: 0.09 })),
        [BITE, () => { sound.glide(300, 1400, { dur: 0.35, type: 'triangle', vol: 0.1 }); sound.hiss({ from: 700, to: 2400, dur: 0.5, vol: 0.16 }) }], ...beat(BITE + 0.3, 0.12, 78, (i) => { sound.note(REEL[i % 8] + [0, 5, 7, 0, 3][Math.floor(i / 16)], { voice: 'wood', dur: 0.07, vol: 0.085 }); if (i % 2 === 0) sound.note(38 + [0, 5, 7, 0, 3][Math.floor(i / 16)] + (i % 4 ? 7 : 0), { voice: 'brass', dur: 0.14, vol: 0.055 }) }), ...beat(BITE + 0.4, 0.48, 19, (i) => sound.hiss({ from: i % 2 ? 900 : 1300, to: i % 2 ? 1700 : 700, dur: 0.45, vol: 0.06 })),
        [DONE, () => { sound.hiss({ from: 1500, to: 300, dur: 0.8, vol: 0.12 }); sound.tune('74:.5 77:.5 81:1', { bpm: 240, voice: 'brass', vol: 0.07 }) }], ...beat(LIFT, 0.055, 14, () => sound.note(98, { voice: 'wood', dur: 0.02, vol: 0.06 })), [LIFT + 0.85, () => sound.tune('58:.5 57:.5 56:.5 55:2', { bpm: 170, voice: 'brass', vol: 0.08 })],
        [BACK + 0.32, () => sound.glide(420, 900, { dur: 0.09, vol: 0.12 })], [TELL + 0.35, () => sound.tune('67:.5 72:.5 76:1', { bpm: 220, voice: 'brass', vol: 0.07 })], ...SHOW.map(([, , d]): [number, () => void] => [JUMP + d, () => { sound.hiss({ from: 500, to: 2000, dur: 0.35, vol: 0.14 }); sound.note(36, { voice: 'wood', dur: 0.3, vol: 0.2, delay: 0.75 }) }]), [JUMP + 0.55, () => { sound.glide(190, 140, { dur: 0.8, type: 'sawtooth', vol: 0.06 }) }],
        [JUMP + 1.6, () => { perform('bola', 'golden'); sound.tune('74:.5 77:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.08 }) }], chord(sound, JUMP + 1.6, [50, 57, 62, 65, 69], { dur: 2 }), ...beat(JUMP + 1, 0.13, 16, (i) => sound.hiss({ from: 700 + 90 * (i % 5), to: 1500, dur: 0.14, vol: 0.05 })),
      ],
      shots: seen(tall, [
        { at: 0, turn: 6, pitch: 24, near: 0.07, target: start }, { at: BITE, turn: 2, pitch: 24, near: 0.066, target: start }, ...follow((t) => spot(far(t)), BITE + 0.25, NAME - 0.5, (t) => { const k = ramp(t, BITE, NAME - 0.5); return { turn: 0, pitch: lerp(24, 38, k), near: lerp(0.07, 0.25, k), off: [0, 0.2, 0.3 * k] } }),
        { at: NAME + 1.6, turn: -7, pitch: 41, near: 0.315, high: 0.27, target: wide }, { at: DONE - 0.4, turn: -3, pitch: 43, near: 0.315, high: 0.27, target: wide }, { at: DONE + 0.3, turn: -3, pitch: 43, near: 0.315, high: 0.27, target: wide },
        { at: LIFT + 0.5, turn: 0, pitch: 22, near: 0.062, target: end }, { at: TELL, turn: 0, pitch: 22, near: 0.062, target: end }, { at: JUMP, turn: 0, pitch: 23, near: 0.07, target: [end[0], end[1] + 0.12, end[2]] }, { at: JUMP + 1.05, turn: 0, pitch: 24, near: 0.075, target: [end[0], end[1] + 0.15, end[2]] }, { at: JUMP + 2.4, turn: -3, pitch: 43, near: 0.315, high: 0.27, target: wide }, { at: END, turn: -3, pitch: 43, near: 0.315, high: 0.27, target: wide },
      ]),
      light: (t) => ({ night: 0.1 * (1 - ramp(t, 1, 6)), sky: ['#86b0cf', '#ffe9c4'], sun: '#ffe2a8', much: 0.75 * hold(t, 0, 0.7, END - 0.8, END) }),
      play(t) {
        const d = far(t), go = part(t, BITE + 0.25, BITE + 0.5) * (1 - ramp(t, DONE - 0.1, DONE + 0.2)), calm = 1 - go, s = at(d); u.now.value = t; u.head.value = Math.max(0.001, d + 0.5 * go); u.there.value = hold(t, 0, 0.5, END - 0.35, END)
        // The boat goes where the line goes.
        spot(d, craft.position); spot(Math.min(LONG, d + 0.16), a); spot(Math.max(0, d - 0.16), b); a.sub(b); if (a.length() < 0.05) a.set(1, 0, 0); a.y *= 0.8; steer(craft.quaternion, a); craft.position.y += 0.012 * Math.sin(t * 3); craft.rotateZ(0.1 * go + 0.04 * Math.sin(t * 21) * go); craft.rotateX(0.05 * Math.sin(t * 2.2) * calm + 0.13 * Math.sin(t * 9) * go); if (t > DONE) { q.setFromAxisAngle(UP, Math.PI + 0.12); craft.quaternion.slerp(q, ramp(t, DONE, LIFT)) }
        const nap = 1 - ramp(t, BITE - 0.05, BITE + 0.12), up = ramp(t, LIFT, LIFT + 0.8) * (1 - ramp(t, BACK, BACK + 0.35)), tell = ramp(t, TELL, TELL + 0.4), toCow = ramp(t, TELL - 0.35, TELL)
        he.g.position.y = 0.02 + 0.05 * Math.abs(Math.sin(t * 13)) * go; he.g.rotation.set(0, Math.PI / 2 + 1.35 * toCow, 0); he.g.rotateX(0.22 * nap - 0.38 * go + 0.0 * up); he.head.rotation.set(0.45 * nap + 0.03 * Math.sin(t * 3) * nap - 0.12 * go + 0.18 * hold(t, LIFT + 0.8, LIFT + 1, BACK, BACK + 0.3), 0, 0.2 * hold(t, LIFT + 1.1, LIFT + 1.3, BACK - 0.1, BACK + 0.1)); hat.position.y = 0.14 * go * Math.abs(Math.sin(t * 6.5)) + 0.18 * hop(t, BITE, BITE + 0.35)
        const wag = 0.18 * Math.sin(t * 9) * hold(t, TELL + 0.4, TELL + 0.6, END, END + 1); he.armL.rotation.set(-1.15 * (1 - tell) - 0.9 * tell, 0, lerp(0.35, -1.35 - wag, tell)); he.armR.rotation.set(-1.15 * (1 - tell) - 0.9 * tell, 0, lerp(-0.35, 1.35 + wag, tell))
        // The rod bends down, the line is tight, and nobody can see what is at the other end.
        rod.position.set(lerp(0.09, 0.05, tell), lerp(0.25, 0.14, tell), -0.2 * tell); rod.rotation.set(0, 0.0, lerp(0.35, -0.02, go) + 0.35 * up - 0.3 * tell + 0.06 * Math.sin(t * 25) * go + 0.1 * Math.sin(t * 40) * hold(t, BITE - 0.25, BITE - 0.2, BITE, BITE + 0.1)); craft.updateMatrixWorld(true); rod.localToWorld(tip.set(0.78, 0, 0))
        const ahead = Math.min(LONG, d + 1.15); spot(ahead, hook); if (go < 1) { a.copy(tip).setY(craft.position.y - 0.02).add(b.set(-0.05, 0, 0.02)); hook.lerp(a, calm) } hook.y += 0.32 * up
        thread.visible = tell < 0.5; thread.position.copy(hook); a.subVectors(tip, hook); thread.scale.set(1, a.length(), 1); thread.quaternion.setFromUnitVectors(UP, a.normalize())
        tiny.visible = up > 0.02; tiny.scale.setScalar(0.17); tiny.position.copy(hook).y -= 0.07; tiny.rotation.set(0, t * 1.5, Math.PI / 2, 'YXZ'); tiny.tail.rotation.y = 0.7 * Math.sin(t * 22)
        for (let i = 0; i < spray.n; i++) { const k = (t * 2.2 + dice(i)) % 1, w = dice(i, 1) * TAU, r = 0.42 * k * dice(i, 2); p.set(hook.x + Math.cos(w) * r, hook.y + 0.75 * 4 * k * (1 - k) * (0.4 + 0.6 * dice(i, 3)) * 0.6, hook.z + Math.sin(w) * r); spray.put(i, p, q.identity(), at(ahead).wet ? go * (1.1 - 0.7 * k) : 0) } spray.send()
        for (let i = 0; i < wake.n; i++) { const o = (i / wake.n) * 1.3, v = at(Math.max(0, d - o)), n = at(Math.max(0, d - o + 0.05)), l = Math.hypot(n.x - v.x, n.z - v.z) || 1, e = (i % 2 ? 1 : -1) * (0.1 + 0.05 * o); p.set(v.x - ((n.z - v.z) / l) * e, 0, v.z + ((n.x - v.x) / l) * e); p.y = floor(p.x, p.z) + 0.02 + 0.05 * dice(i, Math.floor(t * 9)); wake.put(i, p, q.identity(), v.wet && s.d > 0.3 ? go * (0.9 - 0.5 * o) : 0) } wake.send()

        // Behind his back.
        const leap = (i: number, c: T.Vector3, w: T.Vector3, size: number, from: number, long: number, high: number) => { const k = part(t, from, from + long), on = k > 0 && k < 1; p.copy(c).addScaledVector(w, (k - 0.5) * size * 1.3); p.y += 4 * k * (1 - k) * high - 0.05; a.copy(w).multiplyScalar(size * 1.3).setY(4 * (1 - 2 * k) * high); shoal.put(i, p, steer(q, a), on ? size * Math.min(1, 6 * Math.min(k, 1 - k)) : 0) }
        SHOW.forEach(([x, z, from, size], i) => leap(i, V(last.x + x, last.y - 0.05, last.z + z), V(i % 2 ? -1 : 1, 0, 0.12), size * 0.85, JUMP + from, 0.85, 0.75)); HOPS.forEach((h, i) => { leap(3 + i, h.p, h.way, h.big, h.from, 0.8, 0.6); leap(3 + HOPS.length + i, h.p, V(-h.way.x, 0, -h.way.z), h.big, h.from + 1.3, 0.8, 0.55) }); shoal.send()
        face.rotation.set(0.12 * Math.sin(t * 1.4), 0.38 * hold(t, JUMP + 0.3, JUMP + 0.55, END, END + 1), 0); face.rotation.z = 0.12 * Math.sin(t * 5) * hold(t, TELL + 0.3, TELL + 0.5, JUMP + 0.1, JUMP + 0.3)
      },
    }
  },
})
