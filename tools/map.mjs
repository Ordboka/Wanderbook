// Asks OpenStreetMap where things are. Answers are kept in .cache/tools/osm, so asking twice costs nothing.
//
//   npm run map -- where "Uppsala domkyrka" "Uppsala slott"        latitude and longitude, for `coords`
//   npm run map -- '[out:json][timeout:50];way["name"="Torggata"](59.90,10.70,59.93,10.78);out geom;'
//
// The second one is an Overpass question, for the shape of streets, rivers and coasts. Keep it small: `out center tags;` when a point will do.
// These servers are free and shared. This asks one thing at a time; do not run many beside each other.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const args = process.argv.slice(2), dir = '.cache/tools/osm', wait = (ms) => new Promise((r) => setTimeout(r, ms))
if (!args.length) { console.error('Usage: npm run map -- where "<name>" ...   or   npm run map -- "<Overpass question>"'); process.exit(1) }
mkdirSync(dir, { recursive: true })
async function ask(key, tries) {
  const file = `${dir}/${createHash('sha1').update(key).digest('hex').slice(0, 16)}.json`
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'))
  let why
  for (const [url, body] of tries) {
    await wait(1100) // at most one question a second: the rule of Nominatim
    try {
      const res = await fetch(url, { method: body ? 'POST' : 'GET', body, headers: { 'User-Agent': 'diorama-map-check/1.0' }, signal: AbortSignal.timeout(60_000) })
      if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`)
      const answer = await res.json()
      writeFileSync(file, JSON.stringify(answer))
      return answer
    } catch (e) { why = e.message }
  }
  throw new Error(why)
}
try {
  if (args[0] === 'where') for (const name of args.slice(1)) {
    const found = await ask(name, [[`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: name, format: 'json', limit: '3' })}`]])
    console.log(`# ${name}${found.length ? '' : '  (nothing found)'}`)
    for (const f of found) console.log(`  ${(+f.lat).toFixed(4)}, ${(+f.lon).toFixed(4)}  ${f.display_name.slice(0, 90)}  (${f.type})`)
  } else {
    const body = new URLSearchParams({ data: args[0] })
    console.log(JSON.stringify(await ask(args[0], ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'].map((url) => [url, body]))))
  }
} catch (e) { console.error(`OpenStreetMap did not answer: ${e.message}`); process.exitCode = 1 }
