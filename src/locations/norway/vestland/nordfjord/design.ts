import { defineDesign } from '@/core/types'
import { book, buttons, svg } from '@/ui/patterns'

// The blue ice of Briksdalsbreen, coming down to a green lake.
export default defineDesign(() => ({
  about: 'Briksdalsbreen, an arm of a big glacier, coming down to a green lake. Thick ice looks blue because it swallows the red in the light. The buttons are lumps of the ice.',
  band: svg(290, 72, `<rect width="290" height="72" fill="#bcd6e6"/><path d="M0 8L60 2L96 12L200 10L236 0L290 8V72H0z" fill="#e9f4f9"/><path d="M0 72V12L46 10L78 24L96 44L118 72zM290 72V10L250 12L214 26L192 46L172 72z" fill="#5d6870"/><path d="M0 40L40 34L70 50L84 72H0zM290 42L250 36L222 52L204 72H290z" fill="#4c7a4e"/><path d="M78 22L110 12L146 16L180 10L214 24L192 44L176 62H112L96 42z" fill="#8fd0ec"/><path d="M78 22L110 12L146 16L180 10L214 24L196 30L180 24L160 32L142 24L122 32L104 24z" fill="#f4fbfe"/><path d="M104 28L112 40L108 54M122 34L128 46L122 60M142 28L146 44L142 60M160 34L156 48L162 60M180 28L172 42L176 54M94 34L120 42L146 38L172 44L198 34M106 50L130 54L156 50L180 52" fill="none" stroke="#2f8fc0" stroke-width="2.2" stroke-linejoin="round"/><path d="M112 62L118 54L126 60L134 52L142 60L150 53L158 60L168 54L176 62z" fill="#c9ecf9"/><path d="M60 62Q145 54 230 62L240 72H50z" fill="#3fa08f"/><path d="M100 67h26M150 66h34M80 70h14" stroke="#c9f0e6" stroke-width="1.8"/><path d="M128 64l7 -4l5 4zM194 68l6 -4l6 4z" fill="#eaf8fd"/>`),
  paper: 'linear-gradient(#fcfeff, #e6f3f8)',
  pen: '#17597e',
  accent: '#1c6b5e',
  stamp: '#2f8fc0',
  blank: `<path d="M13 8h5q-7 16 0 25 6 6 12 0 7-9 0-25h5q8 20-1 30-10 8-20 0-9-10-1-30z"/><circle cx="13.4" cy="18" r="0.8"/><circle cx="13.8" cy="27" r="0.8"/><circle cx="34.6" cy="18" r="0.8"/><circle cx="34.2" cy="27" r="0.8"/>`,
  north: '#d0402e',
  south: '#17456b',
  css: `
  ${buttons(46, 50, 0, (i) => { const p = ['M3 14L16 2L34 5L44 17L42 38L29 48L10 45L2 31z', 'M8 6L28 2L43 11L44 33L34 47L14 48L3 36L2 17z', 'M4 11L20 2L38 6L45 24L38 43L21 48L6 41L1 25z', 'M12 3L33 3L44 15L43 36L31 48L13 46L2 34L3 14z'][i]; return `<defs><linearGradient id="i" x2=".6" y2="1"><stop stop-color="#f7fdff"/><stop offset=".5" stop-color="#b5e2f4"/><stop offset="1" stop-color="#5fb4dc"/></linearGradient><clipPath id="c"><path d="${p}"/></clipPath></defs><path d="${p}" fill="url(#i)"/><g clip-path="url(#c)"><path d="M0 0H22L12 14L0 22z" fill="#fff" opacity=".85"/><path d="M46 20L36 30L38 50H46z" fill="#3f97c6" opacity=".55"/><path d="M0 30L10 36L14 50H0z" fill="#7cc4e4" opacity=".8"/><path d="M12 14L36 30M10 36L36 30" stroke="#fff" stroke-width=".8" opacity=".6"/></g><path d="${p}" fill="none" stroke="#fff" stroke-width="1.6"/>` })}
  & .round { color: #123f61; } & .needle { height: 32px; }
  ${book('#123f61', `background: linear-gradient(100deg, #fff9 0 12%, #0000 12% 38%, #ffffff70 38% 52%, #0000 52% 76%, #3f97c640 76%), linear-gradient(#eefaff, #9fd8f0); clip-path: polygon(0 22%, 5% 0, 38% 5%, 70% 0, 97% 4%, 100% 45%, 97% 100%, 58% 95%, 22% 100%, 2% 94%);`)}`,
}))
