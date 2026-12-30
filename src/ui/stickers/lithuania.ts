import { times } from '../patterns'
import { BRICK, NIGHT, c, down, e, l, p, r, sticker } from './kit'

const DARK = '#6f2c1e', tower = (x: number, y: number, w: number, roof: number) => `${r(x, y, w, 84 - y, BRICK)}${p(`M${x - 2} ${y}l${w / 2 + 2} -${roof} ${w / 2 + 2} ${roof}z`, DARK)}`
export const lithuania: Record<string, () => string> = {
  // The castle in the lake, under a sky in the colours of the flag.
  lithuania: () => sticker('round', '#fdb913', `${r(0, 40, 120, 80, '#1f7a4d')}${r(22, 60, 76, 24, '#b9563c')}${times(8, (i) => r(23 + i * 9.6, 56, 5, 5, '#b9563c'))}${tower(20, 54, 14, 14)}${tower(86, 54, 14, 14)}${tower(49, 34, 22, 20)}${l('M60 14V5', '#3b2f2b', 1.6)}${p('M60 4h11v7H60z', '#c1272d')}${times(2, (i) => r(54 + i * 8, 42, 4, 8, NIGHT))}${r(25, 62, 4, 7, NIGHT)}${r(91, 62, 4, 7, NIGHT)}${p('M54 84V70q6-7 12 0v14z', NIGHT)}${e(60, 86, 47, 5, '#7dab55')}${down(88, '#2f7ba0')}${c(98, 24, 7, '#fff3cf')}`, 'LITHUANIA', { y: 104 }),
}
