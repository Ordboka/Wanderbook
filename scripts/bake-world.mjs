// The outlines for the globe and for the map of Europe, src/locations/world/land.json and src/locations/europe/countries.json, and for the maps in the Wanderbook, src/ui/continents.json and src/ui/europe.json.
//
//   npm run world
//
// Natural Earth 1:50m (public domain), via the world-atlas package. It draws who controls what. Here Crimea is in Ukraine,
// and Cyprus is one country, as Norway and the UN see it.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { feature } from 'topojson-client'

const atlas = JSON.parse(await readFile(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)))
const EUROPE = 'Vatican,Jersey,Guernsey,Isle of Man,United Kingdom,Ukraine,Switzerland,Sweden,Spain,Slovakia,Slovenia,Serbia,San Marino,Russia,Romania,Portugal,Poland,Norway,Netherlands,Montenegro,Moldova,Monaco,Malta,Macedonia,Luxembourg,Lithuania,Liechtenstein,Latvia,Kosovo,Italy,Ireland,Iceland,Hungary,Greece,Germany,France,Åland,Finland,Estonia,Faeroe Is.,Denmark,Czechia,Cyprus,Croatia,Bulgaria,Bosnia and Herz.,Belgium,Belarus,Austria,Andorra,Albania'.split(',')
/** On the map of Europe these are too far from the edge to be the way out. */
const BETWEEN = ['Turkey', 'Georgia', 'Armenia', 'Azerbaijan']
/** Russia is in both. The Urals are close to this meridian. */
const URALS = 60

const area = (ring) => ring.reduce((s, b, i) => { const a = ring.at(i - 1); return s + (a[0] * b[1] - b[0] * a[1]) / 2 }, 0)
/** Straightens every border on its own (Visvalingam), so that the countries on either side still fit. `least` is in square degrees, as they are at the equator. */
function straighten(topology, least) {
  const { scale: [sx, sy], translate: [tx, ty] } = topology.transform
  const arcs = topology.arcs.map((arc) => {
    let x = 0, y = 0
    const p = arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]), closed = String(p[0]) === String(p.at(-1))
    const size = (i) => { const [a, b, c] = [p[i - 1], p[i], p[i + 1]]; return (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2) * Math.cos((b[1] * Math.PI) / 180) }
    while (p.length > (closed ? 5 : 2)) {
      let at = 0, small = least
      for (let i = 1; i < p.length - 1; i++) { const s = size(i); if (s < small) { small = s; at = i } }
      if (!at) break
      p.splice(at, 1)
    }
    return p
  })
  return { ...topology, transform: undefined, arcs }
}
/** Every country as a list of islands, without holes: whatever is in a hole is a country too. */
function countries(topology) {
  const all = new Map()
  for (const { properties: { name }, geometry: g } of feature(topology, topology.objects.countries).features) {
    const home = name === 'N. Cyprus' ? 'Cyprus' : name
    if (!all.has(home)) all.set(home, [])
    // The coast is the longest ring. It is the first one everywhere but in Antarctica.
    for (const rings of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) all.get(home).push(rings.reduce((a, b) => (b.length > a.length ? b : a)).slice(0, -1))
  }
  // Where a ring steps over the date line it goes on past 180, and one that goes all the way around has the pole in it.
  for (const rings of all.values()) for (const ring of rings) {
    for (let i = 1; i < ring.length; i++) ring[i] = [ring[i][0] + 360 * Math.round((ring[i - 1][0] - ring[i][0]) / 360), ring[i][1]]
    const [a, b] = [ring[0], ring.at(-1)]
    if (Math.abs(a[0] - b[0]) > 180) { const pole = a[1] < 0 ? -90 : 90, end = a[0] + 360 * Math.sign(b[0] - a[0]); ring.push([end, a[1]], [end, pole], [a[0], pole]) }
  }
  const mid = (ring, k) => ring.reduce((s, p) => s + p[k], 0) / ring.length
  const crimea = (r) => mid(r, 0) > 32.4 && mid(r, 0) < 36.7 && mid(r, 1) > 44.3 && mid(r, 1) < 46.3
  const russia = all.get('Russia'), moved = russia.filter(crimea)
  if (moved.length !== 1) throw new Error('Where is Crimea?')
  all.set('Russia', russia.filter((r) => !crimea(r)))
  all.get('Ukraine').push(...moved)
  return all
}
/** The part of a ring on one side of a meridian. */
const side = (ring, lon, west) => ring.flatMap((b, i) => {
  const a = ring.at(i - 1), keep = (p) => p[0] < lon === west, t = (lon - a[0]) / (b[0] - a[0]), cut = [lon, a[1] + t * (b[1] - a[1])]
  return keep(b) ? (keep(a) ? [b] : [cut, b]) : keep(a) ? [cut] : []
})
const save = async (path, data) => { const file = new URL(`../src/locations/${path}`, import.meta.url), text = JSON.stringify(data); await writeFile(file, text); console.log(`${(text.length / 1024).toFixed(0)} KB → ${file.pathname}`) }

// ---------- the globe: [lon, lat, lon, lat, …] in tenths of a degree ----------
const europe = [], others = []
for (const [name, rings] of countries(straighten(atlas, 0.12))) for (const ring of rings) {
  const parts = name === 'Russia' ? [[side(ring, URALS, true), true], [side(ring, URALS, false), false]] : [[ring, EUROPE.includes(name) && ring.every(([lon, lat]) => lon > -32 && lat > 30)]]
  for (const [part, ours] of parts) {
    const lat = part.reduce((s, p) => s + p[1], 0) / part.length
    if (part.length < 3 || Math.abs(area(part)) * Math.cos((lat * Math.PI) / 180) < 0.25) continue
    ;(ours ? europe : others).push(part.flat().map((v) => Math.round(v * 10)))
  }
}
await save('world/land.json', { europe, others })

// ---------- Europe: [x, z, x, z, …] in kilometres from the middle, east and south ----------
const LAT = 53.5, LON = 15, FAR = 2900, UNDER = 22, rad = Math.PI / 180
// Azimuthal equidistant, as in engine/geo.ts.
function project([lon, lat]) {
  const p = lat * rad, p0 = LAT * rad, l = (lon - LON) * rad, c = Math.acos(Math.min(1, Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l))), k = c < 1e-9 ? 1 : c / Math.sin(c)
  return [6371 * k * Math.cos(p) * Math.sin(l), -6371 * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))]
}
const near = countries(straighten(atlas, 0.012))
/** Countries with a page stand on the map with their real ground (europe/scene.ts), so they need no outline and no name here. */
const OPEN = []
for (const folder of await readdir(new URL('../src/locations/', import.meta.url))) {
  const text = await readFile(new URL(`../src/locations/${folder}/location.ts`, import.meta.url), 'utf8').catch(() => ''), name = /\n  name: '(.+?)'/.exec(text)?.[1]
  if (/\n  within: 'europe'/.test(text)) { if (!near.has(name)) throw new Error(`Where is ${name}?`); OPEN.push(name) }
}
const real = new Set(OPEN.flatMap((name) => near.get(name).flat().map(String)))
const list = [...near].filter(([name]) => name !== 'Norway').map(([name, rings]) => ({
  name, corners: new Set(rings.flat().map(String)),
  rings: rings.flatMap((ring) => {
    if (!ring.some((p) => Math.hypot(...project(p)) < FAR)) return []
    // Far away the projection folds things over, so what is way out goes first.
    if (name === 'Russia') ring = side(ring, 75, true)
    const flat = ring.map(project), turn = Math.sign(area(flat))
    if (Math.abs(area(flat)) < (['Andorra', 'Liechtenstein', 'Monaco'].includes(name) ? 1 : 350)) return [] // those three would leave a hole
    // Along the real ground they reach in under it, so that no water shows through the seam.
    return [flat.map((p, i) => {
      if (!real.has(String(ring[i]))) return p
      const a = flat.at(i - 1), b = flat[(i + 1) % flat.length], d = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(...d) || 1
      return [p[0] + (turn * d[1] * UNDER) / long, p[1] - (turn * d[0] * UNDER) / long]
    }).flat().map(Math.round)]
  }),
})).filter((c) => c.rings.length)
// Neighbours get different shades. A country keeps its own when the one next door gets a page.
for (const c of list) { const taken = list.filter((o) => o.shade !== undefined && [...o.corners].some((p) => c.corners.has(p))).map((o) => o.shade); c.shade = [0, 1, 2, 3, 4].find((n) => !taken.includes(n)) }

// Names lie on the ground, as big as fits: [code, text, x, z, height, degrees anticlockwise, 1 if it is on the water], in kilometres. The smallest are for those who zoom in.
// They are what the countries call themselves (src/core/countries.json).
const RIM = 2560, MOST = 175, LEAST = 11.5
const OWN = JSON.parse(await readFile(new URL('../src/core/countries.json', import.meta.url)))
/** Countries by the name they have in English, and those that Natural Earth shortens. */
const CODES = { 'Bosnia and Herz.': 'BA', Macedonia: 'MK', 'Faeroe Is.': 'FO', Vatican: 'VA', Turkey: 'TR', Åland: 'AX', Armenia: 'AM', Azerbaijan: 'AZ', Egypt: 'EG', Greenland: 'GL', Iran: 'IR', Iraq: 'IQ', Israel: 'IL', Jordan: 'JO', Lebanon: 'LB', Palestine: 'PS' }, english = new Intl.DisplayNames(['en'], { type: 'region' })
for (const code of Object.keys(OWN)) CODES[english.of(code)] ??= code
/** In capitals, by the rules of the language: the Turkish i keeps its dot. The Georgian ones are too new for most fonts. */
const capitals = (code) => Object.entries(OWN[code]).map(([lang, name]) => (lang === 'ka' ? name : name.toLocaleUpperCase(lang)))
/** All the ways to write a name on one or more lines. Two names on one line have a dot between them. */
function ways(code) {
  const names = capitals(code), parts = names.length > 1 ? names : names[0].split(' '), dot = names.length > 1 ? ' · ' : ' '
  return Array.from({ length: 2 ** (parts.length - 1) }, (_, k) => parts.reduce((text, part, i) => `${text}${(k >> (i - 1)) & 1 ? '\n' : dot}${part}`))
}
/** Too small to draw to scale, so they get a dot. */
const DOTS = { Andorra: [42.55, 1.57], Monaco: [43.74, 7.42], Liechtenstein: [47.15, 9.55], 'San Marino': [43.94, 12.46], 'Vatican City': [41.9, 12.45], Malta: [35.9, 14.4] }
/** Where its name goes, if just below would be half in the sea. */
const BESIDE = { Monaco: [-8, -16], 'Vatican City': [30, -15] }
/** The room a text takes: half its width and half its height, for letters of height 1. */
const room = (text) => { const lines = text.split('\n'); return [(Math.max(...lines.map((l) => l.length)) * 0.5 + 0.2) / 2, (lines.length * 0.9 - 0.25) / 2] }
const inside = (ring, x, z) => ring.reduce((odd, b, i) => { const a = ring.at(i - 1); return a[1] > z !== b[1] > z && x < a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0]) ? !odd : odd }, false)
const taken = []
const frame = ([hw, hh], x, z, h, turn, n = 7) => { const c = Math.cos(turn * rad), s = Math.sin(turn * rad), out = []; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const u = (i / (n - 1) * 2 - 1) * hw * h, v = (j - 1) * hh * h; out.push([x + u * c + v * s, z - u * s + v * c]) } return out }
const hits = ([x, z], t) => { const c = Math.cos(t.turn * rad), s = Math.sin(t.turn * rad), dx = x - t.x, dz = z - t.z; return Math.abs(dx * c - dz * s) < t.w && Math.abs(dx * s + dz * c) < t.h }
const names = [], SEA = ['MT', 'IM', 'FO']
const write = (code, text, x, z, h, turn) => { const [w, high] = room(text); taken.push({ x, z, turn, w: w * h + 3, h: high * h + 3 }); names.push([code, text, Math.round(x), Math.round(z), +h.toFixed(1), turn, ...(SEA.includes(code) ? [1] : [])]) }
const dots = Object.entries(DOTS).map(([name, [lat, lon]]) => { const [x, z] = project([lon, lat]).map(Math.round); taken.push({ x, z, turn: 0, w: 9, h: 9 }); const [dx, dz] = BESIDE[name] ?? [0, 16]; write(CODES[name], ways(CODES[name])[0], x + dx, z + dz, LEAST, 0); return [x, z] })
const size = (c) => Math.max(...c.rings.map((r) => Math.abs(area(pairs(r))))), pairs = (r) => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]])
for (const c of [...list].filter((c) => !DOTS[c.name] && c.name !== 'Vatican' && c.name !== 'Åland').sort((a, b) => size(a) - size(b))) {
  const ring = c.rings.map(pairs).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0], xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
  const [l, r, t, b] = [Math.max(-RIM, Math.min(...xs)), Math.min(RIM, Math.max(...xs)), Math.max(-RIM, Math.min(...zs)), Math.min(RIM, Math.max(...zs))], code = CODES[c.name]
  if (!OWN[code]) { if (EUROPE.includes(c.name)) throw new Error(`What does ${c.name} call itself?`); continue }
  let best = null
  for (const text of ways(code)) for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) {
    const x = l + ((r - l) * i) / 24, z = t + ((b - t) * j) / 24
    if (Math.hypot(x, z) > RIM || !inside(ring, x, z)) continue
    for (let turn = -70; turn <= 70; turn += 10) {
      const worth = 1 - Math.abs(turn) / 110, fits = (h) => frame(room(text), x, z, h, turn).every((p) => Math.hypot(...p) < RIM && !taken.some((k) => hits(p, k)) && inside(ring, ...p))
      let h = Math.max(4, best ? (best.score / worth) * 1.03 : 4)
      if (h > MOST / 0.8 || !fits(h)) continue
      while (h < MOST / 0.8 && fits(h * 1.05)) h *= 1.05
      best = { text, x, z, h, turn, score: h * worth }
    }
  }
  if (!best) { if (c.ours && EUROPE.includes(c.name)) throw new Error(`No room for ${c.name}`); continue }
  if (best.h * 0.8 < LEAST) { if (EUROPE.includes(c.name)) { console.log('small:', c.name); write(code, best.text, best.x, best.z, LEAST, 0) } continue }
  write(code, best.text, best.x, best.z, best.h * 0.8, best.turn)
}
/** The borders between two countries with a page: real ground slopes down to its edge on both sides, so there has to be something under the seam. */
const seams = OPEN.flatMap((a, i) => OPEN.slice(i + 1).flatMap((b) => {
  const theirs = new Set(near.get(b).flat().map(String))
  return near.get(a).flatMap((ring) => {
    const off = ring.findIndex((p) => !theirs.has(String(p))), turned = [...ring.slice(off), ...ring.slice(0, off)], runs = [[]]
    for (const p of turned) theirs.has(String(p)) ? runs.at(-1).push(p) : runs.at(-1).length && runs.push([])
    return runs.filter((r) => r.length > 1).map((r) => r.map(project).flat().map(Math.round))
  })
}))
const open = OPEN.map((name) => CODES[name])
await save('europe/countries.json', { lat: LAT, lon: LON, names: names.filter(([code]) => !open.includes(code)), dots, seams, countries: list.filter(({ name }) => !OPEN.includes(name)).map(({ name, rings, shade }) => ({ name, code: CODES[name], shade, ours: [...EUROPE, ...BETWEEN].includes(name), rings })) })

// ---------- the maps in the Wanderbook (chart.ts): the continents, and the countries of Europe. [lon, lat, lon, lat, …] in tenths and in hundredths of a degree ----------
const split = (names) => names.split(',')
const CONTINENTS = {
  africa: split("Zimbabwe,Zambia,Uganda,Tunisia,Togo,Tanzania,eSwatini,S. Sudan,Sudan,South Africa,Somalia,Somaliland,Sierra Leone,Seychelles,Senegal,São Tomé and Principe,Saint Helena,Rwanda,Nigeria,Niger,Namibia,Mozambique,Morocco,W. Sahara,Mauritius,Mauritania,Mali,Malawi,Madagascar,Libya,Liberia,Lesotho,Kenya,Guinea-Bissau,Guinea,Ghana,Gambia,Gabon,Ethiopia,Eritrea,Eq. Guinea,Egypt,Djibouti,Côte d'Ivoire,Dem. Rep. Congo,Congo,Comoros,Chad,Central African Rep.,Cabo Verde,Cameroon,Burundi,Burkina Faso,Botswana,Benin,Angola,Algeria"),
  asia: split('Yemen,Vietnam,Uzbekistan,United Arab Emirates,Turkmenistan,Turkey,Timor-Leste,Thailand,Tajikistan,Taiwan,Syria,Sri Lanka,South Korea,Singapore,Saudi Arabia,Qatar,Philippines,Pakistan,Oman,North Korea,Nepal,Mongolia,Maldives,Malaysia,Lebanon,Laos,Kyrgyzstan,Kuwait,Kazakhstan,Jordan,Japan,Israel,Palestine,Iraq,Iran,Indonesia,India,Georgia,China,Macao,Hong Kong,Cambodia,Myanmar,Brunei,Br. Indian Ocean Ter.,Bhutan,Bangladesh,Bahrain,Azerbaijan,Armenia,Afghanistan,Siachen Glacier'),
  'north-america': split('U.S. Virgin Is.,Puerto Rico,United States of America,Anguilla,Cayman Is.,Bermuda,British Virgin Is.,Turks and Caicos Is.,Montserrat,Trinidad and Tobago,St. Vin. and Gren.,Saint Lucia,St. Kitts and Nevis,Panama,Nicaragua,Mexico,Jamaica,Honduras,Haiti,Guatemala,Grenada,St. Pierre and Miquelon,St-Martin,St-Barthélemy,Sint Maarten,El Salvador,Dominican Rep.,Dominica,Greenland,Cuba,Costa Rica,Canada,Belize,Barbados,Bahamas,Antigua and Barb.,Aruba,Curaçao'),
  'south-america': split('Venezuela,Uruguay,Suriname,Peru,Paraguay,Guyana,Falkland Is.,Ecuador,Colombia,Chile,Brazil,Bolivia,Argentina'),
  oceania: split('Vanuatu,Micronesia,Marshall Is.,N. Mariana Is.,Guam,American Samoa,Pitcairn Is.,Tonga,Solomon Is.,Samoa,Papua New Guinea,Palau,New Zealand,Niue,Cook Is.,Nauru,Kiribati,Wallis and Futuna Is.,Fr. Polynesia,New Caledonia,Fiji,Australia,Indian Ocean Ter.,Norfolk Island,Ashmore and Cartier Is.'),
  antarctica: split('Antarctica,S. Geo. and the Is.,Fr. S. Antarctic Lands,Heard I. and McDonald Is.'),
}
/** What a country has far from home is a part of the continent where it is. */
function continent(name, [lon, lat]) {
  if (!EUROPE.includes(name)) return name === 'United States of America' && lat < 25 && lon < -150 ? 'oceania' : Object.keys(CONTINENTS).find((c) => CONTINENTS[c].includes(name))
  return lon > -32 && lat > 30 ? 'europe' : lon < -30 ? (lat < 8 ? 'south-america' : 'north-america') : lon < 60 ? 'africa' : 'asia'
}
const whole = (ring, k) => ring.flat().map((v) => Math.round(v * k)), big = (ring, least) => ring.length > 2 && Math.abs(area(ring)) * Math.cos((mid(ring, 1) * Math.PI) / 180) >= least
const mid = (ring, k) => ring.reduce((s, p) => s + p[k], 0) / ring.length
const seven = Object.fromEntries(['europe', ...Object.keys(CONTINENTS)].map((c) => [c, []]))
for (const [name, rings] of countries(straighten(atlas, 0.12))) for (const ring of rings) for (const [part, where] of name === 'Russia' ? [[side(ring, URALS, true), 'europe'], [side(ring, URALS, false), 'asia']] : [[ring, continent(name, [mid(ring, 0), mid(ring, 1)])]]) {
  if (!seven[where]) throw new Error(`Where is ${name}?`)
  if (!big(part, 0.25)) continue
  // The map is cut in the Bering Strait, not through Siberia. What goes all the way around is there twice.
  const lons = part.map((p) => p[0]), all = Math.max(...lons) - Math.min(...lons) > 350, turn = !all && mid(part, 0) < -169 ? 360 : 0
  for (const by of all ? [0, 360] : [turn]) seven[where].push(whole(part.map(([x, y]) => [x + by, y]), 10))
}
await save('../ui/continents.json', seven)

const ours = {}, rest = []
for (const [name, rings] of near) for (const ring of rings) {
  const part = side(ring, 75, true)
  if (!part.some(([lon, lat]) => lon > -45 && lat > 24) || !big(part, 0.02) && !['Liechtenstein', 'Andorra', 'Malta'].includes(name)) continue
  if (!EUROPE.includes(name)) rest.push(whole(part, 100))
  else if (!CODES[name] && name !== 'Norway') throw new Error(`No code for ${name}`)
  else (ours[CODES[name] ?? 'NO'] ??= []).push(whole(part, 100))
}
await save('../ui/europe.json', { countries: ours, rest })
