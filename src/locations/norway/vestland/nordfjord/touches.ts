import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { tiles } from '@/ui/arrivals'
import { hold } from '@/engine/ease'
import { fjordhorse } from '@/locations/norway/vestland/nordfjord/models'

export default defineTouches({
  arrival: tiles(150, (c, s, x) => {
    const g = c.createLinearGradient(0, 0, s, s); g.addColorStop(0, ['#cdeaf2', '#b4dcea', '#d9f0f5'][x % 3]); g.addColorStop(1, '#8fc4da'); c.fillStyle = g; c.fillRect(0, 0, s, s)
    c.strokeStyle = '#ffffffb0'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, s * (0.3 + 0.1 * x)); c.lineTo(s * 0.45, s * 0.5); c.lineTo(s, s * (0.2 + 0.12 * x)); c.moveTo(s * 0.45, s * 0.5); c.lineTo(s * 0.6, s); c.stroke()
  }, { fall: true }),
  wait(c) { const h = fjordhorse(c.kit, c.root); h.scale.setScalar(1.5); return stopBy(c, { g: h, walk: (k) => h.trot(k), act: (t, k) => { h.neck.rotation.z = -0.5 * hold(k, 0.1, 0.3, 0.7, 0.9) } }) },
})
