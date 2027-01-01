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
  await weather.selectOption('Rain')
  await page.waitForTimeout(2100)
  await page.waitForTimeout(900)
  await page.screenshot({ path: '.cache/harbour.png' })
  await page.evaluate(() => { for (const id of ['fishmarket', 'bryggen', 'rain']) wanderbook.progress.add('norway/vestland/bergen', id) })
  await journal.click()
  assert.match(await page.locator('.keepsake').textContent(), /collected/)
  await page.getByLabel('My Bergen notes').fill('Red umbrellas')
  await page.screenshot({ path: '.cache/notes.png' })
  await page.getByLabel('Close journal').click()
  await page.getByRole('button', { name: 'City view' }).click()
  await page.getByLabel('Season').selectOption('Summer')
  const activity = await page.evaluate(() => {
    const w = wanderbook.stage.world
    const visible = name => w.root.getObjectByName(name).visible
    let fish = false, rainbow = false
    for (let i = 0; i < 1100; i++) {
      w.update(0.05)
      fish ||= visible('Market delivery')
      rainbow ||= visible('After the rain')
    }
    const pin = visible('Stockfish pin')
    w.perform('fishmarket')
    w.update(0.05)
    const paused = !visible('Market delivery') && !visible('After the rain')
    for (let i = 0; i < 200; i++) w.update(0.05)
    return { fish, rainbow, pin, paused }
  })
  assert.deepEqual(activity, { fish: true, rainbow: true, pin: true, paused: true })
  await page.setViewportSize({width: 390, height: 844})
  await weather.selectOption('Snow')
  await page.waitForTimeout(700)
  await page.screenshot({ path: '.cache/snow.png' })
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
