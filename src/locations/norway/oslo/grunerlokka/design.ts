import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Flat whites, seen from above, in front of the workers’ blocks.
export default defineDesign(() => ({
  about: 'The old blocks of flats where the factory workers lived, with cafés on the ground floor now. The buttons are cups of coffee seen from above, and the Wanderbook is the board with the prices.',
  band: svg(288, 72, `<rect width="288" height="72" fill="#cfe0e6"/>${times(6, (i) => { const x = i * 48, c = ['#e3b56a', '#c9705a', '#a9bfa2', '#e8d9b8', '#8fa9b8', '#d99a8a'][i], a = ['#8f2f2a', '#2f6b52', '#c98a2e', '#2f5a80', '#a33f2c', '#4a6b3a'][i]; return `<path d="M${x} 72V10H${x + 48}V72z" fill="${c}"/><path d="M${x} 6H${x + 48}V11H${x}z" fill="#fff8e8"/><path d="${times(4, (k) => `M${x + 5 + k * 11} 16h6v10h-6zM${x + 5 + k * 11} 31h6v10h-6z`)}" fill="#33475a" stroke="#fff8e8" stroke-width="1.5"/><path d="M${x + 4} 55H${x + 30}V72H${x + 4}z" fill="#ffe3a0"/><path d="M${x + 34} 54h9V72h-9z" fill="${a}"/><path d="M${x + 2} 46H${x + 32}L${x + 34} 54H${x}z" fill="#fff8e8"/><path d="${times(4, (k) => `M${x + 2 + k * 8} 46h4l0 8h-4z`)}" fill="${a}"/>` })}<path d="M10 72V64h12M18 64v8M156 72V64h12M164 64v8" stroke="#3a2a20" stroke-width="1.8" fill="none"/>`),
  paper: '#fdf8ef',
  pen: '#5a341c',
  accent: '#a33f2c',
  stamp: '#2f6b52',
  blank: `<path d="M10 18h24v12q0 9-12 9T10 30zM34 21q7-1 7 5t-8 6M8 43h28"/>`,
  face: 'Oleo Script',
  weight: 400,
  north: '#ffcf7a',
  south: '#fff4dc',
  css: `
  ${buttons(46, 46, 0, (i) => { const c = ['#e9dcc0', '#8fb3a5', '#d98f76', '#9fb6cc'][i]; return `<circle cx="22" cy="23" r="21.7" fill="${c}"/><circle cx="22" cy="23" r="20.5" fill="none" stroke="#fff8" stroke-width="1.2"/><path d="M34 14L41 5" stroke="#fffdf8" stroke-width="7" stroke-linecap="round"/><path d="M34 14L41 5" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="23" r="17.5" fill="#fffdf8"/><defs><radialGradient id="k"><stop stop-color="#7a4522"/><stop offset=".8" stop-color="#5c3014"/><stop offset="1" stop-color="#b5814c"/></radialGradient></defs><circle cx="22" cy="23" r="15.3" fill="url(#k)"/>` })}
  & .round { color: #fff1d6; padding-right: 2px; } & .needle { height: 27px; width: 11px; }
  ${book('#f7f3e6', `border-radius: 4px; border: 4px solid #b98a54; background: radial-gradient(60% 90% at 30% 40%, #fff2, #0000), #2b3230; box-shadow: inset 0 0 0 1px #0006;`)}`,
}))
