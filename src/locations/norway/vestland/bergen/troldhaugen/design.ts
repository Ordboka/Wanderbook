import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// Grieg lived here: his sheet music, and the grand piano. The notes are the start of “Morning Mood”.
const MORNING = [4, 2, 1, 0, 1, 2, 4, 2, 1, 0, 1, 2, 1, 2] // steps above the first line of the staff

export default defineDesign(() => ({
  about: 'Edvard Grieg lived here, and these are the first notes of his “Morning Mood”. You can play them if you have a piano. The buttons are black and shiny like a grand piano, and the Wanderbook has the keys.',
  band: svg(300, 72, `<rect width="300" height="72" fill="#f6ead0"/><path d="${times(5, (i) => `M0 ${18 + i * 9}h300`)}M4 18v36M131 18v36" stroke="#5a4a38" stroke-width="1.1"/><path d="M299 18v36" stroke="#5a4a38" stroke-width="1.1"/>
    ${MORNING.map((n, i) => { const x = 22 + i * 19 + (i > 5 ? 9 : 0), y = 54 - n * 4.5; return `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="4" transform="rotate(-22 ${x} ${y})" fill="#231c18"/><path d="M${x + 5} ${y - 1}V${y - 27}" stroke="#231c18" stroke-width="1.7"/>` }).join('')}
    ${[[0, 2, 0], [3, 5, 0], [6, 8, 0], [9, 13, 0], [10, 13, 7]].map(([a, b, down]) => { const at = (i: number) => 27 + i * 19 + (i > 5 ? 9 : 0), top = (i: number) => 54 - MORNING[i] * 4.5 - 27; return `<path transform="translate(0 ${down})" d="M${at(a)} ${top(a)}L${at(b)} ${top(b)}v4.5L${at(a)} ${top(a) + 4.5}z" fill="#231c18"/>` }).join('')}`),
  paper: '#fffaf0',
  pen: '#231c18',
  accent: '#8c2f23',
  stamp: '#4d7a5a',
  blank: `<path d="M8 16h32v18H8zM8 26h32M13 26v8M18 26v8M23 26v8M28 26v8M33 26v8M11 34v8M37 34v8"/>`,
  face: 'IM Fell English',
  weight: 400,
  size: '27px',
  north: '#f0c35a',
  south: '#fff8e4',
  css: `
  & .round { color: #f3d58a; border-radius: 50%; background: radial-gradient(90% 60% at 40% 14%, #ffffff66, #fff0 60%), #17130f; box-shadow: inset 0 0 0 2px #17130f, inset 0 0 0 3px #c79a45; }
  & .book { color: #f3d58a; border-radius: 5px; padding: 0 58px 0 15px; background: linear-gradient(90deg, #0000 8px, #17130f 8px 14px, #0000 14px 18px, #17130f 18px 24px, #0000 24px 28px, #17130f 28px 34px, #0000 34px) 100% 0 / 42px 62% no-repeat, repeating-linear-gradient(90deg, #fffdf4 0 9.5px, #6b5f50 9.5px 10.5px) 100% 0 / 42px 100% no-repeat, linear-gradient(#ffffff45, #fff0 45%), #17130f; box-shadow: inset 0 0 0 1.5px #17130f; & span:not(.icon) { color: #fff8e4; } }
  @media (max-width: 700px) { & .book { padding-right: 50px; } }`,
}))
