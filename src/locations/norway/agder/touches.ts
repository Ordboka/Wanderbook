import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { tide } from '@/ui/arrivals'
import { sheep } from '@/locations/norway/agder/parts'

export default defineTouches({ arrival: tide('#3f93b4', '#ffffff', '#d8b49a'), found: 'tonk', wait: (c) => { const s = sheep(c.kit, c.root); s.scale.setScalar(1.7); return stopBy(c, { g: s, walk: (k) => { s.rotation.z = 0.07 * Math.sin(k) } }, { pace: 14 }) } })
