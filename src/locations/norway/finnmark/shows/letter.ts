import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { river } from '@/engine/landscape'
import { spell } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, away, band, beat, chord, follow } from '@/engine/stagecraft'
import { NAME, along, chart, clear, county, lay, repaint, toss } from '../stage'

export const title = 'Sorry, did I wake you?'
/** Eight of the places where the coastal ship really calls, in the right order: one for every letter. [latitude, longitude, when the ship says hello] */
const PORTS: [string, number, number, number][] = [['Hammerfest', 70.664, 23.68, 1.75], ['Havøysund', 70.997, 24.66, 3.05], ['Honningsvåg', 70.98, 25.97, 4.95], ['Kjøllefjord', 70.946, 27.35, 5.85], ['Mehamn', 71.035, 27.85, 6.75], ['Berlevåg', 70.857, 29.09, 7.7], ['Båtsfjord', 70.635, 29.72, 8.55], ['Vardø', 70.375, 31.11, 9.4]]
/** The letters lie in the sea outside, on a bow along the coast. */
const RX = 21, RZ = 17.6, SIZE = 2.9, XS = [-11.9, -8.9, -5.4, -1.2, 3.5, 8.2, 12.2, 15.9]

export default defineFinale({
  text: 'Before the coastal ship began in 1893, a letter from the middle of Norway to Hammerfest was on its way for three weeks in summer and five months in winter. With the ship it took seven days.',
  source: 'https://en.wikipedia.org/wiki/Hurtigruten',

  // Polar night. The ship calls at one real harbour after the other and says hello with its horn. The windows go on, and their light falls on the black sea as a letter. Only Havøysund sleeps on. Luckily there is a parcel for Havøysund, and it is an alarm clock.
  show(stage) {
    const { kit, root, sound, sparks, locate } = stage; clear(stage, (p) => p.z < -14.45 || (p.x < -10 && p.z < -11))
    for (const o of root.parent?.children ?? []) if (o instanceof T.Mesh && o.material instanceof T.ShaderMaterial && o.material.blending === T.AdditiveBlending) away(root, o) // the northern lights would hang in front of it
    const H = 0.6, GAP = 10.5, SHAKE = 11.75, RING = 12.25, WAKE = 13.2, OUT = 13.6, TOOT = 14.6, SLAM = 15.55, OFF = 16.55, AGAIN = 17.35, END = 19.5
    const land = county(stage), floor = (x: number, z: number) => Math.max(0, land.ground(x, z)), ports = PORTS.map(([name, la, lo, at]) => { const p = locate(la, lo); return { name, x: p.x, z: p.z, at } })

    // ---------- light on the water ----------
    const word = spell(NAME, { sky: () => V(), facing: () => 0, reach: 1 }), mids = XS.map((_, l) => { const xs = word.strokes.filter((s) => s.letter === l).flatMap((s) => Array.from({ length: 13 }, (_, k) => s.at(k / 12).x)); return (Math.min(...xs) + Math.max(...xs)) / 2 })
    const put = (l: number) => (x: number, y: number, z = 0) => { const u = (x - mids[l]) * SIZE, x0 = XS[l], z0 = -RZ * Math.sqrt(1 - (x0 / RX) ** 2), n = V((x0 / RX) * (RZ / RX), 0, z0 / RZ).normalize(), v = y * SIZE; return V(x0 - n.z * u + n.x * v, 0.03 + z, z0 + n.x * u + n.z * v) }
    const time = { value: 0 }, shine = () => new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { time, on: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `uniform float time,on;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float s=.55*n(vec2(w.x*2.6+time*.5,w.z*8.-time*1.4))+.45*n(vec2(w.x*5.-time*.7,w.z*17.+time*2.));gl_FragColor=vec4(mix(vec3(.93,.50,.12),vec3(1.,.90,.58),smoothstep(.3,.6,s)),min(1.,on));}`,
    })
    const letters = XS.map((_, l) => { const S = word.strokes.filter((s) => s.letter === l), starts = S.map((_, i) => S.slice(0, i).reduce((a, s) => a + s.long, 0)), sheer = shine(), b = band(root, S, starts, sheer, { half: 0.082, step: 0.05, put: put(l) }), long = S.reduce((a, s) => a + s.long, 0), v = S[0].at(0), first = put(l)(v.x, v.y); return { b, long, sheer, first } })
    // What the windows of a harbour let out over the bay.
    const spill = ports.map((p, l) => { let from = V(p.x, 0, p.z); const to = letters[l].first, dir = to.clone().sub(from); for (let k = 0; k < 1; k += 0.02) if (floor(p.x + dir.x * k, p.z + dir.z * k) < 0.02) { from = V(p.x + dir.x * k, 0, p.z + dir.z * k); break } const c = Array.from({ length: 24 }, (_, i) => V(lerp(from.x, to.x, i / 23), 0.025, lerp(from.z, to.z, i / 23))); return river(root, c, (k) => lerp(0.1, 0.2, k), ['#8a5320', '#ffdc8c'], time) })

    // Where somebody sleeps: the most level spot in Havøysund, with nobody in front of it.
    let NEST = V(ports[1].x, 0, ports[1].z), best = 1e9; for (let x = -8.4; x < -5.2; x += 0.1) for (let z = -13.4; z < -11.2; z += 0.1) { const h = [floor(x, z), ...[0, 1, 2, 3, 4, 5].map((i) => floor(x + 0.36 * Math.cos(i * 1.05), z + 0.36 * Math.sin(i * 1.05)))], lo = Math.min(...h), hi = Math.max(...h), bad = lo < 0.08 ? 99 : (hi - lo) * 6 + Math.hypot(x - NEST.x, z - NEST.z) * 0.12 - (13.4 + z) * -0.25; if (bad < best) { best = bad; NEST.set(x, hi, z) } } NEST = NEST.clone()
    const room = (x: number, z: number) => Math.abs(x - NEST.x) < 0.9 && z > NEST.z - 0.6 && z < NEST.z + 2.2

    // ---------- the county in the dark: every window has its own time ----------
    const wakes = (x: number, z: number) => { const far = ports.map((p) => Math.hypot(p.x - x, p.z - z)), l = far.indexOf(Math.min(...far)), d = far[l]; return l !== 1 && d < 4.6 ? ports[l].at + 0.25 + 0.17 * d + 0.15 * dice(x, z) : AGAIN + 0.1 + far[1] * 0.05 }, lamps = land.lamps.map((l) => ({ ...l, at: wakes(l.x, l.z) })), close = (x: number, z: number) => lamps.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a), lamps[0])
    land.aside(room)
    for (const m of land.own) { const h = m.geometry.attributes.home as T.BufferAttribute; for (let v = 0; v < h.count; v++) if (h.getW(v) !== 1) h.setW(v, close(h.getX(v), h.getY(v)).at); h.needsUpdate = true }
    const u = { time, pools: { value: chart((x, z) => { let s = 0; for (const l of lamps) { const d = (l.x - x) ** 2 + (l.z - z) ** 2; if (d < 1.4) s += 0.75 * Math.exp(-d / 0.13) } return s }, 400) }, whens: { value: chart((x, z) => { const l = close(x, z); return Math.hypot(l.x - x, l.z - z) < 1.6 ? l.at / 25 : 1 }, 400) } }
    repaint(stage, land, 'finnmark letter', u, {
      head: 'uniform sampler2D pools,whens;uniform float time;',
      color: 'c*=.8;float on=smoothstep(0.,.35,time-texture2D(whens,w.xz/50.+.5).r*25.);glow=vec3(1.,.60,.22)*texture2D(pools,w.xz/50.+.5).r*on*(home.z==0.?.5:.022);', shape: 'if(home.w==1.)w.y-=1.4;',
      lamp: `float on=smoothstep(0.,.3,time-(home.w>0.?home.w:${(AGAIN + 0.6).toFixed(2)}));c=mix(c*.35,vec3(1.,.74,.38),on);glow=vec3(1.,.68,.28)*1.5*on;`,
    })

    // ---------- the ship: the one of the map, on its way ----------
    const ship = kit.live(root); ship.scale.setScalar(0.72); const lit = kit.lit('#ffdf9c'); kit.area(ship, '#1d2430', [[-1, -0.2], [0.55, -0.2], [1.05, 0], [0.55, 0.2], [-1, 0.2]], { h: 0.2, y: -0.04, soft: false }); kit.area(ship, '#c8372d', [[-1.005, -0.205], [0.55, -0.205], [1.06, 0], [0.55, 0.205], [-1.005, 0.205]], { h: 0.03, y: 0.1, soft: false }); kit.area(ship, '#ffffff', [[-0.98, -0.19], [0.55, -0.19], [1, 0], [0.55, 0.19], [-0.98, 0.19]], { h: 0.07, y: 0.16, soft: false })
    for (let i = 0; i < 3; i++) { const w = 1.35 - i * 0.16; kit.box(ship, '#ffffff', w, 0.1, 0.34 - i * 0.02, -0.18 - i * 0.02, 0.23 + i * 0.1, 0); for (let k = 0; k < 11 - i; k++) kit.box(ship, lit, 0.06, 0.045, 0.35 - i * 0.02, -0.18 - i * 0.02 - w / 2 + 0.09 + k * 0.118, 0.26 + i * 0.1, 0) } kit.box(ship, '#c8372d', 0.17, 0.18, 0.15, -0.45, 0.53, 0); kit.rod(ship, '#ffffff', [0.3, 0.5, 0], [0.3, 0.8, 0], 0.012); kit.halo(ship, '#ffd890', 3.2, -0.1, 0.35, 0, { always: true, strength: 0.42 }); kit.halo(ship, '#ffffff', 0.7, 0.3, 0.82, 0, { always: true, strength: 0.9 })
    const puffs = Array.from({ length: 9 }, () => { const g = kit.live(root); kit.ball(g, kit.glass('#e8eef6', 0.6), 0.13); return g })
    const route = along(lay([[-11.45, -11.3], [-11.05, -11.9], [-10.95, -13], [-10.2, -14.6], [-8.4, -15.6], [-5, -16.2], [-1.9, -16.1], [2, -16], [6.1, -15.9], [9.4, -15.3], [13.2, -13.8], [16.5, -12], [19.3, -9.9], [21.3, -7.3], [22.2, -5]], () => 0, 0)), near = (x: number, z: number) => { let b = 0, best = 99; for (let k = 0; k <= 1; k += 0.004) { const p = route.at(k), d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; b = k } } return b }
    const KS = [0, ...ports.map((p, l) => (l ? near(lerp(p.x, XS[l], 0.4), -16) : 0.06)), 1].map((k, i, a) => Math.max(k, i ? a[i - 1] : 0)), TS = [0, ...ports.map((p) => p.at), 11.4], sail = (t: number) => { const i = Math.min(TS.length - 2, Math.max(0, TS.findLastIndex((s) => s <= t))); const k = part(t, TS[i], TS[i + 1]); return lerp(KS[i], KS[i + 1], lerp(k, ramp(k, 0, 1), 0.45)) }

    // ---------- a small red house in Havøysund ----------
    const nest = kit.live(root, NEST.x, NEST.y, NEST.z); nest.scale.setScalar(H); kit.disk(nest, '#6f6b62', 0.78, 0.6, 0, -0.62, 0.12, 0.7, 11); const wall = '#a8342c'; for (const [w, h, x, y] of [[0.22, 0.5, -0.33, 0], [0.22, 0.5, 0.33, 0], [0.44, 0.2, 0, 0], [0.44, 0.07, 0, 0.43]]) kit.box(nest, wall, w, h, 0.06, x, y, 0.3); kit.box(nest, wall, 0.88, 0.5, 0.05, 0, 0, -0.3); for (const s of [-1, 1]) kit.box(nest, wall, 0.05, 0.5, 0.6, s * 0.415, 0, 0); kit.cut(nest, wall, [[-0.44, 0], [0.44, 0], [0, 0.3]], 0.66, 0, 0.5, 0); for (const s of [-1, 1]) { const r = kit.box(nest, '#3d434d', 0.62, 0.05, 0.86, s * 0.25, 0.63, 0); r.rotation.z = -s * 0.6 } kit.box(nest, '#7c4a3c', 0.12, 0.26, 0.12, 0.2, 0.68, -0.12)
    for (const [w, h, x, y] of [[0.5, 0.03, 0, 0.18], [0.5, 0.03, 0, 0.42], [0.03, 0.26, -0.235, 0.18], [0.03, 0.26, 0.235, 0.18]]) kit.box(nest, '#f3efe4', w, h, 0.03, x, y, 0.335); const inside = new T.MeshBasicMaterial({ color: '#1c2331' }), dusk = kit.mesh(nest, new T.PlaneGeometry(0.46, 0.25), inside, 0, 0.315, 0.2); dusk.castShadow = false
    const shutters = [-1, 1].map((s) => { const g = kit.live(nest, s * 0.225, 0.2, 0.34), m = kit.box(g, kit.glass('#8fb0c8', 0.45), 0.2, 0.21, 0.012, -s * 0.11, 0, 0); m.castShadow = false; kit.box(g, '#f3efe4', 0.22, 0.02, 0.016, -s * 0.11, 0.095, 0); kit.box(g, '#f3efe4', 0.018, 0.21, 0.016, -s * 0.215, 0, 0); return g })
    const warm = kit.halo(nest, '#ffb858', 1.9, 0, 0.3, 0.42, { always: true, strength: 0.7 }), man = kit.person(nest, 0, 0.0, 0.13, { coat: '#6f93b8', hair: '#c8c2b8', size: 0.78 }); kit.cone(man.head, '#c8372d', 0.088, 0.2, 0.0, 0.1, -0.01, 12).rotation.z = 0.3; kit.ball(man.head, '#ffffff', 0.03, -0.06, 0.3, 0); for (const s of [-1, 1]) kit.ball(man.head, '#c8c2b8', 0.032, s * 0.028, 0.03, 0.08, 0.014, 0.014).rotation.z = -s * 0.4
    kit.box(nest, '#8a6242', 0.42, 0.5, 0.34, 0.64, -0.38, 0.4)
    const parcel = kit.live(nest); kit.box(parcel, '#c9965c', 0.24, 0.2, 0.2, 0, 0, 0); kit.box(parcel, '#4f7fc8', 0.045, 0.205, 0.206, 0, 0, 0); kit.box(parcel, '#4f7fc8', 0.245, 0.205, 0.045, 0, 0, 0); for (const s of [-1, 1]) kit.ball(parcel, '#4f7fc8', 0.045, s * 0.04, 0.225, 0, 0.026); kit.halo(parcel, '#ffe2a8', 0.9, 0, 0.1, 0.1, { always: true, strength: 0.28 })
    const clock = kit.live(nest); { kit.disk(clock, '#ffcf4a', 0.17, 0.09, 0, 0, -0.045).geometry.rotateX(Math.PI / 2); kit.disk(clock, kit.lit('#fff6da'), 0.14, 0.02, 0, 0, 0.05).geometry.rotateX(Math.PI / 2); kit.rod(clock, '#22242e', [0, 0, 0.066], [0, 0.1, 0.066], 0.011); kit.rod(clock, '#22242e', [0, 0, 0.066], [0.07, -0.02, 0.066], 0.011); for (const s of [-1, 1]) { kit.ball(clock, '#e2483a', 0.08, s * 0.1, 0.17, 0, 0.055).rotation.z = -s * 0.55; kit.rod(clock, '#8a949c', [s * 0.08, -0.12, 0], [s * 0.13, -0.2, 0], 0.017) } } const hammer = kit.live(clock, 0, 0.15, 0); kit.rod(hammer, '#8a949c', [0, 0, 0], [0, 0.1, 0], 0.011); kit.ball(hammer, '#8a949c', 0.028, 0, 0.11, 0)

    const p = V(), q = V(), DOOR = V(0.6, 0.12, 0.42), cabin: [number, number, number] = [NEST.x + 0.02, NEST.y + 0.27, NEST.z + 0.1], all: [number, number, number] = [1.9, 0, -10.8], lights = (l: number, t: number) => (l !== 1 ? ramp(t, ports[l].at + 0.35, ports[l].at + 1.15) : t < OFF ? ramp(t, WAKE + 0.35, WAKE + 1) : ramp(t, AGAIN + 0.05, AGAIN + 0.2)), dark = (t: number) => ramp(t, OFF, OFF + 0.12) * (1 - ramp(t, AGAIN, AGAIN + 0.1))
    const horn = (at: number, dur: number, vol: number): Cue => [at, () => [41, 48, 53].forEach((n, i) => sound.note(n, { voice: 'brass', dur, vol: vol * [1, 0.7, 0.5][i] }))], NOTES = [60, 62, 64, 67, 69, 72, 74, 79]
    return {
      seconds: END,
      cues: [
        [0, () => { sound.hiss({ from: 260, to: 420, dur: 4, vol: 0.08 }); sound.glide(44, 50, { dur: 9.5, vol: 0.07, type: 'sawtooth' }) }], ...ports.flatMap((o, l): Cue[] => (l === 1 ? [] : [horn(o.at, 0.42, 0.13), [o.at + 0.35, () => { [0, 7, 12].forEach((d, i) => sound.note(NOTES[l] + d, { voice: 'glass', dur: 0.9, vol: 0.07, delay: i * 0.09 })); sound.hiss({ from: 1800, to: 900, dur: 0.8, vol: 0.04 }) }]])),
        horn(ports[1].at, 0.3, 0.13), horn(ports[1].at + 0.45, 0.3, 0.16), horn(ports[1].at + 0.9, 0.6, 0.2), [ports[1].at + 1.35, () => sound.note(43, { voice: 'wood', dur: 0.15, vol: 0.25 })], ...[GAP, GAP + 0.85].map((d): Cue => [d, () => { sound.glide(95, 62, { dur: 0.5, vol: 0.09, type: 'sawtooth' }); sound.hiss({ from: 500, to: 900, dur: 0.35, vol: 0.05, delay: 0.5 }) }]),
        ...beat(SHAKE, 0.09, 5, () => sound.note(50, { voice: 'wood', dur: 0.03, vol: 0.13 })), [RING, () => sound.hiss({ from: 3000, to: 1200, dur: 0.25, vol: 0.13 })], ...beat(RING, 0.055, 24, (i) => sound.note(i % 2 ? 93 : 97, { voice: 'bell', dur: 0.07, vol: 0.075 })), [WAKE, () => sound.note(67, { voice: 'glass', dur: 1.4, vol: 0.12 })], [WAKE + 0.35, () => { [62, 69, 74].forEach((n, i) => sound.note(n, { voice: 'glass', dur: 1, vol: 0.08, delay: i * 0.09 })) }], [OUT + 0.2, () => { sound.glide(300, 190, { dur: 0.45, vol: 0.09, type: 'triangle' }) }],
        horn(TOOT, 0.55, 0.12), ...beat(TOOT + 0.35, 0.17, 4, (i) => sound.glide(210 + 40 * (i % 2), 170, { dur: 0.13, vol: 0.08, type: 'sawtooth' })), [SLAM, () => { sound.note(45, { voice: 'wood', dur: 0.12, vol: 0.4 }) }], [OFF, () => sound.note(84, { voice: 'wood', dur: 0.03, vol: 0.2 })], horn(AGAIN - 0.3, 0.16, 0.12), [AGAIN, () => { sound.note(86, { voice: 'wood', dur: 0.03, vol: 0.2 }); sound.tune('60:.25 64:.25 67:.25 72:.25 76:.25 79:2', { bpm: 200, voice: 'glass', vol: 0.09 }) }], chord(sound, AGAIN + 0.35, [36, 48, 55, 60, 64, 67], { dur: 1.9, vol: 0.05 }),
      ],
      shots: [
        { at: 0, turn: -14, pitch: 30, near: 0.21, target: [-10.8, 0, -11.6] }, ...follow((t) => route.at(sail(t)), 1.3, 9.2, (t) => ({ turn: lerp(-12, 8, ramp(t, 1.3, 9)), pitch: lerp(32, 42, ramp(t, 1.3, 5)), near: lerp(0.21, 0.36, ramp(t, 1.3, 7)), off: [lerp(0.2, -2.6, ramp(t, 4, 9)), 0, lerp(0.6, 1.4, ramp(t, 2, 8))] }), 0.4),
        { at: GAP - 0.2, turn: 0, pitch: 48, near: 0.66, target: all }, { at: GAP + 0.5, turn: 0, pitch: 48, near: 0.66, target: all }, { at: SHAKE - 0.05, turn: -6, pitch: 19, near: 0.055, target: cabin }, { at: SLAM + 0.15, turn: -4, pitch: 19, near: 0.055, target: cabin }, { at: OFF - 0.05, turn: 0, pitch: 46, near: 0.64, target: all }, { at: END, turn: 0, pitch: 46, near: 0.63, target: all },
      ],
      light: (t) => ({ night: hold(t, 0, 0.6, END - 0.3, END + 0.4), sky: ['#070d24', '#24386a'], much: 0.8 * hold(t, 0, 0.6, END - 0.3, END + 0.4) }),
      play(t) {
        time.value = t
        letters.forEach(({ b, long, sheer }, l) => { const k = lights(l, t), out = l === 1 ? dark(t) : 0; b.shown(k > 0 && out < 1 ? k * long + 0.001 : 0); sheer.uniforms.on.value = (l === 1 ? 1 + 0.5 * hop(t, AGAIN, AGAIN + 0.5) : 1) * (1 - out) * (0.93 + 0.07 * Math.sin(t * 3 + l * 2)); const s = spill[l], h = l === 1 ? part(t, WAKE + 0.1, WAKE + 0.6) : part(t, ports[l].at + 0.15, ports[l].at + 0.6), e = l === 1 ? part(t, WAKE + 0.7, WAKE + 1.3) : part(t, ports[l].at + 0.8, ports[l].at + 1.6); s.run((s.long + 0.7) * h, (s.long + 0.7) * e) })

        // Out along the coast in the evening, and home again past the house of somebody it has woken.
        const home = t > TOOT - 1.2, s = home ? KS[2] + 0.075 - 0.05 * (t - TOOT + 0.7) : sail(t); route.at(s, p); route.at(s + (home ? -0.01 : 0.01), q); ship.visible = !home || t < SLAM + 0.9 || t > OFF - 0.2; ship.position.copy(p).setY(0.02 + 0.015 * Math.sin(t * 2)); ship.rotation.y = s > 0.99 ? ship.rotation.y : -Math.atan2(q.z - p.z, q.x - p.x); ship.rotation.x = 0.03 * Math.sin(t * 1.6)
        const toots = [...ports.map((o) => o.at), ports[1].at + 0.45, ports[1].at + 0.9, TOOT, AGAIN - 0.3], last = Math.max(-9, ...toots.filter((x) => x <= t)); puffs.forEach((g, i) => { const k = part(t - last, i * 0.045, i * 0.045 + 0.9); g.visible = k > 0 && k < 1; g.position.copy(ship.position).add(V(-0.35 * Math.cos(ship.rotation.y) + 0.35 * k * (dice(i) - 0.5), 0.55 + 0.95 * k, 0.35 * Math.sin(ship.rotation.y) + 0.35 * k * (dice(i, 2) - 0.5))); g.scale.setScalar(0.4 + 1.1 * k * (1 - k) * 2) })

        const THROW = ports[1].at + 0.5, LAND = THROW + 0.85; parcel.visible = t > THROW && t < RING; route.at(KS[2], q); const from = V((q.x - NEST.x) / H, 0.4, (q.z - NEST.z) / H); toss(from, DOOR, part(t, THROW, LAND), 1.6, parcel.position); parcel.position.y += 0.12 * hop(t, LAND, LAND + 0.25); const buzz = t > SHAKE ? 1 : 0; parcel.rotation.set(0, (1 - part(t, THROW, LAND)) * 7 + 0.2 + 0.1 * buzz * Math.sin(t * 60), 0.12 * buzz * Math.sin(t * 47)); parcel.position.y += 0.05 * buzz * Math.abs(Math.sin(t * 34)); parcel.scale.setScalar(1 + 0.25 * ramp(t, RING - 0.15, RING))
        const ringing = t > RING && t < SLAM - 0.3; clock.visible = t > RING; clock.position.copy(DOOR).setY(0.33 + (ringing ? 0.13 * Math.abs(Math.sin((t - RING) * 11)) : 0)); clock.position.x -= 0.06 * Math.sin((t - RING) * 2.4) * (ringing ? 1 : 0); clock.rotation.z = ringing ? 0.22 * Math.sin(t * 50) : 0; hammer.rotation.z = ringing ? 0.7 * Math.sin(t * 70) : 0; clock.scale.setScalar(pop(part(t, RING, RING + 0.25)) || 0.001)
        if (t > RING && t - RING < 0.05) sparks.burst([NEST.x + DOOR.x * H, NEST.y + 0.15, NEST.z + 0.5], { n: 26, colors: ['#c9965c', '#4f7fc8', '#e0b88a'], up: 1.8, speed: 1, size: 0.035 })

        const on = (t > WAKE && t < OFF) || t > AGAIN; inside.color.set(on ? '#ffd488' : '#1c2331'); warm.visible = on; const open = pop(part(t, OUT, OUT + 0.3)) * (1 - part(t, SLAM - 0.12, SLAM)); shutters.forEach((g, i) => (g.rotation.y = (i ? -1 : 1) * -2.1 * open * -1)); const up = pop(part(t, OUT - 0.25, OUT + 0.15)) * (1 - ramp(t, SLAM - 0.25, SLAM - 0.05)); man.g.visible = up > 0.02; man.g.position.set(0, lerp(-0.42, 0.06, up), lerp(0.1, 0.3, open)); man.g.rotation.x = 0.16 * open; man.g.rotation.y = lerp(0.3, -0.35, ramp(t, TOOT - 0.1, TOOT + 0.2)); man.head.rotation.y = 0.35 * Math.sin(t * 6) * hold(t, OUT, OUT + 0.2, TOOT - 0.4, TOOT - 0.2); man.head.rotation.z = 0.12 * boing(t, OUT, 18, 4)
        const fist = hold(t, TOOT + 0.25, TOOT + 0.4, SLAM - 0.3, SLAM - 0.2); man.armR.rotation.x = -0.6 - 2.1 * fist + 0.45 * fist * Math.sin(t * 24); man.armL.rotation.x = -1.1
      },
    }
  },
})
