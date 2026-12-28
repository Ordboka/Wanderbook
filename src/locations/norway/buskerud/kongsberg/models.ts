// The things that belong to Kongsberg: a church with a lid, a mint, a press, a train for the mine, and an ox.
import * as T from 'three'
import type { Kit } from '@/engine/kit'
import { doll } from '../parts'

const BRICK = '#a8563e', PALE = '#f1ebdc', ROOF = '#4b4a50'
/** The church in Kongsberg: a big brick box in the shape of a cross. Front +z, tower over the entrance. The roof, the front and the tower come off in one piece. */
export function church(kit: Kit, p: T.Object3D) {
  const lid = kit.live(p), W = 2.1, D = 1.15, H = 0.95, wall = (g: T.Object3D, w: number, d: number, x: number, z: number) => kit.box(g, BRICK, w, H, d, x, 0, z), pane = (g: T.Object3D, x: number, y: number, z: number, side = false) => { kit.box(g, PALE, side ? 0.03 : 0.17, 0.27, side ? 0.17 : 0.03, x, y, z); kit.box(g, kit.window, side ? 0.04 : 0.12, 0.22, side ? 0.12 : 0.04, x, y + 0.025, z) }
  wall(p, W, 0.08, 0, -D / 2); wall(p, 0.08, D, -W / 2, 0); wall(p, 0.08, D, W / 2, 0); for (const s of [-1, 1]) for (const z of [-0.3, 0, 0.3]) for (const y of [0.14, 0.55]) pane(p, (s * W) / 2, y, z, true)
  kit.box(p, '#c9b99a', W, 0.03, D, 0, 0, 0)
  // Off comes the front …
  wall(lid, W + 0.02, 0.08, 0, D / 2); for (const x of [-0.85, -0.55, 0.55, 0.85]) for (const y of [0.14, 0.55]) pane(lid, x, y, D / 2 + 0.04); kit.box(lid, PALE, W + 0.12, 0.06, D + 0.14, 0, H, 0)
  kit.mesh(lid, new T.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).scale(1.56, 0.62, 0.9).translate(0, 0.31, 0), ROOF, 0, H + 0.05, 0)
  // … with the tower.
  const Z = D / 2 + 0.2; kit.box(lid, BRICK, 0.62, 1.62, 0.44, 0, 0, Z); kit.box(lid, PALE, 0.68, 0.05, 0.5, 0, 1.0, Z); kit.box(lid, PALE, 0.68, 0.06, 0.5, 0, 1.6, Z); kit.box(lid, PALE, 0.24, 0.42, 0.03, 0, 0, Z + 0.22); kit.box(lid, '#5a3528', 0.18, 0.37, 0.04, 0, 0, Z + 0.22); pane(lid, 0, 0.62, Z + 0.22)
  kit.disk(lid, PALE, 0.13, 0.03, 0, 1.3, Z + 0.215, 0.13, 20).rotation.x = Math.PI / 2; kit.disk(lid, '#1f2530', 0.105, 0.035, 0, 1.3, Z + 0.216, 0.105, 20).rotation.x = Math.PI / 2; kit.rod(lid, '#e6b84a', [0, 1.3, Z + 0.258], [0, 1.375, Z + 0.258], 0.008); kit.rod(lid, '#e6b84a', [0, 1.3, Z + 0.258], [0.055, 1.28, Z + 0.258], 0.008)
  kit.lathe(lid, '#4f7f74', [[0.36, 0], [0.34, 0.1], [0.2, 0.24], [0.16, 0.3]], 0, 1.66, Z, 8); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; kit.box(lid, PALE, 0.035, 0.26, 0.035, Math.cos(a) * 0.13, 1.95, Z + Math.sin(a) * 0.13) } kit.lathe(lid, '#4f7f74', [[0.19, 0], [0.17, 0.08], [0.06, 0.2], [0.025, 0.42], [0, 0.46]], 0, 2.2, Z, 8); kit.ball(lid, '#e6b84a', 0.04, 0, 2.68, Z)
  // Inside: everything on one wall, blue, white and gold.
  const back = -D / 2 + 0.05, marble = '#9db8c4', gold = kit.lit('#e9bf55'); kit.box(p, '#dfe8ea', W - 0.1, H - 0.02, 0.02, 0, 0.02, back); for (const x of [-0.62, -0.36, 0.36, 0.62]) { kit.disk(p, marble, 0.04, 0.6, x, 0.03, back + 0.08, 0.04, 10); kit.disk(p, gold, 0.05, 0.03, x, 0.62, back + 0.08, 0.05, 10) }
  kit.box(p, '#f4f1ea', 0.36, 0.13, 0.13, 0, 0.03, back + 0.12); kit.box(p, gold, 0.24, 0.17, 0.02, 0, 0.17, back + 0.03); kit.lathe(p, marble, [[0, 0], [0.05, 0.02], [0.13, 0.1], [0.13, 0.2]], 0, 0.36, back + 0.15, 12); kit.box(p, gold, 0.28, 0.02, 0.2, 0, 0.72, back + 0.12); kit.box(p, marble, 1.4, 0.05, 0.2, 0, 0.66, back + 0.1)
  const pipes = Array.from({ length: 13 }, (_, i) => { const g = kit.live(p, (i - 6) * 0.085, 0.71, back + 0.1), h = 0.22 + 0.13 * Math.abs(Math.cos((i - 6) * 0.52)); kit.disk(g, i % 3 ? '#dfe4ea' : gold, 0.03, h, 0, 0, 0, 0.03, 8); return g })
  const priest = doll(kit, p, '#22242c', { skirt: '#22242c' }); priest.position.set(0, 0.43, back + 0.15); priest.scale.setScalar(0.5); kit.disk(priest, '#f8f5ec', 0.1, 0.03, 0, 0.35, 0, 0.1, 12)
  const people = Array.from({ length: 24 }, (_, i) => { const row = Math.floor(i / 8), d = doll(kit, p, ['#3b4660', '#6a4a3a', '#5b7a4a', '#8a3a34', '#c9a24a', '#4a4a5a'][(i * 5) % 6], { hair: ['#d9b05a', '#5a3f2a', '#8a8580'][i % 3], skirt: i % 4 === 1 ? '#4a3a4a' : undefined }); d.position.set((i % 8 - 3.5) * 0.22 + (i % 8 > 3 ? 0.06 : -0.06), 0.03 + row * 0.02, -0.14 + row * 0.2); d.rotation.y = Math.PI; d.scale.setScalar(0.48); d.userData.y = d.position.y; return d }); for (let r = 0; r < 3; r++) for (const s of [-1, 1]) kit.box(p, '#8fa9b4', 0.82, 0.1, 0.03, s * 0.49, 0.03, -0.22 + r * 0.2)
  // The boxes along the sides, for those who could pay.
  for (const s of [-1, 1]) for (const y of [0.4, 0.68]) { kit.box(p, '#dfe8ea', 0.2, 0.03, 0.8, s * 0.92, y, 0.02); kit.box(p, marble, 0.02, 0.1, 0.8, s * 0.82, y, 0.02); kit.box(p, gold, 0.024, 0.02, 0.8, s * 0.82, y + 0.1, 0.02) }
  const lamps = [-0.42, 0, 0.42].map((x, i) => { const g = kit.live(p, x, 1.05 + (i === 1 ? 0.06 : 0), 0.08); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, r = i === 1 ? 0.12 : 0.09; kit.ball(g, kit.lit(['#fff3c4', '#d8efff', '#c9a8f0'][k % 3]), 0.018, Math.cos(a) * r, -0.13, Math.sin(a) * r); kit.ball(g, kit.lit('#eaf6ff'), 0.014, Math.cos(a) * r * 0.5, -0.07, Math.sin(a) * r * 0.5) } kit.halo(g, '#ffe9c0', 0.7, 0, -0.1, 0, { strength: 0.6 }); return g })
  return { lid, pipes, people, priest, lamps }
}
/** Where the money was made. Front +z. */
export function mint(kit: Kit, p: T.Object3D) {
  kit.house(p, '#e8d6a8', -0.12, -0.12, { w: 0.52, d: 0.86, h: 0.44, turn: Math.PI / 2, roof: '#8a4c3a', floors: 2, chimney: true, door: false }); kit.box(p, '#fff8ec', 0.2, 0.3, 0.03, -0.2, 0, 0.145); kit.box(p, '#5a3528', 0.15, 0.26, 0.04, -0.2, 0, 0.145)
  const g = kit.group(p, 0.12, 0.53, 0.17); for (const s of [-1, 1]) { const h = kit.group(g); h.rotation.z = s * 0.75; kit.rod(h, '#6b4630', [0, -0.12, 0], [0, 0.1, 0], 0.013); kit.box(h, '#59626b', 0.09, 0.045, 0.03, 0, 0.09, 0) }
}
export function press(kit: Kit, p: T.Object3D) {
  const g = kit.live(p, 0.36, 0, 0.42), iron = '#3f4652'; kit.box(g, iron, 0.3, 0.1, 0.24); for (const s of [-1, 1]) kit.box(g, iron, 0.05, 0.5, 0.07, s * 0.12, 0.1, 0); kit.box(g, iron, 0.3, 0.08, 0.1, 0, 0.56, 0)
  const ram = kit.live(g, 0, 0.2, 0); kit.disk(ram, '#8d929c', 0.035, 0.5, 0, 0.02, 0, 0.035, 10); kit.disk(ram, '#c9cdd3', 0.06, 0.05, 0, 0, 0, 0.06, 12); const bar = kit.live(ram, 0, 0.54, 0); kit.rod(bar, iron, [-0.3, 0, 0], [0.3, 0, 0], 0.018); for (const s of [-1, 1]) kit.ball(bar, '#c23a2c', 0.055, s * 0.3, 0, 0)
  return { ram, bar }
}
/** The initials of a king in the rock, with a crown. */
export function crownMark(kit: Kit, p: T.Object3D, text: string, x: number, y: number) {
  const g = kit.live(p, x, y, 0), gold = kit.lit('#f0c050'); kit.sign(g, text, 0.17, 0, 0, 0, { bg: '#b4b9be', ink: '#fffbe6' }); kit.box(g, gold, 0.17, 0.03, 0.025, 0, 0.175, 0.01); for (let i = 0; i < 3; i++) { kit.cone(g, gold, 0.03, 0.09, (i - 1) * 0.06, 0.2, 0.01, 4); kit.ball(g, gold, 0.013, (i - 1) * 0.06, 0.295, 0.01) }
  return g
}
/** A small engine and two open wagons with visitors in helmets. They leave along -x. */
export function mineTrain(kit: Kit, p: T.Object3D) {
  const crew: T.Object3D[] = [], g = [0, 1, 2].map((i) => {
    const w = kit.live(p); for (const x of [-0.12, 0.12]) for (const z of [-0.1, 0.1]) kit.ball(w, '#22262e', 0.045, x, 0.03, z, 0.045, 0.018)
    if (!i) { kit.box(w, '#e9b23b', 0.4, 0.17, 0.22, 0, 0.05, 0); kit.box(w, '#c8372d', 0.41, 0.03, 0.225, 0, 0.09, 0); kit.box(w, '#e9b23b', 0.03, 0.2, 0.2, 0.16, 0.2, 0); kit.box(w, '#59626b', 0.24, 0.03, 0.24, 0.07, 0.42, 0); kit.box(w, '#59626b', 0.02, 0.22, 0.2, -0.03, 0.2, 0); kit.ball(w, kit.lit('#fff3c4'), 0.035, -0.205, 0.16, 0); const l = kit.cone(w, new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.22, depthWrite: false }), 0.15, 0.6, -0.5, 0.16, 0, 12); l.rotation.z = -Math.PI / 2; l.position.x = -0.5; l.userData.ghost = true }
    else { kit.box(w, '#5b7a4a', 0.44, 0.06, 0.24, 0, 0.05, 0); for (const z of [-0.115, 0.115]) kit.box(w, '#5b7a4a', 0.44, 0.12, 0.02, 0, 0.09, z); kit.rod(w, '#33394a', [-0.26, 0.07, 0], [-0.2, 0.07, 0], 0.012) }
    for (const x of i ? [-0.12, 0.1] : [0.07]) { const d = doll(kit, w, i ? ['#2f8fd0', '#ff8a2e', '#8a4a7a', '#3f9a6a'][(i - 1) * 2 + (x > 0 ? 1 : 0)] : '#3a4660', { hat: '#f4d03a' }); d.scale.setScalar(0.58); d.position.set(x, i ? 0.06 : 0.12, 0); d.rotation.y = -Math.PI / 2; crew.push(d) }
    return w
  })
  return { g, crew }
}
/** An ox. Looks along +x. */
export function ox(kit: Kit, p: T.Object3D) {
  const g = kit.live(p), hide = '#8a5a3a', dark = '#6e452c'; g.scale.setScalar(0.95); kit.ball(g, hide, 0.2, -0.2, 0.36, 0, 0.17, 0.15); kit.ball(g, hide, 0.19, 0.03, 0.39, 0, 0.18, 0.15); for (const x of [-0.32, 0.08]) for (const z of [-0.09, 0.09]) { kit.box(g, dark, 0.07, 0.26, 0.07, x, 0.02, z); kit.box(g, '#2b2430', 0.075, 0.04, 0.075, x, 0, z) } kit.ball(g, '#f0e8da', 0.12, -0.12, 0.3, 0.075, 0.1, 0.09)
  const head = kit.live(g, 0.2, 0.44, 0); kit.ball(head, hide, 0.12, 0.05, 0.03, 0, 0.11, 0.1); kit.ball(head, '#e8d2b4', 0.075, 0.15, -0.03, 0, 0.06, 0.075); for (const s of [-1, 1]) { kit.tube(head, '#efe6d2', [[0.02, 0.1, s * 0.06], [0.04, 0.15, s * 0.16], [0.09, 0.24, s * 0.17]], 0.018); kit.ball(head, '#241d2b', 0.016, 0.12, 0.06, s * 0.07); kit.ball(head, dark, 0.05, 0, 0.05, s * 0.13, 0.03, 0.05); kit.ball(head, '#5a3a30', 0.012, 0.218, -0.02, s * 0.028) }
  const tail = kit.live(g, -0.39, 0.42, 0); kit.rod(tail, dark, [0, 0, 0], [-0.05, -0.24, 0], 0.014); kit.ball(tail, '#3a2a20', 0.03, -0.05, -0.26, 0, 0.05)
  return { g, head, tail }
}
