import { defineDesign } from '@/core/types'
import { grid, knit, rose, woolly } from '@/ui/patterns'

// The mittens from Selbu, black on white.
export default defineDesign(() => ({
  about: 'The mittens from Selbu, black on white. Marit Emstad knitted the star with eight petals into a pair in 1857, and wore them to church. The buttons are knitted, and the Wanderbook is a whole mitten.',
  band: knit(grid(18, 21, (x, y) => (y === 1 || y === 19 ? '#' : y === 2 || y === 18 ? (x % 2 ? '#' : '.') : y > 3 && y < 17 && (rose(x - 7, y - 10) || (x === 16 && y % 2 === 0) || ((x === 15 || x === 17) && y % 2)) ? '#' : '.')), { '.': '#f4efe3', '#': '#26231f' }, '#c5bdab'),
  paper: '#fbf9f3',
  pen: '#26231f',
  accent: '#8a2b22',
  stamp: '#4a4640',
  blank: `<path d="M14 6h16v18l8 9q3 6-3 8-5 1-8-3L14 26zM14 12h16M14 26q8 1 9 8"/>`,
  css: woolly({ ground: '#f4efe3', deep: '#bdb5a3', wool: '#26231f', north: '#c8281e', plain: '#2c2925', plainDeep: '#0f0e0c' }) + `
  & .book { border-radius: 9px 24px 24px 9px; } & .book::before { inset: 6px 17px 6px 17px; } & .book { padding: 0 30px 0 28px; margin-right: 0; }
  & .book::after { left: 0; top: 0; bottom: 0; width: 12px; border-radius: 7px 0 0 7px; background: repeating-linear-gradient(90deg, #f4efe3 0 2.5px, #2c2925 2.5px 5px); }`,
}))
