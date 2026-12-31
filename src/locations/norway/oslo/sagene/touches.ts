import { defineTouches } from '@/engine/touches'
import { boards, doors } from '@/ui/arrivals'

export default defineTouches({
  arrival: doors((c, w, h, s) => { boards(c, w, h, '#a8763f', { n: 7 }); c.fillStyle = '#6b4826'; for (const y of [0.14, 0.74]) c.fillRect(0, h * y, w, h * 0.09); c.save(); c.beginPath(); c.moveTo(s < 0 ? 0 : w, h * 0.74); c.lineTo(s < 0 ? w * 0.86 : w * 0.14, h * 0.23); c.lineTo(s < 0 ? w : 0, h * 0.23); c.lineTo(s < 0 ? w * 0.14 : w * 0.86, h * 0.74); c.fill(); c.restore() }),
  found: 'wood',
})
