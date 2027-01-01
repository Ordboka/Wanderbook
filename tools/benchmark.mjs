// Instrument only the disposable benchmark build. No diagnostics ship to users.
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { build, preview } from 'vite'
import { chromium } from 'playwright'
const outDir = '.cache/benchmark'
await build({ logLevel: 'error', build: { outDir }, plugins: [{
  name: 'measure-scenes', enforce: 'pre',
  transform(code, id) {
    if (!id.endsWith('/src/main.ts')) return
    return code
      .replace('await travel()', 'window.bench = { stage, go }; await travel()')
      .replace('const { def, world } = raise(place, got)', 'const start = performance.now(); const { def, world } = raise(place, got); window.buildMs = performance.now() - start')
  },
}] })
execFileSync(process.execPath, ['scripts/answers.mjs'], { stdio: 'inherit', env: { ...process.env, BENCHMARK_DIR: resolve(outDir) } })
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0, open: false } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  for (const mobile of [false, true]) {
    const page = await browser.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: mobile, hasTouch: mobile })
    const client = await page.context().newCDPSession(page)
    await client.send('Network.enable')
    let bytes = 0
    client.on('Network.loadingFinished', e => bytes += e.encodedDataLength)
    if (mobile) await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    page.on('pageerror', e => console.error(e.message))
    await page.goto(server.resolvedUrls.local[0] + (process.argv.includes('--low') ? '?low' : ''), { waitUntil: 'commit' })
    for (const path of ['world','norway','norway/oslo/sagene','world','norway','norway/oslo/sagene']) {
      const row = await page.evaluate(async path => {
        const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
        const start = window.bench?.stage.world ? performance.now() : 0
        const previous = window.bench?.stage.world
        if (previous) window.bench.go(path)
        let built
        const ready = () => window.bench?.stage.world && window.bench.stage.world !== previous && !document.querySelector('#veil.shut')
        while (!ready()) {
          if (!built && window.bench?.stage.world && window.bench.stage.world !== previous) built = performance.now() - start
          if (performance.now() - start > 90000 || document.querySelector('.retry-place')) throw Error('Failed to reach ' + path)
          await frame()
        }
        const stage = window.bench.stage
        stage.recentre()
        await frame()
        const readyMs = performance.now() - start
        if (location.search.includes('low')) stage.renderer.setPixelRatio(0.75)
        // Keep quality transitions and initial shader compilation out of the steady sample.
        const settle = performance.now()
        while (performance.now() - settle < 4200) await frame()
        const frames = []
        for (let i=0; i<24; i++) {
          const t = performance.now()
          await frame()
          frames.push(performance.now() - t)
        }
        frames.sort((a,b) => a-b)
        return { path, firstFrame: Math.round(built ?? readyMs), calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles, scale: stage.renderer.getPixelRatio(), buildMs: Math.round(window.buildMs), readyMs: Math.round(readyMs), median: Math.round(frames[12]), p95: Math.round(frames[22]), ...stage.renderer.info.memory, detached: !previous?.root.parent }
      }, path)
      console.log(JSON.stringify({ mobile, ...row, bytes }))
      bytes = 0
    }
    await client.send('Performance.enable')
    const activity = async () => (await client.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value
    await client.send('Page.setWebLifecycleState', { state: 'frozen' })
    const start = await activity()
    await new Promise(resolve => setTimeout(resolve, 1500))
    console.log({ mobile, frozenTaskMs: Math.round(1000 * (await activity() - start)) })
    await client.send('Page.setWebLifecycleState', { state: 'active' })
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
