import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The Seven Sisters, falling into the fjord.
export default defineDesign(() => ({
  about: 'The Seven Sisters, the seven waterfalls that run side by side into the Geirangerfjord. Go on, count them. The buttons are drops of water.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#a9d3e2"/><path d="M0 14L30 6L70 10L120 4L170 9L214 3L256 10L290 14V62H0z" fill="#3f7048"/><path d="M0 14L30 6L70 10L120 4L170 9L214 3L256 10L290 14L276 24L250 18L214 26L176 17L140 24L100 15L60 24L26 16z" fill="#6d9a55"/><path d="M18 26L26 60M236 24L244 60M268 26L262 60M206 28L212 60" stroke="#2b5236" stroke-width="5"/>${[44, 62, 84, 101, 124, 144, 163].map((x, i) => `<path d="M${x} ${10 + (i % 3) * 2}q3 12 0 22t2 28" fill="none" stroke="#fff" stroke-width="${[3.4, 2.2, 4.4, 2, 3.6, 2.4, 4][i]}"/><ellipse cx="${x + 2}" cy="60" rx="8" ry="3.6" fill="#ffffffa0"/>`).join('')}<path d="M216 34h22l6 4h-34z" fill="#8bb062"/><path d="M220 34v-6l5 -4l5 4v6z" fill="#8f3a2c"/><rect y="60" width="290" height="12" fill="#1b6f80"/><path d="M20 66h22M110 68h28M180 65h14" stroke="#8fd0d6" stroke-width="1.7"/><path d="M212 61H262L256 69H217z" fill="#fff"/><path d="M220 55H252V61H220zM226 51H246V55H226z" fill="#f4f6f6"/><path d="M222 58H250M219 64H256" stroke="#27506b" stroke-dasharray="2 2"/><path d="M236 46h5v5h-5z" fill="#c4362a"/>`),
  paper: 'linear-gradient(#fcfefd, #eaf5f3)',
  pen: '#1c5a4c',
  accent: '#12677a',
  stamp: '#3f7048',
  blank: `<path d="M15 44V6M33 44V6M15 12h18M15 20h18M15 28h18M15 36h18"/>`,
  north: '#ff9a7a',
  south: '#fff',
  css: `
  ${buttons(44, 54, 14, () => `<defs><radialGradient id="d" cx=".35" cy=".55" r=".8"><stop stop-color="#4fb3c8"/><stop offset=".6" stop-color="#1b7a93"/><stop offset="1" stop-color="#0c4a60"/></radialGradient></defs><path d="M22 1C25 11 42 22 42 34A20 20 0 0 1 2 34C2 22 19 11 22 1z" fill="url(#d)"/><path d="M22 6C24 13 38 24 38.5 34" fill="none" stroke="#fff5" stroke-width="1.5"/><path d="M7 33Q7 26 13 20" fill="none" stroke="#fffc" stroke-width="2.6" stroke-linecap="round"/>`)}
  & .needle { height: 29px; }
  ${book('#fff', `border-radius: 5px 5px 16px 16px; background: ${svg(74, 46, '<path d="M9 0q2 12 0 20t1 14M31 0q-1 8 1 16M52 0q2 14 0 22t1 16M66 0q-1 8 0 13" fill="none" stroke="#fff" stroke-width="2" opacity=".28"/><path d="M0 46V41q6 -5 12 0t12 0t12 0t13 0t12 0t13 0V46z" fill="#fff" opacity=".85"/>')} 0 0 / 74px 100%, linear-gradient(#6d9a55 4px, #1c5a4c 4px, #174f58);`)}`,
}))
