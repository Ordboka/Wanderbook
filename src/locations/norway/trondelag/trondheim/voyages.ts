import { defineVoyage, type Moment } from '@/core/voyage'

const at = (h: number, m = 0): Moment => [1, h + m / 60]

// Line 9. The times from Ila are those of a weekday in January 2027, from the open timetable data of Entur (line ATB:Line:2_9).
// Kongens gate is dug up until some time in 2027, and the tram only goes as far as Ila: https://www.atb.no/en/news-archive/roadworks-in-kongens-gate-detours-and-closed-stop
// The four minutes between St. Olavs gate and Ila are from the timetable before that. `at` is where the stops are on this map, which is squeezed out here.
const tram = defineVoyage({
  id: 'tram-trondheim', kind: 'tram',
  by: 'AtB',
  name: 'The Gråkallen line',
  from: 'St. Olavs gate', to: 'Lian',
  source: 'https://api.entur.io/journey-planner/v3/graphql',
  vessel: () => import('./tram').then((m) => m.graakallen), cars: 2, gap: 0.52,
  stops: [
    { port: 'St. Olavs gate', place: 'midtbyen', at: [63.43, 10.391], leave: at(12, 1), back: { arrive: at(12, 18) }, note: 'Kongens gate is being dug up, so the real tram starts at Ila until some time in 2027. Ours gets through.' },
    { port: 'Ila', place: '/norway/trondelag/trondheim', at: [63.4294, 10.3617], leave: at(12, 5), back: { leave: at(12, 14) }, note: 'From here it is uphill all the way.' },
    { port: 'Munkvoll', place: '/norway/trondelag/trondheim', at: [63.4096, 10.3742], leave: at(12, 15), back: { leave: at(12, 5) }, note: 'The trams live here, in the depot.' },
    { port: 'Lian', place: '/norway/trondelag/trondheim', at: [63.4122, 10.3536], arrive: at(12, 21), back: { leave: at(11, 57) }, note: 'This is the way into Bymarka, the forest where the whole town goes for a walk.' },
  ],
})

export default [tram]
