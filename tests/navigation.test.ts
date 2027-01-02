import { expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  scene: vi.fn(async () => ({})),
  build: vi.fn(),
  render: vi.fn(),
  dispose: vi.fn(),
  hud: vi.fn(),
  board: vi.fn(),
}))
vi.mock('@/core/registry', () => {
  const places = new Map(['a','b'].map(path => [path, { path, children: [], info: { name: path }, scene: state.scene }]))
  return { places, quay: () => places.get('b'), grand: () => false, asked: () => places.get(location.pathname.slice(1)), moved: new Map(), link: (p: string) => '/' + p,
    touched: async () => ({}), around: async () => ({}), read: async () => {}, overview: () => true }
})
vi.mock('@/core/storage', () => ({ browserStore: () => ({ load: async () => new Map() }) }))
vi.mock('@/core/account', () => ({ Account: class { start() {} } }))
vi.mock('@/engine/world', () => ({ World: class {
  constructor(public info: unknown) { state.build() }
  embark() {}
  dispose = state.dispose
} }))
vi.mock('@/engine/stage', () => ({ Stage: class {
  world?: any
  board(journey: unknown) { this.world.journey = journey; state.board(journey) }
  disembark() { this.world.journey = undefined }
  show(w: unknown) { this.world = w; state.render() }
  detach() { this.world = undefined }
  recentre() {}
  enter() {}
  endParty() {}
} }))
vi.mock('@/engine/answers', () => ({ answers: async () => {}, quickly: (_: unknown, f: () => unknown) => f() }))
vi.mock('@/engine/journey', () => ({ Journey: class { voyage = {}; light = { night: 0 }; lie() {} } }))
vi.mock('@/engine/portrait', () => ({}))
vi.mock('@/engine/sound', () => ({ sound: {} }))
vi.mock('@/ui/continents', () => ({}))
vi.mock('@/ui/curtain', () => ({ Curtain: class { shut() {} open() {} } }))
vi.mock('@/ui/logbook', () => ({ Logbook: class {} }))
vi.mock('@/ui/sure', () => ({ sure: vi.fn() }))
vi.mock('@/ui/hud', () => ({ Hud: class { show = state.hud; aboard() {} landed() {} }, complete: () => false }))
vi.mock('@/dev/shows', () => ({ open: () => false, picker: vi.fn() }))

it('recovers direct links, scene builds and display errors and ignores superseded navigation', async () => {
  const address = { pathname: '/a', search: '', hash: '' }
  const move = (_: unknown, __: unknown, path: string) => { address.pathname = path }
  let retry!: { onclick(): void }
  let pop!: () => void
  const doc = { title: '', cookie: '', querySelector: () => null,
    createElement: () => ({ remove() {}, focus() {} }), body: { append: (b: typeof retry) => { retry = b } } }
  const win = {} as { wanderbook: { go(path: string): void; board(p: unknown): Promise<void> } }
  vi.stubGlobal('location', address)
  vi.stubGlobal('history', { replaceState: move, pushState: move })
  vi.stubGlobal('document', doc)
  vi.stubGlobal('window', win)
  vi.stubGlobal('addEventListener', (event: string, fn: () => void) => { if (event === 'popstate') pop = fn })
  vi.spyOn(console, 'error').mockImplementation(() => {})
  state.scene.mockRejectedValueOnce(Error('offline'))
  try {
    await import('@/main')
    vi.useFakeTimers()
    retry.onclick()
    await vi.advanceTimersByTimeAsync(1200)
    expect(doc.title).toContain('a ')
    const { go } = win.wanderbook
    for (const fail of [state.build, state.render]) {
      fail.mockImplementationOnce(() => { throw Error('broken place') })
      go('b')
      await vi.advanceTimersByTimeAsync(1200)
      expect(address.pathname).toBe('/a')
      expect(state.hud.mock.lastCall?.[0].path).toBe('a')
    }
    expect(state.dispose).toHaveBeenCalledTimes(1)
    retry.onclick()
    await vi.advanceTimersByTimeAsync(1500)
    expect(doc.title).toContain('b ')
    expect(state.dispose).toHaveBeenCalledTimes(2)
    go('a')
    address.pathname = '/b'
    pop()
    await vi.advanceTimersByTimeAsync(1500)
    expect(doc.title).toContain('b ')
    expect(state.dispose).toHaveBeenCalledTimes(2)
    await win.wanderbook.board({ voyage: { vessel: async () => ({}) }, stop: 0 })
    state.scene.mockRejectedValueOnce(Error('port offline'))
    state.board.mock.lastCall?.[0].onLeave({ map: 'a' })
    await vi.advanceTimersByTimeAsync(1200)
    expect(address.pathname).toBe('/b')
    expect(doc.title).toContain('b ')
    retry.onclick()
    await vi.advanceTimersByTimeAsync(1500)
    expect(address.pathname).toBe('/a')
    expect(doc.title).toContain('a ')
  } finally {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
