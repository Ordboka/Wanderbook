import { defineDesign } from '@/core/types'
import { svg, noise } from '@/ui/patterns'

// Carved like a Viking ship. The ring chain was found at Borre.
export default defineDesign(() => ({
  about: 'A ring chain, which has no beginning and no end. The pattern was found on bronze from a Viking ship grave at Borre, and a whole style is named after the place. The buttons are Viking shields.',
  band: svg(96, 72, (() => { const wave = (s: number, a: number, b: number) => { let d = ''; for (let x = a; x <= b; x += 2) d += `${d ? 'L' : 'M'}${x} ${(36 + s * 17 * Math.sin(x / 48 * Math.PI)).toFixed(1)}`; return d }, rope = (d: string) => `<path d="${d}" fill="none" stroke="#2c1808" stroke-width="13"/><path d="${d}" fill="none" stroke="#c08b4e" stroke-width="8.6"/><path d="${d}" fill="none" stroke="#e6bd82" stroke-width="2"/>`, ring = (x: number) => rope(`M${x} 25a11 11 0 1 0 .01 0`); return `${noise(96, 72, '#5b371b', '#38200d', '.01 .16', 6)}${rope(wave(1, -4, 100))}${ring(24)}${ring(72)}${rope(wave(-1, -4, 100))}${rope(wave(1, 38, 58))}${rope(wave(1, 12, 36))}${rope(wave(-1, 14, 22))}<path d="M0 4h96M0 68h96" stroke="#c08b4e" stroke-width="3.5"/><path d="M0 7h96M0 65h96" stroke="#2c1808" stroke-width="1.5"/>` })()),
  paper: svg(400, 300, noise(400, 300, '#f8eed9', '#ead8b4', '.02', 12, 1.5, -.55)),
  pen: '#4b2a10',
  accent: '#9b2a1c',
  stamp: '#9b2a1c',
  blank: `<path d="M6 40q18-24 36 0zM24 28v-6M4 44h40M20 40v-5h8v5"/>`,
  face: 'Almendra',
  weight: 700,
  size: '25px',
  north: '#ffcf57',
  south: '#f4e6c8',
  css: `
  & .round { color: #fff2d8; border-radius: 50%; background: radial-gradient(circle, #0000 0 18.5px, #3b2412 19px), conic-gradient(#a92b1d 90deg, #26201c 0 180deg, #a92b1d 0 270deg, #26201c 0); box-shadow: inset 0 0 0 2px #8b8f94, inset 0 0 0 3px #4a4e52; }
  & .round:nth-child(2) { background: radial-gradient(circle, #0000 0 18.5px, #3b2412 19px), conic-gradient(#1f5a78 90deg, #b8801f 0 180deg, #1f5a78 0 270deg, #b8801f 0); } & .round:nth-child(4) { background: radial-gradient(circle, #0000 0 18.5px, #3b2412 19px), conic-gradient(#b8801f 90deg, #7d1f16 0 180deg, #b8801f 0 270deg, #7d1f16 0); } & .round .icon { filter: drop-shadow(0 0 1.5px #000); }
  & .book { color: #fff0d2; padding: 0 20px; border-radius: 4px 22px 22px 4px; background: linear-gradient(#0000 5px, #c08b4e 5px 7px, #0000 7px calc(100% - 7px), #c08b4e calc(100% - 7px) calc(100% - 5px), #0000 0), ${svg(300, 100, noise(300, 100, '#5b371b', '#38200d', '.006 .14', 6))}; & span:not(.icon) { color: #fff0d2; } }`,
}))
