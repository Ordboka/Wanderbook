import * as T from 'three'
import { boing, dice, hold, hop, lerp, part, pop, ramp, smooth } from '@/engine/ease'
import { spell } from '@/engine/letters'
import { NOISE, dust, show as glow, type Tint } from '@/engine/lights'
import { defineFinale, type Cue } from '@/engine/party'
import { doll, limb, show } from '../../more-romsdal/parts'
import { LAWNS, MOUNDS, STAGE, TRAIL, ground, ribbon } from '../ground'
import { elk, skier } from '../models'
import { written } from '../script'

export const title = 'The torch that an elk carried'
const P = 1.15, BAR = 1, GO = 1.4 // one runner is one phrase of the tune, and so is each quarter of the name
const CATCH = 10.1, PUSH = 10.3, TABLE = 11.05, PEN = 11.75, WRITTEN = PEN + 4 * BAR, LAND = 16.6, LIT = 17.4, SCORES = 17.75, HOME = 19.1, END = 19.9
/** Who carries it: from when to when, and the point of the way where the next one waits. The elk gets the stretch with the two railways. */
const LEGS: [from: number, to: number, end: number][] = [[GO, GO + P, 3.4], [GO + P, GO + 2 * P, 8], [GO + 2 * P + 0.32, GO + 4 * P, 20], [GO + 4 * P, GO + 5 * P, 24], [GO + 5 * P, GO + 6 * P, 28], [GO + 6 * P, GO + 7 * P, 34]]
/** For this long, before and after, both of them hold on to it. They ski on either side of it, so that it can go straight from one hand to the other. */
const BOTH = 0.15, SIDE = [0.36, -0.36, 0, -0.36, 0.36, -0.36], HIGH = [1.38, 1.38, 2.32, 1.38, 1.1, 1.36], NOD = 0.25

export default defineFinale({
  text: 'In the winter of 1993–94 nearly 7,000 people carried a torch 18,000 kilometres around Norway. The last stop was the Winter Olympics in Lillehammer. The elk is not in the official report.',
  source: 'https://en.wikipedia.org/wiki/1994_Winter_Olympics_torch_relay',

  // A torch goes from hand to hand through the winter night. The last one jumps with it, and the flame writes the name before it lands in the bowl.
  show({ kit, root, sound, sparks, sky, facing, reach, perform }) {
    const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z), land = ground(), { height, floor } = land, clock = { t: { value: 0 }, line: { value: 9 }, off: { value: 0 } }
    const fire = (long: string) => `vec3 blaze(float u,float s,float age){ // from white-hot to a steady gold, licking a little
      float lick=cloud(vec2(s*${long},t*2.2+u))*.5+cloud(vec2(s*${long}*2.6,t*3.9))*.3,d=abs(u),heat=exp(-max(age,0.)*1.7);
      vec3 c=mix(vec3(1.,.9,.56),vec3(1.,.55,.13),smoothstep(.25,1.,d+lick*.5-.2));return c+vec3(.5,.45,.4)*heat;}`

    // ---------- snow, from the tops down to the lakes ----------
    const skin = land.skin!.getAttribute('position').array, pos = new Float32Array(skin.length), col = new Float32Array(skin.length), c = new T.Color()
    for (let i = 0; i < skin.length; i += 9) {
      const x = (skin[i] + skin[i + 3] + skin[i + 6]) / 3, z = (skin[i + 2] + skin[i + 5] + skin[i + 8]) / 3; c.set(land.own(x, z) ? '#fbfdff' : '#8fa3c4').multiplyScalar(0.94 + 0.06 * dice(i, 3))
      for (let k = 0; k < 9; k += 3) { pos[i + k] = skin[i + k]; pos[i + k + 1] = skin[i + k + 1] + 0.022; pos[i + k + 2] = skin[i + k + 2]; c.toArray(col, i + k) }
    }
    const quilt = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('color', new T.BufferAttribute(col, 3)); quilt.computeVertexNormals()
    const white = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })
    white.onBeforeCompile = (s) => {
      s.uniforms.line = clock.line
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 spot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nspot=position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 spot;uniform float line;${NOISE}`).replace('void main() {', 'void main() {\nif(spot.y+.5*cloud(spot.xz*1.7)+.12*cloud(spot.xz*7.)<line)discard;')
    }
    const snow = new T.Mesh(quilt, white); snow.receiveShadow = true; snow.userData.keep = snow.userData.ghost = true; root.add(snow)
    const plain = new T.CircleGeometry(land.out(24.9, 0), 60).rotateX(-Math.PI / 2).translate(0, 0.012, 0), pale = new T.Color('#8fa3c4'); plain.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: plain.attributes.position.count }, () => pale.toArray()).flat(), 3)); const lake = new T.Mesh(plain, white); lake.userData.keep = lake.userData.ghost = true; root.add(lake) // where the neighbours have a fjord
    // The lakes and the rivers freeze over.
    const icy = (m: T.Mesh, color: string) => { c.set(color); m.geometry.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: m.geometry.attributes.position.count }, () => c.toArray()).flat(), 3)); m.material = white; m.userData.keep = m.userData.ghost = true; m.receiveShadow = true }
    for (const l of land.lakes) icy(kit.area(root, white, l.ring, { y: l.y - 0.02, h: 0.05, soft: false }), '#a4cbe6')
    for (const w of Object.values(land.ways)) if (!w.rail) for (const m of ribbon(kit, root, [white, white], w, { wide: w.wide + 0.03, over: 0.035 }).meshes) icy(m, '#a4cbe6')
    land.winter = () => root.visible && clock.line.value < 0.3
    const old = land.spot('thing'), mounds = kit.live(root, old.x, old.y, old.z)
    { // the slopes of Trysil, and the lawns that lie on top of the ground
      const { x, z } = land.spot('trysil'), cap = kit.live(root, x, height(x, z + 1.4) - 0.12, z), tops: T.Mesh[] = []; kit.hill(cap, 0, 0, 1.65, 1.5, { colors: ['#fbfdff'], peak: 1, rough: 0.05, seed: 4 }); cap.scale.set(1.015, 1.02, 1.015)
      cap.traverse((m) => { if (m instanceof T.Mesh) tops.push(m) }); for (const m of tops) { m.material = white; m.userData.keep = m.userData.ghost = true }
      for (const k of ['sisters', 'fun', 'thing'] as const) { const s = land.spot(k); icy(kit.area(kit.live(root, s.x, s.y, s.z), white, LAWNS[k].map(([x, z]) => [x * 1.05, z * 1.05]), { y: -0.27, h: 0.302 }), '#fbfdff') }
      for (const [x, z, r] of MOUNDS) kit.ball(mounds, '#e8eefa', r * 1.05, x, 0, z, r * 0.6)
    }
    const top = (x: number, z: number) => { const n = land.near(x, z, 0.05); return Math.max(floor(x, z), n ? n.l.y + 0.01 : 0) + 0.022 }

    // ---------- the way of the torch ----------
    const course = new T.CatmullRomCurve3(TRAIL.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), N = 700, dots = course.getSpacedPoints(N), long = course.getLength()
    dots.forEach((p) => (p.y = top(p.x, p.z))); const rough = dots.map((p) => p.y)
    dots.forEach((p, i) => { let high = 0, mean = 0; for (let k = -6; k <= 6; k++) { const y = rough[Math.min(N, Math.max(0, i + k))]; high = Math.max(high, y); mean += y / 13 } p.y = lerp(high, mean, 0.4) }); for (let n = 0; n < 4; n++) for (let i = 1; i < N; i++) dots[i].y = Math.max((dots[i - 1].y + dots[i + 1].y) / 2, rough[i])
    const track = (u: number, out = V(0, 0, 0)) => { const k = Math.min(N - 0.001, Math.max(0, u * N)), i = Math.floor(k); return out.lerpVectors(dots[i], dots[i + 1], k - i) }
    /** Where along the way (0 to 1) a control point lies. */
    const post = (n: number) => { const i = Math.min(TRAIL.length - 2, Math.floor(n)), p = course.getPoint((i + n - i) / (TRAIL.length - 1)); let best = 0, d = 99; dots.forEach((q, k) => { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; best = k / N } }); return best }
    const ends = LEGS.map(([, , n]) => post(n)), begins = [0, ...ends.slice(0, -1)]; begins[2] += 2.3 / long; begins[3] += 1.1 / long
    /** How far the torch is at t: every runner sets off gently, and slows down to hand over. */
    const far = (t: number) => { if (t <= GO) return 0; for (let i = 0; i < LEGS.length; i++) { const [a, b] = LEGS[i]; if (t < a) return ends[i - 1]; if (t <= b) { const k = part(t, a + (i ? BOTH : 0), b - BOTH); return lerp(begins[i], ends[i], lerp(k, smooth(k), 0.7)) } } return ends[5] }
    /** An elk does not wait for a train. It jumps over the railway and the river beside it. */
    const over = [['roros', 'glomma'], ['dovre', 'lagen']].map((names) => { const at = names.map((n) => { let best = 0, d = 99; dots.forEach((q, i) => { for (const p of land.ways[n as 'roros'].pts) { const e = Math.hypot(p.x - q.x, p.z - q.z); if (e < d) { d = e; best = i } } }); return best }); return (at[0] + at[1]) / 2 / N })
    const leap = (u: number) => Math.max(0, ...over.map((o) => 1 - (((u - 0.5 / long - o) * long) / 1.5) ** 2)) * 1.05, trot = (t: number) => 0.2 * Math.abs(Math.sin(t * 10.5)) * hold(t, LEGS[2][0], LEGS[2][0] + 0.2, LEGS[2][1] - 0.35, LEGS[2][1] - BOTH)
    const pass = (u: number) => { let a = GO, b = LEGS[5][1]; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; far(m) < u ? (a = m) : (b = m) } return (a + b) / 2 }

    // Behind it the snow glows.
    {
      const at: number[] = [], us: number[] = [], ss: number[] = [], born: number[] = [], lies: number[] = [], ix: number[] = [], d = V(0, 0, 0)
      for (let i = 0; i <= N; i++) { d.subVectors(dots[Math.min(N, i + 1)], dots[Math.max(0, i - 1)]).setY(0).normalize(); const p = dots[i], when = pass(i / N); for (const s of [-1, 0, 1]) { at.push(p.x - d.z * 0.42 * s, p.y + 0.07 + (s ? 0 : 0.04), p.z + d.x * 0.42 * s); us.push(s); ss.push((i / N) * long); born.push(when); lies.push(1 - ramp(leap(i / N + 0.5 / long), 0.15, 0.5)) } if (i < N) for (const q of [0, 1]) { const k = i * 3 + q; ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3) } }
      glow(root, new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(at, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('s', new T.Float32BufferAttribute(ss, 1)).setAttribute('born', new T.Float32BufferAttribute(born, 1)).setAttribute('lies', new T.Float32BufferAttribute(lies, 1)).setIndex(ix), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock,
        vertexShader: 'attribute float u,s,born,lies;varying float a,b,c,l;void main(){a=u;b=s;c=born;l=lies;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying float a,b,c,l;uniform float t,off;${NOISE}${fire('1.4')}void main(){float age=t-c;if(age<0.)discard;float d=abs(a),core=1.-smoothstep(.2,.3,d),halo=exp(-d*d*7.)*(1.-smoothstep(.8,1.,d))*.62;gl_FragColor=vec4(blaze(d*3.2,b,age),max(core,halo)*(1.-off)*l);}` })), 2)
    }

    // ---------- the name ----------
    const [wide, strokes] = written('Innlandet'), name = spell('*', { sky, facing, reach }, { '*': [wide, () => strokes] }), sheet = kit.live(root), WIDTH = 0.047
    interface Leg { from: number; long: number; at(k: number, out: T.Vector3): T.Vector3; ink: number }
    const pen: Leg[] = []; let ink = 0
    const on = (i: number, k: number, out: T.Vector3) => { const p = name.strokes[i].at(k); return out.set(p.x, p.y, 0) }
    name.strokes.forEach((s, i) => {
      if (i) { // the pen leaves the paper, but keeps its pace
        const a = on(i - 1, 1, V(0, 0, 0)), b = on(i, 0, V(0, 0, 0)), w = name.strokes[i - 1].way(1), v = s.way(0), r = a.distanceTo(b) * 0.4
        if (r > 0.01) { const f = new T.CubicBezierCurve3(a, V(a.x + w.x * r, a.y + w.y * r, r * 0.5), V(b.x - v.x * r, b.y - v.y * r, r * 0.5), b), l = f.getLength() * 0.6; pen.push({ from: ink, long: l, at: (k, out) => f.getPoint(k, out), ink: -1 }); ink += l }
      }
      pen.push({ from: ink, long: s.long, at: (k, out) => on(i, k, out), ink: i }); ink += s.long
    })
    // Slowly into the first stroke, and a flourish at the end.
    const wrote = (t: number) => { const k = part(t, PEN, WRITTEN); return ink * (k - 0.05 * Math.sin(k * Math.PI * 2)) }, when = (d: number) => { let a = PEN, b = WRITTEN; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; wrote(m) < d ? (a = m) : (b = m) } return (a + b) / 2 }
    const tip = (d: number, out: T.Vector3) => { const x = Math.min(ink, Math.max(0, d)), l = pen[Math.max(0, pen.findLastIndex((o) => o.from <= x))]; return l.at(Math.min(1, (x - l.from) / l.long), out) }
    {
      const at: number[] = [], us: number[] = [], ss: number[] = [], len: number[] = [], born: number[] = [], ix: number[] = [], cap = WIDTH * 3.6
      for (const { from, long, ink } of pen) {
        if (ink < 0) continue
        const s = name.strokes[ink], steps = Math.ceil((long + 2 * cap) / 0.008), first = us.length
        for (let j = 0; j <= steps; j++) {
          const d = -cap + (j / steps) * (long + 2 * cap), k = Math.min(1, Math.max(0, d / long)), p = s.at(k), w = s.way(k), over = d - k * long, t0 = when(from + k * long)
          for (const side of [-1, 1]) { at.push(p.x + w.x * over - w.y * cap * side, p.y + w.y * over + w.x * cap * side, 0); us.push((cap / WIDTH) * side); ss.push(d); len.push(long); born.push(t0) }
          if (j < steps) { const q = first + j * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
        }
      }
      // The brightest wins where strokes cross, so a joint is no brighter than a line.
      glow(sheet, new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(at, 3)).setAttribute('u', new T.Float32BufferAttribute(us, 1)).setAttribute('s', new T.Float32BufferAttribute(ss, 1)).setAttribute('len', new T.Float32BufferAttribute(len, 1)).setAttribute('born', new T.Float32BufferAttribute(born, 1)).setIndex(ix), new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: clock, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
        vertexShader: 'attribute float u,s,len,born;varying float a,b,c,l,x;void main(){a=u;b=s;c=born;l=len;x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying float a,b,c,l,x;uniform float t,off;${NOISE}${fire('5.')}void main(){float age=t-c;if(age<0.)discard;
          float past=max(max(-b,b-l),0.)/${WIDTH},d=length(vec2(a,past)),soft=max(fwidth(d),.001),core=1.-smoothstep(1.-soft,1.+soft*.5,d),g=max(d-1.,0.),wide=1.+1.4*exp(-age*2.);
          float halo=(.55*exp(-g*2.2/wide)+.16*exp(-g*g*.5))*(1.-smoothstep(2.4,3.5,d)),gone=1.-smoothstep(-.1,.1,off*1.5-.2-(x/${wide.toFixed(2)}+.5));
          vec3 k=mix(vec3(1.,.42,.08)*halo,blaze(min(d,1.),b+x*3.,age),core)*gone*smoothstep(0.,.04,age);gl_FragColor=vec4(k,max(core,halo)*gone);}`,
      })), 3)
    }

    // ---------- those who carry it ----------
    const size = 2, front = V(0, 0, 0), torch = kit.live(root), flame = kit.live(torch)
    kit.rod(torch, kit.lit('#c9ced8'), [0, -0.32, 0], [0, 0, 0], 0.045); kit.lathe(flame, kit.lit('#ff8a24'), [[0, -0.03], [0.1, 0.05], [0.12, 0.14], [0.06, 0.3], [0, 0.46]], 0, 0, 0, 9); kit.lathe(flame, kit.lit('#fff0a8'), [[0, 0], [0.06, 0.05], [0.07, 0.12], [0.03, 0.22], [0, 0.3]], 0, 0, 0.03, 9); kit.halo(torch, '#ff9a3c', 3.4, 0, 0.1, 0, { always: true, strength: 0.75 })
    /** Painted with light, for those we must see against the night sky. */
    const bright = (o: T.Object3D, k = 0.9) => o.traverse((m) => { if (m instanceof T.Mesh && m.material instanceof T.MeshStandardMaterial) m.material = m.material.map ? new T.MeshBasicMaterial({ map: m.material.map }) : kit.lit(`#${m.material.color.clone().multiplyScalar(k).getHexString()}`) })
    const team = [skier(kit, root, '#e2352c', { hat: '#ffffff' }), skier(kit, root, '#2fa0d8', { hat: '#f0b429' }), null, skier(kit, root, '#f0b429', { hat: '#2b5f9e' }), skier(kit, root, '#3fae6a', { hat: '#e2352c' }), null]
    team.forEach((s) => s && bright(s.g, 0.78))
    const beast = elk(kit, root, { size: 1.9, coat: '#8a6549', dark: '#6b4c39', leg: '#c9b8a2', antler: '#ecd9b4' }); bright(beast.g, 0.72)
    const gran = kit.live(root), her = doll(kit, gran, '#8a3a62', { skirt: '#5a2a48', scarf: '#ffd9a0' }), arm = limb(kit, her, '#8a3a62', 1), kick = kit.live(gran, -0.12, 0.12, 0)
    her.position.set(-0.1, 0.03, 0); her.rotation.y = Math.PI / 2; kit.rod(kick, '#33252f', [0, 0, 0], [-0.02, -0.11, 0], 0.03); for (const s of [-1, 1]) { kit.rod(gran, '#5b6270', [-0.35, 0.015, s * 0.1], [0.42, 0.015, s * 0.1], 0.014); kit.rod(gran, '#a8402f', [0.02, 0.02, s * 0.1], [0, 0.34, s * 0.1], 0.015); kit.rod(gran, '#a8402f', [0.3, 0.02, s * 0.1], [0.29, 0.17, s * 0.1], 0.013) } kit.box(gran, '#d98a4a', 0.32, 0.025, 0.22, 0.17, 0.16, 0); kit.rod(gran, '#a8402f', [0, 0.34, -0.13], [0, 0.34, 0.13], 0.016); bright(gran, 0.8)
    const last = skier(kit, root, '#ffffff', { hat: '#e2352c', skis: '#ff6a4a' }); bright(last.g, 1)

    // ---------- the hill and the bowl ----------
    const [lx, lz] = land.at(61.12, 10.47), y0 = top(lx, lz), hill = kit.live(root, lx, y0, lz - 0.3), ice = '#f6fafc', blue = '#2b5f9e', steel = '#c3cfd8'
    const slope = (k: number) => V(lerp(6.4, 0.9, k), 1.75 + 4.6 * (1 - k) ** 2.1, 0) // from the top, k = 0, to the edge, k = 1
    for (let i = 0; i < 12; i++) { const a = slope(i / 12), b = slope((i + 1) / 12), m = a.clone().lerp(b, 0.5), w = b.clone().sub(a), turn = Math.atan2(w.y, w.x), l = w.length() * 1.06; kit.box(hill, ice, l, 0.14, 0.8, m.x, m.y - 0.14, 0).rotation.z = turn; for (const s of [-1, 1]) kit.box(hill, blue, l, 0.3, 0.08, m.x, m.y - 0.14, s * 0.44).rotation.z = turn }
    for (const k of [0.04, 0.3, 0.6]) { const p = slope(k); for (const s of [-0.3, 0.3]) kit.rod(hill, steel, [p.x, -1.2, s], [p.x, p.y - 0.12, s], 0.09) }
    kit.box(hill, blue, 0.95, 0.75, 1.05, 6.75, 6.0, 0); kit.box(hill, kit.window, 0.97, 0.26, 0.8, 6.75, 6.3, 0); kit.box(hill, ice, 1.15, 0.12, 1.2, 6.75, 6.75, 0)
    kit.cut(hill, ice, [[1.5, -1.2], [1.5, 1.2], [0.9, 1.6], [0.2, 0.9], [-0.9, 0.2], [-1.6, -0.1], [-1.6, -1.2]], 1.5)
    const [bx, bz] = STAGE.bowl, bowlAt = V(bx, top(bx, bz), bz), bowl = kit.live(root, bowlAt.x, bowlAt.y, bowlAt.z), big = kit.live(bowl, 0, 2.05, 0)
    kit.lathe(bowl, steel, [[0, -0.6], [0.62, -0.6], [0.5, 0.12], [0.2, 0.3], [0.17, 1.35], [0.55, 1.75], [0.72, 2.12], [0, 2.05]], 0, 0, 0, 20)
    const tongues = [['#ff6a1c', 0.62, 1.9, 0], ['#ff9f2c', 0.46, 1.45, 0.16], ['#ffe27a', 0.3, 0.95, 0.3]].map(([c, r, h, z]) => { const g = kit.live(big, 0, 0, z as number), R = r as number, H = h as number; kit.lathe(g, kit.lit(c as string), [[0, 0], [R * 0.8, 0.02], [R, H * 0.2], [R * 0.72, H * 0.45], [R * 0.3, H * 0.75], [0, H]], 0, 0, 0, 12); return g }); kit.halo(big, '#ff9a3c', 9, 0, 0.8, 0, { always: true, strength: 0.8 })
    // The judges. Four of them agree.
    const jury = ['#2b5f9e', '#e2352c', '#f0b429', '#3fae6a'].map((c, i) => { const [x, z] = STAGE.jury[i], g = kit.live(root, x, top(x, z), z), d = doll(kit, g, c, { hat: i % 2 ? '#26222b' : undefined, scarf: i % 2 ? undefined : '#ffffff', skirt: i % 2 ? undefined : c }), card = kit.live(g, 0, 0.62, 0.06), arms = [-1, 1].map((s) => limb(kit, d, c, s)); kit.box(card, '#33405a', 0.44, 0.27, 0.02, 0, 0, -0.02); kit.sign(card, '20', 0.24, 0, 0.135, 0.0); for (const s of [-1, 1]) kit.rod(card, '#33405a', [s * 0.105, -0.27, 0.03], [s * 0.105, 0.02, -0.02], 0.014); bright(d, 0.85); bright(card); return { g, card, arms } })
    const nick = kit.live(root); kit.box(nick, '#33405a', 0.62, 0.3, 0.02, 0, 0, -0.02); kit.sign(nick, '19,5', 0.26, 0, 0.15, 0.0); bright(nick)

    // ---------- how he flies ----------
    const feet = (k: number) => slope(k).add(hill.position).add(V(0, 0.02 + 0.07 * k, 0)), START = 0.08, topAt = feet(START), slid = (t: number) => lerp(START, 1, part(t, PUSH, TABLE) ** 1.8), steep = (k: number) => { const w = slope(Math.min(1, k + 0.02)).sub(slope(Math.max(0, k - 0.02))); return Math.atan2(w.y, -w.x) }, edge = feet(1), landAt = V(1.7, top(1.7, 7.8), 7.8), stopAt = V(0.2, top(0.2, 6.95), 6.95), HOLD = V(-0.05, 0.66, 0.15) // he lands on the track that the others made
    const m4 = new T.Matrix4(), a = V(0, 0, 0), b = V(0, 0, 0), hand = V(0, 0, 0), out = V(0, 0, 0)
    const paper = (p: T.Vector3, to: T.Vector3) => root.worldToLocal(sheet.localToWorld(to.copy(p)))
    /** He makes himself small on the way down, with the torch up behind him. */
    const crouch = (t: number) => hold(t, PUSH, PUSH + 0.2, TABLE - 0.12, TABLE)
    /** Where the torch is. Everything else follows it, the camera too. */
    const flameAt = (t: number, out: T.Vector3): T.Vector3 => {
      if (t < CATCH) {
        const i = LEGS.findIndex(([, b]) => t <= b), k = i < 0 ? 5 : i; let u = far(t), y = HIGH[k]
        for (const n of [0, 2, 3, 4]) { const x = ramp(t, LEGS[n][1] - BOTH, LEGS[n][1] + BOTH); if (x > 0 && x < 1) { u = lerp(ends[n], begins[n + 1], x); y = lerp(HIGH[n] - (n === 2 ? NOD : 0), HIGH[n + 1], x) + (n === 2 ? 0.45 * hop(x, 0, 1) : 0) } }
        if (k === 2) y += trot(t) + leap(u) - NOD * ramp(t, LEGS[2][1] - 0.35, LEGS[2][1] - BOTH) * (t < LEGS[2][1] - BOTH ? 1 : 0)
        track(u, out).y += y
        const trip = part(t, LEGS[1][1] - 0.06, LEGS[2][0] - 0.02); if (t > LEGS[1][1] - 0.06 && t < LEGS[2][0]) { track(ends[1], a).y += HIGH[1]; track(begins[2], b).y += HIGH[2]; out.lerpVectors(a, b, trip); out.y += 0.8 * hop(trip, 0, 1) }
        const up = part(t, LEGS[5][1], CATCH); if (up > 0) { a.copy(out); b.copy(HOLD).multiplyScalar(size).add(topAt); out.lerpVectors(a, b, up); out.y += 2.6 * hop(up, 0, 1) }
        return out
      }
      if (t < TABLE) { const k = slid(t), c = steep(k); return out.copy(feet(k)).addScaledVector(a.copy(HOLD).lerp(b.set(0.36 * Math.sin(c) - 0.1 * Math.cos(c) + 0.1, 0.1 * Math.sin(c) + 0.36 * Math.cos(c) + 0.27, 0.15), crouch(t)), size) }
      if (t < PEN) { const k = part(t, TABLE, PEN); paper(tip(0, a), a); const q = edge.clone().addScaledVector(HOLD, size); return new T.CubicBezierCurve3(q, q.clone().add(V(-7, 1.2, 0)), a.clone().add(V(-3.2, -4.5, 0)), a.clone()).getPoint(1 - (1 - k) ** 1.15, out) }
      if (t < WRITTEN) return paper(tip(wrote(t), a), out)
      if (t < LAND) { const k = part(t, WRITTEN, LAND); paper(tip(ink, a), a); const z = landAt.clone().addScaledVector(HOLD, 3); return new T.CubicBezierCurve3(a.clone(), a.clone().add(V(4.5, 3, 0)), z.clone().add(V(8, 3.2, 0)), z).getPoint(k * (0.8 + 0.2 * k), out) }
      const k = 1 - (1 - part(t, LAND, LIT - 0.3)) ** 1.6; a.lerpVectors(landAt, stopAt, k); a.y = top(a.x, a.z); out.copy(a).addScaledVector(HOLD, 3); const x = part(t, LIT - 0.35, LIT); out.lerp(b.copy(bowlAt).add(V(0.1, 3.4, 0.1)), x).y += 0.9 * hop(x, 0, 1); return out
    }
    const look = (t: number, out: T.Vector3) => { out.set(0, 0, 0); for (let i = -3; i <= 3; i++) out.add(flameAt(Math.max(GO, t + i * 0.13), hand)); return out.multiplyScalar(1 / 7) }

    // ---------- sparks ----------
    const embers = dust(root, 230), RED: Tint = [1, 0.5, 0.14], FLAKE: Tint = [0.8, 0.88, 1], EM = 130
    const him: [number, number, number] = [0, 0, 0]
    const G = (n: number, k = 1): string => ['67:.5 71:.5 74:1 76:.5 74:.5 71:1', '72:.5 71:.5 69:1 71:.5 72:.5 74:1', '43:1 47:1 50:1 47:1', '48:1 45:1 50:1 38:1', '76:.5 78:.5 79:1 78:.5 76:.5 74:1', '72:.5 71:.5 69:.5 67:.5 69:1 66:1'][n].replace(/(\d+)(?=:)/g, (v) => `${+v + (k - 1) * 12}`)
    const bpm = 240 / P, solo = (i: number, n: number, voice: 'wood' | 'bell' | 'brass' | 'glass' | 'organ', vol: number, k = 1): Cue => [GO + i * P, () => sound.tune(G(n, k), { bpm, voice, vol })]
    const chord = (at: number, ns: number[], dur: number, vol = 0.045): Cue => [at, () => ns.forEach((n) => sound.note(n, { voice: 'organ', dur, vol }))]
    return {
      seconds: END,
      cues: [
        [0, () => sound.hiss({ from: 900, to: 260, dur: 2.2, vol: 0.12 })], [0.95, () => { sound.hiss({ from: 300, to: 2200, dur: 0.45, vol: 0.2 }); sound.note(55, { voice: 'glass', dur: 0.8, vol: 0.12 }) }],
        // One phrase each: whoever has the torch has the tune.
        solo(0, 0, 'wood', 0.15), solo(1, 1, 'bell', 0.11), solo(2, 2, 'brass', 0.13), solo(3, 3, 'brass', 0.13), solo(4, 4, 'glass', 0.13), solo(5, 4, 'glass', 0.1, 2), solo(6, 5, 'organ', 0.1),
        ...Array.from({ length: 26 }, (_, i): Cue => [GO + (i * P) / 4 + P / 8, () => sound.hiss({ from: 3600, to: 2400, dur: 0.07, vol: 0.03 })]), ...LEGS.slice(1).map(([at]): Cue => [at, () => sound.hiss({ from: 500, to: 1800, dur: 0.3, vol: 0.1 })]),
        [LEGS[1][1] - 0.05, () => { sound.glide(700, 240, { dur: 0.28, vol: 0.09 }); sound.note(36, { voice: 'wood', dur: 0.25, vol: 0.3 }); const p = track(ends[1]); sparks.burst(p.clone().setY(p.y + 0.3), { n: 30, colors: ['#ffffff', '#dcebf6'], up: 2.2, speed: 1.6 }) }],
        [LEGS[5][1], () => sound.glide(300, 1500, { dur: CATCH - LEGS[5][1], vol: 0.09 })], [CATCH, () => sound.note(79, { voice: 'wood', dur: 0.12, vol: 0.16 })], [PUSH, () => { sound.hiss({ from: 500, to: 3200, dur: TABLE - PUSH, vol: 0.2 }); sound.glide(90, 190, { dur: TABLE - PUSH, vol: 0.07 }) }], [TABLE, () => { sound.note(43, { voice: 'wood', dur: 0.4, vol: 0.3 }); sound.hiss({ from: 2600, to: 900, dur: 0.9, vol: 0.12 }) }],
        // Then everybody has it.
        ...[0, 1, 4, 5].flatMap((n, i): Cue[] => [[PEN + i * BAR, () => { sound.tune(G(n), { bpm: 240 / BAR, voice: 'brass', vol: 0.085 }); sound.tune(G(n, 2), { bpm: 240 / BAR, voice: 'glass', vol: 0.045 }) }], chord(PEN + i * BAR, [[43, 59, 62], [45, 60, 64], [40, 59, 64], [38, 57, 60]][i], BAR * 0.95), ...[0, 1, 2, 3].map((k): Cue => [PEN + (i + k / 4) * BAR, () => sound.note([[43, 50], [45, 52], [40, 47], [38, 45]][i][k % 2], { voice: 'wood', dur: 0.2, vol: 0.17 })])]),
        [WRITTEN, () => sound.glide(1500, 320, { dur: LAND - WRITTEN, vol: 0.055 })], [LAND, () => { sound.note(38, { voice: 'wood', dur: 0.3, vol: 0.3 }); sound.hiss({ from: 2400, to: 700, dur: 0.5, vol: 0.2 }); sparks.burst(landAt.clone().setY(landAt.y + 0.1), { n: 60, colors: ['#ffffff', '#dcebf6'], up: 2.4, speed: 2 }) }],
        [LIT, () => { sound.hiss({ from: 180, to: 1600, dur: 1.1, vol: 0.32 }); perform() }], chord(LIT, [43, 55, 59, 62, 67], 2.6, 0.055), [LIT, () => sound.tune('74:.5 74:.5 79:1 83:.5 86:2.5', { bpm: 250, voice: 'brass', vol: 0.09 })],
        ...[0, 1, 2, 3].map((i): Cue => [SCORES + i * 0.13, () => sound.note([72, 74, 76, 79][i], { voice: 'wood', dur: 0.12, vol: 0.16 })]), [SCORES + 0.75, () => { sound.note(46, { voice: 'brass', dur: 0.35, vol: 0.11 }); sound.note(45, { voice: 'brass', dur: 0.6, vol: 0.11, delay: 0.3 }) }],
      ],
      shots: [{ at: 0, turn: 0, pitch: 42, near: 1 }, { at: GO, turn: 16, pitch: 30, near: 0.36, target: him }, { at: GO + 2 * P, turn: 10, pitch: 28, near: 0.34, target: him }, { at: GO + 4 * P, turn: -10, pitch: 34, near: 0.46, target: him }, { at: GO + 6 * P, turn: -4, pitch: 26, near: 0.42, target: him }, { at: CATCH, turn: 4, pitch: 15, near: 0.44, target: him }, { at: TABLE, turn: 4, pitch: 11, near: 0.6, target: him }, { at: PEN + 0.1, turn: 0, pitch: 9, near: 1.04 }, { at: END, turn: 0, pitch: 9.5, near: 1.02 }],
      light: (t) => ({ night: 0.86 * hold(t, 0, 1.2, HOME + 0.1, END), sky: ['#0c1740', '#3c5a94'], sun: '#bcd0ff', much: 0.9 * hold(t, 0, 1.2, HOME + 0.1, END) }),
      play(t) {
        clock.t.value = t; clock.line.value = t < HOME ? lerp(3.4, -0.6, smooth(part(t, 0.15, 2.1))) : lerp(-0.6, 3.6, ramp(t, HOME, END - 0.05)); clock.off.value = part(t, HOME, END - 0.2); mounds.visible = clock.line.value < old.y; const bye = 1 - ramp(t, HOME, END - 0.3)
        name.lay(0.3, 0.36); sheet.position.copy(name.middle); front.crossVectors(name.right, name.rise); sheet.quaternion.setFromRotationMatrix(m4.makeBasis(name.right, name.rise, front)); sheet.scale.setScalar(name.size); sheet.updateWorldMatrix(true, false)
        flameAt(t, torch.position); torch.updateWorldMatrix(true, false); const burn = ramp(t, 0.95, 1.2) * (1 - ramp(t, LIT - 0.03, LIT + 0.05)); show(torch, burn > 0.01 ? 1 : 0, t > TABLE && t < LAND ? lerp(1.6, 1.15, ramp(t, PEN, PEN + 0.4)) : 1.5); flame.scale.set(1, (0.9 + 0.16 * Math.sin(t * 31) + 0.08 * Math.sin(t * 47)) * Math.max(0.01, burn), 1); torch.rotation.z = t > PEN && t < WRITTEN ? 0.9 : 0

        const grip = torch.localToWorld(b.set(0, -0.24, 0)).clone()
        /** Turns an arm so that its hand holds the torch: -1 is the left arm of a skier, 1 the right, 0 that of the lady. */
        const reachFor = (q: T.Object3D, s: number) => { const p = q.parent!; p.updateWorldMatrix(true, false); const v = p.worldToLocal(hand.copy(grip)).sub(q.position), rest = s ? V(0.03, -0.17, s * 0.015) : V(0.02, -0.185, 0), k = v.length() / rest.length(); q.quaternion.setFromUnitVectors(rest.normalize(), v.normalize()); q.scale.setScalar(Math.min(1.35, Math.max(0.8, k))) }

        // The runners. Whoever is not running stands waiting, or stands proud.
        const at = (g: T.Object3D, u: number, side = 0) => { track(u - 0.004, a); track(u + 0.004, b).sub(a); g.rotation.set(0, Math.atan2(-b.z, b.x), Math.atan2(b.y, Math.hypot(b.x, b.z)) * 0.7, 'YXZ'); track(u, g.position); g.position.x += Math.sin(g.rotation.y) * side; g.position.z += Math.cos(g.rotation.y) * side }
        team.forEach((s, i) => {
          if (!s) return
          const [from, to] = LEGS[i], run = t > from && t < to, u = (t <= from + BOTH ? begins[i] : Math.min(far(t), ends[i])) + (i === 1 ? 0 : 0.9 / long) * ramp(t, to + BOTH, to + 0.8) - 0.12 / long, small = i === 4 ? 0.68 : 1; at(s.g, u, SIDE[i]); show(s.g, pop(part(t, i ? from - 1 : 0.2, i ? from - 0.6 : 0.6)) * bye, size * small)
          const k = t * 17, pump = run ? hold(t, from + BOTH, from + 0.4, to - 0.4, to - BOTH) : 0, wave = hold(t, to + 0.3, to + 0.6, HOME, END), [inner, outer] = SIDE[i] > 0 ? [s.armL, s.armR] : [s.armR, s.armL]
          for (const q of [inner, outer]) q.scale.setScalar(1); inner.rotation.set(0, 0, 0.4 + 2.1 * wave + 0.4 * Math.abs(Math.sin(t * 7 + i)) * wave); outer.rotation.set(0, 0, 0.4 + 1.1 * Math.sin(k) * pump + (i !== 1 ? (2.3 + 0.25 * Math.sin(t * 11 + i)) * wave : 0)); s.top.rotation.z = -0.12 - 0.34 * pump + 0.1 * Math.sin(k) * pump; s.body.position.y = 0.03 * Math.abs(Math.sin(k)) * pump; s.body.rotation.set(0, 0, 0)
          // The hand is where the torch is: it reaches for it before it comes, and lets go when somebody else has it.
          if (t > (i ? from - 0.4 : 0.6) && t < (i === 1 ? to - 0.06 : to + BOTH)) reachFor(inner, SIDE[i] > 0 ? -1 : 1)
          if (i === 1) { const f = ramp(t, to - 0.12, to + 0.08); s.body.rotation.z = -1.35 * f; s.body.position.y += 0.06 * f + 0.02 * Math.sin(t * 9) * f; if (t > to + 0.1) { s.armL.rotation.set(0, 0, 2.6); s.armR.rotation.set(0, 0, 2.2 + 0.5 * Math.sin(t * 8)) } }
        })
        { // It had only come to look.
          const [from, to] = LEGS[2], run = t > from && t < to - BOTH, u = t <= from ? begins[2] : Math.min(far(t), ends[2]); at(beast.g, u - 0.78 / long); const go = pop(part(t, 1.6, 2)) * bye; show(beast.g, go, 1.9); const stare = hold(t, from - 0.3, from - 0.24, from, from + 0.15)
          beast.walk(t * 21, run ? 0.75 : 0); beast.g.position.y += trot(t) + (run ? leap(u) : 0); if (run) beast.g.rotation.z += 0.28 * (leap(u + 0.3 / long) - leap(u - 0.3 / long)); beast.head.rotation.z = t < from - 0.35 ? -0.9 * (1 - ramp(t, from - 0.7, from - 0.4)) : t > from ? 0.02 - 0.5 * hold(t, to - 0.35, to - BOTH, to - BOTH + 0.05, to + 0.1) : 0.05 + 0.25 * stare; beast.g.rotation.y += t < from ? 0.9 * (1 - ramp(t, from - 0.1, from)) : 0
          if (t > to) { const k = ramp(t, SCORES - 0.6, SCORES - 0.2); beast.g.rotation.y += 0.5 * ramp(t, to, to + 0.4); if (k > 0) { const [x, z] = STAGE.elk; show(beast.g, pop(k) * bye, 2.7); beast.g.position.set(x, top(x, z), z); beast.g.rotation.set(0, -0.85, 0); beast.head.rotation.z = 0.05 - 0.35 * hop(t, SCORES + 0.75, SCORES + 1.2) } }
          show(nick, pop(part(t, SCORES + 0.7, SCORES + 0.9)) * bye, 3.8); nick.position.set(beast.g.position.x + 0.5, beast.g.position.y + 3.3, beast.g.position.z + 1.2); nick.rotation.z = 0.08 + 0.1 * boing(t, SCORES + 0.8, 14, 4)
        }
        { const [from, to] = LEGS[5], run = t > from && t < to, u = (t <= from + BOTH ? begins[5] : far(t)) - 0.05 / long; at(gran, u, SIDE[5]); show(gran, pop(part(t, from - 1, from - 0.6)) * bye, 2.1); kick.rotation.z = run ? 1.1 * Math.sin(t * 15) : 0; her.rotation.x = run ? 0.16 : -0.1 * ramp(t, to, to + 0.3); arm.scale.setScalar(1); arm.rotation.set(-2.9 * ramp(t, to, to + 0.15), 0, t > to + 0.1 ? 0.3 * Math.sin(t * 12) : 0); if (t > from - 0.4 && t < to + 0.05) reachFor(arm, 0) }

        // The hill comes up out of the snow. The jumper does not look down.
        const up = pop(part(t, LEGS[5][0] - 0.4, LEGS[5][0] + 0.4)) * bye; hill.visible = up > 0.01; hill.scale.set(1, Math.max(0.01, up), 1); show(bowl, pop(part(t, LEGS[5][0], LEGS[5][0] + 0.7)) * bye, 1.45)
        const g = last.g, air = t > TABLE && t < LAND, s = t < PEN ? lerp(size, name.size * 0.62, ramp(t, TABLE, PEN)) : t < WRITTEN ? name.size * 0.62 : lerp(name.size * 0.62, 3, ramp(t, WRITTEN, LAND)); show(g, up > 0.9 ? bye : 0, s); g.position.copy(torch.position)
        // In the letters he hangs below the line that he draws.
        const w0 = ramp(t, PEN - 0.35, PEN) * (1 - ramp(t, WRITTEN, WRITTEN + 0.35)); g.position.addScaledVector(HOLD, -s * (1 - w0)).addScaledVector(name.right, s * 0.2 * w0).addScaledVector(name.rise, -s * 0.42 * w0)
        if (t < TABLE) g.position.copy(feet(slid(t))); if (t >= LAND) { const k = 1 - (1 - part(t, LAND, LIT - 0.3)) ** 1.6; g.position.lerpVectors(landAt, stopAt, k); g.position.y = top(g.position.x, g.position.z) }
        const climb = t < TABLE ? steep(slid(t)) : 0, open = ramp(t, TABLE, TABLE + 0.2)
        // He starts to the left, turns over, and flies to the right for the rest of the way.
        const tilt = t < TABLE ? climb : t < PEN ? lerp(steep(1), 0.45, open) : t < WRITTEN ? 0.16 + 0.12 * Math.sin((t - PEN) * 2.3) : lerp(0.5, -0.45, ramp(t, WRITTEN, LAND - 0.15)) * (1 - ramp(t, LAND - 0.12, LAND + 0.05))
        g.rotation.set(0, t < TABLE ? Math.PI : t < PEN ? lerp(Math.PI, 0, ramp(t, PEN - 0.4, PEN)) : t < WRITTEN ? facing() : lerp(0, Math.PI, ramp(t, WRITTEN + 0.25, WRITTEN + 0.6)), tilt, 'YXZ')
        last.body.rotation.z = air ? -0.55 * open : -climb * 0.75 * (1 - ramp(t, PUSH, PUSH + 0.25)); last.body.position.y = 0; last.top.rotation.z = air ? lerp(-0.1, -0.35, open) : t < TABLE ? -0.1 - 0.65 * crouch(t) : lerp(-0.7, 0.05, ramp(t, LAND, LAND + 0.4)); for (const q of [last.armL, last.armR]) { q.scale.setScalar(1); q.rotation.set(0, 0, air ? -0.5 : t > LIT ? 2.7 : 0.3) } if (t > CATCH - 0.3 && t < LIT - 0.33) reachFor(t > PEN - 0.2 && t < WRITTEN + 0.4 ? last.armR : last.armL, t > PEN - 0.2 && t < WRITTEN + 0.4 ? 1 : -1); if (t > LIT + 0.1) g.position.y += 0.35 * Math.abs(Math.sin((t - LIT) * 7)) * hold(t, LIT + 0.1, LIT + 0.3, SCORES + 0.6, SCORES + 0.9)

        const blaze = pop(part(t, LIT, LIT + 0.35)) * bye; big.visible = blaze > 0.01; big.scale.setScalar(Math.max(0.01, blaze * (1 + 0.6 * hop(t, LIT + 0.05, LIT + 0.8)))); tongues.forEach((q, i) => { q.scale.set(1 + 0.05 * Math.sin(t * 23 + i * 2), 1 + 0.12 * Math.sin(t * 19 + i * 2.4) + 0.07 * Math.sin(t * 33 + i), 1); q.rotation.z = 0.06 * Math.sin(t * 12 + i * 2) })
        jury.forEach(({ g, card, arms }, i) => { show(g, pop(part(t, WRITTEN - 0.4 + i * 0.1, WRITTEN + i * 0.1)) * bye, 4.6); const k = pop(part(t, SCORES + i * 0.13, SCORES + 0.2 + i * 0.13)); show(card, k); card.position.y = lerp(0.3, 0.74, k); arms.forEach((q) => (q.rotation.x = -2.6 * k)); g.position.y = top(g.position.x, g.position.z) + 0.25 * Math.abs(Math.sin(t * 8 + i)) * hold(t, LIT, LIT + 0.1, SCORES - 0.1, SCORES) })

        // Snow in the air at first, then glowing dust from the flame.
        for (let i = 0; i < embers.n; i++) {
          if (i < EM) { const life = 0.9 + 0.5 * dice(i, 1), n = Math.floor((t - dice(i, 2) * life) / life), t0 = (n + dice(i, 2)) * life, k = (t - t0) / life, live = t0 > 1.1 && t0 < LIT - 0.05; if (!live) { embers.put(i, a.set(0, -9, 0), 0, RED, 0); continue } flameAt(t0, out); const w = t0 > PEN && t0 < WRITTEN ? 1.5 : 1; out.x += (dice(i, n) - 0.5) * 1.4 * k * w; out.y += (0.5 * dice(n, i) - 0.1) * k * 2 * w - 2.1 * k * k * w; out.z += (dice(n + 7, i) - 0.5) * k; embers.put(i, out, 0.07 * w * (1 - k * 0.6), RED, (1 - k) * 1.2) }
          else { const k = (t * 0.22 + dice(i, 5)) % 1, on = hold(t, 0.1, 0.6, 1.9, 2.8); embers.put(i, out.set((dice(i, 6) - 0.5) * 46 + Math.sin(t + i), lerp(13, 0.5, k), (dice(i, 7) - 0.5) * 42), 0.13, FLAKE, on) }
        }
        embers.send()
        look(Math.min(t, TABLE), a); him[0] = a.x; him[1] = a.y - 0.2; him[2] = a.z
      },
    }
  },
})
