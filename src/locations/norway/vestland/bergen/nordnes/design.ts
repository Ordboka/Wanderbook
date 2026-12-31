import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The aquarium at the end of Nordnes: the penguins, and the sea pool next door.
const penguin = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0Q-15 -26 -5 -36Q0 -41 5 -36Q15 -26 9 0z" fill="#1c2530"/><path d="M-6 -1Q-9 -20 0 -27Q9 -20 6 -1z" fill="#fff"/><path d="M-9.5 -22Q-16 -14 -13 -6zM9.5 -22Q16 -14 13 -6z" fill="#1c2530"/><path d="M-2.5 -32.5h5l-2.5 5z" fill="#f08a24"/><circle cx="-3.2" cy="-34" r="1.1" fill="#fff"/><circle cx="3.2" cy="-34" r="1.1" fill="#fff"/><path d="M-8 0h6M2 0h6" stroke="#f08a24" stroke-width="3" stroke-linecap="round"/></g>`
export default defineDesign(() => ({
  about: 'The penguins at the aquarium, which lies at the very end of Nordnes. One of them is on its way in. The buttons are penguins that stand still, for once.',
  band: svg(260, 72, `<rect width="260" height="72" fill="#a9dbe8"/><rect y="50" width="260" height="22" fill="#1f86a6"/><path d="M0 56q8 -4 16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0t16.25 0" fill="none" stroke="#d6f3f8" stroke-width="2"/><path d="M4 60L10 46Q60 38 128 45L136 60z" fill="#8d9296"/><path d="M10 46Q60 38 128 45L126 49Q60 43 12 50z" fill="#c4c9c9"/>${penguin(28, 45, 0.95)}${penguin(52, 43, 0.8)}${penguin(75, 43, 0.9)}${penguin(98, 44, 0.75)}<g transform="rotate(118 160 34)">${penguin(160, 50, 0.85)}</g><path d="M186 50q-3 -10 -8 -13M192 50q0 -12 2 -17M198 50q4 -8 9 -11" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M222 65q10 -7 20 0q-10 7 -20 0zM242 65l6 -4v8z" fill="#dfe9ee"/>`),
  paper: 'linear-gradient(#f6fcfd, #eaf6f9)',
  pen: '#14506b',
  accent: '#a34a0c',
  stamp: '#1f86a6',
  blank: `<path d="M24 6c7 0 12 12 12 21a12 12 0 0 1-24 0C12 18 17 6 24 6z"/><path d="M8 43h32"/>`,
  north: '#e8641c',
  south: '#1c2530',
  css: `
  ${buttons(46, 54, 10, () => `<path d="M10 51.5h10M26 51.5h10" stroke="#f08a24" stroke-width="5" stroke-linecap="round"/><path d="M7 25Q-2 34 2.5 45L10 36zM39 25Q48 34 43.5 45L36 36z" fill="#111922"/><path d="M23 1Q34 1 36 12Q43 22 42 35Q41 51 23 51T4 35Q3 22 10 12Q12 1 23 1z" fill="#1f2a36"/><path d="M23 17Q38 19 38.5 34Q38 48 23 48T7.5 34Q8 19 23 17z" fill="#fff"/><circle cx="17.5" cy="9" r="2.3" fill="#fff"/><circle cx="28.5" cy="9" r="2.3" fill="#fff"/><circle cx="18" cy="9.3" r="1.1"/><circle cx="28" cy="9.3" r="1.1"/><path d="M19.5 11.5h7L23 17z" fill="#f08a24"/>`)}
  & .round { color: #1f2a36; } & .needle { height: 27px; }
  ${book('#fff', `border-radius: 8px; background: ${svg(48, 12, '<path d="M0 7q6 -6 12 0t12 0t12 0t12 0" fill="none" stroke="#c9f0f7" stroke-width="2"/>')} 0 1px / 48px 10px repeat-x, linear-gradient(#1a7f9f, #0d5470); box-shadow: inset 0 0 0 3px #e9eef0, inset 0 0 0 4px #0004;`)}`,
}))
