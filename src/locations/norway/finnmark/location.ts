import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Finnmark',
  kind: 'area',
  tagline: 'Bigger than Denmark, with fewer people than one big football stadium holds. The reindeer have the rest.',
  coords: [69.8, 25.2],
  secrets: {
    divorce: {
      name: 'The marriage that did not last',
      icon: '💔',
      difficulty: 'easy',
      clue: 'On the border in the west, a man in a suit has tied two counties together. Neither of them looks happy.',
      fact: 'In 2020 Norway’s government merged Finnmark with Troms next door. Finnmark had been asked first: 87 per cent of the voters said no. In 2024, after four years, the two were separated again.',
      more: `The idea was that Norway should have fewer and bigger counties. The vote in Finnmark was held in May 2018, and the government in Oslo said beforehand that it would go ahead whatever the answer was.

The new county was nearly as big as Scotland, with a name nobody had asked for: Troms og Finnmark, “Troms and Finnmark”.

After an election and a new government, parliament let them go. On 1 January 2024 Finnmark was Finnmark again. No reindeer noticed anything.`,
      source: 'https://en.wikipedia.org/wiki/Troms_og_Finnmark',
    },
    plane: {
      name: 'The bus with propellers',
      icon: '🛩️',
      difficulty: 'easy',
      clue: 'Something small keeps landing on the coast in the north-east, and is in the air again before the coffee is ready.',
      fact: 'Finnmark has eleven airports for about 75,000 people. Most have a runway of around 800 metres, a third of a normal one, so small propeller planes hop from town to town like a bus.',
      more: `Roads up here are long, and in winter a mountain pass may close for days. So in the 1960s and 70s Norway built a chain of short, simple airports along the coast. They were all made after one plan, to save money.

The plane is how you get to the hospital, to a football match or to your grandmother. It lands, a few people climb out, a few others climb in, and it goes on to the next town. Everybody on board tends to know somebody else on board.

Few aircraft in the world can still use such a short runway, and nobody makes many new ones. That is a real worry in the north.`,
      source: 'https://en.wikipedia.org/wiki/STOLports_in_Norway',
    },
    trolls: {
      name: 'They were nearly there',
      icon: '🪨',
      difficulty: 'medium',
      clue: 'On the west side of the long fjord in the middle stand some odd, pale rocks. They used to be in a hurry.',
      fact: 'The tall white rocks at Trollholmsund are [trolls](trolls), says an old Sámi story. They were crossing the plateau with a chest of gold and silver. They could not get over the fjord, found no hole to hide in, and then the sun came up.',
      more: `Trolls cannot stand the sun: it turns them to stone. These looked for somewhere to bury the chest and themselves, but no hole was big enough.

Geologists say that the rock is dolomite, about 700 million years old, and that ice, water and frost have done the carving.

Nobody has found the chest.`,
      source: 'https://www.stabbursnes.no/hiking/trollholmsund/',
    },
    whales: {
      name: 'The fishermen who took a factory apart',
      icon: '🐋',
      difficulty: 'medium',
      clue: 'In Mehamn, far north, there is a tall chimney and a crowd with ropes. A whale is watching with interest.',
      fact: 'In June 1903 around a thousand fishermen in Mehamn pulled down a whaling station. They believed that whales chased the cod towards the coast, and now the cod had stayed away. Months later whaling was banned here.',
      more: `Whaling companies from the south of Norway had set up stations along the coast, and whales had become few. The fishermen had asked parliament to protect them, more than once. Parliament put it off again.

At Whitsun about 2,000 fishermen lay in the harbour. Mehamn had 123 inhabitants and one policeman. In two days the factory was gone. Soldiers came when it was over.

In December the same year a law protected the whales off northern Norway. In the autumn election the fishing districts of the north had also sent the first four Labour members to parliament.

Scientists doubted that the whales had anything to do with the cod.`,
      source: 'https://en.wikipedia.org/wiki/Mehamn',
    },
    pines: {
      name: 'As far as a tree will go',
      icon: '🌲',
      difficulty: 'hidden',
      clue: 'West of the long fjord a few trees have walked north together. One of them went a little further than the others.',
      fact: 'The world’s northernmost pine forest stands in the valley Stabbursdalen. Pines followed the warmth north after the Ice Age. When it turned cold again most of them died, but here the mountains keep the wind out.',
      more: `They grow very slowly. Some are said to be 500 years old, older than the first cup of coffee in Norway, and they still do not look like much.

Animals of the deep forest live here at the very edge of their world: the squirrel, the Siberian jay, and the capercaillie, a black forest bird the size of a turkey.

Further north there is birch for a while, and then only heath, stone and sea.`,
      source: 'https://en.wikipedia.org/wiki/Stabbursdalen_National_Park',
    },
    silver: {
      name: 'The snowdrift that became a roof',
      icon: '💍',
      difficulty: 'hidden',
      clue: 'South of Kautokeino there is a house shaped like the weather. Somebody comes with a broken brooch.',
      fact: 'In the 1950s a Danish man and a German woman settled near [Kautokeino](kautokeino), and he began to mend the silver of the [Sámi](sami) around them. Their workshop grew a room at a time. One roof follows a snowdrift that lay there.',
      more: `They were Frank and Regine Juhls. She had fled from the war as a small child, and came north at 19 to live a winter with a family with reindeer. There was no road to the village then.

For people who move with their animals, silver is a good kind of wealth: it is beautiful, and you can carry it. A brooch with many small, hanging spoons glitters and rings when you walk, and it belongs on the clothes for a feast.

They started to build in 1959 and never quite stopped. Silversmiths still work there.`,
      source: 'https://visitalta.no/en/article/the-oasis-juhls-silvery-gallery-in-kautokeino/',
    },
  },
  sights: {
    vidda: {
      name: 'Finnmarksvidda, the high plain',
      icon: '🎣',
      fact: 'The largest plateau in Norway: 22,000 square kilometres of low hills, bogs and lakes, more than all of Slovenia. In autumn it burns red and gold for a short while. Then it freezes, and people go fishing.',
      more: `You drill a hole in the ice, sit down on a reindeer skin and wait. The best months are March and April, when the sun is back, the snow still carries you and nobody needs a road. People call it spring winter, and count it as a season of its own.

The plain lies 300 to 500 metres above the sea, and far from it, so it has the coldest winters in the country. In winter it is home to most of Finnmark’s reindeer, who dig through the snow for lichen.

In late summer it gives [cloudberries](cloudberries), and mosquitoes. You take both or neither.`,
      source: 'https://en.wikipedia.org/wiki/Finnmarksvidda',
      size: [2.2, 1.8],
    },
    kautokeino: {
      name: 'Kautokeino',
      icon: '🏁',
      fact: 'At Easter the reindeer race here. Each one pulls a person on skis or on a sledge around a track, at up to 60 kilometres an hour. Not every reindeer agrees about which way is forward.',
      more: `Before the herds left for the coast, [Sámi](sami) families met at Easter, to marry, to baptise children and to find out who had the fastest reindeer. The first official race was in 1954, and Karen Anne Kemi won it. Around the races there is now a whole festival, with concerts, films and a song contest.

Guovdageaidnu, as it is called in Sámi, is the largest municipality in Norway. It has about 2,800 people on nearly 10,000 square kilometres, which leaves more than three for each. Most of them have Sámi as their first language, and it was the first municipality with an official Sámi name.`,
      source: 'https://en.wikipedia.org/wiki/Kautokeino_Municipality',
      size: [2.2, 1.5],
    },
    berlevag: {
      name: 'The choir of Berlevåg',
      icon: '🎶',
      fact: 'The men’s choir of a small fishing village sang outdoors in a snowstorm, for a film. “Cool and Crazy” filled cinemas all over Norway in 2001, and the singers, many of them old men, went on tour in America.',
      more: `The camera follows them home as well, and they talk about love, politics and fish. The best known was Einar Strand, who was past ninety. He sang on until near the end of his life, and died at 98.

The village lies wide open to the [Barents Sea](barents), which has smashed its breakwaters several times. In the end they were built of tetrapods: concrete blocks with four legs that hook into one another and give a little when a wave hits.

Until 1973 the coastal ship could not come in. It stopped outside, and people and parcels were brought in with a smaller boat.`,
      source: 'https://en.wikipedia.org/wiki/Berlev%C3%A5g_Municipality',
      size: [1.7, 1.6],
    },
    kinnarodden: {
      name: 'Kinnarodden',
      icon: '🥾',
      fact: 'The real northern end of the mainland of Europe. The famous North Cape is on an island. Here there is no road, no café and no ticket: you walk about 24 kilometres from Mehamn, over stones, and then all the way back.',
      more: `Most people need two days and a tent. There is hardly a path, only poles and heaps of stones to follow, and the fog can come in from the sea in minutes.

Those who get there have it to themselves. From the cliff you look out over the [Barents Sea](barents), and the next land to the north is Svalbard. The North Cape, with its buses, is about 65 kilometres to the west and a little further up.

The lazy way is to stay on the coastal ship, which passes outside on its way to Mehamn.`,
      source: 'https://en.wikipedia.org/wiki/Cape_Nordkinn',
      size: [1.4, 1.4],
    },
    tana: {
      name: 'The bridge at Tana',
      icon: '🌉',
      fact: 'The Tana is a wide river, and hard on bridges. The first one here, in 1939, was made of wood and taken down every autumn, before the ice could do it. In winter people simply drove across the river.',
      more: `Then came the war. The German army built a bridge that could stay up all year, and blew it up again in November 1944, on the way out.

The next one, from 1948, lasted until our time, and grew tired. In 2020 it was cut in two and taken away, because a new one had opened next to it: 260 metres long, held up by cables, and lit in different colours at night.

It is the only bridge on the lowest 100 kilometres of the river. So everybody who drives between the east and the rest of Norway comes over it, if they do not go round through Finland.`,
      source: 'https://en.wikipedia.org/wiki/Tana_Bridge',
      size: [1.6, 1.2],
    },
  },
  topics: {
    burned: {
      name: 'The winter of 1944',
      when: 'When Finnmark was burned',
      text: 'In the autumn of 1944 the German army retreated through the north of Norway, with Soviet troops behind it. It forced people to leave, and burned nearly every house, school, boat and telegraph pole, so that nobody could use them. That is why most buildings here are from the 1950s. Those that are older all have a story about why they are still standing.',
      source: 'https://en.wikipedia.org/wiki/Liberation_of_Finnmark',
    },
    kvens: {
      name: 'The Kvens',
      when: 'One of three peoples in the north',
      text: 'People from northern Finland and Sweden who moved to this coast in the 1700s and 1800s, to farm, fish and work in the mines. They brought the sauna and a language close to Finnish. Kven, Sámi and Norwegian families have lived side by side in Alta for centuries, and many people here have all three among their grandparents.',
      source: 'https://snl.no/kvener',
    },
    boknafisk: {
      name: 'Boknafisk',
      when: 'Half-dried cod',
      text: 'Cod hung outside for a week or two, until it is dry on the outside and still soft within. The wind does the work. It is served with potatoes, stewed peas and a generous amount of bacon, and every family along this coast is sure for how many days the fish should hang.',
      source: 'https://en.wikipedia.org/wiki/Boknafisk',
    },
    cloudberries: {
      name: 'Cloudberries',
      when: 'Gold of the marshes',
      text: 'An orange berry that grows one at a time on the bogs of the north, and will not be farmed. In August people walk for hours to pick them, eat them with whipped cream at Christmas, and never tell anybody where they found them. Visitors may pick enough for themselves. Selling them is only for people who live in Finnmark.',
      source: 'https://en.wikipedia.org/wiki/Rubus_chamaemorus',
    },
    kautokeino: {
      name: 'Kautokeino',
      text: 'Guovdageaidnu in Northern Sámi. The largest municipality in Norway, with nearly 10,000 square kilometres and fewer than 3,000 people. Herding reindeer is one of the most important ways of making a living. It is one of the two centres of Sámi culture in the north, with Karasjok next door, and one of the coldest places in the country.',
      source: 'https://en.wikipedia.org/wiki/Kautokeino_Municipality',
      coords: [69.012, 23.043],
      across: 380,
    },
    vardo: {
      name: 'Vardø',
      text: 'The easternmost town in Norway, on an island in the Barents Sea. It lies farther east than Istanbul.',
      source: 'https://en.wikipedia.org/wiki/Vard%C3%B8_Municipality',
      coords: [70.371, 31.024],
      across: 330,
    },
    mageroya: {
      name: 'Magerøya',
      text: 'The large island that the North Cape stands on. It is bare tundra, with steep cliffs towards the sea and hardly a tree. People have lived on it for 10,000 years.',
      source: 'https://en.wikipedia.org/wiki/Mager%C3%B8ya',
      coords: [71.034, 25.826],
      across: 260,
    },
  },
})
