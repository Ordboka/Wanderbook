import { defineDesign } from '@/core/types'
import { svg, noise } from '@/ui/patterns'

// The book in a mountain hut, and elk burnt into wood.
export default defineDesign(() => ({
  about: 'Elk, spruce and mountains burnt into a board, like the signs and souvenirs of the mountain huts. The buttons are slices of a tree trunk, and the Wanderbook is a signpost.',
  band: svg(320, 72, `${noise(320, 72, '#c8965a', '#8a5a2c', '.006 .16', 3)}<g fill="#4a2a12">${[[8, 1], [30, .72], [118, .8], [140, 1.05], [164, .66], [262, .9], [286, .7], [304, .95]].map(([x, s]) => `<path transform="translate(${x} ${62}) scale(${s})" d="M0-52l8 15h-4l8 13h-5l10 15H2V0h-4v-9h-15l10-15h-5l8-13h-4z"/>`).join('')}<path d="M182 62l22-34 9 11 14-22 15 23 7-7 15 29z" opacity=".55"/><path d="M227 17l8 12-5-2-4 5-4-4-4 3zM204 28l6 7-4 0-3 3-4-1z" fill="#f3dfbd"/><path transform="translate(56 21)" d="M2 14q3-6 12-6h9l6-6q3-2 6 0l7 5q1 3-2 3l-6-1-4 9-2 6 1 17h-3l-2-14-8-1-6 1-1 14H6l1-15-3-4zM33 1q-4-7-10-6 1 5 6 6zM35 1q2-8 9-8 0 5-6 8z"/></g><path d="M0 64h320" stroke="#4a2a12" stroke-width="2"/>`),
  paper: 'repeating-linear-gradient(#0000 0 23px, #a9c3d880 23px 24px) local, #fdf9ea',
  pen: '#1f3d7a',
  accent: '#a8261d',
  stamp: '#1c5a3a',
  blank: `<path d="M6 40V25h8v15M14 25l10-9 10 9M34 25h8v15M4 40h40M18 40v-9h12v9"/>`,
  face: 'Kalam',
  north: '#b3271e',
  south: '#43260f',
  css: `
  & .round { color: #43260f; border-radius: 50%; border: 3.5px solid #5a3a21; box-shadow: inset 0 0 0 1.5px #f0d3a3; background: radial-gradient(circle at 46% 54%, #a8743f 0 1.5px, #0000 2px), repeating-radial-gradient(circle at 46% 54%, #ecc994 0 2.6px, #d6a768 3.6px 4.2px); }
  & .book { color: #43260f; border-radius: 0; padding: 0 42px 0 15px; background: linear-gradient(90deg, #0000 calc(100% - 31px), #b3271e 0), linear-gradient(#fff5, #0000 14%, #0000 82%, #0003), ${svg(400, 100, noise(400, 100, '#d9ab72', '#a8743f', '.006 .16', 3))}; clip-path: polygon(3px 0, calc(100% - 22px) 0, 100% 50%, calc(100% - 22px) 100%, 3px 100%, 0 70%, 4px 45%, 0 20%); & span:not(.icon) { color: #43260f; } }`,
}))
