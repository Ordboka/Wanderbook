import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The Troll Wall, the ladder of Trollstigen, and the train.
export default defineDesign(() => ({
  about: 'The Troll Wall, the bends of Trollstigen and the train that ends here. The buttons are sharp mountain tops with a little snow on them.',
  band: svg(290, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#5f7f9f"/><stop offset="1" stop-color="#e9d6bf"/></linearGradient></defs><rect width="290" height="72" fill="url(#s)"/><path d="M0 60L12 34L18 38L30 12L35 22L41 8L47 20L52 6L58 18L64 9L70 22L76 14L84 34L96 28L110 60z" fill="#4d5563"/><path d="M30 12L35 22L41 8L47 20L52 6L58 18L64 9L70 22L76 14L72 40L60 60H44L38 40z" fill="#343b48"/><path d="M41 8l3 6l-2 6zM52 6l3 7l-3 5zM64 9l2 6l-3 6zM30 12l3 6l-4 5z" fill="#fff"/><path d="M190 60L226 18L236 26L248 10L262 30L290 60z" fill="#5d6673"/><path d="M248 10L255 20L248 25L242 18z" fill="#fff"/><path d="M96 60Q150 14 206 60z" fill="#5f8a4e"/><path d="M118 58H176L128 51H170L134 44H164L140 37H158L148 31" fill="none" stroke="#eceadf" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 58H290V72H0z" fill="#44703f"/><path d="M0 68H290" stroke="#3a3128" stroke-width="2.4"/><path d="M0 70H290" stroke="#8a7a62" stroke-width="2" stroke-dasharray="3 4"/><path d="M196 57H232Q240 58 243 66H196zM160 57H194V66H160z" fill="#b8342a"/><path d="M164 59h26v3h-26zM200 59h26v3h-26zM230 59h5l3 3h-8z" fill="#f3efe0"/>`),
  paper: '#fbfaf5',
  pen: '#38465a',
  accent: '#a3301f',
  stamp: '#4c7348',
  blank: `<path d="M16 44L22 6M32 44L26 6M14 40h20M15.500 32h17M17 24h14M18.500 17h11M20 11h8"/>`,
  north: '#ff9d6b',
  south: '#fff',
  css: `
  ${buttons(46, 54, 21, (i) => `<path d="M0 53L${[15, 12, 16, 13][i]} 13L18 18L${[24, 27, 23, 25][i]} 1L30 14L34 11L46 53z" fill="#5a6374"/><path d="M${[24, 27, 23, 25][i]} 1L30 14L34 11L46 53H27L31 34L24 22z" fill="#3a4251"/><path d="M${[24, 27, 23, 25][i]} 1L30 14L26 19L24 14L20 19L18.5 17z" fill="#fff"/><path d="M34 11L37.5 23L33 17zM${[15, 12, 16, 13][i]} 13L17.5 17.5L10.5 25z" fill="#fff"/>`)}
  & .needle { height: 26px; width: 11px; } & .round:nth-child(3) { padding-top: 24px; }
  ${book('#fff', `height: 54px; padding-top: 14px; background: ${svg(62, 54, '<path d="M0 54V19L8 9L13 15L22 3L29 14L35 8L43 17L50 6L62 19V54z" fill="#4d5665"/><path d="M22 3L29 14L24 17L21 11L16 15zM50 6L55 12L50 16L46 12z" fill="#fff"/><path d="M0 51H62" stroke="#6fa055" stroke-width="6"/>')} 0 0 / auto 100% round;`)}`,
}))
