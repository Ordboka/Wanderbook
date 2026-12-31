// Sweden, Finland and a corner of Russia: flat and pale, so that it is clear whose map this is.
import * as T from 'three'
import { TAU, dice } from '@/engine/ease'
import { clipper } from '@/engine/clip'
import type { Kit } from '@/engine/kit'
import { groundName } from '@/engine/names'
import { lakes as shores } from './nature'
import data from './terrain.json'

type P2 = [x: number, z: number]
/** How high the countries next door are. Norway starts a little higher along the border. */
export const PLAIN = 0.035

const LOOK: Record<string, [code: string, colour: string]> = { Sweden: ['SE', '#a9b68f'], Finland: ['FI', '#9dae8c'], Russia: ['RU', '#adae95'] }
const WOODS: [lat: number, lon: number, r: number, n: number][] = [[61.3, 13.6, 1.5, 26], [60.1, 13.4, 1, 14], [62.3, 15.3, 1.6, 26], [64.1, 17.2, 1.8, 26], [66.1, 18.6, 1.7, 22], [67.4, 22.3, 1.3, 14], [67.5, 27, 1.8, 26], [65.9, 27.6, 1.6, 18], [68.6, 25.2, 1.1, 10]]

/** `rim` is the ellipse of the island. `country` tells whose land it is at a spot, if it is next door. */
export function nextDoor(kit: Kit, root: T.Object3D, { size, rim: { r, squeeze, turn, x, z }, spot, height }: { size: number; height: (x: number, z: number) => number; rim: { r: number; squeeze: number; turn: number; x: number; z: number }; spot: (lat: number, lon: number) => T.Vector3 }) {
  // The edge of the island, corner by corner, a hair wider so that you see the land in the cut.
  const edge = Array.from({ length: 72 }, (_, i): P2 => { const a = (i / 72) * TAU, u = Math.cos(a) * r * squeeze * 1.004, v = Math.sin(a) * r * 1.004; return [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn)] })
  const clip = clipper(edge)
  const within = (ring: P2[], px: number, pz: number) => ring.reduce((odd, b, i) => { const a = ring.at(i - 1)!; return a[1] > pz !== b[1] > pz && px < a[0] + ((pz - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !odd : odd }, false)
  const flat = { soft: false }, lands: { code: string; land: P2[] }[] = []
  for (const [i, { name, rings }] of data.neighbours.entries()) for (const ring of rings) {
    const land = clip(ring.map(([a, b]): P2 => [a * data.unit * size, b * data.unit * size]))
    if (land.length < 3) continue
    const [code, colour] = LOOK[name]
    lands.push({ code, land })
    kit.area(root, colour, land, { ...flat, y: -0.1, h: 0.1 + PLAIN - i * 0.003 }) ; kit.area(root, '#8a7560', land, { ...flat, y: -0.75, h: 0.65 })
  }
  const lakes = shores(spot, (ring) => (ring.filter(([a, b]) => height(a, b) > 0).length < 2 && ring.some(([a, b]) => lands.some(({ land }) => within(land, a, b))) ? PLAIN : undefined)).map(({ ring }) => clip(ring)).filter((l) => l.length > 2)
  for (const shore of lakes) kit.area(root, '#5fa3bf', shore, { ...flat, y: PLAIN - 0.02, h: 0.026 })
  const country = (px: number, pz: number) => lands.find(({ land }) => within(land, px, pz))?.code
  WOODS.forEach(([lat, lon, wide, n], k) => {
    const c = spot(lat, lon)
    kit.forest(root, c.x, c.z, wide, n * 2, { size: 0.33, seed: lat, height: () => PLAIN + 0.02, skip: (px, pz) => !country(px, pz) || height(px, pz) > 0 || lakes.some((l) => within(l, px, pz)), kind: (p, px, pz, h, y) => kit.spruce(p, px, pz, h, y, { color: dice(px, k) > 0.5 ? '#7d9a7c' : '#8aa585' }) })
  })
  // Names lie on the ground, along the country, as they are written there.
  for (const [text, lat, lon, h] of [['SVERIGE', 63.3, 16.6, 1], ['SUOMI\nFINLAND', 66.6, 26.4, 0.72]] as const) {
    const c = spot(lat, lon)
    groundName(kit, root, text, h, [c.x, PLAIN + 0.01, c.z], 49)
  }
  // The ferry between Umeå and Vaasa.
  const ferry = kit.boat(kit.live(root), 0, 0, { len: 0.6, color: '#f4f8fa' }), quays = [[63.55, 20.6], [63.15, 21.2]].map(([a, b]) => spot(a, b).setY(0)), [umea, vaasa] = quays, heading = Math.atan2(umea.z - vaasa.z, vaasa.x - umea.x)
  return { country, sail(t: number) { const k = 0.5 - 0.5 * Math.cos(t * 0.12); ferry.position.lerpVectors(umea, vaasa, k); ferry.rotation.y = heading + (Math.sin(t * 0.12) < 0 ? Math.PI : 0) } }
}
