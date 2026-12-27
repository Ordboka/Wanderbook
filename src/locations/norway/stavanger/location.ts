import { defineLocation } from '@/core/types'

// More than the town: the fields and beaches of Jæren, and the Lysefjord with its cliffs. The folder keeps the name of the town: it is the key of saved finds.
export default defineLocation({
  name: 'Stavanger & Lysefjord',
  kind: 'area',
  tagline: 'A white wooden town with sardines and oil, flat green fields to the south, and a very long way down to the east.',
  coords: [58.97, 5.73],
  secrets: {
    iddis: {
      name: 'It is raining labels',
      icon: '🐟',
      difficulty: 'easy',
      clue: 'The children outside the sardine factory keep looking up at the roof.',
      fact: '“Iddis” is what Stavanger made of the word “etikett”, the label on a sardine tin. Children collected and swapped them like stamps. Sometimes somebody threw a whole pile into the wind, and everybody ran.',
      more: `In the first half of the 1900s Stavanger was the sardine capital of Norway, with canning factories all over town. Small fish were threaded on rods, smoked, packed in oil and sent all over the world, and every brand needed a picture that stood out in a shop on another continent: kings, ships, polar explorers. At least 30,000 different labels were printed.

The pictures were the brightest thing many children had seen. They folded them into boats and planes and gambled with them at marbles. Some of the printers probably helped, and let spare sheets find their way out.

The Canning Museum, in an old factory, now shares a roof with the Printing Museum. Together they are called Iddis too.`,
      source: 'https://www.herripedia.com/iddiketts-or-iddis/',
    },
    hair: {
      name: 'Ten years without a comb',
      icon: '💈',
      difficulty: 'medium',
      clue: 'A king by the water has made a promise about his head.',
      fact: 'The sagas say that [Harald](fairhair) swore not to cut or comb his hair until he was king of all Norway. It took about ten years. Then an earl gave him a haircut, and “Shaggy Harald” became “Harald Fairhair”.',
      more: `According to the story it began with a proposal. Harald sent men to ask for the hand of Gyda, a king’s daughter. She answered that she would not waste herself on a man who ruled only a few small counties, and he could come back when he had the whole country. Harald thought this was a fair point, and made his vow.

The haircut was done by Ragnvald, Earl of Møre. The man who wrote it down, Snorri Sturluson, lived in Iceland more than 300 years later, so historians take the hair with a pinch of salt. It is still the best known haircut in Norway.`,
      source: 'https://en.wikipedia.org/wiki/Rognvald_Eysteinsson',
    },
    surf: {
      name: 'The oilman’s luggage',
      icon: '🏄',
      difficulty: 'medium',
      clue: 'On a beach of cows and stone walls, somebody has brought very odd luggage.',
      fact: 'The beaches of Jæren, south of Stavanger, are one of the places where Norwegian surfing grew up. Some of the first boards are said to have come around 1980 in the luggage of American oil workers. Today people surf here all year, in thick rubber suits.',
      more: `In front of the fields of [Jæren](jaeren) lie long sandy beaches, open to the whole North Sea. In October 2017 the European surfing championship was held at Bore, one of them. The water is cold, but the parking is easy.`,
      source: 'https://www.surfertoday.com/surfing/the-best-surf-spots-in-norway',
    },
    tobias: {
      name: 'Tobias in the tower',
      icon: '🔭',
      difficulty: 'hidden',
      clue: 'High up, an old man with a beard is keeping an eye on every chimney.',
      fact: 'From the Valberg tower, watchmen looked out for fire in the wooden town. The last was Tobias Sandstøl, who climbed down for good in 1922. People here will tell you he became Tobias in the tower, the wise old man in [Cardamom Town](cardamom).',
      more: `The tower was finished in 1853 and the watchmen had a room in it. A town of wooden houses with stoves, candles and fish smokehouses gave them plenty to look at. If something burned, they raised the alarm.

In the children’s book Tobias also watches the weather. His job is to look out of the tower and tell people whether it will be nice today.`,
      source: 'https://snl.no/Valbergt%C3%A5rnet',
    },
    cinema: {
      name: 'Hold on to your popcorn',
      icon: '🍿',
      difficulty: 'medium',
      clue: 'After dark, somebody has put up a white sheet in a very unlikely place.',
      fact: 'In Mission: Impossible – Fallout, Tom Cruise hangs from the edge of Preikestolen. On 1 August 2018 about 2,000 people hiked up here to watch the film where it was made. In the film the cliff is supposed to be in Kashmir.',
      more: `The film crew worked on the cliff for about a week in November 2017. Helicopters may not land on Preikestolen, so the equipment was lowered from the air.

The audience had it simpler and harder: they walked, around two hours each way, and went home by torchlight. All the tickets had gone in ten minutes. Tom Cruise was not there, but wrote that he wished he could have made it.`,
      source: 'https://preikestolen365.com/mission-impossible-fallout/',
    },
    palms: {
      name: 'Retired, with palm trees',
      icon: '🌴',
      difficulty: 'hidden',
      clue: 'What is that tree doing on an island in the North Sea wind?',
      fact: 'When bad health ended Åsmund Bryn’s working life, he did not move somewhere warmer. He went to his windy cabin on the island Sør-Hidle and planted pine trees against the wind. Behind them grew a garden with palms and cacti, now called Flor & Fjære.',
      more: `Åsmund and Else Marie Bryn bought the small farm in 1965, and the planting began in earnest in 1987. The pines did their job, and in the shelter the garden kept growing. In 1995 their son Olav and his wife Siri opened a restaurant in the middle of it. Now the third generation runs it, and guests arrive by boat from Stavanger all summer.

It is still at the same latitude as southern Alaska. When the season is over, plants that dislike frost spend the winter in a large greenhouse.`,
      source: 'https://florogfjare.no/en/about-flor-fjare/',
    },
    eggs: {
      name: 'Player of the match',
      icon: '🥚',
      difficulty: 'medium',
      clue: 'At a small football ground among the fields, the best seats have very large wheels.',
      fact: 'The footballer Erling Haaland grew up in Bryne, a farming town. In 2025 his old club, Bryne FK, gave its goalkeeper a prize for playing best in a match: four trays of eggs. Fans there can also watch the game from a tractor.',
      more: `The goalkeeper was Jan de Boer. He had saved a penalty against the champions, Bodø/Glimt. Bryne lost 1–0 all the same, but nobody took the eggs back.

Later winners have been handed milk, and even a lamb, which was allowed to go home to its farmer afterwards. The club has decided that being called farmers is a compliment.`,
      source: 'https://global.espn.com/football/story/_/id/44476418/man-match-usually-gets-champagne-guy-got-eggs',
    },
    stairs: {
      name: 'Just a few more steps',
      icon: '🪜',
      difficulty: 'hidden',
      clue: 'Somebody by the fjord is resting on a staircase. They have not got very far.',
      fact: 'At Flørli, a village with no road, a wooden staircase climbs straight up from the Lysefjord: 4,444 steps, 740 metres. It is said to be the longest wooden staircase in the world. It was not built for the view.',
      more: `The steps follow the big pipe that once brought water down the mountain to a power station by the fjord. Somebody had to look after the pipe, and that person needed stairs.

The old power station is now a café and gallery. You arrive by boat. People are asked not to walk down the staircase, so once you have started there is really only one way to go. The path back is longer and kinder to the knees.`,
      source: 'https://www.visitnorway.com/listings/fl%C3%B8rli-powerstation-and-the-fl%C3%B8rli-stairs/238296/',
    },
  },
  sights: {
    jaeren: {
      name: 'Jæren',
      icon: '🚜',
      fact: 'Jæren (say “YAIR-en”) is the flat part of a steep country, and some of its best farmland. That took work. The Ice Age left the soil full of big stones, and farmers dug them out by hand and piled them into walls.',
      more: `Until the middle of the 1800s much of Jæren was heath, and people made little of the land because of the stones. Then they began to clear it, drain the bogs and plough. Today this small corner of Norway has about one in five of the country’s breeding pigs, and more than one in ten of its cattle.

So much digging needs good tools. Some of Norway’s largest makers of farm machinery grew up here too.

The walls still run in every direction between the cows. Frost lifts new stones to the surface every winter, so nobody has ever quite finished.`,
      source: 'https://snl.no/J%C3%A6ren',
    },
    boulder: {
      name: 'Kjeragbolten',
      icon: '🪨',
      fact: 'Kjeragbolten is a boulder of about five cubic metres, wedged in a crack 984 metres above the Lysefjord. There is no fence. On busy days people wait an hour for their turn to stand on it.',
      more: `“Bolten” simply means the bolt, and Kjerag is the mountain. A glacier carried the stone here during the Ice Age and left it in the crack when the ice melted. It has not moved since, whatever your knees may tell you.

The walk there takes most of a day, up and down over bare rock with chains to hold on to. Nobody checks your ticket at the end. If you decide that the boulder looks nice from the side, you are in good company.`,
      source: 'https://en.wikipedia.org/wiki/Kjeragbolten',
    },
    dye: {
      name: 'Øvre Holmegate, the coloured street',
      icon: '💇',
      fact: 'In 2005 the hairdresser Tom Kjørsvik thought his street looked dull and wanted more people to stop by. The artist Craig Flannagan made a colour plan for the houses. One owner said no and has kept to it. Now Øvre Holmegate is the street everybody photographs.',
      more: `Everyone calls it Fargegata, the Colour Street. The owners and the city all had to agree on the colours, and some of them would not live with pink. It took years of talking and rather less time to paint. The cars had to leave, and cafés moved out onto the paving.

Stavanger likes to eat outside in general. Every summer the harbour fills with cooks for the food festival [Gladmat](gladmat).`,
      source: 'https://lifeinnorway.net/ovre-holmegate',
    },
    pulpit: {
      name: 'Preikestolen, the Pulpit Rock',
      icon: '⛰️',
      fact: 'A flat square of rock, about 25 by 25 metres, that ends in the air 604 metres above the Lysefjord. Ice made it around 10,000 years ago: water froze in the cracks, and the cliff on three sides broke off and fell.',
      more: `The [Lysefjord](lysefjord) was carved by a glacier. When the ice disappeared, frost kept working in the rock for many winters. Three big cracks gave way, and what was left standing looked like the pulpit a priest preaches from. That is the meaning of the name.

There is another crack, across the top, right where you walk. Geologists have examined it and say that the rock will stay where it is for the foreseeable future.

There is no fence. The hike takes about two hours each way. Most people walk the last few metres on their stomachs, to look over the edge.`,
      source: 'https://en.wikipedia.org/wiki/Preikestolen',
      at: [13.9, 1.4, 5.7], size: [3, 3.4],
    },
    oldtown: {
      name: 'Gamle Stavanger',
      icon: '🏘️',
      fact: 'Old Stavanger: around 170 small white wooden houses from the 1700s and 1800s, home to sailors and craftsmen. Some once stood in other places. If you moved, it was quite normal to take the house with you.',
      more: `Timber houses are a kit of logs. You can mark them, take them apart and build them again, so people did.

After the Second World War the houses were shabby, and most people wanted to pull them down for something modern. The architect Einar Hedén asked the city to spare them. He was fairly alone at first. In 1956 the council agreed to keep the area, and today it is the best known address in town. People still live here, so be kind to the flower pots.`,
      source: 'https://en.wikipedia.org/wiki/Gamle_Stavanger',
      at: [-10, -1.6, 2.7], size: [4, 5],
    },
    cathedral: {
      name: 'Stavanger Cathedral',
      icon: '⛪',
      fact: 'This stone church has stood here for some 900 years; the town counts its birthday from 1125. Its first bishop, Reinald, came from England and brought a holy treasure: an arm of [Saint Swithun](swithun), whose day is all about rain.',
      more: `A piece of a saint made a church important. Pilgrims might travel to see it, and a town could grow around it. The arm was still on the cathedral’s list of treasures in 1517. After the Reformation it disappeared.

In 2024 archaeologists digging below the floor found a small gilded copper plate and a silver medallion, which they believe may come from the box that held the relic. The saint himself has not been seen.

In English folklore, rain on Saint Swithun’s day means rain for forty days. In Stavanger nobody would notice the difference.`,
      source: 'https://en.wikipedia.org/wiki/Stavanger_Cathedral',
      at: [-0.3, 4, 2.9], size: [2.6, 1.8],
    },
    swords: {
      name: 'Swords in Rock',
      icon: '⚔️',
      fact: 'Three bronze swords, ten metres tall, stand in the rock by the Hafrsfjord. Here [Harald Fairhair](fairhair) is said to have won the battle that made Norway one country, around 872. The biggest sword is his. The others belong to the kings he beat.',
      more: `The sculptor Fritz Røed made them, and King Olav V unveiled them in 1983. The swords are planted in solid rock so that nobody can ever pull them out again. It is a monument to a battle, and to peace.

Nobody knows the exact spot or the exact year. The oldest source is a poem from shortly afterwards, which describes shields, ships and beaten men fleeing across Jæren, and is clearly on Harald’s side.`,
      source: 'https://en.wikipedia.org/wiki/Sverd_i_fjell',
      at: [-13, 8.3, 3.4], size: [3.6, 2.2],
    },
    oil: {
      name: 'The Petroleum Museum',
      icon: '🛢️',
      fact: 'In 1969 the company Phillips had found almost nothing and wanted to leave the North Sea. But the rig was already paid for, so it drilled one more hole, and hit one of the largest oil fields at sea. Stavanger became the oil capital.',
      more: `The field is called Ekofisk, and it lies about 300 kilometres out at sea. On 25 October 1969 a worker noticed brown stripes and a strange smell in the mud from the drill. The world was told in June 1970. The museum by the harbour looks a little like a platform itself.

Much of the money went into a savings account for the whole country, the [oil fund](oil). Norwegians also argue about the other side of the bill: burning oil and gas heats the planet.

Working at sea has cost lives. The museum tells about the [Alexander L. Kielland](kielland) accident of 1980.`,
      source: 'https://ekofisk.industriminne.no/en/the-discovery-which-changed-norway',
      at: [1.95, -4.8, 1.9], size: [2.2, 2.2],
    },
  },
  topics: {
    jaeren: {
      name: 'Jæren',
      when: 'The flat land south of Stavanger',
      text: 'A strip of low farmland along the North Sea, with cows, stone walls and long beaches. Most of Norway is steep, so 700 square kilometres of flat ground is something people here are quietly proud of. The wind comes straight from the sea and has nothing to stop it.',
      source: 'https://snl.no/J%C3%A6ren',
    },
    fairhair: {
      name: 'Harald Fairhair',
      when: 'King, about 850–932',
      text: 'Remembered as the first king of all Norway. Around 872 he won a sea battle in the Hafrsfjord, just outside Stavanger, against several smaller kings. How much of the country he really ruled is uncertain: the detailed stories were written in Iceland some 300 years later. They also say that he had around twenty children, who then fought each other for the throne.',
      source: 'https://en.wikipedia.org/wiki/Harald_Fairhair',
    },
    swithun: {
      name: 'Saint Swithun',
      when: 'Bishop of Winchester in England, died around 863',
      text: 'He is said to have asked for a humble grave outside, where the rain could fall on him. When the monks moved him into a fine church a century later, the story goes, it poured for forty days. So the English say that rain on his day, 15 July, brings forty more days of it. Weather records do not agree. Stavanger’s cathedral was dedicated to him.',
      source: 'https://en.wikipedia.org/wiki/Swithun',
    },
    cardamom: {
      name: 'Cardamom Town',
      when: 'Children’s book by Thorbjørn Egner, 1955',
      text: 'When the Robbers Came to Cardamom Town is known by heart in most Norwegian families. In a sunny little town live a kind policeman, a talking camel and three robbers who steal food and never wash. There is only one law: do not bother others, be nice and fair, and otherwise do as you please. Tobias, with his long beard, lives in the tower.',
      source: 'https://en.wikipedia.org/wiki/When_the_Robbers_Came_to_Cardamom_Town',
    },
    lysefjord: {
      name: 'The Lysefjord',
      when: 'About 40 kilometres of deep water',
      text: 'The name means “the light fjord”, perhaps after its pale granite walls. A glacier dug it out, and at its deepest it is over 400 metres to the bottom. Preikestolen hangs over the outer part, and Kjerag stands at the inner end.',
      source: 'https://en.wikipedia.org/wiki/Lysefjord',
    },
    gladmat: {
      name: 'Gladmat',
      when: 'Four days of eating, every summer',
      text: 'The name means “happy food”. It calls itself the biggest food festival in Norway. Restaurants and food producers fill the middle of the town with stands and good smells. Around Stavanger there is both good farmland and the sea, so it is mostly a short trip from field to fork.',
      source: 'https://www.fjordnorway.com/en/see-and-do/gladmatfestivalen-food-festival-in-stavanger',
    },
    kielland: {
      name: 'The Alexander L. Kielland accident',
      when: '27 March 1980',
      text: 'Alexander L. Kielland was a platform in the North Sea where oil workers lived. During a storm one of its legs broke off, and it capsized in about twenty minutes. Of the 212 people on board, 123 died. It is Norway’s worst accident at sea in the oil age, and it led to much stricter safety rules. A monument, a broken chain, stands on the shore near Stavanger.',
      source: 'https://en.wikipedia.org/wiki/Alexander_L._Kielland_(platform)',
    },
  },
})
