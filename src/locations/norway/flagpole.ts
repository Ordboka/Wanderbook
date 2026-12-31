// The big flag beside the Eidsvoll building. A tap on it plays songs/anthem.ts.
import * as T from 'three'
import { TAU, hold, lerp, part, pop, ramp } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { Sound } from '@/engine/sound'
import type { Act } from '@/engine/world'
import { BLUE, RED, WHITE } from './stage'
import { anthem, somebody } from './story'

/** The flag, 22 wide and 16 high. */
const colour = (x: number, y: number) => ((x >= 7 && x < 9) || (y >= 7 && y < 9) ? BLUE : (x >= 6 && x < 10) || (y >= 6 && y < 10) ? WHITE : RED)
/** Cloth in the colours of the flag, hanging from x 0 with its middle at y 0. `open` 0 is a bundle at the pole, 1 is all of it. */
function cloth(parent: T.Object3D, wide: number) {
  const NX = 44, NY = 16, high = (wide * 16) / 22, pos = new Float32Array(NX * NY * 12), col = new Float32Array(NX * NY * 12), ix: number[] = [], c = new T.Color(), at: [number, number][] = []
  for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { const q = at.length; c.set(colour(((x + 0.5) / NX) * 22, ((y + 0.5) / NY) * 16)); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.toArray(col, at.length * 3); at.push([(x + a) / NX, (y + b) / NY]) } ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
  const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3)).setAttribute('color', new T.BufferAttribute(col, 3)).setIndex(ix), m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.05 })), n = g.attributes.normal.array as Float32Array
  m.userData.keep = true; m.castShadow = true; parent.add(m)
  const blow = (t: number, open = 1) => {
    at.forEach(([a, b], i) => { const w = a * 7 - t * 3.6 + b * 1.1, soft = Math.min(1, a * 2.2), k = wide * 0.06 * soft, s = Math.cos(w) * 0.42 * soft, l = 1 / Math.hypot(1, s); pos.set([a * wide * open, (b - 0.5) * high + Math.sin(w * 0.7 + 1) * k * 0.35 - (1 - open) * a * high * 0.7, Math.sin(w) * k], i * 3); n.set([-s * l, 0, l], i * 3) })
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
  }
  // Big enough for a tap wherever the wind has it.
  blow(0); g.boundingSphere = new T.Sphere(new T.Vector3(wide / 2, 0, 0), wide * 0.75); g.boundingBox = new T.Box3(new T.Vector3(0, -high * 0.65, -0.1), new T.Vector3(wide, high * 0.65, 0.1))
  return { m, blow }
}

const TALL = 2.25, WIDE = 1.12, TOP = TALL - (WIDE * 8) / 22 - 0.06, BPM = 104
/** Two people hoist it to the first four bars of the song. */
export function flagpole(kit: Kit, root: T.Object3D, sound: Sound, x: number, y: number, z: number): { target: T.Group; act: Act } {
  const g = kit.live(root, x, y, z); kit.ball(g, '#7fae4a', 0.44, 0, -0.03, 0, 0.13, 0.4); kit.disk(g, '#a9adb0', 0.17, 0.07, 0, 0.07, 0, 0.15, 10); kit.rod(g, '#fbf9f2', [0, 0.1, 0], [0, TALL, 0], 0.022); kit.ball(g, '#e2b04a', 0.045, 0, TALL + 0.03, 0)
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; kit.ball(g, ['#ffffff', '#d8372d', '#3f6fd0'][i % 3], 0.034, 0.24 * Math.cos(a), 0.1, 0.22 * Math.sin(a), 0.03) }
  const sheet = kit.live(g, 0.02, TOP, 0), flag = cloth(sheet, WIDE), crew = [somebody(kit, g, { coat: '#2f4f86', skirt: '#2f4f86', apron: '#f4ecd8', hair: '#d9b25a', bun: true, size: 1.05 }), somebody(kit, g, { coat: '#26262e', hair: '#6b4a35', size: 1.1 })]
  const pose = (t: number) => {
    const here = hold(t, 0.05, 0.45, 10.4, 10.9), down = hold(t, 0.4, 1.3, 1.7, 9), haul = t > 0.4 && t < 9
    sheet.position.y = lerp(TOP, 0.62, down); crew.forEach(({ g: p, armL, armR, head }, i) => { const pull = Math.sin(t * 7 + i * Math.PI), up = haul ? 1 : 0, s = i ? 1 : -1; p.visible = here > 0; p.scale.setScalar((i ? 1.1 : 1.05) * Math.max(0.01, pop(part(here, 0, 1)))); p.position.set(s * 0.21, 0.06, 0.2); p.rotation.y = haul ? s * -2.2 : s * -0.25; armL.rotation.x = up * (-2 + 0.55 * pull); armR.rotation.x = up * (-2 - 0.55 * pull); head.rotation.x = -0.35 * ramp(t, 2, 4) * here })
    return 1 - 0.75 * down
  }
  pose(0)
  return { target: g, act: { seconds: 11, cues: anthem({ sound }, 1.2, BPM, [1, 4], () => 0.8), play(t) { flag.blow(t, pose(t)) }, idle(t) { pose(0); flag.blow(t) }, focus: 0.3, look: [0.3, 1.2, 0] } }
}
