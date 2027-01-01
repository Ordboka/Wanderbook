import './ui/fonts.css'
import './ui/icons.css'
import './ui/style.css'
import { Account } from '@/core/account'
import { Progress, cookieStore, onKept, parties } from '@/core/progress'
import { address, around, asked, link, lookup, moved, overview, places, read, touched, type Place } from '@/core/registry'
import { sound } from '@/engine/sound'
import { Stage } from '@/engine/stage'
import type { Finale } from '@/engine/party'
import { answers, quickly } from '@/engine/answers'
import { World } from '@/engine/world'
import { continents } from '@/ui/continents'
import { Curtain } from '@/ui/curtain'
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
const curtain = new Curtain(document.querySelector('#veil')!)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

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
  flag: (path) => places.get(path.split('/')[0])?.arms,
  abroad(path) {
    const [land, home] = [places.get(path)!, here!].map((p) => address(p)[0])
    return land && home && land !== home ? { name: land.info.name, flag: land.arms } : undefined
  },
  sign: (id) => continents[id],
  refused: (message) => hud!.say(message),
  secret({ id }) {
    const place = here!, news = progress.add(place.path, id)
    hud!.secret(place, id)
    if (!news) return
    sound.found(stage.world!.touches.found)
    hud!.progressed(place, 'secrets')
  },
  sight: seen,
  sing(id) {
    const place = here!
    // Nobody who asked for less movement gets it unasked. It is on the card.
    if (!place.songs[id] || matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    void sing(place, id)
    return true
  },
  // Whoever asked for less movement never gets the show unasked, so there it is enough to be complete.
  won: () => parties.had(here!.path) || (complete(progress, here!) && matchMedia('(prefers-reduced-motion: reduce)').matches),
  read: (id) => !!here!.info.rewards?.[id] || progress.has(here!.path, id),
})
logbook = new Logbook(progress, go, (place) => party(place), account)
hud = new Hud(document.querySelector('#hud')!, progress, {
  go,
  logbook: () => logbook!.open(here!),
  night: () => (stage.dark = !stage.dark),
  recentre: () => stage.recentre(),
  north: () => stage.faceNorth(),
  closed: () => stage.leave(),
  party: (place) => party(place),
  sing: (place, id) => void sing(place, id),
  skip: () => stage.endParty(),
  aside: (pixels) => stage.aside(pixels),
  near: (id) => stage.near(id),
})
progress.onChange(() => { hud!.refresh(); stage.scores() })
onKept(() => stage.scores())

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
function seen(id: string) {
  const place = here!, news = !place.info.rewards?.[id] && progress.add(place.path, id)
  sound.note(76, { voice: 'glass', vol: 0.06 })
  hud!.sight(place, id)
  if (news) hud!.progressed(place, 'sights')
}
/** The song of a sight, and then its card. */
async function sing(place: Place, id: string) {
  const song = await place.songs[id]().catch((error) => void console.error(error))
  if (place !== here || document.body.classList.contains('partying')) return
  if (!song) return seen(id)
  hud!.partying()
  stage.celebrate(song, () => { hud!.back(); if (here === place) seen(id) })
}
/** After arriving: is there a show to see? Nobody who asked for less movement gets one unasked. */
function welcome(place: Place) {
  const due = !overview(place) && complete(progress, place) && !parties.had(place.path) && !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (place === invited || due) void party(place)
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
  if (place === here) { stage.recentre(); curtain.open(); return } // back again before the next place had loaded
  const small = touched(place)
  const load = Promise.all([place.scene(), Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() }))), around(place), small, read(place)]), facts = answers(place.path)
  if (here) await stage.enter(place.path)
  if (mine !== trip) return
  curtain.shut(small.then((t) => t.arrival))
  try {
    const [[def, children, nextDoor, touches]] = await Promise.all([load, small.then(() => wait(here ? 380 : 0))])
    const tape = await Promise.race([facts, wait(1000).then(() => undefined)]) // on a slow line it is quicker to work everything out
    if (mine !== trip) return
    stage.endParty() // still under way in the place we are leaving
    here = place
    if (import.meta.env.DEV) document.querySelector('#shows')?.remove()
    const world = quickly(tape, () => new World(place.info, def, children, sound, nextDoor, touches))
    hud!.show(place, !!def.globe) // first, so that the stage knows how much room the list takes
    stage.show(world, def)
    document.title = `${place.info.name} · Wanderbook`
  } catch (error) {
    console.error(error)
    if (mine === trip) hud!.say(`${place.info.name} could not be loaded. Try reloading the page.`)
  }
  await wait(60)
  if (mine !== trip) return
  curtain.open()
  if (here !== place) return
  if (import.meta.env.DEV) void rehearse(place)
  await wait(900)
  if (mine !== trip) return
  if (progress.empty && !greeted && !overview(place)) { greeted = true; hud!.say('Tap anything that looks interesting. The square signs show the big sights. The small secrets you have to find yourself, but an empty dot has a clue.', 9) }
  welcome(place)
}
addEventListener('popstate', travel) // back and forward, and a # typed behind the address
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => sound.wake(), { capture: true })
void account.start()
await travel()

if (import.meta.env.DEV) Object.assign(window, { wanderbook: { stage, progress, go, places, async party(path = here!.path, show?: string) { const other = show ? await (await import('./dev/shows')).named(path, show) : undefined; stage.world!.recast(); return party(places.get(path)!, other) } } })
