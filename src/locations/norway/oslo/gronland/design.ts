import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Tiles with eight-pointed stars, as in the mosques of Grønland.
const star = (x: number, y: number, r: number) => { const k = r * 0.7071; return `M${x - k} ${y - k}H${x + k}V${y + k}H${x - k}zM${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}z` }
export default defineDesign(() => ({
  about: 'Tiles with eight-pointed stars that fit together without a gap, as on the walls of many mosques. There are several here in Grønland. The buttons are single stars from the same wall.',
  band: svg(144, 72, `<rect width="144" height="72" fill="#f4ecd8"/>${times(2, (i) => { const x = 36 + i * 72, [a, b] = i ? ['#b4442c', '#e0a63c'] : ['#0f7f88', '#1f4d9a']; return `<path d="${star(x, 36, 35)}" fill="${a}"/><path d="${star(x, 36, 26)}" fill="#f4ecd8"/><path d="${star(x, 36, 22)}" fill="${b}"/><path d="${star(x, 36, 13)}" fill="#f4ecd8"/><path d="${star(x, 36, 8)}" fill="${a}"/>` })}<path d="${times(3, (i) => star(i * 72, 0, 20) + star(i * 72, 72, 20))}" fill="#2e7d4a"/><path d="${times(3, (i) => star(i * 72, 0, 13) + star(i * 72, 72, 13))}" fill="#e0a63c"/><path d="M0 1.5H144M0 70.5H144" stroke="#1f4d9a" stroke-width="3"/>`),
  paper: '#fdfaf0',
  pen: '#0c5f68',
  accent: '#a33a22',
  stamp: '#0f7f88',
  blank: `<path d="M10 20h28l-3 20H13zM10 26h27M12 33h24M16 20q0-12 8-12t8 12"/>`,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, (i) => { const c = ['#0f7f88', '#1f4d9a', '#b4442c', '#2e7d4a'][i]; return `<path d="${star(23, 23, 23)}" fill="${c}"/><path d="${star(23, 23, 20)}" fill="#f7e9c0"/><path d="${star(23, 23, 18.3)}" fill="${c}"/>` })}
  & .needle { height: 29px; }
  ${book('#0c4a52', `padding: 0 20px; clip-path: polygon(0 50%, 12px 12px, 12px 0, calc(100% - 12px) 0, calc(100% - 12px) 12px, 100% 50%, calc(100% - 12px) calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 12px calc(100% - 12px)); background: ${svg(16, 8, '<rect width="16" height="8" fill="#0f7f88"/><path d="M4 0L8 4L4 8L0 4z" fill="#f7e9c0"/><path d="M12 0L16 4L12 8L8 4z" fill="#e0a63c"/>')} 0 0 / 16px 8px repeat-x, ${svg(16, 8, '<rect width="16" height="8" fill="#0f7f88"/><path d="M4 0L8 4L4 8L0 4z" fill="#f7e9c0"/><path d="M12 0L16 4L12 8L8 4z" fill="#e0a63c"/>')} 0 100% / 16px 8px repeat-x, #fbf4e0;`)}`,
}))
