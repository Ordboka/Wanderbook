// Drawing tools for the design of a place (design.ts): cloth, stone, wood and knitting, as pictures for CSS.
const enc = (v: string) => 'url("data:image/svg+xml,' + encodeURIComponent(v) + '")'
/** A drawing as a CSS picture. */
export const svg = (w: number, h: number, body: string) => enc(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`)
/** Rows of letters, one for every stitch. */
export const grid = (W: number, H: number, f: (x: number, y: number) => string) => Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => f(x, y)).join(''))
export const times = (n: number, f: (i: number) => string | number) => Array.from({ length: n }, (_, i) => f(i)).join('')
let uid = 0
/** Uneven colour, for stone, wood and paper. */
export const noise = (w: number, h: number, base: string, dark: string, freq: string, seed = 1, k = 2.6, cut = -1.1) => { const f = `n${uid++}`; return `<filter id="${f}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${k} 0 0 0 ${cut}" result="a"/><feFlood flood-color="${dark}"/><feComposite in2="a" operator="in"/></filter><rect width="${w}" height="${h}" fill="${base}"/><rect width="${w}" height="${h}" filter="url(#${f})"/>` }

/** One spruce, standing on (x, foot). */
export const spruce = (x: number, foot: number, h: number, colour: string) => `<path d="${times(3, (k) => { const top = foot - h + k * h * 0.24, half = h * (0.14 + 0.07 * k); return `M${x} ${top.toFixed(1)}l${half.toFixed(1)} ${(h * (0.38 + 0.04 * k)).toFixed(1)}h${(-2 * half).toFixed(1)}z` })}M${x - 1} ${foot - h * 0.1}h2v${h * 0.1}h-2z" fill="${colour}"/>`

// ---- Buttons with a shape of their own
/** `draw` gives the picture behind button 0 to 3 (light, sound, compass, frame), at most 46 by 54. The icon sits in the middle, or `down` pixels of room above it (below it when negative). */
export function buttons(w: number, h: number, down: number, draw: (i: number) => string) {
  const all = [0, 1, 2, 3].map((i) => svg(w, h, draw(i))), same = all.every((v) => v === all[0])
  return `& .round { width: ${w}px; height: ${h}px; padding: ${down > 0 ? down : 0}px 0 ${down < 0 ? -down : 0}px; color: #fff; background: ${all[0]} center / 100% 100% no-repeat; }
  ${same ? '' : all.slice(1).map((v, i) => `& .round:nth-child(${i + 2}) { background-image: ${v}; }`).join(' ')}`
}
/** The logbook button: the colour of its words, and the rest. */
export const book = (colour: string, css: string) => `& .book { color: ${colour}; border-radius: 0; ${css} & span:not(.icon) { color: ${colour}; } }`

// ---- Knitting
const K = 4, KH = 3.7
/** A piece of knitting: every stitch is a small V. */
export function knit(rows: string[], colours: Record<string, string>, ground: string) {
  const W = rows[0].length * K, H = +(rows.length * KH).toFixed(2), paths: Record<string, string[]> = {}
  rows.forEach((r, y) => [...r].forEach((c, x) => { const X = x * K, Y = +(y * KH).toFixed(1); (paths[c] ??= []).push(`M${X + .75} ${Y}l.9 3M${X + 3.25} ${Y}l-.9 3`) }))
  return svg(W, H, `<rect width="100%" height="100%" fill="${ground}"/>${Object.entries(paths).map(([c, d]) => `<path d="${d.join('')}" stroke="${colours[c]}" stroke-width="1.75" stroke-linecap="round"/>`).join('')}`)
}
/** The rose from Selbu: eight petals, clear along the axes and the diagonals. */
export const rose = (dx: number, dy: number, k = 3) => { const a = Math.max(Math.abs(dx), Math.abs(dy)), b = Math.min(Math.abs(dx), Math.abs(dy)); return b >= 1 && b <= k && a - b >= 1 && a - b <= k }
/** A little cross of dots, to go between the roses. */
export const small = (dx: number, dy: number) => Math.abs(dx) + Math.abs(dy) <= 2 && Math.abs(dx) + Math.abs(dy) !== 1
const pad = (rows: string[]) => ['.'.repeat(15), ...rows.map((r) => `.${r}.`), '.'.repeat(15)]
const ICON = {
  sun: ['......#......', '.#....#....#.', '..#.......#..', '.....###.....', '....#####....', '...#######...', '##.#######.##', '...#######...', '....#####....', '.....###.....', '..#.......#..', '.#....#....#.', '......#......'],
  moon: ['.....###.....', '...####......', '..####.......', '..###........', '.####........', '.####........', '.####........', '.#####.....#.', '..#####..###.', '..##########.', '...########..', '.....####....', '.............'],
  sound: ['.....#.......', '....##....#..', '...###.....#.', '..####..#..#.', '######...#..#', '######...#..#', '######...#..#', '######...#..#', '######...#..#', '..####..#..#.', '...###.....#.', '....##....#..', '.....#.......'],
  silent: ['.....#.......', '....##.......', '...###.......', '..####.......', '######.#...#.', '######.##.##.', '######..###..', '######.##.##.', '######.#...#.', '..####.......', '...###.......', '....##.......', '.....#.......'],
  frame: ['####.....####', '#...........#', '#...........#', '#...........#', '......#......', '.....###.....', '....#####....', '.....###.....', '......#......', '#...........#', '#...........#', '#...........#', '####.....####'],
}
/** Buttons with knitted pictures, and a scarf for the logbook. `deep` is the shadow between the stitches. */
export function woolly({ ground, deep, wool, north, plain, plainDeep }: Record<'ground' | 'deep' | 'wool' | 'north' | 'plain' | 'plainDeep', string>) {
  const patch = Object.entries(ICON).map(([n, r]) => `& .round:has(.${n}) { background-image: ${knit(pad(r), { '.': ground, '#': wool }, deep)}; }`).join('\n')
  // A dial that lies still, with a stitch or two for every direction, and a knitted needle that turns.
  const dial = knit(grid(17, 17, (x, y) => { const a = Math.abs(x - 8), b = Math.abs(y - 8), far = Math.max(a, b), near = Math.min(a, b); return (far === 7 && near === 0) || (far === 6 && near === 0) || (a === 5 && b === 5) ? '#' : '.' }), { '.': ground, '#': wool }, deep)
  const needle = knit(grid(7, 15, (x, y) => (Math.abs(x - 3) / 3.4 + Math.abs(y - 7) / 7.6 <= 1 ? (y < 7 ? 'n' : y > 7 ? '#' : 'd') : ' ')), { n: north, '#': wool, d: deep, ' ': '#0000' }, 'none')
  return `
  & .round { background: center / 100% 100% no-repeat; border-radius: 11px; box-shadow: inset 0 3px 5px #ffffff2e, inset 0 -4px 6px #0000004d; }
  & .round .icon { opacity: 0; }
  ${patch}
  & .round:has(.needle) { border-radius: 50%; padding: 0; width: 50px; height: 50px; margin: -2px 0; background: ${dial} center / 104% 104%; box-shadow: 0 0 0 2px ${wool}, 0 0 0 3.5px ${deep}, inset 0 2px 6px #0006; }
  & .needle { width: 19px; height: 38px; clip-path: none; background: ${needle} center / 100% 100% no-repeat; filter: drop-shadow(0 0 .8px ${deep}) drop-shadow(0 0 .8px ${deep}) drop-shadow(0 2px 1.5px #0008); }
  & .book { background: ${knit(grid(4, 4, () => '.'), { '.': plain }, plainDeep)} 0 0 / 16px auto; padding: 0 26px 0 20px; margin-right: 12px; isolation: isolate; box-shadow: inset 0 3px 5px #ffffff33, inset 0 -4px 6px #0005; }
  & .book::before { content: ''; position: absolute; z-index: -1; inset: 6px 13px 6px 9px; background: #fbf5e6; border-radius: 3px; outline: 1px dashed ${plain}; outline-offset: -3px; }
  & .book::after { content: ''; position: absolute; left: calc(100% - 1px); top: 3px; bottom: 3px; width: 13px; background: repeating-linear-gradient(${plain} 0 4px, ${plainDeep} 4px 5px, #0000 5px 7px); border-radius: 0 3px 3px 0; }`
}
