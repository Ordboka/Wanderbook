import { defineTouches } from '@/engine/touches'
import { passing } from '@/ui/arrivals'

export default defineTouches({
  arrival: passing((c, w, h, i) => {
    c.fillStyle = i ? '#a8322b' : '#7e2420'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0e2c0'; c.fillRect(0, h * 0.62, w, h * 0.03)
    c.fillStyle = '#2c2a33'; c.fillRect(0, h * 0.9, w, h * 0.1); c.fillStyle = '#ffe3a1'
    for (let k = 0; k < 4; k++) c.fillRect(w * (0.07 + k * 0.23), h * 0.22, w * 0.16, h * 0.28)
    c.fillStyle = '#0004'; c.fillRect(0, 0, w * 0.012, h); c.fillRect(w * 0.988, 0, w * 0.012, h)
  }),
  found: 'steam',
})
