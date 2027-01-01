import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'

mkdirSync('.cache', { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', hmr: false, watch: null } })
await server.listen()
const browser = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 760 } })
  const errors = []
  page.on('pageerror', error => { console.error(error); errors.push(error) })
  page.setDefaultTimeout(12000)
  await page.goto(server.resolvedUrls.local[0] + 'norway/vestland/bergen/')
  await page.waitForFunction(() => window.wanderbook?.stage.world && !document.querySelector('#veil.shut'), null, { timeout: 45000 })
  const weather = page.getByLabel('Weather'), journal = page.getByLabel('Open harbour journal')
  await page.getByRole('button', { name: 'Quayside' }).click()
  assert.equal(await weather.count(), 0)
  await page.waitForTimeout(2100)
  await page.waitForTimeout(900)
  await page.screenshot({ path: '.cache/harbour.png' })
  await page.evaluate(() => { for (const id of ['fishmarket', 'bryggen', 'rain', 'goats', 'skilling', 'buekorps']) wanderbook.progress.add('norway/vestland/bergen', id) })
  await journal.click()
  assert.match(await page.locator('.keepsake').textContent(), /collected/)
  await page.getByLabel('My Bergen notes').fill('Red umbrellas')
  await page.screenshot({ path: '.cache/notes.png' })
  await page.getByLabel('Close journal').click()
  await page.getByRole('button', { name: 'City view' }).click()
  assert.equal(await page.getByLabel('Season').count(), 0)
  await page.getByRole('button', { name: 'Bakery', exact: true }).click()
  await page.waitForTimeout(2600)
  await page.screenshot({ path: '.cache/bakery.png' })
  await page.getByRole('button', { name: 'City view' }).click()
  const activity = await page.evaluate(() => {
    const w = wanderbook.stage.world
    const visible = name => w.root.getObjectByName(name).visible
    const keeper = w.root.getObjectByName('Goat keeper')
    const runner = w.root.getObjectByName('Missed the tram')
    const fish = ['Market delivery', 'Blue cod', 'The runaway'].map(name => w.root.getObjectByName(name))
    const landings = []
    const boy = w.root.getObjectByName('Emil')
    const liv = w.root.getObjectByName('Liv')
    const visits = new Set()
    let school = false, home = false, returned = false
    let goat = false, tram = false, rainbow = false, stayed = true
    for (let i = 0; i < 4000; i++) {
      const afloat = fish.map(f => f.visible)
      w.update(0.05)
      stayed &&= keeper.visible && runner.visible && keeper.scale.x > 0.8 && runner.scale.x > 0.8
      if (boy.visible) visits.add(Math.floor(boy.position.x))
      if (i > 600 && i < 1300 && !boy.visible) school = true
      if (i > 3000 && !liv.visible) home = true
      if (home && liv.visible) returned = true
      goat ||= keeper.position.x < -1
      tram ||= runner.position.x < 0.7
      fish.forEach((f, j) => {
        if (afloat[j] && !f.visible) landings.push([j, f.position.x])
      })
      rainbow ||= visible('After the rain')
    }
    const saved = fish[0].position.clone()
    const pin = visible('Stockfish pin')
    w.perform('fishmarket')
    w.update(0.05)
    const paused = fish[0].position.equals(saved) && !visible('After the rain')
    for (let i = 0; i < 200; i++) w.update(0.05)
    return { street: visits.size > 4, school, home, returned, goat, tram, stayed, landings, rainbow, pin, paused }
  })
  const trip = [[0, 1.35], [1, 1.35], [2, -2.45]]
  assert.deepEqual(activity.landings.slice(0, 3), trip)
  const { landings, ...checks } = activity
  assert.deepEqual(checks, { street: true, school: true, home: true, returned: true, goat: true, tram: true, stayed: true, rainbow: true, pin: true, paused: true })
  await page.getByRole('button', { name: 'Bakery', exact: true }).click()
  await page.waitForTimeout(2300)
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => {
      for (let n = 0; n < 150; n++) wanderbook.stage.world.update(0.05)
    })
    await page.waitForTimeout(160)
    await page.screenshot({ path: '.cache/visit-' + i + '.png', clip: { x: 400, y: 70, width: 750, height: 560 } })
  }
  await page.setViewportSize({width: 390, height: 844})
  await page.waitForTimeout(700)
  await page.screenshot({ path: '.cache/mobile.png' })
  await journal.click()
  assert.equal(await page.getByLabel('My Bergen notes').inputValue(), 'Red umbrellas')
  await page.locator('.bergen-journal nav button').last().click()
  await page.waitForFunction(() => document.title.startsWith('Bryggen'))
  assert.equal(await weather.count(), 0)
  assert.deepEqual(errors, [])
  console.log('Bergen UI passed')
} finally {
  await browser.close()
  await server.close()
}
