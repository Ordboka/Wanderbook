import { defineVoyage, type Moment } from '@/core/voyage'

/** `at(4, 13, 5)` is the fourth day at 13:05. */
const at = (day: number, h: number, m = 0): Moment => [day, h + m / 60]

// The way the ship really goes, inside the islands wherever she can. `via` is the water between the last port and this one,
// and the map opens a channel along it (see scene.ts), because the narrowest sounds are lost at this scale.
// Off Stad she keeps well out, round the headland that the scene has built there.
// The times are the winter ones, when the ship does not go into the Geirangerfjord or the Hjørundfjord on the way.
const coast = defineVoyage({
  id: 'coast', kind: 'ship',
  name: 'The coastal express',
  from: 'Bergen', to: 'Kirkenes',
  source: 'https://www.havilavoyages.com/en/itinerary',
  vessel: () => import('./vehicles').then((m) => m.coastalShip),
  stops: [
    { port: 'Bergen', place: 'vestland/bergen', at: [60.41, 5.28], leave: at(1, 20, 30), back: { arrive: at(12, 14, 45) } },
    { port: 'Ålesund', place: 'more-romsdal/alesund', at: [62.49, 6.1], arrive: at(2, 9, 45), leave: at(2, 20), back: { arrive: at(12, 0, 30), leave: at(12, 1, 20) }, via: [[60.5, 5.13], [60.65, 4.98], [60.85, 4.85], [61.1, 4.78], [61.4, 4.85], [61.6, 4.85], [61.8, 4.6], [62.02, 4.34], [62.3, 4.14], [62.5, 4.35], [62.53, 4.98], [62.48, 5.6]] },
    { port: 'Molde', place: 'more-romsdal/molde', at: [62.72, 7.05], arrive: at(2, 22, 35), leave: at(2, 23, 5), back: { arrive: at(11, 21, 15), leave: at(11, 21, 45) }, via: [[62.58, 6.13], [62.66, 6.4], [62.69, 6.7]] },
    { port: 'Kristiansund', place: 'more-romsdal/kristiansund', at: [63.13, 7.7], arrive: at(3, 2, 45), leave: at(3, 3), back: { arrive: at(11, 16, 30), leave: at(11, 17, 30) }, via: [[62.74, 6.85], [62.83, 6.83], [62.98, 6.9], [63.07, 7.2]] },
    { port: 'Trondheim', place: 'trondelag/trondheim', at: [63.47, 10.35], arrive: at(3, 9, 45), leave: at(3, 12, 45), back: { arrive: at(11, 6, 30), leave: at(11, 9, 30) }, via: [[63.2, 7.95], [63.33, 8.3], [63.45, 8.75], [63.58, 9.3], [63.66, 9.68], [63.6, 9.87], [63.5, 10.05]] },
    { port: 'Sandnessjøen', place: 'nordland/helgeland', at: [66.02, 12.55], arrive: at(4, 4, 35), leave: at(4, 4, 50), back: { arrive: at(10, 11, 45), leave: at(10, 12, 15) }, via: [[63.5, 10.05], [63.6, 9.87], [63.68, 9.65], [63.85, 9.45], [64.1, 9.8], [64.4, 10.3], [64.65, 10.85], [64.87, 11.2], [65.1, 11.6], [65.45, 12.1], [65.75, 12.3]] },
    { port: 'Bodø', place: 'nordland/bodo', at: [67.29, 14.3], arrive: at(4, 13, 5), leave: at(4, 15, 20), back: { arrive: at(10, 2, 30), leave: at(10, 3, 30) }, via: [[66.2, 12.65], [66.4, 12.75], [66.6, 12.95], [66.8, 13.3], [67.0, 13.7], [67.18, 14.05]] },
    { port: 'Svolvær', place: 'nordland/lofoten', at: [68.2, 14.6], arrive: at(4, 21, 20), leave: at(4, 22, 15), back: { arrive: at(9, 18, 30), leave: at(9, 20, 30) }, via: [[67.42, 14.1], [67.7, 13.85], [68.0, 13.9], [68.1, 14.2]] },
    { port: 'Stokmarknes', place: 'nordland/vesteralen', at: [68.57, 14.95], arrive: at(5, 1, 30), leave: at(5, 1, 40), back: { arrive: at(9, 14, 15), leave: at(9, 15, 15) }, via: [[68.24, 14.95], [68.35, 15.1], [68.47, 15.15]] },
    { port: 'Finnsnes', place: 'troms/senja', at: [69.23, 17.95], arrive: at(5, 11), leave: at(5, 11, 30), back: { arrive: at(9, 4, 20), leave: at(9, 4, 40) }, via: [[68.63, 15.2], [68.75, 15.45], [68.95, 15.63], [69.06, 15.85], [68.98, 16.25], [68.84, 16.6], [68.92, 16.9], [69.05, 17.3], [69.15, 17.75]] },
    { port: 'Tromsø', place: 'troms/tromso', at: [69.64, 18.95], arrive: at(5, 14, 15), leave: at(5, 18, 15), back: { arrive: at(8, 23, 45), leave: at(9, 1, 30) }, via: [[69.35, 18.05], [69.47, 18.15], [69.52, 18.5], [69.55, 18.8]] },
    { port: 'Honningsvåg', place: 'finnmark/nordkapp', at: [70.97, 25.95], arrive: at(6, 10, 55), leave: at(6, 14, 30), back: { arrive: at(8, 5, 45), leave: at(8, 6) }, via: [[69.8, 19.15], [69.93, 19.7], [70.02, 20.4], [70.07, 21.0], [70.15, 21.7], [70.24, 22.2], [70.4, 22.75], [70.62, 23.45], [70.8, 23.95], [70.97, 24.6], [71.0, 25.2], [70.96, 25.6]] },
    { port: 'Kirkenes', place: 'finnmark/kirkenes', at: [69.78, 30.1], arrive: at(7, 9), back: { leave: at(7, 12, 30) }, via: [[71.04, 26.4], [71.13, 27.2], [71.18, 27.9], [71.05, 28.7], [70.88, 29.4], [70.72, 30.2], [70.5, 31.0], [70.33, 31.3], [70.17, 31.0], [70.03, 30.4], [69.92, 30.15]] },
  ],
})

// The way of the rails, from station to station. The times of both are from the timetable that began on 13 December 2026,
// on a weekday in winter. Where a stop has one time only, that is all the timetable says. At the sea the rails end a little
// short of the real station, or they would lie where the ship does.
const bergen = defineVoyage({
  id: 'bergen', kind: 'train',
  name: 'The Bergen Line',
  from: 'Oslo', to: 'Bergen',
  source: 'https://www.vy.no/files/eyx1eny7/vyno-production/09e6e6a3d4d1e1c74e58bc087d1f98387dbcb1a3.pdf',
  vessel: () => import('./vehicles').then((m) => m.bergenTrain), cars: 4, gap: 0.3,
  stops: [
    { port: 'Oslo', place: 'oslo', at: [59.911, 10.753], leave: at(1, 8, 25), back: { arrive: at(1, 15, 4) } },
    { port: 'Drammen', place: 'buskerud/drammen', at: [59.741, 10.204], leave: at(1, 9), back: { arrive: at(1, 14, 27) }, via: [[59.833, 10.435]] },
    { port: 'Geilo', place: 'buskerud', at: [60.535, 8.206], arrive: at(1, 11, 58), back: { arrive: at(1, 11, 9) }, via: [[59.766, 9.93], [59.955, 9.965], [60.16, 10.22], [60.31, 9.75], [60.435, 9.47], [60.565, 9.12], [60.7, 8.93], [60.635, 8.55]] },
    { port: 'Finse', place: 'vestland', at: [60.602, 7.504], arrive: at(1, 12, 37), back: { arrive: at(1, 10, 31) }, via: [[60.515, 7.87]] },
    { port: 'Voss', place: 'vestland/voss', at: [60.629, 6.411], arrive: at(1, 13, 48), leave: at(1, 13, 52), back: { arrive: at(1, 9, 17), leave: at(1, 9, 19) }, via: [[60.735, 7.123], [60.67, 6.75]] },
    { port: 'Bergen', place: 'vestland/bergen', at: [60.38, 5.47], arrive: at(1, 15), back: { leave: at(1, 8, 8) }, via: [[60.59, 5.82], [60.42, 5.6]] },
  ],
})
const nordland = defineVoyage({
  id: 'nordland', kind: 'train',
  name: 'The Nordland Line',
  from: 'Trondheim', to: 'Bodø',
  source: 'https://www.sj.no/wp-content/uploads/2026/10/nordland-line.pdf',
  vessel: () => import('./vehicles').then((m) => m.nordlandTrain), cars: 4, gap: 0.3,
  stops: [
    { port: 'Trondheim', place: 'trondelag/trondheim', at: [63.38, 10.52], leave: at(1, 7, 49), back: { arrive: at(1, 22, 13) } },
    { port: 'Steinkjer', place: 'trondelag', at: [64.013, 11.495], arrive: at(1, 9, 49), leave: at(1, 9, 51), back: { arrive: at(1, 20, 21), leave: at(1, 20, 24) }, via: [[63.42, 10.8], [63.6, 11.05], [63.746, 11.3], [63.8, 11.5]] },
    { port: 'Grong', place: 'trondelag/namdalen', at: [64.465, 12.31], arrive: at(1, 11), back: { arrive: at(1, 19, 14) }, via: [[64.1, 11.8], [64.21, 12.2]] },
    { port: 'Mosjøen', place: 'nordland/helgeland', at: [65.838, 13.192], arrive: at(1, 13, 16), leave: at(1, 13, 19), back: { arrive: at(1, 16, 52), leave: at(1, 16, 57) }, via: [[64.74, 12.78], [64.92, 13.15], [65.17, 13.37], [65.53, 13.4]] },
    { port: 'Mo i Rana', place: 'nordland', at: [66.312, 14.14], arrive: at(1, 14, 27), leave: at(1, 14, 30), back: { arrive: at(1, 15, 43), leave: at(1, 15, 46) }, via: [[66.03, 13.5], [66.2, 13.85]] },
    { port: 'Bodø', place: 'nordland/bodo', at: [67.26, 14.62], arrive: at(1, 17, 42), back: { leave: at(1, 12, 34) }, via: [[66.49, 14.78], [66.55, 15.3], [66.75, 15.45], [67.07, 15.38], [67.24, 15.3]] },
  ],
})

export default [coast, bergen, nordland]
