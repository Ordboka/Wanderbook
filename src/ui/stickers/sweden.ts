import { times } from '../patterns'
import { BLUE, CREAM, GOLD, GREEN, INK, NIGHT, RED, c, down, fir, l, p, r, sticker } from './kit'

const FALU = '#9b3a2c'
export const sweden: Record<string, () => string> = {
  // A red cottage under the flag.
  sweden: () => sticker('house', '#1267a8', `${r(36, 0, 14, 120, '#fbcb16')}${r(0, 34, 120, 14, '#fbcb16')}${fir(22, 92, 40)}${fir(100, 92, 46)}${p('M36 92V66l26-18 26 18v26z', FALU)}${l('M32 68L62 47l30 21', '#fff', 4)}${l('M37 92V68M87 92V68', '#fff', 3)}${r(43, 72, 12, 12, '#fff')}${r(45, 74, 8, 8, NIGHT)}${r(68, 71, 12, 21, '#fff')}${r(70, 73, 8, 19, '#2f5a80')}${down(91, '#5f9a46')}`, 'SWEDEN', { y: 105 }),
  // The horse, in its painted coat.
  'sweden/dalarna': () => sticker('round', '#f6e3b8', `${times(9, (i) => c(12 + i * 12, 80 - (i % 2) * 3, 5, i % 2 ? '#7aa84f' : GREEN))}${down(80, '#6ea35a')}${p('M34 82V58q-6-9-1-17 8-5 26-1 6-2 9-12 5-12 15-14l2-4 3 5q6 5 11 16-1 7-8 5l-7-2q1 8-2 16v32H67V63q-10 3-19 0v19z', '#e2521f', `stroke="${INK}" stroke-width="1.500"`)}${p('M46 42h17l2 12-6 6H49l-5-6z', BLUE)}${p('M49 45h11l1 8-4 4h-5l-4-4z', GOLD)}${c(55, 51, 2.500, '#fff')}${l('M66 47q8 3 15 0M69 30q5 5 11 3M90 24q-3 6-1 10M37 46q-2 6 0 11', '#fff', 2.200)}${times(4, (i) => c(65 + i * 4, 34 - i * 5, 1.900, i % 2 ? '#fff' : GOLD))}${c(84, 24, 1.600, INK)}`, 'DALARNA', { band: RED, y: 99, ink: CREAM }),
  // The white boat, on its way to a red cottage on a rock.
  'sweden/stockholm': () => sticker('round', '#9fd0e2', `${c(92, 24, 9, '#fbe08a')}${p('M-4 66q14-12 32-10t30 12v8H-4z', '#c2aa9b')}${fir(12, 62, 34)}${p('M22 60V42l12-9 12 9v18z', FALU)}${l('M19 43l15-11 15 11', '#3a3230', 3)}${r(29, 46, 10, 10, '#fff')}${r(31, 48, 6, 6, NIGHT)}${down(68, '#2f7fa8')}${p('M20 70l9 17h68l9-15H88z', '#fff', `stroke="${INK}" stroke-width="1.500"`)}${p('M27 83l2 5h68l3-5z', RED)}${r(42, 60, 48, 11, '#fff', `stroke="${INK}" stroke-width="1.500"`)}${r(38, 57, 56, 3.500, CREAM, `stroke="${INK}" stroke-width="1"`)}${times(6, (i) => r(46 + i * 7, 63, 4, 4.500, NIGHT))}${r(60, 32, 10, 25, INK)}${r(60, 38, 10, 7, GOLD)}${c(70, 26, 5, '#fff')}${c(79, 21, 6.500, '#fff')}${c(90, 17, 7.500, '#fff')}${l('M14 92q5-4 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0', '#fff', 2)}`, 'STOCKHOLMS LÄN', { band: '#1d4668', y: 100, ink: CREAM }),
}
