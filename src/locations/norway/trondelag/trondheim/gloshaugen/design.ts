import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The castle of the engineers, still on the drawing board.
export default defineDesign(() => ({
  about: 'The main building of the engineers’ school, as a drawing with white lines on blue. That is how drawings were copied before the photocopier. The buttons are cogwheels, and the Wanderbook is a ruler.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#1b4f94"/><path d="${times(28, (i) => `M${i * 10} 0V72`)}${times(8, (i) => `M0 ${i * 10 + 1}H280`)}" stroke="#fff" stroke-width=".5" opacity=".28"/><g fill="none" stroke="#eaf3ff" stroke-width="1.5"><path d="M70 60V34H116V22H120V10L132 4L144 10V22H148V34H194V60z"/><path d="M116 34H148M120 22H144M68 34L74 26H116M148 26H190L196 34"/><path d="M127 60V48a5 5 0 0 1 10 0V60M127 13h10v6h-10zM124 27h5v5h-5zM135 27h5v5h-5z"/><path d="${times(4, (i) => `M${75 + i * 10} 40h5v7h-5zM${75 + i * 10} 51h5v6h-5zM${152 + i * 10} 40h5v7h-5zM${152 + i * 10} 51h5v6h-5z`)}"/><path d="M60 60H204" stroke-width="2.2"/><path d="M70 66H194M70 63V69M194 63V69M73 64L70 66L73 68M191 64L194 66L191 68" stroke-width="1"/><circle cx="32" cy="36" r="20"/><circle cx="32" cy="36" r="13"/><circle cx="32" cy="36" r="3"/><path d="M6 36H58M32 10V62" stroke-width=".8" stroke-dasharray="6 2 1 2"/><path d="M214 58L238 14L262 58M226 40H250M238 14V8"/><circle cx="238" cy="14" r="3"/><path d="M214 58A44 44 0 0 0 262 58" stroke-width=".8" stroke-dasharray="4 3"/></g>`),
  paper: 'repeating-linear-gradient(#0000 0 15px, #1b4f9414 15px 16px), repeating-linear-gradient(90deg, #fbfdff 0 15px, #eef4fb 15px 16px)',
  pen: '#1b4f94',
  accent: '#a3461a',
  stamp: '#1b4f94',
  blank: `<path d="M10 6v34h32zM17 23v10h10zM10 12h3M10 18h3M10 24h3M10 30h3M18 40v-3M25 40v-3M32 40v-3"/>`,
  face: 'Barlow',
  size: '22px',
  north: '#ffb14d',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, () => { const n = 10, p = (r: number, a: number) => `${(23 + r * Math.cos(a)).toFixed(1)} ${(23 + r * Math.sin(a)).toFixed(1)}`, g = (o: number, inn: number) => 'M' + Array.from({ length: n }, (_, k) => { const a = k * Math.PI * 2 / n; return `${p(inn, a - 0.2)}L${p(o, a - 0.12)}L${p(o, a + 0.12)}L${p(inn, a + 0.2)}` }).join('L') + 'z'; return `<path d="${g(23, 18.5)}" fill="#1b4f94"/><path d="${g(21.3, 16.9)}" fill="none" stroke="#dceaff" stroke-width="1.2" stroke-linejoin="round"/>` })}
  & .needle { height: 28px; width: 11px; }
  ${book('#33280a', `border-radius: 3px; padding-top: 7px; background: repeating-linear-gradient(90deg, #33280a 0 1px, #0000 1px 30px) 5px 0 / calc(100% - 10px) 13px no-repeat, repeating-linear-gradient(90deg, #33280a 0 1px, #0000 1px 6px) 5px 0 / calc(100% - 10px) 7px no-repeat, linear-gradient(#ffe07a, #f0bd3a); box-shadow: inset 0 0 0 1px #a8801c;`)}`,
}))
