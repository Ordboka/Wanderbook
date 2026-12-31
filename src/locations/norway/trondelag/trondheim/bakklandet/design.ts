import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The wharves on their legs in the river, and everybody on a bicycle.
export default defineDesign(() => ({
  about: 'The old wharves, which stand in the river on wooden legs so that boats could unload right underneath them. The buttons are bicycle wheels: the quarter has a lift for bicycles, up a very steep hill.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#d3e3ea"/>${times(8, (i) => { const x = i * 35, c = ['#b3402c', '#d9a036', '#5f7f58', '#e9dcc0', '#8f2f2a', '#c9762f', '#4f7288', '#d9b44a'][i], y = [14, 9, 16, 11, 7, 15, 10, 13][i]; return `<path d="M${x + 1} 46V${y}L${x + 17.5} ${y - 9}L${x + 34} ${y}V46z" fill="${c}"/><path d="M${x} ${y + 1}L${x + 17.5} ${y - 9}L${x + 35} ${y + 1}" fill="none" stroke="#3a3430" stroke-width="2.6"/><path d="${times(6, (k) => `M${x + 5 + k * 5} ${y + 2}V46`)}" stroke="#0002"/><path d="M${x + 6} ${y + 6}h5v6h-5zM${x + 24} ${y + 6}h5v6h-5zM${x + 6} ${y + 19}h5v6h-5zM${x + 24} ${y + 19}h5v6h-5z" fill="#fff" stroke="#3a3430" stroke-width=".8"/><path d="M${x + 14} ${y + 4}h7V44h-7z" fill="#3a3430" opacity=".55"/><path d="M${x + 4} 46V62M${x + 13} 46V60M${x + 22} 46V60M${x + 31} 46V62" stroke="#4a3a2c" stroke-width="2.6"/><path d="M${x + 1} 62H${x + 34}V72H${x + 1}z" fill="${c}" opacity=".45"/>` })}<rect y="60" width="280" height="12" fill="#2f5f73" opacity=".72"/><path d="M8 65h20M60 68h26M120 64h18M176 68h24M236 65h26" stroke="#d3e9ef" stroke-width="1.8"/>`),
  paper: '#fdfaf2',
  pen: '#8f2f2a',
  accent: '#2c5f75',
  stamp: '#2f5f73',
  blank: `<circle cx="12" cy="32" r="8"/><circle cx="36" cy="32" r="8"/><path d="M12 32l8-14h12l4 14M20 18l5 14h-13M17 15h6M32 18l-1-5h5"/>`,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, (i) => `<circle cx="23" cy="23" r="21" fill="#fff" fill-opacity=".82" stroke="#22282d" stroke-width="3.6"/><circle cx="23" cy="23" r="18.4" fill="none" stroke="#a9b4ba" stroke-width="1.4"/><path d="${times(20, (k) => { const a = k * Math.PI / 10, b = a + (k % 2 ? 0.25 : -0.25); return `M${(23 + 12 * Math.cos(b)).toFixed(1)} ${(23 + 12 * Math.sin(b)).toFixed(1)}L${(23 + 18.5 * Math.cos(a)).toFixed(1)} ${(23 + 18.5 * Math.sin(a)).toFixed(1)}` })}" stroke="#5f6b73" stroke-width=".8"/><circle cx="23" cy="23" r="14.6" fill="${['#b3402c', '#a86a12', '#2f6b83', '#4f7048'][i]}"/>`)}
  & .round .icon { width: 20px; height: 20px; } & .needle { height: 26px; width: 11px; }
  ${book('#fff', `height: 52px; padding-top: 4px; padding-bottom: 10px; background: ${svg(20, 10, '<path d="M10 0V10" stroke="#4a3a2c" stroke-width="3.6"/><path d="M0 9H20" stroke="#8fc0d0" stroke-width="2"/>')} 0 100% / 20px 10px round no-repeat, repeating-linear-gradient(90deg, #0000 0 7px, #0002 7px 8px), linear-gradient(#3a3430 5px, #b3402c 5px calc(100% - 10px), #0000 0); clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%, 0 6px);`)}`,
}))
