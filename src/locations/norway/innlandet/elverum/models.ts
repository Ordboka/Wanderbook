// Houses and trees of the forest around Elverum. People and the elk are borrowed from the maps next door.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** A pine: a tall red trunk with everything at the top. */
export function pine(kit: Kit, p: T.Object3D, x: number, z: number, h: number, y = 0) {
  const g = kit.group(p, x, y, z), lean = Math.sin(x * 7 + z * 3) * 0.05; g.scale.setScalar(h)
  kit.rod(g, '#8a5f45', [0, 0, 0], [lean * 0.5, 0.5, 0], 0.045); kit.rod(g, '#c07f4e', [lean * 0.5, 0.46, 0], [lean, 1.05, 0], 0.034)
  kit.ball(g, '#3f7a4e', 0.24, lean, 1.08, 0, 0.16); kit.ball(g, '#356b45', 0.17, lean + 0.15, 0.93, 0.05, 0.1); kit.ball(g, '#4a8757', 0.16, lean - 0.14, 0.97, -0.04, 0.1)
  return g
}
/** A log cabin with the gable on +x and -x and the door at +z. `open` leaves the front away, so that you can look in. */
export function cabin(kit: Kit, p: T.Object3D, x: number, z: number, { w = 0.8, d = 0.6, h = 0.42, turn = 0, y = 0, roof = '#7a9a4e', open = false, dark = false } = {}) {
  const g = kit.group(p, x, y, z), tone = dark ? ['#5a4030', '#684a36'] : ['#8a5f3e', '#7a5236'], n = Math.round(h / 0.07); g.rotation.y = turn
  for (let i = 0; i < n; i++) {
    const v = 0.035 + i * 0.07, c = tone[i % 2]
    kit.rod(g, c, [-w / 2 - 0.06, v, -d / 2], [w / 2 + 0.06, v, -d / 2], 0.038)
    if (!open) kit.rod(g, c, [-w / 2 - 0.06, v, d / 2], [w / 2 + 0.06, v, d / 2], 0.038); else for (const s of [-1, 1]) kit.rod(g, c, [s * (w / 2 - 0.05), v, d / 2], [s * (w / 2 + 0.06), v, d / 2], 0.038)
    for (const s of [-1, 1]) kit.rod(g, tone[(i + 1) % 2], [(s * w) / 2, v + 0.03, -d / 2 - 0.06], [(s * w) / 2, v + 0.03, d / 2 + 0.06], 0.038)
  }
  if (!open) { kit.box(g, '#3f2c22', w * 0.18, h * 0.7, 0.05, -w * 0.18, 0, d / 2 + 0.02); kit.box(g, kit.window, w * 0.14, h * 0.3, 0.05, w * 0.2, h * 0.4, d / 2 + 0.02) }
  const top = kit.group(g, 0, h, 0), a = d / 2 + 0.1, up = d * 0.42; top.rotation.y = Math.PI / 2
  if (open) { // only the back half of the roof
    kit.cut(top, roof, [[0, up - 0.02], [a, -0.04], [a, 0.04], [0, up + 0.06]], w + 0.24); for (const s of [-1, 1]) kit.cut(top, tone[0], [[-d / 2, 0], [d / 2, 0], [0, up]], 0.05, 0, 0, (s * w) / 2)
  } else { kit.cut(top, tone[0], [[-d / 2, 0], [d / 2, 0], [0, up]], w); for (const s of [-1, 1]) kit.cut(top, roof, s > 0 ? [[0, up - 0.02], [a, -0.04], [a, 0.04], [0, up + 0.06]] : [[0, up + 0.06], [-a, 0.04], [-a, -0.04], [0, up - 0.02]], w + 0.24) }
  return g
}
/** A sturdy horse in winter coat. Faces +x, 0.7 tall. */
export function horse(kit: Kit, p: T.Object3D, coat = '#c99a5a', mane = '#efe3c8') {
  const g = kit.live(p), body = kit.live(g)
  kit.ball(body, coat, 0.26, 0, 0.42, 0, 0.15, 0.13); kit.rod(body, coat, [0.18, 0.46, 0], [0.33, 0.66, 0], 0.075)
  const head = kit.live(body, 0.33, 0.68, 0); kit.ball(head, coat, 0.12, 0.08, -0.01, 0, 0.065, 0.06); for (const s of [-1, 1]) { kit.cone(head, coat, 0.022, 0.07, -0.01, 0.04, s * 0.035, 5); kit.ball(head, '#241d2b', 0.012, 0.07, 0.03, s * 0.056) }
  kit.rod(body, mane, [0.14, 0.55, 0], [0.3, 0.74, 0], 0.03); kit.rod(body, mane, [-0.25, 0.46, 0], [-0.33, 0.2, 0], 0.03)
  const legs = [[0.15, 0.06], [0.15, -0.06], [-0.16, 0.06], [-0.16, -0.06]].map(([x, z]) => { const l = kit.live(g, x, 0.36, z); kit.rod(l, coat, [0, 0, 0], [0, -0.34, 0], 0.035); return l })
  return { g, body, head, walk(k: number, amount = 0.5) { legs.forEach((l, i) => (l.rotation.z = Math.sin(k + (i === 0 || i === 3 ? 0 : Math.PI)) * amount)) } }
}
/** The folk high school: long, white-yellow, two floors, with the gym at one end. The front faces +z. Returns the front door. */
export function school(kit: Kit, p: T.Object3D) {
  const long = kit.group(p, -0.35, 0, -0.45); long.rotation.y = Math.PI / 2
  kit.house(long, '#ead9a8', 0, 0, { w: 0.85, d: 2.1, h: 0.78, floors: 2, roof: '#8a4a3c', pitch: 0.5, door: false })
  kit.house(p, '#ead9a8', 1.0, -0.3, { w: 0.85, d: 1.25, h: 0.66, roof: '#8a4a3c', pitch: 0.5, door: false, chimney: false })
  // The porch is high enough for a king.
  kit.box(p, '#fff8ec', 0.46, 0.68, 0.2, -0.35, 0, 0.06); kit.box(p, '#2a1d18', 0.32, 0.6, 0.012, -0.35, 0.04, 0.16); for (const s of [-1, 1]) kit.rod(p, '#fff8ec', [-0.35 + s * 0.26, 0, 0.34], [-0.35 + s * 0.26, 0.69, 0.34], 0.02); const cap = kit.group(p, -0.35, 0.68, 0.18); kit.cut(cap, '#8a4a3c', [[-0.34, 0], [0.34, 0], [0, 0.15]], 0.42)
  kit.box(p, '#c9c2b4', 0.66, 0.06, 0.3, -0.35, -0.01, 0.31)
  const door = kit.live(p, -0.51, 0.05, 0.172); kit.box(door, '#6a4030', 0.32, 0.59, 0.02, 0.16, 0, 0); kit.ball(door, '#d9a83e', 0.013, 0.285, 0.28, 0.016)
  return door
}
