import type { Country } from './language'
import type { World3D } from '@/engine/world'
import type { Outside } from '@/engine/surroundings'

export type Difficulty = 'easy' | 'medium' | 'hidden'

export interface SecretInfo {
  /** Shown in the logbook once found. */
  name: string
  /** One emoji, for the stamp. */
  icon: string
  difficulty: Difficulty
  /** Shown before it is found. Tease, don't tell. */
  clue: string
  /** The true thing that makes this place special. One to three sentences, for somebody who has never been here. */
  fact: string
  /** Optional, behind "Read more": the background. Blank lines make paragraphs. */
  more?: string
  /** Where to read more. */
  source?: string
}

/** A big thing people will wonder about: a building, a mountain, a street. Not hidden, just waiting to be asked. */
export interface SightInfo {
  name: string
  icon: string
  fact: string
  more?: string
  source?: string
  /** Where it stands in the scene: [x, z, height of its top]. The scene can use `sight(id, object)` instead, for things that move. Leave it out and the marker stands on the object of its `act()`. */
  at?: [x: number, z: number, top: number]
  /** The same, by latitude and longitude, on maps that can `locate`. */
  coords?: [lat: number, lon: number]
  /** Width and depth of the area that answers to a tap. */
  size?: [w: number, d: number]
  /** For a country whose signs show a drawing of the sight itself: white shapes for its sign, as an SVG path 24 by 24. Without it the sign has the symbol of the country. */
  sign?: string
}

/** Something that only comes when everything is found, such as a flag on a pole that was bare until then. It is no part of what there is to find, so it does not count. */
export interface Reward extends SightInfo {
  /** What a tap says before that. */
  wait: string
}

/** A person, a food, a word: something a text mentions and a visitor may not know.
 *  Write `[Edvard Munch](munch)` in any text here or further down the tree, and it can be tapped. */
export interface Topic {
  name: string
  /** A short line under the name: "Painter, 1863–1944". */
  when?: string
  text: string
  source?: string
  /** Where it is. The slip then has a small map with it (ui/whereabouts.ts), for anything from the north of Germany to the North Cape. Not for what is inside a town: the map shows no streets. */
  coords?: [lat: number, lon: number]
  /** How many kilometres that map shows from side to side, 110 if left out. It gets wider by itself until the reader is on it too. */
  across?: number
  /** A sea, a region, a river: its name is written at `coords`, without a dot. */
  area?: boolean
}

export interface LocationInfo<K extends string = string> {
  name: string
  /** What a country in the European Union calls itself on the blue sign at its border, among the stars. A new line for every line. */
  border?: string
  /** The world and the continents are only for finding the way: nothing to find, no stamp, no show. */
  kind: 'world' | 'continent' | 'country' | 'city' | 'area'
  /** For a country or a continent: the folder of the map it is on. Addresses and saved finds start at the country, so those folders do not lie inside each other. */
  within?: string
  /** Of a country: its ISO code. Signs, stamps and the logbook show what it calls itself (countries.json), and `name` when pointed at. */
  code?: Country
  /** What else the texts call it, when that is not in its name: the town a page about a region is about, or an English name. All of them can be tapped in the stories of other places. */
  also?: string[]
  tagline: string
  /** Real position. The parent map uses it when it knows how (see `locate` in a scene). */
  coords?: [lat: number, lon: number]
  /** Position on the parent's diorama, in scene units (`y` if the ground there is raised). Needed when the parent cannot `locate`. */
  pin?: [x: number, z: number, y?: number]
  secrets: Record<K, SecretInfo>
  sights?: Record<string, SightInfo>
  /** They need an `act()`, as sights do. The scene asks `won()` whether it is time. */
  rewards?: Record<string, Reward>
  topics?: Record<string, Topic>
  /** Where this used to be, so that people keep what they found and old links go on working. 'norway/bergen' is the whole folder, with everything in it. 'norway/oslo#tiger' is one find that came from another place. */
  was?: string[]
}

export interface View {
  /** Degrees. 0 looks north, positive turns the camera to the east side. */
  yaw?: number
  /** Degrees above the horizon. */
  pitch?: number
  distance?: number
  /** The point the camera circles. */
  target?: [x: number, y: number, z: number]
}

export interface SceneDef<K extends string = string> {
  /** Where the camera starts. `portrait` overrides it on upright phones. */
  view?: View & { portrait?: View }
  /** Where north is, for the compass: degrees clockwise from -z, seen from above. Leave it out if north is -z. */
  north?: number
  /** Sky colours, zenith then horizon. */
  sky?: { day?: [string, string]; night?: [string, string] }
  /** This is no island but a ball with this radius, around [0, 0, 0] (see engine/globe.ts). The camera can go all the way around. */
  globe?: number
  /** Grey land around the island, that goes on where the scene ends. The least it takes is `{}`; the rest is in engine/surroundings.ts. */
  outside?: Outside
  build(world: World3D<K>): void
}

/** A location's facts and secrets. Loaded for every place up front, except the long texts (see scripts/split-texts.mjs), so keep it plain data. */
export const defineLocation = <const K extends string>(info: LocationInfo<K>) => info

/** A location's diorama. Loaded only when somebody visits. The first argument types the secret ids. */
export const defineScene = <K extends string>(_place: LocationInfo<K>, scene: SceneDef<K>) => scene

/** What a place writes on: the buttons, the cards and its pages in the logbook. It counts for everything inside the place too. The stamp and the postmark are the same everywhere. */
export interface Design {
  /** What the pattern and the buttons are, and why. At the bottom of the page of a place where everything is found, and of the places inside that share the design. */
  about: string
  /** The pattern along the top of a card, as a CSS picture 72 high that repeats sideways (see ui/patterns.ts). */
  band: string
  /** How much of its height the band gets. 1 if left out. */
  tall?: number
  /** Any CSS background. Texts are dark, so keep it light. */
  paper: string
  /** The colour of the titles. */
  pen: string
  /** Links and buttons. */
  accent: string
  /** What is behind the picture on the stamp of a sight. */
  stamp: string
  /** What is in the frame of a secret that is not found yet, instead of a question mark: something of this place that is still empty, shut or unpainted. Drawn with a pencil: shapes for an SVG of 48 by 48, without colours. */
  blank?: string
  /** The font of the titles, one of those in ui/fonts.css, with its weight and its size on a card. */
  face?: string
  weight?: number
  size?: string
  /** The two halves of the compass needle. */
  north?: string
  south?: string
  /** The buttons: `& .round` for the four small ones, `& .book` for the logbook. */
  css?: string
}
/** Made the first time somebody comes by, so it may draw as much as it likes. */
export const defineDesign = (design: () => Design) => design
