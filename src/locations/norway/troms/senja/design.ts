import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The Devil’s Teeth, sharp against the evening, and the mountain full of pencils.
export default defineDesign(() => ({
  about: 'The Devil’s Teeth, a row of sharp peaks that stand straight up from the sea. The buttons are peaks too. The Wanderbook is a pencil, because the mountain on Senja is full of graphite.',
  band: svg(280, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#2f3568"/><stop offset=".6" stop-color="#d8708a"/><stop offset="1" stop-color="#ffcf9a"/></linearGradient><linearGradient id="t" x2="0" y2="1"><stop stop-color="#4a3f70"/><stop offset="1" stop-color="#1c1a36"/></linearGradient></defs><rect width="280" height="72" fill="url(#s)"/><path d="M0 60L6 34L12 40L20 14L28 36L34 26L42 6L52 34L58 22L64 34L72 10L82 38L90 28L98 42L106 18L116 38L122 30L132 4L142 34L150 24L158 38L168 12L176 36L184 26L192 40L202 16L212 36L218 28L228 8L238 36L246 24L254 38L264 14L272 36L280 34V60z" fill="url(#t)"/><path d="M42 6l4 10l-4 5l-3 -5zM132 4l4 10l-4 6l-3 -6zM228 8l4 9l-4 5l-3 -5zM72 10l4 9l-4 4l-3 -5zM168 12l3 9l-4 3l-2 -5zM20 14l3 8l-4 3l-2 -4zM106 18l3 7l-4 3l-2 -4zM202 16l3 8l-4 2l-2 -4zM264 14l3 8l-4 3l-2 -4z" fill="#ffb3a0"/><rect y="56" width="280" height="16" fill="#3a4a7d"/><path d="M8 62h28M60 66h34M120 61h20M160 66h36M224 62h30" stroke="#ffc6a6" stroke-width="1.9"/><path d="M98 58v-5l4 -3l4 3v5zM110 58v-5l4 -3l4 3v5z" fill="#d0402e"/><path d="M92 60Q106 54 124 60z" fill="#1c1a36"/>`),
  paper: 'linear-gradient(#fdfaf9, #f6ecf0)',
  pen: '#3f3768',
  accent: '#a3324e',
  stamp: '#3f3768',
  blank: `<path d="M8 40l3-9L32 10l6 6-21 21zM29 13l6 6M11 31l6 6"/>`,
  north: '#ffb38a',
  south: '#fff',
  css: `
  ${buttons(46, 54, 15, (i) => `<defs><linearGradient id="t" x2="0" y2="1"><stop stop-color="#ff9f8c"/><stop offset=".34" stop-color="#6d5590"/><stop offset="1" stop-color="#221f40"/></linearGradient></defs><path d="${['M1 53V22L5 11L10 20L14 6L20 17L26 1L32 16L36 8L40 19L43 13L45 24V53z', 'M1 53V20L6 6L11 18L17 9L22 17L29 3L33 15L38 6L42 18L45 15V53z', 'M1 53V18L4 12L9 20L16 2L21 15L25 8L30 17L37 5L41 18L45 12V53z', 'M1 53V23L7 8L11 17L15 12L22 2L27 16L32 9L36 18L41 4L45 20V53z'][i]}" fill="url(#t)"/><path d="M1 50H45" stroke="#8fa0d8" stroke-width="5" opacity=".7"/>`)}
  & .needle { height: 28px; width: 11px; }
  ${book('#3a2a08', `margin-right: 15px; padding: 0 16px 0 27px; border-radius: 6px 0 0 6px; background: linear-gradient(90deg, #e58a94 11px, #b9c0c6 11px 13px, #8b949b 13px 15px, #b9c0c6 15px 18px, #0000 18px), linear-gradient(#ffd95a 9px, #f5bf2c 9px calc(100% - 9px), #d99b14 0); &::after { content: ''; position: absolute; left: 100%; top: 0; bottom: 0; width: 24px; clip-path: polygon(0 0, 100% 50%, 0 100%); background: linear-gradient(90deg, #ecd0a0 15px, #2b2f36 15px); }`)}`,
}))
