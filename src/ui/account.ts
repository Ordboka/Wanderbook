import type { Account } from '@/core/account'
import { h } from './dom'
import { sure } from './sure'

const states = { saved: 'Saved', saving: 'Saving…', waiting: 'Not saved yet: no connection' }

/** The lines on the title page about logging in, with the button to start again among them: there is little room above the landscape.
 *  Gives them as they are now. `fit` is called when they change by themselves. */
export function accountBox(account: Account, again: () => HTMLElement | false, fit: () => void) {
  const el = h('div.account')
  const ask = (text: string, onclick: () => void) => h('button.ask', { onclick, disabled: account.busy }, text)
  const privacy = () => h('a', { href: '/privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy')
  const fill = () => {
    const { user, state, note } = account
    const line = note ? h('p.state', { role: 'alert' }, note) : user && h('p.state', { role: 'status', 'data-state': state }, states[state])
    el.replaceChildren(
      h('div.who', {}, h('p', {}, user ? h('b', {}, user.email ?? 'Logged in') : 'Take this book along to your other devices.'), line),
      h('p.ways', {}, ...(user ? [
        ask('Log out', async () => { if (await sure({ title: 'Log out?', text: 'Your finds stay in your account. This browser goes back to an empty Wanderbook until you log in again.', go: 'Log out', stay: 'Stay logged in' })) void account.logout() }),
        ask('Delete account', async () => { if (await sure({ title: 'Delete your account?', text: 'Everything saved in it is gone for good, and your other devices are no longer kept up to date. The finds in this browser stay.', go: 'Delete my account', stay: 'Keep it', word: 'delete' })) void account.remove() }),
      ] : [ask('Log in with Google', () => void account.login())]), again(), privacy()))
    return el
  }
  account.onChange(() => { fill(); fit() })
  return fill
}
