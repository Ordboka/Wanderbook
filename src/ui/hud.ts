import { punch } from '@/core/tickets'
import { ownName } from '@/core/language'
import { parties, type Progress } from '@/core/progress'
import { calls, address, bound, family, journeys, overview, town, trail, ways, type Passage, type Place } from '@/core/registry'
import { arrives, clock, day, homeward, leaves, local } from '@/core/voyage'
import type { Journey } from '@/engine/journey'
import type { Portrait } from '@/engine/portrait'
import { sound } from '@/engine/sound'
import type { Difficulty } from '@/core/types'
import { called } from './called'
import { dress } from './designs'
import { h } from './dom'
import { country, postmark } from './postmark'
import { stuck } from './stickers'
import { story } from './story'

/** How hard a secret is to find, for whoever has not found it yet. */
export const words: Record<Difficulty, string> = { easy: 'In plain sight', medium: 'Look closer', hidden: 'Well hidden' }
export type Kind = 'sights' | 'secrets'
export interface Tally { found: number; total: number }

/** How many sights are seen and secrets found here, or here and everywhere inside. */
export function score(progress: Progress, places: Place | Place[], deep = false): Record<Kind, Tally> {
  const all = [places].flat().flatMap((p) => (deep ? family(p) : [p]))
  const count = (kind: Kind) => {
    const ids = all.flatMap((p) => Object.keys(p.info[kind] ?? {}).map((id) => progress.has(p.path, id)))
    return { found: ids.filter(Boolean).length, total: ids.length }
  }
  return { sights: count('sights'), secrets: count('secrets') }
}
export const done = (t: Tally) => t.found === t.total
/** A place is complete when everything in it is found, and everything in every place inside it. */
export function complete(progress: Progress, place: Place) {
  const { sights, secrets } = score(progress, place, true)
  return done(sights) && done(secrets)
}
/** How much is found in a place and everything inside it, from 0 to 1. Exactly 1 means complete. */
export function share(progress: Progress, place: Place) {
  const { sights, secrets } = score(progress, place, true), total = sights.total + secrets.total
  return total ? (sights.found + secrets.found) / total : 1
}
/** The ring that also marks the place on the map. */
export function ring(part: number) {
  const el = h(part === 1 ? 'i.ring.complete' : 'i.ring', { 'aria-hidden': 'true' })
  el.style.setProperty('--part', String(part))
  return el
}
/** A star when the place is complete, otherwise how far along it is, with everything inside counted. */
export function standing(progress: Progress, place: Place) {
  const { sights, secrets } = score(progress, place, true)
  return complete(progress, place) ? [h('span.star', { title: 'Complete', role: 'img', 'aria-label': 'Complete' }, '★')] : [badge('sights', sights), badge('secrets', secrets)]
}
/** "3/6" with the colour of its kind: blue for sights, gold for secrets. */
export const badge = (kind: Kind, t: Tally) => h(`span.badge.${kind}`, { title: `${t.found} of ${t.total} ${kind}`, 'aria-label': `${t.found} of ${t.total} ${kind}` }, String(t.found), h('i', {}, `/${t.total}`))

interface Actions { go(path: string): void; logbook(): void; night(): boolean; recentre(): void; north(): void; closed(): void; party(place: Place): void; sing(place: Place, id: string): void; skip(): void; aside(pixels: number): void; board(p: Passage): void; ashore(): void; cruise(): void; berthed(): void; tickets(id: string): void; won(id: string): void; likeness(): Portrait; near(id: string): 'day' | 'night' | undefined }

export class Hud {
  private place?: Place
  private card = h('header.card')
  private cards = h('div.cards', { 'aria-live': 'polite' })
  private whispers = h('div', { role: 'status' })
  private waiting: (() => void) | null = null
  /** The ticket, while on board. */
  private passage = h('div.passage')
  private passing?: ReturnType<typeof setInterval>
  private count = h('span')
  private book = h('button.book', { title: 'Wanderbook', onclick: () => this.act.logbook() }, h('span.icon.book-open'), this.count)
  private tools = h('nav.tools')
  private moves = h('dl.moves', { 'aria-label': 'How to get around' })
  private needle = h('span.needle', { 'aria-hidden': 'true' })
  private heading = NaN
  private ways = { go: (place: Place) => this.act.go(place.path) }
  /** How many pixels at the bottom of the screen are behind a card. */
  covered = 0

  constructor(private root: HTMLElement, private progress: Progress, private act: Actions) {
    const sky = h('span.icon.sun'), night = h('button.round', { 'aria-label': 'Switch between day and night', 'aria-pressed': 'false', onclick: () => {
      const dark = act.night()
      sky.className = dark ? 'icon moon' : 'icon sun'
      night.setAttribute('aria-pressed', String(dark))
      document.body.classList.toggle('dark', dark)
      sound.note(dark ? 62 : 74, { voice: 'glass', vol: 0.07 })
    } }, sky)
    const speaker = h(sound.on ? 'span.icon.sound' : 'span.icon.silent'), mute = h('button.round.mute', { 'aria-label': 'Sound', 'aria-pressed': String(sound.on), onclick: () => {
      sound.on = !sound.on
      sound.wake()
      speaker.className = sound.on ? 'icon sound' : 'icon silent'
      mute.setAttribute('aria-pressed', String(sound.on))
    } }, speaker)
    this.tools.append(night, mute, h('button.round', { 'aria-label': 'Compass: turn north up', onclick: () => act.north() }, this.needle), h('button.round', { 'aria-label': 'Back to the starting view', title: 'Back to the starting view', onclick: () => act.recentre() }, h('span.icon.frame')), this.book)
    root.append(
      this.card,
      this.tools,
      h('div.notes', {}, this.whispers, this.cards, this.passage),
      this.moves,
    )
    const cover = new ResizeObserver(() => {
      const { height, bottom } = (this.passage.firstChild ? this.passage : this.cards).getBoundingClientRect()
      this.covered = height && height + Math.max(0, innerHeight - bottom)
    })
    cover.observe(this.cards)
    cover.observe(this.passage)
    addEventListener('resize', () => this.makeRoom())
    addEventListener('keydown', (e) => { if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; document.body.classList.contains('partying') ? act.skip() : this.passage.firstChild ? act.cruise() : this.close() })
  }

  /** `on` is for whoever stays on board from the last map to this one, and keeps the ticket. */
  show(place: Place, globe = false, on = false) {
    this.place = place
    if (!on) this.landed()
    const moves = globe ? [['Drag', 'turn'], ['Scroll', 'zoom']] : [['Drag', 'move'], ['Ctrl + drag', 'turn and tilt'], ['Scroll', 'zoom']]
    this.moves.replaceChildren(...moves.flatMap(([how, what]) => [h('dt', {}, how), h('dd', {}, what)]))
    dress(this.root, place)
    // A country has the signs of its own roads (style.css). Everywhere else they go with the continent, or with the world.
    const land = address(place)[0]?.path
    document.body.dataset.signs = land ? 'road' : trail(place).findLast(overview)!.path
    document.body.dataset.land = land ?? ''
    const path = trail(place)
    this.card.replaceChildren(...[
      h('div.plate', {}, path.length > 1 && h('nav.trail', { 'aria-label': 'Where you are' }, ...path.slice(0, -1).flatMap((p) => [h('button', { onclick: () => this.act.go(p.path) }, called(p)), h('span', { 'aria-hidden': 'true' }, '›')])),
        place.info.border ? h('h1.border', { title: place.info.name, 'data-read': place.info.name, 'aria-label': ownName(place.info).text }, h('span', { lang: ownName(place.info).lang }, place.info.border)) : h(place.info.name.length > 12 ? 'h1.long' : 'h1', { style: `--letters: ${Math.max(...ownName(place.info).text.split(' ').map((w) => w.length))}` }, place.arms && h('img.arms', { src: place.arms, alt: '' }), called(place)),
        h('p', {}, place.info.tagline)),
      !overview(place) && h('div.plate.score'),
      // Folded on small screens, where the list would cover the map.
      place.children.length > 0 && h('details.plate.inside', { open: !matchMedia('(max-width: 900px)').matches, ontoggle: () => this.makeRoom() }, h('summary'), h('ul')),
    ].filter((x) => !!x))
    this.waiting = null
    this.cards.replaceChildren()
    this.whispers.replaceChildren()
    this.refresh()
    this.makeRoom()
  }
  localPanel(panel: HTMLElement) {
    this.card.firstElementChild?.append(panel)
    this.makeRoom()
  }
  /** The map moves out from behind the open list, if the screen is wide enough for both. */
  private makeRoom() {
    const list = this.card.querySelector('details')
    this.act.aside(list?.open && innerWidth > 900 ? Math.round(list.getBoundingClientRect().right) : 0)
  }
  /** What covers the map right now, as [left, top, right, bottom]. */
  panels() {
    return [...this.card.children, this.tools, this.moves, this.whispers.querySelector('.whisper:not(.gone)'), this.cards.firstElementChild].filter((el) => !!el)
      .map((el) => el.getBoundingClientRect()).filter((r) => r.width).map((r): [number, number, number, number] => [r.left, r.top, r.right, r.bottom])
  }
  refresh() {
    if (!this.place) return
    const place = this.place, here = score(this.progress, place)
    const row = (kind: Kind, word: string) => here[kind].total > 0 && h(`div.dots.${kind}`, { role: kind === 'secrets' ? 'group' : 'img', 'aria-label': `${here[kind].found} of ${here[kind].total} ${kind} found here` },
      h('span', {}, word), ...Object.keys(place.info[kind]!).map((id) => this.progress.has(place.path, id) ? h('i.on') : kind === 'sights' ? h('i') : h('button', { title: 'Get a clue', 'aria-label': `Get a clue: ${words[place.info.secrets[id].difficulty]}`, onclick: () => this.clue(place, id) }, h('i'))), h('span', {}, `${here[kind].found}/${here[kind].total}`))
    const again = !overview(place) && complete(this.progress, place) && h('button.replay', { onclick: () => this.act.party(place) }, h('span.icon.star-full', { 'aria-hidden': 'true' }), 'Complete. Watch the celebration')
    this.card.querySelector('.score')?.replaceChildren(...[row('sights', 'Sights'), row('secrets', 'Secrets'), again].filter((x) => !!x))
    const inside = place.children, finished = inside.filter((c) => complete(this.progress, c)).length
    this.card.querySelector('.inside summary')?.replaceChildren(`Places: ${finished} of ${inside.length} complete`)
    this.card.querySelector('.inside ul')?.replaceChildren(...inside.map((c) => h('li', {},
      this.row(c))))
    const all = score(this.progress, trail(place)[0], true)
    this.count.replaceChildren(badge('sights', all.sights), badge('secrets', all.secrets))
    this.book.setAttribute('aria-label', `Wanderbook: ${all.sights.found} of ${all.sights.total} sights, ${all.secrets.found} of ${all.secrets.total} secrets`)
  }

  /** A place in the list: the same ring as on the map, and how much is found. The logbook has the details. */
  private row(place: Place) {
    const { sights, secrets } = score(this.progress, place, true), found = sights.found + secrets.found, total = sights.total + secrets.total
    const words = `${sights.found} of ${sights.total} sights, ${secrets.found} of ${secrets.total} secrets`
    return h('button', { title: words, onclick: () => this.act.go(place.path) }, ring(share(this.progress, place)), called(place), h('small', {}, `${found}/${total}`))
  }

  /** Called every frame, so it only touches the page when the needle has moved. */
  point(degrees: number) {
    const d = Math.round(degrees)
    if (d === this.heading) return
    this.heading = d
    this.needle.style.transform = `rotate(${d}deg)`
  }

  /** A passing remark. Never covers or replaces a card. */
  say(text: string, seconds = 4) {
    const el = h('p.whisper', {}, text)
    this.whispers.replaceChildren(el)
    setTimeout(() => el.classList.add('gone'), seconds * 1000)
    setTimeout(() => el.remove(), seconds * 1000 + 400)
  }

  /** Cards stay until the visitor closes them, or opens another. */
  private open(place: Place, kind: 'secret' | 'sight' | 'all' | 'clue', icon: string, when: Date, ...text: (Node | false | undefined)[]) {
    const corner = h(`div.corner.${kind}`, {}, kind === 'all' ? stuck(place) : kind === 'clue' ? h('div.photo.empty', {}, h('span', {}, icon)) : h('span.stamp', { 'data-country': country(place) }, icon, postmark(place, when)), h('div.address', { 'aria-hidden': 'true' }, ...address(place).reverse().map(called)))
    const letter = h('article.find', {}, h('div', {}, ...text))
    // The stamp is stuck to the letter, so it goes along when somebody scrolls.
    letter.addEventListener('scroll', () => { corner.style.transform = `translateY(${-letter.scrollTop}px)`; corner.style.opacity = String(Math.max(0, 1 - letter.scrollTop / 70)) }, { passive: true })
    this.cards.replaceChildren(h('div.letter', {}, letter, corner, h('button.dismiss', { 'aria-label': 'Close', onclick: () => this.close() }, '×')))
  }
  close() {
    if (!this.cards.firstChild) return
    this.cards.replaceChildren()
    this.act.closed()
    const next = this.waiting
    this.waiting = null
    next?.()
  }
  secret(place: Place, id: string, ways: Passage[] = []) {
    const s = place.info.secrets[id]
    this.open(place, 'secret', s.icon, this.progress.when(place.path, id) ?? new Date(), h('b', {}, s.name), story(place, s, this.ways), this.platform(ways))
  }
  sight(place: Place, id: string, ways: Passage[] = []) {
    const s = place.info.sights?.[id] ?? place.info.rewards![id]
    this.open(place, 'sight', s.icon, this.progress.when(place.path, id) ?? new Date(), h('b', {}, s.name), story(place, s, this.ways),
      !!place.songs[id] && h('div.choices', {}, h('button.more', { onclick: () => { this.close(); this.act.sing(place, id) } }, 'Play the song')), this.platform(ways))
  }
  /** For whoever is stuck: what the Wanderbook says about a secret that is still to be found, without leaving the map. */
  clue(place: Place, id: string) {
    const s = place.info.secrets[id], left = Object.keys(place.info.secrets).filter((x) => !this.progress.has(place.path, x)), next = left[(left.indexOf(id) + 1) % left.length]
    const where = h('button.more', { onclick: () => {
      // On a small screen the open list would lie on top of it.
      if (innerWidth <= 900) this.card.querySelector('details')?.removeAttribute('open')
      const only = this.act.near(id)
      where.replaceWith(h('p', {}, `It is somewhere in this picture${only ? `, but only ${only === 'night' ? 'after dark' : 'by day'}` : ''}.`))
    } }, 'Show me where to look')
    this.open(place, 'clue', '?', new Date(), h('b', {}, words[s.difficulty]), h('p.clue', {}, s.clue),
      h('div.choices', {}, where, next !== id && h('button.more.next', { onclick: () => { this.clue(place, next); this.cards.querySelector<HTMLElement>('.next')!.focus() } }, 'Another clue')))
  }
  /** After something new: is that the last sight, the last secret, or the last of everything? */
  progressed(place: Place, kind: Kind) {
    const s = score(this.progress, place), other = kind === 'sights' ? 'secrets' : 'sights', left = s[other].total - s[other].found
    if (!done(s[kind])) return
    if (!left) {
      const open = place.children.filter((c) => !complete(this.progress, c)).length
      if (!open) return this.celebrate(place)
      return this.say(`Everything out here is found! ${place.info.name} is complete when the places inside are too: ${open} to go.`, 6)
    }
    this.say(kind === 'sights' ? `That was the last sight here. Now for the secrets: ${left} to find.` : `Every secret found! ${left} ${left === 1 ? 'sight' : 'sights'} left to see.`, 6)
  }
  /** Waits until whatever is being read has been closed. */
  private celebrate(place: Place) {
    // The last find in Sagene can be the last one in Oslo too, and even in Norway. Each gets its own show, on its own map.
    for (const p of address(place)) if (complete(this.progress, p)) parties.mark(p.path, false)
    // Whoever asked for less movement decides for themselves.
    const show = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? this.partied(place) : this.act.party(place))
    if (this.cards.firstChild) this.waiting = show
    else show()
  }
  // ---- On board
  /** Under the story of a ship or a train: the ways to go with it from here. */
  private platform(ways: Passage[]) {
    return ways.length > 0 && h('div.platform', {}, h('p', {}, `Start the journey from ${ways[0].voyage.stops[ways[0].stop].port}?`), ...this.gates(ways))
  }
  /** What was tapped has the big buttons. Whatever else leaves from here comes below. */
  private gates(ways: Passage[]) {
    const { kind, id } = ways[0].voyage, own = ways.filter((p) => p.voyage.id === id)
    return [h('div.choices', {}, ...own.map((p) => h('button.go', { onclick: () => { this.waiting = null; this.close(); this.act.board(p) } }, `${kind === 'ship' ? 'Sail' : 'Go'} to ${bound(p)}`))), this.others(ways.slice(own.length), 'Also from here')]
  }
  private others(ways: Passage[], says: string) {
    return ways.length > 0 && h('p.change', {}, `${says}: `, ...ways.map((p) => h('button.more', { title: p.voyage.name, onclick: () => { this.waiting = null; this.close(); this.act.board(p) } }, bound(p))))
  }
  /** Somebody tapped a ship or a train that has no story here. */
  offer(ways: Passage[]) {
    if (!ways.length) return
    const { voyage, stop } = ways[0]
    this.close()
    this.cards.replaceChildren(h('section.boarding.offer', {}, h('header', {}, h('span', {}, voyage.name)), h('b', {}, `Start the journey from ${voyage.stops[stop].port}?`), ...this.gates(ways), h('button.dismiss', { 'aria-label': 'Close', onclick: () => this.close() }, '×')))
  }
  /** The ticket: where she is, what time it is there, and what to do in port. */
  aboard(place: Place, { voyage, train }: Journey, now: () => Journey) {
    const last = voyage.stops.length - 1, first = day(leaves(voyage.stops[0])) - 1, long = day(arrives(voyage.stops[last])) - 1 > first, time = h('time'), { url, wide, high } = this.act.likeness(), ship = h('i.vessel', { style: `width:${wide}px;height:${high}px;background-image:url(${url})` }), dots = voyage.stops.map((s) => h('i', { title: s.port }))
    const text = h('div.berth', { 'aria-live': 'polite' }), sail = (name: string) => h('button.go', { onclick: () => { now().sail(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return now().skip(); train ? sound.tune('45:.5 45:.8 45:.5 45:.8 45:.5 45:.8 45:.5 45', { bpm: 300, voice: 'wood', vol: 0.12 }) : [46, 53].forEach((n) => sound.note(n, { dur: 1.2, voice: 'brass', vol: 0.13 })); draw() } }, name)
    this.close()
    this.whispers.replaceChildren()
    /** This was the last leg that was missing. */
    let won = false, showing = 0
    const draw = () => {
      const { here, next, sailing } = now()
      if (sailing) return text.replaceChildren(h('b', {}, `Next stop: ${next.port}`), h('div.choices', {}, h('p', {}, `Arrives at ${clock(arrives(next))}`), h('button.more', { onclick: () => now().skip() }, 'Skip ahead')))
      this.act.berthed()
      const quay = town(place, here)!, port = clock(arrives(here)) === clock(leaves(here))
      const stay = now().met ? `All the way from ${voyage.from}, and half the town has come to wave.` : !next ? (local(voyage) ? 'This is as far as we go.' : `The end of the line. Here ${train ? 'the train' : 'she'} turns round.`) : !now().stop ? `Leaves at ${clock(leaves(here))}.` : port ? `A short stop at ${clock(arrives(here))}.` : `${train ? 'Here' : 'In port'} from ${clock(arrives(here))} to ${clock(leaves(here))}.`
      // The way home from the last stop, and whatever else calls here.
      const change = journeys().filter(({ voyage: v }) => v.id !== voyage.id).flatMap(({ at, voyage: v }) => { const i = calls(v, here); return i < 0 ? [] : ways(at, v, i) })
      text.replaceChildren(h('b', {}, here.port), h('span.stand', {}, ...standing(this.progress, quay)), h('p', {}, stay, ' ', here.note ?? quay.info.tagline),
        h('div.choices', {}, next ? sail(`${train ? 'On' : 'Sail'} to ${next.port}`) : h('button.go', { onclick: () => this.act.board({ at: place, voyage: homeward(voyage), stop: 0 }) }, `Back to ${voyage.from}`), h('button.quay', { onclick: () => this.act.ashore() }, quay.info.name === here.port ? (train ? 'Get off here' : 'Go ashore') : `${train ? 'Get off' : 'Go ashore'}: ${quay.info.name}`)),
        won ? h('p.won', {}, local(voyage) ? `You have been all the way from ${voyage.from} to ${voyage.to}. ` : `You have travelled all of ${voyage.name.replace(/^The /, 'the ')}. `, h('button.more', { onclick: () => { clearTimeout(showing); this.act.tickets(voyage.id) } }, 'See your ticket')) : '', this.others(change, 'Change here') || '')
    }
    const tick = () => {
      const journey = now(), at = journey.stop + journey.way
      time.textContent = `${long ? `Day ${day(journey.time) - first}, ` : ''}${clock(journey.time)}`
      ship.style.left = `${(at / last) * 100}%`
      dots.forEach((d, i) => d.classList.toggle('on', i <= at))
    }
    now().onArrive = () => {
      won = punch(this.progress, voyage, now().stop); sound.tune(won ? '67:.5 72:.5 76:.5 79:.5 84:1.5' : '67:.5 72:.5 76', { bpm: 200, voice: 'bell', vol: 0.08 }); draw()
      // First a look at where we are, and a longer one where people have come to wave.
      if (won) showing = window.setTimeout(() => this.act.won(voyage.id), now().met ? 6000 : 1400)
    }
    this.landed()
    this.passage.replaceChildren(h('section.boarding', { 'aria-label': `On board, from ${voyage.from} to ${voyage.to}` },
      h('header', {}, h('span', {}, `${voyage.from} – ${voyage.to}`), time),
      h('div.line', { 'aria-hidden': 'true' }, ...dots, ship), text, h('button.dismiss', { 'aria-label': `Leave the ${voyage.kind}`, title: `Leave the ${voyage.kind}`, onclick: () => this.act.cruise() }, '×')))
    draw()
    tick()
    this.passing = setInterval(tick, 80)
  }
  /** Off the ship. */
  landed() { clearInterval(this.passing); this.passage.replaceChildren() }

  /** Clears the screen for the show. */
  partying() {
    this.waiting = null
    this.cards.replaceChildren()
    this.whispers.replaceChildren(h('button.skip', { onclick: () => this.act.skip() }, 'Skip'))
    document.body.classList.add('partying')
  }
  back() {
    document.body.classList.remove('partying')
    this.whispers.replaceChildren()
  }
  /** The show is over. What was it about, and is there another one waiting further up? */
  partied(place: Place, about?: { text?: string; source?: string }) {
    this.back()
    const next = address(place).slice(0, -1).reverse().find((p) => complete(this.progress, p) && !parties.had(p.path))
    this.open(place, 'all', '★', new Date(),
      h('b', {}, `${place.info.name} is complete`),
      h('p', {}, 'Every sight seen and every secret found. There is a new sticker on your Wanderbook.'),
      !!about?.text && story(place, { fact: about.text, source: about.source }, this.ways),
      next && h('p', {}, `That was the last one, so ${next.info.name} is complete too!`),
      h('div.choices', {},
        next && h('button.go', { onclick: () => { this.close(); this.act.party(next) } }, `Celebrate ${next.info.name}`),
        h('button.more', { onclick: () => { this.close(); this.act.party(place) } }, 'Watch it again')))
  }
}
