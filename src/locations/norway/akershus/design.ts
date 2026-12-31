import { defineDesign } from '@/core/types'
import { svg, times, noise } from '@/ui/patterns'

// The constitution of 1814: parchment, a ribbon and sealing wax.
export default defineDesign(() => ({
  about: 'The ribbon has the colours of the flag, and the buttons are red sealing wax. That is how you finish an important paper, and the constitution of 1814 was written here, at Eidsvoll.',
  band: svg(120, 72, `<rect width="120" height="72" fill="#c8232f"/><path d="M0 19h120v34H0z" fill="#fff"/><path d="M0 27h120v18H0z" fill="#1f3d86"/><defs><linearGradient id="s"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".22" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".36"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs><rect width="120" height="72" fill="url(#s)"/><path d="${times(24, (i) => `M0 ${i * 3}h120`)}" stroke="#0000001a" stroke-width=".7"/>`),
  paper: svg(400, 300, noise(400, 300, '#f9efd8', '#ecd9ad', '.012 .02', 5, 1.5, -.55)),
  pen: '#4a2c17',
  accent: '#a11d22',
  stamp: '#a11d22',
  blank: `<rect x="10" y="10" width="28" height="30" rx="1"/><path d="M15 17h18M15 22h18M15 27h12"/><circle cx="31" cy="34" r="3.5"/><path d="M29 37l-1 6 3-2 3 2-1-6"/>`,
  face: 'IM Fell English',
  weight: 400,
  size: '27px',
  north: '#ffd9c9',
  south: '#6b0f12',
  css: `
  & .round { color: #ffe3d3; border-radius: 48% 52% 55% 45% / 52% 46% 54% 48%; background: radial-gradient(circle at 50% 46%, #a8191f 0 54%, #7e0f14 57% 60%, #c02a2e 63%, #9c161b); box-shadow: inset 2px 3px 4px #ff9d8c80, inset -2px -3px 5px #4a0508a0; & .icon { filter: drop-shadow(0 1px 0 #5a080b); } }
  & .round:nth-child(even) { border-radius: 55% 45% 47% 53% / 46% 54% 46% 54%; }
  & .book { color: #4a2c17; border-radius: 3px; padding: 0 20px; background: linear-gradient(90deg, #b98f52, #f6e3b8 9px, #d9b978 14px, #0000 15px calc(100% - 15px), #d9b978 calc(100% - 14px), #f6e3b8 calc(100% - 9px), #b98f52), #f8ecd0; & span:not(.icon) { color: #4a2c17; } }`,
}))
