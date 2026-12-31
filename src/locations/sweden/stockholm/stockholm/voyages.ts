import { defineVoyage, type Moment } from '@/core/voyage'

const at = (h: number, m = 0): Moment => [1, h + m / 60], place = '/sweden/stockholm/stockholm'

// The whole of line 7. The times are those of a weekday in January 2027, from the open data of Trafiklab, by way of https://transitous.org.
const tram = defineVoyage({
  id: 'tram-stockholm', kind: 'tram',
  name: 'The tram to Djurgården',
  from: 'T-Centralen', to: 'Waldemarsudde',
  source: 'https://sl.se/reseplanering/var-trafik/sparvag-city',
  vessel: () => import('./models').then((m) => (kit, g, i) => m.tramcar(kit, g, i)), cars: 3, gap: 0.38,
  stops: [
    { port: 'T-Centralen', place, at: [59.3317, 18.0617], leave: at(12), back: { arrive: at(12, 18) }, note: 'Sergels torg is just outside, black and white all over.' },
    { port: 'Kungsträdgården', place, at: [59.3327, 18.0709], leave: at(12, 3), back: { leave: at(12, 13) }, note: 'The king grew his cabbages here once. Now everybody has the garden.' },
    { port: 'Nybroplan', place, at: [59.3328, 18.0768], leave: at(12, 5), back: { leave: at(12, 11) }, note: 'Between here and Djurgården the track follows the water.' },
    { port: 'Nordiska museet/Vasamuseet', place, at: [59.3293, 18.0955], leave: at(12, 10), back: { leave: at(12, 7) }, note: 'The warship Vasa is in the house down by the water.' },
    { port: 'Liljevalchs/Gröna Lund', place, at: [59.3252, 18.0971], leave: at(12, 13), back: { leave: at(12, 5) }, note: 'The screaming comes from the amusement park.' },
    { port: 'Waldemarsudde', place, at: [59.3227, 18.1119], arrive: at(12, 18), back: { leave: at(12) }, note: 'The house of Prince Eugen, who painted, is a short walk away.' },
  ],
})

export default [tram]
