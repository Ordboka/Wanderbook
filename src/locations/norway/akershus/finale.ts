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
/** Where there is room to stand on the letters: they step off here when they march past. The top of the last S is kept for somebody who is late. */
const PLACES: [letter: number, x: number, y: number][] = [
  [0, 0.37, 1], [0, 0.37, 0.34], [1, 0, 1], [1, 0.58, 1], [2, 0.2, 1], [2, 0.46, 1], [2, 0.3, 0.52], [2, 0.24, 0], [2, 0.48, 0], [3, 0.24, 1], [3, 0.26, 0.48], [4, 0.3, 1], [4, 0.3, 0],
  [5, 0, 1], [5, 0.2, 0.52], [5, 0.44, 0.52], [5, 0.64, 1], [6, 0, 1], [6, 0.66, 1], [7, 0.3, 0],
]
// The way of the parade: from Eidsvoll past Lillestrøm, Ski and Drøbak, over the fjord to Asker and Bærum, right round the capital.
const WAY: [lat: number, lon: number][] = [[60.252, 11.2], [60.215, 11.3], [60.14, 11.385], [60.05, 11.33], [59.98, 11.22], [59.915, 11.06], [59.84, 11.05], [59.76, 10.955], [59.68, 10.86], [59.64, 10.74], [59.65, 10.55], [59.73, 10.45], [59.82, 10.36], [59.9, 10.385], [59.968, 10.46]]
/** From which side we look, and on which side of the road somebody eats an ice cream. */
const TURN = 22, ICY = 0.56
/** Where we stand when it comes by. */
const STREET: [lat: number, lon: number] = [60.008, 11.272]
const UP: [x: number, y: number, z: number][] = [[-11.4, 1.4, -1.8], [-13, 3.2, -4.4], [-15.6, 5.2, -5]]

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
  // The ink of the constitution becomes the parade of 17 May. We stand in the street when it comes by, it walks up into the sky and writes the name itself, and the one who spilled the ink has to run after it all the way.
  show({ kit, root, sound, locate, target, sky, facing, reach, perform }) {
    const SPILL = 2.85, POUR = 3.5, OUT = 4.3, NEAR = 5.8, AWAY = 7.9, JUMP = 10.4, LAND = 10.85, WRITTEN = 14.15, LEAP = 14.2, LATE = 15.05, HURRA = [16.05, 16.5, 16.95], GO = 17.95, END = 19.9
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
    const raw = Array.from({ length: N + 1 }, (_, i) => course.getPointAt(i / N)), start = raw.findIndex((p) => p.distanceTo(spill[INDOORS]) < long / N), high = raw.findIndex((p, i) => i > N / 2 && p.y > 1.2)
    const ground = raw.map((p) => y0(p.x, p.z)), points = raw.map((p, i) => { if (i < start) return p; let top = 0; for (let k = -5; k <= 5; k++) top = Math.max(top, ground[Math.min(N, Math.max(start, i + k))]); return V(p.x, Math.max(i > high ? p.y : 0, top + 0.13 * ramp(i, start, start + 9) + 0.03), p.z) })
    for (let n = 0; n < 6; n++) for (let i = start + 2; i < N; i++) points[i].y = Math.max((points[i - 1].y + points[i + 1].y) / 2, ground[i] + 0.09)
    const track = (u: number, out = V(0, 0, 0)) => { const k = Math.min(N - 0.001, Math.max(0, u * N)), i = Math.floor(k); return out.lerpVectors(points[i], points[i + 1], k - i) }
    const split = start / N, [sx, , sz] = locate(...STREET).toArray(), here = raw.reduce((best, p, k) => (k > start && Math.hypot(p.x - sx, p.z - sz) < Math.hypot(raw[best].x - sx, raw[best].z - sz) ? k : best), start) / N
    /** How far the ribbon is along the road, in units: a dash to the street, a walk past us, and then right round the county. */
    const run = (t: number) => { const a = split * long, b = here * long - 0.7, c = b + (AWAY - NEAR) * 1.75; return t < OUT ? a * part(t, POUR, OUT) ** 1.4 : t < NEAR ? lerp(a, b, part(t, OUT, NEAR)) : t < AWAY ? lerp(b, c, part(t, NEAR, AWAY)) : lerp(c, long, 0.15 * part(t, AWAY, JUMP) + 0.85 * part(t, AWAY, JUMP) ** 1.7) }
    const far = (t: number) => run(t) / long
    const pass = (u: number) => { let a = POUR, b = JUMP; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; far(m) < u ? (a = m) : (b = m) } return (a + b) / 2 }
    const size = (u: number) => lerp(0.6, 1.3, ramp(u, split, 0.42)), half = (u: number) => (u < split ? lerp(0.05, 0.075, u / split) : lerp(0.075, size(u) * 0.31, ramp(u, split, split + 0.03)))
    const pos: number[] = [], us: number[] = [], ss: number[] = [], born: number[] = [], index: number[] = [], d = V(0, 0, 0), e0 = V(0, 0, 0) // where it climbs it turns its face to us, or we would look at its edge
    for (let i = 0; i <= N; i++) { d.subVectors(points[Math.min(N, i + 2)], points[Math.max(0, i - 2)]).setY(0).normalize(); const w = half(i / N), p = points[i], when = pass(i / N); const bank = ramp(i, high, high + (N - high) * 0.6), rise = points[Math.min(N, i + 2)].y - points[Math.max(0, i - 2)].y, run = points[Math.min(N, i + 2)].x - points[Math.max(0, i - 2)].x, flat = Math.hypot(rise, run) || 1; e0.set(lerp(-d.z, rise / flat, bank), lerp(0, -run / flat, bank), lerp(d.x, 0, bank)).setLength(w); for (const s of [-1, 1]) { pos.push(p.x + e0.x * s, p.y + e0.y * s, p.z + e0.z * s); us.push(s); ss.push((i / N) * long); born.push(when) } if (i < N) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
    const clock = { t: { value: 0 }, off: { value: 0 } }, attr = (g: T.BufferGeometry, k: string, a: number[], n = 1) => g.setAttribute(k, new T.Float32BufferAttribute(a, n))
    const FLAG = 'const vec3 RED=vec3(.80,.10,.17),PALE=vec3(1.,.98,.95),INK=vec3(.10,.17,.46);', way = new T.BufferGeometry(); attr(way, 'position', pos, 3); attr(way, 'u', us); attr(way, 's', ss); attr(way, 'born', born); way.setIndex(index)
    show(root, new T.Mesh(way, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,born;varying float a,b,c;void main(){a=u;b=s;c=born;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c;uniform float t,off;${FLAG}
      void main(){float age=t-c,far=b/${long.toFixed(2)};if(age<0.||off*1.6>far+.02)discard;
        float bloom=smoothstep(.16,.62,age)*step(${OUT.toFixed(2)},c),v=abs(a),e=max(fwidth(a),.002),ink=mix(.34+.08*sin(b*9.)*exp(-age),1.,bloom)+(1.-step(${OUT.toFixed(2)},c))*.5;if(v>ink)discard;
        vec3 k=mix(INK,PALE,smoothstep(.24-e,.24+e,v)*bloom);k=mix(k,RED,smoothstep(.46-e,.46+e,v)*bloom);k=mix(k,PALE,smoothstep(.92-e,.92+e,v)*bloom);
        gl_FragColor=vec4(k*(.95+.05*sin(b*5.-t*6.)),1.);}` })))

    // ---------- the name ----------
    // One pen, one line, from left to right. Where a letter needs a new stroke, the pen hops.
    const sheet = kit.live(root), legs: { i: number; letter: number; from: number; long: number; at(k: number): T.Vector2 }[] = []; let sum = 0
    name.strokes.forEach((s, i) => { if (i) { const a = name.strokes[i - 1].at(1), b = s.at(0), hop = Math.max(0.05, a.distanceTo(b) * 0.4); legs.push({ i: -1, letter: s.letter, from: sum, long: hop, at: (k) => a.clone().lerp(b, k) }); sum += hop } legs.push({ i, letter: s.letter, from: sum, long: s.long, at: (k) => s.at(k) }); sum += s.long })
    const when = (d: number) => LAND + (WRITTEN - LAND) * (d / sum), drawn = (t: number) => sum * part(t, LAND, WRITTEN)
    // Marching along the line is quick to look up. Behind the last letter it goes on a little, out of the picture.
    const FINE = 900, OVER = 2.2, line = Array.from({ length: FINE + 1 }, (_, n) => { const d = (n / FINE) * sum, leg = legs[Math.max(0, legs.findLastIndex((o) => o.from <= d))], k = Math.min(1, (d - leg.from) / leg.long), v = leg.at(k); return { x: v.x, y: v.y, up: leg.i < 0 ? Math.sin(k * Math.PI) : 0, letter: leg.letter } }), tail = line[FINE]
    const onLine = (d: number) => { if (d > sum) { const k = (d - sum) / OVER; return { x: tail.x + 2.6 * k, y: tail.y - 0.5 * Math.sin(k * 2.6) + 0.5 * k, up: 0 } } return line[Math.max(0, Math.min(FINE, Math.round((d / sum) * FINE)))] }
    const P: number[] = [], U: number[] = [], S: number[] = [], Ls: number[] = [], B: number[] = [], F: number[] = [], cap = WIDE * 1.25
    for (const { i, from, long } of legs) {
      if (i < 0) continue
      const s = name.strokes[i], n = Math.ceil((long + 2 * cap) / 0.008), first = U.length
      for (let j = 0; j <= n; j++) { const e = -cap + (j / n) * (long + 2 * cap), k = Math.min(1, Math.max(0, e / long)), p = s.at(k), w = s.way(k), over = e - k * long; for (const side of [-1, 1]) { P.push(p.x + w.x * over - w.y * cap * side, p.y + w.y * over + w.x * cap * side, 0); U.push((cap / WIDE) * side); S.push(e); Ls.push(long); B.push(when(from + k * long)) } if (j < n) { const q = first + j * 2; F.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } }
    }
    const strip = new T.BufferGeometry(); attr(strip, 'position', P, 3); attr(strip, 'u', U); attr(strip, 's', S); attr(strip, 'len', Ls); attr(strip, 'born', B); strip.setIndex(F)
    const eaten = { value: 0 }
    // The same ribbon five times, from the shadow up to the blue in the middle. So where two pieces meet, the colours join, as they do in the flag.
    ;([[1.02, 'vec3(.16,.2,.4)*1.', 0.022], [1, 'PALE', 0], [0.88, 'RED', 0], [0.5, 'PALE', 0], [0.27, 'INK', 0]] as const).forEach(([edge, color, off], layer) => {
      const m = show(sheet, new T.Mesh(strip, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...clock, eaten }, vertexShader: 'attribute float u,s,len,born;varying float a,b,c,l,x;void main(){a=u;b=s;c=born;l=len;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c,l,x;uniform float t,eaten;${FLAG}
        void main(){float past=max(max(-b,b-l),0.)/${WIDE.toFixed(3)},d=length(vec2(a,past)),soft=max(fwidth(d),.001),age=t-c,bloom=smoothstep(.05,.4,age),edge=${layer === 4 ? 'mix(.42,.27,bloom)' : `${edge.toFixed(2)}*bloom`};
          float on=(1.-smoothstep(edge-soft,edge+soft*.4,d))*step(0.,age)*step(eaten,c);if(on<.01)discard;
          gl_FragColor=vec4(${color}*(.96+.04*sin(x*7.-t*5.)),on${layer ? '' : '*.55'});}` })), layer + 1)
      m.position.set(off, -off * 1.4, -0.03 + layer * 0.002)
    })
    // The slope from the road up to the first letter. Where that is depends on the screen.
    const LINK = 48, link = new T.BufferGeometry(); attr(link, 'position', Array((LINK + 1) * 6).fill(0), 3); attr(link, 'u', Array.from({ length: (LINK + 1) * 2 }, (_, i) => (i % 2 ? 1 : -1))); attr(link, 's', Array.from({ length: (LINK + 1) * 2 }, (_, i) => long + (i >> 1) * 0.25)); attr(link, 'born', Array.from({ length: (LINK + 1) * 2 }, (_, i) => lerp(JUMP, LAND, (i >> 1) / LINK))); link.setIndex(Array.from({ length: LINK }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat())
    show(root, new T.Mesh(link, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...clock, eaten }, vertexShader: 'attribute float u,s,born;varying float a,b,c;void main(){a=u;b=s;c=born;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c;uniform float t,eaten;${FLAG}
      void main(){float age=t-c;if(age<0.||c<eaten)discard;float bloom=smoothstep(.05,.4,age),v=abs(a);if(v>mix(.34,1.,bloom))discard;vec3 k=mix(INK,PALE,step(.24,v)*bloom);k=mix(k,RED,step(.46,v)*bloom);k=mix(k,PALE,step(.92,v)*bloom);gl_FragColor=vec4(k*(.95+.05*sin(b*5.-t*6.)),1.);}` })))
    const bend = new T.CubicBezierCurve3(V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(1, 0, 0)); let slope = 1
    const nib = kit.live(root); kit.ball(nib, kit.lit('#1d2f7a'), 0.13); kit.ball(nib, kit.lit('#7f96e0'), 0.035, -0.045, 0.06, 0.085)

    // ---------- the children, the band and the audience ----------
    const feetOf = (c: string) => [-1, 1].map((s) => box(c, 0.065, 0.18, 0.08, s * 0.045, 0.09, 0)), face = [ball('#ffffff', 0.09, 0, 0.43, 0)], eyes = [-1, 1].map((s) => ball('#241d2b', 0.013, s * 0.034, 0.435, 0.085)), body = () => [drum('#ffffff', 0.07, 0.115, 0.22, 0, 0.25, 0), dye(new T.CylinderGeometry(0.028, 0.028, 0.22, 6).rotateZ(-0.35), '#ffffff', 0.12, 0.42, 0.03), dye(new T.CylinderGeometry(0.028, 0.028, 0.16, 6).rotateZ(-0.35), '#ffffff', -0.11, 0.24, 0)]
    const flag = [drum('#f3ead6', 0.009, 0.009, 0.44, 0.16, 0.68, 0.05), box('#c8202f', 0.27, 0.19, 0.008, 0.3, 0.8, 0.05), box('#ffffff', 0.27, 0.062, 0.014, 0.3, 0.8, 0.05), box('#ffffff', 0.062, 0.19, 0.014, 0.265, 0.8, 0.05), box('#1d3a72', 0.27, 0.03, 0.02, 0.3, 0.8, 0.05), box('#1d3a72', 0.03, 0.19, 0.02, 0.265, 0.8, 0.05)]
    const KIDS = 96, BAND = 9, CLASS = 18, BLOCK = BAND + CLASS, all = KIDS + BLOCK
    const coat = many(root, mergeGeometries(body())!, all, ['#d8323c', '#24407c', '#ffffff', '#2f7a55', '#ffc93c', '#8a3a5c', '#5fa8d8']), skin = many(root, mergeGeometries(face)!, all, ['#f0c09a', '#f4cba8', '#c98a5c', '#8a5a3c', '#f0c09a']), hair = many(root, mergeGeometries([ball('#ffffff', 0.097, 0, 0.458, -0.022, 0.85)])!, all, ['#6d4630', '#e0b860', '#3a2a24', '#22202a', '#c8743a']), feet = many(root, mergeGeometries([...feetOf('#2f3650'), ...eyes])!, all), flags = many(root, mergeGeometries(flag)!, KIDS + CLASS)
    const gold = '#ffc23c', horn = many(root, mergeGeometries([dye(new T.TorusGeometry(0.07, 0.022, 6, 14), gold, 0.02, 0.33, 0.15), dye(new T.CylinderGeometry(0.11, 0.025, 0.2, 12).rotateX(0.9), gold, 0.06, 0.45, 0.24), ...[drum('#1d2f6a', 0.085, 0.09, 0.09, 0, 0.545, -0.005), drum('#ffffff', 0.093, 0.093, 0.02, 0, 0.51, -0.005), ball('#ffffff', 0.035, 0, 0.62, 0.03, 1.6)]])!, BAND), snare = many(root, mergeGeometries([drum('#ffffff', 0.13, 0.13, 0.13, 0, 0.25, 0.2), drum('#c8202f', 0.134, 0.134, 0.03, 0, 0.3, 0.2), drum('#c8202f', 0.134, 0.134, 0.03, 0, 0.2, 0.2), box('#e9cf9a', 0.012, 0.012, 0.2, 0.06, 0.36, 0.2), box('#e9cf9a', 0.012, 0.012, 0.2, -0.06, 0.38, 0.2), drum('#1d2f6a', 0.085, 0.09, 0.09, 0, 0.545, -0.005), drum('#ffffff', 0.093, 0.093, 0.02, 0, 0.51, -0.005), ball('#ffffff', 0.035, 0, 0.62, 0.03, 1.6)])!, BAND)
    const red = new T.Color('#d8323c'); for (let i = 0; i < BAND; i++) coat.setColorAt(i, red)
    const late = cadet(root), roll = kit.live(late.arms[1], 0.03, -0.2, 0.03); kit.box(roll, '#fff4d6', 0.2, 0.26, 0.012, 0.02, -0.22, 0); for (let i = 0; i < 3; i++) kit.box(roll, '#8a8494', 0.13, 0.012, 0.018, 0.02, -0.08 - i * 0.045, 0); kit.box(roll, '#c8372d', 0.03, 0.03, 0.02, 0.05, -0.31, 0)
    // Mothers, fathers and grandparents along the road, in bunad. Taller than the children, with a flag of their own.
    const CROWD = 20, dress = many(root, mergeGeometries([drum('#ffffff', 0.085, 0.17, 0.3, 0, 0.15, 0), drum('#ffffff', 0.075, 0.085, 0.13, 0, 0.35, 0)])!, CROWD, ['#24407c', '#a8303a', '#2f6b4a', '#22242e', '#3a3f7a']), rest = many(root, mergeGeometries([ball('#f0c09a', 0.085, 0, 0.51, 0), ball('#6d4630', 0.092, 0, 0.54, -0.022, 0.85), box('#fbf6ea', 0.11, 0.1, 0.012, 0, 0.13, 0.13), ball('#d9dde4', 0.018, 0, 0.39, 0.085), ...eyes.map((e) => e.clone().translate(0, 0.08, 0)), dye(new T.CylinderGeometry(0.03, 0.026, 0.22, 6).rotateZ(-0.4), '#ffffff', 0.12, 0.46, 0.03), dye(new T.CylinderGeometry(0.03, 0.026, 0.18, 6).rotateZ(-0.35), '#ffffff', -0.11, 0.3, 0), ...flag.map((g) => g.clone().scale(0.8, 0.8, 0.8).translate(0.03, 0.04, 0))])!, CROWD)
    // The banner of the school goes first.
    const banner = kit.live(root), bearers = [-1, 1].map((k) => { const g = doll(kit, banner, k < 0 ? '#24407c' : '#d8323c', { hair: k < 0 ? '#e0b860' : '#3a2a24' }); g.position.x = k * 0.36; kit.rod(banner, '#d9a441', [k * 0.36 - k * 0.03, 0.2, 0.1], [k * 0.33, 1.12, 0.1], 0.014); kit.ball(banner, '#ffd24a', 0.028, k * 0.33, 1.14, 0.1); return g })
    kit.rod(banner, '#d9a441', [-0.36, 1.08, 0.1], [0.36, 1.08, 0.1], 0.012); kit.box(banner, '#8c1f34', 0.6, 0.42, 0.012, 0, 0.64, 0.1); kit.box(banner, '#ffd24a', 0.62, 0.025, 0.018, 0, 0.625, 0.1); for (let i = 0; i < 13; i++) kit.box(banner, '#ffd24a', 0.012, 0.045, 0.012, -0.29 + i * 0.0485, 0.585, 0.1)
    const sign = (word: string, y: number, tall: number) => spell(word, { sky, facing, reach }, { ...RIBBON, 1: [0.3, (p) => [p([0, 0.75], [0.25, 1], [0.25, 0])]], 7: [0.55, (p) => [p([0, 1], [0.55, 1], [0.18, 0])]] }).strokes.forEach((k) => { const n = Math.ceil(k.long / 0.12); for (let i = 0; i < n; i++) { const a = k.at(i / n), b = k.at((i + 1) / n); kit.rod(banner, '#ffe9a8', [a.x * tall, y + a.y * tall, 0.112], [b.x * tall, y + b.y * tall, 0.112], 0.011) } })
    sign('17', 0.96, 0.13); sign('MAI', 0.755, 0.14)
    // One of the audience has an ice cream. For now.
    const icy = doll(kit, root, '#ffc93c', { trousers: '#24407c', hair: '#c8743a' }), lick = limb(kit, icy, '#ffc93c', 1), cone = kit.live(icy, 0.13, 0.36, 0.13); kit.cone(cone, '#d9a05a', 0.045, 0.13, 0, -0.13, 0, 10).rotation.x = Math.PI; limb(kit, icy, '#ffc93c', -1)
    kit.box(icy, '#1d3a72', 0.03, 0.1, 0.01, -0.04, 0.24, 0.1); lick.rotation.x = -1.9; cone.children[0].position.y = 0
    const scoop = kit.live(root); kit.ball(scoop, '#ff9fc0', 0.062, 0, 0, 0, 0.055); kit.ball(scoop, '#fff3dd', 0.03, 0.02, 0.03, 0.03); const more = kit.live(cone); ['#ff9fc0', '#fff3dd', '#8a5a3c', '#a8dcb0', '#ff9fc0'].forEach((c, i) => kit.ball(more, c, 0.068 - i * 0.004, i % 2 ? 0.012 : -0.01, 0.035 + i * 0.085, 0))
    const HATS = BLOCK, hats = many(root, mergeGeometries([drum('#d8202c', 0.115, 0.1, 0.06, 0, 0.03, 0), box('#22242e', 0.12, 0.012, 0.07, 0, 0.004, 0.1), ball('#22242e', 0.018, 0, 0.065, 0)])!, HATS)
    const PAPER = 620, paper = many(root, dye(new T.PlaneGeometry(0.3, 0.19), '#ffffff'), PAPER, ['#e02634', '#ffffff', '#2f55c0', '#e02634', '#ffffff']); paper.castShadow = false

    const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), basis = new T.Matrix4(), p = V(0, 0, 0), p2 = V(0, 0, 0), s3 = V(1, 1, 1), ez = V(0, 0, 0), none = new T.Matrix4().makeScale(0, 0, 0), him: [number, number, number] = [0, 0, 0]
    /** Where on the line somebody steps off, and how far along that is. */
    const seats = PLACES.map(([l, x, y]) => { let left = 0; for (let i = 0; i < l; i++) left += RIBBON[NAME[i]][0] + 0.26; const X = left + x - name.wide / 2, Y = y - 0.5; let best = 0, near = 9; line.forEach((v, i) => { const far = v.letter === l && !v.up ? Math.hypot(v.x - X, v.y - Y) : 9; if (far < near) { near = far; best = i } }); return (best / FINE) * sum })
    const perch = (l: number, x: number, y: number, out: T.Vector3) => { let left = 0; for (let i = 0; i < l; i++) left += RIBBON[NAME[i]][0] + 0.26; return name.put({ x: left + x - name.wide / 2, y: y - 0.5 + WIDE * 0.86 }, out) }
    const heading = (u: number) => { track(u - 0.003, p2); track(u + 0.003, ez).sub(p2); return Math.atan2(ez.x, ez.z) }
    /** Next to the road, `d` units further on than where we stand. */
    const beside = (d: number, side: number, out: T.Vector3) => { const u = here + d / long, h = heading(u); track(u, out); out.x += Math.cos(h) * side; out.z -= Math.sin(h) * side; out.y = y0(out.x, out.z); return h }
    const slot = (i: number) => split + 0.035 + (1 - split - 0.08) * ((i + 0.5) / KIDS), births = Array.from({ length: KIDS }, (_, i) => { const d = (slot(i) - here) * long, at = pass(slot(i)) + 0.3; return d > -4.5 && d < 2.5 ? Math.max(at, 9.6) : at }) // nobody else in the street while we stand there
    const BPM = 138, MARCH = 60 / BPM, bob = (t: number, i: number) => Math.abs(Math.sin((t / MARCH) * Math.PI + (i % 2) * 0.12)), T3 = (v: T.Vector3): [number, number, number] => [v.x, v.y, v.z]
    const room = local(0.03, 0.42, 0.25), accident = local(0.5, 0.4, 0.24), steps = local(0.12, 0.2, 0.95), big = size(here), street = track(here - 0.5 / long).add(V(0, 0.2 * big, 0))

    // «Ja, vi elsker» by Rikard Nordraak (1842–1866), from the sheet music, half a bar at a time. The band gets as far as «furet, værbitt over vannet» and stops there:
    // somebody is missing. After the cheering comes «med de tusen hjem».
    const SONG = ['67:1.5 65:.5', '64 62', '60 62', '64 65', '67:1.5 69:.5', '67 65', '64:2', 'r:2', '69:1.5 67:.5', '65 64', '62 64', '65 67', '67:1.5 69:.5', '69 71', '72:1.6'], ROOT = [48, 43, 48, 48, 48, 43, 48, 48, 41, 48, 50, 43, 48, 43, 48], WAIT = 12
    const chord = (r: number) => (r === 41 ? [65, 69, 72] : r === 43 ? [62, 65, 71] : r === 50 ? [62, 65, 69] : [64, 67, 72]), BAR = 2 * MARCH, ON = OUT + 0.4
    const bar = (at: number, i: number): Cue[] => { const r = ROOT[i]; return [[at, () => { sound.tune(SONG[i], { bpm: BPM, voice: 'brass', vol: 0.085 }); if (at > AWAY) sound.tune(SONG[i], { bpm: BPM, voice: 'glass', vol: 0.035 }) }], ...[0, 1].flatMap((b): Cue[] => [[at + b * MARCH, () => { sound.note(b ? r - (r === 41 ? 0 : 5) : r - 12, { voice: 'brass', dur: 0.24, vol: 0.09 }); sound.note(33, { voice: 'wood', dur: 0.2, vol: 0.24 }) }], [at + (b + 0.5) * MARCH, () => { chord(r).forEach((n) => sound.note(n, { voice: 'brass', dur: 0.12, vol: 0.022 })); sound.hiss({ from: 2300, to: 1700, dur: 0.06, vol: 0.12 }) }], [at + (b + 0.75) * MARCH, () => sound.hiss({ from: 2300, to: 1800, dur: 0.04, vol: 0.07 })]])] }
    /** The next note up that goes with what the band plays just then. */
    const inTune = (n: number, at: number) => { const c = chord(ROOT[Math.min(WAIT - 1, Math.floor((at - ON) / BAR))]); while (!c.some((k) => (n - k) % 12 === 0)) n++; return n }
    const cheer = (at: number, up: number): Cue => [at, () => { for (let i = 0; i < 9; i++) { const f = (260 + i * 47) * up; sound.glide(f, f * 1.45, { dur: 0.42, vol: 0.03, type: 'triangle', delay: dice(i) * 0.05 }) } sound.hiss({ from: 900, to: 1700, dur: 0.4, vol: 0.12 }); [48, 55, 60, 64, 67].forEach((n) => sound.note(n + Math.round((up - 1) * 24), { voice: 'brass', dur: 0.36, vol: 0.05 })); sound.note(36, { voice: 'wood', dur: 0.4, vol: 0.3 }) }]
    const patter = (from: number, n: number, note = 70): Cue[] => Array.from({ length: n }, (_, i): Cue => [from + i * 0.09, () => sound.note(note + (i % 2) * 3, { voice: 'wood', dur: 0.06, vol: 0.09 })])
    const DROP = 6.95, PUFF = 8.38, OFF = 8.95
    return {
      seconds: END,
      cues: [
        [0.2, () => sound.glide(240, 400, { dur: 0.6, vol: 0.05, type: 'sawtooth' })],
        // Goose feathers on good paper. And then nobody dares to breathe.
        ...Array.from({ length: 10 }, (_, i): Cue => [0.75 + i * 0.16, () => sound.hiss({ from: 3200 + 900 * dice(i), to: 4600, dur: 0.09 + 0.05 * dice(i, 2), vol: 0.09 })]), ...Array.from({ length: 4 }, (_, i): Cue => [1.4 + i * 0.2, () => sound.note(55 + i * 2, { voice: 'wood', vol: 0.12, dur: 0.12 })]),
        [2.3, () => sound.glide(420, 760, { dur: 0.45, vol: 0.05 })], [SPILL, () => { sound.note(86, { voice: 'glass', vol: 0.17, dur: 0.6 }); sound.note(50, { voice: 'wood', vol: 0.28, dur: 0.15 }) }], [SPILL + 0.16, () => sound.note(81, { voice: 'glass', vol: 0.08, dur: 0.4 })], ...[0, 1, 2, 3].map((i): Cue => [POUR + 0.05 + i * 0.18, () => sound.glide(230 + i * 35, 420 + i * 60, { dur: 0.13, vol: 0.1 })]),
        ...[0, 0.125, 0.25, 0.3125, 0.375].map((k): Cue => [ON - 2 * MARCH * (0.44 - k), () => { sound.hiss({ from: 2400, to: 1700, dur: 0.07, vol: 0.18 }); sound.note(50, { voice: 'wood', dur: 0.06, vol: 0.12 }) }]), ...patter(OUT + 0.5, 8),
        ...SONG.slice(0, WAIT).flatMap((_, i) => bar(ON + i * BAR, i)),
        ...[6.1, 6.9, 7.6].map((s, i): Cue => [s, () => sound.glide(520 + i * 60, 820 + i * 60, { dur: 0.3, vol: 0.035, type: 'triangle' })]), [DROP, () => sound.glide(900, 260, { dur: 0.3, vol: 0.08 })], [DROP + 0.3, () => { sound.hiss({ from: 700, to: 250, dur: 0.2, vol: 0.16 }); sound.glide(480, 300, { dur: 0.6, vol: 0.06, type: 'triangle', delay: 0.15 }) }],
        [AWAY, () => sound.glide(300, 1200, { dur: 0.5, vol: 0.05, type: 'triangle' })], ...patter(8.02, 4), ...[0, 0.26].map((d): Cue => [PUFF + d, () => sound.hiss({ from: 900, to: 500, dur: 0.2, vol: 0.13 })]), ...patter(OFF, 7),
        [9.3, () => perform('gardermoen', 'firsttrain', 'delta', 'henie', 'tusenfryd', 'maud', 'mound', 'atom', 'anna', 'booms', 'marie')],
        ...NAME.split('').map((_, l): Cue => [when(legs.find((k) => k.letter === l)!.from), () => sound.note(inTune([60, 64, 67, 71, 74, 77, 81, 86][l], when(legs.find((k) => k.letter === l)!.from)), { voice: 'glass', dur: 0.5, vol: 0.09 })]),
        // Everybody is there. Or nearly everybody.
        ...Array.from({ length: 11 }, (_, i): Cue => [LEAP - 0.05 + i * 0.085, () => sound.hiss({ from: 2300, to: 1700, dur: 0.06, vol: 0.04 + 0.01 * i })]), [LEAP, () => sound.glide(320, 1100, { dur: 0.8, vol: 0.06, type: 'triangle' })], [LATE, () => { sound.note(45, { voice: 'wood', vol: 0.3, dur: 0.2 }); sound.glide(500, 760, { dur: 0.16, vol: 0.06 }); sound.glide(760, 480, { dur: 0.2, vol: 0.06, delay: 0.17 }) }], [LATE + 0.68, () => { sound.glide(760, 1240, { dur: 0.22, vol: 0.09, type: 'triangle' }) }],
        cheer(HURRA[0], 1), cheer(HURRA[1], 1.12), cheer(HURRA[2], 1.26), ...[0, 1, 2].flatMap((n) => bar(HURRA[2] + 0.5 + n * BAR, WAIT + n).filter(([at]) => at < END - 0.1)),
      ],
      shots: [
        { at: 0, turn: 8, pitch: 19, near: 0.11, target: T3(room) }, { at: 1.3, turn: 6, pitch: 20, near: 0.07, target: T3(room) }, { at: 2.3, turn: 2, pitch: 17, near: 0.036, target: T3(accident) }, { at: POUR + 0.1, turn: 2, pitch: 18, near: 0.034, target: T3(accident) }, { at: OUT + 0.15, turn: 4, pitch: 24, near: 0.062, target: T3(steps) }, { at: OUT + 0.75, turn: 4, pitch: 24, near: 0.066, target: T3(steps) },
        { at: NEAR - 0.35, turn: TURN - 6, pitch: 30, near: 0.12, target: [(steps.x + street.x) / 2, 0.4, (steps.z + street.z) / 2] }, { at: NEAR + 0.2, turn: TURN, pitch: 14, near: 0.056, target: T3(street) }, { at: OFF, turn: TURN - 8, pitch: 13, near: 0.05, target: T3(street) }, { at: 10, turn: 0, pitch: 32, near: 0.8, target: [-1, 1.5, 0] }, { at: 10.9, turn: 0, pitch: 10, near: 1.05 }, { at: LEAP + 0.05, turn: 0, pitch: 9, near: 1.05 },
        { at: LATE - 0.05, turn: 0, pitch: 7, near: 0.34, target: him }, { at: HURRA[0] - 0.05, turn: 0, pitch: 7, near: 0.32, target: him }, { at: HURRA[1] + 0.35, turn: 0, pitch: 9, near: 1.05 }, { at: END, turn: 0, pitch: 9, near: 1.05 },
      ],
      light: (t) => ({ night: 0, sky: ['#3f86d8', '#ffe6bd'], sun: '#fff0d0', much: 0.9 * hold(t, 0, 1, END - 0.8, END) }),
      play(t) {
        home.userData.wide = hold(t, 0.1, 0.8, 9, 9.8); hall.visible = t < 9.9
        name.lay(0.3, 0.3, 0.05); sheet.position.copy(name.middle); sheet.quaternion.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, ez.crossVectors(name.right, name.rise))); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        const gone = t < GO ? 0 : lerp(JUMP, WRITTEN + 0.01, part(t, GO, END - 0.45)), off = part(t, GO, GO + 0.8); clock.t.value = t; clock.off.value = off; eaten.value = gone
        // The slope: it leaves the road where that ends, and arrives in the direction of the first stroke.
        const A = name.strokes[0], a0 = A.at(0), w0 = A.way(0), wing = name.size * 0.8; bend.v0.copy(points[N]); bend.v1.copy(points[N]).addScaledVector(p.subVectors(points[N], points[N - 6]).normalize(), wing * 0.8); name.put(a0, bend.v3); name.put({ x: a0.x - w0.x * 0.8, y: a0.y - w0.y * 0.8 }, bend.v2)
        const spots = link.attributes.position as T.BufferAttribute; slope = 0
        for (let i = 0; i <= LINK; i++) { const k = i / LINK, c = smooth(k); bend.getPoint(k, p); bend.getTangent(k, p2); if (i) slope += p.distanceTo(ez); ez.copy(p); const w = lerp(half(1), WIDE * name.size, c), a = p2.dot(name.right), b = p2.dot(name.rise), g = Math.hypot(a, b) || 1; for (const s of [-1, 1]) { const x = (-name.right.x * b + name.rise.x * a) * s, y = (-name.right.y * b + name.rise.y * a) * s, z = (-name.right.z * b + name.rise.z * a) * s; spots.setXYZ(i * 2 + (s > 0 ? 1 : 0), p.x + (x / g) * w, p.y + (y / g) * w, p.z + (z / g) * w) } }
        spots.needsUpdate = true

        // Signing. Everybody dips, writes and looks important, until somebody is a little eager.
        const shock = hold(t, SPILL + 0.1, SPILL + 0.22, OUT + 0.9, OUT + 1.3), out = ramp(t, OUT, OUT + 0.6)
        names.forEach((g, i) => { const k = part(t, 0.7 + i * 0.14, 0.85 + i * 0.14); g.visible = k > 0; g.scale.set(Math.max(0.01, k), 1, 1) })
        men.forEach(({ g, a, x, z, back }, i) => { const busy = hold(t, 0.5, 0.7, 2.3, 2.6), look = lerp(0.12 * Math.sin(t * 1.7 + i * 2) * (1 - shock), Math.atan2(0.42 - x, 0.22 - z), shock * (1 - out)); g.rotation.set(0.12 * busy * (back ? 0.4 : 1) * (1 + 0.4 * Math.sin(t * 9 + i * 1.7)) + 0.12 * shock * (1 - out), look, 0); a.rotation.x = -0.9 * busy - 0.35 * busy * Math.sin(t * 17 + i * 2.1) - (i === 7 ? 1.2 * shock : 0); g.position.y = (back ? 0.25 : 0.17) + 0.05 * hop(t, SPILL + 0.05, SPILL + 0.28) })
        const stretch = ramp(t, 2.2, 2.75) * (1 - ramp(t, SPILL + 0.08, SPILL + 0.3)), freeze = hold(t, SPILL + 0.08, SPILL + 0.25, POUR + 0.5, OUT), away = ramp(t, OUT + 0.15, OUT + 0.6); young.g.scale.setScalar(0.52); young.g.position.set(lerp(0.95, 0.6, ramp(t, 1.35, 2.1)) + 0.12 * ramp(t, SPILL + 0.08, SPILL + 0.3) - 0.5 * away, 0.1 + 0.02 * bob(t * 2, 0) * hold(t, 1.3, 1.4, 2, 2.1) + 0.05 * stretch, 0.33 + 0.3 * away); young.g.visible = t < OUT + 0.6; young.g.rotation.set(0.22 * stretch - 0.12 * freeze, -1.85 + 1.15 * freeze + 1.6 * away, 0.18 * stretch); young.arms[0].rotation.set(-1.5 * hold(t, 1.5, 2, SPILL + 0.1, SPILL + 0.3) - 1.1 * stretch, 0, -2.5 * freeze); young.arms[1].rotation.set(-0.4 * stretch, 0, 2.5 * freeze); quill.visible = t < SPILL + 0.2
        const tip = ramp(t, SPILL, SPILL + 0.2); well.rotation.set(1.5 * tip * 0.35, 0, -1.45 * tip + 0.35 * boing(t, SPILL + 0.18, 16, 5)); well.position.set(0.42 + 0.02 * tip, 0.302 + 0.03 * tip, 0.2); well.scale.setScalar(1.25)

        // The pen, a drop of the same ink.
        const size1 = name.size * KID, head = run(t), on = part(t, JUMP, LAND), d0 = drawn(t), k0 = line[Math.round((d0 / sum) * FINE)]
        if (t < LAND) bend.getPoint(on, nib.position); else name.put(k0, nib.position).addScaledVector(name.front, (0.05 + 0.12 * k0.up) * name.size)
        nib.visible = t > JUMP - 0.15 && t < WRITTEN + 0.3; nib.scale.setScalar(Math.max(0.01, name.size * 0.85 * ramp(t, JUMP - 0.15, JUMP + 0.1) * (1 - ramp(t, WRITTEN, WRITTEN + 0.25))))

        // Everybody in the parade.
        const up = HURRA.reduce((n, h) => n + hop(t, h, h + 0.42), 0) * 0.55 + 0.12 * Math.abs(Math.sin(t * 7)) * hold(t, HURRA[2] + 0.5, HURRA[2] + 0.6, GO, GO + 0.1), stare = hold(t, LEAP, LEAP + 0.3, HURRA[0], HURRA[0] + 0.2), yaw = name.yaw, pace = (name.size * sum) / (WRITTEN - LAND), cur = lerp(size(Math.min(1, head / long)), size1, on), Q = t < JUMP ? head : t < LAND ? long + slope * on : long + slope + d0 * name.size + Math.max(0, t - WRITTEN) * pace, E = drawn(gone)
        /** Puts somebody on the road, on the slope or on the letters, `Q` units from the start. Returns which way they face. */
        const walk = (Q: number, out: T.Vector3) => {
          if (Q <= long) { const u = Math.max(split + 0.003, Q / long); track(u, out); return heading(u) }
          if (Q < long + slope) { const k = (Q - long) / slope; bend.getPoint(k, out); bend.getTangent(k, p2); out.y += WIDE * 0.86 * name.size * k; return lerp(Math.atan2(p2.x, p2.z), yaw + 0.5 - TAU * (Math.atan2(p2.x, p2.z) - yaw < -Math.PI ? 1 : 0), smooth(k)) }
          const v = onLine((Q - long - slope) / name.size); name.put({ x: v.x, y: v.y + WIDE * 0.86 + 0.1 * v.up }, out).addScaledVector(name.front, 0.03 * name.size); return yaw + 0.5
        }
        for (let i = 0; i < all; i++) {
          const block = i < BLOCK, band = i < BAND; let k = 1, s = cur, turn: number, dy: number
          if (block) {
            const row = Math.floor(i / 3), col = (i % 3) - 1, seat = PLACES.length - 1 - i, lag = (0.95 + 0.4 * row) * cur, stop = seat >= 0 ? long + slope + seats[seat] * name.size : long + slope * (1 - 0.14 * (-seat)); let q0 = Math.min(Q - lag + col * 0.12 * cur * on, stop)
            const there = t > LAND && q0 >= stop - 0.01
            if (t > GO) q0 = Math.max(stop + (t - GO) * name.size * 0.8, long + slope + (E + 0.12 + 0.06 * Math.max(0, seat)) * name.size)
            turn = walk(q0, p); if (q0 <= long) { s = size(q0 / long); p.x += Math.cos(turn) * col * 0.2 * s; p.z -= Math.sin(turn) * col * 0.2 * s } else s = lerp(size(1), size1, part(q0, long, long + slope))
            if (there && t < GO) turn = yaw + stare * 0.75
            k = ramp(Q - lag, split * long + 0.4, split * long + 1.3); k *= 1 - part(q0, long + slope + (sum + OVER * 0.6) * name.size, long + slope + (sum + OVER) * name.size); k *= 1 - ramp(t, END - 0.35, END - 0.05)
            dy = (there && t < GO ? 0.7 * up + 0.05 * bob(t, i) * (1 - stare) : 0.1 * bob(t, i)) * s
          } else {
            const n = i - BLOCK, u = Math.min(0.99, slot(n) + 0.0042 * Math.max(0, t - births[n])), side = (i % 2 ? 1 : -1) * 0.1; s = size(u); turn = heading(u); track(u, p); p.x += Math.cos(turn) * side * s; p.z -= Math.sin(turn) * side * s
            k = pop(part(t, births[n], births[n] + 0.35)) * (off * 1.6 > u ? 0 : 1); dy = (t > HURRA[0] - 0.1 && t < GO ? 0.9 * up : 0.1 * bob(t, i)) * s
          }
          p.y += dy; q.setFromEuler(e.set(0, turn, 0.09 * Math.sin((t / MARCH) * Math.PI + i) * (1 - stare))); M.compose(p, q, s3.setScalar(Math.max(0.0001, k * s))); for (const m of [coat, skin, hair, feet]) m.setMatrixAt(i, M)
          if (!band) flags.setMatrixAt(i - BAND, M); else { const drummer = i % 3 === 1; (drummer ? snare : horn).setMatrixAt(i, M); (drummer ? horn : snare).setMatrixAt(i, none) }
          // Caps in the air.
          if (band) hats.setMatrixAt(i, none); else if (block) { const a = HURRA[0] + 0.05 + 0.08 * dice(i, 6), f = part(t, a, a + 1.35), over = 0.5; p.y += over * s + 1.75 * size1 * hop(f, 0, 1) * (0.75 + 0.5 * dice(i, 7)); p.x += (dice(i, 8) - 0.5) * size1 * Math.sin(f * Math.PI); q.setFromEuler(e.set(f * TAU * (dice(i, 9) > 0.5 ? 2 : -2), yaw + f * 5, 0)); hats.setMatrixAt(i, f > 0 && f < 1 ? M.compose(p, q, s3.setScalar(size1)) : none) }
        }
        const flagWay = walk(Math.min(long, Math.max(split * long, Q - 0.4 * cur)), p); banner.position.copy(p); banner.rotation.set(0, flagWay, 0.03 * Math.sin((t / MARCH) * Math.PI)); banner.position.y += 0.05 * bob(t, 0) * cur; banner.visible = t > OUT + 0.5 && t < 9.95; banner.scale.setScalar(Math.max(0.01, size(Math.min(1, head / long)) * ramp(t, OUT + 0.5, OUT + 0.8) * (1 - ramp(t, 9.6, 9.95)))); bearers.forEach((b, i) => (b.position.y = 0.04 * bob(t, i)))

        // The audience in the street. On our side nobody stands in front of the ice cream.
        const there = hold(t, OUT + 0.3, OUT + 0.7, GO, GO + 0.5)
        for (let i = 0; i < CROWD; i++) { const d = 1 - Math.floor(i / 2) * 0.47 + 0.2 * dice(i, 21), clear = i % 2 === 1 && d > -1.7, side = i % 2 && !clear ? 1 : -1, h = beside(clear ? d + 0.22 : d, side * big * (0.52 + 0.1 * dice(i, 22) + (clear ? 0.26 : 0)), p), s = big * (0.98 + 0.14 * dice(i, 23)) * there; p.y += 0.02 + (0.05 * Math.abs(Math.sin(t * 6 + i * 1.9)) + 0.4 * up * (t > HURRA[0] ? 1 : 0)) * s; q.setFromEuler(e.set(0, h - side * (1.25 + 0.3 * dice(i, 24)), 0.09 * Math.sin(t * 7 + i * 2))); M.compose(p, q, s3.setScalar(Math.max(0.0001, s))); dress.setMatrixAt(i, M); rest.setMatrixAt(i, M) }

        // An ice cream, and what gravity thinks of it.
        const treat = t > 13, sad = hold(t, DROP + 0.25, DROP + 0.5, 9.6, 9.9), ih = beside(0.1, big * ICY, p2)
        if (!treat) { icy.position.copy(p2); icy.position.y += 0.02; icy.rotation.set(0.28 * sad, ih - Math.sign(ICY) * lerp(1.1, 0.5, sad), 0); icy.scale.setScalar(Math.max(0.01, big * 0.95 * there)) }
        else { perch(6, 0.33, 0, icy.position).addScaledVector(name.front, 0.04 * name.size); icy.position.y += 0.55 * up * size1; icy.rotation.set(0, yaw + 0.25 * stare, 0.05 * Math.sin(t * 5)); icy.scale.setScalar(Math.max(0.01, size1 * pop(part(t, 13.75, 14.1)) * (1 - ramp(t, END - 0.75, END - 0.5)))) }
        more.visible = treat; icy.updateWorldMatrix(true, true); root.worldToLocal(cone.localToWorld(p.set(0, 0.035, 0))); const fall = part(t, DROP, DROP + 0.3), flat = ramp(t, DROP + 0.28, DROP + 0.36), tipOff = 0.12 * big
        scoop.visible = !treat && t > OUT + 0.3 && t < 10; if (fall) { p.x = lerp(p.x, icy.position.x + Math.sin(icy.rotation.y) * 0.3 * big + tipOff, fall); p.z = lerp(p.z, icy.position.z + Math.cos(icy.rotation.y) * 0.3 * big, fall); p.y = lerp(p.y, y0(p.x, p.z) + 0.05 * big, fall * fall) } scoop.position.copy(p); scoop.scale.set(1 + 0.7 * flat, 1 - 0.6 * flat, 1 + 0.7 * flat).multiplyScalar(Math.max(0.01, big * there))

        // Konow, with the constitution in his hand. He has to be seen three times: on the steps, in the street, and up there.
        const first = OUT + 0.45, dash = t < 6.6 ? split + 0.004 + (3.2 / long) * part(t, first, 6.2) : t < OFF ? here + lerp(-3.6, -0.75, 1 - (1 - part(t, 7.95, PUFF)) ** 1.3) / long : lerp(here - 0.75 / long, 0.992, part(t, OFF, LEAP) ** 1.5), f = part(t, LEAP, LATE), c = smooth(f), wait = hold(t, PUFF - 0.05, PUFF + 0.08, OFF - 0.12, OFF), stride = 1 - Math.max(wait, c), hail = ramp(t, LATE + 0.6, LATE + 0.75) * (1 - ramp(t, GO - 0.1, GO + 0.1)), panic = hold(t, LATE, LATE + 0.08, LATE + 0.45, LATE + 0.6)
        const s = lerp(size(dash) * 1.12, size1 * 1.12, c), lh = heading(dash); track(dash, p); perch(7, 0.3, 1, p2); if (t > GO) { const n = onLine(Math.max(sum + 0.15, E + 1)), k = ramp(t, GO, GO + 0.5); name.put({ x: n.x + 0.9 * k * part(t, GO, END), y: n.y + WIDE + 0.1 }, ez); p2.lerp(ez, k) }
        late.g.position.copy(p).lerp(p2, c); late.g.position.y += 0.12 * s * Math.abs(Math.sin(t * 16)) * stride + 5 * hop(f, 0, 1) + (t > HURRA[0] ? 0.6 * up * s : 0)
        late.g.rotation.set(0.28 * stride + 0.6 * wait + 0.05 * wait * Math.sin(t * 13), lerp(lh, yaw + TAU * Math.round((lh - yaw) / TAU + 1), c), 0.45 * boing(t, LATE, 13, 3.2)); late.g.visible = t > first && !(t > 6.6 && t < 7.95); late.g.scale.setScalar(Math.max(0.01, s * pop(part(t, first, first + 0.2)) * (1 - ramp(t, END - 0.3, END - 0.05))))
        late.arms[1].rotation.set(-0.7 * wait, 0, lerp(lerp(2.2 + 0.4 * Math.sin(t * 16), 0.4, wait), lerp(1.4 + 0.9 * Math.sin(t * 24), 2.9 + 0.12 * Math.sin(t * 9), hail), c)); late.arms[0].rotation.set(0.9 * Math.sin(t * 16) * stride - 0.7 * wait, 0, -(1.5 + 0.9 * Math.sin(t * 24 + 2)) * panic - 2.6 * hail)
        perch(7, 0.12, 0.98, ez); him[0] = ez.x; him[1] = ez.y; him[2] = ez.z

        // Red, white and blue all over the county.
        const top = sky(0, 1).y + 3
        for (let i = 0; i < PAPER; i++) { const a = HURRA[0] + 0.05 + 1.5 * dice(i, 31) ** 1.6, f = part(t, a, a + 3.4), x = (dice(i, 32) - 0.5) * 2 * reach * 0.95, z = (dice(i, 33) - 0.5) * 2 * reach * 0.75; if (f <= 0 || f >= 1) { paper.setMatrixAt(i, none); continue } p.set(name.middle.x + x + 0.7 * Math.sin(t * 2.4 + i), lerp(top + 2 * dice(i, 34), 0.2, f), name.middle.z + z + 0.7 * Math.cos(t * 2 + i * 2)); q.setFromEuler(e.set(t * (3 + 5 * dice(i, 35)), i, t * (2 + 4 * dice(i, 36)))); paper.setMatrixAt(i, M.compose(p, q, s3.setScalar(1.15 * (1 - ramp(t, END - 0.35, END - 0.02))))) }
        for (const m of [coat, skin, hair, feet, flags, horn, snare, dress, rest, hats, paper]) m.instanceMatrix.needsUpdate = true
      },
    }
  },
})
