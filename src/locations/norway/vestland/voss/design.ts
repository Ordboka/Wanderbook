import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The week everybody jumps: parachutes, and a wind sock.
const chute = (x: number, y: number, s: number, a: string, b: string) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0L0 18L14 0M-5 0L0 18L5 0" fill="none" stroke="#41525e" stroke-width=".9"/><path d="M-15 1Q-14 -14 0 -14T15 1Q10 -3 5 1Q0 -3 -5 1Q-10 -3 -15 1z" fill="${a}"/><path d="M-5 1Q-5 -10 0 -14Q5 -10 5 1Q0 -3 -5 1z" fill="${b}"/><circle cx="0" cy="18" r="2.2" fill="#2b3742"/><path d="M0 19v5" stroke="#2b3742" stroke-width="3" stroke-linecap="round"/></g>`
export default defineDesign(() => ({
  about: 'Every June, the extreme sports week fills the sky over Voss with parachutes. The buttons are parachutes too, and the Wanderbook is a wind sock, which shows the jumpers where the wind is coming from.',
  band: svg(290, 72, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#5fa9dc"/><stop offset="1" stop-color="#dff0f7"/></linearGradient></defs><rect width="290" height="72" fill="url(#s)"/><path d="M20 16q6 -8 14 -3q8 -6 13 3zM168 12q6 -7 13 -3q8 -5 12 3zM240 30q5 -6 11 -2q7 -5 11 2z" fill="#fff"/><path d="M0 60L40 38L70 50L110 30L150 52L196 36L236 52L262 42L290 60V72H0z" fill="#6f9a7a"/><path d="M110 30l10 7l-12 5l-8 -5zM196 36l9 5l-11 4l-6 -4z" fill="#fff"/><path d="M0 72V64Q70 54 145 62T290 64V72z" fill="#4f8a4e"/>${chute(36, 30, 1, '#d8392c', '#ffd34d')}${chute(88, 17, 0.8, '#2f7fc4', '#fff')}${chute(140, 34, 0.95, '#f0a02c', '#fff')}${chute(206, 20, 1, '#8a4a9c', '#ffd34d')}${chute(262, 26, 0.82, '#2f9a6a', '#fff')}`),
  paper: 'linear-gradient(#f7fcff, #fdfdf8)',
  pen: '#1c5a8a',
  accent: '#b3301f',
  stamp: '#4f8a4e',
  blank: `<path d="M6 22q2-14 18-14t18 14q-4-4-9 0-4-4-9 0-5-4-9 0-5-4-9 0zM6 22l17 18M42 22L25 40M15 22l8 18M33 22l-8 18M20 40h8v3h-8z"/>`,
  north: '#ffe28a',
  south: '#fff',
  css: `
  ${buttons(46, 54, -13, (i) => { const [a, b] = [['#d8392c', '#a81f18'], ['#2f7fc4', '#1a5894'], ['#8a4a9c', '#64306f'], ['#2a8a5e', '#166341']][i]; return `<path d="M2 34L23 49L44 34M15 36L23 49L31 36" fill="none" stroke="#fff" stroke-width="1.3"/><circle cx="23" cy="48" r="3" fill="#2b3742"/><path d="M23 50V54M23 51L18 47M23 51L28 47" stroke="#2b3742" stroke-width="2.6" stroke-linecap="round"/><path d="M1 36Q0 1 23 1T45 36Q38 30 31 36Q23 30 15 36Q8 30 1 36z" fill="${a}"/><path d="M1 36Q0 6 18 1.5Q8 10 8 33Q4 33 1 36zM45 36Q46 6 28 1.5Q38 10 38 33Q42 33 45 36z" fill="${b}"/><path d="M4 26Q5 8 17 3.5" fill="none" stroke="#fff6" stroke-width="1.6" stroke-linecap="round"/>` })}
  & .needle { height: 29px; width: 11px; }
  ${book('#8c1d14', `padding: 0 30px 0 24px; background: linear-gradient(90deg, #e0452f 0 16px, #0000 16px calc(100% - 26px), #e0452f 0 calc(100% - 13px), #fff 0), linear-gradient(#fff 60%, #e9eef2); clip-path: polygon(0 0, 100% 7px, 100% calc(100% - 7px), 0 100%); box-shadow: inset 3px 0 0 #5b6670;`)}`,
}))
