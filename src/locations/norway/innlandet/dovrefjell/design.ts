import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The musk ox: hair to the ground, and horns like a centre parting.
const ox = (x: number, s: number) => `<g transform="translate(${x} 62) scale(${s} ${Math.abs(s)})"><path d="M-22 0Q-27 -22 -14 -27Q-4 -31 6 -28Q20 -27 22 -14L20 -4L16 -7L14 1L10 -4L7 2L3 -4L-1 2L-5 -4L-9 2L-13 -4L-17 2z" fill="#4a3122"/><path d="M-12 -27Q0 -31 8 -27Q0 -20 -12 -27z" fill="#a98a66"/><path d="M14 -20Q23 -20 24 -9L20 -4Q14 -6 13 -14z" fill="#38241a"/><path d="M13 -20Q20 -22 21 -14Q21 -9 25 -12" fill="none" stroke="#e9dcc0" stroke-width="3" stroke-linecap="round"/></g>`
export default defineDesign(() => ({
  about: 'The musk oxen of Dovrefjell, with hair that nearly reaches the ground. The buttons are musk oxen from the front: the horns lie across the forehead like a parting in the middle.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#a8c4d8"/><path d="M0 54L40 36L74 46L112 16L128 26L142 8L160 28L176 22L214 48L250 34L290 54V72H0z" fill="#7a90a6"/><path d="M112 16L128 26L142 8L160 28L176 22L190 32L172 34L158 40L144 30L130 40L112 32L96 34z" fill="#fff"/><path d="M0 72V56Q60 46 130 56T290 56V72z" fill="#f4f8fb"/>${ox(46, 1)}${ox(100, 0.62)}${ox(196, -1.06)}${ox(252, -0.8)}<path d="M0 66Q50 60 110 66T230 66T290 66V72H0z" fill="#fff"/>${times(22, (i) => `<circle cx="${(i * 71) % 288}" cy="${(i * 19) % 58}" r="1.4" fill="#fff"/>`)}`),
  paper: 'linear-gradient(#fdfcf9, #f1f3f5)',
  pen: '#553421',
  accent: '#38617f',
  stamp: '#55748c',
  blank: `<path d="M6 38L18 14l6 10 5-8 13 22zM14 22l4 3 3-4M27 20l2 3 3-3"/><path d="M4 42h40"/>`,
  north: '#ffb878',
  south: '#fff6e2',
  css: `
  ${buttons(46, 52, 11, (i) => `<defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="${['#6b472f', '#624029', '#6b472f', '#5b3d2b'][i]}"/><stop offset="1" stop-color="#2f1d13"/></linearGradient></defs><path d="M23 5Q38 4 42 18Q46 32 43 47L40 43L37 51L33.5 45L30 52L26.5 45L23 52L19.5 45L16 52L12.5 45L9 51L6 43L3 47Q0 32 4 18Q8 4 23 5z" fill="url(#f)"/><path d="M12 42V48M19 41V46M27 41V46M34 42V48M8 30V40M38 30V40" stroke="#8a6245" stroke-width="1.3" stroke-linecap="round"/><path d="M22 4Q8 2 4 14Q1 24 1.5 30Q3 35 6 30Q6 18 12 15Q18 13 22 14z" fill="#efe3c8" stroke="#9c865f" stroke-width=".8"/><path d="M24 4Q38 2 42 14Q45 24 44.5 30Q43 35 40 30Q40 18 34 15Q28 13 24 14z" fill="#efe3c8" stroke="#9c865f" stroke-width=".8"/>`)}
  & .round { color: #fff6e2; } & .needle { height: 28px; width: 12px; }
  ${book('#fff6e2', `height: 50px; border-radius: 18px 18px 0 0; background: ${svg(24, 50, '<path d="M0 0H24V43L20 50L16 43L12 49L8 43L4 50L0 43z" fill="#4f3323"/><path d="M4 34V44M12 36V43M20 34V44" stroke="#7d5940" stroke-width="1.3" stroke-linecap="round"/><path d="M0 0H24V6L20 9L16 6L12 10L8 6L4 9L0 6z" fill="#a98a66"/>')} 0 0 / auto 100% round;`)}`,
}))
