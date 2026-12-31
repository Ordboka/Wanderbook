import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The Spiral, a road that goes round and round inside a hill, and the bridge Ypsilon.
export default defineDesign(() => ({
  about: 'The bridge is Ypsilon, for people on foot and on bicycles. The buttons are Spiralen, the road that goes round and round inside a hill until it comes out at the top.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#cfe6ee"/><path d="M0 40Q40 10 84 30T170 22T280 40V60H0z" fill="#6f9f68"/><path d="M0 48Q30 30 70 42T160 38T280 48V60H0z" fill="#4f8252"/>${times(16, (i) => { const x = i < 8 ? i * 11 : 192 + (i - 8) * 11, y = 44 - (i % 3) * 3, c = ['#c4482f', '#efe3c4', '#dba23a', '#f4f1e8', '#8f3a2c'][i % 5]; return `<path d="M${x} 56V${y}l5 -5l5 5V56z" fill="${c}"/><path d="M${x + 3.5} ${y + 3}h3v3h-3z" fill="#33475a"/>` })}<rect y="55" width="280" height="17" fill="#3c7fa3"/><path d="M6 66h26M52 62h20M112 67h30M170 63h22M222 67h34" stroke="#bfe0ec" stroke-width="1.8"/><path d="M70 53Q140 44 210 53" fill="none" stroke="#f7f7f2" stroke-width="4.5"/><path d="${times(5, (i) => `M112 9L${82 + i * 7} ${51.5 - i}M168 9L${198 - i * 7} ${51.5 - i}M112 9L${118 + i * 5} 48M168 9L${162 - i * 5} 48`)}" stroke="#5d7687" stroke-width=".9"/><path d="M108 7L112 32V60M116 7L112 32M164 7L168 32V60M172 7L168 32" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`),
  paper: '#fbfcf8',
  pen: '#234a63',
  accent: '#a8421d',
  stamp: '#3c7fa3',
  blank: `<path d="M6 41V27a18 18 0 0 1 36 0v14M13 41V28a11 11 0 0 1 22 0v13M4 41h40M24 41v-4M24 32v-4"/>`,
  face: 'Barlow',
  size: '22px',
  north: '#ff8a5c',
  south: '#fff',
  css: `
  ${buttons(46, 48, 0, () => `<defs><radialGradient id="h" cx=".4" cy=".3"><stop stop-color="#6aa35c"/><stop offset="1" stop-color="#2f6a3e"/></radialGradient></defs><path d="M23 47H46V36H34z" fill="#3b4147"/><circle cx="23" cy="24" r="23" fill="#3b4147"/><path d="M46 41.5H28A19 19 0 1 1 42 24" fill="none" stroke="#ffd34d" stroke-width="1.8" stroke-dasharray="5 3.6"/><circle cx="23" cy="24" r="22" fill="none" stroke="#fff9" /><circle cx="23" cy="24" r="15.3" fill="url(#h)" stroke="#fff" stroke-width="1.2"/>`)}
  & .needle { height: 27px; width: 11px; }
  ${book('#fff', `border-radius: 6px; background: repeating-linear-gradient(90deg, #ffd34d 0 10px, #0000 10px 17px) 0 5px / 100% 2px no-repeat, repeating-linear-gradient(90deg, #ffd34d 0 10px, #0000 10px 17px) 0 calc(100% - 5px) / 100% 2px no-repeat, #3b4147; box-shadow: inset 0 0 0 1px #fff9;`)}`,
}))
