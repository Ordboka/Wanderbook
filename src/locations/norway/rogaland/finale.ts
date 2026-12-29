import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TAU, boing, hold, hop, lerp, part, pop, ramp } from '@/engine/ease'
import { arc, bends } from '@/engine/letters'
import { mirror, show as light } from '@/engine/lights'
import { defineFinale, type Cue, type Shot } from '@/engine/party'
import { V, doll, limb, platform } from './parts'

/** Half as thick as the pipe is, and the hose between two letters. */
const FAT = 0.27, THIN = 0.12

/** Takes something of the map away for as long as `root` is there, also when somebody skips the show. */
function away(o: T.Object3D | undefined, root: T.Object3D) {
  if (!o) return
  let own = o.visible
  Object.defineProperty(o, 'visible', { configurable: true, get: () => own && !root.visible, set: (v: boolean) => { own = v } })
}
/** The camera trails its goal a little. For something that moves this aims just so far ahead that it stays in the middle. */
const follow = (f: (t: number) => T.Vector3, from: number, to: number, look: (t: number) => { turn: number; pitch: number; near: number; off?: [number, number, number] }, step = 0.1): Shot[] => {
  const calm = (t: number) => { const v = V(); for (let i = -3; i <= 3; i++) v.add(f(t + i * 0.08)); return v.divideScalar(7) }, out: Shot[] = []
  for (let t = from; t <= to + 1e-6; t += step) { const a = calm(t), b = calm(t + 0.05), { off = [0, 0, 0], ...rest } = look(t); out.push({ at: t, ...rest, target: b.sub(a).multiplyScalar(0.222 / 0.05).add(a).add(V(...off)).toArray() }) }
  return out
}
/** On an upright phone the wide shots need a little more room than the stage gives them by itself, or the outer letters are cut off. */
const upright = (shots: Shot[]): Shot[] => {
  const more = typeof innerWidth === 'undefined' ? 1 : Math.max(1, (1.38 * innerHeight) / innerWidth) ** 0.28
  return shots.map((s) => ((s.near ?? 0) > 0.28 ? { ...s, near: s.near! * more } : s))
}

/** How wide a letter is, where the next one needs to know. */
const WIDTH = { R: 0.6, G: 0.76, L: 0.52, N: 0.66 }
/** Two letters without corners, each in one go. */
const drawR = () => { const p = bends(0.12, [0, 0], [0, 1], [0.3, 1]); arc(p, 0.3, 0.74, 0.28, 0.26, 90, -90); bends(0.05, [0.3, 0.48], [0.03, 0.48], [0.6, 0]).curves.forEach((c) => p.curves.push(c)); return p }
const drawN = () => bends(0.05, [0, 0], [0, 1.15], [0.66, -0.15], [0.66, 1])

export default defineFinale({
  text: 'The first oil money went into a savings account for the whole country in 1996. Today it owns almost 1.5 per cent of all shares in the world’s listed companies. Politicians may spend about 3 per cent a year. They have asked the pig.',
  source: 'https://www.nbim.no/en/the-fund/about-the-fund/',

  // The platform puts on its boots and walks out to sea. A small ship lays one long pipe from there to the shore, and does not take the shortest way. Then the oil comes, letter by letter.
  // On the quay stand three politicians with a bucket each. But somebody else has already found the end of the straw.
  show({ kit, root, sound, sparks, target, perform }) {
    const UP = 0.35, WALK = 1, STEPS = 6, B = 0.3, STOP = WALK + STEPS * B, PEN = 3.2, WRITTEN = 9.4, QUAY = 9.8, OIL = 10.2, DONE = 12.5, RISE = 13.15, BITE = 13.95, SLURP = 15.3, SNAP = 17.55, BURP = 18.3, CLINK = 18.85, HOME = 19.5, END = 19.95
    const glint = mirror(root, 20), old = target('rig'), home = root.worldToLocal(old.getWorldPosition(V())).setY(0), out = V(-11, 0, 16.3), here = V(), there = V()
    root.parent?.traverse((o) => { if (o.name === 'at sea') away(o, root) })

    // ---------- the way of the pipe ----------
    // One line from the platform to the quay. Where a letter has a dead end the ship goes back over what it has laid, and that is not drawn twice.
    const X0 = -8, Z0 = 16.6, WIDE = 2.8, TALL = 4.3, GAP = 0.3, FLOAT = 0.14, MOUTH = V(12.8, 1.5, 10.2)
    interface Piece { pts: T.Vector3[]; at: number[]; long: number; fat: number; /** The ship passes from `w` on, and goes `slow` over it. */ w: number; pace: number; /** How far the oil has come. */ f: number; back?: Piece; gone?: Piece }
    const pieces: Piece[] = []; let w = 0, f = 0
    const add = (pts: T.Vector3[], fat: number, back?: Piece) => { const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + pts[i].distanceTo(pts[i - 1])); const long = at[at.length - 1], pace = back ? 0.3 : 1, p: Piece = { pts, at, long, fat, w, pace, f, back }; w += long * pace; if (back) back.gone = p; else f += long; pieces.push(p); return p }
    const again = (p: Piece) => add([...p.pts].reverse(), p.fat, p)
    let left = 0; const lay = (path: T.Path, fat = FAT) => { const n = Math.max(3, Math.ceil(path.getLength() / 0.035)); return add(path.getSpacedPoints(n).map((p) => V(X0 + (left + p.x) * WIDE, FLOAT, Z0 - p.y * TALL)), fat) }
    const line = (...p: [number, number][]) => new T.Path(p.map(([a, b]) => new T.Vector2(a, b)))
    const hose = (pts: T.Vector3[], fat = THIN) => add(new T.CatmullRomCurve3(pts, false, 'centripetal').getSpacedPoints(48), fat)
    const sag = (from: number, to: number) => { const c = new T.Path(); c.moveTo(from, 0); c.bezierCurveTo(lerp(from, to, 0.3), -0.15, lerp(from, to, 0.7), -0.15, to, 0); lay(c, THIN) }
    hose([V(out.x + 1.3, 1.6, out.z), V(out.x + 1.9, 1.4, out.z + 0.1), V(out.x + 2.2, 0.4, out.z + 0.3), V(X0 - 0.5, FLOAT, Z0 + 0.25), V(X0, FLOAT, Z0)])
    lay(drawR()); sag(WIDTH.R, WIDTH.R + GAP + 0.38); left += WIDTH.R + GAP
    lay(arc(new T.Path(), 0.38, 0.5, 0.38, 0.5, -90, 270)); sag(0.38, 0.76 + GAP + 0.38); left += 0.76 + GAP
    { const bar = arc(new T.Path(), 0.38, 0.5, 0.38, 0.5, -90, -20); bar.quadraticCurveTo(0.775, 0.47, 0.66, 0.47); bar.lineTo(0.43, 0.47); again(lay(bar)); again(lay(arc(new T.Path(), 0.38, 0.5, 0.38, 0.5, -90, -312))); sag(0.38, WIDTH.G + GAP); left += WIDTH.G + GAP }
    const A = () => { lay(bends(0.05, [0, 0], [0.35, 1.11], [0.593, 0.34])); again(lay(line([0.593, 0.34], [0.107, 0.34]))); lay(line([0.593, 0.34], [0.7, 0])); sag(0.7, 0.7 + GAP); left += 0.7 + GAP }
    A(); again(lay(line([0, 0], [0, 1]))); lay(line([0, 0], [WIDTH.L, 0])); sag(WIDTH.L, WIDTH.L + GAP); left += WIDTH.L + GAP; A()
    lay(drawN()); { const c = new T.Path(); c.moveTo(WIDTH.N, 1); c.bezierCurveTo(WIDTH.N, 1.2, WIDTH.N + GAP, 1.2, WIDTH.N + GAP, 1); lay(c, THIN) } left += WIDTH.N + GAP
    const last = w; { const d = bends(0.12, [0, 1], [0, 0], [0.24, 0]); arc(d, 0.24, 0.5, 0.44, 0.5, -90, 90); lay(d); again(lay(line([0.24, 1], [0, 1]))) }
    const pier = w, end = V(X0 + (left + 0.24) * WIDE, FLOAT, Z0 - TALL)
    hose([end, V(end.x + 0.65, FLOAT, end.z - 0.2), V(end.x + 0.85, 0.2, end.z - 0.9), V(end.x + 0.5, 0.5, end.z - 1.6), V(end.x + 0.25, 1.15, end.z - 2.0), V(end.x + 0.55, MOUTH.y, MOUTH.z), MOUTH], 0.17)
    const LONG = w, FLOW_LONG = f
    const along = (d: number, v = V()) => { const p = pieces.findLast((p) => p.w <= d) ?? pieces[0], s = Math.min(p.long, Math.max(0, (d - p.w) / p.pace)); let i = p.at.findIndex((a) => a >= s); if (i < 1) i = 1; return v.lerpVectors(p.pts[i - 1], p.pts[i], part(s, p.at[i - 1], p.at[i])) }

    // ---------- the pipe ----------
    const clock = { t: { value: 0 }, laid: { value: 0 }, tail: { value: 0 }, oil: { value: -9 }, sweep: { value: -99 } }
    const tubes: T.BufferGeometry[] = [], strips: T.BufferGeometry[] = [], dress = (g: T.BufferGeometry, p: Piece, at: (i: number) => number, sort: number) => {
      const n = g.attributes.position.count, data = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const s = at(i); data.set([p.w + s, p.gone ? p.gone.w + (p.long - s) * p.gone.pace : p.w + s, p.f + s, sort], i * 4) }
      return g.setAttribute('data', new T.BufferAttribute(data, 4))
    }
    for (const p of pieces) {
      if (p.back) continue
      const thin = p.fat < FAT ? 1 : 0, curve = new T.CatmullRomCurve3(p.pts), tube = new T.TubeGeometry(curve, Math.max(4, Math.ceil(p.long / 0.11)), p.fat, 14), u = tube.attributes.uv
      tubes.push(dress(tube, p, (i) => u.getX(i) * p.long, thin)); for (const k of [0, 1]) { const q = p.pts[k ? p.pts.length - 1 : 0]; if (!(thin && q === MOUTH)) tubes.push(dress(new T.SphereGeometry(p.fat, 14, 10).translate(q.x, q.y, q.z), p, () => k * p.long, thin)) }
      if (thin) for (const k of [0, 1]) { const q = p.pts[k ? p.pts.length - 1 : 0], way = curve.getTangent(k), ring = new T.CylinderGeometry(FAT * 1.28, FAT * 1.28, 0.2, 16).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), way)).translate(q.x, q.y, q.z); if (p !== pieces[0] || k) tubes.push(dress(ring, p, () => k * p.long, 2)) }
      const pos: number[] = [], nor: number[] = [], uv: number[] = [], ix: number[] = [], far: number[] = []
      p.pts.forEach((q, i) => { const a = p.pts[Math.max(0, i - 1)], b = p.pts[Math.min(p.pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; for (const s of [-1, 1]) { pos.push(q.x + nx * s * p.fat * 3.4, 0.05, q.z + nz * s * p.fat * 3.4); nor.push(0, 1, 0); uv.push(s, q.y); far.push(p.at[i]) } if (i) { const n = i * 2; ix.push(n - 2, n - 1, n, n - 1, n + 1, n) } })
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); strips.push(dress(g, p, (i) => far[i], thin))
    }
    const uniforms = { ...clock }, seen = 'if(d.x>laid||d.y<tail)discard;'
    // What it lies in: foam while it is new, and golden light on the water when it is full.
    light(root, new T.Mesh(mergeGeometries(strips), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms, vertexShader: 'attribute vec4 data;varying vec4 d;varying vec2 u;void main(){d=data;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec4 d;varying vec2 u;uniform float t,laid,tail,oil;void main(){${seen}float a=abs(u.x),low=1.-smoothstep(.2,.7,u.y),fresh=exp(-(laid-d.x)*.13),g=smoothstep(1.,4.,oil-d.z),n=.5+.5*sin(d.z*5.+u.x*3.+t*4.)*sin(d.z*2.3-t*3.);
        float foam=smoothstep(.3,.42,a)*(1.-smoothstep(.45+.4*fresh*n,.6+.4*fresh*n,a))*(.35+.6*fresh),glow=pow(1.-a,1.4)*g;gl_FragColor=vec4(mix(vec3(.9,.97,1.),vec3(1.,.62,.16),max(g*.8,0.)),low*max(foam*(1.-.5*g),glow*.85));}` })), 1)
    // White and red as long as it is empty. The oil comes as a lump, black in front and gold behind.
    const pipe = light(root, new T.Mesh(mergeGeometries(tubes), new T.ShaderMaterial({ uniforms,
      vertexShader: `attribute vec4 data;varying vec4 d;varying vec3 n,w;uniform float t,oil,tail;void main(){d=data;float k=d.w>1.5?.0:1.,past=oil-d.z,full=smoothstep(0.,2.,past),lump=.75*exp(-pow((past-.6)*.75,2.))+.3*full*pow(.5+.5*sin(d.z*.95-t*(tail>0.?26.:11.)),5.);
        vec3 p=position+normal*(d.w>.5?.13:.24)*lump*k;p.y+=.035*sin(t*2.4+p.x*.9+p.z)*(1.-smoothstep(.2,.5,p.y));w=p;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec4 d;varying vec3 n,w;uniform float t,laid,tail,oil,sweep;void main(){${seen}
        vec3 m=normalize(n),L=normalize(vec3(-.45,.75,.55));float l=dot(m,L)*.5+.5,h=pow(max(dot(m,normalize(L+vec3(0.,0.,1.))),0.),40.),r=1.-max(m.z,0.),past=oil-d.z;
        float band=smoothstep(.0,.06,abs(fract((d.z-tail)/2.1)-.5)-.36);vec3 empty=d.w>.5?vec3(.2,.25,.32):mix(vec3(.97,.96,.92),vec3(.9,.2,.13),band);empty*=.42+.68*l;empty+=h*.35;
        vec3 black=vec3(.03,.02,.035)+vec3(.24,.2,.32)*l*l*l+h+(.5+.5*cos(6.3*(r*1.3+d.z*.1+t*.12+vec3(0.,.33,.67))))*r*r*.5;
        vec3 gold=mix(vec3(.6,.27,.03),vec3(1.,.78,.2),smoothstep(.1,.95,l))+vec3(1.,.93,.66)*h+vec3(.5,.25,.05)*r*r;if(d.w>.5)gold*=.72;
        vec3 c=mix(empty,mix(black,gold,smoothstep(2.6,4.6,past)),smoothstep(-.1,.1,past));c+=vec3(1.,.5,.1)*exp(-pow((past-3.8)*.9,2.))*.8;
        if(d.w>1.5)c=vec3(.5,.55,.6)*(.4+.8*l)+h*.6;float s=w.x-w.z*.3-sweep;c+=vec3(1.,.95,.75)*exp(-s*s*1.6)*.7;gl_FragColor=vec4(c,1.);}` })), 2)

    // ---------- the platform ----------
    const HIGH = 1, FLOOR = -0.14, SIZE = 0.95, BIG = 1.5, rig = platform(kit, root, { boots: true, long: HIGH }), crew = ([[0.12, 0.5, '#ff8a2e', '#ffffff'], [0.62, 0.52, '#ff8a2e', '#f2c23a'], [-0.42, 0.55, '#3f8fbf', '#ffffff'], [-0.8, 0.5, '#ff8a2e', '#e8402f']] as const).map(([x, z, c, h]) => { const d = doll(kit, rig.deck, c, { trousers: c, hat: h }); return { d, x, z, arms: [-1, 1].map((s) => limb(kit, d, c, s)) } })
    const pose = (bend: (leg: number) => [hip: number, knee: number]) => Math.max(...rig.legs.map(({ hip, knee }, i) => { const [a, b] = bend(i); hip.rotation.x = a; knee.rotation.x = b; return HIGH * (Math.cos(a) + Math.cos(a + b)) }))
    /** How much of the pipe is gone. It starts slowly, and then there is no stopping it. */
    const eaten = (t: number) => (t < SNAP ? last * part(t, SLURP, SNAP) ** 1.7 : lerp(last, LONG + 0.5, part(t, SNAP, SNAP + 0.4)))
    const rigAt = (t: number, v = V()) => {
      if (t < SLURP) return v.lerpVectors(home, out, part(t, WALK, STOP))
      v.set(0, 0, 0); for (let i = -3; i <= 3; i++) v.add(along(Math.min(last, eaten(Math.min(SNAP, t + i * 0.035))), there)); v.divideScalar(7).setY(0)
      return v.lerp(out, 1 - ramp(t, SLURP, SLURP + 0.45)).lerp(home, pop(part(t, SNAP - 0.12, SNAP + 0.5)) || 0)
    }

    // ---------- the ship that lays it ----------
    const ship = kit.live(root), hull = kit.live(ship); hull.scale.setScalar(1.5)
    kit.area(hull, '#d8382a', [[-0.75, -0.26], [0.45, -0.26], [0.85, 0], [0.45, 0.26], [-0.75, 0.26]], { h: 0.24, soft: false }); kit.area(hull, '#f4f1ea', [[-0.72, -0.23], [0.43, -0.23], [0.78, 0], [0.43, 0.23], [-0.72, 0.23]], { h: 0.27, soft: false })
    kit.box(hull, '#ffffff', 0.32, 0.34, 0.36, 0.3, 0.26, 0); kit.box(hull, kit.window, 0.33, 0.09, 0.3, 0.3, 0.44, 0); kit.box(hull, '#f2b92e', 0.38, 0.04, 0.42, 0.3, 0.6, 0); kit.disk(hull, '#2b3350', 0.05, 0.2, 0.2, 0.62, 0.1)
    const reel = kit.live(hull, -0.32, 0.56, 0); for (const s of [-1, 1]) { const rim = kit.disk(reel, '#f2b92e', 0.36, 0.04, 0, s * 0.17 - 0.02, 0, 0.36, 20); rim.geometry = rim.geometry.clone() } kit.disk(reel, '#f4f1ea', 0.27, 0.3, 0, -0.15, 0, 0.27, 18); for (let i = 0; i < 3; i++) kit.box(reel, '#d8382a', 0.62, 0.36, 0.05, 0, -0.18, 0).rotation.y = (i * Math.PI) / 3
    const spool = kit.live(hull, -0.32, 0.56, 0); spool.add(reel); reel.position.set(0, 0, 0); spool.rotation.x = Math.PI / 2; kit.rod(hull, '#f2b92e', [-0.6, 0.3, 0], [-1, 0.04, 0], 0.05)
    const skipper = doll(kit, hull, '#2b3350', { hat: '#ffffff', hair: '#e8e2d4' }); skipper.position.set(0.05, 0.26, 0.12); const waves = [-1, 1].map((s) => limb(kit, skipper, '#2b3350', s))
    const LEAD = 1.5, laid = (t: number) => (t < WRITTEN ? pier * part(t, PEN, WRITTEN) : lerp(pier, LONG + 0.1, ramp(t, WRITTEN, QUAY))), WAIT = V(-6.4, 0, 18), PARK = V(18, 0, 12.4), AWAY = V(20.5, 0, 6)
    const shipAt = (t: number, v = V()) => { along(Math.min(pier + 0.01, laid(Math.min(t, WRITTEN)) + LEAD), v).setY(0); return v.lerp(WAIT, 1 - ramp(t, PEN - 0.7, PEN)).lerp(PARK, ramp(t, WRITTEN + 0.1, WRITTEN + 1.6)).lerp(AWAY, ramp(t, SLURP + 0.4, SNAP + 0.3)) }

    // ---------- the quay, and who is waiting there ----------
    const quay = kit.live(root, 11.1, 0, 10.15); kit.box(quay, '#a87a4c', 3.2, 0.12, 1.5, 0, 0.26, 0); for (let i = 0; i < 9; i++) kit.box(quay, '#8f6238', 0.03, 0.125, 1.5, -1.4 + i * 0.35, 0.262, 0); for (const x of [-1.4, 0, 1.4]) for (const z of [-0.6, 0.6]) kit.disk(quay, '#6d4a2c', 0.09, 0.9, x, -0.5, z, 0.09, 8); kit.box(quay, '#d8263a', 2.9, 0.02, 0.55, -0.1, 0.385, 0.3)
    const DECK = 0.4, suits = ([['#2b3350', '#8a8278', '#e8402f'], ['#4a4f5c', '#2b2430', '#3f8fbf'], ['#7a3f5c', '#e3c98a', '#f2c23a']] as const).map(([c, hair, tie], i) => {
      const g = kit.live(quay, 0.85 - i * 0.85, DECK, 0.36), d = doll(kit, g, c, { trousers: c, hair }); g.scale.setScalar(2.1); kit.box(d, '#ffffff', 0.05, 0.12, 0.012, 0, 0.22, 0.09); kit.box(d, tie, 0.024, 0.13, 0.014, 0, 0.2, 0.098)
      const bucket = kit.live(d, 0, 0.17, 0.2); kit.disk(bucket, '#c3ccd2', 0.075, 0.14, 0, 0, 0, 0.1, 14); kit.disk(bucket, '#59636b', 0.088, 0.01, 0, 0.133, 0, 0.09, 14); return { g, d, bucket, arms: [-1, 1].map((s) => limb(kit, d, c, s)) }
    })

    // ---------- the pig ----------
    const pig = kit.live(root), pink = '#f58fb0', deep = '#e4708f', body = kit.live(pig)
    kit.ball(body, pink, 0.5, 0, 0.52, -0.05, 0.43, 0.6); kit.ball(body, pink, 0.34, 0, 0.62, 0.42, 0.31, 0.3); kit.disk(body, deep, 0.15, 0.13, 0, 0.56, 0.66, 0.14, 20).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { kit.ball(body, '#8c2f4d', 0.035, s * 0.055, 0.56, 0.79, 0.045, 0.02); const ear = kit.cone(body, deep, 0.12, 0.24, s * 0.2, 0.84, 0.38, 4); ear.rotation.z = -s * 0.5; ear.rotation.x = 0.35; for (const z of [-0.36, 0.26]) kit.disk(body, deep, 0.11, 0.24, s * 0.26, 0, z, 0.13, 12); kit.ball(body, '#ffc2d3', 0.07, s * 0.23, 0.56, 0.64, 0.05, 0.04) }
    for (const [x, y, z] of [[0.42, 0.62, -0.05], [-0.43, 0.6, -0.1], [0.36, 0.42, -0.4], [-0.38, 0.45, -0.42]]) { const f = kit.group(body, x, y, z); for (let i = 0; i < 5; i++) kit.ball(f, '#ffffff', 0.045, 0, 0.06 * Math.cos(i * 1.257), 0.06 * Math.sin(i * 1.257), 0.045, 0.045); kit.ball(f, '#ffd23f', 0.045, Math.sign(x) * 0.025, 0, 0) } // painted flowers, as on every proper piggy bank
    kit.tube(body, deep, [[0, 0.62, -0.62], [0.09, 0.7, -0.7], [0, 0.78, -0.74], [-0.07, 0.7, -0.78], [0.02, 0.64, -0.84]], 0.03); kit.box(body, '#5a1f33', 0.3, 0.02, 0.055, 0, 0.945, -0.05)
    const eyes = kit.live(body, 0, 0.72, 0.66); for (const s of [-1, 1]) { kit.ball(eyes, '#ffffff', 0.055, s * 0.12, 0, 0, 0.065, 0.03); kit.ball(eyes, '#22202b', 0.03, s * 0.115, -0.005, 0.026, 0.04, 0.012) }
    const TURN = -1.2, look = V(Math.sin(TURN), 0, Math.cos(TURN)), fatAt = (t: number) => lerp(2.3, 2.9, ramp(t, BITE, SLURP)) + 0.95 * ramp(t, SLURP, SNAP + 0.4) - 0.25 * ramp(t, BURP, BURP + 0.3)
    const gift = kit.live(root); kit.disk(gift, kit.lit('#ffcf3a'), 0.2, 0.055, 0, 0, 0, 0.2, 20).rotation.x = Math.PI / 2; kit.disk(gift, kit.lit('#e09a1c'), 0.14, 0.06, 0, 0, -0.003, 0.14, 18).rotation.x = Math.PI / 2

    // ---------- the camera ----------
    const WHOLE = { turn: 0, pitch: 50, near: 0.68, target: [1.1, 0, 12] as [number, number, number] }
    const shots: Shot[] = [{ at: 0, turn: 16, pitch: 9, near: 0.1, target: [home.x, 1.5, home.z] }, { at: UP + 0.2, turn: 14, pitch: 8, near: 0.115, target: [home.x, 1.7, home.z] }]
    shots.push(...follow((t) => rigAt(t).setY(1.8), WALK - 0.15, STOP - 0.05, (t) => ({ turn: lerp(12, -6, part(t, WALK, STOP)), pitch: lerp(9, 16, part(t, WALK, STOP)), near: lerp(0.15, 0.21, part(t, WALK, STOP)) })))
    shots.push({ at: STOP + 0.4, turn: -8, pitch: 24, near: 0.24, target: [out.x + 2.2, 0.8, out.z] })
    shots.push(...follow((t) => shipAt(t), PEN + 0.1, WRITTEN - 1, (t) => { const k = part(t, PEN, WRITTEN - 1); return { turn: lerp(-7, 0, k), pitch: lerp(32, 48, k), near: lerp(0.27, 0.46, k), off: [lerp(1, -2.6, k), 0, lerp(-1, 0, k)] } }))
    const by = (x: number, y: number, z: number): [number, number, number] => [MOUTH.x + x, y, MOUTH.z + z]
    shots.push({ at: QUAY, ...WHOLE }, { at: DONE + 0.35, ...WHOLE }, { at: RISE + 0.15, turn: 3, pitch: 15, near: 0.15, target: by(-0.2, 1.3, 0) }, { at: SLURP - 0.55, turn: 1, pitch: 13, near: 0.15, target: by(0.5, 1.4, 0) }, { at: SLURP + 0.25, ...WHOLE, near: 0.7, target: [1.8, 0, 11.8] }, { at: SNAP - 0.35, ...WHOLE, near: 0.66, target: [2.8, 0, 11.6] }, { at: SNAP + 0.55, turn: 5, pitch: 14, near: 0.2, target: by(0, 1.6, 0.3) }, { at: CLINK + 0.1, turn: 2, pitch: 13, near: 0.17, target: by(0.6, 1.6, 0.1) }, { at: END, turn: 0, pitch: 13, near: 0.165, target: by(0.6, 1.6, 0.1) })

    // ---------- the music ----------
    const splash = (at: () => T.Vector3, n = 26, up = 2.6): (() => void) => () => sparks.burst(at().setY(0.2), { n, colors: ['#ffffff', '#a9ddec'], up, speed: 1.6, size: 0.075 })
    const tune = ['64:.5 67:.5 72:1 71:.5 72:.5 74:1', '76:.5 74:.5 72:1 69:.5 72:.5 67:1', '65:.5 69:.5 74:1 72:.5 74:.5 76:1', '79:.5 77:.5 74:1 76:1.5'], bar = (WRITTEN - PEN) / 4, oink = (at: number, k = 1): Cue => [at, () => { sound.glide(300 * k, 390 * k, { dur: 0.12, type: 'sawtooth', vol: 0.06 }); sound.glide(330 * k, 220 * k, { dur: 0.22, type: 'sawtooth', vol: 0.06, delay: 0.14 }) }]
    const gulps = Array.from({ length: 6 }, (_, i) => BITE + 0.15 + i * 0.2)
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 700, to: 1000, dur: 4, vol: 0.05 })], [UP, () => sound.glide(38, 90, { dur: 0.7, type: 'sawtooth', vol: 0.08 })], [UP + 0.35, splash(() => home.clone(), 60)],
        ...Array.from({ length: STEPS }, (_, i): Cue => [WALK + i * B, () => { sound.note(i % 2 ? 31 : 28, { voice: 'wood', dur: 0.35, vol: 0.32 }); sound.note([43, 46, 43, 48, 46, 43][i], { voice: 'brass', dur: 0.2, vol: 0.09 }); splash(() => rigAt(WALK + i * B))() }]), [STOP, () => { sound.note(26, { voice: 'wood', dur: 0.8, vol: 0.35 }); splash(() => out.clone(), 60)() }],
        [PEN - 0.55, () => { sound.note(67, { voice: 'brass', dur: 0.14, vol: 0.09 }); sound.note(67, { voice: 'brass', dur: 0.3, vol: 0.09, delay: 0.2 }) }],
        ...tune.map((s, i): Cue => [PEN + i * bar, () => sound.tune(s, { bpm: (60 * 4) / bar, voice: 'brass', vol: 0.075 })]), ...Array.from({ length: 16 }, (_, i): Cue => [PEN + (i * bar) / 4, () => { sound.note([36, 43, 36, 43, 33, 40, 33, 40, 38, 45, 38, 45, 43, 43, 43, 43][i], { voice: 'wood', dur: 0.16, vol: 0.17 }); splash(() => shipAt(PEN + (i * bar) / 4), 12, 1.4)() }]),
        [QUAY - 0.05, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.note(86, { voice: 'bell', dur: 0.5, vol: 0.1 }) }], [OIL - 0.15, () => { sound.note(24, { voice: 'wood', dur: 1.2, vol: 0.4 }); sound.glide(60, 420, { dur: DONE - OIL, type: 'sawtooth', vol: 0.045 }); sound.hiss({ from: 250, to: 1300, dur: DONE - OIL, vol: 0.12 }) }],
        ...[48, 52, 55, 60, 64, 67, 72, 76].map((n, i): Cue => [OIL + 0.2 + i * 0.27, () => { sound.note(n, { voice: 'brass', dur: 0.3, vol: 0.08 }); sound.note(n + 12, { voice: 'glass', dur: 0.6, vol: 0.07 }) }]),
        [DONE, () => { perform(); [36, 48, 55, 60, 64, 67, 72].forEach((k) => sound.note(k, { voice: 'organ', dur: 1.3, vol: 0.045 })) }], [RISE + 0.1, () => { splash(() => V(MOUTH.x + 2, 0, MOUTH.z - 0.4), 80, 4)(); sound.hiss({ from: 900, to: 300, dur: 0.6, vol: 0.15 }) }], oink(RISE + 0.35, 1.3),
        ...gulps.map((s, i): Cue => [s, () => sound.glide(160 + i * 22, 330 + i * 30, { dur: 0.13, type: 'triangle', vol: 0.13 })]),
        [SLURP - 0.1, () => { sound.glide(120, 1500, { dur: SNAP - SLURP + 0.4, type: 'sawtooth', vol: 0.05 }); sound.hiss({ from: 400, to: 3200, dur: SNAP - SLURP + 0.3, vol: 0.15 }) }], ...Array.from({ length: 11 }, (_, i): Cue => { const s = SLURP + 0.3 + i * 0.18; return [s, () => { splash(() => rigAt(s), 26, 3)(); sound.note(50 + i * 2, { voice: 'wood', dur: 0.1, vol: 0.16 }) }] }),
        [SNAP, () => { sound.note(79, { voice: 'wood', dur: 0.1, vol: 0.25 }); splash(() => home.clone(), 70, 4)() }], [SNAP + 0.38, () => { sound.glide(900, 1500, { dur: 0.09, vol: 0.12 }); sound.note(33, { voice: 'wood', dur: 0.5, vol: 0.3 }) }],
        [BURP, () => { sound.glide(150, 62, { dur: 0.6, type: 'sawtooth', vol: 0.15 }); sound.glide(105, 48, { dur: 0.6, type: 'square', vol: 0.05 }) }], [CLINK, () => { sound.note(96, { voice: 'bell', dur: 0.9, vol: 0.16 }); sound.note(60, { voice: 'wood', dur: 0.1, vol: 0.15 }) }], [CLINK + 0.12, () => sound.tune('67:.5 72:.5 71:.5 72:1', { bpm: 230, voice: 'brass', vol: 0.09 })],
      ],
      shots: upright(shots),
      light: (t) => { const gold = hold(t, OIL, DONE, SLURP, SNAP); return { night: lerp(0.18, 0.42, gold) * hold(t, 0, 1.2, END - 0.8, END), sky: ['#3f78b4', '#ffcb94'], sun: '#ffd09a', much: 0.9 * hold(t, 0, 1.2, END - 0.8, END) } },
      play(t) {
        const on = t > 0 && t < END - 0.02, eat = eaten(t); clock.t.value = t; clock.laid.value = t < PEN ? -1 : laid(t); clock.tail.value = eat; clock.oil.value = lerp(-3, FLOW_LONG + 6, part(t, OIL, DONE)); clock.sweep.value = lerp(-20, 16, part(t, DONE, DONE + 0.7)); pipe.visible = on

        // Up on its legs, out to sea in six steps. Later it comes back faster than it went.
        old.userData.away = on ? 2 : 0; const up = ramp(t, UP, WALK), go = t > WALK && t < STOP, beat = ((t - WALK) / B) * Math.PI, w = go ? hold(t, WALK, WALK + 0.12, STOP - 0.12, STOP) : 0, ski = hold(t, SLURP, SLURP + 0.3, SNAP + 0.2, SNAP + 0.6), pump = hold(t, OIL - 0.2, OIL, DONE - 0.3, DONE), done = ramp(t, SNAP + 0.1, SNAP + 0.7)
        const hips = pose((i) => { const f = beat + (i === 0 || i === 3 ? 0 : Math.PI); return [-0.5 * Math.sin(f) * w - 0.75 * ski, 1.15 * Math.max(0, Math.cos(f)) * w + 0.5 * ski] }), big = lerp(lerp(SIZE, BIG, ramp(t, WALK, STOP)), SIZE, done), way = Math.atan2(out.x - home.x, out.z - home.z)
        rig.g.visible = on; rigAt(t, rig.g.position); rig.g.position.y = 0.25 * ski * Math.abs(Math.sin(t * 13)); rig.g.scale.setScalar(big); rig.g.rotation.y = t < SLURP ? lerp(lerp(0.1, way, ramp(t, UP + 0.3, WALK)), 0.1, ramp(t, STOP - 0.3, STOP + 0.2)) : 0.1 + TAU * 3 * ramp(t, SLURP + 0.2, SNAP + 0.75)
        rig.deck.position.y = lerp(lerp(0.95, FLOOR / big + hips, up), 0.95, ramp(t, SNAP + 0.5, SNAP + 0.9)) + 0.03 * pump * Math.sin(t * 60); rig.deck.rotation.set(-0.2 * ski, 0, (go ? 0.09 * Math.sin(beat) : 0) + 0.16 * ski * Math.sin(t * 9) + 0.1 * boing(t, SNAP + 0.5, 14, 3) + 0.05 * hold(t, UP, UP + 0.1, WALK - 0.1, WALK) * Math.sin(t * 24))
        rig.flame.scale.set(1 + pump, 1 + 0.25 * Math.sin(t * 17) + 1.6 * pump, 1 + pump); rig.drill.rotation.y = t * lerp(2, 20, pump)
        crew.forEach(({ d, x, z, arms }, i) => { const cheer = hold(t, DONE, DONE + 0.2, SLURP - 0.6, SLURP - 0.3), dizzy = ramp(t, SNAP + 0.4, SNAP + 0.8); d.position.set(x, 0.2 + 0.1 * cheer * Math.abs(Math.sin(t * 8 + i)) + (go ? 0.08 * Math.abs(Math.sin(beat)) : 0), z); d.rotation.set(-0.3 * ski, 0.3 * Math.sin(t * 2 + i), 0.22 * dizzy * Math.sin(t * 5 + i)); arms.forEach((a, s) => (a.rotation.z = (s ? 1 : -1) * (0.1 + (go ? 1.7 + 0.5 * Math.sin(t * 19 + s) : 2.5 * Math.max(cheer, ski) + 1.4 * hold(t, UP, UP + 0.15, WALK - 0.1, WALK))))) })

        // The ship goes where the line goes, and turns round on the spot where it has to.
        ship.visible = on && t > 0.1; shipAt(t, ship.position); here.set(0, 0, 0); for (let i = -2; i <= 2; i++) here.add(shipAt(t + 0.06 + i * 0.035)).sub(shipAt(t - 0.06 + i * 0.035, there)); ship.rotation.y = here.length() > 0.02 ? Math.atan2(-here.z, here.x) : t > WRITTEN ? -0.5 : 0
        ship.position.y = 0.04 * Math.sin(t * 5) - 1.6 * ramp(t, END - 0.4, END); ship.scale.setScalar(t > 0.1 ? 1 : 0.01); hull.rotation.set(0.12 * Math.sin(t * 7), 0, 0.05 * Math.sin(t * 9)); reel.rotation.y = -Math.max(0, laid(Math.min(t, WRITTEN))) * 1.1; waves.forEach((a, s) => (a.rotation.z = (s ? 1 : -1) * (0.2 + 2.3 * hold(t, WRITTEN + 0.5, WRITTEN + 0.8, SLURP, SLURP + 0.3) + 0.4 * Math.sin(t * 9 + s))))

        // Three buckets, held out nicely.
        const there2 = ramp(t, PEN, PEN + 0.5) * (1 - ramp(t, END - 0.35, END)); quay.visible = there2 > 0.01; quay.position.y = -1.6 * (1 - there2)
        const shock = hold(t, RISE + 0.15, RISE + 0.35, BURP - 0.1, BURP + 0.2), joy = ramp(t, CLINK, CLINK + 0.15)
        suits.forEach(({ g, d, bucket, arms }, i) => { g.position.x = 0.85 - i * 0.85 - 0.22 * shock; g.rotation.y = lerp(lerp(0.5, 1.25, ramp(t, DONE, RISE)), 0.35 + 0.5 * (i ? 1 : 0), joy); d.position.y = 0.09 * joy * Math.abs(Math.sin(t * 9 + i)) + 0.05 * hop(t, RISE + 0.12, RISE + 0.35); d.rotation.x = -0.22 * shock + (i ? 0.16 * joy : 0); const lift = i ? 0 : 0.12 * hold(t, BURP, BURP + 0.3, END, END + 1); bucket.position.set(0, 0.17 + lift, 0.21); bucket.rotation.z = i ? 0 : 0.1 * boing(t, CLINK, 24, 5); arms.forEach((a, s) => { a.rotation.set(-1.15 - lift * 3 - (i ? 1.6 * joy : 0), 0, (s ? -1 : 1) * 0.28 * (i ? 1 - joy : 1)) }); if (i && joy > 0.5) bucket.position.y = 0.02 })

        // It has found the end of the straw, and there is something good in it.
        const fat = fatAt(t), rise = pop(part(t, RISE, RISE + 0.5)), near = ramp(t, BITE - 0.25, BITE), sip = hold(t, BITE, BITE + 0.1, SLURP, SLURP + 0.1), gulp = sip * Math.max(0, Math.sin((t - BITE - 0.15) * TAU * 5)) + ski * 0.6 * Math.abs(Math.sin(t * 22)), burp = hold(t, BURP - 0.05, BURP + 0.05, BURP + 0.35, BURP + 0.6)
        pig.visible = t > RISE && on; pig.scale.setScalar(fat); pig.rotation.y = TURN + 0.35 * (1 - near) + 0.04 * ski * Math.sin(t * 40) + 0.35 * ramp(t, BURP + 0.3, CLINK + 0.2)
        pig.position.copy(MOUTH).addScaledVector(look, -(0.79 * fat - 0.12 + 0.7 * (1 - near))).setY(MOUTH.y - 0.56 * fat - 3.4 * (1 - rise) - 4.5 * ramp(t, HOME, END) + 0.05 * Math.sin(t * 2.6))
        body.scale.set(1 + 0.1 * gulp + 0.1 * ramp(t, SLURP, SNAP), 1 + 0.05 * gulp, 1 - 0.03 * gulp); body.rotation.x = -0.3 * hold(t, BURP - 0.3, BURP - 0.05, BURP + 0.1, BURP + 0.35) + 0.12 * burp; eyes.scale.y = t % 2.7 < 0.12 || (t > SNAP + 0.4 && t < BURP - 0.1) || burp > 0.5 ? 0.12 : 1 + 0.25 * ski; eyes.position.y = 0.72
        // For the three of them, and it is quite enough.
        const fly = part(t, BURP + 0.1, CLINK); gift.visible = t > BURP + 0.1 && t < END - 0.1; if (gift.visible) { suits[0].bucket.updateWorldMatrix(true, false); root.worldToLocal(suits[0].bucket.localToWorld(there.set(0, 0.2, 0))); gift.position.lerpVectors(MOUTH, there, fly); gift.position.y += 1.1 * hop(fly, 0, 1); gift.rotation.set(fly < 1 ? t * 9 : 0, fly < 1 ? t * 14 : 0.4 * Math.sin(t * 4), 0); gift.scale.setScalar(Math.min(1, 0.3 + fly * 4)) }
        glint.time.value = t; glint.front.value.set(0, 1); glint.color.value.setRGB(1, 0.66, 0.36); glint.power.value = lerp(0.15, 0.55, hold(t, OIL, DONE, SLURP, SNAP)) * hold(t, 0.3, 2, END - 1.2, END)
      },
    }
  },
})
