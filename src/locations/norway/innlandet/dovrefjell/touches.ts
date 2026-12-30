import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { snowy } from '@/ui/arrivals'
import { hold } from '@/engine/ease'
import { muskox } from '@/locations/norway/innlandet/dovrefjell/parts'

export default defineTouches({
  arrival: snowy('#f1f5f7', '#c3d2de'), found: 'horn',
  // It walks up to you. Nobody has told the ox how far apart you two should be.
  wait: (c) => { const o = muskox(c.kit, c.root, 0, 0, 1.25); return stopBy(c, { g: o, walk(k) { o.rotation.z = 0.035 * Math.sin(k) }, act(t, k) { o.head.rotation.z = -0.5 * hold(k, 0.15, 0.3, 0.4, 0.5) - 0.5 * hold(k, 0.55, 0.65, 0.75, 0.85) } }, { come: 9, stay: 6, turn: 1, pace: 9 }) },
})
