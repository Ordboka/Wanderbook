import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The globe on the cliff, and the sun at midnight.
export default defineDesign(() => ({
  about: 'The globe on the edge of the cliff at the North Cape, and the sun at midnight, which does not set here in the middle of summer. The buttons are the globe once more.',
  band: svg(290, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#4b3b78"/><stop offset=".55" stop-color="#ee7a4a"/><stop offset="1" stop-color="#ffd98a"/></linearGradient></defs><rect width="290" height="72" fill="url(#s)"/><circle cx="206" cy="42" r="13" fill="#fff3c0"/><circle cx="206" cy="42" r="20" fill="#fff3c033"/><rect y="50" width="290" height="22" fill="#3b4a7d"/><path d="M194 54h24M188 58h38M196 62h22M184 67h46" stroke="#ffd98a" stroke-width="2.2"/><path d="M-20 72L-6 34L92 33L104 40L108 54L118 60L120 72zM270 72L284 34L300 34V72z" fill="#2c2a45"/><path d="M-6 34L92 33L104 40L90 38L-4 38zM284 34h8v4h-9z" fill="#6b7f54"/><g fill="none" stroke="#1d1b33" stroke-width="1.6"><circle cx="70" cy="17" r="12"/><ellipse cx="70" cy="17" rx="5" ry="12"/><path d="M58 17H82M60 11H80M60 23H80"/></g><path d="M64 29L60 34H80L76 29z" fill="#1d1b33"/><path d="M22 33v-6h9l4 -5M31 27v6M35 22l-1 -6M35 22l3 -6M24 27v6" stroke="#1d1b33" stroke-width="1.8" fill="none"/><path d="M140 18l5 3l5 -3M160 26l4 2l4 -2M246 16l5 3l5 -3" fill="none" stroke="#fff" stroke-width="1.6"/>`),
  paper: 'linear-gradient(#fffaf1, #fdf0e6)',
  pen: '#4b3b78',
  accent: '#a8431a',
  stamp: '#4b3b78',
  blank: `<circle cx="24" cy="20" r="13"/><path d="M11 20h26M24 7v26M15 11q9 7 18 0M15 29q9-7 18 0M24 33v5M16 43l8-5 8 5"/>`,
  north: '#ffe28a',
  south: '#fff',
  css: `
  ${buttons(46, 54, -9, () => `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#4b3b78"/><stop offset=".65" stop-color="#b04a58"/><stop offset="1" stop-color="#ee8a4a"/></linearGradient></defs><path d="M15 42H31L37 53H9z" fill="#565d6e"/><path d="M12 49H34" stroke="#8a93a6" stroke-width="1.5"/><circle cx="23" cy="23" r="21" fill="url(#s)"/><g fill="none" stroke="#e8ecf4" opacity=".5"><ellipse cx="23" cy="23" rx="15" ry="21"/><path d="M4 14H42M4 32H42"/></g><circle cx="23" cy="23" r="21" fill="none" stroke="#dfe4ee" stroke-width="2.6"/><circle cx="23" cy="23" r="22.3" fill="none" stroke="#565d6e" stroke-width="1"/>`)}
  & .needle { height: 31px; } & .round .icon { filter: drop-shadow(0 0 2px #2c2a45); }
  ${book('#fff', `border-radius: 5px 5px 20px 5px; background: linear-gradient(#7f9560 5px, #0000 5px), linear-gradient(105deg, #0000 40%, #ffffff10 40% 55%, #0000 55% 70%, #ffffff10 70% 78%, #0000 78%), linear-gradient(#3a3758, #232138);`)}`,
}))
