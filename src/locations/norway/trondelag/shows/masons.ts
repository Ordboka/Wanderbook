import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import { eyeOf, seen as over } from '@/engine/landscape'
import { defineFinale } from '@/engine/party'
import { V, beat, chord, crowd, mould, onLand, pen } from '@/engine/stagecraft'
import { doll, limb } from '../../more-romsdal/parts'
import { HOUSE, TREE, clear, county, grip, isTall, repaint, seen, spelt, trace } from '../stage'

export const title = 'Dust on the cathedral dragon'

export default defineFinale({
  text: 'The masons who built Nidaros Cathedral in Trondheim cut small marks of their own into the stones. In the eight-sided part behind the altar an archaeologist counted 2,228 of them, and could follow the working lives of masons for generations.',
  source: 'https://norwegianscitechnews.com/2017/12/nidaros__cathedral_stones/',

  // Nine masons cut the name into the mountains in the south, and the dust settles on everything. On the roof of the cathedral an apprentice sweeps it up, right under the nose of a stone dragon. One sneeze goes over the whole county, and everybody can read it.
  show(stage) {
    const { kit, root, sound, sparks, perform, doors } = stage, tall = isTall(), GO = 0.3, CUT = 7.7, TICKLE = 8.6, SNEEZE = 11.2, STILL = 12.6, WAKE = 14.9, BLOW = 16.0, END = 19.3
    clear(stage, [-26, -6, -8.5, 5.4], 'karsk'); const land = county(stage)

    // ---------- the name lies over ridges and valleys so that it can be read from where we stand ----------
    const AIM: [number, number, number] = tall ? [-15.6, 0.9, 1.2] : [-15.9, 0.9, 1.5], PITCH = 45, NEAR = tall ? 0.28 : 0.32, look = over(land.ground, eyeOf(AIM, PITCH, NEAR, 0, tall ? 87 : 50)), name = onLand(stage, spelt(tall), () => 0, tall ? { at: [-16.9, 2.3], wide: 6.2 } : { at: [-17.0, 2.15], wide: 11.4 }), S = name.size, HALF = 0.078 * S, p = V(), a = V(), b = V(), q = new T.Quaternion(), e = new T.Euler(), UP = V(0, 1, 0)
    const flat = (x: number, y: number, out = V()) => name.put(x, y, 0, out), letters = [...new Set(name.strokes.map((s) => s.letter))].map((l, i) => ({ line: pen(name.strokes.filter((s) => s.letter === l), 0.12), own: name.strokes.filter((s) => s.letter === l), i })), when = (i: number, k: number) => GO + 0.12 * (i % 4) + k * (CUT - 0.12 * ((i * 3) % 5) - GO - 0.12 * (i % 4))
    const ink = trace(letters.flatMap(({ line, own, i }) => own.flatMap((s, j) => { const n = Math.ceil(s.long / 0.02); return Array.from({ length: n + 1 }, (_, k): [number, number, number] => { const o = s.at(k / n); flat(o.x, o.y, p); return [p.x, p.z, when(i, (line.starts[j] + (k / n) * s.long) / line.long)] }) })), 0.7, 40)
    /** Where the chisel of a mason is on the mountain. */
    const nib = (i: number, t: number, out: T.Vector3) => { const { line } = letters[i]; line.at(line.long * part(t, when(i, 0), when(i, 1)), out); flat(out.x, out.y, p); return look(p.x, p.z, out) }

    // ---------- the cathedral, and who lives on its roof ----------
    const dom = doors.find((d) => d.path.endsWith('/trondheim'))!.group.position, NEST = V(dom.x - 0.07, dom.y + 0.545, dom.z), BIG = 0.5
    const beast = kit.live(root), SKIN = '#a9b0a6', LIGHT = '#bcc2b6', DARK = '#7f8780'
    kit.ball(beast, SKIN, 0.25, 0, 0.23, -0.12, 0.25, 0.27); kit.ball(beast, LIGHT, 0.17, 0, 0.2, 0.03, 0.19, 0.14); for (const s of [-1, 1]) { kit.ball(beast, SKIN, 0.12, s * 0.2, 0.12, 0.02, 0.14, 0.16); for (const x of [-0.05, 0, 0.05]) kit.ball(beast, LIGHT, 0.035, s * 0.2 + x, 0.03, 0.18, 0.03, 0.055); kit.cut(beast, SKIN, ([[0.1, 0.3], [0.62, 0.72], [0.6, 0.42], [0.48, 0.44], [0.46, 0.26], [0.34, 0.3], [0.26, 0.14]] as [number, number][]).map(([x, y]) => [s * x, y]), 0.05, 0, 0, -0.18).rotation.y = -s * 0.25 } kit.tube(beast, SKIN, [[0.1, 0.1, -0.3], [0.45, 0.07, -0.2], [0.62, 0.08, 0.0], [0.72, 0.2, 0.06]], 0.045); kit.cone(beast, SKIN, 0.08, 0.13, 0.735, 0.2, 0.06, 5)
    const neck = kit.live(beast, 0, 0.36, 0.04), head = kit.live(neck, 0, 0.2, 0.14); kit.rod(neck, SKIN, [0, -0.1, -0.06], [0, 0.18, 0.1], 0.12); kit.ball(head, SKIN, 0.19, 0, 0.05, 0, 0.165, 0.18); kit.ball(head, SKIN, 0.13, 0, 0.0, 0.2, 0.09, 0.17); kit.ball(head, LIGHT, 0.075, 0, 0.055, 0.31, 0.06, 0.06)
    const jaw = kit.live(head, 0, -0.05, 0.05); kit.ball(jaw, LIGHT, 0.105, 0, -0.02, 0.14, 0.04, 0.16); for (const s of [-1, 1]) { kit.cone(jaw, '#d9dccf', 0.017, 0.05, s * 0.06, 0.005, 0.24, 6); kit.ball(head, '#3c4442', 0.021, s * 0.036, 0.065, 0.362); for (let i = 0; i < 3; i++) kit.ball(head, SKIN, 0.045 - i * 0.009, s * (0.12 + i * 0.03), 0.18 + i * 0.05, -0.05 - i * 0.015, 0.05); kit.cut(head, SKIN, ([[0.14, 0.04], [0.31, 0.12], [0.18, -0.05]] as [number, number][]).map(([x, y]) => [s * x, y]), 0.03, 0, 0, -0.04) }
    const eyes = [-1, 1].map((s) => { const e = kit.live(head, s * 0.095, 0.115, 0.135); kit.ball(e, '#f6f3e4', 0.055); const pupil = kit.live(e); kit.ball(pupil, '#20252a', 0.024, 0, 0, 0.037); const lid = kit.live(e); kit.ball(lid, LIGHT, 0.068); kit.box(lid, DARK, 0.09, 0.008, 0.012, 0, -0.024, 0.062); const brow = kit.live(head, s * 0.1, 0.185, 0.15); kit.ball(brow, SKIN, 0.055, 0, 0, 0, 0.022, 0.03); return { pupil, lid, brow } })
    // A plank for whoever keeps the roof clean, with legs down to the ground.
    const scaffold = kit.live(root, NEST.x - 0.12, 0, NEST.z + 0.33), DECK = dom.y + 0.42; kit.box(scaffold, '#b98a5a', 0.85, 0.022, 0.2, 0, DECK - 0.022, 0); for (const x of [-0.4, 0.4]) for (const z of [-0.085, 0.085]) kit.rod(scaffold, '#7d5836', [x, dom.y - 0.05, z], [x, DECK + (z > 0 ? 0 : 0.0), z], 0.011); kit.rod(scaffold, '#7d5836', [-0.4, dom.y, 0.09], [0.4, DECK - 0.03, 0.09], 0.008)
    const lad = doll(kit, root, '#e2723a', { trousers: '#3f5f7a', hair: '#e3b85a' }), hands = [-1, 1].map((s) => limb(kit, lad, '#e2723a', s)), broom = kit.live(root), hanky = kit.live(root); lad.scale.setScalar(BIG); kit.rod(broom, '#a5794c', [0, 0.06, 0], [0, 0.62, 0], 0.012); kit.box(broom, '#7d5836', 0.17, 0.03, 0.05, 0, 0.06, 0); kit.cut(broom, '#d9bf7a', [[-0.1, 0], [0.1, 0], [0.08, 0.07], [-0.08, 0.07]], 0.05)
    { const g = new T.PlaneGeometry(0.28, 0.26, 6, 6), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.03 * Math.sin(a.getX(i) * 22) * (0.5 - a.getY(i))); g.computeVertexNormals(); kit.mesh(hanky, g, new T.MeshStandardMaterial({ color: '#fffdf6', side: T.DoubleSide })); for (let i = 0; i < 4; i++) kit.ball(hanky, '#c8372d', 0.014, -0.1 + 0.07 * i, 0.06 - 0.05 * (i % 2), 0.02) }

    // ---------- what the dust and the wind do to the county ----------
    land.aside((x, z, kind) => (kind === TREE || kind === HOUSE) && (Math.hypot((x - NEST.x - 0.1) / 1.0, (z - NEST.z - 0.6) / 0.75) < 1 || (x < -9.5 && [-0.8, -0.5, -0.2, 0.1, 0.4, 0.8].some((d) => ink.near(x, z + d) < (kind === HOUSE ? 0.55 : 0.4)))) ? 99 : kind === TREE ? land.ground(x, z) + 0.001 : -1)
    const u = { ink: ink.map, box: ink.box, now: { value: 0 }, there: { value: 0 }, dust: { value: 0 }, blow: { value: 0 }, wide: { value: HALF } }, from = `vec2(${NEST.x.toFixed(2)},${NEST.z.toFixed(2)})`
    repaint(stage, land, 'trondelag masons', u, {
      head: 'uniform sampler2D ink;uniform vec4 box;uniform float now,there,dust,blow,wide;',
      shape: `if(home.w>98.)w.y-=1.4*there;else if(home.z==1.){vec2 d=home.xy-${from};float r=length(d),k=blow-r;w.xz+=normalize(d)*(w.y-home.w)*1.5*there*(exp(-k*k*.5)+.25*exp(-max(k,0.)*.35)*step(0.,k)*sin(k*5.));}`,
      color: `vec2 f=${look.glsl.replace(/at\.xz/g, 'w.xz').replace(/at\.y/g, 'w.y')};float gone=smoothstep(-.4,1.2,blow-length(w.xz-${from})),area=1.-smoothstep(.72,1.12,length((w.xz-vec2(${(tall ? -16.6 : -16.6).toFixed(1)},.9))/vec2(${tall ? '7.2,6.2' : '10.2,6.4'}))+.22*(ns(w.xz*1.3)-.5)),up=smoothstep(.15,.6,abs(normalize(cross(dFdx(w),dFdy(w))).y));
        if(home.z==0.||home.z==4.){vec2 r=rd(ink,box,f);if(home.z==0.&&r.x<.69){float n=.02*(ns(w.xz*11.)-.5),on=smoothstep(0.,.12,now-r.y)*there,cut=(1.-smoothstep(wide-.015+n,wide+.01+n,r.x))*on,lip=(1.-smoothstep(wide+.045+n,wide+.075+n,r.x))*on;c=mix(c,vec3(.97,.96,.90),lip);c=mix(c,mix(vec3(.10,.14,.17),vec3(.22,.27,.29),smoothstep(.3,1.,r.x/wide)),cut);}}
        c=mix(c,vec3(.80,.79,.73)*(.93+.14*ns(w.xz*6.)),there*area*dust*(1.-gone)*mix(.45,.93,up));`,
    })

    // ---------- nine masons on the mountains ----------
    const COATS = ['#c8553d', '#3f6f9a', '#e0b04a', '#5b7a4a', '#8a4a6a', '#d9843a', '#3f8f8a', '#b5432f', '#51607a'], CAPS = ['#2f4a7a', '#7a4a2c', '#3b3a42', '#e2b04a', '#2f6b4a', '#f0ead8', '#d0221e', '#24365c', '#b5432f'], TALL = 1.05
    const men = letters.map(({ i }) => {
      const man = doll(kit, root, COATS[i], { trousers: '#3b3f4a', hair: ['#6d4630', '#d9b36a', '#2b2024', '#a8481f'][i % 4] }), arms = [-1, 1].map((s) => limb(kit, man, COATS[i], s)); man.scale.setScalar(TALL); kit.box(man, '#cdb088', 0.15, 0.2, 0.02, 0, 0.08, 0.105); kit.box(man, '#cdb088', 0.16, 0.022, 0.2, 0, 0.25, 0)
      const chisel = kit.live(arms[0], -0.02, -0.19, 0.02); kit.rod(chisel, '#3b4048', [0, 0.05, 0], [0, -0.13, 0.03], 0.012); const mallet = kit.live(arms[1], 0.02, -0.19, 0.02); kit.rod(mallet, '#8a5f38', [0, 0, -0.04], [0, 0, 0.09], 0.01); kit.disk(mallet, '#c79a63', 0.042, 0.1, 0, -0.05, 0.11, 0.05, 10)
      const hat = kit.live(root); kit.disk(hat, CAPS[i], 0.1, 0.055, 0, 0, -0.01, 0.085, 12); kit.box(hat, CAPS[i], 0.13, 0.014, 0.09, 0, 0, 0.1); hat.scale.setScalar(TALL); return { man, arms, hat, i, to: V() }
    })
    const puffs = crowd(root, mould((g) => { kit.ball(g, '#e4e5da', 0.06); kit.ball(g, '#d6d8cc', 0.045, 0.05, 0.02, 0); kit.ball(g, '#eeefe6', 0.04, -0.04, 0.03, 0.02) }), 170), chips = crowd(root, mould((g) => kit.box(g, '#e6e8dd', 0.04, 0.03, 0.034)), 70)

    const NOSE = V(), IN = [TICKLE + 0.6, TICKLE + 1.45], face: [number, number, number] = [NEST.x - 0.12, NEST.y + 0.12, NEST.z + 0.15], first = nib(0, 1.2, V()), work: [number, number, number] = [first.x + 0.4, first.y + 0.25, first.z]
    const grey = ['#7f8a96', '#c9cac4', '#dcdcd6'].map((c) => new T.Color(c)), gold = ['#5f8fcf', '#ffd9a0', '#ffd49a'].map((c) => new T.Color(c)), mix = (i: number, k: number) => `#${grey[i].clone().lerp(gold[i], k).getHexString()}`
    const TAP = 0.3
    return {
      seconds: END,
      cues: [
        ...beat(GO + 0.1, TAP, 25, (i) => { for (let k = 0; k < 3; k++) sound.note([86, 91, 88, 93, 84, 90][(i + k * 2) % 6], { voice: 'glass', dur: 0.05, vol: 0.055, delay: k * 0.07 }); sound.hiss({ from: 3400, to: 2200, dur: 0.06, vol: 0.05 }) }), ...beat(GO + 0.4, 1.2, 6, (i) => [50, 57, 62].forEach((n) => sound.note(n + [0, 0, -2, -2, 3, 0][i], { voice: 'organ', dur: 1.15, vol: 0.028 }))),
        ...beat(CUT + 0.1, 0.28, 11, (i) => sound.hiss({ from: i % 2 ? 1500 : 2100, to: i % 2 ? 2300 : 1300, dur: 0.22, vol: 0.06 })),
        [IN[0], () => sound.glide(240, 420, { dur: 0.42, type: 'triangle', vol: 0.09 })], [IN[1], () => sound.glide(280, 620, { dur: 0.7, type: 'triangle', vol: 0.11 })],
        [SNEEZE, () => { sound.hiss({ from: 3800, to: 260, dur: 1.1, vol: 0.4 }); sound.glide(520, 70, { dur: 0.5, type: 'sawtooth', vol: 0.12 }); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.35 }); sparks.burst(NOSE, { n: 40, colors: ['#ffffff', '#e4e5da', '#cfd3c6'], up: 0.8, speed: 2.6, gravity: 1.6, size: 0.03, life: 1 }) }],
        ...beat(SNEEZE + 0.35, 0.11, 9, (i) => sound.note(62 + [0, 4, 7, 12, 16, 19, 24, 28, 31][i], { voice: 'bell', dur: 0.9, vol: 0.05 })), chord(sound, SNEEZE + 0.7, [50, 57, 62, 66, 69], { dur: 2 }),
        [WAKE - 0.9, () => sound.tune('74:.5 r:.5 74:.5', { bpm: 170, voice: 'wood', vol: 0.12 })], [WAKE, () => sound.note(88, { voice: 'glass', dur: 0.15, vol: 0.09 })],
        ...[0, 0.42].map((d): [number, () => void] => [BLOW + d, () => { sound.glide(d ? 170 : 210, d ? 120 : 165, { dur: d ? 0.6 : 0.3, type: 'sawtooth', vol: 0.15 }); sound.hiss({ from: 500, to: 900, dur: 0.3, vol: 0.1 }) }]),
        [BLOW + 1.3, () => { perform('stiklestad', 'cheese'); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'bell', vol: 0.08 }) }], chord(sound, BLOW + 1.3, [38, 50, 57, 62, 66, 69], { dur: 2.2 }),
      ],
      shots: seen(tall, [
        { at: 0, turn: 6, pitch: 27, near: 0.075, target: work }, { at: 1.6, turn: 3, pitch: 29, near: 0.085, target: work }, { at: 4.0, turn: 0, pitch: PITCH, near: NEAR, high: NEAR, target: AIM }, { at: CUT, turn: 0, pitch: PITCH, near: NEAR, high: NEAR, target: AIM },
        { at: TICKLE + 0.4, turn: -8, pitch: 20, near: 0.05, target: face }, { at: SNEEZE - 0.2, turn: -6, pitch: 20, near: 0.052, target: face }, { at: SNEEZE + 0.75, turn: 0, pitch: 43, near: 0.42, high: 0.36, target: [AIM[0] + 2.2, AIM[1], AIM[2]] }, { at: STILL + 0.6, turn: 0, pitch: PITCH, near: NEAR, high: NEAR, target: AIM }, { at: STILL + 1.3, turn: 0, pitch: PITCH, near: NEAR, high: NEAR, target: AIM },
        { at: WAKE - 0.1, turn: 6, pitch: 20, near: 0.05, target: face }, { at: BLOW + 0.9, turn: 4, pitch: 20, near: 0.05, target: face }, { at: BLOW + 2.0, turn: 0, pitch: PITCH, near: NEAR, high: NEAR, target: AIM }, { at: END, turn: 0, pitch: PITCH, near: NEAR, high: NEAR, target: AIM },
      ]),
      light: (t) => { const k = ramp(t, SNEEZE + 0.1, SNEEZE + 1.3); return { night: 0, sky: [mix(0, k), mix(1, k)], sun: mix(2, k), much: 0.85 * hold(t, 0, 0.6, END - 0.8, END), dim: lerp(0.88, 1.05, k) } },
      play(t) {
        const off = ramp(t, END - 0.35, END); u.now.value = t; u.there.value = ramp(t, 0, 0.4) * (1 - off); u.dust.value = ramp(t, 1.4, CUT - 0.6); u.blow.value = t < SNEEZE ? -9 : (t - SNEEZE) * 13
        // The dragon first: everything else happens because of it.
        const itch = hold(t, TICKLE, TICKLE + 0.3, SNEEZE - 0.1, SNEEZE), in1 = hold(t, IN[0], IN[0] + 0.4, IN[0] + 0.45, IN[0] + 0.75), in2 = hold(t, IN[1], IN[1] + 0.75, SNEEZE - 0.06, SNEEZE + 0.08), out = hold(t, SNEEZE - 0.02, SNEEZE + 0.12, SNEEZE + 0.6, STILL - 0.15), peek = ramp(t, WAKE, WAKE + 0.16) * (1 - ramp(t, BLOW + 1.9, BLOW + 2.2)), blow = hold(t, BLOW - 0.35, BLOW - 0.1, BLOW + 1.0, BLOW + 1.3), honk = hold(t, BLOW, BLOW + 0.05, BLOW + 0.25, BLOW + 0.32) + hold(t, BLOW + 0.42, BLOW + 0.47, BLOW + 0.9, BLOW + 1)
        neck.rotation.set(-0.3 * in1 - 0.55 * in2 + 0.85 * out + 0.1 * blow, 0, 0); head.rotation.set(-0.25 * in1 - 0.45 * in2 + 0.15 * out + 0.1 * blow + 0.05 * Math.sin(t * 55) * honk, -0.35 * peek * (1 - 0.6 * blow), 0.06 * Math.sin(t * 38) * itch * (1 - in2) + 0.12 * boing(t, SNEEZE + 0.1, 24, 4)); head.scale.set(1 + 0.06 * honk, 1 + 0.08 * in2 - 0.04 * honk, 1); jaw.rotation.x = 0.35 * in1 + 0.6 * in2 + 0.75 * out; beast.scale.set(1.22 * (1 + 0.05 * in2), 1.22 * (1 + 0.08 * in2 - 0.1 * out), 1.22)
        const wide0 = Math.max(hold(t, TICKLE + 0.1, TICKLE + 0.3, IN[0] + 0.1, IN[0] + 0.3), hold(t, IN[0] + 0.7, IN[0] + 0.8, IN[1] + 0.2, IN[1] + 0.5), hold(t, SNEEZE + 0.45, SNEEZE + 0.6, STILL - 0.15, STILL)); eyes.forEach(({ pupil, lid, brow }, i) => { const open = Math.max(wide0, i ? peek : hold(t, BLOW - 0.5, BLOW - 0.35, BLOW + 1.9, BLOW + 2.1)) * (1 - honk); lid.position.set(0, 0.075 * open, -0.03 * open); lid.scale.set(1, 1 - 0.55 * open, 1); pupil.rotation.set(0.5 * (wide0 > 0.1 && t < SNEEZE ? 1 : 0), t < SNEEZE ? (i ? -0.5 : 0.5) : -0.6 * peek + (t < STILL ? 0.5 * Math.sin(t * 9) : 0), 0); brow.position.y = 0.185 + 0.045 * Math.max(open, in2) })
        beast.position.copy(NEST); beast.rotation.y = -0.55 - 0.75 * hold(t, IN[1] + 0.3, SNEEZE - 0.05, STILL, STILL + 0.6) + 0.35 * ramp(t, WAKE, WAKE + 0.3); beast.scale.multiplyScalar(BIG); beast.updateMatrixWorld(true); head.localToWorld(NOSE.set(0, 0.06, 0.4))

        for (const m of men) {
          const { man, arms, hat, i, to } = m; nib(i, Math.min(t, when(i, 1)), a); const busy = part(t, GO - 0.2, GO) * (1 - ramp(t, when(i, 1), when(i, 1) + 0.3)), fall = hold(t, SNEEZE + 0.55, SNEEZE + 0.75, STILL + 0.3, STILL + 0.8), side = i % 2 ? 1 : -1; look((flat(0, 0, p), p.x), p.z, b)
          // Beside the line, so that nobody stands in the way of a letter.
          to.set(a.x - 0.2, 0, a.z - 0.12); const rest = letters[i].own[0].at(0.5); if (busy < 1) { flat(rest.x, name.tall / 2 * (tall && i > 3 ? -1 : 1) + (tall && i > 3 ? -0.3 : 0.3), p); look(p.x + 0.1 * side, p.z, b); to.lerp(b, 1 - busy) } to.y = land.ground(to.x, to.z); man.position.copy(to); man.position.y += 0.05 * Math.abs(Math.sin(t * 11 + i)) * hop(busy, 0, 1)
          const gaze = Math.atan2(NEST.x - to.x, NEST.z - to.z), turn = ramp(t, IN[0], IN[0] + 0.4); man.rotation.set(0.42 * busy - 1.15 * fall, lerp(0.5, gaze, turn), 0, 'YXZ'); man.position.y += 0.06 * fall; const hit = Math.abs(((t - GO - 0.1 - 0.07 * (i % 3)) / TAP) % 1), hey = hold(t, STILL + 0.7, STILL + 1, WAKE - 0.4, WAKE) + hold(t, BLOW + 1.7, BLOW + 2, END - 0.5, END - 0.2)
          arms.forEach((o, k) => o.rotation.set(-1.0 * busy - (k ? 0.75 * Math.sin(Math.min(1, hit * 1.25) * Math.PI) * busy : 0) - 0.5 * fall, 0, (k ? 1 : -1) * (0.12 + 2.3 * hey + 0.25 * Math.sin(t * 11 + i) * hey + 1.2 * fall) * (1 - 0.8 * busy)))
          // Hats go with the wind.
          man.updateMatrixWorld(true); man.localToWorld(b.set(0, 0.485, 0)); const f = part(t, SNEEZE + 0.6, SNEEZE + 2.1 + 0.3 * dice(i)); p.copy(b); if (f > 0) { a.set(to.x - 1.3 - dice(i), 0, to.z + (dice(i, 2) - 0.3) * 0.9); a.y = land.ground(a.x, a.z) + 0.02; p.lerp(a, f); p.y += 3.2 * f * (1 - f) } hat.position.copy(p); hat.rotation.set(0, f > 0 ? f * 11 : man.rotation.y, f > 0 && f < 1 ? 1.2 * Math.sin(f * 9) * (1 - f) : 0)
        }

        // He sweeps towards the nose. Later on he is very sorry.
        const come = ramp(t, CUT - 1.6, TICKLE), sweep = Math.sin((t - CUT) * 11.2) * (1 - ramp(t, IN[1], IN[1] + 0.2)), LX = lerp(-0.62, -0.36, come), shock = hold(t, IN[1] + 0.1, IN[1] + 0.4, STILL + 0.3, STILL + 0.8), sorry = ramp(t, WAKE + 0.35, WAKE + 0.9) * (1 - ramp(t, BLOW + 1.4, BLOW + 1.8)); lad.position.set(NEST.x + LX - 0.05 * shock, DECK + 0.02 * Math.abs(Math.sin(t * 9)) * (come > 0 && come < 1 ? 1 : 0), NEST.z + 0.33); lad.rotation.set(0.1 * sweep - 0.25 * shock, lerp(1.1, 1.9, sorry), 0, 'YXZ'); lad.updateMatrixWorld(true)
        const still = ramp(t, IN[1] + 0.1, IN[1] + 0.3); broom.scale.setScalar(BIG); broom.position.set(lad.position.x + lerp(0.13 + 0.045 * sweep, 0.0, still), DECK, NEST.z + 0.42); broom.rotation.set(-0.12, 0.5, lerp(0.42 - 0.2 * sweep, 0, still)); broom.updateMatrixWorld(true); hanky.visible = sorry > 0.02 && t < BLOW + 1.9; p.copy(lad.position).add(V(0.09, 0.15, 0.06)); hanky.position.lerpVectors(p, NOSE, sorry); hanky.position.z += 0.02; hanky.position.y -= 0.03; hanky.scale.setScalar(Math.max(0.01, 0.25 + 0.25 * sorry)); hanky.rotation.set(-0.15 + 0.9 * honk * Math.abs(Math.sin(t * 40)), 0.1, 0)
        broom.localToWorld(a.set(0, 0.34, 0)); grip(hands[0], lad.worldToLocal(a)); if (sorry > 0.05) grip(hands[1], lad.worldToLocal(a.copy(hanky.position).add(V(-0.06, 0.01, 0)))); else { broom.localToWorld(a.set(0, 0.48, 0)); grip(hands[1], lad.worldToLocal(a)) }

        // Dust: up from every chisel, off the plank into one nostril, and away over the mountains.
        for (let i = 0; i < puffs.n; i++) {
          const w = i % 9, late = i % 5 === 4; let s = 0; if (late) { const k = ((t - CUT) * 1.1 + dice(i)) % 1; a.set(NEST.x - 0.22 + 0.12 * dice(i, 1), DECK + 0.03, NEST.z + 0.38); p.copy(a).lerp(NOSE, k ** 1.6); p.y += 0.08 * Math.sin(k * 3 + i); p.x += 0.16 * (dice(i, 6) - 0.5) * (1 - k); p.z += 0.14 * (dice(i, 7) - 0.3) * (1 - k * 0.7); s = (0.2 + 0.25 * dice(i, 8)) * Math.sin(k * Math.PI) * hold(t, CUT, CUT + 0.4, SNEEZE - 0.15, SNEEZE - 0.05); const g = t - SNEEZE; if (g > 0) { const r = g * 13 * (0.55 + 0.45 * dice(i, 2)), h = Math.PI + (dice(i, 3) - 0.5) * 1.5; p.set(NOSE.x + Math.cos(h) * r, 0, NOSE.z + Math.sin(h) * r * 0.6 + 0.02 * r); p.y = Math.max(NOSE.y + 0.3 * g, land.ground(p.x, p.z) + 0.3 + 0.4 * dice(i, 4)); s = 2.2 * Math.exp(-g * 1.7) * part(g, 0, 0.06); if (s < 0.15) s = 0 } }
          else { const born = GO + 0.1 + ((i / puffs.n) ** 0.9) * (CUT - GO), k = part(t, born, born + 2.2); if (k > 0 && k < 1) { nib(w, born, p); p.y += 0.1 + 0.7 * k; p.x += 0.4 * k; s = 1.25 * Math.sin(k * Math.PI) * (0.7 + 0.6 * dice(i)) } }
          puffs.put(i, p, q.setFromAxisAngle(UP, i), s)
        } puffs.send()
        for (let i = 0; i < chips.n; i++) { const w = i % 9, c = Math.floor((t - GO) / 0.6 + dice(i, 1)), k = ((t - GO) / 0.6 + dice(i, 1)) % 1, born = GO + (c - dice(i, 1)) * 0.6, on = born > GO && born < CUT - 0.6; if (on) { nib(w, born, a); a.x += (dice(i, c) - 0.5) * 0.7 * k; a.y += 0.05 + 1.6 * k * (1 - k); a.z += 0.3 * k * dice(i, 4) } chips.put(i, a, q.setFromEuler(e.set(k * 9, i, k * 7)), on ? 1.1 - 0.5 * k : 0) } chips.send()
      },
    }
  },
})
