import type { World3D } from '@/engine/world'
import type * as T from 'three'
import type { P3 } from '@/engine/kit'

/** What every show in Helgeland gets to work with: the world, and a few habits they share. */
export interface Tools extends World3D {
  /** A piece of the scene drawn around [ox, oz], moved to [x, z]. */
  yard(ox: number, oz: number, x: number, z: number, size?: number): T.Group
  /** A point of an object, on the map. */
  over(p: T.Object3D, x: number, y?: number, z?: number): T.Vector3
  /** Grows out of nothing, and back. */
  seen(g: T.Object3D, k: number, size?: number): void
  /** A body without moving limbs, for crowds. */
  mini(p: T.Object3D, coat: string, look?: { hat?: string; size?: number }): T.Group
  splash(at: P3 | T.Vector3, n?: number, up?: number): void
}
