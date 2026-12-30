// Getting around with the keyboard. The map moves under a ring in the middle of the picture, and Enter taps what is in the ring.

/** Which way a key goes: right, up, nearer. */
const WAYS: Record<string, [right: number, up: number, nearer: number]> = {
  ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], '+': [0, 0, 1], '=': [0, 0, 1], '-': [0, 0, -1], _: [0, 0, -1],
}
/** One press goes as far as this many seconds of holding the key: some keyboards and aids let go at once. Only after `HOLD` seconds it goes on by itself. */
export const STEP = 0.12, HOLD = 0.2
/** Here the keys belong to what is being read or written. */
const ELSEWHERE = 'dialog, input, textarea, select, .letter'

export interface KeyActions {
  /** `right` and `up` are in seconds of moving, or of turning and tilting if `turn`. */
  move(right: number, up: number, turn: boolean): void
  zoom(nearer: number): void
  tap(): void
}

export class Keys {
  /** The last key was Tab, so whatever gets the focus now was chosen with it. */
  tabbed = false
  /** By the key on the board, not by what it types: that changes when Shift is let go. */
  private held = new Map<string, { way: [number, number, number]; since: number }>()
  private shift = false

  constructor(private canvas: HTMLElement, private act: KeyActions) {
    addEventListener('keydown', (e) => this.down(e))
    addEventListener('keyup', (e) => { this.shift = e.shiftKey; if (e.key === 'Meta') this.held.clear(); else this.held.delete(e.code) }, { capture: true }) // a Mac says nothing of keys let go while Cmd is down
    addEventListener('blur', () => this.held.clear())
    addEventListener('pointerdown', () => { this.tabbed = false; document.body.classList.remove('keys') }, { capture: true })
  }
  /** Is the ring on the screen? `keys` on the page says that the visitor uses the keyboard. */
  get on() { return document.activeElement === this.canvas && document.body.classList.contains('keys') }

  private down(e: KeyboardEvent) {
    this.shift = e.shiftKey
    this.tabbed = e.key === 'Tab'
    if (this.tabbed) document.body.classList.add('keys')
    const at = e.target as HTMLElement, way = WAYS[e.key], tap = (e.key === 'Enter' || e.key === ' ') && (at === this.canvas || at === document.body)
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !(way || tap) || at.closest?.(ELSEWHERE) || document.querySelector('dialog[open]')) return
    e.preventDefault()
    if (e.repeat) return
    const on = this.on
    document.body.classList.add('keys')
    this.canvas.focus({ preventScroll: true })
    if (way) { this.held.set(e.code, { way, since: 0 }); this.go(way, STEP) } else if (on) this.act.tap() // nobody taps with a ring that is not there yet
  }
  private go([right, up, nearer]: [number, number, number], s: number) {
    if (nearer) this.act.zoom(nearer * s)
    else this.act.move(right * s, up * s, this.shift)
  }
  /** Every frame: goes on with whatever is held down. */
  pass(seconds: number) { for (const key of this.held.values()) if ((key.since += seconds) > HOLD) this.go(key.way, Math.min(seconds, key.since - HOLD)) }
}
