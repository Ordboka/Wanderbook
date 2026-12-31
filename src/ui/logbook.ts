import type { Account } from '@/core/account'
import { picture } from '@/core/pictures'
import { KEEP, MOST_BOOKMARKS, bookmarks, collected, parties, type Progress } from '@/core/progress'
import { address, family, journeys, legible, lookup, moved, overview, read, trail, world, type Passage, type Place } from '@/core/registry'
import { homeward } from '@/core/voyage'
import type { SecretInfo, SightInfo } from '@/core/types'
import { ownName } from '@/core/language'
import { accountBox } from './account'
import { atlas } from './atlas'
import { Backmatter } from './backmatter'
import { Book, narrow, type Shut } from './book'
import { calledBoth } from './called'
import { Ceremony, SKIPPED } from './ceremony'
import { continents } from './continents'
import cover from './cover.svg?url'
import { dress, dressedBy, mail } from './designs'
import { h } from './dom'
import { globe } from './globe'
import { complete, ring, score, share, standing, words, type Kind } from './hud'
import { country, postmark } from './postmark'
import type { Spread } from './register'
import { departures, journey, lid, packed, platform, ticket } from './lining'
import { draw, stuck } from './stickers'
import { story } from './story'
import { sure } from './sure'
import { pack, trunk } from './trunk'

const order = { easy: 0, medium: 1, hidden: 2 }

const FRONT = 0, TITLE = 1, CONTENTS = 2
/** The whole book, in order, covers and all. Those without a place are the special ones; the index is one of them, however many leaves it has. What is not found yet has its page too, so the numbers never change. */
const spreads: Spread[] = [{}, {}, {}, ...family(world).flatMap((place) => [
  { place },
  ...Object.keys(place.info.sights ?? {}).map((id) => ({ place, id, kind: 'sight' as const })),
  ...Object.entries(place.info.secrets).sort(([, a], [, b]) => order[a.difficulty] - order[b.difficulty]).map(([id]) => ({ place, id, kind: 'secret' as const })),
]), {}, {}, {}]
const BACK = spreads.length - 1, END = BACK - 1, INDEX = END - 1
/** More pages than the index will ever have. */
const LAST = 1e6
const shut = (at: number): Shut => (at === FRONT ? 'front' : at === BACK ? 'back' : '')
const keyOf = ({ place, id }: Spread) => place!.path + (id ? `#${id}` : '')
/** Where a bookmark is, also when its place has moved since. -1 if it is gone. */
function find(key: string) {
  const [path, id] = key.split('#'), place = id ? moved.get(key) ?? path : lookup(path)?.path
  return spreads.findIndex((s) => s.place?.path === place && s.id === id)
}
/** A name for a bookmark, which has room for two short lines. */
function twoLines(name: string) {
  const lines = ['']
  for (const word of name.replace(/^The /, '').split(' ')) {
    const now = `${lines.at(-1)} ${word}`.trim()
    if (now.length <= 13 || !lines.at(-1)) lines[lines.length - 1] = now
    else lines.push(word)
  }
  lines[0] = lines[0].charAt(0).toUpperCase() + lines[0].slice(1)
  return (lines.length > 2 ? [lines[0], `${lines[1].slice(0, 12)}…`] : lines).map((l) => (l.length > 17 ? `${l.slice(0, 15)}…` : l))
}
const chapter = (place: Place) => spreads.findIndex((s) => s.place === place && !s.id)
const number = (at: number, side: number) => (at - TITLE) * 2 + side
/** The chapter in the contents that a place is listed under: its county, or the country or the continent itself. */
const part = (place: Place): Place => (overview(place) || overview(place.parent!) || overview(place.parent!.parent!) ? place : part(place.parent!))

export class Logbook {
  private box = h('dialog.logbook', { 'aria-label': 'Wanderbook' })
  private book = new Book(() => this.focus())
  /** The stamp to go back to, after a look at its page. */
  private last?: string
  /** The buttons at the bottom of the pages, which have to hear about it when a bookmark comes or goes. */
  private buttons: (() => void)[] = []
  private marked() { this.buttons.forEach((f) => f()) }
  private marks = h('nav.marks', { 'aria-label': 'Bookmarks' })
  /** Which spread is open, and which half of it on a screen with room for one page. */
  private at = CONTENTS
  private side = 0
  private chosen!: Place
  private index = new Backmatter(spreads, (s) => this.found(s), this.book.el, (at) => this.show(at), (page) => this.show(INDEX, page))
  /** The page of the index that was open last. */
  private leafed = 0
  /** For the title page, if there is anything to log in to. */
  private account?: () => HTMLElement
  private shared: () => boolean

  constructor(private progress: Progress, private go: (path: string) => void, private party: (place: Place) => void, account: Account, private board: (p: Passage) => void) {
    this.shared = () => !!account.user
    if (account.possible) this.account = accountBox(account, () => this.again(), () => { if (this.box.open) this.book.fit() })
    document.body.append(this.box)
    const desk = h('div.desk', {}, h('div.lying', {}, this.book.el, this.marks))
    this.box.append(desk)
    this.box.addEventListener('click', (e) => { if ([this.box, desk, desk.firstChild].includes(e.target as HTMLElement)) this.close() })
    this.box.addEventListener('cancel', (e) => { e.preventDefault(); this.close() })
    // Whatever is complete gets its sticker at once, so that they lie in the right order.
    progress.onChange(() => { this.index.forget(); void this.stickers() })
    // Not on the dialog: nothing has the focus while a page is on its way.
    addEventListener('keydown', (e) => {
      if (!this.box.open || document.querySelector('dialog.sure') || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') this.step(1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') this.step(-1)
      else if (e.key === 'Home' || e.key === 'End') this.show(e.key === 'Home' ? FRONT : BACK)
      else return
      e.preventDefault()
    })
    let from: Touch | null = null
    this.box.addEventListener('touchstart', (e) => { from = e.touches.length === 1 && !this.marks.contains(e.target as Node) ? e.touches[0] : null }, { passive: true })
    this.box.addEventListener('touchend', (e) => {
      const to = e.changedTouches[0], x = from ? to.clientX - from.clientX : 0, y = from ? to.clientY - from.clientY : 0
      if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) this.step(x < 0 ? 1 : -1)
    }, { passive: true })
    const grow = () => {
      // The book as it was drawn, with room for the bookmarks above it. It may be a little wider if the screen is.
      const size = narrow() ? 1 : Math.min(2.5, (innerWidth - 76) / 1100, innerHeight / (720 + 106 + 22)), large = size > 1
      desk.style.zoom = large ? String(size) : ''
      desk.style.setProperty('--wide', large ? `${Math.min(1240, (innerWidth - 76) / size)}px` : '')
      desk.style.setProperty('--high', large ? '720px' : '')
      desk.classList.toggle('large', large)
    }
    grow()
    // How much fits on a page of the index has changed: stay at the same line.
    const reflow = () => this.show(INDEX, this.index.again(this.side), true)
    let one = narrow()
    addEventListener('resize', () => {
      grow()
      if (!this.box.open) return
      if (this.at === INDEX) reflow()
      else { this.index.forget(); if (one !== narrow()) this.show(this.at, this.side, true); else this.book.fit() }
      one = narrow()
    })
    // A coat of arms arrives a moment later, and leaves the text beside it less room.
    this.box.addEventListener('load', (e) => { if ((e.target as Element).closest('.shield')) this.book.fit() }, true)
    // The titles are in fonts that arrive a moment later, and may be wider.
    document.fonts.addEventListener('loadingdone', () => { if (this.box.open && this.at === INDEX) reflow(); else { this.index.forget(); if (this.box.open) this.book.fit() } })
  }
  /** From the moment it opens until it begins to close. */
  get isOpen() { return this.box.open && !this.box.classList.contains('closing') }
  open(place: Place) {
    this.wanted++
    this.chosen = place
    this.at = chapter(place)
    this.side = 0
    this.last = undefined
    pack()
    this.box.showModal()
    this.settled()
    this.book.open(this.pages(), this.front())
  }
  private close(then?: () => void) {
    if (this.box.classList.contains('closing')) return
    this.box.classList.add('closing')
    this.book.close(this.front(), () => { this.box.classList.remove('closing'); this.box.close() })
    then?.()
  }

  // ---- A new sticker
  /** The place that is getting its sticker now. */
  private fresh?: Place
  /** After the show for a complete place: its sticker goes on the trunk, and then on its page. A tap anywhere is enough of that. */
  async award(place: Place, done: () => void) {
    const which = this.earned().indexOf(place)
    if (which < 0 || this.box.open) return done()
    pack()
    const side = trunk.side(which), at = side ? BACK : FRONT, page = chapter(place)
    this.wanted++
    this.fresh = this.chosen = place
    this.at = at
    this.side = 0
    this.book.el.inert = true
    this.box.classList.add('award')
    this.settled()
    this.box.showModal()
    this.book.turn(this.pages(), 0, 1, shut(at))
    const show = new Ceremony(this.box, () => draw(place)), on = (what: string) => [...this.book.el.querySelectorAll<HTMLElement>(what)].at(-1)
    const skip = h('button.skip', {}, 'Skip'), stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); show.stop() }
    this.box.append(skip)
    this.box.addEventListener('click', stop, true)
    this.box.addEventListener('cancel', stop, true)
    try {
      const mine = on('.slapped')!
      mine.style.visibility = 'hidden'
      await show.rise(this.book.el)
      await show.present(ownName(place.info).text)
      await show.slap(mine, this.book.el)
      await show.wait(750)
      this.at = page
      this.settled()
      this.book.turn(this.pages(), side ? -1 : 1, 1)
      on('.stuck')!.style.visibility = 'hidden'
      await show.wait(900)
      this.book.settle()
      await show.slap(on('.stuck')!, this.book.el)
      await show.wait(1500)
    } catch (error) { if (error !== SKIPPED) console.error(error) }
    show.end()
    skip.remove()
    this.box.removeEventListener('click', stop, true)
    this.box.removeEventListener('cancel', stop, true)
    this.fresh = undefined
    this.box.classList.add('closing')
    this.book.settle()
    this.book.close(this.front(), () => {
      this.box.classList.remove('closing', 'award')
      this.book.el.inert = false
      this.box.close()
      done()
    })
  }

  // ---- Turning pages
  /** The page somebody asked for last, while its texts are on their way. */
  private wanted = 0
  private show(at: number, side = 0, still = false) {
    if (still) return this.lay(at, side, still)
    const mine = ++this.wanted, { place, id } = spreads[at], ready = !place || legible(place), texts = ready ? undefined : read(place).catch((error) => console.error(error))
    if (at === INDEX && !this.index.ready) return this.fill(mine, side)
    // A chapter has only names on it, so its texts can come while somebody looks at it.
    if (ready || !id) return this.lay(at, side, still)
    void texts!.then(() => { if (mine === this.wanted && this.box.open) this.lay(at, side, still) })
  }
  /** The index needs the texts of every place. Its first page says so if they take a while. */
  private fill(mine: number, side: number) {
    const lay = (still = false) => { if (mine === this.wanted && this.box.open) this.lay(INDEX, side, still) }
    let waiting = false
    const late = setTimeout(() => { waiting = this.at !== INDEX; if (waiting) lay() }, 300)
    void this.index.prepare().then(() => { clearTimeout(late); lay(waiting) })
  }
  private lay(at: number, side: number, still: boolean) {
    if (at === INDEX) side = this.leafed = Math.min(narrow() ? side : side & ~1, narrow() ? this.index.pages - 1 : (this.index.pages - 1) & ~1)
    // Going back leads to the last page of the one before, and only now is it known how many it has.
    else if (side && narrow() && !this.halves(spreads[at], at)) side = 0
    if (this.box.classList.contains('closing') || (!still && at === this.at && side === this.side)) return
    const old = this.at, way = still ? 0 : (Math.sign(at - old || side - this.side) as 1 | -1 | 0), from = spreads[old], turned = this.side
    this.at = at
    this.side = side
    this.last = from.id && from.place === spreads[at].place ? from.id : undefined
    this.settled()
    this.book.turn(this.pages(), way, Math.abs(at - old) || Math.abs(side - turned) / 2, shut(at))
  }
  /** One page on. The empty pages of what is not found yet are skipped: they open from the frames in the chapter. */
  private step(way: 1 | -1) {
    const next = this.next(way)
    if (next) this.show(...next)
  }
  private next(way: 1 | -1): [number, number] | null {
    // Only the index has more than two pages.
    if (this.at === INDEX) { const to = this.side + (narrow() ? way : 2 * way); if (to >= 0 && to < this.index.pages) return [INDEX, to] }
    else if (narrow() && (way > 0 ? !this.side && this.halves(spreads[this.at], this.at) : this.side > 0)) return [this.at, this.side + way]
    let at = this.at + way
    while (spreads[at]?.id && !this.found(spreads[at])) at += way
    return spreads[at] ? [at, way > 0 ? 0 : at === INDEX ? LAST : narrow() ? 1 : 0] : null
  }
  private ways = { go: (place: Place) => this.close(() => this.go(place.path)), page: (place: Place) => this.show(chapter(place)) }
  private found = ({ place, id }: Spread) => this.progress.has(place!.path, id!)
  private info = ({ place, id, kind }: Spread): SecretInfo | SightInfo => (kind === 'sight' ? place!.info.sights![id!] : place!.info.secrets[id!])
  /** Is there something on the second page, when the two do not lie side by side? */
  private halves(s: Spread, at: number) {
    return s.id ? this.found(s) && !!this.info(s).more : !!s.place || [TITLE, CONTENTS, END].includes(at)
  }
  /** The bookmarks and the piles of paper go along. What is further back sticks out on the left, what is still to come on the right. */
  private settled() {
    const kept = [...bookmarks.all()].map((key) => ({ key, at: find(key) })).filter(({ at }) => at >= 0)
    const ribbon = ({ key, at }: { key?: string; at: number }) => {
      const s = spreads[at], name = key ? this.name(s) : at === INDEX ? 'Index' : 'Contents'
      const lines = twoLines(s.place && !s.id ? ownName(s.place.info).text : name), el = h('div.ribbon', { 'data-here': this.at === at, 'data-long': lines.some((l) => l.length > 12) },
        h('button.to', { title: name, 'aria-label': name, 'aria-current': this.at === at ? 'page' : undefined, onclick: () => { if (!key) this.chosen = spreads[this.at].place ?? this.chosen; this.show(at, at === INDEX ? this.leafed : 0) } }, h('span', {}, ...lines.map((l) => h('i', {}, l)))),
        key && h('button.out', { title: 'Remove bookmark', 'aria-label': `Remove the bookmark for ${name}`, onclick: () => {
          bookmarks.toggle(key)
          this.marked()
          el.classList.add('leaving') // down between the pages
          setTimeout(() => { if (el.isConnected) { this.settled(); this.focus() } }, 200)
        } }, '×'))
      if (s.place) dress(el, s.place)
      else el.classList.add('list')
      return el
    }
    const all = [{ at: CONTENTS }, { at: INDEX }, ...kept].sort((a, b) => a.at - b.at)
    this.marks.replaceChildren(
      h('div.before', {}, ...all.filter(({ at }) => at <= this.at).map(ribbon)), h('div.after', {}, ...all.filter(({ at }) => at > this.at).map(ribbon)),
      h('button.close', { 'aria-label': 'Close the Wanderbook', onclick: () => this.close() }, '×'))
    this.marks.dataset.shut = shut(this.at)
    this.marks.style.setProperty('--ribbons', String(all.length))
    this.book.depth(this.at / spreads.length)
  }
  /** What a page is called. A secret stays one until it is found. */
  private name(s: Spread) { return !s.id ? s.place!.info.name : s.kind === 'secret' && !this.found(s) ? `A secret in ${s.place!.info.name}` : this.info(s).name }
  private bookmark() {
    const s = spreads[this.at], key = s.place && ([...bookmarks.all()].find((k) => find(k) === this.at) ?? keyOf(s))
    if (!key) return
    const word = h('span'), el = h('button.mark-it', { onclick: () => {
      bookmarks.toggle(key)
      this.marked()
      this.settled()
      if (bookmarks.all().has(key)) this.marks.querySelector('[data-here]')?.classList.add('new')
    } }, h('i'), word)
    const say = () => {
      const on = bookmarks.all().has(key), full = !on && [...bookmarks.all()].filter((k) => find(k) >= 0).length >= MOST_BOOKMARKS
      el.setAttribute('aria-pressed', String(on))
      el.disabled = full
      word.textContent = on ? 'Remove bookmark' : full ? `All ${MOST_BOOKMARKS} bookmarks used` : 'Add bookmark'
    }
    say()
    this.buttons.push(say)
    return el
  }
  /** For the keyboard and for screen readers: on to the new page, or back on the stamp that was open. */
  private focus() {
    const to = this.last && this.box.querySelector<HTMLElement>(`[data-id='${this.last}']`)
    ;(to || this.box.querySelector<HTMLElement>('.page :is(h2, h3), .slot .opener'))?.focus({ preventScroll: true })
  }

  // ---- What is on them
  private pages() {
    this.buttons = []
    const s = spreads[this.at]
    if (this.at === FRONT) return [this.front()]
    if (this.at === BACK) return [this.back()]
    const both = s.id ? this.thing(s) : s.place ? this.place(s.place) : this.at === TITLE ? this.title() : this.at === END ? this.end() : this.at === INDEX ? this.leaves() : this.contents()
    if (!narrow()) return both
    return [both[this.at === INDEX ? 0 : this.side]]
  }
  /** A drawing on the trunk. */
  private art(drawing: string) {
    const el = h('div.art.outside')
    el.innerHTML = drawing
    return el
  }
  /** The places that have a sticker, the newest last. */
  private stickers() {
    const all = this.earned()
    // While the newest one is being put on, whatever was earned after it is not there yet.
    return this.fresh ? all.slice(0, all.indexOf(this.fresh) + 1) : all
  }
  private earned() {
    const day = (place: Place) => Math.max(...family(place).flatMap((p) => [...Object.keys(p.info.sights ?? {}), ...Object.keys(p.info.secrets)].map((id) => +this.progress.when(p.path, id)!)))
    const all = family(world).filter((p) => !overview(p) && complete(this.progress, p))
    return collected.sort(all.map((p) => ({ path: p.path, day: day(p) }))).map((path) => lookup(path)!)
  }
  /** Puts the stickers on a cover, on top of everything but the button to turn it over. A tap on one opens its page. */
  private stick(side: 0 | 1, cover: HTMLElement) {
    const pile = h('div.art.outside', {}, ...trunk.pile(this.stickers(), side, (place) => this.show(chapter(place))))
    cover.querySelector('.over')!.before(pile)
    trunk.lay(cover, pile, side ? 8 : 5)
    return cover
  }
  private front() {
    return this.stick(0, h('section.cloth.front-cover', { 'aria-label': 'Front cover' }, this.art(trunk.fittings), h('div.named', {}, h('span', {}, 'Wanderbook'), h('small', {}, 'Property of a curious traveller')), h('div.world', {}, h('img', { src: cover, alt: 'The globe, with Norway in red' }), globe()),
      h('button.opener', { 'aria-label': 'Open the book', onclick: () => this.show(TITLE) }), h('button.over', { onclick: () => this.show(BACK) }, 'Turn it over')))
  }
  private back() {
    const all = family(world), { sights, secrets } = score(this.progress, world, true)
    return this.stick(1, h('section.cloth.back-cover', { 'aria-label': 'Back cover' }, this.art(trunk.fittings), h('div.blurb', {},
      h('h3', {}, 'The world, in small pieces'),
      h('p', {}, 'Wanderbook is a collection of small 3D models of real places. Each one hides a few secrets about what makes the place special.'),
      h('p', {}, `It started in Norway, with ${all.filter((p) => !overview(p)).length} maps so far. On them are ${sights.total} sights to see and ${secrets.total} secrets to find. Whatever you come across gets a stamp in this book.`),
      h('p', {}, 'A place where everything is found puts on a show of its own.'),
      h('p.small', {}, 'A private hobby project, with no ties to any county or municipality.')),
      h('button.opener', { 'aria-label': 'Open the book at the last page', onclick: () => this.show(END, narrow() ? 1 : 0) }), h('button.over', { onclick: () => this.show(FRONT) }, 'Turn it over')))
  }
  private end() {
    const near = family(world).filter((p) => !overview(p)).map((place) => { const { sights, secrets } = score(this.progress, place, true), found = sights.found + secrets.found; return { place, found, left: sights.total + secrets.total - found } })
      .filter(({ found, left }) => found && left).sort((a, b) => a.left - b.left).slice(0, 3)
    const page = this.page(0, undefined, 'front', false, departures(near, (place) => this.show(chapter(place)), journeys().flatMap(({ at, voyage }) => [voyage, homeward(voyage)].map((voyage) => ({ at, voyage, stop: 0 }))), (p) => this.close(() => this.board(p))), h('h2', { tabindex: '-1' }, 'The end, for now'), h('p', {}, 'More places are on their way.'), h('button.ask', { onclick: () => this.show(CONTENTS) }, 'Back to the contents'))
    page.classList.add('last-page')
    page.prepend(platform())
    return [page, this.lining(1)]
  }
  private page(side: 0 | 1, place: Place | undefined, kind: string, head: string | HTMLElement | false, ...body: (Node | string | false | undefined | null)[]) {
    const way = side ? 1 : -1, corner = (way: 1 | -1) => this.next(way) && h('button.corner-turn', { 'data-way': String(way), 'aria-label': way > 0 ? 'Next page' : 'Previous page', onclick: () => this.step(way) }, way > 0 ? '›' : '‹')
    const el = h('section.page', {},
      head && h('div.running', {}, head),
      h('div.body', {}, ...body),
      h('footer', {}, narrow() ? corner(-1) : side === 0 && corner(way), h('div.foot', {}, (side === 1 || narrow()) && this.bookmark(), h('span', {}, this.number(side))), narrow() ? corner(1) : side === 1 && corner(way)))
    el.classList.add(kind, side ? 'recto' : 'verso')
    if (place) dress(el, place)
    return el
  }
  /** The number at the bottom of a page. The last page has none: how long the index is depends on the finds and on the screen. */
  private number(side: number) { return this.at === END ? '' : String(number(this.at, this.at === INDEX ? this.side + (narrow() ? 0 : side) : side)) }
  private leaves() {
    const leaf = (side: 0 | 1) => { const { head, body, thumb } = this.index.page(this.side + side, narrow() ? 1 : 2), page = this.page(narrow() ? ((this.side & 1) as 0 | 1) : side, undefined, 'index', head, ...body); if (narrow() || side) page.append(thumb); return page }
    return narrow() ? [leaf(0)] : [leaf(0), leaf(1)]
  }
  /** The inside of a cover, with the way to the outside of it. */
  private lining(way: 1 | -1) {
    const corner = (to: 1 | -1) => h('button.corner-turn', { 'data-way': String(to), 'aria-label': to !== way ? 'Turn the page' : way > 0 ? 'Back cover' : 'Front cover', onclick: () => this.step(to) }, to > 0 ? '›' : '‹')
    return h(way > 0 ? 'section.page.endpaper.recto' : 'section.page.endpaper.verso', {}, way > 0 ? packed() : lid(this.snaps()), h('div.body'), h('footer', {}, (narrow() || way < 0) && corner(-1), (narrow() || way > 0) && corner(1)))
  }
  /** The latest finds, for the lid. Many more than fit there, because some may have no picture. */
  private snaps() {
    const all = spreads.flatMap((s, at) => (s.id && this.found(s) ? [{ s, at, day: +this.progress.when(s.place!.path, s.id)! }] : []))
    return all.sort((a, b) => b.day - a.day).map(({ s, at }) => ({ name: this.info(s).name, picture: () => picture(s.place!.path, s.id!, true), open: () => this.show(at) }))
  }
  /** Whether the account is there matters: then it is about every device. */
  private async empty() {
    const n = this.progress.all().size
    if (!await sure({ title: 'Start again?', text: `This empties your Wanderbook${this.shared() ? ' here, in your account and on your other devices' : ''}: ${n} ${n === 1 ? 'find' : 'finds'}. You can bring ${n === 1 ? 'it' : 'them'} back from this page for ${KEEP} days.`, go: 'Empty my book', stay: 'Keep my finds', word: 'empty' })) return
    if (!this.progress.clear() && !(await sure({ title: 'This cannot be undone', text: 'Your browser does not let us keep a copy, so your finds would be gone for good.', go: 'Empty it for good', stay: 'Keep my finds', word: 'for good' }) && this.progress.clear(true))) return
    parties.clear()
    this.show(this.at, this.side, true)
  }
  private again() {
    return !this.progress.empty && h('button.ask', { onclick: () => void this.empty() }, 'Start again')
  }
  /** After starting again: the way back. */
  private rescue() {
    const old = this.progress.lost()
    return old && h('p', {}, h('button.ask', { onclick: () => { this.progress.restore(); this.show(this.at, this.side, true) } }, `Bring back ${old.n} ${old.n === 1 ? 'find' : 'finds'}`), ` (until ${old.until.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })})`)
  }
  private title() {
    const { sights, secrets } = score(this.progress, world, true), far = share(this.progress, world)
    const page = this.page(1, undefined, 'front', false, h('h2', { tabindex: '-1' }, 'Wanderbook'), this.rescue() || h('p', {}, 'Everything seen and found on the map'), ticket(far),
      h('p.sum', {}, h('span.key.sights', {}, `${sights.found} of ${sights.total} sights`), h('span.key.secrets', {}, `${secrets.found} of ${secrets.total} secrets`)),
      this.account ? this.account() : this.again())
    page.classList.add('title')
    page.prepend(journey(far))
    return [this.lining(-1), page]
  }

  /** On the left the parts of the book, on the right everything in the one that is chosen. */
  private contents() {
    const mine = part(this.chosen), land = address(this.chosen)[0]
    const all = family(world).filter((p) => overview(p) || overview(p.parent!)).flatMap((p) => (p === land || (!land && p.info.kind === 'country') ? [p, ...p.children] : [p]))
    const right = h('div.part')
    const choose = (place: Place) => {
      const rows = (p: Place, deep: number): HTMLElement[] => [this.line(p, deep), ...(overview(p) || p.info.kind === 'country' ? [] : p.children.flatMap((c) => rows(c, deep + 1)))]
      right.replaceChildren(h('header', {}, this.picture(place), h('div', {}, h('h3', {}, calledBoth(place)), h('p', {}, place.info.tagline))), h('ul.lines', {}, ...rows(place, 0)))
      dress(right, place)
    }
    choose(mine)
    const list = h('ul.lines', {}, ...all.map((p) => {
      const button: HTMLElement = h('button', { 'aria-current': p === mine ? 'true' : undefined, onclick: () => {
        list.querySelector('[aria-current]')?.removeAttribute('aria-current')
        button.setAttribute('aria-current', 'true')
        this.chosen = p
        if (narrow()) return this.show(CONTENTS, 1)
        choose(p)
        this.book.fit()
        right.classList.remove('fresh')
        void right.offsetWidth // so that it starts again
        right.classList.add('fresh')
      } }, ring(share(this.progress, p)), calledBoth(p), h('i.leader'), h('small', {}, String(number(chapter(p), 0))))
      return h('li', { 'data-deep': overview(p) || p.info.kind === 'country' ? '0' : '1' }, button)
    }))
    list.append(h('li', { 'data-deep': '0' }, h('button', { onclick: () => this.show(INDEX) }, h('span', {}, 'Index'), h('i.leader'), h('small', {}, String(number(INDEX, 0))))))
    return [
      this.page(0, undefined, 'contents', false, h('h2', { tabindex: '-1' }, 'Contents'), list),
      this.page(1, undefined, 'contents', false, right, h('p.covers', {}, h('button.ask', { onclick: () => this.show(FRONT) }, 'Front cover'), h('button.ask', { onclick: () => this.show(BACK) }, 'Back cover')), h('p.unofficial', {}, 'A private hobby project, with no ties to any county or municipality. Coats of arms only show which place is which. The letters on the signs of Sweden are Tratex by Vägverket, and those of Lithuania ', h('a', { href: 'https://github.com/shoorick/russian-road-sign-font', target: '_blank', rel: 'noopener' }, 'Russian Road Sign'), ' by Alexander Sapozhnikov (', h('a', { href: 'https://creativecommons.org/licenses/by-sa/3.0/', target: '_blank', rel: 'noopener' }, 'CC BY-SA 3.0'), ').')),
    ]
  }
  private line(place: Place, deep: number) {
    return h('li', { 'data-deep': String(deep) }, h('button', { onclick: () => this.show(chapter(place)) }, calledBoth(place), h('i.leader'), h('span.stand', {}, ...standing(this.progress, place)), h('small', {}, String(number(chapter(place), 0)))))
  }
  private picture(place: Place) {
    const el = h('div.shield', { 'aria-hidden': 'true' }, place.arms && h('img', { src: place.arms, alt: '' }))
    if (!place.arms && continents[place.path]) el.innerHTML = continents[place.path]
    return el
  }

  private place(place: Place) {
    const { sights, secrets } = score(this.progress, place), up = (overview(place) ? trail(place) : address(place)).slice(0, -1)
    const things = (kind: 'sight' | 'secret') => h('ol.stamps', {}, ...spreads.map((s, at) => [s, at] as const).filter(([s]) => s.place === place && s.kind === kind).map(([s, at]) => this.small(s, at)))
    const above = up.length > 0 && h('nav', { 'aria-label': 'Where this is' }, ...up.flatMap((p, i) => [i > 0 && ' › ', h('button', { onclick: () => this.show(chapter(p)) }, calledBoth(p))]).filter((x) => !!x))
    return [
      this.page(0, place, 'opening', false,
        h('header', {}, place.arms && this.picture(place),
          h('div', {}, above, h('h3', { tabindex: '-1' }, calledBoth(place)), h('p', {}, place.info.tagline),
            !overview(place) && complete(this.progress, place) ? h('button.more', { onclick: () => this.close(() => this.party(place)) }, 'Watch the celebration') : h('button.go', { onclick: () => this.close(() => this.go(place.path)) }, 'Go there')),
          !overview(place) && complete(this.progress, place) && stuck(place)),
        ...(sights.total ? [this.heading('sights', 'Sights', `${sights.found} of ${sights.total} seen. Look for the square signs.`), things('sight')] : []), overview(place) && this.map(place), complete(this.progress, place) && this.about(place)),
      this.page(1, place, 'opening', false,
        ...(overview(place) ? this.inside(place) : [
          this.heading('secrets', 'Secrets', `${secrets.found} of ${secrets.total} found. Small things, with no marker.`), things('secret'),
          ...(place.children.length ? [h('h4', {}, 'Further in'), h('ul.lines.further', {}, ...place.children.map((c) => h('li', {}, h('button', { onclick: () => this.show(chapter(c)) }, ring(share(this.progress, c)), h('span', {}, c.info.name), h('i.leader'), h('small', {}, String(number(chapter(c), 0)))))))] : []),
        ])),
    ]
  }
  /** What the pattern and the buttons are, once everything is found. */
  private about(place: Place) {
    const by = dressedBy(place)
    return h('aside.about', {}, h('i', { 'aria-hidden': 'true' }), h('p', {}, h('b', {}, by && by !== place ? `The pattern and the buttons, shared with ${by.info.name}` : 'The pattern and the buttons'), (by?.design ?? mail)().about))
  }
  private map(place: Place) {
    const el = h('div.atlas')
    void atlas(place.path).then((draw) => { el.innerHTML = draw })
    return el
  }
  /** The world and the continents have nothing to find of their own. Their page shows where to look further. */
  private inside({ info, children }: Place) {
    const ready = children.filter((p) => complete(this.progress, p)).length
    return [
      h('h4', {}, info.kind === 'world' ? 'Continents' : 'Countries', h('small', {}, `${ready} of ${children.length} complete. More to come.`)),
      h('ol.maps', {}, ...children.map((p) => h('li', {}, h('button', { onclick: () => this.show(chapter(p)) }, this.picture(p), h('b', {}, calledBoth(p)), h('small', {}, ...standing(this.progress, p)))))),
    ]
  }
  private heading(kind: Kind, name: string, text: string) {
    return h('h4', {}, h(`span.key.${kind}`, {}, name), h('small', {}, text))
  }
  /** A stamp with its picture, or an empty frame. */
  private stamp(s: Spread, small = false) {
    const { icon } = this.info(s)
    if (!this.found(s)) return h(`div.photo.empty.${s.kind!}`, {}, h('span', {}, s.kind === 'sight' ? icon : '?'))
    const el = h(`div.photo.stamp.${s.kind!}`, { 'data-country': country(s.place!) }, h('span', {}, icon), postmark(s.place!, this.progress.when(s.place!.path, s.id!)!))
    void picture(s.place!.path, s.id!, small).then((src) => { if (src) el.firstElementChild!.replaceWith(h('img', { src, alt: '' })) })
    return el
  }
  private small(s: Spread, at: number) {
    const found = this.found(s), secret = !found && s.kind === 'secret', name = secret ? words[(this.info(s) as SecretInfo).difficulty] : this.info(s).name
    return h('li', {}, h('button', { 'data-id': s.id, 'aria-label': found ? name : secret ? `Not found yet: ${name}` : `Not seen yet: ${name}`, onclick: () => this.show(at) }, this.stamp(s, true), h(found ? 'b' : 'span.not', {}, name)))
  }

  /** The texts did not arrive: no connection, or a new version of the site since this page was opened. */
  private lost() { return h('div.story', {}, h('p', {}, 'This text could not be loaded. Check your connection, or try reloading the page.'), h('button.ask', { onclick: () => { const { at, side } = this; void read(spreads[at].place!).then(() => { if (this.at === at) this.show(at, side, true) }, (error) => console.error(error)) } }, 'Try again')) }
  /** One sight or secret: the picture on the left, what there is to know on the right. */
  private thing(s: Spread) {
    const place = s.place!, info = this.info(s), found = this.found(s), sight = s.kind === 'sight', one = narrow(), missing = !legible(place) && this.lost()
    const back = h('button', { onclick: () => this.show(chapter(place), one && !sight ? 1 : 0) }, '‹ ', calledBoth(place))
    const title = (name: string) => h('h3', { tabindex: '-1' }, name)
    const when = found && this.progress.when(place.path, s.id!)!.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    const big = h('div.big', {}, this.stamp(s), h('p.when', {}, when ? `${sight ? 'Seen' : 'Found'} ${when}` : sight ? 'Not seen yet' : 'Not found yet'))
    if (!found) {
      const hint = sight ? h('p', {}, 'Look for its square sign on the map.') : missing || h('p.clue', { hidden: true }, (info as SecretInfo).clue)
      const ask = !sight && !missing && h('button.ask', { onclick: () => { hint.hidden = false; (ask as HTMLElement).remove() } }, 'Give me a clue')
      const text = [title(sight ? info.name : 'Still a secret'), !sight && h('p', {}, `${words[(info as SecretInfo).difficulty]}, somewhere in ${place.info.name}.`), hint, ask, h('div', {}, h('button.go', { onclick: () => this.close(() => this.go(place.path)) }, 'Go and look'))]
      const left = this.page(0, place, 'plate-page', back, big, ...(one ? text : []))
      return one ? [left] : [left, this.page(1, place, 'text', sight ? 'Sight' : 'Secret', ...text)]
    }
    if (one) {
      // The picture and the short version, and the rest on the next page. Only the page that shows is made.
      const page = this.side
        ? this.page(1, place, 'text', back, title(info.name), story(place, { fact: info.more!, source: info.source }, this.ways))
        : this.page(0, place, 'plate-page', back, big, title(info.name), missing || story(place, { fact: info.fact, source: info.more ? undefined : info.source }, this.ways), info.more && h('button.more', { onclick: () => this.step(1) }, 'Read more ›'))
      return [page, page]
    }
    return [this.page(0, place, 'plate-page', back, big), this.page(1, place, 'text', sight ? 'Sight' : 'Secret', title(info.name), missing || story(place, info, this.ways))]
  }
}
