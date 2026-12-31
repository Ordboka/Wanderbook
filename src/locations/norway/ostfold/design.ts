import { defineDesign } from '@/core/types'
import { svg, times, noise } from '@/ui/patterns'

// The ships that were carved into the rocks here in the Bronze Age.
export default defineDesign(() => ({
  about: 'Ships and people that were carved into the rocks here in the Bronze Age, about 3,000 years ago. The red paint is new. The buttons are round stones.',
  band: svg(300, 72, `${noise(300, 72, '#a99c94', '#6f6561', '.05 .07', 4, 2.4, -.95)}<g fill="none" stroke="#a62f1b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${[[14, 10, 1], [186, 4, 1.05]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M8 40Q44 50 82 40L94 24M8 40L-2 22M10 33Q46 41 82 33L88 20${times(9, (i) => `M${17 + i * 7.4} ${35 + Math.sin(i / 8 * 3.14) * 2}v-11`)}"/></g>`).join('')}<circle cx="138" cy="26" r="13"/><path d="M125 26h26M138 13v26"/><path d="M138 39v8M150 62l-12-14-12 14"/><path d="M168 60v-14l-6-8M168 46l6-8M168 60l-5 8M168 60l5 8"/><circle cx="168" cy="34" r="2.5" fill="#a62f1b"/></g>`),
  paper: '#faf6f1',
  pen: '#7d2717',
  accent: '#a62f1b',
  stamp: '#7a6b62',
  blank: `<path d="M24 5l6 9h10v11l5 7-9 4-4 7H16l-4-7-9-4 5-7V14h10z"/>`,
  north: '#c8371d',
  south: '#5a504b',
  css: `
  & .round, & .book { color: #97260f; background: ${svg(200, 100, noise(200, 100, '#c5b8af', '#8b7f79', '.08', 9, 2.4, -1))}; box-shadow: inset 2px 3px 3px #fff9, inset -2px -4px 6px #4b403a90; }
  & .round { border-radius: 52% 48% 45% 55% / 48% 55% 45% 52%; } & .round:nth-child(even) { border-radius: 45% 55% 52% 48% / 55% 47% 53% 45%; } & .round .icon { width: 24px; height: 24px; }
  & .book { border-radius: 14px 20px 16px 22px / 20px 14px 20px 14px; color: #4a1b0f; & span:not(.icon) { color: #4a1b0f; } }`,
}))
