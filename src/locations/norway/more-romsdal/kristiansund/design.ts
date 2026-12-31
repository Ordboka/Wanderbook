import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The harbour town with houses like a paintbox, klippfisk drying on the rocks, and Sundbåten between them.
export default defineDesign(() => ({
  about: 'The harbour, with houses in all the colours of a paintbox, and Sundbåten, the little ferry that goes round and round between them. The buttons are lifebuoys.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#bfe0ea"/><path d="M0 34Q50 20 110 32T200 28T280 34V58H0z" fill="#8fb0a4"/>${times(17, (i) => { const x = i * 16.5 - 2, y = 30 - ((i * 5) % 4) * 3, c = ['#d0402e', '#f0b52e', '#2f6fa8', '#f7f3e6', '#3f9a77', '#e07a2c', '#6fb3c4'][(i * 3) % 7]; return i === 6 || i === 7 || i === 12 ? '' : `<path d="M${x} 54V${y + 8}l7.5 -8l7.5 8V54z" fill="${c}"/><path d="M${x - 1} ${y + 9}l8.5 -9l8.5 9" fill="none" stroke="#3b4650" stroke-width="2"/><path d="M${x + 3} ${y + 12}h3v4h-3zM${x + 9} ${y + 12}h3v4h-3zM${x + 3} ${y + 20}h3v4h-3zM${x + 9} ${y + 20}h3v4h-3z" fill="#fff" stroke="#33475a" stroke-width=".7"/>` })}<path d="M0 60Q4 51 26 52T92 53L98 60zM130 60Q136 52 160 53T194 54L198 60zM208 60Q216 52 240 53T280 54V60z" fill="#8a8377"/><path d="M138 55l12 -3l-3 5zM154 55l12 -3l-3 5zM170 56l12 -3l-3 5z" fill="#fbf1d6" stroke="#b79a5f" stroke-width=".7"/><rect y="59" width="280" height="13" fill="#1f6d92"/><path d="M10 66h18M46 69h22M150 66h20M236 68h26" stroke="#a9d8e6" stroke-width="1.7"/><path d="M98 55H126L122 64H102z" fill="#fff"/><path d="M100 60H124L122 64H102z" fill="#d0402e"/><path d="M104 48H119V55H104z" fill="#fff"/><path d="M106 50h3v3h-3zM111 50h3v3h-3z" fill="#33475a"/>`),
  paper: '#fcfcf6',
  pen: '#1c4f75',
  accent: '#b32f1f',
  stamp: '#2f7f6a',
  blank: `<path d="M6 18h36v20H6zM6 24.500h36M6 31h36M11 18v20M37 18v20M18 18v-3h12v3"/>`,
  north: '#ffd34d',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, (i) => { const c = ['#d0402e', '#2f7f6a', '#d9691f', '#2f6fa8'][i]; return `<defs><radialGradient id="w" cx=".4" cy=".3"><stop stop-color="#2f86ad"/><stop offset="1" stop-color="#134a68"/></radialGradient></defs><circle cx="23" cy="23" r="15" fill="url(#w)"/><circle cx="23" cy="23" r="18.5" fill="none" stroke="#fffdf5" stroke-width="8"/><circle cx="23" cy="23" r="18.5" fill="none" stroke="${c}" stroke-width="8" stroke-dasharray="14.53 14.53" stroke-dashoffset="-7.26"/><circle cx="23" cy="23" r="21.6" fill="none" stroke="#0003" stroke-width="1.6"/><circle cx="23" cy="23" r="14.8" fill="none" stroke="#0004" stroke-width="1"/>` })}
  & .needle { height: 26px; width: 11px; }
  ${book('#fff', `border-radius: 4px 4px 34px 12px / 4px 4px 44px 14px; padding-right: 24px; background: linear-gradient(#fffdf5 5px, #d0402e 5px 9px, #1c4f75 9px); box-shadow: inset 0 -4px 5px #0004;`)}`,
}))
