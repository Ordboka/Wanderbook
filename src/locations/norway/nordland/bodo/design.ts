import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Saltstraumen, where the sea spins, and a sea eagle over it.
const whirl = (x: number, y: number, r: number) => `<g fill="none" stroke="#dff5f3" stroke-width="2.2" stroke-linecap="round">${times(3, (k) => { const a = k * 2.094, c = (p: number, t: number) => `${(x + p * Math.cos(t)).toFixed(1)} ${(y + p * 0.5 * Math.sin(t)).toFixed(1)}`; return `<path d="M${c(r, a)}Q${c(r * 1.05, a + 0.9)} ${c(r * 0.66, a + 1.5)}T${c(r * 0.24, a + 3)}"/>` })}</g><ellipse cx="${x}" cy="${y}" rx="${r * 0.2}" ry="${r * 0.1}" fill="#06303a"/>`
export default defineDesign(() => ({
  about: 'Saltstraumen, where the tide squeezes through a narrow strait and the sea begins to spin, with a sea eagle above it. The buttons are whirlpools.',
  band: svg(280, 72, `<rect width="280" height="72" fill="#bcd9de"/><path d="M0 30L34 14L60 24L96 8L130 26L170 12L206 24L240 10L280 30V40H0z" fill="#7f9fa9"/><path d="M96 8l8 6l-10 5l-6 -4zM240 10l7 6l-9 3l-7 -3zM34 14l7 3l-9 4z" fill="#fff"/><rect y="34" width="280" height="38" fill="#157a80"/><path d="M0 34H280V38Q240 42 200 38T120 39T40 38T0 38z" fill="#4f7a4c"/>${whirl(52, 56, 34)}${whirl(214, 57, 36)}${whirl(134, 60, 20)}<path d="M134 20Q118 8 100 14Q112 15 118 22Q126 28 132 27L128 33L136 31L144 33L140 27Q148 28 156 22Q162 15 174 14Q156 8 140 20z" fill="#4a3728"/><path d="M134 20h6l-1 -5h-4z" fill="#f2ead8"/><path d="M136 15h3l-1.5 -3z" fill="#f0b52e"/><path d="M130 33l6 -2l6 2l-6 3z" fill="#f2ead8"/>`),
  paper: 'linear-gradient(#fbfefd, #e8f4f3)',
  pen: '#0f5a60',
  accent: '#0b6a72',
  stamp: '#157a80',
  blank: `<path d="M10 28q14 12 28 0M8 26q16 6 32 0M14 33l-5 5M34 33l5 5M18 36l-2 6M30 36l2 6M16 25l3-4M24 27v-5M32 25l-3-4"/>`,
  north: '#ffd34d',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, (i) => { const pt = (r: number, a: number) => `${(23 + r * Math.cos(a + i * 0.2)).toFixed(1)} ${(23 + r * Math.sin(a + i * 0.2)).toFixed(1)}`, n = 7, st = Math.PI * 2 / n; return `<defs><radialGradient id="w"><stop stop-color="#04404a"/><stop offset=".6" stop-color="#0d6c74"/><stop offset="1" stop-color="#2fa9a6"/></radialGradient></defs><path d="M${pt(22.8, 0)}${times(n, (k) => `Q${pt(21.5, st * (k + 0.55))} ${pt(17.5, st * (k + 1))}L${pt(22.8, st * (k + 1))}`)}z" fill="url(#w)"/><path d="${times(n, (k) => `M${pt(22, st * k)}Q${pt(20.5, st * (k + 0.6))} ${pt(14, st * (k + 1.05))}`)}" fill="none" stroke="#e6fbf8" stroke-width="1.9" stroke-linecap="round"/>` })}
  & .needle { height: 28px; width: 11px; }
  ${book('#fff', `border-radius: 23px; background: ${svg(56, 46, '<path d="M0 7q7 -6 14 0t14 0t14 0t14 0M0 41q7 -6 14 0t14 0t14 0t14 0" fill="none" stroke="#e6fbf8" stroke-width="2"/>')} 0 0 / 56px 100%, linear-gradient(#168a8c, #08505a);`)}`,
}))
