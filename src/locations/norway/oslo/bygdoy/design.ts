import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The ships that came ashore for good: the Vikings’, Kon-Tiki and Fram, all with a sail.
export default defineDesign(() => ({
  about: 'Three ships that ended up in museums out here: a Viking ship, the raft Kon-Tiki and the polar ship Fram. The buttons are Viking ships, each with a sail in its own colour.',
  band: svg(300, 72, `<rect width="300" height="72" fill="#cfe5e6"/><circle cx="262" cy="14" r="7" fill="#ffe08a"/><path d="M52 8H92Q98 24 92 42Q72 38 52 42Q46 24 52 8z" fill="#f4ead2"/><path d="M58 8Q52 24 58 41M68 8Q64 24 68 40M78 8Q78 24 78 40M87 8Q91 24 87 41" fill="none" stroke="#b3302a" stroke-width="5"/><path d="M72 4V50" stroke="#4a2c1a" stroke-width="2.6"/><path d="M36 38Q32 34 36 31Q42 33 40 42Q44 50 56 50H90Q102 50 106 40Q104 31 110 30Q114 33 109 38Q108 60 92 61H54Q38 60 36 38z" fill="#6b4022"/>${times(7, (i) => `<circle cx="${54 + i * 6.5}" cy="50" r="3.4" fill="${i % 2 ? '#d6a53a' : '#2b2622'}" stroke="#fff6" stroke-width=".6"/>`)}<path d="M146 14H178Q183 30 178 46H146Q150 30 146 14z" fill="#fbf3dc"/><circle cx="163" cy="29" r="7" fill="none" stroke="#b3402a" stroke-width="2.6"/><path d="M160 29h.1M166 29h.1" stroke="#b3402a" stroke-width="2.6" stroke-linecap="round"/><path d="M162 8V54" stroke="#7a5a30" stroke-width="2.4"/><path d="M134 52H196M136 56H194M140 60H190" stroke="#b98d4e" stroke-width="3.6" stroke-linecap="round"/><path d="M180 44h10v8h-10z" fill="#9c7a42"/><path d="M212 46H286L278 62H222z" fill="#1f2a33"/><path d="M212 46H286L284 50H214z" fill="#fff"/><path d="M217 56H281L279 60H220z" fill="#b3302a"/><path d="M230 8V46M250 4V46M268 12V46" stroke="#5a4430" stroke-width="2.2"/><path d="M222 14h16v11h-16zM222 27h16v13h-16zM241 9h18v14h-18zM241 25h18v15h-18zM260 18h15v18h-15z" fill="#fffdf4" stroke="#d8cfb8" stroke-width=".8"/><path d="M0 60q7.5 -6 15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0V72H0z" fill="#2f7f93"/><path d="M12 67h20M88 68h24M170 67h22M250 68h22" stroke="#bfe3e8" stroke-width="1.8"/>`),
  paper: '#fcfaf0',
  pen: '#6b3a1c',
  accent: '#a32f22',
  stamp: '#2f7385',
  blank: `<path d="M8 28q16 10 32 0M8 28Q5 18 10 12q4-3 5 1-3-1-3 3M40 28q3-10-2-16-4-3-5 1 3-1 3 3M10 31q14 9 28 0M17 32v3M24 33v3M31 32v3"/>`,
  north: '#ffd97a',
  south: '#fff',
  css: `
  ${buttons(46, 54, -6, (i) => { const [a, b] = [['#b3302a', '#8c1f1c'], ['#a86a1e', '#87510f'], ['#28697c', '#184d5e'], ['#5a4a7a', '#43355f']][i]; return `<path d="M23 1V48" stroke="#4a2c1a" stroke-width="3"/><path d="M6 6H40Q47 22 41 42Q23 37 5 42Q-1 22 6 6z" fill="${a}"/><path d="M6 6H12Q6 22 11 40.5L5 42Q-1 22 6 6zM18 6H28Q29 22 28 39Q23 38.5 18 39Q17 22 18 6zM34 6H40Q47 22 41 42L35 40.5Q40 22 34 6z" fill="${b}"/><path d="M3 5.5H43" stroke="#4a2c1a" stroke-width="3" stroke-linecap="round"/><path d="M2 44Q23 50 44 44Q42 54 33 54H13Q4 54 2 44z" fill="#7a4a26"/><path d="M4 48.5Q23 53 42 48.5" fill="none" stroke="#4a2c1a" stroke-width="1.2"/>` })}
  & .needle { height: 28px; width: 11px; }
  ${book('#fff', `border-radius: 3px 3px 36px 36px / 3px 3px 40px 40px; padding: 0 24px; background: linear-gradient(#fff 5px, #1f2a33 5px calc(100% - 9px), #b3302a 0);`)}`,
}))
