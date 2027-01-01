import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Göteborg',
  kind: 'city',
  tagline: 'Trams, rain and terrible puns. The city was drawn by Dutchmen, pointed at by a king and finished by people who like a laugh.',
  coords: [57.645, 12.04],
  sights: {
    gotheborg: {
      name: 'The ship that nearly came home',
      icon: '⛵',
      fact: 'The Götheborg sailed to China for tea, silk and porcelain. In September 1745, after two and a half years away, she hit a rock and sank almost in sight of the harbour. The rock was well known, and an experienced pilot was on board.',
      more: `She belonged to the [Swedish East India Company](eastindia), which had its seat in this city and made many people in it very rich. The day was fair and clear and the wind was right. Nobody has ever been able to explain it.

Everybody on board was saved. About a third of the cargo was brought up, and tea that has been in the sea was not what anybody had ordered. But porcelain does not mind water, and what they got was sold so well that the voyage still made a profit.

Divers went back in the 1980s, and found nine tonnes of broken porcelain and nearly four hundred kilos that was whole. Then people in Göteborg had an idea that cost rather more: they built her again, in oak, with old tools. The new Götheborg went into the water in 2003 and sailed to China and back. She has passed the rock many times since then. So far, so good.`,
      source: 'https://www.vrak.se/en/explore/dive-deep-among-the-wrecks/1700-talet/1745-gotheborg',
    },
    liseberg: {
      name: 'Liseberg, and the loudest wood in town',
      icon: '🎢',
      at: [-7.55, -10.55, 1.05],
      fact: 'Liseberg is one of the biggest amusement parks in the Nordic countries, in the middle of the city since 1923. Balder is its roller coaster of wood: over a kilometre of track, 36 metres high, 90 km/h, and a first drop that is nearly straight down.',
      more: `The city turned 300 and gave itself a great exhibition, with a park for fun beside it. The exhibition closed in the autumn. The fun did not.

Balder opened in 2003. On the way over the hills you are lighter than nothing: again and again the train goes down faster than you would fall, and you leave your seat as far as the bar allows. The physicists at the university have written about it with great warmth, and with formulas.

The neighbours could hear exactly how well it worked. The next year parts of the track got a tunnel, to keep the screams in.

The park’s own animal is a green rabbit with a pink vest. For the record, it was green before it went on the ride.`,
      source: 'https://en.wikipedia.org/wiki/Balder_(roller_coaster)',
    },
    haga: {
      name: 'A floor that does not count',
      icon: '🏠',
      fact: 'In Haga stand houses that you find almost nowhere else: a ground floor of stone, and two of wood on top. For fear of fire the law allowed only two floors of wood. So in the 1870s somebody put a stone house underneath, and that was legal.',
      more: `The city was growing fast, and its workers needed homes that they could pay for. Wood was cheap, but it burns. The governor, whose title is landshövding, spoke up for this neat way round the rule, and in 1875 it was approved. The houses have been called landshövdingehus ever since, governor’s houses, although no governor would have dreamt of living in one.

Whole districts were built like that, around big green courtyards. In the 1960s most of Haga was to be torn down. The people who lived there and their friends said no, loudly and for a long time, and part of it was saved.

Today Haga is known for something else that is built in layers. The cinnamon buns here, Hagabullar, are as big as a plate. A child can hide its whole face behind one, and most of them try.`,
      source: 'https://goteborgsstadsmuseum.se/en/landshovdingehus-150-years/',
    },
    feskekorka: {
      name: 'Feskekôrka, the fish church',
      icon: '🐟',
      fact: 'This is a fish market. It was built in 1874 by the moat, and because it has a steep roof, pointed windows and no pillars it looks like a church. So everybody calls it Feskekôrka, which is “fish church” in the local dialect.',
      more: `The city wanted somewhere clean and dry to sell fish. The architect, Victor von Gegerfelt, had looked at Norwegian stave churches and at Gothic churches of stone, and saw how to roof a big hall without a single pillar in the way. The fishmongers got what they needed. They also got the finest building any cod has ever been sold in.

The nickname came soon after. Now it is the one on the maps.

Nobody had ever been married there, or christened, or preached at, unless you count people who complained about the price. But in October 1970 a couple did get married in it, among the fish. It is not known if anybody threw rice, or only served it.`,
      source: 'https://sv.wikipedia.org/wiki/Feskek%C3%B4rka',
    },
    poseidon: {
      name: 'Poseidon and his fish',
      icon: '🔱',
      at: [-4.1, -9.15, 1.35],
      fact: 'The god of the sea stands at the top of Avenyn, seven metres of bronze by [Carl Milles](milles), with a fish in one hand and a shell in the other. When he was unveiled in 1931 people complained about his proportions. Now he is the face of the city.',
      more: `Avenyn is the city’s big parade: a wide, straight street that begins by the moat and ends here, at Götaplatsen, with a theatre on one side, a concert hall on the other and the museum of art at the top, up all those steps.

Thousands of people came to see him unveiled. The critics walked round him and found that he was put together in an unusual way. In the water around him are creatures that nobody has a name for, but nobody complained about those.

It took a while. But he stood there in all weathers, and in this city that counts. In the end it turned out that he had been one of them all along. He has never said a word about it. He only looks at his fish.`,
      source: 'https://www.goteborg.com/en/places/poseidon',
    },
  },
  secrets: {
    paddan: {
      name: 'Everybody down!',
      icon: '🧀',
      difficulty: 'easy',
      clue: 'A flat white boat is on its way through the canal, and the bridge in front of it is lower than anybody would like.',
      fact: 'The open boats on the canals are called Paddan, “the toad”, for they are flat. They had to be: one bridge was so low that everybody crouched on the floor. Its name is Osthyveln, the Cheese Slicer, after what it did to those who did not.',
      more: `The canals were dug by Dutchmen. In 1621 the king wanted a town on a bog, and nobody knew more about that than the Dutch. They drew straight canals, a moat with sharp corners and streets along the water, as at home.

Most of the canals have been filled in since then, but the big one and the moat are left. Boats have shown visitors round them since the 1930s, under some twenty bridges, and without a roof, whatever the weather is doing.

In 2011 the Cheese Slicer was raised. Now you can sit nearly upright, and the guides had lost their best joke. So a real cheese slicer was hung up under the bridge, as a monument to how low it used to be. Swedes take cheese slicers very seriously.`,
      source: 'https://sv.wikipedia.org/wiki/Paddan',
    },
    finger: {
      name: 'The king’s spare finger',
      icon: '👉',
      difficulty: 'medium',
      clue: 'In the old main square a king is pointing at the ground. Somewhere there is another one of him, with a finger missing.',
      fact: '[King Gustav II Adolf](gustav2) points at the ground: here the city shall lie. But this is his second statue. The first one was lost on a voyage in 1851, came ashore on Heligoland, lost a finger there and was sold in Germany. Göteborg found it too dear.',
      more: `It had been cast in bronze in Munich and was coming home by sea, on a schooner called Hope. She ran aground near the island of Heligoland. The islanders saved the king, and wanted to be paid for it. They also painted him with tar, to be on the safe side.

Göteborg thought about it, did the sums and ordered a new one instead. He was unveiled in November 1854. The old one was put up for sale, with an honest advertisement: a feather, the tip of the sword and one finger were missing. Some citizens of Bremen bought him, and there he stood, pointing at Bremen, until he was melted down in 1942.

What became of the finger nobody knows. Here somebody takes it home, which seems only fair.`,
      source: 'https://sv.wikipedia.org/wiki/Gustav_II_Adolfs_staty,_G%C3%B6teborg',
    },
    volvo: {
      name: 'The first Volvo, in reverse',
      icon: '🚙',
      difficulty: 'medium',
      clue: 'On Hisingen, over by the wooded hill, there are flowers in front of a factory gate. Everybody is standing on the right side of the car. Or so they think.',
      fact: 'On the morning of 14 April 1927 the first Volvo of all was to roll out of the factory on Hisingen. The engineer put it in first gear, pressed the pedal, and went backwards. A gear in the rear axle had been put in the wrong way round.',
      more: `They took the axle apart, turned the part round and tried again. Shortly before ten the car drove out through the gates, forwards this time, and Volvo has counted its birthday from that moment.

The car was open, dark blue and black, with a frame of wood, and by now everybody calls it Jakob. An open car was perhaps not the first thing you would think of for Sweden, and certainly not for Göteborg. The one with a roof sold better.

The name was chosen before there was a car. Volvo is Latin for “I roll”. It does not say in which direction.`,
      source: 'https://www.volvogroup.com/en/about-us/heritage/stories-from-the-archive.html',
    },
    moon: {
      name: 'Twelve cameras left behind',
      icon: '🌕',
      difficulty: 'hidden',
      clue: 'By the museum at the top of Avenyn a man of bronze is looking through a camera. Have a look at what he is looking for, and then further up.',
      fact: 'The famous pictures from the Moon were taken with cameras from Göteborg. Victor Hasselblad made them, because he wanted something good for birds. Every gram counted on the way home, so twelve of them are still up there. Only the film came back.',
      more: `Hasselblad had loved birds since he was a boy, and birds do not wait. He needed a camera that was quick, sharp and small enough to carry through a marsh. He built one, and it came out in 1948. An astronaut who liked taking pictures had one of his own, and in 1962 he told the space agency to get some.

The ones on the Moon had been stripped of everything that was not needed, and had big rings and handles for fingers in thick gloves. To leave with as many stones as possible, the astronauts took out the film and left the rest in the dust.

Hasselblad stands here in bronze with his camera, outside the centre for photography that has his name. The statue was unveiled by Harrison Schmitt, one of the last two men on the Moon, and in its base is the print of a boot that did not walk in Göteborg.`,
      source: 'https://www.hasselblad.com/about/history/hasselblad-in-space/',
    },
  },
})
