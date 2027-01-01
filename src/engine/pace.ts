// Finds out how much detail this device can draw, by watching how long the frames take.

/** From everything to the least: how sharp the picture is, how fine the shadows, and in which frames they are drawn anew (which is drawing the whole place twice). */
export const DETAIL = [{ sharp: 2, shadow: 2048, every: 1 }, { sharp: 1.5, shadow: 2048, every: 2 }, { sharp: 1, shadow: 1024, every: 2 }, { sharp: 0.75, shadow: 1024, every: 3 }]
/** Milliseconds. Slower than `SLOW` (40 pictures a second) is too slow. `WINDOW` is how long to watch before deciding, after a pause of `REST` in which a place gets going. Longer than `GAP` is not a slow frame: the page was hidden. */
const SLOW = 25, WINDOW = 1500, REST = 500, GAP = 1000
/** Less detail has to make it at least this much quicker. */
const WORTH = 0.85

export class Pace {
  level = 0
  private frames: number[] = []
  private sum = 0
  private rest = REST
  /** How slow it was, and with how much detail, before anything was taken away here. */
  private from?: { level: number; time: number }
  private done = false

  /** Something else is on the screen now: forget what was measured. */
  again(place = false) {
    this.frames = []
    this.sum = 0
    this.rest = REST
    if (place) {
      this.from = undefined
      this.done = false
      // Each new place gets a chance to run at native resolution.
      this.level = Math.min(this.level, DETAIL.length - 2)
    }
  }
  /** The last frame took `ms`. Says whether the level has changed. */
  frame(ms: number) {
    if (this.done) return false
    if (ms > GAP) { this.again(); return false }
    if (this.rest > 0) { this.rest -= ms; return false }
    this.frames.push(ms)
    this.sum += ms
    // A run of very slow frames warrants a quicker response. One shader
    // compilation or a single dropped frame is not enough.
    if (this.frames.length < 8 || (this.sum < WINDOW && this.sum / this.frames.length < 60)) return false
    // Shadow updates make alternate frames more expensive. Trim outliers
    // on both ends and include both kinds of frame in the estimate.
    const frames = this.frames.sort((a, b) => a - b), trim = Math.floor(frames.length / 8)
    const middle = frames.slice(trim, frames.length - trim)
    const time = middle.reduce((a, b) => a + b, 0) / middle.length, was = this.level
    this.again()
    const last = DETAIL.length - 1
    if (time <= SLOW) { this.from = undefined; return false }
    // Keep native resolution at 30 fps. Try sub-native only below 20 fps.
    if (was === last || (was === last - 1 && time < 50)) {
      if (this.from && time > this.from.time * WORTH) {
        this.level = this.from.level
        this.done = true
      }
      this.from = undefined
    } else {
      // Compare sub-native rendering to native resolution. Jumping from
      // full quality straight to the lowest setting confounds two changes.
      if (was === last - 1) this.from = { level: was, time }
      else this.from ??= { level: was, time }
      this.level = time >= 60 && was < last - 1 ? last - 1 : was + 1
    }
    return this.level !== was
  }
}
