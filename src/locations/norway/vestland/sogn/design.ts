import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// The fjord, one mountain behind the other, and the ferry across.
const fall = (x: number, y: number, to: number) => `<path d="M${x} ${y}q-2 6 1 ${(to - y) / 2}t-1 ${(to - y) / 2}" fill="none" stroke="#fff" stroke-width="2"/>`

export default defineDesign(() => ({
  about: 'The Sognefjord, one mountain behind the other, with a stave church and the ferry that takes you across. The buttons are the view from a round window on board.',
  band: svg(320, 72, `<defs><linearGradient id="k" x2="0" y2="1"><stop stop-color="#a9d3e6"/><stop offset="1" stop-color="#eef8f6"/></linearGradient><linearGradient id="v" x2="0" y2="1"><stop stop-color="#2f7f8c"/><stop offset="1" stop-color="#174f63"/></linearGradient></defs><rect width="320" height="72" fill="url(#k)"/>
    <path d="M0 34l28-16 22 9 30-19 26 17 24-8 34 14 30-22 28 15 26-12 34 17 20-9 18 14V60H0z" fill="#8fb9cb"/><path d="M72 13l8-5 11 7-7 2-5-2-4 4zM186 14l8-5 10 5-6 3-4-2-3 3zM240 15l8-3 8 4-7 2z" fill="#fff"/>
    <path d="M0 46l20-22 24 12 22 15 24 4 22-20 20-9 30 24 26 5 18-19 26-8 24 17 20 8 24-22 20 15V60H0z" fill="#5b93a3"/>
    <path d="M0 60V30l22 8 26 22zM98 60l28-26 16-4 22 14 14 16zM214 60l24-24 20 2 26 22zM292 60l28-30v30z" fill="#33695f"/>${fall(130, 34, 58)}${fall(244, 37, 58)}
    <rect y="57" width="320" height="15" fill="url(#v)"/><path d="${times(16, (i) => `M${(i * 67) % 310} ${61 + (i % 3) * 4}h${7 + (i % 4) * 3}`)}" stroke="#a5dbdc" stroke-opacity=".6"/>
    <g transform="translate(180 49)"><path d="M0 7h31l-4 6H4z" fill="#1d2f4d"/><path d="M4 2h22v5H4z" fill="#fff"/><path d="M10-2h9v4h-9z" fill="#fff"/><path d="M6 3.5h18" stroke="#1d2f4d" stroke-width="1.4" stroke-dasharray="2 1.5"/><path d="M12-6h4v4h-4z" fill="#c8302c"/></g>
    <g transform="translate(62 41)" fill="#4a2c17"><path d="M0 17V11l7-5 7 5v6zM2 7l5-5 5 5zM5 2l2-5 2 5z"/><path d="M7-6v4" stroke="#4a2c17"/></g>`),
  paper: 'linear-gradient(#f2f9f9, #fff)',
  pen: '#1d4f5e',
  accent: '#1f6f63',
  stamp: '#2f7f8c',
  blank: `<path d="M9 26h30v14H9zM6 26L24 14l18 12M15 20v-5l9-7 9 7v5M24 8V4M20 40v-9h8v9"/>`,
  north: '#ff7d62',
  south: '#fff',
  css: `
  & .round { color: #fff; border-radius: 50%; background: ${svg(46, 46, '<path d="M0 0h46v46H0z" fill="#8cc0d6"/><path d="M0 22L11 9l8 8L31 4l15 17v25H0z" fill="#4d8799"/><path d="M0 31l12-9 11 8 12-11 11 9v18H0z" fill="#2c6158"/><path d="M0 35h46v11H0z" fill="#1c5a6c"/>')} center / 100%; box-shadow: inset 0 0 0 2.5px #fff, inset 0 0 0 20px #123c4a55; & .icon { filter: drop-shadow(0 0 2px #0b3340) drop-shadow(0 1px 1px #0b3340); } }
  & .book { color: #1d2f4d; height: 44px; border-radius: 0; padding: 0 26px 0 22px; background: linear-gradient(#fff 76%, #c8302c 76% 82%, #1d2f4d 82%); clip-path: polygon(0 0, 100% 0, calc(100% - 13px) 100%, 13px 100%); & span:not(.icon) { color: #1d2f4d; } }`,
}))
