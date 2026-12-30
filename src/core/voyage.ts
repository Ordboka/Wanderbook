// A journey from place to place on the map of a country: where it calls, when, and which way it goes. No 3D here.
import type * as T from 'three'
import type { Kit } from '@/engine/kit'

/** The day of the journey, from 1, and the hour of that day. */
export type Moment = [day: number, hour: number]
export interface Stop {
  /** What it says on the quay. */
  port: string
  /** The place to go ashore in: its folder, inside the country. */
  place: string
  /** Where the ship lies, which is not on land. */
  at: [lat: number, lon: number]
  arrive?: Moment
  leave?: Moment
  /** The way there from the stop before. */
  via?: [lat: number, lon: number][]
}
export interface Voyage {
  name: string
  from: string
  to: string
  /** The secret on the map that is this very ship. It makes room while we sail, and its card sells the tickets. */
  ship: string
  /** The timetable. */
  source: string
  /** Draws the ship, pointing along +x and about half a unit long. */
  vessel(): Promise<(kit: Kit, g: T.Object3D) => void>
  stops: Stop[]
}
export const defineVoyage = (v: Voyage) => v

/** Hours since midnight before the first day. */
export const hours = ([day, hour]: Moment) => (day - 1) * 24 + hour
/** "13:05" */
export function clock(at: number) {
  const m = Math.round(at * 60)
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
export const day = (at: number) => Math.floor(Math.round(at * 60) / 1440) + 1

/** Where the ship waits while the visitor is ashore. It lasts as long as the tab, like a ticket in a pocket. */
const TICKET = 'wb_ticket'
export const ticket = {
  /** The country, and the number of the stop. */
  get(): { path: string; stop: number } | undefined {
    try { const [path, stop] = (sessionStorage.getItem(TICKET) ?? '').split('#'); return path && +stop >= 0 ? { path, stop: +stop } : undefined } catch { return undefined }
  },
  keep(path: string, stop: number) { try { sessionStorage.setItem(TICKET, `${path}#${stop}`) } catch { /* then the ship does not wait */ } },
  drop() { try { sessionStorage.removeItem(TICKET) } catch { /* nothing to drop */ } },
}
