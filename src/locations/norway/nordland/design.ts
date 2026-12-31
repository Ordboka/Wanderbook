import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// Stockfish on the racks, and glass floats from the nets.
export default defineDesign(() => ({
  about: 'Stockfish: cod hung on racks to dry in the wind and the cold, without salt. The buttons are glass floats, the green and blue balls that used to hold up the fishing nets.',
  band: svg(176, 72, `<defs><linearGradient id="m" x2="0" y2="1"><stop stop-color="#4d7da3"/><stop offset=".45" stop-color="#f2b36b"/><stop offset=".74" stop-color="#ffdf9a"/><stop offset=".75" stop-color="#d98d5a"/><stop offset="1" stop-color="#3f6e8c"/></linearGradient></defs><rect width="176" height="72" fill="url(#m)"/><circle cx="88" cy="46" r="15" fill="#fff6d8"/><path d="M0 54l14-22 9 11 13-25 16 27 8-9 10 18zM176 54l-10-20-9 8-13-26-15 24-8-6-15 20z" fill="#40526f"/><path d="M0 54h176" stroke="#ffe6b0"/><path d="M76 58h24M80 63h16M84 67h8" stroke="#fff0c0" stroke-width="2"/><path d="M0 7h176" stroke="#4b2e1f" stroke-width="5"/><path d="M0 5.5h176" stroke="#8d6242" stroke-width="1.5"/><g fill="#5c4436" stroke="#33231a" stroke-width=".8">${times(8, (i) => `<path transform="translate(${11 + i * 22} 6) rotate(${[2, -3, 1, 4, -2, 2, -4, 3, -1, 2, -2][i]}) scale(1 ${[1, 1.12, .95, 1.06, .92, 1, 1.1, .96, 1.05, .98, 1.08][i]})" d="M-5-2H5L2.5 6C6 14 6 30 3.5 38L0 36.5-3.5 38C-6 30-6 14-2.5 6z"/>`)}</g><path d="${times(8, (i) => `M${11 + i * 22} 14v24`)}" stroke="#c9a98c" stroke-width="1"/>`),
  paper: '#fffaf2',
  pen: '#234a68',
  accent: '#b23a24',
  stamp: '#c26a35',
  blank: `<path d="M6 26q18 8 36 0-3 12-18 12T6 26zM6 26l-2-6M42 26l2-6M24 29V6M14 9h20l2 14H12z"/>`,
  north: '#ffdf6b',
  south: '#f0fff8',
  css: `
  & .round { color: #fff; border-radius: 50%; background: radial-gradient(circle at 33% 26%, #fffd 0 3px, #fff0 8px), radial-gradient(circle at 50% 60%, #57b39a, #1f7565 70%, #0f4d45); box-shadow: inset 0 -3px 6px #a5ffdf70, 0 0 0 2.5px #c39c62, 0 0 0 3.5px #7d5c2e; margin: 0 1px; & .icon { filter: drop-shadow(0 0 2px #063a33); } } & .round:nth-child(even) { background: radial-gradient(circle at 33% 26%, #fffd 0 3px, #fff0 8px), radial-gradient(circle at 50% 60%, #5fa8d0, #23638f 70%, #123f63); }
  & .book { color: #fff; border-radius: 2px; border: 3.5px solid #fff; background: repeating-linear-gradient(90deg, #0000 0 7px, #0003 7px 8.5px), #b0301f; & span:not(.icon) { color: #fff; } }`,
}))
