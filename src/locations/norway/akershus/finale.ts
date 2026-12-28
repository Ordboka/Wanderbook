import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TAU, boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { doll, limb } from './parts'

/** The name as a ribbon would lie: as few pieces as possible, and round where it turns. */
const RIBBON: Record<string, [wide: number, draw: Pen]> = {
  A: [0.74, (p) => [bends(0.06, [0, 0], [0.37, 1.1], [0.74, 0]), p([0.15, 0.34], [0.59, 0.34])]],
  K: [0.62, (p) => [p([0, 1], [0, 0]), bends(0.05, [0.58, 1], [0.05, 0.47], [0.62, 0])]],
  E: [0.55, (p) => [bends(0.12, [0.55, 1], [0, 1], [0, 0], [0.55, 0]), p([0.03, 0.52], [0.47, 0.52])]],
  R: [0.6, () => { const p = bends(0.12, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.05, [0.3, 0.48], [0.03, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  S: [0.6, (p) => [arc(arc(p(), 0.3, 0.265, 0.3, 0.265, 205, 450), 0.3, 0.765, 0.28, 0.235, 270, 35)]],
  H: [0.64, (p) => [p([0, 1], [0, 0]), p([0, 0.52], [0.64, 0.52]), p([0.64, 1], [0.64, 0])]],
  U: [0.66, (p) => [arc(p([0, 1], [0, 0.33]), 0.33, 0.33, 0.33, 0.33, 180, 360).lineTo(0.66, 1) as T.Path]],
}
const NAME = 'AKERSHUS', WIDE = 0.088, KID = 0.32 // half a ribbon, and how big a child is, both next to a letter
/** Where there is room to stand on the letters. The brass band gets the middle. The last S is kept for somebody who is late. */
const PLACES: [letter: number, x: number, y: number][] = [
  [3, 0.24, 1], [3, 0.26, 0.48], [4, 0.3, 1], [4, 0.3, 0], [2, 0.18, 1], [2, 0.46, 1], [5, 0.2, 0.52], [5, 0.44, 0.52], [5, 0, 1], [5, 0.64, 1],
  [0, 0.37, 1], [0, 0.37, 0.34], [1, 0, 1], [1, 0.58, 1], [2, 0.3, 0.52], [2, 0.24, 0], [2, 0.48, 0], [6, 0, 1], [6, 0.66, 1], [6, 0.33, 0], [7, 0.3, 0],
]
// The way of the parade: from Eidsvoll past Lillestrøm, Ski and Drøbak, over the fjord to Asker and Bærum, right round the capital.
const WAY: [lat: number, lon: number][] = [[60.252, 11.2], [60.215, 11.3], [60.14, 11.385], [60.05, 11.33], [59.98, 11.22], [59.915, 11.06], [59.84, 11.05], [59.76, 10.955], [59.68, 10.86], [59.64, 10.74], [59.65, 10.55], [59.73, 10.45], [59.82, 10.36], [59.9, 10.385], [59.968, 10.46]]
const UP: [x: number, y: number, z: number][] = [[-10.2, 1.3, -1.6], [-8.4, 3.2, -4.2], [-4.6, 5.4, -4.4], [-0.6, 7, -2]]

/** Many of the same thing in one draw. They never count as scenery. */
function many(parent: T.Object3D, shape: T.BufferGeometry, count: number, colors?: string[]) {
  const mesh = new T.InstancedMesh(shape, new T.MeshStandardMaterial({ roughness: 0.85, vertexColors: true, side: T.DoubleSide }), count), c = new T.Color()
  mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true
  mesh.frustumCulled = false; mesh.castShadow = true
  if (colors) for (let i = 0; i < count; i++) mesh.setColorAt(i, c.set(colors[Math.floor(dice(i, colors.length) * colors.length * 0.999)]))
  parent.add(mesh)
  return mesh
}
const dye = (g: T.BufferGeometry, color: string, x = 0, y = 0, z = 0) => { const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.translate(x, y, z).deleteAttribute('uv'); return (g.index ? g.toNonIndexed() : g).setAttribute('color', new T.BufferAttribute(g.index ? Float32Array.from({ length: g.toNonIndexed().attributes.position.count * 3 }, (_, i) => a[i % 3]) : a, 3)) }
const box = (c: string, w: number, h: number, d: number, x: number, y: number, z: number) => dye(new T.BoxGeometry(w, h, d), c, x, y, z), ball = (c: string, r: number, x: number, y: number, z: number, s = 1) => dye(new T.SphereGeometry(r, 9, 7).scale(1, s, 1), c, x, y, z), drum = (c: string, a: number, b: number, h: number, x: number, y: number, z: number, tip = 0) => dye(new T.CylinderGeometry(a, b, h, 10).rotateX(tip), c, x, y, z)

export default defineFinale({
  text: 'The first big children’s parade on 17 May was in 1870, and only for boys. The girls got to walk along in 1889. Now it is the main thing of the whole day: no soldiers, just children, flags, school bands and a great deal of ice cream.',
  source: 'https://lokalhistoriewiki.no/wiki/17._mai-tog',

  // The men at Eidsvoll sign the constitution. The youngest is last, and knocks over the ink. It runs out of the door, turns into the parade of 17 May, goes round the county and writes its name.
  show({ kit, root, sound, sparks, locate, target, sky, facing, reach, perform }) {
    const SPILL = 3.45, POUR = 4.05, OUT = 4.95, JUMP = 10.3, LAND = 11.1, WRITTEN = 13.9, HURRA = [14.75, 15.4, 16.05], LATE = 17.5, GO = 19, END = 19.9
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), name = spell(NAME, { sky, facing, reach }, RIBBON), home = target('eidsvoll')
    home.updateWorldMatrix(true, false); root.updateWorldMatrix(true, false)
    const local = (x: number, y: number, z: number) => root.worldToLocal(home.localToWorld(V(x, y, z)))

    // ---------- the hall ----------
    const hall = kit.live(root); hall.position.copy(local(0, 0, 0)); hall.rotation.y = home.rotation.y
    const COATS = ['#2f3a5c', '#6a3a34', '#33473a', '#3a3540', '#7a6440', '#4a3560'], HAIR = ['#aab0b8', '#6d4630', '#d9c9a0', '#3a2a24']
    const men = Array.from({ length: 11 }, (_, i) => {
      const g = doll(kit, hall, COATS[i % 6], { trousers: i % 2 ? '#e9e2d0' : '#4a4658', hair: HAIR[i % 4] }); kit.box(g, '#f7f3ea', 0.05, 0.08, 0.02, 0, 0.27, 0.085)
      const a = limb(kit, g, COATS[i % 6], 1), back = i > 4; kit.cut(a, '#ffffff', [[0, -0.16], [0.03, 0.02], [0.02, 0.1], [-0.02, 0.04]], 0.01, 0.02, 0, 0.03)
      const x = back ? (i - 7.5) * 0.31 : (i - 2) * 0.24, z = back ? -0.36 : -0.13; g.position.set(x, back ? 0.25 : 0.17, z); g.scale.setScalar(0.62); return { g, a, x, z, back }
    })
    kit.box(hall, '#8a5f3e', 1.9, 0.15, 0.2, 0, 0.1, -0.36); kit.box(hall, '#8a5f3e', 1.4, 0.07, 0.16, 0, 0.1, -0.13); kit.box(hall, '#7a4f33', 0.98, 0.03, 0.34, 0, 0.27, 0.16); for (const x of [-0.42, 0.42]) for (const z of [0.05, 0.28]) kit.box(hall, '#6b442c', 0.04, 0.18, 0.04, x, 0.1, z)
    const desk = kit.live(hall, 0, 0.305, 0.2); desk.rotation.x = 0.42; kit.box(desk, '#6b442c', 0.62, 0.02, 0.3, 0, 0.03, -0.02); kit.box(desk, '#fff4d6', 0.56, 0.014, 0.28, 0, 0.05, -0.02); for (let i = 0; i < 4; i++) kit.box(desk, '#8a8494', 0.44 - (i === 3 ? 0.16 : 0), 0.004, 0.01, i === 3 ? -0.08 : 0, 0.063, -0.125 + i * 0.026)
    const names = Array.from({ length: 10 }, (_, i) => { const g = kit.live(desk, -0.2 + (i % 5) * 0.1, 0.064, 0.0 + Math.floor(i / 5) * 0.06); kit.tube(g, '#2a3570', Array.from({ length: 7 }, (_, k): [number, number, number] => [-0.034 + k * 0.011, 0, (k % 2 ? -0.012 : 0.01) * (0.5 + dice(i, k))]), 0.0035); kit.box(g, '#c8372d', 0.02, 0.004, 0.012, 0, 0, 0.024); return g })
    const well = kit.live(hall, 0.42, 0.3, 0.2); kit.disk(well, '#3b4468', 0.05, 0.06, 0, 0, 0, 0.042, 12); kit.disk(well, '#d9a441', 0.046, 0.014, 0, 0.06, 0, 0.046, 12); kit.disk(well, '#18204a', 0.034, 0.006, 0, 0.072, 0, 0.034, 12)
    /** Thomas Konow, naval cadet, 17. */
    const cadet = (p: T.Object3D) => { const g = doll(kit, p, '#2456a8', { trousers: '#ffffff', hair: '#d99a4a' }), arms = [-1, 1].map((s) => limb(kit, g, '#2456a8', s)); kit.disk(g, '#1c2c5a', 0.095, 0.055, 0, 0.5, -0.01, 0.105, 12); kit.disk(g, '#ffd24a', 0.1, 0.014, 0, 0.5, -0.01, 0.1, 12); for (const y of [0.2, 0.26]) kit.ball(g, '#ffd24a', 0.013, 0, y, 0.105); return { g, arms } }
    const young = cadet(hall), quill = kit.live(young.arms[0]); kit.cut(quill, '#ffffff', [[0, -0.2], [0.05, 0.02], [0.03, 0.14], [-0.03, 0.06]], 0.012, -0.02, 0, 0.04)

    // ---------- the ink, and what becomes of it ----------
    const o = locate(60, 11), a1 = locate(60.4, 11).sub(o), b1 = locate(60, 11.4).sub(o), det = a1.x * b1.z - a1.z * b1.x
    const y0 = (x: number, z: number) => { const u = x - o.x, v = z - o.z; return Math.max(0, locate(60 + (0.4 * (u * b1.z - v * b1.x)) / det, 11 + (0.4 * (v * a1.x - u * a1.z)) / det).y) }
    const spill = [[0.47, 0.306, 0.24], [0.4, 0.306, 0.31], [0.36, 0.3, 0.345], [0.35, 0.2, 0.355], [0.34, 0.12, 0.37], [0.24, 0.115, 0.46], [0.08, 0.115, 0.6], [0, 0.1, 0.7], [0, 0.05, 0.84], [0.02, 0.04, 1.05]].map(([x, y, z]) => local(x, y, z)), INDOORS = spill.length - 1
    const land = WAY.map(([lat, lon]) => locate(lat, lon)), course = new T.CatmullRomCurve3([...spill, local(0.25, 0, 1.75).setY(0), ...land, ...UP.map((p) => V(...p))], false, 'centripetal'), N = 900, long = course.getLength()
    const raw = Array.from({ length: N + 1 }, (_, i) => course.getPointAt(i / N)), start = raw.findIndex((p) => p.distanceTo(spill[INDOORS]) < long / N), high = raw.findIndex((p, i) => i > N / 2 && p.y > 1.2 && p.x > -10.6)
    const ground = raw.map((p) => y0(p.x, p.z)), points = raw.map((p, i) => { if (i < start) return p; let top = 0; for (let k = -5; k <= 5; k++) top = Math.max(top, ground[Math.min(N, Math.max(start, i + k))]); return V(p.x, Math.max(i > high ? p.y : 0, top + 0.13 * ramp(i, start, start + 9) + 0.03), p.z) })
    for (let n = 0; n < 6; n++) for (let i = start + 2; i < N; i++) points[i].y = Math.max((points[i - 1].y + points[i + 1].y) / 2, ground[i] + 0.09)
    const track = (u: number, out = V(0, 0, 0)) => { const k = Math.min(N - 0.001, Math.max(0, u * N)), i = Math.floor(k); return out.lerpVectors(points[i], points[i + 1], k - i) }
    const split = start / N, far = (t: number) => (t < OUT ? split * part(t, POUR, OUT) ** 1.4 : split + (1 - split) * (0.2 * part(t, OUT, JUMP) + 0.8 * part(t, OUT, JUMP) ** 1.45))
    const pass = (u: number) => { let a = POUR, b = JUMP; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; far(m) < u ? (a = m) : (b = m) } return (a + b) / 2 }
    const size = (u: number) => lerp(0.6, 1.3, ramp(u, split, 0.42)), half = (u: number) => (u < split ? lerp(0.05, 0.075, u / split) : lerp(0.075, size(u) * 0.31, ramp(u, split, split + 0.03)))
    const pos: number[] = [], us: number[] = [], ss: number[] = [], born: number[] = [], index: number[] = [], d = V(0, 0, 0)
    for (let i = 0; i <= N; i++) { d.subVectors(points[Math.min(N, i + 2)], points[Math.max(0, i - 2)]).setY(0).normalize(); const w = half(i / N), p = points[i], when = pass(i / N); for (const s of [-1, 1]) { pos.push(p.x - d.z * w * s, p.y, p.z + d.x * w * s); us.push(s); ss.push((i / N) * long); born.push(when) } if (i < N) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
    const clock = { t: { value: 0 }, off: { value: 0 } }, attr = (g: T.BufferGeometry, k: string, a: number[], n = 1) => g.setAttribute(k, new T.Float32BufferAttribute(a, n))
    const FLAG = 'const vec3 RED=vec3(.80,.10,.17),PALE=vec3(1.,.98,.95),INK=vec3(.10,.17,.46);', way = new T.BufferGeometry(); attr(way, 'position', pos, 3); attr(way, 'u', us); attr(way, 's', ss); attr(way, 'born', born); way.setIndex(index)
    show(root, new T.Mesh(way, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,born;varying float a,b,c;void main(){a=u;b=s;c=born;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c;uniform float t,off;${FLAG}
      void main(){float age=t-c,far=b/${long.toFixed(2)};if(age<0.||off*1.6>far+.02)discard;
        float bloom=smoothstep(.16,.62,age)*step(${OUT.toFixed(2)},c),v=abs(a),e=max(fwidth(a),.002),ink=mix(.34+.08*sin(b*9.)*exp(-age),1.,bloom)+(1.-step(${OUT.toFixed(2)},c))*.5;if(v>ink)discard;
        vec3 k=mix(INK,PALE,smoothstep(.24-e,.24+e,v)*bloom);k=mix(k,RED,smoothstep(.46-e,.46+e,v)*bloom);k=mix(k,PALE,smoothstep(.92-e,.92+e,v)*bloom);
        gl_FragColor=vec4(k*(.95+.05*sin(b*5.-t*6.)),1.);}` })))

    // ---------- the name ----------
    const sheet = kit.live(root), STEP = 0.1, letters = [...NAME].map((_, l) => {
      const mine = name.strokes.flatMap((s, i) => (s.letter === l ? [i] : [])), legs: { i: number; from: number; long: number; at(k: number): T.Vector2 }[] = []; let sum = 0
      mine.forEach((i, n) => { const s = name.strokes[i]; if (n) { const a = name.strokes[mine[n - 1]].at(1), b = s.at(0), hop = Math.max(0.05, a.distanceTo(b) * 0.45); legs.push({ i: -1, from: sum, long: hop, at: (k) => a.clone().lerp(b, k) }); sum += hop } legs.push({ i, from: sum, long: s.long, at: (k) => s.at(k) }); sum += s.long })
      const from = LAND + l * STEP, span = WRITTEN - LAND - (7 - l) * 0.02 - l * STEP; return { legs, sum, from, when: (d: number) => from + span * (d / sum), done: (t: number) => sum * part(t, from, from + span) }
    })
    const P: number[] = [], U: number[] = [], S: number[] = [], L: number[] = [], B: number[] = [], F: number[] = [], cap = WIDE * 1.25
    for (const { legs, when } of letters) for (const { i, from, long } of legs) {
      if (i < 0) continue
      const s = name.strokes[i], n = Math.ceil((long + 2 * cap) / 0.008), first = U.length
      for (let j = 0; j <= n; j++) { const e = -cap + (j / n) * (long + 2 * cap), k = Math.min(1, Math.max(0, e / long)), p = s.at(k), w = s.way(k), over = e - k * long; for (const side of [-1, 1]) { P.push(p.x + w.x * over - w.y * cap * side, p.y + w.y * over + w.x * cap * side, 0); U.push((cap / WIDE) * side); S.push(e); L.push(long); B.push(when(from + k * long)) } if (j < n) { const q = first + j * 2; F.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } }
    }
    const strip = new T.BufferGeometry(); attr(strip, 'position', P, 3); attr(strip, 'u', U); attr(strip, 's', S); attr(strip, 'len', L); attr(strip, 'born', B); strip.setIndex(F)
    // The same ribbon five times, from the shadow up to the blue in the middle. So where two pieces meet, the colours join, as they do in the flag.
    ;([[1.02, 'vec3(.16,.2,.4)*1.', 0.022], [1, 'PALE', 0], [0.88, 'RED', 0], [0.5, 'PALE', 0], [0.27, 'INK', 0]] as const).forEach(([edge, color, off], layer) => {
      const m = show(sheet, new T.Mesh(strip, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,len,born;varying float a,b,c,l,x;void main(){a=u;b=s;c=born;l=len;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c,l,x;uniform float t,off;${FLAG}
        void main(){float past=max(max(-b,b-l),0.)/${WIDE.toFixed(3)},d=length(vec2(a,past)),soft=max(fwidth(d),.001),age=t-c,bloom=smoothstep(.08,.5,age),edge=${layer === 4 ? 'mix(.42,.27,bloom)' : `${edge.toFixed(2)}*bloom`};
          float on=(1.-smoothstep(edge-soft,edge+soft*.4,d))*step(0.,age)*(1.-smoothstep(-.1,0.,(off*1.6-.6)*${(name.wide + 0.7).toFixed(2)}-x-${(name.wide / 2 + 0.2).toFixed(2)}));if(on<.01)discard;
          gl_FragColor=vec4(${color}*(.96+.04*sin(x*7.-t*5.)),on${layer ? '' : '*.55'});}` })), layer + 1)
      m.position.set(off, -off * 1.4, -0.03 + layer * 0.002)
    })
    const drops = letters.map(() => { const g = kit.live(root); kit.ball(g, kit.lit('#1d2f7a'), 0.13); kit.ball(g, kit.lit('#7f96e0'), 0.035, -0.045, 0.06, 0.085); return g })

    // ---------- the children and the band ----------
    const legs = (c: string) => [-1, 1].map((s) => box(c, 0.065, 0.18, 0.08, s * 0.045, 0.09, 0)), face = [ball('#ffffff', 0.09, 0, 0.43, 0)], eyes = [-1, 1].map((s) => ball('#241d2b', 0.013, s * 0.034, 0.435, 0.085)), body = () => [drum('#ffffff', 0.07, 0.115, 0.22, 0, 0.25, 0), dye(new T.CylinderGeometry(0.028, 0.028, 0.22, 6).rotateZ(-0.35), '#ffffff', 0.12, 0.42, 0.03), dye(new T.CylinderGeometry(0.028, 0.028, 0.16, 6).rotateZ(-0.35), '#ffffff', -0.11, 0.24, 0)]
    const flag = [drum('#f3ead6', 0.009, 0.009, 0.44, 0.16, 0.68, 0.05), box('#c8202f', 0.27, 0.19, 0.008, 0.3, 0.8, 0.05), box('#ffffff', 0.27, 0.062, 0.014, 0.3, 0.8, 0.05), box('#ffffff', 0.062, 0.19, 0.014, 0.265, 0.8, 0.05), box('#1d3a72', 0.27, 0.03, 0.02, 0.3, 0.8, 0.05), box('#1d3a72', 0.03, 0.19, 0.02, 0.265, 0.8, 0.05)]
    const KIDS = 96, BAND = 10, FLY = PLACES.length - BAND, all = KIDS + BAND
    const coat = many(root, mergeGeometries(body())!, all, ['#d8323c', '#24407c', '#ffffff', '#2f7a55', '#ffc93c', '#8a3a5c', '#5fa8d8']), skin = many(root, mergeGeometries(face)!, all, ['#f0c09a', '#f4cba8', '#c98a5c', '#8a5a3c', '#f0c09a']), hair = many(root, mergeGeometries([ball('#ffffff', 0.097, 0, 0.458, -0.022, 0.85)])!, all, ['#6d4630', '#e0b860', '#3a2a24', '#22202a', '#c8743a']), feet = many(root, mergeGeometries([...legs('#2f3650'), ...eyes])!, all), flags = many(root, mergeGeometries(flag)!, KIDS)
    const gold = '#ffc23c', horn = many(root, mergeGeometries([dye(new T.TorusGeometry(0.07, 0.022, 6, 14), gold, 0.02, 0.33, 0.15), dye(new T.CylinderGeometry(0.11, 0.025, 0.2, 12).rotateX(0.9), gold, 0.06, 0.45, 0.24), ...[drum('#1d2f6a', 0.085, 0.09, 0.09, 0, 0.545, -0.005), drum('#ffffff', 0.093, 0.093, 0.02, 0, 0.51, -0.005), ball('#ffffff', 0.035, 0, 0.62, 0.03, 1.6)]])!, BAND), snare = many(root, mergeGeometries([drum('#ffffff', 0.13, 0.13, 0.13, 0, 0.25, 0.2), drum('#c8202f', 0.134, 0.134, 0.03, 0, 0.3, 0.2), drum('#c8202f', 0.134, 0.134, 0.03, 0, 0.2, 0.2), box('#e9cf9a', 0.012, 0.012, 0.2, 0.06, 0.36, 0.2), box('#e9cf9a', 0.012, 0.012, 0.2, -0.06, 0.38, 0.2), drum('#1d2f6a', 0.085, 0.09, 0.09, 0, 0.545, -0.005), drum('#ffffff', 0.093, 0.093, 0.02, 0, 0.51, -0.005), ball('#ffffff', 0.035, 0, 0.62, 0.03, 1.6)])!, BAND)
    const red = new T.Color('#d8323c'); for (let i = 0; i < BAND; i++) coat.setColorAt(i, red)
    const late = cadet(root), roll = kit.live(late.arms[1], 0.03, -0.2, 0.03); kit.box(roll, '#fff4d6', 0.2, 0.26, 0.012, 0.02, -0.22, 0); for (let i = 0; i < 3; i++) kit.box(roll, '#8a8494', 0.13, 0.012, 0.018, 0.02, -0.08 - i * 0.045, 0); kit.box(roll, '#c8372d', 0.03, 0.03, 0.02, 0.05, -0.31, 0)

    const M = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), basis = new T.Matrix4(), p = V(0, 0, 0), p2 = V(0, 0, 0), s3 = V(1, 1, 1), ez = V(0, 0, 0), him: [number, number, number] = [0, 0, 0]
    const onLetter = ([l, x, y]: [number, number, number], out: T.Vector3) => { let left = 0; for (let i = 0; i < l; i++) left += RIBBON[NAME[i]][0] + 0.26; return root.worldToLocal(sheet.localToWorld(out.set(left + x - name.wide / 2, y - 0.5 + WIDE * 0.86, 0.02))) }
    /** Where walker n of the parade is on the road. The band goes first and has to run. The children come up behind it, and stroll. */
    const slot = (i: number) => split + 0.035 + (1 - split - 0.08) * ((i - BAND + 0.5) / KIDS), shoot = (n: number) => LAND + 0.55 + n * 0.1
    const heading = (u: number) => { track(u - 0.003, p2); track(u + 0.003, ez).sub(p2); return Math.atan2(ez.x, ez.z) }
    const MARCH = 60 / 126, bob = (t: number, i: number) => Math.abs(Math.sin((t / MARCH) * Math.PI + (i % 2) * 0.12))
    const front = spill[7].clone(), room = local(0.03, 0.42, 0.25), T3 = (v: T.Vector3): [number, number, number] => [v.x, v.y, v.z]

    const song = ['67:.5 67:.25 67:.25 72:1', '72:.5 74:.5 76:1', '76:.5 74:.5 72:.5 76:.5', '74:1.5 67:.5', '67:.5 67:.25 67:.25 74:1', '74:.5 76:.5 77:1', '76:.5 77:.5 74:.5 71:.5', '72:1 76:.5 77:.5', '79:1 76:.5 79:.5', '81:.5 79:.5 77:1', '77:.5 76:.5 74:.5 77:.5', '76:.5 74:.5 72:.5 74:.5', '76:1 79:1', '81:.5 79:.5 77:.5 74:.5', '72:.5 76:.5 74:.5 71:.5', '72:2'], ROOT = [48, 48, 48, 43, 43, 43, 43, 48, 48, 41, 43, 48, 48, 41, 43, 48], BAR = 2 * MARCH, ON = OUT + 0.45, bars = Math.floor((HURRA[0] - 0.25 - ON) / BAR)
    const cheer = (at: number, up: number): Cue => [at, () => { for (let i = 0; i < 9; i++) { const f = (260 + i * 47) * up; sound.glide(f, f * 1.45, { dur: 0.5, vol: 0.03, type: 'triangle', delay: dice(i) * 0.05 }) } sound.hiss({ from: 900, to: 1700, dur: 0.42, vol: 0.12 }); [48, 55, 60, 64, 67].forEach((n) => sound.note(n + Math.round((up - 1) * 24), { voice: 'brass', dur: 0.4, vol: 0.05 })); sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.3 }) }]
    return {
      seconds: END,
      cues: [
        [0.25, () => sound.glide(240, 400, { dur: 0.7, vol: 0.05, type: 'sawtooth' })],
        // Goose feathers on good paper.
        ...Array.from({ length: 13 }, (_, i): Cue => [0.95 + i * 0.17, () => sound.hiss({ from: 3200 + 900 * dice(i), to: 4600, dur: 0.09 + 0.05 * dice(i, 2), vol: 0.09 })]), ...Array.from({ length: 5 }, (_, i): Cue => [1.3 + i * 0.44, () => sound.note(55 + i * 2, { voice: 'wood', vol: 0.12, dur: 0.12 })]),
        [2.75, () => sound.glide(420, 760, { dur: 0.55, vol: 0.05 })], [SPILL, () => { sound.note(86, { voice: 'glass', vol: 0.15, dur: 0.4 }); sound.note(50, { voice: 'wood', vol: 0.25, dur: 0.15 }) }], ...[0, 1, 2, 3].map((i): Cue => [POUR + i * 0.2, () => sound.glide(230 + i * 35, 420 + i * 60, { dur: 0.13, vol: 0.1 })]),
        [OUT - 0.15, () => sound.glide(180, 700, { dur: 0.6, vol: 0.06 })], ...[0, 0.125, 0.25, 0.3125, 0.375].map((k): Cue => [OUT + 0.02 + k * 0.95, () => { sound.hiss({ from: 2400, to: 1700, dur: 0.07, vol: 0.18 }); sound.note(50, { voice: 'wood', dur: 0.06, vol: 0.12 }) }]),
        ...Array.from({ length: bars }, (_, i): Cue[] => { const at = ON + i * BAR, r = ROOT[i % 16], major = r === 41 ? [65, 69, 72] : r === 43 ? [62, 65, 71] : [64, 67, 72]; return [[at, () => { sound.tune(song[i % 16], { bpm: 126, voice: 'brass', vol: 0.085 }); if (i > 4) sound.tune(song[i % 16], { bpm: 126, voice: 'glass', vol: 0.035 }) }], ...[0, 1].flatMap((b): Cue[] => [[at + b * MARCH, () => { sound.note(b ? r - (r === 43 ? 5 : r === 41 ? 0 : 5) : r - 12, { voice: 'brass', dur: 0.24, vol: 0.09 }); sound.note(33, { voice: 'wood', dur: 0.2, vol: 0.24 }) }], [at + (b + 0.5) * MARCH, () => { major.forEach((n) => sound.note(n - 5 < 60 ? n : n, { voice: 'brass', dur: 0.12, vol: 0.022 })); sound.hiss({ from: 2300, to: 1700, dur: 0.06, vol: 0.12 }) }], [at + (b + 0.75) * MARCH, () => sound.hiss({ from: 2300, to: 1800, dur: 0.04, vol: 0.07 })]])] }).flat(),
        [6.2, () => perform('gardermoen', 'firsttrain', 'delta', 'henie', 'tusenfryd', 'maud', 'mound', 'atom', 'anna', 'booms', 'marie')],
        [JUMP, () => sound.glide(300, 1100, { dur: 0.8, vol: 0.05, type: 'triangle' })], ...letters.map(({ from }, l): Cue => [from, () => sound.note([60, 64, 67, 72, 76, 79, 84, 88][l], { voice: 'glass', dur: 0.4, vol: 0.09 })]),
        cheer(HURRA[0], 1), cheer(HURRA[1], 1.12), cheer(HURRA[2], 1.26),
        // And then the one who had to go back for the paper.
        ...Array.from({ length: 6 }, (_, i): Cue => [HURRA[2] + 0.55 + i * 0.1, () => sound.note(70 + (i % 2) * 3, { voice: 'wood', dur: 0.06, vol: 0.09 })]), [LATE, () => { sound.glide(760, 1240, { dur: 0.28, vol: 0.1, type: 'triangle' }); sound.glide(1240, 1010, { dur: 0.16, vol: 0.08, type: 'triangle', delay: 0.26 }) }],
        [LATE + 0.75, () => { [48, 60, 64, 67, 72].forEach((n) => sound.note(n, { voice: 'brass', dur: 0.16, vol: 0.06 })); sound.note(33, { voice: 'wood', vol: 0.28 }) }], [LATE + 1.02, () => { [36, 48, 60, 64, 67, 72, 76].forEach((n) => sound.note(n, { voice: 'brass', dur: 0.75, vol: 0.055 })); sound.note(33, { voice: 'wood', vol: 0.32 }); for (const x of [-0.6, 0, 0.6]) sparks.burst(sky(x, 0.75), { n: 40, colors: ['#d8323c', '#ffffff', '#2f55b0'], up: 2, speed: 4, gravity: 4, size: 0.16, life: 1.5 }) }], [GO, () => sound.glide(700, 200, { dur: 0.8, vol: 0.05, type: 'triangle' })],
      ],
      shots: [{ at: 0, turn: 8, pitch: 19, near: 0.086, target: T3(room) }, { at: 3.2, turn: 6, pitch: 21, near: 0.066, target: T3(room) }, { at: OUT - 0.25, turn: 4, pitch: 24, near: 0.078, target: T3(front) }, { at: OUT + 1.3, turn: 0, pitch: 34, near: 0.26, target: T3(land[1]) }, { at: 8, turn: -6, pitch: 40, near: 0.62, target: [0.5, 0, 2] }, { at: JUMP - 0.3, turn: -2, pitch: 26, near: 0.86, target: [-0.6, 3, 0] }, { at: LAND + 0.4, turn: 0, pitch: 9, near: 1.05 }, { at: HURRA[2] + 0.35, turn: 0, pitch: 9, near: 1.05 }, { at: LATE - 0.2, turn: -2, pitch: 7, near: 0.4, target: him }, { at: LATE + 0.35, turn: -2, pitch: 7, near: 0.4, target: him }, { at: LATE + 1.1, turn: 0, pitch: 9, near: 1.05 }, { at: END, turn: 0, pitch: 9, near: 1.05 }],
      light: (t) => ({ night: 0, sky: ['#3f86d8', '#ffe6bd'], sun: '#fff0d0', much: 0.9 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        home.userData.wide = hold(t, 0.2, 1, 7.6, 8.8); hall.visible = t < 8.9
        name.lay(0.3, 0.3, 0.05); sheet.position.copy(name.middle); sheet.quaternion.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, ez.crossVectors(name.right, name.rise))); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        clock.t.value = t; clock.off.value = part(t, GO, END - 0.1)
        // Signing. Everybody dips, writes and looks important, until somebody is a little eager.
        const shock = hold(t, SPILL + 0.12, SPILL + 0.3, OUT + 0.3, OUT + 0.8), out = ramp(t, OUT - 0.1, OUT + 0.7)
        names.forEach((g, i) => { const k = part(t, 0.9 + i * 0.2, 1.1 + i * 0.2); g.visible = k > 0; g.scale.set(Math.max(0.01, k), 1, 1) })
        men.forEach(({ g, a, x, z, back }, i) => { const busy = hold(t, 0.7, 0.9, 3, 3.3), look = lerp(0.12 * Math.sin(t * 1.7 + i * 2), Math.atan2(0.42 - x, 0.22 - z), shock * (1 - out)); g.rotation.set(0.12 * busy * (back ? 0.4 : 1) * (1 + 0.4 * Math.sin(t * 9 + i * 1.7)) + 0.1 * shock * (1 - out), look, 0); a.rotation.x = -0.9 * busy - 0.35 * busy * Math.sin(t * 17 + i * 2.1) - (i === 7 ? 1.2 * shock : 0); g.position.y = (back ? 0.25 : 0.17) + 0.05 * hop(t, SPILL + 0.05, SPILL + 0.28) })
        const stretch = ramp(t, 2.6, 3.3) * (1 - ramp(t, SPILL + 0.1, SPILL + 0.4)), away = ramp(t, OUT + 0.3, OUT + 0.9); young.g.scale.setScalar(0.52); young.g.position.set(lerp(0.95, 0.6, ramp(t, 1.7, 2.5)) + 0.14 * ramp(t, SPILL + 0.1, SPILL + 0.4) - 0.6 * away, 0.1 + 0.02 * bob(t * 2, 0) * hold(t, 1.6, 1.7, 2.4, 2.5) + 0.05 * stretch, 0.33 + 0.2 * away); young.g.rotation.set(0.22 * stretch, -1.85 + 0.9 * shock * (1 - away) + 1.6 * away, 0.18 * stretch); young.arms[0].rotation.set(-1.5 * hold(t, 1.8, 2.3, SPILL + 0.2, SPILL + 0.5) - 1.1 * stretch, 0, -2.4 * shock * (1 - away)); young.arms[1].rotation.set(-0.4 * stretch, 0, 2.4 * shock * (1 - away)); quill.visible = t < SPILL + 0.3
        const tip = ramp(t, SPILL, SPILL + 0.22); well.rotation.set(1.5 * tip * 0.35, 0, -1.45 * tip + 0.35 * boing(t, SPILL + 0.2, 16, 5)); well.position.set(0.42 + 0.02 * tip, 0.302 + 0.03 * tip, 0.2)

        const off = clock.off.value, size1 = name.size * KID, up = HURRA.reduce((s, h) => s + hop(t, h, h + 0.5), 0) * 0.5 + 0.45 * hop(t, LATE + 1, LATE + 1.4) * (t > LATE ? 1 : 0), stare = hold(t, LATE - 0.5, LATE - 0.2, LATE + 0.6, LATE + 0.8), yaw = name.yaw
        letters.forEach(({ legs, done, from }, l) => {
          const g = drops[l], leave = JUMP - 0.1 + l * 0.07, d = done(t), leg = legs[Math.max(0, legs.findLastIndex((o) => o.from <= d))], k = Math.min(1, (d - leg.from) / leg.long), w = leg.at(k); root.worldToLocal(sheet.localToWorld(p.set(w.x, w.y, 0.05 + (leg.i < 0 ? 0.12 * Math.sin(k * Math.PI) : 0))))
          if (t < from) { const f = part(t, leave, from); track(1, p2); p.lerpVectors(p2, p, smooth(f)); p.y += 3.5 * hop(f, 0, 1) }
          g.position.copy(p); g.visible = t > leave && t < WRITTEN + 0.35; g.scale.setScalar(Math.max(0.01, name.size * 0.85 * ramp(t, leave, leave + 0.3) * (1 - ramp(t, WRITTEN, WRITTEN + 0.3))))
        })
        const head = far(t)
        for (let i = 0; i < all; i++) {
          const band = i < BAND, fly = band ? i : i - (all - FLY) >= 0 ? BAND + i - (all - FLY) : -1, u = band ? Math.max(split + 0.004, Math.min(0.985 - i * 0.004, head - 0.02 - (0.3 + 0.7 * head) * (0.012 + i * 0.0085))) : Math.min(0.99, slot(i) + 0.0042 * Math.max(0, t - pass(slot(i))))
          const birth = band ? pass(split + 0.02) + 0.14 + i * 0.09 : pass(slot(i)) + 0.3; let k = pop(part(t, birth, birth + 0.35)) * (off * 1.6 > u ? 0 : 1), s = size(u), dy = 0.1 * bob(t, i) * s, turn = heading(u)
          track(u, p); if (!band) { const side = (i % 2 ? 1 : -1) * 0.1 * s; p.x += Math.cos(turn) * side; p.z -= Math.sin(turn) * side }
          if (t > HURRA[0] - 0.1) dy = 0.9 * up * s
          q.setFromEuler(e.set(0, turn, 0.1 * Math.sin((t / MARCH) * Math.PI + i)))
          if (fly >= 0 && t > shoot(fly) - 0.75) {
            const f = part(t, shoot(fly) - 0.75, shoot(fly)), c = smooth(f), spot = PLACES[fly]; onLetter(spot, p2); if (spot[0] === 7 && band === false) dy *= 1
            q2.setFromEuler(e.set(0, yaw + stare * Math.atan2(name.wide * 0.4 * name.size - (p2.x - name.middle.x), 6) * 0.9 - TAU * (1 - c), 0.07 * Math.sin((t / MARCH) * Math.PI + i) * (1 - stare))); p.lerp(p2, c); p.y += 4 * hop(f, 0, 1); q.slerp(q2, c); s = lerp(s, size1, c); dy = lerp(dy, (t > HURRA[0] - 0.1 ? 0.6 * up : 0.05 * bob(t, i)) * size1, c); k *= off * 1.6 - 0.6 > spot[0] / 8 - 0.02 ? 0 : 1
          }
          p.y += dy; M.compose(p, q, s3.setScalar(Math.max(0.0001, k * s))); for (const m of [coat, skin, hair, feet]) m.setMatrixAt(i, M)
          if (!band) flags.setMatrixAt(i - BAND, M); else { const drummer = i % 3 === 1; (drummer ? snare : horn).setMatrixAt(i, M); M.makeScale(0, 0, 0); (drummer ? horn : snare).setMatrixAt(i, M) }
        }
        for (const m of [coat, skin, hair, feet, flags, horn, snare]) m.instanceMatrix.needsUpdate = true

        // Konow, with the constitution in his hand, sixty steps behind.
        const goes = OUT + 1, u = lerp(split + 0.004, 0.99, part(t, goes, HURRA[2] + 0.1) ** 1.15), f = part(t, HURRA[2] + 0.1, HURRA[2] + 1), c = smooth(f), hail = hop(t, LATE - 0.02, LATE + 0.5), s = lerp(size(u), size1 * 1.1, c); onLetter([7, 0.3, 1], p2); track(u, p); late.g.position.copy(p).lerp(p2, c); late.g.position.y += 0.12 * s * Math.abs(Math.sin(t * 15)) * (1 - c) + 4 * hop(f, 0, 1) + 0.45 * s * hail + 0.3 * s * hop(t, LATE + 1, LATE + 1.4)
        late.g.rotation.set(0.25 * (1 - c), lerp(heading(u), yaw + TAU, c), 0); late.g.visible = t > goes && off * 1.6 - 0.6 < 0.95; late.g.scale.setScalar(Math.max(0.01, s * pop(part(t, goes, goes + 0.3)))); const wave = Math.max(hold(t, LATE - 0.15, LATE, LATE + 0.5, LATE + 0.7), hold(t, LATE + 0.95, LATE + 1.1, GO - 0.2, GO)); late.arms[1].rotation.set(0, 0, lerp(1.6 + 0.3 * Math.sin(t * 15), 2.9, Math.max(wave, 1 - c))); late.arms[0].rotation.set(0.9 * Math.sin(t * 15) * (1 - c), 0, -2.6 * wave)
        onLetter([7, 0.15, 0.85], p2); him[0] = p2.x; him[1] = p2.y; him[2] = p2.z
      },
    }
  },
})
