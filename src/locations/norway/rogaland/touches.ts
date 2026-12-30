import { defineTouches, strewn } from '@/engine/touches'
import { stopBy } from '@/engine/things'
import { tin } from '@/ui/arrivals'
import { dice } from '@/engine/ease'
import * as T from 'three'
import { sheep } from '@/locations/norway/rogaland/parts'

export default defineTouches({
  arrival: tin('#cfd4d6', { inside: '#c9b178', label: '' }), found: 'tin',
  // It lay there for a very long time before anybody looked.
  under: (c) => strewn(c, 11, (g, i) => { const r = 0.45 + 0.4 * dice(i, 6), paint = new T.MeshStandardMaterial({ color: '#17151b', roughness: 0.12, metalness: 0.35 }); c.kit.ball(g, '#6b5f52', r * 1.25, 0, 0, 0, r * 0.68, 0.1); c.kit.mesh(g, new T.SphereGeometry(1, 16, 10), paint, 0, 0, 0.05).scale.set(r, r * 0.5, 0.1); const drop = c.kit.live(g, r * 0.3, -r * 0.4, 0.14); c.kit.mesh(drop, new T.SphereGeometry(0.05, 10, 8), paint).scale.y = 1.4; c.every((t) => { const k = (t / 5 + dice(i, 3)) % 1; drop.position.y = -r * 0.4 - 7 * Math.max(0, k - 0.6) ** 2 * 6; drop.scale.setScalar(Math.min(1, k * 2)); drop.visible = k < 0.97 }) }, { top: 0.12, low: 0.5, seed: 5 }),
  wait: (c) => { const s = sheep(c.kit, c.root); s.scale.setScalar(1.7); return stopBy(c, { g: s, walk: (k) => { s.rotation.z = 0.07 * Math.sin(k) } }, { pace: 14 }) },
})
