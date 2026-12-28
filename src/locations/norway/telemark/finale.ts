import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { NOISE, show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { cast, farmer, granny, type Skier } from './cast'
import { SPOT, telemark } from './land'

type P = [x: number, y: number]
/** The name as one line of a pen, joined up like handwriting. Each piece goes from where the pen is: two handles and a point, or just a point. A turn on the spot is a jump turn. */
type Bit = [...P, ...P, ...P] | P
const LETTERS: [wide: number, bits: Bit[]][] = (() => {
  const e: [number, Bit[]] = [0.45, [[0.09, 0.165, 0.32, 0.23, 0.32, 0.35], [0.32, 0.43, 0.26, 0.48, 0.19, 0.48], [0.09, 0.48, 0.03, 0.35, 0.03, 0.22], [0.03, 0.08, 0.11, 0, 0.22, 0], [0.32, 0, 0.37, 0.04, 0.45, 0.1]]]
  return [
    [0.36, [[0.13, 0.2], [0.13, 0.06, 0.17, 0, 0.23, 0], [0.28, 0, 0.31, 0.045, 0.36, 0.1]]], // T, from the top. Its bar comes last.
    e,
    [0.38, [[0.11, 0.18, 0.28, 0.52, 0.28, 0.8], [0.28, 0.93, 0.23, 1, 0.17, 1], [0.1, 1, 0.07, 0.9, 0.07, 0.76], [0.07, 0.2], [0.07, 0.07, 0.11, 0, 0.18, 0], [0.26, 0, 0.3, 0.04, 0.38, 0.1]]],
    e,
    [0.98, [[0.06, 0.145, 0.09, 0.2, 0.09, 0.3], [0.09, 0.47], [0.09, 0], [0.09, 0.24], [0.09, 0.39, 0.15, 0.48, 0.24, 0.48], [0.33, 0.48, 0.37, 0.41, 0.37, 0.31], [0.37, 0], [0.37, 0.24], [0.37, 0.39, 0.43, 0.48, 0.52, 0.48], [0.61, 0.48, 0.65, 0.41, 0.65, 0.31], [0.65, 0.18], [0.65, 0.06, 0.69, 0, 0.77, 0], [0.86, 0, 0.9, 0.04, 0.98, 0.1]]],
    [0.62, [[0.035, 0.126, 0.05, 0.17, 0.05, 0.24], [0.05, 0.38, 0.12, 0.48, 0.22, 0.48], [0.29, 0.48, 0.34, 0.44, 0.36, 0.38], [0.34, 0.44, 0.29, 0.48, 0.22, 0.48], [0.12, 0.48, 0.05, 0.38, 0.05, 0.24], [0.05, 0.09, 0.11, 0, 0.2, 0], [0.29, 0, 0.36, 0.09, 0.36, 0.22], [0.36, 0.47], [0.36, 0.17], [0.36, 0.06, 0.39, 0, 0.46, 0], [0.52, 0, 0.55, 0.045, 0.62, 0.1]]],
    [0.44, [[0.06, 0.145, 0.09, 0.2, 0.09, 0.3], [0.09, 0.47], [0.09, 0], [0.09, 0.22], [0.09, 0.38, 0.15, 0.48, 0.25, 0.48], [0.31, 0.48, 0.32, 0.4, 0.36, 0.37], [0.39, 0.345, 0.42, 0.35, 0.44, 0.38]]],
    [0.7, [[0.52, 0.5, 0.7, 0.62, 0.7, 0.82].map((v, i) => (i % 2 ? v : v - 0.44)) as Bit, [0.26, 0.94, 0.22, 1, 0.17, 1], [0.1, 1, 0.08, 0.9, 0.08, 0.76], [0.08, 0], [0.08, 0.22], [0.09, 0.38, 0.19, 0.48, 0.28, 0.48], [0.39, 0.48, 0.4, 0.27, 0.24, 0.255], [0.19, 0.25, 0.15, 0.25, 0.12, 0.25], [0.25, 0.25, 0.27, 0, 0.43, 0], [0.54, 0, 0.6, 0.05, 0.7, 0.16]]],
  ]
})()
const LEAN = 0.17, TOP: P = [0.13, 1] // how far the handwriting leans, and where the T begins
const slant = ([x, y]: P): T.Vector2 => new T.Vector2(x + LEAN * y, y)

function write() {
  const path = new T.CurvePath<T.Vector2>(); let from: P = TOP, left = 0
  for (const [wide, bits] of LETTERS) {
    for (const b of bits) { const p = (i: number): P => [left + b[i]!, b[i + 1]!]; if (b.length === 2) { path.add(new T.LineCurve(slant(from), slant(p(0)))); from = p(0) } else { path.add(new T.CubicBezierCurve(slant(from), slant(p(0)), slant(p(2)), slant(p(4)))); from = p(4) } }
    left += wide
  }
  return { path, wide: left + 0.1, end: slant(from) }
}
/** A line cut into many equal steps, with the direction of travel turned gently, the way a skier turns. */
function measure(raw: T.Vector2[], STEP = 0.01) {
  const pts: T.Vector2[] = [raw[0].clone()]; let need = STEP
  for (let i = 1; i < raw.length; i++) { let a = raw[i - 1].clone(); const b = raw[i]; let d = a.distanceTo(b); while (d >= need) { a = a.clone().lerp(b, need / d); pts.push(a.clone()); d = a.distanceTo(b); need = STEP } need -= d }
  const N = pts.length - 1, turn = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x) })
  for (let i = 1; i <= N; i++) turn[i] += Math.round((turn[i - 1] - turn[i]) / (2 * Math.PI)) * 2 * Math.PI
  const soft = turn.map((_, i) => { let s = 0, w = 0; for (let k = -16; k <= 16; k++) { const g = Math.exp(-((k / 7) ** 2)); s += g * turn[Math.min(N, Math.max(0, i + k))]; w += g } return s / w })
  const pick = (s: number) => { const k = Math.min(N - 0.001, Math.max(0, s / STEP)), i = Math.floor(k); return [i, k - i] as const }
  return { long: N * STEP, pts, at: (s: number) => { const [i, f] = pick(s); return pts[i].clone().lerp(pts[i + 1], f) }, turn: (s: number) => { const [i, f] = pick(s); return lerp(soft[i], soft[i + 1], f) } }
}

export default defineFinale({
  text: 'Skiing for fun grew up here. Even “slalom” is a word from Telemark: “sla” is a slope and “låm” is a track. Sondre Norheim, a poor farmer from Morgedal, bent his knees and steered with his whole body, and people have followed him down ever since.',
  source: 'https://lokalhistoriewiki.no/wiki/Slal%C3%A5m',

  // The first snow falls on the map, Gaustatoppen grows into a white sheet of paper, and a farmer writes the name on it with his skis.
  // Then everybody we have met follows in his track, so that it gets deep and wide. One thing is missing, and somebody's grandmother sees it.
  show({ kit, root, sound, sparks, sky, facing, reach, locate, perform }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), GROW = 1.3, UP = 3.3, GO = 3.9, WROTE = 8.7, FIRST = 2.15, GAP = 0.165, BAR = 13.75, LIP = 14.75, LAND = 16.15, POSE = 16.55, MELT = 18.35, END = 19.5
    const pen = write(), name = spell('T', { sky, facing, reach }, { T: [pen.wide, () => [new T.Path([new T.Vector2(0, 0), new T.Vector2(pen.wide, 1)])]] }), mid = (v: T.Vector2) => v.clone().sub(new T.Vector2(pen.wide / 2, 0.5))

    // ---------- the first snow ----------
    // The same ground as the map, a finger's width higher. The snow line comes down from the mountains to the sea.
    const line = { value: 9 }, cover = telemark(Object.values(SPOT)).build(kit, root, () => '#ffffff', 0.17)
    cover.position.y = 0.035; cover.material = new T.ShaderMaterial({ uniforms: { line }, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${NOISE}varying vec3 p,n;uniform float line;void main(){float e=p.y+.5*cloud(p.xz*1.3)+.2*cloud(p.xz*5.)-line;if(e<0.)discard;float l=clamp(dot(normalize(n),normalize(vec3(-.5,.75,.45))),0.,1.);gl_FragColor=vec4(mix(vec3(.56,.67,.86),vec3(1.,.965,.93),smoothstep(.25,.95,l)),1.);
    }` }); show(root, cover)
    const FLAKES = 420, flakes = show(root, new T.InstancedMesh(new T.IcosahedronGeometry(0.075, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), FLAKES)), m4 = new T.Matrix4(), q0 = new T.Quaternion(), va = V(0, 0, 0), vb = V(0, 0, 0)

    // ---------- the mountain ----------
    // In letters: x and y from the middle of the name, and z towards us.
    const sheet = kit.live(root), ridge: P[] = [[-3.66, -2.6], [-3.3, -1.4], [-3.08, -0.4], [-2.82, 0.32], [-2.45, 0.74], [-2.1, 1.16], [-1.85, 1.42], [-1.72, 1.5], [-1.52, 1.4], [-1.2, 1.17], [-0.6, 1.08], [0.1, 0.94], [0.9, 0.88], [1.6, 0.74], [2.25, 0.66], [2.75, 0.3], [3.05, -0.42], [3.35, -1.4], [3.74, -2.6]]
    const high = (x: number) => { const i = Math.max(1, ridge.findIndex(([a]) => a >= x)), [a, b] = ridge[i - 1], [c, d] = ridge[i]; return lerp(b, d, part(x, a, c)) }, top = mid(slant(TOP))
    {
      const NX = 110, NY = 46, pos: number[] = [], col: number[] = [], c = new T.Color(), spots = Array.from({ length: (NX + 1) * (NY + 1) }, (_, n) => {
        const i = n % (NX + 1), j = Math.floor(n / (NX + 1)), x0 = lerp(-3.65, 3.73, i / NX), edge = high(x0) + 0.045 * (dice(i, 3) - 0.5), k = j / NY, x = x0 + (i && i < NX && j < NY ? 0.03 * (dice(i, j) - 0.5) : 0), y = lerp(-2.5, edge, k)
        // Flat where there is writing, and rough where there is not.
        const calm = (1 - ramp(Math.abs(x), 2.45, 2.9)) * (1 - ramp(y, 0.6, 0.85)) * ramp(y, -1.25, -1), rough = (1 - calm) * (0.16 * (Math.sin(x * 5.2 + y * 3) * Math.sin(y * 6.1 - x * 2.2)) + 0.08 * (dice(i * 3, j) - 0.5)), round = -0.35 * ramp(Math.abs(x), 2.5, 3.9) ** 1.5 - 0.22 * ramp(y, edge - 0.3, edge)
        return V(x, y, -0.03 + rough * 0.8 + round)
      }), n = V(0, 0, 0), e = V(0, 0, 0)
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * (NX + 1) + i; for (const t of [[k, k + 1, k + NX + 1], [k + 1, k + NX + 2, k + NX + 1]]) { const [A, B, C] = t.map((q) => spots[q]), y = (A.y + B.y + C.y) / 3, x = (A.x + B.x + C.x) / 3; n.subVectors(B, A).cross(e.subVectors(C, A)).normalize(); const out = Math.abs(x) - 0.22 * Math.max(0, -0.9 - y) > 2.6 || y > high(x) - 0.3 - 0.12 * Math.sin(x * 9), rock = out && Math.sin(x * 11 + y * 4) + 0.9 * Math.sin(y * 9 - x * 3) + 0.5 * (dice(k, 7) - 0.5) > 0.35; c.set(rock ? (dice(k) > 0.5 ? '#8b93a6' : '#7a8297') : '#eff4ff').multiplyScalar(rock ? 1 : 0.985 + 0.015 * dice(k, 2)); for (const v of [A, B, C]) { pos.push(...v.toArray()); col.push(c.r, c.g, c.b) } } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals()
      const m = show(sheet, new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }))); m.receiveShadow = true
      // It rises out of the clouds behind the island.
      for (let i = 0; i < 34; i++) { const q = i % 2 ? 1 : -1, k = dice(i, 21), r = 0.2 + 0.17 * dice(i, 22); kit.ball(sheet, i % 5 ? '#ffffff' : '#e6eefa', r, q * lerp(2.3, 4.2, k), -2.28 - 0.3 * dice(i, 23) - 0.1 * k, -0.35 + 0.5 * dice(i, 24), r * 0.66, r * 0.8) }
      const mast = kit.group(sheet, -1.78, 1.47, -0.24); kit.rod(mast, '#c8372d', [0, -0.05, 0], [0, 0.3, 0], 0.011); kit.disk(mast, '#f2efe8', 0.02, 0.08, 0, 0.1, 0); kit.box(mast, '#7a7570', 0.16, 0.08, 0.1, 0.14, -0.06, 0); kit.box(mast, '#ffffff', 0.18, 0.02, 0.12, 0.14, 0.02, 0)
    }

    // ---------- the track ----------
    const START = new T.Vector2(-1.7, 1.42), lead = Array.from({ length: 60 }, (_, i) => { const k = i / 60; return new T.Vector2(lerp(START.x, top.x, k) + 0.11 * Math.sin(k * Math.PI * 3) * Math.sin(k * Math.PI) ** 0.7, lerp(START.y, top.y, k)) }), inked = pen.path.curves.flatMap((c, i) => c.getSpacedPoints(24).slice(i ? 1 : 0)).map(mid)
    const text = measure([...lead, ...inked]), LONG = text.long, PRE = measure(lead).long + 0.02, last = text.at(LONG), ROW = -0.87
    /** The way out of the last letter, down and back along the foot of the hill. */
    const wayOut = new T.CubicBezierCurve(last.clone(), last.clone().add(new T.Vector2(0.3, 0.24)), new T.Vector2(last.x + 0.42, ROW), new T.Vector2(last.x - 0.1, ROW)), all = measure([...lead, ...inked, ...wayOut.getSpacedPoints(40).slice(1), new T.Vector2(-2.6, ROW)])
    const SPEED = LONG / (WROTE - GO), first = (s: number) => GO + s / SPEED, BRAKE = 0.5
    /** How far somebody has come who left `late` seconds after the farmer and stops after `stop`. */
    const gone = (t: number, late: number, stop: number) => { const s = Math.max(0, t - GO - late) * SPEED, b = stop - BRAKE; if (s < b) return s; const k = part(s - b, 0, 2 * BRAKE); return b + BRAKE * (1 - (1 - k) ** 2) }
    const bar = measure(Array.from({ length: 50 }, (_, i) => { const k = i / 49; return new T.Vector2(lerp(top.x - 0.52, top.x + 0.6, k), top.y + 0.045 * Math.sin(k * Math.PI * 1.9 + 0.3) + 0.075 * k ** 5) })), barAt = (t: number) => bar.long * (0.75 * part(t, BAR, LIP) + 0.25 * part(t, BAR, LIP) ** 2)
    const W = 0.075, clock = { value: 0 }, off = { value: 0 }
    const ribbon = (road: ReturnType<typeof measure>, born: (s: number) => number, long: number, deep: (s: number) => [when: number, most: number]) => {
      const pos: number[] = [], u: number[] = [], s: number[] = [], b: number[] = [], w: number[] = [], most: number[] = [], ix: number[] = [], n = Math.round(long / 0.01), cap = 10
      for (let i = -cap; i <= n + cap; i++) {
        const k = Math.min(n, Math.max(0, i)), a = road.pts[Math.max(0, k - 1)], c = road.pts[Math.min(road.pts.length - 1, k + 1)], d = c.clone().sub(a).normalize(), p = road.pts[Math.min(road.pts.length - 1, k)], over = (i - k) * 0.01, [when, much] = deep(k * 0.01)
        for (const q of [-1, 1]) { pos.push(p.x + d.x * over - d.y * W * q, p.y + d.y * over + d.x * W * q, 0); u.push(q * W); s.push(over); b.push(born(k * 0.01)); w.push(when); most.push(much) }
        if (i < n + cap) { const o = (i + cap) * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
      }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); for (const [key, v] of Object.entries({ u, s, b, w, most })) g.setAttribute(key, new T.Float32BufferAttribute(v, 1))
      // Three times: the light on the far edge, the shadow of the near one, and the blue at the bottom of the track.
      ;[{ grow: 0.012, x: 0.009, y: -0.013, color: 'vec3(1.)' }, { grow: 0.006, x: 0, y: 0, color: 'vec3(.12,.27,.58)' }, { grow: -0.006, x: 0.0035, y: -0.006, color: 'mix(vec3(.24,.49,.86),vec3(.36,.63,.95),smoothstep(-.045,.045,a))' }].forEach(({ grow, x, y, color }, i) => {
        const m = show(sheet, new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: clock, off }, vertexShader: 'attribute float u,s,b,w,most;varying float a,c,d,e,f;void main(){a=u;c=s;d=b;e=w;f=most;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,c,d,e,f;uniform float t,off;void main(){
          float k=smoothstep(0.,1.,(t-e)/1.75),half_=mix(.0165,.056,k*f)*(1.-off),r=length(vec2(a,c)),soft=max(fwidth(r),.0005),on=(1.-smoothstep(half_+${grow.toFixed(4)}-soft,half_+${grow.toFixed(4)}+soft,r))*step(d,t)*(1.-off);
          ${i === 2 ? 'on*=mix(smoothstep(.003,.003+soft,abs(a)),1.,smoothstep(0.,.25,k*f));' : ''}
          if(on<.01)discard;gl_FragColor=vec4(${color},on);
        }` })), 4 + i); m.position.set(x, y, 0.004 + i * 0.002)
      })
    }
    ribbon(text, first, LONG, (s) => [first(s) + FIRST, s < PRE ? lerp(0.03, 1, ramp(s, PRE - 0.05, PRE)) : 1])
    { const pass = (s: number) => { let a = BAR, b = LIP; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; barAt(m) < s ? (a = m) : (b = m) } return (a + b) / 2 }; ribbon(bar, pass, bar.long, (s) => [pass(s) - 0.95, 1]) }

    // ---------- the people ----------
    const boss = farmer(kit, sheet), gran = granny(kit, sheet), village = cast(kit, sheet), everybody: { s: Skier; late: number; stop: number; x: number }[] = [boss, ...village].map((s, i) => { const x = -2.35 + i * 0.338; return { s, late: i ? FIRST + (i - 1) * GAP : 0, stop: all.long - (x + 2.6), x } })
    const FIG = 0.44, basis = new T.Matrix4(), ex = V(0, 0, 0), ey = V(0, 0, 0), ez = V(0, 0, 0)
    /** Puts somebody on the snow at x, y. `way` is the direction of travel: to the right, up, or down towards us. They stand up straight, more than they stick out. */
    const place = (s: Skier, x: number, y: number, way: number, stand = 0, z = 0) => {
      s.g.position.set(x, y, 0.012 + z); ez.set(Math.cos(way) * 1, Math.sin(way), 0); ez.lerp(V(0.25, -0.35, 1).normalize(), stand).normalize(); ey.set(0, lerp(0.82, 1, stand), 0.6 * (1 - stand)); ey.addScaledVector(ez, -ey.dot(ez))
      if (ey.lengthSq() < 0.01) ey.set(0, 0, 1); ey.normalize(); ex.crossVectors(ey, ez); s.g.quaternion.setFromRotationMatrix(basis.makeBasis(ex, ey, ez))
    }
    const puff = (x: number, y: number, n: number, up = 1.6) => sparks.burst(sheet.localToWorld(V(x, y, 0.06)), { n, colors: ['#ffffff', '#dcebfa'], up, speed: 1.2, size: 0.09, life: 0.8 })
    const home = locate(59.853, 8.65), full = V(0, 0, 0), qFull = new T.Quaternion()

    // A tune in three, of our own, in the bright scale of the Hardanger fiddle.
    const B = 0.4, tuneA = ['74:.67 78:.33 81:.67 80:.33 78:1', '76:.67 78:.33 80:.67 78:.33 76:1', '74:.67 78:.33 81:.67 83:.33 85:1', '83:.5 81:.5 80:.5 78:.5 76:1'], tuneB = ['86:.67 85:.33 83:.67 81:.33 80:1', '81:.67 80:.33 78:.67 76:.33 78:1', '74:.5 76:.5 78:.5 80:.5 81:1', '83:.5 81:.5 80:.5 81:.5 85:1'], roots = [38, 45, 38, 45, 43, 38, 40, 45]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 500, to: 900, dur: 2.4, vol: 0.07 })], ...[93, 90, 86, 88, 81, 85, 78, 81].map((n, i): Cue => [0.2 + i * 0.24, () => sound.note(n, { voice: 'glass', dur: 1.2, vol: 0.055 })]),
        [GROW, () => { sound.glide(38, 74, { dur: 2, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 160, to: 520, dur: 2, vol: 0.2 }) }], [UP, () => { sound.note(38, { voice: 'organ', dur: 1.4, vol: 0.09 }); sound.note(45, { voice: 'organ', dur: 1.4, vol: 0.07 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.3 }) }],
        [GO - 0.25, () => { sound.note(69, { voice: 'wood', dur: 0.1, vol: 0.14 }); sound.note(69, { voice: 'wood', dur: 0.1, vol: 0.14, delay: 0.14 }) }],
        ...Array.from({ length: 7 }, (_, i): Cue => [GO + 0.1 + i * 3 * B, () => { const bar = [...tuneA, ...tuneB][i], more = i > 1; sound.tune(bar, { bpm: 150, voice: 'brass', vol: more ? 0.07 : 0.06 }); sound.note(roots[i] + 12, { voice: 'organ', dur: 1.15, vol: 0.04 }); sound.note(roots[i] + 19, { voice: 'organ', dur: 1.15, vol: 0.035 }); if (more) { sound.tune(bar.replace(/(\d+)(?=:)/g, (n) => `${+n - 12}`), { bpm: 150, voice: 'wood', vol: 0.07 }); for (let b = 0; b < 3; b++) { sound.note(roots[i] - (b ? 0 : 12), { voice: 'wood', dur: 0.12, vol: b ? 0.1 : 0.2, delay: b * B }); if (b) sound.hiss({ from: 2400, to: 1400, dur: 0.07, vol: 0.05, delay: b * B }) } } }]),
        ...Array.from({ length: 9 }, (_, i): Cue => [GO + 0.3 + i * 0.52, () => sound.hiss({ from: 2300, to: 900, dur: 0.24, vol: 0.05 })]), ...Array.from({ length: 12 }, (_, i): Cue => [GO + FIRST + i * GAP, () => sound.note(62 + [0, 4, 7, 9, 12, 7, 4, 0, 4, 7, 12, 16][i], { voice: 'wood', dur: 0.07, vol: 0.08 })]),
        // Silence. Something is not right.
        [12.75, () => sound.tune('69:.5 68:1', { bpm: 150, voice: 'brass', vol: 0.06 })], [13.25, () => sound.note(57, { voice: 'wood', dur: 0.12, vol: 0.16 })],
        [BAR, () => { sound.tune('69:.5 73:.5 76:.5 78:.5 80:.5 81:1', { bpm: 330, voice: 'brass', vol: 0.07 }); sound.hiss({ from: 800, to: 2600, dur: 1, vol: 0.14 }) }], [LIP, () => { sound.glide(420, 1250, { dur: 0.7, vol: 0.07 }); sound.glide(1250, 520, { dur: 0.65, vol: 0.06, delay: 0.72 }) }],
        [LAND, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.32 }); sound.hiss({ from: 1800, to: 300, dur: 0.6, vol: 0.2 }); puff(2.24, ROW, 46, 2.2) }],
        [POSE, () => { perform(); [38, 50, 57, 62, 66, 69].forEach((n) => sound.note(n, { voice: 'organ', dur: 2.2, vol: 0.05 })); sound.tune('74:.67 78:.33 81:.67 80:.33 81:.5 86:2.5', { bpm: 190, voice: 'brass', vol: 0.1 }); sound.tune('86:.67 90:.33 93:2', { bpm: 190, voice: 'glass', vol: 0.06 }); sound.note(26, { voice: 'wood', dur: 0.3, vol: 0.25 }) }],
        [MELT, () => sound.glide(520, 150, { dur: 1, vol: 0.05, type: 'triangle' })],
      ],
      shots: [{ at: 0, pitch: 40, near: 1 }, { at: 1.1, pitch: 36, near: 0.98 }, { at: UP, pitch: 11, near: 1 }, { at: LIP, pitch: 9, near: 1 }, { at: END, pitch: 10, near: 1.02 }],
      light: (t) => ({ night: 0.12 * hold(t, 0, 2, END - 1.2, END), sky: ['#6d8fd0', '#ffd3b0'], sun: '#ffd9b0', much: 0.85 * hold(t, 0.2, 2.6, END - 1.2, END) }),
      play(t) {
        clock.value = t; const down = ramp(t, MELT, END - 0.15), k = part(t, GROW, UP), g = Math.max(0.012, (k < 1 ? 0.012 + 0.988 * (1 - (1 - k) ** 3) * (1 + 0.05 * Math.sin(k * Math.PI)) : 1) * (1 - 0.988 * smooth(part(t, MELT + 0.1, END - 0.15))))
        line.value = t < MELT ? lerp(3.4, -0.6, ramp(t, 0.1, 2.5)) : lerp(-0.6, 3.4, down); cover.visible = t > 0.05 && t < END - 0.05
        name.lay(0.36, 0.3, 0.2); full.copy(name.middle); ez.crossVectors(name.right, name.rise); qFull.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, ez)); sheet.visible = t > GROW && t < END - 0.12
        sheet.position.lerpVectors(home, full, smooth(part(g, 0.012, 1))); sheet.quaternion.copy(qFull); sheet.scale.setScalar(name.size * g); sheet.position.x += 0.05 * Math.sin(t * 70) * hold(t, GROW, GROW + 0.3, UP - 0.3, UP); sheet.updateWorldMatrix(true, false)
        for (let i = 0; i < FLAKES; i++) { const a = dice(i, 1) * 6.283, r = 1.05 * reach * Math.sqrt(dice(i, 2)), f = (t * (0.11 + 0.05 * dice(i, 3)) + dice(i, 4)) % 1, s = hold(t, 0.1, 1, 15.5, 18) * (0.6 + 0.7 * dice(i, 5)) * hold(f, 0, 0.08, 0.93, 1); flakes.setMatrixAt(i, m4.compose(va.set(Math.cos(a) * r + 0.6 * Math.sin(t * 0.9 + i), lerp(19, 0.2, f), Math.sin(a) * r), q0, vb.setScalar(Math.max(0.0001, s)))) } flakes.instanceMatrix.needsUpdate = true
        off.value = ramp(t, MELT - 0.1, MELT + 0.5)

        const pose = ramp(t, POSE, POSE + 0.3), leave = 1 - ramp(t, MELT - 0.1, MELT + 0.35), look = ramp(t, BAR - 0.1, BAR + 0.3)
        everybody.forEach(({ s, late, stop, x }, i) => {
          const here = i ? part(t, GO + late - 0.02, GO + late + 0.18) : pop(part(t, UP - 0.1, UP + 0.3)), d = gone(t, late, stop), p = all.at(d), way = all.turn(d), done = ramp(d, stop - 0.3, stop - 0.01), speed = 1 - done
          s.g.visible = here * leave > 0.01; s.g.scale.setScalar(Math.max(0.01, FIG * s.size * here * leave)); place(s, p.x, p.y, way, done)
          // One knee down in every bend, and the arms out for balance.
          const bend = Math.sin(d * 7.5), go = d > 0.01 ? speed : 0; s.kneel(Math.max(go, pose), t > POSE ? 1 : bend > 0 ? 1 : -1); s.body.rotation.z = 0.26 * bend * go; s.body.rotation.x = -0.12 * go
          const point = i === 0 ? hold(t, 12.9, 13.2, BAR + 0.2, BAR + 0.6) : 0, puzzled = hold(t, 12.6 + 0.02 * i, 12.9 + 0.02 * i, BAR, BAR + 0.4), glad = pose * leave
          s.arms.forEach((a, n) => { const q = n ? 1 : -1; a.rotation.set(-0.75 * go, 0, q * (0.55 * go + 2.55 * glad + 0.12)) }); if (point) s.arms[1].rotation.set(-0.4 * point, 0, 2.9 * point)
          s.head.rotation.set(-0.35 * Math.max(look * (1 - pose), puzzled * 0.6), lerp(0, lerp(-0.6 * Math.sign(x + 1.9), 0.9 * (part(t, LIP, LAND) - 0.4), part(t, LIP, LIP + 0.3)), Math.max(puzzled, look) * (1 - pose)), puzzled * 0.3 * (i % 2 ? 1 : -1))
          s.g.position.y += 0.05 * FIG * Math.abs(Math.sin(t * 7 + i)) * hold(t, POSE + 0.45, POSE + 0.7, MELT - 0.4, MELT - 0.1); s.play?.(t)
        })
        // Better late than never.
        const b = part(t, LIP, LAND), from = bar.at(bar.long), here = part(t, BAR - 0.25, BAR - 0.02); gran.g.visible = here * leave > 0.01 && t > BAR - 0.25; gran.g.scale.setScalar(Math.max(0.01, FIG * gran.size * here * leave * (1 + 0.45 * Math.sin(Math.PI * b))))
        if (t < LIP) { const s = barAt(t), p = bar.at(s); place(gran, p.x, p.y, bar.turn(s)) } else { place(gran, lerp(from.x, 2.24, b), lerp(from.y, ROW, b * b * 0.75 + b * 0.25) + 0.5 * hop(b, 0, 1), lerp(0.25, -0.35, b), smooth(part(t, LAND, LAND + 0.5)), 0.45 * Math.sin(Math.PI * b)) }
        gran.kneel(t < LIP ? 0.4 : ramp(t, LAND - 0.12, LAND + 0.1), 1); const fly = hold(t, LIP, LIP + 0.2, LAND - 0.1, LAND + 0.1); gran.body.rotation.x = 0.5 * fly; gran.body.rotation.z = 0; gran.g.position.y -= 0.05 * boing(t, LAND, 16, 5)
        gran.arms.forEach((a, n) => { const q = n ? 1 : -1; a.rotation.set(fly * 0.6, 0, q * (0.4 + 1.1 * fly + 1.2 * ramp(t, LAND, LAND + 0.2) * leave)) }); gran.head.rotation.set(-0.2 * fly, 0, 0)
      },
    }
  },
})
