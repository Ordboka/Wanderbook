import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Bergen',
  kind: 'city',
  tagline: 'Seven mountains, one harbour, and an umbrella for everybody.',
  coords: [60.393, 5.324],
  was: ['norway/bergen'],
  secrets: {
    rain: {
      name: 'Eighty-five days',
      icon: '☔',
      difficulty: 'easy',
      clue: 'There is a regular visitor hanging over the harbour.',
      fact: 'From late October 2006 it rained in Bergen for 85 days in a row. (Some count 84. They were also wet.) Locals own good raincoats and do not discuss it further.',
      more: `Mild, wet wind comes in from the Atlantic and hits the mountains around the city. The air is forced upwards, cools, and lets go of its water, right here. Bergen gets well over two metres of rain in a year, about three times as much as Oslo.

The record of 85 days ended in January 2007. A Norwegian saying helps: “There is no bad weather, only bad clothes.”`,
      source: 'https://no.wikipedia.org/wiki/Bergen',
    },
    gingerbread: {
      name: 'The town that is baked again',
      icon: '🏠',
      difficulty: 'medium',
      clue: 'One of the old wharf houses smells of cinnamon.',
      fact: 'Every winter schools, kindergartens and families in Bergen bake Pepperkakebyen, “the gingerbread town”: a whole miniature city with houses, boats and trains, all of it in biscuit.',
      source: 'https://en.wikipedia.org/wiki/Gingerbread_house',
    },
    goats: {
      name: 'The gardeners',
      icon: '🐐',
      difficulty: 'medium',
      clue: 'Somebody is trimming the grass near the top of the mountain.',
      fact: 'Cashmere goats live on Fløyen all year and keep the views open by eating the bushes. They have names, and must not be fed.',
      more: `Without them the hillside would slowly turn into forest. For centuries farm animals and firewood cutting kept the coast of Norway open. When farms disappeared, the trees came back, and the views went. So Fløyen hired goats.`,
      source: 'https://floyen.no/en/activities/meet-our-goats',
    },
    grieg: {
      name: 'In the hall of the mountain king',
      icon: '🎹',
      difficulty: 'medium',
      clue: 'A tiny red hut by the water. Knock, and see who has been listening.',
      fact: '[Edvard Grieg](grieg), Norway’s best known composer, worked in a one-room hut at Troldhaugen, “the troll hill”. He travelled with a lucky frog and rubbed its back before concerts.',
      more: `He was a small man, just over 1.5 metres, and sat on a thick book of Beethoven’s sonatas to reach the piano. In the hut he left a note for burglars, asking them to leave the papers alone, as they were of no value to anybody but himself.

In the Hall of the Mountain King, the tune you can hear here, belongs to the play Peer Gynt by [Henrik Ibsen](ibsen). In it the boastful Peer ends up among trolls. Grieg himself could hardly stand the piece.`,
      source: 'https://en.wikipedia.org/wiki/Troldhaugen',
    },
    gyda: {
      name: 'Gyda says go home',
      icon: '🪵',
      difficulty: 'hidden',
      clue: 'Seven hundred years ago somebody dropped a message on the wharf. It is still lying there.',
      fact: 'About 670 messages in [runes](runes) from the Middle Ages have been dug up here at the old wharf, Bryggen. One wooden stick simply says: “Gyda says that you should go home.”',
      more: `After a fire at Bryggen in 1955, archaeologists dug here for 13 years. They found shopping notes, love letters, prayers, jokes and rude remarks. Until then most people thought runes were only for kings, graves and magic. Suddenly one could hear ordinary people talk.

We do not know who should have gone home. There are more runes on the other side of the stick, but nobody can make sense of them. Perhaps it was an answer. Perhaps he was sitting in a tavern.`,
      source: 'https://en.wikipedia.org/wiki/Bryggen_inscriptions',
    },
    buekorps: {
      name: 'The drums of spring',
      icon: '🥁',
      difficulty: 'easy',
      clue: 'On the peninsula across the harbour, somebody is practising. Loudly.',
      fact: 'When spring comes to Bergen, children march through the streets with drums and wooden rifles. Each part of town has its own brigade, a buekorps (“bow corps”), and the children run it themselves.',
      more: `It began in the 1850s, when boys copied the grown-up men of the town militia. The members are about 7 to 20 years old: the oldest are officers, the youngest are privates, and the drummers decide how fast everybody walks.

There are 14 brigades today, with around a thousand members. For well over a century it was boys only. The first brigade for girls started in 1991, and now some are mixed.

You find them nowhere else, which is quite all right with Bergen.`,
      source: 'https://en.visitbergen.com/ideas-and-inspiration/explore-bergen/the-living-tradition-of-buekorps-bergen',
    },
    olebull: {
      name: 'Encore, with a view',
      icon: '🎻',
      difficulty: 'medium',
      clue: 'A man of bronze has stood with his violin in a fountain for a long time. He has played in taller places.',
      fact: 'Bergen’s [Ole Bull](olebull) was a world star of the violin in the 1800s. For his 66th birthday, in 1876, he climbed the Great Pyramid in Egypt and played at the top.',
      more: `He was a soloist with the city’s orchestra at the age of nine. Later he toured Europe and America, and the composer Robert Schumann ranked him with Paganini, the most famous violinist of all.

Not every idea worked as well as the pyramid. In 1852 he bought land in Pennsylvania for a colony of Norwegians. It was steep forest, and most of them soon left.

When he died in 1880, fifteen steamships and a crowd of small boats followed him home to Bergen.`,
      source: 'https://www.kodebergen.no/en/collections/ole-bull',
    },
    skilling: {
      name: 'One coin, one bun',
      icon: '🥐',
      difficulty: 'hidden',
      clue: 'A small bakery on the slope to the right. Something round would like to leave.',
      fact: 'Bergen’s own cinnamon bun is called skillingsbolle, “the one-skilling bun”. A skilling was a small coin, and cakes were named after their price. The coin is long gone. The bun stayed, and costs rather more.',
      more: `Bakers in Bergen say it began as a German pastry, brought here by the merchants of the [Hanseatic League](hansa) in the 1500s. Wheat dough is spread with butter, sugar and cinnamon, rolled up, sliced and baked, with more sugar on top.

It used to have raisins too. They disappeared in the shortages of the Second World War and never came back. Opinions differ on whether that was a loss.`,
      source: 'https://en.visitbergen.com/food-and-drink/bergen-city-of-gastronomy/skillingsbolle-favourite-pastry-in-Bergen',
    },
  },
  sights: {
    funicular: {
      name: 'Fløibanen, the funicular',
      icon: '🚋',
      fact: 'The Fløibanen funicular has climbed from the city centre since 1918. It rises about 300 metres in roughly six minutes.',
      more: `Two cars hang on the same cable: when one goes up, the other goes down, and they pass each other in the middle. The idea came up in the 1890s, but money, a great city fire in 1916 and a world war got in the way.

It is not just for tourists. Children who live up the hill use it to get to school.`,
      source: 'https://en.wikipedia.org/wiki/Fl%C3%B8ibanen',
    },
    bryggen: {
      name: 'The old wharf',
      icon: '🏘️',
      fact: 'The old wharf of Bergen, and a World Heritage Site since 1979. From about 1360 German merchants ran one of Northern Europe’s great trading stations here.',
      more: `They belonged to the [Hanseatic League](hansa). Ships came down from the north with [stockfish](stockfish), which is dried cod. It was winched up into the lofts under the gables, and sold on to the rest of Europe. Grain went back north. The Germans lived here for almost four hundred years with their own laws, about a thousand men and boys at a time, and were not allowed to marry local women. The office closed in 1754.

Behind the row of gables are narrow alleys of crooked wooden buildings. Fire has struck many times, last in 1955. After the great fire of 1702 it was rebuilt on the old foundations in the old way, so the layout is still medieval.`,
      source: 'https://en.wikipedia.org/wiki/Bryggen',
      at: [3.3, -2.6, 2.6],
      size: [5.4, 5],
    },
    fishmarket: {
      name: 'The fish market',
      icon: '🐟',
      fact: 'People have sold fish by this harbour since the Middle Ages. Fishermen used to sell straight from their boats, and customers wanted the fish alive.',
      more: `Bergen was Norway’s largest city until the 1830s, and it lived from fish. For a long time all dried cod from the north had to be sold through Bergen.

Today you will find salmon, prawns, crab and whale, and many languages behind the counter. Most of the salmon Norway sells now comes from farms in the fjords, an industry that began around 1970.`,
      source: 'https://en.visitbergen.com/things-to-do/fish-market',
      at: [5.6, 2.8, 1.7],
      size: [2.8, 2.8],
    },
    sevenmountains: {
      name: 'The seven mountains',
      icon: '⛰️',
      fact: 'Bergen says it lies between seven mountains, as Rome has its seven hills. Nobody fully agrees on which seven.',
      more: `The highest, Ulriken, reaches 643 metres and has a cable car. On the last Sunday in May people set out to walk over all seven in one day: about 35 kilometres and some 2,500 metres of climbing. Most need 8 to 12 hours. The first time, in 1948, there were 206 of them. Now thousands join in, though many choose the shorter walks over three or four mountains.

Mountains on one side and sea on the other cut the city off from the rest of the country, and it looked outwards instead. People from Bergen like to say that they are not from Norway, they are from Bergen.`,
      source: 'https://ut.no/turforslag/116489/7-fjellsturen-i-bergen',
      at: [15.5, 8.6, 8],
      size: [8, 8],
    },
    lehmkuhl: {
      name: 'The big white ship',
      icon: '⛵',
      fact: 'Statsraad Lehmkuhl is Norway’s largest sailing ship, and more than a hundred years old. Up to 150 people at a time can still sign on, sleep in hammocks, and learn to climb the masts and set her 22 sails.',
      more: `She was built in Germany in 1914 to train young sailors, and lost to Britain after the First World War. In 1921 she came to Bergen. The name means “Minister Lehmkuhl”, after a Bergen politician who had fought for ships like her. During the [Second World War](war) the Germans took her back, painted her black, and called her Westwärts, “westwards”.

From 2021 to 2023 she sailed around the world, with students and scientists on board who measured the sea on the way.

If you come to the quay and it is empty, do not worry. She is at work.`,
      source: 'https://lehmkuhl.no/en/about-us/history/',
    },
    grieghall: {
      name: 'Grieghallen',
      icon: '🎤',
      fact: 'The concert hall is shaped like a grand piano. In 1986 the Eurovision Song Contest was held here, and Belgium won with Sandra Kim. In the song she says she is 15. She was 13, and is still the youngest winner ever.',
      more: `Every year millions watch the countries of Europe give each other points for pop songs. For a long time Norway was famous for getting none. Then, in 1985, the duo Bobbysocks! suddenly won, and the winner hosts the next party.

Norwegian television turned the hall into a palace of ice and neon. The host, Åse Kleveland, opened the evening by singing, in a dress that weighed nearly seven kilos.

On other evenings this is the home of the city’s symphony orchestra. The hall opened in 1978 and is named after [Edvard Grieg](grieg), who once conducted that orchestra. The low buildings in a row by the lake next door are the city’s art museums.`,
      source: 'https://en.wikipedia.org/wiki/Eurovision_Song_Contest_1986',
    },
    brann: {
      name: 'A football club called Fire',
      icon: '⚽',
      fact: 'Bergen has burned down again and again. Its football club is called Brann, which is Norwegian for “fire”. At home matches thousands of people sit in Brann Stadion and shout it as loudly as they can.',
      more: `Ten young men started the club at a café in 1908. Eight years later the city centre burned down once more, but by then everybody had got used to the name.

The stadium opened in 1919. The people of Bergen are proud and patient: when Brann won the league in 2007, they had waited 44 years for it.

If you hear the word anywhere else in Norway, leave the building.`,
      source: 'https://en.wikipedia.org/wiki/SK_Brann',
    },
    woodhouses: {
      name: 'The wooden houses',
      icon: '🏠',
      fact: 'Small white wooden houses, squeezed together on the steep slopes, with lanes just wide enough for two people and a cat.',
      more: `They are lovely, and they burn. Bergen has had one great fire after another, the last in 1916, which destroyed the city centre. In 1903 the city built a fire station with a lookout tower at Skansen, on the slope above the roofs. A watchman sat awake up there every night, looking for smoke. It closed in 1969, and a children’s marching brigade has moved in.

From the 1500s broad open spaces were laid out to stop flames from jumping across. The huge main square, Torgallmenningen, is one of them. It got its present look after the fire of 1916.`,
      source: 'https://en.wikipedia.org/wiki/Bergen',
      at: [8.4, -3.4, 4.6],
      size: [4, 4],
    },
  },
  topics: {
    olebull: {
      name: 'Ole Bull',
      when: 'Violinist, 1810–1880',
      text: 'A Norwegian superstar of the concert halls, long before there were records or radio. In 1850 he helped to start a theatre in Bergen where the actors spoke Norwegian instead of Danish, which was a bold idea then. In 1858 he heard a 15-year-old play the piano, and talked the parents into sending the boy to study music in Leipzig. The boy was [Edvard Grieg](grieg).',
      source: 'https://en.wikipedia.org/wiki/Ole_Bull',
    },
    stockfish: {
      name: 'Stockfish',
      when: 'Dried cod, eaten since Viking times',
      text: 'Cod hung on wooden racks in the cold sea wind of northern Norway until it is as hard as a plank. No salt, no smoke, only weather. It keeps for years, so it could feed sailors and be sold far away, long before anybody had a fridge. You soak it in water for days before cooking. Italy and Nigeria are still very fond of it.',
      source: 'https://en.wikipedia.org/wiki/Stockfish',
    },
  },
})
