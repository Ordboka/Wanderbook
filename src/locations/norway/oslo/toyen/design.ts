import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The Palm House, and the plants in it.
const leaf = (x: number, y: number, r: number, s: number, c: string, v: string) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q-9 -16 -4 -34L0 -40L4 -34Q9 -16 0 0z" fill="${c}"/><path d="M0 0V-37M0 -10l-5 -6M0 -10l5 -6M0 -19l-5 -6M0 -19l5 -6M0 -28l-3 -4M0 -28l3 -4" stroke="${v}" stroke-width="1.2" fill="none"/></g>`
export default defineDesign(() => ({
  about: 'The Botanical Garden and the plants in its old Palm House. The buttons are leaves with deep cuts in them, and the Wanderbook is the greenhouse.',
  band: svg(288, 72, `<rect width="288" height="72" fill="#0f3a2c"/>${times(24, (i) => leaf(i * 12 + 4, 76, ((i * 37) % 50) - 25, 1 + ((i * 5) % 4) * 0.1, ['#17553d', '#1f6b47', '#174f45'][i % 3], '#0f3a2c'))}${times(3, (k) => { const x = k * 96 + 48; return times(9, (i) => leaf(x, 78, -80 + i * 20, 1.3, i % 2 ? '#3f9a56' : '#2f8449', '#1a5c36')) + `<path d="M${x - 40} 24Q${x - 48} 14 ${x - 40} 6Q${x - 32} 14 ${x - 40} 24zM${x - 40} 24Q${x - 53} 24 ${x - 54} 14Q${x - 44} 14 ${x - 40} 24zM${x - 40} 24Q${x - 27} 24 ${x - 26} 14Q${x - 36} 14 ${x - 40} 24z" fill="${['#f2607a', '#f7a63c', '#e9d45a'][k]}"/>` })}<path d="M0 68H288V72H0z" fill="#e9efe6"/>`),
  paper: '#fafcf4',
  pen: '#1c5c3a',
  accent: '#a83a50',
  stamp: '#2f8449',
  blank: `<path d="M15 22h18l-3 18H18zM13 16h22v6H13z"/>`,
  north: '#ff9aa8',
  south: '#f4fbe8',
  css: `
  ${buttons(46, 50, 0, (i) => { const [a, b] = [['#2f8f50', '#14532f'], ['#3f8a3a', '#1c4f1e'], ['#1f7d63', '#0c4637'], ['#57883a', '#2a4f1b']][i]; return `<defs><linearGradient id="l" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><mask id="m"><rect width="46" height="50" fill="#fff"/><path d="M-2 17L8 21L-2 22zM-2 28L8 29L0 33zM3 40L11 36L8 43zM48 17L38 21L48 22zM48 28L38 29L46 33zM43 40L35 36L38 43zM15 0L17 8L19 0z" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/></mask></defs><path d="M23 49Q8 44 2 29Q-2 13 9 4Q17 -1 23 6Q29 -1 37 4Q48 13 44 29Q38 44 23 49z" fill="url(#l)" mask="url(#m)"/><path d="M23 7V13M23 39V48" stroke="#cfe8b0" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` })}
  & .round { padding-top: 1px; } & .needle { height: 31px; }
  ${book('#14432b', `border-radius: 40px 40px 4px 4px / 16px 16px 4px 4px; background: linear-gradient(#0000 calc(50% - 15px), #f4faf0e8 0 calc(50% + 15px), #0000 0), repeating-linear-gradient(90deg, #fff 0 2.5px, #0000 2.5px 20px), linear-gradient(#a9d8b8, #6fae8a); box-shadow: inset 0 0 0 3px #fff;`)}`,
}))
