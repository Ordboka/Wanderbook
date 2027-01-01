// What people drive, county by county. Towns without a line of their own have that of their county.
import type { Fleet } from '@/engine/cars'

/** `electric`: how many of a hundred cars. `tractors`: the A-tractors, next to them. */
const mix = (electric: number, tractors: number, rough = 8): Fleet => { const rest = 100 - electric; return { estate: rest * 0.4, hatch: rest * 0.32, suv: rest * 0.28, swoop: electric * 0.5, pod: electric * 0.5, van: rough * 0.6, pickup: rough * 0.4, tractor: tractors } }

// Electric: 8.6 of a hundred in the whole country, 23 in the city of Stockholm and less than one in parts of the north (Trafikanalys, 2025: https://www.trafa.se/globalassets/statistik/vagtrafik/fordon/2026/fordon-i-lan-och-kommuner-2025.pdf).
// There is no list of all counties, so between those it is a guess. The county of Stockholm has the most, then Halland and Västra Götaland: https://www.borskollen.se/nyheter/27/elbilar-fortsatter-oka-i-stora-delar-av-sverige-men-har-ar-de-fortfarande-en-sallsynt-syn
// The most common cars are the Volvo V70 and the Golf: https://www.vibilagare.se/nyheter/volvo-v70-hotad-som-sveriges-vanligaste-bil
// A-tractors: 11 for every thousand people in Västernorrland and Dalarna, 1.2 in Stockholm (https://www.trafa.se/globalassets/statistik/vagtrafik/fordon/2022/fordon-2021.pdf), and many in all of the north (counted by county: https://via.tt.se/pressmeddelande/3327526/nu-nastan-50-000-registrerade-a-traktorer?publisherId=3235769).
// Here there are about five times as many, or nobody would ever meet one.
const few = 3, some = 6, many = 11
export default {
  '': mix(9, few),
  stockholm: mix(16, 0), 'stockholm/stockholm': mix(23, 0), uppsala: mix(10, some), halland: mix(11, few), 'vastra-gotaland': mix(11, few), 'vastra-gotaland/goteborg': mix(14, 0), skane: mix(10, 0),
  ostergotland: mix(8, few), sodermanland: mix(8, few), vastmanland: mix(8, few), orebro: mix(8, some), jonkoping: mix(8, some), kronoberg: mix(7, some), kalmar: mix(7, some), blekinge: mix(7, some), gotland: mix(7, some),
  varmland: mix(6, many, 12), dalarna: mix(6, many, 12), gavleborg: mix(6, many, 12), vasternorrland: mix(5, many, 12), jamtland: mix(5, many, 16), vasterbotten: mix(5, many, 14), norrbotten: mix(4, many, 18),
} satisfies Record<string, Fleet>
