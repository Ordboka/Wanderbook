import { expect, test, vi } from 'vitest'
import { HOLD, Keys, STEP } from '@/engine/keys'

/** A page with a map on it, and a log of what the keyboard does to that map. */
function keyboard() {
  const on: Record<string, (e: object) => void> = {}, classes = new Set<string>(), log: [string, ...unknown[]][] = []
  const body = { classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c), contains: (c: string) => classes.has(c) } }
  const page = { body, activeElement: body as object, open: false, querySelector: () => (page.open ? {} : null) }
  const canvas = { focus: () => { page.activeElement = canvas } }
  vi.stubGlobal('document', page)
  vi.stubGlobal('addEventListener', (n: string, f: (e: object) => void) => (on[n] = f))
  const keys = new Keys(canvas as unknown as HTMLElement, { move: (...a) => log.push(['move', ...a]), zoom: (a) => log.push(['zoom', a]), tap: () => log.push(['tap']) })
  const down = (key: string, more = {}) => on.keydown({ key, code: key, shiftKey: false, target: page.activeElement, preventDefault() {}, ...more })
  return { keys, log, page, on, down, up: (key: string) => on.keyup({ key, code: key }) }
}

test('one press is one step, and holding goes on until the key is let go', () => {
  const { keys, log, down, up } = keyboard()
  down('ArrowRight')
  expect(log).toEqual([['move', STEP, 0, false]])
  keys.pass(HOLD / 2)
  expect(log).toHaveLength(1)
  for (let i = 0; i < 10; i++) keys.pass(0.1)
  expect(log.slice(1).reduce((sum, [, right]) => sum + (right as number), 0)).toBeCloseTo(1 + HOLD / 2 - HOLD)
  const held = log.length
  up('ArrowRight'); keys.pass(1)
  expect(log).toHaveLength(held)
})
test('Shift turns, plus and minus zoom', () => {
  const { log, down } = keyboard()
  down('ArrowUp', { shiftKey: true }); down('-')
  expect(log).toEqual([['move', 0, STEP, true], ['zoom', -STEP]])
})
test('the first Enter only shows the ring, the next one taps', () => {
  const { keys, log, on, down } = keyboard()
  down('Enter')
  expect([keys.on, log]).toEqual([true, []])
  down('Enter')
  expect(log).toEqual([['tap']])
  on.pointerdown({})
  expect(keys.on).toBe(false)
})
test('keys for the browser, for a card and for the Wanderbook are left alone', () => {
  const { log, page, down } = keyboard()
  down('ArrowLeft', { altKey: true }); down('+', { ctrlKey: true })
  down('ArrowDown', { target: { closest: () => ({}) } })
  page.open = true
  down('ArrowLeft')
  expect(log).toEqual([])
})
