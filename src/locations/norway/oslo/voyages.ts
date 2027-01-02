import { defineVoyage, type Moment } from '@/core/voyage'

const at = (h: number, m = 0): Moment => [1, h + m / 60]

// Tram 12 goes on to Kjelsås. We get off at Torshov, in the borough of Sagene. The times are those of a weekday in January 2027, from the open timetable data of Entur (line RUT:Line:12).
const tram = defineVoyage({
  id: 'tram-oslo', kind: 'tram',
  by: 'Ruter',
  name: 'Tram 12 across Oslo',
  from: 'Majorstuen', to: 'Sagene',
  source: 'https://api.entur.io/journey-planner/v3/graphql',
  vessel: () => import('../vehicles').then((m) => m.osloTram), cars: 2, gap: 0.66,
  stops: [
    { port: 'Majorstuen', place: 'frogner', at: [59.9285, 10.7163], leave: at(12), back: { arrive: at(12, 42) } },
    { port: 'Kontraskjæret', place: 'sentrum', at: [59.911, 10.7355], leave: at(12, 13), back: { leave: at(12, 27) }, note: 'The City Hall is on one side and the harbour on the other.', over: [['norway/oslo/frogner', 0.4], ['norway/oslo', 0.75], ['norway/oslo/sentrum', 1]] },
    { port: 'Jernbanetorget', place: 'bjorvika', at: [59.9114, 10.7498], leave: at(12, 19), back: { leave: at(12, 22) }, note: 'The central station is next door, and all the metro lines run below.', over: [['norway/oslo/sentrum', 0.6], ['norway/oslo/bjorvika', 1]] },
    { port: 'Olaf Ryes plass', place: 'grunerlokka', at: [59.9228, 10.7592], leave: at(12, 26), back: { leave: at(12, 15) }, note: 'A park with cafés all the way round.', over: [['norway/oslo/bjorvika', 0.35], ['norway/oslo/grunerlokka', 1]] },
    { port: 'Torshov', place: 'sagene', at: [59.9345, 10.7643], arrive: at(12, 31), back: { leave: at(12, 9) }, note: 'The tram goes on up to Kjelsås, at the edge of the forest. Sagene is just across the river.', over: [['norway/oslo/grunerlokka', 0.5], ['norway/oslo/sagene', 1]] },
  ],
})

// Line 1 goes on under the city, to Bergkrystallen. We get on where it comes out of the ground. The times are from the same place (line RUT:Line:1).
const metro = defineVoyage({
  id: 'metro-oslo', kind: 'metro',
  by: 'Ruter',
  name: 'The metro to Frognerseteren',
  from: 'Majorstuen', to: 'Frognerseteren',
  source: 'https://api.entur.io/journey-planner/v3/graphql',
  vessel: () => import('../vehicles').then((m) => (kit, g, i, home) => void m.railcar(kit, g, 'metro', { len: 0.485, h: 0.18, w: 0.17, nose: i ? (i === 2 ? -1 : 0) : 1, to: home ? '1 Bergkrystallen' : '1 Frognerseteren' })), cars: 3, gap: 0.5,
  stops: [
    { port: 'Majorstuen', place: 'frogner', at: [59.9303, 10.7146], leave: at(12, 13), back: { arrive: at(12, 29) }, note: 'The first stretch up the hill opened in 1898. It was the first electric railway in Norway.' }, // https://no.wikipedia.org/wiki/Holmenkollbanen
    { port: 'Midtstuen', place: 'holmenkollen', at: [59.9614, 10.683], leave: at(12, 29), back: { leave: at(12, 10) }, note: 'Here the sledge run ends, and everybody with a sledge takes the metro up again.', over: [['norway/oslo/frogner', 0.6], ['norway/oslo/holmenkollen', 1]] }, // https://no.wikipedia.org/wiki/Korketrekkeren
    { port: 'Holmenkollen', place: 'holmenkollen', at: [59.9602, 10.6631], leave: at(12, 33), back: { leave: at(12, 7) }, note: 'From here it is a short walk to the ski jump.', over: [['norway/oslo/holmenkollen', 1]] },
    { port: 'Frognerseteren', place: 'holmenkollen', at: [59.979, 10.676], arrive: at(12, 45), back: { leave: at(11, 57) }, note: 'We are 469 metres above the sea, and the forest begins at the end of the platform.', over: [['norway/oslo/holmenkollen', 1]] }, // https://no.wikipedia.org/wiki/Frognerseteren_stasjon
  ],
})

export default [tram, metro]
