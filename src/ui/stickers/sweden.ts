import { times } from '../patterns'
import { BLUE, CREAM, GOLD, GREEN, INK, NIGHT, RED, c, down, fir, l, p, r, sticker } from './kit'

const FALU = '#9b3a2c'
export const sweden: Record<string, () => string> = {
  // A red cottage under the flag.
  sweden: () => sticker('house', '#1267a8', `${r(36, 0, 14, 120, '#fbcb16')}${r(0, 34, 120, 14, '#fbcb16')}${fir(22, 92, 40)}${fir(100, 92, 46)}${p('M36 92V66l26-18 26 18v26z', FALU)}${l('M32 68L62 47l30 21', '#fff', 4)}${l('M37 92V68M87 92V68', '#fff', 3)}${r(43, 72, 12, 12, '#fff')}${r(45, 74, 8, 8, NIGHT)}${r(68, 71, 12, 21, '#fff')}${r(70, 73, 8, 19, '#2f5a80')}${down(91, '#5f9a46')}`, 'SWEDEN', { y: 105 }),
  // The horse, in its painted coat.
  'sweden/dalarna': () => sticker('round', '#f6e3b8', `${times(9, (i) => c(12 + i * 12, 80 - (i % 2) * 3, 5, i % 2 ? '#7aa84f' : GREEN))}${down(80, '#6ea35a')}${p('M34 82V58q-6-9-1-17 8-5 26-1 6-2 9-12 5-12 15-14l2-4 3 5q6 5 11 16-1 7-8 5l-7-2q1 8-2 16v32H67V63q-10 3-19 0v19z', '#e2521f', `stroke="${INK}" stroke-width="1.500"`)}${p('M46 42h17l2 12-6 6H49l-5-6z', BLUE)}${p('M49 45h11l1 8-4 4h-5l-4-4z', GOLD)}${c(55, 51, 2.500, '#fff')}${l('M66 47q8 3 15 0M69 30q5 5 11 3M90 24q-3 6-1 10M37 46q-2 6 0 11', '#fff', 2.200)}${times(4, (i) => c(65 + i * 4, 34 - i * 5, 1.900, i % 2 ? '#fff' : GOLD))}${c(84, 24, 1.600, INK)}`, 'DALARNA', { band: RED, y: 99, ink: CREAM }),
  // The church of Kiruna, out for a drive.
  'sweden/norrbotten': () => sticker('wide', '#8fc4e2', `${c(97, 30, 9, '#ffe2a0')}${down(84, '#f4fafc')}${p('M10 84l16-18 10 9 9-6 12 15z', '#dcebf3')}${p('M36 75l5-15 15-9L60 20l4 31 15 9 5 15z', '#a2473a')}${p('M44 53l16-31 16 31z', '#94392c')}${p('M50 51l10-20 10 20z', '#fff')}${p('M52.500 49.500l7.500-15 7.500 15z', '#6fa3c4')}${l('M60 34v16M56 42v8M64 42v8M53 45h14', '#fff', 1.500)}${l('M60 22V13', '#3f7f6c', 3.500)}${c(60, 11.500, 2, GOLD)}${times(4, (i) => c(47 + i * 8.700, 60, 1.700, GOLD))}${r(41, 67, 38, 3.500, '#fff')}${r(30, 75, 60, 4, '#f0b428')}${times(8, (i) => c(33.500 + i * 7.600, 82, 3.600, NIGHT) + c(33.500 + i * 7.600, 82, 1.300, '#dfe5e8'))}`, 'NORRBOTTEN', { band: '#2f7ea8', y: 97, ink: CREAM }),
}
