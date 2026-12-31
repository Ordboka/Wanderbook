import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale } from '@/engine/party'
import { V, away, beat, chord, crowd, follow } from '@/engine/stagecraft'
import { LOCKS, SEA, UP } from '../land'
import { WIDE, clear, county, repaint, sheet } from '../stage'

export const title = 'One gate at a time, please'

export default defineFinale({
  text: 'When the canal reached all the way to Dalen in 1892, guidebooks in Europe called it the eighth wonder of the world. The trick is patience: one gate, one room, one boat at a time. It has been tried the other way only here.',
  source: 'https://no.wikipedia.org/wiki/Telemarkskanalen',

  // The lock-keeper is tired of opening one gate at a time. He opens them all. Victoria, who needs most of a day for the whole canal, goes down the stairs like a sledge, and the water has to go somewhere: it wells up in the middle of the county, in all the letters at once.
  // Whoever lived there floats now, on whatever was at hand. The passengers have never had so much fun, and they know what they want.
  show(stage) {
    const { kit, root, sound, sparks, target } = stage; clear(stage, [-8, -2, 10, 9.5]); away(root, target('locks'))
    const OPEN = 1.75, GO = 2.35, JUMP = 3.75, SPLASH = 4.75, RISE = 4.95, FULL = 5.75, SEE = 7.3, COW = 10.1, AGAIN = 12.6, FAR = 15.1, END = 18
    const land = county(stage), name = sheet(stage, land), { x: X, z: Z, turn, scale: S, room: CW, rooms: N } = LOCKS, CD = 0.95, blue = '#4f9fc0', long = CW * N
    land.aside((x, z) => (name.near(x, z) < 0.42 ? 1 : -1))

    // ---------- the water that comes up everywhere ----------
    const u = { ink: name.ink, flood: { value: 0 }, tick: { value: 0 } }, FLOOD = `float d=name(w),r=.118*flood+.02*sin(w.x*3.1+w.z*2.3+tick*1.7)*flood*(1.-flood),in1=(1.-smoothstep(r-.008,r+.006,d))*step(.01,flood),rim=(1.-smoothstep(r+.012,r+.03,d))*step(.01,flood)*(1.-in1);
      float wave=ns(w.xz*vec2(2.6,5.)+vec2(tick*.5,-tick*.35)),foam=in1*smoothstep(r-.034,r-.01,d+.018*(wave-.5));`
    repaint(stage, land, 'telemark lock', u, {
      head: `uniform float flood,tick;${name.glsl}`, shape: 'if(home.w==1.)w.y-=1.7*smoothstep(0.,.5,flood);',
      color: `${FLOOD}c=mix(c,vec3(.52,.44,.24),rim*.9);c=mix(c,mix(vec3(.02,.19,.42),vec3(.10,.44,.62),wave),in1);c=mix(c,vec3(.86,.96,1.),foam*.85);glow=in1*(vec3(.02,.09,.14)+vec3(.55,.7,.75)*smoothstep(.8,.92,wave));`,
      water: `${FLOOD}c=mix(c,vec3(.55,.8,.9),rim);c=mix(c,mix(vec3(.02,.19,.42),vec3(.10,.44,.62),wave),in1);c=mix(c,vec3(.86,.96,1.),foam*.85);glow=in1*(vec3(.02,.09,.14)+vec3(.55,.7,.75)*smoothstep(.8,.92,wave));`,
    })
    const spots = name.spots(0.24), white = new T.MeshStandardMaterial({ color: '#f2fbff', roughness: 0.6 }), froth = crowd(root, new T.IcosahedronGeometry(1, 0), spots.length * 2, white), rapid = crowd(root, new T.IcosahedronGeometry(1, 0), 150, white)

    // ---------- the stairs, with all the gates that he can reach ----------
    const base = kit.live(root, X, 0, Z); base.rotation.y = turn; base.scale.setScalar(S); base.updateMatrix(); const lev = Array.from({ length: N + 1 }, (_, i) => lerp(SEA, UP + 0.02, i / N) / S), out = (x: number, y: number, z = 0) => V(x, y, z).applyMatrix4(base.matrix)
    const basins = Array.from({ length: N }, (_, i) => { const w = kit.live(base, CW * (i + 0.5), 0, 0); kit.box(w, blue, CW - 0.02, 1, CD - 0.02); return w })
    const gates = Array.from({ length: N + 1 }, (_, i) => [-1, 1].map((q) => { const g = kit.live(base, CW * i, 0, (q * CD) / 2), h = lev[Math.min(N, i + 1)] + 0.05; kit.box(g, '#5b3f2c', 0.07, h, CD / 2 + 0.03, 0, 0, -q * (CD / 4 + 0.01)); kit.box(g, '#e2b04a', 0.09, 0.05, CD / 2 + 0.03, 0, h, -q * (CD / 4 + 0.01)); return { g, q, i } }))
    const ship = kit.live(root), hull = kit.boat(ship, 0, 0, { color: '#f7f4ec', len: 0.95, cabin: '#f7f4ec' }); kit.box(hull, '#c98a4a', 0.68, 0.03, 0.25, -0.08, 0.105, 0); kit.disk(hull, '#e2b04a', 0.052, 0.3, -0.12, 0.24, 0); kit.disk(hull, '#2b2430', 0.055, 0.065, -0.12, 0.5, 0); { const f = kit.flag(hull, -0.44, 0.05, 0, { h: 0.4 }); f.scale.setScalar(0.75); f.rotation.y = Math.PI }
    const captain = kit.person(hull, 0.2, 0.12, 0, { coat: '#24304a', hat: '#ffffff', size: 0.72, turn: Math.PI / 2 }), guests = Array.from({ length: 6 }, (_, i) => kit.person(hull, [0.08, 0.06, -0.24, -0.26, -0.36, 0.33][i], 0.11, [0.1, -0.1, 0.09, -0.1, 0.02, 0.02][i], { coat: ['#e2453a', '#ffd24a', '#5fa85a', '#e87fa3', '#7a5fa8', '#ff9a3c'][i], hair: ['#d9d2c4', '#6d4630', '#e0b04a', '#d9d2c4', '#3a2f2a', '#a8743f'][i], size: 0.6, turn: Math.PI / 2 }))
    const board = kit.live(hull, 0, 0.55, 0.1); for (const s of [-1, 1]) kit.rod(board, '#c98a4a', [s * 0.25, -0.35, -0.24], [s * 0.25, 0.1, -0.01], 0.012); kit.sign(board, 'AGAIN!', 0.24, 0, 0.08, 0.01)
    const keeper = kit.person(root, 0, 0, 0, { coat: '#d8573c', hat: '#24304a', size: 0.66 }), KX = 1.32 * CW, wall = out(KX, lev[2] + 0.125, CD / 2 + 0.1), lever = kit.live(root, wall.x + 0.17, wall.y, wall.z + 0.02); kit.box(lever, '#5a5f6b', 0.12, 0.05, 0.1); const stick = kit.live(lever, 0, 0.04, 0); kit.rod(stick, '#c9d0d8', [0, 0, 0], [0, 0.27, 0], 0.014); kit.ball(stick, '#e2453a', 0.035, 0, 0.29, 0)

    // ---------- what floats ----------
    const on = (letter: number, k: number, up = 0.03) => { const l = spots.filter((s) => s.letter === letter), s = l[Math.min(l.length - 1, Math.floor(k * l.length))]; return name.put(s.x, s.y, up) }
    const tub = (g: T.Object3D) => { kit.disk(g, '#c98a4a', 0.2, 0.15, 0, -0.03, 0, 0.24, 14); kit.ring(g, '#7c8794', 0.226, 0.012, 0, 0.07, 0).rotation.x = Math.PI / 2; kit.disk(g, '#8a5a36', 0.2, 0.01, 0, 0.09, 0) }, crew: ReturnType<typeof kit.person>[] = [], someone = (g: T.Object3D, y: number, o: Parameters<typeof kit.person>[4], x = 0) => { const p = kit.person(g, x, y, 0.02, o); crew.push(p); return p }
    const afloat = ([
      [0, 0.75, (g) => { tub(g); someone(g, 0.03, { coat: '#5fa85a', hair: '#d9d2c4', size: 0.9 }); kit.rod(g, '#e6d3a4', [0.16, 0.42, 0.1], [0.38, 0.02, 0.2], 0.014); kit.ball(g, '#e6d3a4', 0.05, 0.39, 0, 0.2, 0.09, 0.02) }],
      // He slept for thirteen days, and this is not going to wake him.
      [1, 0.3, (g) => { const w = '#a8683c'; kit.box(g, w, 0.72, 0.1, 0.38, 0, 0, 0); kit.box(g, w, 0.05, 0.34, 0.4, -0.35, 0, 0); kit.box(g, w, 0.05, 0.24, 0.4, 0.35, 0, 0); kit.box(g, '#ffffff', 0.18, 0.07, 0.3, -0.23, 0.1, 0); kit.ball(g, '#3f6fa8', 0.29, 0.08, 0.1, 0, 0.11, 0.19); kit.ball(g, '#f0c09a', 0.085, -0.22, 0.2, 0); kit.cone(g, '#c8372d', 0.085, 0.22, -0.28, 0.23, 0, 10).rotation.z = 1.1; kit.ball(g, '#ffffff', 0.035, -0.46, 0.33, 0) }],
      [2, 0.9, (g) => { kit.boat(g, 0, 0, { color: '#c8372d', len: 0.7, cabin: '' }); someone(g, 0.06, { coat: '#e9b23b', hat: '#24304a', size: 0.85 }); const d = kit.live(g, -0.2, 0.1, 0); kit.ball(d, '#8a5a36', 0.07, 0, 0.05, 0, 0.06, 0.05); kit.ball(d, '#8a5a36', 0.045, -0.07, 0.11, 0) }],
      [3, 0.62, (g) => { kit.box(g, '#8a5a36', 0.62, 0.07, 0.34, 0, -0.01, 0); kit.box(g, '#a87b4f', 0.62, 0.03, 0.04, 0, 0.24, 0.16); for (const x of [-0.28, 0, 0.28]) kit.box(g, '#a87b4f', 0.03, 0.24, 0.03, x, 0.04, 0.16); for (let i = 0; i < 3; i++) { const x = -0.19 + i * 0.19; kit.ball(g, i === 1 ? '#4a4048' : '#fbf6ea', 0.11, x, 0.17, -0.02, 0.09, 0.09); kit.ball(g, '#4a4048', 0.045, x + 0.05, 0.22, 0.08) } }],
      [4, 0.42, (g) => { tub(g); someone(g, 0.03, { coat: '#7a5fa8', hair: '#e0b04a', size: 0.9 }); kit.rod(g, '#5b5348', [0, 0.52, 0], [0, 0.86, 0], 0.012); kit.lathe(g, '#e2453a', [[0, 0.2], [0.12, 0.17], [0.24, 0.05], [0.28, 0]], 0, 0.68, 0, 12) }],
      [6, 0.16, (g) => { kit.box(g, '#6d4630', 0.6, 0.2, 0.24, 0, -0.05, 0); kit.box(g, '#6d4630', 0.6, 0.3, 0.06, 0, 0.1, -0.11); for (const x of [-0.29, 0.29]) kit.box(g, '#7d5238', 0.07, 0.3, 0.26, x, -0.02, 0); someone(g, 0.12, { coat: '#4f7fa8', hair: '#a8743f', size: 0.85 }, -0.12); someone(g, 0.12, { coat: '#e87fa3', hair: '#d9d2c4', size: 0.85 }, 0.12) }],
    ] as [number, number, (g: T.Object3D) => void][]).map(([letter, k, build], i) => { const g = kit.live(root), at = on(letter, k); build(g); return { g, at, i, up: FULL + 0.12 * ((i * 5) % 6), turn: 0.35 * Math.sin(i * 2.3) } })
    // Every A has an island in it. Somebody was standing there.
    const As = spots.filter((s) => s.letter === 5), top = As.reduce((a, b) => (b.y > a.y ? b : a)), foot = As.reduce((a, b) => (b.y < a.y ? b : a)), isle = name.put(top.x, lerp(foot.y, top.y, 0.5), 0), cow = kit.live(root, isle.x, isle.y, isle.z), head = kit.live(cow, 0.17, 0.27, 0.05); { const hide = '#a4522d'; kit.ball(cow, hide, 0.19, 0, 0.21, 0, 0.115, 0.115); kit.ball(cow, '#f6efe2', 0.15, -0.01, 0.262, 0, 0.075, 0.075); for (const x of [-0.12, 0.12]) for (const z of [-0.06, 0.06]) kit.rod(cow, hide, [x, 0.18, z], [x, 0, z], 0.026); kit.ball(cow, '#f0a9a0', 0.05, -0.05, 0.12, 0, 0.035, 0.045); kit.ball(head, hide, 0.07, 0.02, 0, 0, 0.065, 0.06); kit.ball(head, '#f0a9a0', 0.045, 0.075, -0.025, 0.01, 0.038, 0.042); for (const s of [-1, 1]) { kit.ball(head, '#ffffff', 0.02, 0.045, 0.035, 0.012 + s * 0.04); kit.ball(head, '#241d2b', 0.012, 0.058, 0.038, 0.014 + s * 0.045); kit.cone(head, '#efe2c0', 0.014, 0.07, 0.0, 0.05, s * 0.04, 6).rotation.x = s * 0.5 } }

    // ---------- the fastest trip in the history of the canal ----------
    const DIP = 0.02, TOP = long + 0.35, step = (x: number) => { const i = Math.min(N, Math.max(0, Math.floor(x / CW) + 1)), a = lev[i], k = x / CW - Math.floor(x / CW); return x > long ? lev[N] : x < 0 ? lev[0] : lerp(lev[Math.max(0, i - 1)], a, ramp(k, 0, 0.45)) }, slide = (t: number) => TOP - (TOP + 0.25) * part(t, GO, JUMP) ** 1.7
    const lip = out(-0.25, step(0) + 0.35), sea = V(X + 1.15, SEA, Z + 0.95), Ls = spots.filter((s) => s.letter === 7), stem = Ls.slice(0, 9).map((s) => name.put(s.x, s.y, 0.03)), p = V(), q = V(), id = new T.Quaternion(), jump = (a: T.Vector3, b: T.Vector3, k: number, h: number, o: T.Vector3) => { o.lerpVectors(a, b, k); o.y += h * hop(k, 0, 1); return o }
    const rest = stem[5], where = (t: number, o = V()) => (t < JUMP ? out(slide(t), step(slide(t)) - DIP + 0.12 * Math.abs(Math.sin(slide(t) * 4.8)) * part(t, GO, GO + 0.5), 0) : t < SPLASH ? jump(lip, sea, part(t, JUMP, SPLASH), 1.1, o) : jump(sea, rest, part(t, SPLASH, FULL + 0.15), 3.2, o)).clone()
    const spray = (v: T.Vector3, n: number, up: number) => sparks.burst([v.x, v.y + 0.05, v.z], { n, colors: ['#ffffff', '#cfeaf4', '#8fc8dc'], up, speed: 1.4, size: 0.05 }), start = out(TOP - 1.5, 0.75), cowAt: [number, number, number] = [isle.x, isle.y + 0.2, isle.z]
    // A gallop for a boat that has never been in a hurry.
    const RIFF = ['62:.5 66:.5 69:.5 74:.5 69:.5 66:.5', '64:.5 67:.5 71:.5 76:.5 71:.5 67:.5', '66:.5 69:.5 74:.5 78:.5 74:.5 69:.5', '69:.5 73:.5 76:.5 81:.5 79:.5 76:.5'], BASS = [38, 43, 38, 45], BAR = 0.72, waltz = (from: number, bars: number) => beat(from, BAR, bars, (i) => { sound.tune(RIFF[i % 4], { bpm: 180 / BAR, voice: i % 8 > 3 ? 'brass' : 'glass', vol: 0.1 }); sound.note(BASS[i % 4], { voice: 'wood', dur: 0.2, vol: 0.24 }); for (const k of [1, 2]) sound.note(BASS[i % 4] + 19 + k * 2, { voice: 'organ', dur: 0.16, vol: 0.06, delay: (k * BAR) / 3 }) })
    return {
      seconds: END,
      cues: [
        [0.1, () => { sound.note(57, { voice: 'brass', dur: 0.4, vol: 0.12 }); sound.note(64, { voice: 'brass', dur: 0.4, vol: 0.1 }) }], [0.75, () => { sound.note(57, { voice: 'brass', dur: 0.7, vol: 0.13 }); sound.note(64, { voice: 'brass', dur: 0.7, vol: 0.11 }) }],
        [OPEN, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.3 }); sound.glide(180, 90, { dur: 0.35, type: 'sawtooth', vol: 0.06 }) }], ...beat(OPEN + 0.12, 0.11, 4, (i) => { sound.note(36 + i * 3, { voice: 'wood', dur: 0.25, vol: 0.34 }) }), [OPEN + 0.25, () => { sound.hiss({ from: 300, to: 2400, dur: 2.2, vol: 0.24 }); sound.glide(70, 45, { dur: 2, type: 'sawtooth', vol: 0.05 }) }],
        [GO, () => sound.glide(320, 1250, { dur: JUMP - GO, vol: 0.07 })], ...beat(GO + 0.55, 0.3, 3, (i) => sound.note(45 + i * 4, { voice: 'wood', dur: 0.1, vol: 0.28 })), [JUMP, () => { sound.glide(1250, 420, { dur: 1, vol: 0.07 }); [74, 78, 81].forEach((n, i) => sound.glide(440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 72) / 12), { dur: 0.7, vol: 0.035, delay: i * 0.05, type: 'triangle' })) }],
        [SPLASH, () => { sound.note(31, { voice: 'wood', dur: 0.6, vol: 0.45 }); sound.hiss({ from: 2400, to: 220, dur: 1.4, vol: 0.3 }); spray(sea, 70, 3) }], [RISE, () => { sound.glide(90, 620, { dur: FULL - RISE, vol: 0.12, type: 'triangle' }); sound.hiss({ from: 260, to: 1700, dur: 1, vol: 0.22 }) }],
        [FULL - 0.05, () => { [38, 50, 57, 62, 66, 69, 74].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.3, vol: 0.06 })); spots.forEach((s, i) => i % 6 === 0 && spray(s.p, 4, 1.5)) }], [FULL + 0.15, () => { spray(rest, 36, 1.8); sound.note(35, { voice: 'wood', dur: 0.4, vol: 0.35 }) }],
        ...waltz(FULL + 0.9, 9), ...afloat.map(({ up, i }): [number, () => void] => [up, () => sound.note(62 + [0, 4, 7, 12, 16, 19][i], { voice: 'wood', dur: 0.12, vol: 0.15 })]),
        [COW + 0.5, () => { sound.glide(170, 235, { dur: 0.35, type: 'sawtooth', vol: 0.06 }); sound.glide(235, 150, { dur: 0.75, type: 'sawtooth', vol: 0.06, delay: 0.34 }) }], [AGAIN, () => { sound.tune('69:.5 74:.5 78:.5 81:1.5', { bpm: 220, voice: 'brass', vol: 0.1 }) }], [AGAIN + 0.55, () => { for (const n of [57, 64]) sound.note(n, { voice: 'brass', dur: 0.8, vol: 0.12 }) }],
        chord(sound, FAR + 0.8, [38, 50, 57, 62, 66, 74], { dur: 1.7 }), [END - 0.3, () => { sound.note(40, { voice: 'wood', dur: 0.2, vol: 0.3 }) }],
      ],
      shots: [
        { at: 0, turn: 8, pitch: 33, near: 0.068, target: [start.x, start.y, start.z] }, { at: OPEN, turn: 6, pitch: 34, near: 0.066, target: [start.x, start.y, start.z] },
        ...follow((t) => where(t).setY(lerp(0.6, where(t).y, 0.4)), GO, SPLASH - 0.2, (t) => ({ turn: lerp(6, -4, ramp(t, GO, SPLASH)), pitch: lerp(35, 40, ramp(t, GO, SPLASH)), near: lerp(0.072, 0.14, ramp(t, GO + 0.4, JUMP)) }), 0.2),
        { at: SPLASH + 0.15, turn: 0, pitch: 46, near: 0.3, target: [2.6, 0.3, 4.4] }, { at: FULL + 0.1, ...WIDE }, { at: SEE, ...WIDE }, { at: SEE + 1, turn: 3, pitch: 36, near: 0.17, target: [-3.6, 0.6, 2.8] }, { at: COW - 0.7, turn: -3, pitch: 35, near: 0.17, target: [0.4, 0.6, 2.8] },
        { at: COW + 0.3, turn: -4, pitch: 30, near: 0.06, target: cowAt }, { at: COW + 1.4, turn: -4, pitch: 30, near: 0.06, target: cowAt }, { at: AGAIN - 0.1, turn: 2, pitch: 32, near: 0.07, target: [rest.x, rest.y + 0.3, rest.z] }, { at: FAR - 0.6, turn: 2, pitch: 32, near: 0.066, target: [rest.x, rest.y + 0.3, rest.z] }, { at: FAR + 0.8, ...WIDE }, { at: END, ...WIDE, near: 0.4 },
      ],
      light: (t) => ({ night: 0, sky: ['#5fa5da', '#f3f3dc'], sun: '#fff1cf', much: 0.6 * hold(t, 0, 0.7, END - 0.4, END + 0.3) }),
      play(t) {
        u.tick.value = t; u.flood.value = pop(part(t, RISE, FULL)) * (1 - ramp(t, END - 0.4, END))
        spots.forEach((s, i) => { for (const e of [0, 1]) { const a = RISE + 0.55 * dice(i, 3 + e), k = part(t, a, a + 0.8 + 0.5 * dice(i, 5 + e)); p.copy(s.p); p.x += (dice(i, 8 + e) - 0.5) * 0.36; p.z += (dice(i, 10 + e) - 0.5) * 0.36; p.y += 0.05 + (0.3 + 1.1 * e * dice(i, 7)) * hop(k, 0, 1); froth.put(i * 2 + e, p, id, k > 0 && k < 1 ? 0.16 * (0.6 + 0.6 * dice(i, 12 + e)) * Math.min(1, k * 7) * (1 - k) ** 0.8 : 0) } }); froth.send()

        // All of them.
        const pull = ramp(t, OPEN - 0.12, OPEN + 0.08), calm = ramp(t, SEE, SEE + 0.6); gates.forEach((two) => two.forEach(({ g, q, i }) => (g.rotation.y = q * (0.14 + 1.36 * pop(part(t, OPEN + 0.1 + (N - i) * 0.11, OPEN + 0.4 + (N - i) * 0.11)) + 0.1 * boing(t, OPEN + 0.3 + (N - i) * 0.11, 22, 4)))))
        basins.forEach((w, i) => (w.scale.y = lerp(lerp(lev[i], lev[i + 1], 0.5) , lev[i + 1], 0.5 * (1 - calm)) + 0.05 * Math.sin(t * 9 + i * 2) * (1 - calm) * pull))
        for (let i = 0; i < 150; i++) { const k = (t * (1.1 + 0.5 * dice(i, 1)) + dice(i, 2)) % 1, x = lerp(long + 0.1, -0.7, k), on2 = hold(t, OPEN + 0.3 + 0.5 * k, OPEN + 0.5 + 0.5 * k, SEE - 1, SEE); p.copy(out(x, step(x) + 0.03 + 0.12 * dice(i, 4) * Math.abs(Math.sin(k * 21)), (dice(i, 3) - 0.5) * CD * 0.8)); rapid.put(i, p, id, on2 * 0.055 * (0.5 + dice(i, 5))) } rapid.send()

        where(t, p).toArray(); p.copy(where(t)); q.copy(where(t + 0.03)); const flown = t >= JUMP && t < FULL + 0.15, sit = t >= FULL + 0.15, dir = Math.atan2(-(q.z - p.z), q.x - p.x), tilt = Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z) || 1), spin = part(t, SPLASH, FULL + 0.15)
        ship.position.copy(p); ship.scale.setScalar(S * lerp(1.05, 1.5, ramp(t, JUMP, FULL))); const slow = t < GO; ship.rotation.set(sit ? 0.07 * Math.sin(t * 2.4) + 0.5 * boing(t, FULL + 0.15, 9, 2) : 0, slow || !flown ? (sit ? -0.12 + 0.06 * Math.sin(t * 1.3) : turn + Math.PI) : spin ? lerp(dir, -0.12 + Math.PI * 2, spin) : dir, slow || sit ? 0 : spin ? 0.7 * Math.cos(spin * Math.PI) : tilt * 0.8, 'YXZ'); if (sit) ship.position.y += 0.03 * Math.sin(t * 2.1) + 0.1 * boing(t, FULL + 0.15, 10, 3)
        const whee = hold(t, GO + 0.15, GO + 0.4, FULL + 0.4, FULL + 0.9), yes = hold(t, AGAIN, AGAIN + 0.25, END, END + 1); guests.forEach((g, i) => { const up = Math.max(whee, yes); g.armL.rotation.z = -2.6 * up + 0.25 * Math.sin(t * 13 + i) * up; g.armR.rotation.z = 2.6 * up + 0.25 * Math.sin(t * 12 + i * 2) * up; g.g.rotation.y = sit ? lerp(Math.PI / 2, 0.12, ramp(t, FULL + 0.5, FULL + 0.9)) : Math.PI / 2; g.g.position.y = 0.11 + 0.06 * yes * Math.abs(Math.sin(t * 9 + i)) + 0.05 * whee * (flown ? 1 : 0) }); captain.g.rotation.y = sit ? 0.3 : Math.PI / 2; captain.armL.rotation.x = captain.armR.rotation.x = -1.3 * hold(t, GO, GO + 0.2, FULL, FULL + 0.5); captain.head.rotation.y = 0.6 * Math.sin(t * 5) * hold(t, FULL + 0.5, FULL + 0.8, SEE + 1, SEE + 2)
        board.visible = t > AGAIN - 0.02; board.scale.setScalar(Math.max(0.01, pop(part(t, AGAIN, AGAIN + 0.3)))); board.rotation.y = 0.12; board.rotation.z = 0.08 * Math.sin(t * 7)

        // He has not regretted it for a second.
        const reach = hold(t, OPEN - 0.55, OPEN - 0.25, OPEN + 0.25, OPEN + 0.6), last = ramp(t, END - 0.7, END - 0.4); keeper.g.position.copy(wall); keeper.g.position.y += 0.06 * hop(t, OPEN - 0.2, OPEN + 0.05); keeper.g.rotation.y = lerp(0.2, 1.3, Math.max(reach, last)); keeper.armL.rotation.x = keeper.armR.rotation.x = -1.7 * Math.max(reach, last) + 0.5 * pull * reach; keeper.head.rotation.x = 0.35 * hold(t, 0.3, 0.5, 1, 1.2); keeper.head.rotation.y = -0.6 * hold(t, 0.3, 0.5, 1, 1.2); stick.rotation.z = lerp(0.55, -0.75, pull) + 0.12 * boing(t, OPEN + 0.08, 25, 5)

        afloat.forEach(({ g, at, i, up, turn: a }) => { const k = part(t, up, up + 0.35); g.visible = k > 0 && t < END - 0.2; g.scale.setScalar(Math.max(0.01, 1.05 * pop(k))); g.position.copy(at); g.position.x += 0.1 * Math.sin(t * 0.7 + i); g.position.y += 0.035 * Math.sin(t * 2 + i * 1.7) + 0.5 * hop(k, 0, 1); g.rotation.set(0.07 * Math.sin(t * 1.7 + i), a + 0.2 * Math.sin(t * 0.6 + i * 2), 0.07 * Math.sin(t * 2.1 + i)) })
        crew.forEach((c, i) => { const w = i % 2 ? hold(t, SEE + 0.2, SEE + 0.6, 40, 41) : 0; c.armR.rotation.z = 2.5 * w + 0.35 * Math.sin(t * 8 + i) * w; c.armL.rotation.x = i === 0 ? -1.2 + 0.5 * Math.sin(t * 3) : 0; c.armR.rotation.x = i === 0 ? -1.2 + 0.5 * Math.sin(t * 3) : 0; c.head.rotation.y = 0.5 * Math.sin(t * 1.1 + i * 2) })
        cow.visible = t > RISE; cow.scale.setScalar(Math.max(0.01, 0.85 * ramp(t, RISE, RISE + 0.3))); cow.rotation.y = -0.55; cow.position.y = isle.y + 0.15 * hop(t, FULL - 0.1, FULL + 0.2); head.rotation.set(0, 0.7 * hold(t, COW - 0.4, COW - 0.1, COW + 0.15, COW + 0.35) - 0.7 * hold(t, COW + 0.95, COW + 1.1, COW + 1.4, COW + 1.6), 0.35 * hold(t, COW + 0.45, COW + 0.6, COW + 1, COW + 1.1))
      },
    }
  },
})
