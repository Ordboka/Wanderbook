import type { Account } from '@/core/account'
import { h } from './dom'

const states = { saved: 'Saved', saving: 'Saving…', waiting: 'Not saved yet: no connection' }

/** The lines on the title page about logging in, with the button to start again among them: there is little room above the landscape.
 *  Gives them as they are now. `fit` is called when they change by themselves. */
export function accountBox(account: Account, again: () => HTMLElement | false, fit: () => void) {
  const el = h('div.account')
  const ask = (text: string, onclick: () => void) => h('button.ask', { onclick, disabled: account.busy }, text)
  const privacy = () => h('a', { href: 'privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy')
  const fill = () => {
    const { user, state, note } = account
    const line = note ? h('p.state', { role: 'alert' }, note) : user && h('p.state', { role: 'status', 'data-state': state }, states[state])
    el.replaceChildren(
      h('div.who', {}, h('p', {}, user ? h('b', {}, user.email ?? 'Logged in') : 'Take this book along to your other devices.'), line),
      h('p.ways', {}, ...(user ? [
        ask('Log out', () => { if (confirm('Log out? Your finds are kept in your account. This browser goes back to an empty Wanderbook.')) void account.logout() }),
        ask('Delete account', () => { if (confirm('Delete your account and everything saved in it? This cannot be undone. The finds in this browser stay.')) void account.remove() }),
      ] : [ask('Log in with Google', () => void account.login())]), again(), privacy()))
    return el
  }
  account.onChange(() => { fill(); fit() })
  return fill
}
