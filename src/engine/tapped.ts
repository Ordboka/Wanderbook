// What is under the finger, when it is neither a find nor a way to somewhere else.
import * as T from 'three'
import type { World } from './world'

/** Things that stand still (`thing` is anything nobody has a better word for), and then what moves about. */
export type What = 'water' | 'tree' | 'grass' | 'snow' | 'rock' | 'earth' | 'street' | 'house' | 'thing' | 'person' | 'bird' | 'cloud' | 'car' | 'train' | 'boat' | 'mover' | 'sky'
export interface Tapped { what: What; at: T.Vector3; normal: T.Vector3; color: T.Color; /** Who can jump up. */ who?: T.Object3D }

const LIVELY = new Set<unknown>(['person', 'bird', 'cloud', 'car', 'boat', 'train'])
/** Vehicles have a name (see VEHICLES.md). Buses and most boats say what they are themselves, so what is left are these, and trains. */
const BOATS = /ferry|boat|steamer|yacht|finland|waxholm/, BUSES = /bus|coach/
/** Bigger than this it is no longer a somebody or a something, but a part of the place. */
const SMALL = 3.2

/** What the scene says itself, or `kit` for it (see `userData.is`). */
function named(o: T.Object3D) {
  if (o.userData.is) return o.userData.is as string
  const [, vehicle] = /^vehicle (.+)/.exec(o.name) ?? []
  return vehicle && (BOATS.test(vehicle) ? 'boat' : BUSES.test(vehicle) ? 'car' : 'train')
}
/** Whether most of the ground is white. Then it takes on all the colours of the sky, and is snow all the same. */
function winter(world: World) {
  let known = winters.get(world)
  if (known === undefined) {
    let white = 0, all = 0
    world.root.children.forEach((o) => {
      const { what, colours = (o as T.Mesh).geometry?.attributes.color } = (o as T.Mesh).geometry?.userData ?? {}
      let from = 0
      for (const [end, is] of (what ?? []) as [number, string][]) {
        const { index, attributes: { position } } = (o as T.Mesh).geometry
        if (is === 'ground' && colours) for (let k = from; k < end; k += 30) {
          const i = index!.getX(k)
          if (position.getY(i) < -0.1 || Math.hypot(position.getX(i), position.getZ(i)) > world.kit.land.reach * 0.7) continue // the grey land around it says nothing
          c.fromBufferAttribute(colours, i).getRGB(rgb, T.SRGBColorSpace); all++; white += +isWhite(rgb)
        }
        from = end
      }
    })
    winters.set(world, (known = white > all * 0.3))
  }
  return known
}
const winters = new WeakMap<World, boolean>(), c = new T.Color(), rgb = { r: 0, g: 0, b: 0 }

/** Snow may be pink or blue, but pale stone is always a little yellow. */
const isWhite = ({ r, g, b }: Rgb) => Math.max(r, g, b) + Math.min(r, g, b) > 1.6 && b >= g - 0.005
interface Rgb { r: number; g: number; b: number }

/** The ground, and anything that nobody gave a name, goes by its colour. */
export function byColour({ r, g, b }: Rgb, { steep = false, ground = false, winter = false }): What {
  const most = Math.max(r, g, b), least = Math.min(r, g, b), light = (most + least) / 2, spread = most - least
  if (winter && (ground ? light > 0.65 && b >= g : light > 0.84)) return 'snow'
  if (ground && isWhite({ r, g, b })) return 'snow'
  if (spread > 0.15 && b === most && b - r > 0.12 && b - g > 0.02 && !steep) return 'water'
  // Moss and dry grass are nearly as red as they are green, and spruces nearly as blue.
  if (spread > (g > r ? 0.07 : 0.13) && g >= r * 0.97 && (g > b || (light < 0.4 && g > b * 0.9 && g > r + 0.1))) return ground ? 'grass' : 'tree'
  if (!ground) return 'thing'
  if (g > r * 0.79 && b < g * 0.62) return 'grass' // a field of rape or ripe corn
  if (spread < 0.13) return steep ? 'rock' : 'street'
  return 'earth'
}

const v = new T.Vector3(), box = new T.Box3()
export function tapped(world: World, { object: o, point, face, faceIndex }: T.Intersection, round = false): Tapped {
  const m = o as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>, normal = face!.normal.clone().transformDirection(o.matrixWorld), at = point.clone(), steep = normal.y < 0.6
  const paint = m.geometry.attributes.color, color = paint ? new T.Color().fromBufferAttribute(paint as T.BufferAttribute, face!.a) : (m.material.color ?? new T.Color('#fff')).clone()
  const movers: T.Object3D[] = []
  for (let p: T.Object3D | null = o; p && p !== world.root; p = p.parent) {
    const is = named(p)
    if (LIVELY.has(is)) return { what: is as What, at, normal, color, who: p }
    if (p.userData.live) movers.push(p)
  }
  if (m.material.userData?.water) return { what: 'water', at, normal, color }
  const is = m.geometry.userData.what?.find(([end]: [number, string]) => faceIndex! * 3 < end)?.[1] as What | 'ground' | 'walls' | undefined
  if (is && is !== 'ground' && is !== 'walls') return { what: is, at, normal, color }
  // The biggest thing it is a part of that is still small: the whole horse, not only its leg.
  const who = movers.reverse().find((p) => { box.setFromObject(p).getSize(v); return Math.max(v.x, v.y, v.z) < SMALL })
  if (who) return { what: 'mover', at, normal, color, who }
  const white = !round && winter(world), what = byColour(color.getRGB(rgb, T.SRGBColorSpace), { steep, ground: round || is === 'ground', winter: white })
  // What lights up at night is a window.
  return { what: what === 'thing' && (is === 'walls' || m.material.userData?.day) ? 'house' : what, at, normal, color }
}
