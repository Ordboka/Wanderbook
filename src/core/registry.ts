// The folder tree under src/locations IS the map. There is no list to edit: adding
// norway/stavanger/location.ts is enough for Stavanger to exist inside Norway.
import type { Design, LocationInfo, SceneDef } from './types'
import type { Finale } from '@/engine/party'
import type { NextDoor } from '@/engine/beyond'
import type { Touches } from '@/engine/touches'
import type { Landmark } from '@/engine/world'
import { touch, type BorderData, type LineData } from '@/engine/border'

export interface Place {
  /** 'norway/oslo/sagene': folder, URL and logbook key in one. */
  path: string
  info: LocationInfo
  parent?: Place
  children: Place[]
  /** Address of the picture on its sign: the coat of arms of a county or municipality (`arms.webp` in its folder), the flag of a country (`flag.svg`). */
  arms?: string
  /** Its own paper and buttons. Without one it has those of the place around it. */
  design?(): Design
  scene(): Promise<SceneDef>
  landmark?(): Promise<Landmark>
  /** What makes the show for a complete place its own. */
  finale?(): Promise<Finale>
  /** How you arrive, what a find sounds like, what is below and what happens if you wait. */
  touches?(): Promise<Touches>
  /** Where the places inside are, by folder. */
  borders?(): Promise<Record<string, BorderData>>
  /** The borders between them. */
  lines?(): Promise<LineData>
}

const infos = import.meta.glob<LocationInfo>('/src/locations/**/location.ts', { eager: true, import: 'default' })
const scenes = import.meta.glob<SceneDef>('/src/locations/**/scene.ts', { import: 'default' })
const landmarks = import.meta.glob<Landmark>('/src/locations/**/landmark.ts', { import: 'default' })
const arms = import.meta.glob<string>('/src/locations/**/arms.webp', { eager: true, query: '?url', import: 'default' })
const flags = import.meta.glob<string>('/src/locations/**/flag.svg', { eager: true, query: '?url', import: 'default' })
const designs = import.meta.glob<() => Design>('/src/locations/**/design.ts', { eager: true, import: 'default' })
const finales = import.meta.glob<Finale>('/src/locations/**/finale.ts', { import: 'default' })
const touches = import.meta.glob<Touches>('/src/locations/**/touches.ts', { import: 'default' })
const borders = import.meta.glob<Record<string, BorderData>>('/src/locations/**/counties.json', { import: 'default' })
const lines = import.meta.glob<LineData>('/src/locations/**/lines.json', { import: 'default' })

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
    arms: arms[`${ROOT}${path}/arms.webp`] ?? flags[`${ROOT}${path}/flag.svg`],
    design: designs[`${ROOT}${path}/design.ts`],
    scene: scenes[`${ROOT}${path}/scene.ts`],
    landmark: landmarks[`${ROOT}${path}/landmark.ts`],
    finale: finales[`${ROOT}${path}/finale.ts`],
    touches: touches[`${ROOT}${path}/touches.ts`],
    borders: borders[`${ROOT}${path}/counties.json`],
    lines: lines[`${ROOT}${path}/lines.json`],
  }
  places.set(path, place)
  parent?.children.push(place)
}
for (const p of places.values()) if (p.info.within) {
  const parent = places.get(p.info.within)
  if (!parent) throw new Error(`${p.path} is within ${p.info.within}, but there is no such folder`)
  p.parent = parent
  parent.children.push(p)
}
for (const p of places.values()) p.children.sort((a, b) => a.info.name.localeCompare(b.info.name))

const ids = ({ info }: Place) => [...Object.keys(info.secrets), ...Object.keys(info.sights ?? {})]
const was = [...places.values()].flatMap((p) => (p.info.was ?? []).map((old): [string, Place] => [old, p]))
/** Where finds have moved to: 'norway/alesund#jazz' → 'norway/more-romsdal/molde'. A whole folder that moved brings along everything that is still in it; what is listed by name has gone somewhere else. */
export const moved = new Map([
  ...was.filter(([old]) => !old.includes('#')).flatMap(([old, p]) => family(p).flatMap((q) => ids(q).map((id): [string, string] => [`${old}${q.path.slice(p.path.length)}#${id}`, q.path]))),
  ...was.filter(([old]) => old.includes('#')).map(([old, p]): [string, string] => [old, p.path]),
])
/** The place at a path. An old link to a place that has moved deeper into the tree still finds it. */
export function lookup(path: string): Place | undefined {
  const here = places.get(path), folder = was.find(([old]) => path === old || path.startsWith(`${old}/`))
  if (here || folder) return here ?? places.get(folder![1].path + path.slice(folder![0].length))
  return was.some(([old]) => old.startsWith(`${path}#`)) ? [...places.values()].find((p) => p.path.endsWith(path.slice(path.lastIndexOf('/')))) : undefined
}

/** The top of the map, where everybody starts. */
export const world = places.get('world')!
/** A map that only shows the way to other maps: the world, or a continent. */
export const overview = ({ info: { kind } }: Place) => kind === 'world' || kind === 'continent'
export const countries = [...places.values()].filter((p) => p.info.kind === 'country')

/** The other places on the parent's map that have a border. `next` is true for those that share it with this one. */
export async function around({ path, parent }: Place): Promise<NextDoor> {
  const folder = path.slice(path.lastIndexOf('/') + 1), [all, lines] = await Promise.all([parent?.borders?.(), parent?.lines?.()]), mine = all?.[folder]
  // Neighbourhoods have no borders on file. Their scene says who is next door. The rest of the grey land leads back to the place they are a part of.
  if (!mine) {
    const plain = (p: Place, above = false) => ({ path: p.path, info: p.info, border: [], next: false, above })
    return { around: parent ? [...(all ? [] : parent.children.filter((p) => p.path !== path).map((p) => plain(p))), plain(parent, true)] : [], lines: [] }
  }
  // The land across the border belongs to a country with a map of its own. A sign there leads to that map.
  const abroad = await Promise.all(countries.filter((c) => c !== parent && c.borders).map(async (c) => ({ path: c.path, info: c.info, border: Object.values(await c.borders!()).flat(), next: true })))
  return {
    around: [...parent!.children.flatMap((p) => { const border = all[p.path.slice(parent!.path.length + 1)]; return p.path !== path && border ? [{ path: p.path, info: p.info, border, next: touch(mine, border) }] : [] }), ...abroad.filter((c) => touch(mine, c.border))],
    lines: (lines ?? []).filter((l) => l[0] !== folder && l[1] !== folder),
  }
}
/** Root first, the place itself last. */
export function trail(place: Place): Place[] {
  return place.parent ? [...trail(place.parent), place] : [place]
}
/** The same, from the country down: for stamps and addresses, where the rest goes without saying. */
export const address = (place: Place) => trail(place).filter((p) => !overview(p))
/** The place and everything inside it. */
export function family(place: Place): Place[] {
  return [place, ...place.children.flatMap(family)]
}
/** The small things of a place. How you arrive and the sound of a find come from the place around it if it has none of its own, but not from a whole country. */
export async function touched(place: Place): Promise<Touches> {
  const above = place.parent && !overview(place.parent) && place.parent.info.kind !== 'country' ? touched(place.parent) : undefined
  const [own, around] = await Promise.all([place.touches?.(), above])
  return { arrival: around?.arrival, found: around?.found, ...own }
}
