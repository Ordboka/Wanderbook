import { h } from './dom'

/** A question before something that is hard to take back. Leaving it in any other way than with `go` is a no.
 *  With a `word`, that has to be typed first: a slip of the finger is not enough. */
export function sure({ title, text, go, stay, word }: { title: string; text: string; go: string; stay: string; word?: string }): Promise<boolean> {
  return new Promise((answer) => {
    const typed = word ? h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', oninput: () => { yes.disabled = !right() } }) : null
    const right = () => !word || typed!.value.trim().toLowerCase() === word
    const yes = h('button.yes', { type: 'button', disabled: !!word, onclick: () => { if (right()) done(true) } }, go)
    const no = h('button.no', { type: 'button', onclick: () => done(false) }, stay)
    const box = h('dialog.sure', { 'aria-label': title }, h('h2', {}, title), h('p', {}, text), typed && h('label', {}, `Type “${word}” to go on`, typed), h('div', {}, no, yes))
    const done = (well: boolean) => { box.close(); box.remove(); answer(well) }
    // The book underneath listens for keys too, and turns its pages.
    box.addEventListener('keydown', (e) => e.stopPropagation())
    box.addEventListener('cancel', (e) => { e.preventDefault(); done(false) })
    document.body.append(box)
    box.showModal()
    no.focus()
  })
}
