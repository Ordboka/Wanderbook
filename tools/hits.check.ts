// Which things in a place run into each other? Started by `npm run hits`, which explains how to read the list.
// Puts points on every surface and sorts them into cells of 5 cm: two things in the same cell touch each other.
import { it, vi } from 'vitest'
import * as T from 'three'
import { writeFileSync } from 'node:fs'
vi.mock('@/engine/bake', async (whole) => ({ ...(await whole<object>()), bake: () => {} }))
const MODE = process.env.PART ?? 'rest', CELL = 0.05, GROUND = ['area', 'path', 'island', 'hill', 'forest', 'water', 'halo', 'cloud']
it('hits', async () => {
  const { places } = await import('@/core/registry'), { World } = await import('@/engine/world')
  const p = places.get(process.env.PLACE!)!, def = await p.scene()
  const wrapped = { ...def, build: (w: any) => {
    const kit: any = new Proxy(w.kit, { get: (o: any, k: string) => typeof o[k] !== 'function' ? o[k] : (...a: any[]) => { const r = o[k](...a), g = r?.isObject3D ? r : r?.g; if (g?.isObject3D) { const s = new Error().stack ?? '', m = [...s.matchAll(/locations\/(?:[\w-]+\/)*([\w-]+\.ts:\d+)/g)].slice(0, 2).map((x) => x[1]).join('<'); g.userData.tag ??= `${k}@${m}`; g.userData.kind ??= k } return r } })
    return def.build({ ...w, kit })
  } }
  const silence = new Proxy({}, { get: () => () => 0 }) as any
  // The landmarks of the places inside stand in the way too.
  const children = await Promise.all(p.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
  const world: any = new World(p.info, wrapped as any, children, silence)
  for (const d of world.doors) { d.group.userData.tag = `landmark ${d.path.split('/').pop()}`; d.group.userData.kind = 'live' }
  const COMP = ['live', 'house', 'tree', 'spruce', 'block', 'person', 'boat', 'car', 'gull', 'lamp', 'flag', 'sign']
  const units = new Map<T.Object3D, { m: T.Mesh; pts: Float32Array }[]>()
  const sample = (g: T.BufferGeometry, scale: number) => {
    const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position, out: number[] = [], A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3()
    for (let i = 0; i < a.count; i += 3) { A.fromBufferAttribute(a, i); B.fromBufferAttribute(a, i + 1).sub(A); C.fromBufferAttribute(a, i + 2).sub(A); const n = Math.min(80, Math.max(1, Math.ceil((Math.max(B.length(), C.length()) * scale) / 0.04))); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) out.push(A.x + (B.x * u + C.x * v) / n, A.y + (B.y * u + C.y * v) / n, A.z + (B.z * u + C.z * v) / n) }
    return new Float32Array(out)
  }
  world.root.updateMatrixWorld(true)
  const S = new T.Vector3()
  world.root.traverse((o: any) => {
    if (!o.isMesh || !o.geometry?.attributes?.position || o.isInstancedMesh) return
    let u: T.Object3D | null = null, skip = false
    for (let c: any = o; c && c !== world.root; c = c.parent) { if (GROUND.includes(c.userData.kind)) skip = true; if (!u && (COMP.includes(c.userData.kind) || c.parent === world.root)) u = c }
    if (skip || !u) return
    if (o.material?.opacity < 0.5) return
    o.getWorldScale(S); const pts = sample(o.geometry, Math.min(3, Math.max(S.x, S.y, S.z)) || 1); if (pts.length > 600000) return
    if (!units.has(u)) units.set(u, []); units.get(u)!.push({ m: o, pts })
  })
  const name = (u: T.Object3D) => { const v = u.getWorldPosition(new T.Vector3()); let t: any = u; while (t.parent && t.parent !== world.root) t = t.parent; return `${u.userData.tag}(${v.x.toFixed(1)},${v.z.toFixed(1)})${t !== u ? ' in ' + t.userData.tag : ''}` }
  const seen = (o: any) => { for (let c = o; c; c = c.parent) if (!c.visible) return false; return true }
  const V = new T.Vector3()
  const cells = (u: T.Object3D) => { const s = new Set<number>(); if (!seen(u)) return s; for (const { m, pts } of units.get(u)!) { if (!seen(m) || Math.abs(m.matrixWorld.determinant()) < 1e-7) continue; for (let i = 0; i < pts.length; i += 3) { V.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(m.matrixWorld); s.add((Math.round(V.x / CELL) + 600) * 4e6 + (Math.round(V.z / CELL) + 600) * 2000 + Math.round(V.y / CELL) + 200) } } return s }
  /** The cells of one that moves, but only of the parts that have something near them, in blocks of 8 cells. A town is quiet for the most part. */
  const BLOCK = 8 * CELL, block = (x: number, y: number, z: number) => (x + 2000) * 4e7 + (z + 2000) * 4000 + y + 1000, BOX = new T.Box3()
  const blocks = (u: T.Object3D, use: (b: number, m: T.Mesh) => boolean | void) => { if (seen(u)) for (const { m } of units.get(u)!) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); BOX.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld).expandByScalar(CELL); const [a, b, c, d, e, g] = [BOX.min.x, BOX.max.x, BOX.min.y, BOX.max.y, BOX.min.z, BOX.max.z].map((v) => Math.floor(v / BLOCK)); out: for (let x = a; x <= b; x++) for (let z = e; z <= g; z++) for (let y = c; y <= d; y++) if (use(block(x, y, z), m)) break out } }
  const some = (u: T.Object3D, near: Set<T.Mesh>) => { const s = new Set<number>(); for (const { m, pts } of units.get(u)!) { if (!near.has(m) || !seen(m) || Math.abs(m.matrixWorld.determinant()) < 1e-7) continue; for (let i = 0; i < pts.length; i += 3) { V.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(m.matrixWorld); s.add((Math.round(V.x / CELL) + 600) * 4e6 + (Math.round(V.z / CELL) + 600) * 2000 + Math.round(V.y / CELL) + 200) } } return s }
  const best = new Map<string, { n: number; t: number; w: string; low: number; high: number }>()
  const ids = new Map([...units.keys()].map((u, i) => [u, i]))
  const kin = (a: any, b: any) => { for (let c = a; c; c = c.parent) if (c === b) return true; return false }
  const compare = (moving: T.Object3D[], fixed: Map<number, T.Object3D[]>, t: number, tag: string) => {
    const now = new Map<number, T.Object3D[]>()
    for (const u of moving) { const hit = new Map<T.Object3D, number[]>(); for (const c of cells(u)) { for (const o of [...(fixed.get(c) ?? []), ...(now.get(c) ?? [])]) if (o !== u) { const y = (c % 2000) - 200; (hit.get(o) ?? hit.set(o, []).get(o)!).push(y) } ; (now.get(c) ?? now.set(c, []).get(c)!).push(u) }
      for (const [o, ys] of hit) { const k = [ids.get(u)!, ids.get(o)!].sort((a, b) => a - b).join('-'), low = Math.min(...ys) * CELL, high = Math.max(...ys) * CELL; if (ys.length > (best.get(k)?.n ?? 3)) best.set(k, { n: ys.length, t, w: `${tag} ${name(u)} × ${name(o)}${kin(u, o) || kin(o, u) ? ' [own]' : ''}`, low, high }) } }
  }
  const index = (us: T.Object3D[]) => { const f = new Map<number, T.Object3D[]>(); for (const u of us) for (const c of cells(u)) (f.get(c) ?? f.set(c, []).get(c)!).push(u); return f }
  const all = [...units.keys()]
  const rest = () => { for (const { show } of [...world.shows.values(), ...world.acts.values()]) world.rehearse(show, 0) }
  if (MODE === 'rest') { world.update(0.05, 0.05); world.root.updateMatrixWorld(true); compare(all, new Map(), 0, 'rest') }
  if (MODE.startsWith('shows')) {
    const list = [...world.shows, ...world.acts].filter((_: any, i: number) => i % 3 === +(MODE[5] ?? 0))
    for (const [id, { show, target }] of list) { rest(); world.root.updateMatrixWorld(true); const mine = all.filter((u) => kin(u, target)), f = index(all.filter((u) => !kin(u, target) && !['gull', 'car'].includes(u.userData.kind))); for (let t = 0.2; t < show.seconds; t += 0.3) { world.rehearse(show, t); target.updateMatrixWorld(true); compare(mine, f, +t.toFixed(1), id) } world.rehearse(show, 0) }
  }
  if (MODE === 'houses') {
    // Houses that stand in each other, seen from above: the eaves count too.
    const boxes = all.filter((u) => ['house', 'block'].includes(u.userData.kind) && seen(u)).map((u) => { const back = u.matrixWorld.clone().invert(), b = new T.Box3(), W = new T.Vector3(); let low = 1e9, high = -1e9; for (const { m, pts } of units.get(u)!) for (let i = 0; i < pts.length; i += 3) { W.set(pts[i], pts[i + 1], pts[i + 2]).applyMatrix4(m.matrixWorld); low = Math.min(low, W.y); high = Math.max(high, W.y); b.expandByPoint(W.applyMatrix4(back)) } const c = b.getCenter(new T.Vector3()).applyMatrix4(u.matrixWorld), e = u.matrixWorld.elements, sx = Math.hypot(e[0], e[2]) || 1, sz = Math.hypot(e[8], e[10]) || 1; return { u, x: c.x, z: c.z, low, high, ax: [e[0] / sx, e[2] / sx], az: [e[8] / sz, e[10] / sz], w: ((b.max.x - b.min.x) / 2) * sx, d: ((b.max.z - b.min.z) / 2) * sz } })
    const list: string[] = [], reach = (a: any, n: number[]) => Math.abs(a.ax[0] * n[0] + a.ax[1] * n[1]) * a.w + Math.abs(a.az[0] * n[0] + a.az[1] * n[1]) * a.d
    boxes.forEach((a, i) => { for (const b of boxes.slice(i + 1)) { if (a.low > b.high - 0.05 || b.low > a.high - 0.05 || Math.hypot(a.x - b.x, a.z - b.z) > 3) continue; const deep = Math.min(...[a.ax, a.az, b.ax, b.az].map((n) => reach(a, n) + reach(b, n) - Math.abs((a.x - b.x) * n[0] + (a.z - b.z) * n[1]))); if (deep > 0.03) list.push(`${deep.toFixed(2)}\tat (${((a.x + b.x) / 2).toFixed(1)}, ${((a.z + b.z) / 2).toFixed(1)})\t${a.u.userData.tag} × ${b.u.userData.tag}`) } })
    writeFileSync(`${process.env.OUT ?? '.cache'}/hits-houses.txt`, list.sort((a, b) => parseFloat(b) - parseFloat(a)).join('\n')); return
  }
  if (MODE === 'life') {
    // Four minutes, because a train can take that long to come round. Whatever has been somewhere else in that time moves. Wheels on rails and tyres on roads are not hits, so only what overlaps over some height counts, and each pair of lines in the code is told once per place.
    const STEP = 0.25, LONG = 240, before = new Map(all.map((u) => [u, u.matrixWorld.clone()])), roams = new Set<T.Object3D>(), top = (u: any) => { while (u.parent && u.parent !== world.root) u = u.parent; return u }
    const start = world.time; for (let t = 0; t < LONG; t += 2.5) { world.update(2.5, 0.4); world.root.updateMatrixWorld(true); for (const u of all) if (!roams.has(u) && u.matrixWorld.elements.some((e, i) => i > 11 && Math.abs(e - before.get(u)!.elements[i]) > 0.3)) roams.add(top(u)) }
    const sub = all.filter((u) => roams.has(top(u))), f = index(all.filter((u) => !roams.has(top(u)))), told = new Map<string, { n: number; w: string }>(), line = (u: T.Object3D) => `${u.userData.tag}`
    world.update(STEP - (world.time - start) % STEP, 0.4)
    const still = new Set<number>(); for (const c of f.keys()) still.add(block(Math.floor(((Math.floor(c / 4e6) - 600) * CELL) / BLOCK), Math.floor((((c % 2000) - 200) * CELL) / BLOCK), Math.floor(((Math.floor((c % 4e6) / 2000) - 600) * CELL) / BLOCK)))
    for (let t = 0; t < LONG; t += STEP) {
      world.update(STEP, 0.4); world.root.updateMatrixWorld(true); const now = new Map<number, T.Object3D[]>()
      const who = new Map<number, T.Object3D | null>(), near = new Set<T.Mesh>(); for (const u of sub) blocks(u, (b) => { const o = who.get(b); if (o === undefined) who.set(b, top(u)); else if (o !== top(u)) who.set(b, null) })
      for (const u of sub) blocks(u, (b, m) => { if (still.has(b) || who.get(b) === null) return !!near.add(m) })
      for (const u of sub) {
        const hit = new Map<T.Object3D, number[]>(); for (const c of some(u, near)) { for (const o of [...(f.get(c) ?? []), ...(now.get(c) ?? [])]) if (top(o) !== top(u)) (hit.get(o) ?? hit.set(o, []).get(o)!).push(c); (now.get(c) ?? now.set(c, []).get(c)!).push(u) }
        for (const [o, cs] of hit) { const ys = cs.map((c) => (c % 2000) - 200), low = Math.min(...ys) * CELL, high = Math.max(...ys) * CELL, mid = (f: (c: number) => number) => ((cs.reduce((a, c) => a + f(c), 0) / cs.length - 600) * CELL).toFixed(1), at = `(${mid((c) => Math.floor(c / 4e6))}, ${mid((c) => Math.floor(c / 2000) % 2000)})`; if (ys.length < 5 || high - low < 0.09) continue; const k = `${at.replace(/\.\d/g, '')} ${line(u)} × ${line(o)}`; if (ys.length > (told.get(k)?.n ?? 0)) told.set(k, { n: ys.length, w: `${ys.length}\ty ${low.toFixed(2)}..${high.toFixed(2)}\tt=${world.time.toFixed(0)}\tat ${at}  ${line(u)} × ${line(o)}` }) }
      }
    }
    writeFileSync(`${process.env.OUT}/hits-life.txt`, [...told.values()].sort((a, b) => b.n - a.n).map((r) => r.w).join('\n')); return
  }
  const rows = [...best.values()].filter((r) => !/undefined\(/.test(r.w)).sort((a, b) => b.n - a.n).map((r) => `${r.n}\ty ${r.low.toFixed(2)}..${r.high.toFixed(2)}\tt=${r.t}\t${r.w}`)
  writeFileSync(`${process.env.OUT}/hits-${MODE}.txt`, rows.join('\n'))
}, 580000)
