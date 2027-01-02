import { defineVoyage, type Moment } from '@/core/voyage'

const at = (h: number, m = 0): Moment => [1, h + m / 60], place = '/norway/innlandet/mjosa'

// The round trip of Wednesdays and Saturdays in the summer. It begins and ends in Gjøvik; we take the part between Hamar and Lillehammer.
const steamer = defineVoyage({
  id: 'skibladner', kind: 'ship',
  by: 'Skibladner',
  name: 'The Skibladner line',
  from: 'Hamar', to: 'Lillehammer',
  source: 'https://www.skibladner.no/travel-with-us/departure-times-and-prices-2027',
  vessel: () => import('./steamer').then((m) => m.vessel),
  stops: [
    { port: 'Hamar', place, at: [60.793, 11.063], leave: at(11, 15), back: { arrive: at(18, 45) }, note: 'She only sails in the summer. Here she makes an exception.' },
    { port: 'Gjøvik', place, at: [60.796, 10.697], leave: at(12, 40), back: { leave: at(17, 30) }, note: 'Her home port. Every trip begins and ends here.' },
    { port: 'Moelv', place, at: [60.928, 10.69], leave: at(13, 30), back: { leave: at(16, 30) }, note: 'The Mjøsa Bridge has carried the main road past the town since 1985.' }, // https://en.wikipedia.org/wiki/Moelv
    { port: 'Lillehammer', place, at: [61.11, 10.45], arrive: at(15), back: { leave: at(15) }, note: 'The Olympic ski jumps are on the hill above the town.' },
  ],
})

export default [steamer]
