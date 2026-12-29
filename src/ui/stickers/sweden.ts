import { times } from '../patterns'
import { BLUE, CREAM, GOLD, GREEN, INK, NIGHT, RED, SEA, c, down, fir, l, p, r, sticker } from './kit'

const FALU = '#9b3a2c'
export const sweden: Record<string, () => string> = {
  // A red cottage under the flag.
  sweden: () => sticker('house', '#1267a8', `${r(36, 0, 14, 120, '#fbcb16')}${r(0, 34, 120, 14, '#fbcb16')}${fir(22, 92, 40)}${fir(100, 92, 46)}${p('M36 92V66l26-18 26 18v26z', FALU)}${l('M32 68L62 47l30 21', '#fff', 4)}${l('M37 92V68M87 92V68', '#fff', 3)}${r(43, 72, 12, 12, '#fff')}${r(45, 74, 8, 8, NIGHT)}${r(68, 71, 12, 21, '#fff')}${r(70, 73, 8, 19, '#2f5a80')}${down(91, '#5f9a46')}`, 'SWEDEN', { y: 105 }),
  // The horse, in its painted coat.
  'sweden/dalarna': () => sticker('round', '#f6e3b8', `${times(9, (i) => c(12 + i * 12, 80 - (i % 2) * 3, 5, i % 2 ? '#7aa84f' : GREEN))}${down(80, '#6ea35a')}${p('M34 82V58q-6-9-1-17 8-5 26-1 6-2 9-12 5-12 15-14l2-4 3 5q6 5 11 16-1 7-8 5l-7-2q1 8-2 16v32H67V63q-10 3-19 0v19z', '#e2521f', `stroke="${INK}" stroke-width="1.500"`)}${p('M46 42h17l2 12-6 6H49l-5-6z', BLUE)}${p('M49 45h11l1 8-4 4h-5l-4-4z', GOLD)}${c(55, 51, 2.500, '#fff')}${l('M66 47q8 3 15 0M69 30q5 5 11 3M90 24q-3 6-1 10M37 46q-2 6 0 11', '#fff', 2.200)}${times(4, (i) => c(65 + i * 4, 34 - i * 5, 1.900, i % 2 ? '#fff' : GOLD))}${c(84, 24, 1.600, INK)}`, 'DALARNA', { band: RED, y: 99, ink: CREAM }),
  // A sheep under two sea stacks, and one poppy.
  'sweden/gotland': () => sticker('oval', '#a9dcec', `${c(92, 32, 8, '#fff3c4')}${down(66, '#2fa6b0')}${l('M10 72q6-4 12 0t12 0M86 71q6-4 12 0t12 0', '#bff0e8', 2)}${p('M24 82l3-20q-5-6 0-13-5-10 4-15 10-5 15 3 5 7-1 13 5 5 1 13l3 19z', '#ece4cf', `stroke="${INK}" stroke-width="1.500"`)}${p('M70 82l2-17q-4-5 0-10-6-9 3-14 12-4 16 4 3 8-3 12 4 5 0 10l3 15z', '#dfd4b8', `stroke="${INK}" stroke-width="1.500"`)}${l('M28 48q9 4 17 1M29 63q8 3 15 0M73 55q8 3 15-1', '#b3a581', 1.800)}${down(81, '#e9dfc4')}${r(50, 78, 3.500, 11, INK)}${r(66, 78, 3.500, 11, INK)}${times(7, (i) => c(49 + (i % 4) * 6.500, 73 + (i > 3 ? 5 : 0) - (i % 2) * 2, 6, i % 2 ? '#7f7d7e' : '#949191'))}${p('M70 66q8-3 11 4 1 7-6 7-5-1-6-6z', INK)}${c(76, 70, 1.300, '#fff')}${l('M36 90v-7', GREEN, 1.800)}${c(36, 81, 4, '#e2382c')}`, 'GOTLAND', { band: SEA, y: 100, ink: CREAM }),
}
