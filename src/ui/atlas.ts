// The maps on the pages of the world and the continents, drawn from the same countries as the globe on the cover (cover.json). What has a page of its own is in colour.
type P = [x: number, y: number]
const rad = Math.PI / 180, OPEN = '#d4472f'

/** Every place on half a globe, spread out so that all areas are right. What is behind the edge is pushed out to it. */
function flat(lon: number, lat: number, lon0: number, lat0: number): [...P, boolean] {
  const l = (lon - lon0) * rad, p = lat * rad, c = lat0 * rad
  const x = Math.cos(p) * Math.sin(l), y = Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l), z = Math.sin(c) * Math.sin(p) + Math.cos(c) * Math.cos(p) * Math.cos(l)
  const k = z > 0 ? 1 / Math.sqrt(1 + z) : 1 / (Math.hypot(x, y) || 1)
  return [x * k, -y * k, z > 0]
}
/** The picture for a place, or nothing if there is none. */
export async function atlas(path: string) {
  if (path !== 'world' && path !== 'europe') return ''
  const lands = (await import('./cover.json')).default as [string, number[][]][]
  const world = path === 'world', views = world ? [[-100, 10], [70, 10]] : [[15, 54]], R = world ? 196 : 560
  const half = ([lon, lat]: number[], i: number) => {
    const cx = world ? 206 + i * 408 : 310, cy = world ? 206 : 215, id = `atlas-${path}-${i}`
    const at = (a: number, b: number): [...P, boolean] => { const [x, y, front] = flat(a, b, lon, lat); return [cx + x * R, cy + y * R, front] }
    const draw = (points: [...P, boolean][]) => points.some((q) => q[2]) ? `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).filter((v, k, all) => v !== all[k - 1]).join('L')}` : ''
    const bend = (r: number[]) => { // long edges follow the globe
      const out: [...P, boolean][] = []
      for (let k = 0; k < r.length; k += 2) { const x = r[k] / 10, y = r[k + 1] / 10, u = (r[k + 2] ?? r[k]) / 10, v = (r[k + 3] ?? r[k + 1]) / 10, n = Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y)) / 5) || 1; for (let j = 0; j < n; j++) out.push(at(x + ((u - x) * j) / n, y + ((v - y) * j) / n)) }
      return out
    }
    const land = lands.map(([colour, rings]) => { const d = rings.map((r) => draw(bend(r))).filter(Boolean).join('z'); return d && `<path${colour === OPEN ? ' class="open"' : ''} d="${d}z"/>` }).join('')
    const step = world ? 30 : 10, net = [...Array(360 / step).keys()].map((k) => [...Array(37).keys()].map((j) => at(k * step, -90 + j * 5))).concat([...Array(180 / step - 1).keys()].map((k) => [...Array(73).keys()].map((j) => at(j * 5, -90 + (k + 1) * step))))
      .map((l) => l.reduce((d, q, k) => (q[2] ? `${d}${k && l[k - 1][2] ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}` : d), '')).join('')
    const edge = world ? `<circle cx="${cx}" cy="${cy}" r="${R}"/>` : '<rect x="10" y="10" width="600" height="410" rx="3"/>'
    return `<defs><clipPath id="${id}">${edge}</clipPath></defs><g class="sea">${edge}</g><g clip-path="url(#${id})"><path class="net" d="${net}"/><g class="land">${land}</g></g><g class="rim">${edge}${world ? `<circle cx="${cx}" cy="${cy}" r="${R + 6}"/>` : '<rect x="4" y="4" width="612" height="422" rx="5"/>'}</g>`
  }
  return `<svg viewBox="${world ? '0 0 820 412' : '0 0 620 430'}" preserveAspectRatio="xMidYMin" role="img" aria-label="${world ? 'Both halves of the globe, with the countries that have a page in red' : 'Europe, with the countries that have a page in red'}">${views.map(half).join('')}</svg>`
}
