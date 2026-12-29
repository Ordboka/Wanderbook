import { times } from '../patterns'
import { BLUE, CREAM, GOLD, GREEN, INK, NIGHT, RED, c, down, fir, l, move, p, r, sticker, twice } from './kit'

const FALU = '#9b3a2c'
export const sweden: Record<string, () => string> = {
  // A red cottage under the flag.
  sweden: () => sticker('house', '#1267a8', `${r(36, 0, 14, 120, '#fbcb16')}${r(0, 34, 120, 14, '#fbcb16')}${fir(22, 92, 40)}${fir(100, 92, 46)}${p('M36 92V66l26-18 26 18v26z', FALU)}${l('M32 68L62 47l30 21', '#fff', 4)}${l('M37 92V68M87 92V68', '#fff', 3)}${r(43, 72, 12, 12, '#fff')}${r(45, 74, 8, 8, NIGHT)}${r(68, 71, 12, 21, '#fff')}${r(70, 73, 8, 19, '#2f5a80')}${down(91, '#5f9a46')}`, 'SWEDEN', { y: 105 }),
  // The horse, in its painted coat.
  'sweden/dalarna': () => sticker('round', '#f6e3b8', `${times(9, (i) => c(12 + i * 12, 80 - (i % 2) * 3, 5, i % 2 ? '#7aa84f' : GREEN))}${down(80, '#6ea35a')}${p('M34 82V58q-6-9-1-17 8-5 26-1 6-2 9-12 5-12 15-14l2-4 3 5q6 5 11 16-1 7-8 5l-7-2q1 8-2 16v32H67V63q-10 3-19 0v19z', '#e2521f', `stroke="${INK}" stroke-width="1.500"`)}${p('M46 42h17l2 12-6 6H49l-5-6z', BLUE)}${p('M49 45h11l1 8-4 4h-5l-4-4z', GOLD)}${c(55, 51, 2.500, '#fff')}${l('M66 47q8 3 15 0M69 30q5 5 11 3M90 24q-3 6-1 10M37 46q-2 6 0 11', '#fff', 2.200)}${times(4, (i) => c(65 + i * 4, 34 - i * 5, 1.900, i % 2 ? '#fff' : GOLD))}${c(84, 24, 1.600, INK)}`, 'DALARNA', { band: RED, y: 99, ink: CREAM }),
  // Too big for the rock it sits on, and it knows what it costs.
  'sweden/vastra-gotaland': () => sticker('wide', '#8fc9d8', `${p('M-4 74q18-24 44-20 26-14 48 0 22-4 36 20v20H-4z', '#e3ab98')}${l('M40 54l-6 16M88 54l5 16', '#c98d7c', 2)}${move(6, 10, 0.9, `${twice(`${l('M53 62L38 72M53 67L39 79M54 71L43 84', '#a5281d', 3)}${l('M55 40Q47 20 24 19', '#c23b2a', 1.800)}${l('M52 52Q38 52 35 42', '#c23b2a', 5)}${p('M35 46Q22 44 23 31q1-8 7-11l3 11 6-9q6 8 2 18-2 5-6 6z', '#d5402c', `stroke="${INK}" stroke-width="1.200"`)}`)}${p('M60 34q11 3 11 20 0 12-5 20H54q-5-8-5-20 0-17 11-20z', '#d5402c', `stroke="${INK}" stroke-width="1.200"`)}${l('M52 56q8 4 16 0M53 63q7 4 14 0M54 70q6 3 12 0', '#8f2318', 1.800)}${c(55, 41, 3, '#fff')}${c(65, 41, 3, '#fff')}${c(55.5, 41.5, 1.500, INK)}${c(64.500, 41.5, 1.500, INK)}`)}${down(80, '#2b7ea6')}`, 'VÄSTRA GÖTALAND', { band: '#1f5474', y: 96, wide: 92 }),
}
