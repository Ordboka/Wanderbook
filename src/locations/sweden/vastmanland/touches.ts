import { defineTouches, gallery, strewn } from '@/engine/touches'
import { cart, shuttle, stopBy, walker } from '@/engine/things'
import { doors } from '@/ui/arrivals'
import { dice, hold } from '@/engine/ease'
import * as T from 'three'

export default defineTouches({
  arrival: doors((c, w, h, s) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#9aa5ad'); g.addColorStop(0.5, '#c3ccd2'); g.addColorStop(1, '#7f8b94'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#5f6a73'; c.fillRect(0, h * 0.31, w, 5); c.fillRect(0, h * 0.68, w, 5); for (let i = 0; i < 9; i++) for (const y of [0.04, 0.96]) { c.beginPath(); c.arc((w * (i + 0.5)) / 9, h * y, 6, 0, 7); c.fill() } for (let i = -1; i < 9; i++) { c.fillStyle = i % 2 ? '#e2b52f' : '#25272c'; const x = s < 0 ? w - h * 0.07 : 0, y = (i / 8) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + h * 0.07, y + h * 0.06); c.lineTo(x + h * 0.07, y + h * 0.185); c.lineTo(x, y + h * 0.125); c.fill() } }, { seconds: 1.8, wait: 0.2 }),
  found: 'coin',
  under(c) {
    const a = gallery(c, { from: -50, to: 40, deep: 0.17, fall: 0.1 }), b = gallery(c, { from: 34, to: -40, deep: 0.43, fall: 0.07 }); walker(c, a, { coat: '#6b5a4a' }); shuttle(c, b, [cart(c, '#cfd8de'), cart(c, '#cfd8de')], { seconds: 26, rest: 5 })
    strewn(c, 16, (g, i) => { for (let k = 0; k < 3; k++) c.kit.mesh(g, new T.OctahedronGeometry(0.07 + 0.05 * dice(i, k)), c.kit.glow('#dfe8ee', '#8fa3b5', 0.35), (k - 1) * 0.09, dice(k, i) * 0.08, 0.05) }, { top: 0.42, low: 0.75 })
  },
  // A robot on its first day off.
  wait(c) {
    const { kit } = c, g = kit.live(c.root), body = kit.live(g), w = [-1, 1].map((s) => { const o = kit.live(g, 0, 0.09, s * 0.13); kit.disk(o, '#25272c', 0.09, 0.05, 0, 0, 0, 0.09, 14).rotation.x = Math.PI / 2; kit.box(o, '#e8762c', 0.12, 0.02, 0.055, 0, -0.01, 0.01); return o })
    kit.box(body, '#e8762c', 0.26, 0.24, 0.22, 0, 0.1, 0); const arm = kit.live(body, 0.02, 0.34, 0); kit.rod(arm, '#e8762c', [0, 0, 0], [0.02, 0.24, 0], 0.045); kit.ball(arm, '#25272c', 0.05, 0.02, 0.25, 0); const hand = kit.live(arm, 0.02, 0.25, 0); kit.rod(hand, '#e8762c', [0, 0, 0], [0.2, 0.05, 0], 0.035); for (const s of [-1, 1]) kit.box(hand, '#25272c', 0.08, 0.02, 0.025, 0.24, 0.04, s * 0.03)
    g.scale.setScalar(1.6)
    return stopBy(c, { g, walk: (k) => w.forEach((o) => (o.rotation.z = -k)), act: (t, k) => { const on = hold(k, 0.08, 0.2, 0.8, 0.92); hand.rotation.z = on * (0.7 + 0.5 * Math.sin(t * 8)); arm.rotation.z = 0.2 * on } }, { pace: 11, turn: 1 })
  },
})
