import { defineVoyage, type Moment } from '@/core/voyage'

const at = (h: number, m = 0): Moment => [1, h + m / 60]

// Tram 12 goes on to Kjelsås. We get off at Torshov, in the borough of Sagene. The times are those of a weekday in January 2027, from the open timetable data of Entur (line RUT:Line:12).
const tram = defineVoyage({
  id: 'tram-oslo', kind: 'tram',
  name: 'Tram 12 across Oslo',
  from: 'Majorstuen', to: 'Sagene',
  source: 'https://api.entur.io/journey-planner/v3/graphql',
  vessel: () => import('../vehicles').then((m) => m.osloTram), cars: 2, gap: 0.66,
  stops: [
    { port: 'Majorstuen', place: 'frogner', at: [59.9285, 10.7163], leave: at(12), back: { arrive: at(12, 42) } },
    { port: 'Kontraskjæret', place: 'sentrum', at: [59.911, 10.7355], leave: at(12, 13), back: { leave: at(12, 27) }, note: 'The City Hall is on one side and the harbour on the other.' },
    { port: 'Jernbanetorget', place: 'bjorvika', at: [59.9114, 10.7498], leave: at(12, 19), back: { leave: at(12, 22) }, note: 'The central station is next door, and all the metro lines run below.' },
    { port: 'Olaf Ryes plass', place: 'grunerlokka', at: [59.9228, 10.7592], leave: at(12, 26), back: { leave: at(12, 15) }, note: 'A park with cafés all the way round.' },
    { port: 'Torshov', place: 'sagene', at: [59.9345, 10.7643], arrive: at(12, 31), back: { leave: at(12, 9) }, note: 'The tram goes on up to Kjelsås, at the edge of the forest. Sagene is just across the river.' },
  ],
})

export default [tram]
