import { defineDesign } from '@/core/types'
import { svg } from '@/ui/patterns'

// Art Nouveau glass, as in Ålesund after the fire of 1904.
export default defineDesign(() => ({
  about: 'Coloured glass in the style called Art Nouveau, with flowers and long soft curves. It was the latest fashion when Ålesund was built again after the fire of 1904. The buttons are windows from the same houses.',
  band: svg(112, 72, (() => { const L = 'stroke="#1d3a3a" stroke-width="2.4" stroke-linejoin="round"', side = `<path d="M56 70C36 68 28 52 8 46C12 62 30 74 56 74z" fill="#3f8f7a" ${L}/><path d="M56 44C40 42 34 28 38 15C48 20 55 30 56 44z" fill="#e9a23b" ${L}/>`; return `<rect width="112" height="72" fill="#cfe6dc"/><path d="M0 12C26 12 30 3 56 3S86 12 112 12V0H0z" fill="#e8c768" ${L}/><path d="M0 72V34C10 30 18 38 28 34S46 28 56 34S74 38 84 34S102 30 112 34V72z" fill="#5fb0b0" ${L}/><path d="M0 72V52C12 47 18 56 28 52S46 46 56 52S74 56 84 52S102 47 112 52V72z" fill="#2c7d8c" ${L}/>${side}<g transform="matrix(-1 0 0 1 112 0)">${side}</g><path d="M56 72V44" ${L}/><path d="M56 11C46 20 46 34 56 45C66 34 66 20 56 11z" fill="#c8453a" ${L}/><path d="M0 12V34M112 12V34" ${L}/>` })()),
  paper: '#fbfaf0',
  pen: '#1f5a5e',
  accent: '#b03a30',
  stamp: '#2c7d8c',
  blank: `<path d="M12 42V20Q12 6 24 6t12 14v22zM24 6v36M12 24h24M16 24q0-10 8-10t8 10"/>`,
  face: 'Federo',
  weight: 400,
  size: '26px',
  north: '#c8453a',
  south: '#1d3a3a',
  css: `
  & .round { color: #1d3a3a; border-radius: 22px 22px 7px 7px; border: 3px solid #1d3a3a; background: linear-gradient(150deg, #ffffffa0, #fff0 45%), linear-gradient(#e8c768 34%, #1d3a3a 34% 37%, #0000 37%), #8fcfc4; } & .round:nth-child(even) { background: linear-gradient(150deg, #ffffffa0, #fff0 45%), linear-gradient(#0000 70%, #1d3a3a 70% 73%, #5fb0b0 73%), #f0d58a; } & .round:has(.needle) { border-radius: 50%; background: linear-gradient(150deg, #ffffffb0, #fff0 45%), #cfe6dc; }
  @media (max-width: 700px) { --pane: 11px; }
  & .book { color: #1d3a3a; border: 3px solid #1d3a3a; border-radius: 22px 22px 7px 7px; padding: 0 18px; background: linear-gradient(150deg, #ffffffa0, #fff0 45%), linear-gradient(90deg, #8fcfc4 var(--pane, 41px), #1d3a3a var(--pane, 41px) calc(var(--pane, 41px) + 2.5px), #f3dfa0 0); & .icon { margin: 0 14px 0 -4px; } & span:not(.icon) { color: #1d3a3a; } }`,
}))
