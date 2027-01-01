// The counties on the map of the country: each in its own green (or not so green), with a dashed line between them.
import * as T from 'three'
import { known } from '@/engine/answers'
import { readBorder, rings, within } from '@/engine/border'
import { TAU } from '@/engine/ease'
import type { Kit, P2 } from '@/engine/kit'
import data from './counties.json'

type County = keyof typeof data
/** Roughly the colour of the county on its own map. Neighbours have to differ. */
const LOOK: Record<County, string> = {
  oslo: '#e8c98a', akershus: '#6fb544', ostfold: '#c9c455', vestfold: '#4fa564', buskerud: '#cf9a4c', telemark: '#8fa83f', agder: '#7cc94f', rogaland: '#4c9a72',
  vestland: '#3f9450', 'more-romsdal': '#93c257', innlandet: '#4f8a3f', trondelag: '#c4bb4e', nordland: '#55a878', troms: '#cf9a45', finnmark: '#d07a45',
}
const NAMES = Object.keys(data) as County[]

export function counties(spot: (lat: number, lon: number) => T.Vector3, height: (x: number, z: number) => number) {
  const at = (lat: number, lon: number): P2 => { const v = spot(lat, lon); return [v.x, v.z] }
  const all = NAMES.map((name) => rings(data[name], at).map((ring) => { const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]); return { ring, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] } }))
  const inside = (x: number, z: number) => all.findIndex((c) => c.some(({ ring, box: b }) => x > b[0] && x < b[1] && z > b[2] && z < b[3] && within(ring, x, z)))
  /** Which county a spot is in. Small islands and the outermost rocks belong to whoever is nearest. */
  const of = (x: number, z: number) => {
    let i = inside(x, z)
    for (let r = 0.12; i < 0 && r < 1.3; r += 0.14) for (let k = 0; i < 0 && k < 10; k++) i = inside(x + Math.cos((k / 10) * TAU) * r, z + Math.sin((k / 10) * TAU) * r)
    return i < 0 ? undefined : NAMES[i]
  }
  const paint = new T.Color(), mix = new T.Color()
  return {
    of,
    tint(ground: string, x: number, z: number, much: number) { const c = of(x, z); return c ? `#${paint.set(ground).lerp(mix.set(LOOK[c]), much).getHexString()}` : ground },
    /** Every line lies between two counties, so only the first of the two draws it. */
    draw(kit: Kit, parent: T.Object3D) {
      NAMES.forEach((name, i) => readBorder(data[name], { at, height }, 0.16).draw(kit, parent, {
        dash: 0.2, gap: 0.15, wide: 0.05, lift: 0.04,
        inside: known((x: number, z: number) => { let last = false; for (let k = 0; k < 8; k++) { const j = inside(x + Math.cos((k / 8) * TAU) * 0.2, z + Math.sin((k / 8) * TAU) * 0.2); if (j >= 0 && j < i) return false; last ||= j > i } return last }),
      }))
    },
  }
}
