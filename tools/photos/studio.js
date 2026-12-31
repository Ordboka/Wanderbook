// Plays a scene to its best moment and takes a photo of it as if it were a model on a table: the story is sharp, the rest is soft.
// Loaded into the running site by shoot.mjs.
import * as T from 'three'
const small = !!window.SMALL, [W, H] = small ? [480, 384] : [1500, 1200], OUT = small ? [480, 384] : [1200, 960]
const noise = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`
const head = `
varying vec2 v; uniform sampler2D col,nor,dep; uniform vec2 px; uniform float near,far; uniform vec2 zone; uniform float seed;
${noise}
float z(vec2 u){float d=texture2D(dep,u).x;return d>=1.?far:near*far/(far-d*(far-near));}
vec3 n(vec2 u){return texture2D(nor,u).xyz*2.-1.;}
/* 0 in the zone where the story is, up to 1 far behind or in front of it. */
float soft(float d){return d>zone.y?clamp((d-zone.y)/zone.y*1.15,0.,1.):clamp((zone.x-d)/zone.x*1.6,0.,1.);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 sat(vec3 c,float k){return mix(vec3(lum(c)),c,k);}
`
// Only the subject is sharp.
const model = `void main(){
    float c=z(v),coc=soft(c);
    vec3 s=vec3(0);float t=0.;
    for(int i=0;i<56;i++){float r=sqrt((float(i)+.5)/56.),a=float(i)*2.39996+h1(v*917.)*1.2;vec2 u=v+vec2(cos(a),sin(a))*r*px*26.*max(coc,.02);
      float d=z(u),k=soft(d);float w=(d<c-.4?k:1.)*(k*26.>=r*26.*coc-3.?1.:.12);vec3 q=texture2D(col,u).rgb;w*=1.+pow(lum(q),6.)*2.;s+=q*w;t+=w;}
    vec3 q=s/t;
    float ao=0.;vec3 m=n(v);if(c<far*.9)for(int i=0;i<20;i++){float a=float(i)*2.39996+h1(v*531.)*6.28,r=(float(i)+1.)/20.;float d=z(v+vec2(cos(a),sin(a))*r*px*42.);float g=c-d;ao+=smoothstep(.03,.25,g)*(1.-smoothstep(.5,1.6,g));}
    q*=1.-.42*ao/20.;
    q=mix(q,q*q*(3.-2.*q),.45); q=sat(q,1.12);
    q=mix(q*vec3(.93,.97,1.08),q*vec3(1.07,1.01,.9),smoothstep(.05,.75,lum(q)));
    float e=distance(v,vec2(.5));q*=1.-.30*smoothstep(.38,.8,e); q+=(h1(v*vec2(1311,977)+seed)-.5)*.035;
    gl_FragColor=vec4(q,1.);}`
const vert = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
let kit
function tools(R) {
  if (kit) return kit
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), scene = new T.Scene().add(quad)
  quad.frustumCulled = false
  const mat = (f, uniforms) => new T.ShaderMaterial({ vertexShader: vert, fragmentShader: f, uniforms, depthTest: false, depthWrite: false, toneMapped: false })
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
  const col = new T.CanvasTexture(canvas); col.colorSpace = T.NoColorSpace; col.generateMipmaps = false; col.minFilter = T.LinearFilter
  const geo = new T.WebGLRenderTarget(W, H, { depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) })
  const alone = new T.WebGLRenderTarget(W, H, { depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }), grid = new T.WebGLRenderTarget(...N, { depthBuffer: false })
  const px = { value: new T.Vector2(1 / W, 1 / H) }
  const u = { col: { value: col }, nor: { value: geo.texture }, dep: { value: geo.depthTexture }, px, near: { value: 0.5 }, far: { value: 260 }, zone: { value: new T.Vector2(9, 11) }, seed: { value: 1 } }
  const photo = mat(head + model, u), measure = mat(head + 'void main(){float d=z(v)/far*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}', u)
  return (kit = { canvas, col, geo, alone, grid, measure, u, photo, run(m, to) { quad.material = m; R.setRenderTarget(to); R.render(scene, cam); R.setRenderTarget(null) } })
}
const box = new T.Box3()
const N = [150, 120], bytes = new Uint8Array(N[0] * N[1] * 4)
/** How far away everything in the picture is, as a small grid from the top left. */
function distances(R, q, cam, target) {
  q.u.dep.value = target.depthTexture; q.u.near.value = cam.near; q.u.far.value = cam.far
  q.run(q.measure, q.grid); R.readRenderTargetPixels(q.grid, 0, 0, ...N, bytes); q.u.dep.value = q.geo.depthTexture
  return (i, j) => { const k = ((N[1] - 1 - j) * N[0] + i) * 4; return ((bytes[k] + bytes[k + 1] / 255) / 255) * cam.far }
}
/** From where to where the picture has to be sharp: all that can be seen of what plays the scene, and whatever is at the points in `sharp` ([from the left, from the top], both 0 to 1). `only` leaves out the first. */
function zone(s, R, q, cam, target, { sharp = [], only }, draw) {
  const grid = (at) => { const d = []; for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) d.push(at(i, j)); return d }
  const all = grid(distances(R, q, cam, q.geo)), seen = []
  if (target && !only) {
    const off = []; for (let o = target; o.parent; o = o.parent) for (const c of o.parent.children) if (c !== o && c.visible) { c.visible = false; off.push(c) }
    R.setRenderTarget(q.alone); R.clear(); draw(s.scene, cam); R.setRenderTarget(null); off.forEach((o) => (o.visible = true))
    grid(distances(R, q, cam, q.alone)).forEach((d, i) => { if (d < cam.far * 0.95 && d < all[i] * 1.004) seen.push(d) })
  }
  seen.sort((a, b) => a - b)
  const part = seen.length / all.length, ends = part > 0.002 ? [seen[Math.floor(seen.length * 0.04)], seen[Math.floor(seen.length * 0.96)]] : []
  for (const [x, y] of sharp) ends.push(all[Math.min(N[1] - 1, Math.floor(y * N[1])) * N[0] + Math.min(N[0] - 1, Math.floor(x * N[0]))])
  if (!ends.length) ends.push(all[Math.floor(N[1] * 0.55) * N[0] + N[0] / 2])
  return { from: Math.min(...ends) * 0.985, to: Math.max(...ends) * 1.02, part: Math.round(part * 1000) / 10 }
}
/** `tweak`: at (second), yaw, pitch, zoom (smaller is closer), dx, dy (part of the picture). */
export const laps = {}
let since = 0
const lap = (n) => { const t = performance.now(); if (n) laps[n] = (laps[n] ?? 0) + Math.round(t - since); since = t }
let posed = '', kept
export function shoot(id, tweak = {}) {
  lap()
  const s = window.wanderbook.stage, w = s.world, R = s.renderer
  R.setAnimationLoop(null)
  const draw = (s.__draw ??= R.render.bind(R)); s.__clock ??= performance.now(); s.snap = () => {}
  Object.assign(s.on, { covered: () => 0, secret() {}, sight() {}, photo() {} })
  const step = (sec) => { R.render = () => s.scene.updateMatrixWorld(); for (let i = 0; i < Math.round(sec / 0.05); i++) s.frame((s.__clock += 50)); R.render = draw; }
  const secret = w.shows.get(id), act = w.acts.get(id), show = (secret ?? act)?.show ?? act, night = show?.when === 'night' || !!tweak.night
  const pose = [id, tweak.at, night].join()
  if (pose !== posed) {
  w.running.splice(0).forEach((r) => r.show.play(0, 0)); s.visit = null; s.reading = null
  s.dark = night; s.night = night ? 1 : 0
  const h = s.home, put = () => ({ yaw: h.yaw, pitch: h.pitch, dist: h.dist, target: h.target.clone() }); s.goal = put(); s.eye = put()
  if (s.shift) { s.shift = 0 } s.margin = 0
  step(0.6)
  secret ? s.play(id) : s.study(id)
  const seconds = show?.seconds ?? 0, at = tweak.at ?? show?.photo ?? seconds * 0.45
  step(Math.max(0.2, seconds ? Math.min(at, seconds - 0.06) : 2.5))
  posed = pose; kept = { ...s.goal, target: s.goal.target.clone() }; lap('play') }
  const g = { ...kept, target: kept.target.clone() }; if (tweak.yaw) g.yaw += tweak.yaw; if (tweak.pitch) g.pitch = tweak.pitch
  s.eye = { ...g, target: g.target.clone() }
  const cam = s.camera, a = (90 - g.pitch) * T.MathUtils.DEG2RAD
  cam.position.setFromSphericalCoords(g.dist, a, g.yaw * T.MathUtils.DEG2RAD).add(g.target); cam.lookAt(g.target); cam.updateMatrixWorld()
  const target = (secret ?? act)?.target, c = new T.Vector3()
  if (tweak.auto) { const f = compose(s, R, draw, cam, target, kept, tweak, show?.look); laps.frame = f; return shoot(id, { ...f, ...tweak, auto: false }) }
  const centre = () => { if (!target) return c.copy(g.target); box.setFromObject(target); return box.isEmpty() ? c.copy(g.target) : box.getCenter(c) }
  cam.clearViewOffset(); cam.aspect = 1.25; cam.updateProjectionMatrix()
  const mid = centre().clone(), p = mid.clone().project(cam), k = 0.56 * 1.1 * (tweak.zoom ?? 1)
  const x = T.MathUtils.clamp((p.x + 1) / 2 - k / 2 + (tweak.dx ?? 0) * k, 0, Math.max(0, 1 - k)), y = T.MathUtils.clamp((1 - p.y) / 2 - k / 2 + (tweak.dy ?? 0) * k, 0, Math.max(0, 1 - k))
  let [X, Y, K] = [x, y, k]
  if (tweak.crop) { const [cx, cy, ck] = tweak.crop; K = ck * (tweak.zoom ?? 1); X = cx - K / 2 + (tweak.dx ?? 0) * K; Y = cy - K / 2 + (tweak.dy ?? 0) * K }
  R.setPixelRatio(1); R.setSize(W, H, false); cam.setViewOffset(W, H, X * W, Y * H, K * W, K * H)
  const q = tools(R), ctx = q.canvas.getContext('2d')
  lap('aim'); draw(s.scene, cam); ctx.drawImage(R.domElement, 0, 0); ctx.getImageData(0, 0, 1, 1); lap('colour'); q.col.needsUpdate = true
  // Shapes and distances.
  const hidden = []
  s.scene.traverseVisible((o) => { const m = [o.material].flat()[0]; if (!m) return; if (!o.isMesh || o.renderOrder === -10 || (m.transparent && m.opacity < 0.7)) hidden.push(o) }); hidden.push(s.clouds)
  const was = hidden.map((o) => o.visible); hidden.forEach((o) => (o.visible = false))
  s.scene.overrideMaterial = new T.MeshNormalMaterial({ side: T.DoubleSide }); R.shadowMap.enabled = false
  const tm = R.toneMapping; R.toneMapping = T.NoToneMapping; R.setRenderTarget(q.geo); R.setClearColor('#8080ff', 1); R.clear(); draw(s.scene, cam); R.setRenderTarget(null)
  const area = zone(s, R, q, cam, target, tweak, draw)
  s.scene.overrideMaterial = null; hidden.forEach((o, i) => (o.visible = was[i])); R.shadowMap.enabled = true
  Object.assign(q.u.near, { value: cam.near }); q.u.far.value = cam.far; q.u.zone.value.set(area.from, area.to); q.u.seed.value = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 97, 7)
  lap('shapes')
  const out = document.createElement('canvas'); [out.width, out.height] = OUT
  const o = out.getContext('2d'); o.imageSmoothingQuality = 'high'
  laps.zone = `${area.from.toFixed(1)}-${area.to.toFixed(1)} ${area.part}%`
  q.run(q.photo, null); o.drawImage(R.domElement, 0, 0, ...OUT); const picture = out.toDataURL('image/webp', 0.86); lap('photo')
  R.toneMapping = tm; cam.clearViewOffset(); cam.updateProjectionMatrix()
  return picture
}

/** The angle from which most of the story can be seen, and the crop around it: { yaw, pitch, crop: [middle x, middle y, size] }. */
function compose(s, R, draw, cam, target, g, tweak, look) {
  const eye = look && target && (look.isObject3D ? look.getWorldPosition(new T.Vector3()) : Array.isArray(look) ? target.localToWorld(new T.Vector3(...look)) : null)
  const q = tools(R), hide = []
  s.scene.traverseVisible((o) => { const m = [o.material].flat()[0]; if (!m) return; if (!o.isMesh || o.renderOrder === -10 || (m.transparent && m.opacity < 0.7)) hide.push(o) }); hide.push(s.clouds)
  const was = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false))
  const small = (q.low ??= [0, 1].map(() => new T.WebGLRenderTarget(...N, { depthTexture: new T.DepthTexture(...N, T.UnsignedIntType) })))
  s.scene.overrideMaterial = (q.plain ??= new T.MeshBasicMaterial({ side: T.DoubleSide })); const sh = R.shadowMap.enabled; R.shadowMap.enabled = false
  const list = (at) => { const d = []; for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) d.push(at(i, j)); return d }
  let best
  for (const pitch of tweak.pitch ? [tweak.pitch] : [16, 22, 30, 40]) for (const yaw of tweak.yaw !== undefined ? [tweak.yaw] : [0, -22, 22]) {
    const a = (90 - pitch) * T.MathUtils.DEG2RAD; cam.position.setFromSphericalCoords(g.dist, a, (g.yaw + yaw) * T.MathUtils.DEG2RAD).add(g.target); cam.lookAt(g.target); cam.updateMatrixWorld(); cam.clearViewOffset(); cam.aspect = 1.25; cam.updateProjectionMatrix()
    R.setRenderTarget(small[0]); R.clear(); draw(s.scene, cam); const all = list(distances(R, q, cam, small[0]))
    let xs = [], ys = [], whole = 0
    if (target) {
      const off = []; for (let o = target; o.parent; o = o.parent) for (const c of o.parent.children) if (c !== o && c.visible) { c.visible = false; off.push(c) }
      R.setRenderTarget(small[1]); R.clear(); draw(s.scene, cam); off.forEach((o) => (o.visible = true))
      list(distances(R, q, cam, small[1])).forEach((d, i) => { if (d >= cam.far * 0.95) return; whole++; if (d < all[i] * 1.006) { xs.push((i % N[0] + 0.5) / N[0]); ys.push((Math.floor(i / N[0]) + 0.5) / N[1]) } })
    }
    xs.sort((a, b) => a - b); ys.sort((a, b) => a - b)
    const n = xs.length, at = (l, p) => l[Math.min(n - 1, Math.floor(n * p))]
    let f
    if (n < 25) f = { crop: [0.5, 0.5, 0.42], score: 0.02 - Math.abs(pitch - 24) / 1e4 - Math.abs(yaw) / 1e4 }
    else {
      const [l, r, t, b] = [at(xs, 0.01), at(xs, 0.99), at(ys, 0.01), at(ys, 0.99)], k = T.MathUtils.clamp(Math.max(r - l, b - t) / 0.7, 0.2, 0.85)
      // Close by something in front is a wall: how much of the crop is nearer than the story?
      const near = small[1] && all.length ? (() => { let m = 0, c = 0; const z = []; for (let i = 0; i < all.length; i++) { const u = (i % N[0]) / N[0], v = Math.floor(i / N[0]) / N[1]; if (Math.abs(u - (l + r) / 2) < k / 2 && Math.abs(v - (t + b) / 2) < k / 2) { c++; z.push(all[i]) } } const lim = g.dist * 0.6; for (const d of z) if (d < lim) m++; return m / Math.max(1, c) })() : 0
      f = { crop: [(l + r) / 2, (t + b) / 2 - 0.02 * k, k], score: (n / whole) * (1 - near) * (1 - Math.abs(pitch - 22) / 90) * (1 - Math.abs(yaw) / 260) * Math.min(1, 0.6 + n / all.length / (k * k)), seen: Math.round(n / whole * 100) }
    }
    // Some shows play beside what they belong to, and say where to look.
    if (eye && (tweak.look || n < 25)) { const p = eye.clone().project(cam), x = (p.x + 1) / 2, y = (1 - p.y) / 2, far = eye.distanceTo(cam.position)
      if (n < 25 || Math.abs(x - f.crop[0]) > f.crop[2] * 0.36 || Math.abs(y - f.crop[1]) > f.crop[2] * 0.36) {
        let clear = 0; for (let j = -8; j <= 8; j += 2) for (let i = -10; i <= 10; i += 2) { const u = Math.round(x * N[0]) + i, v = Math.round(y * N[1]) + j; if (u >= 0 && v >= 0 && u < N[0] && v < N[1] && all[v * N[0] + u] > far * 0.9) clear++ }
        f = { crop: [x, y, 0.4], sharp: [[0.5, 0.5], [0.4, 0.62], [0.6, 0.62]], score: (0.1 + clear / 99) * (1 - Math.abs(pitch - 24) / 90) * (1 - Math.abs(yaw) / 260), seen: 'look ' + clear } } }
    if (!best || f.score > best.score) best = { ...f, pitch, yaw }
  }
  R.setRenderTarget(null); s.scene.overrideMaterial = null; R.shadowMap.enabled = sh; hide.forEach((o, i) => (o.visible = was[i])); lap('compose')
  const { crop, pitch, yaw, seen, sharp } = best; return { ...(sharp && { sharp }), crop: crop.map((x) => +x.toFixed(3)), pitch, yaw, seen }
}
