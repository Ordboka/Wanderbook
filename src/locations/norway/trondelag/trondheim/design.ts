import { defineDesign } from '@/core/types'
import { noise, svg, times } from '@/ui/patterns'

// The rose window of Nidaros Cathedral, in its wall of soapstone.
const GLASS = ['#2456b0', '#b3203a', '#2456b0', '#e0a12c']
const petals = (n: number, from: number, to: number, w: number, colour: (i: number) => string) => times(n, (i) => `<path transform="rotate(${(i * 360) / n})" d="M0 ${-from}C${w} ${-from - 3} ${w} ${-to} 0 ${-to}S${-w} ${-from - 3} 0 ${-from}z" fill="${colour(i)}"/>`)

export default defineDesign(() => ({
  about: 'The rose window of Nidaros Cathedral, in a wall of soapstone, which is soft enough to carve. The buttons are small rose windows, and the Wanderbook is a block of the stone.',
  band: svg(104, 72, `${noise(104, 72, '#8f9698', '#666d72', '.05 .07', 5, 2, -0.8)}<path d="M0 3.5h104M0 68.5h104" stroke="#5a6166" stroke-width="3"/><path d="M0 1.5h104M0 66.5h104" stroke="#c3c9ca" stroke-width="1.5"/>
    <g transform="translate(52 36)"><circle r="31" fill="#5a6166"/><circle r="29" fill="#1c2030"/>${petals(16, 15, 28, 5.6, (i) => GLASS[i % 4])}${petals(8, 5, 15, 5.4, (i) => GLASS[(i + 1) % 4])}<circle r="4.4" fill="#ffdc7c"/><circle r="29" fill="none" stroke="#d3d8d8" stroke-width="1.6"/></g>
    ${[0, 104].map((x) => `<g transform="translate(${x} 36)"><circle r="13" fill="#5a6166"/>${petals(4, 1, 12, 7, (i) => GLASS[i])}</g>`).join('')}`),
  paper: '#f8f8f5',
  pen: '#243a70',
  accent: '#9d1f36',
  stamp: '#2456b0',
  blank: `<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="5"/><path d="M24 7v12M24 29v12M7 24h12M29 24h12M12 12l8.500 8.500M27.500 27.500L36 36M36 12l-8.500 8.500M20.500 27.500L12 36"/>`,
  north: '#ff6a72',
  south: '#fff',
  css: `
  & .round { color: #fff; border-radius: 50%; background: radial-gradient(circle, #1f2c57 0 14.5px, #14172a 15px 16.5px, #0000 17px), repeating-conic-gradient(#14172a 0 3deg, #2f69cf 3deg 42deg, #14172a 42deg 45deg, #c42a45 45deg 87deg, #14172a 87deg 90deg, #efb23a 90deg 132deg, #14172a 132deg 135deg, #c42a45 135deg 177deg, #14172a 177deg 180deg); box-shadow: inset 0 0 0 2.5px #7d8589, 0 0 0 1px #c3c9ca; }
  & .round .icon { width: 19px; height: 19px; } & .needle { width: 11px; height: 28px; }
  & .book { color: #1d2430; border-radius: 4px; padding: 0 18px; background: ${svg(300, 100, noise(300, 100, '#bcc3c4', '#8d9598', '.05', 7, 2, -0.9))}; box-shadow: inset 0 2px 1px #fff9, inset 0 -3px 3px #4a515780, inset 0 0 0 1px #6d7579; & span:not(.icon) { color: #1d2430; } }`,
}))
