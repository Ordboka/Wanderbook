import { defineDesign } from '@/core/types'
import { grid, knit, woolly } from '@/ui/patterns'

// The jumper from Setesdal, with its lice and its pewter clasp.
export default defineDesign(() => ({
  about: 'A “lusekofte”, the jumper from Setesdal: black, with small white dots that are called lice. The coloured edge is the trimming at the neck and the wrists. The buttons are knitted too, and the Wanderbook is closed with a pewter clasp.',
  band: knit(grid(12, 21, (x, y) => (y < 2 ? 'r' : y === 2 ? (x % 4 < 2 ? 'y' : 'g') : y === 3 ? 'r' : y === 5 || y === 11 ? '#' : y > 5 && y < 11 ? ((x < 6 ? (x > 0 && Math.abs(x - 3) === Math.abs(y - 8)) : Math.abs(x - 9) + Math.abs(y - 8) === 2) ? '#' : '.') : (y === 14 && x % 6 === 2) || (y === 17 && x % 6 === 5) || (y === 20 && x % 6 === 2) ? '#' : '.')), { '.': '#1f1e22', '#': '#f3efe4', r: '#b8232c', y: '#e8b23a', g: '#2f8a57' }, '#0b0b0d'),
  paper: '#faf7ef',
  pen: '#1f1e22',
  accent: '#a81f28',
  stamp: '#1f6b45',
  blank: `<path d="M6 28h36l-5 10H12zM18 28v-7h10v7M23 21v-6M10 42q4-3 7 0t7 0 7 0 7 0"/>`,
  css: woolly({ ground: '#1f1e22', deep: '#0b0b0d', wool: '#f3efe4', north: '#f0b93a', plain: '#b8232c', plainDeep: '#6d1016' }) + `
  & .round:not(:has(.needle)) { box-shadow: inset 0 0 0 2.5px #b8232c, inset 0 0 0 4px #e8b23a; }
  & .book::after { width: 20px; left: calc(100% - 11px); top: 14px; bottom: 14px; border-radius: 6px; background: radial-gradient(circle at 50% 50%, #5b626b 0 2.5px, #0000 3px), linear-gradient(#f2f5f7, #97a0aa 60%, #d6dbe0); box-shadow: 0 1px 2px #0008; }`,
}))
