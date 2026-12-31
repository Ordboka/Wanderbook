import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// The white towns by the sea in the south: painted boards, red tiles, roses on the fence.
const house = (x: number, w: number, top: number) => `<path d="M${x} 62V${top + 13}h${w}V62z" fill="#fff"/><path d="${times(6, (i) => `M${x} ${top + 18 + i * 5}h${w}`)}" stroke="#d5dfe6" stroke-width=".8"/><path d="M${x - 3} ${top + 14}l5-14h${w - 4}l5 14z" fill="#cf5a35"/><path d="${times(5, (i) => `M${x + 3 + (i * (w - 6)) / 4} ${top + 1}v12`)}" stroke="#a63f20" stroke-width=".9"/>${[0.16, 0.62].map((f) => `<path d="M${x + w * f} ${top + 20}h8v10h-8z" fill="#7fb4d0" stroke="#4c7f9c" stroke-width="1.2"/><path d="M${x + w * f + 4} ${top + 20}v10m-4-5h8" stroke="#fff"/>`).join('')}`

export default defineDesign(() => ({
  about: 'The white wooden towns by the sea in the south, with red tiles on the roofs and roses along the fence. The buttons are painted white boards, like the walls.',
  band: svg(272, 72, `<rect width="272" height="72" fill="#8fcbe8"/><path d="M0 46h272v26H0z" fill="#2f86b5"/><path d="${times(14, (i) => `M${(i * 61) % 262} ${49 + (i % 3) * 4}h9`)}" stroke="#bfe4f3"/>
    <path d="M120 58q8-9 20-7t18-4 20 4 22 7v14h-80z" fill="#c9a58d"/><g transform="translate(152 10)"><path d="M0 38L2 9h8l2 29z" fill="#fff"/><path d="M1 24h10l.6 7H.5z" fill="#c8302c"/><path d="M1 3h10v6H1z" fill="#ffe08a" stroke="#c8302c"/><path d="M0 3l6-5 6 5z" fill="#c8302c"/></g>
    <path d="M226 46l1-32 15 30zM224 46V18l-11 26z" fill="#fff"/><path d="M208 46h38l-6 6h-26z" fill="#8a4a22"/>
    ${house(8, 38, 14)}${house(56, 34, 20)}${house(96, 30, 16)}
    <path d="M0 64h272M0 58h132M186 58h86" stroke="#fff" stroke-width="2.4"/><path d="${times(34, (i) => `M${4 + i * 8} 72V54`)}" stroke="#fff" stroke-width="4"/>
    <g>${times(17, (i) => `<circle cx="${(i * 47) % 270}" cy="${61 + ((i * 5) % 8)}" r="4.5" fill="#3f8a4a"/><circle cx="${((i * 47) % 270) + 2}" cy="${60 + ((i * 5) % 8)}" r="2.7" fill="${i % 3 ? '#e2476b' : '#ffb3c4'}"/>`)}</g>`),
  paper: '#fcfeff',
  pen: '#205a80',
  accent: '#c0452a',
  stamp: '#2f86b5',
  blank: `<path d="M10 24h28l-3 10H14zM24 24V6M24 8q12 4 12 13H24M22 11Q12 14 12 21h10M8 40q4-3 8 0t8 0 8 0 8 0"/>`,
  north: '#d3392c',
  south: '#205a80',
  css: `
  & .round, & .book { color: #205a80; background: repeating-linear-gradient(#0000 0 7px, #c3d3dd 7px 8px), #fff; box-shadow: inset 0 0 0 2.5px #fff, inset 0 0 0 4px #7fb4d0; border-radius: 5px; }
  & .round:has(.needle) { border-radius: 50%; background: radial-gradient(circle, #fff 0 15px, #0000 15.5px), repeating-conic-gradient(from 22deg, #d3392c 0 45deg, #fff 45deg 90deg); box-shadow: inset 0 0 0 1px #b52c21, inset 0 -2px 4px #0003; } & .needle { height: 28px; width: 11px; }
  & .book { padding: 0 17px 0 14px; } & .book::before { content: ''; position: absolute; left: -3px; right: -3px; top: -6px; height: 10px; background: radial-gradient(circle at 5px 2px, #cf5a35 0 5px, #a63f20 5.5px 6px, #0000 6.5px) 0 0 / 10px 10px; border-radius: 3px 3px 0 0; }`,
}))
