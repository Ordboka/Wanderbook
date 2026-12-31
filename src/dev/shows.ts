// A place can have several shows to choose between, in its folder `shows`. Visitors never see them: none of this is in the published site.
// With `npm run dev` they are hidden too, until the address says ?shows (http://localhost:5173/?shows#/norway/troms). Then there is a button for each.
import type { Finale } from '@/engine/party'

const songs = import.meta.glob<{ default: Finale }>('/src/locations/**/songs/*.ts')
const files = import.meta.glob<{ default: Finale; title: string }>('/src/locations/**/shows/*.ts')

export const open = () => new URLSearchParams(location.search).has('shows')
/** The one in `shows/<name>.ts` or `songs/<name>.ts`, for the tools. */
export async function named(path: string, name: string) {
  const load = files[`/src/locations/${path}/shows/${name}.ts`] ?? songs[`/src/locations/${path}/songs/${name}.ts`]
  if (!load) throw new Error(`${path} has no show called ${name}`)
  return (await load()).default
}

export async function picker(path: string, current: Finale | undefined, play: (finale?: Finale) => void) {
  document.querySelector('#shows')?.remove()
  const found = Object.keys(files).filter((f) => f.startsWith(`/src/locations/${path}/shows/`)).sort()
  if (!found.length && !current) return
  const all = await Promise.all(found.map(async (f) => { const m = await files[f](); return { title: m.title, finale: m.default } }))
  const choices: { title: string; finale?: Finale }[] = [...all, { title: current ? (found.length ? 'The one there is now' : 'Watch the celebration') : 'The curtain call there is now', finale: current }]
  const bar = document.createElement('div'), style = document.createElement('style')
  bar.id = 'shows'
  bar.style.cssText = 'position:fixed;z-index:50;top:50%;right:10px;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:46vw;font:600 12px system-ui'
  choices.forEach(({ title, finale }, i) => {
    const b = document.createElement('button')
    b.textContent = `${i + 1}. ${title}`
    b.style.cssText = 'text-align:right;padding:7px 12px;border:0;border-radius:99px;background:#101a38e6;color:#dffbee;cursor:pointer;font:inherit;box-shadow:0 2px 10px #0004'
    b.onclick = () => play(finale)
    bar.append(b)
  })
  style.textContent = 'body.partying #shows{display:none!important}'
  bar.append(style)
  document.body.append(bar)
}
