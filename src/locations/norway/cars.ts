// What people drive, county by county. Towns without a line of their own have that of their county.
import type { Fleet } from '@/engine/cars'

/** `electric`: how many of a hundred cars. `rough`: how many pickups, off-roaders and vans next to them, and there are more big cars where there are more of those. `sunny`: the old Beetles that come out in summer. Nobody publishes those two by county, and how many there are of each model is a guess too. */
const mix = (electric: number, rough: number, sunny = 0): Fleet => { const rest = 100 - electric; return {
  swoop: electric * 0.36, saloon: electric * 0.2, pod: electric * 0.3, buzz: electric * 0.14,
  hatch: rest * (0.36 - rough / 100), bmw: rest * 0.12, estate: rest * 0.2, volvo: rest * 0.14, suv: rest * (0.18 + rough / 100),
  boxy: rough * 0.35, pickup: rough * 0.4, van: rough * 0.25, beetle: sunny } }

// How many are electric: the table of 30 November 2025 at https://kommunikasjon.ntb.no/pressemelding/18738182/historisk-milepael-flere-elbiler-enn-dieselbiler?publisherId=15519297
// Tesla's Model Y has been the best-selling car for years, and Volkswagen and Toyota are the most common makes, followed by Volvo and BMW: https://snl.no/personbiler_i_Norge
export default {
  '': mix(32, 12),
  oslo: mix(45, 6), akershus: mix(39, 8), vestland: mix(38, 12), rogaland: mix(35, 12), ostfold: mix(31, 10, 6), trondelag: mix(31, 14), vestfold: mix(30, 9, 6), agder: mix(29, 12, 6), buskerud: mix(29, 12),
  telemark: mix(27, 15, 6), 'more-romsdal': mix(27, 15), nordland: mix(21, 20), troms: mix(20, 20), innlandet: mix(18, 22), finnmark: mix(11, 28),
} satisfies Record<string, Fleet>
