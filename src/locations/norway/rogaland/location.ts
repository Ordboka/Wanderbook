import { defineLocation } from '@/core/types'

export default defineLocation({
  name: 'Rogaland',
  kind: 'area',
  tagline: 'Flat fields, deep fjords, grey hills that would look at home on the moon, and a great deal of money that came out of the sea.',
  coords: [59.07, 6.42],
  was: ['norway/stavanger#jaeren', 'norway/stavanger#surf', 'norway/stavanger#eggs'],
  secrets: {
    lobster: {
      name: 'A room of one’s own',
      icon: '🦞',
      difficulty: 'easy',
      clue: 'On the small islands in the fjord mouth there is a hotel where no guest may ever meet another.',
      fact: 'At the hatchery on the islands of Kvitsøy, every baby lobster gets a room to itself. It is not a luxury. If two of them share, one eats the other.',
      more: `Lobster has been the pride of Kvitsøy for a very long time. As early as the 1600s it was sold from here to rich people abroad. The living animals were kept in lobster parks, stone basins by the shore, until a ship came.

After about 1960 the catches shrank. The hatchery raises small lobsters so that there will be more of them, and when they are big enough to look after themselves they can move out into the sea. There they may be as unfriendly as they like.`,
      source: 'https://www.klikk.no/reportasje/hummerklekkeriet-pa-kvitsoy-gir-smahummer-en-trygg-start-7691695',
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
    surf: {
      name: 'The oilman’s luggage',
      icon: '🏄',
      difficulty: 'medium',
      clue: 'On a beach of cows and stone walls, somebody has brought very odd luggage.',
      fact: 'The beaches of Jæren, south of Stavanger, are one of the places where Norwegian surfing grew up. Some of the first boards are said to have come around 1980 in the luggage of American oil workers. Today people surf here all year, in thick rubber suits.',
      more: `In front of the fields of [Jæren](jaeren) lie long sandy beaches, open to the whole [North Sea](northsea). In October 2017 the European surfing championship was held at Bore, one of them. The water is cold, but the parking is easy.`,
      source: 'https://www.surfertoday.com/surfing/the-best-surf-spots-in-norway',
    },
    tomato: {
      name: 'Summer in a glass box',
      icon: '🍅',
      difficulty: 'medium',
      clue: 'It is pouring with rain on the green islands north of Stavanger. One person is wearing sunglasses.',
      fact: 'Tomatoes like sunshine, and Rogaland is known for rain. So people built the weather themselves. About half of all the ground under glass where Norway grows tomatoes is on two islands here, Finnøy and Rennesøy.',
      more: `The islands have good soil and mild winters, and the sea keeps the hard frost away. The glass and the lamps do the rest.

In the dark months you can see the greenhouses from far off. They light up the clouds from below. It is not the northern lights. It is salad.`,
      source: 'https://snl.no/Rogaland',
    },
    moon: {
      name: 'One small step in Egersund',
      icon: '👨‍🚀',
      difficulty: 'hidden',
      clue: 'Among the bare grey hills in the south somebody is hopping about in very thick clothes. The sheep has noticed.',
      fact: 'The grey hills around Egersund are made of anorthosite, a rock that is rare on Earth and common on the moon. The American Harrison Schmitt studied them as a student in Norway. In 1972 he could compare: he walked on the moon himself.',
      more: `Schmitt spent a year at the University of Oslo in 1957–58, with field work here. He was the first trained geologist on the moon, as part of Apollo 17, which was also the last crew to go there.

The hills are what is left of a huge pool of melted rock that cooled slowly, about 20 kilometres down, some 930 million years ago. Everything on top has worn away since. The bright parts of the moon that you can see from your window are largely the same kind of stone.

Hardly anything grows on it, which is why the hills look so bare. Sheep manage.`,
      source: 'https://magmageopark.no/en/?p=6121',
    },
    jossing: {
      name: 'The insult that became a medal',
      icon: '🏷️',
      difficulty: 'hidden',
      clue: 'By a narrow fjord in the far south, an angry man is handing out a rude word. People are asking for more.',
      fact: 'During the German occupation Norway’s Nazis invented a swear word for their opponents: “jøssing”, after the Jøssingfjord here. People liked it so much that they called themselves jøssings with pride. In 1943 officials were told to stop using it.',
      more: `The fjord was in the news in February 1940, before Norway was at war. A German ship, the Altmark, hid here with about 300 British prisoners on board. A British destroyer followed her in and set them free. Eight Germans were killed. Norway was neutral, and both sides were angry with it.

Two months later Germany occupied Norway. For the Nazis, the name of the fjord stood for people who sided with Britain, and they meant it to sting. Instead there was soon an illegal newspaper called Jøssingposten.

Say “YUSS-ing”. In Norway it still means somebody who was on the right side.`,
      source: 'https://en.wikipedia.org/wiki/Altmark_incident',
    },
  },
  sights: {
    rig: {
      name: 'A platform in the North Sea',
      icon: '🛢️',
      fact: 'How do you get to work? By helicopter. Many people on the oil platforms work twelve hours a day for two weeks, and then go home and have four weeks off.',
      more: `It is a small town on legs: beds, a canteen, a gym, and no shop, no pub and no dog. The work never stops, so when one half of the crew goes to bed, the other half gets up.

On the way out everybody wears a survival suit, orange and not very flattering, in case the helicopter has to land on the sea. Rules like that were paid for dearly. The worst day of all was the [Kielland accident](kielland).

Many of the helicopters leave from Sola, just outside Stavanger. The one you see here has a timetable. The platform is drawn much closer to land than the real ones, or you would need another screen.`,
      source: 'https://gullfaks.industriminne.no/en/offshore-shift-life-setting-the-gullfaks-gold-standard/',
    },
    jaeren: {
      name: 'Jæren',
      icon: '🚜',
      fact: 'Jæren (say “YAIR-en”) is the flat part of a steep country, and some of its best farmland. That took work. The Ice Age left the soil full of big stones, and farmers dug them out by hand and piled them into walls.',
      more: `Until the middle of the 1800s much of Jæren was heath, and people made little of the land because of the stones. Then they began to clear it, drain the bogs and plough. Today this small corner of Norway has about one in five of the country’s breeding pigs, and more than one in ten of its cattle.

So much digging needs good tools. Some of Norway’s largest makers of farm machinery grew up here too.

The walls still run in every direction between the cows. Frost lifts new stones to the surface every winter, so nobody has ever quite finished.`,
      source: 'https://snl.no/J%C3%A6ren',
    },
    utsira: {
      name: 'Utsira',
      icon: '📻',
      fact: 'About 220 people live on this island, 18 kilometres out at sea. In Britain millions know its name from the radio: “North Utsire, South Utsire” are read out in the BBC’s Shipping Forecast. Many listen in bed. Few of them have a boat.',
      more: `The forecast tells sailors about wind and waves, area by area, always in the same calm voice. The two areas off this coast joined the list in 1984. The British spell the island the way Norwegians did about a hundred years ago.

Utsira has the fewest people of any municipality in Norway, so nearly everybody has to sit on some committee. It has more kinds of birds than people, though: over 300 have been seen here, since tired travellers land on the first rock they find.

Some of the houses have huge paintings on their walls, by street artists from many countries.`,
      source: 'https://en.wikipedia.org/wiki/Utsira_(island)',
    },
    helleren: {
      name: 'Helleren, the houses under the rock',
      icon: '🏚️',
      fact: 'Two small houses stand under a mountain that leans out over them, up to 20 metres high. It never rains here, so nobody bothered to cover the roofs. People lived like this by the Jøssingfjord until about a hundred years ago.',
      more: `The shelter is 60 metres long and about 15 metres deep. In 1865 three families lived in it, with a little land, some animals and the fjord to fish in. The road did not come until the 1920s, so everybody arrived by boat or on foot.

It sounds poor, but papers from 1750 list books, silk and velvet in the house. The last person to live here, Ingeborg Elisebeth Jakobsdatter, moved out around 1917.

You can walk in and look. The door is not very high. The roof is.`,
      source: 'https://www.klikk.no/historisk/de-sma-husene-under-fjellet-er-kjent-over-hele-verden-7466547',
    },
    blasjo: {
      name: 'Blåsjø, the battery',
      icon: '🔋',
      fact: 'This lake is a battery. Dams high in the mountains hold back rain and melted snow, and when people need light, the water runs down through turbines. A full Blåsjø can make 7.8 billion kilowatt-hours. No other lake in Norway stores as much.',
      more: `The name means “blue lake”. It was made in the 1980s by building dams between the hills, and it covers 84 square kilometres. The surface can go up and down by 125 metres, so the shore is a matter of opinion.

It takes about three normal years of rain and snow to fill it. With every turbine running, it would be empty in seven or eight months. That makes it a savings account for dry years.

Nearly all the electricity in Norway comes from falling water. In a wet county this is a comfort: every time it rains, somebody can say that it is raining money.`,
      source: 'https://snl.no/Bl%C3%A5sj%C3%B8',
    },
  },
  topics: {
    jaeren: {
      name: 'Jæren',
      when: 'The flat land south of Stavanger',
      text: 'A strip of low farmland along the North Sea, with cows, stone walls and long beaches. Most of Norway is steep, so 700 square kilometres of flat ground is something people here are quietly proud of. The wind comes straight from the sea and has nothing to stop it.',
      source: 'https://snl.no/J%C3%A6ren',
      coords: [58.65, 5.7],
      across: 170,
      area: true,
    },
    fairhair: {
      name: 'Harald Fairhair',
      when: 'King, about 850–932',
      text: 'Remembered as the first king of all Norway. Around 872 he won a sea battle in the Hafrsfjord, just outside Stavanger, against several smaller kings. How much of the country he really ruled is uncertain: the detailed stories were written in Iceland some 300 years later. They also say that he had around twenty children, who then fought each other for the throne.',
      source: 'https://en.wikipedia.org/wiki/Harald_Fairhair',
    },
    kielland: {
      name: 'The Alexander L. Kielland accident',
      when: '27 March 1980',
      text: 'Alexander L. Kielland was a platform in the North Sea where oil workers lived. During a storm one of its legs broke off, and it capsized in about twenty minutes. Of the 212 people on board, 123 died. It is Norway’s worst accident at sea in the oil age, and it led to much stricter safety rules. A monument, a broken chain, stands on the shore near Stavanger.',
      source: 'https://en.wikipedia.org/wiki/Alexander_L._Kielland_(platform)',
    },
    karmoy: {
      name: 'Karmøy',
      text: 'A long island just outside Haugesund, 30 kilometres from end to end. Between it and the mainland is the strait Karmsundet.',
      source: 'https://en.wikipedia.org/wiki/Karm%C3%B8y_(island)',
      coords: [59.33, 5.253],
      across: 140,
    },
    hafrsfjord: {
      name: 'Hafrsfjord',
      text: 'A small fjord on the edge of Stavanger, nine kilometres long. Harald Fairhair is said to have won a great sea battle here around the year 872, and to have made Norway into one kingdom with it.',
      source: 'https://en.wikipedia.org/wiki/Hafrsfjord',
      coords: [58.928, 5.649],
      across: 90,
    },
  },
})
