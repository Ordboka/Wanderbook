import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The town of roses, and of jazz: roses for notes.
const rose = (x: number, y: number, s: number, c: string, d: string) => `<g transform="translate(${x} ${y}) scale(${s})">${times(6, (i) => `<circle cx="${(6 * Math.cos(i * 1.047)).toFixed(1)}" cy="${(6 * Math.sin(i * 1.047)).toFixed(1)}" r="5.6" fill="${c}" stroke="${d}" stroke-width=".8"/>`)}<circle r="6.5" fill="${c}"/><path d="M-5 1Q-4 -6 2 -5T4 2T-2 3T-1 -1.5T1.5 0" fill="none" stroke="${d}" stroke-width="1.5" stroke-linecap="round"/></g>`
const note = (x: number, y: number, c: string, d: string, up = true) => `<path d="M${x + (up ? 5 : -5)} ${y}v${up ? -32 : 32}" stroke="#5fa667" stroke-width="2.4"/><path d="M${x + (up ? 5 : -5)} ${y + (up ? -16 : 16)}q8 -7 12 -1q-7 5 -12 1z" fill="#5fa667"/>${rose(x, y, 0.82, c, d)}`
export default defineDesign(() => ({
  about: 'Molde is the town of roses and of jazz, so here the notes are roses. The buttons are roses as well. Whether you can play it is another matter.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#17264a"/><path d="M0 16H280M0 26H280M0 36H280M0 46H280M0 56H280" stroke="#8fa3d060" stroke-width="1.2"/>${note(22, 51, '#e2405f', '#8e1737')}${note(58, 41, '#f59ab0', '#b83a5c')}<path d="M99 14L135 9V15L99 20z" fill="#5fa667"/>${note(94, 46, '#e2405f', '#8e1737')}${note(130, 41, '#fbe3c0', '#c98a4a')}${note(170, 51, '#f59ab0', '#b83a5c')}${note(208, 24, '#e2405f', '#8e1737', false)}${note(248, 46, '#fbe3c0', '#c98a4a')}`),
  paper: 'linear-gradient(#fffafa, #fdf1f3)',
  pen: '#8e1f43',
  accent: '#b3203f',
  stamp: '#2b3f73',
  blank: `<path d="M18 40h12l2-14H16zM24 26V12M24 12q-6-2-4-6 4-1 4 6 0-7 4-6 2 4-4 6M24 21q-7 1-8-4M24 19q7 1 8-4"/>`,
  north: '#ffe08a',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, (i) => { const [c, d] = [['#dc3a58', '#8e1737'], ['#c4487a', '#7a1f4c'], ['#b3203f', '#6b0f28'], ['#d4553c', '#86281a']][i]; return `<path d="M3 3L15 8L8 15zM43 3L31 8L38 15zM3 43L15 38L8 31zM43 43L31 38L38 31z" fill="#3f8a4d"/>${times(7, (k) => `<circle cx="${(23 + 12 * Math.cos(k * 0.898 - 1.57)).toFixed(1)}" cy="${(23 + 12 * Math.sin(k * 0.898 - 1.57)).toFixed(1)}" r="10.5" fill="${c}" stroke="${d}" stroke-width="1.2"/>`)}<circle cx="23" cy="23" r="15" fill="${c}"/><path d="M9.5 27Q8 12 21 9M36.5 19Q38 34 25 37M14 34Q23 41 33 33M31 12Q38 16 37 23" fill="none" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/><circle cx="23" cy="23" r="12" fill="${d}" opacity=".5"/>` })}
  & .needle { height: 27px; width: 11px; }
  ${book('#fff', `border-radius: 23px; background: repeating-linear-gradient(#8fa3d055 0 1px, #0000 1px 8px) 0 7px / 100% 33px no-repeat, #17264a; box-shadow: inset 0 0 0 2px #dc3a58, inset 0 0 0 3px #fff6;`)}`,
}))
