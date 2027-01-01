// Finds the way of the ships of the journeys over the water of a map, and writes it in the seaways.json of the place.
//
//   npm run seaways -- norway/troms
//
// Write the `marks` yourself: [x, z, "Port"] for where she calls, [x, z] for where she only has to pass. The first and the last may lie outside
// the map: then she comes in over its rim. She keeps clear of the shore and of everything that stands in the water. `keep` is for what moves
// there: [x, z, radius]. Run this again when the ground or something in the water has changed.
import { readFileSync, writeFileSync } from 'node:fs'
import { withPlace } from './page.mjs'

for (const place of process.argv.slice(2)) {
  const file = `src/locations/${place}/seaways.json`, all = JSON.parse(readFileSync(file, 'utf8'))
  await withPlace(place, { width: 400, height: 300 }, async (page) => {
    for (const [id, way] of Object.entries(all)) way.legs = await page.evaluate(async ([way]) => {
      const { pilot } = await import('/src/dev/pilot.ts'), w = wanderbook.stage.world
      const legs = pilot(w.ground, { reach: way.reach ?? w.kit.land.reach + 6, step: way.step ?? 0.15, room: way.room ?? 0.26, keep: way.keep ?? [], root: w.root, inside: (x, z) => w.kit.land.inside(x, z, 0.4) })(...way.marks)
      const dry = legs.flatMap((l) => l.getSpacedPoints(300)).find((v) => w.ground(v.x, v.z) > 0.2)
      if (dry) console.error(`Aground at ${dry.x.toFixed(1)}, ${dry.z.toFixed(1)}: there is no way over the water here`)
      return legs.map((l) => l.points.filter((_, i, p) => i % 2 === 0 || i === p.length - 1).flatMap((v) => [+v.x.toFixed(2), +v.z.toFixed(2)]))
    }, [way, id])
  })
  writeFileSync(file, '{\n' + Object.entries(all).map(([id, { legs, ...rest }]) => `  ${JSON.stringify(id)}: {\n${Object.entries(rest).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`).join('')}    "legs": [\n${legs.map((l) => `      ${JSON.stringify(l)}`).join(',\n')}\n    ]\n  }`).join(',\n') + '\n}\n')
  console.log(file)
}
process.exit(0)
