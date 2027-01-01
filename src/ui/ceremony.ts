// A new sticker or ticket is put in the book: it comes up large, flies to its place and is pressed down. The logbook decides where and when.
import { sound } from '@/engine/sound'
import { h } from './dom'

/** Thrown out of whatever is being waited for, when somebody has seen enough. */
export const SKIPPED = Symbol('skipped')
const spring = 'cubic-bezier(.2, 1.5, .4, 1)'

export class Ceremony {
  private over = false
  private moving = new Set<Animation>()
  private table = h('div.award-table', { 'aria-hidden': 'true', inert: true })
  /** The one in the air, and where it is now. */
  private flying?: HTMLElement
  private now = { x: 0, y: 0, css: 'translate(0px, 0px) rotate(-4deg) scale(1)' }

  constructor(box: HTMLElement, private draw: () => string, private kind: 'sticker' | 'ticket' = 'sticker') { this.table.classList.add(`new-${kind}`); box.append(this.table) }
  /** Everything is an animation, the pauses too, so that all of it can be stopped at once. */
  private async play(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions, keep = false) {
    if (this.over) throw SKIPPED
    const a = el.animate(frames, { fill: 'both', ...options })
    this.moving.add(a)
    await a.finished.catch(() => { throw SKIPPED })
    this.moving.delete(a)
    if (!keep) a.cancel()
  }
  wait(duration: number) { return this.play(this.table, [], { duration }) }
  stop() { this.over = true; this.moving.forEach((a) => a.cancel()) }
  end() { this.table.remove() }

  /** The closed book comes up from below. */
  rise(book: HTMLElement) {
    const at = getComputedStyle(book).transform, base = at === 'none' ? '' : at
    sound.hiss({ from: 300, to: 900, dur: 0.4, vol: 0.04 })
    return this.play(book, [{ transform: `translateY(60px) ${base} scale(.9)`, opacity: 0 }, { transform: `translateY(0) ${base} scale(1)`, opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2, .8, .3, 1)' })
  }
  /** Here it is, for everybody to see. */
  async present(name: string) {
    this.flying = this.sheet()
    const title = h('p', {}, h('b', {}, name), h('span', {}, `New ${this.kind}`))
    this.table.append(title)
    sound.tune('72:.5 79:.5 84:1', { bpm: 280, voice: 'glass', vol: 0.07 })
    void this.play(title, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 1250 }).then(() => title.remove(), () => { /* skipped */ })
    await this.play(this.flying, [{ transform: 'scale(.2) rotate(-40deg)', opacity: 0 }, { transform: 'scale(1) rotate(-4deg)', opacity: 1 }], { duration: 480, easing: spring }, true)
    await this.wait(700)
  }
  /** Somebody may put it where they like: resolves with the spot on the screen, or with nothing when it is left to the book. `small` is how large it is down there, next to now, and `fits` tells whether it may lie at a spot. */
  async offer(small: (big: number) => number, fits: (x: number, y: number) => boolean, left: Promise<void>) {
    const el = this.flying!, hint = h('p.hint', {}, h('b', {}, 'Drag it to where you want it')), home = el.getBoundingClientRect(), mid = { x: home.x + home.width / 2, y: home.y + home.height / 2 }
    this.table.append(hint)
    void this.play(hint, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }, true).catch(() => { /* skipped */ })
    for (const a of el.getAnimations()) a.cancel()
    const put = (x: number, y: number, k: number, turn: number) => { this.now = { x, y, css: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${k})` }; el.style.transform = this.now.css }
    put(0, 0, 1, -4)
    el.classList.add('loose')
    this.table.inert = false
    let asleep = 0
    try {
      return await Promise.race([left.then(() => undefined), new Promise<undefined>((done) => { asleep = window.setTimeout(done, 15_000) }), new Promise<{ x: number; y: number }>((done) => {
        let held = false
        el.onpointerdown = (e) => { clearTimeout(asleep); held = true; el.setPointerCapture(e.pointerId); hint.style.visibility = 'hidden'; put(e.clientX - mid.x, e.clientY - mid.y, small(el.offsetWidth) * 1.1, 0) }
        el.onpointermove = (e) => { if (!held) return; put(e.clientX - mid.x, e.clientY - mid.y, small(el.offsetWidth) * 1.1, 0); el.classList.toggle('no', !fits(e.clientX, e.clientY)) }
        el.onpointerup = el.onpointercancel = (e) => {
          if (!held) return
          held = false
          el.classList.remove('no')
          if (e.type === 'pointerup' && fits(e.clientX, e.clientY)) return done({ x: e.clientX, y: e.clientY })
          hint.style.visibility = ''
          put(0, 0, 1, -4)
        }
      })])
    } finally { clearTimeout(asleep); hint.remove(); el.classList.remove('loose'); this.table.inert = true; el.onpointerdown = el.onpointermove = el.onpointerup = el.onpointercancel = null }
  }
  /** Down on `target`, which is hidden until then. The first time it comes from where it was shown, after that from right above. */
  async slap(target: HTMLElement, book: HTMLElement) {
    const shown = !!this.flying, el = this.flying ??= this.sheet()
    const to = target.getBoundingClientRect(), from = el.getBoundingClientRect(), big = el.offsetWidth
    const x = this.now.x + to.x + to.width / 2 - (from.x + from.width / 2), y = this.now.y + to.y + to.height / 2 - (from.y + from.height / 2), wide = target.offsetWidth * (target.currentCSSZoom ?? 1), small = wide / big
    const { rotate, transform } = getComputedStyle(target), m = new DOMMatrix(transform === 'none' ? '' : transform), turn = (rotate === 'none' ? 0 : parseFloat(rotate)) + (Math.atan2(m.b, m.a) * 180) / Math.PI
    const at = (k: number, lift = 0, more = 0) => `translate(${x}px, ${y - lift}px) rotate(${turn + more}deg) scale(${small * k})`, air = 'drop-shadow(0 26px 18px #0007)', down = 'drop-shadow(0 1px 1.5px #000a)'
    sound.hiss({ from: 500, to: 1500, dur: 0.25, vol: 0.03, delay: shown ? 0.1 : 0 })
    await this.play(el, [
      shown ? { transform: this.now.css, opacity: 1, filter: air } : { transform: at(2.3, 50, 16), opacity: 0, filter: air },
      { transform: at(this.kind === 'ticket' ? 1.15 : 1.45, 22, this.kind === 'ticket' ? 3 : 7), opacity: 1, filter: air, offset: 0.72, easing: 'ease-in' },
      { transform: at(1), opacity: 1, filter: down },
    ], { duration: shown ? 620 : 430, easing: 'cubic-bezier(.4, 0, .5, 1)' }, true)
    target.style.visibility = ''
    el.remove()
    this.flying = undefined
    this.now = { x: 0, y: 0, css: '' }
    // The hand that presses it down.
    sound.hiss({ from: 900, to: 140, dur: 0.12, vol: 0.16 })
    sound.note(38, { voice: 'wood', vol: 0.2, dur: 0.2 })
    const base = getComputedStyle(book).transform, still = base === 'none' ? '' : base
    void this.play(book, [{ transform: still || 'none' }, { transform: `${still} scale(.988)` }, { transform: still || 'none' }], { duration: 170 }).catch(() => { /* skipped */ })
    const ring = h('i', { style: `left:${to.x + to.width / 2}px;top:${to.y + to.height / 2}px;width:${wide}px;height:${to.height}px` })
    this.table.append(ring)
    void this.play(ring, [{ transform: 'translate(-50%, -50%) scale(.85)', opacity: 0.9 }, { transform: `translate(-50%, -50%) scale(${this.kind === 'ticket' ? 1.15 : 1.5})`, opacity: 0 }], { duration: 420, easing: 'ease-out' }).then(() => ring.remove(), () => { /* skipped */ })
    await this.play(target, [{ scale: 0.93 }, { scale: 1.03, offset: 0.5 }, { scale: 1 }], { duration: 260 })
  }
  private sheet() {
    const el = h('div.sheet')
    el.innerHTML = this.draw()
    this.table.append(el)
    return el
  }
}
