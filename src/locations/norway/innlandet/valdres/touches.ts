import { defineTouches } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { petals } from '@/ui/arrivals'
import { hold } from '@/engine/ease'
import { cow } from '@/locations/norway/trondelag/roros/parts'

export default defineTouches({ found: 'cowbell', arrival: petals(['#7fae5f', '#9cc46a', '#5f9450', '#c4d77a'], { kind: 'leaf' }), wait: (c) => { const o = cow(c.kit, c.root, '#a5533a', '#fff4e6', 1.4); return stopBy(c, { g: o, walk: (k) => o.trot(k), act: (t, k) => { o.head.rotation.z = 0.15 * Math.sin(t * 7) * hold(k, 0.1, 0.3, 0.7, 0.9) } }, { come: 9, stay: 7, turn: 1, pace: 5, cues: [[9.5, () => c.sound.found('cowbell')]] }) } })
