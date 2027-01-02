// A journey from place to place on the map of a country: where it calls, when, and which way it goes. No 3D here.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** The day of the journey, from 1, and the hour of that day. */
export type Moment = [day: number, hour: number]
export interface Times { arrive?: Moment; leave?: Moment }
export interface Stop extends Times {
  /** What it says on the quay or the platform. */
  port: string
  /** The place to go ashore in: its folder inside the country, or `/norway/oslo` when it is in another one. */
  place: string
  /** Where the ship lies, which is not on land, or where the station is. */
  at: [lat: number, lon: number]
  /** What is good to know here, such as a change of trains. */
  note?: string
  /** What stands beside this stop, if the place has no landmark of its own. */
  mark?(): Promise<(kit: Kit, g: T.Group) => void>
  /** The same on the way home. */
  back: Times
  /** The way there from the stop before. */
  via?: [lat: number, lon: number][]
  /** The maps it crosses on the way there, by path, and which part of the time has gone by at the end of each. The last one is where it lies when it has come. Without this it stays on the map of the country. */
  over?: [map: string, until: number][]
}
export interface Voyage {
  /** Everything in a scene that `carries` this id can be boarded there. */
  id: string
  /** A tram or a metro belongs to its town, and `voyages.ts` lies there too. Each of its stops is a part of the town. */
  kind: 'ship' | 'train' | 'tram' | 'metro'
  name: string
  /** What the line is called there. It is printed on the ticket. */
  own?: string
  from: string
  to: string
  /** The port that tells it from another journey between the same two ends. */
  through?: string
  /** The company that runs it. It has to be the one on that train or ship, not one that only sells the ticket: `npm run operators` asks the timetables. */
  by: string
  /** The timetable. */
  source: string
  /** Draws the ship, pointing along +x and about half a unit long, or carriage number `i` of the train. `home` is the way back, for the sign in front. */
  vessel(): Promise<(kit: Kit, g: T.Object3D, i: number, home?: boolean) => void>
  /** How many carriages, and how far apart. */
  cars?: number
  gap?: number
  stops: Stop[]
  /** This is the way home (see `homeward`). */
  homeward?: boolean
}
export const defineVoyage = (v: Voyage) => v
/** Does it run between houses, from stop to stop, and not from town to town? */
export const local = ({ kind }: Voyage) => kind === 'tram' || kind === 'metro'
/** The same journey the other way, by the timetable for that. */
export const homeward = (v: Voyage): Voyage => ({
  ...v, from: v.to, to: v.from, homeward: !v.homeward,
  stops: v.stops.map(({ arrive, leave, back, ...s }, i) => { const over = v.stops[i + 1]?.over; return { ...s, ...back, back: { arrive, leave }, via: v.stops[i + 1]?.via?.toReversed(), over: over?.map(([map], k): [string, number] => [map, k ? Math.round((1 - over[k - 1][1]) * 1e4) / 1e4 : 1]).reverse() } }).reverse(),
})
/** Something in a scene that can be boarded, for one journey or for several. It has to stay an object of its own for that. */
export const carries = <O extends T.Object3D>(o: O, ...ids: string[]): O => { o.userData.voyage = ids.join(' '); o.userData.live = true; return o }

/** The maps on the way from stop `i` to the next one. `home` is the map of the country. */
export const over = ({ stops }: Voyage, i: number, home: string) => stops[i + 1]?.over ?? [[home, 1] as [string, number]]
/** The map it lies on at stop `i`. */
export const berth = (v: Voyage, i: number, home: string) => (v.stops[i + 1]?.over?.[0] ?? v.stops[i].over?.at(-1) ?? [home])[0]

/** Hours since midnight before the first day. */
export const hours = ([day, hour]: Moment) => (day - 1) * 24 + hour
/** Some stops have only one of the two in the timetable. */
export const arrives = (s: Times) => hours((s.arrive ?? s.leave)!), leaves = (s: Times) => hours((s.leave ?? s.arrive)!)
/** "13:05" */
export function clock(at: number) {
  const m = Math.round(at * 60)
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
export const day = (at: number) => Math.floor(Math.round(at * 60) / 1440) + 1
