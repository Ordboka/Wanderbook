// Light to make shows with: dust, curtains, glowing letters, and their reflection in the water.
import * as T from 'three'
import type { spell } from './letters'
import type { Stagehand } from './party'

export type Tint = readonly [r: number, g: number, b: number]
/** Colours from left (0) to right (1). */
export type Bands = [at: number, tint: Tint][]
export const ICE: Tint = [0.72, 0.93, 1], GOLD: Tint = [1, 0.76, 0.4]
export const blend = (a: Tint, b: Tint, k: number): Tint => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
/** The colour at `k`. */
export function along(bands: Bands, k: number) {
  const i = bands.findIndex(([at]) => k <= at), at = i < 0 ? bands.length - 1 : Math.max(1, i), [a, from] = bands[at - 1], [b, to] = bands[at]
  return blend(from, to, Math.min(1, Math.max(0, (k - a) / (b - a))))
}

/** The sky as the audience sees it, as a place to put things: x -1..1, y 0..1, and depth towards the audience. Call `aim` first: the camera moves. */
export function heaven({ sky, facing, reach }: Pick<Stagehand, 'sky' | 'facing' | 'reach'>) {
  const a = new T.Vector3(), wide = new T.Vector3(), tall = new T.Vector3(), front = new T.Vector3()
  return {
    wide, tall, front,
    aim() { a.copy(sky(-1, 0)); wide.copy(sky(1, 0)).sub(a); tall.copy(sky(-1, 1)).sub(a); front.set(Math.sin(facing()), 0, Math.cos(facing())); return this },
    put(x: number, y: number, depth = 0, out = new T.Vector3()) { return out.copy(a).addScaledVector(wide, (x + 1) / 2).addScaledVector(tall, y).addScaledVector(front, depth * reach) },
  }
}

export const NOISE = `
  float hash(float n){return fract(sin(n)*43758.5453);}
  float hash2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
  float wave(float x){float i=floor(x),f=fract(x);return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
  float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}`
const light = (uniforms: Record<string, T.IUniform>, vertexShader: string, fragmentShader: string) =>
  new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms, vertexShader, fragmentShader: NOISE + fragmentShader })
/** Puts a light in the show. It never hides, and is not in the way of anything. */
export function show<M extends T.Object3D>(parent: T.Object3D, mesh: M, order = 0) {
  mesh.userData.keep = mesh.userData.ghost = true
  mesh.frustumCulled = false
  mesh.renderOrder = order
  parent.add(mesh)
  return mesh
}

/** The light of the sky on the water around the island. */
export function mirror(parent: T.Object3D, r = 21.6) {
  const uniforms = { time: { value: 0 }, power: { value: 0 }, color: { value: new T.Color(0.2, 1, 0.55) }, front: { value: new T.Vector2(0, 1) } }
  const mesh = show(parent, new T.Mesh(new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2), light(uniforms, 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `
    varying vec2 p;uniform float time,power;uniform vec3 color;uniform vec2 front;
    void main(){
      float a=dot(p,vec2(front.y,-front.x)),b=dot(p,front);
      float n=cloud(vec2(a*1.1+.4*sin(b*2.+time),b*.16+time*.12)),glint=cloud(vec2(a*2.2,b*7.-time*1.3));
      gl_FragColor=vec4(mix(color,vec3(1.),.12)*n*n*(.25+1.1*glint*glint),power*(1.-smoothstep(.93,1.,length(p)/${r.toFixed(1)})));
    }`)))
  mesh.position.y = 0.035
  return uniforms
}

/** Points of light. Say where all of them are, every time. */
export function dust(parent: T.Object3D, n: number) {
  const make = (size: number) => new T.BufferAttribute(new Float32Array(n * size), size).setUsage(T.DynamicDrawUsage), at = make(3), hue = make(3), big = make(1), px = { value: 600 }, power = { value: 1 }
  const mesh = show(parent, new T.Points(new T.BufferGeometry().setAttribute('position', at).setAttribute('hue', hue).setAttribute('big', big), light({ px, power },
    'attribute vec3 hue;attribute float big;uniform float px;varying vec3 c;void main(){vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;float s=big*px*projectionMatrix[1][1]/-e.z;gl_PointSize=clamp(s,1.6,90.);c=hue*min(1.,s/1.6);}',
    'uniform float power;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.,a=exp(-d*d*4.5)*(1.-smoothstep(.75,1.,d));gl_FragColor=vec4(c+dot(c,vec3(.33))*exp(-d*d*22.),a*power);}')), 3)
  const size = new T.Vector2()
  mesh.onBeforeRender = (r) => { px.value = r.getDrawingBufferSize(size).y / 2 }
  return {
    n, power,
    put(i: number, p: T.Vector3, s: number, [r, g, b]: Tint, k = 1) { at.setXYZ(i, p.x, p.y, p.z); hue.setXYZ(i, r * k, g * k, b * k); big.setX(i, k > 0.002 ? s : 0) },
    send() { at.needsUpdate = hue.needsUpdate = big.needsUpdate = true },
  }
}

/** A curtain of `parts` parts with `n` columns each, that hang together without a seam until somebody pulls them apart. Each column has a place, a height, a colour and a brightness. As a `line` it is a glowing stroke, brightest halfway up. */
export function veil(parent: T.Object3D, parts: number, n: number, line = false) {
  const all = parts * (n + 1), make = (size: number) => new T.BufferAttribute(new Float32Array(all * 2 * size), size).setUsage(T.DynamicDrawUsage), at = make(3), hue = make(4), uv: number[] = [], ix: number[] = [], time = { value: 0 }
  for (let i = 0; i < all; i++) { const x = i - Math.floor(i / (n + 1)); uv.push(x, 0, x, 1); if (i % (n + 1) < n) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3) }
  show(parent, new T.Mesh(new T.BufferGeometry().setAttribute('position', at).setAttribute('hue', hue).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(ix), light({ time },
    'attribute vec4 hue;varying vec2 v;varying vec4 c;void main(){v=uv;c=hue;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    line ? 'varying vec2 v;varying vec4 c;void main(){float d=v.y*2.-1.,a=exp(-d*d*9.)*(1.-smoothstep(.8,1.,abs(d)));gl_FragColor=vec4(mix(c.rgb,vec3(.92,1.,.97),a*.8),a*c.a);}'
      : `varying vec2 v;varying vec4 c;uniform float time;void main(){
      float rays=.45+.4*wave(v.x*.55+time*.7)+.35*wave(v.x*1.7-time*1.1),up=smoothstep(0.,.05,v.y)*pow(1.-v.y,1.8);
      gl_FragColor=vec4(mix(c.rgb,vec3(.5,.3,1.),smoothstep(.2,.85,v.y))+vec3(.35)*exp(-v.y*16.),up*rays*c.a);}`)))
  return {
    all, time,
    put(i: number, low: T.Vector3, high: T.Vector3, [r, g, b]: Tint, k: number) { at.setXYZ(i * 2, low.x, low.y, low.z); at.setXYZ(i * 2 + 1, high.x, high.y, high.z); hue.setXYZW(i * 2, r, g, b, k); hue.setXYZW(i * 2 + 1, r, g, b, k) },
    send() { at.needsUpdate = hue.needsUpdate = true },
  }
}

type Word = ReturnType<typeof spell>
/** The name as a picture for shaders: how close every spot is to the middle of a stroke, from 0 to 1. It reaches from -X to X and from -Y to Y, in letters. */
export function ink(name: Word) {
  const W = 512, H = 144, X = name.wide / 2 + 0.35, Y = 0.8, data = new Uint8Array(W * H), pens = name.strokes.flatMap((s) => { const n = Math.ceil(s.long / 0.02); return Array.from({ length: n + 1 }, (_, i) => s.at(i / n)) })
  // How close every spot is to the nearest stroke. Only looks around the pen.
  const near = new Float32Array(W * H).fill(9), R = 14
  for (const p of pens) {
    const cx = ((p.x + X) / (2 * X)) * W, cy = ((p.y + Y) / (2 * Y)) * H
    for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(H, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(W, cx + R); x++) near[y * W + x] = Math.min(near[y * W + x], Math.hypot(((x + 0.5) / W) * 2 * X - X - p.x, ((y + 0.5) / H) * 2 * Y - Y - p.y))
  }
  near.forEach((d, i) => { data[i] = 255 * Math.exp(-((d / 0.055) ** 2)) })
  const tex = new T.DataTexture(data, W, H, T.RedFormat)
  tex.minFilter = tex.magFilter = T.LinearFilter
  tex.unpackAlignment = 1
  tex.needsUpdate = true
  return { tex, X, Y }
}

/** Where a picture of the name hangs, from `bottom` to `top`, as wide as the ink. */
export function page(name: Word, X: number, bottom: number, top: number) {
  const at = new T.BufferAttribute(new Float32Array(12), 3), to = new T.Vector3(), corners = [[-X, bottom], [X, bottom], [X, top], [-X, top]]
  return {
    shape: new T.BufferGeometry().setAttribute('position', at).setAttribute('spot', new T.Float32BufferAttribute(corners.flat(), 2)).setIndex([0, 1, 2, 0, 2, 3]),
    lay() {
      corners.forEach(([x, y], i) => { name.put({ x, y }, to); at.setXYZ(i, to.x, to.y, to.z) })
      at.needsUpdate = true
    },
  }
}

/** The name, written in light: every stroke glows, and rays rise from it. `reveal` goes from 0 to 1, from left to right, and `shown` tells how far it is at `x`. */
export function banner(parent: T.Object3D, name: Word, bands: Bands, high: Tint = [0.75, 0.3, 0.95]) {
  const { tex, X, Y } = ink(name), sheet = page(name, X, -0.75, 1.9)
  const uniforms = { tex: { value: tex }, time: { value: 0 }, power: { value: 1 }, reveal: { value: 0 }, far: { value: 1 }, high: { value: new T.Color(...high) } }
  show(parent, new T.Mesh(sheet.shape, light(uniforms, 'attribute vec2 spot;varying vec2 v;void main(){v=spot;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `
    varying vec2 v;uniform sampler2D tex;uniform float time,power,reveal,far;uniform vec3 high;
    vec3 band(float k){return ${bands.slice(1).reduce((inner, [b, tint], i) => `mix(${inner},vec3(${tint.map((v) => v.toFixed(3))}),smoothstep(${bands[i][0].toFixed(3)},${b.toFixed(3)},k))`, `vec3(${bands[0][1].map((v) => v.toFixed(3))})`)};}
    const vec2 S=vec2(${X.toFixed(4)},${Y.toFixed(4)});
    float pen(vec2 p){return abs(p.y)<S.y?texture2D(tex,(p+S)/(2.*S)).r:0.;}
    void main(){
      float on=smoothstep(0.,.7,reveal*(2.*S.x+.9)-(v.x+S.x));
      if(on*power<.002)discard;
      vec2 p=v+vec2(.012*sin(v.y*5.+time*1.1),.014*sin(v.x*3.+time*1.4));
      float core=pen(p),glow=0.,rise=0.,grain=hash2(gl_FragCoord.xy);
      for(int i=0;i<26;i++){float d=(float(i)+grain)/26.*1.35*far,a=pen(p-vec2(0.,d))*exp(-d*3./far);glow+=a;rise+=a*d;}
      glow/=9.;float h=rise/9./max(glow,.001);
      float rays=.35+.55*wave(p.x*26.+time*.8)+.35*wave(p.x*61.-time*1.3);
      vec3 low=band(v.x/${name.wide.toFixed(4)}+.5),c=mix(low,high,smoothstep(.12,.75,h));
      gl_FragColor=vec4(c*glow*rays*1.15+mix(low,vec3(.92,1.,.97),core*core*.85)*core*(.8+.25*rays),on*power);
    }`)), 1)
  return {
    uniforms,
    shown: (x: number) => { const k = Math.min(1, Math.max(0, (uniforms.reveal.value * (2 * X + 0.9) - (x + X)) / 0.7)); return k * k * (3 - 2 * k) },
    lay: sheet.lay,
  }
}
