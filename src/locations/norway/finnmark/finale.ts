import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { dice, hold, hop, lerp, part, ramp, smooth } from '@/engine/ease'
import { arc, bends, spell, type Pen } from '@/engine/letters'
import { show } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { fire } from '../shared'
import { OVAL } from './ground'
import { lavvu } from './shared'

const TAU = Math.PI * 2
/** Letters as a herd would walk them: round where it turns, and never a corner. All 1 high. */
const TRAILS: Record<string, [wide: number, draw: Pen]> = {
  F: [0.56, (p) => [bends(0.14, [0, 0], [0, 1], [0.56, 1]), p([0.1, 0.52], [0.46, 0.52])]],
  I: [0.2, (p) => [p([0.1, 0], [0.1, 1])]],
  N: [0.76, () => [bends(0.07, [0.03, 0], [0.03, 1.16], [0.73, -0.16], [0.73, 1])]],
  M: [0.94, () => [bends(0.06, [0.03, 0], [0.03, 1.2], [0.47, 0.14], [0.91, 1.2], [0.91, 0])]],
  A: [0.76, (p) => [bends(0.07, [0, 0], [0.38, 1.18], [0.76, 0]), p([0.2, 0.32], [0.56, 0.32])]],
  R: [0.62, () => { const p = bends(0.14, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.29, 0.26, 90, -90); bends(0.07, [0.3, 0.48], [0.07, 0.48], [0.62, 0]).curves.forEach((c) => p.curves.push(c)); return [p] }],
  K: [0.66, (p) => [p([0.04, 1], [0.04, 0]), bends(0.07, [0.62, 1], [0.07, 0.46], [0.66, 0])]],
}
/** The herder's camp, clear of the race at Kautokeino. */
const CAMP = { x: -6, z: 14.8 }
/** Where the name lies: flat on the snow, across the whole county. */
const MID = 2.6
const HERE = 1.9, WHIRL = 5.6, WRITE = 8.8, LATE = 12.35, DONE = 15.9, LEAVE = 17.3, END = 19.6

/** One small reindeer for a thousand: about 0.5 long, and faces +x. */
function deerShape() {
  const bits: T.BufferGeometry[] = [], add = (g: T.BufferGeometry, color: string, m: T.Matrix4) => { const c = new T.Color(color), n = g.attributes.position.count; g.deleteAttribute('uv'); g.applyMatrix4(m); g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); bits.push(g.index ? g.toNonIndexed() : g) }
  const at = (x: number, y: number, z: number, a = 1, b = 1, c = 1, rz = 0, rx = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, rz)), new T.Vector3(a, b, c)), ball = () => new T.SphereGeometry(1, 8, 6), box = () => new T.BoxGeometry()
  add(ball(), '#ffffff', at(0, 0.29, 0, 0.19, 0.105, 0.1)); add(ball(), '#fff2dc', at(-0.17, 0.32, 0, 0.055, 0.06, 0.06)); add(box(), '#fff2dc', at(0.17, 0.38, 0, 0.17, 0.08, 0.075, 0.85)); add(ball(), '#ffffff', at(0.26, 0.47, 0, 0.09, 0.05, 0.048))
  for (const s of [-1, 1]) { add(box(), '#d9b98c', at(0.19, 0.58, s * 0.05, 0.022, 0.2, 0.022, 0.5, s * 0.35)); add(box(), '#d9b98c', at(0.17, 0.7, s * 0.1, 0.02, 0.14, 0.02, -0.5, s * 0.2)); add(box(), '#d9b98c', at(0.25, 0.63, s * 0.09, 0.1, 0.018, 0.018, 0.5)); for (const u of [-0.11, 0.11]) add(box(), '#b9a58c', at(u, 0.12, s * 0.05, 0.036, 0.24, 0.036)) }
  return mergeGeometries(bits)!
}
/** Many of the same thing in one draw. They never count as scenery. */
function many(parent: T.Object3D, shape: T.BufferGeometry, material: T.Material, count: number) {
  const mesh = new T.InstancedMesh(shape, material, count)
  mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true
  mesh.frustumCulled = false
  parent.add(mesh)
  return mesh
}

export default defineFinale({
  text: 'Every spring more than 100,000 reindeer leave the high plain for the summer grass by the sea, with their herders behind them, sometimes for a day and a night without sleep. About then the sun is back, too.',
  source: 'https://www.visitnorway.com/typically-norwegian/reindeer/the-great-journey/',

  // Polar night. The herd stands about on the plain and looks for lichen. A herder sings, and they come, from the nearest to the furthest, and whirl. Then everybody runs to the place that is closest, and it is the name. Only the A is not finished: the calves have slept by the tent.
  show({ kit, root, sound, sparks, locate, perform }) {
    const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), name = spell('FINNMARK', { sky: () => V(), facing: () => 0, reach: OVAL.r }, TRAILS), SIZE = 36.5 / name.wide
    // ---------- the ground, from a map that only answers to latitude and longitude ----------
    const o = locate(69.6, 26), a1 = locate(70.6, 26).sub(o), b1 = locate(69.6, 27).sub(o), under = (x: number, z: number) => locate(69.6 + (z - o.z) / a1.z, 26 + (x - o.x) / b1.x).y
    // The page lies as high as the highest hill under a letter, so nothing sticks out of it.
    let PAGE = 1.4; for (let x = -19; x <= 19; x += 0.5) for (let z = MID - 3; z <= MID + 3; z += 0.5) PAGE = Math.min(2.2, Math.max(PAGE, under(x, z) + 0.12))
    const rim = (x: number, z: number) => Math.hypot(x, z / OVAL.squeeze)
    /** The snow: over the hills as they are, and one level field in the middle, like a page. */
    const page = (x: number, z: number) => (1 - ramp(Math.abs(x), 19.6, 22.6)) * (1 - ramp(Math.abs(z - MID), 3.9, 6.6)) * (1 - ramp(rim(x, z), 22.4, 23.7))
    const snow = (x: number, z: number) => { const g = under(x, z), m = page(x, z), low = g > 0.01 ? g + 0.12 + 0.14 * ramp(z, 7, 9) * ramp(x, 2, 4) : -0.25; return Math.max(low, lerp(low, PAGE, m)) }
    const NX = 150, NZ = 124, level = new Float32Array((NX + 1) * (NZ + 1)), pos: number[] = [], index: number[] = [], sx = (i: number) => (i / NX - 0.5) * 48, sz = (j: number) => (j / NZ - 0.5) * 41.4
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { let x = sx(i), z = sz(j); const d = rim(x, z); if (d > 23.85) { x *= 23.85 / d; z *= 23.85 / d } const y = snow(x, z); level[j * (NX + 1) + i] = y; pos.push(x, y, z); if (i < NX && j < NZ && Math.min(rim(sx(i), sz(j)), rim(sx(i + 1), sz(j + 1))) < 24.4) { const k = j * (NX + 1) + i; index.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2) } }
    const foot = (x: number, z: number) => { const u = Math.min(NX - 0.01, Math.max(0, (x / 48 + 0.5) * NX)), v = Math.min(NZ - 0.01, Math.max(0, (z / 41.4 + 0.5) * NZ)), i = Math.floor(u), j = Math.floor(v), k = j * (NX + 1) + i, a = u - i, b = v - j; return Math.max(0, lerp(lerp(level[k], level[k + 1], a), lerp(level[k + NX + 1], level[k + NX + 2], a), b)) }
    const clock = { t: { value: 0 }, fall: { value: 0 }, melt: { value: 0 }, dawn: { value: 0 } }, NOISE = 'float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}float cl(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i+99.),h2(i+vec2(100.,99.)),f.x),mix(h2(i+vec2(99.,100.)),h2(i+100.),f.x),f.y);}'
    // The first sun comes low from the south, so it runs up the map: `day` is how much of it a spot has had.
    const DAWN = 'float day(vec2 p){return smoothstep(0.,5.,dawn*46.-(24.-p.y)+1.6*sin(p.x*.35)+p.x*.12);}'
    const sheet = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(index); sheet.computeVertexNormals()
    show(root, new T.Mesh(sheet, new T.ShaderMaterial({ uniforms: clock, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p,n;uniform float t,fall,melt,dawn;${NOISE}${DAWN}
      void main(){float c=cl(p.xz*.55)*.6+cl(p.xz*1.7)*.4;
        if(c>fall*1.25-.05||p.y<-.02||melt*52.-(26.-p.z)+3.*c>0.)discard;
        vec3 m=normalize(n);float d=day(p.xz),side=clamp(m.z*1.5+.28,0.,1.),up=clamp(m.y,0.,1.);
        vec3 night=mix(vec3(.14,.2,.42),vec3(.36,.47,.76),up)*(.9+.16*c),sun=mix(vec3(.62,.66,.9),mix(vec3(1.,.8,.62),vec3(1.,.955,.9),smoothstep(0.,.9,d)),clamp(up*.8+side*.6,0.,1.))*(.95+.07*c);
        vec3 col=mix(night,sun,d);col+=vec3(1.,.55,.25)*exp(-pow((d-.35)*4.,2.))*.28*step(.001,d);
        col+=smoothstep(.985,1.,h2(floor(p.xz*22.)))*(.25+.75*sin(t*3.+h2(floor(p.xz*22.)+7.)*40.))*.22;
        gl_FragColor=vec4(col,1.);}` })))

    // ---------- the trails in the snow ----------
    const strokes = name.strokes.map((s, i) => {
      const N = 160, xs = new Float32Array(N + 1), zs = new Float32Array(N + 1); for (let k = 0; k <= N; k++) { const p = s.at(k / N); xs[k] = p.x * SIZE; zs[k] = MID - p.y * SIZE }
      const bar = s.letter === 5 && s.long < 0.5, long = s.long * SIZE
      return { i, long, bar, letter: s.letter, at: (k: number, out: T.Vector3) => { const u = Math.min(N - 0.001, Math.max(0, k * N)), q = Math.floor(u); return out.set(lerp(xs[q], xs[q + 1], u - q), 0, lerp(zs[q], zs[q + 1], u - q)) }, way: (k: number) => { const w = s.way(Math.min(1, Math.max(0, k))); return V(w.x, 0, -w.y) } }
    }), HALF = 0.56
    { const P: number[] = [], U: number[] = [], S: number[] = [], L: number[] = [], B: number[] = [], I: number[] = [], p = V()
      for (const s of strokes) { const n = Math.ceil((s.long + 2 * HALF) / 0.08), first = U.length; for (let j = 0; j <= n; j++) { const d = -HALF + (j / n) * (s.long + 2 * HALF), k = Math.min(1, Math.max(0, d / s.long)), w = s.way(k), over = d - k * s.long; s.at(k, p); for (const e of [-1, 1]) { P.push(p.x + w.x * over - w.z * e * HALF, PAGE + 0.03, p.z + w.z * over + w.x * e * HALF); U.push(e); S.push(d); L.push(s.long); B.push(s.bar ? DONE - 1.1 : WRITE + 2.1 + 0.9 * dice(s.i, Math.floor(d / 0.9))) } if (j < n) { const q = first + j * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } } }
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('u', new T.Float32BufferAttribute(U, 1)).setAttribute('s', new T.Float32BufferAttribute(S, 1)).setAttribute('len', new T.Float32BufferAttribute(L, 1)).setAttribute('born', new T.Float32BufferAttribute(B, 1)).setIndex(I)
      show(root, new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock, vertexShader: 'attribute float u,s,len,born;varying float a,b,l,c;varying vec2 p;void main(){a=u;b=s;l=len;c=born;p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float a,b,l,c;varying vec2 p;uniform float t,dawn,melt;${NOISE}${DAWN}
        void main(){float past=max(max(-b,b-l),0.)/${HALF.toFixed(2)},d=length(vec2(a,past))+.13*(cl(p*4.)-.5),on=(1.-smoothstep(.84,.94,d))*smoothstep(0.,1.3,t-c);if(on<.01||melt*52.-(26.-p.y)>0.)discard;
          float tread=.8+.4*cl(p*7.);vec3 col=mix(vec3(.12,.17,.36),vec3(.47,.55,.79),day(p))*tread;gl_FragColor=vec4(col,on*.96);}` })), 1) }

    // ---------- the herd ----------
    // They really run: nobody is ever put anywhere. Everybody has a place to go to, a top speed, and only so much strength to turn and to stop, and keeps clear of the others. It is worked out once, 20 times a second.
    interface Deer { id: number; calf: boolean; size: number; r: number; go: number; off: number; home: T.Vector3; spot: T.Vector3; look: number }
    const herd: Deer[] = [], places: { spot: T.Vector3; look: number }[] = [], q = V(), q2 = V(), from = V(CAMP.x, 0, CAMP.z)
    for (const s of strokes) {
      const rows = s.bar ? 7 : Math.max(5, Math.round(s.long / 0.42))
      for (let j = 0; j < rows; j++) for (let lane = 0; lane < 3; lane++) {
        const id = herd.length, k = s.bar ? lerp(0.08, 0.92, j / (rows - 1)) : Math.min(1, Math.max(0, (j + 0.5 + 0.55 * (dice(id) - 0.5)) / rows)), side = (lane - 1) * 0.33 + 0.09 * (dice(id, 2) - 0.5), w = s.way(k), spot = s.at(k, V()).add(V(-w.z * side, 0, w.x * side)), look = Math.atan2(-w.z, w.x) + 0.5 * (dice(id, 13) - 0.5), home = V()
        if (s.bar) home.set(CAMP.x + 1.5 + 2.1 * dice(id, 7), 0, CAMP.z - 1.7 + 1.5 * dice(id, 8))
        else { places.push({ spot, look }); for (let n = 0; n < 40; n++) { home.set(-19.5 + 39 * dice(id, 20 + n), 0, -2 + 19 * dice(id, 70 + n)); if (foot(home.x, home.z) > 0.3 && rim(home.x, home.z) < 21 && home.distanceTo(from) > 3.6) break } }
        herd.push({ id, calf: s.bar, size: s.bar ? 0.72 : 0.94 + 0.24 * dice(id, 3), r: 1.6 + 7.6 * Math.sqrt(dice(id, 4)), go: s.bar ? LATE + 0.5 * dice(id, 6) : HERE + home.distanceTo(from) * 0.085 + 0.3 * dice(id, 6), off: LEAVE + 0.1 + (spot.z - MID + 3) * 0.07 + 0.25 * dice(id, 11), home, spot, look })
      }
    }
    // The very last calf runs right through the letter, and has to come back.
    const clown = herd.filter((d) => d.calf).at(-1)!, HZ = 20, STEPS = Math.ceil(END * HZ) + 2, N = herd.length, run = new Float32Array(STEPS * N * 4)
    {
      const x = new Float32Array(N), z = new Float32Array(N), vx = new Float32Array(N), vz = new Float32Array(N), yaw = new Float32Array(N), far = new Float32Array(N), CELL = 0.6, W = 96, first = new Int32Array(W * W), next = new Int32Array(N), cell = (a: number) => Math.min(W - 2, Math.max(1, Math.floor(a / CELL) + W / 2)), dt = 1 / HZ
      herd.forEach((d, i) => { x[i] = d.home.x; z[i] = d.home.z; yaw[i] = dice(i, 15) * TAU })
      for (let n = 0; n < STEPS; n++) {
        const t = n * dt
        // Now everybody picks a place: whoever is furthest to the left takes the F, and so on, and within a letter the same from the back to the front.
        if (n === Math.round(WRITE * HZ)) { const all = herd.filter((d) => !d.calf).sort((a, b) => x[a.id] - x[b.id]); places.sort((a, b) => a.spot.x - b.spot.x); for (let a = 0; a < all.length; a += 24) { const some = all.slice(a, a + 24).sort((b, c) => z[b.id] - z[c.id]); places.slice(a, a + 24).sort((b, c) => b.spot.z - c.spot.z).forEach((p, k) => { some[k].spot = p.spot; some[k].look = p.look }) } }
        first.fill(-1); for (let i = 0; i < N; i++) { const c = cell(z[i]) * W + cell(x[i]); next[i] = first[c]; first[c] = i }
        for (let i = 0; i < N; i++) {
          const d = herd[i], last = d.calf || t > WRITE + 0.7 * dice(i, 16); let wx = 0, wz = 0, room = 1, turn = 5
          if (t > d.off) { wx = 0.5 * (dice(i, 12) - 0.5); wz = -6.6 }
          else if (t < d.go) { const step = Math.sin(t * 0.8 + i * 2.1); if (step > 0.55) { wx = 0.35 * Math.cos(yaw[i]); wz = -0.35 * Math.sin(yaw[i]) } }
          else if (last) { let a = d.spot.x - x[i], b = d.spot.z - z[i]; if (d === clown && t < DONE - 0.75) a += 3; const l = Math.hypot(a, b), v = Math.min(d.calf ? 5.8 : 5.6, Math.sqrt(9 * l), l * 5); if (l > 0.01) { wx = (a / l) * v; wz = (b / l) * v } room = Math.min(1, l / 2.2); turn = 7 }
          else { const u = x[i] / 1.15, v = (z[i] - MID) / 0.66, w = Math.atan2(v, u) - 0.4, a = Math.cos(w) * d.r * 1.15 - x[i], b = MID + Math.sin(w) * d.r * 0.66 - z[i], l = Math.hypot(a, b) || 1, v2 = 3.4 + 1.5 * Math.min(1, l / 6) + 0.5 * dice(i, 17); wx = (a / l) * v2; wz = (b / l) * v2 }
          if (!d.calf && t < WRITE) { const a = x[i] - CAMP.x + 0.4, b = z[i] - CAMP.z, l = Math.hypot(a, b); if (l < 3.6 && l > 0) { const f = (5 * (3.6 - l)) / l; wx += a * f; wz += b * f } }
          const cx = cell(x[i]), cz = cell(z[i]); if (t > d.go) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let j = first[(cz + b) * W + cx + a]; j >= 0; j = next[j]) if (j !== i) { const ex = x[i] - x[j], ez = z[i] - z[j], l = Math.hypot(ex, ez); if (l < 0.55 && l > 1e-4) { const f = (5 * room * (0.55 - l)) / l; wx += ex * f; wz += ez * f } }
          let ax = wx - vx[i], az = wz - vz[i]; const l = Math.hypot(ax, az), most = (t < d.go ? 2 : 13) * dt; if (l > most) { ax *= most / l; az *= most / l } vx[i] += ax; vz[i] += az; x[i] += vx[i] * dt; z[i] += vz[i] * dt
          const v = Math.hypot(vx[i], vz[i]), to = v > 0.5 ? Math.atan2(-vz[i], vx[i]) : last && t > d.go ? d.look : yaw[i]; let by = (to - yaw[i]) % TAU; if (by > Math.PI) by -= TAU; else if (by < -Math.PI) by += TAU; yaw[i] += Math.max(-turn * dt, Math.min(turn * dt, by * 0.4)); far[i] += v * dt
          run.set([x[i], z[i], yaw[i], far[i]], (n * N + i) * 4)
        }
      }
    }
    /** Where number i is at second t, which way it looks (y), and how far it has run (w). */
    const place = (i: number, t: number, out: T.Vector4) => { const n = Math.min(STEPS - 1.001, Math.max(0, t * HZ)), a = Math.floor(n), k = n - a, g = (o: number) => { const u = (a * N + i) * 4 + o; return lerp(run[u], run[u + N * 4], k) }; return out.set(g(0), g(2), g(1), g(3)) }
    const coats = ['#8a6248', '#6f4d3a', '#a98866', '#5d4336', '#d8c6ad'].map((c) => new T.Color(c)), gait = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2), hide = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), body = deerShape(), deer = many(root, body, hide, N); body.setAttribute('gait', gait); gait.setUsage(T.DynamicDrawUsage)
    // Legs that run: the front ones and the back ones in turn, and never quite side by side.
    hide.onBeforeCompile = (o) => { o.vertexShader = o.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 gait;').replace('#include <begin_vertex>', '#include <begin_vertex>\nif(position.y<.25&&abs(position.z)>.02){float w=gait.x+(position.x>0.?0.:2.6)+(position.z>0.?0.:.7),l=.25-position.y;transformed.x+=l*gait.y*sin(w)*.95;transformed.y+=l*gait.y*max(0.,cos(w))*.35;}') }; hide.customProgramCacheKey = () => 'reindeer'
    herd.forEach((d, i) => deer.setColorAt(i, coats[d.calf ? i % 3 ? 0 : 1 : Math.floor(dice(i, 9) ** 1.4 * 5)])); deer.castShadow = false
    // Low sun, long shadows.
    const shades = many(root, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: clock, vertexShader: 'varying vec2 v;varying vec2 p;void main(){v=uv;vec4 w=instanceMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*modelViewMatrix*w;}', fragmentShader: `varying vec2 v;varying vec2 p;uniform float dawn;${DAWN}void main(){float a=(1.-smoothstep(.25,.5,abs(v.x-.5)))*pow(1.-v.y,.7)*smoothstep(0.,.06,v.y);gl_FragColor=vec4(.2,.26,.5,a*mix(.3,.42,day(p)));}` }), herd.length); shades.renderOrder = 2

    // ---------- the herder ----------
    const camp = kit.live(root, CAMP.x, 0, CAMP.z), cy = foot(CAMP.x, CAMP.z); camp.position.y = cy; lavvu(kit, camp, -1.35, 0, -0.75, 2.1); const glow = kit.live(camp, -1.35, 0.35, -0.6); kit.halo(glow, '#ffb060', 2.4, 0, 0, 0, { always: true, strength: 0.4 })
    const flame = fire(kit, camp, 0.5, 0, 0.25, 0.75, 0.8); for (let i = 0; i < 4; i++) kit.rod(camp, '#5a4030', [0.5 + Math.cos(i * 1.6) * 0.25, 0.02, 0.25 + Math.sin(i * 1.6) * 0.25], [0.5, 0.16, 0.25], 0.03)
    const look = { coat: '#2451a0', trousers: '#5a4638', hat: '#c8372d', size: 1.75 }, singer = kit.person(camp, -0.35, 0, 0.45, { ...look, turn: 0.25 }), bands = (p: typeof singer) => { kit.disk(p.g, '#c8372d', 0.118, 0.03, 0, 0.14, 0, 0.114, 14); kit.disk(p.g, '#ffd24a', 0.12, 0.012, 0, 0.17, 0, 0.116, 14); kit.ring(p.g, '#c8372d', 0.066, 0.022, 0, 0.335, 0).rotation.x = Math.PI / 2 }, mouth = kit.live(singer.head, 0, 0.032, 0.078); bands(singer); kit.ball(mouth, '#6b2430', 0.02, 0, 0, 0, 0.022, 0.012); kit.ball(camp, '#b99b78', 0.42, -0.35, 0.02, 0.42, 0.04, 0.32)
    const sled = kit.live(root), rider = kit.person(sled, -0.12, 0.3, 0, { ...look, size: 1.6, turn: Math.PI / 2 }); bands(rider); kit.box(sled, '#ffc93c', 0.62, 0.16, 0.3, 0.32, 0.12, 0); kit.box(sled, '#22242e', 0.75, 0.13, 0.26, -0.28, 0.12, 0); kit.box(sled, '#33405a', 0.03, 0.2, 0.28, 0.38, 0.27, 0); kit.box(sled, '#22242e', 0.8, 0.1, 0.2, -0.2, 0.01, 0); for (const s of [-1, 1]) kit.box(sled, '#c8372d', 0.62, 0.035, 0.09, 0.38, 0, s * 0.2); rider.legL.rotation.x = rider.legR.rotation.x = -1.3; kit.halo(sled, '#fff2c8', 1.5, 0.75, 0.22, 0, { always: true, strength: 0.6 })
    const bar = strokes.find((s) => s.bar)!, below = bar.at(0.5, V()).clone(), chase = new T.CatmullRomCurve3([V(CAMP.x + 3.8, 0, CAMP.z + 1.1), V(-0.6, 0, 13.8), V(1.5, 0, 10.4), V(below.x - 0.4, 0, below.z + 4.6)])

    // ---------- the song ----------
    // Made for this. It goes round and round, like the herd, and slides up into its notes.
    const B = 0.46, hz = (n: number) => 440 * 2 ** ((n - 69) / 12), sing = (at: number, n: number, beats: number, loud = 1): Cue => [at, () => { sound.glide(hz(n - 3), hz(n), { dur: 0.13, vol: 0.05 * loud, type: 'triangle' }); sound.note(n, { voice: 'organ', dur: beats * B * 1.02, vol: 0.085 * loud, delay: 0.09 }); sound.glide(hz(n) * 1.004, hz(n) * 0.997, { dur: beats * B, vol: 0.05 * loud, delay: 0.09, type: 'sawtooth' }) }]
    const round: [number, number][] = [[57, 1], [57, 0.5], [60, 0.5], [62, 1], [60, 0.5], [57, 0.5], [55, 1], [57, 1]], verse = (from: number, up: number, loud: number) => { let at = from; return round.map(([n, b]) => { const c = sing(at, n + up, b, loud); at += b * B; return c }) }, ROUND = 6 * B
    const V0 = 0.35, verses = [0, 1, 2, 3, 4].flatMap((i) => verse(V0 + i * ROUND, 0, i ? 0.95 : 1))
    const hooves = Array.from({ length: Math.floor((DONE - 2.2) / (B / 4)) }, (_, i): Cue => { const at = V0 + 4 * B + (i * B) / 4, k = hold(at, 2.4, 7, 11.8, 12.6); return [at, () => { if (k > 0.03) { sound.note(31 + (i % 4 ? (i % 2) * 3 : 0), { voice: 'wood', dur: 0.09, vol: k * (i % 4 ? 0.1 : 0.24) }); if (i % 2) sound.hiss({ from: 260, to: 180, dur: 0.09, vol: 0.06 * k }) } }] })
    const at = new T.Vector4(), at2 = new T.Vector4(), q3 = new T.Quaternion(), m = new T.Matrix4(), one = V(1, 1, 1), up = V(0, 1, 0), e = new T.Euler(), target: [number, number, number] = [camp.position.x + 0.2, cy + 0.75, camp.position.z], field: [number, number, number] = [0, PAGE, MID + 0.2]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 300, to: 700, dur: 3.5, vol: 0.09 })], ...verses.filter(([at]) => at < 12.2), ...hooves,
        // Everybody has stopped. A gap, a cowbell, small feet, and somebody whistles.
        [LATE - 0.4, () => { sound.note(88, { voice: 'bell', dur: 0.4, vol: 0.05 }) }], [LATE - 0.1, () => { sound.glide(1100, 2100, { dur: 0.22, vol: 0.09 }); sound.glide(2100, 1500, { dur: 0.3, vol: 0.09, delay: 0.24 }) }], [LATE + 0.6, () => sound.glide(70, 120, { dur: 2.6, vol: 0.05, type: 'sawtooth' })],
        ...Array.from({ length: 28 }, (_, i): Cue => [LATE + 0.4 + i * 0.1, () => sound.note(64 + (i % 3) * 2, { voice: 'wood', dur: 0.05, vol: 0.08 })]), [15.35, () => sound.glide(900, 420, { dur: 0.25, vol: 0.07, type: 'triangle' })],
        [DONE, () => { perform('divorce', 'plane', 'trolls', 'whales', 'silver', 'vidda', 'kautokeino', 'berlevag', 'kinnarodden', 'tana'); for (const [n, v] of [[33, 0.13], [45, 0.09], [52, 0.07], [57, 0.07], [61, 0.06], [64, 0.06], [69, 0.05]]) sound.note(n, { voice: 'organ', dur: 2.6, vol: v }); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.35 }) }],
        ...([[69, 0.5], [69, 0.5], [73, 0.5], [76, 1], [73, 0.5], [76, 0.5], [81, 2.4]] as const).reduce<{ at: number; list: Cue[] }>((s, [n, b]) => { s.list.push(sing(s.at, n, b, 0.75)); s.at += b * B * 0.8; return s }, { at: DONE + 0.12, list: [] }).list,
        ...Array.from({ length: 22 }, (_, i): Cue => [LEAVE + 0.1 + i * 0.075, () => sound.note(i % 2 ? 34 : 31, { voice: 'wood', dur: 0.08, vol: 0.13 * (1 - i / 24) })]),
      ],
      shots: [{ at: 0, turn: -8, pitch: 11, near: 0.19, target }, { at: 2.5, turn: -5, pitch: 15, near: 0.24, target }, { at: 6.3, turn: 0, pitch: 50, near: 0.78, target: field }, { at: 9.6, turn: 0, pitch: 66, near: 0.92, target: field }, { at: LEAVE - 0.4, turn: 0, pitch: 64, near: 0.88, target: field }, { at: END, turn: 0, pitch: 50, near: 1, target: field }],
      light: (t) => ({ night: 0.8 * ramp(t, 0, 1.2) * (1 - ramp(t, 10.6, 15.6)), sky: t < 11 ? ['#101a44', '#5a5590'] : ['#7d96cc', '#ffcfa6'], sun: '#ffbe85', much: t < 11 ? 0.75 * hold(t, 0, 1.5, 9.6, 11) : 0.9 * hold(t, 11, 15, END - 1, END) }),
      play(t) {
        clock.t.value = t; clock.fall.value = ramp(t, 0, 1.3); clock.dawn.value = part(t, 11.4, 16.2); clock.melt.value = ramp(t, LEAVE + 0.15, END - 0.1) * 1.06
        const beat = (t - V0) / B
        herd.forEach((d, i) => {
          place(i, t, at); place(i, t + 0.05, at2); const v = (at2.w - at.w) / 0.05, fast = Math.min(1, v / 3), a = at.y + 0.12 * Math.sin(t * 1.1 + i) * (1 - fast), beat2 = at.w * 4.2 + i; q.set(at.x, 0, at.z)
          const ready = ramp(t, 0, 0.5), gone = (1 - ramp(-q.z, 10.5, 13.5)) * (1 - ramp(t, END - 0.35, END - 0.02)), big = d.size * Math.max(0.001, ready * gone), sea = foot(q.x, q.z)
          // At the last chord the whole name jumps, from left to right.
          const joy = 0.42 * hop(t, DONE + 0.05 + (q.x + 18) * 0.012, DONE + 0.5 + (q.x + 18) * 0.012), y = sea + 0.02 + 0.07 * fast * (1 + Math.sin(beat2)) + joy; gait.setXY(i, beat2, Math.max(fast, Math.min(1, joy * 3)))
          deer.setMatrixAt(i, m.compose(q.setY(y), q3.setFromEuler(e.set(0, a, fast * 0.13 * Math.cos(beat2) - (t < d.go ? 0.1 + 0.06 * Math.sin(t * 2 + i) : 0), 'YXZ')), one.setScalar(big)))
          const day = part(t, 12, 16), long = lerp(0.35, 1.05, day) * big; shades.setMatrixAt(i, m.compose(q.setY(sea + 0.045), q3.setFromAxisAngle(up, 0.12), one.set(0.36 * big, 1, Math.max(0.001, long))))
        })
        gait.needsUpdate = deer.instanceMatrix.needsUpdate = shades.instanceMatrix.needsUpdate = true
        flame.grow(hold(t, 0, 0.5, LEAVE, LEAVE + 0.6), t); camp.visible = t < END - 0.6; camp.scale.setScalar(Math.max(0.01, 1 - ramp(t, LEAVE + 0.2, LEAVE + 0.8)))
        singer.g.position.y = -0.24 + 0.02 * Math.sin(beat * TAU); singer.legL.rotation.x = singer.legR.rotation.x = -1.45; singer.g.rotation.set(0.05 * Math.sin(beat * Math.PI), 0.25, 0.07 * Math.sin(beat * Math.PI)); singer.head.rotation.x = -0.18 - 0.1 * Math.sin(beat * Math.PI * 0.5); singer.armR.rotation.x = -0.9 + 0.35 * Math.sin(beat * TAU); singer.armL.rotation.x = -0.6; mouth.scale.setScalar(t < 12.3 ? 0.6 + 0.9 * Math.abs(Math.sin(beat * Math.PI)) : 0.5)
        const c = part(t, LATE + 0.6, DONE - 0.3), k = smooth(c); chase.getPointAt(k, q); chase.getTangentAt(Math.min(0.999, k), q2); const gone2 = Math.max(0, t - LEAVE - 0.5), off = Math.min(gone2 * 6, 4 * gone2 * gone2); sled.position.set(q.x, foot(q.x, q.z - off) + 0.03 + 0.03 * Math.sin(t * 31) * (1 - c), q.z - off); sled.rotation.y = Math.atan2(-q2.z, q2.x); sled.scale.setScalar(1.25 * Math.max(0.01, ramp(t, 0, 0.5) * (1 - ramp(t, END - 0.35, END - 0.02))))
        rider.armR.rotation.x = -1.3 - 1.5 * hold(t, DONE, DONE + 0.3, LEAVE - 0.3, LEAVE); rider.armL.rotation.x = -1.3 - 1.5 * hold(t, DONE, DONE + 0.3, LEAVE - 0.3, LEAVE); rider.armR.rotation.z = 0.4 * Math.sin(t * 9) * hold(t, DONE, DONE + 0.3, LEAVE - 0.3, LEAVE)
        if (t > WHIRL && t < 13 && Math.floor(t * 7) !== Math.floor((t - 0.017) * 7)) { const d = herd[Math.floor(dice(Math.floor(t * 7)) * herd.length)]; place(d.id, t, at); if (!d.calf) sparks.burst([at.x, foot(at.x, at.z) + 0.1, at.z], { n: 5, colors: ['#dfe9fb', '#b9c9ee'], up: 0.7, speed: 0.7, size: 0.06 }) }
      },
    }
  },
})
