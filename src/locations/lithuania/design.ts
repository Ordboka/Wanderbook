import { defineDesign } from '@/core/types'
import { book, buttons, grid, svg, times } from '@/ui/patterns'

const RED = '#a5262b', DEEP = '#7f1a20', LINEN = '#f3ead2', GREEN = '#1f5f45', GOLD = '#e9b43a'
/** A woven sash: stripes along the edges, and in the middle stars, crosses and rakes picked out thread by thread. */
const W = 48, H = 18, star = (x: number, y: number) => { const a = Math.abs(x), b = Math.abs(y), far = Math.max(a, b), near = Math.min(a, b); return far <= 7 && (far - near <= 1 ? near >= 1 : near === 0 ? far % 2 === 0 && far < 7 : far + near === 7 && near > 1) }, comb = (x: number, y: number) => { const a = Math.abs(x), b = Math.abs(y); return a + b === 7 || (a + b === 4) || (a + b < 2) || (b === 0 && a < 7 && a > 4) }
const cloth = grid(W, H, (x, y) => { const v = y - 8.5; return Math.abs(v) > 8 ? '.' : star((x % 48) - 12, Math.round(v)) ? '#' : comb((x % 48) - 36, Math.round(v)) ? '#' : (x % 24 === 0 && Math.abs(v) % 3 < 1) ? 'g' : '.' })
const threads = (c: string, colour: string) => `<path d="${times(H, (y) => times(W, (x) => (cloth[y][x] === c ? `M${x * 4} ${12 + y * 2.7}h4v2.700h-4z` : '')))}" fill="${colour}"/>`

// A sash, the kind that is woven at home and tied round whoever is to be honoured.
export default defineDesign(() => ({
  band: svg(192, 72, `<rect width="192" height="72" fill="${RED}"/>${threads('#', LINEN)}${threads('g', GOLD)}<path d="M0 0h192v4H0zM0 68h192v4H0z" fill="${GREEN}"/><path d="M0 5.500h192M0 66.500h192" stroke="${GOLD}" stroke-width="2.200"/><path d="M0 8.500h192M0 63.500h192" stroke="${LINEN}" stroke-width="1.500" stroke-dasharray="4 4"/>${times(48, (i) => `<path d="M${i * 4 + 3.6} 10v52" stroke="${DEEP}" stroke-width=".5" opacity=".35"/>`)}`),
  tall: 0.85,
  paper: '#fbf6ea',
  pen: GREEN,
  accent: '#97242a',
  stamp: GREEN,
  north: GOLD,
  south: LINEN,
  css: `
  ${buttons(46, 48, 0, () => `<path d="M23 1l9 7h11v11l3 5-3 5v11H32l-9 7-9-7H3V29L0 24l3-5V8h11z" fill="${GREEN}" stroke="${LINEN}" stroke-width="1.500"/><path d="M23 6l7.500 6h8.500v8.500l2 3.500-2 3.500V36h-8.500L23 42l-7.500-6H7v-8.500L5 24l2-3.500V12h8.500z" fill="none" stroke="${GOLD}" stroke-width="1.200"/>`)}
  & .round { color: ${LINEN}; } & .round .icon { width: 19px; height: 19px; } & .needle { height: 24px; width: 8px; }
  ${book(LINEN, `height: 46px; padding: 0 22px; border: solid ${GREEN}; border-width: 4px 0; box-shadow: inset 0 2px 0 ${GOLD}, inset 0 -2px 0 ${GOLD}, 0 2px 7px #1b2a4460; background: ${RED};`)}`,
}))
