import { defineDesign } from '@/core/types'
import { svg } from '@/ui/patterns'

// The lines of the metro, and a blue tram.
export default defineDesign(() => ({
  about: 'The lines of the metro as on its map, each with its own colour. The buttons are the stations, and the Wanderbook is one of the blue trams.',
  band: svg(360, 72, `<rect width="360" height="72" fill="#fbfaf5"/>${([['#1aa3dd', 10, 20], ['#ef7d1a', 23, 28], ['#a35bb0', 36, 36], ['#0b4ea2', 49, 44], ['#3aa648', 62, 52]] as [string, number, number][]).map(([c, o, t]) => { const d = Math.abs(o - t); return `<path d="M0 ${o}H80L${80 + d} ${t}H${280 - d}L280 ${o}H360" fill="none" stroke="${c}" stroke-width="6.4" stroke-linejoin="round"/>${[30, 330].map((x) => `<circle cx="${x + (o === 23 || o === 49 ? 14 : 0)}" cy="${o}" r="3.6" fill="#fff" stroke="#1d2530" stroke-width="1.8"/>`).join('')}` }).join('')}${[120, 180, 240].map((x) => `<rect x="${x - 5}" y="14" width="10" height="44" rx="5" fill="#fff" stroke="#1d2530" stroke-width="2.2"/>`).join('')}`),
  paper: '#fff',
  pen: '#1d2530',
  accent: '#0b4ea2',
  stamp: '#0b7fc4',
  blank: `<rect x="9" y="6" width="30" height="34" rx="4"/><path d="M24 6v34M13 13h7v11h-7zM28 13h7v11h-7zM21.500 28v4M26.500 28v4M6 43h36"/>`,
  face: 'Barlow',
  north: '#ffd02e',
  south: '#fff',
  css: `
  & .round { color: #fff; border-radius: 50%; border: 3px solid #fff; background: #ef7d1a; } & .round:nth-child(2) { background: #3aa648; } & .round:nth-child(3) { background: #1d2530; } & .round:nth-child(4) { background: #a35bb0; }
  & .book { color: #fff; height: 42px; margin-bottom: 6px; border-radius: 13px 15px 5px 5px; background: linear-gradient(#0000 79%, #fff 79% 85%, #0b5f9e 85%), #1583c4; box-shadow: inset 0 1.5px 0 #fff8; & span:not(.icon) { color: #fff; } }
  & .book::before { content: ''; position: absolute; left: 50%; top: -9px; width: 26px; height: 9px; background: linear-gradient(#1d2530 2px, #0000 2px), linear-gradient(60deg, #0000 46%, #1d2530 46% 58%, #0000 58%) 0 0 / 50% 100% no-repeat; }
  & .book::after { content: ''; position: absolute; left: 14px; right: 14px; top: 100%; height: 7px; background: radial-gradient(circle at 50% 0, #1d2530 6px, #0000 6.5px) 50% 0 / 36px 7px space no-repeat; background-repeat: space no-repeat; }`,
}))
