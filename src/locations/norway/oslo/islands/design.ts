import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// Small cabins, a lighthouse, and far too many rabbits.
const bunny = (x: number, y: number, c: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})" fill="${c}"><ellipse cx="0" cy="-6" rx="8" ry="6"/><circle cx="7" cy="-11" r="4.5"/><ellipse cx="5" cy="-19" rx="1.9" ry="5.5" transform="rotate(-12 5 -19)"/><ellipse cx="9" cy="-19" rx="1.9" ry="5.5" transform="rotate(8 9 -19)"/><circle cx="-8" cy="-6" r="2.8" fill="#fff"/><circle cx="8.5" cy="-12" r=".9" fill="#222"/></g>`
export default defineDesign(() => ({
  about: 'The islands in the Oslofjord, with small cabins, a lighthouse, a seaplane and rabbits. The buttons are the rabbits. There were two of them once, and then there were far too many.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#bfe2ee"/><path d="M0 40Q60 28 130 36T290 40V50H0z" fill="#8fb7a6"/><rect y="46" width="290" height="26" fill="#2f86a8"/><path d="M8 62Q30 44 90 45T168 62z" fill="#79a852"/><path d="M8 62H168L160 67H16z" fill="#a8a294"/><path d="M196 62Q216 48 244 48T286 62z" fill="#79a852"/><path d="M196 62H286L280 67H202z" fill="#a8a294"/>${([[26, '#d0402e', 53], [50, '#f0c24a', 48], [100, '#3f7fb0', 47], [126, '#f7f3e6', 51]] as [number, string, number][]).map(([x, c, y]) => `<path d="M${x} ${y + 5}V${y - 8}H${x + 17}V${y + 5}z" fill="${c}"/><path d="M${x - 2} ${y - 7}L${x + 8.5} ${y - 16}L${x + 19} ${y - 7}z" fill="#4a3a34"/><path d="M${x + 2.5} ${y - 4}h4v4h-4zM${x + 10} ${y - 5}h4.5v10h-4.5z" fill="#fff"/>`).join('')}${bunny(82, 55, '#8f7356')}${bunny(150, 60, '#5f6066', -0.8)}${bunny(218, 60, '#fff')}<path d="M252 50V24H262V50z" fill="#fff"/><path d="M252 30h10v6h-10zM252 42h10v6h-10z" fill="#d0402e"/><path d="M250 24h14v-2h-14zM253 22v-6h8v6z" fill="#33475a"/><path d="M254 17h6v4h-6z" fill="#ffe27a"/><path d="M251 16l6 -5l6 5z" fill="#d0402e"/><path d="M174 14H208Q212 17 208 19H182zM184 9H204V12H184z" fill="#f0b52e"/><path d="M180 25H204M188 19V25M198 19V25M174 14l-4 -6h6z" stroke="#33475a" stroke-width="1.6" fill="#33475a"/><path d="M4 70h16M176 68h14M100 70h22" stroke="#c5e8f2" stroke-width="1.8"/>`),
  paper: '#fcfcf4',
  pen: '#1d5a78',
  accent: '#a8391f',
  stamp: '#4f7f38',
  blank: `<path d="M10 40V22l14-11 14 11v18zM19 40V28h10v12M8 40h32M14 40v-6M34 40v-6"/>`,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 54, 16, (i) => { const [a, b] = [['#96785a', '#6f553c'], ['#72747c', '#4f5159'], ['#a5703f', '#7a4d27'], ['#5f4a40', '#40302a']][i], t = [0, -10, 0, 12][i]; return `<g transform="rotate(-9 15 22)"><ellipse cx="15" cy="13" rx="5.6" ry="12.5" fill="${a}"/><ellipse cx="15" cy="14" rx="2.6" ry="8.5" fill="#f0b3a8"/></g><g transform="rotate(${9 + t} 31 22)"><ellipse cx="31" cy="13" rx="5.6" ry="12.5" fill="${a}"/><ellipse cx="31" cy="14" rx="2.6" ry="8.5" fill="#f0b3a8"/></g><defs><radialGradient id="f" cx=".4" cy=".25" r=".9"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><ellipse cx="23" cy="36" rx="20" ry="17.5" fill="url(#f)"/><path d="M8 41L0 39M8 44L1 46M38 41L46 39M38 44L45 46" stroke="#fff" stroke-width="1.1" opacity=".9"/>` })}
  & .needle { height: 28px; width: 11px; }
  ${book('#fff', `height: 50px; padding-top: 10px; background: linear-gradient(#0000 9px, #fff 9px 11px, #0000 0), linear-gradient(to top right, #0000 49%, #4a3a34 51%) 0 0 / 9px 10px no-repeat, linear-gradient(to top left, #0000 49%, #4a3a34 51%) 100% 0 / 9px 10px no-repeat, linear-gradient(#4a3a34 0 0) 9px 0 / calc(100% - 18px) 10px no-repeat, linear-gradient(90deg, #fff 3px, #0000 3px calc(100% - 3px), #fff 0) 0 10px no-repeat, repeating-linear-gradient(90deg, #0000 0 7px, #0002 7px 8px), linear-gradient(#0000 10px, #b23425 0);`)}`,
}))
