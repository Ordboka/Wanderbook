import * as T from 'three'
import { dice, hold, ramp } from '@/engine/ease'
import type { Visit, World3D } from '@/engine/world'
import { h } from '@/ui/dom'
import './harbour.css'

const seasons = ['Spring', 'Summer', 'Autumn', 'Winter']
const modes = ['Passing showers', 'Clear', 'Rain', 'Snow']
export function forecast(t: number, mode: number, calm: boolean) {
  if (mode) return mode === 1 ? 0 : 1
  return calm ? 0 : hold(t % 64, 6, 11, 23, 30)
}

function read(key: string) {
  try { return localStorage.getItem('bergen.' + key) ?? '' } catch { return '' }
}
function save(key: string, value: string) {
  try { localStorage.setItem('bergen.' + key, value); return true } catch { return false }
}

export function harbour(world: World3D, wharf: T.Group, market: T.Group, shades: T.Group[]) {
  const { root, kit, sound } = world
  let visit: Visit | undefined, season = 1, mode = 0, calm = false
  let rain = 0, snow = false, last = -1, pause = false
  const status = () => snow && rain ? 'Snow over Vågen' : rain > 0.25 ? 'Rain on the wharf' : world.night() > 0.5 ? 'Harbour lights' : 'Clear over Vågen'
  const seasonalLight: [string, string][] = [
    ['#81b6da', '#fff0dc'], ['#4595bf', '#ffe7bd'], ['#748dad', '#ffbb83'], ['#6482a0', '#f8ecf4'],
  ]
  const storm: [string, string] = ['#344b68', '#adc0c6']
  const winter: [string, string] = ['#7689a1', '#e4eff5']
  const sun = ['#fff5df', '#ffebc7', '#ffba84', '#dbeeff']
  let journal: HTMLDialogElement | undefined

  world.panel(v => {
    visit = v
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    season = Math.floor(((new Date().getMonth() + 10) % 12) / 3)
    const pick = (name: string, options: string[], current: number, change: (i: number) => void) => {
      const select = h('select', { 'aria-label': name }, ...options.map(text => h('option', {}, text)))
      select.selectedIndex = current
      select.onchange = () => change(select.selectedIndex)
      return select
    }
    const weather = pick('Weather', modes, mode, i => { mode = i })
    const time = pick('Season', seasons, season, i => { season = i; weather.selectedIndex = mode = 0 })
    const diary = h('dialog.bergen-journal', { 'aria-label': 'Bergen harbour journal' })
    journal = diary
    diary.onkeydown = e => e.stopPropagation()
    const open = () => {
      const note = h('textarea', { 'aria-label': 'My Bergen notes', placeholder: 'What caught your eye today?', maxlength: '1600' })
      note.value = read('note')
      const saved = h('small', { role: 'status' }, 'Notes stay on this device, outside your backup.')
      note.oninput = () => { saved.textContent = save('note', note.value) ? 'Saved on this device only.' : 'Storage unavailable. Copy your note before closing.' }
      const link = (name: string, path: string) => h('button', { onclick: () => { diary.close(); v.go(path) } }, name)
      const fish = v.found('fishmarket'), wharfRead = v.found('bryggen')
      const stamps = [['rain','Caught in the rain'], ['fishmarket','Fish market'], ['bryggen','Bryggen']].flatMap(([id, name]) => {
        const date = v.when(id)
        return date ? [h('li', {}, name, h('time', {}, date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })))] : []
      })
      diary.replaceChildren(
        h('button.close-journal', { 'aria-label': 'Close journal', onclick: () => diary.close() }, '×'),
        h('small', {}, 'VÅGEN  •  ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })),
        h('h2', {}, 'Bergen harbour'), h('em', {}, seasons[season] + '  ·  ' + status()),
        h('div.gables', { 'aria-hidden': 'true' }, ...Array.from({ length: 8 }, () => h('i'))),
        h('h3', {}, 'Follow the cod'),
        h('p', {}, 'A cod could make the journey south without a scrap of ice. Dried in the wind in Lofoten, it travelled by boat to the warehouses of Bryggen. At the fish market, the catch has other ideas.'),
        h('nav', {}, link('Lofoten', 'norway/nordland/lofoten'), ' → ', link('Bryggen', 'norway/vestland/bergen/bryggen')),
        h('p.keepsake', {}, fish && wharfRead ? '✦  Stockfish pin collected. Look for the golden fish above the stalls.' : 'Read about ' + [!fish && 'the fish market', !wharfRead && 'Bryggen'].filter(Boolean).join(' and ') + ' to earn a stockfish pin.'),
        ...stamps.length ? [h('ul.harbour-stamps', {}, ...stamps)] : [],
        h('h3', {}, 'My harbour notes'), note, saved)
      diary.showModal()
    }
    const label = h('button', { onclick: open, 'aria-label': 'Open harbour journal' }, 'Harbour journal')
    let close = false
    const focus = h('button', { onclick: () => {
      close = !close
      v.view(close ? new T.Vector3(2.5, 0.9, 0.1) : undefined)
      focus.textContent = close ? 'City view' : 'Quayside'
    } }, 'Quayside')
    return h('div.bergen-weather', {}, time, weather, focus, label, diary)
  })

  // A single moving curtain of snow, petals or leaves. Keep it out of picking.
  const material = new T.MeshBasicMaterial({ transparent: true, depthWrite: false })
  const flakes = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), material, 310)
  flakes.userData.ghost = true
  flakes.frustumCulled = false
  flakes.count = 0
  root.add(flakes)
  // Bulbs over the four counters follow the same dusk as the street lamps.
  const bulb = kit.glow('#ffbc54', '#fff6cd', 2)
  for (const x of [0.35, 1.35]) for (const z of [-1.8, -0.75]) {
    for (const dx of [-0.26, 0, 0.26]) {
      kit.rod(market, '#4e443c', [x+dx, 1.02, z+0.29], [x+dx, 0.92, z+0.29], 0.009)
      kit.ball(market, bulb, 0.044, x+dx, 0.91, z+0.29)
    }
  }
  const matrix = new T.Matrix4(), source = new T.Vector3()
  const rainbow = kit.live(wharf, 0, 0.5, -5)
  rainbow.userData.ghost = true
  rainbow.name = 'After the rain'
  rainbow.visible = false
  for (const [i, color] of ['#ea8173', '#f6ba54', '#ffe595', '#8acda5', '#82badd', '#b3a0d6'].entries()) {
    const arc = new T.Mesh(new T.RingGeometry(7 - i * 0.16, 7.16 - i * 0.16, 48, 1, 0, Math.PI),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, opacity: 0, depthWrite: false }))
    arc.userData.keep = true
    rainbow.add(arc)
  }

  // A gilded hanging sign joins the two stories. It follows the book on reset and restore.
  const pin = kit.live(market, 0.85, 1.59, -1.8)
  pin.name = 'Stockfish pin'
  pin.visible = false
  for (const x of [-0.48, 0.48]) kit.rod(pin, '#633c2b', [x,-0.54,0], [x,0.29,0], 0.025)
  kit.box(pin, '#634832', 1.04, 0.055, 0.055, 0, 0.29, 0)
  for (const x of [-0.17,0.17]) kit.rod(pin, '#694521', [x,0.27,0], [x,0.06,0], 0.012)
  kit.ball(pin, '#efb544', 0.31, 0, 0, 0, 0.13, 0.065)
  kit.cone(pin, '#dd8937', 0.14, 0.21, -0.41, 0, 0).rotation.z = -Math.PI / 2
  kit.ball(pin, '#4c3728', 0.028, 0.19, 0.035, 0.05)

  // A porter rolls the morning catch along the clear aisle between the stalls and the quay.
  const porter = kit.person(market, -0.58, 0.31, -1.9, { coat: '#245c69', hat: '#ecaf3c', size: 1.12 })
  const cart = kit.live(porter.g, 0, 0, 0.43)
  kit.box(cart, '#aa6936', 0.34, 0.16, 0.36, 0, 0.22, 0)
  for (const side of [-1,1]) {
    kit.rod(cart, '#72402e', [side*0.12,0.32,-0.29], [side*0.12,0.19,0], 0.014)
    kit.disk(cart, '#473b36', 0.11, 0.035, side*0.18, 0.11, 0).rotation.z = Math.PI/2
  }
  for (const x of [-0.09,0,0.09]) kit.ball(cart, '#afe2ee', 0.042, x, 0.31, 0, 0.045, 0.15)
  porter.armL.rotation.x = porter.armR.rotation.x = -1.5
  // One live cod makes the last part of the delivery on its own.
  const catchOfDay = kit.live(market)
  catchOfDay.name = 'Market delivery'
  catchOfDay.visible = false
  kit.ball(catchOfDay, '#69a4ac', 0.19, 0, 0, 0, 0.077, 0.054)
  kit.ball(catchOfDay, '#d3ebdc', 0.16, 0, -0.021, 0, 0.062, 0.051)
  kit.cut(catchOfDay, '#367488', [[0, 0], [-0.1, 0.08], [-0.1, -0.08]], 0.024, -0.15, 0, 0)
  for (const side of [-1, 1]) kit.ball(catchOfDay, '#192e39', 0.014, 0.125, 0.022, 0.042 * side)
  const splash = new T.Vector3()
  let journey = 0
  world.every((t, dt) => {
    if (!visit) return
    pause = visit.busy()
    const dark = world.night(), cycle = t % 64
    rain = forecast(t, mode, calm)
    snow = mode === 3 || (mode === 0 && season === 3)
    if (pause) rain = 0
    const sky = visit.light
    sky.sky = rain > 0.2 ? (snow ? winter : storm) : seasonalLight[season]
    sky.sun = rain > 0.2 ? '#c6dfed' : sun[season]
    sky.much = (1 - dark) * (0.32 + rain * 0.66)
    sky.dim = 1 - rain * 0.56
    const spring = season === 0, autumn = season === 2
    flakes.count = calm || pause ? 0 : snow && rain ? Math.floor(310 * rain) : (spring || autumn) && !rain ? 52 : 0
    material.color.set(snow && rain ? '#fffafa' : spring ? '#ffced9' : '#dc822d')
    material.opacity = snow && rain ? 0.9 : 0.8
    for (let i = 0; i < flakes.count; i++) {
      const f = (dice(i, 1) + t * (0.1 + dice(i, 4)*0.09)) % 1
      const x = (dice(i, 2)-0.5)*18 + Math.sin(t+i) + f*2
      const z = (dice(i, 3)-0.5)*12
      const size = snow && rain ? 0.049 : 0.073
      flakes.setMatrixAt(i, matrix.makeScale(size, size * (snow && rain ? 1 : 0.52), size).setPosition(x, 8*(1-f), z))
    }
    if (flakes.count) flakes.instanceMatrix.needsUpdate = true
    const glow = !pause && visit.found('rain') && mode === 0 && !snow && !calm ? hold(cycle, 28, 32, 39, 44)*(1-dark) : 0
    rainbow.visible = glow > 0
    if (glow) for (const child of rainbow.children) (child as T.Mesh<T.RingGeometry,T.MeshBasicMaterial>).material.opacity = glow*0.46
    pin.visible = visit.found('fishmarket') && visit.found('bryggen')
    const before = journey % 18
    const jumping = before >= 7 && before < 9
    if (!pause && !calm && (jumping || (dark < 0.5 && rain < 0.45))) journey += dt
    const a = journey % 18
    const deliver = visit.found('fishmarket') && !pause && !calm
    catchOfDay.visible = deliver && a >= 7 && a < 8.3
    if (catchOfDay.visible) {
      const f = (a - 7) / 1.3
      catchOfDay.position.set(-0.58 + 1.93 * f, 0.67 + 6 * f * (1 - f), 1.18 - 1.13 * f)
      catchOfDay.rotation.set(0, 0.53, Math.atan2(6 - 12 * f, 2.23))
    }
    if (deliver && before < 8.3 && a >= 8.3) {
      world.sparks.burst(market.localToWorld(splash.set(1.35, 0.65, 0.05)), {
        n: 9, colors: ['#e6faff', '#88d6ed'], up: 0.9, speed: 0.5, life: 0.42, size: 0.03,
      })
      if (!journal?.open && !document.hidden) sound.hiss({ from: 1600, to: 480, dur: 0.28, vol: 0.07 })
    }
    porter.g.position.z = -1.95 + 2.65 * hold(a, 1, 7, 10, 16)
    porter.g.rotation.y = Math.PI * hold(a, 8, 10, 16, 18)
    porter.legL.rotation.x = 0.42 * Math.sin(journey*10) * (hold(a,1,2,6,7)+hold(a,10,11,15,16))
    porter.legR.rotation.x = -porter.legL.rotation.x
    if (Math.floor(t*2) === last) return
    last = Math.floor(t*2)
    if (journal?.open) return
    if (pause || document.hidden) return
    source.set(-1, 1, 2).applyMatrix4(wharf.matrixWorld)
    const near = Math.min(1, 26 / Math.max(1, source.distanceTo(visit.camera.position)))
    const pan = source.project(visit.camera).x
    if (last % 3 === 0) sound.hiss({ from: 430, to: 240, dur: 2, vol: 0.055*near, pan })
    if (rain && !snow) sound.hiss({ from: 3900, to: 2600, dur: 1.15, vol: 0.09*rain*near, pan: -pan })
    if (last % 37 === 8 && dark < 0.5) sound.glide(1250, 750, { dur: 0.43, vol: 0.024*near, pan })
    if (last % 79 === 23) sound.glide(117, 111, { dur: 1.45, vol: 0.034*near, pan, type: 'triangle' })
  })
  return {
    trade() {
      if (!visit || calm || pause || !visit.found('fishmarket')) return 0
      return hold(journey % 18, 7, 8, 9, 10) * (1 - world.night())
    },
    idle() {
      shades.forEach((u, i) => {
        const k = ramp(rain, i*0.05, 0.52+i*0.05)
        u.visible = k > 0.02
        u.scale.setScalar(Math.max(0.01, k))
      })
      return snow ? 0 : rain
    },
  }
}
