// The folder tree under src/locations IS the map. There is no list to edit: adding
// norway/stavanger/location.ts is enough for Stavanger to exist inside Norway.
import type { LocationInfo, SceneDef } from './types'
import type { Finale } from '@/engine/party'
import type { Landmark } from '@/engine/world'

export interface Place {
  /** 'norway/oslo/sagene': folder, URL and logbook key in one. */
  path: string
  info: LocationInfo
  parent?: Place
  children: Place[]
  scene(): Promise<SceneDef>
  landmark?(): Promise<Landmark>
  /** What makes the show for a complete place its own. */
  finale?(): Promise<Finale>
}

const infos = import.meta.glob<LocationInfo>('/src/locations/**/location.ts', { eager: true, import: 'default' })
const scenes = import.meta.glob<SceneDef>('/src/locations/**/scene.ts', { import: 'default' })
const landmarks = import.meta.glob<Landmark>('/src/locations/**/landmark.ts', { import: 'default' })
const finales = import.meta.glob<Finale>('/src/locations/**/finale.ts', { import: 'default' })

const ROOT = '/src/locations/'
export const places = new Map<string, Place>()

for (const file of Object.keys(infos).sort((a, b) => a.length - b.length)) {
  const path = file.slice(ROOT.length, -'/location.ts'.length)
  const parent = places.get(path.slice(0, path.lastIndexOf('/')))
  if (path.includes('/') && !parent) throw new Error(`${path} has no parent: add a location.ts one folder up`)
  const place: Place = {
    path,
    info: infos[file],
    parent,
    children: [],
    scene: scenes[`${ROOT}${path}/scene.ts`],
    landmark: landmarks[`${ROOT}${path}/landmark.ts`],
    finale: finales[`${ROOT}${path}/finale.ts`],
  }
  places.set(path, place)
  parent?.children.push(place)
}
for (const p of places.values()) p.children.sort((a, b) => a.info.name.localeCompare(b.info.name))

/** Where finds have moved to: 'norway/alesund#jazz' → 'norway/more-romsdal/molde'. */
export const moved = new Map([...places.values()].flatMap((p) => (p.info.was ?? []).map((key): [string, string] => [key, p.path])))
/** The place at a path. An old link to a place that has moved deeper into the tree still finds it. */
export const lookup = (path: string) => places.get(path) ?? ([...moved.keys()].some((key) => key.startsWith(`${path}#`)) ? [...places.values()].find((p) => p.path.endsWith(path.slice(path.lastIndexOf('/')))) : undefined)

export const countries = [...places.values()].filter((p) => !p.parent)

/** Root first, the place itself last. */
export function trail(place: Place): Place[] {
  return place.parent ? [...trail(place.parent), place] : [place]
}
/** The place and everything inside it. */
export function family(place: Place): Place[] {
  return [place, ...place.children.flatMap(family)]
}
