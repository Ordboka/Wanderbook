// The pages of the index at the back of the Wanderbook. What is on them comes from register.ts.
import { places, read } from '@/core/registry'
import { h } from './dom'
import { register, visible, type Line, type Ref, type Spread } from './register'

export class Backmatter {
  /** Without the texts there are only the names of places, sights and secrets. */
  private all?: Line[]
  ready = false
  private lines: Line[] = []
  /** Which line each page starts with. How many fit depends on the screen, so this is measured. */
  private starts?: number[]
  constructor(private spreads: Spread[], private found: (s: Spread) => boolean, private book: HTMLElement, private show: (at: number) => void, private turn: (page: number) => void) {}

  /** Fetches the texts of every place, once somebody wants to look something up. */
  async prepare() {
    try { await Promise.all([...places.values()].map(read)); this.ready = true } catch (error) { console.error(error) }
    this.all = register(this.spreads)
    this.forget()
  }
  /** The finds or the size of the pages are not what they were. */
  forget() { this.starts = undefined }
  /** The same, for whoever has this page open. Says where its first line has gone. */
  again(page: number) {
    const line = this.starts?.[page] ?? 0
    this.forget()
    return this.measured().findLastIndex((start) => start <= line)
  }
  get pages() { return this.measured().length }

  private measured() {
    if (this.starts) return this.starts
    if (!this.all) return [0]
    this.lines = visible(this.all, this.found)
    // All of it goes on one page that is too small. The browser makes a new column whenever one is full, and those are counted.
    const starts = [0], slot = h('div.slot.right')
    slot.style.visibility = 'hidden'
    this.book.append(slot)
    for (const first of [true, false]) {
      if (!first && starts.length < 2) break
      const from = starts.at(-1)!, list = this.list(from), page = h('section.page.recto.index', {}, h('div.running', {}, this.head(0, 1)), h('div.body', {}, ...(first ? this.title() : []), list), h('footer'))
      slot.replaceChildren(page)
      const wide = +getComputedStyle(list).columnCount || 1
      let column = -1, left = -1
      for (const el of list.children as HTMLCollectionOf<HTMLElement>) {
        if (el.offsetLeft > left + 8) {
          left = el.offsetLeft
          if (++column && column % wide === 0) { starts.push(+el.dataset.line!); if (first) break }
        }
      }
    }
    slot.remove()
    return (this.starts = starts)
  }
  /** The lines from one up to another, with a letter above the first of each. */
  private list(from: number, to = this.lines.length) {
    return h('ol.register', {}, ...this.lines.slice(from, to).flatMap((line, i) => {
      const n = String(from + i), fresh = line.letter !== this.lines[from + i - 1]?.letter
      return [fresh && h('li.initial', { 'data-line': n }, h('h3', {}, line.letter)), this.line(line, n)]
    }))
  }
  private line({ article, name, place, refs }: Line, n: string) {
    const words = [article && h('i', {}, `${article} `), name], [{ spread: { place: at, id } }] = refs, where = at!.info.name.split(' & ')[0]
    const number = ({ at }: Ref) => String((at - 1) * 2)
    const seen = (r: Ref) => !r.spread.id || this.found(r.spread)
    // “The bridge” says little without the place it is in.
    if (refs.length < 2) return h('li', { 'data-line': n, 'data-place': !!place }, h('button', { 'data-new': !seen(refs[0]), onclick: () => this.show(refs[0].at) }, ...words, id && !name.includes(where) && h('small', {}, ` ${where}`), ' ', h('b', {}, number(refs[0]))))
    return h('li', { 'data-line': n, 'data-place': !!place }, ...words, ...refs.flatMap((r, i) => [i ? ', ' : ' ', h('button', { 'data-new': !seen(r), title: this.what(r), 'aria-label': `${number(r)}, ${this.what(r)}`, onclick: () => this.show(r.at) }, h('b', {}, number(r)))]))
  }
  private what({ spread: { place, id, kind } }: Ref) { return !id ? place!.info.name : (kind === 'sight' ? place!.info.sights![id] : place!.info.secrets[id]).name }
  private title() {
    const left = (this.all?.length ?? 0) - this.lines.length
    return [h('h2', { tabindex: '-1' }, 'Index'), h('p', {}, !this.all ? 'One moment, somebody is still reading all the stories.' : !this.ready ? 'The stories could not be loaded, so only names are here for now. Check your connection, or try reloading the page.' : left ? `It grows as you find things. ${left.toLocaleString('en-GB')} ${left === 1 ? 'line is' : 'lines are'} still missing.` : 'Everything is in it.')]
  }
  /** From which letter to which. */
  private head(from: number, to: number) {
    const [a, b] = [from, to - 1].map((i) => this.lines[i]?.letter.replace('0–9', '#'))
    return h(from ? 'h2' : 'span', from ? { tabindex: '-1' } : {}, a === b ? a : `${a} – ${b}`)
  }
  /** One page, and the letters along the edge that lead to the others. `open` is how many pages lie side by side. */
  page(at: number, open: number) {
    const starts = this.measured(), from = starts[at], to = starts[at + 1] ?? this.lines.length, pair = at - (at % open)
    const first = new Map<string, number>()
    this.lines.forEach((l, i) => { if (!first.has(l.letter)) first.set(l.letter, i) })
    const here = new Set(this.lines.slice(starts[pair], starts[pair + open] ?? this.lines.length).map((l) => l.letter))
    const thumb = h('nav.thumb', { 'aria-label': 'Letters' }, ...['0–9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => {
      const line = first.get(letter)
      return h('button', { disabled: line === undefined, 'aria-label': letter, 'aria-current': here.has(letter) ? 'true' : undefined, onclick: () => this.turn(starts.findLastIndex((s) => s <= line!)) }, letter === '0–9' ? '#' : letter)
    }))
    if (from === undefined || !this.all) return { head: h('span'), body: at ? [] : this.title(), thumb }
    return { head: this.head(from, to), body: [...(at ? [] : this.title()), this.list(from, to)], thumb }
  }
}
