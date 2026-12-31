import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The map of the highest mountains, and the cairns along the path with their red T.
export default defineDesign(() => ({
  about: 'A hiking map: the closer together the brown lines, the steeper the mountain. The dotted line is the path. The buttons are cairns with a red T, which show the way when there is fog.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#e9ecd2"/><path d="M0 20Q30 34 60 22T120 18T180 30T240 14T280 20V0H0z" fill="#cfdcae"/>${[[70, 34], [196, 38]].map(([x, y]) => times(5, (k) => { const r = 50 - k * 10; return `<path d="M${x - r} ${y}Q${x - r * 0.9} ${y - r * 0.62} ${x - r * 0.1} ${y - r * 0.6}T${x + r} ${y - 2}Q${x + r * 0.8} ${y + r * 0.6} ${x} ${y + r * 0.56}T${x - r} ${y}z" fill="${['#e4dfb8', '#e2d3a2', '#dcc48f', '#e9e4d8', '#fff'][k]}" stroke="#a5703c" stroke-width="${k % 2 ? 0.8 : 1.3}"/>` })).join('')}<path d="M112 72Q118 52 132 44T142 18Q146 6 138 0H150Q156 14 150 28T142 50Q134 60 134 72z" fill="#8cc4dc" stroke="#3b82a5"/><path d="M0 58Q34 66 62 40T112 34M154 38Q176 58 206 40T280 58" fill="none" stroke="#c4261d" stroke-width="2.4" stroke-dasharray="7 4"/><path d="M70 26l5 9h-10zM196 30l5 9h-10z" fill="#2c2620"/><path d="M20 12h12M26 12v12M246 54h12M252 54v12" stroke="#c4261d" stroke-width="4"/>`),
  paper: '#fbfaf0',
  pen: '#6b4218',
  accent: '#b3231b',
  stamp: '#4d7a3c',
  blank: `<path d="M10 42h28l-3-8H13zM14 34h20l-2-8H16zM17 26h14l-2-7H19zM20 19h8l-2-7h-4z"/>`,
  north: '#ff7a5c',
  south: '#fff',
  css: `
  ${buttons(46, 54, 19, (i) => `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#8b918d"/><stop offset="1" stop-color="#4d5351"/></linearGradient></defs><path d="${['M17 7Q18 1 25 1T31 8z', 'M16 8Q17 2 23 1T31 8z', 'M17 7Q20 0 26 2T30 8z', 'M15 7Q18 1 24 2T31 8z'][i]}" fill="#9aa09a"/><path d="M11 19Q10 8 20 8H29Q37 9 36 19z" fill="#747b77"/><path d="M19.5 10.5H27.5M23.5 10.5V17.5" stroke="#e0372a" stroke-width="3"/><path d="M3 45Q-1 28 8 21Q14 18 25 18T40 23Q48 32 43 46Q40 53 24 53T3 45z" fill="url(#s)"/><path d="M6 32Q8 24 15 22" fill="none" stroke="#fff8" stroke-width="2" stroke-linecap="round"/>`)}
  & .needle { height: 28px; }
  ${book('#fff', `border-radius: 20px 26px 16px 22px / 24px 20px 26px 20px; padding-right: 44px; background: ${svg(18, 18, '<path d="M1 3H17M9 3V17" stroke="#ff5a45" stroke-width="5"/>')} calc(100% - 18px) 50% / 17px no-repeat, linear-gradient(#858b87, #4d5351); box-shadow: inset 2px 3px 3px #fff5, inset 0 -4px 5px #0004;`)}`,
}))
