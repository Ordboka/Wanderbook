// Takes the pictures of the finds in the Wanderbook: public/photos/<place>/<id>.webp, 1200 by 960.
//
//   npm run photos                                which finds have no picture yet
//   npm run photos -- norway/oslo/sagene          takes those that this place misses
//   npm run photos -- norway/oslo/sagene saw,bull takes these two (again)
//
// It finds the moment (`photo` of the show), the angle and the crop by itself, and lays everything on one sheet in .cache/tools/<place>/photos.png:
// look at it. If a picture misses its story, say how it should be in framing.json and take it again:
//   at      second of the show          yaw, pitch  angle in degrees (yaw is counted from the show's own camera)
//   zoom    smaller is closer           dx, dy      moves the frame, in parts of the picture
//   look    true: aim where the show looks, for shows that play beside the thing they belong to
//   auto    false: the show's own camera instead of the automatic angle and crop. The others then count from there
//   crop    [middle x, middle y, size] of the full view, instead of the automatic one
//   sharp   more points that must be sharp, [from the left, from the top] from 0 to 1. Needed when the story fills under 1 % of the picture: that is the last number printed.
// To try things out: SMALL=1 is quick and small, and TRY='[{"yaw":30},{"pitch":40}]' takes one picture for each. Neither touches public/photos.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { toPlace } from '../../scripts/run-tests.mjs'
import { withPlace } from '../page.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url)), [asked, ids] = process.argv.slice(2), { SMALL, TRY } = process.env
const file = (place, id) => `${root}/public/photos/${place}/${id}.webp`

if (!asked) {
  const server = await createServer({ root, configFile: `${root}/vite.config.ts`, cacheDir: `${root}/.cache/tools/vite-list`, logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null, ws: false } })
  const { places } = await server.ssrLoadModule('/src/core/registry.ts')
  let all = 0, missing = 0
  for (const { path, info } of places.values()) {
    const finds = [...Object.keys(info.secrets ?? {}), ...Object.keys(info.sights ?? {})], none = finds.filter((id) => !existsSync(file(path, id)))
    all += finds.length; missing += none.length
    if (none.length) console.log(`${path}: ${none.join(' ')}`)
  }
  console.log(`${missing} of ${all} finds have no picture.`)
  await server.close()
  process.exit()
}

const place = toPlace(asked), framing = JSON.parse(readFileSync(new URL('framing.json', import.meta.url), 'utf8'))[place] ?? {}, trial = SMALL || TRY, dir = trial ? `${root}/.cache/tools/${place}/try` : `${root}/public/photos/${place}`
await withPlace(place, { width: 1200, height: 960 }, async (page) => {
  const all = await page.evaluate(async (small) => {
    window.SMALL = small
    window.studio = await import('/tools/photos/studio.js')
    const { info } = wanderbook.places.get(location.pathname.slice(1, -1)), w = wanderbook.stage.world
    return [...Object.keys(info.secrets ?? {}), ...Object.keys(info.sights ?? {})].filter((id) => w.shows.has(id) || w.sights.some((s) => s.id === id))
  }, !!SMALL)
  const todo = ids ? ids.split(',') : all.filter((id) => trial || !existsSync(file(place, id))), taken = []
  mkdirSync(dir, { recursive: true })
  for (const id of todo) for (const [i, extra] of (TRY ? JSON.parse(TRY) : [{}]).entries()) {
    const name = TRY ? `${id}~${i}` : id
    try {
      const picture = await page.evaluate(([id, tweak]) => studio.shoot(id, tweak), [id, { auto: true, ...framing[id], ...extra }])
      writeFileSync(`${dir}/${name}.webp`, Buffer.from(picture.split(',')[1], 'base64'))
      taken.push([name, picture])
      console.log(name, await page.evaluate(() => studio.laps.zone))
    } catch (e) { console.error(`${name}: ${e.message.slice(0, 300)}`); process.exitCode = 1 }
  }
  if (!taken.length) return console.log('Nothing to take: every find here has its picture. Name the ids to take them again.')
  const sheet = await page.context().browser().newPage(), out = `${root}/.cache/tools/${place}/photos.png`
  mkdirSync(`${root}/.cache/tools/${place}`, { recursive: true })
  await sheet.setViewportSize({ width: 4 * 330, height: 100 })
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,330px);background:#222;color:#fff;font:12px sans-serif">${taken.map(([name, src]) => `<div>${name}<br><img style="width:100%;display:block" src="${src}"></div>`).join('')}`)
  await sheet.waitForTimeout(300)
  await sheet.screenshot({ path: out, fullPage: true })
  console.log(out)
}).catch((e) => { console.error(e.message); process.exitCode = 1 })
