// Room for houses: do two of them run into each other, and how far is a spot from the walls? St. Hanshaugen uses it too.

/** A middle, the way the front faces, the length of the front and the depth. */
export interface Lot { x: number; z: number; nx: number; nz: number; w: number; d: number }

export const lot = (x: number, z: number, turn: number, w: number, d: number): Lot => ({ x, z, nx: Math.sin(turn), nz: Math.cos(turn), w, d })

/** How far a spot is from the walls. Nothing at all: inside. */
export const gap = (p: Lot, x: number, z: number) => { const a = x - p.x, b = z - p.z; return Math.hypot(Math.max(0, Math.abs(a * p.nz - b * p.nx) - p.w / 2), Math.max(0, Math.abs(a * p.nx + b * p.nz) - p.d / 2)) }

/** Do two houses stand in each other? Wall to wall is fine. */
export const clash = (p: Lot, q: Lot) => [[p, q], [q, p]].some(([a, b]) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => { const u = i * (a.w / 2 - 0.02), v = j * (a.d / 2 - 0.02); return gap({ ...b, w: b.w - 0.04, d: b.d - 0.04 }, a.x + a.nz * u + a.nx * v, a.z - a.nx * u + a.nz * v) === 0 })))
