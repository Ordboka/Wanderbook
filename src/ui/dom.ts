type Attrs = Record<string, string | boolean | ((e: Event) => void) | undefined>
/** h('button.big', { onclick }, 'text', child) */
export function h<K extends keyof HTMLElementTagNameMap>(spec: K | `${K}.${string}`, attrs: Attrs = {}, ...kids: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const [tag, ...classes] = spec.split('.')
  const el = document.createElement(tag) as HTMLElementTagNameMap[K]
  if (classes.length) el.className = classes.join(' ')
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') el.addEventListener(k.slice(2), v)
    else if (v === true) el.setAttribute(k, '')
    else if (v !== false && v !== undefined) el.setAttribute(k, v)
  }
  el.append(...kids.filter((x): x is Node | string => !!x))
  return el
}
