// Asks the timetables of Europe (https://transitous.org) who really runs each journey, and when. A ticket can be sold by a company that does not run the train, so a timetable that names a company is not proof.
// The Norwegian car ferries on the map are asked about at Entur, line by line.
// npm run operators -- [journey, or a crossing] [--day 2027-01-12]
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), k = args.indexOf('--day'), day = k < 0 ? '2027-01-12' : args.splice(k, 2)[1], only = args[0]
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), flat = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
/** SJ and SJ Nord are two companies. AB, AS and Norge at the end say nothing. */
const own = (s) => flat(s.replace(/( (AB|AS|Norge))+$/, ''))
async function ask(path, q) {
  for (const ms of [0, 2000, 6000]) { await wait(ms); const r = await fetch(`https://api.transitous.org/api/${path}?${new URLSearchParams(q)}`, { headers: { 'User-Agent': 'diorama-reference/1.0' } }).catch(() => null); if (r?.ok) return r.json() }
  throw new Error('no answer from Transitous')
}
/** Both countries keep the time of Oslo. */
const shift = (at) => { const t = new Date(`${at}Z`), local = new Date(t.toLocaleString('en-US', { timeZone: 'Europe/Oslo' })), utc = new Date(t.toLocaleString('en-US', { timeZone: 'UTC' })); return new Date(t - (local - utc)) }
const server = await createServer({ root, configFile: `${root}/vite.config.ts`, cacheDir: `${root}/.cache/tools/vite`, logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } })
try {
  const { journeys } = await server.ssrLoadModule('/src/core/registry.ts'), { homeward } = await server.ssrLoadModule('/src/core/voyage.ts'), list = journeys().filter(({ voyage: v }) => !only || v.id === only)
  let bad = 0
  const MODE = { train: /RAIL|DISTANCE/, tram: /TRAM/, metro: /SUBWAY|METRO/, ship: /FERRY/ }
  const check = async (v) => {
    const [a, b] = v.stops, [lat, lon] = a.at, due = a.leave; if (!due) return ['?', 'no time in the book']
    const town = v.kind === 'tram' || v.kind === 'metro', d = town ? 0.008 : 0.05, goal = town ? b : v.stops.at(-1), is = (name, port) => flat(name).includes(flat(port).slice(0, 7))
    const near = (await ask('v1/map/stops', { min: `${lat - d},${lon - 2 * d}`, max: `${lat + d},${lon + 2 * d}` })).filter((s) => is(s.name, a.port)), main = (s) => (/(central|station|stasjon| s$| c$|resecentrum|kai)/i.test(s.name) ? 0 : 1) + s.name.length / 100
    if (!near.length) return ['?', `no stop called ${a.port} in the data`]
    const stops = [...new Map(near.sort((p, q) => main(p) - main(q)).map((s) => [s.name, s])).values()].slice(0, 4)
    // A long train may not run every day, or not all the way, and work on the rails moves it by some minutes.
    const slack = town ? 2 : 20
    for (const later of town ? [0] : [0, 3, 4, 5]) {
      const date = new Date(Date.parse(day) + later * 864e5).toISOString().slice(0, 10), time = shift(`${date}T${new Date(Math.round(due[1] * 60) * 6e4).toISOString().slice(11, 19)}`), seen = new Map()
      for (const s of stops) for (const e of (await ask('v1/stoptimes', { stopId: s.stopId, radius: town ? 150 : 400, n: 300, time: new Date(time - slack * 6e4).toISOString() })).stopTimes ?? []) { const off = (new Date(e.place.scheduledDeparture ?? e.place.departure) - time) / 6e4; if (Math.abs(off) <= slack && MODE[v.kind].test(e.mode)) seen.set(e.tripId, e) }
      let other
      for (const e of seen.values()) { const { legs } = await ask('v5/trip', { tripId: e.tripId }); if (legs.some((l) => [...(l.intermediateStops ?? []), l.to].some((p) => is(p.name, goal.port)))) { const line = `${e.agencyName} runs it on ${date} at ${new Date(e.place.scheduledDeparture ?? e.place.departure).toLocaleTimeString('en-GB', { timeZone: 'Europe/Oslo', timeStyle: 'short' })}, as ${e.displayName ?? e.routeShortName} to ${e.headsign}`; if (own(e.agencyName) === own(v.by)) return ['ok', line]; other ??= line } }
      if (other) return ['WRONG', other]
    }
    return ['?', `no ${v.kind} found from ${a.port} to ${goal.port} at that time`]
  }
  const { CROSSINGS } = await server.ssrLoadModule('/src/locations/norway/ships.ts'), ferries = Object.entries(CROSSINGS).filter(([name]) => !only || name === only)
  if (ferries.length) {
    const r = await fetch('https://api.entur.io/journey-planner/v3/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json', 'ET-Client-Name': 'diorama-reference/1.0' }, body: JSON.stringify({ query: '{ lines(transportModes: [water]) { publicCode name operator { name } authority { name } } }' }) }), { data } = await r.json()
    for (const [name, { line, by }] of ferries) {
      const ends = name.split('–').map((s) => flat(s).slice(0, 5)), found = data.lines.filter((l) => l.publicCode === line && ends.some((e) => flat(l.name).includes(e))), runs = [...new Set(found.map((l) => l.operator?.name ?? l.authority?.name))], ok = runs.some((q) => own(q.replace(/( (Sjø|ferje|ferge|trafikkselskap|AS))+$/i, '')) === own(by)), say = ok ? 'ok' : found.length ? 'WRONG' : '?'
      if (say === 'WRONG') bad++; console.log(`${say.padEnd(6)} ${name}, by ${by}. ${found.length ? `Entur: ${runs.join(', ')}` : `no line ${line} at Entur`}`)
    }
  }
  const all = list.flatMap(({ voyage }) => [voyage, homeward(voyage)]), said = []
  await Promise.all([0, 1, 2, 3].map(async (n) => { for (let i = n; i < all.length; i += 4) { const v = all[i], [say, why] = await check(v).catch((e) => ['?', e.message]); if (say === 'WRONG') bad++; said[i] = `${say.padEnd(6)} ${v.id}: ${v.from} to ${v.to}, by ${v.by}. ${why}` } }))
  console.log(said.join('\n')); process.exitCode = bad ? 1 : 0
} finally { await server.close() }
