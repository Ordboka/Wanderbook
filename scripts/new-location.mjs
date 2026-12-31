// npm run new norway/stavanger "Stavanger"
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'

const [path, name] = process.argv.slice(2)
const stop = (why) => { console.error(why); process.exit(1) }
if (!path || !name) stop('Usage: npm run new norway/stavanger "Stavanger"')
if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(path)) stop('Use lower case a-z, 0-9 and dashes in the path: it becomes the URL.')
const dir = `src/locations/${path}`, parent = path.split('/').slice(0, -1).join('/')
if (parent && !existsSync(`src/locations/${parent}/location.ts`)) stop(`${parent} does not exist yet. Create that first.`)
if (existsSync(`${dir}/location.ts`)) stop(`${dir} already exists.`)
const depth = path.split('/').length, kind = ['country', 'city'][depth - 1] ?? 'area'
mkdirSync(dir, { recursive: true })

writeFileSync(`${dir}/location.ts`, `import { defineLocation } from '@/core/types'

export default defineLocation({
  name: ${JSON.stringify(name)},
  kind: '${kind}',${depth === 1 ? "\n  code: 'XX', // TODO its ISO code: src/core/countries.json has what it calls itself\n  within: 'europe', // which map it is on\n  coords: [60, 15], // TODO where its sign lies there, in the middle of the country" : ''}
  tagline: 'One line that makes people want to look around.',
  ${depth === 2 ? '// TODO the real position: the country map puts the landmark there.\n  coords: [60, 10],' : depth > 2 ? "// TODO where the landmark stands on the parent's diorama: [x, z, ground height].\n  pin: [0, 0, 0.3]," : ''}
  secrets: {
    ball: {
      name: 'TODO',
      icon: '🎈',
      difficulty: 'easy',
      clue: 'A hint for the Wanderbook. Tease, do not tell.',
      fact: 'The true thing that makes this place special.',
      source: 'https://example.org',
    },
    second: { name: 'TODO', icon: '📦', difficulty: 'medium', clue: 'TODO', fact: 'TODO' },
    third: { name: 'TODO', icon: '🌙', difficulty: 'hidden', clue: 'TODO', fact: 'TODO' },
  },
  // The big things people will wonder about. Not hidden: a marker shows them.
  sights: {
    house: { name: 'TODO', icon: '🏠', fact: 'What is it, and why is it here?', more: 'Optional background, behind "Read more".', at: [-2, -1, 1.8], size: [1.5, 1.5] },
  },
})
`)
writeFileSync(`${dir}/scene.ts`, `import { defineScene } from '@/core/types'
import { TAU, hop, ramp } from '@/engine/ease'
import place from './location'

export default defineScene(place, {
  view: { yaw: 20, pitch: 34, distance: 29, target: [0, 0.8, 0] },
  air: ['leaves', 'birds'], // what there is to hear in the background: see engine/air.ts
  nearby: {}, // what a sight or a secret sounds like from close by, by its id
  build({ kit, root, sound, sparks, secret, act }) {
    const R = 9.5
    kit.island(root, { r: R, top: '#93c06c' })
    const house = kit.live(root, -2, 0, -1), roof = kit.live(house)
    kit.house(roof, '#c8553d', 0, 0)
    act('house', house, { seconds: 2, play: (t) => { roof.position.y = 0.4 * hop(t, 0, 1) } }) // what a sight does while people read about it
    kit.forest(root, 0, 0, 8, 60, { kind: kit.tree, skip: (x, z) => Math.hypot(x, z) < 4 })

    // A secret is a group, plus a show. play(0) is the resting pose.
    const ball = kit.live(root, 2, 0, 2)
    const inner = kit.live(ball)
    kit.ball(inner, '#e8402f', 0.4, 0, 0.4, 0)
    secret('ball', ball, {
      seconds: 3,
      cues: [[0.1, () => sound.glide(300, 700)], [1.5, () => { sound.tune('60 64 67'); sparks.burst([2, 0.5, 2]) }]],
      play(t) {
        inner.position.y = 2 * hop(t, 0.1, 1.5)
        inner.rotation.y = TAU * ramp(t, 0, 3)
      },
      focus: 0.5,
    })
    const box = kit.live(root, -1, 0, 3), lid = kit.live(box)
    kit.box(lid, '#e9b23b', 0.6, 0.6, 0.6)
    secret('second', box, { seconds: 2, play: (t) => { lid.rotation.y = TAU * ramp(t, 0, 2) } })
    const lamp = kit.live(root, 4, 0, -2), glow = kit.live(lamp)
    kit.disk(glow, kit.glow('#ffd58a'), 0.2, 0.6)
    secret('third', lamp, { seconds: 2, when: 'night', play: (t) => { glow.position.y = hop(t, 0, 2) } })
  },
})
`)
// The sign of a country lies right on it.
if (depth > 1) writeFileSync(`${dir}/landmark.ts`, `import type { Landmark } from '@/engine/world'

// Stands on the parent's map and is the way in. Keep it within about 1 unit.
const landmark: Landmark = (kit, g) => {
  kit.house(g, '#c8553d', 0, 0, { w: 0.6, d: 0.6, h: 0.5 })
}
export default landmark
`)
console.log(`Created ${dir}\nOpen it at  http://localhost:5173/${path}/  while "npm run dev" is running.`)
