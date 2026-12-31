import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Torghatten, the hat with a hole through it, and the Seven Sisters.
export default defineDesign(() => ({
  about: 'Torghatten, the mountain with a hole right through it, and the Seven Sisters beside it. The buttons are Torghatten too, with the sky showing through the hole.',
  band: svg(290, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#6a5a9a"/><stop offset=".6" stop-color="#f08f6a"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient></defs><rect width="290" height="72" fill="url(#s)"/><path d="M0 56L10 26L20 38L34 16L46 34L58 20L70 36L84 14L98 34L110 22L122 36L136 18L148 36L158 28L172 56z" fill="#4a3f6b"/><path d="M34 16l5 8l-7 5l-3 -4zM84 14l5 8l-7 4l-4 -3zM136 18l5 8l-7 3l-3 -3zM58 20l4 6l-7 2zM110 22l4 6l-7 1zM10 26l3 5l-5 1z" fill="#ffd9c4"/><path d="M182 57Q196 50 206 50Q210 24 230 18Q252 22 258 50Q268 50 284 57z" fill="#3a3157"/><path d="M226 36q6 -6 11 0q2 7 -3 10h-7q-4 -4 -1 -10z" fill="#ffe9b0"/><path d="M226 46L190 60H214z" fill="#ffe9b0" opacity=".35"/><rect y="56" width="290" height="16" fill="#3d5f8f"/><path d="M12 62h30M70 66h40M130 61h24M188 64h40M244 67h30" stroke="#ffcf9a" stroke-width="1.9"/>${times(5, (i) => `<path d="M${20 + i * 60} 71q8 -7 18 0z" fill="#2a2645"/>`)}`),
  paper: 'linear-gradient(#fffbf5, #fbeeea)',
  pen: '#4a3f6b',
  accent: '#a83f22',
  stamp: '#4a3f6b',
  blank: `<path d="M5 40Q8 14 24 12t19 28z"/><path d="M20 30q-1-9 4-9t5 9z"/>`,
  north: '#c4361e',
  south: '#3a3157',
  css: `
  ${buttons(46, 48, 1, () => `<defs><radialGradient id="h"><stop stop-color="#fff6d0"/><stop offset="1" stop-color="#ffc76a"/></radialGradient><linearGradient id="m" x2="1" y2="1"><stop stop-color="#7a6c9f"/><stop offset="1" stop-color="#342b50"/></linearGradient></defs><path d="M0 43Q3 37 8 36Q4 8 19 3Q24 -1 30 3Q43 10 38.5 36Q43 37 46 43Q36 48 23 48T0 43z" fill="url(#m)"/><path d="M8 36Q23 43 38.5 36" fill="none" stroke="#2a2242" stroke-width="2"/><path d="M12 14Q14 7 20 5" fill="none" stroke="#fff6" stroke-width="2" stroke-linecap="round"/><circle cx="23" cy="24.5" r="14.3" fill="url(#h)" stroke="#2a2242" stroke-width="1.6"/>`)}
  & .round { color: #3a2f57; } & .round .icon { width: 20px; height: 20px; } & .needle { height: 26px; width: 11px; }
  ${book('#fff', `border-radius: 40px 40px 10px 10px / 26px 26px 8px 8px; background: linear-gradient(#0000 calc(100% - 7px), #2a2242 0), linear-gradient(120deg, #7a6c9f, #40365f);`)}`,
}))
