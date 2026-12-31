// Opens a place in a browser without a window, for the tools that take pictures. Starts its own server, so nothing has to be running.
// BASE=http://localhost:5173 uses a server that already runs, CHROME=/path/to/chrome a browser of your own.
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))

/** The graphics card is left alone: drawing on the processor looks the same everywhere. */
const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

/** Calls `use(page)` with the place on the screen and its clock stopped. The page counts as `window.wanderbook`. */
export async function withPlace(place, { width, height }, use) {
  let server, browser
  try {
    if (!process.env.BASE) server = await (await createServer({ root, configFile: `${root}/vite.config.ts`, cacheDir: `${root}/.cache/tools/vite`, logLevel: 'error', server: { port: 5300, hmr: false, watch: null } })).listen()
    const base = process.env.BASE ?? `http://localhost:${server.config.server.port}`
    browser = await chromium.launch({ args, executablePath: process.env.CHROME }).catch((e) => { throw /Executable doesn't exist/.test(e.message) ? new Error('No browser yet. Run this once: npx playwright install chromium-headless-shell') : e })
    const page = await browser.newPage({ viewport: { width, height } }), errors = new Set()
    page.on('pageerror', (e) => errors.add(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.add(m.text().slice(0, 300)))
    // The page must not draw by itself while we pose things.
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0 })
    await page.goto(`${base}/#/${place}`, { waitUntil: 'load' })
    await page.waitForFunction(() => window.wanderbook?.stage.world && document.title.includes('·'), null, { timeout: 90_000, polling: 100 }).catch(() => { throw new Error(['The page did not load.', ...errors].join('\n')) })
    if (!(await page.evaluate((p) => wanderbook.places.has(p), place))) throw new Error(`No place called ${place}`)
    await page.evaluate(() => {
      const s = wanderbook.stage, R = s.renderer
      R.setAnimationLoop(null)
      const draw = R.render.bind(R)
      let clock = performance.now()
      window.film = {
        /** One picture. */
        draw() { R.render = draw; s.frame((clock += 16)) },
        /** Lets time pass without drawing it. */
        pass(seconds) { R.render = () => s.scene.updateMatrixWorld(); for (let i = 0; i < Math.round(seconds / 0.05); i++) s.frame((clock += 50)); R.render = draw },
        /** Everything back to rest, by day or by night. */
        rest(night) { s.endParty(); s.world.running.splice(0).forEach((r) => r.show.play(0, 0)); s.visit = null; s.reading = null; s.dark = night; s.night = night ? 1 : 0 },
      }
    })
    const result = await use(page)
    if (errors.size) console.log(['ERRORS ON THE PAGE:', ...errors].join('\n'))
    return result
  } finally {
    await browser?.close()
    await server?.close()
  }
}
