import * as T from 'three'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import type { Paint, P2 } from '@/engine/kit'
import type { Stroke } from '@/engine/letters'
import { defineFinale, type Cue } from '@/engine/party'
import { V, band, beat, chord, ground } from '@/engine/stagecraft'
import { NAME, clear, worker } from '../stage'

export const title = 'Seven times no'
const WIDE = 14, LOW = 3.45, HIGH = 7.6, NEAR = 15, FAR = 12.2

export default defineFinale({
  text: 'Not far from the Seven Sisters and the Suitor, a third waterfall drops into the Geirangerfjord. It slips thinly over the edge, and with the sun behind it, it looks like a veil on the rock. So it is called the Bridal Veil. It is still available.',
  source: 'https://en.wikipedia.org/wiki/Geirangerfjord',

  // The waterfalls are the family in the story: one suitor, seven sisters, and a letter of water for each of them. He proposes with an &. They pass it on along the row, and it comes down where the name was missing one. The veil goes to somebody else than he had planned.
  show(stage) {
    const { kit, root, sound, sparks } = stage, POUR = 2.5, WAKE = 4.2, FULL = 7.3, ASK = 8.1, PASS = 9.3, STEP = 0.42, LAND = 12.95, VEIL = 14.7, WORN = 15.9, END = 19.3
    clear(stage, 'ona')
    const name = ground(stage, NAME, { at: [0, 0, 0], wide: WIDE, lean: 0 }), size = name.size, clock = { value: 0 }
    name.group.visible = false // only for measuring: each line has a cliff of its own
    /** A line of the name hangs on its own cliff. */
    const spot = (x: number, y: number, first: boolean, off = 0, out = V()) => out.set(x * size, (first ? LOW + 1.32 : 0.5) + (y - (first ? 0.18 : -1.18)) * size, (first ? FAR : NEAR) + 0.14 + off)

    // ---------- two cliffs in the sea ----------
    const rocks = (w: number, h: number, z: number, d: number, seed: number) => {
      const NX = Math.round(w * 2.2), NY = Math.round(h * 2.4), pos: number[] = [], col: number[] = [], c = new T.Color(), at = (i: number, j: number): [number, number, number] => { const e = Math.abs((i / NX) * 2 - 1), top = h * (1 - 0.1 * dice(i, seed) * (j === NY ? 1 : 0)) - (e > 0.86 ? (e - 0.86) * 5 * h * 0.24 * (j / NY) : 0); return [(i / NX - 0.5) * w * (1 + 0.05 * (1 - j / NY)) + (dice(i, j + seed) - 0.5) * 0.22, j === 0 ? -0.2 : (j / NY) * top + (j === NY ? 0 : (dice(j, i + seed) - 0.5) * 0.2), z + (dice(i * 3, j + seed) - 0.5) * 0.24 - 0.1 - (j / NY) * 0.12] }
      const face = (a: number[], b: number[], q: number[], tone: string, k: number) => { c.set(tone).multiplyScalar(0.92 + 0.16 * k); for (const v of [a, b, q]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
      const TONES = ['#3d4654', '#465060', '#39414e', '#4d5663']
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const [a, b, u, v] = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)], tone = TONES[Math.floor(dice(i, j * 7 + seed) * 4)]; face(a, b, u, tone, dice(i, j)); face(b, v, u, tone, dice(j, i)) }
      for (let i = 0; i < NX; i++) { const a = at(i, NY), b = at(i + 1, NY), u = [a[0] * 0.97, a[1] + 0.12, z - d], v = [b[0] * 0.97, b[1] + 0.12, z - d]; face(a, b, u, '#6f9a52', dice(i, 3)); face(b, v, u, '#7fab5c', dice(i, 4)) }
      for (const i of [0, NX]) for (let j = 0; j < NY; j++) { const a = at(i, j), b = at(i, j + 1), u = [a[0] * 0.97, a[1], z - d], v = [b[0] * 0.97, b[1] + (j === NY - 1 ? 0.12 : 0), z - d]; if (i) { face(a, u, b, '#465060', 0.4); face(u, v, b, '#3d4654', 0.6) } else { face(a, b, u, '#465060', 0.4); face(b, v, u, '#3d4654', 0.6) } }
      { const a = [-w * 0.51, -0.2, z - d], b = [w * 0.51, -0.2, z - d], u = [-w * 0.48, h * 0.9, z - d], v = [w * 0.48, h * 0.9, z - d]; face(b, a, u, '#465060', 0.5); face(b, u, v, '#465060', 0.5) }
      kit.mesh(root, kit.colored(pos, col), '#ffffff')
    }
    rocks(16, LOW, NEAR, 2.6, 1); rocks(14, HIGH, FAR, 2.6, 9)
    for (const [x, y, z, k] of [[-6.4, HIGH, FAR - 1, 0.9], [-5.5, HIGH, FAR - 1.4, 0.7], [5.6, HIGH, FAR - 1, 0.95], [6.3, HIGH - 0.3, FAR - 0.7, 0.7], [-7.6, LOW - 0.2, NEAR - 0.9, 0.7], [7.6, LOW - 0.2, NEAR - 0.9, 0.75]]) kit.spruce(root, x, z, k, y - 0.05)

    // ---------- water that writes ----------
    const pour = (parent: T.Object3D, at: (k: number) => [p: T.Vector3, across: T.Vector3], long: number, order: number) => {
      const n = Math.max(6, Math.ceil(long / 0.05)), pos: number[] = [], us: number[] = [], ds: number[] = [], ix: number[] = []
      for (let i = 0; i <= n; i++) { const [p, a] = at(i / n); for (const e of [-1, 1]) { pos.push(p.x + a.x * e, p.y + a.y * e, p.z + a.z * e); us.push(e); ds.push((i / n) * long) } if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } }
      const u = { t: clock, far: { value: 0 } }, g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('d', new T.Float32BufferAttribute(ds, 1)).setIndex(ix)
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: u, vertexShader: 'attribute float u,d;varying float a,b;void main(){a=u;b=d;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b;uniform float t,far;
        float h(float n){return fract(sin(n)*43758.5453);} float w(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h(n),h(n+1.),f.x),mix(h(n+57.),h(n+58.),f.x),f.y);}
        void main(){if(b>far)discard;float s=w(vec2(a*3.2+7.,b*1.5-t*4.6)),q=w(vec2(a*7.,b*3.-t*7.)),e=1.-smoothstep(.8+.16*q,1.,abs(a));if(e<.05)discard;
          vec3 c=mix(vec3(.46,.76,.9),vec3(1.),smoothstep(.3,.75,s*.7+q*.5));c=mix(c,vec3(1.),smoothstep(.5,.85,abs(a))*.8);c=mix(c,vec3(1.),exp(-max(far-b,0.)*3.));gl_FragColor=vec4(c,e);}` }))
      m.userData.keep = m.userData.ghost = true; m.frustumCulled = false; m.renderOrder = order; parent.add(m)
      return { m, long, pour(k: number) { m.visible = k > 0; u.far.value = k * long } }
    }
    const written = name.strokes.filter((s) => s.letter !== 5).map((s: Stroke) => ({ s, first: s.letter < 5, w: pour(root, (k) => { const p = s.at(k), w = s.way(k); return [spot(p.x, p.y, s.letter < 5), V(-w.y, w.x).multiplyScalar(0.098 * size)] }, s.long * size, 2) }))
    // Round ends and corners, or the letters look sawn off.
    const caps = written.flatMap(({ s, first }, i) => { const n = Math.ceil(s.long / 0.03), ks = [0, 1, ...Array.from({ length: n - 1 }, (_, k) => (k + 1) / n).filter((k) => s.way(k - 0.5 / n).dot(s.way(k + 0.5 / n)) < 0.9)]; return ks.map((k) => { const p = s.at(k), c = kit.live(root); c.position.copy(spot(p.x, p.y, first, -0.012)); const d = kit.mesh(c, new T.CircleGeometry(0.094 * size, 18), kit.lit('#f7fcfe')); d.castShadow = false; return { c, i, k } }) })
    const drop = (x: number, top: number, low: number, z: number, wide: number, order = 1) => pour(root, (k) => [V(x + 0.03 * Math.sin(k * 9 + x), lerp(top, low, k), z), V(wide * (1 + 0.35 * k), 0, 0)], top - low, order)
    const foam = Array.from({ length: 46 }, (_, i) => { const f = kit.live(root); kit.ball(f, '#ffffff', 0.13 + 0.1 * dice(i)); f.position.set((i / 45 - 0.5) * 14.6, 0.02, NEAR + 0.35 + 0.3 * dice(i, 2)); return f })

    // ---------- the family ----------
    const face = (parent: T.Object3D, skin: string, lips: string, lash: boolean) => {
      const g = kit.live(parent), lids = kit.live(g, 0, 0.12, 0), mouth = kit.live(g, 0, -0.27, 0.5), cheeks = kit.live(g), pupils = kit.live(g, 0, 0.12, 0)
      kit.ball(g, skin, 0.6, 0, 0, 0, 0.62, 0.54); kit.ball(g, skin, 0.1, 0, -0.05, 0.54, 0.13, 0.11)
      for (const s of [-1, 1]) { kit.ball(g, '#ffffff', 0.135, s * 0.21, 0.12, 0.44, 0.15, 0.1); kit.ball(pupils, '#22304a', 0.066, s * 0.2, 0, 0.525, 0.078, 0.035); kit.ball(lids, skin, 0.15, s * 0.21, 0, 0.45, 0.165, 0.112); kit.rod(lids, lash ? '#22304a' : '#5a5148', [s * 0.09, -0.09, 0.56], [s * 0.34, -0.09, 0.53], 0.018); kit.ball(cheeks, '#e8788a', 0.1, s * 0.34, -0.12, 0.44, 0.075, 0.03) }
      kit.ball(mouth, lips, 0.13, 0, 0, 0, 0.06, 0.05)
      return { g, lids, mouth, cheeks, pupils }
    }
    /** Where a letter is highest: that is where it is fed from. */
    const peaks = (l: number) => { const all = name.strokes.filter((s) => s.letter === l).flatMap((s) => Array.from({ length: 41 }, (_, k) => s.at(k / 40))), top = Math.max(...(l === 1 ? all.slice(0, 41) : all).map((p) => p.y)), xs = (l === 1 ? all.slice(0, 41) : all).filter((p) => p.y > top - 0.03).map((p) => p.x), a = Math.min(...xs), b = Math.max(...xs); return (b - a > 0.5 ? [a, b] : [(a + b) / 2]).map((x) => x * size) }
    const letters = [7, 8, 9, 10, 11, 12, 13], SKIN = ['#b9a994', '#a9b0a6', '#c2ab98', '#a8a49e', '#b8b094', '#c0a79c', '#aab2ae'], BLOOM = ['#e8505f', '#f2c14a', '#f08ab0', '#ffffff', '#ff9a4a', '#c07ae0', '#e8505f']
    const water: Paint = kit.lit('#d9f1fa'), blue: Paint = kit.lit('#8fcde4')
    const sisters = letters.map((l, i) => {
      const xs = name.strokes.filter((s) => s.letter === l).flatMap((s) => [0, 0.25, 0.5, 0.75, 1].map((k) => s.at(k).x)), x = ((Math.min(...xs) + Math.max(...xs)) / 2) * size, home = V(x, LOW + 0.5, NEAR - 0.35), stand = kit.live(root), f = face(stand, SKIN[i], '#d8485e', true)
      // Hair that is the top of her own waterfall.
      for (let k = 0; k < 11; k++) { const a = (k / 10 - 0.5) * 2.7; kit.ball(f.g, k % 2 ? water : blue, 0.17, Math.sin(a) * 0.55, 0.16 + Math.cos(a) * 0.48, -0.02 + 0.12 * Math.cos(a), 0.2, 0.26) } kit.ball(f.g, water, 0.56, 0, 0.2, -0.14, 0.52, 0.46)
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) kit.ball(f.g, k % 2 ? blue : water, 0.15 - k * 0.012, s * (0.62 + 0.02 * k), 0.1 - k * 0.2, 0.08, 0.19, 0.17)
      const flower = kit.group(f.g, i % 2 ? 0.42 : -0.42, 0.52, 0.3); for (let k = 0; k < 5; k++) kit.ball(flower, BLOOM[i], 0.075, Math.cos((k / 5) * TAU) * 0.085, Math.sin((k / 5) * TAU) * 0.085, 0, 0.075, 0.04); kit.ball(flower, '#ffe27a', 0.05, 0, 0, 0.04)
      return { ...f, stand, home, x, i, hair: peaks(l).map((u) => drop(u, LOW + 0.1, spot(0, -0.24, false).y, NEAR + 0.09, 0.12)), late: WAKE + i * 0.17 }
    })
    const him = kit.live(root), he = face(him, '#a99c88', '#a8483f', false), SEAT = V(-1.2, HIGH + 0.75, FAR - 0.4), beard = [0, 1, 2, 3].flatMap((l) => peaks(l)).map((x) => drop(x, HIGH + 0.1, spot(0, 1.12, true).y, FAR + 0.09, 0.12))
    for (let k = 0; k < 13; k++) { const a = (k / 12 - 0.5) * 3.1; kit.ball(he.g, k % 2 ? water : blue, 0.17, Math.sin(a) * 0.5, -0.12 - Math.cos(a) * 0.46, 0.2 + 0.18 * Math.cos(a), 0.21, 0.16) } for (const s of [-1, 1]) { kit.ball(he.g, water, 0.16, s * 0.15, -0.17, 0.53, 0.06, 0.07).rotation.z = -s * 0.25; kit.ball(he.g, '#5a5148', 0.13, s * 0.21, 0.32, 0.47, 0.035, 0.05).rotation.z = -s * 0.12 } for (let k = 0; k < 7; k++) kit.cone(he.g, k % 2 ? '#4f7a45' : '#3f6a40', 0.12, 0.42, (k - 3) * 0.14, 0.46 - 0.02 * (k - 3) ** 2, -0.05, 6).rotation.z = (3 - k) * 0.12
    const arm = kit.live(him, 0.55, -0.35, 0.35); kit.rod(arm, '#a99c88', [0, 0, 0], [0.75, 0.25, 0.2], 0.09); kit.ball(arm, '#a99c88', 0.14, 0.78, 0.27, 0.22)
    // What he proposes with.
    const amp = name.strokes.find((s) => s.letter === 5)!, mid = amp.at(0).clone().set(0, 0); for (let i = 0; i <= 20; i++) mid.add(amp.at(i / 20)); mid.multiplyScalar(1 / 21)
    const ring = kit.live(root), gold = new T.MeshStandardMaterial({ color: '#ffc23a', roughness: 0.3, metalness: 0.3, emissive: '#a05a00', emissiveIntensity: 0.65 }); ring.scale.setScalar(size)
    band(ring, [{ ...amp, at: (k: number) => amp.at(k).sub(mid) }], [0], gold, { half: 0.092, round: 8 }).shown(9); const place = spot(mid.x, mid.y, true, 0.12)
    kit.ball(ring, kit.lit('#ff7f9c'), 0.09, 0.05, 0.53, 0.05); kit.ball(ring, '#ffffff', 0.03, 0.02, 0.56, 0.12)
    const veil = kit.live(root), lace = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.72, side: T.DoubleSide, roughness: 0.9, depthWrite: false })
    { const g = new T.SphereGeometry(0.82, 26, 14, 0, TAU, 0, 1.75), at = g.attributes.position; for (let i = 0; i < at.count; i++) { const y = at.getY(i), a = Math.atan2(at.getZ(i), at.getX(i)), low = Math.max(0, 0.45 - y), open = Math.max(0, Math.sin(a)); at.setXYZ(i, at.getX(i) * (1 + low * 0.35 + low * 0.12 * Math.sin(a * 9)), y - low * 0.75 + (open ** 0.7) * low * 1.5, at.getZ(i) * (1 + low * 0.2 + low * 0.12 * Math.sin(a * 9)) - open * low * 0.6) } g.computeVertexNormals(); kit.mesh(veil, g, lace) }
    for (let i = 0; i < 9; i++) kit.ball(veil, i % 2 ? '#ffffff' : '#f7b6c6', 0.1, Math.cos((i / 9) * TAU) * 0.44, 0.72, Math.sin((i / 9) * TAU) * 0.44, 0.09)

    // ---------- two in a boat, who came for the view ----------
    const boat = kit.live(root), hull: P2[] = [[-0.85, -0.3], [0.45, -0.34], [0.95, 0], [0.45, 0.34], [-0.85, 0.3]]; kit.area(boat, '#8a5f3e', hull, { h: 0.26, y: -0.06, soft: false }); kit.area(boat, '#c9965f', hull.map(([x, z]): P2 => [x * 0.86, z * 0.78]), { h: 0.02, y: 0.19, soft: false })
    const rower = worker(kit, boat, { coat: '#3f6f9e', hair: '#d8b05a', size: 1.35, turn: Math.PI }), guest = worker(kit, boat, { coat: '#e9b23b', hair: '#6d4630', size: 1.35, turn: Math.PI }), brolly = kit.live(guest.g, 0.08, 0.42, 0.12); rower.g.position.set(0.35, 0.1, 0); guest.g.position.set(-0.4, 0.1, 0); kit.rod(brolly, '#4a3a30', [0, -0.12, 0], [0, 0.32, 0], 0.012); kit.cone(brolly, '#e2453a', 0.36, 0.17, 0, 0.22, 0, 10)

    const head = (i: number) => sisters[i].home.clone().add(V(0, 1.15, 0.45)), p = V(), offer = SEAT.clone().add(V(1.75, 0.35, 0.85)), touch = (i: number) => PASS + i * STEP, NEI = [64, 65, 67, 69, 71, 72, 76]
    const splash = (at: number, v: T.Vector3, n: number): Cue => [at, () => { sound.hiss({ from: 1900, to: 500, dur: 0.35, vol: 0.13 }); sparks.burst(v, { n, colors: ['#ffffff', '#bfe9f6'], up: 1.7, speed: 1.4, size: 0.06 }) }]
    return {
      seconds: END,
      cues: [
        [0.5, () => { sound.glide(190, 150, { dur: 0.25, type: 'triangle', vol: 0.14 }) }], [0.95, () => sound.glide(200, 145, { dur: 0.3, type: 'triangle', vol: 0.14 })], [1.6, () => sound.tune('55:.5 60:.5 64:.5 67:1', { bpm: 200, voice: 'organ', vol: 0.07 })],
        [POUR, () => sound.hiss({ from: 400, to: 1500, dur: 4.6, vol: 0.12 })], [WAKE + 0.4, () => sound.hiss({ from: 700, to: 2200, dur: 4, vol: 0.1 })], ...sisters.map(({ late, i }): Cue => [late, () => sound.note([72, 74, 76, 79, 81, 84, 88][i], { voice: 'glass', dur: 0.6, vol: 0.08 })]),
        [ASK - 0.3, () => sound.tune('60:.5 64:.5 67:.5 72:1.5', { bpm: 190, voice: 'brass', vol: 0.08 })],
        // "Nei", seven times, each a little higher.
        ...sisters.flatMap(({ i }): Cue[] => [[touch(i), () => { sound.note(NEI[i], { voice: 'wood', dur: 0.2, vol: 0.18 }); sound.glide(440 * 2 ** ((NEI[i] - 60) / 12), 330 * 2 ** ((NEI[i] - 60) / 12), { dur: 0.24, type: 'triangle', vol: 0.09 }) }], splash(touch(i), head(i), 16)]),
        [touch(6) + 0.05, () => sound.glide(500, 1500, { dur: 0.5, vol: 0.07 })], [LAND, () => { sound.note(36, { voice: 'wood', dur: 0.5, vol: 0.3 }); sparks.burst(place, { n: 50, colors: ['#ffc23a', '#ffffff', '#ff7f9c'], up: 1.6, speed: 2, size: 0.07 }) }], chord(sound, LAND + 0.05, [48, 55, 60, 64, 67, 72], { dur: 2 }),
        [VEIL, () => sound.glide(420, 1300, { dur: 0.7, vol: 0.06 })], ...beat(VEIL + 0.15, 0.13, 7, (i) => sound.note([88, 86, 84, 88, 86, 84, 91][i], { voice: 'glass', dur: 0.12, vol: 0.06 })), [WORN, () => sound.note(72, { voice: 'bell', dur: 1.6, vol: 0.14 })], [WORN + 0.55, () => sound.tune('60:.75 65:.25 65:2', { bpm: 130, voice: 'organ', vol: 0.09 })], ...beat(17.3, 0.12, 12, (i) => sound.note(84 + [0, 4, 2, 7, 4, 5][i % 6], { voice: 'glass', dur: 0.12, vol: 0.055 })), chord(sound, 18, [53, 60, 65, 69, 72], { dur: 1.2 }),
      ],
      shots: [
        { at: 0, turn: -9, pitch: 5, near: 0.088, target: [SEAT.x + 0.35, SEAT.y - 0.15, SEAT.z + 0.4] }, { at: POUR - 0.2, turn: -4, pitch: 5, near: 0.092, target: [SEAT.x + 0.35, SEAT.y - 0.2, SEAT.z + 0.4] }, { at: WAKE, turn: 4, pitch: 7, near: 0.27, target: [-0.6, 5.7, 13] }, { at: WAKE + 1.4, turn: -7, pitch: 9, near: 0.24, target: [-1, 3.4, 15] }, { at: FULL + 0.2, turn: 0, pitch: 8, near: 0.4, target: [0, 4.4, 14] },
        { at: PASS - 0.2, turn: -4, pitch: 8, near: 0.26, target: [-2.4, 5.4, 14.4] }, { at: touch(6) + 0.1, turn: 6, pitch: 8, near: 0.26, target: [2.9, 5.2, 14.4] }, { at: LAND + 0.2, turn: 0, pitch: 7, near: 0.41, target: [0, 4.5, 14] }, { at: VEIL + 0.1, turn: 0, pitch: 7, near: 0.41, target: [0, 4.5, 14] }, { at: WORN + 0.4, turn: -5, pitch: 5, near: 0.092, target: [SEAT.x + 0.1, SEAT.y - 0.05, SEAT.z + 0.4] }, { at: 17.4, turn: -5, pitch: 5, near: 0.092, target: [SEAT.x + 0.1, SEAT.y - 0.05, SEAT.z + 0.4] }, { at: 18.7, turn: 0, pitch: 7, near: 0.42, target: [0, 4.5, 14] }, { at: END, turn: 0, pitch: 7, near: 0.42, target: [0, 4.5, 14] },
      ],
      light: (t) => ({ night: 0.12, sky: ['#7fa9cf', '#f4e9e4'], sun: '#ffe2cf', much: 0.9 * hold(t, 0, 0.9, END - 0.8, END) }),
      play(t) {
        clock.value = t
        const gone = (i: number) => { const { s, first } = written[i]; if (first) { const at = POUR + 0.5 + s.letter * 0.28; return part(t, at + (i === 2 ? 0.9 : 0) + (s.long < 0.6 ? 0.8 : 0), at + 1.7) } const at = sisters[s.letter - 7].late + 0.25; return part(t, at + (s.long < 1 && s.letter !== 13 && s.letter !== 7 ? 1 : 0), at + 1.75) }
        const k = written.map((_, i) => gone(i)); written.forEach(({ w }, i) => w.pour(k[i])); caps.forEach(({ c, i, k: at }) => { c.visible = k[i] > 0 && k[i] >= at })
        beard.forEach((b, i) => b.pour(part(t, POUR + i * 0.1, POUR + 0.6 + i * 0.2))); foam.forEach((f, i) => { const w = part(t, WAKE + 0.8 + i * 0.03, WAKE + 1.3 + i * 0.03); f.visible = w > 0; f.scale.setScalar(Math.max(0.01, w * (0.75 + 0.35 * Math.sin(t * 9 + i * 2.1)))); f.position.y = 0.02 + 0.06 * Math.abs(Math.sin(t * 7 + i)) })
        // Him: a cough, a comb through the beard, and then the question of his life.
        const cough = hop(t, 0.45, 0.75) + hop(t, 0.9, 1.25), sad = hold(t, LAND + 0.7, LAND + 1.2, VEIL + 0.3, VEIL + 0.7), coy = ramp(t, WORN + 0.2, WORN + 0.7), hopeful = hold(t, ASK - 0.4, ASK, touch(6), LAND)
        him.position.copy(SEAT); him.position.y += 0.05 * Math.sin(t * 2) + 0.12 * hopeful - 0.16 * sad - 0.12 * hop(t, WORN, WORN + 0.35); he.g.scale.setScalar(1.12); he.g.rotation.set(0.12 * cough + 0.22 * sad + 0.1 * hold(t, 3, 4, ASK - 0.6, ASK), 0.25 * Math.sin(t * 1.1) * (1 - hopeful) * (1 - coy) + 0.28 * hopeful * lerp(-0.6, 1, part(t, PASS, touch(6))), -0.16 * coy * Math.sin((t - WORN) * 2.4), 'YXZ')
        he.mouth.scale.set(1 + 0.25 * coy, 0.7 + 1.6 * cough + 1.3 * hold(t, ASK - 0.1, ASK + 0.1, ASK + 0.8, ASK + 1) - 0.3 * sad, 1); he.cheeks.visible = coy > 0.01 || hopeful > 0.3; he.cheeks.scale.setScalar(Math.max(0.01, Math.max(coy * 1.25, hopeful * 0.7))); he.cheeks.position.z = 0.04 - 0.02
        const blink = (seed: number) => (Math.sin(t * 1.9 + seed * 2.3) > 0.985 ? 1 : 0), flutter = coy * (0.55 + 0.45 * Math.sin(t * 15)) * hold(t, WORN + 0.4, WORN + 0.6, WORN + 1.3, WORN + 1.5), lid = (g: T.Object3D, shut: number) => { g.position.y = 0.12 + 0.27 * (1 - shut); g.visible = shut > 0.08; g.scale.y = 1 }
        lid(he.lids, Math.max(blink(1), 0.45 * sad, flutter)); he.pupils.position.y = 0.12 - 0.05 * (hold(t, 3, 4, 20, 21)) + 0.08 * coy; arm.rotation.z = lerp(-1.3, 0.35, hold(t, ASK - 0.7, ASK - 0.1, PASS - 0.3, PASS + 0.2)); arm.visible = t > ASK - 0.7 && t < LAND
        // The seven of them.
        sisters.forEach(({ g, stand, home, lids, mouth, pupils, cheeks, hair, i, late }) => {
          const up = ramp(t, late - 0.1, late + 0.5), no = hold(t, touch(i) - 0.12, touch(i), touch(i) + 0.3, touch(i) + 0.5), giggle = hold(t, VEIL, VEIL + 0.3, 20, 21), look = i === 6 ? 0 : hold(t, PASS - 0.2, PASS, touch(6), touch(6) + 0.3), toss = i === 3 ? hop(t, VEIL - 0.3, VEIL + 0.25) : 0
          stand.position.copy(home); stand.position.y += lerp(-0.32, 0, up) + 0.32 * hop(t, touch(i) - 0.16, touch(i) + 0.2) + 0.3 * toss + 0.07 * giggle * Math.abs(Math.sin(t * 13 + i * 1.3)); stand.scale.setScalar(0.92)
          g.rotation.set(lerp(0.4, 0, up) - 0.32 * hold(t, ASK - 0.2, ASK + 0.1, PASS, PASS + 0.2) * 1 - 0.2 * giggle * hold(t, VEIL, WORN, 17, 17.4), 0.75 * no * Math.sin((t - touch(i)) * 24) + look * 0.5 * (t < touch(i) ? -1 : 1) * (1 - no), 0.12 * Math.sin(t * 1.7 + i) * up + 0.1 * giggle * Math.sin(t * 12 + i), 'YXZ')
          lid(lids, Math.max(1 - up, blink(i + 4), 0.75 * no, 0.5 * giggle * (i % 2))); pupils.position.y = 0.12 + 0.05 * hold(t, ASK - 0.2, ASK, PASS, PASS + 0.3); mouth.scale.set(lerp(1, 0.75, no), 0.8 + 1.7 * no + 1.1 * giggle * Math.abs(Math.sin(t * 13 + i)), 1); cheeks.visible = giggle > 0; hair.forEach((h, n) => h.pour(part(t, late + 0.1 * n, late + 0.7 + 0.1 * n)))
        })
        // Along the row like a ball, and off the last head into the gap.
        const out = pop(part(t, ASK - 0.35, ASK + 0.15)); ring.visible = out > 0.01
        if (t < touch(0)) { ring.position.copy(offer).lerp(head(0), part(t, PASS - 0.5, touch(0))); ring.position.y += 0.9 * hop(t, PASS - 0.5, touch(0)) } else if (t < touch(6)) { const i = Math.min(5, Math.floor((t - PASS) / STEP)), u = part(t, touch(i), touch(i + 1)); ring.position.lerpVectors(head(i), head(i + 1), u); ring.position.y += 1.15 * 4 * u * (1 - u) } else { const u = part(t, touch(6), LAND); ring.position.lerpVectors(head(6), place, u); ring.position.y += 2.6 * 4 * u * (1 - u) }
        const spin = t < touch(0) ? 0 : t < LAND ? -((t - touch(0)) / (LAND - touch(0))) * TAU * 4 : 0; ring.rotation.set(0, 0.35 * Math.sin(t * 3) * (t < PASS - 0.5 ? 1 : 0), spin + 0.2 * boing(t, LAND, 16, 4)); ring.scale.setScalar(Math.max(0.01, size * out * lerp(0.62, 1, ramp(t, touch(6), LAND)) * (1 + 0.15 * boing(t, LAND, 20, 5))))
        const fly = ramp(t, VEIL, WORN); veil.visible = t > VEIL - 0.25; veil.scale.setScalar(Math.max(0.01, pop(part(t, VEIL - 0.25, VEIL + 0.1)) * lerp(0.7, 1.02, fly))); p.copy(sisters[3].home).add(V(0, 1.05, 0.2)); veil.position.lerpVectors(p, he.g.getWorldPosition(V()).sub(root.position), fly); veil.position.y += 2.7 * hop(fly, 0, 1) + 0.12; veil.rotation.set(0.25 * Math.sin(fly * 9) * (1 - fly), TAU * fly, lerp(0.4 * Math.sin(fly * 7), he.g.rotation.z, fly))
        // The boat gets what falls off.
        boat.position.set(lerp(7.4, -1.8, ramp(t, WAKE, 14)), 0.03 + 0.03 * Math.sin(t * 2.6), 17.6); boat.rotation.set(0.04 * Math.sin(t * 3), Math.PI, 0.03 * Math.sin(t * 2)); rower.armL.rotation.x = rower.armR.rotation.x = -1.2 + 0.45 * Math.sin(t * 4); guest.armR.rotation.x = -1.7; guest.armL.rotation.x = -2.6 * hold(t, WORN + 0.4, WORN + 0.7, 20, 21)
      },
    }
  },
})
