import './ui/fonts.css'
import './ui/icons.css'
import './ui/style.css'
import { Account } from '@/core/account'
import { Progress, cookieStore, parties } from '@/core/progress'
import { around, asked, link, lookup, moved, overview, passages, places, platform, read, town, trail, type Passage, type Place } from '@/core/registry'
import type { Object3D } from 'three'
import { sound } from '@/engine/sound'
import { Journey } from '@/engine/journey'
import { Stage } from '@/engine/stage'
import type { Finale } from '@/engine/party'
import { World } from '@/engine/world'
import { continents } from '@/ui/continents'
import { Hud, complete, share, score } from '@/ui/hud'
import { Logbook } from '@/ui/logbook'
import { sure } from '@/ui/sure'

const progress = new Progress(cookieStore, moved)
await progress.load()
parties.load([...places.values()].filter((p) => !p.children.length && complete(progress, p)).map((p) => p.path), (path) => lookup(path)?.path ?? path)

// Before anybody looks at the address: whoever comes back from logging in has more in it than a place.
const account = new Account(progress, (key) => {
  const [path, id] = key.split('#')
  return id ? `${moved.get(key) ?? path}#${id}` : lookup(path)?.path ?? path
}, (text) => hud!.say(text, 7), sure)

let here: Place | undefined
const go = (path: string) => {
  if (link(path) === location.pathname) return
  history.pushState(null, '', link(path) + location.search)
  void travel()
}
const veil = document.querySelector<HTMLElement>('#veil')!
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** The journeys with this ship or train, from where it is on the map we are looking at. */
/** Where we last got off, and what. On the map of a county the train may be far from there by now, but that is still where we go on from, and in the same direction first. */
let left: { path: string; id: string; port: string; home: boolean } | null = null
const from = (what: Object3D) => {
  const ids = (what.userData.voyage as string).split(' '), near = (id: string) => passages(here!, id, (stops) => stage.world!.closest(stops, what)), port = (p?: Passage) => p?.voyage.stops[p.stop].port
  const all = ids.map(near).filter((w) => w.length), calls = all.filter(([p]) => trail(town(p.at, p.voyage.stops[p.stop])!).includes(here!) || trail(here!).includes(town(p.at, p.voyage.stops[p.stop])!)), first = (calls.length ? calls : all)[0] ?? []
  const mine = left?.path === here!.path && (ids.includes(left.id) || platform(first).some((p) => p.voyage.id === left!.id && port(p) === left!.port)) ? left : null
  // A train that runs on many lines can only be boarded where one of them stops.
  if (!mine) return calls.length || ids.length === 1 ? platform((calls.length ? calls.filter(([p]) => port(p) === port(first[0])) : [first]).flat()) : []
  const back = passages(here!, mine.id, (stops) => stops.findIndex((s) => s.port === mine.port))
  return platform(mine.home ? back.reverse() : back)
}

let hud: Hud | undefined, logbook: Logbook | undefined
const stage = new Stage(document.querySelector('canvas')!, document.querySelector('#labels')!, {
  door: go,
  covered: () => hud?.covered ?? 0,
  panels: () => hud?.panels() ?? [],
  behind: () => logbook?.isOpen ?? false,
  compass: (degrees) => hud?.point(degrees),
  score(path) {
    const { sights, secrets } = score(progress, places.get(path)!, true)
    return { part: share(progress, places.get(path)!), long: `${sights.found} of ${sights.total} sights, ${secrets.found} of ${secrets.total} secrets` }
  },
  arms: (path) => places.get(path)?.arms,
  sign: (id) => continents[id],
  refused: (message) => hud!.say(message),
  ride: (what) => hud!.offer(from(what)),
  rides: (what) => from(what)[0]?.voyage.name,
  secret({ id }, ride) {
    const place = here!, news = progress.add(place.path, id)
    hud!.secret(place, id, ride && from(ride))
    if (!news) return
    sound.found()
    hud!.progressed(place, 'secrets')
  },
  sight(id, ride) {
    const place = here!, news = progress.add(place.path, id)
    sound.note(76, { voice: 'glass', vol: 0.06 })
    hud!.sight(place, id, ride && from(ride))
    if (news) hud!.progressed(place, 'sights')
  },
  read: (id) => progress.has(here!.path, id),
})
logbook = new Logbook(progress, go, (place) => party(place), account, (p) => void board(p))
hud = new Hud(document.querySelector('#hud')!, progress, {
  go,
  logbook: () => logbook!.open(here!),
  night: () => (stage.dark = !stage.dark),
  recentre: () => stage.recentre(),
  north: () => stage.faceNorth(),
  closed: () => stage.leave(),
  party: (place) => party(place),
  skip: () => stage.endParty(),
  aside: (pixels) => stage.aside(pixels),
  board: (p) => void board(p),
  ashore() { const { voyage, stop } = stage.world!.journey!, { port } = voyage.stops[stop], { path } = town(here!, voyage.stops[stop])!; left = { path, id: voyage.id, port, home: !!voyage.homeward }; go(path) },
  cruise() { hud!.landed(); stage.disembark() },
  near: (id) => stage.near(id),
})
progress.onChange(() => { hud!.refresh(); stage.scores() })

/** The show for a complete place. It is played on its own map, so go there first if need be. */
let invited: Place | null = null
async function party(place: Place, other?: Finale) {
  if (place !== here) { invited = place; return go(place.path) }
  invited = null
  const finale = other ?? await place.finale?.().catch((error) => void console.error(error))
  if (place !== here || document.body.classList.contains('partying')) return
  const first = !parties.had(place.path) && complete(progress, place) && !matchMedia('(prefers-reduced-motion: reduce)').matches
  hud!.partying()
  parties.mark(place.path, true)
  const after = () => { if (here === place) hud!.partied(place, finale ?? undefined) }
  // The first time, its sticker goes on the Wanderbook before there is anything to read.
  stage.celebrate(finale ?? undefined, () => { if (here !== place) return; if (first) void logbook!.award(place, after); else after() })
}
/** On board, on the map of the country. */
let boarding: Passage | null = null
async function board(p: Passage) {
  const { at, voyage, stop } = p
  if (at !== here) { boarding = p; return go(at.path) }
  boarding = null
  const world = stage.world!
  const load = await Promise.all([voyage.vessel(), Promise.all(voyage.stops.map((s) => (s.mark ?? town(at, s)?.landmark)?.()))]).catch((error) => { console.error(error); hud!.say(`The ${voyage.kind} could not come in. Try reloading the page.`) })
  if (!load || stage.world !== world) return
  world.embark() // off the one we came with, if we change here
  const journey = new Journey(world, voyage, ...load)
  journey.lie(stop)
  stage.board(journey)
  hud!.aboard(at, journey)
}
/** After arriving: is there a show to see? Nobody who asked for less movement gets one unasked. */
function welcome(place: Place) {
  const due = !overview(place) && complete(progress, place) && !parties.had(place.path) && !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (place === boarding?.at) void board(boarding)
  else if (place === invited || due) void party(place)
}

/** Only with `npm run dev` and ?shows in the address: buttons for the shows a place can choose between. */
async function rehearse(place: Place) {
  const { open, picker } = await import('./dev/shows')
  if (!open()) return
  const now = await place.finale?.()
  if (here === place) await picker(place.path, now, (finale) => { stage.world!.recast(); void party(place, finale) })
}

/** How it works is only worth saying where there is something to find. */
let greeted = false
let trip = 0
async function travel() {
  const place = asked(location)
  // Whoever copies the address gets the one with the picture, also after coming in by an old link.
  if (location.hash || location.pathname !== link(place.path)) history.replaceState(null, '', link(place.path) + location.search)
  const mine = ++trip
  if (place !== invited) invited = null
  if (place !== boarding?.at) boarding = null
  if (place === here) { stage.recentre(); veil.classList.remove('shut'); return } // back again before the next place had loaded
  const load = Promise.all([place.scene(), Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() }))), around(place), read(place)])
  if (here) await stage.enter(place.path)
  if (mine !== trip) return
  veil.classList.add('shut')
  try {
    const [[def, children, nextDoor]] = await Promise.all([load, wait(here ? 380 : 0)])
    if (mine !== trip) return
    stage.endParty() // still under way in the place we are leaving
    here = place
    if (import.meta.env.DEV) document.querySelector('#shows')?.remove()
    const world = new World(place.info, def, children, sound, nextDoor)
    hud!.show(place, !!def.globe) // first, so that the stage knows how much room the list takes
    stage.show(world, def)
    document.title = `${place.info.name} · Wanderbook`
  } catch (error) {
    console.error(error)
    if (mine === trip) hud!.say(`${place.info.name} could not be loaded. Try reloading the page.`)
  }
  await wait(60)
  if (mine !== trip) return
  veil.classList.remove('shut')
  if (here !== place) return
  if (import.meta.env.DEV) void rehearse(place)
  await wait(900)
  if (mine !== trip) return
  if (progress.empty && !greeted && !overview(place)) { greeted = true; hud!.say('Tap anything that looks interesting. The square signs show the big sights. The small secrets you have to find yourself, but an empty dot has a clue.', 9) }
  welcome(place)
}
addEventListener('popstate', travel) // back and forward, and a # typed behind the address
addEventListener('pointerdown', () => sound.wake(), { capture: true })
void account.start()
await travel()

if (import.meta.env.DEV) Object.assign(window, { wanderbook: { stage, progress, go, places, async party(path = here!.path, show?: string) { const other = show ? await (await import('./dev/shows')).named(path, show) : undefined; stage.world!.recast(); return party(places.get(path)!, other) } } })
