// What the celebration needs: people who really dance, by the hundred, the ground of the map as it is drawn, and a painter of roses who paints on it.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TAU, hold, hop, lerp, part, ramp } from '@/engine/ease'
import type { P2 } from '@/engine/kit'
import type { Stagehand } from '@/engine/party'
import { V } from '@/engine/stagecraft'

// ---------- the people ----------
/** The joints of a dancer, the same as in `dancer`. A skirt swings by itself, and a hat can come off. */
const BONES = ['body', 'head', 'armL', 'armR', 'thighL', 'shinL', 'thighR', 'shinR', 'skirt', 'hat'] as const
type Bones = Record<(typeof BONES)[number], T.Object3D>
const FRAMES = 64, BEATS = 8
export const IDLE = 0, STEP = 1, SQUAT = 2, KAST = 3, PAIR = 4, CHEER = 5, GAZE = 6, /** Added to standing, cheering or looking up: the same, for one of two. */ TWO = 7

function skeleton() {
  const g = new T.Group(), at = (p: T.Object3D, x: number, y: number, z = 0) => { const o = new T.Object3D(); o.position.set(x, y, z); p.add(o); return o }
  const body = at(g, 0, 0.46), head = at(body, 0, 0.32), thighL = at(body, -0.055, 0.01), thighR = at(body, 0.055, 0.01)
  return { g, b: { body, head, armL: at(body, -0.125, 0.26), armR: at(body, 0.125, 0.26), thighL, shinL: at(thighL, 0, -0.22), thighR, shinR: at(thighR, 0, -0.22), skirt: at(body, 0, 0.02), hat: at(head, 0, 0.158) } as Bones }
}
type Rig = ReturnType<typeof skeleton>
/** Legs by how far each knee is up and bent. The lower foot stands on the ground, whatever the knees do, and `air` lifts him off it. */
const stand = ({ b }: Rig, l: P2, r: P2, air = 0) => { b.thighL.rotation.x = -l[0]; b.shinL.rotation.x = l[1]; b.thighR.rotation.x = -r[0]; b.shinR.rotation.x = r[1]; b.body.position.y = Math.max(...[l, r].map(([a, s]) => 0.22 * Math.cos(a) + 0.25 * Math.cos(s - a))) - 0.01 + air }
const arms = ({ b }: Rig, out: number, fore = 0, out2 = out, fore2 = fore) => { b.armL.rotation.set(-fore, 0, -out); b.armR.rotation.set(-fore2, 0, out2) }
/** Each dance is eight beats long and ends where it began. `b` is the beat. */
type Dance = (r: Rig, b: number) => void
const spring = (b: number) => hop(b % 1, 0, 1), odd = (b: number) => Math.floor(b) % 2 === 1
const steps = (r: Rig, b: number, high = 1) => { const k = spring(b), dip = 0.32 * (1 - k), up: P2 = [1.25 * high * k + dip, 1.5 * high * k + 2 * dip], down: P2 = [dip, 2 * dip]; odd(b) ? stand(r, up, down, 0.055 * k) : stand(r, down, up, 0.055 * k) }
const still: Dance = (r, b) => { const k = 0.1 * (1 - spring(b)); stand(r, [k, 2 * k], [k, 2 * k]); arms(r, 0.22 + 0.05 * k, 0.1 * Math.sin(b * Math.PI)); r.b.body.rotation.z = 0.05 * Math.sin((b * Math.PI) / 2); r.b.head.rotation.x = 0.12 * (1 - spring(b)) }
const cheer: Dance = (r, b) => { const k = spring(b), d = 0.5 * (1 - ramp(k, 0, 0.5)); stand(r, [d + 0.35 * k, 2 * d + 0.8 * k], [d + 0.1 * k, 2 * d + 0.5 * k], 0.17 * k); arms(r, 2.5 + 0.35 * Math.sin(b * TAU), 0, 2.5 - 0.35 * Math.sin(b * TAU)); r.b.head.rotation.x = -0.25 }
const gaze: Dance = (r, b) => { stand(r, [0, 0], [0.03, 0.06]); arms(r, 0.3, 0, 2.7 + 0.12 * Math.sin(b * Math.PI)); r.b.head.rotation.set(-0.6, 0.15 * Math.sin((b * Math.PI) / 4), 0); r.b.body.rotation.x = -0.09 }
/** Round each other for six beats, and then she turns under his arm. */
const pair = (side: 1 | -1): Dance => (r, b) => {
  const a = TAU * 2 * lerp(part(b, 0, 6), ramp(b, 0, 6), 0.35), s = b >= 6 ? 1 - Math.abs(b - 7) ** 3 : 0, out = 0.185 + 0.04 * s; steps(r, b, side > 0 ? 0.62 : 0.4)
  r.g.position.set(side * out * Math.cos(a), 0, -side * out * Math.sin(a)); r.g.rotation.y = a - (side * Math.PI) / 2 + (side < 0 ? TAU * 2 * ramp(b, 6, 8) : 0)
  r.b.body.rotation.x = -0.1 * (1 - s); arms(r, 0.1, lerp(1.2, side > 0 ? 0.2 : 0.4, s), lerp(0.1, side > 0 ? 0.3 : 0.5, s), lerp(1.2, 2.6, s)); r.b.skirt.scale.set(1.16 + 0.3 * s, 1 - 0.07 * s, 1.16 + 0.3 * s)
}
/** Beside each other, half turned to each other. */
const beside = (side: 1 | -1, what: Dance, turned: number): Dance => (r, b) => { what(r, b); r.g.position.x = side * 0.19; r.g.rotation.y = -side * turned }
const HIS: Dance[] = [still,
  (r, b) => { steps(r, b); r.g.rotation.y = TAU * ramp(b, 4, 8); const s = Math.sin(b * Math.PI); arms(r, 0.75, 0.5 * s, 0.75, -0.5 * s); r.b.body.rotation.z = 0.08 * s; r.b.head.rotation.y = -0.2 * s },
  // Down on his heels: a foot out on every beat, then round like a top, and up.
  (r, b) => { const up = hold(b, 7, 7.45, 7.6, 8), k = hop(b % 1, 0.05, 0.95) * (b < 4 ? 1 : 0), spin = hold(b, 4, 4.3, 6.7, 7), low: P2 = [2.0 * (1 - up), 2.25 * (1 - up)], out: P2 = [1.55 * (1 - up), lerp(low[1], 0.15, Math.max(k, spin))]; odd(b) && !spin ? stand(r, out, low, 0.02 + 0.16 * up) : stand(r, low, out, 0.02 + 0.16 * up); r.b.body.rotation.x = 0.22 * (1 - up); arms(r, 0.9 + 0.5 * spin + 1.4 * up, 0.35 * (1 - spin)); r.g.rotation.y = TAU * 2 * ramp(b, 4, 7.2) },
  // The kick itself, without a hat to hit.
  (r, b) => { const dip = hold(b, 4.8, 5.5, 5.8, 6), fly = hop(b, 5.9, 7.2), lean = hold(b, 5.95, 6.4, 6.6, 7.1), land = hop(b, 7.1, 8), low = Math.max(dip, 0.7 * land); if (b < 4.8) steps(r, b); else stand(r, [1.2 * low + 0.5 * lean, 2.2 * low + 1.5 * lean], [1.2 * low + 1.8 * lean, 2.2 * low]); if (fly) r.b.body.position.y = 0.46 + 0.42 * fly; r.b.body.rotation.x = 0.3 * low - 1.25 * lean; arms(r, 0.45 + 1.1 * lean, 0); r.g.rotation.y = TAU * ramp(b, 0, 4.6) },
  pair(1), cheer, gaze, beside(1, still, 0.35), still, still, still, still, beside(1, cheer, 0.3), beside(1, gaze, 0.1)]
const HER: Dance[] = [still,
  (r, b) => { steps(r, b, 0.5); r.g.rotation.y = TAU * 2 * lerp(part(b, 0, 8), ramp(b, 0, 8), 0.5); arms(r, 1.05 + 0.12 * Math.sin(b * Math.PI)); r.b.skirt.scale.set(1.36, 0.94, 1.36) },
  (r, b) => { steps(r, b, 0.5); const c = Math.abs(Math.cos(b * Math.PI)); arms(r, -0.42 + 0.5 * (1 - c), 1.45); r.b.body.rotation.y = 0.35 * Math.sin((b * Math.PI) / 2); r.b.skirt.scale.set(1.1, 1, 1.1) },
  (r, b) => { steps(r, b, 0.4); r.g.rotation.y = -TAU * ramp(b, 0, 4) + TAU * ramp(b, 4, 8); arms(r, 2.35, 0, 0.75); r.b.skirt.scale.setScalar(1).multiply(V(1 + 0.4 * hop(b % 4, 0, 4), 1, 1 + 0.4 * hop(b % 4, 0, 4))) },
  pair(-1), cheer, gaze, beside(-1, still, 0.35), still, still, still, still, beside(-1, cheer, 0.3), beside(-1, gaze, 0.1)]
/** Two feet that keep time and a bow that never stops. */
const PLAYS: Dance = (r, b) => { const k = 0.16 * (1 - spring(b)), tap = 0.35 * spring(b); stand(r, [k, 2 * k], [k + tap * 0.5, 2 * k + tap * 0.3]); r.b.armR.rotation.set(-1.5, 0, -0.15); r.b.armL.rotation.set(-1.28, 0.3 + 0.5 * Math.sin(b * TAU), 0.5); r.b.body.rotation.set(0.05, 0.12 * Math.sin(b * Math.PI), 0.07 * Math.sin((b * Math.PI) / 2)); r.b.head.rotation.set(0.1, 0.45, 0.2) }

const CLOTH = '#ffffff' // whatever is dyed: every one of them in a colour of their own
/** Somebody from the valley as one shape that knows its joints. `fine` is for those near the camera. */
function figure(kind: 'he' | 'she' | 'fiddler', fine: boolean) {
  const all: T.BufferGeometry[] = [], c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), n = fine ? 12 : 6
  const add = (bone: keyof Bones, g: T.BufferGeometry, color: string) => {
    const f = g.index ? g.toNonIndexed() : g, k = f.attributes.position.count; f.deleteAttribute('uv'); c.set(color); f.setAttribute('color', new T.BufferAttribute(Float32Array.from({ length: k * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3)); f.setAttribute('bone', new T.BufferAttribute(new Float32Array(k * 2).map((_, i) => (i % 2 ? +(color === CLOTH) : BONES.indexOf(bone))), 2)); all.push(f)
  }
  const ball = (b: keyof Bones, color: string, x: number, y: number, z: number, rx: number, ry = rx, rz = rx) => add(b, new T.SphereGeometry(1, n, fine ? 9 : 5).applyMatrix4(m.makeScale(rx, ry, rz).setPosition(x, y, z)), color)
  const rod = (b: keyof Bones, color: string, p: number[], to: number[], r: number, r2 = r) => { const a = V(...p), d = V(...to).sub(a), long = d.length(); add(b, new T.CylinderGeometry(r2, r, long, fine ? 9 : 5, 1).applyMatrix4(m.compose(a.addScaledVector(d, 0.5), q.setFromUnitVectors(V(0, 1), d.normalize()), V(1, 1, 1))), color) }
  const turned = (b: keyof Bones, color: string, line: P2[], y = 0) => { const g = new T.LatheGeometry(line.map(([r, h]) => new T.Vector2(r, h)), fine ? 14 : 8); g.translate(0, y, 0); add(b, g, color) }
  const box = (b: keyof Bones, color: string, w: number, h: number, d: number, x: number, y: number, z: number) => add(b, new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z), color)
  const she = kind === 'she', skin = '#f0c09a', white = '#f6f1e4', black = '#23262f', red = '#c23a2c', hair = she ? '#d9b05a' : '#8a5a34'
  ball('head', skin, 0, 0.09, 0, 0.088, 0.095, 0.088); ball('head', hair, 0, 0.12, -0.022, 0.095, 0.085, 0.095); if (fine) { ball('head', skin, 0, 0.085, 0.09, 0.018); for (const s of [-1, 1]) ball('head', '#241d2b', s * 0.034, 0.1, 0.083, 0.012) }
  for (const [arm, s] of [['armL', -1], ['armR', 1]] as const) { rod(arm, she ? white : CLOTH, [0, 0, 0], [s * 0.03, -0.2, 0], 0.036); ball(arm, skin, s * 0.033, -0.23, 0, 0.034) }
  for (const [thigh, shin] of [['thighL', 'shinL'], ['thighR', 'shinR']] as const) { if (!she) rod(thigh, black, [0, 0.02, 0], [0, -0.22, 0], 0.05); rod(shin, white, [0, 0.02, 0], [0, -0.21, 0], 0.037); box(shin, '#15161c', 0.075, 0.05, 0.15, 0, -0.25, 0.028) }
  if (she) {
    turned('body', CLOTH, [[0.075, -0.01], [0.09, 0.1], [0.115, 0.2], [0.07, 0.29], [0, 0.3]]); ball('body', white, 0, 0.27, 0.02, 0.085, 0.05, 0.07); if (fine) { ball('body', '#e3e6ea', 0, 0.21, 0.108, 0.02); for (const s of [-1, 1]) rod('head', hair, [s * 0.075, 0.07, -0.02], [s * 0.095, -0.12, 0.03], 0.02) }
    turned('skirt', black, [[0.2, -0.3], [0.16, -0.18], [0.085, 0.01], [0, 0.02]]); turned('skirt', red, [[0.21, -0.335], [0.2, -0.3]]); const apron = new T.CylinderGeometry(0.06, 0.196, 0.28, fine ? 7 : 3, 1, true, -0.5, 1); apron.translate(0, -0.135, 0.018); add('skirt', apron, white)
  } else {
    turned('body', CLOTH, [[0, -0.03], [0.095, -0.02], [0.1, 0.08], [0.125, 0.22], [0.08, 0.3], [0, 0.315]]); ball('body', red, 0, 0.14, 0.062, 0.075, 0.12, 0.06); ball('body', white, 0, 0.3, 0.02, 0.045, 0.03, 0.045)
    if (fine) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) ball('body', '#e3e6ea', s * 0.028, 0.06 + i * 0.05, 0.121, 0.011)
  }
  if (!she) { turned('hat', black, [[0.145, 0], [0.145, 0.022], [0.092, 0.024], [0.085, 0.11], [0.07, 0.135], [0, 0.125]]); turned('hat', red, [[0.096, 0.024], [0.094, 0.055]]) }
  if (kind === 'fiddler') { for (const [z, r] of [[0.11, 0.05], [0.18, 0.042]]) ball('body', '#a8602c', 0.07 + z * 0.35, 0.29, z, r, 0.02, r + 0.01); rod('body', '#3a2418', [0.13, 0.295, 0.2], [0.18, 0.3, 0.36], 0.012); rod('armL', '#f4efe2', [-0.12, -0.24, 0.02], [0.26, -0.24, 0.1], 0.006) }
  return mergeGeometries(all)
}

export type Beat = { value: number }
/** What somebody does, and when they change to it. */
export type Plan = [from: number, dance: number][]
/** Many people in one draw, each with a dance and a place in it. The joints of every dance are worked out once and kept in a picture, so the graphics card moves them all. */
export function troupe(parent: T.Object3D, kind: 'he' | 'she' | 'fiddler', fine: boolean, people: { p: T.Vector3; yaw: number; size: number; shift?: number; coat: string; plan: Plan }[], beat: Beat) {
  const dances = kind === 'he' ? HIS : kind === 'she' ? HER : [PLAYS, PLAYS, PLAYS, PLAYS, PLAYS, cheer, gaze], B = BONES.length, W = FRAMES + 1, data = new Float32Array(W * dances.length * B * 3 * 4), rig = skeleton()
  dances.forEach((dance, d) => { for (let f = 0; f < W; f++) {
    for (const o of [rig.g, ...Object.values(rig.b)]) { o.rotation.set(0, 0, 0); o.scale.setScalar(1) } rig.g.position.set(0, 0, 0)
    dance(rig, Math.min(BEATS - 1e-4, (f / FRAMES) * BEATS)); rig.g.updateMatrixWorld(true)
    BONES.forEach((name, i) => { const e = rig.b[name].matrixWorld.elements; for (let r = 0; r < 3; r++) data.set([e[r], e[4 + r], e[8 + r], e[12 + r]], (((d * B + i) * 3 + r) * W + f) * 4) })
  } })
  const map = new T.DataTexture(data, W, dances.length * B * 3, T.RGBAFormat, T.FloatType); map.needsUpdate = true
  const g = figure(kind, fine), n = people.length, act = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), hat = new T.InstancedBufferAttribute(new Float32Array(n).fill(1), 1); act.setUsage(T.DynamicDrawUsage); hat.setUsage(T.DynamicDrawUsage); g.setAttribute('act', act); g.setAttribute('hat', hat)
  const HEAD = `attribute vec2 bone;attribute vec4 act;attribute float hat;uniform sampler2D joints;uniform float beat;mat4 joint(float d){float f=fract(beat/${BEATS}.+act.w)*${FRAMES}.;int x=int(f),y=int(d*${B}.+bone.x+.5)*3;vec4 r[3];for(int i=0;i<3;i++)r[i]=mix(texelFetch(joints,ivec2(x,y+i),0),texelFetch(joints,ivec2(x+1,y+i),0),fract(f));return transpose(mat4(r[0],r[1],r[2],vec4(0.,0.,0.,1.)));}\n`
  const teach = <M extends T.Material>(m: M) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { joints: { value: map }, beat }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmat4 J=joint(act.x)*(1.-act.z)+joint(act.y)*act.z;objectNormal=mat3(J)*objectNormal;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${m instanceof T.MeshDepthMaterial ? 'mat4 J=joint(act.x)*(1.-act.z)+joint(act.y)*act.z;' : ''}transformed=(J*vec4(position*(bone.x>8.5?hat:1.),1.)).xyz;`).replace('#include <color_vertex>', 'vColor=vec4(mix(color.rgb,color.rgb*instanceColor.rgb,bone.y),1.);') }; m.customProgramCacheKey = () => 'halling'; return m }
  const mesh = new T.InstancedMesh(g, teach(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })), n), m = new T.Matrix4(), q = new T.Quaternion(), s = V(), c = new T.Color(), UP = V(0, 1), a = V(), b = V()
  mesh.customDepthMaterial = teach(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })); mesh.userData.keep = mesh.userData.live = mesh.userData.ghost = true; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh)
  people.forEach((o, i) => { mesh.setColorAt(i, c.set(o.coat)) })
  const place = (i: number, size = people[i].size) => mesh.setMatrixAt(i, m.compose(people[i].p, q.setFromAxisAngle(UP, people[i].yaw), s.setScalar(Math.max(1e-4, size))))
  people.forEach((_, i) => place(i))
  return {
    people, mesh, hat: (i: number, k: number) => hat.setX(i, k),
    /** Everybody in their place at second t. They change over from one dance to the next in a third of a second. `grow` is how big they are. */
    pose(t: number, grow: (i: number) => number) {
      people.forEach(({ plan, shift = 0, size }, i) => { const j = Math.max(0, plan.findLastIndex(([from]) => from <= t)), now = plan[j][1], was = j ? plan[j - 1][1] : now; act.setXYZW(i, was, now, j ? part(t, plan[j][0], plan[j][0] + 0.32) : 1, shift / BEATS); place(i, size * grow(i)) })
      act.needsUpdate = hat.needsUpdate = mesh.instanceMatrix.needsUpdate = true
    },
    /** Where the brim of a hat is, on the head of number i. */
    crown(i: number, out: T.Vector3) {
      const f = ((((beat.value / BEATS + act.getW(i)) % 1) + 1) % 1) * FRAMES, x = Math.floor(f), at = (d: number, v: T.Vector3) => { const y = (d * B + 9) * 3, k = f - x; return v.set(...([0, 1, 2].map((r) => lerp(data[((y + r) * W + x) * 4 + 3], data[((y + r) * W + x + 1) * 4 + 3], k)) as [number, number, number])) }
      at(act.getX(i), a).lerp(at(act.getY(i), b), act.getZ(i)); mesh.getMatrixAt(i, m); return out.copy(a).applyMatrix4(m)
    },
  }
}

// ---------- the ground ----------
/** The uppermost of these triangles at a spot: how high it is, and which one. */
function skin(a: ArrayLike<number>, C = 0.3) {
  const W = Math.ceil(60 / C), bins: number[][] = [], at = (v: number) => Math.floor(v / C) + W / 2; let hit = -1
  for (let i = 0; i < a.length; i += 9) for (let u = at(Math.min(a[i], a[i + 3], a[i + 6])); u <= at(Math.max(a[i], a[i + 3], a[i + 6])); u++) for (let v = at(Math.min(a[i + 2], a[i + 5], a[i + 8])); v <= at(Math.max(a[i + 2], a[i + 5], a[i + 8])); v++) (bins[u * W + v] ??= []).push(i)
  return { get hit() { return hit }, floor(x: number, z: number) { let y = 0; hit = -1; for (const i of bins[at(x) * W + at(z)] ?? []) { const ax = a[i], az = a[i + 2], bx = a[i + 3], bz = a[i + 5], cx = a[i + 6], cz = a[i + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz), u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d; if (u > -1e-4 && v > -1e-4 && u + v < 1.0001) { const h = u * a[i + 1] + v * a[i + 4] + (1 - u - v) * a[i + 7]; if (h > y) { y = h; hit = i } } } return y } }
}
/** The map has been melted into a few meshes. This finds the ground in them again, and everything that stands on it. */
export function county({ root }: Pick<Stagehand, 'root'>) {
  const still = [...(root.parent?.children ?? [])].filter((o): o is T.Mesh<T.BufferGeometry, T.Material> => o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && !!o.geometry.index), size = (m: T.Mesh) => m.geometry.attributes.position.count
  const map = still.filter((m) => m.geometry.attributes.color).sort((a, b) => size(b) - size(a))[0], ix = map.geometry.index!.array, pos = map.geometry.attributes.position.array, col = map.geometry.attributes.color.array
  // The ground is the longest run of loose triangles.
  let from = 0, best = [0, 0]; for (let i = 3; i <= ix.length; i += 3) if (i === ix.length || ix[i] !== ix[i - 3] + 3 || ix[i + 1] !== ix[i] + 1 || ix[i + 2] !== ix[i] + 2) { if (i - from > best[1] - best[0]) best = [from, i]; from = i }
  const first = ix[best[0]], last = ix[best[1] - 1] + 1, land = skin(pos.subarray(first * 3, last * 3)), things = new Map<number, number[]>(), key = (x: number, z: number) => Math.floor(x / 0.5) * 4096 + Math.floor(z / 0.5)
  for (let v = 0; v < pos.length / 3; v++) if (v < first || v >= last) { const x = pos[v * 3], z = pos[v * 3 + 2], k = key(x, z), l = things.get(k); if (l) l.push(x, z); else things.set(k, [x, z]) }
  const wet: number[] = []; for (const m of still) if (!m.geometry.attributes.color) { const p = m.geometry.attributes.position, j = m.geometry.index!; m.geometry.computeBoundingBox(); if (m.geometry.boundingBox!.max.y < 0.09) continue; for (let i = 0; i < j.count; i += 3) { const t = [0, 1, 2].map((k) => j.getX(i + k)); if (Math.max(...t.map((v) => Math.abs(p.getX(v)))) < 27) wet.push(...t.flatMap((v) => [p.getX(v), p.getY(v), p.getZ(v)])) } }
  const water = skin(wet), c = new T.Color(), pale = ['#b9bba8', '#b4b6a3', '#e4e8e6'].map((h) => c.set(h).toArray())
  const { floor } = land, clear = (x: number, z: number, r: number) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = things.get(key(x + i * 0.5, z + j * 0.5)); if (l) for (let k = 0; k < l.length; k += 2) if ((l[k] - x) ** 2 + (l[k + 1] - z) ** 2 < r * r) return false } return true }
  /** Ground of the county itself: the neighbours are pale. */
  const grey = (v: number) => { for (const p of pale) if (Math.abs(p[0] - col[v * 3]) + Math.abs(p[1] - col[v * 3 + 1]) + Math.abs(p[2] - col[v * 3 + 2]) < 0.006) return true; return false }, own = (x: number, z: number) => { floor(x, z); return land.hit >= 0 && !grey(first + land.hit / 3) }, known = new Map<number, boolean>()
  /** The same for a corner of one of the meshes, and quick enough to ask about every one. */
  const ours = (m: T.Mesh, v: number, x: number, z: number) => { if (m === map && v >= first && v < last) return !grey(v); const k = Math.floor(x / 0.15) * 4096 + Math.floor(z / 0.15); let o = known.get(k); if (o === undefined) known.set(k, (o = own(x, z))); return o }
  return { still, floor, own, ours, /** Room for somebody who dances: dry, fairly level, and nothing in the way. */ room(x: number, z: number, r: number) { const y = floor(x, z); return clear(x, z, r) && own(x, z) && [0, 1, 2, 3, 4, 5].every((k) => { const a = x + r * Math.cos(k * 1.05), b = z + r * Math.sin(k * 1.05), h = floor(a, b); return Math.abs(h - y) < 0.35 * r + 0.02 && water.floor(a, b) < h - 0.01 }) } }
}

// ---------- the painting ----------
/** One pull of the brush, from spot to spot on the page: how wide it is there, and when the brush comes by. */
export type Pull = { u: number; v: number; w: number; t: number }[]
export interface Paint { pull: Pull; color: string; light: string; edge?: number }
/** Everything that is painted, on one page that lies over the map: a picture, and beside it a picture of when each spot is painted. */
export function page(paints: Paint[], [u0, v0, u1, v1]: [number, number, number, number], from: number, to: number) {
  if (typeof document === 'undefined') { const map = new T.DataTexture(new Uint8Array(4), 1, 1); map.needsUpdate = true; return { art: map, when: map } }
  const W = 2048, k = W / (u1 - u0), H = Math.round(k * (v1 - v0)), sheet = (s: number) => { const a = document.createElement('canvas'); a.width = W * s; a.height = H * s; const c = a.getContext('2d')!; c.setTransform(k * s, 0, 0, -k * s, -u0 * k * s, v1 * k * s); c.lineJoin = c.lineCap = 'round'; return [a, c] as const }, [a, c] = sheet(1), [b, d] = sheet(0.5)
  const side = (p: Pull, i: number, off: number): P2 => { const q = p[Math.min(p.length - 1, i + 1)], o = p[Math.max(0, i - 1)], x = q.u - o.u, y = q.v - o.v, l = Math.hypot(x, y) || 1; return [p[i].u - (y / l) * off, p[i].v + (x / l) * off] }
  const shape = (p: Pull, more: number, a = -1, b = 1) => { c.beginPath(); p.forEach((s, i) => c.lineTo(...side(p, i, a * (s.w + more)))); for (let i = p.length - 1; i >= 0; i--) c.lineTo(...side(p, i, b * (p[i].w + more))); c.closePath() }
  // All shadows first, then all edges, or a letter would fall apart where two pulls meet.
  c.strokeStyle = c.fillStyle = 'rgba(34,26,30,.42)'; for (const { pull, edge = 0.09 } of paints) { shape(pull, 0); c.lineWidth = edge * 5; c.stroke() }
  c.fillStyle = c.strokeStyle = '#fff3d8'; for (const { pull, edge = 0.09 } of paints) { shape(pull, 0); c.lineWidth = edge * 2; c.fill(); c.stroke() }
  for (const { pull, color } of paints) { shape(pull, 0); c.fillStyle = color; c.fill() }
  for (const { pull, light } of paints) { shape(pull, 0, 0.12, 0.92); c.fillStyle = light; c.fill(); c.strokeStyle = 'rgba(255,248,226,.95)'; c.lineWidth = Math.max(0.045, Math.max(...pull.map((s) => s.w)) * 0.11); c.beginPath(); pull.forEach((_, i) => { if (i > pull.length * 0.08 && i < pull.length * 0.9) c.lineTo(...side(pull, i, pull[i].w * 0.52)) }); c.stroke() }
  d.fillStyle = '#fff'; d.fillRect(u0, v0, u1 - u0, v1 - v0); d.globalCompositeOperation = 'darken' // where two pulls meet, the first one counts
  for (const { pull, edge = 0.09 } of paints) for (let i = pull.length - 1; i > 0; i--) { const g = Math.round(part(pull[i].t, from, to) * 254); d.strokeStyle = `rgb(${g},${g},${g})`; d.lineWidth = 2 * (pull[i].w + edge * 3.2); d.beginPath(); d.moveTo(pull[i - 1].u, pull[i - 1].v); d.lineTo(pull[i].u, pull[i].v); d.stroke() }
  const art = new T.CanvasTexture(a), when = new T.CanvasTexture(b); art.colorSpace = T.SRGBColorSpace; art.anisotropy = 8; when.generateMipmaps = false; when.minFilter = when.magFilter = T.NearestFilter; return { art, when }
}
/** Lays the page over everything that is there, hills, trees, roofs and lakes alike, so that it is straight and whole for whoever stands in `eye`. */
export function glaze({ root }: Pick<Stagehand, 'root'>, still: T.Mesh<T.BufferGeometry, T.Material>[], { art, when }: ReturnType<typeof page>, eye: T.Vector3, onPage: string, [u0, v0, u1, v1]: [number, number, number, number], from: number, to: number, where: (m: T.Mesh, v: number, x: number, z: number) => boolean) {
  const g = new T.Group(), clock = { value: 0 }, fade = { value: 1 }, f = (n: number) => n.toFixed(4); root.add(g)
  const m = new T.MeshStandardMaterial({ roughness: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { art: { value: art }, when: { value: when }, clock, fade })
    s.vertexShader = `varying vec3 at;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nat=position;')
    s.fragmentShader = `varying vec3 at;uniform sampler2D art,when;uniform float clock,fade;\n${s.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 flat_=mix(at.xz,vec2(${f(eye.x)},${f(eye.z)}),-at.y/(${f(eye.y)}-at.y)),l=${onPage},p=(l-vec2(${f(u0)},${f(v0)}))/vec2(${f(u1 - u0)},${f(v1 - v0)});if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)discard;
      vec4 c=texture2D(art,p);float age=clock-mix(${f(from)},${f(to)},texture2D(when,p).r*255./254.);if(c.a<.02||age<0.)discard;
      diffuseColor=vec4(c.rgb,c.a*smoothstep(0.,.05,age)*fade);float wet=exp(-age*3.5);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(.3+.5*wet);')
  }
  for (const o of still) {
    const { position: p, normal } = o.geometry.attributes, ix = o.geometry.index!, some: number[] = []; if (!normal) continue
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); if (p.getY(a) > 0.02 && where(o, a, p.getX(a), p.getZ(a))) some.push(a, ix.getX(i + 1), ix.getX(i + 2)) }
    if (!some.length) continue
    const mesh = new T.Mesh(new T.BufferGeometry().setAttribute('position', p).setAttribute('normal', normal).setIndex(some), m); mesh.userData.keep = mesh.userData.ghost = true; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.renderOrder = 1; g.add(mesh)
  }
  return { g, clock, fade }
}
