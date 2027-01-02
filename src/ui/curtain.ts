// What hangs in front of the map while a place is on its way. Plain, unless the place has an arrival of its own.
import type { Foley } from '@/engine/foley'
import { sound } from '@/engine/sound'
import type { Arrival, Opening } from './arrivals'
import { loud, noises } from './noises'

/** Sharp enough for something that is gone in two seconds. */
const FINE = 1.5
const calm = matchMedia('(prefers-reduced-motion: reduce)')

export class Curtain {
  private canvas = document.createElement('canvas')
  private opening?: Opening
  private turn = 0
  constructor(private el: HTMLElement) { el.append(this.canvas) }
  /** Closes at once in plain white, or dark blue when it is late, and gets its picture as soon as that is there. */
  shut(arrival: Promise<Arrival | undefined>, late = false) {
    this.el.classList.toggle('late', late)
    const mine = ++this.turn
    this.opening = undefined
    this.el.classList.remove('lifting')
    void arrival.then((make) => {
      if (mine !== this.turn || !make || calm.matches) return this.plain(mine)
      const px = Math.min(FINE, devicePixelRatio), { innerWidth: w, innerHeight: h } = window
      Object.assign(this.canvas, { width: Math.ceil(w * px), height: Math.ceil(h * px) })
      this.opening = make(w, h)
      this.draw(0, px)
      this.el.classList.add('drawn', 'shut')
    }).catch((error) => { console.error(error); this.plain(mine) })
  }
  private plain(mine: number) { if (mine === this.turn) { this.el.classList.remove('drawn'); this.el.classList.add('shut') } }
  private draw(k: number, px: number) {
    const c = this.canvas.getContext('2d')!
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, this.canvas.width, this.canvas.height)
    c.setTransform(px, 0, 0, px, 0, 0)
    c.save()
    this.opening!.draw(c, k)
    c.restore()
  }
  open() {
    const mine = ++this.turn, { opening } = this
    if (!opening) { this.el.classList.remove('shut'); return }
    const px = this.canvas.width / innerWidth
    const moments = noises[opening.noise]
    let t = 0, last = 0, next = 0, foley: Foley | null = null
    // Start at the first painted frame. Allow slow displays to keep up with the
    // sound, but never skip the whole arrival after a background pause.
    const frame = (now: number) => {
      if (mine !== this.turn) return
      if (last) t += Math.min(0.2, (now - last) / 1000)
      last = now
      const k = t / opening.seconds
      for (; next < moments.length && (moments[next][0] <= k || k >= 1); next++) { foley ??= sound.foley(loud[opening.noise]); if (foley) moments[next][1](foley, opening.seconds) }
      if (k < 1) { this.draw(k, px); requestAnimationFrame(frame); return }
      this.opening = undefined
      this.el.classList.add('lifting') // it is empty already, so there is nothing left to fade
      this.el.classList.remove('shut', 'drawn')
      this.canvas.width = 0
    }
    requestAnimationFrame(frame)
  }
}
