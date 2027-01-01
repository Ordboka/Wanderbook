// Foot positions in the Bryggen frame, inset from buildings and the water's edge.
export type Point = [number, number]
type Body = { x: number; z: number; inside: boolean }
export const clearance = 0.34
export const pavement = [
  [-4, 5.1, 1, 1.7],      // Bryggen
  [4.6, 5.1, 1.1, 4.7],  // between the barrow and the stalls
  [4.6, 7.6, 3.9, 4.85],    // in front of the fishmonger
  [7.0, 8.4, 2.5, 4.85],  // corner of the square
  [7.5, 11.5, 2.4, 3.3],   // bottom of the steps
  [9.2, 10, 1.6, 2.9],
  [10.9, 11.5, 1.9, 2.9],
] as const

export function walkable(x: number, z: number) {
  if (x > -3.48 && x < -1.39 && z < 1.45) return false // hoist and its crew
  if (x > 6 && x < 6.94 && z < 4.02) return false // fish tub
  return pavement.some(([left, right, back, front]) =>
    x >= left - 1e-6 && x <= right + 1e-6 && z >= back - 1e-6 && z <= front + 1e-6)
}

export function free(x: number, z: number, self: Body, crowd: Body[]) {
  return crowd.every(p => p === self || p.inside || (p.x - x) ** 2 + (p.z - z) ** 2 >= clearance ** 2)
}

// Build the small street graph once. Use orthogonal links so corners stay clear.
const nodes: Point[] = []
const edges: number[][] = []
const grid = new Map<number, number>()
for (let i = -38; i <= 115; i += 4) for (let j = 12; j <= 48; j += 4) {
  if (!walkable(i / 10, j / 10)) continue
  const key = i * 100 + j
  grid.set(key, nodes.length)
  nodes.push([i / 10, j / 10])
}
for (const [key, index] of grid) {
  edges[index] = []
  for (const d of [-400, 400, -4, 4]) {
    const next = grid.get(key + d)
    if (next === undefined) continue
    const [a, b] = nodes[index], [x, z] = nodes[next]
    if (!walkable((x + a) / 2, (z + b) / 2)) continue
    // Keep to one side through the three two-way bottlenecks.
    if (a >= -1 && a <= 3.8 && x !== a && (x > a) !== (b > 1.4)) continue
    if (b >= 2 && b <= 3.6 && a <= 5 && z !== b && (z > b) !== (a < 4.8)) continue
    if (a >= 6.2 && a <= 6.6 && x !== a && (x > a) !== (b < 4.6)) continue
    if (a >= 8.6 && a <= 9 && x !== a && (x > a) !== (b > 2.9)) continue
    edges[index].push(next)
  }
}

function closest(x: number, z: number) {
  const direct = grid.get(Math.round(x * 10) * 100 + Math.round(z * 10))
  if (direct !== undefined) return direct
  let best = Infinity, result = 0
  for (let i = 0; i < nodes.length; i++) {
    const cost = (nodes[i][0] - x) ** 2 + (nodes[i][1] - z) ** 2
    if (cost < best) { result = i; best = cost }
  }
  return result
}

// A blocked walker can plan around neighbours. Stop short if a queue fills the lane.
export function pathTo(p: Body, target: Point, crowd: Body[] = []): Point[] {
  const start = closest(p.x, p.z), end = closest(...target)
  const parent = new Int32Array(nodes.length).fill(-1)
  const pending = [start]
  parent[start] = start
  let best = start, cost = Infinity
  for (let n = 0; n < pending.length; n++) {
    const id = pending[n], [x, z] = nodes[id]
    const remaining = (x - nodes[end][0]) ** 2 + (z - nodes[end][1]) ** 2
    if (remaining < cost) { best = id; cost = remaining }
    if (id === end) break
    for (const next of edges[id]) {
      if (parent[next] !== -1) continue
      const [a, b] = nodes[next]
      if (crowd.length && !free(a, b, p, crowd)) continue
      parent[next] = id
      pending.push(next)
    }
  }
  const path: Point[] = []

  for (let i = best; i !== start; i = parent[i]) {
    path.push(nodes[i])
  }
  if (!path.length) return [nodes[start]]
  return path.reverse()
}
