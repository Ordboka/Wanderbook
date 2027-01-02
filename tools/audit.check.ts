// What floats, is buried, stands in water or drives through a house? Started by `npm run audit`, which explains how to read the list.
import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import * as T from 'three'
import { places } from '@/core/registry'
import { World } from '@/engine/world'
const silence = new Proxy({}, { get: () => () => 0 }) as any
const GROUND = new Set(['island', 'area', 'path', 'hill', 'mesh']), SOLID = new Set(['house', 'block']), THING = new Set(['house', 'block', 'tree', 'spruce', 'person', 'car', 'boat', 'lamp', 'flag'])
interface Rec { kind: string; o: T.Object3D; line: string; label: string; live?: boolean; inv?: T.Matrix4; box?: T.Box3; base?: T.Vector3; top?: number }
const f2 = (v: number) => v.toFixed(2)
const path = process.env.PLACE!
/** 'audit' is the place at rest and everyday life, 'shows0' to 'shows2' are a third of the shows each. */
const MODE = process.env.PART ?? 'audit', still = MODE === 'audit'
it(path, async () => {
  const place = places.get(path)!, def = await place.scene(), recs: Rec[] = [], out: string[] = [], seen = new Set<string>()
  const say = (kind: string, r: Rec, text: string) => { const k = kind + r.line + r.label + (/^[a-z0-9]+(@|(?= at))/.exec(text)?.[0] ?? text); if (seen.has(k)) return; seen.add(k); out.push(`${kind.padEnd(9)} ${r.kind.padEnd(7)} ${r.line.padEnd(16)} ${text}`) }
  const lineOf = () => { const l = (new Error().stack ?? '').split('\n').find((s) => s.includes('/locations/')); return l?.match(/([\w-]+\.ts:\d+)/)?.[1] ?? '?' }
  let grounds: { m: T.Mesh; water: boolean; kind: string; line: string; box: T.Box3 }[] = []
  const ray = new T.Raycaster()
  const under = (x: number, z: number, from = 60, skip?: T.Object3D) => {
    ray.set(new T.Vector3(x, from, z), new T.Vector3(0, -1, 0)); let best: { y: number; g: (typeof grounds)[0] } | null = null
    for (const g of grounds) { if (g.m === skip || x < g.box.min.x || x > g.box.max.x || z < g.box.min.z || z > g.box.max.z) continue; for (const h of ray.intersectObject(g.m, false)) if (!best || h.point.y > best.y) best = { y: h.point.y, g } }
    return best
  }
  const isLive = (o: T.Object3D | null): boolean => !!o && (!!o.userData.live || isLive(o.parent))
  const pieces: { m: any; on: T.Object3D; at: T.Matrix4; g: T.BufferGeometry; up: T.Object3D }[] = []
  let solids: Rec[] = [], movers: Rec[] = [], statics: T.Mesh[] = []
  const inside = (r: Rec, p: T.Vector3, pad = 0) => { const q = p.clone().applyMatrix4(r.inv!); return q.x > r.box!.min.x - pad && q.x < r.box!.max.x + pad && q.z > r.box!.min.z - pad && q.z < r.box!.max.z + pad && q.y > r.box!.min.y - 0.05 && q.y < r.box!.max.y - 0.02 }
  const build = (w: any) => {
    const kit = w.kit
    for (const k of Object.keys(kit)) {
      const f = kit[k]; if (typeof f !== 'function' || !(GROUND.has(k) || THING.has(k) || k === 'forest')) continue
      kit[k] = (...a: any[]) => {
        const line = lineOf()
        if (k === 'forest') { const o = { ...(a[5] ?? {}) }, kind = o.kind ?? f.__spruce ?? kit.spruce; o.kind = kind; return f(...a.slice(0, 5), o) }
        const had = k === 'island' ? a[0].children.length : 0
        const r = f(...a), o: T.Object3D | undefined = r?.isObject3D ? r : r?.g?.isObject3D ? r.g : k === 'hill' ? a[0].children.at(-1) : undefined
        if (k === 'island') { for (const c of a[0].children.slice(had)) c.traverse((m: any) => m.isMesh && recs.push({ kind: k, o: m, line, label: '' })); return r }
        if (o) recs.push({ kind: k, o, line, label: k === 'house' || k === 'block' ? String(a[1]) : '' })
        return r
      }
    }
    // Where in the code each piece comes from: the line itself, and who called it.
    const { add } = T.Object3D.prototype
    T.Object3D.prototype.add = function (...a: T.Object3D[]) { const at = (new Error().stack ?? '').split('\n').map((s) => /locations\/.*?([\w-]+\/[\w-]+\.ts:\d+)/.exec(s)?.[1]).filter(Boolean).slice(0, 3).join(' < '); for (const o of a) if (at) o.userData.from ??= at; return add.apply(this, a) }
    try { def.build(w) } finally { T.Object3D.prototype.add = add }
    w.root.updateMatrixWorld(true)
    // The engine melts the pieces together afterwards, so remember each with its own colour and the moving thing it hangs on.
    if (still) w.root.traverse((m: any) => { if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position?.count) return; const at = m.matrix.clone(); let on = m.parent; for (; on !== w.root && !on.userData.live; on = on.parent) at.premultiply(on.matrix); pieces.push({ m, on, at, g: m.geometry, up: m.parent }) })
    for (const r of recs) if (GROUND.has(r.kind)) { const m = r.o as T.Mesh; if (!isLive(m)) { let vis: any = m; while (vis && vis.visible) vis = vis.parent; if (vis) continue; const box = new T.Box3().setFromObject(m), s = box.getSize(new T.Vector3()); if (r.kind === 'mesh' && Math.max(s.x, s.z) < 3) continue; const c = m.clone(false) as T.Mesh; c.matrixWorld.copy(m.matrixWorld); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false; c.material = new T.MeshBasicMaterial({ side: T.DoubleSide }); grounds.push({ m: c, water: (m.material as any).onBeforeCompile?.toString().includes('vSea'), kind: r.kind, line: r.line, box }) } }
    for (const r of recs) if (THING.has(r.kind)) {
      r.live = isLive(r.o); r.base = new T.Vector3().setFromMatrixPosition(r.o.matrixWorld); r.inv = r.o.matrixWorld.clone().invert()
      const b = new T.Box3(), t = new T.Box3(); r.o.traverse((m: any) => { if (m.isMesh) { m.geometry.computeBoundingBox(); b.union(t.copy(m.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(r.inv!, m.matrixWorld))) } })
      r.box = b; r.top = new T.Box3().setFromObject(r.o).max.y
      if (r.live) movers.push(r); else if (SOLID.has(r.kind)) solids.push(r)
    }
    w.root.traverse((m: any) => { if (m.isMesh && !isLive(m) && m.geometry.attributes.position?.count) { const c = m.clone(false); c.matrixWorld.copy(m.matrixWorld); c.userData.src = m; c.userData.box = new T.Box3().setFromObject(m); statics.push(c) } })
    if (!still) return
    const within = (m: T.Object3D | null, o: T.Object3D): boolean => !!m && (m === o || within(m.parent, o))
    const support = (r: Rec) => { const p = r.base!; ray.set(new T.Vector3(p.x, p.y + 0.12, p.z), new T.Vector3(0, -1, 0)); let y = -99; for (const m of statics) { const b = m.userData.box as T.Box3; if (p.x < b.min.x || p.x > b.max.x || p.z < b.min.z || p.z > b.max.z || within(m.userData.src, r.o)) continue; for (const h of ray.intersectObject(m, false)) y = Math.max(y, h.point.y) } return y }
    for (const r of recs) if (THING.has(r.kind) && r.kind !== 'boat') {
      const p = r.base!, at = `at (${f2(p.x)}, ${f2(p.y)}, ${f2(p.z)}) ${r.label}`; let shown: any = r.o; while (shown && shown.visible) shown = shown.parent
      if (shown || Math.abs(r.o.matrixWorld.determinant()) < 1e-6) continue
      const g = under(p.x, p.z), tall = r.top! - p.y
      if (g && g.y > p.y + Math.max(0.12, tall * 0.3)) say('BURIED', r, `${at}: ground (${g.g.kind} ${g.g.line}) is ${f2(g.y - p.y)} above its foot, it is ${f2(tall)} tall`)
      else { const y = support(r); if (!r.live && p.y - y > 0.1) say('FLOATS', r, `${at}: next thing below is ${y < -50 ? 'nothing' : f2(p.y - y) + ' down'}`) }
      if (g?.g.water && r.kind !== 'flag' && r.kind !== 'lamp' && p.y - g.y < 0.12) say('IN WATER', r, at)
      if (SOLID.has(r.kind)) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => new T.Vector3(u < 0 ? r.box!.min.x : r.box!.max.x, 0, v < 0 ? r.box!.min.z : r.box!.max.z).applyMatrix4(r.o.matrixWorld)), hs = c.map((q) => under(q.x, q.z)?.y ?? -9); if (Math.min(...hs) < p.y - 0.15) say('OVERHANG', r, `${at}: a corner hangs ${f2(p.y - Math.min(...hs))} above the ground`) }
      if (!r.live) for (const s of solids) if (s !== r && !within(r.o, s.o) && !within(s.o, r.o)) {
        const q = p.clone().setY(p.y + 0.05)
        if (!SOLID.has(r.kind)) { if (inside(s, q)) say('INSIDE', r, `${at} stands inside ${s.kind} ${s.line}`) }
        else if (recs.indexOf(s) < recs.indexOf(r)) { let n = 0; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) if (inside(s, new T.Vector3(r.box!.min.x + (r.box!.max.x - r.box!.min.x) * (0.08 + 0.84 * i / 4), 0.05, r.box!.min.z + (r.box!.max.z - r.box!.min.z) * (0.08 + 0.84 * j / 4)).applyMatrix4(r.o.matrixWorld), -0.04)) n++; if (n) say('OVERLAP', r, `${at} with ${s.kind} ${s.line} (${n * 4}% of its floor)`) }
      }
    }
    // The cloth of a flag is wider than it looks from its pole, and ends up in a wall or a tree.
    const all: { m: any; box: T.Box3 }[] = []; w.root.traverse((m: any) => { if (m.isMesh && m.geometry.attributes.position?.count) all.push({ m, box: new T.Box3().setFromObject(m) }) })
    const tri = new T.Triangle(), at0 = new T.Matrix4(), one = new T.Matrix4()
    for (const r of recs) if (r.kind === 'flag' && !r.live) {
      const world = new T.Box3().setFromObject(r.o).expandByScalar(0.02), top = r.box!.max.y - 0.035, cloth = new T.Box3(new T.Vector3(0.03, top - 0.36, -0.04), new T.Vector3(0.49, top, 0.04)), pole = new T.Box3(new T.Vector3(-0.014, 0.1, -0.014), new T.Vector3(0.014, top, 0.014)), hit = new Map<string, string>(); let shown: any = r.o; while (shown && shown.visible) shown = shown.parent; if (shown) continue
      for (const { m, box } of all) { let seen: any = m; while (seen && seen.visible) seen = seen.parent; if (seen || within(m, r.o) || (!m.isInstancedMesh && !world.intersectsBox(box))) continue
        const pos = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : pos.count
        for (let i = 0; i < (m.isInstancedMesh ? m.count : 1); i++) { at0.multiplyMatrices(r.inv!, m.matrixWorld); if (m.isInstancedMesh) { m.getMatrixAt(i, one); if (new T.Vector3().setFromMatrixPosition(one).applyMatrix4(m.matrixWorld).distanceTo(r.base!) > 2) continue; at0.multiply(one) }
          for (let k = 0; k < n; k += 3) { const [a, b, d] = [k, k + 1, k + 2].map((q) => (idx ? idx.getX(q) : q)); tri.setFromAttributeAndIndices(pos, a, b, d); for (const v of [tri.a, tri.b, tri.c]) v.applyMatrix4(at0); const what = cloth.intersectsTriangle(tri) ? 'cloth' : pole.intersectsTriangle(tri) ? 'pole' : ''; if (what) hit.set(what, recs.find((o) => o !== r && within(m, o.o))?.line ?? m.name ?? '') } } }
      for (const [what, whose] of hit) say('FLAG HITS', r, `at (${f2(r.base!.x)}, ${f2(r.base!.y)}, ${f2(r.base!.z)}): its ${what} is inside something${whose ? ` (${whose})` : ''}`)
    }
    for (const r of recs) if (r.kind === 'path' && !isLive(r.o)) {
      const { curve } = r.o as any; if (!curve) continue; const self = grounds.find((g) => g.line === r.line && g.kind === 'path'), n = Math.max(8, Math.round(curve.getLength() / 0.3)), v = new T.Vector3(); let low: string[] = [], hit = new Map<string, string>()
      const wy = r.o.localToWorld(new T.Vector3(0, (r.o as T.Mesh).geometry.attributes.position.getY(0), 0)).y
      for (let i = 0; i <= n; i++) { r.o.localToWorld(curve.getPointAt(i / n, v)); const g = under(v.x, v.z); if (g && g.y > wy + 0.08) low.push(`(${f2(v.x)}, ${f2(v.z)})`); for (const s of solids) if (inside(s, v.clone().setY(s.base!.y + 0.05))) hit.set(s.line + s.base!.x, `${s.kind} ${s.line} near (${f2(v.x)}, ${f2(v.z)})`) }
      if (low.length > 1) say('PATH<LAND', r, `goes under higher ground at ${low.length} of ${n + 1} points, e.g. ${low[0]}, ${low.at(-1)}`)
      for (const h of hit.values()) say('PATH>HOUSE', r, `runs through ${h}`)
    }
  }
  /** Two colours in exactly the same plane flicker when the map turns. At the usual distance the depth buffer can tell about 0.0005 apart. Only what somebody can see from above or the side counts, not what lies inside or under something else. */
  const flickers = () => {
    type Tri = { c: string; k: number; n: T.Vector3; d: number; t: T.Triangle; size: number }
    const planes = new Map<string, Tri[]>(), pairs = new Map<string, { sum: number; at: T.Vector3; text: string }>(), solid: T.Mesh[] = [], bary = new T.Vector3(), eyes = new T.Raycaster()
    const views = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [0.35, 1].map((y) => new T.Vector3(Math.sin(i * 0.785 + 0.13), y, Math.cos(i * 0.785 + 0.13)).normalize()))
    const holds = (t: T.Triangle, v: T.Vector3) => !!t.getBarycoord(v, bary) && Math.min(bary.x, bary.y, bary.z) > 0.03
    world.root.updateMatrixWorld(true)
    const looks = pieces.map(({ m, on, at, g, up }, k) => {
      let o: T.Object3D | null = up; while (o?.visible) o = o.parent
      const w = new T.Matrix4().multiplyMatrices(on.matrixWorld, at), look = m.material
      if (o || !m.visible || !look.visible || !look.color || look.transparent || Math.abs(w.determinant()) < 1e-9) return
      const c = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })); c.matrixWorld.copy(w); solid.push(c); return { w, look, g, k }
    })
    for (const one of looks) {
      if (!one) continue; const { w, look, g, k } = one
      const pos = g.attributes.position, col = g.attributes.color, ix = g.index, count = ix ? ix.count : pos.count; if (count > 60000) continue
      for (let i = 0; i < count; i += 3) {
        const q = [i, i + 1, i + 2].map((j) => (ix ? ix.getX(j) : j)), t = new T.Triangle(...(q.map((j) => new T.Vector3().fromBufferAttribute(pos, j).applyMatrix4(w)) as [T.Vector3, T.Vector3, T.Vector3])), size = t.getArea(); if (size < 0.0012) continue
        const n = t.getNormal(new T.Vector3()); if (w.determinant() < 0) n.negate(); if (n.y < -0.2) continue
        const d = n.dot(t.a), me: Tri = { c: '#' + (col ? new T.Color().fromBufferAttribute(col as T.BufferAttribute, q[0]) : look.color).getHexString(), k, n, d, t, size }, key = (e: number) => [n.x, n.y, n.z].map((v) => Math.round(v * 50) + 0).join() + ',' + (Math.round(d / 0.004) + e), spots = (s: T.Triangle) => [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4]].map(([a, b, e]) => new T.Vector3().addScaledVector(s.a, a).addScaledVector(s.b, b).addScaledVector(s.c, e).divideScalar(a + b + e))
        for (const e of [-1, 0, 1]) for (const u of planes.get(key(e)) ?? []) {
          if (u.c === me.c || u.k === k || u.n.dot(n) < 0.99998) continue
          const both = [...spots(t).filter((v) => holds(u.t, v)), ...spots(u.t).filter((v) => holds(t, v))].filter((v) => Math.abs(n.dot(v) - d) + Math.abs(u.n.dot(v) - u.d) < 0.0007); if (!both.length) continue
          const [a, b] = [k, u.k].map((x) => pieces[x].m.userData.from ?? '?').sort(), id = a + b, had = pairs.get(id); if (had && had.sum > 0.2) continue
          const seen = both.find((v) => views.some((dir) => { eyes.set(v.clone().addScaledVector(n, 0.003), dir); return dir.dot(n) > 0.1 && !eyes.intersectObjects(solid, false).length })); if (!seen) continue
          const sum = Math.min(size, u.size) + (had?.sum ?? 0); pairs.set(id, { sum, at: had?.at ?? seen, text: had?.text ?? `${n.y > 0.9 ? 'top' : n.y > 0.2 ? 'slope' : 'side'} ${me.c} on ${u.c}: ${a}  |  ${b}` })
        }
        const kk = key(0); planes.get(kk)?.push(me) ?? planes.set(kk, [me])
      }
    }
    for (const { sum, at, text } of pairs.values()) if (sum > 0.006) out.push(`FLICKERS  about ${sum.toFixed(3)} at (${f2(at.x)}, ${f2(at.y)}, ${f2(at.z)}) ${text}`)
  }
  const children = await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
  const world = new World(place.info, { ...def, build } as any, children, silence)
  if (still) for (const d of world.doors) { const r = { kind: 'door', line: d.path.split('/').pop()!, label: '', o: d.group } as Rec, p = d.group.position; const g = under(p.x, p.z); for (const s of solids) if (inside(s, p.clone().setY(s.base!.y + 0.1), 0.25)) say('INSIDE', r, `landmark touches ${s.kind} ${s.line}`); if (g && Math.abs(g.y - p.y) > 0.12) say(g.y > p.y ? 'BURIED' : 'FLOATS', r, `landmark: ground is at ${f2(g.y)}, landmark at ${f2(p.y)}`) }
  // Moving things: a while of everyday life, then every show.
  const v = new T.Vector3(), before = new Map<Rec, T.Vector3>()
  const check = (what: string) => { world.root.updateMatrixWorld(true); for (const r of movers) {
    let s: any = r.o; while (s && s.visible) s = s.parent
    if (s || Math.abs(r.o.matrixWorld.determinant()) < 1e-5) continue
    v.setFromMatrixPosition(r.o.matrixWorld); const was = before.get(r); before.set(r, v.clone()); if (!was || was.distanceTo(v) < 0.004) continue
    const at = `${what} at (${f2(v.x)}, ${f2(v.y)}, ${f2(v.z)})`
    for (const b of solids) if (inside(b, v.clone().setY(v.y + 0.08))) say('DRIVES IN', r, `${at} goes through ${b.kind} ${b.line}`)
    const g = under(v.x, v.z); if (!g) { continue }
    if (g.y > v.y + 0.12) say('SINKS', r, `${at}: ${g.g.kind} ${g.g.line} is ${f2(g.y - v.y)} higher`)
    if (r.kind === 'boat' && !g.g.water && Math.abs(v.y - g.y) < 0.2) say('ON LAND', r, `${at}, on ${g.g.kind} ${g.g.line}`)
    if ((r.kind === 'car' || r.kind === 'person') && g.g.water && Math.abs(v.y - g.y) < 0.08) say('ON WATER', r, at)
  } }
  if (still) for (let t = 0; t < 40; t += 0.25) { world.update(0.05); for (let i = 0; i < 4; i++) world.update(0.05); check('everyday') }
  if (still) flickers()
  for (const [id, { show }] of [...world.shows, ...world.acts].filter((_, i) => MODE === `shows${i % 3}`)) { before.clear(); world.night = show.when === 'night' ? 1 : 0; world.acts.has(id) ? world.perform(id) : world.start(id); for (let t = 0; t < show.seconds; t += 0.2) { world.update(0.2); check(`${id}@${t.toFixed(1)}s`) } world.update(1) }
  out.sort(); writeFileSync(`${process.env.OUT}/audit-${MODE}.txt`, out.join('\n'))
}, 580_000)
