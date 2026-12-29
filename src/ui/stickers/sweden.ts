import { times } from '../patterns'
import { BLUE, CREAM, GOLD, GREEN, INK, NIGHT, RED, c, down, fir, l, p, r, sticker } from './kit'

const FALU = '#9b3a2c'
export const sweden: Record<string, () => string> = {
  // A red cottage under the flag.
  sweden: () => sticker('house', '#1267a8', `${r(36, 0, 14, 120, '#fbcb16')}${r(0, 34, 120, 14, '#fbcb16')}${fir(22, 92, 40)}${fir(100, 92, 46)}${p('M36 92V66l26-18 26 18v26z', FALU)}${l('M32 68L62 47l30 21', '#fff', 4)}${l('M37 92V68M87 92V68', '#fff', 3)}${r(43, 72, 12, 12, '#fff')}${r(45, 74, 8, 8, NIGHT)}${r(68, 71, 12, 21, '#fff')}${r(70, 73, 8, 19, '#2f5a80')}${down(91, '#5f9a46')}`, 'SWEDEN', { y: 105 }),
  // The horse, in its painted coat.
  'sweden/dalarna': () => sticker('round', '#f6e3b8', `${times(9, (i) => c(12 + i * 12, 80 - (i % 2) * 3, 5, i % 2 ? '#7aa84f' : GREEN))}${down(80, '#6ea35a')}${p('M34 82V58q-6-9-1-17 8-5 26-1 6-2 9-12 5-12 15-14l2-4 3 5q6 5 11 16-1 7-8 5l-7-2q1 8-2 16v32H67V63q-10 3-19 0v19z', '#e2521f', `stroke="${INK}" stroke-width="1.500"`)}${p('M46 42h17l2 12-6 6H49l-5-6z', BLUE)}${p('M49 45h11l1 8-4 4h-5l-4-4z', GOLD)}${c(55, 51, 2.500, '#fff')}${l('M66 47q8 3 15 0M69 30q5 5 11 3M90 24q-3 6-1 10M37 46q-2 6 0 11', '#fff', 2.200)}${times(4, (i) => c(65 + i * 4, 34 - i * 5, 1.900, i % 2 ? '#fff' : GOLD))}${c(84, 24, 1.600, INK)}`, 'DALARNA', { band: RED, y: 99, ink: CREAM }),
  // A stork on its nest on the thatch, and the rape in flower.
  'sweden/skane': () => sticker('round', '#8fcdf0', `${down(76, '#f3cf1e')}${times(16, (i) => c(4 + i * 7.6, 76 + (i % 2) * 2, 3, i % 3 ? '#f9dc3e' : '#e0b812'))}${r(28, 70, 64, 17, '#fbf6ea')}${times(6, (i) => r(30 + i * 11.6, 70, 2, 17, '#5a4636'))}${r(35, 75, 6, 6, NIGHT)}${r(58, 74, 6, 13, '#4f7a5a')}${r(81, 75, 6, 6, NIGHT)}${p('M22 72L34 53h52l12 19z', '#b8995a')}${l('M34 54h52', '#94783f', 3)}${p('M46 53l3-8h22l3 8z', '#6f5a44')}${l('M44 47l30 2M46 51l28-4', '#9c8767', 1.800)}${l('M57 46V34M62 46V34', '#e0482c', 1.800)}${p('M42 34q6-10 20-7 6-1 8 2-2 9-14 9-8 0-14-4z', '#fff', `stroke="${INK}" stroke-width="1"`)}${p('M40 35q6-6 16-3-4 6-16 3z', INK)}${l('M66 29q5-5 2-12', '#fff', 4.500)}${c(69, 15, 4.500, '#fff', `stroke="${INK}" stroke-width=".6"`)}${l('M73 15l16 3', '#e0482c', 2.600)}${c(70, 14, 1, INK)}`, 'SKÅNE', { band: RED, y: 101, ink: '#ffe25a' }),
}
