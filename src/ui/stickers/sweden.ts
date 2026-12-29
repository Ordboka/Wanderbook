import { times } from '../patterns'
import { BLUE, CREAM, GOLD, GREEN, INK, NIGHT, RED, SNOW, c, down, fir, l, p, r, sticker, waves } from './kit'

const FALU = '#9b3a2c'
export const sweden: Record<string, () => string> = {
  // A red cottage under the flag.
  sweden: () => sticker('house', '#1267a8', `${r(36, 0, 14, 120, '#fbcb16')}${r(0, 34, 120, 14, '#fbcb16')}${fir(22, 92, 40)}${fir(100, 92, 46)}${p('M36 92V66l26-18 26 18v26z', FALU)}${l('M32 68L62 47l30 21', '#fff', 4)}${l('M37 92V68M87 92V68', '#fff', 3)}${r(43, 72, 12, 12, '#fff')}${r(45, 74, 8, 8, NIGHT)}${r(68, 71, 12, 21, '#fff')}${r(70, 73, 8, 19, '#2f5a80')}${down(91, '#5f9a46')}`, 'SWEDEN', { y: 105 }),
  // The horse, in its painted coat.
  'sweden/dalarna': () => sticker('round', '#f6e3b8', `${times(9, (i) => c(12 + i * 12, 80 - (i % 2) * 3, 5, i % 2 ? '#7aa84f' : GREEN))}${down(80, '#6ea35a')}${p('M34 82V58q-6-9-1-17 8-5 26-1 6-2 9-12 5-12 15-14l2-4 3 5q6 5 11 16-1 7-8 5l-7-2q1 8-2 16v32H67V63q-10 3-19 0v19z', '#e2521f', `stroke="${INK}" stroke-width="1.500"`)}${p('M46 42h17l2 12-6 6H49l-5-6z', BLUE)}${p('M49 45h11l1 8-4 4h-5l-4-4z', GOLD)}${c(55, 51, 2.500, '#fff')}${l('M66 47q8 3 15 0M69 30q5 5 11 3M90 24q-3 6-1 10M37 46q-2 6 0 11', '#fff', 2.200)}${times(4, (i) => c(65 + i * 4, 34 - i * 5, 1.900, i % 2 ? '#fff' : GOLD))}${c(84, 24, 1.600, INK)}`, 'DALARNA', { band: RED, y: 99, ink: CREAM }),
  // The monster of the big lake, on a clear autumn day.
  'sweden/jamtland': () => sticker('round', '#a9d3e6', `${p('M-5 66L22 34l16 16 20-26 24 30 14-12 32 26z', '#b9633a')}${p('M48 37l10-13 10 13-6-2-5 4-4-4z', SNOW)}${times(9, (i) => c(8 + i * 13, 66 - (i % 2) * 4, 7, ['#eab331', '#d98a2b', '#f0c94f'][i % 3]))}${down(70, '#2a6d9c')}${l('M20 84a11 13 0 0 1 22 0M46 84a13 16 0 0 1 26 0', '#2f7358', 9)}${p('M76 88V52q-1-13 10-15 9-2 14 4l8 4q4 5-3 7H91q-4 1-4 8v28z', '#2f7358')}${p('M82 41q-8-1-8 9 1 6 5 3 3-5 3-12z', '#1f5340')}${c(92, 44, 3.600, '#fff')}${c(93, 44.500, 1.700, INK)}${c(107, 48, 1.400, INK)}${waves(86, '#cfe8ef', 4)}`, 'JÄMTLAND', { band: '#1f5340', y: 99, ink: CREAM, size: 24 }),
}
