// Finds out how much detail this device can draw, by watching how long the frames take.

/** From everything to the least: how sharp the picture is, how fine the shadows, and in which frames they are drawn anew (which is drawing the whole place twice). */
export const DETAIL = [{ sharp: 2, shadow: 2048, every: 1 }, { sharp: 1.5, shadow: 2048, every: 2 }, { sharp: 1, shadow: 1024, every: 2 }]
/** Milliseconds. Slower than `SLOW` (40 pictures a second) is too slow. `WINDOW` is how long to watch before deciding, after a pause of `REST` in which a place gets going. Longer than `GAP` is not a slow frame: the page was hidden. */
const SLOW = 25, WINDOW = 2000, REST = 1200, GAP = 1000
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
    if (place) this.from = undefined
  }
  /** The last frame took `ms`. Says whether the level has changed. */
  frame(ms: number) {
    if (this.done) return false
    if (ms > GAP) { this.again(); return false }
    if (this.rest > 0) { this.rest -= ms; return false }
    this.frames.push(ms)
    this.sum += ms
    if (this.sum < WINDOW) return false
    const time = this.frames.sort((a, b) => a - b)[this.frames.length >> 1], was = this.level
    this.again()
    if (time <= SLOW) return false
    if (was < DETAIL.length - 1) { this.from ??= { level: was, time }; this.level++ }
    // A phone that saves its battery draws 30 pictures a second whatever they look like. Then they may as well look good.
    else if (this.from) { if (time > this.from.time * WORTH) { this.level = this.from.level; this.done = true } this.from = undefined }
    return this.level !== was
  }
}
