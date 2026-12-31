import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { defineFinale } from '@/engine/party'
import { V, away, beat, chord, crowd, follow, mould, onLand, pace, pen, steer } from '@/engine/stagecraft'
import { express } from '../models'
import { HOUSE, NAME, TREE, bedding, beside, clear, county, grip, isTall, repaint, route, seen, trace } from '../stage'

export const title = 'Who are those two on the telly?'

/** The real Bergen Line from Gol to Geilo. */
const LINE: P2[] = [[-5.63, -10.47], [-6.09, -10.77], [-6.58, -10.63], [-6.93, -10.21], [-7.31, -9.81], [-7.7, -9.42], [-8.04, -8.99], [-8.42, -8.59], [-8.8, -8.19], [-9.15, -7.78], [-9.52, -7.36], [-9.84, -6.92], [-10.09, -6.43], [-10.31, -5.93], [-10.53, -5.42], [-10.8, -4.95], [-11.21, -4.58], [-11.68, -4.3], [-12.13, -4], [-12.65, -3.8]]
/** And from there on nobody has laid any rails: past the lake, and out on the Hardangervidda. */
const OFF: P2[] = [[-12.98, -3.3], [-12.95, -2.5], [-12.88, -1.3], [-13.0, 0.3], [-13.6, 1.5], [-15.0, 1.72], [-16.5, 1.72], [-17.2, 2.15], [-17.3, 2.9]]
const RIVER: P2[] = [[-13.29, -1.9], [-13.01, -2.37], [-12.75, -2.85], [-12.54, -3.37]]

export default defineFinale({
  text: 'When Norwegian television filmed the railway over the mountains in 2009, it gave away the whole view from the driver’s seat afterwards, to anybody who wanted to download it. That is seven hours of rails, and now and then a tunnel.',
  source: 'https://no.wikipedia.org/wiki/Bergensbanen_minutt_for_minutt',

  // Two people have carried their sofa out on the mountain plateau to watch the Bergen Line on television. The train climbs Hallingdal, winter comes with it, and it goes on without rails and writes the name. They only see the screen, until the train stops right behind them, and they are on it.
  show(stage) {
    const { kit, root, sound, sparks, target, perform } = stage, tall = isTall(), GO = 2.1, NEAR = 5.4, DONE = 11.7, STOP = 13.0, WAVE = 14.3, STILL = 15.35, TURN = 15.8, TOOT = 16.5, WIDE = 17.7, END = 19.5
    clear(stage, [-18.2, -3.5, -5.2, 7.5]); away(root, target('train')); const land = county(stage), p = V(), a = V(), b = V(), q = new T.Quaternion()

    // ---------- the way: up the valley, off the rails, through the letters and up to the sofa ----------
    const name = onLand(stage, NAME, land.ground, { at: [-12.55, 3.15], wide: 8.1 }), W = name.wide / 2, dx = W - 0.68, xz = (x: number, y: number): P2 => { const v = name.put(x, y); return [v.x, v.z] }, P = name.put(W + 1.12, -0.5), start0 = name.put(name.strokes[0].at(0).x - 0.18, name.strokes[0].at(0).y - 0.12)
    const way = route([...LINE, ...OFF, [start0.x, start0.z]], name, pen(name.strokes, 0.34), { up: (x, z) => 0.2 * Math.max(0, 1 - (beside(RIVER, x, z) / 0.45) ** 2) * (z > -3.2 ? 1 : 0), lift: -1, post: [xz(dx + 0.12, -0.66), xz(dx + 0.45, -0.7), xz(W + 0.25, -0.62), xz(W + 0.8, -0.5)] })
    const LEAVE = way.way.reduce((m, s) => (s.d < way.T0 && Math.hypot(s.x + 12.8, s.z + 3.6) < Math.hypot(m.x + 12.8, m.z + 3.6) ? s : m)).d, ink = trace(way.way.filter((s) => s.on && s.d > LEAVE).map((s) => [s.x, s.z, s.d]), 0.75), { bed, floor } = bedding(land, (x, z) => Math.min(ink.near(x, z), Math.max(0, Math.hypot(x - P.x - 0.5, z - P.z) - 0.8)), 0.93, 0.3, 0.72); P.y = Math.max(floor(P.x, P.z), floor(P.x + 0.2, P.z + 0.2), floor(P.x, P.z - 0.25))
    land.aside((x, z, kind) => (kind === TREE || kind === HOUSE) && (ink.near(x, z) < (kind === TREE ? 0.28 : 0.45) || Math.hypot(x - P.x - 0.4, z - P.z - 0.4) < 1.5) ? 0 : -1)
    const u = { ink: ink.map, box: ink.box, bed, head: { value: 0 }, line: { value: 9 }, there: { value: 0 } }
    repaint(stage, land, 'buskerud sofa', u, {
      head: 'uniform sampler2D ink,bed;uniform vec4 box;uniform float head,line,there;float white(vec3 w){return smoothstep(line,line+.22,w.y+.35*(ns(w.xz*1.7)-.5)+.12*(ns(w.xz*7.)-.5))*there;}',
      shape: 'vec2 at=home.z==1.||home.z==3.?home.xy:w.xz;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;',
      color: `float up=abs(normalize(cross(dFdx(vW),dFdy(vW))).y),k=white(vec3(w.x,home.z==0.?w.y:w.y-.15,w.z));if(home.z==0.){c=mix(c,vec3(.90,.94,.985)*(.96+.04*h1(floor(w.xz*4.))),k);
        vec2 r=rd(ink,box,w.xz);float got=smoothstep(0.,.08,head-r.y)*there;if(r.x<.4&&got>0.){float n=ns(w.xz*9.);c=mix(c,vec3(1.),got*(1.-smoothstep(.16,.24+.06*n,r.x))*.8);c=mix(c,vec3(.70,.78,.88),got*(1.-smoothstep(.13,.155,r.x))*.6);
          vec3 t=mix(vec3(.20,.15,.13),vec3(.34,.25,.18),step(.5,fract(r.y*7.5)));t=mix(t,vec3(.50,.53,.60),(1.-smoothstep(.012,.02,abs(r.x-.062))));c=mix(c,t,got*(1.-smoothstep(.112,.125,r.x)));}}
        else c=mix(c,vec3(.93,.96,1.),k*smoothstep(.25,.6,up));`,
      water: 'float k=white(vSea);c=mix(c,vec3(.74,.87,.95),k*.9);',
    })
    const over = (d: number, out = V()) => { const s = way.at(d), r = s.d < LEAVE + 0.5 ? land.rails(s.x, s.z) : 0; return out.set(s.x, Math.max(floor(s.x, s.z) + 0.012, r) + s.up + 0.01, s.z) }

    // ---------- the train ----------
    const K = 1.15, GAP = 0.56 * K, cars = express(kit, root, 3), blade = kit.live(cars[0]); kit.box(blade, '#c8372d', 0.05, 0.11, 0.2, 0.29, 0.01, 0); const lights = kit.live(cars[0]); for (const s of [-1, 1]) kit.ball(lights, kit.lit('#fff0b8'), 0.017, 0.285, 0.135, s * 0.045); kit.halo(lights, '#ffe6a0', 0.9, 0.36, 0.13, 0, { strength: 0.4, always: true })
    const far = (t: number) => (t < NEAR ? way.T0 * (0.985 * pace(t, GO, NEAR, 0.1) + 0.015 * part(t, NEAR - 0.2, NEAR)) : t < DONE ? way.T0 + (way.T1 - way.T0) * pace(t, NEAR, DONE, 0.05) : way.T1 + (way.LONG - way.T1) * (1 - (1 - part(t, DONE - 0.05, STOP)) ** 2))
    const snowball = mould((g) => kit.ball(g, '#fbfdff', 0.05)), spray = crowd(root, snowball, 80), flakes = crowd(root, mould((g) => kit.ball(g, '#ffffff', 0.024)), 260), hump = crowd(root, mould((g) => kit.ball(g, '#f3f8fd', 0.2, 0, 0, 0, 0.1)), 5)

    // ---------- the living room ----------
    const FACE = 1.28, room = kit.live(root); room.position.copy(P); room.rotation.y = FACE; const RED = '#a33a2c', sofa = kit.group(room); kit.box(sofa, RED, 0.78, 0.13, 0.32, 0, 0.05, 0); kit.box(sofa, RED, 0.78, 0.3, 0.1, 0, 0.07, -0.18); for (const s of [-1, 1]) { kit.box(sofa, '#8c3024', 0.1, 0.23, 0.36, s * 0.42, 0.04, -0.01); kit.box(sofa, '#c4574a', 0.35, 0.05, 0.27, s * 0.185, 0.17, 0.02); for (const z of [-0.16, 0.12]) kit.box(sofa, '#4a3326', 0.04, 0.06, 0.04, s * 0.4, 0, z) }
    const pals = [[-0.19, '#3f6fa8', '#6d4630'], [0.19, '#e0a83c', '#d9d4cc']].map(([x, coat, hair]) => { const m = kit.person(room, x as number, 0.07, 0.0, { coat: coat as string, hair: hair as string, trousers: '#3a4660' }); for (const l of [m.legL, m.legR]) l.rotation.x = -1.42; const cap = kit.live(m.head); kit.ball(cap, '#fbfdff', 0.088, 0, 0.135, -0.015, 0.05, 0.085); return { ...m, cap } })
    kit.ball(pals[1].head, '#d9d4cc', 0.045, 0, 0.13, -0.09); const rug = kit.live(room); kit.box(rug, '#5b7a4a', 0.62, 0.045, 0.2, 0, 0.21, 0.13); for (let i = 0; i < 4; i++) kit.box(rug, '#f4efe2', 0.03, 0.047, 0.202, -0.24 + i * 0.16, 0.21, 0.13)
    const heaps = kit.live(room); for (const s of [-1, 1]) kit.ball(heaps, '#fbfdff', 0.09, s * 0.42, 0.27, -0.01, 0.045, 0.17); kit.ball(heaps, '#fbfdff', 0.3, 0, 0.37, -0.19, 0.04, 0.065); kit.ball(heaps, '#fbfdff', 0.24, 0, 0.25, 0.15, 0.035, 0.09)
    const bowl = kit.live(room, 0, 0.27, 0.16); kit.lathe(bowl, '#2f6fb0', [[0, 0], [0.05, 0.005], [0.075, 0.05], [0.066, 0.05], [0, 0.03]], 0, 0, 0, 14); for (let i = 0; i < 7; i++) kit.ball(bowl, '#fff3d0', 0.02, 0.035 * Math.cos(i * 2.2), 0.05 + 0.008 * (i % 2), 0.035 * Math.sin(i * 2.2))
    const telly = kit.live(root), TX = P.x + 1.0, TZ = P.z - 0.02; telly.position.set(TX, floor(TX, TZ), TZ); telly.rotation.y = -0.62; telly.scale.setScalar(1.08); kit.box(telly, '#6b4a35', 0.56, 0.17, 0.2, 0, 0, -0.02); kit.box(telly, '#1b1820', 0.78, 0.49, 0.05, 0, 0.19, 0); const drift = kit.live(telly, 0, 0.67, 0); kit.ball(drift, '#fbfdff', 0.36, 0, 0, 0, 0.05, 0.05)
    // On the screen: first the rails, seen from the driver's seat, and at the end a sofa. Everything is flat and a hair in front of the glass.
    const glass = kit.live(telly, 0, 0.215, 0.027), lit = (c: string) => kit.lit(c), flat = (g: T.Object3D, c: string, w: number, h: number, x: number, y: number, z: number) => kit.box(g, lit(c), w, h, 0.002, x, y, z)
    flat(glass, '#a8d0ea', 0.72, 0.44, 0, 0, 0); const heath = kit.live(glass), snow = kit.live(glass); flat(heath, '#b0744a', 0.72, 0.25, 0, 0, 0.002); flat(snow, '#eef4fa', 0.72, 0.25, 0, 0, 0.004); kit.cut(heath, lit('#8d6a52'), [[-0.36, 0.25], [-0.2, 0.35], [-0.05, 0.27], [0.12, 0.38], [0.36, 0.25]], 0.002, 0, 0, 0.002); kit.cut(snow, lit('#dbe6f0'), [[-0.36, 0.25], [-0.2, 0.35], [-0.05, 0.27], [0.12, 0.38], [0.36, 0.25]], 0.002, 0, 0, 0.004)
    const rails = kit.live(glass); for (const s of [-1, 1]) kit.cut(rails, lit('#4d4850'), [[s * 0.15, 0], [s * 0.18, 0], [s * 0.012, 0.25], [s * 0.006, 0.25]], 0.002, 0, 0, 0.009); const ties = Array.from({ length: 8 }, () => { const g = kit.live(rails); flat(g, '#6b4a35', 1, 1, 0, -0.5, 0.007); return g })
    const them = kit.live(glass, 0, 0, 0.012), dolls = pals.map((_, i) => { const x = i ? 0.085 : -0.085, g = kit.live(them, x, 0.12, 0), coat = ['#3f6fa8', '#e0a83c'][i], hair = ['#6d4630', '#d9d4cc'][i], arm = kit.live(g, i ? 0.05 : -0.05, 0.03, 0.002), front = kit.live(g), hat = kit.live(g, 0, 0.128, 0.005); kit.box(arm, lit(coat), 0.024, 0.09, 0.002, 0, 0, 0); kit.box(arm, lit('#f0c09a'), 0.024, 0.022, 0.002, 0, 0.09, 0); flat(g, coat, 0.1, 0.08, 0, -0.03, 0); kit.ball(g, lit(hair), 0.046, 0, 0.09, 0.002, 0.046, 0.002); kit.ball(front, lit('#f0c09a'), 0.041, 0, 0.083, 0.005, 0.04, 0.002); for (const s of [-1, 1]) kit.ball(front, lit('#241d2b'), 0.006, s * 0.016, 0.09, 0.008, 0.007, 0.002); kit.ball(front, lit('#7a2f2a'), 0.01, 0, 0.066, 0.008, 0.012, 0.002); kit.ball(hat, lit('#ffffff'), 0.043, 0, 0, 0, 0.02, 0.002); return { arm, front, hat } }); flat(them, RED, 0.4, 0.13, 0, 0, 0.008); flat(them, '#1b1820', 0.12, 0.075, 0.0, 0.27, -0.004); flat(them, '#dbe6f0', 0.1, 0.055, 0.0, 0.28, -0.002)

    const wide: [number, number, number] = tall ? [-12.1, 1.5, 3.0] : [-11.9, 1.5, 2.7], sit: [number, number, number] = [P.x + 0.36, P.y + 0.3, P.z], late: [number, number, number] = [P.x + 0.2, P.y + 0.3, P.z]
    const CHUG = [45, 45, 52, 45, 50, 45, 52, 57]
    return {
      seconds: END,
      cues: [
        ...beat(0.1, 0.24, 9, (i) => { sound.note(40, { voice: 'wood', dur: 0.05, vol: i % 2 ? 0.05 : 0.09 }) }), ...[0.5, 1.15, 1.7].map((s): [number, () => void] => [s, () => sound.hiss({ from: 2600, to: 1800, dur: 0.07, vol: 0.08 })]), [GO - 0.1, () => sound.tune('64:.5 60:1', { bpm: 150, voice: 'brass', vol: 0.06 })],
        ...beat(GO + 0.2, 0.15, 68, (i) => { sound.note(CHUG[i % 8] - 12 + [0, 0, 5, 3][(i >> 4) % 4], { voice: 'wood', dur: 0.09, vol: i % 4 === 0 ? 0.17 : 0.085 }) }), ...beat(GO + 0.5, 0.6, 16, (i) => sound.note([69, 72, 76, 79, 76, 72, 74, 77, 81, 84, 81, 77, 76, 72, 71, 69][i], { voice: 'glass', dur: 1, vol: 0.075 })), ...beat(3, 1.4, 6, () => sound.hiss({ from: 500, to: 900, dur: 1.4, vol: 0.045 })), ...beat(NEAR + 0.7, 0.9, 6, () => sound.hiss({ from: 1600, to: 400, dur: 0.35, vol: 0.11 })),
        [STOP - 0.9, () => { sound.glide(1900, 1500, { dur: 0.9, vol: 0.025, type: 'triangle' }); sound.hiss({ from: 1800, to: 500, dur: 0.9, vol: 0.09 }) }], [WAVE, () => sound.tune('76:.5 79:.5', { bpm: 220, voice: 'wood', vol: 0.11 })], [WAVE + 0.45, () => sound.tune('76:.5 79:.5', { bpm: 220, voice: 'glass', vol: 0.09 })], [STILL, () => sound.note(43, { voice: 'organ', dur: 1.1, vol: 0.08 })], [TOOT, () => { for (const n of [60, 64, 69]) sound.note(n, { voice: 'brass', dur: 0.75, vol: 0.12 }); for (const m of pals) { m.head.getWorldPosition(a); sparks.burst(a.setY(a.y + 0.14), { n: 14, colors: ['#ffffff', '#e6f1f7'], up: 1.1, speed: 0.6, size: 0.035, gravity: 3 }) } }], [TOOT + 0.9, () => { sound.tune('69:.5 72:.5 76:.5 81:1.5', { bpm: 210, voice: 'brass', vol: 0.08 }); perform('ice') }], chord(sound, WIDE + 0.5, [45, 57, 60, 64, 69], { dur: 1.3 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: -8, pitch: 17, near: 0.05, high: 0.062, target: sit }, { at: GO - 0.1, turn: -10, pitch: 19, near: 0.05, high: 0.062, target: sit }, { at: GO + 0.9, turn: -10, pitch: 40, near: 0.36, high: 0.42, target: [-9.5, 1.0, -4.8] }, ...follow((t) => over(far(t)), GO + 1.2, NEAR - 0.4, (t) => ({ turn: -11, pitch: lerp(38, 44, ramp(t, GO, NEAR)), near: lerp(0.27, 0.24, ramp(t, GO, NEAR)), off: [0.4, 0, 0.3] })),
        { at: NEAR + 1.4, turn: -13, pitch: 48, near: 0.235, high: 0.3, target: wide }, { at: DONE - 0.5, turn: -12, pitch: 48, near: 0.235, high: 0.3, target: wide }, { at: STOP - 0.1, turn: -8, pitch: 20, near: 0.055, high: 0.066, target: late }, { at: STILL, turn: -8, pitch: 19, near: 0.05, high: 0.062, target: [late[0] + 0.12, late[1], late[2]] }, { at: TOOT + 0.7, turn: -8, pitch: 20, near: 0.053, high: 0.066, target: [late[0] + 0.02, late[1], late[2]] }, { at: WIDE, turn: -8, pitch: 20, near: 0.053, high: 0.066, target: [late[0] + 0.02, late[1], late[2]] }, { at: WIDE + 1.05, turn: -13, pitch: 46, near: 0.25, high: 0.32, target: [wide[0] + 0.5, wide[1], wide[2]] }, { at: END, turn: -13, pitch: 46, near: 0.25, high: 0.32, target: [wide[0] + 0.5, wide[1], wide[2]] },
      ]),
      light: (t) => ({ night: 0.12 * hold(t, 1.5, 5, END - 0.8, END), sky: ['#7d9cc4', '#eef0ee'], sun: '#fff0dc', much: 0.8 * hold(t, 1.5, 5, END - 0.8, END) }),
      play(t) {
        const d = far(t), winter = part(t, 1.7, 6.2); u.there.value = hold(t, 0, 0.35, END - 0.35, END); u.line.value = lerp(2.5, 0.78, winter); u.head.value = d
        // Where there are no letters it goes under the snow, and comes up again.
        cars.forEach((c, i) => { const e = d - i * GAP, on = e > 0.15; c.visible = on; if (!on) return; over(e, c.position); over(Math.min(way.LONG, e + 0.12), a); over(Math.max(0, e - 0.12), b); a.sub(b); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); steer(c.quaternion, a); c.scale.setScalar(K * ramp(e, 0.1, 0.5) + 0.001); c.position.y += 0.006 * Math.sin(t * 25 + i) * (t < STOP ? 1 : 0) })
        for (let i = 0; i < hump.n; i++) { const e = d + 0.22 - i * 0.3, s = way.at(Math.max(0, e)), deep = s.on ? 0 : Math.min(1, -s.up / 0.18); p.set(s.x, floor(s.x, s.z), s.z); hump.put(i, p, q.identity(), t < DONE + 0.5 ? 0.9 * deep : 0) } hump.send()
        const go = hold(t, GO + 1.9, GO + 2.3, STOP - 0.4, STOP); for (let i = 0; i < spray.n; i++) { const k = (t * 2.6 + dice(i)) % 1, s = way.at(Math.max(0, d + 0.3 - k * 0.55)), n = way.at(Math.max(0, d + 0.2 - k * 0.55)), l = Math.hypot(s.x - n.x, s.z - n.z) || 1, e = (i % 2 ? 1 : -1) * (0.12 + 0.42 * k * (0.4 + dice(i, 1))); p.set(s.x - ((s.z - n.z) / l) * e, 0, s.z + ((s.x - n.x) / l) * e); p.y = floor(p.x, p.z) + 0.05 + 1.5 * k * (1 - k) * (0.4 + 0.6 * dice(i, 2)); spray.put(i, p, q.identity(), go * (1.15 - 0.8 * k)) } spray.send()
        const fall = hold(t, 2.2, 4, END - 0.6, END), close = t < GO + 0.6 || t > STOP - 0.6; for (let i = 0; i < flakes.n; i++) { const y = 3.6 - ((t * (0.8 + 0.4 * dice(i, 3)) + 3.6 * dice(i, 2)) % 3.6), x = lerp(-18, -5, dice(i, 4)) + 0.2 * Math.sin(t * 1.5 + i), z = lerp(-4.5, 6.5, dice(i, 5)); p.set(close ? P.x + (dice(i, 4) - 0.5) * 3.4 + 0.1 * Math.sin(t * 1.5 + i) : x, 0, close ? P.z + (dice(i, 5) - 0.7) * 3 : z); p.y = floor(p.x, p.z) + (close ? y * 0.5 : y); flakes.put(i, p, q.identity(), fall * (close ? 0.55 : 1.3)) } flakes.send()

        // ---------- meanwhile, indoors, so to speak ----------
        const pile = ramp(t, 3, 9), shock = hold(t, TOOT, TOOT + 0.08, TOOT + 0.3, TOOT + 0.6), look = ramp(t, TURN, TURN + 0.4), point = hold(t, STOP + 0.35, STOP + 0.6, WAVE - 0.15, WAVE + 0.05), cheer = ramp(t, TOOT + 0.8, TOOT + 1.05), waves = [hold(t, WAVE, WAVE + 0.15, STILL - 0.1, STILL + 0.15), hold(t, WAVE + 0.4, WAVE + 0.55, STILL - 0.1, STILL + 0.15)]
        for (const h of [heaps, drift]) h.scale.set(1, Math.max(0.01, pile), 1); heaps.visible = drift.visible = pile > 0.02; drift.position.y = 0.67
        pals.forEach((m, i) => {
          const w = waves[i], nibble = hold(t, 0.4 + i * 0.65, 0.6 + i * 0.65, 0.75 + i * 0.65, 0.95 + i * 0.65); m.g.position.y = 0.07 + 0.2 * hop(t, TOOT, TOOT + 0.32) + 0.04 * Math.abs(Math.sin(t * 10 + i)) * cheer; m.cap.visible = pile > 0.02 && t < TOOT; m.cap.scale.setScalar(Math.max(0.01, pile)); m.g.rotation.x = 0.13 * hold(t, STOP + 0.3, STOP + 0.55, STILL - 0.1, STILL + 0.2); m.g.rotation.y = (i ? -1 : 1) * -0.55 * look
          m.head.rotation.set(-0.05 + 0.03 * Math.sin(t * 2 + i), (i ? 1 : -1) * 0.3 * hold(t, STILL + 0.1, STILL + 0.2, TURN - 0.1, TURN) + (i ? 1.75 : -1.0) * look * (i ? 1 : -1) * (i ? 1 : 1.5), 0.12 * hold(t, STOP + 0.4, STOP + 0.6, WAVE, WAVE + 0.2) * (i ? -1 : 1)); m.armL.scale.setScalar(1); m.armR.scale.setScalar(1)
          const up = Math.max(w, cheer), outer = i ? m.armR : m.armL, inner = i ? m.armL : m.armR, s = i ? 1 : -1; outer.rotation.set(-0.7 * (1 - up) - 1.4 * shock, 0, s * (0.15 + 2.55 * up + 0.32 * Math.sin(t * 13) * up)); if (nibble > 0.05) grip(inner, V(-s * 0.05, lerp(0.22, 0.39, nibble), lerp(0.17, 0.12, nibble))); else inner.rotation.set(-1.0 - 0.5 * point * (i ? 1 : 0.2) - 0.9 * shock, 0, s * 0.35 * (1 - point))
        }); bowl.position.y = 0.27 + 0.25 * hop(t, TOOT, TOOT + 0.4); bowl.rotation.z = 0.5 * boing(t, TOOT, 16, 4)
        // The programme.
        const live = t > STOP - 0.75; rails.visible = !live; them.visible = live; heath.visible = winter < 0.4; snow.visible = winter >= 0.4; ties.forEach((g, i) => { const k = ((i / 8 + (t < STOP ? t * 1.4 : 0)) % 1) ** 2.2, w = lerp(0.03, 0.44, k); g.position.y = lerp(0.245, 0.012, k); g.scale.set(w, lerp(0.004, 0.03, k), 1) })
        const near = 1 - (1 - part(t, STOP - 0.75, STOP + 0.05)) ** 2; them.scale.set(lerp(0.35, 1.12, near), lerp(0.35, 1.12, near), 1); them.position.y = lerp(0.14, 0, near)
        dolls.forEach(({ arm, front, hat }, i) => { const up = Math.max(waves[i], cheer), s = i ? 1 : -1; arm.rotation.z = -s * lerp(2.6, 0.35 + 0.3 * Math.sin(t * 13), up); front.visible = look > 0.5; hat.visible = t < TOOT })
      },
    }
  },
})
