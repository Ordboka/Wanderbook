import * as T from 'three'
import { boing, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { heaven, mirror, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { DECK } from './models'

const NAME = 'MØRE &\nROMSDAL', SLASH = 2 // the stroke through the Ø, which comes last
/** Letters as a road would write them: in one go where it can, and no corners. */
const ROAD: Record<string, [wide: number, draw: Pen]> = {
  M: [0.84, () => [bends(0.05, [0, 0], [0, 1.21], [0.42, 0.2], [0.84, 1.21], [0.84, 0])]],
  R: [0.6, () => { const p = bends(0.12, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.05, [0.3, 0.48], [0.03, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  E: [0.55, (p) => [bends(0.12, [0.55, 1], [0, 1], [0, 0], [0.55, 0]), p([0.03, 0.52], [0.47, 0.52])]],
  D: [0.68, () => { const p = bends(0.12, [0, 0.5], [0, 1], [0.24, 1]); arc(p, 0.24, 0.5, 0.44, 0.5, 90, -90); bends(0.12, [0.24, 0], [0, 0], [0, 0.5]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  A: [0.7, (p) => [bends(0.05, [0, 0], [0.35, 1.11], [0.7, 0]), p([0.14, 0.34], [0.56, 0.34])]],
  L: [0.52, () => [bends(0.12, [0, 1], [0, 0], [0.52, 0])]],
}

// Where the road goes when nobody stops it: x, z, and how high (0 lies on the ground). Molde, Ålesund, Geiranger, Åndalsnes, and up.
const WAY: [x: number, z: number, y: number][] = [[-4.4, 3.8, 0], [-2.6, 2.1, 0], [-0.4, 1.3, 0], [2.6, 2.3, 0], [6, 3.3, 0], [10.4, 2.9, 0], [14.6, 2.6, 0], [18.2, 1, 0], [19, -3.6, 0], [16.4, -9, 0], [13, -12.6, 0], [9.6, -13.4, 0], [5.6, -11.4, 0], [1.6, -8.6, 0], [-2.4, -7.2, 0], [-5.8, -7.4, 1.6], [-6.6, -8.4, 2.4], [-3, -8.8, 3.3], [0, -9, 4.1], [0.7, -9.8, 4.7], [-3, -10.2, 5.7], [-6, -10.4, 6.6], [-6.4, -11.2, 7.1], [-3, -11.4, 7.9], [1.4, -10.4, 8.6], [4.4, -8.6, 10.4]]
/** Who joins on the way: from which place, and what is left for them to write. */
const CARS: { from?: string; color: string; writes: number[] }[] = [
  { color: '#e2352c', writes: [0] }, { from: 'molde', color: '#ff7fa6', writes: [1, 3] }, { from: 'alesund', color: '#ffc93c', writes: [4, 5, 6] },
  { from: 'geiranger', color: '#3fa9e0', writes: [7, 8] }, { from: 'andalsnes', color: '#5fbf6a', writes: [9, 10] }, { from: 'andalsnes', color: '#fbf6ea', writes: [11, 12, 13, 14] },
]
const WIDE = 0.105 // half the road, in letters

/** Many of the same thing in one draw. They never count as scenery. */
function many(parent: T.Object3D, shape: T.BufferGeometry, material: T.Material, count: number) {
  const mesh = new T.InstancedMesh(shape, material, count)
  mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true
  mesh.frustumCulled = false
  parent.add(mesh)
  return mesh
}
/** How high the ground is at x, z, from a map that only answers to latitude and longitude. */
function footing(locate: (lat: number, lon: number) => T.Vector3) {
  const o = locate(62.5, 7), a = locate(63.5, 7).sub(o), b = locate(62.5, 8).sub(o), det = a.x * b.z - a.z * b.x
  return (x: number, z: number) => { const u = x - o.x, v = z - o.z; return locate(62.5 + (u * b.z - v * b.x) / det, 7 + (v * a.x - u * a.z) / det).y }
}

export default defineFinale({
  text: 'The Atlantic Road took six years and twelve hurricanes to build, and is 8.3 kilometres long. Seen from the right spot, its tallest bridge ends in mid-air. Everybody drives on anyway.',
  source: 'https://en.wikipedia.org/wiki/Atlantic_Ocean_Road',

  // The bridge that seems to end in mid-air does not end. The road builds itself in front of a small red car, collects one car from every place, and writes the name.
  show({ kit, root, sound, sparks, locate, doors, target, sky, facing, reach, perform }) {
    const ON = 0.4, OFF = 2.7, JUMP = 9.2, LAND = 10.1, WRITTEN = 14.4, GAP = 15.25, OVER = 15.75, DONE = 16.5, HOME = 18.6, END = 19.7
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), name = spell(NAME, { sky, facing, reach }, ROAD), air = heaven({ sky, facing, reach }), sea = mirror(root, 23.6), y0 = footing(locate), strait = target('atlantic')
    strait.updateWorldMatrix(true, false); root.updateWorldMatrix(true, false)
    const deck = DECK.map((p) => root.worldToLocal(strait.localToWorld(V(...p))))

    // ---------- the road over land and sea ----------
    // Over the sea it hops, as it did when it was still a normal road.
    const course = new T.CatmullRomCurve3([...deck, ...WAY.map(([x, z, y]) => V(x, y, z))], false, 'centripetal'), N = 620, long = course.getLength(), raw = Array.from({ length: N + 1 }, (_, i) => course.getPointAt(i / N)), start = raw.findIndex((p) => p.x > deck[8].x)
    const ground = raw.map((p) => y0(p.x, p.z)), points = raw.map((p, i) => {
      if (i < start) return p
      let high = 0, mean = 0; for (let k = -9; k <= 9; k++) { const g = ground[Math.min(N, Math.max(start, i + k))]; high = Math.max(high, g); mean += g / 19 }
      const k = ramp(i, start, start + 12), wet = 1 - ramp(high, 0.02, 0.25); return V(p.x, lerp(p.y, Math.max(p.y, lerp(high, mean, 0.35) + 0.24 + 0.75 * wet * Math.sin((i / N) * long * 0.95) ** 2), k), p.z)
    })
    for (let n = 0; n < 5; n++) for (let i = start + 2; i < N; i++) points[i].y = Math.max((points[i - 1].y + points[i + 1].y) / 2, ground[i] + 0.14)
    const track = (u: number, out = new T.Vector3()) => { const k = Math.min(N - 0.001, Math.max(0, u * N)), i = Math.floor(k); return out.lerpVectors(points[i], points[i + 1], k - i) }
    /** How far the red car is, and when it passes a spot. It takes its time on the bridge. */
    const split = start / N, far = (t: number) => t < OFF ? split * smooth(part(t, ON, OFF)) * 0.94 + split * 0.06 * part(t, ON, OFF) : split + (1 - split) * (0.12 * part(t, OFF, JUMP) + 0.88 * part(t, OFF, JUMP) ** 1.25)
    const pass = (u: number) => { let a = 0, b = JUMP; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; far(m) < u ? (a = m) : (b = m) } return (a + b) / 2 }
    const size = (u: number) => lerp(0.82, 2.5, ramp(u, split, 1)), pos: number[] = [], across: number[] = [], along: number[] = [], born: number[] = [], index: number[] = [], d = V(0, 0, 0)
    for (let i = start; i <= N; i++) {
      d.subVectors(points[Math.min(N, i + 1)], points[Math.max(0, i - 1)]).setY(0).normalize(); const w = size(i / N) * 0.17, p = points[i], when = pass(i / N) - 0.45
      for (const [s, down] of [[-1, 0.7], [-1, 0], [1, 0], [1, 0.7]]) { pos.push(p.x - d.z * w * s, p.y - down * w, p.z + d.x * w * s); across.push(down ? 2 : s); along.push((i / N) * long); born.push(when) }
      if (i < N) for (let q = 0; q < 3; q++) { const k = (i - start) * 4 + q; index.push(k, k + 1, k + 4, k + 1, k + 5, k + 4) }
    }
    const clock = { t: { value: 0 }, off: { value: 0 } }, PAVE = `vec3 pave(float u,float s,float age){
      vec3 c=mix(vec3(.2,.22,.3),vec3(.25,.27,.35),step(.5,fract(s*3.1)));
      c=mix(c,vec3(1.,.95,.84),smoothstep(.72,.78,abs(u))*(1.-smoothstep(.93,.97,abs(u))*.35));
      c=mix(c,vec3(1.,.8,.28),(1.-smoothstep(.07,.11,abs(u)))*step(.45,fract(s)));
      return c+vec3(1.,.5,.12)*exp(-max(age,0.)*2.6)*1.1;}`
    const ribbon = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('u', new T.Float32BufferAttribute(across, 1)).setAttribute('s', new T.Float32BufferAttribute(along, 1)).setAttribute('born', new T.Float32BufferAttribute(born, 1)).setIndex(index)
    show(root, new T.Mesh(ribbon, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,born;varying float a,b,c;void main(){a=u;b=s;c=born;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c;uniform float t,off;${PAVE}void main(){if(t<c||off>c/${JUMP.toFixed(1)})discard;gl_FragColor=vec4(abs(a)>1.02?vec3(.78,.77,.76)*.75:pave(a,b*1.6,t-c),1.);}` })))
    const legs = points.flatMap((p, i) => (i > start + 6 && i % 9 === 0 ? [{ p, low: ground[i] - 0.3, when: pass(i / N) - 0.4, w: size(i / N) * 0.045 }] : [])), piles = many(root, new T.CylinderGeometry(1, 1.25, 1, 7).translate(0, -0.5, 0), new T.MeshStandardMaterial({ color: '#d8d5cc', roughness: 0.9 }), legs.length)

    // ---------- the road in the sky ----------
    // Everybody drives at much the same steady speed, and flies in a curve from the end of one stroke to the start of the next: no stops, no corners.
    const sheet = kit.live(root), FAST = 0.94 // how much of the writing is over when they start to brake
    interface Leg { i: number; from: number; long: number; at(k: number, out: T.Vector3): T.Vector3 }
    const paper = (i: number, k: number, out: T.Vector3) => { const p = name.strokes[i].at(k); return out.set(p.x, p.y, 0.02) }
    /** A flight from the end of stroke i to the start of stroke j. It leaves and lands along the road. */
    const flight = (i: number, j: number, start: T.Vector3, way: T.Vector2): T.CubicBezierCurve3 => {
      const a = paper(i, 1, V(0, 0, 0)), w = name.strokes[i].way(1), r = Math.min(0.85, 0.42 + a.distanceTo(start) * 0.45); return new T.CubicBezierCurve3(a, V(a.x + w.x * r, a.y + w.y * r, 0.3), V(start.x - way.x * r, start.y - way.y * r, 0.3), start)
    }
    const runs = CARS.map(({ writes }) => {
      const legs: Leg[] = []; let sum = 0
      writes.forEach((i, n) => {
        if (n) { const hop = flight(writes[n - 1], i, paper(i, 0, V(0, 0, 0)), name.strokes[i].way(0)), long = hop.getLength(); legs.push({ i: -1, from: sum, long, at: (k, out) => hop.getPointAt(k, out) }); sum += long }
        legs.push({ i, from: sum, long: name.strokes[i].long, at: (k, out) => paper(i, k, out) }); sum += name.strokes[i].long
      })
      // Which way it points: the way of the road, with the wheel turned gently. That is a running average, over a good car's length.
      const N = Math.ceil(sum / 0.01), p = V(0, 0, 0), q = V(0, 0, 0), at = (d: number, out: T.Vector3) => { const x = Math.min(sum, Math.max(0, d)), l = legs[Math.max(0, legs.findLastIndex((o) => o.from <= x))]; return l.at(Math.min(1, (x - l.from) / l.long), out) }
      const raw = Array.from({ length: N + 1 }, (_, i) => { const d = Math.min(sum - 0.004, Math.max(0.004, i * 0.01)); at(d - 0.004, p); at(d + 0.004, q); return Math.atan2(q.y - p.y, q.x - p.x) })
      for (let i = 1; i <= N; i++) raw[i] += Math.round((raw[i - 1] - raw[i]) / (2 * Math.PI)) * 2 * Math.PI
      const turns = raw.map((_, i) => { let a = 0, all = 0; for (let k = -30; k <= 30; k++) { const w = Math.exp(-((k / 13) ** 2)); a += w * raw[Math.min(N, Math.max(0, i + k))]; all += w } return a / all })
      return { legs, sum, at, turn: (d: number) => { const k = Math.min(N - 0.001, Math.max(0, d / 0.01)), i = Math.floor(k); return lerp(turns[i], turns[i + 1], k - i) } }
    }), PACE = Math.max(...runs.map(({ sum }) => sum)) / (WRITTEN - LAND), M0 = LAND + runs[0].sum / (PACE * 0.8)
    /** How far a car has come at t, and when it passes a spot. Only the red one does not brake: it has a bridge to catch. */
    const span = (n: number) => (n ? WRITTEN : M0) - LAND, gone = (n: number, t: number) => { const k = part(t, LAND, LAND + span(n)); if (!n) return k * runs[0].sum; const c = 2 / (1 + FAST), u = 1 - FAST; return runs[n].sum * (k < FAST ? c * k : 1 - (c * (1 - k) ** 2) / (2 * u)) }
    const when = (n: number, d: number) => { const f = Math.min(1, d / runs[n].sum), c = 2 / (1 + FAST), u = 1 - FAST; return LAND + span(n) * (!n ? f : f < c * FAST ? f / c : 1 - Math.sqrt((2 * u * (1 - f)) / c)) }

    // One long ribbon, drawn three times: the side of the road, its white edge, and the tarmac. So where two strokes meet, the edges open by themselves.
    const cap = WIDE * 1.15, sky3: number[] = [], us: number[] = [], ss: number[] = [], ends: number[] = [], births: number[] = [], faces: number[] = []
    runs.forEach(({ legs }, n) => legs.forEach(({ i, from, long }) => {
      if (i < 0) return
      const s = name.strokes[i], steps = Math.ceil((long + 2 * cap) / 0.006), first = us.length
      for (let j = 0; j <= steps; j++) {
        const d = -cap + (j / steps) * (long + 2 * cap), k = Math.min(1, Math.max(0, d / long)), p = s.at(k), w = s.way(k), over = d - k * long, t = when(n, from + k * long) + Math.max(0, over) * 0.8
        for (const side of [-1, 1]) { sky3.push(p.x + w.x * over - w.y * cap * side, p.y + w.y * over + w.x * cap * side, 0); us.push((cap / WIDE) * side); ss.push(d); ends.push(long); births.push(t) }
        if (j < steps) { const q = first + j * 2; faces.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
      }
    }))
    const strip = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sky3, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('s', new T.Float32BufferAttribute(ss, 1)).setAttribute('len', new T.Float32BufferAttribute(ends, 1)).setAttribute('born', new T.Float32BufferAttribute(births, 1)).setIndex(faces)
    ;[{ edge: 1, color: 'vec3(.5,.42,.48)', x: 0.02, y: -0.034, hot: 0 }, { edge: 1, color: 'vec3(1.,.95,.84)', x: 0, y: 0, hot: 1 }, { edge: 0.76, color: 'mix(vec3(.23,.25,.33),vec3(1.,.8,.28),dash)', x: 0, y: 0, hot: 1 }].forEach(({ edge, color, x, y, hot }, layer) => {
      const m = show(sheet, new T.Mesh(strip, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,len,born;varying float a,b,c,l,x;void main(){a=u;b=s;c=born;l=len;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,c,l,x;uniform float t,off;
        void main(){float past=max(max(-b,b-l),0.)/${WIDE.toFixed(3)},d=length(vec2(a,past)),soft=max(fwidth(d),.001),age=t-c;
          float on=(1.-smoothstep(${edge.toFixed(2)}-soft,${edge.toFixed(2)}+soft*.4,d))*smoothstep(0.,.03,age)*(1.-smoothstep(-.12,0.,off*${(name.wide + 0.9).toFixed(2)}-x-${(name.wide / 2 + 0.3).toFixed(2)}));if(on<.01)discard;
          float turns=max(1.,floor(l*5.6+.5)),f=abs(fract(b/l*turns)-.5),dash=(1.-smoothstep(.08,.08+soft*1.5,abs(a)))*(1.-smoothstep(.24,.29,f))*step(past,0.);
          gl_FragColor=vec4(${color}+vec3(1.,.5,.12)*exp(-max(age,0.)*2.2)*${(hot * 0.95).toFixed(2)},on);}` })), layer + 1)
      m.position.set(x, y, -0.03 + layer * 0.004)
    })

    // The stroke through the Ø is the bridge itself, bend and all.
    const slash = name.strokes[SLASH], M = 30, HALF = 0.5, bend = (k: number, out = new T.Vector3()) => { const p = slash.at(k), w = slash.way(k), side = 0.075 * Math.sin(k * Math.PI * 2); return out.set(p.x - w.y * side, p.y + w.x * side, 0.05 + 0.26 * Math.sin(k * Math.PI) ** 1.5) }
    const pieces = Array.from({ length: M }, (_, i) => {
      const a = bend(i / M), b = bend((i + 1) / M), g = kit.live(sheet), x = b.clone().sub(a), len = x.length(); x.normalize(); const y = V(0, 0, 1).addScaledVector(x, -x.z).normalize(), z = x.clone().cross(y)
      g.position.copy(a).lerp(b, 0.5); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); const w = WIDE * 2
      kit.box(g, kit.lit('#565b73'), len * 1.12, 0.03, w, 0, -0.03, 0); kit.box(g, kit.lit('#f3e6da'), len * 1.12, 0.07, w + 0.05, 0, -0.1, 0); for (const s of [-1, 1]) kit.box(g, kit.lit('#fffaf0'), len * 1.12, 0.035, 0.032, 0, 0, s * w * 0.47); if (i % 2) kit.box(g, kit.lit('#ffd050'), len * 0.7, 0.006, 0.014)
      return { g, when: i / M < HALF ? M0 + 0.3 + (i / M / HALF) * 1.1 : GAP + 0.12 + ((i / M - HALF) / (1 - HALF)) * 0.42, home: g.position.clone() }
    })

    // ---------- the cars ----------
    const cars = CARS.map(({ from, color }, i) => {
      const g = kit.live(root), c = kit.live(g), tone = (k: number) => kit.lit(`#${new T.Color(color).multiplyScalar(k).getHexString()}`), glass = kit.lit('#3a4a6c'), black = kit.lit('#262433')
      // Painted with light, or they would be black against the evening sky.
      if (i < 5) {
        kit.box(c, tone(0.62), 0.46, 0.06, 0.23, 0, 0.05, 0); kit.box(c, tone(1), 0.45, 0.05, 0.22, 0, 0.11, 0); kit.box(c, glass, 0.27, 0.09, 0.19, -0.03, 0.16, 0); kit.box(c, tone(0.86), 0.17, 0.02, 0.19, -0.04, 0.25, 0)
        for (const u of [-0.14, 0.14]) for (const v of [-0.105, 0.105]) kit.disk(c, black, 0.05, 0.04, u, 0.05, v - 0.02, 0.05, 12).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { kit.box(c, kit.lit('#fff6c8'), 0.02, 0.04, 0.05, 0.23, 0.1, s * 0.075); kit.box(c, kit.lit('#a8201c'), 0.02, 0.03, 0.05, -0.23, 0.11, s * 0.075) }
      }
      if (i === 5) { // a camper van, which has held everybody up since Dombås
        kit.box(c, tone(0.9), 0.62, 0.3, 0.27, 0, 0.06, 0); kit.box(c, tone(1), 0.2, 0.1, 0.27, 0.12, 0.36, 0); kit.box(c, kit.lit('#e07a3a'), 0.63, 0.035, 0.275, 0, 0.17, 0); kit.box(c, glass, 0.02, 0.1, 0.22, 0.31, 0.22, 0)
        for (const s of [-1, 1]) kit.box(c, glass, 0.16, 0.09, 0.01, -0.1, 0.22, s * 0.137); for (const u of [-0.2, 0.2]) for (const v of [-0.12, 0.12]) kit.disk(c, black, 0.055, 0.04, u, 0.05, v - 0.02, 0.055, 12).rotation.x = Math.PI / 2
        for (const [x, z, h] of [[-0.18, -0.06, '#d8573c'], [-0.12, 0.05, '#3fa9e0']] as const) kit.box(c, kit.lit(h), 0.2, 0.03, 0.05, x, 0.37, z)
      } else if (i % 2) { kit.box(c, kit.lit('#8a5a3a'), 0.2, 0.05, 0.14, -0.03, 0.26, 0); kit.box(c, kit.lit('#5a86c8'), 0.11, 0.04, 0.12, -0.02, 0.31, 0) }
      const beam = new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending }); for (const s of [-1, 1]) { const b = kit.cone(g, beam, 0.12, 0.62, 0.84, 0.08, s * 0.07, 12); b.rotation.z = Math.PI / 2 }
      const door = from ? doors.find((o) => o.path.endsWith(from))!.group.position.clone() : null, near = door ? points.reduce((a, p, k) => (k > start && Math.hypot(p.x - door.x, p.z - door.z) < Math.hypot(points[a].x - door.x, points[a].z - door.z) ? k : a), start) / N : 0
      if (door) { const p = track(near); door.lerp(p, 0.55); door.y = Math.max(y0(door.x, door.z), door.y) + 0.12; if (i === 5) door.x += 1.1 }
      return { g, c, door, near, joins: door ? pass(near) + 0.05 : 0, i }
    })
    const basis = new T.Matrix4(), ex = V(0, 0, 0), ey = V(0, 0, 0), ez = V(0, 0, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion(), a = V(0, 0, 0), b = V(0, 0, 0)
    const steer = (q: T.Quaternion, way: T.Vector3, up: T.Vector3) => { ex.copy(way).normalize(); ez.crossVectors(ex, up).normalize(); ey.crossVectors(ez, ex); return q.setFromRotationMatrix(basis.makeBasis(ex, ey, ez)) }
    const him: [number, number, number] = [deck[3].x, 0.7, deck[3].z], front = V(0, 0, 0), UP = V(0, 1, 0)
    /** Puts a car on the page at `p`, heading for `to`. */
    const onto = (p: T.Vector3, to: T.Vector3, at: T.Vector3, q: T.Quaternion) => { const w = to.clone().sub(p); if (w.lengthSq() < 1e-8) w.set(1, 0, 0); root.worldToLocal(sheet.localToWorld(at.copy(p))); steer(q, w.transformDirection(sheet.matrixWorld), front) }
    /** Writing car n after a distance d. */
    const drive = (n: number, d: number, at: T.Vector3, q: T.Quaternion) => { const p = runs[n].at(d, V(0, 0, 0)), w = runs[n].turn(d); onto(p, V(p.x + Math.cos(w), p.y + Math.sin(w), p.z), at, q) }
    // From the M the red car turns round and flies on to the bridge.
    const first = bend(0).clone(), turnOff = (() => { const w = bend(0.03).clone().sub(first).normalize(), a = paper(0, 1, V(0, 0, 0)); return new T.CubicBezierCurve3(a, V(a.x - 0.05, a.y - 0.75, 0.25), first.clone().addScaledVector(w, -0.75).setZ(0.3), first) })(), M1 = M0 + 0.85
    const cross = (k: number, at: T.Vector3, q: T.Quaternion) => { const p = bend(k).clone(); onto(p, bend(Math.min(1, k + 0.03)).clone().sub(bend(Math.max(0, k - 0.03)).clone()).add(p), at, q) }

    const B = 60 / 156, song = ['67:.5 67:.5 72:1 74:.5 76:1.5 74:.5 72:.5', '69:1 72:.5 74:1.5 72:.5 69:.5 67:1', '67:.5 67:.5 72:1 74:.5 76:1.5 79:.5 77:.5', '76:.5 74:.5 72:.5 74:1.5 r:2'], bass = [48, 45, 41, 43], bars = 7
    const toot = (at: number, k: number): Cue => [at, () => { sound.note(k, { voice: 'brass', dur: 0.11, vol: 0.09 }); sound.note(k + 4, { voice: 'brass', dur: 0.11, vol: 0.07 }); sound.note(k, { voice: 'brass', dur: 0.16, vol: 0.09, delay: 0.17 }); sound.note(k + 4, { voice: 'brass', dur: 0.16, vol: 0.07, delay: 0.17 }) }]
    const splash = (at: number, n: number): Cue => [at, () => { sound.hiss({ from: 1500, to: 260, dur: 1, vol: 0.2 }); sparks.burst([-7.6, 0.3, 6.6], { n, colors: ['#ffffff', '#a9ddec', '#dff1f6'], up: 3.4, speed: 1.6, gravity: 5.5, life: 1.1, size: 0.05, spread: 0.6 }) }]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 240, to: 800, dur: 1.6, vol: 0.16 })], splash(0.9, 60), splash(1.95, 80), [ON, () => sound.glide(70, 150, { dur: 2, type: 'sawtooth', vol: 0.035 })],
        [OFF - 0.55, () => sound.tune('60:.5 64:.5 67:.5 72:.5', { bpm: 400, voice: 'wood', vol: 0.14 })],
        ...Array.from({ length: bars }, (_, i): Cue => [OFF + i * 4 * B, () => { if (i < 4) sound.tune(song[i], { bpm: 156, voice: 'brass', vol: 0.065 }); else if (i < bars) sound.tune(song[i - 4].replace(/(\d+)(?=:)/g, (n) => `${+n + 2}`), { bpm: 156, voice: 'brass', vol: 0.07 }) }]),
        ...Array.from({ length: bars * 8 - 2 }, (_, i): Cue => [OFF + (i * B) / 2, () => { const k = bass[Math.floor(i / 8) % 4] + (i >= 32 ? 2 : 0); sound.note(k + (i % 2 ? 12 : 0) + (i % 8 === 6 ? 7 : 0), { voice: 'wood', dur: 0.16, vol: 0.13 }); if (i % 2) sound.hiss({ from: 5200, to: 3800, dur: 0.04, vol: 0.022 }) }]),
        ...cars.slice(1).map(({ joins, i }): Cue => toot(joins - 0.2, [0, 67, 64, 69, 71, 55][i])),
        [JUMP, () => sound.glide(300, 1300, { dur: 0.8, vol: 0.06, type: 'triangle' })], [LAND, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.hiss({ from: 700, to: 200, dur: 0.3, vol: 0.12 }) }],
        // The bridge ends in mid-air. This time it really does.
        [GAP - 0.52, () => { sound.glide(1500, 1100, { dur: 0.3, vol: 0.06, type: 'sawtooth' }); sound.hiss({ from: 2600, to: 1500, dur: 0.3, vol: 0.1 }) }], ...Array.from({ length: 6 }, (_, i): Cue => [GAP + 0.12 + i * 0.075, () => sound.note([60, 64, 67, 72, 76, 79][i], { voice: 'wood', dur: 0.12, vol: 0.17 })]),
        [OVER, () => sound.glide(90, 260, { dur: 0.7, type: 'sawtooth', vol: 0.05 })],
        [DONE, () => { perform(); [50, 57, 62, 66, 69, 74].forEach((k) => sound.note(k, { voice: 'organ', dur: 2.4, vol: 0.05 })); sound.tune('74:.5 78:.5 81:.5 86:2', { bpm: 230, voice: 'brass', vol: 0.09 }) }], ...[0, 1, 2, 3, 4].map((i): Cue => toot(DONE + 0.75 + i * 0.16, [67, 64, 69, 71, 55][i])), [HOME, () => sound.glide(420, 120, { dur: 0.8, vol: 0.05, type: 'triangle' })],
      ],
      shots: [{ at: 0, turn: -34, pitch: 9, near: 0.2, target: him }, { at: OFF - 0.3, turn: -8, pitch: 12, near: 0.24, target: him }, { at: OFF + 2.2, turn: 6, pitch: 30, near: 0.44, target: him }, { at: 7, turn: 14, pitch: 26, near: 0.6, target: him }, { at: JUMP - 0.2, turn: 4, pitch: 14, near: 0.82, target: him }, { at: LAND + 0.2, turn: 0, pitch: 9, near: 1.04 }, { at: END, turn: 0, pitch: 10, near: 1.04 }],
      light: (t) => ({ night: lerp(0.3, 0.55, ramp(t, 2, LAND)), sky: ['#3b4f96', '#ffb27c'], sun: '#ffb070', much: 0.92 * hold(t, 0, 1.2, END - 1, END) }),
      play(t) {
        air.aim(); name.lay(0.28, 0.262); sheet.position.copy(name.middle); sheet.quaternion.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, ez.crossVectors(name.right, name.rise))); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false); front.crossVectors(name.right, name.rise); clock.t.value = t; clock.off.value = part(t, HOME, END - 0.15) * 1.1
        const m = basis, off = clock.off.value
        legs.forEach(({ p, low, when, w }, i) => { const k = pop(part(t, when, when + 0.3)) * (off > when / JUMP ? 0 : 1), h = Math.max(0.001, (p.y - low) * k); piles.setMatrixAt(i, m.compose(a.set(p.x, low + h - 0.03, p.z), q1.identity(), b.set(Math.max(0.001, w * k), h, Math.max(0.001, w * k)))) }); piles.instanceMatrix.needsUpdate = true
        for (const { g, when, home } of pieces) { const k = part(t, when, when + 0.22) * (1 - part(t, HOME, HOME + 0.4)); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, pop(k))); g.position.copy(home); g.position.z += 0.5 * (1 - k) }
        const head = far(t), big = name.size * 0.5
        for (const { g, c, door, near, joins, i } of cars) {
          const lead = Math.max(0, head - (i * 0.0125) * (1 + head)); let s = 1
          if (t < JUMP) {
            const u = door ? Math.min(lead, Math.max(near, lead)) : lead, k = door ? ramp(t, joins, joins + 0.5) : 1; track(Math.max(u, door ? near : 0), a); track(Math.max(u, door ? near : 0) + 0.004, b).sub(a); s = size(u) * (door ? Math.max(0.01, pop(part(t, joins - 0.9, joins - 0.5))) : 1); steer(g.quaternion, b, UP); g.position.copy(a)
            if (door) { g.position.lerpVectors(door, a, k); g.position.y += 1.1 * hop(k, 0, 1) }
            g.position.y += 0.03 * s
          } else if (t < LAND) { // the last bit of road is a ski jump
            const k = part(t, JUMP, LAND), from = Math.max(0, 1 - i * 0.025), u = Math.min(1, from + part(t, JUMP, JUMP + 0.02 + i * 0.05) * i * 0.025), j = part(k, i * 0.05, 1)
            track(u - 0.004, a); track(u, b); steer(q1, b.clone().sub(a), UP); ez.copy(b); const at = ez.clone(); drive(i, 0, g.position, q2); s = lerp(size(1), big, smooth(j)); g.position.lerp(at, 1 - smooth(j)); g.position.y += 4.5 * hop(j, 0, 1); g.quaternion.slerpQuaternions(q1, q2, smooth(j)); g.rotateZ(-0.9 * Math.sin(j * Math.PI * 2) * 0.4)
          } else {
            s = big
            if (i > 0 || t < M0) drive(i, gone(i, t), g.position, g.quaternion)
            else if (t < M1) { const k = part(t, M0, M1), p = turnOff.getPoint(k), w = turnOff.getTangent(k); onto(p, w.add(p), g.position, g.quaternion) }
            else {
              // Up to the edge, brakes on, a look down. Then the rest of the bridge arrives.
              const k = t < GAP - 0.2 ? HALF * 0.86 * (1 - (1 - part(t, M1, GAP - 0.2)) ** 2) : lerp(HALF * 0.86, 0.84, smooth(part(t, OVER, DONE))); cross(k, g.position, g.quaternion); g.rotateZ(-0.35 * boing(t, GAP - 0.24, 14, 5))
            }
            if (t > DONE) g.position.addScaledVector(name.rise, name.size * 0.06 * Math.sin((t - DONE) * 4 + i * 0.5) ** 2 * ramp(t, DONE, DONE + 0.35) * (1 - ramp(t, HOME - 0.6, HOME)))
            s *= 1 - 0.99 * ramp(t, HOME, HOME + 0.45)
          }
          g.scale.setScalar(Math.max(0.01, s)); c.position.y = 0.012 * Math.sin(t * 38 + i * 2)
          if (i === 0) { const k = 0.12; for (const [n, v] of g.position.toArray().entries()) him[n] = t < 0.05 ? v + (n === 1 ? 0.35 : 0) : lerp(him[n], v + (n === 1 ? 0.35 : 0), t < OFF ? 0.5 : k + 0.25) }
        }
        sea.time.value = t; sea.front.value.set(air.front.x, air.front.z); sea.color.value.setRGB(1, 0.6, 0.38); sea.power.value = 0.5 * hold(t, 0.3, 2, END - 1.2, END)
      },
    }
  },
})
