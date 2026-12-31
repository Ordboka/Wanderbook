import { defineVoyage, type Moment } from '@/core/voyage'

/** `at(2, 9, 13)` is the second day at 09:13. */
const at = (day: number, h: number, m = 0): Moment => [day, h + m / 60]

// The journeys that cross a border are on this map, because Oslo, Trondheim, Narvik and Klaipėda are all on it.
// The times are from the timetables that began on 13 December 2026, on a weekday in winter.
const gothenburg = defineVoyage({
  id: 'gothenburg', kind: 'train',
  name: 'Oslo to Gothenburg and Malmö',
  from: 'Oslo', to: 'Malmö', through: 'Gothenburg',
  source: 'https://www.vy.no/files/eyx1eny7/vyno-production/3a11adc6dfbf2c5521fd7e27ed799ac13a20c7b1.pdf',
  vessel: () => import('./vehicles').then((m) => m.vyTrain), cars: 4, gap: 0.3,
  stops: [
    { port: 'Oslo', place: '/norway/oslo', at: [59.911, 10.753], leave: at(1, 10, 14), back: { arrive: at(1, 17, 44) } },
    { port: 'Halden', place: '/norway/ostfold', at: [59.12, 11.384], arrive: at(1, 11, 45), leave: at(1, 11, 47), back: { arrive: at(1, 16, 9), leave: at(1, 16, 11) }, via: [[59.72, 10.84], [59.43, 10.7], [59.24, 10.97], [59.285, 11.115]], over: [['norway/oslo', 0.06], ['norway/akershus', 0.5], ['sweden/vastra-gotaland', 1]] },
    { port: 'Gothenburg', place: 'vastra-gotaland/goteborg', at: [57.72, 12.02], arrive: at(1, 13, 46), leave: at(1, 14), back: { arrive: at(1, 13, 50), leave: at(1, 14, 15) }, via: [[58.91, 11.93], [58.6, 12.2], [58.29, 12.3], [58, 12.13]], over: [['sweden/vastra-gotaland', 1]] },
    { port: 'Varberg', place: 'halland/varberg', at: [57.12, 12.3], arrive: at(1, 14, 40), back: { arrive: at(1, 13, 18) }, via: [[57.49, 12.12]], over: [['sweden/vastra-gotaland', 0.45], ['sweden/halland', 1]] },
    { port: 'Malmö', place: 'skane/malmo', at: [55.62, 13.06], arrive: at(1, 16, 25), back: { leave: at(1, 11, 36) }, via: [[56.67, 12.9], [56.25, 12.9], [56.045, 12.75], [55.82, 13.02]], over: [['sweden/halland', 0.45], ['sweden/skane', 1]] },
  ],
})
const stockholm = defineVoyage({
  id: 'stockholm', kind: 'train',
  name: 'Oslo to Stockholm',
  from: 'Oslo', to: 'Stockholm',
  source: 'https://www.vy.no/files/eyx1eny7/vyno-production/aef85e590d962c7a356a53337cdf00153cec76c7.pdf',
  vessel: () => import('./vehicles').then((m) => m.vyTrain), cars: 4, gap: 0.3,
  stops: [
    { port: 'Oslo', place: '/norway/oslo', at: [59.911, 10.753], leave: at(1, 10, 52), back: { arrive: at(1, 17, 4) } },
    { port: 'Kongsvinger', place: '/norway/innlandet', at: [60.187, 12], arrive: at(1, 12, 11), leave: at(1, 12, 12), back: { arrive: at(1, 15, 43), leave: at(1, 15, 47) }, via: [[59.953, 11.045], [60.12, 11.47]], over: [['norway/oslo', 0.06], ['norway/akershus', 0.85], ['sweden/varmland', 1]] },
    { port: 'Karlstad', place: 'varmland/karlstad', at: [59.42, 13.5], arrive: at(1, 14), back: { arrive: at(1, 13, 58) }, via: [[59.885, 12.295], [59.655, 12.59], [59.53, 13.2]], over: [['sweden/varmland', 1]] },
    { port: 'Hallsberg', place: 'orebro', at: [59.066, 15.11], arrive: at(1, 15, 36), back: { arrive: at(1, 12, 33) }, via: [[59.35, 14.11], [59.24, 14.5], [59.09, 14.85]], over: [['sweden/varmland', 0.5], ['sweden/orebro', 1]] },
    { port: 'Katrineholm', place: 'sodermanland', at: [58.996, 16.208], arrive: at(1, 16, 6), back: { arrive: at(1, 12, 6) }, over: [['sweden/orebro', 0.75], ['sweden/sodermanland', 1]] },
    { port: 'Stockholm', place: 'stockholm/stockholm', at: [59.32, 18], arrive: at(1, 17, 11), back: { leave: at(1, 11, 4) }, via: [[59.06, 16.59], [59.13, 17.2], [59.18, 17.6]], over: [['sweden/sodermanland', 0.75], ['sweden/stockholm', 1]] },
  ],
})
const malmo = defineVoyage({
  id: 'malmo', kind: 'train',
  name: 'The Southern Main Line', own: 'Södra stambanan',
  from: 'Stockholm', to: 'Malmö',
  source: 'https://boka.snalltaget.se/en/day-train-hamburg-copenhagen-stockholm',
  vessel: () => import('./vehicles').then((m) => m.snallTrain), cars: 4, gap: 0.3,
  stops: [
    { port: 'Stockholm', place: 'stockholm/stockholm', at: [59.32, 18], leave: at(1, 10, 45), back: { arrive: at(1, 21, 17) } },
    { port: 'Norrköping', place: 'ostergotland/norrkoping', at: [58.596, 16.14], arrive: at(1, 12, 10), back: { arrive: at(1, 19, 46) }, via: [[59.18, 17.6], [59.13, 17.2], [59.06, 16.59], [58.996, 16.208]], over: [['sweden/stockholm', 0.3], ['sweden/sodermanland', 0.75], ['sweden/ostergotland', 1]] },
    { port: 'Nässjö', place: 'jonkoping', at: [57.652, 14.694], arrive: at(1, 13, 32), back: { arrive: at(1, 18, 25) }, via: [[58.416, 15.625], [58.325, 15.13], [58.035, 14.975]], over: [['sweden/ostergotland', 0.85], ['sweden/jonkoping', 1]] },
    { port: 'Alvesta', place: 'kronoberg', at: [56.899, 14.556], arrive: at(1, 14, 10), back: { arrive: at(1, 17, 45) }, over: [['sweden/jonkoping', 0.6], ['sweden/kronoberg', 1]] },
    { port: 'Malmö', place: 'skane/malmo', at: [55.62, 13.06], arrive: at(1, 15, 41), back: { leave: at(1, 16, 18) }, via: [[56.55, 14.14], [56.158, 13.763], [55.83, 13.32]], over: [['sweden/kronoberg', 0.35], ['sweden/skane', 1]] },
  ],
})
const night = defineVoyage({
  id: 'night', kind: 'train',
  name: 'The night train to Narvik',
  from: 'Stockholm', to: 'Narvik',
  source: 'https://via.tt.se/pressmeddelande/4679502/sj-borjar-kora-nattag-stockholm-narvik-utan-byte?lang=sv',
  vessel: () => import('./vehicles').then((m) => m.sleeper), cars: 5, gap: 0.3,
  stops: [
    { port: 'Stockholm', place: 'stockholm/stockholm', at: [59.32, 18], leave: at(1, 18, 12), back: { arrive: at(2, 10, 13) } },
    { port: 'Umeå', place: 'vasterbotten/umea', at: [63.85, 20.2], arrive: at(2, 2, 8), leave: at(2, 2, 10), back: { arrive: at(2, 1, 41), leave: at(2, 1, 44) }, via: [[59.858, 17.6], [60.66, 17.1], [61.3, 17], [61.75, 17.05], [62.39, 17.2], [62.68, 17.75], [63.3, 18.65]], over: [['sweden/stockholm', 0.1], ['sweden/uppsala', 0.25], ['sweden/gavleborg', 0.5], ['sweden/vasternorrland', 0.92], ['sweden/vasterbotten', 1]] },
    { port: 'Kiruna', place: 'norrbotten/kiruna', at: [67.868, 20.2], arrive: at(2, 9, 13), back: { arrive: at(1, 18, 32) }, via: [[63.95, 19.8], [64.79, 20.03], [65.05, 20.03], [65.67, 21], [65.85, 21.6], [66.47, 20.88], [67.133, 20.65]], over: [['sweden/vasterbotten', 0.5], ['sweden/norrbotten', 0.9], ['sweden/norrbotten/kiruna', 1]] },
    // The time in Abisko: https://polarkreisportal.de/fahrplanwechsel-nachtzug-nach-narvik-faehrt-wieder-durch
    { port: 'Abisko', place: 'norrbotten/abisko', at: [68.358, 18.783], arrive: at(2, 10, 43), back: { arrive: at(1, 16, 37) }, via: [[68.2, 19.75], [68.33, 18.95]], over: [['sweden/norrbotten/kiruna', 0.25], ['sweden/norrbotten', 0.65], ['sweden/norrbotten/abisko', 1]] },
    { port: 'Narvik', place: '/norway/nordland/narvik', at: [68.43, 17.55], arrive: at(2, 12, 43), back: { leave: at(1, 14, 48) }, via: [[68.42, 18.13]], over: [['sweden/norrbotten/abisko', 0.25], ['norway/nordland/narvik', 1]] },
  ],
})
const jamtland = defineVoyage({
  id: 'jamtland', kind: 'train',
  name: 'The Meråker Line', own: 'Meråkerbanen',
  from: 'Trondheim', to: 'Östersund',
  source: 'https://www.sj.no/wp-content/uploads/2026/10/meraker-line.pdf',
  vessel: () => import('./vehicles').then((m) => m.merakerTrain), cars: 2, gap: 0.3,
  stops: [
    { port: 'Trondheim', place: '/norway/trondelag/trondheim', at: [63.42, 10.45], leave: at(1, 6, 49), note: 'You change trains on the border, in Storlien.', back: { arrive: at(1, 20, 33) } },
    { port: 'Åre', place: 'jamtland/are', at: [63.399, 13.08], arrive: at(1, 10, 11), back: { arrive: at(1, 17, 44) }, via: [[63.445, 10.95], [63.42, 11.75], [63.316, 12.1]], over: [['norway/trondelag/trondheim', 0.055], ['norway/trondelag', 0.61], ['sweden/jamtland', 1]] },
    { port: 'Östersund', place: 'jamtland/ostersund', at: [63.19, 14.6], arrive: at(1, 11, 25), note: 'On the way to Trondheim you change trains on the border, in Storlien.', back: { leave: at(1, 16, 31) }, via: [[63.345, 13.47], [63.33, 14.4]], over: [['sweden/jamtland', 1]] },
  ],
})
// The times until the end of January 2027. After that some of them move by a quarter of an hour.
const gotland = defineVoyage({
  id: 'gotland', kind: 'ship',
  name: 'The Gotland ferry',
  from: 'Nynäshamn', to: 'Visby',
  source: 'https://farjor.avgangstavle.com/nynashamn-visby/',
  vessel: () => import('./gotland/models').then((m) => (kit, g) => void m.liner(kit, g, 0.56)),
  stops: [
    { port: 'Nynäshamn', place: 'stockholm', at: [58.82, 18.08], leave: at(1, 11, 25), back: { arrive: at(1, 19, 45) } },
    { port: 'Visby', place: 'gotland/visby', at: [57.7, 18.02], arrive: at(1, 15), back: { leave: at(1, 16, 30) }, via: [[58.5, 18.1], [58.1, 18.02]], over: [['sweden/stockholm', 0.35], ['sweden/gotland', 1]] },
  ],
})
// TT-Line on a Monday from Karlshamn and on a Tuesday from Klaipėda. Lithuania is an hour ahead.
// Klaipėda is a little too far east for the map of Sweden, so on board she crosses the map of Europe.
const klaipeda = defineVoyage({
  id: 'klaipeda', kind: 'ship',
  name: 'The ferry to Lithuania',
  from: 'Karlshamn', to: 'Klaipėda',
  source: 'https://www.ttline.com/globalassets/freight/images/pdf-timetable/standard-timetable-2026_klakar.pdf',
  vessel: () => import('./vehicles').then((m) => m.ttLine),
  stops: [
    { port: 'Karlshamn', place: 'blekinge', at: [56.06, 14.95], leave: at(1, 18), back: { arrive: at(2, 8) } },
    { port: 'Klaipėda', place: '/lithuania', mark: () => import('../lithuania/models').then((m) => (kit, g) => void m.kurenas(kit, g)), at: [56, 18.5], arrive: at(2, 9, 15), back: { leave: at(1, 19) }, via: [[55.95, 15.3], [55.9, 16.4], [55.95, 17.6]], over: [['sweden/blekinge', 0.08], ['europe', 0.92], ['lithuania', 1]] },
  ],
})

export default [gothenburg, stockholm, malmo, night, jamtland, gotland, klaipeda]
