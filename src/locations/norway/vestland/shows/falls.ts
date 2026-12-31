import * as T from 'three'
import { TAU, dice, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, onLand, pace, pen } from '@/engine/stagecraft'
import { doll, limb, many, trail, wayfinder } from '../parts'
import { HOUSE, bedding, chart, clear, county, isTall, reachOf, repaint, seen, spelt } from '../stage'

export const title = 'Somebody turned on the waterfall'

export default defineFinale({
  text: 'Two of the tallest waterfalls in Vestland, Tyssestrengene and Ringedalsfossen, drop about 300 metres straight down. But you can only see them when it has rained far more than usual. The rest of the time they are in a pipe, on their way to work.',
  source: 'https://snl.no/Vestland',

  // It rains, it gets dark, and the lamp by the Sognefjord does not work. High up in the mountains somebody turns a wheel. The water writes the name on the heights, runs down through the real valleys and fjords, and there is light in one village after the other. Until somebody goes to bed and does what she has always done.
  show(stage) {
    const { kit, root, sound, perform } = stage, tall = isTall(), VALVE = 2.8, POUR = 4.1, FULL = 8.9, SPIN = 9.9, LIT = 10.8, BED = 14.6, OFF = 15.55, ON = 16.75, END = 19.2
    clear(stage, 'telavag', ...(tall ? ['finse'] : [])); const land = county(stage)

    // ---------- the name up on the heights, a dam above it, and a flat spot by the fjord ----------
    const name = onLand(stage, spelt(tall), land.ground, tall ? { at: [1.2, -11.4], wide: 10.4 } : { at: [1.6, -12.1], wide: 21 }), line = pen(name.strokes, 0.1), reach = reachOf(name.strokes, line.starts, (x, y) => name.put(x, y)), v0 = name.put(name.strokes[0].at(0).x, name.strokes[0].at(0).y), DAM = V(v0.x - 0.75, 1.62, v0.z - 0.75), HOME = V(-2.75, 0.3, 6.85)
    const { bed, floor } = bedding(land.ground, reach, 0.85, 0.32, 0.72, [[DAM.x, DAM.z - 0.3, 0.95, DAM.y], [HOME.x + 0.75, HOME.z + 0.15, 1.05, HOME.y]]), put = (x: number, y: number, z = 0, out = V()) => { name.put(x, y, 0, out); return out.setY(floor(out.x, out.z) + 0.06 + z) }
    land.aside((x, z, kind) => (Math.hypot(x - HOME.x - 0.75, z - HOME.z - 0.5) < 1.5 || (kind === HOUSE && reach(x, z).far < 0.4) || Math.hypot(x - DAM.x, z - DAM.z) < 1.3 ? 0 : -1))

    // ---------- where the water goes: down the nearest valley, and then the fjord ----------
    const seek = wayfinder((x, z) => { const h = land.ground(x, z); return h < 0.03 ? 0.03 : 0.12 + h }, 21, 0.2, { steep: 3, high: 5, wet: 0, inside: (x, z) => Math.hypot(x / 26, z / 18.6) < 1 }), foot = (l: number): P2 => { const s = name.strokes.filter((q) => q.letter === l), a = s.flatMap((q) => [0, 0.25, 0.5, 0.75, 1].map((k) => q.at(k))).sort((p, q) => p.y - q.y)[0], p = put(a.x, a.y); return [p.x, p.z + 0.05] }
    const low = tall ? [5, 5, 6, 7, 8] : [0, 1, 3, 5, 7], WAYS: P2[][] = [[foot(low[0]), [-13.6, -7.2], [-16.4, -1.2], [-16.9, 5.0], [-14.6, 10.2]], [foot(low[1]), [-7.6, -8.6], [-10.3, 0.2], [-11.1, 5.4], [-10, 11]], [foot(low[2]), [-3.9, -4], [-4, 1], [-4, 5.6], [HOME.x - 0.75, HOME.z - 0.2], [HOME.x - 0.3, HOME.z - 0.1]], [foot(low[3]), [3.4, -0.9], [3.6, 3.2], [6.2, 7.4], [5.9, 10.4]], [foot(low[4]), [7, -0.8], [8.6, 1.5], [11.6, 2.7], [11.4, 7]]]
    const u = { bed, time: { value: 0 }, live: { value: 0 }, there: { value: 0 }, front: { value: 0 }, pools: { value: chart((x, z) => { let s = 0; for (const h of land.houses) { const d = (h.x - x) ** 2 + (h.z - z) ** 2; if (d < 1.2) s += 0.8 * Math.exp(-d / 0.11) } return s }, 336, 240) } }
    const flow = (run: { value: number } | null) => new T.ShaderMaterial({
      uniforms: { ...u, run: run ?? { value: 999 } }, side: T.DoubleSide, vertexShader: `${run ? 'attribute float far;' : 'const float far=0.;'}varying vec3 w;varying float d;void main(){d=far;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform float time,live,run;varying vec3 w;varying float d;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){if(d>run+.4*n(vec2(w.x*9.,time*4.)))discard;float s=.6*n(vec2(w.x*7.-time*2.,w.z*6.-time*3.))+.4*n(vec2(w.x*15.,w.z*13.-time*7.));
          vec3 c=mix(vec3(.36,.62,.78),vec3(.90,.98,1.),smoothstep(.25,.6,s));c=mix(c*.8,mix(vec3(1.,.80,.42),vec3(1.,.98,.86),smoothstep(.2,.6,s))*1.1,live);gl_FragColor=vec4(c,1.);}`,
    })
    const water = flow(null), text = band(root, name.strokes, line.starts, water, { half: 0.085, step: 0.03, put }), paper = kit.live(root)
    const streams = WAYS.map((stops, i) => {
      const run = { value: 0 }, pts = stops.slice(1).flatMap((b, k) => seek(stops[k], b).slice(k ? 1 : 0)), m = trail(kit, paper, flow(run), pts, 0.17, (x, z) => Math.max(0.03, floor(x, z)), 0.05) as T.Mesh & { curve: T.Curve<T.Vector3> }, long = m.curve.getLength(), n = m.geometry.attributes.position.count
      m.geometry.setAttribute('far', new T.Float32BufferAttribute(Array.from({ length: n }, (_, k) => ((k >> 1) / (n / 2 - 1)) * long), 1)); m.userData.keep = m.userData.ghost = true; m.castShadow = false; return { run, long, at: FULL - 1.5 + i * 0.22 }
    })
    
    // The county in the dark: a pool of light around every house, as soon as the news gets there.
    repaint(stage, land, 'vestland falls', u, {
      head: 'uniform sampler2D bed,pools;uniform float live,there,front;vec2 uvOf(vec2 a){return a*vec2(1./56.,1./40.)+.5;}',
      shape: 'vec2 at=home.z==0.||home.z==4.?w.xz:home.xy;w.y+=(texture2D(bed,uvOf(at)).r-.5)*2.*there;if(home.w>=0.)w.y-=1.4*there;',
      color: `c*=mix(1.,mix(.4,.62,live),there);float on=live*smoothstep(0.,1.2,front-distance(w.xz,vec2(${HOME.x.toFixed(2)},${HOME.z.toFixed(2)})));glow=vec3(1.,.62,.24)*texture2D(pools,uvOf(w.xz)).r*on*.62*(home.z==0.?1.:.55);`,
      lamp: `float on=live*smoothstep(0.,1.,front-distance(w.xz,vec2(${HOME.x.toFixed(2)},${HOME.z.toFixed(2)})));c=mix(c*mix(1.,.5,there),vec3(1.,.72,.35),on);glow=vec3(1.,.66,.26)*1.5*on;`,
    })
    const rain = many(root, new T.BoxGeometry(0.014, 0.3, 0.014), new T.MeshBasicMaterial({ color: '#b9d3e4', transparent: true, opacity: 0.5 }), 520), sources = [V(HOME.x + 0.8, 0, HOME.z), V(DAM.x, 0, DAM.z + 0.4)]

    // ---------- the dam ----------
    const dam = kit.live(root, DAM.x, DAM.y - 0.05, DAM.z); kit.box(dam, '#b9b6ab', 1.7, 0.42, 0.22); kit.box(dam, '#cfccc0', 1.76, 0.05, 0.28, 0, 0.42, 0); kit.box(dam, '#8d9290', 1.8, 0.34, 0.95, 0, 0, -0.55); kit.box(dam, kit.water('#2f6f86', '#8fc4d2'), 1.62, 0.36, 0.85, 0, 0, -0.52); kit.box(dam, '#3a4046', 0.26, 0.2, 0.02, 0.5, 0.02, 0.112)
    const rail = (x: number) => kit.rod(dam, '#d8dde1', [x, 0.46, 0.12], [x, 0.66, 0.12], 0.01); [-0.8, -0.4, 0, 0.4, 0.8].forEach(rail); kit.rod(dam, '#d8dde1', [-0.8, 0.66, 0.12], [0.8, 0.66, 0.12], 0.01)
    const wheel = kit.live(dam, 0.5, 0.74, 0.06); kit.ring(wheel, '#d8372f', 0.17, 0.022); for (let i = 0; i < 3; i++) kit.box(wheel, '#d8372f', 0.32, 0.024, 0.02, 0, -0.012, 0).rotation.z = (i * Math.PI) / 3; kit.rod(dam, '#8d969c', [0.5, 0.3, 0.05], [0.5, 0.74, 0.05], 0.022)
    const keeper = doll(kit, dam, '#ffc928', { hat: '#ffc928', trousers: '#ffc928' }), hands = [-1, 1].map((s) => limb(kit, keeper, '#ffc928', s)); keeper.position.set(0.5, 0.47, -0.16); keeper.scale.setScalar(1.3)
    const gush = kit.live(root, DAM.x + 0.5, 0, DAM.z + 0.13), chute = band(root, [{ letter: 0, long: 1, at: (k) => new T.Vector2(k, 0), way: () => new T.Vector2(1, 0) }], [0], water, { half: 0.11, put: (k, y) => { const x = lerp(DAM.x + 0.5, v0.x + 0.02, k), z = lerp(DAM.z + 0.14, v0.z, k); return V(x + y * 0.6, lerp(DAM.y + 0.14, floor(x, z) + 0.05, Math.min(1, k * 3)), z + y * 0.6) } }); void gush

    // ---------- the power station by the fjord, a chair and a switch ----------
    const home = kit.live(root, HOME.x, HOME.y, HOME.z); home.scale.setScalar(0.9); kit.box(home, '#b0aa9b', 0.8, 0.5, 0.55, -0.32, 0, -0.1); kit.cut(home, '#5f6b78', [[-0.35, 0], [0.35, 0], [0, 0.24]], 0.94, -0.32, 0.49, -0.1).rotation.y = Math.PI / 2; for (const x of [-0.56, -0.32, -0.08]) { kit.box(home, '#e6e1d3', 0.17, 0.3, 0.02, x, 0.1, 0.177); kit.box(home, kit.glow('#ffc766', '#5d7389', 1.6), 0.12, 0.25, 0.03, x, 0.125, 0.177) }
    const mill = kit.live(home, 0.32, 0.36, -0.14); { kit.ring(mill, '#5c6670', 0.27, 0.035); kit.disk(mill, '#8d969c', 0.07, 0.1, 0, -0.05, 0).geometry.rotateX(Math.PI / 2); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, c = kit.box(mill, '#c9d3da', 0.1, 0.06, 0.13, Math.cos(a) * 0.29, Math.sin(a) * 0.29 - 0.03, 0); c.rotation.z = a; if (i % 2) kit.rod(mill, '#5c6670', [0, 0, 0], [Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0], 0.016) } }
    const post = kit.live(home, 0.92, 0, 0.2); kit.box(post, '#8a6a4c', 0.08, 0.95, 0.08); kit.box(post, '#e9e4d6', 0.24, 0.3, 0.04, 0, 0.42, 0.05); const lever = kit.live(post, 0, 0.5, 0.08); kit.rod(lever, '#c0703a', [-0.05, 0, 0], [-0.05, 0.19, 0], 0.014); kit.rod(lever, '#c0703a', [0.05, 0, 0], [0.05, 0.19, 0], 0.014); kit.rod(lever, '#22262e', [-0.08, 0.2, 0], [0.08, 0.2, 0], 0.026)
    kit.rod(post, '#22262e', [0, 0.93, 0], [0.42, 1.02, 0.1], 0.014); kit.cone(post, '#3f7d5a', 0.13, 0.09, 0.42, 0.93, 0.1); kit.ball(post, kit.glow('#ffe2a0', '#8b8a80', 2.4), 0.055, 0.42, 0.91, 0.1); kit.halo(post, '#ffcf86', 1.7, 0.42, 0.88, 0.1, { strength: 0.75 })
    const chair = kit.live(home, 1.42, 0, 0.22); kit.box(chair, '#a5452f', 0.34, 0.16, 0.3, 0, 0.03, 0); kit.box(chair, '#a5452f', 0.34, 0.3, 0.08, 0, 0.16, -0.14); for (const s of [-1, 1]) kit.box(chair, '#8f3a28', 0.07, 0.22, 0.3, s * 0.18, 0.03, 0)
    const gran = doll(kit, home, '#5f7fb0', { skirt: '#7a3f5a', hair: '#e8e6e0' }), arms = [-1, 1].map((s) => limb(kit, gran, '#5f7fb0', s)); kit.ball(gran, '#e8e6e0', 0.045, 0, 0.545, -0.03); for (const s of [-1, 1]) kit.ring(gran, '#33394a', 0.026, 0.005, s * 0.034, 0.435, 0.092); kit.rod(gran, '#33394a', [-0.01, 0.437, 0.095], [0.01, 0.437, 0.095], 0.005)
    const knit = kit.live(gran, 0, 0.25, 0.17); kit.box(knit, '#c8372d', 0.13, 0.13, 0.02, 0, -0.12, 0); kit.box(knit, '#f4efe2', 0.132, 0.02, 0.022, 0, -0.06, 0); for (const s of [-1, 1]) kit.rod(knit, '#e6d6b8', [s * 0.08, 0.05, 0.02], [-s * 0.05, -0.01, 0.02], 0.007); const wool = kit.live(home, 1.14, 0.05, 0.48); kit.ball(wool, '#c8372d', 0.06, 0, 0, 0)
    const zap = kit.live(post, 0, 0.7, 0.12); kit.halo(zap, '#cfe8ff', 1.1, 0, 0, 0, { always: true, strength: 1 })

    const m4 = new T.Matrix4(), power = (t: number) => (t >= LIT && t < OFF) || t >= ON ? 1 : 0, dead = [0.9, 1.15], face3: [number, number, number] = [HOME.x + 0.85, HOME.y + 0.42, HOME.z + 0.2], wide: [number, number, number] = tall ? [0.8, 0.5, -5.6] : [1.2, 0.5, -4.7], up: [number, number, number] = tall ? [1.2, 1.2, -9.6] : [1.4, 1.2, -9.4], click = (at: number, vol = 0.24): Cue => [at, () => { sound.note(50, { voice: 'wood', dur: 0.06, vol }); sound.note(86, { voice: 'wood', dur: 0.03, vol: vol * 0.4 }) }]
    const hum: Cue = [LIT, () => { sound.glide(50, 100, { dur: 0.5, type: 'sawtooth', vol: 0.06 }); [50, 57, 62, 66, 69, 74].forEach((n, i) => sound.note(n, { voice: 'organ', dur: 3, vol: 0.05, delay: i * 0.04 })); sound.tune('74:.5 78:.5 81:.5 86:1.5 85:.5 81:.5 83:1 78:.5 81:2', { bpm: 190, voice: 'glass', vol: 0.1, delay: 0.15 }) }]
    return {
      seconds: END,
      cues: [
        ...beat(0, 1.6, 6, (i) => sound.hiss({ from: 3200, to: 2400, dur: 1.9, vol: 0.05 + 0.004 * i })), ...beat(0.2, 0.17, 9, (i) => sound.note([88, 91, 86][i % 3], { voice: 'wood', dur: 0.03, vol: 0.05 })), ...dead.map((d) => click(d)), [1.6, () => sound.tune('57:.7 56:1.2', { bpm: 150, voice: 'brass', vol: 0.06 })],
        ...beat(VALVE, 0.3, 5, (i) => { sound.glide(620 + i * 40, 480 + i * 40, { dur: 0.24, type: 'triangle', vol: 0.05 }) }), [POUR - 0.3, () => { sound.hiss({ from: 200, to: 1000, dur: 1.4, vol: 0.2 }); sound.glide(45, 70, { dur: 1.6, type: 'triangle', vol: 0.12 }) }],
        ...beat(POUR + 0.2, 0.15, 31, (i) => sound.note([62, 66, 69, 74, 78, 74, 69, 66][i % 8] + [0, 5, 7, 12][i >> 3], { voice: 'glass', dur: 0.5, vol: 0.06 })), ...beat(POUR + 0.2, 1.1, 5, (i) => sound.hiss({ from: 1500 + i * 150, to: 900, dur: 1.3, vol: 0.08 })), ...streams.map(({ at }, i): Cue => [at, () => sound.hiss({ from: 2200 - i * 150, to: 500, dur: 1.7, vol: 0.07 })]),
        ...beat(SPIN, 0.13, 7, (i) => sound.note(43 + i, { voice: 'wood', dur: 0.05, vol: 0.1 })), [SPIN, () => sound.glide(40, 140, { dur: 1, type: 'sawtooth', vol: 0.05 })], click(LIT, 0.3), hum, [LIT + 0.1, () => perform('herring', 'sweater')], ...beat(LIT + 0.2, 0.11, 22, (i) => sound.note(79 + [0, 4, 7, 12, 7, 4][i % 6] + (i > 11 ? 5 : 0), { voice: 'glass', dur: 0.3, vol: 0.035 })),
        [BED - 0.1, () => sound.glide(330, 180, { dur: 0.8, type: 'triangle', vol: 0.09 })], click(OFF, 0.32), [OFF, () => sound.glide(120, 32, { dur: 0.7, type: 'sawtooth', vol: 0.06 })], ...[0.45, 0.6, 0.7].map((d, i): Cue => [OFF + d, () => sound.glide([190, 240, 150][i], [150, 200, 120][i], { dur: 0.4, type: 'sawtooth', vol: 0.035 })]), click(ON, 0.32), chord(sound, ON + 0.02, [50, 57, 62, 66, 69, 74], { dur: 2.3, vol: 0.055 }), [ON + 0.05, () => sound.tune('81:.5 86:.5 90:1.5', { bpm: 240, voice: 'glass', vol: 0.1 })],
      ],
      shots: seen(tall, [
        { at: 0, turn: 6, pitch: 20, near: 0.068, target: face3 }, { at: 1.95, turn: 4, pitch: 19, near: 0.064, target: face3 }, { at: VALVE + 0.15, turn: 4, pitch: 30, near: 0.1, target: [DAM.x + 0.4, DAM.y + 0.35, DAM.z + 0.2] }, { at: POUR + 0.1, turn: 2, pitch: 32, near: 0.11, target: [DAM.x + 0.6, DAM.y + 0.2, DAM.z + 0.3] },
        { at: 6.2, turn: 0, pitch: 46, near: 0.42, high: 0.36, target: up }, { at: FULL - 1, turn: 0, pitch: 47, near: 0.48, high: 0.42, target: up }, { at: FULL - 0.1, turn: 0, pitch: 47, near: 0.48, high: 0.42, target: up }, { at: SPIN, turn: 0, pitch: 38, near: 0.26, target: [HOME.x, 0.4, 2.5] }, { at: LIT - 0.25, turn: 5, pitch: 20, near: 0.085, target: [face3[0] - 0.35, face3[1], face3[2]] }, { at: LIT + 0.2, turn: 5, pitch: 21, near: 0.09, target: [face3[0] - 0.35, face3[1], face3[2]] },
        { at: LIT + 2, turn: 0, pitch: 45, near: 0.6, high: 0.47, target: wide }, { at: BED - 0.9, turn: 0, pitch: 45, near: 0.59, high: 0.47, target: wide }, { at: BED + 0.2, turn: 6, pitch: 19, near: 0.068, target: face3 }, { at: OFF - 0.1, turn: 5, pitch: 19, near: 0.07, target: face3 }, { at: OFF + 0.9, turn: 2, pitch: 34, near: 0.3, high: 0.3, target: [HOME.x + 1.5, 0.5, 0.5] }, { at: ON + 1.1, turn: 0, pitch: 45, near: 0.59, high: 0.47, target: wide }, { at: END, turn: 0, pitch: 45, near: 0.6, high: 0.47, target: wide },
      ]),
      light: (t) => { const on = power(t), dusk = hold(t, 0, 0.5, END - 0.4, END + 0.2); return { night: on * 0.8, sky: ['#1f2d46', '#4b5c74'], sun: '#8fa8d0', much: 0.94 * dusk, dim: lerp(1, on ? 0.95 : 0.44, dusk) } },
      play(t) {
        const on = power(t); u.time.value = t; u.there.value = hold(t, 0, 0.6, END - 0.35, END); u.live.value = on * (0.94 + 0.06 * Math.sin(t * 40) * (t < LIT + 0.4 || (t > ON && t < ON + 0.4) ? 4 : 0.2)); u.front.value = t < OFF ? 1.5 + 26 * part(t, LIT, LIT + 2.6) : 60
        const d = pace(t, POUR + 0.35, FULL, 0.06) * line.long; text.shown(t > POUR + 0.35 ? d : -1); chute.shown(part(t, POUR - 0.2, POUR + 0.4) * 1.001 || -1); streams.forEach(({ run, long, at }) => { run.value = t < at ? -9 : long * part(t, at, at + 2.1) ** 0.85 })
        mill.rotation.z = -Math.max(0, t - SPIN) * 7 * ramp(t, SPIN, SPIN + 1.2)
        wheel.rotation.z = -Math.min(1.6, Math.max(0, t - VALVE)) * 3.6; const work = hold(t, VALVE - 0.1, VALVE + 0.1, VALVE + 1.6, VALVE + 1.8), cheer = hold(t, LIT + 0.2, LIT + 0.5, OFF, OFF + 0.2) + ramp(t, ON + 0.2, ON + 0.5)
        keeper.rotation.z = 0.16 * Math.sin((t - VALVE) * 9.5) * work; keeper.position.y = 0.47 + 0.09 * Math.abs(Math.sin(t * 7)) * cheer * hold(t, LIT, LIT + 0.2, LIT + 2, LIT + 2.4); hands.forEach((h, i) => { h.rotation.x = -1.35 - 0.35 * Math.sin((t - VALVE) * 9.5 + i * Math.PI) * work - 1.3 * cheer; h.rotation.z = (i ? 1 : -1) * 0.5 * cheer })
        // She knits in the dark, tries the switch, and then again when the wheel has begun to turn.
        const up = hold(t, 0.35, 0.7, 1.9, 2.3) + hold(t, SPIN + 0.1, SPIN + 0.6, LIT + 1, LIT + 1.5) + ramp(t, BED - 0.3, BED + 0.1), sit = 1 - Math.min(1, up), at = 1.42 * sit + 1.16 * (1 - sit); gran.position.set(at, 0.13 * sit + 0.05 * hop(up % 1, 0, 1), 0.3 + 0.1 * (1 - sit)); gran.rotation.y = lerp(0, -1.45, 1 - sit) + 1.3 * hold(t, OFF - 0.02, OFF + 0.35, ON - 0.5, ON - 0.25) + 1.3 * ramp(t, ON + 0.1, ON + 0.5); gran.rotation.x = 0.14 * sit * (1 - on)
        const pull = hold(t, 0.72, 0.85, 1.3, 1.5) + hold(t, LIT - 0.35, LIT - 0.1, LIT + 0.2, LIT + 0.5) + hold(t, OFF - 0.35, OFF - 0.1, OFF + 0.12, OFF + 0.35) + hold(t, ON - 0.3, ON - 0.1, ON + 0.1, ON + 0.3), yawn = hold(t, BED + 0.05, BED + 0.25, BED + 0.5, BED + 0.7)
        arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-1.2 * sit - 0.12 * Math.sin(t * 11 + i * 3) * sit - (i ? 1.75 * pull : 0) - 2.7 * yawn, 0, -s * 0.3 * sit + s * 0.5 * yawn) }); knit.visible = sit > 0.5; knit.rotation.z = 0.1 * Math.sin(t * 11); wool.rotation.x = t * 2
        lever.rotation.x = 2.3 * (1 - Math.min(1, on + hold(t, dead[0] - 0.06, dead[0], dead[1] - 0.04, dead[1]))); zap.visible = (t > LIT && t < LIT + 0.18) || (t > ON && t < ON + 0.18)
        const wetness = 1 - 0.8 * ramp(t, FULL, LIT + 1); for (let i = 0; i < 520; i++) { const k = (t * (1.5 + 0.5 * dice(i, 2)) + dice(i, 3)) % 1, s = i / 520 < wetness ? 1 : 0.001, o = i < 90 ? sources[t < 2.4 || t > 9.5 ? 0 : 1] : null; rain.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(o ? o.x + (dice(i, 1) - 0.5) * 4 : lerp(-19, 19, dice(i, 1)) + 0.3 * k, lerp(o ? 3 : 5, 0.3, k), o ? o.z + (dice(i, 5) - 0.8) * 3 : lerp(-14, 13, dice(i, 5)))) } rain.instanceMatrix.needsUpdate = true
      },
    }
  },
})
