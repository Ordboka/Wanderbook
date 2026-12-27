// Only with `npm run dev`: a place can have several shows to choose between, in its folder `shows`. This puts buttons for them on the page.
import type { Finale } from '@/engine/party'

const files = import.meta.glob<{ default: Finale; title: string }>('/src/locations/**/shows/*.ts')

export async function picker(path: string, current: Finale | undefined, play: (finale: Finale) => void) {
  document.querySelector('#shows')?.remove()
  const found = Object.keys(files).filter((f) => f.startsWith(`/src/locations/${path}/shows/`)).sort()
  if (!found.length) return
  const all = await Promise.all(found.map(async (f) => { const m = await files[f](); return { title: m.title, finale: m.default } }))
  const bar = document.createElement('div'), style = document.createElement('style')
  bar.id = 'shows'
  bar.style.cssText = 'position:fixed;z-index:50;top:50%;right:10px;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:46vw;font:600 12px system-ui'
  ;[...all, ...(current ? [{ title: 'The one there is now', finale: current }] : [])].forEach(({ title, finale }, i) => {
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
