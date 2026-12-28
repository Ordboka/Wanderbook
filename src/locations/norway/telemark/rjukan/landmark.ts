import * as T from 'three'
import type { Landmark } from '@/engine/world'

// The mirror on the north side of the valley sends the sun down to a small red house. Gaustatoppen stands south-east.
const rjukan: Landmark = (kit, at) => {
  const g = kit.group(at); g.scale.setScalar(1.3)
  kit.disk(g, '#dfe8f2', 0.42, 0.04)
  const peak = kit.group(g, 0.16, 0.02, 0.08)
  kit.cone(peak, '#7f8ca3', 0.27, 0.74, 0, 0, 0, 4)
  kit.cone(peak, '#ffffff', 0.153, 0.42, 0, 0.325, 0, 4)
  peak.rotation.y = 0.35
  kit.house(g, '#c8453a', -0.2, 0.2, { w: 0.13, d: 0.14, h: 0.1, roof: '#f4f8fb', chimney: false, turn: 0.3 })
  // The mirror on its mast, and the beam.
  const from = new T.Vector3(-0.17, 0.62, -0.22), to = new T.Vector3(-0.2, 0.05, 0.22)
  kit.rod(g, '#5b6475', [-0.17, 0, -0.26], [-0.17, 0.62, -0.26], 0.024)
  const dish = kit.group(g, ...from.toArray())
  dish.lookAt(to); dish.rotation.x *= 0.5
  kit.box(dish, '#5b6475', 0.36, 0.3, 0.03, 0, -0.15, -0.02)
  kit.box(dish, kit.lit('#ffe487'), 0.31, 0.25, 0.03, 0, -0.125, 0)
  const len = from.distanceTo(to), beam = kit.mesh(g, new T.CylinderGeometry(0.1, 0.17, len, 14, 1, true).translate(0, -len / 2, 0), new T.MeshBasicMaterial({ color: '#ffd64f', transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }), ...from.toArray())
  beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), to.clone().sub(from).normalize())
}
export default rjukan
