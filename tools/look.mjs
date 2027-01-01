// Takes pictures of a place. Several views become one sheet, and that is much quicker than one picture at a time.
//
//   npm run look -- <place> <out.png> [<view> ...]
//   npm run look -- norway/oslo/sagene .cache/sagene.png home top,names yaw=120,pitch=30 home,night
//   npm run look -- norway/oslo/sagene .cache/saw.png film=saw/0.5
//
// A view is a list with commas:
//   home                      what visitors see first (and what you get without any view)
//   top                       straight from above, north up
//   yaw=30,pitch=40,dist=12   your own camera, in degrees. x= y= z= is what it looks at
//   night                     after dark
//   names                     writes the ids of sights, secrets and [places] on the picture
//   found                     every place on this map is finished: flags by day, light by night. found=oslo+troms for only those
//   t=20                      after 20 seconds of everyday life (traffic!)
//   pitch=-8                  from below, for what is in the rock (see touches.ts)
//   dusk=0.5                  that far between day and night
//   play=saw@2.5              a show at 2.5 seconds, with its own camera. @40% works too, and play=finale@8 is the celebration
//   play=saw@2.5,free,dist=6  the same, with your own camera
// And these become many views:
//   film=saw/0.5              a whole show, a picture every half second (every second without /0.5). film=finale too, and film=finale:geese is the one in shows/geese.ts or songs/geese.ts
//   all=35+70                 every show of the place at 35 % and at 70 %
//
// `won` in a view shows the place as it is after its show: home,won
// W= and H= set the size of a picture, COLS= how many stand beside each other. HUD=1 is the whole page with cards and signs, for one view:
//   HUD=1 W=390 H=800 npm run look -- norway/oslo/sagene .cache/phone.png home
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { withPlace } from './page.mjs'

const [place, out, ...asked] = process.argv.slice(2)
if (!place || !out) { console.error('Usage: npm run look -- <place> <out.png> [<view> ...]   What a view is, is explained at the top of tools/look.mjs'); process.exit(1) }
/** The celebration, or one that is waiting to be chosen. */
const party = (id) => /^finale(:|$)/.test(id)
const { env } = process, many = asked.length > 2 || asked.some((v) => /^(film|all)=/.test(v)), W = +(env.W ?? (many ? 560 : 960)), H = +(env.H ?? (many ? 350 : 600))
const parse = (view) => Object.fromEntries(view.split(',').filter(Boolean).map((p) => { const [k, v] = p.split('='); return [k, v === undefined ? true : isNaN(v) ? v : +v] }))
mkdirSync(dirname(out), { recursive: true })

await withPlace(place, { width: W, height: H }, async (page) => {
  const shows = await page.evaluate(() => [...wanderbook.stage.world.shows, ...wanderbook.stage.world.acts].map(([id, { show }]) => [id, show.seconds]))
  const views = (await Promise.all((asked.length ? asked : ['home']).map(async (view) => {
    const [first, ...rest] = view.split(','), [kind, what] = first.split('='), more = rest.map((r) => `,${r}`).join('')
    if (kind === 'all') return shows.flatMap(([id]) => String(what ?? 50).split('+').map((p) => `play=${id}@${p}%${more}`))
    if (kind !== 'film') return [view]
    const [id, step = 1] = what.split('/')
    const seconds = party(id) ? await page.evaluate(async (show) => { film.rest(false); await wanderbook.party(undefined, show); return wanderbook.stage.world.party.seconds }, id.split(':')[1]) : shows.find((s) => s[0] === id)?.[1]
    if (!seconds) throw new Error(`No show called ${id}. There are: ${shows.map((s) => s[0]).join(' ')}`)
    return Array.from({ length: Math.ceil(seconds / step) }, (_, i) => `play=${id}@${+Math.max(0.1, i * step).toFixed(2)}${more}`)
  }))).flat()

  const pose = async (v) => {
    const [id, at] = String(v.play ?? '').split('@')
    if (party(id)) {
      // A celebration only runs forwards. Going on from the last picture saves playing it from the start each time.
      const goes = await page.evaluate(({ at, id }) => { const p = wanderbook.stage.world.party; return !!p && !p.over && p.t <= at && window.playing === id }, { at: +at || 1, id })
      if (!goes) { await page.evaluate(({ night, id }) => { film.rest(night); document.body.classList.remove('partying'); window.playing = id; return wanderbook.party(undefined, id.split(':')[1]) }, { night: !!v.night, id }); await page.waitForFunction(() => { const p = wanderbook.stage.world.party; return p && !p.over }, null, { polling: 50, timeout: 20_000 }) }
      await page.evaluate((at) => film.pass(at - wanderbook.stage.world.party.t), +at || 1)
    }
    const wrong = await page.evaluate(({ v, id, at, big }) => {
      const s = wanderbook.stage, w = s.world, h = s.home
      // Some shows only play after dark.
      w.won = !!v.won
      if (!big) film.rest(!!v.night || (w.shows.get(id) ?? w.acts.get(id))?.show.when === 'night')
      const cam = { yaw: h.yaw, pitch: h.pitch, dist: h.dist, target: h.target.clone() }
      if (v.top) { Object.assign(cam, { yaw: -s.north, pitch: 89.9, dist: w.kit.land.reach * 3.65 * Math.max(1, 1 / s.camera.aspect) }); cam.target.set(0, 0, 0) }
      for (const k of ['yaw', 'pitch', 'dist']) if (k in v) cam[k] = v[k]
      if ('x' in v || 'z' in v) cam.target.set(v.x ?? 0, v.y ?? 0, v.z ?? 0)
      const put = () => { s.goal = { ...cam, target: cam.target.clone() }; s.eye = { ...cam, target: cam.target.clone() } }
      const done = v.found && (v.found === true || String(v.found).split('+'))
      for (const d of w.doors) d.awake?.set(done === true || !!done && done.includes(d.path.split('/').pop()), s.on.flag(d.path))
      if (!big) { put(); film.pass(v.t || (done ? 3 : 0.1)) }
      if ('dusk' in v) { s.night = v.dusk; s.dark = v.dusk > 0.5; film.pass(0.001) }
      if (id && !big) {
        const it = w.shows.get(id) ?? w.acts.get(id)
        if (!it) return `No show called ${id}`
        s.on.sing = () => false // the act itself. The song is film=finale:<id>
        w.shows.has(id) ? s.play(id) : s.study(id)
        film.pass(String(at).endsWith('%') ? (it.show.seconds * parseFloat(at)) / 100 : +at || 1)
      }
      if (v.free || !id) put()
      s.camera.far = 900
      s.camera.updateProjectionMatrix()
    }, { v, id, at, big: party(id) })
    if (wrong) throw new Error(wrong)
  }

  if (env.HUD) {
    await page.evaluate(() => document.querySelector('#veil')?.remove()) // the arrival runs on a clock that stands still here
    await pose(parse(views[0]))
    for (let i = 0; i < 2; i++) { await page.evaluate(() => { wanderbook.stage.ticks = 0; film.draw() }); await page.waitForTimeout(600) }
    await page.screenshot({ path: out })
    return console.log(out)
  }
  const pictures = []
  for (const view of views) {
    const v = parse(view)
    await pose(v)
    pictures.push(await page.evaluate(({ v, view }) => {
      const s = wanderbook.stage, w = s.world
      film.draw()
      const c = document.createElement('canvas'), from = s.renderer.domElement, x = c.getContext('2d')
      c.width = from.width; c.height = from.height
      x.drawImage(from, 0, 0)
      if (v.names) {
        const p = s.camera.position.clone(), write = (text, colour) => { p.project(s.camera); const at = [((p.x + 1) / 2) * c.width, ((1 - p.y) / 2) * c.height]; x.font = '600 12px sans-serif'; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = '#fff'; x.strokeText(text, ...at); x.fillStyle = colour; x.fillText(text, ...at) }
        for (const q of w.sights) { p.copy(q.at); q.on?.localToWorld(p); write(q.id, '#0a3d91') }
        for (const [id, { target }] of w.shows) { target.updateWorldMatrix(true, false); p.setFromMatrixPosition(target.matrixWorld); write(id, '#a3200f') }
        for (const d of w.doors) { p.copy(d.group.position); write(`[${d.path.split('/').pop()}]`, '#0b6b2b') }
      }
      x.font = '14px monospace'; x.textAlign = 'left'; x.fillStyle = '#000a'; x.fillRect(0, 0, x.measureText(view).width + 10, 20); x.fillStyle = '#fff'; x.fillText(view, 5, 14)
      return c.toDataURL('image/png')
    }, { v, view }))
  }
  const sheet = await page.evaluate(async ({ pictures, W, H, cols }) => {
    const c = document.createElement('canvas'), x = c.getContext('2d')
    c.width = W * cols; c.height = H * Math.ceil(pictures.length / cols)
    for (const [i, src] of pictures.entries()) { const m = new Image(); m.src = src; await m.decode(); x.drawImage(m, (i % cols) * W, Math.floor(i / cols) * H, W, H) }
    return c.toDataURL('image/png')
  }, { pictures, W, H, cols: Math.min(pictures.length, +(env.COLS ?? 3)) })
  writeFileSync(out, Buffer.from(sheet.split(',')[1], 'base64'))
  console.log(out)
}).catch((e) => { console.error(e.message); process.exitCode = 1 })
