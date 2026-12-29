import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { NOISE, show } from '@/engine/lights'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { cast, farmer, granny, type Skier } from './cast'
import { telemark } from './land'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
/** Takes something of the map away for as long as `root` is there, also when somebody skips the show. */
function away(o: T.Object3D | undefined, root: T.Object3D) {
  if (!o) return
  let own = o.visible
  Object.defineProperty(o, 'visible', { configurable: true, get: () => own && !root.visible, set: (v: boolean) => { own = v } })
}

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

  // It starts on Sondre's nose, with the first snowflake of the year. The mountain grows under his skis, he writes the name, and everybody comes after him in the dark with torches, so that the track gets deep and warm.
  // One thing is missing, and somebody's grandmother sees it. She lands so well that all the loose snow comes down as well.
  show({ kit, root, sound, sparks, sky, facing, reach, target, perform }) {
    const NOSE = 0.75, GROW = 1.45, UP = 3.15, GO = 3.45, WROTE = 8.15, FIRST = 1.95, GAP = 0.16, BAR = 12.55, LIP = 13.5, LAND = 14.85, BURY = 15.45, OUT = 15.95, POSE = 17.2, MELT = 18.8, END = 19.85
    const pen = write(), name = spell('T', { sky, facing, reach }, { T: [pen.wide, () => [new T.Path([new T.Vector2(0, 0), new T.Vector2(pen.wide, 1)])]] }), mid = (v: T.Vector2) => v.clone().sub(new T.Vector2(pen.wide / 2, 0.5))

    // ---------- the first snow ----------
    // The same ground as the map, a finger's width higher. The snow line comes down from the mountains to the sea.
    const line = { value: 9 }, cover = telemark().build(kit, root, () => '#ffffff', 0.17)
    cover.position.y = 0.035; cover.material = new T.ShaderMaterial({ uniforms: { line }, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${NOISE}varying vec3 p,n;uniform float line;void main(){float e=p.y+.5*cloud(p.xz*1.3)+.2*cloud(p.xz*5.)-line;if(e<0.)discard;float l=clamp(dot(normalize(n),normalize(vec3(-.5,.75,.45))),0.,1.);gl_FragColor=vec4(mix(vec3(.56,.67,.86),vec3(1.,.965,.93),smoothstep(.25,.95,l)),1.);
    }` }); show(root, cover)
    const FLAKES = 420, flakes = show(root, new T.InstancedMesh(new T.IcosahedronGeometry(0.06, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), FLAKES)), m4 = new T.Matrix4(), q0 = new T.Quaternion(), va = V(), vb = V()

    // ---------- the mountain ----------
    // In letters: x and y from the middle of the name, and z towards us.
    const sheet = kit.live(root), ridge: P[] = [[-3.66, -2.6], [-3.3, -1.4], [-3.08, -0.4], [-2.82, 0.32], [-2.45, 0.74], [-2.1, 1.16], [-1.85, 1.42], [-1.72, 1.5], [-1.52, 1.4], [-1.2, 1.17], [-0.6, 1.08], [0.1, 0.94], [0.9, 0.88], [1.6, 0.74], [2.25, 0.66], [2.75, 0.3], [3.05, -0.42], [3.35, -1.4], [3.74, -2.6]]
    const high = (x: number) => { const i = Math.max(1, ridge.findIndex(([a]) => a >= x)), [a, b] = ridge[i - 1], [c, d] = ridge[i]; return lerp(b, d, part(x, a, c)) }, top = mid(slant(TOP))
    /** How far the snow stands out: flat where there is writing, and in soft ridges where there is not. */
    const bulge = (x: number, y: number) => { const calm = (1 - ramp(Math.abs(x), 2.45, 2.9)) * (1 - ramp(y, 0.62, 0.9)) * ramp(y, -1.3, -1.02), rib = Math.abs(Math.sin(x * 2.3 + 0.8 * Math.sin(y * 1.7) + 0.6)) ; return -0.03 + (1 - calm) * (0.2 * (rib - 0.5) + 0.07 * Math.sin(x * 6.3 - y * 4.1)) - 0.35 * ramp(Math.abs(x), 2.5, 3.9) ** 1.5 - 0.22 * ramp(y, high(x) - 0.3, high(x)) + 0.35 * (1 - ramp(y, -2.4, -1.2)) }
    const FIRES = 12, fires = { value: Array.from({ length: FIRES }, () => new T.Vector3(0, -9, 0)) }, dusk = { value: 0 }
    {
      const NX = 120, NY = 50, pos: number[] = [], rock: number[] = [], spots = Array.from({ length: (NX + 1) * (NY + 1) }, (_, n) => {
        const i = n % (NX + 1), j = Math.floor(n / (NX + 1)), x0 = lerp(-3.65, 3.73, i / NX), edge = high(x0) + 0.05 * (dice(i, 3) - 0.5), k = j / NY, y = lerp(-2.55, edge, k), wild = i && i < NX && j < NY && (Math.abs(x0) > 2.6 || y < -1.1 || y > 0.8) ? 0.035 : 0, x = x0 + wild * (dice(i, j) - 0.5)
        return V(x, y, bulge(x, y) + wild * 1.2 * (dice(i * 3, j) - 0.5))
      })
      // Bare rock runs down along the ribs, never where somebody is going to write.
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * (NX + 1) + i; for (const t of [[k, k + 1, k + NX + 1], [k + 1, k + NX + 2, k + NX + 1]]) { const c = t.map((q) => spots[q]), x = (c[0].x + c[1].x + c[2].x) / 3, y = (c[0].y + c[1].y + c[2].y) / 3, bare = (Math.abs(x) > 2.72 + 0.12 * Math.sin(y * 7) || y > high(x) - 0.2 - 0.1 * Math.sin(x * 9)) && y > -1.7 && Math.sin(x * 7.5 + 1.4 * Math.sin(y * 2.2)) + 0.5 * Math.sin(y * 7 - x * 3) + 0.35 * (dice(k, 7) - 0.5) > 0.62; for (const v of c) { pos.push(...v.toArray()); rock.push(bare ? 0.6 + 0.4 * dice(k) : 0) } } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('rock', new T.Float32BufferAttribute(rock, 1)); g.computeVertexNormals()
      show(sheet, new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { fires, dusk }, vertexShader: 'attribute float rock;varying vec3 p,n;varying float r;void main(){p=position;n=normal;r=rock;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${NOISE}varying vec3 p,n;varying float r;uniform float dusk;uniform vec3 fires[${FIRES}];void main(){
        vec3 m=normalize(n);if(m.z<0.)m=-m;float l=clamp(dot(m,normalize(vec3(-.62,.5,.6))),0.,1.);
        float drift=cloud(vec2(p.x*2.2,p.y*7.+p.x*1.5))*.5+cloud(vec2(p.x*7.,p.y*22.+p.x*5.))*.25;
        vec3 day=mix(vec3(.6,.71,.9),vec3(1.,.97,.95),smoothstep(.2,.85,l+.12*(drift-.4))),eve=mix(vec3(.2,.27,.52),vec3(.55,.62,.86),smoothstep(.2,.9,l+.16*(drift-.4)));
        eve=mix(eve,vec3(.86,.62,.72),.45*smoothstep(.6,1.5,p.y+.35*l));if(r>.01){day=vec3(.46,.49,.58)*(.55+.6*l)*r*1.15;eve=vec3(.2,.21,.36)*(.6+.6*l)*r*1.15;}
        vec3 c=mix(day,eve,dusk);float w=0.;for(int i=0;i<${FIRES};i++){vec2 d=p.xy-fires[i].xy;w+=fires[i].z*exp(-dot(d,d)*22.);}c+=vec3(1.,.5,.16)*min(w,1.3)*.42*dusk;
        c+=dusk*.5*step(.9975,hash2(floor(p.xy*150.)))*(.5+.5*sin(p.x*90.));gl_FragColor=vec4(c,1.);}` })))
      // It rises out of the clouds behind the island, with a forest at its foot, and somebody is at home.
      for (let i = 0; i < 34; i++) { const q = i % 2 ? 1 : -1, k = dice(i, 21), r = 0.2 + 0.17 * dice(i, 22); kit.ball(sheet, i % 5 ? '#ffffff' : '#e6eefa', r, q * lerp(2.3, 4.2, k), -2.28 - 0.3 * dice(i, 23) - 0.1 * k, 0.1 + 0.5 * dice(i, 24), r * 0.66, r * 0.8) }
      const huts: P[] = [[-2.35, -1.52], [1.35, -1.66], [2.6, -1.42]]
      for (let i = 0; i < 90; i++) { const x = lerp(-3.05, 3.05, dice(i, 31)), y = lerp(-2.2, -1.36, dice(i, 32) ** 1.3) - 0.12 * Math.sin(x * 2.1), h = 0.2 + 0.13 * dice(i, 33), z = bulge(x, y); if (huts.some(([a, b]) => Math.hypot(x - a, (y - b) * 0.8) < 0.24)) continue; kit.cone(sheet, i % 3 ? '#2f5d52' : '#3a6b58', h * 0.34, h, x, y, z + 0.05, 7); kit.cone(sheet, '#eef4ff', h * 0.22, h * 0.5, x, y + h * 0.56, z + 0.055, 7) }
      for (const [x, y] of huts) { const h = kit.group(sheet, x, y - 0.03, bulge(x, y) + 0.05); kit.box(h, '#8a3f30', 0.2, 0.13, 0.14, 0, 0, 0); kit.mesh(h, new T.CylinderGeometry(0.115, 0.115, 0.19, 3).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1.25, 0.8, 1), '#f4f8ff', 0, 0.17, 0); for (const s of [-1, 1]) kit.box(h, kit.lit('#ffd27a'), 0.04, 0.045, 0.01, s * 0.05, 0.045, 0.071) }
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
    const clock = { value: 0 }, off = { value: 0 }
    const ribbon = (road: ReturnType<typeof measure>, born: (s: number) => number, long: number, deep: (s: number) => [when: number, most: number]) => {
      const strip = (W: number) => {
      const pos: number[] = [], u: number[] = [], s: number[] = [], b: number[] = [], w: number[] = [], most: number[] = [], ix: number[] = [], n = Math.round(long / 0.01), cap = Math.round(W * 100) + 1
      for (let i = -cap; i <= n + cap; i++) {
        const k = Math.min(n, Math.max(0, i)), a = road.pts[Math.max(0, k - 1)], c = road.pts[Math.min(road.pts.length - 1, k + 1)], d = c.clone().sub(a).normalize(), p = road.pts[Math.min(road.pts.length - 1, k)], over = (i - k) * 0.01, [when, much] = deep(k * 0.01)
        for (const q of [-1, 1]) { pos.push(p.x + d.x * over - d.y * W * q, p.y + d.y * over + d.x * W * q, 0); u.push(q * W); s.push(over); b.push(born(k * 0.01)); w.push(when); most.push(much) }
        if (i < n + cap) { const o = (i + cap) * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
      }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(ix); for (const [key, v] of Object.entries({ u, s, b, w, most })) g.setAttribute(key, new T.Float32BufferAttribute(v, 1)); return g
      }, narrow = strip(0.075), broad = strip(0.17)
      // Four times: the glow on the snow around it, the light on the far edge, the shadow of the near one, and the bottom of the track, blue at first and then as warm as the torches.
      const warm = 'smoothstep(.15,1.,k*f)'
      ;[{ grow: 0, x: 0, y: 0, color: '' }, { grow: 0.013, x: 0.009, y: -0.013, color: `mix(vec3(.86,.9,1.),vec3(1.,.9,.72),${warm})` }, { grow: 0.006, x: 0, y: 0, color: `mix(vec3(.1,.17,.42),vec3(.5,.13,.1),${warm})` }, { grow: -0.006, x: 0.0035, y: -0.006, color: `mix(mix(vec3(.16,.3,.66),vec3(.26,.46,.84),smoothstep(-.045,.045,a)),mix(vec3(1.,.42,.1),vec3(1.,.83,.36),smoothstep(-.04,.05,a+.012*sin(t*9.+b*30.))),${warm})` }].forEach(({ grow, x, y, color }, i) => {
        const m = show(sheet, new T.Mesh(i ? narrow : broad, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: clock, off }, vertexShader: 'attribute float u,s,b,w,most;varying float a,b_,c,d,e,f;void main(){a=u;b_=position.x;c=s;d=b;e=w;f=most;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b_,c,d,e,f;uniform float t,off;void main(){
          float b=b_,k=smoothstep(0.,1.,(t-e)/1.75),half_=mix(.0165,.056,k*f)*(1.-off),r=length(vec2(a,c)),soft=max(fwidth(r),.0005);
          ${i ? `float on=(1.-smoothstep(half_+${grow.toFixed(4)}-soft,half_+${grow.toFixed(4)}+soft,r))*step(d,t)*(1.-off);${i === 3 ? 'on*=mix(smoothstep(.003,.003+soft,abs(a)),1.,smoothstep(0.,.25,k*f));' : ''}if(on<.01)discard;gl_FragColor=vec4(${color},on);`
            : `float on=.34*smoothstep(.17,.03,r)*k*f*(1.-off);if(on<.004)discard;gl_FragColor=vec4(1.,.55,.3,on);`}
        }` })), 3 + i); m.position.set(x, y, 0.003 + i * 0.002)
      })
    }
    ribbon(text, first, LONG, (s) => [first(s) + FIRST, s < PRE ? lerp(0.03, 1, ramp(s, PRE - 0.05, PRE)) : 1])
    { const pass = (s: number) => { let a = BAR, b = LIP; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; barAt(m) < s ? (a = m) : (b = m) } return (a + b) / 2 }; ribbon(bar, pass, bar.long, (s) => [pass(s) - 0.95, 1]) }

    // ---------- the people ----------
    const boss = farmer(kit, sheet), gran = granny(kit, sheet), village = cast(kit, sheet), everybody: { s: Skier; late: number; stop: number; x: number }[] = [boss, ...village].map((s, i) => { const x = -2.35 + i * 0.338; return { s, late: i ? FIRST + (i - 1) * GAP : 0, stop: all.long - (x + 2.6), x } })
    const FIG = 0.5, basis = new T.Matrix4(), ex = V(), ey = V(), ez = V(), COW = 10
    // A torch each, in the hand that is free. The cow has no hands.
    const torches = village.map((s, i) => {
      const hand = i === 4 || i === 5 ? 0 : 1, cow = i === COW, g = kit.live(cow ? s.head : s.arms[hand], cow ? 0.05 : 0, cow ? -0.04 : -0.19, cow ? 0.14 : 0); if (cow) g.rotation.z = -1.1; g.scale.setScalar(i === 11 ? 1.3 : i === 8 ? 1.2 : 1)
      kit.rod(g, '#7a5236', [0, -0.07, 0], [0, 0.17, 0], 0.014); kit.disk(g, '#4a3426', 0.026, 0.05, 0, 0.14, 0, 0.032)
      const flame = kit.live(g, 0, 0.19, 0); kit.ball(flame, kit.lit('#ff8a2a'), 0.05, 0, 0.03, 0, 0.065); kit.cone(flame, kit.lit('#ff8a2a'), 0.042, 0.12, 0, 0.05, 0, 8); kit.ball(flame, kit.lit('#ffe27a'), 0.036, 0, 0.02, 0.022, 0.045)
      return { g, flame, hand, cow }
    })
    const capped = [boss, ...village].map((s, i) => { const g = kit.live(s.head, 0, i === COW + 1 ? 0.09 : i ? 0.17 : 0.2, i === COW + 1 ? 0.02 : 0); kit.ball(g, '#ffffff', 0.1, 0, 0, 0, 0.055); kit.ball(g, '#eaf2ff', 0.06, 0.01, 0.045, 0, 0.045); return g })
    /** Puts somebody on the snow at x, y. `way` is the direction of travel: to the right, up, or down towards us. They stand up straight, more than they stick out. */
    const place = (s: Skier, x: number, y: number, way: number, stand = 0, z = 0) => {
      s.g.position.set(x, y, 0.012 + z); ez.set(Math.cos(way), Math.sin(way), 0); ez.lerp(V(0.25, -0.35, 1).normalize(), stand).normalize(); ey.set(0, lerp(0.82, 1, stand), 0.6 * (1 - stand)); ey.addScaledVector(ez, -ey.dot(ez))
      if (ey.lengthSq() < 0.01) ey.set(0, 0, 1); ey.normalize(); ex.crossVectors(ey, ez); s.g.quaternion.setFromRotationMatrix(basis.makeBasis(ex, ey, ez))
    }
    // The loose snow. Every lump rolls down from the ridge and ends up on top of the row.
    const snow = new T.MeshStandardMaterial({ color: '#f2f6ff', emissive: '#6f82c4', emissiveIntensity: 0.45, roughness: 1 }), shade = new T.MeshStandardMaterial({ color: '#d5e2fa', emissive: '#6f82c4', emissiveIntensity: 0.45, roughness: 1 })
    const lumps = Array.from({ length: 72 }, (_, i) => { const g = kit.live(sheet), r = 0.12 + 0.045 * dice(i, 41), low = i % 2; kit.ball(g, i % 4 ? snow : shade, r, 0, 0, 0, r * 0.82); return { g, x: lerp(-2.58, 1.93, (i + 0.5 * dice(i, 42)) / 71.5), y: ROW - 0.02 - 0.15 * low + 0.05 * dice(i, 43), late: 0.22 * dice(i, 44) } })
    const puff = (x: number, y: number, n: number, up = 1.6) => sparks.burst(sheet.localToWorld(V(x, y, 0.1)), { n, colors: ['#ffffff', '#dcebfa'], up, speed: 1.2, size: 0.09, life: 0.8 })

    // ---------- where he lives ----------
    // The Sondre of the map steps aside for as long as this one is there.
    const hill = target('norheim'), own = hill.children.find((o) => Math.abs(o.scale.x - 0.8) < 1e-6); away(own, root)
    hill.updateWorldMatrix(true, true); const spot = (own ?? hill).getWorldPosition(V()), full = V(), home = V(), qFull = new T.Quaternion(), flake = kit.live(root), feet = V(START.x, START.y, 0.012); kit.ball(flake, kit.lit('#ffffff'), 0.02); for (let i = 0; i < 3; i++) kit.rod(flake, kit.lit('#ffffff'), [Math.cos(i * 1.047) * -0.045, Math.sin(i * 1.047) * -0.045, 0], [Math.cos(i * 1.047) * 0.045, Math.sin(i * 1.047) * 0.045, 0], 0.006)
    const SMALL = 0.012, rise = (t: number) => { const k = part(t, GROW, UP); return SMALL + (1 - SMALL) * smooth(k) ** 1.1 * (1 + 0.04 * Math.sin(k * Math.PI)) }
    /** The mountain at the size `g`. It grows from under his skis, so they stay on top of it. */
    const stand = (g: number, t: number) => {
      name.lay(0.36, 0.3, 0.2); ez.crossVectors(name.right, name.rise); qFull.setFromRotationMatrix(basis.makeBasis(name.right, name.rise, ez)); full.copy(name.middle); home.copy(feet).multiplyScalar(name.size * SMALL).applyQuaternion(qFull).negate().add(spot)
      sheet.position.lerpVectors(home, full, smooth(part(g, SMALL, 1))); sheet.quaternion.copy(qFull); sheet.scale.setScalar(name.size * g); sheet.position.x += 0.03 * Math.sin(t * 70) * hold(t, GROW, GROW + 0.3, UP - 0.3, UP); sheet.updateWorldMatrix(true, false)
    }
    /** Where the grandmother is. */
    const LANDS: P = [2.24, ROW], fall = (b: number): P => { const from = bar.at(bar.long); return [lerp(from.x, LANDS[0], b), lerp(from.y, LANDS[1], b * b * 0.75 + b * 0.25) + 0.5 * hop(b, 0, 1)] }

    // ---------- the camera ----------
    // It walks along with him, and later flies along with her. Many short steps make one smooth walk.
    type At = [number, number, number]; const shots: Shot[] = [], world = (x: number, y: number, z = 0.1): At => sheet.localToWorld(V(x, y, z)).toArray() as At, calm = (f: (t: number) => P, t: number, r = 0.3): P => { let x = 0, y = 0; for (let i = -4; i <= 4; i++) { const p = f(t + (i / 4) * r); x += p[0] / 9; y += p[1] / 9 } return [x, y] }
    const boy = (t: number): P => { const p = all.at(gone(t, 0, everybody[0].stop)); return [p.x, p.y] }, gran_ = (t: number): P => { if (t < LIP) { const p = bar.at(barAt(Math.max(BAR, t))); return [p.x, p.y] } return fall(part(t, LIP, LAND)) }
    // The real camera follows a little behind, so on the way up it aims ahead by exactly that much.
    { const LAG = 1 / 4.5, at = (t: number) => { stand(rise(t), 0); const k = ramp(t, GROW, UP), p = sheet.localToWorld(feet.clone()); p.y += lerp(0.34, 0.1 * name.size, k); return { p, near: lerp(0.036, 0.25, k ** 0.8) - 0.004 * ramp(t, 0, GROW) } }
      for (let t = 0; t <= UP; t += 0.05) { const a = at(t), b = at(t + 0.02), k = ramp(t, GROW, UP), ahead = LAG / 0.02; shots.push({ at: t, turn: lerp(16, 0, k), pitch: lerp(13, 9, k), near: a.near + (b.near - a.near) * ahead, target: b.p.sub(a.p).multiplyScalar(ahead).add(a.p).toArray() }) } }
    stand(1, 0); const LET = 2.6
    for (let t = UP + 0.05; t <= GO + LET; t += 0.05) { const u = part(t, GO, GO + LET), [x, y] = calm(boy, Math.min(t, GO) + LET * (u - 0.4 * u ** 3)), k = ramp(t, UP, GO + 0.7); shots.push({ at: t, turn: 0, pitch: 9, near: lerp(0.25, 0.42, smooth(u)), target: world(lerp(START.x, x + 0.12, k), lerp(START.y + 0.1, y, k)) }) }
    shots.push({ at: WROTE - 0.5, turn: 0, pitch: 9, near: 0.97 }, { at: BAR - 0.75, turn: 0, pitch: 9, near: 0.95 })
    for (let t = BAR - 0.05; t <= LAND + 0.12; t += 0.05) { const [x, y] = calm(gran_, t, 0.25), k = part(t, LIP, LAND); shots.push({ at: t, turn: 0, pitch: 9, near: lerp(0.36, 0.42, hop(k, 0, 1)), target: world(x - 0.35 * k, y + 0.12) }) }
    // Then slowly along the row, as the heads come up, to the man who started it all.
    shots.push({ at: BURY + 0.1, turn: 0, pitch: 9, near: 0.4, target: world(1.35, ROW + 0.24) }, { at: OUT + 0.1, turn: 0, pitch: 9, near: 0.36, target: world(1.2, ROW + 0.2) }, { at: OUT + 1.1, turn: 0, pitch: 9, near: 0.34, target: world(-1.75, ROW + 0.2) }, { at: POSE + 0.05, turn: 0, pitch: 9, near: 0.34, target: world(-1.8, ROW + 0.2) }, { at: POSE + 0.6, turn: 0, pitch: 9, near: 0.97 }, { at: END, turn: 0, pitch: 10, near: 1.02 })
    /** One head after the other, from her end of the row. Sondre is the last. */
    const outAt = (i: number) => OUT + (12 - i) * 0.08 + (i ? 0 : 0.16)

    // A tune in three, of our own, in the bright scale of the Hardanger fiddle.
    const B = 0.4, tuneA = ['74:.67 78:.33 81:.67 80:.33 78:1', '76:.67 78:.33 80:.67 78:.33 76:1', '74:.67 78:.33 81:.67 83:.33 85:1', '83:.5 81:.5 80:.5 78:.5 76:1'], tuneB = ['86:.67 85:.33 83:.67 81:.33 80:1', '81:.67 80:.33 78:.67 76:.33 78:1', '74:.5 76:.5 78:.5 80:.5 81:1', '83:.5 81:.5 80:.5 81:.5 85:1'], roots = [38, 45, 38, 45, 43, 38, 40, 45]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 500, to: 900, dur: 2.4, vol: 0.05 })], [0.1, () => sound.glide(1500, 1050, { dur: 0.6, vol: 0.025 })], [NOSE, () => sound.note(93, { voice: 'glass', dur: 1.2, vol: 0.09 })], ...[90, 86, 88, 81, 85, 78].map((n, i): Cue => [NOSE + 0.3 + i * 0.2, () => sound.note(n, { voice: 'glass', dur: 1.2, vol: 0.05 })]),
        [GROW, () => { sound.glide(38, 74, { dur: 1.7, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 160, to: 520, dur: 1.7, vol: 0.2 }) }], [UP, () => { sound.note(38, { voice: 'organ', dur: 1.2, vol: 0.09 }); sound.note(45, { voice: 'organ', dur: 1.2, vol: 0.07 }); sound.note(33, { voice: 'wood', dur: 0.4, vol: 0.3 }) }],
        ...Array.from({ length: 7 }, (_, i): Cue => [GO + 0.1 + i * 3 * B, () => { const line = [...tuneA, ...tuneB][i], more = i > 1; sound.tune(line, { bpm: 150, voice: 'brass', vol: more ? 0.07 : 0.06 }); sound.note(roots[i] + 12, { voice: 'organ', dur: 1.15, vol: 0.04 }); sound.note(roots[i] + 19, { voice: 'organ', dur: 1.15, vol: 0.035 }); if (more) { sound.tune(line.replace(/(\d+)(?=:)/g, (n) => `${+n - 12}`), { bpm: 150, voice: 'wood', vol: 0.07 }); for (let b = 0; b < 3; b++) { sound.note(roots[i] - (b ? 0 : 12), { voice: 'wood', dur: 0.12, vol: b ? 0.1 : 0.2, delay: b * B }); if (b) sound.hiss({ from: 2400, to: 1400, dur: 0.07, vol: 0.05, delay: b * B }) } } }]),
        ...Array.from({ length: 9 }, (_, i): Cue => [GO + 0.3 + i * 0.5, () => sound.hiss({ from: 2300, to: 900, dur: 0.24, vol: 0.06 })]), ...Array.from({ length: 12 }, (_, i): Cue => [GO + FIRST + i * GAP, () => { sound.note(62 + [0, 4, 7, 9, 12, 7, 4, 0, 4, 7, 12, 16][i], { voice: 'wood', dur: 0.07, vol: 0.08 }); sound.hiss({ from: 500, to: 1300, dur: 0.18, vol: 0.05 }) }]),
        // Silence. Something is not right.
        [BAR - 0.75, () => sound.tune('69:.5 68:1', { bpm: 150, voice: 'brass', vol: 0.06 })], [BAR - 0.35, () => sound.note(57, { voice: 'wood', dur: 0.12, vol: 0.16 })],
        [BAR, () => { sound.tune('69:.5 73:.5 76:.5 78:.5 80:.5 81:1', { bpm: 330, voice: 'brass', vol: 0.07 }); sound.hiss({ from: 800, to: 2600, dur: 0.95, vol: 0.14 }) }], [LIP, () => { sound.glide(420, 1250, { dur: 0.7, vol: 0.07 }); sound.glide(1250, 520, { dur: 0.65, vol: 0.06, delay: 0.7 }) }],
        [LAND, () => { sound.note(38, { voice: 'wood', dur: 0.4, vol: 0.32 }); sound.hiss({ from: 1800, to: 300, dur: 0.5, vol: 0.18 }); puff(LANDS[0], ROW, 40, 2) }], [LAND + 0.1, () => { sound.glide(60, 34, { dur: 0.7, type: 'sawtooth', vol: 0.09 }); sound.hiss({ from: 240, to: 900, dur: 0.65, vol: 0.22 }) }],
        [BURY + 0.05, () => { sound.note(30, { voice: 'wood', dur: 0.5, vol: 0.34 }); sound.hiss({ from: 900, to: 200, dur: 0.6, vol: 0.2 }); for (let i = 0; i < 6; i++) puff(-2.3 + i * 0.75, ROW + 0.05, 9, 1.5) }],
        // Everybody has a note of their own, and Sondre's is late.
        ...everybody.map((_, i): Cue => [outAt(i), () => { sound.note([74, 85, 83, 81, 78, 76, 74, 71, 69, 66, 64, 57, 50][i], { voice: i === COW + 1 ? 'brass' : 'wood', dur: 0.14, vol: 0.17 }); puff(everybody[i].x, ROW + 0.15, 7, 1.8) }]),
        [POSE, () => { perform(); [38, 50, 57, 62, 66, 69].forEach((n) => sound.note(n, { voice: 'organ', dur: 1.8, vol: 0.05 })); sound.tune('74:.67 78:.33 81:.67 80:.33 81:.5 86:2', { bpm: 210, voice: 'brass', vol: 0.1 }); sound.tune('86:.67 90:.33 93:2', { bpm: 210, voice: 'glass', vol: 0.06 }); sound.note(26, { voice: 'wood', dur: 0.3, vol: 0.25 }) }],
        [MELT, () => sound.glide(520, 150, { dur: 1, vol: 0.05, type: 'triangle' })],
      ],
      shots,
      light: (t) => ({ night: 0.5 * hold(t, GROW, GO + 1.6, MELT - 0.1, END), sky: ['#2b3a7c', '#f0a08a'], sun: '#ffc79a', much: 0.9 * hold(t, 0.2, GO, MELT, END) }),
      play(t) {
        clock.value = t; dusk.value = hold(t, UP, GO + 1.6, MELT, END - 0.2); const down = ramp(t, MELT, END - 0.15), g = Math.max(SMALL, rise(t) * (1 - (1 - SMALL) * smooth(part(t, MELT + 0.1, END - 0.12))))
        line.value = t < MELT ? lerp(3.4, -0.6, ramp(t, NOSE, 3)) : lerp(-0.6, 3.4, down); cover.visible = t > NOSE && t < END - 0.05; sheet.visible = t < END - 0.1; stand(g, t)
        for (let i = 0; i < FLAKES; i++) { const a = dice(i, 1) * 6.283, r = 1.05 * reach * Math.sqrt(dice(i, 2)), f = (t * (0.11 + 0.05 * dice(i, 3)) + dice(i, 4)) % 1, s = hold(t, NOSE, NOSE + 0.9, 15.5, 18) * (0.6 + 0.7 * dice(i, 5)) * hold(f, 0, 0.08, 0.93, 1) * lerp(0.4, 1, ramp(t, GROW, UP)); flakes.setMatrixAt(i, m4.compose(va.set(Math.cos(a) * r + 0.6 * Math.sin(t * 0.9 + i), lerp(19, 0.2, f), Math.sin(a) * r), q0, vb.setScalar(Math.max(0.0001, s)))) } flakes.instanceMatrix.needsUpdate = true
        off.value = ramp(t, MELT - 0.1, MELT + 0.5)

        const pose = ramp(t, POSE, POSE + 0.3), leave = 1 - ramp(t, MELT - 0.05, MELT + 0.4), look = ramp(t, BAR - 0.3, BAR), covered = ramp(t, BURY - 0.02, BURY + 0.08), wide = 0.8 * 1.12 / (name.size * g)
        everybody.forEach(({ s, late, stop, x }, i) => {
          const here = i ? part(t, GO + late - 0.02, GO + late + 0.18) : 1, d = gone(t, late, stop), p = all.at(d), way = all.turn(d), done = ramp(d, stop - 0.3, stop - 0.01), speed = 1 - done, up = part(t, outAt(i), outAt(i) + 0.3), popped = up <= 0 ? 0 : up >= 1 ? 1 : 1 + 0.35 * Math.sin(up * Math.PI) - (1 - up) ** 2, wake = i ? 0 : 1 - ramp(t, GO - 0.25, GO + 0.05), size = i ? FIG * s.size : lerp(wide, FIG * s.size, smooth(part(g, SMALL, 0.9)))
          s.g.visible = here * leave > 0.01; s.g.scale.setScalar(Math.max(0.0001, size * here * leave)); place(s, p.x, p.y, way, Math.max(done, wake)); s.g.position.y += covered * lerp(-0.2, 0.0, popped)
          // One knee down in every bend, and the arms out for balance.
          const bend = Math.sin(d * 7.5), go = d > 0.01 ? speed : 0, sunk = covered * (1 - Math.min(1, popped)); s.kneel(Math.max(go, 0.35 * hold(t, GROW, GROW + 0.2, UP - 0.2, UP) * (i ? 0 : 1)), bend > 0 ? 1 : -1); s.body.rotation.z = 0.26 * bend * go; s.body.rotation.x = -0.12 * go
          const point = i === 0 ? hold(t, BAR - 0.65, BAR - 0.35, BAR + 0.2, BAR + 0.6) : 0, puzzled = hold(t, BAR - 0.9 + 0.02 * i, BAR - 0.6 + 0.02 * i, BAR, BAR + 0.4), glad = pose * leave, shake = hold(t, outAt(i) + 0.2, outAt(i) + 0.26, outAt(i) + 0.55, outAt(i) + 0.65), sway = i ? 0 : hold(t, GROW, GROW + 0.15, UP - 0.1, UP + 0.1)
          s.arms.forEach((a, n) => { const q = n ? 1 : -1, w = sway * (1.1 + 0.4 * Math.sin(t * 11 + n * 2.6)); a.rotation.set(-0.75 * go - 0.5 * covered * (1 - glad) * Math.min(1, popped), 0, q * (0.55 * go + 2.45 * glad + 0.12 + w + 2.6 * sunk * (i ? 0 : 0.0))) })
          if (point) s.arms[1].rotation.set(-0.4 * point, 0, 2.9 * point)
          // The torch is always up, also when the rest of them is not.
          if (i) { const o = torches[i - 1], a = s.arms[o.hand], q = o.hand ? 1 : -1; if (!o.cow) { a.rotation.set(lerp(lerp(-1.25, -1.5 - 0.25 * Math.sin(t * 8 + i), glad), -2.95, sunk), 0, q * lerp(0.45, 0.12, sunk)); o.g.quaternion.copy(a.quaternion).invert() } o.flame.scale.set(1 + 0.12 * Math.sin(t * 23 + i * 2), 1 + 0.22 * Math.sin(t * 17 + i * 3), 1); o.flame.rotation.z = 0.35 * Math.sin(d * 7.5) * go + 0.12 * Math.sin(t * 11 + i); fires.value[i - 1].set(s.g.position.x + 0.05 * q, s.g.position.y + 0.2, here * leave * (0.62 + 0.08 * Math.sin(t * 19 + i * 2))) }
          s.head.rotation.set(-0.35 * Math.max(look * (1 - pose) * (1 - covered), puzzled * 0.6), lerp(0, lerp(-0.6 * Math.sign(x + 1.9), 0.9 * (part(t, LIP, LAND) - 0.4), part(t, LIP, LIP + 0.3)), Math.max(puzzled, look) * (1 - covered)) + 0.55 * shake * Math.sin(t * 34), puzzled * 0.3 * (i % 2 ? 1 : -1))
          if (!i) { const nose = hold(t, NOSE - 0.55, NOSE - 0.1, GROW + 0.2, GROW + 0.7); s.head.rotation.x -= 0.32 * nose - 0.75 * hold(t, GROW + 0.25, GROW + 0.5, UP - 0.5, UP - 0.1); s.head.rotation.z = 0.16 * hold(t, NOSE + 0.05, NOSE + 0.25, GROW, GROW + 0.2) }
          const cap = capped[i], fly = part(t, outAt(i) + 0.3, outAt(i) + 0.75); cap.visible = covered > 0 && fly < 1; cap.position.x = 0.35 * fly * (i % 2 ? 1 : -1); cap.position.y = (i === COW + 1 ? 0.09 : i ? 0.17 : 0.2) + 0.5 * hop(fly, 0, 1) - 0.3 * fly; cap.scale.setScalar(Math.max(0.01, (i ? 1 : 1.35) * (1 - fly ** 3)))
          s.g.position.y += 0.05 * FIG * Math.abs(Math.sin(t * 7 + i)) * hold(t, POSE + 0.45, POSE + 0.7, MELT - 0.4, MELT - 0.1); s.play?.(t)
        })
        // The first snowflake of the year.
        { const f = part(t, 0, NOSE); boss.g.updateWorldMatrix(true, true); boss.head.localToWorld(vb.set(0, 0.06, 0.105)); flake.visible = t < GROW + 0.35; flake.position.copy(vb); flake.position.y += 0.85 * (1 - f); flake.position.x += 0.12 * Math.sin(f * 9) * (1 - f); flake.rotation.set(0, 0.3 + (1 - f) * 2.5, t * 1.4 * (1 - f)); flake.scale.setScalar(1 - ramp(t, GROW, GROW + 0.35)) }
        lumps.forEach(({ g: o, x, y, late }, i) => { const f = part(t, LAND + 0.08 + late * 0.5, BURY + late * 0.35), top_ = high(x) - 0.12, k = f * f, fade = leave; o.visible = f > 0 && fade > 0.02; o.position.set(x + 0.12 * Math.sin(f * 7 + i) * (1 - f), lerp(top_, y, k), 0.13 + 0.03 * dice(i, 45) + 0.12 * Math.abs(Math.sin(f * Math.PI * 3)) * (1 - f)); o.scale.setScalar(Math.max(0.01, lerp(0.35, 1, f) * fade)); o.rotation.z = -6 * (1 - f) * (i % 2 ? 1 : -1) })

        // Better late than never.
        const b = part(t, LIP, LAND), here = part(t, BAR - 0.25, BAR - 0.02); gran.g.visible = here * leave > 0.01 && t > BAR - 0.25; gran.g.scale.setScalar(Math.max(0.01, FIG * gran.size * here * leave * (1 + 0.3 * Math.sin(Math.PI * b))))
        if (t < LIP) { const s = barAt(t), p = bar.at(s); place(gran, p.x, p.y, bar.turn(s)) } else { const [x, y] = fall(b); place(gran, x, y, lerp(0.25, -0.35, b), smooth(part(t, LAND, LAND + 0.5)), 0.45 * Math.sin(Math.PI * b)) }
        const proud = hold(t, LAND + 0.25, LAND + 0.5, POSE, POSE + 0.3), sorry = hold(t, BURY + 0.05, BURY + 0.25, POSE - 0.3, POSE); gran.kneel(t < LIP ? 0.4 : lerp(ramp(t, LAND - 0.12, LAND + 0.1), 0, ramp(t, BURY + 0.05, BURY + 0.35)), 1); const fly = hold(t, LIP, LIP + 0.2, LAND - 0.1, LAND + 0.1); gran.body.rotation.x = 0.5 * fly; gran.body.rotation.z = 0; gran.g.position.y -= 0.05 * boing(t, LAND, 16, 5)
        gran.arms.forEach((a, n) => { const q = n ? 1 : -1; a.rotation.set(fly * 0.6 - 2.1 * sorry * n, 0, q * (0.4 + 1.1 * fly + 1.0 * proud * (1 - sorry) + 1.7 * pose - (n ? 0.75 * sorry : 0))) }); gran.head.rotation.set(-0.2 * fly, -0.95 * sorry, 0)
      },
    }
  },
})
