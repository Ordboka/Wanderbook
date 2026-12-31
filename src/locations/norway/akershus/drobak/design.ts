import { defineDesign } from '@/core/types'
import { book, buttons, spruce, svg, times } from '@/ui/patterns'

// It is always Christmas here: glass balls for buttons, and a parcel for the logbook.
export default defineDesign(() => ({
  about: 'Drøbak calls itself the home of Santa Claus, and has a shop where it is Christmas all year. So the houses have snow and lights, the buttons are glass balls for the tree, and the Wanderbook is a parcel.',
  band: svg(288, 72, `<rect width="288" height="72" fill="#16294d"/>${times(44, (i) => `<circle cx="${(i * 61) % 288}" cy="${(i * 23) % 56}" r="${1 + (i % 3) * 0.4}" fill="#fff" opacity=".8"/>`)}${times(8, (i) => { const x = i * 36 + 3, y = 34 + ((i * 3) % 4) * 2, c = ['#b3302a', '#efe6cf', '#d39a35', '#6e8f9c'][(i * 3) % 4]; return `<path d="M${x + 2} 66V${y}l13 -12l13 12V66z" fill="${c}"/><path d="M${x - 1} ${y + 2}l16 -15l16 15l-3 2l-13 -10l-13 10z" fill="#fff"/><path d="M${x + 6} ${y + 6}h6v7h-6zM${x + 18} ${y + 6}h6v7h-6zM${x + 12} ${y + 18}h6v14h-6z" fill="#ffd97a" stroke="#5b2a14" stroke-width=".8"/>` })}${times(4, (i) => spruce(i * 72 + 36, 67, 22, '#20563d'))}<path d="M0 72V63Q36 58 72 63T144 63T216 63T288 63V72z" fill="#fff"/><path d="M0 3Q36 18 72 3T144 3T216 3T288 3" fill="none" stroke="#2f7a4f" stroke-width="3"/>${times(16, (i) => { const t = (i % 4) / 4 + 0.125; return `<circle cx="${i * 18 + 9}" cy="${(3 + 30 * t * (1 - t) + 2).toFixed(1)}" r="2.9" fill="${['#ffd34d', '#ff6a55', '#7fd0ff', '#fff3d0'][i % 4]}"/>` })}`),
  paper: '#fffaf1',
  pen: '#a3211f',
  accent: '#1f6b43',
  stamp: '#a3211f',
  blank: `<rect x="9" y="19" width="30" height="22"/><path d="M7 13h34v6H7zM24 13v28M24 13q-9-9-11-4t11 4q9-9 11-4t-11 4"/>`,
  face: 'Berkshire Swash',
  weight: 400,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(44, 54, 13, (i) => { const [a, b] = [['#d93a32', '#7d1016'], ['#2f9160', '#0e4a2c'], ['#b8801f', '#6b4209'], ['#3a72b8', '#143763']][i]; return `<defs><radialGradient id="b" cx=".33" cy=".3" r=".8"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="22" cy="5" r="3.4" fill="none" stroke="#d9b04a" stroke-width="2"/><path d="M16 8.5h12v6h-12z" fill="#f0cd6a" stroke="#a97c1e" stroke-width=".8"/><circle cx="22" cy="33.5" r="20.2" fill="url(#b)"/><path d="M8 27Q11 19 18 17" fill="none" stroke="#fffb" stroke-width="3" stroke-linecap="round"/>` })}
  & .needle { height: 29px; }
  ${book('#7d1016', `border-radius: 4px; padding-right: 40px; background: linear-gradient(#fffaf0 0 0) 7px 50% / calc(100% - 44px) 30px no-repeat, radial-gradient(6px 5px at calc(100% - 24px) 50%, #ffe08a 90%, #0000), radial-gradient(8px 6px at calc(100% - 30px) calc(50% - 7px), #f0cd6a 90%, #0000), radial-gradient(8px 6px at calc(100% - 18px) calc(50% - 7px), #f0cd6a 90%, #0000), linear-gradient(90deg, #0000 calc(100% - 28px), #e0b548 0 calc(100% - 20px), #0000 0), radial-gradient(#fff 1.6px, #0000 2px) 0 0 / 11px 11px, #1f6b43;`)}`,
}))
