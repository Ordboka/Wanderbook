import { defineVoyage } from '@/core/voyage'

// The way the ship really goes, inside the islands wherever she can. `via` is the water between the last port and this one,
// and the map opens a channel along it (see scene.ts), because the narrowest sounds are lost at this scale.
// Off Stad she keeps well out, round the headland that the scene has built there.
// The times are the winter ones, when the ship does not go into the Geirangerfjord or the Hjørundfjord on the way.
export default defineVoyage({
  name: 'The coastal express',
  from: 'Bergen', to: 'Kirkenes',
  ship: 'ship',
  source: 'https://www.havilavoyages.com/en/itinerary',
  vessel: () => import('./vehicles').then((m) => m.coastalShip),
  stops: [
    { port: 'Bergen', place: 'vestland/bergen', at: [60.41, 5.28], leave: [1, 20.5] },
    { port: 'Ålesund', place: 'more-romsdal/alesund', at: [62.49, 6.1], arrive: [2, 9.75], leave: [2, 20], via: [[60.5, 5.13], [60.65, 4.98], [60.85, 4.85], [61.1, 4.78], [61.4, 4.85], [61.6, 4.85], [61.8, 4.6], [62.02, 4.34], [62.3, 4.14], [62.5, 4.35], [62.53, 4.98], [62.48, 5.6]] },
    { port: 'Molde', place: 'more-romsdal/molde', at: [62.72, 7.05], arrive: [2, 22 + 35 / 60], leave: [2, 23 + 5 / 60], via: [[62.58, 6.13], [62.66, 6.4], [62.69, 6.7]] },
    { port: 'Kristiansund', place: 'more-romsdal/kristiansund', at: [63.13, 7.7], arrive: [3, 2.75], leave: [3, 3], via: [[62.74, 6.85], [62.83, 6.83], [62.98, 6.9], [63.07, 7.2]] },
    { port: 'Trondheim', place: 'trondelag/trondheim', at: [63.47, 10.35], arrive: [3, 9.75], leave: [3, 12.75], via: [[63.2, 7.95], [63.33, 8.3], [63.45, 8.75], [63.58, 9.3], [63.66, 9.68], [63.6, 9.87], [63.5, 10.05]] },
    { port: 'Sandnessjøen', place: 'nordland/helgeland', at: [66.02, 12.55], arrive: [4, 4 + 35 / 60], leave: [4, 4 + 50 / 60], via: [[63.5, 10.05], [63.6, 9.87], [63.68, 9.65], [63.85, 9.45], [64.1, 9.8], [64.4, 10.3], [64.65, 10.85], [64.87, 11.2], [65.1, 11.6], [65.45, 12.1], [65.75, 12.3]] },
    { port: 'Bodø', place: 'nordland/bodo', at: [67.29, 14.3], arrive: [4, 13 + 5 / 60], leave: [4, 15 + 20 / 60], via: [[66.2, 12.65], [66.4, 12.75], [66.6, 12.95], [66.8, 13.3], [67.0, 13.7], [67.18, 14.05]] },
    { port: 'Svolvær', place: 'nordland/lofoten', at: [68.2, 14.6], arrive: [4, 21 + 20 / 60], leave: [4, 22.25], via: [[67.42, 14.1], [67.7, 13.85], [68.0, 13.9], [68.1, 14.2]] },
    { port: 'Stokmarknes', place: 'nordland/vesteralen', at: [68.57, 14.95], arrive: [5, 1.5], leave: [5, 1 + 40 / 60], via: [[68.24, 14.95], [68.35, 15.1], [68.47, 15.15]] },
    { port: 'Finnsnes', place: 'troms/senja', at: [69.23, 17.95], arrive: [5, 11], leave: [5, 11.5], via: [[68.63, 15.2], [68.75, 15.45], [68.95, 15.63], [69.06, 15.85], [68.98, 16.25], [68.84, 16.6], [68.92, 16.9], [69.05, 17.3], [69.15, 17.75]] },
    { port: 'Tromsø', place: 'troms/tromso', at: [69.64, 18.95], arrive: [5, 14.25], leave: [5, 18.25], via: [[69.35, 18.05], [69.47, 18.15], [69.52, 18.5], [69.55, 18.8]] },
    { port: 'Honningsvåg', place: 'finnmark/nordkapp', at: [70.97, 25.95], arrive: [6, 10 + 55 / 60], leave: [6, 14.5], via: [[69.8, 19.15], [69.93, 19.7], [70.02, 20.4], [70.07, 21.0], [70.15, 21.7], [70.24, 22.2], [70.4, 22.75], [70.62, 23.45], [70.8, 23.95], [70.97, 24.6], [71.0, 25.2], [70.96, 25.6]] },
    { port: 'Kirkenes', place: 'finnmark/kirkenes', at: [69.78, 30.1], arrive: [7, 9], via: [[71.04, 26.4], [71.13, 27.2], [71.18, 27.9], [71.05, 28.7], [70.88, 29.4], [70.72, 30.2], [70.5, 31.0], [70.33, 31.3], [70.17, 31.0], [70.03, 30.4], [69.92, 30.15]] },
  ],
})
