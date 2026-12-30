import { defineDesign } from '@/core/types'
import { svg, times } from '@/ui/patterns'

// Rose painting.
export default defineDesign(() => ({
  about: 'Rose painting, “rosemaling”: flowers and long curls that people painted on cupboards, chests and walls in the 1700s and 1800s. The buttons are painted plates.',
  band: svg(200, 72, (() => { const petal = (x: number, y: number, l: number, w: number, a: number, c: string) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${l * .3} ${-w} ${l * .85} ${-w} ${l} 0C${l * .85} ${w} ${l * .3} ${w} 0 0z" fill="${c}"/>`, flower = (x: number, y: number, r: number, c1: string, c2: string) => times(8, (i) => petal(x, y, r, r * .3, i * 45, i % 2 ? c2 : c1)) + times(8, (i) => petal(x, y, r * .62, r * .13, i * 45, '#fff5dc')) + `<circle cx="${x}" cy="${y}" r="${r * .24}" fill="#e8b23a"/>`, c = (d: string, w: number, a: string, b: string) => `<path d="${d}" fill="none" stroke="${a}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${b}" stroke-width="${w * .42}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff5dc" stroke-width="1" stroke-linecap="round" transform="translate(0 -${w * .36})"/>`; const half = c('M100 40C122 64 160 62 162 38C163 20 142 16 138 30C136 38 146 42 149 36', 8, '#2f6f8f', '#8cc3cf') + c('M160 50C176 60 190 52 200 36', 6, '#d8952b', '#f6d27a') + [[122, 54, 17, 55], [134, 58, 16, 80], [150, 57, 14, 60], [164, 34, 16, -40], [160, 24, 15, -75], [146, 17, 13, -110], [126, 48, 15, -70], [178, 54, 13, 60], [186, 47, 13, -60]].map(([x, y, l, a], i) => petal(x, y, l, 4, a, ['#e8b23a', '#5fa36b', '#f3e3bd'][i % 3])).join(''); return `<rect width="200" height="72" fill="#7a1c1a"/>${half}<g transform="matrix(-1 0 0 1 200 0)">${half}</g>${flower(100, 36, 25, '#2f6f8f', '#e8b23a')}<g>${flower(0, 36, 17, '#f3e3bd', '#5fa36b')}${flower(200, 36, 17, '#f3e3bd', '#5fa36b')}</g><path d="M0 2.5h200M0 69.5h200" stroke="#e8b23a" stroke-width="3"/>` })()),
  paper: '#fdf6e4',
  pen: '#7a1c1a',
  accent: '#8d2320',
  stamp: '#2f6f8f',
  blank: `<path d="M24 40q-9 0-9-8 0-4 3-6-2-2-2-5 0-6 8-6t8 6q0 3-2 5 3 2 3 6 0 8-9 8zM22 15V4h4v11M20 6h-3M28 6h3M20 30h8"/>`,
  face: 'Berkshire Swash',
  weight: 400,
  size: '24px',
  north: '#ffcf57',
  south: '#f3e3bd',
  css: `
  & .round { color: #fff5dc; border-radius: 50%; background: radial-gradient(circle, #7a1c1a 0 15px, #e8b23a 15.5px 17px, #1f5266 17.5px); box-shadow: inset 0 0 0 2px #e8b23a, inset 0 -3px 4px #0005; } & .round:nth-child(even) { background: radial-gradient(circle, #1f5266 0 15px, #e8b23a 15.5px 17px, #7a1c1a 17.5px); }
  & .book { color: #fff5dc; border-radius: 22px; padding: 0 20px; background: #7a1c1a; box-shadow: inset 0 0 0 2px #e8b23a, inset 0 0 0 5px #1f5266, inset 0 0 0 6.5px #e8b23a; & span:not(.icon) { color: #fff5dc; } }`,
}))
