import { defineDesign } from '@/core/types'
import { book, buttons, grid, svg, times } from '@/ui/patterns'

const RED = '#a5262b', DEEP = '#7f1a20', LINEN = '#f3ead2', GREEN = '#1f5f45', GOLD = '#e9b43a'
/** Two figures from real sashes, thread by thread: the rose, a rhombus with horns, and the cat's paw, five dark squares and four light ones. A small cross of five squares stands between them. */
const W = 48, H = 18
const rose = (x: number, y: number) => { const a = Math.abs(x), b = Math.abs(y), out = Math.abs(a - b); return Math.max(a, b) < 8 && (a + b < 2 || a + b === 4 || a + b === 5 || ((out === 4 || out === 5) && a + b > 4)) }
const paw = (x: number, y: number) => Math.max(Math.abs(x), Math.abs(y)) <= 7 && (Math.floor((x + 7) / 5) + Math.floor((y + 7) / 5)) % 2 === 0
const cloth = grid(W, H, (x, y) => { const v = y - 8; return Math.abs(v) > 7 ? '.' : rose(x - 12, v) || paw(x - 36, v) ? '#' : (x % 24) + Math.abs(v) <= 1 || (x % 24 === 23 && v === 0) ? 'g' : '.' })
const threads = (c: string, colour: string) => `<path d="${times(H, (y) => times(W, (x) => (cloth[y][x] === c ? `M${x * 4} ${12 + y * 2.7}h4v2.700h-4z` : '')))}" fill="${colour}"/>`

// A sash, the kind that is woven at home and tied round whoever is to be honoured.
export default defineDesign(() => ({
  about: 'A “juosta”, a woven sash. Lithuanians give them at weddings and big birthdays. The figures are old ones with names: the rose, a rhombus with horns, and the cat’s paw, made of squares. The buttons are stars, in the green of the edge.',
  band: svg(192, 72, `<rect width="192" height="72" fill="${RED}"/>${threads('#', LINEN)}${threads('g', GOLD)}<path d="M0 0h192v4H0zM0 68h192v4H0z" fill="${GREEN}"/><path d="M0 5.500h192M0 66.500h192" stroke="${GOLD}" stroke-width="2.200"/><path d="M0 8.500h192M0 63.500h192" stroke="${LINEN}" stroke-width="1.500" stroke-dasharray="4 4"/>${times(48, (i) => `<path d="M${i * 4 + 3.6} 10v52" stroke="${DEEP}" stroke-width=".5" opacity=".35"/>`)}`),
  tall: 0.85,
  paper: '#fbf6ea',
  pen: GREEN,
  accent: '#97242a',
  stamp: GREEN,
  blank: `<path d="M10 40h28M24 40V14M13 24h22M16 14h16M24 14V6M19 9h10M17 24v5M31 24v5"/><circle cx="24" cy="24" r="3"/>`,
  north: GOLD,
  south: LINEN,
  css: `
  ${buttons(46, 48, 0, () => `<path d="M23 1l9 7h11v11l3 5-3 5v11H32l-9 7-9-7H3V29L0 24l3-5V8h11z" fill="${GREEN}" stroke="${LINEN}" stroke-width="1.500"/><path d="M23 6l7.500 6h8.500v8.500l2 3.500-2 3.500V36h-8.500L23 42l-7.500-6H7v-8.500L5 24l2-3.500V12h8.500z" fill="none" stroke="${GOLD}" stroke-width="1.200"/>`)}
  & .round { color: ${LINEN}; } & .round .icon { width: 19px; height: 19px; } & .needle { height: 24px; width: 8px; }
  ${book(LINEN, `height: 46px; padding: 0 22px; border: solid ${GREEN}; border-width: 4px 0; box-shadow: inset 0 2px 0 ${GOLD}, inset 0 -2px 0 ${GOLD}, 0 2px 7px #1b2a4460; background: ${RED};`)}`,
}))
