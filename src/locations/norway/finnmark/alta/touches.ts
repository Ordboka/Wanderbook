import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { brush } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import { reindeer } from '@/locations/norway/shared'

// The figures on the rock are painted red so that you can see them.
export default defineTouches({
  arrival: brush((c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#a6a39c'); g.addColorStop(1, '#7f7d79'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? '#ffffff16' : '#00000014'; c.fillRect(dice(i, 1) * w, dice(i, 2) * h, 4 + 30 * dice(i, 3), 2 + 3 * dice(i, 4)) }
  }, ['#a8432e', '#b8523a', '#99391f']),
  found: 'stone',
  wait(c) { const r = reindeer(c.kit, c.root, 0, 0, 0, { size: 1.5 }); return stopBy(c, { g: r, walk: (k) => r.trot(k) }, { pace: 6 }) },
})
