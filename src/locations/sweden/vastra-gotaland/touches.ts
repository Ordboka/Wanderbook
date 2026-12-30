import { defineTouches } from '@/engine/touches'
import { flock, stopBy } from '@/engine/things'
import { boards, doors } from '@/ui/arrivals'
import { hold } from '@/engine/ease'
import { crane } from '@/locations/sweden/vastra-gotaland/models'

export default defineTouches({
  arrival: doors((c, w, h, s) => { boards(c, w, h, '#8f2f26', { n: 7 }); c.fillStyle = '#f6f1e4'; c.fillRect(s < 0 ? w - h * 0.03 : 0, 0, h * 0.03, h); for (const y of [0.05, 0.9]) c.fillRect(0, h * y, w, h * 0.05); c.save(); c.translate(s < 0 ? w * 0.12 : w * 0.88, 0); c.strokeStyle = '#f6f1e4'; c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(0, h * 0.9); c.lineTo(-s * w * 0.74, h * 0.1); c.stroke(); c.restore() }, { swing: true, seconds: 1.9 }),
  found: 'foghorn',
  build: (c) => flock(c, 7, (g) => { const b = crane(c.kit, g, 2.1); b.g.rotation.set(1.25, Math.PI / 2, 0, 'YXZ'); return (t) => { b.pose(1, 0, 0.15); b.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * 0.5 * Math.sin(t * 4))) } }, { seconds: 62, y: -2.4, wide: 1, bob: 0.6 }),
  // It bows. That is an invitation.
  wait(c) { const g = c.kit.live(c.root), b = crane(c.kit, g, 1.9); b.g.rotation.y = Math.PI / 2; return stopBy(c, { g, walk: (k) => { b.pose(0); b.g.position.y = 0.03 * Math.abs(Math.sin(k)) }, act: (t, k) => { if (k <= 0 || k >= 1) return; const bow = hold(k, 0.08, 0.2, 0.28, 0.4), up = hold(k, 0.45, 0.55, 0.85, 0.95); b.pose(up, bow); b.g.position.y = 0.3 * up * Math.abs(Math.sin(t * 4)) } }, { pace: 9, turn: 1, stay: 7 }) },
})
