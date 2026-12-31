import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { defineFinale, type Cue } from '@/engine/party'
import { V, beat, chord, crowd } from '@/engine/stagecraft'
import { WIDE, clear, county, repaint, sheet } from '../stage'

export const title = 'A place in the sun'

export default defineFinale({
  text: 'Mirrors on the mountain, to bring the winter sun down to Rjukan? A worker at the factory suggested that around 1913. It took a hundred years before anybody dared. Today there are three mirrors, and they are polished very, very carefully.',
  source: 'https://www.theguardian.com/world/2013/nov/06/rjukan-sun-norway-town-mirrors',

  // The mountains keep the sun out of the whole county. Up on the hillside a man polishes the mirror, and every time he touches it, the only patch of light moves, with nine sunbathers running after it.
  // Then he drops it. A thousand pieces throw a thousand spots of light over Telemark, and when they come to rest there is sun enough for everybody. Except for him. They have thought of that.
  show(stage) {
    const { kit, root, sound } = stage; clear(stage, [-8, -13, 12, 10])
    const M1 = 1.7, M2 = 3.55, CUT = 5.25, SLIP = 6.35, CRASH = 7.05, OUT = 7.45, SET = 9.5, SEAT = 11, THANK = 13.2, FAR = 15.7, END = 18.4
    const land = county(stage), floor = land.ground, name = sheet(stage, land), P = [[-3.2, 6.3], [0.5, 6.5], [-1.9, 7.4]] as const, MX = 4.7, MZ = -9.6, MY = floor(MX, MZ), N = 9
    land.aside((x, z) => (name.near(x, z) < 0.42 ? 1 : P.some(([a, b]) => Math.hypot(x - a, z - b) < 1.05) || Math.hypot(x - MX, z - MZ - 0.5) < 1.3 || (z > MZ && z < MZ + 3 && Math.abs(x - MX) < 0.7) ? 2 : -1))

    // ---------- the shadow of the mountains, and what little gets past them ----------
    const u = { ink: name.ink, shade: { value: 0 }, spot: { value: new T.Vector4(0, 0, 0, 0) }, back: { value: new T.Vector3(MX, 0, MZ + 0.35) }, ball: { value: new T.Vector2(0, 0) }, letters: { value: 0 } }, LIT = `float d=name(w),lit=(1.-smoothstep(spot.z-.05,spot.z+.05,distance(w.xz,spot.xy)))*spot.w,far=distance(w.xz,back.xz);lit=max(lit,(1.-smoothstep(back.y-.05,back.y+.05,far))*step(.01,back.y));
      if(ball.y>0.){float s=sin(ball.x),k=cos(ball.x);vec2 v=mat2(k,s,-s,k)*(w.xz-vec2(1.,1.))*.95,i=floor(v),f=fract(v)-.5;vec2 j=(vec2(h1(i),h1(i+7.))-.5)*.5;lit=max(lit,(1.-smoothstep(.17,.21,length((f-j)*vec2(1.,1.25))))*ball.y*step(.18,h1(i+3.)));}
      lit=max(lit,(1.-smoothstep(.118*letters-.012,.118*letters+.012,d))*step(.01,letters));float halo=(1.-smoothstep(.1,.42,d))*letters;`
    const SUN = `${LIT}float dark=shade*(1.-lit);c=mix(c,c*mix(vec3(.13,.19,.36),vec3(.3,.3,.4),halo*.6),dark);glow=lit*shade*(c*vec3(.75,.55,.2)+vec3(.16,.10,.02));`
    repaint(stage, land, 'telemark mirror', u, { head: `uniform float shade,letters;uniform vec4 spot;uniform vec3 back;uniform vec2 ball;${name.glsl}`, shape: 'if(home.w==1.)w.y-=1.7*smoothstep(0.,.5,letters);if(home.w==2.)w.y-=1.7;', color: SUN, water: SUN, lamp: 'c=mix(c,vec3(.9,.6,.25),shade);glow=vec3(1.,.6,.2)*shade*.8;' })

    // ---------- the mirror and the man ----------
    const works = kit.live(root, MX, MY, MZ), frame = kit.live(works, 0, 0.95, 0), glass = kit.live(frame), sky = new T.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.08, metalness: 0.2, emissive: '#ffe2a0', emissiveIntensity: 0.55 }); for (const s of [-1, 1]) kit.rod(works, '#6b7280', [s * 0.62, -0.2, -0.05], [s * 0.62, 1.0, -0.05], 0.035); kit.box(frame, '#4a5160', 1.2, 0.05, 0.05, 0, -0.03, -0.05); kit.mesh(glass, new T.BoxGeometry(1.1, 0.8, 0.03).translate(0, 0.02, 0), sky); for (const y of [-0.4, 0.4]) kit.box(glass, '#8b94a3', 1.16, 0.04, 0.05, 0, y, 0); for (const s of [-1, 1]) kit.box(glass, '#8b94a3', 0.04, 0.82, 0.05, s * 0.56, -0.39, 0)
    const man = kit.person(root, MX + 0.2, MY, MZ + 0.42, { coat: '#3f6fa8', hat: '#c8372d', size: 1.1, turn: Math.PI }), rag = kit.live(man.armR, 0.03, -0.16, 0.02); kit.box(rag, '#ffd24a', 0.1, 0.08, 0.04); kit.box(man.g, '#ffd24a', 0.17, 0.045, 0.17, 0, 0.32, 0); const shades = kit.live(man.head); kit.box(shades, '#17141c', 0.16, 0.04, 0.02, 0, 0.055, 0.082)
    const SH = 170, shards = crowd(root, new T.TetrahedronGeometry(0.065).scale(1, 1, 0.3), SH, new T.MeshStandardMaterial({ color: '#eef6ff', roughness: 0.1, emissive: '#ffe9b0', emissiveIntensity: 0.8 })), gleam = new T.MeshBasicMaterial({ color: '#ffdf8a', transparent: true, opacity: 0.17, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), beam = kit.mesh(root, new T.CylinderGeometry(0.06, 1, 1, 24, 1, true).translate(0, -0.5, 0), gleam); beam.castShadow = false
    const spots = name.spots(0.3), petals = crowd(root, new T.IcosahedronGeometry(0.05, 0), spots.length * 2, new T.MeshStandardMaterial({ roughness: 0.7 })); for (let i = 0; i < petals.n; i++) petals.tint(i, ['#ff7aa2', '#ffffff', '#ffd24a', '#ff9a3c', '#c98ae8'][i % 5])

    // ---------- nine people who would like some sun ----------
    const COATS = ['#e2453a', '#ffd24a', '#5fa85a', '#e87fa3', '#4f7fa8', '#ff9a3c', '#7a5fa8', '#f2efe8', '#2f8f7a'], on = (letter: number, k: number) => { const l = spots.filter((s) => s.letter === letter), s = l[Math.min(l.length - 1, Math.floor(k * l.length))]; return name.put(s.x, s.y, 0.02) }
    const SEATS = ([[0, 0.8], [1, 0.12], [2, 0.86], [3, 0.4], [4, 0.1], [4, 0.95], [5, 0.3], [6, 0.18], [7, 0.12]] as const).map(([l, k]) => on(l, k)), folk = COATS.map((coat, i) => {
      const g = kit.live(root), chair = kit.live(g), who = kit.person(g, 0, 0, 0, { coat, hair: ['#d8b05a', '#4a3226', '#c8c2b8', '#8c4a2c', '#3a2f2a', '#d9873a', '#e9e4da', '#6d4630', '#241d2b'][i] }); kit.box(who.head, '#17141c', 0.15, 0.038, 0.02, 0, 0.055, 0.082)
      const cloth = kit.live(chair, 0, 0.12, 0.05); cloth.rotation.x = -0.62; for (let j = 0; j < 5; j++) kit.box(cloth, j % 2 ? '#ffffff' : coat, 0.25, 0.012, 0.1, 0, 0, 0.16 - j * 0.1); for (const s of [-1, 1]) { kit.rod(chair, '#c98a4a', [s * 0.14, 0.02, 0.24], [s * 0.14, 0.38, -0.25], 0.013); kit.rod(chair, '#c98a4a', [s * 0.14, 0, -0.2], [s * 0.14, 0.2, 0.1], 0.013) }
      const a = (i / 8) * Math.PI * 2, r = i === 8 ? 0 : 0.5; return { g, chair, who, i, dx: Math.cos(a) * r, dz: Math.sin(a) * r * 0.85, seat: SEATS[i], hand: dice(i, 5) }
    }), winks = crowd(root, new T.OctahedronGeometry(0.07, 0), N, new T.MeshBasicMaterial({ color: '#fff3c0' }))

    const p = V(), q = V(), w = V(), quat = new T.Quaternion(), euler = new T.Euler(), DOWN = V(0, -1, 0), lamp = V(MX, MY + 1, MZ), light = (t: number): [number, number] => { const a = pop(part(t, M1, M1 + 0.4)), b = pop(part(t, M2, M2 + 0.4)); return [lerp(lerp(P[0][0], P[1][0], a), P[2][0], b), lerp(lerp(P[0][1], P[1][1], a), P[2][1], b)] }
    const camp = (n: number): [number, number, number] => [P[n][0], floor(P[n][0], P[n][1]) + 0.25, P[n][1]], up: [number, number, number] = [MX, MY + 0.7, MZ + 0.2]
    // Holiday music in a minor key, until the sun comes out.
    const B = 0.42, SWING = ['57:.67 60:.33 64:.67 60:.33', '62:.67 65:.33 69:.67 65:.33', '64:.67 68:.33 71:.67 68:.33', '69:.67 71:.33 72:.67 64:.33'], HAPPY = ['69:.67 73:.33 76:.67 73:.33', '78:.67 76:.33 73:.67 69:.33', '74:.67 78:.33 81:.67 78:.33', '76:.67 74:.33 73:.67 71:.33'], band = (from: number, bars: number, tune: string[], roots: number[], voice: 'brass' | 'glass' = 'brass'): Cue[] => beat(from, B * 2, bars, (i) => { sound.tune(tune[i % 4], { bpm: 60 / B, voice, vol: 0.095 }); for (const k of [0, 1]) { sound.note(roots[i % 4] + 7 * k, { voice: 'wood', dur: 0.16, vol: 0.26, delay: k * B }); sound.hiss({ from: 5200, to: 3400, dur: 0.05, vol: 0.05, delay: (k + 0.67) * B }) } sound.note(roots[i % 4] + 24, { voice: 'organ', dur: 0.12, vol: 0.05, delay: B }) })
    const squeak = (at: number): Cue => [at, () => sound.glide(1500, 2100, { dur: 0.16, vol: 0.035, type: 'triangle' })]
    return {
      seconds: END,
      cues: [
        ...band(0.15, 6, SWING, [33, 38, 40, 45]), ...[M1, M2].flatMap((m): Cue[] => [[m, () => { sound.glide(900, 420, { dur: 0.35, vol: 0.09 }) }], ...beat(m + 0.35, 0.11, 9, (i) => sound.note(50 + (i % 2) * 5, { voice: 'wood', dur: 0.04, vol: 0.1 }))]), ...[CUT + 0.15, CUT + 0.4, CUT + 0.65, CUT + 0.9].map(squeak),
        [SLIP, () => { sound.note(74, { voice: 'glass', dur: 0.2, vol: 0.1 }); sound.glide(1200, 260, { dur: CRASH - SLIP, vol: 0.09 }) }], [CRASH, () => { sound.hiss({ from: 6000, to: 1800, dur: 0.7, vol: 0.26 }); sound.note(35, { voice: 'wood', dur: 0.4, vol: 0.32 }); for (let i = 0; i < 9; i++) sound.note(84 + ((i * 7) % 15), { voice: 'glass', dur: 0.7, vol: 0.06, delay: i * 0.045 }) }],
        ...beat(OUT + 0.1, 0.15, 13, (i) => sound.note([81, 85, 88, 93, 90, 88, 85, 81, 83, 86, 90, 95, 92][i], { voice: 'glass', dur: 0.5, vol: 0.06 })), [OUT + 0.1, () => sound.hiss({ from: 900, to: 4200, dur: SET - OUT, vol: 0.09 })],
        [SET, () => { sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.36 }); [45, 57, 61, 64, 69, 73, 76].forEach((n) => sound.note(n, { voice: 'brass', dur: 1.3, vol: 0.06 })) }], ...band(SET + 0.42, 4, HAPPY, [33, 42, 38, 40]), ...beat(THANK, 0.07, N, (i) => sound.note(85 + [0, 3, 7, 8, 12, 15, 19, 20, 24][i] % 13, { voice: 'glass', dur: 0.4, vol: 0.07 })), [THANK + 1.15, () => [57, 61, 64, 69, 73].forEach((n, i) => sound.note(n, { voice: 'organ', dur: 1.5, vol: 0.055, delay: i * 0.05 }))],
        ...band(FAR + 0.1, 2, HAPPY, [33, 42, 38, 40]), chord(sound, FAR + 1.8, [33, 45, 57, 61, 64, 69, 76], { dur: 1.5 }),
      ],
      shots: [
        { at: 0, turn: 5, pitch: 30, near: 0.07, target: camp(0) }, { at: M1 + 0.15, turn: 5, pitch: 32, near: 0.095, target: camp(0) }, { at: M1 + 1.05, turn: 2, pitch: 33, near: 0.11, target: camp(1) }, { at: M2 + 0.2, turn: 2, pitch: 33, near: 0.105, target: camp(1) }, { at: M2 + 1.05, turn: -2, pitch: 33, near: 0.105, target: camp(2) }, { at: CUT - 0.25, turn: -2, pitch: 33, near: 0.1, target: camp(2) },
        { at: CUT + 0.3, turn: 10, pitch: 17, near: 0.075, target: up }, { at: CRASH + 0.25, turn: 9, pitch: 19, near: 0.08, target: up }, { at: OUT + 0.75, ...WIDE, near: 0.46, target: [0.6, 0, 1] }, { at: SET - 0.3, ...WIDE, near: 0.44, target: [0.6, 0, 1.6] }, { at: SET + 0.6, ...WIDE }, { at: SEAT - 0.3, ...WIDE },
        { at: SEAT + 0.6, turn: 2, pitch: 35, near: 0.17, target: [-3.2, 0.5, 2.8] }, { at: THANK - 0.4, turn: -3, pitch: 35, near: 0.18, target: [2.4, 0.5, 2.8] }, { at: THANK + 0.3, turn: -3, pitch: 35, near: 0.19, target: [2.4, 0.5, 2.6] }, { at: THANK + 0.95, turn: 9, pitch: 18, near: 0.075, target: up }, { at: FAR - 0.3, turn: 9, pitch: 18, near: 0.07, target: up }, { at: FAR + 0.9, ...WIDE }, { at: END, ...WIDE, near: 0.4 },
      ],
      light: (t) => ({ night: 0, sky: ['#3c4f86', '#c9b3c8'], sun: '#ffe0ae', much: 0.95 * hold(t, 0, 0.6, END - 0.4, END + 0.3) }),
      play(t) {
        const end = 1 - ramp(t, END - 0.35, END), dead = ramp(t, SLIP + 0.1, SLIP + 0.3); u.shade.value = ramp(t, 0, 0.35) * end; const [lx, lz] = light(t), open = 1 - dead; u.spot.value.set(lx, lz, 0.85, open * end); u.ball.value.set(t * 0.55, hold(t, OUT - 0.1, OUT + 0.25, SET - 0.12, SET + 0.12)); u.letters.value = pop(part(t, SET - 0.05, SET + 0.3)) * end
        const thanks = pop(part(t, THANK + 0.95, THANK + 1.3)); u.back.value.y = 0.62 * thanks * end
        q.set(lx, floor(lx, lz), lz); beam.visible = open > 0.01 && t < CUT; beam.position.copy(lamp); w.subVectors(q, lamp); beam.scale.set(0.85, w.length(), 0.85); beam.quaternion.setFromUnitVectors(DOWN, w.normalize())

        // He does it as carefully as he can.
        const fall = part(t, SLIP, CRASH), work = t < SLIP ? 1 : 0; glass.visible = t < CRASH; glass.position.set(0, -0.55 * fall * fall, 0.12 * fall); glass.rotation.set(-0.12 + 0.5 * fall * fall, 0.25 * boing(t, M1, 9, 2.5) - 0.25 * boing(t, M2, 9, 2.5) + 0.05 * Math.sin(t * 25) * hold(t, SLIP - 0.35, SLIP - 0.1, SLIP, SLIP + 0.1), 0.12 * fall); frame.position.y = 0.95
        const cheer = ramp(t, THANK + 1.15, THANK + 1.4), round = ramp(t, CRASH + 0.15, CRASH + 0.4); man.g.rotation.y = Math.PI * (1 - round); man.g.position.set(MX + 0.2 + 0.18 * Math.sin(t * 4) * work, MY + 0.09 * hop(t, CRASH, CRASH + 0.22), MZ + 0.42); man.g.rotation.x = 0; man.armR.rotation.x = -2.2 * work + 0.35 * Math.sin(t * 13) * work - 2.5 * hold(t, SLIP, SLIP + 0.1, CRASH + 0.1, CRASH + 0.4); man.armL.rotation.x = -2.5 * hold(t, SLIP, SLIP + 0.1, CRASH + 0.1, CRASH + 0.4); man.armL.rotation.z = -2.5 * cheer - 0.2 * Math.sin(t * 8) * cheer; man.armR.rotation.z = 2.5 * cheer; man.head.rotation.x = 0.45 * hold(t, CRASH + 0.4, CRASH + 0.6, THANK + 0.9, THANK + 1.2) - 0.25 * cheer; shades.visible = t > THANK + 1.45
        for (let i = 0; i < SH; i++) { const a = dice(i, 1) * 6.28, r = (0.35 + 1.1 * dice(i, 2)), k = part(t, CRASH, CRASH + 0.5 + 0.5 * dice(i, 3)), x = MX + (dice(i, 4) - 0.5) * 0.9 + Math.cos(a) * r * k * 0.7, z = MZ + 0.2 + Math.abs(Math.sin(a)) * r * k; p.set(x, lerp(MY + 0.6 * dice(i, 5), floor(x, z) + 0.04, k) + (0.3 + 0.8 * dice(i, 6)) * hop(k, 0, 1), z); shards.put(i, p, quat.setFromEuler(euler.set(i + 9 * k, i * 2 + 7 * k, i)), t > CRASH ? (0.5 + 0.8 * dice(i, 7)) * (1 + 0.5 * Math.max(0, Math.sin(t * 5 + i * 3)) ** 8) * end : 0) } shards.send()

        spots.forEach((s, i) => { for (const e of [0, 1]) { const at = SET + 0.35 + 0.8 * dice(i, 20 + e); p.copy(s.p); p.x += (dice(i, 22 + e) - 0.5) * 0.26; p.z += (dice(i, 24 + e) - 0.5) * 0.26; p.y += 0.045; petals.put(i * 2 + e, p, quat.identity(), 1.2 * pop(part(t, at, at + 0.3)) * (0.7 + 0.6 * dice(i, 26 + e)) * end * (t > at ? 1 : 0)) } }); petals.send()

        // There it goes again.
        folk.forEach(({ g, chair, who, i, dx, dz, seat, hand }) => {
          const legs: [number, number, number, number, number, number][] = [[M1 + 0.3 + 0.03 * i, M1 + 1.1 + 0.05 * i, P[0][0], P[0][1], P[1][0], P[1][1]], [M2 + 0.3 + 0.03 * (8 - i), M2 + 1.05 + 0.05 * (8 - i), P[1][0], P[1][1], P[2][0], P[2][1]]], home = SET + 0.35 + 0.04 * i, there = home + 0.75; let x: number = P[0][0] + dx, z: number = P[0][1] + dz, run = 0, dir = 0
          for (const [a, b, x0, z0, x1, z1] of legs) if (t > a) { const k = ramp(t, a, b); x = lerp(x0, x1, k) + dx; z = lerp(z0, z1, k) + dz + 0.5 * Math.sin(k * Math.PI) * (hand - 0.5); run = t < b ? 1 : 0; dir = Math.atan2(x1 - x0, z1 - z0) }
          if (t > home) { const k = ramp(t, home, there); x = lerp(P[2][0] + dx, seat.x, k); z = lerp(P[2][1] + dz, seat.z, k); run = t < there ? 1 : 0; dir = Math.atan2(seat.x - P[2][0], seat.z - P[2][1]) }
          const lost = hold(t, SLIP + 0.1, SLIP + 0.3, home - 0.1, home), stand = Math.max(run, lost), toss = t > home && run ? 1.4 * hop(t, home, there) : 0; g.position.set(x, (t > there ? seat.y : floor(x, z)) + toss + (run ? 0.06 * Math.abs(Math.sin(t * 17 + i)) : 0), z); g.scale.setScalar(0.72 * lerp(1, 1.4, ramp(t, home, there)) * end + 0.001); g.rotation.y = run ? dir : 0.12 * Math.sin(i * 2)
          who.g.position.set(0, stand ? 0 : 0.03, stand ? 0 : 0.02); who.g.rotation.x = stand ? 0.15 * run : -0.62; if (stand) who.walk(t * 19 + i, run); else { who.legL.rotation.x = who.legR.rotation.x = -0.75; who.armL.rotation.x = who.armR.rotation.x = -0.4 } if (run) who.armL.rotation.x = who.armR.rotation.x = -2.9; who.head.rotation.x = -0.55 * lost; who.head.rotation.y = 0.5 * Math.sin(t * 5 + i * 2) * lost
          chair.position.set(0, run ? 0.42 : 0, 0); chair.rotation.x = run ? -0.3 : 0; const hello = hold(t, THANK - 0.1, THANK + 0.15, 40, 41); if (!stand) who.armR.rotation.x = -0.4 - 1.9 * hello; w.set(x + 0.13, g.position.y + 0.62, z + 0.05); winks.put(i, w, quat.setFromEuler(euler.set(0, t * 3 + i, 0)), hello * end * (1 + 0.9 * Math.max(0, Math.sin(t * 6 + i * 2.1)) ** 4))
        }); winks.send()
      },
    }
  },
})
