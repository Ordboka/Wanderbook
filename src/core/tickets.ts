// Which legs of a journey the visitor has travelled, and the ticket for whoever has done them all.
// They are kept among the finds, so that the account, "Start again" and the way back from it take care of them too.
import type { Progress } from './progress'
import { homeward, type Voyage } from './voyage'

/** What such a find starts with, where the others have a country. */
export const JOURNEYS = 'journeys/'
const TICKET = 'ticket', path = ({ id }: Voyage) => JOURNEYS + id
/** A port as it can be in a cookie: "Ålesund" is alesund. */
const plain = (port: string) => port.toLowerCase().replaceAll('ø', 'o').replaceAll('æ', 'ae').normalize('NFD').replace(/[^a-z]/g, '')
/** By the names of the ports and not by number, for a journey may get another stop one day. Both ways are the same leg. */
export const legs = (v: Voyage) => (v.homeward ? homeward(v) : v).stops.map(({ port }) => plain(port)).flatMap((port, i, all) => (i ? [`${all[i - 1]}-${port}`] : []))
/** Leg by leg, from the first stop on the way out. Whoever has the ticket has them all. */
export const travelled = (progress: Progress, v: Voyage) => legs(v).map((leg) => progress.has(path(v), leg) || progress.has(path(v), TICKET))
/** The day the ticket was earned. */
export const earned = (progress: Progress, v: Voyage) => progress.when(path(v), TICKET)
/** Come to stop number `stop`, from the one before. True when that was the last leg, and the ticket is new. */
export function punch(progress: Progress, v: Voyage, stop: number) {
  progress.add(path(v), legs(v)[v.homeward ? v.stops.length - 1 - stop : stop - 1])
  return travelled(progress, v).every(Boolean) && progress.add(path(v), TICKET)
}
