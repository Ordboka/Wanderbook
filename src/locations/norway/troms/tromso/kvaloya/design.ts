import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The island that wanted to be without time, and hung its watches on the bridge.
const watch = (x: number, y: number, c: string, r: number) => `<g transform="rotate(${r} ${x} ${y - 14})"><path d="M${x - 3} ${y - 15}h6v30h-6z" fill="${c}"/><circle cx="${x}" cy="${y}" r="7.5" fill="#fff" stroke="#c9a23a" stroke-width="2"/><path d="M${x} ${y - 4}V${y}L${x + 3} ${y + 2}" fill="none" stroke="#22303a" stroke-width="1.3"/></g>`
export default defineDesign(() => ({
  about: 'In 2019 the people of Sommarøy said that they wanted to abolish time, and hung their watches on the bridge. It was a stunt, but a lovely one. The buttons are the watches.',
  band: svg(280, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#f7a65a"/><stop offset="1" stop-color="#fff0c4"/></linearGradient></defs><rect width="280" height="72" fill="url(#s)"/><circle cx="222" cy="24" r="10" fill="#fffbe0"/><path d="M0 50L18 26L34 38L58 14L80 40L104 28L130 44L280 48V54H0z" fill="#5f7a90"/><path d="M280 50L262 30L244 44L236 50z" fill="#5f7a90"/><path d="M0 48H280V64H0z" fill="#35b0b5"/><path d="M0 57q14 -5 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0V72H0z" fill="#fbf3dc"/><path d="M0 57q14 -5 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0" fill="none" stroke="#fff" stroke-width="3"/><path d="M0 7H280" stroke="#47535c" stroke-width="3"/><path d="${times(8, (i) => `M${i * 35 + 2} 7V0`)}" stroke="#47535c" stroke-width="3"/>${times(7, (i) => watch(20 + i * 40, 24 + (i % 2) * 3, ['#8a4a26', '#1f5f7a', '#b3302a', '#2b3742', '#3f7a4c', '#c98a2e', '#6b3a6b'][i], [-5, 4, -3, 6, -4, 3, -6][i]))}`),
  paper: 'linear-gradient(#fffdf6, #eef9f8)',
  pen: '#17626a',
  accent: '#a8441a',
  stamp: '#1f7f88',
  blank: `<circle cx="24" cy="24" r="17"/><path d="M24 7v3M24 38v3M7 24h3M38 24h3"/>`,
  north: '#c4361e',
  south: '#22303a',
  css: `
  ${buttons(46, 54, 0, (i) => `<path d="M12 12L14 0H32L34 12zM12 42L14 54H32L34 42z" fill="${['#8a4a26', '#1f5f7a', '#2b3742', '#a8332a'][i]}"/><path d="M15 3H31M15 51H31" stroke="#fff8" stroke-dasharray="2 1.5"/><path d="M42 24h4v6h-4z" fill="#b98a26"/><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#d3a53a"/><stop offset="1" stop-color="#8f6612"/></linearGradient></defs><circle cx="23" cy="27" r="20.5" fill="url(#g)"/><circle cx="23" cy="27" r="17.3" fill="#fffef8"/><path d="${times(12, (k) => { const a = k * Math.PI / 6, r = k % 3 ? 15.5 : 14.5; return `M${(23 + r * Math.cos(a)).toFixed(1)} ${(27 + r * Math.sin(a)).toFixed(1)}L${(23 + 16.7 * Math.cos(a)).toFixed(1)} ${(27 + 16.7 * Math.sin(a)).toFixed(1)}` })}" stroke="#5b6770" stroke-width="1.3"/>`)}
  & .round { color: #22303a; } & .round .icon { width: 20px; height: 20px; } & .needle { height: 27px; width: 10px; }
  ${book('#fff', `border-radius: 5px 23px 23px 5px; background: radial-gradient(circle 1.8px at 50% 50%, #3a1c0c 90%, #0000) calc(100% - 6px) 50% / 11px 11px repeat-y, repeating-linear-gradient(90deg, #f0d9b0 0 4px, #0000 4px 7px) 8px 4px / calc(100% - 22px) 1.3px no-repeat, repeating-linear-gradient(90deg, #f0d9b0 0 4px, #0000 4px 7px) 8px calc(100% - 4px) / calc(100% - 22px) 1.3px no-repeat, linear-gradient(#9a5a32, #6b3517); padding-right: 22px;`)}`,
}))
