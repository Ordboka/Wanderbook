// Runs over every location in the tree, so a new place is covered the moment its folder exists.
import { describe, expect, it } from 'vitest'
import * as T from 'three'
import { overview, places } from '@/core/registry'
import { TERM, topic } from '@/ui/story'
import { World } from '@/engine/world'
import type { Sound } from '@/engine/sound'

const silence = new Proxy({}, { get: () => () => 0 }) as Sound

const plain = (text: string) => text.replace(TERM, '$1')

const broken = (root: T.Object3D) => {
  const bad: string[] = []
  // A sum is only finite if every part is. This runs millions of times, so no arrays here.
  root.traverse(({ position: p, quaternion: q, scale: s, name, type }) => { if (!Number.isFinite(p.x + p.y + p.z + q.x + q.y + q.z + q.w + s.x + s.y + s.z)) bad.push(name || type) })
  return bad
}
const pose = (o: T.Object3D) => {
  const out: number[] = []
  o.traverse((c) => { out.push(...c.position.toArray(), ...c.quaternion.toArray().map(Math.abs), ...c.scale.toArray(), c.visible ? 1 : 0) })
  return out.map((n) => Math.round(n * 1e4) / 1e4 + 0)
}

describe.each([...places.values()].map((p) => [p.path, p] as const))('%s', (path, place) => {
  const secrets = Object.entries(place.info.secrets)

  it('has a valid location.ts', () => {
    expect(path).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/)
    expect(place.scene, 'scene.ts is missing').toBeTypeOf('function')
    if (overview(place)) return void expect({ secrets, sights: place.info.sights }, 'the world and the continents only show the way').toEqual({ secrets: [], sights: undefined })
    expect(secrets.length).toBeGreaterThanOrEqual(2) // a village may be small, but not empty
    expect(secrets.some(([, s]) => s.difficulty === 'easy'), 'at least one easy secret').toBe(true)
    for (const [id, s] of secrets) {
      expect(id, 'ids end up in cookies: short, lower case').toMatch(/^[a-z0-9]{2,16}$/)
      for (const text of [s.name, s.icon, s.clue, s.fact]) expect(text.trim(), id).not.toBe('')
      expect(plain(s.fact).length, `${id}: keep the fact short, and put the rest in "more"`).toBeLessThanOrEqual(270)
      if (s.source) expect(s.source, id).toMatch(/^https:\/\//)
    }
  })

  it('explains its sights and every tappable word', () => {
    const sights = Object.entries(place.info.sights ?? {}), topics = Object.entries(place.info.topics ?? {})
    for (const [id, s] of sights) {
      expect(id).toMatch(/^[a-z0-9]{2,16}$/)
      expect(place.info.secrets, `${id} is both a sight and a secret`).not.toHaveProperty(id)
      expect(plain(s.fact).length, id).toBeLessThanOrEqual(270)
    }
    for (const [id, t] of topics) { expect(id).toMatch(/^[a-z0-9]+$/); expect(t.text.length, id).toBeLessThanOrEqual(600) }
    for (const [id, text] of [...secrets, ...sights].flatMap(([id, s]) => [[id, s.fact], [id, s.more ?? '']]).concat(topics.map(([id, t]) => [id, t.text]))) {
      expect(text.length, `${id}: nobody reads that much on a card`).toBeLessThanOrEqual(1200)
      for (const m of text.matchAll(TERM)) expect(topic(place, m[2]), `${id} mentions an unknown topic: ${m[2]}`).toBeDefined()
      expect(plain(text), `${id} has a broken link`).not.toMatch(/\]\(|\[\w/)
    }
  })

  it('builds, hides every secret, and every show plays through', async () => {
    const children = await Promise.all(place.children.map(async (c) => ({ path: c.path, info: c.info, landmark: await c.landmark?.() })))
    const world = new World(place.info, await place.scene(), children, silence)
    expect([...world.shows.keys()].sort()).toEqual(secrets.map(([id]) => id).sort())
    expect(world.doors.map((d) => d.path).sort()).toEqual(place.children.map((c) => c.path).sort())

    expect(world.sights.map((s) => s.id).sort()).toEqual(Object.keys(place.info.sights ?? {}).sort())

    expect([...world.acts.keys()].sort(), 'every sight does something: give it an act() in scene.ts').toEqual(Object.keys(place.info.sights ?? {}).sort())

    for (const [id, { show, target }] of [...world.shows, ...world.acts]) {
      expect(new T.Box3().setFromObject(target).isEmpty(), `${id} has nothing to tap`).toBe(false)
      // Without world.update(), so that scenery moving on its own does not count.
      show.play(0, 0)
      const rest = pose(target)
      for (let t = 0; t < show.seconds; t += 0.1) show.play(t, 0.1)
      show.play(0, 0)
      if (!show.idle) expect(pose(target), `${id} does not return to its resting pose`).toEqual(rest)
      world.night = show.when === 'night' ? 1 : 0
      const cues = show.cues ?? []
      for (const [at] of cues) expect(at, `${id}: cue after the show has ended`).toBeLessThanOrEqual(show.seconds)
      world.acts.has(id) ? expect(world.perform(id)).toBeDefined() : expect(world.start(id)).toBeNull()
      for (let t = 0; t < show.seconds + 0.3; t += 0.1) { world.update(0.1); expect(broken(world.root), `${id} at ${t.toFixed(1)}s`).toEqual([]) }
      expect(world.running).toHaveLength(0)
    }
    world.dispose()
  }, 30_000)
})
