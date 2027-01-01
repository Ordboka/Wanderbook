// A page for every place, the last step of `npm run build`: dist/norway/oslo/index.html is the same app with the title, the text and the
// picture that chats and social media show with a link. They do not run the app, so it has to be in the file.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

/** Pictures only count with their whole address. */
const SITE = 'https://kart.sandraogbenjamin.no'
const root = fileURLToPath(new URL('..', import.meta.url)), dist = `${root}/dist`, app = readFileSync(`${dist}/index.html`, 'utf8')
const safe = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

const server = await createServer({ root, configFile: `${root}/vite.config.ts`, cacheDir: `${root}/.cache/tools/vite-list`, logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: { ignored: ['**'] } /* null does not survive the merge with vite.config.ts */, ws: false } })
const { places, link, trail, world } = await server.ssrLoadModule('/src/core/registry.ts')
for (const place of places.values()) {
  const { info } = place, title = place === world ? 'Wanderbook' : `${info.name} · Wanderbook`
  const text = place === world ? 'Small 3D models of real places, with sights to read about and secrets to find. Turn the globe and pick one.' : info.tagline
  // A new place without a picture shows the one it is a part of.
  const shown = trail(place).reverse().find((p) => existsSync(`${root}/public/previews/${p.path}.jpg`))
  // No rel="canonical": it would stay behind when somebody travels on, and phones share that address instead of the one they are at.
  const tags = [
    ['name', 'description', text],
    ['property', 'og:site_name', 'Wanderbook'], ['property', 'og:type', 'website'], ['property', 'og:title', title], ['property', 'og:description', text], ['property', 'og:url', SITE + link(place.path)],
    ...(shown ? [['property', 'og:image', `${SITE}/previews/${shown.path}.jpg`], ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'], ['property', 'og:image:alt', `A 3D model of ${shown === world ? 'the world' : shown.info.name}`], ['name', 'twitter:card', 'summary_large_image']] : []),
  ].map(([kind, name, content]) => `<meta ${kind}="${name}" content="${safe(content)}" />`)
  const file = `${dist}${link(place.path)}index.html`, page = app.replace(/<title>.*<\/title>/, () => [`<title>${safe(title)}</title>`, ...tags].join('\n    '))
  if (page === app) throw new Error('index.html has no <title> to replace')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page)
}
await server.close()
// Any other address gets the app too. It knows where a place has moved to, and otherwise shows the globe.
copyFileSync(`${dist}/index.html`, `${dist}/404.html`)
console.log(`${places.size} pages`)
