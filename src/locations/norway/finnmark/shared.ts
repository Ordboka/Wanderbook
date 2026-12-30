// What more than one place in Finnmark needs.
import * as T from 'three'
import { TAU, dice, ramp } from '@/engine/ease'
import { clock, type Kit } from '@/engine/kit'

/** Curtains of northern light over the island: [middle x, y, z, length, height, seed]. They show on a dark night. */
export function aurora(kit: Kit, root: T.Object3D, every: (f: (t: number) => void) => void, night: () => number, ...veils: number[][]) {
  for (const [cx, cy, cz, len, tall, seed] of veils) {
    const n = 110, P: number[] = [], U: number[] = [], I: number[] = []
    for (let i = 0; i <= n; i++) { const k = i / n, x = cx + (k - 0.5) * len, z = cz + 2.2 * Math.sin(k * 7 + seed) + 0.9 * Math.sin(k * 17 + seed), y = cy + 0.7 * Math.sin(k * 5 + seed); P.push(x, y, z, x + 0.6, y + tall, z - 0.8); U.push(k, 0, k, 1); if (i < n) { const q = i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I)
    const veil = kit.mesh(root, g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { time: clock.time, night: clock.night },
      vertexShader: 'varying vec2 v;uniform float time;void main(){v=uv;vec3 p=position;p.z+=sin(uv.x*11.+time*.5)*.6;p.y+=sin(uv.x*7.+time*.35)*.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'varying vec2 v;uniform float time,night;void main(){float s=.6+.25*sin(v.x*60.+time*.9+sin(v.x*19.)*3.)+.15*sin(v.x*131.-time*1.3);float u=smoothstep(0.,.1,v.y)*pow(1.-v.y,1.8),e=smoothstep(0.,.2,v.x)*smoothstep(1.,.8,v.x);gl_FragColor=vec4(mix(vec3(.2,1.,.55),vec3(.5,.3,1.),smoothstep(.15,.9,v.y)),s*u*e*night*.42);}',
    }))
    veil.userData.keep = true; veil.frustumCulled = false
    every(() => (veil.visible = night() > 0.3))
  }
}

/** The mountain birch: small, golden in autumn, and bent by the wind. */
export const birch = (kit: Kit, colors = ['#93a845', '#a9b34b', '#7f9d47']) => (p: T.Object3D, x: number, z: number, h: number, y: number) => { const g = kit.is('tree', kit.group(p, x, y, z)), c = colors[Math.floor(dice(x, z) * colors.length)]; g.scale.setScalar(h); g.rotation.set(0, x * 7, 0.18); kit.disk(g, '#e8e3d8', 0.03, 0.42, 0, 0, 0, 0.022, 5); kit.ball(g, c, 0.17, 0.02, 0.5, 0, 0.14); kit.ball(g, c, 0.11, -0.12, 0.4, 0.05, 0.09) }
/** The pine, about as far north as it gets. */
export const pine = (kit: Kit) => (p: T.Object3D, x: number, z: number, h: number, y: number) => { const g = kit.group(p, x, y, z); g.scale.setScalar(h); kit.disk(g, '#9a6242', 0.045, 0.5, 0, 0, 0, 0.035, 6); kit.ball(g, '#3f7350', 0.2, 0, 0.58, 0, 0.17); kit.ball(g, '#4a8058', 0.14, 0.05, 0.76, 0.03, 0.13) }
/** A Sámi tent, for a herder on the way. */
export function lavvu(kit: Kit, p: T.Object3D, x: number, y: number, z: number, size = 1, cloth = '#e9dfc9') {
  const g = kit.group(p, x, y, z); g.scale.setScalar(size)
  kit.cone(g, cloth, 0.27, 0.5, 0, -0.03, 0, 9); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; kit.rod(g, '#7a5a42', [Math.cos(a) * 0.05, 0.38, Math.sin(a) * 0.05], [-Math.cos(a) * 0.06, 0.62, -Math.sin(a) * 0.06], 0.009) } kit.box(g, '#8a5a3a', 0.12, 0.22, 0.03, 0, 0, 0.235).rotation.x = -0.45
  return g
}
/** Smoke from a chimney, for as long as somebody is home. */
export function smoke(kit: Kit, root: T.Object3D, every: (f: (t: number) => void) => void, x: number, y: number, z: number, n = 3, size = 1, color = '#f1f1ee') {
  const puffs = Array.from({ length: n }, () => { const g = kit.live(root); kit.ball(g, color, 0.07); return g })
  every((t) => puffs.forEach((p, i) => { const k = (t * 0.16 + i / n) % 1; p.position.set(x + k * 0.35 * size, y + k * 0.8 * size, z); p.scale.setScalar(Math.max(0.001, size * (0.5 + 1.3 * k) * (1 - k) * 1.6)) }))
}
export interface Trip { g: T.Object3D; c: T.CatmullRomCurve3; v: number; k: number; dir: number; side: number }
/** Cars that go up and down their road, and turn where nobody sees it. `deck` is how high they drive. */
export function traffic(every: (f: (t: number, dt: number) => void) => void, cars: Trip[], deck: (x: number, z: number) => number, grow = 1) {
  const v = new T.Vector3(), d = new T.Vector3()
  every((_, dt) => {
    for (const c of cars) {
      c.k += c.dir * c.v * dt
      if (c.k > 1 || c.k < 0) { c.dir = -c.dir; c.k = Math.min(1, Math.max(0, c.k)) }
      c.c.getPointAt(c.k, v); c.c.getTangentAt(c.k, d).multiplyScalar(c.dir)
      const x = v.x - d.z * c.side, z = v.z + d.x * c.side, y = deck(x, z), ahead = deck(x + d.x * 0.18, z + d.z * 0.18), behind = deck(x - d.x * 0.18, z - d.z * 0.18)
      c.g.position.set(x, Math.max(y, (ahead + behind) / 2), z); c.g.rotation.set(0, -Math.atan2(d.z, d.x), Math.atan2(ahead - behind, 0.36), 'YXZ')
      c.g.scale.setScalar(Math.max(0.001, grow * ramp(Math.min(c.k, 1 - c.k) * c.c.getLength(), 0, 0.3)))
    }
  })
}
/** A camper van: every second vehicle on the way to the North Cape. */
export const camper = (kit: Kit, root: T.Object3D) => { const g = kit.live(root); kit.box(g, '#f4f2ea', 0.34, 0.17, 0.15, -0.02, 0.05, 0); kit.box(g, '#f4f2ea', 0.12, 0.1, 0.14, 0.18, 0.04, 0); kit.box(g, '#c9773a', 0.345, 0.025, 0.155, -0.02, 0.1, 0); kit.box(g, '#33405a', 0.08, 0.05, 0.145, 0.2, 0.11, 0); for (const u of [-0.12, 0.16]) kit.box(g, '#22202b', 0.07, 0.07, 0.16, u, 0, 0); return g }
export const smallCar = (kit: Kit, root: T.Object3D, color: string, size = 0.5) => { const g = kit.live(root), m = kit.car(g, color); m.scale.setScalar(size); return g }
/** The small plane that is the bus up here. */
export function plane(kit: Kit, root: T.Object3D) {
  const g = kit.live(root); kit.ball(g, '#f4f4f1', 0.34, 0, 0, 0, 0.06, 0.06); kit.box(g, '#f4f4f1', 0.12, 0.015, 0.7, 0.02, 0.05, 0); kit.box(g, '#3f8a5a', 0.1, 0.13, 0.02, -0.29, 0.03, 0); kit.box(g, '#3f8a5a', 0.08, 0.015, 0.24, -0.3, 0.15, 0); for (const s of [-1, 1]) kit.ball(g, '#3f8a5a', 0.08, 0.06, 0.03, s * 0.17, 0.028, 0.028)
  return g
}
