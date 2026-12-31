import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Skibladner, the oldest paddle steamer in the world still in service, and the hills of 1994.
export default defineDesign(() => ({
  about: 'Skibladner, the old paddle steamer on Lake Mjøsa, with the ski jumps of the 1994 Olympics on the hill behind. The buttons are her paddle wheels.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#cfe2ec"/><path d="M0 46Q50 18 104 34T210 26T290 46V56H0z" fill="#8fae9f"/><path d="M0 50Q60 34 120 46T240 40T290 50V58H0z" fill="#5d8a6b"/><path d="M206 20L214 22Q222 40 240 46L238 49Q216 42 206 20z" fill="#fff"/><path d="M208 22V46M216 32V46" stroke="#5a6a72" stroke-width="1.6"/><path d="M196 18h12v3h-12z" fill="#5a6a72"/><rect y="54" width="290" height="18" fill="#2f7196"/><path d="M8 64h22M196 62h30M236 68h26M170 68h14" stroke="#b5dcec" stroke-width="1.8"/><path d="M44 48H170L160 62H54z" fill="#fff"/><path d="M47 52H167L165 55H49z" fill="#d6a53a"/><path d="M50 57H164L160 62H54z" fill="#1f2a33"/><path d="M62 41H146V48H62z" fill="#f7f3e6"/><path d="${times(10, (i) => `M${66 + i * 8} 43h4v3h-4z`)}" fill="#3b5566"/><path d="M58 40H150V42H58z" fill="#c9b184"/><path d="M98 14h8v26h-8z" fill="#f4efe0"/><path d="M97 12h10v7h-10z" fill="#1f2a33"/><path d="M104 10Q116 0 128 6T152 3" fill="none" stroke="#f6f6f2" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="102" cy="56" r="10" fill="#b3302a"/><path d="M102 46V66M92 56H112M95 49L109 63M109 49L95 63" stroke="#fff" stroke-width="1.5"/><path d="M90 57a12 12 0 0 1 24 0" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M166 48V34l10 3l-10 3" fill="#c4262e" stroke="#5a4a36"/>`),
  paper: 'linear-gradient(#fdfdf9, #eef5f8)',
  pen: '#1d4d6b',
  accent: '#a32a22',
  stamp: '#2f7196',
  blank: `<path d="M10 12v24q0 4 5 4h20M10 32h28M16 32V20h16v12M16 26h16M34 40q5 0 6-5"/>`,
  north: '#c4262e',
  south: '#27414f',
  css: `
  ${buttons(46, 46, 0, () => `<path d="${times(12, (i) => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return `M${(23 + 15 * c).toFixed(1)} ${(23 + 15 * s).toFixed(1)}L${(23 + 22 * c).toFixed(1)} ${(23 + 22 * s).toFixed(1)}` })}" stroke="#a32a22" stroke-width="5.5"/><circle cx="23" cy="23" r="19.3" fill="none" stroke="#7d1d18" stroke-width="1.6"/><circle cx="23" cy="23" r="16.4" fill="#fdfaf0" stroke="#d6a53a" stroke-width="2"/>`)}
  & .round { color: #1d3d50; } & .needle { height: 28px; width: 11px; }
  ${book('#1d3d50', `border-radius: 4px 4px 46px 16px / 4px 4px 40px 16px; padding-right: 26px; padding-bottom: 5px; background: linear-gradient(#fffdf6 calc(100% - 9px), #d6a53a 0 calc(100% - 7px), #1f2a33 0); box-shadow: inset 0 3px 0 #c9b184;`)}`,
}))
