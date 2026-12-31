// Everything people read about a place is most of its location.ts, and nobody needs it before they are there. So the build cuts the file in two:
// `location.ts` keeps what the map and the Wanderbook need of every place (names, icons, where things are), and `location.ts?texts` has the rest.
// `read()` in core/registry.ts puts them together again. Works on the text of the file, so a location.ts stays plain data without variables.
import { parseSync } from 'vite'

const LONG = new Set(['clue', 'fact', 'more', 'source']), FILE = /\/src\/locations\/.+\/location\.ts(\?texts)?$/
const key = (p) => p.key?.name ?? p.key?.value
const field = (object, name) => object?.properties.find((p) => key(p) === name)

export function split(code, file = 'location.ts') {
  const { program, errors } = parseSync(file, code)
  if (errors.length) throw new Error(`${file}: ${errors[0].message}`)
  const place = program.body.find((n) => n.type === 'ExportDefaultDeclaration')?.declaration.arguments?.[0], cuts = [], texts = []
  if (place?.type !== 'ObjectExpression') throw new Error(`${file} has to be one export default defineLocation({ … })`)
  const cut = (p) => { const comma = /^\s*,/.exec(code.slice(p.end)); cuts.push([p.start, p.end + (comma?.[0].length ?? 0)]); return code.slice(p.start, p.end) }
  for (const kind of ['secrets', 'sights', 'rewards']) {
    const all = field(place, kind)?.value.properties ?? []
    texts.push(`${kind}: { ${all.map((p) => `${code.slice(p.key.start, p.key.end)}: { ${p.value.properties.filter((q) => LONG.has(key(q))).map(cut).join(', ')} }`).join(', ')} }`)
  }
  const topics = field(place, 'topics')
  if (topics) texts.push(cut(topics))
  // From the back, so that the places in front stay where they are.
  const short = cuts.sort((a, b) => b[0] - a[0]).reduce((s, [from, to]) => s.slice(0, from) + s.slice(to), code)
  return { short, texts: `export default { ${texts.join(', ')} }` }
}

export default () => ({
  name: 'split-texts',
  enforce: 'pre',
  transform: { filter: { id: FILE }, handler: (code, id) => ({ code: split(code, id.replace(/\?.*/, ''))[id.endsWith('?texts') ? 'texts' : 'short'], map: null }) },
})
