// Draws the globe on the front of the logbook (src/ui/cover.svg), from real borders, and writes the same countries down for the one that spins
// (src/ui/cover.json, see globe.ts). Only needed again to change the picture. What the globe looks like is in both files: change them together.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const world = JSON.parse(readFileSync('node_modules/world-atlas/countries-110m.json', 'utf8'))
const R = 200, C = 260, LON = 14, LAT = 38, rad = Math.PI / 180
/** Seen from far above Europe. What is behind the edge is pushed out to it. */
function project([lon, lat]) {
  const l = (lon - LON) * rad, p = lat * rad, c = LAT * rad
  const x = Math.cos(p) * Math.sin(l), y = Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l), z = Math.sin(c) * Math.sin(p) + Math.cos(c) * Math.cos(p) * Math.cos(l)
  const k = z < 0 ? 1 / (Math.hypot(x, y) || 1) : 1
  return { x: C + R * x * k, y: C - R * y * k, front: z >= 0 }
}
/** From one meridian to another, the short way round. */
const turn = (a, b) => ((((b[0] - a[0] + 180) % 360) + 360) % 360) - 180
/** Long edges are bent, like everything on a globe. */
const bend = (ring) => ring.flatMap((a, i) => { const b = ring[i + 1]; if (!b) return [a]; const n = Math.ceil(Math.max(Math.abs(turn(a, b)), Math.abs(a[1] - b[1])) / 4) || 1; return Array.from({ length: n }, (_, k) => [a[0] + (turn(a, b) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) })
const draw = (points) => { const p = points.map(project); return p.some((q) => q.front) ? 'M' + p.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).filter((v, i, a) => v !== a[i - 1]).join('L') : '' }
// The same choices as in bake-world.mjs: Crimea is in Ukraine, and Cyprus is one country. Somaliland is a part of Somalia.
const all = new Map(feature(world, world.objects.countries).features.map(({ geometry: g, properties: { name } }) => [name, g.type === 'Polygon' ? [g.coordinates] : g.coordinates]))
const crimea = ([r]) => r.every(([x, y]) => x > 32 && x < 36.7 && y > 44.2 && y < 46.3), moved = all.get('Russia').filter(crimea)
if (moved.length !== 1) throw new Error('Where is Crimea?')
all.set('Russia', all.get('Russia').filter((p) => !crimea(p)))
all.get('Ukraine').push(...moved)
const PART = { 'N. Cyprus': 'Cyprus', Somaliland: 'Somalia' }, names = [...all.keys()]
const colours = ['#9cba6b', '#c9b665', '#7fa869', '#dcae62', '#b7c37a', '#cf9a5c']
/** The countries with a page of their own stand out. */
const open = readdirSync('src/locations').map((d) => `src/locations/${d}/location.ts`).filter((f) => existsSync(f)).map((f) => readFileSync(f, 'utf8')).filter((t) => /kind: 'country'/.test(t)).map((t) => t.match(/name: '([^']+)'/)[1])
const tint = (name) => { const i = names.indexOf(PART[name] ?? name); return open.includes(name) ? '#d4472f' : name === 'Greenland' || name === 'Antarctica' ? '#f2efe4' : colours[(i * 5 + (i >> 2)) % 6] }
const lands = [...names.filter((n) => !PART[n]), ...Object.keys(PART)].map((name) => {
  const d = all.get(name).flat().map((r) => draw(bend(r))).filter(Boolean).map((v) => v + 'z').join(''), fill = tint(name)
  return d && `<path fill="${fill}"${PART[name] ? ` stroke="${fill}"` : ''} d="${d}"/>`
}).filter(Boolean).join('')
/** Lines of the net, only where they are in front. */
const line = (points) => points.map(project).reduce((d, q, i, a) => (q.front ? `${d}${i && a[i - 1].front ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}` : d), '')
const span = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const net = [...span(12, (i) => line(span(37, (k) => [i * 30, -90 + k * 5]))), ...span(5, (i) => line(span(73, (k) => [k * 5, -60 + i * 30])))].join('')
const star = (x, y, r) => `<path d="M${x} ${y - r}l${r * 0.2} ${r * 0.8}l${r * 0.8} ${r * 0.2}l${-r * 0.8} ${r * 0.2}l${-r * 0.2} ${r * 0.8}l${-r * 0.2} ${-r * 0.8}l${-r * 0.8} ${-r * 0.2}l${r * 0.8} ${-r * 0.2}z"/>`
const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M8 26a9 9 0 0 1 2-18a14 14 0 0 1 26-3a10 10 0 0 1 17 6a8 8 0 0 1 1 15z"/>`
writeFileSync('src/ui/cover.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520"><defs><clipPath id="c"><circle cx="${C}" cy="${C}" r="${R}"/></clipPath><radialGradient id="s" cx=".36" cy=".3" r=".78"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1c3c" stop-opacity=".6"/></radialGradient></defs>
<g fill="none" stroke="#e6c477"><circle cx="${C}" cy="${C}" r="211" stroke-width="3"/><circle cx="${C}" cy="${C}" r="219" stroke-width="1.2"/><ellipse cx="${C}" cy="${C}" rx="252" ry="70" transform="rotate(-24 ${C} ${C})" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/></g>
<circle cx="${C}" cy="${C}" r="${R}" fill="#3d86ad"/><g clip-path="url(#c)"><g stroke="#fff8e4" stroke-width=".9" stroke-linejoin="round">${lands}</g><path d="${net}" fill="none" stroke="#fff" stroke-opacity=".28"/><g fill="#fff" opacity=".85">${cloud(96, 190, 1.15)}${cloud(196, 392, 1)}${cloud(352, 300, 1.3)}</g><circle cx="${C}" cy="${C}" r="${R}" fill="url(#s)"/></g>
<g fill="#e6c477">${star(62, 70, 15)}${star(462, 452, 15)}${star(110, 32, 7)}${star(484, 402, 7)}${star(36, 128, 6)}${star(420, 492, 6)}</g>
<g transform="translate(462 124) rotate(52) scale(1.5)"><path d="M0-18c2.4 0 3 4 3 7v5l15 9v4L3 3v8l5 4v3l-8-2l-8 2v-3l5-4V3l-15 4V3l15-9v-5c0-3 .6-7 3-7z" fill="#fffaf0" stroke="#22345c" stroke-width="1"/></g></svg>
`)
// Tenths of a degree: colour, then every ring as lon, lat, lon, lat. Antarctica never comes into view.
writeFileSync('src/ui/cover.json', JSON.stringify([...names.filter((n) => !PART[n] && n !== 'Antarctica'), ...Object.keys(PART)].map((name) => [tint(name), all.get(name).flat().map((r) => r.flatMap(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]))])))
