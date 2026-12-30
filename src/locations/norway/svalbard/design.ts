import { defineDesign } from '@/core/types'
import { buttons, svg, noise } from '@/ui/patterns'

// The tracks of somebody big, on the ice.
export default defineDesign(() => ({
  about: 'Tracks in the snow, and whoever made them is big. Polar bears can turn up anywhere on Svalbard. The buttons are paws. No bear has been disturbed.',
  band: svg(150, 72, (() => { const paw = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-7-3C-7-9 2-10 4-6C5-3 5 3 4 6C2 10-7 9-7 3C-5 1-5-1-7-3z"/>${[-58, -30, 0, 30, 58].map((t) => { const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180); return `<ellipse transform="translate(${(-1 + 10.5 * c).toFixed(1)} ${(10.5 * s).toFixed(1)}) rotate(${t * .5})" rx="2.7" ry="2.1"/><path transform="translate(${(-1 + 14.6 * c).toFixed(1)} ${(14.6 * s).toFixed(1)}) rotate(${t * .5})" d="M-1-.7L2 0L-1 .7z"/>` }).join('')}</g>`; return `<defs><linearGradient id="i" x2="0" y2="1"><stop stop-color="#7fb9d8"/><stop offset=".24" stop-color="#c8e4f1"/><stop offset=".3" stop-color="#eff8fc"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="150" height="72" fill="url(#i)"/><path d="M0 19l16-13 14 9 20-13 22 14 13-8 20 11 17-15 28 15V21H0z" fill="#fff"/><path d="M16 6l5 13 9-4zM50 2l7 17 15-3zM85 8l5 11 15-0zM122 4l4 15h24z" fill="#a9d0e4"/><g fill="#6f9fba">${paw(20, 56, 4)}${paw(57, 38, -4)}${paw(95, 56, 3)}${paw(132, 38, -5)}</g>` })()),
  paper: 'linear-gradient(#eef7fb, #fff 60%)',
  pen: '#1d4157',
  accent: '#a5281f',
  stamp: '#3f86ab',
  blank: `<path d="M12 42V12h24v30M8 42h32M16 42V17h16v25M24 17v25M21 29v3M27 29v3M12 12l3-6h18l3 6"/>`,
  face: 'Stardos Stencil',
  size: '24px',
  north: '#d3302a',
  south: '#2d5a74',
  css: `
  ${buttons(46, 54, 15, () => `<defs><linearGradient id="i" x2=".5" y2="1"><stop stop-color="#fff"/><stop offset=".6" stop-color="#d3ecf7"/><stop offset="1" stop-color="#94c8e1"/></linearGradient></defs><g fill="url(#i)" stroke="#5f9fbf" stroke-width="1.2"><ellipse cx="6" cy="19" rx="4.6" ry="6.4" transform="rotate(-24 6 19)"/><ellipse cx="16.5" cy="10.5" rx="5" ry="7" transform="rotate(-8 16.5 10.5)"/><ellipse cx="29.5" cy="10.5" rx="5" ry="7" transform="rotate(8 29.5 10.5)"/><ellipse cx="40" cy="19" rx="4.6" ry="6.4" transform="rotate(24 40 19)"/><path d="M23 19Q37 19 42 31Q46 45 35 51Q29 54 23 52Q17 54 11 51Q0 45 4 31Q9 19 23 19z"/></g><path d="M3 11L1.5 7M15.5 3L15 0M30.5 3L31 0M43 11L44.5 7" stroke="#2d5a74" stroke-width="1.8" stroke-linecap="round"/>`)}
  & .round { color: #1d4a66; } & .needle { height: 29px; }
  & .book { color: #2c1d10; border-radius: 3px; background: linear-gradient(90deg, #8a5f30 6px, #0000 6px calc(100% - 6px), #8a5f30 0), ${svg(300, 100, noise(300, 100, '#dcb57c', '#b98a4d', '.006 .2', 14))}; box-shadow: inset 0 0 0 1px #6e4a24; padding: 0 19px; font-family: 'Stardos Stencil', var(--sign); & span:not(.icon) { color: #2c1d10; font-family: var(--sign); } }`,
}))
