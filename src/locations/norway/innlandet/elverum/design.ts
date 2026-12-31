import { defineDesign } from '@/core/types'
import { book, buttons, spruce, svg, times } from '@/ui/patterns'

// The forest that goes on into Sweden: birches, an elk standing very still, and the river.
export default defineDesign(() => ({
  about: 'The forest that begins here and goes on into Sweden, with birches and an elk who thinks that nobody has seen it. The buttons are birch bark, white with short black lines.',
  band: svg(280, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#e7efc8"/><stop offset="1" stop-color="#9dbb78"/></linearGradient></defs><rect width="280" height="72" fill="url(#s)"/>${times(14, (i) => spruce(i * 20 + 10, 60, 36 + ((i * 5) % 4) * 6, '#7fa36f'))}<rect y="58" width="280" height="14" fill="#5c8a45"/><path d="M118 62Q114 40 122 34L144 33Q150 24 158 25L170 30L168 35L158 35Q156 44 152 46V63H148V48L128 49V63H124L122 50z" fill="#4a3222"/><path d="M157 25Q148 22 146 12Q152 17 154 11Q157 18 160 10Q164 18 168 11Q170 21 161 25z" fill="#c9a774"/>${[8, 34, 62, 92, 188, 212, 244, 266].map((x, i) => `<path d="M${x} 0H${x + 8 + (i % 3) * 2}V${64 + (i % 3) * 3}H${x - 1}z" fill="#fbfaf4"/><path d="M${x} 9h5M${x + 4} 18h4M${x} 27h4M${x + 3} 38h5M${x} 47h6M${x + 4} 57h4" stroke="#2f2b28" stroke-width="2.4"/>`).join('')}${times(18, (i) => `<ellipse cx="${(i * 43) % 278}" cy="${2 + (i % 3) * 3}" rx="8" ry="5" fill="${i % 2 ? '#8fb84a' : '#a9c95a'}"/>`)}`),
  paper: '#fcfcf4',
  pen: '#3f5c26',
  accent: '#8a4a1c',
  stamp: '#5c8a45',
  blank: `<path d="M12 42V14l-6-6M12 22l6-6M36 42V12l6-5M36 24l-7-7M24 42V18M24 26l-5-5M24 22l5-5M4 42h40"/>`,
  north: '#c4472e',
  south: '#5b4a3c',
  css: `
  ${buttons(46, 50, 4, (i) => `<path d="M29 9Q30 1 41 1Q41 9 31 10zM27 9Q22 2 14 3Q17 10 26 10z" fill="#7fae3e"/><path d="M28 14V6" stroke="#5f7d2c" stroke-width="2"/><circle cx="23" cy="29" r="20.5" fill="#fbfaf4" stroke="#cfcabb" stroke-width="1.4"/><path d="${['M4 24h6M36 20h6M5 36h5M35 39h6M14 11.5h6M20 47h8', 'M3 30h6M35 17h5M37 33h5M8 41h6M24 11h7M28 46h6', 'M5 20h6M4 34h5M37 27h6M34 42h5M13 46h7M22 11h6', 'M3 27h6M7 17h4M36 22h6M36 37h5M10 43h6M25 47h7'][i]}" stroke="#2f2b28" stroke-width="2.2" stroke-linecap="round"/>`)}
  & .round { color: #3a2b20; } & .needle { height: 31px; }
  ${book('#3a2b20', `border-radius: 9px 5px 8px 6px; background: ${svg(210, 46, '<path d="M6 5h16M40 4h9M80 6h20M130 4h10M160 6h18M190 4h9M14 41h12M54 42h18M96 40h9M120 42h22M172 41h10" stroke="#2f2b28" stroke-width="2.4" stroke-linecap="round"/>')} 0 0 / 210px 100%, #fbfaf4; box-shadow: inset 0 0 0 1.5px #cfcabb, inset 0 -4px 5px #0001;`)}`,
}))
