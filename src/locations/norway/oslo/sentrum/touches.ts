import { defineTouches } from '@/engine/touches'
import { perch } from '@/engine/things'
import { curtain } from '@/ui/arrivals'

export default defineTouches({ arrival: curtain(), wait: (c) => { const b = c.kit.gull(c.root, 0, 0, 0, 1.1 * c.big, '#8b93a3'); return perch(c, b, (t, still) => { b.flap(still > 0.5 ? 0 : t * 14); b.rotation.z = still * 0.18 * Math.sin(t * 5) }, { up: 0.05 * c.big }) } })
