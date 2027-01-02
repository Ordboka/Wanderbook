import { defineVoyage, type Moment } from '@/core/voyage'

const at = (h: number, m = 0): Moment => [1, h + m / 60]

// Line 1 goes on to the airport. We get off at Hop, where Troldhaugen is. The times are those of a weekday in January 2027,
// from the open timetable data of Entur (line SKY:Line:1). `at` is where the stops are on this map, which is squeezed out here.
const tram = defineVoyage({
  id: 'tram-bergen', kind: 'tram',
  by: 'Skyss',
  name: 'Bybanen, line 1',
  from: 'Byparken', to: 'Hop',
  source: 'https://api.entur.io/journey-planner/v3/graphql',
  vessel: () => import('../../vehicles').then((m) => m.bybanen), cars: 3, gap: 0.49,
  stops: [
    { port: 'Byparken', place: '/norway/vestland/bergen', at: [60.3918, 5.3269], leave: at(12), back: { arrive: at(12, 46) }, note: 'Right beside the lake in the middle of town.' },
    { port: 'Danmarks plass', place: '/norway/vestland/bergen', at: [60.3816, 5.3339], leave: at(12, 8), back: { leave: at(12, 38) }, note: 'The water behind us is a branch of the fjord.' },
    { port: 'Brann stadion', place: '/norway/vestland/bergen', at: [60.342, 5.3601], leave: at(12, 11), back: { leave: at(12, 35) }, note: 'The home of Brann. On match days this stop is all red.' },
    { port: 'Hop', place: 'troldhaugen', at: [60.3136, 5.361], arrive: at(12, 22), back: { leave: at(12, 24) }, note: 'The light rail goes on to the airport. From here you can walk to the house of Edvard Grieg.' },
  ],
})

export default [tram]
