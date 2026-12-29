// Which shows get in each other's way when they all play at once in the curtain call? Started by `npm run clash`, which explains how to read the list.
import { it } from 'vitest'
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { places } from '@/core/registry'
import { World } from '@/engine/world'
import type { Sound } from '@/engine/sound'
const silence = new Proxy({}, { get: () => () => 0 }) as Sound
const V = new T.Vector3()
interface Pose { on: boolean; m: T.Matrix4; box: T.Box3 }
const path = process.env.PLACE!
it(path, async () => {
  const place = places.get(path)!, def = await place.scene()
  const children = await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
  const w = new World(place.info, def, children, silence), out: string[] = []
  const live: T.Mesh[] = [], still: T.Mesh[] = []
  const visit = (o: T.Object3D, moves: boolean) => { if (o === w.sparks.mesh || o.userData.ghost) return; moves ||= !!o.userData.live; if (o instanceof T.Mesh && o.geometry.attributes.position?.count) { o.geometry.computeBoundingBox(); (moves ? live : still).push(o) } o.children.forEach((c) => visit(c, moves)) }
  visit(w.root, false)
  const shown = (o: T.Object3D | null): boolean => !o || (o.visible && shown(o.parent))
  const solid = (m: T.Mesh) => !(m.material as T.Material).transparent && !(m instanceof T.InstancedMesh)
  const snap = (): Pose[] => { w.root.updateMatrixWorld(true); return live.map((o) => { const box = new T.Box3().copy(o.geometry.boundingBox!).applyMatrix4(o.matrixWorld), s = box.getSize(V); return { on: shown(o) && Math.max(s.x, s.y, s.z) > 0.03, m: o.matrixWorld.clone(), box } }) }
  const same = (a: Pose, b: Pose) => a.on === b.on && (!a.on || a.m.elements.every((n, i) => Math.abs(n - b.m.elements[i]) < 2e-3))
  const all = [...w.shows, ...w.acts].filter(([, s]) => process.env.ALL || !s.show.solo).map(([id, s]) => ({ id, ...s })), rest = snap(), STEP = 0.5, reach = w.kit.land.reach
  const names = (m: T.Object3D): string => { let o: T.Object3D | null = m; while (o) { const id = o.userData.secret ?? o.userData.sight; if (id) return id; o = o.parent } return '-' }
  const tapes = all.map((s) => {
    const frames: Pose[][] = []; for (let t = STEP; t < s.show.seconds; t += STEP) { w.rehearse(s.show, t); frames.push(snap()) }
    w.rehearse(s.show, 0)
    const acts = live.map((_, i) => frames.some((f) => !same(f[i], rest[i])))
    return { ...s, frames, acts }
  })
  // sizes: how much of the island a show's own solid things take up
  for (const a of tapes) {
    const u = new T.Box3(); let big = 0, vol = 0, high = 0
    a.frames.forEach((f) => { let v = 0; f.forEach((p, i) => { if (!a.acts[i] || !p.on || same(p, rest[i])) return; u.union(p.box); if (!solid(live[i])) return; const s = p.box.getSize(V); v = Math.max(v, s.x * s.z * Math.min(1, s.y)); high = Math.max(high, p.box.max.y); big = Math.max(big, Math.hypot(s.x, s.y, s.z)) }); vol = Math.max(vol, v) })
    // how much of the scenery is away, and for how long
    const area = (i: number) => { const s = rest[i].box.getSize(new T.Vector3()); return s.x * s.z * Math.min(1, s.y) }
    let gone = 0, sec = 0; a.frames.forEach((f) => { let g = 0; f.forEach((p, i) => { if (a.acts[i] && rest[i].on && solid(live[i]) && !(p.on && p.box.getSize(V).y > 0.3 * rest[i].box.max.y - 0.3 * rest[i].box.min.y)) g += area(i) }); gone = Math.max(gone, g); if (g > 3) sec += STEP })
    if (gone > 3) out.push(`GONE  ${a.id}: ${gone.toFixed(1)} units of scenery for ${sec}s`)
    const s = u.isEmpty() ? V.set(0, 0, 0) : u.getSize(V)
    out.push(`SIZE ${a.id.padEnd(13)} ${String(a.show.seconds).padStart(4)}s ${a.show.when ?? ''} spread ${s.x.toFixed(1)}x${s.y.toFixed(1)}x${s.z.toFixed(1)} biggest ${(big / reach).toFixed(2)} of reach, high ${high.toFixed(1)}${big > reach * 0.55 ? '  <== BIG' : ''}`)
  }
  const ray = new T.Raycaster(), probe = new T.Mesh(); probe.matrixAutoUpdate = false
  const hits = (i: number, p: Pose, o: T.Vector3, d: T.Vector3, far: number) => { const g = live[i]; if (!ray.ray.set(o, d).intersectsBox(p.box)) return false; probe.geometry = g.geometry; probe.material = g.material; probe.matrixWorld.copy(p.m); ray.near = 0.05; ray.far = far; const h: T.Intersection[] = []; probe.raycast(ray, h); return h.length > 0 }
  const fov = T.MathUtils.degToRad(16), hd = def.view?.distance ?? 30, eyeAt = (t: number, sec: number) => { const k = t / sec, yaw = ((def.view?.yaw ?? 0) + 360 * k) * Math.PI / 180, pit = 0.53, up = Math.min(hd * Math.tan(fov) * 0.5, reach * 0.5); return new T.Vector3((def.view?.target?.[0] ?? 0) + Math.sin(yaw) * Math.cos(pit) * hd, up + Math.sin(pit) * hd, (def.view?.target?.[2] ?? 0) + Math.cos(yaw) * Math.cos(pit) * hd) }
  const down = new T.Vector3(0, -1, 0)
  const longest = Math.min(12, Math.max(8, ...all.map((s) => s.show.seconds)))
  for (const a of tapes) for (const b of tapes) {
    if (a === b) continue
    const n = Math.min(a.frames.length, b.frames.length)
    const shared = live.filter((_, i) => a.acts[i] && b.acts[i])
    if (a.id < b.id && shared.length) out.push(`SAME  ${a.id} + ${b.id}: move the same ${shared.length} thing(s), of ${[...new Set(shared.map(names))].join('/')}`)
    const spot = new T.Vector3(); let best = 0, bestT = 0, hid = 0, seenAt = 0, touch = 0, most = 0, floor = 0, first = -1, firstT = -1
    for (let f = 0; f < n; f++) {
      const A = a.frames[f], B = b.frames[f], cast: number[] = []
      B.forEach((p, i) => { if (b.acts[i] && !a.acts[i] && p.on) cast.push(i) })
      if (!cast.length) continue
      const mine: number[] = []; A.forEach((p, i) => { if (a.acts[i] && !b.acts[i] && p.on && !same(p, rest[i])) mine.push(i) })
      const walls = mine.filter((i) => solid(live[i]) && A[i].box.getSize(V).length() > 1), eye = eyeAt((f + 1) * STEP, longest), pick = cast.filter((_, k) => k % Math.ceil(cast.length / 10) === 0)
      let h = 0
      for (const i of pick) { const c = B[i].box.getCenter(new T.Vector3()), d = c.clone().sub(eye), far = d.length() - 0.05; d.normalize(); if (walls.some((q) => hits(q, A[q], eye, d, far) && !(rest[q].on && hits(q, rest[q], eye, d, far)))) h++ }
      hid += h / pick.length; seenAt++
      if (h / pick.length > 0.3 && first < 0) first = (f + 1) * STEP
      if (a.id < b.id) {
        let c = 0; const lim = 1.6, sum = new T.Vector3()
        for (const i of mine) { const p = A[i].box; if (p.getSize(V).length() > lim) continue; for (const j of cast) { if (same(B[j], rest[j])) continue; const q = B[j].box; if (q.getSize(V).length() > lim) continue; const x = Math.min(p.max.x, q.max.x) - Math.max(p.min.x, q.min.x), y = Math.min(p.max.y, q.max.y) - Math.max(p.min.y, q.min.y), z = Math.min(p.max.z, q.max.z) - Math.max(p.min.z, q.min.z); if (Math.min(x, y, z) > 0.05) { c++; sum.add(q.getCenter(V)) } } }
        if (c) { if (c > best) { best = c; bestT = (f + 1) * STEP; spot.copy(sum).divideScalar(c) } touch++; most = Math.max(most, c); if (firstT < 0) firstT = (f + 1) * STEP }
      }
      // what b stands on, or stands in, belongs to a and moves away
      let g = 0
      for (const i of pick) { const c = B[i].box.getCenter(new T.Vector3()); if (live.some((o, q) => a.acts[q] && !b.acts[q] && rest[q].on && solid(o) && hits(q, rest[q], c, down, 0.9) && !(A[q].on && hits(q, A[q], c, down, 0.9)))) g++ }
      if (g / pick.length > 0.3) floor++
    }
    if (seenAt && hid / seenAt > 0.1) out.push(`HIDES ${a.id} > ${b.id}: ${Math.round(100 * hid / seenAt)}% of the time (from ${first}s)`)
    if (touch) out.push(`TOUCH ${a.id} + ${b.id}: ${(touch * STEP).toFixed(1)}s, up to ${most} pairs, from ${firstT}s @${bestT} ${spot.toArray().map((n) => n.toFixed(1)).join(' ')}`)
    if (floor) out.push(`FLOOR ${a.id} takes the ground from ${b.id} for ${(floor * STEP).toFixed(1)}s`)
  }
  writeFileSync(`${process.env.OUT}/clash-all.txt`, out.join('\n') + '\n')
}, 580_000)
