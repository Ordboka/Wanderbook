// Bigger pieces of the Bodø scene: running water, birds, a mountain with a hole, trolls and a spy plane.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import { clock, type Kit, type P2, type P3 } from '@/engine/kit'

/** A white-tailed eagle, about 2 wide with its wings out. Faces +x. */
export function eagle(kit: Kit, p: T.Object3D, size = 1, moves = true) {
  const part = (q: T.Object3D, x = 0, y = 0, z = 0) => (moves ? kit.live(q, x, y, z) : kit.group(q, x, y, z))
  const g = part(p), brown = '#6b4c34'
  g.scale.setScalar(size)
  kit.ball(g, brown, 0.24, 0, 0, 0, 0.12, 0.13); kit.ball(g, '#d9c49c', 0.1, 0.25, 0.07, 0); kit.cone(g, '#f5b92e', 0.05, 0.15, 0.33, 0.05, 0, 7).rotation.z = -Math.PI / 2 - 0.35
  for (const s of [-0.35, 0, 0.35]) { const f = kit.box(g, '#ffffff', 0.32, 0.03, 0.1, -0.33, -0.02, s * 0.28); f.rotation.y = s }
  for (const s of [-1, 1]) { kit.ball(g, '#22202b', 0.017, 0.31, 0.1, s * 0.06); kit.rod(g, '#f5b92e', [0.02, -0.08, s * 0.05], [0.06, -0.24, s * 0.04], 0.02) }
  const wings = [-1, 1].map((s) => {
    const w = part(g, 0.03, 0.05, s * 0.09)
    kit.box(w, brown, 0.32, 0.04, 0.62, -0.02, 0, s * 0.31); kit.box(w, '#8a6646', 0.1, 0.05, 0.6, 0.12, 0, s * 0.3)
    for (let i = 0; i < 5; i++) kit.box(w, '#463122', 0.06, 0.028, 0.3, 0.11 - i * 0.065, 0, s * (0.74 - i * 0.02)).rotation.y = s * (0.2 - i * 0.12)
    return w
  })
  return Object.assign(g, {
    flap(k: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * k)) },
    fold(k: number) { wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * -1.45 * k; w.scale.z = 1 - 0.5 * k }) },
  })
}

const noise = `
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`
export interface Whirl { x: number; z: number; r: number; deep: number }

/** `place` says where a point beside the group stands on the map.
 * The current: a sea with real holes in it, a stream running out of the fjord and a funnel in every hole.
 * `inner` are the funnels in the fjord, for when the tide has turned and the same stream runs the other way. */
export function current(kit: Kit, root: T.Object3D, group: T.Object3D, R: number, outer: Whirl[], inner: Whirl[], sea: T.Material, place: (x: number, z: number) => P2) {
  // The sea is a disc with round holes. The funnels hang down inside them.
  const shape = new T.Shape().absarc(0, 0, R, 0, TAU)
  for (const w of [...outer, ...inner]) { const [x, z] = place(w.x, w.z); shape.holes.push(new T.Path().absarc(x, -z, w.r, 0, TAU)) }
  kit.mesh(root, new T.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false, curveSegments: 72 }).rotateX(-Math.PI / 2), sea, 0, -0.16, 0)

  /** One direction of the tide. The way in is the way out, turned round about the middle of the strait. */
  const run = (whirls: Whirl[], back: boolean, calm: string) => {
    const u = { time: clock.time, power: { value: back ? 0 : 1 }, level: { value: 0.34 }, base: { value: 0 } }
    const funnels = whirls.map((w, k) => {
      const g = kit.live(group, w.x - group.position.x, 0.008, w.z - group.position.z), n = 18
      const line = Array.from({ length: n + 1 }, (_, i) => { const q = i / n; return new T.Vector2(0.02 + (w.r - 0.02 + 0.03) * q, 0.012 - w.deep * (1 - q) ** 2.1) })
      const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, side: T.DoubleSide })
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u)
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=uv;')
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vW;uniform float time,power;${noise}`).replace('#include <color_fragment>', `
          float v=vW.y,a=vW.x*6.28318,spin=time*${(2.2 + k * 0.5).toFixed(2)};
          float arm=sin(a*3.+v*9.+spin*1.5)+.45*sin(a*5.+v*17.+spin*2.2);
          float bits=vn(vec2(cos(a+v*3.+spin*.5),sin(a+v*3.+spin*.5))*5.+v*9.);
          vec3 c=mix(vec3(.012,.07,.13),vec3(.05,.34,.44),smoothstep(.1,.75,v));
          c=mix(c,vec3(.2,.6,.66),smoothstep(.72,1.,v)*.7);
          float foam=smoothstep(.45,1.05,arm+bits*.7-.25)*smoothstep(.12,.45,v);
          c=mix(c,vec3(.93,1.,.99),foam*.9);
          c=mix(${calm},c,smoothstep(.0,.5,power));
          diffuseColor.rgb=c;`)
      }
      // three only passes uv along when something asks for it
      m.defines = { ...m.defines, USE_UV: '' }
      const mesh = new T.Mesh(new T.LatheGeometry(line, 48), m)
      mesh.userData.keep = true
      g.add(mesh)
      return g
    })

    // The stream lies just above the sea: out through the narrows, spreading, round the funnels.
    const pos: number[] = [], uv: number[] = [], ix: number[] = [], NX = 22, NZ = 60, z0 = -2.7, z1 = 6.4
    const half = (z: number) => (z < -0.4 ? 1.25 : 1.25 + 2.3 * Math.sin(Math.min(1, (z + 0.4) / 4) * 1.57) - Math.max(0, z - 4) * 0.35)
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const z = z0 + ((z1 - z0) * j) / NZ, k = (i / NX) * 2 - 1; pos.push(k * half(z), 0, z); uv.push(k, j / NZ); if (i < NX && j < NZ) { const a = j * (NX + 1) + i; ix.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2) } }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix)
    const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, transparent: true, depthWrite: false })
    m.defines = { ...m.defines, USE_UV: '' }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;varying vec2 vP;uniform float level,base;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=uv;vP=position.xz;transformed.y=.02+base+level*(1.-smoothstep(-1.9,1.2,position.z));')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vW;varying vec2 vP;uniform float time,power;${noise}`).replace('#include <color_fragment>', `
        float t=time*1.5;vec2 q=vec2(vW.x*5.,vP.y*.9-t);
        float bend=vn(vec2(vW.x*2.,vP.y*.6-t*.4))*1.6;
        float line=vn(vec2(q.x*2.2+bend,q.y))*.6+vn(vec2(q.x*4.5+bend*2.,q.y*1.7))*.4;
        float near=0.,arm=0.;
        ${whirls.map((w) => (back ? { ...w, x: -w.x, z: -1.5 - w.z } : w)).map((w) => `{vec2 e=vP-vec2(${w.x.toFixed(3)},${w.z.toFixed(3)});float d=length(e)/${w.r.toFixed(3)};if(d<1.)discard;float n=1.-smoothstep(1.,1.75,d);float a=atan(e.y,e.x);near=max(near,n);arm+=n*(.5+.5*sin(a*3.+d*7.+time*2.6));}`).join('\n      ')}
        float edge=1.-smoothstep(.62,1.,abs(vW.x)),ends=1.-smoothstep(3.6,6.3,vP.y);
        float foam=smoothstep(.56,.72,mix(line,arm*.62+line*.35,near*.8)+.1*(1.-smoothstep(-1.,1.5,vP.y)));
        diffuseColor.rgb=mix(vec3(.13,.55,.62),vec3(.95,1.,1.),foam);
        diffuseColor.a=edge*ends*(.3+.65*foam)*(.12+.88*min(1.,power));`)
    }
    const stream = new T.Mesh(g, m)
    stream.userData.keep = true; stream.frustumCulled = false; stream.position.set(-group.position.x, 0, -group.position.z - (back ? 1.5 : 0)); stream.rotation.y = back ? Math.PI : 0
    group.add(stream)
    return (power: number, level: number, base = 0) => {
      u.power.value = power; u.level.value = level; u.base.value = base; stream.visible = power > 0.005
      for (const f of funnels) { f.visible = !back || power > 0.005; f.scale.y = Math.max(0.01, power); f.position.y = 0.008 + base }
    }
  }
  const ebb = run(outer, false, 'vec3(.045,.225,.36)'), flood = run(inner, true, 'vec3(.056,.326,.435)')
  /** `power` runs out to sea, `rush` into the fjord. `level` is how high the fjord stands. */
  return { set(power: number, level: number, rush = 0) { ebb(power, level); flood(rush, 0.3 * rush, level) } }
}

/** A dome of rock with a tunnel through it, along z. `back` closes the tunnel and makes it a cave. */
export function pierced(kit: Kit, p: T.Object3D, { w = 1.3, h = 1.8, d = 0.5, hole = [0, 0.95, 0.3, 0.38] as [number, number, number, number], colors = ['#7f9a5e', '#8b8f8d', '#9a9da0', '#a7a9aa'], back = false as boolean, inside = (back ? ['#5d5752', '#3b3634'] : ['#c3b8a6']) as string[], seed = 1 } = {}) {
  const [hx, hy, hw, hh] = hole, N = 20, slices: [number, number][] = [[-1.35, 0.6], [-0.85, 0.9], [0, 1], [0.85, 0.9], [1.35, 0.6]]
  const pos: number[] = [], col: number[] = [], c = new T.Color()
  const tri = (a: P3, b: P3, e: P3, tone?: string) => { const y = (a[1] + b[1] + e[1]) / 3 / h; c.set(tone ?? colors[Math.min(colors.length - 1, Math.floor(y * colors.length))]).multiplyScalar(0.86 + 0.26 * dice(a[0] * 7 + b[2], a[1] * 5 + e[0])); for (const v of [a, b, e]) { pos.push(...v); col.push(c.r, c.g, c.b) } }
  const outer = (i: number, k: number): P3 => { const a = (i / N) * TAU, [z, s] = slices[k], r = 1 + 0.2 * (dice(i % N, k + seed) - 0.5), x = Math.cos(a) * w * s * r, y = Math.sin(a) > 0 ? hy * 0.5 + (h * s - hy * 0.5) * Math.sin(a) ** 0.8 * r : hy * 0.5 * (1 + Math.sin(a) * 1.4); return [x, Math.max(0, y), z * d * (0.75 + 0.5 * dice(k, (i % N) + seed))] }
  const inner = (i: number, k: number): P3 => { const a = (i / N) * TAU; return [hx + Math.cos(a) * hw, Math.max(0.03, hy + Math.sin(a) * hh), slices[k][0] * d * 0.98] }
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 4; k++) {
      const A = outer(i, k), B = outer(i + 1, k), C = outer(i, k + 1), D = outer(i + 1, k + 1); tri(A, B, C); tri(B, D, C)
      const a = inner(i, k), b = inner(i + 1, k), e = inner(i, k + 1), f = inner(i + 1, k + 1), tone = inside[0]; tri(a, e, b, tone); tri(b, e, f, tone)
    }
    tri(outer(i, 4), outer(i + 1, 4), inner(i, 4)); tri(outer(i + 1, 4), inner(i + 1, 4), inner(i, 4))
    if (back) tri(inner(i, 1), inner(i + 1, 1), [hx, hy, slices[1][0] * d], inside.at(-1))
    tri(outer(i + 1, 0), outer(i, 0), inner(i, 0)); tri(outer(i + 1, 0), inner(i, 0), inner(i + 1, 0))
  }
  return kit.mesh(p, kit.colored(pos, col), '#ffffff')
}

const STONE = '#92969b'
/** Hestmannen on his horse. Faces +x, about 1.5 tall. */
export function horseman(kit: Kit, p: T.Object3D, stone = false) {
  const g = kit.live(p), c = (v: string) => (stone ? STONE : v)
  kit.ball(g, c('#4b3a3a'), 0.42, 0, 0.62, 0, 0.21, 0.19); kit.rod(g, c('#4b3a3a'), [0.3, 0.68, 0], [0.52, 1.02, 0], 0.11); kit.ball(g, c('#4b3a3a'), 0.17, 0.62, 1.04, 0, 0.09, 0.085)
  for (const s of [-1, 1]) kit.cone(g, c('#4b3a3a'), 0.035, 0.12, 0.53, 1.1, s * 0.05, 5)
  kit.tube(g, c('#e8dcc4'), [[0.5, 1.14, 0], [0.38, 0.98, 0], [0.24, 0.82, 0]], 0.05); kit.tube(g, c('#e8dcc4'), [[-0.38, 0.7, 0], [-0.58, 0.62, 0], [-0.64, 0.36, 0]], 0.055)
  const legs = [[-0.26, -0.1], [-0.26, 0.1], [0.24, -0.1], [0.24, 0.1]].map(([x, z]) => { const l = stone ? kit.group(g, x, 0.5, z) : kit.live(g, x, 0.5, z); kit.box(l, c('#4b3a3a'), 0.09, 0.5, 0.09, 0, -0.5, 0); return l })
  // The rider: red cloak, tall hat, and a nose to be proud of.
  kit.cone(g, c('#c23b2e'), 0.26, 0.62, -0.04, 0.72, 0, 9); kit.ball(g, c('#d9a878'), 0.14, 0, 1.36, 0); kit.ball(g, c('#d08d62'), 0.05, 0.16, 1.34, 0, 0.045); kit.cone(g, c('#2f3a52'), 0.17, 0.34, -0.02, 1.42, 0, 9); kit.ball(g, c('#5b4030'), 0.12, 0.03, 1.25, 0, 0.1, 0.12)
  if (!stone) for (const s of [-1, 1]) kit.ball(g, '#22202b', 0.018, 0.13, 1.4, s * 0.055)
  const bow = stone ? kit.group(g, 0.3, 1.12, 0) : kit.live(g, 0.3, 1.12, 0)
  kit.tube(bow, c('#8a5a30'), [[-0.06, 0.4, 0], [0.09, 0.2, 0], [0.12, 0, 0], [0.09, -0.2, 0], [-0.06, -0.4, 0]], 0.024); kit.rod(bow, c('#f4ead2'), [-0.06, 0.4, 0], [-0.06, -0.4, 0], 0.008); kit.rod(g, c('#c23b2e'), [0, 1.14, 0.1], [0.32, 1.12, 0.02], 0.05)
  return Object.assign(g, { legs, bow, gallop(k: number) { if (!stone) legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i < 2 ? 0 : 2.4) + (i % 2) * 0.5) * 0.75)) } })
}
/** Lekamøya, the maiden everybody ran after. Faces +x, about 1.2 tall. */
export function maiden(kit: Kit, p: T.Object3D, stone = false) {
  const g = kit.live(p), c = (v: string) => (stone ? STONE : v)
  kit.lathe(g, c('#3f8f86'), [[0.27, 0], [0.24, 0.1], [0.13, 0.55], [0.12, 0.72], [0.06, 0.82], [0, 0.84]], 0, 0.05, 0, 12); kit.box(g, c('#f7efdc'), 0.05, 0.42, 0.2, 0.16, 0.16, 0).rotation.z = 0.25
  kit.ball(g, c('#f0c09a'), 0.13, 0.02, 0.98, 0); kit.ball(g, c('#eec15a'), 0.14, -0.03, 1.02, 0, 0.12, 0.14)
  kit.tube(g, c('#eec15a'), [[-0.1, 1, 0.04], [-0.32, 0.96, 0.05], [-0.55, 0.82, 0.02]], 0.055); kit.tube(g, c('#eec15a'), [[-0.1, 0.96, -0.05], [-0.3, 0.86, -0.06], [-0.48, 0.7, -0.05]], 0.05)
  if (!stone) for (const s of [-1, 1]) kit.ball(g, '#22202b', 0.015, 0.14, 1, s * 0.05)
  for (const s of [-1, 1]) kit.rod(g, c('#f7efdc'), [0, 0.76, s * 0.1], [0.3, 0.8, s * 0.24], 0.04)
  return g
}

/** The U-2: a jet engine with the wings of a glider. Faces +x, 2.6 wide. */
export function u2(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), ink = '#262b36'
  kit.ball(g, ink, 0.72, 0, 0.24, 0, 0.1, 0.1); kit.cone(g, ink, 0.05, 0.2, 0.66, 0.24, 0, 8).rotation.z = -Math.PI / 2; kit.ball(g, '#8fb7cf', 0.12, 0.4, 0.32, 0, 0.06, 0.06)
  for (const s of [-1, 1]) { kit.area(g, ink, [[0.12, s * 0.06], [-0.2, s * 0.06], [-0.1, s * 1.3], [0.02, s * 1.3]].map(([a, b]): P2 => [a, b]), { y: 0.25, h: 0.03, soft: false }); kit.area(g, ink, [[-0.48, 0], [-0.66, 0], [-0.62, s * 0.36], [-0.54, s * 0.36]], { y: 0.3, h: 0.025, soft: false }); kit.ball(g, '#e4573d', 0.03, -0.04, 0.27, s * 1.28) }
  kit.cut(g, ink, [[-0.42, 0.27], [-0.7, 0.27], [-0.74, 0.62], [-0.6, 0.62]], 0.03); kit.rod(g, '#8b93a0', [0.1, 0, 0], [0.1, 0.2, 0], 0.02); kit.ball(g, '#22202b', 0.05, 0.1, 0.05, 0); kit.ball(g, '#22202b', 0.03, -0.45, 0.08, 0); kit.rod(g, '#8b93a0', [-0.45, 0.05, 0], [-0.45, 0.2, 0], 0.015)
  return g
}

/** An outline pushed outwards (or inwards) by `by`, already smoothed. */
export function swell(outline: P2[], by: number): P2[] {
  const pts = new T.SplineCurve([...outline, outline[0]].map(([a, b]) => new T.Vector2(a, b))).getPoints(outline.length * 7).slice(0, -1), n = pts.length
  let area = 0
  pts.forEach((v, i) => { const w = pts[(i + 1) % n]; area += v.x * w.y - w.x * v.y })
  return pts.map((v, i): P2 => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, s = (Math.sign(area) * by) / l; return [v.x + dy * s, v.y - dx * s] })
}
