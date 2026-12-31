import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Midsummer, which the hill is named after: wreaths of wild flowers, and the crooked wooden houses below the park.
const PETALS = ['#ffffff', '#5b7fd6', '#f0b52e', '#e0567a']
const flower = (x: number, y: number, r: number, c: string) => `${times(5, (k) => `<circle cx="${(x + r * 0.62 * Math.cos(k * 1.257 + x)).toFixed(1)}" cy="${(y + r * 0.62 * Math.sin(k * 1.257 + x)).toFixed(1)}" r="${(r * 0.5).toFixed(1)}" fill="${c}"/>`)}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="${c === '#f0b52e' ? '#8a4f14' : '#f7c93e'}"/>`
export default defineDesign(() => ({
  about: 'The name means Midsummer Hill, so there are garlands of wild flowers over the crooked wooden houses. The buttons are wreaths, the kind you wear on your head on Midsummer Eve.',
  band: svg(288, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#9cc7e0"/><stop offset="1" stop-color="#fdeccb"/></linearGradient></defs><rect width="288" height="72" fill="url(#s)"/><path d="M0 58Q70 50 104 40T190 40Q226 52 288 58V72H0z" fill="#7fae58"/>${[92, 108, 178, 194].map((x, i) => `<path d="M${x - 1} 48h2.4V34h-2.4z" fill="#6b4a30"/><circle cx="${x}" cy="${29 + (i % 2) * 2}" r="9" fill="${i % 2 ? '#5b9148' : '#6da552'}"/>`).join('')}<path d="M134 42V20H154V42z" fill="#c9694a"/><path d="M132 21V14h4v3h4v-3h4v3h4v-3h4v3h4v4z" fill="#a84f36"/><path d="M141 42v-7a3 3 0 0 1 6 0v7zM138 25h4v5h-4zM146 25h4v5h-4z" fill="#ffe9b0"/>${times(8, (i) => { const x = i < 4 ? 1 + i * 21 : 205 + (i - 4) * 21, y = 45 + ((i * 2) % 3) * 2; return `<g transform="rotate(${[-4, 3, -2, 5][i % 4]} ${x + 8} 66)"><path d="M${x} 70V${y}H${x + 17}V70z" fill="${['#f3ead2', '#c4583a', '#e0b04a', '#8fb0b8'][(i * 3) % 4]}"/><path d="M${x - 2} ${y + 1}L${x + 8.5} ${y - 9}L${x + 19} ${y + 1}z" fill="#8f3f2c"/><path d="M${x + 3} ${y + 5}h4v5h-4zM${x + 10} ${y + 5}h4v5h-4z" fill="#fff" stroke="#4a5a62" stroke-width=".8"/></g>` })}<path d="M0 72V67Q72 63 144 67T288 67V72z" fill="#5b9148"/><path d="M0 4Q36 15 72 4T144 4T216 4T288 4" fill="none" stroke="#4f8a45" stroke-width="3.4"/>${times(24, (i) => { const t = (i % 6 + 0.5) / 6; return flower(i * 12 + 6, 4 + 22 * t * (1 - t), 4.6, PETALS[i % 4]) })}`),
  paper: 'linear-gradient(#fffefa, #f6f8ea)',
  pen: '#3a5f2c',
  accent: '#a83255',
  stamp: '#4f7f45',
  blank: `<path d="M8 40h32M12 40l24-8M36 40l-24-8M24 36v-6M8 44h32M17 32l7-4 7 4"/>`,
  north: '#d0365a',
  south: '#3a5f2c',
  css: `
  ${buttons(46, 46, 0, (i) => `<circle cx="23" cy="23" r="15.5" fill="#fffdf2"/><circle cx="23" cy="23" r="17.6" fill="none" stroke="#4f8a45" stroke-width="5"/>${times(16, (k) => { const a = k * 0.3927 + 0.2; return `<ellipse cx="${(23 + 19 * Math.cos(a)).toFixed(1)}" cy="${(23 + 19 * Math.sin(a)).toFixed(1)}" rx="3.8" ry="1.7" transform="rotate(${Math.round(a * 57.3 + (k % 2 ? 40 : -40))} ${(23 + 19 * Math.cos(a)).toFixed(1)} ${(23 + 19 * Math.sin(a)).toFixed(1)})" fill="${k % 2 ? '#6da552' : '#3f7a3c'}"/>` })}${times(8, (k) => { const a = k * 0.7854 + i * 0.3; return flower(23 + 18.2 * Math.cos(a), 23 + 18.2 * Math.sin(a), k % 2 ? 3.6 : 4.7, PETALS[(k + i) % 4]) })}`)}
  & .round { color: #2f4f26; } & .round .icon { width: 20px; height: 20px; } & .needle { height: 26px; width: 11px; }
  ${book('#2f4f26', `height: 50px; padding-top: 6px; background: ${svg(15, 50, '<path d="M.8 50V7L7.5 1L14.2 7V50z" fill="#fffdf6" stroke="#e3e7da" stroke-width="1"/>')} 0 0 / 15px 100% round no-repeat, linear-gradient(#0000 9px, #eef0e6 9px calc(100% - 3px), #0000 0);`)}`,
}))
