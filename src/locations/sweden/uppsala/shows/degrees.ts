import * as T from 'three'
import { dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { ink } from '@/engine/landscape'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, beat, chord, crowd, onLand, pen } from '@/engine/stagecraft'
import { ground } from '../ground'
import { NAME, UP, county, gent, quiet, reachOf } from '../stage'

export const title = 'Which way up is a hundred?'
const MID: [number, number] = [-1.3, -0.5], WIDE = 14

export default defineFinale({
  text: 'On Anders Celsius’s own thermometer water boiled at 0 degrees and froze at 100. Today it is the other way round. He wanted the weather in Uppsala to be written down for all time, and began in 1722. It is one of the longest series of temperatures in the world.',
  source: 'https://www.uu.se/en/about-uu/history/anders-celsius',

  // Celsius turns his scale to 100, and the whole county freezes. His colleague had expected something else, and hauls it back degree by degree, until the name has thawed. Then the rope slips. From now on the county has the weather of whoever pulls hardest, and in the end the scale is stuck in the middle: winter in the west, spring in the east.
  show(stage) {
    const { kit, root, sound } = stage, land = ground(), COLD = 1.7, HAUL = 5, WROTE = 10.3, SLIP = 11.4, BACK = 13.1, STUCK = 15, END = 19.4
    const sheet = onLand(stage, NAME, land.floor, { at: MID, wide: WIDE }), line = pen(sheet.strokes, 0.02), page = ink(sheet.strokes, line.starts, sheet.wide, 1), S = sheet.size, near = reachOf(sheet.strokes, sheet.put, 0.6)
    const m = land.spot('mounds'), hill = (x: number, z: number, h: number) => V(m.x + x, m.y + h + 0.012, m.z + z), LEFT = hill(-0.62, -0.1, 0.23), TOP = hill(-0.02, -0.28, 0.25), RIGHT = hill(0.58, -0.44, 0.24)
        // Professor Rudbeck and his books have the day off.
    for (const o of stage.target('mounds').children) if (o.userData.live) away(root, o)
    quiet(stage, (x, z) => near(x, z) < 0.6 || Math.hypot(x - TOP.x, z - TOP.z) < 1.8)

    // ---------- the weather: from what, to what, and how far it has come from the mounds ----------
    const from = { value: 0 }, to = { value: 0 }, front = { value: 0 }, far = { value: -1 }
    const u = county(stage, 'degrees', { page: { value: page.map }, from, to, front, far }, {
      head: `const vec3 SNOW=vec3(.86,.91,.97);
        float cold(vec2 p){float n=nn(p*.8),k=smoothstep(0.,1.6,front-distance(p,vec2(${TOP.x.toFixed(2)},${TOP.z.toFixed(2)}))-2.*n);return mix(from,to<0.?1.-smoothstep(-.35,.35,p.x-(${TOP.x.toFixed(2)})+.9*(n-.5)):to,k);}
        float name(vec2 p){vec2 q=${page.uv(`(p.x-(${MID[0].toFixed(3)}))/${S.toFixed(4)}`, `(${MID[1].toFixed(3)}-p.y)/${S.toFixed(4)}`)};if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;vec2 k=texture2D(page,q).rg;return (1.-smoothstep(.092,.108,k.r+.03*(nn(p*7.)-.5)))*step(k.g,far);}`,
      ground: 'float s=cold(w.xz),n=name(w.xz);c=mix(c,vec3(.13,.42,.06)*(.85+.4*nn(w.xz*5.)),n*s);c=mix(c,SNOW*(.93+.1*nn(w.xz*2.)),mix(s,1.-s,n));',
      thing: 'float s=cold(w.xz),n=name(w.xz);c=mix(c,SNOW,s*smoothstep(.3,.62,up)*(vKind>1.5?.8:.96));',
      top: 'c=mix(c,SNOW,cold(w.xz)*smoothstep(.6,.85,up)*.9);',
      water: 'float s=cold(w.xz),n=name(w.xz);c=mix(c,mix(vec3(.42,.62,.80),vec3(.74,.86,.95),smoothstep(.35,.65,nn(w.xz*1.3)*.6+nn(w.xz*4.)*.4)),mix(s,1.-s,n));',
    }, (x, z) => (Math.min(near(x, z), near(x, z - 0.2), near(x, z - 0.38) + 0.1) < 0.36 ? 2.6 + 0.9 * dice(x, z) : -1))
    // Everything that happened, in order: when, how cold it gets, and how long that takes.
    const TURNS: [at: number, cold: number, long: number][] = [[COLD + 0.55, 1, 2.2], [SLIP + 0.3, 0, 1.2], [BACK + 0.4, 1, 1.2], [STUCK, -1, 1.3]]

    // ---------- the scale on the middle mound, a rope to either side, and two learned men ----------
    const post = kit.live(root), wheel = kit.live(post, 0, 0.66, 0.03), ARM = 0.3; post.position.copy(TOP); kit.box(post, '#7a5638', 0.05, 0.72, 0.05, 0, -0.03, -0.02); kit.box(wheel, '#b98a58', 0.06, ARM * 2, 0.03, 0, -ARM, 0); kit.disk(wheel, '#d9a83e', 0.035, 0.05, 0, 0, 0.01, 0.035, 12).rotation.x = Math.PI / 2
    const plates = ([['0°', ARM, '#ffe3da', '#c23b2a'], ['100°', -ARM, '#dcebfa', '#1f4f9a']] as const).map(([word, y, bg, tint]) => { const p = kit.live(wheel, 0, y, 0.03), d = kit.disk(p, tint, 0.17, 0.02, 0, 0, 0, 0.17, 26), f = kit.disk(p, bg, 0.15, 0.01, 0, 0, 0.016, 0.15, 26); d.rotation.x = f.rotation.x = Math.PI / 2; kit.sign(p, word, word.length > 2 ? 0.115 : 0.18, 0, 0, 0.03, { bg, ink: tint }); return p })
    const men = [gent(kit, root, '#2f5fa8', '#e2b04a', '#1d2230'), gent(kit, root, '#8a3f4e', '#f4efe3', '#3a2f2a')], SIZE = 0.92; men.forEach(({ m: g }) => g.scale.setScalar(SIZE))
    const ropes = [0, 1].map(() => { const o = kit.live(root); kit.disk(o, '#d9c08a', 0.011, 1, 0, 0, 0, 0.011, 6); return o }), flakes = crowd(root, new T.OctahedronGeometry(0.028, 0), 420, new T.MeshBasicMaterial({ color: '#ffffff' }))

    const letters = sheet.strokes.reduce<number[]>((a, s, i) => { a[s.letter] = line.starts[i] + s.long + 0.01; return a }, []), CLICK = (WROTE - HAUL) / 7, clicks = letters.map((_, l) => HAUL + 0.25 + l * CLICK)
    /** How far the scale is turned: 0 has the 0 on top, 1 the 100. */
    const turn = (t: number) => { let k = ramp(t, COLD, COLD + 0.7); for (const c of clicks) k -= 0.045 * ramp(t, c - 0.1, c + 0.12); k = lerp(k, 0, ramp(t, SLIP, SLIP + 0.35)); k = lerp(k, 1, ramp(t, BACK, BACK + 0.45)); return lerp(k, 0.5, ramp(t, STUCK - 0.75, STUCK)) + (t > STUCK - 0.75 ? 0.05 * Math.sin(t * 17) * hold(t, STUCK - 0.75, STUCK - 0.4, STUCK, STUCK + 0.5) : 0) }
    const a = V(), b = V(), p = V(), q = new T.Quaternion(), LOOK: [number, number, number] = [TOP.x, TOP.y + 0.42, TOP.z + 0.1], ALL: [number, number, number] = [-1.2, 0, 1.2]
    const thaw = (at: number): Cue => [at, () => { sound.hiss({ from: 700, to: 2300, dur: 1.1, vol: 0.09 }); sound.tune('67:.3 72:.3 76:.3 79:.3 84:1', { bpm: 230, voice: 'glass', vol: 0.09 }) }], freeze = (at: number): Cue => [at, () => { sound.hiss({ from: 2600, to: 500, dur: 1.4, vol: 0.11 }); sound.tune('91:.3 87:.3 84:.3 79:.3 75:1', { bpm: 230, voice: 'glass', vol: 0.08 }) }], creak = (at: number, low = 150): Cue => [at, () => sound.glide(low, low * 1.5, { dur: 0.3, vol: 0.06, type: 'sawtooth' })]
    return {
      seconds: END,
      cues: [
        ...beat(0.2, 0.3, 4, (i) => sound.tune(i % 2 ? '96:.2 99:.3' : '101:.2 98:.3', { bpm: 230, voice: 'glass', vol: 0.03 })), creak(COLD), freeze(COLD + 0.55), chord(sound, COLD + 1.2, [45, 57, 60, 64, 71], { dur: 2.4, vol: 0.04 }),
        // One degree after the other, and a letter for each.
        ...clicks.flatMap((c, l): Cue[] => [creak(c - 0.2, 130 + l * 9), [c, () => { sound.note(50, { voice: 'wood', dur: 0.08, vol: 0.2 }); sound.note([60, 62, 64, 65, 67, 69, 71][l], { voice: 'glass', dur: 1.2, vol: 0.13 }); sound.note([48, 47, 48, 53, 52, 50, 55][l], { voice: 'organ', dur: 0.8, vol: 0.05 }) }]]), chord(sound, WROTE, [48, 55, 60, 64, 72], { dur: 1.2 }),
        [SLIP, () => { sound.glide(300, 1300, { dur: 0.3, vol: 0.08 }); sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.25 }) }], thaw(SLIP + 0.3), [BACK, () => { sound.glide(1100, 260, { dur: 0.35, vol: 0.08 }); sound.note(43, { voice: 'wood', dur: 0.2, vol: 0.25 }) }], freeze(BACK + 0.4),
        ...beat(STUCK - 0.7, 0.16, 5, (i) => sound.glide(140 + 18 * (i % 2), 190, { dur: 0.15, vol: 0.06, type: 'sawtooth' })), [STUCK, () => { sound.note(40, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.tune('63:.5 62:.5 r:.5 63:.5 62:1', { bpm: 190, voice: 'brass', vol: 0.07 }) }], thaw(STUCK + 0.15), [STUCK + 2.2, () => sound.tune('67:.5 72:.5 71:.5 75:.5 72:2', { bpm: 210, voice: 'brass', vol: 0.07 })], chord(sound, STUCK + 3, [48, 55, 60, 63, 64], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: -6, pitch: 20, near: 0.1, target: LOOK }, { at: COLD + 0.3, turn: -6, pitch: 21, near: 0.105, target: LOOK }, { at: COLD + 2.4, turn: -6, pitch: 40, near: 0.44, target: ALL }, { at: 4.3, turn: -6, pitch: 40, near: 0.42, target: ALL },
        { at: HAUL + 0.7, turn: -6, pitch: 31, near: 0.22, target: [-2.2, 0, 2.2] }, { at: WROTE - 1.2, turn: -6, pitch: 44, near: 0.46, target: ALL }, { at: STUCK + 1.1, turn: -6, pitch: 44, near: 0.46, target: ALL }, { at: STUCK + 1.7, turn: -6, pitch: 26, near: 0.13, target: LOOK }, { at: STUCK + 2.3, turn: -6, pitch: 26, near: 0.13, target: LOOK }, { at: END - 1.2, turn: -6, pitch: 44, near: 0.46, target: ALL }, { at: END, turn: -6, pitch: 44, near: 0.46, target: ALL },
      ],
      light: (t) => { const c = part(t, COLD + 0.8, COLD + 2) * (1 - part(t, SLIP + 0.5, SLIP + 1)) + part(t, BACK + 0.6, BACK + 1.1) * (1 - 0.5 * part(t, STUCK, STUCK + 1)); return { night: 0.1 * c, sky: ['#7fa9dc', c > 0.5 ? '#e3ebf6' : '#f2ecd9'], sun: c > 0.5 ? '#e8efff' : '#fff0cc', much: 0.85 * hold(t, 0, 0.8, END - 0.8, END) } },
      play(t) {
        u.clock.value = t; const i = TURNS.findLastIndex(([s]) => s <= t), now = TURNS[i]; from.value = i > 0 ? TURNS[i - 1][1] : 0; to.value = now?.[1] ?? 0; front.value = now ? 27 * part(t, now[0], now[0] + now[2]) ** 1.4 : 0
        far.value = -1; letters.forEach((end, l) => { const k = part(t, clicks[l], clicks[l] + CLICK * 0.85); if (k > 0) far.value = lerp(l ? letters[l - 1] : 0, end, k) })
        // The scale, the ropes, and those who hang on to them.
        const k = turn(t), jerk = (k - turn(t - 0.12)) * 3; wheel.rotation.z = -Math.PI * k; plates.forEach((e) => (e.rotation.z = -wheel.rotation.z))
        const cold = part(t, COLD + 1, COLD + 1.6) * (1 - part(t, SLIP + 0.4, SLIP + 0.9)) + part(t, BACK + 0.5, BACK + 0.9), done = ramp(t, STUCK + 1.3, STUCK + 1.8)
        men.forEach(({ m: g, arms, top }, s) => {
          const side = s ? 1 : -1, mine = s ? hold(t, HAUL - 0.4, HAUL, SLIP, SLIP + 0.3) + hold(t, STUCK - 0.8, STUCK - 0.6, STUCK + 1.2, STUCK + 1.6) : hold(t, COLD - 0.3, COLD, COLD + 0.8, COLD + 1.2) + hold(t, BACK - 0.25, BACK, BACK + 0.6, BACK + 0.8) + hold(t, STUCK - 0.8, STUCK - 0.6, STUCK + 1.2, STUCK + 1.6), pull = s ? hold((t - HAUL + CLICK * 0.4) % CLICK, 0, CLICK * 0.5, CLICK * 0.6, CLICK) * hold(t, HAUL, HAUL + 0.2, WROTE, WROTE + 0.4) : 0, shiver = cold * (s ? 1 - mine : 0.25) * (1 - done)
          const fall = s ? hop(t, SLIP + 0.05, SLIP + 0.5) : hop(t, BACK + 0.35, BACK + 0.7); g.position.copy(s ? RIGHT : LEFT); g.position.x += side * (0.05 * mine + 0.03 * pull) + 0.008 * shiver * Math.sin(t * 47); g.position.y += 0.1 * fall
          g.rotation.set(0, side * -(0.35 + 0.95 * Math.min(1, mine)), side * -(0.22 * mine + 0.16 * pull) * (1 - done), 'YXZ'); arms.forEach((r, j) => { r.rotation.x = lerp(-0.5, -1.55, Math.min(1, mine)) - 0.3 * jerk * (s ? -1 : 1) * mine - 0.5 * shiver; r.rotation.z = (j ? -0.55 : 0.55) * Math.max(shiver, 0.3 * mine) })
          // One is cold and one is warm. They agree about nothing.
          if (done > 0) { g.rotation.y = lerp(g.rotation.y, side * 0.5, done); arms[s ? 1 : 0].rotation.x = lerp(arms[s ? 1 : 0].rotation.x, s ? -2.2 + 0.25 * Math.sin(t * 13) : -1.2, done); if (!s) g.position.x += 0.006 * Math.sin(t * 47) }
          top.position.y = 0.505 + 0.2 * fall; if (s && done > 0) { top.position.set(0.1 * done, 0.505 - 0.12 * done, 0.12 * done); top.rotation.x = 1.2 * done } else top.position.set(0, top.position.y, -0.005), (top.rotation.x = 0)
          // His own end of the scale.
          b.set(0, s ? ARM : -ARM, 0).applyAxisAngle(V(0, 0, 1), wheel.rotation.z).add(post.position); b.y += 0.66; b.x += side * 0.05; a.set(side * -0.02, 0.27, 0.16).applyEuler(g.rotation).multiplyScalar(SIZE).add(g.position); p.subVectors(b, a); ropes[s].position.copy(a); ropes[s].scale.set(1, p.length(), 1); ropes[s].quaternion.setFromUnitVectors(UP, p.normalize())
        })
        const snows = Math.min(1, cold); for (let i = 0; i < flakes.n; i++) { const f = (dice(i, 1) + t * (0.16 + 0.1 * dice(i, 2))) % 1, x = -11 + 20 * dice(i, 3) + 0.3 * Math.sin(t + i); p.set(x, 0.3 + 3 * (1 - f), -6 + 13 * dice(i, 4)); flakes.put(i, p, q, x < TOP.x || t < STUCK + 0.6 ? snows * (0.5 + 0.6 * dice(i, 5)) : 0) } flakes.send()
      },
    }
  },
})
