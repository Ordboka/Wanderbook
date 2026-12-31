import { defineDesign } from '@/core/types'
import { svg, grid, times, rose } from '@/ui/patterns'

// Hardanger embroidery, white on the red of the bodice.
export default defineDesign(() => ({
  about: 'Hardanger embroidery: small stitches and stars on white linen, as on the apron and the shirt of the costume. The red behind it is the bodice, as you wear it to a party. The buttons are pieces of the linen.',
  band: svg(96, 72, (() => { const c = 4, cells = grid(24, 18, (x, y) => { const dx = x - 8, dy = y - 8, d = Math.abs(x - 19.5) + Math.abs(y - 8); if (y === 17) return x % 6 === 2 || x % 6 === 3 ? 'r' : '.'; if (y === 16) return x % 6 > 0 && x % 6 < 5 ? 'r' : '.'; if (y === 15) return 'r'; if (rose(dx, dy)) return 's'; if (d <= 3) return 'o'; return y === 0 ? 'r' : '.' }); let o = '', s = '', r = ''; cells.forEach((row, y) => [...row].forEach((t, x) => { const X = x * c, Y = y * c; if (t === 'o') o += `M${X + .7} ${Y + .7}h2.6v2.6h-2.6z`; if (t === 'r') r += `M${X} ${Y}h4v4h-4z`; if (t === 's') s += `M${X} ${Y + .8}h4M${X} ${Y + 2.1}h4M${X} ${Y + 3.4}h4` })); return `<rect width="96" height="72" fill="#98202b"/><path d="${times(24, (i) => `M${i * 4} 0v72`)}${times(18, (i) => `M0 ${i * 4}h96`)}" stroke="#7d1620" stroke-width=".7"/><path d="${r}" fill="#fbf6ea"/><path d="${o}" fill="#f3d9a4"/><path d="${s}" stroke="#d9c6bd" stroke-width="1.5"/><path d="${s}" stroke="#fff" stroke-width="1.05"/>` })()),
  paper: '#fffdf9',
  pen: '#8e1a26',
  accent: '#a3202c',
  stamp: '#2f7d4c',
  blank: `<path d="M10 42V22L24 8l14 14v20zM10 27h28M10 34h28M24 8v34M7 42h34"/>`,
  css: `
  & .round, & .book { color: #a3202c; border-radius: 5px; border: 3px solid #fff; outline: 2px dotted #a3202c; outline-offset: -5px; background: linear-gradient(90deg, #d8cdb9 1px, #0000 1px) 0 0 / 4px 4px, linear-gradient(#d8cdb9 1px, #0000 1px) 0 0 / 4px 4px, #f7f2e8; }
  & .round:has(.needle) { border-radius: 50%; } & .book { padding: 0 15px 0 13px; } --south: #6d6455;`,
}))
