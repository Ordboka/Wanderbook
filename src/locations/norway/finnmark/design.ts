import { defineDesign } from '@/core/types'
import { svg, grid } from '@/ui/patterns'

// A woven band. The pattern is made up: the real Sámi ones belong to families and places.
export default defineDesign(() => ({
  about: 'A woven band, as a greeting to Sámi craft. The pattern is made up for this page, because the real ones belong to families and places and are not ours to borrow. The buttons are meant to look like reindeer antler.',
  band: svg(64, 72, (() => { const C: Record<string, string> = { r: '#c01f2e', b: '#1b4a9c', y: '#f3c02c', g: '#1f8a4c', w: '#fbf6e8' }, rows = grid(16, 18, (x, y) => { const d = Math.abs(x - 7.5) + Math.abs(y - 8.5), e = Math.abs(((x + 8) % 16) - 7.5) + Math.abs(y - 8.5); return y === 0 || y === 17 ? 'b' : y === 1 || y === 16 ? 'y' : y === 2 || y === 15 ? (x % 4 < 2 ? 'g' : 'r') : d <= 1 ? 'w' : d <= 2 ? 'b' : d <= 4 ? 'y' : d <= 5 ? 'b' : e <= 1 ? 'w' : e <= 2 ? 'g' : 'r' }); return `<rect width="64" height="72" fill="#5d0d15"/>` + rows.map((r, y) => [...r].map((c, x) => `<rect x="${x * 4 + .25}" y="${y * 4 + .3}" width="3.5" height="3.4" rx="1.1" fill="${C[c]}"/>`).join('')).join('') })()),
  paper: '#fdfaf2',
  pen: '#1b4a9c',
  accent: '#b01c2a',
  stamp: '#1b4a9c',
  blank: `<path d="M8 40L24 8l16 32zM20 40l4-10 4 10M20 12L17 6M28 12l3-6"/>`,
  north: '#c01f2e',
  south: '#1b4a9c',
  css: `
  & .round { color: #4a3524; border-radius: 46% 54% 50% 50% / 52% 50% 50% 48%; background: radial-gradient(circle, #0000 0 17px, #6b4d3390 17.5px 18.5px, #0000 19px), radial-gradient(circle at 45% 40%, #fffaf0, #eadcc2 65%, #b99c76); box-shadow: inset 0 0 0 1px #8a6c49, inset 0 -3px 4px #6b4d3350; }
  & .book { color: #fff; border-radius: 4px; padding: 0 16px; background: linear-gradient(#f3c02c 0 3px, #1f8a4c 3px 6px, #0000 6px calc(100% - 6px), #1f8a4c calc(100% - 6px) calc(100% - 3px), #f3c02c 0), #1b4a9c; & span:not(.icon) { color: #fff; } }`,
}))
