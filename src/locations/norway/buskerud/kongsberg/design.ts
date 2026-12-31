import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// Silver from the mines of Kongsberg.
export default defineDesign(() => ({
  about: 'Silver, which the town was built on. The big brooches are a “sølje”, worn with the national costume, with small spoons that tinkle when you walk. The buttons are silver coins.',
  band: svg(92, 72, `<defs><radialGradient id="a" cx=".4" cy=".3"><stop stop-color="#fff"/><stop offset=".6" stop-color="#c3cbd3"/><stop offset="1" stop-color="#7f8a96"/></radialGradient><radialGradient id="g" cx=".4" cy=".3"><stop stop-color="#fff3c4"/><stop offset="1" stop-color="#c4922e"/></radialGradient></defs><rect width="92" height="72" fill="#182643"/><path d="M0 10Q23 24 46 10T92 10" fill="none" stroke="#aeb8c2" stroke-width="2" stroke-dasharray="3 2"/>${times(12, (i) => { const a = i * Math.PI / 6; return `<circle cx="${(46 + 19 * Math.cos(a)).toFixed(1)}" cy="${(29 + 19 * Math.sin(a)).toFixed(1)}" r="5" fill="url(#a)" stroke="#5d6873" stroke-width=".7"/>` })}<circle cx="46" cy="29" r="17" fill="url(#a)" stroke="#5d6873"/>${times(8, (i) => { const a = i * Math.PI / 4; return `<circle cx="${(46 + 11 * Math.cos(a)).toFixed(1)}" cy="${(29 + 11 * Math.sin(a)).toFixed(1)}" r="3.4" fill="none" stroke="#6c7783" stroke-width="1.3"/>` })}<circle cx="46" cy="29" r="5.5" fill="url(#g)"/>${[-20, -10, 0, 10, 20].map((d) => `<path d="M${46 + d} ${50 - Math.abs(d) / 4}v7" stroke="#aeb8c2"/><ellipse cx="${46 + d}" cy="${61 - Math.abs(d) / 4}" rx="3.6" ry="4.6" fill="url(#g)"/>`).join('')}<circle cx="0" cy="40" r="4" fill="url(#a)"/><circle cx="92" cy="40" r="4" fill="url(#a)"/>`),
  paper: 'linear-gradient(#f8fafc, #eef2f6)',
  pen: '#22314f',
  accent: '#345a8c',
  stamp: '#345a8c',
  blank: `<path d="M9 20h30l-4 16H13zM6 41h36M12 20v-3h24v3"/><circle cx="16" cy="38.5" r="3"/><circle cx="32" cy="38.5" r="3"/>`,
  north: '#b3262f',
  south: '#4d5966',
  css: `
  & .round { color: #2f3b49; border-radius: 50%; background: radial-gradient(circle, #0000 0 17px, #8d98a4 17.5px 18.5px, #0000 19px), repeating-conic-gradient(#8a95a1 0 3deg, #e9eef2 3deg 6deg); isolation: isolate; box-shadow: inset 0 0 0 1px #6c7783; &::before { content: ''; position: absolute; z-index: -1; inset: 3px; border-radius: 50%; background: linear-gradient(140deg, #fff, #c0c9d2 45%, #eef2f5 60%, #a3aeb9); } }
  & .book { color: #2f3b49; border-radius: 5px; background: linear-gradient(170deg, #fff, #c9d1d9 40%, #eef2f5 58%, #a9b4bf); box-shadow: inset 0 1.5px 1px #fffa, inset 0 -2px 3px #0004, inset 0 0 0 1px #7f8a96, inset 0 0 0 4px #ffffff55; & span:not(.icon) { color: #2f3b49; } }`,
}))
