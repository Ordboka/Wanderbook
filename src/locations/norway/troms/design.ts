import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// The northern lights.
export default defineDesign(() => ({
  about: 'The northern lights over the mountains. They come when wind from the sun meets the air high above us, and the green is oxygen. The buttons are filled with the same light.',
  band: svg(360, 72, `<defs><linearGradient id="n" x2="0" y2="1"><stop stop-color="#081634"/><stop offset="1" stop-color="#1d4a6b"/></linearGradient><linearGradient id="u" x2="0" y2="1"><stop stop-color="#b26bff" stop-opacity="0"/><stop offset=".35" stop-color="#8f7bff" stop-opacity=".55"/><stop offset=".72" stop-color="#4dffb0" stop-opacity=".95"/><stop offset="1" stop-color="#4dffb0" stop-opacity="0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="1.7 .8"/></filter></defs><rect width="360" height="72" fill="url(#n)"/><g fill="#fff">${times(34, (i) => `<circle cx="${(i * 97) % 360}" cy="${(i * 31) % 46}" r="${i % 3 ? .7 : 1.1}"/>`)}</g><g filter="url(#b)">${times(90, (i) => { const x = i * 4, t = x / 360 * Math.PI * 2, y = 8 + 7 * Math.sin(t * 2 + .6), h = 34 + 9 * Math.sin(t * 5) + (i % 3) * 3; return `<rect x="${x}" y="${(y - 6).toFixed(1)}" width="4.5" height="${h.toFixed(1)}" fill="url(#u)" opacity="${(.55 + .4 * Math.sin(t * 7 + i % 2)).toFixed(2)}"/>` })}</g><path d="M0 72V56l26-20 16 12 24-26 27 31 21-13 27 17 30-30 22 20 14-9 32 24 25-31 24 21 20-14 26 20 26-2V72z" fill="#0c1d38"/><path d="M66 22l10 12-5-1-4 6-5-7-5 2zM171 27l9 9-6 0-4 5-4-5-5 2zM264 31l8 8-5 0-4 5-3-5-5 1z" fill="#d9f5ff"/>`),
  paper: 'linear-gradient(#f1f8fb, #fff)',
  pen: '#0f3a5c',
  accent: '#0d6f63',
  stamp: '#1f5f8a',
  blank: `<path d="M14 44Q18 24 24 6M34 44Q29 26 24 6M9 30h30M12 20h24M4 44h40"/>`,
  north: '#6dffbf',
  south: '#c9b8ff',
  css: `
  & .round, & .book { color: #dffff1; background: radial-gradient(120% 60% at 30% 18%, #4dffb0b0, #0000 70%), radial-gradient(90% 60% at 85% 30%, #a06bffa0, #0000 70%), linear-gradient(#0b1c40, #143a5c); box-shadow: inset 0 0 0 1.5px #9dffd8a0, 0 0 9px #4dffb060; }
  & .round { border-radius: 50%; } & .book { border-radius: 23px; & span:not(.icon) { color: #dffff1; } } & .round:nth-child(even) { background: radial-gradient(120% 60% at 70% 15%, #a06bffc0, #0000 70%), radial-gradient(90% 60% at 15% 40%, #4dffb0b0, #0000 70%), linear-gradient(#0b1c40, #143a5c); }`,
}))
