// Names that lie on the ground, as on a printed map.
import * as T from 'three'
import type { Kit } from './kit'

/** `h` is the height of a line, `turn` is in degrees, anticlockwise. A line break in the text starts a new line. */
export function groundName(kit: Kit, p: T.Object3D, text: string, h: number, [x, y, z]: [x: number, y: number, z: number], turn = 0, ink = '#6f8059') {
  const lines = text.split('\n'), LINE = 96, a = typeof document === 'undefined' ? null : document.createElement('canvas'), c = a?.getContext('2d'), font = '700 80px Georgia, serif'
  if (c) c.font = font
  // Never wider than the room it was given.
  const most = Math.max(...lines.map((l) => l.length)) * 0.5 * LINE + 20, wide = c ? Math.min(most, Math.max(...lines.map((l) => c.measureText(l).width)) + 20) : most, high = lines.length * LINE
  const material = new T.MeshStandardMaterial({ color: a ? '#ffffff' : ink, transparent: true, depthWrite: false, roughness: 0.9 })
  if (a && c) {
    a.width = Math.ceil(wide)
    a.height = high
    Object.assign(c, { font, fillStyle: ink, textAlign: 'center', textBaseline: 'middle' })
    lines.forEach((l, i) => c.fillText(l, a.width / 2, (i + 0.54) * LINE, a.width - 16))
    material.map = new T.CanvasTexture(a)
    material.map.colorSpace = T.SRGBColorSpace
    material.map.anisotropy = 8
  }
  const board = kit.group(p, x, y, z)
  board.rotation.y = (turn * Math.PI) / 180
  kit.mesh(board, new T.PlaneGeometry((wide / LINE) * h, (high / LINE) * h).rotateX(-Math.PI / 2), material)
}
