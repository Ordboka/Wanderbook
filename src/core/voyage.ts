// A journey from place to place on the map of a country: where it calls, when, and which way it goes. No 3D here.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** The day of the journey, from 1, and the hour of that day. */
export type Moment = [day: number, hour: number]
export interface Times { arrive?: Moment; leave?: Moment }
export interface Stop extends Times {
  /** What it says on the quay or the platform. */
  port: string
  /** The place to go ashore in: its folder, inside the country. */
  place: string
  /** Where the ship lies, which is not on land, or where the station is. */
  at: [lat: number, lon: number]
  /** The same on the way home. */
  back: Times
  /** The way there from the stop before. */
  via?: [lat: number, lon: number][]
}
export interface Voyage {
  /** Everything in a scene that `carries` this id can be boarded there. */
  id: string
  kind: 'ship' | 'train'
  name: string
  from: string
  to: string
  /** The timetable. */
  source: string
  /** Draws the ship, pointing along +x and about half a unit long, or carriage number `i` of the train. */
  vessel(): Promise<(kit: Kit, g: T.Object3D, i: number) => void>
  /** How many carriages, and how far apart. */
  cars?: number
  gap?: number
  stops: Stop[]
  /** This is the way home (see `homeward`). */
  homeward?: boolean
}
export const defineVoyage = (v: Voyage) => v
/** The same journey the other way, by the timetable for that. */
export const homeward = (v: Voyage): Voyage => ({
  ...v, from: v.to, to: v.from, homeward: !v.homeward,
  stops: v.stops.map(({ arrive, leave, back, ...s }, i) => ({ ...s, ...back, back: { arrive, leave }, via: v.stops[i + 1]?.via?.toReversed() })).reverse(),
})
/** Something in a scene that can be boarded. It has to stay an object of its own for that. */
export const carries = <O extends T.Object3D>(o: O, id: string): O => { o.userData.voyage = id; o.userData.live = true; return o }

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

/** Where the ship waits while the visitor is ashore. It lasts as long as the tab, like a ticket in a pocket. */
const TICKET = 'wb_ticket'
/** The country, the journey, whether it is on the way home, and the number of the stop. */
export interface Ticket { path: string; id: string; home: boolean; stop: number }
export const ticket = {
  get(): Ticket | undefined {
    try { const [path, id, way, stop] = (sessionStorage.getItem(TICKET) ?? '').split('#'); return path && id && +stop >= 0 ? { path, id, home: way === 'home', stop: +stop } : undefined } catch { return undefined }
  },
  keep({ path, id, home, stop }: Ticket) { try { sessionStorage.setItem(TICKET, [path, id, home ? 'home' : 'out', stop].join('#')) } catch { /* then the ship does not wait */ } },
  drop() { try { sessionStorage.removeItem(TICKET) } catch { /* nothing to drop */ } },
}
