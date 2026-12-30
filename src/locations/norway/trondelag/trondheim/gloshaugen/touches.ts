import { defineTouches } from '@/engine/touches'
import { perch } from '@/engine/things'
import { scroll } from '@/ui/arrivals'
import * as T from 'three'

export default defineTouches({
  arrival: scroll('#1f4f8f', '#e9eef5', (c, w, h) => {
    const u = Math.min(w, h) / 12; c.strokeStyle = '#ffffff2e'; c.lineWidth = 1; for (let x = (w / 2) % u; x < w; x += u) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() } for (let y = (h / 2) % u; y < h; y += u) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
    c.translate(w / 2, h / 2 + 2 * u); c.strokeStyle = '#f2f6fb'; c.lineWidth = 2.5; c.beginPath()
    c.rect(-4.5 * u, -2.5 * u, 9 * u, 2.5 * u); c.rect(-1 * u, -5 * u, 2 * u, 5 * u); c.moveTo(-1 * u, -5 * u); c.lineTo(0, -6.6 * u); c.lineTo(u, -5 * u)
    for (const s of [-1, 1]) { c.moveTo(s * 4.5 * u, -2.5 * u); c.lineTo(s * 4 * u, -4 * u); c.lineTo(s * 3.5 * u, -2.5 * u) }
    for (const x of [-3.6, -2.6, -1.8, 1.4, 2.2, 3.2]) c.rect(x * u, -1.7 * u, 0.4 * u, 0.9 * u)
    c.stroke(); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-4.5 * u, 0.8 * u); c.lineTo(4.5 * u, 0.8 * u); for (const x of [-4.5, 4.5]) { c.moveTo(x * u, 0.5 * u); c.lineTo(x * u, 1.1 * u) } c.stroke()
  }),
  found: 'radio',
  // Somebody has finished their homework.
  wait(c) {
    const g = c.kit.live(c.root), w = c.kit.mesh(g, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0.4, 0, 0, -0.3, 0.03, 0.22, -0.3, 0.03, 0.02, 0.4, 0, 0, -0.3, 0.03, -0.02, -0.3, 0.03, -0.22, 0.4, 0, 0, -0.3, 0.03, 0.02, -0.3, -0.13, 0, 0.4, 0, 0, -0.3, -0.13, 0, -0.3, 0.03, -0.02], 3)), new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 1 }))
    w.geometry.computeVertexNormals(); g.scale.setScalar(1.6 * c.big)
    return perch(c, g, (t, still) => { g.rotation.z = (1 - still) * (-0.12 + 0.16 * Math.sin(t * 1.7)); g.rotation.x = (1 - still) * 0.35 * Math.sin(t * 1.2) }, { up: 0.12 * c.big, high: 4 })
  },
})
