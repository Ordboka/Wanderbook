// The shape of the ground at Frogner.
type P2 = [number, number]
/** The island is an oval with the park at one end and Majorstuen at the other: its middle, half its length and width, and which way it lies. */
export const OVAL = { x: 4.63, z: 3.24, long: 21.9, wide: 17.2, turn: 0.96 }
/** 0 in the middle of the island, 1 at its rim. */
export const rim = (x: number, z: number) => { const a = x - OVAL.x, b = z - OVAL.z, s = Math.sin(OVAL.turn), c = Math.cos(OVAL.turn); return Math.hypot((a * s + b * c) / OVAL.long, (a * c - b * s) / OVAL.wide) }
/** The point at the rim, seen from the middle in the direction of this one. */
export const edge = (x: number, z: number, k = 0.985): P2 => { const r = k / rim(x, z); return [OVAL.x + (x - OVAL.x) * r, OVAL.z + (z - OVAL.z) * r] }
/** The rim of the town, from Kirkeveien in the east round to Solli plass: stone up to where the neighbours begin. */
export const TOWN: P2[] = Array.from({ length: 44 }, (_, i) => { const a = ((99 + i * 2.95) / 180) * Math.PI; return edge(OVAL.x + Math.sin(a), OVAL.z - Math.cos(a), 1) })
/** The same road or river, carried on to the rim. */
export const out = (line: P2[]): P2[] => { const [a, b] = line[line.length - 2], [c, d] = line[line.length - 1], l = Math.hypot(c - a, d - b); let k = 0; while (rim(c + ((c - a) / l) * k, d + ((d - b) / l) * k) < 0.992) k += 0.05; return k ? [...line, [c + ((c - a) / l) * k, d + ((d - b) / l) * k]] : line }
