import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// The opera of white marble, and the houses they call Barcode.
export default defineDesign(() => ({
  about: 'The Opera, which you can walk on, and the row of tall narrow houses called Barcode. The buttons are the slanting white sides of the Opera, and the Wanderbook is, of course, a barcode.',
  band: svg(292, 72, (() => { let x = 0; const W = [22, 14, 26, 12, 20, 16, 24, 13, 21], H = [48, 40, 54, 44, 50, 36, 52, 42, 46], C = ['#20262e', '#e9edf0', '#39444f', '#b8c3cb', '#15191f', '#dfe5e8', '#4d5a66', '#f4f6f7', '#2a323b']; return `<rect width="292" height="72" fill="#bfd9e6"/>` + W.map((w, i) => { const at = x; x += w + 3; const top = 58 - H[i], dark = i % 2 === 0; return `<path d="M${at} ${top}h${w}V58h${-w}z" fill="${C[i]}"/><path d="${times(Math.floor((H[i] - 6) / 5), (r) => times(Math.floor((w - 3) / 4), (c) => ((r * 5 + c * 3 + i) % 4 ? `M${at + 2.5 + c * 4} ${top + 3 + r * 5}h2.4v3h-2.4z` : '')))}" fill="${dark ? '#ffe6a0' : '#5d7383'}"/>` }).join('') + `<path d="M192 58L232 34H268L292 58z" fill="#f7f9f9"/><path d="M232 34H262V20H238z" fill="#fff"/><path d="M236 36H264V54H224z" fill="#8fc3d6"/><path d="M243 36V54M250 36V54M257 36V54" stroke="#fff"/><path d="M192 58L232 34L228 58z" fill="#dfe6e8"/><rect y="57" width="292" height="15" fill="#2f6c8c"/><path d="M10 63h26M70 67h34M140 62h20M216 66h40" stroke="#b9dbe8" stroke-width="1.8"/><path d="M168 66l10 -12l3 7l8 -4l-5 10z" fill="#d9f1f7" stroke="#7fb6c9"/>` })()),
  paper: 'linear-gradient(115deg, #fff 60%, #f1f4f5 60%)',
  pen: '#1f2c38',
  accent: '#1d6480',
  stamp: '#1f2c38',
  blank: `<path d="M6 42h36M9 42V14h6v28M19 42V8h8v34M31 42V18h7v24"/>`,
  face: 'Barlow',
  size: '22px',
  north: '#c4362a',
  south: '#1f2c38',
  css: `
  ${buttons(46, 48, 2, (i) => { const p = ['M1 47L8 14L45 2V47z', 'M1 47V9L40 2L45 47z', 'M1 47L5 4L45 11V47z', 'M1 47V3L38 8L45 47z'][i]; return `<path d="${p}" fill="#fbfcfc"/><path d="${['M8 14L45 2V12L6 23z', 'M1 9L40 2L41 11L1 18z', 'M5 4L45 11V20L4 13z', 'M1 3L38 8L40 17L1 12z'][i]}" fill="#d9e1e4"/><path d="M14 24L12 47M31 20L33 47M3 36H45" stroke="#c4ced2" stroke-width=".9"/><path d="M1 44.5H45V47.5H1z" fill="#6fb0c8"/><path d="${p}" fill="none" stroke="#aebcc3" stroke-width=".9"/>` })}
  & .round { color: #1f2c38; padding-top: 8px; } & .needle { height: 29px; }
  ${book('#1f2c38', `padding: 0 34px 0 32px; background: linear-gradient(90deg, #15191f 0 5px, #fff 5px 8px, #15191f 8px 10px, #fff 10px 14px, #15191f 14px 20px, #fff 20px 22px, #15191f 22px 23px, #0000 23px calc(100% - 25px), #15191f 0 calc(100% - 23px), #fff 0 calc(100% - 20px), #15191f 0 calc(100% - 14px), #fff 0 calc(100% - 12px), #15191f 0 calc(100% - 9px), #fff 0 calc(100% - 5px), #15191f 0), #fff;`)}`,
}))
