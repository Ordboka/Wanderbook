import * as T from 'three'
import { BODIES, picker, type Body, type Fleet } from './cars'
import { TAU, dice, lerp, ramp } from './ease'

/** A CSS colour, or a material from `glow` / `glass` / `water`. */
export type Paint = string | T.Material
export type P3 = [x: number, y: number, z: number]
export type P2 = [x: number, z: number]
type Parent = T.Object3D

export interface PersonLook { coat?: string; trousers?: string; skin?: string; hair?: string; hat?: string; size?: number; turn?: number }
export interface HouseLook { w?: number; d?: number; h?: number; roof?: string; pitch?: number; turn?: number; y?: number; trim?: string; floors?: number; chimney?: boolean; door?: boolean }
export interface BlockLook { roof?: string; turn?: number; y?: number; floors?: number; trim?: string; lit?: number; bays?: number }

const sphere = new T.SphereGeometry(1, 18, 13)
const bead = new T.SphereGeometry(1, 10, 7) // nobody counts the corners on something this small
const cube = new T.BoxGeometry().translate(0, 0.5, 0)
const UP = new T.Vector3(0, 1, 0)

/** The island: how far it stretches, which one it is, and how many times wider it is laid than the scene asked for. */
export interface Land {
  reach: number
  wide: number
  inside(x: number, z: number, rim?: number): boolean
  isle?: { parent: T.Object3D; r: number; x: number; z: number; squeeze: number; turn: number; sea: boolean; top: unknown }
  /** The first island itself, for what hangs on its sides. */
  rock?: T.Mesh
}

const read = new Map<string, T.Color>()
/** What a CSS colour is in numbers. A landscape asks it for every triangle, and has only a few. Do not change what you get. */
export function colour(c: string) { let v = read.get(c); if (!v) { if (read.size > 5000) read.clear(); read.set(c, (v = new T.Color(c))) } return v }

/** Lights a material from `kit.glow`: 0 is off, 1 is as bright as it gets. */
export function shine(m: T.MeshStandardMaterial, k: number) {
  const { day, night, strength } = m.userData as { day: T.Color; night: T.Color; strength: number }
  m.emissiveIntensity = k * strength
  m.color.lerpColors(day, night, k)
}

/** Things that every kit shares and the stage keeps up to date. */
export const clock = { time: { value: 0 }, night: { value: 0 } }

/**
 * The toy box. Everything is built from it, which is what makes a hundred places by a hundred
 * people look like one world. y is always the BOTTOM of boxes, discs, cones and buildings.
 */
export function makeKit() {
  const plain = new Map<string, T.MeshStandardMaterial>()
  const glows = new Map<string, T.MeshStandardMaterial>()
  const halos: { m: T.SpriteMaterial; strength: number; always: boolean }[] = []

  const land: Land = { reach: 0, wide: 1, /** Is this spot on the island, and not too close to its rim? */ inside: (_x: number, _z: number, _rim = 0) => false }

  /** What people drive here. The world fills it in. */
  const traffic: { fleet?: Fleet; place?: string } = {}, pick = picker()

  function paint(c: Paint): T.Material {
    if (typeof c !== 'string') return c
    let m = plain.get(c)
    if (!m) {
      plain.set(c, (m = new T.MeshStandardMaterial({ color: c, roughness: 0.86 })))
      m.userData.plain = true // free to be merged with every other plain colour
    }
    return m
  }
  /** A colour that lights up after dark. `day` is what it looks like unlit. */
  function glow(color: string, day = '#5d7389', strength = 1.25) {
    const key = color + day + strength
    let m = glows.get(key)
    if (!m) {
      glows.set(key, (m = new T.MeshStandardMaterial({ color: day, emissive: color, emissiveIntensity: 0, roughness: 0.35 })))
      m.userData = { day: new T.Color(day), night: new T.Color(color).multiplyScalar(0.3), strength }
    }
    return m
  }
  /** Shines day and night, untouched by light. */
  const lit = (color: string) => glowless(color)
  const flats = new Map<string, T.MeshBasicMaterial>()
  function glowless(color: string) {
    if (!flats.has(color)) flats.set(color, new T.MeshBasicMaterial({ color }))
    return flats.get(color)!
  }
  const glass = (color = '#bfe4f2', opacity = 0.45) => new T.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.1, depthWrite: false })
  const window = glow('#ffc766')
  const windowOff = glow('#6d86a8', '#5d7389', 0.25)

  function mesh(p: Parent, g: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(g, paint(c))
    m.position.set(x, y, z)
    p.add(m)
    return m
  }
  /** Something that moves. Still parts inside it are merged; the group itself keeps its own transform. */
  function live(p: Parent, x = 0, y = 0, z = 0) {
    const g = group(p, x, y, z)
    g.userData.live = true
    return g
  }
  function group(p: Parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    g.position.set(x, y, z)
    p.add(g)
    return g
  }
  function box(p: Parent, c: Paint, w: number, h: number, d: number, x = 0, y = 0, z = 0) {
    const m = mesh(p, cube, c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  /** Centred on y, unlike the others. ry and rz make it an egg. */
  function ball(p: Parent, c: Paint, r: number, x = 0, y = 0, z = 0, ry = r, rz = r) {
    const m = mesh(p, Math.max(r, ry, rz) < 0.13 ? bead : sphere, c, x, y, z)
    m.scale.set(r, ry, rz)
    return m
  }
  const cone = (p: Parent, c: Paint, r: number, h: number, x = 0, y = 0, z = 0, sides = 12) => mesh(p, new T.ConeGeometry(r, h, sides).translate(0, h / 2, 0), c, x, y, z)
  const disk = (p: Parent, c: Paint, r: number, h: number, x = 0, y = 0, z = 0, top = r, sides = 24) => mesh(p, new T.CylinderGeometry(top, r, h, sides).translate(0, h / 2, 0), c, x, y, z)
  const ring = (p: Parent, c: Paint, r: number, tube: number, x = 0, y = 0, z = 0) => mesh(p, new T.TorusGeometry(r, tube, 8, 28), c, x, y, z)
  function rod(p: Parent, c: Paint, a: P3, b: P3, r = 0.03) {
    const from = new T.Vector3(...a), d = new T.Vector3(...b).sub(from), len = d.length()
    const m = mesh(p, new T.CylinderGeometry(r, r, len, 8).translate(0, len / 2, 0), c, ...a)
    m.quaternion.setFromUnitVectors(UP, d.normalize())
    return m
  }
  const tube = (p: Parent, c: Paint, points: P3[], r = 0.03, closed = false) =>
    mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)), closed), points.length * 8, r, 7, closed), c)
  /** Spin a [radius, height] outline into a vase, bell, dome … */
  const lathe = (p: Parent, c: Paint, outline: [r: number, y: number][], x = 0, y = 0, z = 0, sides = 20) =>
    mesh(p, new T.LatheGeometry(outline.map(([a, b]) => new T.Vector2(a, b)), sides), c, x, y, z)
  /** An upright flat shape in x/y, given depth along z (centred). */
  function cut(p: Parent, c: Paint, outline: [x: number, y: number][], depth: number, x = 0, y = 0, z = 0) {
    const g = new T.ExtrudeGeometry(new T.Shape(outline.map(([a, b]) => new T.Vector2(a, b))), { depth, bevelEnabled: false })
    return mesh(p, g.translate(0, 0, -depth / 2), c, x, y, z)
  }
  /** A flat area on the ground: a lawn, a lake, a square, a road. `soft` rounds the corners. */
  function area(p: Parent, c: Paint, outline: P2[], { y = 0, h = 0.06, soft = true, rim = Infinity } = {}) {
    let pts = outline.map(([a, b]) => new T.Vector2(a, -b))
    if (soft) pts = new T.SplineCurve([...pts, pts[0]]).getPoints(outline.length * 9).slice(0, -1)
    // Anything past the rim of the island is pulled back to it.
    if (rim < Infinity) pts = pts.map((v) => (v.length() > rim ? v.setLength(rim) : v))
    const g = new T.ExtrudeGeometry(new T.Shape(pts), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2)
    return mesh(p, g, c, 0, y, 0)
  }
  /** A ribbon along the ground: roads, rivers, tracks. */
  function path(p: Parent, c: Paint, points: P2[], width: number, { y = 0.03, closed = false } = {}) {
    const curve = new T.CatmullRomCurve3(points.map(([a, b]) => new T.Vector3(a, 0, b)), closed), n = points.length * 10
    const pos: number[] = [], nor: number[] = [], ix: number[] = []
    for (let i = 0; i <= n; i++) {
      const v = curve.getPointAt(i / n), d = curve.getTangentAt(i / n)
      for (const s of [-1, 1]) { pos.push(v.x - (s * d.z * width) / 2, y, v.z + (s * d.x * width) / 2); nor.push(0, 1, 0) }
      if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    g.setIndex(ix)
    const m = mesh(p, g, c)
    m.userData.way = { curve, width }
    return Object.assign(m, { curve })
  }

  /** The floating island every place stands on. The top is a flat disc at y = 0. `squeeze` and `turn` make it a slanted oval. */
  function island(p: Parent, { r = 12, top = '#8dbb6a' as Paint, soil = '#8a6248', rock = '#75706f', squeeze = 1, turn = 0, x = 0, z = 0 } = {}) {
    // The first island is the one that everything stands on. With grey land around it (see surroundings.ts) it is laid out wider.
    if (!land.isle) { land.isle = { parent: p, r, x, z, squeeze, turn, sea: typeof top !== 'string', top }; r *= land.wide }
    if (r + Math.hypot(x, z) > land.reach) {
      land.reach = r + Math.hypot(x, z)
      land.inside = (u, v, rim = 0) => Math.hypot(((u - x) * Math.cos(turn) - (v - z) * Math.sin(turn)) / squeeze, (u - x) * Math.sin(turn) + (v - z) * Math.cos(turn)) < r - rim
    }
    if (squeeze !== 1 || x || z) { p = group(p, x, 0, z); p.scale.x = squeeze; p.rotation.y = turn }
    disk(p, top, r, 0.16, 0, -0.16, 0, r, 72)
    const rings: [number, number, string][] = [[1, -0.16, soil], [0.985, -0.75, soil], [0.93, -0.8, rock], [0.8, -1.9, rock], [0.55, -3.1, rock], [0.27, -4.2, rock], [0, -5, rock]]
    const pos: number[] = [], col: number[] = [], seg = 44, c = new T.Color(), deep = Math.max(1, r / 14)
    const at = (i: number, j: number) => {
      const [k, y] = rings[i], a = ((j % seg) / seg) * TAU, wild = i > 1 && i < 6 ? 1 + 0.16 * (dice(i, j % seg) - 0.5) : 1
      return [Math.cos(a) * r * k * wild, y * (i > 1 ? deep : 1) * (i > 2 && i < 6 ? 0.86 + 0.3 * dice(j % seg, i) : 1), Math.sin(a) * r * k * wild]
    }
    for (let i = 0; i < rings.length - 1; i++)
      for (let j = 0; j < seg; j++) {
        const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
        for (const tri of [[0, 1, 2], [1, 3, 2]]) {
          c.set(rings[i + 1][2]).multiplyScalar(0.88 + 0.24 * dice(j, i * 3 + tri[0]))
          for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
        }
      }
    const body = mesh(p, colored(pos, col), '#ffffff')
    land.rock ??= body
    return body
  }
  function colored(pos: number[], col: number[]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    g.computeVertexNormals()
    return g
  }
  /**
   * A hill or mountain. Returns its height function, for standing things on it.
   * `colors` run from foot to top; `peak` 1 is a dome, 2 and up is a sharp summit.
   */
  function hill(p: Parent, x: number, z: number, r: number, h: number, { colors = ['#7fae5f', '#6b9a55'], peak = 1, rough = 0.12, rim = Infinity, seed = 1, stretch = 1 } = {}) {
    const rings = 14, seg = 40
    const height = (px: number, pz: number) => {
      const dx = (px - x) / stretch, dz = pz - z, k = Math.min(1, Math.hypot(dx, dz) / r), a = Math.atan2(dz, dx)
      const bump = Math.sin(a * 3 + seed * 5) * 0.5 + Math.sin(a * 7 + seed * 9 + k * 4) * 0.3 + Math.sin(k * 17 + a * 2 + seed) * 0.25
      const lift = peak === 1 ? 1 - ramp(k, 0, 1) : (1 - k) ** peak * (1 - 0.2 * k)
      return Math.max(0, h * lift * (1 + bump * rough * Math.min(1, k * 3)))
    }
    const pos: number[] = [], col: number[] = [], tones = colors.map((v) => new T.Color(v)), c = new T.Color()
    const at = (i: number, j: number) => {
      const a = (j / seg) * TAU, k = (i / rings) * r
      let px = x + Math.cos(a) * k * stretch, pz = z + Math.sin(a) * k
      const y = height(px, pz), out = Math.hypot(px, pz)
      if (out > rim) { px *= rim / out; pz *= rim / out }
      return [px, y - (i === rings ? 0.05 : 0), pz]
    }
    for (let i = 0; i < rings; i++)
      for (let j = 0; j < seg; j++) {
        const q = [at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1)]
        for (const tri of i ? [[0, 1, 2], [1, 3, 2]] : [[0, 3, 2]]) {
          const y = (q[tri[0]][1] + q[tri[1]][1] + q[tri[2]][1]) / 3 / h + (dice(i, j) - 0.5) * 0.1
          c.copy(tones[Math.min(tones.length - 1, Math.max(0, Math.floor(y * tones.length)))]).multiplyScalar(0.94 + 0.12 * dice(j, i))
          for (const k of tri) { pos.push(...q[k]); col.push(c.r, c.g, c.b) }
        }
      }
    mesh(p, colored(pos, col), '#ffffff')
    return height
  }

  /** Water that glitters. Use it as the paint of an island, area or path. `round` is for the sea on a globe. */
  function water(deep = '#2f7fa6', light = '#7cc9d8', { round = false } = {}) {
    const m = new T.MeshStandardMaterial({ color: deep, roughness: round ? 0.62 : 0.32 })
    m.userData.water = true
    if (round) m.customProgramCacheKey = () => 'round water'
    m.onBeforeCompile = (s) => {
      s.uniforms.time = clock.time
      s.uniforms.light = { value: new T.Color(light) }
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSea;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea=(modelMatrix*vec4(position,1.)).xyz;')
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSea;uniform float time;uniform vec3 light;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec2 q=${round ? 'vec2(atan(vSea.x,vSea.z),asin(normalize(vSea).y))*10.' : 'vSea.xz*1.15'};
          float a=sin(q.x*1.7+time*.7+sin(q.y*1.3+time*.4)*1.6)*sin(q.y*2.1-time*.5+sin(q.x*.9)*1.8);
          float b=sin(q.x*4.3-time*.9+q.y*1.1)*sin(q.y*3.7+time*.6);
          diffuseColor.rgb=mix(diffuseColor.rgb,light,.2+.09*a+.42*smoothstep(.74,.8,a*.6+b*.42));`)
    }
    return m
  }

  /** Text on a board. Wide enough for the text at the given height. */
  function sign(p: Parent, text: string, h: number, x = 0, y = 0, z = 0, { bg = '#fff6df', ink = '#33251d', font = '700 88px Georgia, serif' } = {}) {
    const w = h * (0.7 + text.length * 0.5)
    if (typeof document === 'undefined') return mesh(p, new T.PlaneGeometry(w, h), bg.replace(/^(#.{6})..$/, '$1') /* three.js knows no see-through colours */, x, y, z)
    const a = document.createElement('canvas')
    a.height = 128
    a.width = Math.round((128 * w) / h)
    const c = a.getContext('2d')!
    c.fillStyle = bg
    c.fillRect(0, 0, a.width, 128)
    c.fillStyle = ink
    c.font = font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, a.width / 2, 68, a.width - 24)
    const map = new T.CanvasTexture(a)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return mesh(p, new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.9 }), x, y, z)
  }
  let spot: T.Texture | undefined
  /** A soft pool of light in the air. Shows after dark, unless `always`. */
  function halo(p: Parent, color: string, size: number, x = 0, y = 0, z = 0, { strength = 0.6, always = false } = {}) {
    if (!spot) {
      const n = 64, data = new Uint8Array(n * n * 4)
      for (let i = 0; i < n * n; i++) {
        const k = Math.max(0, 1 - Math.hypot((i % n) - 31.5, Math.floor(i / n) - 31.5) / 31.5)
        data.set([255, 255, 255, 255 * k ** 2.4], i * 4)
      }
      spot = new T.DataTexture(data, n, n)
      spot.magFilter = T.LinearFilter // smooth, also when it is as big as the sun
      spot.needsUpdate = true
    }
    const m = new T.SpriteMaterial({ map: spot, color, transparent: true, opacity: always ? strength : 0, depthWrite: false, blending: T.AdditiveBlending })
    halos.push({ m, strength, always })
    const s = new T.Sprite(m)
    s.position.set(x, y, z)
    s.scale.setScalar(size)
    p.add(s)
    return s
  }

  // ---------- props ----------

  function spruce(p: Parent, x: number, z: number, h = 1, y = 0, { snow = false, color = '#2f6b4a' } = {}) {
    const g = group(p, x, y, z)
    g.scale.setScalar(h)
    g.rotation.y = dice(x, z) * TAU
    disk(g, '#6b4a35', 0.05, 0.2, 0, 0, 0, 0.05, 6)
    for (let i = 0; i < 3; i++) {
      cone(g, color, 0.3 - i * 0.07, 0.42, 0, 0.14 + i * 0.24, 0, 8)
      if (snow) cone(g, '#f3f8fb', 0.23 - i * 0.055, 0.32, 0, 0.27 + i * 0.24, 0, 8)
    }
    return g
  }
  function tree(p: Parent, x: number, z: number, h = 1, y = 0, color = '#6fa653') {
    const g = group(p, x, y, z)
    g.scale.setScalar(h)
    g.rotation.y = dice(x, z) * TAU
    disk(g, '#7a5a42', 0.055, 0.45, 0, 0, 0, 0.04, 6)
    ball(g, color, 0.3, 0, 0.68, 0, 0.32)
    ball(g, color, 0.2, 0.19, 0.55, 0.06)
    ball(g, color, 0.19, -0.16, 0.58, -0.08)
    return g
  }
  /** Fills a circle with trees, and leaves out whatever `skip` says yes to. */
  function forest(p: Parent, x: number, z: number, r: number, n: number, { height = () => 0, skip = () => false, kind = spruce, size = 0.8, seed = 1 }: { height?: (x: number, z: number) => number; skip?: (x: number, z: number) => boolean; kind?: (p: Parent, x: number, z: number, h: number, y: number) => unknown; size?: number; seed?: number } = {}) {
    for (let i = 0; i < n; i++) {
      const a = dice(i, seed) * TAU, d = Math.sqrt(dice(i, seed + 7)) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d
      if (!skip(px, pz)) kind(p, px, pz, size * (0.7 + 0.6 * dice(i, seed + 3)), height(px, pz) - 0.03)
    }
  }

  /** A little person, 0.5 tall. Turn the parts to make them act. Faces +z. */
  function person(p: Parent, x: number, y: number, z: number, { coat = '#d8573c', trousers = '#3a4660', skin = '#f0c09a', hair = '#6d4630', hat, size = 1, turn = 0 }: PersonLook = {}) {
    const g = live(p, x, y, z)
    g.scale.setScalar(size)
    g.rotation.y = turn
    const leg = (s: number) => { const l = live(g, s * 0.045, 0.17, 0); box(l, trousers, 0.065, 0.17, 0.075, 0, -0.17, 0); box(l, '#2b2430', 0.07, 0.035, 0.11, 0, -0.17, 0.015); return l }
    const legL = leg(-1), legR = leg(1)
    lathe(g, coat, [[0, 0], [0.105, 0], [0.1, 0.09], [0.075, 0.19], [0, 0.22]], 0, 0.14, 0, 12)
    const arm = (s: number) => { const a = live(g, s * 0.085, 0.325, 0); rod(a, coat, [0, 0, 0], [s * 0.025, -0.13, 0], 0.028); ball(a, skin, 0.028, s * 0.028, -0.145, 0); return a }
    const armL = arm(-1), armR = arm(1)
    const head = live(g, 0, 0.36, 0)
    ball(head, skin, 0.085, 0, 0.065, 0)
    for (const s of [-1, 1]) ball(head, '#241d2b', 0.011, s * 0.032, 0.07, 0.08)
    if (hat) { ball(head, hat, 0.09, 0, 0.09, -0.008, 0.075); ring(head, hat, 0.078, 0.018, 0, 0.09, 0).rotation.x = Math.PI / 2; ball(head, '#fff', 0.025, 0, 0.17, 0) }
    else ball(head, hair, 0.09, 0, 0.09, -0.02, 0.075)
    return { g, head, armL, armR, legL, legR, /** Swing the limbs; feed it something that grows as they move. */ walk(k: number, amount = 0.7) { legL.rotation.x = Math.sin(k) * amount; legR.rotation.x = -legL.rotation.x; armL.rotation.x = -legL.rotation.x; armR.rotation.x = legL.rotation.x } }
  }

  const pane = (g: Parent, on: boolean, w: number, h: number, x: number, y: number, z: number, side: boolean, trim: string) => {
    box(g, trim, side ? 0.03 : w + 0.05, h + 0.05, side ? w + 0.05 : 0.03, x, y - 0.025, z)
    box(g, on ? window : windowOff, side ? 0.045 : w, h, side ? w : 0.045, x, y, z)
  }
  /** A wooden house with a pitched roof. The gable faces +z. */
  function house(p: Parent, color: string, x: number, z: number, { w = 0.8, d = 1, h = 0.8, roof = '#5a4a4a', pitch = 0.55, turn = 0, y = 0, trim = '#fff8ec', floors = 1, chimney = true, door = true }: HouseLook = {}) {
    const g = group(p, x, y, z), a = w / 2, up = w * pitch
    g.rotation.y = turn
    cut(g, color, [[-a, 0], [a, 0], [a, h], [0, h + up], [-a, h]], d)
    const slope = Math.atan2(up, a), len = Math.hypot(up, a) + 0.09
    for (const s of [-1, 1]) {
      const r = box(g, roof, len, 0.06, d + 0.14, (s * a) / 2 + s * 0.03, h + up / 2 - 0.02, 0)
      r.rotation.z = -s * slope
    }
    const each = h / floors
    for (let f = 0; f < floors; f++)
      for (const s of [-1, 1]) {
        for (const k of [-0.24, 0.24]) {
          if (!(f === 0 && door && s > 0 && k < 0)) pane(g, dice(x + k, z + f) > 0.35, w * 0.2, each * 0.42, k * w, f * each + each * 0.34, (s * d) / 2, false, trim)
          pane(g, dice(z + k, x + f + s) > 0.45, d * 0.18, each * 0.42, s * a, f * each + each * 0.34, k * d, true, trim)
        }
      }
    if (up > 0.25) pane(g, dice(x, z) > 0.5, w * 0.18, up * 0.38, 0, h + up * 0.18, d / 2, false, trim)
    if (door) { box(g, trim, w * 0.24 + 0.05, each * 0.66, 0.03, -w * 0.24, 0, d / 2); box(g, '#7a3f35', w * 0.24, each * 0.62, 0.05, -w * 0.24, 0, d / 2) }
    if (chimney) box(g, '#9c5a48', 0.1, 0.3, 0.1, a * 0.45, h + up * 0.55, -d * 0.2)
    return g
  }
  /** A city block with rows of windows and a flat, tidy roof. */
  function block(p: Parent, color: string, w: number, h: number, d: number, x: number, z: number, { roof = ['#6a5a58', '#8a5648', '#75808a', '#a3654c'][Math.floor(dice(x, z) * 4)], turn = 0, y = 0, floors = Math.max(1, Math.round(h / 0.42)), trim = '#fff4e2', lit: share = 0.6, bays = 0 }: BlockLook = {}) {
    const g = group(p, x, y, z)
    g.rotation.y = turn
    box(g, color, w, h, d)
    box(g, trim, w + 0.07, 0.05, d + 0.07, 0, h - 0.03, 0)
    box(g, roof, w - 0.04, 0.09, d - 0.04, 0, h + 0.02, 0)
    const each = h / floors, row = (len: number, side: boolean, off: number) => {
      const n = bays || Math.max(1, Math.round(len / 0.36))
      for (let f = 0; f < floors; f++)
        for (let i = 0; i < n; i++) {
          const k = ((i + 0.5) / n - 0.5) * len
          for (const s of [-1, 1]) pane(g, dice(k * 7 + x + s, f + z) < share, Math.min(0.15, (len / n) * 0.45), each * 0.46, side ? s * off : k, f * each + each * 0.3, side ? k : s * off, side, trim)
        }
    }
    row(w, false, d / 2)
    row(d, true, w / 2)
    return g
  }
  function lamp(p: Parent, x: number, z: number, y = 0, h = 0.75) {
    const g = group(p, x, y, z)
    rod(g, '#33394a', [0, 0, 0], [0, h, 0], 0.018)
    ball(g, glow('#ffd58a', '#fff3d6'), 0.055, 0, h + 0.03, 0)
    halo(g, '#ffb85c', 0.9, 0, h + 0.03, 0, { strength: 0.42 })
    return g
  }
  /** Norway's flag, or any Nordic cross. Hangs from the top of its pole, along +x. */
  function flag(p: Parent, x: number, y: number, z: number, { h = 1, field = '#ba1f33', edge = '#ffffff', cross = '#1d3a72' } = {}) {
    const g = group(p, x, y, z), w = 0.44, t = 0.32
    rod(g, '#f2efe8', [0, 0, 0], [0, h, 0], 0.014)
    ball(g, '#e2b04a', 0.025, 0, h + 0.01, 0)
    box(g, field, w, t, 0.012, w / 2 + 0.015, h - t - 0.03, 0)
    box(g, edge, w, t * 0.27, 0.017, w / 2 + 0.015, h - t * 0.635 - 0.03, 0)
    box(g, edge, w * 0.18, t, 0.017, w * 0.36, h - t - 0.03, 0)
    box(g, cross, w, t * 0.13, 0.022, w / 2 + 0.015, h - t * 0.565 - 0.03, 0)
    box(g, cross, w * 0.09, t, 0.022, w * 0.36, h - t - 0.03, 0)
    return g
  }
  /** Points along +x. */
  function boat(p: Parent, x: number, z: number, { color = '#d9e6ea', len = 1, y = 0, cabin = '#ffffff', turn = 0 } = {}) {
    const g = live(p, x, y, z), a = len / 2, b = len * 0.17
    g.rotation.y = turn
    const hull = new T.Shape([[-a, -b], [a * 0.35, -b], [a, 0], [a * 0.35, b], [-a, b]].map(([u, v]) => new T.Vector2(u, v)))
    const m = mesh(g, new T.ExtrudeGeometry(hull, { depth: len * 0.16, bevelEnabled: false }).rotateX(-Math.PI / 2), color, 0, -len * 0.05, 0)
    m.name = 'hull'
    if (cabin) { box(g, cabin, len * 0.3, len * 0.17, len * 0.2, -len * 0.12, len * 0.1, 0); box(g, window, len * 0.31, len * 0.06, len * 0.21, -len * 0.12, len * 0.18, 0) }
    return g
  }
  /** Drives along +x. In traffic it is one of those that people have here (see cars.ts). What carries something on its roof, has somebody in it or is from the past keeps its shape: say which, or 'plain'. `userData.roof` is where its roof is. */
  function car(p: Parent, color: string, x = 0, y = 0, z = 0, body: Body = pick(traffic.fleet, traffic.place)) {
    const g = live(p, x, y, z)
    g.userData.body = body
    g.userData.roof = BODIES[body]({ box, cut, disk, glow }, g, color)
    return g
  }
  /** Flap it with flap(t). Faces +x. */
  function gull(p: Parent, x = 0, y = 0, z = 0, size = 1, color = '#ffffff') {
    const g = live(p, x, y, z)
    g.scale.setScalar(size)
    ball(g, color, 0.13, 0, 0, 0, 0.055, 0.055)
    ball(g, color, 0.045, 0.14, 0.035, 0)
    cone(g, '#f0a63a', 0.016, 0.06, 0.17, 0.03, 0, 6).rotation.z = -Math.PI / 2
    const wings = [-1, 1].map((s) => { const w = live(g, 0, 0.02, s * 0.03); ball(w, color, 0.055, 0, 0, s * 0.13, 0.012, 0.14); ball(w, '#8b98a8', 0.035, -0.01, 0, s * 0.25, 0.013, 0.06); return w })
    return Object.assign(g, { flap(t: number) { wings.forEach((w, i) => (w.rotation.x = (i ? -1 : 1) * Math.sin(t) * 0.55)) } })
  }
  function cloud(p: Parent, x: number, y: number, z: number, size = 1, color = '#ffffff') {
    const g = live(p, x, y, z)
    g.scale.setScalar(size); g.userData.cloud = size
    for (const [u, v, r] of [[0, 0, 0.5], [0.5, -0.08, 0.36], [-0.52, -0.06, 0.38], [0.2, 0.22, 0.36], [-0.24, 0.2, 0.33]]) ball(g, color, r, u, v, 0, r * 0.72, r * 0.8)
    return g
  }

  return {
    /** How far the island stretches, for the stage. */
    land, traffic,
    paint, glow, lit, glass, window, windowOff, water, mesh, group, live, box, ball, cone, disk, ring, rod, tube, lathe, cut, area, path, island, hill, sign, halo,
    spruce, tree, forest, person, house, block, lamp, flag, boat, car, gull, cloud, colored,
    /** The stage calls this; scenes never need to. */
    setNight(k: number) {
      for (const m of glows.values()) shine(m, k)
      for (const h of halos) if (!h.always) { h.m.opacity = h.strength * k; h.m.visible = k > 0.02 }
    },
    lerp,
  }
}
export type Kit = ReturnType<typeof makeKit>
