import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Tromsø',
  kind: 'city',
  tagline: 'Far above the Arctic Circle. In summer the sun forgets to set, in winter it forgets to rise.',
  coords: [69.65, 18.956],
  was: ['norway/tromso'],
  secrets: {
    aurora: {
      name: 'The northern lights',
      icon: '🌌',
      difficulty: 'easy',
      clue: 'Turn off the daylight and look up.',
      fact: 'Tromsø lies right under the auroral oval, so on clear winter nights the sky often turns green. The colour comes from oxygen, 100 kilometres and more above the ground.',
      more: `It begins on the sun, which throws out electrically charged particles all the time. The Earth’s magnetic field leads them towards the poles, where they crash into the air high above us and make it glow. Oxygen gives green and sometimes red, nitrogen gives blue and purple.

In old folklore it was dangerous to wave or whistle at the lights: they might come down and take you. Many [Sámi](sami) children were told to stay quiet and indoors.`,
      source: 'https://en.wikipedia.org/wiki/Aurora',
    },
    orca: {
      name: 'Dinner guests',
      icon: '🐋',
      difficulty: 'easy',
      clue: 'Something black and white is breathing in the strait.',
      fact: 'In early winter orcas and humpback whales follow the herring into the fjords of northern Troms, and people go out to meet them.',
      more: `Orcas are actually the largest of the dolphins. They work together: some blow bubbles and show their white bellies to scare the herring into a tight ball. Then they slap it with their tails, up to 15 fish at a time, and eat the stunned ones one by one. Each family has its own calls and its own way of hunting, which the mothers teach their young.`,
      source: 'https://en.wikipedia.org/wiki/Orca',
    },
    sherpa: {
      name: 'The Sherpa stairs',
      icon: '🥾',
      difficulty: 'medium',
      clue: 'There is another way up the mountain, for people who distrust cables. Count the steps.',
      fact: 'More than 1,200 stone steps climb to the upper cable car station. They were built by sherpas from the Khumbu region of Nepal and finished in 2019.',
      more: `Sherpas from Nepal have built stairs on dozens of Norwegian mountains in recent years. They come in summer, when it is monsoon at home, and know better than anybody how to place heavy stones so that they do not move. The stairs also protect the mountain, since walkers no longer wear new paths into the thin soil.`,
      source: 'https://www.visittromso.no/no/sherpatrappa',
    },
    bear: {
      name: 'A regular at the bar',
      icon: '🐻‍❄️',
      difficulty: 'medium',
      clue: 'The oldest pub in town has a guest who has not left since he arrived.',
      fact: 'Ølhallen, “the beer hall”, opened in 1928 in the cellar of the Mack brewery, and is watched over by a stuffed polar bear. For decades it was a pub for men only.',
      more: `Why polar bears? Tromsø was the starting point for hunters on their way to Svalbard and the Arctic ice, and they came here first when they got back, thirsty and with a story. Polar bears have been protected since 1973. There are none in Tromsø, whatever tourists have heard: the nearest wild ones are on Svalbard, hundreds of kilometres to the north.`,
      source: 'https://arcticnorway.com/discover/food-culture-and-traditions/places-to-eat-and-drink/olhallen-is-tromsos-oldest-watering-hole/',
    },
    race: {
      name: 'Rush hour',
      icon: '🦌',
      difficulty: 'medium',
      clue: 'A street in town has a finish line. The traffic has antlers.',
      fact: 'During [Sámi](sami) Week in February, the national reindeer racing championship is run through the city centre. The reindeer reach about 60 km/h with a skier in tow.',
      more: `Sámi Week is held around 6 February, the national day of the Sámi people, which marks their first big meeting in Trondheim in 1917. There is also a lasso throwing championship, joik concerts and a market. The day is celebrated in Norway, Sweden, Finland and Russia.`,
      source: 'https://www.visittromso.no/sami-week-tromso-reindeer-racing-and-lasso-throwing',
    },
    runner: {
      name: 'Sunglasses at midnight',
      icon: '😎',
      difficulty: 'hidden',
      clue: 'Someone is out on the bridge wearing sunglasses. Ask what time it is, but only while it is light.',
      fact: 'From 19 May to late July the sun never sets in Tromsø. The Midnight Sun Marathon is run through the night in June, in full daylight.',
      more: `The other half of the deal comes in winter. From late November to mid January the sun does not rise at all. It is not pitch dark, though: around noon the sky turns blue and pink for a few hours. When the sun finally comes back, the town throws a party for it.`,
      source: 'https://msm.no/en/',
    },
    kittiwake: {
      name: 'The kittiwake hotel',
      icon: '🐦',
      difficulty: 'easy',
      clue: 'The noisy guests on the pub roof have a booking somewhere else.',
      fact: 'Kittiwakes are small gulls that shout their own name. They normally nest on sea cliffs, but since 2015 they have also picked window ledges in Tromsø. So people built them “hotels”: towers full of narrow shelves.',
      more: `The birds are in trouble. On the Norwegian mainland their numbers have fallen by more than 80 per cent since the 1970s, probably because fish are harder to find and eagles and ravens are not.

A town looks like a good cliff to them, with fewer eagles. It also has shopkeepers with brooms, because a kittiwake colony is loud and smells of fish. The first attempt, some shelves on a jetty in 2018, stood empty while the birds took rooms in the centre. The newer ones can be moved, and are slowly filling up.`,
      source: 'https://arcticnorway.com/discover/activities/birdwatching/kittiwake-hotels-in-tromso/',
    },
    rocket: {
      name: 'Raketten',
      icon: '🌭',
      difficulty: 'medium',
      clue: 'A very small yellow kiosk with a very pointed roof. It must be called “the Rocket” for a reason.',
      fact: 'In 1911 Margit Løkke, 18 years old, got permission to put up a newspaper kiosk on the main square. Now it is nicknamed Raketten, “the Rocket”, sells reindeer sausages, and calls itself the smallest bar in Norway.',
      more: `It measures less than five square metres, and has been a protected monument since 2019. That is a lot of paperwork per square metre.

A great fire in 1969 took 25 houses and all the wooden wharves in its way. The kiosk came through it. It has not left the ground so far.`,
      source: 'https://lokalhistoriewiki.no/wiki/Storgata_94b_(Troms%C3%B8)',
    },
    blizzard: {
      name: 'Tromsø 3, Chelsea 2, snow 1',
      icon: '⚽',
      difficulty: 'medium',
      clue: 'The visitors from London did not pack for this. Keep an eye on the ball, if you can.',
      fact: 'Tromsø has the northernmost top-level football club in the world. In October 1997 the stars of Chelsea came from London and met a blizzard. Play was stopped twice so that people could shovel, and Tromsø won 3–2.',
      more: `It was the European Cup Winners’ Cup. The snow came down through the second half until the lines on the pitch were gone. Chelsea’s manager, Ruud Gullit, demanded that the referee call it off. The referee did not.

Two weeks later the teams met again in London, without snow. Chelsea won 7–1, and went on to win the whole cup.`,
      source: 'https://thesetpieces.com/latest-posts/chelsea-faced-tromso-arctic-blizzard/',
    },
    bathing: {
      name: 'Men today, women tomorrow',
      icon: '🩱',
      difficulty: 'medium',
      clue: 'A bathhouse on the southern beach keeps changing its mind about who may swim.',
      fact: 'This is Telegrafbukta, “Telegraph Bay”, named after a cable that came ashore in 1894. In the 1920s this was the place to swim. Boys had one rock and girls another, and at the bathhouse men and women got every other day. In the end they dared to share.',
      more: `The people of Tromsø collected the money for the bathhouse themselves. A quay, a diving board and proper stairs followed in 1937.

The small red house by the beach is where the telegraph cable came up. An earlier cable from 1869, further north on the island, kept breaking.

The bay is still where the town goes when the sun is out. The sea is cold all year round, and by now everybody is allowed to be cold together.`,
      source: 'https://lokalhistoriewiki.no/wiki/Telegrafbukta_(Troms%C3%B8)',
    },
  },
  sights: {
    prestvannet: {
      name: 'Prestvannet',
      icon: '⛸️',
      fact: 'The “Priest’s Lake” was little more than a pond until 1867, when it was dammed to give the town drinking water. It was brown, and smelled in winter. Since 1921 it has belonged to skaters and birds: red-throated divers raise their young here, in the middle of a city.',
      more: `People have skated here since the 1840s. The skating club was founded in 1924, and this was its rink until a proper one opened in 1935. The ice usually lasts from November into May.

Then the birds take over. The red-throated diver has its legs so far back that it can hardly walk, so it nests at the very edge of the water. It flies out to the sea to fish and comes home with one fish at a time. From 1 May to the end of July parts of the shore are closed, so that nobody disturbs them. The people of the houses all around walk their dogs on a lead, and talk a little more quietly.`,
      source: 'https://lokalhistoriewiki.no/wiki/Prestvannet_(Troms%C3%B8)',
      at: [-6.19, -8.87, 1.4],
      size: [3, 2.6],
    },
    garden: {
      name: 'The botanic garden',
      icon: '🌺',
      fact: 'The northernmost botanic garden in the world. Plants from the Himalayas, South America and even Antarctica live among its boulders. They sleep under snow for half the year, and then get daylight around the clock. Everybody flowers in a hurry.',
      more: `The garden opened in 1994 and belongs to the university museum. There is no gate and no ticket, and it never closes. In June you can come at three in the morning and see the colours perfectly well.

Many visitors come for the blue poppies from the Himalayas. They dislike hot summers, and here they do not have to put up with one: July is about 12 degrees on average.

Snow is not the enemy. It lies on the plants like a duvet. What the gardeners fear is a mild winter, when the snow melts and turns to ice.`,
      source: 'https://en.highnorthnews.com/arctic-living/step-inside-the-worlds-northernmost-botanical-garden/1114271',
      at: [4.9, -16.3, 1.6],
      size: [2.6, 2.6],
    },
    cathedral: {
      name: 'The Arctic Cathedral',
      icon: '⛪',
      fact: 'The Arctic Cathedral from 1965 is made of concrete panels clad in aluminium, eleven on each side. Strictly speaking it is not a cathedral, just a very striking parish church.',
      more: `The architect Jan Inge Hovig is said to have thought of ice, mountains and the racks where fish are dried. The aluminium outside shines in the low light. At the back is a 23-metre-high glass window from 1972, showing the return of Christ.`,
      source: 'https://en.wikipedia.org/wiki/Arctic_Cathedral',
    },
    bridge: {
      name: 'The Tromsø Bridge',
      icon: '🌉',
      fact: 'Tromsø lies on an island. Until this bridge opened in 1960, you crossed to the mainland by boat. The ferry company saw where things were heading, gave up its ferries and drove buses instead.',
      more: `The bridge is just over a kilometre long, and was the longest in Northern Europe when it was new. It is shaped like a gentle hill so that ships can pass underneath, 38 metres above the water at the middle. Soon a tunnel had to be built as well, because the city grew so fast. In 1968 the government decided to put a university here, the northernmost in the world, partly to keep young people in the north. It worked.`,
      source: 'https://en.wikipedia.org/wiki/Troms%C3%B8_Bridge',
      at: [5.3, -2.5, 1.9],
      size: [5.6, 3.6],
    },
    cablecar: {
      name: 'Fjellheisen',
      icon: '🚠',
      fact: 'The cable car has gone up to the ledge Storsteinen, 421 metres above the sea, since 1961. The two cabins carry a seal and a polar bear. One goes up while the other comes down, so they meet every trip, and nobody gets eaten.',
      more: `The seal and the bear were the symbols of the shipping company that built it. The Jakobsen brothers’ ships went hunting, fishing and exploring in the Arctic and the Antarctic.

The trip takes about four minutes. When the cable car was built there was a small lift for the materials. The workers had to walk.`,
      source: 'https://www.fjellheisen.no/engelsk/about-us',
      at: [11.7, 10.2, 5.4],
      size: [1.8, 2.2],
    },
    town: {
      name: 'The town that waits for the sun',
      icon: '🌞',
      fact: 'In late November the sun goes down and stays down for about two months. On 21 January the town celebrates Sun Day. People gather to look for the first rays, and everybody eats round, sweet “sun buns”, solboller.',
      more: `The sun is back above the horizon a few days earlier, but mountains hide it from the centre. The first visit lasts only a minute or two. The party is held on the 21st in any weather, and bakeries work through the night to have enough buns.

Tromsø had only about 80 people when it became a town in 1794. It grew into the gateway to the Arctic: explorers such as [Roald Amundsen](amundsen) hired their crews, because people in Tromsø knew the ice. Merchants grew rich on fish, furs and trade with Russia, and dressed so well that visitors called it “the Paris of the North”.

Many of the old wooden houses still stand, because the city was hardly damaged in [the war](war). Further north and east, in Finnmark, the retreating Germans burned almost everything.`,
      source: 'https://arcticnorway.com/discover/winter/the-sun-returns-in-january/',
      at: [-2.8, -4, 1.7],
      size: [3.6, 5],
    },
  },
})
