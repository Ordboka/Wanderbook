import { parties, photos, type Progress } from '@/core/progress'
import { address, overview, trail, world, type Place } from '@/core/registry'
import type { SecretInfo, SightInfo } from '@/core/types'
import { continents } from './continents'
import { dress } from './designs'
import { h } from './dom'
import { complete, score, standing, type Kind } from './hud'
import { country, postmark } from './postmark'
import { story } from './story'

const order = { easy: 0, medium: 1, hidden: 2 }
const words = { easy: 'In plain sight', medium: 'Look closer', hidden: 'Well hidden' }

export class Logbook {
  private box = h('dialog.logbook', { 'aria-label': 'Logbook' })
  private page!: Place

  constructor(private progress: Progress, private go: (path: string) => void, private party: (place: Place) => void) {
    document.body.append(this.box)
    this.box.addEventListener('click', (e) => { if (e.target === this.box) this.box.close() })
  }
  open(place: Place) {
    this.page = place
    this.draw()
    this.box.showModal()
    this.box.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }

  private draw() {
    const { sights, secrets } = score(this.progress, world, true)
    this.box.replaceChildren(
      h('div.spread', {},
        h('aside', {}, h('h2', {}, 'Logbook'), h('p.sum', {}, h('span.key.sights', {}, `${sights.found} of ${sights.total} sights`), h('span.key.secrets', {}, `${secrets.found} of ${secrets.total} secrets`)), h('ul.tree', {}, this.branch(world)),
          sights.found + secrets.found > 0 && h('button.reset', { onclick: () => { if (confirm('Empty the logbook and start again?')) { this.progress.clear(); photos.clear(); parties.clear(); this.draw() } } }, 'Start again'),
          h('p.unofficial', {}, 'A private hobby project, with no ties to any county or municipality. Coats of arms only show which place is which.')),
        this.sheet(this.page)),
      h('button.close', { 'aria-label': 'Close the logbook', onclick: () => this.box.close() }, '×'),
    )
  }
  private turn(place: Place) {
    this.page = place
    this.draw()
    this.box.querySelector<HTMLElement>('[aria-current]')?.focus()
  }
  private branch(place: Place): HTMLElement {
    return h('li', {},
      h('button', { 'aria-current': place === this.page ? 'page' : undefined, onclick: () => this.turn(place) },
        place.info.name, h('small', {}, ...standing(this.progress, place))),
      place.children.length > 0 && h('ul', {}, ...place.children.map((c) => this.branch(c))))
  }
  private sheet(place: Place) {
    const { sights, secrets } = score(this.progress, place), up = (overview(place) ? trail(place) : address(place)).slice(0, -1).map((p) => p.info.name).join(', ')
    const entries = Object.entries(place.info.secrets).sort(([, a], [, b]) => order[a.difficulty] - order[b.difficulty])
    const sheet = h('section.sheet', {},
      h('header', {},
        h('div', {}, up && h('small', {}, up), h('h3', {}, place.info.name), h('p', {}, place.info.tagline)),
        !overview(place) && complete(this.progress, place) ? h('div.finished', {}, h('span.done', {}, 'Complete'), h('button.more', { onclick: () => { this.box.close(); this.party(place) } }, 'Watch the celebration')) : h('button.go', { onclick: () => { this.box.close(); this.go(place.path) } }, 'Go there')),
      ...(sights.total ? [
        this.title('sights', 'Sights', `${sights.found} of ${sights.total} seen. Look for the brown signs.`),
        h('ol.entries', {}, ...Object.entries(place.info.sights!).map(([id, s]) => this.progress.has(place.path, id)
          ? this.entry(place, id, s, 'sight')
          : h('li.entry.unknown.sight', {}, h('div.photo', {}, h('span', {}, s.icon)), h('small', {}, 'Not seen yet'), h('b', {}, s.name)))),
      ] : []),
      ...(overview(place) ? this.inside(place) : [
        this.title('secrets', 'Secrets', `${secrets.found} of ${secrets.total} found. Small things, with no marker.`),
        h('ol.entries', {}, ...entries.map(([id, s]) => {
          if (this.progress.has(place.path, id)) return this.entry(place, id, s, 'secret')
          const clue = h('p.clue', { hidden: true }, s.clue)
          const ask = h('button.ask', { onclick: () => { clue.hidden = false; ask.remove() } }, 'Give me a clue')
          return h('li.entry.unknown', {}, h('div.photo', {}, h('span', {}, '?')), h('small', {}, words[s.difficulty]), h('b', {}, 'Not found yet'), clue, ask)
        })),
      ]))
    dress(sheet, place)
    return sheet
  }
  /** The world and the continents have nothing to find of their own. Their page shows where to look further. */
  private inside({ info, children }: Place) {
    const ready = children.filter((p) => complete(this.progress, p)).length
    return [
      h('h4', {}, info.kind === 'world' ? 'Continents' : 'Countries', h('small', {}, `${ready} of ${children.length} complete. More to come.`)),
      h('ol.entries', {}, ...children.map((p) => {
        const picture = h('div.photo', {}, p.arms && h('img', { src: p.arms, alt: '' }))
        if (!p.arms) picture.innerHTML = continents[p.path] ?? ''
        return h('li.entry.map', {}, h('button', { onclick: () => this.turn(p) }, picture, h('b', {}, p.info.name), h('small', {}, ...standing(this.progress, p))))
      })),
    ]
  }
  private title(kind: Kind, name: string, text: string) {
    return h('h4', {}, h(`span.key.${kind}`, {}, name), h('small', {}, text))
  }
  private entry(place: Place, id: string, s: SecretInfo | SightInfo, kind: 'sight' | 'secret') {
    const picture = photos.get(place.path, id), when = this.progress.when(place.path, id)!
    return h(`li.entry.${kind}`, {},
      h('div.photo.stamp', { 'data-country': country(place) }, picture ? h('img', { src: picture, alt: '' }) : h('span', {}, s.icon), postmark(place, when)),
      h('small', {}, when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })),
      h('b', {}, s.name), story(place, s))
  }
}
