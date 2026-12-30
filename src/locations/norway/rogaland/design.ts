import { defineDesign } from '@/core/types'
import { svg } from '@/ui/patterns'

// Sardines, from the canneries of Stavanger.
export default defineDesign(() => ({
  about: 'Sardines, side by side, as they lie in the tin. Stavanger was the sardine capital of Norway. The buttons are the lids, and the Wanderbook is a tin that has been rolled open.',
  band: svg(56, 72, `<defs><linearGradient id="f"><stop stop-color="#33506a"/><stop offset=".3" stop-color="#7fa0b5"/><stop offset=".55" stop-color="#f3f8fa"/><stop offset="1" stop-color="#b9c7cf"/></linearGradient><linearGradient id="t" x2="0" y2="1"><stop stop-color="#f7dc8c"/><stop offset=".5" stop-color="#c9952f"/><stop offset="1" stop-color="#f1cf75"/></linearGradient></defs><rect width="56" height="72" fill="#8a6118"/>${[0, 1].map((i) => `<g transform="${i ? 'rotate(180 42 36)' : ''} translate(${i ? 28 : 0} 0)"><path d="M14 9C24 14 26 34 18 53L23 63H5L10 53C2 34 4 14 14 9z" fill="url(#f)" stroke="#26394a" stroke-width="1.2"/><path d="M6 24Q14 29 22 24" fill="none" stroke="#26394a" stroke-width="1.1"/><circle cx="10.5" cy="18.5" r="2.2" fill="#fff" stroke="#26394a"/><path d="M9 34q2 3 0 6M13 34q2 3 0 6M17 34q2 3 0 6" fill="none" stroke="#26394a70"/></g>`).join('')}<path d="M0 0h56v7H0zM0 65h56v7H0z" fill="url(#t)"/><path d="M0 7h56M0 65h56" stroke="#7d5510" stroke-width="1"/>`),
  paper: '#fff9e8',
  pen: '#a01c1c',
  accent: '#a01c1c',
  stamp: '#23577a',
  blank: `<rect x="8" y="16" width="32" height="18" rx="8"/><path d="M12 22h24M12 28h24M30 16q0-4 5-5"/><circle cx="36" cy="11" r="2.5"/>`,
  face: 'Oleo Script',
  weight: 400,
  size: '25px',
  north: '#b3201c',
  south: '#5a3d0c',
  css: `
  & .round { color: #5a3a08; border-radius: 13px; background: linear-gradient(145deg, #fff0b8, #d9a73e 45%, #f8dc8e 62%, #b98323); box-shadow: inset 0 0 0 2px #fbe6a4, inset 0 0 0 3.5px #9a6c18, inset 0 0 0 5px #f1cf75; & .icon { filter: drop-shadow(0 1px 0 #fff3c4); } }
  & .book { color: #fff3cf; border-radius: 12px; padding: 0 34px 0 17px; background: linear-gradient(90deg, #0000 calc(100% - 24px), #7d5510 0 calc(100% - 23px), #0000 0), linear-gradient(90deg, #0000 calc(100% - 23px), #fff3c4, #c9952f 60%) , #a01c1c; background: linear-gradient(90deg, #0000 calc(100% - 25px), #8a6118 0 calc(100% - 23px), #fff0b8 calc(100% - 16px), #c08a28 calc(100% - 8px), #f1cf75), #a01c1c; box-shadow: inset 0 0 0 2px #f1cf75, inset 0 0 0 3.5px #7d5510; & span:not(.icon) { color: #fff3cf; } }`,
}))
