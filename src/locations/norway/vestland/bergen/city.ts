import { clearance, free, pathTo, walkable, type Point } from './pavement'
type Shop = 'market' | 'bakery'
type Goal = Shop | 'home' | 'work' | 'shelter' | 'walk' | 'school'
type Job = 'fisher' | 'student' | 'guide' | 'visitor' | 'clerk' | 'retired'
const profiles: [string, Job, number, Shop, number, number][] = [
  // name, occupation, home door, favourite shop, patience, friend
  ['Liv', 'retired', -3.85, 'market', 17, 4],
  ['Arne', 'guide', -1.25, 'bakery', 9, 2],
  ['Eli', 'visitor', 0.65, 'bakery', 7, 1],
  ['Emil', 'student', 2.58, 'bakery', 6, 7],
  ['Signe', 'clerk', 1.65, 'market', 6, 0],
  ['Jon', 'fisher', 3.59, 'market', 11, 8],
  ['Ada', 'visitor', -0.35, 'market', 13, 2],
  ['Iben', 'student', -1.25, 'bakery', 7, 3],
  ['Odd', 'retired', 0.65, 'market', 22, 5],
  ['Nora', 'clerk', 2.58, 'bakery', 8, 4],
]
export const dayLength = 180
const distance = (p: Resident, [x, z]: Point) => Math.hypot(p.x - x, p.z - z)
function resident([name, job, home, favourite, patience, friend]: typeof profiles[number], id: number) {
  return {
    id, name, job, home, favourite, patience, friend,
    x: home, z: 1.12 + id % 3 * 0.22, facing: 0, stride: 0, moving: false,
    goal: 'walk' as Goal, path: [] as Point[], wait: 0, hunger: 0.35, social: 0,
    avoid: 0, lastChat: -30, talking: -1, meal: null as Shop | null, eating: 0,
    reserved: null as Point | null, blocked: 0, inside: false, worked: false, visits: 0, served: 0,
  }
}
export type Resident = ReturnType<typeof resident>
function route(p: Resident, goal: Goal, point: Point) {
  p.reserved = null
  p.path = pathTo(p, point)
  p.goal = goal
  p.wait = p.blocked = 0
  p.inside = false
}

export class BergenDay {
  people = profiles.map(resident)
  queues: Record<Shop, Resident[]> = { market: [], bakery: [] }
  stock = { market: 1, bakery: 3 }
  events: string[] = []
  time = 0
  voyage = 48
  lastLanding = -100
  parade = 0
  outing = 0
  private nextBoat: number
  private bake = 12
  private service = { market: 0, bakery: 0 }
  private showers: Point[] = []
  constructor(private random = Math.random, delay = random() * 10) {
    this.nextBoat = delay
    this.weather()
    for (const p of this.people) {
      p.hunger = p.id === 3 || p.id === 4 || p.id === 8 ? 0.95 : 0.2 + random() * 0.45
      p.social = random()
    }
    this.people[7].z = 1.67
    this.people[1].z = 1.08
    this.people[3].x = 8.25
    this.people[3].z = 2.78
    this.people[5].x = 4.96
    this.people[5].z = 2.54
    this.people[8].x = 3.99
    this.people[9].x = 7.2
    this.people[9].z = 4.05
    for (const p of this.people) {
      const [point] = pathTo(p, [p.x, p.z])
      p.x = point[0]; p.z = point[1]
    }
  }
  private weather() {
    this.parade = 87 + this.random() * 25
    this.outing = 37 + this.random() * 65
    this.showers = [22, 81, 124].map(t => [t + this.random() * 14, 9 + this.random() * 13])
  }
  get daylight() { return this.time % dayLength }
  get hour() { return (6 + this.daylight / 10) % 24 }
  get clock() {
    const minutes = Math.floor(this.hour * 60)
    return [Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, '0')).join('.')
  }
  get rain() {
    for (const [start, length] of this.showers) {
      const t = this.daylight - start
      if (t >= 0 && t <= length) return Math.min(1, t / 3, (length - t) / 3)
    }
    return 0
  }
  open(shop: Shop) { return this.hour < (shop === 'market' ? 17 : 19) }
  private log(message: string) {
    this.events.unshift(this.clock + '  ' + message)
    this.events.length = Math.min(7, this.events.length)
  }
  private choose(p: Resident) {
    const late = this.hour >= 20 + (p.id % 4) * 0.48
    if (late) return route(p, 'home', [p.home, 1])
    if (p.job === 'student' && this.hour >= 8 && this.hour < 14)
      return route(p, 'school', [-0.35, 1])
    if (p.job === 'fisher' && this.voyage < 28 && !p.worked)
      return route(p, 'work', [4.96, 2.43])
    if (p.hunger >= 0.64 && this.open('bakery')) {
      const score = (s: Shop) => !this.open(s) ? -10 :
        (p.favourite === s ? 2 : 0) + (this.stock[s] ? 1 : 0) - this.queues[s].length * 0.58 -
        (s === 'market' && p.avoid > this.time ? 5 : 0) + this.random() * 0.6
      const shop = score('market') > score('bakery') ? 'market' : 'bakery'
      return route(p, shop, shop === 'market' ? [5.8, 4.1] : [9.5, 1.7])
    }
    if (this.rain > 0.45 && p.x < 4.5) return route(p, 'shelter', [p.home, 1])
    if (p.job === 'clerk' && !p.worked && this.hour < 16)
      return route(p, 'work', [p.id === 4 ? 5.23 : 6.55, 4.67])
    const friend = this.people[p.friend]
    if (p.social > 0.65 && !friend.inside && friend.goal === 'walk') {
      const [x, z] = friend.path.at(-1) ?? [friend.x, friend.z]
      if (x < 4) return route(p, 'walk', [x + (x < 0 ? 0.42 : -0.42), z])
    }
    const locations: Point[] = [[-1.16, 1.56], [0.22, 1.17], [2.12, 1.54], [3.68, 1.15], [7.91, 3.1], [11, 2.29]]
    const choices = locations.filter(pt => distance(p, pt) > 1.1 &&
      (this.hour < 18 || pt[0] < 4) && (p.job !== 'guide' || pt[0] < 4))
    const [x, z] = choices[Math.floor(this.random() * choices.length)]
    route(p, 'walk', [x + this.random() * 0.38, z])
  }
  private serve(shop: Shop, dt: number) {
    const queue = this.queues[shop]
    this.service[shop] = Math.max(0, this.service[shop] - dt)
    for (const p of [...queue]) {
      p.wait += dt
      const index = queue.indexOf(p)
      const position: Point = shop === 'market' ? [5.8 + index * 0.4, 4.1] : [9.5, 1.7 + index * 0.4]
      if (distance(p, position) > 0.26 && !p.path.length) p.path = pathTo(p, position)
      if (!this.open(shop) || p.wait > p.patience) {
        queue.splice(index, 1)
        p.avoid = this.time + 34
        this.log(p.name + (shop === 'market' && this.open('bakery') ? ' left the fish queue for the bakery.' : ' left the queue.'))
        if (shop === 'market' && this.open('bakery')) route(p, 'bakery', [9.5, 1.7])
        else { p.hunger = 0.36; this.choose(p) }
      } else if (!index && !p.path.length && this.stock[shop] && !this.service[shop]) {
        queue.shift()
        this.stock[shop]--
        this.service[shop] = 2.6
        p.served++
        p.meal = shop
        p.eating = 5
        p.hunger = 0
        this.log(p.name + (shop === 'market' ? ' bought fresh fish.' : ' picked up a skillingsbolle.'))
        route(p, 'walk', shop === 'market' ? [6.76, 4.63] : [11 + this.random() * 0.45, 2.32])
      }
    }
  }
  step(dt: number) {
    const before = this.daylight
    this.time += dt
    if (this.daylight < before) {
      this.weather()
      this.nextBoat = this.time + this.random() * 13
      for (const p of this.people) { p.worked = false; p.wait = 0 }
      this.log('A new morning on Vågen.')
    }
    if (this.time >= this.nextBoat && this.open('market') && this.stock.market < 2 && this.voyage >= 48) {
      this.voyage = 0
      this.people[5].worked = false
      this.log('The fishing boat is heading in.')
    }
    const was = this.voyage
    this.voyage = Math.min(48, was + dt)
    for (const landing of [18.05, 19.35]) if (was < landing && this.voyage >= landing) {
      this.stock.market++
      this.lastLanding = this.time
      this.nextBoat = this.time + 32 + this.random() * 20
      this.log('Fresh cod landed at Fisketorget.')
    }
    if (this.open('bakery') && this.stock.bakery <= 2 && (this.bake -= dt) <= 0) {
      this.stock.bakery += 4
      this.bake = 12 + this.random() * 10
      this.log('Four warm buns came out of the oven.')
    }
    for (const p of this.people) {
      p.moving = false
      if (p.inside && (p.goal === 'home' ? this.hour >= 19 || this.hour < 6 + p.id * 0.08 : this.hour < 14)) continue
      if (p.inside && (!free(p.x, p.z, p, this.people) ||
        this.people.some(q => q.reserved && distance(p, q.reserved) < clearance))) continue
      if (p.inside) {
        p.inside = false
        p.wait = 0
        if (p.goal === 'school') this.log(p.name + ' is out of school.')
      }
      p.hunger += dt * (p.job === 'student' ? 0.022 : 0.013)
      p.social += dt * 0.034
      const queued = this.queues.market.includes(p) || this.queues.bakery.includes(p)
      if (p.goal === 'walk' && !p.meal && p.talking < 0 && !p.path.length) {
        if (this.hour >= 20 + p.id % 4 * 0.48) this.choose(p)
        else if (p.job === 'student' && this.hour >= 8 && this.hour < 14) this.choose(p)
        else if (p.job === 'fisher' && this.voyage < 10 && !p.worked) this.choose(p)
        else if (this.rain > 0.55 && p.x < 4.45 && p.hunger < 0.64) this.choose(p)
      }
      if (p.talking >= 0) {
        if ((p.wait -= dt) > 0) continue
        p.talking = -1
      }
      if (p.path.length) {
        const [x, z] = p.path[0], dx = x - p.x, dz = z - p.z
        const length = Math.hypot(dx, dz)
        const move = Math.min(length, dt * (0.66 + 0.055 * (p.id % 5) + this.rain * 0.32))
        if (length) {
          const a = p.x + dx * move / length, b = p.z + dz * move / length
          if (!walkable(a, b) || !free(a, b, p, this.people) ||
              (!p.reserved && (!free(x, z, p, this.people) ||
                this.people.some(q => q.reserved === p.path[0])))) {
            p.blocked += dt
            if (p.blocked > 0.32 + p.id * 0.019) {
              const target = p.path[p.path.length - 1]
              const detour = pathTo(p, target, this.people)
              const end = detour[detour.length - 1]
              if (Math.hypot(end[0] - target[0], end[1] - target[1]) <= 0.51) p.path = detour
              else {
                // Yield into a passing space, keeping the original destination.
                const angle = this.random() * Math.PI * 2 + p.id + this.time
                const aside = pathTo(p, [p.x + Math.cos(angle) * 0.86, p.z - Math.sin(angle) * 0.86], this.people)
                const stop = aside[aside.length - 1]
                p.path = [...aside, ...pathTo({ ...p, x: stop[0], z: stop[1] }, target)]
              }
              p.reserved = null
              p.blocked = 0
            }
            continue
          }
          p.blocked = 0
          p.reserved = p.path[0]
          p.x = a
          p.z = b
          p.stride += move * 15
          p.facing = Math.atan2(dx, dz)
          p.moving = true
        }
        if (move >= length) { p.x = x; p.z = z; p.reserved = null; p.path.shift() }
        if (p.path.length || queued) continue
        p.visits++
        if (p.goal === 'market' || p.goal === 'bakery') {
          this.queues[p.goal].push(p)
          p.facing = Math.PI
          continue
        }
        if (p.goal === 'home' || p.goal === 'school') { p.inside = true; continue }
        p.wait = p.goal === 'work' ? 13 + this.random() * 9 : 2 + this.random() * 5
        if (p.goal === 'work') p.worked = true
        p.facing = p.goal === 'shelter' ? 0 : this.random() - 0.5
      }
      if (queued) continue
      if (p.meal && (p.eating -= dt) <= 0) p.meal = null
      if (!p.meal && (p.wait -= dt) <= 0) this.choose(p)
    }
    for (const p of this.people) {
      const q = this.people[p.friend]
      if (p.inside || q.inside || p.goal !== 'walk' || q.goal !== 'walk' ||
        p.talking >= 0 || q.talking >= 0 || Math.min(p.social, q.social) < 0.58 ||
        distance(p, [q.x, q.z]) > 0.68) continue
      this.log(p.name + ' stopped to talk to ' + q.name + '.')
      for (const [a, b] of [[p, q], [q, p]]) {
        a.social = 0
        a.talking = b.id
        a.lastChat = this.time
        a.wait = 3.4
        a.facing = Math.atan2(b.x - a.x, b.z - a.z)
        if (a.meal && b.hunger > 0.4) {
          b.hunger = 0
          b.meal = a.meal
          b.eating = a.eating = 3
          this.log(a.name + ' shared lunch with ' + b.name + '.')
        }
      }
    }
    this.serve('market', dt)
    this.serve('bakery', dt)
  }
}
