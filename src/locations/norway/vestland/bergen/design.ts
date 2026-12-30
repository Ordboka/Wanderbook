import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The gables of Bryggen, in the rain. The buttons are houses too.
const WALLS = ['#b23a28', '#c07a1c', '#3b6d86', '#8f2f24']
export default defineDesign(() => ({
  about: 'The gables of Bryggen, the old wharf, in a row and in the rain, which is how most people get to see them. The buttons are Bryggen houses too.',
  band: svg(228, 72, (() => { const house = (x: number, c: string, roof: string, top: number) => { const w = 36, m = x + w / 2, win = (a: number, b: number) => `<path d="M${a} ${b}h6v8h-6z" fill="#dff0f5" stroke="#fff" stroke-width="1.6"/><path d="M${a + 3} ${b}v8" stroke="#fff" stroke-width=".8"/>`; return `<path d="M${x} 72V${top + 20}L${m} ${top}L${x + w} ${top + 20}V72z" fill="${c}"/><path d="${times(8, (i) => `M${x + 4.5 * i} ${top + 20}V72`)}" stroke="#0002" stroke-width=".8"/><path d="M${x - 1} ${top + 21}L${m} ${top}L${x + w + 1} ${top + 21}" fill="none" stroke="${roof}" stroke-width="3.4" stroke-linejoin="round"/>${win(m - 3, top + 14)}${win(x + 5, top + 30)}${win(m - 3, top + 30)}${win(x + 25, top + 30)}${win(x + 5, top + 45)}${win(m - 3, top + 45)}${win(x + 25, top + 45)}` }; return `<rect width="228" height="72" fill="#7f9db0"/><path d="${times(38, (i) => `M${(i * 53) % 228} ${(i * 17) % 60}l-3 9`)}" stroke="#ffffff70" stroke-width="1.2"/>` + ([['#b23a28', 6], ['#e0a63c', 9], ['#f1ebdc', 5], ['#8f2f24', 10], ['#d98b3a', 6], ['#c9482f', 8]] as [string, number][]).map(([c, t], i) => house(1 + i * 38, c, i === 2 ? '#8b8577' : '#f4efe4', t)).join('') })()),
  paper: '#fffaf0',
  pen: '#8f2f24',
  accent: '#a5351f',
  stamp: '#3b6d86',
  blank: `<path d="M12 6h24v38H12zM18 6v38M24 6v38M30 6v38M12 13h24M12 36h24M27 24v4M8 44h32"/>`,
  north: '#ffd34d',
  south: '#fff',
  css: `
  ${buttons(46, 54, 17, (i) => `<path d="M4.5 52V21L23 4L41.5 21V52z" fill="${WALLS[i]}"/><path d="${times(6, (k) => `M${10 + k * 5.2} 21V52`)}M23 5V21" stroke="#0003"/><path d="M20 12.5h6v6.5h-6z" fill="#dff0f5" stroke="#fbf6ea" stroke-width="1.4"/><path d="M5 22V51.5H41V22" fill="none" stroke="#fbf6ea" stroke-width="2.6"/><path d="M1.5 24L23 3.5L44.5 24" fill="none" stroke="#fbf6ea" stroke-width="4" stroke-linejoin="round"/>`)}
  & .needle { height: 29px; }
  ${book('#fff', `height: 54px; padding-top: 17px; background: ${svg(38, 54, `<path d="M0 22L19 4L38 22V54H0z" fill="#b23a28"/><path d="${times(6, (k) => `M${3.2 + k * 6.33} 22V54`)}" stroke="#0002"/><path d="M16.5 11.5h5v5.5h-5z" fill="#dff0f5" stroke="#fbf6ea" stroke-width="1.3"/><path d="M-2 24L19 4L40 24" fill="none" stroke="#fbf6ea" stroke-width="3.4" stroke-linejoin="round"/><path d="M0 52.6H38" stroke="#fbf6ea" stroke-width="2.8"/>`)} 0 0 / auto 100% round, linear-gradient(#0000 23px, #b23a28 0);`)}`,
}))
