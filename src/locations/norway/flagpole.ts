// The giant flag beside the Eidsvoll building. A tap on it plays songs/anthem.ts.
import * as T from 'three'
import { TAU, hold, lerp, pop } from '@/engine/ease'
import type { Kit } from '@/engine/kit'
import type { Sound } from '@/engine/sound'
import type { Act } from '@/engine/world'
import { BLUE, RED, WHITE } from './stage'
import { anthem, somebody } from './story'

/** The flag, 22 wide and 16 high. */
const colour = (x: number, y: number) => ((x >= 7 && x < 9) || (y >= 7 && y < 9) ? BLUE : (x >= 6 && x < 10) || (y >= 6 && y < 10) ? WHITE : RED)
/** Cloth in the colours of the flag, hanging from x 0 with its middle at y 0. */
function cloth(parent: T.Object3D, wide: number) {
  const NX = 44, NY = 16, high = (wide * 16) / 22, pos = new Float32Array(NX * NY * 12), col = new Float32Array(NX * NY * 12), ix: number[] = [], c = new T.Color(), at: [number, number][] = []
  for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { const q = at.length; c.set(colour(((x + 0.5) / NX) * 22, ((y + 0.5) / NY) * 16)); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.toArray(col, at.length * 3); at.push([(x + a) / NX, (y + b) / NY]) } ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) }
  const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(pos, 3)).setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3)).setAttribute('color', new T.BufferAttribute(col, 3)).setIndex(ix), m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.05 })), n = g.attributes.normal.array as Float32Array
  m.userData.keep = true; m.castShadow = true; parent.add(m)
  const blow = (t: number) => {
    at.forEach(([a, b], i) => { const w = a * 7 - t * 3.6 + b * 1.1, soft = Math.min(1, a * 2.2), k = wide * 0.06 * soft, s = Math.cos(w) * 0.42 * soft, l = 1 / Math.hypot(1, s); pos.set([a * wide, (b - 0.5) * high + Math.sin(w * 0.7 + 1) * k * 0.35, Math.sin(w) * k], i * 3); n.set([-s * l, 0, l], i * 3) })
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
  }
  // Big enough for a tap wherever the wind has it.
  blow(0); g.boundingSphere = new T.Sphere(new T.Vector3(wide / 2, 0, 0), wide * 0.75); g.boundingBox = new T.Box3(new T.Vector3(0, -high * 0.65, -0.1), new T.Vector3(wide, high * 0.65, 0.1))
  return { m, blow }
}

/** Next to the Eidsvoll building, where the song was sung in public for the first time. */
export const POLE = { x: -8.52, z: 12.85 }
export const WIDE = 1.75
const TALL = 3.2, TOP = TALL - (WIDE * 8) / 22 - 0.07, HANDS = 0.95
/** The pole, its flag and the two people who hoist it. Morning Mood brings one of its own, so that both can stand here at their own time. */
export function mast(kit: Kit, root: T.Object3D, y: number) {
  const g = kit.live(root, POLE.x, y, POLE.z); kit.ball(g, '#7fae4a', 0.5, 0, -0.03, 0, 0.13, 0.46); kit.disk(g, '#a9adb0', 0.2, 0.08, 0, 0.07, 0, 0.17, 10); kit.rod(g, '#fbf9f2', [0, 0.1, 0], [0, TALL, 0], 0.03); kit.ball(g, '#e2b04a', 0.062, 0, TALL + 0.04, 0)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; kit.ball(g, ['#ffffff', '#d8372d', '#3f6fd0'][i % 3], 0.036, 0.29 * Math.cos(a), 0.1, 0.27 * Math.sin(a), 0.032) }
  const sheet = kit.live(g, 0.03, TOP, 0), flag = cloth(sheet, WIDE), crew = [somebody(kit, g, { coat: '#2f4f86', skirt: '#2f4f86', apron: '#f4ecd8', hair: '#d9b25a', bun: true, size: 1.4 }), somebody(kit, g, { coat: '#26262e', hair: '#6b4a35', size: 1.5 })]
  return {
    g, sheet, flag,
    /** `up` is how high the flag is, from 0 in their hands to 1 at the top. `here` is whether they are, `reach` stretches their arms up, `haul` pulls the line. */
    pose(t: number, up: number, here: number, haul = 0, reach = 0) {
      sheet.position.set(0.03, lerp(HANDS, TOP, up), 0)
      crew.forEach(({ g: p, armL, armR, head }, i) => { const pull = Math.sin(t * 7 + i * Math.PI) * haul, s = i ? 1 : -1, arms = -2 * haul - 2.7 * reach * (1 - haul); p.visible = here > 0; p.scale.setScalar((i ? 1.5 : 1.4) * Math.max(0.01, here)); p.position.set(s * 0.27, 0.06, 0.24); p.rotation.y = lerp(s * -0.25, s * -2.2, haul); armL.rotation.x = arms + 0.55 * pull; armR.rotation.x = arms - 0.55 * pull; head.rotation.x = -0.4 * Math.max(reach, up * here) })
    },
  }
}

/** The one on the map. It is bare until everything in Norway is found and the flag has come down from the sky, in finale.ts. */
export function flagpole(kit: Kit, root: T.Object3D, sound: Sound, y: number, won: () => boolean): { target: T.Group; act: Act } {
  const { g, sheet, flag, pose } = mast(kit, root, y), rest = () => { pose(0, 1, 0); sheet.visible = won() }
  rest()
  return { target: g, act: {
    seconds: 11, cues: anthem({ sound }, 1.2, 104, [1, 4], () => 0.8), focus: 0.36, look: [0.4, 1.6, 0], solo: true,
    play(t) { rest(); if (t) pose(t, 1 - hold(t, 0.4, 1.3, 1.7, 9), pop(hold(t, 0.05, 0.45, 10.4, 10.9)), hold(t, 0.4, 0.6, 8.8, 9.1)); flag.blow(t) },
    idle(t) { rest(); if (sheet.visible) flag.blow(t) },
  } }
}
