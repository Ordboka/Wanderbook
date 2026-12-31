import * as T from 'three'
import { TAU, boing, hold, lerp, part, pop, ramp } from '@/engine/ease'
import type { Paint, P2 } from '@/engine/kit'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, chord, follow } from '@/engine/stagecraft'
import { speech } from '../models'
import { FJORD, NAME, clear, footing, ink, river, writer } from '../stage'

export const title = 'Seven times no'
/** Where the name lies in the sea. */
const MID = [2.4, 14.2], WIDE = 16.5, TALL = 1.08

export default defineFinale({
  text: 'Not far from the Seven Sisters and the Suitor, a third waterfall drops into the Geirangerfjord. It slips thinly over the edge, and with the sun behind it, it looks like a veil on the rock. So it is called the Bridal Veil. It is still available.',
  source: 'https://en.wikipedia.org/wiki/Geirangerfjord',

  // The waterfalls in the mountains by Geiranger are the family in the story. He asks, seven sisters say no, and all that water has to go somewhere: down the real fjords to the sea, where he writes the four letters of Møre and they one each of Romsdal. What is missing is the &. That comes from the small fall that has been right under his nose all the time.
  show(stage) {
    const { kit, root, sound, sparks, doors } = stage, ASK = 0.9, NO = 1.75, STEP = 0.26, SAIL = 3.1, SEA = 8.1, WRITTEN = 11.6, COUGH = 13.1, YES = 13.9, ARRIVE = 16.2, AND = 17.2, END = 19.4
    clear(stage)
    const floor = footing(stage), name = spell(NAME, stage), size = WIDE / name.wide, sea = (x: number, y: number, h = 0.05) => V(MID[0] + x * size, h, MID[1] - y * size * TALL), time = { value: 0 }
    for (const d of doors) if (d.path.endsWith('geiranger')) away(root, d.group)

    // ---------- faces in the real mountain ----------
    const dye = (c: string) => new T.MeshStandardMaterial({ color: c, roughness: 0.95 })
    const face = (r: number, skin: string, lips: string, lash: boolean, hair: [Paint, Paint]) => {
      const g = kit.live(root), f = kit.live(g), rock = dye(skin), lids = kit.live(f, 0, 0.12, 0), mouth = kit.live(f, 0, -0.27, 0.5), pupils = kit.live(f, 0, 0.12, 0); g.scale.setScalar(r / 0.6)
      kit.ball(f, rock, 0.6, 0, 0, 0, 0.62, 0.54); kit.ball(f, rock, 0.1, 0, -0.05, 0.54, 0.14, 0.12)
      for (const s of [-1, 1]) { kit.ball(f, '#ffffff', 0.15, s * 0.22, 0.12, 0.43, 0.17, 0.11); kit.ball(pupils, '#22304a', 0.075, s * 0.21, 0, 0.525, 0.09, 0.035); kit.ball(lids, rock, 0.165, s * 0.22, 0, 0.45, 0.185, 0.118); kit.rod(lids, lash ? '#22304a' : '#4a423a', [s * 0.09, -0.09, 0.57], [s * 0.35, -0.09, 0.53], 0.022); if (lash) kit.ball(f, '#e8788a', 0.1, s * 0.36, -0.12, 0.43, 0.07, 0.03) }
      kit.ball(mouth, lips, 0.13, 0, 0, 0, 0.06, 0.05)
      for (let k = 0; k < 11; k++) { const a = (k / 10 - 0.5) * 2.7; kit.ball(f, hair[k % 2], 0.17, Math.sin(a) * 0.55, 0.16 + Math.cos(a) * 0.48, -0.02 + 0.12 * Math.cos(a), 0.2, 0.26) }
      if (lash) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kit.ball(f, hair[k % 2], 0.15 - k * 0.012, s * (0.62 + 0.02 * k), 0.1 - k * 0.2, 0.08, 0.19, 0.17)
      return { g, f, lids, mouth, pupils }
    }
    const water: Paint = kit.lit('#e4f6fc'), blue: Paint = kit.lit('#9ad4ea'), moss: [Paint, Paint] = ['#4f7a45', '#5f8a4e'], SKIN = ['#b9a994', '#a9b0a6', '#c2ab98', '#a8a49e', '#b8b094', '#c0a79c', '#aab2ae'], R = 0.155
    /** The front of the mountain at x, as high as y, above the fjord. */
    const wall = (x: number, y: number) => { let z = x < 8.5 ? -10.3 : -10.85; while (z > -12.3 && floor(x, z) < y) z -= 0.03; return z }
    const sisters = SKIN.map((c, i) => { const x = 7.42 + i * 0.245, y = [0.62, 0.74, 1.12, 0.94, 1.22, 1, 0.78][i], f = face(R, c, '#d8485e', true, [water, blue]); f.g.position.set(x, y, wall(x, y) + 0.05); return { ...f, x, y, i, at: NO + i * STEP } })
    const he = face(0.3, '#a99c88', '#a8483f', false, moss), she = face(0.2, '#c9b8a8', '#d8485e', true, [water, blue]), HIM = V(10.25, 1.5, -10.95), HER = V(9.85, 1.1, -9.75); he.g.position.copy(HIM); she.g.position.copy(HER)
    for (let k = 0; k < 13; k++) { const a = (k / 12 - 0.5) * 3.1; kit.ball(he.f, k % 2 ? water : blue, 0.17, Math.sin(a) * 0.5, -0.12 - Math.cos(a) * 0.46, 0.2 + 0.18 * Math.cos(a), 0.21, 0.16) } for (const s of [-1, 1]) { kit.ball(he.f, water, 0.16, s * 0.15, -0.17, 0.53, 0.06, 0.07).rotation.z = -s * 0.25; kit.ball(he.f, '#5a5148', 0.13, s * 0.21, 0.33, 0.47, 0.035, 0.05).rotation.z = -s * 0.12 }
    const veil = kit.live(she.f), lace = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.78, side: T.DoubleSide, roughness: 0.9, depthWrite: false })
    { const g = new T.SphereGeometry(0.86, 26, 14, 0, TAU, 0, 1.75), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const y = at.getY(i), a = Math.atan2(at.getZ(i), at.getX(i)), low = Math.max(0, 0.45 - y), open = Math.max(0, Math.sin(a)); at.setXYZ(i, at.getX(i) * (1 + low * 0.35), y - low * 0.75 + open ** 0.7 * low * 1.5, at.getZ(i) * (1 + low * 0.2) - open * low * 0.6) } g.computeVertexNormals(); kit.mesh(veil, g, lace); for (let i = 0; i < 9; i++) kit.ball(veil, i % 2 ? '#ffffff' : '#f7b6c6', 0.12, Math.cos((i / 9) * TAU) * 0.46, 0.76, Math.sin((i / 9) * TAU) * 0.46, 0.1) }
    const said = sisters.map(({ g }) => { const b = speech(kit, root, 'NEI'); b.position.copy(g.position).add(V(0, 0.42, 0.1)); return b }), ja = speech(kit, root, 'JA!'); ja.position.copy(HER).add(V(-0.28, 0.5, 0.15)); const ask = speech(kit, root, '♥ ?'); ask.position.copy(HIM).add(V(0.5, 0.55, 0.1))

    // ---------- down the mountain ----------
    const T1: [string, string] = ['#3fa9d8', '#dff5ff'], T2: [string, string] = ['#a9dcf0', '#ffffff'], T3: [string, string] = ['#f07fa8', '#fff0f5']
    const down = (points: P2[], half: number, tone: [string, string]) => { const c = new T.CatmullRomCurve3(points.map(([x, z]) => V(x, 0, z))), l = c.getSpacedPoints(50).map((p) => p.setY(Math.max(0.02, floor(p.x, p.z)) + 0.05)); return river(root, l, (k) => half * (0.6 + 0.6 * k), tone, time) }
    const falls = sisters.map(({ x, y }) => { const n = 26, l = Array.from({ length: n + 1 }, (_, i) => { const h = lerp(y - 0.12, 0.02, i / n), u = x + 0.03 * Math.sin(i * 0.7 + x * 9); return V(u, h, wall(u, h) + 0.05) }); return river(root, l, (k) => 0.05 + 0.03 * k, T2, time, () => V(1, 0, 0)) })
    const his = down([[10.2, -10.75], [9.95, -10.85], [9.75, -11.1], [9.5, -11.32], [9.15, -11.2]], 0.1, T1), hers = down([[9.8, -9.62], [9.55, -9.7], [9.3, -9.95], [9.0, -10.1], [8.7, -10.1]], 0.08, T3)
    // ---------- through the fjords to the sea ----------
    const fjord = FJORD.slice(10), course = (side: number, more: P2[]) => { const c = new T.CatmullRomCurve3([...fjord.map(([x, z], i) => { const [a, b] = fjord[Math.max(0, i - 1)], [d, e] = fjord[Math.min(fjord.length - 1, i + 1)], l = Math.hypot(d - a, e - b); return V(x - ((e - b) / l) * side, 0.045, z + ((d - a) / l) * side) }), ...more.map(([x, z]) => V(x, 0.045, z))], false, 'centripetal'); return c.getSpacedPoints(420) }
    const teams = [[0, 1, 2, 3], [7, 8, 9, 10, 11, 12, 13], [5]].map((ls) => name.strokes.filter((s) => ls.includes(s.letter))), pens = [writer(teams[0], SEA, WRITTEN - 0.4), writer(teams[1], SEA + 0.2, WRITTEN), writer(teams[2], ARRIVE, AND)], begin = teams.map((t) => { const p = t[0].at(0), v = sea(p.x, p.y); return [v.x, v.z] as P2 }), gap = MID[1] - 0
    const ways = [course(-0.13, [[13.4, 7.6], [10.5, 9.6], [6, 10.4], [0, 10.5], [-3.6, 10.9], [-4.9, 12.2], begin[0]]), course(0.13, [[14.2, 9], [13.2, 12.6], [10, gap - 0.05], [4, gap], [-2, gap], [-6, gap + 0.2], [-6.8, 15.8], begin[1]]), course(0, [[14, 8], [12.4, 11.4], begin[2]])]
    const runs = [river(root, ways[0], (k) => 0.13 + 0.09 * k, T1, time), river(root, ways[1], (k) => 0.13 + 0.09 * k, T2, time), river(root, ways[2], (k) => 0.17 + 0.05 * k, T3, time)]
    const far = [(t: number) => runs[0].long * part(t, SAIL, SEA) ** 1.12, (t: number) => runs[1].long * part(t, SAIL + 0.25, SEA + 0.2) ** 1.12, (t: number) => runs[2].long * part(t, YES + 0.35, ARRIVE) ** 1.2]
    // The name is a current in the sea, with a crest along its middle.
    const LONG = Math.max(...pens.map((p) => p.long)) + 2, page = ink(teams.flat(), teams.flatMap((_, i) => pens[i].starts.map((s) => s + i * LONG)), name.wide, 2.36), u = { page: { value: page.map }, time, w0: { value: 0 }, w1: { value: 0 }, w2: { value: 0 } }
    const sheet = new T.Mesh(new T.PlaneGeometry(page.W * size, page.H * size * TALL).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 p;uniform sampler2D page;uniform float time,w0,w1,w2;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec4 k=texture2D(page,p);float i=floor(k.g/${LONG.toFixed(3)}),s=k.g-i*${LONG.toFixed(3)},far=i<.5?w0:i<1.5?w1:w2;if(s>far)discard;
        float q=n(vec2(p.x*90.,p.y*40.)+vec2(time*1.3,0.)),r=n(vec2(s*9.-time*7.,k.r*30.)),e=1.-smoothstep(.092+.02*q,.118+.02*q,k.r),halo=(1.-smoothstep(.1,.2,k.r))*.35;
        vec3 deep=i<.5?vec3(.30,.72,.93):i<1.5?vec3(.72,.9,.97):vec3(.96,.45,.64),c=mix(deep,vec3(1.),smoothstep(.45,.75,r)*.75+.8*smoothstep(.07,.1,k.r)+exp(-(far-s)*4.));
        gl_FragColor=vec4(mix(vec3(.05,.25,.42),c,e),max(e,halo));}` }))
    sheet.position.set(MID[0], 0.05, MID[1]); sheet.userData.keep = sheet.userData.ghost = true; sheet.renderOrder = 3; root.add(sheet)

    const head = (i: number) => (t: number) => { const w = ways[i], k = Math.min(419.99, (far[i](t) / runs[i].long) * 419), n = Math.floor(k); return V().lerpVectors(w[n], w[Math.min(419, n + 1)], k - n) }, CLOSE: [number, number, number] = [9.05, 1.05, -10.8], ALL: [number, number, number] = [1.6, 0, 5.2]
    const splash = (at: number, v: () => T.Vector3, n: number): Cue => [at, () => { sound.hiss({ from: 1900, to: 500, dur: 0.35, vol: 0.1 }); sparks.burst(v(), { n, colors: ['#ffffff', '#bfe9f6'], up: 1.2, speed: 0.8, size: 0.04 }) }]
    return {
      seconds: END,
      cues: [
        [0.35, () => sound.tune('55:.5 60:.5 64:1.5', { bpm: 210, voice: 'brass', vol: 0.09 })], [ASK, () => sound.hiss({ from: 900, to: 1500, dur: 1.4, vol: 0.1 })], ...sisters.map(({ at, i }): Cue => [at, () => { sound.note([76, 74, 72, 71, 69, 67, 64][i], { voice: 'wood', dur: 0.12, vol: 0.2 }); sound.note([71, 69, 67, 66, 64, 62, 59][i], { voice: 'wood', dur: 0.14, vol: 0.16, delay: 0.1 }) }]),
        splash(ASK + 0.8, () => V(9.2, 0.1, -11.2), 16), ...sisters.filter((_, i) => i % 2 === 0).map(({ x, at }) => splash(at + 0.55, () => V(x, 0.1, wall(x, 0.03) + 0.1), 8)),
        [SAIL, () => sound.hiss({ from: 500, to: 2200, dur: SEA - SAIL, vol: 0.13 })], ...Array.from({ length: 18 }, (_, i): Cue => [SAIL + 0.1 + i * 0.27, () => sound.note([57, 60, 64, 67, 69, 72, 64, 67, 69, 72, 76, 74, 67, 69, 72, 76, 79, 76][i], { voice: 'glass', dur: 0.5, vol: 0.08 })]), ...[0, 1, 2].map((i) => chord(sound, SAIL + 0.1 + i * 1.62, [[45, 52], [41, 48], [43, 50]][i], { dur: 1.7, vol: 0.05 })),
        [SEA, () => sound.hiss({ from: 2200, to: 900, dur: WRITTEN - SEA, vol: 0.12 })], ...Array.from({ length: 11 }, (_, i): Cue => [SEA + 0.1 + i * 0.31, () => sound.note([72, 76, 79, 76, 74, 77, 81, 77, 76, 79, 83][i], { voice: 'bell', dur: 0.5, vol: 0.06 })]), chord(sound, SEA + 0.1, [48, 55, 60], { dur: 1.8, vol: 0.05 }), chord(sound, SEA + 1.9, [47, 55, 62], { dur: 1.9, vol: 0.05 }),
        [12.5, () => sound.tune('60:1 59:1 57:2', { bpm: 190, voice: 'brass', vol: 0.07 })], [COUGH, () => { sound.hiss({ from: 1500, to: 900, dur: 0.09, vol: 0.12 }); sound.hiss({ from: 1600, to: 900, dur: 0.12, vol: 0.14, delay: 0.17 }) }], [COUGH + 0.4, () => sound.glide(260, 420, { dur: 0.25, type: 'triangle', vol: 0.12 })],
        [YES, () => { [60, 64, 67, 72].forEach((k) => sound.note(k, { voice: 'organ', dur: 1.4, vol: 0.05 })); sound.tune('79:.5 84:1.5', { bpm: 200, voice: 'bell', vol: 0.12 }) }], [YES + 0.35, () => sound.glide(300, 1100, { dur: ARRIVE - YES - 0.3, type: 'sine', vol: 0.05 })], [YES + 0.35, () => sound.hiss({ from: 700, to: 2600, dur: ARRIVE - YES, vol: 0.12 })],
        chord(sound, AND, [48, 55, 60, 64, 67, 72], { dur: 2.2, vol: 0.05 }), ...Array.from({ length: 9 }, (_, i): Cue => [AND + i * 0.2, () => sound.note([84, 79, 76, 72][i % 4], { voice: 'bell', dur: 0.8, vol: 0.09 })]), [AND, () => { const v = sea(teams[2][0].at(0.5).x, 0); sparks.burst(v, { n: 50, colors: ['#ffd76a', '#ffffff', '#ff9ab0'], up: 2.6, speed: 2, size: 0.09 }) }],
      ],
      shots: [
        { at: 0, turn: -10, pitch: 24, near: 0.13, target: CLOSE }, { at: 2.9, turn: -10, pitch: 25, near: 0.13, target: CLOSE },
        ...follow(head(0), SAIL + 0.5, SEA - 1.3, (t) => ({ turn: lerp(-8, 0, part(t, SAIL, 6)), pitch: lerp(34, 42, part(t, SAIL, 6)), near: lerp(0.24, 0.5, ramp(t, SAIL, SEA)), off: [lerp(0, -1.5, part(t, 5, 7)), 0, 0] })),
        { at: SEA + 0.9, turn: 0, pitch: 45, near: 0.8, target: ALL }, { at: WRITTEN + 0.1, turn: 0, pitch: 45, near: 0.8, target: ALL }, { at: COUGH - 0.2, turn: -6, pitch: 24, near: 0.1, target: [9.8, 1.1, -10.3] }, { at: YES + 0.35, turn: -6, pitch: 24, near: 0.095, target: [9.8, 1.1, -10.3] }, { at: ARRIVE + 0.1, turn: 0, pitch: 45, near: 0.8, target: ALL }, { at: END, turn: 0, pitch: 44, near: 0.8, target: ALL },
      ],
      light: (t) => ({ night: 0, sky: ['#5aa0d8', '#ffe2b8'], sun: '#fff0d0', much: 0.7 * hold(t, 0, 1, END - 1, END) }),
      play(t) {
        time.value = t; u.w0.value = t < SEA ? -1 : pens[0].far(t) + 0.02; u.w1.value = t < SEA + 0.2 ? -1 : pens[1].far(t) + 0.02; u.w2.value = t < ARRIVE ? -1 : pens[2].far(t) + 0.02
        // He sings, she and she and she says no, and sends him her water after his.
        const sing = hold(t, 0.35, 0.45, 1.3, 1.5), sad = hold(t, NO + 0.6, NO + 1.6, COUGH + 0.3, COUGH + 0.6), turn = ramp(t, COUGH + 0.35, COUGH + 0.65), glad = ramp(t, YES, YES + 0.2)
        he.f.rotation.set(0.35 * sad - 0.12 * sing, -0.75 * hold(t, 0.1, 0.4, NO + 0.8, NO + 1.4) - 0.35 * turn, 0.06 * Math.sin(t * 9) * sing + 0.05 * Math.sin(t * 12) * glad); if (turn) he.f.rotation.x = 0.35 * turn; he.mouth.scale.set(1 + 0.4 * sing + 0.6 * glad, 1 + 2 * sing * Math.abs(Math.sin(t * 9)) + 0.8 * glad, 1); he.lids.position.y = 0.12 + 0.3 * ramp(t, 0.05, 0.3) - 0.17 * sad; he.pupils.position.set(-0.03 * (1 - turn), 0.12 - 0.05 * turn, 0)
        his.run(his.long * 1.05 * part(t, ASK, ASK + 0.8)); ask.visible = t > 0.45 && t < 1.75; ask.scale.setScalar(Math.max(0.01, 0.8 * pop(part(t, 0.45, 0.7)) * (1 - ramp(t, 1.5, 1.7))))
        sisters.forEach(({ f, lids, mouth, at }, i) => {
          const on = ramp(t, at - 0.3, at - 0.1), no = hold(t, at, at + 0.05, at + 0.45, at + 0.7), wow = ramp(t, YES, YES + 0.2); f.rotation.set(-0.08 * no, 0.55 * no * Math.sin((t - at) * 17) + 0.4 * wow, 0.04 * Math.sin(t * 2 + i)); lids.position.y = 0.12 + 0.3 * on - 0.06 * on * (1 - wow); mouth.scale.set(1 - 0.3 * no, 1 + 1.6 * no + 1.6 * wow, 1)
          falls[i].run(falls[i].long * 1.05 * part(t, at + 0.05, at + 0.6)); const b = said[i]; b.visible = t > at && t < at + 1.1; b.scale.setScalar(Math.max(0.01, 0.62 * pop(part(t, at, at + 0.18)) * (1 - ramp(t, at + 0.85, at + 1.05))))
        })
        // She has been there all the time.
        const wake = ramp(t, COUGH - 0.1, COUGH + 0.15), cough = boing(t, COUGH, 32, 7); she.lids.position.y = 0.12 + 0.3 * wake * (1 - hold(t, YES + 0.02, YES + 0.12, YES + 0.2, YES + 0.3)); she.f.rotation.set(-0.3 * glad - 0.3 * wake * (1 - glad) + 0.12 * cough, 0.4 * wake, 0.1 * Math.sin(t * 10) * glad); she.mouth.scale.set(1 + 0.8 * glad, 1 + 0.8 * Math.abs(cough) + 0.8 * glad, 1); she.g.visible = t > COUGH - 1.2
        const on = part(t, YES, YES + 0.3); veil.visible = on > 0; veil.scale.setScalar(Math.max(0.01, pop(on))); ja.visible = t > YES && t < ARRIVE; ja.scale.setScalar(Math.max(0.01, 0.85 * pop(part(t, YES, YES + 0.2)))); hers.run(hers.long * 1.05 * part(t, YES + 0.05, YES + 0.5))
        // The rivers run dry again behind the writing.
        const dry = [ramp(t, SEA + 0.4, WRITTEN - 0.4), ramp(t, SEA + 0.5, WRITTEN), ramp(t, ARRIVE + 0.1, AND + 0.4)]; runs.forEach((r, i) => r.run(far[i](t), r.long * 1.02 * dry[i]))
      },
    }
  },
})
