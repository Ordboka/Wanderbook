import * as T from 'three'
import { hold, ramp } from '@/engine/ease'
import type { Visit, World3D } from '@/engine/world'
import { h } from '@/ui/dom'
import { BergenDay } from './city'
import './harbour.css'

function read(key: string) {
  try { return localStorage.getItem('bergen.' + key) ?? '' } catch { return '' }
}
function save(key: string, value: string) {
  try { localStorage.setItem('bergen.' + key, value); return true } catch { return false }
}

export function harbour(world: World3D, wharf: T.Group, market: T.Group, shades: T.Group[]) {
  const { kit, sound } = world
  const city = new BergenDay()
  let bulletin: HTMLElement | undefined, minute = -1, cleared = -100
  const stock = (shop: 'market' | 'bakery') => city.open(shop)
    ? String(city.stock[shop]) + (city.queues[shop].length ? ' (' + city.queues[shop].length + ' waiting)' : '')
    : 'closed'
  let visit: Visit | undefined, calm = false, pause = false, rain = 0, clock = 0
  const status = () => rain > 0.25 ? 'Rain on the wharf' : world.night() > 0.5 ? 'Harbour lights' : 'Clear over Vågen'
  const storm: [string, string] = ['#344b68', '#adc0c6']
  const dusk: [string, string] = ['#292e57', '#ef926d']
  let journal: HTMLDialogElement | undefined

  world.panel(v => {
    visit = v
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches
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
      const stamps = [['rain','Caught in the rain'], ['fishmarket','Fish market'], ['bryggen','Bryggen'], ['skilling','Fresh buns'], ['goats','Mountain goats'], ['buekorps','The drum corps'], ['funicular','Fløibanen']].flatMap(([id, name]) => {
        const date = v.when(id)
        return date ? [h('li', {}, name, h('time', {}, date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })))] : []
      })
      diary.replaceChildren(
        h('button.close-journal', { 'aria-label': 'Close journal', onclick: () => diary.close() }, '×'),
        h('small', {}, 'VÅGEN  •  ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })),
        h('h2', {}, 'Bergen harbour'), h('em', {}, status()),
        h('div.gables', { 'aria-hidden': 'true' }, ...Array.from({ length: 8 }, () => h('i'))),
        h('h3', {}, 'Around town · ' + city.clock),
        h('p', {}, 'Fish market · ' + stock('market') + '   /   Bakery · ' + stock('bakery')),
        h('ul.city-news', {}, ...city.events.map(line => h('li', {}, line))),
        h('details', {}, h('summary', {}, 'Where is everyone?'),
          ...city.people.map(p => h('button.resident', { onclick: () => {
            diary.close()
            current = 'Quayside'
            quay.textContent = 'City view'
            shop.textContent = 'Bakery'
            v.view(wharf.localToWorld(new T.Vector3(p.x, p.x > 8 ? 1.15 : 0.68, p.z)), 7.8, 39)
          } }, p.name + ' · ' + p.job + ' · ' + (p.inside ? 'inside at ' + p.goal :
            p.talking >= 0 ? 'with ' + city.people[p.talking].name :
            p.meal ? 'having lunch' : (p.moving ? 'heading to ' : '') + p.goal)))),
        h('h3', {}, 'Follow the cod'),
        h('p', {}, 'A cod could make the journey south without a scrap of ice. Dried in the wind in Lofoten, it travelled by boat to the warehouses of Bryggen. At the fish market, the catch has other ideas.'),
        h('nav', {}, link('Lofoten', 'norway/nordland/lofoten'), ' → ', link('Bryggen', 'norway/vestland/bergen/bryggen')),
        h('p.keepsake', {}, fish && wharfRead ? '✦  Stockfish pin collected. Look for the golden fish above the stalls.' : 'Read about ' + [!fish && 'the fish market', !wharfRead && 'Bryggen'].filter(Boolean).join(' and ') + ' to earn a stockfish pin.'),
        ...stamps.length ? [h('ul.harbour-stamps', {}, ...stamps)] : [],
        h('h3', {}, 'My harbour notes'), note, saved)
      diary.showModal()
    }
    const label = h('button', { onclick: open, 'aria-label': 'Open harbour journal' }, 'Journal')
    let current = ''
    const view = (name: string, at: T.Vector3, distance: number, pitch = 27) => h('button', { onclick: () => {
      current = current === name ? '' : name
      v.view(current ? at : undefined, distance, pitch)
      quay.textContent = current === 'Quayside' ? 'City view' : 'Quayside'
      shop.textContent = current === 'Bakery' ? 'City view' : 'Bakery'
    } }, name)
    const quay = view('Quayside', new T.Vector3(2.1, 0.95, -1.37), 10.8)
    const shop = view('Bakery', new T.Vector3(8.35, 1.18, 4.65), 7.2, 45)
    bulletin = h('small.bergen-clock')
    return h('div.bergen-links', {}, quay, shop, label, bulletin, diary)
  })

  // Bulbs over the four counters follow the same dusk as the street lamps.
  const bulb = kit.glow('#ffbc54', '#fff6cd', 2)
  for (const x of [0.75, 1.63]) for (const z of [-1.8, -0.75]) {
    for (const dx of [-0.26, 0, 0.26]) {
      kit.rod(market, '#4e443c', [x+dx, 1.02, z+0.29], [x+dx, 0.92, z+0.29], 0.009)
      kit.ball(market, bulb, 0.044, x+dx, 0.91, z+0.29)
    }
  }
  const source = new T.Vector3()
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
  const porter = kit.person(market, -0.73, 0.31, -1.9, { coat: '#245c69', hat: '#ecaf3c', size: 1.12 })
  const cart = kit.live(porter.g, 0, 0, 0.43)
  kit.box(cart, '#aa6936', 0.34, 0.16, 0.36, 0, 0.22, 0)
  for (const side of [-1,1]) {
    kit.rod(cart, '#72402e', [side*0.12,0.32,-0.29], [side*0.12,0.19,0], 0.014)
    kit.disk(cart, '#473b36', 0.11, 0.035, side*0.18, 0.11, 0).rotation.z = Math.PI/2
  }

  porter.armL.rotation.x = porter.armR.rotation.x = -1.5
  // Follow the same three fish from the deck to the quay.
  const catchOfDay = ['#69a4ac', '#7392bc', '#e28a51'].map((color, i) => {
    const fish = kit.live(market)
    fish.name = ['Market delivery', 'Blue cod', 'The runaway'][i]
    fish.visible = false
    kit.ball(fish, color, 0.14, 0, 0, 0, 0.063, 0.044)
    kit.ball(fish, '#d3ebdc', 0.115, 0, -0.021, 0, 0.046, 0.04)
    kit.cut(fish, color, [[0, 0], [-0.075, 0.065], [-0.075, -0.065]], 0.024, -0.11, 0, 0)
    for (const side of [-1, 1]) kit.ball(fish, '#192e39', 0.013, 0.09, 0.02, 0.036 * side)
    return fish
  })
  const splash = new T.Vector3()
  // The boat approaches bow first, backs away from the quay and turns in open water.
  const boat = kit.boat(market, -9, 1, { len: 1.34, color: '#225966', cabin: '#f5e7c2' })
  boat.name = 'Morning catch'
  boat.visible = false
  const crate = kit.live(market)
  kit.box(crate, '#aa6936', 0.41, 0.04, 0.36)
  for (const side of [-1, 1]) {
    kit.box(crate, '#cf914d', 0.41, 0.09, 0.02, 0, 0.05, side * 0.17)
    kit.box(crate, '#945b34', 0.02, 0.09, 0.36, side * 0.2, 0.05, 0)
  }
  crate.visible = false
  const active = (id: string) => !!visit && !calm && world.night() < 0.5 && visit.found(id)
  const cue = (where: T.Object3D, play: (pan: number, volume: number) => void) => {
    if (!visit || pause || calm || document.hidden || journal?.open) return
    where.getWorldPosition(source)
    const near = Math.min(1, 24 / Math.max(1, source.distanceTo(visit.camera.position)))
    play(source.project(visit.camera).x, near)
  }
  let journey = 48
  world.every((_, dt) => {
    if (!visit) return
    pause = visit.busy() || !!journal?.open
    const dark = world.night()
    if (!pause && !calm && dark < 0.5) {
      city.step(dt)
      clock = city.time
    }
    if (bulletin && minute !== Math.floor(clock * 6)) {
      minute = Math.floor(clock * 6)
      bulletin.textContent = city.clock + '  ·  Fish ' + stock('market') + '  ·  Buns ' + stock('bakery')
    }
    if (rain && !city.rain) cleared = clock
    rain = city.rain
    const sky = visit.light
    const evening = hold(city.daylight, 115, 156, 170, 180)
    sky.sky = evening > rain ? dusk : storm
    sky.sun = evening > rain ? '#ffba87' : '#c6dfed'
    sky.much = (1 - dark) * Math.max(evening, rain)
    sky.dim = evening > rain ? 0.14 : 0.46
    const glow = active('rain') ? hold(clock - cleared, 0, 2, 6, 9)*(1-dark) : 0
    rainbow.visible = glow > 0
    if (glow) for (const child of rainbow.children) (child as T.Mesh<T.RingGeometry,T.MeshBasicMaterial>).material.opacity = glow*0.46
    pin.visible = visit.found('fishmarket') && visit.found('bryggen')
    const before = journey
    const phase = journey = city.voyage
    const deliver = !pause && !calm && dark < 0.5
    boat.visible = true
    const approach = hold(phase, 0, 9, 32, 43)
    boat.position.set(-9 + 7.23 * approach, 0.025 * Math.sin(clock * 2), 3.65 - 4.48 * approach)
    boat.rotation.y = 0.55 + Math.PI * hold(phase, 33, 36, 44, 47)
    if (deliver && before < 8 && phase >= 8) cue(boat, (pan, v) => sound.glide(130, 116, { pan, vol: 0.042*v, dur: 0.8, type: 'triangle' }))
    const hand = hold(phase, 9, 10.8, 29, 31)
    const roll = hold(phase, 11, 17, 22, 28)
    const lift = Math.sin(hand * Math.PI)
    porter.g.position.z = -1.18 + 1.88 * roll
    porter.legL.rotation.x = 0.48 * Math.sin(journey * 10) * 4 * roll * (1 - roll)
    porter.legR.rotation.x = -porter.legL.rotation.x
    porter.head.rotation.y = -1.2 * lift + 1.1 * hold(phase, 17, 18, 19, 20) - 1.4 * hold(phase, 20, 21, 22, 23)
    porter.armL.rotation.x = -1.5 - lift
    porter.armR.rotation.x = -1.5 - hold(phase, 19.8, 20.2, 21, 22)
    crate.visible = boat.visible
    const bowX = boat.position.x + 0.42 * Math.cos(boat.rotation.y)
    const bowZ = boat.position.z - 0.42 * Math.sin(boat.rotation.y)
    crate.position.set(bowX + (-0.73 - bowX) * hand,
      (boat.position.y + 0.16) * (1 - hand) + 0.63 * hand + lift * 0.46,
      bowZ + (porter.g.position.z + 0.43 - bowZ) * hand)
    crate.rotation.y = boat.rotation.y * (1 - hand)

    catchOfDay.forEach((fish, i) => {
      const escape = i === 2
      const launch = [17, 18.1, 19.85][i], land = launch + [1.05, 1.25, 1.45][i]
      const f = Math.max(0, Math.min(1, (phase - launch) / (land - launch)))
      const z = (i - 1) * 0.105
      const endX = escape ? -2.45 : 1.35, endZ = escape ? 1.48 : 0.05 + z
      const height = escape ? 1.15 : 1.45 - i * 0.48
      fish.position.set(0, 0.09, z).applyQuaternion(crate.quaternion).add(crate.position)
      fish.position.x = f === 1 ? endX : fish.position.x + (endX - fish.position.x) * f
      fish.position.z += (endZ - fish.position.z) * f
      fish.position.y += ((escape ? -0.15 : 0.51) - fish.position.y) * f + 4 * height * f * (1 - f)
      // The last one turns while the porter is watching the tub.
      const turn = escape ? Math.PI * ramp(phase, 18.7, 19.8) : 0.51 * ramp(phase, launch - 0.4, launch)
      fish.rotation.set(0, crate.rotation.y + turn, f > 0 && f < 1 ? Math.atan2(4 * height * (1 - 2 * f), 2) : 0.18 * Math.sin(phase * 16))
      // Reload from the hold offshore, one at a time.
      const reload = ramp(phase, 45 + i * 0.6, 46 + i * 0.6)
      if (reload) fish.position.set(0, 0.09 - 0.42 * (1 - reload), z).applyQuaternion(crate.quaternion).add(crate.position)
      fish.visible = boat.visible && (phase < land || reload > 0)
      if (deliver && before < land && phase >= land) {
        world.sparks.burst(market.localToWorld(splash.set(endX, escape ? 0 : 0.65, endZ)), {
          n: escape ? 19 : 8, colors: ['#e6faff', '#88d6ed'], up: escape ? 1.4 : 0.9, speed: 0.5, life: 0.42, size: 0.03,
        })
        cue(fish, (pan, v) => sound.hiss({ from: 1800 - 250 * i, to: 480, dur: 0.28, vol: 0.07 * v, pan }))
      }
    })
    if (deliver && rain > 0.25 && Math.floor(clock) !== Math.floor(clock - dt))
      cue(wharf, (pan, v) => sound.hiss({ from: 3900, to: 2600, dur: 1.45, vol: 0.07*rain*v, pan }))
  })
  return {
    city, cue,
    time: () => clock,
    wet: () => rain,
    active,
    awake: () => !!visit && !calm && world.night() < 0.5,
    idle() {
      shades.forEach((u, i) => {
        const k = visit?.found('rain') ? 0.78 * ramp(rain, i*0.035, 0.52+i*0.04) : 0
        u.visible = k > 0.02
        u.scale.setScalar(Math.max(0.01, k))
      })
      return rain
    },
  }
}
