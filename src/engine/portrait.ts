// A small picture of a ship or a train from the side, for the ticket on board. It is the model itself, so it always looks like the one outside.
import * as T from 'three'

export interface Portrait { url: string; wide: number; high: number }
/** As many dots for each pixel. */
const FINE = 3

/** `parts` point along +x and stand where they are, one behind the other. `most` is the room there is, in pixels. */
export function portrait(renderer: T.WebGLRenderer, parts: T.Object3D[], most: [wide: number, high: number]): Portrait {
  const scene = new T.Scene(), sun = new T.DirectionalLight('#fff4e0', 2.6)
  sun.position.set(0.5, 1.4, 1.6)
  scene.add(new T.HemisphereLight('#ffffff', '#b9a88c', 2.1), sun, ...parts)
  scene.updateMatrixWorld(true)
  const box = new T.Box3()
  for (const p of parts) p.traverse((o) => { if (o instanceof T.Mesh && o.visible && !o.userData.ghost) box.expandByObject(o) })
  // A little from above and from the front, or it is only a strip.
  const size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3()), wide = size.x + 0.02, high = size.y + 0.25 * size.z + 0.02, k = Math.min(most[0] / wide, most[1] / high), w = Math.round(wide * k * FINE), h = Math.round(high * k * FINE)
  const camera = new T.OrthographicCamera(-wide / 2, wide / 2, high / 2, -high / 2, 0.01, 20)
  camera.position.set(mid.x, mid.y + 1, mid.z + 4)
  camera.lookAt(mid)
  const target = new T.WebGLRenderTarget(w, h, { samples: 4 }), dots = new Uint8Array(w * h * 4), before = renderer.getRenderTarget(), { autoUpdate } = renderer.shadowMap, clear = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha()
  renderer.shadowMap.autoUpdate = false
  renderer.setRenderTarget(target); renderer.setClearColor('#000000', 0); renderer.clear(); renderer.render(scene, camera)
  renderer.readRenderTargetPixels(target, 0, 0, w, h, dots)
  renderer.setRenderTarget(before); renderer.setClearColor(clear, alpha)
  renderer.shadowMap.autoUpdate = autoUpdate
  target.dispose()
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), pen = canvas.getContext('2d')!, image = pen.createImageData(w, h)
  // Upside down, and as light as it is and not as it looks.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const from = ((h - 1 - y) * w + x) * 4, to = (y * w + x) * 4, a = dots[from + 3] / 255
    for (let c = 0; c < 3; c++) { const v = a ? Math.min(1, dots[from + c] / 255 / a) : 0; image.data[to + c] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) }
    image.data[to + 3] = 255 * a
  }
  pen.putImageData(image, 0, 0)
  return { url: canvas.toDataURL(), wide: w / FINE, high: h / FINE }
}
