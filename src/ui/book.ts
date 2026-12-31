// A book that lies open: two pages side by side, or one on a narrow screen. It knows how to open, close and turn, not what it says.
import { sound } from '@/engine/sound'
import { h } from './dom'

export const narrow = () => innerWidth < 760
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const soft = 'cubic-bezier(.45, .05, .3, 1)'

/** Closed, with the front or the back up. */
export type Shut = '' | 'front' | 'back'

export class Book {
  private shut: Shut = ''
  readonly el = h('div.tome')
  private left = h('div.slot.left')
  private right = h('div.slot.right')
  private boards = h('div.boards')
  private piles = [h('i.pile.left'), h('i.pile.right')]
  private moving: Animation[] = []
  private extra: HTMLElement[] = []
  private after?: () => void

  /** `landed` is called whenever the pages have come to rest. */
  constructor(private landed: () => void) { this.el.append(this.boards, ...this.piles, this.left, this.right) }

  /** The pages that lie open, or the cover of the closed book. On a narrow screen there is only one, in the right half. */
  private lay(pages: HTMLElement[], shut: Shut = '') {
    this.shut = shut
    const left = shut === 'back' && !narrow()
    this.left.replaceChildren(...(left ? pages : pages.slice(0, -1)))
    this.right.replaceChildren(...(left ? [] : [pages.at(-1)!]))
    this.el.dataset.shut = shut
    this.fit()
    this.landed()
  }
  /** Nothing in a book scrolls, so a full page is set a little tighter until everything is on it. */
  fit() {
    for (const page of this.el.querySelectorAll<HTMLElement>('.page:not(.blank)')) {
      const body = page.querySelector<HTMLElement>('.body')!
      body.classList.remove('over') // or it seems to fit however full it is
      for (let n = 0; n < 5; n++) { page.dataset.tight = String(n); if (body.scrollHeight <= body.clientHeight + 1) break }
      body.classList.toggle('over', body.scrollHeight > body.clientHeight + 1) // only on the smallest screens
    }
  }
  /** How far into the book this is, from 0 to 1: the piles on both sides show it. */
  depth(part: number) {
    this.el.style.setProperty('--before', `${2 + part * 9}px`)
    this.el.style.setProperty('--after', `${11 - part * 9}px`)
  }
  /** Whatever is still moving is there at once. */
  settle() {
    const after = this.after
    this.after = undefined
    this.moving.forEach((a) => a.cancel())
    this.moving = []
    this.extra.forEach((el) => el.remove())
    this.extra = []
    this.el.classList.remove('moving')
    after?.()
  }
  private run(after: () => void) {
    this.after = after
    // Only now is anything in three dimensions. At rest the pages are flat, or the browser draws seams across them.
    this.el.classList.add('moving')
    const all = this.moving
    void Promise.all(all.map((a) => a.finished)).then(() => { if (this.moving === all) this.settle() }, () => { /* cut short by settle() */ })
  }
  private move(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) { this.moving.push(el.animate(frames, { fill: 'both', ...options })) }
  private shade(on: HTMLElement, frames: number[], options: KeyframeAnimationOptions) {
    const el = h('i.shade')
    on.append(el)
    this.extra.push(el)
    this.move(el, frames.map((opacity) => ({ opacity })), options)
  }
  private leaf(front: HTMLElement, back: HTMLElement, kind: 'div' | 'div.cover' = 'div') {
    const el = h(kind, {}, h('div.face', {}, front), h('div.face.back', {}, back))
    el.classList.add('leaf')
    this.el.append(el)
    this.extra.push(el)
    return el
  }

  /** `way` is 1 for onwards and -1 for back. A long way turns more than one leaf. `shut` is for pages that are a cover. */
  turn(pages: HTMLElement[], way: 1 | -1 | 0, far = 1, shut: Shut = '') {
    this.settle()
    const was = this.shut, old = [this.left.firstElementChild, this.right.firstElementChild] as (HTMLElement | null)[]
    if (!way || calm() || !(old[0] || old[1])) return this.lay(pages, shut)
    if (was && shut) return this.flip(pages, shut)
    if (!narrow() && (was || shut)) {
      const cover = was ? (old[0] ?? old[1])! : pages[0], inner = was ? pages : (old as HTMLElement[])
      this.el.dataset.shut = ''
      return this.swing(inner, cover, was || shut, !was, false, () => this.lay(pages, shut))
    }
    this.el.dataset.shut = ''
    const blank = () => h('div.page.blank'), one = pages.length < 2
    const n = far < 2 ? 1 : far < 12 ? 2 : far < 150 ? 3 : 5
    const time = one ? 480 : n > 1 ? 640 : 760, lag = one ? 70 : 95
    // First what lies underneath, then the leaves on top of it.
    const [under, fronts, backs] = way > 0
      ? [[old[0], pages.at(-1)!], [old[1], ...Array.from({ length: n - 1 }, blank)], [...Array.from({ length: n - 1 }, blank), one ? blank() : pages[0]]]
      : [[one ? null : pages[0], old[1]], [...Array.from({ length: n - 1 }, blank), pages.at(-1)!], [one ? blank() : old[0]!, ...Array.from({ length: n - 1 }, blank)]]
    fronts.forEach((front, i) => {
      const el = this.leaf(front!, backs[i]!), z = (way * (n - i)) / 2, options = { duration: time, delay: i * lag, easing: soft }
      const from = `rotateY(0deg) skewY(0deg) translateZ(${z}px)`, to = `rotateY(-180deg) skewY(0deg) translateZ(${z}px)`, half = `rotateY(-90deg) skewY(${way * -2.5}deg) translateZ(${z}px)`
      this.move(el, (way > 0 ? [from, half, to] : [to, half, from]).map((transform) => ({ transform })), options)
      for (const face of el.children) this.shade(face as HTMLElement, [0, 0.75, 0], options)
      sound.hiss({ from: 2600, to: 900, dur: 0.22, vol: 0.035, delay: (i * lag) / 1000 + 0.04 })
    })
    this.left.replaceChildren(...(under[0] ? [under[0]] : []))
    this.right.replaceChildren(under[1]!)
    const whole = { duration: time + (n - 1) * lag, easing: 'linear' }
    this.shade(this.right, way > 0 ? [0.8, 0.25, 0] : [0, 0.25, 0.8], whole)
    if (!one) this.shade(this.left, way > 0 ? [0, 0.25, 0.8] : [0.8, 0.25, 0], whole)
    this.fit()
    this.run(() => this.lay(pages, shut))
  }
  /** The closed book is turned over. */
  private flip(pages: HTMLElement[], shut: Shut) {
    const side = shut === 'back' ? 1 : -1, off = narrow() ? 0 : 25, at = (s: number) => `translateX(${s * off}%)`, half = { duration: 260, easing: 'ease-in' }
    // It turns around its own middle, which is a quarter from the middle of the open book.
    const pivot = (s: number) => { this.el.style.transformOrigin = `${50 - s * off}% 50%` }
    pivot(-side)
    sound.hiss({ from: 700, to: 240, dur: 0.3, vol: 0.05 })
    this.move(this.el, [{ transform: `${at(-side)} rotateY(0deg)` }, { transform: `${at(-side)} rotateY(${-90 * side}deg)` }], half)
    this.run(() => {
      this.lay(pages, shut)
      pivot(side)
      this.move(this.el, [{ transform: `${at(side)} rotateY(${90 * side}deg)` }, { transform: `${at(side)} rotateY(0deg)` }], { duration: 300, easing: 'ease-out' })
      this.run(() => { this.el.style.transformOrigin = '' })
    })
  }
  /** Out of the shelf: the book appears, and its cover swings open. */
  open(pages: HTMLElement[], cover: HTMLElement) {
    this.settle()
    this.lay(pages)
    if (calm()) return
    this.swing(pages, cover, 'front', false, true, () => this.lay(pages))
  }
  close(cover: HTMLElement, after: () => void) {
    this.settle()
    if (calm()) return after()
    if (this.shut) {
      const at = getComputedStyle(this.el).transform
      this.move(this.el, [{ transform: at, opacity: 1 }, { transform: `${at === 'none' ? '' : at} scale(.86)`, opacity: 0 }], { duration: 220 })
      return this.run(after)
    }
    this.swing([this.left.firstElementChild, this.right.firstElementChild].filter((p) => !!p) as HTMLElement[], cover, 'front', true, true, after)
  }
  /** The front or the back cover opens or closes, with the page on its inside. `pages` are the open ones; `far` is all the way in from or out of sight. */
  private swing(pages: HTMLElement[], cover: HTMLElement, which: Shut, closing: boolean, far: boolean, after: () => void) {
    const one = pages.length < 2, back = which === 'back', options: KeyframeAnimationOptions = { duration: far ? (closing ? 420 : 950) : 700, easing: soft, direction: closing ? 'reverse' : 'normal' }
    this.left.replaceChildren(...(one || !back ? [] : [pages[0]]))
    this.right.replaceChildren(...(back ? [] : [pages.at(-1)!]))
    const leaf = back ? this.leaf(pages[1], cover, 'div.cover') : this.leaf(cover, one ? h('div.page.blank') : pages[0], 'div.cover')
    if (back) leaf.classList.add('last')
    this.fit()
    this.el.classList.add(back ? 'swinging-back' : 'swinging')
    const [from, to] = back ? [-180, 0] : [0, -180], turned = (deg: number) => `rotateY(${deg}deg) translateZ(${back ? -1 : 1}px)`
    this.move(leaf, [{ transform: turned(from) }, ...(far && !closing ? [{ transform: turned(from), offset: 0.18 }] : []), { transform: turned(to) }], options)
    const aside = `translateX(${one ? 0 : back ? 25 : -25}%)`
    this.move(this.el, far
      ? [{ transform: `${aside} scale(.86)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'translateX(0%) scale(1)', opacity: 1 }]
      : [{ transform: aside }, { transform: 'translateX(0%)' }], options)
    sound.hiss({ from: 700, to: 240, dur: 0.35, vol: 0.05, delay: closing || !far ? 0 : 0.2 })
    this.run(() => {
      this.el.classList.remove('swinging', 'swinging-back')
      after()
    })
  }
}
