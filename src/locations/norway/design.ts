import { defineDesign } from '@/core/types'
import { grid, knit, rose, small, woolly } from '@/ui/patterns'

// The jumper: roses in white on navy.
export default defineDesign(() => ({
  about: 'This is a knitted jumper. The big white star is called a “selburose”, a rose from Selbu, and has eight petals. The four buttons are knitted too, and the Wanderbook is a woollen mitten.',
  band: knit(grid(20, 21, (x, y) => (y === 0 || y === 20 ? '.' : y === 1 || y === 19 ? 'r' : y === 2 || y === 18 ? (x % 2 ? '#' : 'r') : rose(x - 6, y - 10) ? '#' : small(x - 16, y - 10) || (x === 16 && (y === 5 || y === 15)) ? 'r' : '.')), { '.': '#22386b', '#': '#f7f0df', r: '#c2303a' }, '#14234a'),
  paper: '#fbf5e6',
  pen: '#22386b',
  accent: '#b3262f',
  stamp: '#b3262f',
  blank: `<path d="M12 44V6M12 8h26v18H12M12 17h26M20 8v18"/>`,
  css: woolly({ ground: '#22386b', deep: '#14234a', wool: '#f7f0df', north: '#ff5148', plain: '#c2303a', plainDeep: '#7d1820' }),
}))
