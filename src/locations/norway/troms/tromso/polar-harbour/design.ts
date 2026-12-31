import { defineDesign } from '@/core/types'
import { book, buttons, svg, times } from '@/ui/patterns'

// Everybody going north left from this quay: brass portholes, and ice outside.
export default defineDesign(() => ({
  about: 'A ship on its way to the ice, a polar bear and a seal. Expeditions and hunters left from this quay. The buttons are the brass portholes of the ship.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#cfe0ea"/><path d="M0 46L40 24L70 36L110 16L150 38L190 22L230 36L262 26L290 46V54H0z" fill="#a9c0d0"/><path d="M40 24l10 6l-12 5l-8 -4zM110 16l12 8l-14 5l-8 -5zM190 22l11 6l-13 4l-7 -4z" fill="#fff"/><rect y="52" width="290" height="20" fill="#26607c"/><path d="M34 46H118L108 62H46z" fill="#2b2f36"/><path d="M34 46H118L116 49H37z" fill="#e9dcc0"/><path d="M42 56H112L108 62H46z" fill="#8c2a22"/><path d="M34 46L22 40M54 8V46M78 2V46M100 12V46" stroke="#5a4430" stroke-width="2.4"/><path d="M54 8L22 40M78 2L54 20M78 2L100 22M100 12L118 46M46 18H62M68 12H88M92 20H108" stroke="#5a4430" stroke-width="1.2"/><path d="M74 14h9v5h-9z" fill="#e9dcc0"/><path d="M84 36h9v10h-9z" fill="#c98a2e"/><path d="M150 64L158 56H206L214 64z" fill="#f4fafc"/><path d="M150 64H214L206 70H160z" fill="#8fc7dc"/><path d="M164 56Q162 46 172 45L190 44Q196 40 201 42L206 46L202 49L197 49L196 56H192V51H176V56H172V51L169 56z" fill="#fff8e4" stroke="#c9b98f" stroke-width=".9"/><circle cx="201" cy="45" r=".9" fill="#222"/><path d="M236 66L242 60H276L282 66z" fill="#f4fafc"/><path d="M246 60Q248 53 260 55L268 50Q273 50 272 55Q268 60 262 60z" fill="#6b7780"/><path d="M4 64h20M124 58h16M220 58h12M120 69h22" stroke="#b5dbe8" stroke-width="1.8"/>`),
  paper: '#fbfaf3',
  pen: '#1d4a62',
  accent: '#8c4a10',
  stamp: '#26607c',
  blank: `<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="11"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6"/>`,
  face: 'Stardos Stencil',
  size: '22px',
  north: '#ffcf7a',
  south: '#fff',
  css: `
  ${buttons(46, 46, 0, () => `<defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#ffeeb0"/><stop offset=".5" stop-color="#c99a3a"/><stop offset="1" stop-color="#80560f"/></linearGradient><linearGradient id="w" x2="0" y2="1"><stop stop-color="#5f93ad"/><stop offset=".62" stop-color="#2f6680"/><stop offset=".63" stop-color="#174a63"/><stop offset="1" stop-color="#0d3448"/></linearGradient></defs><circle cx="23" cy="23" r="22.7" fill="url(#b)"/><circle cx="23" cy="23" r="22" fill="none" stroke="#6b480c" stroke-width=".8"/><path d="${times(8, (k) => { const a = k * Math.PI / 4 + 0.39; return `M${(23 + 19.3 * Math.cos(a)).toFixed(1)} ${(23 + 19.3 * Math.sin(a)).toFixed(1)}h.1` })}" stroke="#6b480c" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="23" r="15.7" fill="url(#w)" stroke="#6b480c" stroke-width="1.4"/><path d="M11 30l5 -4l5 3l4 -2l5 4l5 -2" fill="none" stroke="#eaf6fa" stroke-width="1.5" opacity=".55"/>`)}
  & .needle { height: 28px; width: 11px; }
  ${book('#fbe9c0', `border-radius: 4px; background: radial-gradient(circle 2px at 8px 8px, #ffe9a8 90%, #0000), radial-gradient(circle 2px at calc(100% - 8px) 8px, #ffe9a8 90%, #0000), radial-gradient(circle 2px at 8px calc(100% - 8px), #ffe9a8 90%, #0000), radial-gradient(circle 2px at calc(100% - 8px) calc(100% - 8px), #ffe9a8 90%, #0000), linear-gradient(#1d3f55, #12293a); box-shadow: inset 0 0 0 2.5px #c99a3a, inset 0 0 0 3.5px #6b480c;`)}`,
}))
